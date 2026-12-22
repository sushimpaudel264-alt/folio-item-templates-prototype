import { describe, expect, test } from "vitest";
import { emptyCopyFields, seedWithMonograph } from "./data";
import * as F from "./folio";
import * as L from "./logic";
import type { ItemTemplate } from "./types";

const data = seedWithMonograph();
const dvd = data.templates.find((t) => t.name === "Gorgas DVD")!;
const opened = (tpl: ItemTemplate | undefined) => {
  const f = L.applyTemplate(L.blankForm(), tpl, "all");
  return F.toFormValues(f.values, f.copy, f.barcode, data.holdings.id);
};

describe("FOLIO item shape", () => {
  test("R3: template values become FOLIO reference ids under FOLIO's Item property names", () => {
    const v = opened(dvd);
    expect(v.materialType).toEqual({ id: "mt-dvd" });
    expect(v.permanentLoanType).toEqual({ id: "lt-can-circulate" });
    expect(v.statisticalCodeIds).toEqual(["sc-dvd-dvd"]);
    expect(v.notes).toEqual([{ itemNoteTypeId: "nt-note", note: "Check disc and case on return", staffOnly: false }]);
    expect(v.circulationNotes).toEqual([{ noteType: "Check in", note: "Check disc and case", staffOnly: true }]);
    expect(v.status).toEqual({ name: "Available" });
    expect(v.holdingsRecordId).toBe("hold-1");
  });
  test("R2: every template field survives the trip to the FOLIO shape and back", () => {
    const full: ItemTemplate = {
      ...dvd, tempLoan: "Selected", callNumberType: "Dewey Decimal classification", callNumberPrefix: "REF", callNumberSuffix: "c.2",
      piecesDesc: "disc and booklet", adminNotes: ["Gift of the class of 1990"], suppress: true,
      permLocation: "Gorgas Library > Media", tempLocation: "Annex > Storage",
      electronicAccess: [{ relationship: "Resource", uri: "https://example.org", linkText: "Online", materialsSpecification: "v.1", publicNote: "Campus only" }],
    };
    expect(F.templateFieldsOf(opened(full))).toEqual(L.pickTemplateFields(full));
    expect(Object.keys(F.FIELD_NAMES).sort()).toEqual(Object.keys(L.pickTemplateFields(full)).sort());
  });
  test("R4: copy-specific values map to their own FOLIO fields and never into template fields", () => {
    const copy = { ...emptyCopyFields(), accessionNumber: "ACC-1", formerIds: "old-1; old-2", yearCaption: "1929", callNumber: "PS3511" };
    const v = F.toFormValues(L.pickTemplateFields(dvd), copy, "31234000000009", "hold-1");
    expect(v.formerIds).toEqual(["old-1", "old-2"]);
    expect(v.itemLevelCallNumber).toBe("PS3511");
    expect(F.copyFieldsOf(v)).toEqual(copy);
    expect(F.templateFieldsOf(v)).toEqual(L.pickTemplateFields(dvd));
  });
});

describe("barcodes are never copied", () => {
  test("R4: the Duplicate item strip list removes id, hrid, order, barcode and lastCheckIn", () => {
    const rec = { id: "x", hrid: "it1", order: 3, barcode: "999", lastCheckIn: { dateTime: "2026" }, copyNumber: "1" };
    expect(F.stripCopySpecific(rec)).toEqual({ copyNumber: "1" });
    expect([...F.OMITTED_INITIAL_FIELDS]).toEqual(["id", "hrid", "order", "barcode", "lastCheckIn"]);
  });
  test("R4: a stored template carrying a barcode still opens the form with an empty barcode", () => {
    const polluted = { ...dvd, barcode: "31234005678900", hrid: "it00000012345" } as ItemTemplate;
    const v = opened(F.stripCopySpecific(polluted) as ItemTemplate);
    expect(v.barcode).toBe("");
    expect(v.hrid).toBe("");
  });
});

describe("the Save rule", () => {
  test("R10: a form opened from a template can be saved without any change", () => {
    expect(F.saveDisabled({ pristine: true, submitting: false, prefilled: true })).toBe(false);
  });
  test("R9: with no template, Save stays disabled until a field changes, as in FOLIO today", () => {
    expect(F.saveDisabled({ pristine: true, submitting: false, prefilled: false })).toBe(true);
    expect(F.saveDisabled({ pristine: false, submitting: false, prefilled: false })).toBe(false);
  });
  test("R10: Save is disabled while a save is running", () => {
    expect(F.saveDisabled({ pristine: false, submitting: true, prefilled: true })).toBe(true);
  });
});

describe("the Cancel warning", () => {
  test("R7: applying a template alone never asks about unsaved changes", () => {
    const v = opened(dvd);
    expect(F.changedTemplateKeys(v, v)).toEqual([]);
    expect(F.leaveNeedsConfirm({ dirty: false })).toBe(false);
  });
  test("R7: a changed value asks first", () => {
    expect(F.leaveNeedsConfirm({ dirty: true })).toBe(true);
  });
});

describe("switching template", () => {
  test("R8: only edited template fields count as the cataloger's own values", () => {
    const initial = opened(dvd);
    const now = { ...initial, copyNumber: "2", barcode: "31234000000010", accessionNumber: "ACC-9" };
    expect(F.changedTemplateKeys(now, initial)).toEqual(["copyNumber"]);
  });
  test("R8: typed copy-specific values are carried over a template switch", () => {
    const now = { ...opened(dvd), barcode: "31234000000010", volume: "v.2" };
    expect(F.typedCopyValues(now)).toEqual([["barcode", "31234000000010"], ["volume", "v.2"]]);
  });
});

describe("validation", () => {
  test("R11: material type and permanent loan type are required, with FOLIO's message", () => {
    const e = F.validateItemForm(F.blankValues("hold-1"));
    expect(e.materialType).toEqual({ id: F.MSG.selectToContinue });
    expect(e.permanentLoanType).toEqual({ id: F.MSG.selectToContinue });
    expect(F.validateItemForm(opened(dvd))).toEqual({});
  });
  test("R11: a note row needs both its type and its text", () => {
    const v = { ...opened(dvd), notes: [{ itemNoteTypeId: "", note: "", staffOnly: false }] };
    expect(F.validateItemForm(v).notes).toEqual([{ itemNoteTypeId: F.MSG.selectToContinue, note: F.MSG.fillIn }]);
  });
  test("R11: a barcode is checked unless it is empty or unchanged from the opened item", () => {
    expect(F.barcodeError("31234005678900", "", data.items, null)).toBe(F.MSG.barcodeTaken);
    expect(F.barcodeError("31234005678900", "31234005678900", data.items, null)).toBeUndefined();
    expect(F.barcodeError("", "", data.items, null)).toBeUndefined();
    expect(F.barcodeError("31234005678900", "", data.items, "it00000012345")).toBeUndefined();
  });
});

describe("deleted and inactive values", () => {
  test("R15: deleted loan types and inactive locations are recognised by id", () => {
    const d = L.toggleDisabled(L.toggleDisabled(data, "loanTypes", "Reading room"), "locations", "Annex > Storage");
    expect(F.isDeleted(d.disabled, "loanTypes", F.idOf("loanTypes", "Reading room"))).toBe(true);
    expect(F.isDeleted(d.disabled, "loanTypes", F.idOf("loanTypes", "Can circulate"))).toBe(false);
    expect(F.isInactiveLocation(d.disabled, F.idOf("locations", "Annex > Storage"))).toBe(true);
  });
});
