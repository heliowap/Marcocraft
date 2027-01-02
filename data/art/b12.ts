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

// #371 Bagon — dragãozinho bípede azul-aço de crânio prateado com chifres de coroa, ventre creme e pés com garras.
// Coordenadas brutas perto de 0.94 × 1.14 (sx≈1.04 sem scaleWarn; normalizeBoxes entrega exatamente 0.94 × 1.14).
const BAGON: SpeciesArt = {
  build(h) {
    const azul = '#6c94c8';
    const azulClaro = '#88a8d8';
    const azulEscuro = '#5276a8';
    const creme = '#e8e8d8';
    const amarelo = '#ecd878';
    const aco = '#c8d0d8';
    const acoClaro = '#d8dee4';
    const acoEscuro = '#9ca8b6';
    const olho = '#f4d44c';
    const pupila = '#1e2630';
    const garra = '#f2f0e8';

    // Tronco azul compacto com peito creme, marca amarela na barriga e bracinhos azuis laterais.
    h.box(0, 0.46, 0.02, 0.48, 0.42, 0.40, azul, 'body'); // y[0.25, 0.67]
    h.box(0, 0.50, -0.16, 0.26, 0.28, 0.14, creme, 'body'); // peito creme
    h.box(0, 0.33, -0.19, 0.26, 0.14, 0.14, amarelo, 'body'); // ventre amarelo
    h.pair(0.27, 0.50, -0.04, 0.16, 0.24, 0.18, azulClaro, 'body'); // braços azuis curtos

    // Pernas afastadas e pés azuis fortes com garras claras (2 clusters LDM/RDM, minY=0; largura bruta ±0.45).
    h.pair(0.27, 0.20, 0.02, 0.24, 0.32, 0.26, azulEscuro, 'limb');
    h.pair(0.32, 0.06, -0.04, 0.26, 0.12, 0.32, azul, 'limb'); // pés azuis: x até ±0.45, minY = 0
    h.pair(0.32, 0.04, -0.20, 0.14, 0.08, 0.12, garra, 'limb'); // garras curtas claras

    // Caudinha azul curta na base.
    h.box(0, 0.28, 0.28, 0.20, 0.22, 0.28, azul, 'tail');

    // Cabeça azul arredondada com focinho saliente, linha amarela no queixo e olhos amarelos de pupilas escuras.
    h.box(0, 0.78, -0.02, 0.64, 0.30, 0.44, azulClaro, 'head'); // crânio azul (zFront = -0.24)
    h.box(0, 0.74, -0.27, 0.44, 0.15, 0.18, azul, 'head'); // focinho saliente (zFront = -0.36)
    h.box(0, 0.66, -0.26, 0.30, 0.06, 0.14, amarelo, 'head'); // faixa amarela sob o focinho
    h.pair(0.17, 0.88, -0.24, 0.13, 0.11, 0.14, olho, 'head'); // olhos amarelos (zFront = -0.31)
    h.pair(0.17, 0.88, -0.31, 0.06, 0.06, 0.14, pupila, 'head'); // pupilas (zFront = -0.38)

    // Crânio de aço prateado: cúpula que afunila para o topo (sem abas largas) e três chifres/cristas.
    h.box(0, 0.99, 0.01, 0.68, 0.12, 0.46, aco, 'head'); // cúpula média (zFront = -0.22, acima dos olhos)
    h.box(0, 1.07, 0.03, 0.50, 0.12, 0.36, acoClaro, 'head'); // topo da cúpula (y até 1.13)
    h.box(0, 1.11, 0.02, 0.30, 0.06, 0.24, acoClaro, 'head'); // coroa: maxY = 1.14 exato
    h.box(0, 1.00, -0.26, 0.14, 0.12, 0.20, acoClaro, 'head'); // chifre central da testa projetado (zFront = -0.36)
    h.pair(0.24, 1.05, -0.10, 0.16, 0.10, 0.24, acoClaro, 'head'); // dois chifres laterais varridos para trás
    h.box(0, 0.86, 0.20, 0.34, 0.20, 0.14, aco, 'head'); // proteção de nuca superior
    h.box(0, 0.76, 0.21, 0.20, 0.14, 0.14, acoEscuro, 'head'); // ponta inferior da proteção de nuca
    h.pair(0.30, 0.90, 0.04, 0.12, 0.20, 0.34, aco, 'head'); // placas laterais rentes ao crânio (±0.36)
  },
};

// #372 Shelgon — casulo blindado cinza-branco em placas arqueadas com fenda pentagonal e olhos amarelos.
// Coordenadas: minX=-0.60, maxX=0.60 (sx≈0.992 sem scaleWarn), minY=0, maxY=1.49 exatos (sy=1).
const SHELGON: SpeciesArt = {
  build(h) {
    const casulo = '#d4d4de';
    const casuloClaro = '#e8e8f0';
    const casuloSombra = '#b8bcc8';
    const sulco = '#a0a6b4';
    const fenda = '#4a4c52';
    const olho = '#f4d850';
    const rosa = '#d86474';
    const peCinza = '#787c88';
    const garra = '#4e525c';

    // Núcleo interno recuado (nunca aparece como bloco liso) + anéis/placas curvas sobrepostas em toda a volta.
    h.box(0, 0.76, 0.04, 0.96, 0.72, 0.86, casuloSombra, 'body'); // núcleo recuado
    h.box(0, 0.62, 0.04, 1.20, 0.20, 1.10, casulo, 'body'); // faixa média larga: minX/maxX = ±0.60, Z ±0.59
    h.box(0, 0.78, 0.04, 1.12, 0.16, 1.06, casuloClaro, 'body'); // faixa superior: Z[-0.49, 0.57] cobre topo do núcleo
    h.box(0, 0.42, 0.04, 1.04, 0.20, 1.04, casuloSombra, 'body'); // faixa inferior: y[0.32, 0.52] (overlap pés 0.06)
    h.pair(0.23, 0.31, -0.38, 0.12, 0.14, 0.14, rosa, 'body'); // marcas rosadas nas articulações frontais

    // Pés garrados cinza-escuros escalonados em X (2 clusters LDM/RDM pois zSpread dos centros = 0.18 < 0.328).
    h.pair(0.34, 0.20, -0.08, 0.24, 0.36, 0.28, peCinza, 'limb');
    h.pair(0.34, 0.06, -0.10, 0.20, 0.12, 0.24, garra, 'limb');
    h.pair(0.46, 0.20, 0.10, 0.22, 0.36, 0.26, peCinza, 'limb');
    h.pair(0.46, 0.06, 0.08, 0.18, 0.12, 0.22, garra, 'limb');

    // Dôme blindado com cristas longitudinais arqueadas e sulcos entre placas (maxY = 1.49 exato).
    h.box(0, 1.12, 0.02, 1.06, 0.30, 1.00, casulo, 'head'); // dôme principal (zFront = -0.48)
    h.box(0, 1.32, 0.03, 0.84, 0.16, 0.88, casuloClaro, 'head');
    h.box(0, 1.42, 0.03, 0.44, 0.14, 0.72, casuloClaro, 'head'); // maxY = 1.49 exato
    h.pair(0.33, 1.25, 0.03, 0.24, 0.22, 0.92, casulo, 'head'); // cristas laterais
    h.pair(0.20, 1.26, -0.46, 0.08, 0.22, 0.12, sulco, 'head'); // sulcos entre cristas na frente (zFront = -0.52)

    // Moldura clara, fenda facial pentagonal/hexagonal grafite e dois olhos amarelos brilhantes.
    h.box(0, 1.08, -0.48, 0.46, 0.14, 0.12, casuloClaro, 'head'); // placa em arco sobre a fenda (zFront = -0.54)
    h.pair(0.25, 0.88, -0.48, 0.16, 0.32, 0.12, casuloClaro, 'head'); // abas laterais da moldura
    h.box(0, 0.67, -0.48, 0.42, 0.14, 0.12, casuloClaro, 'head'); // placa inferior da fenda
    h.box(0, 0.88, -0.52, 0.36, 0.24, 0.12, fenda, 'head'); // fenda central (zFront = -0.58)
    h.box(0, 1.00, -0.51, 0.24, 0.12, 0.12, fenda, 'head'); // topo estreito da fenda (zFront = -0.57)
    h.box(0, 0.75, -0.51, 0.22, 0.12, 0.12, fenda, 'head'); // base pontuda da fenda (zFront = -0.57)
    h.pair(0.10, 0.87, -0.57, 0.09, 0.10, 0.10, olho, 'head'); // dois olhos amarelos (zFront = -0.62)
  },
};

// #374 Beldum — sonda flutuante azul-aço em cápsula octogonal com olho único vermelho, flange e ímãs traseiros.
// Coordenadas no porte meta (0.94 × 1.14): minX=-0.47, maxX=0.47, minY=0, maxY=1.14 exatos (sx=sy=1, sem 'limb').
const BELDUM: SpeciesArt = {
  build(h) {
    const azulAco = '#6a9ab8';
    const azulAcoClaro = '#80b2cc';
    const azulAcoEscuro = '#4c7a96';
    const juntaEscura = '#22323e';
    const prata = '#d6d4cd';
    const orbita = '#1c2430';
    const iris = '#e83038';
    const pupila = '#141820';
    const brilho = '#ffffff';

    // Corpo traseiro octogonal em Y (fatias sobrepostas em Z, adjacentes em Y sem coplanaridade).
    h.box(0, 0.10, 0.14, 0.46, 0.20, 0.38, azulAcoEscuro, 'body'); // base octogonal: y[0.00, 0.20] → minY = 0
    h.box(0, 0.23, 0.14, 0.62, 0.18, 0.50, azulAco, 'body'); // cintura inferior: y[0.14, 0.32]
    h.box(0, 0.55, 0.14, 0.70, 0.50, 0.56, azulAco, 'body'); // corpo central: y[0.30, 0.80]
    h.box(0, 0.87, 0.14, 0.62, 0.18, 0.50, azulAcoClaro, 'body'); // ombro superior: y[0.78, 0.96]
    h.box(0, 1.02, 0.14, 0.42, 0.24, 0.40, azulAcoEscuro, 'body'); // coroa/crista: y[0.90, 1.14] → maxY = 1.14

    // Flange traseira octogonal larga (±0.47) e duas pontas magnéticas prateadas saltando nas laterais de trás.
    h.box(0, 0.55, 0.38, 0.94, 0.48, 0.14, azulAcoClaro, 'body'); // flange larga: x ±0.47
    h.box(0, 0.55, 0.37, 0.76, 0.68, 0.14, azulAcoClaro, 'body'); // flange vertical
    h.pair(0.34, 0.46, 0.50, 0.12, 0.12, 0.24, prata, 'body'); // ímãs traseiros prateados (x até ±0.40, z até 0.62)

    // Cabeça-cápsula frontal azul-aço com único anel escuro de junção e face octogonal arredondada.
    h.box(0, 0.60, -0.16, 0.68, 0.58, 0.34, azulAcoClaro, 'head'); // cápsula frontal (z[-0.33, 0.01])
    h.box(0, 0.60, -0.02, 0.72, 0.52, 0.14, juntaEscura, 'head'); // anel escuro de junção cabeça/corpo
    h.box(0, 0.60, -0.33, 0.64, 0.50, 0.12, azulAco, 'head'); // placa frontal da face (zFront = -0.39)
    h.box(0, 0.85, -0.31, 0.46, 0.10, 0.12, azulAcoClaro, 'head'); // bevel superior da face
    h.box(0, 0.35, -0.31, 0.46, 0.10, 0.12, azulAcoClaro, 'head'); // bevel inferior da face

    // UM único olho vermelho central grande: fino aro escuro, íris vermelha octogonal dominante, pupila e brilho.
    h.box(0, 0.60, -0.40, 0.34, 0.28, 0.14, orbita, 'head'); // aro escuro (zFront = -0.47)
    h.box(0, 0.60, -0.48, 0.26, 0.20, 0.14, iris, 'head'); // íris horizontal (zFront = -0.55)
    h.box(0, 0.60, -0.48, 0.20, 0.26, 0.13, iris, 'head'); // íris vertical (zFront = -0.545)
    h.box(0, 0.60, -0.58, 0.10, 0.11, 0.16, pupila, 'head'); // pupila (zFront = -0.66)
    h.box(0, 0.63, -0.64, 0.05, 0.05, 0.14, brilho, 'head'); // brilho central (zFront = -0.71)
  },
};

// #375 Metang — máquina azul-petróleo suspensa de quatro braços com garras, olho vermelho central e espinhos prateados.
// Coordenadas: minX=-0.62 (sx≈0.96 sem scaleWarn; spec normalizado fica exatamente 1.19 × 1.49), minY=0, maxY=1.49.
const METANG: SpeciesArt = {
  build(h) {
    const aco = '#4c7c94';
    const acoClaro = '#6398b0';
    const acoEscuro = '#365f74';
    const junta = '#1e2c38';
    const prata = '#d4dce4';
    const orbita = '#161e28';
    const iris = '#e83038';
    const pupila = '#10161e';
    const brilho = '#ffffff';

    // Casco-disco suspenso azul-aço (largo e oval) com coroa arredondada.
    h.box(0, 1.10, 0.0, 0.88, 0.42, 0.74, aco, 'body'); // disco principal: y[0.89, 1.31], z ±0.37
    h.box(0, 0.77, 0.0, 0.72, 0.34, 0.56, acoEscuro, 'body'); // casco ventral: y[0.62, 0.94]
    h.box(0, 1.36, 0.02, 0.56, 0.20, 0.50, acoClaro, 'body'); // coroa: y[1.26, 1.46]
    h.box(0, 1.45, 0.02, 0.32, 0.08, 0.34, acoClaro, 'body'); // topo da coroa: maxY = 1.49 exato

    // Dois braços superiores curvando para cima em pinças com pontas prateadas (y[0.98, 1.44]).
    h.pair(0.46, 1.04, 0.0, 0.24, 0.30, 0.34, aco, 'body'); // ombro/braço superior (x até ±0.58)
    h.pair(0.52, 1.22, -0.02, 0.18, 0.24, 0.28, acoClaro, 'body'); // segmento curvo subindo (x até ±0.61)
    h.pair(0.46, 1.32, -0.02, 0.18, 0.16, 0.22, prata, 'body'); // ponta prateada curvada para dentro

    // Dois grandes braços inferiores inclinados para fora em V (todos em 'limb' com centro y < 0.5662 → LDM/RDM).
    h.pair(0.38, 0.54, 0.0, 0.24, 0.32, 0.34, aco, 'limb'); // cotovelo: y[0.38, 0.70] (overlap casco [0.67,0.70]=0.03 -> ajustar)
    h.pair(0.45, 0.38, -0.02, 0.30, 0.30, 0.34, acoClaro, 'limb'); // antebraço inclinado: x[0.32,0.60], y[0.23,0.49]
    h.pair(0.54, 0.21, -0.02, 0.18, 0.28, 0.28, aco, 'limb'); // garra externa curva para baixo (x até ±0.62)
    h.pair(0.36, 0.20, -0.03, 0.12, 0.28, 0.24, acoEscuro, 'limb'); // garra interna (x[0.31,0.43], y[0.05,0.27])
    h.pair(0.54, 0.07, -0.02, 0.14, 0.14, 0.24, prata, 'limb'); // ponta prateada externa: minY = 0 exato

    // Escudo facial frontal com olho vermelho central único, sobrancelhas prateadas e espinhos de X nos ombros.
    h.box(0, 1.10, -0.34, 0.76, 0.36, 0.16, acoClaro, 'head'); // placa da face (zFront = -0.42)
    h.pair(0.18, 1.27, -0.39, 0.22, 0.09, 0.12, prata, 'head'); // sobrancelhas prateadas laterais (sem tocar o olho)
    h.box(0, 1.15, -0.42, 0.32, 0.26, 0.14, orbita, 'head'); // órbita escura (zFront = -0.49)
    h.box(0, 1.15, -0.52, 0.22, 0.18, 0.16, iris, 'head'); // íris vermelha central (zFront = -0.60)
    h.box(0, 1.15, -0.59, 0.10, 0.11, 0.16, pupila, 'head'); // pupila (zFront = -0.67)
    h.box(0, 1.18, -0.66, 0.05, 0.05, 0.12, brilho, 'head'); // brilho central (zFront = -0.72)
    h.box(0, 0.98, -0.41, 0.05, 0.12, 0.08, junta, 'head'); // linha divisória vertical abaixo do olho
  },
};

export const ART_B12: Readonly<Record<number, SpeciesArt>> = {
  371: BAGON,
  372: SHELGON,
  374: BELDUM,
  375: METANG,
  359: ABSOL,
  360: WYNAUT,
  373: SALAMENCE,
  376: METAGROSS,
  380: LATIAS,
  381: LATIOS,
  383: GROUDON,
  384: RAYQUAZA,
};
