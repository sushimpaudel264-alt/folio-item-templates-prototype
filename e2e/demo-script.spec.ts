import {
  callout, chosen, createMonograph, demoPage, errorSummary, expect, fresh, modal, nav, openAddItem, samDefaultMonograph, signInAs, tagOf,
  templateActions, test,
} from "./helpers";

test.beforeEach(async ({ page }) => { await fresh(page); });

const ACCORDIONS = [
  "Administrative data", "Item data", "Enumeration data", "Condition", "Item notes",
  "Loan and availability", "Location", "Electronic access", "Bound-with and analytics",
];

test.describe("Step 1: the problem", () => {
  test("R9: e2e step 1, Sam's Add item opens blank in FOLIO's item form, with Save off until a change", async ({ page }) => {
    await openAddItem(page);
    await expect(page.locator("#additem_template")).toHaveValue("");
    await expect(page.locator(".tag")).toHaveCount(0);
    await expect(page.locator("#additem_materialType")).toHaveValue("");
    await expect(page.locator("#additem_barcode")).toBeFocused();
    await expect(page.getByText("Assigned when you save")).toBeVisible();
    await expect(page.locator("#additem_status")).toHaveValue("Available");
    await expect(page.locator("#additem_status")).toBeDisabled();
    await expect(page.getByRole("heading", { level: 2, name: "Item record" })).toBeVisible();
    await expect(page.locator(".formbody h3")).toHaveText(ACCORDIONS);
    for (const id of ["acc01", "acc02", "acc03", "acc04", "acc05", "acc06", "acc08", "acc09", "acc10"]) {
      await expect(page.locator(`#${id}`), id).toHaveCount(1);
    }
    await expect(page.locator("#clickable-save-item")).toBeDisabled();
    await page.locator("#additem_copynumber").fill("1");
    await expect(page.locator("#clickable-save-item")).toBeEnabled();
  });

  test("R9: e2e Collapse all and Expand all close and open every accordion", async ({ page }) => {
    await openAddItem(page);
    await page.getByRole("button", { name: "Collapse all" }).click();
    await expect(page.locator("#additem_copynumber")).toBeHidden();
    await page.getByRole("button", { name: "Expand all" }).click();
    await expect(page.locator("#additem_copynumber")).toBeVisible();
  });

  test("R10: e2e step 1, presenter mode shows the Today in FOLIO note", async ({ page }) => {
    await demoPage(page, "Walkthrough");
    await page.getByLabel("Show the walkthrough bar on every screen, and presenter notes").check();
    await expect(page.getByRole("complementary", { name: "Walkthrough" })).toContainText("Step 1 of 8");
    await openAddItem(page);
    await expect(page.getByText("Today in FOLIO:")).toBeVisible();
    await expect(page.locator("#clickable-save-item")).toBeDisabled();
  });
});

test.describe("Step 2: set up once", () => {
  test("R1: e2e step 2, Maria creates Gorgas monograph with only five values", async ({ page }) => {
    await signInAs(page, "maria");
    await nav(page, "Settings");
    await page.getByRole("button", { name: "New" }).click();
    await expect(page.getByRole("note").filter({ hasText: "Never saved in a template" })).toContainText("barcode");
    // The editor holds only template fields: no barcode, no enumeration, no bound-with.
    await expect(page.locator("#additem_barcode")).toHaveCount(0);
    await expect(page.locator("#acc03, #acc04, #acc10")).toHaveCount(0);
    await expect(page.locator("#clickable-save-template")).toBeDisabled();
    await page.locator("#template-desc").fill("x");
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(page.locator("#template-name-err")).toHaveText("Please fill this in to continue");
    await page.getByRole("button", { name: "Cancel" }).click();
    await modal(page, "Are you sure?").getByRole("button", { name: "Close without saving" }).click();
    await createMonograph(page);
    const row = page.getByRole("row", { name: /Gorgas monograph/ });
    await expect(row).toContainText("book");
    await expect(row).toContainText("Can circulate");
  });

  test("R1: e2e the list opens a detail pane whose Actions menu edits, duplicates and deletes", async ({ page }) => {
    await signInAs(page, "maria");
    await nav(page, "Settings");
    await templateActions(page, "Reference book");
    await expect(page.locator("#template-detail")).toContainText("Reading room");
    await expect(page.getByRole("menuitem")).toHaveText(["Edit", "Duplicate", "Set as my default", "Delete"]);
    await page.getByRole("menuitem", { name: "Duplicate" }).click();
    await expect(callout(page)).toContainText("Template duplicated.");
    await expect(page.locator("#template-detail")).toContainText("Reference book (copy)");
  });

  test("R1: e2e catalogers see templates read-only, with only Set as my default", async ({ page }) => {
    await signInAs(page, "sam");
    await nav(page, "Settings");
    await expect(page.getByRole("button", { name: "New" })).toHaveCount(0);
    await expect(page.getByText("Ask a cataloging manager to change templates.")).toBeVisible();
    await templateActions(page, "Reference book");
    await expect(page.getByRole("menuitem")).toHaveText(["Set as my default"]);
  });
});

test.describe("Step 3: every day", () => {
  test("R7: e2e step 3, Add item opens pre-filled with tags and an edited field loses its tag", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await expect(page.locator("#additem_template")).toHaveValue(/t\d+/);
    await expect(chosen(page, "additem_template")).toHaveText("Gorgas monograph (my default)");
    await expect(chosen(page, "additem_materialType")).toHaveText("book");
    for (const id of ["additem_materialType", "additem_loanTypePerm", "additem_copynumber", "additem_numberofpieces"]) {
      await expect(tagOf(page, id), id).toHaveText("From template");
    }
    await expect(page.locator(".tag")).toHaveCount(4);
    await expect(page.locator("#additem_copynumber")).toHaveAttribute("aria-describedby", /additem_copynumber-tag/);
    await page.locator("#additem_copynumber").fill("2");
    await expect(tagOf(page, "additem_copynumber")).toHaveCount(0);
    await expect(page.locator(".tag")).toHaveCount(3);
  });

  test("R7: e2e applying a template alone does not warn on Cancel; a change does", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1, name: "The sound and the fury" })).toBeVisible();

    await openAddItem(page);
    await page.locator("#additem_copynumber").fill("2");
    await page.getByRole("button", { name: "Cancel" }).click();
    const dialog = modal(page, "Are you sure?");
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(dialog.getByRole("button", { name: "Keep editing" })).toBeFocused();
    await dialog.getByRole("button", { name: "Keep editing" }).click();
    await expect(page.locator("#additem_copynumber")).toHaveValue("2");
    await nav(page, "Settings");
    await modal(page, "Are you sure?").getByRole("button", { name: "Close without saving" }).click();
    await expect(page.locator("#item-templates")).toBeVisible();
  });

  test("R12: e2e step 3, Generate fills barcode and accession number and keeps the tags", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.getByRole("button", { name: "Generate barcode" }).click();
    await page.getByRole("button", { name: "Generate accession number" }).click();
    await expect(page.locator("#additem_barcode")).toHaveValue(/^3123400\d{7}$/);
    await expect(page.locator("#additem_accessionnumber")).toHaveValue(/^ACC-\d{6}$/);
    await expect(page.locator(".tag")).toHaveCount(4);
  });

  test("R4: e2e copy-specific fields are on the form but never pre-filled", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    for (const id of [
      "additem_barcode", "additem_accessionnumber", "additem_itemidentifier", "additem_callnumber", "additem_enumeration",
      "additem_chronology", "additem_volume", "additem_displaySummary", "input_missing_pieces", "input_number_of_missing_pieces",
    ]) {
      await expect(page.locator(`#${id}`), id).toHaveValue("");
    }
    await expect(page.locator("#bound-with-add-button")).toBeDisabled();
  });

  test("R10: e2e step 3, a pre-filled item saves without editing and appears under its holdings", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#additem_barcode").fill("31234005679015");
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "The sound and the fury" })).toBeVisible();
    await expect(callout(page)).toHaveText(/^The item - HRID it\d{11} has been successfully saved\.$/);
    const row = page.getByRole("row", { name: /31234005679015/ });
    await expect(row).toContainText("Available");
    await expect(row).toContainText("book");
    await expect(row).toContainText("Can circulate");
  });

  test("R10: e2e an untouched pre-filled form can be saved straight away", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await expect(page.locator("#clickable-save-item")).toBeEnabled();
    await page.locator("#clickable-save-item").click();
    await expect(callout(page)).toContainText("has been successfully saved");
  });

  test("R16: e2e the saved item screen shows its holdings and an unchanged instance", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#additem_barcode").fill("31234005679015");
    await page.locator("#additem_volume").fill("c.2");
    await page.getByRole("button", { name: "Save & close" }).click();
    await page.getByRole("button", { name: "31234005679015" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Item · 31234005679015 · Available");
    const linked = page.getByRole("region", { name: "Linked records" });
    await expect(linked).toContainText("Holdings: Gorgas Library > PS3511.A86 S6 1929");
    await expect(linked).toContainText("The sound and the fury (in00000000101)");
    await expect(linked).toContainText("Unchanged. Compared field by field with the original sample record.");
    await expect(page.getByRole("region", { name: "Item record" })).toContainText("c.2");
  });

  test("R11: e2e Save & keep editing is marked proposed and keeps the saved item open", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await expect(page.locator(".proposed")).toHaveText("Proposed");
    await expect(page.locator("#clickable-save-keep-editing")).toHaveAccessibleDescription(/^Proposed: FOLIO shows Save & keep editing only when editing an item/);
    await page.locator("#additem_barcode").fill("31234005679016");
    await page.getByRole("button", { name: "Save & keep editing" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Edit item · it\d{11}$/);
    await expect(page.locator("#additem_hrid")).toHaveValue(/^it\d{11}$/);
    await expect(page.locator("#clickable-save-item")).toBeDisabled();
    await page.locator("#additem_volume").fill("v.1");
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(page.getByRole("row", { name: /31234005679016/ })).toHaveCount(1);
  });
});

test.describe("Step 4: switch safely", () => {
  test("R8: e2e step 4, switching after an edit asks first; Keep keeps the edit, Apply replaces it", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#additem_copynumber").fill("2");
    await page.locator("#additem_barcode").fill("31234005679030");
    await page.locator("#additem_template").selectOption({ label: "Gorgas DVD" });
    const dialog = modal(page, "Switch template?");
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(dialog).toContainText("You changed: Copy number.");
    await expect(dialog).toContainText('fills every other field from "Gorgas DVD"');
    await dialog.getByRole("button", { name: "Keep my values" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("#additem_copynumber")).toHaveValue("2");
    await expect(chosen(page, "additem_materialType")).toHaveText("dvd");
    await expect(page.locator("#additem_barcode")).toHaveValue("31234005679030");

    await page.locator("#additem_template").selectOption({ label: "Gorgas monograph (my default)" });
    await dialog.getByRole("button", { name: "Apply template" }).click();
    await expect(page.locator("#additem_copynumber")).toHaveValue("1");
    await expect(chosen(page, "additem_materialType")).toHaveText("book");
    await expect(tagOf(page, "additem_copynumber")).toHaveText("From template");
    // Copy-specific values are never touched by a switch, whichever button is pressed.
    await expect(page.locator("#additem_barcode")).toHaveValue("31234005679030");
  });

  test("R8: e2e switching with nothing changed asks nothing and leaves Cancel quiet", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#additem_template").selectOption({ label: "Gorgas DVD" });
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(chosen(page, "additem_materialType")).toHaveText("dvd");
    await expect(page.locator("#notes-0-note")).toHaveValue("Check disc and case on return");
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("R6: e2e the Template menu switches templates and None clears them", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#additem_template").selectOption({ label: "Reference book" });
    await expect(chosen(page, "additem_loanTypePerm")).toHaveText("Reading room");
    await expect(page.locator("#additem_permanentlocation")).toContainText("Gorgas Library > Reference");
    await page.locator("#additem_template").selectOption({ label: "None" });
    await expect(page.locator("#additem_loanTypePerm")).toHaveValue("");
    await expect(page.locator(".tag")).toHaveCount(0);
  });
});

test.describe("Step 5: safety", () => {
  test("R11: e2e step 5, a duplicate barcode is refused with an announced error", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#additem_barcode").fill("31234005678900");
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(errorSummary(page)).toContainText("Barcode: This barcode has already been taken");
    await expect(page.locator("#additem_barcode")).toBeFocused();
    await expect(page.locator("#additem_barcode")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#additem_barcode")).toHaveAttribute("aria-describedby", /additem_barcode-err/);
  });

  test("R11: e2e required fields are checked, with FOLIO's messages", async ({ page }) => {
    await openAddItem(page);
    await page.locator("#additem_barcode").fill("31234005679040");
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(errorSummary(page)).toContainText("Material type: Please select to continue");
    await expect(errorSummary(page)).toContainText("Permanent loan type: Please select to continue");
    await expect(page.locator("#additem_materialType")).toBeFocused();
  });

  test("R11: e2e a note row needs both its type and its text", async ({ page }) => {
    await openAddItem(page);
    await page.getByRole("button", { name: "Add note" }).click();
    await page.locator("#notes-0-note").fill("Signed copy");
    await page.locator("#additem_materialType").selectOption({ label: "book" });
    await page.locator("#additem_loanTypePerm").selectOption({ label: "Can circulate" });
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(errorSummary(page)).toContainText("Item notes 1: Please select to continue");
    await expect(page.locator("#notes-0-type")).toBeFocused();
  });

  test("R13: e2e step 5, Alex's default is unaffected by Sam's", async ({ page }) => {
    await samDefaultMonograph(page);
    await signInAs(page, "alex");
    await openAddItem(page);
    await expect(chosen(page, "additem_template")).toHaveText("Gorgas DVD (my default)");
    await expect(chosen(page, "additem_materialType")).toHaveText("dvd");
    await signInAs(page, "sam");
    await openAddItem(page);
    await expect(chosen(page, "additem_template")).toHaveText("Gorgas monograph (my default)");
  });

  test("R14: e2e step 5, editing the template does not change the saved item", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#additem_barcode").fill("31234005679015");
    await page.getByRole("button", { name: "Save & close" }).click();
    await signInAs(page, "maria");
    await nav(page, "Settings");
    await templateActions(page, "Gorgas monograph");
    await page.getByRole("menuitem", { name: "Edit" }).click();
    await expect(page.locator("#template-name")).toHaveValue("Gorgas monograph");
    await page.locator("#additem_materialType").selectOption({ label: "text" });
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(callout(page)).toContainText("Items already saved are not changed.");
    await nav(page, "Inventory");
    await page.getByRole("button", { name: "31234005679015" }).click();
    const record = page.getByRole("region", { name: "Item record" });
    await expect(record).toContainText("book");
    await expect(record).not.toContainText("text");
  });
});

test.describe("Step 6: edge cases", () => {
  test("R15: e2e step 6, a deleted loan type is left blank and named in a message", async ({ page }) => {
    await demoPage(page, "Demo controls");
    await page.getByRole("checkbox", { name: "Reading room" }).check();
    await openAddItem(page);
    await page.locator("#additem_template").selectOption({ label: "Reference book" });
    await expect(page.getByText('Permanent loan type "Reading room" was deleted in Settings, so it was left blank.')).toBeVisible();
    await expect(page.locator("#additem_loanTypePerm")).toHaveValue("");
    await expect(page.locator("#additem_loanTypePerm option", { hasText: "Reading room" })).toHaveCount(0);
  });

  test("R15: e2e step 6, an inactive location is left blank, named, and asks before it is picked again", async ({ page }) => {
    await demoPage(page, "Demo controls");
    await page.getByRole("checkbox", { name: "Gorgas Library > Reference" }).check();
    await openAddItem(page);
    await page.locator("#additem_template").selectOption({ label: "Reference book" });
    await expect(page.getByText('Permanent location "Gorgas Library > Reference" is inactive, so it was left blank.')).toBeVisible();
    await expect(page.locator("#additem_permanentlocation")).not.toContainText("Gorgas Library > Reference");
    await page.locator("#additem_permanentlocation").click();
    await page.getByRole("option", { name: "Gorgas Library > Reference (Inactive)" }).click();
    const confirm = page.getByRole("dialog").filter({ hasText: "Inactive location" });
    await expect(confirm).toHaveAttribute("aria-modal", "true");
    await expect(confirm).toContainText("This location has a status of inactive. Are you sure you want to select this location?");
    await confirm.getByRole("button", { name: "Yes" }).click();
    await expect(page.locator("#additem_permanentlocation")).toContainText("Gorgas Library > Reference (Inactive)");
  });

  test("R15: e2e step 6, a deleted default opens the form without it and says so", async ({ page }) => {
    await signInAs(page, "maria");
    await nav(page, "Settings");
    await templateActions(page, "Gorgas DVD");
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await modal(page, /^Delete/).getByRole("button", { name: "Delete" }).click();
    await signInAs(page, "alex");
    await openAddItem(page);
    await expect(page.getByText("Your default template was deleted, so this form opened without one.")).toBeVisible();
    await expect(page.locator("#additem_template")).toHaveValue("");
  });

  test("R5: e2e option 3 hides defaults and opens Add item on None", async ({ page }) => {
    await demoPage(page, "Demo controls");
    // Stripes draws the radio button inside its label; people click the label, so the test does too.
    await page.locator('label[for="mode-3"]').click();
    await expect(page.getByLabel("Option 3: a named template per cataloger, no default")).toBeChecked();
    await signInAs(page, "alex");
    await nav(page, "Settings");
    await expect(page.getByRole("columnheader", { name: "My default" })).toHaveCount(0);
    await openAddItem(page);
    await expect(page.locator("#additem_template")).toHaveValue("");
    await page.locator("#additem_template").selectOption({ label: "Video and audio (Alex)" });
    await expect(chosen(page, "additem_loanTypePerm")).toHaveText("Short term (3 days)");
  });
});

test.describe("Step 8: decisions", () => {
  test("R18: e2e step 8, coverage, limits and decisions screens are present, and the banner is on every screen", async ({ page }) => {
    const banner = "Prototype with sample data. Uses FOLIO's component library but is not connected to FOLIO. Nothing is saved to a real system.";
    for (const go of [() => nav(page, "Inventory"), () => nav(page, "Settings"), () => openAddItem(page), () => demoPage(page, "Scope")]) {
      await go();
      await expect(page.getByRole("note").filter({ hasText: banner })).toBeVisible();
    }
    await demoPage(page, "Requirements coverage");
    const r18 = page.getByRole("row", { name: /^R18/ });
    await expect(r18).toContainText("Phase 2, not built");
    await expect(page.getByRole("row", { name: /^R19/ })).toContainText("Phase 2, not built");
    await expect(page.getByRole("row", { name: /^R17/ })).toContainText("Cannot be shown in a prototype");
    await page.getByRole("navigation", { name: "Demo" }).getByRole("button", { name: "What this prototype does not prove" }).click();
    await expect(page.getByText("It does not run inside FOLIO.", { exact: false })).toBeVisible();
    await expect(page.getByText("but not the Stripes platform (stripes-core)", { exact: false })).toBeVisible();
    await page.getByRole("navigation", { name: "Demo" }).getByRole("button", { name: "Decisions needed" }).click();
    await expect(page.locator(".block h2")).toHaveCount(7);
    await expect(page.locator("body")).not.toContainText(/feasible|proven|ready for production/i);
  });

  test("R19: e2e Phase 2 entries are shown disabled in Settings", async ({ page }) => {
    await nav(page, "Settings");
    await expect(page.getByText("Phase 2, not built (R19)")).toBeVisible();
    await expect(page.getByText("Phase 2, not built (R18)")).toBeVisible();
    await expect(page.getByRole("button", { name: "Holdings templates" })).toHaveCount(0);
  });
});
