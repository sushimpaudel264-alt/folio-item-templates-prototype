/** Domain types. Nothing here depends on React or the DOM. */

export type PersonaId = "maria" | "sam" | "alex";
export type Role = "manager" | "cataloger";

export interface Persona {
  id: PersonaId;
  name: string;
  role: Role;
  roleLabel: string;
}

/** Option 1: shared list, personal default. Option 3: a named template per cataloger, no default. */
export type AssignmentMode = "option1" | "option3";

export interface ItemNote { type: string; text: string; staffOnly: boolean }
export type CircNoteType = "Check in" | "Check out";
export interface CircNote { type: CircNoteType; text: string; staffOnly: boolean }
export interface ElectronicAccess {
  relationship: string; uri: string; linkText: string;
  /** FOLIO's "Materials specified" and "URL public note" (electronicAccess[].materialsSpecification, .publicNote). */
  materialsSpecification: string; publicNote: string;
}

/**
 * Everything a template may fill: the 14 field groups of the proposal.
 * Copy-specific fields are deliberately absent; see ForbiddenKey below (R4).
 */
export interface TemplateFields {
  materialType: string;
  permLoan: string;
  copyNumber: string;
  pieces: string;
  piecesDesc: string;
  tempLoan: string;
  callNumberType: string;
  callNumberPrefix: string;
  callNumberSuffix: string;
  statCodes: string[];
  adminNotes: string[];
  itemNotes: ItemNote[];
  circNotes: CircNote[];
  suppress: boolean;
  permLocation: string;
  tempLocation: string;
  electronicAccess: ElectronicAccess[];
}

export type TemplateKey = keyof TemplateFields;

/** Fields that differ for each copy or that FOLIO sets. They can never be part of a template (R4). */
export type ForbiddenKey =
  | "barcode" | "accessionNumber" | "itemIdentifier" | "formerIds" | "hrid"
  | "callNumber" | "enumeration" | "chronology" | "volume" | "yearCaption"
  | "displaySummary" | "numberOfMissingPieces" | "missingPieces" | "missingPiecesDate" | "damagedStatus" | "damagedStatusDate"
  | "status" | "boundWith" | "holdingsId";

/** Fails the typecheck if a forbidden key is ever added to TemplateFields (R4). */
export const NO_FORBIDDEN_KEYS: [Extract<TemplateKey, ForbiddenKey>] extends [never] ? true : never = true;

export interface ItemTemplate extends TemplateFields {
  id: string;
  name: string;
  desc: string;
}

/** A template being created or edited. id is null until first save. */
export interface TemplateDraft extends TemplateFields {
  id: string | null;
  name: string;
  desc: string;
  nameError: string;
}

/** Copy-specific values typed on the Add item form. Never pre-filled. */
export interface CopyFields {
  accessionNumber: string;
  itemIdentifier: string;
  formerIds: string;
  callNumber: string;
  enumeration: string;
  chronology: string;
  volume: string;
  yearCaption: string;
  displaySummary: string;
  numberOfMissingPieces: string;
  missingPieces: string;
  missingPiecesDate: string;
  damagedStatus: string;
  damagedStatusDate: string;
}

export interface Instance {
  id: string;
  hrid: string;
  title: string;
  publication: string;
  /** Stands in for the MARC record. Saving an item must never change it (R16). */
  marc: readonly string[];
}

export interface Holdings {
  id: string;
  instanceId: string;
  location: string;
  callNumber: string;
}

export interface SavedItem extends TemplateFields, CopyFields {
  hrid: string;
  holdingsId: string;
  barcode: string;
  status: "Available";
}

/**
 * Reference values that went away after a template was saved (R15). Real FOLIO has no "disabled" flag for
 * material or loan types, only deletion; locations have isActive. So: loanTypes and materialTypes are values
 * deleted in Settings, locations are locations marked inactive. (Field names kept from earlier versions.)
 */
export interface DisabledValues {
  loanTypes: string[];
  materialTypes: string[];
  locations: string[];
}

export interface AppData {
  version: 2;
  mode: AssignmentMode;
  templates: ItemTemplate[];
  /** Each persona's own default template id, "" for none (R5, R13). */
  defaults: Record<PersonaId, string>;
  /** True when this persona's default template was deleted (R15). */
  defaultGone: Record<PersonaId, boolean>;
  disabled: DisabledValues;
  instance: Instance;
  holdings: Holdings;
  items: SavedItem[];
  nextTemplate: number;
  nextItem: number;
}

export type FormErrorKey = "materialType" | "permLoan" | "barcode";

export interface AddForm {
  tplId: string;
  barcode: string;
  copy: CopyFields;
  values: TemplateFields;
  /** Fields currently showing a "From template" tag. */
  from: Partial<Record<TemplateKey, boolean>>;
  /** Fields the cataloger has changed by hand. */
  dirty: Partial<Record<TemplateKey, boolean>>;
  errors: Partial<Record<FormErrorKey, string>>;
  /** Why the form opened without a default template, or "". */
  notice: string;
  /** One line per template value left blank because it is disabled (R15). */
  warnings: string[];
  /** Set after Save & keep editing: later saves update this item instead of adding one. */
  savedHrid: string | null;
}

export type ApplyMode = "all" | "untouched";

export type Action =
  | "template.create" | "template.edit" | "template.duplicate" | "template.delete"
  | "template.setDefault" | "template.apply";
