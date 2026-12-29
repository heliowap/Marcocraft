// Partículas da partida, numa única chamada de desenho. Pedaços de bloco e de comida usam a textura do próprio item.

import * as THREE from 'three';
import { B, BIOMES, TICK_RATE, blockDef, isCollidable, itemTile, type RayHit, type WorldGetBlock } from '@marcocraft/shared';
import { COLS, TILE } from './atlas-layout.js';
import { targetBoxes, tintKind } from './block-look.js';
import { EFFECT_TILE, SWEEP_FRAMES } from './effect-art.js';

const CAPACITY = 2048;
const WEATHER_CAPACITY = 1500;

export interface Volume { x: number; y: number; z: number; width: number; height: number }

export interface Particles {
  /** Desligado, só o clima continua. */
  enabled: boolean;
  /** Bloco quebrado: pedaços por toda a forma dele. Chame uma vez por quebra. */
  breakBlock(x: number, y: number, z: number, id: number): void;
  /** Um pedaço que salta da face mirada; um por tick de mineração. */
  chip(hit: RayHit, id: number): void;
  /** Poeira do bloco sob os pés; uma por tick de corrida. */
  sprint(feet: Volume, id: number): void;
  /** Golpe crítico no alvo. */
  critical(target: Volume): void;
  /** Arco da varredura no alvo, do lado de quem vê. */
  sweep(target: Volume, viewer: { x: number; z: number }): void;
  /** Migalhas do item diante da boca. */
  crumbs(eye: { x: number; y: number; z: number }, yaw: number, pitch: number, itemId: number, count: number): void;
  /** Efeito pedido pelo servidor por nome. */
  emit(kind: string, x: number, y: number, z: number, count: number, arg: number): void;
  /** Uma vez por quadro. `weather`: 0 limpo, 1 chuva, 2 neve. */
  update(dt: number, camera: THREE.PerspectiveCamera, weather: number): void;
  readonly count: number;
}

interface Particle {
  x: number; y: number; z: number;
  /** Blocos por segundo. */
  vx: number; vy: number; vz: number;
  age: number; life: number;
  /** Lado, em blocos. */
  size: number;
  gravity: number;
  /** Parte da velocidade que sobra a cada tick. */
  drag: number;
  r: number; g: number; b: number;
  fade: boolean;
  solid: boolean;
  /** Canto e lado do recorte no atlas, em pixels; lado 0 = cor lisa. */
  u: number; v: number; crop: number;
  frames: number;
}

const AROUND = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const between = (min: number, max: number) => min + Math.random() * (max - min);
const atlasX = (tile: number) => (tile % COLS) * TILE;
const atlasY = (tile: number) => Math.floor(tile / COLS) * TILE;

const VERTEX = /* glsl */`
attribute vec3 tint;
attribute vec4 crop;
uniform float uScale;
varying vec3 vTint;
varying vec3 vCrop;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vTint = tint;
  vCrop = crop.xyz;
  gl_PointSize = crop.w * uScale / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const FRAGMENT = /* glsl */`
uniform sampler2D uAtlas;
varying vec3 vTint;
varying vec3 vCrop;
void main() {
  vec4 color = vec4(vTint, 1.0);
  if (vCrop.z > 0.0) {
    vec2 px = vCrop.xy + gl_PointCoord * (vCrop.z - 0.16) + 0.08;
    color *= texture2D(uAtlas, vec2(px.x, ${COLS * TILE}.0 - px.y) / ${COLS * TILE}.0);
    if (color.a < 0.1) discard;
  }
  gl_FragColor = linearToOutputTexel(vec4(color.rgb, 1.0));
}`;

/** `brightness` devolve a luz do lugar, de 0 a pouco mais de 1. */
export function createParticles({ scene, atlas, getBlock, brightness }: {
  scene: THREE.Scene;
  atlas: THREE.Texture;
  getBlock: WorldGetBlock;
  brightness: (x: number, y: number, z: number) => number;
}): Particles {
  const live: Particle[] = [];
  const geometry = new THREE.BufferGeometry();
  const attribute = (size: number) => {
    const buffer = new THREE.BufferAttribute(new Float32Array(size * CAPACITY), size);
    buffer.setUsage(THREE.DynamicDrawUsage);
    return buffer;
  };
  const position = attribute(3), tint = attribute(3), crop = attribute(4);
  geometry.setAttribute('position', position);
  geometry.setAttribute('tint', tint);
  geometry.setAttribute('crop', crop);
  const uniforms = { uAtlas: { value: atlas }, uScale: { value: 1 } };
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT }));
  points.frustumCulled = false;
  points.visible = false;
  points.onBeforeRender = (renderer, _scene, camera) => {
    const height = renderer.getContext().drawingBufferHeight;
    uniforms.uScale.value = height / 2 * (camera as THREE.PerspectiveCamera).projectionMatrix.elements[5];
  };
  scene.add(points);

  /** Alvos que ainda soltam faíscas, com os ticks que faltam. */
  const emitters: { target: Volume; ticks: number }[] = [];
  let clock = 0;

  function add(p: Partial<Particle> & Pick<Particle, 'x' | 'y' | 'z'>): void {
    if (live.length >= CAPACITY) return;
    live.push({
      vx: 0, vy: 0, vz: 0, age: 0, life: 1, size: 0.15, gravity: 0, drag: 1, r: 1, g: 1, b: 1,
      fade: false, solid: false, u: 0, v: 0, crop: 0, frames: 1, ...p,
    });
  }

  /** Pedaço de 4×4 pixels de um tile, com queda e atrito. `power` escala a velocidade em blocos por tick. */
  function piece(x: number, y: number, z: number, dx: number, dy: number, dz: number, tile: number,
    light: readonly number[], power = 1, scale = 1): void {
    const vx = dx + between(-0.4, 0.4), vy = dy + between(-0.4, 0.4), vz = dz + between(-0.4, 0.4);
    const speed = (Math.random() + Math.random() + 1) * 0.06 / (Math.hypot(vx, vy, vz) || 1) * TICK_RATE * power;
    add({
      x, y, z, vx: vx * speed, vy: vy * speed + 0.1 * TICK_RATE * power, vz: vz * speed,
      life: 4 / between(0.1, 1) / TICK_RATE, size: between(0.1, 0.2) * scale, gravity: 16, drag: 0.98, solid: true,
      r: light[0], g: light[1], b: light[2],
      u: atlasX(tile) + Math.floor(Math.random() * 4) * 4, v: atlasY(tile) + Math.floor(Math.random() * 4) * 4, crop: 4,
    });
  }

  /** Tile e cor dos pedaços. A grama solta terra, sem a cor do bioma. */
  function material(id: number, x: number, y: number, z: number): { tile: number; light: number[] } {
    const { tiles } = blockDef(id);
    const soil = id === B.GRASS || id === B.SNOWY_GRASS;
    const kind = soil ? 0 : tintKind(id);
    const color = kind === 1 ? BIOMES[0].grassColor : kind === 2 ? BIOMES[0].leafColor : [1, 1, 1];
    // A célula recém-aberta pode ainda não ter luz calculada: vale a mais clara em volta.
    const level = 0.6 * Math.max(brightness(x, y, z), ...AROUND.map(([dx, dy, dz]) => brightness(x + dx, y + dy, z + dz)));
    return { tile: soil ? tiles[2]! : tiles[1] ?? tiles[0], light: color.map(c => c * level) };
  }

  function sparks({ x, y, z, width, height }: Volume): void {
    for (let i = 0; i < 16; i++) {
      const dx = between(-1, 1), dy = between(-1, 1), dz = between(-1, 1);
      if (dx * dx + dy * dy + dz * dz > 1) continue;
      const shade = between(0.6, 0.9);
      add({
        x: x + dx * width / 4, y: y + height * (0.5 + dy / 4), z: z + dz * width / 4,
        vx: dx * 0.4 * TICK_RATE, vy: (dy + 0.2) * 0.4 * TICK_RATE, vz: dz * 0.4 * TICK_RATE,
        life: 6 / between(0.6, 1.4) / TICK_RATE, size: between(0.15, 0.3), gravity: 8, drag: 0.7,
        r: shade, g: shade, b: shade, u: atlasX(EFFECT_TILE.critical), v: atlasY(EFFECT_TILE.critical), crop: TILE,
      });
    }
  }

  const plain: Record<string, () => Partial<Particle>> = {
    explosion: () => ({ r: 1, g: 0.6, b: 0.15, vx: between(-6, 6), vy: between(0, 7.5), vz: between(-6, 6), life: between(0.8, 1.4) }),
    smoke: () => ({ r: 0.25, g: 0.25, b: 0.25, gravity: -1.5, life: 1.2 }),
    heart: () => ({ r: 1, g: 0.12, b: 0.16, gravity: -2, vx: between(-1, 1), vz: between(-1, 1), size: 0.3, fade: false,
      u: atlasX(EFFECT_TILE.heart), v: atlasY(EFFECT_TILE.heart), crop: TILE }),
    bubble: () => ({ r: 0.4, g: 0.6, b: 0.9, gravity: -4 }),
    torch: () => ({ r: 1, g: 0.75, b: 0.2, gravity: -2, vx: between(-0.2, 0.2), vz: between(-0.2, 0.2), life: 0.4 }),
  };

  function fall(camera: THREE.Vector3, snow: boolean): void {
    add({
      x: camera.x + between(-20, 20), y: camera.y + 12, z: camera.z + between(-20, 20),
      vx: between(-2, 2), vz: between(-2, 2), fade: true,
      ...(snow ? { r: 0.95, g: 0.95, b: 0.95, vy: -3, life: 2 } : { r: 0.5, g: 0.65, b: 0.9, vy: -18, life: 1.5 }),
    });
  }

  function move(p: Particle, dt: number): void {
    p.vy -= p.gravity * dt;
    if (p.drag !== 1) {
      const kept = p.drag ** (dt * TICK_RATE);
      p.vx *= kept; p.vy *= kept; p.vz *= kept;
    }
    const y = p.y + p.vy * dt;
    if (p.solid && p.vy < 0 && Math.floor(y) !== Math.floor(p.y) &&
        isCollidable(getBlock(Math.floor(p.x), Math.floor(y), Math.floor(p.z)))) {
      p.y = Math.floor(p.y) + 0.01;
      p.vy = 0;
      p.gravity = 0;
      p.drag = 0.7;
    } else p.y = y;
    const x = p.x + p.vx * dt, z = p.z + p.vz * dt;
    if (p.solid && (Math.floor(x) !== Math.floor(p.x) || Math.floor(z) !== Math.floor(p.z)) &&
        isCollidable(getBlock(Math.floor(x), Math.floor(p.y), Math.floor(z)))) p.vx = p.vz = 0;
    else { p.x = x; p.z = z; }
  }

  const particles: Particles = {
    enabled: true,
    get count() { return live.length; },
    breakBlock(x, y, z, id) {
      if (!particles.enabled) return;
      const { tile, light } = material(id, x, y, z);
      const steps = (length: number) => Math.max(2, Math.ceil(length * 4));
      for (const box of targetBoxes(id)) {
        const sx = box.maxX - box.minX, sy = box.maxY - box.minY, sz = box.maxZ - box.minZ;
        const nx = steps(sx), ny = steps(sy), nz = steps(sz);
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
          const fx = (i + 0.5) / nx, fy = (j + 0.5) / ny, fz = (k + 0.5) / nz;
          piece(x + box.minX + fx * sx, y + box.minY + fy * sy, z + box.minZ + fz * sz, fx - 0.5, fy - 0.5, fz - 0.5, tile, light);
        }
      }
    },
    chip({ x, y, z, nx, ny, nz, part }, id) {
      if (!particles.enabled) return;
      const box = part ?? targetBoxes(id)[0];
      if (!box) return;
      const spread = (min: number, max: number, side: number) =>
        side > 0 ? max + 0.05 : side < 0 ? min - 0.05 : between(min + 0.1 * (max - min), max - 0.1 * (max - min));
      const { tile, light } = material(id, x + nx, y + ny, z + nz);
      piece(x + spread(box.minX, box.maxX, nx), y + spread(box.minY, box.maxY, ny), z + spread(box.minZ, box.maxZ, nz),
        0, 0, 0, tile, light, 0.2, 0.6);
    },
    sprint({ x, y, z, width }, id) {
      if (!particles.enabled || id === B.AIR || blockDef(id).fluid) return;
      const { tile, light } = material(id, x, y + 0.5, z);
      piece(x + between(-0.5, 0.5) * width, y + 0.1, z + between(-0.5, 0.5) * width, 0, 1.5, 0, tile, light);
    },
    critical(target) { if (particles.enabled) emitters.push({ target, ticks: 3 }); },
    sweep({ x, y, z, width, height }, viewer) {
      if (!particles.enabled) return;
      const shade = between(0.6, 1);
      const dx = viewer.x - x, dz = viewer.z - z, near = (width / 2 + 0.4) / (Math.hypot(dx, dz) || 1);
      add({
        x: x + dx * near, y: y + height / 2, z: z + dz * near, life: 4 / TICK_RATE, size: 2, r: shade, g: shade, b: shade,
        u: atlasX(EFFECT_TILE.sweep), v: atlasY(EFFECT_TILE.sweep), crop: TILE, frames: SWEEP_FRAMES,
      });
    },
    crumbs(eye, yaw, pitch, itemId, count) {
      if (!particles.enabled) return;
      const tile = itemTile(itemId);
      const level = brightness(eye.x, eye.y, eye.z);
      for (let i = 0; i < count; i++) {
        // Espaço da cabeça: direita, cima e frente.
        const side = between(-0.15, 0.15), up = -between(0.3, 0.9), ahead = 0.6;
        const y = up * Math.cos(pitch) + ahead * Math.sin(pitch), forward = ahead * Math.cos(pitch) - up * Math.sin(pitch);
        piece(eye.x + side * Math.cos(yaw) - forward * Math.sin(yaw), eye.y + y, eye.z - side * Math.sin(yaw) - forward * Math.cos(yaw),
          0, 0.3, 0, tile, [level, level, level], 0.6, 0.8);
      }
    },
    emit(kind, x, y, z, count, arg) {
      if (kind === 'block') {
        // As plantas já soltam pedaços ao sumir do mundo, mesmo sem este aviso.
        if (!isPlant(arg)) particles.breakBlock(Math.floor(x), Math.floor(y), Math.floor(z), arg);
        return;
      }
      if (!particles.enabled) return;
      for (let i = 0; i < count; i++) {
        add({ x, y, z, vx: between(-2, 2), vy: between(0, 3), vz: between(-2, 2), life: between(0.5, 1.2), gravity: 12, fade: true,
          ...plain[kind]?.() });
      }
    },
    update(dt, camera, weather) {
      const ticks = Math.floor(clock + dt * TICK_RATE);
      clock = clock + dt * TICK_RATE - ticks;
      for (const emitter of emitters) for (let i = 0; i < ticks && emitter.ticks > 0; i++, emitter.ticks--) sparks(emitter.target);
      if (ticks) emitters.splice(0, emitters.length, ...emitters.filter(e => e.ticks > 0));
      if (weather && live.length < WEATHER_CAPACITY) {
        for (let i = 0; i < (weather === 1 ? 8 : 4); i++) fall(camera.position, weather === 2);
      }

      let n = 0;
      for (const p of live) {
        p.age += dt;
        if (p.age >= p.life) continue;
        move(p, dt);
        live[n] = p;
        position.setXYZ(n, p.x, p.y, p.z);
        const shade = p.fade ? 1 - p.age / p.life : 1;
        tint.setXYZ(n, p.r * shade, p.g * shade, p.b * shade);
        crop.setXYZW(n, p.u + Math.floor(p.age / p.life * p.frames) * TILE, p.v, p.crop, p.size);
        n++;
      }
      live.length = n;
      points.visible = n > 0;
      if (!n) return;
      for (const buffer of [position, tint, crop]) {
        buffer.clearUpdateRanges();
        buffer.addUpdateRange(0, n * buffer.itemSize);
        buffer.needsUpdate = true;
      }
      geometry.setDrawRange(0, n);
    },
  };
  return particles;
}

/** Plantas, tochas e plantações caem junto com o apoio, sem aviso de quebra do servidor. */
export function isPlant(id: number): boolean {
  const { render } = blockDef(id);
  return render === 'cross' || render === 'crop';
}
