import { expect, it } from 'vitest';
import { B, PLAYER_EYE, REACH_DISTANCE, type WorldGetBlock } from '@blocaria/shared';
import { ClientPlayer } from '../packages/client/src/player';

const stairs: WorldGetBlock = (x, y) => y === 0 || (x === 1 && y === 1) ? B.STONE : B.AIR;

function player(getBlock = stairs, action = 'right'): ClientPlayer {
  const world = { get: () => ({}), getBlock } as unknown as ConstructorParameters<typeof ClientPlayer>[0];
  const net = { sendInput() {} } as unknown as ConstructorParameters<typeof ClientPlayer>[1];
  const input = { down: (key: string) => key === action } as ConstructorParameters<typeof ClientPlayer>[2];
  const client = new ClientPlayer(world, net, input);
  Object.assign(client.body, { x: 0.65, y: 1, z: 0.5, vx: 4, onGround: true });
  return client;
}

function visualEye(client: ClientPlayer): number {
  // A oscilação de caminhada é separada da suavização de degraus.
  return client.cameraPos()[1] - Math.sin(client.bobPhase) * 0.05;
}

it('amortece apenas a câmera enquanto o corpo sobe o degrau imediatamente', () => {
  const client = player();
  const before = visualEye(client);
  client.tick(0.05);
  expect(client.body.y).toBe(2);
  expect(client.eyeY).toBe(2 + PLAYER_EYE);
  expect(visualEye(client)).toBeCloseTo(before);
  client.advanceCamera(0.06);
  const during = visualEye(client);
  expect(during).toBeGreaterThan(before);
  expect(during).toBeLessThan(client.eyeY);
  client.advanceCamera(1);
  expect(visualEye(client)).toBeCloseTo(client.eyeY);
});

it('chega à mesma altura visual após o mesmo tempo com intervalos variáveis', () => {
  const regular = player(), irregular = player();
  regular.tick(0.05);
  irregular.tick(0.05);
  for (let i = 0; i < 16; i++) regular.advanceCamera(0.015);
  for (const dt of [0.1, 0.012, 0.041, 0.019, 0.048, 0.02]) irregular.advanceCamera(dt);
  expect(visualEye(irregular)).toBeCloseTo(visualEye(regular), 12);
});

it('limita a subida a menos de meio bloco no primeiro quadro de 100 ms', () => {
  const client = player();
  client.tick(0.05);
  const before = visualEye(client);
  client.advanceCamera(0.1);
  expect(visualEye(client) - before).toBeCloseTo(0.45);
});

it('repetir uma previsão não reinicia ou duplica o amortecimento do degrau', () => {
  const client = player();
  client.tick(0.05);
  client.advanceCamera(0.06);
  const before = visualEye(client);
  client.reconcile(0.65, 1, 0.5, 4, 0, 0, 0);
  expect(client.body.y).toBe(2);
  expect(visualEye(client)).toBeCloseTo(before, 12);
  client.advanceCamera(0.02);
  expect(visualEye(client)).toBeGreaterThan(before);
});

it('não recua visualmente com a correção breve de um degrau ainda pendente', () => {
  const client = player();
  client.tick(0.05);
  client.advanceCamera(0.06);
  const before = visualEye(client);
  client.reconcile(0.4, 1, 0.5, 0, 0, 0, 0);
  expect(client.body.y).toBe(1);
  client.advanceCamera(0.04);
  expect(visualEye(client)).toBeCloseTo(before, 12);
  client.reconcile(0.85, 2, 0.5, 0, 0, 0, 1);
  expect(visualEye(client)).toBeCloseTo(before, 12);
  client.advanceCamera(0.04);
  expect(visualEye(client)).toBeGreaterThan(before);
});

it('acompanha saltos e teletransportes sem amortecimento de degrau', () => {
  const jumping = player(stairs, 'jump');
  jumping.tick(0.05);
  expect(jumping.body.onGround).toBe(false);
  expect(visualEye(jumping)).toBeCloseTo(jumping.eyeY);

  const teleported = player();
  teleported.tick(0.05);
  teleported.reconcile(30, 10, 30, 0, 0, 0, 1);
  expect(visualEye(teleported)).toBeCloseTo(teleported.eyeY);
});

it('mantém a câmera fora do teto em uma correção para um piso mais baixo', () => {
  const client = player((x, y, z) => x === 0 && y === 3 ? B.STONE : stairs(x, y, z));
  Object.assign(client.body, { x: 1.4, y: 2 });
  client.reconcile(0.5, 1, 0.5, 0, 0, 0, 0);
  expect(client.cameraPos()[1]).toBeLessThan(3);
  expect(client.cameraPos()[1]).toBeGreaterThan(client.eyeY);
});

it('para a câmera em terceira pessoa antes da parede e não recua pelo lado oposto', () => {
  const client = player((_x, y, z) => y === 0 || (y === 2 && z === 1) ? B.STONE : B.AIR);
  client.camMode = 1;
  client.body.z = 0.55;
  expect(client.cameraPos()[2]).toBeCloseTo(0.8);
  client.body.z = 0.95;
  expect(client.cameraPos()[2]).toBe(0.95);
});

it.each([B.WATER_0, B.LAVA_0])('pode mirar no bloco fonte %i sem mirar no fluxo', source => {
  const client = player((_x, y, z) => y !== 2 ? B.AIR : z === -1 ? source + 1 : z === -2 ? source : z === -3 ? B.STONE : B.AIR);
  expect(client.rayHit()?.z).toBe(-3);
  expect(client.rayHit(REACH_DISTANCE, true)?.z).toBe(-2);
});

it('mira na mesma altura da câmera enquanto sobe um degrau', () => {
  const client = player((x,y,z) => z === -2 ? B.STONE : stairs(x,y,z));
  client.tick(0.05);
  client.advanceCamera(0.025);
  expect(client.rayHit()?.y).toBe(Math.floor(client.cameraPos()[1]));
  expect(client.rayHit()?.y).toBe(2);
  client.advanceCamera(1);
  expect(client.rayHit()?.y).toBe(3);
});

it('parado, corrige aos poucos até o menor desvio da posição do servidor', () => {
  // Um quadro entre o teleporte e o aviso de voo derruba o corpo menos que o limite de correção.
  const client = player(() => B.AIR, '');
  Object.assign(client.body, { x: 0.5, y: 66.72, z: 0.5, vx: 0, onGround: false, flying: true });
  client.reconcile(0.5, 67, 0.5, 0, 0, 0, client.seq);
  expect(client.body.y).toBeGreaterThan(66.72);
  expect(client.body.y).toBeLessThan(67);
  for (let i = 0; i < 40; i++) {
    client.tick(0.05);
    client.reconcile(0.5, 67, 0.5, 0, 0, 0, client.seq);
  }
  expect(client.body).toMatchObject({ x: 0.5, y: 67, z: 0.5 });
});

it.each([
  ['o jogador anda', 'right', 4, 0],
  ['o servidor ainda freia', '', 0, 2],
])('não puxa a previsão enquanto %s', (_, action, clientSpeed, serverSpeed) => {
  const client = player(() => B.AIR, action);
  Object.assign(client.body, { x: 0.5, y: 67, vx: clientSpeed, flying: true });
  client.tick(0.05);
  const { x } = client.body;
  client.reconcile(x - 0.2, 67, 0.5, serverSpeed, 0, 0, client.seq);
  expect(client.body.x).toBe(x);
});
