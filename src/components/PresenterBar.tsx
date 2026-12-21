import { WALKTHROUGH } from "../demo/walkthrough";
import * as S from "../state/store";

/** Shown in presenter mode: the current walkthrough step, with previous and next. */
export function PresenterBar() {
  const { step } = S.useAppState();
  const i = Math.min(Math.max(step, 0), WALKTHROUGH.length - 1);
  const s = WALKTHROUGH[i];
  if (!s) return null;
  const goTo = (n: number) => { const t = WALKTHROUGH[n]; if (t) { S.setStep(n); t.go(); } };
  return (
    <aside className="presbar" aria-label="Walkthrough">
      <span><b>Step {i + 1} of {WALKTHROUGH.length}:</b> {s.title} <span className="hint">({s.minutes})</span></span>
      <span className="presshow">{s.show[0]}</span>
      <span className="sp" />
      <button type="button" className="btn sm" disabled={i === 0} onClick={() => goTo(i - 1)}>Previous</button>
      <button type="button" className="btn sm" onClick={() => goTo(i)}>Restart step</button>
      <button type="button" className="btn sm" disabled={i === WALKTHROUGH.length - 1} onClick={() => goTo(i + 1)}>Next</button>
      <button type="button" className="btn sm" onClick={() => S.go({ name: "demo", page: "walkthrough" })}>All steps</button>
    </aside>
  );
}
