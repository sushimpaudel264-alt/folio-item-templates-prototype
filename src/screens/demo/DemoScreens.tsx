import { useEffect, useRef, type ReactNode } from "react";
import { Card } from "../../components/ui";
import { DECISIONS, IN_SCOPE, LIMITS, OUT_OF_SCOPE, PHASE_2 } from "../../demo/content";
import { WALKTHROUGH } from "../../demo/walkthrough";
import * as S from "../../state/store";
import type { DemoPage } from "../../state/store";
import { Controls } from "./Controls";
import { Coverage } from "./Coverage";

const PAGES: readonly { page: DemoPage; label: string }[] = [
  { page: "walkthrough", label: "Walkthrough" },
  { page: "coverage", label: "Requirements coverage" },
  { page: "decisions", label: "Decisions needed" },
  { page: "scope", label: "Scope" },
  { page: "limits", label: "What this prototype does not prove" },
  { page: "controls", label: "Demo controls" },
];

export function DemoScreen({ page }: { page: DemoPage }) {
  const title = PAGES.find((p) => p.page === page)?.label ?? "Demo";
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (S.hasNavigated()) heading.current?.focus(); }, [page]);
  return (
    <div>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      <p className="sub">Demo pages. They are not part of the proposed feature.</p>
      <div className="split">
        <nav className="card nav" aria-label="Demo">
          <ul>
            {PAGES.map((p) => (
              <li key={p.page}>
                <button type="button" className={p.page === page ? "navon" : ""} aria-current={p.page === page ? "page" : undefined}
                  onClick={() => S.go({ name: "demo", page: p.page })}>{p.label}</button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="stack">
          {page === "walkthrough" && <Walkthrough />}
          {page === "coverage" && <Coverage />}
          {page === "decisions" && <Decisions />}
          {page === "scope" && <Scope />}
          {page === "limits" && <Limits />}
          {page === "controls" && <Controls />}
        </div>
      </div>
    </div>
  );
}

function Walkthrough() {
  const { presenter, step } = S.useAppState();
  return (
    <>
      <Card title="Presenter mode">
        <div className="fld check">
          <input id="presenter" type="checkbox" checked={presenter} onChange={(e) => S.setPresenter(e.target.checked)} />
          <label htmlFor="presenter">Show the walkthrough bar on every screen, and presenter notes</label>
        </div>
        <p className="hint">Total time: about 9 minutes. Start with Reset demo for a clean run.</p>
      </Card>
      <ol className="steps">
        {WALKTHROUGH.map((s, i) => (
          <li key={s.title} className={"card" + (presenter && i === step ? " current" : "")}>
            <div className="bar">
              <h2 className="h2">{i + 1}. {s.title} <span className="hint">({s.minutes})</span></h2>
              <span className="sp" />
              <button type="button" className="btn sm" onClick={() => { S.setStep(i); s.go(); }}
                aria-label={`Go to step ${i + 1}, ${s.title}`}>Go to step</button>
            </div>
            <p className="hint">{s.setup}</p>
            <ul>{s.show.map((x) => <li key={x}>{x}</li>)}</ul>
          </li>
        ))}
      </ol>
    </>
  );
}

function Decisions() {
  return (
    <>
      <p className="lead">Seven decisions are needed before the student project can start. Each has a recommendation from the proposal.</p>
      {DECISIONS.map((d, i) => (
        <Card key={d.question} title={`${i + 1}. ${d.question}`}>
          <dl className="dl">
            <dt>Options</dt><dd>{d.options}</dd>
            <dt>Recommendation</dt><dd><b>{d.recommendation}</b></dd>
            <dt>Who decides</dt><dd>{d.who}</dd>
          </dl>
        </Card>
      ))}
    </>
  );
}

function List({ title, items, children }: { title: string; items: readonly string[]; children?: ReactNode }) {
  return <Card title={title}>{children}<ul className="plain">{items.map((x) => <li key={x}>{x}</li>)}</ul></Card>;
}

function Scope() {
  return (
    <>
      <List title="In scope: Phase 1, proof of concept proposed" items={IN_SCOPE} />
      <List title="Phase 2" items={PHASE_2}><p className="hint">Shown as disabled entries in Settings. Not built.</p></List>
      <List title="Out of scope" items={OUT_OF_SCOPE} />
    </>
  );
}

function Limits() {
  return (
    <List title="Limits of this prototype" items={LIMITS}>
      <p className="hint">The prototype shows how the feature would work for catalogers. It does not show that it can be built inside FOLIO.</p>
    </List>
  );
}
