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

// #360 Wynaut — cabeça larga e baixa, gota na testa e abas longas quase até o chão.
const WYNAUT: SpeciesArt = {
  build(h) {
    const pele = '#74c8d0';
    const aba = '#61b5c3';
    const ponta = '#90d5db';
    const tufo = '#86d2d8';
    const olho = '#26363b';
    const boca = '#923e47';
    const lingua = '#ed9597';
    const cauda = '#3a4045';
    const mancha = '#f9f8ee';

    h.box(0, 0.302, 0.026, 0.43, 0.34, 0.39, pele, 'body');
    h.box(0, 0.192, 0.006, 0.56, 0.17, 0.46, pele, 'body');
    h.box(0, 0.120, -0.125, 0.235, 0.105, 0.27, aba, 'body');
    h.pair(0.135, 0.078, -0.042, 0.23, 0.156, 0.32, aba, 'limb');

    // As abas descem da cabeça e viram com ela; só os pés fazem a passada.
    h.pair(0.376, 0.494, -0.029, 0.181, 0.609, 0.25, aba, 'head');
    h.pair(0.467, 0.144, -0.045, 0.235, 0.186, 0.207, ponta, 'head');

    h.box(0, 0.636, -0.068, 0.78, 0.395, 0.55, pele, 'head');
    h.box(0, 0.800, -0.044, 0.64, 0.182, 0.49, pele, 'head');
    h.box(0, 0.459, -0.079, 0.62, 0.239, 0.52, pele, 'head');
    h.box(-0.015, 0.859, -0.227, 0.247, 0.153, 0.30, tufo, 'head');
    h.box(-0.079, 0.950, -0.342, 0.289, 0.197, 0.34, tufo, 'head');
    h.box(-0.139, 1.035, -0.427, 0.214, 0.148, 0.236, tufo, 'head');

    // Os olhos em acento e a risada são desenhos rasos no rosto, sem focinho.
    h.pair(0.119, 0.709, -0.342, 0.053, 0.050, 0.032, olho, 'head');
    h.pair(0.159, 0.743, -0.342, 0.054, 0.049, 0.032, olho, 'head');
    h.pair(0.198, 0.710, -0.342, 0.053, 0.050, 0.032, olho, 'head');
    h.box(0, 0.627, -0.341, 0.54, 0.069, 0.035, boca, 'head');
    h.box(0, 0.574, -0.341, 0.461, 0.085, 0.036, boca, 'head');
    h.box(0, 0.506, -0.341, 0.338, 0.088, 0.036, boca, 'head');
    h.box(0, 0.502, -0.358, 0.272, 0.061, 0.017, lingua, 'head');

    // A curva lateral põe o olho da cauda à vista mesmo de três quartos.
    h.box(-0.080, 0.155, 0.236, 0.225, 0.140, 0.33, cauda, 'tail');
    h.box(-0.230, 0.139, 0.401, 0.30, 0.156, 0.295, cauda, 'tail');
    h.box(-0.441, 0.133, 0.511, 0.328, 0.171, 0.285, cauda, 'tail');
    h.box(-0.505, 0.201, 0.509, 0.220, 0.091, 0.18, mancha, 'tail');
    h.box(-0.533, 0.247, 0.498, 0.048, 0.027, 0.049, olho, 'tail');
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

// #380 Latias — voo de peito erguido, asas rubras e ventre com emblema ciano.
const LATIAS: SpeciesArt = {
  build(h) {
    const branco = '#e0eaf4';
    const carmim = '#c24d62';
    const cauda = '#a83850';
    const ciano = '#55b5cc';
    const iris = '#eab05b';

    h.box(0, 0.69, 0.20, 0.63, 0.48, 0.70, carmim, 'body');
    h.box(0, 0.83, -0.14, 0.55, 0.45, 0.52, branco, 'body');
    h.box(0, 1.06, -0.32, 0.33, 0.47, 0.36, branco, 'body');
    h.box(0, 0.65, -0.17, 0.39, 0.34, 0.39, carmim, 'body');
    h.box(0, 0.71, -0.37, 0.21, 0.10, 0.045, ciano, 'body');
    h.box(0, 0.79, -0.39, 0.105, 0.085, 0.045, ciano, 'body');

    h.box(0, 1.33, -0.47, 0.50, 0.33, 0.47, branco, 'head');
    h.box(0, 1.25, -0.68, 0.35, 0.17, 0.25, branco, 'head');
    h.box(0, 1.41, -0.65, 0.46, 0.17, 0.28, carmim, 'head');
    h.box(0, 1.48, -0.71, 0.22, 0.075, 0.15, branco, 'head');
    h.pair(0.208, 1.50, -0.34, 0.16, 0.22, 0.30, branco, 'head');
    h.pair(0.252, 1.60, -0.22, 0.10, 0.15, 0.23, branco, 'head');
    h.pair(0.187, 1.326, -0.755, 0.13, 0.095, 0.078, iris, 'head');

    // Os braços pequenos ficam estendidos, sem o pivô de passada das patas.
    h.pair(0.27, 0.79, -0.19, 0.20, 0.17, 0.23, branco, 'body');
    h.pair(0.40, 0.72, -0.28, 0.24, 0.14, 0.23, carmim, 'body');

    h.pair(0.30, 0.88, 0.23, 0.40, 0.24, 0.57, carmim, 'wing');
    h.pair(0.58, 0.98, 0.39, 0.38, 0.18, 0.51, carmim, 'wing');
    h.pair(0.86, 1.08, 0.58, 0.32, 0.11, 0.38, carmim, 'wing');
    h.pair(0.115, 0.59, 0.49, 0.24, 0.27, 0.44, cauda, 'tail');
    h.pair(0.20, 0.48, 0.75, 0.19, 0.23, 0.31, cauda, 'tail');
  },
};

// #381 Latios — focinho longo em cunha, pescoço baixo e asas azuis mais recuadas.
const LATIOS: SpeciesArt = {
  build(h) {
    const branco = '#e1e4e9';
    const azul = '#397cab';
    const cauda = '#285980';
    const rubro = '#db6678';

    h.box(0, 0.75, 0.23, 0.62, 0.51, 0.84, azul, 'body');
    h.box(0, 0.77, -0.21, 0.49, 0.34, 0.71, branco, 'body');
    h.box(0, 0.85, -0.52, 0.32, 0.25, 0.52, branco, 'body');
    h.box(0, 0.62, -0.12, 0.40, 0.22, 0.49, azul, 'body');
    h.box(0, 0.625, -0.375, 0.18, 0.13, 0.055, rubro, 'body');
    h.box(0, 0.54, -0.36, 0.09, 0.075, 0.055, rubro, 'body');

    h.box(0, 0.88, -0.75, 0.43, 0.24, 0.38, branco, 'head');
    h.box(0, 0.82, -0.98, 0.29, 0.155, 0.32, azul, 'head');
    h.box(0, 0.92, -0.92, 0.38, 0.145, 0.30, azul, 'head');
    h.box(0, 0.98, -0.993, 0.16, 0.065, 0.18, branco, 'head');
    h.pair(0.181, 1.01, -0.62, 0.12, 0.18, 0.24, branco, 'head');
    h.pair(0.154, 0.855, -1.02, 0.093, 0.059, 0.125, rubro, 'head');

    h.pair(0.25, 0.67, -0.07, 0.18, 0.19, 0.24, branco, 'body');
    h.pair(0.34, 0.54, -0.11, 0.18, 0.22, 0.28, azul, 'body');
    h.pair(0.35, 0.44, -0.225, 0.09, 0.08, 0.11, branco, 'body');

    h.pair(0.27, 0.91, 0.30, 0.44, 0.27, 0.66, azul, 'wing');
    h.pair(0.60, 1.10, 0.56, 0.40, 0.27, 0.68, azul, 'wing');
    h.pair(0.92, 1.28, 0.86, 0.35, 0.14, 0.53, azul, 'wing');
    h.pair(0.105, 0.60, 0.64, 0.235, 0.36, 0.47, cauda, 'tail');
    h.pair(0.22, 0.40, 0.98, 0.22, 0.32, 0.34, cauda, 'tail');
  },
};

// #383 Groudon — blindagem segmentada, dois pés pesados e cauda em pá serrilhada.
const GROUDON: SpeciesArt = {
  build(h) {
    const carapaca = '#d34631';
    const placa = '#ed6246';
    const junta = '#252333';
    const ventre = '#625853';
    const marfim = '#ececf3';
    const iris = '#f5cb59';

    h.box(0, 0.94, 0.12, 1.26, 1.11, 1.18, ventre, 'body');
    h.box(0, 1.37, 0.10, 1.56, 0.65, 1.22, junta, 'body');
    // As três placas descem para a cabeça e para a cauda, expondo dois sulcos.
    h.box(0, 1.49, -0.37, 1.61, 0.48, 0.37, carapaca, 'body');
    h.box(0, 1.56, 0.035, 1.74, 0.57, 0.36, placa, 'body');
    h.box(0, 1.43, 0.51, 1.60, 0.60, 0.47, carapaca, 'body');
    h.pair(0.80, 1.41, -0.18, 0.39, 0.17, 0.25, marfim, 'body');

    // As duas garras de cada mão/pé ficam no mesmo grupo que seu membro.
    h.pair(0.56, 0.50, 0.31, 0.59, 1.00, 0.76, carapaca, 'limb');
    h.pair(0.43, 0.12, -0.115, 0.17, 0.24, 0.32, marfim, 'limb');
    h.pair(0.66, 0.12, -0.070, 0.17, 0.24, 0.29, marfim, 'limb');
    h.pair(0.66, 1.04, -0.48, 0.52, 0.76, 0.60, carapaca, 'limb');
    h.pair(0.55, 0.80, -0.80, 0.16, 0.37, 0.31, marfim, 'limb');
    h.pair(0.77, 0.78, -0.74, 0.17, 0.33, 0.29, marfim, 'limb');

    // A testa curta é toda vermelha; os olhos ficam nos recuos ao lado dela.
    h.box(0, 1.43, -0.55, 1.00, 0.52, 0.47, carapaca, 'head');
    h.box(0, 1.46, -0.71, 0.62, 0.48, 0.29, placa, 'head');
    h.box(0, 1.20, -0.66, 0.70, 0.18, 0.31, ventre, 'head');
    h.pair(0.372, 1.45, -0.781, 0.135, 0.090, 0.095, iris, 'head');

    // A pá abre logo após a raiz e termina em duas cristas com esporões claros.
    h.box(0, 0.56, 0.74, 1.05, 0.36, 0.70, junta, 'tail');
    h.box(0, 0.50, 1.08, 1.52, 0.32, 0.61, carapaca, 'tail');
    h.pair(0.40, 0.74, 1.39, 0.39, 0.48, 0.28, placa, 'tail');
    h.pair(0.72, 0.50, 1.24, 0.36, 0.19, 0.25, marfim, 'tail');
  },
};

// #384 Rayquaza — serpente verde em voo, com placas aneladas e aletas orladas de rubro.
const RAYQUAZA: SpeciesArt = {
  build(h) {
    const escama = '#37866d';
    const ventre = '#63a78b';
    const sombra = '#26654f';
    const ouro = '#f0c64c';
    const rubro = '#b85765';
    const marfim = '#e3ece8';

    h.box(0.11, 1.62, 0.04, 0.49, 0.47, 0.56, escama, 'body');
    h.box(0.11, 1.28, 0.26, 0.53, 0.55, 0.49, escama, 'body');
    h.box(0.15, 0.90, 0.21, 0.49, 0.43, 0.49, ventre, 'body');
    h.box(0.05, 0.59, -0.09, 0.44, 0.38, 0.55, escama, 'body');
    h.box(-0.25, 0.36, -0.33, 0.47, 0.28, 0.49, escama, 'body');
    h.box(-0.59, 0.46, -0.20, 0.39, 0.37, 0.55, ventre, 'body');
    h.box(-0.72, 0.65, 0.10, 0.36, 0.42, 0.53, escama, 'body');
    h.box(0.15, 1.012, 0.24, 0.51, 0.083, 0.49, ouro, 'body');
    h.box(-0.33, 0.37, -0.33, 0.085, 0.31, 0.53, ouro, 'body');

    h.box(0, 1.89, -0.27, 0.51, 0.28, 0.49, escama, 'head');
    h.box(0, 1.81, -0.58, 0.38, 0.19, 0.39, sombra, 'head');
    h.box(0, 1.70, -0.43, 0.32, 0.21, 0.25, rubro, 'head');
    h.box(0, 1.57, -0.44, 0.34, 0.11, 0.32, escama, 'head');
    h.pair(0.218, 1.847, -0.459, 0.125, 0.075, 0.109, ouro, 'head');
    h.pair(0.24, 2.00, -0.13, 0.19, 0.35, 0.32, escama, 'head');
    h.pair(0.36, 2.20, 0.03, 0.15, 0.25, 0.31, escama, 'head');
    h.box(0, 2.035, -0.238, 0.25, 0.055, 0.073, ouro, 'head');

    h.pair(0.35, 1.21, 0.05, 0.51, 0.22, 0.43, escama, 'limb');
    h.pair(0.38, 1.14, -0.17, 0.15, 0.13, 0.17, marfim, 'limb');
    h.box(0.42, 1.24, 0.42, 0.29, 0.51, 0.26, rubro, 'body');
    h.box(0.416, 1.25, 0.397, 0.28, 0.42, 0.26, escama, 'body');

    // A raiz sobe pelo lado da volta antes de a ponta afinar para trás.
    h.box(-0.66, 0.82, 0.34, 0.37, 0.35, 0.55, escama, 'tail');
    h.box(-0.40, 0.93, 0.69, 0.44, 0.27, 0.60, sombra, 'tail');
    h.box(-0.12, 0.86, 1.10, 0.32, 0.19, 0.51, escama, 'tail');
    h.box(0.08, 0.75, 1.43, 0.33, 0.13, 0.32, rubro, 'tail');
  },
};

export const ART_B12: Readonly<Record<number, SpeciesArt>> = {
  359: ABSOL,
  360: WYNAUT,
  373: SALAMENCE,
  376: METAGROSS,
  380: LATIAS,
  381: LATIOS,
  383: GROUDON,
  384: RAYQUAZA,
};
