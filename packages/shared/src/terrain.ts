// Gerador de terreno procedural do Marcocraft — determinístico por seed.
// Roda igual no cliente (Web Worker) e no servidor (worker_threads).

import {
  CHUNK_X, CHUNK_Y, CHUNK_Z, SEA_LEVEL, LAVA_LAKE_MAX_Y, BEDROCK_Y,
  NETHER_X, NETHER_LAVA_Y, NETHER_CEIL,
} from './constants.js';
import { Noise, hash2, hash3, mulberry } from './noise.js';
import { B } from './blocks.js';
import { BIOME, BIOMES, BiomeId, biomeByClimate } from './biomes.js';

export interface GeneratedChunk {
  blocks: Uint16Array;   // 16*256*16, índice x*4096 + y*256? -> layout (y * 256 + z * 16 + x)
  biomes: Uint8Array;    // 16*16 colunas
  heights: Uint8Array;   // altura da superfície por coluna
}

export const blockIndex = (x: number, y: number, z: number): number => (y * CHUNK_Z + z) * CHUNK_X + x;

interface ColumnInfo {
  height: number;
  biome: BiomeId;
  temp: number;
  humid: number;
}

export class TerrainGen {
  private nCont: Noise;
  private nEros: Noise;
  private nRidg: Noise;
  private nTemp: Noise;
  private nHumid: Noise;
  private nCave: Noise;
  private nCaveB: Noise;
  private nCheese: Noise;
  private nOre: Noise;
  private nDetail: Noise;
  readonly seed: number;

  constructor(seed: number) {
    this.seed = seed | 0;
    const s = this.seed;
    this.nCont = new Noise(s ^ 0x1a2b3c);
    this.nEros = new Noise(s ^ 0x4d5e6f);
    this.nRidg = new Noise(s ^ 0x7a8b9c);
    this.nTemp = new Noise(s ^ 0x0b1c2d);
    this.nHumid = new Noise(s ^ 0x3e4f5a);
    this.nCave = new Noise(s ^ 0x6b7c8d);
    this.nCaveB = new Noise(s ^ 0x9e0f1a);
    this.nCheese = new Noise(s ^ 0x2b3c4d);
    this.nOre = new Noise(s ^ 0x5d6e7f);
    this.nDetail = new Noise(s ^ 0x8091a2);
  }

  /** Temperatura 0..1 por posição mundial. */
  temperature(wx: number, wz: number): number {
    const n = this.nTemp.fbm2(wx * 0.0008, wz * 0.0008, 3);
    return Math.min(1, Math.max(0, n * 0.5 + 0.5));
  }

  humidity(wx: number, wz: number): number {
    const n = this.nHumid.fbm2(wx * 0.0008 + 5000, wz * 0.0008 - 5000, 3);
    return Math.min(1, Math.max(0, n * 0.5 + 0.5));
  }

  /** Altura do terreno em coluna mundial. */
  height(wx: number, wz: number): number {
    const cont = this.nCont.fbm2(wx * 0.0012, wz * 0.0012, 4);       // continentalidade
    const ero = this.nEros.fbm2(wx * 0.0035, wz * 0.0035, 3);        // erosão
    const detail = this.nDetail.fbm2(wx * 0.02, wz * 0.02, 3);       // detalhe local
    let h = 60 + cont * 38 + ero * 12 + detail * 6;
    // Montanhas onde continentalidade é alta
    const m = Math.max(0, (cont - 0.28) * 2.2);
    if (m > 0) {
      const ridge = this.nRidg.ridged2(wx * 0.006, wz * 0.006, 5);
      h += m * m * ridge * 110;
    }
    return Math.min(200, Math.max(24, h));
  }

  column(wx: number, wz: number): ColumnInfo {
    const height = Math.floor(this.height(wx, wz));
    const temp = this.temperature(wx, wz);
    const humid = this.humidity(wx, wz);
    const biome = biomeByClimate(temp, humid, height);
    return { height, biome, temp, humid };
  }

  private isCave(wx: number, y: number, wz: number): boolean {
    if (y < 4 || y > 120) return false;
    // "queijo": bolsos grandes
    const cheese = this.nCheese.noise3(wx * 0.045, y * 0.06, wz * 0.045);
    if (cheese > 0.62) return true;
    // "espaguete": túneis sinuosos
    const a = Math.abs(this.nCave.noise3(wx * 0.028, y * 0.045, wz * 0.028));
    const b = Math.abs(this.nCaveB.noise3(wx * 0.028, y * 0.045, wz * 0.028));
    return a < 0.055 && b < 0.055;
  }

  private oreAt(oreNoiseSeed: number, wx: number, y: number, wz: number, rarity: number): boolean {
    const v = this.nOre.noise3(wx * 0.09 + oreNoiseSeed, y * 0.09, wz * 0.09 - oreNoiseSeed);
    const r = hash3(this.seed ^ oreNoiseSeed, wx, y, wz);
    return v > 0.55 && r < rarity;
  }

  private oreBlock(wx: number, y: number, wz: number): number {
    if (y <= 14 && this.oreAt(101, wx, y, wz, 0.35)) return B.ORE_CRISTALITA;
    if (y <= 30 && this.oreAt(102, wx, y, wz, 0.45)) return B.ORE_GOLD;
    if (y <= 56 && this.oreAt(103, wx, y, wz, 0.5)) return B.ORE_IRON;
    if (y >= 30 && y <= 90 && this.oreAt(104, wx, y, wz, 0.45)) return B.ORE_COPPER;
    if (y <= 110 && this.oreAt(105, wx, y, wz, 0.5)) return B.ORE_COAL;
    return B.STONE;
  }

  /** Nether: caverna sob teto de bedrock, piso de netherrocha, mar de lava. */
  private generateNether(cx: number, cz: number): GeneratedChunk {
    const blocks = new Uint16Array(CHUNK_X * CHUNK_Y * CHUNK_Z);
    const biomes = new Uint8Array(CHUNK_X * CHUNK_Z).fill(BIOME.DESERTO); // quente: sem neve/chuva fria
    const heights = new Uint8Array(CHUNK_X * CHUNK_Z);
    const baseX = cx * CHUNK_X, baseZ = cz * CHUNK_Z;
    for (let lz = 0; lz < CHUNK_Z; lz++) {
      for (let lx = 0; lx < CHUNK_X; lx++) {
        const wx = baseX + lx, wz = baseZ + lz;
        const floor = 22 + Math.floor(this.nCont.fbm2(wx * 0.02, wz * 0.02, 3) * 9);
        const ceil = NETHER_CEIL + Math.floor(this.nEros.fbm2(wx * 0.02, wz * 0.02, 2) * 6);
        heights[lz * CHUNK_X + lx] = Math.max(0, Math.min(255, floor));
        for (let y = 0; y <= ceil + 3; y++) {
          let id = 0;
          if (y <= BEDROCK_Y || y >= ceil + 1) {
            id = B.BEDROCK;
          } else if (y <= floor || y >= ceil - 3) {
            // corpo de netherrocha com ouro, areia de alma e pedraluz no teto
            if (y >= ceil - 3 && hash3(this.seed ^ 77, wx, y, wz) < 0.012) id = B.PEDRALUZ;
            else if (y === floor && hash2(this.seed ^ 78, wx, wz) < 0.04) id = B.AREIA_ALMA;
            else if (y <= floor && this.oreAt(201, wx, y, wz, 0.12)) id = B.ORE_GOLD;
            else id = B.NETHERROCHA;
            if (id === B.NETHERROCHA && this.isCave(wx, y, wz)) id = 0;
          } else if (y <= NETHER_LAVA_Y) {
            id = B.LAVA_0;
          }
          if (id) blocks[blockIndex(lx, y, lz)] = id;
        }
      }
    }
    return { blocks, biomes, heights };
  }

  /** Gera o chunk completo (sem decorações cruzadas — ver decorate). */
  generate(cx: number, cz: number): GeneratedChunk {
    if (cx * CHUNK_X >= NETHER_X) return this.generateNether(cx, cz);
    const blocks = new Uint16Array(CHUNK_X * CHUNK_Y * CHUNK_Z);
    const biomes = new Uint8Array(CHUNK_X * CHUNK_Z);
    const heights = new Uint8Array(CHUNK_X * CHUNK_Z);
    const cols = new Array<ColumnInfo>(CHUNK_X * CHUNK_Z);
    const baseX = cx * CHUNK_X, baseZ = cz * CHUNK_Z;

    for (let lz = 0; lz < CHUNK_Z; lz++) {
      for (let lx = 0; lx < CHUNK_X; lx++) {
        const wx = baseX + lx, wz = baseZ + lz;
        const c = this.column(wx, wz);
        cols[lz * CHUNK_X + lx] = c;
        biomes[lz * CHUNK_X + lx] = c.biome;
        heights[lz * CHUNK_X + lx] = Math.max(0, Math.min(255, c.height));
        const b = BIOMES[c.biome];
        const surfaceIsBeach = c.biome === BIOME.PRAIA || c.biome === BIOME.DESERTO || c.biome === BIOME.OCEANO;

        for (let y = 0; y <= c.height; y++) {
          let id: number;
          if (y <= BEDROCK_Y) {
            id = B.BEDROCK;
          } else if (y === c.height && c.height >= SEA_LEVEL) {
            id = b.topBlock;
          } else if (y > c.height - 4) {
            id = b.fillBlock;
          } else {
            id = this.oreBlock(wx, y, wz);
            if (id === B.STONE && !surfaceIsBeach && c.biome === BIOME.MONTANHA && y > c.height - 10) id = B.STONE;
          }
          if (!this.isCave(wx, y, wz)) blocks[blockIndex(lx, y, lz)] = id;
        }

        // Gelo em oceano/tundra fria na superfície da água
        if (c.height < SEA_LEVEL - 1) {
          // Água do oceano
          for (let y = c.height + 1; y <= SEA_LEVEL; y++) {
            const top = y === SEA_LEVEL;
            const isIce = top && (c.biome === BIOME.TUNDRA || this.temperature(wx, wz) < 0.15);
            blocks[blockIndex(lx, y, lz)] = isIce ? B.ICE : B.WATER_0;
          }
        } else if (c.height < SEA_LEVEL) {
          blocks[blockIndex(lx, SEA_LEVEL, lz)] = B.WATER_0;
        }
        // Neve extra em tundra
        if (c.biome === BIOME.TUNDRA && c.height >= SEA_LEVEL && c.height + 1 < CHUNK_Y) {
          // camada fina de neve sobre o topo em alguns pontos
          if (hash2(this.seed ^ 77, wx, wz) < 0.35) blocks[blockIndex(lx, c.height + 1, lz)] = B.SNOW;
        }
      }
    }

    // Lagos de lava em cavernas profundas: ar abaixo de Y=12 vira lava
    for (let lz = 0; lz < CHUNK_Z; lz++) {
      for (let lx = 0; lx < CHUNK_X; lx++) {
        for (let y = LAVA_LAKE_MAX_Y; y > 3; y--) {
          if (blocks[blockIndex(lx, y, lz)] === B.AIR) {
            blocks[blockIndex(lx, y, lz)] = B.LAVA_0;
          } else if (blocks[blockIndex(lx, y, lz)] !== B.AIR) {
            break; // só preencher o topo vazio da caverna
          }
        }
      }
    }

    this.decorate(cx, cz, blocks, cols);
    return { blocks, biomes, heights };
  }

  // ---- decorações (árvores, plantas, cactos, pedras) --------------------

  private treeSpotsInChunk(ccx: number, ccz: number): Array<{ lx: number; lz: number; species: number; h: number }> {
    // Para cada coluna do chunk vizinho, decidir determinísticamente se há árvore
    const out: Array<{ lx: number; lz: number; species: number; h: number }> = [];
    for (let lz = 0; lz < CHUNK_Z; lz++) {
      for (let lx = 0; lx < CHUNK_X; lx++) {
        const wx = ccx * CHUNK_X + lx, wz = ccz * CHUNK_Z + lz;
        const c = this.column(wx, wz);
        const bio = BIOMES[c.biome];
        if (bio.trees <= 0 || c.height < SEA_LEVEL || c.height > 170) continue;
        const r = hash2(this.seed ^ 0x70e0, wx, wz);
        if (r < bio.trees * 0.08) {
          const sp = bio.treeSpecies[Math.floor(hash2(this.seed ^ 991, wx, wz) * bio.treeSpecies.length)] ?? B.LOG_TRAU;
          out.push({ lx: wx, lz: wz, species: sp, h: c.height });
        }
      }
    }
    return out;
  }

  private decorate(cx: number, cz: number, blocks: Uint16Array, cols: ColumnInfo[]): void {
    const baseX = cx * CHUNK_X, baseZ = cz * CHUNK_Z;
    const setIf = (wx: number, y: number, wz: number, id: number, onlyReplaceAir = true) => {
      const lx = wx - baseX, lz = wz - baseZ;
      if (lx < 0 || lx > 15 || lz < 0 || lz > 15 || y < 0 || y >= CHUNK_Y) return;
      const i = blockIndex(lx, y, lz);
      if (onlyReplaceAir && blocks[i] !== B.AIR) return;
      blocks[i] = id;
    };
    const getB = (wx: number, y: number, wz: number): number => {
      const lx = wx - baseX, lz = wz - baseZ;
      if (lx < 0 || lx > 15 || lz < 0 || lz > 15 || y < 0 || y >= CHUNK_Y) return B.AIR;
      return blocks[blockIndex(lx, y, lz)];
    };

    // Árvores do chunk + vizinhos (para copas/troncos cruzarem a borda)
    for (let dcx = -1; dcx <= 1; dcx++) {
      for (let dcz = -1; dcz <= 1; dcz++) {
        for (const t of this.treeSpotsInChunk(cx + dcx, cz + dcz)) {
          this.plantTree(t, setIf);
        }
      }
    }

    // Vegetação superficial do próprio chunk
    for (let lz = 0; lz < CHUNK_Z; lz++) {
      for (let lx = 0; lx < CHUNK_X; lx++) {
        const wx = baseX + lx, wz = baseZ + lz;
        const c = cols[lz * CHUNK_X + lx];
        if (c.height < SEA_LEVEL || c.height + 1 >= CHUNK_Y) continue;
        const i = blockIndex(lx, c.height + 1, lz);
        if (blocks[i] !== B.AIR) continue;
        const top = blocks[blockIndex(lx, c.height, lz)];
        const r = hash3(this.seed ^ 5050, wx, 0, wz);
        if (c.biome === BIOME.DESERTO) {
          if (r < 0.008 && top === B.SAND) {
            const h = 1 + Math.floor(hash2(this.seed ^ 6060, wx, wz) * 3);
            for (let k = 1; k <= h; k++) setIf(wx, c.height + k, wz, B.CACTO);
          } else if (r < 0.02 && top === B.SAND) {
            blocks[i] = B.TALLGRASS;
          }
        } else if (top === B.GRASS || top === B.DIRT) {
          if (r < 0.04) blocks[i] = [B.FLOR_VIOLETA, B.FLOR_SOL, B.FLOR_LUA][Math.floor(hash2(this.seed ^ 7070, wx, wz) * 3)] ?? B.FLOR_SOL;
          else if (r < 0.16) blocks[i] = B.TALLGRASS;
        } else if (top === B.SAND && c.biome === BIOME.PRAIA) {
          if (r < 0.02) blocks[i] = B.TALLGRASS;
        } else if (top === B.SNOWY_GRASS) {
          if (r < 0.05) blocks[i] = B.SNOW;
        }
        // Cana-doce perto de água
        if (blocks[i] === B.AIR && (c.biome === BIOME.PLANICIE || c.biome === BIOME.PANTANO || c.biome === BIOME.PRAIA)) {
          const hh = hash2(this.seed ^ 8080, wx, wz);
          if (hh < 0.02) {
            const near = getB(wx - 1, c.height, wz) === B.WATER_0 || getB(wx + 1, c.height, wz) === B.WATER_0 ||
                         getB(wx, c.height, wz - 1) === B.WATER_0 || getB(wx, c.height, wz + 1) === B.WATER_0;
            if (near && (top === B.GRASS || top === B.DIRT || top === B.SAND)) {
              const h = 2 + Math.floor(hash2(this.seed ^ 9090, wx, wz) * 2);
              for (let k = 1; k <= h; k++) setIf(wx, c.height + k, wz, B.CANA);
            }
          }
        }
        // Pedras de superfície
        if (blocks[i] === B.AIR && hash2(this.seed ^ 1111, wx, wz) < 0.006 && (top === B.GRASS || top === B.STONE)) {
          blocks[i] = B.COBBLE;
        }
        // Abóbruma rara
        if (blocks[i] === B.AIR && hash2(this.seed ^ 1212, wx, wz) < 0.004 && top === B.GRASS && c.biome === BIOME.FLORESTA) {
          blocks[i] = B.ABÓBRUMA;
        }
      }
    }
  }

  private plantTree(t: { lx: number; lz: number; species: number; h: number }, set: (x: number, y: number, z: number, id: number, rep?: boolean) => void): void {
    const rand = mulberry((this.seed ^ 4321) + t.lx * 7349 + t.lz * 9091);
    const { lx: wx, lz: wz, h: ground, species } = t;
    const leafFor = (log: number) => log === B.LOG_TRAU ? B.LEAVES_TRAU : log === B.LOG_PINHO ? B.LEAVES_PINHO : B.LEAVES_SALIX;
    const leaf = leafFor(species);

    if (species === B.LOG_PINHO) {
      // Conífera: tronco alto, copa cônica
      const th = 7 + Math.floor(rand() * 4);
      for (let y = 1; y <= th; y++) set(wx, ground + y, wz, species, false);
      for (let y = th - 4; y <= th + 1; y++) {
        const rad = Math.max(0, Math.round((th + 1 - y) * 0.5));
        for (let dx = -rad; dx <= rad; dx++) {
          for (let dz = -rad; dz <= rad; dz++) {
            if (Math.abs(dx) + Math.abs(dz) > rad + 1) continue;
            if (dx === 0 && dz === 0 && y <= th) continue;
            set(wx + dx, ground + y, wz + dz, leaf);
          }
        }
      }
      set(wx, ground + th + 1, wz, leaf);
    } else if (species === B.LOG_SALIX) {
      // Salix: tronco médio, copa caída em saia
      const th = 4 + Math.floor(rand() * 3);
      for (let y = 1; y <= th; y++) set(wx, ground + y, wz, species, false);
      for (let dy = -2; dy <= 1; dy++) {
        const rad = dy === 1 ? 1 : 2;
        for (let dx = -rad; dx <= rad; dx++) {
          for (let dz = -rad; dz <= rad; dz++) {
            if (Math.abs(dx) === rad && Math.abs(dz) === rad && rand() < 0.5) continue;
            if (dx === 0 && dz === 0 && dy < 1) continue;
            set(wx + dx, ground + th + dy, wz + dz, leaf);
          }
        }
      }
      // fios pendurados
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (rand() < 0.7) set(wx + dx * 2, ground + th - 2, wz + dz * 2, leaf);
      }
    } else {
      // Trau: copa arredondada
      const th = 4 + Math.floor(rand() * 3);
      for (let y = 1; y <= th; y++) set(wx, ground + y, wz, species, false);
      for (let dy = -1; dy <= 2; dy++) {
        const rad = dy >= 1 ? 1 : 2;
        for (let dx = -rad; dx <= rad; dx++) {
          for (let dz = -rad; dz <= rad; dz++) {
            if (Math.abs(dx) === rad && Math.abs(dz) === rad && rand() < 0.6) continue;
            if (dx === 0 && dz === 0 && dy < 2) continue;
            set(wx + dx, ground + th + dy, wz + dz, leaf);
          }
        }
      }
    }
  }
}

/** Árvore plantada por muda (sapling) — cresce com o tempo. */
export function growTree(gen: TerrainGen, get: (x: number, y: number, z: number) => number, set: (x: number, y: number, z: number, id: number) => void, x: number, y: number, z: number, species: number): boolean {
  // verifica espaço mínimo
  for (let i = 1; i <= 4; i++) if (get(x, y + i, z) !== B.AIR) return false;
  const t = { lx: x, lz: z, species, h: y - 1 };
  const setAdapter = (wx: number, wy: number, wz: number, id: number, rep = true) => {
    if (rep && get(wx, wy, wz) !== B.AIR) return;
    set(wx, wy, wz, id);
  };
  (gen as unknown as { plantTree(t: unknown, s: unknown): void }).plantTree(t, setAdapter);
  return true;
}
