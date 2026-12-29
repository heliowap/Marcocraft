// Render de entidades: modelos de cubos hierárquicos p/ mobs e jogadores,
// nametags, item drops, orbes de XP, interpolação de 100ms.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MobDef, MOBS, MOB, itemDef } from '@blocaria/shared';
import { ClientWorld } from './world.js';
import { EntitySnap } from './net.js';
import { tileCanvas } from './atlas.js';
import { aurora } from './aurora.js';

const tileTexCache = new Map<number, THREE.Texture>();
function tileTexture(tile: number): THREE.Texture {
  let t = tileTexCache.get(tile);
  if (!t) {
    t = new THREE.CanvasTexture(tileCanvas(tile));
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
    tileTexCache.set(tile, t);
  }
  return t;
}

export function tileMaterial(tile: number, tint?: [number, number, number]): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ map: tileTexture(tile) });
  if (tint) m.color.setRGB(tint[0], tint[1], tint[2]);
  return m;
}

type Voxel = { x: number; y: number; z: number; w: number; h: number; d: number; color: THREE.ColorRepresentation };
const voxel = (x: number, y: number, z: number, w: number, h: number, d: number, color: THREE.ColorRepresentation): Voxel =>
  ({ x, y, z, w, h, d, color });

const faceLight = [0.85, 0.73, 1, 0.54, 0.7, 0.92];
const midnight = '#142337';
const ivory = '#fff2cd';

// Uma malha por pivô animado, com tons por face para destacar os volumes.
function voxelPart(parent: THREE.Group, x: number, y: number, z: number, ...boxes: Voxel[]): THREE.Mesh {
  const geometries = boxes.map(box => {
    const geometry = new THREE.BoxGeometry(box.w, box.h, box.d);
    geometry.translate(box.x, box.y, box.z);
    const color = new THREE.Color(box.color);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length / 3; i++) {
      const shade = faceLight[Math.floor(i / 4)];
      colors[i * 3] = color.r * shade;
      colors[i * 3 + 1] = color.g * shade;
      colors[i * 3 + 2] = color.b * shade;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  });
  const geometry = mergeGeometries(geometries);
  geometries.forEach(part => part.dispose());
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true }));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function makeAuroraPlayer(skinC: [number, number, number], seed: number) {
  const group = new THREE.Group();
  const skin = new THREE.Color().setRGB(...skinC);
  const jackets = ['#126875', '#8f4a64', '#3d567e', '#3e745b'];
  const jacket = jackets[Math.abs(seed % jackets.length)];
  const gold = '#efba62';
  const leather = '#47415b';
  const lens = '#6ed3d1';
  voxelPart(group, 0, 1.14, 0,
    voxel(0, 0, 0, 0.5, 0.68, 0.28, jacket),
    voxel(0, 0.23, -0.03, 0.41, 0.13, 0.28, ivory),
    voxel(0, -0.23, -0.14, 0.51, 0.075, 0.035, leather),
    voxel(0, -0.23, -0.17, 0.11, 0.085, 0.035, gold),
    voxel(0.13, 0.01, -0.16, 0.095, 0.095, 0.035, gold),
    voxel(0, 0.02, 0.19, 0.39, 0.49, 0.23, leather),
    voxel(0, 0.18, 0.32, 0.4, 0.12, 0.08, gold),
    voxel(0, -0.08, 0.31, 0.29, 0.13, 0.05, jacket));
  const head = voxelPart(group, 0, 1.72, 0,
    voxel(0, 0, 0, 0.44, 0.43, 0.41, skin),
    voxel(0, 0.2, 0.02, 0.48, 0.11, 0.48, jacket),
    voxel(0, 0.16, -0.22, 0.5, 0.05, 0.19, leather),
    voxel(0, 0.06, -0.18, 0.46, 0.13, 0.09, midnight),
    voxel(-0.11, 0.065, -0.23, 0.17, 0.08, 0.04, lens),
    voxel(0.11, 0.065, -0.23, 0.17, 0.08, 0.04, lens),
    voxel(-0.148, 0.085, -0.253, 0.055, 0.027, 0.008, '#d5fff1'));
  const arm = (side: number) => voxelPart(group, side * 0.36, 1.44, 0,
    voxel(0, -0.24, 0, 0.2, 0.57, 0.21, jacket),
    voxel(0, -0.47, 0, 0.205, 0.075, 0.215, ivory),
    voxel(0, -0.58, 0, 0.17, 0.17, 0.18, skin));
  const leg = (side: number) => voxelPart(group, side * 0.13, 0.78, 0,
    voxel(0, -0.28, 0, 0.21, 0.62, 0.22, midnight),
    voxel(0, -0.5, -0.115, 0.15, 0.11, 0.035, jacket),
    voxel(0, -0.65, -0.04, 0.225, 0.2, 0.31, leather),
    voxel(0, -0.74, -0.045, 0.23, 0.07, 0.32, gold));
  const armL = arm(-1), armR = arm(1), legL = leg(-1), legR = leg(1);
  const heldAnchor = new THREE.Group();
  heldAnchor.position.set(0, -0.55, -0.15);
  armR.add(heldAnchor);
  return { group, head, armL, armR, legL, legR, heldAnchor };
}

/** modelo humanóide (jogadores) */
export function makePlayerModel(skinSeed: number): { group: THREE.Group; head: THREE.Mesh; armL: THREE.Mesh; armR: THREE.Mesh; legL: THREE.Mesh; legR: THREE.Mesh; heldAnchor: THREE.Group } {
  const rnd = (() => { let s = skinSeed || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  const skinC = [0.55 + rnd() * 0.35, 0.45 + rnd() * 0.3, 0.35 + rnd() * 0.25] as [number, number, number];
  if (aurora) return makeAuroraPlayer(skinC, skinSeed);
  const shirtC = [rnd(), rnd(), rnd()].map(v => 0.3 + v * 0.6) as [number, number, number];
  const pantsC = [rnd() * 0.4, rnd() * 0.4, 0.4 + rnd() * 0.4] as [number, number, number];
  const g = new THREE.Group();

  const mk = (w: number, h: number, d: number, x: number, y: number, z: number, tile: number, tint: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tileMaterial(tile, tint));
    m.position.set(x, y, z); g.add(m); return m;
  };
  // tronco
  mk(0.5, 0.72, 0.26, 0, 1.14, 0, 227, shirtC);
  const head = mk(0.48, 0.48, 0.48, 0, 1.72, 0, 228, skinC);
  // braços (pivô no ombro): geometria deslocada
  const mkArm = (side: number) => {
    const geo = new THREE.BoxGeometry(0.2, 0.72, 0.2);
    geo.translate(0, -0.3, 0);
    const m = new THREE.Mesh(geo, tileMaterial(227, shirtC));
    m.position.set(side * 0.36, 1.44, 0);
    g.add(m); return m;
  };
  const armL = mkArm(-1), armR = mkArm(1);
  const mkLeg = (side: number) => {
    const geo = new THREE.BoxGeometry(0.22, 0.78, 0.24);
    geo.translate(0, -0.36, 0);
    const m = new THREE.Mesh(geo, tileMaterial(229, pantsC));
    m.position.set(side * 0.13, 0.78, 0);
    g.add(m); return m;
  };
  const legL = mkLeg(-1), legR = mkLeg(1);
  // item na mão direita
  const heldAnchor = new THREE.Group();
  heldAnchor.position.set(0, -0.55, -0.15);
  armR.add(heldAnchor);
  return { group: g, head, armL, armR, legL, legR, heldAnchor };
}

type MobModel = { wings?: THREE.Mesh[]; group: THREE.Group; head?: THREE.Mesh; legs: THREE.Mesh[]; tail?: THREE.Mesh };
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
      voxel(0,1.13,-.9,.33,.44,.18,belly), ...mirror(.46,.62,.31,.38,.52,.53,scales),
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

// Retratos frontais dos mesmos voxels do mundo, sem contexto WebGL adicional.
export function portrait(kind: number): HTMLCanvasElement {
  const parts = auroraCreatures[kind]!;
  const boxes = [...parts.body, ...(parts.limbs ?? [])];
  for (const pivot of [parts.head, parts.tail]) {
    if (pivot) for (const b of pivot.boxes) boxes.push({ ...b, y: b.y + pivot.y, z: b.z + pivot.z });
  }
  if (parts.wing) for (const box of parts.wing) {
    boxes.push(...mirror(box.x + .37, box.y + 1, box.z - .2, box.w, box.h, box.d, String(box.color)));
  }
  const f = parts.feet;
  if (f) boxes.push(...mirror(f.x, f.h / 2, -f.z, f.w, f.h, f.w, f.color));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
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
  return canvas;
}

function makeAuroraMob(parts: AuroraCreature): MobModel {
  const group = new THREE.Group();
  voxelPart(group, 0, 0, 0, ...parts.body);
  const { head, tail, feet } = parts;
  const legs: THREE.Mesh[] = [];
  if (feet) {
    for (const z of feet.z ? [-feet.z, feet.z] : [0]) {
      for (const x of [-feet.x, feet.x]) {
        legs.push(voxelPart(group, x, feet.h, z,
          voxel(0, -feet.h / 2, 0, feet.w, feet.h, feet.w, feet.color),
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

function makeMobModel(def: MobDef): MobModel {
  const alternate = aurora ? auroraCreatures[def.kind] : undefined;
  if (alternate) return makeAuroraMob(alternate);
  const g = new THREE.Group();
  let head: THREE.Mesh | undefined;
  const legs: THREE.Mesh[] = [];
  let tail: THREE.Mesh | undefined;
  def.bodyParts.forEach((p, i) => {
    const geo = new THREE.BoxGeometry(p.w, p.h, p.d);
    const mesh = new THREE.Mesh(geo, tileMaterial(p.tile, p.tint));
    mesh.position.set(p.x, p.y, p.z);
    // pernas: pivô no topo (convenção: índices 2-5 são pernas)
    if (i >= 2 && i <= 5 && def.bodyParts.length >= 6) {
      geo.translate(0, -p.h / 2 + 0.05, 0);
      mesh.position.y = p.y + p.h / 2 - 0.05;
      legs.push(mesh);
    }
    if (i === 1) head = mesh;
    if (i === def.bodyParts.length - 1 && def.bodyParts.length > 6) tail = mesh;
    g.add(mesh);
  });
  return { group: g, head, legs, tail };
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

export class EntityView {
  group = new THREE.Group();
  snapA = { x: 0, y: 0, z: 0, yaw: 0, t: 0 };
  snapB = { x: 0, y: 0, z: 0, yaw: 0, t: 0 };
  walkPhase = 0;
  kind: number;
  model: { wings?: THREE.Mesh[]; head?: THREE.Mesh; legs: THREE.Mesh[]; tail?: THREE.Mesh; armL?: THREE.Mesh; armR?: THREE.Mesh; heldAnchor?: THREE.Group };
  nameTag?: THREE.Sprite;
  hurtFlash = 0;
  deathT = -1;
  itemId = 0;
  lightCol = new THREE.Color(1, 1, 1);

  constructor(public snap: EntitySnap, skinSeed = 0) {
    this.kind = snap.kind;
    if (snap.kind === MOB.PLAYER) {
      const m = makePlayerModel(skinSeed);
      this.model = { head: m.head, armL: m.armL, armR: m.armR, legs: [m.legL, m.legR], heldAnchor: m.heldAnchor };
      this.group.add(m.group);
      this.nameTag = makeNameTag(snap.name);
      this.nameTag.position.y = 2.35;
      this.group.add(this.nameTag);
    } else if (snap.kind === MOB.ITEM_DROP) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), tileMaterial(itemDef(snap.itemId)?.tile ?? 0));
      this.model = { legs: [] };
      this.group.add(m);
    } else if (snap.kind === MOB.XP_ORB) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), new THREE.MeshBasicMaterial({ color: 0x7bff6a }));
      this.model = { legs: [] };
      this.group.add(m);
    } else if (snap.kind === MOB.ARROW) {
      const geo = new THREE.BoxGeometry(0.05, 0.05, 0.7);
      const m = new THREE.Mesh(geo, tileMaterial(172));
      this.model = { legs: [] };
      this.group.add(m);
    } else {
      const def = MOBS[snap.kind];
      if (def) {
        const m = makeMobModel(def);
        this.model = m;
        this.group.add(m.group);
        if (snap.name) {
          this.nameTag = makeNameTag(snap.name);
          this.nameTag.position.y = def.height + 0.5;
          this.group.add(this.nameTag);
        }
      } else this.model = { legs: [] };
    }
    this.group.position.set(snap.x, snap.y, snap.z);
    this.snapA = { x: snap.x, y: snap.y, z: snap.z, yaw: snap.yaw, t: performance.now() };
    this.snapB = { ...this.snapA };
  }

  pushSnap(x: number, y: number, z: number, yaw: number): void {
    this.snapA = this.snapB;
    this.snapB = { x, y, z, yaw, t: performance.now() };
    const moved = Math.hypot(x - this.snapA.x, z - this.snapA.z);
    this.walkPhase += moved * 2.5;
  }

  update(world: ClientWorld, day: number): void {
    const now = performance.now() - 100; // atraso de interpolação
    const a = this.snapA, b = this.snapB;
    const span = Math.max(1, b.t - a.t);
    const t = Math.min(1.4, Math.max(0, (now - a.t) / span)); // leve extrapolação
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const z = a.z + (b.z - a.z) * t;
    let dy = b.yaw - a.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    const yaw = a.yaw + dy * t;
    this.group.position.set(x, y, z);
    this.group.rotation.y = yaw + Math.PI; // modelos olham -Z; yaw 0 = -Z

    const m = this.model;
    if (m.wings) {
      this.group.rotation.y = yaw;
      const flap = Math.sin(now * .005 + this.snap.id) * .36;
      m.wings[0].rotation.z = -flap;
      m.wings[1].rotation.z = flap;
    }
    const swing = Math.sin(this.walkPhase) * 0.6;
    if (m.legs.length >= 2) {
      m.legs.forEach((l, i) => l.rotation.x = swing * (i % 2 === 0 ? 1 : -1));
    }
    if (m.armL && m.armR) {
      m.armL.rotation.x = swing; m.armR.rotation.x = -swing;
    }
    if (m.head && this.lastHeadYaw !== undefined) {
      m.head.rotation.y = THREE.MathUtils.clamp(this.lastHeadYaw - yaw, -1.1, 1.1) * -1;
      m.head.rotation.x = this.lastPitch ?? 0;
    }
    if (m.tail) m.tail.rotation.y = Math.sin(performance.now() / 300) * 0.5;
    if (this.kind === MOB.ITEM_DROP) {
      this.group.rotation.y = now / 500;
      this.group.position.y = y + Math.sin(now / 400) * 0.1 + 0.2;
    }
    // flash de dano / morte
    if (this.hurtFlash > 0) this.hurtFlash -= 0.05;
    const def = MOBS[this.kind];
    if (this.deathT >= 0) {
      this.deathT += 0.05;
      this.group.rotation.z = Math.min(Math.PI / 2, this.deathT * 3);
      if (this.deathT > 1) this.group.position.y -= 0.02;
    }
    // iluminação: amostra de luz na posição
    const sky = world.skyAt(Math.floor(x), Math.floor(y + (def?.height ?? 1) / 2), Math.floor(z));
    const blk = world.blkAt(Math.floor(x), Math.floor(y + 1), Math.floor(z));
    const br = Math.min(1.2, 0.08 + (sky / 15) * day + (blk / 15) * 0.9);
    const flash = this.hurtFlash > 0 ? this.hurtFlash : 0;
    this.lightCol.setRGB(br + flash * 0.8, br * (1 - flash * 0.7), br * (1 - flash * 0.7));
    this.group.traverse((o: THREE.Object3D) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && (mesh.material as THREE.MeshBasicMaterial).color) {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        if (!mesh.userData.base) mesh.userData.base = mat.color.clone();
        (mat.color as THREE.Color).copy(mesh.userData.base as THREE.Color).multiply(this.lightCol);
      }
    });
  }

  lastHeadYaw?: number;
  lastPitch?: number;
  dispose(): void {
    this.group.traverse((o: THREE.Object3D) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); }
    });
  }
}
