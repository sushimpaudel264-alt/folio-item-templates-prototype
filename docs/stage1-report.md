# Stage 1 report: Add item spike on FOLIO's real patterns

Branch `stage1-add-item-spike`, created from `stripes-ui` (`594ae77`). `main` and production were not touched.

## Summary

Add item and the template editor are now react-final-form forms built the way ui-inventory 14.1.0 builds its item form:

- the same field names, `additem_*` element ids, accordion ids and translation keys;
- all nine accordions, including Bound-with (a stub);
- Expand all / Collapse all, repeatable rows and a filterable statistical codes list;
- FOLIO's footer, plus Save & keep editing marked "Proposed".

Settings › Item templates now has a list, a detail pane with an Actions menu, and a full-screen editor, as `TargetProfiles.js` has.

On template handling, a form opened from a template:
- can be saved straight away;
- does not warn on Cancel until something changes;
- never receives a barcode or another copy-specific value;
- asks before a template switch replaces typed values.

The R15 demo now uses a deleted loan type and an inactive location. Every dialog has `aria-modal="true"`, and the tests check it. Dark mode is gone.

All checks pass:
- typecheck and lint: clean;
- unit tests: 53;
- end-to-end tests: 57, including 20 axe scans;
- build and the `file://` check: pass.

A protected Vercel preview is up. Production was not redeployed.

### Commits (oldest first)

| Commit | What |
|---|---|
| `b18efff` | Upgrade to stripes-components 13.1.2 and react-intl 7; add react-final-form |
| `53c75ad` | Rebuild Add item and the template editor on react-final-form in FOLIO's item shape |
| `8457205` | Rewrite the end-to-end tests for FOLIO's item form; test Save state, the Cancel warning, switching, R15 and aria-modal |
| `0ea7d53` | Add ESLint (typescript-eslint type-checked, react-hooks) and a `lint` script; fix its findings |
| `7e8ed10` | Docs: aria-modal fixed and checked, dark mode dropped, Stage 1 mismatches, third-party notices |
| `283cd23` | Settings list: readable selected row; columns fit beside the detail pane |
| `d5256ab` | Refresh screenshots for the Stage 1 form and settings |
| `10c2665` | Per-user defaults stored as mod-settings-style user entries; tests; this report |
| *(next commit)* | Report: final hashes and preview URL |

Branches:
- `pre-stripes` at `8705336`: the version before Stripes.
- `stage1-add-item-spike`: this work.

Both exist **locally only** (see D1).

## Decision log

| # | Decision | Why |
|---|---|---|
| D1 | **Branches not pushed.** The repository has no git remote, and the GitHub CLI is not installed. `pre-stripes` and `stage1-add-item-spike` exist locally. | Creating a remote would publish the code to a place nobody chose. To push later: `git remote add origin <url>`, then `git push -u origin pre-stripes stage1-add-item-spike`. |
| D2 | **stripes-components 13.1.2** (the latest 13.1.x on FOLIO's registry) with **react-intl 7.1.14** (its peer range is ^7.1.5). | Nothing broke: 36 unit and 43 end-to-end tests passed before any other change. |
| D3 | **`logic.ts` stays the engine.** Form values live in react-final-form in FOLIO's Item shape. The pure adapter `src/domain/folio.ts` maps between the template model and FOLIO's property names and reference ids. | `logic.ts` and its tests stay the contract a real module could reuse. The form looks like FOLIO's. |
| D4 | **R15 reframed without renaming stored data.** `DisabledValues.loanTypes` and `.materialTypes` now mean "deleted in Settings", and `.locations` means "inactive". | Avoids churn in saved state and tests. Deleted values disappear from the lists. An inactive location can still be picked with FOLIO's confirmation. A template's inactive location is left blank with a message, as R15 asks ("opens without it and says so"). |
| D5 | **Templates still store names.** The form uses ids from made-up reference tables (`mt-book`, `lt-can-circulate`). | Storing ids in templates belongs with a real storage layer (Stage 2). |
| D6 | **Template values become the form's initial values.** Applying a template keeps the form pristine, so Cancel does not warn and the per-field state drives the "From template" tags. | See "Save rule trade-off" below. |
| D7 | **Save rule: `submitting \|\| (pristine && !prefilled)`.** Prefilled means opened from a template and not yet saved. With no template, Save stays off until a change, as in FOLIO today (R9). | R10 without a false unsaved-changes warning. |
| D8 | **Switching template warns first.** A switch after any change to a template field opens "Switch template?" with **Keep my values** or **Apply template**. Copy-specific values (barcode and so on) are carried over either way. A switch with nothing changed asks nothing. | The brief allowed warning first or keeping the values; this does both (R8). Implemented as `form.initialize(new template)`, then `change()` for the kept and typed values, so the kept values count as the cataloger's own. |
| D9 | **Barcodes are never filled from a template.** The stored template is stripped of FOLIO's `OMITTED_INITIAL_FIELDS` (`id`, `hrid`, `order`, `barcode`, `lastCheckIn`) and of every copy-specific field before it reaches the form. The form always opens with an empty barcode. | `validateBarcode` skips the uniqueness check for the initial barcode, so a template barcode would bypass it. |
| D10 | **Per-user defaults are mod-settings-style entries.** Each default is stored as `{ id, scope: "ui-inventory.item-templates", key: "default-item-template", value: <template id>, userId }` (`src/domain/settingsEntries.ts`; saved in `localStorage` by `src/state/persist.ts`). The scope and key names are proposed. It is flagged as a **new pattern** in the code, in Settings (under "Who can do what") and in the limits page: ui-inventory keeps no per-user entries today. Shared templates stay in the prototype's own data. | Brief, task 4. Shaped like the number generator settings, so a real `settings/entries` call could replace the storage. |
| D11 | **Save & keep editing** stays on the create form, labelled "Proposed" on screen, with a screen reader description and a line in the presenter note and the limits page. After saving, the form is re-initialized with the saved item and its heading reads "Edit item · hrid". Tags are cleared, and Save is off until the next change. | Answer 4 in the brief. Re-initializing follows what FOLIO's edit form shows after a save. |
| D12 | **The navigation check** covers Cancel, the pane's X, the top navigation and persona switches. Reset demo is not guarded. The dialog text ("Are you sure?" / "There are unsaved changes.") is the prototype's own. | stripes-core's strings were not read. Reset is a presenter tool. |
| D13 | **Settings keeps the columns the project brief asks for** (Name, Material type, Permanent loan type, My default) in a MultiColumnList as the entries pane. It adds a detail pane with the Actions menu, instead of using EntryManager's NavList. A template opens from a button in its Name cell. | EntryManager needs stripes-connect. MCL's clickable rows fail axe `aria-required-children`. |
| D14 | **Headings:** an h1 "Add item" is kept above FOLIO's h2 "Item record". Accordions are h3, Stripes' default. | One h1 per screen across the prototype. |
| D15 | **Repeatable-row controls get numbered names** ("Note type, Item notes 1"). | Screen reader users can tell rows apart. ui-inventory's are unnumbered. |
| D16 | **`formerIds` and `yearCaption`** are arrays in the form and stored joined with "; " in the saved-item model. | The older domain model is kept. |
| D17 | **Dark mode dropped.** | Answer 2 in the brief: Stripes has none. Documented in `docs/accessibility.md` and `docs/plan.md`. |
| D18 | **`aria-modal`** is added by a MutationObserver on Stripes' overlay container (`src/folio/ariaModal.ts`). | Stripes' Modal sends extra props to an inner element, so the prop cannot be passed through. |
| D19 | **Lint** uses typescript-eslint's type-checked recommended rules plus react-hooks. Unused variables with a leading underscore are allowed. | The underscore marks a key dropped on purpose when destructuring. |
| D20 | **A preview deploy was made** (`vercel deploy --target=preview`). It was not promoted. | The brief allows preview deploys of the feature branch. |

### Save rule trade-off (task 4)

FOLIO disables both Save buttons while the form is pristine (`ItemForm.js:263/274`). A template can be applied in two ways:

| Approach | Save | Cancel warning | "From template" tags |
|---|---|---|---|
| **Initial values (chosen)** | Off under FOLIO's rule, so the rule must change: Save is allowed on an untouched pre-filled form | Correct: no warning until a change | Free, from final-form's per-field state |
| `change()` after mount | On without changing the rule | **False warning** on Cancel even when nothing was typed | Needs separate bookkeeping |

The cost of the chosen approach is a change to FOLIO's Save rule (and to its keyboard shortcut, which this prototype does not have). The rule stays exactly as it is when no template is applied.

## Stubs and stand-ins

| What | File | Replaces in FOLIO | What differs |
|---|---|---|---|
| Location picker | `src/folio/LocationSelection.tsx` | `LocationSelection` + `LocationLookup` (stripes-smart-components), wrapped by ui-inventory's `LocationSelectionWithCheck.js` | Stripes `Selection` over six sample locations; inactive ones are labelled "(Inactive)" with FOLIO's confirmation strings; no lookup modal |
| Number generator | `src/folio/NumberGeneratorModalButton.tsx` | `NumberGeneratorModalButton` (@folio/service-interaction) | One click fills a made-up number; no sequence modal; always shown (no mod-settings `off` / `onEditable` / `onNotEditable`); no shared accession and call number |
| Form wrapper | `src/folio/StripesFinalForm.tsx` | `stripesFinalForm({ navigationCheck: true })` (stripes-final-form) | A component, not a higher-order function; the navigation check hooks into the app's screen changes, not react-router history; its own dialog text |
| aria-modal | `src/folio/ariaModal.ts` | none (a workaround for stripes-components 13.1.2) | Would be unnecessary if Stripes' Modal set `aria-modal` |
| Bound-with titles | `ItemSections.tsx`, `BoundWithStub` | `BoundWithModal` with instance search | **Stub**: the Add button is disabled, with an explanation |
| Settings page | `src/screens/settings/TemplateList.tsx` | `EntryManager` (stripes-smart-components) | Rebuilt from Stripes panes and MCL; saved in `localStorage` |
| Per-user default storage | `src/domain/settingsEntries.ts`, `src/state/persist.ts` | mod-settings `settings/entries` (scope + key); a per-user entry would be new | Entries in mod-settings' shape, kept in `localStorage`, one per user with a default; no API call |
| Reference data | `src/domain/folio.ts` `REF` | `DataProvider` / Okapi reference tables | Small sample tables with made-up ids |
| Barcode uniqueness | `src/domain/folio.ts` `barcodeError` | async `item-storage/items` query | Checks the items saved in this browser |

Every stand-in names the FOLIO component it replaces in a comment at the top of its file.

## Results

All commands were run on the final commit of the branch.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Clean |
| Lint | `npm run lint` | Clean (0 problems) |
| Unit tests | `npm test` | **56 passed**, 5 files (18 new in `folio.test.ts`, 3 in `settingsEntries.test.ts`; R15 tests for the deleted loan type and the inactive location) |
| End-to-end tests | `npm run e2e` | **57 passed**, in about 25 s, with no console errors |
| Build | `npm run build` | `dist/index.html` 1,988.76 kB (515.38 kB gzip). It was about 1 MB before Stage 1; Datepicker and moment are the likely cause |
| `file://` check | `npm run check-dist` | Passed: h1 "Add item", 9 accordions, 0 console errors |
| Screenshots | `node scripts/screenshots.mjs` | 40 images (20 screens at 1280 and 700 px), no console errors |

The new end-to-end tests cover:
- Save off on a blank form and on after a change (R9);
- Save on for an untouched pre-filled form (R10);
- no Cancel warning after only applying a template, and a warning after a change (R7);
- copy-specific fields, including the barcode, empty after opening and kept across a switch (R4, R8);
- Keep my values and Apply template (R8);
- a switch with no changes asks nothing (R8);
- FOLIO's required-field and note-row messages (R11);
- the "Proposed" label on Save & keep editing (R11);
- the detail pane's Actions menu (R1);
- the deleted loan type and the inactive location, with its confirmation (R15);
- Expand all / Collapse all;
- aria-modal on each of the four dialogs (R17).

**Accessibility.** axe (WCAG 2.0/2.1 A and AA plus best practice) ran on 20 screens and states, up from 17. Each scan also checks `aria-modal` on every open modal.
- There are **no serious or critical violations**, and no new ones.
- One violation appeared during Stage 1 and was fixed before the commit: MCL's clickable rows trip `aria-required-children`, so templates now open from a button in the Name cell.

**Hands-on click-through** of `dist/index.html` opened from `file://`, at 1280 px:
- **Add item and Cancel.** Alex's default applies (7 tags, Save on). Cancel with no change leaves without a dialog. After a change, Cancel shows "Are you sure?" and Keep editing works.
- **Switching templates.** Switching to Reference book after an edit opens the switch dialog with `aria-modal="true"`. Keep my values keeps the copy number and takes the new loan type.
- **Errors and saving.** A duplicate barcode shows FOLIO's message and focuses Barcode. Save returns to the instance.
- **R15.** Deleting "Reading room" and marking "Gorgas Library > Reference" inactive, then choosing Reference book, gives two named messages, a blank loan type and a blank location. Save is still on.
- **Settings.** The detail pane opens. The editor loads Gorgas DVD with its statistical code, Save is off until a change, and a save gives the callout "Template saved. Items already saved are not changed."
- **Fixes from this pass.** The pass found two visual problems in Settings, both fixed in `283cd23`: the selected row's name was dark blue on dark grey, and the last column was cut off beside the detail pane.
- **Per-user default.** Setting Sam's default, then reloading, stores two user entries (Sam and Alex) under the proposed scope and key. Add item then opens with "Reference book (my default)".
- **Console errors:** none.

**Comparison with `docs/folio-code-notes.md`.** Section 10, added there, lists what now matches and 22 mismatches. The main ones are:
1. The Save rule (deliberate, R10).
2. The Template menu, tags and switch dialog (the feature itself).
3. Save & keep editing on create (proposed).
4. An h1 above the pane content.
5. A synchronous barcode check.
6. **`additionalCallNumbers` not implemented.**
7. Bound-with is a stub.
8. The location picker has no lookup modal.
9. The number generator has no sequences or settings.
10. The navigation check and its dialog text are the prototype's own.
11. Numbered row labels.
12. Statistical code labels lack the type prefix.
13. Call number fields are not trimmed on blur.
14. EntryManager is not used.
15. Templates store names, not ids.

## Open questions for the Inventory team

1. **Where can a Template menu go?** `ItemForm` has no slot or plugin point, so the menu means changing `ItemForm` (above the h2 or in the pane header) and `CreateItem`, which would load templates and the user's default. Would the team accept that change, or prefer a plugin slot?
2. **The Save rule.** Is "Save on when pristine but opened from a template" acceptable? The keyboard shortcut (`ItemForm.js:397`) ignores the `copy` escape hatch, so it would need the same change.
3. **The navigation check.** Is it right that applying a template, or switching with no changes, never triggers the unsaved-changes prompt? Is there a supported way to re-initialize a `stripesFinalForm` form without the check firing?
4. **Template storage.** Would mod-settings `settings/entries` with a ui-inventory scope (as the number generator settings use) be the right home for shared templates? What scope and key names would the team want?
5. **Per-user defaults.** ui-inventory has no per-user settings. Is a user-scoped mod-settings entry acceptable, or should defaults live elsewhere (for example a user preference store)?
6. **Permissions.** What should the permission names be, for example `ui-inventory.settings.item-templates` and a "use templates" permission? How do they map to Eureka capabilities?
7. **Reference ids in templates.** When a loan type, material type or note type is deleted, should the template be cleaned up, flagged in Settings, or only handled when the form opens (as here)?
8. **Locations.** Should a template's inactive location be left blank (as here), or applied with FOLIO's inactive-location confirmation?
9. **Save & keep editing on create.** Would the team accept it?
10. **Release.** Which ui-inventory release does the library run? This spike follows 14.1.0, and the item form changes often (additional call numbers and shared numbers are recent).

## Known issues

- `additionalCallNumbers` is not on the form.
- Bound-with titles cannot be added (stub).
- The bundle doubled to about 2 MB (515 kB gzip). It works from `file://` and Vercel; splitting moment or Datepicker could reduce it.
- In Stripes' RepeatableField, the delete icon sits slightly below a `Selection` row (cosmetic).
- The inactive-location dialog is named by its message, not its heading. This is Stripes' ConfirmationModal behaviour.
- Stripes callouts stay on screen across navigation until they time out, so some screenshots show earlier toasts.
- There has still been no pass with a real screen reader, no review against FOLIO's UI guidelines, and no FOLIO tenant (R17).
- Templates store names, so renaming a reference value in Settings would break the match. Real ids are Stage 2.
- The branches are not pushed (D1).
- The preview is behind Vercel's deployment protection, so it opens only for people signed in to the Vercel team.

## Next steps

1. Add a git remote and push `pre-stripes` and `stage1-add-item-spike`.
2. Review this branch. If accepted, merge `stripes-ui` and `stage1-add-item-spike`. That merge and any production deploy need explicit approval.
3. Stage 2: store reference ids in templates (a template repository shaped like mod-settings entries), add `additionalCallNumbers`, and decide how deleted values are handled.
4. Take the open questions above to the Inventory team. Questions 1–3 decide whether the approach works inside ui-inventory.
5. Run a screen reader pass (NVDA and VoiceOver) on Add item and the switch dialog.
6. Consider code-splitting to bring the bundle back down.

## Preview

- **Public link (Stage 1 build): https://folio-item-templates-stage1.vercel.app.** This is a separate Vercel project (`folio-item-templates-stage1`) that serves the built `dist/index.html` from commit `f9955c6`. It is open without a login. Production of the original project is unchanged.
- URL: https://folio-item-templates-prototype-mtzjcgkg4-sushimpaudel264-alt.vercel.app
- Target: preview, status Ready. It serves this branch's build: checked with `vercel curl`, which finds the new `default-item-template` key in the bundle.
- It is protected by Vercel's login. A public link needs deployment protection turned off, or a share link created in Vercel.
- Production (https://folio-item-templates-prototype.vercel.app) was **not** redeployed and still serves the earlier build: its page does not contain `additem_barcode`.
