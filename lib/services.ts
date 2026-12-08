import { Prisma } from "@prisma/client";
import { db } from "./db";
import { config } from "./config";
import { active, calculateDeadline, deadlineAlert, now, today } from "./domain";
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
      userId: config.userId,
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
async function purchase(tx: Tx, id: number) {
  const record = await tx.purchase.findUnique({ where: { id } });
  if (!record) throw new DomainError("Processo não encontrado.");
  await demand(tx, record.demandId, true);
  return record;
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
          await tx.demand.update({
            where: { id: data.demandId },
            data: { status: data.status },
          });
          await audit(
            tx,
            data.demandId,
            "Status alterado",
            "Demanda",
            data.demandId,
            JSON.stringify({
              anterior: before.status,
              novo: data.status,
              motivo: data.reason,
            }),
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
          await demand(tx, data.demandId);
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
          const previous = await tx.flow.findMany({
            where: { demandId: data.demandId },
            orderBy: { id: "asc" },
          });
          const last = previous.at(-1);
          if (data.occurredOn < (last?.occurredOn || current.receivedOn))
            throw new DomainError(
              "A data da etapa não pode anteceder a etapa anterior ou o recebimento.",
            );
          const allowed =
            data.stage === "PROCURADORIA"
              ? current.status === "ASSESSORIA"
              : data.stage === "MANIFESTACAO"
                ? current.status === "PROCURADORIA_AGUARDANDO_RESPOSTA" &&
                  last?.stage === "PROCURADORIA"
                : data.stage === "REITORIA"
                  ? current.status === "PROCURADORIA_AGUARDANDO_RESPOSTA" &&
                    last?.stage === "MANIFESTACAO"
                  : current.status === "REITORIA_AGUARDANDO_ASSINATURA" &&
                    ["REITORIA", "ASSINATURA"].includes(last?.stage || "");
          if (!allowed)
            throw new DomainError(
              "Etapa fora de sequência. Registre Procuradoria, manifestação, Reitoria e assinatura nesta ordem.",
            );
          const record = await tx.flow.create({ data });
          if (data.stage === "PROCURADORIA" || data.stage === "REITORIA") {
            const status =
              data.stage === "PROCURADORIA"
                ? "PROCURADORIA_AGUARDANDO_RESPOSTA"
                : "REITORIA_AGUARDANDO_ASSINATURA";
            await tx.demand.update({
              where: { id: data.demandId },
              data: { status },
            });
          }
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
          return { message: "Etapa registrada manualmente no fluxo jurídico." };
        }
        case "purchase": {
          const data = schemas.purchase.parse(raw);
          await demand(tx, data.demandId, true);
          const record = await tx.purchase.create({ data });
          await audit(
            tx,
            data.demandId,
            "Processo de compra cadastrado",
            "Processo",
            record.id,
            JSON.stringify(data),
          );
          return {
            message:
              "Processo cadastrado. Inclua itens e critérios obrigatórios.",
            purchaseId: record.id,
          };
        }
        case "purchaseSettings": {
          const data = schemas.purchaseSettings.parse(raw);
          const record = await purchase(tx, data.purchaseId);
          await tx.purchase.update({
            where: { id: record.id },
            data: { highlightThree: data.highlightThree },
          });
          await audit(
            tx,
            record.demandId,
            "Regra de classificação atualizada",
            "Processo",
            record.id,
            JSON.stringify({
              anterior: record.highlightThree,
              novo: data.highlightThree,
            }),
          );
          return { message: "Regra de destaque atualizada." };
        }
        case "item": {
          const data = schemas.item.parse(raw);
          const parent = await purchase(tx, data.purchaseId);
          const record = await tx.purchaseItem.create({ data });
          await audit(
            tx,
            parent.demandId,
            "Item de compra cadastrado",
            "Item",
            record.id,
            JSON.stringify(data),
          );
          return { message: "Item incluído no processo." };
        }
        case "requirement": {
          const data = schemas.requirement.parse(raw);
          const parent = await purchase(tx, data.purchaseId);
          const record = await tx.requirement.create({ data });
          await audit(
            tx,
            parent.demandId,
            "Requisito do edital cadastrado",
            "Requisito",
            record.id,
            JSON.stringify(data),
          );
          return {
            message:
              "Requisito incluído. Reavalie as propostas para este critério.",
          };
        }
        case "proposal": {
          const data = schemas.proposal.parse(raw);
          const parent = await purchase(tx, data.purchaseId);
          const supplier = await tx.supplier.create({
            data: { name: data.supplier, contact: data.contact },
          });
          const record = await tx.proposal.create({
            data: {
              purchaseId: parent.id,
              supplierId: supplier.id,
              priceCents: Math.round(data.price * 100),
              receivedOn: data.receivedOn,
              notes: data.notes,
            },
          });
          await audit(
            tx,
            parent.demandId,
            "Proposta cadastrada",
            "Proposta",
            record.id,
            JSON.stringify(data),
          );
          return {
            message: "Proposta registrada; avalie os critérios manualmente.",
          };
        }
        case "evaluation": {
          const data = schemas.evaluation.parse(raw);
          const proposal = await tx.proposal.findUnique({
            where: { id: data.proposalId },
          });
          const requirement = await tx.requirement.findUnique({
            where: { id: data.requirementId },
          });
          if (
            !proposal ||
            !requirement ||
            proposal.purchaseId !== requirement.purchaseId
          )
            throw new DomainError(
              "Proposta e requisito devem pertencer ao mesmo processo.",
            );
          const parent = await purchase(tx, proposal.purchaseId);
          const before = await tx.evaluation.findUnique({
            where: {
              proposalId_requirementId: {
                proposalId: proposal.id,
                requirementId: requirement.id,
              },
            },
          });
          const record = await tx.evaluation.upsert({
            where: {
              proposalId_requirementId: {
                proposalId: proposal.id,
                requirementId: requirement.id,
              },
            },
            create: { ...data, purchaseId: parent.id, author: config.userName },
            update: {
              met: data.met,
              notes: data.notes,
              author: config.userName,
            },
          });
          await audit(
            tx,
            parent.demandId,
            "Proposta avaliada",
            "Avaliação",
            record.id,
            JSON.stringify({ anterior: before, novo: data }),
          );
          return {
            message: "Avaliação manual salva; classificação recalculada.",
          };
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
        purchase: {
          include: {
            items: true,
            requirements: true,
            proposals: { include: { supplier: true, evaluations: true } },
          },
        },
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
    demands,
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
export type PurchaseView = NonNullable<DemandView["purchase"]>;
