import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored copy-in component libraries (Untitled UI, React Bits) and config.
    "src/components/base/**",
    "src/components/foundations/**",
    "src/components/reactbits/**",
    "postcss.config.mjs",
  ]),
]);

export default eslintConfig;
