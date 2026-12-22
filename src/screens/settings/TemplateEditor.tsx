/**
 * The template editor: a full-screen react-final-form form, as ui-inventory's TargetProfileForm.js (Paneset isRoot,
 * Pane defaultWidth="100%", PaneFooter with Cancel and Save & close, Save disabled while pristine).
 * Its fields are the Add item form's own accordions with only the template fields (ItemSections templateOnly),
 * so a template is shaped like the part of a FOLIO Item it fills.
 */
import { FormattedMessage } from "react-intl";
import { FText } from "../../components/formFields";
import { PageHeading } from "../../components/ui";
import { emptyCopyFields } from "../../domain/data";
import { MSG, toFormValues, type ItemFormValues } from "../../domain/folio";
import { StripesFinalForm } from "../../folio/StripesFinalForm";
import * as S from "../../state/store";
import { Accordion, AccordionSet, AccordionStatus, Button, Col, ExpandAllButton, MessageBanner, Pane, PaneFooter, Paneset, Row } from "../../stripes";
import { ItemSections } from "../inventory/ItemSections";

export const NEVER_IN_TEMPLATE =
  "Never saved in a template: barcode, accession number, item identifier, former identifiers, HRID, call number, enumeration, chronology, volume, year and caption, display summary, condition (missing pieces, damaged status), status, bound-with titles and the holdings link.";

type TemplateFormValues = ItemFormValues & { name: string; desc: string };

export function TemplateEditor() {
  const { draft, data } = S.useAppState();
  if (!draft) return null;
  const title = `${draft.id ? "Edit" : "Create"} item template`;
  const cancel = () => S.go({ name: "settings" });
  const initial: TemplateFormValues = { ...toFormValues(draft, emptyCopyFields(), "", ""), name: draft.name, desc: draft.desc };

  return (
    <StripesFinalForm<TemplateFormValues>
      initialValues={initial}
      validate={(v) => (v.name?.trim() ? {} : { name: MSG.fillIn })}
      onSubmit={(v) => {
        const error = S.saveDraft(v.name, v.desc ?? "", v);
        return error ? { name: error } : undefined;
      }}>
      {({ handleSubmit, pristine, submitting }) => (
        <form className="fullform" noValidate aria-label={title}
          onSubmit={(e) => { e.preventDefault(); void handleSubmit(); window.setTimeout(() => document.querySelector<HTMLElement>(".formbody [aria-invalid=true]")?.focus(), 0); }}>
          <Paneset isRoot>
            <Pane id="template-editor" defaultWidth="100%" paneTitle={title} paneSub="Settings › Inventory › Item templates" dismissible onClose={cancel}
              footer={<PaneFooter
                renderStart={<Button id="clickable-cancel" buttonStyle="default mega" marginBottom0 onClick={cancel}><FormattedMessage id="ui-inventory.cancel" /></Button>}
                renderEnd={<Button id="clickable-save-template" buttonStyle="primary mega" type="submit" marginBottom0 disabled={pristine || submitting}>
                  <FormattedMessage id="stripes-components.saveAndClose" />
                </Button>} />}>
              <div className="formbody">
                <PageHeading>{title}</PageHeading>
                <div role="note" className="neverbanner">
                  <MessageBanner type="warning" aria-live="off">{NEVER_IN_TEMPLATE}</MessageBanner>
                </div>
                <AccordionStatus>
                  <div className="expandall"><ExpandAllButton /></div>
                  <AccordionSet>
                    <Accordion id="template-info" label="Template information">
                      <Row className="fieldrow">
                        <Col xs={12} md={6}><FText name="name" id="template-name" labelId="ui-inventory.itemTemplates.name" required /></Col>
                        <Col xs={12} md={6}><FText name="desc" id="template-desc" labelId="ui-inventory.itemTemplates.description" /></Col>
                      </Row>
                    </Accordion>
                    <ItemSections templateOnly disabled={data.disabled} />
                  </AccordionSet>
                </AccordionStatus>
                <p className="fieldhint">Only Name is required. Save just the values worth repeating and leave the rest blank. Material type and permanent loan type are still required when an item is saved.</p>
              </div>
            </Pane>
          </Paneset>
        </form>
      )}
    </StripesFinalForm>
  );
}
