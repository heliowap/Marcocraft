// Interface compacta do duelo: nomes do Tema, PV atuais/máximos em barra e número, turno,
// feedback do último golpe e ações por clique, toque ou teclas 1–4.

import './battle.css';
import { BATTLE, BATTLE_RESULT, type BattleResult } from '@marcocraft/shared';
import { aurora, speciesName } from '../aurora.js';
import type { BattleEndInfo, BattleStateInfo } from '../net.js';

export interface BattleUi {
  readonly visible: boolean;
  /** Abre ou atualiza o painel do duelo. */
  open(state: BattleStateInfo): void;
  update(state: BattleStateInfo): void;
  /** Identidade e turno do duelo mostrado, para o pacote de ação. */
  readonly duel: { duelId: number; turn: number } | null;
  /** Fecha o painel e, se veio um resultado, devolve a mensagem conforme o Tema. */
  close(end?: BattleEndInfo, before?: Pick<BattleStateInfo, 'allyKind' | 'enemyKind'> | null): string | null;
  /** Mostra o resultado passageiro, sem bloquear o jogo. */
  showResult(message: string): void;
  /** Fecha tudo imediatamente (morte, desconexão, nova dimensão). */
  clear(): void;
  readonly pending: boolean;
}

export function battleResultMessage(end: BattleEndInfo, before?: Pick<BattleStateInfo, 'allyKind' | 'enemyKind'> | null): string {
  const allyBefore = before?.allyKind ?? end.allyKind;
  const enemyBefore = before?.enemyKind ?? end.enemyKind;
  const ally = speciesName(end.allyKind, aurora);
  let result: string;
  switch (end.result) {
    case BATTLE_RESULT.WIN:
      result = end.allyEvolved
        ? `Vitória! ${speciesName(allyBefore, aurora)} evoluiu para ${ally}!`
        : `Vitória! ${ally} venceu o duelo.`;
      break;
    case BATTLE_RESULT.LOSS:
      result = end.enemyEvolved
        ? `Derrota... ${speciesName(enemyBefore, aurora)} selvagem evoluiu para ${speciesName(end.enemyKind, aurora)}!`
        : `Derrota... ${ally} perdeu o duelo.`;
      break;
    case BATTLE_RESULT.FLED:
      result = 'Você fugiu do duelo.';
      break;
    default:
      result = end.message || 'Duelo interrompido.';
  }
  const damage = Number.isFinite(end.damage) ? end.damage : 0;
  const hp = `Dano final ${damage}. PV do aliado ${end.allyHp ?? 0}/${end.allyMax ?? 0}. PV do selvagem ${end.enemyHp ?? 0}/${end.enemyMax ?? 0}.`;
  return `${result} ${hp}`;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

export function createBattleUi({ root, onAction }: {
  root: HTMLElement;
  onAction(action: number, duelId: number, turn: number): void;
}): BattleUi {
  const wrap = el('div', 'battle-wrap');
  wrap.hidden = true;
  const panel = el('section', 'battle-panel');
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Duelo');
  panel.tabIndex = -1;

  const turn = el('div', 'battle-turn');
  const makeSide = (side: 'ally' | 'enemy', caption: string) => {
    const row = el('div', `battle-side ${side}`);
    const label = el('span', 'battle-caption');
    label.textContent = caption;
    const name = el('strong', 'battle-name');
    const bar = el('div', 'battle-bar');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    const fill = el('i');
    bar.append(fill);
    const pv = el('span', 'battle-pv');
    row.append(label, name, bar, pv);
    return { row, name, bar, pv };
  };
  const ally = makeSide('ally', 'Aliado');
  const enemy = makeSide('enemy', 'Selvagem');
  const hp = el('div', 'battle-sides');
  hp.append(ally.row, enemy.row);
  const feedback = el('div', 'battle-feedback');
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  const actions = el('div', 'battle-actions');
  const buttons: HTMLButtonElement[] = [];
  const addButton = (action: number, key: string, text: string) => {
    const b = el('button', 'battle-btn');
    b.type = 'button';
    b.dataset.action = String(action);
    b.setAttribute('aria-keyshortcuts', key);
    b.textContent = text;
    b.addEventListener('click', () => choose(action));
    buttons.push(b);
    actions.append(b);
    return b;
  };
  addButton(BATTLE.ATTACK, '1', 'Atacar [1]');
  addButton(BATTLE.DEFEND, '2', 'Defender [2]');
  const specialBtn = addButton(BATTLE.SPECIAL, '3', 'Especial [3]');
  addButton(BATTLE.FLEE, '4', 'Fugir [4]');

  panel.append(turn, hp, feedback, actions);
  wrap.append(panel);
  const result = el('div', 'battle-result');
  result.hidden = true;
  result.setAttribute('role', 'status');
  result.setAttribute('aria-live', 'polite');
  result.setAttribute('aria-atomic', 'true');
  root.append(wrap, result);

  let shown = false;
  let waiting = false;
  let resultTimer = 0;
  let last: BattleStateInfo | null = null;

  function choose(action: number): void {
    if (!shown || waiting || !last) return;
    if (action === BATTLE.SPECIAL && last.specialLeft <= 0) return;
    waiting = true;
    renderButtons();
    onAction(action, last.duelId, last.turn);
  }

  function renderButtons(): void {
    for (const b of buttons) b.disabled = waiting;
    if (last) {
      specialBtn.textContent = `Especial [3] · ${last.specialLeft}`;
      specialBtn.disabled = waiting || last.specialLeft <= 0;
    }
  }

  function paintSide(side: ReturnType<typeof makeSide>, kind: number, value: number, max: number): void {
    const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
    const percent = Math.round(ratio * 100);
    side.name.textContent = speciesName(kind, aurora);
    side.pv.textContent = `${Math.max(0, value)}/${max}`;
    side.bar.style.setProperty('--pct', `${percent}%`);
    side.bar.setAttribute('aria-valuenow', String(Math.max(0, value)));
    side.bar.setAttribute('aria-valuemax', String(max));
    side.bar.setAttribute('aria-label', `PV de ${side.name.textContent}`);
  }

  function paint(state: BattleStateInfo): void {
    last = state;
    turn.textContent = `Duelo · Turno ${state.turn}`;
    paintSide(ally, state.allyKind, state.allyHp, state.allyMax);
    paintSide(enemy, state.enemyKind, state.enemyHp, state.enemyMax);
    feedback.textContent = state.message || '';
    renderButtons();
  }

  function hideResult(): void {
    window.clearTimeout(resultTimer);
    result.hidden = true;
    result.textContent = '';
  }

  function showResult(message: string): void {
    hideResult();
    result.textContent = message;
    result.hidden = false;
    resultTimer = window.setTimeout(() => { result.hidden = true; }, 7000);
  }

  function restoreFocus(): void {
    const active = document.activeElement;
    if (document.hidden || (active && panel.contains(active))) return;
    panel.focus({ preventScroll: true });
  }

  window.addEventListener('keydown', (e) => {
    if (!shown || e.repeat) {
      if (shown && e.repeat && /^(Digit|Numpad)[1-4]$/.test(e.code)) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
      }
      return;
    }
    const keys: Record<string, number> = {
      Digit1: BATTLE.ATTACK, Numpad1: BATTLE.ATTACK,
      Digit2: BATTLE.DEFEND, Numpad2: BATTLE.DEFEND,
      Digit3: BATTLE.SPECIAL, Numpad3: BATTLE.SPECIAL,
      Digit4: BATTLE.FLEE, Numpad4: BATTLE.FLEE,
    };
    const action = keys[e.code];
    if (action === undefined) return;
    // Não deixa a tecla chegar à mineração, ao tiro, à troca de slot ou à soltura.
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation?.();
    choose(action);
  }, true);

  return {
    get visible() { return shown; },
    get pending() { return waiting; },
    get duel() { return last ? { duelId: last.duelId, turn: last.turn } : null; },
    open(state) {
      hideResult();
      shown = true;
      wrap.hidden = false;
      waiting = false;
      paint(state);
      panel.focus({ preventScroll: true });
    },
    update(state) {
      shown = true;
      wrap.hidden = false;
      waiting = false;
      paint(state);
      // Depois do turno o foco não some se o botão ficou temporariamente desabilitado.
      restoreFocus();
    },
    close(end, before = null) {
      const message = end ? battleResultMessage(end, before ?? last) : null;
      shown = false;
      waiting = false;
      wrap.hidden = true;
      if (message) showResult(message);
      return message;
    },
    showResult,
    clear() {
      shown = false;
      waiting = false;
      wrap.hidden = true;
      hideResult();
    },
  };
}

export type { BattleResult };
