import { defineConfig } from 'oxlint'
import base from './base.ts'

// Dropped from eslint-plugin-n, with no native oxlint rule: `hashbang`, `no-deprecated-api`,
// `no-extraneous-import`, `no-extraneous-require`, `no-missing-import`, `no-missing-require`,
// `no-process-exit`, `no-unpublished-import`, `no-unpublished-require`,
// `no-unsupported-features/es-builtins`, `no-unsupported-features/es-syntax`,
// `no-unsupported-features/node-builtins`, `process-exit-as-throw`. tsc catches missing imports
// and pnpm's strict node_modules catches undeclared ones. Node is pinned to >= 24, so there are
// few unsupported features left to catch.
export default defineConfig({
  extends: [base],
  plugins: ['eslint', 'typescript', 'node'],
  rules: {
    'node/no-exports-assign': 'error',
  },
})
