// Olhar das criaturas: a cabeça segue o alvo aos poucos, dentro do que o pescoço alcança. Ângulos e ritmos sem fonte.

const TURN = 2 * Math.PI;
/** Quanto a cabeça gira para cada lado do corpo e para cima ou para baixo. */
export const NECK = 1.1;
const TILT = 0.7;
/** Além disto o alvo está atrás de quem anda, e a cabeça volta para a frente. */
const BEHIND = 1.9;
/** Por tick. Parada, a criatura vira o corpo mais devagar que a cabeça. */
const HEAD_STEP = 0.35, BODY_STEP = 0.12;

export interface Gaze { yaw: number; headYaw: number; pitch: number }

/** Diferença entre dois ângulos, de -π a π. */
const between = (from: number, to: number) => { const d = (to - from) % TURN; return d > Math.PI ? d - TURN : d < -Math.PI ? d + TURN : d; };
const limit = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/**
 * Um tick do olhar. `target`: do olho da criatura ao do alvo, em blocos, ou null para olhar em frente.
 * `still`: parada, ela também vira o corpo quando o pescoço não alcança. yaw 0 = +Z, pitch positivo para cima.
 */
export function gaze({ yaw, headYaw, pitch }: Gaze, target: { dx: number; dy: number; dz: number } | null, still: boolean): Gaze {
  let turn = 0, tilt = 0;
  if (target) {
    const { dx, dy, dz } = target;
    turn = between(yaw, Math.atan2(dx, dz));
    tilt = limit(Math.atan2(dy, Math.hypot(dx, dz)), TILT);
    if (still) {
      const step = limit(turn - limit(turn, NECK), BODY_STEP);
      yaw += step;
      turn -= step;
    } else if (Math.abs(turn) > BEHIND) turn = tilt = 0;
  }
  // O corpo pode ter virado de repente: a cabeça vem junto até onde o pescoço deixa.
  const head = limit(between(yaw, headYaw), NECK);
  return {
    yaw,
    headYaw: yaw + head + limit(limit(turn, NECK) - head, HEAD_STEP),
    pitch: pitch + limit(tilt - pitch, HEAD_STEP),
  };
}
