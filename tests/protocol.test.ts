import { describe, it, expect } from 'vitest';
import { Writer, Reader, rleEncode, rleDecode, compressChunk, decompressChunk } from '../packages/shared/src/index.js';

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
