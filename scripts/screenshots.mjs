// Captures every screen at 1280 and 700 px into docs/screenshots/. Stripes has one light theme, so there is no dark set.
// Usage: start the app (npm run dev or npm run preview), then: node scripts/screenshots.mjs [url]
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const url = process.argv[2] ?? "http://localhost:5173/";
const out = new URL("../docs/screenshots/", import.meta.url);
mkdirSync(out, { recursive: true });

const as = (p, who) => p.locator("#persona").selectOption(who);
const nav = (p, name) => p.getByRole("navigation", { name: "Main" }).getByRole("button", { name }).click();
const demo = async (p, page) => { await nav(p, "Demo"); await p.getByRole("navigation", { name: "Demo" }).getByRole("button", { name: page }).click(); };

async function createMonograph(p) {
  await as(p, "maria"); await nav(p, "Settings");
  await p.getByRole("button", { name: "New" }).click();
  await p.locator("#e-name").fill("Gorgas monograph");
  await p.locator("#e-desc").fill("Standard new book, Gorgas Library");
  await p.locator("#e-materialType").selectOption("book");
  await p.locator("#e-copyNumber").fill("1");
  await p.locator("#e-pieces").fill("1");
  await p.locator("#e-permLoan").selectOption("Can circulate");
  await p.getByRole("button", { name: "Save & close" }).click();
  await as(p, "sam"); await nav(p, "Settings");
  await p.getByRole("button", { name: "Actions for Gorgas monograph" }).click();
  await p.getByRole("menuitem", { name: "Set as my default" }).click();
}
// Stripes panes finish laying out a moment after they mount; the form is ready once Barcode has focus.
const openAdd = async (p) => {
  await nav(p, "Inventory"); await p.getByRole("button", { name: "Add item" }).click();
  await p.waitForFunction(() => document.activeElement?.id === "a-barcode");
};
// Stripes fades dialogs and callouts in, and panes register their sections after mounting; a short
// pause lets each screen finish drawing before it is captured.
const settled = (p) => p.waitForTimeout(1000);

const SCREENS = [
  ["01-instance", async () => {}],
  ["02-add-item-blank", openAdd],
  ["03-settings-manager", async (p) => { await as(p, "maria"); await nav(p, "Settings"); }],
  ["04-template-editor", async (p) => {
    await as(p, "maria"); await nav(p, "Settings"); await p.getByRole("button", { name: "New" }).click();
    await p.locator("#e-name").fill("Gorgas monograph"); await p.locator("#e-materialType").selectOption("book");
    await p.locator("#e-permLoan").selectOption("Can circulate");
  }],
  ["05-settings-cataloger", async (p) => { await createMonograph(p); }],
  ["06-add-item-prefilled", async (p) => { await createMonograph(p); await openAdd(p); await p.locator("#a-barcode").fill("31234005679015"); }],
  ["07-add-item-presenter", async (p) => {
    await createMonograph(p); await demo(p, "Walkthrough"); await p.locator("#presenter").check(); await openAdd(p);
  }],
  ["08-switch-dialog", async (p) => {
    await createMonograph(p); await openAdd(p); await p.locator("#a-copyNumber").fill("2");
    await p.locator("#a-template").selectOption({ label: "Gorgas DVD" });
    await p.getByRole("dialog").waitFor();
  }],
  ["09-validation-errors", async (p) => {
    await createMonograph(p); await openAdd(p); await p.locator("#a-barcode").fill("31234005678900");
    await p.getByRole("button", { name: "Save & close" }).click();
  }],
  ["10-saved-item", async (p) => {
    await createMonograph(p); await openAdd(p); await p.locator("#a-barcode").fill("31234005679015");
    await p.locator("#a-volume").fill("c.2");
    await p.getByRole("button", { name: "Save & close" }).click();
    await p.getByRole("button", { name: "31234005679015" }).click();
  }],
  ["11-disabled-value", async (p) => {
    await demo(p, "Demo controls"); await p.getByRole("checkbox", { name: "Reading room" }).check();
    await openAdd(p); await p.locator("#a-template").selectOption({ label: "Reference book" });
  }],
  ["12-demo-walkthrough", (p) => demo(p, "Walkthrough")],
  ["13-demo-coverage", (p) => demo(p, "Requirements coverage")],
  ["14-demo-decisions", (p) => demo(p, "Decisions needed")],
  ["15-demo-scope", (p) => demo(p, "Scope")],
  ["16-demo-not-proven", (p) => demo(p, "What this prototype does not prove")],
  ["17-demo-controls", (p) => demo(p, "Demo controls")],
];

const browser = await chromium.launch();
const errors = [];
for (const scheme of ["light"]) {
  for (const width of [1280, 700]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, reducedMotion: "reduce" });
    for (const [name, setup] of SCREENS) {
      const p = await ctx.newPage();
      p.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
      p.on("console", (m) => { if (m.type() === "error") errors.push(`${name}: ${m.text()}`); });
      await p.goto(url);
      await p.evaluate(() => localStorage.clear());
      await p.reload();
      await setup(p);
      await settled(p);
      await p.screenshot({ path: fileURLToPath(new URL(`${name}-${width}-${scheme}.png`, out)) });
      await p.close();
    }
    await ctx.close();
  }
}
await browser.close();
console.log(`Saved ${SCREENS.length * 2} screenshots to docs/screenshots/.`, errors.length ? `Errors:\n${errors.join("\n")}` : "No console errors.");
process.exit(errors.length ? 1 : 0);
