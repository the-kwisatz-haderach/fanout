import base from '@fanout/oxlint-config/base'
import { defineConfig } from 'oxlint'

/** Next's reserved file names, which keep the casing Next requires. */
const NEXT_RESERVED_FILES = [
  'page', 'layout', 'template', 'loading', 'error', 'global-error', 'not-found',
  'forbidden', 'unauthorized', 'default', 'route', 'middleware', 'proxy',
  'instrumentation', 'instrumentation-client', 'mdx-components', 'sitemap', 'robots',
  'manifest', 'icon', 'apple-icon', 'opengraph-image', 'twitter-image', 'next-env',
]
const nextReservedFile = (extensions: string) =>
  `^(${NEXT_RESERVED_FILES.join('|')})\\.(${extensions})$`

// The rules eslint-config-next turned on, minus these, with no native oxlint rule:
// `@next/next/no-location-assign-relative-destination`, `react-hooks/config`,
// `react-hooks/gating` and `react/no-deprecated` are niche and not in oxlint's built-in plugins.
// `react/jsx-uses-react` and `react/jsx-uses-vars` only work with `no-unused-vars`, which is off
// because tsc owns unused code.
export default defineConfig({
  extends: [base],
  plugins: ['eslint', 'typescript', 'react', 'nextjs', 'jsx-a11y', 'import'],
  ignorePatterns: ['.next/**', 'out/**', 'build/**', 'next-env.d.ts'],
  rules: {
    'typescript/consistent-type-imports': 'error',
    'react/display-name': 'error',
    'react/jsx-key': 'error',
    'react/jsx-no-comment-textnodes': 'error',
    'react/jsx-no-duplicate-props': 'error',
    'react/jsx-no-undef': 'error',
    'react/no-children-prop': 'error',
    'react/no-danger-with-children': 'error',
    'react/no-direct-mutation-state': 'error',
    'react/no-find-dom-node': 'error',
    'react/no-is-mounted': 'error',
    'react/no-render-return-value': 'error',
    'react/no-string-refs': 'error',
    'react/no-unescaped-entities': 'error',
    'react/require-render-return': 'error', // Nursery in oxlint.
    'react/rules-of-hooks': 'error',
    'react/exhaustive-deps': 'warn',
    'react/static-components': 'error',
    'react/use-memo': 'error',
    'react/preserve-manual-memoization': 'error',
    'react/incompatible-library': 'warn',
    'react/immutability': 'error',
    'react/globals': 'error',
    'react/refs': 'error',
    'react/set-state-in-effect': 'error',
    'react/error-boundaries': 'error',
    'react/purity': 'error',
    'react/set-state-in-render': 'error',
    'react/unsupported-syntax': 'warn',
    'nextjs/google-font-display': 'warn',
    'nextjs/google-font-preconnect': 'warn',
    'nextjs/next-script-for-ga': 'warn',
    'nextjs/no-async-client-component': 'warn',
    'nextjs/no-before-interactive-script-outside-document': 'warn',
    'nextjs/no-css-tags': 'warn',
    'nextjs/no-head-element': 'warn',
    'nextjs/no-html-link-for-pages': 'error',
    'nextjs/no-img-element': 'warn',
    'nextjs/no-page-custom-font': 'warn',
    'nextjs/no-styled-jsx-in-document': 'warn',
    'nextjs/no-sync-scripts': 'error',
    'nextjs/no-title-in-document-head': 'warn',
    'nextjs/no-typos': 'warn',
    'nextjs/no-unwanted-polyfillio': 'warn',
    'nextjs/inline-script-id': 'error',
    'nextjs/no-assign-module-variable': 'error',
    'nextjs/no-document-import-in-page': 'error',
    'nextjs/no-duplicate-head': 'error',
    'nextjs/no-head-import-in-document': 'error',
    'nextjs/no-script-component-in-head': 'error',
    'import/no-anonymous-default-export': 'warn',
    'jsx-a11y/alt-text': ['warn', { elements: ['img'], img: ['Image'] }],
    'jsx-a11y/aria-props': 'warn',
    'jsx-a11y/aria-proptypes': 'warn',
    'jsx-a11y/aria-unsupported-elements': 'warn',
    'jsx-a11y/role-has-required-aria-props': 'warn',
    'jsx-a11y/role-supports-aria-props': 'warn',
  },
  overrides: [
    {
      // A component's file is named after it. Next's reserved files keep the names Next requires.
      files: ['**/*.tsx'],
      plugins: ['unicorn'],
      rules: {
        'unicorn/filename-case': [
          'error',
          { case: 'pascalCase', ignore: [nextReservedFile('tsx')] },
        ],
      },
    },
    {
      files: ['**/*.ts', '**/*.js', '**/*.mjs', '**/*.cjs'],
      plugins: ['unicorn'],
      rules: {
        'unicorn/filename-case': [
          'error',
          { case: 'camelCase', ignore: [nextReservedFile('ts|js|mjs|cjs')] },
        ],
      },
    },
    {
      files: ['**/*'],
      // Sample data is for the stub api in browser tests; the app gets everything from the api.
      excludeFiles: ['e2e/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            paths: [
              {
                name: '@fanout/shared/sample-catalog',
                message:
                  'Only browser tests use the sample catalog; fetch from the api instead.',
              },
            ],
          },
        ],
      },
    },
  ],
})
