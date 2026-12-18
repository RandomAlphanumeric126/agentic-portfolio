import { defineConfig, type UserConfigExport } from "vite";

// Minimal Vite configuration for a vanilla-TS single-page build.
// ESM config: package.json "type": "module" → export default defineConfig(...).
// The `test` key is required by the @vitest Vite plugin so Vitest can build on
// this config later (T-009). Vite's own UserConfig type doesn't declare `test`,
// so the config object is narrowed to UserConfigExport to keep tsc --noEmit green
// under strict mode (verbatimModuleSyntax).
export default defineConfig({
  // root defaults to '.' (project root, where index.html lives).
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2020",
  },
  server: {
    host: true,
  },
  // Required by the @vitest Vite plugin so Vitest can build on this config later.
  test: {},
} as UserConfigExport);
