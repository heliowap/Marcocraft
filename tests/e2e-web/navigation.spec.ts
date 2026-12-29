import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { Reader, S2C } from '../../packages/shared/src/protocol.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

const gameServer = 'localhost:25566';
const modes = ['sobrevivencia', 'criativo', 'espectador'];
const radiansPerPixel = 0.0022 * 2.6;

type Point = { x: number; y: number };
type Position = { x: number; y: number; z: number };
type Motion = Position & { vx: number; vz: number };
type GameWindow = Window & {
  __blocaria: {
    player: { gamemode: number; yaw: number; body: { flying: boolean } };
    net: { sendChat(command: string): void };
  };
};

function watchServerMovement(page: Page): () => Motion | undefined {
  let current: Motion | undefined;
  page.on('websocket', socket => {
    if (new URL(socket.url()).host !== gameServer) return;
    socket.on('framereceived', ({ payload }) => {
      if (typeof payload === 'string' || payload[0] !== S2C.PLAYER_STATE) return;
      const packet = new Reader(payload);
      packet.u8();
      const x = packet.f32(), y = packet.f32(), z = packet.f32(), vx = packet.f32();
      packet.f32(); // velocidade vertical
      current = { x, y, z, vx, vz: packet.f32() };
    });
  });
  return () => current;
}

async function drag(cdp: CDPSession, from: Point, to: Point, whileHeld?: () => Promise<void>): Promise<void> {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, ...from }] });
  try {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ id: 1, ...to }] });
    await whileHeld?.();
  } finally {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
}

function angularDifference(a: number, b: number): number {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

function teleport({ x, y, z }: Position): string {
  return `/tp ${x} ${y} ${z}`;
}

function distance(a: Position | undefined, b: Position): number {
  return a ? Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) : Infinity;
}

test('joystick para frente segue leste, norte e oeste após girar por toque', async ({ page }) => {
  test.setTimeout(20_000);
  const serverMovement = watchServerMovement(page);
  await page.goto('/?vd=3');
  await page.getByLabel('Nome do jogador').fill('E2ETester');
  await page.getByLabel('Servidor (host:porta)').fill(gameServer);
  await page.getByRole('button', { name: 'Entrar no jogo' }).tap();
  const joystick = page.locator('#touch-stick');
  await expect(joystick).toBeVisible();
  await expect.poll(() => serverMovement()).toBeDefined();

  const originalPosition = serverMovement()!;
  const readMode = () => page.evaluate(() => {
    const { player } = (window as GameWindow).__blocaria;
    return { mode: player.gamemode, flying: player.body.flying };
  });
  const readYaw = () => page.evaluate(() => (window as GameWindow).__blocaria.player.yaw);
  const { mode: originalMode } = await readMode();
  const originalYaw = await readYaw();
  const command = (text: string) => page.evaluate(value => (window as GameWindow).__blocaria.net.sendChat(value), text);
  const cdp = await page.context().newCDPSession(page);

  try {
    const sky = { x: 0.5, y: 230, z: 0.5 };
    await command('/gamemode criativo');
    await expect.poll(readMode).toEqual({ mode: 1, flying: true });
    await command(teleport(sky));
    await expect.poll(() => distance(serverMovement(), sky)).toBeLessThan(0.25);

    const stick = await joystick.boundingBox();
    const canvas = await page.locator('#game').boundingBox();
    if (!stick || !canvas) throw new Error('Controles de navegação fora da tela');
    const stickCenter = { x: stick.x + stick.width / 2, y: stick.y + stick.height / 2 };
    const lookStart = { x: canvas.x + canvas.width * 0.47, y: canvas.y + canvas.height / 3 };

    for (const { name, yaw, x, z } of [
      { name: 'Leste', yaw: -Math.PI / 2, x: 1, z: 0 },
      { name: 'Norte', yaw: 0, x: 0, z: -1 },
      { name: 'Oeste', yaw: Math.PI / 2, x: -1, z: 0 },
    ]) {
      const pixels = angularDifference(await readYaw(), yaw) / radiansPerPixel;
      const parts = Math.max(1, Math.ceil(Math.abs(pixels) / 220));
      for (let part = 0; part < parts && Math.abs(pixels) > 1; part++) {
        await drag(cdp, lookStart, { x: lookStart.x + pixels / parts, y: lookStart.y });
      }
      await expect.poll(async () => Math.abs(angularDifference(await readYaw(), yaw)), { message: `${name}: giro por toque` }).toBeLessThan(0.05);
      await expect.poll(() => {
        const { vx, vz } = serverMovement()!;
        return Math.hypot(vx, vz);
      }).toBeLessThan(0.35);

      const before = serverMovement()!;
      await drag(cdp, stickCenter, { x: stickCenter.x, y: stickCenter.y - 40 }, async () => {
        // O snapshot do servidor revela divergências que a predição local pode esconder.
        const displacement = () => {
          const now = serverMovement()!;
          return { dx: now.x - before.x, dz: now.z - before.z };
        };
        await expect.poll(() => {
          const { dx, dz } = displacement();
          return Math.hypot(dx, dz);
        }, { timeout: 2_500, message: `${name}: deslocamento confirmado pelo servidor` }).toBeGreaterThan(1.5);
        const { dx, dz } = displacement();
        expect(dx * x + dz * z, `${name}: avançar no eixo e sentido esperados`).toBeGreaterThan(1.4);
        expect(Math.abs(dx * z - dz * x), `${name}: deriva lateral`).toBeLessThan(0.65);
      });
    }
  } finally {
    try {
      await command(teleport(originalPosition));
      await command(`/gamemode ${modes[originalMode]}`);
      await expect.poll(async () => (await readMode()).mode).toBe(originalMode);
      await expect.poll(() => distance(serverMovement(), originalPosition)).toBeLessThan(1);
      await page.evaluate(yaw => { (window as GameWindow).__blocaria.player.yaw = yaw; }, originalYaw);
    } finally {
      await cdp.detach();
    }
  }
});
