import { expect, type Page } from '@playwright/test';
import { GAME_SERVER } from './ports.js';

export { GAME_PORT, GAME_SERVER } from './ports.js';

interface Entry {
  /** Padrão: E2ETester, a conta que recebe o papel de Operador no mundo de teste. */
  name?: string;
  /** Distância de renderização só desta página (`?vd=`). */
  viewDistance?: number;
}

/** Abre o menu inicial e preenche nome e servidor, sem entrar. */
export async function openMenu(page: Page, { name = 'E2ETester', viewDistance }: Entry = {}): Promise<void> {
  await page.goto(viewDistance ? `/?vd=${viewDistance}` : '/');
  await expect(page.locator('.panel h1')).toHaveText('MARCOCRAFT');
  await page.getByLabel('Nome do jogador').fill(name);
  await page.getByLabel('Servidor (host:porta)').fill(GAME_SERVER);
}

/** Entra no mundo e volta quando o servidor confirmou a entrada. O terreno pode ainda estar chegando. */
export async function join(page: Page, { touch = false, ...entry }: Entry & { touch?: boolean } = {}): Promise<void> {
  await openMenu(page, entry);
  const enter = page.getByRole('button', { name: 'Entrar no jogo' });
  if (touch) await enter.tap(); else await enter.click();
  await page.waitForFunction(() => (window as any).__blocaria.playing === true, null, { timeout: 30_000 });
}

let lastChat = 0;
/** Envia uma mensagem ou comando. O servidor aceita 4 mensagens a cada 4 s: espaça para nunca estourar. */
export async function chat(page: Page, text: string): Promise<void> {
  const wait = Math.max(0, 1050 - (Date.now() - lastChat));
  if (wait) await page.waitForTimeout(wait);
  lastChat = Date.now();
  await page.evaluate(t => (window as any).__blocaria.net.sendChat(t), text);
  await page.waitForTimeout(150);
}

/** Aguarda a malha da região jogável de 3×3 chunks, sem bloquear por regiões distantes. */
export async function meshesSettled(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const b = (window as any).__blocaria;
    const cx = Math.floor(b.player.body.x / 16), cz = Math.floor(b.player.body.z / 16);
    return b.renderer.meshes.size > 5 && [-1, 0, 1].every(dx =>
      [-1, 0, 1].every(dz => b.renderer.meshes.has((cx + dx + 32768) * 65536 + cz + dz + 32768)));
  }, null, { timeout: 30_000 });
}

/** Volta a um ponto conhecido: o fim de uma caminhada varia conforme a taxa de quadros. */
export async function resetTerrainPosition(page: Page): Promise<void> {
  await chat(page, '/tp 0.5 66 -17.5');
  await page.waitForFunction(() => {
    const { x, y, z } = (window as any).__blocaria.player.body;
    return Math.hypot(x - 0.5, y - 66, z + 17.5) < 0.05;
  });
}

/** `/give` enche a mochila primeiro: leva a pilha do slot `from` dela para o slot `to` da barra rápida. */
export async function toHotbar(page: Page, from: number, to: number): Promise<void> {
  const item = await page.evaluate(([from, to]) => {
    const { net, ui } = (window as any).__blocaria;
    net.invClick(0, from, 0);
    net.invClick(1, to, 0);
    return ui.inv[from].id;
  }, [from, to]);
  await page.waitForFunction(([item, to]) => (window as any).__blocaria.ui.inv[27 + to].id === item, [item, to]);
}

/** Toque curto no meio da tela: usa ou coloca onde o olhar aponta. */
export async function tapCenter(page: Page): Promise<void> {
  const { width, height } = page.viewportSize()!;
  await page.touchscreen.tap(width / 2, height / 2);
}
