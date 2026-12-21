import type { ReactNode } from "react";
import { PERSONAS } from "../domain/data";
import * as S from "../state/store";
import { PresenterBar } from "./PresenterBar";

const BANNER = "Prototype with sample data. Looks like FOLIO Inventory but is not FOLIO. Nothing is saved to a real system.";

export function Shell({ children }: { children: ReactNode }) {
  const st = S.useAppState();
  const area = st.screen.name === "settings" || st.screen.name === "editor" ? "settings" : st.screen.name === "demo" ? "demo" : "inventory";
  const nav = (key: string, label: string, onClick: () => void) => (
    <button type="button" className={area === key ? "on" : ""} aria-current={area === key ? "page" : undefined} onClick={onClick}>{label}</button>
  );
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <span className="brand">Item templates <span className="muted">prototype</span></span>
        <nav aria-label="Main">
          {nav("inventory", "Inventory", () => S.go({ name: "instance" }))}
          {nav("settings", "Settings", () => S.go({ name: "settings" }))}
          {st.demoMenu && nav("demo", "Demo", () => S.go({ name: "demo", page: "walkthrough" }))}
        </nav>
        <span className="sp" />
        <span className="whobox">
          <label className="who" htmlFor="persona">Signed in as</label>
          <select id="persona" className="persona" value={st.persona} onChange={(e) => { const p = PERSONAS.find((x) => x.id === e.target.value); if (p) S.switchPersona(p.id); }}>
            {PERSONAS.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.roleLabel})</option>)}
          </select>
        </span>
      </header>
      <div className="demo" role="note">
        {BANNER}
        <button type="button" className="linkbtn" onClick={S.resetDemo}>Reset demo</button>
        {!st.demoMenu && <button type="button" className="linkbtn" onClick={() => S.setDemoMenu(true)}>Show demo menu</button>}
      </div>
      {st.presenter && st.demoMenu && <PresenterBar />}
      <main id="main" tabIndex={-1}>{children}</main>
    </>
  );
}
