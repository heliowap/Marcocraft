import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  Writer, Reader, rleEncode, rleDecode, compressChunk, decompressChunk,
  msgEntitySpawn, msgInit, C2S, PROTOCOL_VERSION,
} from '../packages/shared/src/index.js';

const hex = (u: Uint8Array): string => [...u].map(b => b.toString(16).padStart(2, '0')).join('');

describe('protocolo binário', () => {
  it('roundtrip de todos os tipos', () => {
    const w = new Writer();
    w.u8(200).i8(-5).u16(65000).i16(-300).u32(4000000000).i32(-123456)
      .f32(3.14159).f32(-0.0001).bool(true).bool(false).str('olá Marcocraft ✓').str('');
    const r = new Reader(w.out());
    expect(r.u8()).toBe(200);
    expect(r.i8()).toBe(-5);
    expect(r.u16()).toBe(65000);
    expect(r.i16()).toBe(-300);
    expect(r.u32()).toBe(4000000000);
    expect(r.i32()).toBe(-123456);
    expect(r.f32()).toBeCloseTo(3.14159, 5);
    expect(r.f32()).toBeCloseTo(-0.0001, 6);
    expect(r.bool()).toBe(true);
    expect(r.bool()).toBe(false);
    expect(r.str()).toBe('olá Marcocraft ✓');
    expect(r.str()).toBe('');
    expect(r.remaining).toBe(0);
  });
  it('f32 é little-endian no fio', () => {
    const w = new Writer().f32(1);
    const out = w.out();
    // 1.0f = 0x3F800000 LE => [0,0,0x80,0x3F]
    expect([...out.slice(0, 4)]).toEqual([0, 0, 0x80, 0x3F]);
  });
  it('stack serializa vazio e cheio', () => {
    const w = new Writer();
    w.stack(null).stack({ id: 1205, count: 1, durability: 130 });
    const r = new Reader(w.out());
    expect(r.stack().id).toBe(0);
    const s = r.stack();
    expect(s.id).toBe(1205); expect(s.count).toBe(1); expect(s.durability).toBe(130);
  });
});

describe('compressão de chunk', () => {
  it('RLE encode/decode', () => {
    const a = new Uint16Array(1000);
    a.fill(7, 0, 500); a.fill(1, 500);
    expect(rleDecode(rleEncode(a), 1000)).toEqual(a);
  });
  it('runs longos quebram em 65535', () => {
    const a = new Uint16Array(70000).fill(3);
    expect(rleDecode(rleEncode(a), 70000)).toEqual(a);
  });
  it('deflate roundtrip de chunk', () => {
    const a = new Uint16Array(65536);
    for (let i = 0; i < 65536; i++) a[i] = i < 40000 ? 1 : (i % 5);
    const back = decompressChunk(compressChunk(a), 65536);
    expect(back).toEqual(a);
  });
  it('compressão reduz dados repetitivos', () => {
    const a = new Uint16Array(65536).fill(1);
    expect(compressChunk(a).length).toBeLessThan(2000);
  });
});

// Bytes exatos do formato v4 no fio. Estes dourados são o contrato do protocolo:
// mudou o formato → o teste falha → a mudança só entra junto com o bump de
// PROTOCOL_VERSION e a regeneração consciente dos dourados. Foi assim que a
// mudança de v3 (kind u16 + byte de tema no INIT) passou sem versão própria.
describe('bytes dourados do protocolo v4', () => {
  it('PROTOCOL_VERSION é 4 (bump da mudança de formato: kind u16, tema no INIT)', () => {
    expect(PROTOCOL_VERSION).toBe(4);
  });

  it('HELLO do cliente é opcode + versão + str', () => {
    const w = new Writer();
    w.u8(C2S.HELLO).u8(PROTOCOL_VERSION).str('Tester');
    // 01 = C2S.HELLO · 04 = versão · 0006 = len("Tester") · ascii "Tester"
    expect(hex(w.out())).toBe('0104' + '0600' + '546573746572');
    expect(w.out()).toHaveLength(10);
  });

  it('ENTITY_SPAWN é u32 id + u16 kind + 6×f32 + str nome + u16 item + u8 qtd + u16 secundária', () => {
    const w = new Writer();
    msgEntitySpawn(w, {
      id: 0x12345678, kind: 2025, x: 1.5, y: 70.25, z: -3.5, yaw: .5, pitch: -.25,
      name: 'Pecharunt', itemId: 3625, itemCount: 1, offhandId: 1599,
    });
    expect(hex(w.out())).toBe(
      '78563412' +       // id u32 LE
      'e907' +           // kind 2025 u16 LE — kinds de espécie passam de 255
      '0000c03f' +       // x = 1.5
      '00808c42' +       // y = 70.25
      '000060c0' +       // z = -3.5
      '0000003f' +       // yaw = 0.5
      '000080be' +       // pitch = -0.25
      '0900' +           // len("Pecharunt")
      '506563686172756e74' +
      '290e' +           // item 3625 u16 — ids de esfera passam de 255
      '01' +             // quantidade
      '3f06',            // secundária 1599
    );
    expect(w.out()).toHaveLength(42);
  });

  it('INIT termina com booleans de autopermissão e o byte de tema (0 clássico, 1 pokémon)', () => {
    const w = new Writer();
    msgInit(w, {
      playerId: 42, seed: 1337, spawnX: 0.5, spawnY: 64, spawnZ: 0.5,
      gamemode: 1, time: 6000, difficulty: 2, motd: 'oi',
      health: 20, hunger: 20, saturation: 5, xp: 7, level: 3,
      posX: 1.5, posY: 64.5, posZ: -2.5, yaw: 0.25, pitch: -0.5,
      allowSelfModeChange: true, allowSelfTeleport: false, worldTheme: 'pokemon',
    });
    expect(hex(w.out())).toBe(
      '2a000000' +       // playerId 42
      '39050000' +       // seed 1337
      '0000003f000080420000003f' + // spawn 0.5, 64, 0.5
      '01' +             // gamemode
      '70170000' +       // time 6000
      '02' +             // difficulty
      '0200' + '6f69' +  // motd "oi"
      '14' + '14' + '05' +         // health, hunger, saturation
      '0700' + '0300' +            // xp, level
      '0000c03f' +       // posX 1.5
      '00008142' +       // posY 64.5
      '000020c0' +       // posZ -2.5
      '0000803e' +       // yaw 0.25
      '000000bf' +       // pitch -0.5
      '01' + '00' +      // allowSelfModeChange, allowSelfTeleport
      '01',              // tema: 1 = pokémon
    );
    expect(w.out()).toHaveLength(60);
  });

  it('INIT minimalista sem booleans fecha com o byte de tema clássico', () => {
    const w = new Writer();
    msgInit(w, {
      playerId: 1, seed: 2, spawnX: 0, spawnY: 0, spawnZ: 0,
      gamemode: 0, time: 0, difficulty: 0, motd: '',
      health: 0, hunger: 0, saturation: 0, xp: 0, level: 0,
      posX: 0, posY: 0, posZ: 0, yaw: 0, pitch: 0,
      worldTheme: 'classic',
    });
    expect(w.out()).toHaveLength(56);
    expect(w.out()[55]).toBe(0); // último byte: tema 0 = clássico
  });
});

describe('probes e2e usam a versão compartilhada', () => {
  // Versão literal nos probes foi a forma como o descasamento de v3 passou
  // despercebido: eles acompanhavam o formato velho sem reclamar.
  for (const script of ['e2e.mjs', 'e2e_persist.mjs']) {
    it(`scripts/${script} importa PROTOCOL_VERSION e não fixa número`, () => {
      const src = readFileSync(join(__dirname, '..', 'scripts', script), 'utf8');
      expect(src).toMatch(/import \{ PROTOCOL_VERSION \} from '[^']*constants\.ts'/);
      expect(src).not.toMatch(/PROTOCOL_VERSION\s*=\s*\d/);
      expect(src).not.toMatch(/u8\(\s*\d+\s*\)\s*\.?str\(/);
    });
  }
});
