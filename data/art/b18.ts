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
    const ouroClaro = '#f8dc93';
    const ouroEscuro = '#d9a94f';
    const relevo = '#4a2f0e';

    // Braços finos e longos DESCENDO em degraus para fora da base do capuz,
    // bem afastados da máscara: punhos bulbosos na altura do meio da máscara
    // com nódulo de dedos enrolados à frente, nunca asas horizontais.
    h.pair(0.30, 0.66, 0.02, 0.22, 0.09, 0.15, capuz, 'body');
    h.pair(0.50, 0.56, 0.01, 0.22, 0.08, 0.13, capuz, 'body');
    h.pair(0.66, 0.44, 0.01, 0.17, 0.17, 0.18, capuz, 'body');
    h.pair(0.70, 0.36, -0.06, 0.10, 0.10, 0.10, dobra, 'body');

    // A fita escura é a ÚNICA ligação capuz–máscara, deslocada à direita
    // dela: atravessa o vão escuro entre os dois, desce por trás do oval
    // (de costas, a faixa visível) e enrola a ponta sob o queixo.
    h.box(0.08, 0.59, -0.02, 0.11, 0.20, 0.10, sombra, 'body');
    h.box(0.08, 0.28, 0.03, 0.12, 0.44, 0.10, sombra, 'body');
    h.box(0.02, 0.03, -0.06, 0.16, 0.08, 0.16, sombra, 'body');

    // A máscara é um objeto-oval separado, projetado à frente: cinco degraus
    // (0.20/0.30/0.36/0.34/0.26) mais largos em cima, afinando no queixo, com
    // o topo (y≈0,55) ABAIXO da base do capuz (y≈0,61) — o vão escuro entre
    // eles só é atravessado pela fita, para não ler como ventre/corpo.
    h.box(0, 0.095, -0.10, 0.20, 0.15, 0.13, ouroEscuro, 'body');
    h.box(0, 0.205, -0.10, 0.30, 0.13, 0.13, ouro, 'body');
    h.box(0, 0.315, -0.10, 0.36, 0.13, 0.13, ouroClaro, 'body');
    h.box(0, 0.42, -0.10, 0.34, 0.12, 0.13, ouro, 'body');
    h.box(0, 0.50, -0.10, 0.26, 0.10, 0.13, ouroEscuro, 'body');

    // Rosto gravado bem escuro e espesso na face frontal da máscara:
    // olhos fechados, nariz comprido no centro e boca horizontal pequena.
    h.pair(0.095, 0.39, -0.175, 0.12, 0.05, 0.04, relevo, 'body');
    h.box(0, 0.27, -0.175, 0.06, 0.16, 0.04, relevo, 'body');
    h.box(0, 0.16, -0.175, 0.15, 0.05, 0.04, relevo, 'body');

    // O capuz é uma lágrima de base larga que afina rápido e enrola a
    // ponta em gancho para a esquerda — não uma coluna nem um bico.
    h.box(0.02, 0.75, 0.03, 0.46, 0.28, 0.34, capuz, 'head');
    h.box(0.01, 0.94, 0.055, 0.34, 0.20, 0.30, capuz, 'head');
    h.box(-0.03, 1.09, 0.065, 0.26, 0.16, 0.26, capuz, 'head');
    h.box(-0.115, 1.165, 0.06, 0.15, 0.15, 0.22, capuz, 'head');
    h.box(-0.195, 1.20, 0.05, 0.10, 0.11, 0.18, capuz, 'head');

    // Um olho rubro grande e redondo na frente do capuz: cruz de degraus
    // (~0,28 × ~0,24) com pupila escura deslocada para dentro e para cima.
    h.box(0.03, 0.88, -0.155, 0.28, 0.17, 0.06, rubro, 'head');
    h.box(0.03, 0.88, -0.15, 0.19, 0.24, 0.06, rubro, 'head');
    h.box(0.015, 0.905, -0.185, 0.06, 0.09, 0.035, pupila, 'head');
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

    // O casco alarga nos ombros e afunila em degraus até a base curta,
    // sem a tábua retangular que antes servia de pedestal.
    h.box(0, 0.84, 0.07, 0.48, 1.30, 0.42, casco, 'body');
    h.box(0, 1.05, -0.14, 0.64, 0.64, 0.20, ouro, 'body');
    h.box(0, 0.49, -0.245, 0.34, 0.64, 0.10, tampa, 'body');
    h.box(0, 0.11, -0.01, 0.40, 0.22, 0.44, ouro, 'body');

    // Toucado largo com medalhão dourado na testa; a face escura avança
    // sobre ele para que os olhos e o sorriso branco tenham contraste.
    h.box(0, 1.35, -0.01, 0.82, 0.38, 0.48, azul, 'body');
    h.box(0, 1.39, -0.275, 0.20, 0.16, 0.10, ouro, 'body');
    h.box(0, 1.20, -0.28, 0.48, 0.25, 0.12, face, 'head');
    h.pair(0.135, 1.20, -0.35, 0.11, 0.085, 0.06, rubro, 'head');
    h.box(0, 1.095, -0.35, 0.30, 0.085, 0.05, dentes, 'head');

    // Cada braço vira uma palma larga com três dedos escalonados em leque.
    // Há um par alto e um par baixo, todos ligados ao casco.
    h.box(0.37, 1.10, 0.11, 0.30, 0.06, 0.15, sombra, 'body');
    h.box(0.52, 1.20, 0.10, 0.22, 0.18, 0.16, sombra, 'body');
    h.box(0.47, 1.485, 0.10, 0.06, 0.41, 0.14, sombra, 'body');
    h.box(0.55, 1.44, 0.10, 0.06, 0.32, 0.14, sombra, 'body');
    h.box(0.635, 1.39, 0.10, 0.06, 0.22, 0.14, sombra, 'body');
    h.box(-0.39, 1.02, 0.12, 0.32, 0.06, 0.15, sombra, 'body');
    h.box(-0.55, 1.12, 0.11, 0.22, 0.16, 0.16, sombra, 'body');
    h.box(-0.48, 1.32, 0.11, 0.06, 0.30, 0.14, sombra, 'body');
    h.box(-0.56, 1.29, 0.11, 0.06, 0.26, 0.14, sombra, 'body');
    h.box(-0.635, 1.25, 0.11, 0.06, 0.20, 0.14, sombra, 'body');
    h.box(0.37, 0.57, 0.11, 0.30, 0.07, 0.15, sombra, 'body');
    h.box(0.52, 0.47, 0.10, 0.22, 0.15, 0.16, sombra, 'body');
    h.box(0.45, 0.27, 0.10, 0.06, 0.34, 0.14, sombra, 'body');
    h.box(0.54, 0.29, 0.10, 0.06, 0.28, 0.14, sombra, 'body');
    h.box(0.635, 0.32, 0.10, 0.06, 0.20, 0.14, sombra, 'body');
    h.box(-0.38, 0.53, 0.12, 0.32, 0.08, 0.15, sombra, 'body');
    h.box(-0.535, 0.42, 0.11, 0.22, 0.16, 0.16, sombra, 'body');
    h.box(-0.455, 0.23, 0.11, 0.06, 0.26, 0.14, sombra, 'body');
    h.box(-0.545, 0.25, 0.11, 0.06, 0.24, 0.14, sombra, 'body');
    h.box(-0.625, 0.28, 0.11, 0.06, 0.20, 0.14, sombra, 'body');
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
