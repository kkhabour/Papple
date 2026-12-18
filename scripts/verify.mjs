import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = (f) => JSON.parse(fs.readFileSync(f));
const catalog = Object.values(read("catalog.json")).flat();
const entries = read("docs/manifest.json");
assert.equal(new Set(catalog).size, 250);
const names = catalog.filter((n) => n in entries);
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
});
let issues = [];
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(3500);
  page.on("pageerror", (e) => issues.push(e.message.slice(0, 250)));
  page.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text().slice(0, 140));
  });
  const base = "http://localhost:" + (process.env.DOCS_PORT || 4820) + "/#/";
  const open = async (name) => {
    await page.goto(base + name);
    await page
      .locator("h1")
      .getByText(name, { exact: true })
      .or(page.locator("h1").filter({ hasText: new RegExp("^" + name + "$") }))
      .first()
      .waitFor();
    await page.waitForFunction(
      (n) =>
        document.querySelector(".first") &&
        document.querySelector(".frame pre")?.textContent.includes(n),
      name,
    );
  };
  await open("Button");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Click me");
  await page.getByText("Clicked 1 time").waitFor();
  await click("View code");
  await click("Hide code");
  await click("Toggle theme");
  await page.keyboard.press("Control+k");
  await page.getByLabel("Search Papple").fill("Drawer");
  await page.keyboard.press("Enter");
  await click("View details");
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await page.waitForFunction(
    () => document.activeElement.textContent === "View details",
  );
  for (let width of [1280, 360]) {
    await page.setViewportSize({ width, height: 840 });
    for (let name of names) {
      try {
        await open(name);
        const problems = await page.evaluate(() => {
          let s = document.querySelector(".first .sample"),
            errors = [];
          if (!s?.childNodes.length) errors.push("empty");
          if (document.documentElement.scrollWidth > innerWidth + 1)
            errors.push("page overflow");
          if (s.scrollWidth > s.clientWidth + 2)
            errors.push("sample " + s.scrollWidth + "/" + s.clientWidth);
          return errors;
        });
        if (problems.length) issues.push([width, name, ...problems]);
      } catch (e) {
        issues.push([width, name, e.message.slice(0, 140)]);
        if (issues.length > 18) throw e;
      }
    }
    console.log("Checked", names.length, "examples at", width);
  }
} finally {
  await browser.close();
  console.log("Issues", JSON.stringify(issues.slice(0, 24)));
}
assert.equal(issues.length, 0);
if (process.argv.includes("--update")) {
  const plan = fs.readFileSync("PLAN.md", "utf8");
  fs.writeFileSync(
    "PLAN.md",
    plan.replace(
      /^- \[.\] (\w+)$/gm,
      (_, n) => "- [" + (names.includes(n) ? "x" : " ") + "] " + n,
    ),
  );
}
