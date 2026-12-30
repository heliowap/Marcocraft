// Entrada: teclado remapeável, mouse com Pointer Lock, binds.
import { PLAYER_KEYS, TICK_MS } from '@marcocraft/shared';
import { local } from './storage.js';
import { DEFAULT_BINDS, loadBinds, mouseCode, saveBinds, type BindAction, type Binds } from './keybinds.js';

export { DEFAULT_BINDS, type Binds };

export class Input {
  /** Teclas e botões do mouse abaixados. */
  keys = new Set<string>();
  /** Ações seguradas nos botões de toque; não dependem da tecla atribuída. */
  touchKeys = new Set<BindAction>();
  private freeMouse = false;
  private lastForward = -Infinity;
  private doubleForward = false;
  mouseDX = 0; mouseDY = 0;
  /** Toque: ponto da tela (-1 a 1, y para cima) de onde sai o raio; nulo usa a mira central. */
  aim: { x: number; y: number } | null = null;
  /** Toque curto em `aim` neste quadro. */
  aimTapped = false;
  /** Dedo parado e segurado em `aim`. */
  aimHeld = false;
  /** Toque no esquema "tocar para interagir": sem dedo na cena não há alvo marcado. */
  pointAim = false;
  wheelDelta = 0;
  pressed = new Set<string>();   // borda de subida neste frame
  private taps = new Set<BindAction>();
  binds: Binds;
  locked = false;
  /** O primeiro movimento depois de prender o ponteiro pode trazer a distância até o centro da tela. */
  private justLocked = false;
  /** chamado quando o pointer lock é perdido (ex.: Esc consumido pelo browser) */
  onUnlock: (() => void) | null = null;
  enabled = true; // false quando UI aberta

  constructor(private canvas: HTMLCanvasElement) {
    this.binds = loadBinds(local);

    window.addEventListener('keydown', (e) => {
      if (e.repeat) {
        // Segurar a tecla de soltar repete no ritmo do teclado (S-87).
        if (this.enabled && e.code === this.binds.drop && this.keys.has(e.code)) this.pressed.add(e.code);
        return;
      }
      // A tecla do Inventário fecha a Janela mesmo com o foco num botão dela, como o do livro de receitas.
      const closes = e.code === this.binds.inventory && !['Enter', 'Space'].includes(e.code) &&
        e.target instanceof HTMLElement && e.target.closest('.invscreen button');
      // No painel do duelo, Tab/Enter/Setas pertencem ao foco e aos botões, não à partida.
      if (e.code !== 'Escape' && e.target instanceof HTMLElement && e.target.closest('.battle-panel')) return;
      if (e.code !== 'Escape' && !closes && e.target instanceof HTMLElement &&
          !e.target.closest('#touch-controls') && e.target.closest('input,select,textarea,button,summary')) return;
      this.press(e.code, e.timeStamp);
      // Uma tecla atribuída não pode acionar também o navegador (F5 recarrega, Tab muda o foco).
      if (['Space', 'Tab', 'F1', 'F3', 'F5', 'Slash'].includes(e.code) ||
          (this.enabled && Object.values(this.binds).includes(e.code))) e.preventDefault();
    });
    window.addEventListener('keyup', e => this.release(e.code));
    const letGo = () => {
      this.keys.clear();
      this.lastForward = -Infinity;
      this.doubleForward = false;
      this.endFrame();
    };
    window.addEventListener('blur', letGo);
    document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });

    canvas.addEventListener('mousedown', (e) => {
      if (!this.enabled || (!this.locked && !this.freeMouse)) return;
      this.press(mouseCode(e.button), e.timeStamp);
    });
    window.addEventListener('mousedown', e => {
      this.keepPage(e);
      // Numa Janela, os botões agem nos slots (gestures.ts); só o do Inventário também chega aqui, para fechá-la.
      const code = mouseCode(e.button);
      if (e.button > 2 && code === this.binds.inventory && e.target instanceof Element && e.target.closest('#invroot')) {
        this.press(code, e.timeStamp);
      }
    });
    window.addEventListener('mouseup', e => {
      this.keepPage(e);
      this.release(mouseCode(e.button));
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('mousemove', (e) => {
      if (!this.enabled || (!this.locked && !(this.freeMouse && e.target === canvas))) return;
      if (this.justLocked) { this.justLocked = false; return; }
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
      this.justLocked = this.locked;
      if (this.locked) this.freeMouse = false;
      if (was && !this.locked) this.onUnlock?.();
    });
  }

  /** O botão do meio não rola a página, e um lateral atribuído não volta nem avança no histórico. */
  private keepPage(e: MouseEvent): void {
    if (e.button === 1 ? e.target === this.canvas : e.button > 2 && Object.values(this.binds).includes(mouseCode(e.button))) e.preventDefault();
  }

  private press(code: string, at: number): void {
    if (this.enabled && code === this.binds.forward) {
      this.doubleForward = at - this.lastForward <= 7 * TICK_MS;
      this.lastForward = at;
    }
    this.keys.add(code);
    this.pressed.add(code);
  }
  private release(code: string): void {
    if (code === this.binds.forward) this.doubleForward = false;
    this.keys.delete(code);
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
    return this.enabled && (this.keys.has(this.binds[action]) || this.touchKeys.has(action) ||
      (action === 'jump' && (this.hit(action) || this.pressed.has('TouchJump'))) ||
      (action === 'sprint' && this.doubleForward && this.keys.has(this.binds.forward)));
  }
  /** Encerra a corrida por duplo toque; é preciso outro duplo toque para voltar. A tecla de correr não é afetada. */
  endSprint(): void { this.doubleForward = false; }
  hit(action: BindAction): boolean { return this.pressed.has(this.binds[action]) || this.taps.has(action); }
  codeHit(code: string): boolean { return this.pressed.has(code); }
  /** Botão de toque: aciona a ação que usa `code` por padrão, mesmo que o jogador tenha trocado a tecla. */
  tap(code: string): void {
    const action = (Object.keys(DEFAULT_BINDS) as BindAction[]).find(a => DEFAULT_BINDS[a] === code);
    if (action) this.taps.add(action);
    else this.pressed.add(code);
  }

  /** chama no fim do frame */
  endFrame(): void {
    this.pressed.clear();
    this.taps.clear();
    if (this.aimTapped && !this.aimHeld) this.aim = null;
    this.aimTapped = false;
    this.mouseDX = 0; this.mouseDY = 0;
    this.wheelDelta = 0;
  }

  saveBinds(): void { saveBinds(local, this.binds); }
}

export const { FWD: KEY_FWD, BACK: KEY_BACK, LEFT: KEY_LEFT, RIGHT: KEY_RIGHT,
  JUMP: KEY_JUMP, SNEAK: KEY_SNEAK, SPRINT: KEY_SPRINT } = PLAYER_KEYS;
