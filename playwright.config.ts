import { defineConfig } from '@playwright/test';
import { WEB_URL } from './tests/e2e-web/ports.js';

export default defineConfig({
  testDir: './tests/e2e-web',
  timeout: 90_000,
  // Sem placa de vídeo a página desenha 2 quadros/s, e só lê a rede e o teclado entre eles.
  expect: { timeout: 15_000 },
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
