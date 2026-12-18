// Injected only into the local version. The downloadable report stays offline.
const fromDisk = location.protocol === "file:";
const picker = id("history");
const follow = live.follow;
const labelRun = (r) =>
  new Date(r.updated).toLocaleString() +
  " · " +
  r.components.length +
  " tested · " +
  r.commit +
  (r.dirty ? " + edits" : "") +
  (r.required === 10 ? " · exact" : " · earlier rules");
picker.add(new Option("Follow latest", "", false, follow));
for (const run of live.runs)
  picker.add(
    new Option(labelRun(run), run.id, false, !follow && run.id === live.run.id),
  );
picker.onchange = () => {
  location.href =
    (fromDisk ? "http://localhost:" + live.port + "/" : live.base) +
    (picker.value ? "?run=" + encodeURIComponent(picker.value) : "") +
    location.hash;
};
const updated = new Date(live.run.updated).toLocaleTimeString();
const note = follow
  ? "Live results · Updated " + updated
  : "Saved run · " + updated;
text("live-status", note);
function showChange(result) {
  if(!result.budget){text("change","");text("build",originalBuild);return;}
  const source = live.runs.find((r) => r.id === result.runId) || live.run;
  const older = live.runs.slice(live.runs.indexOf(source) + 1);
  const earlier = older.find((r) =>
    r.components.some((c) => c.name === result.name),
  );
  const prior = earlier?.components.find((c) => c.name === result.name);
  const percent = result.budget ? (100 * result.bytes) / result.budget : 0;
  const pct =
    percent.toLocaleString("en-US", { maximumFractionDigits: 1 }) +
    "% of the JS budget";
  const sign = (n) => (n > 0 ? "+" : "");
  const delta =
    prior && Number.isFinite(prior.score) && Number.isFinite(result.score)
      ? result.score - prior.score
      : null;
  let change = "";
  if (earlier && earlier.required !== live.run.required)
    change = " · Scores use different rules from the previous run";
  else if (delta !== null) {
    const cost = result.bytes - prior.bytes;
    change =
      " · Previous run " +
      new Date(earlier.updated).toLocaleTimeString() +
      " · Visual change " +
      sign(delta) +
      delta.toFixed(3) +
      " · JS change " +
      sign(cost) +
      cost.toLocaleString("en-US") +
      " B";
  }
  if (source.id !== live.run.id)
    change = " · Retained from " + labelRun(source) + change;
  text("change", pct + change);
  if (source.id !== live.run.id)
    text("build", "This component was measured on " + labelRun(source));
  else text("build", originalBuild);
}
const originalBuild = id("build").innerText;
showChange(current);
document.addEventListener("componentchange", () => showChange(current));
if (follow) {
  let checking = false;
  setInterval(async () => {
    if (checking || document.hidden || document.querySelector("dialog[open]"))
      return;
    checking = true;
    try {
      if (fromDisk) {
        const response = await fetch(
          "http://127.0.0.1:" + live.port + "/revision",
          { cache: "no-store" },
        );
        if (!response.ok) throw Error("offline");
        const token = await response.text();
        if (token && token !== live.revision) location.reload();
        else text("live-status", note);
        return;
      }
      const response = await fetch(live.base + "runs", { cache: "no-store" });
      if (!response.ok) throw Error("offline");
      const runs = await response.json();
      const latest = runs[0];
      if (
        latest &&
        (latest.id !== live.run.id || latest.revision !== live.run.revision)
      ) {
        location.reload();
      } else text("live-status", note);
    } catch {
      text(
        "live-status",
        "Disconnected · Showing saved results from " + updated,
      );
    } finally {
      checking = false;
    }
  }, 2000);
}
