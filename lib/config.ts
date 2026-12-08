export const config = {
  uploadDir: process.env.UPLOAD_DIR || "storage/uploads",
  holidays: (process.env.HOLIDAYS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  alertDays: Number(process.env.ALERT_DAYS || 3),
  maxUploadBytes: Number(process.env.MAX_UPLOAD_MB || 10) * 1024 * 1024,
  extensions: (
    process.env.UPLOAD_EXTENSIONS || "pdf,txt,png,jpg,jpeg,docx,xlsx"
  ).split(","),
  userId: "demo",
  userName: "Usuário de demonstração — Assessoria Jurídica",
};
