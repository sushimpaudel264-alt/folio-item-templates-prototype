import { h } from "./dom";
import * as S from "./store";
import type { AppData } from "./types";
import { addItemView, switchDialog } from "./views/addItem";
import { editorView } from "./views/editor";
import { instanceView } from "./views/instance";
import { settingsView } from "./views/settings";

/** Hooks an embedding host provides. Optional, so the page also runs standalone. */
interface HostHot {
  snapshot(fn: () => unknown): void;
  ready?(cb: (data: unknown) => void): void;
  data?: unknown;
}
declare global {
  interface Window { host?: { hot?: HostHot } }
}

function render(): void {
  const s = S.getState();
  const inInventory = s.view === "instance" || s.view === "add";

  const top = document.getElementById("top");
  top?.replaceChildren(
    h("b", null, "FOLIO"),
    h("button", { class: inInventory ? "on" : "", onclick: () => S.go("instance") }, "Inventory"),
    h("button", { class: !inInventory ? "on" : "", onclick: () => S.go("settings") }, "Settings"),
    h("span", { class: "sp" }),
    h("span", { class: "who" }, "Signed in as Catherine (cataloging manager and cataloger)"));

  const views = { settings: settingsView, edit: editorView, instance: instanceView, add: addItemView };
  document.getElementById("app")?.replaceChildren(views[s.view]());

  document.getElementById("modal")?.replaceChildren(
    ...(s.pendingSwitch !== null ? [switchDialog(s.pendingSwitch)] : []));

  try { window.host?.hot?.snapshot(() => JSON.parse(JSON.stringify(s.data))); } catch { /* demo state is optional */ }
}

function isAppData(x: unknown): x is AppData {
  return typeof x === "object" && x !== null && Array.isArray((x as AppData).templates);
}

document.getElementById("reset")?.addEventListener("click", S.resetDemo);
S.subscribe(render);

const hot = window.host?.hot;
const start = (d: unknown) => S.load(isAppData(d) ? d : null);
if (hot?.ready) hot.ready(start); else start(hot?.data);
