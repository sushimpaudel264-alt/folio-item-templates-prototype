/**
 * Add item, built as ui-inventory 14.1.0 builds it: CreateItem.js gives initial values to ItemForm.js, a
 * react-final-form form in a root Paneset with one full-width dismissible Pane. Added here: the Template menu
 * in the form's subheader, "From template" tags, the switch dialog and (proposed) Save & keep editing.
 *
 * Template values go in as the form's initial values. That is what keeps Cancel from warning about changes
 * nobody made; Save is then allowed on an untouched pre-filled form by folio.ts saveDisabled (R10).
 */
import { getIn, type FormApi } from "final-form";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { useFormState } from "react-final-form";
import { FormattedMessage, useIntl } from "react-intl";
import { TaggedContext } from "../../components/formFields";
import { Dialog, PageHeading } from "../../components/ui";
import { FIELD_LABELS, TEMPLATE_KEYS, emptyCopyFields } from "../../domain/data";
import {
  FIELD_NAMES, changedTemplateKeys, saveDisabled, savedItemValues, templateFieldsOf, toFormValues, typedCopyValues,
  validateItemForm, type ItemFormValues,
} from "../../domain/folio";
import type { AddForm, TemplateKey } from "../../domain/types";
import { StripesFinalForm } from "../../folio/StripesFinalForm";
import * as S from "../../state/store";
import {
  AccordionSet, AccordionStatus, Button, ExpandAllButton, Headline, MessageBanner, Pane, PaneFooter, Paneset, Select,
} from "../../stripes";
import { ItemSections } from "./ItemSections";

export function AddItemForm() {
  const { form: tpl, data } = S.useAppState();
  // Computed once when the form opens; later template switches re-initialize the form through its API.
  const [initial] = useState(() => (tpl ? toFormValues(tpl.values, emptyCopyFields(), "", data.holdings.id) : null));
  const keepEditing = useRef(false);
  if (!tpl || !initial) return null;

  const onSubmit = (values: ItemFormValues, form: FormApi<ItemFormValues>) => {
    const r = S.saveItem(values, keepEditing.current);
    if (!r.ok) {
      // logic.saveItem checks again, as a back end would; its errors come back as submit errors.
      return {
        barcode: r.errors.barcode,
        materialType: r.errors.materialType ? { id: r.errors.materialType } : undefined,
        permanentLoanType: r.errors.permLoan ? { id: r.errors.permLoan } : undefined,
      };
    }
    // Save & keep editing: the form now edits the saved item, as FOLIO's edit form does after a save.
    if (keepEditing.current) window.setTimeout(() => form.initialize(savedItemValues(r.item)), 0);
    return undefined;
  };

  return (
    <StripesFinalForm<ItemFormValues> initialValues={initial} validate={(v) => validateItemForm(v) as Record<string, unknown>} onSubmit={onSubmit}>
      {(p) => <FormBody form={p.form} handleSubmit={p.handleSubmit} keepEditing={keepEditing} tpl={tpl} />}
    </StripesFinalForm>
  );
}

function FormBody({ form, handleSubmit, keepEditing, tpl }: {
  form: FormApi<ItemFormValues>; handleSubmit: () => unknown; keepEditing: { current: boolean }; tpl: AddForm;
}) {
  const st = S.useAppState();
  const { data } = st;
  const intl = useIntl();
  const fs = useFormState<ItemFormValues>({ subscription: { pristine: true, submitting: true, submitFailed: true, errors: true, values: true, initialValues: true } });
  const [pending, setPending] = useState<{ id: string; edited: TemplateKey[] } | null>(null);
  // The form is always initialized with a complete record, so its initial values are never partial.
  const opened = fs.initialValues as ItemFormValues;
  const changed = useMemo(() => new Set(changedTemplateKeys(fs.values, opened)), [fs.values, opened]);
  const tagged = useMemo(() => (k: TemplateKey) => tpl.from[k] === true && !changed.has(k), [tpl.from, changed]);

  const prefilled = tpl.tplId !== "" && tpl.savedHrid === null;
  const disabled = saveDisabled({ pristine: fs.pristine, submitting: fs.submitting, prefilled });
  const save = (keep: boolean) => {
    keepEditing.current = keep;
    void handleSubmit();
    // The first field with an error takes focus, as the error summary below announces (R11, R17).
    window.setTimeout(() => document.querySelector<HTMLElement>(".formbody [aria-invalid=true]")?.focus(), 0);
  };
  const cancel = () => S.go({ name: "instance" });

  const applySwitch = (id: string, mode: "all" | "untouched", edited: readonly TemplateKey[]) => {
    const { values } = form.getState();
    const r = S.switchTemplate(id, mode, templateFieldsOf(values), edited);
    if (!r) return;
    const initial = toFormValues(r.initial, emptyCopyFields(), "", values.holdingsRecordId, values.hrid);
    const shown = toFormValues(r.shown, emptyCopyFields(), "", values.holdingsRecordId, values.hrid);
    const typed = typedCopyValues(values);
    form.batch(() => {
      form.initialize(initial);
      // Kept values differ from the new initial values, so they count as the cataloger's own edits.
      for (const k of TEMPLATE_KEYS) {
        const name = FIELD_NAMES[k];
        if (JSON.stringify(getIn(shown, name)) !== JSON.stringify(getIn(initial, name))) form.change(name as keyof ItemFormValues, getIn(shown, name));
      }
      for (const [name, v] of typed) form.change(name as keyof ItemFormValues, v as never);
    });
    setPending(null);
  };
  const requestSwitch = (id: string) => {
    const { values, initialValues } = form.getState();
    const edited = changedTemplateKeys(values, initialValues as ItemFormValues);
    if (edited.length > 0) setPending({ id, edited });
    else applySwitch(id, "untouched", edited);
  };

  const title = tpl.savedHrid ? `Edit item · ${tpl.savedHrid}` : intl.formatMessage({ id: "ui-inventory.addItem" });
  const errors = fs.submitFailed ? errorEntries(fs.errors ?? {}, intl.formatMessage) : [];

  return (
    <form className="fullform" onSubmit={(e) => { e.preventDefault(); save(false); }} noValidate aria-label={title} data-test-item-page-type={tpl.savedHrid ? "edit" : "create"}>
      <Paneset isRoot>
        <Pane id="add-item" defaultWidth="100%" dismissible onClose={cancel}
          paneTitle={`${data.instance.title}, ${data.instance.publication}`}
          paneSub={<FormattedMessage id="ui-inventory.holdingsTitle" values={{ location: data.holdings.location, callNumber: data.holdings.callNumber }} />}
          footer={<PaneFooter
            renderStart={<Button id="cancel-item-edit" buttonStyle="default mega" marginBottom0 onClick={cancel}><FormattedMessage id="ui-inventory.cancel" /></Button>}
            renderEnd={<>
              <span className="proposed" aria-hidden="true"><FormattedMessage id="ui-inventory.itemTemplates.proposed" /></span>
              <Button id="clickable-save-keep-editing" buttonStyle="default mega" marginBottom0 disabled={disabled} onClick={() => save(true)}
                aria-describedby="keep-editing-proposed">
                <FormattedMessage id="stripes-components.saveAndKeepEditing" />
              </Button>
              <Button id="clickable-save-item" buttonStyle="primary mega" type="submit" marginBottom0 disabled={disabled}>
                <FormattedMessage id="stripes-components.saveAndClose" />
              </Button>
              <span className="sr-only" id="keep-editing-proposed"><FormattedMessage id="ui-inventory.itemTemplates.proposed.keepEditing" /></span>
            </>} />}>
          <div className="formbody">
            <PageHeading focusOnArrive={false}>{title}</PageHeading>

            <div className="subheader">
              <TemplateMenu tplId={tpl.tplId} onChange={requestSwitch} />
              {st.presenter && (
                <p className="presenter" role="note">
                  <b>Today in FOLIO:</b> Save stays disabled until you change a field. <b>Here:</b> a form opened from a template can be saved right away (R10); with no template, Save works as it does today (R9).
                  {" "}Save &amp; keep editing is a proposed addition: FOLIO shows it only when editing an item.
                </p>
              )}
              <div role="status" aria-live="polite">
                {tpl.notice && <p className="note">{tpl.notice}</p>}
                {tpl.warnings.map((w) => <p className="note" key={w}>{w}</p>)}
              </div>
            </div>

            {errors.length > 0 && (
              <MessageBanner type="error" aria-live="assertive">
                <b><FormattedMessage id="ui-inventory.itemTemplates.notSaved" /></b>
                <ul className="errlist">{errors.map((e) => <li key={e.anchor}><a href={`#${e.anchor}`}>{e.label}: {e.message}</a></li>)}</ul>
              </MessageBanner>
            )}

            <Headline tag="h2" size="large" margin="small"><FormattedMessage id="ui-inventory.itemRecord" /></Headline>
            <TaggedContext.Provider value={tagged}>
              <AccordionStatus>
                <div className="expandall"><ExpandAllButton /></div>
                <AccordionSet>
                  <ItemSections templateOnly={false} disabled={data.disabled} holdingsLocation={data.holdings.location}
                    barcodeCheck={{ items: data.items, initialBarcode: opened.barcode, ownHrid: tpl.savedHrid }} />
                </AccordionSet>
              </AccordionStatus>
            </TaggedContext.Provider>
          </div>
        </Pane>
      </Paneset>
      {pending && (
        <SwitchDialog targetId={pending.id} edited={pending.edited}
          onChoose={(mode) => applySwitch(pending.id, mode, pending.edited)} onCancel={() => setPending(null)} />
      )}
    </form>
  );
}

interface ErrorEntry { anchor: string; label: string; message: string }

/** The error summary's lines, each linking to its field. */
function errorEntries(errors: Record<string, unknown>, fmt: (d: { id: string }) => string): ErrorEntry[] {
  const out: ErrorEntry[] = [];
  const add = (anchor: string, labelId: string, message: unknown, suffix = "") => {
    if (typeof message === "string" && message) out.push({ anchor, label: fmt({ id: labelId }) + suffix, message });
  };
  add("additem_barcode", "ui-inventory.barcode", errors.barcode);
  add("additem_materialType", "ui-inventory.materialType", getIn(errors, "materialType.id"));
  add("additem_loanTypePerm", "ui-inventory.loanTypePermanent", getIn(errors, "permanentLoanType.id"));
  const rows = (name: string, labelId: string, typeKey: string) => {
    const list = errors[name];
    if (!Array.isArray(list)) return;
    list.forEach((row: unknown, i: number) => {
      if (typeof row === "string") add(`${name}-${i}`, labelId, row, ` ${i + 1}`);
      else if (row && typeof row === "object") {
        add(`${name}-${i}-type`, labelId, getIn(row, typeKey), ` ${i + 1}`);
        add(`${name}-${i}-note`, labelId, getIn(row, "note"), ` ${i + 1}`);
      }
    });
  };
  rows("statisticalCodeIds", "ui-inventory.statisticalCode", "");
  rows("notes", "ui-inventory.itemNotes", "itemNoteTypeId");
  rows("circulationNotes", "ui-inventory.itemTemplates.circulationNotes", "noteType");
  return out;
}

/** "Template" menu in the form subheader, with an info button (R6). Not part of FOLIO's form today. */
function TemplateMenu({ tplId, onChange }: { tplId: string; onChange: (id: string) => void }) {
  const { data, persona } = S.useAppState();
  const intl = useIntl();
  const [info, setInfo] = useState(false);
  const option1 = data.mode === "option1";
  const myDefault = data.defaults[persona];
  const m = (id: string, values?: Record<string, string>) => intl.formatMessage({ id: `ui-inventory.itemTemplates.${id}` }, values);
  return (
    <div className="tplmenu">
      <div className="tplselect">
        <Select id="additem_template" label={m("template")} value={tplId} aria-describedby="tpl-info-short" marginBottom0
          onChange={(e) => onChange(e.target.value)}
          dataOptions={[
            { label: m("none"), value: "" },
            ...data.templates.map((t) => ({ value: t.id, label: option1 && t.id === myDefault ? m("myDefault", { name: t.name }) : t.name })),
          ]} />
        <button type="button" className="infobtn" aria-expanded={info} aria-controls={info ? "tpl-info" : undefined} onClick={() => setInfo((v) => !v)}>
          <span aria-hidden="true">i</span><span className="sr-only">{m("about")}</span>
        </button>
      </div>
      <p className="fieldhint" id="tpl-info-short">{m(option1 ? "hint.option1" : "hint.option3")}</p>
      {info && <p className="infobox" id="tpl-info">{m("info")}</p>}
    </div>
  );
}

/** Asks before replacing values the cataloger typed, and says exactly what each choice does (R8). */
function SwitchDialog({ targetId, edited, onChoose, onCancel }: {
  targetId: string; edited: readonly TemplateKey[]; onChoose: (mode: "all" | "untouched") => void; onCancel: () => void;
}) {
  const { data } = S.useAppState();
  const intl = useIntl();
  const name = targetId === "" ? "None" : data.templates.find((t) => t.id === targetId)?.name ?? "the template";
  const list = edited.map((k) => FIELD_LABELS[k]).join(", ");
  const b = (children: ReactNode) => <b>{children}</b>;
  return (
    <Dialog title={intl.formatMessage({ id: "ui-inventory.itemTemplates.switch.title" })} onCancel={onCancel} returnFocusId="additem_template"
      footer={<>
        <Button buttonStyle="primary" marginBottom0 onClick={() => onChoose("all")}><FormattedMessage id="ui-inventory.itemTemplates.switch.apply" /></Button>
        <Button data-autofocus marginBottom0 onClick={() => onChoose("untouched")}><FormattedMessage id="ui-inventory.itemTemplates.switch.keep" /></Button>
        <Button marginBottom0 onClick={onCancel}><FormattedMessage id="ui-inventory.cancel" /></Button>
      </>}>
      <p>You changed: {b(list)}.</p>
      <ul className="choices">
        <li>{b("Keep my values:")} keeps {list} as you typed {edited.length === 1 ? "it" : "them"} and {targetId === "" ? "clears every other template field" : `fills every other field from "${name}"`}.</li>
        <li>{b("Apply template:")} {targetId === "" ? "clears every template field" : `replaces every template field with "${name}"`}, including {list}.</li>
      </ul>
      <p className="fieldhint">Barcode, accession number and the other copy-specific fields stay as they are either way.</p>
    </Dialog>
  );
}
