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

// #557 Dwebble — caranguejo eremita de casco de pedra cinza facetado, corpo e
// pedúnculos oculares laranja-salmão com olhos pretos grandes e pinças desiguais.
const DWEBBLE: SpeciesArt = {
  build(h) {
    const laranja = '#ee9248';
    const laranjaClaro = '#f4a660';
    const laranjaEscuro = '#c8642c';
    const pedra = '#828282';
    const pedraClara = '#969696';
    const pedraEscura = '#666666';
    const olho = '#1c1820';

    // Casa-pedra mais compacta e inclinada no topo das costas (deixa a laranja dominar a frente):
    h.box(0, 0.85, 0.20, 0.82, 0.50, 0.56, pedra, 'body');            // x ±0,41, y 0,60..1,10, z -0,08..0,48
    h.box(0, 1.12, 0.26, 0.52, 0.18, 0.40, pedraClara, 'body');       // cume da rocha maxY = 1,21 EXATO (ov rocha Y 0,07, Z 0,34)
    h.box(0, 0.66, -0.06, 0.78, 0.12, 0.14, pedraEscura, 'body');     // borda escura inferior da rocha
    h.box(0.22, 0.92, -0.06, 0.10, 0.08, 0.08, '#c4c4bc', 'body');    // lasca mineral clara

    // Cabeça laranja redonda AVANÇADA na frente da rocha:
    h.box(0, 0.62, -0.16, 0.48, 0.30, 0.34, laranja, 'head');         // x ±0,24, y 0,47..0,77, z -0,33..0,01

    // Pedúnculos oculares laranja longos e separados com olhões pretos grandes e brilho:
    h.pair(0.13, 0.86, -0.24, 0.11, 0.32, 0.12, laranja, 'head');     // y 0,70..1,02 (ov head Y 0,07, Z 0,12)
    h.pair(0.13, 1.03, -0.25, 0.18, 0.24, 0.14, olho, 'head');        // olho z -0,32..-0,18 (frente -0,32 > pedra -0,08 → aparece por cima da rocha!)
    h.pair(0.11, 1.08, -0.30, 0.05, 0.07, 0.10, '#ffffff', 'head');   // brilho z -0,35..-0,25 (ov olho Z 0,07, frente -0,35)
    h.box(0, 0.56, -0.31, 0.06, 0.09, 0.10, '#5a2c18', 'head');       // boquinha "o" (y 0,515..0,605, abaixo dos olhos 0,91+)

    // Duas GRANDES PINÇAS À FRENTE projetadas para -Z (não braços laterais!) com garras pontiagudas para baixo:
    h.box(-0.32, 0.38, -0.38, 0.30, 0.30, 0.28, laranja, 'limb');     // palma da pinça x -0,47..-0,17, y 0,23..0,53 (ov head X 0,07, Y 0,06, Z 0,09!), z -0,52..-0,24
    h.box(0.32, 0.38, -0.38, 0.30, 0.30, 0.28, laranjaClaro, 'limb');
    h.box(-0.34, 0.15, -0.46, 0.16, 0.30, 0.18, laranjaEscuro, 'limb'); // ponta/garra da pinça minY = 0 (ov palma Y 0,07, Z 0,15)
    h.box(0.34, 0.15, -0.46, 0.16, 0.30, 0.18, laranjaEscuro, 'limb');
    h.box(-0.43, 0.22, -0.24, 0.13, 0.28, 0.18, laranjaEscuro, 'limb'); // patinha lateral externa até minX = -0,495 EXATO (ov palma X 0,105, Y 0,13, Z 0,09!)
    h.box(0.43, 0.22, -0.24, 0.13, 0.28, 0.18, laranjaEscuro, 'limb');  // maxX = +0,495 EXATO!
  },
};

// #558 Crustle — monólito rochoso estratificado com veio ocre-laranja, flanco
// direito escuro, olhos de anel amarelo sob o beiral e pinças de garras escuras.
const CRUSTLE: SpeciesArt = {
  build(h) {
    const sulco = '#3d332c';

    // Rocha imensa em lajes estratificadas; faixa laranja é a assinatura do casco.
    h.box(0, 0.68, -0.06, 0.96, 0.20, 0.72, '#6b5c4e', 'body');
    h.box(0, 0.84, -0.02, 1.12, 0.16, 0.84, '#574a3e', 'body');
    h.box(0, 0.96, -0.04, 1.18, 0.08, 0.86, '#e89c3c', 'body');
    h.box(0, 1.08, -0.02, 1.22, 0.20, 0.90, '#8d7d6b', 'body');
    h.box(-0.01, 1.24, 0.0, 1.26, 0.16, 0.94, '#6f6152', 'body');
    h.box(-0.02, 1.42, -0.02, 1.24, 0.22, 0.88, '#9c8c7a', 'body');
    h.box(0.02, 1.60, -0.02, 0.96, 0.20, 0.76, '#8d7d6b', 'body');
    h.box(0, 1.54, 0.38, 0.96, 0.14, 0.24, '#807161', 'body');
    h.box(-0.30, 1.64, -0.40, 0.12, 0.08, 0.06, '#c4b494', 'body');
    // Planos laterais angularados (direita muito mais escura como na arte oficial).
    h.box(0.57, 1.04, -0.04, 0.20, 0.88, 0.90, '#4e4239', 'body');
    h.box(-0.58, 1.06, -0.04, 0.18, 0.80, 0.88, '#7c6d5c', 'body');
    // Fendas e lascas claras nos estratos.
    h.box(-0.18, 1.44, -0.46, 0.28, 0.04, 0.05, sulco, 'body');
    h.box(0.24, 1.22, -0.47, 0.20, 0.04, 0.05, sulco, 'body');
    h.box(0.16, 1.38, -0.47, 0.10, 0.06, 0.05, '#cbbba0', 'body');
    h.box(-0.24, 1.09, -0.475, 0.14, 0.04, 0.05, sulco, 'body');

    // Face escura recuada sob a rocha com dois olhos amarelos de pupilas escuras.
    h.box(0, 0.44, -0.34, 0.44, 0.30, 0.22, '#382620', 'head');
    h.box(0, 0.36, -0.43, 0.30, 0.16, 0.12, '#a85038', 'head');
    h.box(0, 0.36, -0.49, 0.16, 0.04, 0.04, '#2a1c18', 'head');
    h.pair(0.11, 0.53, -0.46, 0.12, 0.12, 0.08, '#f0c040', 'head');
    h.pair(0.11, 0.53, -0.50, 0.06, 0.06, 0.04, '#241c18', 'head');

    // Pinças terracota com garras escuras pesadas e perninhas pontiagudas.
    h.box(-0.36, 0.42, -0.38, 0.26, 0.32, 0.28, '#b85a3c', 'limb');
    h.box(-0.35, 0.17, -0.42, 0.22, 0.34, 0.24, '#52453e', 'limb');
    h.box(0.36, 0.42, -0.38, 0.26, 0.32, 0.28, '#b85a3c', 'limb');
    h.box(0.35, 0.17, -0.42, 0.22, 0.34, 0.24, '#52453e', 'limb');
    h.box(-0.52, 0.22, -0.22, 0.12, 0.26, 0.14, '#4a3c34', 'limb');
    h.box(-0.21, 0.15, -0.24, 0.09, 0.30, 0.12, '#5a3e32', 'limb');
    h.box(0.52, 0.22, -0.22, 0.12, 0.26, 0.14, '#4a3c34', 'limb');
    h.box(0.21, 0.15, -0.24, 0.09, 0.30, 0.12, '#5a3e32', 'limb');
  },
};

// #559 Scraggy — lagartixa amarela de cabeção redondo com carocinho vermelho,
// olhos brancos grandes, sorriso de dentes brancos, peito vermelho listrado e
// a famosa "calça" de pele morta folgada nos quadris.
const SCRAGGY: SpeciesArt = {
  build(h) {
    const pele = '#f3c56c';
    const amarelo = '#f0be62';
    const calca = '#f6d078';
    const calcaSombra = '#e8be62';
    const vermelho = '#c83e34';

    h.box(0, 0.94, -0.06, 0.76, 0.44, 0.56, pele, 'head');
    h.box(0, 1.16, -0.03, 0.52, 0.12, 0.44, '#f6ce78', 'head');
    h.box(0, 1.25, -0.16, 0.12, 0.06, 0.12, '#d84038', 'head');
    // Olhos brancos largos com pupilas escuras bem à frente da íris.
    h.pair(0.31, 0.98, -0.32, 0.16, 0.24, 0.08, '#fafaf2', 'head');
    h.pair(0.32, 0.96, -0.38, 0.06, 0.14, 0.04, '#222028', 'head');
    // Sorriso largo de dentes brancos riscados, lábio creme e queixo pálido.
    h.box(0, 0.81, -0.33, 0.48, 0.14, 0.06, '#4a3220', 'head');
    h.box(0, 0.82, -0.36, 0.40, 0.10, 0.04, '#fbfbf4', 'head');
    h.pair(0.08, 0.82, -0.39, 0.04, 0.08, 0.04, '#6a5238', 'head');
    h.box(0, 0.71, -0.30, 0.64, 0.10, 0.14, '#f7df9c', 'head');

    // Peito VERMELHO CORAL largo e bem exposto à frente (Scraggy não usa casaco — tem a barriga vermelha listrada!):
    h.box(0, 0.57, -0.08, 0.36, 0.28, 0.30, '#e25444', 'body');        // z -0,23..0,07 (frente -0,23)
    h.box(0, 0.61, -0.21, 0.32, 0.05, 0.08, '#9e2e24', 'body');        // listra superior
    h.box(0, 0.51, -0.21, 0.32, 0.05, 0.08, '#9e2e24', 'body');        // listra inferior
    // Cós curto e escuro da "calça" baixa só na garupa (NÃO calça comprida!) deixando coxas/pernas amarelas nuas:
    h.box(0, 0.38, 0.04, 0.64, 0.14, 0.44, '#d9a648', 'body');         // cós y 0,31..0,45
    h.pair(0.20, 0.58, -0.02, 0.16, 0.20, 0.20, amarelo, 'body');      // bracinhos curtos puxando a calça
    h.pair(0.32, 0.50, -0.04, 0.20, 0.14, 0.20, amarelo, 'body');
    h.pair(0.44, 0.46, -0.06, 0.16, 0.14, 0.16, amarelo, 'body');    // mãozinhas na cintura

    // Perninhas nuas amarelas curtas (sem barra larga de calça!):
    h.pair(0.20, 0.22, -0.02, 0.20, 0.30, 0.24, amarelo, 'limb');      // perna única por lado y 0,06..0,32 (ov cós y 0,31..0,45 = 0,01! Ajusto cy=0.21 h=0.28 → 0,07..0,35... minY dos pés será 0 pelo pé abaixo, limb centro y 0.21 < 0.486 OK! ov cós (0,31..0,45) = 0,35-0,31 = 0,04... cy=0.22 h=0.30 → y 0,07..0,37 → ov cós = 0,06 EXATO!)
    h.pair(0.20, 0.065, -0.06, 0.22, 0.13, 0.28, '#f0be62', 'limb');    // pés no chão minY=0 (y 0..0,12, ov perna (0,07..0,37) Y = 0,05... pé cy=0.065 h=0.13 → y 0..0,13 → ov Y = 0,06 EXATO!)

    // Cauda curta cor de ocre saindo da garupa para trás.
    h.box(0.12, 0.39, 0.22, 0.22, 0.14, 0.24, '#d8a848', 'tail');
    h.box(0.18, 0.41, 0.27, 0.14, 0.12, 0.16, '#c8983c', 'tail');
  },
};

// #560 Scrafty — lagarto de focinho laranja de olhar bravo, crista/capuz de pele
// vermelha em três pontas, gola creme, peito cinza sob abas abertas da pele e
// calça creme-amarelada larga com braços abertos para os lados.
const SCRAFTY: SpeciesArt = {
  build(h) {
    const laranja = '#d47c3c';
    const creme = '#f5d078';
    const vermelho = '#c83838';
    const vermelhoEsc = '#a82828';
    const cinza = '#585860';

    // Cabeça laranja redonda larga com sorriso fechado de dentes brancos e olhos grandes brancos nas laterais:
    h.box(0, 1.20, -0.06, 0.56, 0.38, 0.48, laranja, 'head');
    h.box(0, 1.10, -0.28, 0.36, 0.09, 0.10, '#fbfbf4', 'head');        // sorriso dentado
    h.pair(0.24, 1.24, -0.22, 0.10, 0.20, 0.14, '#f6f4ee', 'head');    // olhos grandes laterais estilo Scrafty
    h.pair(0.25, 1.26, -0.26, 0.04, 0.06, 0.08, '#201c24', 'head');

    // CRISTA VERMELHA TRIANGULAR VARRIDA PARA TRÁS (não coque quadrado!): base larga na testa inclinando para trás:
    h.box(0, 1.40, -0.02, 0.52, 0.14, 0.46, vermelho, 'head');         // base da crista y 1,36..1,50
    h.box(0, 1.51, 0.05, 0.36, 0.20, 0.34, vermelho, 'head');          // degrau diagonal recuando em Z (y 1,47..1,63)
    h.box(0, 1.63, 0.12, 0.20, 0.16, 0.24, '#d43c3c', 'head');         // ponta varrida para trás (y 1,59..1,71 = maxY!)

    // Gola cachecol amarela pontiaguda + peito cinza listrado escuro entre abas amarelas do casaco:
    h.box(0, 0.98, -0.04, 0.54, 0.12, 0.40, creme, 'body');            // gola
    h.box(0, 0.80, -0.05, 0.26, 0.30, 0.28, cinza, 'body');            // barriga cinza escuro (listras)
    h.box(0, 0.84, -0.20, 0.24, 0.04, 0.06, '#3a3a40', 'body');        // listra 1
    h.pair(0.22, 0.82, -0.08, 0.14, 0.34, 0.28, '#e0b048', 'body');    // abas amarelas do moletom aberto
    h.box(0, 0.60, 0.02, 0.66, 0.16, 0.48, creme, 'body');             // cintura da calça larga

    // Braços finos curvados com punhos laranja (Scrafty tem braços finos laranja com mãos no quadril — NÃO mangas creme!):
    h.pair(0.28, 0.85, -0.06, 0.18, 0.22, 0.20, laranja, 'body');
    h.pair(0.43, 0.84, -0.06, 0.32, 0.16, 0.20, laranja, 'body');
    h.pair(0.60, 0.80, -0.10, 0.15, 0.14, 0.18, '#c86c30', 'body');    // mãos laranja na cintura

    // Calça amarela BEM folgada e balonê (marca nº2 do Scrafty) e pés laranja:
    h.pair(0.23, 0.42, -0.02, 0.36, 0.32, 0.36, creme, 'limb');
    h.pair(0.25, 0.20, -0.03, 0.36, 0.22, 0.36, '#ecc468', 'limb');
    h.pair(0.23, 0.08, -0.09, 0.24, 0.16, 0.28, laranja, 'limb');

    // Cauda amarela com ponta vermelha:
    h.box(0.10, 0.62, 0.24, 0.22, 0.16, 0.26, creme, 'tail');
    h.box(0.16, 0.72, 0.32, 0.10, 0.22, 0.10, vermelhoEsc, 'tail');
  },
};

// #572 Minccino — chinchila cinza-bege bípede, orelhas enormes com interior rosa,
// babador branco em V duplo e cauda grossa curva em S subindo atrás.
const MINCCINO: SpeciesArt = {
  build(h) {
    const pelo = '#d8d4cc';
    const sombra = '#c2beb6';
    const rosa = '#e88888';
    const branco = '#f6f6f4';
    const olho = '#282428';
    const brilho = '#ffffff';
    const boca = '#7a6c68';

    // Pezinhos no chão (minY = 0) e corpinho bípede pequeno com bracinhos laterais.
    h.pair(0.17, 0.10, 0.00, 0.18, 0.20, 0.28, pelo, 'limb');
    h.box(0, 0.34, 0.02, 0.46, 0.44, 0.40, pelo, 'body');
    h.pair(0.24, 0.38, -0.14, 0.16, 0.14, 0.20, pelo, 'body');

    // Babador de pelo branco em V duplo (2 pares de pontinhas) bem abaixo dos olhos.
    h.pair(0.13, 0.49, -0.20, 0.16, 0.12, 0.18, branco, 'body');
    h.pair(0.06, 0.41, -0.21, 0.12, 0.14, 0.18, branco, 'body');

    // Cabeça, focinho clarinho e boquinha fina.
    h.box(0, 0.71, -0.06, 0.64, 0.44, 0.48, pelo, 'head');
    h.box(0, 0.60, -0.31, 0.24, 0.12, 0.16, '#efece6', 'head');
    h.box(0, 0.60, -0.35, 0.10, 0.07, 0.16, boca, 'head');

    // Olhos pretos grandes ovais com brilho branco saliente.
    h.pair(0.18, 0.78, -0.28, 0.14, 0.22, 0.12, olho, 'head');
    h.pair(0.17, 0.83, -0.31, 0.07, 0.07, 0.12, brilho, 'head');

    h.pair(0.28, 0.92, -0.04, 0.24, 0.24, 0.24, pelo, 'head');
    h.pair(0.37, 1.02, -0.04, 0.20, 0.24, 0.20, pelo, 'head');
    h.pair(0.30, 0.93, -0.14, 0.12, 0.18, 0.12, rosa, 'head');
    h.pair(0.38, 1.04, -0.14, 0.12, 0.14, 0.12, rosa, 'head');

    // Cauda longa e grossa subindo em S atrás, com ponta clara abaixo de maxY.
    h.box(0.04, 0.28, 0.26, 0.24, 0.22, 0.24, sombra, 'tail');
    h.box(0.20, 0.42, 0.44, 0.30, 0.26, 0.28, pelo, 'tail');
    h.box(0.30, 0.62, 0.58, 0.28, 0.32, 0.28, pelo, 'tail');
    h.box(0.28, 0.85, 0.62, 0.24, 0.30, 0.22, '#eeede8', 'tail');
  },
};

// #573 Cinccino — chinchila cinza-prateada elegante, tufos brancos no topo da cabeça,
// enorme cachecol de algodão branco com fitas fluidas laterais e cauda com ponta branca.
const CINCCINO: SpeciesArt = {
  build(h) {
    const pelo = '#d8d4d0';
    const peloClaro = '#ebe8e4';
    const rosa = '#e88488';
    const branco = '#f8f8f8';
    const olho = '#282428';
    const brilho = '#ffffff';
    const boca = '#8a7672';

    h.pair(0.13, 0.14, -0.06, 0.16, 0.28, 0.26, pelo, 'limb');
    h.box(0, 0.48, 0.02, 0.42, 0.64, 0.38, pelo, 'body');
    h.box(0, 1.30, -0.04, 0.58, 0.42, 0.48, pelo, 'head');

    // MARCA Nº1: cachecol/xale branco puro enrolado no pescoço (abaixo dos olhos)
    // e longas fitas brancas fluidas em curva aberta para os lados e para trás (w = 1,31).
    h.box(0, 0.97, -0.04, 0.68, 0.26, 0.58, branco, 'body');
    h.box(0, 0.90, -0.26, 0.48, 0.20, 0.20, branco, 'body');
    h.pair(0.40, 0.96, 0.02, 0.28, 0.26, 0.28, branco, 'wing');
    h.pair(0.545, 0.83, 0.08, 0.22, 0.32, 0.26, branco, 'wing');
    h.pair(0.52, 0.59, 0.12, 0.20, 0.30, 0.24, branco, 'wing');

    // Tufos claros de bochecha, olhos pretos grandes expressivos e boquinha discreta.
    h.pair(0.17, 1.31, -0.26, 0.13, 0.20, 0.12, olho, 'head');
    h.pair(0.17, 1.35, -0.29, 0.07, 0.07, 0.12, brilho, 'head');
    h.box(0, 1.15, -0.28, 0.10, 0.07, 0.14, boca, 'head');

    h.pair(0.36, 1.42, -0.02, 0.28, 0.30, 0.24, pelo, 'head');
    h.pair(0.535, 1.52, -0.02, 0.24, 0.26, 0.22, pelo, 'head');
    h.pair(0.36, 1.42, -0.13, 0.16, 0.22, 0.12, rosa, 'head');
    h.pair(0.54, 1.52, -0.12, 0.12, 0.16, 0.10, rosa, 'head');
    
    h.box(0, 1.55, -0.04, 0.18, 0.20, 0.20, branco, 'head');
    h.pair(0.16, 1.55, -0.02, 0.14, 0.20, 0.18, branco, 'head');

    // Cauda comprida atrás com ponta branca.
    h.box(0.14, 0.44, 0.27, 0.26, 0.26, 0.28, pelo, 'tail');
    h.box(0.20, 0.58, 0.49, 0.24, 0.26, 0.30, branco, 'tail');
  },
};

// #580 Ducklett — patinho de penugem aqua-pastel, bico dourado largo, coração azul-claro
// no peito, barriga de penugem azul mais escura, crista em 3 pontas e pés palmados.
const DUCKLETT: SpeciesArt = {
  build(h) {
    const aqua = '#a8dce4';
    const aquaPescoco = '#9cd0d8';
    const azulEscuro = '#78b4bc';
    const coracao = '#90d8ec';
    const bico = '#e8bc58';
    const bicoBaixo = '#dca844';
    const pe = '#e4bc58';
    const olho = '#20242c';
    const brilho = '#ffffff';

    // Pés palmados dourados com dedinhos tocando minY = 0 (centro y = 0,10 < 0,44).
    h.pair(0.15, 0.10, -0.04, 0.20, 0.20, 0.28, pe, 'limb');
    h.pair(0.15, 0.04, -0.16, 0.16, 0.08, 0.10, pe, 'limb');

    // Corpo aqua-pastel e penugem azul mais escura da barriga inferior em bicos arredondados.
    h.box(0, 0.48, 0.02, 0.46, 0.36, 0.38, aqua, 'body');
    h.box(0, 0.33, 0.02, 0.54, 0.24, 0.42, azulEscuro, 'body');
    h.pair(0.15, 0.22, 0.00, 0.24, 0.16, 0.36, azulEscuro, 'body');
    h.box(0.06, 0.42, 0.26, 0.22, 0.20, 0.20, azulEscuro, 'tail');

    // Mancha de penas em coração (#90d8ec) no peito, inteiramente abaixo do bico.
    h.box(0, 0.42, -0.19, 0.18, 0.14, 0.16, coracao, 'body');
    h.pair(0.09, 0.48, -0.19, 0.15, 0.12, 0.16, coracao, 'body');

    // Pescoço curto e cabeça arredondada aqua.
    h.box(0, 0.67, -0.02, 0.28, 0.22, 0.26, aquaPescoco, 'body');
    h.box(0, 0.88, -0.04, 0.50, 0.36, 0.44, aqua, 'head');

    // Olhos grandes pretos verticais com brilho branco na frente, bem acima do bico.
    h.pair(0.16, 0.93, -0.24, 0.11, 0.18, 0.12, olho, 'head');
    h.pair(0.15, 0.96, -0.29, 0.06, 0.07, 0.12, brilho, 'head');

    // Bico grande dourado/amarelo-ouro: parte superior larga e queixo arredondado abaixo dos olhos.
    h.box(0, 0.77, -0.31, 0.38, 0.12, 0.24, bico, 'head');
    h.box(0, 0.70, -0.30, 0.30, 0.14, 0.22, bicoBaixo, 'head');

    // Crista de 3 pontas arredondadas na testa até maxY = 1,15 exato.
    h.box(0, 1.04, -0.05, 0.16, 0.22, 0.16, aqua, 'head');
    h.pair(0.08, 1.08, -0.05, 0.12, 0.14, 0.14, aqua, 'head');

    // Asas arredondadas aquas abertas dos lados até maxX = ±0,51 (w = 1,02).
    h.pair(0.29, 0.58, 0.04, 0.28, 0.30, 0.30, aqua, 'wing');
    h.pair(0.43, 0.66, 0.06, 0.16, 0.26, 0.26, aqua, 'wing');
  },
};

// #581 Swanna — cisne branco-gelo de corpo oval volumoso, asas grandes com penas azuis,
// pescoço longo em S, bico amarelo pontiagudo com máscara escura, crista de 3 penas e cauda em leque.
const SWANNA: SpeciesArt = {
  build(h) {
    const branco = '#f0f4f2';
    const azul = '#98c4e0';
    const bico = '#f4d040';
    const mascara = '#404850';
    const perna = '#4c5864';

    // Patinhas curtas cinza-azuladas escuras e pés palmados em minY = 0.
    h.pair(0.14, 0.04, -0.02, 0.22, 0.08, 0.30, perna, 'limb');
    h.pair(0.14, 0.16, 0.02, 0.10, 0.32, 0.10, perna, 'limb');

    // Corpo grande oval branco com sombreado azul-celeste inferior.
    h.box(0, 0.44, 0.08, 0.68, 0.28, 0.86, azul, 'body');
    h.box(0, 0.64, 0.08, 0.76, 0.44, 0.96, branco, 'body');
    h.box(0, 0.86, 0.12, 0.58, 0.18, 0.76, branco, 'body');
    h.box(0, 0.68, -0.30, 0.48, 0.36, 0.28, branco, 'body');

    // Pescoço longo curvo em S subindo do peito (penetração >= 0,06 entre todos os segmentos).
    h.box(0, 0.94, -0.32, 0.20, 0.36, 0.22, branco, 'body');
    h.box(0, 1.22, -0.36, 0.16, 0.32, 0.18, branco, 'body');

    // Grandes asas volumosas em camadas: branco no topo, penas azuis abaixo, leque lateral até ±0,705.
    h.pair(0.38, 0.72, 0.10, 0.30, 0.36, 0.68, branco, 'wing');
    h.pair(0.56, 0.68, 0.16, 0.29, 0.26, 0.52, branco, 'wing');
    h.pair(0.44, 0.50, -0.06, 0.28, 0.24, 0.40, azul, 'wing');

    // Cauda curta de penas brancas em leque atrás.
    h.box(0.02, 0.74, 0.62, 0.46, 0.16, 0.30, branco, 'tail');
    h.box(0.04, 0.78, 0.78, 0.30, 0.12, 0.22, azul, 'tail');

    // Cabeça pequena branca no topo do pescoço.
    h.box(0, 1.44, -0.40, 0.30, 0.24, 0.32, branco, 'head');

    // Olhinhos escuros acima da máscara/bico (bico nunca cobre os olhos) e base cinza-escura.
    h.pair(0.11, 1.47, -0.54, 0.08, 0.09, 0.12, mascara, 'head');
    h.box(0, 1.37, -0.55, 0.26, 0.08, 0.16, mascara, 'head');

    // Bico longo amarelo pontiagudo projetado para a frente e para baixo em -Z (3 degraus afunilados).
    h.box(0, 1.34, -0.64, 0.20, 0.12, 0.20, bico, 'head');
    h.box(0, 1.29, -0.77, 0.15, 0.12, 0.22, bico, 'head');
    h.box(0, 1.24, -0.90, 0.10, 0.10, 0.20, bico, 'head');

    // Crista de 3 penas brancas finas na testa até maxY = 1,66 exato.
    h.box(0, 1.57, -0.44, 0.07, 0.18, 0.12, branco, 'head');
    h.pair(0.09, 1.55, -0.40, 0.08, 0.18, 0.12, branco, 'head');
  },
};

export const ART_B18: Readonly<Record<number, SpeciesArt>> = {
  557: DWEBBLE,
  558: CRUSTLE,
  559: SCRAGGY,
  560: SCRAFTY,
  562: YAMASK,
  563: COFAGRIGUS,
  570: ZORUA,
  571: ZOROARK,
  572: MINCCINO,
  573: CINCCINO,
  580: DUCKLETT,
  581: SWANNA,
  587: EMOLGA,
};
