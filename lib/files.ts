import path from "node:path";
import { mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { config } from "./config";
import { schemas } from "./validation";
import { audit, DomainError } from "./services";
import { now } from "./domain";
const root = path.resolve(config.uploadDir);
const mimes: Record<string, string> = {
  pdf: "application/pdf",
  txt: "text/plain; charset=utf-8",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
export async function saveDocument(form: FormData) {
  const data = schemas.document.parse(Object.fromEntries(form));
  const file = form.get("file");
  if (!(file instanceof File) || !file.size)
    throw new DomainError("Selecione um arquivo com conteúdo.");
  if (file.size > config.maxUploadBytes)
    throw new DomainError(
      `O limite provisório é ${config.maxUploadBytes / 1024 / 1024} MB.`,
    );
  const originalName = path
    .basename(file.name.replaceAll("\\", "/"))
    .replace(/[\r\n\x00-\x1f]/g, "");
  const ext = path.extname(originalName).slice(1).toLowerCase();
  if (!config.extensions.includes(ext) || !mimes[ext])
    throw new DomainError(
      "Formato de arquivo não permitido pela configuração do protótipo.",
    );
  const bytes = Buffer.from(await file.arrayBuffer());
  const signatureValid =
    ext === "txt"
      ? !bytes.includes(0)
      : ext === "pdf"
        ? bytes.subarray(0, 5).toString() === "%PDF-"
        : ext === "png"
          ? bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
          : ["jpg", "jpeg"].includes(ext)
            ? bytes[0] === 255 && bytes[1] === 216
            : bytes[0] === 80 && bytes[1] === 75;
  if (!signatureValid)
    throw new DomainError(
      "O conteúdo do arquivo não corresponde ao formato informado.",
    );
  const storedName = randomUUID() + "." + ext;
  await mkdir(root, { recursive: true });
  await writeFile(path.join(root, storedName), bytes, { flag: "wx" });
  try {
    return await db.$transaction(async (tx) => {
      const d = await tx.demand.findUnique({ where: { id: data.demandId } });
      if (!d) throw new DomainError("Demanda não encontrada.");
      const requestId = data.requestId || null;
      const responseId = data.responseId || null;
      if (requestId) {
        const r = await tx.informationRequest.findUnique({
          where: { id: requestId },
        });
        if (r?.demandId !== d.id)
          throw new DomainError("Solicitação de outra demanda.");
      }
      if (responseId) {
        const r = await tx.response.findUnique({ where: { id: responseId } });
        if (r?.demandId !== d.id || (requestId && r.requestId !== requestId))
          throw new DomainError(
            "Resposta incompatível com a demanda ou solicitação.",
          );
      }
      const record = await tx.document.create({
        data: {
          demandId: d.id,
          requestId,
          responseId,
          type: data.type,
          originalName,
          storedName,
          mime: mimes[ext],
          size: bytes.length,
          createdAt: now(),
          userId: config.userId,
        },
      });
      await audit(
        tx,
        d.id,
        "Documento anexado",
        "Documento",
        record.id,
        `${originalName}; tipo ${data.type}; ${bytes.length} bytes; solicitação ${requestId || "—"}; resposta ${responseId || "—"}.`,
      );
      return { message: "Documento anexado ao dossiê.", documentId: record.id };
    });
  } catch (error) {
    await unlink(path.join(root, storedName));
    throw error;
  }
}
export async function getDocument(id: number) {
  const doc = await db.document.findUnique({ where: { id } });
  if (!doc || path.basename(doc.storedName) !== doc.storedName) return null;
  try {
    return { doc, bytes: await readFile(path.join(root, doc.storedName)) };
  } catch {
    return null;
  }
}
