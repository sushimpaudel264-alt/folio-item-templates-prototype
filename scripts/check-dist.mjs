// Checks the build (the item form has FOLIO's nine accordions, acc01-acc10 without acc07): dist/ holds only index.html (no screenshots or docs), and the page works from file://.
import { readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const files = readdirSync(dist, { recursive: true });
console.log("dist/ contains:", files.join(", "));
if (files.length !== 1 || files[0] !== "index.html") throw new Error("dist/ must contain only index.html");

const browser = await chromium.launch();
const page = await (await browser.newContext()).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const url = pathToFileURL(dist + "index.html").href;
await page.goto(url);
await page.getByRole("button", { name: "Add item" }).click();
const h1 = await page.locator("h1").textContent();
const sections = await page.locator(".formbody h3").count();
const banner = await page.getByRole("note").first().textContent();
await browser.close();
console.log(`Opened ${url}\n  h1: ${h1}\n  form sections: ${sections}\n  banner: ${banner}\n  console errors: ${errors.length}`);
if (h1 !== "Add item" || sections !== 9 || errors.length) throw new Error("file:// check failed");
console.log("file:// check passed.");
