import { Card } from "../../components/ui";
import { LOAN_TYPES, LOCATIONS, MATERIAL_TYPES, PERSONAS } from "../../domain/data";
import type { DisabledValues } from "../../domain/types";
import * as S from "../../state/store";

function DisableList({ title, list, values }: { title: string; list: keyof DisabledValues; values: readonly string[] }) {
  const { data } = S.useAppState();
  return (
    <fieldset className="fld plainset">
      <legend className="l">{title}</legend>
      <div className="checks">
        {values.map((v) => {
          const id = `dis-${list}-${v.replace(/\W+/g, "-")}`;
          return (
            <div className="fld check" key={v}>
              <input id={id} type="checkbox" checked={data.disabled[list].includes(v)} onChange={() => S.toggleDisabled(list, v)} />
              <label htmlFor={id}>{v}</label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Controls() {
  const st = S.useAppState();
  return (
    <>
      <Card title="Signed in as">
        <fieldset className="plainset radios"><legend className="sr-only">Persona</legend>
          {PERSONAS.map((p) => (
            <div className="fld check" key={p.id}>
              <input id={`ctl-${p.id}`} type="radio" name="persona" checked={st.persona === p.id} onChange={() => S.switchPersona(p.id)} />
              <label htmlFor={`ctl-${p.id}`}>{p.name} ({p.roleLabel})</label>
            </div>
          ))}
        </fieldset>
        <p className="hint">The same switch is in the top bar. Each persona has their own default template.</p>
      </Card>

      <Card title="How templates reach catalogers">
        <fieldset className="plainset radios"><legend className="sr-only">Assignment option</legend>
          <div className="fld check">
            <input id="mode-1" type="radio" name="mode" checked={st.data.mode === "option1"} onChange={() => S.setMode("option1")} />
            <label htmlFor="mode-1">Option 1: shared list, personal default (recommended)</label>
          </div>
          <div className="fld check">
            <input id="mode-3" type="radio" name="mode" checked={st.data.mode === "option3"} onChange={() => S.setMode("option3")} />
            <label htmlFor="mode-3">Option 3: a named template per cataloger, no default</label>
          </div>
        </fieldset>
        <p className="hint">Option 3 hides the My default column and the Set as my default action, and Add item opens with None selected. Option 2 is not built (R18).</p>
      </Card>

      <Card title="Disabled reference values (R15)">
        <p className="hint">A disabled value is no longer offered in menus. A template that uses it opens the form with that field blank and a message naming the value.</p>
        <DisableList title="Loan types" list="loanTypes" values={LOAN_TYPES} />
        <DisableList title="Locations" list="locations" values={LOCATIONS} />
        <DisableList title="Material types" list="materialTypes" values={MATERIAL_TYPES} />
      </Card>

      <Card title="Presentation">
        <div className="fld check">
          <input id="ctl-presenter" type="checkbox" checked={st.presenter} onChange={(e) => S.setPresenter(e.target.checked)} />
          <label htmlFor="ctl-presenter">Presenter mode: walkthrough bar and presenter notes, including the R10 note on Add item</label>
        </div>
        <div className="fld check">
          <input id="ctl-menu" type="checkbox" checked={!st.demoMenu} onChange={(e) => S.setDemoMenu(!e.target.checked)} />
          <label htmlFor="ctl-menu">Hide the Demo menu (the banner keeps a link to show it again)</label>
        </div>
        <button type="button" className="btn" onClick={S.resetDemo}>Reset demo</button>
      </Card>
    </>
  );
}
