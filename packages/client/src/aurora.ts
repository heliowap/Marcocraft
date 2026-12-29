import { MOB, MOBS, ITEM, itemName, capturedKind } from '@blocaria/shared';

export const themeKey = 'blocaria.theme';
export const aurora = globalThis.localStorage?.getItem(themeKey) === 'aurora';

export const dex = [
  [MOB.BUVANA, 1, 'Bulbasaur', 'Planta', '#27634d'],
  [MOB.CAPIVARA, 3, 'Venusaur', 'Planta', '#27634d'],
  [MOB.PINPIM, 4, 'Charmander', 'Fogo', '#91472e'],
  [MOB.PORCAO, 5, 'Charmeleon', 'Fogo', '#91472e'],
  [MOB.PIRRE, 6, 'Charizard', 'Fogo · Voador', '#91472e'],
  [MOB.FOFAO, 7, 'Squirtle', 'Água', '#27528a'],
  [MOB.GELURSO, 9, 'Blastoise', 'Água', '#27528a'],
  [MOB.TECENHO, 10, 'Caterpie', 'Inseto', '#4c6625'],
  [MOB.LUVAR, 19, 'Rattata', 'Normal', '#675879'],
  [MOB.VUVU, 25, 'Pikachu', 'Elétrico', '#805718'],
  [MOB.LAMBARI, 382, 'Kyogre', 'Água', '#27528a'],
  [MOB.BRASILHA, 644, 'Zekrom', 'Dragão · Elétrico', '#433e70'],
] as const;
const species = new Map<number, string>(dex.map(([id, , name]) => [id, name]));
/** Nome da Espécie no Tema pedido. */
export const speciesName = (kind: number, inAurora: boolean) => (inAurora && species.get(kind)) || (MOBS[kind]?.name ?? 'Criatura');

export class FieldGuide {
  private seen = new Set<number>();

  constructor(private storage: Pick<Storage, 'getItem' | 'setItem'>) {
    try {
      const saved: unknown = JSON.parse(storage.getItem('blocaria.guide') ?? '[]');
      if (Array.isArray(saved)) this.seen = new Set(saved.filter(id => species.has(id)));
    } catch { /* Um diário ilegível não impede a entrada no jogo. */ }
  }

  record(kind: number): string {
    const name = species.get(kind);
    if (!name) return 'Aproxime-se e mire em um Pokémon';
    if (this.seen.has(kind)) return name;
    this.seen.add(kind);
    try { this.storage.setItem('blocaria.guide', JSON.stringify([...this.seen])); }
    catch { return name + ' · só nesta sessão'; }
    return 'Descoberta! ' + name + ' · ' + this.progress;
  }

  get progress(): string { return this.seen.size + '/' + species.size; }
  has(id: number): boolean { return this.seen.has(id); }
}

export const guide = aurora ? new FieldGuide(localStorage) : null;
const names: Record<number, string> = {
  1102: 'Cristal de Pikachu', 1103: 'Pó de Charmander', 1117: 'Pó de Centelha',
  1121: 'Escama de Kyogre', 1126: 'Gelo Prismático',
  1500: 'Bússola Boreal', 1501: 'Carta da Expedição', 1505: 'Laço de Trilha',
};
export function displayItem(id: number): string {
  if (!aurora) return itemName(id);
  if (id === ITEM.POKEBOLA) return 'Pokébola';
  const kind = capturedKind(id);
  return kind !== undefined ? 'Pokébola · ' + species.get(kind) : names[id] ?? itemName(id);
}
