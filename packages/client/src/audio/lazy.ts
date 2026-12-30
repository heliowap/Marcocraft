// Mapa de sons resolvido sob demanda: o boot só guarda nomes e as fábricas leves.
export interface LazyMapSource<V> {
  /** Nomes dinâmicos conhecidos sem construir os valores. */
  names?: () => Iterable<string>;
  /** Constrói o valor de um nome dinâmico (ou indefinido se o nome não existe). */
  get: (name: string) => V | undefined;
}

export class LazyMap<V> implements Iterable<[string, V]> {
  private readonly fixed = new Map<string, V>();
  private readonly cache = new Map<string, V>();

  constructor(private readonly source?: LazyMapSource<V>) {}

  set(name: string, value: V): this {
    this.fixed.set(name, value);
    this.cache.delete(name);
    return this;
  }

  get(name: string): V | undefined {
    const own = this.fixed.get(name);
    if (own !== undefined) return own;
    const cached = this.cache.get(name);
    if (cached !== undefined) return cached;
    const built = this.source?.get(name);
    if (built !== undefined) this.cache.set(name, built);
    return built;
  }

  has(name: string): boolean {
    return this.get(name) !== undefined;
  }

  get size(): number {
    return this.fixed.size + this.pendingNames(false).length;
  }

  /** Quantos sons dinâmicos já foram materializados. */
  get built(): number {
    return this.cache.size;
  }

  private pendingNames(includeFixed = true): string[] {
    const names: string[] = includeFixed ? [...this.fixed.keys()] : [];
    const seen = new Set(includeFixed ? names : this.fixed.keys());
    if (this.source?.names) for (const name of this.source.names()) {
      if (!seen.has(name)) { seen.add(name); names.push(name); }
    }
    return names;
  }

  *keys(): IterableIterator<string> {
    yield* this.pendingNames(true);
  }

  *values(): IterableIterator<V> {
    for (const name of this.keys()) {
      const value = this.get(name);
      if (value !== undefined) yield value;
    }
  }

  *entries(): IterableIterator<[string, V]> {
    for (const name of this.keys()) {
      const value = this.get(name);
      if (value !== undefined) yield [name, value];
    }
  }

  [Symbol.iterator](): IterableIterator<[string, V]> {
    return this.entries();
  }

  forEach(callback: (value: V, key: string, map: this) => void): void {
    for (const name of this.keys()) {
      const value = this.get(name);
      if (value !== undefined) callback(value, name, this);
    }
  }
}
