// O jogo se chamava Blocária: leva as preferências salvas às chaves novas. Importe antes de quem as lê.

const OLD = 'blocaria.', NEW = 'marcocraft.';

export function renameKeys(storage: Storage): void {
  const old = Array.from({ length: storage.length }, (_, i) => storage.key(i)!).filter(key => key.startsWith(OLD));
  for (const key of old) {
    const renamed = NEW + key.slice(OLD.length);
    if (storage.getItem(renamed) === null) storage.setItem(renamed, storage.getItem(key)!);
    storage.removeItem(key);
  }
}

try { renameKeys(localStorage); } catch { /* sem armazenamento, valem os padrões */ }
