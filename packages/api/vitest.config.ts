import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globalSetup: ['./src/test-helpers/global-setup.ts'],
    // Every test file shares one database, so files must not run concurrently.
    fileParallelism: false,
  },
})
