// Arte voxel autoral do lote B24 (#0752–#0780).
// Y-up, frente em -Z, X à direita visto de frente.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #778 Mimikyu (disfarce padrão) — ficha /tmp/opencode/refs/mimikyu.json.
const MIMIKYU: SpeciesArt = {
  build(h) {
    const pano = '#dfd1a7';
    const dobra = '#b9a784';
    const topo = '#cebd97';
    const sombra = '#34312b';
    const tinta = '#29251f';
    const pontaOrelha = '#292925';
    const madeira = '#745743';
    const pontaCauda = '#634e3e';

    // O manto se abre até a barra rasgada. A sombra que aflora por baixo
    // pertence ao corpo: as pontas de pano não são pernas articuladas.
    h.box(-0.105, 0.27, 0.05, 0.53, 0.40, 0.50, pano, 'body');
    h.box(-0.12, 0.46, 0.025, 0.37, 0.34, 0.41, dobra, 'body');
    h.box(-0.1, 0.17, 0.06, 0.64, 0.19, 0.56, pano, 'body');
    h.box(-0.09, 0.06, 0.07, 0.55, 0.12, 0.40, sombra, 'body');
    h.box(-0.39, 0.10, -0.115, 0.23, 0.09, 0.26, pano, 'body');
    h.box(-0.12, 0.075, -0.15, 0.17, 0.14, 0.28, pano, 'body');
    h.box(0.22, 0.09, 0.12, 0.28, 0.11, 0.46, pano, 'body');

    // Os olhos verdadeiros são dois rasgos estreitos baixos, sem reflexo.
    h.box(-0.20, 0.313, -0.206, 0.046, 0.105, 0.034, tinta, 'body');
    h.box(-0.047, 0.324, -0.206, 0.044, 0.093, 0.034, tinta, 'body');

    // Cabeça falsa tombada para a direita; o topo e a base não ficam no
    // mesmo eixo. O pano continua até o pescoço.
    h.box(0.012, 0.85, -0.02, 0.69, 0.42, 0.48, pano, 'head');
    h.box(-0.058, 1.042, 0.005, 0.41, 0.21, 0.36, topo, 'head');
    h.box(0.073, 0.64, -0.067, 0.53, 0.22, 0.42, pano, 'head');

    // Orelha alta com ponta torta; do outro lado, a ponta cai.
    h.box(-0.21, 1.205, 0.005, 0.17, 0.31, 0.19, pano, 'head');
    h.box(-0.17, 1.408, 0.02, 0.15, 0.19, 0.15, pontaOrelha, 'head');
    h.box(-0.12, 1.536, 0.032, 0.10, 0.16, 0.12, pontaOrelha, 'head');
    h.box(0.373, 0.99, 0.02, 0.26, 0.15, 0.175, pano, 'head');
    h.box(0.526, 1.025, 0.037, 0.17, 0.13, 0.135, pontaOrelha, 'head');
    h.box(0.613, 0.954, 0.067, 0.12, 0.13, 0.115, pontaOrelha, 'head');

    // Desenho torto: manchas ocres, olhos desencontrados e boca quebrada.
    h.box(-0.147, 0.899, -0.265, 0.087, 0.097, 0.03, tinta, 'head');
    h.box(0.145, 0.82, -0.269, 0.105, 0.124, 0.034, tinta, 'head');
    h.box(-0.264, 0.826, -0.268, 0.078, 0.099, 0.034, '#b27137', 'head');
    h.box(0.227, 0.688, -0.283, 0.115, 0.057, 0.032, '#c78436', 'head');
    h.box(-0.175, 0.76, -0.275, 0.048, 0.118, 0.035, tinta, 'head');
    h.box(-0.103, 0.716, -0.28, 0.136, 0.049, 0.039, tinta, 'head');
    h.box(0.04, 0.673, -0.282, 0.172, 0.057, 0.038, tinta, 'head');

    // Madeira: haste fina que muda de direção e termina numa lasca larga.
    h.box(0.22, 0.155, 0.33, 0.23, 0.11, 0.20, madeira, 'tail');
    h.box(0.355, 0.235, 0.43, 0.16, 0.19, 0.14, madeira, 'tail');
    h.box(0.315, 0.335, 0.485, 0.17, 0.10, 0.17, madeira, 'tail');
    h.box(0.425, 0.41, 0.53, 0.19, 0.14, 0.15, madeira, 'tail');
    h.box(0.555, 0.536, 0.62, 0.27, 0.205, 0.175, pontaCauda, 'tail');
  },
};

// #753 Fomantis — mantis-flor pequena: coroa de folhas menta, rosto rosa,
// olhos coral, barriga salmão, braços-folha verdes; pés em 'limb'.
const FOMANTIS: SpeciesArt = {
  build(h) {
    // Perninhas-folha verdes na base (2 clusters LDM/RDM, centro y < 0.38*1.01=0.384, minY = 0):
    h.pair(0.13, 0.12, 0, 0.14, 0.24, 0.20, '#58a888', 'limb');
    h.pair(0.13, 0.04, -0.06, 0.14, 0.08, 0.12, '#f4f8f4', 'limb');

    // Corpinho pétala ROSA-CLARO com faixa central coral (sem formato de laço!):
    h.box(0, 0.32, -0.02, 0.34, 0.32, 0.28, '#f4c8d0', 'body');       // y 0,16..0,48
    h.box(0, 0.32, -0.14, 0.14, 0.26, 0.10, '#ec7888', 'body');       // listra coral central (z -0,19..-0,11 vs corpo z -0,16..0,12 → ov Z = 0,05... corpo `z=-0.02 d=0.28` → -0,16..0,12: listra z=-0.14 d=0.10 → -0,19..-0,09: ov Z = -0,09 - (-0,16) = 0,07 EXATO, frente -0,19!)

    // Duas grandes folhas-pétalas verdes descendo dos ombros com PONTA BRANCA na base (marca oficial do Fomantis — em 'body' abaixo da cabeça, não flores de laço!):
    h.pair(0.23, 0.36, -0.04, 0.22, 0.30, 0.22, '#6ab89c', 'body');   // folha verde larga y 0,21..0,51, x 0,14..0,34 (ov corpo x ±0,16 = 0,02... corpo w=0,34 → x ±0,17: folha `cx=0.23 w=0.22` → x 0,12..0,34: ov corpo = 0,05 EXATO, Y ok, Z folha -0,15..0,07 ∩ corpo -0,16..0,12 = 0,22 EXATO!)
    h.pair(0.34, 0.20, -0.06, 0.17, 0.16, 0.20, '#f6fcf8', 'body');   // ponta BRANCA da folha pétala y 0,12..0,28 (ov folha verde Y [0,21..0,28] = 0,07 EXATO, X [0,23..0,34] ∩ 0,23..0,37 = 0,11 EXATO, Z ok! maxX = ±0,37? meta.width Fomantis = 0,85 → ±0,425! Alargo folha para maxX = ±0,425 abaixo)

    // Pescoço/colarinho de folhas pequenas verdes logo sob a cabeça:
    h.pair(0.14, 0.50, -0.04, 0.14, 0.10, 0.24, '#4c9878', 'body');

    // Rosto pêssego-rosa claro redondo sob o gorro de folhas, com OLHÕES VERMELHO-CORAL GRANDES:
    h.box(0, 0.58, -0.06, 0.46, 0.40, 0.38, '#f6ccd2', 'head');       // cabeça y 0,48..0,76, x ±0,23, z -0,25..0,13
    h.pair(0.13, 0.62, -0.23, 0.13, 0.17, 0.10, '#e85864', 'head');   // olho vermelho-coral grande (z -0,28..-0,18: ov cabeça frente -0,25 = -0,18 - (-0,25) = 0,07 EXATO, frente olho -0,28!)
    h.pair(0.13, 0.62, -0.26, 0.06, 0.10, 0.10, '#982830', 'head');   // pupila escura (z -0,31..-0,21: ov olho (-0,28) = -0,21 - (-0,28) = 0,07 EXATO, frente -0,31 < olho -0,28!)
    h.pair(0.11, 0.67, -0.29, 0.04, 0.05, 0.10, '#ffffff', 'head');   // brilho branco (z -0,34..-0,24 vs pupila -0,31: ov Z = -0,24 - (-0,31) = 0,07 EXATO, frente -0,34!)

    // COROA DE FOLHAS VERDES EM FORMA DE GOTA/FLOR REDONDA NO TOPO (miolo verde-menta + folhas laterais escuras):
    h.box(0, 0.84, 0.04, 0.54, 0.26, 0.34, '#6cbca0', 'head');        // coroa menta principal y 0,73..0,99 (z -0,13..0,21 — frente -0,13 bem atrás do olho -0,28!)
    h.box(0, 0.95, 0.08, 0.32, 0.12, 0.26, '#4e9878', 'head');        // cume verde-folha da coroa y 0,89..1,01 = maxY EXATO (ov coroa (até 0,99) Y = 0,10 EXATO!)
    h.pair(0.24, 0.84, 0.06, 0.18, 0.22, 0.28, '#5cae8c', 'head');    // pétalas-orelha laterais da coroa (x 0,15..0,33, y 0,73..0,95 — ov coroa X 0,12, Y ok, Z ok!)
  },
};

// #754 Lurantis — mantis-orquídea elegante: gola de pétalas claras, saia de pétalas
// salmão em camadas, grandes foices coral (body), folhas verdes, olhos amarelos.
const LURANTIS: SpeciesArt = {
  build(h) {
    const coral = '#ec6874';
    const pétala = '#f6ccd2';
    const cremeCl = '#fceef0';
    const verde = '#58a884';
    const olhoRosa = '#e85870';

    // Longas pernas verdes finas (LDM/RDM, centro y < 0.638, minY = 0):
    h.pair(0.14, 0.36, 0, 0.13, 0.72, 0.16, verde, 'limb');
    h.pair(0.14, 0.06, -0.06, 0.15, 0.12, 0.20, '#3c805e', 'limb');

    // Tronco esbelto rosa-claro + saia coral afunilada (forma de orquídea):
    h.box(0, 0.90, 0.02, 0.28, 0.72, 0.26, pétala, 'body');           // y 0,54..1,26 (ov perna y ≤0,72 = 0,18)
    h.box(0, 0.78, -0.08, 0.42, 0.48, 0.22, coral, 'body');           // saia coral y 0,54..1,02 (ov tronco Y 0,48, Z ok, frente saia -0,19)
    h.box(0, 1.24, -0.06, 0.42, 0.16, 0.30, cremeCl, 'body');         // gola clara y 1,16..1,32

    // Duas grandes LÂMINAS-FOLHA VERTICAIS (superior no ombro + lâmina longa descendente até ±0,665 EXATO — sem T horizontal!):
    h.pair(0.28, 1.12, -0.06, 0.22, 0.46, 0.24, coral, 'body');       // lâmina ombro y 0,89..1,35 (ov saia x ±0,21 → X 0,21-0,17 = 0,04... saia w=0,42 → ±0,21; lâmina x 0,17..0,39: ov saia X = 0,04 (<0,05)! Lâmina `cx=0.27 w=0.22` → x 0,16..0,38: ov saia (±0,21) = 0,05 EXATO, ov tronco x ±0,14 = 0!)
    h.pair(0.48, 0.74, -0.06, 0.37, 0.78, 0.22, coral, 'body');       // lâmina longa x 0,295..0,665 EXATO, y 0,35..1,13 (ov lâmina ombro X = 0,38-0,295 = 0,085 EXATO, Y [0,89..1,13] = 0,24!)
    h.pair(0.46, 0.78, -0.15, 0.12, 0.56, 0.12, cremeCl, 'body');     // faixa clara vertical da lâmina (y 0,50..1,06, z -0,21..-0,09: ov lâmina longa z (-0,17..0,05) Z = -0,09 - (-0,17) = 0,08 EXATO, X faixa 0,40..0,52 ∩ lâmina longa (0,295..0,665) = 0,12 EXATO, frente faixa -0,21 < lâmina -0,17!)

    // Cabeça rosa-pálida com olhos rosa grandes, antenas verdes e pétala central (maxY = 1,68 EXATO):
    h.box(0, 1.40, -0.06, 0.34, 0.36, 0.32, pétala, 'head');          // y 1,22..1,58 (ov gola y 1,16..1,32 = 0,10 EXATO)
    h.pair(0.10, 1.40, -0.21, 0.11, 0.15, 0.10, olhoRosa, 'head');
    h.pair(0.10, 1.41, -0.24, 0.05, 0.10, 0.10, '#401828', 'head');
    h.pair(0.08, 1.58, -0.02, 0.08, 0.18, 0.12, verde, 'head');       // antenas verdes y 1,49..1,67 (ov cabeça Y 0,09)
    h.box(0, 1.60, 0.02, 0.10, 0.16, 0.16, coral, 'head');            // pétala central maxY = 1,68 EXATO (ov cabeça Y 0,06)
  },
};

// #755 Morelull — cogumelo noturno: grande chapéu rosa-pastel abaulado com manchas
// creme, caule e rostinho creme de olhos pretos, raízes e bracinhos violetas.
const MORELULL: SpeciesArt = {
  build(h) {
    const creme = '#fcf4e8';
    const lilas = '#b494c4';
    const rosaCl = '#f6ccd8';
    const preto = '#201c24';
    const verdeRaiz = '#a8c888';

    h.pair(0.14, 0.08, 0, 0.12, 0.16, 0.16, verdeRaiz, 'limb');
    h.pair(0.18, 0.04, -0.06, 0.10, 0.08, 0.18, verdeRaiz, 'limb');
    h.box(0, 0.19, 0.02, 0.14, 0.36, 0.14, creme, 'body');            // caule y 0,01..0,37 (ov raiz y ≤0,16 = 0,15, ov cabeça mín 0,26 = 0,11!)

    // Minú-chapéus laterais claros nos ombros (marca oficial do Morelull!):
    h.pair(0.31, 0.62, 0.02, 0.24, 0.24, 0.28, '#e4dcea', 'body');    // x 0,19..0,43, y 0,50..0,74 (ov cabeça x ±0,25 = 0,06 EXATO, Y ok!)

    // Cabeça-corpo redonda creme com dois olhões pretos ovais verticais:
    h.box(0, 0.47, -0.02, 0.50, 0.42, 0.44, creme, 'head');           // y 0,26..0,68, x ±0,25, z -0,24..0,20
    h.pair(0.11, 0.45, -0.22, 0.10, 0.18, 0.10, preto, 'head');       // olhos pretos ovais y 0,36..0,54 (< aba do chapéu mín 0,61!)

    // Chapéu-alongado: aba/base lilás larga + babado roxo + cúpula rosa-clara até maxY = 1,10 EXATO:
    h.box(0, 0.68, -0.02, 0.91, 0.14, 0.46, lilas, 'head');           // aba base lilás y 0,61..0,75, x ±0,455 EXATO (ov cabeça y 0,26..0,68 = 0,07 EXATO!)
    h.box(0, 0.76, 0.0, 0.74, 0.16, 0.40, '#c8a8d4', 'head');         // babado claro y 0,68..0,84 (ov aba base (até 0,75) Y = 0,07 EXATO!)
    h.box(0, 0.90, 0.0, 0.62, 0.28, 0.34, rosaCl, 'head');
    h.box(0, 1.04, 0.0, 0.40, 0.12, 0.24, rosaCl, 'head');
  },
};

// #756 Shiinotic — cogumelo fada: amplo chapéu lilás-magenta com gotas claras,
// borda rosa e lâminas verdes, caule sinuoso e longas mãos-trepadeira finas.
const SHIINOTIC: SpeciesArt = {
  build(h) {
    h.box(0.14, 0.15, 0.03, 0.12, 0.2, 0.14, '#c090b0', 'limb');
    h.box(-0.14, 0.15, 0.03, 0.12, 0.2, 0.14, '#c090b0', 'limb');
    h.box(0.17, 0.05, -0.02, 0.16, 0.1, 0.18, '#b080b0', 'limb');
    h.box(-0.17, 0.05, -0.02, 0.16, 0.1, 0.18, '#b080b0', 'limb');
    h.box(0, 0.18, 0.02, 0.36, 0.28, 0.3, '#c090b0', 'body');
    h.box(-0.02, 0.4, 0.03, 0.24, 0.28, 0.24, '#f0d0d0', 'body');
    h.box(0.02, 0.62, 0, 0.2, 0.3, 0.22, '#f0d0d0', 'body');
    h.box(0, 0.84, -0.03, 0.18, 0.26, 0.2, '#f0d0d0', 'body');
    h.box(0.13, 0.85, -0.03, 0.22, 0.14, 0.14, '#f0d0d0', 'body');
    h.box(-0.13, 0.85, -0.03, 0.22, 0.14, 0.14, '#f0d0d0', 'body');
    h.box(0.24, 0.64, -0.08, 0.12, 0.42, 0.12, '#d0e0b0', 'body');
    h.box(-0.24, 0.64, -0.08, 0.12, 0.42, 0.12, '#d0e0b0', 'body');
    h.box(0, 1, -0.06, 0.24, 0.24, 0.22, '#f0d0d0', 'head');
    h.box(0.07, 1.01, -0.17, 0.06, 0.09, 0.12, '#000000', 'head');
    h.box(-0.07, 1.01, -0.17, 0.06, 0.09, 0.12, '#000000', 'head');
    h.box(0, 0.91, -0.16, 0.05, 0.05, 0.12, '#000000', 'head');
    h.box(0, 1.12, 0, 1.02, 0.1, 0.66, '#d0e0b0', 'head');
    h.box(0, 1.17, 0.01, 1.16, 0.1, 0.76, '#f0d0d0', 'head');
    h.box(0, 1.27, 0, 0.98, 0.2, 0.62, '#b080b0', 'head');
    h.box(0, 1.38, 0.02, 0.64, 0.14, 0.46, '#c090b0', 'head');
    h.box(0.26, 1.28, -0.3, 0.14, 0.1, 0.12, '#e0e0b0', 'head');
    h.box(-0.26, 1.28, -0.3, 0.14, 0.1, 0.12, '#e0e0b0', 'head');
    h.box(0, 1.39, -0.2, 0.14, 0.1, 0.12, '#e0e0b0', 'head');
  },
};

export const ART_B24: Readonly<Record<number, SpeciesArt>> = {
  753: FOMANTIS,
  754: LURANTIS,
  755: MORELULL,
  756: SHIINOTIC,
  778: MIMIKYU,
};
