import { rm, mkdir } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

// Reinicia a demonstração: apaga banco e anexos locais, migra e semeia.
const url = process.env.DATABASE_URL || "file:../storage/sgdj.db";
if (!url.startsWith("file:"))
  throw new Error("Este protótipo utiliza exclusivamente SQLite local.");
const file = path.resolve("prisma", url.slice(5).split("?")[0]);
const uploads = path.resolve(process.env.UPLOAD_DIR || "storage/uploads");
const env = { ...process.env, DATABASE_URL: url };

for (const target of [file, `${file}-journal`, `${file}-wal`, `${file}-shm`])
  await rm(target, { force: true });
await rm(uploads, { recursive: true, force: true });
await mkdir(uploads, { recursive: true });

for (const args of [
  ["scripts/migrate.mjs"],
  ["--import", "tsx", "prisma/seed.ts"],
]) {
  const result = spawnSync(process.execPath, args, { env, stdio: "inherit" });
  if (result.status !== 0) {
    console.error("Falha ao reiniciar a demonstração.");
    process.exit(result.status ?? 1);
  }
}
console.log("Demonstração reiniciada com os dados sintéticos.");
