// Atribuição de teclas: ações remapeáveis, nomes para a interface, conflitos e gravação.
// Uma tecla é um `KeyboardEvent.code` ou um botão do mouse (`mouseCode`); texto vazio significa "sem tecla".

import type { SafeStorage } from './storage.js';

const HOTBAR = ['hotbar1', 'hotbar2', 'hotbar3', 'hotbar4', 'hotbar5', 'hotbar6', 'hotbar7', 'hotbar8', 'hotbar9'] as const;

/** Código do botão do mouse, com o número de `MouseEvent.button`: 0 esquerdo, 1 meio, 2 direito, 3 em diante laterais. */
export const mouseCode = (button: number) => `Mouse${button}`;

export const DEFAULT_BINDS = {
  attack: mouseCode(0), use: mouseCode(2), pickBlock: mouseCode(1),
  forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD',
  jump: 'Space', sneak: 'ShiftLeft', sprint: 'ControlLeft',
  inventory: 'KeyE', drop: 'KeyQ', swapHands: 'KeyF', chat: 'KeyT', command: 'Slash', playerList: 'Tab',
  camMode: 'F5', debug: 'F3', hideHud: 'F1', screenshot: 'F2',
  map: 'KeyM', mount: 'KeyR', register: 'KeyG',
  hotbar1: 'Digit1', hotbar2: 'Digit2', hotbar3: 'Digit3', hotbar4: 'Digit4', hotbar5: 'Digit5',
  hotbar6: 'Digit6', hotbar7: 'Digit7', hotbar8: 'Digit8', hotbar9: 'Digit9',
};

export type BindAction = keyof typeof DEFAULT_BINDS;
export type Binds = Record<BindAction, string>;

/** Ações da Barra rápida, na ordem dos slots. */
export const HOTBAR_BINDS: readonly BindAction[] = HOTBAR;

/** Categorias e ordem da tela «Atribuição de teclas». Toda ação aparece uma vez. */
export const BIND_GROUPS: readonly { title: string; actions: readonly (readonly [BindAction, string])[] }[] = [
  { title: 'Movimento', actions: [
    ['jump', 'Pular'], ['sneak', 'Agachar'], ['sprint', 'Correr'], ['left', 'Andar para a esquerda'],
    ['right', 'Andar para a direita'], ['back', 'Andar para trás'], ['forward', 'Andar para a frente'],
  ] },
  { title: 'Jogabilidade', actions: [
    ['attack', 'Atacar/destruir'], ['pickBlock', 'Escolher bloco'], ['use', 'Usar item/colocar bloco'],
  ] },
  { title: 'Inventário', actions: [
    ['inventory', 'Abrir/fechar inventário'], ['drop', 'Largar item selecionado'], ['swapHands', 'Trocar item de mão'],
    ...HOTBAR.map((action, i) => [action, `Barra rápida ${i + 1}`] as const),
  ] },
  { title: 'Multijogador', actions: [
    ['chat', 'Abrir chat'], ['command', 'Abrir comando'], ['playerList', 'Listar jogadores'],
  ] },
  { title: 'Criaturas', actions: [['mount', 'Montar/desmontar'], ['register', 'Registrar na Pokédex']] },
  { title: 'Diversos', actions: [
    ['camMode', 'Alternar perspectiva'], ['screenshot', 'Capturar tela'], ['map', 'Abrir mapa'],
    ['hideHud', 'Ocultar interface'], ['debug', 'Tela de depuração'],
  ] },
];

const STORAGE_KEY = 'marcocraft.binds';
const actions = Object.keys(DEFAULT_BINDS) as BindAction[];

/** Tecla gravada de outro tipo, ação desconhecida ou JSON inválido caem no padrão. */
export function loadBinds(storage: Pick<SafeStorage, 'getItem'>): Binds {
  let saved: Partial<Record<string, unknown>> | null = null;
  try { saved = JSON.parse(storage.getItem(STORAGE_KEY) ?? 'null'); } catch { /* Usa os padrões. */ }
  const binds: Binds = { ...DEFAULT_BINDS };
  for (const action of actions) {
    const code = saved?.[action];
    if (typeof code === 'string' && code !== 'Escape') binds[action] = code;
  }
  return binds;
}

export function saveBinds(storage: Pick<SafeStorage, 'setItem'>, binds: Binds): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(binds));
}

/** Outras ações com a mesma tecla. Ação sem tecla nunca conflita. */
export function bindConflicts(binds: Binds, action: BindAction): BindAction[] {
  return binds[action] ? actions.filter(other => other !== action && binds[other] === binds[action]) : [];
}

const NAMES: Record<string, string> = {
  '': 'Sem tecla', Mouse0: 'Botão esquerdo', Mouse1: 'Botão do meio', Mouse2: 'Botão direito', Space: 'Espaço', Tab: 'Tab', Enter: 'Enter', Backspace: 'Backspace', CapsLock: 'Caps Lock',
  ShiftLeft: 'Shift esquerdo', ShiftRight: 'Shift direito', ControlLeft: 'Ctrl esquerdo', ControlRight: 'Ctrl direito',
  AltLeft: 'Alt esquerdo', AltRight: 'Alt direito', MetaLeft: 'Meta esquerdo', MetaRight: 'Meta direito',
  ArrowUp: 'Seta para cima', ArrowDown: 'Seta para baixo', ArrowLeft: 'Seta esquerda', ArrowRight: 'Seta direita',
  Insert: 'Insert', Delete: 'Delete', Home: 'Home', End: 'End', PageUp: 'Page Up', PageDown: 'Page Down',
  Slash: '/', Backslash: '\\', Comma: ',', Period: '.', Semicolon: ';', Quote: '\'', Backquote: '`',
  Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', IntlBackslash: '\\', IntlRo: '/',
  NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /',
  NumpadDecimal: 'Num ,', NumpadEnter: 'Num Enter',
};

/** Nome da tecla. `layout` (getLayoutMap do navegador) troca pela letra impressa no teclado do jogador. */
export function keyName(code: string, layout?: { get(code: string): string | undefined }): string {
  const printed = layout?.get(code);
  if (printed?.trim()) return printed.toUpperCase();
  // O navegador conta os botões a partir de 0; o Java mostra os laterais a partir de «Botão 4».
  if (!NAMES[code] && code.startsWith('Mouse')) return `Botão ${Number(code.slice(5)) + 1}`;
  return NAMES[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
}
