import { sanitizeData } from "../domain/sanitize";
import { defaultsFromEntries, defaultsToEntries, sanitizeEntries } from "../domain/settingsEntries";
import type { AppData, PersonaId } from "../domain/types";

const KEY = "item-templates-demo:v2";

export interface Saved { data: AppData; persona: PersonaId; presenter: boolean; step: number; demoMenu: boolean }

const isPersona = (x: unknown): x is PersonaId => x === "maria" || x === "sam" || x === "alex";

/** Storage can be missing, full or blocked (private windows, file://). The demo then just forgets. */
export function loadSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const o = parsed as Record<string, unknown>;
    const stored = sanitizeData(o.data);
    if (!stored) return null;
    // Defaults are kept as mod-settings-style user entries (settingsEntries.ts); older saves keep them in data.
    const entries = sanitizeEntries(o.settingsEntries);
    const data = entries ? { ...stored, defaults: defaultsFromEntries(entries) } : stored;
    return {
      data, persona: isPersona(o.persona) ? o.persona : "sam", presenter: o.presenter === true,
      step: typeof o.step === "number" ? o.step : 0, demoMenu: o.demoMenu !== false,
    };
  } catch {
    return null;
  }
}

export function save(s: Saved): void {
  try {
    const { defaults: _defaults, ...rest } = s.data;
    window.localStorage.setItem(KEY, JSON.stringify({ ...s, data: rest, settingsEntries: defaultsToEntries(s.data.defaults) }));
  } catch {
    /* see loadSaved */
  }
}
