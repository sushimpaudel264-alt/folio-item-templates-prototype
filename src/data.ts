import type { AppData, TemplateKey } from "./types";

export const MATERIAL_TYPES = ["book", "dvd", "sound recording", "video recording", "periodical"] as const;
export const LOAN_TYPES = ["Can circulate", "Course reserves", "Reading room", "Selected"] as const;
export const NOTE_TYPES = ["Binding", "Condition", "Provenance", "Note"] as const;

export const TEMPLATE_KEYS: readonly TemplateKey[] = [
  "materialType",
  "copyNumber",
  "pieces",
  "permLoan",
  "tempLoan",
  "noteType",
  "noteText",
];

export function seedData(): AppData {
  return {
    templates: [
      {
        id: "t1", name: "Gorgas monograph", desc: "Standard new book, Gorgas Library",
        materialType: "book", copyNumber: "1", pieces: "1", permLoan: "Can circulate",
        tempLoan: "", noteType: "", noteText: "",
      },
      {
        id: "t2", name: "Gorgas DVD", desc: "Video discs",
        materialType: "dvd", copyNumber: "1", pieces: "1", permLoan: "Can circulate",
        tempLoan: "", noteType: "Note", noteText: "Check disc and case on return",
      },
      {
        id: "t3", name: "Reference book", desc: "In-library use only",
        materialType: "book", copyNumber: "1", pieces: "1", permLoan: "Reading room",
        tempLoan: "", noteType: "", noteText: "",
      },
    ],
    defaultId: "t1",
    items: [
      {
        hrid: "it00000012345", barcode: "31234005678900", copyNumber: "1",
        materialType: "book", permLoan: "Can circulate", status: "Available",
      },
    ],
    nextTemplate: 4,
    nextItem: 12346,
  };
}
