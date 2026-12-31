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

export const ART_B07: Record<number, SpeciesArt> = {
  196: ESPEON,
  197: UMBREON,
  198: MURKROW,
  199: SLOWKING,
  200: MISDREAVUS,
  212: SCIZOR,
  214: HERACROSS,
  215: SNEASEL,
};
