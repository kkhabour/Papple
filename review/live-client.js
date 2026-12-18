// Injected only into the local version. The downloadable report stays offline.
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
    "/" +
    (picker.value ? "?run=" + encodeURIComponent(picker.value) : "") +
    location.hash;
};
const updated = new Date(live.run.updated).toLocaleTimeString();
const note = follow
  ? "Live results · Updated " + updated
  : "Saved run · " + updated;
text("live-status", note);
const older = live.runs.slice(
  live.runs.findIndex((r) => r.id === live.run.id) + 1,
);
function showChange(result) {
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
      " · Score change " +
      sign(delta) +
      delta.toFixed(3) +
      " · JS change " +
      sign(cost) +
      cost.toLocaleString("en-US") +
      " B";
  }
  text("change", pct + change);
}
showChange(current);
document.addEventListener("componentchange", () => showChange(current));
if (follow) {
  let checking = false;
  setInterval(async () => {
    if (checking || document.hidden || document.querySelector("dialog[open]"))
      return;
    checking = true;
    try {
      const response = await fetch("/runs", { cache: "no-store" });
      if (!response.ok) throw Error("offline");
      const runs = await response.json();
      const latest = runs[0];
      if (
        latest &&
        (latest.id !== live.run.id || latest.updated !== live.run.updated)
      ) {
        if (latest.components.some((c) => c.name === current.name))
          location.reload();
        else
          text(
            "live-status",
            "Latest run · " +
              latest.components.length +
              " finished · Showing the previous run for " +
              current.name,
          );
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
