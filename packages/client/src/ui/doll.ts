// Boneco do jogador nas Janelas: o mesmo modelo do Mundo, desenhado em 2D para não abrir outro contexto WebGL.

import * as THREE from 'three';
import { makePlayerModel } from '../entities.js';

export interface Doll {
  readonly el: HTMLCanvasElement;
  /** Olha para um ponto da página, em px CSS. */
  look(x: number, y: number): void;
}

interface Face { mesh: THREE.Mesh; at: number; paint: HTMLCanvasElement | string }

/** Textura já multiplicada pela cor do material. */
function tinted(material: THREE.MeshBasicMaterial): HTMLCanvasElement {
  const source = material.map!.image as HTMLCanvasElement;
  const canvas = document.createElement('canvas');
  canvas.width = source.width; canvas.height = source.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = material.color.getStyle();
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

/** As caixas do modelo guardam cada face em 4 vértices: alto-esquerda, alto-direita, baixo-esquerda, baixo-direita. */
function facesOf(root: THREE.Object3D): Face[] {
  const faces: Face[] = [];
  root.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const { position, color } = mesh.geometry.attributes;
    const image = color ? '' : tinted(mesh.material as THREE.MeshBasicMaterial);
    for (let at = 0; at < position.count; at += 4) {
      const paint = image || new THREE.Color(color.getX(at), color.getY(at), color.getZ(at)).getStyle();
      faces.push({ mesh, at, paint });
    }
  });
  return faces;
}

/** `width` e `height` em px de GUI. */
export function createDoll(seed: number, width: number, height: number): Doll {
  const el = document.createElement('canvas');
  el.className = 'doll';
  el.setAttribute('aria-hidden', 'true');
  const { group, head, armL, armR } = makePlayerModel(seed);
  armL.rotation.z = -0.06;
  armR.rotation.z = 0.06;
  const faces = facesOf(group);
  const ctx = el.getContext('2d')!;
  const corners = [0, 1, 2, 3].map(() => new THREE.Vector3());

  function draw(yaw: number, pitch: number): void {
    const scale = Math.max(1, Math.round((el.clientHeight || height) * devicePixelRatio / height));
    if (el.width !== width * scale) { el.width = width * scale; el.height = height * scale; }
    const unit = height * 3 / 7 * scale; // o modelo ocupa quase toda a altura; sem fonte
    // O modelo olha para −Z; meia-volta o vira para quem vê.
    group.rotation.set(pitch, Math.PI + yaw, 0, 'XYZ');
    head.rotation.set(-pitch, yaw, 0, 'YXZ');
    group.updateMatrixWorld(true);
    const quads = faces.map(({ mesh, at, paint }) => {
      const { position } = mesh.geometry.attributes;
      let depth = 0;
      const p = corners.map((v, i) => {
        v.fromBufferAttribute(position, at + i).applyMatrix4(mesh.matrixWorld);
        depth += v.z;
        return [el.width / 2 + v.x * unit, el.height - 5 * scale - v.y * unit] as const;
      });
      return { p, depth, paint };
    }).sort((a, b) => a.depth - b.depth);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.imageSmoothingEnabled = false;
    for (const { p: [a, b, c, d], paint } of quads) {
      const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - a[0], vy = c[1] - a[1];
      if (ux * vy - uy * vx <= 0) continue; // de costas
      if (typeof paint === 'string') {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = ctx.strokeStyle = paint;
        ctx.beginPath();
        for (const [x, y] of [a, b, d, c]) ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke(); // cobre a emenda entre faces vizinhas
        continue;
      }
      const w = paint.width, h = paint.height;
      ctx.setTransform(ux / w, uy / w, vx / h, vy / h, a[0], a[1]);
      ctx.drawImage(paint, 0, 0);
      // Lateral e topo mais escuros, como a luz das Janelas.
      const facing = Math.abs(ux) / (Math.hypot(ux, uy) + 0.01) * Math.min(1, Math.abs(ux * vy - uy * vx) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) + 0.01));
      ctx.fillStyle = `rgba(0,0,0,${(0.35 * (1 - facing) + (Math.abs(ux) < Math.abs(vy) * 0.2 ? 0.2 : 0)).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  let last = [0, 0];
  new ResizeObserver(() => draw(last[0], last[1])).observe(el);
  return {
    el,
    look(x, y) {
      const box = el.getBoundingClientRect();
      if (!box.width) return;
      const g = box.height / height;
      const yaw = Math.atan((x - box.left - box.width / 2) / (40 * g)) * 0.35;
      const pitch = Math.atan((y - box.top - box.height * 0.25) / (40 * g)) * 0.35;
      if (Math.hypot(yaw - last[0], pitch - last[1]) < 0.01) return;
      last = [yaw, pitch];
      draw(yaw, pitch);
    },
  };
}
