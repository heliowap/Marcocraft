// Telas de Opções. A lista de cada tela é dado: opção nova é uma linha, e volume novo aparece sozinho.

import { bindConflicts, BIND_GROUPS, DEFAULT_BINDS, keyName, mouseCode, type BindAction } from '../keybinds.js';
import { aurora } from '../aurora.js';
import { fullscreenControl } from '../fullscreen.js';
import type { Input } from '../input.js';
import { SETTING_LIMITS, type Settings, type SettingsStore } from '../settings.js';
import * as w from './widgets.js';

export interface OptionsDeps {
  settings: SettingsStore;
  input: Pick<Input, 'binds' | 'saveBinds'>;
  scale: { readonly max: number };
  /** Verdadeiro enquanto os controles de toque estão em uso. */
  isTouch(): boolean;
}

export interface ShowSpec {
  /** O que Esc e «Concluído» fazem. */
  back?: () => void;
  /** Controle que recebe o foco; sem ele, o primeiro da tela. */
  focus?: HTMLElement | null;
  /** Roda quando outra tela substitui esta ou quando o menu fecha. */
  onLeave?: () => void;
}
export type Show = (screen: HTMLElement, spec: ShowSpec) => void;

type KeysOf<T> = { [K in keyof Settings]: Settings[K] extends T ? K : never }[keyof Settings];
type NumberKey = Extract<KeysOf<number>, keyof typeof SETTING_LIMITS>;

const percent = (value: number) => value === 0 ? 'Desligado' : `${Math.round(value * 100)}%`;

const VOLUME_LABELS: Record<string, string> = {
  volumeMaster: 'Volume geral', volumeMusic: 'Música', volumeBlocks: 'Blocos', volumeMobs: 'Criaturas',
  volumePlayer: 'Jogadores', volumeAmbient: 'Ambiente', volumeUi: 'Interface',
};
/** Toda preferência `volume*` vira um controle. Sem rótulo na lista, usa o nome da chave. */
export function volumeOptions(values: object): { key: string; label: string }[] {
  return Object.keys(values).filter(key => key.startsWith('volume'))
    .map(key => ({ key, label: VOLUME_LABELS[key] ?? key.slice(6).replace(/([a-z])([A-Z])/g, '$1 $2') }));
}

let keyboardLayout: Map<string, string> | undefined;
/** Letras impressas no teclado do jogador, onde o navegador informa (Chromium em HTTPS ou localhost). */
void (globalThis.navigator as Navigator & { keyboard?: { getLayoutMap?(): Promise<Map<string, string>> } } | undefined)
  ?.keyboard?.getLayoutMap?.().then(map => { keyboardLayout = map; }, () => {});
export const nameOfKey = (code: string) => keyName(code, keyboardLayout);

/** `topControl` monta o controle ao lado do campo de visão. `parent` volta para quem abriu as Opções. */
export function createOptions({ settings, input, scale, isTouch }: OptionsDeps, show: Show) {
  const slider = (label: string, key: NumberKey, extra: { format?: (value: number) => string; min?: number; size?: w.WidgetSize } = {}) =>
    w.slider({ label, size: 'wide', ...SETTING_LIMITS[key], ...extra, value: settings.values[key], onInput: value => settings.set(key, value) });
  const toggle = (label: string, key: KeysOf<boolean>) =>
    w.toggle({ label, size: 'wide', value: settings.values[key], onChange: value => settings.set(key, value) });

  function list(id: string, title: string, back: () => void, body: Node[], extra: ShowSpec & { footer?: Node[] } = {}): void {
    const { footer = [], ...spec } = extra;
    const done = w.button({ label: 'Concluído', size: footer.length ? 'wide' : 'full', onClick: back });
    show(w.screen({ id, title, body, footer: [...footer, done], list: true }), { back, ...spec });
  }

  function sound(back: () => void): void {
    list('soundscr', 'Música e sons', back, [w.grid(...volumeOptions(settings.values).map(({ key, label }) =>
      slider(label, key as NumberKey, { format: percent, size: key === 'volumeMaster' ? 'full' : 'wide' })),
      toggle('Legendas', 'captions'))]);
  }

  function video(back: () => void): void {
    const sizes = Array.from({ length: scale.max + 1 }, (_, value) => ({ value, label: value ? String(value) : 'Auto' }));
    list('videoscr', 'Configurações de vídeo', back, [w.grid(
      fullscreenControl('wide'),
      w.cycle({ label: 'Escala da interface', size: 'wide', options: sizes,
        value: Math.min(settings.values.guiScale, scale.max), onChange: value => settings.set('guiScale', value) }),
      slider('Renderização', 'viewDist', { min: 3, format: value => `${value} chunks` }),
      slider('Brilho', 'brightness', { format: v => v === 0 ? 'Escuro' : v === .5 ? 'Padrão' : v === 1 ? 'Claro' : `${Math.round(v * 100)}%` }),
      toggle('Iluminação suave', 'ao'), toggle('Nuvens', 'clouds'), toggle('Partículas', 'particles'),
      toggle('Balanço da visão', 'viewBobbing'), toggle('Vinheta', 'vignette'),
    )]);
  }

  function mouse(back: () => void): void {
    list('mousescr', 'Configurações do mouse', back, [w.grid(
      slider('Sensibilidade', 'sens', { format: value => `${Math.round(value * 100)}%` }), toggle('Inverter Y', 'invertY'),
    )]);
  }

  function controls(back: () => void, focusId?: string): void {
    const again = (id: string) => () => controls(back, id);
    const open = [
      w.button({ id: 'openMouse', label: 'Configurações do mouse...', size: 'wide', onClick: () => mouse(again('openMouse')) }),
      w.button({ id: 'openKeys', label: 'Atribuição de teclas...', size: 'wide', onClick: () => keys(again('openKeys')) }),
    ];
    list('controlsscr', 'Controles', back, [w.grid(...open)], { focus: open.find(el => el.id === focusId) });
  }

  function accessibility(back: () => void, focusId?: string): void {
    const openControls = w.button({ id: 'openControls', label: 'Controles...', size: 'wide',
      onClick: () => controls(() => accessibility(back, 'openControls')) });
    list('accessscr', 'Configurações de acessibilidade', back, [w.grid(
      openControls, toggle('Legendas', 'captions'),
      slider('Desfoque do fundo', 'menuBlur', { format: value => value ? String(value) : 'Desligado' }),
      slider('Fundo do texto', 'chatBackground', { format: percent }),
      toggle('Balanço da visão', 'viewBobbing'), slider('Efeitos de visão', 'fovEffects', { format: percent }),
      slider('Tremor ao sofrer dano', 'damageTilt', { format: percent }), slider('Giro do panorama', 'panoramaSpeed', { format: percent }),
      toggle('Vinheta', 'vignette'), toggle('Ocultar frases', 'hideSplash'),
    )], { focus: focusId ? openControls : null });
  }

  function chat(back: () => void): void {
    const px = (value: number) => `${value} px`;
    list('chatscr', 'Configurações do chat', back, [w.grid(
      toggle('Mostrar chat', 'chatVisible'),
      slider('Opacidade do texto', 'chatOpacity', { format: percent }), slider('Fundo do texto', 'chatBackground', { format: percent }),
      slider('Tamanho do texto', 'chatScale', { format: percent }), slider('Espaço entre linhas', 'chatLineSpacing', { format: percent }),
      slider('Largura', 'chatWidth', { format: px }),
      slider('Altura com foco', 'chatHeightFocused', { format: px }), slider('Altura sem foco', 'chatHeightUnfocused', { format: px }),
    )]);
  }

  function touch(back: () => void): void {
    list('touchscr', 'Configurações do toque', back, [w.grid(
      w.cycle({ label: 'Interação', size: 'wide', value: settings.values.touchScheme,
        options: [{ value: 'toque', label: 'Tocar na cena' }, { value: 'mira', label: 'Mira e botões' }],
        onChange: value => settings.set('touchScheme', value as Settings['touchScheme']) }),
      toggle('Correr no joystick', 'joystickSprint'), toggle('Botão de câmera', 'perspectiveButton'),
      slider('Tamanho dos botões', 'touchSize', { format: percent }), slider('Opacidade', 'touchOpacity', { format: percent }),
    )]);
  }

  // ---- atribuição de teclas --------------------------------------------------

  function keys(back: () => void): void {
    let waiting: BindAction | null = null;
    const labels = new Map<BindAction, string>(BIND_GROUPS.flatMap(group => group.actions));
    const status = w.text('');
    status.className = 'g-hidden';
    status.setAttribute('role', 'status');
    const refreshers: (() => void)[] = [];

    const assign = (action: BindAction, code: string) => {
      input.binds[action] = code;
      input.saveBinds();
      refresh();
    };
    const resetAll = w.button({ label: 'Redefinir teclas', size: 'wide', onClick: () => {
      Object.assign(input.binds, DEFAULT_BINDS);
      input.saveBinds();
      refresh();
      done().focus();
    } });
    const done = () => resetAll.nextElementSibling as HTMLElement;

    const rows = BIND_GROUPS.flatMap(group => {
      const heading = document.createElement('h2');
      heading.className = 'g-text bind-group';
      heading.textContent = group.title;
      return [heading, ...group.actions.filter(([action]) => aurora || action !== 'register').map(([action, label]) => {
        const row = document.createElement('div');
        row.className = 'bind-row';
        const name = document.createElement('span');
        name.textContent = label;
        const key = w.button({ label: '', onClick: () => { waiting = action; refresh(); status.textContent = `${label}: pressione a nova tecla ou o botão do mouse. Esc deixa sem tecla.`; } });
        key.classList.add('bind-key');
        key.dataset.action = action;
        const reset = w.button({ label: 'Redefinir', onClick: () => { assign(action, DEFAULT_BINDS[action]); key.focus(); } });
        reset.classList.add('bind-reset');
        reset.setAttribute('aria-label', `Redefinir ${label}`);
        refreshers.push(() => {
          const current = nameOfKey(input.binds[action]);
          const clash = bindConflicts(input.binds, action).map(other => labels.get(other)).join(', ');
          key.textContent = waiting === action ? `> ${current} <` : clash ? `[ ${current} ]` : current;
          key.classList.toggle('waiting', waiting === action);
          key.classList.toggle('conflict', !!clash);
          key.title = clash ? `Também usada para: ${clash}` : '';
          key.setAttribute('aria-label', `${label}: ${current}${clash ? `. Também usada para: ${clash}` : ''}`);
          reset.disabled = input.binds[action] === DEFAULT_BINDS[action];
        });
        row.append(name, key, reset);
        return row;
      })];
    });
    const refresh = () => {
      for (const update of refreshers) update();
      resetAll.disabled = (Object.keys(DEFAULT_BINDS) as BindAction[]).every(action => input.binds[action] === DEFAULT_BINDS[action]);
    };

    // Na captura da janela, a tecla chega aqui antes de virar foco, clique ou ação do jogo.
    const capture = (e: KeyboardEvent) => {
      if (!waiting) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat && e.code) choose(e.code === 'Escape' ? '' : e.code);
    };
    const choose = (code: string) => {
      const action = waiting!;
      waiting = null;
      assign(action, code);
      const clash = bindConflicts(input.binds, action).map(other => labels.get(other)).join(', ');
      status.textContent = `${labels.get(action)}: ${nameOfKey(input.binds[action])}${clash ? `. Também usada para: ${clash}` : ''}`;
    };
    const giveUp = () => { if (waiting) { waiting = null; status.textContent = ''; refresh(); } };
    /** O clique que escolheu o botão não pode também acionar o que estava sob o ponteiro. */
    let swallow = false;
    const stop = (e: Event) => { e.preventDefault(); e.stopImmediatePropagation(); };
    const captureMouse = (e: MouseEvent) => {
      swallow = !!waiting;
      if (!waiting) return;
      stop(e);
      choose(mouseCode(e.button));
    };
    // `detail` é 0 no clique feito pelo teclado.
    const afterMouse = (e: MouseEvent) => { if (swallow && (e.type !== 'click' || e.detail)) stop(e); };
    const giveUpTouch = (e: PointerEvent) => { if (e.pointerType !== 'mouse') giveUp(); };
    const listening = new AbortController();
    const on = <K extends keyof WindowEventMap>(type: K, run: (e: WindowEventMap[K]) => void) =>
      window.addEventListener(type, run, { capture: true, signal: listening.signal });
    on('keydown', capture);
    on('mousedown', captureMouse);
    for (const type of ['mouseup', 'click', 'auxclick', 'contextmenu'] as const) on(type, afterMouse);
    on('pointerdown', giveUpTouch);
    on('blur', giveUp);
    refresh();
    list('keysscr', 'Atribuição de teclas', back, [...rows, status], {
      footer: [resetAll],
      focus: rows.find(el => el.className === 'bind-row')!.querySelector('button'),
      onLeave: () => listening.abort(),
    });
  }

  // ---- principal -------------------------------------------------------------

  /** `beside` fica à direita do campo de visão e `note` logo abaixo. */
  return function main({ back, beside, note, focus }: { back: () => void; beside: () => HTMLElement; note?: () => Node; focus?: string }): void {
    const again = (id: string) => () => main({ back, beside, note, focus: id });
    const page = (id: string, label: string, open: (back: () => void) => void) =>
      w.button({ id, label, size: 'wide', onClick: () => open(again(id)) });
    const side = beside();
    const pages = [
      page('openSound', 'Música e sons...', sound), page('openVideo', 'Configurações de vídeo...', video),
      page('openControls', 'Controles...', controls), page('openChat', 'Configurações do chat...', chat), page('openAccess', 'Acessibilidade...', accessibility),
      ...(isTouch() ? [page('openTouch', 'Toque...', touch)] : []),
    ];
    const top = w.grid(slider('Campo de visão', 'fov', { format: v => v === 70 ? 'Normal' : v === 110 ? 'Quake Pro' : String(v) }), side);
    const middle = document.createElement('div');
    middle.className = 'options-note';
    if (note) middle.append(note());
    const done = w.button({ id: 'optionsBack', label: 'Concluído', onClick: back });
    const el = w.screen({ id: 'optionsscr', title: 'Opções', body: [top, middle, w.grid(...pages)], footer: [done] });
    const enabled = (candidate: HTMLElement) => candidate instanceof HTMLButtonElement && !candidate.disabled;
    show(el, { back, focus: pages.find(button => button.id === focus) ?? (enabled(side) ? side : done) });
  };
}
