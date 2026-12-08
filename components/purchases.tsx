"use client";
import { useState } from "react";
import Link from "next/link";
import {
  active,
  dateLabel,
  eligible,
  money,
  rankProposals,
} from "@/lib/domain";
import type { DemandView, PurchaseView } from "@/lib/services";
import { AutoForm, Disclosure, Empty, PageHeading, useApp } from "./ui";
import { PurchaseCreate } from "./modules";
import { ArrowUpRight, ClipboardCheck } from "lucide-react";

function EvaluationForm({
  purchase,
  disabled,
}: {
  purchase: PurchaseView;
  disabled: boolean;
}) {
  const [proposalId, setProposalId] = useState("");
  const [requirementId, setRequirementId] = useState("");
  const proposal = purchase.proposals.find((p) => p.id === Number(proposalId));
  const requirement = purchase.requirements.find(
    (r) => r.id === Number(requirementId),
  );
  const current = proposal?.evaluations.find(
    (e) => e.requirementId === Number(requirementId),
  );
  if (disabled)
    return (
      <p className="muted">
        A demanda está encerrada. As avaliações permanecem disponíveis para
        consulta.
      </p>
    );
  return (
    <Disclosure title="Registrar / revisar avaliação manual">
      <div className="form-grid">
        <div className="field">
          <label htmlFor="evaluation-proposal">Proposta a avaliar</label>
          <select
            id="evaluation-proposal"
            value={proposalId}
            onChange={(e) => setProposalId(e.target.value)}
          >
            <option value="">Selecione…</option>
            {purchase.proposals.map((p) => (
              <option key={p.id} value={p.id}>
                {p.supplier.name} · {money(p.priceCents)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="evaluation-requirement">Requisito do edital</label>
          <select
            id="evaluation-requirement"
            value={requirementId}
            onChange={(e) => setRequirementId(e.target.value)}
          >
            <option value="">Selecione…</option>
            {purchase.requirements.map((r) => (
              <option key={r.id} value={r.id}>
                {r.description}
              </option>
            ))}
          </select>
        </div>
      </div>
      {proposal && requirement && (
        <AutoForm
          key={`${proposalId}-${requirementId}-${current?.met}-${current?.notes}`}
          action="evaluation"
          fixed={{ proposalId: proposal.id, requirementId: requirement.id }}
          submit="Salvar avaliação manual"
          fields={[
            {
              name: "met",
              label: "Atende ao requisito selecionado",
              type: "checkbox",
              value: current?.met,
              hint: "Desmarcado significa não atendido. A avaliação é feita pela pessoa responsável.",
            },
            {
              name: "notes",
              label: "Observação da avaliação",
              type: "textarea",
              value: current?.notes,
            },
          ]}
        />
      )}
    </Disclosure>
  );
}
export function PurchasesPage({ purchaseId }: { purchaseId?: number }) {
  const { data } = useApp();
  const demand = data.demands.find((d) => d.purchase?.id === purchaseId);
  if (purchaseId) {
    if (!demand || !demand.purchase)
      return <Empty text="Processo não encontrado." />;
    return <PurchaseDetail demand={demand} purchase={demand.purchase} />;
  }
  const records = data.demands.filter((d) => d.purchase);
  return (
    <>
      <PageHeading
        eyebrow="APOIO À ANÁLISE"
        title="Compras e licitações"
        description="Itens, requisitos e propostas com avaliação registrada e rastreável."
      />
      <div className="notice">
        <ClipboardCheck size={19} />A classificação é apoio à análise e não
        substitui a decisão do responsável.
      </div>
      <section className="panel">
        <div className="panel-heading">
          <h2>
            Processos registrados{" "}
            <span className="count">{records.length}</span>
          </h2>
        </div>
        {records.length ? (
          records.map((d) => (
            <Link
              className="list-row"
              href={`/compras/${d.purchase!.id}`}
              key={d.id}
            >
              <div>
                <small className="code">
                  {d.code} · {d.purchase!.reference}
                </small>
                <strong>{d.purchase!.description}</strong>
                <small>
                  {d.purchase!.items.length} item(ns) ·{" "}
                  {d.purchase!.requirements.length} requisito(s) ·{" "}
                  {d.purchase!.proposals.length} proposta(s)
                </small>
              </div>
              <ArrowUpRight size={18} />
            </Link>
          ))
        ) : (
          <Empty text="Nenhum processo cadastrado. Vincule um processo a uma demanda existente." />
        )}
      </section>
      <PurchaseCreate />
    </>
  );
}
function PurchaseDetail({
  demand,
  purchase: p,
}: {
  demand: DemandView;
  purchase: PurchaseView;
}) {
  const { data } = useApp();
  const canEdit = active(demand.status);
  const ranked = rankProposals(p.requirements, p.proposals);
  const excluded = p.proposals.filter(
    (proposal) => !eligible(p.requirements, proposal.evaluations),
  );
  return (
    <>
      <Link className="back-link" href="/compras">
        ← Compras e licitações
      </Link>
      <PageHeading
        eyebrow={`${demand.code} · ${p.reference}`}
        title={p.description}
        description="Verifique os critérios antes de comparar os preços."
        action={
          <Link className="button secondary" href={`/demandas/${demand.id}`}>
            Abrir demanda
          </Link>
        }
      />
      <div className="notice">
        A classificação é apoio à análise e não substitui a decisão do
        responsável. Avaliação manual; nenhum vencedor é escolhido pelo sistema.
      </div>
      <section className="panel padded">
        <h2>Itens do processo</h2>
        {p.items.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produto / serviço</th>
                  <th>Quantidade</th>
                  <th>Especificação</th>
                </tr>
              </thead>
              <tbody>
                {p.items.map((i) => (
                  <tr key={i.id}>
                    <td>{i.description}</td>
                    <td>
                      {i.quantity.toLocaleString("pt-BR")} {i.unit}
                    </td>
                    <td>{i.specification}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty text="Inclua pelo menos um item de compra." />
        )}
        {canEdit && (
          <Disclosure title="Adicionar item">
            <AutoForm
              action="item"
              fixed={{ purchaseId: p.id }}
              submit="Adicionar item"
              fields={[
                {
                  name: "description",
                  label: "Produto / serviço",
                  required: true,
                },
                {
                  name: "quantity",
                  label: "Quantidade",
                  type: "number",
                  required: true,
                  min: 0.001,
                  step: "any",
                },
                {
                  name: "unit",
                  label: "Unidade de medida",
                  required: true,
                  value: "unidade",
                },
                {
                  name: "specification",
                  label: "Especificação",
                  type: "textarea",
                  required: true,
                },
              ]}
            />
          </Disclosure>
        )}
        <h2 className="section-title">Requisitos do edital</h2>
        {p.requirements.length ? (
          <ol className="requirements">
            {p.requirements.map((r) => (
              <li key={r.id}>
                <span>{r.description}</span>
                <span className="badge gray">
                  {r.required ? "Obrigatório" : "Complementar"}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <Empty text="A elegibilidade depende do cadastro de requisitos obrigatórios." />
        )}
        {canEdit && (
          <Disclosure title="Adicionar requisito">
            <AutoForm
              action="requirement"
              fixed={{ purchaseId: p.id }}
              submit="Adicionar requisito"
              fields={[
                {
                  name: "description",
                  label: "Descrição do critério",
                  required: true,
                  full: true,
                },
                {
                  name: "required",
                  label: "Requisito obrigatório para elegibilidade",
                  type: "checkbox",
                  value: true,
                },
              ]}
            />
          </Disclosure>
        )}
      </section>
      <section className="panel padded">
        <h2>Propostas e atendimento aos critérios</h2>
        <p className="muted">
          Pendente significa que o requisito ainda não foi avaliado. Só
          propostas que atendem a todos os requisitos obrigatórios entram na
          classificação.
        </p>
        {p.proposals.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fornecedor / proposta</th>
                  <th>Preço total</th>
                  {p.requirements.map((r) => (
                    <th key={r.id}>
                      {r.description}
                      {r.required ? " *" : ""}
                    </th>
                  ))}
                  <th>Elegibilidade</th>
                </tr>
              </thead>
              <tbody>
                {p.proposals.map((proposal) => (
                  <tr key={proposal.id}>
                    <td>
                      <strong>{proposal.supplier.name}</strong>
                      <small>
                        Recebida em {dateLabel(proposal.receivedOn)}
                      </small>
                      <small>{proposal.supplier.contact}</small>
                      {proposal.notes && <small>{proposal.notes}</small>}
                    </td>
                    <td>{money(proposal.priceCents)}</td>
                    {p.requirements.map((r) => {
                      const e = proposal.evaluations.find(
                        (e) => e.requirementId === r.id,
                      );
                      return (
                        <td key={r.id}>
                          <span
                            className={
                              e?.met ? "green-text" : e ? "red-text" : "muted"
                            }
                          >
                            {e
                              ? e.met
                                ? "Atendido"
                                : "Não atendido"
                              : "Pendente"}
                          </span>
                          {e?.notes && <small>{e.notes}</small>}
                        </td>
                      );
                    })}
                    <td>
                      <span
                        className={`badge ${eligible(p.requirements, proposal.evaluations) ? "green" : "amber"}`}
                      >
                        {eligible(p.requirements, proposal.evaluations)
                          ? "Elegível"
                          : "Não elegível / pendente"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty text="Nenhuma proposta recebida." />
        )}
        {canEdit && (
          <Disclosure title="Cadastrar proposta e fornecedor fictício">
            <AutoForm
              action="proposal"
              fixed={{ purchaseId: p.id }}
              submit="Cadastrar proposta"
              fields={[
                {
                  name: "supplier",
                  label: "Nome do fornecedor fictício",
                  required: true,
                },
                { name: "contact", label: "Contato fictício (opcional)" },
                {
                  name: "price",
                  label: "Preço total em R$",
                  type: "number",
                  required: true,
                  min: 0.01,
                  step: "0.01",
                  max: 10000000,
                },
                {
                  name: "receivedOn",
                  label: "Data de recebimento",
                  type: "date",
                  required: true,
                  value: data.settings.today,
                },
                { name: "notes", label: "Observações", type: "textarea" },
              ]}
            />
          </Disclosure>
        )}
        <EvaluationForm purchase={p} disabled={!canEdit} />
      </section>
      <section className="panel padded">
        <div className="panel-heading flush">
          <div>
            <span className="eyebrow">SOMENTE PROPOSTAS ELEGÍVEIS</span>
            <h2>Classificação por preço</h2>
          </div>
          <span className="count">{ranked.length}</span>
        </div>
        {ranked.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Posição</th>
                  <th>Fornecedor</th>
                  <th>Preço total</th>
                  <th>Destaque conforme configuração</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map((proposal, i) => (
                  <tr
                    key={proposal.id}
                    className={
                      p.highlightThree && i < 3 ? "rank-highlight" : ""
                    }
                  >
                    <td>
                      <strong>{String(i + 1).padStart(2, "0")}</strong>
                    </td>
                    <td>{proposal.supplier.name}</td>
                    <td>{money(proposal.priceCents)}</td>
                    <td>
                      {p.highlightThree && i < 3 ? (
                        <span className="badge green">
                          Entre as três menores elegíveis
                        </span>
                      ) : (
                        "Sem destaque"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            text={
              !p.requirements.some((r) => r.required)
                ? "Cadastre requisitos obrigatórios antes de classificar."
                : "Nenhuma proposta atende a todos os requisitos obrigatórios."
            }
          />
        )}
        <p className="muted">
          {excluded.length} proposta(s) fora da classificação:{" "}
          {excluded.map((p) => p.supplier.name).join(", ") || "nenhuma"}.
        </p>
        {canEdit && (
          <Disclosure title="Configurar destaque das três menores">
            <AutoForm
              key={String(p.highlightThree)}
              action="purchaseSettings"
              fixed={{ purchaseId: p.id }}
              submit="Salvar configuração do processo"
              fields={[
                {
                  name: "highlightThree",
                  label: "Destacar até três propostas elegíveis de menor preço",
                  type: "checkbox",
                  value: p.highlightThree,
                },
              ]}
            />
          </Disclosure>
        )}
      </section>
    </>
  );
}
