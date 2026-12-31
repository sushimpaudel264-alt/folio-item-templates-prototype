# Item templates prototype

A clickable prototype of item templates for FOLIO Inventory. A cataloging manager saves a template once in Settings, and Add item opens pre-filled from the cataloger's default. Every pre-filled field is marked "From template" and stays editable.

It runs on sample data in the browser. It uses FOLIO's component library (`@folio/stripes-components`) and copies the layout of ui-inventory's item form, but it isn't connected to FOLIO and nothing is saved anywhere real.

Live: https://folio-item-templates-stage1.vercel.app (latest)

## Running it

You need Node 22.6 or newer. `@folio` packages come from FOLIO's npm registry, which `.npmrc` already points to.

```
npm ci
npm run dev        # http://localhost:5173
npm run build      # single file: dist/index.html, also works opened straight from disk
```

## Checks

```
npm run typecheck
npm run lint
npm test           # unit tests (Vitest)
npm run e2e        # browser tests and axe scans (Playwright); builds first
npm run check-dist # opens dist/index.html from file:// and looks for errors
```

Test names start with the requirement they cover (R1 to R19). `npm run coverage-doc` rebuilds `docs/requirements-coverage.md` from `src/domain/requirements.ts`.

## Layout

- `src/domain/`: plain TypeScript with no React. Templates, validation, the mapping to FOLIO's item shape (`folio.ts`) and the tests.
- `src/folio/`: stand-ins for FOLIO pieces that need a real back end (location picker, number generator, form wrapper). Each file says what it replaces.
- `src/screens/`: Inventory, Settings and the demo pages.
- `vite-stripes.ts`: what it takes to build stripes-components with Vite.

## Docs

- [Stage 1 report](docs/stage1-report.md): what changed most recently, the decisions made, and open questions
- [Notes on FOLIO's code](docs/folio-code-notes.md): how ui-inventory builds Add item and its settings pages
- [Accessibility](docs/accessibility.md)
- [Requirements coverage](docs/requirements-coverage.md) (generated)

## Branches

- `stage1-add-item-spike`: latest. The item form is rebuilt to match ui-inventory.
- `stripes-ui`: Stripes components, plus the notes on FOLIO's code.
- `main`: what https://folio-item-templates-prototype.vercel.app shows, the first Stripes version.
- `pre-stripes`: the version before Stripes, kept in case it's needed.

## Licence notes

Some English strings and patterns come from FOLIO's ui-inventory, which is Apache-2.0. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). This isn't a FOLIO project.
