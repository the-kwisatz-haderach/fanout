import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Far from UTC, so code that silently uses the process's timezone fails here as it
    // would for a Visitor, not only on CI, which runs in UTC.
    env: { TZ: 'Pacific/Kiritimati' },
  },
})
