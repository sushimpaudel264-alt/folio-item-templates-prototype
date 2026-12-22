import type {
  AppData, CopyFields, ForbiddenKey, Holdings, Instance, ItemTemplate, Persona, PersonaId, TemplateFields, TemplateKey,
} from "./types";

/** Fictional personas. Not real staff. */
export const PERSONAS: readonly Persona[] = [
  { id: "maria", name: "Maria", role: "manager", roleLabel: "cataloging manager" },
  { id: "sam", name: "Sam", role: "cataloger", roleLabel: "cataloger" },
  { id: "alex", name: "Alex", role: "cataloger", roleLabel: "cataloger" },
];
export const PERSONA_IDS: readonly PersonaId[] = ["maria", "sam", "alex"];

export const MATERIAL_TYPES = [
  "book", "dvd", "electronic resource", "map", "microform", "periodical",
  "score", "sound recording", "text", "unspecified", "video recording",
] as const;
export const LOAN_TYPES = ["Can circulate", "Course reserves", "Non-circulating", "Reading room", "Selected", "Short term (3 days)"] as const;
export const LOCATIONS = [
  "Gorgas Library > Stacks", "Gorgas Library > Reference", "Gorgas Library > Media",
  "Gorgas Library > Reserves", "Gorgas Library > Special collections", "Annex > Storage",
] as const;
export const STAT_CODES = [
  "books - Book, print", "ebooks - Book, electronic", "dvd - DVD", "music - Music score",
  "gift - Gift", "pur - Purchased", "rmusic - Recorded music",
] as const;
export const ITEM_NOTE_TYPES = ["Action note", "Binding", "Copy note", "Electronic bookplate", "Note", "Provenance", "Reproduction"] as const;
export const CIRC_NOTE_TYPES = ["Check in", "Check out"] as const;
export const CALL_NUMBER_TYPES = [
  "Library of Congress classification", "Dewey Decimal classification", "National Library of Medicine classification",
  "Superintendent of Documents classification", "Shelving control number", "Other scheme",
] as const;
export const EA_RELATIONSHIPS = ["Resource", "Version of resource", "Related resource", "No display", "No information provided"] as const;
export const DAMAGED_STATUSES = ["Damaged", "Not damaged"] as const;

/** Fields whose values come from a reference list and are picked, never typed (R3). */
export const LIST_FIELDS: Partial<Record<TemplateKey, readonly string[]>> = {
  materialType: MATERIAL_TYPES, permLoan: LOAN_TYPES, tempLoan: LOAN_TYPES,
  callNumberType: CALL_NUMBER_TYPES, statCodes: STAT_CODES, itemNotes: ITEM_NOTE_TYPES,
  circNotes: CIRC_NOTE_TYPES, permLocation: LOCATIONS, tempLocation: LOCATIONS, electronicAccess: EA_RELATIONSHIPS,
};

/** Order matters: it is the order fields are applied and listed. */
export const TEMPLATE_KEYS: readonly TemplateKey[] = [
  "materialType", "permLoan", "copyNumber", "pieces", "piecesDesc", "tempLoan",
  "callNumberType", "callNumberPrefix", "callNumberSuffix", "statCodes", "adminNotes",
  "itemNotes", "circNotes", "suppress", "permLocation", "tempLocation", "electronicAccess",
];

/** The proposal's 14 field groups, numbered as in its field table (R2). */
export const FIELD_GROUPS: readonly (readonly TemplateKey[])[] = [
  ["materialType"], ["permLoan"], ["copyNumber"], ["pieces"], ["piecesDesc"], ["tempLoan"],
  ["callNumberType", "callNumberPrefix", "callNumberSuffix"], ["statCodes"], ["adminNotes"], ["itemNotes"],
  ["circNotes"], ["suppress"], ["permLocation", "tempLocation"], ["electronicAccess"],
];

export const FORBIDDEN_KEYS: readonly ForbiddenKey[] = [
  "barcode", "accessionNumber", "itemIdentifier", "formerIds", "hrid", "callNumber", "enumeration",
  "chronology", "volume", "yearCaption", "displaySummary", "numberOfMissingPieces", "missingPieces", "missingPiecesDate",
  "damagedStatus", "damagedStatusDate", "status", "boundWith", "holdingsId",
];

export const FIELD_LABELS: Record<TemplateKey, string> = {
  materialType: "Material type", permLoan: "Permanent loan type", copyNumber: "Copy number",
  pieces: "Number of pieces", piecesDesc: "Description of pieces", tempLoan: "Temporary loan type",
  callNumberType: "Call number type", callNumberPrefix: "Call number prefix", callNumberSuffix: "Call number suffix",
  statCodes: "Statistical codes", adminNotes: "Administrative notes", itemNotes: "Item notes",
  circNotes: "Check in / check out notes", suppress: "Suppress from discovery",
  permLocation: "Permanent location", tempLocation: "Temporary location", electronicAccess: "Electronic access",
};

export const COPY_LABELS: Record<keyof CopyFields, string> = {
  accessionNumber: "Accession number", itemIdentifier: "Item identifier", formerIds: "Former identifiers",
  callNumber: "Call number", enumeration: "Enumeration", chronology: "Chronology", volume: "Volume",
  yearCaption: "Year, caption", displaySummary: "Display summary", numberOfMissingPieces: "Number of missing pieces",
  missingPieces: "Missing pieces", missingPiecesDate: "Date of missing pieces", damagedStatus: "Item damaged status",
  damagedStatusDate: "Date of item damaged status",
};

/** Proposed permission names. Not verified against any FOLIO release. */
export const PERMISSIONS = [
  { who: "Cataloging managers", can: "Create, edit, duplicate and delete item templates", name: "Settings (Inventory): Manage item templates" },
  { who: "Catalogers", can: "See templates and apply them when adding items", name: "Inventory: Apply item templates" },
  { who: "Every cataloger", can: "Choose their own default template", name: "No extra permission (own preference)" },
] as const;

export const emptyTemplateFields = (): TemplateFields => ({
  materialType: "", permLoan: "", copyNumber: "", pieces: "", piecesDesc: "", tempLoan: "",
  callNumberType: "", callNumberPrefix: "", callNumberSuffix: "", statCodes: [], adminNotes: [],
  itemNotes: [], circNotes: [], suppress: false, permLocation: "", tempLocation: "", electronicAccess: [],
});

export const emptyCopyFields = (): CopyFields => ({
  accessionNumber: "", itemIdentifier: "", formerIds: "", callNumber: "", enumeration: "", chronology: "",
  volume: "", yearCaption: "", displaySummary: "", numberOfMissingPieces: "", missingPieces: "", missingPiecesDate: "",
  damagedStatus: "", damagedStatusDate: "",
});

const tpl = (id: string, name: string, desc: string, fields: Partial<TemplateFields>): ItemTemplate =>
  ({ id, name, desc, ...emptyTemplateFields(), ...fields });

/** The template the demo creates in step 2. Also used by tests and the walkthrough's catch-up jump. */
export const MONOGRAPH = (id: string): ItemTemplate =>
  tpl(id, "Gorgas monograph", "Standard new book, Gorgas Library",
    { materialType: "book", copyNumber: "1", pieces: "1", permLoan: "Can circulate" });

export const SAMPLE_INSTANCE: Instance = {
  id: "inst-1", hrid: "in00000000101", title: "The sound and the fury",
  publication: "Random House, 1929",
  marc: [
    "245 14 $a The sound and the fury / $c William Faulkner.",
    "264  1 $a New York : $b Random House, $c 1929.",
  ],
};
export const SAMPLE_HOLDINGS: Holdings = {
  id: "hold-1", instanceId: "inst-1", location: "Gorgas Library", callNumber: "PS3511.A86 S6 1929",
};

/** Starting state: no "Gorgas monograph" yet (the demo creates it); Sam has no default. */
export function seedData(): AppData {
  return {
    version: 2,
    mode: "option1",
    templates: [
      tpl("t2", "Gorgas DVD", "Video discs", {
        materialType: "dvd", copyNumber: "1", pieces: "1", permLoan: "Can circulate",
        statCodes: ["dvd - DVD"], itemNotes: [{ type: "Note", text: "Check disc and case on return", staffOnly: false }],
        circNotes: [{ type: "Check in", text: "Check disc and case", staffOnly: true }],
      }),
      tpl("t3", "Reference book", "In-library use only", {
        materialType: "book", copyNumber: "1", pieces: "1", permLoan: "Reading room",
        permLocation: "Gorgas Library > Reference",
      }),
      tpl("t4", "Print monographs (Sam)", "Sam's named template", {
        materialType: "book", copyNumber: "1", pieces: "1", permLoan: "Can circulate", statCodes: ["books - Book, print"],
      }),
      tpl("t5", "Video and audio (Alex)", "Alex's named template", {
        materialType: "video recording", copyNumber: "1", pieces: "1", permLoan: "Short term (3 days)",
      }),
    ],
    defaults: { maria: "", sam: "", alex: "t2" },
    defaultGone: { maria: false, sam: false, alex: false },
    disabled: { loanTypes: [], materialTypes: [], locations: [] },
    instance: SAMPLE_INSTANCE,
    holdings: SAMPLE_HOLDINGS,
    items: [{
      ...emptyTemplateFields(), ...emptyCopyFields(),
      hrid: "it00000012345", holdingsId: "hold-1", barcode: "31234005678900",
      materialType: "book", copyNumber: "1", pieces: "1", permLoan: "Can circulate", status: "Available",
    }],
    nextTemplate: 6,
    nextItem: 12346,
  };
}

/** Seed plus the step 2 template as t1, which Sam uses as default. */
export function seedWithMonograph(): AppData {
  const d = seedData();
  return { ...d, templates: [MONOGRAPH("t1"), ...d.templates], defaults: { ...d.defaults, sam: "t1" } };
}
