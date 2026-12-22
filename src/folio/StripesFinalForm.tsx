import type { FormApi, Mutator, ValidationErrors } from "final-form";
import arrayMutators from "final-form-arrays";
import { useEffect, useState, type ReactNode } from "react";
import { Form, type FormRenderProps } from "react-final-form";
import { FormattedMessage, useIntl } from "react-intl";
import { Dialog } from "../components/ui";
import { leaveNeedsConfirm } from "../domain/folio";
import { setLeaveGuard } from "../state/store";
import { Button } from "../stripes";

/**
 * STAND-IN for `stripesFinalForm` from `@folio/stripes/final-form` (stripes-final-form), which ui-inventory wraps
 * ItemForm in: `stripesFinalForm({ validate, mutators, navigationCheck: true })(ItemForm)` (ItemForm.js:1099).
 *
 * What it keeps: react-final-form's <Form> with `arrayMutators` (needed by the FieldArray-based repeatable
 * fields) plus ui-inventory's own `updateValue` mutator (src/edit/formUtils.js:15-19), and a navigation check
 * that asks before leaving a form with unsaved changes.
 *
 * What differs: the real navigationCheck hooks into react-router's history and stripes-core's modal; here it
 * hooks into this app's screen changes (state/store.ts setLeaveGuard), and the dialog text is this
 * prototype's own (the real strings live in stripes-core, which was not read). A component, not a
 * higher-order function, so the form's value type stays checked.
 */
function updateValue<V extends object>(): Mutator<V> {
  return ([name, value], state, utils) => {
    const next: unknown = value;
    utils.changeValue(state, String(name), () => next);
  };
}

export function StripesFinalForm<V extends object>({ initialValues, onSubmit, validate, navigationCheck = true, children }: {
  initialValues: V;
  onSubmit: (values: V, form: FormApi<V>) => void | ValidationErrors | Promise<ValidationErrors | void>;
  validate?: (values: V) => ValidationErrors;
  navigationCheck?: boolean;
  children: (props: FormRenderProps<V>) => ReactNode;
}) {
  return (
    <Form<V>
      onSubmit={onSubmit}
      initialValues={initialValues}
      {...(validate ? { validate } : {})}
      mutators={{ ...arrayMutators, updateValue: updateValue<V>() }}
      render={(props) => (
        <>
          {navigationCheck && <NavigationCheck form={props.form} />}
          {children(props)}
        </>
      )}
    />
  );
}

/** Registers the leave guard while the form is open, and shows the unsaved-changes dialog. */
function NavigationCheck<V>({ form }: { form: FormApi<V> }) {
  const intl = useIntl();
  const [proceed, setProceed] = useState<(() => void) | null>(null);
  useEffect(() => {
    setLeaveGuard((next) => {
      if (!leaveNeedsConfirm(form.getState())) return false;
      setProceed(() => next);
      return true;
    });
    return () => setLeaveGuard(null);
  }, [form]);
  if (!proceed) return null;
  const leave = () => { setLeaveGuard(null); setProceed(null); proceed(); };
  return (
    <Dialog title={intl.formatMessage({ id: "ui-inventory.itemTemplates.unsaved.title" })} onCancel={() => setProceed(null)}
      footer={<>
        <Button id="clickable-keep-editing" buttonStyle="primary" marginBottom0 data-autofocus onClick={() => setProceed(null)}>
          <FormattedMessage id="ui-inventory.itemTemplates.unsaved.keepEditing" />
        </Button>
        <Button id="clickable-close-without-saving" marginBottom0 onClick={leave}>
          <FormattedMessage id="ui-inventory.itemTemplates.unsaved.close" />
        </Button>
      </>}>
      <p><FormattedMessage id="ui-inventory.itemTemplates.unsaved.message" /></p>
    </Dialog>
  );
}
