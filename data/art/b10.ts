// Arte voxel autoral do lote B10 (#0286–#0319).
// Y para cima, frente em -Z. As caixas descrevem proporções; o porte vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #297 Hariyama — calças bufantes, saiote aberto e guarda baixa de sumô.
const HARIYAMA: SpeciesArt = {
  build(h) {
    const creme = '#e6ded0';
    const indigo = '#41496f';
    const laranja = '#db9a79';
    const laranjaClaro = '#e9a783';
    const amarelo = '#f2d66d';

    // Os pés pequenos sustentam duas pernas grossas; a faixa prende os painéis.
    h.pair(0.49, 0.34, 0.06, 0.91, 0.54, 1.01, indigo, 'limb');
    h.pair(0.54, 0.07, -0.28, 0.32, 0.14, 0.42, laranja, 'limb');
    h.box(0, 0.67, 0.06, 1.76, 0.19, 1.05, amarelo, 'body');
    h.pair(0.49, 0.49, -0.46, 0.78, 0.33, 0.25, '#f8db76', 'body');
    h.pair(0.51, 0.52, 0.53, 0.77, 0.28, 0.21, amarelo, 'body');
    h.box(0, 0.95, 0.08, 1.63, 0.55, 0.98, creme, 'body');
    h.box(0, 0.81, -0.43, 0.41, 0.20, 0.12, laranja, 'body');

    h.box(0, 1.22, -0.14, 0.64, 0.31, 0.55, creme, 'head');
    h.box(0, 1.32, -0.15, 0.68, 0.15, 0.58, indigo, 'head');
    h.box(0, 1.24, -0.44, 0.19, 0.14, 0.08, indigo, 'head');
    h.pair(0.20, 1.20, -0.42, 0.13, 0.06, 0.04, '#282630', 'head');
    h.box(0.03, 1.39, -0.27, 0.50, 0.17, 0.35, creme, 'head');
    h.box(0.08, 1.47, -0.15, 0.37, 0.16, 0.34, creme, 'head');

    // A palma esquerda abre três dedos para fora; a direita recolhe à cintura.
    h.box(-0.82, 0.96, 0.18, 0.39, 0.33, 0.49, creme, 'limb');
    h.box(-0.97, 0.90, -0.01, 0.35, 0.27, 0.38, creme, 'limb');
    h.box(-1.12, 0.88, -0.23, 0.50, 0.36, 0.32, laranja, 'limb');
    h.box(-1.20, 1.08, -0.24, 0.22, 0.24, 0.27, laranjaClaro, 'limb');
    h.box(-1.43, 0.94, -0.25, 0.32, 0.17, 0.28, laranjaClaro, 'limb');
    h.box(-1.40, 0.72, -0.23, 0.31, 0.18, 0.27, laranjaClaro, 'limb');

    h.box(0.84, 0.95, -0.34, 0.46, 0.34, 0.56, creme, 'limb');
    h.box(0.92, 0.80, -0.43, 0.35, 0.28, 0.36, creme, 'limb');
    h.box(0.75, 0.75, -0.61, 0.66, 0.34, 0.34, laranja, 'limb');
    h.box(0.45, 0.84, -0.65, 0.23, 0.20, 0.28, laranjaClaro, 'limb');
    h.box(0.70, 0.93, -0.66, 0.21, 0.23, 0.28, laranjaClaro, 'limb');
    h.box(0.96, 0.88, -0.64, 0.20, 0.20, 0.28, laranjaClaro, 'limb');
  },
};

// #302 Sableye — cabeça facetada, orelhas serrilhadas e olhos de pedra.
const SABLEYE: SpeciesArt = {
  build(h) {
    const violeta = '#62529a';
    const violetaClaro = '#7160a9';
    const violetaEscuro = '#514385';
    const cristalClaro = '#c5eaf2';
    const cristalAzul = '#83c6da';
    const cristalBrilho = '#f0fbff';
    const rubi = '#c94462';

    h.box(0, 0.53, 0.06, 0.29, 0.43, 0.28, violeta, 'body');
    h.box(0, 0.34, 0.08, 0.41, 0.18, 0.27, violeta, 'body');
    h.pair(0.20, 0.22, 0.06, 0.16, 0.27, 0.18, violetaEscuro, 'limb');
    h.pair(0.235, 0.065, -0.02, 0.19, 0.13, 0.30, violeta, 'limb');

    // Ombros estreitos; os degraus abrem o cotovelo e alongam as mãos para a frente.
    h.pair(0.24, 0.61, 0.07, 0.27, 0.13, 0.14, violeta, 'limb');
    h.box(-0.41, 0.64, -0.01, 0.21, 0.13, 0.24, violeta, 'limb');
    h.box(0.40, 0.55, -0.01, 0.17, 0.14, 0.24, violeta, 'limb');
    h.box(-0.50, 0.61, -0.13, 0.17, 0.095, 0.21, violetaEscuro, 'limb');
    h.box(0.47, 0.47, -0.13, 0.16, 0.12, 0.22, violetaEscuro, 'limb');

    h.box(0, 0.89, 0.045, 0.65, 0.43, 0.53, violeta, 'head');
    h.box(0, 1.075, 0.04, 0.51, 0.17, 0.43, violetaClaro, 'head');
    h.pair(0.315, 1.045, 0.055, 0.24, 0.23, 0.23, violeta, 'head');
    h.pair(0.385, 1.155, 0.075, 0.16, 0.28, 0.16, violeta, 'head');
    h.pair(0.433, 1.29, 0.075, 0.077, 0.27, 0.105, violeta, 'head');

    // Facetas salientes, sem íris ou pupilas.
    h.pair(0.163, 0.92, -0.229, 0.175, 0.25, 0.045, cristalClaro, 'head');
    h.pair(0.163, 0.93, -0.248, 0.245, 0.155, 0.045, cristalClaro, 'head');
    h.pair(0.168, 0.91, -0.270, 0.14, 0.145, 0.04, cristalAzul, 'head');
    h.pair(0.133, 0.987, -0.264, 0.068, 0.06, 0.026, cristalBrilho, 'head');
    h.box(0, 0.54, -0.087, 0.133, 0.155, 0.04, rubi, 'body');
    h.box(0.095, 0.565, 0.205, 0.087, 0.10, 0.035, cristalAzul, 'body');
  },
};

// #303 Mawile — a mandíbula única nasce na nuca e desce aberta.
const MAWILE: SpeciesArt = {
  build(h) {
    const creme = '#f2d38e';
    const dobra = '#dfba73';
    const cabelo = '#363940';
    const mandibula = '#4c5056';
    const mancha = '#f4d781';
    const gengiva = '#a75b7b';
    const dente = '#e6f4fb';
    const iris = '#b33553';

    h.pair(0.13, 0.045, -0.17, 0.16, 0.09, 0.23, cabelo, 'limb');
    h.box(0, 0.18, -0.16, 0.52, 0.19, 0.37, creme, 'body');
    h.box(0, 0.32, -0.17, 0.37, 0.24, 0.29, dobra, 'body');
    h.box(0, 0.54, -0.185, 0.245, 0.29, 0.22, creme, 'body');
    h.pair(0.215, 0.46, -0.18, 0.235, 0.12, 0.145, cabelo, 'limb');

    h.box(0, 0.82, -0.20, 0.46, 0.37, 0.41, creme, 'head');
    h.box(0, 0.988, -0.165, 0.47, 0.12, 0.38, cabelo, 'head');
    h.pair(0.254, 0.86, -0.12, 0.12, 0.25, 0.17, cabelo, 'head');
    h.pair(0.126, 0.83, -0.405, 0.089, 0.158, 0.030, dente, 'head');
    h.pair(0.132, 0.84, -0.426, 0.064, 0.125, 0.032, iris, 'head');

    // Dois contornos descem para trás; a fenda entre eles fica aberta.
    h.box(0, 1.10, 0.205, 0.52, 0.31, 0.48, mandibula, 'head');
    h.box(0, 0.925, 0.50, 0.56, 0.35, 0.44, mandibula, 'head');
    h.box(0, 0.665, 0.815, 0.43, 0.27, 0.48, mandibula, 'head');
    h.box(0, 0.815, 0.245, 0.43, 0.38, 0.30, cabelo, 'head');
    h.box(0, 0.535, 0.48, 0.47, 0.27, 0.40, cabelo, 'head');
    h.box(0, 0.355, 0.82, 0.375, 0.21, 0.46, cabelo, 'head');

    h.pair(0.277, 0.99, 0.46, 0.04, 0.22, 0.215, mancha, 'head');
    h.box(0, 0.742, 0.475, 0.48, 0.067, 0.28, gengiva, 'head');
    h.box(0, 0.52, 0.70, 0.39, 0.075, 0.28, gengiva, 'head');
    h.box(0, 0.455, 0.875, 0.35, 0.064, 0.31, gengiva, 'head');
    h.pair(0.205, 0.705, 0.52, 0.083, 0.138, 0.08, dente, 'head');
    h.pair(0.16, 0.52, 0.87, 0.083, 0.127, 0.085, dente, 'head');
  },
};

// #304 Aron — capacete oval dominante, olhos grandes e uma só ponta dorsal.
const ARON: SpeciesArt = {
  build(h) {
    const prata = '#d9dce1';
    const aco = '#c4c9d0';
    const grafite = '#333c45';
    const cavidade = '#1e222a';
    const azul = '#66a8d1';

    h.box(0, 0.34, 0.27, 0.66, 0.49, 0.97, grafite, 'body');
    h.box(0, 0.59, 0.36, 0.65, 0.24, 0.77, aco, 'body');
    h.box(0, 0.64, 0.68, 0.48, 0.15, 0.27, prata, 'body');
    h.box(0, 0.72, 0.43, 0.39, 0.17, 0.41, prata, 'body');
    h.box(0, 0.85, 0.45, 0.16, 0.22, 0.20, prata, 'body');
    h.pair(0.312, 0.61, 0.56, 0.045, 0.105, 0.105, cavidade, 'body');

    h.pair(0.28, 0.15, -0.03, 0.25, 0.30, 0.28, aco, 'limb');
    h.pair(0.26, 0.13, 0.60, 0.21, 0.26, 0.25, aco, 'limb');

    // Contorno escalonado do capacete; o aro de cada olho emerge na quina.
    h.box(0, 0.56, -0.33, 0.82, 0.73, 0.67, aco, 'head');
    h.box(0, 0.56, -0.51, 0.94, 0.58, 0.40, prata, 'head');
    h.box(0, 0.88, -0.44, 0.68, 0.23, 0.46, prata, 'head');
    h.box(0, 0.96, -0.38, 0.45, 0.16, 0.36, prata, 'head');
    h.box(0, 0.235, -0.59, 0.65, 0.22, 0.32, prata, 'head');
    h.box(0, 0.17, -0.64, 0.45, 0.13, 0.32, prata, 'head');
    h.pair(0.34, 0.53, -0.63, 0.33, 0.33, 0.33, cavidade, 'head');
    h.pair(0.35, 0.53, -0.655, 0.38, 0.24, 0.40, cavidade, 'head');
    h.pair(0.39, 0.53, -0.68, 0.33, 0.21, 0.37, azul, 'head');
    h.pair(0.505, 0.54, -0.799, 0.117, 0.095, 0.155, cavidade, 'head');
    h.pair(0.24, 0.805, -0.678, 0.13, 0.13, 0.053, cavidade, 'head');
    h.pair(0.16, 0.235, -0.748, 0.104, 0.10, 0.05, cavidade, 'head');
  },
};

// #305 Lairon — quadrúpede baixo com focinho cinza e placas dorsais perfuradas.
const LAIRON: SpeciesArt = {
  build(h) {
    const carvao = '#45474c';
    const cinza = '#63676b';
    const prata = '#ccd2d8';
    const aco = '#a4adb6';
    const cavidade = '#23252a';
    const ciano = '#64bddb';

    h.box(0, 0.435, -0.32, 0.86, 0.49, 0.55, carvao, 'body');
    h.box(0, 0.45, 0.10, 0.78, 0.49, 0.56, '#5a626b', 'body');
    h.box(0, 0.405, 0.49, 0.72, 0.44, 0.61, carvao, 'body');
    // Placas grossas e sobrepostas: as bordas e os furos repetem-se até a garupa.
    h.box(0, 0.72, -0.31, 0.94, 0.25, 0.42, prata, 'body');
    h.box(0, 0.82, -0.28, 0.67, 0.15, 0.29, prata, 'body');
    h.box(0, 0.69, 0.045, 0.85, 0.24, 0.34, aco, 'body');
    h.box(0, 0.78, 0.077, 0.62, 0.15, 0.26, prata, 'body');
    h.box(0, 0.675, 0.34, 0.79, 0.24, 0.31, prata, 'body');
    h.box(0, 0.625, 0.60, 0.67, 0.22, 0.28, aco, 'body');
    h.pair(0.468, 0.745, -0.31, 0.049, 0.083, 0.13, cavidade, 'body');
    h.pair(0.422, 0.72, 0.045, 0.048, 0.078, 0.12, cavidade, 'body');
    h.pair(0.393, 0.694, 0.34, 0.049, 0.073, 0.105, cavidade, 'body');

    // O aço dos anéis envolve as patas, deixando a sola escura aparecer.
    h.pair(0.405, 0.19, -0.47, 0.34, 0.38, 0.40, cinza, 'limb');
    h.pair(0.31, 0.18, 0.59, 0.31, 0.36, 0.36, cinza, 'limb');
    h.pair(0.413, 0.128, -0.49, 0.36, 0.11, 0.45, prata, 'limb');
    h.pair(0.323, 0.128, 0.57, 0.33, 0.11, 0.40, aco, 'limb');

    h.box(0, 0.285, -0.77, 0.58, 0.25, 0.47, carvao, 'head');
    h.steps(0, 0.37, -0.98, 0, 0.125, 0.14, 3,
      [0.41, 0.65, 0.77], [0.17, 0.22, 0.24], [0.24, 0.36, 0.43], ['#828b93', aco], 'head');
    h.pair(0.286, 0.366, -0.885, 0.122, 0.083, 0.13, ciano, 'head');
    h.box(0, 0.387, -1.101, 0.16, 0.072, 0.044, cavidade, 'head');
  },
};

// #306 Aggron — bípede pesado com capacete bicudo, chifres duplos e cauda grossa.
const AGGRON: SpeciesArt = {
  build(h) {
    const grafite = '#41444d';
    const placa = '#62666d';
    const prata = '#d3d9df';
    const aco = '#c0c6ce';
    const marfim = '#edf0f2';
    const ciano = '#65b5d6';

    h.box(0, 0.78, 0.10, 0.83, 0.81, 0.65, grafite, 'body');
    h.box(0, 1.14, 0.015, 0.86, 0.47, 0.64, placa, 'body');

    h.pair(0.385, 0.38, 0.02, 0.38, 0.55, 0.46, grafite, 'limb');
    h.pair(0.405, 0.12, -0.09, 0.41, 0.24, 0.53, grafite, 'limb');
    h.pair(0.420, 0.51, -0.015, 0.43, 0.24, 0.50, aco, 'limb');
    h.pair(0.405, 0.058, -0.37, 0.13, 0.116, 0.19, marfim, 'limb');

    h.pair(0.465, 1.24, 0.055, 0.29, 0.36, 0.36, placa, 'limb');
    h.pair(0.525, 1.42, 0.11, 0.146, 0.29, 0.225, placa, 'limb');
    h.pair(0.56, 1.02, -0.18, 0.31, 0.25, 0.39, grafite, 'limb');
    h.pair(0.535, 1.04, -0.12, 0.34, 0.295, 0.135, aco, 'limb');
    h.pair(0.56, 0.905, -0.383, 0.11, 0.15, 0.15, marfim, 'limb');

    h.box(0, 1.37, -0.175, 0.45, 0.30, 0.42, grafite, 'head');
    h.box(0, 1.62, -0.20, 0.54, 0.31, 0.49, prata, 'head');
    h.box(0, 1.454, -0.53, 0.18, 0.19, 0.53, prata, 'head');
    h.pair(0.205, 1.665, -0.545, 0.115, 0.103, 0.49, marfim, 'head');
    h.pair(0.178, 1.474, -0.463, 0.108, 0.109, 0.10, ciano, 'head');

    h.chain(0, 0.48, 0.49, 0, -0.095, 0.27, 3,
      [[0.43, 0.34, 0.42], [0.31, 0.25, 0.39], [0.165, 0.16, 0.31]], grafite, 'tail');
  },
};


const PLUSLE: SpeciesArt = {
  build(h) {
    const creme = '#f0f0c8';
    const cremeSombra = '#dcd8b0';
    const carmim = '#d4485c';
    const olho = '#1a1620';

    h.pair(0.13, 0.14, 0, 0.16, 0.28, 0.20, cremeSombra, 'limb');
    h.box(0, 0.40, 0.02, 0.44, 0.36, 0.40, creme, 'body');
    h.box(0, 0.62, 0.0, 0.38, 0.18, 0.34, creme, 'body');

    h.pair(0.24, 0.58, 0, 0.14, 0.14, 0.16, creme, 'body');
    h.pair(0.31, 0.63, -0.01, 0.10, 0.12, 0.14, carmim, 'body');

    h.box(0.22, 0.38, 0.24, 0.18, 0.24, 0.18, carmim, 'tail');
    h.box(0.36, 0.48, 0.24, 0.44, 0.12, 0.12, carmim, 'tail');
    h.box(0.36, 0.48, 0.241, 0.12, 0.40, 0.12, carmim, 'tail');

    h.box(0, 0.84, -0.12, 0.60, 0.38, 0.36, creme, 'head');
    h.pair(0.20, 1.06, -0.08, 0.16, 0.16, 0.16, creme, 'head');
    h.pair(0.27, 1.25, -0.08, 0.24, 0.38, 0.14, carmim, 'head');
    h.pair(0.44, 1.35, -0.08, 0.28, 0.20, 0.14, carmim, 'head');

    h.pair(0.13, 0.88, -0.29, 0.09, 0.13, 0.10, olho, 'head');
    h.pair(0.12, 0.91, -0.33, 0.03, 0.03, 0.06, '#ffffff', 'head');
    h.pair(0.24, 0.77, -0.30, 0.13, 0.14, 0.10, carmim, 'head');
  },
};

const MINUN: SpeciesArt = {
  build(h) {
    const creme = '#f0f0c8';
    const cremeSombra = '#dcd8b0';
    const azul = '#6cb0e0';
    const olho = '#1a1620';

    h.pair(0.13, 0.14, 0, 0.16, 0.28, 0.20, cremeSombra, 'limb');
    h.box(0, 0.40, 0.02, 0.44, 0.36, 0.40, creme, 'body');
    h.box(0, 0.62, 0.0, 0.38, 0.18, 0.34, creme, 'body');

    h.pair(0.27, 0.54, 0, 0.16, 0.12, 0.16, azul, 'body');
    h.pair(0.36, 0.50, -0.01, 0.12, 0.10, 0.14, azul, 'body');

    h.box(0.22, 0.38, 0.24, 0.18, 0.24, 0.18, azul, 'tail');
    h.box(0.28, 0.48, 0.24, 0.24, 0.28, 0.14, azul, 'tail');

    h.box(0, 0.84, -0.12, 0.60, 0.38, 0.36, creme, 'head');

    h.pair(0.19, 1.06, -0.08, 0.15, 0.15, 0.16, azul, 'head');
    h.pair(0.32, 1.25, -0.08, 0.28, 0.34, 0.14, azul, 'head');
    h.pair(0.48, 1.36, -0.08, 0.20, 0.18, 0.14, azul, 'head');

    h.pair(0.13, 0.88, -0.29, 0.09, 0.13, 0.10, olho, 'head');
    h.pair(0.12, 0.91, -0.33, 0.03, 0.03, 0.06, '#ffffff', 'head');
    h.pair(0.24, 0.77, -0.30, 0.13, 0.13, 0.10, azul, 'head');
    h.pair(0.24, 0.77, -0.33, 0.075, 0.035, 0.08, creme, 'head');
  },
};

const VOLBEAT: SpeciesArt = {
  build(h) {
    const carvao = '#38383e';
    const prata = '#a8b0c8';
    const vermelho = '#d84c4c';
    const amarelo = '#f4d858';
    const luz = '#faf0a8';
    const olhoAm = '#f4c830';

    h.pair(0.20, 0.18, 0.04, 0.18, 0.36, 0.22, carvao, 'limb');
    h.pair(0.24, 0.10, -0.08, 0.22, 0.20, 0.24, carvao, 'limb');

    h.box(0, 0.58, -0.04, 0.50, 0.48, 0.40, carvao, 'body');
    h.box(0, 0.42, 0.24, 0.56, 0.48, 0.34, prata, 'body');
    h.box(0, 0.28, 0.27, 0.56, 0.10, 0.38, amarelo, 'body');
    h.box(0, 0.48, 0.29, 0.56, 0.10, 0.34, amarelo, 'body');

    h.pair(0.24, 0.34, -0.10, 0.12, 0.14, 0.14, luz, 'body');

    h.pair(0.31, 0.56, -0.04, 0.26, 0.20, 0.20, carvao, 'body');
    h.pair(0.49, 0.50, -0.04, 0.22, 0.18, 0.18, prata, 'body');

    // Capa vermelha de vagalume atrás da cabeça (part body, NÃO envolve o rosto!):
    h.box(0, 0.92, 0.16, 0.40, 0.44, 0.16, vermelho, 'body');

    // CABEÇA PRATEADA ARREDONDADA LISA (sem abas vermelhas nos lados da face — fim da leitura de Pawniard!):
    h.box(0, 1.04, -0.10, 0.46, 0.38, 0.30, prata, 'head');          // x ±0,23, y 0,85..1,23, z -0,25..0,05
    h.box(0, 1.22, -0.08, 0.36, 0.12, 0.26, prata, 'head');

    // Olhos amarelos ovais grandes com pupila escura (expressão fofa de vagalume):
    h.pair(0.12, 1.08, -0.25, 0.10, 0.12, 0.10, olhoAm, 'head');     // íris amarela (frente -0,30 < prata -0,25, ov Z com prata (-0,25) = -0,20 - (-0,25) = 0,05 EXATO: olho z=-0.25 d=0.10 → z -0,30..-0,20)
    h.pair(0.12, 1.07, -0.29, 0.04, 0.06, 0.08, carvao, 'head');     // pupila (z -0,33..-0,25 vs olho -0,30..-0,20 → ov Z = 0,05 EXATO: -0,25 - (-0,30) = 0,05, frente -0,33 < -0,30!)

    // Antenas amarelas finas curvas com laço aberto no topo (sem ponta preta — o laço amarelo curvo é o oficial!):
    h.pair(0.11, 1.35, -0.06, 0.06, 0.24, 0.06, amarelo, 'head');
    h.pair(0.20, 1.44, -0.06, 0.22, 0.10, 0.06, amarelo, 'head');
    h.pair(0.28, 1.48, -0.06, 0.06, 0.08, 0.06, amarelo, 'head');
  },
};
const ILLUMISE: SpeciesArt = {
  build(h) {
    const azulCl = '#90c8e8';
    const lilas = '#b898d0';
    const amarelo = '#f4dc8c';
    const preto = '#38383e';
    const iris = '#2494d0';
    const pupila = '#142838';

    h.pair(0.20, 0.20, 0, 0.20, 0.40, 0.24, preto, 'limb');
    h.pair(0.20, 0.05, 0, 0.21, 0.10, 0.25, lilas, 'limb');

    h.box(0, 0.54, 0, 0.58, 0.42, 0.40, preto, 'body');
    h.box(0, 0.56, -0.20, 0.30, 0.32, 0.10, azulCl, 'body');
    h.box(0, 0.32, 0, 0.64, 0.22, 0.46, preto, 'body');
    h.pair(0.33, 0.32, -0.02, 0.08, 0.14, 0.40, lilas, 'body');

    h.box(0, 0.80, -0.06, 0.38, 0.20, 0.34, amarelo, 'body');

    h.pair(0.36, 0.88, -0.04, 0.20, 0.26, 0.22, lilas, 'body');
    h.pair(0.50, 0.76, -0.04, 0.20, 0.20, 0.20, preto, 'body');

    h.pair(0.36, 0.72, 0.24, 0.26, 0.12, 0.22, '#e0f6ff', 'wing');

    h.box(0, 1.06, -0.10, 0.62, 0.50, 0.40, azulCl, 'head');

    h.pair(0.32, 1.10, 0.04, 0.14, 0.36, 0.24, lilas, 'head');

    h.pair(0.14, 1.06, -0.30, 0.13, 0.17, 0.10, '#ffffff', 'head');
    h.pair(0.14, 1.05, -0.34, 0.09, 0.13, 0.08, iris, 'head');
    h.pair(0.14, 1.05, -0.365, 0.04, 0.08, 0.07, pupila, 'head');

    h.box(0, 0.93, -0.30, 0.10, 0.025, 0.10, pupila, 'head');

    h.pair(0.18, 1.35, -0.06, 0.10, 0.20, 0.07, amarelo, 'head');
    h.pair(0.22, 1.46, -0.06, 0.10, 0.12, 0.07, amarelo, 'head');
  },
};

// #300 Skitty — gatinho rosa de máscara coração creme e cauda-cacho com três pontas.
const SKITTY: SpeciesArt = {
  build(h) {
    const rosa = '#f4a8b8';
    const rosaEsc = '#e898ac';
    const creme = '#fcf4c8';
    const indigo = '#605888';
    const amarelo = '#f4d878';
    const olho = '#2c2230';

    h.pair(0.22, 0.10, -0.06, 0.16, 0.20, 0.18, rosaEsc, 'limb');
    h.box(0, 0.32, 0.10, 0.56, 0.38, 0.50, rosa, 'body');
    h.box(0, 0.32, -0.16, 0.36, 0.22, 0.10, creme, 'body');

    h.box(0.18, 0.44, 0.40, 0.20, 0.20, 0.22, rosa, 'tail');
    h.box(0.27, 0.56, 0.46, 0.20, 0.20, 0.22, rosa, 'tail');
    h.box(0.28, 0.72, 0.50, 0.26, 0.24, 0.26, rosa, 'tail');
    h.box(0.28, 0.88, 0.50, 0.14, 0.10, 0.14, amarelo, 'tail');

    h.box(0, 0.70, -0.22, 0.64, 0.48, 0.48, rosa, 'head');
    h.pair(0.14, 0.72, -0.44, 0.24, 0.22, 0.12, creme, 'head');
    h.box(0, 0.60, -0.45, 0.26, 0.16, 0.12, creme, 'head');
    h.pair(0.15, 0.74, -0.48, 0.12, 0.04, 0.10, olho, 'head');
    h.box(0, 0.65, -0.49, 0.06, 0.06, 0.10, '#e06080', 'head');

    h.pair(0.32, 0.92, -0.22, 0.22, 0.14, 0.22, rosa, 'head');
    h.pair(0.36, 0.98, -0.22, 0.14, 0.10, 0.18, rosa, 'head');
    h.pair(0.31, 0.92, -0.31, 0.12, 0.08, 0.10, indigo, 'head');
  },
};

// #301 Delcatty — gata creme esguia com juba e cocar de orelhas lilás e cauda em flor.
const DELCATTY: SpeciesArt = {
  build(h) {
    const creme = '#f8e8a8';
    const cremeSombra = '#ecd894';
    const lilas = '#b888b8';
    const lilasEsc = '#a87cb8';
    const olho = '#241c28';

    h.pair(0.20, 0.26, -0.22, 0.13, 0.52, 0.13, creme, 'limb');
    h.pair(0.20, 0.26, 0.04, 0.13, 0.52, 0.13, cremeSombra, 'limb');
    h.box(0, 0.58, -0.06, 0.42, 0.30, 0.62, creme, 'body');
    h.box(0, 0.62, 0.16, 0.46, 0.32, 0.34, creme, 'body');
    h.box(0, 0.80, -0.24, 0.32, 0.34, 0.32, creme, 'body');

    h.box(0, 0.88, -0.16, 0.52, 0.24, 0.40, lilas, 'body');
    h.pair(0.23, 0.76, -0.28, 0.24, 0.30, 0.28, lilas, 'body');

    h.box(0, 0.71, 0.36, 0.12, 0.20, 0.24, creme, 'tail');
    h.box(0, 0.86, 0.46, 0.11, 0.28, 0.12, creme, 'tail');
    h.box(0, 1.00, 0.46, 0.22, 0.18, 0.18, lilas, 'tail');

    // Cabeça creme com ORELHAS GRANDES ROXAS TRIANGULARES SUBINDO VERTICALMENTE (sem barra horizontal de chapéu sobre a testa!):
    h.box(0, 1.08, -0.28, 0.38, 0.30, 0.34, creme, 'head');            // cabeça creme y 0,93..1,23, x ±0,19, z -0,45..-0,11
    h.box(0, 1.00, -0.44, 0.18, 0.12, 0.12, creme, 'head');
    h.pair(0.10, 1.12, -0.44, 0.07, 0.09, 0.12, olho, 'head');

    h.pair(0.23, 1.24, -0.26, 0.22, 0.20, 0.22, lilas, 'head');
    h.pair(0.43, 1.35, -0.26, 0.29, 0.16, 0.20, lilasEsc, 'head');
  },
};

// #307 Meditite — pequeno iogue azul-celeste de pernas cruzadas e cabeça branca em gota.
const MEDITITE: SpeciesArt = {
  build(h) {
    const azul = '#80c0e0';
    const azulEsc = '#50b0d0';
    const branco = '#f4f4ec';
    const mecha = '#e8dce8';
    const olho = '#201824';
    const boca = '#a86890';
    const mao = '#d8dce0';

    // Pernas cruzadas em lótus: uma caixa por lado (LDM/RDM), apoiadas no chão.
    h.box(-0.16, 0.11, -0.08, 0.36, 0.22, 0.28, azul, 'limb');
    h.box(0.16, 0.11, -0.14, 0.36, 0.22, 0.28, azulEsc, 'limb');

    h.box(0, 0.31, -0.04, 0.40, 0.32, 0.32, azul, 'body');
    h.box(0, 0.51, -0.06, 0.28, 0.22, 0.28, azulEsc, 'body');

    // Braços azuis finos curvados para frente com mãos cinza-claro.
    h.pair(0.20, 0.38, -0.05, 0.14, 0.20, 0.16, azul, 'body');
    h.pair(0.23, 0.30, -0.15, 0.12, 0.12, 0.22, azul, 'body');
    h.pair(0.19, 0.29, -0.25, 0.11, 0.10, 0.12, mao, 'body');

    h.box(0, 0.71, -0.06, 0.42, 0.36, 0.34, branco, 'head');
    // Gorro branco em gota com ponta inclinada.
    h.box(0.02, 0.92, -0.05, 0.30, 0.20, 0.28, branco, 'head');
    h.box(0.08, 1.02, -0.05, 0.16, 0.14, 0.20, branco, 'head');
    // Grandes mechas ovais claras nas têmporas.
    h.pair(0.29, 0.70, -0.06, 0.32, 0.30, 0.28, mecha, 'head');

    h.pair(0.11, 0.73, -0.23, 0.11, 0.13, 0.16, olho, 'head');
    h.pair(0.12, 0.83, -0.24, 0.13, 0.07, 0.16, olho, 'head');
    // Boca em losango violeta-rosado.
    h.box(0, 0.595, -0.24, 0.12, 0.07, 0.16, boca, 'head');
    h.box(0, 0.63, -0.24, 0.06, 0.07, 0.16, boca, 'head');
  },
};

// #308 Medicham — iogue alto branco com calça balonê rosa de discos dourados e crista vertical.
const MEDICHAM: SpeciesArt = {
  build(h) {
    const branco = '#f0f0f0';
    const cinzaPerna = '#b8c0cc';
    const rosa = '#e07090';
    const rosaEsc = '#c85070';
    const rosaHelm = '#e06888';
    const ouro = '#f0c840';
    const olho = '#f09038';

    h.pair(0.20, 0.16, -0.04, 0.12, 0.32, 0.16, cinzaPerna, 'limb');

    // Calça rosa-lanterna: DUAS bolas redondas separadas por um vão central (não dois quadrados colados formando bloco único — bolas bem redondas separadas por degraus!):
    h.pair(0.34, 0.46, 0.02, 0.49, 0.46, 0.44, rosa, 'body');          // duas bolas rosa x 0,08..0,52 (vão central entre as duas de 0,16 em X! Ov tronco central?)
    h.pair(0.34, 0.62, 0.02, 0.40, 0.16, 0.36, rosaEsc, 'body');       // topo curvo das bolas rosa (y 0,54..0,70 — ov bola (`cy=0.46 h=0.46` → y `0,23..0,69`) Y = `0,15` EXATO, X `0,14..0,50` ∩ bola (`0,08..0,52`) = `0,36`!)
    h.box(0, 0.74, 0.02, 0.32, 0.20, 0.30, ouro, 'body');              // faixa dourada central estreita só na cintura (x ±0,13 — NÃO faixa atravessando toda a largura como cinto de campeão! y 0,64..0,84: ov bola topo (`y máx 0,70`) em X `0,08..0,13` = `0,05` X e Y `0,06` EXATO — liga nas duas bolas rosa e no tronco!)
    h.pair(0.32, 0.44, -0.18, 0.12, 0.14, 0.12, ouro, 'body');         // pequenos discos amarelos nas laterais das pernas (ouro nos joelhos — tamanho pequeno para não parecer botões Hitmonchan)

    // Tronco e braços brancos finos erguidos para cima em pose de yoga elegante (Braços levantados próximos à cabeça — pose típica Medicham de mãos erguidas):
    h.box(0, 0.92, 0.02, 0.30, 0.36, 0.26, branco, 'body');            // tronco branco y 0,72..1,08 (ov faixa ouro Y = 0,12 EXATO)
    h.pair(0.17, 1.02, 0.02, 0.16, 0.28, 0.16, branco, 'body');
    h.pair(0.24, 1.18, 0.00, 0.12, 0.16, 0.14, '#e4e4e4', 'body');

    // Cabeça rosa pequena com faixa branca nos olhos (olhinhos rosa-escuros visíveis) e longa crista/topo rosa fino erguendo-se até maxY = 1,46:
    h.box(0, 1.16, -0.02, 0.28, 0.28, 0.28, rosa, 'head');             // cabeça rosa y 1,03..1,29 (ov tronco y máx 1,08 = 0,05 — tronco `cy=0.92 h=0.36` → y `0,74..1,10` → ov cabeça = `0,07` EXATO!)
    h.pair(0.16, 1.16, -0.02, 0.14, 0.22, 0.22, rosaEsc, 'head');      // babados laterais rosas (x 0,09..0,23 — cabeça ±0,14 → ov X = 0,05 EXATO)
    h.box(0, 1.20, -0.16, 0.22, 0.12, 0.10, branco, 'head');           // faixa branca da máscara (y 1,14..1,26 — olhos ficam ABAIXO ou na borda? Na arte oficial a faixa branca cruza os olhos deixando os olhinhos amarelos/laranja aparecendo nela — coloco os olhinhos na frente da faixa branca! `z` faixa `-0,21..-0,11` e olho `z=-0.21 d=0.10` → `-0,26..-0,16`: ov faixa Z = `-0,16 - (-0,21)` = `0,05`... olho `z=-0.20 d=0.12` → `-0,26..-0,14` → ov faixa (`-0,21`) Z = `0,07` EXATO, frente olho -0,26 < faixa -0,21!)
    h.pair(0.06, 1.20, -0.20, 0.06, 0.06, 0.12, olho, 'head');         // olhinhos laranja pequenos sobre a faixa branca

    h.box(0, 1.32, -0.02, 0.22, 0.16, 0.24, rosaHelm, 'head');
    h.box(0, 1.40, -0.02, 0.10, 0.12, 0.14, rosaHelm, 'head');
  },
};

// #309 Electrike — filhote elétrico verde-menta com placas amarelas e focinho de presinhas.
const ELECTRIKE: SpeciesArt = {
  build(h) {
    const verde = '#a8d8a8';
    const verdeClaro = '#b4e2b4';
    const verdeEsc = '#98d098';
    const amarelo = '#f0c840';
    const amareloClaro = '#f8d858';
    const creme = '#f0e0a0';
    const casco = '#3a4048';
    const olho = '#282430';
    const bocaRosa = '#8c4454';
    const dente = '#f8f8f0';

    // Patas dianteiras em limb (LDM/RDM, minY = 0) e traseiras afastadas em body.
    h.pair(0.19, 0.17, -0.25, 0.15, 0.34, 0.17, verde, 'limb');
    h.pair(0.19, 0.045, -0.26, 0.17, 0.09, 0.20, casco, 'limb');
    h.pair(0.31, 0.18, 0.24, 0.17, 0.36, 0.19, verdeEsc, 'body');
    h.pair(0.31, 0.05, 0.25, 0.19, 0.10, 0.22, casco, 'body');
    h.box(0, 0.46, 0.04, 0.56, 0.40, 0.72, verde, 'body');
    h.box(0, 0.70, -0.10, 0.44, 0.32, 0.38, verdeEsc, 'body');
    h.pair(0.27, 0.50, 0.20, 0.10, 0.16, 0.30, amarelo, 'body');

    // Cauda amarela em raio apontando para cima e para trás.
    h.box(0, 0.68, 0.44, 0.16, 0.26, 0.22, amarelo, 'tail');
    h.box(0, 0.85, 0.53, 0.11, 0.26, 0.18, amareloClaro, 'tail');

    // Cabeça verde-menta com longa crista lisa varrida para trás e faixas amarelas laterais.
    h.box(0, 0.78, -0.34, 0.50, 0.38, 0.40, verde, 'head');
    h.box(0, 1.00, -0.24, 0.32, 0.20, 0.38, verdeClaro, 'head');
    h.box(0, 1.05, 0.04, 0.28, 0.16, 0.42, verde, 'head');
    h.box(0, 1.00, 0.30, 0.20, 0.12, 0.34, verdeClaro, 'head');
    h.pair(0.25, 0.78, -0.35, 0.16, 0.18, 0.30, amarelo, 'head');
    h.pair(0.31, 0.88, -0.22, 0.16, 0.22, 0.26, amareloClaro, 'head');
    h.pair(0.39, 0.92, -0.18, 0.15, 0.16, 0.24, amarelo, 'head');
    h.pair(0.105, 0.79, -0.54, 0.10, 0.11, 0.14, olho, 'head');
    h.box(0, 0.65, -0.56, 0.28, 0.12, 0.22, creme, 'head');
    h.box(0, 0.565, -0.59, 0.26, 0.14, 0.22, bocaRosa, 'head');
    h.pair(0.085, 0.59, -0.68, 0.07, 0.08, 0.12, dente, 'head');
  },
};

// #310 Manectric — cão elétrico azul e amarelo-creme com crista-escudo gigante e espinhos.
const MANECTRIC: SpeciesArt = {
  build(h) {
    const azul = '#68a8d0';
    const azulClaro = '#88c4e4';
    const azulEsc = '#5898c8';
    const amarelo = '#f0e088';
    const amareloClaro = '#f8ec9c';
    const olhoVerm = '#d83838';
    const bocaEscura = '#2a2834';

    // Quatro pernas azuis com patas amarelas bem visíveis em leque (limb só LDM/RDM, minY = 0).
    h.pair(0.31, 0.26, -0.32, 0.18, 0.52, 0.20, azul, 'limb');
    h.pair(0.31, 0.07, -0.33, 0.22, 0.14, 0.26, amarelo, 'limb');
    h.pair(0.39, 0.26, 0.30, 0.18, 0.52, 0.22, azulEsc, 'body');
    h.pair(0.39, 0.07, 0.30, 0.22, 0.14, 0.26, amarelo, 'body');
    h.box(0, 0.68, 0.04, 0.72, 0.52, 0.98, azul, 'body');
    h.pair(0.35, 0.72, -0.02, 0.12, 0.30, 0.54, azulClaro, 'body');

    // Espinhos elétricos amarelos pontudos nos ombros (pontas externas em x = ±0.66).
    h.pair(0.43, 0.90, -0.24, 0.28, 0.28, 0.30, amarelo, 'body');
    h.pair(0.58, 1.06, -0.24, 0.16, 0.22, 0.22, amareloClaro, 'body');

    // Cauda amarela em raio.
    h.box(0, 0.86, 0.56, 0.18, 0.30, 0.22, amarelo, 'tail');
    h.box(0, 1.06, 0.65, 0.13, 0.26, 0.16, amareloClaro, 'tail');

    // Focinho azul projetado, tufos amarelos nas bochechas, olhos vermelhos e crista pontiaguda (topo 1.66).
    h.box(0, 0.99, -0.44, 0.60, 0.40, 0.56, azul, 'head');
    h.box(0, 0.92, -0.80, 0.38, 0.24, 0.30, azulEsc, 'head');
    h.box(0, 0.83, -0.94, 0.30, 0.10, 0.12, bocaEscura, 'head');
    h.pair(0.155, 1.11, -0.72, 0.11, 0.11, 0.14, olhoVerm, 'head');
    h.pair(0.33, 1.00, -0.52, 0.16, 0.22, 0.24, amarelo, 'head');
    h.box(0, 1.13, -0.42, 0.78, 0.18, 0.58, amarelo, 'head');
    h.box(0, 1.25, -0.40, 0.56, 0.20, 0.48, amarelo, 'head');
    h.box(0, 1.37, -0.38, 0.36, 0.20, 0.38, amarelo, 'head');
    h.box(0, 1.49, -0.36, 0.20, 0.20, 0.28, amareloClaro, 'head');
    h.box(0, 1.58, -0.34, 0.10, 0.16, 0.20, amareloClaro, 'head');
  },
};

// #316 Gulpin — gelatina verde-pastel arredondada com pena amarela e boca aberta de dentinhos.
const GULPIN: SpeciesArt = {
  build(h) {
    const verde = '#b4d4a4';
    const verdeClaro = '#c0deb0';
    const verdeEsc = '#82aa76';
    const amarelo = '#f0dc70';
    const amareloClaro = '#f8e688';
    const olho = '#35402e';
    const bocaInterior = '#4e3640';
    const labio = '#8ab87c';
    const dente = '#f8f8f0';

    h.pair(0.27, 0.05, -0.44, 0.20, 0.10, 0.20, verdeEsc, 'limb');
    h.box(0, 0.16, 0.02, 0.95, 0.32, 0.86, verde, 'body');
    h.box(0, 0.36, 0.02, 0.88, 0.36, 0.88, verde, 'body');
    h.pair(0.39, 0.46, -0.34, 0.17, 0.18, 0.24, verdeEsc, 'body');

    // Longa pena folha amarela inclinada para cima e para a direita (topo exato 1.15).
    h.box(0.02, 0.98, 0.0, 0.18, 0.20, 0.16, amarelo, 'body');
    h.box(0.15, 1.06, 0.0, 0.24, 0.16, 0.14, amarelo, 'body');
    h.box(0.29, 1.10, 0.0, 0.20, 0.10, 0.12, amareloClaro, 'body');

    // Cúpula arredondada de gelatina com olhinhos curvos e boca grande abaixo deles.
    h.box(0, 0.58, -0.02, 0.80, 0.46, 0.80, verde, 'head');
    h.box(0, 0.84, 0.0, 0.58, 0.20, 0.60, verdeClaro, 'head');
    h.pair(0.37, 0.60, -0.04, 0.18, 0.28, 0.62, verdeClaro, 'head');
    h.pair(0.215, 0.74, -0.41, 0.12, 0.06, 0.12, olho, 'head');
    h.pair(0.14, 0.76, -0.41, 0.12, 0.06, 0.12, olho, 'head');
    h.box(0, 0.53, -0.42, 0.60, 0.22, 0.18, bocaInterior, 'head');
    h.box(0, 0.645, -0.43, 0.62, 0.07, 0.20, labio, 'head');
    h.box(0, 0.415, -0.43, 0.60, 0.07, 0.20, labio, 'head');
    h.pair(0.18, 0.575, -0.48, 0.10, 0.09, 0.16, dente, 'head');
  },
};

// #317 Swalot — gosma roxo-lavanda em pera com dois longos bigodes amarelos e losangos negros.
const SWALOT: SpeciesArt = {
  build(h) {
    const roxo = '#8e7eb4';
    const roxoClaro = '#a090c8';
    const roxoEsc = '#7a6ca0';
    const amareloBigode = '#f0dc68';
    const olhoRosa = '#b86a7c';
    const brilho = '#f6dde6';
    const bocaEscura = '#4a2c44';
    const pretoDiamante = '#202020';

    h.pair(0.34, 0.07, -0.48, 0.28, 0.14, 0.26, roxoEsc, 'limb');
    h.box(0, 0.20, 0.02, 1.30, 0.40, 1.04, roxo, 'body');
    h.box(0, 0.46, 0.02, 1.18, 0.36, 1.06, roxoClaro, 'body');
    h.box(0, 0.74, 0.03, 1.06, 0.44, 0.98, roxo, 'body');
    h.box(0, 1.02, 0.02, 0.88, 0.32, 0.86, roxoClaro, 'body');
    h.pair(0.50, 0.82, -0.34, 0.22, 0.24, 0.28, roxoEsc, 'body');

    // Dois grandes losangos pretos separados no peito/barriga.
    h.pair(0.18, 0.71, -0.485, 0.12, 0.14, 0.25, pretoDiamante, 'body');
    h.pair(0.18, 0.61, -0.485, 0.26, 0.20, 0.25, pretoDiamante, 'body');
    h.pair(0.18, 0.51, -0.485, 0.12, 0.14, 0.25, pretoDiamante, 'body');

    // Longos bigodes amarelos curvos pendentes rentes às bochechas até o peito.
    h.pair(0.29, 1.15, -0.40, 0.18, 0.12, 0.22, amareloBigode, 'body');
    h.pair(0.37, 1.03, -0.44, 0.13, 0.30, 0.22, amareloBigode, 'body');
    h.pair(0.38, 0.82, -0.44, 0.12, 0.26, 0.22, amareloBigode, 'body');

    // Cabeça arredondada com duas curvas no topo (maxY = 1.64), olhinhos e sorriso fino.
    h.box(0, 1.28, -0.02, 0.80, 0.54, 0.78, roxo, 'head');
    h.box(0, 1.48, 0.0, 0.60, 0.20, 0.58, roxoClaro, 'head');
    h.pair(0.18, 1.56, 0.0, 0.24, 0.16, 0.32, roxo, 'head');
    h.pair(0.20, 1.35, -0.41, 0.10, 0.10, 0.16, olhoRosa, 'head');
    h.pair(0.19, 1.37, -0.45, 0.08, 0.08, 0.12, brilho, 'head');
    h.box(0, 1.16, -0.41, 0.44, 0.08, 0.16, bocaEscura, 'head');
  },
};

export const ART_B10: Readonly<Record<number, SpeciesArt>> = {
  297: HARIYAMA,
  300: SKITTY,
  301: DELCATTY,
  302: SABLEYE,
  303: MAWILE,
  304: ARON,
  305: LAIRON,
  306: AGGRON,
  307: MEDITITE,
  308: MEDICHAM,
  309: ELECTRIKE,
  310: MANECTRIC,
  311: PLUSLE,
  312: MINUN,
  313: VOLBEAT,
  314: ILLUMISE,
  316: GULPIN,
  317: SWALOT,
};
