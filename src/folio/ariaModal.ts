/**
 * Stripes' Modal renders <div role="dialog"> without aria-modal, and passes extra props to an inner element,
 * not to that div (stripes-components 13.1.2, lib/Modal/Modal.js). It already traps focus and makes the page
 * behind it inert; this adds aria-modal="true" so screen readers also treat it as modal (R17).
 * Popovers (InfoPopover) also use role="dialog" but are not modal, so only Modal's root is matched.
 */
const MODAL_ROOT = '[role="dialog"][class*="modalRoot"]';

function mark(root: ParentNode): void {
  root.querySelectorAll(MODAL_ROOT).forEach((el) => {
    if (el.getAttribute("aria-modal") !== "true") el.setAttribute("aria-modal", "true");
  });
}

/** Watches the overlay container for Stripes modals for as long as the page is open. */
export function markStripesModals(container: HTMLElement | null = document.getElementById("OverlayContainer")): void {
  const target = container ?? document.body;
  mark(target);
  new MutationObserver(() => mark(target)).observe(target, { childList: true, subtree: true });
}
