import { useEffect, useRef, type ReactNode } from "react";
import { PERSONAS } from "../domain/data";
import * as S from "../state/store";
import { Callout, type CalloutHandle } from "../stripes";
import { PresenterBar } from "./PresenterBar";

const BANNER = "Prototype with sample data. Uses FOLIO's component library but is not connected to FOLIO. Nothing is saved to a real system.";

/** Messages after an action ("Template created.") are shown as Stripes callouts, as in FOLIO. */
function useCallouts(callout: React.RefObject<CalloutHandle | null>): void {
  const { toast } = S.useAppState();
  useEffect(() => {
    if (toast) callout.current?.sendCallout({ type: toast.kind === "ok" ? "success" : "info", message: toast.text });
  }, [toast, callout]);
}

export function Shell({ children }: { children: ReactNode }) {
  const st = S.useAppState();
  const callout = useRef<CalloutHandle>(null);
  useCallouts(callout);
  const area = st.screen.name === "settings" || st.screen.name === "editor" ? "settings" : st.screen.name === "demo" ? "demo" : "inventory";
  const nav = (key: string, label: string, onClick: () => void) => (
    <button type="button" className={"navbtn" + (area === key ? " on" : "")} aria-current={area === key ? "page" : undefined} onClick={onClick}>{label}</button>
  );
  return (
    <div className="app">
      <a className="skip" href="#main">Skip to content</a>
      <header className="mainnav">
        <span className="brand">Item templates prototype</span>
        <nav aria-label="Main">
          {nav("inventory", "Inventory", () => S.go({ name: "instance" }))}
          {nav("settings", "Settings", () => S.go({ name: "settings" }))}
          {st.demoMenu && nav("demo", "Demo", () => S.go({ name: "demo", page: "walkthrough" }))}
        </nav>
        <span className="sp" />
        <span className="whobox">
          <label htmlFor="persona">Signed in as</label>
          <select id="persona" value={st.persona} onChange={(e) => { const p = PERSONAS.find((x) => x.id === e.target.value); if (p) S.switchPersona(p.id); }}>
            {PERSONAS.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.roleLabel})</option>)}
          </select>
        </span>
      </header>
      <div className="demobanner" role="note">
        <span>{BANNER}</span>
        <button type="button" className="linkbtn" onClick={S.resetDemo}>Reset demo</button>
        {!st.demoMenu && <button type="button" className="linkbtn" onClick={() => S.setDemoMenu(true)}>Show demo menu</button>}
      </div>
      {st.presenter && st.demoMenu && <PresenterBar />}
      <main id="main" tabIndex={-1} className="workspace">{children}</main>
      <Callout ref={callout} />
    </div>
  );
}
