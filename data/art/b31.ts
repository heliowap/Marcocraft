// Arte voxel autoral do lote B31 (#0966–#0995).
// Y-up, frente em -Z, X à direita visto de frente.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

const GREAVARD: SpeciesArt = {
  build(h) {

    const pelo = '#98aec4';
    const peloEsc = '#748aa4';
    const peloCl = '#d0dce8';
    const bocaEsc = '#4a2428';
    const bocaVerm = '#a44440';
    const preto = '#242830';

    h.pair(0.20, 0.12, -0.06, 0.18, 0.24, 0.24, peloEsc, 'limb');
    h.pair(0.20, 0.12, 0.20, 0.18, 0.24, 0.22, peloEsc, 'limb');
    h.box(0, 0.44, 0.06, 0.80, 0.52, 0.72, pelo, 'body');
    h.box(0, 0.26, -0.10, 0.84, 0.24, 0.68, peloEsc, 'body');
    h.pair(0.34, 0.34, -0.18, 0.22, 0.34, 0.36, peloCl, 'body');
    h.box(0, 0.58, 0.44, 0.16, 0.32, 0.20, pelo, 'tail');
    h.box(0, 0.78, 0.52, 0.14, 0.20, 0.16, peloCl, 'tail');
    h.box(0, 0.74, -0.32, 0.62, 0.46, 0.46, pelo, 'head');
    h.pair(0.14, 0.83, -0.52, 0.08, 0.07, 0.10, preto, 'head');
    h.box(0, 0.70, -0.56, 0.22, 0.12, 0.14, '#384858', 'head');
    h.box(0, 0.54, -0.54, 0.46, 0.16, 0.12, bocaEsc, 'head');
    h.box(0, 0.54, -0.58, 0.34, 0.12, 0.10, bocaVerm, 'head');
    h.pair(0.34, 0.66, -0.42, 0.24, 0.36, 0.26, peloCl, 'head');
    h.box(0, 0.98, -0.24, 0.30, 0.14, 0.26, '#f4f4f0', 'head');
    h.box(0, 1.05, -0.24, 0.22, 0.12, 0.20, '#c898dc', 'head');
    h.box(0, 1.07, -0.31, 0.10, 0.08, 0.10, '#f8d860', 'head');
  },
};

const HOUNDSTONE: SpeciesArt = {
  build(h) {

    const pelo = '#a6a4c8';
    const peloEsc = '#7e7ca6';
    const peloBranco = '#e2e0ee';
    const lapide = '#8c8a96';
    const lapideEsc = '#6a6878';
    const bocaEsc = '#2c2a30';
    const preto = '#1e1e24';

    h.pair(0.28, 0.30, -0.16, 0.28, 0.60, 0.32, peloEsc, 'limb');
    h.pair(0.28, 0.30, 0.28, 0.28, 0.60, 0.32, peloEsc, 'limb');
    h.pair(0.28, 0.06, -0.30, 0.28, 0.12, 0.16, preto, 'limb');
    h.box(0, 0.92, 0.10, 1.04, 0.66, 0.96, pelo, 'body');
    h.pair(0.56, 0.72, 0.10, 0.23, 0.56, 0.90, peloBranco, 'body');
    h.box(0, 0.70, -0.26, 0.76, 0.52, 0.28, peloBranco, 'body');
    h.box(0, 1.06, 0.64, 0.16, 0.28, 0.24, peloEsc, 'tail');
    h.box(0, 1.24, 0.72, 0.14, 0.20, 0.16, pelo, 'tail');
    h.box(0, 1.06, -0.52, 0.58, 0.44, 0.44, pelo, 'head');
    h.pair(0.13, 1.20, -0.72, 0.09, 0.08, 0.10, preto, 'head');
    h.box(0, 0.90, -0.74, 0.44, 0.40, 0.22, peloBranco, 'head');
    h.box(0, 0.84, -0.82, 0.34, 0.14, 0.14, bocaEsc, 'head');
    h.pair(0.21, 0.92, -0.68, 0.14, 0.34, 0.16, peloBranco, 'head');
    h.box(0, 1.42, -0.44, 0.36, 0.44, 0.20, lapide, 'head');
    h.box(0, 1.65, -0.44, 0.28, 0.12, 0.18, lapideEsc, 'head');
    h.box(0, 1.44, -0.51, 0.22, 0.06, 0.08, lapideEsc, 'head');
    h.box(0, 1.34, -0.51, 0.22, 0.06, 0.08, lapideEsc, 'head');
  },
};

const CETODDLE: SpeciesArt = : {
    build(h) {
      const cream = '#f2eee8';
      const shade = '#d8cccc';
      const pink = '#e898bc';
      const pinkBright = '#ea86b4';
      const nosePink = '#e880b0';
      const mouthDark = '#302228';
      const tongue = '#ee9eb0';
      const dark = '#181418';

      // Corpo gordinho baixo.
      h.box(0, 0.48, 0.08, 0.78, 0.64, 0.76, cream, 'body');
      h.box(0, 0.22, 0.06, 0.70, 0.20, 0.68, shade, 'body');

      // Patas curtas (minY = 0, centros y = 0.11 < 0.471).
      h.pair(0.22, 0.11, -0.14, 0.16, 0.22, 0.20, cream, 'limb');
      h.pair(0.24, 0.11, 0.08, 0.16, 0.22, 0.20, shade, 'limb');

      // Caudinha com barbatanas.
      h.box(0, 0.52, 0.50, 0.16, 0.16, 0.20, cream, 'tail');
      h.box(0, 0.58, 0.60, 0.38, 0.10, 0.16, pink, 'tail');

      // Cabeça redonda simétrica com grandes barbatanas/orelhas laterais (largura ±0.505).
      h.box(0, 0.78, -0.24, 0.78, 0.56, 0.62, cream, 'head');
      h.pair(0.36, 0.64, -0.30, 0.16, 0.34, 0.44, cream, 'head');
      h.pair(0.40, 0.88, -0.20, 0.20, 0.20, 0.26, cream, 'head');
      h.pair(0.45, 0.98, -0.20, 0.11, 0.20, 0.20, pink, 'head');

      // Chifrinho branco na testa até maxY = 1.24 (bem acima dos olhos).
      h.box(0, 1.08, -0.24, 0.14, 0.16, 0.16, cream, 'head');
      h.box(0, 1.17, -0.24, 0.10, 0.14, 0.12, cream, 'head');

      // Olhos expressivos com aro rosa e pupilas pretas menores.
      h.pair(0.22, 0.80, -0.55, 0.16, 0.18, 0.14, pinkBright, 'head');
      h.pair(0.22, 0.80, -0.61, 0.10, 0.12, 0.12, dark, 'head');

      // Bochechas grandes rosas e narizinho rosa abaixo dos olhos.
      h.pair(0.26, 0.63, -0.55, 0.14, 0.10, 0.14, pinkBright, 'head');
      h.box(0, 0.68, -0.56, 0.12, 0.08, 0.14, nosePink, 'head');

      // Sorriso aberto escuro com língua rosa e queixo claro.
      h.box(0, 0.49, -0.54, 0.40, 0.24, 0.14, mouthDark, 'head');
      h.box(0, 0.45, -0.58, 0.28, 0.10, 0.10, tongue, 'head');
      h.box(0, 0.36, -0.46, 0.44, 0.14, 0.24, shade, 'head');
    },
  };

const CETITAN: SpeciesArt = {
  build(h) {

    const branco = '#e8ecee';
    const gelo = '#d4e2ea';
    const brancoCl = '#f8fcfe';
    const rosa = '#e06098';
    const olho = '#28242c';

    h.pair(0.32, 0.22, -0.16, 0.30, 0.44, 0.34, gelo, 'limb');
    h.pair(0.32, 0.22, 0.28, 0.30, 0.44, 0.34, gelo, 'limb');
    h.pair(0.32, 0.06, -0.26, 0.30, 0.12, 0.18, '#d898a8', 'limb');
    h.box(0, 0.86, 0.06, 1.16, 0.86, 1.02, branco, 'body');
    h.box(0, 1.26, 0.08, 0.96, 0.36, 0.86, gelo, 'body');
    h.box(0, 0.56, -0.42, 0.84, 0.36, 0.24, brancoCl, 'body');
    h.box(0, 1.50, 0.30, 0.34, 0.46, 0.32, brancoCl, 'body');
    h.box(0, 1.74, 0.36, 0.22, 0.14, 0.24, gelo, 'body');
    h.pair(0.50, 0.90, -0.08, 0.42, 0.22, 0.38, branco, 'body');
    h.pair(0.58, 0.86, -0.26, 0.26, 0.14, 0.14, '#c8889c', 'body');
    h.box(0, 0.90, 0.64, 0.28, 0.28, 0.26, gelo, 'tail');
    h.box(0, 1.04, 0.80, 0.62, 0.22, 0.14, '#d4b8c0', 'tail');
    h.box(0, 1.10, -0.46, 0.76, 0.50, 0.48, brancoCl, 'head');
    h.pair(0.18, 1.20, -0.66, 0.26, 0.30, 0.24, branco, 'head');
    h.pair(0.18, 1.34, -0.68, 0.18, 0.14, 0.16, brancoCl, 'head');
    h.pair(0.17, 1.20, -0.75, 0.12, 0.14, 0.10, '#c4d0d8', 'head');
    h.pair(0.37, 1.04, -0.67, 0.10, 0.15, 0.10, rosa, 'head');
    h.pair(0.37, 1.04, -0.70, 0.05, 0.09, 0.10, olho, 'head');
    h.box(0, 0.86, -0.68, 0.30, 0.10, 0.12, branco, 'head');
    h.box(0, 0.86, -0.70, 0.20, 0.06, 0.10, '#9c6878', 'head');
  },
};

export const ART_B31: Readonly<Record<number, SpeciesArt>> = {
  971: GREAVARD,
  972: HOUNDSTONE,
  974: CETODDLE,
  975: CETITAN,
};
