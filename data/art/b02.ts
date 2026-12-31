// Arte voxel autoral do lote B02 (#0032–#0061).
// Y-up, frente em -Z; o compilador normaliza as proporções ao porte da espécie.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #38 Ninetales — /tmp/opencode/refs/ninetales.json.
const NINETALES: SpeciesArt = {
  build(h) {
    const pelo = '#eee49b';
    const creme = '#f8efb5';
    const orelha = '#d4c288';
    const raiz = '#d8cc8e';
    const pluma = '#f7edaa';
    const plumaBaixa = '#e9d489';
    const dourado = '#e9ab4c';
    const rubi = '#b64763';
    const nariz = '#323038';

    // O porte esguio aparece nas quatro pernas longas e no pescoço erguido.
    h.box(0, 0.62, -0.02, 0.49, 0.35, 0.91, pelo, 'body', { name: 'dorso' });
    h.pair(0.16, 0.27, -0.37, 0.13, 0.54, 0.17, pelo, 'limb');
    h.pair(0.18, 0.26, 0.30, 0.16, 0.52, 0.21, pelo, 'limb');
    h.box(0, 0.84, -0.35, 0.30, 0.53, 0.33, pelo, 'body');
    h.box(0, 0.77, -0.46, 0.34, 0.37, 0.19, creme, 'body');

    // Cabeça fina, focinho comprido, olhos rubros, orelhas de raposa e topete.
    h.box(0, 1.13, -0.42, 0.30, 0.24, 0.31, pelo, 'head');
    h.box(0, 1.09, -0.59, 0.17, 0.11, 0.24, pelo, 'head');
    h.box(0, 1.11, -0.71, 0.08, 0.055, 0.047, nariz, 'head');
    h.pair(0.119, 1.162, -0.55, 0.08, 0.053, 0.093, rubi, 'head');
    h.pair(0.108, 1.28, -0.39, 0.114, 0.17, 0.13, orelha, 'head');
    h.pair(0.138, 1.39, -0.38, 0.063, 0.13, 0.076, pelo, 'head');
    h.box(0, 1.30, -0.24, 0.16, 0.17, 0.30, creme, 'head');

    // Nove plumas: uma alta no centro, dois pares erguidos e dois pares
    // baixos. As alturas e profundidades escalonadas separam os contornos.
    h.box(...h.at('dorso.back', 0, 0.12, 0.17), 0.49, 0.26, 0.41, raiz, 'tail');
    h.box(0, 1.135, 0.81, 0.24, 0.74, 0.53, pluma, 'tail');
    h.box(0, 1.51, 0.70, 0.16, 0.23, 0.31, creme, 'tail');
    h.pair(0.29, 1.095, 1.125, 0.21, 0.68, 0.54, creme, 'tail');
    h.pair(0.54, 0.96, 0.92, 0.23, 0.54, 0.45, pluma, 'tail');
    h.pair(0.24, 0.63, 1.005, 0.31, 0.29, 0.72, plumaBaixa, 'tail');
    h.pair(0.54, 0.66, 0.84, 0.35, 0.26, 0.47, creme, 'tail');
    h.pair(0.68, 0.55, 0.61, 0.16, 0.15, 0.24, dourado, 'tail');
  },
};

// #59 Arcanine — /tmp/opencode/refs/arcanine.json.
const ARCANINE: SpeciesArt = {
  build(h) {
    const laranja = '#dc8b4f';
    const listra = '#303941';
    const juba = '#eed3a5';
    const focinho = '#f2ddb5';
    const pluma = '#e5cda9';
    const sombra = '#cdb394';
    const olhoENariz = '#2d333b';

    // Quatro patas grossas sob o corpo longo, com tufos junto aos jarretes.
    h.box(0, 0.69, 0.07, 0.75, 0.51, 1.20, laranja, 'body');
    h.pair(0.25, 0.29, -0.40, 0.24, 0.58, 0.27, laranja, 'limb');
    h.pair(0.27, 0.29, 0.46, 0.22, 0.58, 0.27, laranja, 'limb');
    h.pair(0.28, 0.27, 0.60, 0.26, 0.24, 0.30, juba, 'limb');

    // Listras escuras que envolvem os flancos, em degraus inclinados,
    // e uma listra dianteira que deixa o laranja das patas exposto.
    h.box(0, 0.813, -0.29, 0.780, 0.292, 0.18, listra, 'body');
    h.box(0, 0.608, -0.18, 0.782, 0.26, 0.175, listra, 'body');
    h.box(0, 0.820, 0.25, 0.776, 0.285, 0.18, listra, 'body');
    h.box(0, 0.610, 0.36, 0.780, 0.27, 0.17, listra, 'body');
    h.pair(0.25, 0.32, -0.40, 0.26, 0.12, 0.29, listra, 'limb');

    // O babador cai no peito, com bochechas abertas e crista acima dos olhos.
    h.box(0, 0.855, -0.47, 0.59, 0.54, 0.39, juba, 'body');
    h.box(0, 0.607, -0.58, 0.31, 0.34, 0.23, juba, 'body');
    h.pair(0.32, 1.026, -0.55, 0.30, 0.24, 0.31, juba, 'head');
    h.box(0, 1.151, -0.645, 0.53, 0.28, 0.33, laranja, 'head');
    h.box(0.012, 1.366, -0.61, 0.38, 0.28, 0.32, juba, 'head');
    h.box(-0.058, 1.509, -0.52, 0.22, 0.24, 0.27, juba, 'head');
    h.pair(0.34, 1.274, -0.653, 0.22, 0.15, 0.18, laranja, 'head');
    h.pair(0.173, 1.157, -0.799, 0.113, 0.071, 0.077, olhoENariz, 'head');
    h.box(0, 1.064, -0.82, 0.37, 0.17, 0.24, focinho, 'head');
    h.box(0, 1.116, -0.946, 0.13, 0.077, 0.07, olhoENariz, 'head');

    // A cauda única ergue o volume junto à garupa e recurva a ponta para trás.
    h.box(0.04, 0.89, 0.59, 0.26, 0.41, 0.31, sombra, 'tail');
    h.box(0.09, 1.16, 0.77, 0.51, 0.58, 0.55, pluma, 'tail');
    h.box(0.12, 1.42, 0.87, 0.34, 0.29, 0.32, juba, 'tail');
    h.box(0.19, 1.13, 1.09, 0.31, 0.27, 0.31, pluma, 'tail');
  },
};

export const ART_B02: Readonly<Record<number, SpeciesArt>> = {
  38: NINETALES,
  59: ARCANINE,
};
