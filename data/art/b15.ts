// Arte voxel autoral do lote B15 (#0459–#0493).
// Y para cima, frente em -Z. O porte final vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #461 Weavile — bípede agachado, com coroa e gola de penas vermelhas.
const WEAVILE: SpeciesArt = {
  build(h) {
    const pelo = '#4d4b68';
    const rosto = '#777390';
    const garra = '#eee9e2';
    const pena = '#aa2c53';
    const crista = '#cf4d64';
    const luzCrista = '#dc6269';
    const gema = '#efcc58';
    const esclera = '#fff1e7';
    const iris = '#a8283d';

    h.box(0, 0.64, 0.05, 0.44, 0.32, 0.33, pelo, 'body');
    h.box(0, 0.885, 0.015, 0.33, 0.31, 0.29, pelo, 'body');
    h.box(0, 1.044, -0.035, 0.42, 0.21, 0.36, crista, 'body');

    // As garras acompanham o braço ou a perna da mesma faixa de altura.
    h.pair(0.261, 0.30, 0.018, 0.246, 0.49, 0.26, pelo, 'limb');
    h.pair(0.351, 0.066, -0.101, 0.146, 0.132, 0.287, garra, 'limb');
    h.pair(0.389, 0.941, -0.05, 0.49, 0.148, 0.18, pelo, 'limb');
    h.pair(0.632, 0.861, -0.133, 0.245, 0.159, 0.23, garra, 'limb');
    h.pair(0.711, 0.794, -0.20, 0.096, 0.145, 0.15, garra, 'limb');

    h.box(0, 1.361, -0.032, 0.65, 0.405, 0.46, rosto, 'head');
    h.box(0, 1.207, -0.102, 0.46, 0.216, 0.41, pelo, 'head');
    h.pair(0.183, 1.319, -0.267, 0.185, 0.102, 0.064, esclera, 'head');
    h.pair(0.166, 1.309, -0.305, 0.060, 0.090, 0.036, iris, 'head');
    h.box(0, 1.392, -0.279, 0.105, 0.154, 0.059, gema, 'head');

    // Leque oval com centro alto e abas laterais mais baixas.
    h.box(0, 1.726, 0.11, 0.675, 0.39, 0.31, crista, 'head');
    h.box(0, 1.941, 0.103, 0.379, 0.133, 0.25, luzCrista, 'head');
    h.pair(0.359, 1.717, 0.126, 0.327, 0.242, 0.28, crista, 'head');
    h.box(0, 1.583, 0.13, 1.09, 0.171, 0.32, pena, 'head');
    h.pair(0.413, 1.273, 0.027, 0.309, 0.12, 0.194, pena, 'head');

    h.box(0, 0.622, 0.235, 0.21, 0.16, 0.27, pena, 'tail');
    h.box(0.095, 0.613, 0.48, 0.34, 0.194, 0.33, pena, 'tail');
    h.box(-0.102, 0.76, 0.45, 0.19, 0.137, 0.39, crista, 'tail');
  },
};

// #462 Magnezone — disco metálico único com três olhos e ímãs em ferradura.
const MAGNEZONE: SpeciesArt = {
  build(h) {
    const aco = '#a8c3d5';
    const tampa = '#c9c9bf';
    const aro = '#8daabd';
    const base = '#586f85';
    const parafuso = '#8c9197';
    const ima = '#40454e';
    const branco = '#f9f6ec';
    const pupila = '#2c323b';
    const iris = '#df5c53';
    const centroIris = '#a73b37';
    const azul = '#45b9e8';
    const vermelho = '#ee6861';
    const amarelo = '#edce43';

    h.box(0, 0.996, 0.02, 1.04, 0.182, 0.77, tampa, 'body');
    h.box(0, 0.827, -0.022, 1.25, 0.24, 0.99, aco, 'body');
    h.box(0, 0.698, 0.011, 1.85, 0.095, 1.21, aro, 'body');
    h.box(0, 0.589, 0.025, 1.35, 0.16, 1.07, base, 'body');
    h.box(0, 0.453, 0.043, 0.96, 0.17, 0.77, base, 'body');
    h.pair(0.674, 0.805, -0.21, 0.36, 0.216, 0.46, aco, 'body');

    h.box(0, 0.835, -0.507, 0.45, 0.233, 0.06, branco, 'body');
    h.box(0, 0.829, -0.545, 0.216, 0.172, 0.036, iris, 'body');
    h.box(0, 0.826, -0.566, 0.088, 0.079, 0.025, centroIris, 'body');
    h.pair(0.688, 0.817, -0.441, 0.177, 0.155, 0.057, branco, 'body');
    h.pair(0.688, 0.819, -0.474, 0.027, 0.034, 0.024, pupila, 'body');

    // A antena é o pivô de cabeça; a haste fica embutida na cúpula.
    h.box(0, 1.168, 0.063, 0.092, 0.24, 0.093, amarelo, 'head');
    h.box(0, 1.304, 0.063, 0.198, 0.137, 0.195, amarelo, 'head');
    h.pair(0.644, 0.971, 0.021, 0.121, 0.27, 0.136, parafuso, 'body');
    h.pair(0.686, 1.106, 0.031, 0.266, 0.106, 0.23, tampa, 'body');

    // As ferraduras são rígidas, encaixadas sob as cápsulas, com vão entre polos.
    h.pair(0.676, 0.366, -0.009, 0.22, 0.515, 0.234, ima, 'body');
    h.pair(0.685, 0.458, -0.193, 0.211, 0.168, 0.322, ima, 'body');
    h.pair(0.678, 0.458, -0.377, 0.198, 0.17, 0.095, azul, 'body');
    h.pair(0.747, 0.196, -0.186, 0.213, 0.147, 0.30, ima, 'body');
    h.pair(0.796, 0.163, -0.352, 0.203, 0.151, 0.095, vermelho, 'body');
  },
};

// #468 Togekiss — casco branco contínuo e asas largas varridas para trás.
const TOGEKISS: SpeciesArt = {
  build(h) {
    const plumagem = '#eef2e7';
    const ventre = '#d7e1d9';
    const pena = '#e5ece4';
    const pe = '#c9d7d0';
    const vermelho = '#d45046';
    const azul = '#439bc5';
    const olho = '#2c3336';
    const boca = '#a65964';

    h.box(0, 0.480, -0.039, 1.11, 0.47, 1.33, plumagem, 'body');
    h.box(0, 0.449, 0.561, 0.77, 0.33, 0.67, pena, 'body');
    h.box(0, 0.223, -0.229, 0.69, 0.32, 0.93, ventre, 'body');
    h.box(0, 0.577, -0.618, 0.82, 0.34, 0.84, plumagem, 'head');
    h.box(0, 0.394, -0.650, 0.66, 0.316, 0.83, plumagem, 'head');

    // As três penas da crista deitam sobre o dorso, com pouca altura exposta.
    h.box(0, 0.741, -0.614, 0.236, 0.166, 0.43, plumagem, 'head');
    h.box(0, 0.805, -0.379, 0.155, 0.162, 0.42, plumagem, 'head');
    h.pair(0.246, 0.721, -0.585, 0.177, 0.144, 0.34, pena, 'head');
    h.box(-0.255, 0.777, -0.355, 0.164, 0.112, 0.38, vermelho, 'head');
    h.box(0.255, 0.777, -0.355, 0.164, 0.112, 0.38, azul, 'head');

    h.pair(0.218, 0.563, -1.042, 0.072, 0.067, 0.038, olho, 'head');
    h.box(0, 0.467, -1.064, 0.107, 0.052, 0.042, boca, 'head');

    // As pequenas manchas do peito ficam abaixo do rosto, na proa arredondada.
    h.box(-0.199, 0.351, -1.064, 0.082, 0.056, 0.040, azul, 'head');
    h.box(0.039, 0.327, -1.066, 0.080, 0.073, 0.040, vermelho, 'head');
    h.box(0.206, 0.299, -1.065, 0.078, 0.053, 0.040, azul, 'head');

    // Raiz larga junto ao dorso; os degraus afinam para fora e para trás.
    h.pair(0.412, 0.558, 0.143, 0.55, 0.190, 1.29, ventre, 'wing');
    h.pair(0.679, 0.591, 0.329, 0.54, 0.155, 1.19, plumagem, 'wing');
    h.pair(0.919, 0.615, 0.565, 0.48, 0.110, 0.99, plumagem, 'wing');
    h.pair(1.136, 0.633, 0.972, 0.30, 0.075, 0.56, plumagem, 'wing');

    h.box(0, 0.383, 0.889, 0.186, 0.126, 0.43, pena, 'tail');
    h.pair(0.148, 0.432, 0.841, 0.16, 0.110, 0.38, pena, 'tail');
    // Pés recolhidos mantêm a pose de voo junto ao ventre.
    h.pair(0.116, 0.064, 0.171, 0.123, 0.128, 0.192, pe, 'body');
  },
};

// #470 Leafeon — raposa creme com orelhas de folha e cauda folhosa erguida.
const LEAFEON: SpeciesArt = {
  build(h) {
    const creme = '#f0d99c';
    const focinho = '#f8e6ae';
    const folha = '#74b692';
    const folhaLuz = '#9bceaa';
    const folhaSombra = '#508766';
    const interior = '#996235';
    const pata = '#aa743e';
    const olho = '#704522';
    const brilho = '#fff5db';

    h.box(0, 0.695, 0.12, 0.55, 0.42, 0.99, creme, 'body');
    h.box(0, 0.937, -0.29, 0.382, 0.56, 0.37, creme, 'body');
    h.box(0, 0.85, -0.467, 0.27, 0.23, 0.163, folha, 'body');

    h.pair(0.178, 0.375, -0.303, 0.153, 0.64, 0.193, creme, 'limb');
    h.pair(0.185, 0.087, -0.36, 0.159, 0.174, 0.252, pata, 'limb');
    h.pair(0.196, 0.393, 0.489, 0.22, 0.665, 0.296, creme, 'limb');
    h.pair(0.211, 0.087, 0.523, 0.165, 0.174, 0.231, pata, 'limb');

    h.box(0, 1.211, -0.425, 0.56, 0.372, 0.45, creme, 'head');
    h.box(0, 1.105, -0.585, 0.36, 0.182, 0.28, focinho, 'head');
    h.pair(0.183, 1.209, -0.655, 0.109, 0.156, 0.060, olho, 'head');
    h.pair(0.185, 1.247, -0.687, 0.037, 0.057, 0.021, brilho, 'head');
    h.box(0, 1.099, -0.728, 0.065, 0.046, 0.029, interior, 'head');

    h.pair(0.284, 1.52, -0.353, 0.216, 0.39, 0.222, folha, 'head');
    h.pair(0.401, 1.772, -0.278, 0.104, 0.378, 0.123, folhaLuz, 'head');
    h.pair(0.294, 1.507, -0.466, 0.106, 0.247, 0.048, interior, 'head');
    h.box(0.005, 1.452, -0.626, 0.114, 0.263, 0.146, folhaSombra, 'head');
    h.box(0.087, 1.598, -0.582, 0.177, 0.132, 0.209, folha, 'head');

    // A nervura sobe da garupa até o limbo largo e a ponta fina.
    h.box(0.01, 0.895, 0.647, 0.18, 0.245, 0.28, folhaSombra, 'tail');
    h.box(0.065, 1.122, 0.799, 0.282, 0.295, 0.37, folhaSombra, 'tail');
    h.box(0.141, 1.427, 0.907, 0.34, 0.394, 0.379, folha, 'tail');
    h.box(0.246, 1.701, 0.998, 0.148, 0.259, 0.193, folhaLuz, 'tail');
  },
};

// #471 Glaceon — quadrúpede glacial com franja azul e duas fitas pendentes.
const GLACEON: SpeciesArt = {
  build(h) {
    const gelo = '#b3dfe2';
    const focinho = '#cae9e7';
    const franja = '#479fbd';
    const fita = '#4a9eb2';
    const petroleo = '#316d7b';
    const olho = '#183d49';

    h.box(0, 0.668, 0.12, 0.505, 0.385, 0.94, gelo, 'body');
    h.box(0, 0.894, -0.287, 0.36, 0.581, 0.37, gelo, 'body');
    h.box(0, 0.852, 0.169, 0.285, 0.075, 0.316, petroleo, 'body');

    h.pair(0.173, 0.375, -0.315, 0.157, 0.635, 0.19, gelo, 'limb');
    h.pair(0.185, 0.107, -0.342, 0.164, 0.214, 0.237, petroleo, 'limb');
    h.pair(0.185, 0.368, 0.457, 0.181, 0.642, 0.264, gelo, 'limb');
    h.pair(0.198, 0.107, 0.491, 0.161, 0.214, 0.227, petroleo, 'limb');

    h.box(0, 1.237, -0.414, 0.529, 0.374, 0.441, gelo, 'head');
    h.box(0, 1.112, -0.574, 0.317, 0.156, 0.222, focinho, 'head');
    h.pair(0.184, 1.222, -0.647, 0.116, 0.128, 0.069, olho, 'head');
    h.box(0, 1.369, -0.62, 0.438, 0.171, 0.114, franja, 'head');

    h.pair(0.321, 1.46, -0.332, 0.274, 0.175, 0.24, gelo, 'head');
    h.pair(0.478, 1.549, -0.237, 0.198, 0.19, 0.164, gelo, 'head');
    h.pair(0.388, 1.475, -0.454, 0.152, 0.102, 0.054, petroleo, 'head');

    // As fitas são extensões da franja, com ponteiras em cunha.
    h.pair(0.256, 1.131, -0.646, 0.104, 0.348, 0.121, fita, 'head');
    h.pair(0.314, 0.917, -0.714, 0.168, 0.195, 0.14, petroleo, 'head');

    h.box(0, 0.787, 0.664, 0.127, 0.112, 0.298, gelo, 'tail');
    h.box(-0.018, 0.854, 0.902, 0.124, 0.134, 0.261, gelo, 'tail');
    h.box(-0.048, 0.969, 1.076, 0.213, 0.191, 0.266, petroleo, 'tail');
    h.box(-0.078, 1.122, 1.209, 0.13, 0.177, 0.202, petroleo, 'tail');
  },
};

// #473 Mamoswine — mamute baixo e largo, de presas erguidas e máscara azul.
const MAMOSWINE: SpeciesArt = {
  build(h) {
    const pelo = '#8d653c';
    const dorso = '#a67a4d';
    const sombra = '#694930';
    const peloRosto = '#d8bd8b';
    const bordaMascara = '#f0e5d4';
    const mascara = '#79b5ca';
    const olho = '#191d21';
    const focinho = '#b58887';
    const narina = '#754e56';
    const marfim = '#f5ecdb';
    const basePresa = '#e0cfba';
    const casco = '#b3a293';

    h.box(0, 0.832, 0.119, 1.147, 0.727, 1.135, pelo, 'body');
    h.box(0, 1.154, 0.121, 1.007, 0.346, 1.092, pelo, 'body');
    h.box(0, 1.35, 0.095, 0.716, 0.239, 0.828, dorso, 'body');
    h.box(0, 0.675, 0.466, 0.932, 0.569, 0.815, sombra, 'body');

    h.pair(0.359, 0.348, -0.39, 0.359, 0.601, 0.436, pelo, 'limb');
    h.pair(0.365, 0.08, -0.473, 0.309, 0.16, 0.339, casco, 'limb');
    h.pair(0.357, 0.338, 0.61, 0.34, 0.584, 0.414, sombra, 'limb');
    h.pair(0.364, 0.08, 0.663, 0.278, 0.16, 0.329, casco, 'limb');

    h.box(0, 1.17, -0.456, 0.829, 0.435, 0.365, bordaMascara, 'head');
    h.box(0, 1.209, -0.643, 0.563, 0.14, 0.062, mascara, 'head');
    h.pair(0.231, 1.216, -0.653, 0.293, 0.259, 0.089, mascara, 'head');
    h.pair(0.232, 1.236, -0.704, 0.143, 0.138, 0.037, olho, 'head');
    h.box(0, 0.945, -0.626, 0.632, 0.33, 0.25, peloRosto, 'head');
    h.box(0, 0.992, -0.801, 0.294, 0.213, 0.173, focinho, 'head');
    h.pair(0.077, 0.987, -0.889, 0.04, 0.084, 0.035, narina, 'head');

    // Presas nascem junto ao focinho, descem e voltam a subir longe da face.
    h.pair(0.352, 0.655, -0.692, 0.242, 0.34, 0.277, basePresa, 'head');
    h.pair(0.493, 0.457, -0.861, 0.29, 0.218, 0.324, marfim, 'head');
    h.pair(0.637, 0.563, -1.022, 0.172, 0.254, 0.224, marfim, 'head');
    h.pair(0.663, 0.744, -1.101, 0.076, 0.174, 0.116, marfim, 'head');
  },
};

// #474 Porygon-Z — cabeça sem pescoço e corpo suspenso entre aletas azuis.
const PORYGON_Z: SpeciesArt = {
  build(h) {
    const rosa = '#c54b69';
    const rosaLuz = '#de657f';
    const rosaSombra = '#a33c5f';
    const azul = '#429bbb';
    const azulLuz = '#69b8cf';
    const azulSombra = '#317d9d';
    const amarelo = '#f6d174';
    const anel = '#8c6637';
    const pupila = '#31353b';

    h.box(0, 0.812, 0.09, 0.503, 0.567, 0.437, rosaSombra, 'body');
    h.box(0, 0.827, -0.052, 0.473, 0.45, 0.356, azul, 'body');
    h.box(0, 0.945, -0.239, 0.274, 0.241, 0.075, rosaLuz, 'body');
    h.box(0, 0.825, -0.241, 0.186, 0.09, 0.081, rosaLuz, 'body');
    h.box(0, 0.674, 0.012, 0.371, 0.31, 0.409, azulSombra, 'body');

    // Aletas em pose de voo: pontas afiladas, todas presas ao tronco.
    h.box(-0.326, 0.947, 0.036, 0.278, 0.15, 0.17, azulSombra, 'body');
    h.box(-0.522, 1.015, 0.004, 0.345, 0.198, 0.21, azul, 'body');
    h.box(-0.698, 1.086, -0.02, 0.212, 0.147, 0.172, azulLuz, 'body');
    h.box(0.316, 0.981, 0.063, 0.235, 0.197, 0.191, azulSombra, 'body');
    h.box(0.472, 1.12, 0.068, 0.278, 0.259, 0.213, azul, 'body');
    h.box(0.603, 1.28, 0.075, 0.227, 0.243, 0.19, azulLuz, 'body');
    h.box(0.688, 1.417, 0.081, 0.131, 0.123, 0.13, azulLuz, 'body');

    h.box(0, 0.465, 0.212, 0.104, 0.267, 0.142, azulSombra, 'tail');
    h.box(-0.032, 0.256, 0.286, 0.152, 0.245, 0.201, azul, 'tail');
    h.box(-0.062, 0.111, 0.312, 0.202, 0.222, 0.196, azulLuz, 'tail');

    // Só a cabeça se separa: a antiga ligação de pescoço do Porygon2 desaparece.
    h.box(0, 1.48, -0.015, 0.565, 0.404, 0.501, rosa, 'head', {
      floating: true,
      note: 'Cabeça suspensa, com vão anatômico entre cabeça e tronco na arte oficial.',
    });
    h.box(0, 1.66, 0.011, 0.44, 0.203, 0.398, rosaLuz, 'head');
    h.box(0, 1.318, -0.039, 0.437, 0.137, 0.385, rosaSombra, 'head');
    h.box(0, 1.786, 0.134, 0.136, 0.203, 0.163, rosa, 'head');
    h.box(0, 1.917, 0.196, 0.087, 0.138, 0.098, rosaLuz, 'head');
    h.box(0, 1.449, -0.389, 0.332, 0.17, 0.333, azul, 'head');
    h.box(0, 1.425, -0.546, 0.223, 0.104, 0.176, azulLuz, 'head');

    // Os dois olhos-alvo ficam na curva lateral da cabeça, à raiz do bico.
    h.pair(0.259, 1.467, -0.164, 0.125, 0.267, 0.193, amarelo, 'head');
    h.pair(0.318, 1.465, -0.176, 0.044, 0.193, 0.138, anel, 'head');
    h.pair(0.342, 1.465, -0.18, 0.031, 0.147, 0.109, amarelo, 'head');
    h.pair(0.358, 1.466, -0.187, 0.028, 0.087, 0.064, pupila, 'head');
  },
};

// #479 Rotom (base) — gota de plasma suspensa entre dois raios.
const ROTOM: SpeciesArt = {
  build(h) {
    const aura = '#93cacd';
    const raio = '#d9f9f8';
    const plasma = '#ed8d4e';
    const crista = '#f4a16a';
    const gota = '#d4773b';
    const esclera = '#fff9ec';
    const iris = '#3579af';
    const boca = '#754128';

    h.box(0, 0.73, 0, 0.57, 0.42, 0.34, aura, 'body');
    h.box(0, 0.73, 0, 0.43, 0.59, 0.32, aura, 'body');
    h.box(0, 0.42, 0.01, 0.24, 0.21, 0.22, aura, 'body');
    h.box(0, 0.248, 0.02, 0.095, 0.24, 0.15, aura, 'body');

    h.box(0, 0.74, -0.07, 0.45, 0.32, 0.29, plasma, 'head');
    h.box(0, 0.74, -0.07, 0.33, 0.43, 0.27, plasma, 'head');
    h.box(0, 0.445, -0.062, 0.17, 0.115, 0.22, gota, 'body');
    h.box(0, 1.10, 0.025, 0.23, 0.32, 0.25, aura, 'head');
    h.box(0, 1.26, 0.055, 0.145, 0.25, 0.19, aura, 'head');
    h.box(0, 1.40, 0.085, 0.065, 0.18, 0.12, aura, 'head');
    h.box(0, 1.123, -0.048, 0.105, 0.37, 0.16, crista, 'head');
    h.pair(0.137, 0.786, -0.208, 0.108, 0.145, 0.068, esclera, 'head');
    h.pair(0.128, 0.78, -0.247, 0.057, 0.098, 0.034, iris, 'head');
    h.box(0, 0.669, -0.215, 0.090, 0.022, 0.029, boca, 'head');

    // Os raios pertencem à aura, sem pivôs de pernas ou peças desligadas.
    h.pair(0.322, 0.653, 0.012, 0.19, 0.083, 0.12, aura, 'body');
    h.pair(0.467, 0.589, 0.026, 0.24, 0.092, 0.10, raio, 'body');
    h.pair(0.582, 0.530, 0.035, 0.21, 0.083, 0.093, raio, 'body');
    h.pair(0.456, 0.467, 0.042, 0.23, 0.073, 0.086, aura, 'body');
    h.pair(0.569, 0.412, 0.051, 0.25, 0.069, 0.081, raio, 'body');
    h.pair(0.74, 0.372, 0.062, 0.224, 0.055, 0.068, raio, 'body');
    h.pair(0.883, 0.341, 0.073, 0.15, 0.040, 0.057, aura, 'body');
  },
};

// #483 Dialga (normal) — quadrúpede azul com pescoço erguido e placas de prata.
const DIALGA: SpeciesArt = {
  build(h) {
    const escama = '#30476d';
    const fundo = '#263453';
    const ciano = '#81cbdc';
    const prata = '#d0dbe9';
    const placa = '#a3b4cb';
    const greva = '#859fbc';
    const gema = '#4175c4';
    const iris = '#d88571';

    h.box(0, 1.02, 0.13, 0.85, 0.50, 1.20, escama, 'body');

    // Canelas e pés da mesma fila têm o mesmo pivô na caminhada.
    h.pair(0.35, 0.65, -0.39, 0.27, 0.95, 0.35, escama, 'limb');
    h.pair(0.41, 0.19, -0.54, 0.22, 0.38, 0.37, greva, 'limb');
    h.pair(0.385, 0.66, 0.53, 0.31, 0.94, 0.45, fundo, 'limb');
    h.pair(0.47, 0.18, 0.65, 0.23, 0.36, 0.35, greva, 'limb');

    h.box(0, 1.27, -0.53, 0.74, 0.30, 0.39, prata, 'body');
    h.box(0, 1.068, -0.56, 0.32, 0.36, 0.28, placa, 'body');
    h.box(0, 1.22, -0.742, 0.20, 0.181, 0.13, gema, 'body');
    h.box(0, 1.45, -0.423, 0.43, 0.70, 0.46, escama, 'body');
    h.box(0, 1.84, -0.585, 0.325, 0.64, 0.36, escama, 'body');
    h.box(0, 1.78, -0.748, 0.125, 0.63, 0.10, ciano, 'body');

    h.box(0, 2.138, -0.67, 0.35, 0.33, 0.43, fundo, 'head');
    h.box(0, 2.065, -0.846, 0.41, 0.15, 0.31, prata, 'head');
    h.pair(0.153, 2.14, -0.885, 0.083, 0.055, 0.10, iris, 'head');
    h.pair(0.11, 2.35, -0.43, 0.13, 0.43, 0.43, ciano, 'head');
    h.pair(0.12, 2.572, -0.20, 0.085, 0.25, 0.34, placa, 'head');

    // Leque rígido da anca, com as pontas livres escalonadas para trás.
    h.box(0, 1.52, 0.42, 0.12, 0.78, 0.27, prata, 'body');
    h.pair(0.15, 1.49, 0.59, 0.20, 0.60, 0.30, placa, 'body');
    h.pair(0.31, 1.435, 0.775, 0.23, 0.42, 0.35, prata, 'body');

    h.box(0, 0.985, 0.90, 0.33, 0.25, 0.64, fundo, 'tail');
    h.box(0, 1.126, 1.30, 0.15, 0.19, 0.40, escama, 'tail');
  },
};

// #484 Palkia (normal) — bípede perolado com ombros de gema e cauda em gancho.
const PALKIA: SpeciesArt = {
  build(h) {
    const perolado = '#e6dfe5';
    const lilas = '#b9b6cb';
    const garra = '#ebedf7';
    const faixa = '#ab5798';
    const perola = '#f6b6b1';
    const sombra = '#5e5c72';
    const iris = '#cf645b';

    h.box(0, 0.88, 0.08, 0.77, 0.64, 0.60, lilas, 'body');
    h.box(0, 1.315, -0.13, 0.65, 0.68, 0.70, perolado, 'body');
    h.pair(0.17, 1.05, -0.364, 0.083, 0.52, 0.33, faixa, 'body');

    h.pair(0.33, 0.546, -0.025, 0.43, 0.77, 0.56, perolado, 'limb');
    h.pair(0.36, 0.163, 0.058, 0.35, 0.326, 0.59, garra, 'limb');
    h.pair(0.425, 1.27, -0.128, 0.28, 0.48, 0.41, lilas, 'limb');
    h.pair(0.49, 1.073, -0.425, 0.198, 0.179, 0.33, sombra, 'limb');

    // As pérolas ficam na face lateral dos discos, acima do pivô dos braços.
    h.pair(0.473, 1.503, -0.013, 0.38, 0.43, 0.45, perolado, 'body');
    h.pair(0.671, 1.515, -0.053, 0.10, 0.285, 0.285, faixa, 'body');
    h.pair(0.727, 1.522, -0.065, 0.068, 0.191, 0.191, perola, 'body');

    h.pair(0.46, 1.63, 0.23, 0.42, 0.26, 0.60, lilas, 'wing');
    h.pair(0.70, 1.80, 0.58, 0.27, 0.16, 0.64, perolado, 'wing');

    h.box(0, 1.641, -0.61, 0.43, 0.25, 0.91, perolado, 'head');
    h.box(0, 1.76, -0.698, 0.29, 0.12, 0.86, lilas, 'head');
    h.box(0, 1.53, -0.965, 0.265, 0.085, 0.32, sombra, 'head');
    h.pair(0.153, 1.631, -1.05, 0.10, 0.059, 0.107, iris, 'head');

    h.box(0, 0.745, 0.409, 0.46, 0.36, 0.65, lilas, 'tail');
    h.box(0, 0.732, 0.828, 0.28, 0.26, 0.52, perolado, 'tail');
    h.box(0, 1.019, 1.076, 0.13, 0.45, 0.16, perolado, 'tail');
  },
};

// #487 Giratina (Forma Alterada) — dragão cinza de seis patas, com asas negras e armadura dourada.
const GIRATINA: SpeciesArt = {
  build(h) {
    const escama = '#a4a4a6';
    const flanco = '#85858c';
    const cauda = '#414955';
    const carvao = '#353237';
    const faixa = '#ae4a4f';
    const ponta = '#cd565c';
    const ouro = '#ecd079';
    const placa = '#c9aa54';
    const olho = '#e96868';

    h.box(0, 0.94, 0.23, 1.04, 0.71, 1.63, escama, 'body');
    h.box(0, 1.56, -0.43, 0.70, 1.63, 0.70, escama, 'body');
    h.box(0, 1.52, -0.766, 0.39, 1.35, 0.11, carvao, 'body');
    h.box(0, 1.37, -0.829, 0.405, 0.19, 0.07, faixa, 'body');
    h.box(0, 1.78, -0.829, 0.405, 0.18, 0.07, faixa, 'body');
    h.pair(0.342, 1.56, -0.535, 0.31, 0.145, 0.52, placa, 'body');
    h.pair(0.338, 1.985, -0.534, 0.37, 0.19, 0.51, ouro, 'body');

    // O cliente divide as pernas dianteiras e traseiras por Z; o par central fica fixo no tronco.
    h.pair(0.426, 0.55, -0.45, 0.36, 0.91, 0.39, escama, 'limb');
    h.pair(0.45, 0.09, -0.54, 0.41, 0.18, 0.40, placa, 'limb');
    h.pair(0.457, 0.43, 0.135, 0.285, 0.86, 0.30, flanco, 'body');
    h.pair(0.433, 0.49, 0.74, 0.31, 0.98, 0.37, flanco, 'limb');

    // Membranas escalonadas com garras vermelhas abaixo da borda.
    h.pair(0.58, 1.70, 0.10, 0.92, 0.98, 0.51, carvao, 'wing');
    h.pair(1.20, 2.16, 0.406, 1.11, 0.44, 0.19, carvao, 'wing');
    h.pair(0.801, 1.25, 0.13, 0.114, 0.33, 0.20, ponta, 'wing');
    h.pair(1.36, 1.84, 0.477, 0.143, 0.33, 0.22, ponta, 'wing');

    h.box(0, 2.422, -0.572, 1.05, 0.22, 0.68, ouro, 'head');
    h.box(0, 2.552, -0.602, 0.53, 0.20, 0.49, ouro, 'head');
    // O centro da máscara cobre a faixa vermelha, deixando os dois olhos nas bordas.
    h.box(0, 2.293, -0.779, 0.32, 0.195, 0.40, carvao, 'head');
    h.box(0, 2.322, -0.925, 0.454, 0.065, 0.077, olho, 'head');

    h.box(0, 0.64, 1.24, 0.36, 0.35, 0.73, cauda, 'tail');
  },
};

// #493 Arceus (Normal) — quadrúpede branco de crina alongada e anel dourado vazado.
const ARCEUS: SpeciesArt = {
  build(h) {
    const marfim = '#e9e9ee';
    const sombra = '#b7bdca';
    const carvao = '#4b4d57';
    const mascara = '#343640';
    const ouro = '#d9b84e';
    const ouroClaro = '#efd36e';
    const esmeralda = '#488b5c';
    const olho = '#70b564';

    h.box(0, 1.37, 0.09, 0.80, 0.69, 1.42, marfim, 'body');
    h.box(0, 1.102, 0.105, 0.55, 0.27, 1.21, carvao, 'body');
    h.box(0, 1.78, -0.578, 0.445, 0.98, 0.392, marfim, 'body');
    h.box(0, 1.66, -0.755, 0.22, 0.64, 0.17, carvao, 'body');

    // Cada casco está na mesma fileira e no mesmo pivô da perna.
    h.pair(0.268, 0.715, -0.435, 0.205, 1.11, 0.29, marfim, 'limb');
    h.pair(0.30, 0.12, -0.491, 0.156, 0.24, 0.231, ouroClaro, 'limb');
    h.pair(0.325, 0.71, 0.639, 0.22, 1.14, 0.32, sombra, 'limb');
    h.pair(0.352, 0.11, 0.669, 0.148, 0.22, 0.224, ouroClaro, 'limb');

    h.box(0, 2.26, -0.69, 0.405, 0.36, 0.57, marfim, 'head');
    h.box(0, 2.184, -0.929, 0.32, 0.148, 0.16, mascara, 'head');
    h.pair(0.137, 2.202, -1.007, 0.104, 0.063, 0.047, olho, 'head');
    h.box(0, 2.47, -0.354, 0.275, 0.225, 0.56, marfim, 'head');
    h.box(0, 2.622, -0.075, 0.16, 0.178, 0.52, marfim, 'head');

    // A ponte superior se encaixa no lombo; as laterais deixam o aro vazado.
    h.box(0, 1.76, 0.39, 0.94, 0.15, 0.16, ouro, 'body');
    h.box(0, 0.64, 0.38, 0.93, 0.13, 0.15, ouro, 'body');
    h.pair(0.63, 1.181, 0.24, 0.13, 0.94, 0.16, ouro, 'body');
    h.pair(0.526, 1.816, 0.371, 0.193, 0.42, 0.174, ouroClaro, 'body');
    h.pair(0.525, 0.637, 0.369, 0.199, 0.408, 0.167, ouroClaro, 'body');
    h.pair(0.633, 1.53, 0.154, 0.103, 0.109, 0.061, esmeralda, 'body');

    h.box(0, 1.372, 0.884, 0.41, 0.248, 0.40, sombra, 'tail');
    h.box(0, 1.499, 1.203, 0.23, 0.172, 0.38, marfim, 'tail');
  },
};

// #459 Snover — pequeno pinheiro vivo: barrete cônico de neve branca sobre faixa
// clara do rosto com olhinhos escuros e sorriso fino, saia de casca marrom-oliva
// em zigue-zague (#7c7058/#a89880), ramos de abeto verde-azulado em V nas laterais
// (#60a090/#508070) e pés de toco com cascos ('limb' exatamente LDM/RDM).
const SNOVER: SpeciesArt = {
  build(h) {
    const neve = '#f4f6f8';
    const neveSombra = '#d8dce4';
    const rosto = '#eef2f0';
    const casca = '#7c7058';
    const cascaEscura = '#6c604c';
    const cascaClara = '#a89880';
    const folha = '#60a090';
    const folhaEscura = '#508070';
    const folhaClara = '#70b0a0';
    const iris = '#4c6862';
    const pupila = '#1e2c2a';
    const boca = '#3c4848';

    // Saia de casca marrom com faixa de zigue-zague mais clara e carvões na casca.
    h.box(0, 0.28, 0, 0.62, 0.28, 0.54, casca, 'body');
    h.box(0, 0.44, 0, 0.56, 0.14, 0.50, cascaClara, 'body');
    h.pair(0.17, 0.44, -0.21, 0.12, 0.10, 0.14, cascaEscura, 'body');
    h.pair(0.15, 0.34, -0.24, 0.10, 0.10, 0.10, cascaClara, 'body');

    // Braços em ramos de abeto em V (extremo x = ±0,505 exato → largura 1,01).
    h.pair(0.30, 0.62, -0.02, 0.20, 0.18, 0.20, folhaEscura, 'body');
    h.pair(0.42, 0.72, -0.02, 0.17, 0.20, 0.18, folha, 'body');
    h.pair(0.45, 0.81, -0.02, 0.11, 0.12, 0.16, folhaClara, 'body');

    // Pés-toco de casca com cascos frontais no chão (minY = 0 exato).
    h.pair(0.22, 0.13, 0.0, 0.22, 0.26, 0.32, cascaEscura, 'limb');
    h.pair(0.22, 0.04, -0.16, 0.24, 0.08, 0.12, cascaClara, 'limb');

    // Folha de rabo atrás.
    h.box(0, 0.30, 0.30, 0.18, 0.16, 0.24, folhaEscura, 'tail');

    // Faixa do rosto clara sob o barrete de neve cônico (maxY = 1,24 exato).
    h.box(0, 0.57, -0.01, 0.56, 0.34, 0.48, rosto, 'head');
    h.pair(0.11, 0.63, -0.22, 0.09, 0.10, 0.10, iris, 'head');
    h.pair(0.11, 0.63, -0.24, 0.05, 0.06, 0.08, pupila, 'head');
    h.box(0, 0.53, -0.22, 0.14, 0.05, 0.10, boca, 'head');
    h.box(0, 0.75, -0.01, 0.64, 0.14, 0.56, neve, 'head');
    h.pair(0.21, 0.71, -0.22, 0.10, 0.10, 0.12, neveSombra, 'head');
    h.box(0, 0.85, 0, 0.52, 0.18, 0.48, neve, 'head');
    h.box(0, 0.98, 0, 0.36, 0.18, 0.36, neve, 'head');
    h.box(0, 1.13, 0, 0.20, 0.22, 0.20, neve, 'head');
  },
};

// #460 Abomasnow — yeti-abeto coberto de neve branca (#f2f4f8) e sombra azul-lilás
// (#b0b0c0), olhos roxos/lilás ferozes sob sobrancelhas duras, barba de tufos de
// neve no peito, folhagem verde-azulada (#60a090/#507070) na cintura, mãos-folha
// erguidas e pés-folha verdes no chão ('limb' exatamente LDM/RDM, minY = 0).
const ABOMASNOW: SpeciesArt = {
  build(h) {
    const neve = '#f2f4f8';
    const neveMedia = '#e2e6ee';
    const sombraNeve = '#b0b0c0';
    const folha = '#60a090';
    const folhaEscura = '#507070';
    const iris = '#b08cd0';
    const pupila = '#2e2040';
    const boca = '#4a3044';

    // Tronco piriforme de neve com manto de ombros e franja de neve no peito.
    h.box(0, 0.72, 0.03, 0.92, 0.68, 0.80, neve, 'body');
    h.box(0, 1.14, 0.02, 1.04, 0.36, 0.80, neveMedia, 'body');
    h.box(0, 0.97, -0.36, 0.16, 0.34, 0.14, sombraNeve, 'body');
    h.pair(0.19, 1.02, -0.36, 0.16, 0.28, 0.14, neve, 'body');
    h.box(0, 1.08, -0.37, 0.12, 0.20, 0.12, neve, 'body');

    // Folhagem verde de pinheiro nas laterais da cintura.
    h.pair(0.48, 0.78, 0.04, 0.18, 0.20, 0.30, folha, 'body');

    // Braços grossos erguidos para fora em 'body' com grandes mãos-folha verdes
    // (extremos x = ±0,685 exatos → largura 1,37).
    h.pair(0.52, 1.24, 0.0, 0.28, 0.34, 0.36, neveMedia, 'body');
    h.pair(0.57, 1.45, -0.02, 0.23, 0.32, 0.34, folha, 'body');

    // Pernas grossas de neve com pés-folha verdes no chão (minY = 0 exato).
    h.pair(0.27, 0.23, 0.02, 0.28, 0.42, 0.34, sombraNeve, 'limb');
    h.pair(0.27, 0.08, -0.08, 0.38, 0.16, 0.44, folha, 'limb');
    h.pair(0.27, 0.05, -0.28, 0.30, 0.10, 0.12, folhaEscura, 'limb');

    // Tufos de folhas verdes atrás na base do dorso.
    h.box(0, 0.72, 0.44, 0.24, 0.22, 0.22, folhaEscura, 'tail');
    h.box(0, 0.84, 0.56, 0.20, 0.18, 0.16, folha, 'tail');

    // Cabeça branca com duas pontas de neve no topo (maxY = 1,73 exato).
    h.box(0, 1.43, -0.03, 0.58, 0.36, 0.50, neve, 'head');
    h.pair(0.22, 1.63, -0.02, 0.16, 0.20, 0.28, neve, 'head');
    h.pair(0.12, 1.44, -0.27, 0.12, 0.09, 0.08, iris, 'head');
    h.pair(0.12, 1.43, -0.29, 0.05, 0.05, 0.08, pupila, 'head');
    h.pair(0.12, 1.51, -0.27, 0.16, 0.05, 0.10, sombraNeve, 'head');
    h.box(0, 1.32, -0.26, 0.16, 0.09, 0.10, boca, 'head');
  },
};

// #466 Electivire — monstro elétrico pesado amarelo-ocre (#e0c070/#f0d080) com
// faixa preta larga no peito e punhos, máscara preta nos olhos vermelhos, nariz
// negro e sorriso de dentes brancos, antenas de botão amarelas na cabeça, dois
// longos cabos pretos curvados para fora com pontas vermelhas no ponto mais alto
// (maxY = 1,88) e cauda amarela listrada de preto com ponta vermelha ('tail').
const ELECTIVIRE: SpeciesArt = {
  build(h) {
    const ouro = '#e0c070';
    const ouroClaro = '#f0d080';
    const preto = '#26262c';
    const pretoFosco = '#1a1a1e';
    const vermelho = '#d83838';
    const olhoVerm = '#e02838';
    const dentes = '#f4f0e0';

    // Tronco largo amarelo-ocre cortado por faixa vertical preta no peito.
    h.box(0, 0.69, 0.03, 0.70, 0.54, 0.58, ouro, 'body');
    h.box(0, 1.12, 0.02, 0.90, 0.48, 0.66, ouroClaro, 'body');
    h.box(0, 1.05, -0.29, 0.16, 0.58, 0.12, preto, 'body');

    // Braços grossos abertos em 'body' com largas faixas pretas e mãos grandes
    // (extremo x = ±0,735 exato → largura 1,47).
    h.pair(0.52, 1.12, 0.0, 0.28, 0.32, 0.38, ouro, 'body');
    h.pair(0.60, 0.98, -0.04, 0.24, 0.16, 0.40, preto, 'body');
    h.pair(0.63, 0.82, -0.10, 0.21, 0.28, 0.30, ouroClaro, 'body');

    // Dois longos cabos pretos curvados das costas para fora com pontas vermelhas
    // (teto maxY = 1,88 exato nos pares de pontas vermelhas, fora da cabeça).
    h.pair(0.38, 1.44, 0.24, 0.20, 0.34, 0.16, preto, 'body');
    h.pair(0.50, 1.66, 0.24, 0.18, 0.24, 0.16, preto, 'body');
    h.pair(0.56, 1.80, 0.24, 0.14, 0.16, 0.14, vermelho, 'body');

    // Pernas curtas grossas amarelas com botas/pés escuros (minY = 0 exato).
    h.pair(0.26, 0.28, 0.0, 0.28, 0.44, 0.34, ouro, 'limb');
    h.pair(0.26, 0.09, -0.04, 0.30, 0.18, 0.38, '#38383e', 'limb');

    // Cauda amarela listrada de preto com ponta vermelha.
    h.box(0, 0.70, 0.36, 0.22, 0.22, 0.32, preto, 'tail');
    h.box(0, 0.78, 0.54, 0.20, 0.20, 0.30, ouro, 'tail');
    h.box(0, 0.88, 0.72, 0.18, 0.20, 0.22, vermelho, 'tail');

    // Cabeça amarela com máscara preta, olhos vermelhos, nariz negro, boca de
    // dentes e duas antenas curtas de botão amarelo.
    h.box(0, 1.49, -0.03, 0.56, 0.38, 0.48, ouro, 'head');
    h.box(0, 1.53, -0.06, 0.58, 0.12, 0.50, preto, 'head');
    h.pair(0.13, 1.53, -0.29, 0.10, 0.08, 0.10, olhoVerm, 'head');
    h.box(0, 1.44, -0.27, 0.10, 0.09, 0.14, pretoFosco, 'head');
    h.box(0, 1.34, -0.24, 0.36, 0.08, 0.14, dentes, 'head');
    h.pair(0.16, 1.70, -0.02, 0.14, 0.18, 0.14, ouroClaro, 'head');
  },
};

// #467 Magmortar — monstro de fogo amarelo-mostarda/ouro (#f0b040/#e0b040) com
// manchas vermelho-tomate (#d05030), mancha rosada (#e08080), gola preta curta,
// braços em canhões tubulares com 4 paredes de lábios amarelos separadas e alma
// retangular escura (#202020) rebaixada, crista de chama na cabeça e grandes
// labaredas vermelhas/laranjas subindo pelos ombros e na cauda curta.
const MAGMORTAR: SpeciesArt = {
  build(h) {
    const amarelo = '#f0b040';
    const amareloEscuro = '#e0b040';
    const vermelho = '#d05030';
    const laranjaChama = '#f07828';
    const rosa = '#e08080';
    const carvao = '#3c3a40';
    const bocaCanhao = '#202020';
    const olho = '#4a1e18';

    // Corpo amarelo-ouro com manto de chama vermelha, mancha rosada e gola preta.
    h.box(0, 0.84, 0.04, 0.80, 0.80, 0.62, amarelo, 'body');
    h.box(0, 1.02, -0.24, 0.44, 0.24, 0.12, vermelho, 'body');
    h.pair(0.26, 0.64, -0.27, 0.22, 0.24, 0.12, rosa, 'body');
    h.box(0, 1.30, 0.0, 0.62, 0.24, 0.56, carvao, 'body');

    // Dois canhões de mão em 'body': barril vermelho atrás, boca escura retangular
    // rebaixada (frente -0,34) e moldura de 4 paredes amarelas na frente (-0,40).
    // Inner wall: x=0,35±0,05 → 0,30..0,40; outer wall: 0,585..0,735 (maxX exato!).
    h.pair(0.49, 1.00, -0.24, 0.34, 0.18, 0.16, bocaCanhao, 'body');
    h.pair(0.50, 1.14, -0.29, 0.46, 0.12, 0.22, amarelo, 'body');
    h.pair(0.50, 0.86, -0.29, 0.46, 0.12, 0.22, amarelo, 'body');
    h.pair(0.32, 1.00, -0.29, 0.12, 0.32, 0.22, amareloEscuro, 'body');
    h.pair(0.66, 1.00, -0.29, 0.15, 0.32, 0.22, amareloEscuro, 'body');

    // Pernas amarelas fortes com pés vermelhos no chão ('limb' LDM/RDM, minY = 0).
    h.pair(0.23, 0.34, 0.0, 0.26, 0.36, 0.32, amareloEscuro, 'limb');
    h.pair(0.23, 0.11, -0.05, 0.28, 0.22, 0.34, vermelho, 'limb');

    // Labaredas vermelhas/laranjas subindo bem por fora da cabeça nos ombros e
    // pequena chama de rabo atrás ('tail').
    h.pair(0.40, 1.44, 0.26, 0.24, 0.56, 0.24, vermelho, 'tail');
    h.pair(0.42, 1.74, 0.26, 0.16, 0.20, 0.18, laranjaChama, 'tail');

    // Cabeça amarela com sobrancelha vermelha brava, olhos escuros, focinho curto
    // e crista de chama amarela/laranja (maxY = 1,88 exato).
    h.box(0, 1.53, -0.02, 0.50, 0.38, 0.44, amarelo, 'head');
    h.box(0, 1.63, -0.03, 0.52, 0.10, 0.46, vermelho, 'head');
    h.pair(0.11, 1.52, -0.23, 0.12, 0.10, 0.10, olho, 'head');
    h.box(0, 1.42, -0.26, 0.24, 0.10, 0.16, amareloEscuro, 'head');
    h.box(0, 1.73, -0.01, 0.24, 0.26, 0.22, laranjaChama, 'head');
    h.box(0, 1.82, -0.04, 0.16, 0.12, 0.16, amarelo, 'head');
  },
};

export const ART_B15: Readonly<Record<number, SpeciesArt>> = {
  459: SNOVER,
  460: ABOMASNOW,
  461: WEAVILE,
  462: MAGNEZONE,
  466: ELECTIVIRE,
  467: MAGMORTAR,
  468: TOGEKISS,
  470: LEAFEON,
  471: GLACEON,
  473: MAMOSWINE,
  474: PORYGON_Z,
  479: ROTOM,
  483: DIALGA,
  484: PALKIA,
  487: GIRATINA,
  493: ARCEUS,
};
