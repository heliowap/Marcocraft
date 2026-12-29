import type { CatalogPaint } from '@marcocraft/shared';
import { TILE } from './atlas-layout.js';

function mix(color: string, other: string, weight: number): string {
  const a = Number.parseInt(color.slice(1), 16), b = Number.parseInt(other.slice(1), 16);
  const channel = (shift: number) => Math.round(((a >> shift) & 255) * (1 - weight) + ((b >> shift) & 255) * weight);
  return `rgb(${channel(16)},${channel(8)},${channel(0)})`;
}

/** Desenha uma textura original, repetível e contida no seu próprio tile do atlas. */
export function paintCatalogTile(ctx: CanvasRenderingContext2D, ox: number, oy: number, paint: CatalogPaint, rand: () => number): void {
  const { base, accent, pattern } = paint;
  const shadow = mix(base, '#121a29', 0.43);
  const muted = mix(base, '#182331', 0.18);
  const light = mix(base, accent, 0.55);
  const gleam = mix(accent, '#fff1d3', 0.40);
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    const left = Math.max(0, x), top = Math.max(0, y);
    const width = Math.min(TILE, x + w) - left, height = Math.min(TILE, y + h) - top;
    if (width <= 0 || height <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(ox + left, oy + top, width, height);
  };
  const dot = (x: number, y: number, color: string) => rect(x, y, 1, 1, color);
  const noise = (count = 58) => {
    rect(0, 0, TILE, TILE, base);
    for (let i = 0; i < count; i++) dot(Math.floor(rand() * TILE), Math.floor(rand() * TILE), i % 3 === 0 ? light : muted);
  };
  const edge = (x: number, y: number, w: number, h: number, a = light, b = shadow) => {
    rect(x, y, w - 1, 1, a); rect(x, y, 1, h - 1, a);
    rect(x, y + h - 1, w, 1, b); rect(x + w - 1, y, 1, h, b);
  };
  const diamond = (x: number, y: number, radius: number, color: string) => {
    for (let j = -radius; j <= radius; j++) {
      const half = radius - Math.abs(j);
      rect(x - half, y + j, 2 * half + 1, 1, color);
    }
  };

  switch (pattern) {
    case 'grain':
    case 'matte':
    case 'felt':
      noise(pattern === 'grain' ? 92 : pattern === 'felt' ? 123 : 27);
      if (pattern === 'grain') {
        for (let i = 0; i < 10; i++) {
          const x = Math.floor(rand() * TILE), y = Math.floor(rand() * TILE);
          rect(x, y, 1 + (i % 3), 1, shadow);
          dot(x + 1, y + 1, light);
        }
      }
      break;
    case 'strata':
    case 'veins':
      noise(pattern === 'strata' ? 52 : 22);
      for (let i = 0; i < 4; i++) for (let x = 0; x < TILE; x++) {
        const y = i * 4 + Math.floor(2 + 1.5 * Math.sin((x + i * 3) * Math.PI / 8));
        dot(x, y, i % 2 === 0 ? light : shadow);
        if (pattern === 'strata') dot(x, y + 1, muted);
      }
      break;
    case 'brick':
      noise();
      for (let row = 0; row < 4; row++) {
        rect(0, row * 4, 16, 1, shadow);
        rect(0, row * 4 + 1, 16, 1, light);
        for (let x = row % 2 ? 4 : 0; x < 16; x += 8) rect(x, row * 4, 1, 4, shadow);
      }
      break;
    case 'tile':
    case 'mosaic': {
      const size = pattern === 'tile' ? 8 : 4;
      rect(0, 0, 16, 16, shadow);
      for (let y = 0; y < 16; y += size) for (let x = 0; x < 16; x += size) {
        rect(x, y, size - 1, size - 1, rand() < 0.32 ? light : base);
        dot(x, y, gleam);
        if (pattern === 'tile') edge(x, y, size, size);
      }
      break;
    }
    case 'carved':
    case 'medallion':
      noise(30);
      edge(0, 0, 16, 16);
      diamond(7, 7, 6, shadow);
      diamond(7, 7, 5, pattern === 'carved' ? muted : accent);
      diamond(7, 7, 2, gleam);
      for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) diamond(x, y, 1, light);
      break;
    case 'pebbles':
      noise(70);
      for (let i = 0; i < 8; i++) {
        const x = Math.floor(rand() * TILE), y = Math.floor(rand() * TILE);
        diamond(x, y, 2, shadow); rect(x - 1, y - 1, 3, 2, light);
      }
      break;
    case 'bark':
      noise(38);
      for (let x = 0; x < TILE; x += 2) {
        const y = Math.floor(rand() * 6);
        rect(x, y, 1, 12, x % 4 === 0 ? shadow : light);
        rect(x + 1, y + 4, 1, 8, muted);
      }
      break;
    case 'rings':
      noise(24);
      for (let r = 7; r >= 1; r -= 2) {
        diamond(7, 8, r, r % 4 === 3 ? light : shadow);
        diamond(7, 8, r - 1, base);
      }
      break;
    case 'boards':
    case 'parquet':
    case 'panel':
      noise(66);
      if (pattern === 'panel') {
        edge(0, 0, 16, 16); rect(3, 3, 10, 10, muted); edge(3, 3, 10, 10, shadow, light);
        for (let y = 5; y < 12; y += 2) rect(5, y, 6, 1, base);
      } else if (pattern === 'parquet') {
        for (let y = 0; y < 16; y += 4) for (let x = 0; x < 16; x += 4) {
          rect(x, y, 4, 4, (x + y) % 8 ? muted : light);
          for (let i = 0; i < 4; i += 2) {
            if ((x + y) % 8) rect(x + i, y, 1, 4, base); else rect(x, y + i, 4, 1, base);
          }
        }
      } else {
        for (let y = 3; y < 16; y += 4) {
          rect(0, y, 16, 1, shadow); rect(0, y - 2, 16, 1, muted);
          rect((y * 3) % 16, y - 3, 1, 3, shadow);
        }
      }
      break;
    case 'weave':
    case 'stitches':
      noise(28);
      for (let y = 0; y < TILE; y += 2) for (let x = (y % 4) / 2; x < TILE; x += 2) {
        dot(x, y, light); dot(x + 1, y + 1, shadow);
      }
      if (pattern === 'stitches') {
        for (let i = 2; i < TILE - 1; i += 3) {
          dot(i, 1, gleam); dot(i, 14, gleam); dot(1, i, gleam); dot(14, i, gleam);
        }
        diamond(7, 7, 3, light); diamond(7, 7, 1, accent);
      }
      break;
    case 'glass':
    case 'lattice':
      ctx.clearRect(ox, oy, TILE, TILE);
      ctx.globalAlpha = 0.32;
      rect(1, 1, 14, 14, base);
      ctx.globalAlpha = 0.9;
      edge(0, 0, 16, 16, accent, shadow);
      if (pattern === 'lattice') {
        for (let i = 0; i < TILE; i++) {
          dot(i, (i + 8) % 16, shadow); dot(i, (23 - i) % 16, light);
        }
        diamond(7, 7, 1, accent);
      } else {
        for (let i = 0; i < 6; i++) {
          dot(2 + i, 8 - i, gleam); dot(4 + i, 8 - i, light);
        }
      }
      ctx.globalAlpha = 1;
      break;
    case 'glaze':
      noise(16);
      edge(0, 0, 16, 16, light, muted);
      rect(3, 2, 6, 1, gleam); rect(3, 3, 2, 1, light); rect(10, 12, 3, 1, muted);
      break;
    case 'ore':
    case 'crystal':
      noise(94);
      for (let i = 0; i < 5; i++) {
        const x = 2 + (i % 2) * 8 + Math.floor(rand() * 4), y = 2 + Math.floor(i / 2) * 5 + Math.floor(rand() * 3);
        diamond(x, y, pattern === 'ore' ? 2 : 3, shadow);
        diamond(x, y - 1, pattern === 'ore' ? 1 : 2, accent);
        dot(x, y - 1, gleam); dot(x, y - 2, gleam);
      }
      break;
    case 'plate':
    case 'rivet':
      noise(26);
      edge(0, 0, 16, 16);
      rect(3, 3, 10, 2, light);
      if (pattern === 'rivet') {
        edge(2, 2, 12, 12, shadow, light);
        for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) diamond(x, y, 1, accent);
      }
      break;
    case 'foliage':
      ctx.clearRect(ox, oy, TILE, TILE);
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
        const v = rand();
        if (v < 0.89) dot(x, y, v < 0.2 ? shadow : v < 0.53 ? base : v < 0.78 ? light : accent);
      }
      break;
    case 'sprig':
    case 'flower':
      ctx.clearRect(ox, oy, TILE, TILE);
      for (let i = 0; i < 3; i++) {
        const x = 4 + i * 4, y = 2 + Math.floor(rand() * 6);
        rect(x, y, 1, TILE - y, base);
        rect(x - 2, y + 4, 2, 1, light); rect(x + 1, y + 6, 2, 1, accent);
        if (pattern === 'flower') {
          diamond(x, y, 2, accent); dot(x, y, gleam);
        } else {
          rect(x - 2, y + 1, 2, 1, accent); dot(x + 1, y, light);
        }
      }
      break;
    case 'fungus':
      ctx.clearRect(ox, oy, TILE, TILE);
      for (let i = 0; i < 3; i++) {
        const x = 3 + i * 5, y = i % 2 === 0 ? 9 : 5;
        rect(x, y, 2, 16 - y, light); rect(x - 2, y + 1, 6, 2, shadow);
        rect(x - 1, y - 1, 4, 3, accent); dot(x, y, gleam);
      }
      break;
    case 'lamp':
    case 'beacon':
      noise(36);
      edge(0, 0, 16, 16, shadow, light);
      diamond(7, 7, 6, accent); diamond(7, 7, 4, gleam);
      if (pattern === 'beacon') for (let i = 2; i < 16; i += 4) rect(2, i, 12, 1, i % 8 === 2 ? light : shadow);
      else diamond(7, 7, 2, '#fff4d6');
      break;
    case 'lantern':
    case 'filament':
      ctx.clearRect(ox, oy, TILE, TILE);
      if (pattern === 'lantern') {
        rect(6, 1, 4, 3, shadow); rect(3, 5, 10, 9, shadow);
        rect(4, 4, 8, 2, light); rect(5, 6, 6, 6, accent);
        rect(6, 7, 4, 4, gleam); rect(4, 12, 8, 2, light);
      } else {
        rect(6, 11, 4, 5, shadow); rect(7, 4, 2, 8, light);
        diamond(7, 5, 4, accent); diamond(7, 5, 2, gleam); dot(7, 5, '#fff4d6');
      }
      break;
    case 'bench':
      noise(48);
      edge(0, 0, 16, 16);
      rect(3, 3, 10, 10, shadow); rect(4, 4, 8, 8, light);
      for (let i = 6; i <= 9; i += 3) {
        rect(i, 4, 1, 8, muted); rect(4, i, 8, 1, muted);
      }
      break;
    case 'ladder':
      ctx.clearRect(ox, oy, TILE, TILE);
      rect(3, 0, 2, 16, shadow); rect(11, 0, 2, 16, shadow);
      rect(3, 0, 1, 16, light); rect(11, 0, 1, 16, light);
      for (let y = 2; y < TILE; y += 4) {
        rect(3, y, 10, 2, base); rect(3, y, 10, 1, accent);
      }
      break;
    case 'grip':
      noise(33);
      for (let y = 2; y < TILE; y += 4) for (let x = 1 + (y % 8) / 2; x < TILE; x += 4) {
        diamond(x, y, 1, shadow); dot(x, y, accent);
      }
      break;
    case 'vent':
      ctx.clearRect(ox, oy, TILE, TILE);
      rect(0, 0, 2, 16, base); rect(14, 0, 2, 16, base);
      for (let y = 1; y < TILE; y += 4) {
        rect(0, y, 16, 2, shadow); rect(0, y, 16, 1, light);
      }
      edge(0, 0, 16, 16);
      break;
  }
}
