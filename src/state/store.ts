import { useSyncExternalStore } from "react";
import { MONOGRAPH, PERSONAS, seedData } from "../domain/data";
import * as L from "../domain/logic";
import type {
  AddForm, AppData, AssignmentMode, CopyFields, DisabledValues, PersonaId, TemplateDraft, TemplateFields, TemplateKey,
} from "../domain/types";
import { loadSaved, save } from "./persist";

export type DemoPage = "walkthrough" | "coverage" | "decisions" | "scope" | "limits" | "controls";

export type Screen =
  | { name: "settings" }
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
  form: AddForm | null;
  toast: Toast | null;
  /** Template id asked for while the switch dialog is open ("" means None). */
  pendingSwitch: string | null;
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
    draft: null, form: null, toast: null, pendingSwitch: null,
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

// Navigation and demo state
export function go(screen: Screen): void {
  set({ screen, toast: null, pendingSwitch: null, form: screen.name === "add" ? state.form : null, draft: screen.name === "editor" ? state.draft : null });
}
export function switchPersona(id: PersonaId): void {
  const screen = state.screen.name === "add" || state.screen.name === "editor" ? { name: "instance" as const } : state.screen;
  set({ persona: id, screen, form: null, draft: null, pendingSwitch: null, toast: null });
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
  set({ data: seedData(), persona: "sam", step: 0, screen: { name: "instance" }, draft: null, form: null, pendingSwitch: null, toast: { text: "Demo reset to the starting sample data.", kind: "info" } });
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
export function updateDraft(patch: Partial<TemplateDraft>): void {
  if (state.draft) set({ draft: { ...state.draft, ...patch } });
}
export function setDraftField<K extends TemplateKey>(key: K, value: TemplateFields[K]): void {
  if (state.draft) set({ draft: { ...state.draft, [key]: value } });
}
export function saveDraft(): void {
  if (!state.draft) return;
  const wasNew = state.draft.id === null;
  const r = L.saveTemplate(state.data, state.draft);
  if (!r.ok) { set({ draft: r.draft }); return; }
  set({
    data: r.data, draft: null, screen: { name: "settings" },
    toast: { kind: "ok", text: wasNew ? "Template created." : "Template saved. Items already saved are not changed." },
  });
}
export function duplicateTemplate(id: string): void {
  set({ data: L.duplicateTemplate(state.data, id), toast: { kind: "ok", text: "Template duplicated." } });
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
  set({ data: L.deleteTemplate(state.data, id).data, toast: { kind: "ok", text: `Deleted "${name}". Items already saved are not changed.` } });
}

// Add item form
export function openAddItem(): void {
  set({ form: L.newAddForm(state.data, state.persona), screen: { name: "add" }, toast: null });
}
function setForm(form: AddForm): void { set({ form }); }
export function editField<K extends TemplateKey>(key: K, value: TemplateFields[K]): void {
  if (state.form) setForm(L.editField(state.form, key, value));
}
export function setCopyField(key: keyof CopyFields, value: string): void {
  if (state.form) setForm(L.setCopyField(state.form, key, value));
}
export function setBarcode(value: string): void { if (state.form) setForm(L.setBarcode(state.form, value)); }
export function generateBarcode(): void { setBarcode(L.generateBarcode()); }
export function generateAccession(): void { setCopyField("accessionNumber", L.generateAccession()); }

export function requestSwitch(id: string): void {
  if (!state.form) return;
  if (L.hasManualEdits(state.form)) { set({ pendingSwitch: id }); return; }
  confirmSwitch(id, "untouched");
}
export function confirmSwitch(id: string, mode: "all" | "untouched"): void {
  if (!state.form) return;
  const tpl = state.data.templates.find((t) => t.id === id);
  set({ form: L.applyTemplate(state.form, tpl, mode, state.data.disabled), pendingSwitch: null });
}
export function cancelSwitch(): void { set({ pendingSwitch: null }); }

/** Save & close returns to the instance; Save & keep editing leaves the saved item open in the form. */
export function saveItem(keepEditing: boolean): void {
  const form = state.form;
  if (!form) return;
  const r = L.saveItem(state.data, form);
  if (!r.ok) { setForm({ ...form, errors: r.errors }); return; }
  const toast: Toast = { kind: "ok", text: `The item - HRID ${r.item.hrid} has been successfully saved.` };
  if (keepEditing) { set({ data: r.data, form: { ...form, errors: {}, savedHrid: r.item.hrid }, toast }); return; }
  set({ data: r.data, form: null, screen: { name: "instance" }, toast });
}
