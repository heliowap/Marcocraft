import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { expect, test } from '@playwright/test';
import { GAME_SERVER } from './helpers.js';
import { build, preview, type InlineConfig, type PreviewServer } from 'vite';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 }, ignoreHTTPSErrors: true });

const run = promisify(execFile);
const clientRoot = fileURLToPath(new URL('../../packages/client/', import.meta.url));

test('entra por toque no build HTTPS usando WebSocket na mesma origem', async ({ page }) => {
  const temp = await mkdtemp(join(tmpdir(), 'marcocraft-https-'));
  let server: PreviewServer | undefined;
  try {
    const key = join(temp, 'tls-key.pem');
    const cert = join(temp, 'tls-cert.pem');
    await run('openssl', [
      'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1',
      '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost,IP:127.0.0.1',
      '-keyout', key, '-out', cert,
    ]);

    const config: InlineConfig = {
      root: clientRoot,
      build: { outDir: join(temp, 'dist') },
      logLevel: 'error',
    };
    await build(config);
    server = await preview({
      ...config,
      preview: {
        host: '127.0.0.1',
        port: 0,
        https: { key: await readFile(key), cert: await readFile(cert) },
        proxy: { '/': { target: `ws://${GAME_SERVER}`, ws: true, bypass: req => req.url } },
      },
    });
    const address = server.httpServer.address();
    if (!address || typeof address === 'string') throw new Error('O preview HTTPS não abriu uma porta TCP');
    const host = `127.0.0.1:${address.port}`;
    const response = await page.goto(`https://${host}/`);
    expect(response?.ok()).toBe(true);

    await page.getByRole('button', { name: 'Multijogador...' }).tap();
    await page.getByLabel('Nome do jogador').fill('E2ETester');
    await expect(page.getByLabel('Servidor (host:porta)')).toHaveValue(host);
    const [socket] = await Promise.all([
      page.waitForEvent('websocket', { timeout: 10_000 }),
      page.getByRole('button', { name: 'Entrar no servidor' }).tap(),
    ]);
    expect(socket.url()).toBe(`wss://${host}/`);
    await expect(page.locator('#touch-stick')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('#menuroot > *')).toHaveCount(0);
  } finally {
    try {
      await page.close();
    } finally {
      try {
        await server?.close();
      } finally {
        await rm(temp, { recursive: true, force: true });
      }
    }
  }
});
