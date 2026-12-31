// Arte voxel autoral do lote B15 (#0459–#0493).
// Y para cima, frente em -Z. O porte final vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #479 Rotom (base) — gota de plasma suspensa entre dois raios.
const ROTOM: SpeciesArt = {
  build(h) {
    const aura = '#93cacd';
    const raio = '#d9f9f8';
    const plasma = '#ed8d4e';
    const crista = '#f4a16a';
    const gota = '#d4773b';
    const esclera = '#fff9ec';
    const iris = '#3579af';
    const boca = '#754128';

    h.box(0, 0.73, 0, 0.57, 0.42, 0.34, aura, 'body');
    h.box(0, 0.73, 0, 0.43, 0.59, 0.32, aura, 'body');
    h.box(0, 0.42, 0.01, 0.24, 0.21, 0.22, aura, 'body');
    h.box(0, 0.248, 0.02, 0.095, 0.24, 0.15, aura, 'body');

    h.box(0, 0.74, -0.07, 0.45, 0.32, 0.29, plasma, 'head');
    h.box(0, 0.74, -0.07, 0.33, 0.43, 0.27, plasma, 'head');
    h.box(0, 0.445, -0.062, 0.17, 0.115, 0.22, gota, 'body');
    h.box(0, 1.10, 0.025, 0.23, 0.32, 0.25, aura, 'head');
    h.box(0, 1.26, 0.055, 0.145, 0.25, 0.19, aura, 'head');
    h.box(0, 1.40, 0.085, 0.065, 0.18, 0.12, aura, 'head');
    h.box(0, 1.123, -0.048, 0.105, 0.37, 0.16, crista, 'head');
    h.pair(0.137, 0.786, -0.208, 0.108, 0.145, 0.068, esclera, 'head');
    h.pair(0.128, 0.78, -0.247, 0.057, 0.098, 0.034, iris, 'head');
    h.box(0, 0.669, -0.215, 0.090, 0.022, 0.029, boca, 'head');

    // Os raios pertencem à aura, sem pivôs de pernas ou peças desligadas.
    h.pair(0.322, 0.653, 0.012, 0.19, 0.083, 0.12, aura, 'body');
    h.pair(0.467, 0.589, 0.026, 0.24, 0.092, 0.10, raio, 'body');
    h.pair(0.582, 0.530, 0.035, 0.21, 0.083, 0.093, raio, 'body');
    h.pair(0.456, 0.467, 0.042, 0.23, 0.073, 0.086, aura, 'body');
    h.pair(0.569, 0.412, 0.051, 0.25, 0.069, 0.081, raio, 'body');
    h.pair(0.74, 0.372, 0.062, 0.224, 0.055, 0.068, raio, 'body');
    h.pair(0.883, 0.341, 0.073, 0.15, 0.040, 0.057, aura, 'body');
  },
};

// #483 Dialga (normal) — quadrúpede azul com pescoço erguido e placas de prata.
const DIALGA: SpeciesArt = {
  build(h) {
    const escama = '#30476d';
    const fundo = '#263453';
    const ciano = '#81cbdc';
    const prata = '#d0dbe9';
    const placa = '#a3b4cb';
    const greva = '#859fbc';
    const gema = '#4175c4';
    const iris = '#d88571';

    h.box(0, 1.02, 0.13, 0.85, 0.50, 1.20, escama, 'body');

    // Canelas e pés da mesma fila têm o mesmo pivô na caminhada.
    h.pair(0.35, 0.65, -0.39, 0.27, 0.95, 0.35, escama, 'limb');
    h.pair(0.41, 0.19, -0.54, 0.22, 0.38, 0.37, greva, 'limb');
    h.pair(0.385, 0.66, 0.53, 0.31, 0.94, 0.45, fundo, 'limb');
    h.pair(0.47, 0.18, 0.65, 0.23, 0.36, 0.35, greva, 'limb');

    h.box(0, 1.27, -0.53, 0.74, 0.30, 0.39, prata, 'body');
    h.box(0, 1.068, -0.56, 0.32, 0.36, 0.28, placa, 'body');
    h.box(0, 1.22, -0.742, 0.20, 0.181, 0.13, gema, 'body');
    h.box(0, 1.45, -0.423, 0.43, 0.70, 0.46, escama, 'body');
    h.box(0, 1.84, -0.585, 0.325, 0.64, 0.36, escama, 'body');
    h.box(0, 1.78, -0.748, 0.125, 0.63, 0.10, ciano, 'body');

    h.box(0, 2.138, -0.67, 0.35, 0.33, 0.43, fundo, 'head');
    h.box(0, 2.065, -0.846, 0.41, 0.15, 0.31, prata, 'head');
    h.pair(0.153, 2.14, -0.885, 0.083, 0.055, 0.10, iris, 'head');
    h.pair(0.11, 2.35, -0.43, 0.13, 0.43, 0.43, ciano, 'head');
    h.pair(0.12, 2.572, -0.20, 0.085, 0.25, 0.34, placa, 'head');

    // Leque rígido da anca, com as pontas livres escalonadas para trás.
    h.box(0, 1.52, 0.42, 0.12, 0.78, 0.27, prata, 'body');
    h.pair(0.15, 1.49, 0.59, 0.20, 0.60, 0.30, placa, 'body');
    h.pair(0.31, 1.435, 0.775, 0.23, 0.42, 0.35, prata, 'body');

    h.box(0, 0.985, 0.90, 0.33, 0.25, 0.64, fundo, 'tail');
    h.box(0, 1.126, 1.30, 0.15, 0.19, 0.40, escama, 'tail');
  },
};

// #484 Palkia (normal) — bípede perolado com ombros de gema e cauda em gancho.
const PALKIA: SpeciesArt = {
  build(h) {
    const perolado = '#e6dfe5';
    const lilas = '#b9b6cb';
    const garra = '#ebedf7';
    const faixa = '#ab5798';
    const perola = '#f6b6b1';
    const sombra = '#5e5c72';
    const iris = '#cf645b';

    h.box(0, 0.88, 0.08, 0.77, 0.64, 0.60, lilas, 'body');
    h.box(0, 1.315, -0.13, 0.65, 0.68, 0.70, perolado, 'body');
    h.pair(0.17, 1.05, -0.364, 0.083, 0.52, 0.33, faixa, 'body');

    h.pair(0.33, 0.546, -0.025, 0.43, 0.77, 0.56, perolado, 'limb');
    h.pair(0.36, 0.163, 0.058, 0.35, 0.326, 0.59, garra, 'limb');
    h.pair(0.425, 1.27, -0.128, 0.28, 0.48, 0.41, lilas, 'limb');
    h.pair(0.49, 1.073, -0.425, 0.198, 0.179, 0.33, sombra, 'limb');

    // As pérolas ficam na face lateral dos discos, acima do pivô dos braços.
    h.pair(0.473, 1.503, -0.013, 0.38, 0.43, 0.45, perolado, 'body');
    h.pair(0.671, 1.515, -0.053, 0.10, 0.285, 0.285, faixa, 'body');
    h.pair(0.727, 1.522, -0.065, 0.068, 0.191, 0.191, perola, 'body');

    h.pair(0.46, 1.63, 0.23, 0.42, 0.26, 0.60, lilas, 'wing');
    h.pair(0.70, 1.80, 0.58, 0.27, 0.16, 0.64, perolado, 'wing');

    h.box(0, 1.641, -0.61, 0.43, 0.25, 0.91, perolado, 'head');
    h.box(0, 1.76, -0.698, 0.29, 0.12, 0.86, lilas, 'head');
    h.box(0, 1.53, -0.965, 0.265, 0.085, 0.32, sombra, 'head');
    h.pair(0.153, 1.631, -1.05, 0.10, 0.059, 0.107, iris, 'head');

    h.box(0, 0.745, 0.409, 0.46, 0.36, 0.65, lilas, 'tail');
    h.box(0, 0.732, 0.828, 0.28, 0.26, 0.52, perolado, 'tail');
    h.box(0, 1.019, 1.076, 0.13, 0.45, 0.16, perolado, 'tail');
  },
};

export const ART_B15: Readonly<Record<number, SpeciesArt>> = {
  479: ROTOM,
  483: DIALGA,
  484: PALKIA,
};
