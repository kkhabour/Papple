import { inventory } from "./contracts.mjs";
const rows = inventory();
const count = (field) => rows.filter((c) => c[field]).length;
console.log(
  rows.length +
    " planned · " +
    count("implemented") +
    " in docs · " +
    count("contract") +
    " comparison fixtures · " +
    (rows.length - count("contract")) +
    " awaiting contracts",
);
console.log("Fixture availability is separate from reviewer approval.");
if (process.argv.includes("--list")) console.table(rows);
if (
  process.argv.includes("--require-all") &&
  rows.some((c) => !c.contract || !c.implemented)
) {
  console.error("BLOCKED · incomplete component coverage");
  process.exitCode = 1;
}
