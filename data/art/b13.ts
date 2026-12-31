// Arte voxel autoral do lote B13 (#0387–#0422).
// Y para cima, frente em -Z. As caixas descrevem proporções; o porte vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #387 Turtwig — cabeça grande de muda, casco baixo escuro e quatro pés amarelos.
const TURTWIG: SpeciesArt = {
  build(h) {
    const pele = '#a4bd79';
    const amarelo = '#f1d571';
    const bordaCasco = '#3b362e';
    const terra = '#9b7a56';
    const broto = '#59a75c';
    const folhaClara = '#6ab36b';
    const pupila = '#242426';

    h.box(0, 0.30, 0.22, 0.59, 0.31, 0.69, pele, 'body');
    h.box(0, 0.41, 0.26, 0.67, 0.14, 0.70, bordaCasco, 'body');
    h.box(0, 0.511, 0.25, 0.58, 0.19, 0.60, terra, 'body');
    h.box(0, 0.56, 0.27, 0.075, 0.16, 0.49, bordaCasco, 'body');
    h.box(0, 0.29, 0.58, 0.15, 0.13, 0.18, pele, 'tail');

    h.pair(0.24, 0.18, 0.015, 0.19, 0.25, 0.23, pele, 'limb');
    h.pair(0.24, 0.060, -0.02, 0.18, 0.12, 0.24, amarelo, 'limb');
    h.pair(0.236, 0.153, 0.45, 0.19, 0.21, 0.22, pele, 'limb');
    h.pair(0.236, 0.060, 0.42, 0.18, 0.12, 0.23, amarelo, 'limb');

    h.box(0, 0.552, -0.275, 0.705, 0.422, 0.515, pele, 'head');
    h.box(0, 0.73, -0.224, 0.59, 0.163, 0.418, pele, 'head');
    h.box(0, 0.383, -0.289, 0.59, 0.145, 0.504, amarelo, 'head');
    h.pair(0.31, 0.43, -0.33, 0.135, 0.16, 0.27, amarelo, 'head');
    h.pair(0.235, 0.572, -0.534, 0.148, 0.197, 0.079, amarelo, 'head');
    h.pair(0.245, 0.573, -0.573, 0.080, 0.137, 0.042, pupila, 'head');
    h.box(0, 0.805, -0.23, 0.26, 0.078, 0.185, terra, 'head');
    h.box(0, 0.897, -0.215, 0.091, 0.17, 0.084, terra, 'head');
    h.pair(0.115, 0.97, -0.21, 0.185, 0.11, 0.13, broto, 'head');
    h.pair(0.222, 1.046, -0.21, 0.185, 0.14, 0.115, folhaClara, 'head');
    h.pair(0.304, 1.13, -0.20, 0.105, 0.095, 0.085, folhaClara, 'head');
  },
};

// #388 Grotle — viseira ocre contínua com o casco e dois arbustos independentes.
const GROTLE: SpeciesArt = {
  build(h) {
    const pele = '#82a66b';
    const ventre = '#71895d';
    const casco = '#c9ac52';
    const borda = '#a88a43';
    const nervura = '#856442';
    const copaEscura = '#406b46';
    const copaClara = '#60905e';
    const unha = '#deded3';

    h.box(0, 0.41, 0.10, 0.77, 0.40, 0.94, ventre, 'body');
    h.box(0, 0.627, 0.14, 0.87, 0.16, 1.02, borda, 'body');
    h.box(0, 0.732, 0.13, 0.79, 0.16, 0.94, casco, 'body');
    h.box(0, 0.783, 0.07, 0.095, 0.11, 0.98, nervura, 'body');
    h.box(0, 0.60, 0.69, 0.24, 0.20, 0.35, pele, 'tail');
    h.box(0, 0.711, 0.775, 0.20, 0.126, 0.25, casco, 'tail');

    h.pair(0.297, 0.28, -0.22, 0.27, 0.43, 0.31, pele, 'limb');
    h.pair(0.30, 0.10, -0.268, 0.285, 0.20, 0.33, casco, 'limb');
    h.pair(0.31, 0.049, -0.437, 0.167, 0.098, 0.10, unha, 'limb');
    h.pair(0.297, 0.275, 0.46, 0.27, 0.43, 0.31, pele, 'limb');
    h.pair(0.30, 0.10, 0.419, 0.285, 0.20, 0.33, casco, 'limb');
    h.pair(0.31, 0.049, 0.25, 0.167, 0.098, 0.10, unha, 'limb');

    h.box(0, 0.49, -0.416, 0.50, 0.31, 0.37, pele, 'head');
    h.box(0, 0.633, -0.454, 0.536, 0.164, 0.445, casco, 'head');
    h.pair(0.178, 0.515, -0.597, 0.115, 0.105, 0.05, unha, 'head');
    h.pair(0.179, 0.515, -0.623, 0.048, 0.078, 0.021, '#323638', 'head');
    h.pair(0.205, 0.421, -0.565, 0.15, 0.123, 0.18, casco, 'head');

    // Cada arbusto sobe do próprio lado do casco, com alturas distintas.
    h.box(-0.245, 0.921, 0.29, 0.385, 0.305, 0.52, copaEscura, 'body');
    h.box(-0.302, 1.107, 0.35, 0.25, 0.22, 0.365, copaEscura, 'body');
    h.box(0.257, 0.93, 0.16, 0.411, 0.289, 0.53, copaClara, 'body');
    h.box(0.321, 1.067, 0.07, 0.255, 0.217, 0.348, copaClara, 'body');
  },
};

// #389 Torterra — casco como terreno: faixa mineral, rochas e uma única árvore.
const TORTERRA: SpeciesArt = {
  build(h) {
    const pele = '#50875d';
    const relva = '#57926a';
    const terra = '#9c784f';
    const mineral = '#bfc6bb';
    const rocha = '#9fa9aa';
    const madeira = '#725339';
    const copaEscura = '#36563b';
    const copa = '#507e4c';
    const copaClara = '#628e54';

    h.box(0, 0.46, 0.17, 1.13, 0.42, 1.19, terra, 'body');
    h.box(0, 0.65, 0.213, 1.195, 0.311, 1.265, pele, 'body');
    h.box(0, 0.814, 0.178, 1.31, 0.108, 1.315, mineral, 'body');
    h.box(0, 0.915, 0.213, 1.102, 0.19, 1.08, relva, 'body');
    h.box(0, 0.535, 0.902, 0.38, 0.207, 0.39, pele, 'tail');
    h.box(0, 0.561, 1.09, 0.203, 0.146, 0.22, pele, 'tail');

    h.pair(0.454, 0.272, -0.29, 0.325, 0.54, 0.36, terra, 'limb');
    h.pair(0.455, 0.075, -0.475, 0.178, 0.15, 0.14, mineral, 'limb');
    h.pair(0.459, 0.251, 0.60, 0.325, 0.50, 0.36, terra, 'limb');
    h.pair(0.46, 0.075, 0.414, 0.178, 0.15, 0.14, mineral, 'limb');

    h.box(0, 0.57, -0.59, 0.56, 0.34, 0.51, pele, 'head');
    h.box(0, 0.515, -0.865, 0.235, 0.17, 0.15, '#383b37', 'head');
    h.pair(0.172, 0.602, -0.839, 0.115, 0.065, 0.046, '#e8e5d6', 'head');
    h.pair(0.168, 0.604, -0.865, 0.052, 0.051, 0.027, '#a84736', 'head');
    h.pair(0.345, 0.541, -0.691, 0.256, 0.11, 0.204, mineral, 'head');

    h.box(-0.415, 1.06, -0.081, 0.181, 0.312, 0.182, rocha, 'body');
    h.box(-0.382, 1.159, 0.249, 0.208, 0.368, 0.218, mineral, 'body');
    h.box(-0.39, 1.035, 0.536, 0.204, 0.265, 0.19, rocha, 'body');

    h.box(0.287, 1.16, 0.413, 0.185, 0.52, 0.201, madeira, 'body');
    h.box(0.208, 1.319, 0.31, 0.34, 0.11, 0.355, madeira, 'body');
    h.box(0.342, 1.417, 0.431, 0.59, 0.193, 0.53, copaEscura, 'body');
    h.box(0.249, 1.525, 0.328, 0.773, 0.217, 0.64, copa, 'body');
    h.box(0.164, 1.65, 0.281, 0.491, 0.163, 0.43, copaClara, 'body');
  },
};

// #390 Chimchar — rosto e orelhas grandes, topete laranja e fogo rente ao quadril.
const CHIMCHAR: SpeciesArt = {
  build(h) {
    const laranja = '#d98737';
    const tufo = '#eb9a3e';
    const creme = '#f2d594';
    const coral = '#d85b53';
    const escuro = '#282527';
    const fogo = '#ed6335';
    const calor = '#ffd655';

    h.box(0, 0.405, 0.055, 0.325, 0.36, 0.27, laranja, 'body');
    h.box(0, 0.383, -0.072, 0.214, 0.29, 0.084, creme, 'body');
    h.pair(0.15, 0.165, 0.045, 0.159, 0.25, 0.165, laranja, 'limb');
    h.pair(0.16, 0.055, 0.004, 0.168, 0.11, 0.233, creme, 'limb');
    h.pair(0.222, 0.469, 0.001, 0.17, 0.216, 0.145, laranja, 'limb');
    h.pair(0.292, 0.42, -0.046, 0.132, 0.108, 0.14, creme, 'limb');

    h.box(0, 0.763, -0.035, 0.563, 0.39, 0.43, laranja, 'head');
    h.box(0, 0.692, -0.203, 0.489, 0.283, 0.219, creme, 'head');
    h.box(0, 0.564, -0.229, 0.289, 0.12, 0.21, creme, 'head');
    h.pair(0.277, 0.737, -0.058, 0.149, 0.208, 0.147, creme, 'head');
    h.pair(0.324, 0.734, -0.128, 0.100, 0.139, 0.064, coral, 'head');
    h.pair(0.143, 0.737, -0.316, 0.134, 0.175, 0.053, coral, 'head');
    h.pair(0.143, 0.708, -0.344, 0.105, 0.132, 0.042, '#fff3de', 'head');
    h.pair(0.143, 0.70, -0.367, 0.059, 0.103, 0.030, escuro, 'head');
    h.box(0, 0.85, -0.236, 0.13, 0.122, 0.15, tufo, 'head');
    h.box(0, 0.959, -0.024, 0.198, 0.095, 0.22, tufo, 'head');
    h.box(0.045, 1.026, 0.016, 0.108, 0.104, 0.125, tufo, 'head');

    h.box(-0.04, 0.332, 0.243, 0.220, 0.19, 0.21, fogo, 'tail');
    h.box(-0.128, 0.427, 0.334, 0.228, 0.198, 0.186, calor, 'tail');
    h.box(-0.182, 0.551, 0.359, 0.171, 0.143, 0.154, fogo, 'tail');
    h.box(-0.224, 0.638, 0.371, 0.092, 0.118, 0.11, tufo, 'tail');
  },
};

// #391 Monferno — máscara azul, focinho vermelho, gola e chama no fim da cauda.
const MONFERNO: SpeciesArt = {
  build(h) {
    const laranja = '#de944a';
    const areia = '#d6b38d';
    const gola = '#f0e9dd';
    const mascara = '#286d8f';
    const nariz = '#c84d43';
    const ouro = '#ffcb52';
    const chama = '#ef6744';

    h.box(0, 0.55, 0.02, 0.337, 0.53, 0.30, laranja, 'body');
    h.box(0, 0.51, -0.127, 0.233, 0.34, 0.106, areia, 'body');
    h.box(0, 0.788, -0.034, 0.415, 0.151, 0.378, gola, 'body');

    h.pair(0.175, 0.236, 0.015, 0.195, 0.35, 0.213, laranja, 'limb');
    h.pair(0.216, 0.078, -0.057, 0.202, 0.156, 0.266, areia, 'limb');
    h.pair(0.323, 0.711, 0.001, 0.355, 0.145, 0.173, laranja, 'limb');
    h.pair(0.391, 0.709, -0.019, 0.073, 0.159, 0.199, ouro, 'limb');
    h.pair(0.495, 0.61, -0.076, 0.132, 0.139, 0.174, areia, 'limb');

    h.box(0, 1.024, -0.035, 0.48, 0.38, 0.401, laranja, 'head');
    h.box(0.073, 1.218, -0.019, 0.192, 0.204, 0.244, laranja, 'head');
    h.pair(0.242, 1.008, -0.033, 0.137, 0.204, 0.165, areia, 'head');
    h.pair(0.122, 1.053, -0.237, 0.223, 0.179, 0.077, mascara, 'head');
    h.pair(0.116, 1.002, -0.279, 0.111, 0.105, 0.048, gola, 'head');
    h.pair(0.109, 0.999, -0.308, 0.049, 0.072, 0.023, '#29282a', 'head');
    h.box(0, 0.911, -0.257, 0.281, 0.143, 0.176, areia, 'head');
    h.box(0, 0.964, -0.324, 0.132, 0.081, 0.079, nariz, 'head');

    h.chain(0, 0.35, 0.24, 0, 0.04, 0.249, 2,
      [[0.10, 0.095, 0.188], [0.091, 0.101, 0.353]], laranja, 'tail');
    h.box(0, 0.492, 0.683, 0.092, 0.232, 0.181, laranja, 'tail');
    h.box(0, 0.643, 0.741, 0.19, 0.166, 0.191, ouro, 'tail');
    h.box(0.036, 0.788, 0.753, 0.109, 0.243, 0.142, chama, 'tail');
  },
};

// #392 Infernape — postura de luta, discos dourados, pelagem branca e coroa de fogo.
const INFERNAPE: SpeciesArt = {
  build(h) {
    const ferrugem = '#be674c';
    const branco = '#eee9df';
    const face = '#cd7b5e';
    const rubro = '#de624d';
    const ouro = '#ebbe50';
    const azul = '#34546c';
    const labareda = '#ed6738';
    const chamaClara = '#ffb338';

    h.box(0, 0.704, 0.055, 0.466, 0.575, 0.339, ferrugem, 'body');
    h.box(0, 0.773, -0.092, 0.461, 0.438, 0.266, branco, 'body');

    h.pair(0.267, 0.402, 0.027, 0.295, 0.291, 0.229, ferrugem, 'limb');
    h.pair(0.405, 0.223, -0.009, 0.203, 0.323, 0.222, branco, 'limb');
    h.pair(0.433, 0.063, -0.078, 0.254, 0.126, 0.282, azul, 'limb');
    h.pair(0.382, 0.362, -0.121, 0.173, 0.159, 0.11, ouro, 'limb');
    h.pair(0.418, 0.855, 0.009, 0.45, 0.243, 0.205, ferrugem, 'limb');
    h.pair(0.625, 0.669, -0.055, 0.188, 0.186, 0.209, azul, 'limb');
    h.pair(0.312, 0.992, -0.108, 0.195, 0.198, 0.141, ouro, 'limb');
    h.pair(0.610, 0.738, -0.123, 0.176, 0.169, 0.118, ouro, 'limb');

    h.box(0, 1.133, -0.132, 0.46, 0.353, 0.399, branco, 'head');
    h.pair(0.244, 1.258, -0.137, 0.128, 0.264, 0.164, face, 'head');
    h.box(0, 1.079, -0.319, 0.271, 0.175, 0.213, face, 'head');
    h.pair(0.136, 1.181, -0.354, 0.079, 0.063, 0.083, azul, 'head');
    h.box(0, 1.239, -0.322, 0.326, 0.082, 0.073, rubro, 'head');

    h.box(-0.005, 1.369, -0.095, 0.345, 0.183, 0.288, chamaClara, 'head');
    h.box(0.113, 1.483, 0.072, 0.426, 0.181, 0.425, labareda, 'head');
    h.box(0.339, 1.566, 0.295, 0.233, 0.154, 0.287, labareda, 'head');

    h.chain(-0.072, 0.559, 0.339, -0.092, 0.202, 0.224, 2,
      [[0.124, 0.232, 0.306], [0.116, 0.231, 0.216]], ferrugem, 'tail');
  },
};

// #393 Piplup — cabeça redonda, máscara branca e dois botões no ventre celeste.
const PIPLUP: SpeciesArt = {
  build(h) {
    const azul = '#3d77ad';
    const celeste = '#96c8d8';
    const branco = '#f4f2e9';
    const iris = '#304e7e';
    const bico = '#f6cc4e';

    h.box(0, 0.335, 0.044, 0.473, 0.43, 0.375, celeste, 'body');
    h.box(0, 0.225, 0.019, 0.415, 0.235, 0.371, celeste, 'body');
    h.box(0, 0.491, 0.046, 0.492, 0.16, 0.398, azul, 'body');
    h.pair(0.122, 0.356, -0.155, 0.098, 0.127, 0.052, branco, 'body');
    h.pair(0.134, 0.072, -0.067, 0.168, 0.144, 0.241, bico, 'limb');
    h.pair(0.25, 0.424, 0.042, 0.161, 0.207, 0.249, celeste, 'wing');
    h.pair(0.306, 0.314, 0.04, 0.112, 0.169, 0.163, celeste, 'wing');
    h.box(0, 0.367, 0.252, 0.221, 0.153, 0.196, azul, 'tail');
    h.pair(0.064, 0.415, 0.368, 0.103, 0.14, 0.14, azul, 'tail');

    h.box(0, 0.764, -0.026, 0.667, 0.393, 0.483, azul, 'head');
    h.box(0, 0.94, -0.018, 0.53, 0.173, 0.414, azul, 'head');
    h.box(0, 0.602, -0.057, 0.535, 0.162, 0.402, azul, 'head');
    h.pair(0.155, 0.742, -0.258, 0.28, 0.251, 0.102, branco, 'head');
    h.pair(0.146, 0.847, -0.253, 0.19, 0.096, 0.108, branco, 'head');
    h.box(0, 0.802, -0.306, 0.116, 0.19, 0.065, celeste, 'head');
    h.pair(0.145, 0.747, -0.315, 0.088, 0.132, 0.041, iris, 'head');
    h.pair(0.133, 0.786, -0.338, 0.035, 0.045, 0.022, branco, 'head');
    h.box(0, 0.68, -0.353, 0.147, 0.099, 0.126, bico, 'head');
  },
};

// #394 Prinplup — porte ereto, crista em V, quatro botões e nadadeiras de ponta clara.
const PRINPLUP: SpeciesArt = {
  build(h) {
    const azul = '#36547d';
    const sombra = '#2c4165';
    const celeste = '#96bdc9';
    const branco = '#f1efe6';
    const iris = '#38749d';
    const amarelo = '#e5b344';

    h.box(0, 0.555, 0.033, 0.595, 0.626, 0.435, azul, 'body');
    h.box(0, 0.451, -0.116, 0.50, 0.524, 0.255, celeste, 'body');
    h.box(0, 0.739, -0.187, 0.133, 0.233, 0.153, azul, 'body');
    h.pair(0.158, 0.543, -0.243, 0.097, 0.133, 0.045, branco, 'body');
    h.pair(0.158, 0.337, -0.243, 0.101, 0.137, 0.045, branco, 'body');
    h.pair(0.162, 0.181, -0.018, 0.202, 0.221, 0.23, celeste, 'limb');
    h.pair(0.173, 0.057, -0.076, 0.226, 0.114, 0.291, amarelo, 'limb');

    h.pair(0.319, 0.737, 0.021, 0.229, 0.217, 0.288, azul, 'wing');
    h.pair(0.42, 0.605, 0.025, 0.195, 0.213, 0.236, sombra, 'wing');
    h.pair(0.508, 0.496, 0.027, 0.156, 0.16, 0.180, celeste, 'wing');
    h.box(0, 0.37, 0.275, 0.258, 0.235, 0.296, sombra, 'tail');

    h.box(0, 0.973, 0.003, 0.442, 0.391, 0.388, azul, 'head');
    h.pair(0.109, 0.987, -0.19, 0.172, 0.193, 0.082, celeste, 'head');
    h.pair(0.113, 0.976, -0.238, 0.11, 0.102, 0.037, branco, 'head');
    h.pair(0.108, 0.979, -0.26, 0.056, 0.087, 0.025, iris, 'head');
    h.box(0, 0.956, -0.267, 0.136, 0.092, 0.135, amarelo, 'head');
    h.pair(0.047, 1.076, -0.251, 0.084, 0.22, 0.11, amarelo, 'head');
    h.pair(0.129, 1.230, -0.184, 0.141, 0.266, 0.15, amarelo, 'head');
  },
};

// #395 Empoleon — tridente, gola e lâminas azuis sobre plumagem carvão.
const EMPOLEON: SpeciesArt = {
  build(h) {
    const carvao = '#3a444c';
    const branco = '#eeeee4';
    const aco = '#4f7faf';
    const acoClaro = '#648fbe';
    const dourado = '#e9ad52';

    h.box(0, 0.697, 0.04, 0.611, 0.889, 0.502, carvao, 'body');
    h.box(0, 0.725, -0.209, 0.381, 0.557, 0.122, branco, 'body');
    h.box(0, 0.735, -0.27, 0.086, 0.63, 0.097, aco, 'body');
    h.pair(0.183, 0.223, 0.013, 0.225, 0.301, 0.24, carvao, 'limb');
    h.pair(0.198, 0.061, -0.058, 0.247, 0.122, 0.295, dourado, 'limb');

    h.pair(0.379, 0.819, 0.045, 0.302, 0.394, 0.326, carvao, 'wing');
    h.pair(0.493, 0.655, 0.042, 0.265, 0.333, 0.29, carvao, 'wing');
    h.pair(0.574, 0.479, 0.046, 0.219, 0.28, 0.256, aco, 'wing');
    h.box(0, 0.449, 0.338, 0.341, 0.277, 0.288, aco, 'tail');

    h.box(0, 1.192, 0.017, 0.403, 0.354, 0.347, carvao, 'head');
    h.pair(0.154, 1.128, -0.138, 0.214, 0.116, 0.188, aco, 'head');
    h.pair(0.232, 1.213, -0.105, 0.118, 0.16, 0.15, aco, 'head');
    h.pair(0.104, 1.243, -0.169, 0.121, 0.12, 0.077, acoClaro, 'head');
    h.pair(0.091, 1.241, -0.218, 0.082, 0.063, 0.036, branco, 'head');

    h.box(0, 1.131, -0.245, 0.275, 0.105, 0.159, dourado, 'head');
    h.box(0, 1.387, -0.263, 0.065, 0.45, 0.069, dourado, 'head');
    h.box(0, 1.618, -0.259, 0.11, 0.122, 0.074, dourado, 'head');
    h.pair(0.146, 1.304, -0.246, 0.065, 0.328, 0.071, dourado, 'head');
    h.pair(0.168, 1.47, -0.235, 0.088, 0.118, 0.068, dourado, 'head');
  },
};

export const ART_B13: Readonly<Record<number, SpeciesArt>> = {
  387: TURTWIG,
  388: GROTLE,
  389: TORTERRA,
  390: CHIMCHAR,
  391: MONFERNO,
  392: INFERNAPE,
  393: PIPLUP,
  394: PRINPLUP,
  395: EMPOLEON,
};
