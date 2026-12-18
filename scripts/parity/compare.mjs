#!/usr/bin/env node
/* eslint-disable no-console -- CLI tool: console output is the report */
/* global document, getComputedStyle -- collect() runs inside the browser page */
/**
 * Parity tool: measures a Papple docs page against the same HeroUI docs page,
 * by numbers. For every visible element in the chosen region it reads the
 * computed style and the box size, pairs elements in document order, and
 * prints every number that differs.
 *
 * Usage:
 *   node scripts/parity/compare.mjs <path> [<path> ...] [options]
 *
 *   <path>            Docs path, for example /docs/react/components/button
 * Options:
 *   --ref=<origin>    Reference site      (default https://heroui.com/en)
 *   --ours=<origin>   Local Papple site   (default http://localhost:4310/en)
 *   --scope=<sel>     Region to measure   (default "body", the full page)
 *   --theme=<t>       light | dark        (default light)
 *   --width=<px>      Viewport width      (default 1440)
 *   --json=<file>     Also write the full report as JSON
 *   --max=<n>         Max differences printed per page (default 40)
 *   --motion=<m>      no-preference | reduce (default no-preference, so animations are measured)
 *
 * Exit code: 0 when every page has 0 differences, 1 otherwise.
 *
 * Text content is not compared (brand words differ on purpose). Box sizes of
 * elements whose text differs are reported but tagged "text-diff".
 */
import {writeFileSync} from "node:fs";
import {createRequire} from "node:module";

const require = createRequire(new URL("../../packages/testing/package.json", import.meta.url));
const {chromium} = require("playwright");

const args = process.argv.slice(2);
const opt = (name, def) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));

  return hit ? hit.slice(name.length + 3) : def;
};
const paths = args.filter((a) => !a.startsWith("--"));

if (!paths.length) {
  console.error("Give at least one docs path, e.g. /docs/react/components/button");
  process.exit(2);
}

const REF = opt("ref", "https://heroui.com/en");
const OURS = opt("ours", "http://localhost:4310/en");
const SCOPE = opt("scope", "body");
const THEME = opt("theme", "light");
const WIDTH = Number(opt("width", "1440"));
const MAX = Number(opt("max", "40"));
const JSON_OUT = opt("json", "");
const MOTION = opt("motion", "no-preference");

const PROPS = [
  "font-family",
  "font-size",
  "font-weight",
  "line-height",
  "letter-spacing",
  "color",
  "background-color",
  "background-image",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "gap",
  "border-top-width",
  "border-top-color",
  "border-top-style",
  "border-radius",
  "box-shadow",
  "outline-width",
  "opacity",
  "transform",
  "transition-property",
  "transition-duration",
  "transition-timing-function",
  "animation-name",
  "animation-duration",
  "animation-timing-function",
  "display",
  "position",
];

/** Runs in the page: collect a flat list of measured elements. */
function collect({props, scope}) {
  const root = document.querySelector(scope) ?? document.body;
  const out = [];
  const cv = document.createElement("canvas");

  cv.width = cv.height = 1;
  const cx = cv.getContext("2d", {willReadFrequently: true});
  const cache = new Map();
  // Any CSS color (lab, oklch, rgb, hex) -> "rgba(r,g,b,a)" in 8-bit sRGB.
  const norm = (c) => {
    if (cache.has(c)) return cache.get(c);
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = "#000";
    cx.fillStyle = c;
    cx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = cx.getImageData(0, 0, 1, 1).data;
    const v = `rgba(${r},${g},${b},${Math.round((a / 255) * 100) / 100})`;

    cache.set(c, v);

    return v;
  };
  const COLOR_FN =
    /(?:rgba?|hsla?|lab|lch|oklab|oklch|color)\([^()]*(?:\([^()]*\)[^()]*)*\)|#[0-9a-f]{3,8}\b/gi;
  const normValue = (v) => (COLOR_FN.test(v) ? v.replace(COLOR_FN, (m) => norm(m)) : v);
  const walk = (el, path) => {
    const cs = getComputedStyle(el);

    if (cs.display === "none" || cs.visibility === "hidden") return;
    const r = el.getBoundingClientRect();

    if (r.width === 0 && r.height === 0 && el.children.length === 0) return;
    const style = {};

    for (const p of props) {
      COLOR_FN.lastIndex = 0;
      style[p] = normValue(cs.getPropertyValue(p));
      COLOR_FN.lastIndex = 0;
    }
    const ownText = [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent.trim())
      .join(" ")
      .slice(0, 60);

    out.push({
      box: {h: Math.round(r.height * 10) / 10, w: Math.round(r.width * 10) / 10},
      cls: (typeof el.className === "string" ? el.className : "")
        .split(/\s+/)
        .slice(0, 4)
        .join(" "),
      path,
      slot: el.getAttribute("data-slot") ?? "",
      style,
      tag: el.tagName.toLowerCase(),
      text: ownText,
    });
    [...el.children].forEach((c, i) => walk(c, `${path}>${c.tagName.toLowerCase()}[${i}]`));
  };

  walk(root, root.tagName.toLowerCase());

  return out;
}

async function measure(browser, url) {
  const ctx = await browser.newContext({
    colorScheme: THEME,
    deviceScaleFactor: 1,
    reducedMotion: MOTION,
    viewport: {height: 900, width: WIDTH},
  });
  const page = await ctx.newPage();

  await page.addInitScript((theme) => {
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // storage can be blocked; the colorScheme option still sets the theme
    }
  }, THEME);
  const t0 = Date.now();
  const res = await page.goto(url, {timeout: 120000, waitUntil: "networkidle"});

  await page.waitForTimeout(800);
  const loadMs = Date.now() - t0;
  const items = await page.evaluate(collect, {props: PROPS, scope: SCOPE});

  await ctx.close();

  return {items, loadMs, status: res?.status() ?? 0, url};
}

const fonts = (v) => v.replace(/"/g, "").toLowerCase();

/** Equal, or the same color value off only by sRGB rounding (±2 per channel). */
const sameValue = (x, y) => {
  if (x === y) return true;
  if (!x.includes("rgba(") || x.replace(/[\d.]+/g, "#") !== y.replace(/[\d.]+/g, "#")) return false;
  const nx = x.match(/[\d.]+/g).map(Number);
  const ny = y.match(/[\d.]+/g).map(Number);

  return nx.every((v, i) => Math.abs(v - ny[i]) <= 2);
};

const sig = (e) => `${e.tag}|${e.slot}|${e.cls}`;

/** Pair elements by longest common subsequence of their signatures. */
function align(A, B) {
  const n = A.length;
  const m = B.length;
  const sa = A.map(sig);
  const sb = B.map(sig);
  const L = Array.from({length: n + 1}, () => new Uint16Array(m + 1));

  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      L[i][j] = sa[i] === sb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const pairs = [];
  const onlyRef = [];
  const onlyOurs = [];
  let i = 0;
  let j = 0;

  while (i < n && j < m) {
    if (sa[i] === sb[j]) pairs.push([A[i++], B[j++]]);
    else if (L[i + 1][j] >= L[i][j + 1]) onlyRef.push(A[i++]);
    else onlyOurs.push(B[j++]);
  }
  while (i < n) onlyRef.push(A[i++]);
  while (j < m) onlyOurs.push(B[j++]);

  return {onlyOurs, onlyRef, pairs};
}

function diff(ref, ours) {
  const out = [];
  const {onlyOurs, onlyRef, pairs} = align(ref.items, ours.items);

  for (const e of onlyRef)
    out.push({el: `${e.tag}[${e.slot || e.cls}]`, kind: "missing", ref: e.path, text: e.text});
  for (const e of onlyOurs)
    out.push({el: `${e.tag}[${e.slot || e.cls}]`, kind: "extra", ours: e.path, text: e.text});
  for (const [a, b] of pairs) {
    const textDiff = a.text !== b.text;
    const el = `${a.tag}[${a.slot || a.cls}]${a.text ? ` "${a.text.slice(0, 24)}"` : ""}`;

    for (const p of PROPS) {
      let x = a.style[p];
      let y = b.style[p];

      if (p === "font-family") {
        x = fonts(x);
        y = fonts(y);
      }
      if (!sameValue(x, y)) out.push({el, kind: "style", ours: y, prop: p, ref: x});
    }
    if (Math.abs(a.box.w - b.box.w) > 0.5 || Math.abs(a.box.h - b.box.h) > 0.5) {
      out.push({
        el,
        kind: textDiff ? "box text-diff" : "box",
        ours: `${b.box.w}x${b.box.h}`,
        ref: `${a.box.w}x${a.box.h}`,
      });
    }
  }

  return out;
}

const browser = await chromium.launch();
const report = [];
let failed = 0;

for (const p of paths) {
  const [ref, ours] = await Promise.all([measure(browser, REF + p), measure(browser, OURS + p)]);
  const diffs = diff(ref, ours);
  const hard = diffs.filter((d) => d.kind !== "box text-diff");

  if (hard.length) failed++;
  report.push({
    diffs,
    ours: {elements: ours.items.length, loadMs: ours.loadMs, status: ours.status},
    path: p,
    ref: {elements: ref.items.length, loadMs: ref.loadMs, status: ref.status},
  });

  console.log(`\n## ${p}  [${SCOPE}, ${THEME}, ${WIDTH}px]`);
  console.log(`ref  ${ref.status}  elements=${ref.items.length}  load=${ref.loadMs}ms`);
  console.log(`ours ${ours.status}  elements=${ours.items.length}  load=${ours.loadMs}ms`);
  const kinds = {};

  for (const d of diffs) kinds[d.kind] = (kinds[d.kind] ?? 0) + 1;
  console.log(
    `differences: ${hard.length} hard, ${diffs.length - hard.length} text-only box  ${JSON.stringify(kinds)}`,
  );
  for (const d of diffs.slice(0, MAX)) {
    if (d.kind === "style") console.log(`  style ${d.el} ${d.prop}: ref=${d.ref} | ours=${d.ours}`);
    else if (d.kind === "missing")
      console.log(`  missing in ours: ${d.el} "${d.text}" at ${d.ref}`);
    else if (d.kind === "extra") console.log(`  extra in ours: ${d.el} "${d.text}" at ${d.ours}`);
    else console.log(`  ${d.kind} ${d.el}: ref=${d.ref} | ours=${d.ours}`);
  }
  if (diffs.length > MAX) console.log(`  … ${diffs.length - MAX} more (use --json for all)`);
}

await browser.close();
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(report, null, 2));
console.log(`\nPAGES: ${paths.length}  FAILED: ${failed}`);
process.exit(failed ? 1 : 0);
