// Arte voxel autoral do lote B23 (#0722–#0730, iniciais de Alola).
// Y para cima, frente em -Z. As caixas se sobrepõem nas articulações
// para preservar os encaixes depois da quantização e durante a animação.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// Rowlet — coruja quase esférica, discos faciais creme, laço de folhas.
const ROWLET: SpeciesArt = {
  build(h) {
    const canela = '#d9a47e';
    const areia = '#edbc95';
    const creme = '#faf4e5';
    const ventre = '#e9e3d6';
    const laranja = '#d77c45';
    const folha = '#209b7e';
    const nervura = '#16745c';
    const olho = '#312d2c';

    h.box(0, 0.41, 0.02, 0.80, 0.65, 0.72, canela, 'body');
    h.box(0, 0.29, -0.07, 0.60, 0.37, 0.62, ventre, 'body');
    h.box(0, 0.14, 0.20, 0.28, 0.14, 0.40, canela, 'tail');
    h.pair(0.39, 0.52, 0.03, 0.18, 0.48, 0.58, areia, 'wing');
    h.pair(0.34, 0.34, 0.08, 0.20, 0.22, 0.45, canela, 'wing');
    h.pair(0.22, 0.105, -0.045, 0.15, 0.21, 0.22, laranja, 'limb');
    h.pair(0.22, 0.055, -0.13, 0.22, 0.11, 0.27, laranja, 'limb');

    h.box(0, 0.79, 0, 0.88, 0.58, 0.76, areia, 'head');
    h.box(0, 1.04, 0.015, 0.63, 0.19, 0.60, areia, 'head');
    h.pair(0.20, 0.80, -0.33, 0.39, 0.40, 0.17, creme, 'head');
    h.pair(0.17, 0.80, -0.33, 0.29, 0.49, 0.14, creme, 'head');
    h.pair(0.195, 0.81, -0.419, 0.103, 0.235, 0.035, olho, 'head');
    h.pair(0.184, 0.84, -0.436, 0.031, 0.073, 0.025, '#ffffff', 'head');
    h.box(0, 0.728, -0.423, 0.13, 0.15, 0.095, laranja, 'head');
    h.box(0, 0.795, -0.453, 0.15, 0.15, 0.11, creme, 'head');

    // O laço nasce do peito; o topo entra no disco facial sem cobrir o bico.
    h.pair(0.125, 0.48, -0.38, 0.24, 0.145, 0.145, folha, 'body');
    h.pair(0.135, 0.535, -0.375, 0.15, 0.11, 0.135, folha, 'body');
    h.box(0, 0.472, -0.435, 0.09, 0.10, 0.07, nervura, 'body');
  },
};

// Dartrix — topete de folhas assimétrico, olhos cerrados e babador castanho.
const DARTRIX: SpeciesArt = {
  build(h) {
    const branco = '#f2eee2';
    const pena = '#dedbd2';
    const castanho = '#75533d';
    const verde = '#93c456';
    const verdeEscuro = '#588646';
    const laranja = '#de8646';

    h.box(0, 0.51, 0.045, 0.72, 0.72, 0.65, branco, 'body');
    h.box(0, 0.79, -0.085, 0.75, 0.44, 0.55, castanho, 'body');
    h.box(0, 0.65, -0.31, 0.39, 0.29, 0.14, castanho, 'body');
    h.pair(0.405, 0.69, 0.03, 0.25, 0.60, 0.54, pena, 'wing');
    h.pair(0.375, 0.46, 0.17, 0.20, 0.39, 0.51, branco, 'wing');
    h.pair(0.489, 0.69, -0.04, 0.095, 0.23, 0.13, '#b99571', 'wing');
    h.pair(0.245, 0.16, -0.01, 0.15, 0.32, 0.23, laranja, 'limb');
    h.pair(0.245, 0.057, -0.105, 0.25, 0.115, 0.30, laranja, 'limb');
    h.box(0, 0.42, 0.41, 0.27, 0.22, 0.36, verdeEscuro, 'tail');
    h.pair(0.118, 0.35, 0.56, 0.15, 0.14, 0.29, verde, 'tail');

    h.box(0, 1.09, 0.005, 0.83, 0.62, 0.69, castanho, 'head');
    h.box(0.038, 1.11, -0.31, 0.55, 0.46, 0.19, branco, 'head');
    h.pair(0.14, 1.14, -0.414, 0.17, 0.041, 0.044, '#322720', 'head');
    h.box(0.04, 1.025, -0.419, 0.11, 0.12, 0.08, laranja, 'head');
    h.box(0.04, 1.11, -0.43, 0.105, 0.12, 0.09, '#b9b4a2', 'head');

    // Duas mechas distintas: franja comprida de um lado, ponta curta do outro.
    h.box(-0.31, 1.36, -0.235, 0.31, 0.26, 0.33, verde, 'head');
    h.box(-0.425, 1.20, -0.30, 0.24, 0.25, 0.28, verde, 'head');
    h.box(-0.325, 1.055, -0.40, 0.21, 0.18, 0.22, verde, 'head');
    h.box(0.185, 1.385, -0.215, 0.25, 0.19, 0.29, verde, 'head');
    h.box(0.30, 1.276, -0.28, 0.13, 0.18, 0.24, verde, 'head');
    h.pair(0.137, 0.825, -0.375, 0.25, 0.15, 0.15, verde, 'body');
    h.box(0, 0.851, -0.428, 0.14, 0.11, 0.08, verdeEscuro, 'body');
  },
};

// Decidueye de Alola — arqueiro alto com capuz verde e asas-capa ocres.
const DECIDUEYE: SpeciesArt = {
  build(h) {
    const marfim = '#eee8cb';
    const ocre = '#c28e5e';
    const pena = '#a47252';
    const verde = '#07956a';
    const sombra = '#08604f';
    const mascara = '#333a31';
    const laranja = '#ee8d51';

    h.box(0, 0.72, 0.025, 0.56, 0.93, 0.58, marfim, 'body');
    h.box(0, 1.055, -0.075, 0.68, 0.37, 0.50, verde, 'body');
    h.pair(0.177, 0.225, -0.025, 0.17, 0.45, 0.23, marfim, 'limb');
    h.pair(0.19, 0.065, -0.10, 0.25, 0.13, 0.32, marfim, 'limb');
    h.box(0, 0.36, 0.40, 0.24, 0.53, 0.37, sombra, 'tail');

    // As bases estão embutidas nos ombros; as pontas descem como um manto.
    h.pair(0.39, 0.96, 0.025, 0.30, 0.48, 0.52, ocre, 'wing');
    h.pair(0.48, 0.60, 0.13, 0.36, 0.66, 0.47, ocre, 'wing');
    h.pair(0.54, 0.33, 0.27, 0.30, 0.48, 0.41, pena, 'wing');
    h.pair(0.375, 0.99, -0.245, 0.25, 0.33, 0.16, verde, 'wing');

    h.box(0, 1.39, 0.015, 0.78, 0.57, 0.68, verde, 'head');
    h.box(0, 1.635, 0.06, 0.53, 0.20, 0.49, verde, 'head');
    h.box(0.015, 1.735, 0.13, 0.16, 0.16, 0.20, marfim, 'head');
    h.box(-0.05, 1.82, 0.17, 0.18, 0.12, 0.18, marfim, 'head');
    h.box(0, 1.408, -0.319, 0.63, 0.32, 0.11, mascara, 'head');
    h.pair(0.25, 1.315, -0.335, 0.23, 0.20, 0.15, sombra, 'head');
    h.pair(0.20, 1.525, -0.368, 0.27, 0.15, 0.16, verde, 'head');
    h.pair(0.132, 1.423, -0.38, 0.115, 0.049, 0.04, laranja, 'head');
    h.box(0, 1.333, -0.395, 0.098, 0.11, 0.12, '#a38461', 'head');

    // Nó alaranjado com os dois cordões do capuz.
    h.box(0, 1.127, -0.329, 0.25, 0.096, 0.13, laranja, 'body');
    h.pair(0.075, 1.055, -0.356, 0.077, 0.145, 0.09, laranja, 'body');
  },
};

// Litten — gatinho estreito, marca frontal em cruz, bigodes vermelhos.
const LITTEN: SpeciesArt = {
  build(h) {
    const carvao = '#343641';
    const testa = '#414757';
    const vermelho = '#ed5540';
    const escuro = '#23252d';
    const amarelo = '#f2d444';

    h.box(0, 0.49, 0.19, 0.48, 0.43, 0.87, carvao, 'body');
    h.box(0, 0.565, -0.19, 0.45, 0.45, 0.43, carvao, 'body');
    for (const z of [-0.145, 0.46]) {
      h.pair(0.175, 0.25, z, 0.22, 0.50, 0.24, carvao, 'limb');
      h.pair(0.175, 0.153, z-0.01, 0.242, 0.078, 0.262, vermelho, 'limb');
    }

    h.box(0, 0.85, -0.365, 0.79, 0.48, 0.45, testa, 'head');
    h.pair(0.29, 1.10, -0.355, 0.24, 0.21, 0.26, carvao, 'head');
    h.pair(0.325, 1.215, -0.34, 0.13, 0.13, 0.19, carvao, 'head');
    h.pair(0.30, 1.135, -0.49, 0.116, 0.14, 0.036, '#aaa8a3', 'head');
    h.pair(0.207, 0.795, -0.59, 0.23, 0.155, 0.048, amarelo, 'head');
    h.pair(0.209, 0.796, -0.619, 0.043, 0.125, 0.025, escuro, 'head');
    h.box(0, 0.703, -0.564, 0.32, 0.113, 0.12, vermelho, 'head');
    h.box(0, 0.747, -0.628, 0.068, 0.047, 0.035, escuro, 'head');
    h.pair(0.376, 0.70, -0.55, 0.23, 0.092, 0.155, vermelho, 'head');
    h.box(0, 0.925, -0.593, 0.42, 0.071, 0.07, vermelho, 'head');
    h.box(0, 0.961, -0.594, 0.071, 0.177, 0.072, vermelho, 'head');

    h.box(0, 0.615, 0.62, 0.13, 0.17, 0.30, carvao, 'tail');
    h.box(0.035, 0.778, 0.752, 0.13, 0.27, 0.15, carvao, 'tail');
    h.box(0.094, 0.968, 0.787, 0.17, 0.19, 0.17, testa, 'tail');
  },
};

// Torracat — quadrúpede robusto, franja em chama, listras e sino de fogo.
const TORRACAT: SpeciesArt = {
  build(h) {
    const grafite = '#48423e';
    const carvao = '#332f2d';
    const fogo = '#e96837';
    const amarelo = '#fad242';

    h.box(0, 0.70, 0.19, 0.81, 0.57, 1.02, grafite, 'body');
    h.box(0, 0.73, -0.23, 0.78, 0.63, 0.53, carvao, 'body');
    h.box(0, 0.605, -0.37, 0.63, 0.38, 0.37, fogo, 'body');
    h.box(0, 0.53, -0.573, 0.22, 0.23, 0.22, amarelo, 'body');
    h.box(0, 0.938, 0.272, 0.70, 0.13, 0.21, fogo, 'body');
    for (const z of [-0.245, 0.52]) {
      h.pair(0.29, 0.31, z, 0.27, 0.61, 0.30, grafite, 'limb');
      h.pair(0.29, 0.10, z-0.017, 0.32, 0.20, 0.38, fogo, 'limb');
    }

    h.box(0, 1.005, -0.435, 0.84, 0.50, 0.47, carvao, 'head');
    h.pair(0.303, 1.285, -0.37, 0.27, 0.35, 0.26, grafite, 'head');
    h.pair(0.335, 1.44, -0.36, 0.145, 0.21, 0.17, grafite, 'head');
    h.pair(0.218, 0.985, -0.672, 0.25, 0.128, 0.052, amarelo, 'head');
    h.pair(0.216, 0.985, -0.702, 0.043, 0.106, 0.028, carvao, 'head');
    h.box(0, 1.095, -0.678, 0.48, 0.12, 0.076, fogo, 'head');
    h.box(0.03, 1.315, -0.588, 0.12, 0.47, 0.27, fogo, 'head');
    h.box(0, 0.869, -0.624, 0.42, 0.161, 0.18, fogo, 'head');
    h.pair(0.39, 0.895, -0.58, 0.34, 0.095, 0.17, fogo, 'head');

    h.box(0, 0.83, 0.73, 0.22, 0.24, 0.34, carvao, 'tail');
    h.box(0, 1.005, 0.89, 0.22, 0.29, 0.20, fogo, 'tail');
    h.box(0, 1.28, 0.953, 0.25, 0.35, 0.20, carvao, 'tail');
  },
};

// Incineroar — lutador bípede, tórax cinza amplo, cinturão flamejante.
const INCINEROAR: SpeciesArt = {
  build(h) {
    const carvao = '#343130';
    const peito = '#72706f';
    const vermelho = '#cc4235';
    const laranja = '#f07825';
    const chama = '#ffcb42';

    h.box(0, 1.10, 0.025, 0.86, 0.63, 0.58, carvao, 'body');
    h.pair(0.217, 1.248, -0.153, 0.41, 0.36, 0.41, peito, 'body');
    h.box(0, 0.735, 0.02, 0.75, 0.37, 0.49, vermelho, 'body');
    h.box(0, 0.79, -0.017, 0.77, 0.19, 0.53, laranja, 'body');
    h.box(0, 0.845, -0.304, 0.41, 0.24, 0.115, chama, 'body');

    h.pair(0.53, 1.22, 0.012, 0.37, 0.39, 0.45, vermelho, 'limb');
    h.pair(0.68, 1.085, -0.012, 0.36, 0.35, 0.35, carvao, 'limb');
    h.pair(0.835, 0.941, -0.102, 0.29, 0.27, 0.32, vermelho, 'limb');
    h.pair(0.267, 0.50, 0.001, 0.33, 0.51, 0.40, vermelho, 'limb');
    h.pair(0.343, 0.238, 0.015, 0.25, 0.38, 0.27, carvao, 'limb');
    h.pair(0.387, 0.075, -0.055, 0.29, 0.15, 0.38, vermelho, 'limb');

    h.box(0, 1.56, -0.105, 0.57, 0.39, 0.45, carvao, 'head');
    h.pair(0.32, 1.533, -0.12, 0.24, 0.15, 0.38, vermelho, 'head');
    h.pair(0.219, 1.75, -0.058, 0.135, 0.17, 0.22, vermelho, 'head');
    h.box(0, 1.636, -0.328, 0.13, 0.23, 0.095, vermelho, 'head');
    h.pair(0.154, 1.613, -0.337, 0.16, 0.08, 0.05, '#eab846', 'head');
    h.box(0, 1.495, -0.318, 0.34, 0.115, 0.14, vermelho, 'head');
    h.box(0, 1.505, -0.387, 0.23, 0.051, 0.041, '#f2dfcf', 'head');

    h.box(0, 0.73, 0.38, 0.15, 0.15, 0.34, carvao, 'tail');
    h.box(0, 0.85, 0.55, 0.22, 0.31, 0.18, vermelho, 'tail');
  },
};

// Popplio — leão-marinho azul-escuro, focinho branco com nariz rosa e gola lisa.
const POPPLIO: SpeciesArt = {
  build(h) {
    const azul = '#416eb5';
    const dorso = '#344f8a';
    const gola = '#86cede';
    const branco = '#f4f3e8';
    const rosa = '#ce80a4';
    const olho = '#302d33';

    h.box(0, 0.43, 0.10, 0.42, 0.63, 0.43, dorso, 'body');
    h.box(0, 0.224, 0.21, 0.38, 0.38, 0.59, azul, 'body');
    h.box(0, 0.68, 0.012, 0.61, 0.13, 0.52, gola, 'body');
    h.pair(0.31, 0.639, -0.023, 0.23, 0.10, 0.40, gola, 'body');

    h.pair(0.243, 0.36, 0.025, 0.27, 0.29, 0.29, azul, 'wing');
    h.pair(0.336, 0.19, -0.091, 0.235, 0.22, 0.41, azul, 'wing');
    h.pair(0.388, 0.118, -0.264, 0.20, 0.143, 0.24, azul, 'wing');
    h.pair(0.368, 0.128, -0.382, 0.048, 0.087, 0.04, branco, 'wing');
    h.pair(0.428, 0.127, -0.382, 0.038, 0.072, 0.04, branco, 'wing');
    h.box(0, 0.14, 0.476, 0.32, 0.23, 0.31, dorso, 'tail');
    h.pair(0.138, 0.071, 0.626, 0.28, 0.142, 0.25, azul, 'tail');

    h.box(0, 0.91, -0.045, 0.60, 0.49, 0.47, azul, 'head');
    h.box(0, 1.115, -0.038, 0.43, 0.15, 0.36, azul, 'head');
    h.pair(0.33, 0.895, 0.01, 0.21, 0.153, 0.23, dorso, 'head');
    h.pair(0.182, 0.951, -0.283, 0.12, 0.213, 0.044, branco, 'head');
    h.pair(0.168, 0.971, -0.308, 0.068, 0.147, 0.035, olho, 'head');
    h.box(0, 0.896, -0.29, 0.265, 0.19, 0.22, branco, 'head');
    h.box(0, 0.83, -0.372, 0.18, 0.079, 0.07, '#723f61', 'head');
    h.box(0, 1.005, -0.421, 0.20, 0.16, 0.16, rosa, 'head');
    h.box(0, 1.015, -0.486, 0.13, 0.115, 0.07, '#de91b1', 'head');
  },
};

// Brionne — saia de babados, pontas brancas nas nadadeiras e pompons nas orelhas.
const BRIONNE: SpeciesArt = {
  build(h) {
    const azul = '#51abc8';
    const sombra = '#3a88a6';
    const gelo = '#b4dce0';
    const branco = '#f4f8ef';
    const rosa = '#d581aa';
    const olho = '#342d38';

    h.box(0, 0.55, 0.094, 0.48, 0.77, 0.49, azul, 'body');
    h.box(0, 0.58, -0.08, 0.44, 0.24, 0.31, branco, 'body');
    h.box(0, 0.473, 0.081, 0.58, 0.18, 0.59, gelo, 'body');
    h.box(0, 0.333, 0.107, 0.66, 0.20, 0.65, branco, 'body');
    h.box(0, 0.184, 0.133, 0.79, 0.18, 0.72, gelo, 'body');
    h.box(0, 0.134, 0.441, 0.36, 0.25, 0.39, sombra, 'tail');
    h.pair(0.13, 0.074, 0.64, 0.26, 0.148, 0.29, azul, 'tail');

    h.pair(0.26, 0.697, -0.045, 0.24, 0.30, 0.32, azul, 'wing');
    h.pair(0.357, 0.483, -0.164, 0.23, 0.31, 0.37, azul, 'wing');
    h.pair(0.435, 0.282, -0.318, 0.24, 0.22, 0.39, branco, 'wing');

    h.box(0, 1.005, -0.08, 0.65, 0.44, 0.47, azul, 'head');
    h.pair(0.286, 1.199, 0.052, 0.24, 0.25, 0.29, azul, 'head');
    h.pair(0.401, 1.308, 0.085, 0.22, 0.16, 0.22, gelo, 'head');
    h.pair(0.463, 1.421, 0.104, 0.21, 0.21, 0.22, branco, 'head');
    h.pair(0.183, 1.047, -0.32, 0.143, 0.211, 0.04, branco, 'head');
    h.pair(0.18, 1.051, -0.346, 0.098, 0.168, 0.033, olho, 'head');
    h.pair(0.163, 1.08, -0.365, 0.041, 0.064, 0.022, '#ffffff', 'head');
    h.box(0, 0.969, -0.315, 0.22, 0.125, 0.12, branco, 'head');
    h.box(0, 1.006, -0.405, 0.15, 0.135, 0.12, rosa, 'head');
    h.box(0, 0.894, -0.323, 0.15, 0.072, 0.06, '#a45076', 'head');
  },
};

// Primarina — sereia de focinho comprido, cauda azul e cabelo turquesa com pérolas.
const PRIMARINA: SpeciesArt = {
  build(h) {
    const branco = '#f8f2f2';
    const perola = '#f9e8e9';
    const babado = '#aabdda';
    const azul = '#067ba7';
    const cabelo = '#59b8c5';
    const sombra = '#438f9e';
    const rosa = '#e591a6';
    const olho = '#29404f';

    // A curva da cauda nasce no quadril; a dobra inferior é o apoio.
    h.box(0, 0.93, -0.078, 0.44, 0.81, 0.42, branco, 'body');
    h.box(0, 0.693, 0.119, 0.61, 0.40, 0.68, babado, 'body');
    h.box(0, 0.475, 0.407, 0.65, 0.48, 0.67, azul, 'body');
    h.box(0, 0.185, 0.59, 0.58, 0.37, 0.53, azul, 'body');
    h.pair(0.30, 0.47, 0.44, 0.17, 0.13, 0.25, rosa, 'body');
    h.box(0, 0.167, 0.809, 0.365, 0.27, 0.44, babado, 'tail');
    h.pair(0.23, 0.09, 1.064, 0.48, 0.18, 0.47, branco, 'tail');

    h.box(0, 1.19, -0.065, 0.60, 0.22, 0.56, babado, 'body');
    h.pair(0.235, 1.027, -0.151, 0.24, 0.28, 0.33, branco, 'wing');
    h.pair(0.357, 0.827, -0.277, 0.25, 0.27, 0.40, branco, 'wing');
    h.pair(0.438, 0.707, -0.439, 0.20, 0.136, 0.40, branco, 'wing');

    h.box(0, 1.405, -0.116, 0.55, 0.39, 0.52, branco, 'head');
    h.box(0, 1.383, -0.42, 0.29, 0.13, 0.36, branco, 'head');
    h.box(0, 1.413, -0.598, 0.08, 0.076, 0.07, rosa, 'head');
    h.pair(0.162, 1.481, -0.382, 0.111, 0.056, 0.035, olho, 'head');
    h.box(-0.26, 1.543, -0.297, 0.17, 0.075, 0.14, rosa, 'head');
    h.box(-0.26, 1.543, -0.296, 0.071, 0.16, 0.14, rosa, 'head');

    h.box(0, 1.563, 0.16, 0.61, 0.41, 0.66, cabelo, 'head');
    h.box(0, 1.654, -0.085, 0.53, 0.24, 0.37, babado, 'head');
    h.box(0.038, 1.515, 0.50, 0.42, 0.31, 0.33, sombra, 'head');
    h.box(0.09, 1.62, 0.666, 0.32, 0.22, 0.25, perola, 'head');
    h.box(0.126, 1.758, 0.794, 0.34, 0.27, 0.27, cabelo, 'head');
    h.box(0.239, 1.879, 0.922, 0.34, 0.19, 0.24, cabelo, 'head');
    h.box(0.375, 1.836, 1.006, 0.19, 0.15, 0.16, sombra, 'head');
  },
};

// #744 Rockruff — /tmp/opencode/refs/rockruff.json.
const ROCKRUFF: SpeciesArt = {
  build(h) {
    const pelo = '#c9aa96';
    const pata = '#665148';
    const focinho = '#55403a';
    const rosa = '#dc99a1';
    const orelha = '#a57c7a';
    const ponta = '#62594d';
    const olho = '#85c5ed';
    const pupila = '#2c3b42';
    const gola = '#e0ded1';
    const pedra = '#625e53';
    const subCauda = '#b2ae9a';
    const pluma = '#edece4';

    // Torso compacto, com o punho castanho em cada uma das quatro patas.
    h.box(0, 0.53, 0.08, 0.52, 0.43, 0.80, pelo, 'body');
    h.pair(0.18, 0.26, -0.25, 0.19, 0.36, 0.22, pelo, 'limb');
    h.pair(0.18, 0.07, -0.28, 0.22, 0.14, 0.23, pata, 'limb');
    h.pair(0.18, 0.25, 0.37, 0.19, 0.36, 0.23, pelo, 'limb');
    h.pair(0.18, 0.07, 0.35, 0.21, 0.14, 0.23, pata, 'limb');

    // Gola clara baixa: seixos da frente e dos flancos deixam pelo à mostra entre eles.
    h.box(0, 0.69, -0.34, 0.67, 0.23, 0.31, gola, 'body');
    h.pair(0.16, 0.65, -0.49, 0.135, 0.14, 0.13, pedra, 'body');
    h.pair(0.33, 0.70, -0.37, 0.13, 0.12, 0.16, pedra, 'body');

    // Cabeça grande com bochechas em degrau, focinho curto e orelhas de pontas caídas.
    h.box(0, 0.99, -0.45, 0.64, 0.50, 0.49, pelo, 'head');
    h.pair(0.33, 0.89, -0.49, 0.16, 0.16, 0.24, pelo, 'head');
    h.box(0, 0.91, -0.73, 0.43, 0.27, 0.31, focinho, 'head');
    h.box(0, 1.04, -0.87, 0.13, 0.075, 0.10, rosa, 'head');
    h.pair(0.245, 1.065, -0.685, 0.165, 0.23, 0.13, olho, 'head');
    h.pair(0.262, 1.085, -0.748, 0.08, 0.135, 0.03, pupila, 'head');
    h.pair(0.24, 1.275, -0.40, 0.185, 0.26, 0.19, orelha, 'head');
    h.pair(0.26, 1.365, -0.47, 0.21, 0.13, 0.21, ponta, 'head');

    // O miolo da pluma sobe, e a ponta volta para a frente.
    h.box(0, 0.665, 0.50, 0.27, 0.29, 0.32, subCauda, 'tail');
    h.box(0, 0.85, 0.67, 0.49, 0.41, 0.42, pluma, 'tail');
    h.box(0, 1.075, 0.60, 0.34, 0.22, 0.26, pluma, 'tail');
  },
};

// #745 Lycanroc Forma Diurna — /tmp/opencode/refs/lycanroc.json.
const LYCANROC_DIURNO: SpeciesArt = {
  build(h) {
    const pelo = '#c8a58d';
    const coxas = '#ba987f';
    const meias = '#eae2d4';
    const juba = '#f3eddf';
    const pedra = '#635c4e';
    const nariz = '#383531';
    const orelha = '#d9a398';
    const olho = '#4c93c2';
    const esclera = '#eee9db';
    const subCauda = '#bdb3a3';

    // Lombo comprido e jarretes recuados. Cada meia acompanha a perna no mesmo pivô.
    h.box(0, 0.83, 0.08, 0.53, 0.34, 1.19, pelo, 'body');
    h.pair(0.18, 0.51, -0.42, 0.145, 0.58, 0.20, pelo, 'limb');
    h.pair(0.18, 0.19, -0.47, 0.135, 0.38, 0.23, meias, 'limb');
    h.pair(0.19, 0.55, 0.46, 0.205, 0.58, 0.31, coxas, 'limb');
    h.pair(0.19, 0.19, 0.61, 0.13, 0.38, 0.265, meias, 'limb');

    // Juba alta às costas da cabeça: mechas claras e duas pontas de rocha expostas.
    h.box(0, 0.98, -0.39, 0.54, 0.55, 0.51, juba, 'body');
    h.pair(0.165, 1.22, -0.22, 0.235, 0.48, 0.34, juba, 'body');
    h.pair(0.295, 1.26, -0.055, 0.135, 0.29, 0.31, pedra, 'body');

    // Focinho claro e longo sob a testa, olhos azuis baixos e orelhas eretas.
    h.box(0, 1.04, -0.70, 0.49, 0.38, 0.45, pelo, 'head');
    h.pair(0.23, 0.97, -0.64, 0.19, 0.16, 0.31, pelo, 'head');
    h.box(0, 0.91, -0.97, 0.28, 0.17, 0.35, meias, 'head');
    h.box(0, 0.95, -1.14, 0.105, 0.07, 0.08, nariz, 'head');
    h.pair(0.183, 1.01, -0.918, 0.13, 0.12, 0.08, esclera, 'head');
    h.pair(0.191, 1.024, -0.959, 0.073, 0.076, 0.032, olho, 'head');
    h.pair(0.155, 1.27, -0.65, 0.17, 0.23, 0.205, orelha, 'head');
    h.pair(0.18, 1.43, -0.62, 0.10, 0.25, 0.14, pelo, 'head');

    // Pluma comprida, curvada sobre a raiz mais escura.
    h.box(0, 0.95, 0.635, 0.23, 0.43, 0.29, subCauda, 'tail');
    h.box(0, 1.20, 0.80, 0.365, 0.47, 0.35, juba, 'tail');
    h.box(0, 1.43, 0.73, 0.26, 0.24, 0.25, juba, 'tail');
  },
};

// #739 Crabrawler — caranguejo boxeador: casco ciano vibrante, pinças violetas e ciano com pontas claras e chifre creme.
const CRABRAWLER: SpeciesArt = {
  build(h) {
    const azulCiano = '#10b4d6';
    const azulEsc = '#0b8cb0';
    const roxo = '#604888';
    const roxoClaro = '#7858a0';
    const roxoEsc = '#403060';
    const creme = '#dcd898';
    const cremeClaro = '#f4ecb0';
    const olhoBranco = '#f4f8ff';
    const pupila = '#1c2434';

    // Perninhas roxas com pontas ciano no chão (LDM/RDM, minY = 0, centro y < 0.475):
    h.pair(0.22, 0.22, 0, 0.16, 0.44, 0.20, roxo, 'limb');
    h.pair(0.22, 0.06, -0.05, 0.16, 0.12, 0.24, azulCiano, 'limb');

    // Carapaça do tórax ROXA (Crabrawler tem tórax roxo, não azul!) com plastrão amarelo-oliva segmentado:
    h.box(0, 0.58, 0, 0.56, 0.44, 0.46, roxo, 'body');
    h.box(0, 0.54, -0.22, 0.32, 0.36, 0.12, creme, 'body');

    // Pinças ENORMES arredondadas AZUL-CIANO nas laterais/altas (marca nº1 do Crabrawler!):
    h.pair(0.30, 0.58, -0.10, 0.22, 0.20, 0.24, roxoClaro, 'body');   // antebraço roxo articulado
    h.pair(0.35, 0.82, -0.14, 0.32, 0.42, 0.36, azulCiano, 'body');   // pinça ciano gigante maxX = ±0,51 EXATO!
    h.pair(0.35, 0.78, -0.31, 0.24, 0.28, 0.10, azulEsc, 'body');     // sulco escuro interno da pinça
    h.pair(0.20, 0.84, -0.18, 0.14, 0.16, 0.12, creme, 'body');       // esporas creme amareladas nos braços

    // Cabeça roxa-escura pequena com olhos brancos esbugalhados e franja de pelos roxos:
    h.box(0, 0.90, -0.16, 0.34, 0.32, 0.30, roxoEsc, 'head');
    h.pair(0.09, 0.92, -0.30, 0.13, 0.15, 0.10, olhoBranco, 'head');
    h.pair(0.09, 0.92, -0.33, 0.07, 0.09, 0.10, pupila, 'head');
    h.pair(0.10, 0.80, -0.30, 0.10, 0.08, 0.10, roxoClaro, 'head');

    // Longo chifre amarelo-creme no topo da cabeça até maxY = 1,25 EXATO:
    h.box(0, 1.10, -0.18, 0.14, 0.20, 0.14, creme, 'head');
    h.box(0, 1.19, -0.18, 0.08, 0.12, 0.12, cremeClaro, 'head');
  },
};

// #740 Crabominable — yeti das neves de pelugem branco-gelo, pinças azul-escuras gigantes e crista amarela em V.
const CRABOMINABLE: SpeciesArt = {
  build(h) {
    const gelo = '#e4eef4';
    const geloClaro = '#f4fafc';
    const geloSombra = '#bed2de';
    const azulEscuro = '#2c4468';
    const cianoPalma = '#58b8d8';
    const azulClaro = '#88d0ec';
    const roxoMascara = '#583878';
    const amareloCrista = '#f0e89a';
    const olhoAzul = '#58c8f0';
    const pupila = '#142028';

    // Tronco e saia de pelugem branco-gelo sobre patas com pontas ciano (LDM/RDM, minY = 0):
    h.box(0, 0.70, 0.04, 0.80, 0.64, 0.70, gelo, 'body');
    h.box(0, 0.50, 0.04, 0.94, 0.24, 0.80, geloSombra, 'body');       // saia de pelo (x ±0,47)
    h.pair(0.28, 0.23, -0.12, 0.28, 0.46, 0.22, gelo, 'limb');
    h.pair(0.28, 0.23, 0.12, 0.28, 0.46, 0.22, gelo, 'limb');
    h.pair(0.28, 0.06, -0.16, 0.20, 0.12, 0.14, cianoPalma, 'limb');

    // Pinças grandes com pelos brancos ao redor e PALMA CIANO com DEDOS ROXO-ESCUROS (não caixas escuras sólidas!):
    h.pair(0.46, 0.88, 0.02, 0.30, 0.48, 0.46, geloClaro, 'body');    // pelos brancos em volta da pinça
    h.pair(0.46, 1.10, -0.08, 0.40, 0.54, 0.50, gelo, 'body');        // carapaça branca da pinça gigante
    h.pair(0.46, 1.10, -0.31, 0.30, 0.42, 0.14, cianoPalma, 'body');  // palma AZUL-CIANO projetada na frente! (z -0,38..-0,24: ov pinça carapaça (-0,33..0,17) Z = -0,24 - (-0,33) = 0,09 EXATO, frente palma -0,38!)
    h.pair(0.46, 1.30, -0.34, 0.26, 0.12, 0.12, roxoMascara, 'body'); // garras/dedos roxos no topo da palma ciano (y 1,24..1,36: ov palma (-0,38..-0,24) Z = -0,28 - (-0,38)? dedo z=-0.34 d=0.12 → -0,40..-0,28 → ov palma Z = -0,28 - (-0,38) = 0,10 EXATO, frente dedo -0,40!)
    h.pair(0.38, 1.10, -0.34, 0.06, 0.18, 0.10, geloClaro, 'body');   // fenda clara dividindo a garra ciano (detalhe visual de pinça!)

    // Cabeça branca grande de neve (SEM máscara quadrada inteira — rosto BRANCO com bigode de bigode-boca!):
    h.box(0, 1.20, -0.14, 0.64, 0.42, 0.52, geloClaro, 'head');       // cabeça branca y 0,99..1,41
    // Sobrancelhas amarelas finas em V sobre olhinhos azuis bravos:
    h.box(0, 1.36, -0.22, 0.28, 0.14, 0.20, amareloCrista, 'head');   // base amarela da crista (y 1,29..1,43 — olhos ficam abaixo 1,15..1,25)
    h.pair(0.12, 1.52, -0.22, 0.10, 0.30, 0.14, amareloCrista, 'head'); // chifrinhos amarelos em V até maxY = 1,67 EXATO (y 1,37..1,67)
    h.pair(0.11, 1.20, -0.38, 0.12, 0.10, 0.10, olhoAzul, 'head');    // olhos azuis brilhantes (z -0,43..-0,33 vs cabeça frente -0,40 → ov Z 0,07 EXATO, frente -0,43; y 1,15..1,25 < crista mínima 1,29!)
    h.pair(0.11, 1.20, -0.40, 0.05, 0.07, 0.10, pupila, 'head');
    // Bigode-boca ROXO ondulado na parte inferior da face (y 0,96..1,08) com pelos brancos pontudos caindo:
    h.box(0, 1.02, -0.38, 0.42, 0.12, 0.12, roxoMascara, 'head');     // bigode roxo largo mas baixo (z -0,44..-0,32, ov cabeça Z = 0,08 EXATO; y 0,96..1,08 — NÃO cobre olhos 1,15+!)
    h.pair(0.11, 0.98, -0.42, 0.08, 0.16, 0.10, geloClaro, 'head');   // dois grandes pelos brancos pontudos caindo do bigode (y 0,90..1,06 — dão o sorriso de presas brancas da arte!)
  },
};

// #749 Mudbray — jumentinho marrom-rosado de focinho creme, meias claras, topete e crina pretos e orelhas eretas.
const MUDBRAY: SpeciesArt = {
  build(h) {
    const marrom = '#907060';
    const marromClaro = '#a07868';
    const marromOrelha = '#846252';
    const rosaInt = '#e8a88e';
    const creme = '#e0c0b0';
    const preto = '#2c2c32';
    const casco = '#303030';
    const nariz = '#3b2d29';
    const olhoBranco = '#f4eee8';
    const pupila = '#241e1c';

    // Corpo marrom-rosado com manchas creme nos flancos e crina preta curta só no pescoço/cernelha:
    h.box(0, 0.63, 0.02, 0.84, 0.46, 0.84, marrom, 'body');
    h.box(0, 0.76, -0.3, 0.68, 0.48, 0.36, marromClaro, 'body');
    h.pair(0.40, 0.58, 0.06, 0.08, 0.18, 0.52, creme, 'body');
    h.box(0, 1.00, -0.14, 0.22, 0.16, 0.32, preto, 'body');

    // Quatro patas com meias creme e cascos pretos (2 clusters LDM/RDM, minY = 0):
    h.pair(0.43, 0.26, -0.12, 0.26, 0.42, 0.22, creme, 'limb');
    h.pair(0.43, 0.26, 0.12, 0.26, 0.42, 0.22, creme, 'limb');
    h.pair(0.43, 0.08, -0.12, 0.26, 0.16, 0.24, casco, 'limb');
    h.pair(0.43, 0.08, 0.12, 0.26, 0.16, 0.24, casco, 'limb');

    // Cauda curta e preta presa ao quadril:
    h.box(0, 0.76, 0.48, 0.20, 0.18, 0.30, preto, 'tail');
    h.box(0, 0.62, 0.60, 0.24, 0.28, 0.24, preto, 'tail');

    // Cabeça marrom limpa na testa (SEM faixa preta de touro!):
    h.box(0, 0.98, -0.50, 0.52, 0.36, 0.40, marromClaro, 'head');
    h.box(0, 1.06, -0.32, 0.22, 0.20, 0.22, '#383840', 'head');      // crina preta atrás da testa
    // Orelhas COMPRIDAS e finas de burrinho com interior rosado (maxY = 1,39 EXATO!):
    h.pair(0.19, 1.23, -0.50, 0.16, 0.32, 0.16, marromOrelha, 'head');
    h.pair(0.19, 1.23, -0.57, 0.10, 0.22, 0.10, rosaInt, 'head');
    // Olhos grandes escuros acima do focinho:
    h.pair(0.15, 1.06, -0.68, 0.13, 0.12, 0.10, olhoBranco, 'head');
    h.pair(0.15, 1.06, -0.71, 0.08, 0.09, 0.08, pupila, 'head');
    // Focinho creme redondo pequeno abaixo dos olhos (y 0,76..0,94 < olhos 1,00..1,12):
    h.box(0, 0.85, -0.72, 0.32, 0.18, 0.16, creme, 'head');
    h.box(0, 0.85, -0.78, 0.14, 0.08, 0.10, nariz, 'head');
  },
};

// #750 Mudsdale — cavalo de tração imponente, crina escura pesada com faixa coral, meias coral e grande cauda coral.
const MUDSDALE: SpeciesArt = {
  build(h) {
    const marrom = '#8a6452';
    const marromEscuro = '#6b4d3c';
    const focinho = '#3a2e2c';
    const crina = '#404050';
    const coral = '#e06050';
    const casco = '#2c282c';
    const perna = '#504038';
    const olhoBranco = '#f4f0e8';
    const pupila = '#1a1c22';

    // Tronco de cavalo de tração, pescoço forte e crina pesada caindo rente aos lados (minX/maxX = ±0.685).
    h.box(0, 0.84, 0.04, 0.96, 0.54, 1.04, marrom, 'body');
    h.box(0, 1.22, -0.42, 0.6, 0.64, 0.52, marrom, 'body');
    h.box(0, 1.5, -0.38, 0.64, 0.26, 0.68, crina, 'body');
    h.pair(0.46, 1.22, -0.34, 0.45, 0.58, 0.64, crina, 'body');
    h.box(0, 1.62, -0.28, 0.32, 0.1, 0.48, coral, 'body');

    // Patas grossas com grandes tufos coral nos tornozelos e cascos pesados (2 clusters LDM/RDM, minY = 0).
    h.pair(0.36, 0.36, -0.17, 0.26, 0.54, 0.26, perna, 'limb');
    h.pair(0.36, 0.36, 0.17, 0.26, 0.54, 0.26, perna, 'limb');
    h.pair(0.36, 0.26, -0.17, 0.34, 0.26, 0.34, coral, 'limb');
    h.pair(0.36, 0.26, 0.17, 0.34, 0.26, 0.34, coral, 'limb');
    h.pair(0.36, 0.09, -0.17, 0.3, 0.18, 0.3, casco, 'limb');
    h.pair(0.36, 0.09, 0.17, 0.3, 0.18, 0.3, casco, 'limb');

    // Grande cauda coral pesada com raiz escura embutida no quadril.
    h.box(0, 0.94, 0.54, 0.26, 0.24, 0.28, crina, 'tail');
    h.box(0, 0.59, 0.68, 0.38, 0.74, 0.36, coral, 'tail');

    // Cabeça com focinho escuro, orelhas eretas, topete da crina e olhos firmes (maxY = 1.74).
    h.box(0, 1.48, -0.84, 0.46, 0.4, 0.44, marrom, 'head');
    h.box(0, 1.29, -1.04, 0.32, 0.26, 0.26, focinho, 'head');
    h.pair(0.17, 1.65, -0.8, 0.12, 0.18, 0.16, marromEscuro, 'head');
    h.box(0, 1.63, -0.98, 0.42, 0.16, 0.24, crina, 'head');
    h.pair(0.15, 1.48, -1.04, 0.12, 0.1, 0.1, olhoBranco, 'head');
    h.pair(0.15, 1.48, -1.07, 0.06, 0.07, 0.08, pupila, 'head');
  },
};

export const ART_B23: Readonly<Record<number, SpeciesArt>> = {
  722: ROWLET,
  723: DARTRIX,
  724: DECIDUEYE,
  725: LITTEN,
  726: TORRACAT,
  727: INCINEROAR,
  728: POPPLIO,
  729: BRIONNE,
  730: PRIMARINA,
  744: ROCKRUFF,
  745: LYCANROC_DIURNO,
  739: CRABRAWLER,
  740: CRABOMINABLE,
  749: MUDBRAY,
  750: MUDSDALE,
};
