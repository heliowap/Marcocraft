// Recipientes do Mundo: conteúdo de baús e fornalhas, par do baú duplo e gravação.

import {
  B, blockDef, emptyStack, isEmpty, stepFurnace,
  type FurnaceState, type Stack,
} from '@blocaria/shared';

interface Position { x: number; y: number; z: number }
interface Chest extends Position {
  slots: Stack[];
  /** Chave da outra metade; 0 = colocado sozinho de propósito; undefined = ainda sem par. */
  pair?: number;
}
export type Furnace = FurnaceState & Position;

interface MetaStore {
  getMeta(key: string): string | null;
  setMeta(key: string, value: string): void;
  deleteMeta(key: string): void;
  listMeta(prefix: string): Array<{ key: string; value: string }>;
}

export interface Storage {
  /** Listas vivas de slots, na ordem da Janela: uma, ou duas no baú duplo. Todos que abrem o mesmo Recipiente recebem as mesmas listas. */
  parts: Stack[][];
  furnace?: Furnace;
}

const CHEST_SLOTS = 27;

function cells(saved: unknown, size: number): Stack[] {
  const list = Array.isArray(saved) ? saved as Array<Stack | null> : [];
  // Se um dado antigo tiver slots a mais, eles continuam gravados e saem ao quebrar.
  return Array.from({ length: Math.max(size, list.length) }, (_, i) => isEmpty(list[i]) ? emptyStack() : list[i]!);
}

/**
 * Dono do conteúdo dos Recipientes. Carrega sob demanda e só grava em `save`, junto com o
 * terreno, para que uma queda do servidor não separe o bloco do conteúdo.
 *
 * - Cada metade do baú duplo guarda seus 27 slots no próprio bloco. Formar ou desfazer o par
 *   nunca move itens, e o formato gravado dos baús simples não muda.
 * - `block` precisa enxergar a posição mesmo que o terreno não esteja carregado.
 */
export class Containers {
  private readonly chests = new Map<number, Chest>();
  private readonly furnaces = new Map<number, Furnace>();
  private readonly removed = new Set<string>();

  constructor(private readonly meta: MetaStore, private readonly block: (x: number, y: number, z: number) => number) {}

  /** Retoma as fornalhas que estavam queimando ou tinham o que assar. Chame uma vez, com o Mundo aberto. */
  resume(): void {
    for (const { key, value } of this.meta.listMeta('furn_')) {
      const { burnTicks = 0, slots } = JSON.parse(value) as Partial<FurnaceState>;
      if (burnTicks <= 0 && (isEmpty(slots?.[0]) || isEmpty(slots?.[1]))) continue;
      const at = positionOf(Number(key.slice(5)));
      if (blockDef(this.block(at.x, at.y, at.z)).interact === 'furnace') this.furnace(at);
    }
  }

  /** Conteúdo do bloco em `at`, ou undefined se ele não for um Recipiente. */
  open(at: Position): Storage | undefined {
    const kind = blockDef(this.block(at.x, at.y, at.z)).interact;
    if (kind === 'furnace') {
      const furnace = this.furnace(at);
      return { parts: [furnace.slots], furnace };
    }
    if (kind !== 'chest') return undefined;
    const chest = this.chest(at);
    // Baús de mundos antigos, já encostados, formam par na primeira abertura.
    if (!this.partner(chest) && chest.pair !== 0) this.link(chest, other => other.pair !== 0);
    const partner = this.partner(chest);
    if (!partner) return { parts: [chest.slots] };
    const first = chest.x < partner.x || chest.z < partner.z;
    return { parts: first ? [chest.slots, partner.slots] : [partner.slots, chest.slots] };
  }

  /**
   * Avise ao colocar qualquer bloco. Um baú ou fornalha começa vazio, mesmo que exista conteúdo
   * gravado ali por uma versão que não o soltava ao quebrar. `alone` (agachado) impede o par.
   */
  placed(at: Position, alone: boolean): void {
    const kind = blockDef(this.block(at.x, at.y, at.z)).interact;
    if (kind !== 'chest' && kind !== 'furnace') return;
    this.remove(at, kind);
    if (kind === 'furnace') return;
    const chest = this.chest(at);
    chest.pair = alone ? 0 : undefined;
    if (!alone) this.link(chest, () => true);
  }

  /** Esquece o Recipiente e entrega o que ele guardava. Chame uma vez, ao remover o bloco. */
  remove(at: Position, kind: 'chest' | 'furnace'): { slots: Stack[]; xp: number } {
    const key = keyOf(at);
    if (kind === 'furnace') {
      const { slots, xp = 0 } = this.furnace(at);
      this.furnaces.delete(key);
      this.removed.add(`furn_${key}`);
      return { slots, xp };
    }
    const chest = this.chest(at), partner = this.partner(chest);
    if (partner) partner.pair = 0;
    this.chests.delete(key);
    this.removed.add(`chest_${key}`).add(`chestpair_${key}`);
    return { slots: chest.slots, xp: 0 };
  }

  /** Avança 1 tick em cada fornalha aberta ou retomada desde o início do servidor. */
  tick(after: (furnace: Furnace, slotsChanged: boolean) => void): void {
    for (const furnace of this.furnaces.values()) after(furnace, stepFurnace(furnace));
  }

  save(): void {
    for (const key of this.removed) this.meta.deleteMeta(key);
    this.removed.clear();
    for (const [key, { slots, pair }] of this.chests) {
      this.meta.setMeta(`chest_${key}`, JSON.stringify(slots));
      if (pair !== undefined) this.meta.setMeta(`chestpair_${key}`, String(pair));
      else this.meta.deleteMeta(`chestpair_${key}`);
    }
    for (const [key, { x: _x, y: _y, z: _z, ...furnace }] of this.furnaces) {
      this.meta.setMeta(`furn_${key}`, JSON.stringify(furnace));
    }
  }

  private read(key: string): unknown {
    const saved = this.removed.has(key) ? null : this.meta.getMeta(key);
    return saved ? JSON.parse(saved) : undefined;
  }

  private chest({ x, y, z }: Position): Chest {
    const key = keyOf({ x, y, z });
    let chest = this.chests.get(key);
    if (!chest) {
      const pair = this.read(`chestpair_${key}`);
      chest = { x, y, z, slots: cells(this.read(`chest_${key}`), CHEST_SLOTS), pair: typeof pair === 'number' ? pair : undefined };
      this.chests.set(key, chest);
    }
    return chest;
  }

  private furnace({ x, y, z }: Position): Furnace {
    const key = keyOf({ x, y, z });
    let furnace = this.furnaces.get(key);
    if (!furnace) {
      const saved = this.read(`furn_${key}`) as Partial<FurnaceState> | undefined;
      furnace = { burnTicks: 0, burnTotal: 0, cookTicks: 0, ...saved, slots: cells(saved?.slots, 3), x, y, z };
      this.furnaces.set(key, furnace);
    }
    return furnace;
  }

  private neighbors({ x, y, z }: Position): Chest[] {
    return [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .filter(([dx, dz]) => this.block(x + dx, y, z + dz) === B.CHEST)
      .map(([dx, dz]) => this.chest({ x: x + dx, y, z: z + dz }));
  }

  /** O par só vale se as duas metades existem e apontam uma para a outra. */
  private partner(chest: Chest): Chest | undefined {
    if (!chest.pair) return undefined;
    return this.neighbors(chest).find(other => keyOf(other) === chest.pair && other.pair === keyOf(chest));
  }

  private link(chest: Chest, allowed: (other: Chest) => boolean): void {
    const other = this.neighbors(chest).find(near => !this.partner(near) && allowed(near));
    if (!other) return;
    chest.pair = keyOf(other);
    other.pair = keyOf(chest);
  }
}

/** Formato dos mundos já gravados; não mude. */
function keyOf({ x, y, z }: Position): number {
  return ((x + 30000) * 60000 + (z + 30000)) * 512 + y;
}

function positionOf(key: number): Position {
  const column = Math.floor(key / 512);
  return { x: Math.floor(column / 60000) - 30000, y: key % 512, z: column % 60000 - 30000 };
}
