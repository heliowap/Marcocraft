import { expect, test, type Page, type WebSocketRoute } from '@playwright/test';
import { B } from '@marcocraft/shared';
import { S2C } from '../../packages/shared/src/protocol.js';
import { closeMenus, GAME_SERVER, join, meshesSettled, openMenu, RELOAD, setTheme } from './helpers.js';
import { carried, enterWith, own } from './window-helpers.js';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const gameSocket = (url: URL) => url.host === GAME_SERVER;

async function pause(page: Page): Promise<void> {
  // Fora do teste, o Esc que solta o ponteiro abre a Pausa pelo aviso do navegador.
  await page.evaluate(() => document.exitPointerLock());
  if (!await page.locator('#pausescr').isVisible()) await page.keyboard.press('Escape');
  await expect(page.locator('#pausescr')).toBeVisible();
}

/** Nada pode sair da tela, a não ser dentro da lista que rola. */
async function expectFits(page: Page): Promise<void> {
  const cut = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#menuroot button, #menuroot input, #menuroot h1')]
    .filter(el => {
      const box = el.getBoundingClientRect();
      const scrolls = !!el.closest('.g-scroll');
      return box.left < -1 || box.right > innerWidth + 1 || (!scrolls && (box.top < -1 || box.bottom > innerHeight + 1));
    }).map(el => el.id || el.textContent));
  expect(cut).toEqual([]);
  const short = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#menuroot .g-button, #menuroot .g-slider span')]
    .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent));
  expect(short).toEqual([]);
}

test('menu inicial: medidas, setas, volta do foco e Esc', async ({ page }) => {
  await page.setViewportSize({ width: 854, height: 480 });
  await openMenu(page);
  await expect(button(page, 'Multijogador...')).toBeFocused();
  // Java_Edition_26.4.1.png: 200×20 em y=108, 132 e 156; metades de 98 em y=204, com escala 2.
  for (const [name, y, width] of [['Entrar no jogo', 108, 200], ['Multijogador...', 132, 200], ['Tema: Clássico', 156, 200], ['Opções...', 204, 98], ['Tela cheia', 204, 98]] as const) {
    const box = (await button(page, name).boundingBox())!;
    expect([name, box.y / 2, box.width / 2, box.height / 2]).toEqual([name, y, width, 20]);
  }
  await page.keyboard.press('ArrowUp');
  await expect(button(page, 'Entrar no jogo')).toBeFocused();
  for (const name of ['Multijogador...', 'Tema: Clássico', 'Opções...']) {
    await page.keyboard.press('ArrowDown');
    await expect(button(page, name)).toBeFocused();
  }
  await page.keyboard.press('ArrowRight');
  await expect(button(page, 'Tela cheia')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(button(page, 'Entrar no jogo')).toBeFocused();

  await button(page, 'Opções...').press('Enter');
  await button(page, 'Controles...').press('Enter');
  await button(page, 'Atribuição de teclas...').press('Enter');
  await expect(page.locator('#keysscr')).toBeVisible();
  for (const [screen, focused] of [['#controlsscr', 'Atribuição de teclas...'], ['#optionsscr', 'Controles...'], ['#start', 'Opções...']]) {
    await page.keyboard.press('Escape');
    await expect(page.locator(screen)).toBeVisible();
    await expect(button(page, focused)).toBeFocused();
  }
});

test('endereço inválido explica o erro junto do campo e guarda o que foi digitado', async ({ page }) => {
  await openMenu(page);
  await button(page, 'Multijogador...').click();
  const server = page.getByLabel('Servidor (host:porta)');
  await server.fill('ftp://lugar');
  await server.press('Enter');
  await expect(page.getByRole('alert')).toContainText('host:porta');
  await expect(server).toBeFocused();
  await page.keyboard.press('Escape');
  await button(page, 'Entrar no jogo').click();
  await expect(server).toHaveValue('ftp://lugar');
  await expect(page.getByRole('alert')).toContainText('host:porta');
});

test('conexão sem resposta pode ser cancelada e tentada de novo', async ({ page }) => {
  let attempts = 0;
  await page.routeWebSocket(gameSocket, () => { attempts++; });
  await openMenu(page);
  await button(page, 'Entrar no jogo').click();
  await expect(page.getByRole('dialog', { name: 'Conectando ao servidor...' })).toBeVisible();
  await button(page, 'Cancelar').click();
  await expect(page.locator('#start')).toBeVisible();
  await button(page, 'Entrar no jogo').click();
  await expect(button(page, 'Cancelar')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#start')).toBeVisible();
  expect(attempts).toBe(2);
});

test('carregamento mostra o terreno que chegou e só entra com o chão pronto', async ({ page }) => {
  const held: (string | Buffer)[] = [];
  let route: WebSocketRoute | undefined, received = 0;
  await page.routeWebSocket(gameSocket, ws => {
    route = ws;
    const server = ws.connectToServer();
    server.onMessage(message => {
      if (typeof message !== 'string' && message[0] === S2C.CHUNK && ++received > 4) held.push(message);
      else ws.send(message);
    });
  });
  await openMenu(page, { viewDistance: 3 });
  await button(page, 'Entrar no jogo').click();
  const progress = page.getByRole('progressbar', { name: 'Terreno carregado' });
  // Quatro de nove chunks recebidos e desenhados.
  await expect(progress).toHaveText('44%', { timeout: 20_000 });
  await expect(button(page, 'Cancelar')).toBeEnabled();
  expect(await page.evaluate(() => (window as any).__marcocraft.playing)).toBe(false);
  await expect(page.locator('#hotbar')).toBeHidden();
  await page.screenshot({ path: test.info().outputPath('carregamento.png') });
  await expect.poll(() => held.length).toBeGreaterThan(4);
  received = -Infinity;
  for (const message of held) route!.send(message);
  await page.waitForFunction(() => (window as any).__marcocraft.playing);
  await expect(page.locator('#loadingscr')).toHaveCount(0);
  await expect(page.locator('#hotbar')).toBeVisible();
});

test('pausa segue a ordem do Java e Esc volta ao jogo', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await join(page, { viewDistance: 3 });
  await pause(page);
  await expect(page.locator('#pausescr button')).toHaveText([/Voltar ao jogo/, /Mudar para|Troca restrita/, 'Teletransporte...', 'Opções...', 'Tela cheia', 'Desconectar']);
  // A permissão que muda com a Pausa aberta mostra e esconde o botão, sem perder o foco.
  for (const [canTeleport, count] of [[false, 0], [true, 1]] as const) {
    await page.evaluate(canTeleport => { const { ui, player } = (window as any).__marcocraft; ui.screens.setMode({ gamemode: player.gamemode, canSwitch: true, canTeleport }); }, canTeleport);
    await expect(page.locator('#switchMode + #openTeleport')).toHaveCount(count);
    await expect(button(page, 'Voltar ao jogo')).toBeFocused();
  }
  const first = (await button(page, 'Voltar ao jogo').boundingBox())!;
  expect([first.width / 4, first.height / 4]).toEqual([204, 20]);
  expect(first.y / 4).toBe(76);
  await page.keyboard.press('Escape');
  await expect(page.locator('#pausescr')).toHaveCount(0);
  expect(await page.evaluate(() => (window as any).__marcocraft.input.enabled)).toBe(true);
});

test('troca de tecla avisa conflito, aceita ficar sem tecla e vale na partida', async ({ page }) => {
  await openMenu(page, { viewDistance: 3 });
  const openKeys = async () => {
    for (const name of ['Opções...', 'Controles...', 'Atribuição de teclas...']) await button(page, name).click();
  };
  const key = (action: string) => page.locator(`[data-action="${action}"]`);
  await openKeys();
  await key('inventory').click();
  await expect(key('inventory')).toHaveText('> E <');
  await page.keyboard.press('m');
  await expect(key('inventory')).toHaveText('[ M ]');
  await expect(key('map')).toHaveText('[ M ]');
  await expect(key('inventory')).toHaveAttribute('aria-label', /Também usada para: Abrir mapa/);
  await key('map').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#keysscr')).toBeVisible();
  await expect(key('map')).toHaveText('Sem tecla');
  // Espaço vira a tecla e não um segundo clique no botão focado.
  await key('inventory').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(key('inventory')).toHaveText('[ Espaço ]');
  await key('inventory').click();
  await page.keyboard.press('i');
  await expect(key('inventory')).toHaveText('I');

  await join(page, { viewDistance: 3 });
  await page.keyboard.press('e');
  await page.keyboard.press('m');
  await page.keyboard.press('i');
  await expect(page.locator('.invscreen')).toBeVisible();
  await page.keyboard.press('i');
  await expect(page.locator('.invscreen')).toHaveCount(0);
  await pause(page);
  await openKeys();
  await button(page, 'Redefinir teclas').click();
  await expect(key('inventory')).toHaveText('E');
  await expect(button(page, 'Redefinir teclas')).toBeDisabled();
});

test('opções valem na hora e continuam após recarregar', async ({ page }) => {
  await openMenu(page);
  await button(page, 'Opções...').click();
  await expect(page.locator('#optionsscr .g-slider')).toHaveText('Campo de visão: Normal');
  await page.getByRole('slider', { name: 'Campo de visão' }).press('End');
  await expect(page.locator('#optionsscr .g-slider')).toHaveText('Campo de visão: Quake Pro');
  await button(page, 'Música e sons...').click();
  await expect(page.locator('#soundscr .g-slider')).toHaveCount(await page.evaluate(() =>
    Object.keys((window as any).__marcocraft.settings).filter(name => name.startsWith('volume')).length));
  await page.getByRole('slider', { name: 'Música' }).press('Home');
  await expect(page.getByRole('slider', { name: 'Música' })).toHaveAttribute('aria-valuetext', 'Desligado');
  await button(page, 'Concluído').click();
  await button(page, 'Configurações de vídeo...').click();
  await button(page, 'Iluminação suave: Ligado').click();
  await button(page, 'Nuvens: Ligado').click();
  const applied = () => page.evaluate(() => {
    const { renderer, settings } = (window as any).__marcocraft;
    return [renderer.smoothLighting.value, renderer.cloudMesh.visible, settings.fov, settings.volumeMusic];
  });
  expect(await applied()).toEqual([0, false, 110, 0]);
  await page.reload();
  expect(await applied()).toEqual([0, false, 110, 0]);
});

test('chat obedece às opções na hora e a tela Toque só existe no toque', async ({ page }) => {
  await join(page, { viewDistance: 3 });
  await pause(page);
  await button(page, 'Opções...').click();
  await expect(button(page, 'Toque...')).toHaveCount(0);
  await button(page, 'Configurações do chat...').click();
  await expect(page.locator('#chatscr .g-slider')).toHaveText(['Opacidade do texto: 100%', 'Fundo do texto: 50%', 'Tamanho do texto: 100%',
    'Espaço entre linhas: Desligado', 'Largura: 320 px', 'Altura com foco: 180 px', 'Altura sem foco: 90 px']);
  await page.getByRole('slider', { name: 'Largura' }).press('Home');
  await button(page, 'Mostrar chat: Ligado').click();
  await expect(page.locator('#ui')).toHaveClass(/chat-off/);
  await expect(page.locator('#ui')).toHaveCSS('--chat-width', '40');
});

test.describe('toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });
  test('tela Toque muda os controles, que não dependem das teclas trocadas', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('marcocraft.binds', JSON.stringify({ jump: '', sneak: '', inventory: 'KeyI' })));
    await join(page, { viewDistance: 3, touch: true });
    const control = (code: string) => page.locator(`#touch-controls [data-code="${code}"]`);
    await control('Escape').tap();
    await button(page, 'Opções...').tap();
    await button(page, 'Toque...').tap();
    await button(page, 'Interação: Tocar na cena').tap();
    await button(page, 'Correr no joystick: Ligado').tap();
    await button(page, 'Botão de câmera: Desligado').tap();
    for (let i = 0; i < 3; i++) await page.locator('#menuroot').getByRole('button', { name: /^(Concluído|Voltar ao jogo)$/ }).tap();
    for (const code of ['Mine', 'Use', 'Sprint', 'F5']) await expect(control(code)).toBeVisible();
    const held = () => page.evaluate(() => { const { input } = (window as any).__marcocraft; return [input.down('jump'), input.down('sneak')]; });
    const cdp = await page.context().newCDPSession(page);
    const box = (await control('ShiftLeft').boundingBox())!;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
    await expect.poll(held).toEqual([false, true]);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(held).toEqual([false, false]);
    await control('KeyE').tap();
    await expect(page.locator('.invscreen')).toBeVisible();
  });
});

test('teclas novas remapeadas valem na partida e sobre um item da Janela', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('marcocraft.binds',
    JSON.stringify({ swapHands: 'KeyJ', drop: 'KeyK', register: 'KeyL', mount: 'KeyN', map: 'KeyO', hotbar3: 'KeyP' })));
  await enterWith(page, [[27, B.STONE, 5]]);
  await page.evaluate(() => {
    const { net } = (window as any).__marcocraft;
    const calls = (window as any).calls = [] as string[];
    for (const name of ['swapHands', 'dropItem']) {
      const original = net[name].bind(net);
      net[name] = (...args: unknown[]) => { calls.push(name); return original(...args); };
    }
  });
  const calls = () => page.evaluate(() => (window as any).calls as string[]);
  await page.keyboard.press('f');
  await page.keyboard.press('q');
  await page.keyboard.press('j');
  await expect.poll(calls).toEqual(['swapHands']);
  // Espera a resposta de cada troca: soltar no meio dela pegaria a mão vazia.
  const offhand = () => page.evaluate(() => (window as any).__marcocraft.ui.offhand.count);
  await expect.poll(offhand).toBe(5);
  await page.keyboard.press('j');
  await expect.poll(offhand).toBe(0);
  await expect.poll(() => carried(page)).toEqual([[27, B.STONE, 5]]);
  await page.keyboard.press('k');
  await expect.poll(calls).toEqual(['swapHands', 'swapHands', 'dropItem']);
  await page.keyboard.press('e');
  const box = (await own(page, 27).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.keyboard.press('p');
  // A quantidade não importa: o item largado pode já ter sido recolhido.
  await expect.poll(async () => (await carried(page)).map(([slot, id]) => [slot, id])).toEqual([[29, B.STONE]]);
});

test('atacar e usar numa tecla e inventário num botão lateral valem na partida', async ({ page }) => {
  await openMenu(page, { viewDistance: 2 });
  const cdp = await page.context().newCDPSession(page);
  const back = async () => {
    for (const type of ['mousePressed', 'mouseReleased'] as const) {
      await cdp.send('Input.dispatchMouseEvent', { type, x: 400, y: 300, button: 'back', clickCount: 1 });
    }
  };
  for (const name of ['Opções...', 'Controles...', 'Atribuição de teclas...']) await button(page, name).click();
  const key = (action: string) => page.locator(`[data-action="${action}"]`);
  await expect(key('attack')).toHaveText('Botão esquerdo');
  await key('attack').click();
  await page.keyboard.press('j');
  await key('use').click();
  await page.keyboard.press('k');
  await key('inventory').click();
  await back();
  await expect(key('inventory')).toHaveText('Botão 4');
  // O clique que escolhe o botão não aciona o que está embaixo, aqui o próprio «Concluído».
  await key('drop').click();
  await button(page, 'Concluído').click();
  await expect(page.locator('#keysscr')).toBeVisible();
  await expect(key('drop')).toHaveText('Botão esquerdo');
  await key('map').click();
  await key('map').click({ button: 'right' });
  await expect(key('map')).toHaveText('Botão direito');
  await key('map').locator('xpath=following-sibling::button').click();
  await expect(key('map')).toHaveText('M');

  const PAO = 1402;
  await enterWith(page, [[27, B.STONE, 20], [28, PAO, 3]]);
  await page.evaluate(() => {
    const { player, net } = (window as any).__marcocraft;
    player.yaw = 0; // Numa diagonal, o bloco mirado aos pés seria o do próprio jogador.
    player.pitch = -1.2;
    (window as any).digs = (window as any).places = 0;
    const place = net.placeBlock.bind(net);
    net.placeBlock = (...args: unknown[]) => { (window as any).places++; place(...args); };
    const start = net.digStart.bind(net);
    net.digStart = (...args: unknown[]) => { (window as any).digs++; start(...args); };
    Object.defineProperty(player, 'hunger', { get: () => 10, set() {} });
  });
  const state = (name: string) => page.evaluate(name => (window as any).__marcocraft.player[name] as number, name);
  await page.keyboard.down('k');
  await expect.poll(() => page.evaluate(() => (window as any).places as number)).toBeGreaterThanOrEqual(3);
  await expect.poll(async () => (await carried(page))[0][2]).toBeLessThan(20);
  await page.keyboard.up('k');
  await page.keyboard.press('2');
  await page.keyboard.down('k');
  await expect.poll(() => state('useTicks')).toBeGreaterThan(4);
  await page.keyboard.up('k');
  await expect.poll(() => state('using')).toBe(false);
  await page.evaluate(() => { (window as any).digs = 0; });
  await page.keyboard.down('j');
  await expect.poll(() => state('digProgress')).toBeGreaterThan(0);
  await page.keyboard.up('j');
  await expect.poll(() => state('digProgress')).toBe(0);
  expect(await page.evaluate(() => (window as any).digs)).toBeGreaterThan(0);

  const url = page.url();
  await back();
  await expect(page.locator('.invscreen')).toBeVisible();
  await back();
  await expect(page.locator('.invscreen')).toHaveCount(0);
  expect(page.url()).toBe(url);
});

for (const [title, reach, ground] of [
  ['com cinco chunks entra com o que há', 1, true], ['sem nenhum chunk mostra o erro com saída', -1, false],
] as const) test(`terreno incompleto: ${title}`, async ({ page }) => {
  await openMenu(page, { viewDistance: 3 });
  await page.evaluate(reach => {
    const { net, player } = (window as any).__marcocraft, add = net.ev.onChunk;
    net.ev.onChunk = (cx: number, cz: number, ...rest: unknown[]) => {
      const { x, z } = player.body;
      if (Math.abs(cx - Math.floor(x / 16)) + Math.abs(cz - Math.floor(z / 16)) <= reach) add(cx, cz, ...rest);
    };
  }, reach);
  await button(page, 'Entrar no jogo').click();
  if (ground) {
    await page.waitForFunction(() => (window as any).__marcocraft.playing, null, { timeout: 40_000 });
    await expect(page.locator('#menuroot > *')).toHaveCount(0);
  } else {
    await expect(page.locator('#errorscr')).toContainText('não enviou o terreno', { timeout: 40_000 });
    await expect(button(page, 'Reconectar')).toBeVisible();
    await button(page, 'Voltar ao início').click();
    await expect(button(page, 'Entrar no jogo')).toBeVisible(RELOAD);
  }
});

test('com o armazenamento bloqueado dá para trocar o Tema, configurar e entrar', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, name, { get() { throw new DOMException('bloqueado', 'SecurityError'); } });
    }
  });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await openMenu(page, { name: 'SemDisco', viewDistance: 3 });
  await setTheme(page, 'aurora');
  await setTheme(page, 'classic');
  await join(page, { name: 'SemDisco', viewDistance: 3 });
  await pause(page);
  await button(page, 'Opções...').click();
  await button(page, 'Configurações de vídeo...').click();
  await button(page, 'Nuvens: Ligado').click();
  await expect(button(page, 'Nuvens: Desligado')).toBeVisible();
  expect(errors).toEqual([]);
});

test('legendas mostram o som, o lado de onde vem e somem', async ({ page }) => {
  await join(page, { viewDistance: 3 });
  const emit = () => page.evaluate(() => {
    const { net, renderer: { camera: { position: { x, y, z } } }, player } = (window as any).__marcocraft;
    // Olhar fixo: ao prender o ponteiro, o Chromium sem janela manda um movimento enorme que giraria a câmera.
    Object.defineProperty(player, 'yaw', { get: () => 0, set() {}, configurable: true });
    net.ev.onSound('chest_open', x + 6, y, z, 1);
    net.ev.onSound('door', x - 6, y, z, 1);
    net.ev.onSound('explosion', x + 40, y, z, 1);
  });
  const row = (text: string) => page.locator('#captions > div').filter({ hasText: text });
  await emit();
  await expect(page.locator('#captions > div')).toHaveCount(0);
  await pause(page);
  await button(page, 'Opções...').click();
  await button(page, 'Acessibilidade...').click();
  await button(page, 'Legendas: Desligado').click();
  await closeMenus(page);
  // As cores vistas na página, quadro a quadro: a leitura de fora pode chegar depois de a linha sumir.
  await page.evaluate(() => {
    const shades = (window as any).shades = [] as number[];
    new MutationObserver(() => {
      const line = [...document.querySelectorAll<HTMLElement>('#captions > div')].find(el => el.textContent!.includes('Baú se abre'));
      if (line?.style.color) shades.push(Number(/\d+/.exec(line.style.color)![0]));
    }).observe(document.querySelector('#captions')!, { subtree: true, childList: true, attributes: true });
  });
  await emit();
  await expect(row('Baú se abre')).toHaveText('Baú se abre>');
  await expect(row('Porta range')).toHaveText('<Porta range');
  await expect(row('Explosão')).toHaveCount(0);
  const shadesSeen = () => page.evaluate(() => (window as any).shades as number[]);
  // Um quadro lento pode saltar as últimas cores antes de a legenda expirar.
  // Observe o escurecimento antes da captura, sem exigir um tom intermediário.
  await expect.poll(async () => {
    const shades = await shadesSeen();
    return shades.some(shade => shade < shades[0]!);
  }).toBe(true);
  await page.screenshot({ path: test.info().outputPath('legendas.png') });
  const box = (await page.locator('#captions').boundingBox())!, view = page.viewportSize()!;
  expect(box.x).toBeGreaterThan(view.width / 2);
  expect(box.y).toBeGreaterThan(view.height / 2);
  await expect(row('Baú se abre')).toHaveCount(0, { timeout: 10_000 });
  const shades = await shadesSeen();
  expect(shades).toEqual([...shades].sort((a, b) => b - a));
});

test('brilho clareia o terreno', async ({ page }) => {
  // Nome novo evita herdar posição e itens do jogador salvo por testes anteriores.
  await join(page, { name: 'Brilho', viewDistance: 3 });
  await meshesSettled(page);
  const light = await page.evaluate(() => {
    const { renderer, player } = (window as any).__marcocraft;
    // Lido direto da placa: uma cópia do canvas pode trazer um quadro anterior.
    const gl: WebGL2RenderingContext = renderer.renderer.getContext();
    const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
    const pixels = new Uint8Array(width * height * 4);
    // Cena própria, com luz intermediária de fim de tarde e a câmera olhando o terreno sob os pés.
    const camera = renderer.camera;
    camera.position.set(player.body.x, player.eyeY, player.body.z);
    camera.rotation.set(-1.2, 0, 0);
    camera.updateMatrixWorld();
    renderer.updateSky(12500, camera.position, 0);
    return [0, 0.5, 1].map(value => {
      renderer.setBrightness(value);
      renderer.render();
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return pixels.reduce((sum, v, i) => i % 4 === 3 ? sum : sum + v, 0);
    });
  });
  expect(light[1]).toBeGreaterThan(light[0]);
  expect(light[2]).toBeGreaterThan(light[1]);
});

test('morte espera 1 s, não renasce por engano e confirma a saída', async ({ page }) => {
  await join(page, { viewDistance: 3 });
  // Marca, com o relógio da página, quando a tela apareceu e quando o botão passou a valer.
  await page.evaluate(() => {
    const { net } = (window as any).__marcocraft;
    const times = (window as any).times = { shown: 0, ready: 0 };
    const respawns = (window as any).respawns = { count: 0 };
    net.respawn = () => { respawns.count++; };
    new MutationObserver(() => {
      const first = document.querySelector<HTMLButtonElement>('#deathscr button');
      if (!first) return;
      if (first.disabled) times.shown ||= performance.now();
      else times.ready ||= performance.now();
    }).observe(document.getElementById('menuroot')!, { childList: true, subtree: true, attributes: true });
    net.ev.onDeath('queda');
  });
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  const respawn = button(page, 'Renascer');
  await expect(respawn).toBeEnabled();
  const waited = await page.evaluate(() => (window as any).times.ready - (window as any).times.shown);
  expect(waited).toBeGreaterThanOrEqual(950); // O observador vê a tela alguns ms depois de o prazo começar.
  await expect(page.getByRole('heading', { name: 'E2ETester caiu de um lugar alto' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#deathscr')).toBeVisible();
  expect(await page.evaluate(() => (window as any).respawns.count)).toBe(0);

  await button(page, 'Tela de título').click();
  await expect(page.getByRole('dialog', { name: 'Tem certeza de que deseja sair?' })).toBeVisible();
  await expect(respawn).toBeDisabled();
  await expect(respawn).toBeEnabled();
  await button(page, 'Tela de título').click();
  await expect(page.locator('#start')).toBeVisible(RELOAD);
});

for (const [width, height] of [[844, 390], [360, 740], [854, 480]]) {
  test.describe(`${width}×${height}`, () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width, height } });

    test(`menus cabem sem corte nos dois Temas em ${width}×${height}`, async ({ page }) => {
      await openMenu(page, { viewDistance: 3 });
      for (const theme of ['aurora', 'classic'] as const) {
        await setTheme(page, theme);
        await expectFits(page);
        for (const name of ['Música e sons...', 'Configurações de vídeo...', 'Controles...', 'Configurações do chat...', 'Acessibilidade...', 'Toque...']) {
          if (!await page.locator('#optionsscr').isVisible()) await button(page, 'Opções...').tap();
          await expectFits(page);
          await button(page, name).tap();
          await expectFits(page);
          await button(page, 'Concluído').tap();
        }
        await button(page, 'Concluído').tap();
        await button(page, 'Multijogador...').tap();
        await expectFits(page);
        await button(page, 'Voltar').tap();
        await button(page, 'Entrar no jogo').tap();
        await page.waitForFunction(() => (window as any).__marcocraft.playing);
        await page.locator('[data-code="Escape"]').tap();
        await expect(page.locator('#pausescr')).toBeVisible();
        await expectFits(page);
        await button(page, 'Voltar ao jogo').tap();
        await page.evaluate(() => (window as any).__marcocraft.net.ev.onDeath('lava'));
        await expectFits(page);
        await page.evaluate(() => (window as any).__marcocraft.net.ws.close());
        await expect(button(page, 'Reconectar')).toBeVisible();
        await expectFits(page);
        await button(page, 'Voltar ao início').tap();
        await expect(page.locator('#start')).toBeVisible(RELOAD);
      }
    });
  });
}

test.describe('movimento reduzido', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('para a frase e o panorama e começa sem efeitos de câmera', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.splash span')).toHaveCSS('animation-name', 'none');
    expect(await page.evaluate(() => {
      const { viewBobbing, fovEffects, damageTilt, panoramaSpeed } = (window as any).__marcocraft.settings;
      return { viewBobbing, fovEffects, damageTilt, panoramaSpeed };
    })).toEqual({ viewBobbing: false, fovEffects: 0, damageTilt: 0, panoramaSpeed: 0 });
  });
});
