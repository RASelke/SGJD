import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
const root = mkdtempSync(path.join(tmpdir(), "sgdj-e2e-")).replaceAll("\\", "/");
const env = {
  ...process.env,
  DATABASE_URL: `file:${root}/test.db`,
  UPLOAD_DIR: `${root}/uploads`,
  NEXT_TELEMETRY_DISABLED: "1",
};
mkdirSync(env.UPLOAD_DIR, { recursive: true });
writeFileSync(`${root}/test.db`, "");
for (const args of [
  ["node_modules/prisma/build/index.js", "migrate", "deploy"],
  ["--import", "tsx", "prisma/seed.ts"],
]) {
  const result = spawnSync(process.execPath, args, { env, stdio: "inherit" });
  if (result.status !== 0)
    throw new Error("Falha na preparação do ambiente E2E.");
}
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-p",
    "3100",
    "--hostname",
    "127.0.0.1",
  ],
  { env, stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.kill(signal));
server.on("exit", (code) => {
  rmSync(root, { recursive: true, force: true });
  process.exitCode = code ?? 0;
});
