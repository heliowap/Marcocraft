import { expect, test } from 'vitest';
import { ViewEffects } from '../packages/client/src/view-effects.js';
import { ArmSwing, crumbsDue, swimStroke, turnBody } from '../packages/client/src/body-motion.js';

const still = { sprinting: false, flying: false, onGround: true, speed: 0 };
const run = (effects: ViewEffects, motion: Partial<typeof still>, seconds: number, fps: number) => {
  for (let i = 0; i < seconds * fps; i++) effects.step(1 / fps, { ...still, ...motion });
};

test('correr alarga a visão aos poucos e do mesmo jeito em qualquer taxa de quadros', () => {
  const slow = new ViewEffects(), fast = new ViewEffects();
  run(slow, { sprinting: true }, 0.2, 20);
  run(fast, { sprinting: true }, 0.2, 120);
  expect(slow.fovScale(1)).toBeCloseTo(fast.fovScale(1), 6);
  expect(slow.fovScale(1)).toBeGreaterThan(1.1);
  expect(slow.fovScale(1)).toBeLessThan(1.15);
  expect(slow.fovScale(0)).toBe(1);
  run(slow, {}, 1, 20);
  expect(slow.fovScale(1)).toBeCloseTo(1, 4);
});

test('o balanço cresce andando, para no ar e some parado', () => {
  const effects = new ViewEffects();
  run(effects, { speed: 4.317 }, 1, 60);
  expect(Math.hypot(effects.bob.x, effects.bob.y)).toBeGreaterThan(0.02);
  run(effects, { speed: 4.317, onGround: false }, 1, 60);
  expect(Math.hypot(effects.bob.x, effects.bob.y)).toBeLessThan(0.001);
});

test('a inclinação do dano aponta para o agressor e repete o último lado sem agressor', () => {
  const effects = new ViewEffects();
  effects.hurt(null);
  effects.step(0.1, still);
  const left = effects.tilt(1);
  // Agressor à esquerda (+90°): a cena gira em volta do eixo de profundidade.
  expect(Math.abs(left.axisX)).toBeLessThan(1e-9);
  expect(left.axisZ).toBeCloseTo(1);
  expect(left.angle).not.toBe(0);
  effects.hurt(0);
  effects.hurt(null);
  expect(effects.tilt(1).axisX).toBeCloseTo(-1);
  effects.step(0.5, still);
  expect(effects.tilt(1).angle).toBeCloseTo(0);
  effects.hurt(0); effects.step(0.1, still);
  expect(effects.tilt(0).angle).toBeCloseTo(0);
});

test('o braço só recomeça o golpe a partir da metade', () => {
  const arm = new ArmSwing();
  expect(arm.start()).toBe(true);
  arm.advance(0.1);
  expect(arm.start()).toBe(false);
  arm.advance(0.05);
  expect(arm.start()).toBe(true);
  arm.advance(0.3);
  expect(arm.progress).toBe(0);
});

test('o corpo segue o passo e nunca fica a mais de 50° da cabeça', () => {
  let body = 0;
  for (let i = 0; i < 60; i++) body = turnBody(body, 0, 0, 0, false, 1 / 60);
  expect(body).toBe(0);
  body = turnBody(0, 2, 0, 0, false, 1 / 60);
  expect(2 - body).toBeCloseTo(50 * Math.PI / 180);
  // De lado para a direita (+X), olhando para o Norte.
  body = 0;
  for (let i = 0; i < 60; i++) body = turnBody(body, 0, 0.07, 0, false, 1 / 60);
  expect(body).toBeCloseTo(-50 * Math.PI / 180, 2);
});

test('migalhas saem durante a refeição e em dobro no fim, sem depender dos quadros', () => {
  const total = (step: number) => {
    let count = 0;
    for (let t = 0; t < 32; t += step) count += crumbsDue(t, t + step);
    return count;
  };
  expect(crumbsDue(0, 7)).toBe(0);
  expect(crumbsDue(7, 8)).toBe(5);
  expect(total(1)).toBe(total(0.25));
  expect(crumbsDue(31, 32)).toBe(16);
});

test('S-16: a braçada não dá saltos ao mudar de fase nem ao recomeçar', () => {
  for (let phase = 0; phase < 52; phase += 0.1) {
    const a = swimStroke(phase), b = swimStroke(phase + 0.1);
    expect(Math.abs(a.x - b.x)).toBeLessThan(0.06);
    expect(Math.abs(a.z - b.z)).toBeLessThan(0.06);
  }
});
