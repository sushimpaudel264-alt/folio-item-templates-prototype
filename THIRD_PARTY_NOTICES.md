# Third-party notices

This prototype uses or adapts open-source work from the FOLIO project. FOLIO is a trademark of its owners; this prototype is not part of FOLIO and is not endorsed by it.

## @folio/stripes-components 13.1.2

- Licence: Apache License 2.0
- Source: https://github.com/folio-org/stripes-components
- Use: installed as an npm dependency from FOLIO's npm registry and bundled into `dist/index.html`. Not modified. Its English translations (`translations/stripes-components/en.json`) are loaded at run time.
- `vite-stripes.ts` adapts the library's webpack-specific code (icon `require.context`, `!`-prefixed imports, CSS modules, PostCSS global data) for Vite at build time. The library's own files on disk are not changed.

## ui-inventory 14.1.0 (folio-org/ui-inventory)

- Licence: Apache License 2.0
- Source: https://github.com/folio-org/ui-inventory
- Use:
  - `src/translations/ui-inventory.en.json` holds 82 English strings copied from ui-inventory's `translations/ui-inventory/en.json`, unchanged, under their original keys.
  - Patterns adapted, not copied as code: the item form's field names, element ids, accordion ids and order (`src/edit/items/ItemForm.js`), the Save button rule and the barcode check, the Duplicate item list of omitted fields (`OMITTED_INITIAL_FIELDS`), the inactive-location confirmation (`src/edit/common/LocationSelectionWithCheck.js`) and the list-plus-editor settings layout (`src/settings/TargetProfiles.js`). Each place names the file it follows in a comment.
- A local copy of ui-inventory was read for reference only and was not changed.

## Other FOLIO components named, not used

The stand-ins in `src/folio/` copy the props and behaviour of these components, not their code: `stripesFinalForm` (stripes-final-form), `LocationSelection` and `LocationLookup` (stripes-smart-components), `NumberGeneratorModalButton` (@folio/service-interaction), `EntryManager` (stripes-smart-components).

## Apache License 2.0

The full text is at https://www.apache.org/licenses/LICENSE-2.0. The strings in `src/translations/ui-inventory.en.json` are redistributed under that licence.
