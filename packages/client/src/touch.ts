import { TICK_MS } from '@blocaria/shared';
import type { Input } from './input.js';
import type { SettingsStore } from './settings.js';
import { creatureAction } from './touch-context.js';
import { installSprites, type SpriteName } from './ui/sprites.js';
import './touch.css';

/** Segurar o dedo parado por este tempo vira toque longo. Sem fonte para o Bedrock; é o do Android. */
const HOLD_MS = 400;
/** Intervalo do toque duplo, em ms: os mesmos 7 ticks do toque duplo em W no teclado. */
const DOUBLE_MS = 7 * TICK_MS;
/** Oscilação do dedo, em px CSS, que ainda conta como parado. */
const SLOP = 10;
/** Indicador de mineração com 24 lados (W:Controls#Touch, Break Block). */
const RING = Array.from({ length: 24 }, (_, i) => {
  const a = i * Math.PI / 12 - Math.PI / 2;
  return `${(50 + 44 * Math.cos(a)).toFixed(2)},${(50 + 44 * Math.sin(a)).toFixed(2)}`;
}).join(' ');

/** O que a partida informa a cada quadro. */
export interface TouchFrame {
  mounted: boolean;
  flying: boolean;
  swimming: boolean;
  /** Há montaria ao alcance. */
  mountNear: boolean;
  /** Id do item na mão principal, 0 sem item. */
  held: number;
  /** Espécie da criatura na mira central, ou null. */
  target: number | null;
  /** Progresso de mineração, de 0 a 1. */
  dig: number;
  /** Com arma de longo alcance a mira central aparece. */
  ranged: boolean;
}

/**
 * Controles de toque. Cada dedo pertence a um controle até soltar, mesmo que saia do botão.
 * Escreve em `input`: teclas em `touchKeys`, ações em `pressed` (`TouchJump`, `ToggleFlight` e `Interact` são só do toque)
 * e o ponto da cena em `aim`/`aimTapped`/`aimHeld`.
 * `onModeChange` roda quando o jogador alterna entre toque e mouse (`active`).
 */
export function touchControls(canvas: HTMLCanvasElement, input: Input, guide: boolean, openChat: () => void, onModeChange: () => void) {
  installSprites();
  const icon = (code: string, label: string, name: SpriteName, attrs = '') =>
    `<button type="button" class="touch-icon" data-code="${code}" aria-label="${label}" style="background-image:var(--spr-${name})" ${attrs}></button>`;
  const root = document.createElement('div');
  root.id = 'touch-controls';
  root.hidden = true;
  root.innerHTML = `
    <div id="touch-stick" role="group" aria-label="Mover"><span></span></div>
    <div class="touch-top">
      ${icon('F5', 'Perspectiva', 'perspectiva', 'hidden')}
      ${icon('Escape', 'Pausa', 'pausa')}
      ${icon('KeyT', 'Chat', 'chat')}
      ${guide ? icon('KeyG', 'Registrar', 'registrar') : ''}
    </div>
    ${icon('KeyE', 'Inventário', 'inventario')}
    <div class="touch-context">
      <button type="button" data-code="Context" hidden></button>
      <button type="button" data-code="KeyR" hidden>Montar</button>
    </div>
    ${icon('Space', 'Pular', 'pular')}
    ${icon('ShiftLeft', 'Agachar', 'agachar', 'aria-pressed="false"')}
    ${icon('Sprint', 'Correr', 'correr', 'aria-pressed="false" hidden')}
    ${icon('Mine', 'Atacar', 'atacar', 'hidden')}
    ${icon('Use', 'Usar', 'usar', 'hidden')}
    <svg id="touch-ring" viewBox="0 0 100 100" aria-hidden="true" hidden>
      <polygon points="${RING}"/><polygon class="fill" points="${RING}" pathLength="100"/>
    </svg>`;
  document.body.append(root);
  const stick = root.querySelector<HTMLElement>('#touch-stick')!;
  const knob = stick.querySelector('span')!;
  const ring = root.querySelector<SVGElement>('#touch-ring')!;
  const ringFill = ring.querySelector<SVGElement>('.fill')!;
  const button = (code: string) => root.querySelector<HTMLButtonElement>(`[data-code="${code}"]`)!;
  const jump = button('Space'), down = button('ShiftLeft'), sprint = button('Sprint');
  const release = new Map<number, (up?: PointerEvent) => void>();
  const coarsePointer = matchMedia('(pointer: coarse)');
  let active = coarsePointer.matches;
  let playable = false;
  let settings: SettingsStore | undefined;
  let frame: Pick<TouchFrame, 'mounted' | 'flying'> = { mounted: false, flying: false };
  /** Agachar travado por toque duplo. */
  let sneakLocked = false;
  /** Corrida ligada pelo botão, até o joystick ser solto. */
  let sprintLocked = false;
  let pushed = false;

  const setSneakLock = (locked: boolean) => {
    sneakLocked = locked;
    down.setAttribute('aria-pressed', String(locked));
    if (locked) input.touchKeys.add(input.binds.sneak);
    else input.touchKeys.delete(input.binds.sneak);
  };
  const applySprint = () => {
    sprint.setAttribute('aria-pressed', String(sprintLocked));
    if (sprintLocked || pushed) input.touchKeys.add(input.binds.sprint);
    else input.touchKeys.delete(input.binds.sprint);
  };
  const applySettings = () => {
    const values = settings?.values;
    const tapping = active && (values?.touchScheme ?? 'toque') === 'toque';
    input.pointAim = tapping;
    document.body.classList.toggle('touch-active', active);
    document.body.classList.toggle('touch-tap', tapping);
    for (const code of ['Mine', 'Use']) button(code).hidden = tapping;
    button('F5').hidden = !values?.perspectiveButton;
    sprint.hidden = values?.joystickSprint ?? true;
    document.body.style.setProperty('--touch-size', String(values?.touchSize ?? 1));
    document.body.style.setProperty('--touch-opacity', String(values?.touchOpacity ?? 1));
  };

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
  const setActive = (next: boolean) => {
    reset();
    if (!next) setSneakLock(false);
    active = next;
    root.hidden = !next || !playable;
    applySettings();
    onModeChange();
  };
  const enableTouch = () => {
    if (active) return;
    input.unlock();
    setActive(true);
  };
  coarsePointer.addEventListener('change', e => { if (e.matches) enableTouch(); });
  window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') enableTouch();
    else if (e.pointerType === 'mouse' && e.target === canvas && playable) {
      if (active) setActive(false);
      input.lock();
    }
  }, true);
  window.addEventListener('pointerup', e => {
    finish(e.pointerId, e);
    // Só o primeiro dedo gera «click»: com o joystick seguro, a barra rápida precisa disto.
    if (e.isPrimary || e.pointerType === 'mouse' || !playable || !(e.target instanceof Element)) return;
    const slot = e.target.closest<HTMLElement>('#hotbar .slot');
    if (slot) input.pressed.add(`Digit${Number(slot.dataset.index) + 1}`);
  });
  window.addEventListener('pointercancel', e => finish(e.pointerId));
  // Pressão longa em imagem ou botão abriria o menu do navegador; no iOS, a pinça daria zoom.
  document.addEventListener('contextmenu', e => { if (active) e.preventDefault(); });
  document.addEventListener('gesturestart', e => { if (active) e.preventDefault(); });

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
      // Correr: empurrar para a frente até a borda da base; continua enquanto seguir para a frente.
      const ahead = -dy > threshold;
      pushed = (settings?.values.joystickSprint ?? true) && ahead &&
        (pushed || (-dy >= box.width * .45 && Math.abs(dx) <= -dy * .5));
      applySprint();
    };
    move(e);
    return { move, stop: () => {
      knob.style.transform = '';
      dirs.forEach(code => input.touchKeys.delete(code));
      pushed = sprintLocked = false;
      applySprint();
    } };
  });

  /** Botão que vale enquanto o dedo o segura. */
  const holdButton = (el: HTMLButtonElement, press: (e: PointerEvent) => () => void) => track(el, e => {
    el.classList.add('held');
    const stop = press(e);
    return { stop: () => { el.classList.remove('held'); stop(); } };
  });
  holdButton(button('Mine'), () => {
    input.leftDown = input.leftClicked = true;
    return () => { input.leftDown = false; };
  });
  holdButton(button('Use'), () => {
    input.rightDown = input.rightClicked = true;
    return () => { input.rightDown = false; };
  });
  /** Verdadeiro no segundo toque de um toque duplo, pelo horário dos eventos e não pelos quadros. */
  const doubleTap = () => {
    let last = -Infinity;
    return (e: PointerEvent) => {
      const double = e.timeStamp - last <= DOUBLE_MS;
      last = double ? -Infinity : e.timeStamp;
      return double;
    };
  };
  const jumpTap = doubleTap(), sneakTap = doubleTap();
  holdButton(jump, e => {
    input.touchKeys.add(input.binds.jump);
    // Não usa a tecla do teclado: o toque duplo dela contaria o mesmo gesto outra vez.
    input.pressed.add('TouchJump');
    // O servidor só alterna o voo em Criativo.
    if (jumpTap(e) && !frame.mounted) input.pressed.add('ToggleFlight');
    return () => { input.touchKeys.delete(input.binds.jump); };
  });
  holdButton(down, e => {
    const double = sneakTap(e);
    input.touchKeys.add(input.binds.sneak);
    // No ar o toque duplo encerra o voo; no chão, alterna o agachar. Montado, só segura.
    if (double && frame.flying && !frame.mounted) input.pressed.add('ToggleFlight');
    else if (double && !frame.flying && !frame.mounted) setSneakLock(!sneakLocked);
    return () => { if (!sneakLocked) input.touchKeys.delete(input.binds.sneak); };
  });
  holdButton(sprint, () => {
    sprintLocked = !sprintLocked;
    applySprint();
    return () => {};
  });

  // Ações pontuais. «click» cobre o primeiro dedo e o teclado; os outros dedos não o geram.
  for (const code of ['F5', 'Escape', 'KeyT', 'KeyG', 'KeyE', 'KeyR', 'Context']) {
    const el = root.querySelector<HTMLButtonElement>(`[data-code="${code}"]`);
    if (!el) continue;
    const run = () => {
      if (!playable) return;
      if (code === 'KeyT') openChat();
      else input.pressed.add(code === 'Context' ? 'Interact' : code);
    };
    el.addEventListener('click', run);
    el.addEventListener('pointerup', e => {
      const box = el.getBoundingClientRect();
      if (!e.isPrimary && e.clientX >= box.left && e.clientX <= box.right &&
          e.clientY >= box.top && e.clientY <= box.bottom) run();
    });
  }

  /** Troca ícone e nome do botão só quando mudam. */
  const relabel = (el: HTMLButtonElement, label: string, name: SpriteName) => {
    if (el.getAttribute('aria-label') === label && el.dataset.icon === name) return;
    el.setAttribute('aria-label', label);
    el.dataset.icon = name;
    el.style.backgroundImage = `var(--spr-${name})`;
  };
  const text = (el: HTMLButtonElement, value: string | null) => {
    el.hidden = value === null;
    if (value !== null && el.textContent !== value) el.textContent = value;
  };

  return {
    get active() { return active; },
    /** As preferências nascem depois: dependem de o aparelho ser de toque. */
    useSettings(store: SettingsStore) {
      settings = store;
      store.subscribe(applySettings);
      applySettings();
    },
    show(visible: boolean) {
      playable = visible;
      root.hidden = !visible || !active;
      if (!visible) reset();
    },
    update(next: TouchFrame) {
      frame = next;
      if (root.hidden) return;
      startHold();
      const { mounted, flying, swimming, dig } = next;
      if (sneakLocked && (flying || mounted)) setSneakLock(false);
      const air = flying || mounted;
      relabel(jump, air || swimming ? 'Subir' : 'Pular', air ? 'voar-subir' : swimming ? 'seta-frente' : 'pular');
      relabel(down, air || swimming ? 'Descer' : 'Agachar',
        air ? 'voar-descer' : swimming ? 'seta-tras' : sneakLocked ? 'agachar-ativo' : 'agachar');
      text(button('KeyR'), mounted ? 'Sair' : next.mountNear ? 'Montar' : null);
      text(button('Context'), mounted ? null : creatureAction(next.target, next.held));
      document.body.classList.toggle('touch-ranged', next.ranged);
      ring.toggleAttribute('hidden', !input.aimHeld || dig <= 0);
      ringFill.style.strokeDasharray = `${dig * 100} 100`;
    },
  };
}
