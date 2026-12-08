"use client";
import { useState } from "react";
import { historyDetails } from "@/lib/history";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { active, dateLabel, stages, statuses, timeLabel } from "@/lib/domain";
import {
  AutoForm,
  Badge,
  DeadlineBadge,
  DemandTable,
  Disclosure,
  DocumentList,
  Empty,
  PageHeading,
  UploadForm,
  useApp,
} from "./ui";
import { FlowPanel, OpinionForm, RequestForm } from "./demands";
import {
  ArrowUpRight,
  ArrowRight,
  Clock3,
  FolderClosed,
  MessageSquareText,
  TriangleAlert,
  CheckCheck,
} from "lucide-react";

export function Dashboard() {
  const { data } = useApp();
  const { metrics } = data;
  const urgent = data.demands
    .filter((d) => active(d.status) && d.deadlines[0])
    .sort((a, b) => a.deadlines[0].dueOn.localeCompare(b.deadlines[0].dueOn))
    .slice(0, 4);
  const pending = data.demands
    .flatMap((d) =>
      d.requests
        .filter((r) => r.status === "PENDENTE")
        .map((r) => ({ ...r, code: d.code })),
    )
    .sort((a, b) => (a.dueOn || "9999").localeCompare(b.dueOn || "9999"))
    .slice(0, 3);
  const cards = [
    {
      label: "Demandas registradas",
      value: metrics.total,
      description: "Todo o acervo",
      icon: FolderClosed,
      href: "/demandas",
      color: "navy",
    },
    {
      label: "Em acompanhamento",
      value: metrics.active,
      description: "Demandas ativas",
      icon: Clock3,
      href: "/demandas?status=ATIVAS",
      color: "green",
    },
    {
      label: "Próximas do vencimento",
      value: metrics.near,
      description: `Nos próximos ${data.settings.alertDays} dias`,
      icon: Clock3,
      href: "#prazos",
      color: "amber",
    },
    {
      label: "Demandas atrasadas",
      value: metrics.overdue,
      description: "Precisam de atenção",
      icon: TriangleAlert,
      href: "#prazos",
      color: "red",
    },
    {
      label: "Aguardando resposta",
      value: metrics.pending,
      description: "Solicitações pendentes",
      icon: MessageSquareText,
      href: "/solicitacoes?status=PENDENTE",
      color: "blue",
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="ASSESSORIA JURÍDICA / VISÃO GERAL"
        title="Painel de acompanhamento"
        description="Uma visão clara das demandas, prazos e próximos passos."
        action={
          <Link className="button primary" href="/demandas/nova">
            ＋ Nova demanda
          </Link>
        }
      />
      <div className="overview-note">
        <span className="live-dot" />
        Informações do banco local
        <span className="date-note">
          {dateLabel(data.settings.today)} · Ambiente de demonstração
        </span>
      </div>
      <div className="metrics">
        {cards.map((c) => (
          <Link className={`metric ${c.color}`} href={c.href} key={c.label}>
            <div className="metric-label">
              <span>{c.label}</span>
              <c.icon size={19} />
            </div>
            <strong>{c.value.toString().padStart(2, "0")}</strong>
            <small>
              {c.description}
              <ArrowUpRight size={15} />
            </small>
          </Link>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel" id="prazos">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PRIORIDADES</span>
              <h2>Prazos em acompanhamento</h2>
            </div>
            <Clock3 size={20} className="muted" />
          </div>
          {urgent.length ? (
            urgent.map((d) => (
              <Link className="list-row" key={d.id} href={`/demandas/${d.id}`}>
                <div className="row-main">
                  <small className="code">{d.code}</small>
                  <strong>{d.subject}</strong>
                  <small>{statuses[d.status as keyof typeof statuses]}</small>
                </div>
                <DeadlineBadge due={d.deadlines[0].dueOn} />
                <ArrowUpRight size={17} />
              </Link>
            ))
          ) : (
            <Empty text="Nenhum prazo ativo para acompanhar." />
          )}
          <Link className="panel-footer" href="/demandas?status=ATIVAS">
            Consultar demandas em acompanhamento <ArrowRight size={16} />
          </Link>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">DISTRIBUIÇÃO</span>
              <h2>Demandas por etapa</h2>
            </div>
            <span className="count">{metrics.total}</span>
          </div>
          <div className="distribution">
            {Object.entries(statuses).map(([key, label], i) => {
              const count = data.demands.filter((d) => d.status === key).length;
              return (
                <Link
                  href={`/demandas?status=${key}`}
                  key={key}
                  className="distribution-row"
                >
                  <div>
                    <span>{label}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className={`bar bar-${i}`}
                      style={{
                        width: `${metrics.total ? (count / metrics.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="panel-footer muted">
            <CheckCheck size={16} />A conclusão preserva o histórico e os
            documentos.
          </div>
        </section>
      </div>
      <div className="dashboard-grid lower">
        <section className="panel">
          <div className="panel-heading">
            <h2>Demandas recentes</h2>
            <Link className="text-link" href="/demandas">
              Ver todas →
            </Link>
          </div>
          <DemandTable demands={data.demands.slice(0, 4)} />
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>Aguardando retorno</h2>
            <span className="count">{metrics.pending}</span>
          </div>
          {pending.length ? (
            pending.map((r) => (
              <Link
                className="list-row"
                href={`/solicitacoes/${r.id}`}
                key={r.id}
              >
                <div>
                  <small className="code">
                    {r.code} · Solicitação #{r.id}
                  </small>
                  <strong>{r.subject}</strong>
                  <small>{r.contact.sector}</small>
                </div>
                <DeadlineBadge due={r.dueOn} />
              </Link>
            ))
          ) : (
            <Empty text="Todas as solicitações foram respondidas." />
          )}
          <Link className="panel-footer" href="/solicitacoes">
            Acompanhar solicitações <ArrowRight size={16} />
          </Link>
        </section>
      </div>
      <p className="footnote">
        SGDJ · Protótipo acadêmico · Todos os registros são fictícios.
        Integrações externas são registradas manualmente.
      </p>
    </>
  );
}
export function RequestsPage({ initialStatus }: { initialStatus: string }) {
  const { data } = useApp();
  const [status, setStatus] = useState(initialStatus);
  const [demandId, setDemandId] = useState("");
  const [newDemand, setNewDemand] = useState("");
  const records = data.demands
    .flatMap((d) => d.requests.map((r) => ({ ...r, demand: d })))
    .filter(
      (r) =>
        (!status || r.status === status) &&
        (!demandId || r.demandId === Number(demandId)),
    );
  return (
    <>
      <PageHeading
        eyebrow="COMUNICAÇÃO E RETORNOS"
        title="Solicitações de informação"
        description="Acompanhe o que foi solicitado, a quem e as respostas recebidas."
      />
      <div className="panel filters">
        <div className="field">
          <label htmlFor="request-status">Situação</label>
          <select
            id="request-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Todas</option>
            <option value="PENDENTE">Pendentes</option>
            <option value="CONCLUIDA">Respondidas / concluídas</option>
            <option value="ARQUIVADA">Arquivadas</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="request-demand">Demanda</label>
          <select
            id="request-demand"
            value={demandId}
            onChange={(e) => setDemandId(e.target.value)}
          >
            <option value="">Todas as demandas</option>
            {data.demands.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} · {d.subject}
              </option>
            ))}
          </select>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            setStatus("");
            setDemandId("");
          }}
        >
          Limpar filtros
        </button>
      </div>
      <section className="panel">
        <div className="panel-heading">
          <h2>
            Solicitações registradas{" "}
            <span className="count">{records.length}</span>
          </h2>
        </div>
        {records.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Solicitação</th>
                  <th>Destinatário / setor / campus</th>
                  <th>Enviada em</th>
                  <th>Prazo</th>
                  <th>Situação</th>
                  <th>Recebida em</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Link
                        className="record-link"
                        href={`/solicitacoes/${r.id}`}
                      >
                        <small>
                          {r.demand.code} · #{r.id}
                        </small>
                        <strong>{r.subject}</strong>
                      </Link>
                    </td>
                    <td>
                      {r.contact.name}
                      <small>
                        {r.contact.sector} · {r.contact.campus}
                      </small>
                    </td>
                    <td>{dateLabel(r.sentOn)}</td>
                    <td>
                      <DeadlineBadge
                        due={r.dueOn}
                        isActive={r.status === "PENDENTE"}
                      />
                    </td>
                    <td>
                      <Badge
                        status={r.status}
                        label={
                          r.status === "CONCLUIDA"
                            ? "Respondida / concluída"
                            : undefined
                        }
                      />
                    </td>
                    <td>
                      {r.receivedOn ? dateLabel(r.receivedOn) : "Aguardando"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty text="Nenhuma solicitação corresponde aos filtros." />
        )}
      </section>
      <Disclosure title="Nova solicitação de informação">
        <div className="field">
          <label htmlFor="new-request-demand">Demanda de origem</label>
          <select
            id="new-request-demand"
            value={newDemand}
            onChange={(e) => setNewDemand(e.target.value)}
          >
            <option value="">Selecione uma demanda ativa…</option>
            {data.demands
              .filter((d) => active(d.status))
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} · {d.subject}
                </option>
              ))}
          </select>
        </div>
        {newDemand && (
          <RequestForm
            key={newDemand}
            demand={data.demands.find((d) => d.id === Number(newDemand))!}
          />
        )}
      </Disclosure>
    </>
  );
}
export function FlowPage() {
  const { data } = useApp();
  const [id, setId] = useState("");
  const demand = data.demands.find((d) => d.id === Number(id));
  return (
    <>
      <PageHeading
        eyebrow="TRAMITAÇÃO INSTITUCIONAL"
        title="Fluxo jurídico"
        description="Assessoria, Procuradoria e Reitoria: etapas documentadas em um só lugar."
      />
      <section className="panel padded">
        <div className="field">
          <label htmlFor="flow-demand">Selecionar demanda</label>
          <select
            id="flow-demand"
            value={id}
            onChange={(e) => setId(e.target.value)}
          >
            <option value="">
              Selecione para consultar ou registrar etapas…
            </option>
            {data.demands.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} · {d.subject}
              </option>
            ))}
          </select>
        </div>
        {demand ? (
          <>
            <h2 className="section-title">
              {demand.code} · {demand.subject}
            </h2>
            <Badge status={demand.status} />
            <FlowPanel demand={demand} />
            <Link
              className="text-link"
              href={`/demandas/${demand.id}?aba=fluxo`}
            >
              Abrir dossiê da demanda →
            </Link>
          </>
        ) : (
          <>
            <div className="notice">
              Registro manual — integrações automáticas não configuradas.
            </div>
            {data.demands
              .filter((d) => d.flows.length)
              .map((d) => (
                <button
                  className="list-row button-row"
                  key={d.id}
                  onClick={() => setId(String(d.id))}
                >
                  <div>
                    <strong>
                      {d.code} · {d.subject}
                    </strong>
                    <small>
                      {stages[d.flows.at(-1)!.stage as keyof typeof stages]} ·{" "}
                      {dateLabel(d.flows.at(-1)!.occurredOn)}
                    </small>
                  </div>
                  <Badge status={d.status} />
                  <ArrowUpRight size={18} />
                </button>
              ))}
          </>
        )}
      </section>
    </>
  );
}
export function OpinionsPage({ responseId }: { responseId?: number }) {
  const { data } = useApp();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [demandId, setDemandId] = useState("");
  const all = data.demands.flatMap((d) =>
    d.responses
      .filter((r) => r.type === "PARECER")
      .map((r) => ({ ...r, demand: d })),
  );
  if (responseId) {
    const r = all.find((r) => r.id === responseId);
    if (!r) return <Empty text="Parecer não encontrado." />;
    return (
      <>
        <Link className="back-link" href="/pareceres">
          ← Banco de pareceres
        </Link>
        <PageHeading
          eyebrow={`PARECER #${r.id} · ${r.demand.code}`}
          title={r.subject}
          description={`${r.processType} · ${dateLabel(r.receivedOn)} · ${r.sender}`}
        />
        <section className="panel padded">
          <p className="tags">
            {r.keywords.split(",").map((k) => (
              <span className="badge green" key={k}>
                {k.trim()}
              </span>
            ))}
          </p>
          <p className="prose">{r.content}</p>
          <Link
            className="text-link"
            href={`/demandas/${r.demand.id}?aba=pareceres`}
          >
            Demanda de origem: {r.demand.code} →
          </Link>
          <h2 className="section-title">Documentos do parecer</h2>
          <DocumentList demand={r.demand} responseId={r.id} />
          <Disclosure title="Anexar documento ao parecer">
            <UploadForm demand={r.demand} responseId={r.id} />
          </Disclosure>
        </section>
      </>
    );
  }
  const records = all.filter(
    (r) =>
      (!q ||
        [r.subject, r.keywords]
          .join(" ")
          .toLocaleLowerCase("pt-BR")
          .includes(q.toLocaleLowerCase("pt-BR"))) &&
      (!type || r.processType === type),
  );
  return (
    <>
      <PageHeading
        eyebrow="CONHECIMENTO E MEMÓRIA"
        title="Banco de pareceres"
        description="Recupere registros e documentos de demandas anteriores."
      />
      <section className="panel filters">
        <div className="field search-field">
          <label htmlFor="opinion-q">
            Pesquisar por assunto ou palavra-chave
          </label>
          <input
            id="opinion-q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ex.: orientação, contratação…"
          />
        </div>
        <div className="field">
          <label htmlFor="opinion-type">Tipo de processo</label>
          <select
            id="opinion-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">Todos os tipos</option>
            {[...new Set(all.map((r) => r.processType))].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            setQ("");
            setType("");
          }}
        >
          Limpar filtros
        </button>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>
            Pareceres disponíveis{" "}
            <span className="count">{records.length}</span>
          </h2>
        </div>
        {records.length ? (
          records.map((r) => (
            <Link
              key={r.id}
              className="list-row opinion-row"
              href={`/pareceres/${r.id}`}
            >
              <div>
                <small className="code">
                  {r.demand.code} · {r.processType}
                </small>
                <strong>{r.subject}</strong>
                <small>{r.keywords}</small>
              </div>
              <span>{dateLabel(r.receivedOn)}</span>
              <ArrowUpRight size={18} />
            </Link>
          ))
        ) : (
          <Empty text="Nenhum parecer corresponde à pesquisa." />
        )}
      </section>
      <Disclosure title="Cadastrar novo parecer">
        <div className="field">
          <label htmlFor="opinion-demand">Demanda de origem</label>
          <select
            id="opinion-demand"
            value={demandId}
            onChange={(e) => setDemandId(e.target.value)}
          >
            <option value="">Selecione…</option>
            {data.demands.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} · {d.subject}
              </option>
            ))}
          </select>
        </div>
        {demandId && (
          <OpinionForm
            key={demandId}
            demand={data.demands.find((d) => d.id === Number(demandId))!}
          />
        )}
      </Disclosure>
      <p className="footnote">
        Pesquisa textual. RS31 — sugestões automáticas por similaridade:
        evolução futura.
      </p>
    </>
  );
}
export function HistoryList({
  demandId,
  action = "",
  date = "",
  author = "",
}: {
  demandId?: number;
  action?: string;
  date?: string;
  author?: string;
}) {
  const { data } = useApp();
  const records = data.events.filter(
    (e) =>
      (!demandId || e.demandId === demandId) &&
      (!action || e.action === action) &&
      (!date ||
        new Intl.DateTimeFormat("en-CA", {
          timeZone: "America/Sao_Paulo",
        }).format(new Date(e.createdAt)) === date) &&
      (!author || e.userId === author),
  );
  return records.length ? (
    <ol className="timeline">
      {records.map((e) => (
        <li key={e.id}>
          <div>
            <div className="event-heading">
              <strong>{e.action}</strong>
              <small>{timeLabel(e.createdAt)}</small>
            </div>
            <small>
              {e.user.name} · {e.entity} #{e.entityId} · Evento #{e.id}
            </small>
            <p className="event-details">{historyDetails(e.details)}</p>
            {!demandId && (
              <Link
                className="text-link"
                href={`/demandas/${e.demandId}?aba=historico`}
              >
                {data.demands.find((d) => d.id === e.demandId)?.code} · Abrir
                demanda →
              </Link>
            )}
          </div>
        </li>
      ))}
    </ol>
  ) : (
    <Empty text="Nenhum evento para estes filtros." />
  );
}
export function HistoryPage() {
  const { data } = useApp();
  const [action, setAction] = useState("");
  const [date, setDate] = useState("");
  const [author, setAuthor] = useState("");
  return (
    <>
      <PageHeading
        eyebrow="RASTREABILIDADE"
        title="Histórico de atividades"
        description="Registro permanente das ações da Assessoria. Consulta em ordem mais recente."
      />
      <div className="filters panel">
        <div className="field">
          <label htmlFor="event-action">Tipo de evento</label>
          <select
            id="event-action"
            value={action}
            onChange={(e) => setAction(e.target.value)}
          >
            <option value="">Todos os eventos</option>
            {[...new Set(data.events.map((e) => e.action))].sort().map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="event-date">Data do evento</label>
          <input
            id="event-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="event-author">Autor</label>
          <select
            id="event-author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          >
            <option value="">Todos os autores</option>
            <option value="demo">Usuário de demonstração</option>
          </select>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            setAction("");
            setDate("");
            setAuthor("");
          }}
        >
          Limpar filtros
        </button>
      </div>
      <section className="panel padded">
        <HistoryList action={action} date={date} author={author} />
      </section>
    </>
  );
}
export function PurchaseCreate() {
  const { data } = useApp();
  const router = useRouter();
  return (
    <Disclosure title="Cadastrar processo de compra / licitação">
      <AutoForm
        action="purchase"
        submit="Criar processo"
        onDone={(result) => router.push(`/compras/${result.purchaseId}`)}
        fields={[
          {
            name: "demandId",
            label: "Demanda de origem",
            type: "select",
            required: true,
            options: data.demands
              .filter((d) => active(d.status) && !d.purchase)
              .map((d) => ({ value: d.id, label: `${d.code} · ${d.subject}` })),
            hint: "Crie uma demanda antes de registrar o processo.",
          },
          {
            name: "reference",
            label: "Referência fictícia do processo",
            required: true,
          },
          {
            name: "description",
            label: "Descrição do processo",
            type: "textarea",
            required: true,
          },
          {
            name: "highlightThree",
            label: "Destacar as três menores propostas elegíveis",
            type: "checkbox",
          },
        ]}
      />
    </Disclosure>
  );
}
