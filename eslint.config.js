import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Every folder under src/features is a feature; read it so a new feature is covered automatically.
const FEATURES = readdirSync(join(import.meta.dirname, 'src/features'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const FEATURE_INTERNALS = {
  group: ['@/features/*/*'],
  message: 'Import another feature through its public API (@/features/<name>), not its internal files.',
};
const APP_LAYER = {
  group: ['@/app', '@/app/*'],
  message: 'src/app is the composition root; nothing imports from it.',
};
const ANY_FEATURE = {
  group: ['@/features', '@/features/*', '@/features/*/*'],
  message: 'Shared code (components, hooks, lib) must not depend on a feature.',
};

// Feature boundaries (see README "Structure"). Later blocks override earlier ones for matching files.
const boundaries = [
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [FEATURE_INTERNALS] }] },
  },
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/hooks/**/*.{ts,tsx}', 'src/lib/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [ANY_FEATURE, APP_LAYER] }] },
  },
  ...FEATURES.map((feature) => ({
    files: [`src/features/${feature}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          // A feature may import its own files directly; other features only through their index.ts.
          patterns: [{ ...FEATURE_INTERNALS, group: [...FEATURE_INTERNALS.group, `!@/features/${feature}/*`] }, APP_LAYER],
        },
      ],
    },
  })),
];

export default tseslint.config(
  { ignores: ['dist', 'docs', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // House rules: no `any`, explicit return types on every function.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  ...boundaries,
);
