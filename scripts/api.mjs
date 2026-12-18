import { Project, ts } from "ts-morph";
import { readFileSync, writeFileSync } from "node:fs";
const project = new Project({
  tsConfigFilePath: "tsconfig.json",
  skipAddingFilesFromTsConfig: true,
});
project.addSourceFilesAtPaths("src/**/*.tsx");
const entries = JSON.parse(readFileSync("docs/manifest.json"));
const api = {};
for (const [n, m] of Object.entries(entries)) {
  const source = project.getSourceFileOrThrow(m.module + ".tsx");
  const fn = source.getFunctionOrThrow(n);
  const p = fn.getParameters()[0];
  if (!p) continue;
  const type = p.getType();
  const rows = [];
  for (const prop of type.getProperties()) {
    const k = prop.getName();
    const native = prop
      .getDeclarations()
      .some((d) => d.getSourceFile().isInNodeModules());
    if (
      native &&
      ![
        "disabled",
        "type",
        "name",
        "children",
        "placeholder",
        "value",
        "defaultValue",
        "onClick",
        "onChange",
        "className",
        "href",
        "required",
        "ref",
        "min",
        "max",
        "multiple",
        "autoComplete",
        "readOnly",
      ].includes(k)
    )
      continue;
    const raw = prop
      .getTypeAtLocation(p)
      .getText(p, ts.TypeFormatFlags.NoTruncation)
      .replaceAll("React.", "")
      .replace(/ \| undefined$/, "")
      .replace(/import\("[^"]*"\)\./g, "");
    rows.push({
      key: k,
      optional: prop.isOptional(),
      type: raw.length > 145 ? raw.slice(0, 142) + "…" : raw,
      native,
    });
  }
  api[n] = rows.sort(
    (a, b) =>
      Number(a.native) - Number(b.native) ||
      Number(a.optional) - Number(b.optional),
  );
}
writeFileSync("docs/api.json", JSON.stringify(api, null, 2) + "\n");
console.log("API tables generated for", Object.keys(api).length);
