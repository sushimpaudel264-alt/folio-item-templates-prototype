import { TEMPLATE_KEYS, emptyCopyFields, emptyTemplateFields, seedData } from "./data";
import type { AppData, CopyFields, ItemTemplate, PersonaId, SavedItem, TemplateFields } from "./types";

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null && !Array.isArray(x);
const str = (x: unknown): string => (typeof x === "string" ? x : "");
const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : []);
const objects = (x: unknown): Obj[] => (Array.isArray(x) ? x.filter(isObj) : []);

function sanitizeItem(x: Obj): SavedItem | null {
  if (typeof x.hrid !== "string") return null;
  const fields = sanitizeTemplate({ ...x, id: "", name: "" });
  if (!fields) return null;
  const { id: _id, name: _name, desc: _desc, ...values } = fields;
  const copy: CopyFields = emptyCopyFields();
  for (const k of Object.keys(copy) as (keyof CopyFields)[]) copy[k] = str(x[k]);
  return { ...values, ...copy, hrid: x.hrid, holdingsId: str(x.holdingsId), barcode: str(x.barcode), status: "Available" };
}

/** Rebuilds a template from untrusted storage, keeping only template keys (R4). */
export function sanitizeTemplate(x: unknown): ItemTemplate | null {
  if (!isObj(x) || typeof x.id !== "string" || typeof x.name !== "string") return null;
  const f: TemplateFields = emptyTemplateFields();
  for (const key of TEMPLATE_KEYS) {
    const v = x[key];
    switch (key) {
      case "statCodes": case "adminNotes": f[key] = strings(v); break;
      case "itemNotes": f[key] = objects(v).map((n) => ({ type: str(n.type), text: str(n.text), staffOnly: n.staffOnly === true })); break;
      case "circNotes": f[key] = objects(v).map((n) => ({
        type: n.type === "Check out" ? "Check out" : "Check in", text: str(n.text), staffOnly: n.staffOnly === true,
      })); break;
      case "electronicAccess": f[key] = objects(v).map((e) => ({
        relationship: str(e.relationship), uri: str(e.uri), linkText: str(e.linkText),
        materialsSpecification: str(e.materialsSpecification), publicNote: str(e.publicNote),
      })); break;
      case "suppress": f[key] = v === true; break;
      default: f[key] = str(v);
    }
  }
  return { id: x.id, name: x.name, desc: str(x.desc), ...f };
}

function perPersona<T>(x: unknown, pick: (v: unknown) => T): Record<PersonaId, T> {
  const o = isObj(x) ? x : {};
  return { maria: pick(o.maria), sam: pick(o.sam), alex: pick(o.alex) };
}

/** Accepts stored demo state only if it has the current shape; otherwise returns null and the seed is used. */
export function sanitizeData(x: unknown): AppData | null {
  if (!isObj(x) || x.version !== 2 || !Array.isArray(x.templates) || !Array.isArray(x.items)) return null;
  const seed = seedData();
  const templates = x.templates.map(sanitizeTemplate).filter((t): t is ItemTemplate => t !== null);
  const disabled = isObj(x.disabled) ? x.disabled : {};
  return {
    ...seed,
    mode: x.mode === "option3" ? "option3" : "option1",
    templates,
    defaults: perPersona(x.defaults, str),
    defaultGone: perPersona(x.defaultGone, (v) => v === true),
    disabled: { loanTypes: strings(disabled.loanTypes), materialTypes: strings(disabled.materialTypes), locations: strings(disabled.locations) },
    items: objects(x.items).map(sanitizeItem).filter((i): i is SavedItem => i !== null),
    nextTemplate: typeof x.nextTemplate === "number" ? x.nextTemplate : seed.nextTemplate,
    nextItem: typeof x.nextItem === "number" ? x.nextItem : seed.nextItem,
  };
}
