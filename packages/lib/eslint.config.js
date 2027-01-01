import js from '@eslint/js'
import functional from 'eslint-plugin-functional'
import prettierRecommended from 'eslint-plugin-prettier/recommended'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import ts from 'typescript-eslint'

export default [
  {
    ignores: [
      '**/dist',
      '**/*.d.ts',
      '**/*.config.{js,ts}',
      '**/*.config-*.{js,ts}',
      '**/schema.config-*.{js,ts}',
      '**/*-schema.config-*.{js,ts}',
      'scripts',
    ],
  },
  { files: ['src/**/*.{ts,tsx}'] },
  {
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
    ignores: [
      'tests/**/*.*',
      'src/**/*.test.*',
      'src/**/*-fixtures.ts',
      'src/**/schema.ts',
      'src/**/*-schema.ts',
    ],
    languageOptions: {
      parserOptions: {
        ecmaVersion: 2022,
        project: ['tsconfig.app.json'],
        sourceType: 'module',
      },
    },
  },
  {
    ...functional.configs.recommended,
    ignores: [
      'packages/app/src/**/*',
      '**/*.test.{js,ts}',
      '**/*-fixtures.{js,ts}',
      '**/*-react.{js,ts}',
      '**/*-xstate.{js,ts}',
      '**/schema.{js,ts}',
      '**/*-schema.{js,ts}',
    ],
  },
  {
    ...functional.configs.strict,
    ignores: ['**/*'],
  },
  prettierRecommended,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
    },
  },
]
