import { mkdir, writeFile } from "node:fs/promises";
import { db, ensureDemoUser } from "../lib/db";
import { audit, updateStatus } from "../lib/services";
import { addDays, flowStatus, now, today, type FlowStage } from "../lib/domain";
import { config } from "../lib/config";

export async function seed() {
  await mkdir(config.uploadDir, { recursive: true });
  const content = Buffer.from(
    "SGDJ — ARQUIVO FICTÍCIO DE DEMONSTRAÇÃO\nEste arquivo contém somente texto sintético para apresentação acadêmica.\nNão contém parecer, dado pessoal ou documento institucional real.\n",
  );
  const storedName = "demonstracao-seed.txt";
  // Mesmo conteúdo de exemplo em arquivos distintos, sem duplicar associações do dossiê.
  for (let i = 1; i <= 8; i++)
    await writeFile(`${config.uploadDir}/seed-${i}.txt`, content);
  const result = await db.$transaction(
    async (tx) => {
      if (
        await tx.event.findFirst({ where: { action: "Carga de demonstração" } })
      )
        return "Seed já aplicado. Registros existentes foram preservados.";
      const user = await ensureDemoUser(tx);
      const contact = await tx.contact.create({
        data: {
          name: "Contato de demonstração",
          sector: "Unidade de Apoio Acadêmico",
          campus: "Campus Demonstração",
          email: "apoio-academico@example.test",
        },
      });
      await tx.contact.create({
        data: {
          name: "Participante fictício",
          sector: "Unidade Acadêmica",
          campus: "Campus Exemplo",
          email: "unidade@example.test",
        },
      });
      const base = today();
      const receivedOn = addDays(base, -14);
      const cases = [
        [
          "Análise de minuta de termo de cooperação",
          "ASSESSORIA",
          "EMAIL",
          "Cooperação institucional",
        ],
        [
          "Consulta administrativa de unidade acadêmica",
          "ASSESSORIA",
          "SIGAA",
          "Consulta administrativa",
        ],
        [
          "Consulta sobre registro de atividade de extensão",
          "ASSESSORIA",
          "PRESENCIAL",
          "Extensão acadêmica",
        ],
        [
          "Orientação administrativa concluída",
          "CONCLUIDA",
          "MENSAGEM",
          "Orientação administrativa",
        ],
        [
          "Solicitação com resposta recebida",
          "ASSESSORIA",
          "EMAIL",
          "Consulta administrativa",
        ],
        [
          "Revisão documental aguardando assinatura",
          "ASSESSORIA",
          "CORREIO",
          "Cooperação institucional",
        ],
        [
          "Consulta cancelada para demonstração",
          "CANCELADA",
          "OUTRO",
          "Consulta administrativa",
        ],
        [
          "Dossiê arquivado de demonstração",
          "ARQUIVADA",
          "EMAIL",
          "Orientação administrativa",
        ],
      ];
      const demands = [];
      for (const [
        index,
        [subject, status, origin, processType],
      ] of cases.entries()) {
        const record = await tx.demand.create({
          data: {
            code: "SEED-" + crypto.randomUUID(),
            subject,
            status,
            origin,
            processType,
            originDetails:
              "Registro manual de exemplo fictício. Integração automática não configurada.",
            description:
              "Cenário sintético de demonstração para acompanhar registros, documentos e etapas. Sem conteúdo jurídico ou institucional real.",
            receivedOn,
            contactId: contact.id,
            createdAt: now(),
            updatedAt: now(),
          },
        });
        const d = await tx.demand.update({
          where: { id: record.id },
          data: { code: `DMD-${String(record.id).padStart(4, "0")}` },
        });
        demands.push(d);
        await audit(
          tx,
          d.id,
          "Demanda cadastrada",
          "Demanda",
          d.id,
          `${d.code}: ${subject}. Dados fictícios de demonstração.`,
        );
        if (status !== "ASSESSORIA")
          await audit(
            tx,
            d.id,
            "Status alterado",
            "Demanda",
            d.id,
            `Situação de demonstração: ${status}.`,
          );
        if ([0, 1, 2, 4, 5].includes(index)) {
          const dueOn = addDays(
            base,
            index === 0 ? 2 : index === 1 ? -2 : 8 + index,
          );
          const days = Math.round(
            (new Date(dueOn + "T12:00Z").getTime() -
              new Date(receivedOn + "T12:00Z").getTime()) /
              86400000,
          );
          const p = await tx.deadline.create({
            data: {
              demandId: d.id,
              days,
              unit: "CORRIDOS",
              baseOn: receivedOn,
              dueOn,
              reason: "Prazo sintético relativo à primeira execução do seed.",
              createdAt: now(),
              author: config.userName,
            },
          });
          await audit(
            tx,
            d.id,
            "Prazo registrado",
            "Prazo",
            p.id,
            `Prazo de demonstração: ${dueOn}.`,
          );
        }
      }
      const pending = await tx.informationRequest.create({
        data: {
          demandId: demands[1].id,
          subject: "Informações complementares da unidade",
          content:
            "Solicitação fictícia de informações para complementar o dossiê de demonstração.",
          contactId: contact.id,
          sentOn: addDays(base, -3),
          dueOn: addDays(base, 1),
        },
      });
      await audit(
        tx,
        demands[1].id,
        "Solicitação registrada",
        "Solicitação",
        pending.id,
        "Destinatário fictício · Unidade de Apoio Acadêmico · Campus Demonstração.",
      );
      const answered = await tx.informationRequest.create({
        data: {
          demandId: demands[4].id,
          subject: "Confirmação de dados para acompanhamento",
          content: "Solicitação de exemplo para demonstrar resposta vinculada.",
          contactId: contact.id,
          sentOn: addDays(base, -5),
          dueOn: addDays(base, 2),
          status: "CONCLUIDA",
          receivedOn: addDays(base, -1),
        },
      });
      const response = await tx.response.create({
        data: {
          demandId: demands[4].id,
          requestId: answered.id,
          sender: "Contato de demonstração",
          type: "OUTRA",
          subject: "Informações recebidas da unidade",
          content:
            "Resposta fictícia: informações demonstrativas recebidas para registro e teste do vínculo.",
          receivedOn: addDays(base, -1),
        },
      });
      await audit(
        tx,
        demands[4].id,
        "Solicitação registrada",
        "Solicitação",
        answered.id,
        "Solicitação fictícia para demonstração de retorno.",
      );
      await audit(
        tx,
        demands[4].id,
        "Resposta recebida",
        "Resposta",
        response.id,
        `Resposta vinculada à solicitação #${answered.id}.`,
      );
      const opinions = [];
      for (const [i, subject, keywords, processType] of [
        [
          3,
          "Orientação sobre organização documental",
          "orientação, documentos, organização",
          "Orientação administrativa",
        ],
        [
          0,
          "Registro de referência sobre minuta",
          "minuta, cooperação, parceria",
          "Cooperação institucional",
        ],
        [
          7,
          "Memória de atendimento administrativo",
          "memória, consulta, arquivo",
          "Orientação administrativa",
        ],
      ] as const) {
        const r = await tx.response.create({
          data: {
            demandId: demands[i].id,
            type: "PARECER",
            subject,
            keywords,
            processType,
            sender: "Autor fictício da demonstração",
            content:
              "Parecer inteiramente fictício. Registro acadêmico sem recomendação jurídica. Serve apenas para validar cadastro, pesquisa e documentos associados.",
            receivedOn: addDays(base, -2),
          },
        });
        opinions.push(r);
        await audit(
          tx,
          demands[i].id,
          "Parecer cadastrado",
          "Resposta",
          r.id,
          `${subject}; palavras-chave: ${keywords}.`,
        );
      }
      for (const index of [1, 5]) {
        const d = demands[index];
        let status = d.status;
        const steps: FlowStage[] =
          index === 1
            ? ["PROCURADORIA"]
            : ["PROCURADORIA", "MANIFESTACAO", "REITORIA", "ASSINATURA"];
        for (const [step, stage] of steps.entries()) {
          const signature = stage === "ASSINATURA" ? "AGUARDANDO" : null;
          const f = await tx.flow.create({
            data: {
              demandId: d.id,
              stage,
              occurredOn: addDays(base, -10 + step),
              destination:
                stage === "PROCURADORIA" || stage === "MANIFESTACAO"
                  ? "Procuradoria de demonstração"
                  : "Reitoria de demonstração",
              notes:
                "Registro manual fictício para demonstrar a etapa. Nenhum envio externo foi realizado.",
              signature,
            },
          });
          if (stage === "MANIFESTACAO")
            await tx.response.create({
              data: {
                demandId: d.id,
                type: "MANIFESTACAO",
                subject: "Manifestação do Procurador — exemplo",
                content:
                  "Manifestação fictícia recebida externamente e registrada manualmente.",
                sender: "Participante fictício da Procuradoria",
                receivedOn: f.occurredOn,
              },
            });
          await audit(
            tx,
            d.id,
            "Fluxo jurídico registrado",
            "Etapa",
            f.id,
            `${stage}; registro manual de demonstração.`,
          );
          const nextStatus = flowStatus(stage, signature);
          await updateStatus(tx, d.id, status, nextStatus, f.notes);
          status = nextStatus;
        }
      }
      for (let i = 0; i < demands.length; i++) {
        const d = demands[i];
        const opinion = opinions.find((p) => p.demandId === d.id);
        const doc = await tx.document.create({
          data: {
            demandId: d.id,
            originalName: opinion ? "parecer-ficticio.txt" : storedName,
            storedName: `seed-${i + 1}.txt`,
            mime: "text/plain; charset=utf-8",
            size: content.length,
            type: opinion ? "Parecer fictício" : "Documento de demonstração",
            createdAt: now(),
            userId: user.id,
            responseId: opinion?.id || (i === 4 ? response.id : null),
            requestId: i === 4 ? answered.id : null,
          },
        });
        await audit(
          tx,
          d.id,
          "Documento anexado",
          "Documento",
          doc.id,
          "Arquivo de exemplo gerado com texto fictício.",
        );
      }
      await audit(
        tx,
        demands[0].id,
        "Carga de demonstração",
        "Seed",
        "v1",
        "Carga idempotente concluída; registros fictícios preservados em execuções posteriores.",
      );
      return `Seed concluído: ${demands.length} demandas fictícias e todos os módulos preenchidos.`;
    },
    { timeout: 30000 },
  );
  console.log(result);
}
if (process.argv[1]?.endsWith("seed.ts"))
  seed()
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
