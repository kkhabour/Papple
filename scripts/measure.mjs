import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const info = JSON.parse(readFileSync("docs/manifest.json"));
const costs = {};
for (const [name, entry] of Object.entries(info)) {
  if (entry.module === "native") continue;
  const result = await build({
    stdin: {
      contents:
        "export { " +
        name +
        ' } from "./packages/ui/lib/' +
        entry.module +
        '.js"',
      resolveDir: process.cwd(),
    },
    bundle: true,
    format: "esm",
    platform: "browser",
    minify: true,
    write: false,
    external: ["react", "react-dom"],
    define: { "process.env.NODE_ENV": '"production"' },
  });
  costs[name] = gzipSync(result.outputFiles[0].contents).length;
}
const css = gzipSync(readFileSync("packages/ui/styles.css")).length;
console.log({
  entries: Object.keys(costs).length,
  css,
  Button: costs.Button,
  Drawer: costs.Drawer,
  ReviewTable: costs.ReviewTable,
});
writeFileSync(
  "docs/sizes.json",
  JSON.stringify({ ...costs, styles: css }, null, 2) + "\n",
);
