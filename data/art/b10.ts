// Arte voxel autoral do lote B10 (#0286–#0319).
// Y para cima, frente em -Z. As caixas descrevem proporções; o porte vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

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

export const ART_B10: Readonly<Record<number, SpeciesArt>> = {
  302: SABLEYE,
  303: MAWILE,
  306: AGGRON,
};
