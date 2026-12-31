# Accessibility

R17 asks for keyboard and screen reader support, FOLIO's UI guidelines, and testing on the library's own FOLIO release. A prototype can only cover part of that, so the coverage page lists R17 as "Cannot be shown in a prototype".

Most of the keyboard and screen reader behaviour comes from Stripes components (13.1.2). The prototype adds a few things on top.

## What's tested

- **axe scans.** `@axe-core/playwright` runs on 20 screens and states, using the WCAG 2.0/2.1 A and AA rules plus best practice. No serious or critical issues were found.
  - The screens are: the instance; Add item blank, pre-filled, with each dialog, with errors and with every repeatable row added; the saved item; Settings as manager and as cataloger; the template editor; and the six demo pages.
  - Each scan waits for animations to finish.
- **Dialogs.** Every open dialog is checked for `aria-modal="true"` and a name.
- **Keyboard.** A scripted pass through the demo uses only keys: Tab, Shift+Tab, Enter, Escape, the arrow keys and type-to-select.
  - Open Add item and type a barcode.
  - Change the copy number.
  - Shift+Tab to the Template menu and pick another template.
  - In the switch dialog, focus stays inside, and Escape closes it and returns focus to the menu.
  - Save with Enter.
  - In Settings, the Actions menu works with the arrow keys and Escape.
  - After a template is deleted, focus moves to the main content.
  - The skip link is the first Tab stop.
- **700 px wide.** Nothing scrolls sideways, and fields with and without a "From template" tag line up.
- **Console errors.** Any console error fails the test run.

All of this runs as part of `npm run e2e`. The keyboard pass is scripted; nobody has done it by hand.

## What the screens do

- **Labels.** Every field has a visible label. Controls in repeatable rows also get numbered names, such as "Note type, Item notes 1".
- **"From template" tags** are real text, linked to their field with `aria-describedby`.
- **Required fields** show an asterisk and have hidden "(required)" text.
- **Errors** appear under the field and in a summary above the form. After a failed save, the first field with an error takes focus.
- **Dialogs** trap focus and close on Escape. When one closes, focus returns to whatever opened it.
- **`aria-modal`.** Stripes' Modal doesn't set `aria-modal`, and it passes extra props to an inner element, so the prop can't be set directly. `src/folio/ariaModal.ts` watches for modals and adds it.
- **Headings.** Each screen has one h1. On the item form, an h2 "Item record" sits above the accordions, which are h3.

## Not done, and known quirks

- **Not checked by people.** Nobody has used it with NVDA, JAWS or VoiceOver yet. There's been no review against FOLIO's UI guidelines, and no test on the library's FOLIO release.
- **Light mode only.** Stripes has no dark mode, so neither does this, and contrast was only checked in light mode.
- **Clickable rows.** MultiColumnList's clickable rows put a focusable element between the row and its cells, which axe flags. The templates list uses a button in the Name column instead. The two read-only tables are plain HTML tables for a similar reason.
- **Empty alerts.** Stripes text fields and selects each render an empty `role="alert"` element. It stays silent until there's an error, but screen reader users may notice it.
- **Dialog name.** Stripes' ConfirmationModal is named by its message, not its title.
- **Location fields.** These use Stripes' Selection, which takes no `aria-describedby`, so their "From template" tag sits inside the label.
- **Actions menu.** Stripes' Dropdown can reopen after Escape because of a blur timer, so the Actions menu is controlled here to keep it closed.
- **Arrow keys in the test browser.** In headless Chromium, ArrowDown on a closed select doesn't change the choice, so the test uses type-to-select instead.
- **Contrast coverage.** axe only checks what's on screen during a scan, so hover colours and focus outlines aren't measured.
- **The info button** next to Template doesn't close on Escape.
