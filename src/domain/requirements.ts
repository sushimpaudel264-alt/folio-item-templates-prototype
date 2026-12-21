/**
 * Single source for the Requirements coverage screen and docs/requirements-coverage.md.
 * `tests` holds exact test names; requirements.test.ts checks that each one exists.
 * This file has no runtime imports so scripts/gen-coverage.mjs can load it with plain Node.
 */

export type CoverageStatus = "Demonstrated" | "Represented only" | "Phase 2, not built" | "Cannot be shown in a prototype";

export interface Requirement {
  id: string;
  text: string;
  priority: "Must" | "Should" | "Could";
  phase: 1 | 2;
  status: CoverageStatus;
  where: string;
  tests: string[];
  /** What the prototype cannot show, when status is not Demonstrated or the claim is partial. */
  note?: string;
}

export const REQUIREMENTS: readonly Requirement[] = [
  {
    id: "R1", text: "Managers create, edit, duplicate and delete item templates in Settings › Inventory › Templates.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Settings › Item templates as Maria (walkthrough step 2)",
    tests: ["R1: duplicate copies a template under a new id and name", "R1: only managers may create, edit, duplicate and delete", "R1: deleting a non-default template keeps the default"],
  },
  {
    id: "R2", text: "A template has a name (required), an optional description, and any of the fields in the field table.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Template editor: all 14 field groups",
    tests: ["R2: a name is required, nothing else is", "R2: a template can hold all 14 field groups"],
  },
  {
    id: "R3", text: "Values from FOLIO's lists (material type, loan types, locations, statistical codes, note types) are picked from those lists, never typed.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Template editor and Add item: every list field is a menu",
    tests: ["R3: every list-backed field has a reference list"],
    note: "The lists are sample values, not your tenant's reference data.",
  },
  {
    id: "R4", text: "Copy-specific fields can never be saved in a template.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Editor banner; Add item shows copy fields blank",
    tests: ["R4: template keys and forbidden keys never overlap", "R4: stored templates lose any copy-specific key", "R4: applying a template never fills copy-specific fields"],
  },
  {
    id: "R5", text: "Each cataloger can have one default item template, applied when Add item opens (not needed under option 3).",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Actions › Set as my default, then Add item (step 3)",
    tests: ["R5: Add item applies the user's own default template", "R5: option 3 opens Add item with no default"],
  },
  {
    id: "R6", text: "A Template menu on the Add item form lets the cataloger switch templates or choose None.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item › Template menu (step 4)",
    tests: ["R6: choosing None clears untouched template values"],
  },
  {
    id: "R7", text: "Fields filled from a template are marked, and every value stays editable.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item: \"From template\" tags (step 3)",
    tests: ["R7: filled fields are tagged, empty ones are not", "R7: editing a field removes its tag and marks it as a manual edit"],
  },
  {
    id: "R8", text: "Switching template after changing a field asks first: Keep my values or Apply template.",
    priority: "Should", phase: 1, status: "Demonstrated", where: "Add item: edit a field, then switch template (step 4)",
    tests: ["R8: Keep my values leaves edited fields alone and fills the rest", "R8: Apply template replaces everything", "R8: the dialog names the fields that would be kept"],
  },
  {
    id: "R9", text: "With no template, Add item works exactly as today.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item as Sam before setting a default (step 1)",
    tests: ["R9: works exactly as today when there is no template"],
  },
  {
    id: "R10", text: "A pre-filled item can be saved without editing a template value.",
    priority: "Should", phase: 1, status: "Demonstrated", where: "Add item: Save & close right after opening (step 3)",
    tests: ["R10: a pre-filled form can be saved without editing anything"],
  },
  {
    id: "R11", text: "The form's usual checks still apply: material type and permanent loan type are required; barcodes must be unique.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item: save with a duplicate barcode (step 5)",
    tests: ["R11: requires material type and permanent loan type", "R11: rejects a duplicate barcode but allows a blank one", "R11: a second save after Save & keep editing updates the same item"],
  },
  {
    id: "R12", text: "FOLIO's number generator buttons for barcode and accession number keep working on a pre-filled form.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item › Generate buttons (step 3)",
    tests: ["R12: generators fill copy fields without marking template fields as edited"],
    note: "The generators are stand-ins; FOLIO's number generator settings are not used.",
  },
  {
    id: "R13", text: "One cataloger's templates or default never affect anyone else's form.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Switch persona between Sam and Alex (step 5)",
    tests: ["R13: setting one persona's default leaves the others alone"],
  },
  {
    id: "R14", text: "Editing or deleting a template changes only new items, never saved ones.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Edit a template as Maria, then open the saved item (step 5)",
    tests: ["R14: editing a template does not change saved items", "R14: deleting a template does not change saved items"],
  },
  {
    id: "R15", text: "If a template's value was later deleted or disabled, or a cataloger's default template was deleted, the form opens without it and says so.",
    priority: "Should", phase: 1, status: "Demonstrated", where: "Demo controls › disable \"Reading room\" (step 6)",
    tests: ["R15: opens blank and explains when the default template was deleted", "R15: a disabled value is left blank and named in a message"],
  },
  {
    id: "R16", text: "Saved items are ordinary FOLIO items linked to their holdings and instance; the instance and its MARC record are untouched.",
    priority: "Must", phase: 1, status: "Represented only", where: "Saved item screen",
    tests: ["R16: saving an item leaves the instance and MARC record unchanged", "R16: a saved item is linked to its holdings"],
    note: "Items are saved in the browser, not in FOLIO. The link to holdings and the unchanged instance are checked against the sample data only.",
  },
  {
    id: "R17", text: "Works by keyboard and screen reader, follows FOLIO's UI guidelines, and is tested on our own FOLIO release.",
    priority: "Must", phase: 1, status: "Cannot be shown in a prototype", where: "Whole demo by keyboard (step 7); docs/accessibility.md",
    tests: [],
    note: "Keyboard use and automated accessibility checks are covered in the prototype. Testing on our own FOLIO release cannot be done without a FOLIO tenant.",
  },
  {
    id: "R18", text: "Managers assign templates to specific users.",
    priority: "Could", phase: 2, status: "Phase 2, not built", where: "Settings: disabled \"Assign to users\" entry", tests: [],
  },
  {
    id: "R19", text: "Holdings templates on Add holdings, with the same rules.",
    priority: "Should", phase: 2, status: "Phase 2, not built", where: "Settings: disabled \"Holdings templates\" entry", tests: [],
  },
];

export function requirementsMarkdown(reqs: readonly Requirement[] = REQUIREMENTS): string {
  const cell = (s: string) => s.replace(/\|/g, "\\|");
  const rows = reqs.map((r) =>
    `| ${r.id} | ${cell(r.text)} | ${r.priority} | ${r.phase} | ${r.status} | ${cell(r.where)} | ${r.tests.map(cell).join("<br>") || "none"} | ${cell(r.note ?? "")} |`);
  return [
    "# Requirements coverage",
    "",
    "Generated from `src/domain/requirements.ts` by `npm run coverage-doc`. Do not edit by hand.",
    "",
    "| ID | Requirement | Priority | Phase | Status | Where to see it | Tests | Note |",
    "|---|---|---|---|---|---|---|---|",
    ...rows,
    "",
  ].join("\n");
}
