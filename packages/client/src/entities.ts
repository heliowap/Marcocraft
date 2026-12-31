// Render de entidades: modelos de cubos hierárquicos p/ mobs e jogadores,
// nametags, item drops, orbes de XP, interpolação de 100ms.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { type BoxPart, MobDef, MOBS, MOB, TICK_RATE, PLAYER_HEIGHT, PLAYER_SNEAK_HEIGHT, PLAYER_SWIM_HEIGHT, PLAYER_WIDTH, PLAYER_EYE, ENTITY_RIDDEN, blockDef, entityAABB, speciesByKind, speciesModelMeta, fallbackModelSpec, type AABB, type SpeciesModelSpec } from '@marcocraft/shared';
import { ClientWorld } from './world.js';
import { EntitySnap } from './net.js';
import { aurora } from './aurora.js';
import { Gait, crumbsDue } from './body-motion.js';
import { DroppedItem } from './dropped-item.js';
import { ATLAS_SIZE, TILE, atlasX, atlasY } from './atlas-layout.js';
import { atlasMaterial } from './item-model.js';
import { approach } from './view-effects.js';
import type { Particles } from './particles.js';
import { PlayerBody } from './player-body.js';
import { LitMaterials, disposeModel, ivory, midnight, tileMaterial, voxel, voxelPart, type Voxel } from './voxels.js';
import { buildSpeciesMobModel, type CreatureModel } from './species/render.js';
import { loadSpeciesModel } from './species/loader.js';
import { speciesPortrait } from './species/portrait.js';

type MobModel = CreatureModel;
type AuroraCreature = {
  body: Voxel[];
  wing?: Voxel[];
  head?: { y: number; z: number; boxes: Voxel[] };
  feet?: { x: number; z: number; h: number; w: number; color: string; tip: string };
  limbs?: Voxel[];
  tail?: { y: number; z: number; boxes: Voxel[] };
};

const mirror = (x: number, y: number, z: number, w: number, h: number, d: number, color: string): Voxel[] => [
  voxel(-x, y, z, w, h, d, color), voxel(x, y, z, w, h, d, color),
];
const eyes = (x: number, y: number, z: number, size = 0.067): Voxel[] => [
  ...mirror(x, y, z, size, size * 1.2, 0.024, midnight),
  ...mirror(x + 0.01, y + size * 0.23, z - 0.016, size * 0.35, size * 0.35, 0.012, '#fff8e1'),
];

// Adaptação voxel das referências fornecidas. Os IDs e a física continuam no servidor.
const yellow = '#ffdc21', red = '#f13928', blue = '#2861b8';
function bulb(flower: boolean): AuroraCreature {
  const skin = flower ? '#45a6a4' : '#72d6b7', spot = '#227b74';
  return {
    body: [voxel(0,.47,.06,.82,.49,.98,skin), ...mirror(.41,.5,.2,.03,.14,.19,spot),
      voxel(0,.77,.15,.71,.32,.68,'#39804a'),
      ...(flower ? [voxel(0,1,.15,.23,.47,.23,'#925844'),
        voxel(0,1.15,.15,1.14,.16,.47,'#ea556b'), voxel(0,1.16,.15,.45,.18,1.05,'#ff7981'),
        voxel(0,1.3,.15,.31,.2,.32,'#f4c036'), ...mirror(.46,.86,.13,.46,.12,.53,'#68b53d')]
        : [voxel(0,.99,.15,.5,.21,.48,'#6eb944'),voxel(0,1.14,.15,.24,.12,.25,'#96d957')])],
    head: { y:.58,z:-.48,boxes:[voxel(0,0,0,.76,.49,.48,skin),
      ...mirror(.29,.26,0,.17,.2,.19,skin), ...mirror(.21,.04,-.25,.15,.17,.04,ivory),
      ...mirror(.19,.04,-.28,.083,.15,.03,'#ae2b45'),...mirror(.17,.078,-.3,.035,.046,.015,ivory),
      voxel(-.03,.145,-.25,.17,.09,.03,spot),voxel(0,-.11,-.25,.32,.023,.02,midnight),
      ...mirror(.14,-.138,-.26,.043,.05,.035,ivory)] },
    feet:{x:.27,z:.3,h:.32,w:.2,color:skin,tip:ivory},
  };
}

function flame(evolved: boolean): AuroraCreature {
  const skin = evolved ? '#d94333' : '#fa9337';
  return {
    body:[voxel(0,.54,0,.46,.61,.42,skin),voxel(0,.51,-.2,.32,.47,.08,'#ffe29b')],
    limbs:mirror(.29,.64,-.08,.15,.33,.18,skin),
    head:{y:.99,z:-.06,boxes:[voxel(0,0,0,.55,.48,.47,skin),
      voxel(0,-.11,-.23,.44,.18,.22,skin), ...eyes(.16,.04,-.244,.082),
      voxel(0,-.138,-.345,.28,.026,.016,'#842735'),
      ...(evolved ? [voxel(0,.25,.12,.15,.22,.2,skin),...mirror(.13,-.16,-.34,.04,.065,.03,ivory)] : [])]},
    feet:{x:.15,z:0,h:.31,w:.17,color:skin,tip:ivory},
    tail:{y:.36,z:.17,boxes:[voxel(0,0,.16,.16,.16,.42,skin),voxel(0,.12,.37,.14,.29,.14,skin),
      voxel(0,.33,.38,.21,.23,.18,red),voxel(.03,.49,.38,.11,.16,.11,'#ff8313'),
      voxel(0,.31,.38,.12,.17,.2,yellow)]},
  };
}

function turtle(cannons: boolean): AuroraCreature {
  const skin = cannons ? blue : '#78cde7';
  return {
    body:[voxel(0,.59,0,.69,.69,.55,ivory),voxel(0,.59,.18,.62,.64,.47,'#965332'),
      voxel(0,.58,-.25,.56,.57,.12,'#f1cd86'),voxel(0,.57,-.315,.56,.028,.02,'#bc8f55'),
      ...(cannons ? [...mirror(.35,1.04,.04,.18,.19,.77,'#c7d6e2'),...mirror(.35,1.04,-.35,.12,.12,.025,midnight)] : [])],
    head:{y:1.04,z:-.18,boxes:[voxel(0,0,0,.53,.44,.45,skin),...eyes(.155,.04,-.23,.095),
      voxel(0,-.113,-.228,.25,.035,.021,'#793953'), ...(cannons ? mirror(.2,.22,0,.12,.16,.14,skin) : [])]},
    limbs:mirror(.4,.61,-.08,.19,.35,.24,skin),
    feet:{x:.2,z:0,h:.35,w:.21,color:skin,tip:skin},
    tail:{y:.44,z:.39,boxes:[voxel(0,0,.1,.18,.16,.31,skin),voxel(0,.13,.21,.22,.21,.21,skin)]},
  };
}

// O pivô de cada asa fica no ombro. As duas silhuetas usam a mesma altura de sela.
function dragon(zekrom: boolean): AuroraCreature {
  const scales = zekrom ? '#333747' : '#eb792c';
  const ridge = zekrom ? '#555c70' : '#ff9b43';
  const belly = zekrom ? '#1b1c29' : '#ffe49c';
  const edge = zekrom ? '#181b27' : '#b44c23';
  const membrane = zekrom ? '#303446' : '#137889';
  const wing = [
    voxel(.27,.17,.02,.59,.16,.27,scales),
    voxel(.73,.35,.01,.46,.14,.29,ridge),
    voxel(1.13,.51,.02,.43,.14,.25,scales),
    voxel(1.46,.44,.04,.29,.13,.24,edge),
    voxel(1.68,.29,.06,.2,.16,.23,edge),
    voxel(.39,.06,.33,.47,.09,.58,membrane),
    voxel(.79,.21,.41,.42,.11,.81,membrane),
    voxel(1.2,.35,.55,.43,.11,1.02,membrane),
    voxel(1.5,.27,.38,.26,.1,.65,membrane),
    voxel(.95,.28,.48,.075,.12,.98,scales),
    voxel(1.44,.31,.49,.076,.14,.92,scales),
    ...(zekrom ? [voxel(1.33,.39,1.21,.28,.15,.52,edge),voxel(.78,.23,1.01,.21,.17,.49,edge),
      voxel(1.53,.31,.84,.055,.05,.58,'#62c5ee')] : [voxel(1.21,.61,-.04,.1,.16,.11,ivory)]),
  ];
  return {
    body: [voxel(0,.73,0,.88,.78,1.42,scales), voxel(0,.56,-.15,.72,.64,1.28,belly),
      voxel(0,1.04,-.53,.6,.63,.58,scales), voxel(0,1.31,-.73,.47,.5,.47,ridge),
      voxel(0,1.13,-.9,.33,.44,.18,belly), ...mirror(.46,.615,.31,.38,.51,.53,scales),
      ...mirror(.54,.87,-.45,.27,.31,.38,ridge), ...mirror(.63,.66,-.68,.23,.39,.27,scales),
      ...mirror(.64,.47,-.79,.18,.14,.25,ivory), voxel(0,1.105,.07,.59,.09,.61,'#593629')],
    wing,
    feet:{x:.46,z:0,h:.41,w:.28,color:scales,tip:ivory},
    head:{y:1.58,z:-.94,boxes:[voxel(0,0,0,.57,.45,.59,scales),
      voxel(0,-.08,-.33,.47,.23,.43,ridge),voxel(0,-.151,-.43,.48,.045,.25,edge),
      ...mirror(.17,.056,-.298,.145,.105,.045,ivory),
      ...mirror(.15,.057,-.326,.069,.088,.027,zekrom?'#e0233f':'#2481ab'),
      ...mirror(.15,.127,-.31,.19,.048,.07,scales),...mirror(.13,-.012,-.54,.04,.043,.028,edge),
      ...mirror(.18,-.17,-.489,.05,.094,.063,ivory),
      ...(zekrom ? [voxel(0,.206,.17,.21,.22,.61,ridge),voxel(0,.33,.48,.15,.15,.4,edge),
        ...mirror(.306,.087,.12,.12,.17,.55,edge)] :
        [...mirror(.194,.217,.19,.114,.235,.156,scales),...mirror(.194,.347,.259,.093,.111,.141,ridge)])]},
    tail:{y:.7,z:.61,boxes:zekrom ? [
      voxel(0,0,.26,.38,.34,.66,edge),voxel(0,.05,.74,.66,.64,.73,ridge),
      voxel(0,.05,.86,.73,.7,.15,'#39b8ef'),voxel(0,.05,1.11,.58,.55,.4,edge),
      voxel(0,.05,1.34,.35,.36,.15,'#2897cd'),voxel(0,.05,1.43,.19,.19,.09,'#91f6ff'),
      ...mirror(.31,.19,.66,.12,.41,.65,scales)] : [
      voxel(0,-.04,.23,.39,.33,.64,scales),voxel(0,-.11,.72,.25,.23,.51,ridge),
      voxel(0,.04,1.03,.16,.39,.24,scales),voxel(0,.35,1.05,.29,.4,.31,'#f14316'),
      voxel(.05,.6,1.05,.16,.23,.17,'#ff8c15'),voxel(0,.36,1.05,.17,.27,.33,yellow)]},
  };
}

const auroraCreatures: Partial<Record<number, AuroraCreature>> = {
  [MOB.VUVU]: {
    body:[voxel(0,.43,0,.54,.57,.45,yellow),...mirror(.29,.46,-.14,.15,.31,.19,yellow),
      ...[.32,.47].map(y => voxel(0,y,.223,.43,.064,.021,'#985229'))],
    head:{y:.91,z:-.055,boxes:[voxel(0,0,0,.73,.56,.51,yellow),
      ...mirror(.23,.33,0,.14,.22,.14,yellow),...mirror(.31,.48,0,.14,.2,.14,yellow),
      ...mirror(.38,.625,0,.12,.16,.13,midnight),...mirror(.414,.719,0,.07,.07,.1,midnight),
      ...eyes(.16,.052,-.261,.091),...mirror(.278,-.082,-.26,.132,.132,.035,red),
      voxel(0,-.023,-.27,.046,.027,.025,midnight),voxel(0,-.115,-.266,.136,.093,.025,'#942635'),
      voxel(0,-.146,-.281,.095,.048,.012,'#ff8692')]},
    feet:{x:.16,z:0,h:.18,w:.15,color:yellow,tip:yellow},
    tail:{y:.26,z:.21,boxes:[voxel(.15,.02,.08,.32,.085,.12,'#8f4425'),
      voxel(.29,.115,.08,.105,.21,.13,'#a95b26'),voxel(.406,.22,.08,.34,.13,.13,yellow),
      voxel(.5,.36,.08,.15,.24,.13,yellow),voxel(.635,.53,.08,.37,.21,.14,yellow)]},
  },
  [MOB.BUVANA]: bulb(false), [MOB.CAPIVARA]: bulb(true),
  [MOB.PINPIM]: flame(false), [MOB.PORCAO]: flame(true),
  [MOB.FOFAO]: turtle(false), [MOB.GELURSO]: turtle(true),
  [MOB.LAMBARI]: {
    body:[voxel(0,.2,0,.53,.29,.84,blue),voxel(0,.09,-.06,.5,.12,.77,ivory),
      ...mirror(.47,.2,0,.51,.08,.31,blue),...mirror(.49,.245,0,.44,.02,.048,red),
      ...mirror(.705,.2,0,.08,.09,.32,ivory),voxel(0,.36,.12,.092,.21,.2,blue),
      ...mirror(.19,.22,-.425,.065,.029,.02,yellow),voxel(0,.26,-.423,.29,.035,.02,red)],
    tail:{y:.2,z:.41,boxes:[voxel(0,0,.12,.15,.1,.29,blue),...mirror(.145,0,.26,.24,.07,.14,blue)]},
  },
  [MOB.PIRRE]: dragon(false),
  [MOB.BRASILHA]: dragon(true),
  [MOB.LUVAR]: {
    body:[voxel(0,.32,.07,.44,.37,.72,'#9563b4'),voxel(0,.22,0,.45,.16,.6,ivory)],
    head:{y:.45,z:-.31,boxes:[voxel(0,0,0,.47,.37,.38,'#a478c1'),...mirror(.19,.21,0,.2,.2,.13,'#9063a9'),
      ...mirror(.19,.21,-.07,.13,.13,.022,'#f0a7ae'),...eyes(.13,.033,-.2),voxel(0,-.085,-.21,.29,.13,.12,ivory),
      voxel(0,-.03,-.28,.08,.05,.04,'#ef9eab'),...mirror(.035,-.16,-.25,.057,.09,.04,'#ffffff')]},
    feet:{x:.15,z:.25,h:.21,w:.11,color:'#9563b4',tip:ivory},
    tail:{y:.37,z:.39,boxes:[voxel(0,0,.21,.071,.071,.46,'#9351ab'),voxel(0,.12,.42,.07,.26,.07,'#9351ab'),voxel(0,.24,.34,.07,.07,.2,'#9351ab')]},
  },
  [MOB.TECENHO]: {
    body:[0,1,2,3].flatMap(i => [voxel(0,.22,.23*i-.18,.44,.36,.23,i%2?'#75bd40':'#96d04a'),
      ...mirror(.22,.22,.23*i-.18,.024,.12,.12,yellow)]),
    head:{y:.43,z:-.39,boxes:[voxel(0,0,0,.51,.48,.4,'#8bd446'),...mirror(.155,.04,-.21,.17,.21,.04,yellow),
      ...eyes(.155,.04,-.24,.119),voxel(0,.28,0,.085,.18,.085,red),...mirror(.072,.39,0,.115,.13,.09,red)]},
    feet:{x:.16,z:.21,h:.11,w:.1,color:ivory,tip:ivory},
  },
};

/** Retrato de fallback das espécies sem arte própria ainda (F1; F2a substitui pelos modelos reais). */
function placeholderPortrait(kind: number): HTMLCanvasElement {
  const def = MOBS[kind];
  const w = def?.width ?? 0.8, h = def?.height ?? 1;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  const color = def?.bodyParts[0]?.tint
    ? `rgb(${def.bodyParts[0].tint.map(v => Math.round(v * 255)).join(' ')})` : '#8d8d8d';
  const bh = Math.max(10, Math.min(84, 44 * h / Math.max(w, 0.5)));
  const bw = Math.max(10, Math.min(84, 48 * w / Math.max(h, 0.5)));
  ctx.fillStyle = '#00000022';
  ctx.fillRect(48 - bw / 2, 88 - Math.min(8, bh / 4), bw, Math.max(2, bh / 6));
  ctx.fillStyle = color;
  ctx.fillRect(48 - bw / 2, 88 - bh, bw, bh);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(48 - bw * .28, 88 - bh * .78, Math.max(2, bw * .13), Math.max(2, bw * .13));
  ctx.fillRect(48 + bw * .15, 88 - bh * .78, Math.max(2, bw * .13), Math.max(2, bw * .13));
  ctx.fillStyle = '#1b1a24';
  ctx.fillRect(48 - bw * .25, 88 - bh * .75, Math.max(1, bw * .07), Math.max(1, bw * .07));
  ctx.fillRect(48 + bw * .18, 88 - bh * .75, Math.max(1, bw * .07), Math.max(1, bw * .07));
  return canvas;
}

// Retratos frontais dos mesmos voxels do mundo, sem contexto WebGL adicional.
function paintLegacyPortrait(ctx: CanvasRenderingContext2D, parts: AuroraCreature): void {
  const boxes = [...parts.body, ...(parts.limbs ?? [])];
  for (const pivot of [parts.head, parts.tail]) {
    if (pivot) for (const b of pivot.boxes) boxes.push({ ...b, y: b.y + pivot.y, z: b.z + pivot.z });
  }
  if (parts.wing) for (const box of parts.wing) {
    boxes.push(...mirror(box.x + .37, box.y + 1, box.z - .2, box.w, box.h, box.d, String(box.color)));
  }
  const f = parts.feet;
  if (f) boxes.push(...mirror(f.x, f.h / 2, -f.z, f.w, f.h, f.w, f.color));
  const left = Math.min(...boxes.map(b => b.x - b.w / 2));
  const right = Math.max(...boxes.map(b => b.x + b.w / 2));
  const top = Math.max(...boxes.map(b => b.y + b.h / 2));
  const scale = 88 / Math.max(right - left, top);
  boxes.sort((a, b) => (b.z - b.d / 2) - (a.z - a.d / 2));
  for (const b of boxes) {
    const x = Math.round(48 + (b.x - (left + right + b.w) / 2) * scale);
    const y = Math.round(48 + (top / 2 - b.y - b.h / 2) * scale);
    const w = Math.ceil(b.w * scale), h = Math.ceil(b.h * scale);
    ctx.fillStyle = new THREE.Color(b.color).getStyle();
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#14233724';
    ctx.fillRect(x, y + h - 1, w, 1);
  }
}

export function portrait(kind: number): HTMLCanvasElement {
  const parts = auroraCreatures[kind];
  if (parts) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    paintLegacyPortrait(canvas.getContext('2d')!, parts);
    return canvas;
  }
  const species = speciesByKind(kind);
  if (species && !species.legacy) return speciesPortrait(kind);
  return placeholderPortrait(kind);
}

function makeAuroraMob(parts: AuroraCreature): MobModel {
  const group = new THREE.Group();
  voxelPart(group, 0, 0, 0, ...parts.body);
  const { head, tail, feet } = parts;
  const legs: THREE.Mesh[] = [];
  if (feet) {
    for (const z of feet.z ? [-feet.z, feet.z] : [0]) {
      for (const x of [-feet.x, feet.x]) {
        // A perna termina 2 cm acima do chão, dentro da ponta: o nível do chão continua na ponta,
        // sem faces coplanares entre as duas caixas.
        const legHeight = feet.h - 0.02;
        legs.push(voxelPart(group, x, feet.h, z,
          voxel(0, -legHeight / 2, 0, feet.w, legHeight, feet.w, feet.color),
          voxel(0, -feet.h + 0.04, -0.025, feet.w * 1.14, 0.08, feet.w + 0.07, feet.tip)));
      }
    }
  }
  for (const limb of parts.limbs ?? []) {
    const isFlat = limb.w > limb.h;
    const pivotX = isFlat ? limb.x * 0.77 : limb.x;
    const pivotY = isFlat ? limb.y : limb.y + limb.h * 0.4;
    legs.push(voxelPart(group, pivotX, pivotY, limb.z,
      voxel(limb.x - pivotX, limb.y - pivotY, 0, limb.w, limb.h, limb.d, limb.color)));
  }
  return {
    group, legs,
    wings: parts.wing && [-1, 1].map(side => voxelPart(group, side * .37, 1, -.2,
      ...parts.wing!.map(box => ({ ...box, x: side * box.x })))),
    head: head && voxelPart(group, 0, head.y, head.z, ...head.boxes),
    tail: tail && voxelPart(group, 0, tail.y, tail.z, ...tail.boxes),
  };
}

function makeMobModel(def: MobDef, atlas: THREE.Texture): MobModel {
  const alternate = aurora ? auroraCreatures[def.kind] : undefined;
  if (alternate) return makeAuroraMob(alternate);
  const group = new THREE.Group(), material = atlasMaterial(atlas);
  /** Uma malha só para as caixas do grupo, relativas ao eixo. */
  const piece = (indices: number[], x: number, y: number, z: number): THREE.Mesh => {
    const boxes = indices.map(i => tileBox(def.bodyParts[i], x, y, z));
    const mesh = new THREE.Mesh(mergeGeometries(boxes), material);
    boxes.forEach(box => box.dispose());
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const moving = new Set([...def.head, ...def.limbs, ...(def.tail === undefined ? [] : [def.tail])]);
  const still = def.bodyParts.flatMap((_, i) => moving.has(i) ? [] : [i]);
  if (still.length) piece(still, 0, 0, 0);
  const at = (i: number): [number, number, number] => { const { x, y, z } = def.bodyParts[i]; return [x, y, z]; };
  return {
    group,
    head: def.head.length ? piece(def.head, ...at(def.head[0])) : undefined,
    // O eixo do membro fica no topo dele.
    legs: def.limbs.map(i => { const { x, y, z, h } = def.bodyParts[i]; return piece([i], x, y + h / 2 - 0.05, z); }),
    tail: def.tail === undefined ? undefined : piece([def.tail], ...at(def.tail)),
  };
}

/** Caixa com o tile do atlas em cada face e a cor da peça, relativa ao eixo. */
function tileBox({ x, y, z, w, h, d, tile, tint = [1, 1, 1] }: BoxPart, px: number, py: number, pz: number): THREE.BufferGeometry {
  const box = new THREE.BoxGeometry(w, h, d).translate(x - px, y - py, z - pz);
  const { uv, position } = box.attributes, edge = 0.02;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (atlasX(tile) + edge + uv.getX(i) * (TILE - 2 * edge)) / ATLAS_SIZE,
      1 - (atlasY(tile) + edge + (1 - uv.getY(i)) * (TILE - 2 * edge)) / ATLAS_SIZE);
  }
  box.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: position.count * 3 }, (_, i) => tint[i % 3]), 3));
  return box;
}

function makeNameTag(name: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 24;
  const ctx = c.getContext('2d')!;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(0, 4, 128, 18);
  ctx.fillStyle = '#fff';
  ctx.fillText(name, 64, 13);
  const tex = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(1.6, 0.3, 1);
  return s;
}

const HURT_TICKS = 10;
/** Tábuas de Trau: a haste da flecha. */
const WOOD_TILE = 21;
/** Quanto o cavaleiro afunda nas costas, como na sela do Charizard: topo a 1,15 e assento a 1,1. */
const SEAT_SINK = 0.05;
/** Bits de `flags` dos jogadores. */
const SPRINTING = 1, SNEAKING = 2, SWIMMING = 4, EATING = 8;

/** Menor giro de um ângulo a outro, de -π a π. */
const turnTo = (from: number, to: number): number => THREE.MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;

export class EntityView {
  group = new THREE.Group();
  snapA = { x: 0, y: 0, z: 0, yaw: 0, headYaw: 0, pitch: 0, t: 0 };
  snapB = { ...this.snapA };
  kind: number;
  nameTag?: THREE.Sprite;
  /** Ticks de vermelho que faltam. */
  hurtFlash = 0;
  deathT = -1;
  /** Só em jogadores. */
  readonly player?: PlayerBody;
  private model?: MobModel;
  private modelSpec?: SpeciesModelSpec;
  private lazyModel = false;
  private modelFallback = false;
  private disposed = false;
  private modelToken = 0;
  private modelReady: Promise<void> = Promise.resolve();
  private lastLight = 1;
  private readonly drop?: DroppedItem;
  private readonly gait = new Gait();
  private readonly lit = new LitMaterials();
  private flags = 0;
  private swings?: number;
  private itemId = 0;
  private eaten = 0;
  /** Quanto o modelo está acima do lugar da criatura, para encostar no cavaleiro. */
  private lift = 0;
  private clock = 0;
  private lastX = NaN;
  private lastZ = NaN;

  constructor(
    public snap: EntitySnap,
    skinSeed: number,
    atlas: THREE.Texture,
    options: { loadModel?: typeof loadSpeciesModel } = {},
  ) {
    this.kind = snap.kind;
    if (snap.kind === MOB.PLAYER) {
      this.player = new PlayerBody(skinSeed, atlas);
      this.hold(snap.itemId, snap.offhandId);
      this.nameTag = makeNameTag(snap.name);
      this.group.add(this.player.group, this.nameTag);
    } else if (snap.kind === MOB.ITEM_DROP) {
      this.drop = new DroppedItem(snap.itemId, snap.itemCount, snap.id, atlas);
      this.group.add(this.drop.mesh);
    } else if (snap.kind === MOB.XP_ORB) {
      this.group.add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), new THREE.MeshBasicMaterial({ color: 0x7bff6a })));
    } else if (snap.kind === MOB.ARROW) {
      this.group.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.7), tileMaterial(WOOD_TILE)));
    } else {
      const def = MOBS[snap.kind];
      if (def) {
        const species = speciesByKind(snap.kind);
        if (species && !species.legacy) {
          this.lazyModel = true;
          const fallback = fallbackModelSpec(speciesModelMeta(species));
          this.modelSpec = fallback;
          this.modelFallback = true;
          this.model = buildSpeciesMobModel(fallback, {
            kind: snap.kind, theme: aurora ? 'aurora' : 'classic', atlas,
          });
          this.group.add(this.model.group);
          this.modelReady = this.loadLazyModel(snap.kind, atlas, options.loadModel ?? loadSpeciesModel);
        } else {
          this.model = makeMobModel(def, atlas);
          this.group.add(this.model.group);
        }
        if (snap.name) {
          this.nameTag = makeNameTag(snap.name);
          this.nameTag.position.y = def.height + 0.5;
          this.group.add(this.nameTag);
        }
      }
    }
    if (!this.player && !this.drop) this.lit.add(this.group);
    this.group.position.set(snap.x, snap.y, snap.z);
    this.snapA = { x: snap.x, y: snap.y, z: snap.z, yaw: snap.yaw, headYaw: snap.yaw, pitch: snap.pitch, t: performance.now() };
    this.snapB = { ...this.snapA };
  }

  /** true quando o modelo completo (lazy) substituiu o fallback inicial. */
  get modelLoaded(): boolean { return !this.lazyModel || (!this.modelFallback && this.modelSpec !== undefined); }
  /** true enquanto a criatura nova usa o modelo de espera de 1 caixa. */
  get modelIsFallback(): boolean { return this.modelFallback; }
  /** Resolve quando o lote lazy termina (ou falha mantendo o fallback). */
  whenModelReady(): Promise<void> { return this.modelReady; }

  private async loadLazyModel(
    kind: number, atlas: THREE.Texture, loader: typeof loadSpeciesModel,
  ): Promise<void> {
    const token = ++this.modelToken;
    let spec: SpeciesModelSpec | undefined;
    try { spec = await loader(kind); } catch { return; }
    if (!spec || this.disposed || token !== this.modelToken || this.kind !== kind) return;
    if (this.modelSpec === spec) return;
    const model = buildSpeciesMobModel(spec, {
      kind, theme: aurora ? 'aurora' : 'classic', atlas,
    });
    if (this.disposed || token !== this.modelToken) {
      disposeModel(model.group);
      return;
    }
    const previous = this.model;
    if (previous) {
      this.lit.remove(previous.group);
      this.group.remove(previous.group);
      disposeModel(previous.group);
    }
    this.model = model;
    this.modelSpec = spec;
    this.modelFallback = false;
    model.group.position.y = this.lift;
    this.group.add(model.group);
    this.lit.add(model.group);
    this.lit.set(this.lastLight, this.hurtFlash > 0);
  }

  /** Pés e tamanho da Espécie ou do jogador, na posição desenhada. */
  get volume(): { x: number; y: number; z: number; width: number; height: number } {
    const { x, z } = this.group.position, y = this.group.position.y + this.lift;
    const def = MOBS[this.kind];
    return this.player
      ? { x, y, z, width: PLAYER_WIDTH, height: this.playerHeight }
      : { x, y, z, width: def?.width ?? 0.25, height: def?.height ?? 0.25 };
  }

  /** Caixa para a mira. */
  get box(): AABB { return entityAABB(this.volume); }

  /** Itens nas mãos de um jogador; 0 = vazia. */
  hold(itemId: number, offhandId: number): void {
    this.itemId = itemId;
    this.player?.hold(itemId, offhandId);
  }

  /** O servidor mandou de novo uma entidade já vista: a pilha no chão mudou de tamanho. */
  restack(count: number): void { this.drop?.restack(count); }

  /** No Tema Aurora as costas já ficam na altura do assento. */
  private get riddenLift(): number {
    const mount = MOBS[this.kind]?.mount;
    return !aurora && mount?.back !== undefined && this.flags & ENTITY_RIDDEN ? mount.seat + SEAT_SINK - mount.back : 0;
  }

  /** Altura da caixa na pose atual. */
  private get playerHeight(): number {
    return this.flags & SWIMMING ? PLAYER_SWIM_HEIGHT : this.flags & SNEAKING ? PLAYER_SNEAK_HEIGHT : PLAYER_HEIGHT;
  }

  /** Um golpe acertou: vermelho por 10 ticks (minecraft.wiki, Damage#Immunity). */
  hurt(): void { this.hurtFlash = HURT_TICKS; }

  /** Estado do servidor. `anim` de jogadores conta os golpes do braço. */
  pushSnap({ x, y, z, yaw, pitch, headYaw, flags, anim }: Pick<EntitySnap, 'x' | 'y' | 'z' | 'yaw' | 'pitch' | 'headYaw' | 'flags' | 'anim'>): void {
    this.snapA = this.snapB;
    this.snapB = { x, y, z, yaw, headYaw, pitch, t: performance.now() };
    this.flags = flags;
    if (this.player && this.swings !== undefined && this.swings !== anim) this.player.arm.start();
    this.swings = anim;
  }

  /** Uma vez por quadro. `dt` em segundos. */
  update(dt: number, world: ClientWorld, day: number, particles: Particles): void {
    const now = performance.now() - 100; // atraso de interpolação
    const a = this.snapA, b = this.snapB;
    const span = Math.max(1, b.t - a.t);
    const t = Math.min(1.4, Math.max(0, (now - a.t) / span)); // leve extrapolação
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const z = a.z + (b.z - a.z) * t;
    const yaw = a.yaw + turnTo(a.yaw, b.yaw) * t;
    const { position } = this.group;
    const moved = Number.isNaN(this.lastX) ? 0 : Math.hypot(x - this.lastX, z - this.lastZ);
    this.lastX = x; this.lastZ = z;
    position.set(x, y, z);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * TICK_RATE);

    if (this.player) {
      this.nameTag!.position.y = this.playerHeight + 0.55;
      // O corpo gira dentro do grupo, para a etiqueta e a caixa ficarem retas.
      this.player.update(dt, {
        x, y, z, yaw, pitch: b.pitch, sneaking: !!(this.flags & SNEAKING), prone: !!(this.flags & SWIMMING), riding: false,
        inWater: blockDef(world.getBlock(Math.floor(x), Math.floor(y + 0.3), Math.floor(z))).fluid === 'water',
        light: world.brightness(x, y + 1, z, day), hurt: this.hurtFlash > 0,
      });
      this.player.group.position.sub(position);
      this.shed(dt, moved, yaw, world, particles);
      return;
    }

    if (this.drop) {
      this.drop.update(performance.now() / 1000, world.brightness(x, y + 0.25, z, day));
      return;
    }

    this.group.rotation.y = yaw + Math.PI; // modelos olham -Z; o yaw das criaturas aponta para +Z
    const m = this.model;
    if (m) {
      this.lift += (this.riddenLift - this.lift) * approach(0.5, dt);
      m.group.position.y = this.lift;
      this.gait.advance(dt, moved);
      // A arte autoral pode reunir as barbatanas em uma única malha.
      if (m.wings && m.wings.length >= 2) {
        const flap = Math.sin(now * .005 + this.snap.id) * .36;
        m.wings[0].rotation.z = -flap;
        m.wings[1].rotation.z = flap;
      }
      if (m.legs.length >= 2) m.legs.forEach((leg, i) => { leg.rotation.x = this.gait.leg * (i % 2 === 0 ? 1 : -1); });
      if (m.head) {
        const headYaw = a.headYaw + turnTo(a.headYaw, b.headYaw) * t;
        m.head.rotation.set(a.pitch + (b.pitch - a.pitch) * t, turnTo(yaw, headYaw), 0, 'YXZ');
      }
      if (m.tail) m.tail.rotation.y = Math.sin(performance.now() / 300) * 0.5;
    }
    const middle = y + (MOBS[this.kind]?.height ?? 1) / 2;
    this.lastLight = world.brightness(x, middle, z, day);
    this.lit.set(this.lastLight, this.hurtFlash > 0);
  }

  /** Migalhas de quem come e poeira de quem corre. */
  private shed(dt: number, moved: number, yaw: number, world: ClientWorld, particles: Particles): void {
    const { x, y, z } = this.group.position;
    const before = this.eaten;
    this.eaten = this.flags & EATING ? before + dt * TICK_RATE : 0;
    const crumbs = this.eaten && crumbsDue(before, this.eaten);
    if (crumbs) particles.crumbs({ x, y: y + PLAYER_EYE, z }, yaw, this.snapB.pitch, this.itemId, crumbs);

    const ticks = Math.floor(this.clock + dt * TICK_RATE);
    this.clock += dt * TICK_RATE - ticks;
    if (!(this.flags & SPRINTING) || moved < dt) return;
    const under = world.getBlock(Math.floor(x), Math.floor(y - 0.1), Math.floor(z));
    for (let i = 0; i < ticks; i++) particles.sprint({ x, y, z, width: PLAYER_WIDTH, height: PLAYER_HEIGHT }, under);
  }

  dispose(): void {
    this.disposed = true;
    this.modelToken++;
    this.lit.clear();
    if (!this.drop) disposeModel(this.group);
    // Cada etiqueta tem textura própria; a geometria dos sprites é uma só para todos e fica.
    this.nameTag?.material.map?.dispose();
    this.nameTag?.material.dispose();
  }
}
