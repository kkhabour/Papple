import { execFileSync } from "node:child_process";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { names } from "./contracts.mjs";
import { performanceScore } from "./scores.mjs";

const directory = process.argv[2];
if (!directory || !/^\.tmp\/reviews\/[0-9T.Z-]+\/?$/.test(directory))
  throw Error("Use npm run review:perf -- .tmp/reviews/<run-id>");
const { meta, results } = JSON.parse(
  readFileSync(join(directory, "report.json")),
);
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
function assertBuild() {
  if (
    meta.self ||
    meta.quick ||
    meta.dirty ||
    meta.commit !== git("rev-parse", "HEAD") ||
    git("status", "--porcelain")
  )
    throw Error("Use a complete candidate run from the clean current commit.");
}
assertBuild();
execFileSync("npm", ["run", "consumer"], { stdio: "inherit" });
for (const result of results) {
  if (!names.includes(result.name)) throw Error("No probe for " + result.name);
  assertBuild();
  execFileSync(process.execPath, ["scripts/component-perf.mjs", result.name], {
    stdio: "inherit",
  });
  assertBuild();
  const file = result.name.toLowerCase() + "-perf.json";
  const raw = readFileSync(join(".tmp", file));
  const performance = performanceScore(result, meta, JSON.parse(raw));
  if (!performance)
    throw Error("Incompatible runtime evidence for " + result.name);
  const output = join(directory, file);
  writeFileSync(output + ".tmp", raw);
  renameSync(output + ".tmp", output);
  console.log(result.name, performance);
  if (performance.score < 10) process.exitCode = 1;
}
