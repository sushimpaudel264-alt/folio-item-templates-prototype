/** Text for the Decisions needed, Scope and "What this prototype does not prove" screens. */

export interface Decision { question: string; options: string; recommendation: string; who: string }

export const DECISIONS: readonly Decision[] = [
  {
    question: "How do templates reach catalogers?",
    options: "Option 1: shared list, each cataloger picks a personal default. Option 2: managers assign templates to users. Option 3: a named template per cataloger, picked from the Template menu, no default.",
    recommendation: "Choose option 1. It needs no assignment screens, and option 3 can be shown with the same build (Demo controls).",
    who: "Library leadership with the cataloging managers",
  },
  {
    question: "Which integration route?",
    options: "Extend ui-inventory's Add item form, build a Stripes plugin, or build a companion app.",
    recommendation: "Ask EBSCO and FOLIO's Inventory team which route they would accept before any code is written.",
    who: "Project sponsor with EBSCO and the Inventory product owner",
  },
  {
    question: "Where will the team test?",
    options: "A non-production FOLIO tenant on the library's release, or a community reference environment.",
    recommendation: "Provide a test tenant and the exact FOLIO release and platform (Eureka or other) before Phase 1 starts.",
    who: "Library systems with the FOLIO host",
  },
  {
    question: "Which permission names?",
    options: "The proposed names on Settings › Item templates, or names the platform already defines.",
    recommendation: "Confirm the Eureka capability names with the host before building, so roles can be set up on the test tenant.",
    who: "Library systems with the FOLIO host",
  },
  {
    question: "Which item fields does our configuration require?",
    options: "Check-in/check-out notes and item notes may be required in some configurations.",
    recommendation: "Check the library's configuration before the template field list is finalised.",
    who: "Cataloging managers",
  },
  {
    question: "Is the Phase 1 scope approved?",
    options: "Item templates only (R1 to R17), or items and holdings together.",
    recommendation: "Approve items only. Holdings templates (R19) and assignment to users (R18) wait for Phase 2.",
    who: "Library leadership and the faculty sponsor",
  },
  {
    question: "When is the go/no-go checkpoint?",
    options: "After the proof of concept runs on the test tenant, or at a fixed date.",
    recommendation: "Review the proof of concept against R1 to R17 on the test tenant, then decide on Phase 2.",
    who: "Library leadership and the faculty sponsor",
  },
];

export const IN_SCOPE: readonly string[] = [
  "Item templates in Settings › Inventory › Templates: create, edit, duplicate, delete (managers).",
  "Fourteen field groups a template can fill; copy-specific fields can never be saved.",
  "A personal default template per cataloger, applied when Add item opens.",
  "A Template menu on Add item to switch templates or choose None, with a confirm step when values were changed.",
  "\"From template\" tags; every value stays editable; the form's usual checks still apply.",
  "Saved items are ordinary items; the instance, holdings link and MARC record are not changed.",
  "Keyboard and screen reader support, tested on the library's own FOLIO release.",
];

export const OUT_OF_SCOPE: readonly string[] = [
  "MARC parsing, or call numbers taken from MARC records.",
  "OCLC, Z39.50 and import profile menus.",
  "Changes to Data Import.",
  "Circulation service points (not the same as item locations).",
  "Guessing values from the title or resource type.",
  "Instance templates.",
  "Template approvals or version history.",
];

export const PHASE_2: readonly string[] = [
  "Holdings templates on Add holdings, with the same rules (R19).",
  "Managers assign templates to specific users (R18).",
];

export const LIMITS: readonly string[] = [
  "It does not run inside FOLIO. It is a separate web page with sample data.",
  "Its screens use FOLIO's Stripes component library (@folio/stripes-components 13.1.2), but not the Stripes platform (stripes-core): there is no FOLIO login, back end, permission check or Okapi connection.",
  "It does not run ui-inventory's code. The Add item form is rebuilt to match ui-inventory 14.1.0's item form (react-final-form, the same field names, element ids, accordions and translation keys), but it is a copy of the pattern, not the real form, and some details differ (listed in docs/folio-code-notes.md).",
  "Some FOLIO parts are stand-ins written for this prototype: the location picker (FOLIO's LocationSelection and LocationLookup), the number generator button (@folio/service-interaction), the form wrapper with its unsaved-changes check (stripes-final-form) and the settings page layout (EntryManager). Bound-with titles cannot be added: that needs FOLIO's instance search.",
  "How the Template menu would hook into ui-inventory's CreateItem and ItemForm, and how a form opened from a template gets past FOLIO's rule that Save stays off until a change, are this prototype's own answers. FOLIO's Inventory team has not reviewed them.",
  "Adding a Template menu to the real Add item form is not confirmed to be possible.",
  "Storing templates and per-user defaults in mod-settings is untested. Per-user settings would be a new pattern for ui-inventory, which keeps none today.",
  "The permission names are proposed. They have not been checked against any FOLIO release.",
  "No FOLIO release or platform (Eureka or other) has been tested.",
  "Check-in/check-out notes and item notes may be required in the library's configuration. That would change the template field list.",
  "R17's \"tested on our own FOLIO release\" is not met.",
  "Reference lists, number generators and saved items are stand-ins kept in this browser, not the tenant's data.",
  "Save & keep editing on a new item is a proposed change: FOLIO shows that button only when editing an existing item.",
];
