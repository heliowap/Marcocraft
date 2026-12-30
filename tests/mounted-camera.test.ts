import { expect, it, vi } from 'vitest';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { B, MOB, MOBS, MOUNT_SPEED } from '@marcocraft/shared';
import { ClientPlayer } from '../packages/client/src/player';
import { createMounts } from '../packages/client/src/mounts';
import type { EntityView } from '../packages/client/src/entities';
import type { Renderer } from '../packages/client/src/renderer';

const WIDTH = 800;
const LAG_LIMIT = 1.5;

function flight(kind: number, solid = (_x: number, _y: number, _z: number) => false) {
  const world = { getBlock: (x: number, y: number, z: number) => solid(x, y, z) ? B.STONE : B.AIR };
  const player = new ClientPlayer(world as ConstructorParameters<typeof ClientPlayer>[0], null!, null!);
  const group = new Group();
  const camera = new PerspectiveCamera(70, 1, .05, 500);
  camera.rotation.order = 'YXZ';
  const entities = new Map([[1, { kind, group } as EntityView]]);
  vi.stubGlobal('document', { createElement: () => ({ setAttribute() {} }) });
  const mounts = createMounts({
    player, entities, renderer: { camera } as Renderer,
    helpRoot: { append() {} } as HTMLElement,
    isTouch: () => false, mountKey: () => 'R', sendCommand() {},
  });
  vi.unstubAllGlobals();
  player.body.flying = true;
  mounts.confirm(1);
  return { player, camera, group, mounts };
}

/** Projeta o ponto da sela (pés do cavaleiro, acima do pivô da Montaria). */
function saddleOnScreen(kind: number, group: Group, camera: PerspectiveCamera): [number, number] {
  const seat = MOBS[kind]!.mount!.seat;
  const point = new Vector3(group.position.x, group.position.y + seat, group.position.z);
  camera.updateMatrixWorld();
  const ndc = point.project(camera);
  return [ndc.x * WIDTH / 2, ndc.y * WIDTH / 2];
}

for (const kind of [MOB.PIRRE, MOB.BRASILHA]) {
  it.each([30, 60, 120])(`montaria ${kind} · sela estável com rede a 20 Hz e vídeo a %i Hz`, fps => {
    const { player, group, camera, mounts } = flight(kind);
    const screen: number[] = [];
    for (let frame = 0; frame < 2 * fps; frame++) {
      const time = frame / fps;
      // Voo lateral uniforme. PLAYER_STATE muda só uma vez a cada 50 ms.
      player.body.x = Math.floor(time * 20 + 1e-9) * .4;
      mounts.update(time * 1000, 1 / fps, false);
      if (frame >= fps) screen.push(saddleOnScreen(kind, group, camera)[0]);
    }
    // Oscilação horizontal em pixels numa janela de 800 px.
    const amplitude = Math.max(...screen) - Math.min(...screen);
    console.log(`[sela] modelo=${kind} ${fps}Hz amplitude=${amplitude.toFixed(3)}px`);
    expect(amplitude).toBeLessThan(1);
  });
}

for (const kind of [MOB.PIRRE, MOB.BRASILHA]) {
  it.each([60, 120])(`montaria ${kind} · cruzeiro regular a %i Hz: deslocamento real da câmera dentro de 5%% do passo ideal`, fps => {
    const { player, camera, mounts } = flight(kind);
    const tickStep = MOUNT_SPEED / 20; // 12,5 blocos/s confirmados a 20 Hz
    const ideal = MOUNT_SPEED / fps;
    let previous = camera.position.x;
    const steps: number[] = [];
    for (let frame = 0; frame < 2 * fps; frame++) {
      const time = frame / fps;
      player.body.x = Math.floor(time * 20 + 1e-9) * tickStep;
      mounts.update(time * 1000, 1 / fps, false);
      camera.updateMatrixWorld();
      if (frame >= fps) {
        steps.push(camera.position.x - previous);
        expect(camera.position.x).toBeLessThanOrEqual(player.body.x + 1e-9); // sem overshoot
        expect(player.body.x - camera.position.x).toBeGreaterThanOrEqual(-1e-9); // sem extrapolar
        expect(player.body.x - camera.position.x).toBeLessThanOrEqual(LAG_LIMIT + 1e-9);
      }
      previous = camera.position.x;
    }
    const min = Math.min(...steps), max = Math.max(...steps);
    const variation = Math.max(Math.abs(max - ideal), Math.abs(min - ideal));
    console.log(`[camera] modelo=${kind} ${fps}Hz min=${min.toFixed(5)} max=${max.toFixed(5)} ideal=${ideal.toFixed(5)} variação=${(variation / ideal * 100).toFixed(2)}%`);
    expect(min).toBeGreaterThan(0); // sem quadro parado em cruzeiro regular
    expect(variation).toBeLessThanOrEqual(ideal * 0.05 + 1e-9);
  });

  it(`montaria ${kind} · avanço contínuo entre estados de 20 Hz a 60 Hz, sem salto e com defasagem limitada`, () => {
    const fps = 60;
    const { player, group, camera, mounts } = flight(kind);
    let previousX = player.visualX;
    let minStep = Infinity, maxStep = 0, maxLag = 0;
    const screen: number[] = [];
    for (let frame = 0; frame < 2 * fps; frame++) {
      const time = frame / fps;
      player.body.x = Math.floor(time * 20 + 1e-9) * .4;
      mounts.update(time * 1000, 1 / fps, false);
      const x = player.visualX;
      if (frame < fps) { previousX = x; continue; }
      const step = x - previousX;
      previousX = x;
      minStep = Math.min(minStep, step);
      maxStep = Math.max(maxStep, step);
      const lag = player.body.x - x;
      maxLag = Math.max(maxLag, lag);
      // O ponto visual não ultrapassa o estado confirmado nem fica para trás além de poucos ticks.
      expect(step).toBeGreaterThan(0);
      expect(lag).toBeGreaterThanOrEqual(-1e-9);
      expect(lag).toBeLessThanOrEqual(LAG_LIMIT + 1e-9);
      screen.push(saddleOnScreen(kind, group, camera)[0]);
    }
    // Nenhum quadro parado (pausa de 50 ms do protocolo) nem salto visual.
    expect(minStep).toBeGreaterThan(1e-4);
    expect(maxStep).toBeLessThan(.5);
    expect(maxLag).toBeLessThanOrEqual(LAG_LIMIT + 1e-9);
    expect(Math.max(...screen) - Math.min(...screen)).toBeLessThan(1);
  });

  it(`montaria ${kind} · descida contínua entre estados de 20 Hz a 60 Hz, sem salto e com defasagem limitada`, () => {
    const fps = 60;
    const { player, group, camera, mounts } = flight(kind);
    let previousY = player.visualY;
    let minDrop = Infinity, maxDrop = 0, maxLag = 0;
    const screenY: number[] = [];
    for (let frame = 0; frame < 2 * fps; frame++) {
      const time = frame / fps;
      player.body.y = 80 - Math.floor(time * 20 + 1e-9) * .25;
      mounts.update(time * 1000, 1 / fps, false);
      const y = player.visualY;
      if (frame < fps) { previousY = y; continue; }
      const drop = previousY - y;
      previousY = y;
      minDrop = Math.min(minDrop, drop);
      maxDrop = Math.max(maxDrop, drop);
      const lag = player.body.y - y;
      maxLag = Math.max(maxLag, Math.abs(lag));
      expect(drop).toBeGreaterThan(0);
      expect(lag).toBeLessThanOrEqual(1e-9);
      expect(-lag).toBeLessThanOrEqual(LAG_LIMIT + 1e-9);
      expect(group.position.y).toBeCloseTo(y - MOBS[kind]!.mount!.seat, 10);
      screenY.push(saddleOnScreen(kind, group, camera)[1]);
    }
    expect(minDrop).toBeGreaterThan(1e-4);
    expect(maxDrop).toBeLessThan(.5);
    expect(maxLag).toBeLessThanOrEqual(LAG_LIMIT + 1e-9);
    expect(Math.max(...screenY) - Math.min(...screenY)).toBeLessThan(1);
  });
}

it('girar para a parede retrai a câmera no mesmo quadro, girar para o lado livre restaura a distância e desmontar devolve a visão', () => {
  const { player, camera, mounts } = flight(MOB.BRASILHA, x => x >= 2);
  for (let i = 0; i < 60; i++) mounts.update(i * 1000 / 60, 1 / 60, false);
  expect(camera.position.z).toBeCloseTo(4, 5);
  player.yaw = Math.PI / 2;
  mounts.update(1000, 1 / 60, false);
  expect(camera.rotation.y).toBeCloseTo(Math.PI / 2, 6);
  expect(camera.position.x).toBeLessThan(2);
  expect(camera.position.x).toBeGreaterThan(1.5);
  expect(camera.position.z).toBeCloseTo(0, 6);

  player.yaw = -Math.PI / 2;
  mounts.update(1000 + 1000 / 60, 1 / 60, false);
  expect(camera.rotation.y).toBeCloseTo(-Math.PI / 2, 6);
  expect(camera.position.x).toBeCloseTo(-4, 5);
  expect(camera.position.z).toBeCloseTo(0, 5);

  mounts.confirm(0);
  expect(player.camMode).toBe(0);
});

it('o teto encolhe a câmera no mesmo quadro em vez de atravessá-lo', () => {
  const { player, camera, mounts } = flight(MOB.PIRRE, (_x, y) => y >= 83);
  player.pitch = -0.8;
  mounts.update(0, 1 / 60, false);
  expect(camera.rotation.x).toBeCloseTo(-0.8, 6);
  expect(camera.position.y).toBeGreaterThan(player.visualEyeY);
  expect(camera.position.y).toBeLessThan(83);
});

it('cobre terceira pessoa traseira, terceira pessoa frontal e primeira pessoa', () => {
  const { player, camera, mounts } = flight(MOB.PIRRE);
  expect(player.camMode).toBe(1);
  mounts.update(0, 1 / 60, false);
  const eye = player.visualEyeY;
  expect(camera.position).toEqual(new Vector3(0, eye, 4));
  expect(camera.rotation.y).toBeCloseTo(0, 6);

  player.camMode = 2;
  mounts.update(1000 / 60, 1 / 60, false);
  expect(camera.position.x).toBeCloseTo(0, 6);
  expect(camera.position.y).toBeCloseTo(eye, 6);
  expect(camera.position.z).toBeCloseTo(-4, 6);
  expect(camera.rotation.y).toBeCloseTo(Math.PI, 6);

  player.camMode = 0;
  mounts.update(2 * 1000 / 60, 1 / 60, false);
  expect(camera.position.x).toBeCloseTo(0, 6);
  expect(camera.position.y).toBeCloseTo(eye, 6);
  expect(camera.position.z).toBeCloseTo(0, 6);
  expect(camera.rotation.y).toBeCloseTo(0, 6);
});

it('sob atraso o ponto visual para no último confirmado, sem extrapolar nem passar do alvo', () => {
  const { player, camera, mounts } = flight(MOB.PIRRE);
  player.body.x = 2;
  mounts.update(0, 1 / 60, false);
  for (let i = 0; i < 20; i++) mounts.update((i + 1) * 1000 / 60, 1 / 60, false);
  expect(player.visualX).toBe(2);
  expect(camera.position.x).toBeCloseTo(2, 10);
  for (let i = 0; i < 30; i++) mounts.update((i + 21) * 1000 / 60, 1 / 60, false);
  expect(player.visualX).toBe(2); // pausa longa: não extrapola
  expect(camera.position.x).toBeCloseTo(2, 10);
  // Confirmação atrasada de 5 ticks: defasagem limitada, sem ultrapassar o alvo.
  player.body.x = 2 + 5 * .625;
  mounts.update(2000, 1 / 60, false);
  expect(player.visualX).toBeLessThanOrEqual(player.body.x + 1e-9);
  expect(player.body.x - player.visualX).toBeLessThanOrEqual(LAG_LIMIT + 1e-9);
  for (let i = 0; i < 20; i++) {
    mounts.update(2000 + (i + 1) * 1000 / 60, 1 / 60, false);
    expect(player.visualX).toBeLessThanOrEqual(player.body.x + 1e-9);
  }
  expect(player.visualX).toBe(player.body.x);
});

it('oculta só a malha local da montaria quando a câmera entra nela, com histerese e restauração', () => {
  const { player, group, mounts } = flight(MOB.PIRRE, (_x, _y, z) => z >= 3);
  let time = 0;
  const advance = (frames = 20) => {
    for (let i = 0; i < frames; i++) {
      time += 1000 / 60;
      mounts.update(time, 1 / 60, false);
    }
  };
  advance(1);
  expect(group.visible).toBe(true);
  // Parede a ~0,4 bloco atrás: a câmera retrai para dentro da montaria e some só a malha local.
  player.body.z = 2.6;
  advance();
  expect(group.visible).toBe(false);
  // Histerese: continua oculta enquanto não sai da faixa de saída.
  player.body.z = 2;
  advance();
  expect(group.visible).toBe(false);
  player.body.z = 1;
  advance();
  expect(group.visible).toBe(true);
  // Desmontar restaura a malha mesmo se estava oculta.
  player.body.z = 2.6;
  advance();
  expect(group.visible).toBe(false);
  mounts.confirm(0);
  expect(group.visible).toBe(true);
});

it('um teletransporte descarta a transição visual do conjunto', () => {
  const { player, camera, group, mounts } = flight(MOB.BRASILHA);
  player.body.x = .4;
  mounts.update(16, .016, false);
  expect(player.visualX).toBeGreaterThan(0);
  expect(player.visualX).toBeLessThan(.4);

  player.body.x = 10;
  player.body.y = 100;
  player.body.z = -3;
  mounts.update(32, .016, false);
  expect(player.visualX).toBe(10);
  expect(player.visualY).toBe(100);
  expect(player.visualZ).toBe(-3);
  expect(group.position.x).toBeCloseTo(10, 10);
  expect(group.position.y).toBeCloseTo(100 - MOBS[MOB.BRASILHA]!.mount!.seat, 10);
  expect(group.position.z).toBeCloseTo(-3, 10);
  expect(camera.position.x).toBeCloseTo(10, 10);
});
