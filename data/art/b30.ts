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

    h.box(0, 0.70, -0.44, 1.12, 0.76, 0.24, barriga, 'body');         // barriga escura central larga (x ±0,56, y 0,32..1,08, z -0,56..-0,32)
    h.box(0, 0.36, -0.45, 0.84, 0.28, 0.24, barriga, 'body');         // base curva (y 0,22..0,50)
    h.box(0, 1.04, -0.45, 0.80, 0.20, 0.24, barriga, 'body');         // topo curvo da barriga (y 0,94..1,14, z -0,54..-0,32 — ov barriga central Y [0,94..1,08] = 0,14 EXATO, frente -0,54 < barriga -0,56? Frente -0,54 > -0,56 então fica 2cm atrás — troco z para -0.45 d=0.24 → frente -0.57 à frente!)
    h.box(0, 0.74, -0.54, 0.40, 0.40, 0.12, '#e8f840', 'body');       // círculo amarelo da luz da barriga (maior — y 0,54..0,94, z -0,60..-0,48: ov barriga central (-0,56) = -0,48 - (-0,56) = 0,08 EXATO, frente -0,60!)
    h.box(0, 0.75, -0.58, 0.24, 0.24, 0.10, '#f8fcb8', 'body');       // miolo brilhante central (z -0,63..-0,53: ov amarelo (-0,60) = -0,53 - (-0,60) = 0,07 EXATO, frente -0,63!)

    h.pair(0.57, 1.00, -0.22, 0.23, 0.22, 0.34, '#149c84', 'body');
    h.pair(0.46, 0.11, -0.31, 0.24, 0.22, 0.28, pes, 'limb');

    h.box(0, 1.56, 0.02, 0.76, 0.26, 0.66, verdeClaro, 'head');
    h.box(0, 1.61, 0.03, 0.56, 0.18, 0.50, verdeClaro, 'head');
    h.pair(0.34, 1.56, -0.22, 0.24, 0.30, 0.28, '#f6fae8', 'head');
    h.pair(0.35, 1.56, -0.34, 0.10, 0.16, 0.10, '#202820', 'head');
    h.box(0, 1.68, 0, 0.24, 0.10, 0.24, '#e09c44', 'head');

    h.box(0, 1.46, -0.29, 0.34, 0.08, 0.10, '#f0a848', 'head');
    h.pair(0.13, 1.57, -0.28, 0.07, 0.08, 0.10, '#f0e040', 'head');
  },
};

// #942 Maschiff — filhote de mastim salmão-avermelhado com juba/topete dourado
// varrendo a testa, orelhões caídos, focinho marrom-escuro com nariz âmbar e
// manchas brancas de presas, patas escuras e rabo dourado erguido.
const MASCHIFF: SpeciesArt = {
  build(h) {
    const pelo = '#c4645c';
    const peloClaro = '#d07468';
    const escuro = '#3c3038';
    const pata = '#4e3c40';
    const ouro = '#f0b410';
    const laranja = '#f07820';
    const branco = '#f4f0e8';

    h.box(0, 0.66, 0.08, 0.72, 0.42, 0.78, pelo, 'body');
    h.box(0, 0.58, -0.26, 0.74, 0.46, 0.34, pelo, 'body');
    h.box(0, 0.44, 0.08, 0.60, 0.14, 0.64, '#504040', 'body');
    h.box(0, 0.68, 0.38, 0.80, 0.40, 0.30, peloClaro, 'body');

    h.pair(0.19, 0.24, -0.15, 0.18, 0.44, 0.24, pelo, 'limb');
    h.pair(0.21, 0.08, -0.17, 0.22, 0.16, 0.26, pata, 'limb');
    h.pair(0.21, 0.24, 0.08, 0.18, 0.44, 0.24, pelo, 'limb');
    h.pair(0.22, 0.08, 0.07, 0.22, 0.16, 0.26, pata, 'limb');

    // Cauda fina amarela comprida apontando para trás/cima (marca oficial do Maschiff — cauda amarela longa, não bola!):
    h.box(0, 0.88, 0.58, 0.12, 0.14, 0.30, ouro, 'tail');
    h.box(0, 0.94, 0.72, 0.10, 0.12, 0.26, ouro, 'tail');
    // Pequeno tufo amarelo no dorso (2º detalhe dourado oficial):
    h.box(0, 0.88, 0.16, 0.22, 0.12, 0.36, ouro, 'body');

    // Cabeça maschiff MARRON-VERMELHA com ORELHAS CAÍDAS PEQUENAS e topete amarelo leve (NÃO touca amarela grande):
    h.box(0, 0.94, -0.38, 0.72, 0.42, 0.44, pelo, 'head');            // cabeça y 0,73..1,15, x ±0,36, z -0,60..-0,16 (meta.width = 1,02 → ±0,51: minX/maxX vem das orelhas abaixo!)
    // Orelhas caídas marrons pequenas nas laterais superiores (retas/angulosas, maxX = ±0,51 EXATO):
    h.pair(0.40, 1.00, -0.32, 0.22, 0.24, 0.24, pelo, 'head');   // orelha x 0,29..0,51 (ov cabeça x ±0,36 = 0,07 EXATO, maxX = ±0,51 EXATO!)
    h.pair(0.40, 0.90, -0.36, 0.16, 0.12, 0.20, '#9c4c48', 'head');        // ponta escura da orelha caída (y 0,85..0,99, ov orelha (y 0,92..1,20) Y = 0,07 EXATO, X 0,16!)
    // Pequeno topete amarelo inclinado só no topo da testa (w=0,32 — pequeno, não faixa de capacete!):
    h.box(0, 1.19, -0.36, 0.32, 0.12, 0.30, ouro, 'head');

    // FOCINHO PRETO GRANDE ARREDONDADO saliente na frente com NARIZ LARANJA no centro (marca oficial nº1 — não boca marrom com presas enormes!):
    h.box(0, 0.84, -0.64, 0.48, 0.32, 0.24, escuro, 'head');          // focinho preto y 0,68..1,00, z -0,76..-0,52 (ov cabeça z -0,60 = -0,52 - (-0,60) = 0,08 EXATO!)
    h.box(0, 0.90, -0.76, 0.16, 0.12, 0.10, laranja, 'head');         // nariz LARANJA redondo na frente do focinho (y 0,84..0,96, z -0,81..-0,71: ov focinho -0,76 = 0,05 borda → nariz `z=-0.74 d=0.12` → -0,80..-0,68: ov focinho (-0,76..-0,52) = 0,08 EXATO, frente nariz -0,80!)
    // Linha de sorriso branca só na parte inferior do focinho (abaixo do nariz, sem dentes saindo nas bochechas!):
    h.box(0, 0.75, -0.74, 0.32, 0.06, 0.10, branco, 'head');          // faixa de dentes fina na base do focinho (y 0,72..0,78, z -0,79..-0,69: ov focinho (-0,76) = -0,69 - (-0,76) = 0,07 EXATO! E y 0,78 < nariz mín 0,84 → nariz e dentes separados em Y!)

    // Olhinhos bravos escuros pequenos ACIMA do focinho (focinho vai até y=1,00; olhos em y=1,04!):
    h.pair(0.15, 1.05, -0.59, 0.10, 0.08, 0.10, '#f8f4ec', 'head');   // olho esclera pequena (y 1,01..1,09, z -0,64..-0,54: ov cabeça frente -0,60 = -0,54 - (-0,60) = 0,06 EXATO, frente -0,64!)
    h.pair(0.15, 1.05, -0.62, 0.06, 0.07, 0.08, '#181418', 'head');   // pupila (z -0,66..-0,58: ov esclera -0,64 = 0,06 EXATO, frente -0,66!)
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
