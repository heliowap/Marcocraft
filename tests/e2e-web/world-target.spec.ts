import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { GAME_SERVER, itemArrived, join, toHotbar } from './helpers.js';
import { B, ITEM } from '../../packages/shared/src/index.js';
import { C2S, S2C, Reader } from '../../packages/shared/src/protocol.js';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

type Point = { x: number; y: number };
const WORLD_OPS = [C2S.ATTACK, C2S.INTERACT_ENTITY, C2S.BREAK_BLOCK, C2S.PLACE_BLOCK, C2S.DIG_START, C2S.DIG_STOP];

/** Onde um ponto do mundo aparece na tela. */
function onScreen(page: Page, at: number[]): Promise<Point> {
  return page.evaluate(([x, y, z]) => {
    const { renderer } = (window as any).__marcocraft;
    const v = new renderer.camera.position.constructor(x, y, z).project(renderer.camera);
    return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
  }, at);
}

const touch = (cdp: CDPSession, type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', ...points: (Point & { id?: number })[]) =>
  cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });

test('toque curto coloca no ponto, toque longo minera, toque na criatura ataca e arrastar não age', async ({ page }) => {
  const actions: number[] = [];
  const hits: number[] = [];
  page.on('websocket', socket => {
    if (new URL(socket.url()).host !== GAME_SERVER) return;
    socket.on('framesent', ({ payload }) => {
      if (typeof payload !== 'string' && WORLD_OPS.some(op => op === payload[0])) actions.push(payload[0]);
    });
    socket.on('framereceived', ({ payload }) => {
      if (typeof payload === 'string' || payload[0] !== S2C.EFFECT) return;
      const r = new Reader(payload);
      r.u8();
      if (r.u8() === 1) hits.push(r.u32());
    });
  });
  await join(page, { viewDistance: 3, touch: true });
  await expect(page.locator('#touch-stick')).toBeVisible();
  // No esquema de tocar para interagir não há botões de atacar e usar.
  await expect(page.locator('[data-code="Mine"], [data-code="Use"]').filter({ visible: true })).toHaveCount(0);
  const look = () => page.evaluate(() => {
    const { player } = (window as any).__marcocraft;
    player.yaw = -Math.PI / 2;
    player.pitch = -.85;
  });
  await look();
  await page.evaluate(() => {
    const { net } = (window as any).__marcocraft;
    net.sendChat('/tp 11.5 73 -52.5');
    net.sendChat('/gamemode sobrevivencia');
    net.sendChat('/clear');
    net.sendChat('/give E2ETester pedra 3');
  });
  await page.waitForFunction(id => {
    const { player, ui } = (window as any).__marcocraft;
    return player.gamemode === 0 && player.body.x === 11.5 && player.lastHit?.x === 12 && ui.inv[0].id === id;
  }, B.STONE);
  await toHotbar(page, 0, 0);
  // Conferida com um bloco na mão: arma de disparo mostra a mira.
  await expect(page.locator('#crosshair')).toBeHidden();
  await page.locator('#hotbar [data-index="0"]').tap();
  const session = await page.context().newCDPSession(page);
  const center = { x: 422, y: 195 };

  // Arrastar gira a câmera e não age; um toque cancelado também não.
  // Os eventos vão sem espera entre eles: um quadro lento entre dois pedidos viraria um toque longo.
  await Promise.all([touch(session, 'touchStart', center), touch(session, 'touchMove', { x: 422, y: 230 }),
    touch(session, 'touchEnd')]);
  await page.waitForFunction(() => (window as any).__marcocraft.player.pitch < -1);
  await Promise.all([touch(session, 'touchStart', center), touch(session, 'touchCancel')]);
  await page.waitForTimeout(600);
  expect(actions).toEqual([]);
  await look();
  await page.waitForTimeout(300);

  // Toque curto fora do centro: o bloco vai para onde o dedo está, não para o meio da tela.
  // Um bloco de chão visível, longe do centro, com ar em cima: o ponto tocado é o meio do topo dele.
  const spot = await page.evaluate(() => {
    const { world, player, renderer } = (window as any).__marcocraft;
    const V = renderer.camera.position.constructor;
    for (let y = 72; y >= 68; y--) for (const z of [-52, -54, -51, -55]) for (const x of [12, 13]) {
      if (!player.solid(x, y, z) || world.getBlock(x, y + 1, z)) continue;
      const v = new V(x + .5, y + 1, z + .5).project(renderer.camera);
      const at = { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
      if (Math.abs(at.x - innerWidth / 2) < 60 || Math.abs(at.x - innerWidth / 2) > 220 || Math.abs(at.y - 190) > 120) continue;
      const dir = new V(v.x, v.y, .5).unproject(renderer.camera).sub(renderer.camera.position).normalize();
      const hit = player.rayHit(5, false, { origin: renderer.camera.position.toArray(), dir: dir.toArray() });
      if (hit?.x === x && hit.y === y && hit.z === z && hit.ny === 1) return { block: [x, y + 1, z], at };
    }
    throw new Error('Faltou um bloco de chão fora do centro');
  });
  const [px, py, pz] = spot.block;
  const blockAt = () => page.evaluate(([x, y, z]) => (window as any).__marcocraft.world.getBlock(x, y, z), spot.block);
  await page.touchscreen.tap(spot.at.x, spot.at.y);
  await expect.poll(blockAt).toBe(B.STONE);
  await expect.poll(() => actions).toEqual([C2S.PLACE_BLOCK]);

  // Toque longo minera o bloco sob o dedo, com o anel; soltar interrompe.
  actions.length = 0;
  const placed = await onScreen(page, [px + .5, py + 1, pz + .5]);
  await touch(session, 'touchStart', placed);
  await expect(page.locator('#touch-ring')).toBeVisible();
  await expect.poll(() => actions).toEqual([C2S.DIG_START]);
  await touch(session, 'touchEnd');
  await expect(page.locator('#touch-ring')).toBeHidden();
  await expect.poll(() => actions).toEqual([C2S.DIG_START, C2S.DIG_STOP]);
  expect(await blockAt()).toBe(B.STONE);

  // Segurando a picareta até o fim, o bloco quebra; um segundo dedo gira a câmera sem interromper.
  // O servidor ignora mensagens seguidas demais, e as quatro do começo já contam.
  await expect(async () => {
    await page.evaluate(id => (window as any).__marcocraft.net.sendChat(`/give E2ETester ${id} 1`), ITEM.PIC_CRI);
    await itemArrived(page, ITEM.PIC_CRI, 3000);
  }).toPass();
  await toHotbar(page, 0, 1);
  await page.locator('#hotbar [data-index="1"]').tap();
  const before = await page.evaluate(() => (window as any).__marcocraft.player.yaw);
  await touch(session, 'touchStart', { id: 1, ...placed });
  await page.waitForFunction(() => (window as any).__marcocraft.input.aimHeld);
  await touch(session, 'touchStart', { id: 1, ...placed }, { id: 2, x: 600, y: 100 });
  await touch(session, 'touchMove', { id: 1, ...placed }, { id: 2, x: 602, y: 100 });
  await touch(session, 'touchMove', { id: 1, ...placed }, { id: 2, x: 614, y: 100 });
  await page.waitForFunction(yaw => (window as any).__marcocraft.player.yaw !== yaw, before);
  await touch(session, 'touchMove', { id: 1, ...placed }, { id: 2, x: 600, y: 100 });
  await expect.poll(blockAt, { timeout: 15_000 }).toBe(B.AIR);
  await touch(session, 'touchEnd');
  await session.detach();
  await page.screenshot({ path: test.info().outputPath('mineracao.png') });

  // Toque na criatura ataca.
  actions.length = 0;
  // `/summon` a cria a 3 blocos, no limite do golpe, e ela anda: o jogador vai até onde ela está, e a mira a acompanha.
  await page.evaluate(() => {
    const { player, entities, net } = (window as any).__marcocraft;
    net.sendChat('/summon vuvu');
    let moveAt = 0;
    const aim = (now: number) => {
      const [near] = Array.from<any>(entities.values()).filter(v => v.kind === 1)
        .map(v => ({ v, distance: v.group.position.distanceTo(player.body) })).sort((a, b) => a.distance - b.distance);
      if (near?.v.hurtFlash > 0) return;
      if (near) {
        const at = near.v.group.position, dx = at.x - player.body.x, dz = at.z - player.body.z;
        player.yaw = Math.atan2(-dx, -dz);
        player.pitch = Math.atan2(at.y + .65 - player.eyeY, Math.hypot(dx, dz));
        if (near.distance > 2 && now >= moveAt) {
          moveAt = now + 3000;
          net.sendChat(`/tp ${at.x} ${at.y} ${at.z}`);
        }
      }
      requestAnimationFrame(aim);
    };
    requestAnimationFrame(aim);
  });
  await expect(async () => {
    await page.touchscreen.tap(center.x, center.y);
    await expect.poll(() => hits.length, { timeout: 2000 }).toBeGreaterThan(0);
  }).toPass({ timeout: 30_000 });
  expect(actions).toContain(C2S.ATTACK);
  expect(actions).not.toContain(C2S.DIG_START);
});
