import { PageHeading } from "../../components/ui";
import type { SavedItem } from "../../domain/types";
import * as S from "../../state/store";
import { Accordion, AccordionSet, Button, Col, H2, KeyValue, MultiColumnList, Pane, Paneset, Row } from "../../stripes";

export const holdingsLabel = (h: { location: string; callNumber: string }) => `Holdings: ${h.location} > ${h.callNumber}`;

export function InstanceView() {
  const { data, presenter } = S.useAppState();
  const { instance, holdings } = data;
  const items = data.items.filter((i) => i.holdingsId === holdings.id);

  return (
    <Paneset>
      <Pane id="instance" defaultWidth="fill" paneTitle={`Instance • ${instance.title}`} paneSub={`HRID ${instance.hrid}`}>
        <PageHeading>{instance.title}</PageHeading>
        <p className="lead">Instance · HRID {instance.hrid} · {instance.publication} · Sample record</p>
        <AccordionSet>
          <Accordion id="instance-admin" label="Administrative data" headerProps={H2}>
            <Row>
              <Col xs={3}><KeyValue label="Instance HRID" value={instance.hrid} /></Col>
              <Col xs={3}><KeyValue label="Source" value="MARC" /></Col>
              <Col xs={6}><KeyValue label="Publication" value={instance.publication} /></Col>
            </Row>
          </Accordion>
          <Accordion id="instance-holdings" label="Holdings" headerProps={H2}>
            <section className="holdings" aria-label={holdingsLabel(holdings)}>
              <div className="holdingshead">
                <h3 className="holdingstitle">{holdingsLabel(holdings)}</h3>
                <Button id="clickable-add-item" buttonStyle="primary" marginBottom0 onClick={S.openAddItem}>Add item</Button>
              </div>
              <MultiColumnList<SavedItem>
                id="holdings-items"
                ariaLabel={`Items on ${holdingsLabel(holdings)}`}
                contentData={items}
                visibleColumns={["barcode", "status", "copyNumber", "materialType", "permLoan", "volume"]}
                columnMapping={{ barcode: "Item: barcode", status: "Status", copyNumber: "Copy number", materialType: "Material type", permLoan: "Loan type", volume: "Volume" }}
                formatter={{
                  barcode: (i) => (
                    <div>
                      <button type="button" className="linkbtn" onClick={() => S.go({ name: "item", hrid: i.hrid })}>{i.barcode || "(no barcode)"}</button>
                      <div className="fieldhint">{i.hrid}</div>
                    </div>
                  ),
                  copyNumber: (i) => i.copyNumber || "–",
                  volume: (i) => i.volume || "–",
                }}
                interactive={false}
                isEmptyMessage="No items yet."
              />
            </section>
          </Accordion>
        </AccordionSet>
        {presenter && <p className="presenter">Presenter note: this screen is unchanged from today. Staff open the instance and click Add item on the right holdings record.</p>}
      </Pane>
    </Paneset>
  );
}
