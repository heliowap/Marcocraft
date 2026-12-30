// Chat: registro de mensagens e campo de escrita, com histórico, rolagem e Tab.

import './chat.css';
import type { PlayControls } from '../play-controls.js';
import type { SettingsStore } from '../settings.js';
import { CHAT_MESSAGES, CHAT_SHOW_MS, chatOpacity, completions, createHistory } from './chat-rules.js';
import { worldTheme } from '../world-theme.js';

const COLORS: Record<string, string> = {
  white: '#fff', yellow: '#ff5', red: '#f55', green: '#5f5', aqua: '#5ff', gray: '#aaa', gold: '#fa5', blue: '#59f',
};
/** Linhas por passo da roda; com Shift, uma. */
const WHEEL_LINES = 7;

/** A curva de `chatOpacity`, amostrada no segundo em que a linha some. */
const FADE: Keyframe[] = [{ offset: 0, opacity: 1 }, ...Array.from({ length: 11 }, (_, i) => {
  const age = CHAT_SHOW_MS - 1000 + i * 100;
  return { offset: age / CHAT_SHOW_MS, opacity: chatOpacity(age) };
})];

export interface Chat {
  readonly isOpen: boolean;
  /** Mensagem do servidor. Aceita marcas de cor (`<red>…</red>`); qualquer outra marcação aparece como texto. */
  add(message: string): void;
  /** Fala de um jogador: `<Nome> texto`, sem interpretar nada. */
  say(name: string, text: string): void;
  /** Abre o campo com `text` já escrito e tira o controle da partida até fechar. */
  open(text?: string): void;
  close(): void;
}

function colored(message: string): Node[] {
  let color = COLORS.white;
  // O separador com captura mantém as marcas na lista, em posições ímpares.
  return message.split(/(<\/?\w+>)/).flatMap((part, i) => {
    if (!part) return [];
    const name = i % 2 ? part.replace(/[</>]/g, '') : '';
    if (Object.hasOwn(COLORS, name)) {
      color = part.startsWith('</') ? COLORS.white : COLORS[name];
      return [];
    }
    const span = document.createElement('span');
    span.style.color = color;
    span.textContent = part;
    return [span];
  });
}

/** `names`: jogadores conectados, para completar com Tab. As preferências `chat*` valem na hora. */
export function createChat(
  root: HTMLElement, controls: PlayControls, settings: SettingsStore, send: (text: string) => void, names: () => string[],
): Chat {
  root.insertAdjacentHTML('beforeend', `
    <div id="chatlog"></div>
    <div id="chatsuggest" hidden></div>
    <form id="chatcompose" hidden>
      <input id="chatinput" aria-label="Mensagem" maxlength="256" enterkeyhint="send" autocomplete="off" spellcheck="false" />
      <button class="px" type="submit">Enviar</button>
      <button class="px" type="button" id="chatclose" aria-label="Fechar chat">×</button>
    </form>`);
  const log = root.querySelector<HTMLElement>('#chatlog')!;
  const suggest = root.querySelector<HTMLElement>('#chatsuggest')!;
  const form = root.querySelector<HTMLFormElement>('#chatcompose')!;
  const input = root.querySelector<HTMLInputElement>('#chatinput')!;
  const history = createHistory();
  let isOpen = false;
  /** Ciclo de Tab em andamento; qualquer outra tecla o encerra. */
  let cycle: { start: number; tail: string; options: string[]; index: number } | undefined;

  const toBottom = () => { log.scrollTop = log.scrollHeight; };

  function applySettings(): void {
    const v = settings.values;
    root.classList.toggle('chat-off', !v.chatVisible);
    for (const [name, value] of [
      ['opacity', v.chatOpacity], ['background', v.chatBackground], ['scale', v.chatScale], ['width', v.chatWidth],
      ['focused', v.chatHeightFocused], ['unfocused', v.chatHeightUnfocused], ['spacing', v.chatLineSpacing],
    ] as const) root.style.setProperty(`--chat-${name}`, String(value));
    toBottom();
  }
  settings.subscribe(key => { if (key.startsWith('chat')) applySettings(); });
  applySettings();
  const lineHeight = () => parseFloat(getComputedStyle(log).lineHeight) || 9;
  const scroll = (lines: number) => { log.scrollTop += lines * lineHeight(); };

  function endCycle(): void {
    cycle = undefined;
    suggest.hidden = true;
  }

  function complete(step: number): void {
    if (!cycle) {
      const caret = input.selectionStart ?? input.value.length;
      const { start, options } = completions(input.value, caret, names(), worldTheme());
      if (!options.length) return;
      cycle = { start, tail: input.value.slice(caret), options, index: step > 0 ? 0 : options.length - 1 };
    } else cycle.index = (cycle.index + step + cycle.options.length) % cycle.options.length;
    const { start, tail, options, index } = cycle;
    const head = input.value.slice(0, start) + options[index];
    input.value = head + tail;
    input.setSelectionRange(head.length, head.length);
    suggest.hidden = options.length < 2;
    // Mostra até dez opções ao redor da escolhida.
    const from = Math.max(0, Math.min(index - 4, options.length - 10));
    suggest.replaceChildren(...options.slice(from, from + 10).map((option, i) => {
      const line = document.createElement('div');
      line.textContent = option;
      line.classList.toggle('on', from + i === index);
      return line;
    }));
  }

  /** Mantém o campo acima do teclado virtual. */
  const fitKeyboard = () => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    root.style.setProperty('--chat-keyboard', `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
    root.style.setProperty('--chat-height', `${viewport.height}px`);
  };

  const wheel = (e: WheelEvent) => {
    e.preventDefault();
    scroll(Math.sign(e.deltaY) * (e.shiftKey ? 1 : WHEEL_LINES));
  };

  function push(content: Node[]): void {
    const following = log.scrollHeight - log.scrollTop - log.clientHeight < lineHeight();
    const line = document.createElement('div');
    line.append(...content);
    log.append(line);
    while (log.children.length > CHAT_MESSAGES) log.firstChild!.remove();
    // Com o chat aberto o CSS vence a animação, sem perder a contagem.
    line.animate(FADE, { duration: CHAT_SHOW_MS, fill: 'forwards' });
    if (!isOpen || following) toBottom();
  }

  const chat: Chat = {
    get isOpen() { return isOpen; },
    add(message) { push(colored(message)); },
    say(name, text) {
      const span = document.createElement('span');
      span.textContent = `<${name}> ${text}`;
      push([span]);
    },
    open(text = '') {
      isOpen = true;
      controls.hold('chat', chat.close);
      form.hidden = false;
      root.classList.add('chat-open');
      input.value = text;
      history.reset();
      window.visualViewport?.addEventListener('resize', fitKeyboard);
      window.visualViewport?.addEventListener('scroll', fitKeyboard);
      window.addEventListener('wheel', wheel, { passive: false });
      fitKeyboard();
      input.focus();
      toBottom();
    },
    close() {
      if (!isOpen) return;
      isOpen = false;
      form.hidden = true;
      endCycle();
      input.blur();
      root.classList.remove('chat-open');
      window.visualViewport?.removeEventListener('resize', fitKeyboard);
      window.visualViewport?.removeEventListener('scroll', fitKeyboard);
      window.removeEventListener('wheel', wheel);
      root.style.removeProperty('--chat-keyboard');
      root.style.removeProperty('--chat-height');
      toBottom();
      controls.release('chat');
    },
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (input.value.trim()) {
      history.push(input.value);
      send(input.value);
    }
    chat.close();
  });
  root.querySelector('#chatclose')!.addEventListener('click', chat.close);
  input.addEventListener('input', endCycle);
  input.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Tab') {
      e.preventDefault();
      complete(e.shiftKey ? -1 : 1);
      return;
    }
    if (e.key !== 'Shift') endCycle();
    if (e.key === 'Escape') chat.close();
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      input.value = e.key === 'ArrowUp' ? history.older(input.value) : history.newer(input.value);
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault();
      const page = Math.max(1, Math.floor(log.clientHeight / lineHeight()) - 1);
      scroll(e.key === 'PageUp' ? -page : page);
    }
  });
  return chat;
}
