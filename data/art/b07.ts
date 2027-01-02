// Arte voxel autoral do lote B07 (#0186–#0218).
// Y para cima, frente em -Z. Fichas e referências em /tmp/opencode/refs.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #196 Espeon — orelhas abertas, gema frontal e cauda fina bifurcada.
const ESPEON: SpeciesArt = {
  build(h) {
    const pelo = '#c7a6c2';
    const sombra = '#ae8ca9';
    const couro = '#40596f';
    const iris = '#71689e';
    const gema = '#c54d62';

    h.box(0, 0.54, -0.07, 0.32, 0.32, 0.63, pelo, 'body');
    h.box(0, 0.53, 0.24, 0.36, 0.33, 0.31, sombra, 'body');
    h.pair(0.115, 0.26, -0.25, 0.11, 0.43, 0.14, pelo, 'limb');
    h.pair(0.135, 0.27, 0.23, 0.13, 0.45, 0.18, sombra, 'limb');
    h.pair(0.115, 0.05, -0.28, 0.12, 0.10, 0.19, pelo, 'limb');
    h.pair(0.135, 0.05, 0.18, 0.13, 0.10, 0.22, pelo, 'limb');

    h.box(0, 0.74, -0.29, 0.26, 0.27, 0.26, pelo, 'body');
    h.box(0, 0.91, -0.38, 0.41, 0.34, 0.33, pelo, 'head');
    h.box(0, 0.815, -0.535, 0.22, 0.13, 0.12, pelo, 'head');
    h.pair(0.145, 0.91, -0.55, 0.13, 0.095, 0.045, iris, 'head');
    h.box(0, 1.015, -0.55, 0.085, 0.078, 0.045, gema, 'head');

    // O centro azul fica na raiz larga; a ponta lilás avança para fora.
    h.pair(0.245, 1.10, -0.345, 0.24, 0.24, 0.15, pelo, 'head');
    h.pair(0.378, 1.235, -0.32, 0.19, 0.15, 0.11, pelo, 'head');
    h.pair(0.275, 1.105, -0.425, 0.18, 0.14, 0.055, couro, 'head');
    h.pair(0.245, 0.79, -0.36, 0.16, 0.10, 0.18, sombra, 'head');

    // O garfo se abre tanto em X como em Z para aparecer de frente e de lado.
    h.box(0, 0.58, 0.40, 0.12, 0.12, 0.20, sombra, 'tail');
    h.box(0, 0.71, 0.505, 0.105, 0.22, 0.14, pelo, 'tail');
    h.box(0, 0.89, 0.57, 0.10, 0.24, 0.11, pelo, 'tail');
    h.box(-0.065, 1.055, 0.595, 0.15, 0.18, 0.10, pelo, 'tail');
    h.box(-0.155, 1.15, 0.64, 0.13, 0.11, 0.12, pelo, 'tail');
    h.box(0.115, 0.97, 0.735, 0.18, 0.095, 0.30, pelo, 'tail');
  },
};

// #197 Umbreon — faixa amarela circunda orelhas e cauda; os aros ficam na pele.
const UMBREON: SpeciesArt = {
  build(h) {
    const pelo = '#34444e';
    const sombra = '#29353d';
    const ouro = '#ebca70';
    const iris = '#cf654a';

    h.box(0, 0.575, 0.04, 0.33, 0.31, 0.67, pelo, 'body');
    h.box(0, 0.66, -0.23, 0.31, 0.43, 0.30, pelo, 'body');
    h.pair(0.125, 0.26, -0.255, 0.11, 0.52, 0.16, pelo, 'limb');
    h.pair(0.135, 0.26, 0.24, 0.13, 0.52, 0.17, sombra, 'limb');

    // O miolo escuro fica sobre a placa dourada nas faces externas das pernas.
    h.pair(0.181, 0.37, -0.26, 0.035, 0.19, 0.13, ouro, 'limb');
    h.pair(0.20, 0.37, -0.26, 0.025, 0.105, 0.065, pelo, 'limb');
    h.pair(0.201, 0.38, 0.245, 0.035, 0.18, 0.14, ouro, 'limb');
    h.pair(0.22, 0.38, 0.245, 0.025, 0.10, 0.07, sombra, 'limb');

    h.box(0, 0.935, -0.29, 0.39, 0.29, 0.32, pelo, 'head');
    h.box(0, 0.845, -0.44, 0.235, 0.15, 0.16, pelo, 'head');
    h.pair(0.15, 0.93, -0.455, 0.14, 0.085, 0.05, iris, 'head');
    h.box(0, 1.013, -0.45, 0.12, 0.12, 0.045, ouro, 'head');
    h.box(0, 1.013, -0.475, 0.06, 0.06, 0.025, pelo, 'head');

    h.pair(0.175, 1.16, -0.245, 0.145, 0.23, 0.15, pelo, 'head');
    h.pair(0.22, 1.30, -0.21, 0.125, 0.075, 0.13, ouro, 'head');
    h.pair(0.26, 1.415, -0.19, 0.09, 0.17, 0.095, pelo, 'head');

    h.box(0, 0.64, 0.37, 0.27, 0.18, 0.23, sombra, 'tail');
    h.box(0, 0.76, 0.485, 0.26, 0.20, 0.21, pelo, 'tail');
    h.box(0, 0.875, 0.585, 0.225, 0.13, 0.13, ouro, 'tail');
    h.box(0, 0.99, 0.66, 0.15, 0.15, 0.17, pelo, 'tail');
  },
};

// #198 Murkrow — aba de chapéu pontudo, bico em gancho e cauda de vassoura.
const MURKROW: SpeciesArt = {
  build(h) {
    const plumagem = '#233d54';
    const aba = '#172d43';
    const asas = '#33536e';
    const amarelo = '#e9c879';
    const gancho = '#d8af64';
    const vermelho = '#bc5143';
    const esclera = '#f0e2c7';

    h.box(0, 0.43, 0.08, 0.47, 0.42, 0.47, plumagem, 'body');
    h.box(0, 0.57, 0.015, 0.385, 0.28, 0.39, plumagem, 'body');
    h.box(0, 0.743, -0.105, 0.18, 0.28, 0.24, aba, 'body');
    h.box(0, 0.743, -0.15, 0.295, 0.115, 0.19, plumagem, 'body');
    h.pair(0.213, 0.448, 0.075, 0.185, 0.31, 0.34, asas, 'wing');
    h.pair(0.225, 0.367, 0.217, 0.141, 0.173, 0.27, plumagem, 'wing');
    h.pair(0.13, 0.18, 0.013, 0.092, 0.25, 0.106, amarelo, 'limb');
    h.pair(0.144, 0.045, -0.042, 0.17, 0.09, 0.213, amarelo, 'limb');

    h.box(0, 0.955, -0.185, 0.435, 0.33, 0.34, plumagem, 'head');
    h.pair(0.135, 1.009, -0.362, 0.11, 0.116, 0.047, esclera, 'head');
    h.pair(0.13, 1.007, -0.386, 0.058, 0.083, 0.027, vermelho, 'head');
    h.box(0, 0.908, -0.389, 0.302, 0.127, 0.177, amarelo, 'head');
    h.box(0, 0.964, -0.367, 0.177, 0.12, 0.125, amarelo, 'head');
    h.box(0, 0.866, -0.474, 0.152, 0.106, 0.131, gancho, 'head');

    // Aba baixa sobre os olhos, com copa mais alta no centro e pontas laterais.
    h.box(0, 1.095, -0.20, 0.88, 0.086, 0.59, aba, 'head');
    h.box(0, 1.212, -0.139, 0.46, 0.24, 0.335, plumagem, 'head');
    h.box(0.032, 1.358, -0.109, 0.255, 0.182, 0.232, plumagem, 'head');
    h.box(0.08, 1.473, -0.072, 0.128, 0.13, 0.153, plumagem, 'head');
    h.pair(0.236, 1.308, -0.113, 0.116, 0.166, 0.198, plumagem, 'head');

    // Atadura vermelha e leque ascendente atrás do tronco.
    h.box(0, 0.424, 0.345, 0.163, 0.135, 0.17, vermelho, 'tail');
    h.box(0, 0.455, 0.467, 0.247, 0.214, 0.22, plumagem, 'tail');
    h.box(0.016, 0.531, 0.605, 0.453, 0.335, 0.27, asas, 'tail');
    h.box(0.05, 0.574, 0.747, 0.51, 0.373, 0.236, plumagem, 'tail');
  },
};

// #199 Slowking — concha-coroa com gema, gola alternada e focinho largo.
const SLOWKING: SpeciesArt = {
  build(h) {
    const pele = '#d88b89';
    const cauda = '#c97f81';
    const creme = '#eee0a1';
    const concha = '#d5dad6';
    const borda = '#b2bec1';
    const gema = '#d76e4d';
    const gola = '#c75d4b';
    const golaClara = '#f1e8e7';
    const olho = '#f4ece4';
    const pupila = '#422f39';

    h.box(0, 0.44, 0.11, 0.59, 0.60, 0.54, pele, 'body');
    h.box(0, 0.76, 0, 0.51, 0.52, 0.45, pele, 'body');
    h.box(0, 0.50, -0.213, 0.366, 0.43, 0.147, creme, 'body');
    h.pair(0.226, 0.28, 0.03, 0.24, 0.43, 0.28, pele, 'limb');
    h.pair(0.25, 0.09, -0.065, 0.22, 0.18, 0.31, pele, 'limb');
    h.pair(0.334, 0.724, -0.155, 0.202, 0.319, 0.31, pele, 'limb');

    // A gola se abre para os lados e mantém setores claros na frente.
    h.box(0, 0.92, -0.085, 0.766, 0.152, 0.51, gola, 'body');
    h.pair(0.194, 0.892, -0.237, 0.185, 0.143, 0.271, golaClara, 'body');
    h.box(0, 0.852, -0.321, 0.185, 0.115, 0.128, gola, 'body');

    h.box(0, 1.134, -0.11, 0.466, 0.398, 0.404, pele, 'head');
    h.box(0, 1.012, -0.332, 0.407, 0.168, 0.216, creme, 'head');
    h.box(0, 0.992, -0.438, 0.291, 0.029, 0.031, '#a78e64', 'head');
    h.pair(0.116, 1.158, -0.313, 0.105, 0.139, 0.055, olho, 'head');
    h.pair(0.115, 1.158, -0.344, 0.029, 0.051, 0.018, pupila, 'head');

    // A concha tem borda larga, cúpula clara e pontas laterais.
    h.box(0, 1.352, -0.035, 0.62, 0.21, 0.46, borda, 'head');
    h.box(0, 1.499, 0.027, 0.431, 0.247, 0.367, concha, 'head');
    h.box(0.042, 1.66, 0.075, 0.176, 0.177, 0.194, concha, 'head');
    h.pair(0.326, 1.368, 0.004, 0.257, 0.153, 0.266, concha, 'head');
    h.pair(0.445, 1.46, 0.064, 0.132, 0.186, 0.168, concha, 'head');
    h.box(0, 1.517, -0.165, 0.149, 0.135, 0.067, gema, 'head');

    h.box(0.047, 0.38, 0.379, 0.382, 0.323, 0.437, cauda, 'tail');
    h.box(0.134, 0.478, 0.615, 0.263, 0.213, 0.263, pele, 'tail');
  },
};

// #200 Misdreavus — mechas rosadas, colar de contas e manto espectral sem patas.
const MISDREAVUS: SpeciesArt = {
  build(h) {
    const manto = '#407185';
    const cabelo = '#2c506a';
    const sombra = '#36536c';
    const fundoColar = '#233c54';
    const pontas = '#b87889';
    const esclera = '#ebc66e';
    const iris = '#d06476';
    const pupila = '#302434';
    const contasExternas = '#b94759';
    const contasInternas = '#cb5466';
    const contaCentral = '#de6877';

    // O manto termina em uma bainha alargada com dobras baixas e assimétricas.
    h.box(0, 0.225, 0.064, 0.60, 0.34, 0.445, manto, 'body');
    h.box(-0.267, 0.151, 0.035, 0.389, 0.184, 0.31, manto, 'body');
    h.box(-0.052, 0.083, 0.045, 0.41, 0.166, 0.335, manto, 'body');
    h.box(0.24, 0.192, 0.131, 0.41, 0.209, 0.36, manto, 'body');
    h.box(0.005, 0.344, -0.133, 0.65, 0.205, 0.345, fundoColar, 'body');

    // A cabeça é larga nas têmporas e se recolhe em dois degraus sob as bochechas.
    h.box(0.006, 0.755, 0.015, 0.83, 0.409, 0.51, manto, 'head');
    h.box(0.02, 0.655, -0.151, 0.716, 0.346, 0.317, manto, 'head');
    h.box(0.018, 0.504, -0.169, 0.512, 0.208, 0.322, manto, 'head');
    for (const [x, y] of [[-0.19, 0.765], [0.20, 0.712]] as const) {
      h.box(x, y, -0.319, 0.206, 0.156, 0.065, esclera, 'head');
      h.box(x + 0.024, y + 0.007, -0.356, 0.107, 0.131, 0.045, iris, 'head');
      h.box(x + 0.037, y + 0.026, -0.381, 0.04, 0.078, 0.028, pupila, 'head');
    }

    // A franja atravessa a testa em dois degraus largos, mais baixa à direita.
    h.box(-0.10, 1.04, 0.015, 0.59, 0.22, 0.52, cabelo, 'head');
    h.box(-0.167, 0.932, -0.155, 0.59, 0.235, 0.355, cabelo, 'head');
    h.box(0.197, 0.871, -0.159, 0.499, 0.222, 0.367, cabelo, 'head');
    h.box(-0.027, 0.701, 0.237, 0.77, 0.49, 0.419, cabelo, 'head');
    // As pontas rosadas são o fim das ondas que abrem, descem e recuam.
    h.box(-0.39, 0.742, 0.118, 0.387, 0.282, 0.409, cabelo, 'head');
    h.box(-0.49, 0.606, 0.199, 0.301, 0.224, 0.42, sombra, 'head');
    h.box(-0.526, 0.493, 0.308, 0.259, 0.148, 0.29, pontas, 'head');
    h.box(0.413, 0.714, 0.111, 0.306, 0.321, 0.46, cabelo, 'head');
    h.box(0.464, 0.508, 0.26, 0.282, 0.242, 0.425, sombra, 'head');
    h.box(0.493, 0.40, 0.366, 0.239, 0.149, 0.275, pontas, 'head');

    // Cada conta encosta só no manto por trás; a sombra aparece entre elas.
    h.box(-0.29, 0.351, -0.32, 0.08, 0.08, 0.10, contasExternas, 'body');
    h.box(-0.16, 0.304, -0.332, 0.08, 0.095, 0.112, contasInternas, 'body');
    h.box(0.01, 0.237, -0.352, 0.15, 0.15, 0.142, contaCentral, 'body');
    h.box(0.18, 0.29, -0.332, 0.08, 0.094, 0.112, contasInternas, 'body');
    h.box(0.31, 0.348, -0.32, 0.07, 0.076, 0.101, contasExternas, 'body');
    h.box(-0.022, 0.261, -0.425, 0.036, 0.037, 0.028, '#f8d9d7', 'body');
  },
};

// #201 Unown A — glifo fino com pino superior, olho circular e vão na travessa.
const UNOWN: SpeciesArt = {
  build(h) {
    const contorno = '#343d43';
    const borda = '#424b50';
    const olho = '#eef1f2';
    const pupila = '#152126';

    // O disco se fecha em degraus sob o olho. A travessa une só os dois
    // traços oblíquos, preservando o vão e as pontas livres do glifo.
    h.box(0, 0.742, 0.022, 0.093, 0.174, 0.108, contorno, 'body');
    h.box(0, 0.648, 0.017, 0.269, 0.089, 0.141, borda, 'body');
    h.box(0, 0.592, 0.017, 0.405, 0.108, 0.172, contorno, 'body');
    h.box(0, 0.498, 0.014, 0.470, 0.145, 0.201, contorno, 'body');
    h.box(0, 0.408, 0.019, 0.397, 0.114, 0.174, contorno, 'body');
    h.box(0, 0.345, 0.024, 0.310, 0.090, 0.139, contorno, 'body');
    h.pair(0.105, 0.299, 0.023, 0.137, 0.106, 0.122, contorno, 'body');
    h.pair(0.135, 0.223, 0.025, 0.106, 0.120, 0.110, contorno, 'body');
    h.pair(0.169, 0.136, 0.027, 0.106, 0.115, 0.101, contorno, 'body');
    h.pair(0.200, 0.053, 0.029, 0.087, 0.106, 0.086, contorno, 'body');
    h.box(0, 0.150, 0.022, 0.346, 0.050, 0.108, borda, 'body');

    // As camadas recuam na borda; a frente branca não fica plana de lado.
    h.box(0, 0.502, -0.075, 0.311, 0.149, 0.115, olho, 'head');
    h.box(0, 0.502, -0.083, 0.276, 0.237, 0.110, olho, 'head');
    h.box(0, 0.502, -0.067, 0.193, 0.303, 0.111, '#e3e8ec', 'head');
    h.box(0, 0.503, -0.140, 0.082, 0.063, 0.044, pupila, 'head');
    h.box(0, 0.503, -0.146, 0.057, 0.085, 0.037, pupila, 'head');
    h.box(0.007, 0.486, -0.164, 0.037, 0.028, 0.025, '#406373', 'head');
    h.box(-0.016, 0.521, -0.164, 0.022, 0.025, 0.024, '#fafbfa', 'head');
  },
};

// #202 Wobbuffet — flancos azuis arredondados, olhos cerrados e cauda com dois ocelos.
const WOBBUFFET: SpeciesArt = {
  build(h) {
    const azul = '#59abc7';
    const ciano = '#72b9d1';
    const baseAzul = '#488aa5';
    const cauda = '#2c2b30';
    const olhos = '#203039';
    const boca = '#7b494f';

    // Os quatro lóbulos formam o apoio do corpo. As nadadeiras ficam ligadas
    // aos flancos e mantêm a pose erguida, acima da linha dos olhos.
    h.box(0, 0.271, 0.035, 0.327, 0.423, 0.341, baseAzul, 'body');
    h.box(0, 0.520, 0.045, 0.505, 0.432, 0.416, azul, 'body');
    h.pair(0.193, 0.083, -0.116, 0.241, 0.166, 0.245, azul, 'body');
    h.pair(0.168, 0.083, 0.146, 0.247, 0.166, 0.232, baseAzul, 'body');
    h.box(-0.273, 0.772, -0.009, 0.182, 0.392, 0.182, azul, 'body');
    h.box(-0.369, 1.034, 0.023, 0.139, 0.275, 0.176, azul, 'body');
    h.box(-0.274, 1.176, 0.005, 0.247, 0.107, 0.161, ciano, 'body');
    h.box(0.291, 0.739, -0.112, 0.189, 0.364, 0.190, azul, 'body');
    h.box(0.405, 0.991, -0.086, 0.153, 0.352, 0.179, azul, 'body');

    h.box(0, 0.776, 0.009, 0.590, 0.408, 0.464, azul, 'head');
    h.box(0, 0.972, 0.020, 0.514, 0.173, 0.414, azul, 'head');
    h.box(0, 1.060, 0.035, 0.361, 0.100, 0.318, ciano, 'head');
    h.pair(0.114, 0.931, -0.229, 0.059, 0.072, 0.040, olhos, 'head');
    h.pair(0.166, 0.955, -0.226, 0.106, 0.032, 0.038, olhos, 'head');
    h.pair(0.158, 0.907, -0.228, 0.086, 0.030, 0.039, olhos, 'head');
    h.box(0, 0.765, -0.229, 0.336, 0.227, 0.052, boca, 'head');
    h.box(0, 0.665, -0.252, 0.214, 0.079, 0.031, '#d78788', 'head');
    h.box(-0.045, 0.879, -0.249, 0.079, 0.041, 0.041, azul, 'head');

    // Os ocelos olham para trás; ambos viajam junto da ponta da cauda.
    h.box(0.079, 0.161, 0.225, 0.197, 0.126, 0.203, cauda, 'tail');
    h.box(0.203, 0.228, 0.365, 0.224, 0.148, 0.207, cauda, 'tail');
    h.box(0.336, 0.338, 0.458, 0.260, 0.239, 0.222, cauda, 'tail');
    h.box(0.300, 0.346, 0.566, 0.075, 0.081, 0.041, '#e4e6e5', 'tail');
    h.box(0.409, 0.366, 0.567, 0.075, 0.081, 0.041, '#e4e6e5', 'tail');
    h.box(0.306, 0.353, 0.589, 0.024, 0.028, 0.020, olhos, 'tail');
    h.box(0.414, 0.373, 0.589, 0.024, 0.028, 0.020, olhos, 'tail');
  },
};

// #208 Steelix — placas de aço, aletas transversais e maxilar inferior saliente.
const STEELIX: SpeciesArt = {
  build(h) {
    const aco = '#8591a8';
    const placa = '#a4b0c5';
    const junta = '#626b82';
    const aresta = '#aeb8c9';
    const boca = '#393c4d';

    // O corpo desce por placas largas com ombros planos e juntas estreitas.
    // As duas duplas de aletas pertencem às placas e não sustentam o corpo.
    h.box(-0.096, 1.460, -0.155, 0.395, 0.420, 0.418, junta, 'body');
    h.box(0.069, 1.210, 0.125, 0.405, 0.403, 0.453, aco, 'body');
    h.box(0.084, 1.318, 0.165, 0.309, 0.224, 0.384, placa, 'body');
    h.box(0.168, 0.928, 0.365, 0.355, 0.363, 0.413, junta, 'body');
    h.box(0.174, 0.977, 0.390, 0.363, 0.264, 0.373, placa, 'body');
    h.box(0.183, 0.655, 0.531, 0.328, 0.327, 0.368, aco, 'body');
    h.box(0.166, 0.433, 0.629, 0.249, 0.261, 0.317, junta, 'body');
    h.box(0.107, 0.237, 0.691, 0.213, 0.239, 0.287, aco, 'body');
    h.box(0.309, 1.275, 0.170, 0.286, 0.171, 0.175, aco, 'body');
    h.box(0.502, 1.390, 0.307, 0.237, 0.099, 0.171, aresta, 'body');
    h.box(-0.150, 1.108, 0.156, 0.226, 0.144, 0.167, aco, 'body');
    h.box(-0.314, 1.035, 0.050, 0.212, 0.090, 0.148, aresta, 'body');
    h.box(0.375, 0.739, 0.635, 0.273, 0.120, 0.173, aresta, 'body');
    h.box(-0.014, 0.594, 0.467, 0.186, 0.109, 0.137, placa, 'body');

    h.box(0.056, 0.095, 0.779, 0.192, 0.190, 0.238, junta, 'tail');
    h.box(-0.045, 0.051, 0.907, 0.136, 0.102, 0.193, aco, 'tail');
    h.box(-0.117, 0.044, 1.002, 0.086, 0.068, 0.140, junta, 'tail');

    // A mandíbula é mais larga que a testa. A fenda clara dos dentes e os
    // olhos vermelhos ficam recuados sob o plano inclinado da face.
    h.box(-0.128, 1.667, -0.348, 0.603, 0.424, 0.486, aco, 'head');
    h.box(-0.069, 1.870, -0.272, 0.337, 0.221, 0.299, placa, 'head');
    h.box(-0.122, 1.704, -0.539, 0.642, 0.226, 0.263, placa, 'head');
    h.box(-0.124, 1.609, -0.666, 0.484, 0.138, 0.170, aresta, 'head');
    h.box(-0.133, 1.388, -0.521, 0.778, 0.229, 0.549, aco, 'head');
    h.box(-0.122, 1.280, -0.547, 0.550, 0.111, 0.426, junta, 'head');
    h.box(-0.133, 1.489, -0.655, 0.656, 0.127, 0.201, boca, 'head');
    h.box(-0.125, 1.522, -0.747, 0.424, 0.062, 0.047, '#e8e9e9', 'head');
    h.box(-0.124, 1.528, -0.772, 0.024, 0.055, 0.022, junta, 'head');
    for (const lado of [-1, 1]) {
      h.box(-0.126 + lado * 0.242, 1.699, -0.665, 0.157, 0.067, 0.065, boca, 'head');
      h.box(-0.126 + lado * 0.217, 1.699, -0.704, 0.050, 0.052, 0.027, '#bc4e4c', 'head');
    }
  },
};

// #212 Scizor — pinças com falsos olhos, elmo de três pontas e asas claras.
const SCIZOR: SpeciesArt = {
  build(h) {
    const armadura = '#be494a';
    const pinca = '#ce5956';
    const placa = '#363335';
    const asa = '#b5bfd2';
    const ouro = '#e9c866';
    const garra = '#e8e3d8';

    h.box(0, 0.99, -0.04, 0.33, 0.43, 0.34, armadura, 'body');
    h.box(0, 0.65, 0.13, 0.38, 0.45, 0.48, armadura, 'body');
    h.box(0, 1.04, -0.213, 0.14, 0.24, 0.045, placa, 'body');
    h.box(0, 0.68, -0.12, 0.22, 0.19, 0.06, placa, 'body');

    h.box(0, 1.335, -0.12, 0.34, 0.29, 0.28, armadura, 'head');
    h.box(0, 1.55, -0.115, 0.10, 0.23, 0.17, armadura, 'head');
    h.pair(0.16, 1.495, -0.105, 0.115, 0.19, 0.15, armadura, 'head');
    h.pair(0.115, 1.30, -0.27, 0.09, 0.075, 0.05, ouro, 'head');

    h.box(-0.28, 1.02, -0.07, 0.28, 0.15, 0.17, armadura, 'limb');
    h.box(0.29, 1.13, -0.15, 0.29, 0.19, 0.20, armadura, 'limb');

    // Pinça esquerda baixa e direita elevada; a abertura é um vão real.
    h.box(-0.47, 1.005, -0.115, 0.22, 0.30, 0.23, pinca, 'limb');
    h.box(-0.62, 1.14, -0.13, 0.25, 0.14, 0.23, pinca, 'limb');
    h.box(-0.60, 0.88, -0.13, 0.23, 0.13, 0.205, armadura, 'limb');
    h.box(-0.49, 1.02, -0.233, 0.10, 0.12, 0.035, placa, 'limb');
    h.box(-0.49, 1.02, -0.255, 0.05, 0.065, 0.025, ouro, 'limb');
    h.box(0.48, 1.195, -0.22, 0.22, 0.32, 0.23, pinca, 'limb');
    h.box(0.64, 1.34, -0.30, 0.28, 0.15, 0.30, pinca, 'limb');
    h.box(0.62, 1.05, -0.32, 0.24, 0.14, 0.26, armadura, 'limb');
    h.box(0.51, 1.21, -0.34, 0.105, 0.13, 0.035, placa, 'limb');
    h.box(0.51, 1.21, -0.363, 0.055, 0.07, 0.025, ouro, 'limb');

    h.pair(0.215, 0.34, 0.025, 0.18, 0.58, 0.26, armadura, 'limb');
    h.pair(0.26, 0.065, -0.095, 0.105, 0.13, 0.21, garra, 'limb');

    // Os dois lóbulos formam uma reentrância no perfil das asas.
    h.pair(0.27, 1.35, 0.23, 0.20, 0.51, 0.13, asa, 'wing');
    h.pair(0.225, 1.035, 0.175, 0.27, 0.25, 0.15, asa, 'wing');
  },
};

// #214 Heracross — besouro de élitros fechados, chifre fendido e mãos com garras.
const HERACROSS: SpeciesArt = {
  build(h) {
    const casco = '#3e6480';
    const ventre = '#7798ae';
    const elitros = '#31536f';
    const chifre = '#507b97';
    const ouro = '#efcd87';
    const pupila = '#1e1e25';
    const garra = '#dde2ea';

    h.box(0, 0.54, 0.065, 0.51, 0.62, 0.39, casco, 'body');
    h.box(0, 0.55, -0.145, 0.36, 0.42, 0.10, ventre, 'body');
    h.pair(0.128, 0.59, 0.235, 0.245, 0.58, 0.23, elitros, 'body');
    h.box(0, 0.965, -0.03, 0.51, 0.42, 0.38, casco, 'head');
    h.pair(0.17, 0.98, -0.225, 0.135, 0.15, 0.06, ouro, 'head');
    h.pair(0.17, 0.98, -0.26, 0.075, 0.105, 0.035, pupila, 'head');

    // Duas antenas menores ladeiam o chifre frontal do macho.
    h.pair(0.22, 1.195, -0.155, 0.055, 0.19, 0.065, chifre, 'head');
    h.pair(0.245, 1.30, -0.155, 0.105, 0.095, 0.09, chifre, 'head');
    h.box(0, 1.23, -0.22, 0.15, 0.59, 0.16, chifre, 'head');
    h.pair(0.08, 1.515, -0.25, 0.14, 0.16, 0.15, chifre, 'head');
    h.pair(0.145, 1.65, -0.32, 0.075, 0.19, 0.15, chifre, 'head');

    h.pair(0.30, 0.76, 0, 0.175, 0.23, 0.25, casco, 'limb');
    h.pair(0.445, 0.55, -0.055, 0.27, 0.32, 0.23, chifre, 'limb');
    h.pair(0.49, 0.38, -0.14, 0.15, 0.13, 0.16, garra, 'limb');
    h.pair(0.265, 0.365, 0.08, 0.25, 0.31, 0.31, chifre, 'limb');
    h.pair(0.295, 0.125, 0.015, 0.19, 0.23, 0.25, casco, 'limb');
    h.pair(0.31, 0.055, -0.13, 0.125, 0.11, 0.19, garra, 'limb');
  },
};

// #215 Sneasel de Johto — orelha assimétrica, duas gemas e leque caudal.
const SNEASEL: SpeciesArt = {
  build(h) {
    const pelo = '#28516a';
    const cabeca = '#356579';
    const pluma = '#d96777';
    const raiz = '#a44960';
    const gema = '#f4ca64';
    const marfim = '#e6e9f1';
    const iris = '#b94454';

    h.box(0, 0.47, 0.045, 0.40, 0.30, 0.32, pelo, 'body');
    h.box(0, 0.745, -0.035, 0.31, 0.49, 0.31, pelo, 'body');
    h.box(0, 0.81, -0.20, 0.095, 0.17, 0.048, gema, 'body');

    h.box(0, 1.14, -0.078, 0.57, 0.37, 0.40, cabeca, 'head');
    h.box(0, 1.02, -0.15, 0.41, 0.22, 0.33, cabeca, 'head');
    h.pair(0.167, 1.115, -0.288, 0.156, 0.082, 0.054, marfim, 'head');
    h.pair(0.135, 1.111, -0.316, 0.046, 0.072, 0.029, iris, 'head');
    h.box(0, 1.236, -0.281, 0.092, 0.146, 0.051, gema, 'head');

    h.box(-0.177, 1.375, -0.012, 0.137, 0.20, 0.15, pelo, 'head');
    h.box(0.181, 1.381, 0.005, 0.17, 0.205, 0.149, raiz, 'head');
    h.box(0.245, 1.524, 0.025, 0.18, 0.25, 0.124, pluma, 'head');
    h.box(0.317, 1.681, 0.06, 0.117, 0.16, 0.096, pluma, 'head');

    // Os dois dentes de cada garra acompanham o braço no mesmo pivô.
    h.pair(0.28, 0.824, -0.056, 0.305, 0.207, 0.143, pelo, 'limb');
    h.pair(0.407, 0.728, -0.13, 0.125, 0.156, 0.15, marfim, 'limb');
    h.pair(0.463, 0.754, -0.051, 0.09, 0.136, 0.138, marfim, 'limb');
    h.pair(0.159, 0.263, 0.018, 0.161, 0.493, 0.237, pelo, 'limb');
    h.pair(0.122, 0.063, -0.093, 0.081, 0.126, 0.21, marfim, 'limb');
    h.pair(0.212, 0.066, -0.083, 0.086, 0.132, 0.19, marfim, 'limb');

    h.box(0, 0.51, 0.22, 0.24, 0.21, 0.23, raiz, 'tail');
    h.box(-0.20, 0.61, 0.336, 0.287, 0.10, 0.21, pluma, 'tail');
    h.box(0.009, 0.485, 0.431, 0.131, 0.12, 0.342, pluma, 'tail');
    h.box(0.19, 0.338, 0.362, 0.252, 0.165, 0.228, pluma, 'tail');
  },
};

// #187 Hoppip — bolinha vegetal rosada oficial com olhos amarelos, orelhas pontudas e duas frondes verdes em V.
// Segue a arte oficial e o ícone da folha de referência (corpo rosa #f093b1, olhos #f7d93b, folhas #86bd49).
// Coordenadas direto no porte meta (width=0.78, height=0.92): minY=0, maxY=0.92, minX=-0.39, maxX=0.39 exatos.
const HOPPIP: SpeciesArt = {
  build(h) {
    const pelo = '#f093b1';
    const peloClaro = '#f7b5c8';
    const peloSombra = '#d67a99';
    const folha = '#86bd49';
    const folhaClara = '#a3d66c';
    const olho = '#f7d93b';
    const pupila = '#6b5520';
    const boca = '#5a2436';

    // Corpo-bolinha redondo baixo e bracinhos curtos laterais em 'body'.
    h.box(0, 0.32, 0, 0.54, 0.4, 0.46, pelo, 'body');
    h.box(0, 0.18, 0.01, 0.4, 0.18, 0.37, peloSombra, 'body');
    h.pair(0.26, 0.25, -0.04, 0.11, 0.16, 0.14, pelo, 'body');

    // Dôme da cabeça e orelhas triangulares pontudas (com interior escuro) nos cantos.
    h.box(0, 0.42, -0.01, 0.55, 0.24, 0.41, peloClaro, 'head');
    h.pair(0.21, 0.5, -0.01, 0.18, 0.14, 0.18, pelo, 'head');
    h.pair(0.24, 0.58, -0.01, 0.09, 0.09, 0.15, peloClaro, 'head');
    h.pair(0.22, 0.53, -0.09, 0.07, 0.09, 0.05, '#3b3036', 'head');

    // Dois grandes olhos amarelos redondos e SORRISO FINO CURVO em arco pequeno
    // (três segmentos finos de 0,03 de espessura — nunca quadrado preto gigante!).
    h.pair(0.12, 0.38, -0.225, 0.1, 0.1, 0.07, olho, 'head');
    h.pair(0.12, 0.39, -0.262, 0.034, 0.036, 0.02, pupila, 'head');
    h.box(0, 0.255, -0.23, 0.12, 0.028, 0.05, boca, 'head');         // meio do sorriso baixo
    h.pair(0.07, 0.275, -0.23, 0.035, 0.035, 0.05, boca, 'head');    // cantos do sorriso mais altos (curva U!)

    // Caule central e duas grandes frondes verdes em V aberto; lâminas terminais tocam ±0.39 e maxY=0.92 exatos.
    h.box(0, 0.6, 0.01, 0.1, 0.18, 0.11, folha, 'head');
    h.pair(0.09, 0.66, 0.01, 0.17, 0.15, 0.12, folha, 'head');
    h.pair(0.2, 0.76, 0.01, 0.19, 0.14, 0.13, folha, 'head');
    h.pair(0.28, 0.87, 0.01, 0.22, 0.1, 0.15, folhaClara, 'head');

    // Duas perninhas curtas com pés no chão (2 clusters LDM/RDM; minY=0 exato nos pés).
    h.pair(0.11, 0.13, -0.01, 0.11, 0.24, 0.14, peloSombra, 'limb');
    h.pair(0.12, 0.06, -0.045, 0.12, 0.12, 0.17, pelo, 'limb');
  },
};

// #188 Skiploom — planta verde redonda com grandes folhas laterais abertas e corola amarelo-creme com miolo claro no topo.
// Segue a arte oficial e o ícone (corpo verde #88c34b, olhos vermelho-coral #dc5248, pétalas #f9e27c, miolo #fff8dc).
// Coordenadas no porte meta (width=0.92, height=1.10): minY=0, maxY=1.10, minX=-0.46, maxX=0.46 exatos.
const SKIPLOOM: SpeciesArt = {
  build(h) {
    const pele = '#88c34b';
    const peleClara = '#9cd05f';
    const folha = '#7ab53e';
    const folhaClara = '#94cc52';
    const folhaEscura = '#5f9331';
    const petala = '#f9e27c';
    const petalaClara = '#fcee9e';
    const petalaSombra = '#e6cd60';
    const miolo = '#fff8dc';
    const olho = '#dc5248';
    const boca = '#3f5c24';

    // Corpo verde redondo mais alto que Hoppip e bracinhos laterais finos em 'body'.
    h.box(0, 0.32, 0, 0.54, 0.34, 0.42, pele, 'body');
    h.box(0, 0.5, -0.01, 0.58, 0.28, 0.46, peleClara, 'body');
    h.pair(0.3, 0.39, -0.05, 0.1, 0.16, 0.12, pele, 'body');

    // Cabeça arredondada verde com olhos vermelho-coral grandes e sorriso alegre.
    h.box(0, 0.68, -0.01, 0.6, 0.26, 0.47, pele, 'head');
    h.pair(0.16, 0.69, -0.235, 0.08, 0.11, 0.06, olho, 'head');
    h.box(0, 0.61, -0.232, 0.11, 0.04, 0.05, boca, 'head');
    h.pair(0.08, 0.63, -0.234, 0.05, 0.04, 0.05, boca, 'head');

    // Duas GRANDES folhas laterais abertas sob a flor; ponta externa em x=±0.32, w=0.28 → ±0.46 exato.
    h.pair(0.24, 0.76, 0.02, 0.28, 0.16, 0.39, folha, 'head');
    h.pair(0.32, 0.7, 0.02, 0.28, 0.18, 0.37, folhaClara, 'head');
    h.pair(0.32, 0.62, 0.02, 0.24, 0.1, 0.31, folhaEscura, 'head');

    // Grande flor amarelo-creme no topo: anel de pétalas amarelas em taça e miolo creme visível de frente.
    h.box(0, 0.85, 0.01, 0.44, 0.14, 0.4, petalaSombra, 'head');
    h.box(0, 0.87, -0.19, 0.26, 0.14, 0.16, petala, 'head');
    h.pair(0.2, 0.91, -0.06, 0.19, 0.2, 0.24, petala, 'head');
    h.pair(0.12, 1.01, 0.0, 0.17, 0.16, 0.2, petalaClara, 'head');
    h.box(0, 1.02, 0.06, 0.18, 0.16, 0.16, petalaClara, 'head'); // maxY = 1.02 + 0.08 = 1.10 exato
    h.box(0, 0.94, -0.145, 0.2, 0.18, 0.18, miolo, 'head'); // miolo creme frontal

    // Duas perninhas finas com pés em 'limb' (centros y < 0.418 = 0.38*H; minY=0 exato nos pés).
    h.pair(0.12, 0.16, 0.0, 0.09, 0.3, 0.11, folhaEscura, 'limb');
    h.pair(0.12, 0.06, -0.04, 0.12, 0.12, 0.17, pele, 'limb');
  },
};

// #189 Jumpluff — corpo esférico índigo-azulado com três grandes pompons brancos de algodão (1 na cabeça, 2 nas mãos).
// Segue a arte oficial (corpo índigo-azul #7b8cc9, pompons creme-branco #fcf7e6, olhinhos vermelhos pequenos).
// Coordenadas no porte meta (width=1.15, height=1.38): minY=0, maxY=1.38, minX=-0.575, maxX=0.575 exatos.
const JUMPLUFF: SpeciesArt = {
  build(h) {
    const corpo = '#7b8cc9';
    const corpoClaro = '#8c9cd6';
    const corpoSombra = '#6172ad';
    const algodao = '#fcf7e6';
    const algodaoClaro = '#fffdf4';
    const algodaoSombra = '#e8dfc8';
    const folha = '#7fae3e';
    const olho = '#c94c62';
    const brilho = '#fff5f5';
    const boca = '#3b2c40';

    // Corpo-bolinha índigo arredondado em dois volumes principais.
    h.box(0, 0.38, 0, 0.52, 0.48, 0.45, corpo, 'body');
    h.box(0, 0.22, 0.01, 0.38, 0.22, 0.37, corpoSombra, 'body');

    // Dôme superior da cabeça/corpo em 'head' (minY de head=0.4 → pivô no centro do corpo esférico).
    h.box(0, 0.58, -0.01, 0.5, 0.36, 0.46, corpoClaro, 'head');
    // Olhinhos vermelhos pequenos brilhantes e boquinha aberta simples (arte oficial).
    h.pair(0.1, 0.57, -0.23, 0.06, 0.075, 0.06, olho, 'head');
    h.pair(0.1, 0.59, -0.265, 0.022, 0.025, 0.02, brilho, 'head');
    h.box(0, 0.485, -0.235, 0.065, 0.085, 0.06, boca, 'head');

    // Caule curto verde e par de folhinhas verdes na base do pompon superior.
    h.box(0, 0.79, 0.01, 0.11, 0.14, 0.11, folha, 'head');
    h.pair(0.08, 0.81, -0.01, 0.12, 0.07, 0.11, folha, 'head');

    // POMPON 1: grande bola branca de algodão no topo da cabeça (em 'head'; maxY=1.26+0.12=1.38 exato).
    h.box(0, 1.06, 0, 0.42, 0.36, 0.42, algodao, 'head');
    h.box(0, 1.26, 0, 0.28, 0.24, 0.28, algodaoClaro, 'head');
    h.box(0, 1.06, -0.17, 0.3, 0.26, 0.14, algodaoClaro, 'head');
    h.box(0, 0.89, 0.01, 0.26, 0.14, 0.26, algodaoSombra, 'head');

    // Braços azuis estendidos (em 'body', firmes) e os dois POMPONS BRANCOS grandes nas mãos (maxX=±0.575 exato).
    h.pair(0.29, 0.33, -0.01, 0.2, 0.12, 0.14, corpo, 'body');
    h.pair(0.4, 0.35, -0.01, 0.35, 0.3, 0.3, algodao, 'body');
    h.pair(0.4, 0.36, -0.005, 0.26, 0.34, 0.33, algodao, 'body');
    h.pair(0.4, 0.42, -0.09, 0.24, 0.2, 0.2, algodaoClaro, 'body');
    h.pair(0.4, 0.2, -0.01, 0.24, 0.1, 0.24, algodaoSombra, 'body');

    // Dois pés curtos azuis no chão (2 clusters LDM/RDM, minY=0 exato nos pés).
    h.pair(0.12, 0.08, -0.01, 0.12, 0.14, 0.17, corpoSombra, 'limb');
    h.pair(0.12, 0.06, -0.03, 0.11, 0.12, 0.2, corpo, 'limb');
  },
};

// #191 Sunkern — semente de girassol redonda marrom-quase-preta com faixa amarelo-alaranjada,
// dois grandes olhos brancos de pupilas pretas, boquinha clara e duas folhinhas verdes em V no topo.
// Porte meta: width=0.5, height=0.62 (minX=-0.25, maxX=0.25, minY=0, maxY=0.62 exatos).
const SUNKERN: SpeciesArt = {
  build(h) {
    const escuro = '#2c2624';
    const marrom = '#3d332e';
    const brilho = '#5e4e42';
    const faixa = '#e8a828';
    const faixaClara = '#f5c238';
    const folha = '#62b23a';
    const folhaClara = '#86d455';
    const caule = '#4c9630';
    const branco = '#f6f2e8';
    const pupila = '#141114';
    const boca = '#f4b8a8';
    const pezinho = '#e09c28';

    // Corpo-semente oval arredondado preto-marrom em degraus suaves, sem pescoço.
    h.box(0, 0.10, 0, 0.34, 0.12, 0.32, escuro, 'body');
    h.box(0, 0.22, 0, 0.44, 0.18, 0.38, marrom, 'body');
    h.box(0, 0.09, -0.03, 0.38, 0.08, 0.34, faixa, 'body'); // faixa/base amarelo-alaranjada
    h.pair(0.20, 0.17, -0.03, 0.08, 0.18, 0.24, faixa, 'body'); // listras laterais da semente

    // Cúpula superior arredondada da semente com FRANJA DE PONTAS AMARELAS douradas
    // na testa (coroa de triângulos amarelos da arte oficial — sinal nº1 do Sunkern!).
    h.box(0, 0.33, 0, 0.40, 0.20, 0.40, escuro, 'head');
    h.box(0, 0.44, -0.03, 0.32, 0.14, 0.36, faixa, 'head'); // anel/coroa amarela na coroa da semente
    h.box(0, 0.46, -0.02, 0.26, 0.10, 0.26, marrom, 'head');
    h.pair(0.19, 0.42, -0.05, 0.10, 0.14, 0.20, faixaClara, 'head'); // pontas amarelas laterais (x até 0.24)
    // Pontas amarelas como DENTES DE COROA pontiagudos (pontas separadas por sulcos!):
    // Base da coroa amarela zFront = -0,20 (alinha com a frente do anel amarelo z=-0.02 d=0.32 → -0.18),
    // mas os PICOS pontiagudos ficam ACIMA dos olhos (y 0,38..0,50) sem tapar o miolo escuro dos olhos!

    // Olhos GRANDES PRETOS de brilho branco (oficial: olhões escuros sobre a semente marrom!).
    h.pair(0.13, 0.31, -0.19, 0.09, 0.11, 0.08, pupila, 'head');
    h.pair(0.12, 0.34, -0.21, 0.03, 0.03, 0.06, branco, 'head');  // brilho minúsculo (frente -0,24 < olho -0,23)
    h.box(0, 0.22, -0.19, 0.12, 0.07, 0.06, boca, 'head');

    // Broto com duas grandes folhinhas verdes em V no topo (minX/maxX=±0.25, maxY=0.62).
    h.box(0, 0.52, 0, 0.12, 0.10, 0.14, caule, 'head');
    h.pair(0.09, 0.53, 0, 0.17, 0.09, 0.12, folha, 'head');
    h.pair(0.18, 0.575, -0.01, 0.14, 0.09, 0.12, folhaClara, 'head'); // maxY = 0.62 EXATO, x até 0.25

    // Dois pezinhos minúsculos na base (2 clusters D: LDM/RDM, minY=0 exato).
    h.pair(0.10, 0.05, -0.03, 0.12, 0.10, 0.18, pezinho, 'limb');
  },
};

// #192 Sunflora — planta girassol bípede esbelta de tronco fino verde, coroa de pétalas amarelas
// ao redor do disco facial amarelo-ouro, duas folhas longas nos ombros, braços finos e pernas finas.
// Porte meta: width=1.05, height=1.4 (minX=-0.525, maxX=0.525, minY=0, maxY=1.4 exatos).
const SUNFLORA: SpeciesArt = {
  build(h) {
    const caule = '#6cb83e';
    const folha = '#62b23a';
    const folhaClara = '#8ad456';
    const folhaEscura = '#4f9a2f';
    const petala = '#f6be24';
    const petalaClara = '#fbd444';
    const petalaSombra = '#e59b18';
    const disco = '#f5cb2e';
    const discoClaro = '#f8dc58';
    const iris = '#8cc63a';
    const pupila = '#261e14';
    const boca = '#d45244';

    // Pernas finas verdes com pés folhados ('limb' em exatamente 2 clusters D: LDM/RDM, minY=0).
    h.pair(0.17, 0.31, 0.02, 0.11, 0.60, 0.11, caule, 'limb');
    h.pair(0.18, 0.05, -0.07, 0.16, 0.10, 0.28, folhaEscura, 'limb');

    // Tronco fino verde + duas folhas compridas caídas dos ombros logo sob a flor ('body').
    h.box(0, 0.73, 0.02, 0.34, 0.42, 0.24, caule, 'body');
    h.pair(0.25, 0.93, 0.11, 0.40, 0.12, 0.10, folha, 'body');
    h.pair(0.45, 0.86, 0.11, 0.15, 0.12, 0.09, folhaClara, 'body'); // maxX/minX = ±0.525 exatos

    // Braços finos esticados mais abaixo terminando em pequenas folhas/mãos ('body').
    h.pair(0.23, 0.71, -0.02, 0.30, 0.07, 0.07, caule, 'body');
    h.pair(0.38, 0.68, -0.04, 0.12, 0.12, 0.08, folhaClara, 'body');

    // Pescoço fino ligado ao grande disco floral (minY de head=0.86; pivô equilibrado em X=0).
    h.box(0, 0.96, 0.01, 0.13, 0.20, 0.14, caule, 'head');
    h.box(0, 1.16, -0.02, 0.40, 0.36, 0.16, disco, 'head');
    h.box(0, 1.16, -0.11, 0.32, 0.28, 0.14, discoClaro, 'head');

    // Coroa de pétalas amarelas/laranja brilhantes ao redor da face (8 direções da flor vista de frente).
    h.box(0, 1.34, 0.01, 0.16, 0.12, 0.14, petalaClara, 'head'); // maxY = 1.40 exato
    h.box(0, 0.97, 0.04, 0.16, 0.14, 0.14, petalaSombra, 'head');
    h.pair(0.23, 1.16, 0.0, 0.18, 0.14, 0.14, petala, 'head');
    h.pair(0.18, 1.30, 0.02, 0.15, 0.14, 0.12, petalaClara, 'head');
    h.pair(0.19, 1.01, 0.02, 0.15, 0.14, 0.14, petala, 'head');

    // Olhos grandes verdes/amarelos rentes à face com pupilas escuras e sorriso aberto.
    h.pair(0.08, 1.18, -0.16, 0.10, 0.12, 0.10, iris, 'head');
    h.pair(0.08, 1.18, -0.19, 0.06, 0.08, 0.08, pupila, 'head');
    h.box(0, 1.05, -0.16, 0.13, 0.08, 0.08, boca, 'head');
  },
};

// #216 Teddiursa — ursinho bípede pequeno castanho-avermelhado, rechonchudo, com focinho e patas
// creme, orelhas redondas e marca amarelo-clara em crescente na testa (sem anel na barriga!).
// Porte meta: width=1.01, height=1.23 (minX=-0.505, maxX=0.505, minY=0, maxY=1.23 exatos).
const TEDDIURSA: SpeciesArt = {
  build(h) {
    const pelo = '#b57440';
    const peloEsc = '#a36335';
    const peloClaro = '#c4844c';
    const creme = '#efd9b4';
    const orelhaInt = '#4a2e1c';
    const marca = '#f9dc5c';
    const olho = '#1e1512';
    const nariz = '#241814';
    const boca = '#5a3324';

    // Patas curtas castanhas com patas largas creme ('limb' em LDM/RDM, minY=0 exato).
    h.pair(0.20, 0.20, 0, 0.20, 0.36, 0.24, peloEsc, 'limb');
    h.pair(0.21, 0.07, -0.05, 0.24, 0.14, 0.30, creme, 'limb');

    // Tronco rechonchudo castanho (barriga lisa sem anel amarelo) e braços curtos abertos com patas creme.
    h.box(0, 0.46, 0.02, 0.58, 0.46, 0.46, pelo, 'body');
    h.box(0, 0.30, 0.03, 0.50, 0.22, 0.42, peloEsc, 'body');
    h.box(0, 0.68, -0.02, 0.46, 0.22, 0.40, pelo, 'body');
    h.pair(0.35, 0.57, -0.03, 0.26, 0.20, 0.24, pelo, 'body');
    h.pair(0.45, 0.54, -0.05, 0.11, 0.16, 0.22, creme, 'body'); // maxX/minX = ±0.505 exatos

    // Cabeça grande e redonda (pivô centrado em X=0).
    h.box(0, 0.92, -0.01, 0.64, 0.44, 0.50, pelo, 'head');
    h.box(0, 1.13, 0, 0.50, 0.12, 0.44, peloClaro, 'head');
    h.pair(0.38, 1.13, -0.01, 0.25, 0.20, 0.20, peloEsc, 'head'); // maxY = 1.23 exato
    h.pair(0.38, 1.13, -0.09, 0.12, 0.12, 0.08, orelhaInt, 'head');
    h.pair(0.27, 0.85, -0.05, 0.14, 0.22, 0.38, pelo, 'head');

    // Cara/focinho creme-bege em camadas suaves: bochechas creme, focinho, nariz e boquinha.
    h.pair(0.14, 1.01, -0.23, 0.10, 0.11, 0.10, olho, 'head');
    h.box(0, 0.86, -0.24, 0.50, 0.16, 0.10, creme, 'head');
    h.box(0, 0.85, -0.27, 0.32, 0.16, 0.12, creme, 'head');
    h.box(0, 0.89, -0.30, 0.11, 0.06, 0.10, nariz, 'head');
    h.box(0, 0.82, -0.29, 0.12, 0.06, 0.10, boca, 'head');

    // Marca amarelo-clara na testa (disco redondo de mel entre os olhos, sem coplanaridade).
    h.box(0, 1.11, -0.24, 0.16, 0.12, 0.10, marca, 'head');
    h.box(0, 1.11, -0.23, 0.10, 0.18, 0.10, marca, 'head');
  },
};

// #217 Ursaring — urso grande e imponente marrom-escuro de floresta, ombros largos, anel amarelo-dourado
// enorme no centro da barriga/peito ('body'), focinho bege com presas, olhos bravos e patas com garras.
// Porte meta: width=1.42, height=1.88 (minX=-0.71, maxX=0.71, minY=0, maxY=1.88 exatos).
const URSARING: SpeciesArt = {
  build(h) {
    const pelo = '#7c4e2d';
    const peloEsc = '#684026';
    const anel = '#e8c44a';
    const anelClaro = '#f0d268';
    const focinho = '#dfc38e';
    const nariz = '#1c1410';
    const olho = '#1a120e';
    const sobrancelha = '#3d2415';
    const dente = '#f4efe0';
    const garra = '#d4c7ae';
    const bocaEscura = '#2e1a12';

    // Pernas fortes com garras claras nos dedos ('limb' em exatamente LDM/RDM, minY=0).
    h.pair(0.27, 0.31, 0.0, 0.28, 0.62, 0.36, peloEsc, 'limb');
    h.pair(0.27, 0.05, -0.19, 0.22, 0.08, 0.14, garra, 'limb');

    // Tronco largo marrom-escuro de ombros musculosos (peito 1.04 de largura dá a gola de ombros).
    h.box(0, 0.86, 0.02, 0.86, 0.62, 0.62, pelo, 'body');
    h.box(0, 1.24, 0.02, 1.04, 0.46, 0.60, pelo, 'body');

    // GRANDE ANEL AMARELO-DOURADO VAZADO NO CENTRO DA BARRIGA/PEITO (em 'body'):
    // 4 barras formam o aro e o miolo mostra a própria pelagem marrom do tronco ao fundo.
    h.box(0, 1.31, -0.29, 0.58, 0.14, 0.18, anel, 'body');
    h.box(0, 0.81, -0.29, 0.58, 0.14, 0.18, anel, 'body');
    h.pair(0.22, 1.06, -0.28, 0.12, 0.38, 0.18, anelClaro, 'body');

    // Braços fortes caídos para fora com garras claras (em 'body', nunca em 'limb') e juba dos ombros.
    h.pair(0.53, 1.12, -0.01, 0.26, 0.56, 0.34, peloEsc, 'body');
    h.pair(0.62, 0.78, -0.06, 0.18, 0.44, 0.30, pelo, 'body'); // maxX/minX = ±0.71 exatos
    h.pair(0.62, 0.57, -0.21, 0.13, 0.11, 0.12, garra, 'body');
    h.pair(0.42, 1.40, 0.0, 0.22, 0.18, 0.48, peloEsc, 'body'); // pelugem áspera dos ombros

    // Cabeça relativamente menor que os ombros largos; orelhas arredondadas atingem maxY=1.88 exato.
    h.box(0, 1.61, -0.04, 0.52, 0.38, 0.44, pelo, 'head');
    h.pair(0.23, 1.78, -0.02, 0.18, 0.20, 0.18, peloEsc, 'head');

    // Focinho bege em camadas suaves com nariz preto, olhos bravos e presas pequenas para baixo.
    h.box(0, 1.54, -0.25, 0.34, 0.20, 0.14, focinho, 'head');
    h.box(0, 1.59, -0.29, 0.12, 0.06, 0.10, nariz, 'head');
    h.pair(0.14, 1.68, -0.22, 0.09, 0.07, 0.10, olho, 'head');
    h.pair(0.12, 1.73, -0.24, 0.17, 0.07, 0.12, sobrancelha, 'head');
    h.box(0, 1.48, -0.30, 0.24, 0.06, 0.10, bocaEscura, 'head');
    h.pair(0.06, 1.46, -0.30, 0.06, 0.08, 0.08, dente, 'head');
  },
};

// #194 Wooper — salamandra bebê azul-celeste de cabeça grande redonda, olhinhos pretos simples,
// sorriso curvo fino, coroa de seis guelras rosa-salmão ramificadas (3 por lado) e barriga listrada.
// Segue a oficial (guelras em leque, 3 faixas azul-marinho na barriga, nadadeira caudal em remo) e o ícone.
// Porte meta: width=0.62, height=0.9 (minX=-0.31, maxX=0.31, minY=0, maxY=0.9 exatos).
const WOOPER: SpeciesArt = {
  build(h) {
    const pele = '#7fc8f0';
    const peleClara = '#96d8f8';
    const peleEsc = '#6eb8e4';
    const guelra = '#d86c78';
    const guelraEsc = '#c45468';
    const listra = '#2c4666';
    const olho = '#1b2430';
    const boca = '#5a3244';

    // Perninhas da frente em 'limb' (2 clusters LDM/RDM, minY=0 exato) e 2 patinhas traseiras em 'body'.
    h.pair(0.09, 0.13, -0.07, 0.11, 0.26, 0.15, pele, 'limb');
    h.pair(0.08, 0.11, 0.08, 0.10, 0.22, 0.12, peleEsc, 'body');

    // Tronco pequeno e rechonchudo com as 3 listras azul-marinho da barriga (arte oficial).
    h.box(0, 0.33, 0, 0.28, 0.38, 0.30, pele, 'body');
    h.box(0, 0.42, -0.15, 0.16, 0.05, 0.12, listra, 'body');
    h.box(0, 0.33, -0.15, 0.18, 0.05, 0.12, listra, 'body');
    h.box(0, 0.24, -0.15, 0.15, 0.05, 0.12, listra, 'body');

    // Cabeça redonda em 3 volumes escalonados (queixo arredondado, bochechas largas, coroa suave) — maxY=0.90.
    h.box(0, 0.53, -0.03, 0.36, 0.18, 0.34, pele, 'head'); // y[0.44,0.62]
    h.box(0, 0.69, -0.02, 0.46, 0.32, 0.40, pele, 'head'); // y[0.53,0.85]
    h.box(0, 0.84, -0.01, 0.32, 0.12, 0.30, peleClara, 'head'); // maxY = 0.90 exato

    // Olhinhos pretos minúsculos e SORRISO FINO CURVO em U delicado (arco fino de 0.06, nunca quadrado preto).
    h.pair(0.10, 0.71, -0.21, 0.06, 0.06, 0.12, olho, 'head');
    h.box(0, 0.58, -0.20, 0.12, 0.06, 0.14, boca, 'head'); // meio curvo do sorriso y[0.55,0.61]
    h.pair(0.07, 0.62, -0.21, 0.06, 0.08, 0.14, boca, 'head'); // cantos do sorriso subindo (frente 0.01 à frente)

    // COROA DE GUELRAS ROSA: 3 hastes finas por lado com vãos claros de ar entre elas; alcance ±0.31 exato.
    h.pair(0.24, 0.79, -0.02, 0.14, 0.07, 0.08, guelra, 'head'); // haste superior (y[0.755,0.825])
    h.pair(0.24, 0.67, -0.02, 0.14, 0.07, 0.08, guelra, 'head'); // haste do meio (y[0.635,0.705])
    h.pair(0.24, 0.55, -0.02, 0.14, 0.07, 0.08, guelraEsc, 'head'); // haste inferior (y[0.515,0.585])

    // Nadadeira caudal em remo largo atrás do corpo (presa ao tronco, abanando junto em 'tail').
    h.box(0, 0.28, 0.18, 0.20, 0.16, 0.20, peleEsc, 'tail');
    h.box(0, 0.32, 0.34, 0.34, 0.14, 0.28, peleClara, 'tail');
  },
};

// #195 Quagsire — salamandra grande azul-médio/cobalto, rechonchuda e desajeitada, com bocão horizontal
// sorridente de lábio claro, olhinhos pretos pequenos, guelras violetas discretas e cauda larga.
// Segue o ícone (boca horizontal larga, guelra violeta lateral discreta, cauda azul) e a oficial (língua rosa, barbatana dorsal).
// Porte meta: width=1.05, height=1.6 (minX=-0.525, maxX=0.525, minY=0, maxY=1.6 exatos).
const QUAGSIRE: SpeciesArt = {
  build(h) {
    const pele = '#5588d8';
    const peleClara = '#78a8e8';
    const peleEsc = '#4670c0';
    const barriga = '#7eb4ea';
    const azulDorsal = '#3f64b4';
    const labio = '#bfe4f8';
    const boca = '#2a3c5c';
    const lingua = '#cc8288';
    const guelra = '#9878b8';
    const olho = '#1a2230';

    // Pernas curtas e largas ('limb' em exatamente LDM/RDM, minY=0 exato, centros y < 0.608).
    h.pair(0.22, 0.20, 0.0, 0.24, 0.36, 0.34, peleEsc, 'limb');
    h.pair(0.24, 0.06, -0.05, 0.26, 0.12, 0.40, pele, 'limb');

    // Corpo grande em pera contínua (sem pescoço!) azul-médio com barbatana dorsal azul-escura nas costas.
    h.box(0, 0.36, 0.02, 0.78, 0.40, 0.56, pele, 'body'); // quadris y[0.16,0.56]
    h.box(0, 0.76, 0.02, 0.76, 0.54, 0.58, pele, 'body'); // tronco y[0.49,1.03]
    h.box(0, 1.06, 0.03, 0.66, 0.22, 0.52, pele, 'body'); // ombros contínuos y[0.95,1.17]
    h.box(0, 0.95, 0.31, 0.16, 0.30, 0.12, azulDorsal, 'body');
    h.box(0, 0.66, 0.31, 0.18, 0.26, 0.12, azulDorsal, 'body');

    // Braços curtos e gordinhos colados aos lados (sobressaindo dos flancos) com mãos arredondadas em 'body'.
    h.pair(0.43, 0.80, -0.04, 0.19, 0.42, 0.26, pele, 'body'); // x[0.335,0.525] → maxX = ±0.525 exato
    h.pair(0.41, 0.58, -0.10, 0.18, 0.16, 0.24, peleClara, 'body'); // mãozinhas arredondadas

    // Cauda larga com crista dorsal escura em 'tail' (raiz sobreposta ao quadril).
    h.box(0, 0.36, 0.32, 0.34, 0.26, 0.24, peleEsc, 'tail');
    h.box(0, 0.34, 0.53, 0.48, 0.20, 0.34, pele, 'tail');
    h.box(0, 0.44, 0.54, 0.32, 0.12, 0.24, azulDorsal, 'tail');

    // Cabeça larga integrada ao topo do corpo (sobrepõe os ombros em profundidade) com guelras violetas discretas.
    h.box(0, 1.22, 0.0, 0.62, 0.32, 0.54, pele, 'head'); // y[1.06,1.38], sobrepõe ombros body [0.95,1.17]
    h.box(0, 1.46, 0.01, 0.48, 0.28, 0.44, peleClara, 'head'); // maxY = 1.60 exato
    h.pair(0.32, 1.17, 0.02, 0.13, 0.20, 0.16, guelra, 'head'); // guelras violetas pequenas
    h.pair(0.20, 1.33, -0.25, 0.05, 0.06, 0.12, olho, 'head'); // olhinhos pretos pequenos

    // BOCÃO SORRIDENTE EM ARCO U LARGO E FINO (ícone): linha escura curva fina, interior rosado discreto, lábio claro embaixo.
    h.box(0, 1.21, -0.26, 0.30, 0.06, 0.12, lingua, 'head'); // interior rosado discreto dentro do sorriso
    h.box(0, 1.18, -0.28, 0.34, 0.06, 0.14, boca, 'head'); // fio escuro fino do sorriso (0.06 de espessura)
    h.pair(0.20, 1.21, -0.28, 0.06, 0.10, 0.14, boca, 'head'); // cantos do sorriso subindo
    h.box(0, 1.13, -0.28, 0.36, 0.06, 0.13, labio, 'head'); // lábio inferior azul-claro fino sob o sorriso
  },
};

// #204 Pineco — casulo de pinha oval pontiagudo em escamas sobrepostas azul-petróleo/verde-sálvia e crevices
// azul-marinho escuros, coroa de escamas em V no topo, abas laterais espinhosas e olhões vermelhos com borda
// creme espreitando sob a grande placa sobrancelha (símbolo nº1 da oficial e do ícone!).
// Porte meta: width=0.72, height=0.88 (minX=-0.36, maxX=0.36, minY=0, maxY=0.88 exatos).
const PINECO: SpeciesArt = {
  build(h) {
    const escamaClara = '#7a9e98';
    const escamaHi = '#92b0a6';
    const escama = '#5c8078';
    const escamaEsc = '#4e6a6c';
    const fundo = '#2c3e4c';
    const olho = '#e8383c';
    const esclera = '#f4f0ea';

    // Duas pontas basais de escama apoiadas no chão ('limb' em LDM/RDM, minY=0 exato só nelas).
    h.pair(0.11, 0.09, -0.01, 0.13, 0.18, 0.22, escamaEsc, 'limb');

    // Núcleo oval do casulo em verde-petróleo (NÃO escuro — o fundo azul-marinho fica só nas frestas!).
    h.box(0, 0.34, 0.01, 0.44, 0.44, 0.38, escamaEsc, 'body');
    h.box(0, 0.14, -0.04, 0.17, 0.20, 0.22, escamaEsc, 'body'); // ponta inferior central

    // Anéis de escamas sobrepostas que CONTORNAM a pinha inteira (frente, lados e costas):
    h.box(0, 0.22, -0.16, 0.50, 0.10, 0.20, escamaEsc, 'body'); // anel baixo frontal
    h.box(0, 0.23, 0.14, 0.46, 0.10, 0.16, escama, 'body'); // anel baixo dorsal (cobre as costas)
    h.box(0, 0.33, -0.17, 0.56, 0.10, 0.20, escama, 'body'); // anel médio frontal
    h.box(0, 0.34, 0.16, 0.52, 0.10, 0.16, escamaEsc, 'body'); // anel médio dorsal
    h.box(0, 0.43, -0.18, 0.58, 0.09, 0.20, escamaEsc, 'body'); // anel alto frontal
    h.box(0, 0.44, 0.17, 0.54, 0.09, 0.16, escama, 'body'); // anel alto dorsal
    h.pair(0.25, 0.32, 0.0, 0.14, 0.11, 0.32, escama, 'body'); // escamas laterais do corpo

    // Miolo superior ('head') em verde-petróleo médio com frente em z=-0.16 deixando a janela dos olhos livre.
    h.box(0, 0.62, 0.0, 0.48, 0.30, 0.34, escamaEsc, 'head'); // y[0.47,0.77], z[-0.17,0.17]
    h.box(0, 0.68, 0.17, 0.46, 0.14, 0.12, escama, 'head'); // escamas traseiras da parte alta

    // OLHÕES VERMELHOS BRILHANTES com borda creme na janela escura entre o babado e a sobrancelha.
    h.box(0, 0.59, -0.13, 0.40, 0.11, 0.06, fundo, 'head'); // fresta escura atrás dos olhos z[-0.16,-0.10]
    h.pair(0.10, 0.59, -0.18, 0.12, 0.08, 0.12, esclera, 'head'); // z[-0.24,-0.12]
    h.pair(0.10, 0.59, -0.23, 0.08, 0.06, 0.10, olho, 'head'); // pupila vermelha z[-0.28,-0.18] (à frente da esclera)

    // Sobrancelha ACIMA dos olhos (mais estreita para não virar aba de chapéu) e babado claro ABAIXO.
    h.box(0, 0.68, -0.19, 0.50, 0.10, 0.16, escamaClara, 'head'); // y[0.63,0.73]
    h.box(0, 0.69, -0.24, 0.22, 0.10, 0.10, escamaHi, 'head'); // quilha da sobrancelha
    h.box(0, 0.50, -0.20, 0.56, 0.08, 0.18, escamaClara, 'head'); // babado sob os olhos y[0.46,0.54] z[-0.29,-0.11]
    h.box(0, 0.49, -0.26, 0.24, 0.08, 0.10, escamaHi, 'head'); // ponta central do babado y[0.45,0.53]

    // Coroa em V com VÃOS REAIS entre ponta central e chifres laterais + brácteas laterais até ±0.36 exato.
    h.box(0, 0.78, 0.0, 0.12, 0.20, 0.20, escamaHi, 'head'); // ponta central y[0.68,0.88] → maxY=0.88 exato
    h.pair(0.19, 0.78, 0.0, 0.14, 0.16, 0.22, escamaClara, 'head'); // dois chifres do V (x[0.12,0.26] — vão de 0.06 do centro!)
    h.pair(0.27, 0.70, -0.02, 0.18, 0.12, 0.24, escamaEsc, 'head'); // brácteas laterais (0.27+0.09 = 0.36 exato)
  },
};

// #205 Forretress — fortaleza redonda de carapaça creme-pedra em dois hemisférios, cinturão vermelho-carmim
// na linha do equador com dois olhos circulares de anel branco e pupila escura, e dois canhões vermelhos
// horizontais saindo dos lados. Segue rigorosamente a arte oficial e o ícone da folha (autoridade máxima).
// Porte meta: width=1.2, height=1.55 (minX=-0.6, maxX=0.6, minY=0, maxY=1.55 exatos).
const FORRETRESS: SpeciesArt = {
  build(h) {
    const casco = '#e8d8dc';
    const cascoClaro = '#f4e8ea';
    const cascoSombra = '#b8a2ac';
    const vermelho = '#c2282e';
    const vermelhoEsc = '#a02026';
    const canhao = '#b8242a';
    const escuro = '#1c1822';
    const anelBranco = '#f6eef0';

    // Apoios inferiores discretos na cor do casco ('limb' em LDM/RDM, minY=0 exato só neles).
    h.pair(0.16, 0.10, 0.0, 0.16, 0.20, 0.22, casco, 'limb');

    // Hemisfério inferior da carapaça creme-pedra achatado e arredondado (minY do casco 0.02 apoiado nos apoios).
    h.box(0, 0.14, 0.02, 0.60, 0.24, 0.58, casco, 'body'); // y[0.02,0.26]
    h.box(0, 0.32, 0.02, 0.82, 0.26, 0.78, cascoClaro, 'body'); // y[0.19,0.45]
    h.box(0, 0.50, 0.04, 0.88, 0.22, 0.88, casco, 'body'); // y[0.39,0.61], frente z=-0.40
    h.pair(0.22, 0.32, -0.37, 0.10, 0.08, 0.10, cascoSombra, 'body');
    h.box(0, 0.11, -0.27, 0.14, 0.08, 0.10, cascoSombra, 'body');

    // Cinturão vermelho na linha do equador (mais estreito que a carapaça, ±0.39) e CANHÕES VERMELHOS LONGOS
    // abrindo em cone até x=±0.60 exatos — exatamente a silhueta em "asa de canhão" da arte oficial!
    h.box(0, 0.73, 0.05, 0.78, 0.32, 0.84, vermelhoEsc, 'body'); // x[-0.39,0.39]
    h.pair(0.40, 0.74, -0.02, 0.20, 0.24, 0.24, canhao, 'body'); // x[0.30,0.50] — base grossa do canhão
    h.pair(0.52, 0.74, -0.02, 0.16, 0.14, 0.18, vermelho, 'body'); // x[0.44,0.60] → maxX/minX = ±0.60 exatos
    h.pair(0.36, 0.55, -0.34, 0.12, 0.10, 0.14, vermelhoEsc, 'body'); // esporões vermelhos inferiores sob os canhões

    // Placa frontal vermelha do rosto ('head', ±0.40) com os DOIS OLHOS REDONDOS em camadas concêntricas:
    // cavidade escura → anel branco → centro escuro (frentes escalonadas, sem coplanaridade).
    h.box(0, 0.76, -0.27, 0.80, 0.32, 0.30, vermelho, 'head'); // y[0.60,0.92], frente z=-0.42
    h.pair(0.19, 0.76, -0.42, 0.24, 0.24, 0.12, escuro, 'head');
    h.pair(0.19, 0.76, -0.46, 0.14, 0.14, 0.10, anelBranco, 'head');
    h.pair(0.19, 0.76, -0.49, 0.07, 0.07, 0.10, escuro, 'head');

    // Hemisfério superior da carapaça creme-pedra arredondado e cheio (largo na base, cúpula suave) até maxY=1.55.
    h.box(0, 1.00, 0.04, 0.96, 0.26, 0.90, casco, 'head'); // y[0.87,1.13] — sobrepõe a placa vermelha [0.60,0.92]
    h.box(0, 1.20, 0.04, 0.86, 0.24, 0.80, cascoClaro, 'head'); // y[1.08,1.32]
    h.box(0, 1.40, 0.04, 0.62, 0.30, 0.62, casco, 'head'); // y[1.25,1.55] → maxY = 1.55 exato
    h.pair(0.20, 1.19, -0.35, 0.10, 0.06, 0.10, cascoSombra, 'head');
    h.box(0, 1.38, -0.26, 0.10, 0.08, 0.12, cascoSombra, 'head');
  },
};

// #209 Snubbull — bulldog rosa-coral bípede de vestido rosa com manchas azuis, coleira azul-cinza, orelhas
// grandes rosas inclinadas com pontas externas pretas, olhos brancos carrancudos, focinho rosa-escuro
// achatado e duas presas brancas pequenas apontando para cima (sempre abaixo dos olhos). Fiel à folha oficial.
// Porte meta: width=0.75, height=0.95 (minX=-0.375, maxX=0.375, minY=0, maxY=0.95 exatos).
const SNUBBULL: SpeciesArt = {
  build(h) {
    const rosa = '#de7f92';
    const rosaClaro = '#f290a0';
    const rosaEsc = '#c06878';
    const focinho = '#b56274';
    const preto = '#26262c';
    const branco = '#f2f2ea';
    const azul = '#7fb0cc';
    const coleira = '#7aa4bc';
    const pataCreme = '#e8cea6';

    // Patas traseiras e solas creme no chão ('limb' em LDM/RDM, minY=0 exato, centro y<0.361).
    h.pair(0.12, 0.10, -0.01, 0.16, 0.20, 0.24, rosaEsc, 'limb'); // y[0,0.20] z[-0.13,0.11]
    h.pair(0.12, 0.06, -0.13, 0.12, 0.12, 0.12, pataCreme, 'limb'); // y[0,0.12] z[-0.19,-0.07] (overlap z 0.06)

    // Vestido rosa em sino com barra aberta e babados laterais ('body').
    h.box(0, 0.25, 0.01, 0.54, 0.22, 0.38, rosa, 'body'); // saia y[0.14,0.36] x[-0.27,0.27] z[-0.18,0.20]
    h.box(0, 0.40, 0.0, 0.42, 0.18, 0.34, rosa, 'body'); // corpinho y[0.31,0.49] z[-0.17,0.17]
    h.pair(0.24, 0.22, 0.0, 0.12, 0.12, 0.30, rosaEsc, 'body'); // babados laterais da barra x[0.18,0.30] y[0.16,0.28]
    h.pair(0.12, 0.39, -0.15, 0.08, 0.08, 0.08, azul, 'body'); // 2 manchas azuis do peito y[0.35,0.43] (separadas da coleira!)

    // Mancha azul oval da saia (sem invadir os pés).
    h.box(-0.12, 0.25, -0.165, 0.12, 0.12, 0.09, azul, 'body'); // mancha azul da saia y[0.19,0.31] z[-0.21,-0.12]

    // Braços/patinhas dianteiras rosa curtas nas laterais do peito ('body').
    h.pair(0.23, 0.43, -0.03, 0.14, 0.12, 0.16, rosaClaro, 'body'); // x[0.16,0.30] y[0.37,0.49]

    // Coleira azul-cinza rente ao pescoço ('body' para não girar com a cabeça).
    h.box(0, 0.50, -0.01, 0.38, 0.12, 0.36, coleira, 'body'); // y[0.44,0.56] z[-0.19,0.17]

    // Cabeça larga de bulldog ('head', simétrica em X → pivô em x=0).
    h.box(0, 0.66, -0.01, 0.54, 0.30, 0.40, rosa, 'head'); // y[0.51,0.81] frente z=-0.21

    // Orelhas inclinadas: base rosa subindo do lado da cabeça e ponta preta na extremidade superior externa
    // (a base rosa termina mais baixo que a ponta preta → sem chifrinhos rosa internos!).
    h.pair(0.21, 0.80, 0.0, 0.20, 0.18, 0.20, rosaClaro, 'head'); // base rosa x[0.11,0.31] y[0.71,0.89] z[-0.10,0.10]
    h.pair(0.30, 0.85, -0.01, 0.15, 0.20, 0.21, preto, 'head'); // ponta preta x[0.225,0.375] y[0.75,0.95] (overlap x 0.085, y 0.14, z 0.19)

    // Olhos brancos, pupilas escuras e sobrancelhas franzidas (penetrações ≥0.05 em X, Y, Z).
    h.pair(0.13, 0.70, -0.20, 0.13, 0.10, 0.10, branco, 'head'); // olho y[0.65,0.75] z[-0.25,-0.15]
    h.pair(0.115, 0.70, -0.24, 0.06, 0.07, 0.09, preto, 'head'); // pupila z[-0.285,-0.195] (overlap olho z 0.055)
    h.pair(0.13, 0.76, -0.21, 0.14, 0.05, 0.12, rosaEsc, 'head'); // sobrancelha y[0.735,0.785] z[-0.27,-0.15]

    // Focinho achatado saliente (y máx 0.64 < olhos y min 0.65) e 2 presas brancas apontando para CIMA.
    h.box(0, 0.595, -0.21, 0.26, 0.09, 0.12, focinho, 'head'); // focinho y[0.55,0.64] x[-0.13,0.13] z[-0.27,-0.15]
    h.pair(0.12, 0.56, -0.24, 0.08, 0.10, 0.12, branco, 'head'); // presas y[0.51,0.61] (overlap focinho x 0.05, y 0.06, z 0.09)
  },
};

// #210 Granbull — buldogue GRANDE lilás-lavanda de corpo encorpado, orelhas largas caídas nas laterais do
// topo, coleira preta com pontas, punhos com faixas pretas, boca aberta escura com língua rosada e DUAS
// PRESAS BRANCAS ENORMES curvadas para cima (sempre abaixo dos olhos). Fiel à arte oficial da folha.
// Porte meta: width=1.2, height=1.55 (minX=-0.6, maxX=0.6, minY=0, maxY=1.55 exatos).
const GRANBULL: SpeciesArt = {
  build(h) {
    const lilas = '#e0b0d0';
    const lilasClaro = '#ebc4de';
    const sombraLilas = '#b896b0';
    const preto = '#202024';
    const bocaEscura = '#452838';
    const lingua = '#d97894';
    const branco = '#f6f4f0';

    // Pernas grossas e bem separadas no chão ('limb' em LDM/RDM, minY=0 exato, centro y<0.589).
    h.pair(0.23, 0.22, 0.02, 0.22, 0.44, 0.30, lilas, 'limb'); // y[0,0.44] x[0.12,0.34] z[-0.13,0.17] (vão de 0.24 entre pernas)

    // Corpo robusto lilás contínuo ('body').
    h.box(0, 0.50, 0.02, 0.68, 0.30, 0.44, lilas, 'body'); // quadris y[0.35,0.65] x[-0.34,0.34] z[-0.20,0.24]
    h.box(0, 0.78, 0.02, 0.66, 0.34, 0.44, lilas, 'body'); // tórax y[0.61,0.95] z[-0.20,0.24]
    h.box(0, 1.00, 0.0, 0.58, 0.20, 0.40, lilasClaro, 'body'); // peito y[0.90,1.10] z[-0.20,0.20]

    // Coleira preta larga com pontas em V na frente do pescoço ('body').
    h.box(0, 1.07, 0.0, 0.56, 0.12, 0.42, preto, 'body'); // anel preto y[1.01,1.13] z[-0.21,0.21]
    h.box(0, 1.03, -0.20, 0.32, 0.14, 0.10, preto, 'body'); // ponta média y[0.96,1.10] z[-0.25,-0.15] (overlap anel y 0.09, z 0.06)
    h.box(0, 0.95, -0.21, 0.16, 0.12, 0.10, preto, 'body'); // ponta inferior y[0.89,1.01] z[-0.26,-0.16] (overlap V-mid y 0.05, z 0.06)

    // Braços abertos com faixa preta no punho e mãos lilás (mãos até minX=-0.6, maxX=0.6).
    h.pair(0.37, 1.00, 0.0, 0.24, 0.18, 0.24, lilas, 'body'); // braço x[0.25,0.49] y[0.91,1.09] z[-0.12,0.12]
    h.pair(0.48, 1.08, -0.01, 0.12, 0.18, 0.26, preto, 'body'); // faixa preta x[0.42,0.54] y[0.99,1.17] z[-0.14,0.12]
    h.pair(0.53, 1.15, -0.01, 0.14, 0.18, 0.22, lilasClaro, 'body'); // mão/pata x[0.46,0.60] y[1.06,1.24] z[-0.12,0.10]

    // Cauda curta lilás na traseira ('tail', raiz bem dentro do quadril).
    h.box(0, 0.62, 0.26, 0.14, 0.14, 0.18, lilas, 'tail'); // y[0.55,0.69] z[0.17,0.35] (overlap quadril z [0.17,0.24]=0.07)

    // Cabeça lilás e orelhas largas caídas (descem até y=1.25 nas laterais do crânio, topo em maxY=1.55).
    h.box(0, 1.25, 0.0, 0.48, 0.32, 0.36, lilasClaro, 'head'); // crânio y[1.09,1.41] x[-0.24,0.24] frente z=-0.18
    h.pair(0.28, 1.40, 0.0, 0.26, 0.30, 0.24, sombraLilas, 'head'); // orelha caída x[0.15,0.41] y[1.25,1.55] (overlap crânio x 0.09, y 0.16)

    // Olhinhos brancos com pupilas pretas (base y=1.275 — bem acima das presas).
    h.pair(0.13, 1.32, -0.17, 0.11, 0.09, 0.08, branco, 'head'); // olho y[1.275,1.365] z[-0.21,-0.13]
    h.pair(0.13, 1.32, -0.20, 0.06, 0.06, 0.08, preto, 'head'); // pupila z[-0.24,-0.16] (overlap olho z 0.05)

    // Focinho/nariz, boca aberta escura larga com língua e 2 PRESAS GIGANTES curvadas (vão separado no meio).
    h.box(0, 1.22, -0.19, 0.22, 0.08, 0.12, sombraLilas, 'head'); // focinho y[1.18,1.26] z[-0.25,-0.13]
    h.box(0, 1.11, -0.19, 0.38, 0.15, 0.10, bocaEscura, 'head'); // boca escura y[1.035,1.185] x[-0.19,0.19] z[-0.24,-0.14]
    h.box(0, 1.06, -0.235, 0.16, 0.06, 0.10, lingua, 'head'); // língua central y[1.03,1.09] z[-0.285,-0.185]
    h.pair(0.15, 1.13, -0.235, 0.06, 0.22, 0.10, branco, 'head'); // presa vertical y[1.02,1.24] x[0.12,0.18] z[-0.285,-0.185]
    h.pair(0.13, 1.22, -0.24, 0.08, 0.06, 0.10, branco, 'head'); // ponta curva para dentro y[1.19,1.25] (<1.275 olhos!)
  },
};

// #211 Qwilfish — baiacu redondo inflado azul-petróleo (#407070) por cima e creme esverdeado (#d0e0a0)
// por baixo, com espinhos cônicos em degraus saltados por todo o contorno (tamanhos e alturas variados,
// silhueta de baiacu ouriço — nunca coroa simétrica), olhinhos escuros na máscara teal, boca redonda "O" de
// lábios rosas salientes, nadadeiras peitorais laterais, barbatanas ventrais no chão ('limb', minY=0) e
// grande cauda leque azul-petróleo com anel creme projetada para o lado-trás ('tail').
// Porte meta: width=0.97, height=1.55 (minX=-0.485, maxX=0.485, minY=0, maxY=1.55 exatos).
const QWILFISH: SpeciesArt = {
  build(h) {
    const teal = '#407070';
    const tealEsc = '#2f5858';
    const creme = '#d0e0a0';
    const cremeOliva = '#b0b080';
    const espinhoCreme = '#c4d494';
    const labio = '#e08090';
    const bocaInterior = '#5e2434';
    const olhoBranco = '#f4f4ec';
    const preto = '#1c2024';

    // Corpo esférico inflado: teal por cima, creme por baixo, base creme-oliva ('body').
    h.box(0, 0.86, 0.0, 0.80, 0.56, 0.80, teal, 'body'); // núcleo teal y[0.58,1.14] x[-0.40,0.40] z[-0.40,0.40]
    h.box(0, 1.13, 0.0, 0.62, 0.24, 0.62, teal, 'body'); // calota teal y[1.01,1.25] x[-0.31,0.31] z[-0.31,0.31]
    h.box(0, 0.55, -0.01, 0.82, 0.44, 0.82, creme, 'body'); // barriga creme y[0.33,0.77] x[-0.41,0.41] z[-0.42,0.40]
    h.box(0, 0.25, 0.0, 0.62, 0.28, 0.62, cremeOliva, 'body'); // base creme-oliva y[0.11,0.39]

    // Duas barbatanas ventrais no chão ('limb' em LDM/RDM, minY=0 exato, centro y=0.12<0.589).
    h.pair(0.18, 0.12, -0.04, 0.14, 0.24, 0.22, cremeOliva, 'limb'); // y[0,0.24] x[0.11,0.25] z[-0.15,0.07]

    // Espinhos e nadadeiras proeminentes que SALTAM do contorno (minX=-0.485 e maxX=+0.485 exatos nos espinhos).
    // Nadadeiras peitorais laterais teal:
    h.pair(0.38, 0.64, -0.12, 0.20, 0.12, 0.24, tealEsc, 'body'); // x[0.28,0.48] y[0.58,0.70] z[-0.24,0]
    // Grandes espinhos horizontais em cone de 2 degraus nos lados (mesma y, comprimento lateral igual p/ X simétrico):
    h.pair(0.36, 0.90, -0.02, 0.20, 0.18, 0.20, teal, 'body'); // base x[0.26,0.46] y[0.81,0.99] (overlap núcleo x 0.14, y 0.18)
    h.pair(0.435, 0.90, -0.02, 0.10, 0.08, 0.10, tealEsc, 'body'); // ponta x[0.385,0.485] y[0.86,0.94] → ±0.485 exato!
    // Espinhos superiores ASSIMÉTRICOS em altura e posição (espinho esquerdo mais alto e longo, direito mais baixo):
    h.box(-0.33, 1.20, 0.0, 0.14, 0.26, 0.16, teal, 'body'); // base E sup x[-0.40,-0.26] y[1.07,1.33] (overlap calota x 0.05, y 0.18, z 0.16; núcleo y 0.07)
    h.box(-0.35, 1.33, 0.0, 0.08, 0.14, 0.10, tealEsc, 'body'); // ponta E sup x[-0.39,-0.31] y[1.26,1.40] (overlap base y 0.07)
    h.box(0.33, 1.16, 0.02, 0.14, 0.22, 0.16, teal, 'body'); // base D sup x[0.26,0.40] y[1.05,1.27] (overlap calota x 0.05, y 0.20)
    h.box(0.35, 1.27, 0.02, 0.08, 0.10, 0.10, tealEsc, 'body'); // ponta D sup x[0.31,0.39] y[1.22,1.32] (overlap base y 0.05)
    // Espinhos inferiores laterais creme-oliva em alturas diferentes (mais espinhos espalhados, sem coroa):
    h.box(-0.415, 0.50, -0.06, 0.14, 0.10, 0.14, espinhoCreme, 'body'); // E creme x[-0.485,-0.345] y[0.45,0.55] (overlap barriga x 0.065)
    h.box(0.41, 0.42, 0.04, 0.14, 0.10, 0.14, espinhoCreme, 'body'); // D creme x[0.34,0.48] y[0.37,0.47] (overlap barriga x 0.07)
    // Espinho dorsal traseiro visível de lado e por trás:
    h.box(0.10, 0.94, 0.38, 0.12, 0.12, 0.20, tealEsc, 'body'); // z[0.28,0.48] y[0.88,1.00] (overlap núcleo z 0.12, y 0.12)

    // Espinho principal do topo (em 'head' com x=0 p/ pivô centralizado; os laterais assimétricos estão em 'body').
    h.box(0, 1.31, -0.02, 0.18, 0.24, 0.20, teal, 'head'); // base y[1.19,1.43] (overlap calota y 0.06, x 0.18, z 0.20)
    h.box(0, 1.46, -0.02, 0.08, 0.18, 0.10, tealEsc, 'head'); // ponta y[1.37,1.55] (overlap base y 0.06) → maxY=1.55 exato

    // Olhinhos bravos na máscara teal (y[0.835,0.985], bem acima da boca).
    h.pair(0.17, 0.91, -0.38, 0.13, 0.15, 0.10, olhoBranco, 'head'); // olho z[-0.43,-0.33] (overlap núcleo z 0.07)
    h.pair(0.155, 0.90, -0.425, 0.06, 0.08, 0.10, preto, 'head'); // pupila z[-0.475,-0.375] (overlap olho z [-0.43,-0.375]=0.055)

    // Boca redonda "O" de lábios rosas salientes na frente (topo y=0.785 < olhos y min 0.835).
    h.box(0, 0.71, -0.43, 0.24, 0.15, 0.12, labio, 'head'); // lábios y[0.635,0.785] z[-0.49,-0.37] (overlap barriga z 0.05)
    h.box(0, 0.715, -0.48, 0.11, 0.07, 0.10, bocaInterior, 'head'); // buraquinho "O" y[0.68,0.75] z[-0.53,-0.43] (overlap lábio z 0.06)

    // Grande cauda leque azul-petróleo saindo para o lado-trás (+X, +Z) com anel creme ('tail').
    h.box(0.14, 0.64, 0.34, 0.20, 0.20, 0.20, tealEsc, 'tail'); // pedúnculo x[0.04,0.24] y[0.54,0.74] z[0.24,0.44] (overlap núcleo/barriga z 0.16)
    h.box(0.31, 0.62, 0.36, 0.34, 0.50, 0.12, teal, 'tail'); // leque x[0.14,0.48] y[0.37,0.87] z[0.30,0.42] (overlap pedúnculo x 0.10, y 0.20, z 0.12; maxX do corpo continua 0.485)
    h.box(0.31, 0.62, 0.40, 0.20, 0.32, 0.08, creme, 'tail'); // anel creme da cauda x[0.21,0.41] y[0.46,0.78] z[0.36,0.44] (overlap leque z 0.06)
  },
};

// #213 Shuckle — molusco amarelo-dourado saindo de uma concha-pedra VERMELHA arredondada com anéis CREMES,
// com patinhas amarelas de borracha saindo DE DENTRO dos buracos anelados (2 pernas em 'limb' com minY=0,
// 2 braços laterais ondulados curvados para baixo até ±0.375) e o pescoço longo amarelo erguido até a
// cabecinha amarela de dois olhinhos pretos pequenos no topo. Segue rigorosamente a arte oficial da folha.
// Porte meta: width=0.75, height=0.95 (minX=-0.375, maxX=0.375, minY=0, maxY=0.95 exatos).
const SHUCKLE: SpeciesArt = {
  build(h) {
    const amarelo = '#f0c050';
    const amareloEsc = '#d8a838';
    const vermelho = '#b83c34';
    const vermelhoEsc = '#903030';
    const creme = '#f0e0b8';
    const cremeSombra = '#c0b090';
    const furo = '#261a12';

    // Pernas amarelas inferiores no chão ('limb' em LDM/RDM, minY=0, centro y<0.361).
    h.pair(0.12, 0.11, -0.18, 0.12, 0.22, 0.20, amarelo, 'limb'); // y[0,0.22] x[0.06,0.18] z[-0.28,-0.08]

    // Concha-pedra vermelha arredondada ('body').
    h.box(0, 0.14, 0.01, 0.44, 0.20, 0.38, vermelhoEsc, 'body'); // base y[0.04,0.24] z[-0.18,0.20]
    h.box(0, 0.29, 0.01, 0.56, 0.22, 0.50, vermelho, 'body'); // meio largo y[0.18,0.40] x[-0.28,0.28] z[-0.24,0.26]
    h.box(0, 0.45, 0.02, 0.44, 0.20, 0.42, vermelho, 'body'); // topo y[0.35,0.55] x[-0.22,0.22] z[-0.19,0.23]
    h.box(0, 0.54, 0.03, 0.32, 0.10, 0.30, vermelhoEsc, 'body'); // cúpula y[0.49,0.59] z[-0.12,0.18]

    // Anéis cremes na concha (frentes e fundos escalonados, sobreposições ≥0.05 em X, Y e Z).
    h.pair(0.12, 0.19, -0.22, 0.18, 0.16, 0.08, creme, 'body'); // anéis das pernas x[0.03,0.21] y[0.11,0.27] z[-0.26,-0.18]
    h.box(-0.14, 0.42, -0.185, 0.12, 0.12, 0.09, creme, 'body'); // anel sup E x[-0.20,-0.08] y[0.36,0.48] z[-0.23,-0.14]
    h.box(-0.14, 0.42, -0.215, 0.06, 0.06, 0.09, furo, 'body'); // furo do anel sup E z[-0.26,-0.17] (overlap anel z 0.06)
    h.box(0.11, 0.43, -0.18, 0.11, 0.10, 0.08, cremeSombra, 'body'); // mancha creme sup D y[0.38,0.48] z[-0.22,-0.14]
    h.box(-0.21, 0.28, -0.22, 0.10, 0.10, 0.08, creme, 'body'); // pequena mancha creme lateral E y[0.23,0.33] z[-0.26,-0.18]

    // Braços laterais amarelos longos e ondulados saindo de anéis cremes, curvando-se para baixo até ±0.375.
    h.pair(0.24, 0.28, -0.10, 0.12, 0.16, 0.18, creme, 'body'); // anéis laterais x[0.18,0.30] y[0.20,0.36] z[-0.19,-0.01]
    h.pair(0.26, 0.26, -0.12, 0.18, 0.10, 0.14, amarelo, 'body'); // segmento externo x[0.17,0.35] y[0.21,0.31] z[-0.19,-0.05]
    h.pair(0.335, 0.21, -0.13, 0.08, 0.12, 0.12, amareloEsc, 'body'); // ponta curva x[0.295,0.375] y[0.15,0.27] z[-0.19,-0.07] (overlap seg. y 0.06, x 0.055, z 0.12)

    // Abertura superior creme, pescoço amarelo longo e cabecinha amarela com 2 olhinhos ('head').
    h.box(0, 0.56, -0.02, 0.30, 0.10, 0.28, creme, 'head'); // anel da boca da concha y[0.51,0.61] z[-0.16,0.12]
    h.box(0, 0.66, -0.04, 0.12, 0.24, 0.13, amarelo, 'head'); // pescoço base y[0.54,0.78] z[-0.105,0.025]
    h.box(0, 0.79, -0.05, 0.11, 0.16, 0.12, amarelo, 'head'); // pescoço topo y[0.71,0.87] z[-0.11,0.01]
    h.box(0, 0.88, -0.05, 0.23, 0.14, 0.21, amarelo, 'head'); // cabecinha y[0.81,0.95] z[-0.155,0.055] → maxY=0.95 exato
    h.pair(0.06, 0.88, -0.145, 0.06, 0.05, 0.09, furo, 'head'); // olhinhos pretos x[0.03,0.09] z[-0.19,-0.10]
  },
};

export const ART_B07: Record<number, SpeciesArt> = {
  196: ESPEON,
  197: UMBREON,
  198: MURKROW,
  199: SLOWKING,
  200: MISDREAVUS,
  201: UNOWN,
  202: WOBBUFFET,
  208: STEELIX,
  212: SCIZOR,
  214: HERACROSS,
  215: SNEASEL,
  187: HOPPIP,
  188: SKIPLOOM,
  189: JUMPLUFF,
  191: SUNKERN,
  192: SUNFLORA,
  216: TEDDIURSA,
  217: URSARING,
  194: WOOPER,
  195: QUAGSIRE,
  204: PINECO,
  205: FORRETRESS,
  209: SNUBBULL,
  210: GRANBULL,
  211: QWILFISH,
  213: SHUCKLE,
};
