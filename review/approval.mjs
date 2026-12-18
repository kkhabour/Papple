import { compareMotion } from "./motion.mjs";
import { compareAudits } from "./accessibility.mjs";
import { createHash } from "node:crypto";
import { contracts, inventory, matrix } from "./contracts.mjs";
import {
  colorIssues,
  verdict,
  repeatMinimum,
  required,
  threshold,
} from "./diff.mjs";
import { partsFor } from "./session.mjs";

export const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const dimensions = [
  "layout",
  "typeAndColor",
  "motion",
  "behavior",
  "docs",
];
export const checks = [
  "api",
  "behavior",
  "accessibility",
  "docs",
  "motion",
  "performance",
];
// The orchestrator verifies authorship separately. A local JSON file is a
// record of the review, not authentication of the human or agent behind it.
export function assess({
  name,
  head,
  candidate,
  calibration,
  approval,
  matchOnly = false,
}) {
  const problems = [];
  if (!Object.hasOwn(contracts, name))
    return ["No comparison contract for " + name];
  const expected = matrix(name).flatMap((spec) =>
    spec.states.flatMap((state) =>
      partsFor(name, state).map((part) => [spec.id, state, part].join("/")),
    ),
  );
  const meta = [];
  for (const [role, bytes] of Object.entries({ candidate, calibration })) {
    const report = JSON.parse(bytes);
    const m = report.meta;
    meta.push(m);
    if (
      m.self !== (role === "calibration") ||
      m.dirty !== false ||
      m.quick !== false ||
      m.commit !== head ||
      m.required !== required ||
      m.repeatMinimum !== repeatMinimum ||
      m.threshold !== threshold
    )
      problems.push(
        role +
          " must be a full clean run on this commit with the current thresholds",
      );
    const rows = report.results.filter((r) => r.name === name);
    if (rows.length !== 1) problems.push(role + " missing or duplicated");
    else {
      const item = rows[0];
      const status = verdict(item, expected, m);
      const actions = new Set(
        expected.map((key) => key.substring(0, key.lastIndexOf("/"))),
      );
      if (
        !Array.isArray(item.actions) ||
        item.actions.length !== actions.size ||
        item.actions.some(
          (a) =>
            !actions.delete(a.action) ||
            a.viewportMatch !== true ||
            a.issues?.length !== 0 ||
            (!m.self &&
              /-motion\/(rest|activated)$/.test(a.action) &&
              (!Array.isArray(a.ref?.accessibility) ||
                !Array.isArray(a.test?.accessibility) ||
                (matchOnly
                  ? compareAudits(a.ref.accessibility, a.test.accessibility)
                      .added.length !== 0
                  : a.test.accessibility.length !== 0))) ||
            [a.ref, a.test].some((side) =>
              partsFor(name, a.action.split("/")[1]).some((part) => {
                const b = side?.boxes?.[part];
                return (
                  !b ||
                  ![b.x, b.y, b.width, b.height].every(Number.isFinite) ||
                  b.width <= 0 ||
                  b.height <= 0
                );
              }),
            ) ||
            partsFor(name, a.action.split("/")[1]).some(
              (part) =>
                colorIssues(a.ref.boxes[part], a.test.boxes[part], part)
                  .length > 0,
            ) ||
            !Array.isArray(a.ref.motion) ||
            !Array.isArray(a.test.motion) ||
            (matchOnly &&
              compareMotion(a.ref.motion, a.test.motion).length > 0) ||
            (!matchOnly &&
              !m.self &&
              a.action.includes("-reduced/") &&
              compareMotion([], a.test.motion, true).length > 0),
        )
      )
        problems.push(role + " has incomplete or failed actions");
      if (status.state !== (m.self ? "CALIBRATED" : "READY FOR REVIEW"))
        problems.push(role + " " + status.state);
      if (
        item.rows.some(
          (row) =>
            !Number.isSafeInteger(row.changed) ||
            !Number.isSafeInteger(row.total) ||
            row.total < 1 ||
            row.changed < 0 ||
            row.changed > row.total ||
            row.score !== 10 * (1 - row.changed / row.total),
        )
      )
        problems.push(role + " has invalid pixel counts");
      if (
        !m.self &&
        (!Number.isSafeInteger(item.bytes) ||
          item.bytes < 1 ||
          item.bytes > contracts[name].budget)
      )
        problems.push("Missing or excessive bundle cost");
    }
    if (approval[role] !== hash(bytes))
      problems.push(role + " digest mismatch");
  }
  for (const k of ["browser", "platform", "arch", "hero"])
    if (!meta[0][k] || meta[0][k] !== meta[1][k])
      problems.push(k + " mismatch");
  const identity = (s) => (typeof s === "string" ? s.trim().toLowerCase() : "");
  if (
    approval.commit !== head ||
    approval.component !== name ||
    approval.decision !== (matchOnly ? "match" : "approve")
  )
    problems.push("Missing approval for this component and commit");
  if (
    !identity(approval.implementer) ||
    !identity(approval.reviewer) ||
    identity(approval.reviewer) === identity(approval.implementer)
  )
    problems.push("Require independent reviewer");
  for (const check of checks)
    if (!identity(approval.evidence?.[check]))
      problems.push("Missing evidence for " + check);
  if (
    dimensions.some(
      (key) =>
        !Number.isFinite(approval.scores?.[key]) ||
        approval.scores[key] < required ||
        approval.scores[key] > 10,
    ) ||
    approval.reviewerScore !==
      Math.min(...dimensions.map((key) => approval.scores?.[key])) ||
    !Number.isFinite(approval.reviewerScore) ||
    approval.reviewerScore < required ||
    approval.reviewerScore > 10
  )
    problems.push("Reviewer score below threshold or missing");
  if (
    !Number.isSafeInteger(approval.samples) ||
    approval.samples < 20 ||
    !Number.isFinite(approval.responseP95ms) ||
    approval.responseP95ms <= 0 ||
    approval.responseP95ms > 100
  )
    problems.push(
      "Require at least 20 measured interactions and p95 at most 100 ms",
    );
  return problems;
}
export function selectNames(name) {
  return name === "--all" ? inventory().map((c) => c.name) : [name];
}
