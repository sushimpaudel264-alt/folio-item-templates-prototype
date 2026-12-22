import { FIELD_LABELS, TEMPLATE_KEYS, emptyCopyFields, emptyTemplateFields } from "./data";
import type {
  Action, AddForm, AppData, ApplyMode, AssignmentMode, CopyFields, DisabledValues, FormErrorKey,
  ItemTemplate, PersonaId, Role, SavedItem, TemplateDraft, TemplateFields, TemplateKey,
} from "./types";

/**
 * Pure business logic. Nothing here touches React or the DOM, so it can be tested alone
 * and later moved into a real FOLIO (Stripes) module.
 */

export const emptyValues = emptyTemplateFields;

/** Copies exactly the template keys, so nothing else (a barcode, say) can ride along (R4). */
export function pickTemplateFields(src: TemplateFields): TemplateFields {
  return {
    materialType: src.materialType, permLoan: src.permLoan, copyNumber: src.copyNumber,
    pieces: src.pieces, piecesDesc: src.piecesDesc, tempLoan: src.tempLoan,
    callNumberType: src.callNumberType, callNumberPrefix: src.callNumberPrefix, callNumberSuffix: src.callNumberSuffix,
    statCodes: [...src.statCodes], adminNotes: [...src.adminNotes],
    itemNotes: src.itemNotes.map((n) => ({ ...n })), circNotes: src.circNotes.map((n) => ({ ...n })),
    suppress: src.suppress, permLocation: src.permLocation, tempLocation: src.tempLocation,
    electronicAccess: src.electronicAccess.map((e) => ({ ...e })),
  };
}

export function isEmptyValue(v: TemplateFields[TemplateKey]): boolean {
  if (typeof v === "string") return v === "";
  if (typeof v === "boolean") return !v;
  return v.length === 0;
}

const DISABLED_LIST: Partial<Record<TemplateKey, keyof DisabledValues>> = {
  materialType: "materialTypes", permLoan: "loanTypes", tempLoan: "loanTypes",
  permLocation: "locations", tempLocation: "locations",
};

/** The value, if a template's value for this field has since been disabled (R15). */
export function disabledValue(disabled: DisabledValues, key: TemplateKey, value: TemplateFields[TemplateKey]): string | null {
  const list = DISABLED_LIST[key];
  if (!list || typeof value !== "string" || value === "") return null;
  return disabled[list].includes(value) ? value : null;
}

/** R15: material and loan types can only be deleted in FOLIO; locations can be marked inactive. */
export function goneMessage(key: TemplateKey, value: string): string {
  const why = DISABLED_LIST[key] === "locations" ? "is inactive" : "was deleted in Settings";
  return `${FIELD_LABELS[key]} "${value}" ${why}, so it was left blank.`;
}

function copyKey<K extends TemplateKey>(dst: TemplateFields, src: TemplateFields, key: K): void {
  dst[key] = src[key];
}

const NONE_DISABLED: DisabledValues = { loanTypes: [], materialTypes: [], locations: [] };

export function applyTemplate(
  form: AddForm, tpl: ItemTemplate | undefined, mode: ApplyMode, disabled: DisabledValues = NONE_DISABLED,
): AddForm {
  const fresh = tpl ? pickTemplateFields(tpl) : emptyTemplateFields();
  const values: TemplateFields = { ...form.values };
  const from = { ...form.from };
  const dirty = { ...form.dirty };
  const warnings: string[] = [];
  for (const key of TEMPLATE_KEYS) {
    if (mode === "untouched" && dirty[key]) continue;
    const off = disabledValue(disabled, key, fresh[key]);
    if (off !== null) {
      warnings.push(goneMessage(key, off));
      copyKey(fresh, emptyTemplateFields(), key);
    }
    copyKey(values, fresh, key);
    from[key] = !isEmptyValue(fresh[key]);
    if (mode === "all") dirty[key] = false;
  }
  return { ...form, tplId: tpl?.id ?? "", values, from, dirty, notice: "", warnings };
}

export function blankForm(): AddForm {
  return {
    tplId: "", barcode: "", copy: emptyCopyFields(), values: emptyTemplateFields(),
    from: {}, dirty: {}, errors: {}, notice: "", warnings: [], savedHrid: null,
  };
}

/** Opens Add item for one persona: applies their own default (option 1), or says why not. */
export function newAddForm(data: AppData, persona: PersonaId): AddForm {
  const base = blankForm();
  if (data.mode === "option3") return base;
  const tpl = data.templates.find((t) => t.id === data.defaults[persona]);
  if (tpl) return applyTemplate(base, tpl, "all", data.disabled);
  if (data.defaultGone[persona]) {
    return { ...base, notice: "Your default template was deleted, so this form opened without one." };
  }
  return base;
}

export function editField<K extends TemplateKey>(form: AddForm, key: K, value: TemplateFields[K]): AddForm {
  return {
    ...form,
    values: { ...form.values, [key]: value },
    dirty: { ...form.dirty, [key]: true },
    from: { ...form.from, [key]: false },
  };
}

/** Copy-specific fields never touch the template bookkeeping. */
export function setCopyField(form: AddForm, key: keyof CopyFields, value: string): AddForm {
  return { ...form, copy: { ...form.copy, [key]: value } };
}

export function setBarcode(form: AddForm, value: string): AddForm {
  return { ...form, barcode: value, errors: { ...form.errors, barcode: undefined } };
}

/** True when switching template should ask "Keep my values / Apply template". */
export function hasManualEdits(form: AddForm): boolean {
  return TEMPLATE_KEYS.some((k) => form.dirty[k]);
}

/** The fields each choice in the switch dialog would overwrite, for the dialog text (R8). */
export function switchPreview(form: AddForm): { kept: string[] } {
  return { kept: TEMPLATE_KEYS.filter((k) => form.dirty[k]).map((k) => FIELD_LABELS[k]) };
}

export function validateItem(form: AddForm, existing: readonly SavedItem[]): Partial<Record<FormErrorKey, string>> {
  const errors: Partial<Record<FormErrorKey, string>> = {};
  if (!form.values.materialType) errors.materialType = "Please select a value";
  if (!form.values.permLoan) errors.permLoan = "Please select a value";
  const barcode = form.barcode.trim();
  if (barcode && existing.some((i) => i.barcode === barcode && i.hrid !== form.savedHrid)) {
    errors.barcode = "Barcode already exists. Barcodes must be unique.";
  }
  return errors;
}

/** Saved items are plain copies. They keep no link back to the template (R14). */
export function buildItem(form: AddForm, nextItem: number, holdingsId = "hold-1"): SavedItem {
  return {
    ...pickTemplateFields(form.values),
    ...form.copy,
    hrid: "it" + String(nextItem).padStart(11, "0"),
    holdingsId,
    barcode: form.barcode.trim(),
    status: "Available",
  };
}

export type SaveResult =
  | { ok: true; data: AppData; item: SavedItem }
  | { ok: false; errors: Partial<Record<FormErrorKey, string>> };

/**
 * Adds the item under the holdings, or updates it after Save & keep editing.
 * The instance and holdings objects are passed through untouched (R16).
 */
export function saveItem(data: AppData, form: AddForm): SaveResult {
  const errors = validateItem(form, data.items);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  if (form.savedHrid) {
    const item = { ...buildItem(form, 0, data.holdings.id), hrid: form.savedHrid };
    return { ok: true, item, data: { ...data, items: data.items.map((i) => (i.hrid === item.hrid ? item : i)) } };
  }
  const item = buildItem(form, data.nextItem, data.holdings.id);
  return { ok: true, item, data: { ...data, items: [...data.items, item], nextItem: data.nextItem + 1 } };
}

export function generateBarcode(random: () => number = Math.random): string {
  return "3123400" + String(Math.floor(random() * 9_000_000) + 1_000_000);
}
export function generateAccession(random: () => number = Math.random): string {
  return "ACC-" + String(Math.floor(random() * 900_000) + 100_000);
}

export function blankDraft(): TemplateDraft {
  return { id: null, name: "", desc: "", nameError: "", ...emptyTemplateFields() };
}

export function draftFrom(tpl: ItemTemplate): TemplateDraft {
  return { id: tpl.id, name: tpl.name, desc: tpl.desc, nameError: "", ...pickTemplateFields(tpl) };
}

/** Returns the saved data, or the draft with an error if the name is missing. */
export function saveTemplate(
  data: AppData, draft: TemplateDraft,
): { ok: true; data: AppData; id: string } | { ok: false; draft: TemplateDraft } {
  if (!draft.name.trim()) {
    return { ok: false, draft: { ...draft, nameError: "Please enter a value" } };
  }
  const id = draft.id ?? "t" + data.nextTemplate;
  const saved: ItemTemplate = { id, name: draft.name.trim(), desc: draft.desc.trim(), ...pickTemplateFields(draft) };
  if (draft.id) {
    return { ok: true, id, data: { ...data, templates: data.templates.map((t) => (t.id === id ? saved : t)) } };
  }
  return { ok: true, id, data: { ...data, templates: [...data.templates, saved], nextTemplate: data.nextTemplate + 1 } };
}

export function duplicateTemplate(data: AppData, id: string): AppData {
  const src = data.templates.find((t) => t.id === id);
  if (!src) return data;
  const copy: ItemTemplate = { ...src, ...pickTemplateFields(src), id: "t" + data.nextTemplate, name: src.name + " (copy)" };
  return { ...data, templates: [...data.templates, copy], nextTemplate: data.nextTemplate + 1 };
}

/** Deleting a template clears it as default for whoever had it, and remembers that for R15. */
export function deleteTemplate(data: AppData, id: string): { data: AppData; defaultGone: boolean } {
  const defaults = { ...data.defaults };
  const defaultGone = { ...data.defaultGone };
  let any = false;
  for (const p of Object.keys(defaults) as PersonaId[]) {
    if (defaults[p] === id) { defaults[p] = ""; defaultGone[p] = true; any = true; }
  }
  return {
    data: { ...data, templates: data.templates.filter((t) => t.id !== id), defaults, defaultGone },
    defaultGone: any,
  };
}

/** Sets one persona's own default. Nobody else's changes (R13). */
export function setDefault(data: AppData, persona: PersonaId, id: string): AppData {
  return {
    ...data,
    defaults: { ...data.defaults, [persona]: id },
    defaultGone: { ...data.defaultGone, [persona]: false },
  };
}

const MANAGER_ONLY: readonly Action[] = ["template.create", "template.edit", "template.duplicate", "template.delete"];

/** Proposed permissions: managers manage; everyone applies; defaults exist only under option 1. */
export function can(role: Role, action: Action, mode: AssignmentMode): boolean {
  if (MANAGER_ONLY.includes(action)) return role === "manager";
  if (action === "template.setDefault") return mode === "option1";
  return true;
}

export function toggleDisabled(data: AppData, list: keyof DisabledValues, value: string): AppData {
  const cur = data.disabled[list];
  const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
  return { ...data, disabled: { ...data.disabled, [list]: next } };
}

export function setMode(data: AppData, mode: AssignmentMode): AppData {
  return { ...data, mode };
}
