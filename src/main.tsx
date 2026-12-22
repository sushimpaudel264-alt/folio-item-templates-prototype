import "@folio/stripes-components/lib/variables.css";
import "@folio/stripes-components/lib/global.css";
import en from "@folio/stripes-components/translations/stripes-components/en.json";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { IntlProvider } from "react-intl";
import { MemoryRouter } from "react-router-dom";
import { App } from "./App";
import { markStripesModals } from "./folio/ariaModal";
import "./styles.css";
import itemTemplates from "./translations/item-templates.en.json";
import uiInventory from "./translations/ui-inventory.en.json";

/**
 * Translations keyed as Stripes keys them: each module's file has bare keys, and the platform adds the module
 * prefix. stripes-components' own labels ("Close", "Expand all"); a subset of ui-inventory's English strings
 * (Apache-2.0, see THIRD_PARTY_NOTICES.md); and this proposal's new strings, under a proposed
 * "ui-inventory.itemTemplates." namespace.
 */
const prefixed = (prefix: string, m: Record<string, string>) => Object.entries(m).map(([k, v]) => [`${prefix}.${k}`, v] as const);
const messages = Object.fromEntries([
  ...prefixed("stripes-components", en),
  ...prefixed("ui-inventory", uiInventory),
  ...prefixed("ui-inventory", itemTemplates),
]);

const root = document.getElementById("root");
if (root) {
  markStripesModals();
  createRoot(root).render(
    <StrictMode>
      <IntlProvider locale="en" timeZone="UTC" messages={messages}>
        <MemoryRouter><App /></MemoryRouter>
      </IntlProvider>
    </StrictMode>,
  );
}
