import type { Input } from './input.js';
import './touch.css';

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
    </div>`;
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
        onModeChange();
      }
      input.lock();
    }
  }, true);
  window.addEventListener('pointerup', e => finish(e.pointerId, e));
  window.addEventListener('pointercancel', e => finish(e.pointerId));

  type Start = (e: PointerEvent) => { move?: (e: PointerEvent) => void; stop?: (up?: PointerEvent) => void };
  function track(el: HTMLElement, start: Start) {
    let id: number | undefined;
    let move: ((event: PointerEvent) => void) | undefined;
    el.addEventListener('pointerdown', e => {
      if (!active || !playable || e.pointerType === 'mouse' || id !== undefined) return;
      e.preventDefault();
      const pointerId = e.pointerId;
      el.setPointerCapture(pointerId);
      id = pointerId;
      const action = start(e);
      move = action.move;
      release.set(pointerId, up => {
        id = undefined;
        move = undefined;
        action.stop?.(up);
        if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
      });
    });
    el.addEventListener('pointermove', e => { if (e.pointerId === id) move?.(e); });
    el.addEventListener('lostpointercapture', e => { if (e.pointerId === id) finish(e.pointerId); });
  }

  track(canvas, e => {
    let x = e.clientX, y = e.clientY;
    const bounds = canvas.getBoundingClientRect();
    const radius = Math.max(32, Math.min(52, Math.min(bounds.width, bounds.height) * .1));
    let tap = Math.hypot(x - bounds.left - bounds.width / 2, y - bounds.top - bounds.height / 2) <= radius;
    return {
      move: next => {
        // A pequena oscilação do dedo ao tocar não deve deslocar a mira.
        if (tap && Math.hypot(next.clientX - x, next.clientY - y) <= 9) return;
        tap = false;
        input.mouseDX += (x - next.clientX) * 2.6;
        input.mouseDY += (y - next.clientY) * 2.6;
        x = next.clientX;
        y = next.clientY;
      },
      stop: up => {
        if (tap && up && Math.hypot(up.clientX - x, up.clientY - y) <= 9) input.aimTapped = true;
      },
    };
  });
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
    show(visible: boolean) {
      playable = visible;
      root.hidden = !visible || !active;
      if (!visible) reset();
    },
    update(mounted: boolean, flying: boolean) {
      if (root.hidden) return;
      const label = (el: HTMLElement, text: string) => {
        if (el.textContent !== text) el.textContent = text;
      };
      label(jump, flying ? 'Subir' : 'Pular');
      label(down, flying ? 'Descer' : 'Agachar');
      label(ride, mounted ? 'Sair' : 'Montar');
    },
  };
}
