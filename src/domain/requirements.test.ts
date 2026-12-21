import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { REQUIREMENTS, SCREEN_BEHAVIOURS, requirementsMarkdown } from "./requirements";

const root = join(import.meta.dirname, "..", "..");

function testSources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return testSources(p);
    return /\.(test|spec)\.tsx?$/.test(e.name) ? [readFileSync(p, "utf8")] : [];
  });
}
const unitText = testSources(join(root, "src")).join("\n");
const e2eText = testSources(join(root, "e2e")).join("\n");

describe("requirements coverage source", () => {
  test("lists every requirement R1 to R19 exactly once", () => {
    expect(REQUIREMENTS.map((r) => r.id)).toEqual(Array.from({ length: 19 }, (_, i) => `R${i + 1}`));
  });
  test("every Demonstrated requirement names at least one test", () => {
    const bare = REQUIREMENTS.filter((r) => r.status === "Demonstrated" && r.tests.length === 0).map((r) => r.id);
    expect(bare).toEqual([]);
  });
  test("every named test exists where it should and starts with its requirement ID", () => {
    for (const r of REQUIREMENTS) {
      for (const name of r.tests) {
        expect(name.startsWith(`${r.id}: `), `${r.id}: ${name}`).toBe(true);
        expect(unitText.includes(`"${name}"`), `missing unit test: ${name}`).toBe(true);
      }
      for (const name of r.e2e) {
        expect(name.startsWith(`${r.id}: e2e `), `${r.id}: ${name}`).toBe(true);
        expect(e2eText.includes(`"${name}"`), `missing end-to-end test: ${name}`).toBe(true);
      }
    }
  });
  test("every Demonstrated screen behaviour names at least one end-to-end test", () => {
    const missing = SCREEN_BEHAVIOURS.filter((id) => {
      const r = REQUIREMENTS.find((x) => x.id === id);
      return !r || r.e2e.length === 0;
    });
    expect(missing).toEqual([]);
  });
  test("phase 2 items are marked not built, and FOLIO-release testing cannot be shown", () => {
    const byId = new Map(REQUIREMENTS.map((r) => [r.id, r]));
    expect(byId.get("R18")?.status).toBe("Phase 2, not built");
    expect(byId.get("R19")?.status).toBe("Phase 2, not built");
    expect(byId.get("R17")?.status).toBe("Cannot be shown in a prototype");
  });
  test("docs/requirements-coverage.md is up to date (run npm run coverage-doc)", () => {
    const doc = readFileSync(join(root, "docs", "requirements-coverage.md"), "utf8").replace(/\r\n/g, "\n");
    expect(doc).toBe(requirementsMarkdown());
  });
});
