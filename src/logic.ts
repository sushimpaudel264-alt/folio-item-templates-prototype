import { TEMPLATE_KEYS } from "./data";
import type {
  AddForm, AppData, ApplyMode, FormErrorKey, ItemTemplate,
  SavedItem, TemplateDraft, TemplateKey, TemplateValues,
} from "./types";

/**
 * Pure business logic. Nothing here touches the DOM, so it can be tested alone
 * and later moved into a real FOLIO (Stripes) module.
 */

export const emptyValues = (): TemplateValues => ({
  materialType: "", copyNumber: "", pieces: "", permLoan: "",
  tempLoan: "", noteType: "", noteText: "",
});

export function applyTemplate(form: AddForm, tpl: ItemTemplate | undefined, mode: ApplyMode): AddForm {
  const values = { ...form.values };
  const from = { ...form.from };
  const dirty = { ...form.dirty };
  for (const key of TEMPLATE_KEYS) {
    if (mode === "all" || !dirty[key]) {
      const v = tpl ? tpl[key] : "";
      values[key] = v;
      from[key] = v !== "";
      if (mode === "all") dirty[key] = false;
    }
  }
  return { ...form, tplId: tpl?.id ?? "", values, from, dirty, notice: "" };
}

/** Opens Add item: applies the user's default template, or says why not. */
export function newAddForm(data: AppData, defaultGone: boolean): AddForm {
  const base: AddForm = {
    tplId: "", barcode: "", values: emptyValues(),
    from: {}, dirty: {}, errors: {}, notice: "",
  };
  const tpl = data.templates.find((t) => t.id === data.defaultId);
  if (tpl) return applyTemplate(base, tpl, "all");
  if (defaultGone) {
    return { ...base, notice: "Your default template was deleted, so this form opened without one." };
  }
  return base;
}

export function editField(form: AddForm, key: TemplateKey, value: string): AddForm {
  return {
    ...form,
    values: { ...form.values, [key]: value },
    dirty: { ...form.dirty, [key]: true },
    from: { ...form.from, [key]: false },
  };
}

/** True when switching template should ask "Keep my values / Apply template". */
export function hasManualEdits(form: AddForm): boolean {
  return TEMPLATE_KEYS.some((k) => form.dirty[k]);
}

export function validateItem(form: AddForm, existing: readonly SavedItem[]): Partial<Record<FormErrorKey, string>> {
  const errors: Partial<Record<FormErrorKey, string>> = {};
  if (!form.values.materialType) errors.materialType = "Please select a value";
  if (!form.values.permLoan) errors.permLoan = "Please select a value";
  const barcode = form.barcode.trim();
  if (barcode && existing.some((i) => i.barcode === barcode)) {
    errors.barcode = "Barcode already exists. Barcodes must be unique.";
  }
  return errors;
}

/** Saved items are plain copies. They keep no link back to the template (R14). */
export function buildItem(form: AddForm, nextItem: number): SavedItem {
  return {
    hrid: "it" + String(nextItem).padStart(11, "0"),
    barcode: form.barcode.trim(),
    copyNumber: form.values.copyNumber,
    materialType: form.values.materialType,
    permLoan: form.values.permLoan,
    status: "Available",
  };
}

export function generateBarcode(random: () => number = Math.random): string {
  return "3123400" + String(Math.floor(random() * 9_000_000) + 1_000_000);
}

export function blankDraft(): TemplateDraft {
  return { id: null, name: "", desc: "", nameError: "", ...emptyValues() };
}

export function draftFrom(tpl: ItemTemplate): TemplateDraft {
  return { ...tpl, nameError: "" };
}

/** Returns the saved data, or the draft with an error if the name is missing. */
export function saveTemplate(
  data: AppData, draft: TemplateDraft,
): { ok: true; data: AppData } | { ok: false; draft: TemplateDraft } {
  if (!draft.name.trim()) {
    return { ok: false, draft: { ...draft, nameError: "Please enter a value" } };
  }
  const { nameError: _unused, id, ...rest } = draft;
  if (id) {
    const templates = data.templates.map((t) => (t.id === id ? { ...rest, id } : t));
    return { ok: true, data: { ...data, templates } };
  }
  const created: ItemTemplate = { ...rest, id: "t" + data.nextTemplate };
  return {
    ok: true,
    data: { ...data, templates: [...data.templates, created], nextTemplate: data.nextTemplate + 1 },
  };
}

export function duplicateTemplate(data: AppData, id: string): AppData {
  const src = data.templates.find((t) => t.id === id);
  if (!src) return data;
  const copy: ItemTemplate = { ...src, id: "t" + data.nextTemplate, name: src.name + " (copy)" };
  return { ...data, templates: [...data.templates, copy], nextTemplate: data.nextTemplate + 1 };
}

export function deleteTemplate(data: AppData, id: string): { data: AppData; defaultGone: boolean } {
  const wasDefault = data.defaultId === id;
  return {
    data: {
      ...data,
      templates: data.templates.filter((t) => t.id !== id),
      defaultId: wasDefault ? "" : data.defaultId,
    },
    defaultGone: wasDefault,
  };
}
