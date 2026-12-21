export type TemplateKey =
  | "materialType"
  | "copyNumber"
  | "pieces"
  | "permLoan"
  | "tempLoan"
  | "noteType"
  | "noteText";

export type TemplateValues = Record<TemplateKey, string>;

export interface ItemTemplate extends TemplateValues {
  id: string;
  name: string;
  desc: string;
}

/** A template being created or edited. id is null until first save. */
export interface TemplateDraft extends TemplateValues {
  id: string | null;
  name: string;
  desc: string;
  nameError: string;
}

export interface SavedItem {
  hrid: string;
  barcode: string;
  copyNumber: string;
  materialType: string;
  permLoan: string;
  status: "Available";
}

export interface AppData {
  templates: ItemTemplate[];
  defaultId: string;
  items: SavedItem[];
  nextTemplate: number;
  nextItem: number;
}

export type FormErrorKey = "materialType" | "permLoan" | "barcode";

export interface AddForm {
  tplId: string;
  barcode: string;
  values: TemplateValues;
  /** Fields currently showing a "From template" tag. */
  from: Partial<Record<TemplateKey, boolean>>;
  /** Fields the cataloger has changed by hand. */
  dirty: Partial<Record<TemplateKey, boolean>>;
  errors: Partial<Record<FormErrorKey, string>>;
  notice: string;
}

export type View = "settings" | "edit" | "instance" | "add";

export type ApplyMode = "all" | "untouched";
