import { defineConfig } from "vitest/config";
import solidPlugin from "vite-plugin-solid";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [solidPlugin()],
  resolve: {
    alias: {
      "@core": resolve(__dirname, "src/core"),
      "@engine": resolve(__dirname, "src/engine"),
      "@dialects": resolve(__dirname, "src/dialects"),
      "@canvas": resolve(__dirname, "src/canvas"),
      "@persistence": resolve(__dirname, "src/persistence"),
      "@mcp": resolve(__dirname, "src/mcp"),
      "@ui": resolve(__dirname, "src/ui"),
      "@i18n": resolve(__dirname, "src/i18n"),
      "@utils": resolve(__dirname, "src/utils"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: [],
  },
});
