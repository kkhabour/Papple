import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { assess, selectNames } from "./approval.mjs";

const [name, candidateFile, calibrationFile, approvalFile] =
  process.argv.slice(2);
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
    });
    if (issues.length) throw Error(component + " · " + issues.join(" · "));
    console.log("Reviewer record and measurements verified", component, head);
  }
} catch (error) {
  console.error("BLOCKED · " + error.message);
  process.exitCode = 1;
}
