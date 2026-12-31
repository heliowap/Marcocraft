// Arte voxel autoral do lote B04 (#0092–#0121).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades em
// blocos do porte declarado (a normalização escala o conjunto ao porte, então
// o que importa aqui é a PROPORÇÃO entre as peças). Cores por região vêm da
// ficha, não da paleta de tipo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #94 Gengar — ficha /tmp/opencode/refs/gengar.json.
// Silhueta: fantasma corpulento roxo-escuro, quase tão largo quanto alto;
// cabeça e tronco fundidos numa massa arredondada coberta de espinhos;
// orelhas-chifre longas no topo, espinhos laterais largos, olhos vermelhos
// inclinados e sorriso largo de dentes brancos. Autoria com bbox alvo
// ~1.0 × 1.0 — Gengar é atarracado, não alto e estreito.
const GENGAR: SpeciesArt = {
  build(h) {
    const corpo = '#584890';         // roxo principal
    const corpoLuz = '#7a68b0';      // luz do topo
    const corpoSombra = '#3c3060';   // sombra (pernas, base)
    const olhoCor = '#e85038';       // vermelho dos olhos
    const dentes = '#f0f0f0';

    // --- Base: pernas atarracadas tocando o chão, embutidas no tronco ---
    h.pair(0.13, 0.085, -0.03, 0.16, 0.17, 0.18, corpoSombra, 'limb', { name: 'pernas' });

    // --- Massa central: tronco + cabeça fundidos, arredondados em degraus;
    // a cabeça é mais larga que o tronco (silhueta de fantasma corpulento) ---
    h.box(0, 0.30, 0, 0.46, 0.32, 0.42, corpo, 'body', { name: 'tronco' });
    h.box(0, 0.57, -0.01, 0.62, 0.30, 0.46, corpo, 'head', { name: 'massaCabeca' });
    // Cume arredondado iluminado no topo da massa.
    h.box(0, 0.76, 0, 0.36, 0.10, 0.30, corpoLuz, 'head', { name: 'cume' });

    // --- Orelhas-chifre: longas, pontudas, inclinadas para fora/trás ---
    h.steps(0.18, 0.85, 0.03, 0.045, 0.115, 0.02, 2, [0.10, 0.055], 0.15, 0.10, corpo, 'head', { name: 'orelhaDir' });
    h.steps(-0.18, 0.85, 0.03, -0.045, 0.115, 0.02, 2, [0.10, 0.055], 0.15, 0.10, corpo, 'head', { name: 'orelhaEsq' });

    // --- Espinhos laterais largos na altura da cabeça (silhueta larga) ---
    h.pair(0.38, 0.62, 0.02, 0.18, 0.055, 0.13, corpo, 'head', { name: 'espinhos' });
    // Espinhos das costas: fileira curta de pontas.
    h.box(0, 0.62, 0.26, 0.09, 0.065, 0.09, corpo, 'head', { name: 'espinhoCostas' });
    h.pair(0.17, 0.52, 0.25, 0.08, 0.055, 0.08, corpo, 'head', { name: 'espinhosCostasLat' });

    // --- Braços curtos e grossos abertos para os lados ---
    h.pair(0.33, 0.42, -0.02, 0.14, 0.09, 0.14, corpo, 'limb', { name: 'bracos' });

    // --- Rosto: olhos vermelhos inclinados (canto externo alto, interno
    // baixo — dois degraus por olho) e o sorriso ENORME de dentes brancos
    // que atravessa a face inteira, com os cantos subindo — na arte o sorriso
    // é o traço dominante, quase da largura da cabeça. Tudo encostado na
    // face frontal da massa cefálica (-Z = -0.23).
    h.pair(0.17, 0.56, -0.235, 0.09, 0.06, 0.03, olhoCor, 'head', { name: 'olhosExternos' });
    h.pair(0.09, 0.505, -0.235, 0.09, 0.06, 0.03, olhoCor, 'head', { name: 'olhosInternos' });
    h.box(0, 0.37, -0.235, 0.5, 0.11, 0.03, dentes, 'head', { name: 'sorriso' });
    h.pair(0.265, 0.45, -0.235, 0.08, 0.09, 0.03, dentes, 'head', { name: 'cantosSorriso' });
    // Separações entre os dentes: fendas finas roxas sobre a faixa branca.
    h.pair(0.085, 0.37, -0.251, 0.02, 0.11, 0.008, corpoSombra, 'head', { name: 'fendasDentes' });
    h.box(0, 0.37, -0.251, 0.02, 0.11, 0.008, corpoSombra, 'head', { name: 'fendaCentral' });
  },
};

// #103 Exeggutor de Kanto — tronco baixo de palmeira, três cocos e copa em leque.
const EXEGGUTOR: SpeciesArt = {
  build(h) {
    const tronco = '#a59783';
    const aneis = '#8c7a66';
    const coco = '#f0e19d';
    const cocoSombra = '#ddcb88';
    const rosto = '#554631';
    const folha = '#52905c';
    const folhaLuz = '#84ad57';

    h.pair(0.20, 0.075, -0.02, 0.21, 0.15, 0.25, aneis, 'limb', { name: 'pes' });
    h.pair(0.20, 0.065, -0.15, 0.15, 0.09, 0.08, '#e8e3cd', 'limb', { name: 'pontasPes' });
    h.box(0, 0.26, 0.03, 0.37, 0.35, 0.30, tronco, 'body', { name: 'tronco' });
    h.box(0, 0.18, 0.04, 0.38, 0.04, 0.32, aneis, 'body', { name: 'anelBaixo' });
    h.box(0, 0.305, 0.03, 0.39, 0.04, 0.32, aneis, 'body', { name: 'anelAlto' });

    // O terceiro coco se projeta atrás dos outros dois, junto ao tronco.
    h.box(-0.218, 0.49, 0.109, 0.225, 0.21, 0.24, cocoSombra, 'head', { name: 'cocoTraseiro' });
    h.box(-0.218, 0.495, 0.232, 0.096, 0.043, 0.02, rosto, 'head', { name: 'expressaoTraseira' });
    h.pair(0.14, 0.485, -0.115, 0.24, 0.23, 0.21, coco, 'head', { name: 'cocosFrontais' });
    h.pair(0.14, 0.377, -0.122, 0.17, 0.07, 0.16, coco, 'head', { name: 'queixos' });
    h.pair(0.09, 0.51, -0.223, 0.04, 0.025, 0.02, rosto, 'head', { name: 'olhosInternos' });
    h.pair(0.19, 0.525, -0.223, 0.04, 0.025, 0.02, rosto, 'head', { name: 'olhosExternos' });
    h.box(-0.14, 0.442, -0.223, 0.10, 0.055, 0.02, '#ab706f', 'head', { name: 'risoAberto' });
    h.box(0.14, 0.457, -0.223, 0.10, 0.025, 0.02, rosto, 'head', { name: 'sorriso' });

    h.box(0, 0.61, 0.02, 0.37, 0.15, 0.26, '#427650', 'head', { name: 'baseCopa' });
    h.steps(0.01, 0.75, 0.075, 0.035, 0.145, 0.065, 2, [0.13, 0.075], [0.24, 0.16], [0.22, 0.12], [folha, folhaLuz], 'head', { name: 'folhaVertical' });
    h.steps(-0.135, 0.724, 0.13, -0.125, 0.105, 0.09, 2, [0.20, 0.19], [0.19, 0.09], [0.21, 0.15], [folha, folhaLuz], 'head', { name: 'folhaAltaEsq' });
    h.steps(0.145, 0.738, -0.055, 0.149, 0.107, -0.10, 2, [0.21, 0.19], [0.19, 0.10], [0.20, 0.15], [folha, folhaLuz], 'head', { name: 'folhaAltaDir' });
    h.pair(0.285, 0.665, -0.06, 0.31, 0.10, 0.19, folha, 'head', { name: 'folhasLaterais' });
    h.pair(0.43, 0.615, -0.155, 0.15, 0.075, 0.15, folhaLuz, 'head', { name: 'pontasLaterais' });
  },
};

// #104 Cubone — crânio grande com órbitas abertas e clava baixa ao lado do corpo.
const CUBONE: SpeciesArt = {
  build(h) {
    const pele = '#bb9258';
    const ventre = '#f0e1b7';
    const cranio = '#e6e6de';
    const osso = '#dfe0da';
    const olho = '#302c2a';

    h.box(0, 0.33, 0.02, 0.43, 0.46, 0.36, pele, 'body', { name: 'tronco' });
    h.box(0, 0.30, -0.16, 0.29, 0.30, 0.16, ventre, 'body', { name: 'barrigaLisa' });
    h.pair(0.185, 0.12, -0.018, 0.21, 0.24, 0.26, pele, 'limb', { name: 'coxasPes' });
    h.pair(0.185, 0.035, -0.145, 0.11, 0.07, 0.08, osso, 'limb', { name: 'unhas' });
    h.pair(0.245, 0.36, -0.055, 0.17, 0.12, 0.16, pele, 'limb', { name: 'bracos' });
    h.chain(0, 0.155, 0.21, 0, 0.035, 0.11, 2, [[0.18, 0.13, 0.20], [0.12, 0.09, 0.12]], pele, 'tail', { name: 'caudaCurta' });

    h.box(0, 0.735, 0.015, 0.49, 0.40, 0.37, cranio, 'head', { name: 'cranio' });
    h.box(0, 0.91, 0.02, 0.36, 0.13, 0.30, cranio, 'head', { name: 'calota' });
    h.pair(0.207, 0.875, 0.06, 0.17, 0.17, 0.17, cranio, 'head', { name: 'basesChifres' });
    h.pair(0.265, 0.973, 0.075, 0.09, 0.105, 0.12, cranio, 'head', { name: 'pontasChifres' });
    h.box(0, 0.635, -0.183, 0.34, 0.185, 0.24, '#d3d5d2', 'head', { name: 'focinho' });
    h.box(0, 0.574, -0.265, 0.24, 0.131, 0.13, cranio, 'head', { name: 'pontaFocinho' });
    h.pair(0.150, 0.765, -0.18, 0.155, 0.19, 0.045, '#94774c', 'head', { name: 'orbitas' });
    h.pair(0.137, 0.750, -0.205, 0.082, 0.129, 0.022, '#faf2dc', 'head', { name: 'olhos' });
    h.pair(0.125, 0.75, -0.218, 0.037, 0.084, 0.014, olho, 'head', { name: 'pupilas' });
    h.pair(0.054, 0.605, -0.335, 0.04, 0.06, 0.02, olho, 'head', { name: 'narinas' });

    h.chain(-0.292, 0.384, -0.127, -0.043, -0.105, -0.04, 4,
      [[0.12, 0.09, 0.105], [0.07, 0.16, 0.075], [0.08, 0.16, 0.08], [0.17, 0.105, 0.115]],
      osso, 'limb', { name: 'ossoBaixo' });
  },
};

// #105 Marowak de Kanto — máscara em cunha, peito segmentado e osso erguido.
const MAROWAK: SpeciesArt = {
  build(h) {
    const pele = '#ae824f';
    const peleSombra = '#896541';
    const ventre = '#e8dabb';
    const cranio = '#e7e7de';
    const osso = '#d8d4d8';

    h.box(0, 0.34, 0.05, 0.42, 0.45, 0.39, pele, 'body', { name: 'tronco' });
    h.box(0, 0.27, 0.05, 0.48, 0.28, 0.34, pele, 'body', { name: 'quadril' });
    h.box(0, 0.328, -0.162, 0.27, 0.31, 0.16, ventre, 'body', { name: 'placasVentre' });
    h.box(0, 0.325, -0.245, 0.27, 0.025, 0.02, '#aa9777', 'body', { name: 'faixaAlta' });
    h.box(0, 0.238, -0.245, 0.23, 0.025, 0.02, '#aa9777', 'body', { name: 'faixaBaixa' });
    h.pair(0.22, 0.117, 0.053, 0.22, 0.235, 0.27, pele, 'limb', { name: 'coxasPes' });
    h.pair(0.22, 0.036, -0.082, 0.12, 0.07, 0.10, osso, 'limb', { name: 'unhas' });
    h.steps(0, 0.17, 0.29, 0.035, 0.065, 0.15, 2, [0.28, 0.15], [0.16, 0.11], [0.24, 0.16], peleSombra, 'tail', { name: 'caudaLonga' });

    h.box(0.273, 0.425, -0.035, 0.22, 0.13, 0.16, pele, 'limb', { name: 'bracoLivre' });
    h.box(-0.23, 0.43, 0.015, 0.18, 0.15, 0.18, pele, 'limb', { name: 'bracoOsso' });
    h.box(-0.305, 0.51, -0.05, 0.155, 0.225, 0.15, pele, 'limb', { name: 'maoErguida' });
    h.chain(-0.33, 0.42, -0.14, -0.035, 0.16, 0.01, 4,
      [[0.15, 0.13, 0.13], [0.075, 0.19, 0.08], [0.085, 0.19, 0.09], [0.19, 0.15, 0.155]],
      osso, 'limb', { name: 'clavaErguida' });

    h.box(0.035, 0.695, 0.012, 0.46, 0.30, 0.37, cranio, 'head', { name: 'calota' });
    h.box(0.035, 0.817, -0.062, 0.36, 0.105, 0.35, cranio, 'head', { name: 'cristaCranio' });
    h.pair(0.18, 0.84, 0.06, 0.14, 0.185, 0.17, cranio, 'head', { name: 'picosCranio' });
    h.box(0.035, 0.66, -0.19, 0.37, 0.21, 0.23, cranio, 'head', { name: 'baseFocinho' });
    h.box(0.035, 0.615, -0.268, 0.27, 0.175, 0.19, '#d6d7d4', 'head', { name: 'meioFocinho' });
    h.box(0.035, 0.572, -0.338, 0.18, 0.125, 0.145, cranio, 'head', { name: 'pontaFocinho' });
    h.box(0.035, 0.555, -0.413, 0.095, 0.025, 0.02, '#706b6b', 'head', { name: 'narinas' });
    h.box(-0.108, 0.708, -0.31, 0.109, 0.045, 0.025, '#fbf3e8', 'head', { name: 'fendaEsq' });
    h.box(0.178, 0.708, -0.31, 0.109, 0.045, 0.025, '#fbf3e8', 'head', { name: 'fendaDir' });
    h.box(-0.096, 0.705, -0.325, 0.038, 0.043, 0.02, '#64443b', 'head', { name: 'pupilaEsq' });
    h.box(0.166, 0.705, -0.325, 0.038, 0.043, 0.02, '#64443b', 'head', { name: 'pupilaDir' });
  },
};

// #113 Chansey — o corpo é um ovo rosa; as mechas em leque emolduram o rosto.
const CHANSEY: SpeciesArt = {
  build(h) {
    const rosa = '#f0c3d7';
    const mechas = '#e3a0ae';
    const bolsa = '#d5919e';
    const ovo = '#f7f1de';
    const rosto = '#533b4e';

    h.pair(0.225, 0.045, -0.075, 0.215, 0.09, 0.21, '#d696a7', 'limb', { name: 'pes' });
    h.chain(0.06, 0.225, 0.28, 0.05, 0.075, 0.125, 2, [[0.18, 0.13, 0.20], [0.11, 0.09, 0.13]],
      '#ce9db6', 'tail', { name: 'cauda' });

    h.box(0, 0.216, 0.015, 0.59, 0.31, 0.41, rosa, 'body', { name: 'baseOval' });
    h.box(0, 0.36, 0.02, 0.74, 0.39, 0.50, rosa, 'body', { name: 'ventre' });
    h.box(0, 0.505, 0.015, 0.78, 0.38, 0.54, rosa, 'body', { name: 'massaOval' });
    h.box(0, 0.735, 0.02, 0.62, 0.29, 0.48, rosa, 'head', { name: 'rosto' });
    h.box(0, 0.89, 0.02, 0.43, 0.17, 0.37, rosa, 'head', { name: 'cume' });

    // Cada lado tem três mechas baixas, em alturas e profundidades diferentes.
    h.pair(0.34, 0.782, 0.045, 0.22, 0.077, 0.13, mechas, 'head', { name: 'mechasAltas' });
    h.pair(0.46, 0.802, 0.055, 0.10, 0.055, 0.09, mechas, 'head', { name: 'pontasAltas' });
    h.pair(0.338, 0.69, 0.008, 0.23, 0.08, 0.15, mechas, 'head', { name: 'mechasMedias' });
    h.pair(0.468, 0.676, 0.025, 0.12, 0.064, 0.10, mechas, 'head', { name: 'pontasMedias' });
    h.pair(0.31, 0.59, -0.054, 0.19, 0.085, 0.15, mechas, 'head', { name: 'mechasBaixas' });
    h.pair(0.409, 0.563, -0.04, 0.115, 0.065, 0.10, mechas, 'head', { name: 'pontasBaixas' });
    h.pair(0.083, 0.787, -0.224, 0.024, 0.058, 0.021, rosto, 'head', { name: 'olhos' });
    h.box(0, 0.727, -0.223, 0.088, 0.022, 0.02, rosto, 'head', { name: 'boca' });

    h.box(0, 0.34, -0.298, 0.26, 0.23, 0.155, ovo, 'body', { name: 'ovo' });
    h.box(0, 0.455, -0.302, 0.205, 0.105, 0.125, ovo, 'body', { name: 'topoOvo' });
    h.box(0, 0.245, -0.335, 0.31, 0.156, 0.12, bolsa, 'body', { name: 'bolsa' });
    h.box(0, 0.166, -0.303, 0.217, 0.07, 0.12, bolsa, 'body', { name: 'fundoBolsa' });
    h.pair(0.165, 0.474, -0.272, 0.10, 0.135, 0.17, '#e9b5cb', 'limb', { name: 'bracosSobreOvo' });
  },
};

// #115 Kangaskhan — adulta robusta, testa escura e filhote visível na bolsa.
const KANGASKHAN: SpeciesArt = {
  build(h) {
    const pele = '#a78a79';
    const placas = '#bf9e88';
    const creme = '#e6d391';
    const garras = '#f0ece3';
    const filhote = '#b6a1c7';

    h.box(0, 0.325, 0.047, 0.48, 0.39, 0.35, pele, 'body', { name: 'ancas' });
    h.box(0, 0.565, 0.055, 0.47, 0.35, 0.34, pele, 'body', { name: 'peito' });
    h.pair(0.205, 0.169, 0.048, 0.225, 0.34, 0.30, pele, 'limb', { name: 'coxasPes' });
    h.pair(0.273, 0.177, -0.06, 0.141, 0.15, 0.13, placas, 'limb', { name: 'placasPernas' });
    h.pair(0.208, 0.035, -0.118, 0.157, 0.07, 0.12, garras, 'limb', { name: 'garrasPes' });
    h.steps(0, 0.146, 0.24, 0.018, -0.044, 0.18, 2, [0.32, 0.19], [0.22, 0.13], [0.27, 0.23],
      '#866b70', 'tail', { name: 'caudaLarga' });
    h.pair(0.253, 0.549, 0.044, 0.215, 0.188, 0.24, placas, 'limb', { name: 'ombreiras' });
    h.pair(0.354, 0.636, -0.092, 0.205, 0.285, 0.24, pele, 'limb', { name: 'punhosErguidos' });
    h.pair(0.37, 0.74, -0.205, 0.128, 0.088, 0.069, garras, 'limb', { name: 'garrasMaos' });

    h.box(0, 0.389, -0.143, 0.35, 0.42, 0.15, creme, 'body', { name: 'ventre' });
    h.box(0, 0.275, -0.239, 0.32, 0.17, 0.16, '#d5b969', 'body', { name: 'bolsa' });
    h.box(0, 0.36, -0.274, 0.348, 0.047, 0.13, '#88734f', 'body', { name: 'bordaBolsa' });
    h.box(0.01, 0.451, -0.236, 0.135, 0.166, 0.145, filhote, 'body', { name: 'filhote' });
    h.box(0.033, 0.479, -0.315, 0.038, 0.035, 0.023, '#4b3b50', 'body', { name: 'olhoFilhote' });
    h.box(0.01, 0.393, -0.291, 0.182, 0.044, 0.09, filhote, 'body', { name: 'patasFilhote' });

    h.box(0, 0.811, 0.027, 0.31, 0.27, 0.28, pele, 'head', { name: 'cabeca' });
    h.box(0, 0.857, -0.15, 0.274, 0.103, 0.235, pele, 'head', { name: 'focinho' });
    h.box(0, 0.756, -0.145, 0.219, 0.102, 0.2, '#775250', 'head', { name: 'mandibula' });
    h.box(0, 0.935, 0.016, 0.28, 0.105, 0.31, '#535153', 'head', { name: 'testaEscura' });
    h.pair(0.173, 0.91, 0.04, 0.16, 0.075, 0.14, creme, 'head', { name: 'orelhas' });
    h.pair(0.093, 0.913, -0.152, 0.072, 0.035, 0.044, '#bd514e', 'head', { name: 'olhosAdulta' });
  },
};

export const ART_B04: Readonly<Record<number, SpeciesArt>> = {
  94: GENGAR,
  103: EXEGGUTOR,
  104: CUBONE,
  105: MAROWAK,
  113: CHANSEY,
  115: KANGASKHAN,
};
