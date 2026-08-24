import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  // Artefatos de build e do Prisma não são código-fonte.
  globalIgnores(["dist/**", "node_modules/**", "src/generated/**", "coverage/**"]),
  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
    plugins: { js },
    extends: ["js/recommended"],
    // Backend roda em Node: `process`, `Buffer`, `console` e afins existem.
    languageOptions: { globals: globals.node },
  },
  tseslint.configs.recommended,
]);
