// Forma e cor com que um bloco aparece fora da malha do chunk: mira, contorno, rachadura, mão e partículas.

import { B, blockDef, type AABB } from '@marcocraft/shared';

const FULL: readonly AABB[] = [{ minX: 0, minY: 0, minZ: 0, maxX: 1, maxY: 1, maxZ: 1 }];
const NONE: readonly AABB[] = [];
/** Coluna centrada, com raio e altura em pixels de 1/16 de bloco. */
const post = (radius: number, height: number): readonly AABB[] => [{
  minX: 0.5 - radius / 16, minY: 0, minZ: 0.5 - radius / 16,
  maxX: 0.5 + radius / 16, maxY: height / 16, maxZ: 0.5 + radius / 16,
}];

const TORCH = post(2, 10), FLOWER = post(3, 10), GRASS = post(6, 13), SAPLING = post(6, 12), TALL = post(6, 16);
const CROPS = Array.from({ length: 8 }, (_, stage): readonly AABB[] => [{ ...FULL[0], maxY: (stage + 1) / 8 }]);
/** Folha da porta: fechada fica ao longo de X; aberta, ao longo de Z. */
const DOOR_CLOSED: readonly AABB[] = [{ ...FULL[0], maxZ: 3 / 16 }];
const DOOR_OPEN: readonly AABB[] = [{ ...FULL[0], maxX: 3 / 16 }];

/**
 * Caixas do bloco para mira, contorno e rachadura, em blocos a partir do canto mínimo.
 * Vazio quando o bloco não pode ser mirado (ar e fluidos). A lista é sempre a mesma por bloco.
 */
export function targetBoxes(id: number): readonly AABB[] {
  const def = blockDef(id);
  if (id === B.AIR || def.fluid) return NONE;
  if (def.shape) return def.shape.boxes;
  if (def.render === 'door') return def.doorOpen ? DOOR_OPEN : DOOR_CLOSED;
  if (def.cropStage !== undefined) return CROPS[def.cropStage];
  if (id === B.TORCH) return TORCH;
  if (id === B.TALLGRASS) return GRASS;
  if (def.isSapling) return SAPLING;
  if (def.render !== 'cross') return FULL;
  return id === B.CANA || id === B.LADDER ? TALL : FLOWER;
}

/** Bloco inteiro: a mira pode parar na borda da célula, sem testar caixas. */
export const isFullTarget = (id: number): boolean => targetBoxes(id) === FULL;

/** Cor do bioma que tinge o bloco: 1 = grama, 2 = folhas, 0 = nenhuma. */
export function tintKind(id: number): 0 | 1 | 2 {
  if (id === B.GRASS || id === B.SNOWY_GRASS || id === B.TALLGRASS ||
      id === B.FLOR_VIOLETA || id === B.FLOR_SOL || id === B.FLOR_LUA) return 1;
  return id === B.LEAVES_TRAU || id === B.LEAVES_PINHO || id === B.LEAVES_SALIX ? 2 : 0;
}

type Point = [x: number, y: number, z: number];

/** Arestas visíveis da união das caixas, em pares de pontos. Faces encostadas não geram linhas internas. */
export function outlineEdges(boxes: readonly AABB[]): [Point, Point][] {
  const cuts = (['X', 'Y', 'Z'] as const).map(axis =>
    [...new Set(boxes.flatMap(box => [box[`min${axis}`], box[`max${axis}`]]))].sort((a, b) => a - b));
  const filled = (cell: number[]): boolean => {
    if (cell.some((c, axis) => c < 0 || c >= cuts[axis].length - 1)) return false;
    const [x, y, z] = cell.map((c, axis) => (cuts[axis][c] + cuts[axis][c + 1]) / 2);
    return boxes.some(b => x > b.minX && x < b.maxX && y > b.minY && y < b.maxY && z > b.minZ && z < b.maxZ);
  };
  const edges: [Point, Point][] = [];
  for (let along = 0; along < 3; along++) {
    const u = (along + 1) % 3, v = (along + 2) % 3;
    for (let iu = 0; iu < cuts[u].length; iu++) for (let iv = 0; iv < cuts[v].length; iv++) {
      let start = -1;
      for (let i = 0; i < cuts[along].length; i++) {
        const around = [[0, 0], [-1, 0], [-1, -1], [0, -1]].map(([du, dv]) => {
          const cell = [0, 0, 0];
          cell[along] = i; cell[u] = iu + du; cell[v] = iv + dv;
          return filled(cell);
        });
        // Há dobra quando o preenchimento em volta da aresta não é plano: 1, 3 ou 2 em diagonal.
        const count = around.filter(Boolean).length;
        const bend = count === 1 || count === 3 || (count === 2 && around[0] === around[2]);
        if (bend && start < 0) start = i;
        if (!bend && start >= 0) {
          const point = (at: number): Point => {
            const p: Point = [0, 0, 0];
            p[along] = cuts[along][at]; p[u] = cuts[u][iu]; p[v] = cuts[v][iv];
            return p;
          };
          edges.push([point(start), point(i)]);
          start = -1;
        }
      }
    }
  }
  return edges;
}
