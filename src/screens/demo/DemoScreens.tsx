import type { ReactNode } from "react";
import { Block, PageHeading } from "../../components/ui";
import { DECISIONS, IN_SCOPE, LIMITS, OUT_OF_SCOPE, PHASE_2 } from "../../demo/content";
import { WALKTHROUGH } from "../../demo/walkthrough";
import * as S from "../../state/store";
import type { DemoPage } from "../../state/store";
import { Button, Checkbox, KeyValue, NavList, NavListItem, NavListSection, Pane, Paneset } from "../../stripes";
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
  return (
    <Paneset>
      <Pane id="demo-nav" defaultWidth="20%" paneTitle="Demo">
        <NavList aria-label="Demo">
          <NavListSection className="navsection">
            {PAGES.map((p) => (
              <NavListItem key={p.page} type="button" isActive={p.page === page} aria-current={p.page === page ? "page" : undefined}
                onClick={() => S.go({ name: "demo", page: p.page })}>{p.label}</NavListItem>
            ))}
          </NavListSection>
        </NavList>
        <p className="fieldhint navnote">Demo pages. They are not part of the proposed feature.</p>
      </Pane>
      <Pane id="demo-page" defaultWidth="fill" paneTitle={title}>
        <PageHeading focusKey={page}>{title}</PageHeading>
        {page === "walkthrough" && <Walkthrough />}
        {page === "coverage" && <Coverage />}
        {page === "decisions" && <Decisions />}
        {page === "scope" && <Scope />}
        {page === "limits" && <Limits />}
        {page === "controls" && <Controls />}
      </Pane>
    </Paneset>
  );
}

function Walkthrough() {
  const { presenter, step } = S.useAppState();
  return (
    <>
      <Block title="Presenter mode">
        <Checkbox id="presenter" label="Show the walkthrough bar on every screen, and presenter notes" checked={presenter}
          onChange={(e) => S.setPresenter(e.target.checked)} />
        <p className="fieldhint">Total time: about 9 minutes. Start with Reset demo for a clean run.</p>
      </Block>
      <ol className="steps">
        {WALKTHROUGH.map((s, i) => (
          <li key={s.title} className={"step" + (presenter && i === step ? " current" : "")}>
            <Block title={`${i + 1}. ${s.title} (${s.minutes})`}
              actions={<Button marginBottom0 onClick={() => { S.setStep(i); s.go(); }} aria-label={`Go to step ${i + 1}, ${s.title}`}>Go to step</Button>}>
              <p className="fieldhint">{s.setup}</p>
              <ul>{s.show.map((x) => <li key={x}>{x}</li>)}</ul>
            </Block>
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
        <Block key={d.question} title={`${i + 1}. ${d.question}`}>
          <KeyValue label="Options" value={d.options} />
          <KeyValue label="Recommendation" value={<b>{d.recommendation}</b>} />
          <KeyValue label="Who decides" value={d.who} />
        </Block>
      ))}
    </>
  );
}

function List({ title, items, children }: { title: string; items: readonly string[]; children?: ReactNode }) {
  return <Block title={title}>{children}<ul className="plain">{items.map((x) => <li key={x}>{x}</li>)}</ul></Block>;
}

function Scope() {
  return (
    <>
      <List title="In scope: Phase 1, proof of concept proposed" items={IN_SCOPE} />
      <List title="Phase 2" items={PHASE_2}><p className="fieldhint">Shown as disabled entries in Settings. Not built.</p></List>
      <List title="Out of scope" items={OUT_OF_SCOPE} />
    </>
  );
}

function Limits() {
  return (
    <List title="Limits of this prototype" items={LIMITS}>
      <p className="fieldhint">The prototype shows how the feature would work for catalogers. It does not show that it can be built inside FOLIO.</p>
    </List>
  );
}
