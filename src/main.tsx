import "@folio/stripes-components/lib/variables.css";
import "@folio/stripes-components/lib/global.css";
import en from "@folio/stripes-components/translations/stripes-components/en.json";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { IntlProvider } from "react-intl";
import { MemoryRouter } from "react-router-dom";
import { App } from "./App";
import "./styles.css";

// Stripes components read their own labels ("Close", "Expand all") from these messages.
const messages = Object.fromEntries(Object.entries(en).map(([k, v]) => [`stripes-components.${k}`, v]));

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <IntlProvider locale="en" messages={messages}>
        <MemoryRouter><App /></MemoryRouter>
      </IntlProvider>
    </StrictMode>,
  );
}
