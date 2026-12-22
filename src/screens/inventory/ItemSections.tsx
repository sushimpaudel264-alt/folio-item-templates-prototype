/**
 * The accordions of FOLIO's item form, in ui-inventory 14.1.0's order with its accordion ids (acc01-acc10, acc07
 * is commented out there too), Field names, element ids and translation keys (src/edit/items/ItemForm.js:546-1056).
 * `templateOnly` (the template editor) shows only the fields a template may hold (R2, R4).
 */
import { useContext, type ReactNode } from "react";
import { useField, useForm } from "react-final-form";
import { FormattedMessage, useIntl } from "react-intl";
import {
  FCheckbox, FDate, FRepeatable, FSelect, FSelection, FText, FTextArea, HeadLabels, Tag, TaggedContext, refOptions,
} from "../../components/formFields";
import { CIRC_NOTE_TYPES } from "../../domain/data";
import { REF, barcodeError, idOf, type FolioCirculationNote, type FolioElectronicAccess, type FolioNote } from "../../domain/folio";
import type { DisabledValues, SavedItem } from "../../domain/types";
import { LocationSelectionWithCheck } from "../../folio/LocationSelection";
import { NumberGeneratorModalButton } from "../../folio/NumberGeneratorModalButton";
import { Accordion, Button, Col, Row, TextField } from "../../stripes";

export interface SectionProps {
  templateOnly: boolean;
  disabled: DisabledValues;
  /** For the barcode check: existing items, the barcode the form opened with, and the item's own hrid. */
  barcodeCheck?: { items: readonly SavedItem[]; initialBarcode: string; ownHrid: string | null };
  holdingsLocation?: string;
}

const CopyHint = () => <FormattedMessage id="ui-inventory.itemTemplates.copySpecific" />;

/** Accordion headings are h3 under the form's h2 "Item record", Stripes' default, as in ItemForm.js. */
function Acc({ id, labelId, children }: { id: string; labelId: string; children: ReactNode }) {
  return <Accordion id={id} label={<FormattedMessage id={labelId} />}>{children}</Accordion>;
}

const Line = ({ children }: { children: ReactNode }) => <Row className="fieldrow">{children}</Row>;

/** Field and button side by side, as ItemForm.js puts each number generator next to its field. */
function WithButton({ children, button }: { children: ReactNode; button: ReactNode }) {
  return <div className="withbtn"><div className="grow">{children}</div><div className="btncell">{button}</div></div>;
}

export function ItemSections({ templateOnly, disabled, barcodeCheck, holdingsLocation }: SectionProps) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id: `ui-inventory.${id}` });
  const form = useForm();
  const item = !templateOnly;
  const gone = { loan: disabled.loanTypes, material: disabled.materialTypes };
  const inactive = disabled.locations.map((n) => idOf("locations", n));
  // The value the form opened with: a deleted loan or material type stays listed only if it was already chosen.
  const values = form.getState().initialValues as { materialType?: { id: string }; permanentLoanType?: { id: string }; temporaryLoanType?: { id: string } };

  return (
    <>
      <Acc id="acc01" labelId="ui-inventory.administrativeData">
        <Line>
          <Col xs={12}><FCheckbox name="discoverySuppress" id="input_discovery_suppress" labelId="ui-inventory.discoverySuppress" tpl="suppress" /></Col>
        </Line>
        {item && (
          <>
            <Line>
              <Col xs={12} md={4}><HridField /></Col>
            </Line>
            <Line>
              <Col xs={12} md={6}>
                <WithButton button={<NumberGeneratorModalButton generator="inventory_itemBarcode" id="inventoryBarcode"
                  buttonLabelId="ui-inventory.numberGenerator.generateBarcode" callback={(v) => form.change("barcode", v)} />}>
                  <FText name="barcode" id="additem_barcode" labelId="ui-inventory.barcode" hint={<CopyHint />} autoFocus
                    {...(barcodeCheck ? { validate: (v: string) => barcodeError(v ?? "", barcodeCheck.initialBarcode, barcodeCheck.items, barcodeCheck.ownHrid) } : {})} />
                </WithButton>
              </Col>
              <Col xs={12} md={6}>
                <WithButton button={<NumberGeneratorModalButton generator="inventory_accessionNumber" id="inventoryAccessionNumber"
                  buttonLabelId="ui-inventory.numberGenerator.generateAccessionNumber" callback={(v) => form.change("accessionNumber", v)} />}>
                  <FText name="accessionNumber" id="additem_accessionnumber" labelId="ui-inventory.accessionNumber" />
                </WithButton>
              </Col>
            </Line>
            <Line>
              <Col xs={12} md={6}><FText name="itemIdentifier" id="additem_itemidentifier" labelId="ui-inventory.itemIdentifier" /></Col>
            </Line>
            <Line>
              <Col xs={12}>
                <FRepeatable<string> name="formerIds" id="formerIds" legendId="ui-inventory.formerId" addLabelId="ui-inventory.addFormerId" blank={() => ""}
                  renderField={(f, i) => <FText name={f} id={`formerIds-${i}`} ariaLabel={`${t("formerId")} ${i + 1}`} />} />
              </Col>
            </Line>
          </>
        )}
        <Line>
          <Col xs={12}>
            <FRepeatable<string> name="statisticalCodeIds" id="statisticalCodeIds" legendId="ui-inventory.statisticalCodes"
              addLabelId="ui-inventory.addStatisticalCode" blank={() => ""} tpl="statCodes"
              renderField={(f, i) => (
                <FSelection name={f} id={`statisticalCodeIds-${i}`} ariaLabel={`${t("statisticalCode")} ${i + 1}`} placeholderId="ui-inventory.selectCode"
                  options={REF.statisticalCodes.map((c) => ({ value: c.id, label: c.name }))} />
              )} />
          </Col>
        </Line>
        <Line>
          <Col xs={12}>
            <FRepeatable<string> name="administrativeNotes" id="administrativeNotes" legendId="ui-inventory.administrativeNotes"
              addLabelId="ui-inventory.addAdministrativeNote" blank={() => ""} tpl="adminNotes"
              renderField={(f, i) => <FTextArea name={f} id={`administrativeNotes-${i}`} ariaLabel={`${t("administrativeNote")} ${i + 1}`} />} />
          </Col>
        </Line>
      </Acc>

      <Acc id="acc02" labelId="ui-inventory.itemData">
        <Line>
          <Col xs={12} md={6}>
            <FSelect name="materialType.id" id="additem_materialType" labelId="ui-inventory.materialType" tpl="materialType" required={item}
              options={refOptions("materialTypes", t("selectMaterialType"), values.materialType?.id, gone.material)} />
          </Col>
          <Col xs={12} md={6}><FText name="copyNumber" id="additem_copynumber" labelId="ui-inventory.copyNumber" tpl="copyNumber" /></Col>
        </Line>
        <h4 className="subhead"><FormattedMessage id="ui-inventory.primaryItemCallNumber" /></h4>
        <Line>
          <Col xs={12} md={3}>
            <FSelect name="itemLevelCallNumberTypeId" id="additem_callnumbertype" labelId="ui-inventory.callNumberType" tpl="callNumberType"
              options={refOptions("callNumberTypes", t("selectCallNumberType"))} />
          </Col>
          <Col xs={12} md={3}><FTextArea name="itemLevelCallNumberPrefix" id="additem_callnumberprefix" labelId="ui-inventory.callNumberPrefix" tpl="callNumberPrefix" /></Col>
          {item && <Col xs={12} md={3}><FTextArea name="itemLevelCallNumber" id="additem_callnumber" labelId="ui-inventory.callNumber" hint={<CopyHint />} /></Col>}
          <Col xs={12} md={3}><FTextArea name="itemLevelCallNumberSuffix" id="additem_callnumbersuffix" labelId="ui-inventory.callNumberSuffix" tpl="callNumberSuffix" /></Col>
        </Line>
        <Line>
          <Col xs={12} md={6}><FText name="numberOfPieces" id="additem_numberofpieces" labelId="ui-inventory.numberOfPieces" tpl="pieces" /></Col>
          <Col xs={12} md={6}><FTextArea name="descriptionOfPieces" id="input_descriptionofpieces" labelId="ui-inventory.descriptionOfPieces" tpl="piecesDesc" /></Col>
        </Line>
      </Acc>

      {item && (
        <Acc id="acc03" labelId="ui-inventory.enumerationData">
          <p className="hint"><CopyHint /></p>
          <Line>
            <Col xs={12} md={6}><FText name="displaySummary" id="additem_displaySummary" labelId="ui-inventory.displaySummary" /></Col>
            <Col xs={12} md={6}><FTextArea name="enumeration" id="additem_enumeration" labelId="ui-inventory.enumeration" /></Col>
          </Line>
          <Line>
            <Col xs={12} md={6}><FTextArea name="chronology" id="additem_chronology" labelId="ui-inventory.chronology" /></Col>
            <Col xs={12} md={6}><FText name="volume" id="additem_volume" labelId="ui-inventory.volume" /></Col>
          </Line>
          <Line>
            <Col xs={12}>
              <FRepeatable<string> name="yearCaption" id="yearCaption" legendId="ui-inventory.yearCaption" addLabelId="ui-inventory.addYearCaption" blank={() => ""}
                renderField={(f, i) => <FText name={f} id={`yearCaption-${i}`} ariaLabel={`${t("yearCaption")} ${i + 1}`} />} />
            </Col>
          </Line>
        </Acc>
      )}

      {item && (
        <Acc id="acc04" labelId="ui-inventory.condition">
          <p className="hint"><CopyHint /></p>
          <Line>
            <Col xs={12} md={4}><FText name="numberOfMissingPieces" id="input_number_of_missing_pieces" labelId="ui-inventory.numberOfMissingPieces" /></Col>
            <Col xs={12} md={4}><FText name="missingPieces" id="input_missing_pieces" labelId="ui-inventory.missingPieces" /></Col>
            <Col xs={12} md={4}><FDate name="missingPiecesDate" id="input_missing_pieces_date" labelId="ui-inventory.date" /></Col>
          </Line>
          <Line>
            <Col xs={12} md={4}><DamagedStatus /></Col>
            <Col xs={12} md={4}><FDate name="itemDamagedStatusDate" id="input_damaged_status_date" labelId="ui-inventory.date" /></Col>
          </Line>
        </Acc>
      )}

      <Acc id="acc05" labelId="ui-inventory.itemNotes">
        <FRepeatable<FolioNote> name="notes" id="notes" legendId="ui-inventory.itemNotes" addLabelId="ui-inventory.addNote" tpl="itemNotes"
          blank={() => ({ itemNoteTypeId: "", note: "", staffOnly: false })}
          headLabels={<HeadLabels ids={[{ id: "ui-inventory.noteType", required: true }, { id: "ui-inventory.note", required: true }, { id: "ui-inventory.staffOnly" }]} widths={[5, 5, 2]} />}
          renderField={(f, i) => (
            <div className="rowfields">
              <div style={{ flex: 5 }}><FSelect name={`${f}.itemNoteTypeId`} id={`notes-${i}-type`} ariaLabel={`${t("noteType")}, ${t("itemNotes")} ${i + 1}`}
                options={refOptions("itemNoteTypes", t("selectType"))} /></div>
              <div style={{ flex: 5 }}><FTextArea name={`${f}.note`} id={`notes-${i}-note`} ariaLabel={`${t("note")}, ${t("itemNotes")} ${i + 1}`} /></div>
              <div style={{ flex: 2 }}><FCheckbox name={`${f}.staffOnly`} id={`notes-${i}-staff`} ariaLabel={`${t("staffOnly")}, ${t("itemNotes")} ${i + 1}`} /></div>
            </div>
          )} />
      </Acc>

      <Acc id="acc06" labelId="ui-inventory.item.loanAndAvailability">
        <Line>
          <Col xs={12} md={4}>
            <FSelect name="permanentLoanType.id" id="additem_loanTypePerm" labelId="ui-inventory.loanTypePermanent" tpl="permLoan" required={item}
              options={refOptions("loanTypes", t("selectLoanType"), values.permanentLoanType?.id, gone.loan)} />
          </Col>
          <Col xs={12} md={4}>
            <FSelect name="temporaryLoanType.id" id="additem_loanTypeTemp" labelId="ui-inventory.loanTypeTemporary" tpl="tempLoan"
              options={refOptions("loanTypes", t("selectLoanType"), values.temporaryLoanType?.id, gone.loan)} />
          </Col>
          {item && <Col xs={12} md={4}><StatusField /></Col>}
        </Line>
        <FRepeatable<FolioCirculationNote> name="circulationNotes" id="circulationNotes" legendId="ui-inventory.itemTemplates.circulationNotes"
          addLabelId="ui-inventory.addCirculationNote" tpl="circNotes" blank={() => ({ noteType: "", note: "", staffOnly: false })}
          headLabels={<HeadLabels ids={[{ id: "ui-inventory.noteType", required: true }, { id: "ui-inventory.note", required: true }, { id: "ui-inventory.staffOnly" }]} widths={[5, 5, 2]} />}
          renderField={(f, i) => (
            <div className="rowfields">
              <div style={{ flex: 5 }}><FSelect name={`${f}.noteType`} id={`circulationNotes-${i}-type`} ariaLabel={`${t("noteType")}, ${t("itemTemplates.circulationNote")} ${i + 1}`}
                options={[{ label: t("selectType"), value: "" }, ...CIRC_NOTE_TYPES.map((v) => ({ value: v, label: `${v} note` }))]} /></div>
              <div style={{ flex: 5 }}><FTextArea name={`${f}.note`} id={`circulationNotes-${i}-note`} ariaLabel={`${t("note")}, ${t("itemTemplates.circulationNote")} ${i + 1}`} /></div>
              <div style={{ flex: 2 }}><FCheckbox name={`${f}.staffOnly`} id={`circulationNotes-${i}-staff`} ariaLabel={`${t("staffOnly")}, ${t("itemTemplates.circulationNote")} ${i + 1}`} /></div>
            </div>
          )} />
      </Acc>

      <Acc id="acc08" labelId="ui-inventory.location">
        {holdingsLocation && <p className="hint"><FormattedMessage id="ui-inventory.itemTemplates.locationHint" values={{ location: holdingsLocation }} /></p>}
        <Line>
          <Col xs={12} md={6}><LocationField name="permanentLocation.id" id="additem_permanentlocation" labelId="ui-inventory.permanentLocation" tpl="permLocation" inactive={inactive} /></Col>
          <Col xs={12} md={6}><LocationField name="temporaryLocation.id" id="additem_temporarylocation" labelId="ui-inventory.temporaryLocation" tpl="tempLocation" inactive={inactive} /></Col>
        </Line>
      </Acc>

      <Acc id="acc09" labelId="ui-inventory.electronicAccess">
        <FRepeatable<FolioElectronicAccess> name="electronicAccess" id="electronicAccess" legendId="ui-inventory.electronicAccess"
          addLabelId="ui-inventory.addElectronicAccess" tpl="electronicAccess"
          blank={() => ({ relationshipId: "", uri: "", linkText: "", materialsSpecification: "", publicNote: "" })}
          headLabels={<HeadLabels ids={[{ id: "ui-inventory.urlRelationship" }, { id: "ui-inventory.uri", required: true }, { id: "ui-inventory.linkText" }, { id: "ui-inventory.materialsSpecification" }, { id: "ui-inventory.urlPublicNote" }]} widths={[2, 3, 2, 2, 2]} />}
          renderField={(f, i) => (
            <div className="rowfields">
              <div style={{ flex: 2 }}><FSelect name={`${f}.relationshipId`} id={`electronicAccess-${i}-rel`} ariaLabel={`${t("urlRelationship")}, ${t("electronicAccess")} ${i + 1}`}
                options={refOptions("electronicAccessRelationships", t("selectType"))} /></div>
              <div style={{ flex: 3 }}><FTextArea name={`${f}.uri`} id={`electronicAccess-${i}-uri`} ariaLabel={`${t("uri")}, ${t("electronicAccess")} ${i + 1}`} /></div>
              <div style={{ flex: 2 }}><FTextArea name={`${f}.linkText`} id={`electronicAccess-${i}-link`} ariaLabel={`${t("linkText")}, ${t("electronicAccess")} ${i + 1}`} /></div>
              <div style={{ flex: 2 }}><FTextArea name={`${f}.materialsSpecification`} id={`electronicAccess-${i}-mat`} ariaLabel={`${t("materialsSpecification")}, ${t("electronicAccess")} ${i + 1}`} /></div>
              <div style={{ flex: 2 }}><FTextArea name={`${f}.publicNote`} id={`electronicAccess-${i}-note`} ariaLabel={`${t("urlPublicNote")}, ${t("electronicAccess")} ${i + 1}`} /></div>
            </div>
          )} />
      </Acc>

      {item && (
        <Acc id="acc10" labelId="ui-inventory.boundWithTitles">
          <BoundWithStub />
        </Acc>
      )}
    </>
  );
}

/** HRID is set by FOLIO when the item is saved; the field is shown read-only, as in ItemForm.js (additem_hrid). */
function HridField() {
  const { input } = useField<string>("hrid");
  return (
    <FText name="hrid" id="additem_hrid" labelId="ui-inventory.itemHrid" disabled
      hint={input.value ? undefined : <FormattedMessage id="ui-inventory.itemTemplates.hridHint" />} />
  );
}

/** Status is always Available on a new item and cannot be changed in the form (status.name, additem_status). */
function StatusField() {
  const intl = useIntl();
  return (
    <div className="fld">
      <TextField id="additem_status" label={<FormattedMessage id="ui-inventory.status" />} disabled marginBottom0 hasClearIcon={false}
        value={intl.formatMessage({ id: "ui-inventory.item.status.available" })} onChange={() => undefined} />
    </div>
  );
}

function DamagedStatus() {
  const intl = useIntl();
  const form = useForm();
  return (
    <div onChangeCapture={() => {
      // ItemForm.js stamps today's date when the damaged status changes (OnChange, lines 896-900).
      form.change("itemDamagedStatusDate", new Date().toISOString().slice(0, 10));
    }}>
      <FSelect name="itemDamagedStatusId" id="input_item_damaged_status_id" labelId="ui-inventory.itemDamagedStatus"
        options={refOptions("itemDamagedStatuses", intl.formatMessage({ id: "ui-inventory.selectStatus" }))} />
    </div>
  );
}

function LocationField({ name, id, labelId, tpl, inactive }: { name: string; id: string; labelId: string; tpl: "permLocation" | "tempLocation"; inactive: readonly string[] }) {
  const { input } = useField<string>(name);
  return (
    <LocationTagFrame tpl={tpl} id={id}>
      {(label) => (
        <LocationSelectionWithCheck id={id} label={label(labelId)} value={input.value ?? ""} onChange={input.onChange}
          onBlur={input.onBlur} inactive={inactive} />
      )}
    </LocationTagFrame>
  );
}

/** Location pickers take no aria-describedby, so their tag goes inside the label. */
function LocationTagFrame({ tpl, id, children }: { tpl: "permLocation" | "tempLocation"; id: string; children: (label: (labelId: string) => ReactNode) => ReactNode }) {
  const tagged = useContext(TaggedContext)(tpl);
  return (
    <div className={`fld${tagged ? " filled" : ""}`}>
      {children((labelId) => <><span><FormattedMessage id={labelId} /></span>{tagged && <Tag id={`${id}-tag`} />}</>)}
    </div>
  );
}

/**
 * STUB: FOLIO adds bound-with titles through BoundWithModal, which searches instances (ItemForm.js,
 * BoundWithTitlesFields.js). There is no instance search here, so the list stays empty and the button is off.
 */
function BoundWithStub() {
  return (
    <div className="fld">
      <p className="fieldhint" id="bound-with-stub"><FormattedMessage id="ui-inventory.itemTemplates.boundWith.stub" /></p>
      <Button id="bound-with-add-button" disabled marginBottom0 aria-describedby="bound-with-stub">
        <FormattedMessage id="ui-inventory.boundWithTitles.add" />
      </Button>
    </div>
  );
}
