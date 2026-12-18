// Start on a settled page. Observe the natural timeline without pausing animations
// or seeking through them, including controls rendered in a portal or pseudo-element.
export async function arm(page) {
  await page.evaluate(() => {
    if (window.__pappleFinishMotion)
      throw new Error("Motion capture already active");
    const existing = new Set(document.getAnimations());
    const effects = new Map();
    const origin = performance.now();
    const round = (value) =>
      value === null ? null : Math.round(value * 10000) / 10000;
    // Measure settled geometry in CSS pixels. A transformed mid-flight rect can
    // differ by many pixels depending on when the first frame was delivered.
    function box(target) {
      if (!target?.isConnected) return null;
      const { x, y, width, height } = target.getBoundingClientRect();
      return width && height
        ? {
            x: round(x),
            y: round(y),
            width: round(width),
            height: round(height),
          }
        : null;
    }
    const before = new WeakMap();
    for (const el of document.body.querySelectorAll("*"))
      before.set(el, box(el));
    const inputs = [
      "pointerdown",
      "pointerup",
      "pointermove",
      "keydown",
      "keyup",
      "touchstart",
    ];
    let inputTime = null;
    function recordInput(event) {
      if (event.isTrusted) inputTime ??= event.timeStamp;
    }
    for (const event of inputs)
      window.addEventListener(event, recordInput, true);
    let frame;

    function describe(animation) {
      const effect = animation.effect;
      const {
        duration,
        delay,
        endDelay,
        iterations,
        iterationStart,
        direction,
        easing,
      } = effect.getComputedTiming();
      const properties = new Set();
      const keyframes = effect
        .getKeyframes()
        .map(({ offset, computedOffset, easing, composite, ...values }) => {
          const entries = Object.keys(values)
            .sort()
            .map((name) => {
              properties.add(name);
              return [name, values[name]];
            });
          return {
            offset: computedOffset,
            easing,
            values: Object.fromEntries(entries),
          };
        });
      return {
        kind: animation.constructor.name,
        name:
          animation.transitionProperty ||
          animation.animationName ||
          animation.id,
        target: effect.target?.localName,
        pseudo: effect.pseudoElement || "",
        startBox: before.get(effect.target) ?? null,
        properties: [...properties].sort(),
        duration: round(duration),
        delay: round(delay),
        endDelay: round(endDelay),
        iterations: Number.isFinite(iterations) ? iterations : "infinite",
        iterationStart,
        direction,
        easing,
        playbackRate: animation.playbackRate,
        keyframes,
        samples: [],
      };
    }

    function sample() {
      for (const animation of document.getAnimations()) {
        if (existing.has(animation) || !animation.effect) continue;
        if (!effects.has(animation))
          effects.set(animation, describe(animation));
        const row = effects.get(animation);
        const { localTime, progress } = animation.effect.getComputedTiming();
        if (animation.startTime !== null) {
          row.startMs ??= round(animation.startTime - origin);
          if (inputTime !== null)
            row.inputStartMs ??= round(origin + row.startMs - inputTime);
        }
        const clockMs =
          row.startMs === undefined
            ? null
            : round(document.timeline.currentTime - origin - row.startMs);
        if (row.samples.at(-1)?.clockMs !== clockMs) {
          row.samples.push({
            clockMs,
            elapsedMs: round(localTime),
            progress: round(progress),
          });
        }
      }
    }
    function tick() {
      sample();
      frame = requestAnimationFrame(tick);
    }
    const events = ["transitionrun", "animationstart"];
    for (const event of events) document.addEventListener(event, sample, true);
    frame = requestAnimationFrame(tick);
    window.__pappleFinishMotion = () => {
      cancelAnimationFrame(frame);
      for (const event of events)
        document.removeEventListener(event, sample, true);
      for (const event of inputs)
        window.removeEventListener(event, recordInput, true);
      delete window.__pappleFinishMotion;
      sample();
      for (const [animation, row] of effects) {
        row.stateAtFinish = animation.playState;
        // Newly mounted portals have no start box. Closing controls may already
        // have unmounted. Only use an end box once the target has settled.
        const target = animation.effect?.target;
        const moving = target
          ?.getAnimations()
          .some((fx) => fx.playState === "running");
        row.endBox = moving ? null : box(target);
        row.endProgress = round(
          animation.effect?.getComputedTiming().progress ?? null,
        );
        row.endTimeMs = round(animation.currentTime);
      }
      return [...effects.values()].sort(
        (a, b) =>
          String(a.properties).localeCompare(String(b.properties)) ||
          a.duration - b.duration ||
          a.delay - b.delay ||
          JSON.stringify(a.keyframes).localeCompare(
            JSON.stringify(b.keyframes),
          ),
      );
    };
  });
}

export async function finish(page) {
  return page.evaluate(() => {
    if (!window.__pappleFinishMotion) throw new Error("Missing motion capture");
    return window.__pappleFinishMotion();
  });
}

// Compare the browser's resolved effects independently of markup, animation
// names, and Playwright's wait for actionability before the first input.
const label = (effect) =>
  effect.properties.join(", ") || effect.name || "animation";
const frameToleranceMs = 16.7;

function progressDifference(expected, actual) {
  // Compare like elapsed times, skipping unmatched frames and discontinuities.
  // The clock is measured from first start, so a playback seek stays visible.
  if (
    expected.iterations !== 1 ||
    expected.easing?.includes("step") ||
    expected.keyframes.some((k) => k.easing?.includes("step"))
  )
    return;
  const clock = (s) => s.clockMs ?? s.elapsedMs;
  const valid = (s) => Number.isFinite(s.progress) && Number.isFinite(clock(s));
  const samples = (actual.samples ?? []).filter(valid);
  for (const point of (expected.samples ?? []).filter(valid)) {
    const distance = (s) => Math.abs(clock(s) - clock(point));
    const near = samples.reduce(
      (a, b) => (!a || distance(b) < distance(a) ? b : a),
      null,
    );
    if (
      near &&
      distance(near) <= 3 &&
      Math.abs(near.progress - point.progress) > 0.3
    ) {
      return `progress ${near.progress} near ${clock(point)} ms, expected ${point.progress}`;
    }
  }
}

// Chrome can serialize the starting matrix of an interrupted transition
// slightly differently on successive taps. Keep the tolerance limited to
// transform matrix coefficients. Other CSS values must still agree.
function sameValue(property, a, b) {
  if (a === b) return true;
  if (property !== "transform") return false;
  const parse = (text) =>
    /^matrix(3d)?\(([^()]+)\)$/.exec(text)?.[2].split(",").map(Number);
  const left = parse(a),
    right = parse(b);
  return (
    !!left &&
    !!right &&
    left.length === right.length &&
    left.every((value, index) => Math.abs(value - right[index]) <= 0.0001)
  );
}

function differences(expected, actual) {
  const reasons = [];
  for (const key of ["startBox", "endBox"]) {
    if (!expected[key] || !actual[key]) continue;
    for (const axis of ["x", "y", "width", "height"]) {
      const delta = Math.abs(expected[key][axis] - actual[key][axis]);
      if (delta > 0)
        reasons.push(`target ${key} ${axis} differs by ${delta.toFixed(2)} px`);
    }
  }
  if (expected.pseudo !== actual.pseudo)
    reasons.push("target pseudo-element differs");
  if (
    Number.isFinite(expected.inputStartMs) !==
    Number.isFinite(actual.inputStartMs)
  ) {
    reasons.push("missing input timestamp");
  } else if (
    Math.abs(actual.inputStartMs - expected.inputStartMs) >
    2 * frameToleranceMs
  ) {
    reasons.push(
      `start ${actual.inputStartMs} ms after input, expected ${expected.inputStartMs} ms`,
    );
  }
  const progress = progressDifference(expected, actual);
  if (progress) reasons.push(progress);
  for (const key of ["duration", "delay", "endDelay"]) {
    const deltaMs = Math.abs(expected[key] - actual[key]);
    // Rapid taps can reverse an in-flight scale transition. Chrome
    // computes its remaining time from the fractional frame timestamp.
    const interrupted =
      key === "duration" &&
      expected.keyframes[0]?.values.transform?.startsWith("matrix");
    if (deltaMs > (interrupted ? 0.1 : 0)) {
      reasons.push(`${key} ${actual[key]} ms, expected ${expected[key]} ms`);
    }
  }
  for (const key of [
    "iterations",
    "iterationStart",
    "direction",
    "easing",
    "playbackRate",
  ]) {
    if (expected[key] !== actual[key])
      reasons.push(`${key} ${actual[key]}, expected ${expected[key]}`);
  }
  if (actual.stateAtFinish === "paused" && expected.stateAtFinish !== "paused")
    reasons.push("unexpected pause");
  if (expected.keyframes.length !== actual.keyframes.length) {
    reasons.push("keyframe count differs");
  } else {
    expected.keyframes.forEach((frame, i) => {
      const next = actual.keyframes[i];
      if (frame.offset !== next.offset || frame.easing !== next.easing)
        reasons.push(`keyframe ${i} offset or easing differs`);
      for (const key of expected.properties) {
        if (!sameValue(key, frame.values[key], next.values[key])) {
          reasons.push(
            `keyframe ${i} ${key} ${next.values[key]}, expected ${frame.values[key]}`,
          );
        }
      }
    });
  }
  return reasons;
}

export function compareMotion(reference, candidate, reduced = false) {
  if (reduced) {
    return candidate
      .filter(
        (row) =>
          row.iterations === "infinite" ||
          row.duration * row.iterations + Math.max(0, row.delay) > 1,
      )
      .map(
        (row) =>
          `${label(row)} still animates with reduced motion (${row.duration} ms)`,
      );
  }
  // Multiple children may animate the same property. Reassign a compatible
  // earlier pair if a later effect can match only that candidate.
  const assigned = [];
  function match(expected, visited) {
    for (const [i, row] of candidate.entries()) {
      if (
        visited.has(i) ||
        label(expected) !== label(row) ||
        differences(expected, row).length
      )
        continue;
      visited.add(i);
      if (!assigned[i] || match(assigned[i], visited)) {
        assigned[i] = expected;
        return true;
      }
    }
    return false;
  }
  const unmatched = reference.filter((row) => !match(row, new Set()));
  const remaining = candidate.filter((row, i) => !assigned[i]);
  const errors = [];
  for (const expected of unmatched) {
    const matches = remaining
      .filter((row) => label(row) === label(expected))
      .map((row) => ({ row, reasons: differences(expected, row) }))
      .sort((a, b) => a.reasons.length - b.reasons.length);
    if (!matches.length) {
      errors.push(
        `Missing ${label(expected)} motion (${expected.duration} ms)`,
      );
      continue;
    }
    const { row, reasons } = matches[0];
    remaining.splice(remaining.indexOf(row), 1);
    if (reasons.length)
      errors.push(`${label(expected)} motion differs in ${reasons.join(", ")}`);
  }
  return errors.concat(
    remaining.map((row) => `Extra ${label(row)} motion (${row.duration} ms)`),
  );
}
