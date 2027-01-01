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

    // Tronco erguido sobre quatro colunas azuis separadas em duas fileiras.
    h.box(0, 0.34, 0.15, 0.64, 0.34, 0.62, pele, 'body');
    h.pair(0.25, 0.17, -0.13, 0.19, 0.34, 0.24, pele, 'limb');
    h.pair(0.28, 0.18, 0.36, 0.20, 0.36, 0.25, pele, 'limb');

    // Gola escura arrepiada sobre o dorso, com pintas visíveis de frente e de lado.
    h.box(0, 0.47, -0.03, 0.68, 0.30, 0.50, crina, 'body');
    h.pair(0.30, 0.51, 0.02, 0.24, 0.16, 0.36, crina, 'body');
    h.pair(0.25, 0.39, -0.23, 0.15, 0.14, 0.20, crina, 'body');
    h.box(0.145, 0.455, -0.298, 0.09, 0.075, 0.04, pintas, 'body');
    h.box(-0.175, 0.49, -0.288, 0.065, 0.06, 0.04, pintas, 'body');
    h.pair(0.355, 0.455, 0.01, 0.04, 0.07, 0.085, pintas, 'body');
    h.box(0, 0.39, 0.50, 0.19, 0.14, 0.22, pele, 'tail');
    h.box(0, 0.43, 0.60, 0.11, 0.08, 0.14, pele, 'tail');

    // Dois segmentos de pescoço avançam para a frente antes da cabeça grande.
    h.box(0, 0.60, -0.15, 0.28, 0.46, 0.30, crina, 'head');
    h.box(0, 0.78, -0.29, 0.30, 0.42, 0.32, crina, 'head');
    h.box(0, 0.94, -0.42, 0.56, 0.36, 0.42, crina, 'head');

    // O focinho azul projeta-se bem além da franja; os olhos continuam cobertos.
    h.box(0, 0.78, -0.58, 0.43, 0.24, 0.28, focinho, 'head');
    h.box(0, 0.69, -0.68, 0.32, 0.22, 0.20, focinho, 'head');
    h.box(0, 0.645, -0.79, 0.24, 0.052, 0.055, boca, 'head');
    h.box(0, 0.90, -0.64, 0.57, 0.22, 0.22, franja, 'head');
    h.pair(0.17, 0.86, -0.66, 0.14, 0.12, 0.16, franja, 'head');
    h.box(0, 0.86, -0.665, 0.12, 0.12, 0.15, franja, 'head');

    // Um único tufo alto, escalonado para trás como a ponta varrida da referência.
    h.box(0, 1.06, -0.29, 0.22, 0.18, 0.22, crina, 'head');
    h.box(0, 1.16, -0.18, 0.14, 0.16, 0.16, crina, 'head');
    h.box(0, 1.26, -0.06, 0.085, 0.12, 0.10, crina, 'head');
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

    h.box(0, 0.35, 0.14, 0.82, 0.46, 0.76, pele, 'body');
    h.pair(0.31, 0.29, -0.12, 0.20, 0.22, 0.30, faixa, 'body');
    h.box(0, 0.53, -0.02, 0.74, 0.26, 0.55, crina, 'body');
    h.box(0, 0.35, 0.59, 0.21, 0.17, 0.24, pele, 'tail');

    // Quatro apoios robustos, com garras claras voltadas para a frente.
    h.pair(0.38, 0.20, -0.16, 0.27, 0.40, 0.29, pele, 'limb');
    h.pair(0.41, 0.21, 0.38, 0.28, 0.42, 0.30, pele, 'limb');
    h.pair(0.41, 0.05, -0.325, 0.15, 0.10, 0.11, garras, 'limb');
    h.pair(0.44, 0.05, 0.215, 0.15, 0.10, 0.11, garras, 'limb');

    // Uma única lâmina vestigial por lado, fina e baixa atrás dos pescoços.
    h.pair(0.40, 0.66, 0.25, 0.52, 0.09, 0.17, asa, 'wing');

    // A gola comum fica baixa; cada pescoço sobe em dois segmentos independentes.
    h.box(0, 0.64, -0.10, 0.68, 0.28, 0.45, crina, 'head');
    for (const lado of [-1, 1]) {
      const x = lado * 0.34;
      const alto = lado < 0 ? 0.03 : 0;
      const desvio = lado < 0 ? -0.035 : 0.035;

      h.box(lado * 0.20, 0.78 + alto * 0.35, -0.12 + desvio * 0.4, 0.22, 0.42, 0.26, crina, 'head');
      h.box(lado * 0.30, 1.00 + alto * 0.65, -0.22 + desvio, 0.23, 0.40, 0.27, crina, 'head');
      h.box(x, 1.20 + alto, -0.33 + desvio, 0.42, 0.34, 0.40, franja, 'head');
      h.box(x, 1.11 + alto, -0.52 + desvio, 0.33, 0.18, 0.23, focinho, 'head');
      h.box(x, 1.055 + alto, -0.645 + desvio, lado < 0 ? 0.24 : 0.20, lado < 0 ? 0.14 : 0.055, 0.045, boca, 'head');
      h.box(x - lado * 0.12, 1.43 + alto, -0.28 + desvio, 0.09, 0.25, 0.12, crina, 'head');
      h.box(x + lado * 0.13, 1.46 + alto, -0.20 + desvio, 0.10, 0.28, 0.13, crina, 'head');
    }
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

    // O tronco fica curto e inclinado para a frente; as pernas são apenas
    // dois apêndices recolhidos, muito acima da ponta da cauda.
    h.box(0, 1.00, 0.02, 0.48, 0.46, 0.50, pele, 'body');
    h.box(0, 0.84, 0.00, 0.18, 0.82, 0.10, ventre, 'body');
    h.pair(0.16, 0.69, -0.03, 0.13, 0.30, 0.17, pele, 'body');
    h.box(0, 1.34, 0.17, 0.86, 0.82, 0.50, crina, 'body');

    // Cauda comprida e estreita até o chão, com a ponta escura quebrada para trás.
    h.box(0, 0.43, 0.16, 0.21, 0.86, 0.24, pele, 'tail');
    h.box(0.04, 0.17, 0.29, 0.16, 0.34, 0.20, crina, 'tail');

    // Os braços escuros avançam em profundidade, não como braços humanos
    // abertos. Cada mão é uma cabeça azul alongada, com boca aberta em magenta.
    h.pair(0.40, 1.10, -0.18, 0.24, 0.14, 0.50, crina, 'body');
    h.pair(0.55, 1.12, -0.31, 0.30, 0.28, 0.30, focinho, 'body');
    h.pair(0.56, 1.04, -0.49, 0.25, 0.17, 0.20, focinho, 'body');
    h.pair(0.56, 0.985, -0.605, 0.21, 0.11, 0.045, boca, 'body');

    // Uma raiz estreita fica escondida na capa dorsal e sustenta as três
    // lâminas escuras de cada lado, escalonadas em altura e profundidade.
    h.pair(0.31, 1.58, 0.44, 0.24, 0.82, 0.16, crina, 'wing');
    h.pair(0.62, 1.32, 0.42, 0.52, 0.11, 0.16, asa, 'wing');
    h.pair(0.66, 1.62, 0.46, 0.56, 0.11, 0.16, asa, 'wing');
    h.pair(0.64, 1.86, 0.45, 0.50, 0.14, 0.16, asa, 'wing');

    // A cabeça principal avança à frente da capa escura; só ela tem olhos.
    // A placa magenta larga forma a moldura sem virar uma coroa humana.
    h.box(0, 1.66, -0.01, 0.58, 0.40, 0.15, gola, 'head');
    h.box(0, 1.80, 0.00, 0.16, 0.34, 0.14, gola, 'head');
    h.box(0, 1.58, -0.20, 0.42, 0.34, 0.34, pele, 'head');
    h.box(0, 1.48, -0.43, 0.30, 0.22, 0.24, focinho, 'head');
    h.box(0, 1.405, -0.565, 0.23, 0.10, 0.05, boca, 'head');
    h.pair(0.14, 1.65, -0.39, 0.085, 0.07, 0.055, olhos, 'head');
  },
};

export const ART_B20: Readonly<Record<number, SpeciesArt>> = {
  633: DEINO,
  634: ZWEILOUS,
  635: HYDREIGON,
};
