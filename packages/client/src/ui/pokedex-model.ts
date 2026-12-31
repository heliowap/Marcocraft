// Modelo da Pokédex: busca/filtro somente nas espécies descobertas e cache limitado de retratos.
// Nada aqui revela o nome, o tipo ou a cor de uma espécie não vista.

import {
  SPECIES, TYPE_NAMES_PT, isNewKind, speciesByKind, type PokemonType,
} from '@marcocraft/shared';
import { portrait } from '../entities.js';
import { loadSpeciesModel } from '../species/loader.js';
import { speciesModel } from '../species/registry.js';

/** Ordem da Pokédex Nacional (a mesma do catálogo de 1025 espécies). */
export const DEX_KINDS: readonly number[] = SPECIES.map(species => species.kind);

/** Tipos disponíveis no filtro: a chave inglesa do catálogo e o rótulo em português. */
export const DEX_TYPE_OPTIONS: readonly { readonly value: PokemonType; readonly label: string }[] =
  (Object.keys(TYPE_NAMES_PT) as PokemonType[]).map(value => ({ value, label: TYPE_NAMES_PT[value] ?? value }));

const normalize = (value: string): string => value
  .replace(/♀/g, ' f ').replace(/♂/g, ' m ')
  .normalize('NFD').replace(/\p{M}/gu, '')
  .toLowerCase()
  .replace(/[_’'-]+/g, ' ')
  .replace(/[^a-z0-9#]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

interface SearchInfo { readonly no: number; readonly text: string }
const searchInfo = new Map<number, SearchInfo>();

function infoOf(kind: number): SearchInfo {
  let info = searchInfo.get(kind);
  if (info) return info;
  const species = speciesByKind(kind);
  if (!species) {
    info = { no: 0, text: '' };
  } else {
    const slug = species.slug.replace(/[-_]+/g, ' ');
    // Nome oficial (Aurora), apelido clássico e slug entram na busca sem acento.
    const text = normalize([species.name, species.classicName ?? '', slug, species.slug].join(' '));
    info = { no: species.no, text };
  }
  searchInfo.set(kind, info);
  return info;
}

/** Todos os termos precisam aparecer no nome/slug (sem acento) ou bater com o número exato. */
export function matchesDex(kind: number, query: string): boolean {
  const normalized = normalize(query);
  if (!normalized) return true;
  const info = infoOf(kind);
  return normalized.split(' ').every(token => {
    const number = /^#?(\d+)$/.exec(token);
    if (number) return Number(number[1]) === info.no;
    return info.text.includes(token);
  });
}

export interface DexFilter {
  /** Espécies mostradas na ordem da Pokédex. Sem filtro, inclui também as não vistas. */
  readonly ids: number[];
  /** Há busca ou tipo ativo; nesse caso só espécies descobertas entram. */
  readonly filtered: boolean;
  /** O filtro está ocultando espécies que ainda não foram vistas. */
  readonly hiddenUnseen: boolean;
}

/** A busca e o filtro por tipo percorrem apenas `discovered`; nunca devolvem uma espécie não vista. */
export function filterDex({ query = '', type = '', discovered }: {
  query?: string;
  type?: PokemonType | '';
  discovered: ReadonlySet<number>;
}): DexFilter {
  const filtered = query.trim() !== '' || type !== '';
  const ids: number[] = [];
  for (const species of SPECIES) {
    if (!filtered) {
      ids.push(species.kind);
      continue;
    }
    if (!discovered.has(species.kind)) continue;
    if (type && !species.types.includes(type)) continue;
    if (query.trim() && !matchesDex(species.kind, query)) continue;
    ids.push(species.kind);
  }
  return { ids, filtered, hiddenUnseen: filtered && discovered.size < SPECIES.length };
}

/**
 * Retratos em memória: só as células visíveis de espécies descobertas pedem `portrait(kind)`.
 * O LRU guarda no máximo 48 canvas 96×96 (até ~1,8 MB de pixels RGBA); o mais antigo é descartado.
 * O canvas descartado continua na célula até a linha ser reciclada.
 */
export const PORTRAIT_CACHE_LIMIT = 48;
const portraits = new Map<number, HTMLCanvasElement>();

export function cachedPortrait(kind: number): HTMLCanvasElement {
  const cached = portraits.get(kind);
  const canvas = cached ?? portrait(kind);
  if (cached) {
    portraits.delete(kind);
  } else {
    canvas.classList.add('dex-art');
    canvas.setAttribute('aria-hidden', 'true');
    if (isNewKind(kind) && !speciesModel(kind)) {
      // O cartão pode aparecer numa sessão em que a criatura nunca foi
      // renderizada em 3D. A chegada do lote atualiza o canvas já montado.
      void loadSpeciesModel(kind).then(model => {
        if (!model) return;
        const loaded = portrait(kind);
        if (loaded === canvas) return; // o cache de retratos já pintou no mesmo canvas
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
        ctx?.drawImage(loaded, 0, 0);
      }).catch(() => {
        // Mantém a imagem de espera à vista e permite tentar ao reabrir o cartão.
        if (portraits.get(kind) === canvas) portraits.delete(kind);
      });
    }
  }
  portraits.set(kind, canvas);
  while (portraits.size > PORTRAIT_CACHE_LIMIT) {
    const oldest = portraits.keys().next().value as number;
    portraits.delete(oldest);
  }
  return canvas;
}

export function portraitCacheSize(): number { return portraits.size; }

/** Só para testes: limpa o cache entre cenários. */
export function clearPortraitCache(): void { portraits.clear(); }
