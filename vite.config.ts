import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { viteSingleFile } from "vite-plugin-singlefile";

// One self-contained index.html: module scripts are blocked on file://, so nothing may load separately.
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});
