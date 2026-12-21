import { h } from "../dom";
import * as S from "../store";
import type { ItemTemplate } from "../types";

function actionsMenu(t: ItemTemplate): HTMLElement {
  const item = (label: string, fn: () => void, danger = false) =>
    h("button", { onclick: fn, style: danger ? "color:var(--err)" : "" }, label);
  return h("details", { class: "m" },
    h("summary", null, "Actions"),
    h("div", { class: "menu" },
      item("Edit", () => S.editTemplate(t.id)),
      item("Duplicate", () => S.duplicate(t.id)),
      item("Set as my default", () => S.setDefault(t.id)),
      item("Delete", () => S.remove(t.id), true)));
}

export function settingsView(): HTMLElement {
  const { data, toast } = S.getState();
  const rows = data.templates.map((t) =>
    h("tr", null,
      h("td", null, h("b", null, t.name), h("div", { class: "hint" }, t.desc)),
      h("td", null, t.materialType),
      h("td", null, t.permLoan),
      h("td", null, data.defaultId === t.id ? h("span", { class: "badge" }, "My default") : null),
      h("td", { style: "text-align:right" }, actionsMenu(t))));

  return h("div", null,
    h("h1", null, "Settings › Inventory › Item templates"),
    h("div", { class: "sub" }, `${data.templates.length} templates. Managers create and edit them here.`),
    h("div", { class: "split" },
      h("div", { class: "card nav" },
        h("h4", null, "Inventory"),
        h("a", null, "Loan types"), h("a", null, "Material types"), h("a", null, "Number generator options"),
        h("h4", null, "Templates"),
        h("a", { class: "on" }, "Item templates"),
        h("a", { class: "off" }, "Holdings templates (phase 2)")),
      h("div", null,
        toast ? h("div", { class: "toast" }, toast) : null,
        h("div", { class: "card" },
          h("div", { class: "bar" },
            h("b", null, "Item templates"), h("span", { class: "sp" }),
            h("button", { class: "btn fill", onclick: S.newTemplate }, "New")),
          h("table", null,
            h("tr", null, h("th", null, "Name"), h("th", null, "Material type"),
              h("th", null, "Permanent loan type"), h("th", null, "Default"), h("th")),
            ...(rows.length ? rows : [h("tr", null, h("td", { colSpan: 5, class: "hint" }, "No templates yet."))]))))));
}
