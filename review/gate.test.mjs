import { test } from "vitest";
import assert from "node:assert/strict";
import { PNG } from "pngjs";
import { inventory, matrix } from "./contracts.mjs";
import { compareRegion, comparePixels, verdict } from "./diff.mjs";
import { assess, checks, hash } from "./approval.mjs";
import { partsFor } from "./session.mjs";

test("each planned component is tracked once and unavailable fixtures stay blocked", () => {
  const rows = inventory();
  assert.equal(rows.length, 250);
  assert.equal(new Set(rows.map((r) => r.name)).size, 250);
  assert.equal(rows.filter((r) => r.group === "Mobile").length, 30);
  assert.ok(assess({ name: "NotAnExport" }).length > 0);
  for (const item of rows.filter((r) => r.contract)) {
    assert.equal(matrix(item.name).length, 8);
    assert.ok(item.implemented);
  }
});
test("a missing 16 by 16 mark fails even if it barely affects the page", () => {
  const png = () => new PNG({ width: 1440, height: 900 });
  const a = png(),
    b = png();
  a.data.fill(255);
  b.data.fill(255);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++)
      a.data.fill(0, 4 * (y * 1440 + x), 4 * (y * 1440 + x) + 3);
  const boxes = { control: { x: 0, y: 0, width: 16, height: 16 } };
  assert.ok(comparePixels(a, b).score > 9.99);
  assert.equal(
    compareRegion({ png: a, boxes }, { png: b, boxes }, "control").score,
    0,
  );
  assert.equal(comparePixels(a, a).score, 10);
});
test("a 4px geometry error blocks otherwise identical bitmaps", () => {
  const png = new PNG({ width: 90, height: 50 });
  const sample = (height) => ({
    png,
    boxes: { button: { x: 2, y: 2, width: 80, height } },
  });
  const pair = compareRegion(sample(40), sample(36), "button");
  assert.equal(pair.score, 10);
  assert.ok(pair.issues.some((x) => x.includes("height")));
});
test("never round up, average away, or skip a failed state", () => {
  const row = (key, score) => ({
    key,
    score,
    repeat: 10,
    changed: score === 10 ? 0 : 1,
    issues: [],
  });
  const state = (b, mode) =>
    verdict(
      { rows: [row("a", 10), b], issues: [], errors: [] },
      ["a", "b"],
      mode,
    ).state;
  assert.equal(state(row("b", 9.99999)), "FAIL");
  assert.equal(state(row("b", 10)), "READY FOR REVIEW");
  assert.equal(state({ ...row("b", 10), changed: 1 }), "FAIL");
  assert.equal(state(row("b", 10), { quick: true }), "DIAGNOSTIC ONLY");
  assert.equal(state(row("b", 10), { dirty: true }), "UNCOMMITTED");
  assert.equal(state(row("b", 9.94), { self: true }), "FAIL");
  assert.equal(state(row("b", NaN)), "BLOCKED");
  assert.equal(state(row("a", 10)), "BLOCKED");
  assert.equal(state({ ...row("b", 10), repeat: 9.94 }), "BLOCKED");
  assert.equal(
    state({ ...row("b", 10), issues: ["Wrong focused fill"] }),
    "FAIL",
  );
});

test("one changed channel in a million pixels still fails", () => {
  const a = new PNG({ width: 1000, height: 1000 }),
    b = new PNG({ width: 1000, height: 1000 });
  a.data[0] = 1;
  const result = comparePixels(a, b);
  assert.equal(result.changed, 1);
  assert.ok(result.score < 10);
});

function mock({ dirty = false, quick = false, empty = false } = {}) {
  const head = "unit-test-commit",
    name = "Tabs";
  const rows = matrix(name).flatMap((s) =>
    s.states.flatMap((state) =>
      partsFor(name, state).map((part) => ({
        key: [s.id, state, part].join("/"),
        total: 100,
        changed: 0,
        score: 10,
        repeat: 10,
        issues: [],
      })),
    ),
  );
  const boxes = (state) =>
    empty
      ? {}
      : Object.fromEntries(
          partsFor(name, state).map((part) => [
            part,
            {
              x: 1,
              y: 1,
              width: 20,
              height: 20,
              foreground: "#fcfcfcff",
              background: "#0485f7ff",
            },
          ]),
        );
  const actions = matrix(name).flatMap((s) =>
    s.states.map((state) => ({
      action: s.id + "/" + state,
      viewportMatch: true,
      issues: [],
      ref: { boxes: boxes(state), motion: [], accessibility: [] },
      test: { boxes: boxes(state), motion: [], accessibility: [] },
    })),
  );
  const run = (self) =>
    JSON.stringify({
      meta: {
        commit: head,
        dirty,
        quick,
        threshold: 0,
        required: 10,
        repeatMinimum: 10,
        browser: "Chrome",
        platform: "os",
        arch: "cpu",
        hero: "3.2.9",
        self,
      },
      results: [{ name, bytes: 1024, rows, actions, issues: [], errors: [] }],
    });
  const candidate = run(false),
    calibration = run(true);
  return {
    head,
    name,
    candidate,
    calibration,
    approval: {
      candidate: hash(candidate),
      calibration: hash(calibration),
      commit: head,
      component: name,
      decision: "approve",
      implementer: "agent-a",
      reviewer: "agent-b",
      scores: {
        layout: 10,
        typeAndColor: 10,
        motion: 10,
        behavior: 10,
        docs: 10,
      },
      reviewerScore: 10,
      samples: 20,
      responseP95ms: 50,
      evidence: Object.fromEntries(checks.map((k) => [k, "test-only"])),
    },
  };
}
test("reviewer, build, calibration and evidence must match", () => {
  const input = mock();
  assert.deepEqual(assess(input), []);
  for (const change of [
    { reviewer: " AGENT-A " },
    { decision: "return" },
    { candidate: "changed" },
    { calibration: "changed" },
    { reviewerScore: 9.499 },
    { scores: { ...input.approval.scores, motion: 9.4 } },
    { evidence: {} },
    { samples: 19 },
    { responseP95ms: 101 },
  ]) {
    assert.ok(
      assess({ ...input, approval: { ...input.approval, ...change } }).length >
        0,
    );
  }
  assert.ok(assess({ ...input, head: "stale" }).length > 0);
  assert.ok(assess(mock({ quick: true })).length > 0);
  assert.ok(assess(mock({ dirty: true })).length > 0);
  assert.ok(assess(mock({ empty: true })).length > 0);
});

test("the gate rejects missing or different colors even if the pixel score is perfect", () => {
  for (const value of [undefined, "#0485f6ff", "#0485f7fe"]) {
    const input = mock();
    const report = JSON.parse(input.candidate);
    report.results[0].actions[0].test.boxes.whole.background = value;
    input.candidate = JSON.stringify(report);
    input.approval.candidate = hash(input.candidate);
    assert.ok(assess(input).some((msg) => msg.includes("failed actions")));
  }
});

test("a missing audit or a shared violation blocks approval even if the summary is clean", () => {
  for (const value of [undefined, ["axe color-contrast (serious)"]]) {
    const input = mock();
    const report = JSON.parse(input.candidate);
    const action = report.results[0].actions[0];
    action.ref.accessibility = value;
    action.test.accessibility = value;
    input.candidate = JSON.stringify(report);
    input.approval.candidate = hash(input.candidate);
    assert.ok(assess(input).some((msg) => msg.includes("failed actions")));
  }
});

test("match decisions distinguish identical contrast from production approval", () => {
  const issue = {
    rule: "color-contrast",
    impact: "serious",
    target: { role: "tab", text: "Home", box: [1, 1, 20, 20] },
    ratio: 3.58,
    required: "4.5:1",
    foreground: "#fcfcfc",
    background: "#0485f7",
    fontSize: "14px",
    fontWeight: "normal",
  };
  function check(ref, test, matchOnly = true) {
    const input = mock();
    const report = JSON.parse(input.candidate);
    const a = report.results[0].actions[0];
    a.ref.accessibility = ref;
    a.test.accessibility = test;
    input.candidate = JSON.stringify(report);
    input.approval.candidate = hash(input.candidate);
    input.approval.decision = matchOnly ? "match" : "approve";
    return assess({ ...input, matchOnly });
  }
  assert.deepEqual(check([issue], [{ ...issue, selector: "#different" }]), []);
  assert.ok(check([issue], [issue], false).length);
  for (const test of [
    undefined,
    [issue, issue],
    [{ ...issue, ratio: 3.57 }],
    [{ ...issue, background: "#0485f6" }],
    [{ ...issue, target: { ...issue.target, text: "away" } }],
    [{ ...issue, rule: "button-name" }],
  ]) {
    assert.ok(check([issue], test).length);
  }
  assert.ok(check([], [issue]).length);
  assert.ok(check(undefined, []).length);
});

test("shared reduced-motion effects still block a production approval", () => {
  const input = mock();
  const report = JSON.parse(input.candidate);
  const action = report.results[0].actions.find((a) =>
    a.action.includes("-reduced/"),
  );
  action.ref.motion = action.test.motion = [
    {
      properties: ["strokeDashoffset"],
      duration: 150,
      delay: 15,
      iterations: 1,
      keyframes: [],
    },
  ];
  input.candidate = JSON.stringify(report);
  input.approval.candidate = hash(input.candidate);
  assert.ok(assess(input).some((s) => s.includes("failed actions")));
  input.approval.decision = "match";
  assert.deepEqual(assess({ ...input, matchOnly: true }), []);
});
