import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // A failed Stryker run leaves its sandbox, a full copy of the package with its tests.
    exclude: [...configDefaults.exclude, '**/.stryker-tmp/**'],
    // Far from UTC, so code that silently uses the process's timezone fails here as it
    // would for a Visitor, not only on CI, which runs in UTC.
    env: { TZ: 'Pacific/Kiritimati' },
  },
})
