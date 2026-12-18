import { chromium } from "playwright";
import { preview } from "vite";
import { PNG } from "pngjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const names = ["Button", "Switch", "Checkbox", "TextField", "Tabs", "Drawer"];
const root = ".tmp/consumer";
const viewport = { width: 1280, height: 800 };
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const summarize = (arr) => {
  const times = [...arr].sort((a, b) => a - b);
  assert(times.length >= 20 && times.every((t) => Number.isFinite(t) && t > 0));
  const q = (k) => +times[Math.ceil(k * times.length) - 1].toFixed(2);
  return { n: times.length, medianMs: q(0.5), p95ms: q(0.95) };
};

async function probe(p, component, reducedMotion) {
  const button = component === "Button",
    drawer = component === "Drawer";
  const text = component === "TextField",
    tabs = component === "Tabs";
  const target = tabs
    ? p.getByRole("tab")
    : p
        .getByRole(
          {
            Button: "button",
            Drawer: "button",
            TextField: "textbox",
            Switch: "switch",
            Checkbox: "checkbox",
          }[component],
        )
        .first();
  const event = text ? "keydown" : tabs ? "pointerdown" : "click";
  const trigger =
    button || tabs || drawer || text
      ? target
      : p.locator("#probe label").first();
  const points = await trigger.evaluateAll((nodes) =>
    nodes.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }),
  );
  assert.equal(points.length, tabs ? 2 : 1);
  const activate = async (i) => {
    if (text) return p.keyboard.press(i % 2 ? "x" : "Backspace");
    const { x, y } = points[i % points.length];
    await p.mouse.click(x, y);
  };

  const pause = (ms) => p.waitForTimeout(ms);
  const settle = reducedMotion === "reduce" ? 50 : 320;
  await trigger.first().hover();
  if (drawer) await activate(0);
  if (text) await target.focus();
  await pause(350);
  // Crop the responding region. In particular, moving over a different tab
  // cannot pass the check. Only pixels inside its panel count.
  const region = drawer
    ? p.getByRole("dialog")
    : tabs
      ? p.getByRole("tabpanel")
      : trigger;
  const box = await region.boundingBox();
  assert(box && box.width && box.height);
  const clip = {
    x: Math.floor(box.x),
    y: Math.floor(box.y),
    width: Math.floor(box.width),
    height: Math.floor(drawer ? Math.min(200, box.height) : box.height),
  };
  const close = async () => {
    await p.keyboard.press("Escape");
    await pause(settle);
    assert.equal(await region.isVisible(), false);
  };
  if (drawer) await close();
  const shoot = () =>
    p.screenshot({ clip, caret: "hide", animations: "allow", type: "png" });
  await p.evaluate((event) => {
    addEventListener(
      event,
      (e) => {
        if (e.isTrusted) window.t0 ??= e.timeStamp;
      },
      true,
    );
  }, event);
  async function verify(i) {
    if (button) assert.equal(await target.innerText(), "Count " + i);
    else if (text) assert.equal(await target.inputValue(), i % 2 ? "x" : "");
    else if (tabs) {
      assert.equal(
        await target.nth(i % 2).getAttribute("aria-selected"),
        "true",
      );
      assert.equal(
        await region.innerText(),
        i % 2 ? "Order shipped." : "Two notebooks.",
      );
    } else if (drawer) assert.equal(await region.isVisible(), true);
    else assert.equal(await target.isChecked(), Boolean(i % 2));
  }

  // Start at the trusted input, not at automation dispatch. The first changed
  // screenshot and semantic state must both be present for a valid sample.
  const times = [],
    warmups = 3;
  for (let i = 1; i <= warmups + 20; i++) {
    const before = PNG.sync.read(await shoot()).data;
    await p.evaluate(() => {
      window.t0 = null;
    });
    await activate(i);
    let delta;
    do {
      const png = await shoot();
      delta = await p.evaluate(() =>
        window.t0 === null ? null : performance.now() - window.t0,
      );
      assert(
        delta > 0 && delta < 2000,
        "No verified visible response within two seconds",
      );
      if (!before.equals(PNG.sync.read(png).data)) break;
    } while (true);
    await verify(i);
    if (i > warmups) times.push(delta);
    await pause(settle);
    if (drawer) await close();
  }

  // Separate run. No screenshots or pixel decoding compete with frame callbacks.
  await p.evaluate(() => {
    window.gaps = [];
    let last;
    function tick(t) {
      if (last !== undefined) window.gaps.push(t - last);
      last = t;
      window.raf = requestAnimationFrame(tick);
    }
    window.raf = requestAnimationFrame(tick);
  });
  for (let i = 24; i <= 35; i++) {
    if (button) {
      if (i % 2) await p.mouse.up();
      else await p.mouse.down();
    } else if (drawer && i % 2) await p.keyboard.press("Escape");
    else await activate(i);
    await pause(310);
  }
  const gaps = await p.evaluate(() => {
    cancelAnimationFrame(window.raf);
    return window.gaps;
  });
  if (drawer) assert.equal(await region.isVisible(), false);
  else await verify(button ? 29 : 35);
  const frames = summarize(gaps);
  const missed = gaps.reduce(
    (n, t) => n + Math.max(0, Math.round(t / frames.medianMs) - 1),
    0,
  );
  return {
    reducedMotion,
    event,
    warmups,
    clickToScreenshot: summarize(times),
    frames,
    missed,
    estimatedMissRate: missed / (missed + gaps.length),
    samples: times,
  };
}

export async function measure(component) {
  assert(names.includes(component), "Choose one of " + names.join(", "));
  const commit = git("rev-parse", "HEAD");
  assert.equal(
    fs.readFileSync(root + "/build-head", "utf8").trim(),
    commit,
    "Run npm run consumer at the current commit first",
  );
  const dirty = !!(
    fs.readFileSync(root + "/build-dirty", "utf8").trim() ||
    git("status", "--porcelain")
  );
  const server = await preview({
    root,
    configFile: false,
    preview: { host: "127.0.0.1", port: 0 },
  });
  let b;
  try {
    b = await chromium.launch({ channel: "chrome" });
    const data = {
      component,
      commit,
      dirty,
      hardware: os.cpus()[0].model,
      platform: os.platform(),
      browser: b.version(),
      mode: "Packed production Vite consumer in headless Chrome at 1280×800, DPR 1. First changed screenshot after click (pointerdown for Tabs, keydown for TextField) with state verification. Includes capture overhead and excludes hardware display latency. Callback cadence measured separately.",
      runs: [],
    };
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const p = await b.newPage({
        viewport,
        reducedMotion,
        deviceScaleFactor: 1,
      });
      p.setDefaultTimeout(4000);
      await p.goto(
        "http://127.0.0.1:" +
          server.httpServer.address().port +
          "/?probe=" +
          component,
      );
      await p.locator("#probe").waitFor();
      await p.evaluate(() => document.fonts.ready);
      const stats = await probe(p, component, reducedMotion);
      console.log(
        component,
        reducedMotion,
        stats.clickToScreenshot,
        stats.frames,
        stats.missed,
      );
      data.runs.push(stats);
      await p.close();
    }
    assert.equal(
      git("rev-parse", "HEAD"),
      commit,
      "Commit changed during measurement",
    );
    data.dirty ||= !!git("status", "--porcelain");
    fs.writeFileSync(
      ".tmp/" + component.toLowerCase() + "-perf.json",
      JSON.stringify(data, null, 2) + "\n",
    );
  } finally {
    await b?.close();
    await server.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const name of process.argv[2] === "--all" ? names : [process.argv[2]])
    await measure(name);
}
