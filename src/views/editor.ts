import { LOAN_TYPES, MATERIAL_TYPES, NOTE_TYPES } from "../data";
import { h, selectOptions } from "../dom";
import * as S from "../store";
import type { TemplateKey } from "../types";

export function editorView(): HTMLElement {
  const d = S.getState().draft;
  if (!d) return h("div");

  const text = (id: string, label: string, key: "name" | "desc" | TemplateKey, required = false) =>
    h("div", { class: "fld" },
      h("label", { class: "l" + (required ? " req" : ""), for: id }, label),
      h("input", { type: "text", id, value: d[key], oninput: (e) => S.updateDraft({ [key]: (e.target as HTMLInputElement).value }) }),
      key === "name" && d.nameError ? h("div", { class: "err" }, d.nameError) : null);

  const pick = (id: string, label: string, key: TemplateKey, list: readonly string[]) =>
    h("div", { class: "fld" },
      h("label", { class: "l", for: id }, label),
      h("select", { id, onchange: (e) => S.updateDraft({ [key]: (e.target as HTMLSelectElement).value }) },
        ...selectOptions(list, d[key], "")));

  return h("div", null,
    h("h1", null, `${d.id ? "Edit" : "Create"} item template`),
    h("div", { class: "sub" }, "Settings › Inventory › Item templates"),
    h("div", { class: "card" },
      h("div", { class: "black" },
        "Barcode, HRID, enumeration, chronology, volume, status and holdings are never saved in a template."),
      h("div", { class: "sec" }, "Template information"),
      h("div", { class: "row" }, text("e-name", "Name", "name", true), text("e-desc", "Description", "desc")),
      h("div", { class: "sec" }, "Item data"),
      h("div", { class: "row" },
        pick("e-mat", "Material type", "materialType", MATERIAL_TYPES),
        text("e-copy", "Copy number", "copyNumber"),
        text("e-pcs", "Number of pieces", "pieces")),
      h("div", { class: "sec" }, "Loan and availability"),
      h("div", { class: "row" },
        pick("e-pl", "Permanent loan type", "permLoan", LOAN_TYPES),
        pick("e-tl", "Temporary loan type", "tempLoan", LOAN_TYPES)),
      h("div", { class: "sec" }, "Item note"),
      h("div", { class: "row" },
        pick("e-nt", "Note type", "noteType", NOTE_TYPES),
        text("e-nx", "Note", "noteText")),
      h("div", { class: "hint" }, "Only Name is required. Save just the values worth repeating and leave the rest blank."),
      h("div", { class: "foot" },
        h("button", { class: "btn", onclick: () => S.go("settings") }, "Cancel"),
        h("button", { class: "btn fill", onclick: S.saveDraft }, "Save & close"))));
}
