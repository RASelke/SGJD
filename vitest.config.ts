import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 30000,
    env: {
      DATABASE_URL: `file:/tmp/sgdj-vitest-${process.pid}.db`,
      UPLOAD_DIR: `/tmp/sgdj-vitest-uploads-${process.pid}`,
    },
  },
});
