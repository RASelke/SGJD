import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readdir, unlink, rm, writeFile } from "node:fs/promises";
import { POST as postAction } from "../app/api/acoes/route";
import { POST as postDocument } from "../app/api/documentos/route";
import { config } from "../lib/config";
import { db } from "../lib/db";
import { audit, execute, getData } from "../lib/services";
import { getDocument, saveDocument } from "../lib/files";
import { today } from "../lib/domain";
import { seed } from "../prisma/seed";
let demandId: number;
let contactId: number;
const basic = {
  subject: "Demanda dos testes automatizados",
  description: "Dados fictícios para teste de persistência e integridade.",
  origin: "EMAIL",
  originDetails: "Origem fictícia",
  receivedOn: today(),
  processType: "Teste",
};
function documentForm(id: number) {
  const form = new FormData();
  form.set("demandId", String(id));
  form.set("type", "Documento de teste");
  form.set("file", new File(["Texto totalmente fictício"], "teste.txt"));
  return form;
}

beforeAll(async () => {
  await writeFile(process.env.DATABASE_URL!.slice(5), "", { flag: "wx" });
  execFileSync(
    process.execPath,
    ["node_modules/prisma/build/index.js", "migrate", "deploy"],
    { env: process.env, stdio: "pipe" },
  );
});
afterAll(async () => {
  await db.$disconnect();
  await rm(process.env.UPLOAD_DIR!, { recursive: true, force: true });
  const file = process.env.DATABASE_URL!.slice(5);
  await unlink(file).catch(() => {});
  await unlink(file + "-journal").catch(() => {});
});
it("auditoria e upload registram o usuário padrão em banco migrado sem seed", async () => {
  const record = await db.demand.create({
    data: {
      ...basic,
      code: "TESTE-SEM-SEED",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  });
  expect(await db.user.count()).toBe(0);
  const rollback = new Error(
    "Preserva o banco sem usuário para testar o upload",
  );
  await expect(
    db.$transaction(async (tx) => {
      const event = await audit(
        tx,
        record.id,
        "Teste",
        "Demanda",
        record.id,
        "",
      );
      expect(event.userId).toBe(config.userId);
      expect(await tx.user.count()).toBe(1);
      throw rollback;
    }),
  ).rejects.toThrow(rollback);
  expect(await db.user.count()).toBe(0);

  const { documentId } = await saveDocument(documentForm(record.id));
  const document = await db.document.findUniqueOrThrow({
    where: { id: documentId },
    include: { user: true },
  });
  expect(document.user).toEqual({ id: config.userId, name: config.userName });
  expect(await db.user.count()).toBe(1);
  expect(
    await db.event.count({
      where: {
        demandId: record.id,
        action: "Documento anexado",
        userId: config.userId,
      },
    }),
  ).toBe(1);
});

describe("Rotas de mutação", () => {
  const server = "http://localhost:3000";
  const headers = {
    host: "localhost:3000",
    "content-type": "application/json",
  };

  it.each(["{", "null", "[]", '"ação"'])(
    "devolve 400 para corpo inválido: %s",
    async (body) => {
      const response = await postAction(
        new Request(`${server}/api/acoes`, {
          method: "POST",
          headers: { ...headers, origin: server },
          body,
        }),
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toHaveProperty("error");
    },
  );

  it.each(["null", "origem inválida", "http://outro.example.test"])(
    "devolve 403 para origem proibida em ambas as rotas: %s",
    async (origin) => {
      for (const [path, post] of [
        ["/api/acoes", postAction],
        ["/api/documentos", postDocument],
      ] as const) {
        const response = await post(
          new Request(server + path, {
            method: "POST",
            headers: { ...headers, origin },
            body: "null",
          }),
        );
        expect(response.status).toBe(403);
      }
    },
  );

  it("devolve 400 para corpo sem formulário na rota de upload", async () => {
    const response = await postDocument(
      new Request(`${server}/api/documentos`, {
        method: "POST",
        headers,
        body: "null",
      }),
    );
    expect(response.status).toBe(400);
  });
});

describe("Serviços com SQLite real e migração", () => {
  beforeAll(async () => {
    await seed();
    contactId = (await db.contact.findFirstOrThrow()).id;
    const result = await execute("demand", {
      ...basic,
      contactId,
      days: 2,
      unit: "CORRIDOS",
    });
    demandId = (result as { demandId: number }).demandId;
  });

  it("seed idempotente e dados relativos à data atual", async () => {
    const before = await db.demand.count();
    await seed();
    expect(await db.demand.count()).toBe(before);
    const data = await getData();
    expect(data.metrics.overdue).toBeGreaterThan(0);
    expect(data.metrics.near).toBeGreaterThan(0);
    const seededFlow = data.demands.find(
      (demand) => demand.subject === "Revisão documental aguardando assinatura",
    );
    expect(seededFlow?.status).toBe("REITORIA_AGUARDANDO_ASSINATURA");
    expect(seededFlow?.flows.map(({ signature }) => signature)).toEqual([
      null,
      null,
      null,
      "AGUARDANDO",
    ]);
  });
  it("T01/T02/T04: valida, gera códigos únicos e persiste edição com auditoria", async () => {
    await expect(
      execute("demand", { ...basic, subject: "" }),
    ).rejects.toThrow();
    const first = await db.demand.findUniqueOrThrow({
      where: { id: demandId },
    });
    expect(first.code).toMatch(/^DMD-\d+$/);
    await execute("edit", {
      ...basic,
      demandId,
      subject: "Assunto atualizado",
    });
    expect(
      (await db.demand.findUniqueOrThrow({ where: { id: demandId } })).subject,
    ).toBe("Assunto atualizado");
    expect(
      await db.event.count({
        where: { demandId, action: "Demanda atualizada" },
      }),
    ).toBe(1);
    const next = (await execute("demand", basic)) as { demandId: number };
    expect(next.demandId).not.toBe(demandId);
  });
  it("T08/T09/T10: prorrogação preserva o prazo, impede redução e histórico é imutável", async () => {
    const initial = await db.deadline.findFirstOrThrow({ where: { demandId } });
    await execute("deadline", {
      demandId,
      days: 5,
      unit: "UTEIS",
      baseOn: initial.dueOn,
      reason: "Prorrogação fictícia",
    });
    const records = await db.deadline.findMany({
      where: { demandId },
      orderBy: { id: "asc" },
    });
    expect(records).toHaveLength(2);
    expect(records[0].dueOn).toBe(initial.dueOn);
    expect(records[1].previousId).toBe(initial.id);
    await expect(
      execute("deadline", {
        demandId,
        days: 1,
        unit: "CORRIDOS",
        baseOn: initial.baseOn,
        reason: "Data anterior",
      }),
    ).rejects.toThrow(/posterior/);
    await expect(
      db.deadline.update({
        where: { id: initial.id },
        data: { reason: "Sobrescrever" },
      }),
    ).rejects.toThrow();
    const event = await db.event.findFirstOrThrow({ where: { demandId } });
    await expect(
      db.event.update({
        where: { id: event.id },
        data: { details: "Alterado" },
      }),
    ).rejects.toThrow();
    await expect(
      db.event.delete({ where: { id: event.id } }),
    ).rejects.toThrow();
  });
  it("T11/T12/T13: resposta mantém origem, datas e conclusão, sem sobrescrever", async () => {
    const result = (await execute("request", {
      demandId,
      subject: "Informação de teste",
      content: "Solicitação fictícia",
      contactId,
      sentOn: today(),
      dueOn: today(),
    })) as { requestId: number };
    const raw = {
      demandId,
      requestId: result.requestId,
      sender: "Contato fictício",
      type: "OUTRA",
      subject: "Resposta de teste",
      content: "Conteúdo fictício",
      receivedOn: today(),
    };
    await expect(
      execute("response", { ...raw, demandId: demandId + 1 }),
    ).rejects.toThrow(/pertence/);
    await execute("response", raw);
    const request = await db.informationRequest.findUniqueOrThrow({
      where: { id: result.requestId },
      include: { response: true },
    });
    expect(request.status).toBe("CONCLUIDA");
    expect(request.receivedOn).toBe(today());
    expect(request.response?.demandId).toBe(demandId);
    expect(request.response?.requestId).toBe(result.requestId);
    await expect(execute("response", raw)).rejects.toThrow(/pendente/);
  });
  it("T07/N06: upload e recuperação, rejeição de formato e vínculo incorreto", async () => {
    const form = documentForm(demandId);
    const result = await saveDocument(form);
    const stored = await getDocument(result.documentId);
    expect(stored?.bytes.toString()).toBe("Texto totalmente fictício");
    expect(stored?.doc.demandId).toBe(demandId);
    form.set(
      "file",
      new File(["conteúdo falso"], "teste.pdf", { type: "application/pdf" }),
    );
    await expect(saveDocument(form)).rejects.toThrow(/corresponde/);
    form.set("file", new File(["texto"], "teste.txt"));
    const foreign = await db.response.findFirstOrThrow({
      where: { demandId: { not: demandId } },
    });
    form.set("responseId", String(foreign.id));
    await expect(saveDocument(form)).rejects.toThrow(/incompatível/);
    expect(await getDocument(-1)).toBeNull();
  });
  it("T15: obriga sequência do fluxo jurídico e registra todas as etapas", async () => {
    const raw = {
      demandId,
      occurredOn: today(),
      destination: "Participante fictício",
      notes: "Etapa manual de teste",
    };
    await expect(
      execute("flow", { ...raw, stage: "REITORIA" }),
    ).rejects.toThrow(/sequência/);
    const steps = [
      ["PROCURADORIA", "ASSINADA", "PROCURADORIA_AGUARDANDO_RESPOSTA"],
      ["MANIFESTACAO", undefined, "ASSESSORIA"],
      ["REITORIA", undefined, "REITORIA_AGUARDANDO_ASSINATURA"],
      ["ASSINATURA", "AGUARDANDO", "REITORIA_AGUARDANDO_ASSINATURA"],
      ["ASSINATURA", "DEVOLVIDA", "ASSESSORIA"],
      ["REITORIA", undefined, "REITORIA_AGUARDANDO_ASSINATURA"],
      ["ASSINATURA", "ASSINADA", "ASSESSORIA"],
    ] as const;
    for (const [stage, signature, status] of steps) {
      await execute("flow", { ...raw, stage, signature });
      const current = await db.demand.findUniqueOrThrow({
        where: { id: demandId },
      });
      expect(current.status).toBe(status);
    }
    const flows = await db.flow.findMany({
      where: { demandId },
      orderBy: { id: "asc" },
    });
    expect(flows.map(({ signature }) => signature)).toEqual([
      null,
      null,
      null,
      "AGUARDANDO",
      "DEVOLVIDA",
      null,
      "ASSINADA",
    ]);
    expect(
      await db.event.count({
        where: { demandId, action: "Fluxo jurídico registrado" },
      }),
    ).toBe(steps.length);
    const events = await db.event.findMany({
      where: { demandId, action: "Status alterado" },
      orderBy: { id: "asc" },
    });
    expect(events.map(({ details }) => JSON.parse(details).novo)).toEqual(
      steps
        .filter(([, signature]) => signature !== "AGUARDANDO")
        .map(([, , status]) => status),
    );
    await expect(
      execute("flow", { ...raw, stage: "REITORIA" }),
    ).rejects.toThrow(/sequência/);
  });
  it("T16/T17: parecer é resposta pesquisável sem conteúdo duplicado", async () => {
    await execute("opinion", {
      demandId,
      subject: "Parecer sintético de teste",
      sender: "Autor fictício",
      content: "Resumo de demonstração",
      receivedOn: today(),
      keywords: "busca, sintético",
      processType: "Teste",
    });
    const records = (await getData()).demands
      .find((d) => d.id === demandId)!
      .responses.filter(
        (r) => r.type === "PARECER" && r.keywords.includes("sintético"),
      );
    expect(records).toHaveLength(1);
  });
  it("T05/T06/T21/T22: encerramento preserva dossiê e métricas vêm do banco", async () => {
    await execute("status", {
      demandId,
      status: "CONCLUIDA",
      reason: "Atendimento fictício finalizado",
    });
    await expect(execute("edit", { ...basic, demandId })).rejects.toThrow(
      /encerrada/,
    );
    await execute("status", {
      demandId,
      status: "ARQUIVADA",
      reason: "Arquivamento para consulta",
    });
    const data = await getData();
    const d = data.demands.find((d) => d.id === demandId)!;
    expect(d.status).toBe("ARQUIVADA");
    expect(d.documents.length).toBeGreaterThan(0);
    expect(d.responses.length).toBeGreaterThan(0);
    expect(
      data.events.filter((e) => e.demandId === demandId).length,
    ).toBeGreaterThan(12);
    expect(data.metrics.total).toBe(await db.demand.count());
    await expect(
      db.demand.delete({ where: { id: demandId } }),
    ).rejects.toThrow();
    await db.$disconnect();
    expect(
      await db.demand.findUnique({ where: { id: demandId } }),
    ).not.toBeNull();
  });
  it.each(["CANCELADA", "ARQUIVADA"])(
    "impede anexos e pareceres em demanda %s",
    async (status) => {
      const { demandId: id } = (await execute("demand", basic)) as {
        demandId: number;
      };
      await execute("status", {
        demandId: id,
        status,
        reason: "Encerramento de teste",
      });
      const filesBefore = await readdir(config.uploadDir);
      const eventsBefore = await db.event.count({ where: { demandId: id } });
      await expect(saveDocument(documentForm(id))).rejects.toThrow(
        /apenas consulta/,
      );
      await expect(
        execute("opinion", {
          demandId: id,
          subject: "Parecer de teste",
          sender: "Autor fictício",
          content: "Resumo de demonstração",
          receivedOn: today(),
          keywords: "teste, bloqueio",
          processType: "Teste",
        }),
      ).rejects.toThrow(/apenas consulta/);
      expect(await readdir(config.uploadDir)).toEqual(filesBefore);
      expect(await db.response.count({ where: { demandId: id } })).toBe(0);
      expect(await db.document.count({ where: { demandId: id } })).toBe(0);
      expect(await db.event.count({ where: { demandId: id } })).toBe(
        eventsBefore,
      );
    },
  );
});
