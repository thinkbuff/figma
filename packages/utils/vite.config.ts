import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vite-plus';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const entries = Object.fromEntries(
  fs
    .globSync('src/**/*.ts', { cwd: __dirname })
    .map((file) => [
      path.relative('src', file.slice(0, file.length - path.extname(file).length)),
      path.resolve(__dirname, file),
    ]),
);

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
    entry: entries,
    format: ['esm'],
    dts: true,
    unbundle: true,
    target: 'esnext',
  },
});
