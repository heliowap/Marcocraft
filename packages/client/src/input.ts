// Entrada: teclado remapeável, mouse com Pointer Lock, binds.

export interface Binds {
  forward: string; back: string; left: string; right: string;
  jump: string; sneak: string; sprint: string;
  inventory: string; drop: string; chat: string; command: string;
  camMode: string; debug: string; hideHud: string; screenshot: string;
  flyToggle: string;
}

export const DEFAULT_BINDS: Binds = {
  forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD',
  jump: 'Space', sneak: 'ShiftLeft', sprint: 'ControlLeft',
  inventory: 'KeyE', drop: 'KeyQ', chat: 'KeyT', command: 'Slash',
  camMode: 'F5', debug: 'F3', hideHud: 'F1', screenshot: 'F2',
  flyToggle: 'Space',
};

export class Input {
  keys = new Set<string>();
  mouseDX = 0; mouseDY = 0;
  leftDown = false; rightDown = false;
  leftClicked = false; rightClicked = false; middleClicked = false;
  wheelDelta = 0;
  pressed = new Set<string>();   // borda de subida neste frame
  binds: Binds;
  locked = false;
  /** chamado quando o pointer lock é perdido (ex.: Esc consumido pelo browser) */
  onUnlock: (() => void) | null = null;
  enabled = true; // false quando UI aberta

  constructor(private canvas: HTMLCanvasElement) {
    const saved = localStorage.getItem('blocaria.binds');
    this.binds = saved ? { ...DEFAULT_BINDS, ...JSON.parse(saved) } : { ...DEFAULT_BINDS };

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (!this.locked && e.target instanceof HTMLElement &&
          e.target.closest('input,select,button,summary') && e.code !== 'Escape') return;
      this.keys.add(e.code);
      this.pressed.add(e.code);
      if (['Space', 'Tab', 'F3', 'F5', 'Slash'].includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => { this.keys.clear(); this.leftDown = this.rightDown = false; });

    canvas.addEventListener('mousedown', (e) => {
      if (!this.locked) return;
      if (e.button === 0) { this.leftDown = true; this.leftClicked = true; }
      if (e.button === 2) { this.rightDown = true; this.rightClicked = true; }
      if (e.button === 1) { this.middleClicked = true; e.preventDefault(); }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.leftDown = false;
      if (e.button === 2) this.rightDown = false;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('mousemove', (e) => {
      if (!this.locked) return;
      this.mouseDX += e.movementX;
      this.mouseDY += e.movementY;
    });
    canvas.addEventListener('wheel', (e) => { this.wheelDelta += Math.sign(e.deltaY); }, { passive: true });
    document.addEventListener('pointerlockchange', () => {
      const was = this.locked;
      this.locked = document.pointerLockElement === canvas;
      if (was && !this.locked) this.onUnlock?.();
    });
  }

  lock(): void {
    if (this.locked) return;
    try {
      const p = this.canvas.requestPointerLock({ unadjustedMovement: true } as never);
      (p as Promise<void>)?.catch?.(() => { try { void (this.canvas.requestPointerLock() as unknown as Promise<void>)?.catch?.(() => {}); } catch { /* ok */ } });
    } catch {
      try { void (this.canvas.requestPointerLock() as unknown as Promise<void>)?.catch?.(() => {}); } catch { /* ok */ }
    }
  }
  unlock(): void { if (this.locked) document.exitPointerLock(); }

  down(action: keyof Binds): boolean { return this.enabled && (this.keys.has(this.binds[action]) || (action === 'jump' && this.hit(action))); }
  hit(action: keyof Binds): boolean { return this.pressed.has(this.binds[action]); }
  codeHit(code: string): boolean { return this.pressed.has(code); }

  /** chama no fim do frame */
  endFrame(): void {
    this.pressed.clear();
    this.mouseDX = 0; this.mouseDY = 0;
    this.leftClicked = this.rightClicked = this.middleClicked = false;
    this.wheelDelta = 0;
  }

  saveBinds(): void { localStorage.setItem('blocaria.binds', JSON.stringify(this.binds)); }
}

export const KEY_FWD = 1, KEY_BACK = 2, KEY_LEFT = 4, KEY_RIGHT = 8, KEY_JUMP = 16, KEY_SNEAK = 32, KEY_SPRINT = 64;
