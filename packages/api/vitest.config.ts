import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // A failed Stryker run leaves its sandbox, a full copy of the package with its tests.
    exclude: [...configDefaults.exclude, '**/.stryker-tmp/**'],
    globalSetup: ['./src/test-helpers/global-setup.ts'],
    // Every test file shares one database, so files must not run concurrently.
    fileParallelism: false,
  },
})
