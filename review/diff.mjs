import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
export const threshold = 0;
export const required = 10;
export const repeatMinimum = 10;
export function comparePixels(a, b) {
  if (
    !a ||
    !b ||
    a.width !== b.width ||
    a.height !== b.height ||
    !a.width ||
    !a.height
  )
    throw Error("Need matching nonempty image dimensions");
  const { width, height } = a;
  const diff = new PNG({ width, height });
  pixelmatch(a.data, b.data, diff.data, width, height, {
    threshold,
    includeAA: true,
  });
  const total = width * height;
  // Pixelmatch draws the overlay. Count raw channel differences separately,
  // even for a single channel change on a completely transparent pixel.
  let changed = 0;
  for (let i = 0; i < total * 4; i += 4) {
    if (
      a.data[i] !== b.data[i] ||
      a.data[i + 1] !== b.data[i + 1] ||
      a.data[i + 2] !== b.data[i + 2] ||
      a.data[i + 3] !== b.data[i + 3]
    ) {
      changed++;
      diff.data[i] = 255;
      diff.data[i + 1] = 0;
      diff.data[i + 2] = 0;
      diff.data[i + 3] = 255;
    }
  }
  return { changed, total, score: 10 * (1 - changed / total), diff };
}
// Compare an identical screen rectangle in both captures. Never resize or
// translate the smaller control to make a geometry difference disappear.
export function colorIssues(a, b, part) {
  const issues = [];
  for (const key of ["foreground", "background"]) {
    if (
      ![a?.[key], b?.[key]].every(
        (value) => typeof value === "string" && /^#[0-9a-f]{8}$/.test(value),
      )
    )
      issues.push(part + " " + key + " missing color evidence");
    else if (a[key] !== b[key])
      issues.push(part + " " + key + " " + a[key] + " → " + b[key]);
  }
  return issues;
}

export function compareRegion(first, second, part, padding = 0) {
  const a = first.boxes[part],
    b = second.boxes[part];
  if (!a || !b || ![a, b].every((box) => box.width > 0 && box.height > 0))
    throw Error("Missing " + part);
  const x = Math.max(0, Math.floor(Math.min(a.x, b.x)) - padding);
  const y = Math.max(0, Math.floor(Math.min(a.y, b.y)) - padding);
  const width =
    Math.min(
      first.png.width,
      Math.ceil(Math.max(a.x + a.width, b.x + b.width)) + padding,
    ) - x;
  const height =
    Math.min(
      first.png.height,
      Math.ceil(Math.max(a.y + a.height, b.y + b.height)) + padding,
    ) - y;
  const crop = (png) => {
    const out = new PNG({ width, height });
    PNG.bitblt(png, out, x, y, width, height, 0, 0);
    return out;
  };
  const reference = crop(first.png),
    candidate = crop(second.png);
  const issues = colorIssues(a, b, part);
  for (const key of ["x", "y", "width", "height"]) {
    if (a[key] !== b[key])
      issues.push(part + " " + key + " " + a[key] + " → " + b[key] + " px");
  }
  for (const key of ["fontFamily", "fontWeight", "fontSize", "lineHeight"]) {
    if (a[key] !== b[key])
      issues.push(part + " " + key + " " + a[key] + " → " + b[key]);
  }
  return {
    ...comparePixels(reference, candidate),
    reference,
    candidate,
    issues,
  };
}
export function verdict(result, expected, mode = {}) {
  const keys = result.rows.map((r) => r.key);
  if (
    !expected.length ||
    expected.length !== keys.length ||
    new Set(keys).size !== keys.length ||
    expected.some((n) => !keys.includes(n)) ||
    result.rows.some(
      (r) =>
        !Number.isFinite(r.score) ||
        r.score < 0 ||
        r.score > 10 ||
        !Number.isFinite(r.repeat) ||
        r.repeat < repeatMinimum ||
        r.repeat > 10,
    ) ||
    result.errors.length
  )
    return { state: "BLOCKED", score: null };
  const score = Math.min(...result.rows.map((r) => r.score));
  const failed =
    score !== required ||
    result.rows.some((r) => r.changed !== 0) ||
    result.issues.length ||
    result.rows.some((r) => r.issues.length);
  const success = mode.self
    ? "CALIBRATED"
    : mode.quick
      ? "DIAGNOSTIC ONLY"
      : mode.dirty
        ? "UNCOMMITTED"
        : "READY FOR REVIEW";
  return { state: failed ? "FAIL" : success, score };
}
