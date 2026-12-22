import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { viteSingleFile } from "vite-plugin-singlefile";
import { stripesPostcss, stripesSource } from "./vite-stripes";

// One self-contained index.html: module scripts are blocked on file://, so nothing may load separately.
export default defineConfig({
  base: "./",
  plugins: [stripesSource(), react(), viteSingleFile()],
  css: {
    postcss: { plugins: stripesPostcss },
    modules: { generateScopedName: "[local]---[hash:base64:5]" },
  },
  optimizeDeps: { exclude: ["@folio/stripes-components"] },
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});
