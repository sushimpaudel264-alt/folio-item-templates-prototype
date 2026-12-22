import {
  callout, createMonograph, demoPage, errorSummary, expect, fresh, nav, openAddItem, samDefaultMonograph, signInAs, tagOf, test,
} from "./helpers";

test.beforeEach(async ({ page }) => { await fresh(page); });

test.describe("Step 1: the problem", () => {
  test("R9: e2e step 1, Sam's Add item opens blank with no From template tags", async ({ page }) => {
    await openAddItem(page);
    await expect(page.locator("#a-template")).toHaveValue("");
    await expect(page.locator(".tag")).toHaveCount(0);
    await expect(page.locator("#a-materialType")).toHaveValue("");
    await expect(page.locator("#a-barcode")).toBeFocused();
    await expect(page.getByText("Assigned when you save")).toBeVisible();
    await expect(page.getByText("Available (set by FOLIO)")).toBeVisible();
    await expect(page.locator(".formbody h2")).toHaveText([
      "Administrative data", "Item data", "Enumeration data", "Condition", "Item notes",
      "Loan and availability", "Location", "Electronic access",
    ]);
  });

  test("R10: e2e step 1, presenter mode shows the Today in FOLIO note", async ({ page }) => {
    await demoPage(page, "Walkthrough");
    await page.getByLabel("Show the walkthrough bar on every screen, and presenter notes").check();
    await expect(page.getByRole("complementary", { name: "Walkthrough" })).toContainText("Step 1 of 8");
    await openAddItem(page);
    await expect(page.getByText("Today in FOLIO:")).toBeVisible();
    await expect(page.getByRole("button", { name: "Save & close" })).toBeEnabled();
  });
});

test.describe("Step 2: set up once", () => {
  test("R1: e2e step 2, Maria creates Gorgas monograph with only five values", async ({ page }) => {
    await signInAs(page, "maria");
    await nav(page, "Settings");
    await page.getByRole("button", { name: "New" }).click();
    await expect(page.getByRole("note").filter({ hasText: "Never saved in a template" })).toContainText("barcode");
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(page.locator("#e-name-err")).toHaveText("Please enter a value");
    await page.getByRole("button", { name: "Cancel" }).click();
    await createMonograph(page);
    const row = page.getByRole("row", { name: /Gorgas monograph/ });
    await expect(row).toContainText("book");
    await expect(row).toContainText("Can circulate");
  });

  test("R1: e2e catalogers see templates read-only, with only Set as my default", async ({ page }) => {
    await signInAs(page, "sam");
    await nav(page, "Settings");
    await expect(page.getByRole("button", { name: "New" })).toHaveCount(0);
    await expect(page.getByText("Ask a cataloging manager to change templates.")).toBeVisible();
    await page.getByRole("button", { name: "Actions for Reference book" }).click();
    await expect(page.getByRole("menuitem")).toHaveText(["Set as my default"]);
  });
});

test.describe("Step 3: every day", () => {
  test("R7: e2e step 3, Add item opens pre-filled with tags and an edited field loses its tag", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await expect(page.locator("#a-template")).toHaveValue(/t\d+/);
    await expect(page.locator("#a-template option:checked")).toHaveText("Gorgas monograph (my default)");
    for (const id of ["a-materialType", "a-permLoan", "a-copyNumber", "a-pieces"]) {
      await expect(tagOf(page, id), id).toHaveText("From template");
    }
    await expect(page.locator(".tag")).toHaveCount(4);
    await expect(page.locator("#a-copyNumber")).toHaveAttribute("aria-describedby", /a-copyNumber-tag/);
    await page.locator("#a-copyNumber").fill("2");
    await expect(tagOf(page, "a-copyNumber")).toHaveCount(0);
    await expect(page.locator(".tag")).toHaveCount(3);
  });

  test("R12: e2e step 3, Generate fills barcode and accession number and keeps the tags", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.getByRole("button", { name: "Generate barcode" }).click();
    await page.getByRole("button", { name: "Generate accession number" }).click();
    await expect(page.locator("#a-barcode")).toHaveValue(/^3123400\d{7}$/);
    await expect(page.locator("#a-accessionNumber")).toHaveValue(/^ACC-\d{6}$/);
    await expect(page.locator(".tag")).toHaveCount(4);
  });

  test("R4: e2e copy-specific fields are on the form but never pre-filled", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    for (const id of ["a-barcode", "a-accessionNumber", "a-callNumber", "a-enumeration", "a-chronology", "a-volume", "a-yearCaption", "a-displaySummary", "a-missingPieces"]) {
      await expect(page.locator(`#${id}`), id).toHaveValue("");
    }
  });

  test("R10: e2e step 3, a pre-filled item saves without editing and appears under its holdings", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#a-barcode").fill("31234005679015");
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "The sound and the fury" })).toBeVisible();
    await expect(callout(page)).toHaveText(/^The item - HRID it\d{11} has been successfully saved\.$/);
    const row = page.getByRole("row", { name: /31234005679015/ });
    await expect(row).toContainText("Available");
    await expect(row).toContainText("book");
    await expect(row).toContainText("Can circulate");
  });

  test("R16: e2e the saved item screen shows its holdings and an unchanged instance", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#a-barcode").fill("31234005679015");
    await page.locator("#a-volume").fill("c.2");
    await page.getByRole("button", { name: "Save & close" }).click();
    await page.getByRole("button", { name: "31234005679015" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Item · 31234005679015 · Available");
    const linked = page.getByRole("region", { name: "Linked records" });
    await expect(linked).toContainText("Holdings: Gorgas Library > PS3511.A86 S6 1929");
    await expect(linked).toContainText("The sound and the fury (in00000000101)");
    await expect(linked).toContainText("Unchanged. Compared field by field with the original sample record.");
    await expect(page.getByRole("region", { name: "Item record" })).toContainText("c.2");
  });

  test("R11: e2e Save & keep editing keeps the saved item open", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#a-barcode").fill("31234005679016");
    await page.getByRole("button", { name: "Save & keep editing" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Edit item · it\d{11}$/);
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(page.getByRole("row", { name: /31234005679016/ })).toHaveCount(1);
  });
});

test.describe("Step 4: switch safely", () => {
  test("R8: e2e step 4, switching after an edit asks first; Keep keeps the edit, Apply replaces it", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#a-copyNumber").fill("2");
    await page.locator("#a-template").selectOption({ label: "Gorgas DVD" });
    const dialog = page.getByRole("dialog", { name: "Switch template?" });
    await expect(dialog).toContainText("You changed: Copy number.");
    await expect(dialog).toContainText('fills every other field from "Gorgas DVD"');
    await dialog.getByRole("button", { name: "Keep my values" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("#a-copyNumber")).toHaveValue("2");
    await expect(page.locator("#a-materialType")).toHaveValue("dvd");

    await page.locator("#a-template").selectOption({ label: "Gorgas monograph (my default)" });
    await dialog.getByRole("button", { name: "Apply template" }).click();
    await expect(page.locator("#a-copyNumber")).toHaveValue("1");
    await expect(page.locator("#a-materialType")).toHaveValue("book");
    await expect(tagOf(page, "a-copyNumber")).toHaveText("From template");
  });

  test("R6: e2e the Template menu switches templates and None clears them", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#a-template").selectOption({ label: "Reference book" });
    await expect(page.locator("#a-permLoan")).toHaveValue("Reading room");
    await expect(page.locator("#a-permLocation")).toHaveValue("Gorgas Library > Reference");
    await page.locator("#a-template").selectOption({ label: "None" });
    await expect(page.locator("#a-permLoan")).toHaveValue("");
    await expect(page.locator(".tag")).toHaveCount(0);
  });
});

test.describe("Step 5: safety", () => {
  test("R11: e2e step 5, a duplicate barcode is refused with an announced error", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#a-barcode").fill("31234005678900");
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(errorSummary(page)).toContainText("Barcode: Barcode already exists. Barcodes must be unique.");
    await expect(page.locator("#a-barcode")).toBeFocused();
    await expect(page.locator("#a-barcode")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#a-barcode")).toHaveAttribute("aria-describedby", /a-barcode-err/);
  });

  test("R11: e2e required fields are checked on a blank form", async ({ page }) => {
    await openAddItem(page);
    await page.getByRole("button", { name: "Save & close" }).click();
    await expect(errorSummary(page)).toContainText("Material type: Please select a value");
    await expect(errorSummary(page)).toContainText("Permanent loan type: Please select a value");
    await expect(page.locator("#a-materialType")).toBeFocused();
  });

  test("R13: e2e step 5, Alex's default is unaffected by Sam's", async ({ page }) => {
    await samDefaultMonograph(page);
    await signInAs(page, "alex");
    await openAddItem(page);
    await expect(page.locator("#a-template option:checked")).toHaveText("Gorgas DVD (my default)");
    await expect(page.locator("#a-materialType")).toHaveValue("dvd");
    await signInAs(page, "sam");
    await openAddItem(page);
    await expect(page.locator("#a-template option:checked")).toHaveText("Gorgas monograph (my default)");
  });

  test("R14: e2e step 5, editing the template does not change the saved item", async ({ page }) => {
    await samDefaultMonograph(page);
    await openAddItem(page);
    await page.locator("#a-barcode").fill("31234005679015");
    await page.getByRole("button", { name: "Save & close" }).click();
    await signInAs(page, "maria");
    await nav(page, "Settings");
    await page.getByRole("button", { name: "Actions for Gorgas monograph" }).click();
    await page.getByRole("menuitem", { name: "Edit" }).click();
    await page.locator("#e-materialType").selectOption("text");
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
  test("R15: e2e step 6, a disabled loan type is left blank and named in a message", async ({ page }) => {
    await demoPage(page, "Demo controls");
    await page.getByRole("checkbox", { name: "Reading room" }).check();
    await openAddItem(page);
    await page.locator("#a-template").selectOption({ label: "Reference book" });
    await expect(page.getByText('Permanent loan type "Reading room" is no longer available, so it was left blank.')).toBeVisible();
    await expect(page.locator("#a-permLoan")).toHaveValue("");
    await expect(page.locator("#a-permLoan option", { hasText: "Reading room" })).toHaveCount(0);
  });

  test("R15: e2e step 6, a deleted default opens the form without it and says so", async ({ page }) => {
    await signInAs(page, "maria");
    await nav(page, "Settings");
    await page.getByRole("button", { name: "Actions for Gorgas DVD" }).click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await signInAs(page, "alex");
    await openAddItem(page);
    await expect(page.getByText("Your default template was deleted, so this form opened without one.")).toBeVisible();
    await expect(page.locator("#a-template")).toHaveValue("");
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
    await expect(page.locator("#a-template")).toHaveValue("");
    await page.locator("#a-template").selectOption({ label: "Video and audio (Alex)" });
    await expect(page.locator("#a-permLoan")).toHaveValue("Short term (3 days)");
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
