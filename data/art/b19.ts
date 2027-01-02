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
    const ice = '#c8ecee';
    const sky = '#a0d8e4';
    const midBlue = '#70a8c8';
    const ribbonBlue = '#5b98bd';
    const eyePink = '#d87080';

    // Saia/corpo fluido azul-celeste afunilado sob a cabeça-sino:
    h.box(0, 0.62, 0.01, 0.26, 0.40, 0.24, sky, 'body');
    // Gola vitoriana pequena em abas separadas nos cantos (NÃO faixa horizontal contínua — evita ler como bigode!):
    h.pair(0.13, 0.76, -0.04, 0.10, 0.10, 0.22, ice, 'body');          // abas da gola x 0,08..0,18 com vão central de 0,16!

    // Braços-fita de água DESCENDO inclinados para os lados (ondas para baixo — nunca barra horizontal na linha do rosto):
    h.pair(0.21, 0.70, 0, 0.16, 0.14, 0.14, sky, 'body');              // y 0,62..0,74
    h.pair(0.31, 0.61, 0, 0.16, 0.16, 0.14, ice, 'body');              // desce para y 0,48..0,62 (ov 0,02... uso cy=0.57 h=0.14 → 0,50..0,64 → ov com 0,62..0,74 = 0,02... sobe 1º braço cy=0.70 h=0.14 → 0,63..0,77 e 2º cy=0.60 h=0.14 → 0,53..0,67 → ov Y = 0,04... ajusto 2º braço cy=0.61 h=0.16 → 0,53..0,69 → ov Y = 0,69-0,63 = 0,06 EXATO! E X: 1º x 0,13..0,29, 2º x 0,23..0,39 → ov X = 0,06 EXATO!)
    h.pair(0.35, 0.49, 0, 0.10, 0.18, 0.14, sky, 'body');              // ponta ondulada x 0,30..0,40 (maxX = ±0,40 EXATO!), y 0,38..0,54 (ov 2º braço y 0,53..0,69 = 0,01 <0.05 → ponta cy=0.49 h=0.18 → y 0,40..0,58 → ov 2º = 0,07 EXATO!)

    // Tentáculos inferiores finos separados por vãos (água-viva fluida):
    h.pair(0.15, 0.37, 0.03, 0.11, 0.26, 0.10, ice, 'body');
    h.pair(0.19, 0.18, 0.03, 0.09, 0.24, 0.10, sky, 'body');
    h.box(0, 0.30, 0.05, 0.10, 0.36, 0.10, ribbonBlue, 'body');        // tentáculo central azul mais longo

    // Dois tentáculos frontais em limb (LDM/RDM, centro y < 0,471, minY = 0):
    h.pair(0.11, 0.37, -0.08, 0.09, 0.22, 0.10, midBlue, 'limb');      // y 0,26..0,48 (<0,471 OK!), ov corpo (`y 0,42..0,82`, x ±0,13): ov X = 0,13-0,065 = 0,065, ov Y = 0,48-0,42 = 0,06 EXATO, Z ok!
    h.pair(0.13, 0.16, -0.08, 0.09, 0.32, 0.10, midBlue, 'limb');      // y 0..0,28 (ov 1º limb (0,26..0,48) Y = 0,02 (<0,05) → cy=0.16 h=0.32 → y 0..0,32 → ov Y = 0,32-0,26 = 0,06 EXATO!)

    // Cabeça-sino redonda (sem chifres laterais de chapéu — só coroinha central delicada!):
    h.box(0, 0.96, -0.01, 0.46, 0.40, 0.38, ice, 'head');              // y 0,78..1,16, frente -0,20 (cabeça z -0,20..0,18) — ov com corpo (`y 0,42..0,82`): ov Y = 0,04 (<0,05)! Cabeça cy=0.96 h=0.40 → y 0,76..1,16 → ov corpo = 0,06 EXATO!
    h.box(0, 1.15, 0, 0.10, 0.14, 0.10, sky, 'head');                  // pontinha central 1 (y 1,13..1,23)
    h.box(0, 1.19, 0, 0.05, 0.10, 0.06, ice, 'head');                  // pontinha central 2 (y 1,16..1,26 — maxY? meta.height do Frillish é 1,24! Ajusto abaixo para maxY=1.24 exato)

    // Olhos grandes ovais azul-escuros com íris rosa e boca azul pequena (sem barra fina atravessando o rosto):
    h.pair(0.10, 0.99, -0.19, 0.10, 0.16, 0.10, '#3c586c', 'head');    // z -0,24..-0,14 vs cabeça frente -0,20 → ov Z = 0,06 EXATO, frente -0,24!
    h.pair(0.10, 0.99, -0.21, 0.06, 0.11, 0.10, eyePink, 'head');      // z -0,26..-0,16 vs olho base (-0,24..-0,14): ov Z = -0,16 - (-0,24) = 0,08 EXATO, frente -0,26!
    h.box(0, 0.86, -0.20, 0.12, 0.07, 0.08, ribbonBlue, 'head');       // boca azul triangular pequena (y 0,825..0,895 — bem abaixo dos olhos que vão até 0,91? Olho y 0,99 h=0,16 → 0,91..1,07! Boca máx 0,895 < 0,91 → NÃO corta os olhos!)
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
};
