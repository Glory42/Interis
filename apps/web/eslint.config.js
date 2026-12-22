import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import interis, { createRecommendedRules } from '../../tools/eslint-plugin-interis/index.js'

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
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
      ...createRecommendedRules({
        maxLines: 330,
        moduleMockAllowFiles: [
          'tests/unit/features/data-transfer/useImportStream.test.tsx',
          'tests/unit/features/media/log-editor.test.tsx',
          'tests/unit/features/media/media-cache-wiring.test.tsx',
          'tests/unit/features/push/push-settings.test.tsx',
        ],
      }),
    },
  },
  {
    // apiRequest() owns cookie handling, timeouts and error parsing. Raw fetch
    // is limited to the streaming/upload/blob paths that need a different
    // response shape; add a file here only for that reason.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'interis/no-raw-fetch': [
        'error',
        {
          allowFiles: [
            'src/lib/api-client.ts',
            'src/features/data-transfer/api.ts',
            'src/features/uploads/api.ts',
            'src/features/year-review/story/story-share.ts',
          ],
        },
      ],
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
