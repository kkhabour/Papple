// Only identical contrast findings for the same rendered control can be
// shared. CSS selectors differ between implementations and can be unstable.
function contrastKey(finding) {
  if (finding?.rule !== "color-contrast") return null;
  const {
    impact,
    target,
    ratio,
    required,
    foreground,
    background,
    fontSize,
    fontWeight,
  } = finding;
  if (
    !target ||
    ![
      impact,
      target.role,
      target.text,
      required,
      foreground,
      background,
      fontSize,
      fontWeight,
    ].every((s) => typeof s === "string" && s.trim()) ||
    !Number.isFinite(ratio) ||
    ratio <= 0 ||
    !Array.isArray(target.box) ||
    target.box.length !== 4 ||
    !target.box.every(Number.isFinite) ||
    target.box[2] <= 0 ||
    target.box[3] <= 0
  )
    return null;
  return JSON.stringify([
    impact,
    target.role,
    target.text,
    target.box,
    ratio,
    required,
    foreground,
    background,
    fontSize,
    fontWeight,
  ]);
}

export function compareAudits(reference, candidate) {
  if (!Array.isArray(reference) || !Array.isArray(candidate))
    return { complete: false, shared: [], added: [], referenceOnly: [] };
  const remaining = reference.slice(),
    shared = [],
    added = [];
  for (const finding of candidate) {
    const key = contrastKey(finding);
    const i = key ? remaining.findIndex((r) => contrastKey(r) === key) : -1;
    if (i === -1) added.push(finding);
    else {
      shared.push(finding);
      remaining.splice(i, 1);
    }
  }
  return { complete: true, shared, added, referenceOnly: remaining };
}
