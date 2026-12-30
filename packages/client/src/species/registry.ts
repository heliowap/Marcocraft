// Registro de arte das espécies: lotes registram/consultam modelo, paleta e retrato.
// Os metadados síncronos continuam no catálogo compartilhado; aqui ficam as
// caixas carregadas sob demanda e os ajustes de arte do tema.

import {
  FALLBACK_PALETTE, speciesByKind,
  type SpeciesModelSpec, type SpeciesPalette,
} from '@marcocraft/shared';

const models = new Map<number, SpeciesModelSpec>();
const palettes = new Map<number, SpeciesPalette>();
const portraits = new Map<number, HTMLCanvasElement>();
const versions = new Map<number, number>();

function bump(kind: number): number {
  const next = (versions.get(kind) ?? 0) + 1;
  versions.set(kind, next);
  return next;
}

export interface SpeciesArtInput {
  model?: SpeciesModelSpec;
  palette?: SpeciesPalette;
  portrait?: HTMLCanvasElement;
}

/** Registra arte de uma espécie vinda de um lote ou de um teste. */
export function registerSpeciesArt(kind: number, art: SpeciesArtInput): void {
  if (art.model) models.set(kind, art.model);
  if (art.palette) palettes.set(kind, art.palette);
  if (art.portrait) portraits.set(kind, art.portrait);
  bump(kind);
}

export function registerSpeciesModel(kind: number, spec: SpeciesModelSpec): void {
  models.set(kind, spec);
  bump(kind);
}

export function registerSpeciesModels(entries: Record<number, SpeciesModelSpec> | Iterable<readonly [number, SpeciesModelSpec]>): number {
  const pairs = Symbol.iterator in entries ? entries : Object.entries(entries).map(([kind, spec]) => [Number(kind), spec] as const);
  let count = 0;
  for (const [kind, spec] of pairs) {
    models.set(kind, spec);
    bump(kind);
    count++;
  }
  return count;
}

export function registerSpeciesPalette(kind: number, palette: SpeciesPalette): void {
  palettes.set(kind, palette);
  bump(kind);
}

export function registerSpeciesPortrait(kind: number, portrait: HTMLCanvasElement): void {
  portraits.set(kind, portrait);
  bump(kind);
}

export function unregisterSpeciesModel(kind: number): void {
  if (models.delete(kind)) bump(kind);
}

/** Modelo já carregado/registrado, ou undefined enquanto o módulo lazy não chegou. */
export function speciesModel(kind: number): SpeciesModelSpec | undefined {
  return models.get(kind);
}

/** Paleta da espécie: ajuste do lote, catálogo ou modelo registrado; nunca vazia. */
export function speciesPalette(kind: number): SpeciesPalette {
  const override = palettes.get(kind);
  if (override) return override;
  const catalog = speciesByKind(kind)?.palette;
  if (catalog) return catalog;
  const model = models.get(kind);
  if (model?.palette) return model.palette;
  return FALLBACK_PALETTE;
}

export function speciesPortraitOverride(kind: number): HTMLCanvasElement | undefined {
  return portraits.get(kind);
}

/** Consulta combinada de arte registrada para um lote. */
export function speciesArt(kind: number): {
  model: SpeciesModelSpec | undefined; palette: SpeciesPalette; portrait: HTMLCanvasElement | undefined;
} {
  return { model: speciesModel(kind), palette: speciesPalette(kind), portrait: speciesPortraitOverride(kind) };
}

export function speciesArtVersion(kind: number): number {
  return versions.get(kind) ?? 0;
}

export function clearSpeciesRegistry(): void {
  models.clear();
  palettes.clear();
  portraits.clear();
  versions.clear();
}

export function registryStats(): { models: number; palettes: number; portraits: number } {
  return { models: models.size, palettes: palettes.size, portraits: portraits.size };
}
