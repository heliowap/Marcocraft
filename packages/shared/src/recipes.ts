// Receitas de crafting do Blocária — com forma (shaped) e sem forma (shapeless).
// Grade 2x2 (inventário) ou 3x3 (mesa de trabalho). 0 = slot vazio.

import { B } from './blocks.js';
import { ITEM } from './items.js';

export interface Recipe {
  id: number;
  /** Matriz de ids (shaped): comprimento 4 ou 9. Para shapeless: lista de ingredientes. */
  shaped: boolean;
  /** shaped: linhas concatenadas (tamanho w*h); shapeless: lista de ids */
  pattern: number[];
  w: number;   // largura da forma (2 ou 3)
  h: number;
  result: number;
  resultCount: number;
  /** precisa de mesa 3x3? */
  needsTable: boolean;
  name: string;
}

const R: Recipe[] = [];
let rid = 1;
function shaped(w: number, h: number, pattern: number[], result: number, resultCount: number, name: string): void {
  R.push({ id: rid++, shaped: true, pattern, w, h, result, resultCount, needsTable: w === 3 || h === 3, name });
}
function shapeless(ingredients: number[], result: number, resultCount: number, name: string): void {
  R.push({ id: rid++, shaped: false, pattern: ingredients, w: 0, h: 0, result, resultCount, needsTable: false, name });
}

const W = B.PLANKS_TRAU, W2 = B.PLANKS_PINHO, W3 = B.PLANKS_SALIX;
const ST = ITEM.GRAVETO;
const COB = B.COBBLE;
const IRON = ITEM.FERRO, CRI = ITEM.CRISTALITA, GOLD = ITEM.OURO, COPPER = ITEM.COBRE;

// Madeiras
for (const [log, plank] of [[B.LOG_TRAU, B.PLANKS_TRAU], [B.LOG_PINHO, B.PLANKS_PINHO], [B.LOG_SALIX, B.PLANKS_SALIX]] as const) {
  shapeless([log], plank, 4, 'Tábuas');
}
for (const p of [W, W2, W3]) {
  shaped(2, 2, [p, 0, p, 0], ST, 4, 'Gravetos');
  shaped(2, 2, [p, p, p, p], B.WORKBENCH, 1, 'Mesa de Trabalho');
}
// Porta (3x2, precisa mesa)
shaped(3, 3, [W, W, 0, W, W, 0, W, W, 0], ITEM.PORTA, 1, 'Porta');
shaped(3, 3, [W2, W2, 0, W2, W2, 0, W2, W2, 0], ITEM.PORTA, 1, 'Porta');
shaped(3, 3, [W3, W3, 0, W3, W3, 0, W3, W3, 0], ITEM.PORTA, 1, 'Porta');
// Escada
shaped(3, 3, [ST, 0, ST, ST, ST, ST, ST, 0, ST], B.LADDER, 3, 'Escada');
// Cerca
shaped(3, 3, [W, ST, W, W, ST, W, 0, 0, 0], B.FENCE, 3, 'Cerca');

// Ferramentas (picareta, machado, pá, enxada, espada) por material
function toolRecipes(mat: number, base: number, name: string): void {
  shaped(3, 3, [mat, mat, mat, 0, ST, 0, 0, ST, 0], base + 0, 1, `Picareta de ${name}`);
  shaped(3, 3, [mat, mat, 0, mat, ST, 0, 0, ST, 0], base + 1, 1, `Machado de ${name}`);
  shaped(3, 3, [0, mat, 0, 0, ST, 0, 0, ST, 0], base + 2, 1, `Pá de ${name}`);
  shaped(3, 3, [mat, mat, 0, 0, ST, 0, 0, ST, 0], base + 3, 1, `Enxada de ${name}`);
  shaped(3, 3, [0, mat, 0, 0, mat, 0, 0, ST, 0], base + 4, 1, `Espada de ${name}`);
}
for (const p of [W, W2, W3]) toolRecipes(p, ITEM.PIC_MAD, 'Madeira');
toolRecipes(COB, ITEM.PIC_PED, 'Pedra');
toolRecipes(IRON, ITEM.PIC_FER, 'Ferro');
toolRecipes(CRI, ITEM.PIC_CRI, 'Cristalita');

// Tesoura
shaped(3, 3, [0, IRON, 0, IRON, 0, 0, 0, 0, 0], ITEM.TESOURA, 1, 'Tesoura');

// Fornalha e baú
shaped(3, 3, [COB, COB, COB, COB, 0, COB, COB, COB, COB], B.FURNACE, 1, 'Fornalha');
for (const p of [W, W2, W3]) {
  shaped(3, 3, [p, p, p, p, 0, p, p, p, p], B.CHEST, 1, 'Baú');
  // Cama: fibra em cima, tábuas embaixo
  shaped(3, 3, [0, 0, 0, B.FIBRA_BLOCK, B.FIBRA_BLOCK, B.FIBRA_BLOCK, p, p, p], B.BED, 1, 'Cama');
  // Estante
  shaped(3, 3, [p, p, p, ITEM.LIVRO, ITEM.LIVRO, ITEM.LIVRO, p, p, p], B.ESTANTE, 1, 'Estante');
}

// Tocha: carvão sobre graveto (2x2 shapeless não — vertical)
shaped(2, 2, [ITEM.CARVAO, 0, ST, 0], B.TORCH, 4, 'Tocha');
shaped(2, 2, [ITEM.PO_LUME, 0, ST, 0], B.TORCH, 6, 'Tocha');
// Pedralume
shapeless([ITEM.PO_LUME, ITEM.PO_LUME, ITEM.PO_LUME, ITEM.PO_LUME], B.PEDRALUME, 1, 'Pedralume');
// Pedregulho -> tijolos de pedra (fornalha faz pedra; 4 pedra -> tijolos)
shaped(2, 2, [B.STONE, B.STONE, B.STONE, B.STONE], B.STONE_BRICKS, 4, 'Tijolos de Pedra');
// Vidro via fornalha (areia). Pedra via fornalha (pedregulho).

// Blocos compactos
function compact(block: number, ing: number, name: string): void {
  shaped(3, 3, [ing, ing, ing, ing, ing, ing, ing, ing, ing], block, 1, name);
  shapeless([block], ing, 9, name + ' (reverter)');
}
compact(B.BLOCK_IRON, IRON, 'Bloco de Ferro');
compact(B.BLOCK_GOLD, GOLD, 'Bloco de Ouro');
compact(B.BLOCK_COPPER, COPPER, 'Bloco de Cobre');
compact(B.BLOCK_COAL, ITEM.CARVAO, 'Bloco de Carvão');
compact(B.BLOCK_CRISTALITA, CRI, 'Bloco de Cristalita');
shaped(2, 2, [ITEM.FIBRA, ITEM.FIBRA, ITEM.FIBRA, ITEM.FIBRA], B.FIBRA_BLOCK, 1, 'Bloco de Fibra');
shapeless([B.FIBRA_BLOCK], ITEM.FIBRA, 4, 'Fibra (reverter)');

// Comida
shapeless([ITEM.TRIGO, ITEM.TRIGO, ITEM.TRIGO], 1402, 1, 'Pão');
// Tintas
shapeless([B.FLOR_VIOLETA], ITEM.TINTA_VIOLETA, 2, 'Tinta Violeta');
shapeless([B.FLOR_SOL], ITEM.TINTA_SOL, 2, 'Tinta-sol');
shapeless([B.FLOR_LUA], ITEM.TINTA_LUA, 2, 'Tinta-lua');
// Papel e livro
shaped(3, 3, [0, 0, 0, ITEM.CANA, ITEM.CANA, ITEM.CANA, 0, 0, 0], ITEM.PAPEL, 3, 'Papel');
shapeless([ITEM.PAPEL, ITEM.PAPEL, ITEM.PAPEL, ITEM.COURO], ITEM.LIVRO, 1, 'Livro');

// Armaduras
function armorRecipes(mat: number, base: number, name: string): void {
  shaped(3, 3, [mat, mat, mat, mat, 0, mat, 0, 0, 0], base + 0, 1, `Capacete de ${name}`);
  shaped(3, 3, [mat, 0, mat, mat, mat, mat, mat, mat, mat], base + 1, 1, `Peitoral de ${name}`);
  shaped(3, 3, [mat, mat, mat, mat, 0, mat, mat, 0, mat], base + 2, 1, `Calças de ${name}`);
  shaped(3, 3, [mat, 0, mat, mat, 0, mat, 0, 0, 0], base + 3, 1, `Botas de ${name}`);
}
armorRecipes(ITEM.COURO, 1300, 'Couro');
armorRecipes(IRON, 1310, 'Ferro');
armorRecipes(CRI, 1320, 'Cristalita');

// Bússola e mapa
shaped(3, 3, [0, IRON, 0, IRON, ITEM.PO_LUME, IRON, 0, IRON, 0], ITEM.BUSSOLA, 1, 'Bússola');
shaped(3, 3, [ITEM.PAPEL, ITEM.PAPEL, ITEM.PAPEL, ITEM.PAPEL, ITEM.BUSSOLA, ITEM.PAPEL, ITEM.PAPEL, ITEM.PAPEL, ITEM.PAPEL], ITEM.MAPA, 1, 'Mapa');
// Balde
shaped(3, 3, [IRON, 0, IRON, 0, IRON, 0, 0, 0, 0], ITEM.BALDE, 1, 'Balde');
// Laço
shaped(3, 3, [0, 0, ITEM.FIO, 0, ITEM.FIO, 0, ITEM.FIO, 0, 0], ITEM.LACO, 1, 'Laço');
// Fibra tingida: fibra + tinta -> bloco de fibra tingido é complexo; mantemos fibra crua
shapeless([ITEM.FIO, ITEM.FIO, ITEM.FIO, ITEM.FIO], ITEM.FIBRA, 1, 'Fibra de Fios');

// Esfera de captura, disponível já na grade pessoal.
shapeless([B.SAND, B.COBBLE, ITEM.GRAVETO], ITEM.POKEBOLA, 2, 'Esfera de Captura');

export const RECIPES: readonly Recipe[] = R;

/** Compara grade (array plano w*h com 0s) contra a forma da receita, com offset. */
function matchShaped(grid: number[], gw: number, gh: number, r: Recipe): boolean {
  // encontra bounding box da grade
  let minX = 99, minY = 99, maxX = -1, maxY = -1;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    if (grid[y * gw + x] !== 0) {
      minX = Math.min(minX, x); minY = Math.min(minY, y);
      maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
    }
  }
  if (maxX < 0) return false;
  const bw = maxX - minX + 1, bh = maxY - minY + 1;
  if (bw !== r.w || bh !== r.h) {
    // tentar também forma espelhada horizontalmente
    if (bw !== r.w || bh !== r.h) return false;
  }
  // compara normal e espelhado
  for (const mirror of [false, true]) {
    let ok = true;
    for (let y = 0; y < r.h && ok; y++) {
      for (let x = 0; x < r.w && ok; x++) {
        const gx = minX + (mirror ? r.w - 1 - x : x);
        const gy = minY + y;
        if (grid[gy * gw + gx] !== r.pattern[y * r.w + x]) ok = false;
      }
    }
    if (ok) return true;
  }
  return false;
}

function matchShapeless(grid: number[], r: Recipe): boolean {
  const need = new Map<number, number>();
  for (const ing of r.pattern) need.set(ing, (need.get(ing) ?? 0) + 1);
  const have = new Map<number, number>();
  for (const g of grid) {
    if (g === 0) continue;
    have.set(g, (have.get(g) ?? 0) + 1);
  }
  if (have.size !== need.size) return false;
  for (const [k, v] of need) if (have.get(k) !== v) return false;
  return true;
}

/** Encontra receita para uma grade (lista plana gw*gh, 0=vazio). */
export function findRecipe(grid: number[], gw: number, gh: number): Recipe | null {
  for (const r of RECIPES) {
    if (r.needsTable && gw < 3) continue;
    if (r.shaped ? matchShaped(grid, gw, gh, r) : matchShapeless(grid, r)) return r;
  }
  return null;
}

// ---- fornalha ------------------------------------------------------------
export interface SmeltRule { in: number; out: number; xp: number; time: number }
export const SMELT: SmeltRule[] = [
  { in: B.ORE_IRON, out: ITEM.FERRO, xp: 1, time: 160 },
  { in: ITEM.COBRE_BRUTO, out: ITEM.COBRE, xp: 1, time: 160 },
  { in: B.ORE_GOLD, out: ITEM.OURO, xp: 2, time: 160 },
  { in: B.COBBLE, out: B.STONE, xp: 0, time: 160 },
  { in: B.SAND, out: B.GLASS, xp: 0, time: 160 },
  { in: 1400, out: 1401, xp: 1, time: 160 },       // carne crua -> assada
  { in: 1407, out: 1408, xp: 1, time: 160 },       // peixe cru -> assado
  { in: B.CLAY, out: B.STONE_BRICKS, xp: 0, time: 160 },
  { in: B.LOG_TRAU, out: ITEM.CARVAO, xp: 0, time: 160 },
  { in: B.LOG_PINHO, out: ITEM.CARVAO, xp: 0, time: 160 },
  { in: B.LOG_SALIX, out: ITEM.CARVAO, xp: 0, time: 160 },
];
export function smeltResult(id: number): SmeltRule | null {
  return SMELT.find(r => r.in === id) ?? null;
}
export const FUEL_BURN_TICKS: Record<number, number> = {
  [ITEM.CARVAO]: 1600,
  [ITEM.PO_LUME]: 200,
  [B.LOG_TRAU]: 300, [B.LOG_PINHO]: 300, [B.LOG_SALIX]: 300,
  [B.PLANKS_TRAU]: 300, [B.PLANKS_PINHO]: 300, [B.PLANKS_SALIX]: 300,
  [ITEM.GRAVETO]: 100,
  [B.BLOCK_COAL]: 16000,
};
