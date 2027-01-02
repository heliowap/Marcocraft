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

const CETODDLE: SpeciesArt = {
  build(h) {
    const branco = '#f4ecee';
    const brancoSombra = '#dcd0d6';
    const rosa = '#e8789c';
    const rosaCl = '#f8b4cc';
    const bocaEsc = '#603040';
    const olho = '#242028';

    // Patinhas curtas arredondadas (LDM/RDM, centro y < 0.471, minY = 0):
    h.pair(0.22, 0.16, -0.10, 0.22, 0.32, 0.28, brancoSombra, 'limb');
    h.pair(0.22, 0.16, 0.20, 0.22, 0.32, 0.28, brancoSombra, 'limb');

    // Corpo redondo gordinho branco-creme:
    h.box(0, 0.50, 0.04, 0.78, 0.50, 0.70, branco, 'body');           // y 0,25..0,75, x ±0,39

    // Nadadeiras laterais de baleia rosa-acinzentadas com pontas rosas (médias — não cobrem a cara):
    h.pair(0.41, 0.52, 0.02, 0.19, 0.16, 0.34, brancoSombra, 'body'); // maxX ±0,48? cx=0.40 w=0.16 → 0.32..0.48 EXATO (ov corpo x ±0,39 = 0,07 EXATO!)

    // Grande cabeça redonda branca com GRANDES BOCAS ABERTAS ROSADAS E BOCHECHAS ROXAS/ROSAS:
    h.box(0, 0.84, -0.24, 0.66, 0.54, 0.50, branco, 'head');          // cabeça y 0,55..1,05, x ±0,33, z -0,49..0,01
    // Orelhas/pequenas nadadeiras pontudas laterais da cabeça (com ponta rosa!):
    h.pair(0.34, 1.10, -0.22, 0.16, 0.20, 0.22, brancoSombra, 'head'); // maxX? 0.34+0.08=0.42 (body já dá ±0.48)
    h.pair(0.34, 1.18, -0.22, 0.10, 0.12, 0.16, rosa, 'head');        // pontas rosas nas orelhinhas

    // Olhões grandes redondos rosa-escuros e brilhantes na linha superior:
    h.pair(0.16, 0.88, -0.47, 0.18, 0.20, 0.10, rosaCl, 'head');
    h.pair(0.16, 0.88, -0.49, 0.12, 0.14, 0.10, olho, 'head');

    // Focinho/rosado de baleia e boca aberta enorme feliz com língua rosa (abaixo dos olhos!):
    h.box(0, 0.68, -0.50, 0.40, 0.22, 0.16, bocaEsc, 'head');         // cavidade boca y 0,55..0,77 (< olho mín 0,76? Ajusto olho para cy=0.88 h=0.16 → y 0,80..0,96: boca máx 0,77 < 0,80 EXATO!)
    h.box(0, 0.62, -0.56, 0.28, 0.12, 0.10, rosa, 'head');            // língua rosa na parte inferior da boca (y 0,54..0,66, z -0,61..-0,51 vs boca z -0,58..-0,42 → ov Z = -0,51 - (-0,58) = 0,07 EXATO, frente -0,61!)
    // Narizinho/bochecha rosa embaixo do focinho ou pontinho rosa entre os olhos (Cetoddle tem ponta de focinho rosada!):

    // Cauda de baleia com barbatanas rosa-pálidas (`tail`):
    h.box(0, 0.50, 0.44, 0.20, 0.20, 0.24, brancoSombra, 'tail');
    h.box(0, 0.62, 0.58, 0.46, 0.18, 0.12, rosaCl, 'tail');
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
