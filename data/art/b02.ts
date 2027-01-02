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

// #35 Clefairy — corpo redondo rosa de cachinho frontal, orelhas de ponta escura e boca aberta.
const CLEFAIRY: SpeciesArt = {
  build(h) {
    const rosa = '#f4b8c8';
    const rosaEscuro = '#e58aa5';
    const ponta = '#5a4632';
    const preto = '#2e2a30';
    const branco = '#ffffff';
    const boca = '#9a3b4f';

    // Corpo redondo com a cabeça fundida no topo, sem asas.
    h.box(0, 0.55, 0, 0.68, 0.80, 0.54, rosa, 'body');
    h.box(0, 0.96, -0.02, 0.58, 0.50, 0.50, rosa, 'head');
    // Orelhas grandes pontudas com pontas marrom-escuras, mesmo X.
    h.pair(0.31, 1.26, 0, 0.26, 0.44, 0.14, rosa, 'head');
    h.pair(0.38, 1.50, 0, 0.18, 0.24, 0.12, ponta, 'head');
    // Cachinho único em espiral no centro da testa: arco, lado, base e volta interna.
    h.box(0, 1.19, -0.28, 0.34, 0.09, 0.05, rosaEscuro, 'head');
    h.box(-0.14, 1.07, -0.28, 0.09, 0.26, 0.05, rosaEscuro, 'head');
    h.box(-0.02, 0.96, -0.28, 0.26, 0.09, 0.05, rosaEscuro, 'head');
    h.box(0.05, 1.06, -0.29, 0.13, 0.13, 0.05, rosaEscuro, 'head');
    // Olhos pretos ovais, bochechas rosadas e boca aberta sorridente com língua.
    h.pair(0.16, 0.88, -0.28, 0.07, 0.13, 0.05, preto, 'head');
    h.pair(0.22, 0.78, -0.27, 0.13, 0.08, 0.04, rosaEscuro, 'head');
    h.box(0, 0.73, -0.28, 0.19, 0.15, 0.05, boca, 'head');
    h.box(0, 0.69, -0.30, 0.11, 0.07, 0.04, rosaEscuro, 'head');

    // Braços curtos para os lados com mãozinhas brancas de garrinhas, mesmo X.
    h.pair(0.41, 0.62, -0.02, 0.22, 0.32, 0.20, rosa, 'limb');
    h.pair(0.50, 0.74, -0.04, 0.15, 0.18, 0.16, branco, 'limb');
    // Pés rosas com unhas brancas à frente, canela e unha no mesmo X.
    h.pair(0.20, 0.13, -0.08, 0.26, 0.26, 0.38, rosa, 'limb');
    h.pair(0.20, 0.09, -0.29, 0.20, 0.11, 0.08, branco, 'limb');

    // Cauda enrolada pequena atrás, em dois degraus.
    h.box(0.20, 0.42, 0.34, 0.32, 0.32, 0.24, rosa, 'tail');
    h.box(0.30, 0.56, 0.38, 0.20, 0.20, 0.18, rosa, 'tail');
  },
};

// #36 Clefable — evolução maior creme-rosada, sorriso fechado e asinhas dorsais rosas.
const CLEFABLE: SpeciesArt = {
  build(h) {
    const creme = '#f3ddda';
    const rosado = '#dda3a8';
    const asa = '#e8a0aa';
    const ponta = '#5a4632';
    const preto = '#2e2a30';
    const branco = '#ffffff';
    const boca = '#9a5a63';

    // Corpo mais alto com a cabeça fundida no topo.
    h.box(0, 0.72, 0, 0.60, 1.08, 0.50, creme, 'body');
    h.box(0, 1.38, -0.02, 0.54, 0.52, 0.46, creme, 'head');
    // Orelhas pontudas maiores com pontas escuras, mesmo X.
    h.pair(0.30, 1.72, 0, 0.24, 0.46, 0.14, creme, 'head');
    h.pair(0.38, 1.97, 0, 0.16, 0.26, 0.12, ponta, 'head');
    // Mesmo cachinho em espiral no centro da testa.
    h.box(0, 1.61, -0.26, 0.32, 0.09, 0.05, rosado, 'head');
    h.box(-0.13, 1.49, -0.26, 0.09, 0.26, 0.05, rosado, 'head');
    h.box(-0.01, 1.38, -0.26, 0.24, 0.09, 0.05, rosado, 'head');
    h.box(0.05, 1.48, -0.27, 0.12, 0.12, 0.05, rosado, 'head');
    // Olhos pretos pequenos e sorriso fechado (sem boca aberta).
    h.pair(0.15, 1.30, -0.26, 0.07, 0.12, 0.05, preto, 'head');
    h.box(0, 1.14, -0.26, 0.20, 0.05, 0.05, boca, 'head');

    // Asinhas rosas dorsais em dois lóbulos por lado, grudadas nas costas.
    h.pair(0.40, 1.12, 0.27, 0.30, 0.20, 0.10, asa, 'wing');
    h.pair(0.58, 1.04, 0.29, 0.28, 0.16, 0.10, asa, 'wing');
    // Braços com mãozinhas brancas de garrinhas, mesmo X distal.
    h.pair(0.38, 0.88, -0.02, 0.20, 0.50, 0.20, creme, 'limb');
    h.pair(0.45, 0.60, -0.06, 0.17, 0.15, 0.18, branco, 'limb');
    // Pés com unhas brancas à frente, canela e unha no mesmo X.
    h.pair(0.19, 0.14, -0.10, 0.24, 0.28, 0.38, creme, 'limb');
    h.pair(0.19, 0.09, -0.31, 0.18, 0.10, 0.08, branco, 'limb');

    // Cauda enrolada maior atrás, em dois degraus.
    h.box(0.20, 0.45, 0.36, 0.36, 0.40, 0.24, creme, 'tail');
    h.box(0.30, 0.66, 0.38, 0.24, 0.22, 0.18, creme, 'tail');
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

// #43 Oddish — corpo esférico azul sem braços, cinco folhas verdes grandes no topo.
const ODDISH: SpeciesArt = {
  build(h) {
    const azul = '#4a6ab0';
    const azulEscuro = '#3a5796';
    const verde = '#45a82e';
    const verdeClaro = '#6cc24a';
    const verdeEscuro = '#2e7d26';
    const olho = '#c23b2e';
    const boca = '#e58aa5';

    // Corpo esférico largo em dois degraus, sem braços visíveis.
    h.box(0, 0.55, 0, 0.74, 0.58, 0.60, azul, 'body');
    h.box(0, 0.34, 0, 0.60, 0.30, 0.52, azul, 'body');
    // Cinco folhas verdes largas: centro, par erguido e par lateral inclinado em
    // degraus para baixo e para fora, com pontas mais claras.
    h.box(0, 1.08, -0.02, 0.34, 0.60, 0.13, verde, 'head');
    h.pair(0.24, 1.06, 0.02, 0.28, 0.54, 0.13, verde, 'head');
    h.pair(0.46, 0.94, 0.02, 0.42, 0.24, 0.13, verde, 'head');
    h.pair(0.62, 0.86, 0.02, 0.26, 0.16, 0.12, verde, 'head');
    h.box(0, 1.42, -0.02, 0.22, 0.22, 0.12, verdeClaro, 'head');
    h.pair(0.30, 1.36, 0.02, 0.18, 0.20, 0.12, verdeClaro, 'head');
    // Nervura central mais escura na folha do meio.
    h.box(0, 1.08, -0.09, 0.05, 0.48, 0.05, verdeEscuro, 'head');
    // Olhos vermelhos pontinhos e bocinha rosa aberta pequena.
    h.pair(0.16, 0.60, -0.29, 0.07, 0.10, 0.05, olho, 'head');
    h.box(0, 0.42, -0.29, 0.15, 0.19, 0.05, boca, 'head');

    // Dois pés azuis curtos sob o corpo, canela e pé no mesmo X.
    h.pair(0.18, 0.13, 0, 0.20, 0.26, 0.28, azulEscuro, 'limb');
  },
};

// #44 Gloom — corpo azul maior sob cúpula de botões, olhos fechados e baba branca.
const GLOOM: SpeciesArt = {
  build(h) {
    const azul = '#5468a8';
    const azulEscuro = '#43548c';
    const botao = '#7a3b2e';
    const botaoClaro = '#8f4a38';
    const petala = '#c65a3a';
    const pinta = '#f2d8c8';
    const olho = '#2e2a30';
    const boca = '#8a6ab0';
    const branco = '#ffffff';

    // Corpo azul redondo maior e largo, em dois degraus.
    h.box(0, 0.62, 0, 0.80, 0.72, 0.64, azul, 'body');
    h.box(0, 0.36, 0, 0.64, 0.36, 0.54, azul, 'body');
    // Cúpula de botões marrom-avermelhados cobrindo o topo da cabeça.
    h.box(0, 1.12, 0, 0.48, 0.38, 0.44, botao, 'head');
    h.box(0, 1.30, 0, 0.30, 0.20, 0.34, botaoClaro, 'head');
    h.pair(0.28, 1.06, 0, 0.28, 0.32, 0.38, botaoClaro, 'head');
    // Pintas claras nos botões frontais.
    h.pair(0.16, 1.18, -0.22, 0.10, 0.08, 0.05, pinta, 'head');
    // Pétalas avermelhadas caídas dos lados, recurvadas nas pontas.
    h.pair(0.46, 0.98, 0.06, 0.22, 0.40, 0.20, petala, 'head');
    h.pair(0.54, 1.22, 0.08, 0.16, 0.30, 0.16, petala, 'head');
    // Olhos fechados em linhas caídas e boca roxa virada para baixo.
    h.pair(0.18, 0.74, -0.31, 0.19, 0.05, 0.04, olho, 'head');
    h.box(0, 0.54, -0.31, 0.36, 0.11, 0.05, boca, 'head');
    // Baba branca escorrendo da boca em filete pendente com gota.
    h.box(0.07, 0.38, -0.32, 0.09, 0.28, 0.05, branco, 'head');
    h.box(0.07, 0.22, -0.32, 0.13, 0.11, 0.05, branco, 'head');

    // Bracinhos azuis laterais e pés azuis, canela e pé no mesmo X.
    h.pair(0.42, 0.54, 0, 0.18, 0.34, 0.20, azul, 'limb');
    h.pair(0.20, 0.13, -0.02, 0.22, 0.26, 0.32, azulEscuro, 'limb');
  },
};

// #45 Vileplume — corpo azul sob guarda-chuva floral enorme de cinco pétalas rosas manchadas.
const VILEPLUME: SpeciesArt = {
  build(h) {
    const azul = '#3d4f85';
    const azulEscuro = '#32416e';
    const petala = '#e77a9a';
    const petalaBaixa = '#d65f85';
    const centro = '#b07f3f';
    const anel = '#6b4a26';
    const pinta = '#ffffff';
    const olho = '#c23b2e';
    const boca = '#2e2a30';

    // Corpo azul sob a flor, em dois degraus.
    h.box(0, 0.62, 0, 0.66, 0.76, 0.54, azul, 'body');
    h.box(0, 0.32, 0, 0.52, 0.34, 0.46, azul, 'body');
    // Centro marrom-dourado com anel escuro no topo, sob o disco de pétalas.
    h.box(0, 1.10, 0, 0.38, 0.22, 0.38, centro, 'head');
    h.box(0, 1.22, 0, 0.24, 0.10, 0.24, anel, 'head');
    // Cinco pétalas rosas em disco inclinado: a frontal cai alta sobre a testa,
    // as laterais abrem para os lados e as traseiras fecham atrás, mais altas.
    h.box(0, 0.94, -0.38, 0.56, 0.34, 0.30, petala, 'head');
    h.pair(0.46, 1.02, -0.06, 0.48, 0.26, 0.44, petala, 'head');
    h.pair(0.36, 1.12, 0.32, 0.48, 0.22, 0.36, petalaBaixa, 'head');
    // Pintas brancas nas pétalas frontal e laterais.
    h.pair(0.14, 0.94, -0.54, 0.13, 0.08, 0.05, pinta, 'head');
    h.pair(0.52, 1.02, -0.29, 0.13, 0.08, 0.05, pinta, 'head');
    // Olhinhos vermelhos sombreados sob as pétalas e sorriso pequeno.
    h.pair(0.15, 0.68, -0.28, 0.07, 0.09, 0.05, olho, 'head');
    h.box(0, 0.56, -0.28, 0.17, 0.05, 0.04, boca, 'head');

    // Bracinhos azuis para os lados.
    h.pair(0.39, 0.52, -0.02, 0.22, 0.16, 0.18, azul, 'limb');
    // Pernas/pés azuis em passo: um adiantado, outro atrasado.
    h.box(-0.20, 0.16, -0.10, 0.18, 0.32, 0.28, azulEscuro, 'limb');
    h.box(0.20, 0.16, 0.08, 0.18, 0.32, 0.28, azulEscuro, 'limb');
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

// #39 Jigglypuff — /tmp/opencode/refs/jigglypuff.json. Bola rosa esférica de olhões turquesa, franja C e orelhas triangulares pretas.
const JIGGLYPUFF: SpeciesArt = {
  build(h) {
    h.box(0, 0.56, 0.3, 0.92, 0.58, 0.396, '#f4cad6', 'body');
    h.box(0, 0.92, 0.3, 0.74, 0.32, 0.356, '#f4cad6', 'body');
    h.box(0, 0.25, 0.3, 0.56, 0.28, 0.356, '#f4cad6', 'body');
    h.pair(0.38, 1.03, 0.1, 0.24, 0.24, 0.26, '#f4cad6', 'body');
    h.pair(0.45, 1.2, 0.1, 0.14, 0.18, 0.22, '#f4cad6', 'body');
    h.pair(0.38, 1.04, -0.025, 0.13, 0.14, 0.05, '#302d35', 'body');
    h.pair(0.2, 0.09, -0.04, 0.22, 0.18, 0.32, '#f2c6d3', 'limb');
    h.pair(0.46, 0.48, 0.3, 0.14, 0.16, 0.2, '#f4cad6', 'limb');
    h.box(0, 0.59, -0.24, 0.94, 0.54, 0.387, '#f4cad6', 'head');
    h.box(0, 1, -0.22, 0.76, 0.32, 0.327, '#f4cad6', 'head');
    h.pair(0.21, 0.63, -0.474, 0.26, 0.32, 0.12, '#f7f9fc', 'head');
    h.pair(0.2, 0.63, -0.534, 0.195, 0.26, 0.06, '#0b8f9e', 'head');
    h.pair(0.17, 0.71, -0.564, 0.06, 0.06, 0.03, '#ffffff', 'head');
    h.box(0, 0.44, -0.464, 0.12, 0.045, 0.07, '#7c4053', 'head');
    h.box(0.03, 1.276, -0.304, 0.44, 0.26, 0.3, '#f9d7e1', 'head');
    h.box(0.11, 1.086, -0.464, 0.22, 0.22, 0.1, '#f9d7e1', 'head');
    h.box(0.04, 1.006, -0.509, 0.12, 0.08, 0.05, '#e2a7ba', 'head');
  },
};

// #40 Wigglytuff — /tmp/opencode/refs/wigglytuff.json. Ovo rosa-claro de barriga branca, olhos azuis, orelhas largas em V e cachinho ondulado.
const WIGGLYTUFF: SpeciesArt = {
  build(h) {
    const rosa = '#f7dce2';
    const branco = '#fbf9fc';
    const carvao = '#38353a';

    // Corpo ovo rosa recuado em Z; cabeça concha frontal à frente (pivô estável para rosto e orelhas).
    h.box(0, 0.52, 0.16, 1.78, 0.84, 0.56, rosa, 'body');
    h.box(0, 1.1, 0.16, 1.92, 0.9, 0.56, rosa, 'body');
    h.box(0, 1.86, -0.29, 1.86, 1.2, 0.34, rosa, 'head');
    h.box(0, 2.52, -0.26, 1.42, 0.28, 0.32, rosa, 'head');

    // Barriga branca oval contínua até sob a boca, recuada atrás do plano do queixo para nunca cobrir o rosto.
    h.box(0, 0.2, -0.24, 1.06, 0.24, 0.4, branco, 'body');
    h.box(0, 0.64, -0.24, 1.5, 0.8, 0.4, branco, 'body');
    h.box(0, 1.12, -0.24, 1.22, 0.24, 0.4, branco, 'body');
    h.box(0, 1.25, -0.24, 0.86, 0.12, 0.4, branco, 'body');

    // Olhões azuis brilhantes e boca rosada pequena encostada no topo da barriga branca.
    h.pair(0.43, 2.02, -0.5, 0.42, 0.48, 0.14, '#f7fafc', 'head');
    h.pair(0.42, 2.01, -0.58, 0.31, 0.37, 0.06, '#1178c4', 'head');
    h.pair(0.36, 2.12, -0.62, 0.09, 0.09, 0.04, '#ffffff', 'head');
    h.box(0, 1.48, -0.52, 0.32, 0.13, 0.12, '#b06278', 'head');

    // Cachinho na testa acima dos olhos.
    h.box(-0.04, 2.5, -0.48, 0.56, 0.3, 0.2, '#f3cdd8', 'head');
    h.box(-0.1, 2.68, -0.46, 0.32, 0.12, 0.16, '#f3cdd8', 'head');

    // Orelhas longas em V (~38°) com pontas arredondadas e UMA mancha carvão central com larga margem rosa.
    h.pair(0.68, 2.48, -0.22, 0.46, 0.46, 0.24, rosa, 'head');
    h.pair(0.88, 2.84, -0.22, 0.44, 0.46, 0.24, rosa, 'head');
    h.pair(1.06, 3.18, -0.22, 0.38, 0.4, 0.24, rosa, 'head');
    h.pair(1.14, 3.4, -0.22, 0.26, 0.12, 0.22, rosa, 'head');
    h.pair(0.88, 2.86, -0.355, 0.2, 0.58, 0.07, carvao, 'head');

    // Dois pezinhos na base (bípede claro, sem braços laterais confundindo).
    h.pair(0.44, 0.14, 0.06, 0.38, 0.28, 0.54, rosa, 'limb');
  },
};

// #41 Zubat — /tmp/opencode/refs/zubat.json. Morcego azul sem olhos, bocarra preta com presas, orelhas magenta e asas roxas com garras azuis.
const ZUBAT: SpeciesArt = {
  build(h) {
    const azul = '#4c9ad8';
    const azulCorpo = '#4796d2';
    const rimAzul = '#3584bd';

    // Corpo/cabeça azul-celeste compacto e sem olhos, com ampla testa lisa azul.
    h.box(0, 0.94, 0.12, 0.5, 0.46, 0.4, azulCorpo, 'body');
    h.box(0, 1.32, -0.15, 0.74, 0.5, 0.28, azul, 'head');
    h.box(0, 1.6, -0.14, 0.5, 0.12, 0.26, azul, 'head');

    // Boca preta pequena e oval na metade inferior da face, só 2 caninos finos no teto com preto embaixo.
    h.box(0, 1.23, -0.32, 0.3, 0.24, 0.08, '#141118', 'head');
    h.box(0, 1.23, -0.32, 0.38, 0.14, 0.08, '#141118', 'head');
    h.pair(0.09, 1.3, -0.37, 0.05, 0.09, 0.05, '#ffffff', 'head');

    // Orelhas azuis pontudas centrais com miolo púrpura moderado (menos neon que as asas).
    h.pair(0.4, 1.66, -0.14, 0.26, 0.32, 0.28, azulCorpo, 'head');
    h.pair(0.49, 1.86, -0.14, 0.14, 0.16, 0.22, azulCorpo, 'head');
    h.pair(0.4, 1.65, -0.285, 0.12, 0.2, 0.05, '#9344ac', 'head');

    // Duas longas pernas/fios azuis finos pendurados até o chão.
    h.pair(0.18, 0.4, 0.08, 0.06, 0.8, 0.08, '#2e6ea4', 'limb');

    // Duas grandes membranas magenta contínuas em três colunas justapostas, pontas acima das orelhas.
    h.pair(0.26, 1.12, 0.16, 0.24, 0.5, 0.08, '#c246e2', 'wing');
    h.pair(0.5, 1.28, 0.16, 0.24, 0.62, 0.08, '#c94ce8', 'wing');
    h.pair(0.73, 1.5, 0.16, 0.24, 0.9, 0.08, '#c246e2', 'wing');
    // Bordas/falanges azuis finas em degraus ligados e borda externa contínua até a ponta.
    h.pair(0.26, 1.39, 0.14, 0.26, 0.06, 0.1, rimAzul, 'wing');
    h.pair(0.38, 1.48, 0.14, 0.05, 0.24, 0.1, rimAzul, 'wing');
    h.pair(0.51, 1.615, 0.14, 0.28, 0.06, 0.1, rimAzul, 'wing');
    h.pair(0.845, 1.48, 0.14, 0.05, 0.98, 0.1, rimAzul, 'wing');
  },
};

// #42 Golbat — /tmp/opencode/refs/golbat.json. Morcego grande de bocarra vinho imensa com quatro presas, língua rosa, olhos na testa e asas com falanges azuis.
// #42 Golbat — boca preta enorme com língua e presas brancas, olhos brancos
// na testa azul e grandes asas mauve de bordas azuis varrendo para trás.
// Coordenadas em unidades normalizadas (minX=-0,685, maxX=0,685,
// minY=0 nos pés, maxY=1,6 na ponta das asas).
// #42 Golbat — boca preta enorme com língua e presas, asas mauve de bordas
// azuis abertas em V e pernas azuis finas. Coordenadas no espaço final
// (minX=-0,685, maxX=0,685, minY=0 nas pernas, maxY=1,6 nas asas).
// #42 Golbat — boca preta imensa com presas e língua, olhos brancos na
// testa, asas mauve triangulares contínuas em V e pernas azuis finas.
// Coordenadas finais (minX=-0,685, maxX=0,685, minY=0, maxY=1,6).
// #42 Golbat — boca preta imensa com presas e língua, olhos brancos na
// testa e asas mauve triangulares inclinadas em V com falange azul.
// Coordenadas finais (minX=-0,685, maxX=0,685, minY=0, maxY=1,6).
const GOLBAT: SpeciesArt = {
  build(h) {
    const azul = '#358ab5';
    const azulEsc = '#2b769e';
    const boca = '#1b1620';
    const branco = '#f7f8fc';
    const rosa = '#d9688f';
    const asa = '#b36ca9';
    const asaClara = '#c77eba';
    const rim = '#2f80b4';

    // Corpo/cabeça azul oval suspenso acima das pernas.
    h.box(0, 0.86, 0.0, 0.50, 0.80, 0.44, azul, 'body');
    h.box(0, 1.30, -0.02, 0.44, 0.22, 0.38, azul, 'head');
    h.pair(0.18, 1.45, -0.02, 0.12, 0.13, 0.22, azul, 'head');
    h.box(0, 0.88, -0.23, 0.40, 0.54, 0.07, boca, 'head');
    h.box(0, 0.72, -0.27, 0.22, 0.14, 0.05, rosa, 'head');
    h.pair(0.14, 1.04, -0.27, 0.06, 0.17, 0.05, branco, 'head');
    h.pair(0.135, 0.70, -0.27, 0.055, 0.10, 0.05, branco, 'head');
    h.pair(0.15, 1.23, -0.22, 0.12, 0.06, 0.06, branco, 'head');
    h.pair(0.145, 1.23, -0.255, 0.05, 0.045, 0.03, '#181c24', 'head');

    // Duas pernas azuis finas até o chão (minY=0).
    h.pair(0.16, 0.23, 0.06, 0.07, 0.46, 0.08, azulEsc, 'limb');

    // Asas em leque triangular inclinado: cada coluna mais externa sobe
    // mais no fundo E no topo, formando uma diagonal contínua de ombro
    // (x≈0,25, y≈0,55..1,06) até a ponta longa (x≈0,685, y≈1,45..1,60).
    // Uma única cadeia contínua em Z evita frestas vistas de perfil.
    for (const s of [1, -1]) {
      h.box(s * 0.28, 0.80, 0.10, 0.16, 0.56, 0.30, asa, 'wing');       // 0,52..1,08
      h.box(s * 0.40, 0.96, 0.14, 0.16, 0.56, 0.28, asa, 'wing');        // 0,68..1,24
      h.box(s * 0.52, 1.13, 0.18, 0.16, 0.52, 0.26, asaClara, 'wing');   // 0,87..1,39
      h.box(s * 0.625, 1.365, 0.22, 0.12, 0.47, 0.24, asaClara, 'wing');  // 1,13..1,60
      // Falange azul acompanhando a diagonal do topo em 3 degraus colados.
      h.box(s * 0.34, 1.10, 0.12, 0.18, 0.05, 0.30, rim, 'wing');
      h.box(s * 0.48, 1.27, 0.16, 0.18, 0.05, 0.28, rim, 'wing');
    }
  },
};


// #37 Vulpix — filhote de raposa castanho-alaranjada, 6 cachos na testa e cauda enrolada.
const VULPIX: SpeciesArt = {
  build(h) {
    const pelo = '#b85c38';
    const peloEscuro = '#964126';
    const cacho = '#ef6a2c';
    const cachoEscuro = '#cf4f1c';
    const creme = '#f3dfbe';
    const orelhaInt = '#4b2a20';
    const olho = '#6f684d';
    const pupila = '#221915';
    const nariz = '#2b1d19';

    // Tronco compacto castanho-avermelhado com peito e placa creme.
    h.box(0, 0.38, 0.08, 0.46, 0.28, 0.64, pelo, 'body');
    h.box(0, 0.48, -0.22, 0.30, 0.30, 0.24, pelo, 'body');
    h.box(0, 0.41, -0.35, 0.26, 0.22, 0.08, creme, 'body');

    // Quatro patas curtas castanhas separadas em X e Z.
    h.pair(0.18, 0.15, -0.16, 0.14, 0.30, 0.17, peloEscuro, 'limb');
    h.pair(0.19, 0.15, 0.28, 0.15, 0.30, 0.18, peloEscuro, 'limb');

    // Cabeça de raposa com focinho curto projetado, nariz escuro e olhos verde-acinzentados grandes.
    h.box(0, 0.67, -0.32, 0.40, 0.32, 0.34, pelo, 'head');
    h.box(0, 0.59, -0.53, 0.20, 0.16, 0.20, pelo, 'head');
    h.box(0, 0.64, -0.64, 0.08, 0.06, 0.08, nariz, 'head');
    h.pair(0.13, 0.73, -0.50, 0.12, 0.14, 0.08, olho, 'head');
    h.pair(0.13, 0.725, -0.54, 0.08, 0.09, 0.07, pupila, 'head');

    // Orelhas grandes pontudas projetadas para os lados, com interior marrom-escuro na frente.
    h.pair(0.25, 0.85, -0.26, 0.20, 0.26, 0.14, pelo, 'head');
    h.pair(0.32, 1.01, -0.25, 0.12, 0.16, 0.10, peloEscuro, 'head');
    h.pair(0.26, 0.87, -0.34, 0.13, 0.17, 0.07, orelhaInt, 'head');

    // Seis cachos vermelho-alaranjados enrolados e escalonados no topo, deixando orelhas livres.
    h.box(0, 1.03, -0.24, 0.18, 0.22, 0.20, cacho, 'head');
    h.pair(0.12, 0.98, -0.30, 0.14, 0.20, 0.20, cacho, 'head');
    h.box(0, 0.92, -0.45, 0.20, 0.14, 0.12, cachoEscuro, 'head');

    // Cauda grande enrolada para trás e para cima: toca x = -0,47 e +0,47 (largura total = 0,94 = meta.width).
    h.box(0, 0.58, 0.42, 0.34, 0.34, 0.26, cachoEscuro, 'tail');
    h.box(0, 0.78, 0.56, 0.30, 0.38, 0.28, cacho, 'tail');
    h.pair(0.19, 0.74, 0.62, 0.22, 0.36, 0.26, cacho, 'tail');
    h.pair(0.36, 0.66, 0.60, 0.22, 0.28, 0.26, cachoEscuro, 'tail');
  },
};

// #58 Growlithe — filhote laranja de listras escuras, topete e peito creme e cauda curta.
const GROWLITHE: SpeciesArt = {
  build(h) {
    const laranja = '#e6843a';
    const listra = '#26282c';
    const creme = '#f2e2c4';
    const cremeSombra = '#dec49a';
    const orelhaInt = '#4a3c34';
    const olho = '#26201e';
    const nariz = '#26201e';

    // Corpo laranja compacto com duas faixas pretas largas envolvendo dorso e flancos.
    h.box(0, 0.47, 0.10, 0.64, 0.38, 0.72, laranja, 'body');
    h.box(0, 0.53, -0.02, 0.72, 0.26, 0.12, listra, 'body');
    h.box(0, 0.53, 0.30, 0.72, 0.24, 0.12, listra, 'body');

    // Peito/juba fofos creme-bege só na frente do peito, sem cobrir os flancos laranjas listrados.
    h.box(0, 0.53, -0.33, 0.38, 0.42, 0.24, creme, 'body');
    h.box(0, 0.34, -0.37, 0.26, 0.20, 0.20, creme, 'body');

    // Quatro patas laranjas com unhas creme (frontais com faixa preta), mantendo |x| máx em 0,49.
    h.pair(0.19, 0.17, -0.20, 0.16, 0.34, 0.18, laranja, 'limb');
    h.pair(0.19, 0.07, -0.21, 0.17, 0.14, 0.20, creme, 'limb');
    h.pair(0.19, 0.24, -0.20, 0.18, 0.08, 0.20, listra, 'limb');
    h.pair(0.21, 0.16, 0.34, 0.18, 0.32, 0.20, laranja, 'limb');

    // Cabeça laranja com focinho creme curto, nariz escuro e olhos pequenos escuros.
    h.box(0, 0.86, -0.32, 0.44, 0.34, 0.36, laranja, 'head');
    h.box(0, 0.79, -0.55, 0.30, 0.20, 0.20, creme, 'head');
    h.box(0, 0.85, -0.66, 0.10, 0.08, 0.08, nariz, 'head');
    h.pair(0.13, 0.94, -0.52, 0.09, 0.10, 0.10, olho, 'head');

    // Orelhas triangulares/caídas laterais com interior escuro.
    h.pair(0.27, 0.90, -0.28, 0.18, 0.24, 0.18, laranja, 'head');
    h.pair(0.275, 0.90, -0.38, 0.11, 0.16, 0.08, orelhaInt, 'head');

    // Topete creme grande e ondulado na testa subindo até y = 1,28.
    h.box(0, 1.05, -0.47, 0.32, 0.14, 0.20, creme, 'head');
    h.box(-0.04, 1.18, -0.42, 0.20, 0.20, 0.18, creme, 'head');
    h.box(0.11, 1.11, -0.43, 0.14, 0.14, 0.16, cremeSombra, 'head');

    // Cauda creme curta enrolada para cima em leque fofo, abrindo exatamente ±0,52 (largura 1,04 = meta.width).
    h.box(0, 0.56, 0.52, 0.26, 0.22, 0.28, cremeSombra, 'tail');
    h.box(0, 0.76, 0.66, 0.32, 0.30, 0.24, creme, 'tail');
    h.box(0, 0.93, 0.60, 0.24, 0.14, 0.22, creme, 'tail');
    h.pair(0.32, 0.74, 0.64, 0.40, 0.30, 0.28, creme, 'tail');
  },
};

// #60 Poliwag — girino azul redondo sem braços, barriga branca com espiral preta e cauda chata.
const POLIWAG: SpeciesArt = {
  build(h) {
    const azul = '#5791d2';
    const caudaAzul = '#93c6ee';
    const branco = '#f7f5ee';
    const preto = '#16161a';
    const rosa = '#f08bb0';
    const rosaEscura = '#d66b92';

    // Corpo esférico azul arredondado em degraus: largura máx 0,75 (±0,375) para sx = sy = 1.
    h.box(0, 0.34, 0.02, 0.60, 0.36, 0.48, azul, 'body');
    h.box(0, 0.52, 0.02, 0.75, 0.42, 0.56, azul, 'body');
    h.box(0, 0.82, 0.02, 0.68, 0.36, 0.52, azul, 'head');
    h.box(0, 1.04, 0.02, 0.46, 0.20, 0.38, azul, 'head');

    // Barriga branca enorme em disco octogonal ocupando a frente inferior.
    h.box(0, 0.44, -0.26, 0.56, 0.56, 0.12, branco, 'body');
    h.box(0, 0.44, -0.26, 0.64, 0.42, 0.12, branco, 'body');

    // Espiral preta contínua em 6 barras de 0,06, canal branco único aberto até a borda (sem "G" fechado).
    h.box(0, 0.58, -0.31, 0.46, 0.06, 0.12, preto, 'body');
    h.box(0.2, 0.42, -0.31, 0.06, 0.38, 0.12, preto, 'body');
    h.box(0.04, 0.26, -0.31, 0.38, 0.06, 0.12, preto, 'body');
    h.box(-0.12, 0.36, -0.31, 0.06, 0.26, 0.12, preto, 'body');
    h.box(-0.03, 0.46, -0.31, 0.24, 0.06, 0.12, preto, 'body');
    h.box(0.06, 0.42, -0.31, 0.06, 0.14, 0.12, preto, 'body');

    // Lábio/narizinho rosa discreto acima da barriga e olhos pretos grandes com brilho branco.
    h.box(0, 0.77, -0.29, 0.17, 0.11, 0.10, rosa, 'head');
    h.box(0, 0.77, -0.345, 0.09, 0.06, 0.05, rosaEscura, 'head');
    h.pair(0.19, 0.87, -0.25, 0.14, 0.21, 0.08, preto, 'head');
    h.pair(0.175, 0.92, -0.295, 0.05, 0.06, 0.05, branco, 'head');

    // Duas patinhas azuis visíveis na base, sem braços.
    h.pair(0.18, 0.13, -0.12, 0.16, 0.26, 0.22, azul, 'limb');

    // Cauda chata oval azul-clara comprida atrás com nervura central azul.
    h.box(0, 0.30, 0.38, 0.32, 0.10, 0.24, caudaAzul, 'tail');
    h.box(0, 0.28, 0.64, 0.46, 0.09, 0.34, caudaAzul, 'tail');
    h.box(0, 0.27, 0.89, 0.32, 0.08, 0.24, caudaAzul, 'tail');
    h.box(0, 0.32, 0.64, 0.08, 0.05, 0.56, azul, 'tail');
  },
};

// #61 Poliwhirl — corpo oval azul, braços com mãos brancas grandes, espiral e olhos salientes no topo.
const POLIWHIRL: SpeciesArt = {
  build(h) {
    const azul = '#5791d2';
    const branco = '#f4f5f2';
    const preto = '#16161a';
    const rosa = '#e8799a';
    const rosaEscura = '#c2597e';

    // Pés azuis firmes no chão (minY = 0) e pernas curtas no mesmo nível D.
    h.pair(0.21, 0.08, -0.08, 0.28, 0.16, 0.40, azul, 'limb');
    h.pair(0.21, 0.26, -0.02, 0.20, 0.24, 0.24, azul, 'limb');

    // Tronco oval azul vertical de bípede (frente azul em z = -0,24).
    h.box(0, 0.74, 0.03, 0.64, 0.88, 0.54, azul, 'body');

    // Barriga branca oval média com espiral preta clara.
    h.box(0, 0.62, -0.22, 0.44, 0.54, 0.14, branco, 'body');
    h.box(0, 0.62, -0.22, 0.54, 0.40, 0.14, branco, 'body');
    h.box(0, 0.80, -0.29, 0.34, 0.05, 0.08, preto, 'body');
    h.box(0.15, 0.64, -0.29, 0.05, 0.32, 0.08, preto, 'body');
    h.box(0.02, 0.48, -0.29, 0.30, 0.05, 0.08, preto, 'body');
    h.box(-0.11, 0.60, -0.29, 0.05, 0.26, 0.08, preto, 'body');
    h.box(0.0, 0.70, -0.29, 0.20, 0.05, 0.08, preto, 'body');
    h.box(-0.04, 0.60, -0.29, 0.08, 0.12, 0.08, preto, 'body');

    // Braços azuis e luvas brancas globulares nos flancos (externo = ±0,44).
    h.pair(0.30, 1.00, -0.06, 0.22, 0.18, 0.22, azul, 'body');
    h.pair(0.34, 0.98, -0.18, 0.20, 0.24, 0.22, branco, 'body');   // 0,34+0,10 = 0,44 exato!

    // Cabeça azul larga e arredondada, testa azul abaixo dos olhos.
    h.box(0, 1.20, 0.0, 0.66, 0.34, 0.48, azul, 'head');
    h.box(0, 1.08, -0.24, 0.17, 0.13, 0.10, rosa, 'head');
    h.box(0, 1.07, -0.29, 0.09, 0.07, 0.04, rosaEscura, 'head');

    // Dois globos oculares grandes no TOPO da cabeça: bolas brancas com
    // pupila preta GRANDE ocupando 70% da frente (não olhos finos com óculos).
    h.pair(0.18, 1.29, -0.02, 0.22, 0.20, 0.26, azul, 'head');     // globo azul atrás (y 1,19..1,39 → topo 1,39!)
    h.pair(0.18, 1.29, -0.16, 0.20, 0.20, 0.10, branco, 'head');   // esclera branca (topo 1,39)
    h.pair(0.17, 1.28, -0.22, 0.15, 0.16, 0.06, preto, 'head');    // pupila preta GRANDE centralizada
    h.pair(0.14, 1.33, -0.26, 0.05, 0.05, 0.04, branco, 'head');   // brilho pontual no canto
  },
};

// #46 Paras — aranha-inseto baixo de corpo laranja-terroso, 3 cogumelos vermelhos distintos e 3 presas brancas por lado.
const PARAS: SpeciesArt = {
  build(h) {
    const corpo = '#e08b30';
    const corpoClaro = '#ed9d44';
    const corpoEscuro = '#c47224';
    const perna = '#c8732b';
    const cog = '#d6362c';
    const cogTopo = '#e84839';
    const haste = '#f2e8cf';
    const pinta = '#f5f2e6';
    const olhoBranco = '#f4f5ef';
    const pupila = '#221e28';
    const presa = '#f5f3e8';

    // Corpo baixo arredondado ocre-laranja com saia mais larga de onde saem as patas.
    h.box(0, 0.37, 0.02, 0.56, 0.32, 0.52, corpo, 'body');
    h.box(0, 0.50, 0.04, 0.44, 0.12, 0.44, corpoClaro, 'body');
    h.box(0, 0.25, 0.02, 0.86, 0.14, 0.56, corpoEscuro, 'body');

    // Seis patinhas finas separadas em Z (3 pares bem individualizados tocando y=0, largura exata 0.91).
    h.pair(0.42, 0.12, -0.20, 0.08, 0.24, 0.12, perna, 'body');
    h.pair(0.42, 0.12, 0.02, 0.08, 0.24, 0.12, perna, 'body');
    h.pair(0.42, 0.12, 0.22, 0.08, 0.24, 0.12, perna, 'body');

    // Cogumelo central médio com cúpula arredondada e pintas brancas, separado dos laterais.
    h.box(0, 0.62, 0.08, 0.16, 0.28, 0.16, haste, 'body');
    h.box(0, 0.86, 0.08, 0.40, 0.28, 0.38, cog, 'body');
    h.box(0, 1.02, 0.08, 0.26, 0.16, 0.26, cogTopo, 'body');
    h.pair(0.10, 0.86, -0.12, 0.08, 0.08, 0.08, pinta, 'body');

    // Dois cogumelos laterais menores com pintas claras, bem descolados do chapéu central.
    h.pair(0.26, 0.58, 0.06, 0.14, 0.20, 0.14, haste, 'body');
    h.pair(0.34, 0.72, 0.06, 0.22, 0.16, 0.24, cog, 'body');
    h.pair(0.34, 0.72, -0.07, 0.09, 0.07, 0.08, pinta, 'body');

    // Olhos brancos com pupilas escuras na parte de cima do rosto; 3 presas brancas abaixo, apontando para fora.
    h.pair(0.15, 0.43, -0.26, 0.13, 0.12, 0.12, olhoBranco, 'head');
    h.pair(0.15, 0.43, -0.33, 0.06, 0.06, 0.10, pupila, 'head');
    h.pair(0.07, 0.26, -0.27, 0.05, 0.08, 0.12, presa, 'head');
    h.pair(0.13, 0.24, -0.27, 0.05, 0.08, 0.12, presa, 'head');
    h.pair(0.19, 0.22, -0.27, 0.05, 0.08, 0.12, presa, 'head');
  },
};

// #47 Parasect — um único cogumelo gigante rosa-coral de manchas amarelas, olhos brancos vazios e pinças curvas.
const PARASECT: SpeciesArt = {
  build(h) {
    const capAba = '#b93550';
    const capBase = '#d94b68';
    const capMid = '#e05c78';
    const pinta = '#f5dc62';
    const pinta2 = '#f8e78e';
    const branquias = '#3d2418';
    const sombra = '#4e2c1e';
    const corpo = '#9c5a2b';
    const olho = '#f5f6f0';
    const pinca = '#e88e2c';
    const pincaClara = '#f4a03c';
    const pincaPonta = '#c66e1c';
    const perna = '#5e341b';

    // Seis patas escuras finas por baixo/atrás (y mínimo = 0) e corpo sob o chapéu.
    h.pair(0.43, 0.14, -0.10, 0.10, 0.28, 0.10, perna, 'body');
    h.pair(0.43, 0.14, 0.08, 0.10, 0.28, 0.10, perna, 'body');
    h.pair(0.43, 0.14, 0.26, 0.10, 0.28, 0.10, perna, 'body');
    h.box(0, 0.44, 0.08, 0.84, 0.48, 0.72, corpo, 'body');
    h.box(0, 0.69, 0.06, 1.00, 0.12, 0.90, branquias, 'body');

    // Chapéu-cogumelo ÚNICO enorme em rosa-coral cobrindo quase todo o dorso (parte do corpo).
    h.box(0, 0.79, 0.06, 1.16, 0.16, 1.02, capAba, 'body');
    h.box(0, 0.95, 0.08, 0.96, 0.26, 0.86, capBase, 'body');
    h.box(0, 1.16, 0.10, 0.70, 0.24, 0.64, capMid, 'body');
    h.box(0, 1.34, 0.10, 0.40, 0.22, 0.38, capBase, 'body');

    // Manchas amarelas/creme redondas de forte contraste na frente e nas bordas superiores.
    h.pair(0.36, 0.79, -0.45, 0.18, 0.11, 0.10, pinta, 'body');
    h.box(0, 0.95, -0.36, 0.20, 0.12, 0.10, pinta, 'body');
    h.pair(0.32, 0.95, -0.36, 0.14, 0.11, 0.10, pinta2, 'body');
    h.pair(0.22, 1.08, -0.29, 0.13, 0.06, 0.10, pinta, 'body');
    h.box(0, 1.16, -0.23, 0.16, 0.11, 0.10, pinta2, 'body');

    // Olhos grandes brancos vazios claramente separados um do outro sob a aba escura do chapéu.
    h.box(0, 0.50, -0.28, 0.62, 0.30, 0.26, sombra, 'head');
    h.pair(0.16, 0.53, -0.44, 0.20, 0.22, 0.16, olho, 'head');

    // Duas grandes pinças laranja curvas salientes À FRENTE da face (curvando para dentro até o chão).
    h.pair(0.35, 0.44, -0.36, 0.22, 0.28, 0.24, pinca, 'body');
    h.pair(0.31, 0.26, -0.44, 0.20, 0.24, 0.20, pincaClara, 'body');
    h.pair(0.23, 0.11, -0.48, 0.12, 0.22, 0.16, pincaPonta, 'body');
  },
};

// #48 Venonat — bolinha peluda roxo-magenta sem asas, dois olhos vermelhos enormes e antenas com pontas claras.
const VENONAT: SpeciesArt = {
  build(h) {
    const pelo = '#8c55a5';
    const peloClaro = '#9e64b5';
    const peloEscuro = '#754293';
    const olho = '#e83b4a';
    const olhoClaro = '#f55c6a';
    const boca = '#2f1a2e';
    const presa = '#f2efe4';
    const antena = '#5e4234';
    const pontaAntena = '#f2f0e8';
    const pe = '#d2ba8e';

    // Duas patinhas pequenas cor de areia no chão (y mínimo = 0).
    h.pair(0.20, 0.09, -0.14, 0.20, 0.18, 0.26, pe, 'limb');

    // Bolinha peluda arredondada de roxo-magenta com tufos de pelugem nos flancos.
    h.box(0, 0.54, 0.02, 0.70, 0.48, 0.64, pelo, 'body');
    h.box(0, 0.26, 0.02, 0.56, 0.24, 0.52, peloEscuro, 'body');
    h.box(0, 0.54, 0.02, 0.52, 0.76, 0.50, peloClaro, 'body');
    h.box(0, 0.54, 0.02, 0.52, 0.56, 0.74, pelo, 'body');
    h.pair(0.30, 0.76, 0.02, 0.22, 0.20, 0.44, peloClaro, 'body');
    h.pair(0.32, 0.40, 0.04, 0.22, 0.20, 0.40, peloEscuro, 'body');
    h.pair(0.40, 0.56, 0.04, 0.15, 0.14, 0.24, peloClaro, 'body');
    h.box(0, 0.94, 0.04, 0.24, 0.14, 0.24, peloClaro, 'body');

    // Dois olhos VERMELHOS ENORMES quase encostando, sobrancelha de pelo e boca com presinhas.
    h.box(0, 0.55, -0.30, 0.64, 0.54, 0.20, pelo, 'head');
    h.pair(0.15, 0.57, -0.42, 0.24, 0.34, 0.14, olho, 'head');
    h.pair(0.15, 0.57, -0.46, 0.16, 0.40, 0.08, olho, 'head');
    h.pair(0.13, 0.65, -0.50, 0.08, 0.08, 0.06, olhoClaro, 'head');
    h.pair(0.18, 0.80, -0.40, 0.26, 0.12, 0.14, peloEscuro, 'head');
    h.box(0, 0.35, -0.41, 0.12, 0.06, 0.10, boca, 'head');
    h.pair(0.05, 0.31, -0.44, 0.04, 0.08, 0.08, presa, 'head');

    // Antenas finas levemente inclinadas com pontas claras arredondadas (altura máxima 1.15).
    h.pair(0.13, 0.98, -0.26, 0.06, 0.20, 0.08, antena, 'head');
    h.pair(0.17, 1.09, -0.26, 0.11, 0.12, 0.11, pontaAntena, 'head');
  },
};

// #49 Venomoth — mariposa fina com asas largas lilás em leque, 3 manchas vinho por asa e olhos rosa-fúcsia.
const VENOMOTH: SpeciesArt = {
  build(h) {
    const borda = '#6e4796';
    const asa = '#d2bcf6';
    const asaLuz = '#d3bcf4';
    const mancha = '#51256b';
    const corpo = '#7a55a6';
    const cabeca = '#a88ad2';
    const olho = '#ef4ca0';
    const focinho = '#d8d2e2';
    const antena = '#ece6f6';

    // Abdome curto (minY = 0 na ponta arredondada do abdome) + tórax peludo.
    h.box(0, 0.22, 0.06, 0.24, 0.44, 0.26, corpo, 'body');          // y 0..0,44 (minY = 0 EXATO)
    h.box(0, 0.52, 0.0, 0.34, 0.36, 0.32, corpo, 'body');           // tórax y 0,34..0,70

    // Leque de asas bicolor (borda roxa mais larga + placa lilás à frente) com
    // externo exato em ±0,63, e lóbulo inferior menor formando leque de mariposa.
    h.pair(0.48, 1.00, 0.08, 0.30, 0.68, 0.14, borda, 'wing');      // borda externa: x .33..0,63 EXATO
    h.pair(0.48, 1.02, 0.08, 0.26, 0.60, 0.16, asa, 'wing');        // placa lilás externa
    h.pair(0.23, 0.86, 0.08, 0.24, 0.56, 0.14, borda, 'wing');      // borda interna: x .11...35
    h.pair(0.23, 0.86, 0.08, 0.21, 0.50, 0.16, asa, 'wing');        // placa lilás interna
    h.pair(0.26, 0.46, 0.09, 0.26, 0.28, 0.14, asa, 'wing');        // lóbulo inferior

    // Três manchas vinho projetadas na frente das placas lilás.
    h.pair(0.23, 0.92, -0.01, 0.12, 0.13, 0.10, mancha, 'wing');
    h.pair(0.47, 1.08, -0.01, 0.13, 0.14, 0.10, mancha, 'wing');

    // Cabeça redonda no centro entre as asas (não torre lá em cima), com
    // olhos rosa-fúcsia grandes e focinho cinza com 2 presas pequenas.
    h.box(0, 0.94, -0.12, 0.36, 0.34, 0.32, cabeca, 'head');        // crânio y 0,77..1,11, frente -0,28
    h.box(0, 1.16, -0.10, 0.26, 0.12, 0.24, cabeca, 'head');        // coroa y 1,10..1,22
    h.pair(0.11, 0.96, -0.29, 0.15, 0.17, 0.08, olho, 'head');      // olhos rosa separados
    h.box(0, 0.82, -0.29, 0.15, 0.08, 0.08, focinho, 'head');
    h.pair(0.045, 0.77, -0.32, 0.04, 0.06, 0.04, '#f5f3fa', 'head');

    // Antenas finas claras subindo do topo da cabeça e abrindo para os lados,
    // chegando exatamente a y = 1,59 EXATO (únicas peças acima de 1,34 — são
    // finas e espalhadas para não lerem como chifres grossos).
    h.pair(0.10, 1.32, -0.12, 0.06, 0.24, 0.04, antena, 'head');    // haste: y 1,20..1,44 (sobrepo coroa 1,22 em 0,02 e X [0,07..0,13])
    h.pair(0.14, 1.51, -0.12, 0.06, 0.16, 0.04, antena, 'head');    // curva/ponta: x [0,11..0,17] sobrepo haste [0,07..0,13], topo 1,59 EXATO
  },
};

// #50 Diglett — cabeça cilíndrica marrom-terrosa saindo da terra escura (sem pernas nem braços).
const DIGLETT: SpeciesArt = {
  build(h) {
    const marrom = '#a87d4f';
    const marromClaro = '#b58c5d';
    const olho = '#231d18';
    const boca = '#d94862';
    const terra = '#5c3f2b';
    const terraClara = '#745236';
    const terraEscura = '#4b3323';
    const pedra = '#8a7f72';
    const pedraClara = '#9c9184';

    // Cilindro marrom de topo arredondado.
    h.box(0, 0.40, 0, 0.46, 0.56, 0.42, marrom, 'body');
    h.box(0, 0.68, 0, 0.38, 0.10, 0.36, marromClaro, 'body');
    h.box(0, 0.74, 0, 0.26, 0.08, 0.26, marromClaro, 'body');

    // Dois olhinhos pretos minúsculos próximos e boca fina rosa-vermelha em arco suave.
    h.box(0, 0.49, -0.19, 0.40, 0.34, 0.10, marrom, 'head');
    h.pair(0.07, 0.56, -0.25, 0.04, 0.09, 0.08, olho, 'head');
    h.box(0, 0.41, -0.25, 0.10, 0.04, 0.08, boca, 'head');
    h.pair(0.06, 0.43, -0.25, 0.04, 0.04, 0.08, boca, 'head');

    // Montinhos irregulares de solo e pedrinhas cinza-terrosas abraçando o pé (minY = 0, width = 0.68).
    h.box(0, 0.07, 0, 0.58, 0.14, 0.50, terra, 'body');
    h.box(-0.24, 0.09, -0.18, 0.20, 0.18, 0.24, terraClara, 'body');
    h.box(0.24, 0.10, -0.14, 0.20, 0.20, 0.26, terraEscura, 'body');
    h.box(-0.29, 0.08, 0.08, 0.10, 0.16, 0.22, pedra, 'body');
    h.box(0.29, 0.09, 0.06, 0.10, 0.18, 0.24, pedraClara, 'body');
    h.box(-0.10, 0.08, -0.25, 0.20, 0.16, 0.12, pedraClara, 'body');
    h.box(0.11, 0.07, -0.25, 0.16, 0.14, 0.12, terra, 'body');
    h.box(0, 0.10, 0.23, 0.38, 0.20, 0.16, terraEscura, 'body');
  },
};

// #51 Dugtrio — três cabeças de Diglett em triângulo compacto (meio mais alta/grossa, laterais menores) numa base de terra.
const DUGTRIO: SpeciesArt = {
  build(h) {
    const meio = '#a87e50';
    const meioClaro = '#b88f5e';
    const esq = '#9a7346';
    const esqClaro = '#ad8557';
    const dir = '#916b41';
    const dirClaro = '#a47d52';
    const olho = '#231d18';
    const boca = '#d94a5c';
    const terra = '#5a3d28';
    const terraClara = '#745136';
    const terraEscura = '#493120';
    const pedraTerra = '#8a7d6d';

    // Três cilindros justapostos em triângulo (central recuado e mais alto, laterais finas e avançadas).
    h.box(0, 0.61, 0.10, 0.36, 0.94, 0.34, meio, 'body');
    h.box(0, 1.11, 0.10, 0.26, 0.08, 0.26, meioClaro, 'body');
    h.box(-0.29, 0.47, -0.06, 0.28, 0.66, 0.30, esq, 'body');
    h.box(-0.29, 0.80, -0.06, 0.20, 0.08, 0.22, esqClaro, 'body');
    h.box(0.29, 0.45, -0.10, 0.28, 0.62, 0.30, dir, 'body');
    h.box(0.29, 0.76, -0.10, 0.20, 0.08, 0.22, dirClaro, 'body');

    // Rosto central mais alto com olhos minúsculos e boca vermelha larga em arco.
    h.box(0, 0.92, -0.07, 0.30, 0.30, 0.12, meio, 'head');
    h.pair(0.07, 0.97, -0.14, 0.04, 0.08, 0.08, olho, 'head');
    h.box(0, 0.85, -0.14, 0.13, 0.05, 0.08, boca, 'head');
    h.pair(0.07, 0.87, -0.14, 0.04, 0.04, 0.08, boca, 'head');

    // Rosto esquerdo.
    h.box(-0.29, 0.65, -0.22, 0.24, 0.26, 0.12, esq, 'head');
    h.box(-0.35, 0.70, -0.29, 0.04, 0.07, 0.08, olho, 'head');
    h.box(-0.23, 0.70, -0.29, 0.04, 0.07, 0.08, olho, 'head');
    h.box(-0.29, 0.59, -0.29, 0.12, 0.05, 0.08, boca, 'head');

    // Rosto direito em tom de marrom levemente mais escuro.
    h.box(0.29, 0.62, -0.26, 0.24, 0.26, 0.12, dir, 'head');
    h.box(0.23, 0.67, -0.33, 0.04, 0.07, 0.08, olho, 'head');
    h.box(0.35, 0.67, -0.33, 0.04, 0.07, 0.08, olho, 'head');
    h.box(0.29, 0.56, -0.33, 0.12, 0.05, 0.08, boca, 'head');

    // Única base irregular de terra em pedregulhos de tons variados tocando minY=0 e largura exata 0.95.
    h.box(0, 0.07, 0.02, 0.84, 0.14, 0.58, terra, 'body');
    h.box(-0.41, 0.09, -0.04, 0.13, 0.18, 0.34, terraClara, 'body');
    h.box(0.41, 0.08, -0.06, 0.13, 0.16, 0.34, terraEscura, 'body');
    h.box(-0.22, 0.09, -0.25, 0.28, 0.18, 0.18, pedraTerra, 'body');
    h.box(0.03, 0.07, -0.27, 0.24, 0.14, 0.16, terraEscura, 'body');
    h.box(0.26, 0.09, -0.25, 0.28, 0.18, 0.18, terraClara, 'body');
    h.box(0, 0.10, 0.26, 0.42, 0.20, 0.18, terraEscura, 'body');
  },
};

export const ART_B02: Readonly<Record<number, SpeciesArt>> = {
  32: NIDORAN_M,
  33: NIDORINO,
  34: NIDOKING,
  35: CLEFAIRY,
  36: CLEFABLE,
  37: VULPIX,
  38: NINETALES,
  39: JIGGLYPUFF,
  40: WIGGLYTUFF,
  41: ZUBAT,
  42: GOLBAT,
  43: ODDISH,
  44: GLOOM,
  45: VILEPLUME,
  46: PARAS,
  47: PARASECT,
  48: VENONAT,
  49: VENOMOTH,
  50: DIGLETT,
  51: DUGTRIO,
  52: MEOWTH,
  53: PERSIAN,
  54: PSYDUCK,
  55: GOLDUCK,
  56: MANKEY,
  57: PRIMEAPE,
  58: GROWLITHE,
  59: ARCANINE,
  60: POLIWAG,
  61: POLIWHIRL,
};
