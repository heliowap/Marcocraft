// Arte voxel autoral do lote B25 (#0781–#0809).
// Y-up, frente em -Z, X à direita visto de frente.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

const POIPOLE: SpeciesArt = {
  build(h) {
    const roxo = '#504090';
    const roxoVivo = '#503090';
    const roxoEsc = '#302050';
    const lilas = '#7060a0';
    const antena = '#a898d0';
    const rosa = '#d04090';
    const rosaClaro = '#d070a0';
    const ciano = '#60e0e0';

    // Cabeça-capacete roxo-violeta grande com pontas laterais e chifre antena (maxY = 1.49)
    h.box(0, 1.12, 0, 0.72, 0.40, 0.54, roxo, 'head');
    h.box(0, 1.30, 0, 0.56, 0.20, 0.50, roxoVivo, 'head');
    h.pair(0.38, 1.12, 0, 0.18, 0.30, 0.46, roxo, 'head');
    h.box(0, 0.90, -0.02, 0.44, 0.24, 0.44, roxoEsc, 'head');
    h.box(0, 1.41, 0.02, 0.12, 0.16, 0.14, antena, 'head');
    h.pair(0.50, 1.20, 0.02, 0.19, 0.16, 0.18, lilas, 'head');

    // Faixa rosa no capacete, olhos em gota rosa com pupila escura e marcas ciano da face
    h.box(0, 1.27, -0.25, 0.50, 0.12, 0.12, rosa, 'head');
    h.box(0, 1.10, -0.25, 0.10, 0.32, 0.10, rosa, 'head');
    h.pair(0.20, 1.08, -0.26, 0.14, 0.18, 0.12, rosaClaro, 'head');
    h.pair(0.20, 1.07, -0.31, 0.06, 0.10, 0.10, roxoEsc, 'head');
    h.pair(0.12, 0.88, -0.24, 0.14, 0.08, 0.12, ciano, 'head');

    // Corpinho pequeno com losango rosa e braços curtos com garras rosas
    h.box(0, 0.64, 0.02, 0.34, 0.40, 0.30, roxoVivo, 'body');
    h.box(0, 0.62, -0.12, 0.20, 0.20, 0.12, rosa, 'body');
    h.pair(0.22, 0.62, 0.00, 0.22, 0.12, 0.14, roxo, 'body');
    h.pair(0.31, 0.56, -0.02, 0.10, 0.14, 0.12, rosa, 'body');

    // Pernas finas e pés com garras (limb só LDM/RDM, minY = 0 exato)
    h.pair(0.14, 0.28, 0.02, 0.14, 0.56, 0.14, roxo, 'limb');
    h.pair(0.16, 0.05, -0.05, 0.18, 0.10, 0.24, roxoEsc, 'limb');

    // Cauda de ferrão listrada roxo e rosa atrás
    h.box(0, 0.56, 0.22, 0.20, 0.20, 0.24, roxoVivo, 'tail');
    h.box(0, 0.46, 0.36, 0.16, 0.16, 0.20, rosa, 'tail');
    h.box(0, 0.38, 0.48, 0.10, 0.12, 0.16, roxoEsc, 'tail');
  },
};

const NAGANADEL: SpeciesArt = {
  build(h) {
    const indigo = '#402080';
    const indigoMid = '#303070';
    const asa = '#7060a0';
    const lavanda = '#d0c0e0';
    const lavandaMeio = '#a898c8';
    const rosa = '#d04090';

    // Cabeça de dragão-vespa com bico lavanda, olhos rosa e chifres curvos (maxY = 1.88)
    h.box(0, 1.54, -0.06, 0.40, 0.28, 0.34, indigo, 'head');
    h.box(0, 1.46, -0.32, 0.16, 0.14, 0.40, lavanda, 'head');
    h.pair(0.14, 1.58, -0.22, 0.10, 0.10, 0.12, rosa, 'head');
    h.pair(0.16, 1.71, -0.02, 0.12, 0.24, 0.12, asa, 'head');
    h.pair(0.24, 1.80, -0.03, 0.16, 0.16, 0.12, lavandaMeio, 'head');

    // Tórax esbelto e abdômen listrado roxo-índigo / rosa / lavanda
    h.box(0, 1.25, 0, 0.44, 0.40, 0.38, indigo, 'body');
    h.box(0, 0.90, 0.02, 0.56, 0.44, 0.44, indigoMid, 'body');
    h.box(0, 0.98, -0.17, 0.54, 0.08, 0.10, rosa, 'body');
    h.box(0, 0.86, -0.17, 0.54, 0.08, 0.10, lavanda, 'body');
    h.pair(0.28, 1.12, -0.14, 0.26, 0.12, 0.14, indigo, 'body');
    h.pair(0.36, 0.98, -0.15, 0.14, 0.28, 0.14, lavanda, 'body');

    // Pernas e garras inferiores em LDM/RDM no chão (minY = 0)
    h.pair(0.22, 0.38, 0.06, 0.16, 0.76, 0.16, indigoMid, 'limb');
    h.pair(0.22, 0.05, -0.02, 0.22, 0.10, 0.26, lavanda, 'limb');

    // Grandes asas abertas azul-violeta até ±0.735 com marcas rosas
    h.pair(0.30, 1.26, 0.12, 0.36, 0.28, 0.14, asa, 'wing');
    h.pair(0.57, 1.40, 0.12, 0.33, 0.24, 0.12, asa, 'wing');
    h.pair(0.42, 1.30, 0.04, 0.10, 0.10, 0.14, rosa, 'wing');

    // Grande ferrão-agulha lavanda com anel rosa descendo para trás e para baixo do abdômen
    h.box(0, 0.64, 0.16, 0.28, 0.28, 0.28, indigo, 'tail');
    h.box(0, 0.60, 0.28, 0.28, 0.10, 0.12, rosa, 'tail');
    h.box(-0.10, 0.44, 0.30, 0.24, 0.28, 0.22, lavanda, 'tail');
    h.box(-0.22, 0.22, 0.42, 0.16, 0.34, 0.18, lavanda, 'tail');
  },
};

const MELTAN: SpeciesArt = {
  build(h) {
    const ouroClaro = '#f0d090';
    const ouro = '#f0c060';
    const ouroEsc = '#d8a848';
    const bronze = '#907020';
    const prata = '#d0d0d0';
    const prataClara = '#e0e0e0';
    const prataSombra = '#b8b8b8';
    const metal = '#909090';

    // Porca hexagonal dourada de buraco ABERTO (moldura sem parede de fundo, maxY = 1.49)
    h.box(0, 1.41, -0.04, 0.68, 0.16, 0.30, ouroClaro, 'head');
    h.box(0, 0.75, -0.04, 0.68, 0.16, 0.30, ouroEsc, 'head');
    h.pair(0.37, 1.25, -0.04, 0.20, 0.28, 0.28, ouro, 'head');
    h.pair(0.37, 0.91, -0.04, 0.20, 0.28, 0.28, ouro, 'head');
    h.pair(0.38, 1.08, -0.04, 0.16, 0.32, 0.24, ouro, 'head');
    h.pair(0.50, 1.08, -0.05, 0.19, 0.30, 0.30, ouro, 'head');
    h.box(0, 0.86, 0.00, 0.16, 0.20, 0.10, bronze, 'head');

    // Único olhão escuro metálico recuado no furo, com íris de aço e brilho branco
    h.box(0, 1.04, -0.04, 0.32, 0.28, 0.20, '#303030', 'head');
    h.box(0, 1.04, -0.02, 0.36, 0.18, 0.20, '#404040', 'head');
    h.box(0, 1.03, -0.12, 0.20, 0.20, 0.12, '#606060', 'head');
    h.box(0, 1.09, -0.16, 0.08, 0.08, 0.10, '#f0f0f0', 'head');

    // Corpo de metal líquido prateado gotejante sob a porca
    h.box(0, 0.68, -0.02, 0.48, 0.24, 0.32, prata, 'body');
    h.box(0, 0.36, 0, 0.66, 0.52, 0.38, prata, 'body');
    h.box(0, 0.40, -0.16, 0.36, 0.24, 0.10, prataClara, 'body');
    h.pair(0.30, 0.20, 0.02, 0.18, 0.28, 0.30, prataSombra, 'body');
    h.box(0, 0.08, 0, 0.72, 0.16, 0.42, prata, 'body');

    // Pezinhos de metal no chão (LDM/RDM, minY = 0)
    h.pair(0.22, 0.08, -0.06, 0.22, 0.16, 0.28, metal, 'limb');

    // Fio elétrico avermelhado curvo saindo da lateral esquerda
    h.box(-0.34, 0.26, -0.04, 0.22, 0.10, 0.12, '#c85040', 'tail');
    h.box(-0.46, 0.21, -0.05, 0.16, 0.12, 0.12, '#c85040', 'tail');
    h.box(-0.50, 0.14, -0.06, 0.12, 0.14, 0.12, '#a03828', 'tail');
  },
};

const MELMETAL: SpeciesArt = {
  build(h) {
    const aco = '#808080';
    const acoClaro = '#b8b8b8';
    const prata = '#d0d0d0';
    const prataBrilho = '#e0e0e0';
    const escuro = '#303030';
    const junta = '#504040';
    const ouroClaro = '#f0d090';
    const ouro = '#f0c060';

    // Cabeça-porca hexagonal dourada pequena com olho escuro no furo aberto (maxY = 2.43)
    h.box(0, 2.39, -0.06, 0.36, 0.08, 0.26, ouroClaro, 'head');
    h.box(0, 2.09, -0.06, 0.36, 0.08, 0.26, ouro, 'head');
    h.pair(0.18, 2.24, -0.05, 0.12, 0.34, 0.26, ouro, 'head');
    h.box(0, 2.15, 0, 0.10, 0.22, 0.10, junta, 'head');
    h.box(0, 2.25, -0.08, 0.16, 0.16, 0.18, escuro, 'head');
    h.box(0, 2.27, -0.15, 0.05, 0.05, 0.08, prataBrilho, 'head');

    // Tronco de aço claro com gola dourada, porca no peito e quadril
    h.box(0, 2.00, -0.04, 0.56, 0.22, 0.36, ouro, 'body');
    h.box(0, 1.41, 0, 0.88, 1.10, 0.66, prata, 'body');
    h.box(0, 1.50, -0.31, 0.22, 0.22, 0.10, junta, 'body');
    h.box(0, 1.14, -0.31, 0.50, 0.24, 0.08, prataBrilho, 'body');
    h.box(0, 0.72, 0, 0.72, 0.40, 0.56, acoClaro, 'body');

    // Ombros de porca hexagonal gigantes com furo frontal
    h.pair(0.56, 1.96, 0.00, 0.44, 0.46, 0.54, aco, 'body');
    h.pair(0.56, 1.96, -0.25, 0.24, 0.24, 0.10, escuro, 'body');

    // Braços-cilindros e mãos-porca gigantescas até minX/maxX = ±0.935
    h.pair(0.66, 1.50, 0.00, 0.32, 0.60, 0.44, aco, 'body');
    h.pair(0.72, 1.16, 0.00, 0.30, 0.22, 0.40, junta, 'body');
    h.pair(0.78, 0.84, -0.02, 0.31, 0.58, 0.50, acoClaro, 'body');
    h.pair(0.78, 0.84, -0.25, 0.18, 0.22, 0.10, escuro, 'body');

    // Pernas curtas de aço e pés escuros (LDM/RDM, centro y < 0.923, minY = 0)
    h.pair(0.24, 0.40, 0.02, 0.26, 0.80, 0.38, prata, 'limb');
    h.pair(0.25, 0.06, -0.04, 0.32, 0.12, 0.48, escuro, 'limb');
  },
};

export const ART_B25: Readonly<Record<number, SpeciesArt>> = {
  803: POIPOLE,
  804: NAGANADEL,
  808: MELTAN,
  809: MELMETAL,
};
