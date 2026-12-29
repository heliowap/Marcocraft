// Regras do HUD, sem DOM: o que cada valor acende, por quanto tempo e em que modo.
// Tempos em ticks (20 por segundo). Fontes em docs/paridade.md, seção 2.

export type Fill = 'full' | 'half' | 'empty';

/** Dez ícones de dois pontos cada, do primeiro ao último a esvaziar. */
export function fills(points: number): Fill[] {
  return Array.from({ length: 10 }, (_, i) => (points >= i * 2 + 2 ? 'full' : points > i * 2 ? 'half' : 'empty'));
}

/** Bolhas acesas, de `PLAYER_STATE.oxygen` (0–20). Null: a barra não aparece. */
export function bubbles(oxygen: number): number | null {
  return oxygen >= 20 ? null : Math.ceil(oxygen / 2);
}

/**
 * Força da vinheta, de 0 a 1, pela luz nos olhos (`ClientWorld.brightness`): só aparece no escuro
 * (minecraft.wiki/w/Options#Graphics, modo Fancy). A curva linear é própria.
 */
export function vignette(light: number): number {
  return Math.round(Math.min(1, Math.max(0, 1 - light)) * 50) / 50;
}

/** Partes que o modo mostra: no Criativo não há barras de status; no Espectador, nem barra rápida nem mira. */
export function hudParts(gamemode: number): { hotbar: boolean; status: boolean; crosshair: boolean } {
  return { hotbar: gamemode !== 2, status: gamemode === 0, crosshair: gamemode !== 2 };
}

/** Piscar da vida. `step` uma vez por quadro; `previous` é o que foi perdido e ainda aparece pálido. */
export function createHealthBlink(): { step(health: number, tick: number): { flashing: boolean; previous: number } } {
  let last: number | undefined, previous = 0, changedAt = 0, until = 0;
  return {
    step(health, tick) {
      if (last === undefined) previous = health;
      else if (health !== last) {
        // Perder vida pisca por 1 s; recuperar, por meio.
        until = tick + (health < last ? 20 : 10);
        changedAt = tick;
      }
      last = health;
      if (tick - changedAt >= 20) previous = health;
      return { flashing: until > tick && Math.floor((until - tick) / 3) % 2 === 1, previous };
    },
  };
}

/** Deslocamento vertical, em px de GUI, de cada coração com 4 pontos de vida ou menos. */
export function heartShake(health: number, random: () => number): number[] {
  return Array.from({ length: 10 }, () => (health <= 4 ? Math.floor(random() * 2) : 0));
}

/** Tremor da fome sem saturação: periódico, mais frequente quanto menor a fome. */
export function foodShake(hunger: number, saturation: number, tick: number, random: () => number): number[] {
  const shaking = saturation <= 0 && tick % (hunger * 3 + 1) === 0;
  return Array.from({ length: 10 }, () => (shaking ? Math.floor(random() * 3) - 1 : 0));
}

/** Opacidade do nome do item: 2 s, sumindo no último meio segundo. */
export function itemNameOpacity(age: number): number {
  return Math.max(0, Math.min(1, (40 - age) / 10));
}

/** Opacidade do aviso acima da barra rápida: 3 s, sumindo no último. */
export function actionBarOpacity(age: number): number {
  return Math.max(0, Math.min(1, (60 - age) / 20));
}

/** Barras de 1 a 5 da lista de jogadores; 0 quando o ping é desconhecido. */
export function pingBars(ms: number): 0 | 1 | 2 | 3 | 4 | 5 {
  if (ms < 0) return 0;
  return ms < 150 ? 5 : ms < 300 ? 4 : ms < 600 ? 3 : ms < 1000 ? 2 : 1;
}
