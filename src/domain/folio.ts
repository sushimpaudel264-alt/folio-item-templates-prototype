/**
 * FOLIO's Item record shape, and the mapping between it and this prototype's template model.
 * Pure: no React, no DOM. Property names and reference handling follow ui-inventory 14.1.0
 * (src/edit/items/ItemForm.js); see docs/folio-code-notes.md, sections 1, 2 and 9.
 */
import {
  CALL_NUMBER_TYPES, DAMAGED_STATUSES, EA_RELATIONSHIPS, ITEM_NOTE_TYPES, LOAN_TYPES, LOCATIONS, MATERIAL_TYPES,
  STAT_CODES, TEMPLATE_KEYS, emptyCopyFields,
} from "./data";
import type { CircNoteType, CopyFields, DisabledValues, SavedItem, TemplateFields, TemplateKey } from "./types";

/** A reference-data record as FOLIO's APIs return it: an id and a display name. */
export interface RefRecord { id: string; name: string }

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const table = (prefix: string, names: readonly string[]): RefRecord[] => names.map((name) => ({ id: `${prefix}-${slug(name)}`, name }));

/**
 * The sample reference tables, with ids. In FOLIO these come from DataProvider (ui-inventory
 * src/providers/DataProvider.js) as `referenceTables`. Ids here are made up from the names.
 */
export const REF = {
  materialTypes: table("mt", MATERIAL_TYPES),
  loanTypes: table("lt", LOAN_TYPES),
  locations: table("loc", LOCATIONS),
  statisticalCodes: table("sc", STAT_CODES),
  itemNoteTypes: table("nt", ITEM_NOTE_TYPES),
  callNumberTypes: table("cnt", CALL_NUMBER_TYPES),
  electronicAccessRelationships: table("ear", EA_RELATIONSHIPS),
  itemDamagedStatuses: table("ids", DAMAGED_STATUSES),
} as const;
export type RefTable = keyof typeof REF;

export const idOf = (t: RefTable, name: string): string => (name ? REF[t].find((r) => r.name === name)?.id ?? "" : "");
export const nameOf = (t: RefTable, id: string): string => (id ? REF[t].find((r) => r.id === id)?.name ?? "" : "");

export interface IdRef { id: string }
export interface FolioNote { itemNoteTypeId: string; note: string; staffOnly: boolean }
export interface FolioCirculationNote { noteType: CircNoteType | ""; note: string; staffOnly: boolean }
export interface FolioElectronicAccess {
  relationshipId: string; uri: string; linkText: string; materialsSpecification: string; publicNote: string;
}
export interface BoundWithTitle { briefInstance: { hrid: string; title: string }; briefHoldingsRecord: { hrid: string } }

/** The values of FOLIO's item form, by the Item property names ItemForm.js uses as Field names. */
export interface ItemFormValues {
  holdingsRecordId: string;
  status: { name: "Available" };
  hrid: string;
  // acc01 Administrative data
  discoverySuppress: boolean;
  barcode: string;
  accessionNumber: string;
  itemIdentifier: string;
  formerIds: string[];
  statisticalCodeIds: string[];
  administrativeNotes: string[];
  // acc02 Item data
  materialType: IdRef;
  copyNumber: string;
  itemLevelCallNumberTypeId: string;
  itemLevelCallNumberPrefix: string;
  itemLevelCallNumber: string;
  itemLevelCallNumberSuffix: string;
  numberOfPieces: string;
  descriptionOfPieces: string;
  // acc03 Enumeration data
  displaySummary: string;
  enumeration: string;
  chronology: string;
  volume: string;
  yearCaption: string[];
  // acc04 Condition
  numberOfMissingPieces: string;
  missingPieces: string;
  missingPiecesDate: string;
  itemDamagedStatusId: string;
  itemDamagedStatusDate: string;
  // acc05 Item notes
  notes: FolioNote[];
  // acc06 Loan and availability
  permanentLoanType: IdRef;
  temporaryLoanType: IdRef;
  circulationNotes: FolioCirculationNote[];
  // acc08 Location
  permanentLocation: IdRef;
  temporaryLocation: IdRef;
  // acc09 Electronic access
  electronicAccess: FolioElectronicAccess[];
  // acc10 Bound-with and analytics
  boundWithTitles: BoundWithTitle[];
}

/** The final-form Field name each template field is edited through (the FOLIO Item property path). */
export const FIELD_NAMES: Record<TemplateKey, string> = {
  materialType: "materialType.id", permLoan: "permanentLoanType.id", copyNumber: "copyNumber",
  pieces: "numberOfPieces", piecesDesc: "descriptionOfPieces", tempLoan: "temporaryLoanType.id",
  callNumberType: "itemLevelCallNumberTypeId", callNumberPrefix: "itemLevelCallNumberPrefix",
  callNumberSuffix: "itemLevelCallNumberSuffix", statCodes: "statisticalCodeIds", adminNotes: "administrativeNotes",
  itemNotes: "notes", circNotes: "circulationNotes", suppress: "discoverySuppress",
  permLocation: "permanentLocation.id", tempLocation: "temporaryLocation.id", electronicAccess: "electronicAccess",
};

/** Multi-value copy fields are stored as one line in this prototype; FOLIO keeps a list. */
const LIST_SEP = "; ";
const splitList = (s: string): string[] => (s ? s.split(LIST_SEP) : []);
const joinList = (xs: readonly string[]): string => xs.map((x) => x.trim()).filter(Boolean).join(LIST_SEP);

/** Template and copy values, in FOLIO's Item shape. */
export function toFormValues(f: TemplateFields, copy: CopyFields, barcode: string, holdingsRecordId: string, hrid = ""): ItemFormValues {
  return {
    holdingsRecordId, status: { name: "Available" }, hrid,
    discoverySuppress: f.suppress,
    barcode,
    accessionNumber: copy.accessionNumber,
    itemIdentifier: copy.itemIdentifier,
    formerIds: splitList(copy.formerIds),
    statisticalCodeIds: f.statCodes.map((c) => idOf("statisticalCodes", c)),
    administrativeNotes: [...f.adminNotes],
    materialType: { id: idOf("materialTypes", f.materialType) },
    copyNumber: f.copyNumber,
    itemLevelCallNumberTypeId: idOf("callNumberTypes", f.callNumberType),
    itemLevelCallNumberPrefix: f.callNumberPrefix,
    itemLevelCallNumber: copy.callNumber,
    itemLevelCallNumberSuffix: f.callNumberSuffix,
    numberOfPieces: f.pieces,
    descriptionOfPieces: f.piecesDesc,
    displaySummary: copy.displaySummary,
    enumeration: copy.enumeration,
    chronology: copy.chronology,
    volume: copy.volume,
    yearCaption: splitList(copy.yearCaption),
    numberOfMissingPieces: copy.numberOfMissingPieces,
    missingPieces: copy.missingPieces,
    missingPiecesDate: copy.missingPiecesDate,
    itemDamagedStatusId: idOf("itemDamagedStatuses", copy.damagedStatus),
    itemDamagedStatusDate: copy.damagedStatusDate,
    notes: f.itemNotes.map((n) => ({ itemNoteTypeId: idOf("itemNoteTypes", n.type), note: n.text, staffOnly: n.staffOnly })),
    permanentLoanType: { id: idOf("loanTypes", f.permLoan) },
    temporaryLoanType: { id: idOf("loanTypes", f.tempLoan) },
    circulationNotes: f.circNotes.map((n) => ({ noteType: n.type, note: n.text, staffOnly: n.staffOnly })),
    permanentLocation: { id: idOf("locations", f.permLocation) },
    temporaryLocation: { id: idOf("locations", f.tempLocation) },
    electronicAccess: f.electronicAccess.map((e) => ({
      relationshipId: idOf("electronicAccessRelationships", e.relationship), uri: e.uri, linkText: e.linkText,
      materialsSpecification: e.materialsSpecification, publicNote: e.publicNote,
    })),
    boundWithTitles: [],
  };
}

/** Just the template part of a FOLIO-shaped record. */
export function templateFieldsOf(v: ItemFormValues): TemplateFields {
  return {
    materialType: nameOf("materialTypes", v.materialType.id),
    permLoan: nameOf("loanTypes", v.permanentLoanType.id),
    copyNumber: v.copyNumber, pieces: v.numberOfPieces, piecesDesc: v.descriptionOfPieces,
    tempLoan: nameOf("loanTypes", v.temporaryLoanType.id),
    callNumberType: nameOf("callNumberTypes", v.itemLevelCallNumberTypeId),
    callNumberPrefix: v.itemLevelCallNumberPrefix, callNumberSuffix: v.itemLevelCallNumberSuffix,
    statCodes: v.statisticalCodeIds.map((id) => nameOf("statisticalCodes", id)).filter(Boolean),
    adminNotes: v.administrativeNotes.filter((n) => n.trim() !== ""),
    itemNotes: v.notes.map((n) => ({ type: nameOf("itemNoteTypes", n.itemNoteTypeId), text: n.note, staffOnly: n.staffOnly })),
    circNotes: v.circulationNotes.map((n) => ({ type: n.noteType === "Check out" ? "Check out" : "Check in", text: n.note, staffOnly: n.staffOnly })),
    suppress: v.discoverySuppress,
    permLocation: nameOf("locations", v.permanentLocation.id),
    tempLocation: nameOf("locations", v.temporaryLocation.id),
    electronicAccess: v.electronicAccess.map((e) => ({
      relationship: nameOf("electronicAccessRelationships", e.relationshipId), uri: e.uri, linkText: e.linkText,
      materialsSpecification: e.materialsSpecification, publicNote: e.publicNote,
    })),
  };
}

/** Just the copy-specific part. */
export function copyFieldsOf(v: ItemFormValues): CopyFields {
  return {
    ...emptyCopyFields(),
    accessionNumber: v.accessionNumber, itemIdentifier: v.itemIdentifier, formerIds: joinList(v.formerIds),
    callNumber: v.itemLevelCallNumber, enumeration: v.enumeration, chronology: v.chronology, volume: v.volume,
    yearCaption: joinList(v.yearCaption), displaySummary: v.displaySummary, numberOfMissingPieces: v.numberOfMissingPieces,
    missingPieces: v.missingPieces, missingPiecesDate: v.missingPiecesDate,
    damagedStatus: nameOf("itemDamagedStatuses", v.itemDamagedStatusId), damagedStatusDate: v.itemDamagedStatusDate,
  };
}

/** A saved item, opened again in the form after Save & keep editing. */
export function savedItemValues(item: SavedItem): ItemFormValues {
  return toFormValues(item, item, item.barcode, item.holdingsId, item.hrid);
}

/**
 * The keys Duplicate item strips from the record it copies (ui-inventory src/Item/DuplicateItem/DuplicateItem.js:33).
 * A template goes through the same filter, so a barcode can never ride along (R4).
 */
export const OMITTED_INITIAL_FIELDS = ["id", "hrid", "order", "barcode", "lastCheckIn"] as const;
type Omitted = (typeof OMITTED_INITIAL_FIELDS)[number];

export function stripCopySpecific<T extends object>(rec: T): Omit<T, Omitted> {
  const omitted: readonly string[] = OMITTED_INITIAL_FIELDS;
  return Object.fromEntries(Object.entries(rec).filter(([k]) => !omitted.includes(k))) as Omit<T, Omitted>;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Template fields whose current value differs from the value the form opened with. */
export function changedTemplateKeys(values: ItemFormValues, initial: ItemFormValues): TemplateKey[] {
  const now = templateFieldsOf(values);
  const was = templateFieldsOf(initial);
  return TEMPLATE_KEYS.filter((k) => !same(now[k], was[k]));
}

/** Copy-specific values the cataloger has typed, by Field name, so a template switch can put them back. */
export function typedCopyValues(values: ItemFormValues): [string, unknown][] {
  const keys = [
    "barcode", "accessionNumber", "itemIdentifier", "formerIds", "itemLevelCallNumber", "displaySummary", "enumeration",
    "chronology", "volume", "yearCaption", "numberOfMissingPieces", "missingPieces", "missingPiecesDate",
    "itemDamagedStatusId", "itemDamagedStatusDate", "boundWithTitles",
  ] as const;
  return keys.filter((k) => !same(values[k], blankValues()[k])).map((k) => [k, values[k]]);
}

export function blankValues(holdingsRecordId = ""): ItemFormValues {
  return toFormValues(
    { materialType: "", permLoan: "", copyNumber: "", pieces: "", piecesDesc: "", tempLoan: "", callNumberType: "",
      callNumberPrefix: "", callNumberSuffix: "", statCodes: [], adminNotes: [], itemNotes: [], circNotes: [], suppress: false,
      permLocation: "", tempLocation: "", electronicAccess: [] },
    emptyCopyFields(), "", holdingsRecordId,
  );
}

/**
 * The Save rule. FOLIO: disabled={(pristine || submitting) && !copy} (ItemForm.js:263, 274), so a form whose
 * values all came from initialValues cannot be saved. Here a form opened from a template counts like
 * Duplicate item's `copy`: it can be saved untouched (R10). With no template, FOLIO's rule applies unchanged (R9).
 */
export function saveDisabled(s: { pristine: boolean; submitting: boolean; prefilled: boolean }): boolean {
  return s.submitting || (s.pristine && !s.prefilled);
}

/**
 * The Cancel rule, as stripes-final-form's navigationCheck: warn only when something differs from what the
 * form opened with. Template values are the form's initial values, so applying one never triggers it, and
 * after Save & keep editing the form is re-initialized with the saved item, so only later edits count.
 */
export function leaveNeedsConfirm(s: { dirty: boolean }): boolean {
  return s.dirty;
}

/** ui-inventory's messages (translations/ui-inventory/en.json: selectToContinue, fillIn, barcodeTaken). */
export const MSG = {
  selectToContinue: "Please select to continue",
  fillIn: "Please fill this in to continue",
  barcodeTaken: "This barcode has already been taken",
} as const;

export interface ItemFormErrors {
  materialType?: { id: string };
  permanentLoanType?: { id: string };
  notes?: ({ itemNoteTypeId?: string; note?: string } | undefined)[];
  circulationNotes?: ({ noteType?: string; note?: string } | undefined)[];
  statisticalCodeIds?: (string | undefined)[];
}

type RowErrors<K extends string> = ({ [P in K]?: string } | undefined)[];

/** Both fields of a note row are required once the row exists (ui-inventory src/utils.js validateOptionalField). */
function rowErrors<R, K extends string>(rows: readonly R[], typeKey: K, typeOf: (r: R) => string, textOf: (r: R) => string): RowErrors<K | "note"> | undefined {
  const errs = rows.map((r) => {
    const e: { [P in K | "note"]?: string } = {};
    if (!typeOf(r)) e[typeKey] = MSG.selectToContinue;
    if (!textOf(r).trim()) e.note = MSG.fillIn;
    return Object.keys(e).length ? e : undefined;
  });
  return errs.some(Boolean) ? errs : undefined;
}

/** The form-level validate of ItemForm.js:86-115, in this prototype's shape. */
export function validateItemForm(v: ItemFormValues): ItemFormErrors {
  const errors: ItemFormErrors = {};
  if (!v.materialType.id) errors.materialType = { id: MSG.selectToContinue };
  if (!v.permanentLoanType.id) errors.permanentLoanType = { id: MSG.selectToContinue };
  const notes = rowErrors(v.notes, "itemNoteTypeId", (n) => n.itemNoteTypeId, (n) => n.note);
  if (notes) errors.notes = notes;
  const circ = rowErrors(v.circulationNotes, "noteType", (n) => n.noteType, (n) => n.note);
  if (circ) errors.circulationNotes = circ;
  if (v.statisticalCodeIds.some((c) => !c)) errors.statisticalCodeIds = v.statisticalCodeIds.map((c) => (c ? undefined : MSG.selectToContinue));
  return errors;
}

/**
 * Barcode uniqueness, as ItemForm.js validateBarcode (133-152): skipped when empty or unchanged from the
 * initial value, otherwise checked against existing items (FOLIO asks item-storage/items).
 */
export function barcodeError(barcode: string, initialBarcode: string, items: readonly SavedItem[], ownHrid: string | null): string | undefined {
  const b = barcode.trim();
  if (!b || b === initialBarcode) return undefined;
  return items.some((i) => i.barcode === b && i.hrid !== ownHrid) ? MSG.barcodeTaken : undefined;
}

/** Locations a template may not fill, and loan or material types it may not fill, as names (R15). */
export function isDeleted(disabled: DisabledValues, t: RefTable, id: string): boolean {
  const name = nameOf(t, id);
  if (t === "loanTypes") return disabled.loanTypes.includes(name);
  if (t === "materialTypes") return disabled.materialTypes.includes(name);
  return false;
}
export const isInactiveLocation = (disabled: DisabledValues, id: string): boolean => disabled.locations.includes(nameOf("locations", id));
