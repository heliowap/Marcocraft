import { defineConfig } from '@playwright/test';
import { WEB_URL } from './tests/e2e-web/ports.js';

export default defineConfig({
  testDir: './tests/e2e-web',
  timeout: 90_000,
  workers: 1,
  retries: 0,
  globalSetup: './tests/e2e-web/global-setup.ts',
  use: {
    baseURL: WEB_URL,
    launchOptions: {
      args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
    },
  },
});
