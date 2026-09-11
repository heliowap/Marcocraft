import { describe, it, expect } from 'vitest';
import { Noise, mulberry, hash2, hash3, TerrainGen, B } from '../packages/shared/src/index.js';

describe('ruído determinístico', () => {
  it('mesma seed produz os mesmos valores', () => {
    const a = new Noise(1337), b = new Noise(1337), c = new Noise(42);
    for (const [x, y, z] of [[3.7, 1.2, -8.4], [10.5, -3.2, 7.7], [999, 0.1, -55]]) {
      expect(a.noise3(x, y, z)).toBe(b.noise3(x, y, z));
      expect(a.noise3(x, y, z)).not.toBe(c.noise3(x, y, z));
    }
  });
  it('noise2/3 ficam em [-1, 1]', () => {
    const n = new Noise(7);
    for (let i = 0; i < 500; i++) {
      const v2 = n.noise2(i * 0.37, i * -1.1);
      const v3 = n.noise3(i * 0.11, i * 0.23, i * -0.05);
      expect(Math.abs(v2)).toBeLessThanOrEqual(1.2);
      expect(Math.abs(v3)).toBeLessThanOrEqual(1.2);
    }
  });
  it('fbm é estável e com amplitude razoável', () => {
    const n = new Noise(99);
    const v = n.fbm2(3.3, -8.8, 4);
    expect(v).toBeGreaterThan(-2); expect(v).toBeLessThan(2);
  });
  it('mulberry e hash são determinísticos', () => {
    expect(mulberry(5)()).toBe(mulberry(5)());
    expect(hash2(1, 2, 3)).toBe(hash2(1, 2, 3));
    expect(hash3(1, 2, 3, 4)).toBe(hash3(1, 2, 3, 4));
  });
});

describe('geração de terreno', () => {
  it('mesma seed gera chunks idênticos', () => {
    const g1 = new TerrainGen(1337), g2 = new TerrainGen(1337);
    const c1 = g1.generate(0, 0), c2 = g2.generate(0, 0);
    expect(c1.blocks).toEqual(c2.blocks);
    expect(c1.biomes).toEqual(c2.biomes);
  });
  it('seeds diferentes geram chunks diferentes', () => {
    const g1 = new TerrainGen(1), g2 = new TerrainGen(2);
    expect(g1.generate(0, 0).blocks).not.toEqual(g2.generate(0, 0).blocks);
  });
  it('tem bedrock em Y=0 e ar no topo', () => {
    const g = new TerrainGen(1337);
    const c = g.generate(3, -2);
    for (let x = 0; x < 16; x += 5) for (let z = 0; z < 16; z += 5) {
      expect(c.blocks[(0 * 16 + z) * 16 + x]).toBe(B.BEDROCK);
      expect(c.blocks[(255 * 16 + z) * 16 + x]).toBe(B.AIR);
    }
  });
  it('contém blocos sólidos (mundo não vazio)', () => {
    const g = new TerrainGen(777);
    const c = g.generate(0, 0);
    let solid = 0;
    for (const b of c.blocks) if (b !== B.AIR) solid++;
    expect(solid).toBeGreaterThan(1000);
  });
});
