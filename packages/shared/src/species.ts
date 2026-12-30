// Espécies aquáticas e lendárias, criadas para o Marcocraft e iguais nos dois Temas. Uma linha por Espécie.
// O ID vai para o mundo salvo e para os itens de captura: só acrescente no fim de cada lista.

export type Movement = 'walk' | 'fly' | 'swim';
export interface Species {
  kind: number;
  name: string;
  /** Elemento mostrado no diário. */
  element: string;
  move: Movement;
  width: number; height: number;
  health: number;
  /** 0: foge quando apanha. */
  damage: number;
  legendary: boolean;
}
type Row = [name: string, element: string, move: Movement, width: number, height: number, health: number, damage: number];

const water: Row[] = [
  ['Pirajá', 'Rio', 'swim', .5, .4, 5, 0],
  ['Tucunim', 'Rio', 'swim', .6, .6, 8, 0],
  ['Arraião', 'Rio', 'swim', 1.2, .4, 14, 3],
  ['Botinho', 'Rio', 'swim', .9, .8, 20, 0],
  ['Peixe-lua', 'Mar', 'swim', .6, 1.1, 14, 0],
  ['Jacundá', 'Rio', 'swim', .5, .4, 6, 0],
  ['Tartarugão', 'Rio', 'swim', 1.2, .8, 28, 0],
  ['Lontrinha', 'Rio', 'swim', .6, .6, 12, 0],
  ['Caranguejola', 'Mar', 'swim', .9, .6, 16, 3],
  ['Polvilho', 'Mar', 'swim', .7, .8, 12, 0],
  ['Agulhão', 'Mar', 'swim', .5, .4, 10, 3],
  ['Baiacuri', 'Mar', 'swim', .6, .6, 9, 2],
  ['Medusina', 'Mar', 'swim', .6, .9, 7, 0],
  ['Sucurim', 'Rio', 'swim', .9, .6, 22, 4],
  ['Peixe-boim', 'Rio', 'swim', 1.3, 1.0, 30, 0],
  ['Baleluna', 'Mar', 'swim', 2.6, 1.9, 70, 0],
];
const legends: Row[] = [
  ['Boitatá', 'Brasa', 'walk', 1.1, 2.0, 80, 7],
  ['Harpião', 'Vento', 'fly', 1.2, 1.7, 60, 6],
  ['Onça-geada', 'Gelo', 'walk', 1.3, 1.4, 70, 7],
  ['Tamandurei', 'Mata', 'walk', 1.5, 1.8, 90, 7],
  ['Mapinguari', 'Mata', 'walk', 1.5, 2.6, 110, 9],
  ['Condor-trovão', 'Trovão', 'fly', 1.4, 1.8, 70, 7],
  ['Lobo-guarané', 'Brasa', 'walk', 1.0, 1.9, 60, 6],
  ['Tatu-serra', 'Pedra', 'walk', 1.7, 1.6, 120, 6],
  ['Cabrarocha', 'Cristal', 'walk', 1.1, 1.7, 60, 6],
  ['Mariposa-lua', 'Luar', 'fly', 1.1, 1.4, 50, 0],
  ['Anta-névoa', 'Névoa', 'walk', 1.3, 1.5, 80, 5],
  ['Curupirá', 'Mata', 'walk', .7, 1.3, 60, 6],
  ['Sentinela de Granito', 'Pedra', 'walk', 1.6, 2.6, 120, 9],
  ['Garça-aurora', 'Aurora', 'fly', 1.0, 2.0, 60, 5],
  ['Bode-do-sino', 'Metal', 'walk', 1.2, 1.7, 70, 6],
  ['Coruja-astrolábio', 'Metal', 'fly', 1.1, 1.6, 60, 5],
  ['Preguiça-anciã', 'Mata', 'walk', 1.6, 2.2, 110, 0],
  ['Lagarto-obsidiana', 'Pedra', 'walk', 1.5, 1.2, 80, 7],
  ['Colibri-prisma', 'Cristal', 'fly', .7, 1.0, 40, 0],
  ['Urso-avalanche', 'Gelo', 'walk', 1.6, 2.1, 110, 9],
  ['Raposa-cometa', 'Céu', 'walk', .9, 1.2, 60, 6],
  ['Besouro-farol', 'Luz', 'walk', 1.1, 1.0, 70, 5],
  ['Cervo-raiz', 'Mata', 'walk', 1.3, 2.3, 80, 6],
  ['Vaga-nuvem', 'Névoa', 'fly', 1.2, 1.4, 60, 5],
];

/** Os IDs 100–103 são de jogador, item, XP e flecha. */
const FIRST_WATER = 20, FIRST_LEGEND = 110;
const read = (rows: Row[], first: number, legendary: boolean): Species[] =>
  rows.map(([name, element, move, width, height, health, damage], i) =>
    ({ kind: first + i, name, element, move, width, height, health, damage, legendary }));

export const WATER_SPECIES: readonly Species[] = read(water, FIRST_WATER, false);
export const LEGENDARY_SPECIES: readonly Species[] = read(legends, FIRST_LEGEND, true);
export const SPECIES: ReadonlyMap<number, Species> = new Map([...WATER_SPECIES, ...LEGENDARY_SPECIES].map(s => [s.kind, s]));

export const isLegendary = (kind: number): boolean => SPECIES.get(kind)?.legendary === true;
