// Writes docs/requirements-coverage.md from src/domain/requirements.ts (Node 22.6+ strips the types).
import { writeFileSync } from "node:fs";
import { requirementsMarkdown } from "../src/domain/requirements.ts";

writeFileSync(new URL("../docs/requirements-coverage.md", import.meta.url), requirementsMarkdown());
console.log("Wrote docs/requirements-coverage.md");
