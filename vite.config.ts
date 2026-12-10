import { defineConfig } from 'vite-plus';

import { createOxcConfig } from '@thinkbuff/oxc-config';

const { fmt, lint } = createOxcConfig({
  strict: true,
  vitePlus: true,
  react: {
    files: ['packages/react/**/*.{ts,tsx}', 'playground/**/*.{ts,tsx}'],
  },
  testing: {
    files: ['**/*.test.{ts,tsx}', '**/*.vrt.test.{ts,tsx}'],
  },
  workspaceScopes: ['@thinkbuff/**'],
  format: {
    presets: ['jsx-single-attribute', 'jsdoc'],
    sortPackageJson: {
      sortScripts: false,
    },
    ignorePatterns: ['*.md', '**/__screenshots__/**', '**/storybook-static/**', 'packages/theme/src/css/**'],
  },
  lint: {
    ignorePatterns: ['**/storybook-static/**', '**/__screenshots__/**'],
    overrides: [
      {
        files: ['packages/react/tests/**/*.test.{ts,tsx}', 'packages/react/tests/**/*.vrt.test.{ts,tsx}'],
        plugins: ['vitest'],
        rules: {
          // vrt describe/it titles are story ids and theme names — dynamic by design
          'vitest/valid-title': 'off',
        },
      },
    ],
  },
});

export default defineConfig({
  staged: {
    '*': 'vp check --fix --deny-warnings',
  },
  fmt,
  lint,
});
