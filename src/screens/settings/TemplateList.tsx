import { useState } from "react";
import { PERMISSIONS } from "../../domain/data";
import type { ItemTemplate } from "../../domain/types";
import { ActionsMenu, Card, Dialog, ToastRegion, type MenuItem } from "../../components/ui";
import * as S from "../../state/store";

export function SettingsNav() {
  return (
    <nav className="card nav" aria-label="Settings">
      <h2 className="navh">Inventory</h2>
      <ul>
        <li><span className="navoff">Loan types</span></li>
        <li><span className="navoff">Material types</span></li>
        <li><span className="navoff">Number generator options</span></li>
      </ul>
      <h2 className="navh">Templates</h2>
      <ul>
        <li><button type="button" className="navon" aria-current="page" onClick={() => S.go({ name: "settings" })}>Item templates</button></li>
        <li>
          <span className="navoff" aria-disabled="true">Holdings templates</span>
          <span className="phase">Phase 2, not built (R19)</span>
        </li>
        <li>
          <span className="navoff" aria-disabled="true">Assign to users</span>
          <span className="phase">Phase 2, not built (R18)</span>
        </li>
      </ul>
      <p className="hint">The other Inventory settings are not part of this prototype.</p>
    </nav>
  );
}

export function TemplateList() {
  const { data, persona, toast } = S.useAppState();
  const [toDelete, setToDelete] = useState<ItemTemplate | null>(null);
  const option1 = data.mode === "option1";
  const myDefault = data.defaults[persona];
  const manager = S.can("template.create");

  const menuFor = (t: ItemTemplate): MenuItem[] => {
    const items: MenuItem[] = [];
    if (S.can("template.edit")) items.push({ label: "Edit", onSelect: () => S.editTemplate(t.id) });
    if (S.can("template.duplicate")) items.push({ label: "Duplicate", onSelect: () => S.duplicateTemplate(t.id) });
    if (S.can("template.setDefault")) {
      items.push(myDefault === t.id
        ? { label: "Remove as my default", onSelect: S.clearMyDefault }
        : { label: "Set as my default", onSelect: () => S.setMyDefault(t.id) });
    }
    if (S.can("template.delete")) items.push({ label: "Delete", danger: true, onSelect: () => setToDelete(t) });
    return items;
  };

  return (
    <div>
      <h1>Settings › Inventory › Item templates</h1>
      <p className="sub">
        {data.templates.length} templates, shared by everyone.{" "}
        {manager ? "Cataloging managers create and edit them here." : "Ask a cataloging manager to change templates."}
        {!option1 && " Option 3 is on: there are no default templates; catalogers pick theirs from the Template menu."}
      </p>
      <div className="split">
        <SettingsNav />
        <div className="stack">
          <ToastRegion toast={toast} />
          <Card title="Item templates" actions={manager ? <button type="button" className="btn fill" onClick={S.newTemplate}>New</button> : null}>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Name</th><th scope="col">Material type</th><th scope="col">Permanent loan type</th>
                    {option1 && <th scope="col">My default</th>}
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {data.templates.length === 0 && <tr><td colSpan={5} className="hint">No templates yet.</td></tr>}
                  {data.templates.map((t) => {
                    const items = menuFor(t);
                    return (
                      <tr key={t.id}>
                        <td><b className="wrap">{t.name}</b>{t.desc && <div className="hint wrap">{t.desc}</div>}</td>
                        <td>{t.materialType || "–"}</td>
                        <td>{t.permLoan || "–"}</td>
                        {option1 && <td>{myDefault === t.id ? <span className="badge">My default</span> : <span className="sr-only">No</span>}</td>}
                        <td className="right">{items.length > 0 && <ActionsMenu label={`Actions for ${t.name}`} items={items} />}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
          <Card title="Who can do what (proposed permissions)">
            <p className="hint">Permission names are proposed. They have not been checked against any FOLIO release.</p>
            <div className="tablewrap">
              <table>
                <thead><tr><th scope="col">Who</th><th scope="col">Can</th><th scope="col">Proposed permission</th></tr></thead>
                <tbody>
                  {PERMISSIONS.map((p) => (
                    <tr key={p.who}><td>{p.who}</td><td>{p.can}</td><td><code>{p.name}</code></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
      {toDelete && (
        <Dialog title={`Delete "${toDelete.name}"?`} onCancel={() => setToDelete(null)}
          footer={<>
            <button type="button" className="btn" data-autofocus onClick={() => setToDelete(null)}>Cancel</button>
            <button type="button" className="btn fill danger" onClick={() => { S.deleteTemplate(toDelete.id); setToDelete(null); }}>Delete</button>
          </>}>
          <p>Items already saved from this template are not changed. Anyone who had it as their default will see a message the next time they click Add item.</p>
        </Dialog>
      )}
    </div>
  );
}
