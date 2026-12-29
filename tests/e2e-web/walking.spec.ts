import { expect, test } from '@playwright/test';
import { Reader, S2C } from '../../packages/shared/src/protocol.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

test('caminha em sobrevivência sobre a divisa de chunks e desce sem dano', async ({ page }) => {
  const damage: string[] = [];
  let x = 0, y = 0, lowest = Infinity;
  let walking = false;
  page.on('websocket', socket => {
    if (new URL(socket.url()).port !== '25566') return;
    socket.on('framereceived', ({ payload }) => {
      if (typeof payload === 'string') return;
      const r = new Reader(payload);
      const op = r.u8();
      if (op === S2C.DAMAGE) damage.push(r.f32() + ' ' + r.str());
      if (op !== S2C.PLAYER_STATE) return;
      x = r.f32(); y = r.f32();
      if (walking) lowest = Math.min(lowest, y);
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
});
