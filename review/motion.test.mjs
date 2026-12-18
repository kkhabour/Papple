import assert from "node:assert/strict";
import { test } from "vitest";
import { compareMotion } from "./motion.mjs";

const fade = (overrides) => ({
  properties: ["opacity"],
  duration: 200,
  delay: 0,
  endDelay: 0,
  easing: "ease-out",
  direction: "normal",
  iterations: 1,
  playbackRate: 1,
  keyframes: ["0", "1"].map((opacity, offset) => ({
    offset,
    easing: "linear",
    values: { opacity },
  })),
  ...overrides,
});

test("frame jitter, scheduling, target markup and names do not affect comparison", () => {
  const reference = fade({ name: "fade", startMs: 15, target: "span" });
  const candidate = fade({
    name: "enter",
    startMs: 44,
    target: "div",
    samples: [{ elapsedMs: 0, progress: 0 }],
  });
  assert.deepEqual(compareMotion([reference], [candidate]), []);
});

test("target origin tolerates two CSS pixels and tracks portals after mounting", () => {
  const rect = { x: 42, y: 30, width: 20, height: 24 };
  for (const key of ["startBox", "endBox"]) {
    const ref = [fade({ [key]: rect })];
    const test = (x) => compareMotion(ref, [fade({ [key]: { ...rect, x } })]);
    assert.deepEqual(test(44), []);
    assert.match(test(45)[0], /target .* x differs/);
  }
  assert.match(
    compareMotion(
      [fade({ pseudo: "::before" })],
      [fade({ pseudo: "::after" })],
    )[0],
    /pseudo-element/,
  );
});

test("animation start follows real input time and allows two frames of jitter", () => {
  const ref = [fade({ startMs: 103, inputStartMs: 5 })];
  const result = (inputStartMs) =>
    compareMotion(ref, [fade({ startMs: 219, inputStartMs })]);
  assert.deepEqual(result(38.4), []);
  assert.match(result(39)[0], /after input/);
  assert.match(result(undefined)[0], /missing input timestamp/);
});

test("progress compares nearby elapsed times and catches a mid-effect seek", () => {
  const ref = [
    fade({
      samples: [
        { clockMs: 0, progress: 0 },
        { clockMs: 17, progress: null },
        { clockMs: 66, progress: 0.45 },
      ],
    }),
  ];
  const test = (clockMs, progress) =>
    compareMotion(ref, [
      fade({
        samples: [
          { clockMs: 16.7, progress: 0.1 },
          { clockMs, elapsedMs: progress * 200, progress },
          { clockMs: 150, progress: 0.9 },
        ],
      }),
    ]);
  assert.deepEqual(test(68, 0.49), []);
  assert.deepEqual(test(127, 0.82), []);
  assert.match(test(67, 0.95)[0], /progress/);
});

test("a motion can only satisfy one matching effect", () => {
  const late = fade({ delay: 35 });
  assert.deepEqual(compareMotion([late, fade()], [fade(), late]), []);
  assert.match(compareMotion([fade(), fade()], [fade()])[0], /Missing opacity/);
  assert.match(compareMotion([], [fade()])[0], /Extra opacity/);
});

test("overlapping duration and delay tolerances allow a complete pairing", () => {
  const reference = [fade(), fade({ duration: 210, delay: 20 })];
  const candidate = [fade({ delay: 12 }), fade({ duration: 210 })];
  assert.deepEqual(compareMotion(reference, candidate), []);
});

test("timing tolerance is inclusive at 16.7 ms for each interval", () => {
  assert.deepEqual(
    compareMotion([fade({ duration: 600 })], [fade({ duration: 616.7 })]),
    [],
  );
  for (const key of ["duration", "delay", "endDelay"]) {
    const result = (delta) =>
      compareMotion([fade()], [fade({ [key]: fade()[key] + delta })]);
    assert.deepEqual(result(16.7), []);
    assert.match(result(16.8)[0], new RegExp(key));
  }
});

test("easing, playback, intermediate keyframes and reversed endpoints fail", () => {
  for (const change of [
    { easing: "linear" },
    { direction: "reverse" },
    { iterations: "infinite" },
    { playbackRate: 0.5 },
    { stateAtFinish: "paused" },
    { keyframes: fade().keyframes.reverse() },
    {
      keyframes: fade().keyframes.map((frame) => ({
        ...frame,
        easing: "ease-in",
      })),
    },
    {
      keyframes: fade().keyframes.map((frame) => ({
        ...frame,
        values: { opacity: "0.5" },
      })),
    },
  ]) {
    assert.ok(compareMotion([fade()], [fade(change)]).length > 0);
  }
});

test("reduced motion ignores the reference and blocks nontrivial candidate effects", () => {
  assert.deepEqual(compareMotion([fade()], [], true), []);
  assert.deepEqual(compareMotion([], [fade({ duration: 1 })], true), []);
  assert.equal(
    compareMotion(
      [],
      [
        fade({ duration: 0, delay: 250 }),
        fade({ duration: 0.01, iterations: "infinite" }),
        fade(),
      ],
      true,
    ).length,
    3,
  );
});

test("subpixel matrix noise on a quick tap is stable, visible scale changes fail", () => {
  const tap = (value) =>
    fade({
      properties: ["transform"],
      keyframes: [
        {
          offset: 0,
          easing: "linear",
          values: {
            transform: "matrix(" + value + ", 0, 0, " + value + ", 0, 0)",
          },
        },
      ],
    });
  assert.deepEqual(compareMotion([tap(0.973443)], [tap(0.973448)]), []);
  assert.ok(compareMotion([tap(0.973443)], [tap(0.95)]).length > 0);
});
