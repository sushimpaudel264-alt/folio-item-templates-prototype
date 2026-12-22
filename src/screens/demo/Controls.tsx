import { Block } from "../../components/ui";
import { LOAN_TYPES, LOCATIONS, MATERIAL_TYPES, PERSONAS } from "../../domain/data";
import type { DisabledValues } from "../../domain/types";
import * as S from "../../state/store";
import { Button, Checkbox, RadioButton } from "../../stripes";

function DisableList({ title, list, values }: { title: string; list: keyof DisabledValues; values: readonly string[] }) {
  const { data } = S.useAppState();
  return (
    <fieldset className="plainset">
      <legend className="legend">{title}</legend>
      <div className="checks">
        {values.map((v) => (
          <Checkbox key={v} id={`dis-${list}-${v.replace(/\W+/g, "-")}`} label={v} checked={data.disabled[list].includes(v)}
            onChange={() => S.toggleDisabled(list, v)} />
        ))}
      </div>
    </fieldset>
  );
}

export function Controls() {
  const st = S.useAppState();
  return (
    <>
      <Block title="Signed in as">
        <fieldset className="plainset"><legend className="sr-only">Persona</legend>
          {PERSONAS.map((p) => (
            <RadioButton key={p.id} id={`ctl-${p.id}`} name="persona" label={`${p.name} (${p.roleLabel})`} checked={st.persona === p.id}
              onChange={() => S.switchPersona(p.id)} />
          ))}
        </fieldset>
        <p className="fieldhint">The same switch is in the top bar. Each persona has their own default template.</p>
      </Block>

      <Block title="How templates reach catalogers">
        <fieldset className="plainset"><legend className="sr-only">Assignment option</legend>
          <RadioButton id="mode-1" name="mode" label="Option 1: shared list, personal default (recommended)" checked={st.data.mode === "option1"}
            onChange={() => S.setMode("option1")} />
          <RadioButton id="mode-3" name="mode" label="Option 3: a named template per cataloger, no default" checked={st.data.mode === "option3"}
            onChange={() => S.setMode("option3")} />
        </fieldset>
        <p className="fieldhint">Option 3 hides the My default column and the Set as my default action, and Add item opens with None selected. Option 2 is not built (R18).</p>
      </Block>

      <Block title="Disabled reference values (R15)">
        <p className="fieldhint">A disabled value is no longer offered in menus. A template that uses it opens the form with that field blank and a message naming the value.</p>
        <DisableList title="Loan types" list="loanTypes" values={LOAN_TYPES} />
        <DisableList title="Locations" list="locations" values={LOCATIONS} />
        <DisableList title="Material types" list="materialTypes" values={MATERIAL_TYPES} />
      </Block>

      <Block title="Presentation">
        <Checkbox id="ctl-presenter" label="Presenter mode: walkthrough bar and presenter notes, including the R10 note on Add item" checked={st.presenter}
          onChange={(e) => S.setPresenter(e.target.checked)} />
        <Checkbox id="ctl-menu" label="Hide the Demo menu (the banner keeps a link to show it again)" checked={!st.demoMenu}
          onChange={(e) => S.setDemoMenu(!e.target.checked)} />
        <Button onClick={S.resetDemo}>Reset demo</Button>
      </Block>
    </>
  );
}
