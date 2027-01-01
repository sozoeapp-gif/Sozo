import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import ts from "typescript-eslint";

export default defineConfig(
  {
    ignores: [
      "**/.expo/**",
      "apps/*/android/**",
      "apps/*/ios/**",
      "apps/admin/public/pdfjs/**",
      "**/dist/**",
      "**/coverage/**",
      "**/expo-env.d.ts",
    ],
  },
  {
    files: ["**/*.{js,cjs,mjs,ts,tsx}"],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [ts.configs.recommended],
    rules: {
      "@typescript-eslint/no-require-imports": [
        "error",
        { allow: ["\\.png$"] },
      ],
    },
  },
  {
    files: ["tests/screens.test.cjs"],
    languageOptions: {
      globals: { document: "readonly", innerWidth: "readonly" },
    },
  },
);
