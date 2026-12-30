// Espécies de criaturas ORIGINAIS do Marcocraft + modelo de caixas hierárquico.

import { ITEM } from './items.js';
import { SPECIES, SPECIES_BY_KIND } from './species/catalog.js';
import type { MobCategory, PokemonType, Species, SpeciesDrop } from './species/types.js';

export type MobKind = number;
export const MOB = {
  // passivos
  VUVU: 1,      // ovelha-like: fibra tosquiável
  BUVANA: 2,    // vaca-like: leite, couro, carne
  PINPIM: 3,    // galinha-like: ovos
  FOFAO: 4,     // porco-like: carne
  LAMBARI: 5,   // peixe
  PIRRE: 6,     // pássaro ambiente
  // neutros
  LUVAR: 7,     // lobo-like domesticável
  GELURSO: 8,   // urso de tundra: ataca se provocado
  // hostis
  ESQUALIDO: 9, // morto-vivo corpo a corpo
  OSSARCO: 10,  // arqueiro esquelético
  SURRAO: 11,   // criatura silenciosa que explode (original)
  TECENHO: 12,  // aranha escaladora
  PORCAO: 13,   // piglin-like do nether: neutro, ataca se provocado
  BRASILHA: 14, // blaze-like: voador que atira
  CAPIVARA: 15, // capivara: passiva, gosta de água
  // especiais
  PLAYER: 100,
  ITEM_DROP: 101,
  XP_ORB: 102,
  ARROW: 103,
} as const;

export interface BoxPart {
  /** offset relativo ao centro do corpo, tamanho em unidades (1 bloco = 1) */
  x: number; y: number; z: number;
  w: number; h: number; d: number;
  tile: number;         // tile do atlas para a caixa
  tint?: [number, number, number];
}

export interface MobDef {
  kind: MobKind;
  name: string;
  category: MobCategory;
  health: number;
  speed: number;
  damage: number;
  width: number; height: number;
  xpDrop: number;
  drops: Array<{ item: number; min: number; max: number; chance: number }>;
  /** comida que atrai/reproduz */
  foodItem?: number;
  /** item usado para domesticar */
  tameItem?: number;
  /** ai flags */
  burnsInSun: boolean;    // pega fogo/foge ao sol
  provokedOnly?: boolean; // só ataca se provocado (neutro hostil)
  /** As da mesma Espécie que reagem juntas, até tantos blocos da atingida; com `alarm`, ela repete o chamado enquanto vê o alvo. */
  rally?: { across: number; up: number; alarm?: boolean };
  explodes?: boolean;
  explodesRadius?: number;
  shootsArrows?: boolean;
  climbs?: boolean;
  flying?: boolean;
  aquatic?: boolean;
  /** Lendária (flag de F1): Esfera Mestra, territorial com `home`. Brasilha legado preserva a reserva antiga. */
  legendary?: boolean;
  /** Mítica (flag de F1): separada da lendária; também exige Esfera Mestra e é territorial. */
  mythical?: boolean;
  /** Número da Pokédex Nacional (1–1025), ausente nos 3 mobs originais. */
  speciesNo?: number;
  canShear?: boolean;
  shearDrops?: number[];
  babyScale?: number;
  nightSpawn?: boolean;
  /**
   * Só nas Espécies que servem de Montaria. `seat`: do pé da criatura ao pé do cavaleiro, em blocos; vale para a física e
   * para os dois Temas, porque cada jogador escolhe o seu e o servidor não o conhece. `back`: altura das costas do modelo
   * clássico quando não chega ao assento; esse modelo é desenhado mais alto enquanto leva alguém.
   */
  mount?: { seat: number; back?: number };
  bodyParts: BoxPart[];
  /** Índices em `bodyParts`: o que gira com a cabeça (a primeira é o eixo), o que balança ao andar e o rabo. */
  head: number[];
  limbs: number[];
  tail?: number;
}

const q = (x: number, y: number, z: number, w: number, h: number, d: number, tile: number, tint?: [number, number, number]): BoxPart =>
  ({ x, y, z, w, h, d, tile, tint });

export const LEGACY_MOBS: Record<number, MobDef> = {
  [MOB.VUVU]: {
    kind: MOB.VUVU, name: 'Vuvu', category: 'passive',
    health: 10, speed: 0.9, damage: 0, width: 0.9, height: 1.1, xpDrop: 3,
    drops: [{ item: 1400, min: 1, max: 2, chance: 1 }],
    foodItem: ITEM.TRIGO, burnsInSun: false, canShear: true,
    shearDrops: [ITEM.FIBRA], babyScale: 0.55, nightSpawn: false,
    head: [1], limbs: [2, 3, 4, 5],
    bodyParts: [
      q(0, 0.55, 0, 0.9, 0.6, 1.1, 232),                    // corpo lanoso
      q(0, 0.85, -0.62, 0.5, 0.5, 0.45, 233),              // cabeça escura
      q(-0.28, 0.25, -0.35, 0.18, 0.5, 0.18, 233),
      q(0.28, 0.25, -0.35, 0.18, 0.5, 0.18, 233),
      q(-0.28, 0.25, 0.35, 0.18, 0.5, 0.18, 233),
      q(0.28, 0.25, 0.35, 0.18, 0.5, 0.18, 233),
    ],
  },
  [MOB.BUVANA]: {
    kind: MOB.BUVANA, name: 'Buvana', category: 'passive',
    health: 12, speed: 0.85, damage: 0, width: 1.0, height: 1.3, xpDrop: 4,
    drops: [{ item: 1400, min: 1, max: 3, chance: 1 }, { item: ITEM.COURO, min: 0, max: 2, chance: 0.8 }],
    foodItem: ITEM.TRIGO, burnsInSun: false, babyScale: 0.55, nightSpawn: false,
    head: [1, 6, 7], limbs: [2, 3, 4, 5],
    bodyParts: [
      q(0, 0.65, 0, 1.0, 0.65, 1.3, 234),
      q(0, 0.95, -0.75, 0.55, 0.5, 0.5, 235),
      q(-0.3, 0.3, -0.4, 0.2, 0.6, 0.2, 234),
      q(0.3, 0.3, -0.4, 0.2, 0.6, 0.2, 234),
      q(-0.3, 0.3, 0.4, 0.2, 0.6, 0.2, 234),
      q(0.3, 0.3, 0.4, 0.2, 0.6, 0.2, 234),
      q(-0.35, 1.25, -0.8, 0.12, 0.25, 0.12, 236),  // chifres
      q(0.35, 1.25, -0.8, 0.12, 0.25, 0.12, 236),
    ],
  },
  [MOB.PINPIM]: {
    kind: MOB.PINPIM, name: 'Pinpim', category: 'passive',
    health: 4, speed: 1.1, damage: 0, width: 0.4, height: 0.7, xpDrop: 2,
    drops: [{ item: ITEM.PLUMA, min: 0, max: 2, chance: 1 }, { item: 1405, min: 0, max: 1, chance: 0.4 }],
    foodItem: ITEM.SEMENTES, burnsInSun: false, babyScale: 0.5, nightSpawn: false,
    head: [1, 2], limbs: [3, 4], tail: 5,
    bodyParts: [
      q(0, 0.35, 0, 0.4, 0.35, 0.5, 237),
      q(0, 0.55, -0.3, 0.28, 0.28, 0.28, 238),
      q(0, 0.5, -0.48, 0.12, 0.12, 0.15, 236),    // bico
      q(-0.1, 0.12, 0, 0.08, 0.25, 0.08, 236),
      q(0.1, 0.12, 0, 0.08, 0.25, 0.08, 236),
      q(0, 0.42, 0.32, 0.3, 0.2, 0.2, 238),       // cauda
    ],
  },
  [MOB.FOFAO]: {
    kind: MOB.FOFAO, name: 'Fofão', category: 'passive',
    health: 10, speed: 0.95, damage: 0, width: 0.9, height: 0.8, xpDrop: 3,
    drops: [{ item: 1400, min: 1, max: 3, chance: 1 }],
    foodItem: ITEM.SEMENTES, burnsInSun: false, babyScale: 0.55, nightSpawn: false,
    head: [1, 2], limbs: [3, 4, 5, 6],
    bodyParts: [
      q(0, 0.45, 0, 0.95, 0.55, 1.1, 239),
      q(0, 0.62, -0.65, 0.55, 0.5, 0.5, 240),
      q(0, 0.6, -0.92, 0.18, 0.15, 0.06, 241),    // focinho
      q(-0.26, 0.18, -0.35, 0.16, 0.36, 0.16, 240),
      q(0.26, 0.18, -0.35, 0.16, 0.36, 0.16, 240),
      q(-0.26, 0.18, 0.35, 0.16, 0.36, 0.16, 240),
      q(0.26, 0.18, 0.35, 0.16, 0.36, 0.16, 240),
    ],
  },
  [MOB.LAMBARI]: {
    kind: MOB.LAMBARI, name: 'Lambari', category: 'aquatic',
    health: 3, speed: 1.2, damage: 0, width: 0.5, height: 0.3, xpDrop: 1,
    drops: [{ item: 1407, min: 1, max: 1, chance: 1 }, { item: ITEM.ESCAMA, min: 0, max: 1, chance: 0.3 }],
    burnsInSun: false, aquatic: true, legendary: true, babyScale: 0.6, nightSpawn: false,
    head: [], limbs: [], tail: 1,
    bodyParts: [
      q(0, 0.15, 0, 0.4, 0.25, 0.7, 242),
      q(0, 0.15, 0.45, 0.06, 0.2, 0.25, 242),     // cauda
      q(0, 0.3, 0, 0.05, 0.15, 0.3, 243),         // barbatana
    ],
  },
  [MOB.PIRRE]: {
    kind: MOB.PIRRE, name: 'Pirrê', category: 'ambient',
    health: 3, speed: 2.0, damage: 0, width: 0.35, height: 0.3, xpDrop: 1,
    mount: { seat: 1.1, back: 0.29 },
    drops: [{ item: ITEM.PENA, min: 0, max: 2, chance: 1 }],
    burnsInSun: false, flying: true, babyScale: 0.6, nightSpawn: false,
    head: [1, 2], limbs: [],
    bodyParts: [
      q(0, 0.15, 0, 0.3, 0.28, 0.4, 244),
      q(0, 0.32, -0.22, 0.22, 0.22, 0.22, 245),
      q(0, 0.28, -0.38, 0.08, 0.08, 0.12, 236),
      q(-0.22, 0.15, 0, 0.15, 0.06, 0.3, 245),    // asas
      q(0.22, 0.15, 0, 0.15, 0.06, 0.3, 245),
    ],
  },
  [MOB.LUVAR]: {
    kind: MOB.LUVAR, name: 'Luvar', category: 'neutral',
    health: 16, speed: 1.5, damage: 4, width: 0.7, height: 0.8, xpDrop: 3,
    drops: [],
    tameItem: ITEM.OSSO, provokedOnly: true, rally: { across: 16, up: 10 }, // minecraft.wiki/w/Wolf#Behavior
    burnsInSun: false, babyScale: 0.55, nightSpawn: false,
    head: [1, 2, 3, 4], limbs: [5, 6, 7, 8], tail: 9,
    bodyParts: [
      q(0, 0.42, 0, 0.55, 0.5, 0.95, 246),
      q(0, 0.6, -0.55, 0.4, 0.4, 0.4, 247),
      q(0, 0.55, -0.8, 0.2, 0.16, 0.12, 248),     // focinho
      q(-0.18, 0.85, -0.55, 0.1, 0.18, 0.06, 247),// orelhas
      q(0.18, 0.85, -0.55, 0.1, 0.18, 0.06, 247),
      q(-0.16, 0.2, -0.3, 0.12, 0.4, 0.12, 247),
      q(0.16, 0.2, -0.3, 0.12, 0.4, 0.12, 247),
      q(-0.16, 0.2, 0.3, 0.12, 0.4, 0.12, 247),
      q(0.16, 0.2, 0.3, 0.12, 0.4, 0.12, 247),
      q(0, 0.5, 0.55, 0.12, 0.12, 0.35, 247),     // rabo
    ],
  },
  [MOB.GELURSO]: {
    kind: MOB.GELURSO, name: 'Gelurso', category: 'neutral',
    health: 30, speed: 1.1, damage: 6, width: 1.2, height: 1.4, xpDrop: 6,
    drops: [{ item: 1407, min: 0, max: 2, chance: 0.6 }],
    provokedOnly: true, burnsInSun: false, babyScale: 0.5, nightSpawn: false,
    head: [1, 2, 7, 8], limbs: [3, 4, 5, 6],
    bodyParts: [
      q(0, 0.7, 0, 1.1, 0.8, 1.5, 249),
      q(0, 1.05, -0.85, 0.6, 0.55, 0.5, 249),
      q(0, 1.0, -1.12, 0.3, 0.2, 0.1, 250),
      q(-0.35, 0.28, -0.5, 0.28, 0.55, 0.28, 250),
      q(0.35, 0.28, -0.5, 0.28, 0.55, 0.28, 250),
      q(-0.35, 0.28, 0.5, 0.28, 0.55, 0.28, 250),
      q(0.35, 0.28, 0.5, 0.28, 0.55, 0.28, 250),
      q(-0.35, 1.4, -0.85, 0.14, 0.16, 0.14, 250),
      q(0.35, 1.4, -0.85, 0.14, 0.16, 0.14, 250),
    ],
  },
  [MOB.ESQUALIDO]: {
    kind: MOB.ESQUALIDO, name: 'Esquálido', category: 'hostile',
    health: 20, speed: 1.05, damage: 3, width: 0.6, height: 1.8, xpDrop: 5,
    drops: [{ item: ITEM.FIO, min: 0, max: 2, chance: 0.6 }],
    burnsInSun: true, babyScale: 0.5, nightSpawn: true,
    head: [1], limbs: [2, 3, 4, 5],
    bodyParts: [
      q(0, 1.1, 0, 0.5, 0.7, 0.28, 228),          // torso
      q(0, 1.62, 0, 0.42, 0.42, 0.42, 229),       // cabeça
      q(-0.33, 1.12, -0.15, 0.14, 0.6, 0.14, 228),// braços estendidos
      q(0.33, 1.12, -0.15, 0.14, 0.6, 0.14, 228),
      q(-0.13, 0.38, 0, 0.16, 0.75, 0.16, 230),
      q(0.13, 0.38, 0, 0.16, 0.75, 0.16, 230),
    ],
  },
  [MOB.OSSARCO]: {
    kind: MOB.OSSARCO, name: 'Ossarco', category: 'hostile',
    health: 16, speed: 1.15, damage: 3, width: 0.6, height: 1.8, xpDrop: 5,
    drops: [{ item: ITEM.OSSO, min: 0, max: 2, chance: 1 }],
    burnsInSun: true, shootsArrows: true, babyScale: 0.5, nightSpawn: true,
    head: [1], limbs: [2, 3, 4, 5],
    bodyParts: [
      q(0, 1.1, 0, 0.45, 0.65, 0.24, 226),
      q(0, 1.62, 0, 0.4, 0.4, 0.4, 227),
      q(-0.32, 1.1, 0, 0.12, 0.6, 0.12, 226),
      q(0.32, 1.1, 0, 0.12, 0.6, 0.12, 226),
      q(-0.12, 0.38, 0, 0.14, 0.75, 0.14, 226),
      q(0.12, 0.38, 0, 0.14, 0.75, 0.14, 226),
    ],
  },
  [MOB.SURRAO]: {
    kind: MOB.SURRAO, name: 'Surrão', category: 'hostile',
    health: 16, speed: 1.2, damage: 0, width: 0.5, height: 1.2, xpDrop: 5,
    drops: [{ item: ITEM.PO_TROVAO, min: 0, max: 2, chance: 1 }],
    burnsInSun: false, explodes: true, explodesRadius: 3, babyScale: 0.5, nightSpawn: true,
    head: [1], limbs: [2, 3, 4, 5],
    bodyParts: [
      q(0, 0.6, 0, 0.45, 1.0, 0.45, 251),         // corpo cilíndrico alto cinza
      q(0, 1.25, 0, 0.5, 0.35, 0.5, 252),         // cabeça larga
      q(-0.15, 0.12, 0, 0.12, 0.25, 0.12, 251),
      q(0.15, 0.12, 0, 0.12, 0.25, 0.12, 251),
      q(-0.15, 0.12, -0.2, 0.12, 0.25, 0.12, 251),
      q(0.15, 0.12, -0.2, 0.12, 0.25, 0.12, 251),
    ],
  },
  [MOB.TECENHO]: {
    kind: MOB.TECENHO, name: 'Tecenho', category: 'hostile',
    health: 14, speed: 1.4, damage: 2, width: 1.2, height: 0.7, xpDrop: 4,
    drops: [{ item: ITEM.FIO, min: 1, max: 3, chance: 1 }],
    burnsInSun: false, climbs: true, babyScale: 0.5, nightSpawn: true,
    head: [1], limbs: [2, 3, 4, 5, 6, 7],
    bodyParts: [
      q(0, 0.45, 0, 1.0, 0.4, 0.9, 253),
      q(0, 0.5, -0.55, 0.45, 0.35, 0.35, 254),
      q(-0.55, 0.3, -0.3, 0.4, 0.08, 0.08, 253),  // pernas
      q(0.55, 0.3, -0.3, 0.4, 0.08, 0.08, 253),
      q(-0.55, 0.3, 0, 0.4, 0.08, 0.08, 253),
      q(0.55, 0.3, 0, 0.4, 0.08, 0.08, 253),
      q(-0.55, 0.3, 0.3, 0.4, 0.08, 0.08, 253),
      q(0.55, 0.3, 0.3, 0.4, 0.08, 0.08, 253),
    ],
  },
  [MOB.PORCAO]: {
    kind: MOB.PORCAO, name: 'Porção', category: 'neutral',
    health: 16, speed: 1.2, damage: 5, width: 0.7, height: 1.6, xpDrop: 5,
    drops: [{ item: ITEM.COURO, min: 0, max: 2, chance: 0.7 }, { item: ITEM.OURO, min: 0, max: 1, chance: 0.3 }],
    provokedOnly: true, rally: { across: 33, up: 10, alarm: true }, // minecraft.wiki/w/Zombified_Piglin#Hostility
    burnsInSun: false, babyScale: 0.55, nightSpawn: true,
    head: [1, 2, 3, 4], limbs: [5, 6, 7, 8],
    bodyParts: [
      q(0, 0.85, 0, 0.55, 0.75, 0.32, 234, [0.85, 0.5, 0.5]),   // torso rosado
      q(0, 1.5, 0, 0.5, 0.5, 0.42, 235, [0.85, 0.55, 0.55]),    // cabeça com focinho
      q(0, 1.45, -0.28, 0.3, 0.18, 0.12, 241, [0.7, 0.4, 0.4]), // focinho
      q(-0.3, 1.78, 0, 0.12, 0.14, 0.08, 236, [0.9, 0.6, 0.6]), // orelhas
      q(0.3, 1.78, 0, 0.12, 0.14, 0.08, 236, [0.9, 0.6, 0.6]),
      q(-0.34, 0.85, 0, 0.14, 0.7, 0.14, 234, [0.85, 0.5, 0.5]),
      q(0.34, 0.85, 0, 0.14, 0.7, 0.14, 234, [0.85, 0.5, 0.5]),
      q(-0.16, 0.3, 0, 0.16, 0.6, 0.16, 240, [0.7, 0.4, 0.4]),
      q(0.16, 0.3, 0, 0.16, 0.6, 0.16, 240, [0.7, 0.4, 0.4]),
    ],
  },
  [MOB.BRASILHA]: {
    kind: MOB.BRASILHA, name: 'Brasilha', category: 'neutral', provokedOnly: true, legendary: true,
    health: 14, speed: 0.9, damage: 4, width: 0.6, height: 1.6, xpDrop: 8,
    mount: { seat: 1.1 },
    drops: [{ item: ITEM.PO_TROVAO, min: 0, max: 2, chance: 0.8 }, { item: ITEM.GELO_ETERNO, min: 0, max: 1, chance: 0.2 }],
    burnsInSun: false, shootsArrows: true, flying: true, babyScale: 0.5, nightSpawn: true,
    head: [0], limbs: [],
    bodyParts: [
      q(0, 1.35, 0, 0.35, 0.35, 0.35, 149, [1.0, 0.75, 0.2]),    // cabeça incandescente
      q(-0.3, 0.9, 0, 0.08, 0.8, 0.08, 140, [1.0, 0.8, 0.3]),    // bastões girando
      q(0.3, 0.9, 0, 0.08, 0.8, 0.08, 140, [1.0, 0.8, 0.3]),
      q(0, 0.9, -0.3, 0.08, 0.8, 0.08, 140, [1.0, 0.8, 0.3]),
      q(0, 0.9, 0.3, 0.08, 0.8, 0.08, 140, [1.0, 0.8, 0.3]),
      q(-0.21, 0.9, -0.21, 0.08, 0.8, 0.08, 140, [1.0, 0.8, 0.3]),
      q(0.21, 0.9, -0.21, 0.08, 0.8, 0.08, 140, [1.0, 0.8, 0.3]),
    ],
  },
  [MOB.CAPIVARA]: {
    kind: MOB.CAPIVARA, name: 'Capivara', category: 'passive',
    health: 12, speed: 0.8, damage: 0, width: 0.8, height: 0.7, xpDrop: 3,
    drops: [{ item: 1400, min: 0, max: 2, chance: 0.8 }],
    foodItem: ITEM.CANA, burnsInSun: false, babyScale: 0.6, nightSpawn: false,
    head: [1, 2, 7, 8], limbs: [3, 4, 5, 6],
    bodyParts: [
      q(0, 0.4, 0, 0.85, 0.5, 1.15, 78, [0.75, 0.55, 0.35]),     // corpo marrom
      q(0, 0.55, -0.68, 0.45, 0.4, 0.4, 78, [0.7, 0.5, 0.32]),   // cabeça grande
      q(0, 0.5, -0.92, 0.2, 0.14, 0.1, 236, [0.5, 0.35, 0.22]),  // focinho
      q(-0.25, 0.16, -0.3, 0.14, 0.32, 0.14, 78, [0.6, 0.42, 0.26]),
      q(0.25, 0.16, -0.3, 0.14, 0.32, 0.14, 78, [0.6, 0.42, 0.26]),
      q(-0.25, 0.16, 0.3, 0.14, 0.32, 0.14, 78, [0.6, 0.42, 0.26]),
      q(0.25, 0.16, 0.3, 0.14, 0.32, 0.14, 78, [0.6, 0.42, 0.26]),
      q(-0.14, 0.82, -0.72, 0.1, 0.1, 0.06, 236, [0.6, 0.42, 0.26]), // orelhinhas
      q(0.14, 0.82, -0.72, 0.1, 0.1, 0.06, 236, [0.6, 0.42, 0.26]),
    ],
  },
};

const clampNum = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

function hexTint(color: string): [number, number, number] {
  const n = parseInt(color.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return [clampNum(r / 255, 0.15, 1), clampNum(g / 255, 0.15, 1), clampNum(b / 255, 0.15, 1)];
}

/** Material e chance-base por tipo primário para os drops derivados das 1013 espécies novas. */
export const TYPE_MATERIAL_DROPS: Readonly<Record<PokemonType, { item: number; chance: number }>> = {
  Normal: { item: ITEM.COURO, chance: 0.12 },
  Fire: { item: ITEM.CARVAO, chance: 0.18 },
  Water: { item: ITEM.ESCAMA, chance: 0.12 },
  Electric: { item: ITEM.PO_TROVAO, chance: 0.1 },
  Grass: { item: ITEM.SEMENTES, chance: 0.18 },
  Ice: { item: ITEM.GELO_ETERNO, chance: 0.04 },
  Fighting: { item: ITEM.OSSO, chance: 0.14 },
  Poison: { item: ITEM.TINTA_VIOLETA, chance: 0.14 },
  Ground: { item: ITEM.GRAVETO, chance: 0.2 },
  Flying: { item: ITEM.PLUMA, chance: 0.14 },
  Psychic: { item: ITEM.TINTA_SOL, chance: 0.1 },
  Bug: { item: ITEM.FIO, chance: 0.14 },
  Rock: { item: ITEM.COBRE_BRUTO, chance: 0.12 },
  Ghost: { item: ITEM.TINTA_LUA, chance: 0.12 },
  Dragon: { item: ITEM.ESCAMA, chance: 0.1 },
  Dark: { item: ITEM.COURO, chance: 0.12 },
  Steel: { item: ITEM.FERRO, chance: 0.06 },
  Fairy: { item: ITEM.PO_LUME, chance: 0.12 },
};

/** Regras numéricas observáveis (documentadas em docs/balanceamento.md). */
export const SPECIES_BALANCE = {
  health: { formula: 'max(4, round(hp / 4))', min: 4, max: 64 },
  speed: { formula: 'clamp(0.55 + spe / 180, 0.55, 2.2)', min: 0.55, max: 2.2 },
  damageHostile: { formula: 'max(1, round(max(atk, spa) / 20))', min: 1, max: 10 },
  damageNeutral: { formula: 'max(1, round(max(atk, spa) / 25))', min: 1, max: 8 },
  xp: { formula: 'round((total - 200) / 90) + 2 + bônus raro (lendária +2, mítica +3)', min: 2, max: 11 },
  mount: { minHeight: 1.6, minWidth: 1.1, seat: 'clamp(height * 0.55, 0.9, 1.5)' },
  foodChance: { grassPassive: 0.12, grassRare: 0.25 },
  rareMaterial: { legendary: 0.4, mythical: 0.3 },
} as const;

const FRUTA_DO_VALE = 1404;

/**
 * Drops padrão das espécies novas, derivados de tipo/arquétipo/raridade.
 * `Species.drops` (quando o lote define, inclusive `[]`) substitui a derivação por completo.
 * Nunca inclui carne/ovo/leite/peixe dos legados (1400, 1405, 1406, 1407): os 12 legados
 * continuam sendo a fonte de sobrevivência, e comida nova só cai como fruta rara de Planta.
 */
export function deriveSpeciesDrops(s: Species): SpeciesDrop[] {
  if (s.drops !== null) return s.drops.map(d => ({ ...d }));
  const rare = s.rarity === 'legendary' || s.rarity === 'mythical';
  const mult = s.archetype === 'hostile' ? 1.25 : s.archetype === 'neutral' ? 1.1 : 1;
  const scale = (chance: number): number => Math.round(clampNum(chance * mult * (rare ? 2.5 : 1), 0, 0.6) * 100) / 100;
  const out = new Map<number, SpeciesDrop>();
  const add = (item: number, chance: number): void => {
    if (!(chance > 0)) return;
    const prev = out.get(item);
    if (!prev || chance > prev.chance) out.set(item, { item, min: 0, max: 1, chance });
  };
  const [primary, secondary] = s.types;
  if (primary) {
    const m = TYPE_MATERIAL_DROPS[primary];
    add(m.item, scale(m.chance));
  }
  if (secondary) {
    const m = TYPE_MATERIAL_DROPS[secondary];
    add(m.item, scale(m.chance * 0.6));
  }
  if (rare) add(ITEM.CRISTALITA, s.rarity === 'legendary' ? 0.4 : 0.3);
  if (s.types.includes('Grass') && (s.archetype === 'passive' || s.archetype === 'ambient')) {
    add(FRUTA_DO_VALE, rare ? 0.25 : 0.12);
  }
  return [...out.values()];
}

/** Montaria derivada para espécies novas grandes e não aquáticas/hostis; `Species.mount` tem prioridade. */
export function deriveSpeciesMount(s: Species, aquatic: boolean, explodes: boolean): MobDef['mount'] | undefined {
  if (s.mount) return { ...s.mount };
  if (aquatic || explodes || s.archetype === 'hostile') return undefined;
  if (s.size[1] < SPECIES_BALANCE.mount.minHeight || s.size[0] < SPECIES_BALANCE.mount.minWidth) return undefined;
  const seat = Math.round(clampNum(s.size[1] * 0.55, 0.9, 1.5) * 100) / 100;
  return { seat };
}

/**
 * MobDef derivado do catálogo para as 1013 espécies novas.
 * F1 fornece o mínimo válido (corpo/caixas de fallback e stats-base); F3b refina IA/drops/economia.
 * As caixas reais do modelo vêm do módulo lazy de F2a no cliente.
 */
export function buildSpeciesDef(s: Species): MobDef {
  const { width, height } = { width: s.size[0], height: s.size[1] };
  const category = s.category;
  // Quem revida (hostil, neutro ou provocado — inclusive lendárias aquáticas/voadoras) tem dano;
  // passivos não provocados ficam em 0.
  const active = category === 'hostile' || category === 'neutral' || s.flags.provokedOnly === true;
  const waterType = s.types.includes('Water');
  const flying = s.flags.flying === true;
  // Voadores aquáticos (Gyarados, Wingull etc.) nadam E pairam sem virar lendários.
  const aquatic = s.flags.aquatic === true || category === 'aquatic' || (waterType && flying);
  const explodes = s.flags.explodes === true;
  const legendary = s.flags.legendary === true;
  const mythical = s.flags.mythical === true;
  const health = s.statsOverride?.health ?? Math.max(4, Math.round(s.stats.hp / 4));
  const speed = s.statsOverride?.speed ?? Math.round(clampNum(0.55 + s.stats.spe / 180, 0.55, 2.2) * 100) / 100;
  const offense = Math.max(s.stats.atk, s.stats.spa);
  const damage = s.statsOverride?.damage ?? (active
    ? Math.max(1, Math.round(offense / (category === 'hostile' ? 20 : 25)))
    : 0);
  const rareBonus = s.rarity === 'legendary' ? 2 : s.rarity === 'mythical' ? 3 : 0;
  const xpDrop = s.statsOverride?.xpDrop ?? clampNum(Math.round((s.stats.total - 200) / 90) + 2 + rareBonus, 2, 40);
  const main = hexTint(s.palette[0]);
  const box = q(0, Math.min(height / 2, 2), 0, width, height, width, 226, main);
  const def: MobDef = {
    kind: s.kind,
    name: s.name,
    category,
    health,
    speed,
    damage,
    width,
    height,
    xpDrop,
    drops: deriveSpeciesDrops(s),
    burnsInSun: s.flags.burnsInSun === true,
    provokedOnly: s.flags.provokedOnly === true || category === 'neutral',
    explodes,
    explodesRadius: s.flags.explodesRadius,
    shootsArrows: s.flags.shootsArrows === true,
    climbs: s.flags.climbs === true,
    flying,
    aquatic,
    // F1 classifica raridade; F3b só consome as flags separadas (territorial = lendária ou mítica).
    legendary,
    mythical,
    speciesNo: s.no,
    foodItem: s.flags.foodItem,
    tameItem: s.flags.tameItem,
    canShear: s.flags.canShear === true,
    shearDrops: s.flags.shearDrops ? [...s.flags.shearDrops] : undefined,
    babyScale: s.flags.babyScale,
    nightSpawn: s.flags.nightSpawn,
    rally: s.flags.rally,
    mount: deriveSpeciesMount(s, aquatic, explodes),
    head: [],
    limbs: [],
    bodyParts: [box],
  };
  return def;
}

const SPECIES_MOB_DEFS: Record<number, MobDef> = {};
for (const s of SPECIES) {
  if (!s.legacy) SPECIES_MOB_DEFS[s.kind] = buildSpeciesDef(s);
}

/** Todas as criaturas do jogo: os 15 mobs clássicos + as 1013 espécies novas. */
export const MOBS: Record<number, MobDef> = { ...LEGACY_MOBS, ...SPECIES_MOB_DEFS };

export function mobDef(kind: number): MobDef | undefined { return MOBS[kind]; }

export function isKnownSpeciesKind(kind: number): boolean { return SPECIES_BY_KIND.has(kind); }
