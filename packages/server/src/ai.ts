// Pathfinding A* em grade voxel: saltos de 1 bloco e quedas seguras.

export type PathGet = (x: number, y: number, z: number) => boolean; // true = colide

interface Node { x: number; y: number; z: number; g: number; f: number; parent: number }

const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]] as const;

function walkable(get: PathGet, x: number, y: number, z: number): boolean {
  // pés e cabeça livres, chão sólido embaixo
  return !get(x, y, z) && !get(x, y + 1, z) && get(x, y - 1, z);
}

/** Encontra caminho de (sx,sy,sz) a (tx,ty,tz); retorna waypoints ou null. */
export function findPath(get: PathGet, sx: number, sy: number, sz: number, tx: number, ty: number, tz: number, maxNodes = 512): Array<[number, number, number]> | null {
  const open: number[] = [];
  const nodes: Node[] = [];
  const key = (x: number, y: number, z: number) => ((x & 1023) << 20) | ((y & 255) << 10) | (z & 1023);
  const seen = new Set<number>();
  const h = (x: number, y: number, z: number) => Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(z - tz);
  const push = (n: Node) => {
    nodes.push(n);
    open.push(nodes.length - 1);
    // min-heap simples por f
    let i = open.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (nodes[open[p]].f <= nodes[open[i]].f) break;
      const t = open[p]; open[p] = open[i]; open[i] = t; i = p;
    }
  };
  const pop = (): number => {
    const top = open[0];
    const last = open.pop()!;
    if (open.length > 0) {
      open[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let m = i;
        if (l < open.length && nodes[open[l]].f < nodes[open[m]].f) m = l;
        if (r < open.length && nodes[open[r]].f < nodes[open[m]].f) m = r;
        if (m === i) break;
        const t = open[m]; open[m] = open[i]; open[i] = t; i = m;
      }
    }
    return top;
  };

  const sxr = Math.round(sx - 0.5), syr = Math.floor(sy), szr = Math.round(sz - 0.5);
  push({ x: sxr, y: syr, z: szr, g: 0, f: h(sxr, syr, szr), parent: -1 });
  seen.add(key(sxr, syr, szr));

  while (open.length > 0 && nodes.length < maxNodes) {
    const ci = pop();
    const n = nodes[ci];
    if (Math.abs(n.x - tx) <= 1 && Math.abs(n.y - ty) <= 1 && Math.abs(n.z - tz) <= 1) {
      const path: Array<[number, number, number]> = [];
      let cur: Node | undefined = n;
      while (cur) { path.unshift([cur.x + 0.5, cur.y, cur.z + 0.5]); cur = cur.parent >= 0 ? nodes[cur.parent] : undefined; }
      return path;
    }
    for (const [dx, , dz] of DIRS) {
      const nx = n.x + dx, nz = n.z + dz;
      for (const dy of [1, 0, -1, -2, -3]) {
        const ny = n.y + dy;
        if (ny < 0 || ny > 255) continue;
        if (!walkable(get, nx, ny, nz)) continue;
        if (dy < 0) {
          // queda: não atravessar blocos
          let clear = true;
          for (let fy = n.y; fy > ny; fy--) if (get(nx, fy, nz)) { clear = false; break; }
          if (!clear) continue;
        }
        if (dy > 0 && get(n.x, n.y + 2, n.z)) continue; // precisa espaço p/ pular
        const k = key(nx, ny, nz);
        if (seen.has(k)) continue;
        seen.add(k);
        const g = n.g + 1 + Math.abs(dy) * 0.5;
        push({ x: nx, y: ny, z: nz, g, f: g + h(nx, ny, nz), parent: ci });
        break;
      }
    }
  }
  return null;
}
