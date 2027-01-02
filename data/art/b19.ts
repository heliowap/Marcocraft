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
    const ferro = '#342f3b';
    const ferroFrio = '#464050';
    const vidro = '#829ec2';
    const vidroClaro = '#a0b5d3';
    const chamaAzul = '#78a7e8';
    const chamaRoxa = '#8065c2';

    // O globo é mais largo que alto; a grade escura fecha o equador,
    // as duas laterais e o meridiano frontal sem virar uma placa clara.
    h.box(0, 0.61, 0, 0.58, 0.28, 0.42, vidro, 'head');
    h.box(0, 0.62, 0, 0.40, 0.40, 0.52, vidroClaro, 'head');
    h.box(0, 0.61, 0, 0.60, 0.05, 0.56, ferroFrio, 'head');
    h.pair(0.14, 0.62, 0, 0.04, 0.45, 0.58, ferro, 'head');
    h.box(0, 0.61, -0.275, 0.04, 0.43, 0.07, ferro, 'head');
    h.pair(0.12, 0.58, -0.272, 0.11, 0.11, 0.06, '#ffd94f', 'head');
    h.box(0, 0.86, 0, 0.34, 0.12, 0.32, ferro, 'head');
    h.box(0, 0.38, 0, 0.48, 0.18, 0.38, ferro, 'head');

    // A chama maior nasce estreita, abre uma barriga e dobra-se no alto.
    h.box(0, 0.99, 0.01, 0.16, 0.18, 0.16, chamaAzul, 'head');
    h.box(-0.065, 1.15, 0.025, 0.21, 0.23, 0.18, chamaRoxa, 'head');
    h.box(0.07, 1.36, 0.065, 0.17, 0.24, 0.15, chamaRoxa, 'head');
    h.box(-0.01, 1.63, 0.105, 0.09, 0.36, 0.10, chamaRoxa, 'head');

    // Pingente central curto e bipartido: ele ancora os braços sem virar perna.
    h.box(0, 0.30, 0, 0.32, 0.24, 0.30, ferro, 'body');
    h.box(0, 0.11, 0, 0.12, 0.22, 0.12, ferro, 'body');

    // Cada lado sobe em dois castiçais desencontrados: o interno vem à
    // frente e o externo recua, deixando quatro chamas separadas da central.
    h.pair(0.31, 0.22, 0.02, 0.45, 0.07, 0.14, ferro, 'body');
    h.pair(0.56, 0.39, 0.07, 0.10, 0.32, 0.13, ferro, 'body');
    h.pair(0.38, 0.365, -0.10, 0.09, 0.28, 0.12, ferro, 'body');
    h.pair(0.60, 0.66, 0.07, 0.14, 0.25, 0.14, chamaAzul, 'body');
    h.pair(0.67, 0.84, 0.065, 0.08, 0.20, 0.08, chamaRoxa, 'body');
    h.pair(0.38, 0.595, -0.13, 0.12, 0.23, 0.12, chamaAzul, 'body');
    h.pair(0.41, 0.745, -0.145, 0.065, 0.18, 0.07, chamaRoxa, 'body');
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

// #611 Fraxure — presas longas de ponta rubra avançando para a frente
// (-Z) e para fora a partir dos cantos da boca aberta; verde em cima,
// cinza com manchas rubras embaixo. Nunca para trás nem para cima: é o
// traço que o separa de Axew (presas curtas) e Haxorus (verticais).
const FRAXURE: SpeciesArt = {
  build(h) {
    const verde = '#739967';
    const verdeClaro = '#8fb17b';
    const cinza = '#62616a';
    const cinzaEscuro = '#51515a';
    const presa = '#7d8089';
    const focinho = '#55565f';
    const rubro = '#b95349';

    // Bípede esguio de porte intermediário: quadril cinza estreito sob o
    // tronco verde, sem a couraça maciça que empurra a silhueta para Haxorus.
    h.box(0, 0.41, 0.07, 0.42, 0.36, 0.36, cinza, 'body');
    h.box(0, 0.73, -0.05, 0.50, 0.44, 0.38, verde, 'body');

    // Pernas longas e finas com coxa/canela/pé/garra no mesmo pivô (x=0.19);
    // manchas rubras irregulares sobre o cinza da coxa, visíveis de frente.
    h.pair(0.19, 0.30, 0.02, 0.20, 0.34, 0.26, cinza, 'limb');
    h.pair(0.19, 0.10, -0.02, 0.16, 0.20, 0.24, cinzaEscuro, 'limb');
    h.pair(0.19, 0.05, -0.16, 0.13, 0.07, 0.14, rubro, 'limb');
    h.pair(0.19, 0.32, -0.12, 0.11, 0.15, 0.06, rubro, 'limb');

    // Braços curtos e verdes com garras rubras abertas à frente (mesmo pivô).
    h.pair(0.28, 0.76, -0.05, 0.17, 0.13, 0.18, verde, 'limb');
    h.pair(0.28, 0.74, -0.20, 0.10, 0.09, 0.12, rubro, 'limb');

    // Cabeça verde proporcionalmente menor que a de Axew; máscara/focinho
    // cinza-escura projetada, boca aberta escura com língua rosa visível e
    // olhos rubro-alaranjados pequenos rentes à máscara.
    h.box(0, 1.02, -0.12, 0.42, 0.26, 0.34, verde, 'head');
    h.box(0, 1.02, -0.38, 0.30, 0.16, 0.26, focinho, 'head');
    h.box(0, 0.86, -0.38, 0.26, 0.12, 0.24, '#49303e', 'head');
    h.box(0, 0.82, -0.45, 0.18, 0.07, 0.16, '#c77d86', 'head');
    h.pair(0.11, 1.08, -0.50, 0.07, 0.08, 0.04, '#e66f5f', 'head');

    // TRAÇO DECISIVO: as presas NASCEM NOS CANTOS do maxilar, entre a boca
    // e a língua, e avançam PARA A FRENTE (-Z) e para fora (±X) em três
    // segmentos levemente descendentes e sobrepostos — cinza, cinza-escuro
    // e ponta rubra. De frente, projeções curtas dos lados da boca; de
    // perfil e em ¾ frontal, lâminas longas saindo do maxilar.
    h.pair(0.22, 0.90, -0.42, 0.18, 0.10, 0.22, presa, 'head');
    h.pair(0.30, 0.88, -0.58, 0.16, 0.09, 0.20, cinzaEscuro, 'head');
    h.pair(0.36, 0.86, -0.72, 0.14, 0.08, 0.18, rubro, 'head');

    // Cristas: um segmento espelhado por lado, lâmina comprida em Z
    // varrendo para trás (+Z) no alto da cabeça — perfil comprido, de
    // frente apenas relevos baixos atrás do topo; nada de orelhas altas.
    h.pair(0.10, 1.15, 0.06, 0.12, 0.13, 0.34, verdeClaro, 'head');

    // Cauda grossa cinza estendida para trás e levemente para cima, com
    // ponta escura pontuda: mais longa que o coto de Axew, sem a altura de
    // Haxorus.
    h.box(0, 0.44, 0.30, 0.26, 0.24, 0.34, cinza, 'tail');
    h.box(0, 0.52, 0.56, 0.15, 0.16, 0.24, cinzaEscuro, 'tail');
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

// #590 Foongus — cogumelo com chapéu creme-rosado, aro marrom, anel no topo,
// faixa vermelho-rosada lateral e corpinho creme com bochechas rosadas.
const FOONGUS: SpeciesArt = {
  build(h) {
    const capWhite = '#f4ece6';
    const stem = '#efe4da';
    const stemShade = '#dccbbb';
    const brownDark = '#584944';
    const brownRing = '#706060';
    const capRed = '#d86862';
    const cheekPink = '#e29ab4';
    const dark = '#2c2624';

    // Dois pezinhos curtos ancoram o chão (minY = 0, clusters LDM/RDM).
    h.pair(0.13, 0.05, -0.03, 0.15, 0.10, 0.20, stemShade, 'limb');

    // Corpinho curto de caule e mãozinhas curtas laterais (em body).
    h.box(0, 0.17, 0, 0.42, 0.22, 0.36, stem, 'body');
    h.box(0, 0.33, 0.01, 0.48, 0.22, 0.40, stemShade, 'body');
    h.pair(0.23, 0.25, -0.06, 0.15, 0.09, 0.15, stem, 'body');

    // Rosto na face (-Z) com olhinhos pretos, bochechas rosadas e boca pequena.
    h.box(0, 0.36, -0.03, 0.46, 0.28, 0.38, stem, 'head');
    h.pair(0.10, 0.385, -0.21, 0.048, 0.11, 0.08, dark, 'head');
    h.pair(0.165, 0.305, -0.205, 0.095, 0.10, 0.08, cheekPink, 'head');
    h.box(0, 0.29, -0.20, 0.075, 0.028, 0.08, dark, 'head');

    // Chapéu largo: aro marrom escuro, cúpula creme dominante com faixa
    // vermelho-rosada no lado direito da tela (-X) e anel marrom no topo.
    h.box(0, 0.51, 0, 0.93, 0.13, 0.80, brownDark, 'head');
    h.box(0, 0.67, 0.01, 0.88, 0.23, 0.76, capWhite, 'head');
    h.box(-0.335, 0.69, -0.02, 0.23, 0.23, 0.76, capRed, 'head');
    h.box(0, 0.88, 0.02, 0.64, 0.24, 0.56, capWhite, 'head');
    h.box(0, 1.055, 0.02, 0.34, 0.13, 0.30, brownRing, 'head');
    h.box(0, 1.06, 0.02, 0.22, 0.12, 0.18, capWhite, 'head');
  },
};

// #591 Amoonguss — cogumelo maior com chapéu rosa-avermelhado e setor creme,
// nariz redondo rosa entre olhinhos com presinhas, corpo creme-oliva alto e
// dois braços curvos terminando em grandes bolas-cogumelo Pokébola.
const AMOONGUSS: SpeciesArt = {
  build(h) {
    const capPink = '#d06080';
    const capCream = '#d4d4c4';
    const capWhite = '#eeeae0';
    const creamBody = '#c0c0b0';
    const oliveArm = '#8a8c78';
    const ballCream = '#b8b8a4';
    const darkBrown = '#404030';
    const gillBlue = '#506070';
    const cheekPink = '#e098b4';
    const dark = '#282820';

    // Pés baixos na base escura (exatamente LDM e RDM, minY = 0).
    h.pair(0.20, 0.055, -0.02, 0.26, 0.11, 0.32, darkBrown, 'limb');

    // Tronco creme-oliva alto com faixa marrom-oliva na base.
    h.box(0, 0.13, 0, 0.70, 0.14, 0.56, darkBrown, 'body');
    h.box(0, 0.30, 0, 0.72, 0.28, 0.58, creamBody, 'body');
    h.box(0, 0.55, 0, 0.62, 0.32, 0.52, creamBody, 'body');

    // Braços e grandes bolas Pokébola nos pulsos — tudo em body. As bolas
    // definem minX/maxX = ±0.645 com botão circular em relevo na frente.
    h.pair(0.34, 0.64, -0.02, 0.26, 0.14, 0.20, oliveArm, 'body');
    h.pair(0.47, 0.55, -0.17, 0.35, 0.20, 0.32, ballCream, 'body');
    h.pair(0.47, 0.65, -0.17, 0.35, 0.12, 0.32, darkBrown, 'body');
    h.pair(0.47, 0.76, -0.17, 0.35, 0.22, 0.32, capPink, 'body');
    h.pair(0.47, 0.65, -0.30, 0.16, 0.14, 0.10, darkBrown, 'body');
    h.pair(0.47, 0.65, -0.33, 0.09, 0.08, 0.08, capWhite, 'body');

    // Cabeça/caule superior: olhinhos, presinhas brancas e nariz rosa central.
    h.box(0, 0.87, -0.01, 0.50, 0.40, 0.46, creamBody, 'head');
    h.pair(0.12, 1.00, -0.245, 0.04, 0.08, 0.06, dark, 'head');
    h.pair(0.10, 0.925, -0.24, 0.032, 0.045, 0.06, capWhite, 'head');
    h.box(0, 0.90, -0.245, 0.15, 0.14, 0.09, cheekPink, 'head');

    // Chapéu grande rosa com brânquias azul-acinzentadas sob a aba marrom,
    // setor creme à esquerda da tela (+X) e cúpula rosa arredondada no topo.
    h.box(0, 1.09, 0.01, 1.06, 0.11, 0.86, gillBlue, 'head');
    h.box(0, 1.15, 0.01, 1.16, 0.09, 0.94, darkBrown, 'head');
    h.box(0, 1.285, 0.01, 1.10, 0.21, 0.88, capPink, 'head');
    h.box(0.35, 1.285, 0.01, 0.40, 0.215, 0.89, capCream, 'head');
    h.box(0, 1.495, 0.02, 0.86, 0.27, 0.68, capPink, 'head');
  },
};

// #592 Frillish — medusa azul-gelo de conto de fadas: cabeça-sino com chifres
// laterais e tufo de coroa, olhos ovais rosados, bigodinho azul, gola de
// babados, braços-fita abertos e tentáculos ondulados de comprimentos variados.
const FRILLISH: SpeciesArt = {
  build(h) {
    const blue = '#78bce4';       // azul-celeste canônico do corpo/cabeça do Frillish (NÃO branco-gelo!)
    const blueDeep = '#5a9ccb';   // azul um pouco mais profundo nas sombras/tentáculos
    const white = '#f2f8fc';      // branco apenas nas rendas do colarinho, borda da coroa e pontas das fitas
    const eyeRing = '#385878';    // contorno azul-marinho dos olhos
    const iris = '#e86858';       // íris coral-vermelha da arte oficial!
    const mouthBlue = '#386c9c';

    // Corpo/cauda de água-viva azul-celeste (mantém contra o fundo azul da Pokédex? O retrato tem fundo azul — para separar do fundo azul da Pokédex uso azul claro mais saturado/brilhante `#8cccf0` com contorno/sombra `#5a9ccb`):
    h.box(0, 0.62, 0.01, 0.26, 0.40, 0.24, '#8cccf0', 'body');         // y 0,42..0,82

    // Colarinho vitoriano BRANCO bem marcado (o branco só no colarinho contrasta com a cabeça azul — assinatura do Frillish!):
    h.pair(0.14, 0.76, -0.04, 0.12, 0.12, 0.24, white, 'body');        // x 0,08..0,20, y 0,70..0,82 (vão central de 0,16)
    h.box(0, 0.74, 0.06, 0.34, 0.09, 0.26, '#dceef8', 'body');         // argola traseira do colarinho ligando as duas abas (y 0,695..0,785, ov tronco Y e Z grandes; frente -0,12 < tronco? tronco z 0,01 d=0,24 → -0,11..0,13: argola z 0,02 d=0,28 → -0,12..0,16 — frente -0,12 mas está em Y 0,695..0,785; as abas brancas frontais estão em z -0,04 d=0,24 → -0,16..0,08 → frente das abas -0,16 < argola -0,12, então as abas aparecem à frente e a argola só aparece nas laterais entre x 0,17..0,20? Melhor colocar argola ATRÁS: z=0.06 d=0.26 → -0.07..0.19, frente -0.07 > abas -0.16 → abas cobrem a frente da argola!)

    // Braços-fita AZUIS ondulando para os lados e para baixo com ponta branca nas extremidades:
    h.pair(0.18, 0.70, 0, 0.18, 0.14, 0.14, '#8cccf0', 'body');        // 1º segmento azul x 0,13..0,31, y 0,63..0,77
    h.pair(0.30, 0.60, 0, 0.18, 0.16, 0.14, blue, 'body');             // 2º segmento azul mais escuro x 0,24..0,42, y 0,52..0,68
    h.pair(0.34, 0.49, 0, 0.12, 0.18, 0.14, white, 'body');            // ponta ondulada BRANCA x 0,32..0,44 — ajusto maxX para meta.width (0.8 → ±0.40) abaixo!

    // Tentáculos inferiores azuis e brancos alternados separados por vãos:
    h.pair(0.14, 0.37, 0.03, 0.10, 0.26, 0.10, '#8cccf0', 'body');     // y 0,24..0,50 (ov corpo 0,42..0,82 = 0,08 EXATO)
    h.pair(0.17, 0.18, 0.03, 0.08, 0.24, 0.10, white, 'body');         // y 0,06..0,30 (ov tentáculo azul Y 0,06 EXATO, X 0,19±0,04=0,15..0,23 vs 0,09..0,19 → ov X = 0,04... ajusto cx=0.17 w=0.08 → 0,13..0,21 → ov X = 0,06 EXATO!)
    h.box(0, 0.30, 0.05, 0.10, 0.36, 0.10, blueDeep, 'body');          // tentáculo central azul mais longo (y 0,12..0,48, ov corpo Y = 0,06 EXATO)

    // Dois tentáculos frontais em limb (LDM/RDM, centro y < 0,471, minY = 0):
    h.pair(0.10, 0.37, -0.08, 0.09, 0.22, 0.10, blueDeep, 'limb');     // y 0,26..0,48 (ov corpo X = 0,13-0,055 = 0,075, Y = 0,06)
    h.pair(0.12, 0.16, -0.08, 0.09, 0.32, 0.10, blueDeep, 'limb');     // y 0..0,32 minY = 0 EXATO (ov 1º limb Y = 0,06 EXATO)

    // Cabeça-sino AZUL-CELESTE (não gelo branco!) com franja branca serrilhada no topo:
    h.box(0, 0.96, -0.01, 0.46, 0.40, 0.38, '#8cccf0', 'head');        // y 0,76..1,16, z -0,20..0,18, frente -0,20
    h.box(0, 1.17, 0, 0.14, 0.14, 0.14, white, 'head');                // coroinha BRANCA pequena centralizada no topo (y 1,12..1,24 = maxY EXATO, ov cabeça Y = 1,16-1,12 = 0,04 → ajusto cy=1.17 h=0.14 → 1,10..1,24: ov cabeça 0,06 EXATO!) y 1,13..1,25 — ajusto para maxY=1,24 (cy=1.18 h=0.12 → 1,12..1,24: ov renda 1,09..1,17 = 0,05... renda até 1,17 → uso coroa cy=1.18 h=0.12 (1.12..1.24) ov renda = 1.17-1.12 = 0.05 borda → renda h=0.10 cy=1.12 → y 1.07..1.17 e coroa cy=1.18 h=0.12 → y 1.12..1.24 → ov renda = 1.17-1.12 = 0.05... coroa cy=1.19 h=0.14 → y 1.12..1.26 passa maxY! Melhor renda `cy=1.12 h=0.12` (1,06..1,18 — olho vai até 1,06? Olho y 0.99 h=0.14 → 0.92..1.06: renda começa em 1.06, encosta sem cobrir! E frente da renda -0.21, olho frente é -0.24 < -0.21 então OLHO FICA POR CIMA MESMO SE TOCAR!) + coroa `cy=1.18 h=0.12` (1,12..1,24: ov renda = 1,18-1,12 = 0,06 EXATO e maxY = 1,24 EXATO!)

    // Olhos grandes ovais com contorno azul-escuro e ÍRIS CORAL (marca oficial do Frillish!):
    h.pair(0.10, 0.98, -0.19, 0.11, 0.14, 0.10, eyeRing, 'head');      // olho base z -0,24..-0,14 (ov cabeça -0,20 Z = 0,06 EXATO, frente -0,24)
    h.pair(0.10, 0.98, -0.21, 0.06, 0.10, 0.10, iris, 'head');         // íris coral z -0,26..-0,16 (ov base Z = 0,08 EXATO, frente -0,26)
    h.box(0, 0.85, -0.20, 0.11, 0.07, 0.08, mouthBlue, 'head');        // boquinha azul escura (y 0,815..0,885 — abaixo dos olhos que começam em 0,91!)
  },
};

// #593 Jellicent — medusa rei imponente: cúpula azul-celeste coroada por cinco
// espigas finas, olhos avermelhados sobre um enorme bigode-nuvem branco-gelo
// de babados e tentáculos largos azuis abrindo-se em ondas por baixo.
const JELLICENT: SpeciesArt = {
  build(h) {
    const blue = '#60c0f0';
    const blueDeep = '#40a0d0';
    const blueLight = '#a0d0f0';
    const blueSoft = '#90b0d0';
    const paleIce = '#e0f0f0';
    const cloudShade = '#d0e0f0';
    const eyeRed = '#c8687c';
    const dark = '#385468';

    // Gola e corpo azul sob a nuvem de bigodes.
    h.box(0, 0.735, -0.01, 0.62, 0.10, 0.48, paleIce, 'body');
    h.box(0, 0.575, 0.01, 0.40, 0.28, 0.34, blue, 'body');

    // Tentáculos largos laterais curvando para fora (em body) e central.
    h.pair(0.26, 0.42, 0.02, 0.24, 0.16, 0.18, blue, 'body');
    h.pair(0.36, 0.32, 0.02, 0.20, 0.14, 0.17, blueLight, 'body');
    h.box(0, 0.28, 0.02, 0.12, 0.38, 0.12, blueDeep, 'body');

    // Dois tentáculos frontais em limb (LDM e RDM, minY = 0 exato).
    h.pair(0.12, 0.32, -0.08, 0.11, 0.32, 0.12, blue, 'limb');
    h.pair(0.14, 0.105, -0.08, 0.11, 0.21, 0.12, blueDeep, 'limb');

    // Enorme bigode-nuvem branco-gelo com lobos laterais largos que definem
    // minX/maxX = ±0.52 e sombra azulada ondulada na borda inferior.
    h.box(0, 0.97, -0.06, 0.68, 0.26, 0.64, paleIce, 'body');
    h.pair(0.35, 0.98, -0.02, 0.34, 0.30, 0.66, paleIce, 'body');
    h.box(0, 0.81, -0.03, 0.80, 0.10, 0.56, cloudShade, 'body');

    // Cúpula azul-celeste em três andares com olhos logo acima do bigode.
    h.box(0, 1.17, -0.02, 0.56, 0.22, 0.60, blue, 'head');
    h.box(0, 1.32, 0.01, 0.84, 0.22, 0.70, blue, 'head');
    h.box(0, 1.42, 0.02, 0.62, 0.10, 0.52, blue, 'head');
    h.pair(0.125, 1.19, -0.355, 0.11, 0.12, 0.08, dark, 'head');
    h.pair(0.125, 1.19, -0.365, 0.075, 0.09, 0.08, eyeRed, 'head');

    // Coroa de cinco espigas finas azuis (maxY = 1.68 na espiga central).
    h.box(0, 1.49, 0.02, 0.30, 0.08, 0.22, blueDeep, 'head');
    h.box(0, 1.58, 0.02, 0.05, 0.20, 0.06, blue, 'head');
    h.pair(0.065, 1.56, 0.02, 0.045, 0.17, 0.06, blue, 'head');
    h.pair(0.125, 1.55, 0.02, 0.045, 0.15, 0.06, blueLight, 'head');
  },
};

// #595 Joltik — bolinha-pompom amarela-dourada de pelo espetado com patas azul-escuras,
// dois olhões azuis com fundo claro e brilho inferior e dois olhinhos azuis acima.
const JOLTIK: SpeciesArt = {
  build(h) {
    const fur = '#f0d050';
    const furLight = '#f8e070';
    const blueLeg = '#4058a8';
    const blueDark = '#2e4080';
    const eyeWhite = '#f4f8ff';
    const irisBlue = '#3858b8';
    const mouthDark = '#3c3460';

    // Duas patas dianteiras azuis no chão (LDM/RDM, minY = 0, centros baixos).
    h.pair(0.19, 0.12, -0.13, 0.08, 0.24, 0.10, blueLeg, 'limb');
    h.pair(0.20, 0.035, -0.16, 0.10, 0.07, 0.10, blueDark, 'limb');

    // Patas laterais/traseiras azuis curtas saindo do pompom (em body).
    h.pair(0.26, 0.13, 0.12, 0.08, 0.26, 0.10, blueLeg, 'body');
    h.pair(0.27, 0.035, 0.13, 0.10, 0.07, 0.12, blueDark, 'body');

    // Pompom amarelo-dourado espetado em estrela (sem aba nem casco).
    h.box(0, 0.36, 0.02, 0.58, 0.40, 0.54, fur, 'body');
    h.pair(0.30, 0.35, 0.02, 0.18, 0.18, 0.32, furLight, 'body');
    h.box(0, 0.74, -0.05, 0.64, 0.52, 0.42, fur, 'head');
    h.box(0, 1.06, -0.04, 0.16, 0.26, 0.22, furLight, 'head');
    h.pair(0.20, 1.02, -0.04, 0.16, 0.18, 0.24, furLight, 'head');
    h.pair(0.31, 0.94, -0.04, 0.18, 0.14, 0.24, fur, 'head');
    h.pair(0.37, 0.74, -0.04, 0.24, 0.20, 0.28, furLight, 'head');

    // Dois olhões azuis grandes com fundo claro e brilho na parte inferior.
    h.pair(0.15, 0.72, -0.26, 0.16, 0.20, 0.14, eyeWhite, 'head');
    h.pair(0.15, 0.72, -0.30, 0.11, 0.14, 0.12, irisBlue, 'head');
    h.pair(0.15, 0.69, -0.34, 0.07, 0.07, 0.12, eyeWhite, 'head');

    // Dois olhinhos azuis simples acima na testa e mandíbula pequena escura abaixo.
    h.pair(0.09, 0.895, -0.26, 0.08, 0.08, 0.14, irisBlue, 'head');
    h.box(0, 0.565, -0.25, 0.11, 0.06, 0.12, mouthDark, 'head');
  },
};

// #596 Galvantula — aranha predadora de corpo roxo-escuro/cinza-índigo, máscara amarela
// com seis olhos azuis, patas amarelas peludas grossas com garras azuis-escuras e duas
// grandes cerdas azul-roxas pontudas erguendo-se nas costas.
const GALVANTULA: SpeciesArt = {
  build(h) {
    const purpleDark = '#504868';
    const purpleMid = '#606080';
    const yellowMask = '#f0d070';
    const yellowLeg = '#f0d070';
    const yellowShade = '#d8b858';
    const spikeBase = '#5c54a8';
    const spikeTip = '#7068c8';
    const clawBlue = '#34488c';
    const eyeBlue = '#4ca8f0';
    const eyeWhite = '#f0f8ff';

    // Abdomen elevado e duas grandes cerdas azul-roxas pontudas no dorso (maxY = 1.66).
    h.box(0, 0.98, 0.20, 0.76, 0.56, 0.68, purpleDark, 'body');
    h.pair(0.22, 1.28, 0.20, 0.18, 0.32, 0.22, spikeBase, 'body');
    h.pair(0.26, 1.51, 0.22, 0.11, 0.30, 0.14, spikeTip, 'body');

    // Tórax baixo ligando cabeça, abdômen e patas; cabeça com máscara amarela frontal.
    h.box(0, 0.66, -0.24, 0.60, 0.28, 0.44, purpleDark, 'body');
    h.box(0, 0.88, -0.26, 0.58, 0.36, 0.40, purpleMid, 'head');
    h.box(0, 0.79, -0.44, 0.56, 0.30, 0.16, yellowMask, 'head');

    // Dois olhos grandes (fundo claro + íris azul) e quatro olhinhos azuis ao redor.
    h.pair(0.14, 0.79, -0.52, 0.12, 0.14, 0.14, eyeWhite, 'head');
    h.pair(0.14, 0.79, -0.58, 0.08, 0.10, 0.12, eyeBlue, 'head');
    h.pair(0.24, 0.85, -0.50, 0.07, 0.07, 0.14, eyeBlue, 'head');
    h.pair(0.06, 0.90, -0.50, 0.07, 0.07, 0.14, eyeBlue, 'head');

    // Quelíceras azul-escuras abaixo de toda a linha dos olhos.
    h.pair(0.09, 0.61, -0.46, 0.09, 0.12, 0.16, clawBlue, 'head');

    // Pernas dianteiras grossas amarelas descendo até garras azuis no chão.
    h.pair(0.35, 0.84, -0.30, 0.28, 0.22, 0.26, yellowLeg, 'body');
    h.pair(0.45, 0.46, -0.30, 0.14, 0.72, 0.16, yellowLeg, 'limb');
    h.pair(0.47, 0.09, -0.30, 0.16, 0.18, 0.20, clawBlue, 'limb');

    // Segundo par de patas amarelas largas abrindo a silhueta até minX/maxX = ±0.66.
    h.pair(0.46, 1.00, 0.06, 0.32, 0.18, 0.22, yellowLeg, 'body');
    h.pair(0.59, 0.82, 0.06, 0.14, 0.34, 0.18, yellowShade, 'body');
  },
};

// #613 Cubchoo — filhote de urso polar quadrúpede de corpo branco-gelo e cabeça
// azul-celeste com grandes orelhas azuis, nariz preto projetado e longa gota de ranho.
const CUBCHOO: SpeciesArt = {
  build(h) {
    const whiteIce = '#f0f8fc';
    const whiteShade = '#dceef6';
    const headBlue = '#a8d8f0';
    const headBlueLight = '#b8e4f8';
    const earBlue = '#88c8ec';
    const earInner = '#6cb4e0';
    const snoutBlue = '#98d0f0';
    const noseBlack = '#384048';
    const snotBlue = '#78c0e8';
    const padBlue = '#405888';
    const eyeBlack = '#1e2630';
    const sparkle = '#ffffff';

    // Corpo branco horizontal, quarto traseiro e cauda bolinha branca.
    h.box(0, 0.34, 0.12, 0.46, 0.34, 0.50, whiteIce, 'body');
    h.box(0, 0.35, 0.30, 0.44, 0.32, 0.26, whiteShade, 'body');
    h.box(0, 0.40, 0.43, 0.16, 0.16, 0.16, whiteIce, 'tail');

    // Patas dianteiras em limb (LDM/RDM, minY = 0, centro y < 0.437) com almofadas azuis.
    h.pair(0.19, 0.12, -0.14, 0.16, 0.24, 0.18, whiteIce, 'limb');
    h.pair(0.20, 0.035, -0.18, 0.16, 0.07, 0.12, padBlue, 'limb');

    // Patas traseiras brancas com cascos azul-escuros (em body).
    h.pair(0.20, 0.13, 0.26, 0.16, 0.26, 0.20, whiteIce, 'body');
    h.pair(0.21, 0.035, 0.22, 0.16, 0.07, 0.12, padBlue, 'body');

    // Cabeça grande azul-celeste: bochechas largas definem minX/maxX = ±0.475;
    // orelhas redondas azuis no alto definem maxY = 1.15.
    h.box(0, 0.69, -0.20, 0.58, 0.52, 0.44, headBlue, 'head');
    h.box(0, 0.96, -0.19, 0.44, 0.18, 0.36, headBlueLight, 'head');
    h.pair(0.34, 0.64, -0.20, 0.27, 0.24, 0.32, headBlue, 'head');
    h.pair(0.31, 1.00, -0.18, 0.18, 0.30, 0.20, earBlue, 'head');
    h.pair(0.31, 1.00, -0.27, 0.10, 0.18, 0.12, earInner, 'head');

    // Olhinhos pretos ovais com brilho branco no alto externo (yMin = 0.73).
    h.pair(0.17, 0.80, -0.41, 0.11, 0.14, 0.12, eyeBlack, 'head');
    h.pair(0.19, 0.82, -0.45, 0.07, 0.07, 0.12, sparkle, 'head');

    // Focinho azul abaixo dos olhos, nariz preto grande projetado e longa gota
    // de ranho azul-celeste pendurada por baixo do nariz (nunca cobre os olhos).
    h.box(0, 0.63, -0.45, 0.30, 0.18, 0.22, snoutBlue, 'head');
    h.box(0, 0.65, -0.57, 0.18, 0.12, 0.16, noseBlack, 'head');
    h.box(0, 0.56, -0.55, 0.11, 0.20, 0.18, snotBlue, 'head');
    h.box(0, 0.43, -0.54, 0.07, 0.20, 0.14, snotBlue, 'head');
  },
};

// #614 Beartic — urso polar adulto branco-gelo de corpo triangular e braços longos
// abertos em V com garras pretas, rosto estreito feroz com presas e a longa barba
// pontiaguda de gelaço azul-celeste pendurada do queixo.
const BEARTIC: SpeciesArt = {
  build(h) {
    const furWhite = '#e8f8f8';
    const furBright = '#f4fcfc';
    const furShade = '#d4ecee';
    const furPure = '#ffffff';
    const clawBlack = '#404850';
    const eyeDark = '#202830';
    const noseDark = '#283038';
    const mouthRed = '#d84848';
    const toothWhite = '#ffffff';
    const beardBlue = '#88d0f0';
    const beardTip = '#a0e0f8';

    // Pernas e pés brancos no chão (LDM/RDM em limb, centro y = 0.36 < 0.669, minY = 0).
    h.pair(0.23, 0.36, 0.02, 0.26, 0.72, 0.30, furWhite, 'limb');

    // Grande corpo branco triangular com peito largo (definem base da silhueta).
    h.box(0, 0.95, 0.02, 0.88, 0.62, 0.50, furWhite, 'body');

    // Braços compridos espessos descendo em V (nunca em T) com garras pretas.
    h.pair(0.48, 1.06, -0.01, 0.24, 0.32, 0.28, furWhite, 'body');
    h.pair(0.56, 0.79, -0.04, 0.20, 0.38, 0.24, furWhite, 'body');
    h.pair(0.60, 0.58, -0.07, 0.19, 0.20, 0.22, furShade, 'body');
    h.pair(0.55, 0.47, -0.17, 0.07, 0.16, 0.12, clawBlack, 'body');
    h.pair(0.64, 0.47, -0.17, 0.07, 0.16, 0.12, clawBlack, 'body');

    // Barba longa de gelaço azul-celeste em três degraus pontiagudos sob o queixo.
    h.box(0, 1.14, -0.25, 0.30, 0.24, 0.24, beardBlue, 'body');
    h.pair(0.13, 1.04, -0.26, 0.12, 0.22, 0.18, beardBlue, 'body');
    h.box(0, 0.98, -0.30, 0.16, 0.24, 0.18, beardBlue, 'body');
    h.box(0, 0.81, -0.32, 0.08, 0.24, 0.16, beardTip, 'body');

    // Cabeça estreita e alta com orelhinhas pequenas no topo (maxY = 1.76).
    h.box(0, 1.43, -0.12, 0.40, 0.50, 0.36, furBright, 'head');
    h.pair(0.15, 1.68, -0.10, 0.12, 0.16, 0.14, furWhite, 'head');

    // Olhos pequenos escuros sob sobrancelhas brancas bravas.
    h.pair(0.11, 1.50, -0.29, 0.08, 0.09, 0.12, eyeDark, 'head');
    h.pair(0.10, 1.59, -0.30, 0.12, 0.08, 0.14, furPure, 'head');

    // Focinho estreito e nariz escuro abaixo da linha dos olhos.
    h.box(0, 1.35, -0.31, 0.24, 0.20, 0.18, furWhite, 'head');
    h.box(0, 1.41, -0.39, 0.10, 0.08, 0.12, noseDark, 'head');

    // Boca aberta rubra com presas brancas logo acima da barba de gelaço.
    h.box(0, 1.26, -0.34, 0.18, 0.12, 0.14, mouthRed, 'head');
    h.pair(0.06, 1.28, -0.40, 0.08, 0.08, 0.12, toothWhite, 'head');
  },
};

export const ART_B19: Readonly<Record<number, SpeciesArt>> = {
  607: LITWICK,
  608: LAMPENT,
  609: CHANDELURE,
  610: AXEW,
  611: FRAXURE,
  612: HAXORUS,
  590: FOONGUS,
  591: AMOONGUSS,
  592: FRILLISH,
  593: JELLICENT,
  595: JOLTIK,
  596: GALVANTULA,
  613: CUBCHOO,
  614: BEARTIC,
};
