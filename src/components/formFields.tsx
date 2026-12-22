/**
 * react-final-form fields drawn with Stripes controls, as ui-inventory draws them with <Field component={...}>.
 * Each field may belong to a template field group (`tpl`); while its value is still the template's, it carries
 * a "From template" tag that is shown and announced (aria-describedby), not only coloured (R7).
 */
import { createContext, useContext, type ReactNode } from "react";
import { useField } from "react-final-form";
import { useFieldArray } from "react-final-form-arrays";
import { FormattedMessage, useIntl } from "react-intl";
import { REF, type RefTable } from "../domain/folio";
import type { TemplateKey } from "../domain/types";
import {
  Checkbox, Datepicker, Label, RepeatableField, Select, Selection, TextArea, TextField, type SelectOption,
} from "../stripes";

/** Tells each field whether its group still shows its template value. */
export const TaggedContext = createContext<(k: TemplateKey) => boolean>(() => false);
const useTagged = (k: TemplateKey | undefined) => {
  const tagged = useContext(TaggedContext);
  return k ? tagged(k) : false;
};

export const Tag = ({ id }: { id: string }) => (
  <span className="tag" id={id}><FormattedMessage id="ui-inventory.itemTemplates.fromTemplate" /></span>
);

/** aria-describedby for a control: its tag, hint and error, in that order. */
const describedBy = (id: string, tagged: boolean, hint: boolean, error: boolean) =>
  [tagged && `${id}-tag`, hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") || undefined;

const Hint = ({ id, children }: { id: string; children: ReactNode }) => <div className="fieldhint" id={`${id}-hint`}>{children}</div>;

interface Common {
  name: string;
  id: string;
  /** Translation key of the visible label; rows in a repeatable field use ariaLabel instead. */
  labelId?: string;
  ariaLabel?: string;
  tpl?: TemplateKey;
  required?: boolean;
  disabled?: boolean;
  hint?: ReactNode;
}

/** Final-form shows an error once the field is touched, which every field is after a submit attempt. */
function errorOf(meta: { touched?: boolean; error?: unknown; submitError?: unknown }): string | undefined {
  const e = meta.touched ? (meta.error ?? meta.submitError) : undefined;
  return typeof e === "string" ? e : undefined;
}

function FieldFrame({ id, tagged, hint, children, className = "" }: { id: string; tagged: boolean; hint: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`fld${tagged ? " filled" : ""}${className}`}>
      {children}
      {hint ? <Hint id={id}>{hint}</Hint> : null}
    </div>
  );
}

function labelNode(id: string, labelId: string | undefined, tagged: boolean): ReactNode {
  if (!labelId) return undefined;
  return <><span><FormattedMessage id={labelId} /></span>{tagged && <Tag id={`${id}-tag`} />}</>;
}

/** The error node carries an id so aria-describedby can point at it (R11). */
const errorNode = (id: string, error: string | undefined) => (error ? <span id={`${id}-err`}>{error}</span> : undefined);

export function FText({ name, id, labelId, ariaLabel, tpl, required, disabled, hint, validate, endControl, autoFocus }: Common & {
  validate?: (value: string) => string | undefined;
  endControl?: ReactNode;
  autoFocus?: boolean;
}) {
  const { input, meta } = useField<string>(name, validate ? { validate } : {});
  const tagged = useTagged(tpl);
  const error = errorOf(meta);
  return (
    <FieldFrame id={id} tagged={tagged} hint={hint}>
      <TextField id={id} label={labelNode(id, labelId, tagged)} value={input.value ?? ""} onChange={input.onChange} onBlur={input.onBlur}
        required={!!required} disabled={!!disabled} error={errorNode(id, error)} marginBottom0 hasClearIcon={false}
        aria-describedby={describedBy(id, tagged, !!hint, !!error)} {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
        {...(endControl ? { endControl } : {})} {...(autoFocus ? { autoFocus } : {})} />
    </FieldFrame>
  );
}

export function FTextArea({ name, id, labelId, ariaLabel, tpl, required, disabled, hint }: Common) {
  const { input, meta } = useField<string>(name);
  const tagged = useTagged(tpl);
  const error = errorOf(meta);
  return (
    <FieldFrame id={id} tagged={tagged} hint={hint}>
      <TextArea id={id} label={labelNode(id, labelId, tagged)} value={input.value ?? ""} onChange={input.onChange} onBlur={input.onBlur}
        rows={1} required={!!required} disabled={!!disabled} error={errorNode(id, error)} marginBottom0
        aria-describedby={describedBy(id, tagged, !!hint, !!error)} {...(ariaLabel ? { "aria-label": ariaLabel } : {})} />
    </FieldFrame>
  );
}

export function FSelect({ name, id, labelId, ariaLabel, tpl, required, disabled, hint, options }: Common & { options: SelectOption[] }) {
  const { input, meta } = useField<string>(name);
  const tagged = useTagged(tpl);
  const error = errorOf(meta);
  return (
    <FieldFrame id={id} tagged={tagged} hint={hint}>
      <Select id={id} label={labelNode(id, labelId, tagged)} value={input.value ?? ""} onChange={input.onChange} dataOptions={options}
        required={!!required} disabled={!!disabled} error={errorNode(id, error)} marginBottom0
        aria-describedby={describedBy(id, tagged, !!hint, !!error)} {...(ariaLabel ? { "aria-label": ariaLabel } : {})} />
    </FieldFrame>
  );
}

/** Stripes' filterable Selection, as ui-inventory uses for statistical codes (statisticalCodeFields.js). */
export function FSelection({ name, id, ariaLabel, options, placeholderId }: Common & { options: SelectOption[]; placeholderId: string }) {
  const intl = useIntl();
  const { input, meta } = useField<string>(name);
  const error = errorOf(meta);
  return (
    <Selection id={id} aria-label={ariaLabel ?? ""} value={input.value ?? ""} onChange={input.onChange} onBlur={input.onBlur}
      dataOptions={options} placeholder={intl.formatMessage({ id: placeholderId })} error={errorNode(id, error)} marginBottom0
      onFilter={(f, opts) => opts.filter((o) => o.label.toLowerCase().includes(f.toLowerCase()))} />
  );
}

export function FCheckbox({ name, id, labelId, ariaLabel, tpl }: Common) {
  const { input } = useField<boolean>(name, { type: "checkbox" });
  const tagged = useTagged(tpl);
  return (
    <FieldFrame id={id} tagged={tagged} hint={null} className=" check">
      <Checkbox id={id} label={labelNode(id, labelId, tagged)} checked={!!input.checked} onChange={input.onChange} onBlur={input.onBlur}
        aria-describedby={describedBy(id, tagged, false, false)} {...(ariaLabel ? { "aria-label": ariaLabel } : {})} />
    </FieldFrame>
  );
}

/** Stripes Datepicker storing YYYY-MM-DD, as ItemForm.js does for missingPiecesDate. */
export function FDate({ name, id, labelId }: Common) {
  const { input } = useField<string>(name);
  return (
    <FieldFrame id={id} tagged={false} hint={null}>
      <Datepicker id={id} label={labelNode(id, labelId, false)} value={input.value ?? ""} backendDateStandard="YYYY-MM-DD" usePortal
        onChange={(e) => input.onChange(e.target.value)} />
    </FieldFrame>
  );
}

/**
 * A repeatable group through react-final-form-arrays and Stripes' RepeatableField, as ui-inventory's
 * noteFields.js, statisticalCodeFields.js and the files in edit/items/repeatableFields/ build them.
 */
export function FRepeatable<T>({ name, id, legendId, addLabelId, blank, tpl, headLabels, renderField }: {
  name: string; id: string; legendId: string; addLabelId: string; blank: () => T; tpl?: TemplateKey;
  headLabels?: ReactNode; renderField: (field: string, index: number) => ReactNode;
}) {
  const { fields } = useFieldArray<T>(name);
  const tagged = useTagged(tpl);
  return (
    <div className={`fld rows${tagged ? " filled" : ""}`}>
      <RepeatableField
        id={id}
        fields={{ length: fields.length ?? 0, map: (fn) => fields.map(fn) }}
        // The text sits in its own element: RepeatableField's MutationObserver calls .matches() on the sibling of
        // any removed node, and a bare text node next to a removed tag would throw (stripes-components 13.1.2).
        legend={<><span><FormattedMessage id={legendId} /></span>{tagged && <Tag id={`${id}-tag`} />}</>}
        addLabel={<FormattedMessage id={addLabelId} />}
        onAdd={() => fields.push(blank())}
        onRemove={(i) => fields.remove(i)}
        renderField={renderField}
        {...(headLabels ? { headLabels } : {})}
      />
    </div>
  );
}

/** Column labels above repeatable rows, as ui-inventory renders them (Label tagName="legend"). */
export function HeadLabels({ ids, widths }: { ids: readonly { id: string; required?: boolean }[]; widths: readonly number[] }) {
  return (
    <div className="headlabels">
      {ids.map((l, i) => (
        <div key={l.id} style={{ flex: widths[i] ?? 1 }}><Label tagName="div" required={!!l.required}><FormattedMessage id={l.id} /></Label></div>
      ))}
    </div>
  );
}

/**
 * Options for a reference list, values are ids. Deleted values are left out (R15); a deleted value that is
 * already chosen (an item saved before the deletion) stays visible so the field is not silently changed.
 */
export function refOptions(t: RefTable, placeholder: string, current = "", gone: readonly string[] = []): SelectOption[] {
  return [
    { label: placeholder, value: "" },
    ...REF[t].filter((r) => !gone.includes(r.name) || r.id === current).map((r) => ({ value: r.id, label: r.name })),
  ];
}
