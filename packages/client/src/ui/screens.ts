// Telas de menu: início, conexão, pausa, opções, morte e erro. Uma por vez.

import './screens.css';
import { MOB } from '@blocaria/shared';
import type { Audio } from '../audio.js';
import { aurora, themeKey } from '../aurora.js';
import { portrait } from '../entities.js';
import { fullscreenControl } from '../fullscreen.js';
import { defaultServerAddress, resolveServerUrl } from '../net.js';
import type { PlayControls } from '../play-controls.js';
import { GM, MODE_NAMES } from '../player.js';
import { SETTING_LIMITS, type Settings, type SettingsStore } from '../settings.js';
import { createJournal } from './journal.js';

export interface ScreenDeps {
  controls: PlayControls;
  settings: SettingsStore;
  audio: Pick<Audio, 'volumes' | 'master'>;
  onSwitchMode(): void;
  onRespawn(): void;
  /** Sair do mundo e voltar ao início. */
  onQuit(): void;
}

export interface Screens {
  showMainMenu(onJoin: (url: URL, name: string) => void): void;
  showConnecting(): void;
  /** Não faz nada se já houver uma tela aberta. */
  showPause(): void;
  showDeath(cause: string): void;
  /** `onReconnect` ausente: só oferece voltar ao início. */
  showError(title: string, message: string, onReconnect?: () => void): void;
  /** Modo de jogo confirmado pelo servidor; atualiza a Pausa e as Opções abertas. */
  setMode(mode: { gamemode: number; canSwitch: boolean }): void;
  /** Fecha a tela atual e devolve a parte do menu no controle da partida. */
  close(): void;
}

function pxButton(label: string, onClick: () => void, id?: string): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'px';
  el.textContent = label;
  if (id) el.id = id;
  el.addEventListener('click', onClick);
  return el;
}

function heading(level: 'h1' | 'h2', text: string, id?: string): HTMLHeadingElement {
  const el = document.createElement(level);
  el.textContent = text;
  if (id) el.id = id;
  return el;
}

function field(label: string, value: string): HTMLInputElement {
  const el = document.createElement('input');
  el.className = 'px';
  el.placeholder = label;
  el.setAttribute('aria-label', label);
  el.value = value;
  return el;
}

function optionRow(label: string, ...controls: Node[]): HTMLElement {
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;';
  const name = document.createElement('span');
  name.style.color = '#fff';
  name.textContent = label;
  const right = document.createElement('span');
  right.append(...controls);
  row.append(name, right);
  return row;
}

export function createScreens(root: HTMLElement, deps: ScreenDeps): Screens {
  const { controls, settings, audio } = deps;
  let mode = { gamemode: 0, canSwitch: false };

  /** Troca a tela atual. `back` é o que o Esc faz nela. */
  function show(id: string | undefined, content: Node[], back?: () => void): { screen: HTMLElement; panel: HTMLElement } {
    const screen = document.createElement('div');
    screen.className = 'screen';
    if (id) screen.id = id;
    const panel = document.createElement('div');
    panel.className = 'panel';
    panel.append(...content);
    screen.append(panel);
    root.replaceChildren(screen);
    controls.hold('menu', back);
    return { screen, panel };
  }

  function close(): void {
    root.replaceChildren();
    controls.release('menu');
  }

  // ---- modo de jogo --------------------------------------------------------

  function modeControl(): Node[] {
    const current = heading('h2', '', 'currentMode');
    current.setAttribute('aria-live', 'polite');
    return [current, pxButton('', deps.onSwitchMode, 'switchMode')];
  }

  function refreshMode(): void {
    const button = root.querySelector<HTMLButtonElement>('#switchMode');
    const current = root.querySelector('#currentMode');
    if (!button || !current) return;
    const next = MODE_NAMES[mode.gamemode === GM.CRIATIVO ? GM.SOBREVIVENCIA : GM.CRIATIVO];
    const action = mode.canSwitch ? 'Mudar para ' + next : 'Troca restrita pelo servidor';
    const status = 'Modo atual · ' + MODE_NAMES[mode.gamemode];
    button.disabled = !mode.canSwitch;
    // Só escreve o que mudou, para o leitor de tela não repetir o anúncio.
    if (button.textContent !== action) button.textContent = action;
    if (current.textContent !== status) current.textContent = status;
  }

  // ---- pausa e opções ------------------------------------------------------

  function showPause(focusOptions = false): void {
    const resume = pxButton('Voltar ao jogo', close);
    const options = pxButton('Opções', showOptions);
    const journal = createJournal();
    show('pausescr', [
      heading('h1', 'Pausa'), ...modeControl(), ...(journal ? [journal] : []),
      resume, options, fullscreenControl(), pxButton('Sair do mundo', deps.onQuit),
    ]);
    refreshMode();
    (focusOptions ? options : resume).focus();
  }

  function rangeRow(label: string, limits: { min: number; max: number; step: number }, value: number, set: (value: number) => void): HTMLElement {
    const range = document.createElement('input');
    range.type = 'range';
    range.min = String(limits.min); range.max = String(limits.max); range.step = String(limits.step);
    range.value = String(value);
    range.style.width = '160px';
    range.setAttribute('aria-label', label);
    const shown = document.createElement('span');
    shown.style.cssText = 'color:#8f8;width:40px;';
    shown.textContent = String(value);
    range.addEventListener('input', () => { shown.textContent = range.value; set(Number(range.value)); });
    return optionRow(label, range, shown);
  }

  function settingRange(label: string, key: 'viewDist' | 'fov' | 'sens', limits = {}): HTMLElement {
    return rangeRow(label, { ...SETTING_LIMITS[key], ...limits }, settings.values[key], value => settings.set(key, value));
  }

  function settingSwitch(label: string, key: { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings]): HTMLElement {
    const text = () => settings.values[key] ? 'ON' : 'OFF';
    const button = pxButton(text(), () => {
      settings.set(key, !settings.values[key]);
      button.textContent = text();
    });
    return optionRow(label, button);
  }

  function showOptions(): void {
    const goBack = () => showPause(true);
    const back = pxButton('Voltar', goBack, 'optionsBack');
    const languageText = () => 'Idioma: ' + (settings.values.lang === 'pt' ? 'Português' : 'English');
    const language = pxButton(languageText(), () => {
      settings.set('lang', settings.values.lang === 'pt' ? 'en' : 'pt');
      language.textContent = languageText();
    });
    const volume = { min: 0, max: 1, step: 0.05 };
    const { panel } = show('optionsscr', [
      heading('h1', 'Opções'), ...modeControl(),
      settingRange('Distância de renderização', 'viewDist', { min: 3 }),
      settingRange('Campo de visão (FOV)', 'fov'),
      settingRange('Sensibilidade', 'sens'),
      rangeRow('Volume geral', volume, audio.volumes.master, v => { audio.volumes.master = v; audio.master.gain.value = v; }),
      rangeRow('Volume música', volume, audio.volumes.music, v => { audio.volumes.music = v; }),
      settingSwitch('Ambient Occlusion', 'ao'),
      settingSwitch('Nuvens', 'clouds'),
      settingSwitch('Partículas', 'particles'),
      settingSwitch('Inverter Y', 'invertY'),
      language, back,
    ], goBack);
    refreshMode();
    (panel.querySelector<HTMLButtonElement>('#switchMode:enabled') ?? back).focus();
  }

  // ---- entrada -------------------------------------------------------------

  function showMainMenu(onJoin: (url: URL, name: string) => void): void {
    const subtitle = heading('h2', aurora ? 'Pokémon · Expedição Aurora' : 'sandbox voxel multiplayer');
    subtitle.style.cssText = 'text-align:center;color:#9ac;';
    const name = field('Nome do jogador', localStorage.getItem('blocaria.name') ?? 'Jogador' + Math.floor(Math.random() * 999));
    const host = field('Servidor (host:porta)', localStorage.getItem('blocaria.server') ?? defaultServerAddress(location));
    host.addEventListener('input', () => host.setCustomValidity(''));

    const themeLabel = document.createElement('label');
    const theme = document.createElement('select');
    theme.className = 'px';
    theme.add(new Option('Clássico', 'classic'));
    theme.add(new Option('Pokémon · Expedição Aurora', 'aurora'));
    theme.value = aurora ? 'aurora' : 'classic';
    themeLabel.append('Tema visual', theme);
    theme.onchange = () => {
      localStorage.setItem(themeKey, theme.value);
      localStorage.setItem('blocaria.name', name.value);
      localStorage.setItem('blocaria.server', host.value);
      location.reload(); // O atlas e as malhas são criados no início da página.
    };

    const join = pxButton('Entrar no jogo', () => {
      let url: URL;
      try { url = resolveServerUrl(host.value, location); }
      catch (error) {
        host.setCustomValidity((error as Error).message);
        host.reportValidity();
        return;
      }
      localStorage.setItem('blocaria.name', name.value);
      localStorage.setItem('blocaria.server', host.value.trim());
      onJoin(url, name.value);
    });
    const journal = createJournal();
    const { screen, panel } = show(undefined, [
      heading('h1', 'MARCOCRAFT'), subtitle, name, host, themeLabel, ...(journal ? [journal] : []),
      join, fullscreenControl(),
    ]);
    panel.id = 'start';
    if (aurora) {
      screen.classList.add('aurora');
      const mascot = portrait(MOB.VUVU);
      mascot.className = 'mascot';
      mascot.setAttribute('aria-label', 'Pikachu');
      panel.prepend(mascot);
    }
    join.focus({ preventScroll: true });
  }

  return {
    showMainMenu,
    showConnecting() { show(undefined, [heading('h1', 'Conectando…')]); },
    showPause() { if (!root.childElementCount) showPause(); },
    showDeath(cause) {
      const reason = heading('h2', cause);
      reason.style.textAlign = 'center';
      show(undefined, [heading('h1', 'Você morreu!', 'deathtitle'), reason,
        pxButton('Renascer', () => { close(); deps.onRespawn(); })]);
    },
    showError(title, message, onReconnect) {
      const back = pxButton('Voltar ao início', deps.onQuit);
      const reconnect = onReconnect && pxButton('Reconectar', onReconnect);
      const { panel } = show(undefined, [heading('h1', title), heading('h2', message), ...(reconnect ? [reconnect] : []), back]);
      panel.setAttribute('role', 'alert');
      (reconnect || back).focus();
    },
    setMode(next) { mode = next; refreshMode(); },
    close,
  };
}
