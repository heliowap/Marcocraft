import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    exclude: ['tests/e2e-web/**', 'node_modules/**'],
  },
});
