# Stage 1: rebuilding Add item the way ui-inventory builds it

Branch: `stage1-add-item-spike`, started from `stripes-ui`. Live build: https://folio-item-templates-stage1.vercel.app

## What changed

The Add item form and the template editor now use react-final-form. They copy ui-inventory 14.1.0's item form:

- the same field names, `additem_*` ids, accordion ids and translation keys;
- all nine accordions;
- Expand all / Collapse all and repeatable rows;
- a filterable list of statistical codes;
- FOLIO's footer buttons.

Save & keep editing is still on the create form, as in the board mock-up, but it's labelled "Proposed" because FOLIO only shows it when editing.

Settings › Item templates now has a list, a detail pane with an Actions menu, and a full-page editor. This follows how ui-inventory lays out its Z39.50 target profiles page.

Other changes:

- stripes-components was upgraded to 13.1.2, with react-intl 7.
- The R15 demo is now "a loan type was deleted" and "a location was made inactive". Loan types in FOLIO have no inactive flag; only locations do.
- Every dialog has `aria-modal="true"`. Stripes doesn't set it, so `src/folio/ariaModal.ts` adds it.
- Dark mode is gone, because Stripes doesn't have one.
- ESLint was added.

Commits, oldest first:

- `b18efff` upgrade
- `53c75ad` form rebuild
- `8457205` e2e rewrite
- `0ea7d53` lint
- `7e8ed10` docs
- `283cd23` settings fixes
- `d5256ab` screenshots
- `10c2665` per-user defaults as settings entries
- `f9955c6` and `ee8d392` report

## How templates work now

A template's values go in as the form's initial values. That has two good effects:

- Cancel doesn't ask about unsaved changes when nobody typed anything.
- The "From template" tags fall out of final-form's own per-field state.

The catch is FOLIO's Save rule. FOLIO keeps Save off until the form changes (`disabled={(pristine || submitting) && !copy}`, ItemForm.js:263 and 274), which would block an untouched pre-filled form. Here Save is allowed when the form was opened from a template and hasn't been saved yet. With no template the rule is exactly FOLIO's. The alternative was filling the fields after the form opens. Save would then work with no rule change, but Cancel would warn about changes nobody made.

Barcodes are never copied. The stored template is stripped of the fields FOLIO's Duplicate item drops (`id`, `hrid`, `order`, `barcode`, `lastCheckIn`) and of every other copy-specific field. This matters because FOLIO skips the uniqueness check for a barcode that was there when the form opened.

Switching templates asks first if any template field was changed. "Keep my values" keeps those edits and fills the rest from the new template. "Apply template" replaces everything. Barcode and the other copy-specific fields stay as typed either way. A switch with nothing changed just happens.

Each cataloger's default is stored the way mod-settings stores entries: scope `ui-inventory.item-templates`, key `default-item-template`, plus a `userId`. The names are made up, and ui-inventory has never used per-user entries, so this would be new. The Settings page says so.

## Smaller decisions

- **Unpushed branches.** At the time of Stage 1 there was no git remote, so the branches stayed local.
- **Templates still store names.** The form works with ids from small sample tables (`mt-book`, `lt-can-circulate`). Storing ids belongs with real storage.
- **Opening from the list.** The templates list opens an entry from a button in the Name column, not by clicking the row. Stripes' clickable rows fail axe (`aria-required-children`).
- **Headings.** There's an h1 "Add item" above FOLIO's h2 "Item record". FOLIO has no h1 there.
- **Numbered rows.** Repeatable rows get numbered labels ("Note type, Item notes 1") so screen reader users can tell them apart.
- **Unsaved-changes check.** It covers Cancel, the close button, the top navigation and switching persona, but not Reset demo. Its wording is our own, because the stripes-core text wasn't read.
- **After Save & keep editing**, the form reloads with the saved item, like FOLIO's edit form.

## Stand-ins

Each stand-in names what it replaces at the top of its file.

| Here | Instead of | Difference |
|---|---|---|
| `src/folio/LocationSelection.tsx` | `LocationSelection` / `LocationLookup` | A plain filterable list of six locations, with FOLIO's inactive-location confirmation; no lookup modal |
| `src/folio/NumberGeneratorModalButton.tsx` | `@folio/service-interaction` | One click gives a made-up number. No sequences, no on/off setting |
| `src/folio/StripesFinalForm.tsx` | `stripesFinalForm` | Hooks into this app's screens, not react-router |
| `src/domain/settingsEntries.ts` | mod-settings `settings/entries` | Kept in localStorage |
| Settings page | `EntryManager` | Built from Stripes panes, since EntryManager needs stripes-connect |
| Bound-with | `BoundWithModal` | Not built: the button is disabled, because adding a title needs instance search |

## Checks

All run on the final commit:

- **Typecheck and lint:** clean.
- **Unit tests:** 56 passed.
- **End-to-end tests:** 57 passed. These include axe scans of 20 screens with no serious or critical issues, and an `aria-modal` check on every dialog.
- **Build:** `dist/index.html` is 1.99 MB (515 kB gzipped), about twice the size before Stage 1. Datepicker and moment are the likely cause.
- **Opened from disk:** works, with no console errors.

I also clicked through the built page by hand: add an item, apply a template, switch templates, save, cancel, the settings editor and the R15 demo. That turned up two layout bugs in Settings: an unreadable selected row, and a column pushed off-screen. Both are fixed.

[folio-code-notes.md](folio-code-notes.md) section 10 lists 22 places where this still differs from ui-inventory. The main ones:

- the Save rule;
- the Template menu itself;
- Save & keep editing on create;
- no "additional call numbers" block;
- the barcode check runs locally, not against a server;
- the stand-ins above.

## Questions for the Inventory team

1. ItemForm has no slot for a Template menu. Would you accept a change to ItemForm and CreateItem, or would you rather add a plugin point?
2. Is "Save allowed on an untouched form opened from a template" acceptable? The keyboard shortcut would need the same change.
3. Can a `stripesFinalForm` form be re-initialized without the unsaved-changes prompt firing?
4. Should shared templates go in mod-settings under a ui-inventory scope? If so, with what scope and key names?
5. Are per-user mod-settings entries acceptable for defaults, or is there a better place?
6. What should the permissions be called, and how do they map to Eureka?
7. When a loan type or note type used by a template is deleted, should Settings flag the template, or is it enough to handle it when the form opens?
8. Should a template's inactive location be left blank, as here, or applied with the usual confirmation?
9. Would Save & keep editing on create be welcome?
10. Which ui-inventory release does the library run? This follows 14.1.0.

## Known issues and next steps

Known issues:

- **Missing pieces:** the "additional call numbers" block isn't built, and bound-with is a stub.
- **Bundle size:** doubled; code-splitting could fix that.
- **Stripes quirks:** the delete icon on a Selection row sits a little low, and the inactive-location dialog is announced by its message rather than its title.
- **Not yet tested by people:** nobody has used it with a real screen reader yet, and it hasn't been tried on a FOLIO tenant.

Next steps:

1. Take questions 1 to 3 to the Inventory team, since they decide whether this approach fits.
2. Store ids in templates.
3. Add the additional call numbers block.
4. Run a screen reader pass.
5. Merge into `main` once reviewed, which also updates the original site.
