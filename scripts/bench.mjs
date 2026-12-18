import { chromium } from "playwright";
import { preview } from "vite";
import { AxeBuilder } from "@axe-core/playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const server = await preview({
  root: ".tmp/consumer",
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
const b = await chromium.launch({ channel: process.env.CHANNEL || "chrome" });
try {
  const context = await b.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const p = await context.newPage();
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => console.error(e.message));
  await p.goto("http://127.0.0.1:" + server.httpServer.address().port);
  await p.getByLabel("Reference").fill("order-204");
  const action = (name) => p.getByRole("button", { name, exact: true });
  await action("Pin").click();
  assert.equal(await action("Pin").getAttribute("aria-pressed"), "true");
  assert.equal(await action("Saving").isDisabled(), true);
  await p
    .locator("label")
    .filter({ has: p.getByRole("switch") })
    .click();
  assert.equal(await p.getByRole("switch").isChecked(), true);
  assert.equal(await p.getByLabel("Order two").isDisabled(), true);
  await p.getByLabel("Order one").check();
  await p.getByText("1 selected").waitFor();
  const audit = async () => {
    const { violations } = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    console.log(
      "axe",
      violations.map((v) => [v.id, v.nodes[0].html.slice(0, 100)]),
    );
    return violations.length;
  };
  const violations = await audit();
  await p.evaluate(() => {
    window.measures = [];
    window.longFrames = [];
    if (
      PerformanceObserver.supportedEntryTypes.includes("long-animation-frame")
    )
      new PerformanceObserver((l) =>
        window.longFrames.push(...l.getEntries().map((e) => e.duration)),
      ).observe({ type: "long-animation-frame" });
    document.addEventListener(
      "click",
      (e) => {
        if (!e.target.textContent.startsWith("Count")) return;
        const start = e.timeStamp;
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            window.measures.push(performance.now() - start),
          ),
        );
      },
      true,
    );
  });
  for (let i = 0; i < 22; i++) await action("Count " + i).click();
  await p.waitForFunction(() => window.measures.length === 22);
  const sorted = await p.evaluate(() =>
    window.measures.slice(2).sort((a, b) => a - b),
  );
  const open = action("Read source");
  await p.evaluate(() => {
    window.frames = [];
    window.events = [];
    document.addEventListener("animationstart", (e) =>
      window.events.push(e.animationName),
    );
    document.addEventListener(
      "click",
      (e) => {
        if (e.target.textContent !== "Read source") return;
        let last;
        function step(t) {
          if (last) window.frames.push(t - last);
          last = t;
          if (document.querySelector(".pp-Drawer").open)
            requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      },
      true,
    );
  });
  for (let j = 0; j < 4; j++) {
    await open.click();
    await p.getByRole("dialog").waitFor();
    await p.waitForTimeout(280);

    if (j % 2) await action("Close").click();
    else await p.keyboard.press("Escape");
    await p.waitForFunction(
      () => document.activeElement.textContent === "Read source",
    );
    await p.waitForTimeout(220);
  }
  const evidence = await p.evaluate(() => ({
    frames: window.frames.sort((a, b) => a - b),
    events: window.events,
    long: window.longFrames,
  }));
  assert(evidence.events.includes("pp-slide"));
  await open.click();
  await p.waitForTimeout(300);
  await p.screenshot({ path: ".tmp/open.png" });
  assert.equal(await audit(), 0);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(250);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await open.click();
  assert.equal(
    await p
      .locator(".pp-Drawer")
      .evaluate((e) => getComputedStyle(e).animationName),
    "none",
  );
  await action("Close").click();
  await action("Confirm order").click();
  await p.keyboard.press("Escape");
  await p.waitForFunction(
    () => document.activeElement.textContent === "Confirm order",
  );
  const f = evidence.frames;
  const report = {
    browser: b.version(),
    viewport: "1280×800",
    actions: sorted.length,
    p95DoubleRafMs: +sorted[18].toFixed(2),
    frameSamples: f.length,
    p95RafGapMs: +f[Math.ceil(f.length * 0.95) - 1].toFixed(2),
    frameGapsOver50ms: f.filter((v) => v > 50).length,
    longAnimationFrames: evidence.long.length,
    entrances: evidence.events.filter((n) => n === "pp-slide").length,
    axeViolations: violations,
  };
  console.log(report);
  fs.writeFileSync(".tmp/report.json", JSON.stringify(report, null, 2));
} finally {
  await b.close();
  await server.close();
}
