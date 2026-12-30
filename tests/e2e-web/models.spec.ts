import { test, expect, type Page } from '@playwright/test';
import { openMenu, setTheme } from './helpers.js';

/** Cria uma EntityView de espécie nova diretamente na página (sem depender do tema do mundo do servidor). */
async function probeNewSpecies(page: Page) {
  return page.evaluate(async () => {
    const { EntityView } = await (new Function('return import("/src/entities.ts")')() as Promise<{ EntityView: any }>);
    const game = (window as any).__marcocraft;
    const snap = {
      id: 9001, kind: 1008, name: '', x: 0, y: 64, z: 0, yaw: 0, pitch: 0, headYaw: 0,
      flags: 0, anim: 0, itemId: 0, itemCount: 0, offhandId: 0,
    };
    const view = new EntityView(snap, 1, game.renderer.atlasTex);
    const beforeFallback = view.modelIsFallback;
    await view.whenModelReady();
    const meshes: any[] = [];
    view.group.traverse((object: any) => { if (object.isMesh) meshes.push(object); });
    const material = meshes[0]?.material;
    const result = {
      beforeFallback,
      loaded: view.modelLoaded,
      isFallback: view.modelIsFallback,
      meshes: meshes.length,
      hasMap: !!material?.map,
      vertexColors: !!material?.vertexColors,
    };
    view.dispose();
    return result;
  });
}

test('espécie nova carrega o modelo lazy nos dois Temas', async ({ page }) => {
  await openMenu(page);
  await setTheme(page, 'aurora');
  const aurora = await probeNewSpecies(page);
  expect(aurora.beforeFallback).toBe(true);
  expect(aurora.loaded).toBe(true);
  expect(aurora.isFallback).toBe(false);
  expect(aurora.meshes).toBeGreaterThan(1);
  expect(aurora.hasMap).toBe(false);
  expect(aurora.vertexColors).toBe(true);

  await setTheme(page, 'classic');
  const classic = await probeNewSpecies(page);
  expect(classic.beforeFallback).toBe(true);
  expect(classic.loaded).toBe(true);
  expect(classic.isFallback).toBe(false);
  expect(classic.meshes).toBeGreaterThan(1);
  expect(classic.hasMap).toBe(true);
  expect(classic.vertexColors).toBe(true);
});
