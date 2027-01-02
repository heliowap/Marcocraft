// Arte voxel autoral do lote B11 (#0320–#0353).
// Y para cima, frente em -Z. As caixas descrevem proporções; o porte vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #322 Numel — camelozinho amarelo-ouro de manto verde no dorso e mufla creme saliente.
const NUMEL: SpeciesArt = {
  build(h) {
    const pele = '#f2d275';
    const peleClara = '#f7dc8c';
    const creme = '#f6e8b8';
    const verde = '#6cb868';
    const anel = '#8a5a34';
    const olho = '#26201c';
    const brilho = '#ffffff';
    const boca = '#9c6860';

    // Tronco arredondado e a camisa verde que cobre o topo do lombo e bordas dos flancos.
    h.box(0, 0.44, 0.08, 0.66, 0.40, 0.64, pele, 'body');
    h.box(0, 0.58, 0.12, 0.56, 0.30, 0.56, peleClara, 'body');
    h.box(0, 0.67, 0.12, 0.64, 0.18, 0.52, verde, 'body');
    h.box(0, 0.73, 0.12, 0.44, 0.12, 0.40, verde, 'body');
    h.pair(0.29, 0.30, -0.02, 0.12, 0.20, 0.34, creme, 'body');
    h.box(0, 0.34, -0.25, 0.42, 0.22, 0.16, creme, 'body');

    // Quatro patas curtas no chão (LDM/RDM, minY = 0).
    h.pair(0.27, 0.16, -0.11, 0.20, 0.32, 0.28, pele, 'limb');
    h.pair(0.27, 0.16, 0.11, 0.20, 0.32, 0.28, pele, 'limb');

    // Caudinha curta presa ao lombo.
    h.box(0, 0.44, 0.44, 0.16, 0.16, 0.20, pele, 'tail');

    // Cabeça com mufla creme grande à frente e olhos de anel marrom acima dela.
    h.box(0, 0.68, -0.24, 0.42, 0.34, 0.32, pele, 'head');
    h.box(0, 0.86, -0.26, 0.60, 0.38, 0.40, pele, 'head');
    h.pair(0.36, 0.83, -0.28, 0.23, 0.26, 0.34, pele, 'head');
    h.box(0, 0.75, -0.50, 0.52, 0.30, 0.28, creme, 'head');
    h.box(0, 0.73, -0.61, 0.40, 0.24, 0.20, creme, 'head');
    h.pair(0.15, 0.97, -0.44, 0.14, 0.14, 0.10, anel, 'head');
    h.pair(0.15, 0.97, -0.46, 0.10, 0.10, 0.10, olho, 'head');
    h.pair(0.14, 0.98, -0.48, 0.06, 0.06, 0.10, brilho, 'head');
    h.box(0, 0.69, -0.69, 0.16, 0.06, 0.08, boca, 'head');
    h.pair(0.20, 1.05, -0.22, 0.20, 0.20, 0.18, pele, 'head');
  },
};

// #323 Camerupt — camelo salmão-terracota com duas corcovas vulcânicas e anéis azuis.
const CAMERUPT: SpeciesArt = {
  build(h) {
    const pele = '#d98068';
    const peleEsc = '#c46c55';
    const focinho = '#b8b3ad';
    const pedraEsc = '#8f8a86';
    const pedra = '#aba59e';
    const lava = '#e05538';
    const azul = '#4aaad0';
    const chama = '#d9683c';
    const chamaClara = '#eb7f4a';
    const branco = '#f8f6f2';
    const olho = '#222024';
    const bocaEsc = '#5a3830';

    // Patas fortes e curtas no chão (LDM/RDM, minY = 0).
    h.pair(0.36, 0.27, -0.20, 0.28, 0.54, 0.34, pele, 'limb');
    h.pair(0.36, 0.27, 0.08, 0.28, 0.54, 0.34, pele, 'limb');

    // Corpo encorpado e peito saliente.
    h.box(0, 0.70, 0.02, 1.08, 0.68, 1.02, pele, 'body');
    h.box(0, 0.78, -0.44, 0.70, 0.50, 0.34, pele, 'body');

    // Duas corcovas vulcânicas (colar de rochas + chaminé cinza + boca de lava, maxY = 1,62).
    for (const zc of [-0.12, 0.30]) {
      h.box(0, 1.05, zc, 0.72, 0.22, 0.42, pedraEsc, 'body');
      h.box(0, 1.32, zc, 0.44, 0.44, 0.30, pedra, 'body');
      h.box(0, 1.55, zc, 0.36, 0.14, 0.22, lava, 'body');
    }

    // Três anéis azuis nos flancos, abaixo da linha das corcovas (largura máxima ±0,645).
    for (const zr of [-0.24, 0.02, 0.28]) {
      h.pair(0.56, 0.68, zr, 0.17, 0.30, 0.17, azul, 'body');
    }

    h.box(0, 0.70, 0.58, 0.18, 0.20, 0.24, peleEsc, 'tail');

    // Cabeça com focinho cinza-pedra, olhos brancos e juba de chamas pontudas.
    h.box(0, 0.98, -0.62, 0.62, 0.46, 0.42, pele, 'head');
    h.box(0, 0.84, -0.85, 0.54, 0.30, 0.32, focinho, 'head');
    h.pair(0.18, 1.06, -0.80, 0.13, 0.13, 0.10, branco, 'head');
    h.pair(0.18, 1.06, -0.82, 0.07, 0.09, 0.10, olho, 'head');
    h.box(0, 0.78, -0.99, 0.30, 0.06, 0.08, bocaEsc, 'head');
    h.box(0, 1.23, -0.65, 0.52, 0.16, 0.26, chama, 'head');
    h.box(0, 1.37, -0.65, 0.18, 0.26, 0.20, chamaClara, 'head');
    h.pair(0.24, 1.33, -0.63, 0.16, 0.24, 0.20, chama, 'head');
  },
};

// #325 Spoink — porquinho cinza-prata esférico com grande pérola rosa e mola helicoidal.
const SPOINK: SpeciesArt = {
  build(h) {
    const pele = '#9a9aa0';
    const peleSombra = '#888890';
    const orelha = '#767680';
    const focinho = '#84818c';
    const mola = '#55555e';
    const molaEsc = '#484850';
    const perola = '#f4a8bc';
    const perolaClara = '#ffc2d2';
    const bochecha = '#f2b4c4';
    const olho = '#1c1c20';
    const brilho = '#ffffff';

    // Corpo esférico cinza (peito mais largo, base afinando para a mola).
    h.box(0, 0.48, 0.02, 0.64, 0.24, 0.56, peleSombra, 'body');
    h.box(0, 0.65, 0.02, 0.90, 0.32, 0.76, pele, 'body');
    h.pair(0.445, 0.62, -0.04, 0.12, 0.14, 0.22, pele, 'body');
    h.box(0, 0.80, 0.02, 0.74, 0.20, 0.64, pele, 'body');
    h.box(0, 0.21, 0.01, 0.14, 0.42, 0.16, molaEsc, 'body');

    // Mola helicoidal: três espiras largas com vãos livres ao redor da haste central.
    for (const ym of [0.41, 0.27, 0.13]) {
      h.pair(0.11, ym, -0.02, 0.20, 0.08, 0.28, mola, 'limb');
    }
    h.pair(0.11, 0.04, -0.02, 0.20, 0.08, 0.28, mola, 'limb');

    // Topo da cabeça fundido ao corpo, orelhas caídas e a ENORME pérola rosa (maxY = 1,23).
    h.box(0, 0.86, 0.02, 0.64, 0.22, 0.58, pele, 'head');
    h.box(0, 0.95, 0.02, 0.38, 0.08, 0.36, pele, 'head');
    h.pair(0.30, 0.92, 0.02, 0.16, 0.12, 0.20, orelha, 'head');
    h.box(0, 0.99, 0.02, 0.22, 0.08, 0.22, perola, 'head');
    h.box(0, 1.07, 0.02, 0.46, 0.22, 0.46, perola, 'head');
    h.box(0, 1.18, 0.02, 0.32, 0.10, 0.32, perolaClara, 'head');
    h.box(-0.11, 1.11, -0.19, 0.10, 0.10, 0.08, brilho, 'head');

    // Rosto: focinho arroxeado saliente com duas narinas, olhinhos pretos e bochechas rosas.
    h.box(0, 0.80, -0.32, 0.30, 0.18, 0.24, focinho, 'head');
    h.pair(0.07, 0.81, -0.42, 0.06, 0.08, 0.08, olho, 'head');
    h.pair(0.14, 0.93, -0.25, 0.08, 0.08, 0.10, olho, 'head');
    h.pair(0.25, 0.83, -0.26, 0.10, 0.06, 0.10, bochecha, 'head');
  },
};

// #326 Grumpig — porco psíquico bípede lilás e antracite, pérolas pretas e cauda espiral rosa.
const GRUMPIG: SpeciesArt = {
  build(h) {
    const lilas = '#cfaed2';
    const escuro = '#4c4c52';
    const perola = '#232328';
    const focinho = '#f2a8bc';
    const orelhaInt = '#7a7a7a';
    const cauda = '#efaec6';
    const branco = '#f8f8fb';
    const pupila = '#1e1e24';

    // Bacia/calça antracite e peito lilás (distribuição bicolor oficial).
    h.box(0, 0.68, 0.04, 0.80, 0.40, 0.58, escuro, 'body');
    h.box(0, 0.96, -0.04, 0.56, 0.44, 0.50, lilas, 'body');

    // Braços antracite abertos com mãos lilás (largura máxima exata ±0,655).
    h.pair(0.45, 0.94, -0.02, 0.32, 0.24, 0.32, escuro, 'body');
    h.pair(0.55, 0.88, -0.22, 0.21, 0.18, 0.22, lilas, 'body');

    // Pernas antracite grossas e pés lilás no chão (LDM/RDM, minY = 0).
    h.pair(0.26, 0.29, 0.02, 0.28, 0.58, 0.36, escuro, 'limb');
    h.pair(0.27, 0.06, -0.06, 0.30, 0.12, 0.44, lilas, 'limb');

    // Cauda em espiral rosa enrolada para cima atrás da garupa.
    h.box(0.24, 0.80, 0.34, 0.26, 0.16, 0.22, cauda, 'tail');
    h.box(0.42, 0.96, 0.38, 0.24, 0.32, 0.18, cauda, 'tail');
    h.box(0.34, 1.12, 0.40, 0.28, 0.14, 0.16, cauda, 'tail');
    h.box(0.23, 1.03, 0.40, 0.12, 0.16, 0.16, cauda, 'tail');

    // Cabeça lilás, orelhas pontudas escuras com interior cinza e duas pérolas na testa.
    h.box(0, 1.25, -0.04, 0.58, 0.36, 0.46, lilas, 'head');
    h.pair(0.28, 1.44, -0.02, 0.24, 0.34, 0.22, escuro, 'head');
    h.pair(0.33, 1.58, -0.02, 0.14, 0.14, 0.16, escuro, 'head');
    h.pair(0.28, 1.42, -0.11, 0.14, 0.22, 0.10, orelhaInt, 'head');
    h.pair(0.07, 1.44, -0.23, 0.11, 0.14, 0.12, perola, 'head');

    // Focinho rosa largo com narinas e olhos brancos com pupila preta.
    h.box(0, 1.14, -0.31, 0.38, 0.16, 0.22, focinho, 'head');
    h.pair(0.08, 1.14, -0.40, 0.06, 0.06, 0.08, pupila, 'head');
    h.pair(0.18, 1.29, -0.26, 0.11, 0.10, 0.10, branco, 'head');
    h.pair(0.18, 1.29, -0.29, 0.06, 0.08, 0.10, pupila, 'head');
  },
};

export const ART_B11: Record<number, SpeciesArt> = { 322: NUMEL, 323: CAMERUPT, 325: SPOINK, 326: GRUMPIG };
export default ART_B11;
