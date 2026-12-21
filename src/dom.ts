/** A tiny typed helper for building DOM elements without a framework. */

export type Child = Node | string | null | false | undefined;

export type Props<K extends keyof HTMLElementTagNameMap> =
  Partial<Omit<HTMLElementTagNameMap[K], "style" | "className" | "htmlFor" | "children">> & {
    class?: string;
    style?: string;
    for?: string;
  };

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props<K> | null = null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const c of children) {
    if (c === null || c === false || c === undefined) continue;
    el.append(c);
  }
  if (props) {
    const { class: cls, style, for: htmlFor, ...rest } = props;
    if (cls) el.className = cls;
    if (style) el.setAttribute("style", style);
    if (htmlFor && el instanceof HTMLLabelElement) el.htmlFor = htmlFor;
    // Assigned after children so <select>.value finds its options.
    Object.assign(el, rest);
  }
  return el;
}

export function option(label: string, value: string, selected: boolean): HTMLOptionElement {
  const o = h("option", { value, selected });
  o.textContent = label;
  return o;
}

export function selectOptions(
  list: readonly string[], current: string, blankLabel: string,
): HTMLOptionElement[] {
  return [option(blankLabel, "", current === ""), ...list.map((x) => option(x, x, x === current))];
}
