// Retratos 2D data-driven: desenham as caixas do modelo registrado (ou o
// fallback da paleta) em canvas 96x96, com cache LRU limitado.

import {
  fallbackModelSpec, modelBounds, speciesByKind, speciesModelMeta,
  type SpeciesModelSpec,
} from '@marcocraft/shared';
import {
  speciesArtVersion, speciesModel, speciesPalette, speciesPortraitOverride,
} from './registry.js';

export const PORTRAIT_SIZE = 96;
export const PORTRAIT_CACHE_LIMIT = 48;

interface CacheEntry { canvas: HTMLCanvasElement; version: number }
const cache = new Map<number, CacheEntry>();

function trimCache(): void {
  while (cache.size > PORTRAIT_CACHE_LIMIT) {
    const oldest = cache.keys().next().value as number | undefined;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

/** Canvas cacheado por espécie/versão; a versão muda quando o lote registra modelo/paleta/retrato. */
export function cachedPortrait(
  kind: number, version: number, paint: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void,
): HTMLCanvasElement {
  const existing = cache.get(kind);
  if (existing && existing.version === version) {
    cache.delete(kind);
    cache.set(kind, existing);
    return existing.canvas;
  }
  const canvas = existing?.canvas ?? document.createElement('canvas');
  canvas.width = PORTRAIT_SIZE;
  canvas.height = PORTRAIT_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect?.(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
  paint(ctx, canvas);
  if (existing) cache.delete(kind);
  cache.set(kind, { canvas, version });
  trimCache();
  return canvas;
}

function shadeColor(color: string, factor: number): string {
  const v = color.trim().replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(v)) return color;
  const r = Math.round(Math.min(255, parseInt(v.slice(0, 2), 16) * factor));
  const g = Math.round(Math.min(255, parseInt(v.slice(2, 4), 16) * factor));
  const b = Math.round(Math.min(255, parseInt(v.slice(4, 6), 16) * factor));
  return `rgb(${r},${g},${b})`;
}

/** Desenha a vista frontal ortográfica das caixas, com o fundo mais distante primeiro. */
export function paintModelPortrait(ctx: CanvasRenderingContext2D, spec: SpeciesModelSpec): void {
  const boxes = spec.boxes;
  if (!boxes.length) return;
  const bounds = modelBounds(boxes);
  const span = Math.max(bounds.width, bounds.height, 0.1);
  const scale = 76 / span;
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cy = (bounds.minY + bounds.maxY) / 2;
  const sorted = [...boxes].sort((a, b) => (b.z - b.d / 2) - (a.z - a.d / 2));
  for (const box of sorted) {
    const x = Math.round(PORTRAIT_SIZE / 2 + (box.x - cx) * scale - (box.w * scale) / 2);
    const y = Math.round(PORTRAIT_SIZE / 2 - (box.y - cy) * scale - (box.h * scale) / 2);
    const w = Math.max(1, Math.ceil(box.w * scale));
    const h = Math.max(1, Math.ceil(box.h * scale));
    ctx.fillStyle = shadeColor(box.color, (box.part === 'head' ? 1 : 0.92));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, y + Math.max(0, h - 1), w, 1);
  }
  // Sombra no chão, como nos retratos legados.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  const bottom = Math.round(PORTRAIT_SIZE / 2 - (bounds.minY - cy) * scale);
  ctx.fillRect(PORTRAIT_SIZE / 2 - Math.round(20 * scale / 2), Math.min(PORTRAIT_SIZE - 3, bottom), Math.round(20 * scale), 2);
}

/** Retrato de uma espécie nova: modelo registrado (ou fallback paleta) com cache limitado. */
export function speciesPortrait(kind: number): HTMLCanvasElement {
  const version = speciesArtVersion(kind);
  return cachedPortrait(kind, version, ctx => {
    const override = speciesPortraitOverride(kind);
    if (override) {
      ctx.drawImage(override, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
      return;
    }
    const species = speciesByKind(kind);
    if (!species) return;
    const spec = speciesModel(kind) ?? fallbackModelSpec({
      ...speciesModelMeta(species),
      palette: speciesPalette(kind),
    });
    paintModelPortrait(ctx, spec);
  });
}

export function invalidatePortrait(kind: number): void {
  cache.delete(kind);
}

export function clearPortraitCache(): void {
  cache.clear();
}

export function portraitCacheStats(): { size: number; limit: number; kinds: number[] } {
  return { size: cache.size, limit: PORTRAIT_CACHE_LIMIT, kinds: [...cache.keys()] };
}

