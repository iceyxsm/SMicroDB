import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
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
  build: {
    target: "node20",
    outDir: "dist-cli",
    lib: {
      entry: resolve(__dirname, "src/cli/index.ts"),
      formats: ["es"],
      fileName: "index",
    },
    rollupOptions: {
      external: ["node:util", "node:fs/promises", "node:path", "node:url"],
    },
  },
});
