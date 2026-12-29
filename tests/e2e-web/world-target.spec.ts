import { expect, test } from '@playwright/test';
import { C2S, S2C, Reader } from '../../packages/shared/src/protocol.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

test('toque na mira minera um bloco ou ataca uma criatura, sem agir ao arrastar', async ({ page }) => {
  const actions: number[] = [];
  const hits: number[] = [];
  page.on('websocket', socket => {
    if (new URL(socket.url()).port !== '25566') return;
    socket.on('framesent', ({ payload }) => {
      if (typeof payload !== 'string' && [C2S.ATTACK, C2S.BREAK_BLOCK, C2S.DIG_START].some(op => op === payload[0])) {
        actions.push(payload[0]);
      }
    });
    socket.on('framereceived', ({ payload }) => {
      if (typeof payload === 'string' || payload[0] !== S2C.EFFECT) return;
      const r = new Reader(payload);
      r.u8();
      if (r.u8() === 1) hits.push(r.u32());
    });
  });
  await page.goto('/?vd=3');
  await page.getByLabel('Nome do jogador').fill('E2ETester');
  await page.getByLabel('Servidor (host:porta)').fill('localhost:25566');
  await page.getByText('Entrar no jogo').tap();
  await expect(page.locator('#touch-stick')).toBeVisible();
  await page.evaluate(() => {
    const { net, player } = (window as any).__blocaria;
    player.yaw = -Math.PI / 2;
    player.pitch = -.85;
    net.sendChat('/tp 11.5 73 -52.5');
    net.sendChat('/gamemode sobrevivencia');
  });
  await page.waitForFunction(() => {
    const { player } = (window as any).__blocaria;
    return player.gamemode === 0 && player.body.x === 11.5 && player.lastHit?.x === 12;
  });
  const session = await page.context().newCDPSession(page);
  const center = {x: 422, y: 195};
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [center] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 422, y: 230 }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForFunction(() => (window as any).__blocaria.player.pitch < -1);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [center] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await session.detach();
  await page.touchscreen.tap(100, 135);
  expect(actions).toEqual([]);
  await page.touchscreen.tap(center.x, center.y);
  await page.waitForFunction(() => {
    const { world, player } = (window as any).__blocaria;
    return world.getBlock(12, 72, -53) === 0 && player.lastHit?.y === 71;
  }, null, {timeout: 5000});
  expect(actions).toEqual([C2S.DIG_START]);
  await page.screenshot({path: test.info().outputPath('mineracao.png')});
  await page.evaluate(() => (window as any).__blocaria.net.sendChat('/summon vuvu'));
  const mob = await page.waitForFunction(() => {
    const { player, entities } = (window as any).__blocaria;
    const v = Array.from<any>(entities.values()).find(v => v.kind === 1 && v.group.position.distanceTo(player.body) < 5);
    if (!v) return false;
    const aim = () => {
      const at = v.group.position;
      const dx = at.x - player.body.x, dz = at.z - player.body.z;
      player.yaw = Math.atan2(-dx, -dz);
      player.pitch = Math.atan2(at.y + .65 - player.eyeY, Math.hypot(dx, dz));
      if (v.hurtFlash <= 0) requestAnimationFrame(aim);
    };
    aim();
    return v.snap.id;
  }, null, {timeout: 5000});
  await page.touchscreen.tap(center.x, center.y);
  await expect.poll(() => hits).toContain(await mob.jsonValue());
  expect(actions).toEqual([C2S.DIG_START, C2S.ATTACK]);
});
