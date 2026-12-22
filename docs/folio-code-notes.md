# FOLIO code notes: how the real Add item form and Settings are built

Read-only study of FOLIO's open-source front end, done so the prototype follows FOLIO's real patterns.

| Repo | Version read | Exact checkout | Licence |
|---|---|---|---|
| `ui-inventory` (`@folio/inventory`) | 14.1.0 (`package.json`) | git `01f419e5`, 2026-12-21 | Apache-2.0 |
| `stripes-components` (`@folio/stripes-components`) | `package.json` says 13.1.0 | git `c5e4e24b`, 2026-12-21, which is **`v13.1.0-63`**: 63 commits after the 13.1.0 release | Apache-2.0 |

The prototype installs **13.0.11** from FOLIO's npm registry. Where the checkout differs from what the prototype runs, the note says so.

**Confirmed** means the statement was read in the code. **Assumed** means it is inferred and was not read. Not read at all: `stripes-core`, `stripes-smart-components` (ControlledVocab, ConfigManager, EntryManager, Settings, LocationSelection), `stripes-final-form`, `@folio/service-interaction` (number generator) and `stripes-inventory-components`. None of them is in the reference folders, and ui-inventory has no `node_modules`. Anything that depends on their internals is marked Assumed.

Paths below are relative to each repo's root.

---

## 1. Add item form

### Route and parents

- **Confirmed.** The route is `src/index.js:157-160`, `${path}/create/:id/:holdingId/item`, rendered by `CreateItemRoute`.
- **Confirmed.** `src/routes/CreateItemRoute.js` reads `{ id, holdingId }` with `useParams()` and reference data with `useContext(DataContext)`. The parent ids therefore come from the URL path.
- **Confirmed.** The button is `src/Instance/HoldingsList/Holding/HoldingButtonsGroup/AddItemButton.js:20`:
  - id `clickable-new-item-${holding.id}`, label `ui-inventory.addItem`;
  - shown only inside `<IfPermission perm="ui-inventory.item.create">` (`HoldingButtonsGroup.js:49-56`);
  - it navigates with `navigateToItemCreatePage` (`src/Instance/utils.js:41-50`).
- **Confirmed.** `src/Item/CreateItem/CreateItem.js:38-39` loads the instance and holdings with `useInstanceQuery` and `useHoldingQuery`, and shows `LoadingView` until both are loaded.

### Initial values

- **Confirmed.** `CreateItem.js:44-47`:
  ```js
  const initialValues = useMemo(() => ({ status: { name: 'Available' }, holdingsRecordId: holding.id }), [holding.id]);
  ```
  These are the only defaults. There is no material type, loan type or location default.
- **Confirmed.** The props passed to `ItemForm` are `form`, `key={holding.id}`, `initialValues`, `numberGeneratorData`, `onSubmit`, `onCancel`, `instance`, `holdingsRecord`, `referenceTables`, `okapi`, `intl` and `stripes` (`CreateItem.js:83-97`).

### Saving

- **Confirmed.** `src/Item/hooks/useItemMutation/useItemMutation.js:10-16` uses react-query `useMutation` with `useOkapiKy` to send **`POST inventory/items`** (`PUT inventory/items/{id}` on edit).
- **Confirmed.** On create, `onSubmit` passes the values unchanged (`CreateItem.js:76-78`). On success, `CreateItem.js:60-72` returns to the instance and sends the callout `ui-inventory.item.successfullySaved` with `{hrid}`.
- **Confirmed.** Create has no `onError` handler; Edit has one, with an `ErrorModal`.

### When Save is enabled (R10)

- **Confirmed.** Both Save buttons use `disabled={(pristine || submitting) && !copy}` (`src/edit/items/ItemForm.js:263` and `:274`).
- **Confirmed.** The keyboard shortcut uses `handleKeyCommand(handleSubmit, { disabled: pristine || submitting })` (`:397`). It ignores `copy`.
- **Confirmed.** Only `DuplicateItem` passes `copy` (`DuplicateItem.js:128`).

### Footer (`getFooter`, `ItemForm.js:239-292`)

- **Confirmed.** It is a `PaneFooter` with:
  - Cancel: `id="cancel-item-edit"`;
  - "Save & keep editing": label `stripes-components.saveAndKeepEditing`; shown only when `showKeepEditingButton` is set;
  - "Save & close": `id="clickable-save-item"`, `type="submit"`, `buttonStyle="primary mega"`.
- **Confirmed.** Only `EditItem` passes `showKeepEditingButton` (`EditItem.js:142-143`). **On create, the real form has no "Save & keep editing".** The prototype shows it on create because the board mock-up does.

### Validation (R11)

- **Confirmed.** The form-level `validate(values)` is at `ItemForm.js:86-115`. It sets errors for missing `materialType.id` and `permanentLoanType.id` (message `ui-inventory.selectToContinue`). It also validates note rows (`validateOptionalField`, `src/utils.js:292`) and additional call numbers.
- **Confirmed.** The `required` prop on those Selects only changes how they look; `validate` is what blocks the save.
- **Confirmed.** Barcode uniqueness is an async field validator, `validateBarcode` (`ItemForm.js:133-152`), wrapped in a memoize helper (`src/edit/formUtils.js:1-13`):
  - it skips the check when the barcode is empty or equals `initialValues.barcode`;
  - otherwise `checkUniqueBarcode` (`:117-131`) fetches `item-storage/items?limit=0&query=barcode=="…"` and returns `ui-inventory.barcodeTaken` when `totalRecords > 0`.

### Number generators (R12)

- **Confirmed.** The button is `NumberGeneratorModalButton` from `@folio/service-interaction` (`ItemForm.js:16`). Its internals are Assumed.
  - Barcode: `generator="inventory_itemBarcode"` (`:593-604`), callback `change('barcode', value)`.
  - Accession number: `generator="inventory_accessionNumber"` (`:615-628`). When `useSharedNumber` is set, one number fills both the accession number and the call number (`:424-443`).
- **Confirmed.** Whether a generator appears comes from mod-settings. `src/common/hooks/useNumberGeneratorOptions/useNumberGeneratorOptions.js` calls `ky.get('settings/entries', { searchParams: { query: 'scope==ui-inventory.number-generator-settings.manage and key==number-generator-settings' } })`.
  - Each field is `off`, `onEditable` or `onNotEditable` (`src/settings/NumberGeneratorSettings/constants.js`).
  - `onNotEditable` disables the text field and keeps the button (`ItemForm.js:413-422`).

## 2. Form structure

**Confirmed.** The form library is react-final-form:
- `Field` from `react-final-form`; `FieldArray` from `react-final-form-arrays` for repeatable rows; `OnChange` from `react-final-form-listeners`;
- the whole form is wrapped by `stripesFinalForm` from `@folio/stripes/final-form`. The export is `withRouter(stripesFinalForm({ validate, mutators, navigationCheck: true })(ItemForm))` (`ItemForm.js:1099-1103`);
- the custom mutator is `updateValue` (`src/edit/formUtils.js:15-19`);
- `ItemForm` is a class component.

**Confirmed.** Layout:
- `Paneset isRoot` > `Pane defaultWidth="100%" dismissible` (`:471-478`);
- `paneTitle` = instance title, plus publisher and date (`:478-492`);
- `paneSub` = `ui-inventory.holdingsTitle`, " Holdings: {location} > {callNumber}" (`:493-503`);
- an h2 `ui-inventory.itemRecord`;
- `AccordionStatus` > `ExpandAllButton` + `AccordionSet` > `Accordion id="acc0N"` (`:520-546`).

Accordions in order, with the field `name` (the Item property) and the component. All Confirmed from `ItemForm.js:546-1056` and the field files it names.

| # | Accordion id and label key | Field `name` and component |
|---|---|---|
| 1 | `acc01` `administrativeData` | `discoverySuppress` Checkbox · `hrid` TextField, disabled · `barcode` TextField, `autoFocus`, async check, generator · `accessionNumber` TextField, generator · `itemIdentifier` TextField · `formerIds[]` RepeatableField+TextField · `statisticalCodeIds[]` RepeatableField+**Selection** (filterable) · `administrativeNotes[]` RepeatableField+TextArea |
| 2 | `acc02` `itemData` | `materialType.id` Select, required · `copyNumber` TextField · call number block: `itemLevelCallNumberTypeId` Select, `itemLevelCallNumberPrefix` / `itemLevelCallNumber` / `itemLevelCallNumberSuffix` TextArea (trimmed on blur) · `additionalCallNumbers[]` · `numberOfPieces` TextField · `descriptionOfPieces` TextArea |
| 3 | `acc03` `enumerationData` | `displaySummary` · `enumeration` · `chronology` · `volume` · `yearCaption[]` |
| 4 | `acc04` `condition` | `numberOfMissingPieces` · `missingPieces` · `missingPiecesDate` Datepicker · `itemDamagedStatusId` Select · `itemDamagedStatusDate` Datepicker |
| 5 | `acc05` `itemNotes` | `notes[]`: `itemNoteTypeId` Select, `note` TextArea, `staffOnly` Checkbox (`src/edit/noteFields.js`) |
| 6 | `acc06` `item.loanAndAvailability` | `permanentLoanType.id` Select, required · `temporaryLoanType.id` Select · `status.name` TextField, disabled · `circulationNotes[]`: `noteType` ('Check in' / 'Check out', hard-coded), `note`, `staffOnly` |
| (7) | `acc07` acquisition | commented out (`:1002-1011`) |
| 8 | `acc08` `location` | `permanentLocation.id`, `temporaryLocation.id`: `LocationSelectionWithCheck` (wraps LocationSelection + LocationLookup from smart-components) |
| 9 | `acc09` `electronicAccess` | `electronicAccess[]`: `relationshipId` Select, `uri`, `linkText`, `materialsSpecification`, `publicNote` |
| 10 | `acc10` `boundWithTitles` | `boundWithTitles[]`, added through a BoundWithModal |

- **Confirmed.** **There are 9 live accordions, not 8.** The prototype's eight match the first nine except Bound-with, which is a "never in a template" field.
- **Confirmed.** Reference values are a mix of objects and plain ids:
  - objects: `materialType.id`, `permanentLoanType.id`, `temporaryLoanType.id`, `permanentLocation.id`, `temporaryLocation.id`, `status.name`;
  - plain ids: `itemLevelCallNumberTypeId`, `itemDamagedStatusId`, `notes[].itemNoteTypeId`, `electronicAccess[].relationshipId`, `statisticalCodeIds[]`.
- **Confirmed.** Effective location and effective call number show only on edit (`:522`).

## 3. Settings

- **Confirmed.** The `stripes.actsAs` list in `package.json` includes `"settings"`. `src/index.js:105-106` renders `<Settings/>` when the platform passes `showSettings` (that platform side is Assumed).
- **Confirmed.** `src/settings/InventorySettings/InventorySettings.js:343-349` renders `<Settings sections={getSections(...)} paneTitle="ui-inventory.inventory.label">` from `@folio/stripes/smart-components`.
  - `sections` is a list of `{ label, pages: [{ route, label, component, perm }] }`.
  - Groups in order: General, Instances, Holdings, Items (`:234-256`: itemNoteTypes, loantypes, materialtypes), "Instances, Holdings, Items", "Holdings, Items", and Integrations (conditional).
  - **There is no "Templates" group today.** Within a group, pages are listed alphabetically.
- **Confirmed.** `addPerm` (`:87-89`) falls back to `ui-inventory.settings.list.view`, so a user without the edit permission still sees the page, read-only.
- **Confirmed. Two list-and-editor patterns:**
  - **ControlledVocab**, inline-editable rows. Used by the Items pages, for example `MaterialTypesSettings.js:41-61`:
    - `baseUrl`, `records`, `label`, `visibleFields`, `columnMapping`, `readOnlyFields`;
    - `itemTemplate={{ source: 'local' }}` (default values for a new **row**, not an item template);
    - `actionSuppressor`, `editable={stripes.hasPerm(...)}`.
    - `InstanceCustomLinksSettings.js:63-142` adds separate `canCreate` / `canEdit` / `canDelete` permissions. It fits flat records only.
  - **EntryManager**: list, detail view and full editor form. Used by `src/settings/TargetProfiles.js`:
    - `entryList`, `detailComponent`, `entryFormComponent`, `permissions={{ put, post, delete }}`, saving through a stripes-connect mutator.
    - The form, `TargetProfileForm.js:171-230`, is a react-final-form `<Form mutators={arrayMutators}>` inside `Paneset > Pane defaultWidth="100%"` with a `PaneFooter`, Cancel and "Save & close" (`disabled={pristine || submitting}`).
    - **This is the closest pattern for an Item templates page**, since a template has many fields and repeatable rows. What EntryManager provides itself is Assumed.
- **Confirmed.** Single-record settings use `ConfigManager` with a mod-settings `scope` (`NumberGeneratorSettings.js:34-42`, `DisplaySettings.js:67-92`). `FastAddSettings.js` still uses legacy mod-configuration (`moduleName`). That ConfigManager writes to `settings/entries` when given a scope is Assumed (inferred from the permissions).

## 4. Existing templates

- **Confirmed.** A case-insensitive search for "template" in `src/` finds no item or holdings templates. Every hit is one of these:
  - (a) ControlledVocab's `itemTemplate`, defaults for a new reference-data row, in 26 files;
  - (b) search query templates, `SINGLE_ITEM_QUERY_TEMPLATES` (`src/constants.js:200`) and `queryTemplate` in `src/filterConfig.js`;
  - (c) mod-orders order-template permissions (`package.json:811-812`).
- **Confirmed.** Neither "UIIN-680" nor "item template" appears anywhere in the repo, including `CHANGELOG.md` and the translations.
- **Confirmed.** MARC templates and editing are not in ui-inventory. They are delegated to the ui-quick-marc module through `<Pluggable type="quick-marc" action="create" ...>` from `@folio/stripes/core` (`src/routes/CreateMarcBibRoute/CreateMarcBibRoute.js`, routes `src/index.js:174-190`).
  - This is a possible route for a separate templates module (a plugin), but the plugin slot would have to exist inside `ItemForm`.
- **Confirmed. The best storage precedent is mod-settings `settings/entries` with `scope` + `key`:**
  - number generator options: scope `ui-inventory.number-generator-settings.manage`;
  - tags: `scope==ui-tags.tags.manage and key==tags_enabled`, `src/constants.js:293-294`;
  - read through react-query plus `useOkapiKy`.
- **Confirmed. No per-user (`userId`) mod-settings entry is used anywhere in ui-inventory.** Every use is a global scope. Per-user defaults (R5) would be a new pattern for this module. That mod-settings supports per-user entries at all is Assumed, from mod-settings' design, and was not read here.

## 5. Reference data and disabled values (R3, R15)

- **Confirmed.** `src/providers/DataProvider.js` (a stripes-connect manifest, `:93-218`) loads `loanTypes`, `itemNoteTypes`, `callNumberTypes`, `electronicAccessRelationships`, `itemDamagedStatuses` and others with `limit=1000`.
  - It merges them with `useCommonData()` from `@folio/stripes-inventory-components`, which presumably supplies material types, locations and statistical codes (Assumed).
  - It renders nothing until everything is loaded (`:77`).
  - The result reaches the form as `referenceTables` (`ItemForm.js:304-314`).
- **Confirmed.** Options are built as `{ label: t.name, value: t.id }` and passed as `dataOptions` (`ItemForm.js:329-382`).
- **Confirmed.** Statistical code labels read "type: code - name".
- **Confirmed. Material types, loan types and note types have no active or inactive flag anywhere in ui-inventory.** Nothing filters or disables them.
- **Confirmed. Only locations have one** (`isActive`). `src/edit/common/LocationSelectionWithCheck.js:36-56` asks for confirmation (`ui-inventory.location.confirm.inactive.*`) before an inactive location is chosen. The check is in the select handler only.
- Consequence: the prototype's "disable the loan type Reading room" (R15) has **no matching FOLIO concept** for loan types. In real FOLIO the comparable cases are a **deleted** loan type, which leaves a template holding an id that no longer exists, or an **inactive location**. The R15 demo should be reframed that way.

## 6. Translations and permissions

- **Confirmed.** `translations/ui-inventory/en.json` is flat with no prefix (for example `"materialTypes": "Material types"`). The code always uses the prefixed id, `ui-inventory.materialTypes`. That the build adds the prefix is Assumed.
- **Confirmed.** Example keys: `addItem`, `itemRecord`, `administrativeData`, `itemData`, `enumerationData`, `condition`, `itemNotes`, `item.loanAndAvailability`, `location`, `electronicAccess`, `materialType`, `loanTypePermanent`, `selectMaterialType`, `selectLoanType`, `barcode`, `accessionNumber`, `holdingsTitle`, `item.successfullySaved`, `barcodeTaken`, `selectToContinue`, `items`, `settings.heading.general`.
- **Confirmed.** Shared keys come from Stripes: `stripes-components.saveAndClose`, `stripes-components.saveAndKeepEditing`, `stripes-components.cancel`.
- **Confirmed.** Permission sets live in `package.json` under `stripes.permissionSets`. Each entry has `permissionName`, `displayName`, `subPermissions`, `visible` and optionally `replaces`.
  - Settings naming: `ui-inventory.settings.<kebab-name>[.view|.edit|.create|.delete|.manage]`. Display names start with "Settings (Inventory): ".
  - The closest model for templates is `ui-inventory.settings.instance-custom-links.view/.edit/.create/.delete/.manage` (`package.json:464-502`).
  - mod-settings access is granted through hidden permissions `mod-settings.global.read.<scope>` and `mod-settings.global.write.<scope>`, bundled into a visible one (`package.json:637-659`).
- **Confirmed.** Item creation needs `ui-inventory.item.create` ("Inventory: View, create items", `package.json:821`).
- **Confirmed.** `okapiInterfaces` includes `"settings": "1.1"` and `"inventory": "10.10 … 14.0"`.

## 7. Stripes components per prototype control

Paths are `stripes-components/lib/...`. All export names Confirmed in `index.js`.

| Prototype control | Component | Notes for us |
|---|---|---|
| Full-screen form and pages | `Paneset`, `Pane`, `PaneFooter`, `PaneMenu` | `Pane` needs `defaultWidth` (required) |
| Form sections | `AccordionStatus`, `ExpandAllButton`, `AccordionSet`, `Accordion` | Accordion inside an AccordionSet renders `null` until registered, one tick after mount (`Accordion.js:127, 187, 205`). Default heading level is 3 |
| Text fields | `TextField`, `TextArea` | Work with final-form `input`/`meta` or plain props. `hasClearIcon` defaults to true. Always render an empty `role="alert"` div (`TextField.js:525-528`) |
| Lists (material type, loan type…) | `Select` with `dataOptions` | ui-inventory uses Select for these, not Selection (Confirmed, `ItemForm.js:663-681, 937-976`). Errors show only when `meta.touched` |
| Statistical codes | `Selection` (filterable) inside `RepeatableField` | as in ui-inventory |
| Repeatable rows | `RepeatableField` | `fields`, `onAdd`, `renderField` required. Works with final-form-arrays |
| Checkboxes and radios | `Checkbox`, `RadioButton`, `RadioButtonGroup` | the radio input is visually hidden under its label |
| Template info icon | `InfoPopover` | ui-inventory puts it inside the call number label (`ItemForm.js:445-456`). The trigger's accessible name is "info" unless `buttonProps['aria-label']` is set |
| Switch and delete dialogs | `Modal` + `ModalFooter`, or `ConfirmationModal` | Focus trap on the whole overlay container, `inert` on later siblings, Escape closes, `restoreFocus` default true. **No `aria-modal`** |
| Actions menu | `Dropdown` + `DropdownMenu` | `onToggle(e)` gets the event, or `undefined` from a blur timer that reads a stale `open` (`Popdown.js:66, 170-176`). The parent must make close idempotent |
| Settings nav | `NavList`, `NavListSection`, `NavListItem` | renders `<nav>`; no `aria-current` |
| Tables | `MultiColumnList` | With no focusable cell, adds a `tabIndex=0` `role="rowgroup"` scroll container (`MCLRenderer.js:180-190, 1978-1985`) |
| Save message | `Callout` (ref `sendCallout({type, message})`) | `aria-live="polite"`. Needs `#OverlayContainer` or renders nothing |
| Headings, read-only values, tags | `Headline`, `KeyValue`, `Badge`, `MessageBanner` | MessageBanner always wraps itself in `role="alert"` |
| Layout grid | `Row`, `Col` | flexboxgrid2 |

**Context needs (Confirmed):**
- No component imports stripes-core, `useStripes` or react-redux.
- Required:
  - an `IntlProvider` with `stripes-components.*` messages;
  - react-router-dom v5 present at build time, and a router at run time only where `to` is used;
  - `#OverlayContainer` in the page, with the app after it as a later sibling;
  - the host loading `global.css` (which defines `.sr-only`) and `variables.css`;
  - moment, used by Datepicker.
- **No dark mode or theme of any kind** (no `prefers-color-scheme` anywhere).

## 8. Can real Stripes components run here?

**Confirmed by running.** This prototype already does it: `main`, built and deployed today, renders `@folio/stripes-components` 13.0.11 inside Vite with no stripes-core. What it took (`vite-stripes.ts`, `src/main.tsx`, `index.html`):

1. The package from FOLIO's registry (`.npmrc`), plus peer dependencies react-intl 6, react-router-dom 5, react-redux 8, redux 4 and moment.
2. A Vite plugin:
   - compile JSX in the library's `.js` files;
   - treat its `.css` imports as CSS modules;
   - replace webpack's `require.context` icon loader with `import.meta.glob`;
   - stub a `!style-loader!` import (rich-text editor, unused).
3. PostCSS:
   - inject `variables.css` into every sheet;
   - enable `postcss-custom-media`;
   - strip `:global()` from `global.css`.
4. `IntlProvider locale="en"` with the library's own English translations, `MemoryRouter`, and `<div id="OverlayContainer">` in `index.html`.

What cannot work without a real platform:
- **ui-inventory's own `ItemForm`**, because it needs:
  - `@folio/stripes/core` (`IfPermission`, `AppIcon`, `IntlConsumer`, `useOkapiKy`, `Pluggable`) and `@folio/stripes/final-form`;
  - smart-components (`LocationSelection`, `ViewMetaData`, `Settings`, `ControlledVocab`, `EntryManager`);
  - stripes-connect, react-query against Okapi, and `@folio/service-interaction`.
- Mounting `ItemForm` itself would mean stubbing most of the Stripes platform. That is a different project.
- The prototype can, however, use **the same libraries ItemForm uses** (react-final-form, final-form-arrays, `RepeatableField`, `Selection`, `AccordionStatus`, `ExpandAllButton`), **the same field names and accordion ids**, and the same translation keys. That gets very close in structure.

## 9. Risks for a Template menu, "From template" tags and prefill

Most valuable section. All points are Confirmed in code unless marked.

1. **Prefill and Save conflict.**
   - If a template is applied through `initialValues`, the form is pristine, so both Save buttons and the keyboard shortcut are disabled (`ItemForm.js:263, 274, 397`). R10 then fails.
   - If it is applied with `form.change` or `updateValue` after mount, the form is dirty. Save works, but `navigationCheck: true` will warn "unsaved changes" on Cancel even when the cataloger typed nothing. The warning behaviour is in stripes-final-form (Assumed).
   - The `copy` prop is an existing escape hatch, but the shortcut ignores it.
   - The real change needs a decision on the rule. One option is "enabled when pristine but a template is applied", with the navigation check suppressed until a field changes.
2. **"From template" tags need their own state.** final-form tracks `pristine` against `initialValues`, not against "the value the template set".
   - If templates go into `initialValues`, per-field `meta.pristine` works as the "From template" flag, and a tag disappears on edit (Assumed, standard final-form behaviour).
   - If they are applied with `change()`, the module must keep its own record of which fields came from the template.
3. **Switching template resets the form.**
   - Changing `initialValues` after mount re-initializes the form. `keepDirtyOnReinitialize` is not set, so typed values are lost (Assumed, final-form defaults).
   - "Keep my values" needs either `keepDirtyOnReinitialize` or a manual merge.
   - CreateItem memoizes `initialValues` on `holding.id`, and ItemForm is keyed on it (Confirmed). The template id would have to join that dependency.
4. **Barcode check is skipped for the initial value.** `validateBarcode` skips the uniqueness check when `barcode === initialValues.barcode` (`:135`). A template must never put a barcode into `initialValues`. This matches R4, and DuplicateItem's stripped list confirms which fields are copy-specific: `OMITTED_INITIAL_FIELDS = ['id','hrid','order','barcode','lastCheckIn']` (`DuplicateItem.js:33`).
5. **There is no slot for the menu.**
   - `ItemForm` has no subheader area. Adding the Template menu means changing `ItemForm` itself (for example above the h2 `itemRecord`, `:511-519`, or in the `Pane` header) and `CreateItem` (to load templates and the user's default).
   - **This is the integration question for the Inventory team.** There is no plugin point to hook into.
6. **Side effects of setting values from code.**
   - Setting `itemDamagedStatusId` stamps today's date into `itemDamagedStatusDate` (`OnChange`, `:896-900`). It is a never-in-template field anyway.
   - A location set by a template skips the inactive-location confirmation, which runs only on user selection.
7. **Values are POSTed unchanged.** Create has no submit transform (`CreateItem.js:76-78`). Empty ids such as `temporaryLoanType: { id: '' }` would be sent, so template code must strip empty values before applying them.
8. **Repeatable rows are checked as whole rows.** Partial `notes` or `circulationNotes` rows fail `validate`, and statistical code rows are required. Templates must store complete rows.
9. **"Save & keep editing" is not shown on create today**, so adding it to the create form is a separate UI change.
10. **Per-user defaults have no precedent in ui-inventory.** Templates fit mod-settings scope and key storage like the number generator options. The per-user default needs a user-scoped entry, which ui-inventory has never used.
11. **Release drift.** The checkout's `ItemForm` is 14.1.0. The library's own release may differ, and the form changes often (additional call numbers and shared numbers are recent).

## Corrections this study makes to the current prototype

| Today in the prototype | What the code shows | Status |
|---|---|---|
| 8 accordions | 9 live accordions; Bound-with and analytics is missing | **done in Stage 1** (Bound-with is a stub, see section 10) |
| Field ids such as `a-barcode` | `additem_barcode`, `additem_materialType`, `additem_loanTypePerm`, accordion ids `acc01`…`acc10` | **done in Stage 1** |
| "Save & keep editing" on create | real form shows it on edit only | **kept and labelled "Proposed" in Stage 1** |
| Disabled loan type (R15) | loan types have no active flag; only locations do | **reframed in Stage 1**: deleted loan type plus inactive location |
| Statistical codes as a plain select | `Selection` (filterable) in `RepeatableField` | **done in Stage 1** |
| Dialogs announced as modal | Stripes `Modal` sets no `aria-modal`; the prototype does not add it | **fixed in Stage 1** (`src/folio/ariaModal.ts`; checked by the end-to-end tests) |

## 10. Stage 1 result compared with these notes

Stage 1 (branch `stage1-add-item-spike`) rebuilt Add item and the template editor on react-final-form. This section lists where the result now matches the code above and where it still differs.

### Matches

- react-final-form with `arrayMutators` and ui-inventory's `updateValue` mutator; repeatable rows through `react-final-form-arrays` and Stripes `RepeatableField`.
- Every field `name` in the table in section 2 except `additionalCallNumbers[]` and `boundWithTitles[]`, with the same mix of objects (`materialType.id`, ...) and plain ids (`statisticalCodeIds[]`, ...).
- Element ids (`additem_*`, `input_*`), accordion ids and order (`acc01`–`acc10`, no `acc07`), Stripes' default h3 accordion headings under the h2 `ui-inventory.itemRecord`, and `AccordionStatus` with `ExpandAllButton`.
- 82 translation strings under ui-inventory's own keys (see THIRD_PARTY_NOTICES.md).
- Layout: `Paneset isRoot` > `Pane defaultWidth="100%" dismissible`, `paneSub` from `ui-inventory.holdingsTitle`, `PaneFooter` with `#cancel-item-edit` and `#clickable-save-item` (`type="submit"`, `primary mega`).
- Initial values `{ status: { name: 'Available' }, holdingsRecordId }`; status shown disabled.
- `validate`: material type and permanent loan type with `ui-inventory.selectToContinue`; note rows checked as whole rows; barcode check skipped when empty or equal to the initial barcode, message `ui-inventory.barcodeTaken`.
- Statistical codes in a filterable `Selection`; check in / check out note types hard-coded; damaged status stamps today's date.
- Inactive-location confirmation with ui-inventory's own strings, run on user selection only.
- Template values never include `OMITTED_INITIAL_FIELDS` (`id`, `hrid`, `order`, `barcode`, `lastCheckIn`) or any other copy-specific field.
- The success callout text of `ui-inventory.item.successfullySaved`.
- Settings: a list, a detail pane with an Actions menu, and a full-screen editor (`Paneset isRoot`, `Pane 100%`, Cancel and Save & close disabled while pristine), following `TargetProfiles.js` and `TargetProfileForm.js`.

### Mismatches (deliberate or not yet done)

| # | Area | ui-inventory 14.1.0 | Prototype after Stage 1 | Why |
|---|---|---|---|---|
| 1 | Save rule | `disabled={(pristine \|\| submitting) && !copy}`; keyboard shortcut ignores `copy` | `submitting \|\| (pristine && !prefilled)`, where prefilled means opened from a template and not yet saved (`folio.ts saveDisabled`) | R10. A proposed change; see section 9, risk 1. There is no keyboard shortcut in the prototype |
| 2 | Template menu, tags, switch dialog | none | added in the form's subheader, above the h2 | the feature under study; no slot exists (risk 5) |
| 3 | Save & keep editing on create | edit only | shown on create, labelled "Proposed"; after saving, the form is re-initialized with the saved item and the heading reads "Edit item · hrid" | board mock-up |
| 4 | Page heading | no h1; the pane title only | an h1 "Add item" above the h2 | one h1 per screen in this prototype; FOLIO's pane header is not a heading here |
| 5 | Pane title | instance title plus publisher and date | title plus a sample publication string | sample data |
| 6 | Barcode check | async, `item-storage/items` query, memoized | synchronous, against the items saved in this browser | no back end |
| 7 | `additionalCallNumbers[]` | repeatable block in acc02, validated | **not implemented** | recent FOLIO field; not a template field; time |
| 8 | Bound-with titles | `BoundWithModal` with instance search | **stub**: the Add button is disabled with an explanation | no instance search |
| 9 | Location fields | `LocationSelection` + `LocationLookup` (smart-components), data from Okapi | Stripes `Selection` over six sample locations, inactive ones labelled "(Inactive)"; no lookup modal | stand-in, `src/folio/LocationSelection.tsx` |
| 10 | Number generators | `NumberGeneratorModalButton` opens a modal of sequences; shown per mod-settings (`off` / `onEditable` / `onNotEditable`); `useSharedNumber` | one click fills a made-up number; always shown; no shared number | stand-in, `src/folio/NumberGeneratorModalButton.tsx` |
| 11 | Form wrapper and navigation check | `stripesFinalForm({ navigationCheck: true })`, react-router history, stripes-core dialog text | `StripesFinalForm` component; the check hooks into this app's screen changes (Cancel, the pane's X, top navigation, persona switch; not Reset demo); dialog text is the prototype's own | stand-in, `src/folio/StripesFinalForm.tsx`; stripes-core strings not read |
| 12 | Row labels in repeatable fields | the same label on every row | numbered ("Note type, Item notes 1") | screen reader users can tell rows apart |
| 13 | `formerIds`, `yearCaption` | arrays on the Item | arrays in the form, stored joined with "; " in the prototype's saved-item model | the older domain model kept; the form shape is FOLIO's |
| 14 | Statistical code labels | "type: code - name" | "code - name" | sample data has no code types |
| 15 | Call number fields | trimmed on blur | not trimmed on blur | small; not done |
| 16 | Effective location and call number | shown on edit | not shown | create form only |
| 17 | Settings page | `EntryManager` (stripes-smart-components) with a NavList of entries and stripes-connect saving | rebuilt from Stripes panes: an MCL with the columns the project brief asks for (Name, Material type, Permanent loan type, My default), opened from a button in the Name cell, a detail pane and the editor | EntryManager needs stripes-connect; MCL clickable rows fail axe (see docs/accessibility.md) |
| 18 | Settings group | no "Templates" group | a proposed "Templates" group | new |
| 19 | Reference ids | UUIDs from the tenant | ids made up from names (`mt-book`, `lt-can-circulate`); templates still store names and are converted when the form opens | storing ids in templates is left for Stage 2 |
| 20 | Deleted reference values | not handled: a template would hold an id that no longer exists | left blank with a message; a deleted value stays listed only when the item already had it | R15 |
| 21 | Component style | `ItemForm` is a class component | function components with hooks | React 18 style; no effect on behaviour |
| 22 | Save failure | Create has no `onError`; Edit shows an `ErrorModal` | errors from the save are returned as submit errors and shown in the error summary | no back end |
