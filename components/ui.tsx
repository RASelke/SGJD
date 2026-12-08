"use client";
import { createContext, useContext, useId, useState } from "react";
import type { Snapshot, DemandView } from "@/lib/services";
import { schemas, type ActionName } from "@/lib/validation";
import {
  active,
  dateLabel,
  deadlineAlert,
  mayComplementDemand,
  statuses,
  origins,
} from "@/lib/domain";
import { ArrowUpRight, FileText, Inbox } from "lucide-react";
import Link from "next/link";

export const AppContext = createContext<{
  data: Snapshot;
  refresh: () => Promise<void>;
  notify: (s: string) => void;
} | null>(null);
export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("Contexto indisponível.");
  return value;
}
export type Option = { value: string | number; label: string };
export const options = (values: Record<string, string>): Option[] =>
  Object.entries(values).map(([value, label]) => ({ value, label }));
export type Field = {
  name: string;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "date"
    | "number"
    | "select"
    | "file"
    | "email";
  required?: boolean;
  options?: Option[];
  value?: string | number | null;
  hint?: string;
  min?: string | number;
  max?: number;
  full?: boolean;
};
export function AutoForm({
  action,
  fields,
  fixed = {},
  submit = "Salvar registro",
  onDone,
  confirm,
  upload = false,
}: {
  action: ActionName;
  fields: Field[];
  fixed?: Record<string, string | number>;
  submit?: string;
  onDone?: (result: Record<string, unknown>) => void;
  confirm?: string;
  upload?: boolean;
}) {
  const { refresh, notify, data } = useApp();
  const uid = useId();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = new FormData(form);
    Object.entries(fixed).forEach(([k, v]) => payload.set(k, String(v)));
    const raw = Object.fromEntries(payload);
    const parsed = schemas[action].safeParse(raw);
    if (!parsed.success) {
      const next: Record<string, string[]> = {};
      parsed.error.issues.forEach((i) => {
        const key = String(i.path[0] || "form");
        next[key] = [...(next[key] || []), i.message];
      });
      setErrors(next);
      setError("Revise os campos destacados.");
      return;
    }
    if (upload) {
      const file = payload.get("file");
      if (
        !(file instanceof File) ||
        !file.size ||
        file.size > data.settings.maxUploadBytes
      ) {
        setErrors({
          file: ["Selecione um arquivo dentro do limite informado."],
        });
        return;
      }
    }
    if (confirm && !window.confirm(confirm)) return;
    setBusy(true);
    setError("");
    setErrors({});
    try {
      const response = await fetch(
        upload ? "/api/documentos" : "/api/acoes",
        upload
          ? { method: "POST", body: payload }
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action, data: raw }),
            },
      );
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Não foi possível salvar.");
        setErrors(result.fields || {});
        return;
      }
      try {
        await refresh();
      } catch {
        setError(
          "Registro salvo. Não foi possível atualizar a tela; recarregue a página antes de continuar.",
        );
        return;
      }
      if (action !== "edit") form.reset();
      notify(result.message);
      onDone?.(result);
    } catch {
      setError(
        "Falha de conexão. Seus dados continuam no formulário; tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={save} className="form-grid" aria-busy={busy}>
      {fields.map((field) => {
        const id = uid + field.name;
        const errorId = id + "-error";
        const hintId = id + "-hint";
        const common = {
          id,
          name: field.name,
          required: field.required,
          "aria-invalid": !!errors[field.name],
          "aria-describedby":
            [field.hint ? hintId : "", errors[field.name] ? errorId : ""]
              .filter(Boolean)
              .join(" ") || undefined,
        };
        return (
          <div
            className={`field ${field.full || field.type === "textarea" ? "full" : ""}`}
            key={field.name}
          >
            <label htmlFor={id}>
              {field.label}
              {field.required && <span aria-hidden="true"> *</span>}
            </label>
            {field.type === "select" ? (
              <select {...common} defaultValue={String(field.value ?? "")}>
                <option value="">Selecione…</option>
                {field.options?.map((o) => (
                  <option value={o.value} key={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : field.type === "textarea" ? (
              <textarea
                {...common}
                rows={3}
                maxLength={10000}
                defaultValue={String(field.value ?? "")}
              />
            ) : field.type === "file" ? (
              <input
                {...common}
                type="file"
                accept={data.settings.extensions.map((e) => "." + e).join(",")}
              />
            ) : (
              <input
                {...common}
                type={field.type || "text"}
                defaultValue={String(field.value ?? "")}
                min={field.min}
                max={field.max}
                maxLength={
                  field.type === "text" || !field.type ? 10000 : undefined
                }
              />
            )}
            {field.hint && <small id={hintId}>{field.hint}</small>}
            {errors[field.name] && (
              <small id={errorId} className="field-error">
                {errors[field.name].join(" ")}
              </small>
            )}
          </div>
        );
      })}
      {error && (
        <p className="error-message full" role="alert">
          {error}
        </p>
      )}
      <div className="full form-actions">
        <button className="button primary" type="submit" disabled={busy}>
          {busy ? "Salvando…" : submit}
        </button>
      </div>
    </form>
  );
}
export function Disclosure({
  title,
  children,
  open = false,
}: {
  title: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details className="disclosure" open={open}>
      <summary>
        {title}
        <span aria-hidden="true">＋</span>
      </summary>
      <div className="disclosure-body">{children}</div>
    </details>
  );
}
export function Empty({
  text = "Nenhum registro encontrado.",
  children,
}: {
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="empty">
      <Inbox size={26} aria-hidden="true" />
      <p>{text}</p>
      {children}
    </div>
  );
}
export function Badge({ status, label }: { status: string; label?: string }) {
  return (
    <span
      className={`badge ${status === "CONCLUIDA" ? "green" : status === "CANCELADA" ? "red" : status === "ARQUIVADA" ? "gray" : "blue"}`}
    >
      {label ||
        statuses[status as keyof typeof statuses] ||
        (status === "PENDENTE" ? "Pendente" : status)}
    </span>
  );
}
export function DeadlineBadge({
  due,
  isActive = true,
}: {
  due?: string | null;
  isActive?: boolean;
}) {
  const { data } = useApp();
  const label = deadlineAlert(
    due,
    isActive,
    data.settings.alertDays,
    data.settings.today,
  );
  return (
    <span className="deadline">
      <span>{dateLabel(due)}</span>
      {label && (
        <small
          className={
            label === "Atrasada"
              ? "red-text"
              : label === "Próxima do vencimento"
                ? "amber-text"
                : "muted"
          }
        >
          {label}
        </small>
      )}
    </span>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function DemandTable({
  demands,
  returnTo = "/demandas",
}: {
  demands: DemandView[];
  returnTo?: string;
}) {
  return demands.length ? (
    <div
      className="table-wrap"
      role="region"
      aria-label="Tabela de demandas"
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            <th>Demanda / assunto</th>
            <th>Origem</th>
            <th>Etapa atual</th>
            <th>Responsável</th>
            <th>Recebimento</th>
            <th>Prazo</th>
            <th>
              <span className="sr-only">Abrir</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {demands.map((d) => (
            <tr key={d.id}>
              <td>
                <Link
                  className="record-link"
                  href={`/demandas/${d.id}?retorno=${encodeURIComponent(returnTo)}`}
                >
                  <small>{d.code}</small>
                  <strong>{d.subject}</strong>
                </Link>
              </td>
              <td>{origins[d.origin as keyof typeof origins] || d.origin}</td>
              <td>
                <Badge status={d.status} />
              </td>
              <td>{d.contact?.name || "Assessoria Jurídica"}</td>
              <td>{dateLabel(d.receivedOn)}</td>
              <td>
                <DeadlineBadge
                  due={d.deadlines[0]?.dueOn}
                  isActive={active(d.status)}
                />
              </td>
              <td>
                <Link aria-label={`Abrir ${d.code}`} href={`/demandas/${d.id}`}>
                  <ArrowUpRight size={18} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty text="Nenhuma demanda corresponde aos filtros." />
  );
}
export function DocumentList({
  demand,
  responseId,
  requestId,
}: {
  demand: DemandView;
  responseId?: number | null;
  requestId?: number;
}) {
  const documents = demand.documents.filter(
    (d) =>
      (responseId === undefined || d.responseId === responseId) &&
      (!requestId || d.requestId === requestId),
  );
  return documents.length ? (
    <div className="document-list">
      {documents.map((d) => (
        <div className="document" key={d.id}>
          <FileText size={22} aria-hidden="true" />
          <div>
            <strong>{d.originalName}</strong>
            <small>
              {d.type} · {(d.size / 1024).toFixed(1)} KB ·{" "}
              {dateLabel(d.createdAt)} · {d.user.name}
              {d.requestId ? ` · Solicitação #${d.requestId}` : ""}
              {d.responseId ? ` · Resposta/parecer #${d.responseId}` : ""}
            </small>
          </div>
          <div className="inline-actions">
            <a
              href={`/api/documentos/${d.id}`}
              target="_blank"
              rel="noreferrer"
            >
              Abrir
            </a>
            <a href={`/api/documentos/${d.id}?download=1`}>Baixar</a>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <Empty text="Nenhum documento associado a este registro." />
  );
}
export function UploadForm({
  demand,
  responseId,
  requestId,
}: {
  demand: DemandView;
  responseId?: number;
  requestId?: number;
}) {
  const { data } = useApp();
  if (!mayComplementDemand(demand.status)) {
    return (
      <p className="notice">
        O envio de anexos fica indisponível em demandas canceladas ou arquivadas.
        Os documentos existentes continuam disponíveis para consulta.
      </p>
    );
  }
  return (
    <AutoForm
      action="document"
      upload
      fixed={{
        demandId: demand.id,
        ...(responseId ? { responseId } : {}),
        ...(requestId ? { requestId } : {}),
      }}
      submit="Anexar documento"
      fields={[
        {
          name: "file",
          label: "Arquivo fictício",
          type: "file",
          required: true,
          hint: `Limite provisório: ${data.settings.maxUploadBytes / 1024 / 1024} MB. Formatos: ${data.settings.extensions.join(", ")}.`,
          full: true,
        },
        {
          name: "type",
          label: "Tipo de documento",
          required: true,
          value: "Documento de demonstração",
        },
        ...(!requestId && !responseId
          ? [
              {
                name: "requestId",
                label: "Vincular à solicitação (opcional)",
                type: "select" as const,
                options: demand.requests.map((r) => ({
                  value: r.id,
                  label: `#${r.id} — ${r.subject}`,
                })),
              },
              {
                name: "responseId",
                label: "Vincular à resposta ou parecer (opcional)",
                type: "select" as const,
                options: demand.responses.map((r) => ({
                  value: r.id,
                  label: `#${r.id} — ${r.subject}`,
                })),
              },
            ]
          : []),
      ]}
    />
  );
}
