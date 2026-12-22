# Accessibility (R17)

R17 asks for keyboard and screen reader support, FOLIO's UI guidelines, and testing on the library's own FOLIO release. This prototype can cover only part of that. The coverage page marks R17 as **Cannot be shown in a prototype**.

The screens are built from FOLIO's Stripes component library (`@folio/stripes-components` 13). They do not use the Stripes platform (`stripes-core`). Most of the keyboard and screen reader behaviour below therefore comes from Stripes components, plus a few workarounds listed under known issues.

## What was checked

| Check | How | Result |
|---|---|---|
| Automated scan | `@axe-core/playwright`, WCAG 2.0/2.1 A and AA rules plus best practice, on 17 screens and states, in light mode only (Stripes has no dark mode). Each scan waits for animations to finish. Part of `npm run e2e`. | No serious or critical violations |
| Keyboard pass of the demo | Scripted with Playwright, key presses only (Tab, Shift+Tab, Enter, Escape, arrow keys, type-to-select). Part of `npm run e2e`. | Passed; details below |
| Narrow layout | 700 px wide: no sideways scrolling; tagged fields line up with their neighbours (within 2 px). | Passed |
| Console errors | Every end-to-end test fails on any console error or page error. | None |

The 17 screens scanned: instance; Add item blank, pre-filled, with the switch dialog, with validation errors, and with a disabled value plus presenter note; saved item; Settings as manager with the Actions menu open, with the delete dialog, and as cataloger; template editor with every repeatable row added; and the six Demo pages.

## Keyboard pass (scripted, not done by a person)

These steps are what the end-to-end tests do. Nobody has run them by hand.

| Demo step | Keyboard behaviour | Result |
|---|---|---|
| Page load | The first Tab reaches "Skip to content"; Enter moves to the main content. | Pass |
| 3. Every day | Tab to Add item, Enter. Focus starts in Barcode. Type a barcode, Tab to Copy number, type a value. | Pass |
| 4. Switch safely | Shift+Tab to the Template menu and type "r" to pick Reference book. The dialog opens with focus on Keep my values. Tab stays inside the dialog. Escape closes it, focus returns to the Template menu, and the typed value is kept. | Pass |
| 3. Save | Tab to Save & close, Enter. The Stripes callout is announced (aria-live polite) and the item is in the holdings table. | Pass |
| 5. Safety | A duplicate barcode moves focus to Barcode. The error summary is a role=alert. The field has aria-invalid and aria-describedby pointing at its error. | Pass |
| 2. Settings | Actions menu: Enter opens it with focus on the first item. Arrow keys move. Escape closes it and returns focus to the button. | Pass |
| 6. Delete | After deleting a template, focus moves to the main content instead of being lost. | Pass |

## How the screens support assistive technology

- Every single field has a visible label. Controls inside repeatable rows (notes, codes, electronic access) sit under a visible group label and have their own names for screen readers, such as "Note type, item note 1".
- "From template" is plain text linked to its field with `aria-describedby`, not only a colour.
- Required fields have an asterisk and the hidden text "(required)".
- Errors appear inline, linked with `aria-describedby`, and in a role=alert summary. Saves are announced by the Stripes callout.
- Dialogs are Stripes modals: `role="dialog"`, a label, a focus trap (with `inert` on the page behind) and Escape. Focus return is handled by the prototype (to the opener, or to the main content if the opener is gone). **Gap:** Stripes' Modal does not set `aria-modal`, and this prototype does not add it yet, although the project brief asks for it. axe does not flag the missing attribute.
- Each screen has one h1; sections are h2 headings.
- Headings take focus after in-app navigation, but not on first load, so the skip link stays the first Tab stop.

## Known issues and gaps

1. **No screen reader pass.** Nobody has used NVDA, JAWS or VoiceOver on the prototype. That is still needed.
2. **No review against FOLIO's UI guidelines.** The screens use Stripes components, but no FOLIO designer has reviewed them, and they are not ui-inventory's real screens.
3. **Not tested on the library's FOLIO release.** This cannot be done in a prototype.
4. **No dark mode.** Stripes has none, so contrast was checked in light mode only.
5. **Stripes MultiColumnList on read-only tables.** When no cell in the list can take focus, MultiColumnList adds a focusable scroll container between the grid and its rows, which axe rates critical (`aria-required-children`). The two read-only tables ("Who can do what" and Requirements coverage) are plain HTML tables styled like the list instead. Lists with buttons in their cells (templates, holdings items) use MultiColumnList.
6. **Stripes Dropdown workaround.** Stripes' Dropdown can reopen after Escape because of a blur timer. The Actions menu is controlled by the prototype so that Escape always closes it.
7. **Empty alert regions.** Stripes text fields and selects render an empty `role="alert"` element under each field. It is silent until an error appears, but screen reader users may notice the extra regions.
8. **Sections appear a moment after the form.** Stripes accordions render their content only after they register, so focus on Barcode is set a few frames after the form opens.
9. **Arrow keys on a closed menu.** In headless Chromium, ArrowDown on a closed Template menu does not change the choice, so the scripted pass uses type-to-select. Real browsers differ by platform. This was not checked by hand on each platform.
10. **Contrast is checked by axe only for what is on screen during a scan.** Hover colours and focus outlines are not measured automatically.
11. **Narrow-width spacing.** Below 900 px, rows that contain a "From template" tag reserve two lines for every label, so controls line up even when a tag wraps.
12. **The info button next to Template** toggles its text with `aria-expanded`. It does not close on Escape.
