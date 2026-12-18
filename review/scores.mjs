import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { contracts, matrix } from "./contracts.mjs";
import { compareMotion } from "./motion.mjs";

// Count each action once regardless of how many crops it produced.
// Pair every animated action with its reduced-motion check.
export function animationScore(
  { name, actions = [], errors = [] },
  heroMotion = true,
) {
  if (!Object.hasOwn(contracts, name) || errors.length) return null;
  const records = new Map(actions.map((a) => [a.action, a]));
  const specs = matrix(name);
  if (
    records.size !== actions.length ||
    actions.length !== specs.flatMap((s) => s.states).length
  )
    return null;
  let passed = 0,
    total = 0;
  for (const spec of specs.filter((s) => !s.reduced)) {
    for (const state of spec.states) {
      const pair = [spec.id, spec.id.replace(/-motion$/, "-reduced")].map(
        (key) => records.get(key + "/" + state),
      );
      if (
        pair.some(
          (a) =>
            !Array.isArray(a?.ref?.motion) || !Array.isArray(a?.test?.motion),
        )
      )
        return null;
      if (!pair.some((a) => a.ref.motion.length || a.test.motion.length))
        continue;
      for (const [i, { ref, test }] of pair.entries()) {
        total++;
        if (
          !compareMotion(ref.motion, test.motion, i === 1 && !heroMotion).length
        )
          passed++;
      }
    }
  }
  return total ? { passed, total, score: (10 * passed) / total } : null;
}

export function performanceScore({ name, bytes, budget }, meta, data) {
  if (
    !data ||
    meta.self ||
    meta.quick ||
    meta.dirty ||
    data.dirty ||
    !meta.commit ||
    data.commit !== meta.commit ||
    data.browser !== meta.browser ||
    data.platform !== meta.platform ||
    !Array.isArray(data.runs) ||
    data.runs.length !== 2 ||
    // Original Button evidence predates the component field.
    (data.component ?? "Button") !== name ||
    !Number.isInteger(bytes) ||
    bytes <= 0 ||
    !Number.isInteger(budget) ||
    budget <= 0
  )
    return null;
  let p95 = 0,
    missRate = 0,
    samples = 0,
    intervals = 0;
  for (const preference of ["no-preference", "reduce"]) {
    const run = data.runs.find((r) => r?.reducedMotion === preference);
    const n = run?.frames?.n;
    if (
      !Number.isInteger(n) ||
      n < 20 ||
      !Number.isInteger(run.missed) ||
      run.missed < 0 ||
      !Array.isArray(run.samples) ||
      run.samples.length < 20 ||
      run.samples.some((x) => !Number.isFinite(x) || x <= 0) ||
      run.samples.length !== run.clickToScreenshot?.n
    )
      return null;
    const times = [...run.samples].sort((a, b) => a - b);
    const ms = times[Math.ceil(times.length * 0.95) - 1];
    if (
      Math.abs(ms - run.clickToScreenshot.p95ms) > 0.0051 ||
      !Number.isFinite(run.clickToScreenshot.p95ms)
    )
      return null;
    p95 = Math.max(p95, ms);
    missRate = Math.max(missRate, run.missed / (run.missed + n));
    samples += times.length;
    intervals += n;
  }
  const score =
    10 * Math.min(1, budget / bytes, 100 / p95, missRate ? 0.01 / missRate : 1);
  return { score, p95, missRate, samples, intervals, hardware: data.hardware };
}

export function scores(result, meta, directory) {
  const animation =
    meta.self || meta.quick
      ? null
      : animationScore(result, meta.motionBaseline === "hero");
  let performance = null;
  if (/^[a-z0-9_-]+$/i.test(result.name)) {
    const file = join(directory, result.name.toLowerCase() + "-perf.json");
    try {
      performance = performanceScore(
        result,
        meta,
        JSON.parse(readFileSync(file, "utf8")),
      );
    } catch (error) {
      if (error.code !== "ENOENT" && !(error instanceof SyntaxError))
        throw error;
    }
  }
  let reviewed = false;
  if (
    result.state === "READY FOR REVIEW" &&
    animation?.score === 10 &&
    performance?.score === 10
  ) {
    try {
      const records = JSON.parse(
        readFileSync(join(directory, "match.json"), "utf8"),
      );
      const digest = createHash("sha256")
        .update(readFileSync(join(directory, "report.json")))
        .digest("hex");
      reviewed =
        Array.isArray(records) &&
        records.some(
          (r) =>
            r?.component === result.name &&
            r.commit === meta.commit &&
            r.candidate === digest &&
            r.decision === "match" &&
            typeof r.reviewer === "string" &&
            typeof r.implementer === "string" &&
            r.reviewer.trim() &&
            r.implementer.trim() &&
            r.reviewer.trim().toLowerCase() !==
              r.implementer.trim().toLowerCase() &&
            r.reviewerScore === 10 &&
            r.samples === performance.samples &&
            Math.abs(r.responseP95ms - performance.p95) < 0.005 &&
            ["layout", "typeAndColor", "motion", "behavior", "docs"].every(
              (k) => r.scores?.[k] === 10,
            ),
        );
    } catch (error) {
      if (error.code !== "ENOENT" && !(error instanceof SyntaxError))
        throw error;
    }
  }
  return { animation, performance, reviewed };
}
