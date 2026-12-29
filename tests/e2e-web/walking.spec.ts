import { expect, test } from '@playwright/test';
import { Reader, S2C } from '../../packages/shared/src/protocol.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

test('desce por toque e sobe a mesma trilha pelo teclado sem pular ou sofrer dano', async ({ page }) => {
  const damage: string[] = [];
  const returnHeights = new Set<number>();
  let x = 0, y = 0, z = 0, health = 0, lowest = Infinity;
  let walking = false;
  let returning = false;
  let arrival: number[] | undefined;
  page.on('websocket', socket => {
    if (new URL(socket.url()).port !== '25566') return;
    socket.on('framereceived', ({ payload }) => {
      if (typeof payload === 'string') return;
      const r = new Reader(payload);
      const op = r.u8();
      if (op === S2C.DAMAGE) damage.push(r.f32() + ' ' + r.str());
      if (op !== S2C.PLAYER_STATE) return;
      x = r.f32(); y = r.f32(); z = r.f32();
      r.f32(); r.f32(); r.f32();
      health = r.u8();
      if (walking) lowest = Math.min(lowest, y);
      if (returning) {
        returnHeights.add(y);
        if (x <= 11.5) arrival ??= [y, z];
      }
    });
  });
  await page.goto('/?vd=3');
  await page.getByLabel('Nome do jogador').fill('E2ETester');
  await page.getByLabel('Servidor (host:porta)').fill('localhost:25566');
  await page.getByText('Entrar no jogo').tap();
  const stick = page.locator('#touch-stick');
  await expect(stick).toBeVisible();
  // Trilha da seed 1337. O servidor envia a posição real a cada tick.
  await page.evaluate(() => {
    const { net, player } = (window as any).__blocaria;
    player.yaw = -Math.PI / 2;
    player.pitch = -0.2;
    net.sendChat('/tp 11.5 73 -52.5');
    net.sendChat('/gamemode sobrevivencia');
  });
  await expect.poll(() => [x, y]).toEqual([11.5, 73]);
  await page.waitForFunction(() => {
    const { world, player } = (window as any).__blocaria;
    return player.gamemode === 0 && world.get(0, -4) && world.get(1, -4) && world.getBlock(16, 71, -53);
  });
  const box = await stick.boundingBox();
  if (!box) throw new Error('Joystick ausente');
  const session = await page.context().newCDPSession(page);
  walking = true;
  try {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + 8 }] });
    await expect.poll(() => x, { intervals: [60, 90] }).toBeGreaterThan(18);
  } finally {
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await session.detach();
  }
  await expect.poll(() => y).toBe(71);
  expect(lowest).toBeGreaterThanOrEqual(71);
  expect(damage).toEqual([]);
  await page.screenshot({path: test.info().outputPath('trilha.png')});

  const healthBeforeReturn = health;
  returning = true;
  await page.keyboard.down('s');
  try {
    // Mantém a mira para leste e volta para oeste pelo mesmo caminho, sem Espaço nem novo toque.
    await expect.poll(() => arrival, { intervals: [60, 90] }).toEqual([73, -52.5]);
  } finally {
    await page.keyboard.up('s');
    returning = false;
  }
  expect(returnHeights.has(72)).toBe(true);
  expect(health).toBe(healthBeforeReturn);
  expect(damage).toEqual([]);
  await page.screenshot({ path: test.info().outputPath('trilha-volta.png') });
});
