import { mkdir, open } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { databaseUrl, localDatabaseFile } from "./database.mjs";

// Prisma 6 exige arquivo SQLite existente neste ambiente para inicialização confiável.
const file = localDatabaseFile(databaseUrl);
await mkdir(path.dirname(file), { recursive: true });
const handle = await open(file, "a");
await handle.close();
const child = spawn(
  process.execPath,
  ["node_modules/prisma/build/index.js", "migrate", "deploy"],
  { stdio: "inherit", env: { ...process.env, DATABASE_URL: databaseUrl } },
);
child.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
