import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
export default defineConfig(({ mode }) => {
  const port = Number(
    process.env.DOCS_PORT || loadEnv(mode, ".", "DOCS_").DOCS_PORT || 4820,
  );
  return {
    plugins: [
      react(),
      {
        name: "papple-local-comparison",
        apply: "serve" as const,
        async configureServer(server) {
          const moduleURL = pathToFileURL(resolve("review/dashboard.mjs"));
          const { createDashboard } = await import(moduleURL.href);
          server.middlewares.use(
            "/comparison",
            createDashboard({ port, base: "/comparison/" }),
          );
        },
      },
    ],
    server: { host: "localhost", port, strictPort: true },
    resolve: { alias: { "react-native": "react-native-web" } },
  };
});
