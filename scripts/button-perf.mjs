import { chromium } from "playwright";
import { preview } from "vite";
import fs from "node:fs";
import assert from "node:assert/strict";
import os from "node:os";
import { execFileSync } from "node:child_process";
const server = await preview({
  root: ".tmp/consumer",
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
const b = await chromium.launch({ channel: "chrome" });
const data = {
  commit: execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim(),
  hardware: os.cpus()[0].model,
  platform: os.platform(),
  browser: b.version(),
  mode: "Packed production Vite web consumer in headless Chrome at 1280x800, DPR 1. Conservative click-to-screenshot upper bound of browser rendering. Hardware display latency is outside this test. Measure frame cadence separately.",
  runs: [],
};
const summarize = (arr) => {
  let times = [...arr].sort((a, b) => a - b);
  const q = (k) => +times[Math.ceil(k * times.length) - 1].toFixed(2);
  return { n: times.length, medianMs: q(0.5), p95ms: q(0.95) };
};
try {
  for (let reducedMotion of ["no-preference", "reduce"]) {
    const p = await b.newPage({
      reducedMotion,
      viewport: { width: 1280, height: 800 },
    });
    p.setDefaultTimeout(4000);
    await p.goto("http://127.0.0.1:" + server.httpServer.address().port);
    let btn = p.getByRole("button", { name: /^Count/ });
    await btn.hover();
    await p.waitForTimeout(400);
    const box = await btn.boundingBox();
    let x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    const clip = {
      x: Math.round(x) - 62,
      y: Math.round(y) - 8,
      width: 124,
      height: 16,
    };
    const shot = async () =>
      p.screenshot({ clip, animations: "allow", type: "png" });
    await p.evaluate(() =>
      window.addEventListener("click", (e) => (window.t0 = e.timeStamp), true),
    );
    let times = [],
      prev = await shot();
    for (let i = 1; i <= 23; i++) {
      await p.mouse.click(x, y);
      let png = await shot();
      let delta = await p.evaluate(() => performance.now() - window.t0);
      assert.equal(await btn.innerText(), "Count " + i);
      assert.ok(!prev.equals(png));
      prev = png;
      if (i > 3) times.push(delta);
      await p.waitForTimeout(300);
    }
    await p.evaluate(() => {
      window.gaps = [];
      let last;
      function tick(t) {
        if (last) gaps.push(t - last);
        last = t;
        window.raf = requestAnimationFrame(tick);
      }
      window.raf = requestAnimationFrame(tick);
    });
    for (let i = 0; i < 6; i++) {
      await p.mouse.down();
      await p.waitForTimeout(270);
      await p.mouse.up();
      await p.waitForTimeout(270);
    }
    const gaps = await p.evaluate(() => {
      cancelAnimationFrame(raf);
      return gaps;
    });
    const frames = summarize(gaps);
    let missed = gaps.reduce(
      (a, t) => a + Math.max(0, Math.round(t / frames.medianMs) - 1),
      0,
    );
    const stats = {
      reducedMotion,
      warmups: 3,
      clickToScreenshot: summarize(times),
      frames,
      missed,
      estimatedMissRate: missed / (missed + gaps.length),
      samples: times,
    };
    console.log(reducedMotion, stats.clickToScreenshot, frames, missed);
    data.runs.push(stats);
    await p.close();
  }
  fs.writeFileSync(".tmp/button-perf.json", JSON.stringify(data, null, 2));
} finally {
  await b.close();
  await server.close();
}
