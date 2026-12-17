import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    // Local only: the dev server must not be reachable from the network.
    host: "localhost",
    port: 8080,
    // In development, forward API calls to the Node server (npm --prefix server start).
    proxy: { "/api": "http://localhost:3000" },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
