import { local, type SafeStorage } from './storage.js';
import { MOB, MOBS, ITEM, SPECIES, itemName, capturedKind, isLegendary } from '@marcocraft/shared';

const themeKey = 'marcocraft.theme';
const THEME_PARAM = 'tema';
/** `?tema=` só existe quando a escolha não pôde ser gravada. */
export const aurora = (new URLSearchParams(globalThis.location?.search).get(THEME_PARAM) ?? local.getItem(themeKey)) === 'aurora';

/** Troca o Tema e recarrega: o atlas e as malhas são criados no início da página. */
export function changeTheme(theme: string): void {
  const url = new URL(location.href);
  if (local.setItem(themeKey, theme)) url.searchParams.delete(THEME_PARAM);
  else url.searchParams.set(THEME_PARAM, theme);
  if (url.href === location.href) location.reload();
  else location.replace(url);
}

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
const species = new Map<number, string>([...dex.map(([id, , name]): [number, string] => [id, name]), ...[...SPECIES.values()].map((s): [number, string] => [s.kind, s.name])]);
/** Nome da Espécie no Tema pedido. */
export const speciesName = (kind: number, inAurora: boolean) => (inAurora && species.get(kind)) || (MOBS[kind]?.name ?? 'Criatura');

export class FieldGuide {
  private seen = new Set<number>();

  constructor(private storage: Pick<SafeStorage, 'getItem' | 'setItem'>) {
    try {
      const saved: unknown = JSON.parse(storage.getItem('marcocraft.guide') ?? '[]');
      if (Array.isArray(saved)) this.seen = new Set(saved.filter(id => species.has(id)));
    } catch { /* Um diário ilegível não impede a entrada no jogo. */ }
  }

  record(kind: number): string {
    const name = species.get(kind);
    if (!name) return 'Aproxime-se e mire em uma criatura';
    if (this.seen.has(kind)) return name;
    this.seen.add(kind);
    if (!this.storage.setItem('marcocraft.guide', JSON.stringify([...this.seen]))) return name + ' · só nesta sessão';
    return 'Descoberta! ' + name + ' · ' + this.progress;
  }

  get progress(): string { return this.seen.size + '/' + species.size; }
  has(id: number): boolean { return this.seen.has(id); }
}

export const guide = aurora ? new FieldGuide(local) : null;
const names: Record<number, string> = {
  1102: 'Cristal de Pikachu', 1103: 'Pó de Charmander', 1117: 'Pó de Centelha',
  1121: 'Escama de Kyogre', 1126: 'Gelo Prismático',
  1500: 'Bússola Boreal', 1501: 'Carta da Expedição', 1505: 'Laço de Trilha',
};
export function displayItem(id: number): string {
  if (!aurora) return itemName(id);
  if (id === ITEM.POKEBOLA) return 'Pokébola';
  const kind = capturedKind(id);
  return kind !== undefined ? (isLegendary(kind) ? 'Esfera Mestra · ' : 'Pokébola · ') + species.get(kind) : names[id] ?? itemName(id);
}
