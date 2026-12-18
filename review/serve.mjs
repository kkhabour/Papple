import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { build, preview } from "vite";
import { rmSync } from "node:fs";
import { resolve } from "node:path";

export async function serve() {
  const root = resolve("review/fixtures");
  const outDir = resolve(".tmp/review-site-" + process.pid);
  const config = {
    root,
    configFile: false,
    publicDir: false,
    logLevel: "error",
  };
  await build({
    ...config,
    plugins: [react(), tailwindcss()],
    build: {
      outDir,
      emptyOutDir: true,
      rolldownOptions: {
        input: ["reference", "candidate"].map((key) =>
          resolve(root, key + ".html"),
        ),
      },
    },
  });
  const server = await preview({
    ...config,
    build: { outDir },
    preview: { host: "127.0.0.1", port: 0 },
  });
  return {
    url: "http://127.0.0.1:" + server.httpServer.address().port,
    close: async () => {
      await server.close();
      rmSync(outDir, { recursive: true, force: true });
    },
  };
}
