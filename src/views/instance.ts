import { h } from "../dom";
import * as S from "../store";

export function instanceView(): HTMLElement {
  const { data, toast } = S.getState();
  const rows = data.items.map((i) =>
    h("tr", null,
      h("td", null, i.barcode || "(no barcode)"), h("td", null, i.status),
      h("td", null, i.copyNumber), h("td", null, i.materialType), h("td", null, i.permLoan)));

  return h("div", null,
    h("h1", null, "The sound and the fury"),
    h("div", { class: "sub" }, "Instance. Sample record."),
    toast ? h("div", { class: "toast" }, toast) : null,
    h("div", { class: "card" },
      h("b", null, "Holdings"),
      h("div", { class: "hold" },
        h("div", { class: "bar" },
          h("span", null, "Holdings: Gorgas Library > PS3511.A86 S6 1929"), h("span", { class: "sp" }),
          h("button", { class: "btn sm fill", onclick: S.openAddItem }, "Add item")),
        h("table", null,
          h("tr", null, h("th", null, "Item: barcode"), h("th", null, "Status"), h("th", null, "Copy number"),
            h("th", null, "Material type"), h("th", null, "Loan type")),
          ...rows)),
      h("p", { class: "hint" }, "This screen is the same as today: find the instance, then click Add item on the holdings.")));
}
