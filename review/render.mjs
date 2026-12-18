import { readFileSync } from "node:fs";
import { join } from "node:path";
export function renderReport(directory, live = null) {
  const report = JSON.parse(
    readFileSync(join(directory, "report.json"), "utf8"),
  );
  if (!report.results.length) throw Error("No component measurements");

  // Keep repeated screenshots only once in the portable copy.
  const assets = new Map();
  for (const result of report.results) {
    for (const row of result.rows) {
      if (![result.name, row.stem].every((s) => /^[a-z0-9_-]+$/i.test(s))) {
        throw Error("Invalid capture path");
      }
      row.images = ["reference", "candidate", "diff"].map((side) => {
        const path = join(
          directory,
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
    .replace("default-src 'none';", "default-src 'none'; connect-src 'self';")
    .replace(
      "<!-- LIVE -->",
      '<div id="tracking"><span id="live-status"></span><select id="history" aria-label="Comparison history"></select></div>',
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
