// Arte voxel autoral do lote B20 (#0619–#0649).
// Y-up, frente em -Z. Fichas e referências em /tmp/opencode/refs.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #633 Deino — quadrúpede pequeno, de cabeça única e sem asas.
const DEINO: SpeciesArt = {
  build(h) {
    const pele = '#50739b';
    const focinho = '#6088ae';
    const crina = '#494341';
    const franja = '#544d49';
    const pintas = '#a64b78';
    const boca = '#754b62';

    h.box(0, 0.30, 0.13, 0.65, 0.36, 0.65, pele, 'body');
    h.pair(0.25, 0.15, -0.11, 0.20, 0.30, 0.25, pele, 'limb');
    h.pair(0.28, 0.16, 0.335, 0.20, 0.32, 0.26, pele, 'limb');

    // Gola escura arrepiada sobre o dorso, com pintas visíveis de frente e de lado.
    h.box(0, 0.43, -0.055, 0.64, 0.30, 0.52, crina, 'body');
    h.pair(0.30, 0.49, 0.01, 0.24, 0.13, 0.38, crina, 'body');
    h.pair(0.24, 0.37, -0.225, 0.15, 0.12, 0.22, crina, 'body');
    h.box(0.145, 0.435, -0.331, 0.09, 0.08, 0.035, pintas, 'body');
    h.box(-0.175, 0.478, -0.321, 0.065, 0.06, 0.04, pintas, 'body');
    h.pair(0.343, 0.433, 0.04, 0.04, 0.07, 0.085, pintas, 'body');
    h.box(0, 0.375, 0.47, 0.19, 0.14, 0.22, pele, 'tail');
    h.box(0, 0.423, 0.562, 0.11, 0.08, 0.14, pele, 'tail');

    // O focinho azul sai debaixo da franja, que esconde os dois olhos.
    h.box(0, 0.61, -0.155, 0.29, 0.42, 0.31, crina, 'head');
    h.box(0, 0.867, -0.255, 0.60, 0.35, 0.46, crina, 'head');
    h.box(0, 1.012, -0.245, 0.45, 0.13, 0.36, franja, 'head');
    h.box(0, 0.72, -0.37, 0.45, 0.19, 0.37, focinho, 'head');
    h.box(0, 0.655, -0.425, 0.35, 0.10, 0.26, focinho, 'head');
    h.box(0, 0.698, -0.55, 0.27, 0.055, 0.055, boca, 'head');
    h.box(0, 0.847, -0.465, 0.56, 0.20, 0.16, franja, 'head');
    h.pair(0.16, 0.781, -0.461, 0.14, 0.10, 0.15, franja, 'head');
    h.box(0, 0.782, -0.485, 0.11, 0.10, 0.13, franja, 'head');

    // Um único tufo alto, inclinado para trás.
    h.box(0, 1.00, -0.12, 0.22, 0.20, 0.23, crina, 'head');
    h.box(0, 1.105, -0.065, 0.14, 0.15, 0.16, crina, 'head');
    h.box(0, 1.185, -0.025, 0.08, 0.11, 0.10, crina, 'head');
  },
};

// #634 Zweilous — dois pescoços, quatro patas, um par de asas vestigiais.
const ZWEILOUS: SpeciesArt = {
  build(h) {
    const pele = '#46668b';
    const focinho = '#517da8';
    const crina = '#48423f';
    const franja = '#514947';
    const asa = '#393638';
    const faixa = '#893d68';
    const boca = '#8b526c';
    const garras = '#dad0bd';

    h.box(0, 0.34, 0.14, 0.83, 0.50, 0.81, pele, 'body');
    h.pair(0.345, 0.29, -0.158, 0.215, 0.24, 0.35, faixa, 'body');
    h.pair(0.29, 0.51, -0.105, 0.37, 0.34, 0.55, crina, 'body');
    h.box(0, 0.34, 0.575, 0.22, 0.17, 0.25, pele, 'tail');

    // As quatro garras compartilham os pivôs das patas, enraizados no tronco.
    h.pair(0.38, 0.19, -0.145, 0.29, 0.38, 0.30, pele, 'limb');
    h.pair(0.42, 0.20, 0.395, 0.29, 0.40, 0.32, pele, 'limb');
    h.pair(0.42, 0.05, -0.280, 0.15, 0.10, 0.11, garras, 'limb');
    h.pair(0.45, 0.05, 0.254, 0.15, 0.10, 0.11, garras, 'limb');

    // Lâminas curtas no dorso, sem a envergadura nem o leque de Hydreigon.
    h.pair(0.395, 0.68, 0.215, 0.49, 0.135, 0.25, asa, 'wing');
    h.pair(0.575, 0.733, 0.298, 0.25, 0.085, 0.16, asa, 'wing');

    // A raiz comum fica enterrada na gola; os pescoços se separam acima dela.
    h.box(0, 0.56, -0.185, 0.82, 0.28, 0.53, crina, 'head');
    for (const lado of [-1, 1]) {
      const x = lado * 0.295;
      const y = lado < 0 ? 1.11 : 1.04;
      const z = lado < 0 ? -0.28 : -0.45;

      h.box(x, y - 0.265, z + 0.145, 0.29, 0.51, 0.32, crina, 'head');
      h.box(x, y - 0.103, z - 0.12, 0.39, 0.225, 0.37, focinho, 'head');
      h.box(x, y + 0.025, z, 0.49, 0.32, 0.48, franja, 'head');
      h.box(x - lado * 0.112, y + 0.23, z + 0.09, 0.095, 0.22, 0.13, crina, 'head');
      h.box(x + lado * 0.20, y + 0.278, z + 0.16, 0.105, 0.27, 0.15, crina, 'head');
    }
    h.box(-0.295, 0.978, -0.582, 0.25, 0.105, 0.054, boca, 'head');
  },
};

// #635 Hydreigon — cabeça alta, duas nos braços, três lâminas alares por lado.
const HYDREIGON: SpeciesArt = {
  build(h) {
    const pele = '#4d79a4';
    const focinho = '#608ab2';
    const crina = '#4b4443';
    const asa = '#39363e';
    const gola = '#a34d7f';
    const ventre = '#87375e';
    const olhos = '#a14d68';
    const boca = '#63364f';

    // As pernas pontudas ficam recolhidas no tronco; só a cauda desce até a base.
    h.box(0, 1.115, 0.08, 0.59, 0.74, 0.49, pele, 'body');
    h.box(0, 1.07, -0.163, 0.31, 0.60, 0.12, ventre, 'body');
    h.pair(0.253, 0.73, -0.04, 0.15, 0.48, 0.21, pele, 'body');
    h.box(0, 1.414, -0.011, 1.03, 0.34, 0.60, crina, 'body');

    h.box(0, 0.58, 0.143, 0.28, 0.67, 0.29, pele, 'tail');
    h.box(0, 0.498, 0.021, 0.205, 0.64, 0.14, ventre, 'tail');
    h.box(0.08, 0.192, 0.322, 0.152, 0.384, 0.22, crina, 'tail');

    // Cada raiz sustenta uma lâmina ascendente em dois degraus e duas mais
    // horizontais, com vãos entre as pontas.
    h.pair(0.282, 1.547, 0.25, 0.28, 0.40, 0.23, asa, 'wing');
    h.pair(0.457, 1.743, 0.342, 0.22, 0.28, 0.16, asa, 'wing');
    h.pair(0.574, 1.906, 0.402, 0.19, 0.24, 0.13, asa, 'wing');
    h.pair(0.568, 1.538, 0.42, 0.51, 0.11, 0.20, asa, 'wing');
    h.pair(0.518, 1.307, 0.284, 0.43, 0.11, 0.17, asa, 'wing');

    // As duas cabeças menores são extremidades dos braços. A linha magenta
    // sob o focinho é a boca; os olhos ficam reservados à cabeça principal.
    h.pair(0.539, 1.278, -0.414, 0.334, 0.26, 0.34, focinho, 'body');
    h.pair(0.545, 1.227, -0.579, 0.212, 0.092, 0.051, boca, 'body');

    // A juba magenta enquadra a face azul acima e dos lados.
    h.box(0, 1.763, -0.224, 0.23, 0.59, 0.20, gola, 'head');
    h.pair(0.226, 1.769, -0.246, 0.27, 0.32, 0.17, gola, 'head');
    h.box(0, 1.658, -0.368, 0.465, 0.39, 0.34, pele, 'head');
    h.box(0, 1.59, -0.529, 0.32, 0.25, 0.245, focinho, 'head');
    h.box(0, 1.531, -0.642, 0.22, 0.103, 0.05, boca, 'head');
    h.pair(0.196, 1.746, -0.521, 0.095, 0.078, 0.095, olhos, 'head');
  },
};

export const ART_B20: Readonly<Record<number, SpeciesArt>> = {
  633: DEINO,
  634: ZWEILOUS,
  635: HYDREIGON,
};
