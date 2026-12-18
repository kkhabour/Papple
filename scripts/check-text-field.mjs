// Install the packed build with npm run consumer before running this test.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
const server = await preview({
  root: ".tmp/consumer",
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
let browser;
try {
  browser = await chromium.launch({ channel: process.env.CHANNEL || "chrome" });
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      isMobile: mobile,
      hasTouch: mobile,
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1280, height: 800 },
    });
    p.setDefaultTimeout(4000);
    await p.goto(
      "http://127.0.0.1:" +
        server.httpServer.address().port +
        "/?probe=TextForm",
    );
    const city = p.getByRole("textbox", { name: "City" });
    const project = p.getByRole("textbox", { name: "Project" });
    await city.waitFor();
    assert.equal(await project.getAttribute("id"), "project-field");
    assert.equal(
      await project.getAttribute("aria-describedby"),
      "project-help",
    );
    assert.ok(await project.evaluate((e) => e.validity.valueMissing));
    const label = p.locator("label").filter({ hasText: "City" });
    if (mobile) await label.tap();
    else await label.click();
    assert.ok(await city.evaluate((e) => document.activeElement === e));
    await city.fill("");
    await p.keyboard.type("abcdefghijklm");
    assert.equal(await city.inputValue(), "abcdefghijkl");
    await p.locator("form").evaluate((form) => form.reset());
    assert.equal(await city.inputValue(), "Rabat");
    await p.getByRole("button", { name: "Focus project" }).click();
    assert.ok(await project.evaluate((e) => document.activeElement === e));
    await project.fill("Papple");
    await p.keyboard.press("Backspace");
    assert.equal(await p.innerText("output"), "Pappl");
    await p.keyboard.press("Tab");
    assert.ok(
      await p
        .getByLabel("Reference")
        .evaluate((e) => e.readOnly && document.activeElement === e),
    );
    assert.deepEqual(
      await p
        .locator("form")
        .evaluate((f) => Object.fromEntries(new FormData(f))),
      { city: "Rabat", project: "Pappl", code: "007" },
    );
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log(mobile ? "Touch" : "Desktop", "TextField form checks passed");
    await p.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
