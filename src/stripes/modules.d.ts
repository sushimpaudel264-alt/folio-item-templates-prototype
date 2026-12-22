// @folio/stripes-components ships no type definitions. Each component is typed where it is
// re-exported, in ./index.ts; this only tells TypeScript the files exist.
declare module "@folio/stripes-components/lib/*" {
  const component: unknown;
  export default component;
  export const Accordion: unknown;
  export const AccordionSet: unknown;
  export const AccordionStatus: unknown;
  export const ExpandAllButton: unknown;
  export const Row: unknown;
  export const Col: unknown;
}

declare module "@folio/stripes-components/translations/stripes-components/en.json" {
  const messages: Record<string, string>;
  export default messages;
}

declare module "@folio/stripes-components/lib/*.css";
