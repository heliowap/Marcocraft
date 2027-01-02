// Arte voxel autoral da família Tinkatink (#0957–#0959).
// Y para cima, frente em -Z. Fichas e referências em /tmp/opencode/refs.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #957 Tinkatink — touca com topete único, olhos aflitos, metal no peito e
// martelinho erguido: a cabeça facetada da ferramenta é menor que o rosto.
const TINKATINK: SpeciesArt = {
  build(h) {
    const pele = '#d64f8b';
    const bochecha = '#e88ca9';
    const touca = '#e78fb0';
    const topete = '#f9d1d1';
    const olho = '#f7eaf0';
    const iris = '#807a9c';
    const boca = '#7e2359';
    const cabo = '#584670';
    const metal = '#8f86ad';
    const faceta = '#b7b0ce';

    h.pair(0.13, 0.072, -0.025, 0.21, 0.144, 0.25, pele, 'limb');
    h.box(0, 0.23, 0.015, 0.32, 0.28, 0.26, pele, 'body');

    h.box(0, 0.54, 0, 0.507, 0.412, 0.36, pele, 'head');
    h.box(0, 0.55, 0, 0.598, 0.234, 0.309, pele, 'head');
    h.box(0, 0.698, -0.034, 0.405, 0.13, 0.31, touca, 'head');
    h.box(0, 0.758, -0.024, 0.265, 0.06, 0.26, touca, 'head');
    h.box(0.008, 0.808, -0.006, 0.095, 0.09, 0.1, '#eab4bb', 'head');
    h.box(-0.027, 0.862, -0.024, 0.145, 0.078, 0.127, topete, 'head');

    h.pair(0.139, 0.553, -0.19, 0.078, 0.103, 0.038, olho, 'head');
    h.pair(0.142, 0.526, -0.207, 0.066, 0.045, 0.025, iris, 'head');
    h.pair(0.218, 0.464, -0.18, 0.083, 0.06, 0.028, bochecha, 'head');
    h.box(0, 0.477, -0.191, 0.116, 0.037, 0.038, boca, 'head');
    h.box(0.044, 0.453, -0.193, 0.059, 0.052, 0.037, boca, 'head');

    // O fragmento metálico afunila acima e abaixo da faixa central.
    h.box(0, 0.254, -0.133, 0.143, 0.069, 0.072, metal, 'body');
    h.box(-0.006, 0.302, -0.128, 0.076, 0.052, 0.073, faceta, 'body');
    h.box(0.002, 0.211, -0.127, 0.075, 0.039, 0.066, metal, 'body');

    // Braços e martelo são solidários ao tronco; só os pés recebem a passada.
    h.box(-0.247, 0.24, -0.025, 0.248, 0.133, 0.16, pele, 'body');
    h.box(-0.355, 0.188, -0.057, 0.145, 0.115, 0.172, pele, 'body');
    h.box(0.239, 0.265, -0.04, 0.24, 0.132, 0.161, pele, 'body');
    h.box(0.353, 0.323, -0.064, 0.118, 0.149, 0.159, pele, 'body');
    h.box(0.383, 0.365, -0.103, 0.09, 0.18, 0.099, cabo, 'body');
    h.box(0.432, 0.443, -0.077, 0.103, 0.13, 0.105, cabo, 'body');
    h.box(0.48, 0.526, -0.056, 0.143, 0.113, 0.15, cabo, 'body');
    h.box(0.54, 0.612, -0.045, 0.23, 0.16, 0.198, metal, 'body');
    h.box(0.571, 0.698, -0.027, 0.186, 0.102, 0.163, faceta, 'body');
    h.box(0.561, 0.619, -0.14, 0.071, 0.064, 0.04, faceta, 'body');
  },
};

// #958 Tinkatuff — franja em zigue-zague, rabo de cabelo alto, cabo
// transversal nas duas mãos e chapas claras abertas sobre o núcleo roxo.
const TINKATUFF: SpeciesArt = {
  build(h) {
    const pele = '#d9518e';
    const cabelo = '#f3d9d4';
    const sombra = '#d5abae';
    const franja = '#e98cad';
    const olho = '#f7eaf0';
    const iris = '#807a9c';
    const boca = '#7d2157';
    const cabo = '#58466f';
    const armacao = '#6c5c7f';
    const chapa = '#bcb2d1';
    const borda = '#a59abb';

    h.pair(0.135, 0.075, -0.017, 0.19, 0.15, 0.26, pele, 'limb');
    h.box(0, 0.218, 0.008, 0.31, 0.227, 0.255, pele, 'body');
    h.box(0, 0.327, 0.011, 0.235, 0.139, 0.225, pele, 'body');

    h.box(0, 0.517, 0, 0.463, 0.292, 0.331, pele, 'head');
    h.box(0, 0.581, 0.027, 0.493, 0.205, 0.309, pele, 'head');
    h.box(0, 0.668, 0.005, 0.435, 0.126, 0.346, cabelo, 'head');
    h.box(0, 0.614, -0.153, 0.144, 0.068, 0.073, cabelo, 'head');
    h.pair(0.182, 0.588, -0.161, 0.103, 0.127, 0.066, franja, 'head');
    h.box(0.071, 0.714, 0.173, 0.227, 0.15, 0.194, sombra, 'head');
    h.box(0.137, 0.794, 0.208, 0.27, 0.177, 0.247, cabelo, 'head');
    h.box(0.239, 0.683, 0.297, 0.196, 0.21, 0.211, cabelo, 'head');
    h.box(0.35, 0.65, 0.343, 0.138, 0.089, 0.162, cabelo, 'head');
    h.pair(0.108, 0.528, -0.173, 0.06, 0.093, 0.034, olho, 'head');
    h.pair(0.11, 0.507, -0.189, 0.042, 0.048, 0.024, iris, 'head');
    h.box(0.013, 0.447, -0.175, 0.111, 0.062, 0.036, boca, 'head');

    // O cabo horizontal passa pelas duas mãos e entra no colar do martelo.
    h.pair(0.174, 0.291, -0.107, 0.129, 0.151, 0.228, pele, 'body');
    h.pair(0.204, 0.31, -0.246, 0.125, 0.127, 0.139, pele, 'body');
    h.box(0.019, 0.287, -0.216, 0.782, 0.075, 0.085, cabo, 'body');
    h.box(0.39, 0.287, -0.2, 0.127, 0.149, 0.147, cabo, 'body');
    h.box(0.505, 0.287, -0.183, 0.174, 0.105, 0.133, armacao, 'body');
    h.box(0.598, 0.295, -0.155, 0.119, 0.425, 0.143, armacao, 'body');
    h.box(0.519, 0.457, -0.229, 0.309, 0.114, 0.255, chapa, 'body');
    h.box(0.525, 0.135, -0.236, 0.31, 0.125, 0.273, chapa, 'body');
    h.box(0.547, 0.072, -0.222, 0.228, 0.043, 0.225, borda, 'body');
  },
};

// #959 Tinkaton — dois tufos em V, cabelo até os pés e sorriso. A marreta
// suspensa tem corpo fechado, aro de metal claro e alça dourada vazada.
const TINKATON: SpeciesArt = {
  build(h) {
    const pele = '#dc4f89';
    const cabelo = '#f2d8d1';
    const franja = '#ea9ab6';
    const boca = '#791d52';
    const olho = '#fff0ef';
    const cabo = '#554470';
    const metalEscuro = '#58447a';
    const metalClaro = '#bdb2cd';
    const faceImpacto = '#8f819d';
    const alca = '#f0e2b6';

    h.pair(0.112, 0.078, -0.035, 0.189, 0.156, 0.29, pele, 'limb');
    h.box(0, 0.235, 0.004, 0.298, 0.305, 0.236, pele, 'body');
    h.box(0, 0.453, -0.043, 0.298, 0.228, 0.297, pele, 'head');
    h.box(0, 0.42, -0.199, 0.142, 0.065, 0.043, boca, 'head');
    h.pair(0.086, 0.486, -0.196, 0.041, 0.079, 0.034, olho, 'head');
    h.box(0, 0.57, -0.035, 0.347, 0.126, 0.332, cabelo, 'head');
    h.box(0, 0.535, -0.197, 0.119, 0.067, 0.042, franja, 'head');

    h.pair(0.096, 0.651, -0.09, 0.113, 0.173, 0.143, cabelo, 'head');
    h.pair(0.143, 0.758, -0.094, 0.091, 0.131, 0.106, franja, 'head');
    h.pair(0.164, 0.411, 0.05, 0.113, 0.283, 0.231, cabelo, 'head');
    h.box(-0.217, 0.231, 0.079, 0.122, 0.201, 0.183, cabelo, 'head');
    h.box(0.226, 0.216, 0.088, 0.158, 0.237, 0.244, cabelo, 'head');
    h.box(0.265, 0.096, 0.098, 0.21, 0.091, 0.213, cabelo, 'head');

    // A mão esquerda abraça o cabo; braços e marreta acompanham o corpo.
    h.box(-0.216, 0.302, -0.121, 0.211, 0.122, 0.155, cabelo, 'body');
    h.box(0.188, 0.261, -0.098, 0.179, 0.098, 0.151, pele, 'body');

    h.box(-0.265, 0.327, -0.072, 0.125, 0.39, 0.123, cabo, 'body');
    h.box(-0.188, 0.598, -0.01, 0.18, 0.201, 0.139, cabo, 'body');
    h.box(-0.035, 0.729, 0.066, 0.203, 0.204, 0.179, metalEscuro, 'body');
    h.box(0.11, 0.894, 0.14, 0.253, 0.347, 0.415, faceImpacto, 'body');
    h.box(0.353, 0.886, 0.168, 0.511, 0.573, 0.555, metalEscuro, 'body');
    h.box(0.481, 0.867, 0.15, 0.354, 0.497, 0.604, metalClaro, 'body');
    h.box(0.551, 0.856, 0.09, 0.314, 0.395, 0.499, faceImpacto, 'body');

    h.box(0.239, 1.208, 0.169, 0.062, 0.199, 0.098, alca, 'body');
    h.box(0.48, 1.209, 0.169, 0.074, 0.172, 0.099, alca, 'body');
    h.box(0.351, 1.298, 0.165, 0.306, 0.073, 0.119, alca, 'body');
  },
};


// #938 Tadbulb — bolha de lâmpada amarela com faixa facial marrom-escura,
// olhos ovais claros, bochechas luminosas, coleira âmbar e cauda com barbatana laranja.
const TADBULB: SpeciesArt = {
  build(h) {
    const amarelo = '#f0e020';
    const amareloSombra = '#d8c418';
    const faixa = '#6b5a4e';
    const caudaEscura = '#54463c';
    const olho = '#f8f0b8';
    const bochecha = '#f8e838';
    const coleira = '#c87840';
    const laranja = '#f0a050';

    h.box(0, 0.72, 0.02, 0.78, 0.52, 0.72, amarelo, 'body');
    h.box(0, 0.40, 0.02, 0.54, 0.24, 0.50, amareloSombra, 'body');
    h.box(0, 0.24, 0.03, 0.40, 0.20, 0.40, amarelo, 'body');
    h.box(0, 0.12, 0.04, 0.30, 0.18, 0.30, coleira, 'body');
    h.box(0, 0.05, 0.05, 0.22, 0.10, 0.22, '#b86838', 'body');

    h.box(0, 0.96, 0.02, 0.62, 0.20, 0.60, amarelo, 'head');
    h.box(0, 0.80, 0.02, 0.88, 0.26, 0.78, amarelo, 'head');
    h.box(0, 0.72, -0.33, 0.68, 0.22, 0.14, faixa, 'head');
    h.pair(0.15, 0.72, -0.39, 0.07, 0.13, 0.10, olho, 'head');
    h.pair(0.27, 0.69, -0.38, 0.08, 0.08, 0.08, bochecha, 'head');

    h.box(0, 0.12, 0.22, 0.22, 0.14, 0.24, faixa, 'tail');
    h.box(0.08, 0.10, 0.39, 0.20, 0.14, 0.22, caudaEscura, 'tail');
    h.box(0.16, 0.07, 0.55, 0.24, 0.14, 0.24, laranja, 'tail');
  },
};

// #939 Bellibolt — sapão verde-esmeralda periforme com enorme disco abdominal
// cinza-oliva e núcleo amarelo brilhante, olhões brancos saltados no topo,
// sorriso alaranjado, pinta na coroa, braços curtos e pés âmbar.
const BELLIBOLT: SpeciesArt = {
  build(h) {
    const verde = '#18a88e';
    const verdeEsc = '#12947c';
    const verdeClaro = '#20b498';
    const verdeTopo = '#1cae92';
    const barriga = '#5a5548';
    const pes = '#d89848';
    const boca = '#f0b040';

    h.box(0, 0.26, 0.02, 1.24, 0.34, 0.92, verdeEsc, 'body');
    h.box(0, 0.62, 0.02, 1.37, 0.52, 1.08, verde, 'body');
    h.box(0, 1.05, 0.06, 1.14, 0.46, 0.94, verde, 'body');
    h.box(0, 1.38, 0.04, 0.88, 0.34, 0.78, verdeTopo, 'body');

    h.box(0, 0.70, -0.44, 1.06, 0.76, 0.24, barriga, 'body');
    h.box(0, 0.38, -0.45, 0.80, 0.26, 0.24, barriga, 'body');        // barriga escura larga (x ±0,53, y 0,32..1,08, z -0,56..-0,32 — ov tronco z -0,52..0,56 = -0,32 - (-0,52) = 0,20!)
    h.box(0, 0.38, -0.42, 0.80, 0.26, 0.20, barriga, 'body');        // base curva da barriga (y 0,25..0,51, z -0,52..-0,32: ov barriga 1 Y 0,19, Z ok, frente -0,52 < barriga 1 -0,56? Não: frente da base é -0,52 > -0,56 então fica recuada — melhor mesma z=-0.44 d=0.24 → frente -0.56 igual à principal, mas sem problema de coplanar? Coplanar com MESMA cor (`barriga`) não causa z-fighting visível! Só para garantir, uso z=-0.45 d=0.24 → frente -0.57 à frente por 1cm!)
    h.box(0, 0.72, -0.52, 0.34, 0.34, 0.12, '#e8f840', 'body');      // botão amarelo vivo na barriga (z -0,58..-0,46: ov barriga 1 (-0,56) = -0,46 - (-0,56) = 0,10 EXATO, frente -0,58!)
    h.box(0, 0.73, -0.56, 0.20, 0.20, 0.10, '#f8fcb8', 'body');      // núcleo claro do botão (z -0,61..-0,51: ov botão (-0,58) = -0,51 - (-0,58) = 0,07 EXATO, frente -0,61!)

    h.pair(0.57, 1.00, -0.22, 0.23, 0.22, 0.34, '#149c84', 'body');
    h.pair(0.46, 0.11, -0.31, 0.24, 0.22, 0.28, pes, 'limb');

    h.box(0, 1.56, 0.02, 0.76, 0.26, 0.66, verdeClaro, 'head');
    h.box(0, 1.61, 0.03, 0.56, 0.18, 0.50, verdeClaro, 'head');
    h.pair(0.34, 1.56, -0.22, 0.24, 0.30, 0.28, '#f6fae8', 'head');
    h.pair(0.35, 1.56, -0.34, 0.10, 0.16, 0.10, '#202820', 'head');
    h.box(0, 1.68, 0, 0.24, 0.10, 0.24, '#e09c44', 'head');

    h.box(0, 1.25, -0.33, 0.40, 0.08, 0.10, boca, 'head');
    h.pair(0.20, 1.29, -0.32, 0.12, 0.08, 0.10, boca, 'head');
    h.pair(0.30, 1.26, -0.33, 0.06, 0.06, 0.10, '#f0e040', 'head');
    h.pair(0.07, 1.34, -0.33, 0.06, 0.06, 0.10, '#207060', 'head');
  },
};

// #942 Maschiff — filhote de mastim salmão-avermelhado com juba/topete dourado
// varrendo a testa, orelhões caídos, focinho marrom-escuro com nariz âmbar e
// manchas brancas de presas, patas escuras e rabo dourado erguido.
const MASCHIFF: SpeciesArt = {
  build(h) {
    const pelo = '#c4645c';
    const peloClaro = '#d07468';
    const escuro = '#4e3c40';
    const pata = '#504048';
    const ouro = '#f0b410';
    const ouroClaro = '#f8c424';
    const branco = '#f4f0e8';

    h.box(0, 0.66, 0.08, 0.72, 0.42, 0.78, pelo, 'body');
    h.box(0, 0.58, -0.26, 0.74, 0.46, 0.34, pelo, 'body');
    h.box(0, 0.44, 0.08, 0.60, 0.14, 0.64, '#504040', 'body');
    h.box(0, 0.68, 0.38, 0.80, 0.40, 0.30, peloClaro, 'body');

    h.pair(0.19, 0.24, -0.15, 0.18, 0.44, 0.24, pelo, 'limb');
    h.pair(0.21, 0.08, -0.17, 0.22, 0.16, 0.26, pata, 'limb');
    h.pair(0.21, 0.24, 0.08, 0.18, 0.44, 0.24, pelo, 'limb');
    h.pair(0.22, 0.08, 0.07, 0.22, 0.16, 0.26, pata, 'limb');

    h.box(0, 0.84, 0.56, 0.18, 0.18, 0.20, ouro, 'tail');
    h.box(0, 0.98, 0.68, 0.14, 0.18, 0.18, ouroClaro, 'tail');

    h.box(0, 0.94, -0.38, 0.78, 0.40, 0.44, pelo, 'head');
    h.box(0, 1.16, -0.40, 0.58, 0.18, 0.46, ouro, 'head');
    h.box(0, 1.14, -0.62, 0.40, 0.12, 0.14, ouroClaro, 'head');
    h.pair(0.20, 1.08, -0.12, 0.16, 0.16, 0.30, ouro, 'head');
    h.pair(0.42, 0.92, -0.34, 0.18, 0.38, 0.30, '#b85852', 'head');

    h.box(0, 0.82, -0.64, 0.52, 0.24, 0.22, escuro, 'head');
    h.box(0, 0.87, -0.73, 0.16, 0.10, 0.10, '#d8742c', 'head');
    h.pair(0.16, 0.78, -0.72, 0.12, 0.14, 0.10, branco, 'head');
    h.pair(0.20, 1.02, -0.58, 0.14, 0.10, 0.08, branco, 'head');
    h.pair(0.19, 1.02, -0.61, 0.07, 0.06, 0.09, '#181418', 'head');
  },
};

// #943 Mabosstiff — mastim adulto taupe-escuro de manto e máscara carvão,
// topete prateado varrido, sobrancelhas brancas espessas em olhos pequenos,
// bigode e barba brancos compridos emoldurando nariz âmbar, orelhas caídas e cauda baixa.
const MABOSSTIFF: SpeciesArt = {
  build(h) {
    const taupe = '#807060';
    const escuro = '#403030';
    const pata = '#605040';
    const prata = '#b8b8b8';
    const barba = '#b0b0b0';
    const branco = '#c8c8c8';

    h.box(0, 0.90, 0.10, 0.96, 0.74, 1.10, taupe, 'body');
    h.box(0, 0.90, -0.44, 1.14, 0.72, 0.40, taupe, 'body');
    h.pair(0.60, 1.06, -0.30, 0.19, 0.34, 0.48, escuro, 'body');

    h.pair(0.38, 0.32, -0.22, 0.28, 0.56, 0.34, taupe, 'limb');
    h.pair(0.39, 0.11, -0.25, 0.32, 0.22, 0.38, pata, 'limb');
    h.pair(0.39, 0.32, 0.10, 0.28, 0.56, 0.34, taupe, 'limb');
    h.pair(0.40, 0.11, 0.08, 0.32, 0.22, 0.38, pata, 'limb');

    h.box(0, 0.86, 0.72, 0.24, 0.28, 0.30, taupe, 'tail');
    h.box(0, 0.62, 0.90, 0.20, 0.34, 0.20, pata, 'tail');

    h.box(0, 1.32, -0.66, 0.80, 0.48, 0.56, '#504040', 'head');
    h.box(0, 1.22, -0.84, 0.72, 0.48, 0.32, escuro, 'head');
    h.box(0, 1.63, -0.66, 0.66, 0.26, 0.60, prata, 'head');
    h.box(0, 1.18, -0.99, 0.16, 0.10, 0.12, '#e8a838', 'head');
    h.pair(0.21, 1.10, -0.98, 0.24, 0.16, 0.16, branco, 'head');
    h.box(0, 0.94, -0.94, 0.56, 0.24, 0.18, barba, 'head');

    h.pair(0.20, 1.34, -0.98, 0.12, 0.10, 0.08, '#e8d8b0', 'head');
    h.pair(0.19, 1.34, -1.00, 0.06, 0.06, 0.08, '#101010', 'head');
    h.pair(0.20, 1.46, -1.00, 0.28, 0.12, 0.16, branco, 'head');
    h.pair(0.44, 1.28, -0.66, 0.20, 0.48, 0.32, '#504040', 'head');
  },
};

export const ART_B30: Readonly<Record<number, SpeciesArt>> = {
  957: TINKATINK,
  958: TINKATUFF,
  959: TINKATON,
  938: TADBULB,
  939: BELLIBOLT,
  942: MASCHIFF,
  943: MABOSSTIFF,
};
