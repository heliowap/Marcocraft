// Arte voxel autoral do lote B11 (#0320–#0353).
// Y para cima, frente em -Z. As caixas descrevem proporções; o porte vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #322 Numel — camelozinho amarelo-ouro de manto verde no dorso e mufla creme saliente.
const NUMEL: SpeciesArt = {
  build(h) {
    const pele = '#f2d275';
    const peleClara = '#f7dc8c';
    const creme = '#f6e8b8';
    const verde = '#6cb868';
    const anel = '#8a5a34';
    const olho = '#26201c';
    const boca = '#9c6860';

    h.pair(0.24, 0.22, -0.11, 0.18, 0.44, 0.26, pele, 'limb');
    h.pair(0.24, 0.22, 0.11, 0.18, 0.44, 0.26, pele, 'limb');

    h.box(0, 0.58, 0.08, 0.95, 0.44, 0.62, pele, 'body');
    h.box(0, 0.78, 0.12, 0.58, 0.30, 0.54, peleClara, 'body');
    h.box(0, 0.90, 0.14, 0.62, 0.16, 0.50, verde, 'body');

    h.box(0, 0.52, 0.44, 0.16, 0.16, 0.20, pele, 'tail');

    // Cabeça lisa amarela e mufla creme REDONDA PEQUENA (não bloco gigante que leu como sapo!):
    h.box(0, 0.80, -0.22, 0.44, 0.38, 0.30, pele, 'head');
    h.box(0, 0.95, -0.22, 0.56, 0.34, 0.34, peleClara, 'head');     // crânio alto e redondo y 0,78..1,18
    h.pair(0.26, 1.08, -0.20, 0.18, 0.14, 0.22, pele, 'head');      // orelhinhas redondas douradas x 0,19..0,37, y 1,08..1,24
    // Mufla creme arredondada compacta (duas caixas de sobreposição formando oval horizontal, com sorriso curvo abaixo):
    h.box(0, 0.82, -0.42, 0.32, 0.16, 0.16, creme, 'head');         // mufla central x ±0,16, y 0,74..0,90, frente -0,50
    h.box(0, 0.84, -0.48, 0.24, 0.12, 0.14, creme, 'head');         // ponta da mufla x ±0,12, y 0,78..0,90, frente -0,53 (mufla projetada)
    // Olhos grandes de anel marrom NAS LATERAIS da cabeça (não escondidos pela mufla — olhos x=±0,22 acima da mufla!):
    h.pair(0.20, 1.02, -0.37, 0.12, 0.15, 0.08, anel, 'head');      // anel marrom x 0,14..0,26, y 0,945..1,095 (z -0,41..-0,33)
    h.pair(0.20, 1.02, -0.39, 0.075, 0.10, 0.08, olho, 'head');     // olho preto interior (z -0,43..-0,37)
    // Bocinha pequena fina visível no centro da mufla:
    h.box(0, 0.80, -0.53, 0.10, 0.025, 0.08, boca, 'head');
  },
};

// #323 Camerupt — camelo salmão-terracota com duas corcovas vulcânicas e anéis azuis.
const CAMERUPT: SpeciesArt = {
  build(h) {
    const pele = '#d98068';
    const peleEsc = '#c46c55';
    const focinho = '#9e5c4c';
    const pedra = '#aba59e';
    const pedraEsc = '#8f8a86';
    const lava = '#e05538';
    const azul = '#4aaad0';
    const chama = '#d9683c';
    const branco = '#f4f0e8';
    const olho = '#222024';

    h.pair(0.34, 0.28, -0.20, 0.28, 0.56, 0.34, pele, 'limb');
    h.pair(0.34, 0.28, 0.08, 0.28, 0.56, 0.34, pele, 'limb');

    h.box(0, 0.70, 0.02, 1.08, 0.68, 1.02, pele, 'body');
    h.box(0, 0.78, -0.40, 0.66, 0.44, 0.30, pele, 'body');

    for (const zc of [-0.02, 0.32]) {
      h.box(0, 1.05, zc, 0.72, 0.22, 0.42, pedraEsc, 'body');
      h.box(0, 1.32, zc, 0.44, 0.44, 0.30, pedra, 'body');
      h.box(0, 1.55, zc, 0.36, 0.14, 0.22, lava, 'body');
    }

    // Anéis azuis BAIXOS nos flancos (o traço azul do Camerupt sem parecer juba de Entei — y máximo 0,75, bem abaixo da cabeça!):
    for (const zr of [-0.18, 0.08, 0.30]) {
      h.pair(0.57, 0.56, zr, 0.15, 0.26, 0.15, azul, 'body');
    }

    h.box(0, 0.70, 0.58, 0.18, 0.20, 0.24, peleEsc, 'tail');

    // Cabeça baixa marrom-coral com focinho rosa-escuro de camelo (menos focinho branco de urso!), olhos pequenos e penachos curtos escuros laterais:
    h.box(0, 0.96, -0.62, 0.56, 0.42, 0.40, pele, 'head');
    h.box(0, 0.84, -0.84, 0.44, 0.24, 0.28, focinho, 'head');        // focinho vermelho-escuro projetado (y 0,72..0,96)
    h.pair(0.16, 1.04, -0.80, 0.10, 0.11, 0.10, branco, 'head');     // olhos pequenos acima do focinho (y 0,985..1,095)
    h.pair(0.16, 1.04, -0.84, 0.05, 0.07, 0.06, olho, 'head');
    h.pair(0.30, 1.20, -0.58, 0.16, 0.24, 0.20, chama, 'head');      // orelhas/penachos laterais marrom-chama (não coroa central alta!)
    h.box(0, 1.20, -0.62, 0.24, 0.14, 0.20, chama, 'head');          // pequeno tufo central baixo
  },
};

// #325 Spoink — porquinho cinza-prata esférico com grande pérola rosa e mola helicoidal.
const SPOINK: SpeciesArt = {
  build(h) {
    const pele = '#9a9aa0';
    const peleSombra = '#888890';
    const orelha = '#767680';
    const focinho = '#84818c';
    const mola = '#55555e';
    const molaEsc = '#484850';
    const perola = '#f4a8bc';
    const perolaClara = '#ffc2d2';
    const bochecha = '#f2b4c4';
    const olho = '#1c1c20';
    const brilho = '#ffffff';

    // Corpo esférico cinza (peito mais largo, base afinando para a mola).
    h.box(0, 0.48, 0.02, 0.64, 0.24, 0.56, peleSombra, 'body');
    h.box(0, 0.65, 0.02, 0.90, 0.32, 0.76, pele, 'body');
    h.pair(0.445, 0.62, -0.04, 0.12, 0.14, 0.22, pele, 'body');
    h.box(0, 0.80, 0.02, 0.74, 0.20, 0.64, pele, 'body');
    h.box(0, 0.21, 0.01, 0.14, 0.42, 0.16, molaEsc, 'body');

    // Mola helicoidal: três espiras largas com vãos livres ao redor da haste central.
    for (const ym of [0.41, 0.27, 0.13]) {
      h.pair(0.11, ym, -0.02, 0.20, 0.08, 0.28, mola, 'limb');
    }
    h.pair(0.11, 0.04, -0.02, 0.20, 0.08, 0.28, mola, 'limb');

    // Topo da cabeça fundido ao corpo, orelhas caídas e a ENORME pérola rosa (maxY = 1,23).
    h.box(0, 0.86, 0.02, 0.64, 0.22, 0.58, pele, 'head');
    h.box(0, 0.95, 0.02, 0.38, 0.08, 0.36, pele, 'head');
    h.pair(0.30, 0.92, 0.02, 0.16, 0.12, 0.20, orelha, 'head');
    h.box(0, 0.99, 0.02, 0.22, 0.08, 0.22, perola, 'head');
    h.box(0, 1.07, 0.02, 0.46, 0.22, 0.46, perola, 'head');
    h.box(0, 1.18, 0.02, 0.32, 0.10, 0.32, perolaClara, 'head');
    h.box(-0.11, 1.11, -0.19, 0.10, 0.10, 0.08, brilho, 'head');

    // Rosto: focinho arroxeado saliente com duas narinas, olhinhos pretos e bochechas rosas.
    h.box(0, 0.80, -0.32, 0.30, 0.18, 0.24, focinho, 'head');
    h.pair(0.07, 0.81, -0.42, 0.06, 0.08, 0.08, olho, 'head');
    h.pair(0.14, 0.93, -0.25, 0.08, 0.08, 0.10, olho, 'head');
    h.pair(0.25, 0.83, -0.26, 0.10, 0.06, 0.10, bochecha, 'head');
  },
};

// #326 Grumpig — porco psíquico bípede lilás e antracite, pérolas pretas e cauda espiral rosa.
const GRUMPIG: SpeciesArt = {
  build(h) {
    const lilas = '#cfaed2';
    const escuro = '#4c4c52';
    const perola = '#232328';
    const focinho = '#efa0b6';
    const cauda = '#efaec6';
    const olhoAm = '#f4c838';
    const pupila = '#1e1e24';

    h.box(0, 0.68, 0.04, 0.80, 0.40, 0.58, escuro, 'body');
    h.box(0, 0.96, -0.04, 0.56, 0.44, 0.50, lilas, 'body');

    h.pair(0.45, 0.94, -0.02, 0.32, 0.24, 0.32, escuro, 'body');
    h.pair(0.55, 0.88, -0.22, 0.21, 0.18, 0.22, lilas, 'body');

    h.pair(0.26, 0.29, 0.02, 0.28, 0.58, 0.36, escuro, 'limb');
    h.pair(0.27, 0.06, -0.06, 0.30, 0.12, 0.44, lilas, 'limb');

    h.box(0.24, 0.80, 0.34, 0.26, 0.16, 0.22, cauda, 'tail');
    h.box(0.42, 0.96, 0.38, 0.24, 0.32, 0.18, cauda, 'tail');
    h.box(0.34, 1.12, 0.40, 0.28, 0.14, 0.16, cauda, 'tail');
    h.box(0.23, 1.03, 0.40, 0.12, 0.16, 0.16, cauda, 'tail');

    // Cabeça arredondada lilás sem orelhas retangulares grandes em T (orelhilhas menores e pontudas laterais):
    h.box(0, 1.25, -0.04, 0.56, 0.36, 0.44, lilas, 'head');
    h.pair(0.26, 1.46, -0.02, 0.20, 0.38, 0.20, escuro, 'head');
    h.pair(0.28, 1.59, -0.02, 0.12, 0.12, 0.16, escuro, 'head');          // topo lilás entre as orelhas maxY? maxY do topo = 1,54 e orelha par até 1,56 → adiciono pontas até 1,65 EXATO:

    // Duas pérolas pretas grandes na testa (maiores para serem vista!):
    h.pair(0.11, 1.42, -0.24, 0.13, 0.13, 0.10, perola, 'head');

    // Focinho compacto com narinas e OLHOS AMARELOS GRANDES (assinatura psíquica do Grumpig — difere de porco!):
    h.box(0, 1.14, -0.29, 0.32, 0.14, 0.18, focinho, 'head');
    h.pair(0.07, 1.14, -0.36, 0.05, 0.05, 0.08, pupila, 'head');
    h.pair(0.18, 1.31, -0.25, 0.13, 0.12, 0.10, olhoAm, 'head');
    h.pair(0.18, 1.30, -0.28, 0.06, 0.07, 0.08, pupila, 'head');
  },
};

export const ART_B11: Record<number, SpeciesArt> = { 322: NUMEL, 323: CAMERUPT, 325: SPOINK, 326: GRUMPIG };
export default ART_B11;
