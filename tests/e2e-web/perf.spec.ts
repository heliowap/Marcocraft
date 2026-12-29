import { test, expect } from '@playwright/test';
import { join as joinGame } from './helpers.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ART = join(dirname(fileURLToPath(import.meta.url)), '.artifacts');

// mede depois de malha estabilizar: fps, frame ms, draw calls, tris, mesh ms
test('perf snapshot', async ({ page }) => {
  test.setTimeout(120_000);
  await joinGame(page, { name: 'PerfProbe' });
  // Confirma a fila de iluminação, a fila de malhas e os workers antes da medição.
  await page.waitForFunction(() => {
    const b = (window as any).__marcocraft;
    return b.world.chunks.size > 10 && b.meshIdle && b.renderer.meshes.size > 5;
  }, null, { timeout: 60_000, polling: 250 });

  const before = await page.evaluate(() => {
    const b = (window as any).__marcocraft;
    return { frames: b.perf.frames, frameMsSum: b.perf.frameMsSum, meshJobs: b.perf.meshJobs, meshMsSum: b.perf.meshMsSum, meshMsMax: b.perf.meshMsMax };
  });
  await page.waitForTimeout(5000);
  const out = await page.evaluate((prev) => {
    const b = (window as any).__marcocraft;
    const r = b.renderer.renderer.info.render;
    const frames = b.perf.frames - prev.frames;
    return {
      fps: +(b.fps).toFixed(1),
      frames5s: frames,
      frameMsAvg: +((b.perf.frameMsSum - prev.frameMsSum) / Math.max(1, frames)).toFixed(2),
      frameMsMax: +b.perf.frameMsMax.toFixed(2),
      meshJobs: b.perf.meshJobs,
      meshMsAvg: +((b.perf.meshMsSum - prev.meshMsSum) / Math.max(1, b.perf.meshJobs - prev.meshJobs)).toFixed(2),
      meshMsAvgAll: +(b.perf.meshMsSum / Math.max(1, b.perf.meshJobs)).toFixed(2),
      meshMsMax: +prev.meshMsMax.toFixed(2),
      drawCalls: r.calls,
      triangles: r.triangles,
      meshes: b.renderer.meshes.size,
      chunks: b.world.chunks.size,
      staleDropped: b.perf.meshStaleDropped,
    };
  }, before);
  console.log('PERF', JSON.stringify(out));
  mkdirSync(ART, { recursive: true });
  writeFileSync(join(ART, `perf-${process.env.PERF_LABEL ?? 'run'}.json`), JSON.stringify(out, null, 2));
  expect(out.frames5s).toBeGreaterThan(10);
});
