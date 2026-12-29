// Item recolhido: antes de sumir, voa até o meio de quem o pegou.

import type { Vector3 } from 'three';
import { TICK_RATE } from '@marcocraft/shared';

/** Duração do voo, em ticks. Sem fonte. */
const FLIGHT_TICKS = 3;

interface Point { x: number; y: number; z: number }

export interface Pickups {
  /** Leva `position` até `target` e chama `done` ao chegar. `target` devolve null se o alvo sumiu. */
  add(position: Vector3, target: () => Point | null, done: () => void): void;
  update(dt: number): void;
}

export function createPickups(): Pickups {
  const flights: { position: Vector3; from: Point; target: () => Point | null; done: () => void; ticks: number }[] = [];
  return {
    add(position, target, done) {
      flights.push({ position, from: { x: position.x, y: position.y, z: position.z }, target, done, ticks: 0 });
    },
    update(dt) {
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i], to = f.target();
        f.ticks += dt * TICK_RATE;
        if (!to || f.ticks >= FLIGHT_TICKS) { flights.splice(i, 1); f.done(); continue; }
        const t = f.ticks / FLIGHT_TICKS;
        f.position.set(f.from.x + (to.x - f.from.x) * t, f.from.y + (to.y - f.from.y) * t, f.from.z + (to.z - f.from.z) * t);
      }
    },
  };
}
