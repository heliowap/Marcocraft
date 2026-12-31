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

export const ART_B01: Readonly<Record<number, SpeciesArt>> = {
  2: IVYSAUR,
  8: WARTORTLE,
  12: BUTTERFREE,
  16: PIDGEY,
  21: SPEAROW,
  23: EKANS,
  26: RAICHU,
};
