import { useEffect, useRef } from "react";
import { Card, ToastRegion } from "../../components/ui";
import { COPY_LABELS, FIELD_LABELS, SAMPLE_INSTANCE, TEMPLATE_KEYS } from "../../domain/data";
import { isEmptyValue } from "../../domain/logic";
import type { CopyFields, SavedItem, TemplateFields, TemplateKey } from "../../domain/types";
import * as S from "../../state/store";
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
  const { data, toast } = S.useAppState();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (S.hasNavigated()) heading.current?.focus(); }, [hrid]);
  const item: SavedItem | undefined = data.items.find((i) => i.hrid === hrid);
  if (!item) {
    return (
      <div>
        <h1 ref={heading} tabIndex={-1}>Item not found</h1>
        <button type="button" className="btn" onClick={() => S.go({ name: "instance" })}>Back to the instance</button>
      </div>
    );
  }
  const holdings = data.holdings.id === item.holdingsId ? data.holdings : null;
  const unchanged = JSON.stringify(data.instance) === JSON.stringify(SAMPLE_INSTANCE);
  const filled = TEMPLATE_KEYS.filter((k) => !isEmptyValue(item[k]));
  const copyFilled = (Object.keys(COPY_LABELS) as (keyof CopyFields)[]).filter((k) => item[k] !== "");

  return (
    <div>
      <h1 ref={heading} tabIndex={-1}>Item · {item.barcode || "no barcode"} · {item.status}</h1>
      <p className="sub">HRID {item.hrid} · {data.instance.title}</p>
      <ToastRegion toast={toast} />
      <Card title="Linked records">
        <dl className="dl">
          <dt>Instance</dt><dd>{data.instance.title} ({data.instance.hrid})</dd>
          <dt>Holdings</dt><dd>{holdings ? holdingsLabel(holdings) : "Not found"}</dd>
          <dt>Instance and MARC record</dt>
          <dd>{unchanged ? "Unchanged. Compared field by field with the original sample record." : "Changed (this should never happen)"}</dd>
        </dl>
        <details>
          <summary>Show the sample MARC fields</summary>
          <pre className="marc">{data.instance.marc.join("\n")}</pre>
        </details>
      </Card>
      <Card title="Item record">
        <p className="hint">This item keeps its own copy of every value. Editing or deleting a template later does not change it.</p>
        <dl className="dl">
          <dt>Barcode</dt><dd>{item.barcode || "None"}</dd>
          <dt>Status</dt><dd>{item.status}</dd>
          {copyFilled.map((k) => <Row key={k} label={COPY_LABELS[k]} value={item[k]} />)}
          {filled.map((k) => <Row key={k} label={FIELD_LABELS[k]} value={show(item[k])} />)}
        </dl>
      </Card>
      <button type="button" className="btn" onClick={() => S.go({ name: "instance" })}>Back to the instance</button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <><dt>{label}</dt><dd className="wrap">{value}</dd></>;
}
