// Arte voxel autoral dos iniciais de Paldea (#0906–#0914).
// Fichas: /tmp/opencode/refs/<slug>.json. Y é altura; a frente aponta para -Z.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #906 Sprigatito — filhote quadrúpede, máscara de folha e cauda fofa erguida.
const SPRIGATITO: SpeciesArt = {
  build(h) {
    const menta = '#b9d898';
    const claro = '#d8eabd';
    const folha = '#559b2e';
    const gola = '#3e7929';
    const rosa = '#c76e87';

    h.box(0, 0.39, 0.05, 0.43, 0.37, 0.61, menta, 'body');
    h.box(0, 0.49, -0.22, 0.35, 0.38, 0.34, claro, 'body');
    h.pair(0.151, 0.21, -0.205, 0.154, 0.42, 0.164, menta, 'limb');
    h.pair(0.161, 0.19, 0.28, 0.166, 0.38, 0.18, menta, 'limb');

    h.box(0.035, 0.475, 0.365, 0.26, 0.23, 0.24, menta, 'tail');
    h.box(0.06, 0.61, 0.51, 0.32, 0.25, 0.26, menta, 'tail');
    h.box(0.085, 0.742, 0.54, 0.30, 0.14, 0.22, claro, 'tail');

    h.box(0, 0.721, -0.28, 0.69, 0.405, 0.425, claro, 'head');
    h.pair(0.341, 0.626, -0.325, 0.195, 0.15, 0.273, claro, 'head');
    h.pair(0.283, 0.957, -0.233, 0.237, 0.225, 0.172, folha, 'head');
    h.pair(0.342, 1.08, -0.226, 0.115, 0.16, 0.11, folha, 'head');
    h.pair(0.281, 0.959, -0.318, 0.126, 0.128, 0.05, menta, 'head');

    h.pair(0.157, 0.779, -0.498, 0.267, 0.19, 0.052, folha, 'head');
    h.box(0, 0.687, -0.514, 0.23, 0.115, 0.063, folha, 'head');
    h.pair(0.176, 0.749, -0.531, 0.151, 0.158, 0.052, '#f5f4e3', 'head');
    h.pair(0.166, 0.751, -0.56, 0.099, 0.13, 0.053, '#a34266', 'head');
    h.box(0, 0.682, -0.55, 0.068, 0.04, 0.035, rosa, 'head');
    h.box(0, 0.598, -0.498, 0.105, 0.053, 0.038, '#503046', 'head');

    h.box(0, 0.488, -0.381, 0.37, 0.11, 0.147, gola, 'body');
    h.box(0, 0.417, -0.406, 0.185, 0.108, 0.102, folha, 'body');
  },
};

// #907 Floragato — em pé, máscara verde-escura, botas e botão rosa na gola.
const FLORAGATO: SpeciesArt = {
  build(h) {
    const claro = '#cfdfa9';
    const folha = '#74ac49';
    const escuro = '#245638';
    const rosa = '#c95774';

    h.box(0, 0.622, 0.018, 0.49, 0.54, 0.38, claro, 'body');
    h.box(0, 0.831, -0.055, 0.37, 0.27, 0.31, claro, 'body');
    h.pair(0.16, 0.379, 0.027, 0.228, 0.555, 0.238, claro, 'limb');
    h.pair(0.223, 0.141, -0.038, 0.213, 0.282, 0.261, escuro, 'limb');

    // O ioiô fica na gola; os braços têm pivô no ombro.
    h.box(-0.322, 0.746, -0.027, 0.244, 0.298, 0.226, claro, 'limb');
    h.box(-0.417, 0.625, -0.056, 0.239, 0.153, 0.22, escuro, 'limb');
    h.box(0.326, 0.787, -0.054, 0.258, 0.225, 0.236, claro, 'limb');
    h.box(0.423, 0.814, -0.134, 0.211, 0.155, 0.20, escuro, 'limb');
    h.box(0, 0.843, -0.231, 0.40, 0.207, 0.152, folha, 'body');
    h.box(0, 0.652, -0.217, 0.216, 0.249, 0.105, escuro, 'body');
    h.box(-0.02, 0.514, -0.238, 0.13, 0.105, 0.079, escuro, 'body');
    h.box(0.228, 0.941, -0.246, 0.161, 0.16, 0.158, rosa, 'body');
    h.box(0.082, 0.528, 0.268, 0.19, 0.175, 0.247, claro, 'tail');

    h.box(0, 1.087, -0.083, 0.541, 0.38, 0.388, claro, 'head');
    h.pair(0.272, 1.023, -0.061, 0.213, 0.146, 0.25, claro, 'head');
    h.pair(0.222, 1.302, -0.045, 0.172, 0.187, 0.129, claro, 'head');
    h.pair(0.266, 1.405, -0.038, 0.105, 0.13, 0.107, folha, 'head');
    h.box(0, 1.048, -0.289, 0.437, 0.156, 0.074, escuro, 'head');
    h.pair(0.103, 1.153, -0.278, 0.126, 0.146, 0.075, escuro, 'head');
    h.pair(0.137, 1.067, -0.333, 0.119, 0.073, 0.043, '#f6eddb', 'head');
    h.pair(0.122, 1.068, -0.357, 0.054, 0.062, 0.032, rosa, 'head');
    h.box(0, 1.003, -0.337, 0.051, 0.035, 0.035, rosa, 'head');
  },
};

// #908 Meowscarada — máscara de pontas longas, gola rosa e manto bifurcado.
const MEOWSCARADA: SpeciesArt = {
  build(h) {
    const claro = '#e0ead0';
    const mascara = '#203b26';
    const manto = '#24784a';
    const folha = '#43985f';
    const rosa = '#b94f73';
    const olho = '#e2849b';

    h.box(0, 0.984, 0.025, 0.345, 0.56, 0.30, claro, 'body');
    h.box(0, 0.794, 0.032, 0.489, 0.266, 0.338, claro, 'body');
    h.pair(0.13, 0.46, 0.057, 0.157, 0.92, 0.179, mascara, 'limb');
    h.pair(0.142, 0.062, -0.029, 0.168, 0.124, 0.291, mascara, 'limb');
    h.pair(0.336, 1.108, -0.037, 0.34, 0.163, 0.208, claro, 'limb');
    h.pair(0.527, 1.174, -0.081, 0.163, 0.17, 0.20, claro, 'limb');

    // As folhas do manto descem pelas costas e se abrem em duas pontas.
    h.box(0, 1.155, 0.198, 0.44, 0.26, 0.167, manto, 'body');
    h.pair(0.32, 0.979, 0.242, 0.385, 0.313, 0.139, manto, 'body');
    h.pair(0.524, 0.792, 0.282, 0.326, 0.187, 0.146, folha, 'body');
    h.pair(0.518, 0.675, 0.292, 0.145, 0.16, 0.10, manto, 'body');
    h.box(0, 1.265, -0.059, 0.47, 0.119, 0.38, rosa, 'body');

    h.box(0, 1.43, -0.048, 0.444, 0.355, 0.329, claro, 'head');
    h.pair(0.207, 1.411, 0.019, 0.153, 0.275, 0.174, claro, 'head');
    h.box(0, 1.49, -0.239, 0.421, 0.187, 0.125, mascara, 'head');
    h.pair(0.138, 1.594, -0.163, 0.167, 0.238, 0.182, mascara, 'head');
    h.pair(0.193, 1.744, -0.122, 0.115, 0.215, 0.135, mascara, 'head');
    h.box(0.234, 1.853, -0.105, 0.094, 0.128, 0.096, mascara, 'head');
    h.pair(0.114, 1.461, -0.311, 0.081, 0.049, 0.038, olho, 'head');
    h.box(0, 1.377, -0.242, 0.189, 0.096, 0.118, claro, 'head');
  },
};

// #909 Fuecoco — dois pés escuros, bocarra creme aberta e duas mechas douradas.
const FUECOCO: SpeciesArt = {
  build(h) {
    const vermelho = '#cd4d30';
    const creme = '#f4edcf';
    const ouro = '#f2cf53';
    const gengiva = '#572f42';
    const lingua = '#c58a83';
    const escuro = '#302c32';

    h.box(0, 0.433, 0.07, 0.692, 0.638, 0.58, vermelho, 'body');
    h.box(0, 0.349, -0.159, 0.505, 0.318, 0.224, creme, 'body');
    h.box(0, 0.367, -0.279, 0.273, 0.197, 0.067, ouro, 'body');
    h.pair(0.263, 0.206, 0.0, 0.266, 0.412, 0.31, vermelho, 'limb');
    h.pair(0.267, 0.065, -0.134, 0.212, 0.13, 0.13, escuro, 'limb');
    h.pair(0.352, 0.53, -0.182, 0.204, 0.164, 0.216, vermelho, 'limb');

    h.box(0, 0.297, 0.349, 0.337, 0.195, 0.276, vermelho, 'tail');
    h.box(0, 0.318, 0.518, 0.205, 0.138, 0.162, vermelho, 'tail');
    h.box(0, 0.387, 0.478, 0.142, 0.057, 0.141, ouro, 'tail');

    // Boca recuada entre focinho e mandíbula, com língua e um dente por lado.
    h.box(0, 0.791, -0.08, 0.675, 0.475, 0.56, vermelho, 'head');
    h.box(0, 0.846, -0.317, 0.63, 0.337, 0.238, creme, 'head');
    h.box(0, 0.684, -0.38, 0.553, 0.293, 0.212, gengiva, 'head');
    h.box(0, 0.823, -0.467, 0.572, 0.154, 0.269, creme, 'head');
    h.box(0, 0.532, -0.425, 0.558, 0.124, 0.234, vermelho, 'head');
    h.box(0, 0.602, -0.459, 0.399, 0.068, 0.171, lingua, 'head');
    h.pair(0.198, 0.613, -0.522, 0.066, 0.103, 0.068, creme, 'head');
    h.pair(0.081, 0.838, -0.594, 0.046, 0.033, 0.035, escuro, 'head');
    h.pair(0.153, 0.933, -0.443, 0.076, 0.132, 0.043, escuro, 'head');

    h.box(-0.043, 1.087, -0.076, 0.098, 0.208, 0.102, ouro, 'head');
    h.box(-0.101, 1.232, -0.065, 0.145, 0.177, 0.111, ouro, 'head');
    h.box(0.054, 1.117, -0.074, 0.105, 0.191, 0.086, ouro, 'head');
  },
};

// #910 Crocalor — ventre redondo, garras, mandíbulas claras e ninho com ovo.
const CROCALOR: SpeciesArt = {
  build(h) {
    const vermelho = '#b94736';
    const tijolo = '#9b3540';
    const creme = '#f2e7ca';
    const ouro = '#eccb64';
    const ninho = '#e77724';
    const fogo = '#f7a223';
    const gengiva = '#62404d';
    const escuro = '#342a30';

    h.box(0, 0.53, 0.12, 0.82, 0.77, 0.74, vermelho, 'body');
    h.box(0, 0.564, -0.22, 0.63, 0.456, 0.174, creme, 'body');
    h.box(0, 0.479, -0.318, 0.27, 0.235, 0.078, escuro, 'body');
    h.box(0, 0.456, -0.368, 0.134, 0.178, 0.034, ouro, 'body');
    h.box(0, 0.88, 0.256, 0.54, 0.124, 0.407, ouro, 'body');
    h.pair(0.377, 0.256, 0.17, 0.329, 0.512, 0.37, vermelho, 'limb');
    h.pair(0.389, 0.084, 0.095, 0.242, 0.168, 0.272, escuro, 'limb');
    h.pair(0.381, 0.658, -0.277, 0.238, 0.222, 0.245, vermelho, 'limb');
    h.pair(0.425, 0.623, -0.397, 0.204, 0.147, 0.183, escuro, 'limb');
    h.box(0, 0.415, 0.504, 0.359, 0.248, 0.293, tijolo, 'tail');
    h.box(0, 0.527, 0.665, 0.175, 0.248, 0.15, vermelho, 'tail');

    h.box(0, 0.959, -0.183, 0.743, 0.472, 0.52, vermelho, 'head');
    h.box(0, 0.98, -0.454, 0.636, 0.29, 0.17, creme, 'head');
    h.box(0, 0.812, -0.558, 0.593, 0.347, 0.244, gengiva, 'head');
    h.box(0, 0.969, -0.588, 0.679, 0.15, 0.284, creme, 'head');
    h.box(0, 0.656, -0.561, 0.711, 0.146, 0.321, creme, 'head');
    h.pair(0.204, 0.741, -0.675, 0.09, 0.13, 0.083, creme, 'head');
    h.pair(0.131, 0.988, -0.734, 0.075, 0.049, 0.041, vermelho, 'head');
    h.pair(0.185, 1.066, -0.55, 0.058, 0.097, 0.046, escuro, 'head');

    h.box(0, 1.239, -0.195, 0.736, 0.209, 0.527, ninho, 'head');
    h.pair(0.329, 1.234, -0.274, 0.229, 0.236, 0.427, fogo, 'head');
    h.box(0.017, 1.424, -0.146, 0.203, 0.297, 0.208, ouro, 'head');
  },
};

// #911 Skeledirge — quadrúpede alongado, focinho de crânio, juba e pássaro de fogo.
const SKELEDIRGE: SpeciesArt = {
  build(h) {
    const vermelho = '#bb4232';
    const sombra = '#893832';
    const osso = '#f0e5d7';
    const roxo = '#432555';
    const ouro = '#ffd54a';
    const fogo = '#ea791f';
    const escuro = '#342d32';

    h.box(0, 0.505, 0.27, 0.89, 0.572, 1.26, vermelho, 'body');
    h.box(0, 0.337, 0.19, 0.719, 0.349, 1.15, osso, 'body');
    h.box(0, 0.592, -0.39, 0.724, 0.618, 0.59, osso, 'body');
    h.pair(0.405, 0.26, -0.435, 0.306, 0.52, 0.339, vermelho, 'limb');
    h.pair(0.432, 0.312, 0.65, 0.403, 0.624, 0.42, vermelho, 'limb');
    h.pair(0.453, 0.068, -0.513, 0.254, 0.136, 0.25, escuro, 'limb');
    h.pair(0.501, 0.065, 0.57, 0.275, 0.13, 0.271, escuro, 'limb');
    h.box(0, 0.49, 0.951, 0.568, 0.412, 0.462, vermelho, 'tail');
    h.box(0, 0.617, 1.238, 0.351, 0.37, 0.328, sombra, 'tail');
    h.box(0, 0.796, 1.369, 0.226, 0.31, 0.218, vermelho, 'tail');
    h.box(0, 0.997, 1.355, 0.096, 0.15, 0.143, osso, 'tail');

    h.box(0, 0.855, -0.612, 0.777, 0.555, 0.546, osso, 'head');
    h.box(0, 0.613, -0.974, 0.59, 0.257, 0.714, roxo, 'head');
    h.box(0, 0.478, -0.969, 0.607, 0.145, 0.725, osso, 'head');
    h.box(0, 0.808, -0.923, 0.692, 0.233, 0.541, vermelho, 'head');
    h.box(0, 0.718, -1.221, 0.514, 0.201, 0.43, osso, 'head');
    h.box(0, 0.94, -0.873, 0.549, 0.137, 0.156, roxo, 'head');
    h.pair(0.181, 0.924, -0.963, 0.101, 0.083, 0.06, ouro, 'head');
    h.box(0, 0.863, -1.288, 0.127, 0.151, 0.133, ouro, 'head'); // pássaro na ponta do focinho

    // Juba em dois níveis, com núcleos amarelos e pontas alaranjadas.
    h.pair(0.425, 0.987, -0.646, 0.384, 0.362, 0.355, fogo, 'head');
    h.pair(0.529, 1.199, -0.565, 0.224, 0.259, 0.222, fogo, 'head');
    h.pair(0.461, 0.973, -0.82, 0.293, 0.213, 0.105, ouro, 'head');
  },
};

// #912 Quaxly — patinho branco, topete turquesa arredondado e pés palmados.
const QUAXLY: SpeciesArt = {
  build(h) {
    const branco = '#f2f7f6';
    const sombra = '#bacfe0';
    const topete = '#49b2c5';
    const pes = '#3697b4';
    const bico = '#edce56';
    const iris = '#2871ad';
    const escuro = '#205482';

    h.box(0, 0.359, 0.048, 0.415, 0.386, 0.368, branco, 'body');
    h.box(0, 0.238, 0.057, 0.357, 0.168, 0.337, sombra, 'body');
    h.box(0, 0.51, -0.027, 0.213, 0.265, 0.246, branco, 'body');
    h.pair(0.131, 0.12, 0.025, 0.089, 0.24, 0.097, pes, 'limb');
    h.pair(0.163, 0.043, -0.038, 0.201, 0.086, 0.222, pes, 'limb');
    h.pair(0.248, 0.411, 0.032, 0.211, 0.179, 0.239, branco, 'wing');
    h.pair(0.314, 0.349, 0.087, 0.133, 0.093, 0.173, branco, 'wing');
    h.box(0, 0.347, 0.251, 0.229, 0.209, 0.202, branco, 'tail');

    h.box(0, 0.703, -0.049, 0.489, 0.322, 0.39, branco, 'head');
    h.box(0, 0.577, -0.056, 0.372, 0.131, 0.322, sombra, 'head');
    h.box(0, 0.624, -0.281, 0.266, 0.105, 0.179, '#c2a43c', 'head');
    h.box(0, 0.675, -0.292, 0.272, 0.091, 0.187, bico, 'head');
    h.pair(0.104, 0.765, -0.253, 0.077, 0.138, 0.043, escuro, 'head');
    h.pair(0.099, 0.774, -0.277, 0.044, 0.103, 0.033, iris, 'head');
    h.pair(0.096, 0.798, -0.298, 0.023, 0.05, 0.028, branco, 'head');

    h.box(0, 0.916, -0.047, 0.604, 0.236, 0.442, topete, 'head');
    h.box(0, 1.069, -0.023, 0.465, 0.192, 0.374, topete, 'head');
    h.box(-0.232, 0.888, 0.022, 0.234, 0.134, 0.365, topete, 'head');
    h.box(0.019, 1.043, -0.203, 0.213, 0.042, 0.053, branco, 'head');
    h.box(-0.117, 1.076, -0.2, 0.08, 0.038, 0.048, branco, 'head');
  },
};

// #913 Quaxwell — topete azul alto com faixa ciano, peito em babado e botas.
const QUAXWELL: SpeciesArt = {
  build(h) {
    const branco = '#f0f3f5';
    const sombra = '#c7cde3';
    const azul = '#286ea8';
    const marinho = '#174d81';
    const ciano = '#5dbdca';
    const reflexo = '#5a98c5';
    const ouro = '#f0da68';
    const iris = '#236798';

    h.box(0, 0.664, 0.032, 0.438, 0.433, 0.35, branco, 'body');
    h.box(0, 0.891, -0.06, 0.199, 0.31, 0.22, branco, 'body');
    h.box(0, 0.6, 0.047, 0.368, 0.213, 0.321, sombra, 'body');
    h.box(0, 0.765, -0.151, 0.354, 0.201, 0.141, ciano, 'body');
    h.box(0, 0.809, -0.182, 0.259, 0.196, 0.109, azul, 'body');
    h.pair(0.136, 0.329, 0.019, 0.177, 0.61, 0.191, branco, 'limb');
    h.pair(0.138, 0.102, -0.013, 0.183, 0.153, 0.206, azul, 'limb');
    h.pair(0.152, 0.05, -0.057, 0.229, 0.1, 0.268, ouro, 'limb');

    h.pair(0.276, 0.792, -0.001, 0.242, 0.179, 0.19, branco, 'wing');
    h.pair(0.385, 0.73, 0.055, 0.216, 0.189, 0.219, azul, 'wing');
    h.pair(0.432, 0.674, 0.119, 0.142, 0.135, 0.214, marinho, 'wing');
    h.box(0, 0.603, 0.231, 0.19, 0.179, 0.235, marinho, 'tail');
    h.box(0, 0.695, 0.336, 0.266, 0.24, 0.131, azul, 'tail');

    h.box(0, 1.071, -0.081, 0.398, 0.243, 0.323, branco, 'head');
    h.box(0, 1.044, -0.276, 0.15, 0.082, 0.15, ouro, 'head');
    h.pair(0.097, 1.112, -0.251, 0.052, 0.075, 0.038, iris, 'head');
    h.box(0, 1.279, -0.046, 0.49, 0.301, 0.386, azul, 'head');
    h.box(0, 1.41, 0.013, 0.359, 0.159, 0.325, azul, 'head');
    h.box(-0.027, 1.489, 0.064, 0.228, 0.064, 0.222, azul, 'head');
    h.box(0.055, 1.427, -0.163, 0.154, 0.048, 0.054, reflexo, 'head');
    h.pair(0.153, 1.196, -0.243, 0.186, 0.103, 0.071, ciano, 'head');
    h.box(0, 1.151, -0.271, 0.154, 0.098, 0.077, ciano, 'head');
  },
};

// #914 Quaquaval — crista alta, sobrancelhas laranja, calças azuis e leque d'água.
const QUAQUAVAL: SpeciesArt = {
  build(h) {
    const azul = '#3357a4';
    const indigo = '#284080';
    const ciano = '#75c7d8';
    const claro = '#c2edf0';
    const laranja = '#e56331';
    const bico = '#f2c07d';

    h.box(0, 0.953, 0.059, 0.412, 0.428, 0.329, azul, 'body');
    h.box(0, 1.249, -0.026, 0.168, 0.419, 0.202, claro, 'body');
    h.box(0, 1.157, -0.129, 0.348, 0.189, 0.158, ciano, 'body');
    h.pair(0.147, 0.53, 0.046, 0.179, 0.825, 0.199, indigo, 'limb');
    h.pair(0.168, 0.197, 0.028, 0.244, 0.297, 0.223, azul, 'limb');
    h.pair(0.173, 0.249, -0.086, 0.211, 0.064, 0.062, ciano, 'limb');
    h.pair(0.184, 0.057, -0.09, 0.231, 0.114, 0.326, laranja, 'limb');

    h.pair(0.277, 1.032, 0.005, 0.269, 0.168, 0.23, azul, 'wing');
    h.pair(0.412, 0.938, 0.043, 0.188, 0.204, 0.271, indigo, 'wing');
    h.pair(0.413, 0.877, -0.06, 0.147, 0.109, 0.122, ciano, 'wing');

    // Leque recolhido: penas centrais e pares em degraus, presos ao mesmo pivô.
    h.box(0, 0.9, 0.291, 0.246, 0.238, 0.302, indigo, 'tail');
    h.box(0, 1.119, 0.448, 0.261, 0.324, 0.228, ciano, 'tail');
    h.pair(0.267, 0.983, 0.491, 0.368, 0.201, 0.166, ciano, 'tail');
    h.pair(0.498, 0.854, 0.515, 0.212, 0.23, 0.167, claro, 'tail');

    h.box(0, 1.457, -0.056, 0.319, 0.255, 0.283, claro, 'head');
    h.box(0, 1.408, -0.227, 0.131, 0.104, 0.158, bico, 'head');
    h.box(0, 1.594, 0.016, 0.368, 0.235, 0.31, indigo, 'head');
    h.box(0, 1.684, 0.132, 0.328, 0.191, 0.238, azul, 'head');
    h.pair(0.146, 1.544, -0.189, 0.214, 0.073, 0.124, laranja, 'head');
    h.box(0, 1.769, -0.097, 0.186, 0.319, 0.149, ciano, 'head');
  },
};

// #915 Lechonk — porquinho cinza-petróleo, franja marrom, olhos sonolentos, focinho rosa grande e rabinho enrolado.
const LECHONK: SpeciesArt = {
  build(h) {
    const corpo = '#4a5a5e';
    const corpoClaro = '#5c6e71';
    const corpoEsc = '#384649';
    const marrom = '#907050';
    const rosa = '#e080a0';
    const escuro = '#1e1c20';
    const branco = '#f4f2ea';

    h.box(0, 0.5, 0.02, 0.68, 0.56, 0.6, corpo, 'body');
    h.box(0, 0.71, 0.05, 0.56, 0.2, 0.48, corpoClaro, 'body');

    h.pair(0.19, 0.16, -0.14, 0.15, 0.28, 0.22, corpoEsc, 'limb');
    h.pair(0.19, 0.16, 0.16, 0.15, 0.28, 0.22, corpoEsc, 'limb');
    h.pair(0.19, 0.05, -0.16, 0.16, 0.1, 0.24, rosa, 'limb');
    h.pair(0.19, 0.05, 0.12, 0.16, 0.1, 0.24, rosa, 'limb');

    h.box(0, 0.78, 0.32, 0.12, 0.2, 0.12, corpoEsc, 'tail');
    h.box(0, 0.9, 0.35, 0.14, 0.16, 0.12, corpo, 'tail');

    h.box(0, 0.77, -0.22, 0.62, 0.46, 0.44, corpo, 'head');
    h.box(0, 0.97, -0.21, 0.5, 0.1, 0.34, corpoClaro, 'head');
    h.pair(0.34, 0.89, -0.22, 0.17, 0.2, 0.22, corpoEsc, 'head');
    h.pair(0.34, 0.79, -0.26, 0.17, 0.14, 0.2, corpoEsc, 'head');

    h.box(0, 0.83, -0.42, 0.3, 0.24, 0.1, marrom, 'head');
    h.pair(0.22, 0.74, -0.45, 0.13, 0.12, 0.14, branco, 'head');
    h.pair(0.2, 0.73, -0.51, 0.07, 0.08, 0.1, escuro, 'head');
    h.pair(0.22, 0.82, -0.46, 0.15, 0.08, 0.14, corpoEsc, 'head');
    h.box(0, 0.48, -0.47, 0.36, 0.28, 0.24, rosa, 'head');
    h.pair(0.09, 0.48, -0.58, 0.08, 0.18, 0.12, escuro, 'head');
  },
};

// #916 Oinkologne — porco elegante roxo-cinza, topete partido com mechas caídas, orelhas pontudas e tufo rosa.
const OINKOLOGNE: SpeciesArt = {
  build(h) {
    const corpo = '#585266';
    const plum = '#47374f';
    const pelo = '#31233b';
    const rosa = '#e04888';
    const rosaCl = '#f880b8';
    const escuro = '#1c1622';
    const branco = '#f8f4f8';

    // Corpo comprido roxo-cinza e peito arredondado:
    h.box(0, 0.94, 0.14, 0.80, 0.72, 1.04, corpo, 'body');
    h.box(0, 0.99, -0.31, 0.66, 0.68, 0.52, plum, 'body');

    // Patas finas com cascos rosa-vivo (LDM/RDM, centro y < 0.650, minY = 0):
    h.pair(0.23, 0.38, -0.27, 0.17, 0.68, 0.20, plum, 'limb');
    h.pair(0.24, 0.38, 0.34, 0.18, 0.68, 0.22, corpo, 'limb');
    h.pair(0.23, 0.06, -0.30, 0.19, 0.12, 0.24, rosa, 'limb');
    h.pair(0.24, 0.06, 0.33, 0.20, 0.12, 0.25, rosa, 'limb');

    // Cauda espiral com ponta em bola rosa grande (marca oficial Oinkologne — esfera rosa na ponta do rabo!):
    h.box(0, 1.20, 0.64, 0.12, 0.16, 0.22, plum, 'tail');
    h.box(0, 1.30, 0.67, 0.12, 0.16, 0.14, corpo, 'tail');
    h.box(0, 1.26, 0.78, 0.28, 0.28, 0.22, rosa, 'tail');

    // Cabeça roxa com orelhas largas escovadas para os lados e TOPETE MENOR só no alto da cabeça (sem cabelo cobrindo os olhos!):
    h.box(0, 1.46, -0.46, 0.58, 0.46, 0.50, plum, 'head');            // cabeça y 1,23..1,69, x ±0,29, z -0,71..-0,21
    // Duas mechas simétricas de topete penteado para cima nos cantos do topo (não descem sobre a testa!):
    h.pair(0.14, 1.65, -0.48, 0.26, 0.12, 0.40, pelo, 'head');        // topete mechas y 1,60..1,76 (ov cabeça Y 0,09, maxY = 1,71? 1,76 passa! meta.height Oinkologne = 1,71 — ajusto mechas para `cy=1.65 h=0.12` → y 1,59..1,71 = maxY EXATO, ov cabeça (até 1,69) = 0,10 EXATO!)

    // Orelhas grandes triangulares caídas roxo-escuras nas laterais (com borda escura):
    h.pair(0.38, 1.54, -0.46, 0.28, 0.26, 0.30, plum, 'head');        // orelha x 0,24..0,52 (ov cabeça x ±0,29 = 0,05 EXATO)
    h.pair(0.57, 1.42, -0.48, 0.21, 0.20, 0.24, pelo, 'head');        // ponta da orelha x 0,41..0,59 (maxX = ±0,675 vem do corpo? corpo x ±0,40 e cauda 0,29; meta.width = 1,35 → ±0,675! Ajusto ponta orelha até `0,675`: `cx=0.57 w=0.21` → x `0,465..0,675` — ov orelha (`0,24..0,52`) X = `0,52-0,465 = 0,055` EXATO! `cx=0.57` múltiplo de 0,01 sem `.5`, `w=0.21` também!)

    // Olhos GRANDES esclera branca com íris rosa magenta e pupila escura (cara de porco elegante — NÃO olhinhos amarelos!):
    h.pair(0.14, 1.42, -0.70, 0.16, 0.16, 0.10, branco, 'head');      // esclera y 1,34..1,50 (z -0,75..-0,65: ov cabeça -0,71 = -0,65 - (-0,71) = 0,06 EXATO!)
    h.pair(0.14, 1.42, -0.72, 0.10, 0.12, 0.10, rosa, 'head');        // íris rosa (z -0,77..-0,67: ov esclera -0,75 = 0,08 EXATO, frente -0,77!)
    h.pair(0.14, 1.42, -0.75, 0.05, 0.08, 0.10, escuro, 'head');      // pupila (z -0,80..-0,70: ov íris -0,77 = 0,07 EXATO, frente -0,80!)

    // Focinho rosa redondo circular centralizado ABAIXO dos olhos (olho mín 1,34; focinho y 1,12..1,30 — separado por 4 cm de Y!):
    h.box(0, 1.21, -0.76, 0.32, 0.22, 0.22, rosa, 'head');            // focinho y 1,10..1,32 (< olho mín 1,34!), z -0,87..-0,65 (ov cabeça z -0,71 = -0,65 - (-0,71) = 0,06 EXATO, frente -0,87!)
    h.pair(0.07, 1.21, -0.86, 0.06, 0.14, 0.10, escuro, 'head');      // narinas rosa-escuras ovais na frente do focinho (z -0,91..-0,81: ov brilho -0,88 = -0,81 - (-0,88) = 0,07 EXATO, frente -0,91!)
  },
};

// #926 Fidough — filhote de massa creme, pontos dourados na testa, orelhas de brioche douradas e gola amarela.
const FIDOUGH: SpeciesArt = {
  build(h) {
    const creme = '#f0f0d0';
    const cremeClaro = '#f6f6e8';
    const ouro = '#f0d060';
    const ouroClaro = '#f7e28c';
    const escuro = '#2b241e';

    h.box(0, 0.42, 0.06, 0.56, 0.48, 0.62, creme, 'body');
    h.box(0, 0.65, -0.17, 0.64, 0.18, 0.48, ouro, 'body');
    h.box(0, 0.56, -0.4, 0.2, 0.14, 0.12, ouro, 'body');
    h.pair(0.22, 0.56, -0.35, 0.16, 0.14, 0.14, ouro, 'body');

    h.pair(0.19, 0.18, -0.14, 0.16, 0.28, 0.2, creme, 'limb');
    h.pair(0.19, 0.18, 0.18, 0.16, 0.28, 0.2, creme, 'limb');
    h.pair(0.19, 0.05, -0.15, 0.17, 0.1, 0.23, ouro, 'limb');
    h.pair(0.19, 0.05, 0.17, 0.17, 0.1, 0.23, ouro, 'limb');

    h.box(0, 0.68, 0.38, 0.2, 0.2, 0.2, creme, 'tail');
    h.box(0, 0.77, 0.39, 0.14, 0.12, 0.16, ouro, 'tail');

    h.box(0, 0.89, -0.24, 0.62, 0.44, 0.46, creme, 'head');
    h.box(0, 1.09, -0.23, 0.48, 0.16, 0.38, creme, 'head');
    h.box(0, 1.06, -0.44, 0.1, 0.09, 0.08, ouro, 'head');
    h.pair(0.13, 1.04, -0.45, 0.08, 0.08, 0.08, ouro, 'head');
    h.pair(0.36, 0.89, -0.24, 0.24, 0.34, 0.34, ouro, 'head');
    h.pair(0.35, 0.92, -0.4, 0.12, 0.2, 0.1, ouroClaro, 'head');
    h.box(0, 0.79, -0.5, 0.28, 0.18, 0.18, cremeClaro, 'head');
    h.box(0, 0.82, -0.57, 0.09, 0.06, 0.1, escuro, 'head');
    h.pair(0.18, 0.95, -0.46, 0.11, 0.12, 0.1, escuro, 'head');
  },
};

// #927 Dachsbun — dachshund alongado de crosta tostada, babados de massa creme, orelhas de rosca e rabo dourado.
const DACHSBUN: SpeciesArt = {
  build(h) {
    const torrada = '#c05020';
    const torradaClara = '#d06828';
    const bun = '#a8441c';
    const crosta = '#6e2c12';
    const ouro = '#eab04c';
    const creme = '#f0dc88';
    const cremeClaro = '#f6e8a8';
    const escuro = '#261812';
    const branco = '#f8f4e8';

    h.box(0, 0.7, 0.18, 0.6, 0.52, 1.24, torrada, 'body');
    h.box(0, 0.95, 0.22, 0.48, 0.1, 1.08, crosta, 'body');
    h.box(0, 1.08, -0.32, 0.5, 0.38, 0.46, torrada, 'body');
    h.box(0, 0.88, -0.56, 0.5, 0.26, 0.2, creme, 'body');
    h.box(0, 0.73, -0.58, 0.2, 0.16, 0.18, cremeClaro, 'body');
    h.pair(0.18, 0.74, -0.6, 0.14, 0.16, 0.16, cremeClaro, 'body');

    h.pair(0.25, 0.27, -0.22, 0.18, 0.46, 0.24, torrada, 'limb');
    h.pair(0.25, 0.27, 0.48, 0.18, 0.46, 0.24, torrada, 'limb');
    h.pair(0.25, 0.05, -0.24, 0.19, 0.1, 0.26, ouro, 'limb');
    h.pair(0.25, 0.05, 0.46, 0.19, 0.1, 0.26, ouro, 'limb');

    h.box(0, 1.02, 0.8, 0.16, 0.32, 0.2, torrada, 'tail');
    h.box(0, 1.28, 0.84, 0.22, 0.3, 0.22, creme, 'tail');

    h.box(0, 1.32, -0.46, 0.58, 0.44, 0.48, torrada, 'head');
    h.box(0, 1.56, -0.45, 0.46, 0.22, 0.4, torradaClara, 'head');
    h.pair(0.44, 1.28, -0.45, 0.44, 0.44, 0.38, bun, 'head');
    h.pair(0.45, 1.28, -0.62, 0.2, 0.26, 0.1, crosta, 'head');
    h.box(0, 1.24, -0.73, 0.34, 0.24, 0.26, torradaClara, 'head');
    h.box(0, 1.13, -0.73, 0.3, 0.12, 0.24, ouro, 'head');
    h.box(0, 1.28, -0.85, 0.16, 0.1, 0.1, escuro, 'head');
    h.pair(0.18, 1.44, -0.69, 0.12, 0.11, 0.1, branco, 'head');
    h.pair(0.18, 1.44, -0.73, 0.07, 0.07, 0.1, escuro, 'head');
  },
};

export const ART_B29: Readonly<Record<number, SpeciesArt>> = {
  906: SPRIGATITO,
  907: FLORAGATO,
  908: MEOWSCARADA,
  909: FUECOCO,
  910: CROCALOR,
  911: SKELEDIRGE,
  912: QUAXLY,
  913: QUAXWELL,
  914: QUAQUAVAL,
  915: LECHONK,
  916: OINKOLOGNE,
  926: FIDOUGH,
  927: DACHSBUN,
};
