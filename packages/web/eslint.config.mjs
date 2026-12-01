import base from "@fanout/eslint-config/base";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Last, so the shared strict rules win over eslint-config-next's looser defaults.
  ...base,
  {
    // Sample data is for the stub api in browser tests; the app gets everything from the api.
    ignores: ["e2e/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@fanout/shared/sample-catalog",
              message: "Only browser tests use the sample catalog; fetch from the api instead.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
