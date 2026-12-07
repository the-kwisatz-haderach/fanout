import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    // Only plain TypeScript modules; the Playwright specs in e2e/ are *.spec.ts.
    include: ["**/*.test.ts"],
    // A failed Stryker run leaves its sandbox, a full copy of the package with its tests.
    exclude: [...configDefaults.exclude, "**/.stryker-tmp/**"],
    // Far from UTC, so code that silently uses the process's timezone fails here as it
    // would for a Visitor, not only on CI, which runs in UTC.
    env: { TZ: "Pacific/Kiritimati" },
  },
});
