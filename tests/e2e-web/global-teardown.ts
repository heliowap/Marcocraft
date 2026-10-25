import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const STATE = join(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), 'tests/e2e-web/.artifacts/pids.json');

export default async function globalTeardown() {
  if (!existsSync(STATE)) return;
  const { pids } = JSON.parse(readFileSync(STATE, 'utf-8')) as { pids: number[] };
  for (const pid of pids) {
    try { process.kill(pid, 'SIGTERM'); } catch { /* ok */ }
  }
  await new Promise(r => setTimeout(r, 600));
  for (const pid of pids) {
    try { process.kill(pid, 'SIGKILL'); } catch { /* ok */ }
  }
}
