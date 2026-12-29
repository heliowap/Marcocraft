import type { Input } from './input.js';
import './touch.css';

/** Each finger owns one control until release, even when it moves outside the button. */
export function touchControls(canvas: HTMLCanvasElement, input: Input, guide: boolean, openChat: () => void) {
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
  const release = new Map<number, () => void>();
  let active = matchMedia('(pointer: coarse)').matches;
  let playable = false;
  const reset = () => {
    for (const stop of release.values()) stop();
    release.clear();
    input.endFrame();
  };
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' && !input.locked) {
      active = true;
      root.hidden = !playable;
    }
  }, true);

  type Start = (e: PointerEvent) => { move?: (e: PointerEvent) => void; stop?: () => void };
  function track(el: HTMLElement, start: Start) {
    let id: number | undefined;
    let move: ((event: PointerEvent) => void) | undefined;
    el.addEventListener('pointerdown', e => {
      if (!active || !playable || e.pointerType === 'mouse' || id !== undefined) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      id = e.pointerId;
      const action = start(e);
      move = action.move;
      release.set(id, () => {
        id = undefined;
        move = undefined;
        action.stop?.();
      });
    });
    el.addEventListener('pointermove', e => { if (e.pointerId === id) move?.(e); });
    const end = (e: PointerEvent) => {
      if (id !== e.pointerId) return;
      release.get(e.pointerId)?.();
      release.delete(e.pointerId);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  }

  track(canvas, e => {
    let x = e.clientX, y = e.clientY;
    return { move: next => {
      // Horizontal drag to the right turns toward +X. Vertical drag up looks up.
      input.mouseDX += (x - next.clientX) * 2.6;
      input.mouseDY += (y - next.clientY) * 2.6;
      x = next.clientX;
      y = next.clientY;
    } };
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
        if (value > threshold) input.keys.add(dirs[i]);
        else input.keys.delete(dirs[i]);
      });
    };
    move(e);
    return { move, stop: () => {
      knob.style.transform = '';
      dirs.forEach(code => input.keys.delete(code));
    } };
  });
  for (const el of root.querySelectorAll('button')) {
    const code = el.dataset.code!;
    // Abrir um painel no pointerdown permite que o clique sintetizado no fim
    // do toque atinja o fundo do painel e o feche imediatamente.
    if (code === 'KeyT') { el.onclick = openChat; continue; }
    if (code === 'KeyE' || code === 'Escape') {
      el.onclick = () => { if (playable) input.pressed.add(code); };
      continue;
    }
    track(el, () => {
      el.classList.add('held');
      if (code === 'Mine') input.leftDown = input.leftClicked = true;
      else if (code === 'Use') input.rightDown = input.rightClicked = true;
      else {
        input.keys.add(code);
        input.pressed.add(code);
      }
      return { stop: () => {
        el.classList.remove('held');
        if (code === 'Mine') input.leftDown = false;
        else if (code === 'Use') input.rightDown = false;
        else input.keys.delete(code);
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
