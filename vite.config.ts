import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: {
    host: "localhost",
    port: Number(
      process.env.DOCS_PORT || loadEnv(mode, ".", "DOCS_").DOCS_PORT || 4820,
    ),
    strictPort: true,
  },
  resolve: { alias: { "react-native": "react-native-web" } },
}));
