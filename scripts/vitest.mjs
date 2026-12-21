// Starts Vitest from an upper-case Windows drive path. When npm runs it from "c:\..." (as VS Code
// terminals give), Vitest's runner is loaded under two path spellings and every suite fails.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const up = (p) => p.replace(/^[a-z]:/, (d) => d.toUpperCase());
const root = up(fileURLToPath(new URL("..", import.meta.url)));
const bin = up(fileURLToPath(new URL("../node_modules/vitest/vitest.mjs", import.meta.url)));
const r = spawnSync(process.execPath, [bin, ...process.argv.slice(2)], { stdio: "inherit", cwd: root });
process.exit(r.status ?? 1);
