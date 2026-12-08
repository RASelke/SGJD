export const statuses = {
  ASSESSORIA: "Em assessoria",
  PROCURADORIA_AGUARDANDO_RESPOSTA: "Aguardando Procuradoria",
  REITORIA_AGUARDANDO_ASSINATURA: "Aguardando assinatura",
  CONCLUIDA: "Concluída",
  CANCELADA: "Cancelada",
  ARQUIVADA: "Arquivada",
} as const;
export const origins = {
  EMAIL: "E-mail",
  MENSAGEM: "Mensagem",
  PRESENCIAL: "Presencial",
  SIGAA: "SIGAA",
  CORREIO: "Correio",
  OUTRO: "Outro",
} as const;
export const responseTypes = {
  MANIFESTACAO: "Manifestação",
  PARECER: "Parecer",
  DECISAO: "Decisão",
  IMPUGNACAO: "Impugnação",
  OUTRA: "Outra",
} as const;
export const stages = {
  PROCURADORIA: "Encaminhamento à Procuradoria",
  MANIFESTACAO: "Manifestação do Procurador",
  REITORIA: "Encaminhamento à Reitoria",
  ASSINATURA: "Situação da assinatura",
} as const;
export const active = (status: string) =>
  [
    "ASSESSORIA",
    "PROCURADORIA_AGUARDANDO_RESPOSTA",
    "REITORIA_AGUARDANDO_ASSINATURA",
  ].includes(status);
export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export const now = () => new Date().toISOString();
export function dateLabel(value?: string | null) {
  return value
    ? value.slice(0, 10).split("-").reverse().join("/")
    : "Sem prazo";
}
export function timeLabel(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(value));
}
export const money = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export function addDays(base: string, days: number) {
  const d = new Date(base + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
// RD01–RD03: o dia inicial é excluído; nenhuma lista oficial de feriados é presumida.
export function calculateDeadline(
  base: string,
  days: number,
  unit: string,
  holidays: string[] = [],
): string {
  let result = base;
  let remaining = days;
  while (remaining > 0) {
    result = addDays(result, 1);
    const weekday = new Date(result + "T12:00:00Z").getUTCDay();
    if (
      unit === "CORRIDOS" ||
      (weekday !== 0 && weekday !== 6 && !holidays.includes(result))
    )
      remaining--;
  }
  return result;
}
export function deadlineAlert(
  due?: string | null,
  isActive = true,
  threshold = 3,
  base = today(),
): string {
  if (!due || !isActive) return "";
  if (due < base) return "Atrasada";
  if (due <= addDays(base, threshold)) return "Próxima do vencimento";
  return "No prazo";
}
// RD08–RD09: sem requisitos obrigatórios, não há classificação.
export function eligible(
  requirements: { id: number; required: boolean }[],
  evaluations: { requirementId: number; met: boolean }[],
) {
  const required = requirements.filter((r) => r.required);
  return (
    required.length > 0 &&
    required.every((r) =>
      evaluations.some((e) => e.requirementId === r.id && e.met),
    )
  );
}
export function rankProposals<
  T extends {
    id: number;
    priceCents: number;
    evaluations: { requirementId: number; met: boolean }[];
  },
>(requirements: { id: number; required: boolean }[], proposals: T[]) {
  return proposals
    .filter((p) => eligible(requirements, p.evaluations))
    .sort((a, b) => a.priceCents - b.priceCents || a.id - b.id);
}
