// Registro de blocos do Marcocraft — todos originais.

import { createBlockCatalog } from './blockCatalog.js';
import type { AABB } from './math.js';
export type { CatalogBlock, CatalogGroup, CatalogPaint, CatalogPattern } from './blockCatalog.js';

export type Face =
  | 'top' | 'bottom' | 'side' | 'all'
  ;

export type RenderKind =
  | 'cube'       // opaco sólido
  | 'cutout'     // folhas/plantas com alpha test
  | 'translucent'// água/vidro/gelo
  | 'cross'      // plantas em X
  | 'airlike'    // sem render
  | 'crop'       // plantação (quads cruzados baixos)
  | 'door'       // porta fina
  | 'shape'      // bloco sólido com volume parcial
  ;

export type ToolType = 'pickaxe' | 'axe' | 'shovel' | 'hoe' | 'sword' | 'shears' | 'none';
/** Nível mínimo de ferramenta para dropar: 0=qualquer,1=madeira,2=pedra,3=ferro,4=cristalita */
export type Tier = 0 | 1 | 2 | 3 | 4;

export interface BlockShape {
  readonly boxes: readonly AABB[];
  /** Ocupação em subcélulas de meio bloco, na ordem x + 2*z + 4*y. */
  readonly mask: number;
}

export interface BlockDef {
  id: number;
  name: string;
  solid: boolean;          // ocupa volume físico
  shape?: BlockShape;       // volume parcial, quando presente
  opaque: boolean;         // bloqueia luz e oculta face vizinha
  render: RenderKind;
  /** Índices do atlas por face: [topo, lado, base] — se 1 valor, todas. */
  tiles: [number] | [number, number] | [number, number, number];
  /** Dureza do Java, sem unidade; -1 = indestrutível. O tempo sai de `mining`. Fonte: minecraft.wiki/w/Breaking. */
  hardness: number;
  tool: ToolType;          // ferramenta eficaz
  minTier: Tier;           // nível mínimo para soltar o item; 0 = qualquer coisa, até a mão
  /** Velocidade fixa de certas ferramentas neste bloco, no lugar da velocidade do material. */
  toolSpeeds?: Partial<Record<ToolType, number>>;
  light: number;           // emissão 0-15
  /** item dropar (id de item) — padrão: próprio bloco */
  drop?: number | null;
  /** quantidade de drop (ou [min,max] com xpRange aleatório) */
  dropCount?: number | [number, number];
  xp?: number;             // xp drop ao minerar
  fluid?: 'water' | 'lava';
  fluidLevel?: number;     // 0=fonte, 7=máx espalhado
  transparent?: boolean;   // luz passa (vidro, água)
  collide?: boolean;       // colide mesmo não sendo cubo cheio
  climbable?: boolean;
  replaceable?: boolean;   // pode ser substituído ao colocar bloco
  slipperiness?: number;   // atrito do chão; 0,6 é o comum e perto de 1 escorrega
  slowFactor?: number;     // multiplica a velocidade horizontal a cada tick
  flammable?: boolean;
  falls?: boolean;         // cai quando sem suporte (areia, cascalho)
  cropStage?: number;      // estágio de plantação 0-7
  isSapling?: boolean;
  doorPart?: 'bottom' | 'top';
  doorOpen?: boolean;
  interact?: 'workbench' | 'furnace' | 'chest' | 'bed' | 'door' | 'switch';
  food?: boolean;          // bloco comestível (cana?) — não usado
  soundType: 'stone' | 'wood' | 'dirt' | 'sand' | 'gravel' | 'grass' | 'snow' | 'metal' | 'cloth' | 'glass' | 'crop' | 'water' | 'plant';
  itemName?: string;       // nome de exibição pt-BR
}

// ---- ids ----------------------------------------------------------------
export const B = {
  AIR: 0,
  STONE: 1, DIRT: 2, GRASS: 3, SAND: 4, GRAVEL: 5, CLAY: 6,
  SNOWY_GRASS: 7, SNOW: 8, ICE: 9, BEDROCK: 10,
  LOG_TRAU: 11, LOG_PINHO: 12, LOG_SALIX: 13,
  LEAVES_TRAU: 14, LEAVES_PINHO: 15, LEAVES_SALIX: 16,
  PLANKS_TRAU: 17, PLANKS_PINHO: 18, PLANKS_SALIX: 19,
  COBBLE: 20, STONE_BRICKS: 21, MOSS_STONE: 22,
  ORE_COAL: 23, ORE_COPPER: 24, ORE_IRON: 25, ORE_GOLD: 26, ORE_CRISTALITA: 27,
  BLOCK_IRON: 28, BLOCK_GOLD: 29, BLOCK_COPPER: 30, BLOCK_COAL: 31, BLOCK_CRISTALITA: 32,
  GLASS: 33, TORCH: 34, PEDRALUME: 35,
  WATER_0: 36, WATER_1: 37, WATER_2: 38, WATER_3: 39, WATER_4: 40, WATER_5: 41, WATER_6: 42, WATER_7: 43,
  LAVA_0: 44, LAVA_1: 45, LAVA_2: 46, LAVA_3: 47, LAVA_4: 48, LAVA_5: 49, LAVA_6: 50, LAVA_7: 51,
  TALLGRASS: 52, FLOR_VIOLETA: 53, FLOR_SOL: 54, FLOR_LUA: 55,
  CACTO: 56, CANA: 57,
  FARMLAND: 58, FARMLAND_WET: 59,
  TRIGO_0: 60, TRIGO_1: 61, TRIGO_2: 62, TRIGO_3: 63, TRIGO_4: 64, TRIGO_5: 65, TRIGO_6: 66, TRIGO_7: 67,
  WORKBENCH: 68, FURNACE: 69, FURNACE_LIT: 70, CHEST: 71, BED: 72,
  DOOR_C_B: 73, DOOR_C_T: 74, DOOR_O_B: 75, DOOR_O_T: 76,
  LADDER: 77, FENCE: 78,
  SAPLING_TRAU: 79, SAPLING_PINHO: 80, SAPLING_SALIX: 81,
  FIBRA_BLOCK: 82, ESTANTE: 83, ABÓBRUMA: 84,
  OBSIDIANA: 85, NETHERROCHA: 86, AREIA_ALMA: 87, PEDRALUZ: 88, PORTAL: 89,
  SWITCH: 900, SWITCH_ON: 901, CONDUCTOR: 902, LAMP: 903, LAMP_ON: 904,
  SLAB_WOOD: 910, SLAB_STONE: 911,
  STAIR_WOOD_N: 912, STAIR_WOOD_E: 913, STAIR_WOOD_S: 914, STAIR_WOOD_W: 915,
  STAIR_STONE_N: 916, STAIR_STONE_E: 917, STAIR_STONE_S: 918, STAIR_STONE_W: 919,
} as const;

function d(def: BlockDef): BlockDef { return def; }
const S = (name: string, tiles: [number] | [number, number] | [number, number, number], extra: Partial<BlockDef>): BlockDef =>
  d({ id: 0, name, solid: true, opaque: true, render: 'cube', tiles, hardness: 1.5, tool: 'none', minTier: 0, light: 0, soundType: 'stone', ...extra });

const ALL = 0, TS = 1, TB = 2; // helpers de tile slots

// ---- tabela -------------------------------------------------------------
const NAME_ID: Record<string, number> = {
  pedra: B.STONE, terra: B.DIRT, grama: B.GRASS, areia: B.SAND, cascalho: B.GRAVEL, argila: B.CLAY,
  grama_nevada: B.SNOWY_GRASS, neve: B.SNOW, gelo: B.ICE, 'rocha-mae': B.BEDROCK,
  tronco_trau: B.LOG_TRAU, tronco_pinho: B.LOG_PINHO, tronco_salix: B.LOG_SALIX,
  folhas_trau: B.LEAVES_TRAU, folhas_pinho: B.LEAVES_PINHO, folhas_salix: B.LEAVES_SALIX,
  tabuas_trau: B.PLANKS_TRAU, tabuas_pinho: B.PLANKS_PINHO, tabuas_salix: B.PLANKS_SALIX,
  pedregulho: B.COBBLE, tijolos_pedra: B.STONE_BRICKS, pedra_musgosa: B.MOSS_STONE,
  minerio_carvao: B.ORE_COAL, minerio_cobre: B.ORE_COPPER, minerio_ferro: B.ORE_IRON,
  minerio_ouro: B.ORE_GOLD, minerio_cristalita: B.ORE_CRISTALITA,
  bloco_ferro: B.BLOCK_IRON, bloco_ouro: B.BLOCK_GOLD, bloco_cobre: B.BLOCK_COPPER,
  bloco_carvao: B.BLOCK_COAL, bloco_cristalita: B.BLOCK_CRISTALITA,
  vidro: B.GLASS, tocha: B.TORCH, pedralume: B.PEDRALUME,
  capim: B.TALLGRASS, flor_violeta: B.FLOR_VIOLETA, flor_sol: B.FLOR_SOL, flor_lua: B.FLOR_LUA,
  cacto: B.CACTO, cana: B.CANA,
  terra_arada: B.FARMLAND, terra_arada_molhada: B.FARMLAND_WET,
  mesa_trabalho: B.WORKBENCH, fornalha: B.FURNACE, fornalha_acesa: B.FURNACE_LIT,
  bau: B.CHEST, cama: B.BED,
  porta_f_b: B.DOOR_C_B, porta_f_t: B.DOOR_C_T, porta_a_b: B.DOOR_O_B, porta_a_t: B.DOOR_O_T,
  escada_mao: B.LADDER, cerca: B.FENCE,
  muda_trau: B.SAPLING_TRAU, muda_pinho: B.SAPLING_PINHO, muda_salix: B.SAPLING_SALIX,
  bloco_fibra: B.FIBRA_BLOCK, estante: B.ESTANTE, abobruma: B.ABÓBRUMA,
  obsidiana: B.OBSIDIANA, netherrocha: B.NETHERROCHA, areia_alma: B.AREIA_ALMA,
  pedraluz: B.PEDRALUZ, portal: B.PORTAL,
};

const defs: BlockDef[] = [];
function reg(b: BlockDef): void {
  if (b.id === 0 && b.name !== 'ar') {
    const id = NAME_ID[b.name];
    if (id === undefined) throw new Error(`bloco sem id: ${b.name}`);
    b.id = id;
  }
  defs[b.id] = b;
}

reg(S('ar', [0], { solid: false, opaque: false, render: 'airlike', hardness: 0, replaceable: true, collide: false, soundType: 'grass', drop: null }));
reg(d({ id: B.AIR, name: 'ar', solid: false, opaque: false, render: 'airlike', tiles: [0], hardness: 0, tool: 'none', minTier: 0, light: 0, replaceable: true, collide: false, soundType: 'grass', drop: null }));

reg(S('pedra', [1], { hardness: 1.5, tool: 'pickaxe', minTier: 1, drop: B.COBBLE, itemName: 'Pedra' }));
reg(S('terra', [2], { hardness: 0.5, tool: 'shovel', soundType: 'dirt', itemName: 'Terra' }));
reg(S('grama', [3, 4, 2], { hardness: 0.6, tool: 'shovel', soundType: 'grass', drop: B.DIRT, itemName: 'Bloco de Grama' }));
reg(S('areia', [5], { hardness: 0.5, tool: 'shovel', soundType: 'sand', falls: true, itemName: 'Areia' }));
reg(S('cascalho', [6], { hardness: 0.6, tool: 'shovel', soundType: 'gravel', falls: true, itemName: 'Cascalho' }));
reg(S('argila', [7], { hardness: 0.6, tool: 'shovel', soundType: 'dirt', itemName: 'Argila' }));
reg(S('grama_nevada', [8, 9, 2], { hardness: 0.6, tool: 'shovel', soundType: 'snow', drop: B.DIRT, itemName: 'Grama Nevada' }));
reg(S('neve', [8], { hardness: 0.2, tool: 'shovel', minTier: 1, soundType: 'snow', itemName: 'Neve' }));
reg(S('gelo', [10], { hardness: 0.5, tool: 'pickaxe', render: 'translucent', opaque: false, transparent: true, slipperiness: 0.98, soundType: 'glass', drop: null, itemName: 'Gelo' }));
reg(S('rocha-mae', [11], { hardness: -1, itemName: 'Rocha-mãe' }));

const leaves = { hardness: 0.2, tool: 'hoe', toolSpeeds: { shears: 15, sword: 1.5 } } as const;
reg(S('tronco_trau', [12, 13, 12], { hardness: 2, tool: 'axe', soundType: 'wood', itemName: 'Tronco de Trau' }));
reg(S('tronco_pinho', [14, 15, 14], { hardness: 2, tool: 'axe', soundType: 'wood', itemName: 'Tronco de Pinho' }));
reg(S('tronco_salix', [16, 17, 16], { hardness: 2, tool: 'axe', soundType: 'wood', itemName: 'Tronco de Salix' }));
reg(S('folhas_trau', [18], { ...leaves, render: 'cutout', opaque: false, transparent: true, soundType: 'plant', flammable: true, drop: null, itemName: 'Folhas de Trau' }));
reg(S('folhas_pinho', [19], { ...leaves, render: 'cutout', opaque: false, transparent: true, soundType: 'plant', flammable: true, drop: null, itemName: 'Folhas de Pinho' }));
reg(S('folhas_salix', [20], { ...leaves, render: 'cutout', opaque: false, transparent: true, soundType: 'plant', flammable: true, drop: null, itemName: 'Folhas de Salix' }));
reg(S('tabuas_trau', [21], { hardness: 2, tool: 'axe', soundType: 'wood', flammable: true, itemName: 'Tábuas de Trau' }));
reg(S('tabuas_pinho', [22], { hardness: 2, tool: 'axe', soundType: 'wood', flammable: true, itemName: 'Tábuas de Pinho' }));
reg(S('tabuas_salix', [23], { hardness: 2, tool: 'axe', soundType: 'wood', flammable: true, itemName: 'Tábuas de Salix' }));

reg(S('pedregulho', [24], { hardness: 2, tool: 'pickaxe', minTier: 1, itemName: 'Pedregulho' }));
reg(S('tijolos_pedra', [25], { hardness: 1.5, tool: 'pickaxe', minTier: 1, itemName: 'Tijolos de Pedra' }));
reg(S('pedra_musgosa', [26], { hardness: 2, tool: 'pickaxe', minTier: 1, itemName: 'Pedra Musgosa' }));

reg(S('minerio_carvao', [27], { hardness: 3, tool: 'pickaxe', minTier: 1, drop: 1100, xp: 2, itemName: 'Minério de Carvão' }));
reg(S('minerio_cobre', [28], { hardness: 3, tool: 'pickaxe', minTier: 2, drop: 1101, xp: 3, itemName: 'Minério de Cobre' }));
reg(S('minerio_ferro', [29], { hardness: 3, tool: 'pickaxe', minTier: 2, drop: B.ORE_IRON, xp: 3, itemName: 'Minério de Ferro' }));
reg(S('minerio_ouro', [30], { hardness: 3, tool: 'pickaxe', minTier: 3, drop: B.ORE_GOLD, xp: 5, itemName: 'Minério de Ouro' }));
reg(S('minerio_cristalita', [31], { hardness: 3, tool: 'pickaxe', minTier: 3, drop: 1102, xp: 7, itemName: 'Minério de Cristalita' }));

reg(S('bloco_ferro', [32], { hardness: 5, tool: 'pickaxe', minTier: 2, soundType: 'metal', itemName: 'Bloco de Ferro' }));
reg(S('bloco_ouro', [33], { hardness: 3, tool: 'pickaxe', minTier: 3, soundType: 'metal', itemName: 'Bloco de Ouro' }));
reg(S('bloco_cobre', [34], { hardness: 3, tool: 'pickaxe', minTier: 2, soundType: 'metal', itemName: 'Bloco de Cobre' }));
reg(S('bloco_carvao', [35], { hardness: 5, tool: 'pickaxe', minTier: 1, itemName: 'Bloco de Carvão' }));
reg(S('bloco_cristalita', [36], { hardness: 5, tool: 'pickaxe', minTier: 3, light: 8, itemName: 'Bloco de Cristalita' }));

reg(S('vidro', [37], { hardness: 0.3, render: 'translucent', opaque: false, transparent: true, soundType: 'glass', drop: null, itemName: 'Vidro' }));
reg(S('tocha', [38], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0, light: 14, soundType: 'wood', replaceable: false, itemName: 'Tocha' }));
// Próprio do jogo: solta pó como um minério, com a dureza dos minérios do Java.
reg(S('pedralume', [39], { hardness: 3, tool: 'pickaxe', minTier: 1, light: 15, drop: 1103, itemName: 'Pedralume' }));

for (let i = 0; i < 8; i++) {
  reg(S(`agua_${i}`, [40], { id: B.WATER_0 + i, solid: false, collide: false, render: 'translucent', opaque: false, transparent: true, hardness: -1, fluid: 'water', fluidLevel: i, soundType: 'water', drop: null, replaceable: i > 0, itemName: 'Água' }));
  reg(S(`lava_${i}`, [41], { id: B.LAVA_0 + i, solid: false, collide: false, render: 'translucent', opaque: false, transparent: true, hardness: -1, fluid: 'lava', fluidLevel: i, light: i === 0 ? 15 : Math.max(0, 15 - i), soundType: 'water', drop: null, replaceable: i > 0, itemName: 'Lava' }));
}

reg(S('capim', [42], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0, soundType: 'plant', drop: 1110, dropCount: [0, 1], replaceable: true, itemName: 'Capim Alto' }));
reg(S('flor_violeta', [43], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0, soundType: 'plant', replaceable: true, itemName: 'Flor-violeta' }));
reg(S('flor_sol', [44], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0, soundType: 'plant', replaceable: true, itemName: 'Flor-sol' }));
reg(S('flor_lua', [45], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0, soundType: 'plant', replaceable: true, itemName: 'Flor-lua' }));
reg(S('cacto', [46], { hardness: 0.4, soundType: 'cloth', itemName: 'Cacto-verte' }));
reg(S('cana', [47], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0, soundType: 'plant', drop: 1111, replaceable: true, itemName: 'Cana-doce' }));

reg(S('terra_arada', [48], { hardness: 0.6, tool: 'shovel', soundType: 'dirt', drop: B.DIRT, itemName: 'Terra Arada' }));
reg(S('terra_arada_molhada', [49], { hardness: 0.6, tool: 'shovel', soundType: 'dirt', drop: B.DIRT, itemName: 'Terra Arada Molhada' }));
for (let i = 0; i < 8; i++) {
  reg(S(`trigo_${i}`, [50 + i], { id: B.TRIGO_0 + i, solid: false, collide: false, render: 'crop', opaque: false, transparent: true, hardness: 0, soundType: 'crop', cropStage: i, replaceable: true, drop: i === 7 ? 1112 : 1110, dropCount: i === 7 ? [1, 2] : 1, itemName: 'Trigo' }));
}

reg(S('mesa_trabalho', [58, 59, 21], { hardness: 2.5, tool: 'axe', soundType: 'wood', interact: 'workbench', itemName: 'Mesa de Trabalho' }));
reg(S('fornalha', [60, 61, 60], { hardness: 3.5, tool: 'pickaxe', minTier: 1, interact: 'furnace', itemName: 'Fornalha' }));
reg(S('fornalha_acesa', [62, 61, 60], { hardness: 3.5, tool: 'pickaxe', minTier: 1, light: 13, interact: 'furnace', drop: B.FURNACE, itemName: 'Fornalha' }));
reg(S('bau', [63, 64, 64], { hardness: 2.5, tool: 'axe', soundType: 'wood', interact: 'chest', itemName: 'Baú' }));
reg(S('cama', [65], { hardness: 0.2, soundType: 'cloth', interact: 'bed', itemName: 'Cama' }));

reg(S('porta_f_b', [66], { render: 'door', opaque: false, transparent: true, hardness: 3, tool: 'axe', soundType: 'wood', interact: 'door', doorPart: 'bottom', itemName: 'Porta', drop: 1113 }));
reg(S('porta_f_t', [67], { render: 'door', opaque: false, transparent: true, hardness: 3, tool: 'axe', soundType: 'wood', interact: 'door', doorPart: 'top', drop: null, itemName: 'Porta' }));
reg(S('porta_a_b', [68], { solid: false, render: 'door', opaque: false, transparent: true, hardness: 3, tool: 'axe', soundType: 'wood', interact: 'door', doorPart: 'bottom', doorOpen: true, drop: 1113, itemName: 'Porta' }));
reg(S('porta_a_t', [67], { solid: false, render: 'door', opaque: false, transparent: true, hardness: 3, tool: 'axe', soundType: 'wood', interact: 'door', doorPart: 'top', doorOpen: true, drop: null, itemName: 'Porta' }));
reg(S('escada_mao', [69], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0.4, tool: 'axe', soundType: 'wood', climbable: true, itemName: 'Escada' }));
reg(S('cerca', [70], { hardness: 2, tool: 'axe', soundType: 'wood', flammable: true, itemName: 'Cerca' }));

reg(S('muda_trau', [71], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0, soundType: 'plant', replaceable: true, isSapling: true, itemName: 'Muda de Trau' }));
reg(S('muda_pinho', [72], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0, soundType: 'plant', replaceable: true, isSapling: true, itemName: 'Muda de Pinho' }));
reg(S('muda_salix', [73], { solid: false, collide: false, render: 'cross', opaque: false, transparent: true, hardness: 0, soundType: 'plant', replaceable: true, isSapling: true, itemName: 'Muda de Salix' }));

// ---- nether ---------------------------------------------------------------
reg(S('obsidiana', [80], { hardness: 50, tool: 'pickaxe', minTier: 4, soundType: 'stone', itemName: 'Obsidiana' }));
reg(S('netherrocha', [81], { hardness: 0.4, tool: 'pickaxe', minTier: 1, soundType: 'stone', itemName: 'Netherrocha' }));
reg(S('areia_alma', [82], { hardness: 0.5, tool: 'shovel', soundType: 'sand', slowFactor: 0.4, itemName: 'Areia de Alma' }));
reg(S('pedraluz', [83], { hardness: 0.3, light: 15, soundType: 'glass', itemName: 'Pedraluz' }));
reg(S('portal', [84], { solid: false, collide: false, opaque: false, render: 'translucent', transparent: true, hardness: -1, light: 11, soundType: 'glass', drop: null, replaceable: false, itemName: 'Portal' }));
reg(S('bloco_fibra', [74], { hardness: 0.8, tool: 'shears', toolSpeeds: { shears: 5 }, soundType: 'cloth', flammable: true, itemName: 'Bloco de Fibra' }));
reg(S('estante', [75, 21, 21], { hardness: 1.5, tool: 'axe', soundType: 'wood', flammable: true, itemName: 'Estante' }));
reg(S('abobruma', [76, 77, 78], { hardness: 1, tool: 'axe', toolSpeeds: { sword: 1.5 }, soundType: 'wood', itemName: 'Abóbruma' }));

// Circuitos próprios, por analogia: Lever (0,5), Block of Copper (3, picareta de pedra) e Redstone Lamp (0,3).
const lever = { soundType: 'metal', hardness: 0.5 } as const;
const lamp = { soundType: 'metal', hardness: 0.3 } as const;
reg(S('interruptor', [1200], { ...lever, id: B.SWITCH, interact: 'switch', itemName: 'Interruptor' }));
reg(S('interruptor_ligado', [1201], { ...lever, id: B.SWITCH_ON, interact: 'switch', drop: B.SWITCH, light: 3 }));
reg(S('condutor', [1202], { soundType: 'metal', hardness: 3, tool: 'pickaxe', minTier: 2, id: B.CONDUCTOR, itemName: 'Condutor de cobre' }));
reg(S('lampada', [1203], { ...lamp, id: B.LAMP, itemName: 'Lâmpada de cristal' }));
reg(S('lampada_acesa', [1204], { ...lamp, id: B.LAMP_ON, drop: B.LAMP, light: 15 }));

const slabBase: AABB = { minX: 0, minY: 0, minZ: 0, maxX: 1, maxY: 0.5, maxZ: 1 };
const upper: AABB = { ...slabBase, minY: 0.5, maxY: 1 };
function partialShape(boxes: readonly AABB[]): BlockShape {
  let mask = 0;
  for (let iy = 0; iy < 2; iy++) for (let iz = 0; iz < 2; iz++) for (let ix = 0; ix < 2; ix++) {
    const x = ix / 2 + 0.25, y = iy / 2 + 0.25, z = iz / 2 + 0.25;
    if (boxes.some(b => x > b.minX && x < b.maxX && y > b.minY && y < b.maxY && z > b.minZ && z < b.maxZ)) {
      mask |= 1 << (ix + 2 * iz + 4 * iy);
    }
  }
  return { boxes, mask };
}

const slabShape = partialShape([slabBase]);
const stairShapes = [
  partialShape([slabBase, { ...upper, maxZ: 0.5 }]),
  partialShape([slabBase, { ...upper, minX: 0.5 }]),
  partialShape([slabBase, { ...upper, minZ: 0.5 }]),
  partialShape([slabBase, { ...upper, maxX: 0.5 }]),
];
const slabMaterials = [
  { key: 'madeira', name: 'Madeira', tile: 21, slab: B.SLAB_WOOD, stairs: B.STAIR_WOOD_N,
    properties: { hardness: 2, tool: 'axe', soundType: 'wood', flammable: true } },
  { key: 'pedra', name: 'Pedra', tile: 24, slab: B.SLAB_STONE, stairs: B.STAIR_STONE_N,
    properties: { hardness: 2, tool: 'pickaxe', minTier: 1 } },
] as const;
const directions = ['Norte', 'Leste', 'Sul', 'Oeste'];
for (const { key, name, tile, slab, stairs, properties } of slabMaterials) {
  const common = { ...properties, opaque: false, render: 'shape' } as const;
  reg(S(`laje_${key}`, [tile], { ...common, id: slab, shape: slabShape, itemName: `Laje de ${name}` }));
  directions.forEach((direction, index) => {
    reg(S(`degrau_${key}_${direction.toLowerCase()}`, [tile], {
      ...common, id: stairs + index, shape: stairShapes[index], itemName: `Escada de ${name} (${direction})`,
    }));
  });
}

export const CATALOG_BLOCKS = createBlockCatalog(B);
for (const block of CATALOG_BLOCKS) reg(block);

export const BLOCKS: readonly (BlockDef | undefined)[] = defs;
export const BLOCK_COUNT = defs.length;

export function blockDef(id: number): BlockDef {
  const b = defs[id];
  if (!b) throw new Error(`bloco desconhecido: ${id}`);
  return b;
}

export function isOpaque(id: number): boolean { return (defs[id]?.opaque) ?? false; }
export function isSolid(id: number): boolean { return (defs[id]?.solid) ?? false; }
export function isCollidable(id: number): boolean {
  const b = defs[id];
  return !!b && b.solid && b.collide !== false;
}
export function lightEmission(id: number): number { return defs[id]?.light ?? 0; }
export function isTransparent(id: number): boolean { return !isOpaque(id); }
export function isFluid(id: number): 'water' | 'lava' | null { return defs[id]?.fluid ?? null; }
export function fluidLevel(id: number): number { return defs[id]?.fluidLevel ?? 0; }
export function fluidSource(fluid: 'water' | 'lava'): number { return fluid === 'water' ? B.WATER_0 : B.LAVA_0; }

export function isDoor(id: number): boolean {
  return id === B.DOOR_C_B || id === B.DOOR_C_T || id === B.DOOR_O_B || id === B.DOOR_O_T;
}
