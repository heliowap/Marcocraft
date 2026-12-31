import { expect, test, type Page } from '@playwright/test';
import { battleStats, C2S, ITEM, MOB, MOBS } from '@marcocraft/shared';
import { chat, GAME_SERVER, look, openMenu, setTheme } from './helpers.js';

const WORLD_ACTIONS = [
  C2S.ATTACK, C2S.INTERACT_ENTITY, C2S.USE_ITEM, C2S.USE_STOP,
  C2S.DIG_START, C2S.DIG_STOP, C2S.BREAK_BLOCK, C2S.PLACE_BLOCK, C2S.DROP_ITEM, C2S.USE_BLOCK,
];

/** Escolhe uma direção de invocação livre de blocos, plantas e outras criaturas no estado atual do mundo. */
async function summonYaw(page: Page, enemyKind: number): Promise<number> {
  const height = MOBS[enemyKind]!.height;
  const width = MOBS[enemyKind]!.width;
  return page.evaluate(({ height, width }) => {
    const { player, entities, world } = (window as any).__marcocraft;
    const originalYaw = player.yaw, originalPitch = player.pitch;
    const rayBox = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, box: any, limit: number) => {
      let enter = 0, exit = limit;
      const axes: ReadonlyArray<readonly [number, number, number, number]> = [
        [ox, dx, box.minX, box.maxX], [oy, dy, box.minY, box.maxY], [oz, dz, box.minZ, box.maxZ],
      ];
      for (const [origin, delta, min, max] of axes) {
        if (delta === 0) {
          if (origin < min || origin > max) return Infinity;
          continue;
        }
        const from = (min - origin) / delta, to = (max - origin) / delta;
        enter = Math.max(enter, Math.min(from, to));
        exit = Math.min(exit, Math.max(from, to));
        if (enter > exit) return Infinity;
      }
      return enter <= exit ? enter : Infinity;
    };
    const [ex, ey, ez] = [player.visualX, player.visualEyeY, player.visualZ];
    for (let i = 0; i < 16; i++) {
      const yaw = -Math.PI + i * Math.PI / 8;
      const sx = player.body.x - Math.sin(yaw) * 3;
      const sz = player.body.z - Math.cos(yaw) * 3;
      const sy = player.body.y + 1;
      let free = true;
      for (const oy of [.1, height / 2, height - .1]) {
        if (world.getBlock(Math.floor(sx), Math.floor(sy + oy), Math.floor(sz)) !== 0) { free = false; break; }
      }
      if (!free) continue;
      let floor: number | undefined;
      for (let by = Math.floor(sy); by >= Math.floor(sy) - 4; by--) {
        if (world.getBlock(Math.floor(sx), by, Math.floor(sz)) !== 0) { floor = by; break; }
      }
      if (floor === undefined || Math.abs(floor + 1 - player.body.y) > 1) continue;
      // /summon nasce um bloco acima do jogador. Confira a mira no centro
      // da criatura depois da queda, quando o servidor vai validar o desafio.
      const feet = floor + 1;
      const cx = sx, cy = feet + height / 2, cz = sz;
      const dx = cx - ex, dy = cy - ey, dz = cz - ez;
      const distance = Math.hypot(dx, dy, dz);
      if (!(distance > 0 && distance < 4.5)) continue;
      const ux = dx / distance, uy = dy / distance, uz = dz / distance;
      player.yaw = yaw;
      player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
      const hit = player.rayHit(5);
      if (hit && hit.dist <= distance - .05) continue;
      const targetBox = {
        minX: sx - width / 2, maxX: sx + width / 2,
        minY: feet, maxY: feet + height,
        minZ: sz - width / 2, maxZ: sz + width / 2,
      };
      const targetEntry = rayBox(ex, ey, ez, ux, uy, uz, targetBox, distance);
      let blocked = false;
      for (const view of entities.values() as Iterable<any>) {
        const p = view.group.position;
        if (Math.hypot(p.x - cx, p.y - cy, p.z - cz) < Math.max(width, height) + 1.5) { blocked = true; break; }
        if (rayBox(ex, ey, ez, ux, uy, uz, view.box, distance - .05) < Math.min(targetEntry, distance - .05)) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      player.yaw = originalYaw;
      player.pitch = originalPitch;
      return yaw;
    }
    player.yaw = originalYaw;
    player.pitch = originalPitch;
    throw new Error('Nenhuma direção livre para invocar a criatura');
  }, { height, width });
}

async function encounter(
  page: Page, enemyKind: number, enemyCommand: string, touch: boolean, place: { x: number; y: number; z: number },
): Promise<number[]> {
  const actions: number[] = [];
  page.on('websocket', socket => {
    if (new URL(socket.url()).host !== GAME_SERVER) return;
    socket.on('framesent', ({ payload }) => {
      if (typeof payload !== 'string' && (WORLD_ACTIONS as readonly number[]).includes(payload[0])) actions.push(payload[0]);
    });
  });
  await openMenu(page, { viewDistance: 2 });
  const themeButton = page.locator('#start #theme');
  const reloading = !/Expedição Aurora/.test(await themeButton.innerText());
  if (reloading) await page.evaluate(() => { (window as any).__beforeTheme = true; });
  await setTheme(page, 'aurora');
  // Trocar o Tema recarrega a página; espere o documento novo e o módulo inicializar antes de entrar.
  if (reloading) await page.waitForFunction(() => !(window as any).__beforeTheme, null, { timeout: 20_000 });
  await page.waitForFunction(() => !!(window as any).__marcocraft, null, { timeout: 20_000 });
  const enter = page.getByRole('button', { name: 'Entrar no jogo' });
  if (touch) await enter.tap(); else await enter.click();
  await page.waitForFunction(() => (window as any).__marcocraft?.playing === true, null, { timeout: 30_000 });
  await chat(page, '/gamemode criativo');
  await chat(page, `/tp ${place.x} ${place.y} ${place.z}`);
  await page.waitForFunction(({ x, y, z }) => {
    const { player, world } = (window as any).__marcocraft;
    return player.gamemode === 1 && Math.hypot(player.body.x - x, player.body.y - y, player.body.z - z) < .1 &&
      world.getBlock(Math.floor(x), Math.floor(y - 1), Math.floor(z)) !== 0;
  }, place);
  // Uma Esfera ocupada de quantidade 1 no slot ativo, sem encher a mochila.
  const ball = ITEM.POKEBOLA + MOB.PINPIM;
  await page.evaluate(id => (window as any).__marcocraft.net.pickBlock(id), ball);
  await page.waitForFunction(id => {
    const { player, ui } = (window as any).__marcocraft;
    return ui.inv[27 + player.hotbarSlot]?.id === id;
  }, ball);
  await look(page, await summonYaw(page, enemyKind));
  const present = await page.evaluate(() => Array.from<number>((window as any).__marcocraft.entities.keys()));
  await chat(page, '/summon ' + enemyCommand);
  const summoned = await page.waitForFunction(({ kind, present }) => {
    const { entities } = (window as any).__marcocraft;
    for (const [id, view] of entities) {
      if (view.kind === kind && !present.includes(id)) return id as number;
    }
    return null;
  }, { kind: enemyKind, present });
  const targetId = (await summoned.jsonValue())!;
  // A criatura anda: a mira a acompanha até o gesto de uso abrir o duelo.
  const follow = await page.evaluate(id => {
    const { player, entities } = (window as any).__marcocraft;
    return window.setInterval(() => {
      const target = entities.get(id);
      if (!target) return;
      const { x, y, z, height } = target.volume;
      const dx = x - player.visualX, dy = y + height / 2 - player.visualEyeY, dz = z - player.visualZ;
      player.yaw = Math.atan2(-dx, -dz);
      player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    }, 30);
  }, targetId);
  try {
    if (touch) {
      const context = page.locator('[data-code="Context"]');
      const flee = page.getByRole('button', { name: /Fugir/ });
      let attempted = false;
      await expect(async () => {
        if (await flee.isVisible()) return;
        const target = await page.evaluate(id => {
          const { player, entities } = (window as any).__marcocraft;
          const view = entities.get(id);
          if (!view) return null;
          const { x, y, z } = view.snapB;
          const { height } = view.volume;
          const dx = x - player.body.x, dz = z - player.body.z;
          return {
            x: x - 1.5 * (Math.sign(dx) || 1), y, z,
            distance: Math.hypot(dx, y + height / 2 - player.eyeY, dz),
          };
        }, targetId);
        if (!target) throw new Error('Criatura invocada não está visível no cliente');
        // A dica usa a superfície da caixa; o servidor mede até o centro.
        // Uma segunda tentativa aproxima de verdade se a criatura andou.
        if (attempted || target.distance > 4.25) {
          await chat(page, `/tp ${target.x} ${target.y} ${target.z}`);
        }
        attempted = true;
        await expect(context).toHaveText('Desafiar', { timeout: 4_000 });
        await context.tap({ timeout: 4_000 });
        await expect(flee).toBeVisible({ timeout: 8_000 });
      }).toPass({ timeout: 60_000 });
    } else {
      await expect.poll(async () => page.evaluate(({ handle, id }) => {
        const { player, entities, input } = (window as any).__marcocraft;
        const target = entities.get(id);
        if (!target) return false;
        const { x, y, z, height } = target.volume;
        const dx = x - player.visualX, dy = y + height / 2 - player.visualEyeY, dz = z - player.visualZ;
        if (Math.hypot(dx, dy, dz) > 4.5) return false;
        clearInterval(handle);
        // Mire e acione no mesmo quadro: o alvo se move entre quadros lentos.
        player.yaw = Math.atan2(-dx, -dz);
        player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
        input.pressed.add('Mouse2');
        return true;
      }, { handle: follow, id: targetId })).toBe(true);
    }
    await expect(page.getByRole('button', { name: /Fugir/ })).toBeVisible();
  } finally {
    await page.evaluate(handle => clearInterval(handle), follow);
  }
  return actions;
}

test.describe('Batalha · teclado', () => {
  test.use({ viewport: { width: 854, height: 480 } });
  test('vencer transforma a captura no próprio slot e mantém a nova forma ao recarregar', async ({ page }) => {
    test.setTimeout(150_000);
    const actions = await encounter(page, MOB.BUVANA, 'buvana', false, { x: -31.5, y: 70, z: -27.5 });
    const slot = await page.evaluate(() => 27 + (window as any).__marcocraft.player.hotbarSlot);
    const held = () => page.evaluate(slot => (window as any).__marcocraft.ui.inv[slot], slot);
    const panel = page.locator('.battle-panel');
    const turn = page.locator('.battle-turn');
    const enemy = battleStats(MOB.BUVANA)!;
    const ally = battleStats(MOB.PINPIM)!;
    const focusedInBattle = () => page.evaluate(() => {
      const active = document.activeElement as HTMLElement | null;
      return !!active && (active.classList.contains('battle-btn') || !!active.closest('.battle-panel'));
    });
    // O foco inicial pode ficar no painel ou já no primeiro botão; Tab precisa chegar aos botões.
    await expect.poll(focusedInBattle).toBe(true);
    const initialButton = await page.evaluate(() => {
      const active = document.activeElement as HTMLElement | null;
      return active?.classList.contains('battle-btn') ? active.textContent ?? '' : null;
    });
    await page.keyboard.press('Tab');
    await expect.poll(() => page.evaluate(() => document.activeElement?.classList.contains('battle-btn') ?? false)).toBe(true);
    const focused = await page.evaluate(() => document.activeElement?.textContent ?? '');
    expect(focused).toMatch(/Atacar|Defender|Especial|Fugir/);
    if (initialButton !== null) expect(focused).not.toBe(initialButton);

    await expect(turn).toHaveText('Duelo · Turno 1');
    await expect(page.locator('.battle-side.ally .battle-name')).toHaveText('Charmander');
    await expect(page.locator('.battle-side.enemy .battle-name')).toHaveText('Bulbasaur');
    await expect(page.locator('.battle-side.ally .battle-pv')).toHaveText(`${ally.hp}/${ally.hp}`);
    await expect(page.locator('.battle-side.enemy .battle-pv')).toHaveText(`${enemy.hp}/${enemy.hp}`);
    for (const name of [/Atacar/, /Defender/, /Especial/, /Fugir/]) {
      await expect(page.getByRole('button', { name })).toBeVisible();
    }
    await page.screenshot({ path: test.info().outputPath('duelo.png') });

    // Teclado 1 ataca depois do foco, sem coincidir com a Barra rápida nem com ação de mundo.
    await page.keyboard.press('1');
    await expect(turn).toHaveText('Duelo · Turno 2');
    await expect(page.getByRole('button', { name: /Atacar/ })).toBeEnabled();
    await expect(page.locator('.battle-side.enemy .battle-pv')).not.toHaveText(`${enemy.hp}/${enemy.hp}`);
    let turns = 2;
    while (await panel.isVisible() && turns < 14) {
      const before = await turn.innerText();
      await page.keyboard.press('1');
      await expect.poll(async () => !(await panel.isVisible()) || (await turn.innerText()) !== before).toBe(true);
      turns++;
    }
    await expect(panel).toBeHidden();
    // Uma única mensagem acessível de resultado, com vitória e a nova forma.
    const result = page.locator('.battle-result');
    await expect(result).toHaveCount(1);
    await expect(result).toBeVisible();
    await expect(result).toHaveText(/Vitória!.*Charmeleon/);
    await expect(page.getByRole('status').filter({ hasText: /Vitória!.*Charmeleon/ })).toHaveCount(1);
    const evolved = ITEM.POKEBOLA + MOB.PORCAO;
    await expect.poll(held).toMatchObject({ id: evolved, count: 1 });
    const holders = await page.evaluate(([slot, oldId, newId]) => {
      const inv = (window as any).__marcocraft.ui.inv;
      return inv.flatMap((s: any, i: number) => s.count && (s.id === oldId || s.id === newId) ? [i] : []);
    }, [slot, ITEM.POKEBOLA + MOB.PINPIM, evolved] as const);
    expect(holders).toEqual([slot]);
    console.log(`[batalha] vitória: turnos=${turns} slot=${slot} novaForma=${evolved}`);
    expect(actions).toEqual([C2S.INTERACT_ENTITY]);
    await page.screenshot({ path: test.info().outputPath('evolucao.png') });

    await page.reload();
    await page.getByRole('button', { name: 'Entrar no jogo' }).click();
    await page.waitForFunction(() => (window as any).__marcocraft?.playing === true, null, { timeout: 30_000 });
    await expect.poll(held).toMatchObject({ id: evolved, count: 1 });
  });
});

test.describe('Batalha · toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });
  test('o botão contextual abre o duelo, defende em 568×320 e foge em 320×640', async ({ page }) => {
    test.setTimeout(150_000);
    const actions = await encounter(page, MOB.FOFAO, 'fofao', true, { x: 11.5, y: 73, z: -52.5 });
    await expect(page.locator('.battle-turn')).toHaveText('Duelo · Turno 1');
    await expect(page.locator('.battle-side.ally .battle-name')).toHaveText('Charmander');
    await expect(page.locator('.battle-side.enemy .battle-name')).toHaveText('Squirtle');

    // Tela curta de celular deitado: a defesa gera feedback e nenhum botão fica cortado ou exige rolagem.
    await page.setViewportSize({ width: 568, height: 320 });
    const defend = page.getByRole('button', { name: /Defender/ });
    await expect(defend).toBeVisible();
    await defend.tap();
    await expect(page.locator('.battle-turn')).toHaveText('Duelo · Turno 2');
    const feedback = page.locator('.battle-feedback');
    await expect(feedback).toBeVisible();
    await expect(feedback).toContainText(/defendeu/i);
    await expect(feedback).toContainText(/Contra-ataque/i);
    const layout = await page.evaluate(() => {
      const panel = document.querySelector<HTMLElement>('.battle-panel')!;
      const rect = panel.getBoundingClientRect();
      return {
        scrolls: panel.scrollHeight > panel.clientHeight + 1 || panel.scrollWidth > panel.clientWidth + 1,
        panel: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
        width: innerWidth, height: innerHeight,
        buttons: [...panel.querySelectorAll<HTMLElement>('.battle-btn')].map(button => {
          const box = button.getBoundingClientRect();
          return { text: button.textContent ?? '', left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height };
        }),
      };
    });
    expect(layout.scrolls).toBe(false);
    expect(layout.buttons).toHaveLength(4);
    expect(layout.panel.left).toBeGreaterThanOrEqual(-1);
    expect(layout.panel.top).toBeGreaterThanOrEqual(-1);
    expect(layout.panel.right).toBeLessThanOrEqual(layout.width + 1);
    expect(layout.panel.bottom).toBeLessThanOrEqual(layout.height + 1);
    for (const button of layout.buttons) {
      expect(button.width, button.text).toBeGreaterThan(0);
      expect(button.height, button.text).toBeGreaterThan(0);
      expect(button.left, button.text).toBeGreaterThanOrEqual(layout.panel.left - 1);
      expect(button.top, button.text).toBeGreaterThanOrEqual(layout.panel.top - 1);
      expect(button.right, button.text).toBeLessThanOrEqual(layout.panel.right + 1);
      expect(button.bottom, button.text).toBeLessThanOrEqual(layout.panel.bottom + 1);
      expect(button.right, button.text).toBeLessThanOrEqual(layout.width + 1);
      expect(button.bottom, button.text).toBeLessThanOrEqual(layout.height + 1);
    }
    await page.screenshot({ path: test.info().outputPath('duelo-568x320.png') });

    await page.setViewportSize({ width: 320, height: 640 });
    const flee = page.getByRole('button', { name: /Fugir/ });
    await expect(flee).toBeInViewport();
    const box = await page.locator('.battle-panel').boundingBox();
    expect(box!.width).toBeLessThanOrEqual(320);
    await page.screenshot({ path: test.info().outputPath('duelo-toque.png') });
    await flee.tap();
    await expect(flee).toBeHidden();
    await expect(page.locator('.battle-result')).toHaveText(/Você fugiu do duelo/);
    await expect(page.locator('#touch-stick')).toBeVisible();
    expect(await page.evaluate(() => {
      const { ui, player } = (window as any).__marcocraft;
      return ui.inv[27 + player.hotbarSlot];
    })).toMatchObject({ id: ITEM.POKEBOLA + MOB.PINPIM, count: 1 });
    expect(actions).toEqual([C2S.INTERACT_ENTITY]);
  });
});
