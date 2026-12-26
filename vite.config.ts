import { defineConfig, type Plugin } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import viteSolid from "@solidjs/vite-plugin";
import { lingui } from "@lingui/vite-plugin";
import { resolve } from "path";
import { nitro } from "nitro/vite";

/**
 * TanStack Start replaces this Solid Router module with the client asset manifest, but only
 * recognizes it under `solid-router/dist`. Yarn's pnpm linker stores packages under other names.
 */
function solidRouterAssetManifest(): Plugin {
  return {
    name: "solid-router-asset-manifest",
    enforce: "pre",
    applyToEnvironment: (environment) => environment.name === "ssr",
    resolveId(source, importer) {
      return /\/clientAssetsManifest(\.js)?$/.test(source) && importer?.includes("solid-router")
        ? "/solid-router/dist/source/ssr/clientAssetsManifest.js"
        : undefined;
    },
  };
}

export default defineConfig({
  server: {
    port: 3000,
  },

  plugins: [
    tsConfigPaths({
      projects: ["./tsconfig.json"],
    }),
    solidRouterAssetManifest(),
    tanstackStart(),
    viteSolid({ ssr: true }),
    lingui(),
    nitro(),
  ],

  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },

  // CRITICAL: Fix AsyncLocalStorage error
  optimizeDeps: {
    exclude: ["@tanstack/start-storage-context", "node:async_hooks"],
  },

  ssr: {
    // Bundle @tanstack/start in SSR to maintain context
    noExternal: ["@tanstack/start"],
  },

  build: {
    target: "esnext",
  },
});
