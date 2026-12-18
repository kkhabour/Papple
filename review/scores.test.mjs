import { test, expect } from "vitest";
import { matrix } from "./contracts.mjs";
import { animationScore, performanceScore } from "./scores.mjs";

const meta = { commit: "abc", browser: "123", platform: "darwin" };
const button = { name: "Button", bytes: 301, budget: 3072 };
function evidence() {
  return {
    ...meta,
    component: "Button",
    runs: ["no-preference", "reduce"].map((reducedMotion) => ({
      reducedMotion,
      clickToScreenshot: { n: 20, p95ms: 47.5 },
      frames: { n: 196 },
      missed: 0,
      samples: Array(20).fill(47.5),
    })),
  };
}
test("the limiting budget controls the performance score", () => {
  const data = evidence();
  expect(performanceScore(button, meta, data).score).toBe(10);
  expect(performanceScore({ ...button, bytes: 6144 }, meta, data).score).toBe(
    5,
  );
  data.runs[1].missed = 4;
  expect(performanceScore(button, meta, data).score).toBe(5);
  data.runs[0].samples.fill(400);
  data.runs[0].clickToScreenshot.p95ms = 400;
  expect(performanceScore(button, meta, data).score).toBe(2.5);
});
test("stale, missing or incomplete measurements stay unscored", () => {
  const data = evidence();
  for (const invalid of [
    undefined,
    { ...data, component: "Tabs" },
    { ...data, dirty: true },
    { ...data, commit: "old" },
    { ...data, browser: "old" },
    { ...data, runs: [data.runs[0], data.runs[0]] },
  ])
    expect(performanceScore(button, meta, invalid)).toBeNull();
  expect(performanceScore(button, { ...meta, dirty: true }, data)).toBeNull();
  data.runs[1].samples.pop();
  expect(performanceScore(button, meta, data)).toBeNull();
});
test("static actions do not inflate animation scores and reduced motion is checked separately", () => {
  const actions = matrix("Button").flatMap((s) =>
    s.states.map((state) => ({
      action: s.id + "/" + state,
      ref: { motion: [] },
      test: { motion: [] },
    })),
  );
  const result = { name: "Button", actions };
  expect(animationScore(result)).toBeNull();
  const motion = {
    properties: ["opacity"],
    duration: 100,
    iterations: 1,
    delay: 0,
    keyframes: [],
  };
  actions[1].ref.motion.push(motion);
  expect(animationScore(result)).toEqual({ score: 5, passed: 1, total: 2 });
  actions[1].test.motion.push(motion);
  expect(animationScore(result).score).toBe(10);
  actions
    .find((a) => a.action === "desktop-light-reduced/focus")
    .test.motion.push(motion);
  expect(animationScore(result).score).toBe(5);
  actions.pop();
  expect(animationScore(result)).toBeNull();
});

test("the comparison checks actual HeroUI motion in reduced mode, including missing effects", () => {
  const actions = matrix("Button").flatMap((s) =>
    s.states.map((state) => ({
      action: s.id + "/" + state,
      ref: { motion: [] },
      test: { motion: [] },
    })),
  );
  const result = { name: "Button", actions };
  const a = actions.find((a) => a.action === "desktop-light-reduced/activated");
  const draw = {
    properties: ["strokeDashoffset"],
    duration: 150,
    iterations: 1,
    delay: 15,
    keyframes: [],
  };
  a.ref.motion.push(draw);
  assertScore(5);
  a.test.motion.push(draw);
  assertScore(10);
  expect(animationScore(result, false).score).toBe(5);
  function assertScore(expected) {
    expect(animationScore(result).score).toBe(expected);
  }
});
