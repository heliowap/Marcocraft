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
  // #971 Greavard — cãozinho fantasma cinza-azulado de pelugem comprida, boca marrom e chama de vela no topo.
  971: {
    build(h) {
      const fur = '#8090a0';
      const furMid = '#90a0b0';
      const furLight = '#b0c0d0';
      const furDark = '#6c7c8c';
      const pawGrey = '#687888';
      const noseDark = '#2e3640';
      const maroon = '#6e3438';
      const eyeGlow = '#e8ece8';
      const dark = '#1e2228';
      const wax = '#e8e8e2';
      const flameOuter = '#c49ad8';
      const flameCore = '#f8d878';

      // Corpo coberto por capa/saia de pelo comprido cinza-azulada.
      h.box(0, 0.40, 0.12, 0.60, 0.46, 0.52, fur, 'body');
      h.box(0, 0.26, 0.08, 0.68, 0.32, 0.56, furMid, 'body');
      h.pair(0.32, 0.24, -0.02, 0.12, 0.28, 0.44, furDark, 'body');
      h.box(0, 0.56, 0.18, 0.52, 0.20, 0.40, furLight, 'body');

      // Patinhas curtas sob a pelugem (minY = 0, centros y = 0.09).
      h.pair(0.22, 0.09, -0.14, 0.16, 0.18, 0.18, pawGrey, 'limb');
      h.pair(0.24, 0.09, 0.04, 0.16, 0.18, 0.18, pawGrey, 'limb');

      // Cauda pequena curvada para cima.
      h.box(0.18, 0.62, 0.34, 0.14, 0.22, 0.14, furMid, 'tail');
      h.box(0.24, 0.73, 0.36, 0.12, 0.16, 0.12, furLight, 'tail');

      // Cabeçona simétrica coberta de franja longa (centerX = 0, largura cheia ±0.46).
      h.box(0, 0.63, -0.16, 0.62, 0.48, 0.48, fur, 'head');
      h.pair(0.35, 0.58, -0.14, 0.22, 0.40, 0.42, furMid, 'head');
      h.box(0, 0.76, -0.40, 0.50, 0.24, 0.14, furLight, 'head');
      h.pair(0.23, 0.66, -0.40, 0.12, 0.30, 0.14, furLight, 'head');

      // Olhinhos espreitando abaixo da franja (y = 0.58, abaixo da franja 0.64).
      h.pair(0.12, 0.58, -0.42, 0.09, 0.08, 0.16, eyeGlow, 'head');
      h.pair(0.12, 0.58, -0.46, 0.06, 0.06, 0.12, dark, 'head');

      // Focinho escuro, boca aberta marrom e queixo felpudo abaixo dos olhos.
      h.box(0, 0.49, -0.42, 0.14, 0.10, 0.18, noseDark, 'head');
      h.box(0, 0.37, -0.40, 0.38, 0.16, 0.16, maroon, 'head');
      h.box(0, 0.29, -0.33, 0.46, 0.14, 0.28, furLight, 'head');

      // Tufo de cera e chama fantasma (lilás com núcleo creme-amarelo) até maxY = 1.11.
      h.box(0, 0.89, -0.12, 0.26, 0.18, 0.26, wax, 'head');
      h.box(0, 0.98, -0.12, 0.20, 0.14, 0.20, flameOuter, 'head');
      h.box(0, 1.05, -0.12, 0.12, 0.12, 0.12, flameOuter, 'head');
      h.box(0, 1.01, -0.19, 0.10, 0.12, 0.10, flameCore, 'head');
    },
  },

  // #972 Houndstone — grande cão espectral de pelugem cinza-lilás, focinho escuro de presas e lápide na testa.
  972: {
    build(h) {
      const fur = '#b0b0c0';
      const furPurple = '#9090b0';
      const furLight = '#c8c8d8';
      const muzzleLight = '#d0d0d8';
      const pawPurple = '#8070b0';
      const mouthDark = '#241e2a';
      const noseDark = '#2c2834';
      const tooth = '#f0f0f2';
      const sclera = '#e8e4d8';
      const pupil = '#1c1a22';
      const stone = '#9090a4';
      const stoneLight = '#a8a8bc';
      const stoneEtch = '#585868';

      // Corpo comprido e imponente coberto de pelugem (largura exata ±0.675).
      h.box(0, 0.86, 0.20, 1.02, 0.68, 0.96, fur, 'body');
      h.box(0, 1.18, 0.24, 0.92, 0.24, 0.88, furPurple, 'body');
      h.pair(0.56, 0.62, 0.22, 0.23, 0.64, 0.92, furLight, 'body');
      h.box(0, 0.48, -0.26, 0.78, 0.40, 0.44, fur, 'body');

      // Patas roxo-acinzentadas (minY = 0, centros y < 0.65, zSpread 0.30 < 0.376).
      h.pair(0.24, 0.17, -0.22, 0.20, 0.34, 0.24, pawPurple, 'limb');
      h.pair(0.42, 0.18, 0.08, 0.20, 0.36, 0.24, pawPurple, 'limb');

      // Cauda com pelugem empinada atrás.
      h.box(0.26, 1.16, 0.68, 0.18, 0.26, 0.20, fur, 'tail');
      h.box(0.30, 1.32, 0.70, 0.14, 0.20, 0.14, furLight, 'tail');

      // Cabeça larga simétrica com pelos frontais, focinho claro, nariz e boca escuros e presas.
      h.box(0, 0.96, -0.36, 0.64, 0.44, 0.56, fur, 'head');
      h.pair(0.34, 0.88, -0.34, 0.20, 0.40, 0.48, furLight, 'head');
      h.box(0, 1.07, -0.62, 0.56, 0.20, 0.14, furLight, 'head');
      h.pair(0.13, 0.88, -0.63, 0.11, 0.10, 0.14, sclera, 'head');
      h.pair(0.13, 0.88, -0.69, 0.06, 0.07, 0.10, pupil, 'head');
      h.box(0, 0.69, -0.66, 0.52, 0.28, 0.30, muzzleLight, 'head');
      h.box(0, 0.77, -0.80, 0.20, 0.10, 0.12, noseDark, 'head');
      h.box(0, 0.50, -0.66, 0.42, 0.22, 0.28, mouthDark, 'head');
      h.box(0, 0.36, -0.62, 0.48, 0.18, 0.34, muzzleLight, 'head');
      h.pair(0.16, 0.56, -0.80, 0.08, 0.14, 0.10, tooth, 'head');

      // Lápide de pedra cravada no topo da cabeça (maxY = 1.71, bem acima dos olhos).
      h.box(0, 1.34, -0.34, 0.46, 0.56, 0.22, stone, 'head');
      h.box(0, 1.63, -0.34, 0.38, 0.16, 0.20, stoneLight, 'head');
      h.box(0, 1.46, -0.44, 0.26, 0.06, 0.10, stoneEtch, 'head');
      h.box(0, 1.32, -0.44, 0.26, 0.06, 0.10, stoneEtch, 'head');
    },
  },

  // #974 Cetoddle — filhote de baleia branco-creme redondinho, bochechas e nariz rosa, barbatanas laterais rosadas e chifrinho.
  974: {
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
  },

  // #975 Cetitan — baleia-beluga de gelo gigante de barbatana dorsal imponente, presas/tusks laterais e boca coral.
  975: {
    build(h) {
      const ice = '#e8f0f4';
      const iceBright = '#f4f8fa';
      const iceGrey = '#c4ccd4';
      const coral = '#e0909c';
      const finPink = '#e098b0';
      const eyePink = '#dc88b4';
      const dark = '#202024';

      // Corpo maciço arredondado branco-gelo.
      h.box(0, 0.80, 0.08, 1.10, 0.96, 0.96, ice, 'body');
      h.box(0, 0.38, 0.10, 0.98, 0.24, 0.88, iceGrey, 'body');

      // Grandes barbatanas laterais com membrana rosa e pontas brancas (largura exata ±0.71).
      h.pair(0.56, 1.04, 0.02, 0.24, 0.20, 0.30, finPink, 'body');
      h.pair(0.63, 1.10, 0.02, 0.16, 0.16, 0.24, iceBright, 'body');

      // Grande crista/barbatanа dorsal branca subindo alto nas costas até maxY = 1.81.
      h.box(0, 1.36, 0.26, 0.44, 0.32, 0.44, iceGrey, 'body');
      h.box(0, 1.58, 0.28, 0.32, 0.28, 0.36, iceBright, 'body');
      h.box(0, 1.73, 0.28, 0.18, 0.16, 0.24, iceBright, 'body');

      // Patas largas no chão (minY = 0, centros y = 0.16 < 0.688).
      h.pair(0.28, 0.16, -0.20, 0.22, 0.32, 0.26, iceGrey, 'limb');
      h.pair(0.34, 0.16, 0.04, 0.22, 0.32, 0.26, iceGrey, 'limb');

      // Cauda grande com barbatanas largas atrás.
      h.box(0, 0.78, 0.60, 0.28, 0.26, 0.26, ice, 'tail');
      h.box(0, 0.84, 0.74, 0.72, 0.12, 0.22, iceBright, 'tail');

      // Cabeça grande simétrica com olhos de aro rosa e boca coral abaixo deles.
      h.box(0, 1.18, -0.30, 0.86, 0.50, 0.62, ice, 'head');
      h.pair(0.22, 1.22, -0.60, 0.14, 0.16, 0.12, eyePink, 'head');
      h.pair(0.22, 1.22, -0.65, 0.08, 0.10, 0.12, dark, 'head');
      h.box(0, 0.98, -0.60, 0.42, 0.14, 0.14, coral, 'head');
      h.box(0, 0.90, -0.54, 0.46, 0.14, 0.22, iceBright, 'head');

      // Chifres pontiagudos na coroa (acima dos olhos).
      h.pair(0.24, 1.48, -0.28, 0.14, 0.24, 0.18, iceBright, 'head');

      // Dois grandes chifres/presas brancas curvos nas laterais (x >= 0.36, nunca cobrem os olhos).
      h.pair(0.44, 0.98, -0.56, 0.16, 0.24, 0.20, iceBright, 'head');
      h.pair(0.50, 1.15, -0.56, 0.12, 0.22, 0.16, iceBright, 'head');
    },
  },
};
