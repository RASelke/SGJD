import { mkdir, open } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

// Prisma 6 exige arquivo SQLite existente neste ambiente para inicialização confiável.
const url = process.env.DATABASE_URL || "file:../storage/sgdj.db";
if (!url.startsWith("file:"))
  throw new Error("Este protótipo utiliza exclusivamente SQLite local.");
const file = path.resolve("prisma", url.slice(5).split("?")[0]);
await mkdir(path.dirname(file), { recursive: true });
const handle = await open(file, "a");
await handle.close();
const child = spawn(
  process.execPath,
  ["node_modules/prisma/build/index.js", "migrate", "deploy"],
  { stdio: "inherit", env: { ...process.env, DATABASE_URL: url } },
);
child.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
