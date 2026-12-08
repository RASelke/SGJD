import { mkdir, writeFile } from "node:fs/promises";
import { db } from "../lib/db";
import { audit } from "../lib/services";
import { addDays, now, today } from "../lib/domain";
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
      await tx.user.upsert({
        where: { id: config.userId },
        create: { id: config.userId, name: config.userName },
        update: { name: config.userName },
      });
      const contact = await tx.contact.create({
        data: {
          name: "Contato de demonstração",
          sector: "Setor de Compras",
          campus: "Campus Demonstração",
          email: "compras@example.test",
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
          "Análise de minuta de contrato de serviços",
          "ASSESSORIA",
          "EMAIL",
          "Contratos",
        ],
        [
          "Consulta administrativa de unidade acadêmica",
          "PROCURADORIA_AGUARDANDO_RESPOSTA",
          "SIGAA",
          "Consulta administrativa",
        ],
        [
          "Processo de aquisição de equipamentos",
          "ASSESSORIA",
          "PRESENCIAL",
          "Compras e licitações",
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
          "REITORIA_AGUARDANDO_ASSINATURA",
          "CORREIO",
          "Contratos",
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
        "Destinatário fictício · Setor de Compras · Campus Demonstração.",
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
          "minuta, contrato, serviços",
          "Contratos",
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
        const steps =
          index === 1
            ? ["PROCURADORIA"]
            : ["PROCURADORIA", "MANIFESTACAO", "REITORIA", "ASSINATURA"];
        for (const [step, stage] of steps.entries()) {
          const f = await tx.flow.create({
            data: {
              demandId: demands[index].id,
              stage,
              occurredOn: addDays(base, -10 + step),
              destination:
                stage === "PROCURADORIA" || stage === "MANIFESTACAO"
                  ? "Procuradoria de demonstração"
                  : "Reitoria de demonstração",
              notes:
                "Registro manual fictício para demonstrar a etapa. Nenhum envio externo foi realizado.",
              signature: stage === "ASSINATURA" ? "ASSINADA" : null,
            },
          });
          if (stage === "MANIFESTACAO")
            await tx.response.create({
              data: {
                demandId: demands[index].id,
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
            demands[index].id,
            "Fluxo jurídico registrado",
            "Etapa",
            f.id,
            `${stage}; registro manual de demonstração.`,
          );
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
            userId: config.userId,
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
      const purchase = await tx.purchase.create({
        data: {
          demandId: demands[2].id,
          reference: "DEMO-COMPRA-001",
          description: "Aquisição de equipamentos de demonstração",
          highlightThree: true,
        },
      });
      await audit(
        tx,
        demands[2].id,
        "Processo de compra cadastrado",
        "Processo",
        purchase.id,
        "Processo fictício com destaque das três menores elegíveis.",
      );
      const item = await tx.purchaseItem.create({
        data: {
          purchaseId: purchase.id,
          description: "Estação de trabalho fictícia",
          quantity: 5,
          unit: "unidades",
          specification:
            "Equipamento genérico para demonstração. Memória e garantia segundo critérios fictícios.",
        },
      });
      await audit(
        tx,
        demands[2].id,
        "Item de compra cadastrado",
        "Item",
        item.id,
        "Cinco equipamentos fictícios.",
      );
      const requirements = [];
      for (const description of [
        "Memória mínima especificada",
        "Garantia de 12 meses",
        "Entrega no prazo definido",
      ]) {
        const r = await tx.requirement.create({
          data: { purchaseId: purchase.id, description, required: true },
        });
        requirements.push(r);
        await audit(
          tx,
          demands[2].id,
          "Requisito do edital cadastrado",
          "Requisito",
          r.id,
          description,
        );
      }
      for (const [i, [name, priceCents]] of [
        ["Fornecedor Alfa", 1850000],
        ["Fornecedor Beta", 1725000],
        ["Fornecedor Gama", 1990000],
        ["Fornecedor Delta", 1500000],
      ].entries()) {
        const supplier = await tx.supplier.create({
          data: {
            name: String(name),
            contact: `fornecedor${i + 1}@example.test`,
          },
        });
        const p = await tx.proposal.create({
          data: {
            purchaseId: purchase.id,
            supplierId: supplier.id,
            priceCents: Number(priceCents),
            receivedOn: addDays(base, -2),
            notes: "Proposta fictícia para avaliação manual.",
          },
        });
        await audit(
          tx,
          demands[2].id,
          "Proposta cadastrada",
          "Proposta",
          p.id,
          `${name}; ${priceCents} centavos.`,
        );
        for (const [ri, r] of requirements.entries()) {
          const met = !(i === 3 && ri === 1);
          const e = await tx.evaluation.create({
            data: {
              purchaseId: purchase.id,
              proposalId: p.id,
              requirementId: r.id,
              met,
              notes: met
                ? "Atendimento registrado manualmente no cenário fictício."
                : "Garantia insuficiente no exemplo fictício.",
              author: config.userName,
            },
          });
          await audit(
            tx,
            demands[2].id,
            "Proposta avaliada",
            "Avaliação",
            e.id,
            `${name}: ${r.description}: ${met ? "atendido" : "não atendido"}.`,
          );
        }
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
