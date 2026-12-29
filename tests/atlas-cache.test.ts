import { expect, it, vi } from 'vitest';
import { setAtlasCanvas, tileUrl } from '../packages/client/src/atlas';

it('codifica um PNG por textura e invalida ao trocar o atlas', () => {
  const drawImage = vi.fn();
  const toDataURL = vi.fn(() => 'data:image/png;base64,AAAA');
  vi.stubGlobal('document', {
    createElement: () => ({ getContext: () => ({drawImage}), toDataURL }),
  });
  try {
    const atlas = {} as HTMLCanvasElement;
    setAtlasCanvas(atlas);
    for (let i = 0; i < 100; i++) tileUrl(17);
    expect(toDataURL).toHaveBeenCalledTimes(1);
    tileUrl(18);
    expect(toDataURL).toHaveBeenCalledTimes(2);
    const next = {} as HTMLCanvasElement;
    setAtlasCanvas(next);
    tileUrl(17);
    expect(toDataURL).toHaveBeenCalledTimes(3);
    expect(drawImage.mock.lastCall?.[0]).toBe(next);
  } finally {
    vi.unstubAllGlobals();
  }
});
