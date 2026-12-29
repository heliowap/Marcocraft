import type { Input } from './input.js';
import type { SettingsStore } from './settings.js';
import './touch.css';

/** Segurar o dedo parado por este tempo vira toque longo. Sem fonte para o Bedrock; é o do Android. */
const HOLD_MS = 400;
/** Oscilação do dedo, em px CSS, que ainda conta como parado. */
const SLOP = 10;
/** O que a partida informa a cada quadro. */
export interface TouchFrame {
  mounted: boolean;
  flying: boolean;
  /** Progresso de mineração, de 0 a 1. */
  dig: number;
  /** Com arma de longo alcance a mira central aparece. */
  ranged: boolean;
}
/** Indicador de mineração com 24 lados (W:Controls#Touch, Break Block). */
const RING = Array.from({ length: 24 }, (_, i) => {
  const a = i * Math.PI / 12 - Math.PI / 2;
  return `${(50 + 44 * Math.cos(a)).toFixed(2)},${(50 + 44 * Math.sin(a)).toFixed(2)}`;
}).join(' ');

/**
 * Each finger owns one control until release, even when it moves outside the button.
 * `onModeChange` roda quando o jogador alterna entre toque e mouse (`active`).
 */
export function touchControls(canvas: HTMLCanvasElement, input: Input, guide: boolean, openChat: () => void, onModeChange: () => void) {
  const root = document.createElement('div');
  root.id = 'touch-controls';
  root.hidden = true;
  root.innerHTML = `
    <div id="touch-stick" role="group" aria-label="Mover"><span></span></div>
    <div class="touch-tools">
      <button data-code="Escape" aria-label="Pausa">Ⅱ</button>
      <button data-code="KeyT">Chat</button>
      <button data-code="KeyE">Mochila</button>
      ${guide ? '<button data-code="KeyG">Registrar</button>' : ''}
      <button data-code="KeyR">Montar</button>
    </div>
    <div class="touch-actions">
      <button data-code="Mine">Atacar</button>
      <button data-code="Space">Pular</button>
      <button data-code="Use">Usar</button>
      <button data-code="ShiftLeft">Agachar</button>
    </div>
    <svg id="touch-ring" viewBox="0 0 100 100" aria-hidden="true" hidden>
      <polygon points="${RING}"/><polygon class="fill" points="${RING}" pathLength="100"/>
    </svg>`;
  document.body.append(root);
  const stick = root.querySelector<HTMLElement>('#touch-stick')!;
  const knob = stick.querySelector('span')!;
  const button = (code: string) => root.querySelector<HTMLButtonElement>(`[data-code="${code}"]`)!;
  const jump = button('Space'), down = button('ShiftLeft'), ride = button('KeyR');
  const release = new Map<number, (up?: PointerEvent) => void>();
  const coarsePointer = matchMedia('(pointer: coarse)');
  let active = coarsePointer.matches;
  let playable = false;
  const finish = (pointerId: number, up?: PointerEvent) => {
    const stop = release.get(pointerId);
    release.delete(pointerId);
    stop?.(up);
  };
  const reset = () => {
    for (const pointerId of release.keys()) finish(pointerId);
    if (active) input.endFrame();
  };
  window.addEventListener('blur', reset);
  window.addEventListener('resize', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  const enableTouch = () => {
    if (!active) {
      active = true;
      input.unlock();
      root.hidden = !playable;
      applyMode();
      onModeChange();
    }
  };
  coarsePointer.addEventListener('change', e => { if (e.matches) enableTouch(); });
  window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') enableTouch();
    else if (e.pointerType === 'mouse' && e.target === canvas && playable) {
      if (active) {
        reset();
        active = false;
        root.hidden = true;
        applyMode();
        onModeChange();
      }
      input.lock();
    }
  }, true);
  window.addEventListener('pointerup', e => finish(e.pointerId, e));
  window.addEventListener('pointercancel', e => finish(e.pointerId));

  const ring = root.querySelector<SVGElement>('#touch-ring')!;
  const ringFill = ring.querySelector<SVGElement>('.fill')!;
  let settings: SettingsStore | undefined;
  const scheme = () => settings?.values.touchScheme ?? 'toque';
  const applyMode = () => {
    const tapping = active && scheme() === 'toque';
    input.pointAim = tapping;
    document.body.classList.toggle('touch-tap', tapping);
    for (const code of ['Mine', 'Use']) button(code).hidden = tapping;
  };

  type Gesture = { move?: (e: PointerEvent) => void; stop?: (up?: PointerEvent) => void };
  /** Um dedo por controle; `many` aceita vários, como na cena. */
  function track(el: HTMLElement, start: (e: PointerEvent) => Gesture, many = false) {
    const moves = new Map<number, Gesture['move']>();
    el.addEventListener('pointerdown', e => {
      if (!active || !playable || e.pointerType === 'mouse' || (!many && moves.size)) return;
      e.preventDefault();
      const pointerId = e.pointerId;
      el.setPointerCapture(pointerId);
      const gesture = start(e);
      moves.set(pointerId, gesture.move);
      release.set(pointerId, up => {
        moves.delete(pointerId);
        gesture.stop?.(up);
        if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
      });
    });
    el.addEventListener('pointermove', e => moves.get(e.pointerId)?.(e));
    el.addEventListener('lostpointercapture', e => { if (moves.has(e.pointerId)) finish(e.pointerId); });
  }

  /** Ponto da tela nas coordenadas do raio (-1 a 1, y para cima). */
  const aimAt = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect();
    return { x: (x - box.left) / box.width * 2 - 1, y: 1 - (y - box.top) / box.height * 2 };
  };
  /** Dedos parados na cena; o primeiro a completar o tempo passa a ser o dono do toque longo. */
  const still = new Set<{ since: number; x: number; y: number }>();
  let holder: object | undefined;

  track(canvas, e => {
    const finger = { since: e.timeStamp, x: e.clientX, y: e.clientY };
    let { x, y } = finger;
    still.add(finger);
    return {
      move: next => {
        // A pequena oscilação do dedo ao tocar não deve deslocar a câmera.
        if (holder !== finger && still.has(finger) &&
            Math.hypot(next.clientX - finger.x, next.clientY - finger.y) <= SLOP) return;
        still.delete(finger);
        input.mouseDX += (x - next.clientX) * 2.6;
        input.mouseDY += (y - next.clientY) * 2.6;
        x = next.clientX;
        y = next.clientY;
        if (holder === finger) input.aim = aimAt(x, y);
      },
      stop: up => {
        if (holder === finger) {
          holder = undefined;
          input.aimHeld = false;
          input.aim = null;
          ring.setAttribute('hidden', '');
        } else if (still.has(finger) && !holder && up && up.timeStamp - finger.since < HOLD_MS && input.pointAim) {
          input.aim = aimAt(up.clientX, up.clientY);
          input.aimTapped = true;
        }
        still.delete(finger);
      },
    };
  }, true);
  /** Visto a cada quadro, depois dos eventos: um dedo já solto nunca vira toque longo. */
  const startHold = () => {
    if (holder || !input.pointAim) return;
    const now = performance.now();
    for (const finger of still) {
      if (now - finger.since < HOLD_MS) continue;
      holder = finger;
      input.aim = aimAt(finger.x, finger.y);
      input.aimHeld = true;
      ring.style.left = `${finger.x}px`;
      ring.style.top = `${finger.y}px`;
      return;
    }
  };
  track(stick, e => {
    const box = stick.getBoundingClientRect();
    const dirs = [input.binds.forward, input.binds.back, input.binds.left, input.binds.right];
    const move = (p: PointerEvent) => {
      const dx = p.clientX - box.left - box.width / 2;
      const dy = p.clientY - box.top - box.height / 2;
      const len = Math.hypot(dx, dy);
      const scale = Math.min(1, box.width * .31 / (len || 1));
      knob.style.transform = `translate(${dx * scale}px,${dy * scale}px)`;
      const threshold = Math.max(8, len * .38);
      [-dy, dy, -dx, dx].forEach((value, i) => {
        if (value > threshold) input.touchKeys.add(dirs[i]);
        else input.touchKeys.delete(dirs[i]);
      });
    };
    move(e);
    return { move, stop: () => {
      knob.style.transform = '';
      dirs.forEach(code => input.touchKeys.delete(code));
    } };
  });
  for (const el of root.querySelectorAll('button')) {
    const code = el.dataset.code!;
    if (code === 'KeyT' || code === 'KeyE' || code === 'Escape' || code === 'KeyG' || code === 'KeyR') {
      // Ações pontuais usam o clique para abrir e fechar painéis na mesma etapa do gesto.
      el.onclick = () => {
        if (!playable) return;
        if (code === 'KeyT') openChat();
        else input.pressed.add(code);
      };
      continue;
    }
    track(el, () => {
      el.classList.add('held');
      const bind = code === 'Space' ? input.binds.jump : input.binds.sneak;
      if (code === 'Mine') input.leftDown = input.leftClicked = true;
      else if (code === 'Use') input.rightDown = input.rightClicked = true;
      else {
        input.touchKeys.add(bind);
        input.pressed.add(bind);
        input.pressed.add(code);
      }
      return { stop: () => {
        el.classList.remove('held');
        if (code === 'Mine') input.leftDown = false;
        else if (code === 'Use') input.rightDown = false;
        else input.touchKeys.delete(bind);
      } };
    });
  }

  return {
    get active() { return active; },
    /** As preferências nascem depois: dependem de o aparelho ser de toque. */
    useSettings(store: SettingsStore) {
      settings = store;
      store.subscribe(key => { if (key === 'touchScheme') applyMode(); });
      applyMode();
    },
    show(visible: boolean) {
      playable = visible;
      root.hidden = !visible || !active;
      if (!visible) reset();
    },
    update({ mounted, flying, dig, ranged }: TouchFrame) {
      if (root.hidden) return;
      startHold();
      document.body.classList.toggle('touch-ranged', ranged);
      ring.toggleAttribute('hidden', !input.aimHeld || dig <= 0);
      ringFill.style.strokeDasharray = `${dig * 100} 100`;
      const label = (el: HTMLElement, text: string) => {
        if (el.textContent !== text) el.textContent = text;
      };
      label(jump, flying ? 'Subir' : 'Pular');
      label(down, flying ? 'Descer' : 'Agachar');
      label(ride, mounted ? 'Sair' : 'Montar');
    },
  };
}
