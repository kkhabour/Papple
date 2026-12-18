import fs from "node:fs";
import { dirname, resolve } from "node:path";
import { scores } from "./scores.mjs";
import { PNG } from "pngjs";
import { comparePixels } from "./diff.mjs";
import { execFileSync } from "node:child_process";
import { assess, selectNames, checks } from "./approval.mjs";

const args = process.argv.slice(2);
const matchOnly = args[0] === "--match-only";
if (matchOnly) args.shift();
const [name, candidateFile, calibrationFile, approvalFile] = args;
try {
  if (!name || !candidateFile || !calibrationFile || !approvalFile)
    throw Error(
      "Usage: npm run review:gate -- <component|--all> <candidate/report.json> <calibration/report.json> <approvals.json>",
    );
  const git = (...args) =>
    execFileSync("git", args, { encoding: "utf8" }).trim();
  if (git("status", "--porcelain")) throw Error("Review a clean working tree");
  const head = git("rev-parse", "HEAD");
  const candidate = fs.readFileSync(candidateFile),
    calibration = fs.readFileSync(calibrationFile);
  const approvals = JSON.parse(fs.readFileSync(approvalFile));
  for (const component of selectNames(name)) {
    const matches = approvals.filter((a) => a.component === component);
    if (matches.length !== 1)
      throw Error("Need exactly one reviewer record for " + component);
    const issues = assess({
      name: component,
      head,
      candidate,
      calibration,
      approval: matches[0],
      matchOnly,
    });
    if (issues.length) throw Error(component + " · " + issues.join(" · "));
    const report = JSON.parse(candidate);
    const item = report.results.find((r) => r.name === component);
    const measured = scores(item, report.meta, dirname(candidateFile));
    if (measured.performance?.score !== 10)
      throw Error(component + " needs a passing runtime and size measurement");
    if (measured.animation && measured.animation.score !== 10)
      throw Error(component + " has motion differences");
    for (const key of checks) {
      const path = resolve(dirname(approvalFile), matches[0].evidence[key]);
      const info = fs.statSync(path);
      if (!info.isFile() || !info.size)
        throw Error("Empty or invalid " + key + " evidence");
    }
    for (const [file, raw] of [
      [candidateFile, candidate],
      [calibrationFile, calibration],
    ]) {
      const result = JSON.parse(raw).results.find(
        (item) => item.name === component,
      );
      for (const row of result.rows) {
        const image = (side) =>
          PNG.sync.read(
            fs.readFileSync(
              resolve(
                dirname(file),
                component,
                row.key.replaceAll("/", "-") + "-" + side + ".png",
              ),
            ),
          );
        const { changed, total } = comparePixels(
          image("reference"),
          image("candidate"),
        );
        if (changed !== 0 || total !== row.total)
          throw Error("Capture mismatch " + row.key);
      }
    }
    console.log(
      matchOnly
        ? "HeroUI match verified · no release approval"
        : "Reviewer record and measurements verified",
      component,
      head,
    );
  }
} catch (error) {
  console.error("BLOCKED · " + error.message);
  process.exitCode = 1;
}
