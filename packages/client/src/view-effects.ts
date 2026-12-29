// Efeitos que o movimento e o dano causam na visão. Só números: a cena e a mira ficam fora.

import { TICK_RATE, clamp } from '@marcocraft/shared';

/** Velocidade do atributo de corrida sobre a de caminhada, na média usada pelo campo de visão. */
const SPRINT_FOV = 1.15;
const FLYING_FOV = 1.1;
const TILT_TICKS = 10;
const TILT_DEGREES = 14;
const DEGREE = Math.PI / 180;

export interface ViewMotion {
  /** Estado confirmado pelo passo do jogador, não a tecla. */
  sprinting: boolean;
  flying: boolean;
  onGround: boolean;
  /** Velocidade horizontal, em blocos/s. */
  speed: number;
}

export interface Bob {
  /** Deslocamento da cena na tela, em blocos. */
  x: number; y: number;
  /** Rotação da cena, em radianos. */
  roll: number; pitch: number;
}

export interface Tilt {
  /** Rotação da cena, em radianos, em volta do eixo horizontal (axisX, 0, axisZ) da câmera. */
  angle: number; axisX: number; axisZ: number;
}

/** Parte do caminho percorrida em `dt` segundos por um valor que anda `perTick` da distância a cada tick. */
export const approach = (perTick: number, dt: number): number => 1 - (1 - perTick) ** (dt * TICK_RATE);

/** Avance uma vez por quadro. O resultado depende do tempo decorrido, não da quantidade de quadros. */
export class ViewEffects {
  private fov = 1;
  private distance = 0;
  private stride = 0;
  private tiltLeft = 0;
  /** Ângulo do agressor em relação ao olhar: 0 à frente, positivo à esquerda. */
  private tiltFrom = Math.PI / 2;

  step(dt: number, { sprinting, flying, onGround, speed }: ViewMotion): void {
    const fov = (flying ? FLYING_FOV : 1) * (sprinting ? SPRINT_FOV : 1);
    this.fov += (fov - this.fov) * approach(0.5, dt);
    this.distance += speed * dt * 0.6;
    const stride = onGround ? Math.min(0.1, speed / TICK_RATE) : 0;
    this.stride += (stride - this.stride) * approach(0.4, dt);
    this.tiltLeft = Math.max(0, this.tiltLeft - dt * TICK_RATE);
  }

  /** `from`: ângulo do agressor em relação ao olhar. Sem agressor, repete o último lado; o primeiro é a esquerda. */
  hurt(from: number | null): void {
    if (from !== null) this.tiltFrom = from;
    this.tiltLeft = TILT_TICKS;
  }

  /** Multiplicador do campo de visão. `strength` vai de 0 a 1. */
  fovScale(strength: number): number { return 1 + (this.fov - 1) * strength; }

  get bob(): Bob {
    const phase = this.distance * Math.PI;
    const swing = -Math.sin(phase) * this.stride;
    return {
      x: swing * 0.5,
      y: -Math.abs(Math.cos(phase) * this.stride),
      roll: swing * 3 * DEGREE,
      pitch: Math.abs(Math.cos(phase + 0.2) * this.stride) * 5 * DEGREE,
    };
  }

  tilt(strength: number): Tilt {
    const left = clamp(this.tiltLeft / TILT_TICKS, 0, 1);
    return {
      angle: -Math.sin(left ** 4 * Math.PI) * TILT_DEGREES * DEGREE * strength,
      axisX: -Math.cos(this.tiltFrom), axisZ: Math.sin(this.tiltFrom),
    };
  }
}
