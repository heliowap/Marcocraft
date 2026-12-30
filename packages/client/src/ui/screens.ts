// Telas de menu: início, conexão, carregamento, pausa, opções, morte e erro. Uma por vez.

import { version } from '../../../../package.json';
import { MOB } from '@marcocraft/shared';
import { aurora, changeTheme } from '../aurora.js';
import { local } from '../storage.js';
import { portrait } from '../entities.js';
import { fullscreenControl } from '../fullscreen.js';
import { defaultServerAddress, resolveServerUrl } from '../net.js';
import type { PlayControls } from '../play-controls.js';
import { GM, MODE_NAMES } from '../player.js';
import { createJournal } from './journal.js';
import { focusables, installMenuKeys } from './menu-keys.js';
import { createOptions, nameOfKey, type OptionsDeps, type ShowSpec } from './options.js';
import { pickSplash } from './splashes.js';
import { createTerrainMap, type ChunkStage } from './terrain-map.js';
import * as w from './widgets.js';
import './screens.css'; // Depois de widgets.css: ajusta as peças comuns.

export interface ScreenDeps extends OptionsDeps {
  controls: PlayControls;
  /** Som de clique ao soltar um controle deslizante. O dos botões é de audio.ts. */
  onSliderSound(): void;
  onSwitchMode(): void;
  /** Destino como no comando /tp: «montanha», «x y z» ou o nome de um jogador. */
  onTeleport(where: string): void;
  /** Os outros jogadores no mundo. */
  otherPlayers(): string[];
  onRespawn(): void;
  /** Sair do mundo e voltar ao início. */
  onQuit(): void;
}

export interface TerrainProgress {
  /** 0 a 1, só da área que precisa estar pronta para entrar. */
  done: number;
  /** Raio do mapa, em chunks. */
  radius: number;
  stage(dx: number, dz: number): ChunkStage;
}

export interface Screens {
  showMainMenu(onJoin: (url: URL, name: string) => void): void;
  /** Imagem para o fundo de «Conectando» e «Carregando terreno». Chame logo depois de desenhar em `source`. */
  setStill(source: HTMLCanvasElement): void;
  showConnecting(onCancel: () => void): void;
  /** Mostra ou atualiza o carregamento do terreno. Chame a cada quadro até entrar. */
  showLoading(progress: TerrainProgress, onCancel: () => void): void;
  /** Não faz nada se já houver uma tela aberta. */
  showPause(): void;
  /** Os botões só respondem depois de `DEATH_DELAY_MS`. `message` é sempre texto puro. */
  showDeath(message: string, score: number): void;
  /** `onReconnect` ausente: só oferece voltar ao início. */
  showError(title: string, message: string, onReconnect?: () => void): void;
  /** Modo de jogo confirmado pelo servidor; atualiza a Pausa e as Opções abertas. */
  setMode(mode: { gamemode: number; canSwitch: boolean; canTeleport: boolean }): void;
  /** Fecha a tela atual e devolve a parte do menu no controle da partida. */
  close(): void;
}

/** 20 ticks: espera antes de aceitar «Renascer», para um clique da luta não valer. */
const DEATH_DELAY_MS = 1000;
const NAME_KEY = 'marcocraft.name', SERVER_KEY = 'marcocraft.server';
const MAX_NAME = 24;

export function createScreens(root: HTMLElement, deps: ScreenDeps): Screens {
  const { controls, settings } = deps;
  let mode = { gamemode: 0, canSwitch: false, canTeleport: false };
  let leave: (() => void) | undefined;
  let loading: ((progress: TerrainProgress) => void) | null = null;

  installMenuKeys(root);
  root.addEventListener('change', e => { if ((e.target as HTMLInputElement).type === 'range') deps.onSliderSound(); });
  const applyBlur = () => root.style.setProperty('--menu-blur', String(settings.values.menuBlur));
  settings.subscribe(key => { if (key === 'menuBlur') applyBlur(); });
  applyBlur();

  function clear(): void {
    leave?.();
    leave = undefined;
    loading = null;
    root.replaceChildren();
  }

  /** Troca a tela atual e dá a ela nome, foco e Esc. */
  function show(screen: HTMLElement, { back, focus, onLeave }: ShowSpec = {}): void {
    clear();
    leave = onLeave;
    const heading = screen.querySelector('h1');
    if (heading) {
      heading.id ||= 'menutitle';
      screen.setAttribute('role', 'dialog');
      screen.setAttribute('aria-modal', 'true');
      screen.setAttribute('aria-labelledby', heading.id);
    }
    screen.tabIndex = -1;
    root.append(screen);
    controls.hold('menu', back);
    (focus ?? focusables(screen)[0] ?? screen).focus({ preventScroll: true });
  }

  function close(): void {
    clear();
    controls.release('menu');
  }

  const showOptions = createOptions(deps, show);

  // ---- modo de jogo --------------------------------------------------------

  const switchMode = (size: w.WidgetSize) => w.button({ id: 'switchMode', label: '', size, onClick: deps.onSwitchMode });
  function currentMode(): HTMLElement {
    const el = w.text('', { id: 'currentMode', tone: 'muted' });
    el.setAttribute('aria-live', 'polite');
    return el;
  }

  function refreshMode(): void {
    const button = root.querySelector<HTMLButtonElement>('#switchMode');
    const current = root.querySelector('#currentMode');
    if (!button || !current) return;
    // A permissão pode chegar do servidor com a Pausa já aberta.
    const teleport = root.querySelector('#openTeleport');
    if (!mode.canTeleport) teleport?.remove();
    else if (!teleport && root.querySelector('#pausescr')) button.after(openTeleport());
    const next = MODE_NAMES[mode.gamemode === GM.CRIATIVO ? GM.SOBREVIVENCIA : GM.CRIATIVO];
    const action = mode.canSwitch ? 'Mudar para ' + next : 'Troca restrita pelo servidor';
    const status = 'Modo atual · ' + MODE_NAMES[mode.gamemode];
    button.disabled = !mode.canSwitch;
    // Só escreve o que mudou, para o leitor de tela não repetir o anúncio.
    if (button.textContent !== action) button.textContent = action;
    if (current.textContent !== status) current.textContent = status;
  }

  // ---- pausa e opções da partida -------------------------------------------

  function showPokedex(back: () => void): void {
    const journal = createJournal();
    if (!journal) return;
    show(w.screen({
      id: 'pokedexscr', title: journal.label, list: true,
      body: journal.render(action => nameOfKey(deps.input.binds[action])),
      footer: [w.button({ label: 'Concluído', onClick: back })],
    }), { back, onLeave: () => journal.dispose() });
  }

  const openTeleport = () => w.button({ id: 'openTeleport', label: 'Teletransporte...', onClick: () => showTeleport(() => showPause('openTeleport')) });
  function showTeleport(back: () => void): void {
    const go = (where: string) => { deps.onTeleport(where); close(); };
    const place = (label: string, where: string) => w.button({ label, size: 'wide', onClick: () => go(where) });
    const spot = w.textField({ label: 'Coordenadas: x y z', maxLength: 40, onInput: () => { problem.textContent = ''; } });
    const problem = w.text('', { tone: 'error', id: 'teleportError' });
    problem.setAttribute('role', 'alert');
    spot.setAttribute('aria-describedby', 'teleportError');
    const send = () => {
      const numbers = spot.value.trim().split(/[\s;]+/).map(n => Number(n.replace(',', '.')));
      if (numbers.length === 3 && spot.value.trim() && numbers.every(Number.isFinite)) go(numbers.join(' '));
      else { problem.textContent = 'Escreva três números, como 120 80 -45.'; spot.focus(); }
    };
    spot.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); send(); } });
    const others = deps.otherPlayers();
    show(w.screen({
      id: 'teleportscr', title: 'Teletransporte',
      body: [
        w.grid(place('Alto da montanha', 'montanha'), place('Mar fundo', 'mar'), place('Início do mundo', 'inicio'),
          place('Minha cama', 'cama'), place('Lugar anterior', 'voltar')),
        ...(others.length ? [w.text('Ir até um jogador', { tone: 'muted' }), w.grid(...others.map(name => place(name, name)))] : []),
        w.text('Coordenadas: x y z', { tone: 'muted' }), w.grid(spot, w.button({ label: 'Ir', size: 'wide', onClick: send })), problem,
      ],
      footer: [w.button({ label: 'Voltar', onClick: back })],
    }), { back });
  }

  function showPause(focusId = 'resume'): void {
    const again = (id: string) => () => showPause(id);
    const heading = w.title('Menu do jogo');
    const journal = createJournal();
    const options = w.button({ id: 'openOptions', label: 'Opções...', size: 'half', onClick: showGameOptions });
    const pair = w.row(options, fullscreenControl());
    const screen = w.menu({ id: 'pausescr', top: 8, body: [
      w.button({ id: 'resume', label: 'Voltar ao jogo', onClick: close }),
      ...(journal ? [w.button({ id: 'openPokedex', label: journal.label, onClick: () => showPokedex(again('openPokedex')) })] : []),
      switchMode('full'),
      ...(mode.canTeleport ? [openTeleport()] : []),
      pair,
      w.button({ label: 'Desconectar', onClick: deps.onQuit }),
    ] });
    screen.prepend(heading, currentMode());
    show(screen, { back: close, focus: screen.querySelector<HTMLElement>('#' + focusId) });
    refreshMode();
  }

  function showGameOptions(): void {
    showOptions({
      back: () => showPause('openOptions'),
      beside() {
        const button = switchMode('wide');
        // O estado já é conhecido: a tela decide o foco com o botão certo.
        button.disabled = !mode.canSwitch;
        queueMicrotask(refreshMode);
        return button;
      },
      note: currentMode,
    });
    refreshMode();
  }

  // ---- início --------------------------------------------------------------

  const savedName = () => {
    const saved = local.getItem(NAME_KEY);
    if (saved) return saved;
    const name = 'Jogador' + Math.floor(Math.random() * 999);
    local.setItem(NAME_KEY, name);
    return name;
  };
  const savedServer = () => local.getItem(SERVER_KEY) || defaultServerAddress(location);

  function themeButton(size: w.WidgetSize): HTMLElement {
    return w.cycle({
      id: 'theme', label: 'Tema', size, value: aurora ? 'aurora' : 'classic',
      options: [{ value: 'classic', label: 'Clássico' }, { value: 'aurora', label: size === 'full' ? 'Pokémon · Expedição Aurora' : 'Expedição Aurora' }],
      onChange: changeTheme,
    });
  }

  function splash(): HTMLElement {
    const el = document.createElement('div');
    el.className = 'splash';
    el.setAttribute('aria-hidden', 'true');
    const line = document.createElement('span');
    line.textContent = pickSplash(aurora);
    el.append(line);
    // A frase encolhe conforme o comprimento, para caber ao lado do logotipo.
    void document.fonts.load('8px Marcocraft').then(() => {
      const g = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--g')) || 1;
      el.style.setProperty('--fit', String(180 / (line.offsetWidth / g + 32)));
      el.classList.add('ready');
    });
    return el;
  }

  function showMainMenu(onJoin: (url: URL, name: string) => void, focusId = 'join'): void {
    const again = (id: string) => () => showMainMenu(onJoin, id);
    const name = savedName(), server = savedServer();
    const join = () => {
      try { onJoin(resolveServerUrl(savedServer(), location), savedName()); }
      catch (error) { showServer(onJoin, (error as Error).message); }
    };
    const options = () => showOptions({ back: again('openOptions'), beside: () => themeButton('wide') });
    const journal = createJournal();

    const heading = document.createElement('h1');
    heading.className = 'logo';
    const word = document.createElement('span');
    word.className = 'g-hidden';
    word.textContent = 'MARCOCRAFT';
    heading.append(word);
    const subtitle = document.createElement('h2');
    subtitle.className = 'g-text subtitle';
    subtitle.textContent = aurora ? 'Pokémon · Expedição Aurora' : 'sandbox voxel multiplayer';
    const brand = document.createElement('div');
    brand.className = 'brand';
    brand.append(heading, subtitle, ...(settings.values.hideSplash ? [] : [splash()]));

    const last = w.row(w.button({ id: 'openOptions', label: 'Opções...', size: 'half', onClick: options }), fullscreenControl());
    last.classList.add('title-last');
    const screen = w.menu({ id: 'start', top: 48, body: [
      w.button({ id: 'join', label: 'Entrar no jogo', onClick: join }),
      w.button({ id: 'openServer', label: 'Multijogador...', onClick: () => showServer(onJoin) }),
      themeButton('full'),
      ...(journal ? [w.button({ id: 'openPokedex', label: journal.label, onClick: () => showPokedex(again('openPokedex')) })] : []),
      last,
    ] });
    if (aurora) {
      screen.classList.add('aurora');
      const mascot = portrait(MOB.VUVU);
      mascot.className = 'mascot';
      mascot.setAttribute('role', 'img');
      mascot.setAttribute('aria-label', 'Pikachu');
      screen.querySelector('.g-column')!.append(mascot);
    }
    const foot = document.createElement('div');
    foot.className = 'title-foot';
    const about = document.createElement('span'), who = document.createElement('span');
    about.textContent = `Marcocraft ${version}`;
    who.textContent = `${name} · ${server}`;
    foot.append(about, who);
    screen.prepend(brand);
    screen.append(foot);
    show(screen, { focus: screen.querySelector<HTMLElement>('#' + focusId) });
  }

  /** Nome e endereço. O que foi digitado fica guardado mesmo ao voltar. */
  function showServer(onJoin: (url: URL, name: string) => void, problem = ''): void {
    const error = w.text(problem, { tone: 'error', id: 'serverError' });
    error.setAttribute('role', 'alert');
    const name = w.textField({ label: 'Nome do jogador', value: savedName(), maxLength: MAX_NAME });
    const host = w.textField({ label: 'Servidor (host:porta)', value: savedServer(), onInput: () => setProblem('') });
    host.setAttribute('aria-describedby', 'serverError');
    host.autocapitalize = 'off';
    host.spellcheck = false;
    host.inputMode = 'url';
    const setProblem = (message: string) => { host.setCustomValidity(message); error.textContent = message; };
    host.setCustomValidity(problem);

    const save = () => {
      local.setItem(NAME_KEY, name.value.trim());
      local.setItem(SERVER_KEY, host.value.trim());
    };
    const back = () => { save(); showMainMenu(onJoin, 'openServer'); };
    const join = () => {
      save();
      try { onJoin(resolveServerUrl(host.value, location), savedName()); }
      catch (failure) { setProblem((failure as Error).message); host.focus(); }
    };
    const labelled = (field: HTMLInputElement) => {
      const label = document.createElement('label');
      label.className = 'g-text field-label';
      label.append(field.placeholder, field);
      return label;
    };
    const form = document.createElement('form');
    form.className = 'g-column';
    form.noValidate = true;
    form.style.setProperty('--top', '-8');
    form.append(labelled(name), labelled(host), error,
      Object.assign(w.button({ label: 'Entrar no servidor', onClick: () => {} }), { type: 'submit' }),
      w.button({ label: 'Voltar', onClick: back }));
    form.addEventListener('submit', e => { e.preventDefault(); join(); });
    const screen = w.menu({ id: 'serverscr', top: 0, body: [] });
    screen.replaceChildren(w.title('Multijogador'), form);
    show(screen, { back, focus: problem ? host : name });
  }

  // ---- conexão e carregamento ----------------------------------------------

  function waiting(id: string, label: string, body: Node[], onCancel: () => void): void {
    const screen = w.menu({ id, top: 0, body: [w.title(label), ...body, w.button({ label: 'Cancelar', onClick: onCancel })] });
    screen.classList.add('waiting');
    show(screen, { back: onCancel });
  }

  function setStill(source: HTMLCanvasElement): void {
    // Reduzir e esticar de volta desfoca num raio perto do das outras telas.
    const g = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--g')) || 1;
    const shrink = Math.max(1, settings.values.menuBlur * .8 * g);
    const small = document.createElement('canvas');
    small.width = Math.max(1, Math.round(innerWidth / shrink));
    small.height = Math.max(1, Math.round(innerHeight / shrink));
    const ctx = small.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, small.width, small.height);
    root.style.setProperty('--still', `url(${small.toDataURL()})`);
  }

  function showLoading(progress: TerrainProgress, onCancel: () => void): void {
    if (!loading) {
      const map = createTerrainMap();
      const shown = w.text('');
      shown.setAttribute('role', 'progressbar');
      shown.setAttribute('aria-label', 'Terreno carregado');
      waiting('loadingscr', 'Carregando terreno', [shown, map.element], onCancel);
      loading = ({ done, radius, stage }) => {
        const value = Math.floor(done * 100);
        if (shown.textContent !== `${value}%`) {
          shown.textContent = `${value}%`;
          shown.setAttribute('aria-valuenow', String(value));
        }
        map.draw(radius, stage);
      };
    }
    loading(progress);
  }

  // ---- morte ---------------------------------------------------------------

  /** Botões que só passam a valer depois da espera. O foco fica na tela, para Espaço e Enter não renascerem sem querer. */
  function showDeathMenu(id: string, body: Node[], buttons: HTMLButtonElement[]): void {
    for (const button of buttons) button.disabled = true;
    const timer = setTimeout(() => { for (const button of buttons) button.disabled = false; }, DEATH_DELAY_MS);
    const choices = document.createElement('div');
    choices.className = 'g-column death-buttons';
    choices.style.setProperty('--top', '72');
    choices.append(...buttons);
    const screen = w.menu({ id, top: 0, body: [] });
    screen.classList.add('death');
    screen.replaceChildren(...body, choices);
    show(screen, { focus: screen, onLeave: () => clearTimeout(timer) });
  }

  const respawn = () => { close(); deps.onRespawn(); };

  function showDeath(message: string, score: number): void {
    const heading = w.title('Você morreu!');
    heading.id = 'deathtitle';
    const reason = document.createElement('h2');
    reason.className = 'g-text death-reason';
    reason.textContent = message;
    const points = w.text('Pontuação: ');
    points.classList.add('death-score');
    const value = document.createElement('span');
    value.className = 'g-warning';
    value.textContent = String(score);
    points.append(value);
    showDeathMenu('deathscr', [heading, reason, points], [
      w.button({ label: 'Renascer', onClick: respawn }),
      w.button({ label: 'Tela de título', onClick: () => showDeathMenu('quitscr', [w.title('Tem certeza de que deseja sair?')], [
        w.button({ label: 'Tela de título', onClick: deps.onQuit }),
        w.button({ label: 'Renascer', onClick: respawn }),
      ]) }),
    ]);
  }

  return {
    showMainMenu: onJoin => showMainMenu(onJoin),
    showConnecting(onCancel) { waiting('connectingscr', 'Conectando ao servidor...', [], onCancel); },
    setStill,
    showLoading,
    showPause() { if (!root.childElementCount) showPause(); },
    showDeath,
    showError(title, message, onReconnect) {
      const alert = document.createElement('div');
      alert.className = 'error-text';
      alert.setAttribute('role', 'alert');
      alert.append(w.title(title), w.text(message, { tone: 'muted' }));
      const screen = w.menu({ id: 'errorscr', top: 0, body: [alert,
        ...(onReconnect ? [w.button({ label: 'Reconectar', onClick: onReconnect })] : []),
        w.button({ label: 'Voltar ao início', onClick: deps.onQuit })] });
      screen.classList.add('waiting');
      show(screen);
    },
    setMode(next) { mode = next; refreshMode(); },
    close,
  };
}
