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
    h.box(0.14, 0.2, 0.02, 0.12, 0.26, 0.18, '#609060', 'limb');
    h.box(-0.14, 0.2, 0.02, 0.12, 0.26, 0.18, '#609060', 'limb');
    h.box(0.14, 0.06, 0.01, 0.16, 0.12, 0.22, '#509060', 'limb');
    h.box(-0.14, 0.06, 0.01, 0.16, 0.12, 0.22, '#509060', 'limb');
    h.box(0, 0.32, 0.02, 0.28, 0.34, 0.28, '#f0c0d0', 'body');
    h.box(0, 0.3, -0.1, 0.16, 0.24, 0.1, '#e06070', 'body');
    h.box(0, 0.5, 0, 0.36, 0.16, 0.3, '#509060', 'body');
    h.box(0.18, 0.35, 0.05, 0.22, 0.16, 0.16, '#70b0a0', 'body');
    h.box(-0.18, 0.35, 0.05, 0.22, 0.16, 0.16, '#70b0a0', 'body');
    h.box(0.31, 0.28, 0.06, 0.23, 0.14, 0.22, '#70c0a0', 'body');
    h.box(-0.31, 0.28, 0.06, 0.23, 0.14, 0.22, '#70c0a0', 'body');
    h.box(0, 0.66, -0.03, 0.44, 0.26, 0.34, '#f0c0d0', 'head');
    h.box(0, 0.82, 0.06, 0.56, 0.24, 0.32, '#509060', 'head');
    h.box(0, 0.91, 0, 0.3, 0.2, 0.28, '#70b0a0', 'head');
    h.box(0.2, 0.87, 0.05, 0.2, 0.22, 0.26, '#70b0a0', 'head');
    h.box(-0.2, 0.87, 0.05, 0.2, 0.22, 0.26, '#70b0a0', 'head');
    h.box(0.12, 0.8, -0.16, 0.18, 0.16, 0.12, '#70c0a0', 'head');
    h.box(-0.12, 0.8, -0.16, 0.18, 0.16, 0.12, '#70c0a0', 'head');
    h.box(0.12, 0.64, -0.17, 0.11, 0.13, 0.12, '#e06070', 'head');
    h.box(-0.12, 0.64, -0.17, 0.11, 0.13, 0.12, '#e06070', 'head');
    h.box(0.12, 0.64, -0.21, 0.06, 0.08, 0.1, '#501020', 'head');
    h.box(-0.12, 0.64, -0.21, 0.06, 0.08, 0.1, '#501020', 'head');
  },
};

// #754 Lurantis — mantis-orquídea elegante: gola de pétalas claras, saia de pétalas
// salmão em camadas, grandes foices coral (body), folhas verdes, olhos amarelos.
const LURANTIS: SpeciesArt = {
  build(h) {
    h.box(0.16, 0.35, 0.02, 0.12, 0.5, 0.16, '#509060', 'limb');
    h.box(-0.16, 0.35, 0.02, 0.12, 0.5, 0.16, '#509060', 'limb');
    h.box(0.18, 0.08, -0.02, 0.14, 0.16, 0.2, '#509060', 'limb');
    h.box(-0.18, 0.08, -0.02, 0.14, 0.16, 0.2, '#509060', 'limb');
    h.box(0, 0.86, 0.02, 0.3, 0.68, 0.28, '#f0c0d0', 'body');
    h.box(0, 1.2, 0, 0.58, 0.14, 0.36, '#f0d0d0', 'body');
    h.box(0, 0.74, -0.08, 0.22, 0.46, 0.2, '#e06070', 'body');
    h.box(0.17, 0.76, 0.04, 0.22, 0.52, 0.26, '#e07070', 'body');
    h.box(-0.17, 0.76, 0.04, 0.22, 0.52, 0.26, '#e07070', 'body');
    h.box(0.3, 1.06, 0, 0.28, 0.2, 0.24, '#e07070', 'body');
    h.box(-0.3, 1.06, 0, 0.28, 0.2, 0.24, '#e07070', 'body');
    h.box(0.5, 0.86, -0.06, 0.33, 0.5, 0.2, '#e06070', 'body');
    h.box(-0.5, 0.86, -0.06, 0.33, 0.5, 0.2, '#e06070', 'body');
    h.box(0.56, 0.86, -0.15, 0.17, 0.36, 0.12, '#f0d0d0', 'body');
    h.box(-0.56, 0.86, -0.15, 0.17, 0.36, 0.12, '#f0d0d0', 'body');
    h.box(0.24, 1.04, 0.2, 0.24, 0.38, 0.18, '#509060', 'wing');
    h.box(-0.24, 1.04, 0.2, 0.24, 0.38, 0.18, '#509060', 'wing');
    h.box(0, 1.34, -0.01, 0.32, 0.3, 0.28, '#f0c0d0', 'head');
    h.box(0.17, 1.33, 0, 0.14, 0.2, 0.24, '#f0d0d0', 'head');
    h.box(-0.17, 1.33, 0, 0.14, 0.2, 0.24, '#f0d0d0', 'head');
    h.box(0, 1.4, -0.13, 0.08, 0.14, 0.1, '#509060', 'head');
    h.box(0, 1.54, 0, 0.12, 0.22, 0.2, '#e07070', 'head');
    h.box(0.12, 1.53, 0.02, 0.12, 0.24, 0.18, '#e07070', 'head');
    h.box(-0.12, 1.53, 0.02, 0.12, 0.24, 0.18, '#e07070', 'head');
    h.box(0.14, 1.6, 0.02, 0.1, 0.16, 0.14, '#509060', 'head');
    h.box(-0.14, 1.6, 0.02, 0.1, 0.16, 0.14, '#509060', 'head');
    h.box(0.1, 1.32, -0.15, 0.1, 0.13, 0.1, '#f0d840', 'head');
    h.box(-0.1, 1.32, -0.15, 0.1, 0.13, 0.1, '#f0d840', 'head');
    h.box(0.1, 1.32, -0.18, 0.05, 0.08, 0.1, '#401018', 'head');
    h.box(-0.1, 1.32, -0.18, 0.05, 0.08, 0.1, '#401018', 'head');
  },
};

// #755 Morelull — cogumelo noturno: grande chapéu rosa-pastel abaulado com manchas
// creme, caule e rostinho creme de olhos pretos, raízes e bracinhos violetas.
const MORELULL: SpeciesArt = {
  build(h) {
    h.box(0.14, 0.13, 0.01, 0.12, 0.16, 0.14, '#f0d0d0', 'limb');
    h.box(-0.14, 0.13, 0.01, 0.12, 0.16, 0.14, '#f0d0d0', 'limb');
    h.box(0.16, 0.05, -0.03, 0.14, 0.1, 0.18, '#b0a0c0', 'limb');
    h.box(-0.16, 0.05, -0.03, 0.14, 0.1, 0.18, '#b0a0c0', 'limb');
    h.box(0, 0.2, 0.02, 0.36, 0.22, 0.24, '#f0d0d0', 'body');
    h.box(0, 0.33, 0.01, 0.18, 0.24, 0.18, '#f0d0d0', 'body');
    h.box(0.17, 0.24, -0.01, 0.14, 0.1, 0.14, '#b0a0c0', 'body');
    h.box(-0.17, 0.24, -0.01, 0.14, 0.1, 0.14, '#b0a0c0', 'body');
    h.box(0.22, 0.4, 0.02, 0.12, 0.34, 0.12, '#f0d0d0', 'body');
    h.box(-0.22, 0.4, 0.02, 0.12, 0.34, 0.12, '#f0d0d0', 'body');
    h.box(0, 0.53, -0.03, 0.38, 0.28, 0.3, '#f0d0d0', 'head');
    h.box(0.09, 0.51, -0.18, 0.1, 0.16, 0.12, '#000000', 'head');
    h.box(-0.09, 0.51, -0.18, 0.1, 0.16, 0.12, '#000000', 'head');
    h.box(0, 0.68, 0.01, 0.66, 0.14, 0.48, '#c090c0', 'head');
    h.box(0, 0.79, 0.02, 0.64, 0.2, 0.44, '#e0a8b8', 'head');
    h.box(0, 0.92, 0.03, 0.48, 0.2, 0.34, '#e0a8b8', 'head');
    h.box(0, 1.03, 0.04, 0.3, 0.14, 0.24, '#f0d0d0', 'head');
    h.box(0, 0.8, -0.19, 0.12, 0.1, 0.12, '#f7f2ea', 'head');
    h.box(0.21, 0.81, -0.19, 0.1, 0.1, 0.12, '#f7f2ea', 'head');
    h.box(-0.21, 0.81, -0.19, 0.1, 0.1, 0.12, '#f7f2ea', 'head');
    h.box(0, 0.94, -0.13, 0.12, 0.1, 0.12, '#f7f2ea', 'head');
    h.box(0.34, 0.56, 0.02, 0.23, 0.14, 0.26, '#c090c0', 'head');
    h.box(-0.34, 0.56, 0.02, 0.23, 0.14, 0.26, '#c090c0', 'head');
    h.box(0.35, 0.65, 0.03, 0.19, 0.14, 0.22, '#e0a8b8', 'head');
    h.box(-0.35, 0.65, 0.03, 0.19, 0.14, 0.22, '#e0a8b8', 'head');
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
