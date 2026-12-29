// Controles prontos no formato do Minecraft Java. Quem chama não conhece CSS, teclado nem escala:
// recebe um elemento acessível, medido em px de GUI, para colocar na tela.

import './widgets.css';

/** Larguras em px de GUI: `full` 200, `wide` 150, `half` 98. A altura é sempre 20. */
export type WidgetSize = 'full' | 'wide' | 'half';

interface Common {
  size?: WidgetSize;
  id?: string;
  disabled?: boolean;
}

function dress<T extends HTMLElement>(el: T, className: string, { size = 'full', id }: Common): T {
  el.className = `${className} g-${size}`;
  if (id) el.id = id;
  return el;
}

export function button({ label, onClick, disabled = false, ...common }: Common & {
  label: string;
  onClick: () => void;
}): HTMLButtonElement {
  const el = dress(document.createElement('button'), 'g-button', common);
  el.type = 'button';
  el.textContent = label;
  el.disabled = disabled;
  el.addEventListener('click', onClick);
  return el;
}

/**
 * Botão que percorre opções: "Rótulo: opção". Clique, Enter e Espaço avançam; com Shift, voltam.
 * `onChange` recebe o novo valor. `value` fora da lista equivale à primeira opção.
 */
export function cycle<T>({ label, options, value, onChange, ...common }: Common & {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}): HTMLButtonElement {
  let index = Math.max(0, options.findIndex(option => option.value === value));
  const text = () => `${label}: ${options[index].label}`;
  const el = button({ ...common, label: text(), onClick: () => {} });
  el.addEventListener('click', event => {
    index = (index + (event.shiftKey ? options.length - 1 : 1)) % options.length;
    el.textContent = text();
    onChange(options[index].value);
  });
  return el;
}

/** Opção de duas posições: "Nuvens: Ligado". */
export function toggle(spec: Common & {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}): HTMLButtonElement {
  return cycle({ ...spec, options: [{ value: true, label: 'Ligado' }, { value: false, label: 'Desligado' }] });
}

/**
 * Controle deslizante com rótulo e valor dentro da barra: "Campo de visão: 70".
 * `onInput` roda a cada passo, já com o valor dentro dos limites. O teclado é o do
 * `<input type=range>`: setas, Page Up/Down, Home e End. `format` muda só o texto do valor.
 */
export function slider({ label, min, max, step = 1, value, format = String, onInput, disabled = false, ...common }: Common & {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  format?: (value: number) => string;
  onInput: (value: number) => void;
}): HTMLElement {
  const el = dress(document.createElement('div'), 'g-slider', common);
  const range = document.createElement('input');
  range.type = 'range';
  range.min = String(min); range.max = String(max); range.step = String(step); range.value = String(value);
  range.disabled = disabled;
  range.setAttribute('aria-label', label);
  const text = document.createElement('span');
  text.setAttribute('aria-hidden', 'true');
  const show = () => {
    const shown = format(Number(range.value));
    text.textContent = `${label}: ${shown}`;
    range.setAttribute('aria-valuetext', shown);
  };
  range.addEventListener('input', () => { show(); onInput(Number(range.value)); });
  show();
  el.append(range, text);
  return el;
}

/** Campo de texto. `label` é o nome acessível e o texto de fundo quando está vazio. */
export function textField({ label, value = '', maxLength, disabled = false, onInput, ...common }: Common & {
  label: string;
  value?: string;
  maxLength?: number;
  onInput?: (value: string) => void;
}): HTMLInputElement {
  const el = dress(document.createElement('input'), 'g-field', common);
  el.value = value;
  el.placeholder = label;
  el.disabled = disabled;
  el.setAttribute('aria-label', label);
  if (maxLength !== undefined) el.maxLength = maxLength;
  if (onInput) el.addEventListener('input', () => onInput(el.value));
  return el;
}

/** Título centralizado de tela. */
export function title(text: string): HTMLHeadingElement {
  const el = document.createElement('h1');
  el.className = 'g-title';
  el.textContent = text;
  return el;
}

/** Linha de controles lado a lado, com o espaço padrão entre eles. */
export function row(...items: Node[]): HTMLElement {
  const el = document.createElement('div');
  el.className = 'g-row';
  el.append(...items);
  return el;
}

/** Texto curto de tela. `tone` muda só a cor. */
export function text(content: string, { tone, id }: { tone?: 'muted' | 'warning' | 'error'; id?: string } = {}): HTMLParagraphElement {
  const el = document.createElement('p');
  el.className = 'g-text' + (tone ? ` g-${tone}` : '');
  el.textContent = content;
  if (id) el.id = id;
  return el;
}

/** Grade de duas colunas de controles `wide`. Um controle `full` ocupa a linha inteira. */
export function grid(...items: Node[]): HTMLElement {
  const el = document.createElement('div');
  el.className = 'g-grid';
  el.append(...items);
  return el;
}

/**
 * Tela inteira: fundo desfocado, título fixo no alto, conteúdo que rola e rodapé fixo.
 * `list` escurece a faixa do conteúdo e a separa por linhas, como nas listas de opções.
 * Só monta o elemento. Exiba-o por `screens`, que cuida do controle da partida, do foco e do Esc.
 */
export function screen({ title: heading, body, footer = [], id, list = false }: {
  title: string;
  body: Node[];
  footer?: Node[];
  id?: string;
  list?: boolean;
}): HTMLElement {
  const el = document.createElement('div');
  el.className = 'g-screen' + (list ? ' g-list' : '');
  if (id) el.id = id;
  const header = document.createElement('header');
  header.append(title(heading));
  const main = document.createElement('main');
  const scroller = document.createElement('div');
  scroller.className = 'g-scroll';
  scroller.append(...body);
  main.append(scroller);
  // A barra de rolagem fica junto da lista, mas a roda vale na faixa inteira.
  main.addEventListener('wheel', e => { if (e.target === main) scroller.scrollTop += e.deltaY; }, { passive: true });
  el.append(header, main);
  if (footer.length) {
    const foot = document.createElement('footer');
    foot.append(...footer);
    el.append(foot);
  }
  return el;
}

/** Tela sem lista: uma coluna centrada que começa a `top` px de GUI abaixo de um quarto da altura. */
export function menu({ id, top, body }: { id?: string; top: number; body: Node[] }): HTMLElement {
  const el = document.createElement('div');
  el.className = 'g-screen g-menu';
  if (id) el.id = id;
  const column = document.createElement('div');
  column.className = 'g-column';
  column.style.setProperty('--top', String(top));
  column.append(...body);
  el.append(column);
  return el;
}
