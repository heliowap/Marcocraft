// Renderer: cena Three.js, shader de chunks customizado, céu, nuvens,
// grupo das entidades e as duas passadas do quadro.

import * as THREE from 'three';
import { ClientWorld, chunkKey } from './world.js';
import { COLS, TILE } from './atlas-layout.js';
import { POSITION_SCALE, type PackedGeometry } from './mesh-pack.js';
import { CHUNK_X, CHUNK_Y, dayLightFactor, sunAngle, clamp, lerp, BIOMES } from '@marcocraft/shared';

// O worker compartilha um lote translúcido entre água, lava, gelo e vidro.
const WATER_UV = /* glsl */`
bool isWater(vec2 uv) {
  vec2 tile = floor(vec2(uv.x, 1.0 - uv.y) * ${COLS}.0);
  return tile.y * ${COLS}.0 + tile.x == 40.0; // tile 40
}`;

const VS = /* glsl */`
attribute vec4 aplace; // x, y, z em frações de bloco e oclusão
attribute vec4 atint;  // cor e, em w, luz do céu × 16 + luz de bloco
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
  vec3 p = aplace.xyz / ${POSITION_SCALE}.0;
  vec3 local = p;
  vec3 world = (modelMatrix * vec4(p, 1.0)).xyz;
  vSurface = world - cameraPosition;
  if (uWave > 0.5 && isWater(auv)) {
    p.y += sin(uTime * 1.6 + dot(world.xz, vec2(1.3, 0.8))) * 0.026;
  }
  if (uWind > 0.5) p.x += sin(uTime * 1.4 + local.y * 0.8 + local.z * 1.7) * 0.04 * auv.y;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vUv = auv;
  vCol = atint.rgb;
  float light = floor(atint.w * 255.0 + 0.5);
  vLight = vec2(floor(light / 16.0), mod(light, 16.0));
  vAo = aplace.w;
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
  // Medido contra o teto: acima de 1, um expoente maior clarearia em vez de escurecer.
  lightRGB = 1.25 * pow(min(lightRGB / 1.25, vec3(1.0)), vec3(uGamma));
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
uniform float uStorm;     // 0 limpo, 1 chuva/neve
varying vec3 vDir;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// Cratera pequena e estável, no disco unitário da Lua: fundo escuro e borda iluminada.
float crater(vec2 q, vec2 c, float r) {
  float d = length(q - c) / r;
  float bowl = 1.0 - smoothstep(0.55, 1.0, d);
  float rim = smoothstep(0.72, 1.0, d) * (1.0 - smoothstep(1.0, 1.28, d));
  return -0.22 * bowl + 0.14 * rim;
}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  float sunDot = dot(d, uSunDir);
  float moonDot = dot(d, -uSunDir);
  vec3 col = mix(uHorizon, uZenith, pow(max(h, 0.0), 0.55));

  // Discos geométricos, independentes da opacidade do crepúsculo.
  float SUN_COS = 0.99925;
  float MOON_COS = 0.9990;
  float sunEdge = max(fwidth(sunDot) * 1.25, 1e-5);
  float moonEdge = max(fwidth(moonDot) * 1.25, 1e-5);
  float sunGeom = smoothstep(SUN_COS - sunEdge, SUN_COS + sunEdge, sunDot);
  float moonGeom = smoothstep(MOON_COS - moonEdge, MOON_COS + moonEdge, moonDot);
  float celestialMask = (1.0 - sunGeom) * (1.0 - moonGeom);

  // Estrelas primeiro: ficam atrás dos discos geométricos (inclusive com a Lua parcial no crepúsculo),
  // tênues perto do horizonte e sob chuva/neve.
  float night = 1.0 - smoothstep(0.0, 0.35, uDay);
  if (night > 0.001 && h > 0.0 && celestialMask > 0.001) {
    vec2 sp = d.xz / (d.y + 0.5) * 220.0;
    float star = hash(floor(sp));
    if (star > 0.995) {
      float tw = 0.6 + 0.4 * sin(uTime * 2.0 + star * 40.0);
      float horizonFade = smoothstep(0.0, 0.28, h);
      col += vec3(0.9, 0.9, 1.0) * tw * night * horizonFade * (1.0 - uStorm) * celestialMask * 0.9;
    }
  }

  // Sol: núcleo mais luminoso, halo gradual e contido, tons quentes perto do horizonte.
  float sunUp = max(sunDot, 0.0);
  float horizonWarm = 1.0 - smoothstep(0.0, 0.55, abs(uSunDir.y));
  if (uSunVisibility > 0.001 && sunUp > 0.0) {
    float wide = pow(sunUp, 6.0);
    float midHalo = pow(sunUp, 36.0);
    float nearHalo = pow(sunUp, 300.0);
    vec3 warm = mix(vec3(1.0, 0.92, 0.78), uSunColor, 0.45 + 0.35 * horizonWarm);
    col += warm * uSunVisibility * (0.035 * wide + 0.085 * midHalo + 0.18 * nearHalo) * (1.0 + 0.25 * horizonWarm);
  }
  float sunDisc = sunGeom * uSunVisibility;
  if (sunDisc > 0.0) {
    float radial = clamp((sunDot - SUN_COS) / (1.0 - SUN_COS), 0.0, 1.0);
    vec3 sunEdgeColor = mix(vec3(1.0, 0.78, 0.38), uSunColor, 0.4);
    vec3 sunCoreColor = vec3(1.0, 0.99, 0.94);
    vec3 sunColor = mix(sunEdgeColor, sunCoreColor, smoothstep(0.10, 0.72, radial));
    col = mix(col, sunColor, sunDisc);
  }

  // Lua: disco antisserrilhado, volume esférico, manchas e crateras estáveis, sem textura externa.
  float moonVisible = (1.0 - smoothstep(0.01, 0.25, uDay)) * (1.0 - 0.65 * uStorm) * smoothstep(-0.02, 0.04, h);
  if (moonVisible > 0.001 && moonDot > 0.99) {
    // Referencial contínuo: o Sol e a Lua correm no plano XY, então o eixo Z é sempre perpendicular
    // e o quadro não degenera nem gira ao atravessar o zênite ou o horizonte.
    vec3 moonDir = -uSunDir;
    vec3 right = normalize(cross(vec3(0.0, 0.0, 1.0), moonDir));
    vec3 up = cross(moonDir, right);
    float disc = moonGeom * moonVisible;
    if (disc > 0.0) {
      float sinR = sqrt(max(1.0 - MOON_COS * MOON_COS, 1e-6));
      vec2 q = vec2(dot(d, right), dot(d, up)) / sinR;
      float r2 = dot(q, q);
      vec3 n = vec3(q, sqrt(max(0.0, 1.0 - r2)));
      float maria = sin(q.x * 3.4 + q.y * 1.7) * 0.5 + 0.5;
      maria = smoothstep(0.35, 0.85, maria + 0.25 * sin(q.x * 6.0 - q.y * 4.0));
      vec3 albedo = mix(vec3(0.78, 0.84, 0.94), vec3(0.52, 0.58, 0.72), maria * 0.55);
      float marks = crater(q, vec2(-0.32, 0.28), 0.16) + crater(q, vec2(0.28, 0.18), 0.12)
        + crater(q, vec2(0.05, -0.36), 0.10) + crater(q, vec2(-0.12, -0.08), 0.065);
      vec3 lightDir = normalize(vec3(-0.45, 0.55, 0.72));
      float ndl = clamp(dot(n, lightDir) * 0.5 + 0.5, 0.0, 1.0);
      float limb = 0.55 + 0.45 * n.z;
      float shade = clamp((0.50 + 0.55 * ndl) * limb + marks * (0.55 + 0.45 * n.z), 0.08, 1.30);
      vec3 moonColor = albedo * shade * 0.68;
      col = mix(col, moonColor, disc);
    }
  }

  gl_FragColor = vec4(col, 1.0);
}`;

export interface ChunkMeshes {
  opaque: THREE.Mesh | null; cutout: THREE.Mesh | null; trans: THREE.Mesh | null; cross: THREE.Mesh | null;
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
  entityGroup = new THREE.Group();
  day = 1;
  fogColor = new THREE.Color();
  private readonly zenithColor = new THREE.Color();
  private readonly sunColor = new THREE.Color();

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
    // As contagens somam as duas passadas de `render`.
    this.renderer.info.autoReset = false;
    this.camera = new THREE.PerspectiveCamera(70, 1, 0.05, 1000);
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
          uDay: { value: 1 }, uTime: { value: 0 }, uSunVisibility: { value: 1 }, uStorm: { value: 0 },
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

  applyMesh(cx: number, cz: number, parts: Record<'opaque' | 'cutout' | 'trans' | 'cross', PackedGeometry>): void {
    const k = chunkKey(cx, cz);
    const old = this.meshes.get(k);
    if (old) for (const m of Object.values(old)) { if (!m) continue; this.scene.remove(m); m.geometry.dispose(); }
    const mk = (g: PackedGeometry, mat: THREE.Material): THREE.Mesh | null => {
      if (g.idx.length === 0) return null; // parte vazia não vira draw call
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('aplace', new THREE.BufferAttribute(g.place, 4));
      geo.setAttribute('auv', new THREE.BufferAttribute(g.uv, 2, true));
      geo.setAttribute('atint', new THREE.BufferAttribute(g.tint, 4, true));
      // Sem «position», o descarte fora da câmera precisa da esfera pronta. A folga cobre vento e ondas.
      const half = (g.high - g.low) / 2;
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(CHUNK_X / 2, g.low + half, CHUNK_X / 2), Math.hypot(CHUNK_X / 2, half, CHUNK_X / 2) + 0.2);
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

  /** Brilho das Opções, de 0 a 1. Em 0,5 a luz fica como foi calculada. */
  setBrightness(value: number): void { this.lightGamma.value = 2 ** (0.5 - value); }

  private _sunDir = new THREE.Vector3();

  /** Atualiza céu/luz do dia/clima. sunPitch 0=horizonte leste. */
  updateSky(worldTicks: number, camPos: THREE.Vector3, weather: number): void {
    const day = dayLightFactor(worldTicks);
    this.day = day;
    const sa = sunAngle(worldTicks);
    // sol nasce no Leste (+X), se põe no Oeste (-X): direção do sol
    const sunDir = this._sunDir.set(Math.cos(sa), Math.sin(sa), 0).normalize();
    const skyMat = this.skyDome.material as THREE.ShaderMaterial;
    const smooth = (value: number) => {
      const t = clamp(value, 0, 1);
      return t * t * (3 - 2 * t);
    };
    const overcast = weather > 0 ? 0.65 : 0;
    const storm = weather > 0 ? 1 : 0;
    const daylight = smooth((sunDir.y + 0.17) / 0.55);
    const twilight = (1 - smooth(Math.abs(sunDir.y) / 0.55)) * (1 - overcast);
    const sunStrength = smooth((sunDir.y + 0.02) / 0.28) * (1 - overcast);
    const nowS = performance.now() / 1000;

    this.fogColor.setRGB(
      lerp(0.043, 0.68 - overcast * 0.21, daylight) + twilight * 0.28,
      lerp(0.058, 0.79 - overcast * 0.28, daylight) + twilight * 0.075,
      Math.max(0.02, lerp(0.099, 0.87 - overcast * 0.30, daylight) - twilight * 0.16),
    );
    this.zenithColor.setRGB(
      lerp(0.018, 0.23 + overcast * 0.13, daylight),
      lerp(0.026, 0.46 - overcast * 0.14, daylight),
      lerp(0.065, 0.73 - overcast * 0.40, daylight),
    );
    this.sunColor.setRGB(1, lerp(0.96, 0.52, twilight), lerp(0.88, 0.26, twilight));
    skyMat.uniforms.uDay.value = daylight;
    skyMat.uniforms.uSunVisibility.value = (1 - overcast) * smooth((sunDir.y + 0.055) / 0.07);
    skyMat.uniforms.uTime.value = nowS;
    skyMat.uniforms.uStorm.value = storm;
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

  /** Desenha o mundo e, por cima dele, a mão. */
  render(hand?: { readonly scene: THREE.Scene; readonly camera: THREE.Camera; readonly visible: boolean } | null): void {
    this.renderer.info.reset();
    this.renderer.render(this.scene, this.camera);
    if (!hand?.visible) return;
    this.renderer.autoClear = false;
    this.renderer.clearDepth();
    this.renderer.render(hand.scene, hand.camera);
    this.renderer.autoClear = true;
  }
}
