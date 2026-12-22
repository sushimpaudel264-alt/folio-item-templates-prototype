import { useState, type ReactNode } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { REF } from "../domain/folio";
import { ConfirmationModal, Selection, type SelectOption } from "../stripes";

/**
 * STAND-IN for `LocationSelection` and `LocationLookup` from `@folio/stripes/smart-components`, wrapped the way
 * ui-inventory's src/edit/common/LocationSelectionWithCheck.js wraps them.
 *
 * Real: LocationSelection loads locations from Okapi (`locations?query=...`) and offers a filterable list;
 * LocationLookup opens a modal to pick by institution, campus and library. LocationSelectionWithCheck asks
 * "Inactive location / This location has a status of inactive. Are you sure...?" before an inactive location is
 * chosen (lines 36-56), and cancelling keeps the old value.
 *
 * Here: Stripes' own filterable `Selection` over the sample locations, the same inactive-location confirmation
 * with ui-inventory's own strings, and no lookup modal (the sample has only six locations).
 * Selection takes no aria-describedby, so a "From template" tag must sit inside `label` to be announced.
 */
export function LocationSelectionWithCheck({ id, label, value, onChange, onBlur, inactive }: {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (id: string) => void;
  onBlur?: () => void;
  /** Location ids marked inactive (R15 demo). */
  inactive: readonly string[];
}) {
  const intl = useIntl();
  const [pending, setPending] = useState<string | null>(null);
  const inactiveLabel = intl.formatMessage({ id: "ui-inventory.inactive" });
  const options: SelectOption[] = [
    { value: "", label: "—" },
    ...REF.locations.map((l) => ({ value: l.id, label: inactive.includes(l.id) ? `${l.name} (${inactiveLabel})` : l.name })),
  ];
  const select = (next: string) => {
    if (next && next !== value && inactive.includes(next)) { setPending(next); return; }
    onChange(next);
  };
  return (
    <div>
      <Selection id={id} label={label} value={value} onChange={select} {...(onBlur ? { onBlur } : {})}
        dataOptions={options} marginBottom0 />
      <ConfirmationModal
        id={`${id}-inactive`}
        open={pending !== null}
        heading={<FormattedMessage id="ui-inventory.location.confirm.inactive.header" />}
        message={<FormattedMessage id="ui-inventory.location.confirm.inactive.message" />}
        confirmLabel={<FormattedMessage id="ui-inventory.location.confirm.confirmBtn" />}
        onConfirm={() => { if (pending) onChange(pending); setPending(null); }}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}
