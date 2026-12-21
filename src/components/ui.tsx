import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Toast } from "../state/store";

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Modal dialog: traps focus, closes on Escape, returns focus to where it was (R8, R17). */
/** returnFocusId: where focus goes on close, when that is not the element that had focus on open. */
export function Dialog({ title, children, onCancel, footer, returnFocusId }: {
  title: string; children: ReactNode; onCancel: () => void; footer: ReactNode; returnFocusId?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId(), bodyId = useId();
  useEffect(() => {
    const opener = (returnFocusId ? document.getElementById(returnFocusId) : null)
      ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const first = box.current?.querySelector<HTMLElement>("[data-autofocus]") ?? box.current?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus();
    // If the opener is gone (the row was deleted), focus the main region rather than losing focus.
    return () => { (opener?.isConnected ? opener : document.getElementById("main"))?.focus(); };
  }, [returnFocusId]);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); onCancel(); return; }
    if (e.key !== "Tab" || !box.current) return;
    const items = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0], last = items.at(-1);
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  return (
    <div className="modal" onKeyDown={onKeyDown}>
      <div className="box" ref={box} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={bodyId}>
        <h2 id={titleId}>{title}</h2>
        <div id={bodyId}>{children}</div>
        <div className="foot">{footer}</div>
      </div>
    </div>
  );
}

export interface MenuItem { label: string; onSelect: () => void; danger?: boolean }

/** Menu button with arrow-key navigation; Escape closes and returns focus to the button (R17). */
export function ActionsMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const close = (e: MouseEvent) => {
      if (!menu.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const onKey = (e: React.KeyboardEvent) => {
    const all = [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const i = all.indexOf(document.activeElement as HTMLElement);
    const move = (n: number) => { e.preventDefault(); all[(i + n + all.length) % all.length]?.focus(); };
    if (e.key === "ArrowDown") move(1);
    else if (e.key === "ArrowUp") move(-1);
    else if (e.key === "Home") { e.preventDefault(); all[0]?.focus(); }
    else if (e.key === "End") { e.preventDefault(); all.at(-1)?.focus(); }
    else if (e.key === "Escape" || e.key === "Tab") { if (e.key === "Escape") e.preventDefault(); setOpen(false); btn.current?.focus(); }
  };

  return (
    <div className="menuwrap">
      <button ref={btn} type="button" className="btn sm" aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
        aria-label={label} onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); } }}>
        Actions <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="menu" role="menu" id={menuId} ref={menu} aria-label={label} onKeyDown={onKey}>
          {items.map((it) => (
            <button key={it.label} type="button" role="menuitem" tabIndex={-1} className={it.danger ? "danger" : ""}
              onClick={() => { setOpen(false); btn.current?.focus(); it.onSelect(); }}>{it.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Always rendered, so screen readers announce new messages (R17). */
export function ToastRegion({ toast }: { toast: Toast | null }) {
  return (
    <div role="status" aria-live="polite" className="toastslot">
      {toast && <div className={`toast ${toast.kind}`}>{toast.text}</div>}
    </div>
  );
}

export function Card({ children, title, actions }: { children: ReactNode; title?: string; actions?: ReactNode }) {
  return (
    <section className="card" aria-label={title}>
      {(title || actions) && <div className="bar">{title && <h2 className="h2">{title}</h2>}<span className="sp" />{actions}</div>}
      {children}
    </section>
  );
}
