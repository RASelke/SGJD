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
export type FlowStage = keyof typeof stages;
export function flowStatus(
  stage: FlowStage,
  signature: string | null,
): keyof typeof statuses {
  switch (stage) {
    case "PROCURADORIA":
      return "PROCURADORIA_AGUARDANDO_RESPOSTA";
    case "REITORIA":
      return "REITORIA_AGUARDANDO_ASSINATURA";
    case "MANIFESTACAO":
      return "ASSESSORIA";
    case "ASSINATURA":
      return signature === "AGUARDANDO"
        ? "REITORIA_AGUARDANDO_ASSINATURA"
        : "ASSESSORIA";
  }
}

export const mayComplementDemand = (status: string) =>
  status !== "CANCELADA" && status !== "ARQUIVADA";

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
  const daysUntilDue = (Date.parse(due) - Date.parse(base)) / 86_400_000;
  if (daysUntilDue <= threshold) return "Próxima do vencimento";
  return "No prazo";
}
