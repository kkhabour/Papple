import { scores } from "./scores.mjs";
import { readFileSync } from "node:fs";
import { inventory } from "./contracts.mjs";
import { join, dirname } from "node:path";
export function renderReport(directory, live = null) {
  const report = JSON.parse(
    readFileSync(join(directory, "report.json"), "utf8"),
  );
  if (!report.results.length) throw Error("No component measurements");

  report.catalog = inventory();
  const locations = new Map();
  if (live) {
    // New runs may cover a single component. Keep the last result per
    // component, without merging scoring systems or modifying raw reports.
    const selected = live.follow
      ? live.runs.filter(
          (r) => r.required === live.run.required && r.hero === live.run.hero,
        )
      : [live.run];
    const byName = new Map();
    for (const run of selected) {
      if (run.components.every((c) => byName.has(c.name))) continue;
      const path = join(dirname(directory), run.id);
      const source =
        run.id === live.run.id
          ? report
          : JSON.parse(readFileSync(join(path, "report.json"), "utf8"));
      for (const result of source.results) {
        if (byName.has(result.name)) continue;
        locations.set(result.name, path);
        result.runId = run.id;
        Object.assign(result, scores(result, source.meta, path));
        byName.set(result.name, result);
      }
    }
    report.results = [...byName.values()];
  }
  // Keep repeated screenshots only once in the portable copy.
  const assets = new Map();
  for (const result of report.results) {
    if (!live) Object.assign(result, scores(result, report.meta, directory));
    for (const row of result.rows) {
      if (![result.name, row.stem].every((s) => /^[a-z0-9_-]+$/i.test(s))) {
        throw Error("Invalid capture path");
      }
      row.images = ["reference", "candidate", "diff"].map((side) => {
        const path = join(
          locations.get(result.name) || directory,
          result.name,
          row.stem + "-" + side + ".png",
        );
        const data = readFileSync(path).toString("base64");
        if (!assets.has(data)) assets.set(data, assets.size);
        return assets.get(data);
      });
    }
  }
  report.images = [...assets.keys()];
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const html = read("report.html")
    .replace("/* CSS */", () => read("report.css"))
    .replace("<!-- MARK -->", () => read("../public/papple.svg"))
    .replace("/* DATA */", () =>
      JSON.stringify(report).replaceAll("<", "\\u003c"),
    );

  if (!live) return html;
  return html
    .replace(
      "default-src 'none';",
      "default-src 'none'; connect-src 'self' http://127.0.0.1:" +
        live.port +
        ";",
    )
    .replace(
      "<!-- LIVE -->",
      '<div id="tracking"><span id="live-status"></span><select id="history" aria-label="Comparison history"></select></div>',
    )
    .replace(
      "<strong><span aria-hidden",
      live.base === "/comparison/"
        ? '<a href="/" style="text-decoration:none;color:inherit" aria-label="Back to Papple docs"><strong><span aria-hidden'
        : "<strong><span aria-hidden",
    )
    .replace(
      "</span>Papple</strong>",
      live.base === "/comparison/"
        ? "</span>Papple</strong></a>"
        : "</span>Papple</strong>",
    )
    .replace("<!-- DELTA -->", '<p id="change"></p>')
    .replace(
      "/* CLIENT */",
      () =>
        "const live=" +
        JSON.stringify(live).replaceAll("<", "\\u003c") +
        ";\n" +
        read("live-client.js"),
    );
}
