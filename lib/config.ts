function readNumber(value: string | undefined) {
  return value?.trim() ? Number(value) : NaN;
}

const alertDays = readNumber(process.env.ALERT_DAYS);
const maxUploadBytes = readNumber(process.env.MAX_UPLOAD_MB) * 1024 * 1024;

export const config = {
  uploadDir: process.env.UPLOAD_DIR || "storage/uploads",
  holidays: (process.env.HOLIDAYS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  alertDays: Number.isSafeInteger(alertDays) && alertDays >= 0 ? alertDays : 3,
  maxUploadBytes:
    Number.isFinite(maxUploadBytes) && maxUploadBytes >= 1
      ? maxUploadBytes
      : 10 * 1024 * 1024,
  extensions: (
    process.env.UPLOAD_EXTENSIONS || "pdf,txt,png,jpg,jpeg,docx,xlsx"
  ).split(","),
  userId: "demo",
  userName: "Usuário de demonstração — Assessoria Jurídica",
};
