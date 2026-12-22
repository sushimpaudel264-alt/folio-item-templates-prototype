import { useState } from "react";
import { ActionsMenu, Block, Dialog, PageHeading, StaticTable, type MenuItem } from "../../components/ui";
import { PERMISSIONS } from "../../domain/data";
import type { ItemTemplate } from "../../domain/types";
import * as S from "../../state/store";
import { Button, MultiColumnList, NavList, NavListItem, NavListSection, Pane, Paneset } from "../../stripes";

/** Settings › Inventory, as the second Settings pane in FOLIO. Only Item templates is part of the prototype. */
export function SettingsNav() {
  return (
    <Pane id="settings-nav" defaultWidth="20%" paneTitle="Inventory">
      <NavList aria-label="Settings">
        <NavListSection label="Items" className="navsection">
          <span className="navoff">Loan types</span>
          <span className="navoff">Material types</span>
          <span className="navoff">Number generator options</span>
        </NavListSection>
        <NavListSection label="Templates" className="navsection">
          <NavListItem type="button" isActive aria-current="page" onClick={() => S.go({ name: "settings" })}>Item templates</NavListItem>
          <span className="navoff" aria-disabled="true">Holdings templates <span className="phase">Phase 2, not built (R19)</span></span>
          <span className="navoff" aria-disabled="true">Assign to users <span className="phase">Phase 2, not built (R18)</span></span>
        </NavListSection>
      </NavList>
      <p className="fieldhint navnote">The other Inventory settings are not part of this prototype.</p>
    </Pane>
  );
}

interface TemplateRow { id: string; name: string; desc: string; materialType: string; permLoan: string; template: ItemTemplate }

export function TemplateList() {
  const { data, persona } = S.useAppState();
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
    if (S.can("template.delete")) items.push({ label: "Delete", onSelect: () => setToDelete(t) });
    return items;
  };

  const rows: TemplateRow[] = data.templates.map((t) => ({ id: t.id, name: t.name, desc: t.desc, materialType: t.materialType, permLoan: t.permLoan, template: t }));
  const columns = ["name", "materialType", "permLoan", ...(option1 ? ["myDefault"] : []), "actions"];

  return (
    <Paneset>
      <SettingsNav />
      <Pane id="item-templates" defaultWidth="fill" paneTitle="Item templates" paneSub={`${data.templates.length} templates`}
        lastMenu={manager ? <Button buttonStyle="primary" marginBottom0 onClick={S.newTemplate}>New</Button> : undefined}>
        <PageHeading>Settings › Inventory › Item templates</PageHeading>
        <p className="lead">
          Templates are shared by everyone.{" "}
          {manager ? "Cataloging managers create and edit them here." : "Ask a cataloging manager to change templates."}
          {!option1 && " Option 3 is on: there are no default templates; catalogers pick theirs from the Template menu."}
        </p>
        <MultiColumnList<TemplateRow>
          id="templates-list"
          ariaLabel="Item templates"
          contentData={rows}
          visibleColumns={columns}
          columnMapping={{ name: "Name", materialType: "Material type", permLoan: "Permanent loan type", myDefault: "My default", actions: <span className="sr-only">Actions</span> }}
          columnWidths={{ name: "34%", materialType: "18%", permLoan: "20%", myDefault: "13%", actions: "15%" }}
          formatter={{
            name: (r) => <div><b className="wrap">{r.name}</b>{r.desc && <div className="fieldhint wrap">{r.desc}</div>}</div>,
            materialType: (r) => r.materialType || "–",
            permLoan: (r) => r.permLoan || "–",
            myDefault: (r) => (myDefault === r.id ? <span className="badge">My default</span> : <span className="sr-only">No</span>),
            actions: (r) => {
              const items = menuFor(r.template);
              return items.length > 0 ? <ActionsMenu label={`Actions for ${r.name}`} items={items} /> : null;
            },
          }}
          interactive={false}
          wrapCells
          isEmptyMessage="No templates yet."
        />
        <Block title="Who can do what (proposed permissions)">
          <p className="fieldhint">Permission names are proposed. They have not been checked against any FOLIO release.</p>
          <StaticTable label="Proposed permissions" rows={PERMISSIONS}
            columns={[{ key: "who", title: "Who" }, { key: "can", title: "Can" }, { key: "name", title: "Proposed permission" }]}
            cell={(p, key) => (key === "who" ? p.who : key === "can" ? p.can : <code>{p.name}</code>)} />
        </Block>
      </Pane>
      {toDelete && (
        <Dialog title={`Delete "${toDelete.name}"?`} onCancel={() => setToDelete(null)}
          footer={<>
            <Button buttonStyle="danger" marginBottom0 onClick={() => { S.deleteTemplate(toDelete.id); setToDelete(null); }}>Delete</Button>
            <Button data-autofocus marginBottom0 onClick={() => setToDelete(null)}>Cancel</Button>
          </>}>
          <p>Items already saved from this template are not changed. Anyone who had it as their default will see a message the next time they click Add item.</p>
        </Dialog>
      )}
    </Paneset>
  );
}
