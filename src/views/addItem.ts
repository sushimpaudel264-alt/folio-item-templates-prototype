import { LOAN_TYPES, MATERIAL_TYPES, NOTE_TYPES } from "../data";
import { h, option, selectOptions } from "../dom";
import * as S from "../store";
import type { TemplateKey } from "../types";

/** One templated field. It hides its own "From template" tag when edited, so no re-render is needed. */
function field(
  id: string, label: string, key: TemplateKey, kind: "text" | "select",
  list: readonly string[], required: boolean, blank: string, error?: string,
): HTMLElement {
  const form = S.getState().form;
  if (!form) return h("div");
  const filled = form.from[key] === true;
  const tag = h("span", { class: "tag", style: filled ? "" : "display:none" }, "From template");

  const onEdit = (el: HTMLElement) => (e: Event) => {
    S.editField(key, (e.target as HTMLInputElement | HTMLSelectElement).value);
    tag.style.display = "none";
    el.classList.remove("ft");
  };

  let control: HTMLInputElement | HTMLSelectElement;
  if (kind === "select") {
    const sel = h("select", { id, class: filled ? "ft" : "" }, ...selectOptions(list, form.values[key], blank));
    sel.onchange = onEdit(sel);
    control = sel;
  } else {
    const inp = h("input", { type: "text", id, class: filled ? "ft" : "", value: form.values[key] });
    inp.oninput = onEdit(inp);
    control = inp;
  }
  return h("div", { class: "fld" },
    h("label", { class: "l" + (required ? " req" : ""), for: id }, label, tag),
    control,
    error ? h("div", { class: "err" }, error) : null);
}

export function addItemView(): HTMLElement {
  const { data, form } = S.getState();
  if (!form) return h("div");
  const e = form.errors;

  const templateMenu = h("select", { id: "a-tpl", onchange: (ev) => S.requestSwitch((ev.target as HTMLSelectElement).value) },
    option("None", "", form.tplId === ""),
    ...data.templates.map((t) => option(t.name, t.id, t.id === form.tplId)));

  const barcode = h("input", { type: "text", id: "a-bc", value: form.barcode, oninput: (ev) => S.setBarcode((ev.target as HTMLInputElement).value) });
  queueMicrotask(() => { if (!form.barcode) barcode.focus(); });

  return h("div", null,
    h("h1", null, "Add item"),
    h("div", { class: "sub" }, "The sound and the fury, Random House, 1929 · Holdings: Gorgas Library > PS3511.A86 S6 1929"),
    h("div", { class: "card" },
      h("div", { class: "fld", style: "max-width:340px" }, h("label", { class: "l", for: "a-tpl" }, "Template"), templateMenu),
      form.notice ? h("div", { class: "note" }, form.notice) : null,

      h("div", { class: "sec" }, "Administrative data"),
      h("div", { class: "row" },
        h("div", { class: "fld" },
          h("label", { class: "l", for: "a-bc" }, "Barcode"),
          h("div", { style: "display:flex;gap:6px" }, barcode,
            h("button", { class: "btn sm", onclick: S.generateBarcode }, "Generate")),
          e.barcode ? h("div", { class: "err" }, e.barcode) : null),
        h("div", { class: "fld" }, h("label", { class: "l" }, "Item HRID"), h("span", { class: "hint" }, "Assigned when you save"))),

      h("div", { class: "sec" }, "Item data"),
      h("div", { class: "row" },
        field("a-materialType", "Material type", "materialType", "select", MATERIAL_TYPES, true, "Select...", e.materialType),
        field("a-copyNumber", "Copy number", "copyNumber", "text", [], false, ""),
        field("a-pieces", "Number of pieces", "pieces", "text", [], false, "")),

      h("div", { class: "sec" }, "Enumeration data"),
      h("div", { class: "hint" }, "Enumeration, chronology and volume are never filled by a template. Type them here for this copy."),

      h("div", { class: "sec" }, "Loan and availability"),
      h("div", { class: "row" },
        field("a-permLoan", "Permanent loan type", "permLoan", "select", LOAN_TYPES, true, "Select...", e.permLoan),
        field("a-tempLoan", "Temporary loan type", "tempLoan", "select", LOAN_TYPES, false, ""),
        h("div", { class: "fld" }, h("label", { class: "l" }, "Status"), h("span", { class: "hint" }, "Available (set by FOLIO)"))),

      h("div", { class: "sec" }, "Item note"),
      h("div", { class: "row" },
        field("a-noteType", "Note type", "noteType", "select", NOTE_TYPES, false, ""),
        field("a-noteText", "Note", "noteText", "text", [], false, "")),

      h("div", { class: "foot" },
        h("button", { class: "btn", onclick: () => S.go("instance") }, "Cancel"),
        h("button", { class: "btn fill", onclick: S.saveItem }, "Save & close"))));
}

export function switchDialog(id: string): HTMLElement {
  return h("div", { class: "modal" },
    h("div", { class: "box" },
      h("b", null, "Switch template?"),
      h("p", null, "You changed some fields. Keep your values and fill only the rest, or replace everything with the new template?"),
      h("div", { class: "foot" },
        h("button", { class: "btn", onclick: S.cancelSwitch }, "Cancel"),
        h("button", { class: "btn", onclick: () => S.confirmSwitch(id, "untouched") }, "Keep my values"),
        h("button", { class: "btn fill", onclick: () => S.confirmSwitch(id, "all") }, "Apply template"))));
}
