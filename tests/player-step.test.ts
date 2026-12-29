import { expect, it, vi } from 'vitest';
import { Input } from '../packages/client/src/input';
import { B, ITEM, PLAYER_HEIGHT, PLAYER_SNEAK_HEIGHT, stepPlayer, TerrainGen, blockIndex } from '@marcocraft/shared';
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
    const input = { down: (key: string) => key === 'jump' || key === 'forward', hit: () => false };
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
    let step = stepPlayer(start(), { ...input, ...change }, floor);
    for (let i = 0; i < 50; i++) step = stepPlayer(step.body, { ...input, ...change }, floor);
    expect(step.distance * 20).toBeCloseTo(4.317, 2);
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
  let distance = 0;
  for (let i = 0; i < 200; i++) ({ body: b, distance } = stepPlayer(b, input, floor));
  expect(distance * 20).toBeCloseTo(21.6, 2);
  const down = { ...input, keys: KEY.SNEAK };
  expect(stepPlayer({ ...b, y: 1.01 }, down, floor).body.flying).toBe(false);
  expect(stepPlayer({ ...b, y: 2.11 }, { ...down, seat: 1.1 }, floor).body.flying).toBe(true);
});

function predicted(keys: string[]) {
  const world = { get: () => ({}), getBlock: floor };
  let doubleTap = true;
  const controls = { down: (key: string) => keys.includes(key) && (key !== 'sprint' || doubleTap), endSprint: () => { doubleTap = false; } };
  const net = { sendInput() {} };
  const player = new ClientPlayer(world as unknown as ConstructorParameters<typeof ClientPlayer>[0],
    net as unknown as ConstructorParameters<typeof ClientPlayer>[1], controls as unknown as ConstructorParameters<typeof ClientPlayer>[2]);
  player.body = start();
  const advance = (ticks: number) => { for (let i = 0; i < ticks; i++) player.tick(0.05); };
  return { player, advance, sprinting: () => doubleTap };
}

it('S-04: comer ou acertar correndo encerra a corrida por duplo toque', () => {
  const eating = predicted(['forward', 'sprint']);
  eating.player.hunger = 10;
  eating.advance(5);
  expect(eating.sprinting()).toBe(true);
  eating.player.using = true;
  eating.advance(1);
  expect(eating.sprinting()).toBe(false);

  const hitting = predicted(['forward', 'sprint']);
  hitting.advance(5);
  const { vz } = hitting.player.body;
  hitting.player.attack(0);
  expect(hitting.sprinting()).toBe(false);
  expect(hitting.player.body.vz).toBeCloseTo(vz * 0.6);
});

it('S-73: a lentidão dura enquanto o uso durar', () => {
  const { player, advance } = predicted(['forward']);
  const walked = () => { const z = player.body.z; advance(1); return (z - player.body.z) * 20; };
  player.hunger = 10;
  player.using = true;
  advance(10);
  expect(walked()).toBeLessThan(1);
  player.using = false;
  advance(20);
  expect(walked()).toBeCloseTo(4.317, 1);
});

it('S-63: a Carga do cliente zera ao atacar e ao trocar de item, não de slot', () => {
  const { player } = predicted([]);
  const hold = (itemId: number, ticks: number) => { for (let i = 0; i < ticks; i++) player.hold(itemId, 0.05); };
  hold(ITEM.ESP_FER, 1);
  expect(player.charge(ITEM.ESP_FER)).toBe(1);
  player.hotbarSlot = 3;
  player.tick(0.05);
  hold(ITEM.ESP_FER, 1);
  expect(player.charge(ITEM.ESP_FER)).toBe(1);
  hold(0, 1);
  expect(player.charge(0)).toBe(0);
  hold(0, 5);
  expect(player.charge(0)).toBe(1);
  player.attack(0);
  expect(player.charge(0)).toBe(0);
});

it('S-63: montado, sem previsão, a Carga continua a encher', () => {
  const { player } = predicted([]);
  player.hold(0, 0.05);
  player.attack(0);
  for (let i = 0; i < 5; i++) { player.steer(0.05); player.hold(0, 0.05); }
  expect(player.charge(0)).toBe(1);
});
