import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["tests/setup-storage.js"],
    include: ["src/__tests__/**/*.test.{js,mjs}", "**/*.test.js"],
  },
});
