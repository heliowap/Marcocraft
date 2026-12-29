import { expect, test } from 'vitest';
import { createTerrainGate, TERRAIN_STALL_MS } from '../packages/client/src/terrain-gate.js';

/** Quadros de 50 ms com o mesmo estado; devolve a primeira decisão diferente de esperar e quando saiu. */
function hold(gate: ReturnType<typeof createTerrainGate>, state: Parameters<typeof gate>[0], limit = 60_000) {
  for (let t = 0; t <= limit; t += 50) {
    const next = gate(state, 50);
    if (next !== 'wait') return [next, t];
  }
  return ['wait', limit];
}

test('com a área pronta entra na hora', () => {
  expect(createTerrainGate()({ done: 1, ground: true, activity: 18 }, 16)).toBe('enter');
});

test('parado com chão sob o jogador, entra com o que há; sem chão, desiste', () => {
  expect(hold(createTerrainGate(), { done: 5 / 9, ground: true, activity: 10 })).toEqual(['enter', TERRAIN_STALL_MS]);
  expect(hold(createTerrainGate(), { done: 0, ground: false, activity: 0 })).toEqual(['fail', TERRAIN_STALL_MS]);
});

test('rede lenta que ainda progride não esgota a espera, nem a aba oculta', () => {
  const gate = createTerrainGate();
  for (let activity = 0; activity < 8; activity++) {
    expect(hold(gate, { done: activity / 18, ground: false, activity }, TERRAIN_STALL_MS - 100)[0]).toBe('wait');
  }
  expect(gate({ done: .5, ground: false, activity: 9 }, 16)).toBe('wait');
  expect(gate({ done: .5, ground: false, activity: 9 }, 600_000)).toBe('wait');
});
