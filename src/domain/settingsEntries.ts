/**
 * STAND-IN for mod-settings storage of each cataloger's default template (R5, R13). Pure: no DOM, no storage.
 *
 * ui-inventory reads mod-settings through `settings/entries` with a `scope` and a `key`, for example the number
 * generator options (scope "ui-inventory.number-generator-settings.manage", key "number-generator-settings";
 * see docs/folio-code-notes.md, section 4). Every such entry in ui-inventory is global.
 *
 * NEW PATTERN: a default template belongs to one user, so each default is an entry with a `userId`. ui-inventory
 * has no per-user entry today; that mod-settings accepts one is Assumed from its design and is untested.
 * The scope and key names below are proposed, not FOLIO's.
 */
import type { PersonaId } from "./types";

export const DEFAULT_TEMPLATE_SCOPE = "ui-inventory.item-templates";
export const DEFAULT_TEMPLATE_KEY = "default-item-template";

/** The shape of a mod-settings entry, as `settings/entries` returns it. */
export interface SettingsEntry {
  id: string;
  scope: string;
  key: string;
  value: string;
  userId: string;
}

const PERSONAS: readonly PersonaId[] = ["maria", "sam", "alex"];
const isPersona = (x: string): x is PersonaId => (PERSONAS as readonly string[]).includes(x);

/** One user-scoped entry per persona that has a default; no entry means no default. */
export function defaultsToEntries(defaults: Readonly<Record<PersonaId, string>>): SettingsEntry[] {
  return PERSONAS.filter((p) => defaults[p] !== "").map((p) => ({
    id: `${DEFAULT_TEMPLATE_SCOPE}:${DEFAULT_TEMPLATE_KEY}:${p}`,
    scope: DEFAULT_TEMPLATE_SCOPE,
    key: DEFAULT_TEMPLATE_KEY,
    value: defaults[p],
    userId: p,
  }));
}

/** Reads each persona's default back, as a query `scope==... and key==... and userId==...` would. */
export function defaultsFromEntries(entries: readonly SettingsEntry[]): Record<PersonaId, string> {
  const out: Record<PersonaId, string> = { maria: "", sam: "", alex: "" };
  for (const e of entries) {
    if (e.scope === DEFAULT_TEMPLATE_SCOPE && e.key === DEFAULT_TEMPLATE_KEY && isPersona(e.userId)) out[e.userId] = e.value;
  }
  return out;
}

/** Accepts stored entries only in the expected shape. */
export function sanitizeEntries(x: unknown): SettingsEntry[] | null {
  if (!Array.isArray(x)) return null;
  return x.filter((e): e is SettingsEntry =>
    typeof e === "object" && e !== null &&
    ["id", "scope", "key", "value", "userId"].every((k) => typeof (e as Record<string, unknown>)[k] === "string"));
}
