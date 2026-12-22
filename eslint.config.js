import js from "@eslint/js";
import globals from "globals";
import ts from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import prettierConfig from "eslint-config-prettier";

// Guard against ESM double-instantiate (ESLint 9.39+): named imports (`default`)
// may resolve to undefined on the second module load. Fallback to `.default`
// when the top-level binding is missing.
const jsMod = js?.default && typeof js.default === "object" ? js.default : js;
const tsPluginMod =
  tsPlugin?.default && typeof tsPlugin.default === "object"
    ? tsPlugin.default
    : tsPlugin;
const tsParserMod =
  ts?.default && typeof ts.default === "object" ? ts.default : ts;
const jsRecommended = jsMod?.configs?.recommended;
const tsRecommended = tsPluginMod?.configs?.recommended;

/** @type {import("eslint").Linter.Config[]} */
export default [
  jsRecommended,
  // TypeScript files.
  {
    files: ["**/*.ts"],
    languageOptions: {
      parser: tsParserMod,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
      },
      globals: {
        ...globals.browser,
        ...globals.dom,
      },
    },
    plugins: {
      "@typescript-eslint": tsPluginMod,
    },
    rules: {
      ...tsRecommended?.rules,
      // TS typechecks globals; the base `no-undef` would double-report / misfire.
      "no-undef": "off",
      // Prefer `import type` for type-only imports.
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      // Keep small, single-purpose modules.
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-indexed-object-access": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      // Allow console usage (main.ts logs a build-scaffold message); keep at warn.
      "no-console": "off",
      // One default export per module; named exports for utils/types.
      "import/prefer-default-export": "off",
    },
  },
  // JavaScript files (e.g. compiled src/main.js) — browser + DOM globals.
  {
    files: ["**/*.js"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.dom,
      },
    },
  },
  {
    // eslint-config-prettier must be last so its formatting rules win.
    rules: prettierConfig?.rules ?? prettierConfig,
  },
];
