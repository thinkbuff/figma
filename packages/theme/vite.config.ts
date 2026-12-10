import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vite-plus';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '~': path.resolve(__dirname, 'src'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
  pack: {
    entry: ['src/index.ts', 'src/colors/index.ts'],
    format: ['esm'],
    dts: true,
    unbundle: true,
    target: 'esnext',
    copy: [{ from: 'src/css/*.css', to: 'dist/css' }],
  },
});
