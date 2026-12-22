import { describe, expect, test } from "vitest";
import { FIELD_GROUPS, FIELD_LABELS, FORBIDDEN_KEYS, LIST_FIELDS, TEMPLATE_KEYS, emptyTemplateFields, seedWithMonograph } from "./data";
import * as L from "./logic";
import { sanitizeData, sanitizeTemplate } from "./sanitize";
import type { CopyFields } from "./types";

const data = seedWithMonograph();
const prefilled = () => ({ ...L.newAddForm(data, "sam"), barcode: "31234000000077" });

describe("template contents", () => {
  test("R2: a template can hold all 14 field groups", () => {
    expect(FIELD_GROUPS.length).toBe(14);
    expect(FIELD_GROUPS.flat().sort()).toEqual([...TEMPLATE_KEYS].sort());
    expect(new Set(TEMPLATE_KEYS)).toEqual(new Set(Object.keys(emptyTemplateFields())));
    expect(Object.keys(FIELD_LABELS).sort()).toEqual([...TEMPLATE_KEYS].sort());
  });
  test("R3: every list-backed field has a reference list", () => {
    for (const k of ["materialType", "permLoan", "tempLoan", "permLocation", "tempLocation", "statCodes", "itemNotes", "circNotes", "callNumberType"] as const) {
      expect(LIST_FIELDS[k]?.length ?? 0, k).toBeGreaterThan(1);
    }
  });
  test("R4: template keys and forbidden keys never overlap", () => {
    const overlap = TEMPLATE_KEYS.filter((k) => (FORBIDDEN_KEYS as readonly string[]).includes(k));
    expect(overlap).toEqual([]);
    expect(Object.keys(L.draftFrom(data.templates[0]!)).filter((k) => (FORBIDDEN_KEYS as readonly string[]).includes(k))).toEqual([]);
  });
  test("R4: stored templates lose any copy-specific key", () => {
    const dirty = { ...data.templates[0]!, barcode: "999", enumeration: "v.1", status: "Missing", holdingsId: "other" };
    const clean = sanitizeTemplate(dirty);
    expect(clean).not.toBeNull();
    for (const k of FORBIDDEN_KEYS) expect(Object.keys(clean!)).not.toContain(k);
    const restored = sanitizeData(JSON.parse(JSON.stringify({ ...data, templates: [dirty] })));
    expect(Object.keys(restored!.templates[0]!)).not.toContain("barcode");
  });
  test("R4: applying a template never fills copy-specific fields", () => {
    const f = L.newAddForm(data, "sam");
    expect(f.barcode).toBe("");
    expect(Object.values(f.copy).every((v) => v === "")).toBe(true);
    const keys = Object.keys(f.copy) as (keyof CopyFields)[];
    expect(keys).toEqual(expect.arrayContaining(["accessionNumber", "enumeration", "chronology", "volume", "yearCaption", "displaySummary", "damagedStatus"]));
  });
});

describe("permissions and defaults", () => {
  test("R1: only managers may create, edit, duplicate and delete", () => {
    for (const a of ["template.create", "template.edit", "template.duplicate", "template.delete"] as const) {
      expect(L.can("manager", a, "option1")).toBe(true);
      expect(L.can("cataloger", a, "option1")).toBe(false);
    }
    expect(L.can("cataloger", "template.setDefault", "option1")).toBe(true);
    expect(L.can("cataloger", "template.apply", "option1")).toBe(true);
  });
  test("R5: option 3 opens Add item with no default", () => {
    const d = L.setMode(data, "option3");
    const f = L.newAddForm(d, "sam");
    expect(f.tplId).toBe("");
    expect(f.notice).toBe("");
    expect(L.can("cataloger", "template.setDefault", "option3")).toBe(false);
  });
  test("R13: setting one persona's default leaves the others alone", () => {
    const before = L.newAddForm(data, "alex");
    const d = L.setDefault(data, "sam", "t3");
    expect(L.newAddForm(d, "sam").tplId).toBe("t3");
    expect(d.defaults.alex).toBe(data.defaults.alex);
    expect(L.newAddForm(d, "alex")).toEqual(before);
  });
});

describe("form behaviour", () => {
  test("R7: filled fields are tagged, empty ones are not", () => {
    const f = L.newAddForm(data, "sam");
    expect(f.from.materialType).toBe(true);
    expect(f.from.permLoan).toBe(true);
    expect(f.from.statCodes).toBe(false);
    expect(f.from.suppress).toBe(false);
  });
  test("R8: the dialog names the fields that would be kept", () => {
    const f = L.editField(L.editField(L.newAddForm(data, "sam"), "copyNumber", "2"), "statCodes", ["gift - Gift"]);
    expect(L.switchPreview(f).kept).toEqual(["Copy number", "Statistical codes"]);
  });
  test("R12: generators fill copy fields without marking template fields as edited", () => {
    let f = L.newAddForm(data, "sam");
    f = L.setBarcode(f, L.generateBarcode(() => 0.5));
    f = L.setCopyField(f, "accessionNumber", L.generateAccession(() => 0.5));
    expect(f.barcode).toMatch(/^3123400\d{7}$/);
    expect(f.copy.accessionNumber).toMatch(/^ACC-\d{6}$/);
    expect(L.hasManualEdits(f)).toBe(false);
    expect(f.from.materialType).toBe(true);
    expect(L.validateItem(f, data.items)).toEqual({});
  });
  test("R15: a deleted loan type is left blank and named in a message", () => {
    const d = L.toggleDisabled(data, "loanTypes", "Reading room");
    const ref = d.templates.find((t) => t.name === "Reference book");
    const f = L.applyTemplate(L.blankForm(), ref, "all", d.disabled);
    expect(f.values.permLoan).toBe("");
    expect(f.from.permLoan).toBe(false);
    expect(f.values.permLocation).toBe("Gorgas Library > Reference");
    expect(f.warnings).toEqual(['Permanent loan type "Reading room" was deleted in Settings, so it was left blank.']);
    expect(L.toggleDisabled(d, "loanTypes", "Reading room").disabled.loanTypes).toEqual([]);
  });
  test("R15: an inactive location is left blank and named in a message", () => {
    const d = L.toggleDisabled(data, "locations", "Gorgas Library > Reference");
    const f = L.applyTemplate(L.blankForm(), d.templates.find((t) => t.name === "Reference book"), "all", d.disabled);
    expect(f.values.permLocation).toBe("");
    expect(f.values.permLoan).toBe("Reading room");
    expect(f.warnings).toEqual(['Permanent location "Gorgas Library > Reference" is inactive, so it was left blank.']);
  });
});

describe("saved items", () => {
  test("R14: deleting a template does not change saved items", () => {
    const r = L.saveItem(data, prefilled());
    if (!r.ok) throw new Error("save failed");
    const after = L.deleteTemplate(r.data, "t1").data;
    expect(after.items).toEqual(r.data.items);
    expect(after.items.at(-1)?.materialType).toBe("book");
  });
  test("R16: saving an item leaves the instance and MARC record unchanged", () => {
    const before = structuredClone(data.instance);
    const r = L.saveItem(data, prefilled());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.instance).toEqual(before);
    expect(r.data.instance).toBe(data.instance);
    expect(r.data.holdings).toBe(data.holdings);
  });
  test("R16: a saved item is linked to its holdings", () => {
    const r = L.saveItem(data, prefilled());
    if (!r.ok) throw new Error("save failed");
    expect(r.item.holdingsId).toBe(data.holdings.id);
    expect(data.holdings.instanceId).toBe(data.instance.id);
    expect(r.item.status).toBe("Available");
    expect(r.data.items).toContainEqual(r.item);
  });
});

describe("Save & keep editing", () => {
  test("R11: a second save after Save & keep editing updates the same item", () => {
    const first = L.saveItem(data, prefilled());
    if (!first.ok) throw new Error("save failed");
    const again = L.saveItem(first.data, { ...prefilled(), copy: { ...prefilled().copy, volume: "v.2" }, savedHrid: first.item.hrid });
    if (!again.ok) throw new Error("second save failed");
    expect(again.data.items.length).toBe(first.data.items.length);
    expect(again.item.hrid).toBe(first.item.hrid);
    expect(again.data.items.at(-1)?.volume).toBe("v.2");
  });
});
