import { useId, useState, type ReactNode } from "react";
import {
  CALL_NUMBER_TYPES, CIRC_NOTE_TYPES, EA_RELATIONSHIPS, FIELD_LABELS, ITEM_NOTE_TYPES, LOAN_TYPES, LOCATIONS,
  MATERIAL_TYPES, STAT_CODES,
} from "../domain/data";
import type { CircNoteType, DisabledValues, TemplateFields, TemplateKey } from "../domain/types";
import { Button, Checkbox, Select, TextField, type SelectOption } from "../stripes";

export type Change = <K extends TemplateKey>(key: K, value: TemplateFields[K]) => void;

/** "From template" tag. Its id goes into the control's aria-describedby, so it is announced, not only seen (R7). */
export const Tag = ({ id }: { id: string }) => <span className="tag" id={id}>From template</span>;

/** aria-describedby for a control: its tag, hint and error, in that order. */
export function describedBy(id: string, { tagged, hint, error }: { tagged?: boolean | undefined; hint?: boolean | undefined; error?: boolean | undefined }): string | undefined {
  return [tagged && `${id}-tag`, hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") || undefined;
}

const labelWithTag = (label: string, id: string, tagged: boolean | undefined) => (
  <>{label}{tagged && <Tag id={`${id}-tag`} />}</>
);
/** Stripes shows the error under the field; the id lets aria-describedby point at it (R11). */
const errorNode = (id: string, error: string | undefined) => (error ? <span id={`${id}-err`}>{error}</span> : undefined);
const hintNode = (id: string, hint: string | undefined) => (hint ? <div className="fieldhint" id={`${id}-hint`}>{hint}</div> : null);

/** Options for a reference list. Disabled values are hidden unless already chosen (R3, R15). */
function options(list: readonly string[], current: string, off: readonly string[], blank: string): SelectOption[] {
  return [
    { label: blank, value: "" },
    ...list.filter((v) => !off.includes(v) || v === current).map((v) => ({ value: v, label: off.includes(v) ? `${v} (disabled)` : v })),
  ];
}

interface TextProps {
  id: string; label: string; value: string; onChange: (v: string) => void;
  tagged?: boolean | undefined; required?: boolean | undefined; error?: string | undefined; hint?: string | undefined;
  endControl?: ReactNode;
}

/** A Stripes TextField with the tag, hint and error wired up. */
export function Text({ id, label, value, onChange, tagged, required, error, hint, endControl }: TextProps) {
  return (
    <div className={"fld" + (tagged ? " filled" : "")}>
      <TextField id={id} label={labelWithTag(label, id, tagged)} value={value} required={required} error={errorNode(id, error)}
        aria-describedby={describedBy(id, { tagged, hint: !!hint, error: !!error })} onChange={(e) => onChange(e.target.value)}
        {...(endControl ? { endControl } : {})} marginBottom0 />
      {hintNode(id, hint)}
    </div>
  );
}

interface ChoiceProps {
  id: string; label: string; value: string; onChange: (v: string) => void; dataOptions: SelectOption[];
  tagged?: boolean | undefined; required?: boolean | undefined; error?: string | undefined; hint?: string | undefined;
}

/** A Stripes Select with the tag, hint and error wired up. */
export function Choice({ id, label, value, onChange, dataOptions, tagged, required, error, hint }: ChoiceProps) {
  return (
    <div className={"fld" + (tagged ? " filled" : "")}>
      <Select id={id} label={labelWithTag(label, id, tagged)} value={value} required={required} error={errorNode(id, error)}
        aria-describedby={describedBy(id, { tagged, hint: !!hint, error: !!error })} dataOptions={dataOptions}
        onChange={(e) => onChange(e.target.value)} marginBottom0 />
      {hintNode(id, hint)}
    </div>
  );
}

interface TemplateFieldProps {
  k: TemplateKey;
  values: TemplateFields;
  onChange: Change;
  idPrefix: string;
  tagged?: boolean;
  required?: boolean;
  error?: string | undefined;
  disabled: DisabledValues;
  /** For a repeatable group alone in a section of the same name. */
  hideLegend?: boolean;
}

const SELECTS: Partial<Record<TemplateKey, { list: readonly string[]; off: keyof DisabledValues | null }>> = {
  materialType: { list: MATERIAL_TYPES, off: "materialTypes" },
  permLoan: { list: LOAN_TYPES, off: "loanTypes" },
  tempLoan: { list: LOAN_TYPES, off: "loanTypes" },
  callNumberType: { list: CALL_NUMBER_TYPES, off: null },
  permLocation: { list: LOCATIONS, off: "locations" },
  tempLocation: { list: LOCATIONS, off: "locations" },
};

/** One template field group, rendered the same way in the template editor and on Add item. */
export function TemplateField({ k, values, onChange, idPrefix, tagged, required, error, disabled, hideLegend }: TemplateFieldProps) {
  const id = `${idPrefix}-${k}`;
  const label = FIELD_LABELS[k];

  const sel = SELECTS[k];
  if (sel) {
    const v = values[k] as string;
    return (
      <Choice id={id} label={label} value={v} tagged={tagged} required={required} error={error} onChange={(x) => onChange(k, x)}
        dataOptions={options(sel.list, v, sel.off ? disabled[sel.off] : [], required ? "Select…" : "None")} />
    );
  }

  switch (k) {
    case "copyNumber": case "pieces": case "piecesDesc": case "callNumberPrefix": case "callNumberSuffix":
      return <Text id={id} label={label} value={values[k]} tagged={tagged} onChange={(x) => onChange(k, x)} />;
    case "suppress":
      return (
        <div className={"fld check" + (tagged ? " filled" : "")}>
          <Checkbox id={id} label={labelWithTag(label, id, tagged)} checked={values.suppress}
            aria-describedby={describedBy(id, { tagged })} onChange={(e) => onChange("suppress", e.target.checked)} />
        </div>
      );
    case "statCodes":
      return <PickList id={id} label={label} tagged={tagged} hideLegend={hideLegend} list={STAT_CODES} values={values.statCodes} onChange={(v) => onChange("statCodes", v)} />;
    case "adminNotes":
      return (
        <RowList id={id} label={label} tagged={tagged} hideLegend={hideLegend} addLabel="Add administrative note" rows={values.adminNotes}
          onChange={(rows) => onChange("adminNotes", rows)} blank={() => ""}
          render={(row, i, set) => (
            <TextField id={`${id}-${i}`} aria-label={`Administrative note ${i + 1}`} value={row} onChange={(e) => set(e.target.value)} marginBottom0 />
          )} />
      );
    case "itemNotes":
      return (
        <RowList id={id} label={label} tagged={tagged} hideLegend={hideLegend} addLabel="Add note" rows={values.itemNotes}
          onChange={(rows) => onChange("itemNotes", rows)} blank={() => ({ type: "Note", text: "", staffOnly: false })}
          render={(row, i, set) => (
            <>
              <Select id={`${id}-${i}-type`} aria-label={`Note type, item note ${i + 1}`} value={row.type} marginBottom0
                dataOptions={ITEM_NOTE_TYPES.map((t) => ({ label: t, value: t }))} onChange={(e) => set({ ...row, type: e.target.value })} />
              <TextField id={`${id}-${i}-text`} aria-label={`Note, item note ${i + 1}`} value={row.text} marginBottom0
                onChange={(e) => set({ ...row, text: e.target.value })} />
              <Checkbox id={`${id}-${i}-staff`} label="Staff only" aria-label={`Staff only, item note ${i + 1}`} checked={row.staffOnly}
                onChange={(e) => set({ ...row, staffOnly: e.target.checked })} />
            </>
          )} />
      );
    case "circNotes":
      return (
        <RowList id={id} label={label} tagged={tagged} hideLegend={hideLegend} addLabel="Add check in / check out note" rows={values.circNotes}
          onChange={(rows) => onChange("circNotes", rows)} blank={() => ({ type: "Check in" as CircNoteType, text: "", staffOnly: true })}
          render={(row, i, set) => (
            <>
              <Select id={`${id}-${i}-type`} aria-label={`Note type, circulation note ${i + 1}`} value={row.type} marginBottom0
                dataOptions={CIRC_NOTE_TYPES.map((t) => ({ label: t, value: t }))}
                onChange={(e) => set({ ...row, type: e.target.value === "Check out" ? "Check out" : "Check in" })} />
              <TextField id={`${id}-${i}-text`} aria-label={`Note, circulation note ${i + 1}`} value={row.text} marginBottom0
                onChange={(e) => set({ ...row, text: e.target.value })} />
              <Checkbox id={`${id}-${i}-staff`} label="Staff only" aria-label={`Staff only, circulation note ${i + 1}`} checked={row.staffOnly}
                onChange={(e) => set({ ...row, staffOnly: e.target.checked })} />
            </>
          )} />
      );
    case "electronicAccess":
      return (
        <RowList id={id} label={label} tagged={tagged} hideLegend={hideLegend} addLabel="Add electronic access" rows={values.electronicAccess}
          onChange={(rows) => onChange("electronicAccess", rows)} blank={() => ({ relationship: "Resource", uri: "", linkText: "" })}
          render={(row, i, set) => (
            <>
              <Select id={`${id}-${i}-rel`} aria-label={`Relationship, electronic access ${i + 1}`} value={row.relationship} marginBottom0
                dataOptions={EA_RELATIONSHIPS.map((t) => ({ label: t, value: t }))} onChange={(e) => set({ ...row, relationship: e.target.value })} />
              <TextField id={`${id}-${i}-uri`} aria-label={`URI, electronic access ${i + 1}`} value={row.uri} marginBottom0
                onChange={(e) => set({ ...row, uri: e.target.value })} />
              <TextField id={`${id}-${i}-link`} aria-label={`Link text, electronic access ${i + 1}`} value={row.linkText} marginBottom0
                onChange={(e) => set({ ...row, linkText: e.target.value })} />
            </>
          )} />
      );
    default:
      return null;
  }
}

/** hidden: the section heading already says the same, so the legend is kept for screen readers only. */
function Legend({ id, label, tagged, hidden }: { id: string; label: string; tagged?: boolean | undefined; hidden?: boolean | undefined }) {
  const tag = tagged ? <Tag id={`${id}-tag`} /> : null;
  if (hidden) return <><legend className="sr-only">{label}</legend>{tag && <div className="tagline">{tag}</div>}</>;
  return <legend className="legend">{label}{tag}</legend>;
}

interface RowListProps<T> {
  id: string; label: string; tagged?: boolean | undefined; hideLegend?: boolean | undefined; addLabel: string; rows: T[];
  onChange: (rows: T[]) => void; blank: () => T;
  render: (row: T, i: number, set: (v: T) => void) => ReactNode;
}

/** A repeatable group (notes, electronic access) with Add and Remove, laid out like Stripes' RepeatableField. */
function RowList<T>({ id, label, tagged, hideLegend, addLabel, rows, onChange, blank, render }: RowListProps<T>) {
  return (
    <fieldset className={"fld rows" + (tagged ? " filled" : "")} id={id} aria-describedby={tagged ? `${id}-tag` : undefined}>
      <Legend id={id} label={label} tagged={tagged} hidden={hideLegend} />
      {rows.length === 0 && <div className="fieldhint">None</div>}
      {rows.map((row, i) => (
        <div className="rowline" key={i}>
          {render(row, i, (v) => onChange(rows.map((r, j) => (j === i ? v : r))))}
          <Button marginBottom0 aria-label={`Remove ${label.toLowerCase()} ${i + 1}`}
            onClick={() => onChange(rows.filter((_, j) => j !== i))}>Remove</Button>
        </div>
      ))}
      <Button marginBottom0 onClick={() => onChange([...rows, blank()])}>{addLabel}</Button>
    </fieldset>
  );
}

/** Multi-value pick from a reference list, never typed (R3). */
function PickList({ id, label, tagged, hideLegend, list, values, onChange }: {
  id: string; label: string; tagged?: boolean | undefined; hideLegend?: boolean | undefined; list: readonly string[]; values: string[]; onChange: (v: string[]) => void;
}) {
  const [pick, setPick] = useState("");
  const selId = useId();
  const left = list.filter((v) => !values.includes(v));
  return (
    <fieldset className={"fld rows" + (tagged ? " filled" : "")} id={id} aria-describedby={tagged ? `${id}-tag` : undefined}>
      <Legend id={id} label={label} tagged={tagged} hidden={hideLegend} />
      {values.length === 0 && <div className="fieldhint">None</div>}
      {values.map((v) => (
        <div className="rowline" key={v}>
          <span className="chip">{v}</span>
          <Button marginBottom0 aria-label={`Remove statistical code ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}>Remove</Button>
        </div>
      ))}
      <div className="rowline">
        <Select id={selId} aria-label="Statistical code to add" value={pick} marginBottom0 onChange={(e) => setPick(e.target.value)}
          dataOptions={[{ label: "Choose a code…", value: "" }, ...left.map((v) => ({ label: v, value: v }))]} />
        <Button marginBottom0 disabled={!pick} onClick={() => { onChange([...values, pick]); setPick(""); }}>Add code</Button>
      </div>
    </fieldset>
  );
}
