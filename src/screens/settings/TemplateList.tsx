/**
 * Settings › Inventory › Templates › Item templates, laid out as ui-inventory's list-plus-editor settings pages
 * (src/settings/TargetProfiles.js, which uses EntryManager from stripes-smart-components): settings menu pane,
 * entries pane, and a detail pane for the chosen entry; New and Edit open a full-screen form.
 * EntryManager itself is not used (it needs stripes-connect); this rebuilds its three panes from Stripes components.
 */
import { useEffect, useState } from "react";
import { ActionsMenu, Block, Dialog, PageHeading, StaticTable, type MenuItem } from "../../components/ui";
import { FIELD_GROUPS, FIELD_LABELS, PERMISSIONS } from "../../domain/data";
import { isEmptyValue } from "../../domain/logic";
import { DEFAULT_TEMPLATE_KEY, DEFAULT_TEMPLATE_SCOPE } from "../../domain/settingsEntries";
import type { ItemTemplate, TemplateFields, TemplateKey } from "../../domain/types";
import * as S from "../../state/store";
import { Button, Col, KeyValue, MultiColumnList, NavList, NavListItem, NavListSection, Pane, Paneset, Row } from "../../stripes";

/** Settings › Inventory, as the second Settings pane in FOLIO. Only Item templates is part of the prototype. */
export function SettingsNav() {
  return (
    <Pane id="settings-nav" defaultWidth="20%" paneTitle="Inventory">
      <NavList aria-label="Settings">
        <NavListSection label="Items" className="navsection">
          <span className="navoff">Item note types</span>
          <span className="navoff">Loan types</span>
          <span className="navoff">Material types</span>
        </NavListSection>
        <NavListSection label="Templates" className="navsection">
          <NavListItem type="button" isActive aria-current="page" onClick={() => S.go({ name: "settings" })}>Item templates</NavListItem>
          <span className="navoff" aria-disabled="true">Holdings templates <span className="phase">Phase 2, not built (R19)</span></span>
          <span className="navoff" aria-disabled="true">Assign to users <span className="phase">Phase 2, not built (R18)</span></span>
        </NavListSection>
      </NavList>
      <p className="fieldhint navnote">The other Inventory settings are not part of this prototype. "Templates" is a proposed new group.</p>
    </Pane>
  );
}

interface TemplateRow { id: string; name: string; desc: string; materialType: string; permLoan: string }

export function TemplateList({ selected }: { selected?: string | undefined }) {
  const { data, persona } = S.useAppState();
  const [toDelete, setToDelete] = useState<ItemTemplate | null>(null);
  const option1 = data.mode === "option1";
  const myDefault = data.defaults[persona];
  const manager = S.can("template.create");
  const open = data.templates.find((t) => t.id === selected);
  const detailOpen = open !== undefined;
  // MultiColumnList measures its container only on mount and on window resize, and Stripes' Paneset sizes
  // the panes a moment later; a resize event once they settle lets the columns fit the entries pane.
  useEffect(() => {
    const t = window.setTimeout(() => window.dispatchEvent(new Event("resize")), 50);
    return () => window.clearTimeout(t);
  }, [detailOpen]);

  const rows: TemplateRow[] = data.templates.map((t) => ({ id: t.id, name: t.name, desc: t.desc, materialType: t.materialType, permLoan: t.permLoan }));
  const columns = ["name", "materialType", "permLoan", ...(option1 ? ["myDefault"] : [])];

  return (
    <Paneset>
      <SettingsNav />
      <Pane id="item-templates" defaultWidth="fill" paneTitle="Item templates" paneSub={`${data.templates.length} templates`}
        lastMenu={manager ? <Button id="clickable-create-entry" buttonStyle="primary" marginBottom0 onClick={S.newTemplate}>New</Button> : undefined}>
        <PageHeading>Settings › Inventory › Item templates</PageHeading>
        <p className="lead">
          Templates are shared by everyone.{" "}
          {manager ? "Cataloging managers create and edit them here." : "Ask a cataloging manager to change templates."}
          {!option1 && " Option 3 is on: there are no default templates; catalogers pick theirs from the Template menu."}
          {" "}Choose a template to see it.
        </p>
        <MultiColumnList<TemplateRow>
          id="templates-list"
          ariaLabel="Item templates"
          contentData={rows}
          visibleColumns={columns}
          columnMapping={{ name: "Name", materialType: "Material type", permLoan: "Permanent loan type", myDefault: "My default" }}
          columnWidths={option1 ? { name: "40%", materialType: "20%", permLoan: "25%", myDefault: "15%" } : { name: "45%", materialType: "25%", permLoan: "30%" }}
          formatter={{
            // A button in the cell, not MCL's onRowClick: a clickable Stripes row puts a focusable div between
            // role="row" and its cells, which axe reports as aria-required-children (stripes-components 13.1.2).
            name: (r) => (
              <div>
                <button type="button" className="linkbtn wrap" aria-current={r.id === selected ? "true" : undefined}
                  onClick={() => S.go({ name: "settings", selected: r.id })}><b>{r.name}</b></button>
                {r.desc && <div className="fieldhint wrap">{r.desc}</div>}
              </div>
            ),
            materialType: (r) => r.materialType || "–",
            permLoan: (r) => r.permLoan || "–",
            myDefault: (r) => (myDefault === r.id ? <span className="badge">My default</span> : <span className="sr-only">No</span>),
          }}
          isSelected={({ item }) => item.id === selected}
          wrapCells
          isEmptyMessage="No templates yet."
        />
        <Block title="Who can do what (proposed permissions)">
          <p className="fieldhint">Permission names are proposed. They have not been checked against any FOLIO release.</p>
          <p className="fieldhint">Each cataloger's default is kept as their own settings entry (scope <code>{DEFAULT_TEMPLATE_SCOPE}</code>, key <code>{DEFAULT_TEMPLATE_KEY}</code>, one per user), shaped like a mod-settings entry. Per-user entries would be a new pattern: ui-inventory keeps none today.</p>
          <StaticTable label="Proposed permissions" rows={PERMISSIONS}
            columns={[{ key: "who", title: "Who" }, { key: "can", title: "Can" }, { key: "name", title: "Proposed permission" }]}
            cell={(p, key) => (key === "who" ? p.who : key === "can" ? p.can : <code>{p.name}</code>)} />
        </Block>
      </Pane>
      {open && <TemplateDetail template={open} isDefault={myDefault === open.id} onDelete={() => setToDelete(open)} />}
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

function show(v: TemplateFields[TemplateKey]): string {
  if (typeof v === "string") return v;
  if (typeof v === "boolean") return v ? "Yes" : "No";
  return v.map((x) => {
    if (typeof x === "string") return x;
    if ("uri" in x) return `${x.relationship}: ${x.uri}${x.linkText ? ` (${x.linkText})` : ""}`;
    return `${x.type}: ${x.text}${x.staffOnly ? " (staff only)" : ""}`;
  }).join("; ");
}

/** The detail pane, as EntryManager's detailComponent (TargetProfileDetail.js is ui-inventory's). */
function TemplateDetail({ template: t, isDefault, onDelete }: { template: ItemTemplate; isDefault: boolean; onDelete: () => void }) {
  const items: MenuItem[] = [];
  if (S.can("template.edit")) items.push({ label: "Edit", onSelect: () => S.editTemplate(t.id) });
  if (S.can("template.duplicate")) items.push({ label: "Duplicate", onSelect: () => S.duplicateTemplate(t.id) });
  if (S.can("template.setDefault")) {
    items.push(isDefault ? { label: "Remove as my default", onSelect: S.clearMyDefault } : { label: "Set as my default", onSelect: () => S.setMyDefault(t.id) });
  }
  if (S.can("template.delete")) items.push({ label: "Delete", onSelect: onDelete });
  const filled = FIELD_GROUPS.flat().filter((k) => !isEmptyValue(t[k]));
  return (
    <Pane id="template-detail" defaultWidth="35%" paneTitle={t.name} dismissible onClose={() => S.go({ name: "settings" })}
      lastMenu={items.length > 0 ? <ActionsMenu label={`Actions for ${t.name}`} items={items} /> : undefined}>
      <section aria-label={t.name}>
        {isDefault && <p><span className="badge">My default</span></p>}
        <Row>
          <Col xs={12}><KeyValue label="Description" value={t.desc || "–"} /></Col>
          {filled.map((k) => <Col key={k} xs={12} md={6}><KeyValue label={FIELD_LABELS[k]} value={<span className="wrap">{show(t[k])}</span>} /></Col>)}
        </Row>
        {filled.length === 0 && <p className="fieldhint">This template fills no fields.</p>}
      </section>
    </Pane>
  );
}
