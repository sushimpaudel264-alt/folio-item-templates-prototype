import { useEffect, useRef } from "react";
import { FieldShell, TemplateField } from "../../components/fields";
import type { TemplateKey } from "../../domain/types";
import * as S from "../../state/store";

/** The template editor's sections, in the order of FOLIO's Item form. */
export const EDITOR_SECTIONS: readonly { title: string; keys: readonly TemplateKey[]; hint?: string }[] = [
  { title: "Administrative data", keys: ["suppress", "statCodes", "adminNotes"] },
  { title: "Item data", keys: ["materialType", "callNumberType", "callNumberPrefix", "callNumberSuffix", "copyNumber", "pieces", "piecesDesc"],
    hint: "The call number itself is never saved in a template; only its type, prefix and suffix." },
  { title: "Item notes", keys: ["itemNotes"] },
  { title: "Loan and availability", keys: ["permLoan", "tempLoan", "circNotes"] },
  { title: "Location", keys: ["permLocation", "tempLocation"], hint: "Usually left blank, so the item follows its holdings location." },
  { title: "Electronic access", keys: ["electronicAccess"], hint: "Rarely needed for physical items." },
];

export const NEVER_IN_TEMPLATE =
  "Never saved in a template: barcode, accession number, item identifier, former identifiers, HRID, call number, enumeration, chronology, volume, year and caption, display summary, condition (missing pieces, damaged status), status, bound-with titles and the holdings link.";

export function TemplateEditor() {
  const { draft, data } = S.useAppState();
  const nameRef = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (S.hasNavigated()) heading.current?.focus(); }, []);
  useEffect(() => { if (draft?.nameError) nameRef.current?.focus(); }, [draft?.nameError]);
  if (!draft) return null;

  return (
    <form onSubmit={(e) => { e.preventDefault(); S.saveDraft(); }} noValidate>
      <h1 ref={heading} tabIndex={-1}>{draft.id ? "Edit" : "Create"} item template</h1>
      <p className="sub">Settings › Inventory › Templates › Item templates</p>
      <div className="card">
        <div className="black" role="note">{NEVER_IN_TEMPLATE}</div>
        <h2 className="sec">Template information</h2>
        <div className="row">
          <FieldShell id="e-name" label="Name" required error={draft.nameError || undefined}>
            {(d) => (
              <input ref={nameRef} id="e-name" type="text" value={draft.name} required aria-required="true"
                aria-invalid={draft.nameError ? true : undefined} aria-describedby={d}
                onChange={(e) => S.updateDraft({ name: e.target.value, nameError: "" })} />
            )}
          </FieldShell>
          <FieldShell id="e-desc" label="Description">
            {(d) => <input id="e-desc" type="text" value={draft.desc} aria-describedby={d} onChange={(e) => S.updateDraft({ desc: e.target.value })} />}
          </FieldShell>
        </div>
        {EDITOR_SECTIONS.map((sec, i) => (
          <section key={sec.title} aria-labelledby={`es-${i}`}>
            <h2 className="sec" id={`es-${i}`}>{sec.title}</h2>
            {sec.hint && <p className="hint">{sec.hint}</p>}
            <div className="row">
              {sec.keys.map((k) => (
                <TemplateField key={k} k={k} values={draft} onChange={S.setDraftField} idPrefix="e" disabled={data.disabled}
                  hideLegend={sec.keys.length === 1} />
              ))}
            </div>
          </section>
        ))}
        <p className="hint">Only Name is required. Save just the values worth repeating and leave the rest blank. Material type and permanent loan type are still required when an item is saved.</p>
        <div className="foot">
          <button type="button" className="btn" onClick={() => S.go({ name: "settings" })}>Cancel</button>
          <button type="submit" className="btn fill">Save &amp; close</button>
        </div>
      </div>
    </form>
  );
}
