// Arte voxel autoral da família Tinkatink (#0957–#0959).
// Y para cima, frente em -Z. Fichas e referências em /tmp/opencode/refs.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #957 Tinkatink — touca com topete único, olhos aflitos, metal no peito e
// martelinho erguido: a cabeça facetada da ferramenta é menor que o rosto.
const TINKATINK: SpeciesArt = {
  build(h) {
    const pele = '#d64f8b';
    const bochecha = '#e88ca9';
    const touca = '#e78fb0';
    const topete = '#f9d1d1';
    const olho = '#f7eaf0';
    const iris = '#807a9c';
    const boca = '#7e2359';
    const cabo = '#584670';
    const metal = '#8f86ad';
    const faceta = '#b7b0ce';

    h.pair(0.13, 0.072, -0.025, 0.21, 0.144, 0.25, pele, 'limb');
    h.box(0, 0.23, 0.015, 0.32, 0.28, 0.26, pele, 'body');

    h.box(0, 0.54, 0, 0.507, 0.412, 0.36, pele, 'head');
    h.box(0, 0.55, 0, 0.598, 0.234, 0.309, pele, 'head');
    h.box(0, 0.698, -0.034, 0.405, 0.13, 0.31, touca, 'head');
    h.box(0, 0.758, -0.024, 0.265, 0.06, 0.26, touca, 'head');
    h.box(0.008, 0.808, -0.006, 0.095, 0.09, 0.1, '#eab4bb', 'head');
    h.box(-0.027, 0.862, -0.024, 0.145, 0.078, 0.127, topete, 'head');

    h.pair(0.139, 0.553, -0.19, 0.078, 0.103, 0.038, olho, 'head');
    h.pair(0.142, 0.526, -0.207, 0.066, 0.045, 0.025, iris, 'head');
    h.pair(0.218, 0.464, -0.18, 0.083, 0.06, 0.028, bochecha, 'head');
    h.box(0, 0.477, -0.191, 0.116, 0.037, 0.038, boca, 'head');
    h.box(0.044, 0.453, -0.193, 0.059, 0.052, 0.037, boca, 'head');

    // O fragmento metálico afunila acima e abaixo da faixa central.
    h.box(0, 0.254, -0.133, 0.143, 0.069, 0.072, metal, 'body');
    h.box(-0.006, 0.302, -0.128, 0.076, 0.052, 0.073, faceta, 'body');
    h.box(0.002, 0.211, -0.127, 0.075, 0.039, 0.066, metal, 'body');

    // Braços e martelo são solidários ao tronco; só os pés recebem a passada.
    h.box(-0.247, 0.24, -0.025, 0.248, 0.133, 0.16, pele, 'body');
    h.box(-0.355, 0.188, -0.057, 0.145, 0.115, 0.172, pele, 'body');
    h.box(0.239, 0.265, -0.04, 0.24, 0.132, 0.161, pele, 'body');
    h.box(0.353, 0.323, -0.064, 0.118, 0.149, 0.159, pele, 'body');
    h.box(0.383, 0.365, -0.103, 0.09, 0.18, 0.099, cabo, 'body');
    h.box(0.432, 0.443, -0.077, 0.103, 0.13, 0.105, cabo, 'body');
    h.box(0.48, 0.526, -0.056, 0.143, 0.113, 0.15, cabo, 'body');
    h.box(0.54, 0.612, -0.045, 0.23, 0.16, 0.198, metal, 'body');
    h.box(0.571, 0.698, -0.027, 0.186, 0.102, 0.163, faceta, 'body');
    h.box(0.561, 0.619, -0.14, 0.071, 0.064, 0.04, faceta, 'body');
  },
};

// #958 Tinkatuff — franja em zigue-zague, rabo de cabelo alto, cabo
// transversal nas duas mãos e chapas claras abertas sobre o núcleo roxo.
const TINKATUFF: SpeciesArt = {
  build(h) {
    const pele = '#d9518e';
    const cabelo = '#f3d9d4';
    const sombra = '#d5abae';
    const franja = '#e98cad';
    const olho = '#f7eaf0';
    const iris = '#807a9c';
    const boca = '#7d2157';
    const cabo = '#58466f';
    const armacao = '#6c5c7f';
    const chapa = '#bcb2d1';
    const borda = '#a59abb';

    h.pair(0.135, 0.075, -0.017, 0.19, 0.15, 0.26, pele, 'limb');
    h.box(0, 0.218, 0.008, 0.31, 0.227, 0.255, pele, 'body');
    h.box(0, 0.327, 0.011, 0.235, 0.139, 0.225, pele, 'body');

    h.box(0, 0.517, 0, 0.463, 0.292, 0.331, pele, 'head');
    h.box(0, 0.581, 0.027, 0.493, 0.205, 0.309, pele, 'head');
    h.box(0, 0.668, 0.005, 0.435, 0.126, 0.346, cabelo, 'head');
    h.box(0, 0.614, -0.153, 0.144, 0.068, 0.073, cabelo, 'head');
    h.pair(0.182, 0.588, -0.161, 0.103, 0.127, 0.066, franja, 'head');
    h.box(0.071, 0.714, 0.173, 0.227, 0.15, 0.194, sombra, 'head');
    h.box(0.137, 0.794, 0.208, 0.27, 0.177, 0.247, cabelo, 'head');
    h.box(0.239, 0.683, 0.297, 0.196, 0.21, 0.211, cabelo, 'head');
    h.box(0.35, 0.65, 0.343, 0.138, 0.089, 0.162, cabelo, 'head');
    h.pair(0.108, 0.528, -0.173, 0.06, 0.093, 0.034, olho, 'head');
    h.pair(0.11, 0.507, -0.189, 0.042, 0.048, 0.024, iris, 'head');
    h.box(0.013, 0.447, -0.175, 0.111, 0.062, 0.036, boca, 'head');

    // O cabo horizontal passa pelas duas mãos e entra no colar do martelo.
    h.pair(0.174, 0.291, -0.107, 0.129, 0.151, 0.228, pele, 'body');
    h.pair(0.204, 0.31, -0.246, 0.125, 0.127, 0.139, pele, 'body');
    h.box(0.019, 0.287, -0.216, 0.782, 0.075, 0.085, cabo, 'body');
    h.box(0.39, 0.287, -0.2, 0.127, 0.149, 0.147, cabo, 'body');
    h.box(0.505, 0.287, -0.183, 0.174, 0.105, 0.133, armacao, 'body');
    h.box(0.598, 0.295, -0.155, 0.119, 0.425, 0.143, armacao, 'body');
    h.box(0.519, 0.457, -0.229, 0.309, 0.114, 0.255, chapa, 'body');
    h.box(0.525, 0.135, -0.236, 0.31, 0.125, 0.273, chapa, 'body');
    h.box(0.547, 0.072, -0.222, 0.228, 0.043, 0.225, borda, 'body');
  },
};

// #959 Tinkaton — dois tufos em V, cabelo até os pés e sorriso. A marreta
// suspensa tem corpo fechado, aro de metal claro e alça dourada vazada.
const TINKATON: SpeciesArt = {
  build(h) {
    const pele = '#dc4f89';
    const cabelo = '#f2d8d1';
    const franja = '#ea9ab6';
    const boca = '#791d52';
    const olho = '#fff0ef';
    const cabo = '#554470';
    const metalEscuro = '#58447a';
    const metalClaro = '#bdb2cd';
    const faceImpacto = '#8f819d';
    const alca = '#f0e2b6';

    h.pair(0.112, 0.078, -0.035, 0.189, 0.156, 0.29, pele, 'limb');
    h.box(0, 0.235, 0.004, 0.298, 0.305, 0.236, pele, 'body');
    h.box(0, 0.453, -0.043, 0.298, 0.228, 0.297, pele, 'head');
    h.box(0, 0.42, -0.199, 0.142, 0.065, 0.043, boca, 'head');
    h.pair(0.086, 0.486, -0.196, 0.041, 0.079, 0.034, olho, 'head');
    h.box(0, 0.57, -0.035, 0.347, 0.126, 0.332, cabelo, 'head');
    h.box(0, 0.535, -0.197, 0.119, 0.067, 0.042, franja, 'head');

    h.pair(0.096, 0.651, -0.09, 0.113, 0.173, 0.143, cabelo, 'head');
    h.pair(0.143, 0.758, -0.094, 0.091, 0.131, 0.106, franja, 'head');
    h.pair(0.164, 0.411, 0.05, 0.113, 0.283, 0.231, cabelo, 'head');
    h.box(-0.217, 0.231, 0.079, 0.122, 0.201, 0.183, cabelo, 'head');
    h.box(0.226, 0.216, 0.088, 0.158, 0.237, 0.244, cabelo, 'head');
    h.box(0.265, 0.096, 0.098, 0.21, 0.091, 0.213, cabelo, 'head');

    // A mão esquerda abraça o cabo; braços e marreta acompanham o corpo.
    h.box(-0.216, 0.302, -0.121, 0.211, 0.122, 0.155, cabelo, 'body');
    h.box(0.188, 0.261, -0.098, 0.179, 0.098, 0.151, pele, 'body');

    h.box(-0.265, 0.327, -0.072, 0.125, 0.39, 0.123, cabo, 'body');
    h.box(-0.188, 0.598, -0.01, 0.18, 0.201, 0.139, cabo, 'body');
    h.box(-0.035, 0.729, 0.066, 0.203, 0.204, 0.179, metalEscuro, 'body');
    h.box(0.11, 0.894, 0.14, 0.253, 0.347, 0.415, faceImpacto, 'body');
    h.box(0.353, 0.886, 0.168, 0.511, 0.573, 0.555, metalEscuro, 'body');
    h.box(0.481, 0.867, 0.15, 0.354, 0.497, 0.604, metalClaro, 'body');
    h.box(0.551, 0.856, 0.09, 0.314, 0.395, 0.499, faceImpacto, 'body');

    h.box(0.239, 1.208, 0.169, 0.062, 0.199, 0.098, alca, 'body');
    h.box(0.48, 1.209, 0.169, 0.074, 0.172, 0.099, alca, 'body');
    h.box(0.351, 1.298, 0.165, 0.306, 0.073, 0.119, alca, 'body');
  },
};

export const ART_B30: Readonly<Record<number, SpeciesArt>> = {
  957: TINKATINK,
  958: TINKATUFF,
  959: TINKATON,
};
