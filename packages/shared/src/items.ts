// Registro de itens do Marcocraft.
// ids < 1000 = itens-bloco (mesmo id do bloco). 1100+ = itens puros.

import { B, BLOCKS, blockDef, ToolType, Tier } from './blocks.js';
import { MAX_STACK } from './constants.js';

export type ItemKind =
  | 'block' | 'tool' | 'armor' | 'food' | 'material' | 'bucket' | 'special';

export type ArmorSlot = 'head' | 'chest' | 'legs' | 'feet';

export interface RangedWeapon {
  ammo: number;
  damage: number;
  cooldownTicks: number;
  speed: number;
}

export interface ItemDef {
  id: number;
  name: string;
  kind: ItemKind;
  stack: number;
  blockId?: number;          // se for bloco colocável
  tool?: ToolType;
  tier?: Tier;               // velocidade/potência da ferramenta
  durability?: number;
  damage?: number;           // dano de ataque com Carga cheia, em PV, contando o 1 da mão
  /** Ticks até a Carga de ataque cheia: 20 ÷ velocidade de ataque. */
  meleeCooldownTicks?: number;
  attackWear?: number;       // durabilidade gasta por golpe que causa dano
  ranged?: RangedWeapon;
  digSpeed?: number;         // velocidade nos blocos da ferramenta; a mão tem 1
  armor?: number;            // pontos de proteção
  armorSlot?: ArmorSlot;
  food?: number;             // fome restaurada
  saturation?: number;
  tile: number;              // ícone no atlas (blocos usam tile do lado)
  desc?: string;
  /** Dica curta mostrada na descrição do item. */
  hint?: string;
}

const defs: (ItemDef | undefined)[] = [];
function it(d: ItemDef): void { defs[d.id] = d; }

// Blocos como itens (tile = face lateral)
const blockTiles: Record<number, number> = {};
export function registerBlockItems(): void {
  for (let id = 1; id < BLOCKS.length; id++) {
    const b = BLOCKS[id];
    if (!b || b.render === 'airlike') continue;
    if (b.fluid || id === B.PORTAL || id === B.SWITCH_ON || id === B.LAMP_ON) continue;
    const tile = b.tiles.length === 1 ? b.tiles[0] : (b.tiles.length >= 2 ? b.tiles[1] : b.tiles[0]);
    blockTiles[id] = tile;
    it({ id, name: b.name, kind: 'block', stack: MAX_STACK, blockId: id, tile, desc: b.itemName });
  }
}
registerBlockItems();

// Itens puros
function mat(id: number, name: string, tile: number, desc?: string, stack = MAX_STACK): void {
  it({ id, name, kind: 'material', stack, tile, desc });
}
mat(1100, 'carvao', 130, 'Carvão');
mat(1101, 'cobre_bruto', 131, 'Cobre Bruto');
mat(1102, 'cristalita', 132, 'Cristalita');
mat(1103, 'po_lume', 133, 'Pó de Lume');
mat(1104, 'lingote_ferro', 134, 'Lingote de Ferro');
mat(1105, 'lingote_ouro', 135, 'Lingote de Ouro');
mat(1106, 'lingote_cobre', 136, 'Lingote de Cobre');
mat(1107, 'graveto', 137, 'Graveto');
mat(1108, 'osso', 138, 'Osso');
mat(1109, 'pluma', 139, 'Pluma');
mat(1110, 'sementes', 140, 'Sementes');
mat(1111, 'cana_item', 141, 'Cana-doce');
mat(1112, 'trigo_item', 142, 'Trigo');
it({ id: 1113, name: 'porta_item', kind: 'block', blockId: B.DOOR_C_B, stack: 1, tile: 143, desc: 'Porta' });
mat(1114, 'fibra', 144, 'Fibra de Vuvu');
mat(1115, 'couro', 145, 'Couro');
mat(1116, 'fio', 146, 'Fio de Tecenho');
mat(1117, 'po_trovao', 147, 'Pó de Trovão');
mat(1118, 'tinta_violeta', 148, 'Tinta Violeta');
mat(1119, 'tinta_sol', 149, 'Tinta-sol');
mat(1120, 'tinta_lua', 150, 'Tinta-lua');
mat(1121, 'escama_lambari', 151, 'Escama de Lambari');
mat(1122, 'pena_pirre', 152, 'Pena de Pirrê');
mat(1123, 'carneiro_lanoso' /* unused */, 144);
mat(1124, 'papel', 153, 'Papel');
mat(1125, 'livro', 154, 'Livro');
mat(1126, 'gelo_eterno', 155, 'Gelo Eterno');

// Comida
function food(id: number, name: string, tile: number, foodV: number, sat: number, desc?: string): void {
  it({ id, name, kind: 'food', stack: MAX_STACK, tile, food: foodV, saturation: sat, desc });
}
food(1400, 'carne_crua', 160, 3, 1.2, 'Carne Crua');
food(1401, 'carne_assada', 161, 8, 5.0, 'Carne Assada');
food(1402, 'pao', 162, 5, 3.0, 'Pão');
food(1403, 'maca_aurora', 163, 4, 2.4, 'Maçã-aurora');
food(1404, 'fruta_vale', 164, 3, 1.8, 'Fruta-do-vale');
food(1405, 'ovo_pinpim', 165, 2, 0.8, 'Ovo de Pinpim');
food(1406, 'leite_buvana', 166, 4, 2.0, 'Leite de Buvana');
food(1407, 'peixe_cru', 167, 2, 0.4, 'Lambari Cru');
food(1408, 'peixe_assado', 168, 5, 3.0, 'Lambari Assado');

// Ferramentas: [base id por material]
const TOOL_NAMES: Record<string, string> = {
  pickaxe: 'Picareta', axe: 'Machado', shovel: 'Pá', hoe: 'Enxada', sword: 'Espada',
};
const TIER_NAMES: Record<Tier, string> = { 0: '', 1: 'Madeira', 2: 'Pedra', 3: 'Ferro', 4: 'Cristalita' };
const TIER_DUR: Record<Tier, number> = { 0: 32, 1: 59, 2: 131, 3: 250, 4: 1561 };
// Cristalita equivale a diamante. Velocidades: minecraft.wiki/w/Breaking#Mining_efficiency.
const TIER_SPEED: Record<Tier, number> = { 0: 1, 1: 2, 2: 4, 3: 6, 4: 8 };
/**
 * Dano e ticks de carga por material (madeira, pedra, ferro, cristalita) e desgaste por golpe.
 * minecraft.wiki/w/Melee_attack#Attack_damage e #Attack_cooldown; desgaste em /Durability#Tool_&_weapon_durability.
 */
const MELEE: Partial<Record<ToolType, { damage: number[]; ticks: number[]; wear: number }>> = {
  sword: { damage: [4, 5, 6, 7], ticks: [12, 12, 12, 12], wear: 1 },
  axe: { damage: [7, 9, 9, 9], ticks: [25, 25, 22, 20], wear: 2 },
  pickaxe: { damage: [2, 3, 4, 5], ticks: [16, 16, 16, 16], wear: 2 },
  shovel: { damage: [2.5, 3.5, 4.5, 5.5], ticks: [20, 20, 20, 20], wear: 2 },
  hoe: { damage: [1, 1, 1, 1], ticks: [20, 10, 6, 5], wear: 2 },
};

const tools: ToolType[] = ['pickaxe', 'axe', 'shovel', 'hoe', 'sword'];
/** Tile da Picareta de Madeira. Depois vêm os outros materiais e, a cada quatro, a ferramenta seguinte de `tools`. */
export const TOOL_TILES = 1300;
for (const [toff, tool] of tools.entries()) {
  for (const tier of [1, 2, 3, 4] as const) {
    const id = 1200 + toff + (tier - 1) * 5;
    const tile = TOOL_TILES + toff * 4 + tier - 1;
    const melee = MELEE[tool]!;
    it({
      id,
      name: `${tool}_${tier}`,
      kind: 'tool', stack: 1, tool, tier,
      durability: TIER_DUR[tier],
      digSpeed: TIER_SPEED[tier],
      damage: melee.damage[tier - 1],
      meleeCooldownTicks: melee.ticks[tier - 1],
      attackWear: melee.wear,
      tile,
      desc: `${TOOL_NAMES[tool]} de ${TIER_NAMES[tier]}`,
    });
  }
}
it({ id: 1220, name: 'tesoura', kind: 'tool', stack: 1, tool: 'shears', tier: 2, durability: 238, digSpeed: 2, damage: 1, tile: 196, desc: 'Tesoura' });

// Armaduras
const ARMOR_SETS: Array<[number, string, number, number, number[]]> = [
  // [base id, material name, tier visual, durab mult, valores por peça head/chest/legs/feet]
  [1300, 'couro', 0, 5, [1, 3, 2, 1]],
  [1310, 'ferro', 3, 15, [2, 6, 5, 2]],
  [1320, 'cristalita', 4, 33, [3, 8, 6, 3]],
];
const ARMOR_SLOTS: Array<[ArmorSlot, string, number]> = [
  ['head', 'Capacete', 200], ['chest', 'Peitoral', 204], ['legs', 'Calças', 208], ['feet', 'Botas', 212],
];
for (const [base, matName, , durm, vals] of ARMOR_SETS) {
  ARMOR_SLOTS.forEach(([slot, slotName, tile0], i) => {
    it({
      id: base + i,
      name: `arm_${matName}_${slot}`,
      kind: 'armor', stack: 1,
      armor: vals[i], armorSlot: slot,
      durability: [11, 16, 15, 13][i] * durm,
      tile: tile0 + (base === 1300 ? 0 : base === 1310 ? 1 : 2),
      desc: `${slotName} de ${matName === 'couro' ? 'Couro' : matName === 'ferro' ? 'Ferro' : 'Cristalita'}`,
    });
  });
}

// Itens especiais
it({ id: 1500, name: 'bussola', kind: 'special', stack: 1, tile: 220, desc: 'Bússola' });
it({ id: 1501, name: 'mapa', kind: 'special', stack: 1, tile: 221, desc: 'Mapa' });
it({ id: 1502, name: 'balde', kind: 'bucket', stack: 16, tile: 222, desc: 'Balde' });
it({ id: 1503, name: 'balde_agua', kind: 'bucket', stack: 1, tile: 223, desc: 'Balde de Água' });
it({ id: 1504, name: 'balde_lava', kind: 'bucket', stack: 1, tile: 224, desc: 'Balde de Lava' });
it({ id: 1505, name: 'laço' as string, kind: 'special', stack: 1, tile: 225, desc: 'Laço' });
it({ id: 1506, name: 'isqueiro', kind: 'tool', stack: 1, tool: 'none', tier: 1, durability: 64, damage: 1, tile: 156, desc: 'Isqueiro' });

export const ITEMS: readonly (ItemDef | undefined)[] = defs;

export function itemDef(id: number): ItemDef | undefined { return defs[id]; }
export function itemName(id: number): string { return defs[id]?.desc ?? `Item ${id}`; }
export function itemTile(id: number): number { return defs[id]?.tile ?? 0; }

export interface Stack {
  id: number;      // 0 = vazio
  count: number;
  durability?: number; // restante (ferramentas/armadura)
}

export function mkStack(id: number, count = 1, durability?: number): Stack {
  if (durability === undefined) durability = defs[id]?.durability;
  return { id, count, durability };
}
export function emptyStack(): Stack { return { id: 0, count: 0 }; }
export function isEmpty(s: Stack | null | undefined): boolean { return !s || s.id === 0 || s.count <= 0; }
export function maxStack(id: number): number { return defs[id]?.stack ?? MAX_STACK; }

export const ITEM = {
  CARVAO: 1100, COBRE_BRUTO: 1101, CRISTALITA: 1102, PO_LUME: 1103,
  FERRO: 1104, OURO: 1105, COBRE: 1106, GRAVETO: 1107, OSSO: 1108, PLUMA: 1109,
  SEMENTES: 1110, CANA: 1111, TRIGO: 1112, PORTA: 1113, FIBRA: 1114, COURO: 1115,
  FIO: 1116, PO_TROVAO: 1117, TINTA_VIOLETA: 1118, TINTA_SOL: 1119, TINTA_LUA: 1120,
  ESCAMA: 1121, PENA: 1122, PAPEL: 1124, LIVRO: 1125, GELO_ETERNO: 1126,
  PIC_MAD: 1200, MACH_MAD: 1201, PA_MAD: 1202, ENX_MAD: 1203, ESP_MAD: 1204,
  PIC_PED: 1205, MACH_PED: 1206, PA_PED: 1207, ENX_PED: 1208, ESP_PED: 1209,
  PIC_FER: 1210, MACH_FER: 1211, PA_FER: 1212, ENX_FER: 1213, ESP_FER: 1214,
  PIC_CRI: 1215, MACH_CRI: 1216, PA_CRI: 1217, ENX_CRI: 1218, ESP_CRI: 1219,
  TESOURA: 1220,
  PIC_VEIO: 1221, MACH_CUNHA: 1222, PA_FENDA: 1223, LAMINA_MARE: 1224, MALHO_BRASA: 1225,
  PROPULSOR_CENTELHAS: 1226, CAPSULA_CENTELHA: 1227,
  BUSSOLA: 1500, MAPA: 1501, BALDE: 1502, BALDE_AGUA: 1503, BALDE_LAVA: 1504, LACO: 1505,
  ISQUEIRO: 1506,
  ESFERA_MESTRA: 1599,
  POKEBOLA: 1600,
} as const;

// Equipamentos próprios. Cada um fica entre os níveis do Java: dano, carga e desgaste seguem a ferramenta de
// mesmo tipo e nível. Lâmina de Maré e Malho de Brasa têm carga definida pelo jogo (8 e 19 ticks).
it({ id: ITEM.PIC_VEIO, name: 'picareta_de_veio', kind: 'tool', stack: 1, tool: 'pickaxe', tier: 2,
  durability: 160, digSpeed: 5.5, damage: 3, meleeCooldownTicks: 16, attackWear: 2, tile: 1100, desc: 'Picareta de Veio' });
it({ id: ITEM.MACH_CUNHA, name: 'machado_de_cunha', kind: 'tool', stack: 1, tool: 'axe', tier: 3,
  durability: 210, digSpeed: 7, damage: 9, meleeCooldownTicks: 22, attackWear: 2, tile: 1101, desc: 'Machado de Cunha' });
it({ id: ITEM.PA_FENDA, name: 'pa_de_fenda', kind: 'tool', stack: 1, tool: 'shovel', tier: 2,
  durability: 135, digSpeed: 6, damage: 3.5, meleeCooldownTicks: 20, attackWear: 2, tile: 1102, desc: 'Pá de Fenda' });
it({ id: ITEM.LAMINA_MARE, name: 'lamina_de_mare', kind: 'tool', stack: 1, tool: 'sword', tier: 3,
  durability: 220, damage: 6, meleeCooldownTicks: 8, attackWear: 1, tile: 1103, desc: 'Lâmina de Maré' });
it({ id: ITEM.MALHO_BRASA, name: 'malho_de_brasa', kind: 'tool', stack: 1, tool: 'none', tier: 3,
  durability: 280, damage: 10, meleeCooldownTicks: 19, attackWear: 1, tile: 1104, desc: 'Malho de Brasa' });
it({ id: ITEM.PROPULSOR_CENTELHAS, name: 'propulsor_de_centelhas', kind: 'tool', stack: 1, tool: 'none',
  durability: 144, tile: 1105, desc: 'Propulsor de Centelhas',
  ranged: { ammo: ITEM.CAPSULA_CENTELHA, damage: 5, cooldownTicks: 12, speed: 23 } });
mat(ITEM.CAPSULA_CENTELHA, 'capsula_de_centelha', 1106, 'Cápsula de Centelha', 48);

it({ id: ITEM.POKEBOLA, name: 'esfera_captura', kind: 'special', stack: 16, tile: 216, desc: 'Esfera de Captura',
  hint: 'Use em uma criatura para capturar; no topo de um bloco, solta.' });
it({ id: ITEM.ESFERA_MESTRA, name: 'esfera_mestra', kind: 'special', stack: 16, tile: 218, desc: 'Esfera Mestra',
  hint: 'Captura lendárias; no topo de um bloco, solta a criatura.' });

// Os IDs são de MOB e devem corresponder ao guia Aurora. MOB depende deste registro.
/** Lambari (Kyogre) e Brasilha (Zekrom): só a Esfera Mestra os captura. */
const LEGENDARY: ReadonlySet<number> = new Set([5, 14]);
export const isLegendary = (kind: number): boolean => LEGENDARY.has(kind);
const captureSpecies = new Map<number, string>([
  [1, 'Vuvu'], [2, 'Buvana'], [3, 'Pinpim'], [4, 'Fofão'],
  [5, 'Lambari'], [6, 'Pirrê'], [7, 'Luvar'], [8, 'Gelurso'],
  [12, 'Tecenho'], [13, 'Porção'], [14, 'Brasilha'], [15, 'Capivara'],
]);

for (const [kind, species] of captureSpecies) {
  it({
    id: ITEM.POKEBOLA + kind, name: `esfera_ocupada_${kind}`, kind: 'special',
    stack: 1, tile: isLegendary(kind) ? 219 : 217, desc: `Esfera com ${species}`,
    hint: 'Use em uma criatura selvagem para duelar; no topo de um bloco, solta.',
  });
}

export function capturable(kind: number): boolean {
  return captureSpecies.has(kind);
}

/** Esfera que captura a Espécie e volta para a mão quando ela é solta. */
export const ballFor = (kind: number): number => isLegendary(kind) ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA;

export function capturedKind(itemId: number): number | undefined {
  const kind = itemId - ITEM.POKEBOLA;
  return capturable(kind) ? kind : undefined;
}

/** Esfera vazia que captura a Espécie (comum ou Mestra). */
export function emptyBallFor(kind: number): number {
  return ballFor(kind);
}
