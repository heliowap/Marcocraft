import { expect, type Page } from '@playwright/test';
import { MOBS } from '@marcocraft/shared';
import { GAME_SERVER } from './ports.js';

/** Recarregar a página com WebGL por software leva de 3 a 6 s nas máquinas de teste. */
export const RELOAD = { timeout: 20_000 };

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
  await expect(page.getByRole('heading', { name: 'MARCOCRAFT' })).toBeVisible();
  await page.getByRole('button', { name: 'Multijogador...' }).click();
  await page.getByLabel('Nome do jogador').fill(name);
  await page.getByLabel('Servidor (host:porta)').fill(GAME_SERVER);
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
}

/** Troca o Tema no menu inicial e espera a página recarregar com ele. */
export async function setTheme(page: Page, theme: 'classic' | 'aurora'): Promise<void> {
  const button = page.locator('#start #theme');
  const label = theme === 'aurora' ? /Expedição Aurora/ : /Clássico/;
  if (!label.test(await button.innerText())) await button.click();
  await expect(button).toHaveText(label, RELOAD);
  await expect(page.locator('#start #openPokedex')).toHaveCount(theme === 'aurora' ? 1 : 0);
}

/** Entra no mundo e volta quando a partida começa, com o terreno em volta do jogador pronto. */
export async function join(page: Page, { touch = false, ...entry }: Entry & { touch?: boolean } = {}): Promise<void> {
  await openMenu(page, entry);
  const enter = page.getByRole('button', { name: 'Entrar no jogo' });
  if (touch) await enter.tap(); else await enter.click();
  await page.waitForFunction(() => (window as any).__marcocraft.playing === true, null, { timeout: 30_000 });
}

/** Fecha as telas uma a uma com Esc: o jogo lê o teclado por quadro, e dois toques no mesmo quadro contam como um. */
export async function closeMenus(page: Page): Promise<void> {
  const screen = page.locator('#menuroot > *');
  while (await screen.count()) {
    const id = await screen.getAttribute('id');
    await page.keyboard.press('Escape');
    await expect(page.locator(`#menuroot > #${id}`)).toHaveCount(0);
  }
}

let lastChat = 0;
/** Envia uma mensagem ou comando. O servidor aceita 4 mensagens a cada 4 s: espaça para nunca estourar. */
export async function chat(page: Page, text: string): Promise<void> {
  const wait = Math.max(0, 1050 - (Date.now() - lastChat));
  if (wait) await page.waitForTimeout(wait);
  lastChat = Date.now();
  await page.evaluate(t => (window as any).__marcocraft.net.sendChat(t), text);
  await page.waitForTimeout(150);
}

/** Aguarda a malha da região jogável de 3×3 chunks, sem bloquear por regiões distantes. */
export async function meshesSettled(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const b = (window as any).__marcocraft;
    const cx = Math.floor(b.player.body.x / 16), cz = Math.floor(b.player.body.z / 16);
    return b.renderer.meshes.size > 5 && [-1, 0, 1].every(dx =>
      [-1, 0, 1].every(dz => b.renderer.meshes.has((cx + dx + 32768) * 65536 + cz + dz + 32768)));
  }, null, { timeout: 30_000 });
}

/** Volta a um ponto conhecido: o fim de uma caminhada varia conforme a taxa de quadros. */
export async function resetTerrainPosition(page: Page): Promise<void> {
  await chat(page, '/tp 0.5 66 -17.5');
  await page.waitForFunction(() => {
    const { x, y, z } = (window as any).__marcocraft.player.body;
    return Math.hypot(x - 0.5, y - 66, z + 17.5) < 0.05;
  });
}

/** `/give` enche a mochila primeiro: leva a pilha do slot `from` dela para o slot `to` da barra rápida. */
export async function toHotbar(page: Page, from: number, to: number): Promise<void> {
  const item = await page.evaluate(([from, to]) => {
    const { net, ui } = (window as any).__marcocraft;
    net.windowAction(0, { mode: 'pickup', region: 0, index: from, button: 0 });
    net.windowAction(0, { mode: 'pickup', region: 1, index: to, button: 0 });
    return ui.inv[from].id;
  }, [from, to]);
  await page.waitForFunction(([item, to]) => (window as any).__marcocraft.ui.inv[27 + to].id === item, [item, to]);
}

/** Toque curto no meio da tela: usa ou coloca onde o olhar aponta. */
export async function tapCenter(page: Page): Promise<void> {
  const { width, height } = page.viewportSize()!;
  await page.touchscreen.tap(width / 2, height / 2);
}

/** Aponta a câmera e volta quando essa direção já foi enviada; comandos seguintes valem com ela. */
export async function look(page: Page, yaw: number, pitch = 0): Promise<void> {
  const sent = await page.evaluate(([y, p]) => {
    const { player } = (window as any).__marcocraft;
    player.yaw = y;
    player.pitch = p;
    return player.seq;
  }, [yaw, pitch]);
  // Não olhe `player.pending`: com poucos quadros, o servidor confirma tudo antes da próxima leitura.
  await page.waitForFunction(seq => (window as any).__marcocraft.player.seq > seq, sent);
}

/**
 * Invoca a criatura e monta com a tecla R ou com o botão Montar, assim que a ajuda a oferece.
 * Criaturas voadoras descem e andam: uma ida e volta ao teste entre a ajuda e o comando já pode
 * tirá-las do Alcance. Por isso o acionamento é feito na página, e repetido se o servidor recusar.
 * Chame com o jogador no chão, em local aberto.
 */
export async function summonAndMount(page: Page, command: string, name: string, touch = false): Promise<void> {
  const kinds = Object.entries(MOBS).filter(([, mob]) => mob?.mount).map(([kind]) => Number(kind));
  await page.evaluate(([command, name, touch, kinds]) => {
    let summonAt = 0, pressAt = 0, refused = false; // intervalos dentro do limite de mensagens do servidor
    const { x, y, z } = (window as any).__marcocraft.player.body, home = { x, y, z };
    const label = document.getElementById('actionbar')!;
    const answers = new MutationObserver(() => { if (label.textContent && label.textContent !== 'Montaria pronta.') refused = true; });
    answers.observe(label, { childList: true, characterData: true, subtree: true });
    const step = (now: number) => {
      const { mountId, net, entities, player: { body } } = (window as any).__marcocraft;
      if (mountId) { answers.disconnect(); return; }
      const offered = document.getElementById('mount-help')!.textContent!.includes(name);
      if (offered && refused) {
        // Atrás de um bloco, vai até ela; encostada numa parede, volta ao lugar aberto e chama outra.
        refused = false;
        pressAt = now + 2500;
        if (label.textContent!.includes('espaço')) {
          net.sendChat(`/tp ${home.x} ${home.y} ${home.z}`);
          net.sendChat('/summon ' + command);
          requestAnimationFrame(step);
          return;
        }
        const [near] = Array.from<any>(entities.values()).filter(v => kinds.includes(v.kind)).map(v => v.snapB)
          .sort((a, b) => Math.hypot(a.x - body.x, a.y - body.y, a.z - body.z) - Math.hypot(b.x - body.x, b.y - body.y, b.z - body.z));
        if (near) net.sendChat(`/tp ${near.x} ${near.y} ${near.z}`);
      } else if (offered && now >= pressAt) {
        pressAt = now + 6000; // sem resposta, espera: repetir cedo demais, numa página lenta, desmontaria
        if (touch) document.querySelector<HTMLElement>('[data-code="KeyR"]')!.click();
        else for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code: 'KeyR' }));
      } else if (!offered && now >= summonAt) {
        summonAt = now + 4000;
        net.sendChat('/summon ' + command);
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [command, name, touch, kinds] as const);
  await page.waitForFunction(() => (window as any).__marcocraft.mountId > 0, null, { timeout: 30_000 });
}

/** Espera a Mochila receber o item `id` de um `/give`, sem supor quanto a rede e o quadro demoram. */
export async function itemArrived(page: Page, id: number, timeout?: number): Promise<void> {
  await page.waitForFunction(id => (window as any).__marcocraft.ui.inv.some((stack: any) => stack?.id === id), id, { timeout });
}
