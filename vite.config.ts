import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { readContent } from "./scripts/content-model.mjs";

const virtualId = "virtual:portfolio-content";
const resolvedVirtualId = "\0" + virtualId;

function portfolioContent(): Plugin {
  return {
    name: "portfolio-content",
    resolveId(id) {
      return id === virtualId ? resolvedVirtualId : undefined;
    },
    load(id) {
      if (id === resolvedVirtualId) {
        return "export default " + JSON.stringify(readContent());
      }
    },
    handleHotUpdate({ file, server }) {
      if (/[\\/]src[\\/]data[\\/][^\\/]+\.json$/.test(file)) {
        const module = server.moduleGraph.getModuleById(resolvedVirtualId);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
        return [];
      }
    },
  };
}

const base = process.env.PORTFOLIO_BASE || "/";

export default defineConfig(({ command }) => ({
  base: base.endsWith("/") ? base : base + "/",
  plugins: [
    react(),
    portfolioContent(),
    {
      name: "development-csp",
      transformIndexHtml(html) {
        if (command === "serve") {
          return html.replace(
            /<meta\s+http-equiv="Content-Security-Policy"[^>]*>/i,
            "",
          );
        }
      },
    },
  ],
  build: { sourcemap: false },
  test: { include: ["tests/unit/**/*.test.{ts,tsx}"], environment: "jsdom" },
}));
