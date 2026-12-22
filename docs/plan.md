# Plan: FOLIO item templates demo

## Starting point (read, not yet run as a baseline)

- About 600 lines of strict TypeScript with no framework: pure logic in `logic.ts`, a DOM helper, four views and 14 tests that use `bun:test`.
- Bun is **not installed** on this machine. Node 24, npm 11 and git 2.55 are.
- The folder is **not a git repository**, so commits need `git init` first.
- The current UI only covers 7 of the 14 field groups, one user and no roles. It has no item detail screen, no demo screens and no persistence.

## Migration decision: go, in one pass

I'll migrate to React 18, Vite, Vitest and Playwright with `@axe-core/playwright`. The views are small (about 250 lines) and rebuilding them is lower risk than extending the hand-rolled DOM layer. `logic.ts`, `types.ts` and `data.ts` stay framework-free. The repo won't be left half-migrated: WP2 replaces all the old views at once, and `src/dom.ts` and `src/views/` are deleted in that same commit.

## Target layout

```
src/domain/     types.ts data.ts logic.ts requirements.ts + *.test.ts   (no React, no DOM)
src/state/      store.ts (useSyncExternalStore), persist.ts (localStorage in try/catch)
src/components/ Banner, TopBar, PersonaSwitcher, Dialog (focus trap), fields, FromTemplateTag, Toast
src/screens/    settings/ inventory/ demo/
e2e/            demo-script.spec.ts, a11y.spec.ts
docs/           plan, accessibility, requirements-coverage (generated), demo-script
```

- Navigation uses a small state machine in the store, not a router, so it works on `file://`.
- `vite-plugin-singlefile` inlines the JS and CSS into `dist/index.html`. The reason: Chrome blocks `<script type="module">` on `file://`, so a normal Vite build would fail when double-clicked.

## Design choices worth checking now

1. **R4 by construction.** `TemplateFields` is a closed type with one key per field group. A `ForbiddenKey` union lists every never-in-template field. A compile-time assertion fails the typecheck if the two overlap, and a runtime test checks `TEMPLATE_KEYS` against the forbidden list. Data loaded from localStorage is cleaned down to the allowed keys.
2. **Per-user defaults (R5, R13).** `defaultId: string` becomes `defaults: Record<PersonaId, string>`. Templates stay one shared list.
3. **Option 3 mode.** No defaults are applied. The form opens on None, the "My default" column and action are hidden, and the seed data gains named templates such as "Sam – monographs" for catalogers to pick from the menu.
4. **R15 disabled values.** `disabled: { loanTypes: string[], ... }`. When a template is applied, a disabled value is left blank and a notice names the field and value.
5. **R16.** A frozen sample `Instance` and `Holdings` object. A test deep-compares the instance before and after saving an item.
6. **Branding.** The top bar's bold "FOLIO" wordmark goes, replaced by "Inventory (prototype)", per section 6. The banner text changes to your exact wording.

## Risks

| Risk | Mitigation |
|---|---|
| A few existing tests call `newAddForm(data, defaultGone)` and read `data.defaultId`. Per-user defaults change that signature. | Keep every assertion and change only the call to pass a persona. I'll list each changed line in the WP1 commit. This is the one place "unchanged except additions" can't hold literally. |
| `bun:test` doesn't run under Vitest | Change the import line to `vitest`. The API is the same. |
| `file://` builds | Single-file build, checked by opening `dist/index.html` through `file://` in Playwright. |
| Scope: 6 work packages, about 15 screens and states | Build in order and commit after each package. Anything that doesn't fit is recorded in the coverage page, not faked. |
| Dark-mode contrast and axe on every screen | Colours come from CSS variables that axe checks in both colour schemes. *(Stage 1: dark mode was dropped. Stripes has none, and the prototype follows FOLIO's look.)* |
| The manual keyboard pass is done by me through Playwright, not by a person with a screen reader | `docs/accessibility.md` will say so. A human screen-reader pass is still needed. |
| `localStorage` state from an older build | Versioned key. An unknown or old shape falls back to the seed data. |

## Order

Baseline, then WP1 to WP6 as in the project brief, committing after each.
