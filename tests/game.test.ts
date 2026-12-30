import { describe, it, expect } from 'vitest';
import {
  B, ITEM, findRecipe, smeltResult, RECIPES,
  computeChunkLight, stepBody, stepPlayer, PLAYER_KEYS, type PhysicsBody, isCollidable, blockDef,
} from '../packages/shared/src/index.js';
import { runMesh } from '../packages/client/src/meshworker.js';

// ---- crafting --------------------------------------------------------------

describe('crafting', () => {
  it('shapeless: tronco -> 4 tábuas', () => {
    const r = findRecipe([B.LOG_TRAU, 0, 0, 0], 2, 2);
    expect(r?.result).toBe(B.PLANKS_TRAU);
    expect(r?.resultCount).toBe(4);
  });
  it('shaped 3x3: picareta de pedra', () => {
    const grid = [B.COBBLE, B.COBBLE, B.COBBLE, 0, ITEM.GRAVETO, 0, 0, ITEM.GRAVETO, 0];
    const r = findRecipe(grid, 3, 3);
    expect(r?.result).toBe(ITEM.PIC_PED);
  });
  it('shaped respeita necessidade de mesa (2x2 não crafta picareta)', () => {
    const r = findRecipe([B.COBBLE, B.COBBLE, 0, ITEM.GRAVETO], 2, 2);
    expect(r?.result).not.toBe(ITEM.PIC_PED);
  });
  it('fornalha: pedregulho -> pedra, minério de ferro -> ferro', () => {
    expect(smeltResult(B.COBBLE)?.out).toBe(B.STONE);
    expect(smeltResult(B.ORE_IRON)?.out).toBe(ITEM.FERRO);
  });
  it('receitas têm ids únicos e resultado válido', () => {
    const ids = new Set(RECIPES.map(r => r.id));
    expect(ids.size).toBe(RECIPES.length);
    for (const r of RECIPES) expect(r.result).toBeGreaterThan(0);
  });
});

// ---- iluminação voxel --------------------------------------------------------

describe('iluminação voxel', () => {
  const idx = (x: number, y: number, z: number) => (y * 16 + z) * 16 + x;
  const fill = (world: (x: number, y: number, z: number) => number) =>
    Uint16Array.from({ length: 16 * 16 * 256 }, (_, i) => world(i % 16, i >> 8, (i >> 4) % 16));

  it('céu aberto ilumina tudo com 15', () => {
    const l = computeChunkLight(fill(() => B.AIR));
    expect(l.sky.every(v => v === 15)).toBe(true);
  });
  it('bloco opaco no topo bloqueia a luz do céu', () => {
    const l = computeChunkLight(fill((x, y) => (y === 200 ? B.STONE : B.AIR)));
    expect(l.sky[idx(3, 201, 3)]).toBe(15);
    expect(l.sky[idx(3, 199, 3)]).toBe(0);
  });
  it('a luz do céu entra por baixo de uma cobertura, um nível a menos por bloco', () => {
    const l = computeChunkLight(fill((x, y) => (y === 200 && x < 12 || y === 100 ? B.STONE : B.AIR)));
    expect([12, 11, 8, 0].map(x => l.sky[idx(x, 150, 5)])).toEqual([15, 14, 11, 3]);
  });
  it('tocha propaga luz de bloco com decaimento', () => {
    expect(computeChunkLight(fill((x, y) => (y === 50 ? B.STONE : B.AIR))).blk.every(v => v === 0)).toBe(true);
    const l = computeChunkLight(fill((x, y, z) => y === 50 ? B.STONE : x === 8 && y === 51 && z === 8 ? B.TORCH : B.AIR));
    const src = l.blk[idx(8, 51, 8)];
    expect(src).toBeGreaterThan(10);
    expect(l.blk[idx(8, 58, 8)]).toBe(src - 7);
    expect(l.blk[idx(5, 51, 6)]).toBe(src - 5);
  });
  it('a luz do vizinho entra pela divisa em qualquer altura, vinda dos quatro lados', () => {
    const dark = fill((x, y) => (y === 200 ? B.STONE : B.AIR));
    const lit = () => ({ sky: new Uint8Array(65536), blk: new Uint8Array(65536) });
    // Célula acesa no vizinho e a primeira daqui: oeste, leste, norte e sul.
    const edges = [[15, 7, 0, 7], [0, 7, 15, 7], [7, 15, 7, 0], [7, 0, 7, 15]];
    edges.forEach(([fx, fz, x, z], side) => {
      for (const y of [40, 41, 42, 43]) {
        const from = lit();
        from.blk[idx(fx, y, fz)] = 10;
        const { blk } = computeChunkLight(dark, [0, 1, 2, 3].map(i => i === side ? from : undefined));
        expect([blk[idx(x, y, z)], blk[idx(x, y + 1, z)]], `${side} ${y}`).toEqual([9, 8]);
      }
    });
  });
});

// ---- física AABB -------------------------------------------------------------

describe('física AABB', () => {
  function flatWorld(floorY: number) {
    return (x: number, y: number, z: number) => (y < floorY ? B.STONE : B.AIR);
  }
  function body(x: number, y: number, z: number) {
    return { x, y, z, vx: 0, vy: 0, vz: 0, width: 0.6, height: 1.8, onGround: false, flying: false, inWater: false, onLadder: false, noClip: false, wasInWater: false };
  }

  it('cai e para no chão', () => {
    const get = flatWorld(60);
    const b = body(8.5, 65, 8.5);
    for (let i = 0; i < 200; i++) stepBody(get, b, 1 / 20, 0, 0);
    expect(b.y).toBeCloseTo(60, 1);
    expect(b.onGround).toBe(true);
  });
  it('anda e para na parede', () => {
    const get = (x: number, y: number, z: number) => (y < 60 || (x === 11 && y < 63) ? B.STONE : B.AIR);
    const b = body(8.5, 60, 8.5);
    for (let i = 0; i < 100; i++) stepBody(get, b, 1 / 20, 4, 0);
    expect(b.x).toBeLessThan(11.6); // face da parede em 11 - metade da largura (~0.3)
    expect(b.x).toBeGreaterThan(10);
  });
  const press = (get: (x: number, y: number, z: number) => number, b: ReturnType<typeof body>, keys: number, ticks = 1) => {
    let next: PhysicsBody = b;
    for (let i = 0; i < ticks; i++) next = stepPlayer(next, { keys, yaw: 0, hunger: 20 }, get).body;
    return next;
  };
  it('pula quando no chão, não pula no ar', () => {
    const get = flatWorld(60);
    const ground = press(get, body(8.5, 60, 8.5), 0); // assenta
    expect(ground.onGround).toBe(true);
    const rising = press(get, ground, PLAYER_KEYS.JUMP);
    expect(rising.y).toBeGreaterThan(60.4);
    expect(press(get, rising, PLAYER_KEYS.JUMP).vy).toBeLessThan(rising.vy); // já no ar
  });
  it('isCollidable: pedra sim, ar não', () => {
    expect(isCollidable(B.STONE)).toBe(true);
    expect(isCollidable(B.AIR)).toBe(false);
  });
  it('sneak não cai da borda andando em +x (regressão eixo-X)', () => {
    // chão até x<=10; a partir de x=11 é queda
    const get = (x: number, y: number, z: number) => (y < 60 && x < 11 ? B.STONE : B.AIR);
    const b = press(get, body(10.5, 60, 8.5), PLAYER_KEYS.RIGHT | PLAYER_KEYS.SNEAK, 100);
    expect(b.x).toBeLessThanOrEqual(11.3); // a caixa ainda toca o último bloco
    expect(b.y).toBe(60); // não caiu
    // controle: sem agachar, cai normalmente
    const b2 = press(get, body(10.5, 60, 8.5), PLAYER_KEYS.RIGHT, 100);
    expect(b2.y).toBeLessThan(60);
    expect(b2.x).toBeGreaterThan(11);
  });
});

// ---- greedy meshing ----------------------------------------------------------

describe('greedy meshing', () => {
  const PW = 18, PH = 256;
  function meshJob(blockId: number, yTop: number) {
    const blocks = new Uint16Array(PW * PH * PW);
    const sky = new Uint8Array(PW * PH * PW).fill(15);
    const blk = new Uint8Array(PW * PH * PW);
    const biomes = new Uint8Array(256);
    const bioCols = Array.from({ length: PW * PW }, () => ({ g: [0.5, 0.7, 0.3], l: [0.4, 0.6, 0.2], w: [0.2, 0.4, 0.8] }));
    for (let y = 0; y <= yTop; y++)
      for (let z = 0; z < PW; z++)
        for (let x = 0; x < PW; x++)
          blocks[(y * PW + z) * PW + x] = blockId;
    return { cx: 0, cz: 0, blocks, sky, blk, biomes, bioCols };
  }

  it('chão plano gera faces no topo e lados', () => {
    const m = runMesh(meshJob(B.STONE, 50));
    expect(m.opaque.count).toBeGreaterThan(0);
    const faces = m.opaque.count / 4;
    expect(faces).toBeGreaterThanOrEqual(2); // topo + base (laterais mescladas)
    expect(faces).toBeLessThan(256);
  });
  it('chunk vazio não gera geometria', () => {
    const m = runMesh(meshJob(B.AIR, 0));
    expect(m.opaque.count + m.cutout.count + m.trans.count).toBe(0);
  });
  it('índices válidos e sem NaN', () => {
    const m = runMesh(meshJob(B.STONE, 40));
    for (const v of m.opaque.pos) expect(Number.isFinite(v)).toBe(true);
    for (const i of m.opaque.idx) { expect(i).toBeGreaterThanOrEqual(0); expect(i).toBeLessThan(m.opaque.count); }
    for (let i = 0; i < m.opaque.light.length; i += 2) { expect(m.opaque.light[i]).toBeGreaterThanOrEqual(0); expect(m.opaque.light[i]).toBeLessThanOrEqual(15); expect(m.opaque.light[i + 1]).toBeLessThanOrEqual(15); }
  });
  it('greedy combina faces coplanares (menos quads que 1/face)', () => {
    const m = runMesh(meshJob(B.STONE, 50));
    const quads = m.opaque.count / 4;
    const exposed = 16 * 16 + 4 * 16 * 51; // topo + laterais, face-a-face
    expect(quads).toBeLessThan(exposed / 4);
  });
  it('preserva a oclusão de cada canto de uma face parcialmente sombreada', () => {
    const job = meshJob(B.AIR, 0);
    for (const [x, y, z] of [[5, 70, 5], [4, 71, 5], [5, 71, 4]]) {
      job.blocks[(y * PW + z + 1) * PW + x + 1] = B.STONE;
    }
    const { opaque } = runMesh(job);
    const top = [5, 71, 5, 6, 71, 5, 6, 71, 6, 5, 71, 6];
    const vertex = Array.from({ length: opaque.count / 4 }, (_, quad) => quad * 4)
      .find(index => top.every((coordinate, i) => opaque.pos[index * 3 + i] === coordinate));
    expect(vertex).toBeDefined();
    expect(opaque.ao.slice(vertex!, vertex! + 4)).toEqual([0, 2, 3, 2]);
  });
  it('faces laterais existem acima de y=16 (regressão máscara)', () => {
    // cubo isolado em y=100 deve gerar as 6 faces (antes: laterais sumiam acima de y=15)
    const j = meshJob(B.AIR, 0);
    const y = 100, x = 8, z = 8;
    j.blocks[(y * PW + (z + 1)) * PW + (x + 1)] = B.STONE;
    const m = runMesh(j);
    expect(m.opaque.count / 4).toBe(6);
  });
});
