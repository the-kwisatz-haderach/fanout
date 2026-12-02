import node from '@fanout/oxlint-config/node'
import { defineConfig } from 'oxlint'

export default defineConfig({
  extends: [node],
  ignorePatterns: ['dist/**'],
})
