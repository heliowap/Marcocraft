// Entrada: teclado remapeável, mouse com Pointer Lock, binds.
import { PLAYER_KEYS, TICK_MS } from '@blocaria/shared';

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
  touchKeys = new Set<string>();
  private freeMouse = false;
  private lastForward = -Infinity;
  private doubleForward = false;
  mouseDX = 0; mouseDY = 0;
  leftDown = false; rightDown = false;
  /** Toque: ponto da tela (-1 a 1, y para cima) de onde sai o raio; nulo usa a mira central. */
  aim: { x: number; y: number } | null = null;
  /** Toque curto em `aim` neste quadro. */
  aimTapped = false;
  /** Dedo parado e segurado em `aim`. */
  aimHeld = false;
  /** Toque no esquema "tocar para interagir": sem dedo na cena não há alvo marcado. */
  pointAim = false;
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
      if (e.repeat) {
        // Segurar a tecla de soltar repete no ritmo do teclado (S-87).
        if (this.enabled && e.code === this.binds.drop && this.keys.has(e.code)) this.pressed.add(e.code);
        return;
      }
      if (e.code !== 'Escape' && e.target instanceof HTMLElement &&
          !e.target.closest('#touch-controls') && e.target.closest('input,select,textarea,button,summary')) return;
      if (this.enabled && e.code === this.binds.forward) {
        this.doubleForward = e.timeStamp - this.lastForward <= 7 * TICK_MS;
        this.lastForward = e.timeStamp;
      }
      this.keys.add(e.code);
      this.pressed.add(e.code);
      if (['Space', 'Tab', 'F1', 'F3', 'F5', 'Slash'].includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === this.binds.forward) this.doubleForward = false;
      this.keys.delete(e.code);
    });
    const letGo = () => {
      this.keys.clear();
      this.lastForward = -Infinity;
      this.doubleForward = false;
      this.leftDown = this.rightDown = false;
      this.endFrame();
    };
    window.addEventListener('blur', letGo);
    document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });

    canvas.addEventListener('mousedown', (e) => {
      if (!this.enabled || (!this.locked && !this.freeMouse)) return;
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
      if (!this.enabled || (!this.locked && !(this.freeMouse && e.target === canvas))) return;
      this.mouseDX -= e.movementX;
      this.mouseDY -= e.movementY;
    });
    canvas.addEventListener('wheel', (e) => { this.wheelDelta += Math.sign(e.deltaY); }, { passive: true });
    document.addEventListener('pointerlockerror', () => {
      if (this.wantsLock && !this.locked) this.freeMouse = true;
    });
    document.addEventListener('pointerlockchange', () => {
      const was = this.locked;
      this.locked = document.pointerLockElement === canvas;
      if (this.locked && !this.wantsLock) {
        document.exitPointerLock();
        return;
      }
      if (this.locked) this.freeMouse = false;
      if (was && !this.locked) this.onUnlock?.();
    });
  }

  private wantsLock = false;
  lock(): void {
    if (this.locked || !this.enabled) return;
    this.wantsLock = true;
    const fallback = () => {
      if (this.wantsLock && this.enabled && !this.locked) this.freeMouse = true;
    };
    try {
      // A API antiga retorna void. WebViews sem Pointer Lock usam o mouse sobre a cena.
      const request = this.canvas.requestPointerLock();
      request?.catch(fallback);
    } catch { fallback(); }
  }
  unlock(): void {
    this.wantsLock = false;
    this.freeMouse = false;
    if (this.locked) document.exitPointerLock();
  }

  down(action: keyof Binds): boolean {
    return this.enabled && (this.keys.has(this.binds[action]) || this.touchKeys.has(this.binds[action]) ||
      (action === 'jump' && (this.hit(action) || this.pressed.has('TouchJump'))) ||
      (action === 'sprint' && this.doubleForward && this.keys.has(this.binds.forward)));
  }
  /** Encerra a corrida por duplo toque; é preciso outro duplo toque para voltar. A tecla de correr não é afetada. */
  endSprint(): void { this.doubleForward = false; }
  hit(action: keyof Binds): boolean { return this.pressed.has(this.binds[action]); }
  codeHit(code: string): boolean { return this.pressed.has(code); }

  /** chama no fim do frame */
  endFrame(): void {
    this.pressed.clear();
    if (this.aimTapped && !this.aimHeld) this.aim = null;
    this.aimTapped = false;
    this.mouseDX = 0; this.mouseDY = 0;
    this.leftClicked = this.rightClicked = this.middleClicked = false;
    this.wheelDelta = 0;
  }

  saveBinds(): void { localStorage.setItem('blocaria.binds', JSON.stringify(this.binds)); }
}

export const { FWD: KEY_FWD, BACK: KEY_BACK, LEFT: KEY_LEFT, RIGHT: KEY_RIGHT,
  JUMP: KEY_JUMP, SNEAK: KEY_SNEAK, SPRINT: KEY_SPRINT } = PLAYER_KEYS;
