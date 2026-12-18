import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderReport } from "./render.mjs";
const directory = process.argv[2];
if (!directory)
  throw Error("Usage: node review/report.mjs <evidence-directory>");
const output = join(directory, "index.html");
writeFileSync(output, renderReport(directory));
console.log(output);
