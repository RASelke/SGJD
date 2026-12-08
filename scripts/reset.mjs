import { lstatSync } from "node:fs";
import { realpath, rm } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { databaseUrl, localDatabaseFile } from "./database.mjs";

function isDescendant(base, target) {
  const relative = path.relative(base, target);
  return (
    relative !== "" &&
    relative !== ".." &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
}

async function verifyTarget(root, target, expectDirectory) {
  const parts = path.relative(root, target).split(path.sep);
  let current = root;
  for (const [index, part] of parts.entries()) {
    if (/[<>:"|?*%#]|[ .]$/.test(part))
      throw new Error(
        `Caminho inválido para reiniciar a demonstração: ${target}`,
      );

    current = path.join(current, part);
    const info = lstatSync(current, { throwIfNoEntry: false });
    if (!info) continue;

    const directory = expectDirectory || index < parts.length - 1;
    if (
      info.isSymbolicLink() ||
      !(directory ? info.isDirectory() : info.isFile())
    )
      throw new Error(
        `Caminho inválido para reiniciar a demonstração: ${current}`,
      );

    if (!isDescendant(root, await realpath(current)))
      throw new Error(`Caminho fora da pasta do projeto: ${current}`);
  }
}

try {
  const root = await realpath(process.cwd());
  const storage = path.join(root, "storage");
  const file = localDatabaseFile(databaseUrl);
  const uploads = path.resolve(process.env.UPLOAD_DIR || "storage/uploads");
  const files = [file, `${file}-journal`, `${file}-wal`, `${file}-shm`];

  if (
    !isDescendant(storage, uploads) ||
    !isDescendant(storage, file) ||
    !/\.(?:db|sqlite|sqlite3)$/i.test(file) ||
    files.some(
      (target) =>
        path.relative(target, uploads) === "" ||
        isDescendant(uploads, target) ||
        isDescendant(target, uploads),
    )
  )
    throw new Error(
      "O reset exige um banco SQLite e uma pasta de anexos em caminhos separados dentro de storage/.",
    );

  await verifyTarget(root, uploads, true);
  for (const target of files) await verifyTarget(root, target, false);

  for (const target of files) await rm(target, { force: true });
  await rm(uploads, { recursive: true, force: true });

  const env = { ...process.env, DATABASE_URL: databaseUrl };
  for (const args of [
    ["scripts/migrate.mjs"],
    ["--import", "tsx", "prisma/seed.ts"],
  ]) {
    const result = spawnSync(process.execPath, args, { env, stdio: "inherit" });
    if (result.error) throw result.error;
    if (result.status !== 0)
      throw new Error("Migração ou carga de dados falhou.");
  }
  console.log("Demonstração reiniciada com os dados sintéticos.");
} catch (error) {
  console.error(`Falha ao reiniciar a demonstração. ${error.message}`);
  process.exitCode = 1;
}
