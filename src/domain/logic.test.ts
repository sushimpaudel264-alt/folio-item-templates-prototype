import { describe, expect, test } from "vitest";
import { seedWithMonograph } from "./data";
import * as L from "./logic";

const data = seedWithMonograph();

describe("opening Add item", () => {
  test("R5: Add item applies the user's own default template", () => {
    const f = L.newAddForm(data, "sam");
    expect(f.tplId).toBe("t1");
    expect(f.values.materialType).toBe("book");
    expect(f.values.permLoan).toBe("Can circulate");
    expect(f.from.copyNumber).toBe(true);
    expect(f.from.tempLoan).toBe(false);
    expect(f.barcode).toBe("");
  });
  test("R15: opens blank and explains when the default template was deleted", () => {
    const { data: d, defaultGone } = L.deleteTemplate(data, "t1");
    expect(defaultGone).toBe(true);
    const f = L.newAddForm(d, "sam");
    expect(f.tplId).toBe("");
    expect(f.values.materialType).toBe("");
    expect(f.notice).toContain("deleted");
  });
  test("R9: works exactly as today when there is no template", () => {
    const f = L.newAddForm({ ...data, defaults: { ...data.defaults, sam: "" } }, "sam");
    expect(f.notice).toBe("");
    expect(Object.values(f.values).every(L.isEmptyValue)).toBe(true);
  });
});

describe("switching templates", () => {
  test("R7: editing a field removes its tag and marks it as a manual edit", () => {
    const f = L.editField(L.newAddForm(data, "sam"), "copyNumber", "2");
    expect(f.from.copyNumber).toBe(false);
    expect(L.hasManualEdits(f)).toBe(true);
  });
  test("R8: Keep my values leaves edited fields alone and fills the rest", () => {
    const edited = L.editField(L.newAddForm(data, "sam"), "copyNumber", "2");
    const dvd = data.templates.find((t) => t.id === "t2");
    const f = L.applyTemplate(edited, dvd, "untouched");
    expect(f.values.copyNumber).toBe("2");
    expect(f.values.materialType).toBe("dvd");
    expect(f.values.itemNotes[0]?.text).toBe("Check disc and case on return");
  });
  test("R8: Apply template replaces everything", () => {
    const edited = L.editField(L.newAddForm(data, "sam"), "copyNumber", "2");
    const f = L.applyTemplate(edited, data.templates.find((t) => t.id === "t2"), "all");
    expect(f.values.copyNumber).toBe("1");
    expect(L.hasManualEdits(f)).toBe(false);
  });
  test("R6: choosing None clears untouched template values", () => {
    const f = L.applyTemplate(L.newAddForm(data, "sam"), undefined, "untouched");
    expect(f.tplId).toBe("");
    expect(f.values.materialType).toBe("");
  });
});

describe("saving an item", () => {
  test("R11: requires material type and permanent loan type", () => {
    const f = L.newAddForm({ ...data, defaults: { ...data.defaults, sam: "" } }, "sam");
    const e = L.validateItem(f, data.items);
    expect(e.materialType).toBeDefined();
    expect(e.permLoan).toBeDefined();
  });
  test("R11: rejects a duplicate barcode but allows a blank one", () => {
    const f = { ...L.newAddForm(data, "sam"), barcode: "31234005678900" };
    expect(L.validateItem(f, data.items).barcode).toBeDefined();
    expect(L.validateItem({ ...f, barcode: "" }, data.items)).toEqual({});
  });
  test("R10: a pre-filled form can be saved without editing anything", () => {
    const f = { ...L.newAddForm(data, "sam"), barcode: "31234000000001" };
    expect(L.validateItem(f, data.items)).toEqual({});
  });
  test("R14: editing a template does not change saved items", () => {
    const f = { ...L.newAddForm(data, "sam"), barcode: "31234000000002" };
    const item = L.buildItem(f, 12346);
    const changed = L.saveTemplate(data, { ...L.draftFrom(data.templates[0]!), materialType: "dvd" });
    expect(changed.ok).toBe(true);
    expect(item.materialType).toBe("book");
    expect(item.hrid).toBe("it00000012346");
    expect(item.status).toBe("Available");
  });
});

describe("managing templates", () => {
  test("R2: a name is required, nothing else is", () => {
    const r = L.saveTemplate(data, L.blankDraft());
    expect(r.ok).toBe(false);
    const ok = L.saveTemplate(data, { ...L.blankDraft(), name: "Minimal" });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.data.templates.length).toBe(data.templates.length + 1);
  });
  test("R1: duplicate copies a template under a new id and name", () => {
    const d = L.duplicateTemplate(data, "t3");
    expect(d.templates.length).toBe(data.templates.length + 1);
    expect(d.templates.at(-1)?.name).toBe("Reference book (copy)");
    expect(d.templates.at(-1)?.id).not.toBe("t3");
  });
  test("R1: deleting a non-default template keeps the default", () => {
    const r = L.deleteTemplate(data, "t3");
    expect(r.defaultGone).toBe(false);
    expect(r.data.defaults.sam).toBe("t1");
  });
});
