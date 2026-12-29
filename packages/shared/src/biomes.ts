// Biomas do Marcocraft — definidos por temperatura × umidade.

export type BiomeId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const BIOME = {
  PLANICIE: 0, FLORESTA: 1, DESERTO: 2, TUNDRA: 3,
  MONTANHA: 4, PANTANO: 5, OCEANO: 6, PRAIA: 7,
} as const;

export interface BiomeDef {
  id: BiomeId;
  name: string;
  temp: number;      // 0..1
  humidity: number;  // 0..1
  topBlock: number;
  fillBlock: number;
  grassColor: [number, number, number];
  leafColor: [number, number, number];
  waterColor: [number, number, number];
  trees: number;     // densidade 0..1
  treeSpecies: number[]; // logs ids
  snow: boolean;
  rain: boolean;
  cacti: number;
  flowers: number;
}

import { B } from './blocks.js';

export const BIOMES: readonly BiomeDef[] = [
  { id: 0, name: 'Planície', temp: 0.6, humidity: 0.4, topBlock: B.GRASS, fillBlock: B.DIRT, grassColor: [0.42, 0.68, 0.25], leafColor: [0.32, 0.6, 0.2], waterColor: [0.2, 0.42, 0.65], trees: 0.02, treeSpecies: [B.LOG_TRAU], snow: false, rain: true, cacti: 0, flowers: 0.02 },
  { id: 1, name: 'Floresta', temp: 0.55, humidity: 0.75, topBlock: B.GRASS, fillBlock: B.DIRT, grassColor: [0.3, 0.62, 0.22], leafColor: [0.25, 0.55, 0.18], waterColor: [0.2, 0.4, 0.62], trees: 0.12, treeSpecies: [B.LOG_TRAU, B.LOG_PINHO, B.LOG_SALIX], snow: false, rain: true, cacti: 0, flowers: 0.03 },
  { id: 2, name: 'Deserto', temp: 0.95, humidity: 0.08, topBlock: B.SAND, fillBlock: B.SAND, grassColor: [0.76, 0.7, 0.45], leafColor: [0.6, 0.62, 0.3], waterColor: [0.25, 0.5, 0.7], trees: 0, treeSpecies: [], snow: false, rain: false, cacti: 0.02, flowers: 0 },
  { id: 3, name: 'Tundra', temp: 0.1, humidity: 0.3, topBlock: B.SNOWY_GRASS, fillBlock: B.DIRT, grassColor: [0.62, 0.72, 0.62], leafColor: [0.4, 0.55, 0.42], waterColor: [0.3, 0.45, 0.6], trees: 0.03, treeSpecies: [B.LOG_PINHO], snow: true, rain: false, cacti: 0, flowers: 0 },
  { id: 4, name: 'Montanha', temp: 0.3, humidity: 0.35, topBlock: B.STONE, fillBlock: B.STONE, grassColor: [0.5, 0.6, 0.4], leafColor: [0.38, 0.52, 0.35], waterColor: [0.28, 0.45, 0.65], trees: 0.04, treeSpecies: [B.LOG_PINHO], snow: true, rain: false, cacti: 0, flowers: 0 },
  { id: 5, name: 'Pântano', temp: 0.7, humidity: 0.9, topBlock: B.GRASS, fillBlock: B.DIRT, grassColor: [0.28, 0.42, 0.2], leafColor: [0.22, 0.4, 0.16], waterColor: [0.18, 0.32, 0.25], trees: 0.06, treeSpecies: [B.LOG_SALIX], snow: false, rain: true, cacti: 0, flowers: 0.01 },
  { id: 6, name: 'Oceano', temp: 0.5, humidity: 1.0, topBlock: B.SAND, fillBlock: B.GRAVEL, grassColor: [0.4, 0.6, 0.3], leafColor: [0.3, 0.5, 0.25], waterColor: [0.12, 0.32, 0.62], trees: 0, treeSpecies: [], snow: false, rain: true, cacti: 0, flowers: 0 },
  { id: 7, name: 'Praia', temp: 0.8, humidity: 0.5, topBlock: B.SAND, fillBlock: B.SAND, grassColor: [0.7, 0.72, 0.4], leafColor: [0.5, 0.6, 0.3], waterColor: [0.25, 0.5, 0.68], trees: 0.01, treeSpecies: [B.LOG_SALIX], snow: false, rain: true, cacti: 0, flowers: 0 },
];

export function biomeByClimate(temp: number, humidity: number, height: number): BiomeId {
  if (height < 46) return BIOME.OCEANO;
  if (height < 64 && height >= 60 && humidity < 0.9) return BIOME.PRAIA;
  if (height > 130) return BIOME.MONTANHA;
  if (temp < 0.2) return BIOME.TUNDRA;
  if (temp > 0.82 && humidity < 0.25) return BIOME.DESERTO;
  if (humidity > 0.78 && height < 70) return BIOME.PANTANO;
  if (humidity > 0.5) return BIOME.FLORESTA;
  return BIOME.PLANICIE;
}
