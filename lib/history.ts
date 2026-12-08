import {
  dateLabel,
  origins,
  responseTypes,
  stages,
  statuses,
  timeLabel,
} from "./domain";
const labels: Record<string, string> = {
  anterior: "Valor anterior",
  novo: "Novo valor",
  motivo: "Motivo",
  base: "Data-base",
  dias: "Dias",
  unidade: "Unidade",
  demandId: "Demanda",
  requestId: "Solicitação",
  responseId: "Resposta",
  contactId: "Contato",
  purchaseId: "Processo de compra",
  proposalId: "Proposta",
  requirementId: "Requisito",
  id: "Identificador",
  code: "Código",
  subject: "Assunto",
  description: "Descrição",
  content: "Conteúdo",
  processType: "Tipo de processo",
  origin: "Origem",
  originDetails: "Detalhes da origem",
  receivedOn: "Recebimento",
  sentOn: "Envio",
  dueOn: "Prazo",
  createdAt: "Criado em",
  updatedAt: "Atualizado em",
  status: "Situação",
  reason: "Justificativa",
  days: "Dias",
  unit: "Unidade",
  baseOn: "Data-base",
  sender: "Remetente",
  type: "Tipo",
  keywords: "Palavras-chave",
  stage: "Etapa",
  occurredOn: "Data da etapa",
  destination: "Participante / destino",
  notes: "Observações",
  signature: "Assinatura",
  statusAnterior: "Situação anterior",
  reference: "Referência",
  highlightThree: "Destacar três menores",
  quantity: "Quantidade",
  specification: "Especificação",
  required: "Obrigatório",
  supplier: "Fornecedor",
  price: "Preço em R$",
  contact: "Contato",
  met: "Atende",
  author: "Autor",
  name: "Nome",
  sector: "Setor",
  campus: "Campus",
  email: "E-mail",
  priceCents: "Preço em centavos",
  supplierId: "Fornecedor",
  entityId: "Registro",
};
const values: Record<string, string> = {
  ...origins,
  ...responseTypes,
  ...stages,
  ...statuses,
  UTEIS: "Dias úteis",
  CORRIDOS: "Dias corridos",
  PENDENTE: "Pendente",
  ASSINADA: "Assinada externamente",
  AGUARDANDO: "Aguardando",
  DEVOLVIDA: "Devolvida",
};
function describe(value: unknown): string {
  if (value === null || value === undefined || value === "")
    return "Não informado";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (typeof value === "object")
    return Object.entries(value)
      .map(([k, v]) => `${labels[k] || k}: ${describe(v)}`)
      .join("; ");
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}T/.test(text)) return timeLabel(text);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return dateLabel(text);
  return values[text] || text;
}
export function historyDetails(text: string): string {
  try {
    return describe(JSON.parse(text));
  } catch {
    return text;
  }
}
