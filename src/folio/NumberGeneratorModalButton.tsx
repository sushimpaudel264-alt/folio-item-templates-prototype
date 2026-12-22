import { FormattedMessage } from "react-intl";
import { generateAccession, generateBarcode } from "../domain/logic";
import { Button } from "../stripes";

/**
 * STAND-IN for `NumberGeneratorModalButton` from `@folio/service-interaction` (^4.0.0), which ui-inventory's
 * ItemForm.js uses for barcode (generator="inventory_itemBarcode", line 593) and accession number
 * (generator="inventory_accessionNumber", line 615).
 *
 * The real button opens a modal that lists the number generator sequences configured in mod-service-interaction
 * and calls `callback` with the next number of the chosen sequence. Whether it is shown at all comes from the
 * mod-settings entry scope "ui-inventory.number-generator-settings.manage" (off / onEditable / onNotEditable).
 *
 * Here there is no back end: one click calls `callback` with a made-up number, and the button is always shown
 * ("onEditable"). Same props as the real one where they matter: generator, id, callback, buttonLabel.
 */
const GENERATORS = {
  inventory_itemBarcode: generateBarcode,
  inventory_accessionNumber: generateAccession,
} as const;

export function NumberGeneratorModalButton({ generator, id, callback, buttonLabelId }: {
  generator: keyof typeof GENERATORS;
  id: string;
  callback: (generated: string) => void;
  /** Translation key of the button text, as ItemForm.js passes buttonLabel. */
  buttonLabelId: string;
}) {
  return (
    <Button id={`${id}-generate`} marginBottom0 onClick={() => callback(GENERATORS[generator]())}>
      <FormattedMessage id={buttonLabelId} />
    </Button>
  );
}
