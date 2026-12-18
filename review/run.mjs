import { compareAudits } from "./accessibility.mjs";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import { serve } from "./serve.mjs";
import { session, partsFor } from "./session.mjs";
import { compareMotion } from "./motion.mjs";
import {
  compareRegion,
  verdict,
  threshold,
  required,
  repeatMinimum,
} from "./diff.mjs";
import { names, contracts, matrix, inventory } from "./contracts.mjs";

const args = process.argv.slice(2);
const self = args.includes("--self");
const quick = args.includes("--quick");
const all = args.includes("--all");
if ((quick || self) && all)
  throw Error("Full catalog coverage requires complete candidate runs");
const requested = args.filter(
  (s) => !["--quick", "--self", "--all"].includes(s),
);
const queue = all
  ? inventory().map((row) => row.name)
  : requested.length
    ? requested
    : names;
const unknown = queue.filter((n) => !names.includes(n));
if (unknown.length) {
  console.error(
    "BLOCKED · " +
      unknown.length +
      " missing contracts · " +
      unknown.slice(0, 10).join(", "),
  );
  process.exit(2);
}
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const dir = ".tmp/reviews/" + new Date().toISOString().replaceAll(":", "-");
fs.mkdirSync(dir, { recursive: true });
const meta = {
  commit: git("rev-parse", "HEAD"),
  dirty: !!git("status", "--porcelain"),
  date: new Date().toISOString(),
  platform: process.platform,
  arch: process.arch,
  hero: JSON.parse(fs.readFileSync("node_modules/@heroui/react/package.json"))
    .version,
  quick,
  self,
  threshold,
  required,
  repeatMinimum,
  motionBaseline: "hero",
};
console.log("Evidence:", dir);
const server = await serve();
let browser;
const results = [];
try {
  browser = await chromium.launch(
    process.env.CHANNEL === "chromium"
      ? {}
      : { channel: process.env.CHANNEL || "chrome" },
  );
  meta.browser = browser.version();
  for (const name of queue) {
    const result = {
      name,
      sharedFindings: 0,
      errors: [],
      issues: [],
      rows: [],
      actions: [],
    };
    const specs = quick ? matrix(name).slice(0, 1) : matrix(name);
    const expected = specs.flatMap((s) =>
      s.states.flatMap((state) =>
        partsFor(name, state).map((part) => [s.id, state, part].join("/")),
      ),
    );
    if (!self) {
      const bundle = await build({
        stdin: {
          contents: "export { " + name + ' } from "./packages/ui/lib/index.js"',
          resolveDir: process.cwd(),
        },
        format: "esm",
        bundle: true,
        write: false,
        minify: true,
        platform: "browser",
        external: ["react", "react-dom"],
        define: { "process.env.NODE_ENV": '"production"' },
      });
      result.bytes = gzipSync(bundle.outputFiles[0].contents).length;
      result.budget = contracts[name].budget;
      if (result.bytes > result.budget)
        result.issues.push(
          "JavaScript gzip " +
            result.bytes +
            " B exceeds " +
            result.budget +
            " B",
        );
    }
    const path = dir + "/" + name;
    fs.mkdirSync(path);
    for (const spec of specs) {
      const pair = await Promise.all(
        ["reference", self ? "reference" : "candidate"].map((side) =>
          session(browser, server.url, side, name, spec),
        ),
      );
      const together = (fn) => Promise.all(pair.map(fn));
      let state;
      try {
        for (state of spec.states) {
          const action = spec.id + "/" + state;
          const [ref, test] = await together((p) => p.act(state));
          if (ref.issues.length)
            result.errors.push(action + " reference " + ref.issues.join(", "));
          const issues = [
            ...test.issues,
            ...compareMotion(ref.motion, test.motion),
          ];
          if (spec.reduced && !self) {
            test.reducedMotionIssues = compareMotion([], test.motion, true);
            ref.reducedMotionIssues = compareMotion([], ref.motion, true);
          }
          // Every viewport pixel must match, even outside the tight crops.
          const [a, b] = await together((p) => p.shoot());
          const [a2, b2] = await together((p) => p.shoot());
          const viewportMatch = a.data.equals(b.data);
          if (!viewportMatch) issues.push("Full viewport pixels differ");
          if (!a.data.equals(a2.data) || !b.data.equals(b2.data))
            result.errors.push(action + " unstable full viewport");
          if (!self && ["rest", "activated"].includes(state) && !spec.reduced) {
            const [referenceAudit, candidateAudit] = await together((p) =>
              p.axe(),
            );
            ref.accessibility = referenceAudit;
            test.accessibility = candidateAudit;
            const comparison = compareAudits(referenceAudit, candidateAudit);
            if (!comparison.complete)
              result.errors.push(action + " missing accessibility audit");
            result.sharedFindings += comparison.shared.length;
            issues.push(...comparison.added.map((f) => f.message));
          }
          const [baselineChecks, candidateChecks] = await together((p) =>
            p.verify(state),
          );
          if (baselineChecks.length)
            result.errors.push(
              action + " reference " + baselineChecks.join(", "),
            );
          issues.push(...candidateChecks);
          result.actions.push({ action, ref, test, issues, viewportMatch });
          result.issues.push(...issues.map((msg) => action + " " + msg));
          const local = (data, png) => ({ boxes: data.boxes, png });
          for (const part of partsFor(name, state)) {
            const key = action + "/" + part;
            const pad = ["focus", "keyboard"].includes(state) ? 6 : 0;
            const {
              score,
              total,
              changed,
              reference,
              candidate,
              diff,
              issues: geometry,
            } = compareRegion(local(ref, a), local(test, b), part, pad);
            const repeat = Math.min(
              compareRegion(local(ref, a), local(ref, a2), part, pad).score,
              compareRegion(local(test, b), local(test, b2), part, pad).score,
            );
            const stem = key.replaceAll("/", "-");
            for (const [kind, img] of Object.entries({
              reference,
              candidate,
              diff,
            }))
              fs.writeFileSync(
                path + "/" + stem + "-" + kind + ".png",
                PNG.sync.write(img),
              );
            result.rows.push({
              key,
              score,
              changed,
              total,
              repeat,
              issues: geometry,
              stem,
            });
            if (repeat < repeatMinimum)
              result.errors.push(key + " unstable repeated screenshot");
          }
        }
      } catch (error) {
        result.errors.push(
          spec.id + "/" + state + " " + error.message.slice(0, 360),
        );
        console.error(name, result.errors.at(-1));
      } finally {
        for (const p of pair) result.errors.push(...p.errors);
        await together((p) => p.close());
      }
    }
    if (
      meta.commit !== git("rev-parse", "HEAD") ||
      git("status", "--porcelain")
    )
      meta.dirty = true;
    Object.assign(result, verdict(result, expected, meta));
    const worst = result.rows.slice().sort((a, b) => a.score - b.score)[0];
    console.log(
      name,
      self ? "CALIBRATION" : quick ? "DIAGNOSTIC" : "COMPARISON",
      result.state,
      result.sharedFindings
        ? result.sharedFindings + " shared contrast findings · release blocked"
        : "",
      result.score == null ? "—" : String(result.score),
      worst?.key,
      result.rows.length + "/" + expected.length,
      result.errors.slice(0, 2),
    );
    results.push(result);
    fs.writeFileSync(
      dir + "/report.json",
      JSON.stringify({ meta, results }, null, 2),
    );
    if (["FAIL", "BLOCKED", "UNCOMMITTED"].includes(result.state))
      process.exitCode = 1;
  }
} finally {
  await browser?.close();
  await server.close();
}
