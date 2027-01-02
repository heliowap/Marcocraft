// Arte voxel autoral do lote B09 (#0252–#0285). Y-up, frente em -Z.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #252 Treecko — lagartixa de cabeça bilobada, ventre rosa e cauda escura bifurcada.
const TREECKO: SpeciesArt = {
  build(h) {
    const lima = '#bddb76';
    const verde = '#92bd51';
    const cauda = '#719467';
    const ventre = '#eb999b';
    const garganta = '#ce657a';
    const iris = '#f8d258';
    const pupila = '#23211b';

    h.box(0, 0.46, 0.02, 0.30, 0.44, 0.24, verde, 'body');
    h.box(0, 0.43, -0.11, 0.215, 0.29, 0.07, ventre, 'body');
    h.box(0, 0.60, -0.112, 0.13, 0.18, 0.08, garganta, 'body');

    // O focinho curto avança abaixo dos olhos, e os dois lobos sobem acima deles.
    h.box(0, 0.87, -0.083, 0.44, 0.31, 0.32, lima, 'head');
    h.pair(0.107, 1.052, -0.07, 0.174, 0.244, 0.235, lima, 'head');
    h.box(0, 0.742, -0.211, 0.262, 0.164, 0.224, lima, 'head');
    h.pair(0.153, 0.909, -0.235, 0.151, 0.193, 0.123, iris, 'head');
    h.pair(0.16, 0.926, -0.29, 0.034, 0.134, 0.034, pupila, 'head');

    // Os braços sobem um degrau no punho e outro no dedo erguido.
    h.pair(0.236, 0.627, -0.004, 0.22, 0.075, 0.087, lima, 'limb');
    h.pair(0.355, 0.652, -0.026, 0.09, 0.082, 0.088, lima, 'limb');
    h.pair(0.363, 0.704, -0.035, 0.044, 0.065, 0.058, lima, 'limb');

    // O dedo central se projeta da base larga e os dois laterais abrem o apoio.
    h.pair(0.105, 0.161, 0.024, 0.084, 0.274, 0.091, lima, 'limb');
    h.pair(0.115, 0.042, -0.035, 0.126, 0.084, 0.196, lima, 'limb');
    h.pair(0.167, 0.032, -0.07, 0.059, 0.064, 0.104, lima, 'limb');
    h.pair(0.063, 0.032, -0.07, 0.059, 0.064, 0.104, lima, 'limb');

    // As pontas espessas se separam em X, deixando uma fenda no fim da cauda.
    h.box(0, 0.31, 0.154, 0.148, 0.126, 0.212, cauda, 'tail');
    h.pair(0.098, 0.244, 0.308, 0.185, 0.155, 0.30, cauda, 'tail');
    h.pair(0.157, 0.264, 0.474, 0.131, 0.135, 0.188, cauda, 'tail');
  },
};

// #253 Grovyle — lagarto esguio com leques nos punhos e uma folha arqueada na nuca.
const GROVYLE: SpeciesArt = {
  build(h) {
    const pele = '#9acb98';
    const folha = '#62865e';
    const peito = '#e78f8e';
    const barriga = '#cf777b';
    const iris = '#f0d182';
    const pupila = '#282821';

    h.box(0, 0.53, 0.04, 0.27, 0.43, 0.25, pele, 'body');
    h.box(0, 0.78, -0.02, 0.176, 0.33, 0.17, pele, 'body');
    h.box(0, 0.72, -0.11, 0.136, 0.35, 0.064, peito, 'body');
    h.box(0, 0.55, -0.106, 0.206, 0.18, 0.065, peito, 'body');
    h.box(0, 0.375, -0.081, 0.186, 0.09, 0.064, barriga, 'body');

    h.box(0, 0.979, -0.076, 0.32, 0.22, 0.24, pele, 'head');
    h.box(0, 0.948, -0.232, 0.231, 0.113, 0.19, pele, 'head');
    h.pair(0.113, 1.012, -0.183, 0.1, 0.055, 0.105, iris, 'head');
    h.pair(0.117, 1.011, -0.233, 0.026, 0.047, 0.029, pupila, 'head');

    // A lâmina sai para cima e cai para trás, sem se confundir com a cauda baixa.
    h.box(0, 1.103, 0.052, 0.158, 0.169, 0.226, folha, 'head');
    h.box(0, 1.162, 0.27, 0.145, 0.116, 0.265, folha, 'head');
    h.box(0, 1.062, 0.505, 0.089, 0.15, 0.248, folha, 'head');

    h.pair(0.108, 0.226, 0.053, 0.104, 0.265, 0.122, pele, 'limb');
    h.pair(0.144, 0.052, -0.018, 0.131, 0.104, 0.198, pele, 'limb');
    h.pair(0.21, 0.666, 0, 0.224, 0.09, 0.104, pele, 'limb');
    h.pair(0.343, 0.72, -0.059, 0.144, 0.105, 0.12, pele, 'limb');

    // As três folhas de cada leque divergem em altura e em profundidade.
    h.pair(0.466, 0.714, 0.046, 0.176, 0.052, 0.19, folha, 'limb');
    h.pair(0.422, 0.769, 0.091, 0.117, 0.064, 0.22, folha, 'limb');
    h.pair(0.419, 0.651, 0.12, 0.109, 0.079, 0.249, folha, 'limb');
    h.box(-0.109, 0.352, 0.303, 0.135, 0.094, 0.41, folha, 'tail');
    h.box(0.122, 0.307, 0.355, 0.142, 0.076, 0.465, folha, 'tail');
  },
};

// #254 Sceptile — lagarto de cauda ramificada, seis nódulos dorsais e testa em V.
const SCEPTILE: SpeciesArt = {
  build(h) {
    const verde = '#86c68d';
    const ramo = '#638767';
    const eixo = '#54765b';
    const nodulo = '#e9c779';
    const coral = '#df8980';
    const iris = '#f1cf79';
    const pupila = '#292722';

    h.box(0, 0.51, 0.089, 0.354, 0.48, 0.317, verde, 'body');
    h.box(0, 0.845, 0.011, 0.191, 0.358, 0.179, verde, 'body');
    h.box(0, 1.047, -0.045, 0.305, 0.205, 0.33, verde, 'head');
    h.pair(0.126, 1.202, 0.036, 0.105, 0.204, 0.209, verde, 'head');
    h.pair(0.103, 1.067, -0.206, 0.093, 0.06, 0.063, iris, 'head');
    h.pair(0.106, 1.067, -0.236, 0.025, 0.051, 0.026, pupila, 'head');
    h.box(0, 0.959, -0.157, 0.206, 0.083, 0.164, coral, 'head');
    h.box(0, 0.431, -0.069, 0.322, 0.08, 0.059, coral, 'body');

    h.pair(0.18, 0.257, 0.103, 0.219, 0.333, 0.235, verde, 'limb');
    h.pair(0.224, 0.067, 0.007, 0.164, 0.134, 0.232, verde, 'limb');
    h.pair(0.254, 0.642, 0.018, 0.284, 0.112, 0.109, verde, 'limb');
    h.pair(0.374, 0.587, -0.025, 0.112, 0.243, 0.16, verde, 'limb');

    // Os dois trilhos acompanham o pescoço e se alargam ao descer pelo dorso.
    h.pair(0.114, 0.861, 0.1, 0.113, 0.136, 0.111, nodulo, 'body');
    h.pair(0.132, 0.703, 0.207, 0.113, 0.127, 0.113, nodulo, 'body');
    h.pair(0.149, 0.54, 0.249, 0.116, 0.124, 0.123, nodulo, 'body');

    // O eixo comprido liga dois andares de ramos que afunilam para a ponta.
    h.box(0.054, 0.407, 0.451, 0.154, 0.216, 0.483, eixo, 'tail');
    h.box(-0.113, 0.356, 0.417, 0.241, 0.124, 0.204, ramo, 'tail');
    h.box(0.216, 0.385, 0.477, 0.247, 0.135, 0.175, ramo, 'tail');
    h.box(-0.084, 0.473, 0.623, 0.223, 0.195, 0.151, ramo, 'tail');
    h.box(0.127, 0.542, 0.712, 0.19, 0.218, 0.211, ramo, 'tail');
  },
};

// #255 Torchic — pintinho laranja, com três penas na crista e gola serrilhada.
const TORCHIC: SpeciesArt = {
  build(h) {
    const laranja = '#f2a344';
    const ouro = '#f9d45d';
    const amareloClaro = '#f0dd89';
    const olho = '#262331';
    const brilho = '#fffafa';

    h.box(0, 0.298, 0.063, 0.414, 0.346, 0.36, laranja, 'body');

    // Cabeça oval e desproporcional: mais larga no meio e afunilada em cima e embaixo.
    h.box(0, 0.666, -0.043, 0.62, 0.305, 0.47, laranja, 'head');
    h.box(0, 0.815, -0.039, 0.472, 0.169, 0.382, laranja, 'head');
    h.box(0, 0.544, -0.062, 0.482, 0.197, 0.421, laranja, 'head');
    h.pair(0.153, 0.656, -0.272, 0.113, 0.157, 0.057, olho, 'head');
    h.pair(0.151, 0.696, -0.303, 0.049, 0.056, 0.028, brilho, 'head');
    h.box(0, 0.593, -0.293, 0.134, 0.087, 0.106, amareloClaro, 'head');
    h.box(0, 0.574, -0.341, 0.097, 0.044, 0.053, amareloClaro, 'head');

    // Três penas em degraus à altura da nuca, com a central mais alta.
    h.box(0, 0.959, 0.042, 0.126, 0.24, 0.119, ouro, 'head');
    h.box(0, 1.10, 0.08, 0.085, 0.165, 0.074, ouro, 'head');
    h.box(-0.077, 0.918, -0.002, 0.092, 0.16, 0.099, ouro, 'head');
    h.box(-0.123, 1.005, -0.043, 0.063, 0.111, 0.067, ouro, 'head');
    h.box(0.078, 0.914, 0.101, 0.113, 0.151, 0.14, ouro, 'head');
    h.box(0.144, 0.99, 0.17, 0.096, 0.10, 0.1, ouro, 'head');

    // Tufos de penugem dos ombros: duas pontas abaixo e uma abrindo para o lado.
    h.pair(0.174, 0.449, -0.045, 0.175, 0.154, 0.267, ouro, 'body');
    h.pair(0.144, 0.373, -0.143, 0.081, 0.135, 0.136, ouro, 'body');
    h.pair(0.254, 0.396, -0.055, 0.104, 0.104, 0.154, ouro, 'body');

    h.pair(0.112, 0.139, 0.065, 0.055, 0.128, 0.069, amareloClaro, 'limb');
    h.pair(0.112, 0.058, -0.018, 0.091, 0.068, 0.236, amareloClaro, 'limb');
    h.pair(0.16, 0.058, -0.056, 0.064, 0.068, 0.101, amareloClaro, 'limb');
    h.pair(0.063, 0.058, -0.056, 0.056, 0.068, 0.101, amareloClaro, 'limb');
  },
};

// #256 Combusken — braços com garras, coxas laranja e crista em três pontas.
const COMBUSKEN: SpeciesArt = {
  build(h) {
    const plumagem = '#f3db8e';
    const laranja = '#ed9a56';
    const cauda = '#b17b62';
    const bico = '#c87d67';
    const pupila = '#27232a';
    const pes = '#89837b';
    const garras = '#e6e2de';

    h.box(0, 0.347, 0.074, 0.338, 0.266, 0.276, laranja, 'body');
    h.box(0, 0.573, 0.038, 0.291, 0.294, 0.244, plumagem, 'body');
    h.box(0, 0.782, -0.006, 0.19, 0.212, 0.197, plumagem, 'body');
    h.box(0, 0.949, -0.055, 0.288, 0.243, 0.259, plumagem, 'head');
    h.pair(0.097, 0.942, -0.177, 0.078, 0.093, 0.037, bico, 'head');
    h.pair(0.097, 0.942, -0.199, 0.03, 0.068, 0.025, pupila, 'head');
    h.box(0, 0.891, -0.205, 0.133, 0.051, 0.083, bico, 'head');

    h.box(0, 1.092, 0.031, 0.145, 0.146, 0.143, laranja, 'head');
    h.box(0.013, 1.215, 0.067, 0.073, 0.168, 0.081, laranja, 'head');
    h.box(-0.09, 1.141, 0.003, 0.075, 0.126, 0.082, laranja, 'head');
    h.box(0.123, 1.097, 0.105, 0.127, 0.069, 0.146, laranja, 'head');

    // Duas pontas quebram a linha entre o peito e as coxas.
    h.pair(0.11, 0.421, -0.092, 0.078, 0.16, 0.097, plumagem, 'body');
    h.box(0, 0.359, 0.252, 0.132, 0.129, 0.163, cauda, 'tail');

    h.pair(0.214, 0.293, 0.051, 0.252, 0.297, 0.272, laranja, 'limb');
    h.pair(0.204, 0.142, 0.033, 0.088, 0.18, 0.123, pes, 'limb');
    h.pair(0.214, 0.051, -0.053, 0.156, 0.102, 0.223, pes, 'limb');
    h.pair(0.215, 0.627, 0.008, 0.201, 0.132, 0.112, plumagem, 'limb');
    h.pair(0.334, 0.508, -0.038, 0.157, 0.189, 0.133, plumagem, 'limb');
    h.pair(0.381, 0.425, -0.075, 0.092, 0.075, 0.107, garras, 'limb');
    h.pair(0.354, 0.397, -0.131, 0.069, 0.05, 0.104, garras, 'limb');
  },
};

// #257 Blaziken — máscara em V, juba longa e pernas vermelhas de botas plumadas.
const BLAZIKEN: SpeciesArt = {
  build(h) {
    const vermelho = '#c65d4d';
    const juba = '#f5ecd4';
    const plumas = '#efcf73';
    const peito = '#e8c15d';
    const punhos = '#8f8781';
    const olhos = '#f3d577';

    h.box(0, 0.633, 0.033, 0.316, 0.188, 0.206, vermelho, 'body');
    h.box(0, 0.779, 0.021, 0.247, 0.335, 0.194, vermelho, 'body');
    h.box(0, 0.801, -0.087, 0.094, 0.162, 0.041, peito, 'body');
    h.box(0, 1.034, 0.04, 0.243, 0.233, 0.24, juba, 'head');
    h.box(0, 1.011, -0.109, 0.148, 0.11, 0.125, vermelho, 'head');

    // As duas pontas da máscara abrem em V e ficam à frente da juba.
    h.pair(0.071, 1.09, -0.112, 0.062, 0.179, 0.081, vermelho, 'head');
    h.pair(0.108, 1.191, -0.104, 0.048, 0.132, 0.062, vermelho, 'head');
    h.pair(0.082, 1.065, -0.159, 0.055, 0.058, 0.033, olhos, 'head');

    // A juba se divide em duas mechas largas atrás dos ombros.
    h.pair(0.105, 0.971, 0.194, 0.115, 0.187, 0.296, juba, 'head');
    h.pair(0.156, 0.869, 0.361, 0.085, 0.129, 0.289, juba, 'head');
    h.pair(0.087, 0.883, -0.045, 0.116, 0.157, 0.157, juba, 'body');

    h.pair(0.174, 0.456, 0.04, 0.163, 0.455, 0.186, vermelho, 'limb');
    h.pair(0.251, 0.115, 0.003, 0.228, 0.23, 0.239, plumas, 'limb');
    h.pair(0.212, 0.232, -0.035, 0.141, 0.157, 0.177, plumas, 'limb');
    h.pair(0.252, 0.834, 0.03, 0.267, 0.121, 0.127, vermelho, 'limb');
    h.pair(0.382, 0.76, 0.047, 0.126, 0.134, 0.114, punhos, 'limb');
    h.pair(0.42, 0.683, 0.008, 0.117, 0.117, 0.139, punhos, 'limb');
    h.box(0, 0.642, 0.164, 0.154, 0.114, 0.184, vermelho, 'tail');
  },
};

// #258 Mudkip — quatro patas, barbatana cefálica única e brânquias laranja.
const MUDKIP: SpeciesArt = {
  build(h) {
    const azul = '#57adce';
    const dorso = '#4c9fbe';
    const laranja = '#efa54b';
    const gelo = '#dfe5f5';
    const ventre = '#bbc9e2';
    const olho = '#171623';
    const brilho = '#fbfcff';

    // O ventre fica baixo entre os apoios dianteiros e traseiros.
    h.box(0, 0.326, 0.091, 0.403, 0.355, 0.54, azul, 'body');
    h.box(0, 0.202, 0.078, 0.312, 0.21, 0.45, ventre, 'body');
    h.pair(0.164, 0.114, -0.166, 0.135, 0.228, 0.22, azul, 'limb');
    h.pair(0.145, 0.12, 0.221, 0.149, 0.24, 0.186, dorso, 'limb');

    h.box(0, 0.453, -0.205, 0.533, 0.338, 0.411, azul, 'head');
    h.box(0, 0.582, -0.194, 0.417, 0.18, 0.323, azul, 'head');
    h.box(0, 0.303, -0.269, 0.400, 0.087, 0.314, gelo, 'head');
    h.pair(0.102, 0.453, -0.406, 0.059, 0.09, 0.045, olho, 'head');
    h.pair(0.102, 0.475, -0.431, 0.027, 0.033, 0.025, brilho, 'head');

    // Placa branquial e três pontas que se abrem de cada bochecha para trás.
    h.pair(0.244, 0.374, -0.287, 0.09, 0.205, 0.171, laranja, 'head');
    h.pair(0.303, 0.446, -0.184, 0.114, 0.053, 0.152, laranja, 'head');
    h.pair(0.316, 0.369, -0.212, 0.138, 0.052, 0.141, laranja, 'head');
    h.pair(0.286, 0.297, -0.228, 0.105, 0.055, 0.124, laranja, 'head');

    // Lâmina única e estreita de frente, mais larga no sentido da profundidade.
    h.box(0, 0.69, -0.185, 0.108, 0.206, 0.15, azul, 'head');
    h.box(0, 0.816, -0.15, 0.136, 0.20, 0.21, azul, 'head');
    h.box(0, 0.926, -0.136, 0.12, 0.123, 0.168, azul, 'head');
    h.box(0, 0.99, -0.13, 0.089, 0.065, 0.112, azul, 'head');

    // Uma só pá clara inclinada para cima, comprimida em X como a barbatana.
    h.box(0, 0.261, 0.342, 0.125, 0.172, 0.188, ventre, 'tail');
    h.box(0, 0.326, 0.428, 0.105, 0.236, 0.188, gelo, 'tail');
    h.box(0, 0.421, 0.506, 0.089, 0.276, 0.196, gelo, 'tail');
    h.box(0, 0.529, 0.57, 0.073, 0.237, 0.158, gelo, 'tail');
    h.box(0, 0.627, 0.611, 0.056, 0.11, 0.097, gelo, 'tail');
  },
};

// #259 Marshtomp — anfíbio ereto com barriga laranja e duas pás traseiras.
const MARSHTOMP: SpeciesArt = {
  build(h) {
    const pele = '#79bdc2';
    const barbatanas = '#4b5c6e';
    const queixo = '#a7d8dc';
    const laranja = '#eea37e';
    const iris = '#f4ad8b';
    const pupila = '#261d24';
    const boca = '#a26e89';
    const lingua = '#ce9db1';

    h.box(0, 0.376, 0.054, 0.399, 0.484, 0.318, pele, 'body');
    h.box(0, 0.705, 0.006, 0.462, 0.333, 0.339, pele, 'head');
    h.box(0, 0.845, 0.023, 0.344, 0.123, 0.263, pele, 'head');
    h.box(0, 0.605, -0.105, 0.354, 0.155, 0.18, queixo, 'head');
    h.box(0, 0.364, -0.118, 0.24, 0.158, 0.067, laranja, 'body');
    h.box(0, 0.458, -0.12, 0.173, 0.068, 0.065, laranja, 'body');
    h.box(0, 0.27, -0.12, 0.173, 0.068, 0.065, laranja, 'body');
    h.pair(0.097, 0.771, -0.165, 0.071, 0.085, 0.036, iris, 'head');
    h.pair(0.097, 0.77, -0.185, 0.028, 0.056, 0.026, pupila, 'head');
    h.box(0, 0.665, -0.188, 0.224, 0.082, 0.035, boca, 'head');
    h.box(0, 0.624, -0.189, 0.143, 0.044, 0.038, lingua, 'head');

    h.pair(0.201, 0.659, -0.104, 0.089, 0.157, 0.152, laranja, 'head');
    h.pair(0.262, 0.672, -0.104, 0.102, 0.06, 0.093, laranja, 'head');
    h.box(0, 0.934, 0.033, 0.102, 0.172, 0.205, barbatanas, 'head');
    h.box(0, 1.04, 0.081, 0.085, 0.168, 0.16, barbatanas, 'head');
    h.box(0, 1.135, 0.122, 0.07, 0.105, 0.1, barbatanas, 'head');

    // Duas pás em degraus saem dos lados da bacia e se afastam atrás.
    h.pair(0.169, 0.288, 0.237, 0.114, 0.155, 0.192, barbatanas, 'tail');
    h.pair(0.267, 0.373, 0.312, 0.128, 0.217, 0.19, barbatanas, 'tail');
    h.pair(0.221, 0.499, -0.022, 0.185, 0.111, 0.128, pele, 'limb');
    h.pair(0.315, 0.544, -0.034, 0.112, 0.148, 0.132, pele, 'limb');
    h.pair(0.126, 0.107, 0.029, 0.16, 0.214, 0.231, pele, 'limb');
  },
};

// #260 Swampert — quatro apoios afastados, aletas cefálicas duplas e cauda escura.
const SWAMPERT: SpeciesArt = {
  build(h) {
    const azul = '#669fcb';
    const barbatanas = '#485464';
    const ventre = '#d3e6e8';
    const laranja = '#efad75';
    const iris = '#f5bd88';
    const pupila = '#292228';

    h.box(0, 0.369, 0.153, 0.54, 0.385, 0.607, azul, 'body');
    h.box(0, 0.351, -0.063, 0.331, 0.266, 0.389, ventre, 'body');
    h.box(0, 0.566, -0.22, 0.542, 0.284, 0.379, azul, 'head');
    h.box(0, 0.443, -0.251, 0.397, 0.091, 0.292, ventre, 'head');
    h.pair(0.132, 0.599, -0.407, 0.073, 0.081, 0.037, iris, 'head');
    h.pair(0.132, 0.599, -0.426, 0.025, 0.051, 0.022, pupila, 'head');

    // As duas pontas de cada brânquia recuam pelo lado do rosto.
    h.pair(0.259, 0.511, -0.214, 0.106, 0.157, 0.147, laranja, 'head');
    h.pair(0.342, 0.544, -0.139, 0.136, 0.057, 0.177, laranja, 'head');
    h.pair(0.329, 0.468, -0.134, 0.12, 0.057, 0.159, laranja, 'head');

    h.pair(0.143, 0.782, -0.149, 0.136, 0.292, 0.225, barbatanas, 'head');
    h.pair(0.176, 0.979, -0.064, 0.184, 0.249, 0.301, barbatanas, 'head');
    h.box(0, 0.393, 0.44, 0.134, 0.474, 0.287, barbatanas, 'tail');
    h.box(0, 0.69, 0.525, 0.102, 0.376, 0.207, barbatanas, 'tail');

    // Antebraços compridos à frente; coxas traseiras abertas para fora.
    h.pair(0.254, 0.249, -0.183, 0.162, 0.417, 0.229, azul, 'limb');
    h.pair(0.308, 0.06, -0.295, 0.204, 0.12, 0.246, azul, 'limb');
    h.pair(0.332, 0.16, 0.253, 0.221, 0.32, 0.311, azul, 'limb');
    h.pair(0.299, 0.267, -0.299, 0.104, 0.156, 0.073, laranja, 'limb');
    h.pair(0.411, 0.219, 0.225, 0.082, 0.125, 0.167, laranja, 'limb');
  },
};

// #281 Kirlia — bailarina de aletas rosadas nas têmporas, tutu e pernas verdes.
const KIRLIA: SpeciesArt = {
  build(h) {
    const cabelo = '#a7cd91';
    const mecha = '#80a66e';
    const aleta = '#ba7375';
    const branco = '#f8f6fa';
    const prega = '#dfdbe8';
    const perna = '#85b779';
    const iris = '#bc5f65';
    const pupila = '#321b23';

    h.box(0, 0.82, -0.03, 0.29, 0.17, 0.27, branco, 'head');
    h.box(0, 0.95, 0.02, 0.49, 0.20, 0.36, cabelo, 'head');
    h.box(0, 1.05, 0.03, 0.37, 0.09, 0.30, cabelo, 'head');
    h.box(0, 0.86, 0.13, 0.42, 0.22, 0.20, mecha, 'head');

    // A franja atravessa o rosto e deixa um olho entre a ponta e a mecha lateral.
    h.box(-0.07, 0.93, -0.17, 0.30, 0.18, 0.13, cabelo, 'head');
    h.box(-0.08, 0.84, -0.18, 0.16, 0.12, 0.12, cabelo, 'head');
    h.pair(0.22, 0.86, 0, 0.12, 0.22, 0.21, cabelo, 'head');
    h.pair(0.25, 0.75, 0, 0.15, 0.15, 0.22, cabelo, 'head');
    h.box(0.10, 0.83, -0.17, 0.09, 0.10, 0.07, iris, 'head');
    h.box(0.10, 0.83, -0.21, 0.03, 0.07, 0.03, pupila, 'head');

    // As aletas sobem para fora do eixo das têmporas.
    h.pair(0.21, 1.03, -0.07, 0.12, 0.20, 0.12, aleta, 'head');
    h.pair(0.26, 1.13, -0.07, 0.09, 0.12, 0.09, aleta, 'head');

    h.box(0, 0.64, 0, 0.15, 0.25, 0.15, branco, 'body');
    h.pair(0.12, 0.68, -0.02, 0.12, 0.06, 0.07, branco, 'limb');
    h.pair(0.19, 0.63, -0.06, 0.15, 0.07, 0.10, branco, 'limb');

    // Tutu curto, com as pregas externas em leque e a barra acima dos joelhos.
    h.box(0, 0.53, -0.02, 0.36, 0.13, 0.27, branco, 'body');
    h.box(0, 0.47, 0.09, 0.57, 0.11, 0.18, prega, 'body');
    h.pair(0.23, 0.44, -0.09, 0.22, 0.15, 0.22, branco, 'body');

    h.box(0, 0.44, 0.01, 0.20, 0.14, 0.15, perna, 'body');
    h.box(-0.08, 0.30, 0.04, 0.08, 0.26, 0.08, perna, 'limb');
    h.box(-0.06, 0.14, 0.02, 0.06, 0.21, 0.07, perna, 'limb');
    h.box(0.08, 0.29, -0.04, 0.08, 0.27, 0.08, perna, 'limb');
    h.box(0.06, 0.11, -0.07, 0.06, 0.22, 0.07, perna, 'limb');
  },
};

// #282 Gardevoir — aleta no peito, braços verdes e vestido longo com cauda.
const GARDEVOIR: SpeciesArt = {
  build(h) {
    const cabelo = '#a1c99a';
    const mecha = '#79a579';
    const verde = '#91c18a';
    const branco = '#f8f7fa';
    const prega = '#e6e2eb';
    const forro = '#80b282';
    const peito = '#d47780';
    const costas = '#b9616c';
    const iris = '#bb5b6b';
    const pupila = '#301c26';

    h.box(0, 0.92, -0.04, 0.25, 0.17, 0.25, branco, 'head');
    h.box(0, 1.01, 0.02, 0.36, 0.15, 0.31, cabelo, 'head');
    h.box(0, 1.09, 0.03, 0.28, 0.10, 0.24, cabelo, 'head');

    // Uma ponta curva para dentro junto ao queixo; a outra nasce na nuca.
    h.box(-0.13, 0.97, -0.13, 0.16, 0.17, 0.17, cabelo, 'head');
    h.box(-0.16, 0.88, -0.01, 0.12, 0.16, 0.24, mecha, 'head');
    h.box(0.05, 0.90, 0.10, 0.32, 0.16, 0.24, cabelo, 'head');
    h.box(0.06, 0.94, -0.17, 0.07, 0.08, 0.04, iris, 'head');
    h.box(0.06, 0.94, -0.19, 0.02, 0.05, 0.03, pupila, 'head');

    h.box(0, 0.76, 0.02, 0.22, 0.23, 0.18, verde, 'body');
    h.box(0, 0.80, -0.06, 0.13, 0.22, 0.13, branco, 'body');

    // Duas aletas torácicas, com a dianteira mais alta e larga no topo.
    h.box(0, 0.75, -0.15, 0.17, 0.10, 0.17, peito, 'body');
    h.box(0, 0.69, -0.12, 0.09, 0.10, 0.13, peito, 'body');
    h.box(0, 0.72, 0.13, 0.11, 0.13, 0.13, costas, 'body');

    h.pair(0.13, 0.78, 0, 0.11, 0.08, 0.08, verde, 'limb');
    h.pair(0.19, 0.70, -0.01, 0.10, 0.13, 0.07, verde, 'limb');
    h.pair(0.25, 0.60, -0.04, 0.11, 0.14, 0.08, verde, 'limb');

    // Da cintura fina saem dois painéis brancos; o forro aparece entre eles.
    h.box(0, 0.58, 0.02, 0.15, 0.20, 0.19, branco, 'body');
    h.pair(0.06, 0.45, 0.01, 0.21, 0.20, 0.24, branco, 'body');
    h.pair(0.14, 0.31, -0.02, 0.30, 0.27, 0.28, branco, 'body');
    h.pair(0.25, 0.15, -0.05, 0.38, 0.29, 0.32, branco, 'body');
    h.box(0, 0.27, 0.12, 0.43, 0.25, 0.26, forro, 'body');
    h.box(0, 0.11, 0.13, 0.60, 0.20, 0.27, forro, 'body');

    // A cauda do vestido cobre as costas e se prolonga atrás de um lado da barra.
    h.box(0, 0.22, 0.23, 0.58, 0.24, 0.24, prega, 'body');
    h.box(0.12, 0.06, 0.35, 0.57, 0.12, 0.28, prega, 'body');
  },
};

// #276 Taillow — andorinha azul-índigo com garganta e máscara rosa-carmim, ventre claro e cauda bifurcada em V.
const TAILLOW: SpeciesArt = {
  build(h) {
    const azul = '#364668';
    const asa = '#3b4a6c';
    const ponta = '#2b3956';
    const rosa = '#d07080';
    const ventre = '#d8e0ea';
    const bico = '#ecc678';
    const bicoPonta = '#2e313c';
    const olho = '#111520';
    const brilho = '#f4f6fc';
    const pe = '#c4a67c';

    h.box(0, 0.43, 0.05, 0.34, 0.46, 0.32, azul, 'body');
    h.box(0, 0.28, -0.05, 0.25, 0.16, 0.18, ventre, 'body');
    h.box(0, 0.60, -0.09, 0.28, 0.24, 0.16, rosa, 'body');

    // Cabeça arredondada azul-índigo com máscara rosa frontal, olhos separados e bico fino abaixo deles.
    h.box(0, 0.78, -0.07, 0.34, 0.30, 0.28, azul, 'head');
    h.box(0, 0.96, -0.06, 0.26, 0.20, 0.24, azul, 'head');
    h.box(0, 0.68, -0.19, 0.24, 0.16, 0.12, rosa, 'head');
    h.box(0, 0.90, -0.20, 0.09, 0.14, 0.12, rosa, 'head');
    h.pair(0.115, 0.83, -0.28, 0.08, 0.11, 0.12, olho, 'head');
    h.pair(0.112, 0.852, -0.325, 0.06, 0.06, 0.10, brilho, 'head');
    h.box(0, 0.725, -0.27, 0.12, 0.07, 0.20, bico, 'head');
    h.box(0, 0.72, -0.38, 0.07, 0.07, 0.14, bicoPonta, 'head');

    // Asas pontiagudas varridas para fora e para cima até ±0,475.
    h.pair(0.22, 0.59, 0.06, 0.22, 0.18, 0.28, asa, 'wing');
    h.pair(0.34, 0.71, 0.12, 0.20, 0.17, 0.26, asa, 'wing');
    h.pair(0.42, 0.80, 0.19, 0.11, 0.13, 0.22, ponta, 'wing');

    // Cauda bifurcada em V abaixo das asas, com duas pontas bem separadas.
    h.box(0, 0.40, 0.24, 0.22, 0.20, 0.24, azul, 'tail');
    h.pair(0.12, 0.39, 0.40, 0.14, 0.14, 0.26, azul, 'tail');
    h.pair(0.18, 0.36, 0.55, 0.12, 0.13, 0.22, ponta, 'tail');

    h.pair(0.11, 0.16, 0.01, 0.06, 0.20, 0.07, pe, 'limb');
    h.pair(0.115, 0.08, -0.03, 0.13, 0.16, 0.20, pe, 'limb');
  },
};

// #277 Swellow — ave azul-marinho muito maior, peito vinho-carmim, ventre claro azulado e longa cauda em tesoura.
const SWELLOW: SpeciesArt = {
  build(h) {
    const azul = '#2f3e5e';
    const asa = '#344465';
    const vinho = '#b84462';
    const carmim = '#cc5c78';
    const manto = '#c0c0e0';
    const bico = '#eed28f';
    const bicoPonta = '#343842';
    const olho = '#0e121d';
    const brilho = '#f2f4fa';
    const pe = '#b8526e';

    h.box(0, 0.64, 0.06, 0.46, 0.64, 0.44, azul, 'body');
    h.box(0, 0.44, -0.10, 0.35, 0.26, 0.16, manto, 'body');
    h.box(0, 0.75, -0.11, 0.37, 0.32, 0.16, vinho, 'body');

    // Cabeça com peito/máscara vinho subindo entre os olhos escuros e bico cônico amarelo-ocre.
    h.box(0, 1.32, -0.14, 0.40, 0.38, 0.34, azul, 'head');
    h.box(0, 1.52, -0.10, 0.28, 0.16, 0.26, azul, 'head');
    h.box(0, 1.16, -0.285, 0.28, 0.18, 0.12, vinho, 'head');
    h.box(0, 1.33, -0.29, 0.09, 0.14, 0.12, vinho, 'head');
    h.pair(0.12, 1.30, -0.29, 0.085, 0.095, 0.12, olho, 'head');
    h.pair(0.115, 1.32, -0.335, 0.06, 0.06, 0.10, brilho, 'head');
    h.box(0, 1.205, -0.36, 0.15, 0.07, 0.24, bico, 'head');
    h.box(0, 1.20, -0.49, 0.09, 0.07, 0.14, bicoPonta, 'head');

    // Asas largas varridas para fora até ±0,685 (largura definida pelas asas).
    h.pair(0.31, 0.86, 0.08, 0.28, 0.28, 0.36, asa, 'wing');
    h.pair(0.50, 0.98, 0.14, 0.26, 0.24, 0.30, asa, 'wing');
    h.pair(0.62, 1.12, 0.20, 0.13, 0.24, 0.26, azul, 'wing');

    // Cauda em tesoura longa com duas lâminas divergentes (pontas a maxY = 1,60) e filete carmim.
    h.box(0, 0.62, 0.30, 0.32, 0.28, 0.28, azul, 'tail');
    h.pair(0.16, 0.90, 0.50, 0.15, 0.54, 0.26, azul, 'tail');
    h.pair(0.26, 1.18, 0.64, 0.13, 0.42, 0.22, azul, 'tail');
    h.pair(0.19, 1.02, 0.36, 0.07, 0.48, 0.14, carmim, 'tail');

    h.pair(0.14, 0.21, 0.02, 0.08, 0.26, 0.10, pe, 'limb');
    h.pair(0.15, 0.08, -0.03, 0.20, 0.16, 0.24, pe, 'limb');
  },
};

// #278 Wingull — gaivota branca esbelta com asas largas azul-celeste de pontas escuras e bico alaranjado de ponta preta.
const WINGULL: SpeciesArt = {
  build(h) {
    const branco = '#f0f6fc';
    const sombra = '#d6e2f0';
    const celeste = '#90d0e0';
    const ponta = '#3d485c';
    const bico = '#eba66a';
    const bicoPonta = '#2f323a';
    const olho = '#151a24';
    const brilho = '#ffffff';
    const pe = '#eba66a';

    h.box(0, 0.46, 0.06, 0.34, 0.40, 0.40, branco, 'body');
    h.box(0, 0.35, -0.08, 0.26, 0.18, 0.16, sombra, 'body');

    h.box(0, 0.76, -0.17, 0.30, 0.32, 0.28, branco, 'head');
    h.box(0, 0.96, -0.15, 0.24, 0.20, 0.24, branco, 'head');
    h.pair(0.095, 0.82, -0.28, 0.07, 0.09, 0.12, olho, 'head');
    h.pair(0.092, 0.835, -0.33, 0.06, 0.06, 0.10, brilho, 'head');
    // Bico longo e estreito projetado para -Z, bem abaixo da linha dos olhos.
    h.box(0, 0.725, -0.36, 0.11, 0.07, 0.22, bico, 'head');
    h.box(0, 0.72, -0.48, 0.07, 0.07, 0.14, bicoPonta, 'head');

    // Asas largas esticadas na horizontal: borda de ataque branca, painel azul-celeste e pontas escuras até ±0,475.
    h.pair(0.21, 0.58, 0.06, 0.24, 0.14, 0.30, celeste, 'wing');
    h.pair(0.19, 0.64, 0.02, 0.18, 0.10, 0.28, branco, 'wing');
    h.pair(0.35, 0.60, 0.08, 0.18, 0.13, 0.26, celeste, 'wing');
    h.pair(0.43, 0.61, 0.10, 0.09, 0.12, 0.24, ponta, 'wing');

    // Cauda curta branca e patinhas alaranjadas na base.
    h.box(0, 0.50, 0.30, 0.24, 0.14, 0.24, branco, 'tail');
    h.box(0, 0.51, 0.43, 0.22, 0.13, 0.14, celeste, 'tail');

    h.pair(0.11, 0.21, 0.02, 0.06, 0.22, 0.07, pe, 'limb');
    h.pair(0.12, 0.08, -0.03, 0.13, 0.16, 0.22, pe, 'limb');
  },
};

// #279 Pelipper — pelicano branco de calota azul-celeste com bico e bolsa gulosa gigantes creme-amarelos.
const PELIPPER: SpeciesArt = {
  build(h) {
    const creme = '#f0dc9c';
    const cremeClaro = '#faeab6';
    const cremeSombra = '#dfbd78';
    const costura = '#b88e4e';
    const branco = '#f0f0f8';
    const azulAsa = '#74aec8';
    const azulTopo = '#3ca6cc';
    const azulEscuro = '#559ac0';
    const olho = '#141a26';
    const brilho = '#ffffff';

    h.box(0, 0.68, 0.06, 0.58, 0.56, 0.54, branco, 'body');
    h.box(0, 1.04, -0.12, 0.34, 0.44, 0.32, branco, 'body');

    // Cabeça, calota azul, olhos, bico e bolsa juntos em 'head'. Olhos bem acima do bico e à frente da calota.
    h.box(0, 1.30, -0.16, 0.40, 0.30, 0.32, branco, 'head');
    h.box(0, 1.47, -0.14, 0.38, 0.16, 0.30, azulTopo, 'head');
    h.pair(0.135, 1.325, -0.32, 0.11, 0.14, 0.12, olho, 'head');
    h.pair(0.13, 1.345, -0.365, 0.06, 0.06, 0.10, brilho, 'head');

    // Bolsa gulosa imensa pendurada sob o bico (volume fundo e arredondado).
    h.box(0, 0.86, -0.40, 0.72, 0.60, 0.60, creme, 'head');
    h.box(0, 0.53, -0.39, 0.54, 0.20, 0.50, cremeSombra, 'head');

    // Bico superior longo projetado para -Z (maxY 1,24 < minY dos olhos 1,255) com linha de boca fina em ocre.
    h.box(0, 1.20, -0.62, 0.54, 0.08, 0.80, cremeClaro, 'head');
    h.box(0, 1.195, -1.05, 0.36, 0.08, 0.18, cremeClaro, 'head');
    h.box(0, 1.13, -0.69, 0.52, 0.10, 0.12, costura, 'head');

    // Asas grandes azul-celestes laterais até ±0,665.
    h.pair(0.32, 0.70, 0.08, 0.24, 0.44, 0.40, azulAsa, 'wing');
    h.pair(0.49, 0.58, 0.10, 0.24, 0.46, 0.34, azulAsa, 'wing');
    h.pair(0.61, 0.48, 0.12, 0.11, 0.34, 0.28, azulEscuro, 'wing');

    h.box(0, 0.50, 0.36, 0.30, 0.16, 0.28, branco, 'tail');
    h.box(0, 0.50, 0.52, 0.26, 0.15, 0.18, azulAsa, 'tail');

    h.pair(0.18, 0.31, 0.02, 0.10, 0.32, 0.12, azulAsa, 'limb');
    h.pair(0.19, 0.11, -0.05, 0.24, 0.22, 0.28, azulAsa, 'limb');
  },
};

export const ART_B09: Readonly<Record<number, SpeciesArt>> = {
  252: TREECKO,
  253: GROVYLE,
  254: SCEPTILE,
  255: TORCHIC,
  256: COMBUSKEN,
  257: BLAZIKEN,
  258: MUDKIP,
  259: MARSHTOMP,
  260: SWAMPERT,
  281: KIRLIA,
  282: GARDEVOIR,
  276: TAILLOW,
  277: SWELLOW,
  278: WINGULL,
  279: PELIPPER,
};
