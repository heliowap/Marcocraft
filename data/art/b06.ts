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

export const ART_B06: Readonly<Record<number, SpeciesArt>> = {
  152: CHIKORITA,
  155: CYNDAQUIL,
};
