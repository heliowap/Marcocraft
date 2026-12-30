#!/usr/bin/env node
// Converte explicitamente o tema de um mundo (schema 3), com backup datado do SQLite.
// Uso: node scripts/convert-world-theme.mjs <pastaDoMundo> <classic|pokemon>
import { copyFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const [dirArg, themeArg] = process.argv.slice(2);
const theme = themeArg === 'pokemon' ? 'pokemon' : themeArg === 'classic' ? 'classic' : null;
if (!dirArg || !theme) {
  console.error('Uso: node scripts/convert-world-theme.mjs <pastaDoMundo> <classic|pokemon>');
  process.exit(2);
}
const dir = resolve(dirArg);
const file = join(dir, 'world.sqlite');
if (!existsSync(file)) {
  console.error(`Mundo não encontrado: ${file}`);
  process.exit(1);
}
const db = new DatabaseSync(file);
try {
  const schema = Number(db.prepare("SELECT value FROM meta WHERE key='schema'").get()?.value ?? 0);
  if (schema !== 3) {
    console.error(`Schema ${schema} não suportado (esperado 3). Abra o mundo uma vez na versão atual antes de converter.`);
    process.exit(1);
  }
  const current = db.prepare("SELECT value FROM meta WHERE key='worldTheme'").get()?.value ?? 'classic';
  if (current === theme) { console.log(`O mundo já está no tema ${theme}.`); process.exit(0); }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = `${file}.theme-${current}-para-${theme}-${stamp}.bak`;
  copyFileSync(file, backup);
  db.prepare("INSERT INTO meta(key,value) VALUES('worldTheme',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(theme);
  console.log(`Tema convertido de ${current} para ${theme}. Backup: ${backup}`);
  console.log('Entidades e itens do tema anterior que não existem no novo tema serão ignorados ao abrir o mundo.');
} finally {
  db.close();
}
