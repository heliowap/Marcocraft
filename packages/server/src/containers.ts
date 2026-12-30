// Recipientes do Mundo: conteúdo de baús e fornalhas, par do baú duplo e gravação.

import {
  B, CHUNK_X, CHUNK_Z, blockDef, emptyStack, isEmpty, isItemEligible, normalizeWorldTheme, stepFurnace,
  type FurnaceState, type Stack, type WorldTheme,
} from '@marcocraft/shared';

interface Position { x: number; y: number; z: number }
interface Chest extends Position {
  slots: Stack[];
  /** `keyOf` da outra metade; 0 = colocado sozinho de propósito; undefined = ainda sem par. */
  pair?: string | 0;
}
export type Furnace = FurnaceState & Position;

interface MetaStore {
  getMeta(key: string): string | null;
  setMeta(key: string, value: string): void;
  deleteMeta(key: string): void;
  hasChunk(cx: number, cz: number): boolean;
  listMeta(prefix: string): Array<{ key: string; value: string }>;
}

export interface Storage {
  /** Listas vivas de slots, na ordem da Janela: uma, ou duas no baú duplo. Todos que abrem o mesmo Recipiente recebem as mesmas listas. */
  parts: Stack[][];
  furnace?: Furnace;
}

const CHEST_SLOTS = 27;
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

function cells(saved: unknown, size: number, theme: WorldTheme): Stack[] {
  const list = Array.isArray(saved) ? saved as Array<Stack | null> : [];
  // Se um dado antigo tiver slots a mais, eles continuam gravados e saem ao quebrar.
  // Itens desconhecidos ou só de mundo Pokémon viram vazio ao abrir no Clássico.
  return Array.from({ length: Math.max(size, list.length) }, (_, i) => {
    const stack = list[i];
    if (isEmpty(stack) || !isItemEligible(stack!.id, theme)) return emptyStack();
    return stack!;
  });
}

/**
 * Dono do conteúdo dos Recipientes. Carrega sob demanda e só grava em `save`, junto com o
 * terreno, para que uma queda do servidor não separe o bloco do conteúdo.
 *
 * - Cada metade do baú duplo guarda seus 27 slots no próprio bloco. Formar ou desfazer o par
 *   nunca move itens, e o formato gravado dos baús simples não muda.
 * - Registros antigos usam uma chave numérica que se repete entre posições distantes. O bloco sem
 *   registro próprio que for aberto ou quebrado primeiro fica com o conteúdo, movido e nunca copiado.
 *   Sem dono, o registro antigo continua gravado.
 * - `block` precisa enxergar a posição mesmo que o terreno não esteja carregado.
 */
export class Containers {
  private readonly chests = new Map<string, Chest>();
  private readonly furnaces = new Map<string, Furnace>();
  /** Fornalhas que ainda podem mudar sozinhas. As outras não custam nada por tick nem seguram o terreno. */
  private readonly active = new Set<Furnace>();
  private readonly removed = new Set<string>();
  /** Último valor confirmado no banco, para gravar só o que mudou. */
  private readonly written = new Map<string, string>();

  constructor(
    private readonly meta: MetaStore,
    private readonly block: (x: number, y: number, z: number) => number,
    private readonly theme: () => WorldTheme = () => 'classic',
  ) {}

  /** Retoma as fornalhas que estavam queimando ou tinham o que assar. Chame uma vez, com o Mundo aberto. */
  resume(): void {
    for (const { key, value } of this.meta.listMeta('furn_')) {
      const { burnTicks = 0, slots } = JSON.parse(value) as Partial<FurnaceState>;
      if (burnTicks <= 0 && (isEmpty(slots?.[0]) || isEmpty(slots?.[1]))) continue;
      const name = key.slice(5);
      const at = name.includes(',') ? positionOf(name) : this.legacyOwner(Number(name));
      if (at && blockDef(this.block(at.x, at.y, at.z)).interact === 'furnace') this.furnace(at);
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
    // Nasce com registro próprio, sem ler o antigo: ele pode ser de um bloco em outra posição.
    const { x, y, z } = at, key = keyOf(at);
    if (kind === 'furnace') {
      this.removed.add(`furn_${key}`);
      this.furnaces.set(key, { x, y, z, slots: cells(undefined, 3, normalizeWorldTheme(this.theme())), burnTicks: 0, burnTotal: 0, cookTicks: 0 });
      return;
    }
    this.removed.add(`chest_${key}`).add(`chestpair_${key}`);
    const chest: Chest = { x, y, z, slots: cells(undefined, CHEST_SLOTS, normalizeWorldTheme(this.theme())), pair: alone ? 0 : undefined };
    this.chests.set(key, chest);
    if (!alone) this.link(chest, () => true);
  }

  /** Esquece o Recipiente e entrega o que ele guardava. Chame uma vez, ao remover o bloco. */
  remove(at: Position, kind: 'chest' | 'furnace'): { slots: Stack[]; xp: number } {
    const key = keyOf(at);
    if (kind === 'furnace') {
      const furnace = this.furnace(at), { slots, xp = 0 } = furnace;
      this.active.delete(furnace);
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

  /** Avise depois de mexer nos slots de uma fornalha aberta: ela pode ter o que fazer de novo. */
  touched(furnace: Furnace): void { this.active.add(furnace); }

  /** Avança 1 tick nas fornalhas em atividade. `stopped`: este foi o último tick até a próxima mexida. */
  tick(after: (furnace: Furnace, slotsChanged: boolean, stopped: boolean) => void): void {
    for (const furnace of this.active) {
      const changed = stepFurnace(furnace);
      const stopped = !changed && furnace.burnTicks === 0 && furnace.cookTicks === 0;
      if (stopped) this.active.delete(furnace);
      after(furnace, changed, stopped);
    }
  }

  /**
   * Grava o que mudou. Chame dentro da transação que grava jogadores e terreno, e chame a função
   * devolvida só depois de confirmá-la: sem isso, a próxima gravação repete tudo.
   */
  save(): () => void {
    const batch = new Map<string, string>();
    const put = (key: string, value: string) => {
      if (!this.removed.has(key) && this.written.get(key) === value) return;
      this.meta.setMeta(key, value);
      batch.set(key, value);
    };
    for (const key of this.removed) this.meta.deleteMeta(key);
    for (const [key, { slots, pair = null }] of this.chests) {
      put(`chest_${key}`, JSON.stringify(slots));
      put(`chestpair_${key}`, JSON.stringify(pair));
    }
    for (const [key, { x: _x, y: _y, z: _z, ...furnace }] of this.furnaces) put(`furn_${key}`, JSON.stringify(furnace));
    return () => {
      for (const key of this.removed) this.written.delete(key);
      for (const [key, value] of batch) this.written.set(key, value);
      this.removed.clear();
    };
  }

  private read(key: string): unknown {
    const saved = this.removed.has(key) ? null : this.meta.getMeta(key);
    return saved ? JSON.parse(saved) ?? undefined : undefined;
  }

  /** Move o registro antigo para quem o pediu: depois disto ninguém mais o lê. */
  private claim(key: string): unknown {
    const saved = this.read(key);
    if (saved !== undefined) this.removed.add(key);
    return saved;
  }

  /** Dono de um registro antigo, se só uma posição possível tem uma fornalha sem registro próprio. */
  private legacyOwner(key: number): Position | undefined {
    const owners = legacyPositions(key).filter(at =>
      this.meta.hasChunk(Math.floor(at.x / CHUNK_X), Math.floor(at.z / CHUNK_Z)) &&
      blockDef(this.block(at.x, at.y, at.z)).interact === 'furnace' && this.read(`furn_${keyOf(at)}`) === undefined);
    return owners.length === 1 ? owners[0] : undefined;
  }

  private chest({ x, y, z }: Position): Chest {
    const key = keyOf({ x, y, z });
    let chest = this.chests.get(key);
    if (!chest) {
      let slots = this.read(`chest_${key}`), pair = this.read(`chestpair_${key}`);
      if (slots === undefined) {
        const legacy = legacyKeyOf({ x, y, z });
        slots = this.claim(`chest_${legacy}`);
        pair = this.claim(`chestpair_${legacy}`);
        if (pair) {
          const other = SIDES.map(([dx, dz]) => ({ x: x + dx, y, z: z + dz })).find(at => legacyKeyOf(at) === pair);
          pair = other && keyOf(other);
        }
      }
      chest = { x, y, z, slots: cells(slots, CHEST_SLOTS, normalizeWorldTheme(this.theme())), pair: pair as Chest['pair'] };
      this.chests.set(key, chest);
    }
    return chest;
  }

  private furnace({ x, y, z }: Position): Furnace {
    const key = keyOf({ x, y, z });
    let furnace = this.furnaces.get(key);
    if (!furnace) {
      const saved = (this.read(`furn_${key}`) ?? this.claim(`furn_${legacyKeyOf({ x, y, z })}`)) as Partial<FurnaceState> | undefined;
      furnace = { burnTicks: 0, burnTotal: 0, cookTicks: 0, ...saved, slots: cells(saved?.slots, 3, normalizeWorldTheme(this.theme())), x, y, z };
      this.furnaces.set(key, furnace);
      this.active.add(furnace);
    }
    return furnace;
  }

  private neighbors({ x, y, z }: Position): Chest[] {
    return SIDES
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
function keyOf({ x, y, z }: Position): string { return `${x},${y},${z}`; }

function positionOf(key: string): Position {
  const [x, y, z] = key.split(',').map(Number);
  return { x, y, z };
}

/** Chave dos registros antigos: posições a 60.000 blocos em z e um em x dividem a mesma. */
function legacyKeyOf({ x, y, z }: Position): number {
  return ((x + 30000) * 60000 + (z + 30000)) * 512 + y;
}

/** Toda posição do Mundo (|z| até 16 × 32.760) que gravava com a chave `key`. */
function legacyPositions(key: number): Position[] {
  const column = Math.floor(key / 512), y = key - column * 512;
  const row = Math.floor(column / 60000), z = column - row * 60000 - 30000;
  const found: Position[] = [];
  for (let k = -9; k <= 9; k++) {
    if (Math.abs(z + k * 60000) <= 16 * 32760) found.push({ x: row - 30000 - k, y, z: z + k * 60000 });
  }
  return found;
}
