import { test, expect } from '@playwright/test';

test('ouvinte no Nether: girar inverte os canais, distância e volumes silenciam', async ({ page }) => {
  await page.goto('/src/settings.ts');
  const peaks = await page.evaluate(async () => {
    const load = (module: string) => import('/src/' + module + '.ts');
    const { Mixer } = await load('audio/mixer');
    const { sound } = await load('audio/events');
    const { createSettings } = await load('settings');
    const settings = createSettings({ getItem: () => null, setItem: () => true });
    async function render(yaw: number, distance: number) {
      const ctx = new OfflineAudioContext(2, 12000, 24000);
      const mixer = new Mixer(ctx, settings.values);
      mixer.listen(1000100,72,33,yaw,0);
      mixer.play(sound('place_wood'),1000100 + distance,72,33);
      const result = await ctx.startRendering();
      return [0,1].map(i=>Math.max(...result.getChannelData(i)));
    }
    const right = await render(0,3), left = await render(Math.PI,3), far = await render(0,17);
    settings.set('volumeBlocks',0);
    const muted = await render(0,3);
    return { right,left,far,muted };
  });
  expect(peaks.right[1]).toBeGreaterThan(.01);
  expect(peaks.left[0]).toBeGreaterThan(.01);
  expect(peaks.right[0]).toBeLessThan(.001);
  expect(peaks.left[1]).toBeLessThan(.001);
  expect(peaks.far).toEqual([0,0]);
  expect(peaks.muted).toEqual([0,0]);
});

test('voz procedural nos dois Temas, legenda conforme o Tema e render offline estável', async ({ page }) => {
  await page.goto('/src/settings.ts');
  const result = await page.evaluate(async () => {
    const load = (module: string) => import('/src/' + module + '.ts');
    const { sound } = await load('audio/events');
    const { captionOf } = await load('audio/captions');
    const { speciesName } = await load('aurora');
    const { createRng } = await load('audio/random');
    const { Mixer } = await load('audio/mixer');
    const { createSettings } = await load('settings');
    const settings = createSettings({ getItem: () => null, setItem: () => true });
    const kind = 1002; // Ivysaur, espécie nova
    const aurora = sound(`mob_idle_${kind}`, true);
    const classic = sound(`mob_idle_${kind}`, false);
    async function render() {
      const ctx = new OfflineAudioContext(1, 12000, 24000);
      const mixer = new Mixer(ctx, settings.values, { random: createRng(123456) });
      mixer.play(sound(`mob_idle_${kind}`, true, () => 0));
      const data = (await ctx.startRendering()).getChannelData(0);
      let checksum = 0;
      for (let i = 0; i < data.length; i++) checksum = (checksum * 31 + Math.round(data[i] * 1e6)) % 1000000007;
      return checksum;
    }
    const first = await render(), second = await render();
    return {
      auroraMouth: aurora?.layers.some(l => l.mouth) ?? false,
      classicMouth: classic?.layers.some(l => l.mouth) ?? false,
      capAurora: captionOf(`mob_idle_${kind}`, k => speciesName(k, true), true),
      capClassic: captionOf(`mob_idle_${kind}`, k => speciesName(k, false), false),
      legacyAurora: captionOf('mob_idle_1', k => speciesName(k, true), true),
      legacyClassic: captionOf('mob_idle_1', k => speciesName(k, false), false),
      first, second,
    };
  });
  expect(result.auroraMouth).toBe(true);
  expect(result.classicMouth).toBe(false);
  expect(result.capAurora).toBe('Ivysaur chama');
  expect(result.capClassic).toBe('Ivysaur chama');
  expect(result.legacyAurora).toBe('Pikachu chama');
  expect(result.legacyClassic).toBe('Vuvu chama');
  expect(result.first).not.toBe(0);
  expect(result.first).toBe(result.second);
});
