import * as S from "../state/store";

export interface Step {
  title: string;
  minutes: string;
  /** What the go action sets up, said before the presenter clicks it. */
  setup: string;
  show: string[];
  go: () => void;
}

export const WALKTHROUGH: readonly Step[] = [
  {
    title: "The problem", minutes: "1 min",
    setup: "Signs in as Sam, with no default template, on the instance.",
    show: [
      "Click Add item: the form opens blank, as it does today.",
      "Material type, loan type, copy number and pieces are typed again for every copy.",
      "Presenter note on the form: today Save stays disabled until a field changes.",
    ],
    go: () => { S.clearDefaultForSam(); S.switchPersona("sam"); S.go({ name: "instance" }); },
  },
  {
    title: "Set up once", minutes: "2 min",
    setup: "Signs in as Maria, cataloging manager, on Settings › Item templates.",
    show: [
      "Click New. Name: Gorgas monograph. Material type: book. Copy number: 1. Number of pieces: 1. Permanent loan type: Can circulate.",
      "Point at the banner listing what is never saved in a template.",
      "Save & close.",
    ],
    go: () => { S.switchPersona("maria"); S.go({ name: "settings" }); },
  },
  {
    title: "Every day", minutes: "2 min",
    setup: "Signs in as Sam with Gorgas monograph as default (created if step 2 was skipped).",
    show: [
      "Optional: Settings › Actions › Set as my default, to show where the default comes from.",
      "Add item: the form opens pre-filled, each filled field tagged From template.",
      "Type a barcode or click Generate. Change Copy number to 2: its tag goes away.",
      "Save & close: the new item appears in the holdings table.",
    ],
    go: () => { S.ensureMonographForSam(); S.switchPersona("sam"); S.go({ name: "instance" }); },
  },
  {
    title: "Switch safely", minutes: "1 min",
    setup: "Opens Add item as Sam.",
    show: [
      "Change a field, then pick Gorgas DVD in the Template menu: the dialog asks first.",
      "Choose Keep my values. Then change a field again and choose Apply template.",
    ],
    go: () => { S.ensureMonographForSam(); S.switchPersona("sam"); S.openAddItem(); },
  },
  {
    title: "Safety", minutes: "1 min",
    setup: "Opens Add item as Sam.",
    show: [
      "Enter barcode 31234005678900, which is already used, and save: the error is shown and announced.",
      "Switch to Alex and click Add item: Alex's own default (Gorgas DVD) is unchanged.",
      "As Maria, edit Gorgas monograph. Then open the item saved in step 3: its values have not changed.",
    ],
    go: () => { S.ensureMonographForSam(); S.switchPersona("sam"); S.openAddItem(); },
  },
  {
    title: "Edge cases", minutes: "1 min",
    setup: "Opens Demo controls.",
    show: [
      "Delete the loan type Reading room and mark the location Gorgas Library > Reference inactive. On Add item, pick Reference book: both fields are blank and a message names each value.",
      "As Maria, delete Gorgas DVD. As Alex, click Add item: the form opens without a template and says why.",
    ],
    go: () => { S.go({ name: "demo", page: "controls" }); },
  },
  {
    title: "Keyboard", minutes: "30 s",
    setup: "Signs in as Sam on the instance.",
    show: [
      "Tab to Add item and press Enter. Type a barcode, Tab through the form, change the Template menu with the arrow keys.",
      "In the dialog, Tab stays inside it and Escape cancels. Save with Enter on Save & close.",
    ],
    go: () => { S.switchPersona("sam"); S.go({ name: "instance" }); },
  },
  {
    title: "Decisions", minutes: "1 min",
    setup: "Opens Requirements coverage.",
    show: [
      "Requirements coverage: what is demonstrated, what is only represented, what is not built.",
      "What this prototype does not prove, then Decisions needed.",
    ],
    go: () => { S.go({ name: "demo", page: "coverage" }); },
  },
];
