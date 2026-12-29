// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { fileURLToPath } from "node:url";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// "npm run build:demo": a static site with invented data that never talks to Supabase.
const isDemo = process.env.VITE_DEMO === "1";
const demoClient = fileURLToPath(new URL("./src/demo/client.ts", import.meta.url));

export default defineConfig({
  ...(isDemo && {
    nitro: false as const,
    vite: {
      preview: { host: "127.0.0.1" }, // the prerender step starts a preview server
      resolve: {
        alias: [{ find: /^(@\/integrations\/supabase|\.)\/client$/, replacement: demoClient }],
      },
    },
  }),
  tanstackStart: {
    ...(isDemo && { spa: { enabled: true, prerender: { outputPath: "/index" } } }),
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
