import { useEffect, useRef, useState, type ReactNode } from "react";
import { Choice, TemplateField, Text } from "../../components/fields";
import { Dialog, PageHeading, Section } from "../../components/ui";
import { COPY_LABELS, DAMAGED_STATUSES } from "../../domain/data";
import { switchPreview } from "../../domain/logic";
import type { AddForm, CopyFields, FormErrorKey, TemplateKey } from "../../domain/types";
import * as S from "../../state/store";
import { AccordionSet, Button, Col, KeyValue, MessageBanner, Pane, PaneFooter, Paneset, Row, Select } from "../../stripes";
import { holdingsLabel } from "./InstanceView";

const COPY_HINT = "Typed for each copy. A template never fills these.";

export function AddItemForm() {
  const st = S.useAppState();
  const { form, data } = st;
  const formRef = useRef<HTMLFormElement>(null);
  // The cursor starts in Barcode, as on FOLIO's Add item form.
  useEffect(() => focusWhenShown("a-barcode"), []);
  useEffect(() => {
    if (!form || Object.keys(form.errors).filter((k) => form.errors[k as FormErrorKey]).length === 0) return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [form?.errors]);
  if (!form) return null;

  const tf = (k: TemplateKey, required = false, hideLegend = false) => (
    <TemplateField key={k} k={k} values={form.values} onChange={S.editField} idPrefix="a" tagged={form.from[k] === true}
      required={required} hideLegend={hideLegend} error={k === "materialType" || k === "permLoan" ? form.errors[k] : undefined} disabled={data.disabled} />
  );
  const copy = (k: keyof CopyFields) => (
    <Text key={k} id={`a-${k}`} label={COPY_LABELS[k]} value={form.copy[k]} onChange={(v) => S.setCopyField(k, v)} />
  );
  const errorList = (Object.entries(form.errors) as [FormErrorKey, string | undefined][]).filter((e): e is [FormErrorKey, string] => !!e[1]);
  const title = form.savedHrid ? `Edit item · ${form.savedHrid}` : "Add item";
  const cancel = () => S.go({ name: "instance" });

  return (
    <form ref={formRef} className="fullform" onSubmit={(e) => { e.preventDefault(); S.saveItem(false); }} noValidate aria-label={title}>
      <Paneset>
        <Pane id="add-item" defaultWidth="fill" paneTitle={title} paneSub={holdingsLabel(data.holdings)} dismissible onClose={cancel}
          footer={<PaneFooter
            renderStart={<Button buttonStyle="default mega" marginBottom0 onClick={cancel}>Cancel</Button>}
            renderEnd={<>
              <Button buttonStyle="default mega" marginBottom0 onClick={() => S.saveItem(true)}>Save &amp; keep editing</Button>
              <Button buttonStyle="primary mega" type="submit" marginBottom0>Save &amp; close</Button>
            </>} />}>
          <div className="formbody">
            <PageHeading focusOnArrive={false}>{title}</PageHeading>
            <p className="lead">Instance: {data.instance.title}, {data.instance.publication} · {holdingsLabel(data.holdings)}</p>

            <div className="subheader">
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
              <MessageBanner type="error" aria-live="assertive">
                <b>The item was not saved. Please fix:</b>
                <ul className="errlist">{errorList.map(([k, msg]) => <li key={k}><a href={`#a-${k}`}>{label(k)}: {msg}</a></li>)}</ul>
              </MessageBanner>
            )}

            <p className="fieldhint"><span aria-hidden="true">* </span>Required fields are marked with an asterisk and announced as required.</p>

            <AccordionSet>
              <Section id="sec-admin" title="Administrative data">
                <Row className="fieldrow">
                  <Col xs={12} md={4}>{tf("suppress")}</Col>
                  <Col xs={12} md={4}><KeyValue label="Item HRID" value={form.savedHrid ?? "Assigned when you save"} /></Col>
                </Row>
                <Row className="fieldrow">
                  <Col xs={12} md={6}>
                    <WithButton button={<Button marginBottom0 onClick={S.generateBarcode} aria-label="Generate barcode">Generate</Button>}>
                      <Text id="a-barcode" label="Barcode" value={form.barcode} error={form.errors.barcode} hint={COPY_HINT}
                        onChange={S.setBarcode} />
                    </WithButton>
                  </Col>
                  <Col xs={12} md={6}>
                    <WithButton button={<Button marginBottom0 onClick={S.generateAccession} aria-label="Generate accession number">Generate</Button>}>
                      {copy("accessionNumber")}
                    </WithButton>
                  </Col>
                </Row>
                <Row className="fieldrow"><Col xs={12} md={6}>{copy("itemIdentifier")}</Col><Col xs={12} md={6}>{copy("formerIds")}</Col></Row>
                <Row className="fieldrow"><Col xs={12}>{tf("statCodes")}</Col></Row>
                <Row className="fieldrow"><Col xs={12}>{tf("adminNotes")}</Col></Row>
              </Section>

              <Section id="sec-item" title="Item data">
                <Row className="fieldrow"><Col xs={6}>{tf("materialType", true)}</Col><Col xs={6}>{tf("callNumberType")}</Col></Row>
                <Row className="fieldrow"><Col xs={4}>{tf("callNumberPrefix")}</Col><Col xs={4}>{copy("callNumber")}</Col><Col xs={4}>{tf("callNumberSuffix")}</Col></Row>
                <Row className="fieldrow"><Col xs={4}>{tf("copyNumber")}</Col><Col xs={4}>{tf("pieces")}</Col><Col xs={4}>{tf("piecesDesc")}</Col></Row>
              </Section>

              <Section id="sec-enum" title="Enumeration data" hint={COPY_HINT}>
                <Row className="fieldrow"><Col xs={4}>{copy("enumeration")}</Col><Col xs={4}>{copy("chronology")}</Col><Col xs={4}>{copy("volume")}</Col></Row>
                <Row className="fieldrow"><Col xs={6}>{copy("yearCaption")}</Col><Col xs={6}>{copy("displaySummary")}</Col></Row>
              </Section>

              <Section id="sec-condition" title="Condition" hint={COPY_HINT}>
                <Row className="fieldrow">
                  <Col xs={4}>{copy("missingPieces")}</Col>
                  <Col xs={4}>{copy("missingPiecesDate")}</Col>
                  <Col xs={4}>
                    <Choice id="a-damagedStatus" label={COPY_LABELS.damagedStatus} value={form.copy.damagedStatus}
                      dataOptions={[{ label: "None", value: "" }, ...DAMAGED_STATUSES.map((v) => ({ label: v, value: v }))]}
                      onChange={(v) => S.setCopyField("damagedStatus", v)} />
                  </Col>
                </Row>
              </Section>

              <Section id="sec-notes" title="Item notes"><Row className="fieldrow"><Col xs={12}>{tf("itemNotes", false, true)}</Col></Row></Section>

              <Section id="sec-loan" title="Loan and availability">
                <Row className="fieldrow">
                  <Col xs={4}>{tf("permLoan", true)}</Col>
                  <Col xs={4}>{tf("tempLoan")}</Col>
                  <Col xs={4}><KeyValue label="Status" value="Available (set by FOLIO)" /></Col>
                </Row>
                <Row className="fieldrow"><Col xs={12}>{tf("circNotes")}</Col></Row>
              </Section>

              <Section id="sec-location" title="Location" hint={`Leave blank so the item follows its holdings location (${data.holdings.location}).`}>
                <Row className="fieldrow"><Col xs={6}>{tf("permLocation")}</Col><Col xs={6}>{tf("tempLocation")}</Col></Row>
              </Section>

              <Section id="sec-ea" title="Electronic access"><Row className="fieldrow"><Col xs={12}>{tf("electronicAccess", false, true)}</Col></Row></Section>
            </AccordionSet>
          </div>
        </Pane>
      </Paneset>
      {st.pendingSwitch !== null && <SwitchDialog form={form} targetId={st.pendingSwitch} />}
    </form>
  );
}

/** Stripes Panes show their content a few frames after mounting, so focus waits until the field is there. */
function focusWhenShown(id: string): () => void {
  let frame = 0, tries = 0;
  const attempt = () => {
    const el = document.getElementById(id);
    if (el) { el.focus(); return; }
    if (++tries < 60) frame = requestAnimationFrame(attempt);
  };
  frame = requestAnimationFrame(attempt);
  return () => cancelAnimationFrame(frame);
}

function WithButton({ children, button }: { children: ReactNode; button: ReactNode }) {
  return <div className="withbtn"><div className="grow">{children}</div><div className="btncell">{button}</div></div>;
}

const label = (k: FormErrorKey) => ({ materialType: "Material type", permLoan: "Permanent loan type", barcode: "Barcode" })[k];

/** "Template" menu in the form subheader, with an info button (R6). */
function TemplateMenu({ form }: { form: AddForm }) {
  const { data, persona } = S.useAppState();
  const [info, setInfo] = useState(false);
  const option1 = data.mode === "option1";
  const myDefault = data.defaults[persona];
  return (
    <div className="tplmenu">
      <div className="tplselect">
        <Select id="a-template" label="Template" value={form.tplId} aria-describedby="tpl-info-short" marginBottom0
          onChange={(e) => S.requestSwitch(e.target.value)}
          dataOptions={[
            { label: "None", value: "" },
            ...data.templates.map((t) => ({ value: t.id, label: `${t.name}${option1 && t.id === myDefault ? " (my default)" : ""}` })),
          ]} />
        <button type="button" className="infobtn" aria-expanded={info} aria-controls={info ? "tpl-info" : undefined} onClick={() => setInfo((v) => !v)}>
          <span aria-hidden="true">i</span><span className="sr-only">About templates</span>
        </button>
      </div>
      <p className="fieldhint" id="tpl-info-short">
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
        <Button buttonStyle="primary" marginBottom0 onClick={() => S.confirmSwitch(targetId, "all")}>Apply template</Button>
        <Button data-autofocus marginBottom0 onClick={() => S.confirmSwitch(targetId, "untouched")}>Keep my values</Button>
        <Button marginBottom0 onClick={S.cancelSwitch}>Cancel</Button>
      </>}>
      <p>You changed: <b>{list}</b>.</p>
      <ul className="choices">
        <li><b>Keep my values:</b> keeps {list} as you typed {kept.length === 1 ? "it" : "them"} and {targetId === "" ? "clears every other template field" : `fills every other field from "${name}"`}.</li>
        <li><b>Apply template:</b> {targetId === "" ? "clears every template field" : `replaces every template field with "${name}"`}, including {list}.</li>
      </ul>
      <p className="fieldhint">Barcode, accession number and the other copy-specific fields stay as they are either way.</p>
    </Dialog>
  );
}
