// Chat: registro de mensagens e campo de escrita.

import './chat.css';
import type { PlayControls } from '../play-controls.js';

const COLORS: Record<string, string> = {
  white: '#fff', yellow: '#ff5', red: '#f55', green: '#5f5', aqua: '#5ff', gray: '#aaa', gold: '#fa5', blue: '#59f',
};
const MAX_MESSAGES = 12;
const FADE_MS = 12_000;

export interface Chat {
  readonly isOpen: boolean;
  /** Aceita marcas de cor (`<red>…</red>`). Qualquer outra marcação aparece como texto. */
  add(message: string): void;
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

export function createChat(root: HTMLElement, controls: PlayControls, send: (text: string) => void): Chat {
  root.insertAdjacentHTML('beforeend', `
    <div id="chatlog"></div>
    <form id="chatcompose" hidden>
      <input id="chatinput" aria-label="Mensagem" maxlength="256" enterkeyhint="send" />
      <button class="px" type="submit">Enviar</button>
      <button class="px" type="button" id="chatclose" aria-label="Fechar chat">×</button>
    </form>`);
  const log = root.querySelector<HTMLElement>('#chatlog')!;
  const form = root.querySelector<HTMLFormElement>('#chatcompose')!;
  const input = root.querySelector<HTMLInputElement>('#chatinput')!;
  let isOpen = false;

  /** Mantém o campo acima do teclado virtual. */
  const fitKeyboard = () => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    root.style.setProperty('--chat-keyboard', `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
    root.style.setProperty('--chat-height', `${viewport.height}px`);
  };

  const chat: Chat = {
    get isOpen() { return isOpen; },
    add(message) {
      const line = document.createElement('div');
      line.append(...colored(message));
      log.append(line);
      while (log.children.length > MAX_MESSAGES) log.firstChild!.remove();
      setTimeout(() => { if (!isOpen && line.parentElement) line.style.opacity = '0'; }, FADE_MS);
    },
    open(text = '') {
      isOpen = true;
      controls.hold('chat', chat.close);
      form.hidden = false;
      root.classList.add('chat-open');
      input.value = text;
      window.visualViewport?.addEventListener('resize', fitKeyboard);
      window.visualViewport?.addEventListener('scroll', fitKeyboard);
      fitKeyboard();
      input.focus();
      for (const line of log.children) (line as HTMLElement).style.opacity = '1';
    },
    close() {
      if (!isOpen) return;
      isOpen = false;
      form.hidden = true;
      input.blur();
      root.classList.remove('chat-open');
      window.visualViewport?.removeEventListener('resize', fitKeyboard);
      window.visualViewport?.removeEventListener('scroll', fitKeyboard);
      root.style.removeProperty('--chat-keyboard');
      root.style.removeProperty('--chat-height');
      controls.release('chat');
    },
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (input.value.trim()) send(input.value);
    chat.close();
  });
  root.querySelector('#chatclose')!.addEventListener('click', chat.close);
  input.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') chat.close();
  });
  return chat;
}
