import { expect, it, vi } from 'vitest';
import { Mesh, Texture } from 'three';
import { MOB } from '@marcocraft/shared';

// voxelPart junta caixas com quatro vértices por face. Duas superfícies de
// cores diferentes no mesmo plano podem alternar de cor a cada movimento.
interface Face {
  normal: [number, number, number];
  plane: number;
  bounds: [[number, number], [number, number]];
  color: [number, number, number];
}

function facesOf(mesh: Mesh): Face[] {
  const { position, normal, color } = mesh.geometry.attributes;
  expect(position.count % 4, 'faces de quatro vértices').toBe(0);
  const faces: Face[] = [];
  for (let i = 0; i < position.count; i += 4) {
    const n: [number, number, number] = [normal.getX(i), normal.getY(i), normal.getZ(i)];
    const axis = n.map(Math.abs).indexOf(Math.max(...n.map(Math.abs)));
    const points = [0, 1, 2, 3].map(d => [position.getX(i + d), position.getY(i + d), position.getZ(i + d)]);
    const plane = points[0]![axis]!;
    const bounds = [0, 1, 2].filter(j => j !== axis).map(j => {
      const values = points.map(p => p[j]!);
      return [Math.min(...values), Math.max(...values)] as [number, number];
    }) as [[number, number], [number, number]];
    const c: [number, number, number] = [color.getX(i), color.getY(i), color.getZ(i)];
    faces.push({ normal: n, plane, bounds, color: c });
  }
  return faces;
}

const nearly = (a: number, b: number, epsilon = 1e-6) => Math.abs(a - b) < epsilon;

/** Pares de faces coplanares, com a mesma normal e área sobreposta, dentro do mesmo pivô. */
function overlappingFaces(mesh: Mesh): string[] {
  const faces = facesOf(mesh);
  const epsilon = 1e-5;
  const overlap: string[] = [];
  for (let i = 0; i < faces.length; i++) {
    const a = faces[i]!;
    for (let j = i + 1; j < faces.length; j++) {
      const b = faces[j]!;
      if (!nearly(a.plane, b.plane, epsilon)) continue;
      if (a.normal.some((v, axis) => !nearly(v, b.normal[axis]!))) continue;
      if (a.color.every((v, c) => nearly(v, b.color[c]))) continue;
      const overlapArea = a.bounds.every(([min, max], axis) => {
        const [bMin, bMax] = b.bounds[axis]!;
        return Math.min(max, bMax) - Math.max(min, bMin) > epsilon;
      });
      if (overlapArea) overlap.push(`faces ${i} e ${j} em y=${a.plane.toFixed(3)}`);
    }
  }
  return overlap;
}

it.each([
  [MOB.PIRRE, 'Pirrê/Charizard'],
  [MOB.BRASILHA, 'Brasilha/Zekrom'],
])('Aurora · modelo %i (%s) sem faces coloridas sobrepostas no mesmo pivô', async (kind, label) => {
  vi.stubGlobal('location', { search: '?tema=aurora' });
  try {
    const { EntityView } = await import('../packages/client/src/entities');
    const atlas = new Texture();
    const view = new EntityView({
      id: 1, kind, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, headYaw: 0, flags: 0,
      anim: 0, name: '', itemId: 0, itemCount: 0, offhandId: 0,
    }, 0, atlas);
    const pieces: Mesh[] = [];
    view.group.traverse(o => { if (o instanceof Mesh && o.geometry.attributes.color) pieces.push(o); });
    expect(pieces.length, `${label}: peças coloridas`).toBeGreaterThan(0);
    // Cada peça é um pivô (corpo, cabeça, asa, perna, cauda): interseções passageiras entre pivôs animados não contam.
    const overlaps = pieces.flatMap(piece => overlappingFaces(piece));
    expect(overlaps, `${label}: z-fighting entre faces do mesmo pivô`).toEqual([]);
    view.dispose();
    atlas.dispose();
  } finally { vi.unstubAllGlobals(); }
});
