import { useEffect, useRef, useState } from "react";
import { CopyInput, FieldShell, TemplateField } from "../../components/fields";
import { Dialog, ToastRegion } from "../../components/ui";
import { COPY_LABELS, DAMAGED_STATUSES } from "../../domain/data";
import { switchPreview } from "../../domain/logic";
import type { AddForm, CopyFields, FormErrorKey, TemplateKey } from "../../domain/types";
import * as S from "../../state/store";
import { holdingsLabel } from "./InstanceView";

const COPY_HINT = "Typed for each copy. A template never fills these.";

export function AddItemForm() {
  const st = S.useAppState();
  const { form, data } = st;
  const barcodeRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => { barcodeRef.current?.focus(); }, []);
  useEffect(() => {
    if (!form || Object.keys(form.errors).filter((k) => form.errors[k as FormErrorKey]).length === 0) return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [form?.errors]);
  if (!form) return null;

  const tf = (k: TemplateKey, required = false, hideLegend = false) => (
    <TemplateField key={k} k={k} values={form.values} onChange={S.editField} idPrefix="a" tagged={form.from[k] === true}
      required={required} hideLegend={hideLegend} error={k === "materialType" || k === "permLoan" ? form.errors[k] : undefined} disabled={data.disabled} />
  );
  const copy = (k: keyof CopyFields, after?: React.ReactNode) => (
    <CopyInput key={k} id={`a-${k}`} label={COPY_LABELS[k]} value={form.copy[k]} onChange={(v) => S.setCopyField(k, v)} after={after} />
  );
  const errorList = (Object.entries(form.errors) as [FormErrorKey, string | undefined][]).filter((e): e is [FormErrorKey, string] => !!e[1]);

  return (
    <form ref={formRef} onSubmit={(e) => { e.preventDefault(); S.saveItem(false); }} noValidate aria-labelledby="add-title">
      <h1 id="add-title">{form.savedHrid ? `Edit item · ${form.savedHrid}` : "Add item"}</h1>
      <p className="sub">{data.instance.title}, {data.instance.publication} · {holdingsLabel(data.holdings)}</p>
      <ToastRegion toast={st.toast} />

      <div className="card subheader">
        <TemplateMenu form={form} />
        {st.presenter && (
          <p className="presenter" role="note">
            <b>Today in FOLIO:</b> Save stays disabled until you change a field. <b>Here:</b> a pre-filled form can be saved right away (R10).
          </p>
        )}
        <div role="status" aria-live="polite">
          {form.notice && <p className="note">{form.notice}</p>}
          {form.warnings.map((w) => <p className="note" key={w}>{w}</p>)}
        </div>
      </div>

      {errorList.length > 0 && (
        <div className="errsum" role="alert">
          <b>The item was not saved. Please fix:</b>
          <ul>{errorList.map(([k, msg]) => <li key={k}><a href={`#a-${k}`}>{label(k)}: {msg}</a></li>)}</ul>
        </div>
      )}

      <div className="card">
        <p className="hint"><span aria-hidden="true">* </span>Required fields are marked with an asterisk and announced as required.</p>

        <Section title="Administrative data">
          <div className="row">
            {tf("suppress")}
            <ReadOnly label="Item HRID" value={form.savedHrid ?? "Assigned when you save"} />
          </div>
          <div className="row">
            <FieldShell id="a-barcode" label="Barcode" error={form.errors.barcode} hint={COPY_HINT}>
              {(d) => (
                <div className="withbtn">
                  <input ref={barcodeRef} id="a-barcode" type="text" value={form.barcode} aria-describedby={d}
                    aria-invalid={form.errors.barcode ? true : undefined} onChange={(e) => S.setBarcode(e.target.value)} />
                  <button type="button" className="btn sm" onClick={S.generateBarcode} aria-label="Generate barcode">Generate</button>
                </div>
              )}
            </FieldShell>
            {copy("accessionNumber", <button type="button" className="btn sm" onClick={S.generateAccession} aria-label="Generate accession number">Generate</button>)}
          </div>
          <div className="row">{copy("itemIdentifier")}{copy("formerIds")}</div>
          <div className="row">{tf("statCodes")}</div>
          <div className="row">{tf("adminNotes")}</div>
        </Section>

        <Section title="Item data">
          <div className="row">{tf("materialType", true)}{tf("callNumberType")}</div>
          <div className="row">{tf("callNumberPrefix")}{copy("callNumber")}{tf("callNumberSuffix")}</div>
          <div className="row">{tf("copyNumber")}{tf("pieces")}{tf("piecesDesc")}</div>
        </Section>

        <Section title="Enumeration data" hint={COPY_HINT}>
          <div className="row">{copy("enumeration")}{copy("chronology")}{copy("volume")}</div>
          <div className="row">{copy("yearCaption")}{copy("displaySummary")}</div>
        </Section>

        <Section title="Condition" hint={COPY_HINT}>
          <div className="row">
            {copy("missingPieces")}{copy("missingPiecesDate")}
            <FieldShell id="a-damagedStatus" label={COPY_LABELS.damagedStatus}>
              {(d) => (
                <select id="a-damagedStatus" value={form.copy.damagedStatus} aria-describedby={d} onChange={(e) => S.setCopyField("damagedStatus", e.target.value)}>
                  <option value="">None</option>
                  {DAMAGED_STATUSES.map((v) => <option key={v}>{v}</option>)}
                </select>
              )}
            </FieldShell>
          </div>
        </Section>

        <Section title="Item notes"><div className="row">{tf("itemNotes", false, true)}</div></Section>

        <Section title="Loan and availability">
          <div className="row">
            {tf("permLoan", true)}{tf("tempLoan")}
            <ReadOnly label="Status" value="Available (set by FOLIO)" />
          </div>
          <div className="row">{tf("circNotes")}</div>
        </Section>

        <Section title="Location" hint={`Leave blank so the item follows its holdings location (${data.holdings.location}).`}>
          <div className="row">{tf("permLocation")}{tf("tempLocation")}</div>
        </Section>

        <Section title="Electronic access"><div className="row">{tf("electronicAccess", false, true)}</div></Section>

        <div className="foot">
          <button type="button" className="btn" onClick={() => S.go({ name: "instance" })}>Cancel</button>
          <button type="button" className="btn" onClick={() => S.saveItem(true)}>Save &amp; keep editing</button>
          <button type="submit" className="btn fill">Save &amp; close</button>
        </div>
      </div>
      {st.pendingSwitch !== null && <SwitchDialog form={form} targetId={st.pendingSwitch} />}
    </form>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return <div className="fld"><div className="l">{label}</div><p className="ro">{value}</p></div>;
}

const label = (k: FormErrorKey) => ({ materialType: "Material type", permLoan: "Permanent loan type", barcode: "Barcode" })[k];

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  const id = "sec-" + title.toLowerCase().replace(/\W+/g, "-");
  return (
    <section aria-labelledby={id}>
      <h2 className="sec" id={id}>{title}</h2>
      {hint && <p className="hint">{hint}</p>}
      {children}
    </section>
  );
}

/** "Template" menu in the form subheader, with an info button (R6). */
function TemplateMenu({ form }: { form: AddForm }) {
  const { data, persona } = S.useAppState();
  const [info, setInfo] = useState(false);
  const option1 = data.mode === "option1";
  const myDefault = data.defaults[persona];
  return (
    <div className="tplmenu">
      <div className="tplrow">
        <label className="l" htmlFor="a-template">Template</label>
        <button type="button" className="info" aria-expanded={info} aria-controls={info ? "tpl-info" : undefined} onClick={() => setInfo((v) => !v)}>
          <span aria-hidden="true">i</span><span className="sr-only">About templates</span>
        </button>
      </div>
      <select id="a-template" value={form.tplId} onChange={(e) => S.requestSwitch(e.target.value)} aria-describedby="tpl-info-short">
        <option value="">None</option>
        {data.templates.map((t) => (
          <option key={t.id} value={t.id}>{t.name}{option1 && t.id === myDefault ? " (my default)" : ""}</option>
        ))}
      </select>
      <p className="hint" id="tpl-info-short">
        {option1 ? "Your default template opens automatically. Choose another, or None for a blank form." : "Pick your template here. There is no default under option 3."}
      </p>
      {info && (
        <p className="infobox" id="tpl-info">
          A template fills the form with values a cataloging manager saved once. Fields it filled say "From template".
          Every value stays editable. Barcode, enumeration and other copy-specific fields are never filled.
        </p>
      )}
    </div>
  );
}

/** Asks before replacing values the cataloger typed, and says exactly what each choice does (R8). */
function SwitchDialog({ form, targetId }: { form: AddForm; targetId: string }) {
  const { data } = S.useAppState();
  const name = targetId === "" ? "None" : data.templates.find((t) => t.id === targetId)?.name ?? "the template";
  const kept = switchPreview(form).kept;
  const list = kept.join(", ");
  return (
    <Dialog title="Switch template?" onCancel={S.cancelSwitch} returnFocusId="a-template"
      footer={<>
        <button type="button" className="btn" onClick={S.cancelSwitch}>Cancel</button>
        <button type="button" className="btn" data-autofocus onClick={() => S.confirmSwitch(targetId, "untouched")}>Keep my values</button>
        <button type="button" className="btn fill" onClick={() => S.confirmSwitch(targetId, "all")}>Apply template</button>
      </>}>
      <p>You changed: <b>{list}</b>.</p>
      <ul className="choices">
        <li><b>Keep my values:</b> keeps {list} as you typed {kept.length === 1 ? "it" : "them"} and {targetId === "" ? "clears every other template field" : `fills every other field from "${name}"`}.</li>
        <li><b>Apply template:</b> {targetId === "" ? "clears every template field" : `replaces every template field with "${name}"`}, including {list}.</li>
      </ul>
      <p className="hint">Barcode, accession number and the other copy-specific fields stay as they are either way.</p>
    </Dialog>
  );
}
