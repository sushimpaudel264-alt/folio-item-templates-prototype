import { seedData } from "./data";
import * as L from "./logic";
import type { AddForm, AppData, TemplateDraft, TemplateKey, View } from "./types";

export interface State {
  data: AppData;
  view: View;
  draft: TemplateDraft | null;
  form: AddForm | null;
  toast: string;
  defaultGone: boolean;
  /** Template id the cataloger asked to switch to, while the confirm dialog is open. */
  pendingSwitch: string | null;
}

let state: State = fresh(seedData());
const listeners = new Set<() => void>();

function fresh(data: AppData): State {
  return { data, view: "settings", draft: null, form: null, toast: "", defaultGone: false, pendingSwitch: null };
}

export const getState = (): Readonly<State> => state;
export const subscribe = (fn: () => void): void => { listeners.add(fn); };

function set(patch: Partial<State>): void {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

export function load(data: AppData | null): void {
  state = fresh(data ?? seedData());
  listeners.forEach((fn) => fn());
}
export const resetDemo = (): void => load(null);

export const go = (view: View): void => set({ view, toast: "", pendingSwitch: null });

// Settings: templates
export function newTemplate(): void { set({ draft: L.blankDraft(), view: "edit", toast: "" }); }
export function editTemplate(id: string): void {
  const t = state.data.templates.find((x) => x.id === id);
  if (t) set({ draft: L.draftFrom(t), view: "edit" });
}
/** Typing in the editor does not re-render, so inputs keep focus. */
export function updateDraft(patch: Partial<TemplateDraft>): void {
  if (state.draft) state = { ...state, draft: { ...state.draft, ...patch } };
}
export function saveDraft(): void {
  if (!state.draft) return;
  const wasNew = state.draft.id === null;
  const result = L.saveTemplate(state.data, state.draft);
  if (!result.ok) { set({ draft: result.draft }); return; }
  set({
    data: result.data, draft: null, view: "settings",
    toast: wasNew ? "Template created." : "Template saved. Items already saved are not changed.",
  });
}
export function duplicate(id: string): void {
  set({ data: L.duplicateTemplate(state.data, id), toast: "Template duplicated." });
}
export function setDefault(id: string): void {
  set({
    data: { ...state.data, defaultId: id }, defaultGone: false,
    toast: "Default set. It opens when you click Add item.",
  });
}
export function remove(id: string): void {
  const name = state.data.templates.find((t) => t.id === id)?.name ?? "template";
  const r = L.deleteTemplate(state.data, id);
  set({
    data: r.data, defaultGone: state.defaultGone || r.defaultGone,
    toast: `Deleted "${name}". Items already saved are not changed.`,
  });
}

// Add item form
export function openAddItem(): void {
  set({ form: L.newAddForm(state.data, state.defaultGone), view: "add", toast: "" });
}
/** Field edits do not re-render; the field updates its own tag. */
export function editField(key: TemplateKey, value: string): void {
  if (state.form) state = { ...state, form: L.editField(state.form, key, value) };
}
export function setBarcode(value: string): void {
  if (state.form) state = { ...state, form: { ...state.form, barcode: value, errors: { ...state.form.errors, barcode: undefined } } };
}
export function generateBarcode(): void {
  if (state.form) set({ form: { ...state.form, barcode: L.generateBarcode(), errors: { ...state.form.errors, barcode: undefined } } });
}
export function requestSwitch(id: string): void {
  if (!state.form) return;
  if (L.hasManualEdits(state.form)) { set({ pendingSwitch: id }); return; }
  confirmSwitch(id, "untouched");
}
export function confirmSwitch(id: string, mode: "all" | "untouched"): void {
  if (!state.form) return;
  const tpl = state.data.templates.find((t) => t.id === id);
  set({ form: L.applyTemplate(state.form, tpl, mode), pendingSwitch: null });
}
export function cancelSwitch(): void { set({ pendingSwitch: null }); }

export function saveItem(): void {
  const form = state.form;
  if (!form) return;
  const errors = L.validateItem(form, state.data.items);
  if (Object.keys(errors).length > 0) { set({ form: { ...form, errors } }); return; }
  const item = L.buildItem(form, state.data.nextItem);
  set({
    data: { ...state.data, items: [...state.data.items, item], nextItem: state.data.nextItem + 1 },
    form: null, view: "instance",
    toast: `The item - HRID ${item.hrid} has been successfully saved. It is an ordinary item; editing the template later will not change it.`,
  });
}
