import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { callout, demoPage, errorSummary, expect, fresh, nav, openAddItem, samDefaultMonograph, signInAs, test } from "./helpers";

const SCREENS: readonly [string, (p: Page) => Promise<void>][] = [
  ["Instance", async () => {}],
  ["Add item, blank", openAddItem],
  ["Add item, pre-filled", async (p) => { await samDefaultMonograph(p); await openAddItem(p); }],
  ["Add item, switch dialog", async (p) => {
    await samDefaultMonograph(p); await openAddItem(p); await p.locator("#a-copyNumber").fill("2");
    await p.locator("#a-template").selectOption({ label: "Gorgas DVD" });
    await expect(p.getByRole("dialog")).toBeVisible();
  }],
  ["Add item, validation errors", async (p) => {
    await openAddItem(p); await p.locator("#a-barcode").fill("31234005678900");
    await p.getByRole("button", { name: "Save & close" }).click(); await expect(errorSummary(p)).toBeVisible();
  }],
  ["Add item, disabled value and presenter note", async (p) => {
    await demoPage(p, "Demo controls"); await p.getByRole("checkbox", { name: "Reading room" }).check();
    await p.getByLabel(/^Presenter mode/).check();
    await openAddItem(p); await p.locator("#a-template").selectOption({ label: "Reference book" });
  }],
  ["Saved item", async (p) => { await nav(p, "Inventory"); await p.getByRole("button", { name: "31234005678900" }).click(); }],
  ["Settings, manager, with Actions menu open", async (p) => {
    await signInAs(p, "maria"); await nav(p, "Settings");
    await p.getByRole("button", { name: "Actions for Gorgas DVD" }).click();
  }],
  ["Settings, delete dialog", async (p) => {
    await signInAs(p, "maria"); await nav(p, "Settings");
    await p.getByRole("button", { name: "Actions for Gorgas DVD" }).click();
    await p.getByRole("menuitem", { name: "Delete" }).click();
  }],
  ["Settings, cataloger", async (p) => { await nav(p, "Settings"); }],
  ["Template editor with every repeatable row added", async (p) => {
    await signInAs(p, "maria"); await nav(p, "Settings"); await p.getByRole("button", { name: "New" }).click();
    await p.getByRole("button", { name: "Save & close" }).click();
    for (const b of ["Add administrative note", "Add note", "Add check in / check out note", "Add electronic access"]) {
      await p.getByRole("button", { name: b }).click();
    }
    await p.getByLabel("Statistical code to add").selectOption("gift - Gift");
    await p.getByRole("button", { name: "Add code" }).click();
  }],
  ["Demo, walkthrough with presenter bar", async (p) => { await demoPage(p, "Walkthrough"); await p.locator("#presenter").check(); }],
  ["Demo, requirements coverage", async (p) => { await demoPage(p, "Requirements coverage"); await p.locator("td details summary").first().click(); }],
  ["Demo, decisions needed", (p) => demoPage(p, "Decisions needed")],
  ["Demo, scope", (p) => demoPage(p, "Scope")],
  ["Demo, what this prototype does not prove", (p) => demoPage(p, "What this prototype does not prove")],
  ["Demo, controls", (p) => demoPage(p, "Demo controls")],
];

// Stripes has one light theme and no dark mode, so the page is checked as Stripes draws it.
test.describe("axe", () => {
    for (const [name, setup] of SCREENS) {
      test(`R17: e2e axe finds no serious or critical violations: ${name}`, async ({ page }) => {
        await fresh(page);
        await setup(page);
        // Stripes callouts and accordions animate in; scan the settled page, not a half-faded one.
        await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
        const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
        const bad = result.violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
        expect(bad).toEqual([]);
      });
    }
});

test.describe("narrow layout", () => {
  test.use({ viewport: { width: 700, height: 900 } });
  test("R17: e2e at 700 px nothing scrolls sideways and tagged fields line up with their neighbours", async ({ page }) => {
    await fresh(page);
    await samDefaultMonograph(page);
    await openAddItem(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(700);
    const top = async (id: string) => (await page.locator(`#${id}`).boundingBox())?.y ?? -1;
    expect(Math.abs(await top("a-permLoan") - await top("a-tempLoan"))).toBeLessThanOrEqual(2);
    expect(Math.abs(await top("a-materialType") - await top("a-callNumberType"))).toBeLessThanOrEqual(2);
  });
});

/** Presses Tab (or Shift+Tab) until the focused element matches, like a keyboard user would. */
async function tabTo(page: Page, matches: string, back = false, max = 80): Promise<void> {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate((sel) => document.activeElement?.matches(sel) ?? false, matches)) return;
    await page.keyboard.press(back ? "Shift+Tab" : "Tab");
  }
  throw new Error(`Focus never reached ${matches}`);
}

test.describe("Step 7: keyboard", () => {
  test("R17: e2e step 7, one Add item pass by keyboard only", async ({ page }) => {
    await fresh(page);
    await samDefaultMonograph(page);
    await nav(page, "Inventory");

    await tabTo(page, "#clickable-add-item");
    await expect(page.getByRole("button", { name: "Add item" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#a-barcode")).toBeFocused();
    await page.keyboard.type("31234005679020");

    await tabTo(page, "#a-copyNumber");
    await page.keyboard.press("Control+A");
    await page.keyboard.type("2");
    await tabTo(page, "#a-template", true);
    // Type-to-select: in headless Chromium, ArrowDown on a closed menu does not change the choice.
    await page.keyboard.press("r");
    const dialog = page.getByRole("dialog", { name: "Switch template?" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Keep my values" })).toBeFocused();
    for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("[role=dialog]"))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("#a-template")).toBeFocused();
    await expect(page.locator("#a-copyNumber")).toHaveValue("2");

    await tabTo(page, "button[type=submit]");
    await page.keyboard.press("Enter");
    await expect(callout(page)).toContainText("has been successfully saved");
    await expect(page.getByRole("row", { name: /31234005679020/ })).toContainText("2");
  });

  test("R17: e2e the Actions menu works with arrow keys and Escape", async ({ page }) => {
    await fresh(page);
    await signInAs(page, "maria");
    await nav(page, "Settings");
    const trigger = page.getByRole("button", { name: "Actions for Gorgas DVD" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "Duplicate" })).toBeFocused();
    await page.keyboard.press("End");
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("R17: e2e after deleting a template, focus moves to the main content", async ({ page }) => {
    await fresh(page);
    await signInAs(page, "maria");
    await nav(page, "Settings");
    await page.getByRole("button", { name: "Actions for Reference book" }).click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.locator("#main")).toBeFocused();
  });

  test("R17: e2e the skip link moves focus to the main content", async ({ page }) => {
    await fresh(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });
});
