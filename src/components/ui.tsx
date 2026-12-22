import { useEffect, useRef, useState, type ReactNode } from "react";
import { Accordion, Button, Dropdown, DropdownMenu, H2, Headline, Modal, ModalFooter } from "../stripes";
import { hasNavigated } from "../state/store";

/**
 * The page's h1. After a screen change, focus moves to it so screen readers announce the new page (R17).
 * Forms pass focusOnArrive={false}: they put the cursor in their first field instead.
 */
export function PageHeading({ children, focusKey, focusOnArrive = true }: { children: ReactNode; focusKey?: string; focusOnArrive?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (focusOnArrive && hasNavigated()) ref.current?.focus(); }, [focusKey, focusOnArrive]);
  return <Headline ref={ref} tag="h1" size="x-large" margin="small" tabIndex={-1}>{children}</Headline>;
}

/**
 * Stripes Modal, which traps focus and closes on Escape (R8, R17).
 * returnFocusId: where focus goes on close, when that is not the element that opened it;
 * if that element is gone (the row was deleted), focus goes to the main region.
 */
export function Dialog({ title, children, onCancel, footer, returnFocusId }: {
  title: string; children: ReactNode; onCancel: () => void; footer: ReactNode; returnFocusId?: string;
}) {
  useEffect(() => {
    const opener = (returnFocusId ? document.getElementById(returnFocusId) : null)
      ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const t = window.setTimeout(() => document.querySelector<HTMLElement>("[role=dialog] [data-autofocus]")?.focus(), 0);
    return () => {
      window.clearTimeout(t);
      window.setTimeout(() => (opener?.isConnected ? opener : document.getElementById("main"))?.focus(), 0);
    };
  }, [returnFocusId]);
  return (
    <Modal open label={title} dismissible onClose={onCancel} size="small" restoreFocus={false}
      footer={<ModalFooter>{footer}</ModalFooter>}>
      {children}
    </Modal>
  );
}

export interface MenuItem { label: string; onSelect: () => void }

/** The Actions menu, as Stripes renders it on FOLIO records: a Dropdown with menu items (R17). */
export function ActionsMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  // Stripes calls onToggle with no event when focus leaves the menu, from a timer that can still see the
  // menu as open just after Escape closed it. That call may only ever close the menu, never reopen it.
  const onToggle = (e?: unknown) => setOpen((o) => (e === undefined ? false : !o));
  return (
    <Dropdown
      open={open}
      onToggle={onToggle}
      renderTrigger={({ triggerRef, onToggle, ariaProps, keyHandler }) => (
        <Button buttonRef={triggerRef} onClick={(e) => onToggle(e)} onKeyDown={keyHandler} aria-label={label}
          aria-expanded={ariaProps["aria-expanded"]} aria-haspopup="menu" marginBottom0>
          Actions
        </Button>
      )}
      renderMenu={({ onToggle }) => (
        <DropdownMenu role="menu" aria-label={label} onToggle={onToggle}>
          {items.map((it) => (
            <Button key={it.label} buttonStyle="dropdownItem" role="menuitem" marginBottom0
              onClick={() => { onToggle(); it.onSelect(); }}>
              {it.label}
            </Button>
          ))}
        </DropdownMenu>
      )}
    />
  );
}

/** A form or record section: a Stripes Accordion with an h2 heading. */
export function Section({ id, title, children, hint }: { id: string; title: string; children: ReactNode; hint?: string }) {
  return (
    <Accordion id={id} label={title} headerProps={H2}>
      {hint && <p className="hint">{hint}</p>}
      {children}
    </Accordion>
  );
}

/**
 * A read-only table styled like Stripes' MultiColumnList. MultiColumnList puts a focusable scroll
 * container between the grid and its rows when no cell is focusable, which axe reports as a critical
 * ARIA error; small read-only tables use a plain table instead (see docs/accessibility.md).
 */
export function StaticTable<Row>({ label, columns, rows, cell }: {
  label: string; columns: readonly { key: string; title: string }[]; rows: readonly Row[]; cell: (row: Row, key: string) => ReactNode;
}) {
  return (
    <table className="mcltable" aria-label={label}>
      <thead><tr>{columns.map((c) => <th key={c.key} scope="col">{c.title}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{columns.map((c) => <td key={c.key}>{cell(r, c.key)}</td>)}</tr>)}</tbody>
    </table>
  );
}

/** A labelled block of content inside a pane, for pages that are not forms. */
export function Block({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="block" aria-label={title}>
      <div className="blockhead">
        <Headline tag="h2" size="medium" margin="none">{title}</Headline>
        {actions}
      </div>
      {children}
    </section>
  );
}
