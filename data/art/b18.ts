// Arte voxel autoral do lote B18 (#0557–#0587).
// Formas de Unova; fichas em /tmp/opencode/refs/{zorua,zoroark}.json.
// Y para cima, frente em -Z. A normalização ajusta as proporções ao porte.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #570 Zorua — raposinha de cabeça grande, quatro patas curtas e topete em chama.
const ZORUA: SpeciesArt = {
  build(h) {
    const pelo = '#59576c';
    const dorso = '#4c4a60';
    const gola = '#343040';
    const rubro = '#aa3945';
    const iris = '#57beb9';

    h.box(0, 0.41, 0.06, 0.49, 0.44, 0.79, dorso, 'body');
    h.box(0, 0.48, -0.23, 0.68, 0.38, 0.38, gola, 'body');
    h.pair(0.39, 0.53, -0.17, 0.23, 0.14, 0.26, gola, 'body');

    // O centro das pontas rubras acompanha o da respectiva perna
    // para manter as quatro patas inteiras nos pivôs dianteiros/traseiros.
    h.pair(0.18, 0.22, -0.26, 0.18, 0.30, 0.22, pelo, 'limb');
    h.pair(0.18, 0.07, -0.28, 0.19, 0.14, 0.23, rubro, 'limb');
    h.pair(0.19, 0.24, 0.31, 0.22, 0.34, 0.26, dorso, 'limb');
    h.pair(0.19, 0.07, 0.29, 0.20, 0.14, 0.23, rubro, 'limb');

    // Focinho curto em cunha e tufos das bochechas voltados para trás,
    // por cima das pontas escuras da gola.
    h.box(0, 0.73, -0.36, 0.72, 0.45, 0.51, pelo, 'head');
    h.box(0, 0.565, -0.607, 0.37, 0.14, 0.27, pelo, 'head');
    h.pair(0.437, 0.62, -0.36, 0.30, 0.13, 0.28, pelo, 'head');
    // Dois olhos turquesa e duas pintas rubras isoladas acima deles.
    h.pair(0.27, 0.68, -0.612, 0.16, 0.14, 0.117, iris, 'head');
    h.pair(0.26, 0.82, -0.618, 0.10, 0.08, 0.06, rubro, 'head');

    // Orelhas baixas e abertas para fora; entre elas, a chama rubra
    // se ergue bem acima da cabeça e curva-se para trás.
    h.pair(0.322, 0.925, -0.29, 0.31, 0.26, 0.26, pelo, 'head');
    h.pair(0.475, 1.039, -0.20, 0.19, 0.17, 0.17, pelo, 'head');
    h.box(0, 1.01, -0.475, 0.38, 0.22, 0.34, rubro, 'head');
    h.box(0.035, 1.15, -0.39, 0.29, 0.29, 0.29, rubro, 'head');
    h.box(0.10, 1.31, -0.265, 0.14, 0.24, 0.22, rubro, 'head');

    // A cauda toma volume desde a garupa e afina num degrau curto.
    h.box(0.045, 0.47, 0.41, 0.32, 0.26, 0.30, dorso, 'tail');
    h.box(0.11, 0.58, 0.59, 0.42, 0.43, 0.43, dorso, 'tail');
    h.box(0.18, 0.83, 0.76, 0.24, 0.25, 0.23, pelo, 'tail');
  },
};

// #571 Zoroark — bípede agachado, de focinho estreito e juba comprida amarrada.
const ZOROARK: SpeciesArt = {
  build(h) {
    const pelo = '#575461';
    const escuro = '#393343';
    const carmim = '#a43240';
    const garra = '#b14849';
    const iris = '#74d6cb';
    const no = '#41aaa9';

    h.box(0, 0.96, 0.055, 0.49, 0.61, 0.47, pelo, 'body');
    h.box(0, 1.19, -0.17, 0.56, 0.39, 0.49, escuro, 'body');

    // Coxas abertas e adiantadas, jarretes recuados e garras à frente.
    // Ambas as peças inferiores ficam no mesmo grupo da coxa correspondente.
    h.pair(0.30, 0.51, -0.14, 0.35, 0.57, 0.40, pelo, 'limb');
    h.pair(0.43, 0.19, 0.025, 0.25, 0.38, 0.32, escuro, 'limb');
    h.pair(0.44, 0.07, -0.153, 0.22, 0.14, 0.17, garra, 'limb');

    // Mãos compridas a meia altura, soltas do chão e unidas aos antebraços.
    h.pair(0.34, 1.13, -0.12, 0.23, 0.32, 0.30, pelo, 'limb');
    h.box(-0.49, 0.93, -0.26, 0.25, 0.30, 0.30, pelo, 'limb');
    h.box(-0.59, 0.79, -0.34, 0.19, 0.15, 0.22, garra, 'limb');
    h.box(0.49, 1.01, -0.24, 0.25, 0.28, 0.30, pelo, 'limb');
    h.box(0.59, 0.90, -0.32, 0.19, 0.15, 0.22, garra, 'limb');

    // Máscara estreita junto ao focinho, com o turquesa contornado de vermelho.
    h.box(0, 1.43, -0.37, 0.46, 0.35, 0.43, pelo, 'head');
    h.box(0, 1.29, -0.596, 0.26, 0.135, 0.30, pelo, 'head');
    h.pair(0.245, 1.62, -0.37, 0.15, 0.32, 0.18, pelo, 'head');
    h.pair(0.215, 1.43, -0.557, 0.115, 0.085, 0.10, carmim, 'head');
    h.pair(0.245, 1.42, -0.585, 0.055, 0.045, 0.065, iris, 'head');

    // A franja acompanha a cabeça; a longa juba fica junto do torso.
    // O volume se abre para trás e afina nas mechas escuras e na presilha.
    h.box(0, 1.61, -0.23, 0.43, 0.27, 0.61, carmim, 'head');
    h.box(0, 1.49, 0.12, 0.64, 0.57, 0.70, carmim, 'body');
    h.box(0, 1.38, 0.47, 0.75, 0.43, 0.57, carmim, 'body');
    h.box(-0.20, 1.67, 0.66, 0.22, 0.23, 0.47, escuro, 'body');
    h.box(0, 1.065, 0.61, 0.46, 0.38, 0.38, escuro, 'body');
    h.box(0, 0.854, 0.67, 0.25, 0.24, 0.28, no, 'body');
    h.box(0, 0.68, 0.79, 0.44, 0.25, 0.43, escuro, 'body');
    h.box(0.09, 0.76, 0.99, 0.23, 0.18, 0.23, carmim, 'body');
  },
};

// #562 Yamask (Unova) — sombra de olho rubro com máscara dourada pendente.
const YAMASK: SpeciesArt = {
  build(h) {
    const capuz = '#4c494a';
    const sombra = '#2d333b';
    const dobra = '#5b5656';
    const rubro = '#ed6354';
    const pupila = '#282229';
    const ouro = '#f2cb72';
    const relevo = '#b78b42';

    // Os braços nascem no colar da sombra. As pontas espessas viram
    // para cima; a fita desce atrás da máscara e volta sob o queixo.
    h.box(0, 0.94, 0.05, 0.47, 0.35, 0.39, capuz, 'body');
    h.pair(0.31, 0.86, 0.02, 0.41, 0.15, 0.17, capuz, 'body');
    h.pair(0.55, 0.76, -0.035, 0.35, 0.17, 0.21, capuz, 'body');
    h.pair(0.71, 0.81, -0.075, 0.27, 0.234, 0.25, capuz, 'body');
    h.pair(0.72, 0.915, -0.11, 0.21, 0.135, 0.205, capuz, 'body');
    h.pair(0.668, 0.887, -0.193, 0.13, 0.133, 0.104, dobra, 'body');
    h.box(0.075, 0.55, 0.08, 0.19, 0.66, 0.20, sombra, 'body');
    h.box(0.065, 0.15, 0.036, 0.20, 0.23, 0.23, sombra, 'body');
    h.box(0.035, 0.10, -0.11, 0.18, 0.17, 0.22, sombra, 'body');

    // A máscara tem testa, queixo estreito, sulcos dos olhos e nariz em relevo.
    h.box(0.035, 0.38, -0.12, 0.40, 0.39, 0.17, ouro, 'body');
    h.box(0.035, 0.57, -0.105, 0.29, 0.15, 0.15, ouro, 'body');
    h.box(0.035, 0.20, -0.111, 0.28, 0.18, 0.16, ouro, 'body');
    h.box(-0.066, 0.435, -0.202, 0.11, 0.042, 0.035, relevo, 'body');
    h.box(0.136, 0.435, -0.202, 0.11, 0.042, 0.035, relevo, 'body');
    h.box(0.035, 0.365, -0.213, 0.063, 0.15, 0.055, relevo, 'body');
    h.box(0.035, 0.253, -0.194, 0.19, 0.027, 0.033, relevo, 'body');

    // O colar cobre a junta; olho e ponta do capuz acompanham a cabeça.
    h.box(0, 1.15, 0, 0.62, 0.46, 0.39, capuz, 'head');
    h.box(0, 1.005, -0.045, 0.47, 0.25, 0.35, capuz, 'head');
    h.box(0.024, 1.36, 0.045, 0.40, 0.27, 0.29, capuz, 'head');
    h.box(-0.015, 1.51, 0.08, 0.27, 0.20, 0.23, capuz, 'head');
    h.box(-0.127, 1.61, 0.078, 0.17, 0.13, 0.17, capuz, 'head');
    h.box(-0.029, 1.19, -0.194, 0.24, 0.26, 0.075, rubro, 'head');
    h.box(-0.029, 1.19, -0.194, 0.32, 0.18, 0.075, rubro, 'head');
    h.box(0.094, 1.101, -0.192, 0.09, 0.092, 0.075, rubro, 'head');
    h.box(-0.025, 1.204, -0.235, 0.053, 0.09, 0.035, pupila, 'head');
  },
};

// #563 Cofagrigus — sarcófago vertical com toucado azul e quatro mãos de sombra.
const COFAGRIGUS: SpeciesArt = {
  build(h) {
    const casco = '#a1713d';
    const ouro = '#e6b959';
    const tampa = '#f1d083';
    const azul = '#27788e';
    const face = '#302d33';
    const rubro = '#f57866';
    const dentes = '#fff3d8';
    const sombra = '#474b4a';

    h.box(0, 0.71, 0.086, 0.55, 1.15, 0.445, casco, 'body');
    h.box(0, 0.635, -0.182, 0.55, 0.91, 0.23, ouro, 'body');
    h.box(0, 0.64, -0.291, 0.31, 0.90, 0.095, tampa, 'body');
    h.box(0, 0.174, -0.016, 0.65, 0.136, 0.57, ouro, 'body');

    // O toucado envolve o pivô da face, que pode olhar sem girar a tampa.
    h.box(0, 1.192, -0.005, 0.86, 0.49, 0.54, azul, 'body');
    h.box(0, 1.411, -0.185, 0.21, 0.27, 0.21, azul, 'body');
    h.box(0, 1.15, -0.266, 0.845, 0.135, 0.077, ouro, 'body');
    h.box(0, 1.211, -0.251, 0.54, 0.235, 0.20, face, 'head');
    h.box(0, 1.34, -0.301, 0.20, 0.17, 0.12, ouro, 'head');
    h.pair(0.146, 1.229, -0.347, 0.113, 0.099, 0.038, rubro, 'head');
    h.box(0, 1.093, -0.323, 0.26, 0.087, 0.073, dentes, 'head');

    // Cada punho emerge pela lateral e abre em palma com dedos separados.
    // Os quatro braços são sombra ligada ao casco; não usam a passada de pernas.
    h.pair(0.46, 1.027, 0.105, 0.40, 0.108, 0.16, sombra, 'body');
    h.pair(0.707, 1.221, 0.10, 0.27, 0.335, 0.19, sombra, 'body');
    h.pair(0.652, 1.501, 0.105, 0.084, 0.291, 0.125, sombra, 'body');
    h.pair(0.799, 1.514, 0.092, 0.083, 0.292, 0.132, sombra, 'body');
    h.pair(0.916, 1.347, 0.109, 0.196, 0.09, 0.128, sombra, 'body');
    h.pair(0.443, 0.476, 0.132, 0.36, 0.095, 0.144, sombra, 'body');
    h.pair(0.692, 0.336, 0.128, 0.337, 0.245, 0.182, sombra, 'body');
    h.pair(0.792, 0.200, 0.111, 0.094, 0.268, 0.126, sombra, 'body');
    h.pair(0.923, 0.321, 0.112, 0.228, 0.087, 0.133, sombra, 'body');
  },
};

// #587 Emolga — esquilo em planeio, com patágios amarelos e cauda escura em lâmina.
const EMOLGA: SpeciesArt = {
  build(h) {
    const escuro = '#3e3940';
    const marfim = '#f5f2eb';
    const marca = '#ffdb59';
    const membrana = '#f5cc41';
    const olho = '#322c34';
    const boca = '#915461';
    const pe = '#d9d4db';

    h.box(0, 0.444, 0.018, 0.56, 0.565, 0.44, escuro, 'body');
    h.box(0, 0.425, -0.169, 0.48, 0.48, 0.215, marfim, 'body');
    h.pair(0.168, 0.14, -0.005, 0.155, 0.18, 0.24, pe, 'limb');

    // O branco da face deixa à vista a borda e a franja da máscara escura.
    h.box(0, 0.882, -0.10, 0.73, 0.49, 0.49, escuro, 'head');
    h.box(0, 0.885, -0.348, 0.615, 0.31, 0.14, marfim, 'head');
    h.box(0, 0.760, -0.34, 0.52, 0.155, 0.16, marfim, 'head');
    h.box(-0.04, 1.055, -0.341, 0.175, 0.092, 0.16, escuro, 'head');
    h.pair(0.143, 0.931, -0.413, 0.097, 0.133, 0.039, olho, 'head');
    h.pair(0.243, 0.812, -0.415, 0.124, 0.108, 0.039, marca, 'head');
    h.box(0, 0.797, -0.422, 0.126, 0.058, 0.028, boca, 'head');
    h.pair(0.249, 1.119, -0.012, 0.303, 0.26, 0.25, escuro, 'head');
    h.pair(0.309, 1.228, 0.005, 0.235, 0.173, 0.22, escuro, 'head');
    h.pair(0.303, 1.19, -0.116, 0.164, 0.175, 0.053, marca, 'head');

    // Cada patágio e sua mão clara usam o mesmo pivô, enterrado no ombro.
    h.pair(0.410, 0.463, 0.005, 0.45, 0.42, 0.211, membrana, 'wing');
    h.pair(0.611, 0.568, 0.035, 0.275, 0.312, 0.204, membrana, 'wing');
    h.pair(0.451, 0.686, -0.021, 0.59, 0.12, 0.206, marfim, 'wing');

    // A lâmina sobe na diagonal para trás; as pontas deixam um recorte.
    h.box(0.06, 0.33, 0.231, 0.27, 0.19, 0.41, escuro, 'tail');
    h.box(0.20, 0.395, 0.470, 0.34, 0.14, 0.35, escuro, 'tail');
    h.box(0.37, 0.485, 0.627, 0.41, 0.156, 0.34, escuro, 'tail');
    h.box(0.56, 0.590, 0.776, 0.35, 0.13, 0.20, escuro, 'tail');
    h.box(0.623, 0.485, 0.603, 0.21, 0.098, 0.10, escuro, 'tail');
  },
};

export const ART_B18: Readonly<Record<number, SpeciesArt>> = {
  562: YAMASK,
  563: COFAGRIGUS,
  570: ZORUA,
  571: ZOROARK,
  587: EMOLGA,
};
