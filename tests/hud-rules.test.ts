import { describe, expect, it } from 'vitest';
import {
  actionBarOpacity, bubbles, createHealthBlink, fills, foodShake, heartShake, hudParts, itemNameOpacity, pingBars, vignette } from '../packages/client/src/ui/hud-rules.js';

describe('HUD: que ícones acendem', () => {
  it('cada ícone vale dois pontos, com metades', () => {
    expect(fills(0)).toEqual(Array(10).fill('empty'));
    expect(fills(20)).toEqual(Array(10).fill('full'));
    expect(fills(19).slice(8)).toEqual(['full', 'half']);
    expect(fills(1).slice(0, 2)).toEqual(['half', 'empty']);
    expect(fills(7)).toEqual(['full', 'full', 'full', 'half', ...Array(6).fill('empty')]);
  });

  it('bolhas somem com o ar cheio e acendem a cada dois pontos', () => {
    expect([20, 19, 18, 12, 1, 0].map(bubbles)).toEqual([null, 10, 9, 6, 1, 0]);
  });

  it('Criativo esconde o status e Espectador também a barra rápida e a mira', () => {
    expect(hudParts(0)).toEqual({ hotbar: true, status: true, crosshair: true });
    expect(hudParts(1)).toEqual({ hotbar: true, status: false, crosshair: true });
    expect(hudParts(2)).toEqual({ hotbar: false, status: false, crosshair: false });
  });

  it('barras de ping pelas faixas do Java', () => {
    expect([-1, 0, 149, 150, 300, 600, 1000].map(pingBars)).toEqual([0, 5, 5, 4, 3, 2, 1]);
  });
});

describe('HUD: tempos e tremores', () => {
  it('a vida pisca 1 s depois do dano e guarda o que foi perdido', () => {
    const blink = createHealthBlink();
    expect(blink.step(20, 0)).toEqual({ flashing: false, previous: 20 });
    const frames = Array.from({ length: 24 }, (_, i) => blink.step(14, 100 + i));
    expect(frames.slice(0, 19).some(f => f.flashing)).toBe(true);
    expect(frames.slice(0, 19).some(f => !f.flashing)).toBe(true);
    expect(frames[10].previous).toBe(20);
    expect(frames[20]).toEqual({ flashing: false, previous: 14 });
  });

  it('corações tremem com 4 pontos ou menos; a fome, sem saturação', () => {
    const high = () => 0.99;
    expect(heartShake(5, high)).toEqual(Array(10).fill(0));
    expect(heartShake(4, high)).toEqual(Array(10).fill(1));
    expect(foodShake(20, 1, 61, high)).toEqual(Array(10).fill(0));
    expect(foodShake(20, 0, 61, high)).toEqual(Array(10).fill(1));
    expect(foodShake(20, 0, 62, high)).toEqual(Array(10).fill(0));
  });

  it('nome do item dura 2 s e o aviso, 3 s', () => {
    expect([0, 30, 35, 40, 99].map(itemNameOpacity)).toEqual([1, 1, 0.5, 0, 0]);
    expect([0, 40, 50, 60].map(actionBarOpacity)).toEqual([1, 1, 0.5, 0]);
  });
});

it('H-33: a vinheta some na luz e cresce no escuro', () => {
  expect([1.2, 1, 0.5, 0.08].map(vignette)).toEqual([0, 0, 0.5, 0.92]);
});
