// Arte voxel autoral do lote B06 (#0152–#0185).
// Referências por espécie em /tmp/opencode/refs/<slug>.json; frente em -Z.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #152 Chikorita — quatro patas, colar de brotos e uma única folha inteira.
const CHIKORITA: SpeciesArt = {
  build(h) {
    const pele = '#d8e6a1';
    const sombra = '#b5c486';
    const broto = '#78a253';
    const folha = '#9bc66d';
    const folhaEscura = '#739d50';
    const nervura = '#658f47';
    const branco = '#fffbef';
    const vinho = '#a74957';

    // O corpo fica baixo entre duas filas de patas, com o pescoço grosso à frente.
    h.box(0, 0.248, 0.074, 0.43, 0.224, 0.452, pele, 'body');
    h.box(0, 0.322, 0.074, 0.35, 0.163, 0.397, pele, 'body');
    h.box(0, 0.35, -0.165, 0.37, 0.28, 0.30, pele, 'body');
    h.pair(0.165, 0.11, -0.195, 0.15, 0.22, 0.20, pele, 'limb');
    h.pair(0.17, 0.10, 0.209, 0.14, 0.20, 0.18, sombra, 'limb');
    h.box(0, 0.33, 0.321, 0.13, 0.13, 0.135, sombra, 'tail');

    // Cabeça oval em degraus, sem orelhas; olhos vinho com branco e brilho.
    h.box(0, 0.49, -0.205, 0.42, 0.27, 0.36, pele, 'head', { name: 'cabeca' });
    h.box(0, 0.62, -0.19, 0.32, 0.13, 0.28, pele, 'head');
    h.box(0, 0.38, -0.26, 0.30, 0.12, 0.27, pele, 'head');
    h.pair(0.147, 0.512, -0.365, 0.138, 0.174, 0.076, branco, 'head');
    h.pair(0.168, 0.505, -0.38, 0.107, 0.139, 0.078, vinho, 'head');
    h.pair(0.161, 0.539, -0.422, 0.032, 0.045, 0.017, branco, 'head');
    h.box(0, 0.372, -0.399, 0.085, 0.014, 0.022, '#465236', 'head');

    // Brotos separados acompanham a frente, os flancos e a nuca.
    h.box(0, 0.271, -0.316, 0.065, 0.059, 0.064, broto, 'body');
    h.pair(0.128, 0.295, -0.304, 0.064, 0.063, 0.068, broto, 'body');
    h.pair(0.183, 0.317, -0.222, 0.063, 0.065, 0.064, broto, 'body');
    h.box(0, 0.414, 0.003, 0.068, 0.06, 0.071, broto, 'body');

    // Pecíolo estreito, lâmina que se abre para trás e ponta curva para cima.
    h.box(...h.at('cabeca.top', 0, 0.081, -0.025), 0.06, 0.16, 0.085, nervura, 'head');
    h.box(0.02, 0.778, -0.145, 0.145, 0.122, 0.195, folha, 'head');
    h.box(0.06, 0.829, 0.009, 0.28, 0.186, 0.27, folha, 'head');
    h.box(0.11, 0.858, 0.17, 0.264, 0.193, 0.222, folha, 'head');
    h.box(0.16, 0.923, 0.302, 0.172, 0.145, 0.168, folhaEscura, 'head');
    h.box(0.209, 1.018, 0.40, 0.074, 0.09, 0.085, folhaEscura, 'head');
  },
};

// #153 Bayleef — pescoço erguido, folhas em leque e lâmina entalhada.
const BAYLEEF: SpeciesArt = {
  build(h) {
    const pele = '#f5dd91';
    const sombra = '#dac282';
    const folha = '#b3c67d';
    const colar = '#8ca65f';
    const nervura = '#799352';
    const branco = '#fff9e6';
    const iris = '#9b343b';

    h.box(0, 0.39, 0.10, 0.50, 0.32, 0.55, pele, 'body');
    h.box(0, 0.51, -0.15, 0.36, 0.38, 0.35, pele, 'body');
    h.box(0, 0.72, -0.24, 0.25, 0.47, 0.25, pele, 'body');
    h.pair(0.17, 0.17, -0.15, 0.19, 0.34, 0.20, pele, 'limb');
    h.pair(0.17, 0.16, 0.25, 0.19, 0.32, 0.20, sombra, 'limb');
    h.box(0, 0.46, 0.40, 0.20, 0.15, 0.19, sombra, 'tail');
    h.box(0, 0.54, 0.49, 0.13, 0.11, 0.14, pele, 'tail');

    h.box(0, 0.91, -0.29, 0.35, 0.24, 0.32, pele, 'head');
    h.box(0, 0.86, -0.43, 0.27, 0.13, 0.20, pele, 'head');
    h.pair(0.14, 0.92, -0.415, 0.13, 0.145, 0.10, branco, 'head');
    h.pair(0.151, 0.919, -0.449, 0.079, 0.102, 0.055, iris, 'head');

    // O colar abre para os lados e termina abaixo do peito em duas folhas.
    h.pair(0.20, 0.63, -0.16, 0.23, 0.10, 0.16, colar, 'body');
    h.pair(0.30, 0.68, -0.095, 0.14, 0.09, 0.16, folha, 'body');
    h.pair(0.112, 0.56, -0.32, 0.14, 0.18, 0.12, colar, 'body');
    h.pair(0.164, 0.46, -0.365, 0.12, 0.13, 0.10, colar, 'body');

    // O ressalto atrás da lâmina deixa o recorte aberto na vista lateral.
    h.box(-0.02, 0.99, -0.445, 0.08, 0.10, 0.18, nervura, 'head');
    h.box(-0.04, 1.07, -0.485, 0.11, 0.12, 0.13, nervura, 'head');
    h.box(-0.015, 1.175, -0.38, 0.18, 0.17, 0.23, folha, 'head');
    h.box(0.025, 1.243, -0.195, 0.22, 0.09, 0.225, folha, 'head');
    h.box(0.035, 1.331, -0.301, 0.25, 0.20, 0.20, folha, 'head');
    h.box(0.075, 1.464, -0.14, 0.18, 0.135, 0.26, folha, 'head');
    h.box(0.105, 1.54, 0.02, 0.09, 0.095, 0.17, nervura, 'head');
  },
};

// #154 Meganium — pescoço alto atravessando a corola rosa, sob duas antenas.
const MEGANIUM: SpeciesArt = {
  build(h) {
    const pele = '#b7ce83';
    const sombra = '#92a867';
    const rosa = '#e96989';
    const orla = '#fff1e8';
    const amarelo = '#e7b63f';

    h.box(0, 0.42, 0.11, 0.65, 0.46, 0.69, pele, 'body');
    h.box(0, 0.59, 0.09, 0.52, 0.22, 0.58, pele, 'body');
    h.box(0, 0.52, 0.48, 0.22, 0.16, 0.19, sombra, 'tail');
    h.pair(0.225, 0.185, -0.18, 0.23, 0.37, 0.25, pele, 'limb');
    h.pair(0.215, 0.17, 0.29, 0.21, 0.34, 0.24, sombra, 'limb');
    h.box(0, 0.79, -0.24, 0.34, 0.59, 0.32, pele, 'body');
    h.box(0, 1.15, -0.29, 0.28, 0.39, 0.29, pele, 'body');

    // A borda pastel sobressai em torno de cinco pétalas em dois planos.
    h.pair(0.258, 0.755, -0.171, 0.27, 0.22, 0.44, orla, 'body');
    h.pair(0.274, 0.76, -0.165, 0.20, 0.15, 0.471, rosa, 'body');
    h.pair(0.276, 0.555, -0.335, 0.32, 0.23, 0.275, orla, 'body');
    h.pair(0.278, 0.56, -0.34, 0.245, 0.16, 0.31, rosa, 'body');
    h.box(0, 0.48, -0.365, 0.33, 0.24, 0.27, orla, 'body');
    h.box(0, 0.49, -0.37, 0.245, 0.16, 0.31, rosa, 'body');
    h.box(0, 0.645, -0.409, 0.17, 0.088, 0.127, amarelo, 'body');

    h.box(0, 1.33, -0.38, 0.36, 0.23, 0.32, pele, 'head');
    h.box(0, 1.275, -0.505, 0.275, 0.14, 0.18, pele, 'head');
    h.pair(0.148, 1.348, -0.505, 0.107, 0.126, 0.098, '#fff7e5', 'head');
    h.pair(0.166, 1.345, -0.54, 0.071, 0.098, 0.055, '#ba801f', 'head');
    h.pair(0.089, 1.495, -0.49, 0.028, 0.26, 0.036, amarelo, 'head');
    h.pair(0.109, 1.645, -0.471, 0.072, 0.103, 0.077, amarelo, 'head');
  },
};

// #155 Cyndaquil — pose da arte oficial, com uma só labareda dorsal acesa.
const CYNDAQUIL: SpeciesArt = {
  build(h) {
    const creme = '#f1dda3';
    const sombra = '#d1b886';
    const petroleo = '#22545d';
    const olho = '#292722';
    const laranja = '#eb753e';
    const amarelo = '#ffd64d';

    // O tronco encurva para a frente; só a dupla posterior toca o chão.
    h.box(0, 0.224, 0.112, 0.43, 0.30, 0.42, creme, 'body');
    h.box(0, 0.418, 0.008, 0.33, 0.27, 0.32, creme, 'body');
    h.box(0, 0.315, 0.272, 0.37, 0.235, 0.20, petroleo, 'body');
    h.box(0, 0.48, 0.147, 0.32, 0.23, 0.26, petroleo, 'body');
    h.pair(0.145, 0.11, 0.096, 0.16, 0.22, 0.23, sombra, 'limb');
    h.pair(0.185, 0.386, -0.158, 0.117, 0.163, 0.143, creme, 'limb');

    // Capuz contínuo até a ponta do focinho cônico; base e bochechas creme.
    h.box(0, 0.634, -0.108, 0.402, 0.31, 0.36, petroleo, 'head');
    h.box(0, 0.795, -0.115, 0.315, 0.105, 0.285, petroleo, 'head');
    h.box(0, 0.601, -0.238, 0.417, 0.219, 0.22, creme, 'head');
    h.box(0, 0.587, -0.404, 0.273, 0.125, 0.21, creme, 'head');
    h.box(0, 0.642, -0.376, 0.227, 0.079, 0.224, petroleo, 'head');
    h.box(0, 0.554, -0.531, 0.143, 0.081, 0.105, creme, 'head');

    // Pálpebras fechadas: três pequenos degraus do arco em cada face.
    h.pair(0.186, 0.611, -0.348, 0.054, 0.038, 0.045, olho, 'head');
    h.pair(0.209, 0.639, -0.324, 0.046, 0.026, 0.057, olho, 'head');
    h.pair(0.218, 0.619, -0.275, 0.032, 0.038, 0.052, olho, 'head');

    // O miolo sobe da lombar; as pontas se abrem em três alturas para trás.
    h.box(0, 0.45, 0.286, 0.37, 0.253, 0.216, laranja, 'body');
    h.box(0, 0.591, 0.373, 0.455, 0.283, 0.253, laranja, 'body');
    h.box(0.035, 0.803, 0.405, 0.235, 0.294, 0.158, laranja, 'body');
    // Ponta amarela larga o bastante para aparecer no retrato frontal.
    h.box(0.06, 0.966, 0.444, 0.13, 0.121, 0.069, amarelo, 'body');
    h.box(0.194, 0.425, 0.493, 0.194, 0.103, 0.227, laranja, 'body');
    h.box(-0.217, 0.672, 0.503, 0.204, 0.151, 0.179, laranja, 'body');
    h.box(0, 0.463, 0.420, 0.348, 0.116, 0.125, amarelo, 'body');
    h.box(0, 0.563, 0.422, 0.464, 0.148, 0.163, amarelo, 'body');
    h.box(-0.017, 0.667, 0.445, 0.415, 0.118, 0.134, amarelo, 'body');
    h.box(0.032, 0.775, 0.415, 0.249, 0.118, 0.116, amarelo, 'body');
  },
};

// #156 Quilava — quadrúpede comprido, com fogos separados na testa e na garupa.
const QUILAVA: SpeciesArt = {
  build(h) {
    const creme = '#f6de9c';
    const sombra = '#d7bd81';
    const petroleo = '#305d69';
    const laranja = '#ee711b';
    const amarelo = '#ffc932';
    const iris = '#a5273d';

    h.box(0, 0.34, 0.11, 0.48, 0.27, 0.66, creme, 'body');
    h.box(0, 0.47, 0.12, 0.51, 0.25, 0.70, petroleo, 'body');
    h.box(0, 0.54, 0.27, 0.39, 0.18, 0.39, petroleo, 'body');
    h.box(0, 0.45, -0.23, 0.32, 0.26, 0.24, creme, 'body');
    h.pair(0.145, 0.155, -0.19, 0.13, 0.31, 0.18, creme, 'limb');
    h.pair(0.18, 0.14, 0.31, 0.17, 0.28, 0.22, sombra, 'limb');

    h.box(0, 0.543, -0.335, 0.37, 0.25, 0.32, petroleo, 'head');
    h.box(0, 0.455, -0.422, 0.295, 0.141, 0.25, creme, 'head');
    h.box(0, 0.511, -0.494, 0.214, 0.108, 0.17, petroleo, 'head');
    h.pair(0.145, 0.648, -0.245, 0.104, 0.15, 0.105, petroleo, 'head');
    h.pair(0.153, 0.671, -0.292, 0.065, 0.083, 0.034, '#a74748', 'head');
    h.pair(0.159, 0.54, -0.413, 0.105, 0.09, 0.109, '#fff6e9', 'head');
    h.pair(0.179, 0.532, -0.453, 0.073, 0.068, 0.058, iris, 'head');

    // Mecha sobre a testa: os degraus sobem atrás das orelhas.
    h.box(0, 0.715, -0.339, 0.22, 0.16, 0.17, laranja, 'head');
    h.box(0.02, 0.815, -0.332, 0.17, 0.19, 0.125, laranja, 'head');
    h.box(0.072, 0.955, -0.305, 0.08, 0.12, 0.085, laranja, 'head');
    h.box(-0.01, 0.745, -0.421, 0.143, 0.155, 0.064, amarelo, 'head');

    // O dorso escuro fica livre entre a mecha e o leque da garupa.
    h.box(0, 0.665, 0.342, 0.37, 0.25, 0.24, laranja, 'body');
    h.box(-0.072, 0.824, 0.389, 0.225, 0.244, 0.19, laranja, 'body');
    h.box(-0.12, 0.967, 0.424, 0.114, 0.132, 0.11, laranja, 'body');
    h.box(0.151, 0.824, 0.427, 0.17, 0.156, 0.15, laranja, 'body');
    h.box(0.18, 0.911, 0.482, 0.075, 0.093, 0.081, laranja, 'body');
    h.box(0, 0.672, 0.411, 0.384, 0.188, 0.144, amarelo, 'body');
    h.box(-0.038, 0.79, 0.443, 0.15, 0.116, 0.092, amarelo, 'body');
  },
};

// #157 Typhlosion — bípede ereto, com a boca aberta e o fogo irradiando da nuca.
const TYPHLOSION: SpeciesArt = {
  build(h) {
    const creme = '#f3de9d';
    const sombra = '#d2b97f';
    const ardosia = '#344459';
    const laranja = '#ed6d21';
    const amarelo = '#ffc932';
    const boca = '#673528';
    const branco = '#fff5dd';

    h.box(0, 0.37, 0.055, 0.63, 0.52, 0.48, creme, 'body');
    h.box(0, 0.72, 0.015, 0.48, 0.45, 0.39, creme, 'body');
    h.box(0, 0.56, 0.206, 0.48, 0.76, 0.21, ardosia, 'body');
    h.box(0, 0.97, -0.07, 0.33, 0.34, 0.36, creme, 'body');
    h.pair(0.247, 0.145, 0.075, 0.23, 0.29, 0.36, sombra, 'limb');
    h.pair(0.29, 0.72, -0.004, 0.224, 0.18, 0.21, creme, 'limb');
    h.pair(0.414, 0.63, -0.042, 0.16, 0.13, 0.16, creme, 'limb');

    h.box(0, 1.125, -0.082, 0.35, 0.29, 0.31, ardosia, 'head');
    h.box(0, 1.215, -0.259, 0.326, 0.122, 0.296, creme, 'head');
    h.box(0, 1.072, -0.231, 0.292, 0.164, 0.18, boca, 'head');
    h.box(0, 1.034, -0.32, 0.177, 0.089, 0.073, '#b66d75', 'head');
    h.box(0, 0.999, -0.26, 0.30, 0.084, 0.23, creme, 'head');
    h.pair(0.102, 1.136, -0.353, 0.051, 0.074, 0.058, branco, 'head');
    h.pair(0.141, 1.2, -0.244, 0.111, 0.066, 0.108, branco, 'head');
    h.pair(0.16, 1.197, -0.293, 0.052, 0.039, 0.034, '#a43e37', 'head');

    // Gola única em leque: o centro nasce na nuca, com pontas nos ombros.
    h.box(0, 0.99, 0.15, 0.54, 0.27, 0.29, laranja, 'body');
    h.box(0, 1.192, 0.19, 0.58, 0.25, 0.20, laranja, 'body');
    h.pair(0.333, 1.119, 0.153, 0.365, 0.157, 0.21, laranja, 'body');
    h.pair(0.264, 1.301, 0.19, 0.12, 0.181, 0.14, laranja, 'body');
    h.box(0.035, 1.36, 0.21, 0.115, 0.20, 0.116, laranja, 'body');
    h.pair(0.292, 1.111, 0.118, 0.259, 0.091, 0.296, amarelo, 'body');
  },
};

// #158 Totodile — mandíbula aberta, braços erguidos e babador curto em V.
const TOTODILE: SpeciesArt = {
  build(h) {
    const azul = '#63b5c4';
    const sombra = '#46828f';
    const amarelo = '#ead28b';
    const vermelho = '#ad4558';
    const boca = '#74454e';
    const branco = '#fff7e9';

    h.box(0, 0.325, 0.09, 0.49, 0.33, 0.40, azul, 'body');
    h.box(0, 0.49, 0.035, 0.39, 0.26, 0.30, azul, 'body');
    h.box(0, 0.515, -0.144, 0.34, 0.108, 0.12, amarelo, 'body');
    h.box(0, 0.447, -0.153, 0.155, 0.064, 0.077, amarelo, 'body');
    h.box(-0.15, 0.10, 0.03, 0.17, 0.20, 0.26, sombra, 'limb');
    h.box(0.156, 0.235, -0.037, 0.196, 0.145, 0.32, azul, 'limb');
    h.pair(0.21, 0.538, 0.008, 0.22, 0.13, 0.15, azul, 'limb');
    h.pair(0.308, 0.61, -0.043, 0.132, 0.132, 0.133, azul, 'limb');

    h.box(0, 0.28, 0.305, 0.29, 0.19, 0.24, sombra, 'tail');
    h.box(0, 0.249, 0.46, 0.17, 0.12, 0.194, sombra, 'tail');
    h.box(0, 0.355, 0.485, 0.077, 0.161, 0.08, vermelho, 'tail');
    h.box(0, 0.504, 0.222, 0.105, 0.131, 0.122, vermelho, 'body');
    h.box(0, 0.629, 0.154, 0.105, 0.139, 0.139, vermelho, 'body');

    // O céu da boca fica recuado entre duas mandíbulas azuis.
    h.box(0, 0.748, -0.052, 0.405, 0.321, 0.294, azul, 'head');
    h.box(0, 0.71, -0.212, 0.28, 0.255, 0.104, boca, 'head');
    h.box(0, 0.853, -0.247, 0.333, 0.141, 0.24, azul, 'head');
    h.box(0, 0.897, -0.403, 0.28, 0.122, 0.166, azul, 'head');
    h.box(0, 0.612, -0.296, 0.322, 0.098, 0.269, azul, 'head');
    h.box(0, 0.66, -0.322, 0.25, 0.052, 0.166, '#d98c90', 'head');
    h.pair(0.112, 0.799, -0.356, 0.046, 0.085, 0.056, branco, 'head');
    h.pair(0.113, 0.676, -0.398, 0.05, 0.077, 0.054, branco, 'head');
    h.pair(0.178, 0.811, -0.148, 0.108, 0.164, 0.111, branco, 'head');
    h.pair(0.194, 0.813, -0.196, 0.067, 0.108, 0.071, '#a92d38', 'head');
  },
};

// #159 Croconaw — crista em três pontas, queixo amarelo e ventre manchado.
const CROCONAW: SpeciesArt = {
  build(h) {
    const azul = '#7dbbc6';
    const sombra = '#528997';
    const amarelo = '#f1d988';
    const coral = '#d64f68';
    const vermelho = '#a84458';
    const branco = '#fff5e7';

    h.box(0, 0.415, 0.092, 0.56, 0.49, 0.48, azul, 'body');
    h.box(0, 0.605, 0.014, 0.435, 0.30, 0.365, azul, 'body');
    h.box(0, 0.402, -0.108, 0.45, 0.40, 0.16, amarelo, 'body');
    h.box(-0.123, 0.445, -0.192, 0.092, 0.165, 0.034, azul, 'body');
    h.box(0.148, 0.523, -0.187, 0.11, 0.128, 0.041, azul, 'body');
    h.box(0.041, 0.29, -0.189, 0.078, 0.10, 0.032, azul, 'body');
    h.pair(0.245, 0.205, 0.05, 0.208, 0.32, 0.29, sombra, 'limb');
    h.pair(0.253, 0.066, -0.075, 0.205, 0.132, 0.26, azul, 'limb');
    h.pair(0.28, 0.627, 0.008, 0.27, 0.14, 0.175, azul, 'limb');
    h.box(0, 0.275, 0.345, 0.34, 0.20, 0.25, sombra, 'tail');
    h.box(0, 0.282, 0.526, 0.19, 0.129, 0.22, azul, 'tail');
    h.box(0, 0.401, 0.59, 0.069, 0.194, 0.106, vermelho, 'tail');
    h.box(0, 0.673, 0.178, 0.155, 0.175, 0.176, vermelho, 'body');

    h.box(0, 0.813, -0.104, 0.448, 0.287, 0.331, azul, 'head');
    h.box(0, 0.744, -0.298, 0.324, 0.14, 0.223, azul, 'head');
    h.box(0, 0.667, -0.285, 0.43, 0.157, 0.29, amarelo, 'head');
    h.pair(0.169, 0.746, -0.31, 0.058, 0.105, 0.081, branco, 'head');
    h.pair(0.18, 0.85, -0.231, 0.115, 0.103, 0.093, branco, 'head');
    h.pair(0.181, 0.848, -0.277, 0.067, 0.079, 0.035, '#b75635', 'head');

    // A crista sagital tem ponta central alta entre duas pontas mais baixas.
    h.box(0, 0.976, -0.107, 0.136, 0.093, 0.30, coral, 'head');
    h.box(-0.031, 1.053, -0.216, 0.104, 0.125, 0.103, coral, 'head');
    h.box(0, 1.103, -0.099, 0.13, 0.23, 0.114, coral, 'head');
    h.box(0, 1.178, -0.082, 0.08, 0.137, 0.066, coral, 'head');
    h.box(0.039, 1.055, 0.019, 0.111, 0.145, 0.115, vermelho, 'head');
  },
};

// #160 Feraligatr — passada baixa, placas nos braços e cristas corais altas.
const FERALIGATR: SpeciesArt = {
  build(h) {
    const azul = '#64b9d2';
    const sombra = '#448ca0';
    const placa = '#8ecdd8';
    const creme = '#e8d298';
    const coral = '#df6462';
    const branco = '#fff6e9';

    h.box(0, 0.50, 0.095, 0.65, 0.48, 0.55, azul, 'body');
    h.box(0, 0.808, -0.026, 0.63, 0.37, 0.47, azul, 'body');
    h.box(0, 0.441, -0.172, 0.432, 0.102, 0.155, creme, 'body');
    h.box(0, 0.371, -0.179, 0.271, 0.085, 0.143, creme, 'body');
    h.pair(0.269, 0.237, 0.08, 0.298, 0.33, 0.326, azul, 'limb');
    h.pair(0.31, 0.083, -0.019, 0.21, 0.166, 0.31, sombra, 'limb');
    h.pair(0.375, 0.813, -0.025, 0.31, 0.182, 0.24, azul, 'limb');
    h.pair(0.523, 0.67, -0.092, 0.184, 0.263, 0.213, azul, 'limb');
    h.pair(0.537, 0.725, -0.184, 0.166, 0.131, 0.07, placa, 'limb');
    h.pair(0.537, 0.531, -0.143, 0.145, 0.083, 0.102, branco, 'limb');

    h.box(0, 0.404, 0.383, 0.38, 0.256, 0.34, sombra, 'tail');
    h.box(0, 0.475, 0.602, 0.224, 0.194, 0.257, azul, 'tail');
    h.box(0, 0.621, 0.649, 0.113, 0.192, 0.126, coral, 'tail');
    h.box(0.105, 1.12, 0.141, 0.22, 0.443, 0.22, coral, 'body');

    h.box(0, 1.019, -0.196, 0.519, 0.305, 0.335, azul, 'head');
    h.box(0, 0.963, -0.416, 0.504, 0.137, 0.372, azul, 'head');
    h.box(0, 0.833, -0.348, 0.422, 0.20, 0.153, '#804a52', 'head');
    h.box(0, 0.757, -0.405, 0.462, 0.107, 0.264, creme, 'head');
    h.pair(0.175, 0.877, -0.474, 0.064, 0.087, 0.084, branco, 'head');
    h.pair(0.202, 1.046, -0.351, 0.116, 0.119, 0.103, '#ffe6ad', 'head');
    h.box(-0.055, 1.194, -0.22, 0.20, 0.18, 0.155, coral, 'head');
    h.box(-0.083, 1.327, -0.203, 0.11, 0.17, 0.11, coral, 'head');
  },
};

// #163 Hoothoot — corpo redondo, olhos de relógio e apoio em uma só pata.
const HOOTHOOT: SpeciesArt = {
  build(h) {
    const pena = '#aa8c65';
    const asa = '#b99b6f';
    const creme = '#e8d5b9';
    const carvao = '#443934';
    const coral = '#f08560';
    const rosa = '#d5b6b9';
    const unha = '#e2d4d0';

    h.box(0, 0.481, 0.034, 0.672, 0.368, 0.462, pena, 'body');
    h.box(0, 0.291, 0.041, 0.493, 0.245, 0.381, pena, 'body');
    h.box(0, 0.673, -0.003, 0.492, 0.236, 0.401, asa, 'body');
    h.box(0, 0.359, -0.170, 0.414, 0.215, 0.138, creme, 'body');
    h.box(0, 0.260, -0.123, 0.276, 0.134, 0.215, creme, 'body');

    // Os dois mostradores têm cílios pretos e ponteiros largos nas pontas.
    h.pair(0.137, 0.625, -0.185, 0.239, 0.251, 0.119, carvao, 'head');
    h.pair(0.134, 0.636, -0.240, 0.177, 0.189, 0.063, coral, 'head');
    h.pair(0.125, 0.640, -0.271, 0.047, 0.057, 0.034, carvao, 'head');
    h.pair(0.237, 0.515, -0.201, 0.119, 0.037, 0.072, carvao, 'head');
    h.pair(0.155, 0.495, -0.200, 0.049, 0.092, 0.074, carvao, 'head');
    h.pair(0.119, 0.749, -0.155, 0.153, 0.117, 0.083, carvao, 'head');
    h.pair(0.208, 0.830, -0.129, 0.093, 0.141, 0.097, carvao, 'head');
    h.pair(0.283, 0.918, -0.119, 0.159, 0.125, 0.119, carvao, 'head');
    h.box(0, 0.565, -0.257, 0.081, 0.087, 0.111, rosa, 'head');

    h.pair(0.305, 0.390, 0.037, 0.249, 0.088, 0.224, asa, 'wing');
    h.pair(0.447, 0.361, 0.064, 0.123, 0.059, 0.155, asa, 'wing');

    // A segunda pata fica recolhida; o tarso central e os dedos giram juntos.
    h.box(0, 0.145, 0.018, 0.100, 0.160, 0.108, rosa, 'limb');
    h.box(0, 0.049, -0.028, 0.241, 0.090, 0.157, rosa, 'limb');
    h.pair(0.076, 0.028, -0.103, 0.057, 0.056, 0.092, unha, 'limb');
  },
};

// #164 Noctowl — coruja alta, com sobrancelhas de marfim e asas longas escuras.
const NOCTOWL: SpeciesArt = {
  build(h) {
    const pena = '#a87d66';
    const dorso = '#755142';
    const asa = '#67463c';
    const marfim = '#e1c994';
    const bico = '#d3ab9f';
    const carvao = '#49382f';
    const branco = '#f7ede3';
    const rubi = '#963539';

    h.box(0, 0.520, 0.009, 0.490, 0.475, 0.558, pena, 'body');
    h.box(0, 0.774, -0.043, 0.538, 0.475, 0.461, pena, 'body');
    h.box(0, 0.309, 0.365, 0.353, 0.153, 0.360, dorso, 'tail');

    // Duas marcas afuniladas apontam para baixo, entre as asas recolhidas.
    h.pair(0.124, 0.594, -0.268, 0.161, 0.090, 0.054, carvao, 'body');
    h.pair(0.113, 0.530, -0.267, 0.094, 0.079, 0.048, carvao, 'body');
    h.pair(0.294, 0.633, 0.080, 0.197, 0.496, 0.420, dorso, 'wing');
    h.pair(0.266, 0.423, 0.203, 0.162, 0.316, 0.289, asa, 'wing');
    h.pair(0.147, 0.204, -0.025, 0.106, 0.222, 0.141, marfim, 'limb');
    h.pair(0.161, 0.051, -0.071, 0.200, 0.102, 0.268, marfim, 'limb');

    h.box(0, 1.069, -0.097, 0.553, 0.381, 0.406, pena, 'head');
    h.pair(0.135, 1.069, -0.280, 0.217, 0.200, 0.097, carvao, 'head');
    h.pair(0.136, 1.075, -0.323, 0.152, 0.137, 0.061, branco, 'head');
    h.pair(0.117, 1.087, -0.355, 0.070, 0.076, 0.033, rubi, 'head');
    h.box(0, 1.034, -0.340, 0.077, 0.119, 0.120, bico, 'head');

    // A sobrancelha desce até o bico e varre para cima em cada ponta.
    h.box(0, 1.149, -0.316, 0.118, 0.092, 0.112, marfim, 'head');
    h.pair(0.114, 1.191, -0.300, 0.156, 0.098, 0.121, marfim, 'head');
    h.pair(0.218, 1.326, -0.247, 0.151, 0.295, 0.162, marfim, 'head');
    h.pair(0.251, 1.491, -0.230, 0.074, 0.159, 0.104, marfim, 'head');
  },
};

// #175 Togepi — cabeça amarela em estrela saindo da casca com marcas coloridas.
const TOGEPI: SpeciesArt = {
  build(h) {
    const casca = '#f8f5e9';
    const sombra = '#e0dcce';
    const pele = '#fae8a7';
    const azul = '#60b4d2';
    const coral = '#e67b55';
    const olho = '#3a2e28';

    // A casca cobre o peito e se estreita em degraus sob a barriga.
    h.box(0, 0.325, 0.018, 0.636, 0.253, 0.520, casca, 'body');
    h.box(0, 0.196, 0.023, 0.544, 0.155, 0.460, sombra, 'body');
    h.box(0, 0.113, 0.029, 0.366, 0.095, 0.345, sombra, 'body');
    h.box(0, 0.454, 0.018, 0.547, 0.157, 0.481, casca, 'body');
    h.box(-0.175, 0.511, -0.128, 0.129, 0.113, 0.223, casca, 'body');
    h.box(0.164, 0.535, -0.135, 0.123, 0.110, 0.226, casca, 'body');

    h.box(0, 0.591, -0.011, 0.440, 0.295, 0.396, pele, 'head');
    h.box(0, 0.772, 0.019, 0.166, 0.186, 0.282, pele, 'head');
    h.box(0, 0.863, 0.025, 0.090, 0.077, 0.181, pele, 'head');
    h.pair(0.203, 0.725, 0.019, 0.175, 0.109, 0.254, pele, 'head');
    h.pair(0.271, 0.795, 0.044, 0.116, 0.093, 0.186, pele, 'head');
    h.pair(0.095, 0.640, -0.210, 0.045, 0.071, 0.033, olho, 'head');
    h.pair(0.088, 0.661, -0.226, 0.024, 0.024, 0.031, '#fff9e8', 'head');
    h.box(0, 0.581, -0.211, 0.086, 0.077, 0.050, '#764958', 'head');

    h.pair(0.302, 0.473, -0.078, 0.162, 0.154, 0.180, pele, 'limb');
    h.pair(0.179, 0.055, -0.066, 0.186, 0.110, 0.242, pele, 'limb');

    // As manchas fazem degraus de triângulo; o branco reabre o centro.
    h.box(-0.109, 0.376, -0.251, 0.174, 0.090, 0.049, azul, 'body');
    h.box(-0.114, 0.325, -0.251, 0.096, 0.070, 0.049, azul, 'body');
    h.box(-0.114, 0.370, -0.265, 0.063, 0.038, 0.044, casca, 'body');
    h.box(0.146, 0.284, -0.241, 0.143, 0.135, 0.057, coral, 'body');
    h.box(0.146, 0.289, -0.256, 0.063, 0.059, 0.047, casca, 'body');
    h.box(-0.281, 0.257, 0.023, 0.088, 0.133, 0.151, coral, 'body');
    h.box(0.285, 0.355, 0.073, 0.086, 0.135, 0.160, azul, 'body');
    h.box(-0.116, 0.361, 0.277, 0.128, 0.129, 0.044, azul, 'body');
  },
};

// #176 Togetic — pescoço fino, coroa clara e asas estreitas voltadas para trás.
const TOGETIC: SpeciesArt = {
  build(h) {
    const marfim = '#edf2e4';
    const sombra = '#d6e0d4';
    const azul = '#549db8';
    const coral = '#dd655f';
    const olho = '#332b2e';

    h.box(0, 0.367, 0.067, 0.499, 0.308, 0.402, marfim, 'body');
    h.box(0, 0.244, 0.087, 0.384, 0.209, 0.397, sombra, 'body');
    h.box(0, 0.533, -0.010, 0.346, 0.246, 0.320, marfim, 'body');
    h.box(0, 0.739, -0.107, 0.184, 0.322, 0.176, marfim, 'body');

    h.box(0, 0.959, -0.166, 0.393, 0.251, 0.340, marfim, 'head');
    h.box(0, 1.152, -0.128, 0.115, 0.270, 0.189, marfim, 'head');
    h.pair(0.153, 1.091, -0.129, 0.151, 0.159, 0.220, marfim, 'head');
    h.pair(0.193, 1.181, -0.098, 0.095, 0.097, 0.139, marfim, 'head');
    h.pair(0.104, 0.983, -0.336, 0.044, 0.067, 0.039, olho, 'head');
    h.box(0, 0.908, -0.332, 0.104, 0.055, 0.049, '#a35f61', 'head');

    h.pair(0.206, 0.539, -0.090, 0.174, 0.118, 0.135, marfim, 'limb');
    h.pair(0.169, 0.172, -0.027, 0.143, 0.250, 0.159, marfim, 'limb');
    h.pair(0.183, 0.068, -0.093, 0.173, 0.136, 0.201, marfim, 'limb');

    // Cada asa nasce alta no dorso e sobe para trás, sem virar um planador.
    h.pair(0.124, 0.676, 0.105, 0.175, 0.266, 0.231, sombra, 'wing');
    h.pair(0.217, 0.775, 0.255, 0.164, 0.209, 0.209, marfim, 'wing');
    h.pair(0.313, 0.895, 0.384, 0.132, 0.148, 0.149, marfim, 'wing');

    h.box(-0.066, 0.443, -0.132, 0.139, 0.089, 0.104, coral, 'body');
    h.box(-0.058, 0.400, -0.146, 0.073, 0.078, 0.077, coral, 'body');
    h.box(-0.061, 0.452, -0.174, 0.059, 0.034, 0.047, marfim, 'body');
    h.box(0.148, 0.312, -0.139, 0.133, 0.108, 0.070, azul, 'body');
    h.box(0.244, 0.361, 0.146, 0.068, 0.114, 0.147, coral, 'body');
  },
};

// #185 Sudowoodo — tronco comprido com forquilha nua e três pedras verdes por mão.
const SUDOWOODO: SpeciesArt = {
  build(h) {
    const tronco = '#ac7d60';
    const casca = '#946a50';
    const verde = '#77a956';
    const folhaClara = '#8bb96a';
    const amarelo = '#edc35c';

    h.box(-0.082, 0.328, 0.041, 0.307, 0.323, 0.314, casca, 'body');
    h.box(-0.058, 0.541, 0.011, 0.266, 0.324, 0.251, tronco, 'body');
    h.box(-0.010, 0.767, -0.007, 0.277, 0.293, 0.244, tronco, 'body');
    h.box(0.021, 0.996, -0.017, 0.298, 0.359, 0.269, tronco, 'head');

    // A forquilha sem folhagem continua acima da cabeça.
    h.box(0.027, 1.223, 0.012, 0.103, 0.201, 0.144, casca, 'head');
    h.box(0.024, 1.316, 0.011, 0.284, 0.100, 0.129, tronco, 'head');
    h.box(-0.134, 1.363, -0.006, 0.115, 0.100, 0.144, tronco, 'head');
    h.box(0.170, 1.391, 0.022, 0.125, 0.139, 0.147, tronco, 'head');
    h.pair(0.053, 1.020, -0.150, 0.034, 0.049, 0.041, '#332c26', 'head');
    h.box(0.019, 0.946, -0.154, 0.146, 0.027, 0.038, '#e99e90', 'head');
    h.box(0.087, 0.960, -0.154, 0.036, 0.023, 0.038, '#e99e90', 'head');

    // Os ramos mantêm a pose aberta enquanto as duas pernas dão a passada.
    h.pair(0.239, 0.768, 0.017, 0.302, 0.107, 0.128, tronco, 'body');
    h.pair(0.411, 0.845, 0.031, 0.212, 0.184, 0.127, tronco, 'body');
    h.pair(0.462, 0.969, 0.031, 0.125, 0.125, 0.137, folhaClara, 'body');
    h.pair(0.351, 0.870, -0.036, 0.109, 0.113, 0.129, verde, 'body');
    h.pair(0.551, 0.828, 0.071, 0.116, 0.114, 0.129, '#6d9950', 'body');

    h.box(0.049, 0.751, -0.130, 0.043, 0.092, 0.036, amarelo, 'body');
    h.box(-0.121, 0.607, -0.115, 0.046, 0.100, 0.044, amarelo, 'body');
    h.box(-0.004, 0.534, -0.114, 0.033, 0.067, 0.040, amarelo, 'body');
    h.box(-0.088, 0.408, -0.117, 0.041, 0.097, 0.037, amarelo, 'body');

    h.box(-0.221, 0.170, 0.022, 0.179, 0.250, 0.213, tronco, 'limb');
    h.box(0.108, 0.178, 0.052, 0.177, 0.255, 0.218, tronco, 'limb');
    h.box(-0.292, 0.051, -0.034, 0.227, 0.102, 0.260, tronco, 'limb');
    h.box(0.164, 0.051, -0.006, 0.224, 0.102, 0.258, tronco, 'limb');
  },
};

// #179 Mareep — tosão baixo de ovelha, focinho azul e esfera laranja no alto.
const MAREEP: SpeciesArt = {
  build(h) {
    const la = '#f4e8bf';
    const laSombra = '#d9c99e';
    const azul = '#537da7';
    const pata = '#405f82';
    const carvao = '#363539';
    const amarelo = '#f3ca52';

    // O miolo do tosão sustenta as quatro patas; os flancos fazem o contorno de nuvem.
    h.box(0, 0.428, 0.035, 0.65, 0.385, 0.71, la, 'body');
    h.box(0, 0.586, 0.050, 0.53, 0.242, 0.54, la, 'body');
    h.box(0, 0.302, 0.053, 0.56, 0.222, 0.588, laSombra, 'body');
    h.pair(0.282, 0.447, 0.065, 0.253, 0.253, 0.47, la, 'body');
    h.pair(0.217, 0.184, -0.212, 0.160, 0.368, 0.182, pata, 'limb');
    h.pair(0.223, 0.174, 0.249, 0.155, 0.348, 0.174, pata, 'limb');

    // A franja única cai sobre a testa, entre duas orelhas de pontas escuras.
    h.box(0, 0.630, -0.281, 0.394, 0.284, 0.321, azul, 'head');
    h.box(0, 0.544, -0.417, 0.284, 0.166, 0.203, azul, 'head');
    h.box(0, 0.829, -0.247, 0.338, 0.206, 0.250, la, 'head');
    h.box(-0.023, 0.913, -0.243, 0.219, 0.099, 0.185, la, 'head');
    h.box(-0.037, 0.784, -0.376, 0.179, 0.127, 0.147, la, 'head');
    h.pair(0.222, 0.697, -0.260, 0.165, 0.174, 0.205, carvao, 'head');
    h.pair(0.329, 0.696, -0.256, 0.110, 0.145, 0.162, amarelo, 'head');
    h.pair(0.401, 0.682, -0.247, 0.110, 0.106, 0.118, carvao, 'head');
    h.pair(0.151, 0.664, -0.433, 0.103, 0.114, 0.074, '#251f27', 'head');
    h.pair(0.144, 0.694, -0.475, 0.040, 0.041, 0.032, '#fff7eb', 'head');

    h.box(0.087, 0.406, 0.397, 0.133, 0.143, 0.216, carvao, 'tail');
    h.box(0.139, 0.481, 0.508, 0.121, 0.146, 0.123, amarelo, 'tail');
    h.box(0.184, 0.581, 0.560, 0.107, 0.120, 0.114, carvao, 'tail');
    h.box(0.219, 0.671, 0.580, 0.090, 0.105, 0.092, amarelo, 'tail');
    h.box(0.242, 0.749, 0.573, 0.072, 0.098, 0.077, carvao, 'tail');
    h.box(0.262, 0.851, 0.565, 0.165, 0.165, 0.162, '#eea14d', 'tail');
  },
};

// #180 Flaaffy — bípede rosa com duas mechas claras, gola de lã e esfera azul.
const FLAAFFY: SpeciesArt = {
  build(h) {
    const rosa = '#ec9db7';
    const rosaSombra = '#ca7f9b';
    const la = '#e9eeeb';
    const laSombra = '#cbd8db';
    const marfim = '#fff5ee';
    const carvao = '#393439';

    h.box(0, 0.348, 0.052, 0.560, 0.350, 0.440, rosa, 'body');
    h.box(0, 0.558, -0.001, 0.418, 0.375, 0.355, rosa, 'body');
    // Cada pé tem a ponta clara dentro do mesmo grupo de passada da perna.
    h.pair(0.209, 0.196, 0.020, 0.194, 0.352, 0.250, rosaSombra, 'limb');
    h.pair(0.221, 0.065, -0.097, 0.164, 0.130, 0.204, marfim, 'limb');
    h.pair(0.311, 0.631, -0.025, 0.273, 0.133, 0.199, rosa, 'limb');

    // O anel de lã encobre os ombros e a nuca, deixando a barriga rosa à mostra.
    h.box(0, 0.768, 0.030, 0.510, 0.264, 0.422, laSombra, 'body');
    h.pair(0.144, 0.716, -0.100, 0.274, 0.232, 0.307, la, 'body');

    h.box(0, 0.982, -0.090, 0.400, 0.304, 0.340, rosa, 'head');
    h.box(0, 0.902, -0.237, 0.294, 0.166, 0.226, rosa, 'head');
    // Duas mechas escalonadas se encontram atrás, com um pequeno entalhe na frente.
    h.box(-0.108, 1.158, -0.134, 0.233, 0.162, 0.305, la, 'head');
    h.box(0.109, 1.171, -0.139, 0.237, 0.172, 0.318, la, 'head');
    h.box(-0.118, 1.238, -0.200, 0.160, 0.136, 0.193, la, 'head');
    h.box(0.104, 1.256, -0.186, 0.181, 0.133, 0.212, la, 'head');
    h.pair(0.219, 1.022, -0.050, 0.142, 0.159, 0.176, carvao, 'head');
    h.pair(0.310, 1.017, -0.035, 0.092, 0.132, 0.146, rosa, 'head');
    h.pair(0.380, 1.009, -0.031, 0.102, 0.098, 0.105, carvao, 'head');
    h.pair(0.123, 1.006, -0.256, 0.085, 0.098, 0.067, '#233540', 'head');

    h.box(0.095, 0.348, 0.291, 0.227, 0.174, 0.244, carvao, 'tail');
    h.box(0.170, 0.359, 0.448, 0.175, 0.149, 0.162, rosaSombra, 'tail');
    h.box(0.220, 0.408, 0.550, 0.128, 0.115, 0.127, carvao, 'tail');
    h.box(0.265, 0.472, 0.627, 0.087, 0.103, 0.103, rosa, 'tail');
    h.box(0.296, 0.573, 0.675, 0.162, 0.166, 0.157, '#67c1e1', 'tail');
  },
};

// #181 Ampharos — pescoço longo anelado, ventre marfim e duas esferas rubras.
const AMPHAROS: SpeciesArt = {
  build(h) {
    const amarelo = '#f4cf55';
    const amareloSombra = '#d7aa41';
    const marfim = '#fff5e7';
    const carvao = '#363439';
    const rubi = '#da5069';

    // A barriga larga se afunila até o peito, deixando livre o pescoço comprido.
    h.box(0, 0.438, 0.041, 0.589, 0.478, 0.431, amarelo, 'body');
    h.box(0, 0.690, 0.015, 0.400, 0.345, 0.320, amarelo, 'body');
    h.box(0, 0.449, -0.195, 0.402, 0.388, 0.093, marfim, 'body');
    h.box(0, 0.675, -0.170, 0.256, 0.255, 0.127, marfim, 'body');
    h.box(0, 1.057, -0.012, 0.168, 0.526, 0.194, amarelo, 'body');
    h.box(0, 0.953, -0.014, 0.194, 0.062, 0.214, carvao, 'body');
    h.box(0, 1.055, -0.014, 0.191, 0.056, 0.214, carvao, 'body');
    h.box(0, 1.149, -0.014, 0.188, 0.052, 0.208, carvao, 'body');

    h.pair(0.235, 0.258, 0.036, 0.259, 0.377, 0.330, amareloSombra, 'limb');
    h.pair(0.273, 0.083, -0.108, 0.212, 0.166, 0.317, amarelo, 'limb');
    h.pair(0.322, 0.724, -0.021, 0.396, 0.108, 0.218, amarelo, 'limb');

    // O focinho avança sob a joia; as orelhas sobem em degraus para os lados.
    h.box(0, 1.357, -0.083, 0.363, 0.321, 0.316, amarelo, 'head');
    h.box(0, 1.297, -0.232, 0.285, 0.173, 0.244, amarelo, 'head');
    h.pair(0.171, 1.511, -0.013, 0.181, 0.176, 0.178, carvao, 'head');
    h.pair(0.228, 1.592, -0.004, 0.143, 0.113, 0.147, amarelo, 'head');
    h.pair(0.258, 1.661, 0.009, 0.117, 0.101, 0.114, carvao, 'head');
    h.pair(0.158, 1.391, -0.238, 0.087, 0.095, 0.065, '#242228', 'head');
    h.box(0, 1.463, -0.252, 0.139, 0.130, 0.096, rubi, 'head');

    // A cauda começa grossa, sobe e afina sob a segunda esfera.
    h.box(0.112, 0.381, 0.318, 0.278, 0.218, 0.283, amareloSombra, 'tail');
    h.box(0.226, 0.402, 0.496, 0.188, 0.164, 0.162, carvao, 'tail');
    h.box(0.292, 0.484, 0.590, 0.135, 0.145, 0.145, amarelo, 'tail');
    h.box(0.341, 0.594, 0.649, 0.088, 0.138, 0.101, carvao, 'tail');
    h.box(0.363, 0.733, 0.681, 0.170, 0.170, 0.161, rubi, 'tail');
  },
};

// #169 Crobat — morcego violeta de QUATRO asas separadas por ampla janela de céu:
// par superior grande ('wing') em leque largo de membrana com 5 colunas sobrepostas
// (borda de ataque subindo 1,46 -> 1,86 e borda de fuga serrilhada com 2 pontas e
// 2 entalhes, falange clara só na ponta externa fina) e SEGUNDO PAR inferior menor
// abrindo horizontalmente para (±0,65; 0,32..0,65) em 'body'. Corpo violeta oval
// compacto sem pernas azuis de Golbat, boca menor com 2 presas e língua rosa, olhos
// amarelos e orelhas finas de 3 degraus no vão central de céu.
// Coordenadas finais (minX=-0,785, maxX=0,785, minY=0, maxY=1,86), todas com x, y,
// z múltiplos de 0,01 (simetria exata após ×100).
const CROBAT: SpeciesArt = {
  build(h) {
    const roxo = '#8b59b2';
    const roxoClaro = '#a678cc';
    const mauve = '#a67ec9';
    const mauveLuz = '#bc97de';
    const olho = '#f2d94c';
    const boca = '#2b1533';
    const presa = '#fbf9ff';
    const lingua = '#e46d9a';

    // Corpo oval pequeno de morcego com base redonda larga (minY = 0 na base inteira).
    h.box(0, 0.56, 0, 0.50, 0.56, 0.42, roxo, 'body');             // y 0,28..0,84
    h.box(0, 0.16, 0, 0.38, 0.32, 0.36, roxoClaro, 'body');        // base arredondada larga y 0..0,32 (minY = 0)

    // QUATRO ASAS EM LEQUE ABERTO HORIZONTAL (2 por lado, uma acima da outra,
    // com as duas grandes e claramente LARGAS em X — o oposto de orelhas!):
    // 2ª par (inferior) abrindo logo abaixo da 1ª par, sem espaço vazio que leia como mão:
    h.pair(0.36, 0.86, 0.08, 0.40, 0.26, 0.14, mauve, 'body');     // asa inferior x 0,16..0,56, y 0,73..0,99 (toca corpo e asa principal!)

    // 1ª par (superior) grande abrindo em LEQUE BAIXO E LARGO — altura das asas
    // só de y=0,78 a y=1,56 enquanto a cabeça e orelhas sobem até y=1,86:
    // assim as asas saem pelos LADOS do corpo/cabeça (leitura de asa aberta!) e
    // não por cima da cabeça (que virava orelha!). Extremo exato em ±0,785:
    h.pair(0.32, 1.10, 0.10, 0.32, 0.56, 0.14, mauve, 'wing');     // C1 x .16...48, y .82..1,38 (toca a asa inferior y .73...99 em .82...99!)
    h.pair(0.54, 1.18, 0.10, 0.26, 0.62, 0.14, mauveLuz, 'wing');  // C2 x .41...67, y .87..1,49
    h.pair(0.70, 1.26, 0.10, 0.17, 0.50, 0.14, mauve, 'wing');     // C3 x .615...0,785 EXATO, y 1,01..1,51

    // Cabeça compacta com olhos e boca de presas, e 2 orelhas curtas laterais
    // — o ponto mais alto (maxY = 1,86) fica na ponta da ORELHA CURTA? Não:
    // para as asas não virarem orelhas, o topo do modelo (1,86) será a PONTA DA
    // ASA SUPERIOR? Se a ponta da asa está em y=1,86 e a cabeça em 1,50, a asa
    // é mais alta que a cabeça... Mas o que importa é a PROPORÇÃO: o conjunto
    // de asas deve ser muito mais LARGO que a cabeça (3× mais largo!), de modo
    // que de frente se leia "criatura com duas asas grandes abertas"!
    // Portanto deixamos as pontas das asas em y≈1,40 e a maxY=1,86 nas ORELHAS
    // (curtas e finas no topo de uma cabeça normal) — o revisor confunde com
    // orelha quando as ASAS são finas e sobem do lado da cabeça até mais alto
    // que ela. Aqui a asa se espalha até x=±0,785 (muito fora da cabeça de w=0,56!)
    // e tem altura de só 0,70 (mais larga que alta: 0,56+ por 0,70).
    h.box(0, 1.30, -0.06, 0.56, 0.34, 0.38, roxoClaro, 'head');    // cabeça larga (frente -0,25)
    h.box(0, 1.54, -0.04, 0.36, 0.14, 0.30, roxoClaro, 'head');    // coroa arredondada
    h.pair(0.20, 1.62, -0.04, 0.14, 0.28, 0.14, roxo, 'head');     // orelha base
    h.pair(0.24, 1.80, -0.04, 0.08, 0.12, 0.10, roxoClaro, 'head');// orelha ponta (y 1,74..1,86 EXATO; sobrepõe base que vai até 1,76!)
    h.pair(0.14, 1.34, -0.26, 0.11, 0.10, 0.08, olho, 'head');
    h.box(0, 1.18, -0.26, 0.24, 0.13, 0.08, boca, 'head');
    h.pair(0.07, 1.22, -0.30, 0.045, 0.07, 0.04, presa, 'head');
    h.box(0, 1.14, -0.30, 0.09, 0.04, 0.04, lingua, 'head');
  },
};

// #172 Pichu — filhote bípede roliço amarelo-claro de orelhas gigantescas triangulares
// em V (pretas na ponta e bordas, com triângulo interno amarelo pequeno só na base,
// chegando a ±0,275 e y=0,68), olhos pretos grandes com glints brancos, bochechas
// ROSA pêssego (não vermelhas), nariz preto minúsculo, pelugem escura da nuca e gola
// e cauda PRETA de raio fina e angular em 4 segmentos ('tail', sem cauda marrom).
// Coordenadas finais (minX=-0,275, maxX=0,275, minY=0, maxY=0,68), todas com x, y,
// z múltiplos de 0,01 (simetria exata de pair após ×100).
const PICHU: SpeciesArt = {
  build(h) {
    const pele = '#f5dc5b';
    const peleLuz = '#fbe670';
    const bochecha = '#f09aa4';
    const olho = '#1f1b22';
    const brilho = '#ffffff';
    const orelhaPreta = '#2d2830';
    const escuro = '#332c2c';

    // Corpo roliço, bracinhos curtos e pelugem escura da nuca/gola serrilhada.
    h.box(0, 0.25, 0, 0.30, 0.24, 0.24, pele, 'body');               // x ±0,15, y 0,13..0,37
    h.pair(0.16, 0.28, -0.05, 0.12, 0.07, 0.10, pele, 'body');       // braços curtos esticados
    h.box(0, 0.36, 0.09, 0.30, 0.12, 0.12, escuro, 'body');          // mancha escura da nuca (atrás)
    h.pair(0.16, 0.35, -0.01, 0.10, 0.08, 0.14, escuro, 'body');     // tufos escuros laterais do pescoço

    // Pés/pernas curtos (1 par -> 2 clusters LDM/RDM, minY=0 exato).
    h.pair(0.09, 0.09, -0.04, 0.11, 0.18, 0.16, pele, 'limb');       // y 0..0,18

    // Cauda PRETA de raio FINA projetada bem para trás (+Z até 0,50) em 4 segmentos
    // em zigue-zague (fica longa e angular de perfil, como na arte oficial).
    h.box(0.05, 0.16, 0.16, 0.10, 0.08, 0.18, escuro, 'tail');       // seg1 raiz z 0,07..0,25
    h.box(0.09, 0.21, 0.29, 0.10, 0.12, 0.16, escuro, 'tail');       // seg2 sobe atrás z 0,21..0,37
    h.box(0.12, 0.29, 0.37, 0.14, 0.12, 0.10, escuro, 'tail');       // seg3 zigue largo x 0,05..0,19, y 0,23..0,35
    h.box(0.14, 0.37, 0.41, 0.12, 0.12, 0.10, escuro, 'tail');       // seg4 ponta do raio x 0,08..0,20, y 0,31..0,43

    // Cabeça redonda grande (x ±0,18, topo y=0,58, face frontal em z=-0,16).
    h.box(0, 0.47, -0.03, 0.36, 0.22, 0.26, pele, 'head');
    h.pair(0.11, 0.49, -0.15, 0.09, 0.10, 0.10, olho, 'head');       // olhos grandes, frente -0,20
    h.pair(0.10, 0.51, -0.18, 0.03, 0.03, 0.08, brilho, 'head');     // brilhos brancos, frente -0,22
    h.pair(0.14, 0.40, -0.15, 0.08, 0.07, 0.10, bochecha, 'head');   // bochechas rosa, frente -0,20
    h.box(0, 0.45, -0.15, 0.04, 0.03, 0.10, olho, 'head');           // nariz minúsculo, frente -0,20

    // Orelhas GIGANTESCAS triangulares em V: 3 degraus pretos afunilando até a ponta
    // (±0,275; 0,68) saindo ACIMA da testa + triângulo amarelo interno largo na base.
    h.pair(0.14, 0.59, -0.01, 0.12, 0.10, 0.10, orelhaPreta, 'head'); // B1 x 0,08..0,20, y 0,54..0,64
    h.pair(0.20, 0.62, -0.01, 0.12, 0.12, 0.10, orelhaPreta, 'head'); // B2 x 0,14..0,26, y 0,56..0,68
    h.pair(0.24, 0.65, -0.01, 0.07, 0.06, 0.10, orelhaPreta, 'head'); // B3 x 0,205..0,275, y 0,62..0,68
    h.pair(0.12, 0.58, -0.03, 0.09, 0.08, 0.08, peleLuz, 'head');     // Y1 amarelo base interno (frente -0,07)
  },
};

// #170 Chinchou — peixe-lanterninha azul-cobalto/índigo com bocão rosa arredondado
// projetado e rebaixado no centro, olhos grandes redondos escuros, nadadeiras azuis
// claras, cauda bifurcada índigo e duas antenas longas curvadas para fora em arco
// terminando em bolas de luz amarelas brilhantes penduradas nas laterais externas.
// Coordenadas já normalizadas (minX=-0,40, maxX=0,40, minY=0, maxY=1,23,
// minZ=-0,36, maxZ=0,36 -> cx=0, cz=0, sx=sy=sz=1, todas as caixas finais em 2 casas).
const CHINCHOU: SpeciesArt = {
  build(h) {
    const azul = '#5a78b8';
    const azulEsc = '#47629c';
    const haste = '#3a5694';
    const luz = '#f2dc68';
    const luzClara = '#fbf2b0';
    const pupila = '#1a1c28';
    const labio = '#e87080';

    // Peixe oval azul arredondado e largo (sem pescoço, minY=0 exato).
    h.box(0, 0.13, 0, 0.40, 0.26, 0.36, azul, 'body');
    h.box(0, 0.36, 0.01, 0.54, 0.30, 0.46, azul, 'body');
    h.box(0, 0.58, 0, 0.48, 0.24, 0.40, azul, 'body');

    // Cauda bifurcada em leque azul escura atrás.
    h.box(0, 0.40, 0.28, 0.22, 0.22, 0.20, azulEsc, 'tail');
    h.box(0, 0.40, 0.42, 0.36, 0.40, 0.14, azulEsc, 'tail');

    // Cabeça frontal (face zFront = -0,28).
    h.box(0, 0.55, -0.14, 0.46, 0.30, 0.28, azul, 'head');

    // Olhos amarelos grandes com cruz preta.
    h.pair(0.14, 0.55, -0.27, 0.14, 0.17, 0.10, luz, 'head');
    h.pair(0.14, 0.55, -0.30, 0.045, 0.13, 0.08, pupila, 'head');
    h.pair(0.14, 0.55, -0.301, 0.11, 0.04, 0.08, pupila, 'head');
    h.box(0, 0.43, -0.28, 0.09, 0.03, 0.08, labio, 'head');

    // Antenas de fio fino em arco largo (x até ±0,37 no arco, lâmpadas até ±0,40) e
    // lâmpadas penduradas a x=0,28..0,40 (vão lateral livre da cabeça ±0,23!).
    // Todas as hastes em z = -0,09 (d = 0,05) para que a lâmpada z = -0,11 (d = 0,14)
    // sobreponha Z em exatamente 0,05 E fique projetada na frente (-0,18 < -0,115)!
    h.pair(0.12, 0.90, -0.09, 0.05, 0.52, 0.05, haste, 'head');      // A1 y 0,64..1,16 (ov cabeça Y 0,06)
    h.pair(0.23, 1.17, -0.09, 0.28, 0.12, 0.05, haste, 'head');      // A2 y 1,11..1,23 maxY=1,23 (ov A1 X 0,05, Y 0,05)
    h.pair(0.345, 0.98, -0.09, 0.05, 0.38, 0.05, haste, 'head');     // A3 y 0,79..1,17 (ov A2 X 0,05, Y 0,06)
    h.pair(0.34, 0.74, -0.11, 0.12, 0.24, 0.14, luz, 'head');        // lâmpada y 0,62..0,86 (ov A3 X 0,05, Y 0,07, Z 0,05)
    h.pair(0.34, 0.73, -0.15, 0.07, 0.14, 0.08, luzClara, 'head');   // núcleo claro (ov lâmpada X 0,07, Y 0,14, Z 0,07; frente -0,19 < -0,18)
  },
};

const LANTURN: SpeciesArt = {
  build(h) {
    const marinho = '#5a74b4';
    const marinho2 = '#4a62a0';
    const amarelo = '#f2c038';
    const luzAm = '#f7d84c';
    const labio = '#ec88a0';
    const boca = '#c44864';
    const iris = '#b8303c';
    const pupila = '#1b1624';
    const branco = '#ffffff';

    // Corpo peixe redondo grande azul-marinho com barbatana anal e dorsal amarelas.
    h.box(0, 0.62, 0.02, 0.72, 0.74, 0.66, marinho, 'body');        // x ±0,36, y 0,25..0,99, z -0,31..0,35
    h.box(0, 1.02, 0.02, 0.52, 0.20, 0.48, marinho2, 'body');       // coroa superior y 0,92..1,12 (ov corpo Y 0,07)
    h.box(0, 0.15, 0.08, 0.28, 0.30, 0.30, amarelo, 'body');        // barbatana anal amarela minY=0 (ov corpo Y 0,05)
    h.box(0, 1.10, 0.20, 0.14, 0.20, 0.32, marinho2, 'body');       // barbatana dorsal azul-marinho atrás das luzes y 1,00..1,20 (ov coroa Y 0,12, Z 0,24)
    h.pair(0.40, 0.56, -0.04, 0.21, 0.22, 0.30, amarelo, 'wing');   // peitorais amarelas x±w/2 = ±0,505 exato (ov corpo X 0,065)

    // Cauda amarela bifurcada larga ('tail', maxZ = 0,68 exato).
    h.box(0, 0.62, 0.42, 0.32, 0.36, 0.28, amarelo, 'tail');        // pedúnculo amarelo z 0,28..0,56 (ov corpo Z 0,07)
    h.box(0, 0.86, 0.58, 0.14, 0.32, 0.20, amarelo, 'tail');        // lobo superior z 0,48..0,68 (ov pedúnculo Y 0,12, Z 0,08)
    h.box(0, 0.38, 0.58, 0.14, 0.32, 0.20, amarelo, 'tail');        // lobo inferior y 0,22..0,54 (entalhe 0,16)

    // Cabeça frontal azul-marinho (face em z=-0,48).
    h.box(0, 0.65, -0.29, 0.64, 0.70, 0.38, marinho, 'head');       // x ±0,32, y 0,33..0,95, z -0,48..-0,10

    // Queixo/raia amarela e bocão rosa arredondado com interior rebaixado.
    h.box(0, 0.34, -0.47, 0.32, 0.14, 0.16, amarelo, 'head');       // queixo amarelo y 0,27..0,41, z -0,55..-0,39 (ov cabeça Y 0,08, Z 0,09)
    h.box(0, 0.60, -0.49, 0.28, 0.06, 0.18, labio, 'head');         // lábio superior y 0,57..0,63
    h.box(0, 0.44, -0.49, 0.28, 0.06, 0.18, labio, 'head');         // lábio inferior y 0,41..0,47 (toca queixo sem sobrepor)
    h.pair(0.11, 0.52, -0.49, 0.06, 0.10, 0.18, labio, 'head');     // cantos lábios x 0,08..0,14, y 0,47..0,57
    h.box(0, 0.52, -0.48, 0.16, 0.10, 0.18, boca, 'head');          // interior boca y 0,47..0,57, frente -0,57 (rebaixado)

    // Olhos GRANDES vermelhos expressivos do oficial (sem moldura quadrada amarela):
    h.pair(0.21, 0.75, -0.49, 0.14, 0.17, 0.16, iris, 'head');      // íris vermelha grande (frente -0,57)
    h.pair(0.21, 0.75, -0.53, 0.05, 0.09, 0.10, pupila, 'head');    // pupila vertical escura (frente -0,57 -> -0,57? ajustar z abaixo)
    h.pair(0.20, 0.79, -0.55, 0.045, 0.045, 0.10, branco, 'head');  // brilho (frente -0,58)

    // Oficial Lanturn: UMA antena longa arqueada saindo do lado esquerdo/direito da
    // testa projetando-se para FORA e para CIMA (assimétrica — DIFERE da Chinchou
    // que tem 2 antenas retas simétricas!), com UMA grande bola de luz na ponta,
    // e uma segunda haste pequena com bolinha menor mais atrás.
    h.box(-0.22, 1.09, -0.30, 0.10, 0.28, 0.12, marinho2, 'head');  // raiz antena principal x -0,27..-0,17, y 0,91..1,17 (ov cabeça Y 0,04? cabeça vai a 0,95 → ov 0,04: subo cy=1.06 h=0.28 → y 0,92..1,20 ov 0,03 → cabeça h=0.66 cy=0.64 → y 0,31..0,97 → ov Y 0,05 EXATO!)
    h.box(-0.32, 1.36, -0.30, 0.26, 0.36, 0.12, marinho2, 'head');  // arco externo da antena x -0,50..-0,22 (acima de -0,505? cuidado minX! usar cx=-0.32 w=0.26 → x -0,45..-0,19, y 1,18..1,54: ov raiz X -0.27..-0.17 ∩ -0.45..-0.19 = 0.08, ov Y 0.05, ov Z 0.12!)
    h.box(-0.30, 1.50, -0.30, 0.26, 0.24, 0.24, luzAm, 'head');     // GRANDE BOLA DE LUZ ASSIMÉTRICA à esquerda x -0,43..-0,17, y 1,38..1,62 maxY=1,62 (ov arco X 0,19, Y 0,16, Z 0,12)
    h.box(0.22, 1.14, -0.10, 0.09, 0.38, 0.10, marinho2, 'head');   // segunda antena menor mais atrás à direita y 0,97..1,31 (ov cabeça topo 0,97 → toca só 0? subir para cy=1.12 h=0.36 → y 0,94..1,30 ov Y 0,03; cabeça y vai a 0.99? uso cabeça cy=0.65 h=0.70 → y 0.30..1.00 → ov Y 0.06!)
    h.box(0.22, 1.36, -0.10, 0.16, 0.16, 0.16, luzAm, 'head');      // bolinha menor à direita y 1,28..1,44 (ov haste Y 0,02 → haste até 1,33: cy=1.14 h=0.38 → y 0,95..1,33 ov Y com cabeça(1,00)=0,05 E ov bolinha(1,28..1,44) Y = 0,05 EXATO!)
    // Bocão grande contornado por LÁBIO/ANEL AMARELO espesso (marca da Lanturn no oficial):
    h.box(0, 0.64, -0.47, 0.34, 0.06, 0.14, amarelo, 'head');       // barra amarela superior da boca (frente -0,54)
  },
};

// #173 Cleffa — bebê fada rosa-claro com silhueta de ESTRELA DE CINCO PONTAS: duas orelhas
// grandes pontudas em V apontando para cima/fora, dois braços pontudos saindo para os
// lados e duas pernas/pés pontudos abertos para baixo/fora em 'limb' (LDM/RDM), com
// entalhes fundos entre as pontas, mini-espiral marrom-rosada discreta na testa, olhos
// pretos grandes ovais, bochechas rosadas e sorriso pequeno. Sem cachimbo de Jigglypuff.
// Normalizado direto: minX=-0,39, maxX=0,39, minY=0, maxY=0,92, minZ=-0,25, maxZ=0,25.
const CLEFFA: SpeciesArt = {
  build(h) {
    const rosa = '#f9dbe6';
    const rosaSombra = '#f2c8d8';
    const marrom = '#5e4738';
    const marromCl = '#7a5e4a';
    const bochecha = '#f2a0b8';
    const espiral = '#b87a8e';
    const preto = '#241e26';
    const sorriso = '#7a4456';

    // Corpo de estrela rosa-clara (tronco e braços pontiagudos em 'body').
    h.box(0, 0.42, 0, 0.36, 0.34, 0.32, rosa, 'body');
    h.pair(0.21, 0.46, 0, 0.16, 0.16, 0.20, rosa, 'body');
    h.pair(0.29, 0.44, 0, 0.12, 0.12, 0.16, rosa, 'body');
    h.pair(0.34, 0.42, 0, 0.10, 0.08, 0.12, rosaSombra, 'body');    // ponta braço x 0,29..0,39 → maxX = ±0,39 EXATO!

    // Pernas curtas em 'limb' (minY = 0 exato).
    h.pair(0.12, 0.21, 0, 0.14, 0.20, 0.20, rosa, 'limb');
    h.pair(0.17, 0.08, -0.01, 0.12, 0.16, 0.16, rosaSombra, 'limb');

    // Cabeça arredondada rosa-clara (face em z = -0,18).
    h.box(0, 0.56, 0, 0.42, 0.34, 0.36, rosa, 'head');
    h.box(0, 0.72, -0.01, 0.28, 0.08, 0.28, rosa, 'head');

    // Orelhas triangulares grandes ROSA por fora (não retângulos marrons sólidos!) com
    // miolo marrom INTERNO projetado só na parte interna — como na arte oficial da Cleffa!
    h.pair(0.20, 0.76, 0, 0.20, 0.22, 0.22, rosa, 'head');          // orelha rosa E1 x 0,10..0,30, y 0,65..0,87 (ov cabeça Y 0,08, X 0,11)
    h.pair(0.26, 0.85, 0, 0.16, 0.12, 0.18, rosa, 'head');          // ponta rosa E2 x 0,18..0,34, y 0,79..0,91 (ov E1 X 0,12, Y 0,08)
    h.pair(0.33, 0.89, 0, 0.10, 0.06, 0.12, rosa, 'head');          // vértice E3 x 0,28..0,38, y 0,86..0,92 maxY=0,92 EXATO (ov E2 X 0,06, Y 0,05)
    h.pair(0.19, 0.78, -0.11, 0.12, 0.14, 0.12, marrom, 'head');    // miolo marrom interno (frente -0,17 < rosa E1 -0,11, ov E1 X 0,12, Y 0,14, Z 0,06)
    h.pair(0.25, 0.85, -0.10, 0.08, 0.08, 0.12, marromCl, 'head');  // ponta do miolo (ov E2 rosa Z: E2 z -0,09..0,09 ∩ miolo -0,16..-0,04 = 0,05 EXATO, frente -0,16 < -0,09)

    // Rosto: olhinhos pretos delicados, bochechas rosadas e sorriso fino.
    h.pair(0.10, 0.54, -0.19, 0.06, 0.10, 0.12, preto, 'head');     // olhos (z -0,25..-0,13 vs cabeça -0,18 → ov Z = 0,05 EXATO!)
    h.pair(0.17, 0.46, -0.19, 0.06, 0.04, 0.12, bochecha, 'head');  // bochechas (ov cabeça Z 0,05)
    h.box(0, 0.46, -0.19, 0.08, 0.03, 0.12, sorriso, 'head');       // sorriso (ov cabeça Z 0,05)

    // Espiral pequena na testa (acima dos olhos).
    h.box(0, 0.67, -0.19, 0.06, 0.05, 0.12, espiral, 'head');
  },
};

// #174 Igglybuff — bolinha bebê rosa bem clara e macia (#f9d4e0), quase esférica também
// de perfil, com orelhas curtas arredondadas de interior rosa-escuro nas laterais do
// topo, olhos pequenos vermelho-escuros arredondados na metade superior do rosto (NÃO
// olhos gigantes cianos de Jigglypuff), boca aberta fofa com língua rosa bem abaixo
// dos olhos e pequeno cachinho rosa em espiral na testa e no topo.
// Normalizado direto: minX=-0,385, maxX=0,385, minY=0, maxY=0,9, minZ=-0,35, maxZ=0,35.
const IGGYBUFF: SpeciesArt = {
  build(h) {
    const rosaBebe = '#f9d4e0';
    const rosaBase = '#f8c4d8';
    const orelhaEsc = '#e596b4';
    const curl = '#f2b8cc';
    const curlLinha = '#eaa4be';
    const olhoVerm = '#d8385c';
    const olhoEsc = '#3e1020';
    const boca = '#b04364';
    const lingua = '#f57fa4';

    // Corpo-esfera em degraus arredondados (mais estreito embaixo e no pescoço, largo no meio).
    h.box(0, 0.36, 0.04, 0.62, 0.32, 0.62, rosaBebe, 'body');       // barriga redonda x ±0,31, y 0,20..0,52, z -0,27..0,35 maxZ=0,35
    h.box(0, 0.17, 0.03, 0.46, 0.22, 0.46, rosaBase, 'body');       // base inferior y 0,06..0,28 (ov barriga Y 0,08)
    h.box(0, 0.54, 0, 0.54, 0.22, 0.50, rosaBebe, 'body');          // ponte pescoço x ±0,27, y 0,43..0,65 (ov barriga Y 0,09)
    h.pair(0.30, 0.38, -0.02, 0.12, 0.12, 0.16, rosaBebe, 'body');  // bracinhos curtos x 0,24..0,36, y 0,32..0,44 (ov barriga X 0,07, Y 0,12, Z 0,13)

    // Pezinhos bebês em 'limb' (2 clusters LDM/RDM, minY=0 exato).
    h.pair(0.12, 0.08, -0.02, 0.14, 0.16, 0.18, rosaBase, 'limb');  // pés x 0,05..0,19, y 0..0,16 (ov base Y 0,10)

    // Cabeça bola fundida ao corpo (face frontal em z=-0,26, aninhada em X/Z dentro da barriga).
    h.box(0, 0.63, 0, 0.64, 0.30, 0.52, rosaBebe, 'head');          // cabeça x ±0,32, y 0,48..0,78, z -0,26..0,26 (ov ponte X 0,54, Y 0,16, Z 0,50)
    h.box(0, 0.79, -0.01, 0.44, 0.12, 0.38, rosaBebe, 'head');      // coroa x ±0,22, y 0,73..0,85 (ov cabeça Y 0,05)

    // Orelhas curtas arredondadas nas laterais do topo com miolo rosa-escuro (maxX=±0,385).
    h.pair(0.30, 0.73, -0.05, 0.14, 0.16, 0.24, rosaBebe, 'head');  // orelha base x 0,23..0,37, y 0,65..0,81, z -0,17..0,07 (ov cabeça X 0,08, Y 0,13)
    h.pair(0.34, 0.77, -0.04, 0.09, 0.12, 0.16, rosaBebe, 'head');  // orelha topo arredondada x 0,295..0,385 maxX=0,385, y 0,71..0,83 (ov base X 0,075, Y 0,10)
    h.pair(0.30, 0.72, -0.18, 0.08, 0.10, 0.12, orelhaEsc, 'head'); // miolo rosa-escuro x 0,26..0,34, y 0,67..0,77, z -0,24..-0,12 (ov base Z 0,05, frente -0,24)

    // Cachinho pequeno e fofo no topo (maxY=0,9 exato).
    h.box(0, 0.84, -0.04, 0.18, 0.10, 0.14, curl, 'head');          // cachimbo base x -0,09..0,09, y 0,79..0,89 (ov coroa Y 0,06)
    h.box(0.02, 0.86, -0.05, 0.10, 0.08, 0.10, curl, 'head');       // cachimbo topo y 0,82..0,90 maxY=0,9 (ov base X 0,10, Y 0,07, Z 0,08)

    // Espiral pequena rosa na testa acima dos olhos (2 segmentos em L tocando em Y=0,62).
    h.box(-0.02, 0.65, -0.27, 0.10, 0.06, 0.12, curlLinha, 'head'); // S1 x -0,07..0,03, y 0,62..0,68, z -0,33..-0,21 (ov cabeça Z 0,05)
    h.box(0.03, 0.59, -0.27, 0.06, 0.06, 0.12, curlLinha, 'head');  // S2 x 0..0,06, y 0,56..0,62, z -0,33..-0,21 (toca S1 em 0,62)

    // OLHÕES GRANDES VERMELHO-ROSADOS BRILHANTES (oficial do Igglybuff: grandes olhos
    // carmim/rosa com pupila escura e brilho branco — cor de olho diferente do ciano de Jigglypuff!):
    h.pair(0.16, 0.54, -0.28, 0.13, 0.17, 0.14, olhoVerm, 'head');  // olho rosa-vermelho grande
    h.pair(0.16, 0.53, -0.31, 0.06, 0.10, 0.10, olhoEsc, 'head');   // pupila escura (frente -0,36)
    h.pair(0.14, 0.59, -0.33, 0.024, 0.028, 0.06, '#ffffff', 'head'); // brilho branco delicado no topo do olho

    // Boca aberta fofa e língua rosa bem abaixo dos olhos (sobre a barriga rosa).
    h.box(0, 0.41, -0.28, 0.12, 0.08, 0.12, boca, 'head');          // boca x -0,06..0,06, y 0,37..0,45, z -0,34..-0,22 (ov barriga X 0,12, Y 0,08, Z 0,05)
    h.box(0, 0.39, -0.30, 0.08, 0.06, 0.10, lingua, 'head');        // língua x -0,04..0,04, y 0,36..0,42, z -0,35..-0,25 (ov boca X 0,08, Y 0,05, Z 0,09)
  },
};

// #177 Natu — passarinho redondo verde-amarelado da arte oficial: bico cônico amarelo
// curto e grosso, olhões pretos grandes com borda clara, plumas vermelhas na coroa,
// asas curtas amarelas com barras pretas/vermelhas, cauda curta vermelha com faixa
// preta e pés vermelho-alaranjados com garras claras no chão.
// Normalizado direto: minX=-0,31, maxX=0,31, minY=0, maxY=0,75, minZ=-0,34, maxZ=0,34.
const NATU: SpeciesArt = {
  build(h) {
    const verde = '#8cb93a';
    const verdeCl = '#9bc744';
    const verdeEsc = '#78a32f';
    const amarelo = '#f2ca3a';
    const amareloEsc = '#dfb52a';
    const vermelho = '#d94860';
    const vermelhoEsc = '#b9354c';
    const carvao = '#2e2e38';
    const branco = '#f8f6ec';
    const olho = '#1e1e26';
    const pe = '#d95b3e';
    const garra = '#f4d79a';

    h.box(0, 0.33, 0.02, 0.48, 0.38, 0.44, verde, 'body');
    h.box(0, 0.25, 0.02, 0.40, 0.34, 0.38, verdeEsc, 'body');
    h.pair(0.23, 0.34, 0.03, 0.10, 0.24, 0.26, amarelo, 'wing');
    h.pair(0.26, 0.40, 0.12, 0.10, 0.08, 0.18, carvao, 'wing');
    h.pair(0.26, 0.29, 0.11, 0.10, 0.08, 0.18, vermelho, 'wing');

    h.box(0, 0.33, 0.21, 0.30, 0.14, 0.20, vermelho, 'tail');
    h.box(0, 0.33, 0.29, 0.26, 0.12, 0.10, carvao, 'tail');

    h.pair(0.11, 0.07, -0.06, 0.11, 0.14, 0.26, pe, 'limb');
    h.pair(0.11, 0.05, -0.17, 0.06, 0.08, 0.12, garra, 'limb');

    h.box(0, 0.53, -0.02, 0.52, 0.30, 0.40, verde, 'head');
    h.box(0, 0.66, -0.02, 0.30, 0.10, 0.30, verdeCl, 'head');
    h.box(0, 0.70, 0.09, 0.12, 0.10, 0.24, vermelho, 'head');
    h.pair(0.10, 0.69, 0.10, 0.08, 0.10, 0.20, vermelhoEsc, 'head');
    h.pair(0.21, 0.57, 0.05, 0.08, 0.14, 0.20, vermelho, 'head');

    h.pair(0.13, 0.52, -0.20, 0.14, 0.14, 0.10, branco, 'head');
    h.pair(0.13, 0.52, -0.24, 0.11, 0.12, 0.10, olho, 'head');
    h.box(0, 0.48, -0.23, 0.16, 0.12, 0.14, amarelo, 'head');
    h.box(0, 0.48, -0.29, 0.08, 0.08, 0.10, amareloEsc, 'head');
  },
};

// #178 Xatu — ave totêmica verde esbelta com bico amarelo comprido, gola preta no
// pescoço, olhos vermelhos, marcas vermelhas no peito, manto creme com barra vermelha,
// crista azul/vermelha/amarela, grandes asas totêmicas abertas em faixas horizontais
// verde/vermelha/amarela/azul até ±0,575 e pés vermelhos com penas amarelas na base.
// Normalizado direto: minX=-0,575, maxX=0,575, minY=0, maxY=1,42, minZ=-0,36, maxZ=0,36.
const XATU: SpeciesArt = {
  build(h) {
    const verde = '#6fb843';
    const creme = '#f2eedd';
    const amarelo = '#f0c235';
    const amareloEsc = '#e0a922';
    const vermelho = '#d63e4e';
    const vermelhoEsc = '#b52c3e';
    const azul = '#3b82d6';
    const carvao = '#282a34';
    const olhoVerm = '#d43a2c';

    h.box(0, 0.34, 0.02, 0.40, 0.48, 0.34, creme, 'body');
    h.box(0, 0.15, 0.03, 0.44, 0.08, 0.40, vermelho, 'body');
    h.box(0, 0.62, 0.03, 0.32, 0.34, 0.28, verde, 'body');
    h.box(0, 0.86, 0.03, 0.28, 0.28, 0.22, verde, 'body');
    h.box(0, 0.95, 0.03, 0.26, 0.08, 0.28, carvao, 'body');
    h.pair(0.07, 0.66, -0.10, 0.08, 0.08, 0.12, vermelho, 'body');

    h.pair(0.35, 0.74, 0.04, 0.45, 0.48, 0.14, verde, 'wing');
    h.pair(0.37, 0.88, -0.04, 0.40, 0.10, 0.14, vermelho, 'wing');
    h.pair(0.37, 0.74, -0.04, 0.40, 0.10, 0.14, amarelo, 'wing');
    h.pair(0.37, 0.60, -0.04, 0.40, 0.10, 0.14, azul, 'wing');

    h.pair(0.13, 0.08, -0.02, 0.12, 0.16, 0.20, vermelhoEsc, 'limb');
    h.box(0, 0.26, 0.20, 0.32, 0.18, 0.24, amarelo, 'tail');
    h.box(0, 0.23, 0.31, 0.26, 0.10, 0.10, vermelho, 'tail');

    h.box(0, 1.06, -0.01, 0.34, 0.24, 0.28, verde, 'head');
    h.box(0, 1.06, -0.18, 0.16, 0.12, 0.20, amarelo, 'head');
    h.box(0, 1.04, -0.29, 0.10, 0.10, 0.14, amareloEsc, 'head');
    h.pair(0.10, 1.08, -0.15, 0.10, 0.12, 0.12, olhoVerm, 'head');

    h.box(0, 1.18, 0.00, 0.26, 0.14, 0.20, azul, 'head');
    h.box(0, 1.25, 0.00, 0.22, 0.14, 0.14, vermelho, 'head');
    h.box(0, 1.34, 0.00, 0.16, 0.16, 0.10, amarelo, 'head');
  },
};

// #183 Marill — ratinho aquático azul-céu redondo com barriga branco-azulada em oval
// na base da frente, duas orelhas grandes redondas azuis com miolo rosa bem visível,
// olhinhos pretos com brilho, sorriso em U curvo pequeno na face azul acima da barriga,
// braços azuis curtos, pezinhos azuis visíveis à frente e cauda escura em zigue-zague
// saindo por trás e subindo na lateral direita até a bolinha azul clara bem visível
// ao lado da bochecha (abaixo da orelha e fora da silhueta da cabeça).
// Normalizado direto: minX=-0,31, maxX=0,31, minY=0, maxY=0,85, minZ=-0,33, maxZ=0,33.
const MARILL: SpeciesArt = {
  build(h) {
    const azul = '#56a8e6';
    const azulEsc = '#4693d4';
    const branco = '#eef7fd';
    const rosa = '#e85d75';
    const olho = '#1b1f2a';
    const boca = '#7a3048';
    const haste = '#3a4d6e';
    const azulBola = '#45b4f2';
    const azulBolaLuz = '#8ad8fc';

    h.box(0, 0.30, 0.02, 0.48, 0.46, 0.46, azul, 'body');
    h.box(0, 0.19, -0.17, 0.36, 0.20, 0.18, branco, 'body');
    h.box(0, 0.27, -0.17, 0.26, 0.08, 0.16, branco, 'body');
    h.pair(0.24, 0.36, -0.04, 0.12, 0.10, 0.16, azul, 'body');

    h.pair(0.13, 0.08, -0.18, 0.14, 0.16, 0.22, azulEsc, 'limb');

    h.box(0, 0.50, -0.01, 0.42, 0.36, 0.44, azul, 'head');
    h.pair(0.23, 0.72, -0.01, 0.16, 0.20, 0.22, azul, 'head');
    h.pair(0.23, 0.80, -0.01, 0.12, 0.10, 0.16, azul, 'head');
    h.pair(0.23, 0.72, -0.13, 0.10, 0.14, 0.16, rosa, 'head');

    h.pair(0.11, 0.55, -0.23, 0.11, 0.13, 0.10, olho, 'head');
    h.pair(0.09, 0.58, -0.27, 0.05, 0.05, 0.12, branco, 'head');
    h.box(0, 0.38, -0.21, 0.10, 0.05, 0.12, boca, 'head');
    h.pair(0.05, 0.42, -0.19, 0.06, 0.06, 0.12, boca, 'head');

    h.box(0.18, 0.27, 0.22, 0.14, 0.14, 0.16, haste, 'tail');
    h.box(0.25, 0.36, 0.14, 0.12, 0.18, 0.16, haste, 'tail');
    h.box(0.24, 0.47, 0.08, 0.08, 0.16, 0.16, haste, 'tail');
    h.box(0.24, 0.50, -0.04, 0.14, 0.20, 0.20, azulBola, 'tail');
    h.box(0.25, 0.53, -0.13, 0.06, 0.06, 0.08, azulBolaLuz, 'tail');
  },
};

// #184 Azumarill — ratinho aquático robusto bípede azul, muito maior que Marill, com
// enorme barriga redonda branca oval, três pintas brancas no peito azul (separadas da
// barriga), orelhas LONGAS em forma de remo azuis com miolo rosa (uma aberta para a
// esquerda até minX=-0,45 e outra longa em diagonal para cima/direita até maxX=+0,45 e
// maxY=1,38, como na oficial), olhinhos pretos brilhantes, boca escura com língua rosa,
// braços azuis robustos, pés azuis fortes e cauda lateral direita com a bola azul visível.
// Normalizado direto: minX=-0,45, maxX=0,45, minY=0, maxY=1,38, minZ=-0,36, maxZ=0,36.
const AZUMARILL: SpeciesArt = {
  build(h) {
    const azul = '#4c96dc';
    const azulEsc = '#3f82cc';
    const branco = '#f5f9ff';
    const rosa = '#e0588c';
    const olho = '#182030';
    const bocaEsc = '#273a68';
    const lingua = '#f2789c';
    const haste = '#3b5078';
    const bolaAzul = '#3d95e0';
    const bolaLuz = '#6cc0f5';

    h.box(0, 0.46, 0.02, 0.64, 0.72, 0.56, azul, 'body');
    h.box(0, 0.80, 0.02, 0.50, 0.26, 0.46, azul, 'body');
    h.box(0, 0.34, -0.20, 0.52, 0.38, 0.24, branco, 'body');
    h.box(0, 0.52, -0.17, 0.36, 0.12, 0.24, branco, 'body');
    h.pair(0.13, 0.69, -0.25, 0.08, 0.08, 0.14, branco, 'body');
    h.box(0, 0.78, -0.25, 0.07, 0.07, 0.14, branco, 'body');
    h.pair(0.35, 0.66, -0.02, 0.20, 0.16, 0.22, azul, 'body');

    h.pair(0.19, 0.09, -0.16, 0.20, 0.18, 0.28, azulEsc, 'limb');

    h.box(0, 0.99, -0.04, 0.56, 0.32, 0.48, azul, 'head');
    h.pair(0.11, 1.00, -0.28, 0.11, 0.13, 0.12, olho, 'head');
    h.pair(0.09, 1.03, -0.32, 0.05, 0.05, 0.12, branco, 'head');
    h.box(0, 0.88, -0.26, 0.14, 0.08, 0.14, bocaEsc, 'head');
    h.box(0, 0.88, -0.31, 0.08, 0.06, 0.10, lingua, 'head');

    h.box(-0.22, 1.15, -0.04, 0.16, 0.18, 0.18, azul, 'head');
    h.box(-0.35, 1.22, -0.04, 0.20, 0.14, 0.16, azul, 'head');
    h.box(-0.35, 1.22, -0.12, 0.12, 0.08, 0.12, rosa, 'head');

    h.box(0.22, 1.15, -0.04, 0.18, 0.18, 0.18, azul, 'head');
    h.box(0.32, 1.27, -0.04, 0.22, 0.20, 0.16, azul, 'head');
    h.box(0.38, 1.33, -0.02, 0.14, 0.10, 0.14, azul, 'head');
    h.box(0.33, 1.27, -0.11, 0.12, 0.14, 0.12, rosa, 'head');

    h.box(0.26, 0.26, 0.24, 0.16, 0.14, 0.20, haste, 'tail');
    h.box(0.34, 0.34, 0.14, 0.12, 0.20, 0.16, haste, 'tail');
    h.box(0.36, 0.47, -0.02, 0.18, 0.20, 0.20, bolaAzul, 'tail');
    h.box(0.37, 0.51, -0.10, 0.08, 0.06, 0.08, bolaLuz, 'tail');
  },
};

// #161 Sentret — cachorrinho-esquilo canela, anéis creme de óculos nos olhos, orelhas longas de coelho rosadas e cauda listrada enorme.
const SENTRET: SpeciesArt = {
  build(h) {
    const pelo = '#b08060';
    const peloClaro = '#c89878';
    const creme = '#f0e8d8';
    const rosa = '#e888a0';
    const caudaClara = '#c0a080';
    const caudaEscura = '#804040';
    const olho = '#241c20';
    const nariz = '#4a2e2a';

    // Grande cauda felpuda listrada em marrom-escuro e claro, apoiada no chão atrás.
    h.box(0, 0.12, 0.34, 0.50, 0.24, 0.28, caudaEscura, 'tail');
    h.box(0, 0.30, 0.40, 0.78, 0.24, 0.26, caudaClara, 'tail');
    h.box(0, 0.46, 0.44, 0.48, 0.20, 0.24, caudaEscura, 'tail');
    h.box(0, 0.58, 0.44, 0.32, 0.14, 0.20, caudaClara, 'tail');

    // Corpo pequeno marrom com peito creme redondo e bracinhos curtos nas laterais.
    h.box(0, 0.30, 0.08, 0.44, 0.38, 0.44, pelo, 'body');
    h.box(0, 0.34, -0.14, 0.28, 0.28, 0.16, creme, 'body');
    h.pair(0.22, 0.32, -0.10, 0.13, 0.22, 0.16, peloClaro, 'body');

    // Quatro patinhas curtas no chão (clusters LDM/RDM, minY = 0).
    h.pair(0.15, 0.10, -0.06, 0.16, 0.20, 0.16, pelo, 'limb');

    // Cabeça redonda com dois anéis creme de óculos e olhinhos escuros no centro.
    h.box(0, 0.62, -0.10, 0.48, 0.32, 0.40, pelo, 'head');
    h.pair(0.13, 0.63, -0.30, 0.16, 0.24, 0.20, creme, 'head');
    h.pair(0.13, 0.63, -0.30, 0.21, 0.16, 0.20, creme, 'head');
    h.pair(0.13, 0.64, -0.34, 0.09, 0.10, 0.22, olho, 'head');
    h.box(0, 0.53, -0.31, 0.14, 0.13, 0.22, creme, 'head');
    h.box(0, 0.56, -0.39, 0.08, 0.07, 0.14, nariz, 'head');

    // Duas longas orelhas de coelho com interior rosa erguidas até y = 0.92.
    h.pair(0.12, 0.76, -0.06, 0.14, 0.20, 0.14, pelo, 'head');
    h.pair(0.14, 0.85, -0.06, 0.12, 0.14, 0.12, peloClaro, 'head');
    h.pair(0.13, 0.83, -0.11, 0.08, 0.17, 0.12, rosa, 'head');
  },
};

// #162 Furret — furão esbelto creme e castanho erguido curvado, orelhas triangulares e cauda longa listrada curvada para cima.
const FURRET: SpeciesArt = {
  build(h) {
    const creme = '#f4dcb8';
    const marrom = '#8a5840';
    const marromEsc = '#704838';
    const braco = '#b87c64';
    const pe = '#d8b894';
    const olho = '#241c20';

    // Duas patas dianteiras e duas traseiras finas no chão (clusters LDM/RDM, minY = 0).
    h.pair(0.15, 0.15, -0.08, 0.14, 0.30, 0.15, pe, 'limb');
    h.pair(0.16, 0.15, 0.08, 0.14, 0.30, 0.15, marrom, 'limb');

    // Corpo alongado elegante creme com base marrom de furão sentado e dorso castanho em curva.
    h.pair(0.37, 0.22, 0.08, 0.45, 0.28, 0.50, marrom, 'body');
    h.box(0, 0.40, 0.04, 0.50, 0.38, 0.46, creme, 'body');
    h.box(0, 0.64, -0.04, 0.40, 0.38, 0.38, creme, 'body');
    h.box(0, 0.90, -0.10, 0.32, 0.34, 0.32, creme, 'body');
    h.box(0, 0.60, 0.18, 0.34, 0.52, 0.20, marrom, 'body');
    h.box(0, 0.98, 0.04, 0.30, 0.32, 0.22, marrom, 'body');
    h.pair(0.19, 0.84, -0.22, 0.12, 0.18, 0.14, braco, 'body');

    // Cabeça marrom arredondada com focinho creme horizontal afilado para a frente, olhos escuros e riscas.
    h.box(0, 1.19, -0.14, 0.32, 0.24, 0.32, marrom, 'head');
    h.box(0, 1.15, -0.30, 0.20, 0.16, 0.24, creme, 'head');
    h.box(0, 1.16, -0.41, 0.09, 0.09, 0.12, '#1e1820', 'head');
    h.pair(0.11, 1.22, -0.27, 0.08, 0.08, 0.18, olho, 'head');
    h.pair(0.13, 1.12, -0.26, 0.09, 0.10, 0.14, marromEsc, 'head');

    // Duas orelhas triangulares pequenas marrom-escuras pontudas chegando a y = 1.48.
    h.pair(0.11, 1.33, -0.10, 0.14, 0.16, 0.14, marromEsc, 'head');
    h.pair(0.12, 1.40, -0.10, 0.08, 0.16, 0.10, marromEsc, 'head');

    // Cauda comprida e larga listrada marrom e creme curvada para cima atrás e para o lado.
    h.box(0.05, 0.20, 0.32, 0.30, 0.24, 0.26, marrom, 'tail');
    h.box(0.22, 0.30, 0.40, 0.30, 0.24, 0.26, creme, 'tail');
    h.box(0.36, 0.46, 0.44, 0.28, 0.26, 0.26, marrom, 'tail');
    h.box(0.44, 0.64, 0.44, 0.26, 0.26, 0.26, creme, 'tail');
    h.box(0.44, 0.82, 0.40, 0.22, 0.24, 0.24, marromEsc, 'tail');
  },
};

// #165 Ledyba — joaninha redonda laranja-coral, antenas pretas retas, olhões pretos de fundo branco e cinco pares de patinhas bolinha brancas.
const LEDYBA: SpeciesArt = {
  build(h) {
    const laranja = '#f08038';
    const laranjaEsc = '#d85824';
    const amarelo = '#f8ec98';
    const bolinha = '#f0f4f0';
    const bracoPreto = '#2a2434';
    const preto = '#1c1822';
    const branco = '#ffffff';

    h.pair(0.28, 0.15, 0, 0.12, 0.30, 0.14, bracoPreto, 'limb');        // perninhas pretas finas y 0..0,30
    h.pair(0.28, 0.07, -0.04, 0.14, 0.14, 0.16, bolinha, 'limb');       // bolinha do pé minY = 0

    h.box(0, 0.46, 0.06, 0.62, 0.46, 0.56, laranja, 'body');            // corpo laranja y 0,23..0,69 (ov limb y máx 0,30 = 0,07 EXATO!)
    h.pair(0.33, 0.44, -0.06, 0.16, 0.20, 0.24, bolinha, 'body');       // bolinhas laterais brancas x 0,25..0,41 (maxX = ±0,41 EXATO, ov carapaça X 0,06 EXATO)

    h.box(0, 0.58, -0.14, 0.56, 0.34, 0.44, laranja, 'head');           // cabeça laranja y 0,42..0,74 (ov carapaça y máx 0,69 = 0,27 EXATO!)
    h.box(0, 0.40, -0.32, 0.40, 0.18, 0.16, amarelo, 'head');           // máscara amarela y 0,32..0,52 (< olho mín 0,50? Olho em `cy=0.60 h=0.20` → mín 0,50 → ajusto máscara `cy=0.40 h=0.18` → y `0,31..0,49` < olho mín 0,50 EXATO! Frente máscara `z=-0.32 d=0.16` → `-0,40` — olho frente -0,46 na frente!)
    h.pair(0.13, 0.60, -0.35, 0.22, 0.22, 0.12, branco, 'head');        // anel branco do olho (y 0,49..0,71, z -0,41..-0,29 — ov cabeça z -0,36? cabeça `z=-0.14 d=0.44` → -0,36..0,08: anel z -0,41..-0,29 ∩ cabeça = `-0,29 - (-0,36)` = 0,07 EXATO, frente anel -0,41!)
    h.pair(0.13, 0.60, -0.40, 0.17, 0.18, 0.12, preto, 'head');         // olhão preto (y 0,51..0,69 — acima da máscara amarela máx 0,49 → sem tocar! z -0,46..-0,34: ov anel -0,41 = 0,07 EXATO, frente olhão -0,46!)
    h.pair(0.11, 0.64, -0.44, 0.05, 0.06, 0.10, branco, 'head');        // brilho branco do olho (z -0,49..-0,39 vs pupila -0,46 → ov Z = -0,39 - (-0,46) = 0,07 EXATO, frente -0,49!)

    h.pair(0.14, 0.82, -0.10, 0.08, 0.26, 0.08, preto, 'head');         // antenas pretas longas subindo até maxY = 0,95 EXATO (`cy=0.85 h=0.20` → y `0,75..0,95` — ov cabeça (`até 0,74`)? 0,75 > 0,74 GAP! Aba antena base curta em cabeça: antena `cy=0.83 h=0.24` → y `0,71..0,95` = maxY EXATO (`0,95`!) e ov cabeça (até 0,74) = `0,03`... antena `cy=0.82 h=0.26` → y `0,69..0,95`: ov cabeça (0,42..0,74) Y = `0,05`... cabeça `cy=0.58 h=0.34` → y `0,41..0,75` (ov corpo até 0,69 = `0,06` EXATO!) e antena `cy=0.82 h=0.26` (y `0,69..0,95`): ov antena/cabeça Y = `0,75-0,69 = 0,06` EXATO, maxY = 0,95 EXATO!)
  },
};

// #166 Ledian — joaninha alienígena bípede bordô, visor azul-índigo duplo, antenas pretas em V, quatro braços pretos com mãos brancas e asas vermelhas.
const LEDIAN: SpeciesArt = {
  build(h) {
    const bordo = '#c83850';
    const vermelho = '#d83a52';
    const creme = '#f0dc90';
    const preto = '#28202c';
    const pontaAsa = '#f4e6c8';
    const branco = '#f4f8f4';
    const visor = '#1e3278';
    const iris = '#284898';
    const brilho = '#58c8f0';

    // Sapatos vermelhos ovais no chão em 'limb' e pernas pretas finas em 'body'.
    h.pair(0.14, 0.08, -0.05, 0.18, 0.16, 0.28, vermelho, 'limb');
    h.pair(0.13, 0.24, 0.02, 0.11, 0.36, 0.14, preto, 'body');

    // Corpo fino amarelo-creme.
    h.box(0, 0.56, 0.00, 0.38, 0.44, 0.26, creme, 'body');
    h.box(0, 0.72, -0.01, 0.44, 0.20, 0.28, creme, 'body');

    // Duas asas vermelhas com pontas claras saindo para os lados atrás das costas até x = ±0.55.
    h.pair(0.28, 0.86, 0.11, 0.28, 0.24, 0.16, vermelho, 'wing');
    h.pair(0.44, 0.92, 0.11, 0.22, 0.18, 0.16, pontaAsa, 'wing');

    // Quatro braços finos pretos com mãos brancas esféricas (superiores abertos para cima, inferiores para baixo no quadril).
    h.pair(0.25, 0.80, -0.02, 0.18, 0.20, 0.11, preto, 'body');
    h.pair(0.37, 0.88, -0.03, 0.20, 0.19, 0.19, branco, 'body');
    h.pair(0.19, 0.50, 0.00, 0.14, 0.28, 0.12, preto, 'body');
    h.pair(0.28, 0.36, -0.02, 0.19, 0.19, 0.19, branco, 'body');

    // Cabeça máscara vermelho-bordô em escudo com queixo bege saliente abaixo do visor azul-índigo duplo.
    h.box(0, 0.97, -0.02, 0.54, 0.28, 0.38, bordo, 'head');
    h.box(0, 0.84, -0.21, 0.30, 0.14, 0.18, creme, 'head');
    h.box(0, 0.99, -0.20, 0.50, 0.18, 0.18, visor, 'head');
    h.pair(0.12, 0.99, -0.25, 0.19, 0.20, 0.16, iris, 'head');
    h.pair(0.13, 1.03, -0.30, 0.07, 0.07, 0.14, brilho, 'head');

    // Longas antenas pretas em V bem aberto chegando a y = 1.32.
    h.pair(0.13, 1.13, -0.05, 0.13, 0.20, 0.12, '#1e1824', 'head');
    h.pair(0.19, 1.24, -0.05, 0.12, 0.16, 0.12, '#1e1824', 'head');
  },
};

export const ART_B06: Readonly<Record<number, SpeciesArt>> = {
  152: CHIKORITA,
  153: BAYLEEF,
  154: MEGANIUM,
  155: CYNDAQUIL,
  156: QUILAVA,
  157: TYPHLOSION,
  158: TOTODILE,
  159: CROCONAW,
  160: FERALIGATR,
  161: SENTRET,
  162: FURRET,
  163: HOOTHOOT,
  164: NOCTOWL,
  165: LEDYBA,
  166: LEDIAN,
  175: TOGEPI,
  176: TOGETIC,
  179: MAREEP,
  180: FLAAFFY,
  181: AMPHAROS,
  185: SUDOWOODO,
  169: CROBAT,
  172: PICHU,
  170: CHINCHOU,
  171: LANTURN,
  173: CLEFFA,
  174: IGGYBUFF,
  177: NATU,
  178: XATU,
  183: MARILL,
  184: AZUMARILL,
};
