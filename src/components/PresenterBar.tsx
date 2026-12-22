import { WALKTHROUGH } from "../demo/walkthrough";
import * as S from "../state/store";
import { Button } from "../stripes";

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
      <Button marginBottom0 disabled={i === 0} onClick={() => goTo(i - 1)}>Previous</Button>
      <Button marginBottom0 onClick={() => goTo(i)}>Restart step</Button>
      <Button marginBottom0 disabled={i === WALKTHROUGH.length - 1} onClick={() => goTo(i + 1)}>Next</Button>
      <Button marginBottom0 onClick={() => S.go({ name: "demo", page: "walkthrough" })}>All steps</Button>
    </aside>
  );
}
