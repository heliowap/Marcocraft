// Arte voxel autoral do lote B19 (#0588–#0618): as famílias de Litwick e Axew.
// Y para cima, frente em -Z. A normalização ajusta as proporções ao porte.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #607 Litwick — cera escorrida em torno de um só olho; chama curta em gota.
const LITWICK: SpeciesArt = {
  build(h) {
    const cera = '#c9cce6';
    const franja = '#f1f0fa';
    const ceraFria = '#adb5da';
    const azul = '#7b9bdb';
    const violeta = '#7968af';

    h.box(0, 0.06, 0.01, 0.53, 0.12, 0.49, cera, 'body');
    h.box(0, 0.086, 0.035, 0.68, 0.12, 0.34, ceraFria, 'body');
    h.box(0, 0.254, 0, 0.58, 0.38, 0.49, cera, 'head');
    h.pair(0.31, 0.20, 0.035, 0.14, 0.19, 0.19, ceraFria, 'body');

    // O manto branco desce mais de um lado e encobre o segundo olho.
    h.box(0, 0.471, 0.01, 0.74, 0.205, 0.484, franja, 'head');
    h.box(0, 0.49, -0.007, 0.589, 0.19, 0.567, franja, 'head');
    h.box(0, 0.558, 0.006, 0.538, 0.15, 0.461, franja, 'head');
    h.box(-0.19, 0.399, -0.087, 0.32, 0.20, 0.454, franja, 'head');
    h.box(-0.244, 0.334, -0.091, 0.17, 0.13, 0.423, franja, 'head');
    h.box(0.275, 0.419, -0.044, 0.16, 0.17, 0.45, franja, 'head');
    h.box(0.131, 0.298, -0.239, 0.089, 0.117, 0.056, '#f4d45d', 'head');
    h.box(-0.024, 0.204, -0.238, 0.086, 0.022, 0.044, '#565471', 'head');
    h.box(-0.073, 0.22, -0.237, 0.021, 0.042, 0.041, '#565471', 'head');
    h.box(0.026, 0.22, -0.239, 0.023, 0.043, 0.047, '#565471', 'head');

    // A poça no topo e o núcleo claro deixam a chama legível de perto.
    h.box(0, 0.622, 0.022, 0.40, 0.081, 0.35, ceraFria, 'head');
    h.box(0, 0.725, 0.025, 0.284, 0.19, 0.22, azul, 'head');
    h.box(0.022, 0.835, 0.025, 0.234, 0.17, 0.19, violeta, 'head');
    h.box(0.062, 0.926, 0.035, 0.143, 0.14, 0.133, violeta, 'head');
    h.box(0.096, 1.014, 0.044, 0.064, 0.087, 0.072, violeta, 'head');
    h.box(0.015, 0.742, -0.081, 0.086, 0.103, 0.044, '#d0d5f3', 'head');
  },
};

// #608 Lampent — luminária suspensa, com chama sinuosa dentro do vidro.
const LAMPENT: SpeciesArt = {
  build(h) {
    const ferro = '#38343d';
    const ferroFrio = '#3e4655';
    const vidro = '#adcce2';
    const vidroClaro = '#c7daef';
    const chama = '#789fdd';

    // Vidro facetado entre a cúpula larga e o pequeno pé pendente.
    h.box(0, 0.752, 0, 0.45, 0.41, 0.37, vidro, 'head');
    h.box(0, 0.761, 0, 0.36, 0.34, 0.45, vidroClaro, 'head');
    h.box(0, 0.595, 0.015, 0.34, 0.14, 0.31, vidro, 'head');
    h.box(0, 0.589, 0.012, 0.235, 0.23, 0.26, ferro, 'body');
    h.box(0, 0.468, 0.014, 0.32, 0.073, 0.288, ferroFrio, 'body');
    h.box(0, 0.419, 0.014, 0.112, 0.10, 0.136, ferro, 'body');

    h.box(0, 0.947, 0, 0.72, 0.072, 0.59, '#a29abf', 'head');
    h.box(0, 1.005, -0.002, 0.86, 0.091, 0.65, ferro, 'head');
    h.box(0, 1.071, 0.019, 0.62, 0.11, 0.49, ferro, 'head');
    h.box(0, 1.137, 0.037, 0.36, 0.103, 0.31, ferro, 'head');
    h.box(0, 1.243, 0.053, 0.106, 0.185, 0.144, ferro, 'head');

    // Silhueta em S sob a aba. As caixas do vidro são opacas: o fogo
    // aparece em relevo baixo no painel, enquadrado pelos dois olhos.
    h.box(0.029, 0.653, -0.220, 0.137, 0.109, 0.057, chama, 'head');
    h.box(0.026, 0.728, -0.226, 0.11, 0.119, 0.064, chama, 'head');
    h.box(-0.027, 0.805, -0.238, 0.105, 0.114, 0.055, '#8376c2', 'head');
    h.box(-0.053, 0.884, -0.221, 0.068, 0.10, 0.047, '#8376c2', 'head');
    h.box(0.046, 0.671, -0.25, 0.050, 0.050, 0.030, '#e3e7fb', 'head');
    h.pair(0.146, 0.747, -0.217, 0.069, 0.106, 0.058, '#ffe16f', 'head');

    // Braços de ferro curvados para baixo, com vãos nos ganchos.
    h.pair(0.196, 0.485, 0.02, 0.23, 0.073, 0.092, ferro, 'body');
    h.pair(0.319, 0.434, 0.028, 0.18, 0.098, 0.092, ferroFrio, 'body');
    h.pair(0.424, 0.351, 0.033, 0.13, 0.133, 0.098, ferroFrio, 'body');
    h.pair(0.475, 0.248, 0.037, 0.113, 0.151, 0.112, ferro, 'body');
    h.pair(0.425, 0.168, 0.041, 0.148, 0.086, 0.114, ferro, 'body');
    h.pair(0.361, 0.209, 0.042, 0.081, 0.131, 0.106, ferro, 'body');
  },
};

// #609 Chandelure — globo gradeado, quatro castiçais e labareda central alta.
const CHANDELURE: SpeciesArt = {
  build(h) {
    const ferro = '#3d3744';
    const ferroFrio = '#464050';
    const vidro = '#b7c9e6';
    const vidroClaro = '#cad6ed';
    const chamaAzul = '#799fdf';
    const chamaRoxa = '#7e6abb';

    h.box(0, 0.651, 0, 0.56, 0.384, 0.43, vidro, 'head');
    h.box(0, 0.658, 0, 0.437, 0.446, 0.57, vidroClaro, 'head');
    h.box(0, 0.653, 0, 0.58, 0.035, 0.586, ferroFrio, 'head');
    h.pair(0.113, 0.66, 0, 0.033, 0.431, 0.613, ferro, 'head');
    h.pair(0.117, 0.654, -0.32, 0.118, 0.112, 0.067, '#ffdb63', 'head');
    h.box(0, 0.891, 0, 0.337, 0.113, 0.32, ferro, 'head');
    h.box(0, 0.455, 0.002, 0.47, 0.175, 0.389, ferro, 'body');
    h.box(0, 0.345, 0.004, 0.174, 0.164, 0.181, ferro, 'body');

    // Cada lado bifurca no mesmo arco: castiçal exterior recuado,
    // castiçal interior adiantado, com quatro pontas visíveis de frente.
    h.pair(0.389, 0.389, -0.032, 0.428, 0.065, 0.234, ferro, 'body');
    h.pair(0.602, 0.457, 0.03, 0.178, 0.167, 0.157, ferroFrio, 'body');
    h.pair(0.671, 0.609, 0.09, 0.103, 0.291, 0.133, ferro, 'body');
    h.pair(0.421, 0.524, -0.153, 0.08, 0.334, 0.118, ferro, 'body');
    h.pair(0.676, 0.791, 0.09, 0.148, 0.163, 0.153, chamaAzul, 'body');
    h.pair(0.714, 0.918, 0.086, 0.075, 0.149, 0.079, chamaRoxa, 'body');
    h.pair(0.414, 0.737, -0.156, 0.124, 0.153, 0.13, chamaAzul, 'body');
    h.pair(0.446, 0.839, -0.174, 0.067, 0.129, 0.073, chamaRoxa, 'body');

    // A chama maior nasce estreita, abre uma barriga e dobra-se no alto.
    h.box(-0.02, 1.009, 0.009, 0.133, 0.192, 0.163, chamaAzul, 'head');
    h.box(0.036, 1.128, 0.006, 0.174, 0.195, 0.181, chamaRoxa, 'head');
    h.box(0.085, 1.268, 0.049, 0.18, 0.192, 0.154, chamaRoxa, 'head');
    h.box(0.033, 1.419, 0.098, 0.083, 0.19, 0.095, chamaRoxa, 'head');
  },
};

// #610 Axew — cabeça arredondada com crista única, presas curtas de marfim.
const AXEW: SpeciesArt = {
  build(h) {
    const pele = '#8fa48a';
    const ventre = '#a0b79a';
    const crista = '#4d5939';
    const gola = '#7aa66a';
    const marfim = '#e4e6b5';

    h.box(0, 0.435, 0.13, 0.508, 0.434, 0.473, pele, 'body');
    h.box(0, 0.43, -0.057, 0.395, 0.339, 0.21, ventre, 'body');
    h.box(0, 0.648, 0.019, 0.439, 0.27, 0.402, gola, 'body');
    h.box(0, 0.566, -0.158, 0.238, 0.16, 0.16, gola, 'body');

    h.pair(0.193, 0.246, 0.122, 0.242, 0.374, 0.31, pele, 'limb');
    h.pair(0.205, 0.075, 0.071, 0.205, 0.15, 0.251, '#768973', 'limb');
    h.pair(0.285, 0.529, -0.048, 0.236, 0.208, 0.24, pele, 'limb');
    h.pair(0.368, 0.52, -0.128, 0.16, 0.14, 0.211, ventre, 'limb');

    h.box(0, 0.846, -0.139, 0.544, 0.396, 0.452, pele, 'head');
    h.box(0, 0.763, -0.338, 0.429, 0.188, 0.251, pele, 'head');
    h.box(0, 0.719, -0.342, 0.28, 0.075, 0.262, crista, 'head');
    h.pair(0.277, 0.75, -0.313, 0.258, 0.088, 0.159, marfim, 'head');
    h.pair(0.413, 0.735, -0.326, 0.124, 0.048, 0.085, marfim, 'head');

    // Face estreita: olhos grandes nos cantos da cabeça e crista em cunha.
    h.pair(0.226, 0.868, -0.317, 0.145, 0.173, 0.158, crista, 'head');
    h.pair(0.261, 0.874, -0.354, 0.104, 0.135, 0.105, '#f4eadb', 'head');
    h.pair(0.293, 0.875, -0.378, 0.059, 0.096, 0.077, '#b9584b', 'head');
    h.box(0, 1.021, -0.188, 0.421, 0.155, 0.414, crista, 'head');
    h.box(0, 1.106, -0.019, 0.289, 0.189, 0.252, crista, 'head');
    h.box(0, 1.246, 0.066, 0.141, 0.18, 0.143, crista, 'head');

    h.box(0, 0.384, 0.375, 0.294, 0.215, 0.297, pele, 'tail');
    h.box(0, 0.403, 0.531, 0.171, 0.129, 0.204, pele, 'tail');
  },
};

// #611 Fraxure — carapaça verde sobre quadris cinza; boca aberta entre lanças.
const FRAXURE: SpeciesArt = {
  build(h) {
    const verde = '#739967';
    const verdeClaro = '#8fb17b';
    const cinza = '#62616a';
    const presa = '#898b92';
    const rubro = '#b95349';

    h.box(0, 0.51, 0.105, 0.686, 0.494, 0.547, cinza, 'body');
    h.box(0, 0.778, 0.044, 0.675, 0.415, 0.509, verde, 'body');
    h.box(0, 0.711, -0.188, 0.416, 0.294, 0.208, verdeClaro, 'body');
    h.box(0, 0.488, -0.166, 0.156, 0.139, 0.07, rubro, 'body');

    h.pair(0.268, 0.252, 0.095, 0.295, 0.411, 0.374, cinza, 'limb');
    h.pair(0.304, 0.069, 0.027, 0.256, 0.138, 0.319, cinza, 'limb');
    h.pair(0.318, 0.06, -0.129, 0.228, 0.10, 0.103, rubro, 'limb');
    h.pair(0.408, 0.745, -0.012, 0.365, 0.197, 0.237, verde, 'limb');
    h.pair(0.61, 0.715, -0.066, 0.148, 0.103, 0.142, rubro, 'limb');

    // Cabeça projetada, com focinho superior e maxilar inferior recuado.
    h.box(0, 1.022, -0.155, 0.486, 0.398, 0.409, verde, 'head');
    h.box(0, 1.072, -0.367, 0.415, 0.153, 0.28, presa, 'head');
    h.box(0, 0.875, -0.344, 0.334, 0.104, 0.262, cinza, 'head');
    h.box(0, 0.959, -0.375, 0.289, 0.186, 0.179, '#573744', 'head');
    h.box(0, 0.914, -0.445, 0.212, 0.081, 0.108, '#c78186', 'head');
    h.pair(0.213, 1.134, -0.404, 0.096, 0.075, 0.082, '#e98972', 'head');
    h.pair(0.392, 1.012, -0.395, 0.444, 0.108, 0.215, presa, 'head');
    h.pair(0.641, 1.025, -0.477, 0.219, 0.052, 0.112, rubro, 'head');
    h.box(0, 1.22, -0.118, 0.252, 0.274, 0.278, verde, 'head');
    h.box(0, 1.173, 0.063, 0.193, 0.196, 0.218, verdeClaro, 'head');

    h.box(0, 0.455, 0.405, 0.353, 0.289, 0.293, cinza, 'tail');
    h.box(0, 0.531, 0.602, 0.233, 0.257, 0.266, cinza, 'tail');
    h.box(0, 0.65, 0.736, 0.123, 0.187, 0.165, rubro, 'tail');
  },
};

// #612 Haxorus — placas de ouro oliváceo e duas lâminas verticais cor de brasa.
const HAXORUS: SpeciesArt = {
  build(h) {
    const placa = '#a8a045';
    const placaClara = '#bdb456';
    const vinco = '#817938';
    const carvao = '#47464d';
    const brasa = '#bd4c39';

    h.box(0, 0.583, 0.132, 0.654, 0.500, 0.593, placa, 'body');
    h.box(0, 0.846, -0.059, 0.456, 0.535, 0.548, carvao, 'body');
    h.box(0, 0.525, -0.132, 0.43, 0.327, 0.351, placaClara, 'body');
    h.box(0, 1.105, -0.032, 0.564, 0.365, 0.481, placa, 'body');
    h.box(0, 1.268, -0.177, 0.517, 0.299, 0.425, placaClara, 'body');

    // Patas digitígradas: coxa protegida, pé escuro e garras à frente.
    h.pair(0.307, 0.379, 0.095, 0.333, 0.436, 0.397, placa, 'limb');
    h.pair(0.378, 0.148, 0.062, 0.239, 0.296, 0.314, carvao, 'limb');
    h.pair(0.411, 0.05, -0.092, 0.157, 0.08, 0.173, brasa, 'limb');
    h.pair(0.369, 0.955, -0.096, 0.294, 0.389, 0.251, placa, 'limb');
    h.pair(0.459, 0.755, -0.175, 0.123, 0.135, 0.152, brasa, 'limb');

    // Focinho escuro e os gumes ascendentes em torno da viseira.
    h.box(0, 1.421, -0.392, 0.401, 0.224, 0.383, placaClara, 'head');
    h.box(0, 1.288, -0.49, 0.333, 0.269, 0.347, carvao, 'head');
    h.pair(0.144, 1.376, -0.648, 0.097, 0.074, 0.088, '#dd6856', 'head');
    h.pair(0.211, 1.335, -0.465, 0.161, 0.407, 0.266, carvao, 'head');
    h.pair(0.25, 1.361, -0.603, 0.114, 0.348, 0.183, brasa, 'head');
    h.pair(0.289, 1.623, -0.521, 0.078, 0.247, 0.144, brasa, 'head');
    h.pair(0.206, 1.151, -0.664, 0.078, 0.179, 0.113, brasa, 'head');

    // Cauda pesada e em contracurva, escura só na ponta.
    h.box(0, 0.579, 0.442, 0.431, 0.388, 0.467, placa, 'tail');
    h.box(0, 0.745, 0.744, 0.274, 0.478, 0.327, vinco, 'tail');
    h.box(0, 1.069, 0.871, 0.108, 0.302, 0.142, carvao, 'tail');
  },
};

export const ART_B19: Readonly<Record<number, SpeciesArt>> = {
  607: LITWICK,
  608: LAMPENT,
  609: CHANDELURE,
  610: AXEW,
  611: FRAXURE,
  612: HAXORUS,
};
