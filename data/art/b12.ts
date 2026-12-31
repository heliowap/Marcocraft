// Arte voxel autoral do lote B12 (#0354–#0386).
// Y para cima, frente em -Z. As caixas descrevem proporções; o porte vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #359 Absol — quadrúpede branco com juba pontuda, foice única e cauda em lâmina.
const ABSOL: SpeciesArt = {
  build(h) {
    const pelo = '#f0eff4';
    const sombra = '#cbd2e4';
    const mascara = '#3a4969';
    const lamina = '#566687';
    const oval = '#7489af';
    const iris = '#df6c68';

    h.box(0, 0.63, 0.04, 0.44, 0.40, 0.84, pelo, 'body');
    h.pair(0.18, 0.32, -0.25, 0.18, 0.49, 0.23, pelo, 'limb');
    h.pair(0.19, 0.085, -0.29, 0.21, 0.17, 0.28, sombra, 'limb');
    h.pair(0.19, 0.045, -0.43, 0.13, 0.09, 0.10, mascara, 'limb');
    h.pair(0.18, 0.35, 0.34, 0.22, 0.50, 0.28, pelo, 'limb');
    h.pair(0.19, 0.085, 0.42, 0.21, 0.17, 0.28, sombra, 'limb');

    // A juba abre nos ombros e desce para a frente do peito.
    h.box(0, 0.76, -0.34, 0.52, 0.42, 0.38, pelo, 'body');
    h.box(0, 0.56, -0.49, 0.22, 0.28, 0.25, sombra, 'body');
    h.pair(0.27, 0.89, -0.29, 0.22, 0.15, 0.23, pelo, 'body');

    h.box(0, 1.08, -0.56, 0.51, 0.37, 0.44, pelo, 'head');
    h.box(0, 0.99, -0.78, 0.42, 0.22, 0.17, mascara, 'head');
    h.box(0, 0.92, -0.87, 0.26, 0.125, 0.17, mascara, 'head');
    h.pair(0.137, 1.015, -0.866, 0.10, 0.075, 0.037, iris, 'head');
    h.box(0.235, 1.055, -0.74, 0.13, 0.29, 0.20, pelo, 'head');
    h.box(-0.02, 1.16, -0.793, 0.091, 0.145, 0.046, oval, 'head');

    // A foice nasce de um lado da cabeça e volta sobre a testa.
    h.box(-0.28, 1.18, -0.48, 0.19, 0.20, 0.15, lamina, 'head');
    h.box(-0.37, 1.33, -0.43, 0.16, 0.22, 0.16, lamina, 'head');
    h.box(-0.30, 1.49, -0.40, 0.20, 0.18, 0.15, lamina, 'head');
    h.box(-0.15, 1.58, -0.32, 0.25, 0.13, 0.14, lamina, 'head');
    h.box(0.045, 1.625, -0.25, 0.20, 0.072, 0.11, lamina, 'head');

    h.box(0, 0.83, 0.46, 0.19, 0.21, 0.24, lamina, 'tail');
    h.box(-0.04, 1.04, 0.64, 0.17, 0.27, 0.28, lamina, 'tail');
    h.box(-0.09, 1.22, 0.83, 0.10, 0.14, 0.18, lamina, 'tail');
  },
};

// #373 Salamence — dragão azul quadrúpede com duas meias-luas rubras no dorso.
const SALAMENCE: SpeciesArt = {
  build(h) {
    const escama = '#39a2bb';
    const escamaEscura = '#237b97';
    const membrana = '#a65364';
    const crista = '#bd6370';
    const placa = '#dee3e7';
    const olho = '#f2edf1';

    h.box(0, 0.46, 0.03, 0.84, 0.49, 1.03, escama, 'body');
    h.box(0, 0.30, -0.035, 0.66, 0.23, 0.72, placa, 'body');
    h.box(0, 0.62, -0.53, 0.29, 0.39, 0.24, crista, 'head');
    h.pair(0.375, 0.22, -0.32, 0.29, 0.44, 0.31, escama, 'limb');
    h.pair(0.38, 0.19, 0.40, 0.32, 0.38, 0.35, escama, 'limb');
    h.pair(0.39, 0.045, -0.49, 0.21, 0.09, 0.12, placa, 'limb');
    h.pair(0.40, 0.042, 0.22, 0.22, 0.084, 0.12, placa, 'limb');

    h.box(0, 0.72, -0.40, 0.46, 0.45, 0.39, escama, 'head');
    h.box(0, 0.94, -0.65, 0.54, 0.235, 0.55, escama, 'head');
    h.box(0, 0.825, -0.735, 0.37, 0.15, 0.40, placa, 'head');
    h.box(0, 1.055, -0.685, 0.44, 0.12, 0.32, crista, 'head');
    h.pair(0.305, 1.015, -0.46, 0.26, 0.21, 0.37, escamaEscura, 'head');
    h.pair(0.173, 0.968, -0.91, 0.093, 0.047, 0.037, olho, 'head');

    // A raiz de cada asa é estreita; o recorte inferior abre antes da ponta.
    h.pair(0.35, 0.81, 0.09, 0.25, 0.34, 0.25, membrana, 'wing');
    h.pair(0.51, 1.00, 0.18, 0.32, 0.44, 0.36, membrana, 'wing');
    h.pair(0.74, 1.23, 0.31, 0.35, 0.43, 0.73, membrana, 'wing');
    h.pair(0.98, 1.15, 0.52, 0.25, 0.33, 0.52, membrana, 'wing');

    h.box(0, 0.43, 0.62, 0.36, 0.27, 0.44, escama, 'tail');
    h.box(0.12, 0.44, 0.91, 0.25, 0.20, 0.40, escama, 'tail');
    h.box(0.25, 0.53, 1.17, 0.135, 0.12, 0.25, escamaEscura, 'tail');
  },
};

// #376 Metagross — carapaça em disco suspensa entre quatro pernas blindadas.
const METAGROSS: SpeciesArt = {
  build(h) {
    const casco = '#6696ae';
    const coroa = '#8bb1c4';
    const junta = '#436479';
    const prata = '#c8cbd0';
    const prataEscura = '#aab3be';
    const orbita = '#222636';
    const iris = '#e64e64';

    h.box(0, 0.61, 0.09, 1.36, 0.40, 1.02, casco, 'body');
    h.box(0, 0.84, 0.10, 1.04, 0.20, 0.78, coroa, 'body');

    // Os ombros altos são fixos ao casco; as canelas sobrepõem as juntas
    // com centro baixo para girar no mesmo pivô das sapatas e garras.
    h.pair(0.615, 0.76, -0.36, 0.43, 0.48, 0.35, junta, 'body');
    h.pair(0.85, 0.38, -0.47, 0.28, 0.56, 0.34, casco, 'limb');
    h.pair(0.91, 0.145, -0.51, 0.37, 0.19, 0.41, casco, 'limb');
    h.pair(0.91, 0.058, -0.55, 0.23, 0.116, 0.26, prataEscura, 'limb');
    h.pair(0.58, 0.79, 0.44, 0.40, 0.48, 0.38, junta, 'body');
    h.pair(0.77, 0.38, 0.55, 0.26, 0.56, 0.37, casco, 'limb');
    h.pair(0.80, 0.145, 0.59, 0.36, 0.19, 0.41, casco, 'limb');
    h.pair(0.81, 0.058, 0.63, 0.21, 0.116, 0.24, prataEscura, 'limb');

    // Os dois olhos ficam nos vãos laterais do X.
    h.box(0, 0.59, -0.43, 0.79, 0.14, 0.04, orbita, 'head');
    h.pair(0.30, 0.59, -0.452, 0.118, 0.093, 0.038, iris, 'head');
    h.box(0, 0.575, -0.494, 0.29, 0.155, 0.16, prata, 'head');
    h.pair(0.205, 0.66, -0.488, 0.275, 0.135, 0.15, prata, 'head');
    h.pair(0.43, 0.75, -0.475, 0.26, 0.125, 0.13, prata, 'head');
    h.pair(0.205, 0.49, -0.488, 0.275, 0.135, 0.15, prata, 'head');
    h.pair(0.43, 0.40, -0.475, 0.26, 0.125, 0.13, prataEscura, 'head');
  },
};

export const ART_B12: Readonly<Record<number, SpeciesArt>> = {
  359: ABSOL,
  373: SALAMENCE,
  376: METAGROSS,
};
