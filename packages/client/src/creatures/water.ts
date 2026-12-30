// Criaturas aquáticas originais do Marcocraft, inspiradas na fauna brasileira e em animais reais.
import { eyes, mirror, voxel, type AuroraCreature, type Voxel } from '../creature-parts.js';

/** Olho redondo na lateral da cabeça, para os bichos de corpo estreito. `x` é a face do rosto. */
const sideEyes = (x: number, y: number, z: number, size: number, iris: string): Voxel[] => [
  ...mirror(x + .012, y, z, .024, size, size, iris),
  ...mirror(x + .03, y, z - size * .08, .016, size * .56, size * .56, '#101a2c'),
  ...mirror(x + .041, y + size * .16, z - size * .2, .01, size * .2, size * .2, '#ffffff'),
];

export const models: Record<string, AuroraCreature> = {
  // Peixe alto de listras cobre e verde, nadadeiras alaranjadas.
  'Pirajá': {
    body: [
      ...[[-.2, .46, '#c4763b'], [-.06, .54, '#2f7a52'], [.08, .56, '#c4763b'], [.22, .48, '#2f7a52'], [.35, .34, '#c4763b']]
        .map(([z, h, c]) => voxel(0, .48, z as number, .26, h as number, .14, c as string)),
      voxel(0, .8, .06, .06, .14, .34, '#e2602f'), voxel(0, .19, .08, .06, .12, .24, '#e2602f'),
    ],
    limbs: mirror(.17, .38, -.14, .06, .12, .22, '#f08b3e'),
    head: { y: .48, z: -.27, boxes: [voxel(0, 0, -.07, .24, .38, .16, '#d99152'), voxel(0, -.08, -.17, .18, .14, .08, '#f3cf8e'),
      voxel(0, -.08, -.214, .12, .025, .012, '#6e2f24'), ...sideEyes(.12, .06, -.08, .12, '#ffe08a')] },
    tail: { y: .48, z: .41, boxes: [voxel(0, 0, .05, .14, .18, .12, '#2f7a52'), voxel(0, .11, .17, .06, .2, .16, '#e2602f'),
      voxel(0, -.11, .17, .06, .2, .16, '#e2602f')] },
  },
  // Peixe dourado com uma vela em leque de raios de pontas vermelhas.
  Tucunim: {
    body: [voxel(0, .42, .04, .24, .34, .56, '#e0b23a'), voxel(0, .3, .02, .2, .12, .5, '#f7e7b0'),
      voxel(0, .55, .06, .25, .1, .46, '#5d7f2c'),
      // Raios do leque, do mais baixo na frente ao mais alto no meio.
      ...[[-.18, .2], [-.07, .34], [.05, .42], [.17, .36], [.28, .22]].flatMap(([z, h]) => [
        voxel(0, .59 + h / 2, z, .05, h, .07, '#2c6e78'), voxel(0, .62 + h, z, .07, .07, .08, '#d9432f')]),
      voxel(0, .71, .05, .025, .2, .46, '#58b0ac'), voxel(0, .21, .14, .05, .1, .18, '#d9432f')],
    limbs: mirror(.16, .34, -.1, .06, .1, .2, '#f29a35'),
    head: { y: .42, z: -.24, boxes: [voxel(0, 0, -.1, .23, .3, .2, '#e0b23a'), voxel(0, -.09, -.22, .18, .13, .08, '#f7e7b0'),
      voxel(0, -.07, -.264, .13, .03, .012, '#8a3b22'), ...sideEyes(.115, .04, -.13, .11, '#fff3c4')] },
    tail: { y: .42, z: .32, boxes: [voxel(0, 0, .07, .12, .16, .16, '#5d7f2c'), voxel(0, 0, .2, .05, .36, .14, '#2c6e78'),
      voxel(0, 0, .29, .06, .28, .06, '#d9432f')] },
  },
  // Arraia chata em losango, marrom com pintas claras; olhos saltados no alto.
  'Arraião': {
    body: [voxel(0, .12, 0, .5, .14, .9, '#6b4a2f'), voxel(0, .11, .02, .86, .1, .66, '#6b4a2f'),
      voxel(0, .1, .05, 1.16, .07, .4, '#5c3f28'), voxel(0, .095, .08, 1.38, .05, .18, '#5c3f28'),
      voxel(0, .05, 0, .46, .05, .84, '#e9d9bb'), voxel(0, .2, .02, .3, .06, .52, '#7a5637'),
      ...[[.3, .165, -.2], [.18, .195, .34], [.5, .14, .08], [.34, .165, .24], [.6, .14, -.03], [.1, .235, .12]]
        .flatMap(([x, y, z]) => mirror(x, y, z, .09, .016, .09, '#f4dd9a')),
      voxel(0, .236, -.04, .08, .016, .08, '#f4dd9a')],
    head: { y: .17, z: -.34, boxes: [voxel(0, .02, -.02, .34, .12, .24, '#7a5637'), ...mirror(.11, .11, -.04, .13, .11, .13, '#8c6644'),
      ...eyes(.11, .115, -.112, .07), voxel(0, .01, -.145, .14, .024, .012, '#3a2417')] },
    tail: { y: .11, z: .45, boxes: [voxel(0, 0, .2, .1, .07, .4, '#6b4a2f'), voxel(0, 0, .55, .06, .05, .32, '#5c3f28'),
      voxel(0, .05, .56, .03, .07, .16, '#f4dd9a')] },
  },
  // Boto cor-de-rosa: testa redonda, bico comprido e dorsal baixa.
  Botinho: {
    body: [voxel(0, .4, .04, .42, .38, .62, '#ee93a6'), voxel(0, .25, .02, .36, .12, .58, '#fbd3d8'),
      voxel(0, .62, .12, .08, .08, .34, '#d97890'), voxel(0, .69, .18, .07, .07, .16, '#d97890')],
    limbs: mirror(.28, .26, -.1, .18, .07, .2, '#d97890'),
    head: { y: .42, z: -.27, boxes: [voxel(0, .02, -.14, .38, .34, .3, '#ee93a6'), voxel(0, .2, -.16, .28, .08, .22, '#f4a6b6'),
      voxel(0, -.07, -.42, .13, .08, .28, '#f4a6b6'), voxel(0, -.13, -.4, .11, .05, .26, '#fbd3d8'),
      ...eyes(.13, .04, -.3, .065), ...mirror(.16, -.05, -.296, .06, .035, .012, '#e0607e')] },
    tail: { y: .4, z: .35, boxes: [voxel(0, 0, .11, .26, .24, .24, '#ee93a6'), voxel(0, .02, .3, .15, .14, .18, '#e4869c'),
      voxel(0, .03, .45, .52, .06, .18, '#d97890')] },
  },
  // Disco prateado alto e fino, dorsal e anal compridas.
  'Peixe-lua': {
    body: [voxel(0, .72, .02, .15, .84, .52, '#cdd8e2'), voxel(0, .72, .02, .14, .64, .72, '#cdd8e2'),
      voxel(0, .72, .02, .13, 1.0, .28, '#b7c6d4'), voxel(0, .72, .04, .165, .38, .4, '#e8eef4'),
      voxel(0, 1.3, .14, .07, .24, .18, '#7f97ad'), voxel(0, 1.46, .23, .06, .14, .12, '#f2c14e'),
      voxel(0, .14, .14, .07, .24, .18, '#7f97ad'), voxel(0, -.02, .23, .06, .12, .12, '#f2c14e')].map(b => ({ ...b, y: b.y + .08 })),
    limbs: mirror(.11, .68, -.1, .05, .12, .18, '#7f97ad'),
    head: { y: .84, z: -.33, boxes: [voxel(0, 0, -.03, .14, .42, .1, '#dbe4ec'), voxel(0, -.1, -.1, .1, .1, .06, '#f2c14e'),
      voxel(0, -.1, -.134, .07, .022, .01, '#7a5418'), ...sideEyes(.07, .08, -.02, .13, '#f2c14e')] },
    tail: { y: .8, z: .38, boxes: [voxel(0, 0, .04, .08, .24, .1, '#b7c6d4'), voxel(0, 0, .14, .05, .44, .11, '#7f97ad')] },
  },
  // Peixe comprido e roliço, faixa escura e um ocelo amarelo na cauda.
  'Jacundá': {
    body: [voxel(0, .3, 0, .24, .25, .9, '#8a8a3c'), voxel(0, .21, 0, .2, .09, .86, '#e8dca0'),
      voxel(0, .31, 0, .252, .06, .86, '#33361f'), voxel(0, .47, .12, .05, .12, .52, '#b5562b'),
      voxel(0, .14, .22, .05, .08, .22, '#b5562b'),
      ...[-.2, .06, .3].map(z => voxel(0, .38, z, .248, .1, .07, '#4a4d28'))],
    limbs: mirror(.15, .23, -.26, .06, .09, .18, '#c96f35'),
    head: { y: .3, z: -.45, boxes: [voxel(0, 0, -.1, .23, .23, .22, '#97973f'), voxel(0, -.04, -.25, .18, .13, .1, '#c9bd6a'),
      voxel(0, -.04, -.304, .13, .022, .012, '#4c2a16'), ...sideEyes(.115, .04, -.12, .09, '#ff9b42')] },
    tail: { y: .3, z: .45, boxes: [voxel(0, 0, .09, .17, .19, .18, '#8a8a3c'), voxel(0, 0, .27, .06, .34, .2, '#b5562b'),
      voxel(0, .04, .26, .074, .16, .12, '#ffd447'), voxel(0, .04, .26, .086, .08, .06, '#171a10')] },
  },
  // Tartaruga de rio: casco em degraus coberto de musgo, manchas amarelas na cabeça.
  'Tartarugão': {
    body: [voxel(0, .34, .05, .86, .14, 1.0, '#4a5a2c'), voxel(0, .47, .07, .72, .16, .84, '#5c6b33'),
      voxel(0, .6, .09, .52, .12, .6, '#6d7d3a'), voxel(0, .25, .05, .7, .08, .84, '#e3cd84'),
      voxel(-.14, .675, -.02, .24, .05, .24, '#79b345'), voxel(.14, .67, .24, .2, .05, .22, '#8cc652'),
      voxel(.29, .565, -.17, .16, .05, .2, '#79b345'), voxel(-.3, .56, .27, .14, .05, .18, '#8cc652'),
      voxel(-.14, .72, -.02, .06, .07, .06, '#f49ac1')],
    feet: { x: .36, z: .34, h: .26, w: .2, color: '#6f8a55', tip: '#e3cd84' },
    head: { y: .4, z: -.45, boxes: [voxel(0, -.02, -.08, .22, .18, .2, '#6f8a55'), voxel(0, .05, -.25, .34, .26, .24, '#7d9a60'),
      ...mirror(.176, .08, -.22, .016, .08, .12, '#ffd23f'), ...eyes(.09, .09, -.374, .065),
      voxel(0, -.02, -.375, .18, .022, .012, '#33421f')] },
    tail: { y: .3, z: .55, boxes: [voxel(0, 0, .07, .12, .09, .18, '#6f8a55')] },
  },
  // Lontra em quatro patas curtas, corpo comprido, peito creme, bigodes e rabo grosso.
  Lontrinha: {
    body: [voxel(0, .35, .08, .36, .3, .72, '#7b4a26'), voxel(0, .23, .06, .32, .1, .66, '#ead3a8'),
      voxel(0, .46, -.24, .32, .28, .22, '#7b4a26'), voxel(0, .41, -.355, .22, .26, .03, '#ead3a8')],
    feet: { x: .15, z: .27, h: .21, w: .12, color: '#5f3719', tip: '#3f230f' },
    head: { y: .6, z: -.3, boxes: [voxel(0, .07, -.06, .42, .28, .3, '#8a552d'), voxel(0, .01, -.23, .28, .15, .08, '#ead3a8'),
      voxel(0, .065, -.28, .11, .06, .03, '#2a160a'), voxel(0, -.025, -.275, .09, .02, .012, '#6e3a1c'),
      ...eyes(.13, .12, -.212, .065), ...mirror(.18, .23, -.02, .09, .09, .07, '#5f3719'),
      ...mirror(.21, .03, -.25, .15, .012, .012, '#fff4dc'), ...mirror(.2, -.02, -.25, .13, .012, .012, '#fff4dc')] },
    tail: { y: .34, z: .44, boxes: [voxel(0, -.02, .12, .2, .17, .26, '#7b4a26'), voxel(0, -.06, .34, .14, .11, .24, '#6a3e1e'),
      voxel(0, -.09, .52, .09, .07, .16, '#5f3719')] },
  },
  // Caranguejo largo que leva um casco de pedra com musgo; carapaça azul e pernas roxas como o uçá do mangue, uma pinça maior que a outra.
  Caranguejola: {
    body: [voxel(0, .34, 0, .72, .2, .52, '#4f6f9e'), voxel(0, .26, -.02, .6, .08, .46, '#e8cfb0'),
      voxel(0, .52, .05, .66, .2, .46, '#77757a'), voxel(-.06, .68, .08, .44, .14, .34, '#908d91'),
      voxel(.08, .79, .1, .22, .1, .2, '#a6a3a5'), voxel(-.2, .76, .04, .16, .05, .18, '#5f9c3f'),
      voxel(.22, .635, -.04, .16, .04, .16, '#5f9c3f'),
      ...[-.12, .06, .22].flatMap((z, i) => [...mirror(.45, .3, z, .22, .08, .08, '#4f6f9e'),
        ...mirror(.54 + i * .02, .14, z, .08, .28, .08, '#7a3f73')])],
    limbs: [voxel(.46, .4, -.32, .26, .24, .24, '#e8793a'), voxel(.46, .45, -.49, .24, .09, .14, '#f7d9b0'),
      voxel(.46, .32, -.48, .22, .06, .12, '#f7d9b0'), voxel(-.44, .34, -.31, .17, .17, .18, '#e8793a'),
      voxel(-.44, .34, -.43, .13, .07, .08, '#f7d9b0')],
    head: { y: .4, z: -.26, boxes: [...mirror(.12, .09, -.03, .06, .16, .06, '#4f6f9e'),
      ...mirror(.12, .21, -.03, .14, .13, .11, '#fff6e0'), ...eyes(.12, .21, -.09, .065),
      voxel(0, -.07, -.012, .18, .026, .012, '#1d2a44')] },
  },
  // Polvo pequeno lilás: manto redondo e oito braços curtos com ventosas claras.
  Polvilho: {
    body: [voxel(0, .3, .02, .46, .18, .44, '#a87fd0')],
    limbs: ([[.13, -.3, 0, -1], [.34, -.13, 1, 0], [.34, .16, 1, 0], [.13, .34, 0, 1]] as const).flatMap(([x, z, dx, dz]) =>
      [-1, 1].flatMap(s => [voxel(s * x, .14, z, .13, .2, .13, '#9468c0'),
        voxel(s * (x + dx * .11), .045, z + dz * .11, .13, .09, .13, '#c9a6e8')])),
    head: { y: .39, z: 0, boxes: [voxel(0, .19, 0, .54, .38, .5, '#b48edb'), voxel(0, .43, .04, .42, .12, .4, '#b48edb'),
      voxel(-.1, .5, .02, .12, .03, .12, '#d6bcf0'), voxel(.11, .495, .14, .09, .03, .09, '#d6bcf0'),
      ...eyes(.13, .17, -.262, .11), ...mirror(.21, .07, -.256, .08, .05, .012, '#ee8fc0'),
      voxel(0, .055, -.256, .08, .05, .012, '#5a2f72')] },
  },
  // Peixe fino como uma flecha, bico muito comprido, dorso azul e barriga prata.
  'Agulhão': {
    body: [voxel(0, .28, .05, .15, .17, .92, '#c9dbe6'), voxel(0, .36, .05, .156, .07, .9, '#1f6fa8'),
      voxel(0, .29, .05, .162, .028, .86, '#ffd35a'), voxel(0, .44, .34, .04, .11, .2, '#1f6fa8'),
      voxel(0, .16, .32, .04, .09, .18, '#8fb4c9')],
    limbs: mirror(.11, .24, -.22, .06, .05, .17, '#8fb4c9'),
    head: { y: .29, z: -.41, boxes: [voxel(0, 0, -.1, .15, .17, .2, '#d6e4ec'), voxel(0, .07, -.1, .156, .05, .2, '#1f6fa8'),
      voxel(0, .005, -.42, .06, .045, .46, '#2b4a62'), voxel(0, -.04, -.33, .05, .028, .28, '#8fb4c9'),
      ...sideEyes(.075, .015, -.09, .1, '#ffd35a')] },
    tail: { y: .28, z: .51, boxes: [voxel(0, 0, .06, .08, .1, .12, '#8fb4c9'), voxel(0, .1, .17, .04, .16, .12, '#1f6fa8'),
      voxel(0, -.1, .17, .04, .16, .12, '#1f6fa8'), voxel(0, .19, .24, .04, .09, .08, '#1f6fa8'),
      voxel(0, -.19, .24, .04, .09, .08, '#1f6fa8')] },
  },
  // Baiacu quadradinho e redondo, amarelo-areia, com espinhos curtos por todo lado e biquinho.
  Baiacuri: {
    body: [voxel(0, .44, 0, .6, .52, .54, '#d8b35a'), voxel(0, .44, 0, .5, .62, .44, '#d8b35a'),
      voxel(0, .22, -.01, .52, .14, .48, '#fbf1d2'),
      ...[[-.15, -.1], [.14, .02], [-.08, .14]].flatMap(([x, z]) => [voxel(x, .775, z, .05, .08, .05, '#7a5124'),
        voxel(x * 1.1, .755, z, .11, .025, .11, '#9a6a30')]),
      ...[[.52, -.1], [.38, .14], [.6, .12]].flatMap(([y, z]) => mirror(.335, y, z, .08, .05, .05, '#7a5124')),
      ...mirror(.14, .5, .305, .05, .05, .08, '#7a5124'), voxel(0, .66, .26, .05, .05, .08, '#7a5124')],
    limbs: mirror(.35, .34, -.1, .12, .1, .16, '#e88a3c'),
    head: { y: .46, z: -.27, boxes: [...mirror(.15, .08, -.014, .18, .18, .03, '#ffffff'), ...eyes(.15, .075, -.036, .095),
      voxel(0, -.09, -.035, .16, .12, .07, '#e88a3c'), voxel(0, -.09, -.076, .08, .05, .012, '#6b2a18'),
      ...mirror(.23, -.06, -.006, .08, .05, .012, '#f0907a')] },
    tail: { y: .44, z: .27, boxes: [voxel(0, 0, .06, .1, .12, .12, '#d8b35a'), voxel(0, 0, .16, .05, .26, .1, '#e88a3c')] },
  },
  // Água-viva verde-água: sino em camadas com um trevo claro no alto e fitas onduladas.
  Medusina: {
    body: [voxel(0, 1.04, 0, .42, .1, .42, '#b9f2e6'),
      ...mirror(.08, 1.095, 0, .1, .02, .09, '#f4fff9'), voxel(0, 1.096, -.08, .09, .02, .1, '#f4fff9'),
      voxel(0, 1.096, .08, .09, .02, .1, '#f4fff9')],
    head: { y: .72, z: 0, boxes: [voxel(0, .15, 0, .62, .24, .62, '#8fe3d2'), voxel(0, .01, 0, .7, .07, .7, '#62c9bc'),
      ...eyes(.13, .15, -.322, .085), ...mirror(.23, .085, -.316, .07, .04, .012, '#f7a8b8'),
      voxel(0, .08, -.316, .09, .028, .012, '#1f6d68')] },
    limbs: [[-.24, -.2], [.24, -.2], [-.24, .2], [.24, .2], [0, .06]].flatMap(([x, z], i) =>
      [voxel(x, .6, z, .08, .2, .08, '#8fe3d2'), voxel(x + (i % 2 ? .05 : -.05), .43, z, .08, .18, .08, '#b9f2e6'),
        voxel(x, .27, z, .07, .18, .07, '#62c9bc'), voxel(x + (i % 2 ? .04 : -.04), .11, z, .06, .18, .06, '#b9f2e6')]),
  },
  // Cobra d'água verde-oliva em S, manchas escuras, barriga amarela e língua bífida.
  Sucurim: {
    body: [
      ...[[0, -.3], [.14, -.14], [.18, .06], [.08, .24], [-.1, .34], [-.18, .52], [-.1, .7]].flatMap(([x, z], i) => [
        voxel(x, .14 + i * .0015, z, .24, .2, .22, '#748a32'), voxel(x, .055, z, .2, .046, .23, '#e6cf6a'),
        voxel(x + (i % 2 ? .05 : -.05), .244 + i * .0015, z, .11, .016, .11, '#2e3818')]),
      voxel(0, .27, -.35, .21, .24, .18, '#748a32'), voxel(0, .24, -.443, .13, .18, .012, '#e6cf6a'),
    ],
    head: { y: .42, z: -.38, boxes: [voxel(0, .04, -.07, .3, .18, .3, '#83993a'), voxel(0, -.06, -.09, .26, .05, .26, '#e6cf6a'),
      ...eyes(.085, .08, -.224, .065), ...mirror(.152, .06, -.06, .014, .05, .2, '#2e3818'),
      voxel(0, -.045, -.27, .035, .016, .12, '#e0405a'), ...mirror(.025, -.045, -.35, .02, .016, .06, '#e0405a')] },
    tail: { y: .12, z: .78, boxes: [voxel(.02, 0, .07, .17, .15, .2, '#748a32'), voxel(.11, -.02, .22, .12, .11, .18, '#5f7228'),
      voxel(.2, -.04, .34, .07, .07, .14, '#2e3818')] },
  },
  // Peixe-boi cinza roliço: focinho largo com bigodes, nadadeiras com unhas e cauda em remo.
  'Peixe-boim': {
    body: [voxel(0, .42, .06, .66, .56, .7, '#8b939b'), voxel(0, .42, .06, .56, .66, .6, '#8b939b'),
      voxel(0, .14, .05, .5, .12, .56, '#c2c6c8')],
    limbs: mirror(.39, .24, -.18, .14, .1, .3, '#727a83'),
    head: { y: .44, z: -.28, boxes: [voxel(0, .03, -.12, .46, .42, .26, '#959da5'), voxel(0, -.09, -.3, .4, .22, .14, '#b4b9bd'),
      ...mirror(.09, -.03, -.374, .05, .04, .012, '#454b52'), voxel(0, -.14, -.373, .2, .022, .012, '#5b5258'),
      ...[[.13, -.08], [.16, -.12], [.09, -.1]].flatMap(([x, y]) => mirror(x, y, -.376, .022, .022, .012, '#f4efe2')),
      ...eyes(.15, .12, -.252, .065)] },
    tail: { y: .34, z: .4, boxes: [voxel(0, 0, .08, .34, .26, .18, '#8b939b'), voxel(0, -.04, .28, .5, .09, .26, '#727a83'),
      voxel(0, -.04, .43, .34, .08, .08, '#727a83')] },
  },
  // Baleia azul-noite: cabeçorra, ventre estriado, pintas de estrela e um quarto de lua na testa.
  Baleluna: {
    body: [voxel(0, .72, -.2, 1.1, .96, 1.2, '#1f2d5c'), voxel(0, .68, .62, .86, .74, .56, '#1f2d5c'),
      voxel(0, .25, -.2, 1.0, .1, 1.21, '#aab8dc'),
      ...[-.3, -.1, .1, .3].map(x => voxel(x, .197, -.2, .05, .016, 1.19, '#6f7fae')),
      // Lua crescente deitada no alto da testa.
      voxel(-.06, 1.212, -.45, .12, .025, .34, '#ffe38a'), voxel(.04, 1.212, -.62, .16, .025, .1, '#ffe38a'),
      voxel(.04, 1.212, -.28, .16, .025, .1, '#ffe38a'),
      ...[[.34, -.05], [-.3, .2], [.18, .3], [-.36, -.55], [.3, -.6]].map(([x, z]) => voxel(x, 1.207, z, .07, .015, .07, '#fff6cf')),
      ...[[.95, -.3], [.72, .05], [1.02, .2], [.62, -.55]].flatMap(([y, z]) => mirror(.557, y, z, .015, .07, .07, '#fff6cf')),
      voxel(0, 1.215, .1, .12, .03, .08, '#0f1836')],
    head: { y: .62, z: -.8, boxes: [voxel(0, .08, -.06, 1.0, .72, .12, '#23336a'), voxel(0, -.29, -.06, .98, .2, .13, '#aab8dc'),
      voxel(0, -.17, -.129, .8, .035, .014, '#0f1836'), ...eyes(.34, .06, -.132, .12),
      ...mirror(.4, -.08, -.127, .12, .06, .012, '#8f7fc4')] },
    limbs: mirror(.7, .38, -.3, .34, .09, .4, '#2c3f7c'),
    tail: { y: .7, z: .9, boxes: [voxel(0, 0, .16, .46, .4, .36, '#1f2d5c'), voxel(0, .06, .44, .24, .22, .24, '#23336a'),
      ...mirror(.28, .12, .64, .46, .09, .28, '#2c3f7c'), voxel(0, .11, .57, .2, .085, .18, '#2c3f7c')] },
  },
};
