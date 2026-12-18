import { build } from "esbuild";
import {
  readdirSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
} from "node:fs";
const root = "packages/ui/";
for (let file of readdirSync(root + "lib")) {
  const path = root + "lib/" + file;
  const code = readFileSync(path, "utf8").replace(
    /from (['"])(\.\/\w+)\1/g,
    "from $1$2.js$1",
  );
  writeFileSync(path, (file.endsWith(".js") ? '"use client";\n' : "") + code);
}
await build({
  stdin: {
    contents: '@import "./src/styles.css";@import "./src/modules.css";',
    loader: "css",
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  outfile: root + "styles.css",
});
copyFileSync("LICENSE", root + "LICENSE");
copyFileSync("packages/USAGE.md", root + "README.md");
