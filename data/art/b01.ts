// Arte voxel autoral do lote B01 (#0001–#0031).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades em
// blocos do porte declarado (a normalização escala o conjunto ao porte, então
// o que importa aqui é a PROPORÇÃO entre as peças). Cores por região vêm da
// ficha, não da paleta de tipo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #2 Ivysaur — ficha /tmp/opencode/refs/ivysaur.json.
const IVYSAUR: SpeciesArt = {
  build(h) {
    const pele = '#64aeb8';
    const mancha = '#246077';
    const marfim = '#eef3ef';
    const iris = '#a83850';
    const folha = '#4c8f67';
    const pontaFolha = '#65a778';
    const rosa = '#c85e7c';
    const petala = '#e38da0';

    // Tronco baixo e comprido, sustentado por dois pares de patas robustas.
    h.box(0, 0.34, 0.08, 0.49, 0.36, 0.62, pele, 'body', { name: 'tronco' });
    h.pair(0.19, 0.16, -0.21, 0.22, 0.32, 0.24, pele, 'limb');
    h.pair(0.185, 0.14, 0.30, 0.19, 0.28, 0.23, pele, 'limb');
    h.pair(0.192, 0.036, -0.329, 0.11, 0.055, 0.048, marfim, 'limb');
    h.pair(0.249, 0.363, 0.189, 0.035, 0.121, 0.134, mancha, 'body');

    // Cabeça projetada, com focinho baixo, orelhas de gato e presas.
    h.box(0, 0.445, -0.285, 0.508, 0.294, 0.355, pele, 'head');
    h.box(0, 0.373, -0.443, 0.469, 0.205, 0.185, pele, 'head');
    h.box(0, 0.409, -0.496, 0.37, 0.091, 0.132, pele, 'head');
    h.pair(0.215, 0.616, -0.28, 0.105, 0.127, 0.138, pele, 'head');
    h.pair(0.218, 0.499, -0.463, 0.105, 0.096, 0.092, marfim, 'head');
    h.pair(0.219, 0.486, -0.505, 0.074, 0.078, 0.043, iris, 'head');
    h.pair(0.157, 0.358, -0.548, 0.043, 0.061, 0.04, marfim, 'head');
    h.box(0.03, 0.532, -0.457, 0.074, 0.053, 0.038, mancha, 'head');

    // Os dois pares de folhas abrem em raios, com pontas em alturas
    // diferentes para que a copa leia também de perfil.
    h.pair(0.143, 0.536, 0.109, 0.28, 0.101, 0.378, folha, 'body');
    h.pair(0.298, 0.568, 0.038, 0.207, 0.084, 0.24, pontaFolha, 'body');
    h.pair(0.252, 0.625, 0.292, 0.197, 0.16, 0.234, folha, 'body');
    h.box(...h.at('tronco.top', 0, 0.194, 0.098), 0.306, 0.322, 0.279, rosa, 'body', { name: 'botao' });
    h.box(...h.at('botao', 0.043, 0.195, 0.033), 0.169, 0.254, 0.162, rosa, 'body');
    h.box(...h.at('botao', -0.087, 0.101, -0.062), 0.109, 0.246, 0.171, petala, 'body');
  },
};

// #8 Wartortle — ficha /tmp/opencode/refs/wartortle.json.
const WARTORTLE: SpeciesArt = {
  build(h) {
    const pele = '#7582cd';
    const pluma = '#a9dfdf';
    const luzPluma = '#c7edef';
    const casco = '#80715d';
    const borda = '#d6e0ef';
    const plastron = '#f4e3ad';
    const sombraPlastron = '#cbaf79';
    const olho = '#513442';
    const branco = '#f6f7ef';

    // Casco abaulado para trás, com borda branca e plastrão saliente.
    h.box(0, 0.423, 0.022, 0.505, 0.468, 0.311, borda, 'body');
    h.box(0, 0.432, 0.155, 0.452, 0.426, 0.267, casco, 'body');
    h.box(0, 0.44, 0.268, 0.335, 0.32, 0.113, casco, 'body');
    h.box(0, 0.399, -0.152, 0.329, 0.365, 0.125, sombraPlastron, 'body');
    h.box(0, 0.454, -0.187, 0.434, 0.31, 0.073, plastron, 'body');

    h.pair(0.189, 0.147, -0.013, 0.204, 0.27, 0.207, pele, 'limb');
    h.pair(0.216, 0.05, -0.075, 0.199, 0.1, 0.251, pele, 'limb');
    h.pair(0.275, 0.49, -0.116, 0.2, 0.142, 0.207, pele, 'limb');

    // Crânio redondo com focinho curto e pequenos dentes à mostra.
    h.box(0, 0.765, -0.104, 0.42, 0.267, 0.349, pele, 'head');
    h.box(0, 0.686, -0.16, 0.481, 0.185, 0.355, pele, 'head');
    h.pair(0.143, 0.741, -0.334, 0.104, 0.117, 0.048, branco, 'head');
    h.pair(0.126, 0.726, -0.359, 0.061, 0.089, 0.029, olho, 'head');
    h.pair(0.154, 0.613, -0.333, 0.037, 0.042, 0.042, branco, 'head');

    h.pair(0.205, 0.843, -0.046, 0.125, 0.179, 0.144, pluma, 'head');
    h.pair(0.269, 0.949, -0.007, 0.115, 0.17, 0.125, pluma, 'head');
    h.pair(0.315, 1.033, 0.012, 0.069, 0.101, 0.09, luzPluma, 'head');

    // A pluma sai baixa do casco e se curva para dentro na ponta.
    h.box(0.157, 0.242, 0.278, 0.207, 0.131, 0.221, pluma, 'tail');
    h.box(0.277, 0.296, 0.399, 0.24, 0.188, 0.244, pluma, 'tail');
    h.box(0.382, 0.446, 0.513, 0.154, 0.23, 0.166, pluma, 'tail');
    h.box(0.333, 0.579, 0.459, 0.188, 0.131, 0.204, luzPluma, 'tail');
    h.box(0.25, 0.556, 0.365, 0.102, 0.099, 0.091, luzPluma, 'tail');
  },
};

// #12 Butterfree — ficha /tmp/opencode/refs/butterfree.json.
// Inseto em voo: quatro lóbulos brancos com contorno escuro, olhos grandes e
// vermelhos sobre cabeça roxa, duas antenas e pés azul-turquesa. O corpo
// projeta-se para a frente do plano das asas, para também ler de perfil.
const BUTTERFREE: SpeciesArt = {
  build(h) {
    const asa = '#e8eef8';      // branco azul-pálido das asas
    const preto = '#20202b';    // bordas, manchas e antenas
    const roxo = '#5a4a8f';     // corpo (cabeça + abdome)
    const olhoV = '#d84838';    // olhos compostos vermelhos
    const turq = '#58c8d8';     // boca, mãos e pés

    h.box(0, 0.56, -0.115, 0.32, 0.27, 0.31, roxo, 'head', { name: 'cabeca' });
    h.box(0, 0.33, -0.025, 0.25, 0.27, 0.25, roxo, 'body', { name: 'abdome' });
    h.pair(0.102, 0.575, -0.268, 0.125, 0.165, 0.095, olhoV, 'head', { name: 'olhos' });
    h.box(0, 0.48, -0.263, 0.085, 0.06, 0.07, turq, 'head', { name: 'boca' });
    h.pair(0.095, 0.345, -0.126, 0.056, 0.08, 0.07, turq, 'limb', { name: 'maos' });
    h.pair(0.068, 0.122, -0.045, 0.082, 0.19, 0.09, turq, 'limb', { name: 'pes' });

    h.pair(0.105, 0.8, -0.12, 0.036, 0.25, 0.044, preto, 'head', { name: 'antenasBase' });
    h.pair(0.14, 0.95, -0.125, 0.07, 0.115, 0.07, preto, 'head', { name: 'antenasPonta' });

    // O leque superior tem uma raiz baixa e uma ponta mais alta e larga.
    // As placas claras cobrem as duas faces da borda preta, sem pintar
    // toda a traseira de preto nem deixar uma fenda no meio do lóbulo.
    h.pair(0.28, 0.52, 0.04, 0.39, 0.44, 0.125, preto, 'wing', { name: 'bordaInterna' });
    h.pair(0.54, 0.68, 0.055, 0.49, 0.66, 0.125, preto, 'wing', { name: 'bordaExterna' });
    h.pair(0.31, 0.52, 0.04, 0.36, 0.375, 0.16, asa, 'wing', { name: 'asaInterna' });
    h.pair(0.54, 0.68, 0.055, 0.415, 0.58, 0.16, asa, 'wing', { name: 'asaExterna' });
    h.pair(0.585, 0.755, -0.03, 0.1, 0.115, 0.043, preto, 'wing', { name: 'mancha' });
    h.pair(0.57, 0.972, 0.066, 0.29, 0.102, 0.13, asa, 'wing', { name: 'pontaClara' });

    // Lóbulos inferiores mais curtos, estreitos e afastados um do outro
    // pelos pés; a união só na raiz deixa uma reentrância no contorno.
    h.pair(0.26, 0.23, 0.057, 0.33, 0.31, 0.12, preto, 'wing', { name: 'bordaInf' });
    h.pair(0.26, 0.243, 0.057, 0.26, 0.244, 0.156, asa, 'wing', { name: 'asaInf' });
  },
};

// #16 Pidgey — ficha /tmp/opencode/refs/pidgey.json.
// Silhueta: passarinho redondo e compacto quase sem pescoço, corpo em ovo
// inclinado para frente; peito creme contrastando com dorso marrom; crista
// de penas espetadas no topo; bico rosado curto; asas dobradas nos flancos;
// cauda curta em leque horizontal; pés rosados de garras claras.
const PIDGEY: SpeciesArt = {
  build(h) {
    const marrom = '#a0683c';   // dorso, cabeça, asas e cauda
    const cristaC = '#8f5a30';  // crista (marrom mais escuro/quente)
    const creme = '#f2ecc2';    // peito, barriga e faixas
    const mascC = '#3a2e22';    // mancha escura em torno do olho
    const rosa = '#c99ab5';     // bico, pernas e pés
    const garra = '#e8e8e8';    // garras claras
    const olhoC = '#1b1a24';

    // Pernas e pés rosados CONSPÍCUOS — na arte o rosa-carne de bico e pés é o
    // que separa o Pidgey de um passarinho marrom qualquer. Pés grandes e chatos.
    h.pair(0.08, 0.1, 0.02, 0.06, 0.2, 0.06, rosa, 'limb', { name: 'pernas' });
    h.pair(0.08, 0.035, -0.05, 0.11, 0.06, 0.2, rosa, 'limb', { name: 'pes' });
    h.pair(0.08, 0.045, -0.15, 0.05, 0.045, 0.05, garra, 'limb', { name: 'garras' });

    // Corpo em ovo INCLINADO para frente: na arte o Pidgey se debruça sobre as
    // pernas, com o peito creme dominando toda a frente. Duas massas em degrau:
    // base mais recuada e peito projetado, e a massa creme ampla cobrindo a
    // frente inteira — sem ela o bicho vira um mamífero genérico de avental.
    h.box(0, 0.36, 0.06, 0.36, 0.4, 0.4, marrom, 'body', { name: 'corpo' });
    h.box(0, 0.42, -0.12, 0.3, 0.3, 0.2, creme, 'body', { name: 'peitoVolume' });
    h.box(0, 0.36, -0.23, 0.28, 0.26, 0.04, creme, 'body', { name: 'peito' });
    h.box(0, 0.55, -0.2, 0.22, 0.1, 0.04, creme, 'body', { name: 'peitoAlto' });

    // Cabeça fundida ao tronco (sem pescoço), marrom, quase esférica, alta.
    h.box(0, 0.71, -0.06, 0.28, 0.26, 0.28, marrom, 'head', { name: 'cabeca' });
    h.box(0, 0.81, -0.02, 0.22, 0.1, 0.22, marrom, 'head', { name: 'coroa' });
    // Máscara escura em torno dos olhos + olho negro + faixa creme sobre o olho.
    h.pair(0.125, 0.73, -0.17, 0.03, 0.08, 0.07, mascC, 'head', { name: 'mascara' });
    h.pair(0.07, 0.73, -0.21, 0.075, 0.09, 0.015, '#f0ead0', 'head', { name: 'olhosBase' });
    h.pair(0.07, 0.73, -0.225, 0.045, 0.06, 0.015, olhoC, 'head', { name: 'olhosFrontais' });

    // Bico rosado curto e grosso, projetado à frente do rosto — bloco único
    // grande o bastante para ler de frente (antes ficava escondido atrás do peito).
    h.box(0, 0.67, -0.29, 0.1, 0.1, 0.16, rosa, 'head', { name: 'bico' });
    h.box(0, 0.61, -0.33, 0.07, 0.05, 0.09, rosa, 'head', { name: 'bicoPonta' });

    // Crista de penas espetadas: 3 espinhos largos sobrepostos recuando para trás.
    h.box(0, 0.9, -0.05, 0.09, 0.17, 0.07, cristaC, 'head', { name: 'crista1' });
    h.box(0, 0.86, 0.04, 0.09, 0.16, 0.07, cristaC, 'head', { name: 'crista2' });
    h.box(0, 0.81, 0.12, 0.08, 0.14, 0.07, cristaC, 'head', { name: 'crista3' });

    // Asas dobradas contra os flancos: painel marrom com borda creme embaixo.
    h.pair(0.21, 0.38, 0.05, 0.04, 0.24, 0.26, marrom, 'wing', { name: 'asas' });
    h.pair(0.21, 0.25, 0.08, 0.04, 0.05, 0.2, creme, 'wing', { name: 'bordaAsa' });

    // Cauda em leque HORIZONTAL projetada para trás — longa o bastante para
    // ler de lado: é o que alonga a silhueta e a tira do formato de "urso".
    h.pair(0.05, 0.4, 0.36, 0.1, 0.05, 0.3, marrom, 'tail', { name: 'cauda' });
    h.box(0, 0.44, 0.3, 0.14, 0.05, 0.18, marrom, 'tail', { name: 'caudaMeio' });
  },
};

// #17 Pidgeotto — ave maior e mais alongada que o Pidgey: CRISTA RUBRA dupla
// de dois filetes longos varrendo para trás (o traço decisivo), faixa preta
// atravessando o olho, bico rosado curto, barriga creme, asas grandes
// semidobertas em degraus, pernas rosadas e cauda curta em leque largo com
// faixas marrom/amarelo/rubro.
const PIDGEOTTO: SpeciesArt = {
  build(h) {
    const marrom = '#a0683c';      // dorso, cabeça e cauda
    const asaClara = '#e8d9ae';    // face das asas em degraus
    const asaPonta = '#8f5a30';    // ponta marrom das asas
    const creme = '#f2ecc2';       // barriga e peito
    const rubro = '#c94f3d';       // crista rubra
    const rubroEscuro = '#a83a2c'; // pontas da crista e da cauda
    const amareloCauda = '#e8c85a';// faixa amarela da cauda
    const rosa = '#d59bb8';        // bico, pernas e pés
    const garra = '#e8e8e8';
    const preto = '#26202a';       // faixa do olho
    const olhoClaro = '#f0ead0';

    // Pernas rosadas com pés e garras claras no mesmo centro X por membro.
    h.pair(0.09, 0.11, 0.01, 0.055, 0.22, 0.055, rosa, 'limb');
    h.pair(0.09, 0.035, -0.04, 0.1, 0.06, 0.2, rosa, 'limb');
    h.pair(0.09, 0.04, -0.155, 0.11, 0.045, 0.06, garra, 'limb');

    // Corpo alongado, marrom no dorso e creme na frente.
    h.box(0, 0.38, 0.05, 0.38, 0.42, 0.42, marrom, 'body');
    h.box(0, 0.39, -0.14, 0.3, 0.34, 0.12, creme, 'body');
    h.box(0, 0.56, -0.15, 0.24, 0.1, 0.1, creme, 'body');

    // Cabeça com faixa preta atravessando o olho claro e bico rosado curto.
    h.box(0, 0.73, -0.05, 0.3, 0.3, 0.3, marrom, 'head');
    h.pair(0.12, 0.75, -0.12, 0.12, 0.055, 0.12, preto, 'head');
    h.pair(0.1, 0.75, -0.185, 0.055, 0.065, 0.03, olhoClaro, 'head');
    h.box(0, 0.68, -0.24, 0.1, 0.09, 0.14, rosa, 'head');
    h.box(0, 0.645, -0.315, 0.07, 0.05, 0.07, rosa, 'head');

    // CRISTA RUBRA dupla: dois filetes longos varrendo para trás da cabeça.
    h.pair(0.055, 0.915, -0.03, 0.055, 0.1, 0.24, rubro, 'head');
    h.box(0.085, 0.9, 0.21, 0.05, 0.07, 0.3, rubroEscuro, 'head');
    h.box(-0.085, 0.9, 0.21, 0.05, 0.07, 0.3, rubroEscuro, 'head');

    // Asas grandes semidobertas em degraus subindo para fora; raiz encostada
    // no ombro (pivô da asa em render.ts), ponta marrom.
    h.pair(0.27, 0.59, 0.03, 0.28, 0.34, 0.05, asaClara, 'wing');
    h.pair(0.49, 0.71, 0.03, 0.24, 0.27, 0.05, creme, 'wing');
    h.pair(0.62, 0.82, 0.03, 0.15, 0.18, 0.045, asaPonta, 'wing');

    // Cauda curta em leque largo alargando para trás: marrom, amarelo, rubro.
    h.box(0, 0.34, 0.3, 0.24, 0.05, 0.18, marrom, 'tail');
    h.box(0, 0.33, 0.43, 0.34, 0.045, 0.14, amareloCauda, 'tail');
    h.box(0, 0.32, 0.53, 0.42, 0.045, 0.14, rubro, 'tail');
  },
};

// #18 Pidgeot — ave MAIOR que o Pidgeotto: crista com dois filetes MUITO
// longos (dourado em cima, rubro embaixo) fluindo para trás passando do
// corpo (o traço decisivo), faixa preta no olho, asas grandes abertas,
// barriga creme, cauda longa em leque VERMELHO vivo e patas rosadas curtas.
const PIDGEOT: SpeciesArt = {
  build(h) {
    const marrom = '#a0683c';
    const asaClara = '#e8d9ae';
    const asaPonta = '#8f5a30';
    const creme = '#f2ecc2';
    const dourado = '#e0a83c';     // filete superior da crista
    const rubro = '#d84a35';       // filete inferior da crista e cauda
    const rubroVivo = '#e05a30';   // ponta do leque da cauda
    const rosa = '#d59bb8';
    const garra = '#e8e8e8';
    const preto = '#26202a';
    const olhoClaro = '#f0ead0';

    // Patas rosadas curtas e recolhidas, pés e garras no mesmo centro X.
    h.pair(0.09, 0.11, 0.02, 0.055, 0.22, 0.055, rosa, 'limb');
    h.pair(0.09, 0.03, -0.02, 0.09, 0.05, 0.16, rosa, 'limb');
    h.pair(0.09, 0.035, -0.115, 0.09, 0.04, 0.05, garra, 'limb');

    // Tronco maior, peito creme projetado na frente.
    h.box(0, 0.42, 0.04, 0.4, 0.44, 0.44, marrom, 'body');
    h.box(0, 0.42, -0.15, 0.32, 0.36, 0.12, creme, 'body');
    h.box(0, 0.6, -0.16, 0.26, 0.1, 0.1, creme, 'body');

    // Cabeça alta com faixa preta no olho e bico rosado.
    h.box(0, 0.79, -0.05, 0.3, 0.32, 0.3, marrom, 'head');
    h.pair(0.12, 0.81, -0.13, 0.12, 0.055, 0.12, preto, 'head');
    h.pair(0.1, 0.81, -0.19, 0.055, 0.065, 0.03, olhoClaro, 'head');
    h.box(0, 0.74, -0.25, 0.1, 0.09, 0.15, rosa, 'head');
    h.box(0, 0.705, -0.32, 0.07, 0.05, 0.08, rosa, 'head');

    // CRISTA MUITO LONGA: filete dourado sobre filete rubro, três segmentos
    // em cascata fluindo para trás até passar o fim do corpo — bem mais
    // longa que a do Pidgeotto, é o que separa as duas espécies.
    h.box(0, 0.98, -0.05, 0.08, 0.09, 0.3, dourado, 'head');
    h.box(0, 0.95, 0.2, 0.07, 0.07, 0.32, dourado, 'head');
    h.box(0, 0.9, 0.44, 0.06, 0.06, 0.34, dourado, 'head');
    h.box(0, 0.92, -0.03, 0.07, 0.07, 0.28, rubro, 'head');
    h.box(0, 0.885, 0.2, 0.06, 0.06, 0.3, rubro, 'head');
    h.box(0, 0.84, 0.45, 0.055, 0.06, 0.32, rubro, 'head');

    // Asas grandes abertas em degraus, raiz no ombro, ponta marrom.
    h.pair(0.28, 0.63, 0.03, 0.3, 0.36, 0.05, asaClara, 'wing');
    h.pair(0.52, 0.75, 0.03, 0.26, 0.28, 0.05, creme, 'wing');
    h.pair(0.66, 0.86, 0.03, 0.16, 0.18, 0.045, asaPonta, 'wing');

    // Cauda longa em leque vermelho vivo, alargando para trás.
    h.box(0, 0.34, 0.34, 0.32, 0.05, 0.26, rubro, 'tail');
    h.box(0, 0.32, 0.52, 0.44, 0.05, 0.22, rubroVivo, 'tail');
  },
};

// #20 Raticate — roedor BÍPEDE rugindo, maior e mais robusto que o Rattata:
// DENTES INCISIVOS ENORMES brancos à frente da boca aberta (o traço
// decisivo), bigodes longos brancos para os lados, orelhas redondas grandes
// de interior escuro, olho furioso, barriga e focinho creme, braços curtos
// com garras, pernas traseiras grossas e cauda longa fina enrolando para
// cima com anéis escuros segmentados.
const RATICATE: SpeciesArt = {
  build(h) {
    const pelo = '#b07a3e';       // marrom-dourado do dorso
    const peloClaro = '#c99a63';  // pés e anéis claros da cauda
    const creme = '#f2e3b8';      // barriga e focinho
    const escuro = '#4a2c14';     // interior das orelhas e anel da cauda
    const bocaC = '#9e4458';      // interior da boca aberta
    const dente = '#f6f3e6';      // incisivos e bigodes
    const olhoC = '#1b1a24';

    // Pernas traseiras grossas de bípede; pés claros no mesmo centro X.
    h.pair(0.19, 0.17, 0.03, 0.2, 0.34, 0.26, pelo, 'limb');
    h.pair(0.19, 0.045, -0.05, 0.18, 0.09, 0.28, peloClaro, 'limb');

    // Tronco robusto em duas massas, barriga creme na frente.
    h.box(0, 0.33, 0.05, 0.5, 0.36, 0.42, pelo, 'body');
    h.box(0, 0.59, 0.02, 0.46, 0.28, 0.4, pelo, 'body');
    h.box(0, 0.42, -0.16, 0.36, 0.44, 0.12, creme, 'body');

    // Braços curtos com garras claras, no mesmo centro X por membro.
    h.pair(0.27, 0.5, -0.12, 0.13, 0.26, 0.15, pelo, 'limb');
    h.pair(0.27, 0.36, -0.2, 0.12, 0.07, 0.12, dente, 'limb');

    // Cabeça com focinho creme e boca aberta rugindo.
    h.box(0, 0.87, -0.05, 0.44, 0.36, 0.38, pelo, 'head');
    h.box(0, 0.8, -0.25, 0.3, 0.2, 0.14, creme, 'head');
    h.box(0, 0.78, -0.33, 0.24, 0.22, 0.06, bocaC, 'head');

    // INCISIVOS ENORMES: dois blocos brancos grandes à frente da boca.
    h.pair(0.065, 0.79, -0.375, 0.105, 0.26, 0.045, dente, 'head');

    // Olho escuro furioso logo acima do focinho.
    h.pair(0.115, 0.93, -0.235, 0.09, 0.11, 0.04, olhoC, 'head');

    // Orelhas redondas grandes com interior escuro-marrom na face frontal.
    h.pair(0.2, 1.04, -0.02, 0.19, 0.21, 0.09, pelo, 'head');
    h.pair(0.2, 1.04, -0.075, 0.12, 0.14, 0.04, escuro, 'head');

    // BIGODES longos brancos para os lados: dois filetes finos por lado,
    // enraizados na frente da cabeça e vazando da silhueta.
    h.pair(0.29, 0.84, -0.22, 0.36, 0.025, 0.03, dente, 'head');
    h.pair(0.26, 0.77, -0.22, 0.28, 0.022, 0.028, dente, 'head');

    // Cauda longa fina enrolando para cima atrás do corpo, com anéis
    // escuros segmentados alternando com o pelo claro.
    h.chain(0.17, 0.3, 0.24, 0.05, 0.13, 0.09, 3, [[0.09, 0.13, 0.18], [0.07, 0.15, 0.15], [0.06, 0.17, 0.12]], [peloClaro, escuro, peloClaro], 'tail');
  },
};

// #21 Spearow — ficha /tmp/opencode/refs/spearow.json.
// Silhueta: pássaro ereto e agressivo; cabeça dominada por juba de penas
// espetadas marrom em zig-zag que desce até o peito; asas vermelho-salmão de
// pontas creme parcialmente abertas; bico comprido e bicudo; pernas longas.
const SPEAROW: SpeciesArt = {
  build(h) {
    const marrom = '#8f5a30';   // juba, dorso e cauda
    const creme = '#f0ead0';    // peito e barriga
    const asaV = '#c4536a';     // face superior das asas (vermelho-salmão)
    const pontaC = '#f0dcc8';   // pontas creme das asas
    const rosa = '#e8c8c0';     // bico claro
    const pernaC = '#c99a95';   // pernas e pés
    const garra = '#f0f0f0';
    const olhoC = '#1b1a24';
    const branco = '#f4f4f4';   // branco angular do olhar bravo

    // Pernas compridas e separadas, pés de 3 dedos com garras (bloco único).
    h.pair(0.09, 0.16, -0.02, 0.055, 0.34, 0.055, pernaC, 'limb', { name: 'pernas' });
    h.pair(0.09, 0.03, -0.05, 0.1, 0.05, 0.16, pernaC, 'limb', { name: 'pes' });
    h.pair(0.09, 0.04, -0.14, 0.1, 0.04, 0.04, garra, 'limb', { name: 'garras' });

    // Corpo compacto ereto, marrom, com peito creme na face frontal.
    h.box(0, 0.5, 0.02, 0.34, 0.36, 0.34, marrom, 'body', { name: 'corpo' });
    h.box(0, 0.48, -0.16, 0.26, 0.26, 0.05, creme, 'body', { name: 'peito' });

    // Cabeça grande marrom com olhar angular bravo (branco + pupila escura).
    h.box(0, 0.78, -0.04, 0.26, 0.24, 0.26, marrom, 'head', { name: 'cabeca' });
    h.pair(0.1, 0.85, -0.15, 0.04, 0.06, 0.06, branco, 'head', { name: 'olhoBranco' });
    h.pair(0.105, 0.84, -0.17, 0.025, 0.045, 0.04, olhoC, 'head', { name: 'pupilas' });

    // Bico rosado e curvado para baixo. Uma ponta curta evita a silhueta
    // de lança do Fearow e a raiz larga diferencia do bico do Pidgey.
    h.box(0, 0.76, -0.225, 0.11, 0.11, 0.14, rosa, 'head', { name: 'bico' });
    h.box(0, 0.715, -0.29, 0.07, 0.08, 0.07, rosa, 'head', { name: 'bicoPonta' });

    // Juba espetada em zig-zag: espinhos grossos sobrepostos cobrindo cabeça
    // e nuca, descendo em leque até o dorso — o traço nº1 da espécie.
    h.box(0, 0.99, 0.0, 0.09, 0.24, 0.1, marrom, 'head', { name: 'juba1' });
    h.box(0, 0.95, 0.11, 0.09, 0.22, 0.1, marrom, 'head', { name: 'juba2' });
    h.box(0, 0.86, 0.2, 0.09, 0.2, 0.1, marrom, 'head', { name: 'juba3' });
    h.box(0, 0.73, 0.27, 0.08, 0.16, 0.09, marrom, 'head', { name: 'juba4' });

    // Asas vermelho-salmão ABERTAS em ângulo com pontas creme: na arte as asas
    // vermelhas dominam a silhueta (é o que o separa de qualquer pardal marrom).
    // Painel alto encostado no corpo + continuação externa + ponta creme.
    h.pair(0.24, 0.72, 0.04, 0.28, 0.36, 0.05, asaV, 'wing', { name: 'asas' });
    h.pair(0.44, 0.66, 0.04, 0.16, 0.26, 0.05, asaV, 'wing');
    h.pair(0.52, 0.55, 0.04, 0.12, 0.16, 0.05, pontaC, 'wing', { name: 'pontasAsa' });

    // Cauda curta marrom de 2 penas na horizontal.
    h.pair(0.05, 0.52, 0.28, 0.08, 0.05, 0.2, marrom, 'tail', { name: 'cauda' });
  },
};

// #23 Ekans — ficha /tmp/opencode/refs/ekans.json.
// Silhueta: serpente roxa enrolada em voltas sobrepostas formando base oval;
// do centro sobe o pescoço ereto com largo colar amarelo sob a cabeça
// triangular-arredondada de boca aberta; a cauda sai por trás das voltas,
// ergue-se curvada e termina em chocalho amarelo de segmentos empilhados.
const EKANS: SpeciesArt = {
  build(h) {
    const roxo = '#9b5fa8';     // corpo e voltas
    const ventre = '#b080b8';   // ventral / sombra das voltas
    const amarelo = '#e8d878';  // colar do pescoço
    const chocalhoC = '#e0d070';// chocalho
    const iris = '#f0e8a0';     // olho amarelo-claro
    const pupila = '#1b1a24';
    const bocaC = '#c05868';    // interior da boca

    // Voltas enroladas: 3 lajes largas e achatadas empilhadas e deslocadas,
    // formando a base ovalada (a mais larga embaixo).
    h.box(0, 0.09, 0.02, 0.66, 0.15, 0.5, roxo, 'body', { name: 'volta1' });
    h.box(-0.03, 0.21, 0.05, 0.56, 0.13, 0.42, roxo, 'body', { name: 'volta2' });
    h.box(0.02, 0.31, 0.03, 0.46, 0.12, 0.36, ventre, 'body', { name: 'volta3' });

    // Pescoço espesso subindo do centro das voltas em curva para frente.
    h.box(0.01, 0.44, 0.0, 0.17, 0.18, 0.16, roxo, 'body', { name: 'pescoco1' });
    h.box(0, 0.57, -0.03, 0.16, 0.16, 0.15, roxo, 'body', { name: 'pescoco2' });

    // Colar amarelo-creme largo circulando o pescoço logo abaixo da cabeça.
    h.box(0, 0.68, -0.04, 0.18, 0.09, 0.18, amarelo, 'body', { name: 'colar' });

    // Cabeça grande triangular-arredondada, com focinho projetado e boca
    // aberta: corte escuro rosado na face frontal sob o focinho.
    h.box(0, 0.8, -0.04, 0.27, 0.17, 0.22, roxo, 'head', { name: 'cabeca' });
    h.box(0, 0.76, -0.17, 0.18, 0.1, 0.06, roxo, 'head', { name: 'focinho' });
    h.box(0, 0.72, -0.155, 0.14, 0.07, 0.04, bocaC, 'head', { name: 'boca' });

    // Olhos grandes amarelo-claros com pupila vertical em fenda (escura).
    h.pair(0.095, 0.85, -0.1, 0.03, 0.09, 0.07, iris, 'head', { name: 'olhos' });
    h.pair(0.1, 0.85, -0.1, 0.015, 0.07, 0.03, pupila, 'head', { name: 'pupilas' });

    // Cauda saindo por trás das voltas, erguendo-se curvada (fina).
    h.box(0.3, 0.13, 0.2, 0.09, 0.09, 0.16, roxo, 'tail', { name: 'cauda1' });
    h.box(0.38, 0.2, 0.24, 0.08, 0.12, 0.1, roxo, 'tail', { name: 'cauda2' });
    h.box(0.42, 0.32, 0.24, 0.07, 0.16, 0.07, roxo, 'tail', { name: 'cauda3' });

    // Chocalho: 4 segmentos amarelos empilhados afinando para cima.
    h.chain(0.42, 0.46, 0.24, 0.005, 0.06, 0, 4, [[0.08, 0.075, 0.08], [0.07, 0.07, 0.07], [0.06, 0.065, 0.06], [0.05, 0.065, 0.05]], chocalhoC, 'tail', { name: 'chocalho' });
  },
};

// #24 Arbok — cobra de CAPUZ erguida: corpo roxo-acinzentado em espiras no
// chão, pescoço em S atrás do capuz achatado e alargado, cabeça pequena no
// topo com sobrancelhas furiosas e língua bifurcada ROSA pendente. O padrão
// do peito é o traço decisivo na vista frontal: duas manchas olho
// rubro-laranja de centro amarelo em contornos pretos sobre o capuz e uma
// faixa preta larga em V abaixo, montados em caixas finas sobre a frente.
const ARBOK: SpeciesArt = {
  build(h) {
    const roxo = '#8d7bb8';       // corpo e espiras
    const capuzC = '#7d6aa8';     // placa do capuz, tom vizinho mais fundo
    const ventre = '#b3a3d4';     // barriga inferior e anéis do pescoço
    const preto = '#201c2c';      // contornos e faixa do padrão
    const rubroOlho = '#d84a35';  // manchas olho do capuz
    const amareloOlho = '#f2c94c';// centros amarelos das manchas
    const lingua = '#e58aa0';     // língua bifurcada rosa
    const bocaC = '#9e4458';
    const olhoC = '#f2e8b0';      // olho claro furioso

    // Espiras enroladas no chão: três lajes achatadas empilhadas.
    h.box(0, 0.09, 0.02, 0.66, 0.16, 0.52, roxo, 'body');
    h.box(-0.02, 0.21, 0.04, 0.56, 0.14, 0.44, roxo, 'body');
    h.box(0.02, 0.315, 0.03, 0.46, 0.13, 0.38, roxo, 'body');

    // Anéis claros da barriga inferior na face frontal das espiras.
    h.box(0, 0.28, -0.195, 0.42, 0.045, 0.05, ventre, 'body');
    h.box(0, 0.37, -0.165, 0.36, 0.045, 0.05, ventre, 'body');

    // Pescoço em S atrás do capuz, subindo do centro das espiras.
    h.box(0, 0.42, 0.08, 0.2, 0.2, 0.2, roxo, 'body');
    h.box(0, 0.58, 0.03, 0.17, 0.2, 0.18, roxo, 'body');

    // CAPUZ achatado e alargado atrás da cabeça: placa larga e fina cuja
    // face frontal (-Z) recebe o padrão.
    h.box(0, 0.68, -0.01, 0.56, 0.52, 0.13, capuzC, 'body', { name: 'capuz' });

    // PADRÃO DO CAPUZ em caixas finas sobre a frente: contorno preto,
    // mancha rubro-laranja e centro amarelo de cada olho, dos dois lados.
    h.pair(0.155, 0.79, -0.088, 0.2, 0.17, 0.03, preto, 'body');
    h.pair(0.155, 0.79, -0.098, 0.145, 0.12, 0.03, rubroOlho, 'body');
    h.pair(0.155, 0.79, -0.108, 0.065, 0.065, 0.03, amareloOlho, 'body');

    // Faixa preta larga em V abaixo das manchas: braços altos nos lados e
    // ponta rebaixada no centro, em degraus.
    h.pair(0.17, 0.615, -0.088, 0.24, 0.09, 0.03, preto, 'body');
    h.box(0, 0.555, -0.088, 0.2, 0.09, 0.03, preto, 'body');

    // Cabeça pequena no topo do capuz, boca escura e olhos furiosos com
    // sobrancelha preta rebaixada sobre o olho claro.
    h.box(0, 0.96, -0.03, 0.26, 0.19, 0.22, roxo, 'head');
    h.box(0, 0.905, -0.15, 0.15, 0.07, 0.05, bocaC, 'head');
    h.pair(0.085, 0.99, -0.135, 0.07, 0.08, 0.04, olhoC, 'head');
    h.pair(0.085, 1.045, -0.135, 0.1, 0.03, 0.04, preto, 'head');

    // LÍNGUA BIFURCADA: tronco rosa pendente à frente da boca e dois filetes
    // abrindo para baixo sobre o centro do capuz.
    h.box(0, 0.82, -0.17, 0.07, 0.17, 0.035, lingua, 'head');
    h.pair(0.05, 0.715, -0.17, 0.06, 0.11, 0.032, lingua, 'head');

    // Cauda saindo da lateral das espiras e enrolando para cima.
    h.box(-0.36, 0.1, 0.12, 0.18, 0.09, 0.15, roxo, 'tail');
    h.box(-0.48, 0.17, 0.17, 0.12, 0.16, 0.12, roxo, 'tail');
    h.box(-0.5, 0.29, 0.19, 0.09, 0.13, 0.1, ventre, 'tail');
  },
};

// #26 Raichu (Kanto) — ficha /tmp/opencode/refs/raichu.json.
const RAICHU: SpeciesArt = {
  build(h) {
    const laranja = '#edaa49';
    const marfim = '#fbf0d7';
    const marrom = '#775024';
    const concha = '#f5d365';
    const bochecha = '#f4d45d';
    const grafite = '#444049';
    const raio = '#f6d54b';
    const olho = '#29232a';

    // Tronco em pera, cabeça sem pescoço e barriga marfim em dois degraus.
    h.box(0, 0.356, 0.032, 0.494, 0.406, 0.345, laranja, 'body');
    h.box(0, 0.338, -0.137, 0.351, 0.282, 0.064, marfim, 'body');
    h.box(0, 0.464, -0.128, 0.262, 0.103, 0.059, marfim, 'body');
    h.box(0, 0.634, -0.012, 0.44, 0.259, 0.334, laranja, 'head');
    h.box(0, 0.751, 0.005, 0.346, 0.095, 0.267, laranja, 'head');

    h.pair(0.118, 0.134, 0.017, 0.177, 0.224, 0.195, laranja, 'limb');
    h.pair(0.126, 0.049, -0.079, 0.172, 0.098, 0.246, marrom, 'limb');
    h.pair(0.294, 0.442, -0.026, 0.17, 0.12, 0.159, laranja, 'limb');
    h.pair(0.345, 0.427, -0.057, 0.093, 0.097, 0.119, marrom, 'limb');

    h.pair(0.101, 0.679, -0.183, 0.061, 0.071, 0.036, olho, 'head');
    h.pair(0.168, 0.577, -0.177, 0.091, 0.103, 0.045, bochecha, 'head');

    // Pavilhão largo bicolor e pontas dobradas para fora.
    h.pair(0.208, 0.815, 0.01, 0.143, 0.19, 0.144, marrom, 'head');
    h.pair(0.312, 0.926, 0.05, 0.156, 0.142, 0.105, marrom, 'head');
    h.pair(0.265, 0.826, -0.044, 0.151, 0.097, 0.062, concha, 'head');

    // Fio fino que descreve uma curva atrás do corpo, com raio achatado
    // e recortado em degraus na extremidade.
    h.box(0.134, 0.185, 0.246, 0.103, 0.04, 0.148, grafite, 'tail');
    h.box(0.26, 0.155, 0.323, 0.173, 0.057, 0.089, grafite, 'tail');
    h.box(0.36, 0.237, 0.379, 0.066, 0.176, 0.079, grafite, 'tail');
    h.box(0.448, 0.367, 0.43, 0.122, 0.155, 0.064, grafite, 'tail');
    h.box(0.549, 0.496, 0.465, 0.108, 0.151, 0.097, raio, 'tail');
    h.box(0.601, 0.595, 0.526, 0.28, 0.108, 0.158, raio, 'tail');
    h.box(0.461, 0.698, 0.486, 0.139, 0.162, 0.111, raio, 'tail');
  },
};

// #27 Sandshrew — tatu amarelo-avermelhado AGACHADO/BÍPEDE baixo, de
// carapaça de PLACAS SEGMENTADAS em degraus (junções escuras no tronco, na
// cabeça e na cauda), barriga e focinho CREME, orelhas pontudas de interior
// creme, olhos grandes azuis escuros, braços curtos com garras e pés
// traseiros grossos de garras brancas grandes.
const SANDSHREW: SpeciesArt = {
  build(h) {
    const coro = '#c9a44c';     // carapaça amarelo-tostado
    const placa = '#b8933f';    // placas em tom vizinho
    const linha = '#8f6f2e';    // linhas de junção entre placas
    const creme = '#f3e8c0';    // barriga, focinho e interior das orelhas
    const garra = '#f6f3e6';
    const olho = '#1e4f8f';     // azul escuro
    const nariz = '#6b5133';

    // Tronco agachado em duas placas separadas por junção escura larga.
    h.box(0, 0.26, 0.08, 0.46, 0.24, 0.4, coro, 'body', { name: 'corpoBaixo' });
    h.box(0, 0.395, 0.06, 0.5, 0.04, 0.44, linha, 'body');
    h.box(0, 0.5, 0.04, 0.42, 0.2, 0.38, placa, 'body', { name: 'corpoCima' });
    h.box(0, 0.36, -0.17, 0.34, 0.34, 0.14, creme, 'body', { name: 'barriga' });

    // Pernas traseiras grossas e pés chatos com garras grandes: canela, pé e
    // garras compartilham o mesmo centro X por membro.
    h.pair(0.2, 0.18, 0.04, 0.2, 0.34, 0.26, coro, 'limb', { name: 'pernas' });
    h.pair(0.2, 0.05, -0.04, 0.19, 0.09, 0.28, placa, 'limb');
    h.pair(0.2, 0.045, -0.21, 0.16, 0.07, 0.12, garra, 'limb');
    // Braços curtos à frente, com bloco de garras brancas no mesmo centro X.
    h.pair(0.2, 0.4, -0.18, 0.13, 0.22, 0.14, placa, 'limb');
    h.pair(0.2, 0.26, -0.26, 0.11, 0.06, 0.1, garra, 'limb');

    // Cabeça com faixa de junção e placa da coroa; focinho creme projetado.
    h.box(0, 0.72, -0.06, 0.42, 0.3, 0.34, coro, 'head', { name: 'cabeca' });
    h.box(0, 0.7, -0.06, 0.46, 0.04, 0.38, linha, 'head');
    h.box(0, 0.86, 0.0, 0.34, 0.09, 0.24, placa, 'head');
    h.box(0, 0.63, -0.26, 0.3, 0.18, 0.14, creme, 'head');
    h.box(0, 0.685, -0.335, 0.09, 0.045, 0.04, nariz, 'head');
    h.pair(0.115, 0.765, -0.24, 0.1, 0.15, 0.04, olho, 'head');

    // Orelhas pontudas com interior creme na face frontal.
    h.pair(0.185, 0.92, -0.02, 0.1, 0.2, 0.1, coro, 'head');
    h.pair(0.185, 0.91, -0.07, 0.06, 0.12, 0.04, creme, 'head');

    // Cauda grossa pontuda para trás; segmento central escuro marca a junta.
    h.chain(0, 0.34, 0.32, 0, -0.02, 0.18, 3, [[0.22, 0.2, 0.22], [0.16, 0.15, 0.22], [0.09, 0.1, 0.2]], [coro, linha, placa], 'tail');
  },
};

// #28 Sandslash — evolução MAIOR do Sandshrew, em contraste decisivo: dorso
// coberto de ESPINHOS/AGULHAS MARRONS grandes em duas fileiras sobre as
// costas (nada de placas lisas), crista de espinhos marrons no topo da cabeça
// amarela de orelhas grandes e focinho creme, GARRAS FRONTAIS ENORMES brancas
// em foice avançando para a frente, pernas com garras e cauda pontuda amarela
// com anel marrom; barriga creme.
const SANDSLASH: SpeciesArt = {
  build(h) {
    const amarelo = '#d9b95c';
    const espinho = '#8a5a33';      // espinhos marrons do dorso e da crista
    const espinhoEscuro = '#6e4525';
    const creme = '#f3e8c0';        // barriga e focinho
    const garra = '#f6f3e6';
    const olho = '#1e2a4a';
    const nariz = '#6b5133';

    // Tronco ereto e mais alto que o do Sandshrew, barriga creme na frente.
    h.box(0, 0.3, 0.08, 0.48, 0.3, 0.42, amarelo, 'body', { name: 'corpoBaixo' });
    h.box(0, 0.56, 0.02, 0.44, 0.26, 0.4, amarelo, 'body', { name: 'corpoCima' });
    h.box(0, 0.4, -0.17, 0.34, 0.42, 0.14, creme, 'body');

    // Cabeça amarela com focinho creme, olhos escuros e nariz pequeno.
    h.box(0, 0.8, -0.08, 0.4, 0.3, 0.34, amarelo, 'head', { name: 'cabeca' });
    h.box(0, 0.71, -0.27, 0.28, 0.17, 0.14, creme, 'head');
    h.box(0, 0.74, -0.345, 0.08, 0.04, 0.04, nariz, 'head');
    h.pair(0.11, 0.82, -0.26, 0.09, 0.13, 0.04, olho, 'head');

    // Orelhas amarelas grandes; crista de dois espinhos marrons no topo.
    h.pair(0.18, 0.92, -0.04, 0.13, 0.24, 0.1, amarelo, 'head');
    h.box(0, 1.02, 0.0, 0.09, 0.26, 0.1, espinho, 'head');
    h.box(0, 0.98, 0.12, 0.08, 0.22, 0.12, espinhoEscuro, 'head');

    // DUAS FILEIRAS de espinhos marrons grandes ao longo das costas: cada
    // par espelhado é uma estação da fileira, do ombro à garupa, alta e
    // deslocada para fora para vazar da silhueta também de frente.
    h.pair(0.17, 0.76, -0.02, 0.1, 0.3, 0.11, espinho, 'body');
    h.pair(0.18, 0.74, 0.1, 0.11, 0.32, 0.12, espinhoEscuro, 'body');
    h.pair(0.18, 0.7, 0.22, 0.1, 0.28, 0.11, espinho, 'body');

    // Braços com as MAIORES garras do modelo: lâminas brancas longas em foice
    // projetadas para a frente, no mesmo centro X dos braços.
    h.pair(0.22, 0.4, -0.16, 0.14, 0.26, 0.16, amarelo, 'limb');
    h.pair(0.22, 0.32, -0.36, 0.15, 0.09, 0.36, garra, 'limb');
    // Pernas com garras brancas, todas no mesmo centro X por membro.
    h.pair(0.2, 0.17, 0.04, 0.2, 0.34, 0.26, amarelo, 'limb');
    h.pair(0.2, 0.04, -0.13, 0.17, 0.07, 0.12, garra, 'limb');

    // Cauda pontuda amarela com anel marrom no segmento do meio.
    h.chain(0, 0.36, 0.32, 0, 0.01, 0.18, 3, [[0.2, 0.18, 0.22], [0.14, 0.13, 0.22], [0.07, 0.08, 0.2]], [amarelo, espinho, amarelo], 'tail');
  },
};

// #29 Nidoran♀ — quadrúpede pequena azul-lavanda #a8b6e2: ORELHAS ENORMES
// ovais (a maior feição) com interior VERDE-AZULADO #2e8b84, chifre frontal
// pequeno, olhos rubros, espinhos brancos finos nas bochechas (3 de cada
// lado), boca aberta com presa e língua rosa, MANCHAS ROXAS no corpo, patas
// curtas com garrinhas e rabo curto.
const NIDORAN_F: SpeciesArt = {
  build(h) {
    const corpo = '#a8b6e2';    // azul-lavanda
    const mancha = '#7d72b8';   // roxo das manchas (não o roxo dos machos)
    const interior = '#2e8b84'; // verde-azulado das orelhas
    const olho = '#c63a32';     // rubro
    const boca = '#9e4458';
    const lingua = '#e58aa0';
    const branco = '#f2f0e4';   // chifre, espinhos, presa e garras

    // Corpo horizontal de quadrúpede, cabeça projetada à frente.
    h.box(0, 0.38, 0.05, 0.44, 0.36, 0.58, corpo, 'body', { name: 'corpo' });
    h.box(0, 0.48, -0.39, 0.36, 0.32, 0.34, corpo, 'head', { name: 'cabeca' });
    h.box(0, 0.42, -0.58, 0.24, 0.18, 0.16, corpo, 'head');

    // ORELHAS ENORMES: o traço nº1 — altura comparável à do corpo inteiro.
    h.pair(0.2, 0.78, -0.4, 0.18, 0.36, 0.08, corpo, 'head', { name: 'orelhas' });
    h.pair(0.2, 0.78, -0.44, 0.12, 0.28, 0.05, interior, 'head');

    // Chifre frontal pequeno sobre o focinho e olhos rubros.
    h.box(0, 0.67, -0.53, 0.06, 0.14, 0.06, branco, 'head');
    h.pair(0.12, 0.53, -0.57, 0.08, 0.12, 0.05, olho, 'head');

    // Boca aberta com interior escuro, língua rosa embaixo e uma presa.
    h.box(0, 0.385, -0.655, 0.16, 0.12, 0.05, boca, 'head');
    h.box(0, 0.345, -0.665, 0.08, 0.04, 0.04, lingua, 'head');
    h.box(0.075, 0.415, -0.67, 0.04, 0.09, 0.03, branco, 'head');

    // Espinhos finos das bochechas: 3 por lado descendo em diagonal.
    h.pair(0.24, 0.48, -0.46, 0.16, 0.035, 0.09, branco, 'head');
    h.pair(0.24, 0.42, -0.4, 0.18, 0.035, 0.09, branco, 'head');
    h.pair(0.24, 0.36, -0.34, 0.16, 0.035, 0.09, branco, 'head');

    // Patas curtas; garrinhas brancas no mesmo centro X de cada pata.
    h.pair(0.15, 0.14, -0.2, 0.12, 0.28, 0.14, corpo, 'limb');
    h.pair(0.17, 0.16, 0.24, 0.16, 0.32, 0.2, corpo, 'limb');
    h.pair(0.15, 0.035, -0.29, 0.11, 0.06, 0.1, branco, 'limb');
    h.pair(0.17, 0.035, 0.11, 0.14, 0.06, 0.12, branco, 'limb');

    // Mancha roxa em cada flanco e rabo curto.
    h.pair(0.225, 0.42, 0.12, 0.05, 0.12, 0.18, mancha, 'body');
    h.box(0, 0.36, 0.43, 0.13, 0.14, 0.24, corpo, 'tail');
  },
};

// #30 Nidorina — MAIOR e azul mais saturado #8fb8d4 que a #29: orelhas grandes
// com interior AZUL ESCURO, fileira de ESPINHOS DORSAIS azuis (4 pontas ao
// longo das costas — traço novo vs. #29), chifre frontal, olhos rubros de
// raiva, presas brancas, manchas roxas mais escuras e patas mais fortes.
const NIDORINA: SpeciesArt = {
  build(h) {
    const corpo = '#8fb8d4';    // azul saturado, mais fundo que o #29
    const espinho = '#6aa6c6';  // espinhos dorsais azuis
    const interior = '#1a4480'; // azul escuro das orelhas
    const mancha = '#5f6fb4';   // roxo mais escuro das manchas
    const olho = '#c63a32';     // rubro
    const boca = '#8e3f52';
    const branco = '#f2f0e4';   // chifre, presas e garras

    // Corpo de quadrúpede maior, cabeça projetada à frente.
    h.box(0, 0.4, 0.06, 0.48, 0.4, 0.62, corpo, 'body', { name: 'corpo' });
    h.box(0, 0.52, -0.4, 0.4, 0.34, 0.36, corpo, 'head', { name: 'cabeca' });
    h.box(0, 0.44, -0.61, 0.26, 0.2, 0.18, corpo, 'head');

    // Orelhas grandes com interior azul escuro (não o verde-azulado do #29).
    h.pair(0.21, 0.82, -0.4, 0.19, 0.38, 0.09, corpo, 'head', { name: 'orelhas' });
    h.pair(0.21, 0.82, -0.455, 0.13, 0.29, 0.05, interior, 'head');

    // Chifre frontal, olhos rubros baixos de raiva e boca com presas brancas.
    h.box(0, 0.7, -0.58, 0.07, 0.14, 0.07, branco, 'head');
    h.pair(0.13, 0.54, -0.585, 0.08, 0.11, 0.05, olho, 'head');
    h.box(0, 0.39, -0.695, 0.16, 0.07, 0.05, boca, 'head');
    h.pair(0.08, 0.35, -0.695, 0.05, 0.1, 0.04, branco, 'head');

    // ESPINHOS DORSAIS: 4 pontas azuis em degrau ao longo das costas,
    // afinando para trás — o traço que a separa da Nidoran♀.
    h.steps(0, 0.68, -0.16, 0, -0.02, 0.16, 4, 0.08, [0.28, 0.25, 0.21, 0.18], 0.1, espinho, 'body');

    // Patas mais fortes; garras brancas no mesmo centro X de cada pata.
    h.pair(0.16, 0.15, -0.2, 0.15, 0.3, 0.16, corpo, 'limb');
    h.pair(0.19, 0.17, 0.26, 0.19, 0.32, 0.22, corpo, 'limb');
    h.pair(0.16, 0.035, -0.31, 0.13, 0.06, 0.1, branco, 'limb');
    h.pair(0.19, 0.035, 0.12, 0.15, 0.06, 0.12, branco, 'limb');

    // Mancha roxa escura em cada flanco e cauda curta afinando para trás.
    h.pair(0.245, 0.44, 0.14, 0.05, 0.13, 0.18, mancha, 'body');
    h.chain(0, 0.38, 0.44, 0, -0.01, 0.16, 2, [[0.16, 0.17, 0.22], [0.09, 0.1, 0.2]], corpo, 'tail');
  },
};

// #31 Nidoqueen — BÍPEDE ROBUSTA azul #7fa3d4, em contraste total com as
// quadrúpedes: boca ENORME aberta com interior rosa e língua, barriga CREME
// segmentada em placas horizontais, orelhas menores com interior MARROM,
// pequeno chifre e coroa de espinhos no topo, fileira curta de espinhos nas
// costas, braços curtos com garras, pernas grossas com garras e cauda grossa
// pontuda. Sem manchas roxas: o azul é liso.
const NIDOQUEEN: SpeciesArt = {
  build(h) {
    const azul = '#7fa3d4';       // corpo liso, sem manchas
    const azulEscuro = '#5f8cbd'; // coroa, espinhos do dorso e cauda
    const creme = '#f0e3b0';      // barriga segmentada
    const interior = '#8a6a48';   // marrom das orelhas
    const boca = '#b45a6e';       // interior rosa da boca enorme
    const lingua = '#e58aa0';
    const branco = '#f2f0e4';     // chifre e garras
    const olho = '#23202b';

    // Tronco bípede robusto em duas massas.
    h.box(0, 0.34, 0.04, 0.52, 0.4, 0.4, azul, 'body', { name: 'corpoBaixo' });
    h.box(0, 0.6, 0.0, 0.48, 0.32, 0.38, azul, 'body', { name: 'corpoCima' });
    // Barriga CREME em 2 placas horizontais: a fresta entre elas mostra o
    // azul do torso atrás, marcando a segmentação.
    h.box(0, 0.28, -0.19, 0.4, 0.22, 0.1, creme, 'body');
    h.box(0, 0.575, -0.2, 0.36, 0.23, 0.1, creme, 'body');

    // Cabeça com a boca ENORME aberta ocupando a metade inferior do rosto.
    h.box(0, 0.88, -0.06, 0.44, 0.36, 0.36, azul, 'head', { name: 'cabeca' });
    h.box(0, 0.84, -0.29, 0.32, 0.22, 0.14, boca, 'head');
    h.box(0, 0.77, -0.355, 0.2, 0.08, 0.06, lingua, 'head');
    h.pair(0.14, 0.99, -0.26, 0.09, 0.11, 0.05, olho, 'head');

    // Orelhas menores com interior MARROM (não teal nem azul: é a adulta).
    h.pair(0.2, 1.04, -0.02, 0.14, 0.2, 0.09, azul, 'head');
    h.pair(0.2, 1.04, -0.08, 0.09, 0.13, 0.05, interior, 'head');
    // Pequeno chifre frontal e coroa de dois espinhos no topo da cabeça.
    h.box(0, 1.1, -0.19, 0.07, 0.14, 0.07, branco, 'head');
    h.box(0, 1.12, 0.02, 0.08, 0.18, 0.09, azulEscuro, 'head');
    h.box(0, 1.09, 0.14, 0.07, 0.15, 0.09, azulEscuro, 'head');

    // Fileira curta de 3 espinhos nas costas, descendo para trás.
    h.steps(0, 0.82, 0.06, 0, -0.03, 0.07, 3, 0.09, [0.18, 0.16, 0.14], 0.1, azulEscuro, 'body');

    // Braços curtos com garras e pernas grossas com garras: canela/membro,
    // pé e garras compartilham o mesmo centro X por membro.
    h.pair(0.28, 0.56, -0.14, 0.16, 0.28, 0.18, azul, 'limb');
    h.pair(0.28, 0.4, -0.24, 0.13, 0.07, 0.1, branco, 'limb');
    h.pair(0.2, 0.16, 0.02, 0.22, 0.32, 0.26, azul, 'limb');
    h.pair(0.2, 0.04, -0.15, 0.18, 0.07, 0.12, branco, 'limb');

    // Cauda grossa pontuda atrás do corpo bípede.
    h.chain(0, 0.26, 0.3, 0, -0.02, 0.18, 2, [[0.24, 0.2, 0.24], [0.1, 0.11, 0.24]], azulEscuro, 'tail');
  },
};

// #11 Metapod — ficha /tmp/opencode/refs/metapod.json.
// Casulo/crescente verde orgânico e convexo (sem braços nem ombreiras): núcleo
// arredondado mais largo na barriga inferior e afinando suavemente até a
// crista em cunha; anéis abdominais horizontais na base e segmentos traseiros
// curvos. Todo o rosto (head: testa, bico nasal, olhos meia-lua grandes em
// azul-pálido com pupila e fenda da boca) forma um lóbulo coeso à frente do
// corpo, sem ser engolido pelo peito ao girar a cabeça.
const METAPOD: SpeciesArt = {
  build(h) {
    const pele = '#7eae3f';        // verde-lima principal do casco
    const peleLuz = '#96c950';     // luz verde da testa e sobrancelha
    const luzPonta = '#a7d862';    // brilho da ponta da crista e do bico
    const placaClara = '#a5d65e';  // faixas/placas abdominais claras
    const peleFund = '#6d983d';    // primeiro segmento traseiro curvo
    const segSombra = '#5f8a38';   // segmento traseiro em sombra
    const sulco = '#4f7a2e';       // sulcos finos de segmentação
    const sulcoBoca = '#3b5816';   // fenda escura da boca sob o bico
    const olhoClaro = '#c2e2dd';   // esclera meia-lua azul-esverdeada
    const olhoBase = '#d4f0ea';    // borda inferior mais clara da meia-lua
    const preto = '#111614';       // pupila preta

    // Núcleo abdominal convexo em ovo contínuo: base reta em y = 0, barriga
    // mais larga em y ~ 0.33 e afinando monotonicamente até o ombro — sem
    // degrau de pescoço nem prateleira atrás do queixo quando a cabeça inclina.
    h.box(0, 0.07, 0.02, 0.56, 0.14, 0.50, pele, 'body');
    h.box(0, 0.20, 0.01, 0.74, 0.14, 0.56, pele, 'body');
    h.box(0, 0.33, 0.02, 0.84, 0.14, 0.62, pele, 'body');
    h.box(0, 0.46, 0.01, 0.78, 0.14, 0.58, pele, 'body');
    h.box(0, 0.57, 0.02, 0.66, 0.12, 0.52, pele, 'body');

    // Segmentos posteriores curvos do casulo (curva de crescente no bumbum).
    h.box(0, 0.14, 0.33, 0.56, 0.18, 0.20, peleFund, 'body');
    h.box(0, 0.27, 0.38, 0.40, 0.14, 0.16, segSombra, 'body');

    // Anéis/faixas abdominais HORIZONTAIS centrais escalonados na base,
    // com relevo sutil de 0.035 e sulcos finos (segmentação de casulo).
    h.box(0, 0.19, -0.275, 0.62, 0.08, 0.06, placaClara, 'body');
    h.box(0, 0.26, -0.285, 0.66, 0.03, 0.06, sulco, 'body');
    h.box(0, 0.33, -0.30, 0.70, 0.08, 0.06, placaClara, 'body');
    h.box(0, 0.44, -0.285, 0.64, 0.07, 0.06, placaClara, 'body');

    // Lóbulo facial/cabeça ('head') continuando a curva convexa do corpo sem
    // pescoço: face inclinada, fronte subindo em cunha até a ponta da crista.
    h.box(0, 0.62, -0.04, 0.62, 0.16, 0.50, pele, 'head');
    h.box(0, 0.76, -0.06, 0.64, 0.16, 0.46, pele, 'head');
    h.box(0, 0.90, -0.06, 0.54, 0.14, 0.40, peleLuz, 'head');
    h.box(0, 1.01, -0.07, 0.38, 0.14, 0.28, peleLuz, 'head');
    h.box(0, 1.12, -0.06, 0.20, 0.12, 0.18, luzPonta, 'head');

    // Bico nasal (nasal crest) em cunha contínua com a testa, avançando para -Z
    // bem ACIMA dos olhos, e fenda de boca fina recuada abaixo do queixo.
    h.box(0, 0.84, -0.26, 0.34, 0.14, 0.20, pele, 'head');
    h.box(0, 0.91, -0.36, 0.24, 0.12, 0.24, peleLuz, 'head');
    h.box(0, 0.97, -0.45, 0.14, 0.10, 0.12, luzPonta, 'head');
    h.box(0, 0.58, -0.29, 0.24, 0.03, 0.05, sulcoBoca, 'head');

    // Olhos meia-lua GRANDES: esclera azul-esverdeada larga + borda inferior
    // curva mais clara, com pupila preta grande rente (só 0.01 saliente) para
    // que a esclera clara apareça sempre, inclusive girando a cabeça em yaw.
    h.pair(0.20, 0.75, -0.30, 0.21, 0.15, 0.08, olhoClaro, 'head');
    h.pair(0.19, 0.67, -0.295, 0.15, 0.07, 0.07, olhoBase, 'head');
    h.pair(0.19, 0.78, -0.335, 0.11, 0.10, 0.03, preto, 'head');
  },
};

// #13 Weedle — lagarta ocre de anéis marcados, chifre branco na testa e
// focinho/nariz rosa-violeta grande na frente da face. Coordenadas em
// unidades normalizadas (minX=-0,375, maxX=0,375, minY=0, maxY=0,87).
const WEEDLE: SpeciesArt = {
  build(h) {
    const pele = '#b98d4e';
    const peleLuz = '#cfa364';
    const sulco = '#7a562c';
    const rosa = '#d37fa6';
    const rosaEsc = '#b4628c';
    const pataRosa = '#c9789c';
    const olho = '#141215';
    const branco = '#f4f8ff';
    const chifre = '#eef4ff';
    const chifreSombra = '#b9cde6';

    // Três anéis ocre separados por sulcos escuros (mais um quarto no rabo).
    h.box(0, 0.13, 0.04, 0.52, 0.26, 0.22, pele, 'body');
    h.box(0, 0.12, 0.17, 0.42, 0.22, 0.08, sulco, 'body');
    h.box(0, 0.12, 0.28, 0.54, 0.24, 0.20, pele, 'body');
    h.box(0, 0.11, 0.40, 0.42, 0.21, 0.08, sulco, 'body');
    h.box(0, 0.11, 0.50, 0.48, 0.22, 0.18, pele, 'body');
    h.box(0, 0.11, 0.61, 0.38, 0.20, 0.10, pele, 'body');

    // Patas/botões rosas embutidos nos flancos dos anéis (toque garantido em X e Z).
    h.pair(0.30, 0.11, 0.04, 0.15, 0.16, 0.12, pataRosa, 'body'); // [-0.375..]
    h.pair(0.29, 0.10, 0.28, 0.16, 0.15, 0.12, pataRosa, 'body');
    h.pair(0.265, 0.095, 0.50, 0.15, 0.14, 0.11, pataRosa, 'body');

    // Espinho caudal branco-azulado para trás e cima.
    h.box(0, 0.20, 0.68, 0.16, 0.18, 0.14, chifreSombra, 'tail');
    h.box(0, 0.30, 0.74, 0.10, 0.16, 0.12, chifre, 'tail');
    h.box(0, 0.38, 0.79, 0.05, 0.12, 0.08, branco, 'tail');

    // Cabeça esférica grande em degraus concêntricos sobre o 1º anel.
    h.box(0, 0.22, -0.24, 0.52, 0.26, 0.46, pele, 'head');
    h.box(0, 0.45, -0.24, 0.62, 0.26, 0.50, pele, 'head');
    h.box(0, 0.64, -0.23, 0.50, 0.18, 0.42, peleLuz, 'head');
    h.box(0, 0.77, -0.22, 0.32, 0.10, 0.30, peleLuz, 'head');

    // Chifre branco fino e pontiagudo no alto da testa (topo exato 0,87).
    h.box(0, 0.82, -0.30, 0.13, 0.08, 0.12, chifreSombra, 'head');
    h.box(0, 0.845, -0.30, 0.06, 0.05, 0.06, branco, 'head');

    // Focinho/nariz rosa-violeta GRANDE e saliente: marca principal do Weedle.
    h.box(0, 0.46, -0.51, 0.36, 0.24, 0.16, rosa, 'head');
    h.box(0, 0.54, -0.52, 0.28, 0.12, 0.14, rosa, 'head');
    h.box(0, 0.33, -0.49, 0.24, 0.06, 0.14, rosaEsc, 'head');
    h.pair(0.08, 0.315, -0.55, 0.045, 0.04, 0.04, branco, 'head');

    // Olhos pretos grandes apoiados na face da cabeça, acima do focinho.
    h.pair(0.20, 0.60, -0.49, 0.11, 0.12, 0.05, olho, 'head');
    h.pair(0.185, 0.625, -0.52, 0.035, 0.04, 0.02, branco, 'head');
  },
};

// #14 Kakuna — ficha /tmp/opencode/refs/kakuna.json.
// Casulo amarelo-dourado em losango/gota afinando dos ombros largos até
// ponta inferior fina: cúpula lisa com olhos pretos oblíquos brilhantes,
// braços/escudos claros cruzados num V nítido sobre fundo ocre escuro e
// placas abdominais claras rentes à rampa frontal do cone.
const KAKUNA: SpeciesArt = {
  build(h) {
    const cabecaCor = '#eedb78';   // dourado claro da cúpula da cabeça
    const cascaClara = '#e5d270';  // amarelo-claro das placas e cúpula
    const cascaMedia = '#d1b34a';  // amarelo-médio dos ombros e tronco
    const ocre = '#c5ab4e';        // ocre do cone abdominal
    const ocreEscuro = '#a88a34';  // sombra ocre forte do fundo dos braços
    const pontaCor = '#a68a36';    // ponta inferior mais escura
    const escudoCor = '#f2e28c';   // lâminas claras dos braços cruzados
    const escudoSombra = '#c8ad48';// ponta dos braços cruzados
    const sulcoCor = '#b39640';    // sulco sutil nas laterais do pescoço
    const preto = '#171516';       // olhos negros
    const brilho = '#f4f2ea';      // brilho branco do olho

    // Cone inferior com rampa frontal contínua até a ponta em y = 0.
    h.box(0, 0.05, 0.06, 0.14, 0.10, 0.20, pontaCor, 'body');
    h.box(0, 0.14, 0.06, 0.26, 0.14, 0.32, ocreEscuro, 'body');
    h.box(0, 0.26, 0.04, 0.38, 0.16, 0.44, ocre, 'body');
    h.box(0, 0.40, 0.02, 0.50, 0.18, 0.58, cascaMedia, 'body');

    // Placas ventrais claras rentes à rampa frontal do cone.
    h.box(0, 0.39, -0.275, 0.28, 0.13, 0.05, cascaClara, 'body');
    h.box(0, 0.25, -0.19, 0.22, 0.12, 0.05, cascaClara, 'body');

    // Tronco/peito largo e abas laterais escalonadas nos ombros.
    h.box(0, 0.575, 0.02, 0.62, 0.25, 0.68, cascaMedia, 'body');
    h.pair(0.36, 0.63, 0.02, 0.18, 0.15, 0.48, cascaMedia, 'body');
    h.pair(0.34, 0.52, 0.02, 0.18, 0.13, 0.44, ocre, 'body');

    // Braços triangulares claros dobrados em V contínuo sobre fundo ocre escuro.
    h.box(0, 0.57, -0.27, 0.46, 0.22, 0.12, ocreEscuro, 'body');
    h.pair(0.21, 0.63, -0.32, 0.22, 0.13, 0.12, escudoCor, 'body');
    h.pair(0.12, 0.51, -0.32, 0.16, 0.15, 0.12, escudoCor, 'body');
    h.box(0, 0.40, -0.32, 0.12, 0.13, 0.12, escudoSombra, 'body');

    // Sulco recuado nas laterais do pescoço (não corta a testa de frente).
    h.box(0, 0.705, 0.03, 0.54, 0.05, 0.58, sulcoCor, 'body');

    // Cúpula lisa em três degraus suaves e olhos pretos oblíquos brilhantes.
    h.box(0, 0.82, 0.03, 0.62, 0.22, 0.58, cabecaCor, 'head', { name: 'cabeca' });
    h.box(0, 0.96, 0.03, 0.50, 0.14, 0.48, cascaClara, 'head');
    h.box(0, 1.05, 0.04, 0.36, 0.10, 0.34, cabecaCor, 'head');
    h.pair(0.21, 0.81, -0.255, 0.11, 0.09, 0.06, preto, 'head');
    h.pair(0.135, 0.78, -0.255, 0.10, 0.07, 0.06, preto, 'head');
    h.pair(0.205, 0.815, -0.275, 0.035, 0.035, 0.05, brilho, 'head');
  },
};

// #15 Beedrill — ficha /tmp/opencode/refs/beedrill.json.
// Vespa amarela e preta: cabeça amarela com olhos carmim grandes e antenas
// índigo em cotovelo; abdome oval listrado de preto e ferrão traseiro AMARELO;
// duas lanças longas branco-prateadas partindo do peito abaixo dos olhos,
// patas escuras de apoio e asas grandes em leque diagonal com nervuras.
const BEEDRILL: SpeciesArt = {
  build(h) {
    const amarelo = '#eecf62';     // amarelo oficial da pele/abdome
    const amareloClaro = '#efd75d';// luz da cabeça
    const preto = '#232426';       // listras pretas do abdome
    const ferrao = '#e8c54f';      // ferrão abdominal amarelo
    const ferraoPonta = '#d9b23e'; // ponta do ferrão abdominal
    const olhoVerm = '#c44252';    // olhos compostos vermelho-carmim
    const antenaEsc = '#5f607e';   // antenas cinza-índigo
    const pernasEsc = '#4f5068';   // patas escuras
    const lanca = '#edf3f8';       // lanças branco-prateadas claras
    const lancaPonta = '#c7d6e0';  // pontas das lanças em tom frio
    const asa = '#e8f0f8';         // painel branco-gelo da asa
    const veiaAsa = '#aebfcb';     // borda/nervuras cinza-azuladas da asa

    // Tórax amarelo fundido ao dorso e abdome com duas listras pretas grossas.
    h.box(0, 0.80, -0.04, 0.38, 0.30, 0.36, amarelo, 'body', { name: 'torax' });
    h.box(0, 0.62, 0.08, 0.48, 0.14, 0.44, preto, 'body');
    h.box(0, 0.52, 0.11, 0.50, 0.14, 0.44, amarelo, 'body');
    h.box(0, 0.43, 0.14, 0.44, 0.14, 0.40, preto, 'body');
    h.box(0, 0.34, 0.18, 0.32, 0.14, 0.32, amarelo, 'body');

    // Ferrão traseiro AMARELO cônico saindo da ponta do abdome (part tail).
    h.box(0, 0.28, 0.38, 0.22, 0.16, 0.22, ferrao, 'tail');
    h.box(0, 0.18, 0.51, 0.10, 0.12, 0.16, ferraoPonta, 'tail');

    // Duas LANÇAS longas branco-prateadas partindo do peito abaixo dos olhos:
    // mesmo centro X (0.26) e centros Y > yMid (0.54) -> mesmo cluster limb U/F.
    h.pair(0.21, 0.66, -0.29, 0.20, 0.22, 0.24, lanca, 'limb');
    h.pair(0.31, 0.62, -0.49, 0.14, 0.15, 0.22, lanca, 'limb');
    h.pair(0.38, 0.58, -0.64, 0.07, 0.08, 0.14, lancaPonta, 'limb');

    // Pernas escuras (fêmur e tíbia) ambas no nível D e fileira B, pés em y = 0.
    h.pair(0.24, 0.36, 0.04, 0.10, 0.30, 0.14, pernasEsc, 'limb');
    h.pair(0.25, 0.17, 0.10, 0.09, 0.34, 0.12, pernasEsc, 'limb');

    // Asas em leque diagonal subindo bem acima dos ombros e para fora:
    // cada lado tem moldura/nervura cinza e painel branco-gelo sobreposto.
    h.pair(0.23, 0.99, 0.17, 0.28, 0.30, 0.08, asa, 'wing');
    h.pair(0.45, 1.19, 0.20, 0.30, 0.40, 0.07, veiaAsa, 'wing');
    h.pair(0.45, 1.19, 0.16, 0.22, 0.32, 0.07, asa, 'wing');

    // Cabeça amarela com grandes olhos carmim e antenas em cotovelo.
    h.box(0, 1.01, -0.30, 0.40, 0.34, 0.34, amareloClaro, 'head', { name: 'cabeca' });
    h.pair(0.12, 1.03, -0.47, 0.15, 0.23, 0.07, olhoVerm, 'head');
    h.pair(0.13, 1.22, -0.30, 0.06, 0.20, 0.06, antenaEsc, 'head');
    h.pair(0.24, 1.31, -0.31, 0.22, 0.07, 0.06, antenaEsc, 'head');
  },
};

// #22 Fearow — ave grande de pescoço e corpo alongados (bem mais esguia e
// comprida que Spearow #21 e os Pidgey): CRISTA VERMELHA longa em V duplo na
// cabeça, BICO SALMÃO/ROSA muito longo avançando para frente e levemente para
// baixo, olhar bravo branco/negro, asas largas marrons erguidas em V aberto
// tocando os extremos X com pontas de primárias creme, cauda marrom em leque
// atrás e patas rosadas curtas. Construída já no porte final (1.34 × 1.56).
const FEAROW: SpeciesArt = {
  build(h) {
    const marrom = '#b57d38';       // corpo, pescoço, cabeça e primárias (marrom-dourado)
    const asaBase = '#a87030';      // asa interna (marrom mais fundo)
    const asaMedia = '#b8823c';     // painel médio da asa e ponta da cauda
    const pontaCreme = '#efe2b4';   // pontas creme das primárias
    const cristaV = '#e03a32';      // crista vermelha viva
    const bico = '#e8a0b2';         // bico salmão/rosa
    const bicoPonta = '#f4c4cf';    // ponta clara do bico
    const perna = '#d49aa8';        // patas rosadas
    const branco = '#f6f4ee';
    const olho = '#1b1620';

    // Patas rosadas curtas tocando o chão (mesmo centro X e nível D por membro).
    h.pair(0.17, 0.24, -0.05, 0.07, 0.4, 0.08, perna, 'limb', { name: 'pernas' });
    h.pair(0.17, 0.05, -0.09, 0.13, 0.1, 0.22, perna, 'limb', { name: 'pes' });

    // Tronco marrom cheio + peito projetado + pescoço longo em curva S
    // avançando para -Z (separa Fearow dos pardais sem pescoço).
    h.box(0, 0.61, 0.02, 0.44, 0.46, 0.56, marrom, 'body', { name: 'tronco' });
    h.box(0, 0.76, -0.2, 0.34, 0.24, 0.22, marrom, 'body', { name: 'peito' });
    h.box(0, 0.82, -0.22, 0.2, 0.3, 0.24, marrom, 'body', { name: 'pescocoBaixo' });
    h.box(0, 0.98, -0.34, 0.17, 0.26, 0.24, marrom, 'body', { name: 'pescocoAlto' });

    // Cauda marrom em leque escalonado (estreita na raiz, larga atrás).
    h.box(0, 0.6, 0.32, 0.28, 0.1, 0.26, marrom, 'tail', { name: 'caudaRaiz' });
    h.box(0, 0.58, 0.49, 0.48, 0.1, 0.26, asaMedia, 'tail', { name: 'caudaLeque' });

    // Cabeça ao fim do pescoço, olhar bravo projetado e BICO SALMÃO comprido
    // em 3 degraus curvando para baixo (lê longo tanto de frente quanto de lado).
    h.box(0, 1.1, -0.41, 0.25, 0.23, 0.26, marrom, 'head', { name: 'cabeca' });
    h.box(0, 1.04, -0.57, 0.16, 0.14, 0.2, bico, 'head', { name: 'bicoBase' });
    h.box(0, 0.97, -0.73, 0.12, 0.12, 0.24, bico, 'head', { name: 'bicoMeio' });
    h.box(0, 0.88, -0.9, 0.08, 0.12, 0.24, bicoPonta, 'head', { name: 'bicoPonta' });
    h.pair(0.09, 1.14, -0.54, 0.08, 0.08, 0.06, branco, 'head', { name: 'olhoBranco' });
    h.pair(0.09, 1.14, -0.565, 0.045, 0.06, 0.04, olho, 'head', { name: 'pupilas' });

    // CRISTA VERMELHA EM V: base única de testa ligando os dois braços
    // divergentes (lê como crista de ave, não como orelhas/chifres separados).
    h.box(0, 1.235, -0.44, 0.22, 0.13, 0.12, cristaV, 'head', { name: 'cristaBaseUnica' });
    h.pair(0.11, 1.38, -0.36, 0.12, 0.26, 0.1, cristaV, 'head', { name: 'cristaVPonta' });

    // Asas largas marrons CONTÍNUAS e altas subindo do ombro em leque até
    // y=1.56 e tocando x=±0.67; marrom domina e só a ponta externa é creme.
    h.pair(0.22, 0.96, 0.02, 0.26, 0.48, 0.56, asaBase, 'wing', { name: 'asaInterna' });
    h.pair(0.37, 1.18, 0.04, 0.26, 0.52, 0.5, asaMedia, 'wing', { name: 'asaMeio' });
    h.pair(0.5, 1.37, 0.06, 0.2, 0.38, 0.44, marrom, 'wing', { name: 'asaPrimarias' });
    h.pair(0.61, 1.47, 0.06, 0.12, 0.18, 0.38, pontaCreme, 'wing', { name: 'pontasCreme' });
  },
};

export const ART_B01: Readonly<Record<number, SpeciesArt>> = {
  2: IVYSAUR,
  8: WARTORTLE,
  11: METAPOD,
  12: BUTTERFREE,
  13: WEEDLE,
  14: KAKUNA,
  15: BEEDRILL,
  16: PIDGEY,
  17: PIDGEOTTO,
  18: PIDGEOT,
  20: RATICATE,
  21: SPEAROW,
  22: FEAROW,
  23: EKANS,
  24: ARBOK,
  26: RAICHU,
  27: SANDSHREW,
  28: SANDSLASH,
  29: NIDORAN_F,
  30: NIDORINA,
  31: NIDOQUEEN,
};
