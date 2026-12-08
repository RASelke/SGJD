import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { unlink, rm, writeFile } from "node:fs/promises";
import { db } from "../lib/db";
import { execute, getData } from "../lib/services";
import { getDocument, saveDocument } from "../lib/files";
import { rankProposals, today } from "../lib/domain";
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
const createdFiles: string[] = [];
beforeAll(async () => {
  await writeFile(process.env.DATABASE_URL!.slice(5), "", { flag: "wx" });
  execFileSync(
    process.execPath,
    ["node_modules/prisma/build/index.js", "migrate", "deploy"],
    { env: process.env, stdio: "pipe" },
  );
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
afterAll(async () => {
  await db.$disconnect();
  await Promise.all(
    createdFiles.map((name) => unlink(`${process.env.UPLOAD_DIR}/${name}`)),
  );
  await rm(process.env.UPLOAD_DIR!, { recursive: true, force: true });
  const file = process.env.DATABASE_URL!.slice(5);
  await unlink(file).catch(() => {});
  await unlink(file + "-journal").catch(() => {});
});
describe("Serviços com SQLite real e migração", () => {
  it("seed idempotente e dados relativos à data atual", async () => {
    const before = await db.demand.count();
    await seed();
    expect(await db.demand.count()).toBe(before);
    const data = await getData();
    expect(data.metrics.overdue).toBeGreaterThan(0);
    expect(data.metrics.near).toBeGreaterThan(0);
    const purchase = data.demands.find((d) => d.purchase)!.purchase!;
    expect(purchase.proposals).toHaveLength(4);
    expect(
      rankProposals(purchase.requirements, purchase.proposals),
    ).toHaveLength(3);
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
    const form = new FormData();
    form.set("demandId", String(demandId));
    form.set("type", "Documento de teste");
    form.set(
      "file",
      new File(["Texto totalmente fictício"], "teste.txt", {
        type: "text/plain",
      }),
    );
    const result = await saveDocument(form);
    const stored = await getDocument(result.documentId);
    expect(stored?.bytes.toString()).toBe("Texto totalmente fictício");
    expect(stored?.doc.demandId).toBe(demandId);
    createdFiles.push(stored!.doc.storedName);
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
      signature: "AGUARDANDO",
    };
    await expect(
      execute("flow", { ...raw, stage: "REITORIA" }),
    ).rejects.toThrow(/sequência/);
    for (const stage of [
      "PROCURADORIA",
      "MANIFESTACAO",
      "REITORIA",
      "ASSINATURA",
    ])
      await execute("flow", { ...raw, stage, signature: "ASSINADA" });
    expect(await db.flow.count({ where: { demandId } })).toBe(4);
    expect(
      (await db.demand.findUniqueOrThrow({ where: { id: demandId } })).status,
    ).toBe("REITORIA_AGUARDANDO_ASSINATURA");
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
  it("T18/T19/T20: cadastro, avaliação e classificação refletem critérios novos", async () => {
    const result = (await execute("purchase", {
      demandId,
      reference: "TESTE-001",
      description: "Processo sintético",
      highlightThree: true,
    })) as { purchaseId: number };
    const purchaseId = result.purchaseId;
    await execute("item", {
      purchaseId,
      description: "Item sintético",
      quantity: 2,
      unit: "unidades",
      specification: "Especificação fictícia",
    });
    await execute("requirement", {
      purchaseId,
      description: "Garantia fictícia",
      required: true,
    });
    await execute("proposal", {
      purchaseId,
      supplier: "Fornecedor de teste",
      price: 100,
      receivedOn: today(),
    });
    let p = (await getData()).demands.find((d) => d.id === demandId)!.purchase!;
    expect(rankProposals(p.requirements, p.proposals)).toHaveLength(0);
    await execute("evaluation", {
      proposalId: p.proposals[0].id,
      requirementId: p.requirements[0].id,
      met: true,
    });
    p = (await getData()).demands.find((d) => d.id === demandId)!.purchase!;
    expect(rankProposals(p.requirements, p.proposals)).toHaveLength(1);
    await execute("requirement", {
      purchaseId,
      description: "Novo critério obrigatório",
      required: true,
    });
    p = (await getData()).demands.find((d) => d.id === demandId)!.purchase!;
    expect(rankProposals(p.requirements, p.proposals)).toHaveLength(0);
    const foreign = await db.requirement.findFirstOrThrow({
      where: { purchaseId: { not: purchaseId } },
    });
    await expect(
      execute("evaluation", {
        proposalId: p.proposals[0].id,
        requirementId: foreign.id,
        met: true,
      }),
    ).rejects.toThrow(/mesmo processo/);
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
});
