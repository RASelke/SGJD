import { z } from "zod";
import { origins, responseTypes, stages, statuses } from "./domain";
const text = z
  .string()
  .trim()
  .min(2, "Informe pelo menos 2 caracteres.")
  .max(10000, "Máximo de 10.000 caracteres.");
const optional = z.string().trim().max(10000).default("");
const id = z.coerce.number().int().positive("Selecione um registro.");
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.")
  .refine((s) => {
    const d = new Date(s + "T12:00:00Z");
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }, "Data inexistente.");
const optionalDate = z.union([date, z.literal("")]).optional();
const number = z.coerce
  .number()
  .positive("Informe um valor maior que zero.")
  .max(10000000);
const bool = z.preprocess(
  (v) => v === true || v === "on" || v === "true",
  z.boolean(),
);
const deadlineFields = {
  days: z.coerce.number().int().min(1).max(3650),
  unit: z.enum(["CORRIDOS", "UTEIS"]),
  baseOn: date,
  reason: text,
};
export const demandSchema = z
  .object({
    subject: text,
    description: text,
    processType: optional,
    origin: z.enum(
      Object.keys(origins) as [
        keyof typeof origins,
        ...Array<keyof typeof origins>,
      ],
    ),
    originDetails: optional,
    receivedOn: date,
    contactId: z.union([id, z.literal("")]).optional(),
    days: z
      .union([z.literal(""), z.coerce.number().int().min(1).max(3650)])
      .optional(),
    unit: z.enum(["CORRIDOS", "UTEIS"]).default("CORRIDOS"),
  })
  .refine((d) => d.origin !== "OUTRO" || d.originDetails.length >= 2, {
    path: ["originDetails"],
    message: "Descreva o outro canal de origem.",
  });
export const schemas = {
  demand: demandSchema,
  edit: demandSchema.and(z.object({ demandId: id })),
  status: z.object({
    demandId: id,
    status: z.enum(
      Object.keys(statuses) as [
        keyof typeof statuses,
        ...Array<keyof typeof statuses>,
      ],
    ),
    reason: text,
  }),
  deadline: z.object({ demandId: id, ...deadlineFields }),
  contact: z.object({
    name: text,
    sector: text,
    campus: text,
    email: z.union([z.email("E-mail inválido."), z.literal("")]).default(""),
  }),
  request: z
    .object({
      demandId: id,
      subject: text,
      content: text,
      contactId: id,
      sentOn: date,
      dueOn: optionalDate,
    })
    .refine((d) => !d.dueOn || d.dueOn >= d.sentOn, {
      path: ["dueOn"],
      message: "O prazo deve ser posterior ou igual ao envio.",
    }),
  response: z
    .object({
      demandId: id,
      requestId: id,
      sender: text,
      type: z.enum(
        Object.keys(responseTypes) as [
          keyof typeof responseTypes,
          ...Array<keyof typeof responseTypes>,
        ],
      ),
      subject: text,
      content: text,
      receivedOn: date,
      keywords: optional,
      processType: optional,
    })
    .refine((d) => d.type !== "PARECER" || d.keywords.length >= 2, {
      path: ["keywords"],
      message: "Informe palavras-chave para o parecer.",
    })
    .refine((d) => d.type !== "PARECER" || d.processType.length >= 2, {
      path: ["processType"],
      message: "Informe o tipo de processo do parecer.",
    }),
  opinion: z.object({
    demandId: id,
    sender: text,
    subject: text,
    content: text,
    receivedOn: date,
    keywords: text,
    processType: text,
  }),
  flow: z.object({
    demandId: id,
    stage: z.enum(
      Object.keys(stages) as [
        keyof typeof stages,
        ...Array<keyof typeof stages>,
      ],
    ),
    occurredOn: date,
    destination: text,
    notes: text,
    signature: z
      .enum(["AGUARDANDO", "ASSINADA", "DEVOLVIDA", "CANCELADA"])
      .default("AGUARDANDO"),
  }),
  purchase: z.object({
    demandId: id,
    reference: text,
    description: text,
    highlightThree: bool,
  }),
  purchaseSettings: z.object({ purchaseId: id, highlightThree: bool }),
  item: z.object({
    purchaseId: id,
    description: text,
    quantity: number,
    unit: text,
    specification: text,
  }),
  requirement: z.object({ purchaseId: id, description: text, required: bool }),
  proposal: z.object({
    purchaseId: id,
    supplier: text,
    contact: optional,
    price: number.refine(
      (n) =>
        Number.isSafeInteger(Math.round(n * 100)) &&
        Math.round(n * 100) >= 1 &&
        Math.abs(n * 100 - Math.round(n * 100)) < 0.000001,
      "Informe um preço com no máximo duas casas decimais.",
    ),
    receivedOn: date,
    notes: optional,
  }),
  evaluation: z.object({
    proposalId: id,
    requirementId: id,
    met: bool,
    notes: optional,
  }),
  document: z.object({
    demandId: id,
    requestId: z.union([id, z.literal("")]).optional(),
    responseId: z.union([id, z.literal("")]).optional(),
    type: text,
  }),
};
export type ActionName = keyof typeof schemas;
