import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { defineConfig } from "vitest/config";

const tmp = path.join(tmpdir(), "sgdj-vitest").replaceAll("\\", "/");
mkdirSync(tmp, { recursive: true });

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 30000,
    env: {
      DATABASE_URL: `file:${tmp}/sgdj-vitest-${process.pid}.db`,
      UPLOAD_DIR: `${tmp}/sgdj-vitest-uploads-${process.pid}`,
    },
  },
});
