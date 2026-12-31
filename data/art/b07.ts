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

export const ART_B07: Record<number, SpeciesArt> = {
  196: ESPEON,
  197: UMBREON,
  212: SCIZOR,
  214: HERACROSS,
};
