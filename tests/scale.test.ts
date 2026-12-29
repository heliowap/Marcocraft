import { expect, test } from 'vitest';
import { guiScale } from '../packages/client/src/ui/scale.js';

const desktop = (width: number, height: number, preference = 0) => guiScale({ width, height, preference, touch: false });
const touch = (width: number, height: number, preference = 0) => guiScale({ width, height, preference, touch: true });

test.each([
  [320, 240, 1], [639, 480, 1], [640, 479, 1], [640, 480, 2], [854, 480, 2],
  [1280, 720, 3], [1366, 768, 3], [1920, 1080, 4], [2560, 1440, 6], [200, 100, 1],
])('automática em %i×%i é %i', (width, height, scale) => {
  expect(desktop(width, height)).toEqual({ scale, max: scale });
});

test('a preferência manual vale até o máximo da tela', () => {
  expect(desktop(1920, 1080, 2)).toEqual({ scale: 2, max: 4 });
  expect(desktop(1920, 1080, 9)).toEqual({ scale: 4, max: 4 });
  expect(desktop(640, 480, 4).scale).toBe(2);
});

test('no toque a automática é fracionária e não muda ao girar a tela', () => {
  expect(touch(844, 390).scale).toBeGreaterThanOrEqual(1.5);
  expect(touch(844, 390).scale).toBeLessThanOrEqual(2);
  expect(touch(390, 844)).toEqual(touch(844, 390));
  expect(touch(200, 150).scale).toBe(1);
  expect(touch(844, 390, 1).scale).toBe(1);
  expect(touch(844, 390, 5).scale).toBe(touch(844, 390).max);
});
