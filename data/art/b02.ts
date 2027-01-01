// Arte voxel autoral do lote B02 (#0032–#0061).
// Y-up, frente em -Z; o compilador normaliza as proporções ao porte da espécie.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #32 Nidoran♂ — quadrúpede roxo pequeno de orelhas enormes e chifre frontal comprido.
const NIDORAN_M: SpeciesArt = {
  build(h) {
    const roxo = '#b07cc6';
    const roxoEscuro = '#8a5aa8';
    const espinho = '#9a68ad';
    const verde = '#2e8b84';
    const rubro = '#c23b2e';
    const branco = '#ffffff';

    // Corpo pequeno baixo com fileira curta de espinhos e manchas escuras.
    h.box(0, 0.52, 0.04, 0.55, 0.42, 0.88, roxo, 'body');
    h.box(0, 0.79, -0.24, 0.10, 0.16, 0.10, espinho, 'body');
    h.box(0, 0.81, 0.02, 0.10, 0.18, 0.10, espinho, 'body');
    h.box(0, 0.79, 0.26, 0.10, 0.16, 0.10, espinho, 'body');
    h.pair(0.285, 0.55, 0.18, 0.05, 0.18, 0.24, roxoEscuro, 'body');

    // Cabeça baixa, focinho curto e chifre frontal longo em dois degraus.
    h.box(0, 0.60, -0.48, 0.44, 0.38, 0.42, roxo, 'head');
    h.box(0, 0.52, -0.74, 0.28, 0.20, 0.26, roxo, 'head');
    h.box(0, 0.66, -0.84, 0.11, 0.11, 0.28, espinho, 'head');
    h.box(0, 0.66, -1.05, 0.07, 0.07, 0.20, roxoEscuro, 'head');
    // Orelhas enormes ovais com interior verde-azulado, mesmo X.
    h.pair(0.24, 0.94, -0.42, 0.22, 0.44, 0.24, roxo, 'head');
    h.pair(0.24, 0.93, -0.55, 0.15, 0.34, 0.08, verde, 'head');
    // Olho rubro, espinhos nas bochechas e presas sob o focinho.
    h.pair(0.16, 0.63, -0.70, 0.10, 0.13, 0.08, rubro, 'head');
    h.pair(0.27, 0.50, -0.60, 0.16, 0.07, 0.08, espinho, 'head');
    h.pair(0.08, 0.40, -0.86, 0.05, 0.10, 0.05, branco, 'head');

    // Patas curtas com garras brancas à frente, canela e garra no mesmo X.
    h.pair(0.17, 0.24, -0.30, 0.15, 0.48, 0.20, roxo, 'limb');
    h.pair(0.19, 0.26, 0.34, 0.18, 0.52, 0.30, roxo, 'limb');
    h.pair(0.17, 0.05, -0.44, 0.16, 0.10, 0.12, branco, 'limb');
    h.pair(0.19, 0.05, 0.16, 0.17, 0.10, 0.12, branco, 'limb');

    // Cauda curta atrás do corpo.
    h.box(0, 0.58, 0.54, 0.15, 0.14, 0.26, roxo, 'tail');
  },
};

// #33 Nidorino — quadrúpede maior roxo mais profundo, chifre e espinhos maiores.
const NIDORINO: SpeciesArt = {
  build(h) {
    const roxo = '#a56db8';
    const roxoEscuro = '#7d4f96';
    const espinho = '#8e5da8';
    const verde = '#1f6f68';
    const olho = '#8a3b26';
    const branco = '#ffffff';

    // Corpo maior com quatro espinhos dorsais em fileira e manchas grandes.
    h.box(0, 0.60, 0.05, 0.62, 0.50, 1.00, roxo, 'body');
    h.box(0, 0.93, -0.28, 0.12, 0.22, 0.12, espinho, 'body');
    h.box(0, 0.92, -0.02, 0.11, 0.20, 0.11, espinho, 'body');
    h.box(0, 0.91, 0.22, 0.10, 0.18, 0.10, espinho, 'body');
    h.box(0, 0.90, 0.42, 0.09, 0.16, 0.09, espinho, 'body');
    h.pair(0.325, 0.62, 0.20, 0.05, 0.22, 0.28, roxoEscuro, 'body');

    // Cabeça grande, chifre frontal ainda mais comprido em dois degraus.
    h.box(0, 0.68, -0.52, 0.50, 0.44, 0.48, roxo, 'head');
    h.box(0, 0.58, -0.84, 0.32, 0.22, 0.30, roxo, 'head');
    h.box(0, 0.74, -0.96, 0.12, 0.12, 0.32, espinho, 'head');
    h.box(0, 0.74, -1.22, 0.08, 0.08, 0.24, roxoEscuro, 'head');
    // Orelhas grandes com interior verde-azulado escuro, mesmo X.
    h.pair(0.27, 1.03, -0.46, 0.24, 0.50, 0.26, roxo, 'head');
    h.pair(0.27, 1.02, -0.60, 0.16, 0.38, 0.08, verde, 'head');
    // Olho castanho-avermelhado e presas brancas sob o focinho.
    h.pair(0.18, 0.72, -0.78, 0.11, 0.13, 0.07, olho, 'head');
    h.pair(0.10, 0.46, -0.96, 0.06, 0.14, 0.06, branco, 'head');

    // Patas fortes com garras brancas à frente, canela e garra no mesmo X.
    h.pair(0.19, 0.27, -0.34, 0.17, 0.54, 0.22, roxo, 'limb');
    h.pair(0.21, 0.29, 0.38, 0.20, 0.58, 0.34, roxo, 'limb');
    h.pair(0.19, 0.05, -0.50, 0.18, 0.10, 0.14, branco, 'limb');
    h.pair(0.21, 0.05, 0.16, 0.19, 0.10, 0.14, branco, 'limb');

    // Cauda grossa para trás erguendo a ponta.
    h.box(0, 0.64, 0.66, 0.20, 0.20, 0.34, roxo, 'tail');
    h.box(0, 0.78, 0.88, 0.13, 0.26, 0.24, roxoEscuro, 'tail');
  },
};

// #34 Nidoking — bípede robusto roxo de barriga creme segmentada e cauda longa enrolada.
const NIDOKING: SpeciesArt = {
  build(h) {
    const roxo = '#a56db8';
    const roxoEscuro = '#7d4f96';
    const espinho = '#8e5da8';
    const verde = '#1f6f68';
    const creme = '#f2e3bb';
    const branco = '#ffffff';
    const boca = '#6b2d3a';

    // Tronco robusto com a barriga creme em três placas horizontais.
    h.box(0, 0.85, 0, 0.70, 0.85, 0.55, roxo, 'body');
    h.box(0, 1.04, -0.29, 0.48, 0.20, 0.10, creme, 'body');
    h.box(0, 0.80, -0.30, 0.52, 0.20, 0.12, creme, 'body');
    h.box(0, 0.56, -0.29, 0.50, 0.20, 0.10, creme, 'body');

    // Cabeça com focinho, chifre projetado e boca aberta com dentes.
    h.box(0, 1.42, -0.06, 0.52, 0.42, 0.44, roxo, 'head');
    h.box(0, 1.38, -0.34, 0.38, 0.26, 0.28, roxo, 'head');
    h.box(0, 1.54, -0.50, 0.11, 0.11, 0.28, espinho, 'head');
    h.box(0, 1.54, -0.70, 0.07, 0.07, 0.22, roxoEscuro, 'head');
    h.pair(0.17, 1.48, -0.29, 0.11, 0.13, 0.08, branco, 'head');
    h.box(0, 1.28, -0.47, 0.32, 0.15, 0.07, boca, 'head');
    h.box(0, 1.35, -0.51, 0.26, 0.07, 0.05, branco, 'head');
    // Orelhas grandes com interior verde-azulado, mesmo X.
    h.pair(0.27, 1.68, -0.02, 0.22, 0.40, 0.20, roxo, 'head');
    h.pair(0.27, 1.68, -0.13, 0.15, 0.28, 0.08, verde, 'head');
    // Coroa de espinhos entre as orelhas e fileira nas costas.
    h.pair(0.11, 1.66, 0.08, 0.09, 0.26, 0.11, espinho, 'head');
    h.box(0, 1.20, 0.26, 0.11, 0.24, 0.24, espinho, 'body');
    h.box(0, 0.97, 0.26, 0.10, 0.22, 0.24, espinho, 'body');

    // Braços grossos com garras brancas grandes, mesmo X distal.
    h.pair(0.43, 0.98, -0.02, 0.21, 0.52, 0.24, roxo, 'limb');
    h.pair(0.43, 0.68, -0.10, 0.23, 0.18, 0.22, branco, 'limb');
    // Pernas grossas com os pés integrados e garras, canela e pé no mesmo X.
    h.pair(0.23, 0.30, -0.02, 0.27, 0.60, 0.42, roxo, 'limb');
    h.pair(0.23, 0.06, -0.26, 0.26, 0.12, 0.16, branco, 'limb');

    // Cauda longa e grossa saindo atrás e enrolando para cima na lateral.
    h.box(0.28, 0.50, 0.48, 0.36, 0.32, 0.50, roxoEscuro, 'tail');
    h.box(0.48, 0.90, 0.60, 0.26, 0.72, 0.28, roxo, 'tail');
  },
};

// #38 Ninetales — /tmp/opencode/refs/ninetales.json.
const NINETALES: SpeciesArt = {
  build(h) {
    const pelo = '#eee49b';
    const creme = '#f8efb5';
    const orelha = '#d4c288';
    const raiz = '#d8cc8e';
    const pluma = '#f7edaa';
    const plumaBaixa = '#e9d489';
    const dourado = '#e9ab4c';
    const rubi = '#b64763';
    const nariz = '#323038';

    // O porte esguio aparece nas quatro pernas longas e no pescoço erguido.
    h.box(0, 0.62, -0.02, 0.49, 0.35, 0.91, pelo, 'body', { name: 'dorso' });
    h.pair(0.16, 0.27, -0.37, 0.13, 0.54, 0.17, pelo, 'limb');
    h.pair(0.18, 0.26, 0.30, 0.16, 0.52, 0.21, pelo, 'limb');
    h.box(0, 0.84, -0.35, 0.30, 0.53, 0.33, pelo, 'body');
    h.box(0, 0.77, -0.46, 0.34, 0.37, 0.19, creme, 'body');

    // Cabeça fina, focinho comprido, olhos rubros, orelhas de raposa e topete.
    h.box(0, 1.13, -0.42, 0.30, 0.24, 0.31, pelo, 'head');
    h.box(0, 1.09, -0.59, 0.17, 0.11, 0.24, pelo, 'head');
    h.box(0, 1.11, -0.71, 0.08, 0.055, 0.047, nariz, 'head');
    h.pair(0.119, 1.162, -0.55, 0.08, 0.053, 0.093, rubi, 'head');
    h.pair(0.108, 1.28, -0.39, 0.114, 0.17, 0.13, orelha, 'head');
    h.pair(0.138, 1.39, -0.38, 0.063, 0.13, 0.076, pelo, 'head');
    h.box(0, 1.30, -0.24, 0.16, 0.17, 0.30, creme, 'head');

    // Nove plumas: uma alta no centro, dois pares erguidos e dois pares
    // baixos. As alturas e profundidades escalonadas separam os contornos.
    h.box(...h.at('dorso.back', 0, 0.12, 0.17), 0.49, 0.26, 0.41, raiz, 'tail');
    h.box(0, 1.135, 0.81, 0.24, 0.74, 0.53, pluma, 'tail');
    h.box(0, 1.51, 0.70, 0.16, 0.23, 0.31, creme, 'tail');
    h.pair(0.29, 1.095, 1.125, 0.21, 0.68, 0.54, creme, 'tail');
    h.pair(0.54, 0.96, 0.92, 0.23, 0.54, 0.45, pluma, 'tail');
    h.pair(0.24, 0.63, 1.005, 0.31, 0.29, 0.72, plumaBaixa, 'tail');
    h.pair(0.54, 0.66, 0.84, 0.35, 0.26, 0.47, creme, 'tail');
    h.pair(0.68, 0.55, 0.61, 0.16, 0.15, 0.24, dourado, 'tail');
  },
};

// #59 Arcanine — /tmp/opencode/refs/arcanine.json.
const ARCANINE: SpeciesArt = {
  build(h) {
    const laranja = '#dc8b4f';
    const listra = '#303941';
    const juba = '#eed3a5';
    const focinho = '#f2ddb5';
    const pluma = '#e5cda9';
    const sombra = '#cdb394';
    const olhoENariz = '#2d333b';

    // Quatro patas grossas sob o corpo longo, com tufos junto aos jarretes.
    h.box(0, 0.69, 0.07, 0.75, 0.51, 1.20, laranja, 'body');
    h.pair(0.25, 0.29, -0.40, 0.24, 0.58, 0.27, laranja, 'limb');
    h.pair(0.27, 0.29, 0.46, 0.22, 0.58, 0.27, laranja, 'limb');
    h.pair(0.28, 0.27, 0.60, 0.26, 0.24, 0.30, juba, 'limb');

    // Listras escuras que envolvem os flancos, em degraus inclinados,
    // e uma listra dianteira que deixa o laranja das patas exposto.
    h.box(0, 0.813, -0.29, 0.780, 0.292, 0.18, listra, 'body');
    h.box(0, 0.608, -0.18, 0.782, 0.26, 0.175, listra, 'body');
    h.box(0, 0.820, 0.25, 0.776, 0.285, 0.18, listra, 'body');
    h.box(0, 0.610, 0.36, 0.780, 0.27, 0.17, listra, 'body');
    h.pair(0.25, 0.32, -0.40, 0.26, 0.12, 0.29, listra, 'limb');

    // O babador cai no peito, com bochechas abertas e crista acima dos olhos.
    h.box(0, 0.855, -0.47, 0.59, 0.54, 0.39, juba, 'body');
    h.box(0, 0.607, -0.58, 0.31, 0.34, 0.23, juba, 'body');
    h.pair(0.32, 1.026, -0.55, 0.30, 0.24, 0.31, juba, 'head');
    h.box(0, 1.151, -0.645, 0.53, 0.28, 0.33, laranja, 'head');
    h.box(0.012, 1.366, -0.61, 0.38, 0.28, 0.32, juba, 'head');
    h.box(-0.058, 1.509, -0.52, 0.22, 0.24, 0.27, juba, 'head');
    h.pair(0.34, 1.274, -0.653, 0.22, 0.15, 0.18, laranja, 'head');
    h.pair(0.173, 1.157, -0.799, 0.113, 0.071, 0.077, olhoENariz, 'head');
    h.box(0, 1.064, -0.82, 0.37, 0.17, 0.24, focinho, 'head');
    h.box(0, 1.116, -0.946, 0.13, 0.077, 0.07, olhoENariz, 'head');

    // A cauda única ergue o volume junto à garupa e recurva a ponta para trás.
    h.box(0.04, 0.89, 0.59, 0.26, 0.41, 0.31, sombra, 'tail');
    h.box(0.09, 1.16, 0.77, 0.51, 0.58, 0.55, pluma, 'tail');
    h.box(0.12, 1.42, 0.87, 0.34, 0.29, 0.32, juba, 'tail');
    h.box(0.19, 1.13, 1.09, 0.31, 0.27, 0.31, pluma, 'tail');
  },
};

// #52 Meowth — gato creme bípede de cabeça grande.
const MEOWTH: SpeciesArt = {
  build(h) {
    const creme = '#f0e3c0';
    const marrom = '#a8733f';
    const preto = '#332f36';
    const ouro = '#e8b64c';
    const rosa = '#e58aa5';
    const lingua = '#f4b8c8';
    const branco = '#ffffff';
    const bigode = '#9a7f4f';

    // Tronco ereto e botas marrons (perna e pé na mesma caixa, mesmo X).
    h.box(0, 0.64, 0, 0.44, 0.66, 0.32, creme, 'body');
    h.pair(0.15, 0.16, 0, 0.17, 0.32, 0.24, marrom, 'limb');
    // Um braço baixo e o outro erguido dobrado, mão junto à cabeça grande.
    h.box(-0.27, 0.70, -0.01, 0.12, 0.40, 0.12, creme, 'limb');
    h.box(-0.29, 0.44, -0.01, 0.20, 0.16, 0.16, creme, 'limb');
    h.box(0.27, 0.86, 0.04, 0.12, 0.36, 0.12, creme, 'limb');
    h.box(0.38, 1.14, 0.06, 0.22, 0.22, 0.18, creme, 'limb');

    // Cabeça grande, orelhas altas pretas com interior marrom.
    h.box(0, 1.20, -0.02, 0.64, 0.50, 0.44, creme, 'head');
    h.pair(0.23, 1.52, 0.03, 0.20, 0.30, 0.12, preto, 'head');
    h.pair(0.23, 1.50, -0.05, 0.11, 0.20, 0.06, marrom, 'head');
    // Olhos altos estreitos brancos com pupila em fenda, mesmo X.
    h.pair(0.17, 1.22, -0.25, 0.14, 0.24, 0.06, branco, 'head');
    h.pair(0.17, 1.22, -0.29, 0.05, 0.18, 0.04, preto, 'head');
    // Moeda oval dourada da testa em três degraus.
    h.box(0, 1.38, -0.26, 0.24, 0.18, 0.07, ouro, 'head');
    h.box(0, 1.51, -0.26, 0.17, 0.10, 0.07, ouro, 'head');
    h.box(0, 1.26, -0.26, 0.17, 0.09, 0.07, ouro, 'head');
    // Boca aberta rosa com a língua em degrau.
    h.box(0, 1.00, -0.26, 0.30, 0.16, 0.06, rosa, 'head');
    h.box(0, 0.95, -0.30, 0.20, 0.09, 0.04, lingua, 'head');
    // Dois pares de bigodes finos e longos para os lados.
    h.pair(0.50, 1.16, -0.16, 0.38, 0.04, 0.04, bigode, 'head');
    h.pair(0.48, 1.05, -0.18, 0.34, 0.04, 0.04, bigode, 'head');

    // Cauda longa que se enrola em espiral marrom na ponta.
    h.box(0.12, 0.46, 0.22, 0.13, 0.13, 0.30, creme, 'tail');
    h.box(0.34, 0.46, 0.38, 0.34, 0.11, 0.11, creme, 'tail');
    h.box(0.53, 0.60, 0.38, 0.12, 0.28, 0.12, marrom, 'tail');
    h.box(0.40, 0.76, 0.38, 0.38, 0.12, 0.12, marrom, 'tail');
    h.box(0.25, 0.64, 0.38, 0.12, 0.24, 0.12, marrom, 'tail');
  },
};

// #53 Persian — felino quadrúpede adulto, pescoço longo e gema vermelha.
const PERSIAN: SpeciesArt = {
  build(h) {
    const creme = '#f3ead0';
    const escuro = '#6b5636';
    const gema = '#c2334b';
    const olho = '#b03a2e';
    const bigode = '#9a8460';

    // Corpo quadrúpede baixo com o pescoço longo erguendo a cabeça.
    h.box(0, 0.80, 0.06, 0.48, 0.44, 0.98, creme, 'body');
    h.box(0, 1.12, -0.36, 0.34, 0.58, 0.34, creme, 'body');
    h.box(0, 1.40, -0.48, 0.44, 0.38, 0.42, creme, 'head');
    h.box(0, 1.29, -0.73, 0.24, 0.17, 0.16, creme, 'head');
    // Orelhas menores com pontas escuras, mesmo X.
    h.pair(0.16, 1.64, -0.44, 0.19, 0.22, 0.11, creme, 'head');
    h.pair(0.16, 1.76, -0.44, 0.13, 0.10, 0.11, escuro, 'head');
    // Gema vermelha redonda em degraus no centro da testa.
    h.box(0, 1.54, -0.70, 0.14, 0.16, 0.06, gema, 'head');
    h.box(0, 1.65, -0.69, 0.10, 0.08, 0.05, gema, 'head');
    // Olhos estreitos avermelhados e bigodes longos.
    h.pair(0.16, 1.42, -0.70, 0.12, 0.14, 0.05, olho, 'head');
    h.pair(0.40, 1.34, -0.58, 0.42, 0.04, 0.04, bigode, 'head');
    h.pair(0.39, 1.25, -0.60, 0.36, 0.04, 0.04, bigode, 'head');

    // Quatro pernas esbeltas com patas cremes, canela e pata no mesmo X.
    h.pair(0.16, 0.36, -0.32, 0.13, 0.56, 0.16, creme, 'limb');
    h.pair(0.16, 0.07, -0.38, 0.17, 0.14, 0.28, creme, 'limb');
    h.pair(0.17, 0.36, 0.38, 0.15, 0.56, 0.20, creme, 'limb');
    h.pair(0.17, 0.07, 0.42, 0.18, 0.14, 0.30, creme, 'limb');

    // Cauda muito longa enrolando em espiral na ponta erguida.
    h.box(0, 0.84, 0.62, 0.15, 0.15, 0.26, creme, 'tail');
    h.box(0.18, 0.78, 0.78, 0.36, 0.12, 0.12, creme, 'tail');
    h.box(0.42, 0.78, 0.78, 0.28, 0.11, 0.11, creme, 'tail');
    h.box(0.56, 1.00, 0.78, 0.12, 0.44, 0.12, creme, 'tail');
    h.box(0.40, 1.24, 0.78, 0.36, 0.12, 0.12, creme, 'tail');
    h.box(0.26, 1.12, 0.78, 0.12, 0.24, 0.12, creme, 'tail');
  },
};

// #54 Psyduck — bípede roliço de bico enorme e pose de dor de cabeça.
const PSYDUCK: SpeciesArt = {
  build(h) {
    const amarelo = '#f2cd55';
    const amareloClaro = '#f7dd85';
    const creme = '#f3ead2';
    const preto = '#2e2a30';
    const branco = '#ffffff';

    // Corpo redondo com a barriga clara em degrau na frente.
    h.box(0, 0.54, 0.02, 0.64, 0.76, 0.54, amarelo, 'body');
    h.box(0, 0.50, -0.29, 0.46, 0.56, 0.10, amareloClaro, 'body');
    h.box(0, 1.04, -0.02, 0.60, 0.52, 0.50, amarelo, 'head');
    // Bico enorme achatado mais largo que a cabeça, com narinas.
    h.box(0, 0.90, -0.44, 0.74, 0.32, 0.40, creme, 'head');
    h.box(0, 0.78, -0.50, 0.60, 0.13, 0.32, creme, 'head');
    h.pair(0.09, 0.99, -0.65, 0.05, 0.05, 0.04, preto, 'head');
    // Olhos brancos ovais grandes com pupila pontual, mesmo X.
    h.pair(0.18, 1.12, -0.28, 0.18, 0.22, 0.06, branco, 'head');
    h.pair(0.18, 1.12, -0.32, 0.05, 0.05, 0.04, preto, 'head');
    // Três fios pretos espetados no topo da cabeça.
    h.box(0, 1.40, 0.02, 0.08, 0.24, 0.08, preto, 'head');
    h.pair(0.14, 1.38, 0.02, 0.07, 0.20, 0.07, preto, 'head');

    // Braços levantados dobrados com as mãos ao lado da cabeça, mesmo X.
    h.pair(0.37, 0.84, 0, 0.17, 0.38, 0.17, amarelo, 'limb');
    h.pair(0.37, 1.16, 0, 0.15, 0.32, 0.15, amarelo, 'limb');
    h.pair(0.37, 1.32, -0.02, 0.20, 0.18, 0.18, amareloClaro, 'limb');
    // Pés palmados cremes planos com a ponta em leque, mesmo X.
    h.pair(0.18, 0.09, -0.06, 0.30, 0.18, 0.40, creme, 'limb');
    h.pair(0.18, 0.06, -0.32, 0.36, 0.12, 0.18, creme, 'limb');

    // Cauda curta pontuda atrás, em degrau menor.
    h.box(0, 0.36, 0.36, 0.26, 0.22, 0.30, amarelo, 'tail');
    h.box(0, 0.28, 0.62, 0.12, 0.14, 0.28, amarelo, 'tail');
  },
};

// #55 Golduck — bípede alto azul de crista, bico longo e mãos palmadas.
const GOLDUCK: SpeciesArt = {
  build(h) {
    const azul = '#5b8fd0';
    const creme = '#e8ddba';
    const rubro = '#c23b4e';
    const rosa = '#e58aa5';
    const garra = '#f5efdc';

    // Tronco esguio e cabeça alongada de crista voltada para trás.
    h.box(0, 0.94, -0.02, 0.46, 0.88, 0.38, azul, 'body');
    h.box(0, 1.54, -0.10, 0.38, 0.46, 0.36, azul, 'head');
    h.box(0, 1.70, 0.10, 0.30, 0.30, 0.28, azul, 'head');
    h.box(0, 1.76, 0.30, 0.22, 0.24, 0.26, azul, 'head');
    h.box(0, 1.82, 0.50, 0.14, 0.16, 0.22, azul, 'head');
    // Bico comprido creme pontudo com a boca aberta rosa por baixo.
    h.box(0, 1.52, -0.44, 0.30, 0.15, 0.44, creme, 'head');
    h.box(0, 1.49, -0.72, 0.20, 0.11, 0.18, creme, 'head');
    h.box(0, 1.36, -0.42, 0.26, 0.16, 0.34, rosa, 'head');
    // Gema rubra no alto da testa e olhos rubros.
    h.box(0, 1.70, -0.30, 0.13, 0.15, 0.07, rubro, 'head');
    h.pair(0.15, 1.64, -0.29, 0.10, 0.13, 0.05, rubro, 'head');

    // Braços longos abertos com mãos palmadas cremes e garras claras, mesmo X distal.
    h.pair(0.30, 1.05, -0.02, 0.16, 0.56, 0.16, azul, 'limb');
    h.pair(0.42, 0.66, -0.02, 0.26, 0.28, 0.22, creme, 'limb');
    h.pair(0.42, 0.48, -0.04, 0.30, 0.10, 0.20, garra, 'limb');
    // Pernas digitígradas com pés palmados de garras claras, mesmo X.
    h.pair(0.17, 0.56, 0, 0.19, 0.42, 0.24, azul, 'limb');
    h.pair(0.17, 0.26, -0.02, 0.14, 0.26, 0.17, azul, 'limb');
    h.pair(0.17, 0.08, -0.10, 0.24, 0.16, 0.44, azul, 'limb');
    h.pair(0.17, 0.06, -0.36, 0.28, 0.10, 0.14, garra, 'limb');

    // Cauda longa e grossa pontuda para trás e levemente para cima.
    h.box(0, 0.86, 0.30, 0.28, 0.30, 0.38, azul, 'tail');
    h.box(0, 0.98, 0.62, 0.22, 0.24, 0.38, azul, 'tail');
    h.box(0, 1.12, 0.92, 0.13, 0.18, 0.36, azul, 'tail');
  },
};

// #56 Mankey — corpo eriçado creme compacto com focinho suíno e cauda.
const MANKEY: SpeciesArt = {
  build(h) {
    const creme = '#f0e6d0';
    const punho = '#c9a06a';
    const marrom = '#a8733f';
    const rosa = '#e8a7b8';
    const narina = '#9a5566';
    const vermelho = '#c23b2e';
    const branco = '#ffffff';
    const sobrancelha = '#4a3a28';

    // Massa redonda de pelo com tufos eriçados em degraus nas laterais.
    h.box(0, 0.66, 0, 0.72, 0.86, 0.52, creme, 'body');
    h.pair(0.42, 0.74, 0, 0.20, 0.42, 0.44, creme, 'body');
    // Orelhas redondas com interior marrom, mesmo X.
    h.pair(0.25, 1.14, 0, 0.20, 0.22, 0.12, creme, 'head');
    h.pair(0.25, 1.14, -0.07, 0.11, 0.13, 0.06, marrom, 'head');
    // Focinho suíno rosa oval ao centro com as narinas.
    h.box(0, 0.88, -0.30, 0.32, 0.22, 0.10, rosa, 'head');
    h.pair(0.08, 0.90, -0.36, 0.06, 0.08, 0.04, narina, 'head');
    // Olhos vermelhos furiosos com sobrancelhas, pupila no mesmo X.
    h.pair(0.17, 1.02, -0.28, 0.15, 0.17, 0.06, branco, 'head');
    h.pair(0.17, 1.01, -0.32, 0.07, 0.11, 0.04, vermelho, 'head');
    h.pair(0.17, 1.13, -0.28, 0.19, 0.07, 0.06, sobrancelha, 'head');

    // Braços cremes levantados com os punhos, mesmo X; sem luvas nem grilhões.
    h.pair(0.46, 0.88, 0, 0.15, 0.36, 0.15, creme, 'limb');
    h.pair(0.46, 1.14, 0, 0.19, 0.20, 0.17, punho, 'limb');
    // Pernas e pés marrons com dedos, canela e pé no mesmo X.
    h.pair(0.19, 0.20, 0, 0.17, 0.32, 0.22, marrom, 'limb');
    h.pair(0.19, 0.07, -0.12, 0.25, 0.14, 0.26, marrom, 'limb');

    // Cauda longa e fina enrolando para cima na ponta.
    h.box(0.16, 0.46, 0.32, 0.11, 0.11, 0.28, punho, 'tail');
    h.box(0.36, 0.48, 0.46, 0.34, 0.10, 0.10, punho, 'tail');
    h.box(0.55, 0.62, 0.46, 0.11, 0.28, 0.11, punho, 'tail');
    h.box(0.42, 0.78, 0.46, 0.30, 0.11, 0.11, punho, 'tail');
    h.box(0.30, 0.67, 0.46, 0.11, 0.22, 0.11, punho, 'tail');
  },
};

// #57 Primeape — corpo eriçado maior, braços marrons com grilhões pretos, sem cauda.
const PRIMEAPE: SpeciesArt = {
  build(h) {
    const creme = '#efe3cc';
    const marrom = '#a8733f';
    const luva = '#b07f45';
    const preto = '#2e2a30';
    const rosa = '#e8a7b8';
    const rosaOrelha = '#e9a8b5';
    const narina = '#9a5566';
    const vermelho = '#c23b2e';
    const branco = '#ffffff';

    // Corpo eriçado maior e mais largo, tufos em degraus nas laterais.
    h.box(0, 0.80, 0, 0.80, 1.00, 0.58, creme, 'body');
    h.pair(0.47, 1.06, 0, 0.20, 0.28, 0.46, creme, 'body');
    h.pair(0.49, 0.66, 0, 0.22, 0.30, 0.48, creme, 'body');
    // Orelhas pontudas com interior rosa, mesmo X.
    h.pair(0.29, 1.40, 0, 0.21, 0.28, 0.12, creme, 'head');
    h.pair(0.29, 1.40, -0.07, 0.12, 0.18, 0.06, rosaOrelha, 'head');
    // Mesmo focinho suíno rosa e olhos furiosos de Mankey.
    h.box(0, 1.10, -0.33, 0.36, 0.24, 0.11, rosa, 'head');
    h.pair(0.09, 1.12, -0.40, 0.06, 0.08, 0.04, narina, 'head');
    h.pair(0.19, 1.26, -0.31, 0.17, 0.19, 0.06, branco, 'head');
    h.pair(0.19, 1.25, -0.35, 0.08, 0.12, 0.04, vermelho, 'head');
    h.pair(0.19, 1.38, -0.31, 0.21, 0.07, 0.06, preto, 'head');

    // Braços marrons musculosos com grilhões pretos grossos e luvas grandes, mesmo X.
    h.pair(0.52, 1.14, 0, 0.19, 0.46, 0.19, marrom, 'limb');
    h.pair(0.52, 1.40, 0, 0.34, 0.22, 0.32, preto, 'limb');
    h.pair(0.52, 1.64, 0, 0.28, 0.30, 0.26, luva, 'limb');
    // Pernas marrons com tornozeleiras pretas e pés de dedos, mesmo X.
    h.pair(0.23, 0.30, 0, 0.21, 0.40, 0.26, marrom, 'limb');
    h.pair(0.23, 0.16, -0.02, 0.34, 0.13, 0.30, preto, 'limb');
    h.pair(0.23, 0.07, -0.10, 0.30, 0.14, 0.38, marrom, 'limb');
  },
};

export const ART_B02: Readonly<Record<number, SpeciesArt>> = {
  32: NIDORAN_M,
  33: NIDORINO,
  34: NIDOKING,
  38: NINETALES,
  52: MEOWTH,
  53: PERSIAN,
  54: PSYDUCK,
  55: GOLDUCK,
  56: MANKEY,
  57: PRIMEAPE,
  59: ARCANINE,
};
