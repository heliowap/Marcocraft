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
