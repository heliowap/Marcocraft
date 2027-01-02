// Arte voxel autoral do lote B32 (#0996–#1025).
// Y-up, frente em -Z, X à direita visto de frente.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

const POLTCHAGEIST: SpeciesArt = {
  build(h) {

    const ceramica = '#9c7658';
    const ceramicaEsc = '#74543e';
    const rosto = '#ece8d8';
    const tampa = '#d8ceb8';
    const verde = '#58a048';
    const verdeEsc = '#3c7830';
    const olho = '#2a2428';

    h.box(0, 0.48, 0, 0.74, 0.56, 0.62, ceramica, 'body');
    h.box(0, 0.14, 0, 0.62, 0.28, 0.52, ceramicaEsc, 'body');
    h.box(0, 0.44, -0.30, 0.60, 0.46, 0.12, rosto, 'body');
    h.pair(0.16, 0.50, -0.35, 0.14, 0.18, 0.10, olho, 'head');
    h.pair(0.16, 0.53, -0.38, 0.07, 0.08, 0.08, rosto, 'head');
    h.box(0, 0.31, -0.35, 0.22, 0.06, 0.10, olho, 'head');
    h.pair(0.08, 0.68, -0.34, 0.06, 0.06, 0.10, olho, 'head');
    h.pair(0.40, 0.58, 0.0, 0.16, 0.22, 0.22, verde, 'body');
    h.pair(0.40, 0.46, 0.0, 0.14, 0.12, 0.20, verdeEsc, 'body');
    h.box(0, 0.82, 0.0, 0.58, 0.24, 0.50, tampa, 'body');
    h.box(0, 0.96, 0.0, 0.40, 0.20, 0.34, '#f0ece0', 'body');
    h.box(0, 1.08, 0.0, 0.26, 0.16, 0.22, '#f4f0e4', 'head');
  },
};

const SINISTCHA: SpeciesArt = {
  build(h) {

    const ceramica = '#946e52';
    const ceramicaEsc = '#6c503a';
    const faixa = '#e8e4d4';
    const chasen = '#c8c878';
    const chasenEsc = '#98a850';
    const verde = '#68b050';
    const olho = '#282420';

    h.box(0, 0.16, 0.04, 0.80, 0.32, 0.62, ceramicaEsc, 'body');
    h.box(0, 0.50, 0.04, 1.10, 0.60, 0.90, ceramica, 'body');
    h.box(0, 0.84, 0.04, 1.22, 0.24, 1.00, ceramicaEsc, 'body');
    h.pair(0.58, 0.74, 0.04, 0.23, 0.18, 0.42, ceramicaEsc, 'body');
    h.box(0, 0.54, -0.40, 1.00, 0.50, 0.18, faixa, 'body');
    h.pair(0.28, 0.56, -0.47, 0.24, 0.28, 0.10, olho, 'head');
    h.pair(0.28, 0.56, -0.50, 0.12, 0.15, 0.08, faixa, 'head');
    h.box(0, 1.04, 0.04, 0.96, 0.28, 0.78, verde, 'body');
    h.box(0, 1.18, 0.02, 0.70, 0.30, 0.58, verde, 'body');
    h.pair(0.30, 1.22, -0.02, 0.22, 0.36, 0.36, chasenEsc, 'body');
    h.box(0, 1.48, 0.04, 0.44, 0.50, 0.40, chasen, 'head');
    h.box(0, 1.71, 0.04, 0.48, 0.12, 0.44, chasen, 'head');
  },
};

const OKIDOGI: SpeciesArt = {
  build(h) {

    const pelagem = '#2c2c2c';
    const pelagemEsc = '#1c1c1c';
    const verde = '#62b23c';
    const verdeEsc = '#448428';
    const mag = '#d03898';
    const amarelo = '#f0dc48';
    const rosaLingua = '#d85880';

    h.pair(0.34, 0.38, 0.02, 0.36, 0.76, 0.38, pelagem, 'limb');
    h.pair(0.34, 0.10, -0.12, 0.38, 0.20, 0.24, verde, 'limb');
    h.box(0, 1.24, 0.02, 0.92, 0.96, 0.66, pelagem, 'body');
    h.box(0, 1.42, -0.30, 0.58, 0.54, 0.14, verde, 'body');
    h.pair(0.44, 1.70, 0.06, 0.28, 0.30, 0.44, pelagemEsc, 'body');
    h.pair(0.30, 1.72, -0.36, 0.20, 0.20, 0.20, mag, 'body');
    h.pair(0.44, 1.66, -0.30, 0.22, 0.20, 0.22, mag, 'body');
    h.pair(0.56, 1.36, -0.04, 0.34, 0.64, 0.40, pelagem, 'body');
    h.pair(0.76, 1.14, -0.12, 0.24, 0.42, 0.32, verde, 'body');
    h.pair(0.78, 1.16, -0.26, 0.12, 0.12, 0.12, mag, 'body');
    h.box(0, 1.74, -0.02, 0.44, 0.26, 0.40, verdeEsc, 'head');
    h.box(0, 1.98, -0.06, 0.56, 0.40, 0.46, pelagem, 'head');
    h.pair(0.20, 2.20, -0.04, 0.16, 0.16, 0.20, pelagem, 'head');
    h.pair(0.20, 2.17, -0.14, 0.08, 0.10, 0.10, verde, 'head');
    h.box(0, 2.06, -0.28, 0.32, 0.18, 0.10, verde, 'head');
    h.pair(0.11, 2.06, -0.31, 0.09, 0.08, 0.10, amarelo, 'head');
    h.box(0, 1.88, -0.34, 0.32, 0.20, 0.22, pelagemEsc, 'head');
    h.box(0, 1.80, -0.42, 0.16, 0.14, 0.12, rosaLingua, 'head');
  },
};

const MUNKIDORI: SpeciesArt = {
  build(h) {

    const preto = '#26262c';
    const cinzaPel = '#383840';
    const azulFace = '#80a8dc';
    const azulEsc = '#5c84bc';
    const azulClaro = '#a8c8f0';
    const rosaBand = '#e048a0';
    const rosaEsc = '#b8307c';
    const olho = '#f0e040';

    h.pair(0.16, 0.32, 0.02, 0.18, 0.64, 0.22, preto, 'limb');
    h.pair(0.16, 0.07, -0.10, 0.20, 0.14, 0.26, azulEsc, 'limb');
    h.box(0, 0.93, 0.02, 0.46, 0.70, 0.34, preto, 'body');
    h.box(0, 1.04, -0.15, 0.22, 0.22, 0.12, azulClaro, 'body');
    h.pair(0.26, 1.06, 0.0, 0.20, 0.44, 0.24, cinzaPel, 'body');
    h.pair(0.35, 0.82, -0.04, 0.24, 0.30, 0.20, preto, 'body');
    h.pair(0.52, 0.76, -0.06, 0.22, 0.22, 0.22, azulEsc, 'body');
    h.box(0, 1.42, -0.02, 0.48, 0.40, 0.40, preto, 'head');
    h.box(0, 1.40, -0.20, 0.40, 0.32, 0.10, azulFace, 'head');
    h.pair(0.09, 1.43, -0.22, 0.09, 0.06, 0.10, olho, 'head');
    h.box(0, 1.32, -0.25, 0.18, 0.10, 0.12, azulClaro, 'head');
    h.pair(0.24, 1.54, -0.12, 0.20, 0.22, 0.22, rosaBand, 'head');
    h.pair(0.31, 1.60, -0.16, 0.12, 0.14, 0.16, rosaEsc, 'head');
    h.box(0, 1.63, 0.0, 0.18, 0.14, 0.20, preto, 'head');
  },
};

export const ART_B32: Readonly<Record<number, SpeciesArt>> = {
  1012: POLTCHAGEIST,
  1013: SINISTCHA,
  1014: OKIDOGI,
  1015: MUNKIDORI,
};
