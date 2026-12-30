import { local, type SafeStorage } from './storage.js';
import {
  MOBS, itemName, capturedKind, isRare, SPECIES, speciesByKind, speciesDisplayName,
  speciesTypeLabel, TYPE_COLORS, POKEBALL_ITEM_ID,
} from '@marcocraft/shared';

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
  else location.replace(url.href);
}

/** [kind, número, nome oficial, tipos em PT, cor principal] — derivado do catálogo das 1025. */
export const dex = SPECIES.map(s => [
  s.kind, s.no, s.name, speciesTypeLabel(s.kind), TYPE_COLORS[s.types[0]] ?? '#8e8e8e',
] as const);

/** Nome da Espécie no Tema pedido. As novas mantêm o nome oficial nos dois Temas. */
export const speciesName = (kind: number, inAurora: boolean): string =>
  speciesDisplayName(kind, inAurora) ?? MOBS[kind]?.name ?? 'Criatura';

const allSpeciesKinds = new Set<number>(SPECIES.map(s => s.kind));

export class FieldGuide {
  private seen = new Set<number>();

  constructor(private storage: Pick<SafeStorage, 'getItem' | 'setItem'>) {
    try {
      const saved: unknown = JSON.parse(storage.getItem('marcocraft.guide') ?? '[]');
      if (Array.isArray(saved)) this.seen = new Set(saved.filter(id => allSpeciesKinds.has(id)));
    } catch { /* Um diário ilegível não impede a entrada no jogo. */ }
  }

  record(kind: number): string {
    const name = speciesByKind(kind)?.name;
    if (!name) return 'Aproxime-se e mire em um Pokémon';
    if (this.seen.has(kind)) return name;
    this.seen.add(kind);
    if (!this.storage.setItem('marcocraft.guide', JSON.stringify([...this.seen]))) return name + ' · só nesta sessão';
    return 'Descoberta! ' + name + ' · ' + this.progress;
  }

  get progress(): string { return this.seen.size + '/' + SPECIES.length; }
  has(id: number): boolean { return this.seen.has(id); }
  get total(): number { return SPECIES.length; }
  get seenCount(): number { return this.seen.size; }
  get discovered(): ReadonlySet<number> { return this.seen; }
}

export const guide = aurora ? new FieldGuide(local) : null;
const names: Record<number, string> = {
  1102: 'Cristal de Pikachu', 1103: 'Pó de Charmander', 1117: 'Pó de Centelha',
  1121: 'Escama de Kyogre', 1126: 'Gelo Prismático',
  1500: 'Bússola Boreal', 1501: 'Carta da Expedição', 1505: 'Laço de Trilha',
};
export function displayItem(id: number): string {
  if (!aurora) return itemName(id);
  if (id === POKEBALL_ITEM_ID) return 'Pokébola';
  const kind = capturedKind(id);
  return kind !== undefined
    ? (isRare(kind) ? 'Esfera Mestra · ' : 'Pokébola · ') + (speciesByKind(kind)?.name ?? 'Criatura')
    : names[id] ?? itemName(id);
}
