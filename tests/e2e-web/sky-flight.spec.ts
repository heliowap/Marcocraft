import { writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { MOB, MOBS, sunAngle } from '@marcocraft/shared';
import { chat, look, openMenu, setTheme, summonAndMount } from './helpers.js';

test.use({ viewport: { width: 720, height: 480 } });

test('céu WebGL · o disco lunar tem relevo estável e as estrelas ficam atrás dele', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', e => { if (e.type() === 'error' && /shader|webgl/i.test(e.text())) errors.push(e.text()); });
  await page.goto('/?vd=2&px=1');
  await page.waitForFunction(() => !!(window as any).__marcocraft);
  // Isola a cúpula com o próprio renderizador do jogo. FOV estreito para inspecionar
  // detalhes do disco; a cena e o HUD da partida não devem entrar na leitura dos pixels.
  for (const [name, ticks, weather, moon] of [
    ['leste', 0, 0, false], ['sol', 6000, 0, false], ['oeste', 12000, 0, false],
    ['lua', 18000, 0, true], ['lua-estrelas', 18600, 0, true], ['lua-entardecer', 13000, 0, true],
    ['chuva', 18000, 1, true],
  ] as const) {
    const angle = sunAngle(ticks) - (moon ? Math.PI : 0);
    const sample = await page.evaluate(({ ticks, weather, angle }) => {
      const { renderer: view } = (window as any).__marcocraft;
      const { camera, renderer, skyDome, cloudMesh } = view;
      cloudMesh.visible = false;
      camera.position.set(0, 80, 0);
      camera.fov = 35;
      camera.updateProjectionMatrix();
      camera.rotation.set(Math.asin(Math.sin(angle)), Math.cos(angle) >= 0 ? -Math.PI / 2 : Math.PI / 2, 0);
      view.updateSky(ticks, camera.position, weather);
      const gl: WebGL2RenderingContext = renderer.getContext();
      const size = 128;
      const image = (seconds: number) => {
        skyDome.material.uniforms.uTime.value = seconds;
        view.render();
        const rgba = new Uint8Array(size * size * 4);
        gl.readPixels(Math.floor((gl.drawingBufferWidth - size) / 2), Math.floor((gl.drawingBufferHeight - size) / 2),
          size, size, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
        const green = new Uint8Array(size * size);
        for (let i = 0; i < green.length; i++) green[i] = rgba[i * 4 + 1];
        return green;
      };
      const bigA = image(0), bigB = image(1.5);
      const central = (big: Uint8Array) => {
        const out: number[] = [];
        for (let y = 52; y < 76; y++) for (let x = 44; x < 84; x++) out.push(big[y * size + x]);
        return out;
      };
      const a = central(bigA), b = central(bigB);
      const sorted = a.slice().sort((x, y) => x - y);
      const halo: number[] = [];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const radius = Math.hypot(x - 63.5, y - 63.5);
        if (radius >= 34 && radius <= 54) halo.push(bigA[y * size + x]);
      }
      halo.sort((x, y) => x - y);
      return {
        pixels: renderer.domElement.toDataURL().split(',')[1] as string,
        median: sorted[480], contrast: sorted[864] - sorted[96],
        halo: halo[Math.floor(halo.length / 2)],
        white: a.filter(v => v === 255).length,
        flicker: Math.max(...a.map((v, i) => Math.abs(v - b[i]))),
      };
    }, { ticks, weather, angle });
    writeFileSync(test.info().outputPath(name + '.png'), Buffer.from(sample.pixels, 'base64'));
    console.log(`[céu] ${name}: mediana=${sample.median} halo=${sample.halo} contraste=${sample.contrast} saturados=${sample.white} cintilação=${sample.flicker}`);
    expect(sample.pixels.length, name + ' PNG').toBeGreaterThan(1000);
    expect.soft(sample.median, name).toBeGreaterThan(weather ? 20 : 80);
    if (name === 'leste' || name === 'sol') {
      expect.soft(sample.median, `${name}: centro solar mais luminoso que o halo`).toBeGreaterThan(sample.halo);
    }
    if (name.startsWith('lua')) {
      expect.soft(sample.contrast, 'contraste dentro da Lua').toBeGreaterThan(3);
      expect.soft(sample.white, 'estrelas saturadas dentro da Lua').toBe(0);
      expect.soft(sample.flicker, 'cintilação dentro da Lua').toBeLessThanOrEqual(1);
    }
  }
  expect(errors).toEqual([]);
});

test('voo · o cavaleiro e a sela permanecem juntos ao subir, girar, avançar, descer e desmontar', async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await openMenu(page, { viewDistance: 2 });
  await setTheme(page, 'aurora');
  await page.getByRole('button', { name: 'Entrar no jogo' }).click();
  await page.waitForFunction(() => (window as any).__marcocraft.playing);
  await chat(page, '/gamemode criativo');
  await chat(page, '/time set 6000');
  await chat(page, '/weather clear');
  for (const [name, kind] of [['Charizard', MOB.PIRRE], ['Zekrom', MOB.BRASILHA]] as const) {
    const seat = MOBS[kind]!.mount!.seat;
    await chat(page, '/tp -31.5 70 -27.5');
    await page.waitForFunction(() => {
      const { player: { body }, world } = (window as any).__marcocraft;
      return Math.hypot(body.x + 31.5, body.y - 70, body.z + 27.5) < .1 && world.getBlock(-32, 69, -28) !== 0;
    });
    await look(page, -Math.PI / 2);
    await summonAndMount(page, name.toLowerCase(), name);
    const mounted = await page.evaluate(() => {
      const g = (window as any).__marcocraft;
      return { kind: g.entities.get(g.mountId).kind, y: g.player.body.y };
    });
    expect(mounted.kind).toBe(kind);
    await page.keyboard.down('Space');
    await page.waitForFunction(y => (window as any).__marcocraft.player.body.y >= y + 9, mounted.y);
    await page.keyboard.up('Space');

    // Giro depois de montar: a câmera acompanha no mesmo quadro, sem arrastar para o lado oposto.
    await look(page, 0, -.55);
    await page.waitForFunction(() => Math.abs((window as any).__marcocraft.renderer.camera.rotation.y) < 1e-3);

    const sampleFlight = async (durationMs: number) => {
      return page.evaluate(async ({ durationMs, seat }) => {
        const g = (window as any).__marcocraft;
        const { camera, entityGroup } = g.renderer;
        const rider = entityGroup.children[0];
        const mount = g.entities.get(g.mountId).group;
        const start = { x: g.player.body.x, y: g.player.body.y, z: g.player.body.z };
        const xs: number[] = [], ys: number[] = [], steps: number[] = [];
        let separation = 0, maxLag = 0;
        let previous: [number, number, number] | null = null;
        const started = performance.now();
        let frames = 0;
        do {
          await new Promise(requestAnimationFrame);
          if (!g.mountId || !mount.visible || !rider.visible) throw new Error('Montaria ou cavaleiro sumiu em voo');
          camera.updateMatrixWorld();
          const saddle = mount.position.clone();
          saddle.y += seat;
          const screen = saddle.project(camera);
          xs.push(screen.x * innerWidth / 2);
          ys.push(screen.y * innerHeight / 2);
          separation = Math.max(separation, Math.hypot(mount.position.x - rider.position.x, mount.position.z - rider.position.z));
          const body = g.player.body;
          maxLag = Math.max(maxLag, Math.hypot(body.x - g.player.visualX, body.y - g.player.visualY, body.z - g.player.visualZ));
          if (previous) {
            steps.push(Math.hypot(mount.position.x - previous[0], mount.position.y - previous[1], mount.position.z - previous[2]));
          }
          previous = [mount.position.x, mount.position.y, mount.position.z];
          frames++;
        } while (performance.now() - started < durationMs || frames < 3);
        const end = g.player.body;
        return {
          separation,
          displacement: Math.hypot(end.x - start.x, end.z - start.z),
          vertical: end.y - start.y,
          jitterX: Math.max(...xs) - Math.min(...xs),
          jitterY: Math.max(...ys) - Math.min(...ys),
          maxLag,
          minStep: steps.length ? Math.min(...steps) : 0,
        };
      }, { durationMs, seat });
    };

    await page.keyboard.down('d');
    const motion = await sampleFlight(1500);
    await page.keyboard.up('d');
    const jitter = Math.max(motion.jitterX, motion.jitterY);
    console.log(`[voo] ${name}: jitter=${jitter.toFixed(3)}px deslocamento=${motion.displacement.toFixed(3)} separação=${motion.separation.toFixed(4)} defasagem=${motion.maxLag.toFixed(3)}`);
    await page.screenshot({ path: test.info().outputPath(name + '.png') });
    expect.soft(motion.displacement, name + ' deslocamento').toBeGreaterThan(.1);
    expect.soft(motion.separation, name + ' cavaleiro e sela').toBeLessThan(.001);
    expect.soft(jitter, name + ' jitter da sela').toBeLessThan(1);
    expect.soft(motion.maxLag, name + ' defasagem visual').toBeLessThanOrEqual(1.6);

    await page.keyboard.down('Shift');
    const descent = await sampleFlight(1500);
    await page.keyboard.up('Shift');
    const descentJitter = Math.max(descent.jitterX, descent.jitterY);
    console.log(`[voo] ${name} descida: jitter=${descentJitter.toFixed(3)}px descida=${(-descent.vertical).toFixed(3)} defasagem=${descent.maxLag.toFixed(3)}`);
    expect.soft(descent.vertical, name + ' descida').toBeLessThan(-.05);
    expect.soft(descentJitter, name + ' jitter na descida').toBeLessThan(1);
    expect.soft(descent.maxLag, name + ' defasagem na descida').toBeLessThanOrEqual(1.6);
    await page.screenshot({ path: test.info().outputPath(name + '-descida.png') });

    await page.keyboard.press('r');
    await page.waitForFunction(() => {
      const g = (window as any).__marcocraft;
      return !g.mountId && g.player.camMode === 0;
    });
  }
  expect(errors).toEqual([]);
});
