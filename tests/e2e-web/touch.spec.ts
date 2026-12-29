import { expect, test, type Locator, type Page } from '@playwright/test';
import { WebSocket } from 'ws';
import { PROTOCOL_VERSION } from '../../packages/shared/src/constants.js';
import { C2S, S2C, Writer } from '../../packages/shared/src/protocol.js';
import { KEY_FWD, KEY_JUMP } from '../../packages/client/src/input.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

const server = 'localhost:25566';
const playerName = 'MobileTest';
const walkAndJump = KEY_FWD | KEY_JUMP;

type GameProbe = {
  playing: boolean;
  world: { chunks: Map<number, unknown> };
  input: { locked: boolean };
  player: { body: { x: number; z: number }; yaw: number; pitch: number; hotbarSlot: number; keysDown(): number };
};

type Point = { x: number; y: number };

async function claimBootstrapOperator(): Promise<void> {
  // Em um mundo novo, o servidor atribui OP à primeira conta que se conecta.
  const peer = new WebSocket(`ws://${server}`);
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('O servidor não confirmou a conta de preparação')), 10_000);
      peer.once('open', () => {
        peer.send(new Writer().u8(C2S.HELLO).u8(PROTOCOL_VERSION).str('E2ETester').out());
      });
      peer.once('message', data => {
        clearTimeout(timeout);
        if (Buffer.isBuffer(data) && data[0] === S2C.INIT) resolve();
        else reject(new Error('A conta de preparação não recebeu o pacote INIT'));
      });
      peer.once('error', error => {
        clearTimeout(timeout);
        reject(error);
      });
      peer.once('close', () => {
        clearTimeout(timeout);
        reject(new Error('O servidor encerrou a conexão de preparação'));
      });
    });
  } finally {
    peer.close();
  }
}

async function center(locator: Locator): Promise<Point> {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  if (!box) throw new Error('Controle de toque sem posição na tela');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

function readControls(page: Page) {
  return page.evaluate(() => {
    const { player, input } = (window as Window & { __blocaria: GameProbe }).__blocaria;
    return {
      x: player.body.x, z: player.body.z, keys: player.keysDown(),
      yaw: player.yaw,
      pitch: player.pitch,
      hotbarSlot: player.hotbarSlot,
      pointerLocked: input.locked || document.pointerLockElement !== null,
    };
  });
}

test('joystick, câmera e salto funcionam em três toques sem capturar o ponteiro', async ({ page }) => {
  await claimBootstrapOperator();
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Nome do jogador' }).fill(playerName);
  await page.getByRole('textbox', { name: 'Servidor (host:porta)' }).fill(server);
  await page.getByRole('button', { name: 'Entrar no jogo' }).tap();
  await page.waitForFunction(() => {
    const game = (window as Window & { __blocaria?: GameProbe }).__blocaria;
    return !!game?.playing && game.world.chunks.size > 0;
  }, null, { timeout: 30_000 });

  const rosterEntry = page.locator('#playerlist > div').filter({ hasText: playerName });
  await expect(rosterEntry).toHaveCount(1);
  await expect(rosterEntry).not.toContainText('★');

  const stick = await center(page.locator('#touch-stick'));
  const jump = await center(page.locator('[data-code="Space"]'));
  const canvas = await page.locator('#game').boundingBox();
  if (!canvas) throw new Error('Canvas do jogo sem posição na tela');
  const camera = { x: canvas.x + canvas.width * 0.6, y: canvas.y + canvas.height * 0.4 };
  const initial = await readControls(page);
  expect(initial.pointerLocked).toBe(false);

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 3 });
  try {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ id: 1, ...stick }, { id: 2, ...camera }, { id: 3, ...jump }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [
        { id: 1, x: stick.x, y: stick.y - 40 },
        { id: 2, x: camera.x + 55, y: camera.y + 22 },
        { id: 3, ...jump },
      ],
    });
    await expect.poll(async () => (await readControls(page)).keys & walkAndJump).toBe(walkAndJump);
    await expect.poll(async () => {
      const { yaw, pitch } = await readControls(page);
      return Math.hypot(yaw - initial.yaw, pitch - initial.pitch);
    }).toBeGreaterThan(0.05);
    await expect.poll(async () => {
      const now = await readControls(page);
      return Math.hypot(now.x - initial.x, now.z - initial.z);
    }).toBeGreaterThan(0.1);
    expect((await readControls(page)).pointerLocked).toBe(false);
  } finally {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  await expect.poll(async () => (await readControls(page)).keys & walkAndJump).toBe(0);
  expect((await readControls(page)).pointerLocked).toBe(false);
  const nextSlot = (initial.hotbarSlot + 1) % 9;
  const slot = page.locator('#hotbar .slot').nth(nextSlot);
  await slot.tap();
  await expect.poll(async () => (await readControls(page)).hotbarSlot).toBe(nextSlot);
  await expect(slot).toHaveClass(/\bsel\b/);

  await page.screenshot({ path: test.info().outputPath('landscape.png') });
  await page.locator('[data-code="KeyE"]').tap();
  await expect(page.locator('#invroot .invscreen')).toBeVisible();
  expect((await readControls(page)).pointerLocked).toBe(false);

  await expect(page.locator('#touch-controls')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Fechar inventário' })).toBeVisible();
  await page.getByRole('button', { name: 'Fechar inventário' }).tap();
  await expect(page.locator('#touch-stick')).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({ path: test.info().outputPath('portrait.png') });
  for (const el of await page.locator('#touch-controls button, #touch-stick, #hotbar .slot').all()) {
    await expect(el).toBeInViewport({ ratio: 1 });
  }
  await page.locator('[data-code="KeyT"]').tap();
  await expect(page.locator('#chatinput')).toBeFocused();
  await page.locator('#chatclose').tap({ timeout: 5000 });
  await page.locator('[data-code="Escape"]').tap();
  await expect(page.locator('#pausescr')).toBeVisible();
  await page.getByRole('button', { name: 'Voltar ao jogo' }).tap();
  await expect(page.locator('#touch-stick')).toBeVisible();
  expect((await readControls(page)).keys).toBe(0);
  const portraitStick = await center(page.locator('#touch-stick'));
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart', touchPoints: [{ id: 4, x: portraitStick.x, y: portraitStick.y - 30 }],
  });
  await expect.poll(async () => (await readControls(page)).keys & KEY_FWD).toBe(KEY_FWD);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await expect.poll(async () => (await readControls(page)).keys).toBe(0);
  await cdp.detach();
});
