// Arte voxel autoral de Galar, B26 (#0810–#0841).
// Frente em −Z, Y para cima; o compilador ajusta as proporções ao porte do catálogo.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

const GROOKEY: SpeciesArt = {
  build(h) {
    const folha = '#85b94f';
    const pele = '#6e9e44';
    const mascara = '#f1df85';
    const laranja = '#e98043';
    const madeira = '#986237';

    h.box(0, 2.43, 0.40, 3.43, 4.09, 3.25, pele, 'body');
    h.box(0, 2.38, -0.75, 2.34, 3.35, 1.84, folha, 'body');
    h.pair(1.02, 0.57, -0.28, 1.44, 1.14, 2.22, laranja, 'limb');
    h.pair(2.00, 4.00, -0.49, 1.38, 2.16, 1.80, pele, 'limb');
    h.pair(2.26, 4.01, -1.24, 1.19, 0.92, 1.03, laranja, 'limb');

    h.box(0, 6.37, -0.25, 5.14, 3.88, 3.92, folha, 'head');
    h.box(0, 7.55, -0.18, 3.86, 2.22, 3.48, folha, 'head');
    h.pair(2.62, 6.24, -0.02, 1.26, 1.70, 1.14, madeira, 'head');
    h.pair(2.65, 6.25, -0.62, 0.80, 1.06, 0.24, '#bc8750', 'head');
    h.pair(1.13, 6.35, -2.18, 1.96, 2.41, 0.46, mascara, 'head');
    h.pair(1.14, 6.47, -2.43, 1.15, 1.64, 0.29, '#fff5db', 'head');
    h.pair(1.11, 6.46, -2.59, 0.62, 1.09, 0.16, '#292a21', 'head');
    h.box(0, 5.94, -2.41, 1.48, 1.44, 1.12, laranja, 'head');

    // O galho atravessa o broto; as duas folhas sobem em degraus distintos.
    h.box(0, 8.44, 0.02, 3.64, 0.44, 0.60, madeira, 'head');
    h.box(-0.50, 8.93, 0.00, 1.50, 1.01, 1.06, '#a9db65', 'head');
    h.box(-1.04, 9.55, 0.07, 1.09, 0.86, 0.84, '#b4e372', 'head');
    h.box(0.57, 9.13, 0.05, 1.07, 1.54, 0.90, '#a3d45a', 'head');
    h.box(0.98, 9.99, 0.16, 0.72, 0.66, 0.62, '#b4e372', 'head');

    h.box(-0.68, 1.83, 2.32, 0.89, 0.95, 1.72, madeira, 'tail');
    h.box(-1.28, 1.84, 3.28, 1.26, 0.75, 1.10, madeira, 'tail');
    h.box(-1.79, 2.47, 3.55, 0.72, 1.32, 0.76, madeira, 'tail');
    h.box(-1.55, 3.07, 3.34, 0.90, 0.67, 0.68, madeira, 'tail');
  },
};

const THWACKEY: SpeciesArt = {
  build(h) {
    const lima = '#c3d76c';
    const rosto = '#e1e694';
    const marrom = '#554638';
    const galho = '#ac7948';
    const punhos = '#247e5d';
    const laranja = '#e77138';

    h.box(0, 3.48, 0.39, 3.48, 3.16, 2.79, lima, 'body');
    h.box(0, 6.00, 0.54, 2.55, 3.70, 2.58, lima, 'body');
    h.pair(1.32, 2.03, 0.53, 1.44, 2.74, 1.96, lima, 'limb');
    h.pair(1.83, 0.53, 0.00, 1.43, 1.06, 2.07, lima, 'limb');

    h.pair(1.56, 6.39, -0.84, 1.17, 2.12, 1.86, marrom, 'limb');
    h.pair(1.61, 5.63, -0.76, 1.16, 1.33, 1.74, marrom, 'limb');
    h.pair(1.19, 5.74, -1.49, 1.31, 1.06, 0.74, punhos, 'limb');
    h.pair(0.68, 6.27, -1.55, 0.90, 1.38, 0.77, laranja, 'limb');

    h.box(0, 8.85, 0.13, 3.91, 2.99, 3.18, lima, 'head');
    h.box(0, 8.77, -1.33, 3.29, 2.60, 0.69, rosto, 'head');
    h.pair(2.06, 8.80, 0.45, 1.11, 1.55, 1.23, lima, 'head');
    h.pair(2.16, 8.73, -0.10, 0.75, 1.00, 0.29, marrom, 'head');
    h.pair(0.94, 9.05, -1.70, 0.80, 0.74, 0.24, '#75562f', 'head');
    h.box(0, 8.34, -1.77, 1.46, 1.22, 1.00, laranja, 'head');

    h.box(-1.25, 10.37, 0.69, 2.81, 0.41, 0.60, galho, 'head');
    h.box(1.04, 10.54, 0.51, 2.30, 0.57, 0.61, galho, 'head');
    h.box(2.36, 10.94, 0.48, 1.06, 0.48, 0.60, galho, 'head');
    h.box(-0.12, 10.61, 0.09, 1.59, 1.29, 1.60, '#d4df76', 'head');
    h.box(-0.37, 9.89, -1.29, 1.05, 0.87, 0.64, '#d4df76', 'head');

    h.box(0, 3.38, 1.93, 1.00, 0.97, 1.18, marrom, 'tail');
    h.box(0, 4.13, 2.55, 0.77, 1.67, 0.83, marrom, 'tail');
  },
};

const RILLABOOM: SpeciesArt = {
  build(h) {
    const pelo = '#604a44';
    const sombra = '#483a35';
    const peito = '#afa085';
    const maos = '#968977';
    const juba = '#087b48';
    const folhas = '#31543a';
    const punhos = '#0d934d';

    h.box(0, 3.05, 0.59, 4.48, 3.81, 3.92, sombra, 'body');
    h.box(0, 5.73, 0.24, 6.13, 4.03, 4.34, pelo, 'body');
    h.pair(1.02, 5.83, -1.94, 1.86, 1.29, 1.05, peito, 'body');
    h.pair(1.27, 1.75, 0.66, 2.20, 3.08, 2.73, sombra, 'limb');
    h.pair(1.58, 0.54, 0.09, 1.95, 1.08, 2.92, maos, 'limb');

    // O apoio dos nós dos dedos mantém ombro, antebraço, folhas e mão solidários.
    h.pair(3.29, 5.57, 0.24, 2.23, 3.34, 2.97, pelo, 'body');
    h.pair(4.08, 2.96, -0.84, 2.40, 3.99, 3.11, pelo, 'body');
    h.pair(4.23, 1.59, -1.63, 2.76, 1.40, 3.31, punhos, 'body');
    h.pair(4.29, 0.78, -2.03, 2.37, 1.56, 2.76, maos, 'body');

    h.box(0, 7.96, 1.33, 6.48, 2.83, 3.59, folhas, 'body');
    h.box(0, 6.27, 2.08, 4.63, 2.20, 3.76, juba, 'body');
    h.box(0, 8.01, -0.80, 4.03, 3.09, 3.31, pelo, 'head');
    h.box(0, 8.96, -0.34, 5.13, 2.23, 3.90, juba, 'head');
    h.pair(2.47, 8.07, -0.85, 1.66, 2.10, 2.92, juba, 'head');
    h.box(0, 9.83, -0.12, 4.23, 1.52, 2.94, '#119454', 'head');
    h.box(0, 10.44, -0.30, 1.68, 1.45, 2.49, '#119454', 'head');
    h.box(0, 9.15, -2.22, 1.12, 1.93, 1.16, '#119454', 'head');
    h.pair(0.88, 8.50, -2.43, 1.05, 0.69, 0.45, peito, 'head');
    h.pair(0.71, 8.30, -2.72, 0.63, 0.29, 0.19, '#372d25', 'head');
    h.box(0, 7.82, -2.63, 1.38, 0.91, 0.99, '#e3673b', 'head');
  },
};

const SCORBUNNY: SpeciesArt = {
  build(h) {
    const branco = '#f8f6ed';
    const laranja = '#ec6831';
    const ouro = '#f3c76e';
    const vermelho = '#b74f32';

    h.box(0, 3.07, 0.09, 2.54, 3.00, 2.13, branco, 'body');
    h.box(0, 4.29, 0.04, 2.01, 1.24, 1.86, branco, 'body');
    h.box(0, 4.41, -1.00, 1.10, 0.51, 0.55, laranja, 'body');
    h.box(0, 2.26, 1.49, 1.21, 1.14, 1.20, branco, 'tail');

    h.pair(0.90, 1.48, 0.15, 0.88, 2.98, 1.34, branco, 'limb');
    h.pair(1.02, 0.46, -0.39, 1.19, 0.92, 2.09, branco, 'limb');
    h.pair(1.02, 0.37, -1.38, 1.20, 0.73, 0.74, laranja, 'limb');
    h.pair(1.45, 4.28, -0.07, 1.52, 0.96, 1.47, branco, 'limb');

    h.box(0, 5.79, -0.23, 3.59, 2.82, 2.92, branco, 'head');
    h.pair(1.83, 5.49, -0.49, 1.11, 0.89, 1.89, branco, 'head');
    h.pair(0.99, 5.83, -1.71, 0.54, 0.79, 0.26, '#553c32', 'head');
    h.pair(0.99, 5.66, -1.87, 0.45, 0.32, 0.13, laranja, 'head');
    h.box(0, 5.98, -1.82, 1.17, 0.50, 0.43, ouro, 'head');
    h.box(0, 5.18, -1.72, 1.36, 0.72, 0.63, '#632d3b', 'head');
    h.box(0, 5.43, -2.02, 0.63, 0.27, 0.18, branco, 'head');

    h.pair(0.78, 8.11, 0.04, 1.19, 3.04, 0.97, branco, 'head');
    h.pair(0.98, 8.41, -0.43, 0.52, 1.63, 0.23, ouro, 'head');
    h.pair(1.19, 9.78, 0.10, 1.26, 1.58, 0.91, laranja, 'head');
    h.pair(1.55, 10.63, 0.17, 0.72, 0.64, 0.69, vermelho, 'head');
  },
};

const RABOOT: SpeciesArt = {
  build(h) {
    const cinza = '#e7e5df';
    const sombra = '#c9c6c2';
    const gola = '#e34f24';
    const escuro = '#3e3d45';
    const biqueira = '#af4630';
    const amarelo = '#f4cd54';

    h.box(0, 3.90, 0.16, 3.58, 3.99, 2.69, escuro, 'body');
    h.box(0, 5.66, -0.06, 3.09, 2.36, 2.69, gola, 'body');
    h.box(0, 3.34, 1.65, 1.22, 1.01, 1.10, escuro, 'tail');
    h.pair(1.03, 1.66, 0.06, 1.19, 3.29, 1.56, escuro, 'limb');
    h.pair(1.14, 0.53, -0.54, 1.63, 1.06, 2.45, escuro, 'limb');
    h.pair(1.14, 0.52, -1.50, 1.67, 0.97, 0.97, biqueira, 'limb');

    h.pair(1.89, 5.51, -0.19, 1.09, 2.41, 1.50, gola, 'limb');
    h.pair(1.96, 4.65, -0.67, 1.12, 1.06, 1.45, cinza, 'limb');

    h.box(0, 8.00, -0.13, 3.70, 3.52, 3.17, cinza, 'head');
    h.box(0, 9.44, 0.25, 3.08, 1.68, 2.83, cinza, 'head');
    h.box(0, 8.58, -1.68, 2.99, 0.57, 0.34, amarelo, 'head');
    h.pair(0.97, 7.95, -1.75, 0.92, 0.89, 0.27, '#fff9e6', 'head');
    h.pair(0.96, 7.96, -1.91, 0.56, 0.72, 0.14, '#bd572f', 'head');
    h.box(0, 7.05, -0.59, 3.73, 1.07, 2.87, gola, 'head');
    h.box(0, 6.60, -0.83, 2.89, 0.93, 2.39, gola, 'head');

    h.pair(1.73, 8.62, 0.12, 1.31, 1.22, 1.92, cinza, 'head');
    h.pair(2.10, 7.78, 1.15, 1.26, 1.86, 1.77, cinza, 'head');
    h.pair(2.56, 6.57, 1.86, 0.88, 1.54, 1.34, sombra, 'head');
    h.box(-0.45, 10.20, 0.90, 2.08, 1.11, 1.77, cinza, 'head');
    h.box(0.40, 10.71, 1.32, 1.39, 0.97, 1.40, cinza, 'head');
  },
};

const CINDERACE: SpeciesArt = {
  build(h) {
    const branco = '#f2f4ee';
    const brasa = '#e55d28';
    const escuro = '#223d58';
    const ouro = '#f7cb4f';

    h.box(0, 4.25, 0.16, 2.99, 1.99, 2.36, brasa, 'body');
    h.box(0, 5.87, 0.15, 2.03, 2.96, 2.03, escuro, 'body');
    h.box(0, 6.83, 0.15, 3.01, 1.24, 1.97, branco, 'body');
    h.box(0, 4.73, -1.05, 2.91, 0.48, 0.47, ouro, 'body');
    h.box(0, 4.49, 1.52, 1.02, 0.98, 1.02, branco, 'tail');

    h.pair(0.97, 3.26, 0.15, 1.22, 2.47, 1.75, brasa, 'limb');
    h.pair(1.10, 1.53, 0.12, 0.91, 2.12, 1.16, escuro, 'limb');
    h.pair(1.10, 0.43, -0.41, 1.09, 0.86, 1.73, escuro, 'limb');
    h.pair(1.10, 0.34, -1.13, 1.13, 0.67, 0.97, brasa, 'limb');
    h.pair(1.73, 6.23, 0.03, 0.93, 2.12, 1.00, branco, 'limb');

    h.box(0, 8.34, -0.36, 3.28, 2.63, 2.99, branco, 'head');
    h.pair(1.75, 8.29, -0.65, 1.20, 0.84, 1.92, branco, 'head');
    h.pair(0.75, 8.33, -1.86, 1.17, 0.86, 0.61, escuro, 'head');
    h.box(0, 7.96, -1.84, 1.15, 1.00, 0.66, escuro, 'head');
    h.pair(0.78, 8.60, -2.16, 0.74, 0.45, 0.19, '#eab279', 'head');
    h.box(0, 8.10, -2.15, 0.65, 0.42, 0.67, branco, 'head');

    h.pair(0.96, 10.39, 0.04, 1.11, 2.60, 1.08, branco, 'head');
    h.pair(1.34, 11.84, 0.26, 0.77, 1.63, 0.80, branco, 'head');
    h.box(0, 9.53, -1.40, 1.35, 1.45, 1.35, brasa, 'head');
    h.box(0, 10.76, -1.03, 0.89, 1.74, 1.10, brasa, 'head');
  },
};

const SOBBLE: SpeciesArt = {
  build(h) {
    const azul = '#7cc5db';
    const claro = '#b8e3e9';
    const fundo = '#27608b';
    const crista = '#f5d960';

    h.box(0, 1.67, 0.49, 2.64, 2.72, 2.49, azul, 'body');
    h.box(0, 1.67, -0.69, 1.56, 1.97, 0.75, claro, 'body');
    h.pair(1.06, 0.72, 0.08, 1.15, 1.43, 1.61, azul, 'limb');
    h.pair(1.37, 0.27, -0.48, 1.10, 0.53, 1.75, azul, 'limb');
    // Os braços finos se fecham junto aos pés, na pose agachada.
    h.pair(1.42, 1.94, -0.64, 0.71, 1.77, 0.88, azul, 'body');
    h.pair(1.09, 1.24, -0.94, 0.80, 0.62, 0.81, '#63aac8', 'body');

    h.box(0, 4.71, -0.90, 4.52, 3.55, 3.44, azul, 'head');
    h.box(0, 5.96, -0.80, 3.66, 2.01, 3.04, azul, 'head');
    h.box(0, 4.26, -2.58, 3.16, 2.20, 0.66, claro, 'head');
    h.pair(1.09, 5.16, -2.72, 0.99, 1.73, 0.46, '#f8f8e9', 'head');
    h.pair(1.08, 5.14, -2.97, 0.54, 1.19, 0.24, fundo, 'head');
    h.pair(1.71, 4.09, -2.54, 0.67, 0.65, 0.51, fundo, 'head');
    h.box(0, 3.79, -2.94, 1.50, 0.68, 0.51, '#6c4757', 'head');
    h.box(0.10, 3.69, -3.19, 0.77, 0.33, 0.18, '#b27d88', 'head');

    h.box(-0.15, 7.31, -0.66, 0.71, 1.40, 0.78, crista, 'head');
    h.box(0.06, 8.28, -0.34, 1.12, 1.54, 1.00, crista, 'head');
    h.box(0.31, 9.18, 0.13, 0.91, 0.93, 1.14, crista, 'head');
    h.box(0.52, 7.71, 0.00, 1.23, 0.58, 0.82, crista, 'head');

    h.box(0.48, 1.67, 2.04, 1.63, 1.34, 1.66, '#63aac8', 'tail');
    h.box(0.84, 2.35, 2.97, 2.20, 1.33, 1.74, '#63aac8', 'tail');
    h.box(1.06, 3.43, 3.34, 2.31, 1.34, 1.51, azul, 'tail');
    h.box(0.93, 4.21, 2.80, 1.90, 0.98, 1.63, azul, 'tail');
    h.box(0.54, 3.52, 2.13, 1.24, 1.23, 1.10, fundo, 'tail');
  },
};

const DRIZZILE: SpeciesArt = {
  build(h) {
    const azul = '#489ab6';
    const fundo = '#246388';
    const franja = '#9377ad';
    const lima = '#b0c968';
    const peito = '#eef1da';

    h.box(0, 3.25, 0.51, 2.88, 3.00, 2.57, azul, 'body');
    h.box(0, 5.41, -0.07, 1.73, 3.11, 1.80, azul, 'body');
    h.box(0, 3.65, -0.72, 1.85, 2.33, 1.14, peito, 'body');
    h.box(0, 4.75, -0.78, 1.29, 1.05, 0.86, peito, 'body');

    h.pair(1.34, 2.62, 0.53, 1.85, 1.81, 1.91, azul, 'limb');
    h.pair(2.10, 1.44, 0.47, 1.20, 1.78, 1.35, azul, 'limb');
    h.pair(2.35, 0.45, 0.21, 1.63, 0.90, 1.88, lima, 'limb');
    h.box(-1.76, 5.72, -0.71, 2.65, 0.66, 0.85, azul, 'limb');
    h.box(-3.06, 5.38, -0.87, 1.16, 1.03, 1.06, lima, 'limb');
    h.box(1.68, 5.20, 0.03, 2.46, 0.75, 0.86, azul, 'limb');
    h.box(2.84, 4.72, -0.10, 1.22, 1.13, 1.04, lima, 'limb');

    h.box(0.10, 7.61, -0.95, 3.47, 2.94, 3.41, azul, 'head');
    h.box(-0.14, 6.77, -2.44, 2.71, 1.06, 1.87, azul, 'head');
    h.pair(1.00, 7.78, -2.57, 0.98, 1.21, 0.52, peito, 'head');
    h.pair(1.00, 8.00, -2.87, 0.97, 0.77, 0.23, lima, 'head');
    h.box(-0.96, 8.45, -2.34, 1.52, 1.33, 1.29, franja, 'head');
    h.box(-1.43, 7.91, -2.63, 0.82, 1.25, 0.89, franja, 'head');
    h.box(-0.38, 9.22, -1.28, 0.98, 1.16, 1.18, fundo, 'head');
    h.box(-0.51, 10.00, -1.10, 0.61, 0.83, 0.77, fundo, 'head');
    h.box(-0.28, 10.53, -0.96, 0.44, 0.53, 0.54, fundo, 'head');

    h.box(0.35, 2.97, 2.02, 1.29, 1.16, 1.74, azul, 'tail');
    h.box(1.01, 3.48, 3.07, 1.49, 1.26, 1.42, azul, 'tail');
    h.box(1.35, 4.43, 3.49, 1.38, 1.68, 1.10, azul, 'tail');
    h.box(1.18, 5.43, 3.21, 1.53, 1.09, 1.30, azul, 'tail');
    h.box(0.86, 5.07, 2.69, 0.96, 0.87, 0.79, fundo, 'tail');
  },
};

const INTELEON: SpeciesArt = {
  build(h) {
    const azul = '#55a9cd';
    const dorso = '#2c789d';
    const escuro = '#343b4b';
    const ouro = '#e4d96e';
    const peito = '#f7f0cc';

    h.box(0, 5.22, 0.43, 1.54, 3.30, 1.64, dorso, 'body');
    h.box(0, 7.25, 0.25, 1.69, 2.25, 1.48, azul, 'body');
    h.box(0, 8.38, -0.05, 1.25, 2.13, 1.41, azul, 'body');
    h.box(0, 7.11, -0.53, 0.77, 2.26, 0.53, peito, 'body');
    h.box(0, 7.55, 1.02, 2.36, 2.32, 1.28, ouro, 'body');
    h.box(0, 5.56, 1.46, 1.50, 3.23, 1.19, ouro, 'body');

    h.pair(0.71, 2.87, 0.35, 0.74, 4.92, 1.19, escuro, 'limb');
    h.pair(0.86, 0.33, -0.40, 1.03, 0.66, 2.04, escuro, 'limb');
    // O gesto da mão fica com o tronco, em vez de girar pela ponta do dedo.
    h.box(-1.28, 7.41, -0.07, 1.77, 0.65, 0.81, azul, 'body');
    h.box(-2.01, 8.09, -0.23, 0.66, 1.92, 0.76, escuro, 'body');
    h.box(-2.15, 9.20, -0.32, 0.38, 1.01, 0.51, escuro, 'body');
    h.box(1.24, 7.15, -0.01, 1.65, 0.66, 0.78, azul, 'body');
    h.box(1.87, 6.51, -0.24, 0.73, 1.57, 0.78, escuro, 'body');

    h.box(0, 9.97, -0.56, 1.92, 1.64, 1.90, azul, 'head');
    h.box(0, 9.54, -1.53, 1.23, 0.63, 1.75, azul, 'head');
    h.pair(0.60, 10.13, -1.56, 0.70, 0.77, 0.61, ouro, 'head');
    h.pair(0.56, 10.08, -1.91, 0.27, 0.40, 0.20, escuro, 'head');
    h.box(0, 10.66, 0.30, 1.21, 1.71, 1.62, ouro, 'head');
    h.box(0, 11.86, 0.96, 0.87, 1.71, 1.25, ouro, 'head');

    // A raiz entra no quadril; a curva desce até o nível dos pés e retorna.
    h.box(0.28, 4.16, 1.49, 0.78, 2.25, 1.32, dorso, 'tail');
    h.box(0.51, 2.37, 1.85, 0.65, 1.88, 1.16, azul, 'tail');
    h.box(0.91, 1.28, 2.25, 0.75, 1.13, 1.00, azul, 'tail');
    h.box(1.71, 0.91, 2.57, 1.33, 0.64, 0.76, azul, 'tail');
    h.box(2.34, 2.10, 2.82, 0.58, 2.88, 0.62, azul, 'tail');
    h.box(2.54, 4.46, 3.09, 0.46, 2.37, 0.55, azul, 'tail');
    h.box(2.30, 5.83, 3.34, 0.58, 0.76, 0.48, azul, 'tail');
  },
};

const NICKIT: SpeciesArt = {
  build(h) {
    const laranja = '#bd5a38';
    const laranjaEsc = '#984428';
    const mascara = '#3a2c2a';
    const escuro = '#202010';
    const marrom = '#804040';
    const branco = '#f6f0e4';
    const iris = '#f0dc50';

    // Corpo telha com peito branco e patas pretas finas (LDM/RDM, minY = 0):
    h.box(0, 0.36, 0.05, 0.42, 0.28, 0.54, laranja, 'body');
    h.box(0, 0.32, -0.16, 0.20, 0.20, 0.20, branco, 'body');
    h.pair(0.16, 0.14, -0.08, 0.14, 0.28, 0.18, escuro, 'limb');
    h.pair(0.16, 0.14, 0.12, 0.14, 0.28, 0.18, escuro, 'limb');

    // Cauda imensa arredondada laranja atrás com bordas pretas em tufos (marca nº1 da Nickit!):
    h.box(0, 0.48, 0.38, 0.38, 0.30, 0.30, laranja, 'tail');
    h.box(0, 0.62, 0.62, 0.72, 0.52, 0.40, laranja, 'tail');          // globo caudal largo
    h.box(0, 0.42, 0.72, 0.68, 0.16, 0.30, escuro, 'tail');           // base preta da cauda
    h.pair(0.32, 0.30, 0.76, 0.19, 0.20, 0.22, escuro, 'tail');       // tufos pretos apontando para baixo nos cantos

    // Cabeça castanho-laranja redonda com máscara preta inclinada só nos olhos (não cobre o focinho!):
    h.box(0, 0.64, -0.26, 0.50, 0.34, 0.42, laranja, 'head');         // x ±0,25, y 0,47..0,81
    // Máscara preta em "bandit" ao redor dos olhos (deixando a parte inferior laranja para o focinho!):
    h.box(0, 0.70, -0.44, 0.42, 0.16, 0.12, mascara, 'head');         // y 0,62..0,78, z -0,50..-0,38 (ov cabeça frente -0,47 = -0,38 - (-0,47) = 0,09 EXATO!)
    // Olhos amarelos afiados grandes sobre a máscara:
    h.pair(0.13, 0.70, -0.48, 0.13, 0.12, 0.10, iris, 'head');        // olho amarelo (z -0,53..-0,43 vs máscara -0,50..-0,38 → ov Z = -0,43 - (-0,50) = 0,07 EXATO, frente -0,53!)
    h.pair(0.13, 0.70, -0.51, 0.06, 0.10, 0.08, escuro, 'head');      // pupila estreita vertical (frente -0,55 < olho -0,53!)
    h.pair(0.13, 0.79, -0.46, 0.16, 0.06, 0.12, escuro, 'head');      // sobrancelha/canto da máscara inclinada (y 0,76..0,82 — olho vai até 0,76, frente sobrancelha -0,52 > olho frente -0,53: olho continua por cima!)

    // Focinho pontiagudo laranja na frente abaixo dos olhos (NÃO creme grande — era isso que virava Litleo!) com nariz preto pequeno:
    h.box(0, 0.54, -0.50, 0.22, 0.14, 0.16, laranja, 'head');         // focinho y 0,47..0,61, z -0,58..-0,42 (ov cabeça -0,47 Z = 0,05... cabeça z -0,47..-0,05: focinho z -0,58..-0,42 ∩ cabeça = 0,05 EXATO, Y focinho 0,47..0,61 ∩ cabeça 0,47..0,81 = 0,14! Frente focinho -0,58 < máscara -0,50 — focinho y máx 0,61 < máscara mín 0,62, então não encosta na máscara!)
    h.box(0, 0.53, -0.57, 0.10, 0.08, 0.10, escuro, 'head');          // nariz preto pontiagudo (z -0,62..-0,52: ov focinho -0,58 = -0,52 - (-0,58) = 0,06 EXATO, frente -0,62!)
    // Três pintinhas brancas de bochecha de cada lado (marca oficial da Nickit — y = 0,55, nas bochechas fora do focinho!):
    h.pair(0.18, 0.55, -0.46, 0.06, 0.05, 0.08, branco, 'head');      // pintinha lateral (ov cabeça frente -0,47? pintinha z -0,50..-0,42 → ov cabeça Z = -0,42 - (-0,47) = 0,05 EXATO, frente pintinha -0,50!)

    // Duas orelhas ENORMES pontudas PRETAS com interior marrom-castanho subindo alto (maxY = 0,99 EXATO!):
    h.pair(0.19, 0.83, -0.24, 0.22, 0.26, 0.22, escuro, 'head');
    h.pair(0.21, 0.94, -0.24, 0.12, 0.10, 0.16, escuro, 'head');
    h.pair(0.19, 0.84, -0.33, 0.12, 0.14, 0.10, marrom, 'head');      // interior marrom da orelha na face frontal (z -0,38..-0,28 vs base orelha z -0,35..-0,13 → ov Z = 0,07 EXATO, frente interior -0,38!)
  },
};

const THIEVUL: SpeciesArt = {
  build(h) {
    const laranja = '#b05030';
    const mascara = '#2c2220';
    const preto = '#202010';
    const escuro = '#302820';
    const branco = '#e0e0e0';
    const iris = '#f0dc82';

    // Raposa esguia de patas longas e finas, quartos traseiros largos e peito branco.
    h.box(0, 0.78, 0.02, 0.46, 0.52, 0.86, laranja, 'body');
    h.box(0, 0.96, -0.36, 0.42, 0.56, 0.40, laranja, 'body');
    h.box(0, 1.02, -0.58, 0.34, 0.44, 0.16, branco, 'body');
    h.pair(0.40, 0.68, 0.12, 0.46, 0.30, 0.34, laranja, 'body');
    h.pair(0.24, 0.31, -0.16, 0.16, 0.62, 0.22, preto, 'limb');
    h.pair(0.24, 0.31, 0.12, 0.16, 0.62, 0.22, preto, 'limb');

    // Cauda comprida laranja com ponta branca.
    h.box(0.14, 0.86, 0.56, 0.32, 0.32, 0.36, laranja, 'tail');
    h.box(0.32, 0.88, 0.84, 0.40, 0.36, 0.36, laranja, 'tail');
    h.box(0.40, 0.86, 1.12, 0.30, 0.30, 0.32, branco, 'tail');

    // Balaclava preta envolvendo a cabeça até a ponta no queixo, focinho comprido.
    h.box(0, 1.30, -0.64, 0.44, 0.34, 0.42, laranja, 'head');
    h.pair(0.12, 1.31, -0.81, 0.20, 0.20, 0.14, mascara, 'head');
    h.box(0, 1.28, -0.83, 0.10, 0.16, 0.14, mascara, 'head');
    h.box(0, 1.10, -0.80, 0.30, 0.22, 0.20, mascara, 'head');
    
    h.box(0, 1.16, -0.92, 0.24, 0.14, 0.30, laranja, 'head');
    h.box(0, 1.19, -1.08, 0.12, 0.10, 0.16, preto, 'head');
    h.pair(0.12, 1.32, -0.88, 0.12, 0.12, 0.14, iris, 'head');
    h.pair(0.12, 1.32, -0.95, 0.08, 0.10, 0.14, preto, 'head');

    h.pair(0.26, 1.38, -0.70, 0.12, 0.10, 0.18, mascara, 'head');
    // Grandes orelhas pontudas de pontas pretas.
    h.pair(0.20, 1.48, -0.60, 0.20, 0.28, 0.22, preto, 'head');
    h.pair(0.20, 1.54, -0.60, 0.12, 0.12, 0.18, preto, 'head');
  },
};

const YAMPER: SpeciesArt = {
  build(h) {
    const amarelo = '#f0e060';
    const amareloClaro = '#f6ea74';
    const caramelo = '#cfa878';
    const carameloEsc = '#a08060';
    const orelhaClara = '#f2e69a';
    const cremeClaro = '#f6f2de';
    const branco = '#f8f6ea';
    const iris = '#faf4d8';
    const preto = '#201c1c';
    const boca = '#4a2628';
    const lingua = '#f07890';

    // Corgi gordinho: dorso caramelo, enorme gola peitoral limão e patinhas curtas.
    h.box(0, 0.34, 0.08, 0.60, 0.44, 0.62, caramelo, 'body');
    h.box(0, 0.32, -0.26, 0.88, 0.38, 0.34, amarelo, 'body');
    h.box(0, 0.52, -0.28, 0.74, 0.26, 0.32, amareloClaro, 'body');
    h.pair(0.22, 0.10, -0.10, 0.18, 0.20, 0.22, cremeClaro, 'limb');
    h.pair(0.24, 0.10, 0.10, 0.20, 0.20, 0.22, cremeClaro, 'limb');

    // Rabinho curto marrom com ponta amarela.
    h.box(0, 0.50, 0.42, 0.18, 0.20, 0.22, carameloEsc, 'tail');
    h.box(0, 0.62, 0.54, 0.16, 0.16, 0.16, amarelo, 'tail');

    // Cabeçona amarela, listra clara, bochechas e língua rosa pendurada.
    h.box(0, 0.69, -0.28, 0.58, 0.34, 0.44, amarelo, 'head');
    h.box(0, 0.74, -0.49, 0.12, 0.22, 0.12, branco, 'head');
    h.pair(0.26, 0.62, -0.46, 0.16, 0.18, 0.16, amareloClaro, 'head');
    h.pair(0.13, 0.71, -0.51, 0.12, 0.14, 0.14, iris, 'head');
    h.pair(0.13, 0.71, -0.58, 0.08, 0.10, 0.14, preto, 'head');
    h.box(0, 0.56, -0.54, 0.30, 0.16, 0.20, cremeClaro, 'head');
    h.box(0, 0.59, -0.65, 0.12, 0.10, 0.14, preto, 'head');
    h.box(0, 0.51, -0.64, 0.20, 0.12, 0.12, boca, 'head');
    h.box(0, 0.45, -0.69, 0.12, 0.14, 0.10, lingua, 'head');

    // Orelhas grandes abertas caramelo com interior claro.
    h.pair(0.31, 0.84, -0.24, 0.26, 0.24, 0.20, carameloEsc, 'head');
    h.pair(0.35, 0.98, -0.24, 0.18, 0.16, 0.16, carameloEsc, 'head');
    h.pair(0.31, 0.84, -0.33, 0.12, 0.14, 0.10, orelhaClara, 'head');
  },
};

const BOLTUND: SpeciesArt = {
  build(h) {
    const amarelo = '#f0d040';
    const amareloCl = '#f8e470';
    const olivaEsc = '#586456';      // manto cinza-verde-oliva escuro da arte oficial moderna do Boltund (NÃO preto puro!)
    const olivaMed = '#6e7a68';
    const branco = '#f6f8ec';
    const rosa = '#e86068';
    const olho = '#3c4828';

    // Corpo esbelto amarelo com manto cinza-oliva nas costas (longo e musculoso de galgo):
    h.box(0, 0.78, 0.10, 0.60, 0.44, 0.84, amarelo, 'body');          // x ±0,30, y 0,56..1,00, z -0,32..0,52
    h.box(0, 0.92, 0.22, 0.62, 0.26, 0.72, olivaEsc, 'body');         // capa cinza-oliva no dorso (y 0,81..1,03)
    // Picos/penas amarelas nas costas (a barbatana elétrica do lombo):

    // Quatro pernas longas esguias: tronco inferior oliva-escuro com anel amarelo e pata BRANCA/amarronzada na frente (LDM/RDM, centro y < 0.650, minY = 0):
    // Traseiras:
    h.pair(0.22, 0.34, 0.34, 0.16, 0.68, 0.20, olivaEsc, 'limb');     // y 0..0,68 (centro y 0,34 < 0,65 OK, minY = 0!)
    // Dianteiras (4 caixas extras em limb mas todas no mesmo cluster LDM/RDM! cx = ±0,20, mesmo eixo X que as traseiras — separem em z mas o cluster LDM agrupa por X como já verificamos em Mudbray/Mudsdale):
    h.pair(0.20, 0.34, -0.24, 0.15, 0.68, 0.18, olivaEsc, 'limb');    // canela dianteira y 0..0,60
    h.pair(0.20, 0.52, -0.24, 0.17, 0.10, 0.20, amarelo, 'limb');     // anel amarelo acima do pulso (y 0,47..0,57)
    h.pair(0.20, 0.08, -0.30, 0.18, 0.16, 0.22, branco, 'limb');      // patas dianteiras brancas (minY = 0, ov canela Y 0,16!)

    h.pair(0.46, 1.04, 0.30, 0.43, 0.22, 0.28, amarelo, 'body');      // tufos elétricos amarelos laterais do lombo x 0,245..0,675 (maxX = ±0,675 EXATO, ov dorso x ±0,31 = 0,065 EXATO, Y [0,93..1,15] ∩ dorso [0,79..1,05] = 0,12, Z ok!)
    h.pair(0.54, 1.16, 0.32, 0.27, 0.14, 0.20, olivaEsc, 'body');     // pontas escuras dos tufos (x 0,405..0,675, y 1,09..1,23 — ov tufo amarelo (até 1,15) = 0,06 EXATO!)

    // Cauda fina amarela erguendo-se (`tail`):
    h.box(0, 0.96, 0.58, 0.12, 0.12, 0.28, amarelo, 'tail');
    h.box(0, 1.04, 0.68, 0.10, 0.16, 0.22, amareloCl, 'tail');

    // Cabeça amarela de galgo com focinho longo claro, olhos âmbar laterais e ORELHAS AMARELAS INCLINADAS (não blocos pretos!):
    h.box(0, 1.24, -0.32, 0.44, 0.40, 0.42, amarelo, 'head');         // cabeça y 1,06..1,42, x ±0,22, z -0,53..-0,11 (ov tronco z -0,32..0,52 = -0,11 - (-0,32) = 0,21 EXATO, Y [1,06..1,00]? tronco vai até 1,00 e cabeça mín 1,06 → GAP em Y com tronco! Mas peito/pescoço: ponho box pescoço `h.box(0, 1.04, -0.20, 0.36, 0.22, 0.32, amarelo, 'body')` → y 0,93..1,15: ov tronco (até 1,00) Y = 0,07 EXATO, ov cabeça (1,06..1,42) Y = 0,09 EXATO!)
    h.box(0, 1.06, -0.20, 0.34, 0.24, 0.34, amarelo, 'body');
    // Faixa branca na face/pescoço (marca branca do focinho do Boltund):
    h.box(0, 1.16, -0.50, 0.36, 0.20, 0.12, branco, 'head');          // y 1,06..1,26, z -0,56..-0,44 (ov cabeça -0,53 = 0,09 EXATO)
    // Focinho comprido creme-branco pontiagudo com nariz preto na ponta (ABAIXO dos olhos!):
    h.box(0, 1.12, -0.58, 0.24, 0.14, 0.24, branco, 'head');          // focinho y 1,05..1,19, z -0,73..-0,51 (ov cabeça -0,53: z -0,73..-0,51 ∩ cabeça -0,53..-0,11 = 0,02... focinho `z=-0.58 d=0.24` → -0,70..-0,46: ov cabeça (-0,53) = 0,07 EXATO, frente -0,70! E olho fica acima em y ≥ 1,26!)
    h.box(0, 1.13, -0.67, 0.14, 0.10, 0.10, '#202620', 'head');       // nariz preto pequeno na ponta (y 1,08..1,18, z -0,74..-0,64: ov focinho (-0,70..-0,46) = -0,64 - (-0,70) = 0,06 EXATO, frente -0,74!)

    // Olhos amarelos-âmbar grandes com pupila escura nos cantos da face (y 1,28 — muito acima do focinho máx 1,19!):
    h.pair(0.13, 1.29, -0.52, 0.13, 0.14, 0.10, '#f8e878', 'head');   // olho (y 1,22..1,36, z -0,57..-0,47: ov cabeça -0,53 = -0,47 - (-0,53) = 0,06 EXATO, frente -0,57! Borda y mín 1,22 > focinho máx 1,19 — sem tocar focinho!)
    h.pair(0.13, 1.29, -0.55, 0.07, 0.10, 0.10, olho, 'head');        // pupila (z -0,60..-0,50: ov olho -0,57 = 0,07 EXATO, frente -0,60!)

    // Topete amarelo escuro/laranja leve no topo + duas ORELHAS AMARELAS com base oliva apontando para trás e para fora (SEM blocos pretos em T!):
    h.box(0, 1.46, -0.28, 0.28, 0.18, 0.26, amarelo, 'head');
    h.pair(0.22, 1.49, -0.26, 0.16, 0.24, 0.24, amarelo, 'head');
    h.pair(0.28, 1.63, -0.20, 0.12, 0.16, 0.20, olivaEsc, 'head');
  },
};

export const ART_B26: Readonly<Record<number, SpeciesArt>> = {
  810: GROOKEY,
  811: THWACKEY,
  812: RILLABOOM,
  813: SCORBUNNY,
  814: RABOOT,
  815: CINDERACE,
  816: SOBBLE,
  817: DRIZZILE,
  818: INTELEON,
  827: NICKIT,
  828: THIEVUL,
  835: YAMPER,
  836: BOLTUND,
};
