/**
 * Single source for the Requirements coverage screen and docs/requirements-coverage.md.
 * `tests` holds exact unit test names (src/), `e2e` exact Playwright test names (e2e/);
 * requirements.test.ts checks that each one exists where it should.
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
  e2e: string[];
  /** What the prototype cannot show, when status is not Demonstrated or the claim is partial. */
  note?: string;
}

/** Demonstrated screen behaviours that must also have an end-to-end test. */
export const SCREEN_BEHAVIOURS: readonly string[] = ["R6", "R7", "R8", "R10", "R12", "R13", "R15", "R16"];

export const REQUIREMENTS: readonly Requirement[] = [
  {
    id: "R1", text: "Managers create, edit, duplicate and delete item templates in Settings › Inventory › Templates.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Settings › Item templates as Maria (walkthrough step 2)",
    tests: ["R1: duplicate copies a template under a new id and name", "R1: only managers may create, edit, duplicate and delete", "R1: deleting a non-default template keeps the default"],
    e2e: ["R1: e2e step 2, Maria creates Gorgas monograph with only five values", "R1: e2e the list opens a detail pane whose Actions menu edits, duplicates and deletes", "R1: e2e catalogers see templates read-only, with only Set as my default"],
  },
  {
    id: "R2", text: "A template has a name (required), an optional description, and any of the fields in the field table.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Template editor: all 14 field groups",
    tests: ["R2: a name is required, nothing else is", "R2: a template can hold all 14 field groups", "R2: every template field survives the trip to the FOLIO shape and back"],
    e2e: [],
  },
  {
    id: "R3", text: "Values from FOLIO's lists (material type, loan types, locations, statistical codes, note types) are picked from those lists, never typed.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Template editor and Add item: every list field is a menu",
    tests: ["R3: every list-backed field has a reference list", "R3: template values become FOLIO reference ids under FOLIO's Item property names"],
    e2e: [],
    note: "The lists are sample values, not your tenant's reference data.",
  },
  {
    id: "R4", text: "Copy-specific fields can never be saved in a template.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Editor banner; Add item shows copy fields blank",
    tests: ["R4: template keys and forbidden keys never overlap", "R4: stored templates lose any copy-specific key", "R4: applying a template never fills copy-specific fields", "R4: copy-specific values map to their own FOLIO fields and never into template fields", "R4: the Duplicate item strip list removes id, hrid, order, barcode and lastCheckIn", "R4: a stored template carrying a barcode still opens the form with an empty barcode"],
    e2e: ["R4: e2e copy-specific fields are on the form but never pre-filled"],
  },
  {
    id: "R5", text: "Each cataloger can have one default item template, applied when Add item opens (not needed under option 3).",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Actions › Set as my default, then Add item (step 3)",
    tests: ["R5: Add item applies the user's own default template", "R5: option 3 opens Add item with no default", "R5: each default is a user-scoped entry with the proposed scope and key, and reads back unchanged"],
    e2e: ["R5: e2e option 3 hides defaults and opens Add item on None"],
  },
  {
    id: "R6", text: "A Template menu on the Add item form lets the cataloger switch templates or choose None.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item › Template menu (step 4)",
    tests: ["R6: choosing None clears untouched template values"],
    e2e: ["R6: e2e the Template menu switches templates and None clears them"],
  },
  {
    id: "R7", text: "Fields filled from a template are marked, and every value stays editable.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item: \"From template\" tags (step 3)",
    tests: ["R7: filled fields are tagged, empty ones are not", "R7: editing a field removes its tag and marks it as a manual edit", "R7: applying a template alone never asks about unsaved changes", "R7: a changed value asks first"],
    e2e: ["R7: e2e step 3, Add item opens pre-filled with tags and an edited field loses its tag", "R7: e2e applying a template alone does not warn on Cancel; a change does"],
  },
  {
    id: "R8", text: "Switching template after changing a field asks first: Keep my values or Apply template.",
    priority: "Should", phase: 1, status: "Demonstrated", where: "Add item: edit a field, then switch template (step 4)",
    tests: ["R8: Keep my values leaves edited fields alone and fills the rest", "R8: Apply template replaces everything", "R8: the dialog names the fields that would be kept", "R8: only edited template fields count as the cataloger's own values", "R8: typed copy-specific values are carried over a template switch"],
    e2e: ["R8: e2e step 4, switching after an edit asks first; Keep keeps the edit, Apply replaces it", "R8: e2e switching with nothing changed asks nothing and leaves Cancel quiet"],
  },
  {
    id: "R9", text: "With no template, Add item works exactly as today.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item as Sam before setting a default (step 1)",
    tests: ["R9: works exactly as today when there is no template", "R9: with no template, Save stays disabled until a field changes, as in FOLIO today"],
    e2e: ["R9: e2e step 1, Sam's Add item opens blank in FOLIO's item form, with Save off until a change", "R9: e2e Collapse all and Expand all close and open every accordion"],
  },
  {
    id: "R10", text: "A pre-filled item can be saved without editing a template value.",
    priority: "Should", phase: 1, status: "Demonstrated", where: "Add item: Save & close right after opening (step 3)",
    tests: ["R10: a pre-filled form can be saved without editing anything", "R10: a form opened from a template can be saved without any change", "R10: Save is disabled while a save is running"],
    e2e: ["R10: e2e step 1, presenter mode shows the Today in FOLIO note", "R10: e2e step 3, a pre-filled item saves without editing and appears under its holdings", "R10: e2e an untouched pre-filled form can be saved straight away"],
  },
  {
    id: "R11", text: "The form's usual checks still apply: material type and permanent loan type are required; barcodes must be unique.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item: save with a duplicate barcode (step 5)",
    tests: ["R11: requires material type and permanent loan type", "R11: rejects a duplicate barcode but allows a blank one", "R11: a second save after Save & keep editing updates the same item", "R11: material type and permanent loan type are required, with FOLIO's message", "R11: a note row needs both its type and its text", "R11: a barcode is checked unless it is empty or unchanged from the opened item"],
    e2e: ["R11: e2e step 5, a duplicate barcode is refused with an announced error", "R11: e2e required fields are checked, with FOLIO's messages", "R11: e2e a note row needs both its type and its text", "R11: e2e Save & keep editing is marked proposed and keeps the saved item open"],
  },
  {
    id: "R12", text: "FOLIO's number generator buttons for barcode and accession number keep working on a pre-filled form.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Add item › Generate buttons (step 3)",
    tests: ["R12: generators fill copy fields without marking template fields as edited"],
    e2e: ["R12: e2e step 3, Generate fills barcode and accession number and keeps the tags"],
    note: "The generators are stand-ins; FOLIO's number generator settings are not used.",
  },
  {
    id: "R13", text: "One cataloger's templates or default never affect anyone else's form.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Switch persona between Sam and Alex (step 5)",
    tests: ["R13: setting one persona's default leaves the others alone", "R13: changing one user's entry leaves every other user's entry as it was", "R13: entries in another scope, with another key or for an unknown user are ignored"],
    e2e: ["R13: e2e step 5, Alex's default is unaffected by Sam's"],
  },
  {
    id: "R14", text: "Editing or deleting a template changes only new items, never saved ones.",
    priority: "Must", phase: 1, status: "Demonstrated", where: "Edit a template as Maria, then open the saved item (step 5)",
    tests: ["R14: editing a template does not change saved items", "R14: deleting a template does not change saved items"],
    e2e: ["R14: e2e step 5, editing the template does not change the saved item"],
  },
  {
    id: "R15", text: "If a template's value was later deleted or disabled, or a cataloger's default template was deleted, the form opens without it and says so.",
    priority: "Should", phase: 1, status: "Demonstrated", where: "Demo controls › delete the loan type \"Reading room\", mark \"Gorgas Library > Reference\" inactive (step 6)",
    tests: ["R15: opens blank and explains when the default template was deleted", "R15: a deleted loan type is left blank and named in a message", "R15: an inactive location is left blank and named in a message", "R15: deleted loan types and inactive locations are recognised by id"],
    e2e: ["R15: e2e step 6, a deleted loan type is left blank and named in a message", "R15: e2e step 6, an inactive location is left blank, named, and asks before it is picked again", "R15: e2e step 6, a deleted default opens the form without it and says so"],
  },
  {
    id: "R16", text: "Saved items are ordinary FOLIO items linked to their holdings and instance; the instance and its MARC record are untouched.",
    priority: "Must", phase: 1, status: "Represented only", where: "Saved item screen",
    tests: ["R16: saving an item leaves the instance and MARC record unchanged", "R16: a saved item is linked to its holdings"],
    e2e: ["R16: e2e the saved item screen shows its holdings and an unchanged instance"],
    note: "Items are saved in the browser, not in FOLIO. The link to holdings and the unchanged instance are checked against the sample data only.",
  },
  {
    id: "R17", text: "Works by keyboard and screen reader, follows FOLIO's UI guidelines, and is tested on our own FOLIO release.",
    priority: "Must", phase: 1, status: "Cannot be shown in a prototype", where: "Whole demo by keyboard (step 7); docs/accessibility.md",
    tests: [],
    e2e: ["R17: e2e step 7, one Add item pass by keyboard only", "R17: e2e the Actions menu works with arrow keys and Escape", "R17: e2e the skip link moves focus to the main content", "R17: e2e after deleting a template, focus moves to the main content", "R17: e2e at 700 px nothing scrolls sideways and tagged fields line up with untagged ones", "R17: e2e the switch template dialog is a labelled modal with aria-modal set", "R17: e2e the unsaved changes dialog is a labelled modal with aria-modal set", "R17: e2e the inactive location dialog is a labelled modal with aria-modal set", "R17: e2e the delete template dialog is a labelled modal with aria-modal set"],
    note: "Checked: axe scans (WCAG 2.1 A/AA and best practice) of 20 screens (light mode only: Stripes has no dark mode, so the prototype has none) with no serious or critical violations, aria-modal checked on every dialog, and a scripted keyboard-only pass of the demo (Playwright), recorded in docs/accessibility.md. Still needed: a pass by a person using a screen reader, a review against FOLIO's UI guidelines, and testing on the library's own FOLIO release.",
  },
  {
    id: "R18", text: "Managers assign templates to specific users.",
    priority: "Could", phase: 2, status: "Phase 2, not built", where: "Settings: disabled \"Assign to users\" entry", tests: [],
    e2e: ["R18: e2e step 8, coverage, limits and decisions screens are present, and the banner is on every screen"],
  },
  {
    id: "R19", text: "Holdings templates on Add holdings, with the same rules.",
    priority: "Should", phase: 2, status: "Phase 2, not built", where: "Settings: disabled \"Holdings templates\" entry", tests: [],
    e2e: ["R19: e2e Phase 2 entries are shown disabled in Settings"],
  },
];

export function requirementsMarkdown(reqs: readonly Requirement[] = REQUIREMENTS): string {
  const cell = (s: string) => s.replace(/\|/g, "\\|");
  const rows = reqs.map((r) =>
    `| ${r.id} | ${cell(r.text)} | ${r.priority} | ${r.phase} | ${r.status} | ${cell(r.where)} | ${r.tests.map(cell).join("<br>") || "none"} | ${r.e2e.map(cell).join("<br>") || "none"} | ${cell(r.note ?? "")} |`);
  return [
    "# Requirements coverage",
    "",
    "Generated from `src/domain/requirements.ts` by `npm run coverage-doc`. Do not edit by hand.",
    "",
    "Demonstrated means the behaviour can be seen in the prototype and at least one passing automated test checks it. Unit tests run with `npm test`, end-to-end tests with `npm run e2e`.",
    "",
    "| ID | Requirement | Priority | Phase | Status | Where to see it | Unit tests | End-to-end tests | Note |",
    "|---|---|---|---|---|---|---|---|---|",
    ...rows,
    "",
  ].join("\n");
}
