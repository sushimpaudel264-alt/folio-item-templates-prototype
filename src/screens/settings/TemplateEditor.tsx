import { useEffect } from "react";
import { TemplateField, Text } from "../../components/fields";
import { PageHeading, Section } from "../../components/ui";
import type { TemplateKey } from "../../domain/types";
import * as S from "../../state/store";
import { AccordionSet, Button, Col, MessageBanner, Pane, PaneFooter, Paneset, Row } from "../../stripes";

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

const WIDE: readonly TemplateKey[] = ["statCodes", "adminNotes", "itemNotes", "circNotes", "electronicAccess"];

export function TemplateEditor() {
  const { draft, data } = S.useAppState();
  useEffect(() => { if (draft?.nameError) document.getElementById("e-name")?.focus(); }, [draft?.nameError]);
  if (!draft) return null;
  const title = `${draft.id ? "Edit" : "Create"} item template`;
  const cancel = () => S.go({ name: "settings" });

  return (
    <form className="fullform" onSubmit={(e) => { e.preventDefault(); S.saveDraft(); }} noValidate aria-label={title}>
      <Paneset>
        <Pane id="template-editor" defaultWidth="fill" paneTitle={title} paneSub="Settings › Inventory › Item templates" dismissible onClose={cancel}
          footer={<PaneFooter
            renderStart={<Button buttonStyle="default mega" marginBottom0 onClick={cancel}>Cancel</Button>}
            renderEnd={<Button buttonStyle="primary mega" type="submit" marginBottom0>Save &amp; close</Button>} />}>
          <div className="formbody">
            <PageHeading>{title}</PageHeading>
            <div role="note" className="neverbanner">
              <MessageBanner type="warning" aria-live="off">{NEVER_IN_TEMPLATE}</MessageBanner>
            </div>
            <AccordionSet>
              <Section id="es-info" title="Template information">
                <Row className="fieldrow">
                  <Col xs={12} md={6}>
                    <Text id="e-name" label="Name" required value={draft.name} error={draft.nameError || undefined}
                      onChange={(v) => S.updateDraft({ name: v, nameError: "" })} />
                  </Col>
                  <Col xs={12} md={6}>
                    <Text id="e-desc" label="Description" value={draft.desc} onChange={(v) => S.updateDraft({ desc: v })} />
                  </Col>
                </Row>
              </Section>
              {EDITOR_SECTIONS.map((sec, i) => (
                <Section key={sec.title} id={`es-${i}`} title={sec.title} {...(sec.hint ? { hint: sec.hint } : {})}>
                  <Row className="fieldrow">
                    {sec.keys.map((k) => (
                      <Col key={k} xs={12} md={WIDE.includes(k) ? 12 : 4}>
                        <TemplateField k={k} values={draft} onChange={S.setDraftField} idPrefix="e" disabled={data.disabled}
                          hideLegend={sec.keys.length === 1} />
                      </Col>
                    ))}
                  </Row>
                </Section>
              ))}
            </AccordionSet>
            <p className="fieldhint">Only Name is required. Save just the values worth repeating and leave the rest blank. Material type and permanent loan type are still required when an item is saved.</p>
          </div>
        </Pane>
      </Paneset>
    </form>
  );
}
