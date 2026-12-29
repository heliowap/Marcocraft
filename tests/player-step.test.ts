import { expect, it, vi } from 'vitest';
import { Input } from '../packages/client/src/input';
import { B, FLY_SPRINT_SPEED, PLAYER_HEIGHT, PLAYER_SNEAK_HEIGHT, WALK_SPEED, stepPlayer, TerrainGen, blockIndex } from '@blocaria/shared';
import { ClientPlayer } from '../packages/client/src/player';
import { KEY, newPlayer, type ServerPlayer } from '../packages/server/src/player';

const floor = (_x: number, y: number) => y === 0 ? B.STONE : B.AIR;
function start() {
  const { body } = newPlayer(1, {} as ServerPlayer['ws'], 'Ana');
  return { ...body, onGround: true, y: 1 };
}
const input = { keys: KEY.FWD | KEY.SPRINT, yaw: 0, hunger: 20 };

it('desce e volta pela trilha da seed 1337 ao soltar o controle logo depois de X=18', () => {
  const gen = new TerrainGen(1337);
  const chunks = [gen.generate(0, -4), gen.generate(1, -4)];
  const get = (x: number, y: number, z: number) => chunks[x >> 4].blocks[blockIndex(x & 15, y, z & 15)];
  let b = { ...start(), x: 11.5, y: 73, z: -52.5 };
  const advance = (keys: number) => {
    b = stepPlayer(b, { keys, yaw: Math.fround(-Math.PI / 2), hunger: 20 }, get).body;
  };
  for (let i = 0; i < 50 && b.x <= 18; i++) advance(KEY.FWD);
  for (let i = 0; i < 20; i++) advance(0);
  expect(b.y).toBe(71);
  for (let i = 0; i < 50 && b.x > 11.5; i++) advance(KEY.BACK);
  expect(b.x).toBeLessThanOrEqual(11.5);
  expect(b.y).toBe(73);
});

it('S-03: duplo toque em avançar até sete ticks, sem repetição automática', () => {
  const target = new EventTarget();
  vi.stubGlobal('window', target);
  vi.stubGlobal('document', target);
  vi.stubGlobal('localStorage', { getItem: () => null });
  vi.stubGlobal('HTMLElement', class {});
  try {
    const controls = new Input(target as HTMLCanvasElement);
    function key(type: string, timeStamp: number) {
      const event = Object.assign(new Event(type), { code: 'KeyW' });
      Object.defineProperty(event, 'timeStamp', { value: timeStamp });
      target.dispatchEvent(event);
    }
    key('keydown', 10);
    key('keyup', 30);
    key('keydown', 360);
    expect(controls.down('sprint')).toBe(true);
    key('keyup', 380);
    expect(controls.down('sprint')).toBe(false);
    key('keydown', 711);
    expect(controls.down('sprint')).toBe(false);
  } finally { vi.unstubAllGlobals(); }
});

it('S-08: saltos e previsão não dependem da frequência dos quadros', () => {
  function run(fps: number) {
    const world = { get: () => ({}), getBlock: floor };
    const input = { down: (key: string) => key === 'jump' || key === 'forward' };
    const player = new ClientPlayer(world as ConstructorParameters<typeof ClientPlayer>[0],
      { sendInput() {} } as ConstructorParameters<typeof ClientPlayer>[1], input as ConstructorParameters<typeof ClientPlayer>[2]);
    player.body = start();
    for (let i = 0; i < fps; i++) player.tick(1 / fps);
    expect(player.seq).toBe(20);
    return player.body;
  }
  expect(run(60)).toEqual(run(20));
  expect(run(144)).toEqual(run(30));
});

it('S-04/H-13: fome ou deslocamento para trás impedem a corrida', () => {
  for (const change of [{ hunger: 6 }, { keys: KEY.BACK | KEY.SPRINT }]) {
    let b = start();
    for (let i = 0; i < 50; i++) b = stepPlayer(b, { ...input, ...change }, floor).body;
    expect(Math.abs(b.vz)).toBeCloseTo(WALK_SPEED);
  }
  expect(stepPlayer(start(), { ...input, hunger: 7 }, floor).sprinting).toBe(true);
});

it('S-06: agacha na laje, só levanta ao sair de baixo do teto', () => {
  const low = (_x: number, y: number) => y === 1 ? B.SLAB_STONE : y === 3 ? B.STONE : B.AIR;
  const initial = { ...start(), y: 1.5 };
  const b = stepPlayer(initial, { ...input, keys: KEY.SNEAK }, low).body;
  expect(initial.height).toBe(PLAYER_HEIGHT);
  expect(b.height).toBe(PLAYER_SNEAK_HEIGHT);
  expect(stepPlayer(b, input, low).body.height).toBe(PLAYER_SNEAK_HEIGHT);
  expect(stepPlayer(b, input, floor).body.height).toBe(PLAYER_HEIGHT);
});

it('S-12/S-13: acelera em voo e desliga ao pousar, exceto em Montaria', () => {
  let b = { ...start(), flying: true, y: 5, onGround: false };
  for (let i = 0; i < 100; i++) b = stepPlayer(b, input, floor).body;
  expect(-b.vz).toBeCloseTo(FLY_SPRINT_SPEED);
  const down = { ...input, keys: KEY.SNEAK };
  expect(stepPlayer({ ...b, y: 1.01 }, down, floor).body.flying).toBe(false);
  expect(stepPlayer({ ...b, y: 2.11 }, { ...down, mounted: true }, floor).body.flying).toBe(true);
});
