// Arte voxel autoral do lote B28 (#0874–#0905).
// Fichas e referências: /tmp/opencode/refs/<slug>.json. Frente em -Z, Y para cima.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

const verdeCabeca = '#55786e';
const verdeClaro = '#78ad98';
const rosaDreepy = '#e76883';
const amareloOlhos = '#f8e689';
const pupila = '#293333';

// #885 Dreepy — cabeça em seta e corpo de girino suspenso.
const DREEPY: SpeciesArt = {
  build(h) {
    const ventre = '#88c4ad';
    const anel = '#486a61';
    const cauda = '#6fa391';

    h.box(0, 0.62, -0.27, 0.25, 0.32, 0.27, verdeCabeca, 'body');
    h.box(0, 0.47, -0.12, 0.30, 0.27, 0.33, ventre, 'body');
    h.box(0, 0.40, 0.11, 0.33, 0.24, 0.40, ventre, 'body');

    // Os dois apêndices dianteiros pendem sob a curva do ventre.
    h.box(-0.15, 0.28, 0.01, 0.09, 0.28, 0.10, verdeClaro, 'limb');
    h.box(0.15, 0.26, 0.06, 0.09, 0.32, 0.11, ventre, 'limb');

    // Cauda ondulada, com a faixa escura e as duas pequenas pontas dorsais.
    h.box(0, 0.44, 0.34, 0.25, 0.19, 0.24, ventre, 'tail');
    h.box(0, 0.49, 0.51, 0.20, 0.15, 0.22, anel, 'tail');
    h.pair(0.07, 0.59, 0.51, 0.06, 0.14, 0.11, anel, 'tail');
    h.box(0, 0.51, 0.68, 0.15, 0.13, 0.23, cauda, 'tail');
    h.box(0, 0.45, 0.85, 0.11, 0.12, 0.23, cauda, 'tail');
    h.box(0, 0.48, 0.99, 0.06, 0.07, 0.13, verdeClaro, 'tail');

    // Focinho baixo, base larga e aletas varridas para trás, presas ao crânio.
    h.box(0, 0.76, -0.40, 0.48, 0.24, 0.48, verdeCabeca, 'head');
    h.box(0, 0.72, -0.63, 0.34, 0.14, 0.20, verdeCabeca, 'head');
    h.box(0, 0.69, -0.73, 0.21, 0.09, 0.13, verdeCabeca, 'head');
    h.box(0, 0.66, -0.58, 0.39, 0.06, 0.31, verdeClaro, 'head');
    h.pair(0.30, 0.78, -0.28, 0.29, 0.14, 0.40, verdeCabeca, 'head');
    h.pair(0.41, 0.79, -0.19, 0.17, 0.10, 0.29, verdeCabeca, 'head');
    h.pair(0.49, 0.80, -0.11, 0.12, 0.07, 0.18, rosaDreepy, 'head');
    h.pair(0.30, 0.69, -0.10, 0.23, 0.07, 0.21, rosaDreepy, 'head');
    h.pair(0.27, 0.64, -0.08, 0.18, 0.06, 0.16, rosaDreepy, 'head');
    h.pair(0.14, 0.80, -0.66, 0.13, 0.15, 0.07, amareloOlhos, 'head');
    h.pair(0.14, 0.81, -0.70, 0.04, 0.06, 0.02, pupila, 'head');
  },
};

// #886 Drakloak — placa de ardósia com dois espigões e um Dreepy a bordo.
const DRAKLOAK: SpeciesArt = {
  build(h) {
    const ardosia = '#364657';
    const espigoes = '#283845';
    const corpo = '#53959d';
    const nadadeiras = '#65a5ad';
    const pontaCauda = '#83bfc3';
    const creme = '#e4d49b';
    const coral = '#df627c';

    h.box(0, 0.59, 0.01, 0.44, 0.74, 0.51, corpo, 'body');
    h.box(0, 0.62, -0.25, 0.31, 0.55, 0.10, creme, 'body');
    h.box(-0.04, 0.81, -0.30, 0.16, 0.08, 0.04, coral, 'body');
    h.box(0.04, 0.77, -0.30, 0.23, 0.05, 0.04, coral, 'body');

    h.pair(0.25, 0.65, -0.20, 0.13, 0.22, 0.17, nadadeiras, 'limb');
    h.pair(0.22, 0.23, 0.13, 0.13, 0.27, 0.15, nadadeiras, 'limb');

    // Gancho mais curto e mais vertical que a cauda de Dragapult.
    h.box(0, 0.38, 0.26, 0.47, 0.41, 0.40, corpo, 'tail');
    h.box(0, 0.29, 0.53, 0.39, 0.32, 0.45, corpo, 'tail');
    h.box(0, 0.50, 0.74, 0.25, 0.36, 0.28, nadadeiras, 'tail');
    h.box(0, 0.76, 0.92, 0.11, 0.25, 0.17, pontaCauda, 'tail');

    h.box(0, 1.025, -0.36, 0.50, 0.29, 0.49, ardosia, 'head');
    h.pair(0.38, 1.10, -0.13, 0.53, 0.15, 0.42, ardosia, 'head');
    h.pair(0.32, 1.22, -0.23, 0.13, 0.32, 0.18, espigoes, 'head');
    h.pair(0.48, 1.17, -0.29, 0.18, 0.07, 0.19, coral, 'head');
    h.pair(0.15, 1.06, -0.61, 0.17, 0.075, 0.04, amareloOlhos, 'head');
    h.pair(0.13, 1.06, -0.63, 0.03, 0.045, 0.02, pupila, 'head');
    h.box(0, 0.94, -0.60, 0.27, 0.05, 0.10, coral, 'head');

    // O filhote pousa entre os espigões; gira inteiro com a cabeça de Drakloak.
    h.box(0, 1.22, -0.44, 0.29, 0.14, 0.23, verdeCabeca, 'head');
    h.pair(0.15, 1.24, -0.39, 0.13, 0.075, 0.125, rosaDreepy, 'head');
    h.pair(0.07, 1.24, -0.55, 0.055, 0.07, 0.025, amareloOlhos, 'head');
    h.box(0, 1.29, -0.21, 0.12, 0.12, 0.31, verdeClaro, 'head');
  },
};

// #887 Dragapult — bombardeiro coral, dois filhotes nos lançadores, cauda espectral.
const DRAGAPULT: SpeciesArt = {
  build(h) {
    const ardosia = '#384757';
    const coral = '#dc5272';
    const marcas = '#e76782';
    const cavidade = '#242b38';
    const creme = '#ead79b';
    const turquesa = '#60b8bd';
    const caudaClara = '#8ed0ce';
    const pontaEspectral = '#d8f0ec';

    h.box(0, 1.23, -0.07, 0.63, 0.76, 0.49, ardosia, 'body');
    h.box(0, 0.81, 0.12, 0.66, 0.45, 0.56, turquesa, 'body');
    h.box(0, 1.28, -0.32, 0.39, 0.50, 0.12, creme, 'body');
    h.box(0, 1.44, -0.38, 0.27, 0.06, 0.04, marcas, 'body');
    h.box(0, 1.32, -0.38, 0.33, 0.07, 0.04, marcas, 'body');
    h.pair(0.35, 1.19, -0.30, 0.18, 0.32, 0.20, ardosia, 'limb');
    h.pair(0.36, 0.73, -0.15, 0.24, 0.22, 0.27, turquesa, 'limb');

    // A curva passa bem abaixo dos membros, abre de lado e termina em névoa.
    h.box(0.03, 0.58, 0.28, 0.56, 0.53, 0.55, turquesa, 'tail');
    h.box(0, 0.30, 0.55, 0.52, 0.44, 0.51, turquesa, 'tail');
    h.box(-0.26, 0.16, 0.82, 0.57, 0.28, 0.42, turquesa, 'tail');
    h.box(-0.54, 0.45, 0.99, 0.25, 0.56, 0.29, caudaClara, 'tail');
    h.box(-0.63, 0.81, 1.03, 0.15, 0.23, 0.17, pontaEspectral, 'tail');

    h.box(0, 1.69, -0.37, 0.70, 0.35, 0.55, ardosia, 'head');
    h.box(0, 1.57, -0.55, 0.40, 0.15, 0.35, ardosia, 'head');
    h.pair(0.47, 1.72, -0.24, 0.63, 0.15, 0.32, coral, 'head');
    h.pair(0.75, 1.77, -0.10, 0.28, 0.07, 0.15, coral, 'head');
    h.pair(0.46, 1.88, -0.32, 0.29, 0.32, 0.32, coral, 'head');
    h.pair(0.46, 1.88, -0.49, 0.21, 0.22, 0.05, cavidade, 'head');
    h.pair(0.22, 1.65, -0.65, 0.17, 0.053, 0.03, amareloOlhos, 'head');

    // Um Dreepy em cada boca de lançamento; as cabeças verdes saem à frente da placa.
    h.pair(0.46, 1.82, -0.54, 0.17, 0.105, 0.19, verdeCabeca, 'head');
    h.pair(0.46, 1.82, -0.64, 0.095, 0.055, 0.03, amareloOlhos, 'head');
  },
};

// #878 Cufant — elefantinho de cobre salmão com manchas de patina turquesa.
const CUFANT: SpeciesArt = {
  build(h) {
    const cobre = '#f0a070';
    const cobreEscuro = '#c06050';
    const turquesa = '#007070';
    const turquesaEscura = '#105050';
    const creme = '#f0d0a0';
    const branco = '#f8f8f8';
    const preto = '#202020';

    h.box(0, 0.60, 0.06, 0.62, 0.42, 0.62, cobre, 'body');
    h.box(0, 0.44, 0.06, 0.56, 0.14, 0.56, cobreEscuro, 'body');
    h.box(0, 0.81, 0.10, 0.48, 0.14, 0.46, turquesaEscura, 'body');
    h.pair(0.28, 0.62, 0.10, 0.08, 0.16, 0.20, turquesa, 'body');

    h.pair(0.21, 0.23, -0.07, 0.18, 0.46, 0.20, cobreEscuro, 'limb');
    h.pair(0.21, 0.23, 0.11, 0.18, 0.46, 0.20, cobreEscuro, 'limb');
    h.pair(0.21, 0.07, -0.15, 0.18, 0.14, 0.08, turquesa, 'limb');

    h.box(0, 0.66, 0.39, 0.10, 0.10, 0.18, cobreEscuro, 'tail');
    h.box(0, 0.70, 0.47, 0.12, 0.12, 0.12, turquesa, 'tail');

    h.box(0, 0.82, -0.32, 0.56, 0.44, 0.44, cobre, 'head');
    h.box(0, 1.06, -0.31, 0.38, 0.16, 0.34, turquesaEscura, 'head');
    h.box(0, 1.15, -0.32, 0.12, 0.16, 0.20, creme, 'head');
    h.pair(0.36, 0.86, -0.28, 0.28, 0.38, 0.24, turquesa, 'head');
    h.pair(0.36, 0.85, -0.33, 0.20, 0.28, 0.18, cobre, 'head');
    h.pair(0.20, 0.71, -0.52, 0.12, 0.12, 0.10, turquesa, 'head');
    h.pair(0.14, 0.88, -0.52, 0.12, 0.14, 0.10, branco, 'head');
    h.pair(0.14, 0.88, -0.56, 0.06, 0.10, 0.10, preto, 'head');
    h.box(0, 0.69, -0.57, 0.24, 0.18, 0.18, cobre, 'head');
    h.box(0, 0.70, -0.69, 0.20, 0.20, 0.18, cobre, 'head');
    h.box(0, 0.78, -0.79, 0.16, 0.16, 0.18, turquesaEscura, 'head');
  },
};

// #879 Copperajah — mamute de cobre oxidado com orelhas-pá, presas e tromba em ganchos.
const COPPERAJAH: SpeciesArt = {
  build(h) {
    const petroleo = '#005050';
    const petroleoEscuro = '#103030';
    const cobre = '#b05030';
    const cobreEscuro = '#8c3c24';
    const marfim = '#d0d4d0';
    const amareloOlho = '#e8d888';
    const preto = '#202020';

    h.box(0, 0.98, 0.04, 1.00, 0.74, 0.86, petroleo, 'body');
    h.box(0, 1.35, 0.08, 0.84, 0.16, 0.70, petroleoEscuro, 'body');
    h.pair(0.48, 1.02, 0.02, 0.10, 0.34, 0.28, cobre, 'body');

    h.pair(0.36, 0.34, -0.12, 0.28, 0.68, 0.30, petroleoEscuro, 'limb');
    h.pair(0.36, 0.34, 0.16, 0.28, 0.68, 0.30, petroleoEscuro, 'limb');
    h.pair(0.36, 0.11, -0.24, 0.28, 0.22, 0.10, marfim, 'limb');

    h.box(0, 1.05, 0.51, 0.12, 0.12, 0.22, petroleoEscuro, 'tail');

    h.box(0, 1.40, -0.50, 0.72, 0.52, 0.52, petroleo, 'head');
    h.pair(0.52, 1.40, -0.42, 0.46, 0.78, 0.36, petroleoEscuro, 'head');
    h.box(0, 1.58, -0.77, 0.54, 0.28, 0.14, cobre, 'head');
    h.box(0, 1.74, -0.62, 0.30, 0.32, 0.34, cobre, 'head');
    h.pair(0.20, 1.44, -0.82, 0.14, 0.12, 0.12, amareloOlho, 'head');
    h.pair(0.20, 1.44, -0.87, 0.06, 0.06, 0.10, preto, 'head');
    h.box(0, 1.24, -0.80, 0.40, 0.22, 0.22, cobre, 'head');
    h.pair(0.22, 1.18, -0.88, 0.16, 0.26, 0.24, marfim, 'head');
    h.box(0, 1.02, -0.94, 0.28, 0.34, 0.24, cobre, 'head');
    h.box(0, 0.74, -1.02, 0.24, 0.34, 0.24, cobre, 'head');
    h.box(0, 0.62, -1.14, 0.26, 0.22, 0.22, cobreEscuro, 'head');
    h.pair(0.09, 0.76, -1.16, 0.08, 0.18, 0.14, cobre, 'head');
  },
};

// #891 Kubfu — filhote de urso com topete branco em degraus, tufos cinza e lenço branco.
const KUBFU: SpeciesArt = {
  build(h) {
    const cinzaCorpo = '#b0b0a0';
    const cinzaCabeca = '#808080';
    const cinzaTufos = '#b0b0b0';
    const branco = '#e8ecec';
    const preto = '#202020';
    const cremeFace = '#d0d0c0';
    const amareloFocinho = '#f0e8a8';

    h.box(0, 0.56, 0.02, 0.44, 0.40, 0.34, cinzaCorpo, 'body');
    h.box(0, 0.74, -0.01, 0.50, 0.12, 0.38, branco, 'body');
    h.box(0, 0.66, -0.17, 0.26, 0.16, 0.08, branco, 'body');
    h.pair(0.24, 0.78, 0.18, 0.14, 0.08, 0.22, branco, 'body');
    h.pair(0.25, 0.60, 0.00, 0.18, 0.24, 0.18, cinzaCorpo, 'body');
    h.pair(0.27, 0.65, -0.12, 0.14, 0.14, 0.18, preto, 'body');

    h.pair(0.17, 0.21, 0.02, 0.20, 0.42, 0.24, cinzaCorpo, 'limb');
    h.pair(0.17, 0.06, -0.09, 0.20, 0.12, 0.10, preto, 'limb');

    h.box(0, 0.44, 0.21, 0.14, 0.12, 0.16, cinzaCabeca, 'tail');

    h.box(0, 0.93, -0.02, 0.54, 0.38, 0.38, cinzaCabeca, 'head');
    h.pair(0.33, 1.02, 0.00, 0.26, 0.10, 0.24, cinzaTufos, 'head');
    h.pair(0.33, 0.91, -0.02, 0.26, 0.10, 0.24, cinzaCabeca, 'head');
    h.pair(0.31, 0.81, -0.03, 0.24, 0.10, 0.24, cinzaTufos, 'head');
    h.box(0, 1.06, -0.20, 0.50, 0.14, 0.12, branco, 'head');
    h.box(0, 1.13, -0.10, 0.44, 0.14, 0.28, branco, 'head');
    h.box(0, 1.17, 0.06, 0.30, 0.10, 0.22, branco, 'head');
    h.pair(0.14, 0.91, -0.20, 0.16, 0.12, 0.12, cremeFace, 'head');
    h.pair(0.14, 0.91, -0.25, 0.08, 0.08, 0.10, preto, 'head');
    h.box(0, 0.81, -0.22, 0.14, 0.08, 0.14, amareloFocinho, 'head');
  },
};

// #892 Urshifu — forma Golpe Decisivo (Single Strike): tufos pretos para cima, fita branca
// alta para trás, gola branca em V com laço escuro e costas das mãos brancas.
const URSHIFU: SpeciesArt = {
  build(h) {
    const carvao = '#303030';
    const preto = '#202020';
    const braco = '#404050';
    const perna = '#606060';
    const branco = '#f0f0f0';
    const unha = '#e8c848';

    h.pair(0.34, 0.36, 0.04, 0.34, 0.72, 0.40, perna, 'limb');
    h.pair(0.52, 0.62, 0.04, 0.18, 0.34, 0.34, preto, 'limb');
    h.pair(0.34, 0.07, -0.15, 0.30, 0.14, 0.12, unha, 'limb');

    h.box(0, 1.17, 0.02, 0.96, 1.06, 0.68, carvao, 'body');
    h.box(0, 1.60, -0.32, 0.78, 0.20, 0.12, branco, 'body');
    h.pair(0.14, 1.42, -0.32, 0.14, 0.20, 0.14, branco, 'body');
    h.box(0, 1.06, -0.33, 0.22, 0.64, 0.14, preto, 'body');
    h.pair(0.59, 1.46, 0.00, 0.34, 0.48, 0.42, '#606060', 'body');
    h.pair(0.73, 1.24, -0.24, 0.30, 0.56, 0.42, braco, 'body');
    h.pair(0.73, 1.14, -0.44, 0.28, 0.22, 0.14, '#e8c848', 'body');

    h.box(0, 1.84, -0.04, 0.62, 0.44, 0.48, carvao, 'head');
    h.box(0, 1.78, -0.30, 0.28, 0.20, 0.16, '#e8c848', 'head');
    h.pair(0.16, 1.93, -0.28, 0.16, 0.08, 0.12, branco, 'head');
    h.pair(0.16, 1.93, -0.33, 0.06, 0.06, 0.10, preto, 'head');
    h.pair(0.28, 2.08, -0.02, 0.18, 0.24, 0.34, preto, 'head');
    h.box(0, 2.08, 0.14, 0.30, 0.20, 0.22, branco, 'head');
    h.box(0, 2.19, 0.22, 0.22, 0.14, 0.18, branco, 'head');
    h.pair(0.10, 2.21, 0.26, 0.10, 0.10, 0.16, branco, 'head');
  },
};

export const ART_B28: Readonly<Record<number, SpeciesArt>> = {
  885: DREEPY,
  886: DRAKLOAK,
  887: DRAGAPULT,
  878: CUFANT,
  879: COPPERAJAH,
  891: KUBFU,
  892: URSHIFU,
};
