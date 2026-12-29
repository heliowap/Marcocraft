import { B, CHUNK_Y } from '@marcocraft/shared';

type Point = { x: number; y: number; z: number };
type Node = Point & { id: number; steps: number };
const directions = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const RANGE = 8;
export const circuitBlock = (id: number) => id >= B.SWITCH && id <= B.LAMP_ON;

// Só uma edição dispara o cálculo. A partir da posição editada, 2× o
// alcance inclui também outras fontes que alimentam as lâmpadas afetadas.
export function refreshCircuit(at: Point, get: (x: number,y: number,z: number) => number,
  set: (x: number,y: number,z: number,id: number) => void): void {
  const key = (x: number, y: number, z: number) =>
    ((x - at.x + 16) * 33 + y - at.y + 16) * 33 + z - at.z + 16;
  const root = { ...at, steps: 0, id: get(at.x, at.y, at.z) };
  const nodes = new Map<number, Node>([[key(at.x, at.y, at.z), root]]);
  const queue = [root];
  const lamps: Node[] = [], power: Node[] = [];
  for (let i = 0; i < queue.length; i++) {
    const n = queue[i];
    if (n.id === B.SWITCH_ON) power.push(n);
    if ((n.id === B.LAMP || n.id === B.LAMP_ON) && n.steps <= RANGE) lamps.push(n);
    if (n.steps === RANGE * 2 || (i && n.id !== B.CONDUCTOR && n.id !== B.LAMP && n.id !== B.LAMP_ON)) continue;
    for (const [dx,dy,dz] of directions) {
      const x = n.x + dx, y = n.y + dy, z = n.z + dz, k = key(x,y,z);
      if (y < 0 || y >= CHUNK_Y || nodes.has(k)) continue;
      const id = get(x,y,z);
      if (!circuitBlock(id)) continue;
      const next = { x, y, z, id, steps: n.steps + 1 };
      nodes.set(k, next);
      queue.push(next);
    }
  }
  // Propagação simultânea. Uma lâmpada recebe energia, mas não a retransmite.
  const lit = new Set<Node>();
  for (const source of power) source.steps = 0;
  for (let i = 0; i < power.length; i++) {
    const n = power[i];
    if (n.steps >= RANGE) continue;
    for (const [dx,dy,dz] of directions) {
      const next = nodes.get(key(n.x+dx, n.y+dy, n.z+dz));
      if (!next || lit.has(next) || next.id < B.CONDUCTOR) continue;
      lit.add(next);
      if (next.id === B.CONDUCTOR) {
        next.steps = n.steps + 1;
        power.push(next);
      }
    }
  }
  for (const lamp of lamps) {
    const id = lit.has(lamp) ? B.LAMP_ON : B.LAMP;
    if (id !== lamp.id) set(lamp.x, lamp.y, lamp.z, id);
  }
}
