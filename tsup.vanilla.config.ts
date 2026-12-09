import { defineConfig, type Options } from "tsup"

// The theme layer for pages with no bundler: classic scripts, no React, no module syntax.
// Kept out of tsup.config.ts because that one runs with `clean: true`, which would delete
// these; this one runs after it and only adds.
const shared: Options = {
  format: ["iife"],
  minify: true,
  clean: false,
  dts: false,
  sourcemap: false,
  outDir: "dist",
  outExtension: () => ({ js: ".js" }),
}

// Two builds: each classic script gets its own global, so loading both on one page doesn't
// overwrite BsTheme.
export default defineConfig([
  {
    ...shared,
    entry: {
      "theme-preboot": "lib/theme/preboot.ts",
      "theme-vanilla": "lib/theme/vanilla.ts",
    },
    globalName: "BsTheme",
  },
  {
    ...shared,
    entry: { "app-mark-favicon": "lib/app-mark-favicon.ts" },
    globalName: "BsAppMark",
  },
])
