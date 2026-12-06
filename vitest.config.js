import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["tests/setup-storage.js"],
    include: ["src/**/*.test.js"],
  },
});
