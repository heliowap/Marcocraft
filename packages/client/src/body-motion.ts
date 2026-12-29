// Movimento do corpo dos jogadores e das criaturas: braço, passada e giro do tronco. Sem cena.

import { EAT_TICKS, TICK_RATE, clamp } from '@marcocraft/shared';
import { approach } from './view-effects.js';

/** Duração padrão do balanço do braço, em ticks (minecraft.wiki, Data component format, swing_animation). */
export const SWING_TICKS = 6;
const MAX_NECK_TURN = 50 * Math.PI / 180;

/** Balanço do braço. Segurar o ataque recomeça o golpe na metade, por isso minerar parece contínuo. */
export class ArmSwing {
  private ticks = SWING_TICKS;

  /** Falso quando o golpe atual ainda não chegou à metade; nesse caso nada muda. */
  start(): boolean {
    if (this.ticks < SWING_TICKS / 2) return false;
    this.ticks = 0;
    return true;
  }

  advance(dt: number): void { this.ticks = Math.min(SWING_TICKS, this.ticks + dt * TICK_RATE); }

  /** De 0 a 1 durante o golpe; 0 em repouso. */
  get progress(): number { return this.ticks >= SWING_TICKS ? 0 : this.ticks / SWING_TICKS; }
}

/** Passada das pernas, por distância percorrida. Parado, a amplitude volta a zero. */
export class Gait {
  private amount = 0;
  private distance = 0;

  /** `moved`: blocos percorridos na horizontal nos últimos `dt` segundos. */
  advance(dt: number, moved: number): void {
    if (dt <= 0) return;
    const speed = Math.min(1, moved / (dt * TICK_RATE) * 4);
    this.amount += (speed - this.amount) * approach(0.4, dt);
    this.distance += this.amount * dt * TICK_RATE;
  }

  /** Fase da passada; também marca o ritmo das braçadas do nado. */
  get phase(): number { return this.distance; }

  /** Ângulo da perna direita, em radianos; a esquerda usa o oposto. */
  get leg(): number { return Math.cos(this.distance * 0.6662) * 1.4 * this.amount; }
}

const wrap = (angle: number): number => angle - Math.PI * 2 * Math.round(angle / (Math.PI * 2));

/**
 * Novo ângulo do tronco. Ele segue o deslocamento (dx, dz), acompanha o olhar durante o golpe
 * e nunca fica a mais de 50° da cabeça. Ângulos em radianos, 0 = -Z.
 */
export function turnBody(body: number, head: number, dx: number, dz: number, swinging: boolean, dt: number): number {
  let target = body;
  if (dx * dx + dz * dz > 0.0025 * (dt * TICK_RATE) ** 2) {
    target = Math.atan2(-dx, -dz);
    // Andar para trás não vira o corpo de costas para o olhar.
    if (Math.abs(wrap(target - head)) > Math.PI * 0.52) target += Math.PI;
  }
  if (swinging) target = head;
  const next = body + wrap(target - body) * approach(0.3, dt);
  return head - clamp(wrap(head - next), -MAX_NECK_TURN, MAX_NECK_TURN);
}

const STROKE = 26, PULL = 14, RECOVER = 22;
/**
 * Braçada do nado, em radianos, para o braço direito com a ordem de eixos ZYX; o esquerdo espelha Y e Z.
 * Braços à frente, abertos até o lado do corpo, recolhidos e esticados de novo.
 */
export function swimStroke(phase: number): { x: number; z: number } {
  const at = phase % STROKE, open = 1.87;
  if (at < PULL) return { x: 0, z: Math.PI - open * (at * (65 - at)) / (PULL * (65 - PULL)) };
  if (at < RECOVER) {
    const part = (at - PULL) / (RECOVER - PULL);
    return { x: -Math.PI / 2 * part, z: Math.PI - open * (1 - part) };
  }
  return { x: -Math.PI / 2 * (1 - (at - RECOVER) / (STROKE - RECOVER)), z: Math.PI };
}

/** Migalhas a soltar entre dois instantes do uso, em ticks: 5 a cada 4 ticks depois do começo e 16 ao terminar. */
export function crumbsDue(before: number, now: number): number {
  let count = 0;
  for (let tick = Math.floor(before) + 1; tick <= now && tick <= EAT_TICKS; tick++) {
    if (tick === EAT_TICKS) count += 16;
    else if (tick > 7 && tick % 4 === 0) count += 5;
  }
  return count;
}
