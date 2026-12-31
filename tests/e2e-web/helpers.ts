import { expect, type Page } from '@playwright/test';
import { MOB, MOBS } from '@marcocraft/shared';
import { GAME_SERVER } from './ports.js';

/** Recarregar a página com WebGL por software leva de 3 a 6 s nas máquinas de teste. */
export const RELOAD = { timeout: 20_000 };

export { GAME_PORT, GAME_SERVER } from './ports.js';

interface Entry {
  /** Padrão: E2ETester, a conta que recebe o papel de Operador no mundo de teste. */
  name?: string;
  /** Distância de renderização só desta página (`?vd=`). */
  viewDistance?: number;
  /** Padrão: o servidor compartilhado da suíte. Especs com servidor próprio passam o endereço dele. */
  server?: string;
}

/** Abre o menu inicial e preenche nome e servidor, sem entrar. */
export async function openMenu(page: Page, { name = 'E2ETester', viewDistance, server = GAME_SERVER }: Entry = {}): Promise<void> {
  await page.goto(viewDistance ? `/?vd=${viewDistance}` : '/');
  await expect(page.getByRole('heading', { name: 'MARCOCRAFT' })).toBeVisible();
  await page.getByRole('button', { name: 'Multijogador...' }).click();
  await page.getByLabel('Nome do jogador').fill(name);
  await page.getByLabel('Servidor (host:porta)').fill(server);
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
}

/** Troca o Tema no menu inicial e espera a página recarregar com ele. */
export async function setTheme(page: Page, theme: 'classic' | 'aurora'): Promise<void> {
  const button = page.locator('#start #theme');
  const label = theme === 'aurora' ? /Expedição Aurora/ : /Clássico/;
  if (!label.test(await button.innerText())) await button.click();
  await expect(button).toHaveText(label, RELOAD);
  // A Pokédex existe no Tema visual Aurora independente do tema do mundo;
  // no visual Clássico nunca. (Regressão: escondê-la por mundo a apagou em produção.)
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
  const plain = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const wanted = Object.entries(MOBS)
    .filter(([, mob]) => mob?.mount && plain(mob.name) === plain(command))
    .map(([kind]) => Number(kind));
  if (plain(command) === 'charizard') wanted.push(MOB.PIRRE);
  if (plain(command) === 'zekrom' || plain(command) === 'zekrum') wanted.push(MOB.BRASILHA);
  const kinds = [...new Set(wanted)];
  await page.evaluate(([command, name, touch, kinds]) => {
    const game = () => (window as any).__marcocraft;
    let summonAt = 0, pressAt = 0, moveAt = 0;
    let pending = false, refused = '';
    const net = game().net;
    const sendChat = net.sendChat;
    net.sendChat = (text: string) => {
      if (text.startsWith('/montar ')) {
        pending = true;
        pressAt = Infinity;
      }
      return sendChat.call(net, text);
    };
    const { x, y, z } = game().player.body, home = { x, y, z };
    const label = document.getElementById('actionbar')!;
    const help = document.getElementById('mount-help')!;
    const nearCreature = () => {
      const body = game().player.body;
      return Array.from<any>(game().entities.values()).filter(v => kinds.includes(v.kind)).map(v => v.snapB)
        .sort((a, b) => Math.hypot(a.x - body.x, a.y - body.y, a.z - body.z)
          - Math.hypot(b.x - body.x, b.y - body.y, b.z - body.z))[0];
    };
    // Só uma resposta de montaria libera (ou recusa) a tentativa em andamento.
    const answers = new MutationObserver(() => {
      if (!pending || !label.textContent) return;
      const text = label.textContent;
      if (text === 'Montaria pronta.' || text === 'Você já está montado.') return;
      if (/montar|montad|Aproxime|duelo|bloco entre|espaço/i.test(text)) { pending = false; refused = text; }
    });
    answers.observe(label, { childList: true, characterData: true, subtree: true });
    const press = () => {
      if (touch) document.querySelector<HTMLElement>('[data-code="KeyR"]')!.click();
      else for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code: 'KeyR' }));
    };
    const step = (now: number) => {
      const g = game();
      if (g.mountId > 0) {
        answers.disconnect();
        net.sendChat = sendChat;
        return;
      }
      const offered = help.textContent!.includes(name);
      if (refused) {
        const reason = refused;
        refused = '';
        pressAt = now + 2500;
        const near = nearCreature();
        if (reason.includes('espaço')) {
          // Encostada numa parede ou sob teto: volta ao lugar aberto e chama outra.
          net.sendChat(`/tp ${home.x} ${home.y} ${home.z}`);
          net.sendChat('/summon ' + command);
          summonAt = now + 4000;
        } else if (near) {
          // Atrás de um bloco ou longe: aproxima da criatura em vez de criar outra.
          net.sendChat(`/tp ${near.x} ${near.y} ${near.z}`);
          summonAt = now + 4000;
        }
      } else if (offered && !pending && now >= pressAt) {
        // A dica pode ter ficado velha antes de o jogo ler a tecla. Só
        // espera o ACK quando o comando sai; repetir R depois dele pode desmontar.
        pressAt = now + 300;
        press();
      } else if (!offered && !pending && now >= summonAt) {
        const near = nearCreature();
        if (!near) {
          summonAt = now + 4000;
          net.sendChat('/summon ' + command);
        } else if (now >= moveAt) {
          // A criatura já existe mas saiu do Alcance: acompanha em vez de invocar outra.
          moveAt = now + 2500;
          summonAt = now + 1000;
          net.sendChat(`/tp ${near.x} ${near.y} ${near.z}`);
        }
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
