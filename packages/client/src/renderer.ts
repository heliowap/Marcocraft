// Renderer: cena Three.js, shader de chunks customizado, céu, nuvens,
// partículas, seleção de bloco, rachaduras, entidades.

import * as THREE from 'three';
import { ClientWorld, chunkKey } from './world.js';
import { COLS, TILE } from './atlas-layout.js';
import { CHUNK_X, CHUNK_Y, dayLightFactor, sunAngle, clamp, lerp, BIOMES } from '@blocaria/shared';

// O worker compartilha um lote translúcido entre água, lava, gelo e vidro.
const WATER_UV = /* glsl */`
bool isWater(vec2 uv) {
  vec2 tile = floor(vec2(uv.x, 1.0 - uv.y) * ${COLS}.0);
  return tile.y * ${COLS}.0 + tile.x == 40.0; // tile 40
}`;

const VS = /* glsl */`
attribute vec3 acol;
attribute vec2 alight;
attribute float aao;
attribute vec2 auv;
varying vec2 vUv;
varying vec3 vCol;
varying vec2 vLight;
varying float vAo;
varying float vFog;
varying vec3 vSurface;
uniform float uTime;
uniform float uWave;    // ondulação de água (translúcido)
uniform float uWind;    // vento em folhas/plantas (cutout/cross)
${WATER_UV}
void main() {
  vec3 p = position;
  vec3 world = (modelMatrix * vec4(p, 1.0)).xyz;
  vSurface = world - cameraPosition;
  if (uWave > 0.5 && isWater(auv)) {
    p.y += sin(uTime * 1.6 + dot(world.xz, vec2(1.3, 0.8))) * 0.026;
  }
  if (uWind > 0.5) p.x += sin(uTime * 1.4 + position.y * 0.8 + position.z * 1.7) * 0.04 * auv.y;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vUv = auv;
  vCol = acol;
  vLight = alight;
  vAo = aao;
  vFog = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const FS = /* glsl */`
uniform sampler2D uAtlas;
uniform vec3 uFogColor;
uniform vec3 uZenith;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunStrength;
uniform float uWave;
uniform float uWind;
uniform float uTime;
uniform float uFogNear;
uniform float uFogFar;
uniform float uDay;      // 0..1 intensidade do sol
uniform vec3 uBlockLightColor;
uniform float uAlphaTest;
uniform float uOpacity;
uniform float uGamma;    // expoente da luz: 1 é o brilho padrão
uniform float uAo;       // 0 desliga a oclusão nos cantos
varying vec2 vUv;
varying vec3 vCol;
varying vec2 vLight;
varying float vAo;
varying float vFog;
varying vec3 vSurface;
${WATER_UV}
void main() {
  vec3 surfaceNormal = normalize(cross(dFdx(vSurface), dFdy(vSurface)));
  vec2 atlasUv = vUv;
  // Repete o tile por bloco sem subdividir as faces planas mescladas.
  if (uWind < 0.5 && uWave < 0.5) {
    vec3 world = vSurface + cameraPosition;
    vec2 plane = abs(surfaceNormal.y) > 0.5 ? world.xz
      : (abs(surfaceNormal.x) > 0.5 ? world.zy : world.xy);
    atlasUv = (floor(vUv * ${COLS}.0) + (0.5 + ${TILE - 1}.0 * fract(plane)) / ${TILE}.0) / ${COLS}.0;
  }
  vec4 tex = texture2D(uAtlas, atlasUv);
  if (tex.a < uAlphaTest) discard;
  float skyL = vLight.x / 15.0;
  float blkL = vLight.y / 15.0;
  float sun = max(dot(surfaceNormal, uSunDir), 0.0) * uSunStrength;
  vec3 lightRGB = vec3(0.09)
    + skyL * (uDay * vec3(0.68, 0.78, 0.92) + sun * uSunColor)
    + blkL * uBlockLightColor;
  lightRGB = pow(min(lightRGB, vec3(1.25)), vec3(uGamma));
  vec3 col = tex.rgb * vCol * lightRGB * mix(1.0, mix(0.60, 1.0, vAo / 3.0), uAo);
  // O atlas sRGB foi linearizado na amostragem. A neblina e o céu usam cores de tela.
  col = linearToOutputTexel(vec4(col, 1.0)).rgb;
  float alpha = tex.a * uOpacity;
  if (uWave > 0.5 && isWater(vUv)) {
    vec2 worldXZ = vSurface.xz + cameraPosition.xz;
    vec3 ripples = vec3(
      cos(dot(worldXZ, vec2(1.1, 0.7)) - uTime * 1.8), 0.0,
      sin(dot(worldXZ, vec2(-0.5, 1.4)) + uTime * 1.2));
    vec3 normalWater = normalize(surfaceNormal + 0.07 * ripples);
    vec3 eye = normalize(-vSurface);
    vec3 ray = reflect(-eye, normalWater);
    float openSky = smoothstep(0.28, 0.92, skyL);
    float grazing = pow(1.0 - clamp(dot(eye, normalWater), 0.0, 1.0), 4.0);
    vec3 reflected = mix(uFogColor, uZenith, pow(max(ray.y, 0.0), 0.55));
    float shimmer = pow(max(dot(ray, uSunDir), 0.0), 70.0) * uSunStrength;
    col = mix(col, reflected, openSky * (0.13 + 0.45 * grazing));
    col += uSunColor * shimmer * openSky * 0.35;
    alpha = mix(0.69, 0.89, grazing * openSky) * tex.a;
  }
  float f = smoothstep(uFogNear, uFogFar, vFog);
  gl_FragColor = vec4(mix(col, uFogColor, f), alpha);
  if (gl_FragColor.a < 0.01) discard;
}`;

const SKY_VS = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_Position.z = gl_Position.w; // fundo
}`;

const SKY_FS = /* glsl */`
uniform float uDay;       // 0 noite, 1 dia
uniform vec3 uSunDir;
uniform vec3 uHorizon;
uniform vec3 uZenith;
uniform vec3 uSunColor;
uniform float uSunVisibility;
uniform float uTime;
varying vec3 vDir;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  float sunDot = dot(d, uSunDir);
  vec3 col = mix(uHorizon, uZenith, pow(max(h, 0.0), 0.55));
  float halo = pow(max(sunDot, 0.0), 10.0) * uSunVisibility;
  col += uSunColor * halo * (0.14 + 0.20 * (1.0 - max(h, 0.0)));
  float disk = smoothstep(0.9993, 0.9997, sunDot);
  col = mix(col, vec3(1.0, 0.96, 0.82), disk * uSunVisibility);
  float moon = smoothstep(0.999, 0.99935, dot(d, -uSunDir));
  col = mix(col, vec3(0.74, 0.82, 0.94), moon * (1.0 - uDay) * smoothstep(-0.02, 0.03, h));
  // estrelas (visíveis à noite)
  if (uDay < 0.35 && h > 0.0) {
    vec2 sp = d.xz / (d.y + 0.5) * 220.0;
    float star = hash(floor(sp));
    if (star > 0.995) {
      float tw = 0.6 + 0.4 * sin(uTime * 2.0 + star * 40.0);
      col += vec3(0.9, 0.9, 1.0) * tw * (0.35 - uDay) / 0.35;
    }
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export interface ChunkMeshes {
  opaque: THREE.Mesh | null; cutout: THREE.Mesh | null; trans: THREE.Mesh | null; cross: THREE.Mesh | null;
}

interface Particle {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number; maxLife: number;
  r: number; g: number; b: number;
  size: number;
  gravity: number;
  kind: number; // 0 genérico, 1 chuva, 2 bolha, 3 fumaça, 4 coração, 5 explosão
}

export class Renderer {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  atlasTex: THREE.CanvasTexture;
  matOpaque: THREE.ShaderMaterial;
  matCutout: THREE.ShaderMaterial;
  matTrans: THREE.ShaderMaterial;
  matCross: THREE.ShaderMaterial;
  meshes = new Map<number, ChunkMeshes>();
  skyDome: THREE.Mesh;
  cloudMesh: THREE.Mesh;
  selectBox: THREE.LineSegments;
  crackMesh: THREE.Mesh;
  crackTex: THREE.CanvasTexture;
  crackCtx: CanvasRenderingContext2D;
  crackStage = -1;
  particles: Particle[] = [];
  particlePoints: THREE.Points;
  particleGeo: THREE.BufferGeometry;
  entityGroup = new THREE.Group();
  day = 1;
  fogColor = new THREE.Color();
  private readonly zenithColor = new THREE.Color();
  private readonly sunColor = new THREE.Color();
  breakOverlayPos = new THREE.Vector3();
  showSelect = false;
  crackCanvas: HTMLCanvasElement;

  /** Uniforme comum a todos os materiais de bloco: 1 liga a iluminação suave. */
  readonly smoothLighting = { value: 1 };
  private readonly lightGamma = { value: 1 };

  private readonly adaptive: boolean;
  private readonly maxRatio: number;
  private sampleMs = 0;
  private sampleFrames = 0;

  // Histerese para evitar oscilações. A resolução do HUD continua nativa.
  adjustResolution(ms: number): void {
    if (!this.adaptive || ms <= 0 || ms > 1500) return;
    this.sampleMs += ms;
    this.sampleFrames++;
    if (this.sampleMs < 1200 || this.sampleFrames < 4) return;
    const average = this.sampleMs / this.sampleFrames;
    this.sampleMs = this.sampleFrames = 0;
    const ratio = this.renderer.getPixelRatio();
    const next = average > 45 ? Math.max(Math.min(0.5, this.maxRatio), ratio - 0.25)
      : average < 19 ? Math.min(this.maxRatio, ratio + 0.125) : ratio;
    if (next !== ratio) this.renderer.setPixelRatio(next);
  }

  constructor(canvas: HTMLCanvasElement, atlasCanvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    const pxQ = Number(new URLSearchParams(location.search).get('px'));
    const pixelRatio = pxQ > 0 ? Math.min(2, pxQ) : Math.min(2, window.devicePixelRatio);
    this.adaptive = !(pxQ > 0);
    this.maxRatio = pixelRatio;
    this.renderer.setPixelRatio(pixelRatio);
    this.camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    this.camera.rotation.order = 'YXZ';

    this.atlasTex = new THREE.CanvasTexture(atlasCanvas);
    this.atlasTex.magFilter = THREE.NearestFilter;
    this.atlasTex.minFilter = THREE.NearestFilter;
    this.atlasTex.generateMipmaps = false;
    this.atlasTex.colorSpace = THREE.SRGBColorSpace;

    const mkMat = (extra: Partial<{ alphaTest: number; transparent: boolean; opacity: number; wave: number; wind: number }>) =>
      new THREE.ShaderMaterial({
        vertexShader: VS, fragmentShader: FS,
        uniforms: {
          uAtlas: { value: this.atlasTex },
          uFogColor: { value: this.fogColor },
          uZenith: { value: this.zenithColor },
          uSunColor: { value: this.sunColor },
          uSunDir: { value: this._sunDir },
          uSunStrength: { value: 0 },
          uFogNear: { value: 60 }, uFogFar: { value: 120 },
          uDay: { value: 1 },
          uBlockLightColor: { value: new THREE.Color(1.0, 0.78, 0.45) },
          uAlphaTest: { value: extra.alphaTest ?? 0 },
          uOpacity: { value: extra.opacity ?? 1 },
          uAo: this.smoothLighting,
          uGamma: this.lightGamma,
          uTime: { value: 0 },
          uWave: { value: extra.wave ?? 0 },
          uWind: { value: extra.wind ?? 0 },
        },
        transparent: extra.transparent ?? false,
        depthWrite: extra.transparent ? false : true,
        side: THREE.FrontSide,
      });
    this.matOpaque = mkMat({});
    this.matCutout = mkMat({ alphaTest: 0.4, wind: 1 });
    this.matTrans = mkMat({ transparent: true, opacity: 0.8, wave: 1 });
    this.matCross = mkMat({ alphaTest: 0.4, transparent: false, wind: 1 });
    this.matCross.side = THREE.DoubleSide;
    this.matCutout.side = THREE.DoubleSide;

    // céu
    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(600, 16, 12),
      new THREE.ShaderMaterial({
        vertexShader: SKY_VS, fragmentShader: SKY_FS,
        uniforms: {
          uDay: { value: 1 }, uTime: { value: 0 }, uSunVisibility: { value: 1 },
          uSunDir: { value: this._sunDir }, uHorizon: { value: this.fogColor },
          uZenith: { value: this.zenithColor }, uSunColor: { value: this.sunColor },
        },
        side: THREE.BackSide, depthWrite: false,
      }));
    this.skyDome.frustumCulled = false;
    this.scene.add(this.skyDome);

    // nuvens: camada plana com textura de blocos
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = 256; cloudCanvas.height = 256;
    const cctx = cloudCanvas.getContext('2d')!;
    const rr = (() => { let s = 12345; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const v = Math.sin(x * 0.5) * Math.cos(y * 0.4) + rr() * 0.9;
      if (v > 0.6) { cctx.fillStyle = 'rgba(255,255,255,0.85)'; cctx.fillRect(x * 8, y * 8, 8, 8); }
    }
    const cloudTex = new THREE.CanvasTexture(cloudCanvas);
    cloudTex.wrapS = cloudTex.wrapT = THREE.RepeatWrapping;
    cloudTex.repeat.set(4, 4);
    cloudTex.magFilter = THREE.NearestFilter;
    this.cloudMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2400, 2400),
      new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.55, depthWrite: false }));
    this.cloudMesh.rotation.x = -Math.PI / 2;
    this.cloudMesh.position.y = 118;
    this.scene.add(this.cloudMesh);

    // seleção
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.002, 1.002, 1.002));
    this.selectBox = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.7 }));
    this.selectBox.visible = false;
    this.scene.add(this.selectBox);

    // rachaduras
    this.crackCanvas = document.createElement('canvas');
    this.crackCanvas.width = 16; this.crackCanvas.height = 16;
    this.crackCtx = this.crackCanvas.getContext('2d')!;
    this.crackTex = new THREE.CanvasTexture(this.crackCanvas);
    this.crackTex.magFilter = THREE.NearestFilter;
    this.crackMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.004, 1.004, 1.004),
      new THREE.MeshBasicMaterial({ map: this.crackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.crackMesh.visible = false;
    this.scene.add(this.crackMesh);

    // partículas
    this.particleGeo = new THREE.BufferGeometry();
    this.particleGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 2048), 3));
    this.particleGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * 2048), 3));
    this.particleGeo.setAttribute('psize', new THREE.BufferAttribute(new Float32Array(2048), 1));
    const pMat = new THREE.PointsMaterial({ size: 0.15, vertexColors: true, transparent: true, sizeAttenuation: true });
    this.particlePoints = new THREE.Points(this.particleGeo, pMat);
    this.particlePoints.frustumCulled = false;
    this.scene.add(this.particlePoints);

    this.scene.add(this.entityGroup);
    this.resize();
  }

  resize(): void {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setFogDist(viewDist: number): void {
    const far = Math.min(300, viewDist * 16);
    for (const m of [this.matOpaque, this.matCutout, this.matTrans, this.matCross]) {
      m.uniforms.uFogNear.value = far * 0.55;
      m.uniforms.uFogFar.value = far * 0.95;
    }
  }

  applyMesh(cx: number, cz: number, parts: Record<'opaque' | 'cutout' | 'trans' | 'cross', { pos: Float32Array; uv: Float32Array; col: Float32Array; light: Float32Array; ao: Float32Array; idx: Uint32Array }>): void {
    const k = chunkKey(cx, cz);
    const old = this.meshes.get(k);
    if (old) for (const m of Object.values(old)) { if (!m) continue; this.scene.remove(m); m.geometry.dispose(); }
    const mk = (g: { pos: Float32Array; uv: Float32Array; col: Float32Array; light: Float32Array; ao: Float32Array; idx: Uint32Array }, mat: THREE.Material): THREE.Mesh | null => {
      if (g.pos.length === 0) return null; // parte vazia não vira draw call
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(g.pos, 3));
      geo.setAttribute('auv', new THREE.BufferAttribute(g.uv, 2));
      geo.setAttribute('acol', new THREE.BufferAttribute(g.col, 3));
      geo.setAttribute('alight', new THREE.BufferAttribute(g.light, 2));
      geo.setAttribute('aao', new THREE.BufferAttribute(g.ao, 1));
      geo.setIndex(new THREE.BufferAttribute(g.idx, 1));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cx * CHUNK_X, 0, cz * CHUNK_X);
      return mesh;
    };
    const cm: ChunkMeshes = {
      opaque: mk(parts.opaque, this.matOpaque),
      cutout: mk(parts.cutout, this.matCutout),
      trans: mk(parts.trans, this.matTrans),
      cross: mk(parts.cross, this.matCross),
    };
    if (cm.trans) cm.trans.renderOrder = 10;
    this.meshes.set(k, cm);
    for (const m of Object.values(cm)) if (m) this.scene.add(m);
  }

  removeMesh(cx: number, cz: number): void {
    const k = chunkKey(cx, cz);
    const m = this.meshes.get(k);
    if (m) {
      for (const mm of Object.values(m)) { if (!mm) continue; this.scene.remove(mm); mm.geometry.dispose(); }
      this.meshes.delete(k);
    }
  }

  setCrack(x: number, y: number, z: number, stage: number): void {
    this.crackMesh.position.set(x + 0.5, y + 0.5, z + 0.5);
    this.crackMesh.visible = stage >= 0;
    if (stage !== this.crackStage) {
      this.crackStage = stage;
      const c = this.crackCtx;
      c.clearRect(0, 0, 16, 16);
      c.fillStyle = 'rgba(0,0,0,0.8)';
      const lines = stage + 1;
      let s = 1337 + stage * 7;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let i = 0; i < lines * 3; i++) {
        const x0 = rnd() * 16, y0 = rnd() * 16;
        for (let j = 0; j < 4; j++) c.fillRect(x0 + j * (rnd() - 0.5) * 4, y0 + j, 1, 1.5);
      }
      this.crackTex.needsUpdate = true;
    }
  }

  spawnParticles(x: number, y: number, z: number, kind: string, count: number, arg = 0): void {
    for (let i = 0; i < count && this.particles.length < 2000; i++) {
      const p: Particle = {
        x, y, z, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 3, vz: (Math.random() - 0.5) * 4,
        life: 0, maxLife: 0.5 + Math.random() * 0.7,
        r: 1, g: 1, b: 1, size: 1, gravity: 12, kind: 0,
      };
      if (kind === 'block') {
        // cor média do tile do bloco
        const t = arg;
        const h = (t * 2654435761) >>> 0;
        p.r = ((h >> 16) & 255) / 255 * 0.7 + 0.3;
        p.g = ((h >> 8) & 255) / 255 * 0.7 + 0.3;
        p.b = (h & 255) / 255 * 0.7 + 0.3;
      } else if (kind === 'explosion') {
        p.r = 1; p.g = 0.6; p.b = 0.15;
        p.vx *= 3; p.vz *= 3; p.vy *= 2.5;
        p.maxLife = 0.8 + Math.random() * 0.6;
      } else if (kind === 'smoke') {
        p.r = p.g = p.b = 0.25; p.gravity = -1.5; p.maxLife = 1.2;
      } else if (kind === 'heart') {
        p.r = 1; p.g = 0.3; p.b = 0.45; p.gravity = -2;
      } else if (kind === 'bubble') {
        p.r = 0.4; p.g = 0.6; p.b = 0.9; p.gravity = -4;
      } else if (kind === 'rain') {
        p.r = 0.5; p.g = 0.65; p.b = 0.9; p.gravity = 0; p.vy = -18; p.maxLife = 1.5;
      } else if (kind === 'torch') {
        p.r = 1; p.g = 0.75; p.b = 0.2; p.gravity = -2; p.vx *= 0.1; p.vz *= 0.1; p.maxLife = 0.4;
      } else if (kind === 'snow') {
        p.r = p.g = p.b = 0.95; p.gravity = 0; p.vy = -3; p.maxLife = 2;
      }
      this.particles.push(p);
    }
  }

  /** Brilho das Opções, de 0 a 1. Em 0,5 a luz fica como foi calculada. */
  setBrightness(value: number): void { this.lightGamma.value = 2 ** (0.5 - value); }

  private _sunDir = new THREE.Vector3();

  updateParticles(dt: number, camX: number, camZ: number, weather: number): void {
    // chuva ao redor da câmera
    if (weather === 1 && this.particles.length < 1500) {
      for (let i = 0; i < 8; i++) {
        this.spawnParticles(camX + (Math.random() - 0.5) * 40, this.camera.position.y + 12, camZ + (Math.random() - 0.5) * 40, 'rain', 1);
      }
    } else if (weather === 2) {
      for (let i = 0; i < 4; i++) {
        this.spawnParticles(camX + (Math.random() - 0.5) * 40, this.camera.position.y + 12, camZ + (Math.random() - 0.5) * 40, 'snow', 1);
      }
    }
    const pos = this.particleGeo.getAttribute('position') as THREE.BufferAttribute;
    const col = this.particleGeo.getAttribute('color') as THREE.BufferAttribute;
    let n = 0;
    const arr = this.particles;
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      p.life += dt;
      if (p.life >= p.maxLife) continue; // compacta por swap — sem splice
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      arr[n] = p;
      if (n < 2048) {
        pos.setXYZ(n, p.x, p.y, p.z);
        const fade = 1 - p.life / p.maxLife;
        col.setXYZ(n, p.r * fade, p.g * fade, p.b * fade);
      }
      n++;
    }
    arr.length = n;
    pos.needsUpdate = true; col.needsUpdate = true;
    this.particleGeo.setDrawRange(0, Math.min(n, 2048));
  }

  /** Atualiza céu/luz do dia/clima. sunPitch 0=horizonte leste. */
  updateSky(worldTicks: number, camPos: THREE.Vector3, weather: number): void {
    const day = dayLightFactor(worldTicks);
    this.day = day;
    const sa = sunAngle(worldTicks);
    // sol nasce no Leste (+X), se põe no Oeste (-X): direção do sol
    const sunDir = this._sunDir.set(Math.cos(sa), Math.sin(sa), 0).normalize();
    const skyMat = this.skyDome.material as THREE.ShaderMaterial;
    const overcast = weather > 0 ? 0.65 : 0;
    const daylight = clamp((sunDir.y + 0.17) / 0.55, 0, 1);
    const twilight = (1 - clamp(Math.abs(sunDir.y) / 0.32, 0, 1)) * (1 - overcast);
    const sunStrength = clamp((sunDir.y + 0.02) / 0.28, 0, 1) * (1 - overcast);
    const nowS = performance.now() / 1000;

    this.fogColor.setRGB(
      lerp(0.043, 0.68 - overcast * 0.21, daylight) + twilight * 0.19,
      lerp(0.058, 0.79 - overcast * 0.28, daylight) + twilight * 0.045,
      lerp(0.099, 0.87 - overcast * 0.30, daylight) - twilight * 0.035,
    );
    this.zenithColor.setRGB(
      lerp(0.018, 0.23 + overcast * 0.13, daylight),
      lerp(0.026, 0.46 - overcast * 0.14, daylight),
      lerp(0.065, 0.73 - overcast * 0.40, daylight),
    );
    this.sunColor.setRGB(1, lerp(0.97, 0.64, twilight), lerp(0.89, 0.40, twilight));
    skyMat.uniforms.uDay.value = daylight;
    skyMat.uniforms.uSunVisibility.value = (1 - overcast) * clamp((sunDir.y + 0.055) / 0.07, 0, 1);
    skyMat.uniforms.uTime.value = nowS;
    this.skyDome.position.copy(camPos);

    for (const m of [this.matOpaque, this.matCutout, this.matTrans, this.matCross]) {
      m.uniforms.uDay.value = day * (1 - overcast * 0.28);
      m.uniforms.uSunStrength.value = 0.44 * sunStrength;
      m.uniforms.uTime.value = nowS;
    }
    this.cloudMesh.position.x = camPos.x + (nowS * 1.5) % 2400;
    this.cloudMesh.position.z = camPos.z;
    const clouds = this.cloudMesh.material as THREE.MeshBasicMaterial;
    clouds.color.copy(this.fogColor).lerp(this.sunColor, daylight * (1 - overcast) * 0.38);
    clouds.opacity = lerp(0.30, 0.55, daylight) + overcast * 0.12;
  }

  render(): void { this.renderer.render(this.scene, this.camera); }
}
