// Arte voxel autoral do lote B14 (#0423–#0458).
// Y para cima, frente em -Z. O porte final vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #443 Gible — boca quase do tamanho do corpo, com nadadeira única na cabeça.
const GIBLE: SpeciesArt = {
  build(h) {
    const azul = '#527583';
    const dorso = '#456774';
    const braco = '#5c7f8e';
    const anel = '#70b4c6';
    const maxilar = '#c65334';
    const boca = '#573739';
    const lingua = '#d08783';
    const marfim = '#f6f0df';
    const pupila = '#211e23';

    h.box(0, 0.39, 0.11, 0.70, 0.54, 0.55, azul, 'body');
    h.box(0, 0.31, 0.22, 0.62, 0.35, 0.49, dorso, 'body');
    h.pair(0.27, 0.265, 0.02, 0.27, 0.34, 0.33, azul, 'limb');
    h.pair(0.29, 0.085, -0.07, 0.26, 0.17, 0.36, dorso, 'limb');
    h.pair(0.38, 0.54, -0.177, 0.25, 0.17, 0.32, braco, 'limb');

    // O fundo recuado deixa a abertura livre no perfil, entre os maxilares.
    h.box(0, 0.36, -0.24, 0.57, 0.21, 0.53, maxilar, 'head');
    h.box(0, 0.25, -0.16, 0.43, 0.16, 0.49, maxilar, 'head');
    h.box(0, 0.57, -0.21, 0.63, 0.32, 0.28, boca, 'head');
    h.box(0, 0.47, -0.365, 0.43, 0.10, 0.24, lingua, 'head');
    h.box(0, 0.79, 0.01, 0.78, 0.39, 0.69, azul, 'head');
    h.box(0, 0.82, -0.299, 0.72, 0.18, 0.43, azul, 'head');
    h.box(0, 0.737, -0.33, 0.68, 0.06, 0.36, boca, 'head');
    h.pair(0.22, 0.691, -0.441, 0.083, 0.117, 0.083, marfim, 'head');
    h.pair(0.30, 0.838, -0.491, 0.15, 0.15, 0.095, marfim, 'head');
    h.pair(0.313, 0.85, -0.522, 0.13, 0.12, 0.055, pupila, 'head');

    // Projeções laterais curtas com anel ciano e pontas azuladas.
    h.pair(0.404, 0.81, -0.068, 0.18, 0.193, 0.30, anel, 'head');
    h.pair(0.481, 0.815, -0.075, 0.14, 0.158, 0.23, azul, 'head');
    h.box(0, 0.985, 0.155, 0.185, 0.23, 0.52, azul, 'head');
    h.box(0, 1.095, 0.31, 0.145, 0.19, 0.42, azul, 'head');
    h.box(0, 1.18, 0.45, 0.095, 0.13, 0.30, azul, 'head');
    h.chain(0, 0.28, 0.41, 0, 0.018, 0.155, 2,
      [[0.38, 0.25, 0.33], [0.20, 0.13, 0.31]], dorso, 'tail');
  },
};

// #444 Gabite — bípede esguio, barbatanas em lâmina e barriga lavanda.
const GABITE: SpeciesArt = {
  build(h) {
    const azul = '#565f8a';
    const dorsal = '#444c73';
    const lavanda = '#9b9abb';
    const peito = '#cd5835';
    const marfim = '#eee9d9';
    const iris = '#ffd053';

    h.box(0, 0.892, -0.021, 0.44, 0.81, 0.47, azul, 'body');
    h.box(0, 0.51, -0.027, 0.49, 0.32, 0.50, lavanda, 'body');
    h.box(0, 0.765, -0.224, 0.40, 0.40, 0.19, peito, 'body');
    h.box(0, 1.11, -0.249, 0.245, 0.43, 0.13, peito, 'body');
    h.box(0, 1.042, 0.27, 0.145, 0.49, 0.37, dorsal, 'body');
    h.box(0, 1.277, 0.421, 0.10, 0.32, 0.19, dorsal, 'body');

    h.pair(0.305, 0.365, 0.035, 0.31, 0.47, 0.37, azul, 'limb');
    h.pair(0.35, 0.13, -0.016, 0.24, 0.26, 0.36, azul, 'limb');
    h.pair(0.357, 0.055, -0.2, 0.16, 0.11, 0.16, marfim, 'limb');
    h.pair(0.372, 0.442, -0.14, 0.103, 0.22, 0.14, marfim, 'limb');
    h.pair(0.316, 0.985, -0.018, 0.29, 0.135, 0.19, azul, 'limb');
    h.pair(0.526, 0.915, -0.048, 0.31, 0.15, 0.23, azul, 'limb');
    h.pair(0.55, 0.825, -0.155, 0.105, 0.175, 0.14, marfim, 'limb');

    h.box(0, 1.36, -0.166, 0.43, 0.325, 0.44, azul, 'head');
    h.box(0, 1.374, -0.396, 0.53, 0.156, 0.325, azul, 'head');
    h.pair(0.20, 1.302, -0.465, 0.135, 0.09, 0.145, iris, 'head');
    h.pair(0.258, 1.413, -0.201, 0.17, 0.195, 0.31, lavanda, 'head');
    h.pair(0.346, 1.421, -0.208, 0.135, 0.163, 0.27, azul, 'head');

    h.box(0, 0.53, 0.429, 0.42, 0.32, 0.49, azul, 'tail');
    h.box(0, 0.55, 0.717, 0.15, 0.34, 0.29, dorsal, 'tail');
  },
};

// #445 Garchomp — silhueta de tubarão-martelo, antebraços alados e manchas ouro.
const GARCHOMP: SpeciesArt = {
  build(h) {
    const azul = '#485374';
    const dorso = '#353c57';
    const lobos = '#535f81';
    const vermelho = '#ce5c47';
    const ouro = '#ffcb44';
    const iris = '#eabc4e';
    const marfim = '#f0ebdc';
    const boca = '#56363a';

    h.box(0, 0.77, 0.105, 0.66, 0.58, 0.60, azul, 'body');
    h.box(0, 1.26, -0.045, 0.49, 0.69, 0.48, azul, 'body');
    h.box(0, 1.147, -0.26, 0.49, 0.45, 0.18, vermelho, 'body');
    h.box(0, 1.465, -0.307, 0.31, 0.31, 0.17, vermelho, 'body');
    h.box(0, 0.844, -0.258, 0.30, 0.25, 0.234, ouro, 'body');
    h.box(0, 1.165, 0.393, 0.17, 0.58, 0.49, dorso, 'body');

    // Cada pé gira com a própria coxa. As lâminas fazem parte dos braços.
    h.pair(0.435, 0.46, 0.06, 0.43, 0.59, 0.48, azul, 'limb');
    h.pair(0.51, 0.15, -0.017, 0.32, 0.30, 0.45, azul, 'limb');
    h.pair(0.511, 0.065, -0.246, 0.21, 0.13, 0.18, marfim, 'limb');
    h.pair(0.414, 1.27, -0.036, 0.47, 0.185, 0.27, azul, 'limb');
    h.pair(0.764, 1.185, -0.048, 0.49, 0.28, 0.27, azul, 'limb');
    h.pair(0.837, 0.985, 0.022, 0.36, 0.56, 0.255, azul, 'limb');
    h.pair(1.02, 1.138, -0.09, 0.18, 0.195, 0.155, marfim, 'limb');

    h.box(0, 1.75, -0.16, 0.56, 0.34, 0.49, azul, 'head');
    h.box(0, 1.749, -0.42, 0.465, 0.205, 0.36, azul, 'head');
    h.pair(0.375, 1.858, -0.151, 0.25, 0.243, 0.49, lobos, 'head');
    h.pair(0.212, 1.644, -0.494, 0.139, 0.078, 0.13, iris, 'head');
    h.box(0, 1.794, -0.586, 0.17, 0.127, 0.067, ouro, 'head');
    h.box(0, 1.627, -0.465, 0.335, 0.078, 0.25, boca, 'head');

    h.chain(0, 0.646, 0.40, 0, -0.10, 0.37, 2,
      [[0.49, 0.37, 0.48], [0.25, 0.22, 0.49]], dorso, 'tail');
  },
};

export const ART_B14: Readonly<Record<number, SpeciesArt>> = {
  443: GIBLE,
  444: GABITE,
  445: GARCHOMP,
};
