// Arte voxel autoral do lote B16 (#0494–#0525).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades já em
// blocos do porte declarado (a normalização é quase identidade: o que importa
// é a PROPORÇÃO entre as peças). Cores por região vêm da ficha/arte oficial.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #494 Victini — ficha /tmp/opencode/refs/victini.json.
// Silhueta: chibi de cabeça ENORME creme (~metade da altura sem a crista) com
// a grande crista/orelhas em V laranja-avermelhada dominando o topo — as
// lâminas são sanduíches creme(face frontal)/preto(miolo)/laranja(face
// externa), como na arte oficial, subindo e abrindo em V com pontas creme.
// Corpinha creme minúscula, asas-capuz bege nas costas, bracinhos abertos com
// mãos alaranjadas, pezinhos pontudos laranja. Olhos azuis gigantes com
// brilho, boca aberta roxa com dentinhos.
const VICTINI: SpeciesArt = {
  build(h) {
    const creme = '#f2e6bc';      // corpo e cabeça (creme amarelo-pálido)
    const laranja = '#e05528';    // lâminas do V, mãos e pés
    const preto = '#26221e';      // interior das lâminas
    const asaTan = '#cdb98f';     // asinhas-capuz das costas
    const azul = '#1e82d8';       // olhos
    const azulEscuro = '#1560a8'; // sombra dos olhos
    const boca = '#7a3b52';       // boca aberta
    const branco = '#ffffff';

    // Pezinhos pontudos alaranjados, lado a lado (sem pernas: saem do corpo).
    h.pair(0.09, 0.04, -0.03, 0.09, 0.08, 0.13, laranja, 'limb', { name: 'pes' });
    // Corpinha compacta — minúscula perto da cabeça.
    h.box(0, 0.23, -0.02, 0.32, 0.3, 0.26, creme, 'body', { name: 'corpo' });
    // Asinhas/manto cor creme-queimado nas costas, finas e caídas para baixo.
    h.pair(0.16, 0.3, 0.14, 0.08, 0.26, 0.15, asaTan, 'wing', { name: 'asas' });
    // Bracinhos curtos COLADOS no corpo, já nascendo com a mãozinha laranja
    // na ponta (bloco único sobreposto: nada flutua).
    h.pair(0.2, 0.36, -0.02, 0.14, 0.08, 0.08, creme, 'limb', { name: 'bracos' });
    h.pair(0.28, 0.37, -0.02, 0.08, 0.1, 0.09, laranja, 'limb', { name: 'maos' });

    // Cabeça enorme e redonda: na arte ela é metade da criatura e carrega o
    // rosto inteiro — olhos azuis GIGANTES lado a lado quase se tocando.
    h.box(0, 0.6, 0, 0.44, 0.48, 0.42, creme, 'head', { name: 'cabeca' });
    h.pair(0.115, 0.68, -0.215, 0.14, 0.22, 0.02, azul, 'head', { name: 'olhos' });
    h.pair(0.115, 0.62, -0.212, 0.14, 0.07, 0.018, azulEscuro, 'head', { name: 'sombraOlhos' });
    h.pair(0.1, 0.74, -0.216, 0.05, 0.07, 0.022, branco, 'head', { name: 'brilho' });
    // Boca grande aberta em meia-lua na parte baixa do rosto + dentinho.
    h.box(0, 0.45, -0.215, 0.2, 0.09, 0.02, boca, 'head', { name: 'boca' });
    h.box(0, 0.48, -0.218, 0.03, 0.03, 0.015, branco, 'head');

    // Crista em V: DUAS lâminas laranja simples e grandes nascendo juntas no
    // topo da cabeça e abrindo para os lados — leitura frontal imediata de V.
    // (A arte oficial tem miolo preto e assimetria; em voxel a silhueta do V
    // é o que carrega o reconhecimento, então as lâminas são maciças.)
    // Lâmina esquerda em dois degraus subindo e abrindo, colados entre si.
    h.box(-0.11, 0.92, 0, 0.18, 0.22, 0.09, laranja, 'head', { name: 'orelhaEsq' });
    h.box(-0.2, 1.1, 0, 0.14, 0.2, 0.08, laranja, 'head');
    // Miolo preto da lâmina esquerda (face interna voltada ao centro do V).
    h.box(-0.055, 0.95, 0, 0.06, 0.18, 0.095, preto, 'head', { name: 'mioloEsq' });
    // Lâmina direita: mais longa e mais aberta (a assimetria da arte oficial).
    h.box(0.12, 0.92, 0, 0.18, 0.2, 0.09, laranja, 'head', { name: 'orelhaDir' });
    h.box(0.27, 1.04, 0, 0.17, 0.16, 0.08, laranja, 'head');
    h.box(0.4, 1.12, 0, 0.13, 0.12, 0.07, laranja, 'head');
    // Miolo preto da lâmina direita.
    h.box(0.065, 0.94, 0, 0.05, 0.16, 0.095, preto, 'head', { name: 'mioloDir' });
  },
};

// #495 Snivy — focinho comprido, gola amarela e uma única folha grande erguida.
const SNIVY: SpeciesArt = {
  build(h) {
    const verde = '#63ad50';
    const creme = '#f1efb5';
    const gola = '#edca43';
    const folha = '#249267';
    const folhaClara = '#4fa753';
    const branco = '#fff8db';
    const iris = '#a64c38';
    const pupila = '#2c2823';

    h.box(0, 0.30, 0.05, 0.33, 0.38, 0.36, verde, 'body');
    h.box(0, 0.34, -0.09, 0.24, 0.44, 0.20, creme, 'body');
    h.box(0, 0.52, -0.055, 0.20, 0.30, 0.21, verde, 'body');
    h.pair(0.10, 0.089, -0.015, 0.105, 0.178, 0.23, creme, 'limb');
    h.pair(0.177, 0.50, -0.027, 0.10, 0.23, 0.10, verde, 'limb');
    h.pair(0.135, 0.636, -0.025, 0.15, 0.12, 0.20, gola, 'body');
    h.pair(0.210, 0.695, 0.014, 0.095, 0.085, 0.15, gola, 'body');

    // O queixo claro prolonga-se para a frente sob um dorso muito mais raso.
    h.box(0, 0.869, -0.115, 0.46, 0.37, 0.35, verde, 'head');
    h.box(0, 0.797, -0.208, 0.39, 0.16, 0.32, creme, 'head');
    h.box(0, 0.846, -0.355, 0.28, 0.12, 0.25, creme, 'head');
    h.box(0, 0.911, -0.303, 0.34, 0.057, 0.26, verde, 'head');
    h.pair(0.199, 0.871, -0.225, 0.084, 0.185, 0.18, gola, 'head');
    h.pair(0.211, 0.853, -0.283, 0.074, 0.108, 0.086, branco, 'head');
    h.pair(0.235, 0.850, -0.306, 0.042, 0.077, 0.048, iris, 'head');
    h.pair(0.239, 0.862, -0.316, 0.040, 0.049, 0.021, pupila, 'head');

    // A curva deixa um vão entre o dorso e a lâmina trilobada.
    h.box(0, 0.286, 0.30, 0.18, 0.15, 0.26, verde, 'tail');
    h.box(0, 0.36, 0.45, 0.14, 0.21, 0.16, verde, 'tail');
    h.box(0, 0.575, 0.51, 0.39, 0.31, 0.13, folha, 'tail');
    h.pair(0.241, 0.685, 0.51, 0.134, 0.235, 0.11, folha, 'tail');
    h.box(0, 0.826, 0.51, 0.209, 0.237, 0.11, folhaClara, 'tail');
    h.box(0, 0.977, 0.52, 0.100, 0.120, 0.085, folhaClara, 'tail');
  },
};

// #496 Servine — pescoço alto, gola em V e folhas ao longo da cauda horizontal.
const SERVINE: SpeciesArt = {
  build(h) {
    const verde = '#569944';
    const folha = '#499643';
    const folhaClara = '#67ac4f';
    const creme = '#e8e8bf';
    const amarelo = '#edc647';
    const branco = '#fff5db';
    const iris = '#a95643';

    h.box(0, 0.358, 0.065, 0.39, 0.405, 0.45, verde, 'body');
    h.box(0, 0.329, 0.030, 0.32, 0.27, 0.48, creme, 'body');
    h.box(0, 0.691, -0.103, 0.219, 0.62, 0.26, verde, 'body');
    h.box(0, 0.700, -0.23, 0.145, 0.63, 0.09, creme, 'body');
    h.pair(0.125, 0.115, 0.002, 0.12, 0.23, 0.23, creme, 'limb');
    h.pair(0.221, 0.57, -0.02, 0.125, 0.17, 0.105, folha, 'limb');

    // Duas lâminas amarelas maiores e mais abertas que a gola de Snivy.
    h.pair(0.155, 0.773, -0.194, 0.18, 0.18, 0.115, amarelo, 'body');
    h.pair(0.290, 0.879, -0.151, 0.23, 0.135, 0.11, amarelo, 'body');

    h.box(0, 1.089, -0.135, 0.40, 0.30, 0.34, verde, 'head');
    h.box(0, 1.018, -0.275, 0.335, 0.14, 0.255, creme, 'head');
    h.box(0, 1.029, -0.394, 0.22, 0.085, 0.11, creme, 'head');
    h.pair(0.178, 1.106, -0.276, 0.077, 0.093, 0.096, branco, 'head');
    h.pair(0.201, 1.113, -0.304, 0.046, 0.060, 0.054, iris, 'head');
    h.box(0, 1.243, -0.052, 0.18, 0.18, 0.15, verde, 'head');
    h.box(0, 1.358, -0.006, 0.09, 0.115, 0.095, amarelo, 'head');

    // Galho baixo que afina e termina numa folha horizontal em dois degraus.
    h.box(0, 0.363, 0.32, 0.255, 0.16, 0.32, creme, 'tail');
    h.box(0, 0.402, 0.55, 0.18, 0.145, 0.24, folha, 'tail');
    h.box(0, 0.459, 0.73, 0.115, 0.115, 0.23, verde, 'tail');
    h.box(0, 0.513, 0.345, 0.24, 0.205, 0.16, folhaClara, 'tail');
    h.box(0.05, 0.62, 0.367, 0.13, 0.12, 0.10, folha, 'tail');
    h.box(0, 0.526, 0.57, 0.19, 0.15, 0.14, folhaClara, 'tail');
    h.box(-0.035, 0.602, 0.583, 0.09, 0.09, 0.088, folha, 'tail');
    h.box(0, 0.492, 0.866, 0.36, 0.135, 0.22, folhaClara, 'tail');
    h.box(0.07, 0.528, 0.996, 0.21, 0.09, 0.14, folha, 'tail');
  },
};

// #497 Serperior — bobina no chão, peito erguido, cabeça altiva e arabescos.
const SERPERIOR: SpeciesArt = {
  build(h) {
    const jade = '#167a53';
    const dorso = '#087146';
    const menta = '#a6d7ab';
    const creme = '#e1ecd3';
    const ouro = '#eec74b';
    const olho = '#af5342';

    // A base percorre uma curva em planta; a barriga é a parte apoiada.
    h.box(-0.37, 0.29, -0.207, 0.42, 0.45, 0.513, menta, 'body');
    h.box(-0.27, 0.150, 0.145, 0.51, 0.30, 0.45, menta, 'body');
    h.box(0.168, 0.151, 0.368, 0.54, 0.30, 0.428, menta, 'body');
    h.box(0.46, 0.29, 0.505, 0.32, 0.34, 0.37, menta, 'body');
    h.box(0.520, 0.437, 0.71, 0.23, 0.31, 0.31, dorso, 'tail');
    h.box(0.35, 0.503, 0.88, 0.33, 0.236, 0.20, dorso, 'tail');
    h.box(0.098, 0.411, 0.931, 0.24, 0.18, 0.144, jade, 'tail');
    h.box(0.10, 0.503, 0.946, 0.113, 0.224, 0.093, dorso, 'tail');
    h.box(-0.083, 0.311, 0.926, 0.172, 0.136, 0.122, jade, 'tail');
    h.box(-0.195, 0.225, 0.909, 0.121, 0.102, 0.103, jade, 'tail');

    // Dorso contínuo, pescoço estreito e pontas recurvadas da gola.
    h.box(0.077, 0.351, 0.359, 0.69, 0.174, 0.36, dorso, 'body');
    h.box(-0.348, 0.568, -0.214, 0.37, 0.54, 0.43, jade, 'body');
    h.box(-0.422, 0.929, -0.325, 0.257, 0.437, 0.287, jade, 'body');
    h.box(-0.411, 0.759, -0.456, 0.227, 0.67, 0.105, menta, 'body');
    h.box(-0.601, 0.995, -0.321, 0.18, 0.24, 0.13, dorso, 'body');
    h.box(-0.177, 0.995, -0.321, 0.208, 0.24, 0.13, dorso, 'body');
    h.box(-0.073, 1.11, -0.338, 0.175, 0.096, 0.125, dorso, 'body');

    // Faixas em gancho na barriga e no flanco verde-claro.
    h.box(-0.432, 0.359, -0.475, 0.082, 0.234, 0.06, ouro, 'body');
    h.box(-0.355, 0.24, -0.462, 0.17, 0.07, 0.057, ouro, 'body');
    h.box(0.298, 0.211, 0.156, 0.08, 0.20, 0.046, ouro, 'body');
    h.box(0.355, 0.124, 0.153, 0.15, 0.06, 0.048, ouro, 'body');

    h.box(-0.395, 1.234, -0.325, 0.37, 0.29, 0.36, menta, 'head');
    h.box(-0.395, 1.195, -0.501, 0.295, 0.14, 0.33, creme, 'head');
    h.box(-0.395, 1.388, -0.283, 0.30, 0.10, 0.24, jade, 'head');
    h.box(-0.552, 1.280, -0.501, 0.09, 0.066, 0.110, olho, 'head');
    h.box(-0.238, 1.280, -0.501, 0.09, 0.066, 0.110, olho, 'head');
    h.box(-0.522, 1.447, -0.232, 0.105, 0.20, 0.12, ouro, 'head');
    h.box(-0.268, 1.447, -0.232, 0.105, 0.20, 0.12, ouro, 'head');
    h.box(-0.575, 1.577, -0.176, 0.081, 0.13, 0.10, ouro, 'head');
    h.box(-0.215, 1.577, -0.176, 0.081, 0.13, 0.10, ouro, 'head');
  },
};

// #498 Tepig — quadrúpede baixinho, faixa preta na garupa e rabo com botão.
const TEPIG: SpeciesArt = {
  build(h) {
    const laranja = '#e9954d';
    const preto = '#443534';
    const amarelo = '#f3d354';
    const rosa = '#cc6554';
    const branco = '#fff6e6';
    const pupila = '#292124';

    h.box(0, 0.398, 0.107, 0.61, 0.45, 0.70, laranja, 'body');
    h.box(0, 0.403, 0.362, 0.638, 0.47, 0.213, preto, 'body');
    h.box(0, 0.383, 0.467, 0.52, 0.355, 0.16, laranja, 'body');
    h.pair(0.222, 0.193, -0.194, 0.194, 0.334, 0.25, laranja, 'limb');
    h.pair(0.232, 0.177, 0.364, 0.177, 0.304, 0.23, laranja, 'limb');
    h.pair(0.226, 0.045, -0.24, 0.168, 0.09, 0.20, preto, 'limb');
    h.pair(0.238, 0.045, 0.328, 0.154, 0.09, 0.19, preto, 'limb');

    h.box(0, 0.591, -0.263, 0.63, 0.43, 0.49, laranja, 'head');
    h.box(0, 0.541, -0.483, 0.435, 0.25, 0.255, laranja, 'head');
    h.box(0, 0.749, -0.343, 0.52, 0.18, 0.385, preto, 'head');
    h.box(0, 0.688, -0.523, 0.158, 0.174, 0.060, amarelo, 'head');
    h.box(0, 0.553, -0.629, 0.244, 0.14, 0.104, rosa, 'head');
    h.pair(0.057, 0.563, -0.683, 0.032, 0.057, 0.022, pupila, 'head');
    h.pair(0.255, 0.657, -0.486, 0.142, 0.168, 0.135, branco, 'head');
    h.pair(0.276, 0.664, -0.545, 0.092, 0.108, 0.047, pupila, 'head');
    h.pair(0.139, 0.905, -0.257, 0.155, 0.24, 0.128, preto, 'head');
    h.box(-0.193, 1.066, -0.223, 0.122, 0.19, 0.112, preto, 'head');
    h.box(0.234, 1.023, -0.213, 0.184, 0.149, 0.113, preto, 'head');

    // O fio do rabo muda de direção em degraus até o botão vermelho.
    h.box(0, 0.568, 0.581, 0.055, 0.18, 0.126, preto, 'tail');
    h.box(0, 0.676, 0.656, 0.052, 0.052, 0.13, preto, 'tail');
    h.box(0, 0.715, 0.715, 0.052, 0.104, 0.052, preto, 'tail');
    h.box(0, 0.799, 0.712, 0.143, 0.136, 0.140, rosa, 'tail');
  },
};

// #499 Pignite — lutador oval com macacão escuro, apliques dourados e presas.
const PIGNITE: SpeciesArt = {
  build(h) {
    const laranja = '#e58943';
    const traje = '#493638';
    const amarelo = '#f0ce48';
    const focinho = '#c5543e';
    const escuro = '#361e22';
    const marfim = '#fff2db';

    h.box(0, 0.578, 0.034, 0.74, 0.70, 0.49, traje, 'body');
    h.box(0, 0.851, -0.052, 0.688, 0.50, 0.50, laranja, 'body');
    h.box(0, 0.656, -0.205, 0.24, 0.27, 0.218, laranja, 'body');
    h.pair(0.281, 0.655, -0.275, 0.175, 0.267, 0.117, amarelo, 'body');
    h.pair(0.284, 0.641, -0.338, 0.055, 0.16, 0.025, '#bd8d28', 'body');
    h.pair(0.205, 0.177, 0.015, 0.267, 0.354, 0.29, laranja, 'limb');
    h.pair(0.429, 0.865, -0.005, 0.269, 0.41, 0.27, laranja, 'limb');
    h.pair(0.520, 1.070, -0.042, 0.178, 0.18, 0.20, traje, 'limb');
    h.pair(0.512, 1.002, -0.046, 0.204, 0.052, 0.224, amarelo, 'limb');

    h.box(0, 1.092, -0.104, 0.61, 0.36, 0.44, laranja, 'head');
    h.box(0, 1.224, -0.082, 0.23, 0.139, 0.46, traje, 'head');
    h.pair(0.160, 1.337, -0.036, 0.135, 0.254, 0.126, traje, 'head');
    h.pair(0.145, 1.146, -0.329, 0.113, 0.114, 0.055, marfim, 'head');
    h.pair(0.136, 1.145, -0.359, 0.053, 0.081, 0.021, escuro, 'head');
    h.box(0, 1.077, -0.361, 0.186, 0.113, 0.095, focinho, 'head');
    h.pair(0.044, 1.079, -0.409, 0.024, 0.046, 0.022, escuro, 'head');
    h.pair(0.161, 1.023, -0.324, 0.039, 0.066, 0.054, marfim, 'head');

    h.box(0, 0.469, 0.364, 0.09, 0.11, 0.22, traje, 'tail');
    h.box(0, 0.51, 0.533, 0.277, 0.188, 0.158, traje, 'tail');
  },
};

// #500 Emboar — bípede largo, barba de fogo, punhos pesados e espirais na faixa.
const EMBOAR: SpeciesArt = {
  build(h) {
    const preto = '#3e393b';
    const laranja = '#e78736';
    const vermelho = '#b8463d';
    const fogo = '#f16a35';
    const amarelo = '#f6c444';
    const marfim = '#fff1db';

    h.box(0, 0.79, 0.07, 0.92, 0.69, 0.55, preto, 'body');
    h.box(0, 1.098, 0.02, 1.132, 0.38, 0.48, laranja, 'body');
    h.box(0, 0.455, 0.042, 0.88, 0.21, 0.50, vermelho, 'body');
    h.pair(0.30, 0.239, 0.047, 0.285, 0.478, 0.30, preto, 'limb');
    h.pair(0.313, 0.056, -0.081, 0.185, 0.112, 0.13, marfim, 'limb');

    h.pair(0.588, 0.857, -0.072, 0.378, 0.39, 0.38, preto, 'limb');
    h.pair(0.59, 0.797, -0.249, 0.226, 0.078, 0.054, vermelho, 'limb');
    h.pair(0.585, 0.735, -0.268, 0.215, 0.12, 0.10, marfim, 'limb');

    // Uma ponte amarela liga os dois caracóis; o preto reabre o miolo.
    h.pair(0.251, 0.793, -0.218, 0.246, 0.25, 0.079, amarelo, 'body');
    h.box(0, 0.719, -0.223, 0.38, 0.081, 0.086, amarelo, 'body');
    h.box(0.225, 0.831, -0.263, 0.103, 0.104, 0.031, preto, 'body');
    h.box(-0.264, 0.801, -0.263, 0.11, 0.101, 0.031, preto, 'body');

    // A juba é fixa ao peito; a cabeça movimenta-se dentro da gola.
    h.box(0, 1.237, -0.162, 0.776, 0.243, 0.393, fogo, 'body');
    h.box(0, 1.184, -0.351, 0.51, 0.174, 0.098, amarelo, 'body');
    h.pair(0.363, 1.450, -0.088, 0.142, 0.32, 0.197, fogo, 'body');
    h.box(0.396, 1.627, -0.034, 0.080, 0.159, 0.143, fogo, 'body');
    h.box(0, 1.412, -0.209, 0.48, 0.302, 0.36, laranja, 'head');
    h.box(0, 1.541, -0.239, 0.38, 0.127, 0.31, preto, 'head');
    h.pair(0.170, 1.627, -0.134, 0.101, 0.231, 0.129, preto, 'head');
    h.pair(0.126, 1.466, -0.397, 0.073, 0.053, 0.045, marfim, 'head');
    h.box(0, 1.421, -0.422, 0.208, 0.106, 0.101, vermelho, 'head');
  },
};

// #501 Oshawott — cabeça branca grande, gola de bolhas e concha única no ventre.
const OSHAWOTT: SpeciesArt = {
  build(h) {
    const branco = '#f7f5e9';
    const sombra = '#dce4ef';
    const azul = '#4da7b7';
    const gola = '#80c8cf';
    const marinho = '#405b8a';
    const concha = '#f2d781';
    const conchaClara = '#ffe4a0';
    const nariz = '#b17a2f';
    const olho = '#2b2830';

    h.box(0, 0.34, 0.014, 0.437, 0.47, 0.36, azul, 'body');
    h.box(0, 0.193, 0.025, 0.34, 0.23, 0.31, azul, 'body');
    h.pair(0.115, 0.067, -0.019, 0.141, 0.134, 0.245, marinho, 'limb');
    h.pair(0.242, 0.468, -0.069, 0.168, 0.125, 0.174, branco, 'limb');
    h.box(0, 0.552, -0.055, 0.35, 0.116, 0.29, gola, 'body');
    h.pair(0.148, 0.597, -0.101, 0.139, 0.129, 0.24, gola, 'body');

    // As abas atrás da placa central dão o contorno de vieira.
    h.box(0, 0.340, -0.183, 0.224, 0.158, 0.051, concha, 'body');
    h.box(0, 0.354, -0.210, 0.119, 0.179, 0.044, conchaClara, 'body');
    h.box(0, 0.251, -0.196, 0.093, 0.055, 0.056, concha, 'body');

    h.box(0, 0.831, -0.034, 0.548, 0.395, 0.47, branco, 'head');
    h.box(0, 1.039, -0.033, 0.387, 0.150, 0.346, branco, 'head');
    h.box(0, 0.665, -0.036, 0.433, 0.104, 0.365, sombra, 'head');
    h.pair(0.238, 0.957, 0.006, 0.126, 0.150, 0.14, marinho, 'head');
    h.pair(0.147, 0.860, -0.273, 0.103, 0.145, 0.039, olho, 'head');
    h.pair(0.135, 0.896, -0.293, 0.034, 0.038, 0.018, branco, 'head');
    h.box(0, 0.821, -0.298, 0.149, 0.088, 0.078, nariz, 'head');
    h.pair(0.174, 0.75, -0.266, 0.027, 0.021, 0.027, '#60809d', 'head');
    h.pair(0.113, 0.723, -0.269, 0.019, 0.019, 0.021, '#60809d', 'head');

    h.box(0, 0.226, 0.25, 0.162, 0.102, 0.205, marinho, 'tail');
    h.box(0, 0.265, 0.428, 0.222, 0.113, 0.24, marinho, 'tail');
    h.box(0, 0.306, 0.559, 0.145, 0.086, 0.118, marinho, 'tail');
  },
};

// #502 Dewott — lontra esguia com crista, bigodes de lâmina e duas conchas nos quadris.
const DEWOTT: SpeciesArt = {
  build(h) {
    const ciano = '#84c1cc';
    const cianoEscuro = '#5a9daf';
    const azul = '#3c649c';
    const escuro = '#35343c';
    const branco = '#f7f4df';
    const rosa = '#c9726c';
    const concha = '#e8ce83';
    const conchaClara = '#f5e1a3';

    h.box(0, 0.656, 0.031, 0.342, 0.585, 0.31, ciano, 'body');
    h.box(0, 0.444, 0.034, 0.462, 0.294, 0.37, azul, 'body');
    h.pair(0.189, 0.35, 0.013, 0.221, 0.135, 0.407, azul, 'body');
    h.pair(0.190, 0.44, -0.195, 0.158, 0.174, 0.116, concha, 'body');
    h.pair(0.187, 0.448, -0.253, 0.09, 0.134, 0.041, conchaClara, 'body');

    h.pair(0.178, 0.177, 0.033, 0.175, 0.289, 0.23, ciano, 'limb');
    h.pair(0.201, 0.069, -0.055, 0.206, 0.138, 0.28, escuro, 'limb');
    h.pair(0.207, 0.724, -0.029, 0.15, 0.253, 0.152, ciano, 'limb');
    h.pair(0.280, 0.636, -0.075, 0.131, 0.105, 0.143, escuro, 'limb');

    h.box(0, 1.115, -0.056, 0.452, 0.329, 0.38, ciano, 'head');
    h.box(0, 1.003, -0.177, 0.36, 0.145, 0.235, ciano, 'head');
    h.pair(0.210, 1.205, 0.024, 0.114, 0.13, 0.133, escuro, 'head');
    h.box(0, 1.313, -0.021, 0.125, 0.108, 0.177, cianoEscuro, 'head');
    h.box(0, 1.394, 0.021, 0.077, 0.106, 0.107, ciano, 'head');
    h.pair(0.113, 1.086, -0.250, 0.065, 0.093, 0.032, escuro, 'head');
    h.box(0, 1.034, -0.301, 0.087, 0.058, 0.044, rosa, 'head');

    // Bigodes em degraus ascendentes, embutidos nas bochechas.
    h.pair(0.203, 0.998, -0.239, 0.142, 0.058, 0.087, branco, 'head');
    h.pair(0.306, 1.039, -0.230, 0.143, 0.056, 0.065, branco, 'head');

    h.box(0, 0.371, 0.384, 0.237, 0.127, 0.39, escuro, 'tail');
  },
};

// #503 Samurott — ficha /tmp/opencode/refs/samurott.json.
// Silhueta: quadrúpede massivo e baixo azul-escuro de linha de costas
// horizontal, dominado pelo capacete de carapaça bege com CHIFRE longo frontal
// bigodes brancos saindo das bochechas, placas de
// carapaça bege nas pernas e a cauda-espada: leque vertical azul com lâmina
// bege central. Cabeça pequena (~1/4 do comprimento) — erro a evitar: cabeção.
const SAMUROTT: SpeciesArt = {
  build(h) {
    const azul = '#3b68a6';       // corpo
    const azulEsc = '#2c4e80';    // sombra/profundidade do azul
    const bege = '#e0d6a4';       // carapaça
    const begeEsc = '#b8ac78';    // sombra da carapaça
    const branco = '#f0f0ec';     // bigodes
    const garra = '#252c40';      // garras quase pretas
    const nariz = '#d05850';      // focinho vermelho-rosado

    // Pernas dianteiras grossas, abertas em pose de investida.
    h.pair(0.31, 0.32, -0.4, 0.24, 0.64, 0.28, azul, 'limb', { name: 'pernasDiant' });
    // Pernas traseiras junto às ancas e garras escuras nos quatro pés.
    h.pair(0.3, 0.28, 0.52, 0.24, 0.56, 0.28, azul, 'limb', { name: 'pernasTras' });
    h.pair(0.3, 0.07, 0.56, 0.2, 0.13, 0.22, garra, 'limb', { name: 'garrasTras' });
    h.pair(0.31, 0.06, -0.46, 0.2, 0.12, 0.24, garra, 'limb', { name: 'garrasDiant' });

    // Torso longo, massivo e baixo — a linha de costas horizontal do leão-marinho.
    h.box(0, 0.7, 0.05, 0.8, 0.6, 1.35, azul, 'body', { name: 'torso' });
    // Peito e ventre cinza-azulado claro em placa lisa, na frente do torso.
    h.box(0, 0.52, -0.52, 0.44, 0.34, 0.2, '#b4d2d6', 'body', { name: 'peito' });

    // Placas-ombreira de carapaça na frente dos ombros: a armadura frontal de
    // samurai que a separa de qualquer tartaruga na leitura de frente.
    h.pair(0.24, 0.78, -0.6, 0.22, 0.2, 0.14, bege, 'body', { name: 'ombreiras' });
    // Carapaças bege na face externa das pernas, separadas das ombreiras.
    h.pair(0.45, 0.27, -0.4, 0.07, 0.25, 0.24, bege, 'limb', { name: 'placaDiant' });
    h.pair(0.44, 0.28, 0.52, 0.07, 0.18, 0.26, bege, 'limb', { name: 'placaTras' });

    // Cabeça pequena azul com focinho curto, olhos vermelho-acastanhados e
    // nariz vermelho-rosado na ponta.
    h.box(0, 0.92, -0.75, 0.38, 0.34, 0.36, azul, 'head', { name: 'cabeca' });
    h.box(0, 0.82, -1.0, 0.26, 0.2, 0.18, azulEsc, 'head', { name: 'focinho' });
    h.box(0, 0.87, -1.1, 0.13, 0.11, 0.06, nariz, 'head', { name: 'nariz' });
    h.pair(0.16, 0.96, -0.925, 0.095, 0.075, 0.045, '#9b4734', 'head', { name: 'olhos' });
    // Capacete-concha de carapaça bege: placa sobre a cabeça e a nuca,
    // com o chifre-espada longo projetado da testa.
    h.box(0, 1.08, -0.62, 0.52, 0.22, 0.62, bege, 'head', { name: 'capacete' });
    h.box(0, 1.15, -1.11, 0.09, 0.13, 0.53, bege, 'head', { name: 'chifre' });

    // Juba/barbearia branca ENORME: a grande pluma branca que sai das
    // bochechas, cobre o peito e varre para trás e para os lados — na arte
    // é quase tão marcante quanto o capacete. Duas asas largas e planas
    // nascendo na mandíbula e projetando-se sobre os ombros.
    h.pair(0.3, 0.72, -0.6, 0.22, 0.3, 0.2, branco, 'head', { name: 'bigodes' });
    // Mechas exteriores caem e varrem para trás junto às bochechas, sem cobrir
    // os ombros — na leitura cega, bigode largo demais virava "asas brancas".
    // Cortina central descendo pelo peito.
    h.box(0, 0.62, -0.62, 0.3, 0.34, 0.16, branco, 'head', { name: 'barba' });

    // Cauda-espada: base azul fina subindo atrás da garupa, lâmina central
    // bege no meio do leque e aleta azul alta por cima.
    h.chain(0, 0.95, 0.74, 0, 0.13, 0.05, 2, [[0.26, 0.2, 0.12]], azulEsc, 'tail', { name: 'cauda' });
    h.box(0, 1.2, 0.92, 0.12, 0.58, 0.09, bege, 'tail', { name: 'lamina' });
    h.box(0, 1.34, 0.84, 0.28, 0.28, 0.1, azul, 'tail', { name: 'aleta' });
  },
};

// #524 Roggenrola — ficha /tmp/opencode/refs/roggenrola.json. CORREÇÃO: a rocha
// é ERETA sobre DOIS pezinhos marrons — nunca quadrúpede, sem braços nem boca.
// Silhueta: esfera rochosa facetada azul-escura (o corpo É a cabeça), crista/
// fragmento marrom vertical no topo, e na face frontal o hexágono amarelo de
// abertura com núcleo preto — o único "rosto". Pés: dois blocos marrons minúsculos.
const ROGGENROLA: SpeciesArt = {
  build(h) {
    const rocha = '#3e4e7c';      // corpo rochoso azul-escuro
    const facetaClara = '#5a6c9e';
    const facetaEscura = '#2e3a5e';
    const marrom = '#a9884f';     // fragmento do topo
    const marromClaro = '#c0a068';
    const pe = '#9c7e4c';         // pezinhos
    const amarelo = '#f5c832';   // abertura hexagonal
    const laranja = '#d09828';    // sombra da abertura
    const nucleo = '#181820';     // núcleo negro

    // Dois pezinhos de pedra marrom quase inteiramente EMBUTIDOS na base da
    // rocha: na arte eles mal aparecem sob a massa — se leem como pernas, o
    // conjunto vira humanóide (erro da leitura cega: Croagunk/Makuhita).
    h.pair(0.15, 0.12, 0.03, 0.15, 0.24, 0.19, pe, 'limb', { name: 'pes' });

    // Massa rochosa principal (corpo-cabeça único) e facetas irregulares —
    // embutidas na massa e assimétricas em altura: salientes demais, leem
    // como bracinhos e reforçam a leitura errada de humanóide.
    h.box(0, 0.51, 0, 0.54, 0.62, 0.5, rocha, 'body', { name: 'rocha' });
    h.box(-0.22, 0.64, 0.04, 0.1, 0.3, 0.32, facetaEscura, 'body', { name: 'facetaEsq' });
    h.box(0.23, 0.4, 0.02, 0.09, 0.22, 0.3, facetaEscura, 'body', { name: 'facetaDir' });
    h.box(0.03, 0.78, 0.02, 0.36, 0.14, 0.36, facetaClara, 'body', { name: 'faceTopo' });

    // Fragmento hexagonal marrom no topo — na arte é GRANDE (quase metade da
    // altura da rocha) e torto para trás; miúdo demais, lia-se como cabeça de
    // boneco e o conjunto virava humanóide na leitura cega.
    h.box(-0.08, 1.02, 0.1, 0.2, 0.32, 0.17, marrom, 'head', { name: 'crista' });
    h.box(-0.09, 1.14, 0.12, 0.12, 0.12, 0.12, marromClaro, 'head', { name: 'cristaLuz' });

    // Orelha frontal: contorno em degraus e centro preto visível. O centro
    // avança além das faces amarelas para não ficar enterrado na renderização.
    h.box(-0.1, 0.47, -0.254, 0.22, 0.36, 0.04, amarelo, 'body', { name: 'abertura' });
    h.box(-0.09, 0.47, -0.255, 0.34, 0.23, 0.04, amarelo, 'body', { name: 'lateraisAbertura' });
    h.box(-0.1, 0.32, -0.262, 0.18, 0.07, 0.035, laranja, 'body', { name: 'sombraAbertura' });
    h.box(-0.085, 0.46, -0.274, 0.14, 0.18, 0.035, nucleo, 'body', { name: 'nucleo' });
  },
};

const PURRLOIN: SpeciesArt = {
  build(h) {
    const roxo = '#705080';
    const roxoCl = '#866698';
    const rosa = '#d878a8';
    const creme = '#f0ecc0';
    const verdeOlho = '#4cd060';
    const olhoEsc = '#1a2020';

    h.pair(0.15, 0.14, -0.14, 0.10, 0.28, 0.12, roxo, 'limb');
    h.pair(0.15, 0.14, 0.16, 0.10, 0.28, 0.12, roxo, 'limb');

    h.box(0, 0.38, 0.04, 0.44, 0.40, 0.34, roxo, 'body');
    h.box(0, 0.42, -0.12, 0.20, 0.30, 0.10, creme, 'body');

    h.box(0.18, 0.42, 0.24, 0.09, 0.10, 0.22, roxo, 'tail');
    h.box(0.22, 0.55, 0.26, 0.12, 0.28, 0.16, roxo, 'tail');
    h.box(0.26, 0.68, 0.28, 0.12, 0.10, 0.12, roxoCl, 'tail');

    h.box(0, 0.66, -0.12, 0.46, 0.32, 0.32, roxo, 'head');
    h.pair(0.30, 0.89, -0.12, 0.24, 0.26, 0.16, roxo, 'head');
    h.pair(0.38, 1.03, -0.12, 0.14, 0.12, 0.14, roxo, 'head');
    h.pair(0.26, 0.88, -0.19, 0.09, 0.16, 0.10, rosa, 'head');

    h.pair(0.11, 0.59, -0.27, 0.14, 0.10, 0.08, creme, 'head');
    h.box(0, 0.56, -0.27, 0.16, 0.08, 0.08, creme, 'head');

    h.pair(0.11, 0.72, -0.27, 0.10, 0.10, 0.10, verdeOlho, 'head');
    h.pair(0.11, 0.71, -0.31, 0.04, 0.07, 0.08, olhoEsc, 'head');
  },
};

const LIEPARD: SpeciesArt = {
  build(h) {
    const roxo = '#705080';
    const roxoEsc = '#5a406a';
    const rosa = '#d878a8';
    const amarelo = '#f0c860';
    const verdeOlho = '#4cd060';

    h.pair(0.22, 0.36, -0.20, 0.14, 0.72, 0.16, roxo, 'limb');
    h.pair(0.22, 0.12, -0.20, 0.13, 0.24, 0.15, amarelo, 'limb');
    h.pair(0.22, 0.36, 0.24, 0.14, 0.72, 0.16, roxo, 'limb');
    h.pair(0.22, 0.12, 0.24, 0.13, 0.24, 0.15, amarelo, 'limb');

    h.box(0, 0.84, 0.04, 0.62, 0.36, 0.80, roxo, 'body');
    h.box(0, 0.68, -0.24, 0.24, 0.16, 0.28, amarelo, 'body');
    h.pair(0.22, 0.86, -0.10, 0.08, 0.12, 0.10, amarelo, 'body');
    h.pair(0.22, 0.88, 0.14, 0.08, 0.12, 0.10, amarelo, 'body');
    h.pair(0.44, 0.82, 0.06, 0.38, 0.24, 0.34, roxo, 'body');

    h.box(0, 0.94, 0.44, 0.10, 0.14, 0.22, roxoEsc, 'tail');
    h.box(0.04, 1.10, 0.46, 0.14, 0.30, 0.22, roxo, 'tail');
    h.box(0.06, 1.24, 0.46, 0.22, 0.14, 0.22, roxo, 'tail');

    h.box(0, 1.12, -0.36, 0.42, 0.32, 0.32, roxo, 'head');
    h.pair(0.16, 1.40, -0.34, 0.14, 0.24, 0.16, roxo, 'head');
    h.pair(0.20, 1.50, -0.34, 0.10, 0.14, 0.12, roxo, 'head');
    h.pair(0.16, 1.34, -0.42, 0.08, 0.14, 0.08, rosa, 'head');

    h.box(0, 1.06, -0.52, 0.30, 0.14, 0.10, amarelo, 'head');
    h.pair(0.12, 1.20, -0.51, 0.09, 0.09, 0.08, verdeOlho, 'head');
  },
};

const MUNNA: SpeciesArt = {
  build(h) {
    const rosa = '#f4c2d4';
    const rosaCl = '#f8d4e0';
    const rosaEsc = '#e89ab8';
    const roxo = '#a888b8';
    const florRosa = '#f8b0cc';
    const olho = '#b02850';

    h.pair(0.20, 0.13, 0, 0.12, 0.26, 0.16, roxo, 'limb');

    // UMA ESFERA ÚNICA REDONDA rosa-pastel (cabeça + corpo fundidos — sem cabeça em T separada!):
    h.box(0, 0.40, 0.0, 0.84, 0.44, 0.80, rosa, 'body');            // metade inferior x ±0,42
    h.box(0, 0.72, -0.02, 0.93, 0.40, 0.86, rosaCl, 'body');         // meio equatorial largo x ±0,465 (minX/maxX = ±0,465 EXATO!)
    h.box(0, 0.98, -0.02, 0.70, 0.28, 0.66, rosaCl, 'head');         // topo arredondado (part head para pivô) y 0,84..1,12 maxY = 1,12 EXATO!

    // Manchas florais roxas com centro rosa nos cantos da bola (visíveis de frente nas laterais!):
    h.pair(0.33, 0.64, -0.42, 0.16, 0.20, 0.10, roxo, 'body');       // pétalas roxas projetadas na face lateral-frontal (z -0,45..-0,35)
    h.pair(0.33, 0.64, -0.45, 0.10, 0.12, 0.08, florRosa, 'body');   // centro rosa da flor (z -0,47..-0,41)

    // Olhinhos vermelho-carmim ovais da arte oficial Munna (dois olhos carmesim na face frontal, y = 0,76):
    h.pair(0.13, 0.77, -0.44, 0.08, 0.12, 0.08, olho, 'body');       // olho carmesim (z -0,48..-0,40, frente -0,48)
    // Trombinha rosa arredondada pequena projetada entre/abaixo dos olhos (y = 0,64):
    h.box(0, 0.64, -0.46, 0.13, 0.10, 0.12, rosaEsc, 'head');        // trombinha (z -0,52..-0,40, frente -0,52 projetada; y 0,59..0,69 < olho mínimo 0,71!)
  },
};

const MUSHARNA: SpeciesArt = {
  build(h) {
    const rosa = '#f4c2c8';
    const rosaEsc = '#e4a0a8';
    const lilasCorpo = '#9484c4';
    const nuvem = '#f2a8bc';
    const nuvemCl = '#f8c0d0';
    const olho = '#6a4048';

    h.pair(0.24, 0.20, -0.18, 0.16, 0.40, 0.18, lilasCorpo, 'limb');
    h.pair(0.24, 0.20, 0.24, 0.16, 0.40, 0.18, lilasCorpo, 'limb');

    // Corpo traseiro arredondado em degraus (não cubo reto!):
    h.box(0, 0.70, 0.22, 1.12, 0.72, 0.86, lilasCorpo, 'body');
    h.box(0, 1.04, 0.24, 0.90, 0.30, 0.70, lilasCorpo, 'body');
    h.box(0, 0.40, 0.22, 0.94, 0.24, 0.74, lilasCorpo, 'body');
    h.box(0, 0.78, -0.28, 0.84, 0.90, 0.64, rosa, 'body');
    h.pair(0.59, 0.84, 0.20, 0.16, 0.24, 0.24, rosaEsc, 'body');

    h.box(0, 1.04, -0.46, 0.68, 0.66, 0.44, rosa, 'head');
    h.box(0, 1.30, -0.42, 0.52, 0.34, 0.38, rosa, 'head');
    h.pair(0.16, 1.06, -0.68, 0.10, 0.035, 0.08, olho, 'head');
    h.box(0, 0.96, -0.68, 0.18, 0.14, 0.14, rosaEsc, 'head');

    // Grande nuvem espiral rosa grande e marcante saindo da tromba em arco alto e sinuoso ('body', maxY=1,70 e minX=-0,67!):
    h.box(-0.06, 0.98, -0.76, 0.22, 0.18, 0.20, nuvem, 'body');      // ligação com tromba (ov tromba X 0.13, Y 0.10, Z 0.09)
    h.box(-0.24, 1.10, -0.74, 0.30, 0.24, 0.22, nuvem, 'body');      // curva esquerda larga x -0,39..-0,09, y 0,98..1,22 (ov base x -0,12..0,08 ∩ -0,39..-0,09 = 0,03 <0.05 → base cx=-0.06 w=0.22 → x -0,17..0,05 ∩ curva -0,39..-0,09 = 0,08 EXATO!)
    h.box(-0.40, 1.32, -0.70, 0.30, 0.32, 0.20, nuvemCl, 'body');    // espinha larga da nuvem subindo x -0,55..-0,25, y 1,17..1,43 (ov curva x -0,39..-0,09 ∩ -0,55..-0,25 = 0,14 EXATO, y curva 0,98..1,22 ∩ 1,17..1,43 = 0,05 EXATO!)
    h.box(-0.44, 1.56, -0.64, 0.30, 0.28, 0.20, nuvem, 'body');      // topo arqueado alto x -0,59..-0,29, y 1,42..1,70 maxY = 1,70 EXATO (ov espinha y 1,17..1,43 ∩ 1,42..1,70 = 0,01 <0.05! Sobe espinha h=0.32 cy=1.32 → y 1,16..1,48: ov curva (0,98..1,22) Y = 0,06 EXATO e ov topo (1,42..1,70) Y = 0,06 EXATO!)
    h.box(-0.59, 1.62, -0.62, 0.16, 0.16, 0.16, nuvemCl, 'body');

  },
};

// #504 Patrat — roedor sentinela caramelo (#b08050/#c09060), máscara preta em V
// invertido com olhos VERMELHOS grandes, orelhas redondas de interior escuro, barriga
// creme, incisivo quadrado ÚNICO branco, braços curtos erguidos/levantados com patas
// creme ("olhando", assimetria leve só em 'body') e cauda com ponta creme felpuda.
const PATRAT: SpeciesArt = {
  build(h) {
    const caramelo = '#b08050';
    const carameloCl = '#c09060';
    const carameloEsc = '#8f643c';
    const creme = '#f0e8d8';
    const preto = '#242024';
    const vermelho = '#d83a28';
    const branco = '#f8f8f0';

    h.pair(0.2, 0.12, 0, 0.2, 0.24, 0.26, carameloEsc, 'limb');
    h.pair(0.2, 0.04, -0.11, 0.18, 0.08, 0.12, preto, 'limb');

    h.box(0, 0.42, 0.02, 0.54, 0.56, 0.4, caramelo, 'body');
    h.box(0, 0.4, -0.15, 0.34, 0.36, 0.12, creme, 'body');

    h.box(0.27, 0.63, -0.06, 0.14, 0.34, 0.16, caramelo, 'body');
    h.box(0.27, 0.81, -0.07, 0.15, 0.16, 0.17, creme, 'body');
    h.box(-0.3, 0.56, -0.06, 0.25, 0.13, 0.16, caramelo, 'body');
    h.box(-0.35, 0.62, -0.06, 0.15, 0.14, 0.17, creme, 'body');

    h.box(0, 0.36, 0.25, 0.18, 0.3, 0.22, caramelo, 'tail');
    h.box(0, 0.52, 0.31, 0.2, 0.24, 0.2, carameloCl, 'tail');
    h.box(0, 0.65, 0.35, 0.2, 0.16, 0.18, creme, 'tail');

    h.box(0, 0.79, -0.03, 0.6, 0.36, 0.44, carameloCl, 'head');
    h.pair(0.31, 0.89, -0.03, 0.23, 0.26, 0.22, caramelo, 'head');
    h.pair(0.29, 0.93, -0.12, 0.12, 0.14, 0.12, '#3a2a20', 'head');

    h.pair(0.15, 0.79, -0.23, 0.22, 0.22, 0.12, preto, 'head');
    h.box(0, 0.76, -0.24, 0.12, 0.24, 0.12, preto, 'head');
    h.pair(0.15, 0.79, -0.26, 0.15, 0.15, 0.12, vermelho, 'head');
    h.pair(0.13, 0.83, -0.3, 0.06, 0.06, 0.12, '#ffffff', 'head');

    h.box(0, 0.62, -0.26, 0.32, 0.14, 0.18, creme, 'head');
    h.box(0, 0.65, -0.33, 0.1, 0.08, 0.12, preto, 'head');
    h.box(0, 0.54, -0.33, 0.11, 0.16, 0.12, branco, 'head');
  },
};

// #505 Watchog — elegante e alto mogno (#804030/#985038) com 3 ANÉIS AMARELO-
// DOURADOS horizontais vivos (#f0c040) na barriga + gola amarela no peito, braços
// cruzados no peito ('body'), focinho/bochechas creme com incisivo único, olhos
// vermelhos em máscara escura, orelhas com tufos castanho-escuros, pernas compridas
// ('limb' LDM/RDM minY=0) e cauda longa erguida com anel amarelo e ponta branca ('tail').
const WATCHOG: SpeciesArt = {
  build(h) {
    const mogno = '#804030';
    const mognoCl = '#985038';
    const amarelo = '#f0c040';
    const escuro = '#2a2220';
    const creme = '#f0e8d8';
    const branco = '#f8f8f0';
    const vermelho = '#d83a28';

    h.pair(0.23, 0.37, 0, 0.22, 0.74, 0.26, mogno, 'limb');
    h.pair(0.23, 0.05, -0.11, 0.24, 0.1, 0.14, escuro, 'limb');

    h.box(0, 0.94, 0, 0.66, 0.64, 0.46, mogno, 'body');
    h.box(0, 0.64, 0, 0.7, 0.1, 0.5, amarelo, 'body');
    h.box(0, 0.8, 0, 0.7, 0.1, 0.5, amarelo, 'body');
    h.box(0, 0.96, 0, 0.7, 0.1, 0.5, amarelo, 'body');
    h.box(0, 1.22, -0.22, 0.48, 0.12, 0.12, amarelo, 'body');

    h.pair(0.42, 1.08, -0.12, 0.35, 0.24, 0.26, mogno, 'body');
    h.box(-0.16, 1.08, -0.27, 0.56, 0.13, 0.2, mognoCl, 'body');
    h.box(0.16, 1.14, -0.29, 0.56, 0.13, 0.2, mogno, 'body');

    h.box(-0.36, 0.7, 0.26, 0.2, 0.44, 0.22, mogno, 'tail');
    h.box(-0.42, 1.06, 0.31, 0.2, 0.42, 0.24, mognoCl, 'tail');
    h.box(-0.42, 1.12, 0.31, 0.24, 0.1, 0.28, amarelo, 'tail');
    h.box(-0.42, 1.32, 0.32, 0.24, 0.22, 0.24, branco, 'tail');
    h.box(-0.42, 1.42, 0.32, 0.18, 0.14, 0.2, branco, 'tail');

    h.box(0, 1.3, -0.03, 0.64, 0.3, 0.5, mognoCl, 'head');
    h.pair(0.24, 1.18, -0.2, 0.16, 0.12, 0.2, creme, 'head');
    h.pair(0.25, 1.42, -0.02, 0.16, 0.14, 0.18, '#5a3426', 'head');
    h.pair(0.14, 1.33, -0.27, 0.2, 0.2, 0.12, escuro, 'head');
    h.pair(0.14, 1.33, -0.28, 0.14, 0.15, 0.12, vermelho, 'head');
    h.box(0, 1.17, -0.3, 0.26, 0.14, 0.18, creme, 'head');
    h.box(0, 1.1, -0.37, 0.1, 0.14, 0.12, branco, 'head');
  },
};

// #522 Blitzle — zebrito filhote cinza-ardósia/carvão (#505458/#404448) com listras
// BRANCAS grossas no dorso, flancos e pescoço, olho azul-celeste vivo (#58c8f0) com
// ARO AMARELO, orelhas pretas pequenas, crina elétrica BRANCA de 3 picos desiguais,
// pernas com canelas brancas e cascos pretos ('limb' LDM/RDM minY=0) e cauda curta branca.
const BLITZLE: SpeciesArt = {
  build(h) {
    const ardosia = '#505458';
    const ardosiaEsc = '#34383c';
    const carvao = '#3c4044';
    const branco = '#f4f6f8';
    const preto = '#181a1c';
    const amarelo = '#f0c840';
    const azul = '#58c8f0';

    h.pair(0.28, 0.2, -0.1, 0.18, 0.4, 0.22, ardosiaEsc, 'limb');
    h.pair(0.28, 0.2, 0.11, 0.18, 0.4, 0.22, ardosiaEsc, 'limb');
    h.pair(0.28, 0.14, -0.1, 0.2, 0.16, 0.24, branco, 'body');
    h.pair(0.28, 0.14, 0.11, 0.2, 0.16, 0.24, branco, 'body');

    h.box(0, 0.52, 0, 0.85, 0.42, 0.56, ardosia, 'body');
    h.box(0, 0.73, 0.05, 0.5, 0.12, 0.34, branco, 'body');
    h.pair(0.41, 0.54, -0.1, 0.11, 0.28, 0.16, branco, 'body');
    h.box(0, 0.8, -0.22, 0.34, 0.36, 0.32, ardosia, 'body');
    h.box(0, 0.82, -0.22, 0.38, 0.11, 0.36, branco, 'body');

    h.box(0, 0.58, 0.32, 0.18, 0.2, 0.22, branco, 'tail');

    h.box(0, 0.94, -0.32, 0.46, 0.32, 0.42, ardosia, 'head');
    h.box(0, 0.81, -0.52, 0.3, 0.14, 0.16, carvao, 'head');

    h.pair(0.17, 0.98, -0.49, 0.16, 0.2, 0.12, amarelo, 'head');
    h.pair(0.17, 0.98, -0.53, 0.1, 0.13, 0.1, azul, 'head');

    h.pair(0.19, 1.04, -0.18, 0.1, 0.12, 0.12, '#1c1e22', 'head');

    h.box(0, 1.06, -0.43, 0.18, 0.14, 0.24, '#f8fafc', 'head');
    h.box(0, 1.02, -0.25, 0.2, 0.16, 0.24, '#f8fafc', 'head');
    h.box(0, 1.0, -0.08, 0.2, 0.16, 0.22, '#f8fafc', 'body');
  },
};

// #523 Zebstrika — cavalo zebra adulto esguio preto/cinza (#303030/#404040) com
// listras BRANCAS largas no peito, dorso, pescoço, flancos e pernas, longa crina de
// espinhos BRANCOS desiguais da coroa à cernelha, orelhas pretas com INTERIOR
// AZUL-CELESTE (assinatura visual), olhos azuis vivos, focinho escuro, pernas
// compridas ('limb' LDM/RDM minY=0) e cauda fina com estrela de raios branco-amarela.
const ZEBSTRIKA: SpeciesArt = {
  build(h) {
    const corpoPreto = '#303030';
    const corpoCinza = '#404040';
    const preto = '#202020';
    const branco = '#f4f4f4';
    const azul = '#58c8f0';
    const amareloCl = '#f0d848';

    h.pair(0.46, 0.4, -0.15, 0.28, 0.8, 0.24, corpoPreto, 'limb');
    h.pair(0.46, 0.4, 0.15, 0.28, 0.8, 0.24, corpoPreto, 'limb');
    h.pair(0.46, 0.3, -0.15, 0.3, 0.14, 0.28, branco, 'body');
    h.pair(0.46, 0.3, 0.15, 0.3, 0.14, 0.28, branco, 'body');

    h.box(0, 0.98, 0, 1.3, 0.52, 1.12, corpoPreto, 'body');
    h.box(0, 1.12, -0.54, 1.0, 0.12, 0.14, branco, 'body');
    h.box(0, 1.23, 0.08, 0.34, 0.12, 0.8, branco, 'body');
    h.pair(0.63, 1.0, -0.2, 0.11, 0.32, 0.2, branco, 'body');

    h.box(0, 1.38, -0.36, 0.46, 0.56, 0.46, corpoCinza, 'body');
    h.box(0, 1.34, -0.36, 0.5, 0.12, 0.5, branco, 'body');
    h.box(0, 1.58, -0.35, 0.2, 0.26, 0.28, '#f8f8f8', 'body');
    h.box(0, 1.42, -0.16, 0.2, 0.24, 0.24, '#f8f8f8', 'body');
    h.box(0, 1.26, -0.02, 0.2, 0.2, 0.24, '#f8f8f8', 'body');

    h.box(0, 1.52, -0.46, 0.46, 0.28, 0.46, corpoPreto, 'head');
    h.box(0, 1.33, -0.7, 0.34, 0.24, 0.26, corpoCinza, 'head');
    h.pair(0.16, 1.54, -0.66, 0.12, 0.12, 0.12, azul, 'head');

    h.pair(0.22, 1.66, -0.38, 0.18, 0.16, 0.14, preto, 'head');
    h.pair(0.22, 1.66, -0.43, 0.1, 0.14, 0.12, azul, 'head');
    h.box(0, 1.66, -0.54, 0.18, 0.16, 0.24, '#f8f8f8', 'head');

    h.box(0, 1.12, 0.64, 0.12, 0.14, 0.3, corpoPreto, 'tail');
    h.box(0, 1.14, 0.82, 0.36, 0.12, 0.2, branco, 'tail');
    h.box(0, 1.14, 0.82, 0.14, 0.32, 0.18, amareloCl, 'tail');
  },
};

export const ART_B16: Readonly<Record<number, SpeciesArt>> = {
  494: VICTINI,
  495: SNIVY,
  496: SERVINE,
  497: SERPERIOR,
  498: TEPIG,
  499: PIGNITE,
  500: EMBOAR,
  501: OSHAWOTT,
  502: DEWOTT,
  503: SAMUROTT,
  524: ROGGENROLA,
  509: PURRLOIN,
  510: LIEPARD,
  517: MUNNA,
  518: MUSHARNA,
  504: PATRAT,
  505: WATCHOG,
  522: BLITZLE,
  523: ZEBSTRIKA,
};
