import { expect, test, vi } from 'vitest';
import { safeStorage } from '../packages/client/src/storage.js';
import { createSettings } from '../packages/client/src/settings.js';

const KEY = 'marcocraft.settings';
function storage(initial?: string) {
  const data = new Map(initial === undefined ? [] : [[KEY, initial]]);
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); return true; },
    saved: () => JSON.parse(data.get(KEY) ?? 'null'),
  };
}

test.each([undefined, '{', 'null', '[]', '"texto"', '7'])('conteúdo gravado %s cai nos padrões', content => {
  expect(createSettings(storage(content)).values).toEqual({
    viewDist: 8, fov: 70, sens: 1, ao: true, clouds: true, particles: true, invertY: false, guiScale: 0,
    fovEffects: 1, viewBobbing: true, damageTilt: 1, vignette: true,
    brightness: 0.5, menuBlur: 5, panoramaSpeed: 1, hideSplash: false,
    touchScheme: 'toque', joystickSprint: true, perspectiveButton: false, touchSize: 1, touchOpacity: 1,
    captions: false, volumeMaster: 0.8, volumeMusic: 0.22, volumeBlocks: 1, volumeMobs: 0.85, volumePlayer: 1, volumeAmbient: 0.6, volumeUi: 0.75,
    chatVisible: true, chatOpacity: 1, chatBackground: 0.5, chatScale: 1,
    chatWidth: 320, chatHeightFocused: 180, chatHeightUnfocused: 90, chatLineSpacing: 0,
  });
});

test('descarta só as chaves inválidas e ajusta números aos limites', () => {
  const { values } = createSettings(storage(JSON.stringify({
    viewDist: 99, fov: '90', sens: 0, clouds: 'não', particles: false, guiScale: 2.4, intruso: 1,
  })));
  expect(values).toMatchObject({ viewDist: 12, fov: 70, sens: 0.1, clouds: true, particles: false, guiScale: 2 });
  expect(values).not.toHaveProperty('intruso');
});

test('o padrão do aparelho cede ao valor gravado pelo jogador', () => {
  expect(createSettings(storage(), { defaults: { viewDist: 5 } }).values.viewDist).toBe(5);
  expect(createSettings(storage('{"viewDist":10}'), { defaults: { viewDist: 5 } }).values.viewDist).toBe(10);
});

test('grava, avisa uma vez por mudança e para de avisar após cancelar', () => {
  const store = storage();
  const settings = createSettings(store);
  const listener = vi.fn();
  const cancel = settings.subscribe(listener);
  settings.set('fov', 200);
  settings.set('fov', 110);
  settings.set('fov', Number.NaN);
  expect(listener.mock.calls).toEqual([['fov', settings.values]]);
  expect(settings.values.fov).toBe(110);
  expect(createSettings(store).values.fov).toBe(110);
  cancel();
  settings.set('fov', 80);
  expect(listener).toHaveBeenCalledTimes(1);
});

test('valor da sessão não é gravado até o jogador mudar a mesma preferência', () => {
  const store = storage('{"viewDist":10}');
  const settings = createSettings(store, { session: { viewDist: 3 } });
  expect(settings.values.viewDist).toBe(3);
  settings.set('clouds', false);
  expect(store.saved()).toMatchObject({ viewDist: 10, clouds: false });
  settings.set('viewDist', 3);
  expect(store.saved().viewDist).toBe(3);
});

test('armazenamento cheio não impede a mudança na sessão', () => {
  const settings = createSettings(safeStorage(() => { throw new Error('bloqueado'); }));
  settings.set('sens', 2);
  expect(settings.values.sens).toBe(2);
});
