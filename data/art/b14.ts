// Arte voxel autoral do lote B14 (#0423–#0458).
// Y para cima, frente em -Z. O porte final vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #427 Buneary — um tufo no alto, outro na orelha enrolada, e quadris felpudos.
const BUNEARY: SpeciesArt = {
  build(h) {
    const pele = '#a57150';
    const sombra = '#8f5e43';
    const tufo = '#f4dea0';
    const laEscura = '#dfcb91';
    const rosa = '#d29595';
    const pupila = '#251e1d';
    const brilho = '#fff5db';

    h.box(0, 0.465, 0.04, 0.36, 0.40, 0.36, pele, 'body');
    h.box(0, 0.29, 0.065, 0.47, 0.27, 0.45, laEscura, 'body');
    h.box(0, 0.36, -0.02, 0.53, 0.22, 0.41, tufo, 'body');
    h.box(-0.02, 0.289, -0.162, 0.372, 0.171, 0.18, tufo, 'body');
    h.box(0, 0.33, 0.33, 0.25, 0.22, 0.22, laEscura, 'tail');

    h.pair(0.135, 0.18, 0.045, 0.17, 0.22, 0.22, laEscura, 'limb');
    h.pair(0.15, 0.083, -0.042, 0.22, 0.166, 0.33, tufo, 'limb');
    h.pair(0.275, 0.59, -0.035, 0.285, 0.125, 0.17, pele, 'limb');

    h.box(0, 0.755, -0.045, 0.62, 0.37, 0.48, pele, 'head');
    h.box(0, 0.89, -0.04, 0.53, 0.20, 0.42, pele, 'head');
    h.box(0, 0.68, -0.224, 0.35, 0.17, 0.17, pele, 'head');
    h.pair(0.18, 0.773, -0.276, 0.106, 0.148, 0.06, pupila, 'head');
    h.pair(0.163, 0.811, -0.307, 0.038, 0.05, 0.022, brilho, 'head');
    h.pair(0.192, 0.886, -0.258, 0.05, 0.049, 0.039, tufo, 'head');
    h.box(0, 0.739, -0.313, 0.074, 0.047, 0.035, rosa, 'head');

    h.box(-0.15, 1.095, 0.016, 0.16, 0.31, 0.18, sombra, 'head');
    h.box(-0.187, 1.212, 0.02, 0.22, 0.25, 0.19, pele, 'head');
    h.box(-0.172, 1.15, -0.073, 0.087, 0.185, 0.04, rosa, 'head');
    h.box(-0.203, 1.349, 0.025, 0.30, 0.165, 0.25, tufo, 'head');
    h.box(-0.22, 1.43, 0.023, 0.22, 0.105, 0.21, tufo, 'head');
    h.box(0.3, 0.932, 0.024, 0.27, 0.27, 0.34, sombra, 'head');
    h.box(0.375, 0.974, -0.036, 0.21, 0.26, 0.26, pele, 'head');
    h.box(0.427, 0.97, -0.142, 0.22, 0.181, 0.15, tufo, 'head');
    h.box(0.446, 1.033, -0.153, 0.166, 0.125, 0.143, tufo, 'head');
  },
};

// #428 Lopunny — caimento duplo até os quadris, punhos felpudos e pernas longas.
const LOPUNNY: SpeciesArt = {
  build(h) {
    const pele = '#a5775f';
    const sombra = '#805744';
    const tufo = '#f1dca2';
    const botas = '#e6ce95';
    const rosa = '#e98ea9';
    const pupila = '#251e25';

    h.box(0, 0.963, 0.051, 0.31, 0.61, 0.35, pele, 'body');
    h.box(0, 0.745, 0.088, 0.49, 0.28, 0.43, pele, 'body');
    h.box(0, 0.881, 0.329, 0.235, 0.225, 0.18, sombra, 'tail');

    // O bloco longo de cada bota é o apoio e gira junto com a coxa.
    h.pair(0.235, 0.581, 0.067, 0.31, 0.514, 0.33, pele, 'limb');
    h.pair(0.269, 0.218, -0.031, 0.18, 0.436, 0.296, botas, 'limb');
    h.pair(0.207, 1.09, -0.044, 0.186, 0.33, 0.26, sombra, 'limb');
    h.pair(0.192, 1.152, -0.218, 0.26, 0.215, 0.26, tufo, 'limb');
    h.pair(0.174, 1.256, -0.267, 0.143, 0.145, 0.153, pele, 'limb');

    h.box(0, 1.465, -0.081, 0.48, 0.425, 0.412, pele, 'head');
    h.pair(0.148, 1.456, -0.282, 0.11, 0.15, 0.062, rosa, 'head');
    h.pair(0.146, 1.449, -0.318, 0.053, 0.114, 0.028, pupila, 'head');
    h.pair(0.15, 1.63, -0.258, 0.131, 0.212, 0.133, tufo, 'head');
    h.pair(0.226, 1.793, -0.249, 0.10, 0.207, 0.105, tufo, 'head');

    // As raízes sobem antes da dobra; a seção clara abre para os lados.
    h.pair(0.206, 1.772, 0.073, 0.206, 0.49, 0.29, pele, 'head');
    h.pair(0.382, 1.506, 0.185, 0.277, 0.72, 0.315, pele, 'head');
    h.pair(0.582, 1.156, 0.211, 0.342, 0.682, 0.343, tufo, 'head');
    h.pair(0.69, 0.879, 0.228, 0.363, 0.37, 0.358, botas, 'head');
  },
};

// #438 Bonsly — tronco cônico num vaso bípede, com três esferas verdes na copa.
const BONSLY: SpeciesArt = {
  build(h) {
    const tronco = '#b09364';
    const borda = '#cca878';
    const vaso = '#806452';
    const folha = '#4ba878';
    const topo = '#78bf87';
    const sombra = '#3a765b';
    const amarelo = '#f3db77';
    const pupila = '#211e1d';
    const boca = '#98626a';

    h.box(0, 0.202, 0.025, 0.39, 0.21, 0.37, vaso, 'body');
    h.box(0, 0.282, 0.025, 0.55, 0.22, 0.48, vaso, 'body');
    h.box(0, 0.385, 0.016, 0.65, 0.17, 0.58, borda, 'body');
    h.box(0, 0.448, 0.016, 0.59, 0.10, 0.53, borda, 'body');

    h.pair(0.193, 0.168, 0.008, 0.175, 0.19, 0.23, vaso, 'limb');
    h.pair(0.218, 0.06, -0.038, 0.195, 0.12, 0.265, tronco, 'limb');

    h.box(0, 0.539, -0.016, 0.52, 0.28, 0.47, tronco, 'head');
    h.box(0.022, 0.685, 0.016, 0.43, 0.19, 0.38, tronco, 'head');
    h.box(0.051, 0.806, 0.041, 0.29, 0.19, 0.29, tronco, 'head');
    h.box(0.070, 0.934, 0.057, 0.17, 0.23, 0.21, tronco, 'head');

    h.pair(0.145, 0.587, -0.246, 0.113, 0.139, 0.049, amarelo, 'head');
    h.pair(0.144, 0.591, -0.275, 0.047, 0.075, 0.031, pupila, 'head');
    h.box(0.020, 0.728, -0.177, 0.096, 0.125, 0.044, amarelo, 'head');
    h.box(0, 0.523, -0.266, 0.137, 0.043, 0.044, boca, 'head');

    // Três galhos curtos, cada um afundado no núcleo da própria esfera.
    h.box(0.069, 1.094, 0.069, 0.106, 0.27, 0.108, tronco, 'head');
    h.box(-0.106, 0.992, 0.083, 0.34, 0.095, 0.109, tronco, 'head');
    h.box(0.229, 0.957, 0.016, 0.33, 0.10, 0.111, tronco, 'head');

    h.box(0.067, 1.251, 0.070, 0.29, 0.225, 0.28, folha, 'head');
    h.box(0.067, 1.143, 0.070, 0.209, 0.119, 0.214, sombra, 'head');
    h.box(0.067, 1.353, 0.059, 0.208, 0.116, 0.21, topo, 'head');

    h.box(-0.269, 1.018, 0.137, 0.29, 0.222, 0.28, folha, 'head');
    h.box(-0.269, 0.911, 0.137, 0.212, 0.124, 0.211, sombra, 'head');
    h.box(-0.269, 1.118, 0.124, 0.213, 0.112, 0.215, topo, 'head');

    h.box(0.350, 0.986, -0.053, 0.31, 0.225, 0.28, folha, 'head');
    h.box(0.350, 0.876, -0.053, 0.226, 0.117, 0.215, sombra, 'head');
    h.box(0.350, 1.085, -0.06, 0.227, 0.115, 0.215, topo, 'head');
  },
};

// #443 Gible — boca quase do tamanho do corpo, com nadadeira única na cabeça.
const GIBLE: SpeciesArt = {
  build(h) {
    const azul = '#527583';
    const dorso = '#456774';
    const braco = '#5c7f8e';
    const anel = '#70b4c6';
    const maxilar = '#c65334';
    const boca = '#573739';
    const lingua = '#d08783';
    const marfim = '#f6f0df';
    const pupila = '#211e23';

    h.box(0, 0.39, 0.11, 0.70, 0.54, 0.55, azul, 'body');
    h.box(0, 0.31, 0.22, 0.62, 0.35, 0.49, dorso, 'body');
    h.pair(0.27, 0.265, 0.02, 0.27, 0.34, 0.33, azul, 'limb');
    h.pair(0.29, 0.085, -0.07, 0.26, 0.17, 0.36, dorso, 'limb');
    h.pair(0.38, 0.54, -0.177, 0.25, 0.17, 0.32, braco, 'limb');

    // O fundo recuado deixa a abertura livre no perfil, entre os maxilares.
    h.box(0, 0.36, -0.24, 0.57, 0.21, 0.53, maxilar, 'head');
    h.box(0, 0.25, -0.16, 0.43, 0.16, 0.49, maxilar, 'head');
    h.box(0, 0.57, -0.21, 0.63, 0.32, 0.28, boca, 'head');
    h.box(0, 0.47, -0.365, 0.43, 0.10, 0.24, lingua, 'head');
    h.box(0, 0.79, 0.01, 0.78, 0.39, 0.69, azul, 'head');
    h.box(0, 0.82, -0.299, 0.72, 0.18, 0.43, azul, 'head');
    h.box(0, 0.737, -0.33, 0.68, 0.06, 0.36, boca, 'head');
    h.pair(0.22, 0.691, -0.441, 0.083, 0.117, 0.083, marfim, 'head');
    h.pair(0.30, 0.838, -0.491, 0.15, 0.15, 0.095, marfim, 'head');
    h.pair(0.313, 0.85, -0.522, 0.13, 0.12, 0.055, pupila, 'head');

    // Projeções laterais curtas com anel ciano e pontas azuladas.
    h.pair(0.404, 0.81, -0.068, 0.18, 0.193, 0.30, anel, 'head');
    h.pair(0.481, 0.815, -0.075, 0.14, 0.158, 0.23, azul, 'head');
    h.box(0, 0.985, 0.155, 0.185, 0.23, 0.52, azul, 'head');
    h.box(0, 1.095, 0.31, 0.145, 0.19, 0.42, azul, 'head');
    h.box(0, 1.18, 0.45, 0.095, 0.13, 0.30, azul, 'head');
    h.chain(0, 0.28, 0.41, 0, 0.018, 0.155, 2,
      [[0.38, 0.25, 0.33], [0.20, 0.13, 0.31]], dorso, 'tail');
  },
};

// #444 Gabite — bípede esguio, barbatanas em lâmina e barriga lavanda.
const GABITE: SpeciesArt = {
  build(h) {
    const azul = '#565f8a';
    const dorsal = '#444c73';
    const lavanda = '#9b9abb';
    const peito = '#cd5835';
    const marfim = '#eee9d9';
    const iris = '#ffd053';

    h.box(0, 0.892, -0.021, 0.44, 0.81, 0.47, azul, 'body');
    h.box(0, 0.51, -0.027, 0.49, 0.32, 0.50, lavanda, 'body');
    h.box(0, 0.765, -0.224, 0.40, 0.40, 0.19, peito, 'body');
    h.box(0, 1.11, -0.249, 0.245, 0.43, 0.13, peito, 'body');
    h.box(0, 1.042, 0.27, 0.145, 0.49, 0.37, dorsal, 'body');
    h.box(0, 1.277, 0.421, 0.10, 0.32, 0.19, dorsal, 'body');

    h.pair(0.305, 0.365, 0.035, 0.31, 0.47, 0.37, azul, 'limb');
    h.pair(0.35, 0.13, -0.016, 0.24, 0.26, 0.36, azul, 'limb');
    h.pair(0.357, 0.055, -0.2, 0.16, 0.11, 0.16, marfim, 'limb');
    h.pair(0.372, 0.442, -0.14, 0.103, 0.22, 0.14, marfim, 'limb');
    h.pair(0.316, 0.985, -0.018, 0.29, 0.135, 0.19, azul, 'limb');
    h.pair(0.526, 0.915, -0.048, 0.31, 0.15, 0.23, azul, 'limb');
    h.pair(0.55, 0.825, -0.155, 0.105, 0.175, 0.14, marfim, 'limb');

    h.box(0, 1.36, -0.166, 0.43, 0.325, 0.44, azul, 'head');
    h.box(0, 1.374, -0.396, 0.53, 0.156, 0.325, azul, 'head');
    h.pair(0.20, 1.302, -0.465, 0.135, 0.09, 0.145, iris, 'head');
    h.pair(0.258, 1.413, -0.201, 0.17, 0.195, 0.31, lavanda, 'head');
    h.pair(0.346, 1.421, -0.208, 0.135, 0.163, 0.27, azul, 'head');

    h.box(0, 0.53, 0.429, 0.42, 0.32, 0.49, azul, 'tail');
    h.box(0, 0.55, 0.717, 0.15, 0.34, 0.29, dorsal, 'tail');
  },
};

// #445 Garchomp — silhueta de tubarão-martelo, antebraços alados e manchas ouro.
const GARCHOMP: SpeciesArt = {
  build(h) {
    const azul = '#485374';
    const dorso = '#353c57';
    const lobos = '#535f81';
    const vermelho = '#ce5c47';
    const ouro = '#ffcb44';
    const iris = '#eabc4e';
    const marfim = '#f0ebdc';
    const boca = '#56363a';

    h.box(0, 0.77, 0.105, 0.66, 0.58, 0.60, azul, 'body');
    h.box(0, 1.26, -0.045, 0.49, 0.69, 0.48, azul, 'body');
    h.box(0, 1.147, -0.26, 0.49, 0.45, 0.18, vermelho, 'body');
    h.box(0, 1.465, -0.307, 0.31, 0.31, 0.17, vermelho, 'body');
    h.box(0, 0.844, -0.258, 0.30, 0.25, 0.234, ouro, 'body');
    h.box(0, 1.165, 0.393, 0.17, 0.58, 0.49, dorso, 'body');

    // Cada pé gira com a própria coxa. As lâminas fazem parte dos braços.
    h.pair(0.435, 0.46, 0.06, 0.43, 0.59, 0.48, azul, 'limb');
    h.pair(0.51, 0.15, -0.017, 0.32, 0.30, 0.45, azul, 'limb');
    h.pair(0.511, 0.065, -0.246, 0.21, 0.13, 0.18, marfim, 'limb');
    h.pair(0.414, 1.27, -0.036, 0.47, 0.185, 0.27, azul, 'limb');
    h.pair(0.764, 1.185, -0.048, 0.49, 0.28, 0.27, azul, 'limb');
    h.pair(0.837, 0.985, 0.022, 0.36, 0.56, 0.255, azul, 'limb');
    h.pair(1.02, 1.138, -0.09, 0.18, 0.195, 0.155, marfim, 'limb');

    h.box(0, 1.75, -0.16, 0.56, 0.34, 0.49, azul, 'head');
    h.box(0, 1.749, -0.42, 0.465, 0.205, 0.36, azul, 'head');
    h.pair(0.375, 1.858, -0.151, 0.25, 0.243, 0.49, lobos, 'head');
    h.pair(0.212, 1.644, -0.494, 0.139, 0.078, 0.13, iris, 'head');
    h.box(0, 1.794, -0.586, 0.17, 0.127, 0.067, ouro, 'head');
    h.box(0, 1.627, -0.465, 0.335, 0.078, 0.25, boca, 'head');

    h.chain(0, 0.646, 0.40, 0, -0.10, 0.37, 2,
      [[0.49, 0.37, 0.48], [0.25, 0.22, 0.49]], dorso, 'tail');
  },
};

// #447 Riolu — máscara curta, abas caídas e discos claros nos punhos azuis.
const RIOLU: SpeciesArt = {
  build(h) {
    const azul = '#548da5';
    const cauda = '#3e677e';
    const mascara = '#34343a';
    const escuro = '#404147';
    const iris = '#e67d41';
    const olho = '#f4ede3';
    const disco = '#d9dce1';
    const gola = '#ddc78d';

    h.box(0, 0.501, 0.061, 0.43, 0.38, 0.353, azul, 'body');
    h.box(0, 0.667, 0.028, 0.267, 0.252, 0.262, escuro, 'body');
    h.box(0, 0.778, 0.005, 0.255, 0.092, 0.267, gola, 'body');
    h.box(0, 0.462, 0.3, 0.172, 0.172, 0.3, cauda, 'tail');
    h.box(0, 0.582, 0.465, 0.146, 0.224, 0.17, cauda, 'tail');

    h.pair(0.166, 0.233, 0.036, 0.157, 0.409, 0.188, escuro, 'limb');
    h.pair(0.186, 0.079, -0.032, 0.226, 0.158, 0.303, escuro, 'limb');
    h.pair(0.226, 0.646, -0.042, 0.215, 0.211, 0.181, azul, 'limb');
    h.pair(0.342, 0.543, -0.106, 0.184, 0.169, 0.237, azul, 'limb');
    h.pair(0.364, 0.593, -0.138, 0.152, 0.081, 0.178, disco, 'limb');

    h.box(0, 0.991, -0.032, 0.572, 0.406, 0.439, azul, 'head');
    h.box(0, 0.869, -0.231, 0.345, 0.137, 0.203, azul, 'head');
    h.pair(0.163, 0.997, -0.236, 0.259, 0.19, 0.116, mascara, 'head');
    h.box(0, 0.936, -0.286, 0.208, 0.102, 0.123, mascara, 'head');
    h.pair(0.151, 0.991, -0.297, 0.118, 0.103, 0.035, olho, 'head');
    h.pair(0.151, 0.986, -0.315, 0.062, 0.086, 0.03, iris, 'head');

    h.pair(0.213, 1.187, 0.012, 0.158, 0.193, 0.169, azul, 'head');
    h.pair(0.235, 1.287, 0.016, 0.103, 0.117, 0.118, azul, 'head');
    h.pair(0.311, 0.866, 0.12, 0.196, 0.341, 0.263, escuro, 'head');
  },
};

// #448 Lucario — focinho longo, peitoral creme, calções azuis e três espinhos.
const LUCARIO: SpeciesArt = {
  build(h) {
    const azul = '#5089a1';
    const cauda = '#3d657b';
    const mascara = '#333238';
    const escuro = '#414148';
    const peito = '#edd398';
    const marfim = '#ebe9e8';
    const iris = '#d75856';

    h.box(0, 1.045, 0.043, 0.40, 0.66, 0.36, escuro, 'body');
    h.box(0, 1.112, -0.125, 0.29, 0.583, 0.219, peito, 'body');
    h.box(0, 1.213, -0.269, 0.117, 0.119, 0.206, marfim, 'body');

    h.pair(0.255, 0.66, 0.081, 0.366, 0.39, 0.395, azul, 'limb');
    h.pair(0.297, 0.328, 0.068, 0.185, 0.525, 0.202, escuro, 'limb');
    h.pair(0.332, 0.083, -0.032, 0.24, 0.166, 0.33, escuro, 'limb');
    h.pair(0.349, 1.155, 0.037, 0.334, 0.217, 0.198, azul, 'limb');
    h.pair(0.525, 1.012, -0.046, 0.221, 0.228, 0.259, escuro, 'limb');
    h.pair(0.548, 1.159, -0.081, 0.102, 0.209, 0.143, marfim, 'limb');

    h.box(0, 1.525, -0.083, 0.466, 0.391, 0.429, azul, 'head');
    h.box(0, 1.524, -0.283, 0.439, 0.176, 0.194, mascara, 'head');
    h.box(0, 1.447, -0.382, 0.204, 0.142, 0.265, escuro, 'head');
    h.pair(0.146, 1.547, -0.378, 0.102, 0.084, 0.041, iris, 'head');
    h.pair(0.159, 1.768, -0.038, 0.145, 0.284, 0.208, azul, 'head');
    h.pair(0.178, 1.943, -0.016, 0.103, 0.22, 0.15, azul, 'head');

    // Dois pares de apêndices nucais, afastados também em profundidade.
    h.pair(0.249, 1.412, 0.148, 0.154, 0.364, 0.211, escuro, 'head');
    h.pair(0.164, 1.347, 0.271, 0.141, 0.425, 0.197, mascara, 'head');
    h.box(0, 0.79, 0.392, 0.183, 0.194, 0.37, cauda, 'tail');
    h.box(0.105, 0.902, 0.656, 0.146, 0.231, 0.31, cauda, 'tail');
  },
};

// #425 Drifloon — balão malva arredondado, cruz amarela entre olhos pretos, nuvem fofa e duas cordas curvas com pesos.
const DRIFLOON: SpeciesArt = {
  build(h) {
    const roxo = '#806080';
    const roxoClaro = '#907098';
    const roxoBaixo = '#8a688c';
    const roxoEscuro = '#5e4460';
    const amarelo = '#e0c050';
    const corda = '#3a3040';
    const olho = '#221828';
    const nuvem = '#e4e8f0';
    const nuvemClara = '#f2f5fa';
    const branco = '#ffffff';

    // Balão de seção octogonal, arredondado embaixo, posicionado na metade superior.
    h.box(0, 0.82, 0.02, 0.80, 0.46, 0.62, roxo, 'body');
    h.box(0, 0.82, 0.02, 0.62, 0.46, 0.80, roxo, 'body');
    h.box(0, 1.06, 0.02, 0.62, 0.14, 0.58, roxoClaro, 'body');
    h.box(0, 0.56, 0.02, 0.58, 0.14, 0.52, roxoBaixo, 'body');
    h.box(0, 0.47, 0.02, 0.26, 0.14, 0.26, roxoEscuro, 'body');
    h.pair(0.15, 0.48, 0.02, 0.14, 0.18, 0.16, roxoEscuro, 'body');

    // Cruz amarela central e dois olhos pretos ovais acima/dos lados dela.
    h.box(0, 0.80, -0.40, 0.16, 0.30, 0.10, amarelo, 'body');
    h.box(0, 0.78, -0.39, 0.34, 0.14, 0.10, amarelo, 'body');
    h.pair(0.25, 0.86, -0.38, 0.13, 0.18, 0.12, olho, 'body');

    // Nuvem fofa no topo ocupando ~18% da altura total (maxY = 1,28 exato).
    h.box(0, 1.14, 0.02, 0.56, 0.16, 0.50, nuvem, 'head');
    h.pair(0.19, 1.17, 0.03, 0.24, 0.14, 0.40, nuvemClara, 'head');
    h.box(0, 1.22, 0.02, 0.32, 0.12, 0.32, branco, 'head');

    // Duas cordas finas curvas para fora terminando em pesos amarelos (minY = 0, maxX = ±0,56 exatos).
    h.pair(0.20, 0.43, 0.02, 0.14, 0.14, 0.10, corda, 'limb');
    h.pair(0.27, 0.35, 0.01, 0.14, 0.14, 0.10, corda, 'limb');
    h.pair(0.34, 0.27, 0.00, 0.14, 0.14, 0.10, corda, 'limb');
    h.pair(0.42, 0.19, -0.01, 0.14, 0.14, 0.10, corda, 'limb');
    h.pair(0.49, 0.09, -0.01, 0.14, 0.18, 0.14, amarelo, 'limb');
  },
};

// #426 Drifblim — zepelim oval roxo-cinza, cruz amarela lateral, pintas vermelhas, gola cinza, boca estrela e 4 barbatanas em leque.
const DRIFBLIM: SpeciesArt = {
  build(h) {
    const roxo = '#807090';
    const roxoClaro = '#9080a0';
    const roxoBaixo = '#786888';
    const amarelo = '#e0c050';
    const amareloBarb = '#e0d070';
    const vermelho = '#d83838';
    const vermelhoEsc = '#c02828';
    const pinta = '#d84848';
    const nuvem = '#e4e8f0';
    const nuvemClara = '#f4f6fa';
    const branco = '#ffffff';
    const nuvemSombra = '#c8d0dc';
    const baba = '#a8a0b4';
    const babaFrente = '#c0b8cc';
    const haste = '#9c94ac';
    const hasteEsc = '#8c849c';

    // Balão de zepelim oval vertical mais esbelto e vertical que Drifloon.
    h.box(0, 1.12, 0.04, 0.92, 0.56, 0.76, roxo, 'body');
    h.box(0, 1.12, 0.04, 0.66, 0.56, 0.94, roxo, 'body');
    h.box(0, 1.44, 0.04, 0.72, 0.22, 0.72, roxoClaro, 'body');
    h.box(0, 0.78, 0.04, 0.70, 0.24, 0.70, roxoBaixo, 'body');
    h.box(0, 1.54, 0.04, 0.46, 0.10, 0.50, roxoClaro, 'body');

    // Cruz amarela deslocada e as duas pintas vermelhas características.
    h.box(-0.16, 1.13, -0.41, 0.18, 0.38, 0.10, amarelo, 'body');
    h.box(-0.16, 1.10, -0.39, 0.38, 0.16, 0.10, amarelo, 'body');
    h.box(-0.44, 1.30, -0.22, 0.12, 0.16, 0.14, pinta, 'body');
    h.box(0.18, 1.22, -0.43, 0.12, 0.16, 0.12, pinta, 'body');

    // Gola cinza arrodiada na base do balão e boca vermelha em estrela abaixo dela.
    h.box(0, 0.66, 0.04, 0.76, 0.20, 0.88, baba, 'body');
    h.box(0, 0.69, -0.41, 0.34, 0.24, 0.18, babaFrente, 'body');
    h.box(0, 0.51, -0.26, 0.26, 0.22, 0.22, vermelho, 'body');
    h.pair(0.14, 0.52, -0.24, 0.16, 0.14, 0.20, vermelhoEsc, 'body');

    // Penacho branco no topo (maxY = 1,74 exato, simétrico em X).
    h.box(0, 1.61, 0.04, 0.64, 0.16, 0.52, nuvemSombra, 'head');
    h.pair(0.22, 1.63, 0.04, 0.32, 0.16, 0.46, nuvemClara, 'head');
    h.box(0, 1.68, 0.04, 0.36, 0.12, 0.36, branco, 'head');

    // Quatro apêndices em leque: par frontal longo até o chão e par lateral aberto (maxX = 0,74).
    h.pair(0.24, 0.48, -0.12, 0.20, 0.28, 0.18, haste, 'limb');
    h.pair(0.26, 0.20, -0.12, 0.34, 0.40, 0.22, amareloBarb, 'limb');
    h.pair(0.46, 0.58, 0.06, 0.30, 0.20, 0.16, hasteEsc, 'limb');
    h.pair(0.62, 0.46, 0.06, 0.24, 0.24, 0.20, amarelo, 'limb');
  },
};

// #434 Stunky — gambá pequeno roxo, máscara creme com anéis âmbar, bigodes claros e cauda espetada com listra creme.
const STUNKY: SpeciesArt = {
  build(h) {
    const roxo = '#504060';
    const roxoClaro = '#604060';
    const roxoEscuro = '#403050';
    const creme = '#f0e0c0';
    const cremeSombra = '#dccaa8';
    const focinho = '#b8a8b8';
    const ambar = '#c87a3a';
    const olho = '#1e1426';
    const nariz = '#1a1420';
    const marfim = '#fff8e8';

    h.box(0, 0.48, 0.06, 0.64, 0.34, 0.56, roxo, 'body');
    h.box(0, 0.66, 0.12, 0.20, 0.12, 0.44, creme, 'body');

    // Cauda ereta e espigada com faixa creme frontal (maxY = 1,22 e maxX = 0,50).
    h.box(0, 0.58, 0.36, 0.40, 0.28, 0.26, roxo, 'tail');
    h.box(0, 0.84, 0.48, 0.68, 0.36, 0.30, roxoClaro, 'tail');
    h.box(0, 1.08, 0.54, 0.50, 0.28, 0.26, roxo, 'tail');
    h.box(0, 1.06, 0.39, 0.22, 0.32, 0.20, creme, 'tail');
    h.pair(0.38, 0.88, 0.50, 0.24, 0.22, 0.24, roxoEscuro, 'tail');
    h.box(0, 1.17, 0.52, 0.20, 0.10, 0.20, creme, 'tail');

    h.pair(0.20, 0.19, -0.11, 0.20, 0.38, 0.20, roxo, 'limb');
    h.pair(0.20, 0.06, -0.14, 0.22, 0.12, 0.18, creme, 'limb');
    h.pair(0.21, 0.20, 0.11, 0.22, 0.40, 0.22, roxoEscuro, 'limb');
    h.pair(0.21, 0.06, 0.09, 0.22, 0.12, 0.20, cremeSombra, 'limb');

    h.box(0, 0.58, -0.26, 0.52, 0.30, 0.34, roxo, 'head');
    h.box(0, 0.72, -0.29, 0.46, 0.14, 0.30, creme, 'head');
    h.box(0, 0.61, -0.43, 0.12, 0.16, 0.10, creme, 'head');
    h.pair(0.22, 0.82, -0.27, 0.15, 0.24, 0.15, roxoEscuro, 'head');
    h.pair(0.15, 0.63, -0.42, 0.15, 0.13, 0.10, ambar, 'head');
    h.pair(0.15, 0.63, -0.45, 0.08, 0.09, 0.10, olho, 'head');
    h.box(0, 0.47, -0.44, 0.28, 0.14, 0.14, focinho, 'head');
    h.box(0, 0.49, -0.50, 0.10, 0.08, 0.10, nariz, 'head');
    h.pair(0.28, 0.48, -0.36, 0.24, 0.08, 0.08, marfim, 'head');
  },
};

// #435 Skuntank — mofeta grande e robusta, crista creme longa projetada, focinho bege com presas e cauda em pluma.
const SKUNTANK: SpeciesArt = {
  build(h) {
    const roxo = '#604060';
    const roxoClaro = '#6a4a68';
    const roxoEscuro = '#503850';
    const roxoOrelha = '#4a3448';
    const creme = '#f0e0c0';
    const focinho = '#c0b090';
    const cremePata = '#d8c8a8';
    const olho = '#201620';
    const nariz = '#1a141c';
    const marfim = '#fff8e8';

    h.box(0, 0.76, 0.06, 0.96, 0.54, 0.94, roxo, 'body');
    h.box(0, 0.92, -0.18, 0.88, 0.30, 0.56, roxoClaro, 'body');
    h.box(0, 1.05, 0.14, 0.28, 0.14, 0.84, creme, 'body');
    h.box(0, 1.00, 0.48, 0.26, 0.16, 0.24, creme, 'body');

    // Grande pluma caudal em leque sobre as costas (maxY = 1,68 exato).
    h.box(0, 0.96, 0.62, 0.58, 0.36, 0.32, roxoEscuro, 'tail');
    h.box(0, 1.30, 0.72, 1.00, 0.44, 0.36, roxo, 'tail');
    h.box(0, 1.56, 0.80, 0.56, 0.24, 0.28, roxoEscuro, 'tail');
    h.pair(0.54, 1.30, 0.72, 0.25, 0.30, 0.28, roxoEscuro, 'tail');
    h.box(0, 1.20, 0.50, 0.64, 0.20, 0.24, creme, 'tail');

    h.pair(0.34, 0.32, -0.14, 0.26, 0.64, 0.28, roxo, 'limb');
    h.pair(0.35, 0.08, -0.16, 0.28, 0.16, 0.30, focinho, 'limb');
    h.pair(0.34, 0.32, 0.14, 0.28, 0.64, 0.30, roxoEscuro, 'limb');
    h.pair(0.35, 0.08, 0.16, 0.28, 0.16, 0.30, cremePata, 'limb');

    h.box(0, 1.00, -0.46, 0.74, 0.44, 0.44, roxo, 'head');
    h.box(0, 1.24, -0.46, 0.56, 0.14, 0.38, creme, 'head');
    h.box(0, 1.14, -0.74, 0.38, 0.16, 0.32, creme, 'head');
    h.box(0, 1.16, -0.94, 0.24, 0.12, 0.22, creme, 'head');
    h.pair(0.32, 1.28, -0.42, 0.18, 0.24, 0.20, roxoOrelha, 'head');
    h.pair(0.24, 1.01, -0.66, 0.14, 0.12, 0.10, olho, 'head');
    h.box(0, 0.83, -0.74, 0.44, 0.26, 0.26, focinho, 'head');
    h.box(0, 0.89, -0.86, 0.20, 0.12, 0.10, nariz, 'head');
    h.pair(0.15, 0.69, -0.82, 0.12, 0.16, 0.14, marfim, 'head');
  },
};

// #451 Skorupi — escorpião filhote lilás-aço arredondado, olhões ciano em lágrima, pinças com ponta branca e ferrão branco em arco.
const SKORUPI: SpeciesArt = {
  build(h) {
    const lilas = '#8c88b8';
    const roxoMed = '#787098';
    const roxoEsc = '#584878';
    const ciano = '#38d0d8';
    const pupilaCiano = '#185868';
    const branco = '#f0eef8';

    h.box(0, 0.36, 0.04, 0.66, 0.38, 0.62, lilas, 'body');
    h.box(0, 0.53, 0.05, 0.56, 0.16, 0.50, roxoMed, 'body');
    h.box(0, 0.39, 0.29, 0.50, 0.26, 0.24, roxoEsc, 'body');

    h.pair(0.30, 0.13, -0.10, 0.18, 0.26, 0.16, roxoEsc, 'limb');
    h.pair(0.30, 0.13, 0.10, 0.18, 0.26, 0.16, roxoEsc, 'limb');

    h.box(0, 0.46, -0.30, 0.64, 0.40, 0.40, lilas, 'head');
    h.box(0, 0.64, -0.47, 0.20, 0.14, 0.12, roxoEsc, 'head');
    h.pair(0.17, 0.47, -0.49, 0.20, 0.23, 0.14, ciano, 'head');
    h.pair(0.17, 0.35, -0.495, 0.13, 0.16, 0.14, ciano, 'head');
    h.pair(0.15, 0.49, -0.54, 0.08, 0.10, 0.10, pupilaCiano, 'head');

    h.pair(0.38, 0.35, -0.28, 0.25, 0.22, 0.32, roxoMed, 'body');
    h.pair(0.38, 0.34, -0.44, 0.14, 0.15, 0.14, branco, 'body');

    h.box(0, 0.58, 0.32, 0.24, 0.28, 0.24, roxoEsc, 'tail');
    h.box(0, 0.79, 0.33, 0.22, 0.28, 0.22, roxoMed, 'tail');
    h.box(0, 0.98, 0.22, 0.20, 0.24, 0.26, roxoEsc, 'tail');
    h.box(0, 1.07, 0.06, 0.18, 0.22, 0.24, roxoMed, 'tail');
    h.box(0, 1.12, -0.09, 0.18, 0.18, 0.20, branco, 'tail');
    h.box(0, 1.15, -0.18, 0.12, 0.16, 0.14, branco, 'tail');
  },
};

// #452 Drapion — escorpião-rei vinho/ameixa em placas, presas brancas curvas, pinças abertas erguidas e cauda imensa com ferrão branco.
const DRAPION: SpeciesArt = {
  build(h) {
    const roxoBase = '#784878';
    const roxoEsc = '#5c3464';
    const roxoProf = '#46264e';
    const lava = '#a878b8';
    const branco = '#f2eef8';
    const olho = '#48c8d0';

    h.pair(0.43, 0.17, -0.14, 0.24, 0.34, 0.22, roxoProf, 'limb');
    h.pair(0.43, 0.17, 0.14, 0.24, 0.34, 0.22, roxoEsc, 'limb');

    h.box(0, 0.43, 0.06, 0.88, 0.34, 0.78, roxoEsc, 'body');
    h.box(0, 0.62, 0.08, 0.96, 0.30, 0.72, roxoBase, 'body');
    h.box(0, 0.79, 0.10, 0.80, 0.22, 0.58, lava, 'body');

    h.box(0, 0.60, -0.38, 0.64, 0.34, 0.38, roxoBase, 'head');
    h.box(0, 0.77, -0.36, 0.56, 0.14, 0.34, lava, 'head');
    h.pair(0.16, 0.62, -0.56, 0.13, 0.11, 0.14, olho, 'head');
    h.pair(0.28, 0.46, -0.54, 0.20, 0.14, 0.22, branco, 'head');
    h.pair(0.34, 0.54, -0.64, 0.12, 0.20, 0.14, branco, 'head');
    h.box(0, 0.48, -0.55, 0.24, 0.08, 0.14, roxoProf, 'head');

    h.pair(0.49, 0.76, -0.06, 0.24, 0.36, 0.28, roxoEsc, 'body');
    h.pair(0.56, 1.02, -0.10, 0.25, 0.32, 0.30, roxoBase, 'body');
    h.pair(0.49, 1.16, -0.14, 0.13, 0.22, 0.18, branco, 'body');
    h.pair(0.61, 1.20, -0.12, 0.13, 0.20, 0.18, branco, 'body');

    h.box(0, 0.78, 0.40, 0.32, 0.34, 0.32, roxoProf, 'tail');
    h.box(0, 1.05, 0.46, 0.30, 0.34, 0.30, roxoEsc, 'tail');
    h.box(0, 1.31, 0.40, 0.28, 0.32, 0.30, roxoBase, 'tail');
    h.box(0, 1.52, 0.24, 0.26, 0.28, 0.32, roxoEsc, 'tail');
    h.box(0, 1.64, 0.04, 0.22, 0.20, 0.28, branco, 'tail');
    h.box(0, 1.56, -0.12, 0.14, 0.20, 0.20, branco, 'tail');
  },
};

// #453 Croagunk — sapo azul-celeste carrancudo de olhos amarelos, bolsas laranja nas bochechas, mãos pretas listradas e cinto branco/preto.
const CROAGUNK: SpeciesArt = {
  build(h) {
    const azul = '#588cc8';
    const azulEsc = '#4470a8';
    const amarelo = '#f0d838';
    const preto = '#24242c';
    const laranja = '#f0a848';
    const laranjaClaro = '#f8bc5c';
    const laranjaMao = '#f09040';
    const branco = '#f4f2ec';

    h.pair(0.17, 0.16, 0.02, 0.20, 0.26, 0.22, azul, 'limb');
    h.pair(0.18, 0.06, -0.02, 0.24, 0.12, 0.30, preto, 'limb');

    h.box(0, 0.42, 0.02, 0.52, 0.42, 0.42, azul, 'body');
    h.box(0, 0.33, 0.02, 0.56, 0.17, 0.46, branco, 'body');
    h.box(0, 0.33, 0.02, 0.58, 0.07, 0.48, preto, 'body');

    h.pair(0.29, 0.48, -0.02, 0.18, 0.28, 0.18, azul, 'body');
    h.pair(0.39, 0.36, -0.06, 0.16, 0.20, 0.24, preto, 'body');
    h.pair(0.39, 0.42, -0.14, 0.12, 0.07, 0.14, laranjaMao, 'body');

    h.box(0, 0.70, -0.06, 0.68, 0.30, 0.50, azul, 'head');
    h.box(0, 0.96, -0.05, 0.60, 0.36, 0.46, azul, 'head');
    h.pair(0.16, 0.96, -0.28, 0.16, 0.17, 0.14, amarelo, 'head');
    h.pair(0.16, 1.045, -0.285, 0.20, 0.09, 0.15, azulEsc, 'head');
    h.pair(0.16, 0.935, -0.32, 0.08, 0.08, 0.12, preto, 'head');
    h.pair(0.28, 0.81, -0.25, 0.19, 0.18, 0.20, laranja, 'head');
    h.pair(0.28, 0.83, -0.34, 0.11, 0.11, 0.10, laranjaClaro, 'head');
    h.box(0, 0.65, -0.30, 0.40, 0.10, 0.14, preto, 'head');
    h.pair(0.12, 0.62, -0.35, 0.07, 0.10, 0.12, branco, 'head');
  },
};

// #454 Toxicroak — sapo assassino alto azul-vivo, grande saco vermelho no peito, crista varrida para trás, garras vermelhas e cinto branco.
const TOXICROAK: SpeciesArt = {
  build(h) {
    const azul = '#4078cc';
    const azulEsc = '#2e5ca4';
    const azulClaro = '#5c94e0';
    const vermelho = '#e05858';
    const coralClaro = '#f07868';
    const garra = '#e04848';
    const preto = '#25242e';
    const branco = '#f2f0ea';
    const amarelo = '#f0d040';

    h.pair(0.30, 0.40, 0.01, 0.24, 0.80, 0.24, azul, 'limb');
    h.pair(0.33, 0.075, -0.05, 0.26, 0.15, 0.32, azulEsc, 'limb');
    h.pair(0.33, 0.07, -0.20, 0.22, 0.11, 0.14, vermelho, 'limb');

    h.box(0, 0.73, 0.02, 0.56, 0.09, 0.38, branco, 'body');
    h.box(0, 0.95, 0.02, 0.64, 0.46, 0.36, azul, 'body');
    h.pair(0.27, 1.02, -0.06, 0.12, 0.28, 0.34, preto, 'body');
    h.box(0, 1.19, 0.02, 0.46, 0.16, 0.34, preto, 'body');
    h.box(0, 1.02, -0.16, 0.42, 0.34, 0.30, vermelho, 'body');
    h.box(0, 1.03, -0.28, 0.28, 0.24, 0.18, coralClaro, 'body');

    h.box(0, 1.35, -0.04, 0.46, 0.30, 0.40, azul, 'head');
    h.pair(0.12, 1.38, -0.24, 0.15, 0.14, 0.14, amarelo, 'head');
    h.pair(0.12, 1.44, -0.24, 0.18, 0.08, 0.16, azulEsc, 'head');
    h.box(0, 1.275, -0.25, 0.34, 0.09, 0.16, preto, 'head');
    h.pair(0.12, 1.25, -0.29, 0.06, 0.10, 0.12, branco, 'head');
    h.box(0, 1.51, 0.06, 0.22, 0.16, 0.24, azul, 'head');
    h.box(0, 1.59, 0.20, 0.16, 0.14, 0.22, azul, 'head');
    h.box(0, 1.65, 0.32, 0.11, 0.12, 0.16, azulClaro, 'head');

    h.pair(0.37, 1.02, -0.02, 0.24, 0.34, 0.22, azul, 'body');
    h.pair(0.49, 0.84, -0.07, 0.20, 0.24, 0.20, preto, 'body');
    h.pair(0.60, 0.88, -0.05, 0.15, 0.12, 0.26, garra, 'body');
  },
};

export const ART_B14: Readonly<Record<number, SpeciesArt>> = {
  425: DRIFLOON,
  426: DRIFBLIM,
  427: BUNEARY,
  428: LOPUNNY,
  434: STUNKY,
  435: SKUNTANK,
  438: BONSLY,
  443: GIBLE,
  444: GABITE,
  445: GARCHOMP,
  447: RIOLU,
  448: LUCARIO,
  451: SKORUPI,
  452: DRAPION,
  453: CROAGUNK,
  454: TOXICROAK,
};
