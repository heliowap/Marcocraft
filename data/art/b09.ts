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

export const ART_B09: Readonly<Record<number, SpeciesArt>> = {
  252: TREECKO,
  255: TORCHIC,
  258: MUDKIP,
};
