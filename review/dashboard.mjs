import { createHash } from "node:crypto";
import { writeFileSync, renameSync } from "node:fs";
import { readFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { renderReport } from "./render.mjs";
const folder = resolve(".tmp/reviews");
mkdirSync(folder, { recursive: true });
const cache = new Map();
function available() {
  const runs = [];
  for (const id of readdirSync(folder)
    .filter((n) => /^\d{4}-\d\d-\d\dT[\d.-]+Z$/.test(n))
    .sort()
    .reverse()) {
    try {
      const file = join(folder, id, "report.json");
      const time = statSync(file).mtimeMs;
      let item = cache.get(id);
      if (item?.updated !== time) {
        const { meta, results } = JSON.parse(readFileSync(file, "utf8"));
        item = {
          id,
          updated: time,
          commit: meta.commit.slice(0, 7),
          date: meta.date,
          quick: meta.quick,
          self: meta.self,
          required: meta.required,
          hero: meta.hero,
          dirty: meta.dirty,
          components: results.map((r) => ({
            name: r.name,
            score: r.score,
            bytes: r.bytes,
            budget: r.budget,
          })),
        };
        cache.set(id, item);
      }
      if (!item.self && !item.quick && item.components.length)
        runs.push({ ...item });
    } catch {
      /* A writer may still be saving the new result. */
    }
  }
  // Sidecars may arrive after the visual run or for a retained component.
  // Keep original run times for history and watch all evidence separately.
  if (runs.length) {
    const versions = runs.map((run) => {
      const folderPath = join(folder, run.id);
      const files = readdirSync(folderPath)
        .filter((file) => file === "match.json" || file.endsWith("-perf.json"))
        .sort();
      return [
        run.id,
        run.updated,
        ...files.map((file) => [
          file,
          statSync(join(folderPath, file)).mtimeMs,
        ]),
      ];
    });
    runs[0].revision = createHash("sha256")
      .update(JSON.stringify(versions))
      .digest("hex")
      .slice(0, 16);
  }
  return runs;
}
export function createDashboard({ port, output = null, base = "/" }) {
  if (output && !output.endsWith(".html"))
    throw Error("Choose an HTML report file");
  let revision = "";
  function saveLatest() {
    if (!output) return;
    const runs = available(),
      run = runs[0];
    if (!run) return;
    const token = run.revision;
    if (token === revision) return;
    try {
      const html = renderReport(join(folder, run.id), {
        runs,
        run,
        follow: true,
        port,
        base,
        revision: token,
      });
      writeFileSync(output + ".tmp", html);
      renameSync(output + ".tmp", output);
      revision = token;
      console.log("Updated report", new Date().toISOString());
    } catch (error) {
      console.error("Waiting for complete evidence", error.message);
    }
  }
  if (output) {
    saveLatest();
    setInterval(saveLatest, 2000).unref();
  }
  return (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    const send = (code, type, body) => {
      res.writeHead(code, { "Content-Type": type + "; charset=utf-8" });
      res.end(body);
    };
    try {
      if (
        !["localhost:" + port, "127.0.0.1:" + port].includes(
          req.headers.host,
        ) ||
        req.method !== "GET"
      )
        return send(403, "text/plain", "Local GET requests only");
      const url = new URL(req.url, "http://localhost");
      if (url.pathname === "/revision" && output) {
        // The file view only needs to know whether its local copy has changed.
        if (req.headers.origin === "null")
          res.setHeader("Access-Control-Allow-Origin", "null");
        return send(200, "text/plain", revision);
      }
      if (url.pathname === "/favicon.ico") return send(204, "text/plain", "");
      if (!["/", "/runs"].includes(url.pathname))
        return send(404, "text/plain", "Not found");
      const runs = available();
      if (url.pathname === "/runs")
        return send(200, "application/json", JSON.stringify(runs));
      const requested = url.searchParams.get("run");
      const run = requested ? runs.find((r) => r.id === requested) : runs[0];
      if (!run) {
        if (requested) return send(404, "text/plain", "No matching run");
        return send(
          200,
          "text/html",
          '<meta http-equiv="refresh" content="2"><title>Papple</title><p>Waiting for the first component. Start a comparison with npm run review.</p>',
        );
      }
      return send(
        200,
        "text/html",
        renderReport(join(folder, run.id), {
          runs,
          run,
          follow: !requested,
          port,
          base,
        }),
      );
    } catch (err) {
      console.error(err.message);
      send(
        503,
        "text/plain",
        "Report unavailable. Reload after the comparison finishes.",
      );
    }
  };
}
