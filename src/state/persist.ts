import { sanitizeData } from "../domain/sanitize";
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
    const data = sanitizeData(o.data);
    if (!data) return null;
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
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* see loadSaved */
  }
}
