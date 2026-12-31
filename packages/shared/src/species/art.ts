// DSL de composição da arte voxel autoral por espécie (redesenho de F2a).
// Tipos e helpers puros e determinísticos, sem DOM nem Three.js: o descritor
// de uma espécie (`SpeciesArt`) é escrito à mão em data/art/bNN.ts e compilado
// por `compileSpeciesArt` nas mesmas caixas absolutas normalizadas do gerador
// procedural. Coordenadas em unidades de mundo (blocos), sistema Y-up, frente
// da criatura em -Z, X para a direita vista de frente.

import type { ModelBox, ModelPart, SpeciesModelMeta } from './types.js';
import { normalizeBoxes } from './normalize.js';

export type ArtVec = readonly [number, number, number];

export interface ArtBox {
  x: number; y: number; z: number;
  w: number; h: number; d: number;
  color: string;
  part: ModelPart;
  /** Peça deliberadamente solta do corpo: exige `note` com a justificativa. */
  floating?: boolean;
  /** Justificativa obrigatória de `floating` (ex.: ímãs do Magnemite). */
  note?: string;
}

export interface ArtBoxOptions {
  /** Nomeia a peça e registra âncoras (centro + faces) para peças seguintes. */
  name?: string;
  floating?: boolean;
  note?: string;
}

/**
 * Tamanho de segmento de `chain`: número (cubo uniforme) ou lista por
 * segmento, onde cada entrada é um número (cubo) ou [w, h, d]. O último
 * valor repete quando a lista é mais curta que `n` — então `[[w,h,d]]`
 * aplica o mesmo paralelepípedo a todos os segmentos.
 */
export type ArtChainSizes = number | readonly (number | ArtVec)[];

/** Dimensão de degrau de `steps`: uniforme (número) ou lista por degrau. */
export type ArtStepSize = number | readonly number[];

export interface SpeciesArt {
  /**
   * Corpo do descritor: chama os primitivos de `h` em ordem determinística.
   * Não retorna nada: os primitivos acumulam as caixas no próprio `h`.
   */
  build(h: ArtHelpers): void;
  /**
   * Exceção documentada ao piso de 10 caixas (espécies simples demais, ex.:
   * Ditto). O texto é o motivo revisável; sem ele a validação aplica 10–30.
   */
  allowFewerBoxes?: string;
}

export interface ArtHelpers {
  /** Caixa absoluta, fundamento de tudo. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, part: ModelPart, opts?: ArtBoxOptions): void;
  /** Par espelhado em X: duas caixas em +x e -x (pernas, braços, olhos). */
  pair(x: number, y: number, z: number, w: number, h: number, d: number, color: string, part: ModelPart, opts?: ArtBoxOptions): void;
  /**
   * Sequência articulada de `n` caixas (caudas, pescoços, serpentes): parte de
   * (x,y,z) e avança (dx,dy,dz) por segmento. ATENÇÃO ao formato de `sizes`:
   * número único = aresta de cubo uniforme; lista de NÚMEROS = aresta de cubo
   * POR segmento (não é [w,h,d]!); para caixas não cúbicas use lista de
   * triplas [[w,h,d], ...] por segmento. `color` única ou array por segmento
   * (o último valor repete se faltar). `<nome>.base` de chain é o centro do
   * primeiro segmento — diferente de `box`, cuja `.base` é a face inferior.
   */
  chain(x: number, y: number, z: number, dx: number, dy: number, dz: number, n: number,
    sizes: ArtChainSizes, color: string | readonly string[], part: ModelPart, opts?: ArtBoxOptions): void;
  /**
   * Superfície inclinada em degraus (asas, carapaças): `n` placas de w×h×d
   * empilhadas ao longo do passo (ux,uy,uz). w/h/d podem variar por degrau.
   */
  steps(x: number, y: number, z: number, ux: number, uy: number, uz: number, n: number,
    w: ArtStepSize, h: ArtStepSize, d: ArtStepSize, color: string | readonly string[], part: ModelPart, opts?: ArtBoxOptions): void;
  /** Âncora manual em coordenadas absolutas. */
  anchor(name: string, x: number, y: number, z: number): void;
  /** Ponto de uma âncora registrada, com deslocamento opcional — usar com spread. */
  at(name: string, dx?: number, dy?: number, dz?: number): ArtVec;
  /** Caixas acumuladas até agora (cópia rasa). */
  readonly boxes: readonly ArtBox[];
}

const ART_PARTS: readonly ModelPart[] = ['body', 'head', 'limb', 'tail', 'wing'];
const ART_PART_INDEX: Readonly<Record<ModelPart, number>> = { body: 0, head: 1, limb: 2, tail: 3, wing: 4 };
const HEX = /^#[0-9a-f]{6}$/i;
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Cria o acumulador de primitivos/âncoras de uma compilação. */
export function createArtHelpers(): ArtHelpers {
  const boxes: ArtBox[] = [];
  const anchors = new Map<string, ArtVec>();
  const addAnchors = (name: string | undefined, x: number, y: number, z: number, w: number, h: number, d: number): void => {
    if (!name) return;
    anchors.set(name, [x, y, z]);
    anchors.set(`${name}.top`, [x, y + h / 2, z]);
    anchors.set(`${name}.base`, [x, y - h / 2, z]);
    anchors.set(`${name}.front`, [x, y, z - d / 2]);
    anchors.set(`${name}.back`, [x, y, z + d / 2]);
    anchors.set(`${name}.left`, [x - w / 2, y, z]);
    anchors.set(`${name}.right`, [x + w / 2, y, z]);
  };
  const put = (
    x: number, y: number, z: number, w: number, h: number, d: number,
    color: string, part: ModelPart, opts: ArtBoxOptions | undefined,
  ): void => {
    if (![x, y, z, w, h, d].every(finite)) throw new Error('arte: caixa com coordenada inválida');
    if (!(w > 0) || !(h > 0) || !(d > 0)) throw new Error('arte: caixa sem dimensão positiva');
    if (typeof color !== 'string' || !HEX.test(color.trim())) throw new Error(`arte: cor inválida: ${color}`);
    if (!ART_PARTS.includes(part)) throw new Error(`arte: parte inválida: ${String(part)}`);
    if (opts?.floating === true && !(typeof opts.note === 'string' && opts.note.trim())) {
      throw new Error(`arte: caixa flutuante sem justificativa (note)${opts.name ? ` em "${opts.name}"` : ''}`);
    }
    boxes.push({
      x, y, z, w, h, d, color, part,
      ...(opts?.floating ? { floating: true } : {}),
      ...(opts?.note ? { note: opts.note } : {}),
    });
    addAnchors(opts?.name, x, y, z, w, h, d);
  };
  const pick = <T>(value: T | readonly T[], i: number): T =>
    Array.isArray(value) ? (value as readonly T[])[Math.min(i, (value as readonly T[]).length - 1)]! : value as T;
  /** Tamanho de um segmento de chain: número (cubo) ou [w,h,d]. */
  const segDims = (size: number | ArtVec): ArtVec => Array.isArray(size)
    ? [size[0], size[1], size[2]] as ArtVec
    : [size, size, size] as ArtVec;
  /** Dimensão escalar de um degrau de steps: uniforme ou lista por degrau. */
  const stepDim = (size: ArtStepSize, i: number): number => Array.isArray(size)
    ? (size as readonly number[])[Math.min(i, (size as readonly number[]).length - 1)]!
    : size as number;

  return {
    get boxes() { return boxes; },
    box(x, y, z, w, h, d, color, part, opts) { put(x, y, z, w, h, d, color, part, opts); },
    pair(x, y, z, w, h, d, color, part, opts) {
      if (!finite(x) || x === 0) throw new Error('arte: pair exige x finito e diferente de zero');
      put(x, y, z, w, h, d, color, part, opts);
      put(-x, y, z, w, h, d, color, part, opts && { ...opts, name: undefined });
      if (opts?.name) {
        anchors.set(`${opts.name}.right`, [x, y, z]);
        anchors.set(`${opts.name}.left`, [-x, y, z]);
        anchors.set(`${opts.name}.top`, [0, y + h / 2, z]);
      }
    },
    chain(x, y, z, dx, dy, dz, n, sizes, color, part, opts) {
      if (!Number.isInteger(n) || n < 1) throw new Error('arte: chain exige n inteiro >= 1');
      const perSegment = (i: number): number | ArtVec => Array.isArray(sizes)
        ? (sizes as readonly (number | ArtVec)[])[Math.min(i, (sizes as readonly (number | ArtVec)[]).length - 1)]!
        : sizes as number;
      for (let i = 0; i < n; i++) {
        const size = segDims(perSegment(i));
        const cx = x + dx * i, cy = y + dy * i, cz = z + dz * i;
        put(cx, cy, cz, size[0], size[1], size[2], pick(color, i), part, i === 0 ? opts : opts && { ...opts, name: undefined });
        if (opts?.name) anchors.set(`${opts.name}.${i}`, [cx, cy, cz]);
      }
      if (opts?.name) {
        anchors.set(`${opts.name}.base`, [x, y, z]);
        anchors.set(`${opts.name}.tip`, [x + dx * (n - 1), y + dy * (n - 1), z + dz * (n - 1)]);
      }
    },
    steps(x, y, z, ux, uy, uz, n, w, h, d, color, part, opts) {
      if (!Number.isInteger(n) || n < 1) throw new Error('arte: steps exige n inteiro >= 1');
      for (let i = 0; i < n; i++) {
        const px = x + ux * i, py = y + uy * i, pz = z + uz * i;
        put(px, py, pz, stepDim(w, i), stepDim(h, i), stepDim(d, i), pick(color, i), part,
          i === 0 ? opts : opts && { ...opts, name: undefined });
        if (opts?.name) anchors.set(`${opts.name}.${i}`, [px, py, pz]);
      }
      if (opts?.name) {
        anchors.set(`${opts.name}.base`, [x, y, z]);
        anchors.set(`${opts.name}.top`, [x + ux * (n - 1), y + uy * (n - 1), z + uz * (n - 1)]);
      }
    },
    anchor(name, x, y, z) {
      if (!name || anchors.has(name)) throw new Error(`arte: âncora inválida ou repetida: ${name}`);
      if (![x, y, z].every(finite)) throw new Error(`arte: âncora ${name} com coordenada inválida`);
      anchors.set(name, [x, y, z]);
    },
    at(name, dx = 0, dy = 0, dz = 0) {
      const point = anchors.get(name);
      if (!point) throw new Error(`arte: âncora desconhecida: ${name}`);
      return [point[0] + dx, point[1] + dy, point[2] + dz];
    },
  };
}

/** Compila o descritor em caixas absolutas (sem normalizar). Determinístico. */
export function buildSpeciesArtBoxes(art: SpeciesArt): ArtBox[] {
  if (!art || typeof art.build !== 'function') throw new Error('arte: descritor sem build(h)');
  const h = createArtHelpers();
  art.build(h);
  if (!h.boxes.length) throw new Error('arte: descritor não produziu caixas');
  return h.boxes.map(b => ({ ...b }));
}

/**
 * Compila o descritor autoral nas mesmas caixas absolutas normalizadas do
 * gerador procedural: o conteúdo passa pela MESMA `normalizeBoxes` e preenche
 * o porte declarado em `meta` (width × height).
 */
export function compileSpeciesArt(art: SpeciesArt, meta: SpeciesModelMeta): ModelBox[] {
  const width = finite(meta.width) && meta.width > 0 ? Math.min(4, Math.max(0.15, meta.width)) : 0.8;
  const height = finite(meta.height) && meta.height > 0 ? Math.min(6, Math.max(0.2, meta.height)) : 1;
  const boxes: ModelBox[] = buildSpeciesArtBoxes(art).map(b => ({
    x: b.x, y: b.y, z: b.z, w: b.w, h: b.h, d: b.d, color: b.color, part: b.part,
    ...(b.floating ? { floating: true } : {}),
  }));
  return normalizeBoxes(boxes, width, height);
}

// ---------------------------------------------------------------------------
// Formato compacto dos chunks gerados (packages/client/src/species/models/art-bNN.ts)
// ---------------------------------------------------------------------------
//
// Caixas quantizadas em centésimos de bloco: [x,y,z,w,h,d,parte,cor] inteiros
// (×100) + índices; `cor` aponta para a tabela de cores da espécie. `parte` é
// 0..4 (body/head/limb/tail/wing); valores 5..9 marcam a mesma parte com
// floating: true, e nesse caso a caixa carrega um 9º elemento com a nota da
// justificativa. A quantização é a ÚNICA fonte de verdade do runtime: o
// compilador valida o modelo após o round-trip, nunca os números crus.

export type CompactArtBox = readonly (number | string)[];

export interface CompactArtEntry {
  /** Tabela de cores hex da espécie (deduplicadas, na ordem de uso). */
  readonly c: readonly string[];
  /** Caixas quantizadas ×100: [x,y,z,w,h,d,parte(+5 se flutuante),cor,(nota?)]. */
  readonly b: readonly CompactArtBox[];
}

export type SpeciesArtChunk = Readonly<Record<number, CompactArtEntry>>;

const q = (v: number): number => { const n = Math.round(v * 100); return n === 0 ? 0 : n; };

/** Serializa as caixas compiladas (pré-normalização) no formato compacto. */
export function encodeSpeciesArtEntry(boxes: readonly ArtBox[]): CompactArtEntry {
  const colors: string[] = [];
  const index = new Map<string, number>();
  const rows: CompactArtBox[] = boxes.map(b => {
    const key = b.color.toLowerCase();
    let ci = index.get(key);
    if (ci === undefined) { ci = colors.length; colors.push(key); index.set(key, ci); }
    const partIndex = ART_PART_INDEX[b.part] + (b.floating ? 5 : 0);
    const row: (number | string)[] = [q(b.x), q(b.y), q(b.z), q(b.w), q(b.h), q(b.d), partIndex, ci];
    if (b.floating && b.note) row.push(b.note);
    return row;
  });
  return { c: colors, b: rows };
}

/** Desserializa uma entrada compacta nas caixas de arte em unidades de bloco. */
export function decodeSpeciesArtEntry(entry: CompactArtEntry): ArtBox[] {
  return entry.b.map(row => {
    const partIndex = Number(row[6]);
    const floating = partIndex >= 5;
    const part = ART_PARTS[(floating ? partIndex - 5 : partIndex)] ?? 'body';
    const color = entry.c[Number(row[7])] ?? '#8d8d8d';
    const note = typeof row[8] === 'string' ? row[8] : undefined;
    return {
      x: Number(row[0]) / 100, y: Number(row[1]) / 100, z: Number(row[2]) / 100,
      w: Number(row[3]) / 100, h: Number(row[4]) / 100, d: Number(row[5]) / 100,
      color, part,
      ...(floating ? { floating: true } : {}),
      ...(note ? { note } : {}),
    };
  });
}

/**
 * Descritor que reexecuta caixas já compiladas (vindas do chunk lazy gerado):
 * o runtime do cliente reconstrói a arte sem depender da fonte TypeScript.
 */
export function speciesArtFromBoxes(boxes: readonly ArtBox[]): SpeciesArt {
  const replay = boxes.map(b => ({ ...b }));
  return {
    build(h) {
      for (const b of replay) {
        h.box(b.x, b.y, b.z, b.w, b.h, b.d, b.color, b.part, {
          ...(b.floating ? { floating: true } : {}),
          ...(b.note ? { note: b.note } : {}),
        });
      }
    },
  };
}

/** Atalho do runtime: entrada compacta do chunk → descritor pronto para generateSpeciesModel. */
export function speciesArtFromEntry(entry: CompactArtEntry): SpeciesArt {
  return speciesArtFromBoxes(decodeSpeciesArtEntry(entry));
}
