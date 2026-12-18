// Run after npm run consumer to exercise the installed production package.
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  root: ".tmp/consumer",
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
let browser;
try {
  browser = await chromium.launch({ channel: process.env.CHANNEL || "chrome" });
  for (const control of ["Checkbox", "Switch"])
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
          "/?probe=" +
          control +
          "Form",
      );
      const field = (name) =>
        p.getByRole(control.toLowerCase(), { name, exact: true });
      const choose = async (text) => {
        const label = p.locator("label").filter({ hasText: text });
        if (mobile) await label.tap();
        else await label.click();
      };
      const values = () =>
        p
          .locator("form")
          .evaluate((form) => Object.fromEntries(new FormData(form)));
      assert.equal(
        await field("Accept terms").evaluate((e) => e.validity.valueMissing),
        true,
      );
      assert.deepEqual(await values(), {});
      if (mobile) await choose("Accept terms");
      else {
        await p.keyboard.press("Tab");
        assert.ok(
          await field("Accept terms").evaluate(
            (e) => e === document.activeElement,
          ),
        );
        await p.keyboard.press("Space");
      }
      assert.deepEqual(await values(), { terms: "accepted" });
      await p.locator("form").evaluate((form) => form.reset());
      assert.equal(await field("Accept terms").isChecked(), false);
      await choose("Email me");
      assert.deepEqual(await values(), { notify: "on" });
      await choose("Email me");
      assert.equal(await p.innerText("output"), "2");
      assert.ok(await field("Managed by team").isDisabled());
      assert.deepEqual(await values(), {});
      if (control === "Checkbox") {
        assert.ok(await field("All items").evaluate((e) => e.indeterminate));
        await choose("All items");
        assert.ok(await field("All items").isChecked());
        assert.equal(
          await field("All items").evaluate((e) => e.indeterminate),
          false,
        );
      } else {
        const thumb = p.locator("[data-slot=switch-thumb]").first();
        await p.locator("form").evaluate((form) => (form.dir = "rtl"));
        await p.waitForTimeout(340);
        const before = await thumb.boundingBox();
        await choose("Accept terms");
        await p.waitForTimeout(340);
        assert.ok(
          (await thumb.boundingBox()).x < before.x,
          "RTL switch should slide left",
        );
      }
      console.log(
        mobile ? "Touch" : "Keyboard and mouse",
        "passed",
        control,
        "form checks",
      );
      await p.close();
    }
} finally {
  await browser?.close();
  await server.close();
}
