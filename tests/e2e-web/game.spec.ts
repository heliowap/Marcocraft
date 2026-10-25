import { test, expect, Page } from '@playwright/test';

const SERVER = 'localhost:25566';

async function join(page: Page, name = 'E2ETester') {
  await page.goto('/');
  await expect(page.locator('.panel h1')).toHaveText('BLOCÁRIA');
  const inputs = page.locator('.panel input.px');
  await inputs.nth(0).fill(name);
  await inputs.nth(1).fill(SERVER);
  await page.locator('.panel button.px', { hasText: 'Entrar no jogo' }).click();
  await page.waitForFunction(() => (window as any).__blocaria?.playing === true, null, { timeout: 30_000 });
  await page.waitForFunction(() => (window as any).__blocaria.world.chunks.size > 10, null, { timeout: 30_000 });
}

async function chat(page: Page, text: string) {
  await page.evaluate((t) => (window as any).__blocaria.net.sendChat(t), text);
  await page.waitForTimeout(150);
}

async function meshesSettled(page: Page, idleMs = 1200) {
  await page.waitForFunction((idle) => {
    const b = (window as any).__blocaria;
    if (!b.__idleT0) b.__idleT0 = performance.now();
    const quiet = performance.now() - (b.__lastMeshT ?? 0) > idle;
    const nowJobs = b.perf.meshJobs;
    if (b.__lastJobs !== nowJobs) { b.__lastJobs = nowJobs; b.__lastMeshT = performance.now(); return false; }
    return quiet;
  }, idleMs, { timeout: 30_000, polling: 200 });
}

test.describe('Blocária e2e (browser real)', () => {
  test('entra no jogo e mundo renderiza', async ({ page }) => {
    await join(page);
    await meshesSettled(page);
    const info = await page.evaluate(() => {
      const b = (window as any).__blocaria;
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
    const p0 = await page.evaluate(() => { const b = (window as any).__blocaria.player.body; return { x: b.x, z: b.z }; });
    await page.keyboard.down('w');
    await page.waitForTimeout(900);
    await page.keyboard.up('w');
    const p1 = await page.evaluate(() => { const b = (window as any).__blocaria.player.body; return { x: b.x, z: b.z }; });
    const d = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    expect(d).toBeGreaterThan(0.8);
  });

  test('quebrar e colocar bloco via input real (face correta)', async ({ page }) => {
    await join(page);
    await meshesSettled(page);
    await chat(page, '/gamemode criativo');
    // bloco embaixo dos pés; mira pra baixo com pitch negativo
    const below = await page.evaluate(() => {
      const b = (window as any).__blocaria;
      b.player.pitch = -1.5;
      const bx = Math.floor(b.player.body.x), by = Math.floor(b.player.body.y), bz = Math.floor(b.player.body.z);
      let y = by - 1;
      while (y > 0 && b.world.getBlock(bx, y, bz) === 0) y--;
      return { x: bx, y, z: bz, id: b.world.getBlock(bx, y, bz) };
    });
    expect(below.id).toBeGreaterThan(0);
    // quebra em criativo: clique esquerdo com lock simulado
    await page.evaluate(() => { const b = (window as any).__blocaria; b.input.locked = true; b.input.leftDown = true; b.input.leftClicked = true; });
    await page.waitForTimeout(400);
    await page.evaluate(() => { const b = (window as any).__blocaria; b.input.leftDown = false; });
    const afterBreak = await page.evaluate((p) => (window as any).__blocaria.world.getBlock(p.x, p.y, p.z), below);
    expect(afterBreak).toBe(0);
    // dar pedregulho e colocar na face de cima do bloco vizinho
    await chat(page, '/give E2ETester pedregulho 4');
    await page.waitForTimeout(300);
    const placed = await page.evaluate(async (p) => {
      const b = (window as any).__blocaria;
      // move pedregulho (id 20) do inventário p/ hotbar slot 0
      const inv = b.ui.inv;
      const idx = inv.findIndex((s: any) => s && s.id === 20);
      if (idx < 0) return { ok: false, why: 'sem pedregulho' };
      b.net.invClick(0, idx, 0);
      await new Promise(r => setTimeout(r, 200));
      b.net.invClick(1, 0, 0);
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
      b.input.locked = true; b.input.rightClicked = true;
      await new Promise(r => setTimeout(r, 300));
      return { ok: true, hit, face: { nx: hit.nx, ny: hit.ny, nz: hit.nz } };
    }, below);
    expect(placed.ok).toBe(true);
    const expectCell = { x: placed.hit.x + placed.face.nx, y: placed.hit.y + placed.face.ny, z: placed.hit.z + placed.face.nz };
    const got = await page.evaluate((c) => (window as any).__blocaria.world.getBlock(c.x, c.y, c.z), expectCell);
    expect(got).toBe(20); // pedregulho na célula ao lado da face clicada (não dentro do bloco)
  });

  test('água flui depois de despejada', async ({ page }) => {
    await join(page);
    await meshesSettled(page);
    await chat(page, '/gamemode criativo');
    await chat(page, '/give E2ETester balde_agua 1');
    await page.waitForTimeout(300);
    // encontra chão plano perto do spawn e despeja água na face de cima
    const pour = await page.evaluate(async () => {
      const b = (window as any).__blocaria;
      const px = Math.floor(b.player.body.x), pz = Math.floor(b.player.body.z);
      let y = Math.floor(b.player.body.y) - 1;
      while (y > 0 && b.world.getBlock(px, y, pz) === 0) y--;
      const inv = b.ui.inv;
      const idx = inv.findIndex((s: any) => s && s.id === 1503); // ITEM.BALDE_AGUA
      if (idx < 0) return { ok: false, idx, inv: inv.map((s: any) => s?.id) };
      b.net.invClick(0, idx, 0);
      await new Promise(r => setTimeout(r, 200));
      b.net.invClick(1, 0, 0);
      await new Promise(r => setTimeout(r, 200));
      b.player.hotbarSlot = 0;
      b.net.useItem(px, y, pz, 1); // face 1 = topo na ordem do protocolo (−y,+y,−z,+z,−x,+x)
      return { ok: true, x: px, y: y + 1, z: pz };
    });
    expect(pour.ok).toBe(true);
    // após ticks de fluido, uma célula vizinha deve virar água
    await page.waitForTimeout(2500);
    const spread = await page.evaluate((p) => {
      const b = (window as any).__blocaria;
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

  test('areia cai quando perde suporte', async ({ page }) => {
    await join(page);
    await meshesSettled(page);
    await chat(page, '/gamemode criativo');
    await chat(page, '/give E2ETester areia 2');
    await page.waitForTimeout(300);
    const res = await page.evaluate(async () => {
      const b = (window as any).__blocaria;
      const inv = b.ui.inv;
      const idx = inv.findIndex((s: any) => s && s.id === 4); // B.SAND
      if (idx < 0) return { ok: false };
      b.net.invClick(0, idx, 0);
      await new Promise(r => setTimeout(r, 200));
      b.net.invClick(1, 0, 0);
      await new Promise(r => setTimeout(r, 200));
      b.player.hotbarSlot = 0;
      const px = Math.floor(b.player.body.x), pz = Math.floor(b.player.body.z);
      let gy = Math.floor(b.player.body.y) - 1;
      while (gy > 0 && b.world.getBlock(px, gy, pz) === 0) gy--;
      // coloca areia em cima de um bloco de pedra temporário, depois quebra o suporte
      b.net.placeBlock(px, gy, pz, 1); // face 1 = topo -> areia em (px, gy+1, pz)
      await new Promise(r => setTimeout(r, 300));
      return { ok: true, x: px, sandY: gy + 1, z: pz, baseY: gy };
    });
    expect(res.ok).toBe(true);
    // quebra o suporte (criativo = instantâneo)
    await page.evaluate(async (p) => {
      const b = (window as any).__blocaria;
      b.net.breakBlock(p.x, p.baseY, p.z);
      await new Promise(r => setTimeout(r, 1200));
    }, res);
    const fell = await page.evaluate((p) => ({
      atSandY: (window as any).__blocaria.world.getBlock(p.x, p.sandY, p.z),
      below: (window as any).__blocaria.world.getBlock(p.x, p.baseY, p.z),
    }), res);
    expect(fell.atSandY).toBe(0); // areia não ficou flutuando
    expect(fell.below === 4 || fell.below === 0).toBe(true); // caiu para o próximo apoio ou virou drop
  });

  test('F3 debug e bússola aparecem', async ({ page }) => {
    await join(page);
    await page.keyboard.press('F3');
    await page.waitForTimeout(200);
    const dbg = await page.evaluate(() => {
      const b = (window as any).__blocaria;
      return { visible: b.ui.els.debug.style.display, text: b.ui.els.debug.textContent?.slice(0, 40), azim: b.ui.els.azim.textContent };
    });
    expect(dbg.visible).toBe('block');
    expect(dbg.text).toContain('FPS');
    expect(dbg.azim).toMatch(/°/);
  });
});
