// Único acesso ao armazenamento do navegador. Nunca lança: bloqueado ou cheio, os valores ficam na memória desta página.

export interface SafeStorage {
  getItem(key: string): string | null;
  /** Falso quando o valor ficou só na memória e se perde ao recarregar. */
  setItem(key: string, value: string): boolean;
  removeItem(key: string): void;
}

/** `open` roda a cada uso, porque só ler `window.localStorage` já lança quando o navegador o bloqueia. */
export function safeStorage(open: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>): SafeStorage {
  /** O que não pôde ser gravado; vale mais que o conteúdo antigo do navegador. `null` marca o apagado. */
  const kept = new Map<string, string | null>();
  return {
    getItem(key) {
      const value = kept.get(key);
      if (value !== undefined) return value;
      try { return open().getItem(key); } catch { return null; }
    },
    setItem(key, value) {
      try { open().setItem(key, value); } catch { kept.set(key, value); return false; }
      kept.delete(key);
      return true;
    },
    removeItem(key) {
      try { open().removeItem(key); kept.delete(key); } catch { kept.set(key, null); }
    },
  };
}

export const local = safeStorage(() => localStorage);
export const session = safeStorage(() => sessionStorage);
