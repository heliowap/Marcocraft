import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { WebSocket, type WebSocketServer } from 'ws';
import { serveGame } from '../packages/server/src/web.js';

const ORIGIN = 'https://jogo.exemplo';
let stop = () => {};
let dir: string, wss: WebSocketServer, address: string;

beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), 'marcocraft-web-'));
  mkdirSync(join(dir, 'assets'));
  writeFileSync(join(dir, 'index.html'), '<title>jogo</title>');
  writeFileSync(join(dir, 'assets', 'index.js'), 'jogo()');
  writeFileSync(join(dir, 'assets', 'segredo.map'), 'não sai');
  const { wss: game, http } = serveGame(0, ORIGIN, 2, 1024, pathToFileURL(dir + '/'));
  wss = game;
  if (!http.listening) await new Promise(done => http.once('listening', done));
  address = `127.0.0.1:${(http.address() as AddressInfo).port}`;
  stop = () => { wss.clients.forEach(ws => ws.terminate()); http.close(); };
});
afterEach(() => { stop(); rmSync(dir, { recursive: true, force: true }); });

const connects = (origin: string) => new Promise<boolean>(done => {
  const ws = new WebSocket(`ws://${address}/`, { origin });
  ws.on('open', () => done(true));
  ws.on('error', () => done(false));
});

it('serve só a página e os arquivos do jogo', async () => {
  const page = await fetch(`http://${address}/`);
  expect(await page.text()).toContain('jogo');
  expect(page.headers.get('content-security-policy')).toContain("default-src 'self'");
  expect((await fetch(`http://${address}/assets/index.js`)).headers.get('cache-control')).toContain('immutable');
  for (const path of ['/assets/segredo.map', '/assets/../index.js', '/server.config.json']) {
    expect((await fetch(`http://${address}${path}`)).status, path).toBe(404);
  }
});

it('só aceita jogadores vindos do próprio endereço', async () => {
  expect(await connects(ORIGIN)).toBe(true);
  expect(await connects('https://outro.exemplo')).toBe(false);
});
