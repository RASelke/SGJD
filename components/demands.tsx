"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  active,
  dateLabel,
  deadlineAlert,
  mayComplementDemand,
  origins,
  responseTypes,
  stages,
  statuses,
  timeLabel,
} from "@/lib/domain";
import type { DemandView } from "@/lib/services";
import {
  AutoForm,
  Badge,
  DeadlineBadge,
  DemandTable,
  Disclosure,
  DocumentList,
  Empty,
  options,
  PageHeading,
  UploadForm,
  useApp,
  type Field,
} from "./ui";
import { HistoryList } from "./modules";

export function DemandForm({ demand }: { demand?: DemandView }) {
  const { data } = useApp();
  const router = useRouter();
  const fields: Field[] = [
    {
      name: "subject",
      label: "Assunto",
      required: true,
      value: demand?.subject,
      full: true,
    },
    {
      name: "description",
      label: "Descrição",
      required: true,
      type: "textarea",
      value: demand?.description,
    },
    {
      name: "processType",
      label: "Tipo de processo",
      value: demand?.processType,
    },
    {
      name: "origin",
      label: "Canal de origem",
      type: "select",
      options: options(origins),
      required: true,
      value: demand?.origin || "EMAIL",
    },
    {
      name: "originDetails",
      label: "Detalhes da origem",
      value: demand?.originDetails,
      hint: "Obrigatório para Outro. Registro manual — integração automática não configurada.",
    },
    {
      name: "receivedOn",
      label: "Data de recebimento",
      type: "date",
      required: true,
      value: demand?.receivedOn || data.settings.today,
    },
    {
      name: "contactId",
      label: "Responsável / contato (opcional)",
      type: "select",
      options: data.contacts.map((c) => ({
        value: c.id,
        label: `${c.name} · ${c.sector}`,
      })),
      value: demand?.contactId,
    },
    ...(!demand
      ? [
          {
            name: "days",
            label: "Prazo inicial em dias (opcional)",
            type: "number" as const,
            min: 1,
            max: 3650,
            hint: "Nenhum prazo de 10 dias é aplicado automaticamente.",
          },
          {
            name: "unit",
            label: "Unidade de prazo",
            type: "select" as const,
            options: options({
              CORRIDOS: "Dias corridos",
              UTEIS: "Dias úteis",
            }),
            value: "CORRIDOS",
          },
        ]
      : []),
  ];
  return (
    <AutoForm
      action={demand ? "edit" : "demand"}
      fixed={demand ? { demandId: demand.id } : {}}
      fields={fields}
      submit={demand ? "Salvar alterações" : "Cadastrar demanda"}
      onDone={(result) => {
        if (!demand) router.push(`/demandas/${result.demandId}`);
      }}
    />
  );
}
export function ContactForm() {
  return (
    <Disclosure title="Cadastrar contato fictício">
      <p className="muted">
        Contatos representam participantes do processo e não recebem conta de
        acesso.
      </p>
      <AutoForm
        action="contact"
        submit="Cadastrar contato"
        fields={[
          { name: "name", label: "Nome do contato", required: true },
          { name: "sector", label: "Setor / instituição", required: true },
          {
            name: "campus",
            label: "Campus / unidade fictícia",
            required: true,
          },
          {
            name: "email",
            label: "E-mail fictício (opcional)",
            type: "email",
            hint: "Use o domínio example.test.",
          },
        ]}
      />
    </Disclosure>
  );
}
export function DemandsPage() {
  const { data } = useApp();
  const router = useRouter();
  const search = useSearchParams();
  const q = (search.get("q") || "").toLocaleLowerCase("pt-BR");
  const status = search.get("status") || "";
  const origin = search.get("origin") || "";
  const contact = search.get("contact") || "";
  const deadline = search.get("prazo") || "";
  const deadlineLabel =
    deadline === "atrasadas"
      ? "Atrasada"
      : deadline === "proximas"
        ? "Próxima do vencimento"
        : "";
  const start = search.get("start") || "";
  const end = search.get("end") || "";
  const filtered = data.demands.filter(
    (d) =>
      (!q ||
        [d.code, d.subject, d.description, d.processType, d.originDetails]
          .join(" ")
          .toLocaleLowerCase("pt-BR")
          .includes(q)) &&
      (!status ||
        (status === "ATIVAS" ? active(d.status) : d.status === status)) &&
      (!origin || d.origin === origin) &&
      (!contact || String(d.contactId) === contact) &&
      (!deadlineLabel ||
        deadlineAlert(
          d.deadlines[0]?.dueOn,
          active(d.status),
          data.settings.alertDays,
          data.settings.today,
        ) === deadlineLabel) &&
      (!start || d.receivedOn >= start) &&
      (!end || d.receivedOn <= end),
  );
  return (
    <>
      <PageHeading
        eyebrow="ACOMPANHAMENTO"
        title="Demandas"
        description="Cada caso, seus documentos e todo o caminho percorrido."
        action={
          <Link className="button primary" href="/demandas/nova">
            ＋ Nova demanda
          </Link>
        }
      />
      <form
        className="filters panel"
        key={search.toString()}
        onSubmit={(e) => {
          e.preventDefault();
          const values = new FormData(e.currentTarget);
          const params = new URLSearchParams();
          values.forEach((v, k) => {
            if (v) params.set(k, String(v));
          });
          router.push("/demandas?" + params.toString());
        }}
      >
        <div className="field search-field">
          <label htmlFor="q">Buscar demanda</label>
          <input
            id="q"
            name="q"
            defaultValue={search.get("q") || ""}
            placeholder="Código, assunto, descrição, tipo de processo ou detalhes da origem"
          />
        </div>
        <div className="field">
          <label htmlFor="status">Etapa / status</label>
          <select id="status" name="status" defaultValue={status}>
            <option value="">Todas as situações</option>
            <option value="ATIVAS">Em acompanhamento</option>
            {options(statuses).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="origin">Origem</label>
          <select id="origin" name="origin" defaultValue={origin}>
            <option value="">Todos os canais</option>
            {options(origins).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="contact">Responsável</label>
          <select id="contact" name="contact" defaultValue={contact}>
            <option value="">Todos os responsáveis</option>
            {data.contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="prazo">Prazo</label>
          <select
            id="prazo"
            name="prazo"
            defaultValue={deadlineLabel ? deadline : ""}
          >
            <option value="">Todos os prazos</option>
            <option value="atrasadas">Atrasadas</option>
            <option value="proximas">Próximas do vencimento</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="start">Recebida de</label>
          <input type="date" id="start" name="start" defaultValue={start} />
        </div>
        <div className="field">
          <label htmlFor="end">Até</label>
          <input type="date" id="end" name="end" defaultValue={end} />
        </div>
        <div className="filter-actions">
          <button className="button primary">Aplicar filtros</button>
          <Link className="button secondary" href="/demandas">
            Limpar
          </Link>
        </div>
      </form>
      <section className="panel">
        <div className="panel-heading">
          <h2>
            Demandas registradas{" "}
            <span className="count">{filtered.length}</span>
          </h2>
          <span className="muted">Dados fictícios de demonstração</span>
        </div>
        <DemandTable
          demands={filtered}
          returnTo={"/demandas?" + search.toString()}
        />
      </section>
    </>
  );
}
export function NewDemandPage() {
  return (
    <>
      <PageHeading
        eyebrow="DEMANDAS / CADASTRO"
        title="Nova demanda"
        description="Registre o recebimento para iniciar o acompanhamento."
        action={
          <Link className="button secondary" href="/demandas">
            Voltar à lista
          </Link>
        }
      />
      <section className="panel padded">
        <h2>Informações da demanda</h2>
        <p className="muted">
          Campos com * são obrigatórios. O código será gerado ao salvar.
        </p>
        <DemandForm />
      </section>
      <ContactForm />
    </>
  );
}
export function RequestForm({ demand }: { demand: DemandView }) {
  const { data } = useApp();
  return (
    <>
      <AutoForm
        action="request"
        fixed={{ demandId: demand.id }}
        submit="Salvar solicitação"
        fields={[
          {
            name: "subject",
            label: "Assunto da solicitação",
            required: true,
            full: true,
          },
          {
            name: "content",
            label: "Conteúdo",
            type: "textarea",
            required: true,
          },
          {
            name: "contactId",
            label: "Destinatário · setor / campus",
            type: "select",
            required: true,
            options: data.contacts.map((c) => ({
              value: c.id,
              label: `${c.name} · ${c.sector} · ${c.campus}`,
            })),
          },
          {
            name: "sentOn",
            label: "Data de envio",
            type: "date",
            required: true,
            value: data.settings.today,
            min: demand.receivedOn,
          },
          { name: "dueOn", label: "Prazo de retorno (opcional)", type: "date" },
        ]}
      />
      <ContactForm />
    </>
  );
}
export function OpinionForm({ demand }: { demand: DemandView }) {
  const { data } = useApp();
  if (!mayComplementDemand(demand.status)) {
    return (
      <p className="notice">
        O cadastro de pareceres fica indisponível em demandas canceladas ou
        arquivadas. Os pareceres existentes continuam disponíveis para consulta.
      </p>
    );
  }
  return (
    <AutoForm
      action="opinion"
      fixed={{ demandId: demand.id }}
      submit="Cadastrar parecer"
      fields={[
        {
          name: "subject",
          label: "Assunto do parecer",
          required: true,
          full: true,
        },
        { name: "sender", label: "Autor / remetente fictício", required: true },
        {
          name: "receivedOn",
          label: "Data do parecer",
          type: "date",
          required: true,
          value: data.settings.today,
        },
        { name: "processType", label: "Tipo de processo", required: true },
        {
          name: "keywords",
          label: "Palavras-chave",
          required: true,
          hint: "Separe as palavras por vírgulas.",
        },
        {
          name: "content",
          label: "Resumo fictício",
          type: "textarea",
          required: true,
        },
      ]}
    />
  );
}
export function FlowPanel({ demand }: { demand: DemandView }) {
  const { data } = useApp();
  return (
    <>
      <div className="notice">
        Registro manual — integração automática com e-mail, SIGAA e assinatura
        não configurada.
      </div>
      <div className="process-strip">
        <span>01 · Assessoria</span>
        <span>02 · Procuradoria</span>
        <span>03 · Reitoria</span>
        <span>04 · Assinatura</span>
      </div>
      {demand.flows.length ? (
        <ol className="timeline">
          {demand.flows.map((f) => (
            <li key={f.id}>
              <div>
                <strong>{stages[f.stage as keyof typeof stages]}</strong>
                <small>
                  {dateLabel(f.occurredOn)} · {f.destination}
                </small>
                <p>{f.notes}</p>
                {f.stage === "ASSINATURA" && (
                  <Badge status={f.signature || "AGUARDANDO"} />
                )}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <Empty text="Nenhuma etapa externa registrada. O acompanhamento começa na Assessoria." />
      )}
      {active(demand.status) && (
        <Disclosure title="Registrar etapa do fluxo jurídico">
          <AutoForm
            action="flow"
            fixed={{ demandId: demand.id }}
            submit="Registrar etapa manual"
            confirm="Confirmar o registro desta etapa e a alteração de situação, quando aplicável?"
            fields={[
              {
                name: "stage",
                label: "Etapa",
                type: "select",
                required: true,
                options: options(stages),
              },
              {
                name: "occurredOn",
                label: "Data da etapa",
                type: "date",
                required: true,
                value: data.settings.today,
                min: demand.receivedOn,
              },
              {
                name: "destination",
                label: "Destinatário / participante fictício",
                required: true,
              },
              {
                name: "signature",
                label: "Situação da assinatura (etapa de assinatura)",
                type: "select",
                value: "AGUARDANDO",
                options: options({
                  AGUARDANDO: "Aguardando",
                  ASSINADA: "Assinada externamente",
                  DEVOLVIDA: "Devolvida",
                  CANCELADA: "Cancelada",
                }),
              },
              {
                name: "notes",
                label: "Observações / manifestação recebida",
                type: "textarea",
                required: true,
                hint: "Siga a sequência: Procuradoria → manifestação → Reitoria → assinatura.",
              },
            ]}
          />
        </Disclosure>
      )}
    </>
  );
}
export function DemandDetail({ demand }: { demand: DemandView }) {
  const { data } = useApp();
  const search = useSearchParams();
  const tab = search.get("aba") || "geral";
  const back = search.get("retorno");
  const canEdit = active(demand.status);
  const tabs = {
    geral: "Visão geral",
    documentos: "Documentos",
    solicitacoes: "Solicitações e respostas",
    fluxo: "Fluxo jurídico",
    pareceres: "Pareceres",
    historico: "Histórico",
  };
  return (
    <>
      <Link
        className="back-link"
        href={back?.startsWith("/demandas?") ? back : "/demandas"}
      >
        ← Voltar às demandas
      </Link>
      <PageHeading
        eyebrow={demand.code}
        title={demand.subject}
        description={`${demand.processType || "Demanda jurídica"} · Recebida em ${dateLabel(demand.receivedOn)}`}
        action={<Badge status={demand.status} />}
      />
      <div className="detail-summary panel">
        <div>
          <small>RESPONSÁVEL</small>
          <strong>{demand.contact?.name || "Assessoria Jurídica"}</strong>
        </div>
        <div>
          <small>ORIGEM</small>
          <strong>{origins[demand.origin as keyof typeof origins]}</strong>
        </div>
        <div>
          <small>PRAZO VIGENTE</small>
          <DeadlineBadge due={demand.deadlines[0]?.dueOn} isActive={canEdit} />
        </div>
        <div>
          <small>ÚLTIMA ATUALIZAÇÃO</small>
          <strong>{timeLabel(demand.updatedAt)}</strong>
        </div>
      </div>
      <nav className="tabs" aria-label="Seções da demanda">
        {Object.entries(tabs).map(([key, label]) => (
          <Link
            key={key}
            className={tab === key ? "selected" : ""}
            href={`?aba=${key}${back ? "&retorno=" + encodeURIComponent(back) : ""}`}
            aria-current={tab === key ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <section className="panel padded">
        {tab === "geral" && (
          <>
            <h2>Sobre a demanda</h2>
            <p className="prose">{demand.description}</p>
            <dl className="definition">
              <div>
                <dt>Detalhes da origem</dt>
                <dd>{demand.originDetails || "Não informados"}</dd>
              </div>
              <div>
                <dt>Setor / campus responsável</dt>
                <dd>
                  {demand.contact
                    ? `${demand.contact.sector} · ${demand.contact.campus}`
                    : "Assessoria Jurídica"}
                </dd>
              </div>
            </dl>
            {canEdit && (
              <Disclosure title="Editar informações da demanda">
                <DemandForm demand={demand} />
              </Disclosure>
            )}
            {(canEdit ||
              demand.status === "CONCLUIDA" ||
              demand.status === "CANCELADA") && (
              <Disclosure title="Alterar situação / concluir / arquivar">
                <p className="muted">
                  Encaminhamentos são registrados na aba Fluxo jurídico.
                  Demandas encerradas permanecem consultáveis.
                </p>
                <AutoForm
                  action="status"
                  fixed={{ demandId: demand.id }}
                  submit="Confirmar alteração de situação"
                  confirm="Confirmar a mudança de situação? O motivo ficará no histórico."
                  fields={[
                    {
                      name: "status",
                      label: "Nova situação",
                      type: "select",
                      required: true,
                      options: options(
                        canEdit
                          ? {
                              ASSESSORIA: "Em assessoria",
                              CONCLUIDA: "Concluída",
                              CANCELADA: "Cancelada",
                              ARQUIVADA: "Arquivada",
                            }
                          : { ARQUIVADA: "Arquivada" },
                      ).filter((o) => o.value !== demand.status),
                    },
                    {
                      name: "reason",
                      label: "Motivo da alteração",
                      type: "textarea",
                      required: true,
                    },
                  ]}
                />
              </Disclosure>
            )}
            <h2 className="section-title">Prazos e prorrogações</h2>
            {demand.deadlines.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Versão</th>
                      <th>Base</th>
                      <th>Contagem</th>
                      <th>Data limite</th>
                      <th>Motivo / autor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demand.deadlines.map((p, i) => (
                      <tr key={p.id}>
                        <td>
                          {i === 0 ? "Vigente" : "Anterior"} · #{p.id}
                        </td>
                        <td>{dateLabel(p.baseOn)}</td>
                        <td>
                          {p.days} dias{" "}
                          {p.unit === "UTEIS" ? "úteis" : "corridos"}
                        </td>
                        <td>{dateLabel(p.dueOn)}</td>
                        <td>
                          {p.reason}
                          <small>
                            {p.author} · {timeLabel(p.createdAt)}
                          </small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty text="Esta demanda ainda não tem prazo definido." />
            )}
            {canEdit && (
              <Disclosure
                title={
                  demand.deadlines.length ? "Prorrogar prazo" : "Definir prazo"
                }
              >
                <p className="muted">
                  O dia inicial é excluído. Calendário provisório:{" "}
                  {data.settings.holidays.length
                    ? data.settings.holidays.map(dateLabel).join(", ")
                    : "nenhum feriado cadastrado"}
                  . Alerta: até {data.settings.alertDays} dias corridos antes do
                  vencimento.
                </p>
                <AutoForm
                  action="deadline"
                  fixed={{ demandId: demand.id }}
                  submit="Registrar prazo"
                  fields={[
                    {
                      name: "days",
                      label: "Quantidade de dias",
                      type: "number",
                      required: true,
                      min: 1,
                      max: 3650,
                    },
                    {
                      name: "unit",
                      label: "Unidade",
                      type: "select",
                      value: "UTEIS",
                      required: true,
                      options: options({
                        UTEIS: "Dias úteis",
                        CORRIDOS: "Dias corridos",
                      }),
                    },
                    {
                      name: "baseOn",
                      label: "Data-base da contagem",
                      type: "date",
                      required: true,
                      value: demand.deadlines[0]?.dueOn || demand.receivedOn,
                      min: demand.receivedOn,
                    },
                    {
                      name: "reason",
                      label: "Justificativa",
                      type: "textarea",
                      required: true,
                    },
                  ]}
                />
              </Disclosure>
            )}
          </>
        )}
        {tab === "documentos" && (
          <>
            <h2>Dossiê de documentos</h2>
            <DocumentList demand={demand} />
            <Disclosure title="Anexar documento fictício">
              <UploadForm demand={demand} />
            </Disclosure>
          </>
        )}
        {tab === "solicitacoes" && (
          <>
            <h2>Solicitações e respostas</h2>
            {demand.requests.length ? (
              demand.requests.map((r) => (
                <Link
                  className="list-row"
                  href={`/solicitacoes/${r.id}`}
                  key={r.id}
                >
                  <div>
                    <strong>{r.subject}</strong>
                    <small>
                      {r.contact.name} · {r.contact.sector} · {r.contact.campus}
                    </small>
                  </div>
                  <Badge
                    status={r.status}
                    label={
                      r.status === "CONCLUIDA"
                        ? "Respondida / concluída"
                        : undefined
                    }
                  />
                  <DeadlineBadge
                    due={r.dueOn}
                    isActive={r.status === "PENDENTE"}
                  />
                </Link>
              ))
            ) : (
              <Empty text="Nenhuma solicitação registrada." />
            )}
            {canEdit && (
              <Disclosure title="Nova solicitação de informação">
                <RequestForm demand={demand} />
              </Disclosure>
            )}
          </>
        )}
        {tab === "fluxo" && <FlowPanel demand={demand} />}
        {tab === "pareceres" && (
          <>
            <h2>Pareceres vinculados</h2>
            {demand.responses
              .filter((r) => r.type === "PARECER")
              .map((r) => (
                <Link
                  className="list-row"
                  key={r.id}
                  href={`/pareceres/${r.id}`}
                >
                  <div>
                    <strong>{r.subject}</strong>
                    <small>
                      {r.keywords} · {r.processType}
                    </small>
                  </div>
                  <span>{dateLabel(r.receivedOn)} →</span>
                </Link>
              ))}
            {!demand.responses.some((r) => r.type === "PARECER") && (
              <Empty text="Nenhum parecer vinculado." />
            )}
            <Disclosure title="Cadastrar parecer">
              <OpinionForm demand={demand} />
            </Disclosure>
          </>
        )}
        {tab === "historico" && (
          <>
            <h2>Histórico da demanda</h2>
            <HistoryList demandId={demand.id} />
          </>
        )}
        {!Object.hasOwn(tabs, tab) && (
          <Empty text="Seção não encontrada. Selecione uma das abas acima." />
        )}
      </section>
    </>
  );
}
export function RequestDetail({
  demand,
  requestId,
}: {
  demand: DemandView;
  requestId: number;
}) {
  const r = demand.requests.find((r) => r.id === requestId)!;
  const { data } = useApp();
  return (
    <>
      <Link className="back-link" href="/solicitacoes">
        ← Todas as solicitações
      </Link>
      <PageHeading
        eyebrow={`SOLICITAÇÃO #${r.id} · ${demand.code}`}
        title={r.subject}
        description={`${r.contact.name} · ${r.contact.sector} · ${r.contact.campus}`}
        action={
          <Badge
            status={r.status}
            label={
              r.status === "CONCLUIDA" ? "Respondida / concluída" : undefined
            }
          />
        }
      />
      <section className="panel padded">
        <p className="prose">{r.content}</p>
        <div className="detail-summary">
          <div>
            <small>ENVIADA EM</small>
            <strong>{dateLabel(r.sentOn)}</strong>
          </div>
          <div>
            <small>PRAZO DE RETORNO</small>
            <DeadlineBadge due={r.dueOn} isActive={r.status === "PENDENTE"} />
          </div>
          <div>
            <small>RESPOSTA RECEBIDA EM</small>
            <strong>
              {r.receivedOn ? dateLabel(r.receivedOn) : "Aguardando resposta"}
            </strong>
          </div>
        </div>
        <Link
          className="text-link"
          href={`/demandas/${demand.id}?aba=solicitacoes`}
        >
          Abrir demanda de origem: {demand.code} →
        </Link>
        {r.response ? (
          <>
            <h2 className="section-title">
              Resposta registrada · #{r.response.id}
            </h2>
            <p>
              <strong>{r.response.subject}</strong>
            </p>
            <small>
              {responseTypes[r.response.type as keyof typeof responseTypes]} ·{" "}
              {r.response.sender} · {dateLabel(r.response.receivedOn)}
            </small>
            <p className="prose">{r.response.content}</p>
            <DocumentList demand={demand} responseId={r.response.id} />
            <Disclosure title="Anexar documento à resposta">
              <UploadForm
                demand={demand}
                requestId={r.id}
                responseId={r.response.id}
              />
            </Disclosure>
          </>
        ) : (
          r.status === "PENDENTE" &&
          active(demand.status) && (
            <Disclosure title="Registrar resposta recebida" open>
              <AutoForm
                action="response"
                fixed={{ demandId: demand.id, requestId: r.id }}
                submit="Registrar resposta"
                fields={[
                  {
                    name: "sender",
                    label: "Remetente fictício",
                    required: true,
                    value: r.contact.name,
                  },
                  {
                    name: "type",
                    label: "Tipo da resposta",
                    type: "select",
                    required: true,
                    value: "OUTRA",
                    options: options(responseTypes),
                  },
                  {
                    name: "subject",
                    label: "Assunto da resposta",
                    required: true,
                  },
                  {
                    name: "receivedOn",
                    label: "Data de recebimento",
                    type: "date",
                    required: true,
                    value: data.settings.today,
                    min: r.sentOn,
                  },
                  {
                    name: "content",
                    label: "Resumo / conteúdo fictício",
                    type: "textarea",
                    required: true,
                  },
                  {
                    name: "keywords",
                    label: "Palavras-chave (obrigatórias para parecer)",
                  },
                  {
                    name: "processType",
                    label: "Tipo de processo (obrigatório para parecer)",
                  },
                ]}
              />
            </Disclosure>
          )
        )}
        <h2 className="section-title">Documentos da solicitação</h2>
        <DocumentList demand={demand} requestId={r.id} responseId={null} />
        <Disclosure title="Anexar documento à solicitação">
          <UploadForm demand={demand} requestId={r.id} />
        </Disclosure>
      </section>
    </>
  );
}
