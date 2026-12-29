import { test, expect, Page } from '@playwright/test';
import { blockDef } from '@marcocraft/shared';
import { chat, itemArrived, join as enter, meshesSettled, resetTerrainPosition } from './helpers.js';

test.use({ viewport: { width: 854, height: 480 } });

async function join(page: Page, name = 'E2ETester', localTerrain = false) {
  await enter(page, { name, viewDistance: localTerrain ? 3 : undefined });
  await page.waitForFunction(() => (window as any).__marcocraft.world.chunks.size > 10, null, { timeout: 30_000 });
}

test.describe('Marcocraft e2e (browser real)', () => {
  test('entra no jogo e mundo renderiza', async ({ page }) => {
    await join(page);
    await meshesSettled(page);
    const info = await page.evaluate(() => {
      const b = (window as any).__marcocraft;
      const r = b.renderer.renderer.info.render;
      return { calls: r.calls, tris: r.triangles, meshes: b.renderer.meshes.size, chunks: b.world.chunks.size, fps: b.fps };
    });
    console.log('render info:', JSON.stringify(info));
    expect(info.chunks).toBeGreaterThan(10);
    expect(info.meshes).toBeGreaterThan(5);
    expect(info.calls).toBeGreaterThan(10);
    // screenshot real — cena voxel não é imagem uniforme (PNG de cor única seria ~1KB)
    const shot = await page.screenshot();
    expect(shot.length).toBeGreaterThan(20_000);
  });

  test('anda pra frente com W', async ({ page }) => {
    await join(page);
    await meshesSettled(page);
    // escolhe uma direção com ar à frente (spawn pode ficar de cara pra uma colina)
    await page.evaluate(() => {
      const b = (window as any).__marcocraft;
      const yaws = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
      for (const yaw of yaws) {
        const dx = -Math.sin(yaw), dz = -Math.cos(yaw);
        const fx = Math.floor(b.player.body.x + dx * 2), fz = Math.floor(b.player.body.z + dz * 2), fy = Math.floor(b.player.body.y);
        if (b.world.getBlock(fx, fy, fz) === 0 && b.world.getBlock(fx, fy + 1, fz) === 0) { b.player.yaw = yaw; return; }
      }
    });
    const p0 = await page.evaluate(() => { const b = (window as any).__marcocraft.player.body; return { x: b.x, z: b.z }; });
    await page.keyboard.down('w');
    // terreno real tem degraus de 1 bloco — anda pulando como um jogador
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Space'); await page.waitForTimeout(300); }
    await page.keyboard.up('w');
    const p1 = await page.evaluate(() => { const b = (window as any).__marcocraft.player.body; return { x: b.x, z: b.z }; });
    const d = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    expect(d).toBeGreaterThan(0.8);
  });

  test('quebrar e colocar bloco via input real (face correta)', async ({ page }) => {
    await join(page, 'E2ETester', true);
    await meshesSettled(page);
    await chat(page, '/gamemode criativo');
    await resetTerrainPosition(page);
    // bloco embaixo dos pés; mira pra baixo com pitch negativo
    const below = await page.evaluate(() => {
      const b = (window as any).__marcocraft;
      b.player.pitch = -1.5;
      const bx = Math.floor(b.player.body.x), by = Math.floor(b.player.body.y), bz = Math.floor(b.player.body.z);
      let y = by - 1;
      while (y > 0 && b.world.getBlock(bx, y, bz) === 0) y--;
      return { x: bx, y, z: bz, id: b.world.getBlock(bx, y, bz) };
    });
    expect(below.id).toBeGreaterThan(0);
    // quebra em criativo: clique esquerdo com lock simulado
    // Solta depois de um quadro do jogo: segurando, a quebra se repete e o jogador desce mais de um bloco.
    await page.evaluate(async () => {
      const { input } = (window as any).__marcocraft;
      const frame = () => new Promise(requestAnimationFrame);
      input.locked = true;
      input.keys.add('Mouse0');
      input.pressed.add('Mouse0');
      await frame(); await frame();
      input.keys.delete('Mouse0');
    });
    await page.waitForFunction(p => (window as any).__marcocraft.world.getBlock(p.x, p.y, p.z) === 0, below);
    // dar pedregulho e colocar na face de cima do bloco vizinho
    await chat(page, '/clear');
    await chat(page, '/give E2ETester pedregulho 4');
    await itemArrived(page, 20);
    const placed = await page.evaluate(async (p) => {
      const b = (window as any).__marcocraft;
      // move pedregulho (id 20) do inventário p/ hotbar slot 0
      const inv = b.ui.inv;
      const idx = inv.findIndex((s: any) => s && s.id === 20);
      if (idx < 0) return { ok: false, why: 'sem pedregulho' };
      b.net.windowAction(0, { mode: 'pickup', region: 0, index: idx, button: 0 });
      await new Promise(r => setTimeout(r, 200));
      b.net.windowAction(0, { mode: 'pickup', region: 1, index: 0, button: 0 });
      await new Promise(r => setTimeout(r, 200));
      b.player.hotbarSlot = 0;
      // mira na lateral +x do buraco (bloco vizinho ainda sólido) -> colocar em cima
      const nx = p.x + 1;
      let ny = p.y;
      while (ny > 0 && b.world.getBlock(nx, ny, p.z) === 0) ny--;
      // olha para o topo do vizinho: alvo = (nx, ny, nz), face top => coloca em (nx, ny+1, nz)
      b.player.pitch = -1.4;
      // aponta a câmera para o bloco vizinho
      const dx = nx + 0.5 - b.player.body.x, dy = ny + 0.5 - (b.player.body.y + 1.62), dz = p.z + 0.5 - b.player.body.z;
      b.player.yaw = Math.atan2(-dx, -dz);
      b.player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
      await new Promise(r => setTimeout(r, 100));
      const hit = b.player.rayHit();
      if (!hit) return { ok: false, why: 'sem hit' };
      const aimed = b.world.getBlock(hit.x, hit.y, hit.z);
      b.input.locked = true; b.input.pressed.add('Mouse2');
      await new Promise(r => setTimeout(r, 300));
      return { ok: true, hit, aimed, face: { nx: hit.nx, ny: hit.ny, nz: hit.nz } };
    }, below);
    expect(placed.ok, placed.why).toBe(true);
    // Capim e outras plantas dão lugar ao bloco; nos demais ele entra na célula ao lado da face clicada.
    const { hit, face } = placed;
    const expectCell = blockDef(placed.aimed!).replaceable ? { x: hit.x, y: hit.y, z: hit.z }
      : { x: hit.x + face.nx, y: hit.y + face.ny, z: hit.z + face.nz };
    await expect.poll(() => page.evaluate((c) => (window as any).__marcocraft.world.getBlock(c.x, c.y, c.z), expectCell)).toBe(20);
  });

  test('areia cai quando perde suporte', async ({ page }) => {
    await join(page, 'E2ETester', true);
    await meshesSettled(page);
    await chat(page, '/gamemode criativo');
    await resetTerrainPosition(page);
    await chat(page, '/give E2ETester areia 2');
    await itemArrived(page, 4);
    const res = await page.evaluate(async () => {
      const b = (window as any).__marcocraft;
      const inv = b.ui.inv;
      const idx = inv.findIndex((s: any) => s && s.id === 4); // B.SAND
      if (idx < 0) return { ok: false };
      b.net.windowAction(0, { mode: 'pickup', region: 0, index: idx, button: 0 });
      await new Promise(r => setTimeout(r, 200));
      b.net.windowAction(0, { mode: 'pickup', region: 1, index: 0, button: 0 });
      await new Promise(r => setTimeout(r, 200));
      b.player.hotbarSlot = 0;
      const body = b.player.body;
      const get = (x: number, y: number, z: number) => b.world.getBlock(x, y, z);
      for (const dx of [1, -1, 2, -2]) for (const dz of [0, 1, -1]) {
        const x = Math.floor(body.x) + dx, z = Math.floor(body.z) + dz;
        for (let y = Math.floor(body.y) + 1; y >= Math.floor(body.y) - 3; y--) {
          if (![1,2,3].includes(get(x,y,z)) || ![1,2,3].includes(get(x,y-1,z)) || get(x,y+1,z)) continue;
          b.net.placeBlock(x, y, z, 1);
          return { ok: true, x, z, y };
        }
      }
      return { ok: false };
    });
    expect(res.ok).toBe(true);
    await page.waitForFunction(({ x, y, z }) =>
      (window as any).__marcocraft.world.getBlock(x, y + 1, z) === 4, res, { timeout: 15_000 });
    await page.evaluate(({ x, y, z }) => (window as any).__marcocraft.net.breakBlock(x, y, z), res);
    await page.waitForFunction(({ x, y, z }) => {
      const w = (window as any).__marcocraft.world;
      return w.getBlock(x, y + 1, z) === 0 && w.getBlock(x, y, z) === 4;
    }, res, { timeout: 15_000 });
  });

  test('água flui depois de despejada', async ({ page }) => {
    await join(page, 'E2ETester', true);
    await meshesSettled(page);
    await chat(page, '/gamemode criativo');
    await resetTerrainPosition(page);
    await chat(page, '/give E2ETester balde_agua 1');
    await itemArrived(page, 1503);
    // encontra chão plano perto do spawn e despeja água na face de cima
    const pour = await page.evaluate(async () => {
      const b = (window as any).__marcocraft;
      // O teste anterior pode ter cavado um buraco de um bloco no ponto de partida.
      const get = (x: number, y: number, z: number) => b.world.getBlock(x, y, z);
      const body = b.player.body;
      let px = 0, pz = 0, y = -1;
      outer: for (const dx of [0, 1, -1, 2, -2]) for (const dz of [0, 1, -1, 2, -2]) {
        px = Math.floor(body.x) + dx;
        pz = Math.floor(body.z) + dz;
        for (let h = Math.floor(body.y); h >= Math.floor(body.y) - 3; h--) {
          if (get(px, h, pz) === 0 || get(px, h + 1, pz) !== 0) continue;
          if ([[1,0],[-1,0],[0,1],[0,-1]].some(([x,z]) =>
            get(px+x,h,pz+z) !== 0 && get(px+x,h+1,pz+z) === 0)) { y = h; break outer; }
        }
      }
      if (y < 0) return { ok: false, why: 'sem superfície plana' };
      const inv = b.ui.inv;
      const idx = inv.findIndex((s: any) => s && s.id === 1503); // ITEM.BALDE_AGUA
      if (idx < 0) return { ok: false, idx, inv: inv.map((s: any) => s?.id) };
      b.net.windowAction(0, { mode: 'pickup', region: 0, index: idx, button: 0 });
      await new Promise(r => setTimeout(r, 200));
      b.net.windowAction(0, { mode: 'pickup', region: 1, index: 0, button: 0 });
      await new Promise(r => setTimeout(r, 200));
      b.player.hotbarSlot = 0;
      b.net.useItem(px, y, pz, 1); // face 1 = topo na ordem do protocolo (−y,+y,−z,+z,−x,+x)
      return { ok: true, x: px, y: y + 1, z: pz };
    });
    expect(pour.ok, JSON.stringify(pour)).toBe(true);
    // após ticks de fluido, uma célula vizinha deve virar água
    await page.waitForFunction(p => {
      const world = (window as any).__marcocraft.world;
      return [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz]) => {
        const id = world.getBlock(p.x + dx, p.y, p.z + dz);
        return id >= 36 && id <= 43;
      });
    }, pour, { timeout: 15_000 });
    const spread = await page.evaluate((p) => {
      const b = (window as any).__marcocraft;
      const isWater = (id: number) => id >= 36 && id <= 43; // WATER_0..WATER_7
      let water = 0;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) {
        const id = b.world.getBlock(p.x + dx, p.y, p.z + dz);
        if (isWater(id)) water++;
      }
      return { water, at: b.world.getBlock(p.x, p.y, p.z) };
    }, pour);
    expect(spread.at).toBe(36); // fonte WATER_0 presente
    expect(spread.water).toBeGreaterThan(1); // espalhou para vizinho — prova drain do fluido
  });

  test('portal do nether: acende, atravessa e volta', async ({ page }) => {
    test.setTimeout(60000);
    await join(page);
    await meshesSettled(page);
    await chat(page, '/gamemode criativo');
    await chat(page, '/give E2ETester obsidiana 32');
    await chat(page, '/give E2ETester isqueiro 1');
    await itemArrived(page, 1506);

    const base = await page.evaluate(async () => {
      const b = (window as any).__marcocraft;
      const inv = b.ui.inv;
      const obs = inv.findIndex((s: any) => s && s.id === 85);
      if (obs < 0) return { ok: false };
      b.player.hotbarSlot = 0; // outro teste pode ter deixado outro slot ativo
      b.net.windowAction(0, { mode: 'pickup', region: 0, index: obs, button: 0 }); await new Promise(r => setTimeout(r, 150));
      b.net.windowAction(0, { mode: 'pickup', region: 1, index: 0, button: 0 }); await new Promise(r => setTimeout(r, 150));
      const solid = (id: number) => id !== 0 && !(id >= 36 && id <= 43) && !(id >= 44 && id <= 51);
      const gb = (x: number, y: number, z: number) => b.world.getBlock(x, y, z);
      // procura coluna com espaço para a parede 4x5, nas 4 orientações possíveis
      for (let ox = -24; ox <= 24; ox += 4) for (let oz = -24; oz <= 24; oz += 4) {
        const px = Math.floor(b.player.body.x) + ox, pz = Math.floor(b.player.body.z) + oz;
        let gy = Math.floor(b.player.body.y) + 10;
        while (gy > 0 && !solid(gb(px, gy, pz))) gy--;
        if (gy <= 0) continue;
        for (const [axis, dir] of [['x', 1], ['x', -1], ['z', 1], ['z', -1]] as const) {
          const wall = (i: number, dy: number): [number, number, number] =>
            axis === 'x' ? [px + dir * (1 + i), gy + dy, pz] : [px, gy + dy, pz + dir * (1 + i)];
          let clear = true;
          for (let i = 0; i <= 3 && clear; i++)
            for (let dy = 1; dy <= 5 && clear; dy++)
              if (gb(...wall(i, dy)) !== 0) clear = false;
          if (clear) return { ok: true, px, pz, gy, axis, dir };
        }
      }
      return { ok: false };
    });
    console.log('base:', JSON.stringify(base));
    expect(base.ok).toBe(true);
    // move o jogador para a coluna encontrada (alcance de placeBlock ~5)
    await chat(page, `/tp ${base.px + 0.5} ${base.gy + 1} ${base.pz + 0.5}`);
    await page.waitForFunction(({ px, pz }) => {
      const { player: { body }, ui } = (window as any).__marcocraft;
      return Math.hypot(body.x - px! - .5, body.z - pz! - .5) < .1 && ui.inv[27].id === 85;
    }, base);

    // moldura 4x5 no plano encontrado + isqueiro na face interna
    const built = await page.evaluate(async ({ px, pz, gy, axis, dir }) => {
      const b = (window as any).__marcocraft;
      const W = (i: number, dy: number): [number, number, number] =>
        axis === 'x' ? [px + dir * (1 + i), gy + dy, pz] : [px, gy + dy, pz + dir * (1 + i)];
      const put = (x: number, y: number, z: number) => b.net.placeBlock(x, y - 1, z, 1);
      for (let i = 0; i <= 3; i++) { put(...W(i, 1)); put(...W(i, 5)); }
      for (let dy = 2; dy <= 4; dy++) { put(...W(0, dy)); put(...W(3, dy)); }
      // moldura completa? as 14 células têm de ser obsidiana antes de acender
      let built = 0;
      const cells: Array<[number, number, number]> = [];
      for (let i = 0; i <= 3; i++) cells.push(W(i, 1), W(i, 5));
      for (let dy = 2; dy <= 4; dy++) cells.push(W(0, dy), W(3, dy));
      for (const limit = performance.now() + 8000; built < 14 && performance.now() < limit;) {
        await new Promise(r => setTimeout(r, 100));
        built = cells.filter(c => b.world.getBlock(...c) === 85).length;
      }
      // isqueiro vai pro slot 0 (o ativo — slot não é retransmitido ao setar o campo)
      const isq = b.ui.inv.findIndex((s: any) => s && s.id === 1506);
      if (isq >= 0) {
        b.net.windowAction(0, { mode: 'pickup', region: 0, index: isq, button: 0 }); await new Promise(r => setTimeout(r, 150));
        b.net.windowAction(0, { mode: 'pickup', region: 1, index: 0, button: 0 }); await new Promise(r => setTimeout(r, 250));
      }
      const [cx, cy, cz] = W(0, 2); // pilar interno: clicar na face do lado do interior
      b.net.useItem(cx, cy, cz, axis === 'x' ? (dir > 0 ? 5 : 4) : (dir > 0 ? 3 : 2));
      await new Promise(r => setTimeout(r, 500));
      return built;
    }, base);
    expect(built).toBe(14); // moldura completa antes de acender

    const lit = await page.evaluate(({ px, pz, gy, axis, dir }) => {
      const b = (window as any).__marcocraft;
      const cell = axis === 'x'
        ? b.world.getBlock(px + dir * 2, gy + 2, pz)
        : b.world.getBlock(px, gy + 2, pz + dir * 2);
      return { cell };
    }, base);
    expect(lit.cell).toBe(89); // PORTAL aceso

    // atravessa: tp direto para dentro do bloco portal (interior i=1..2)
    const [mx, mz] = base.axis === 'x'
      ? [base.px + base.dir * 2 + 0.5, base.pz + 0.5]
      : [base.px + 0.5, base.pz + base.dir * 2 + 0.5];
    await chat(page, `/tp ${mx} ${base.gy + 2} ${mz}`);
    await page.waitForTimeout(500);
    const stood = await page.evaluate(() => {
      const b = (window as any).__marcocraft;
      const x = Math.floor(b.player.body.x), y = Math.floor(b.player.body.y), z = Math.floor(b.player.body.z);
      const chat = [...document.querySelectorAll('#chatlog div')].map((d: any) => d.textContent).slice(-4);
      return { x, y, z, feet: b.world.getBlock(x, y, z), feetUp: b.world.getBlock(x, y + 1, z), chat };
    });
    console.log('in-portal:', JSON.stringify(stood));
    await page.waitForTimeout(4000); // 30 ticks dentro + chunk stream

    const nether = await page.evaluate(() => {
      const b = (window as any).__marcocraft;
      const chat = [...document.querySelectorAll('#chatlog div')].map((d: any) => d.textContent).slice(-4);
      return { x: b.player.body.x, y: b.player.body.y, z: b.player.body.z, feet: b.world.getBlock(Math.floor(b.player.body.x), Math.floor(b.player.body.y) - 1, Math.floor(b.player.body.z)), chat };
    });
    console.log('post-wait:', JSON.stringify(nether));
    expect(nether.x).toBeGreaterThan(500000); // chegou no Nether

    // parado dentro do portal, o jogador faz ping-pong (igual MC): espera a fase overworld
    await page.waitForFunction(() => (window as any).__marcocraft.player.body.x < 500000, null, { timeout: 15_000 });
    const back = await page.evaluate(() => {
      const b = (window as any).__marcocraft;
      const chat = [...document.querySelectorAll('#chatlog div')].map((d: any) => d.textContent).slice(-3);
      return { x: b.player.body.x, chat };
    });
    console.log('back:', JSON.stringify(back));
    expect(back.x).toBeLessThan(500000); // voltou ao mundo normal
  });

  test('F3 debug e bússola aparecem', async ({ page }) => {
    await join(page);
    await page.keyboard.press('F3');
    await page.waitForTimeout(200);
    const dbg = await page.evaluate(() => {
      const b = (window as any).__marcocraft;
      return { visible: b.ui.els.debug.style.display, text: b.ui.els.debug.textContent?.slice(0, 40), azim: b.ui.els.azim.textContent };
    });
    expect(dbg.visible).toBe('block');
    expect(dbg.text).toMatch(/^Marcocraft \d+ FPS/);
    expect(dbg.azim).toMatch(/°/);
  });
});

test('pausa altera o modo do jogador e Tab mostra a confirmação do servidor', async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await join(page);
  await page.evaluate(() => document.exitPointerLock());
  if (!await page.locator('#pausescr').isVisible()) await page.keyboard.press('Escape');
  const mode = page.locator('#switchMode');
  await expect(mode).toBeEnabled();
  const current = page.locator('#currentMode');
  const initial = await current.innerText();
  const next = initial.includes('Criativo') ? 'Sobrevivência' : 'Criativo';
  await mode.click({ timeout: 15_000 });
  await expect(current).toContainText(next);
  const resume = page.getByRole('button', { name: 'Voltar ao jogo' });
  await resume.press('Enter');
  await expect(page.locator('#pausescr')).toHaveCount(0);
  await page.keyboard.down('Tab');
  const playerList = page.locator('#playerlist');
  await expect(playerList).toBeVisible();
  await expect(playerList.locator('div').filter({ hasText: 'E2ETester' })).toContainText(next);
  await page.keyboard.up('Tab');
  await expect(playerList).toBeHidden();
  await page.evaluate(() => document.exitPointerLock());
  if (!await page.locator('#pausescr').isVisible()) await page.keyboard.press('Escape');
  await mode.press('Enter');
  await expect(current).toHaveText(initial);
  await page.getByText('Voltar ao jogo').press('Enter');
  await expect(page.locator('#pausescr')).toHaveCount(0);
});
