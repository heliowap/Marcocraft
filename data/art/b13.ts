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

// #403 Shinx — filhote cabeçudo, orelhas de estrela e um anel em cada pata dianteira.
const SHINX: SpeciesArt = {
  build(h) {
    const azul = '#8cb9cd';
    const azulSombra = '#6393b1';
    const carvao = '#353339';
    const amarelo = '#efc842';
    const branco = '#f7eed4';
    const pupila = '#2c2930';

    h.box(0, 0.35, 0.035, 0.39, 0.31, 0.44, azul, 'body');
    h.box(0, 0.32, 0.34, 0.39, 0.29, 0.43, carvao, 'body');
    h.box(0, 0.49, -0.13, 0.31, 0.18, 0.27, carvao, 'body');

    h.pair(0.137, 0.195, -0.108, 0.16, 0.39, 0.23, azul, 'limb');
    h.pair(0.137, 0.106, -0.123, 0.176, 0.062, 0.242, amarelo, 'limb');
    h.pair(0.141, 0.175, 0.369, 0.175, 0.35, 0.24, carvao, 'limb');

    h.box(0, 0.664, -0.238, 0.54, 0.33, 0.40, azul, 'head');
    h.box(0, 0.599, -0.318, 0.42, 0.164, 0.272, azul, 'head');
    h.box(0.035, 0.89, -0.14, 0.20, 0.15, 0.18, azul, 'head');
    h.box(0.076, 0.99, -0.116, 0.102, 0.11, 0.12, azul, 'head');
    h.pair(0.304, 0.784, -0.189, 0.22, 0.288, 0.14, azulSombra, 'head');
    h.pair(0.313, 0.801, -0.263, 0.064, 0.185, 0.044, amarelo, 'head');
    h.pair(0.313, 0.775, -0.269, 0.134, 0.061, 0.042, amarelo, 'head');
    h.pair(0.151, 0.685, -0.432, 0.123, 0.141, 0.057, branco, 'head');
    h.pair(0.147, 0.677, -0.465, 0.084, 0.117, 0.045, amarelo, 'head');
    h.pair(0.143, 0.675, -0.49, 0.032, 0.064, 0.023, pupila, 'head');
    h.box(0, 0.599, -0.468, 0.069, 0.031, 0.046, '#b55c57', 'head');

    h.box(0.083, 0.448, 0.54, 0.080, 0.12, 0.21, carvao, 'tail');
    h.box(0.206, 0.543, 0.745, 0.20, 0.118, 0.29, carvao, 'tail');
    h.box(0.315, 0.642, 0.915, 0.093, 0.24, 0.11, amarelo, 'tail');
    h.box(0.315, 0.642, 0.915, 0.202, 0.085, 0.21, amarelo, 'tail');
  },
};

// #404 Luxio — juba curta de pontas laterais, testa escura e dois anéis nas patas.
const LUXIO: SpeciesArt = {
  build(h) {
    const azul = '#78adc5';
    const carvao = '#39373b';
    const juba = '#2e2c32';
    const amarelo = '#ecc243';
    const iris = '#f9d977';

    h.box(0, 0.474, 0.022, 0.47, 0.375, 0.55, azul, 'body');
    h.box(0, 0.468, 0.42, 0.44, 0.35, 0.52, carvao, 'body');
    h.box(0, 0.654, -0.158, 0.47, 0.39, 0.33, juba, 'body');

    h.pair(0.175, 0.25, -0.167, 0.173, 0.50, 0.223, azul, 'limb');
    h.pair(0.175, 0.116, -0.172, 0.185, 0.055, 0.237, amarelo, 'limb');
    h.pair(0.175, 0.211, -0.169, 0.182, 0.062, 0.234, amarelo, 'limb');
    h.pair(0.174, 0.262, 0.44, 0.203, 0.42, 0.27, carvao, 'limb');
    h.pair(0.184, 0.068, 0.41, 0.206, 0.14, 0.26, azul, 'limb');

    h.box(0, 0.864, -0.278, 0.54, 0.452, 0.426, juba, 'head');
    h.box(0, 0.808, -0.466, 0.436, 0.253, 0.181, azul, 'head');
    h.pair(0.30, 0.73, -0.168, 0.255, 0.126, 0.37, juba, 'head');
    h.box(-0.08, 1.124, -0.241, 0.191, 0.31, 0.25, juba, 'head');
    h.pair(0.306, 1.011, -0.292, 0.222, 0.332, 0.143, azul, 'head');
    h.pair(0.325, 1.015, -0.369, 0.116, 0.193, 0.054, amarelo, 'head');
    h.pair(0.16, 0.867, -0.556, 0.126, 0.116, 0.044, iris, 'head');
    h.box(0, 0.807, -0.57, 0.082, 0.033, 0.052, '#c35a52', 'head');

    h.box(0.088, 0.611, 0.684, 0.09, 0.187, 0.236, carvao, 'tail');
    h.box(0.192, 0.736, 0.931, 0.176, 0.109, 0.31, carvao, 'tail');
    h.box(0.318, 0.702, 1.074, 0.113, 0.22, 0.098, carvao, 'tail');
    h.box(0.334, 0.556, 1.088, 0.093, 0.236, 0.112, amarelo, 'tail');
    h.box(0.334, 0.557, 1.088, 0.237, 0.095, 0.208, amarelo, 'tail');
  },
};

// #405 Luxray — juba alta de lanças, olhos âmbar e patas dianteiras escuras.
const LUXRAY: SpeciesArt = {
  build(h) {
    const carvao = '#393739';
    const juba = '#302e32';
    const azul = '#699db7';
    const amarelo = '#e6b638';
    const iris = '#ec9a3e';

    h.box(0, 0.807, 0.18, 0.57, 0.395, 0.92, azul, 'body');
    h.box(0, 0.914, 0.265, 0.64, 0.35, 0.94, carvao, 'body');
    h.box(0, 0.874, -0.184, 0.641, 0.626, 0.554, juba, 'body');
    h.box(0, 1.073, 0.53, 0.269, 0.291, 0.29, carvao, 'body');

    h.pair(0.239, 0.39, -0.301, 0.217, 0.78, 0.352, juba, 'limb');
    h.pair(0.159, 0.301, -0.252, 0.113, 0.142, 0.275, amarelo, 'limb');
    h.pair(0.235, 0.255, 0.489, 0.238, 0.52, 0.338, azul, 'limb');
    h.pair(0.232, 0.502, 0.576, 0.275, 0.46, 0.38, carvao, 'limb');

    h.box(0, 1.208, -0.377, 0.545, 0.466, 0.432, juba, 'head');
    h.box(0, 1.034, -0.602, 0.321, 0.164, 0.27, azul, 'head');
    h.box(0, 1.209, -0.634, 0.168, 0.398, 0.219, juba, 'head');
    h.box(-0.043, 1.525, -0.34, 0.225, 0.43, 0.31, juba, 'head');
    h.box(-0.077, 1.781, -0.315, 0.098, 0.147, 0.158, juba, 'head');
    h.pair(0.238, 1.467, -0.215, 0.179, 0.34, 0.33, juba, 'head');
    h.pair(0.266, 1.238, -0.466, 0.178, 0.223, 0.202, azul, 'head');
    h.pair(0.284, 1.238, -0.568, 0.096, 0.133, 0.056, amarelo, 'head');
    h.pair(0.132, 1.111, -0.688, 0.114, 0.10, 0.056, iris, 'head');

    h.box(0.126, 1.015, 0.743, 0.132, 0.20, 0.263, carvao, 'tail');
    h.box(0.225, 1.16, 0.922, 0.132, 0.157, 0.262, carvao, 'tail');
    h.box(0.298, 1.05, 1.033, 0.12, 0.308, 0.114, carvao, 'tail');
    h.box(0.315, 0.844, 1.048, 0.104, 0.258, 0.108, amarelo, 'tail');
    h.box(0.315, 0.84, 1.048, 0.239, 0.102, 0.233, amarelo, 'tail');
  },
};

// #418 Buizel — lontra baixa e bípede, boia no pescoço e duas caudas com ponta creme.
const BUIZEL: SpeciesArt = {
  build(h) {
    const laranja = '#d78346';
    const creme = '#f6e8ac';
    const boia = '#efcd48';
    const nadadeira = '#528daa';
    const branco = '#fff5e3';
    const escuro = '#292a2a';

    h.box(0, 0.422, 0.026, 0.396, 0.465, 0.352, laranja, 'body');
    h.box(0, 0.405, -0.146, 0.268, 0.32, 0.087, creme, 'body');
    h.box(0, 0.639, -0.013, 0.463, 0.154, 0.407, boia, 'body');

    h.pair(0.134, 0.153, 0.04, 0.153, 0.235, 0.212, laranja, 'limb');
    h.pair(0.153, 0.055, -0.014, 0.18, 0.11, 0.257, laranja, 'limb');
    h.pair(0.264, 0.516, 0.007, 0.20, 0.204, 0.197, laranja, 'limb');
    h.pair(0.302, 0.60, 0.069, 0.136, 0.17, 0.174, nadadeira, 'limb');

    h.box(0, 0.833, -0.056, 0.405, 0.326, 0.331, laranja, 'head');
    h.box(0, 0.78, -0.272, 0.279, 0.134, 0.258, creme, 'head');
    h.box(0, 0.827, -0.392, 0.089, 0.048, 0.064, escuro, 'head');
    h.pair(0.108, 1.003, 0.05, 0.102, 0.211, 0.185, laranja, 'head');
    h.pair(0.114, 0.869, -0.225, 0.108, 0.124, 0.079, branco, 'head');
    h.pair(0.105, 0.864, -0.269, 0.050, 0.086, 0.035, escuro, 'head');
    h.pair(0.126, 0.957, -0.222, 0.055, 0.04, 0.04, creme, 'head');
    h.pair(0.148, 0.779, -0.291, 0.038, 0.032, 0.117, escuro, 'head');

    h.pair(0.09, 0.36, 0.266, 0.18, 0.18, 0.252, laranja, 'tail');
    h.box(-0.188, 0.435, 0.475, 0.16, 0.143, 0.255, laranja, 'tail');
    h.box(0.202, 0.477, 0.435, 0.186, 0.229, 0.178, laranja, 'tail');
    h.box(-0.253, 0.491, 0.637, 0.113, 0.107, 0.172, creme, 'tail');
    h.box(0.267, 0.604, 0.508, 0.121, 0.151, 0.113, creme, 'tail');
  },
};

// #419 Floatzel — flutuador dos ombros ao quadril, antebraços com lâminas e ventre comprido.
const FLOATZEL: SpeciesArt = {
  build(h) {
    const laranja = '#dc8a4c';
    const creme = '#f5e4ad';
    const boia = '#edc849';
    const nadadeira = '#529fbc';
    const escuro = '#2c292b';

    h.box(0, 0.606, 0.054, 0.519, 0.773, 0.409, laranja, 'body');
    h.box(0, 0.327, 0.066, 0.655, 0.355, 0.455, laranja, 'body');
    h.box(0, 0.654, -0.16, 0.317, 0.675, 0.129, creme, 'body');
    h.box(0, 0.465, -0.185, 0.089, 0.152, 0.098, laranja, 'body');
    h.box(0, 0.981, 0.176, 0.53, 0.175, 0.23, boia, 'body');
    h.pair(0.227, 0.728, 0.013, 0.183, 0.585, 0.418, boia, 'body');
    h.pair(0.29, 0.387, 0.118, 0.166, 0.237, 0.342, boia, 'body');

    h.pair(0.233, 0.132, 0.002, 0.173, 0.264, 0.269, laranja, 'limb');
    h.pair(0.31, 0.78, -0.164, 0.214, 0.143, 0.263, creme, 'limb');
    h.pair(0.373, 0.618, -0.114, 0.133, 0.285, 0.157, nadadeira, 'limb');

    h.box(0, 1.108, -0.109, 0.362, 0.332, 0.319, laranja, 'head');
    h.box(0, 1.036, -0.285, 0.259, 0.12, 0.216, creme, 'head');
    h.box(0, 1.071, -0.388, 0.092, 0.046, 0.058, escuro, 'head');
    h.box(-0.079, 1.344, 0.015, 0.12, 0.267, 0.167, laranja, 'head');
    h.box(0.087, 1.315, 0.013, 0.117, 0.237, 0.164, laranja, 'head');
    h.pair(0.11, 1.16, -0.259, 0.089, 0.105, 0.047, creme, 'head');
    h.pair(0.111, 1.148, -0.283, 0.044, 0.066, 0.025, escuro, 'head');
    h.box(0, 1.224, -0.266, 0.104, 0.085, 0.056, creme, 'head');

    h.box(0, 0.347, 0.32, 0.466, 0.20, 0.275, laranja, 'tail');
    h.box(-0.246, 0.524, 0.502, 0.241, 0.338, 0.238, laranja, 'tail');
    h.box(0.274, 0.451, 0.581, 0.264, 0.253, 0.286, laranja, 'tail');
    h.box(-0.348, 0.746, 0.617, 0.156, 0.217, 0.184, creme, 'tail');
    h.box(0.365, 0.563, 0.751, 0.159, 0.180, 0.18, creme, 'tail');
  },
};

const BIDOOF: SpeciesArt = {
  build(h) {
    const marrom = '#a67444';
    const marromCl = '#ba8c5c';
    const marromEsc = '#7a5230';
    const focinhoEsc = '#4e3a32';
    const creme = '#f4ecd4';
    const olho = '#1c1614';
    const nariz = '#c04a48';

    h.pair(0.18, 0.14, -0.20, 0.14, 0.28, 0.16, marromEsc, 'limb');
    h.pair(0.18, 0.14, 0.20, 0.14, 0.28, 0.16, marromEsc, 'limb');
    h.box(0, 0.42, 0.04, 0.85, 0.42, 0.50, marrom, 'body');
    h.box(0, 0.62, -0.02, 0.60, 0.22, 0.42, marromCl, 'body');

    h.box(0, 0.60, -0.22, 0.58, 0.46, 0.32, marrom, 'head');
    h.pair(0.25, 0.85, -0.18, 0.16, 0.18, 0.16, marromCl, 'head');
    h.box(0, 0.895, -0.18, 0.32, 0.23, 0.26, marromCl, 'head');

    h.box(0, 0.53, -0.36, 0.40, 0.22, 0.16, focinhoEsc, 'head');
    h.box(0, 0.62, -0.42, 0.08, 0.06, 0.06, nariz, 'head');
    h.pair(0.055, 0.40, -0.41, 0.10, 0.16, 0.10, creme, 'head');

    h.pair(0.15, 0.72, -0.36, 0.08, 0.10, 0.10, olho, 'head');

    h.box(0, 0.32, 0.32, 0.22, 0.10, 0.20, marromEsc, 'tail');
  },
};

const BIBAREL: SpeciesArt = {
  build(h) {
    const marrom = '#b07c4c';
    const marromEsc = '#6e4e3c';
    const marromLuz = '#c49464';
    const creme = '#f0e2b4';
    const focinhoEsc = '#4a3630';
    const olho = '#1a1414';
    const nariz = '#b84444';

    h.pair(0.26, 0.20, -0.22, 0.22, 0.40, 0.24, marromEsc, 'limb');
    h.pair(0.26, 0.20, 0.22, 0.22, 0.40, 0.24, marromEsc, 'limb');

    h.box(0, 0.68, 0.04, 0.76, 0.80, 0.56, marrom, 'body');
    h.box(0, 0.76, -0.22, 0.36, 0.38, 0.12, creme, 'body');

    h.box(0, 0.46, 0.34, 0.56, 0.44, 0.24, marromEsc, 'tail');
    h.box(-0.26, 0.50, 0.34, 0.08, 0.16, 0.24, creme, 'tail');

    // Cabeça marrom-escura com juba lateral marrom-clara grande e topete de duas orelhas:
    h.box(0, 1.16, -0.08, 0.64, 0.44, 0.40, marromEsc, 'head');     // y 0,94..1,38, face zFront = -0,28
    h.pair(0.36, 1.22, -0.06, 0.20, 0.32, 0.30, marromLuz, 'head'); // juba lateral x 0,26..0,46 (maxX=±0,46 EXATO!)
    h.pair(0.15, 1.39, -0.08, 0.18, 0.14, 0.18, marromLuz, 'head');

    // Olhinhos pretos redondos simples acima do focinho (y = 1,22, livres de tudo):
    h.pair(0.13, 1.23, -0.27, 0.08, 0.09, 0.10, olho, 'head');

    // Focinho marrom-escuro saliente arredondado com narizinho rosado e 2 dentes brancos (abaixo dos olhos y<1,185!):
    h.box(0, 1.09, -0.30, 0.36, 0.18, 0.16, focinhoEsc, 'head');
    h.box(0, 1.155, -0.36, 0.08, 0.05, 0.08, nariz, 'head');
    h.pair(0.045, 1.00, -0.34, 0.08, 0.14, 0.10, creme, 'head');
  },
};

const KRICKETOT: SpeciesArt = {
  build(h) {
    const vermelho = '#cf5446';
    const vermelhoEsc = '#a83c34';
    const creme = '#efe0ac';
    const carvao = '#484a50';
    const carvaoCl = '#62646c';
    const olho = '#201c22';

    h.pair(0.14, 0.07, 0, 0.12, 0.14, 0.16, carvao, 'limb');
    h.box(0, 0.28, 0.02, 0.44, 0.32, 0.38, vermelho, 'body');
    h.box(0, 0.22, -0.18, 0.16, 0.20, 0.08, creme, 'body');
    h.pair(0.17, 0.34, -0.18, 0.09, 0.09, 0.10, carvao, 'body');

    h.box(0, 0.50, -0.06, 0.48, 0.36, 0.34, vermelho, 'head');
    h.box(0, 0.33, -0.08, 0.56, 0.14, 0.34, creme, 'head');
    h.pair(0.25, 0.45, -0.06, 0.12, 0.22, 0.32, creme, 'head');

    h.pair(0.13, 0.53, -0.22, 0.05, 0.10, 0.08, olho, 'head');
    h.box(0, 0.44, -0.23, 0.16, 0.07, 0.10, vermelhoEsc, 'head');

    // Antenas grossas carvão curvando-se para fora (maxY = 0,86 EXATO e maxX = ±0,37 EXATO!):
    h.pair(0.12, 0.72, -0.04, 0.10, 0.18, 0.12, carvao, 'head');      // base sobe y 0,63..0,81 (ov cabeça top 0,68 → ov Y = 0,05 EXATO!)
    h.pair(0.22, 0.80, -0.04, 0.22, 0.12, 0.14, carvaoCl, 'head');    // arco sobe p/ fora x 0,11..0,33, y 0,74..0,86 maxY = 0,86 EXATO (ov base x 0,07..0,17 ∩ 0,11..0,33 = 0,06 EXATO, y base 0,63..0,81 ∩ 0,74..0,86 = 0,07 EXATO!)
    h.pair(0.32, 0.78, -0.04, 0.10, 0.14, 0.14, carvao, 'head');      // ponta curva grossa carvão x 0,27..0,37 (maxX = 0,37 EXATO!) y 0,71..0,85 (ov arco x 0,11..0,33 ∩ 0,27..0,37 = 0,06 EXATO, y arco 0,74..0,86 ∩ 0,71..0,85 = 0,11 EXATO!)
  },
};

const KRICKETUNE: SpeciesArt = {
  build(h) {
    const vermelho = '#d85848';
    const vermelhoEsc = '#b43c30';
    const creme = '#f0e4b8';
    const cinza = '#3e4652';
    const olho = '#1a1620';

    h.pair(0.12, 0.12, 0, 0.14, 0.24, 0.18, cinza, 'limb');
    h.box(0, 0.565, 0, 0.42, 0.65, 0.36, vermelho, 'body');
    h.box(0, 0.76, -0.18, 0.30, 0.20, 0.08, creme, 'body');
    h.box(0, 0.68, -0.22, 0.12, 0.30, 0.06, creme, 'body');

    h.pair(0.28, 0.80, 0, 0.18, 0.12, 0.14, cinza, 'body');
    h.pair(0.44, 0.92, 0, 0.18, 0.12, 0.12, vermelho, 'body');
    h.pair(0.50, 1.00, 0, 0.11, 0.10, 0.11, vermelho, 'body');

    h.pair(0.34, 0.52, 0.12, 0.22, 0.50, 0.20, vermelhoEsc, 'wing');

    h.box(0, 1.05, -0.08, 0.36, 0.44, 0.32, vermelho, 'head');
    h.pair(0.16, 1.14, -0.24, 0.07, 0.14, 0.10, olho, 'head');
    h.box(0, 1.04, -0.26, 0.09, 0.04, 0.10, vermelhoEsc, 'head');

    // Bigode longo curvo em degraus saindo da boca e descendo nos lados do pescoço:
    h.pair(0.13, 0.99, -0.26, 0.14, 0.07, 0.08, cinza, 'head');
    h.pair(0.22, 0.91, -0.26, 0.12, 0.14, 0.08, cinza, 'head');
    h.pair(0.25, 0.80, -0.25, 0.09, 0.12, 0.08, cinza, 'head');

    // Antenas pontiagudas subindo até maxY = 1,38 EXATO:
    h.pair(0.13, 1.27, -0.04, 0.06, 0.22, 0.06, vermelho, 'head');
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
  403: SHINX,
  404: LUXIO,
  405: LUXRAY,
  418: BUIZEL,
  419: FLOATZEL,
  399: BIDOOF,
  400: BIBAREL,
  401: KRICKETOT,
  402: KRICKETUNE,
};
