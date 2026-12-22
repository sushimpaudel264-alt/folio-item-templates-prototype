import { PageHeading } from "../../components/ui";
import { COPY_LABELS, FIELD_LABELS, SAMPLE_INSTANCE, TEMPLATE_KEYS } from "../../domain/data";
import { isEmptyValue } from "../../domain/logic";
import type { CopyFields, SavedItem, TemplateFields, TemplateKey } from "../../domain/types";
import * as S from "../../state/store";
import { Accordion, AccordionSet, Button, Col, H2, KeyValue, Pane, Paneset, Row } from "../../stripes";
import { holdingsLabel } from "./InstanceView";

function show(v: TemplateFields[TemplateKey]): string {
  if (typeof v === "string") return v;
  if (typeof v === "boolean") return v ? "Yes" : "No";
  return v.map((x) => {
    if (typeof x === "string") return x;
    if ("uri" in x) return `${x.relationship}: ${x.uri}${x.linkText ? ` (${x.linkText})` : ""}`;
    return `${x.type}: ${x.text}${x.staffOnly ? " (staff only)" : ""}`;
  }).join("; ");
}

/** The saved item, linked to its holdings and instance (R16). It keeps its own copy of every value (R14). */
export function ItemView({ hrid }: { hrid: string }) {
  const { data } = S.useAppState();
  const back = () => S.go({ name: "instance" });
  const item: SavedItem | undefined = data.items.find((i) => i.hrid === hrid);
  if (!item) {
    return (
      <Paneset>
        <Pane id="item" defaultWidth="fill" paneTitle="Item" dismissible onClose={back}>
          <PageHeading focusKey={hrid}>Item not found</PageHeading>
          <Button onClick={back}>Back to the instance</Button>
        </Pane>
      </Paneset>
    );
  }
  const holdings = data.holdings.id === item.holdingsId ? data.holdings : null;
  const unchanged = JSON.stringify(data.instance) === JSON.stringify(SAMPLE_INSTANCE);
  const filled = TEMPLATE_KEYS.filter((k) => !isEmptyValue(item[k]));
  const copyFilled = (Object.keys(COPY_LABELS) as (keyof CopyFields)[]).filter((k) => item[k] !== "");
  const title = `Item · ${item.barcode || "no barcode"} · ${item.status}`;

  return (
    <Paneset>
      <Pane id="item" defaultWidth="fill" paneTitle={title} paneSub={`HRID ${item.hrid} · ${data.instance.title}`} dismissible onClose={back}>
        <PageHeading focusKey={hrid}>{title}</PageHeading>
        <AccordionSet>
          <Accordion id="item-linked" label="Linked records" headerProps={H2}>
              <Row>
                <Col xs={12} md={4}><KeyValue label="Instance" value={`${data.instance.title} (${data.instance.hrid})`} /></Col>
                <Col xs={12} md={4}><KeyValue label="Holdings" value={holdings ? holdingsLabel(holdings) : "Not found"} /></Col>
                <Col xs={12} md={4}>
                  <KeyValue label="Instance and MARC record"
                    value={unchanged ? "Unchanged. Compared field by field with the original sample record." : "Changed (this should never happen)"} />
                </Col>
              </Row>
              <details>
                <summary>Show the sample MARC fields</summary>
                <pre className="marc">{data.instance.marc.join("\n")}</pre>
              </details>
          </Accordion>
          <Accordion id="item-record" label="Item record" headerProps={H2}>
              <p className="fieldhint">This item keeps its own copy of every value. Editing or deleting a template later does not change it.</p>
              <Row>
                <Col xs={6} md={3}><KeyValue label="Barcode" value={item.barcode || "None"} /></Col>
                <Col xs={6} md={3}><KeyValue label="Status" value={item.status} /></Col>
                {copyFilled.map((k) => <Col key={k} xs={6} md={3}><KeyValue label={COPY_LABELS[k]} value={<span className="wrap">{item[k]}</span>} /></Col>)}
                {filled.map((k) => <Col key={k} xs={6} md={3}><KeyValue label={FIELD_LABELS[k]} value={<span className="wrap">{show(item[k])}</span>} /></Col>)}
              </Row>
          </Accordion>
        </AccordionSet>
        <Button onClick={back}>Back to the instance</Button>
      </Pane>
    </Paneset>
  );
}
