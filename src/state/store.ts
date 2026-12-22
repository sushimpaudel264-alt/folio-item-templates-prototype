import { useSyncExternalStore } from "react";
import { MONOGRAPH, PERSONAS, seedData } from "../domain/data";
import { copyFieldsOf, stripCopySpecific, templateFieldsOf, type ItemFormValues } from "../domain/folio";
import * as L from "../domain/logic";
import type {
  AddForm, AppData, AssignmentMode, DisabledValues, FormErrorKey, ItemTemplate, PersonaId, SavedItem, TemplateDraft,
  TemplateFields, TemplateKey,
} from "../domain/types";
import { loadSaved, save } from "./persist";

export type DemoPage = "walkthrough" | "coverage" | "decisions" | "scope" | "limits" | "controls";

export type Screen =
  /** selected: the template open in the detail pane (EntryManager's third pane). */
  | { name: "settings"; selected?: string }
  | { name: "editor" }
  | { name: "instance" }
  | { name: "add" }
  | { name: "item"; hrid: string }
  | { name: "demo"; page: DemoPage };

export interface Toast { text: string; kind: "ok" | "info" }

export interface State {
  data: AppData;
  persona: PersonaId;
  screen: Screen;
  draft: TemplateDraft | null;
  /**
   * The Add item form's template bookkeeping: which template is applied, which fields it filled (from),
   * notices and warnings. The live field values are held by react-final-form, not here.
   */
  form: AddForm | null;
  toast: Toast | null;
  /** Presenter mode: shows the walkthrough bar and presenter notes (R10). */
  presenter: boolean;
  /** Index into WALKTHROUGH of the step the presenter is on. */
  step: number;
  /** The Demo menu can be hidden so the screens look like plain Inventory. */
  demoMenu: boolean;
}

function initial(): State {
  const saved = loadSaved();
  return {
    data: saved?.data ?? seedData(),
    persona: saved?.persona ?? "sam",
    presenter: saved?.presenter ?? false,
    step: saved?.step ?? 0,
    demoMenu: saved?.demoMenu ?? true,
    screen: { name: "instance" },
    draft: null, form: null, toast: null,
  };
}

let state: State = initial();
const listeners = new Set<() => void>();
/** False until the user first changes screen, so the first page load leaves focus alone (skip link first). */
let navigated = false;
export const hasNavigated = (): boolean => navigated;

function set(patch: Partial<State>): void {
  if (patch.screen) navigated = true;
  state = { ...state, ...patch };
  save({ data: state.data, persona: state.persona, presenter: state.presenter, step: state.step, demoMenu: state.demoMenu });
  listeners.forEach((fn) => fn());
}

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const getState = (): State => state;
export function useAppState(): State {
  return useSyncExternalStore(subscribe, getState, getState);
}

export const persona = () => PERSONAS.find((p) => p.id === state.persona) ?? PERSONAS[1]!;
export const can = (action: Parameters<typeof L.can>[1]) => L.can(persona().role, action, state.data.mode);

/**
 * Leaving a form with unsaved changes asks first, as stripes-final-form's navigationCheck does for route changes.
 * The open form registers a guard; it returns true when it has taken over (shown its dialog) and will call
 * `proceed` itself if the user chooses to leave.
 */
export type LeaveGuard = (proceed: () => void) => boolean;
let leaveGuard: LeaveGuard | null = null;
export function setLeaveGuard(guard: LeaveGuard | null): void { leaveGuard = guard; }
function guarded(proceed: () => void): void {
  if (leaveGuard?.(proceed)) return;
  proceed();
}

// Navigation and demo state
export function go(screen: Screen): void {
  guarded(() => set({ screen, toast: null, form: screen.name === "add" ? state.form : null, draft: screen.name === "editor" ? state.draft : null }));
}
export function switchPersona(id: PersonaId): void {
  guarded(() => {
    const screen = state.screen.name === "add" || state.screen.name === "editor" ? { name: "instance" as const } : state.screen;
    set({ persona: id, screen, form: null, draft: null, toast: null });
  });
}
export function setPresenter(on: boolean): void { set({ presenter: on }); }
export function setDemoMenu(on: boolean): void {
  set({ demoMenu: on, screen: !on && state.screen.name === "demo" ? { name: "instance" } : state.screen });
}
export function setStep(step: number): void { set({ step }); }
export function setMode(mode: AssignmentMode): void { set({ data: L.setMode(state.data, mode) }); }
export function toggleDisabled(list: keyof DisabledValues, value: string): void {
  set({ data: L.toggleDisabled(state.data, list, value) });
}
export function resetDemo(): void {
  set({ data: seedData(), persona: "sam", step: 0, screen: { name: "instance" }, draft: null, form: null, toast: { text: "Demo reset to the starting sample data.", kind: "info" } });
}
/** Walkthrough step 1: Sam without a default, so Add item opens blank as it does today. */
export function clearDefaultForSam(): void { set({ data: L.setDefault(state.data, "sam", "") }); }
/** Walkthrough catch-up: adds the step 2 template if the presenter skipped it, and makes it Sam's default. */
export function ensureMonographForSam(): void {
  let data = state.data;
  let t = data.templates.find((x) => x.name === "Gorgas monograph");
  if (!t) {
    t = MONOGRAPH("t" + data.nextTemplate);
    data = { ...data, templates: [...data.templates, t], nextTemplate: data.nextTemplate + 1 };
  }
  set({ data: L.setDefault(data, "sam", t.id) });
}

// Settings: templates
export function newTemplate(): void { set({ draft: L.blankDraft(), screen: { name: "editor" }, toast: null }); }
export function editTemplate(id: string): void {
  const t = state.data.templates.find((x) => x.id === id);
  if (t) set({ draft: L.draftFrom(t), screen: { name: "editor" }, toast: null });
}
/** Saves the editor's values. Returns the name error to show, or null when saved. */
export function saveDraft(name: string, desc: string, values: ItemFormValues): string | null {
  if (!state.draft) return null;
  const draft: TemplateDraft = { ...state.draft, ...templateFieldsOf(values), name, desc, nameError: "" };
  const wasNew = draft.id === null;
  const r = L.saveTemplate(state.data, draft);
  if (!r.ok) return r.draft.nameError;
  set({
    data: r.data, draft: null, screen: { name: "settings", selected: r.id },
    toast: { kind: "ok", text: wasNew ? "Template created." : "Template saved. Items already saved are not changed." },
  });
  return null;
}
export function duplicateTemplate(id: string): void {
  const copyId = "t" + state.data.nextTemplate;
  set({ data: L.duplicateTemplate(state.data, id), screen: { name: "settings", selected: copyId }, toast: { kind: "ok", text: "Template duplicated." } });
}
export function setMyDefault(id: string): void {
  const name = state.data.templates.find((t) => t.id === id)?.name ?? "";
  set({ data: L.setDefault(state.data, state.persona, id), toast: { kind: "ok", text: `"${name}" is now your default. It opens when you click Add item.` } });
}
export function clearMyDefault(): void {
  set({ data: L.setDefault(state.data, state.persona, ""), toast: { kind: "ok", text: "You have no default template now." } });
}
export function deleteTemplate(id: string): void {
  const name = state.data.templates.find((t) => t.id === id)?.name ?? "template";
  set({ data: L.deleteTemplate(state.data, id).data, screen: { name: "settings" }, toast: { kind: "ok", text: `Deleted "${name}". Items already saved are not changed.` } });
}

// Add item form
export function openAddItem(): void {
  set({ form: L.newAddForm(state.data, state.persona), screen: { name: "add" }, toast: null });
}

/** A template as stored, passed through Duplicate item's strip list before use (R4). */
function storedTemplate(id: string): ItemTemplate | undefined {
  const t = state.data.templates.find((x) => x.id === id);
  return t ? { ...stripCopySpecific(t), id: t.id, name: t.name, desc: t.desc } : undefined;
}

export interface SwitchResult {
  /** The template's own values: the form's new initial values, so its fields count as unchanged. */
  initial: TemplateFields;
  /** What the form shows after the switch: the initial values plus any the cataloger kept. */
  shown: TemplateFields;
}

/**
 * Switches template (R6, R8). "all" applies every template value; "untouched" keeps the fields the cataloger
 * changed (`edited`) and fills the rest. The decision is logic.applyTemplate's; this only feeds it the form's values.
 */
export function switchTemplate(id: string, mode: "all" | "untouched", current: TemplateFields, edited: readonly TemplateKey[]): SwitchResult | null {
  if (!state.form) return null;
  const tpl = storedTemplate(id);
  const dirty: Partial<Record<TemplateKey, boolean>> = Object.fromEntries(edited.map((k) => [k, true]));
  const shown = L.applyTemplate({ ...state.form, values: current, dirty }, tpl, mode, state.data.disabled);
  const pure = L.applyTemplate(L.blankForm(), tpl, "all", state.data.disabled);
  set({ form: { ...state.form, tplId: pure.tplId, values: pure.values, from: pure.from, dirty: {}, warnings: pure.warnings, notice: "" } });
  return { initial: pure.values, shown: shown.values };
}

export type ItemSave =
  | { ok: true; item: SavedItem }
  | { ok: false; errors: Partial<Record<FormErrorKey, string>> };

/**
 * Saves the form's values through logic.saveItem, which checks them again as a back end would.
 * Save & close returns to the instance; Save & keep editing leaves the saved item open (R11).
 */
export function saveItem(values: ItemFormValues, keepEditing: boolean): ItemSave {
  const form = state.form;
  if (!form) return { ok: false, errors: {} };
  const r = L.saveItem(state.data, { ...form, values: templateFieldsOf(values), copy: copyFieldsOf(values), barcode: values.barcode });
  if (!r.ok) return r;
  const toast: Toast = { kind: "ok", text: `The item - HRID ${r.item.hrid} has been successfully saved.` };
  if (keepEditing) set({ data: r.data, form: { ...form, savedHrid: r.item.hrid, from: {} }, toast });
  else set({ data: r.data, form: null, screen: { name: "instance" }, toast });
  return { ok: true, item: r.item };
}
