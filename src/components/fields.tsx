import { useId, useState, type ReactNode } from "react";
import {
  CALL_NUMBER_TYPES, CIRC_NOTE_TYPES, EA_RELATIONSHIPS, FIELD_LABELS, ITEM_NOTE_TYPES, LOAN_TYPES, LOCATIONS,
  MATERIAL_TYPES, STAT_CODES,
} from "../domain/data";
import type { CircNoteType, DisabledValues, TemplateFields, TemplateKey } from "../domain/types";

export type Change = <K extends TemplateKey>(key: K, value: TemplateFields[K]) => void;

interface FieldShellProps {
  id: string;
  label: string;
  required?: boolean;
  tagged?: boolean;
  error?: string | undefined;
  hint?: string;
  children: (describedBy: string | undefined) => ReactNode;
}

/** Label, "From template" tag, hint and error, wired to the control with aria-describedby (R7, R11). */
export function FieldShell({ id, label, required, tagged, error, hint, children }: FieldShellProps) {
  const tagId = `${id}-tag`, errId = `${id}-err`, hintId = `${id}-hint`;
  const describedBy = [tagged && tagId, hint && hintId, error && errId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={"fld" + (tagged ? " filled" : "")}>
      <label className="l" htmlFor={id}>
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
        {required && <span className="sr-only"> (required)</span>}
        {tagged && <span className="tag" id={tagId}>From template</span>}
      </label>
      {children(describedBy)}
      {hint && <div className="hint" id={hintId}>{hint}</div>}
      {error && <div className="err" id={errId}>{error}</div>}
    </div>
  );
}

/** Options for a reference list. Disabled values are hidden unless already chosen (R3, R15). */
function Options({ list, current, off, blank }: { list: readonly string[]; current: string; off: readonly string[]; blank: string }) {
  return (
    <>
      <option value="">{blank}</option>
      {list.filter((v) => !off.includes(v) || v === current).map((v) => (
        <option key={v} value={v}>{off.includes(v) ? `${v} (disabled)` : v}</option>
      ))}
    </>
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
  const shell = (control: (d: string | undefined) => ReactNode, hint?: string) => (
    <FieldShell id={id} label={label} required={required} tagged={tagged} error={error} {...(hint ? { hint } : {})}>{control}</FieldShell>
  );

  const sel = SELECTS[k];
  if (sel) {
    const v = values[k] as string;
    return shell((d) => (
      <select id={id} className={tagged ? "ft" : ""} value={v} aria-describedby={d} aria-invalid={error ? true : undefined}
        required={required} onChange={(e) => onChange(k, e.target.value)}>
        <Options list={sel.list} current={v} off={sel.off ? disabled[sel.off] : []} blank={required ? "Select…" : "None"} />
      </select>
    ));
  }

  switch (k) {
    case "copyNumber": case "pieces": case "piecesDesc": case "callNumberPrefix": case "callNumberSuffix":
      return shell((d) => (
        <input id={id} type="text" className={tagged ? "ft" : ""} value={values[k]} aria-describedby={d}
          onChange={(e) => onChange(k, e.target.value)} />
      ));
    case "suppress":
      return (
        <div className={"fld check" + (tagged ? " filled" : "")}>
          <input id={id} type="checkbox" checked={values.suppress} aria-describedby={tagged ? `${id}-tag` : undefined}
            onChange={(e) => onChange("suppress", e.target.checked)} />
          <label htmlFor={id}>{label}</label>
          {tagged && <span className="tag" id={`${id}-tag`}>From template</span>}
        </div>
      );
    case "statCodes":
      return <PickList id={id} label={label} tagged={tagged} hideLegend={hideLegend} list={STAT_CODES} values={values.statCodes} onChange={(v) => onChange("statCodes", v)} />;
    case "adminNotes":
      return (
        <RowList id={id} label={label} tagged={tagged} hideLegend={hideLegend} addLabel="Add administrative note" rows={values.adminNotes}
          onChange={(rows) => onChange("adminNotes", rows)} blank={() => ""}
          render={(row, i, set) => (
            <input type="text" aria-label={`Administrative note ${i + 1}`} value={row} onChange={(e) => set(e.target.value)} />
          )} />
      );
    case "itemNotes":
      return (
        <RowList id={id} label={label} tagged={tagged} hideLegend={hideLegend} addLabel="Add note" rows={values.itemNotes}
          onChange={(rows) => onChange("itemNotes", rows)} blank={() => ({ type: "Note", text: "", staffOnly: false })}
          render={(row, i, set) => (
            <>
              <select aria-label={`Note type, item note ${i + 1}`} value={row.type} onChange={(e) => set({ ...row, type: e.target.value })}>
                {ITEM_NOTE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <input type="text" aria-label={`Note, item note ${i + 1}`} value={row.text} onChange={(e) => set({ ...row, text: e.target.value })} />
              <StaffOnly checked={row.staffOnly} label={`Staff only, item note ${i + 1}`} onChange={(staffOnly) => set({ ...row, staffOnly })} />
            </>
          )} />
      );
    case "circNotes":
      return (
        <RowList id={id} label={label} tagged={tagged} hideLegend={hideLegend} addLabel="Add check in / check out note" rows={values.circNotes}
          onChange={(rows) => onChange("circNotes", rows)} blank={() => ({ type: "Check in" as CircNoteType, text: "", staffOnly: true })}
          render={(row, i, set) => (
            <>
              <select aria-label={`Note type, circulation note ${i + 1}`} value={row.type}
                onChange={(e) => set({ ...row, type: e.target.value === "Check out" ? "Check out" : "Check in" })}>
                {CIRC_NOTE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <input type="text" aria-label={`Note, circulation note ${i + 1}`} value={row.text} onChange={(e) => set({ ...row, text: e.target.value })} />
              <StaffOnly checked={row.staffOnly} label={`Staff only, circulation note ${i + 1}`} onChange={(staffOnly) => set({ ...row, staffOnly })} />
            </>
          )} />
      );
    case "electronicAccess":
      return (
        <RowList id={id} label={label} tagged={tagged} hideLegend={hideLegend} addLabel="Add electronic access" rows={values.electronicAccess}
          onChange={(rows) => onChange("electronicAccess", rows)} blank={() => ({ relationship: "Resource", uri: "", linkText: "" })}
          render={(row, i, set) => (
            <>
              <select aria-label={`Relationship, electronic access ${i + 1}`} value={row.relationship} onChange={(e) => set({ ...row, relationship: e.target.value })}>
                {EA_RELATIONSHIPS.map((t) => <option key={t}>{t}</option>)}
              </select>
              <input type="text" aria-label={`URI, electronic access ${i + 1}`} value={row.uri} onChange={(e) => set({ ...row, uri: e.target.value })} />
              <input type="text" aria-label={`Link text, electronic access ${i + 1}`} value={row.linkText} onChange={(e) => set({ ...row, linkText: e.target.value })} />
            </>
          )} />
      );
    default:
      return null;
  }
}

/** hidden: the section heading already says the same, so the legend is kept for screen readers only. */
function Legend({ id, label, tagged, hidden }: { id: string; label: string; tagged?: boolean | undefined; hidden?: boolean | undefined }) {
  const tag = tagged ? <span className="tag" id={`${id}-tag`}>From template</span> : null;
  if (hidden) return <><legend className="sr-only">{label}</legend>{tag && <div className="tagline">{tag}</div>}</>;
  return <legend className="l">{label}{tag}</legend>;
}

function StaffOnly({ checked, label, onChange }: { checked: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <label className="inline">
      <input type="checkbox" checked={checked} aria-label={label} onChange={(e) => onChange(e.target.checked)} /> Staff only
    </label>
  );
}

interface RowListProps<T> {
  id: string; label: string; tagged?: boolean | undefined; hideLegend?: boolean | undefined; addLabel: string; rows: T[];
  onChange: (rows: T[]) => void; blank: () => T;
  render: (row: T, i: number, set: (v: T) => void) => ReactNode;
}

/** A repeatable group (notes, electronic access) with Add and Remove buttons. */
function RowList<T>({ id, label, tagged, hideLegend, addLabel, rows, onChange, blank, render }: RowListProps<T>) {
  return (
    <fieldset className={"fld rows" + (tagged ? " filled" : "")} id={id} aria-describedby={tagged ? `${id}-tag` : undefined}>
      <Legend id={id} label={label} tagged={tagged} hidden={hideLegend} />
      {rows.length === 0 && <div className="hint">None</div>}
      {rows.map((row, i) => (
        <div className="rowline" key={i}>
          {render(row, i, (v) => onChange(rows.map((r, j) => (j === i ? v : r))))}
          <button type="button" className="btn sm" aria-label={`Remove ${label.toLowerCase()} ${i + 1}`}
            onClick={() => onChange(rows.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      <button type="button" className="btn sm" onClick={() => onChange([...rows, blank()])}>{addLabel}</button>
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
      {values.length === 0 && <div className="hint">None</div>}
      {values.map((v) => (
        <div className="rowline" key={v}>
          <span className="chip">{v}</span>
          <button type="button" className="btn sm" aria-label={`Remove statistical code ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}>Remove</button>
        </div>
      ))}
      <div className="rowline">
        <label className="sr-only" htmlFor={selId}>Statistical code to add</label>
        <select id={selId} value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">Choose a code…</option>
          {left.map((v) => <option key={v}>{v}</option>)}
        </select>
        <button type="button" className="btn sm" disabled={!pick} onClick={() => { onChange([...values, pick]); setPick(""); }}>Add code</button>
      </div>
    </fieldset>
  );
}

/** A plain text input for copy-specific fields on Add item. Never pre-filled (R4). */
export function CopyInput({ id, label, value, onChange, after }: {
  id: string; label: string; value: string; onChange: (v: string) => void; after?: ReactNode;
}) {
  return (
    <FieldShell id={id} label={label}>
      {(d) => (
        <div className="withbtn">
          <input id={id} type="text" value={value} aria-describedby={d} onChange={(e) => onChange(e.target.value)} />
          {after}
        </div>
      )}
    </FieldShell>
  );
}
