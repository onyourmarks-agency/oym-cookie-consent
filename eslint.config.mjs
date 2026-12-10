import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/', 'src/js/**/*.d.ts', 'src/js/**/*.js'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...svelte.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2015,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      // Same as the ESLint 8 default this project was written against.
      '@typescript-eslint/no-unused-vars': ['error', { caughtErrors: 'none' }],
      // Adding keys changes how the published bundle updates its lists; the lists here are static.
      'svelte/require-each-key': 'off',
    },
  },
  {
    files: ['**/*.svelte'],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
      },
    },
  },
);
