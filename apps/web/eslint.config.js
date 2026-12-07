import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import interis from '../../tools/eslint-plugin-interis/index.js'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    plugins: { interis },
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      'interis/no-any-assertion': 'error',
      'interis/no-chained-type-assertions': 'error',
      'interis/no-conditional-empty-object-spread': 'error',
      'interis/no-focused-tests': 'error',
      'interis/no-module-mocking': [
        'error',
        {
          // Deliberate service seams in unit tests. New module mocks need a
          // reason, not just a copy-paste of the nearest test.
          allowFiles: [
            'tests/unit/features/data-transfer/useImportStream.test.tsx',
            'tests/unit/features/media/log-editor.test.tsx',
            'tests/unit/features/media/media-cache-wiring.test.tsx',
            'tests/unit/features/push/push-settings.test.tsx',
          ],
        },
      ],
      'interis/no-refetch-interval': 'error',
      'interis/no-skipped-tests': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      'max-lines': ['error', { max: 330, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['src/features/**/api.ts', 'src/features/**/api/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            '@/routes/**',
            '@/features/*/components/**',
            '@/features/*/pages/**',
          ],
        },
      ],
    },
  },
  {
    // Match both `tests/...` (cwd = app) and `apps/web/tests/...` (lint-staged
    // from the repo root).
    files: ['**/tests/**/*.{ts,tsx}'],
    rules: {
      // Test doubles intentionally build only the fields the code under test
      // reads, then assert the fixture to the full response type. Tests also
      // use `!` for fixture indexing; production code has no such excuse.
      'interis/no-chained-type-assertions': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  {
    files: ['src/routeTree.gen.ts'],
    rules: {
      'max-lines': 'off',
    },
  },
])
