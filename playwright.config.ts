import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e-web',
  timeout: 90_000,
  workers: 1,
  retries: 0,
  globalSetup: './tests/e2e-web/global-setup.ts',
  globalTeardown: './tests/e2e-web/global-teardown.ts',
  use: {
    baseURL: 'http://localhost:3100',
    launchOptions: {
      args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
    },
  },
});
