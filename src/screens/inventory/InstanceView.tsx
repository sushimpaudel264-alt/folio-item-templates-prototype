import { useEffect, useRef } from "react";
import { Card, ToastRegion } from "../../components/ui";
import * as S from "../../state/store";

export const holdingsLabel = (h: { location: string; callNumber: string }) => `Holdings: ${h.location} > ${h.callNumber}`;

export function InstanceView() {
  const { data, toast, presenter } = S.useAppState();
  const { instance, holdings } = data;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (S.hasNavigated()) heading.current?.focus(); }, []);
  const items = data.items.filter((i) => i.holdingsId === holdings.id);

  return (
    <div>
      <h1 ref={heading} tabIndex={-1}>{instance.title}</h1>
      <p className="sub">Instance · HRID {instance.hrid} · {instance.publication} · Sample record</p>
      <ToastRegion toast={toast} />
      <Card title="Holdings">
        <div className="hold">
          <div className="bar">
            <h3 className="h3">{holdingsLabel(holdings)}</h3>
            <span className="sp" />
            <button type="button" className="btn sm fill" onClick={S.openAddItem}>Add item</button>
          </div>
          <div className="tablewrap">
            <table>
              <caption className="sr-only">Items on {holdingsLabel(holdings)}</caption>
              <thead>
                <tr>
                  <th scope="col">Item: barcode</th><th scope="col">Status</th><th scope="col">Copy number</th>
                  <th scope="col">Material type</th><th scope="col">Loan type</th><th scope="col">Volume</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.hrid}>
                    <td>
                      <button type="button" className="linkbtn plain" onClick={() => S.go({ name: "item", hrid: i.hrid })}>
                        {i.barcode || "(no barcode)"}
                      </button>
                      <div className="hint">{i.hrid}</div>
                    </td>
                    <td>{i.status}</td><td>{i.copyNumber || "–"}</td><td>{i.materialType}</td><td>{i.permLoan}</td><td>{i.volume || "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {presenter && <p className="presenter">Presenter note: this screen is unchanged from today. Staff open the instance and click Add item on the right holdings record.</p>}
      </Card>
    </div>
  );
}
