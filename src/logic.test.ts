import { describe, expect, test } from "bun:test";
import { seedData } from "./data";
import * as L from "./logic";

const data = seedData();

describe("opening Add item", () => {
  test("applies the user's default template and tags the filled fields", () => {
    const f = L.newAddForm(data, false);
    expect(f.tplId).toBe("t1");
    expect(f.values.materialType).toBe("book");
    expect(f.values.permLoan).toBe("Can circulate");
    expect(f.from.copyNumber).toBe(true);
    expect(f.from.tempLoan).toBe(false);
    expect(f.barcode).toBe("");
  });
  test("opens blank and explains when the default template was deleted (R15)", () => {
    const { data: d, defaultGone } = L.deleteTemplate(data, "t1");
    const f = L.newAddForm(d, defaultGone);
    expect(f.tplId).toBe("");
    expect(f.values.materialType).toBe("");
    expect(f.notice).toContain("deleted");
  });
  test("works exactly as today when there is no template (R9)", () => {
    const f = L.newAddForm({ ...data, defaultId: "" }, false);
    expect(f.notice).toBe("");
    expect(Object.values(f.values).every((v) => v === "")).toBe(true);
  });
});

describe("switching templates", () => {
  test("editing a field removes its tag and marks it as a manual edit", () => {
    const f = L.editField(L.newAddForm(data, false), "copyNumber", "2");
    expect(f.from.copyNumber).toBe(false);
    expect(L.hasManualEdits(f)).toBe(true);
  });
  test("Keep my values leaves edited fields alone and fills the rest", () => {
    const edited = L.editField(L.newAddForm(data, false), "copyNumber", "2");
    const dvd = data.templates.find((t) => t.id === "t2");
    const f = L.applyTemplate(edited, dvd, "untouched");
    expect(f.values.copyNumber).toBe("2");
    expect(f.values.materialType).toBe("dvd");
    expect(f.values.noteText).toBe("Check disc and case on return");
  });
  test("Apply template replaces everything", () => {
    const edited = L.editField(L.newAddForm(data, false), "copyNumber", "2");
    const f = L.applyTemplate(edited, data.templates.find((t) => t.id === "t2"), "all");
    expect(f.values.copyNumber).toBe("1");
    expect(L.hasManualEdits(f)).toBe(false);
  });
  test("choosing None clears untouched template values", () => {
    const f = L.applyTemplate(L.newAddForm(data, false), undefined, "untouched");
    expect(f.tplId).toBe("");
    expect(f.values.materialType).toBe("");
  });
});

describe("saving an item", () => {
  test("requires material type and permanent loan type (R11)", () => {
    const f = L.newAddForm({ ...data, defaultId: "" }, false);
    const e = L.validateItem(f, data.items);
    expect(e.materialType).toBeDefined();
    expect(e.permLoan).toBeDefined();
  });
  test("rejects a duplicate barcode but allows a blank one (R11)", () => {
    const f = { ...L.newAddForm(data, false), barcode: "31234005678900" };
    expect(L.validateItem(f, data.items).barcode).toBeDefined();
    expect(L.validateItem({ ...f, barcode: "" }, data.items)).toEqual({});
  });
  test("a pre-filled form can be saved without editing anything (R10)", () => {
    const f = { ...L.newAddForm(data, false), barcode: "31234000000001" };
    expect(L.validateItem(f, data.items)).toEqual({});
  });
  test("saved items keep no link to the template (R14)", () => {
    const f = { ...L.newAddForm(data, false), barcode: "31234000000002" };
    const item = L.buildItem(f, 12346);
    const changed = L.saveTemplate(data, { ...L.draftFrom(data.templates[0]!), materialType: "dvd" });
    expect(changed.ok).toBe(true);
    expect(item.materialType).toBe("book");
    expect(item.hrid).toBe("it00000012346");
    expect(item.status).toBe("Available");
  });
});

describe("managing templates", () => {
  test("a name is required, nothing else is (R2)", () => {
    const r = L.saveTemplate(data, L.blankDraft());
    expect(r.ok).toBe(false);
    const ok = L.saveTemplate(data, { ...L.blankDraft(), name: "Minimal" });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.data.templates.length).toBe(4);
  });
  test("duplicate copies a template under a new id and name (R1)", () => {
    const d = L.duplicateTemplate(data, "t3");
    expect(d.templates.length).toBe(4);
    expect(d.templates[3]?.name).toBe("Reference book (copy)");
    expect(d.templates[3]?.id).not.toBe("t3");
  });
  test("deleting a non-default template keeps the default", () => {
    const r = L.deleteTemplate(data, "t2");
    expect(r.defaultGone).toBe(false);
    expect(r.data.defaultId).toBe("t1");
  });
});
