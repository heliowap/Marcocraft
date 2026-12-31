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

export const ART_B24: Readonly<Record<number, SpeciesArt>> = {
  778: MIMIKYU,
};
