import { test as base, expect, type Page } from "@playwright/test";

/** Every test fails if the page logs an error or throws. */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await use(errors);
    expect(errors, "console errors").toEqual([]);
  }, { auto: true }],
});
export { expect };

export async function fresh(page: Page): Promise<void> {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}
export const signInAs = (page: Page, who: "maria" | "sam" | "alex") => page.locator("#persona").selectOption(who);
export const nav = (page: Page, name: "Inventory" | "Settings" | "Demo") =>
  page.getByRole("navigation", { name: "Main" }).getByRole("button", { name }).click();
export async function demoPage(page: Page, name: string): Promise<void> {
  await nav(page, "Demo");
  await page.getByRole("navigation", { name: "Demo" }).getByRole("button", { name }).click();
}
export async function openAddItem(page: Page): Promise<void> {
  await nav(page, "Inventory");
  await page.getByRole("button", { name: "Add item" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Add item" })).toBeVisible();
}
export const tagOf = (page: Page, id: string) => page.locator(`label[for="${id}"] .tag, #${id} .tag`);
/** The latest Stripes callout, the message FOLIO shows after an action. */
export const callout = (page: Page) => page.locator("[data-test-callout-element]").last();
/** The error summary above the form (Stripes also puts an empty alert region under each field). */
export const errorSummary = (page: Page) => page.getByRole("alert").filter({ hasText: "The item was not saved" });

/** A Stripes dialog: role=dialog plus the aria-modal="true" that src/folio/ariaModal.ts adds (R17). */
export const modal = (page: Page, name: string | RegExp) => page.getByRole("dialog", { name });
/** The chosen option's text of a native select. */
export const chosen = (page: Page, id: string) => page.locator(`#${id} option:checked`);
/** Opens a template in the Settings detail pane, then its Actions menu. */
export async function templateActions(page: Page, name: string): Promise<void> {
  await page.locator("#templates-list").getByRole("button", { name, exact: true }).click();
  await page.getByRole("button", { name: `Actions for ${name}` }).click();
}

/** Demo step 2: Maria creates Gorgas monograph with only five values. */
export async function createMonograph(page: Page): Promise<void> {
  await signInAs(page, "maria");
  await nav(page, "Settings");
  await page.getByRole("button", { name: "New" }).click();
  await page.locator("#template-name").fill("Gorgas monograph");
  await page.locator("#additem_materialType").selectOption({ label: "book" });
  await page.locator("#additem_copynumber").fill("1");
  await page.locator("#additem_numberofpieces").fill("1");
  await page.locator("#additem_loanTypePerm").selectOption({ label: "Can circulate" });
  await page.getByRole("button", { name: "Save & close" }).click();
  await expect(callout(page)).toContainText("Template created.");
}

/** Demo step 3 setup: Sam makes Gorgas monograph their default. */
export async function samDefaultMonograph(page: Page): Promise<void> {
  await createMonograph(page);
  await signInAs(page, "sam");
  await templateActions(page, "Gorgas monograph");
  await page.getByRole("menuitem", { name: "Set as my default" }).click();
  await expect(callout(page)).toContainText("is now your default");
}
