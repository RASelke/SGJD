import { Prisma } from "@prisma/client";
import { db, ensureDemoUser } from "./db";
import { config } from "./config";
import {
  active,
  calculateDeadline,
  deadlineAlert,
  flowStatus,
  mayComplementDemand,
  now,
  today,
  type FlowStage,
} from "./domain";
import { schemas, type ActionName } from "./validation";

export class DomainError extends Error {}
type Tx = Prisma.TransactionClient;
export async function audit(
  tx: Tx,
  demandId: number,
  action: string,
  entity: string,
  entityId: number | string,
  details: string,
) {
  const user = await ensureDemoUser(tx);
  await tx.demand.update({
    where: { id: demandId },
    data: { updatedAt: now() },
  });
  return tx.event.create({
    data: {
      demandId,
      action,
      entity,
      entityId: String(entityId),
      details,
      createdAt: now(),
      userId: user.id,
    },
  });
}
async function demand(tx: Tx, id: number, mustBeActive = false) {
  const record = await tx.demand.findUnique({ where: { id } });
  if (!record) throw new DomainError("Demanda não encontrada.");
  if (mustBeActive && !active(record.status))
    throw new DomainError(
      "Esta demanda foi encerrada e está disponível para consulta.",
    );
  return record;
}
export async function demandForComplement(tx: Tx, id: number) {
  const record = await demand(tx, id);
  if (!mayComplementDemand(record.status))
    throw new DomainError(
      "Demandas canceladas ou arquivadas permitem apenas consulta.",
    );
  return record;
}

export async function updateStatus(
  tx: Tx,
  demandId: number,
  before: string,
  status: string,
  reason: string,
) {
  if (before === status) return;
  await tx.demand.update({ where: { id: demandId }, data: { status } });
  await audit(
    tx,
    demandId,
    "Status alterado",
    "Demanda",
    demandId,
    JSON.stringify({ anterior: before, novo: status, motivo: reason }),
  );
}

function allowsFlow(
  stage: FlowStage,
  status: string,
  last: { stage: string; signature: string | null } | null,
) {
  switch (stage) {
    case "PROCURADORIA":
      return status === "ASSESSORIA";
    case "MANIFESTACAO":
      return (
        status === "PROCURADORIA_AGUARDANDO_RESPOSTA" &&
        last?.stage === "PROCURADORIA"
      );
    case "REITORIA":
      // As situações anteriores também permitem continuar dossiês registrados na versão inicial.
      return (
        (last?.stage === "MANIFESTACAO" &&
          ["ASSESSORIA", "PROCURADORIA_AGUARDANDO_RESPOSTA"].includes(
            status,
          )) ||
        (last?.stage === "ASSINATURA" &&
          last.signature === "DEVOLVIDA" &&
          ["ASSESSORIA", "REITORIA_AGUARDANDO_ASSINATURA"].includes(status))
      );
    case "ASSINATURA":
      return (
        status === "REITORIA_AGUARDANDO_ASSINATURA" &&
        (last?.stage === "REITORIA" ||
          (last?.stage === "ASSINATURA" && last.signature === "AGUARDANDO"))
      );
  }
}

async function addDeadline(
  tx: Tx,
  demandId: number,
  data: { days: number; unit: string; baseOn: string; reason: string },
) {
  const previous = await tx.deadline.findFirst({
    where: { demandId },
    orderBy: { id: "desc" },
  });
  const dueOn = calculateDeadline(
    data.baseOn,
    data.days,
    data.unit,
    config.holidays,
  );
  if (previous && dueOn <= previous.dueOn)
    throw new DomainError(
      "A prorrogação deve resultar em data posterior ao prazo vigente.",
    );
  const record = await tx.deadline.create({
    data: {
      ...data,
      demandId,
      dueOn,
      previousId: previous?.id,
      createdAt: now(),
      author: config.userName,
    },
  });
  await audit(
    tx,
    demandId,
    previous ? "Prazo prorrogado" : "Prazo registrado",
    "Prazo",
    record.id,
    JSON.stringify({
      anterior: previous?.dueOn || null,
      novo: dueOn,
      base: data.baseOn,
      dias: data.days,
      unidade: data.unit,
      motivo: data.reason,
    }),
  );
  return record;
}

// RS01–RS40: todas as mutações e seus eventos pertencem à mesma transação.
export async function execute(action: ActionName, raw: unknown) {
  return db.$transaction(
    async (tx) => {
      switch (action) {
        case "demand": {
          const data = schemas.demand.parse(raw);
          const { days, unit, contactId, ...fields } = data;
          const record = await tx.demand.create({
            data: {
              ...fields,
              code: "TMP-" + crypto.randomUUID(),
              contactId: contactId || null,
              createdAt: now(),
              updatedAt: now(),
            },
          });
          const updated = await tx.demand.update({
            where: { id: record.id },
            data: { code: `DMD-${String(record.id).padStart(4, "0")}` },
          });
          await audit(
            tx,
            record.id,
            "Demanda cadastrada",
            "Demanda",
            record.id,
            `${updated.code}: ${updated.subject}; origem ${updated.origin}.`,
          );
          if (days)
            await addDeadline(tx, record.id, {
              days,
              unit,
              baseOn: data.receivedOn,
              reason: "Prazo inicial informado no cadastro.",
            });
          return {
            demandId: record.id,
            message: `${updated.code} cadastrada com sucesso.`,
          };
        }
        case "edit": {
          const data = schemas.edit.parse(raw);
          const before = await demand(tx, data.demandId, true);
          const {
            demandId,
            days: _days,
            unit: _unit,
            contactId,
            ...fields
          } = data;
          void _days;
          void _unit;
          await tx.demand.update({
            where: { id: demandId },
            data: { ...fields, contactId: contactId || null },
          });
          await audit(
            tx,
            demandId,
            "Demanda atualizada",
            "Demanda",
            demandId,
            JSON.stringify({
              anterior: before,
              novo: { ...fields, contactId },
            }),
          );
          return { demandId, message: "Dados da demanda atualizados." };
        }
        case "status": {
          const data = schemas.status.parse(raw);
          const before = await demand(tx, data.demandId);
          if (before.status === data.status)
            throw new DomainError("Selecione uma situação diferente da atual.");
          if (
            [
              "PROCURADORIA_AGUARDANDO_RESPOSTA",
              "REITORIA_AGUARDANDO_ASSINATURA",
            ].includes(data.status)
          )
            throw new DomainError(
              "Registre o encaminhamento na aba Fluxo jurídico para avançar de etapa.",
            );
          if (
            !active(before.status) &&
            !(data.status === "ARQUIVADA" && before.status !== "ARQUIVADA")
          )
            throw new DomainError(
              "Demandas encerradas podem apenas ser arquivadas.",
            );
          await updateStatus(
            tx,
            data.demandId,
            before.status,
            data.status,
            data.reason,
          );
          return {
            message: "Situação alterada; o dossiê permanece disponível.",
          };
        }
        case "deadline": {
          const data = schemas.deadline.parse(raw);
          const record = await demand(tx, data.demandId, true);
          if (data.baseOn < record.receivedOn)
            throw new DomainError(
              "A data-base não pode anteceder o recebimento da demanda.",
            );
          await addDeadline(tx, data.demandId, data);
          return {
            message:
              "Prazo registrado. As versões anteriores foram preservadas.",
          };
        }
        case "contact": {
          const data = schemas.contact.parse(raw);
          const record = await tx.contact.create({ data });
          return {
            message: `Contato fictício ${record.name} cadastrado. Selecione-o no formulário.`,
            contactId: record.id,
          };
        }
        case "request": {
          const data = schemas.request.parse(raw);
          const d = await demand(tx, data.demandId, true);
          if (data.sentOn < d.receivedOn)
            throw new DomainError(
              "O envio não pode anteceder o recebimento da demanda.",
            );
          const record = await tx.informationRequest.create({
            data: { ...data, dueOn: data.dueOn || null },
          });
          await audit(
            tx,
            data.demandId,
            "Solicitação registrada",
            "Solicitação",
            record.id,
            JSON.stringify(data),
          );
          return {
            message: "Solicitação registrada como pendente.",
            requestId: record.id,
          };
        }
        case "response": {
          const data = schemas.response.parse(raw);
          await demand(tx, data.demandId, true);
          const origin = await tx.informationRequest.findUnique({
            where: { id: data.requestId },
          });
          if (!origin || origin.demandId !== data.demandId)
            throw new DomainError(
              "A solicitação não pertence à demanda selecionada.",
            );
          if (origin.status !== "PENDENTE")
            throw new DomainError(
              "Esta solicitação não está pendente. A resposta anterior foi preservada.",
            );
          if (data.receivedOn < origin.sentOn)
            throw new DomainError(
              "O recebimento não pode anteceder o envio da solicitação.",
            );
          if (data.type === "PARECER" && (!data.keywords || !data.processType))
            throw new DomainError(
              "Pareceres precisam de palavras-chave e tipo de processo.",
            );
          const record = await tx.response.create({ data });
          await tx.informationRequest.update({
            where: { id: data.requestId },
            data: { status: "CONCLUIDA", receivedOn: data.receivedOn },
          });
          await audit(
            tx,
            data.demandId,
            "Resposta recebida",
            "Resposta",
            record.id,
            JSON.stringify(data),
          );
          return {
            message: "Resposta vinculada; solicitação concluída.",
            responseId: record.id,
          };
        }
        case "opinion": {
          const data = schemas.opinion.parse(raw);
          await demandForComplement(tx, data.demandId);
          const record = await tx.response.create({
            data: { ...data, type: "PARECER" },
          });
          await audit(
            tx,
            data.demandId,
            "Parecer cadastrado",
            "Resposta",
            record.id,
            JSON.stringify(data),
          );
          return {
            message: "Parecer incluído no banco de pesquisa.",
            responseId: record.id,
          };
        }
        case "flow": {
          const data = schemas.flow.parse(raw);
          const current = await demand(tx, data.demandId, true);
          const last = await tx.flow.findFirst({
            where: { demandId: data.demandId },
            orderBy: { id: "desc" },
          });
          if (data.occurredOn < (last?.occurredOn || current.receivedOn))
            throw new DomainError(
              "A data da etapa não pode anteceder a etapa anterior ou o recebimento.",
            );
          if (!allowsFlow(data.stage, current.status, last))
            throw new DomainError(
              "Etapa fora de sequência. Registre Procuradoria, manifestação, Reitoria e assinatura nesta ordem.",
            );
          const record = await tx.flow.create({ data });
          if (data.stage === "MANIFESTACAO")
            await tx.response.create({
              data: {
                demandId: data.demandId,
                type: "MANIFESTACAO",
                subject: "Manifestação do Procurador",
                content: data.notes,
                sender: data.destination,
                receivedOn: data.occurredOn,
              },
            });
          await audit(
            tx,
            data.demandId,
            "Fluxo jurídico registrado",
            "Etapa",
            record.id,
            JSON.stringify({ ...data, statusAnterior: current.status }),
          );
          await updateStatus(
            tx,
            data.demandId,
            current.status,
            flowStatus(data.stage, data.signature),
            data.notes,
          );
          return { message: "Etapa registrada manualmente no fluxo jurídico." };
        }
        default:
          throw new DomainError("Operação não disponível.");
      }
    },
    { timeout: 15000 },
  );
}

export async function getData() {
  const [demands, contacts, events] = await db.$transaction([
    db.demand.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        contact: true,
        deadlines: { orderBy: { id: "desc" } },
        documents: { include: { user: true }, orderBy: { id: "desc" } },
        requests: {
          include: { contact: true, response: true },
          orderBy: { id: "desc" },
        },
        responses: { orderBy: { id: "desc" } },
        flows: { orderBy: { id: "asc" } },
      },
    }),
    db.contact.findMany({ orderBy: { name: "asc" } }),
    db.event.findMany({
      include: { user: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
  ]);
  const countAlert = (label: string) =>
    demands.filter(
      (d) =>
        deadlineAlert(
          d.deadlines[0]?.dueOn,
          active(d.status),
          config.alertDays,
        ) === label,
    ).length;
  return {
    demands: demands.map((demand) => ({
      ...demand,
      flows: demand.flows.map((flow) =>
        flow.stage === "ASSINATURA" ? flow : { ...flow, signature: null },
      ),
    })),
    contacts,
    events,
    metrics: {
      total: demands.length,
      active: demands.filter((d) => active(d.status)).length,
      near: countAlert("Próxima do vencimento"),
      overdue: countAlert("Atrasada"),
      pending: demands.reduce(
        (sum, d) =>
          sum + d.requests.filter((r) => r.status === "PENDENTE").length,
        0,
      ),
    },
    settings: {
      alertDays: config.alertDays,
      holidays: config.holidays,
      extensions: config.extensions,
      maxUploadBytes: config.maxUploadBytes,
      today: today(),
    },
  };
}
export type Snapshot = Awaited<ReturnType<typeof getData>>;
export type DemandView = Snapshot["demands"][number];
