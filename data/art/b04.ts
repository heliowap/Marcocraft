// Arte voxel autoral do lote B04 (#0092–#0121).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades em
// blocos do porte declarado (a normalização escala o conjunto ao porte, então
// o que importa aqui é a PROPORÇÃO entre as peças). Cores por região vêm da
// ficha, não da paleta de tipo.

import type { ArtHelpers, SpeciesArt } from '../../packages/shared/src/species/art.js';

// #92 Gastly — esfera escura dentro de uma névoa roxa irregular, sem membros.
const GASTLY: SpeciesArt = {
  build(h) {
    const gas = '#806094';
    const gasSombra = '#644776';
    const gasLuz = '#9b7bab';
    const esfera = '#282631';
    const olhos = '#f1edf3';
    const presas = '#ede2ef';

    // O centro da névoa fica atrás do rosto; franjas de alturas alternadas
    // aparecem além da esfera nos três eixos.
    h.box(0.01, 0.53, 0.141, 0.70, 0.54, 0.43, gas, 'body', { name: 'nuvem' });
    h.box(-0.15, 0.816, 0.18, 0.36, 0.24, 0.42, gasLuz, 'body', { name: 'franjaSuperior' });
    h.box(0.207, 0.867, 0.08, 0.25, 0.20, 0.31, gas, 'body', { name: 'franjaAltaDireita' });
    h.box(-0.377, 0.695, 0.07, 0.23, 0.22, 0.34, gas, 'body', { name: 'franjaAltaEsquerda' });
    h.box(0.404, 0.624, 0.22, 0.23, 0.25, 0.33, gasLuz, 'body', { name: 'franjaDireita' });
    h.box(-0.383, 0.38, 0.201, 0.25, 0.20, 0.41, gasSombra, 'body', { name: 'franjaEsquerda' });
    h.box(-0.178, 0.23, 0.187, 0.34, 0.21, 0.44, gas, 'body', { name: 'franjaInferior' });
    h.box(0.203, 0.216, 0.17, 0.26, 0.22, 0.37, gasSombra, 'body', { name: 'franjaBaixaDireita' });
    h.box(0.358, 0.338, 0.24, 0.25, 0.20, 0.32, gas, 'body', { name: 'franjaBaixaLateral' });
    const notaGas = 'Arte oficial e ícone mostram partículas separadas na borda da nuvem de gás.';
    h.box(-0.414, 0.886, 0.16, 0.066, 0.066, 0.076, gasLuz, 'body',
      { name: 'particulaAlta', floating: true, note: notaGas });
    h.box(0.318, 0.043, 0.07, 0.068, 0.068, 0.08, gas, 'body',
      { name: 'particulaBaixa', floating: true, note: notaGas });

    h.box(0, 0.245, -0.15, 0.33, 0.10, 0.30, '#35313e', 'head', { name: 'poloInferior' });
    h.box(0, 0.337, -0.164, 0.49, 0.13, 0.45, esfera, 'head', { name: 'baseEsfera' });
    h.box(0, 0.504, -0.176, 0.64, 0.27, 0.56, esfera, 'head', { name: 'equador' });
    h.box(0, 0.674, -0.164, 0.53, 0.17, 0.47, '#37323f', 'head', { name: 'testa' });
    h.box(0, 0.772, -0.117, 0.35, 0.10, 0.34, '#47404d', 'head', { name: 'poloSuperior' });

    // Brancos grandes com canto externo alto, pupilas finas, sorriso rosa
    // sob o equador e duas presas que descem pelas laterais.
    h.pair(0.224, 0.558, -0.449, 0.102, 0.176, 0.078, olhos, 'head', { name: 'olhosExternos' });
    h.pair(0.160, 0.514, -0.454, 0.117, 0.147, 0.079, olhos, 'head', { name: 'olhosCentrais' });
    h.pair(0.097, 0.482, -0.452, 0.122, 0.097, 0.08, olhos, 'head', { name: 'olhosInternos' });
    h.pair(0.148, 0.496, -0.497, 0.024, 0.056, 0.026, '#24202a', 'head', { name: 'pupilas' });
    h.box(0, 0.331, -0.365, 0.32, 0.087, 0.083, '#1c1824', 'head', { name: 'contornoBoca' });
    h.box(0, 0.328, -0.41, 0.255, 0.049, 0.031, '#b5799e', 'head', { name: 'boca' });
    h.pair(0.147, 0.355, -0.421, 0.05, 0.058, 0.042, presas, 'head', { name: 'basesPresas' });
    h.pair(0.135, 0.321, -0.427, 0.032, 0.030, 0.031, presas, 'head', { name: 'pontasPresas' });
  },
};

// #93 Haunter — cabeça em cunha com espinhos, cauda espectral e mãos soltas.
const HAUNTER: SpeciesArt = {
  build(h) {
    const pele = '#685781';
    const sombra = '#534464';
    const luz = '#7b6994';
    const olho = '#eee9f4';

    h.box(0, 0.504, 0.142, 0.47, 0.35, 0.42, sombra, 'body', { name: 'dorso' });
    h.steps(0.04, 0.385, 0.192, 0.097, -0.101, 0.134, 2, [0.33, 0.16], [0.204, 0.135], [0.30, 0.20],
      sombra, 'body', { name: 'caudaEspectral' });
    h.box(0, 0.583, -0.075, 0.70, 0.24, 0.41, pele, 'head', { name: 'cabecaLarga' });
    h.box(0, 0.668, 0.014, 0.597, 0.202, 0.39, luz, 'head', { name: 'testa' });
    h.box(0, 0.457, -0.109, 0.48, 0.184, 0.33, pele, 'head', { name: 'queixo' });
    h.pair(0.326, 0.735, 0.067, 0.254, 0.191, 0.24, pele, 'head', { name: 'basesChifres' });
    h.pair(0.451, 0.818, 0.121, 0.129, 0.143, 0.161, luz, 'head', { name: 'pontasChifres' });
    h.pair(0.382, 0.617, 0.155, 0.199, 0.092, 0.22, pele, 'head', { name: 'espinhosLaterais' });

    h.pair(0.219, 0.552, -0.285, 0.159, 0.100, 0.087, olho, 'head', { name: 'olhosExternos' });
    h.pair(0.115, 0.516, -0.289, 0.145, 0.068, 0.083, olho, 'head', { name: 'olhosInternos' });
    h.pair(0.137, 0.519, -0.335, 0.024, 0.042, 0.026, '#362c43', 'head', { name: 'pupilas' });
    h.box(0, 0.414, -0.268, 0.426, 0.127, 0.121, '#392842', 'head', { name: 'aberturaBoca' });
    h.box(0, 0.429, -0.328, 0.383, 0.07, 0.048, '#ad678d', 'head', { name: 'interiorRosa' });
    h.box(0, 0.387, -0.335, 0.271, 0.055, 0.039, '#c88ba7', 'head', { name: 'bocaInferior' });
    h.box(0, 0.459, -0.349, 0.048, 0.056, 0.059, pele, 'head', { name: 'serrilhaCentral' });

    // Cada palma é a raiz de uma mão; os dedos se sobrepõem à própria
    // palma, sem preencher o vão que a referência deixa até o corpo.
    const notaMao = 'Haunter tem duas mãos espectrais separadas da cabeça, sem braços.';
    h.box(0.494, 0.326, -0.243, 0.209, 0.105, 0.172, pele, 'limb',
      { name: 'palmaDireita', floating: true, note: notaMao });
    h.box(0.412, 0.275, -0.31, 0.064, 0.097, 0.142, luz, 'limb', { name: 'dedoInternoDireito' });
    h.box(0.489, 0.254, -0.326, 0.058, 0.134, 0.143, pele, 'limb', { name: 'dedoCentralDireito' });
    h.box(0.565, 0.288, -0.291, 0.063, 0.112, 0.145, sombra, 'limb', { name: 'dedoExternoDireito' });
    h.box(-0.542, 0.415, -0.177, 0.228, 0.099, 0.163, pele, 'limb',
      { name: 'palmaEsquerda', floating: true, note: notaMao });
    h.box(-0.46, 0.383, -0.24, 0.062, 0.074, 0.147, luz, 'limb', { name: 'dedoInternoEsquerdo' });
    h.box(-0.537, 0.356, -0.262, 0.06, 0.125, 0.144, pele, 'limb', { name: 'dedoCentralEsquerdo' });
    h.box(-0.614, 0.374, -0.209, 0.06, 0.104, 0.141, sombra, 'limb', { name: 'dedoExternoEsquerdo' });
  },
};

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

// #95 Onix — arco de pedras irregulares, espigão frontal e cauda rente ao chão.
const ONIX: SpeciesArt = {
  build(h) {
    const pedra = '#968d83';
    const faceClara = '#b3aaa4';
    const faceEscura = '#79716f';
    const fenda = '#393337';

    // O colar sobe atrás da cabeça. Os centros deslocados, os tamanhos e as
    // faces alternadas fazem cada rocha se distinguir na descida do arco.
    h.box(-0.233, 1.398, -0.245, 0.414, 0.378, 0.406, pedra, 'body');
    h.box(-0.263, 1.545, -0.258, 0.304, 0.174, 0.303, faceClara, 'body');
    h.box(-0.036, 1.501, 0.050, 0.444, 0.391, 0.403, '#87817d', 'body');
    h.box(-0.067, 1.665, 0.025, 0.299, 0.178, 0.278, '#a49a95', 'body');
    h.box(0.191, 1.408, 0.337, 0.422, 0.432, 0.440, faceEscura, 'body');
    h.box(0.249, 1.490, 0.365, 0.314, 0.342, 0.389, pedra, 'body');
    h.box(0.323, 1.162, 0.462, 0.366, 0.367, 0.397, '#837a77', 'body');
    h.box(0.352, 1.239, 0.498, 0.303, 0.225, 0.381, '#a19890', 'body');
    h.box(0.341, 0.883, 0.514, 0.345, 0.353, 0.354, faceEscura, 'body');
    h.box(0.281, 0.622, 0.47, 0.302, 0.312, 0.315, pedra, 'body');
    h.box(0.302, 0.658, 0.514, 0.257, 0.214, 0.291, '#a49a95', 'body');
    h.box(0.192, 0.365, 0.38, 0.272, 0.301, 0.280, '#89807d', 'body');
    h.box(0.079, 0.141, 0.286, 0.282, 0.282, 0.281, faceEscura, 'body');

    h.box(-0.056, 0.101, 0.302, 0.226, 0.199, 0.252, pedra, 'tail');
    h.box(-0.191, 0.069, 0.345, 0.194, 0.138, 0.204, '#8a807d', 'tail');
    h.box(-0.300, 0.089, 0.416, 0.136, 0.119, 0.156, '#9d918b', 'tail');

    // As arcadas brancas ficam entre o nariz em cunha e as têmporas.
    h.box(-0.266, 1.298, -0.510, 0.531, 0.330, 0.409, pedra, 'head');
    h.box(-0.276, 1.392, -0.582, 0.474, 0.198, 0.336, '#a29a94', 'head');
    h.box(-0.263, 1.234, -0.741, 0.167, 0.209, 0.202, faceClara, 'head');
    h.box(-0.270, 1.103, -0.618, 0.360, 0.157, 0.367, faceEscura, 'head');
    h.box(-0.268, 1.121, -0.743, 0.327, 0.059, 0.149, fenda, 'head');
    h.box(-0.257, 1.559, -0.631, 0.122, 0.288, 0.158, faceClara, 'head');
    h.box(-0.250, 1.736, -0.604, 0.074, 0.176, 0.102, '#aaa098', 'head');
    h.box(-0.245, 1.866, -0.584, 0.043, 0.136, 0.062, faceClara, 'head');
    for (const lado of [-1, 1]) {
      h.box(-0.266 + lado * 0.160, 1.327, -0.730, 0.110, 0.063, 0.079, '#eeece7', 'head');
      h.box(-0.266 + lado * 0.110, 1.296, -0.745, 0.088, 0.045, 0.069, '#eeece7', 'head');
      h.box(-0.266 + lado * 0.121, 1.299, -0.783, 0.026, 0.044, 0.036, fenda, 'head');
    }
  },
};

// Camadas de seção escalonada com os polos estreitos e a emenda bicolor lisa.
// As camadas centrais têm três degraus nos cantos em X/Z. Os polos só
// precisam de uma caixa cada.
function esferaBicolor(h: ArtHelpers, corte: number, topo: string, base: string): void {
  const camadas = [
    { de: 0, ate: 0.09, largura: 0.35, cor: base },
    { de: 0.07, ate: 0.21, largura: 0.62, cor: base },
    { de: 0.19, ate: 0.34, largura: 0.83, cor: base },
    { de: 0.32, ate: corte + 0.02, largura: 0.98, cor: base },
    { de: corte, ate: 0.67, largura: 1, cor: topo },
    { de: 0.65, ate: 0.83, largura: 0.86, cor: topo },
    { de: 0.81, ate: 0.94, largura: 0.64, cor: topo },
    { de: 0.92, ate: 1, largura: 0.36, cor: topo },
  ];
  for (const { de, ate, largura, cor } of camadas) {
    const y = (de + ate) / 2;
    const altura = ate - de;
    if (largura <= 0.36) {
      h.box(0, y, 0, largura, altura, largura * 0.84, cor, 'body');
    } else if (largura >= 0.98) {
      h.box(0, y, 0, largura, altura, largura * 0.54, cor, 'body');
      h.box(0, y, 0, largura * 0.85, altura, largura * 0.75, cor, 'body');
      h.box(0, y, 0, largura * 0.64, altura, largura * 0.88, cor, 'body');
    } else {
      h.box(0, y, 0, largura, altura, largura * 0.65, cor, 'body');
      h.box(0, y, 0, largura * 0.74, altura, largura * 0.88, cor, 'body');
    }
  }
}

// #100 Voltorb de Kanto — cúpula vermelha, casco claro e expressão zangada.
const VOLTORB: SpeciesArt = {
  build(h) {
    esferaBicolor(h, 0.45, '#db555b', '#e4e9ef');
    const esclera = '#f6f7fa';
    const vinco = '#8f333c';

    // Os dois olhos se estreitam para dentro, sob o vinco do casco vermelho.
    h.pair(0.289, 0.558, -0.420, 0.125, 0.117, 0.115, esclera, 'head', { name: 'olhosExternos' });
    h.pair(0.217, 0.534, -0.433, 0.111, 0.092, 0.106, esclera, 'head', { name: 'olhosCentrais' });
    h.pair(0.146, 0.506, -0.442, 0.112, 0.058, 0.09, esclera, 'head', { name: 'olhosInternos' });
    h.pair(0.298, 0.614, -0.429, 0.126, 0.03, 0.116, vinco, 'head', { name: 'vincosExternos' });
    h.pair(0.219, 0.576, -0.453, 0.103, 0.028, 0.073, vinco, 'head', { name: 'vincosInternos' });
    h.pair(0.194, 0.536, -0.489, 0.029, 0.048, 0.026, '#2e2632', 'head', { name: 'pupilas' });
  },
};

// #101 Electrode de Kanto — ordem das cores invertida e sorriso com dentes.
const ELECTRODE: SpeciesArt = {
  build(h) {
    esferaBicolor(h, 0.38, '#ebeff2', '#c74956');
    const rosto = '#493036';
    const dentes = '#e2e8ee';

    h.pair(0.203, 0.708, -0.374, 0.085, 0.036, 0.063, rosto, 'head', { name: 'arcosAltos' });
    h.pair(0.148, 0.663, -0.408, 0.067, 0.068, 0.067, rosto, 'head', { name: 'arcosInternos' });
    h.pair(0.263, 0.683, -0.386, 0.061, 0.041, 0.067, rosto, 'head', { name: 'arcosExternos' });
    h.pair(0.13, 0.542, -0.434, 0.031, 0.056, 0.042, rosto, 'head', { name: 'olhos' });
    h.box(0, 0.324, -0.408, 0.579, 0.051, 0.118, rosto, 'head', { name: 'cantosSorriso' });
    h.box(0, 0.278, -0.393, 0.397, 0.113, 0.107, rosto, 'head', { name: 'contornoSorriso' });
    h.box(0, 0.306, -0.464, 0.465, 0.052, 0.039, dentes, 'head', { name: 'faixaDentes' });
    h.box(0, 0.259, -0.448, 0.299, 0.058, 0.049, dentes, 'head', { name: 'baseDentes' });
    h.pair(0.064, 0.247, -0.476, 0.02, 0.034, 0.027, '#9098ad', 'head', { name: 'fendasDentes' });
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

// #120 Staryu — cinco raios ocres, arnês dourado e gema rubi pequena e redonda.
const STARYU: SpeciesArt = {
  build(h) {
    const ocre = '#a47a41';
    const ocreLuz = '#b88e4e';
    const ocreSombra = '#8b653b';
    const ouro = '#dac156';
    const ouroLuz = '#fae078';

    h.box(0, 0.475, 0, 0.41, 0.37, 0.27, ocre, 'body', { name: 'discoCentral' });
    h.steps(0, 0.686, 0.008, 0, 0.106, 0.006, 3,
      [0.29, 0.189, 0.091], [0.231, 0.154, 0.110], [0.21, 0.155, 0.096],
      [ocre, ocreLuz, ocreLuz], 'body', { name: 'raioSuperior' });
    h.pair(0.247, 0.563, 0.014, 0.29, 0.236, 0.212, ocre, 'body', { name: 'raizesLaterais' });
    h.pair(0.376, 0.614, 0.021, 0.205, 0.161, 0.167, ocreLuz, 'body', { name: 'meiosLaterais' });
    h.pair(0.477, 0.659, 0.029, 0.116, 0.087, 0.097, ocreLuz, 'body', { name: 'pontasLaterais' });
    h.pair(0.164, 0.355, 0.025, 0.29, 0.25, 0.225, ocreSombra, 'body', { name: 'raizesInferiores' });
    h.pair(0.270, 0.208, 0.036, 0.207, 0.197, 0.169, ocre, 'body', { name: 'meiosInferiores' });
    h.pair(0.364, 0.073, 0.055, 0.117, 0.146, 0.103, ocre, 'body', { name: 'pontasDeApoio' });

    h.box(0, 0.498, -0.136, 0.42, 0.30, 0.11, ouro, 'body', { name: 'arnes' });
    h.box(0, 0.503, -0.165, 0.541, 0.069, 0.083, ouroLuz, 'body', { name: 'bracosDoArnes' });
    h.pair(0.158, 0.631, -0.161, 0.102, 0.155, 0.101, ouroLuz, 'body', { name: 'tirantesAltos' });
    h.pair(0.171, 0.379, -0.151, 0.10, 0.146, 0.109, ouro, 'body', { name: 'tirantesBaixos' });
    h.box(0, 0.315, -0.119, 0.112, 0.122, 0.088, ouro, 'body', { name: 'fechoBaixo' });

    h.box(0, 0.507, -0.206, 0.289, 0.172, 0.073, '#ffe6a1', 'head', { name: 'aroGema' });
    h.box(0, 0.507, -0.242, 0.183, 0.151, 0.069, '#bc455b', 'head', { name: 'gemaVertical' });
    h.box(0, 0.507, -0.25, 0.229, 0.107, 0.054, '#b23e55', 'head', { name: 'gemaHorizontal' });
    h.box(-0.041, 0.541, -0.279, 0.075, 0.042, 0.026, '#ffd9dd', 'head', { name: 'brilhoGema' });
  },
};

// #121 Starmie — duas estrelas roxas desencontradas e rubi maior, facetado.
const STARMIE: SpeciesArt = {
  build(h) {
    const roxo = '#967cc1';
    const roxoLuz = '#ad97d2';
    const verso = '#645281';
    const versoLuz = '#7d68a1';
    const ouro = '#e5c862';

    // A estrela traseira emerge entre os cinco raios frontais, com
    // duas pontas acima, duas nas laterais baixas e uma voltada para baixo.
    h.box(0, 0.494, -0.009, 0.49, 0.39, 0.381, roxo, 'body', { name: 'uniaoDasEstrelas' });
    h.pair(0.226, 0.674, 0.096, 0.298, 0.269, 0.18, verso, 'body', { name: 'raizesAltasTraseiras' });
    h.pair(0.362, 0.802, 0.105, 0.182, 0.175, 0.121, versoLuz, 'body', { name: 'pontasAltasTraseiras' });
    h.pair(0.263, 0.38, 0.111, 0.261, 0.201, 0.175, verso, 'body', { name: 'raizesBaixasTraseiras' });
    h.pair(0.413, 0.284, 0.119, 0.168, 0.126, 0.110, versoLuz, 'body', { name: 'pontasBaixasTraseiras' });
    h.steps(0, 0.273, 0.105, 0, -0.135, 0.017, 2, [0.22, 0.105], [0.25, 0.153], [0.17, 0.098],
      verso, 'body', { name: 'raioBaixoTraseiro' });

    h.steps(0, 0.733, -0.09, 0, 0.157, 0.006, 2, [0.261, 0.116], [0.254, 0.188], [0.177, 0.104],
      [roxo, roxoLuz], 'body', { name: 'raioSuperior' });
    h.pair(0.266, 0.528, -0.087, 0.271, 0.193, 0.184, roxo, 'body', { name: 'raizesLaterais' });
    h.pair(0.419, 0.476, -0.079, 0.202, 0.107, 0.117, roxoLuz, 'body', { name: 'pontasLaterais' });
    h.pair(0.156, 0.329, -0.08, 0.279, 0.257, 0.185, roxo, 'body', { name: 'raizesInferiores' });
    h.pair(0.251, 0.188, -0.076, 0.199, 0.203, 0.143, roxo, 'body', { name: 'meiosInferiores' });
    h.pair(0.329, 0.062, -0.069, 0.103, 0.124, 0.115, roxoLuz, 'body', { name: 'pontasDeApoio' });

    h.box(0, 0.49, -0.205, 0.432, 0.35, 0.093, ouro, 'body', { name: 'engaste' });
    h.box(0, 0.494, -0.226, 0.565, 0.081, 0.075, '#f1d373', 'body', { name: 'raiosOuroHorizontais' });
    h.box(0, 0.493, -0.226, 0.086, 0.564, 0.075, '#f1d373', 'body', { name: 'raiosOuroVerticais' });
    h.box(0, 0.497, -0.258, 0.392, 0.209, 0.082, '#892e54', 'head', { name: 'rubiLargo' });
    h.box(0, 0.497, -0.263, 0.302, 0.286, 0.087, '#a7365c', 'head', { name: 'rubiAlto' });
    h.box(0.004, 0.511, -0.302, 0.267, 0.174, 0.061, '#c94b71', 'head', { name: 'facetaCentral' });
    h.box(-0.053, 0.540, -0.336, 0.124, 0.064, 0.030, '#f69eb9', 'head', { name: 'facetaClara' });
  },
};

// #96 Drowzee — tapir bípede rechonchudo: metade superior amarela e metade
// inferior marrom-acinzentada com fronteira ondulada; tromba curta e chata com
// duas fendas, olhos sonolentos sob sobrancelhas duras, orelhas escuras e boca
// rosada aberta. Sem gola branca e sem pêndulo (diferenças decisivas p/ Hypno).
const DROWZEE: SpeciesArt = {
  build(h) {
    const amarelo = '#ecd33e';
    const amareloLuz = '#f5de55';
    const marrom = '#5e544b';
    const marromEscuro = '#483e37';
    const creme = '#f2e3b3';
    const preto = '#1e1916';
    const boca = '#3b2028';
    const rosa = '#d47f95';

    // Pernas curtas marrons no chão (nível D) com unhas claras frontais.
    h.pair(0.21, 0.20, 0.02, 0.25, 0.40, 0.32, marrom, 'limb', { name: 'pernas' });
    h.pair(0.21, 0.04, -0.14, 0.19, 0.08, 0.12, creme, 'limb', { name: 'unhas' });

    // Barriga marrom e peito amarelo sobrepostos; saliências marrons na frente
    // e nos flancos sobem em alturas diferentes (fronteira ondulada ao redor).
    h.box(0, 0.40, 0.03, 0.68, 0.30, 0.44, marrom, 'body', { name: 'barrigaMarrom' });
    h.box(0, 0.65, -0.01, 0.64, 0.30, 0.46, amarelo, 'body', { name: 'peitoAmarelo' });
    h.box(0, 0.77, 0.00, 0.60, 0.16, 0.42, amarelo, 'body', { name: 'ombros' });
    h.box(-0.21, 0.55, -0.21, 0.15, 0.14, 0.14, marrom, 'body', { name: 'ondaEsquerda' });
    h.box(0.00, 0.535, -0.21, 0.14, 0.11, 0.14, marrom, 'body', { name: 'ondaCentro' });
    h.box(0.21, 0.555, -0.21, 0.15, 0.15, 0.14, marrom, 'body', { name: 'ondaDireita' });
    h.pair(0.30, 0.54, -0.02, 0.10, 0.14, 0.26, marrom, 'body', { name: 'ondasLaterais' });

    // Braços curtos amarelos abertos (definem os extremos X em ±0.50).
    h.pair(0.37, 0.73, -0.03, 0.26, 0.18, 0.24, amarelo, 'body', { name: 'bracos' });

    // Cabeça amarela arredondada colada aos ombros (sem pescoço de gola).
    h.box(0, 0.93, -0.02, 0.56, 0.34, 0.48, amarelo, 'head', { name: 'cranium' });
    h.box(0, 1.12, -0.01, 0.44, 0.20, 0.40, amareloLuz, 'head', { name: 'cupula' });
    h.pair(0.25, 1.07, -0.01, 0.13, 0.16, 0.15, marromEscuro, 'head', { name: 'orelhaBase' });
    h.pair(0.27, 1.16, -0.01, 0.09, 0.10, 0.12, marromEscuro, 'head', { name: 'orelhaPonta' });

    // Sobrancelhas duras escuras acima de olhinhos sonolentos.
    h.pair(0.185, 1.01, -0.25, 0.13, 0.04, 0.08, marromEscuro, 'head', { name: 'sobrancelhas' });
    h.pair(0.185, 0.955, -0.25, 0.10, 0.04, 0.08, preto, 'head', { name: 'olhosSonolentos' });

    // Tromba curta, larga e chata com duas fendas escuras na face frontal.
    h.box(0, 0.88, -0.30, 0.28, 0.14, 0.20, amarelo, 'head', { name: 'trombaBase' });
    h.box(0, 0.87, -0.39, 0.30, 0.12, 0.14, amareloLuz, 'head', { name: 'trombaPontaChata' });
    h.pair(0.07, 0.87, -0.44, 0.04, 0.08, 0.08, preto, 'head', { name: 'fendasTromba' });

    // Boca grande aberta logo abaixo da tromba com interior rosado.
    h.box(0, 0.76, -0.25, 0.26, 0.10, 0.10, boca, 'head', { name: 'bocaAberta' });
    h.box(0, 0.73, -0.28, 0.18, 0.06, 0.08, rosa, 'head', { name: 'interiorBoca' });
  },
};

// #97 Hypno — bípede inteiramente amarelo com enorme gola/juba branco-creme
// fofa, duas orelhas grandes pontudas amarelas de interior escuro, focinho
// longo cônico afunilado e pêndulo cinza-prateado pendurado de uma corda na mão.
const HYPNO: SpeciesArt = {
  build(h) {
    const amarelo = '#ecd33c';
    const amareloLuz = '#f4de52';
    const amareloSombra = '#d4b82c';
    const juba = '#f4efe2';
    const jubaSombra = '#dfd4bc';
    const olho = '#2a241c';
    const corda = '#7a7062';
    const prata = '#d5dae2';
    const prataClara = '#f2f5f8';

    h.pair(0.29, 0.30, 0.04, 0.22, 0.56, 0.26, amarelo, 'limb');
    h.pair(0.29, 0.06, -0.06, 0.22, 0.12, 0.34, amareloSombra, 'limb');

    h.box(0, 0.90, 0.04, 0.56, 0.62, 0.44, amarelo, 'body');

    // Braços com punhos (externo exato em ±0,67: x=0,56, w=0,22 → 0,67).
    h.pair(0.38, 1.06, -0.02, 0.26, 0.20, 0.24, amarelo, 'body');
    h.pair(0.56, 1.22, -0.06, 0.22, 0.28, 0.26, amareloLuz, 'body');

    // Pêndulo redondo prateado claro com corda curta presa à mão.
    h.box(-0.54, 1.14, -0.22, 0.16, 0.12, 0.20, amareloLuz, 'body');
    h.box(-0.54, 1.04, -0.32, 0.04, 0.22, 0.06, corda, 'body');
    h.box(-0.54, 0.85, -0.35, 0.22, 0.18, 0.08, prata, 'body');
    h.box(-0.54, 0.85, -0.35, 0.18, 0.24, 0.08, prata, 'body');
    h.box(-0.54, 0.85, -0.39, 0.15, 0.15, 0.04, prataClara, 'body'); // centro claro brilhante

    // Gola/juba branco-creme volumosa.
    h.box(0, 1.18, -0.02, 0.86, 0.30, 0.62, juba, 'head');
    h.pair(0.46, 1.18, -0.02, 0.20, 0.26, 0.54, juba, 'head');
    h.box(0, 1.00, -0.12, 0.62, 0.16, 0.52, jubaSombra, 'head');

    // Crânio amarelo e orelhas pontudas com interior escuro (topo exato 1,69).
    h.box(0, 1.44, 0.02, 0.56, 0.36, 0.48, amarelo, 'head');
    h.pair(0.21, 1.60, -0.06, 0.22, 0.18, 0.24, amarelo, 'head');
    h.pair(0.24, 1.65, -0.06, 0.12, 0.08, 0.18, amareloLuz, 'head'); // topo 1,69
    h.pair(0.21, 1.59, -0.18, 0.12, 0.12, 0.06, '#6b5038', 'head');

    // Olhos serenos finos (não olhos grandes de Kadabra).
    h.pair(0.18, 1.49, -0.23, 0.10, 0.04, 0.05, olho, 'head');

    // Focinho longo e fino avançando para frente em 3 degraus.
    h.box(0, 1.38, -0.33, 0.24, 0.24, 0.26, amarelo, 'head');
    h.box(0, 1.35, -0.54, 0.17, 0.17, 0.22, amarelo, 'head');
    h.box(0, 1.32, -0.72, 0.10, 0.10, 0.18, amareloLuz, 'head');
  },
};

// #98 Krabby — caranguejo compacto e baixo: carapaça marrom-alaranjada com
// mandíbula branca embaixo, dois olhos brancos grandes com pupilas escuras,
// três cristas pequenas entre os olhos, pinças médias simétricas em ferradura
// aberta erguidas dos dois lados e 4 perninhas cinzentas laterais por lado.
const KRABBY: SpeciesArt = {
  build(h) {
    const laranja = '#dc7b45';
    const laranjaClaro = '#ee945d';
    const creme = '#f3e9dc';
    const cinzaPerna = '#8b8985';
    const cinzaBraco = '#aaa8a3';
    const branco = '#f5f5f2';
    const preto = '#1f1d22';
    const bocaEscura = '#5a3424';

    // Perninhas cinza nos flancos (minY = 0, externo ±0,395).
    h.pair(0.26, 0.20, -0.18, 0.24, 0.12, 0.12, cinzaBraco, 'body'); // x até 0,38 < 0,395 exato!
    h.pair(0.335, 0.08, -0.18, 0.12, 0.16, 0.12, cinzaPerna, 'body');
    h.pair(0.26, 0.20, 0.10, 0.24, 0.12, 0.12, cinzaBraco, 'body');
    h.pair(0.335, 0.08, 0.10, 0.12, 0.16, 0.12, cinzaPerna, 'body');

    // Carapaça laranja arredondada sobre base creme (menor em X).
    h.box(0, 0.28, 0.0, 0.50, 0.28, 0.48, creme, 'body');
    h.box(0, 0.52, 0.02, 0.58, 0.28, 0.56, laranja, 'body');
    h.box(0, 0.74, 0.04, 0.46, 0.20, 0.48, laranjaClaro, 'body');

    // PINÇAS EM "C" ABERTAS EM FORMA DE GARRA DE CARANGUEJO (abertura voltada
    // para frente, laterais afastadas dos olhos que estão ao centro).
    // As pinças definem maxY = 1,21 com o dedo superior arqueado — sem chifre!
    h.pair(0.25, 0.50, -0.18, 0.16, 0.18, 0.20, cinzaBraco, 'body');
    h.pair(0.28, 0.72, -0.28, 0.20, 0.42, 0.24, laranja, 'body');     // corpo da pinça (y 0,51..0,93)
    h.pair(0.26, 1.10, -0.28, 0.22, 0.22, 0.24, laranjaClaro, 'body'); // lâmina superior curva (y 0,99..1,21 EXATO)
    h.pair(0.20, 1.02, -0.40, 0.10, 0.12, 0.10, laranja, 'body');    // ponta interna do dedo
    h.pair(0.26, 0.58, -0.30, 0.18, 0.10, 0.20, laranjaClaro, 'body'); // polegar inferior
    h.pair(0.27, 0.82, -0.41, 0.12, 0.24, 0.05, bocaEscura, 'body');  // abertura escura voltada à frente

    // OLHOS GRANDES brancos de caranguejo na linha da testa ENTRE as pinças
    // (bem grandes e nítidos, x = ±0,085, sem nada cobrindo!).
    h.pair(0.085, 0.96, -0.20, 0.13, 0.18, 0.16, branco, 'head');
    h.pair(0.085, 0.96, -0.29, 0.07, 0.09, 0.06, preto, 'head');

    // Boca horizontal escura simples na frente (sem chifre na testa!).
    h.box(0, 0.34, -0.26, 0.30, 0.05, 0.05, bocaEscura, 'head');
  },
};

// #99 Kingler — caranguejo grande de laranja vivo e creme, coroa de cinco
// pontas longas na testa e ASSIMETRIA famosa: pinça -X gigantesca (topo em 1.66,
// volume muitas vezes maior, mandíbula aberta com interior escuro) contra uma
// pinça +X pequena. Visto de frente, a pinça gigante fica à direita da tela.
const KINGLER: SpeciesArt = {
  build(h) {
    const laranja = '#e07b3a';
    const laranjaVivo = '#ee8c42';
    const laranjaClaro = '#f49c56';
    const coroa = '#f18b36';
    const interior = '#3d1d14';
    const creme = '#f1e5d2';
    const cinzaPerna = '#878582';
    const branco = '#f5f5f2';
    const preto = '#1e1c20';

    // Pernas cinza laterais (minY = 0).
    h.pair(0.38, 0.12, -0.24, 0.27, 0.24, 0.14, cinzaPerna, 'body'); // perna única: y 0..0,24 (minY=0, maxX=0,515 exato)
    h.pair(0.38, 0.12, 0.08, 0.27, 0.24, 0.14, cinzaPerna, 'body');  // x 0,245..0,515 (penetra carapaça em 0,245 < 0,33)

    // Carapaça laranja oval e larga sobre mandíbula creme.
    h.box(0, 0.28, 0.0, 0.66, 0.30, 0.62, creme, 'body');
    h.box(0, 0.60, 0.02, 0.78, 0.36, 0.74, laranja, 'body');
    h.box(0, 0.88, 0.04, 0.64, 0.24, 0.62, laranjaVivo, 'body');
    h.box(0, 0.32, -0.34, 0.52, 0.20, 0.20, creme, 'body');

    // PINÇA GIGANTE em -X (lado direito da tela): bloco grande de garra
    // curvada para frente com abertura escura — define maxY = 1,66 NO TOPO
    // DA PINÇA GIGANTE (não um chifre isolado no meio da cabeça!).
    h.box(-0.30, 0.56, -0.18, 0.24, 0.24, 0.26, laranja, 'body');
    h.box(-0.38, 1.04, -0.24, 0.27, 0.64, 0.36, laranjaVivo, 'body'); // corpo da pinça (-0,515..-0,245)
    h.box(-0.36, 1.44, -0.24, 0.30, 0.24, 0.34, laranjaClaro, 'body');// lâmina superior curva (topo 1,56)
    h.box(-0.32, 1.60, -0.24, 0.26, 0.12, 0.28, laranjaClaro, 'body');// topo da lâmina curvando p/ dentro = 1,66 EXATO
    h.box(-0.34, 1.02, -0.43, 0.18, 0.36, 0.05, interior, 'body');   // boca escura da pinça

    // PINÇA PEQUENA em +X (muito menor).
    h.box(0.40, 0.56, -0.22, 0.18, 0.18, 0.22, laranja, 'body');
    h.box(0.40, 0.74, -0.30, 0.18, 0.20, 0.22, laranjaVivo, 'body');

    // Olhos brancos grandes no CENTRO da carapaça (x ±0,09, bem longe das
    // pinças!), pupilas pretas e COROA DE ESPINHOS curta acima (até 1,40,
    // sempre abaixo do topo da pinça gigante em 1,66 — assim não parece chifre!).
    h.box(0, 0.98, -0.32, 0.34, 0.20, 0.18, laranja, 'head');
    h.pair(0.09, 1.10, -0.36, 0.14, 0.18, 0.16, branco, 'head');
    h.pair(0.09, 1.10, -0.45, 0.075, 0.09, 0.05, preto, 'head');
    h.box(0, 0.32, -0.44, 0.28, 0.05, 0.05, interior, 'head');
    h.box(0, 1.28, -0.20, 0.12, 0.28, 0.14, coroa, 'head');          // 3 pontas curtas: topo 1,43
    h.pair(0.09, 1.28, -0.20, 0.07, 0.22, 0.12, coroa, 'head');
    h.pair(0.15, 1.24, -0.20, 0.07, 0.18, 0.12, coroa, 'head');
  },
};

// #109 Koffing — balão esférico de gás púrpura-lavanda com manchas roxo-escuras,
// chaminé curta e grossa no topo com lábio cinza-claro e boca escura, bocais
// laterais, boca aberta escura com duas presas brancas para baixo, olhos brancos
// de pupilas escuras sob pálpebras carrancudas e caveira creme com dois olhinhos
// escuros e ossos cruzados em X na barriga (abaixo da boca). Sem braços nem pernas.
// Porte 1,02×1,25 escrito direto no espaço final (sx = sy = 1).
const KOFFING: SpeciesArt = {
  build(h) {
    const roxo = '#8f68ab';
    const roxoSombra = '#795496';
    const mancha = '#5f3f80';
    const metal = '#7a7089';
    const metalLuz = '#b0a6bd';
    const canal = '#251e30';
    const creme = '#efe6d2';
    const escuro = '#2a2133';
    const branco = '#f6f3fa';
    const bocaEsc = '#2b1525';

    // Esfera em degraus com seção octogonal no equador (corpo sem braços nem pernas).
    h.box(0, 0.08, 0, 0.58, 0.16, 0.56, roxoSombra, 'body', { name: 'baseEsfera' });
    h.box(0, 0.21, 0, 0.78, 0.18, 0.76, roxo, 'body', { name: 'barrigaBaixa' });
    h.box(0, 0.42, 0, 0.88, 0.28, 0.64, roxo, 'body', { name: 'equadorLargo' });
    h.box(0, 0.42, 0, 0.64, 0.28, 0.88, roxo, 'body', { name: 'equadorProfundo' });
    h.box(0, 0.64, 0, 0.76, 0.22, 0.74, roxo, 'body', { name: 'ombro' });

    // Bocal principal curto e grosso encaixado na coroa (lábio atinge y = 1,25) e bocais laterais (x = ±0,51).
    h.box(0, 1.03, 0, 0.24, 0.34, 0.24, metal, 'body', { name: 'canoTopo' });
    h.box(0, 1.21, 0, 0.30, 0.08, 0.30, metalLuz, 'body', { name: 'labioTopo' });
    h.pair(0.44, 0.50, 0, 0.14, 0.14, 0.16, metal, 'body', { name: 'bocaisLaterais' });

    // Manchas roxo-escuras nas bochechas altas (limpas do contorno dos olhos e da boca).
    h.pair(0.33, 0.59, -0.35, 0.09, 0.09, 0.10, mancha, 'body', { name: 'manchasFrente' });

    // Caveira creme miniatura na barriga: crânio com olhinhos escuros, queixo fino
    // e X de ossos cruzados em grade 3×3 abaixo (todas as peças embutidas 0,025+
    // na barriga roxa atrás, com vãos roxos limpos entre os braços do X).
    h.box(0, 0.41, -0.45, 0.15, 0.10, 0.14, creme, 'body', { name: 'cranioCaveira' });
    h.pair(0.038, 0.415, -0.52, 0.032, 0.034, 0.05, escuro, 'body', { name: 'olhosCaveira' });
    h.box(0, 0.345, -0.45, 0.09, 0.03, 0.14, creme, 'body', { name: 'queixoCaveira' });
    h.pair(0.068, 0.252, -0.42, 0.05, 0.044, 0.13, creme, 'body', { name: 'ossosTopo' });
    h.box(0, 0.214, -0.42, 0.05, 0.044, 0.13, creme, 'body', { name: 'ossoMeio' });
    h.pair(0.068, 0.176, -0.42, 0.05, 0.044, 0.13, creme, 'body', { name: 'ossosBase' });

    // Coroa frontal em 'head': maxZ = +0,10 coloca o pivô Z de rotação em z ≈ +0,025
    // (miolo da esfera) e X centrado em 0, para o rosto girar junto sem sair da bola.
    h.box(0, 0.81, -0.09, 0.56, 0.22, 0.38, roxo, 'head', { name: 'coroaFrontal' });

    // Rosto em 'head': olhos brancos, pupilas, pálpebras carrancudas e boca escura
    // sorridente com duas presas brancas descendo abaixo do lábio inferior.
    h.pair(0.14, 0.69, -0.38, 0.13, 0.11, 0.10, branco, 'head', { name: 'olhos' });
    h.pair(0.12, 0.68, -0.43, 0.05, 0.055, 0.05, escuro, 'head', { name: 'pupilas' });
    h.pair(0.14, 0.742, -0.41, 0.14, 0.035, 0.10, mancha, 'head', { name: 'palpebras' });
    h.box(0, 0.535, -0.44, 0.36, 0.10, 0.12, bocaEsc, 'head', { name: 'bocaAberta' });
    h.pair(0.11, 0.515, -0.505, 0.05, 0.11, 0.06, branco, 'head', { name: 'presas' });
  },
};

// #110 Weezing — dois corpos esféricos de gás roxo fundidos lado a lado (silhueta
// dupla de dois lóbulos com decote V entre as coroas, centros em x = ±0,25), dois
// pares de olhos brancos bem agrupados, duas bocas escuras com presas e um emblema
// creme de caveira (crânio com dois olhinhos escuros e osso transversal separado
// por vão roxo) na barriga de cada bola. Bocais de metal: chaminé principal com
// lábio largo até y = 1,71, bocal na segunda bola, bocais laterais tocando x = ±0,675
// e bocais de escape pendurados abaixo de cada bola tocando y = 0. Sem braços nem pernas.
// As duas bolas e as duas caras ficam em 'body' para nunca se separarem; 'head' tem
// um núcleo oculto de 0,08 enterrado no equador com margem roxa sob qualquer rotação.
// Porte 1,35×1,71 escrito direto no espaço final (sx = sy = 1).
const WEEZING: SpeciesArt = {
  build(h) {
    const roxo = '#8d66a8';
    const metal = '#7a7088';
    const metalLuz = '#b8aec4';
    const canal = '#251e30';
    const creme = '#efe6d2';
    const escuro = '#2a2133';
    const branco = '#f6f3fa';
    const bocaEsc = '#2b1525';

    // Duas bolas arredondadas iguais de x em ±0,34, coroas até y=1,50.
    h.box(-0.34, 0.12, -0.02, 0.54, 0.24, 0.58, roxo, 'body');     // minY = 0 exato
    h.box(-0.34, 0.45, -0.02, 0.68, 0.44, 0.72, roxo, 'body');
    h.box(-0.34, 0.86, -0.02, 0.66, 0.40, 0.66, roxo, 'body');
    h.box(-0.34, 1.24, -0.02, 0.56, 0.38, 0.56, roxo, 'body');
    h.box(-0.34, 1.46, -0.02, 0.42, 0.08, 0.44, roxo, 'body');     // coroa esquerda até 1,50
    h.box(0.34, 0.12, -0.02, 0.54, 0.24, 0.58, roxo, 'body');
    h.box(0.34, 0.45, -0.02, 0.68, 0.44, 0.72, roxo, 'body');
    h.box(0.34, 0.86, -0.02, 0.66, 0.40, 0.66, roxo, 'body');
    h.box(0.34, 1.24, -0.02, 0.56, 0.38, 0.56, roxo, 'body');
    h.box(0.34, 1.46, -0.02, 0.42, 0.08, 0.44, roxo, 'body');      // coroa direita até 1,50

    // DOIS bocais curtos idênticos no topo de cada bola (não chaminé única de chifre).
    h.pair(0.34, 1.60, -0.02, 0.26, 0.22, 0.26, metal, 'body');     // haste curta: y 1,49..1,71
    h.pair(0.34, 1.69, -0.02, 0.32, 0.04, 0.32, metalLuz, 'body');  // aro: topo 1,71 EXATO

    // Bocais laterais tocando ±0,675 exato (0,62 + 0,055 = 0,675).
    h.pair(0.62, 0.56, -0.02, 0.11, 0.16, 0.16, metal, 'body');

    // Duas caras nítidas: olhos brancos com pupilas pretas e bocas com presas.
    h.pair(0.45, 0.94, -0.36, 0.10, 0.12, 0.14, branco, 'body');
    h.pair(0.23, 0.94, -0.36, 0.10, 0.12, 0.14, branco, 'body');
    h.pair(0.34, 0.74, -0.36, 0.24, 0.12, 0.14, bocaEsc, 'body');   // 2 bocas escuras
    h.pair(0.34, 0.69, -0.43, 0.12, 0.05, 0.04, branco, 'body');

    // Caveiras na barriga: 2 crânios creme + 1 tira de ossos por bola (3 pares).
    h.pair(0.34, 0.34, -0.36, 0.16, 0.13, 0.16, creme, 'body');
    h.pair(0.34, 0.20, -0.37, 0.22, 0.05, 0.16, creme, 'body');

    // Núcleo 'head' oculto dentro do sulco roxo entre as duas bolas.
    h.box(0, 0.80, -0.02, 0.10, 0.10, 0.10, roxo, 'head');
  },
};

// #102 Exeggcute — aglomerado de seis ovos rosa-salmão/pêssego pálido em cacho
// compacto com sulcos e tons alternados, sem fundo roxo, pernas ou braços.
// Ovo da frente com cara brava em 'head' (casca e rosto giram juntos), ovo
// superior esquerdo rachado com gema amarela aparecendo, e rachaduras claras.
// Porte 0,99 × 1,21 escrito direto no espaço final (sx = sy = 1).
// #102 Exeggcute — cacho compacto de seis ovos rosa-salmão/pêssego pálido com
// sulcos de contato sombreados e tons alternados, sem fundo roxo, pernas ou
// braços. Dois ovos frontais em 'head' giram juntos no miolo do aglomerado:
// o esquerdo com cara brava (olhos pretos e boca fina) e o direito com
// rachadura clara em zigue-zague. Os quatro ovos de 'body' cercam o par frontal
// sem deixar buraco central: ovo do topo com olhinhos serenos, ovo superior
// esquerdo aberto com gema amarela, e dois ovos laterais.
// Porte 0,99 × 1,21 escrito direto no espaço final (sx = sy = 1).
// #102 Exeggcute — cacho compacto de seis ovos rosa-salmão/pêssego pálido
// dispostos em hexágono sem buraco central, sem fundo roxo, pernas ou braços.
// Um ovo da frente (casca oval em 3 faixas + cara brava) fica inteiro em
// 'head' com o pivô no miolo do cacho para girar junto sem se soltar; os
// outros cinco ovos ficam em 'body': ovo do topo com olhinhos serenos, ovo
// superior esquerdo rachado com gema amarela, ovo esquerdo com rachadura
// clara em zigue-zague, ovo direito com rachadura e o ovo traseiro de base.
// Porte 0,99 × 1,21 escrito direto no espaço final (sx = sy = 1).
// #102 Exeggcute — cacho compacto de seis ovos ovais rosa-salmão/pêssego pálido
// dispostos em hexágono sem buraco central, sem fundo roxo, pernas ou braços.
// O ovo central frontal (casca em 3 faixas + cara brava) fica inteiro em 'head'
// com o pivô dentro de si para girar com a face; os outros cinco ovos em 'body'
// cercam o cacho: dois ovos de base no chão (minY = 0), ovo lateral esquerdo
// rachado com gema amarela, ovo lateral direito com rachadura clara e ovo do
// topo (maxY = 1,21) com olhinhos serenos fechados.
// Porte 0,99 × 1,21 escrito direto no espaço final (sx = sy = 1).
const EXEGGCUTE: SpeciesArt = {
  build(h) {
    const casca = '#f4d6d0';
    const luz = '#fceae5';
    const sulco = '#b8837d';
    const racha = '#4a3636';
    const gema = '#f8cc29';
    const olho = '#24191b';

    // Três ovos ovais na FRENTE separados por sulcos visíveis (o fundo recuado
    // fica atrás deles, nunca tampando o rosto). Cada ovo tem seu PRÓPRIO par de olhos!
    // Bordas externas exatas: esquerdo minX = -0,495 e direito maxX = +0,495.

    // Ovo ESQUERDO (centro x = -0,335, w = 0,32 → minX = -0,495 EXATO; frente -0,25):
    h.box(-0.335, 0.14, -0.10, 0.24, 0.28, 0.30, casca, 'body');   // base y 0..0,28 (minY = 0)
    h.box(-0.335, 0.40, -0.10, 0.32, 0.32, 0.34, casca, 'body');   // meio (frente -0,27)
    h.box(-0.335, 0.62, -0.10, 0.22, 0.12, 0.28, luz, 'body');     // topo até 0,68

    // Ovo DIREITO (centro x = +0,335, w = 0,32 → maxX = +0,495 EXATO):
    h.box(0.335, 0.14, -0.10, 0.24, 0.28, 0.30, casca, 'body');
    h.box(0.335, 0.40, -0.10, 0.32, 0.32, 0.34, casca, 'body');
    h.box(0.335, 0.62, -0.10, 0.22, 0.12, 0.28, luz, 'body');

    // Ovo CENTRAL DA FRENTE (projetado mais para -Z, y também até 0 — NUNCA
    // mais alto/baixo que os irmãos para não parecer nariz!):
    h.box(0, 0.14, -0.28, 0.24, 0.28, 0.30, casca, 'head');        // y 0..0,28 (minY = 0 EXATO)
    h.box(0, 0.40, -0.28, 0.32, 0.32, 0.34, casca, 'head');        // frente -0,45
    h.box(0, 0.62, -0.28, 0.22, 0.12, 0.28, luz, 'head');          // coroa y 0,56..0,68

    // Olhos simples e redondos (1 caixa por olho) no meio de CADA ovo (y = 0,42):
    h.pair(0.075, 0.42, -0.46, 0.05, 0.065, 0.04, olho, 'head');
    h.box(-0.395, 0.42, -0.28, 0.05, 0.065, 0.04, olho, 'body');
    h.box(-0.275, 0.42, -0.28, 0.05, 0.065, 0.04, olho, 'body');
    h.box(0.275, 0.42, -0.28, 0.05, 0.065, 0.04, olho, 'body');
    h.box(0.395, 0.42, -0.28, 0.05, 0.065, 0.04, olho, 'body');
    // Boquinhas curtas discretas abaixo dos olhos (y = 0,30):
    h.box(0, 0.30, -0.46, 0.09, 0.025, 0.04, olho, 'head');

    // Três ovos TRASEIROS ACIMA (formando o hexágono do ícone oficial):
    // Ovo rachado em cima à esquerda com casco escuro e gema amarela nítida:
    h.box(-0.20, 0.86, 0.08, 0.30, 0.32, 0.30, casca, 'body');
    h.box(-0.20, 1.00, -0.06, 0.20, 0.12, 0.08, racha, 'body');
    h.box(-0.20, 1.00, -0.10, 0.13, 0.08, 0.06, gema, 'body');
    // Ovo central do topo (maxY = 1,21 EXATO) com olhinhos serenos:
    h.box(0.02, 0.98, 0.06, 0.32, 0.34, 0.30, casca, 'body');
    h.box(0.02, 1.16, 0.06, 0.22, 0.10, 0.24, luz, 'body');
    h.box(0.02, 0.98, -0.09, 0.14, 0.03, 0.06, olho, 'body');
    // Ovo direito atrás:
    h.box(0.24, 0.86, 0.10, 0.28, 0.32, 0.30, casca, 'body');
  },
};

// #108 Lickitung — lagartixa rosa gordinha com barriga creme listrada, língua
// rosa-salmão longa e grossa caindo da boca até quase o chão ('body' com raiz
// penetrando na boca 'head'), braços minúsculos laterais, pernas curtas (2
// clusters D) e cauda grossa curta atrás. Porte 1,12 × 1,39 (sx = sy = 1).
// #108 Lickitung — lagartixa rosa gordinha com barriga creme listrada, língua
// rosa-salmão longa, grossa e arredondada caindo da boca até quase o chão
// ('body' com raiz penetrando na boca 'head'), braços minúsculos laterais,
// pernas curtas (2 clusters D) e cauda grossa curva para trás e para baixo.
// Porte 1,12 × 1,39 escrito direto no espaço final (sx = sy = 1).
const LICKITUNG: SpeciesArt = {
  build(h) {
    const rosa = '#e89ab4';
    const rosaClaro = '#f2abc3';
    const rosaSombra = '#de8aa8';
    const creme = '#f7e6c8';
    const linhaBarriga = '#b98d7e';
    const lingua = '#ea6f8e';
    const linguaLuz = '#f48aa5';
    const linguaSombra = '#d65d7d';
    const bocaEscura = '#4a2330';
    const olho = '#241820';

    // Pernas curtas gordinhas e unhas creme (exatamente 2 clusters D: LDM/RDM).
    h.pair(0.28, 0.19, 0.01, 0.28, 0.38, 0.38, rosaSombra, 'limb', { name: 'pernas' });
    h.pair(0.28, 0.04, -0.18, 0.16, 0.08, 0.10, creme, 'limb', { name: 'unhasPes' });

    // Tronco periforme rosa e barriga creme macia com linhas curvas marrons.
    h.box(0, 0.28, 0.03, 0.58, 0.36, 0.48, rosaSombra, 'body', { name: 'quadris' });
    h.box(0, 0.56, 0.02, 0.76, 0.44, 0.54, rosa, 'body', { name: 'barrigaRosa' });
    h.box(0, 0.86, 0.01, 0.70, 0.32, 0.50, rosa, 'body', { name: 'peito' });
    h.box(0, 0.53, -0.23, 0.58, 0.50, 0.16, creme, 'body', { name: 'barrigaCreme' });
    h.box(0.15, 0.65, -0.30, 0.22, 0.04, 0.08, linhaBarriga, 'body', { name: 'linhaBarrigaAlta' });
    h.box(0.15, 0.47, -0.30, 0.22, 0.04, 0.08, linhaBarriga, 'body', { name: 'linhaBarrigaBaixa' });

    // Braços minúsculos gordinhos em 'body' (não viram clusters de perna).
    h.pair(0.40, 0.82, -0.02, 0.20, 0.16, 0.22, rosa, 'body', { name: 'bracos' });
    h.pair(0.50, 0.79, -0.09, 0.12, 0.12, 0.18, rosaClaro, 'body', { name: 'maozinhas' });

    // Cauda grossa curva para trás e para baixo (raiz funda no dorso).
    h.chain(0.10, 0.84, 0.24, 0.08, -0.28, 0.15, 2,
      [[0.34, 0.34, 0.28], [0.26, 0.30, 0.26]], ['#d487a0', '#b86988'], 'tail', { name: 'caudaLickitung' });

    // A RAINHA: língua longa, carnuda e larga (w = 0,25) descendo da boca até
    // y = 0,08, com ponta arredondada e sulco curto sutil no terço inferior.
    h.box(-0.02, 0.99, -0.26, 0.24, 0.20, 0.24, lingua, 'body', { name: 'linguaRaiz' });
    h.box(-0.06, 0.65, -0.32, 0.24, 0.56, 0.15, lingua, 'body', { name: 'linguaMeio' });
    h.box(-0.09, 0.28, -0.33, 0.26, 0.26, 0.15, lingua, 'body', { name: 'linguaBaixa' });
    h.box(-0.10, 0.14, -0.335, 0.22, 0.12, 0.14, linguaLuz, 'body', { name: 'linguaPonta' });
    h.box(-0.07, 0.45, -0.39, 0.026, 0.36, 0.08, linguaSombra, 'body', { name: 'sulcoLingua' });

    // Cabeça oval lisa sem orelhas grandes, compacta em Y para pivô centrado.
    h.box(0, 1.04, -0.03, 0.54, 0.26, 0.44, rosa, 'head', { name: 'cabecaBase' });
    h.box(0, 1.23, 0, 0.46, 0.24, 0.38, rosa, 'head', { name: 'cabecaCupula' });
    h.box(0, 1.33, 0.01, 0.32, 0.12, 0.28, rosaClaro, 'head', { name: 'cabecaTopo' });

    // Boca aberta escura larga (arco em volta da língua), olhos redondos com tampa colada.
    h.box(0, 1.02, -0.19, 0.38, 0.14, 0.28, bocaEscura, 'head', { name: 'bocaAberta' });
    h.pair(0.165, 1.115, -0.23, 0.075, 0.08, 0.12, olho, 'head', { name: 'olhosLickitung' });
    h.pair(0.165, 1.15, -0.23, 0.085, 0.04, 0.12, rosaSombra, 'head', { name: 'tampasOlhos' });
  },
};

// #111 Rhyhorn — quadrúpede baixo e robusto de pedra cinza-quente com carapaça
// rochosa escura segmentada nas costas (borda escura), 4 pernas curtas com
// cascos em 4 clusters D (LDF/RDF/LDB/RDB), cabeça baixa avançando em -Z com
// chifre curto curvado para cima, olhos bravos e fileira de picos no dorso.
// Porte 1,03 × 1,27 escrito direto no espaço final (sx = sy = 1).
// #111 Rhyhorn — quadrúpede baixo e robusto de pedra cinza-quente com carapaça
// rochosa escura facetada (borda escura) e grande crista dorsal pontuda no lombo
// (marca do topo em y = 1,27), 4 pernas curtas com cascos e unhas claras em
// 4 clusters D (LDF/RDF/LDB/RDB), cabeça baixa em cunha avançando em -Z com
// chifre curto curvo para cima, olhos bravos e crista de pescoço.
// Porte 1,03 × 1,27 escrito direto no espaço final (sx = sy = 1).
const RHYHORN: SpeciesArt = {
  build(h) {
    const pedra = '#a3a29e';
    const pedraSombra = '#8a8986';
    const pedraClara = '#bab9b3';
    const carapaca = '#777572';
    const casco = '#545250';
    const chifre = '#f4eee0';
    const olho = '#c64e4e';

    // Quatro pernas fortes no chão (4 clusters D — cascos com minY = 0).
    h.pair(0.36, 0.22, -0.30, 0.26, 0.40, 0.26, pedra, 'limb');
    h.pair(0.36, 0.22, 0.32, 0.26, 0.40, 0.26, pedraSombra, 'limb');
    h.pair(0.36, 0.06, -0.30, 0.28, 0.12, 0.30, casco, 'limb');     // minY = 0 exato
    h.pair(0.36, 0.06, 0.32, 0.28, 0.12, 0.30, casco, 'limb');

    // Corpo baixo e maciço de pedra, sem tampa quadrada artificial.
    h.box(0, 0.50, 0.06, 0.98, 0.26, 0.96, pedraSombra, 'body');
    h.box(0, 0.72, 0.08, 1.03, 0.34, 1.02, pedra, 'body');
    // Placas da carapaça rochosa escura no dorso (na lateral e topo, não na testa!).
    h.box(0, 0.98, 0.14, 0.82, 0.22, 0.86, carapaca, 'body');
    h.box(-0.08, 1.14, 0.16, 0.54, 0.16, 0.62, pedra, 'body');      // topo da carapaça (y máx 1,22)
    h.box(0, 1.23, 0.18, 0.30, 0.08, 0.40, pedraClara, 'body');     // crista lombo y 1,19..1,27 EXATO

    // Cabeça grande de rocha avançando em -Z (frente da cabeça em z = -0,66).
    h.box(0, 0.66, -0.42, 0.62, 0.36, 0.48, pedra, 'head');
    h.box(0, 0.84, -0.44, 0.56, 0.14, 0.40, pedraClara, 'head');    // testa lisa (sem T!)
    h.box(0, 0.54, -0.66, 0.44, 0.22, 0.18, pedraSombra, 'head');   // focinho projetado

    // CHIFRE FRONTAL LONGO E NÍTIDO curvando para cima a partir do focinho:
    // vai de z=-0,72 até -1,08 (muito para a frente!) e sobe até y = 1,06.
    h.box(0, 0.54, -0.80, 0.22, 0.22, 0.24, chifre, 'head');        // base grossa
    h.box(0, 0.66, -0.94, 0.16, 0.22, 0.22, chifre, 'head');        // meio subindo/avançando
    h.box(0, 0.86, -1.04, 0.10, 0.26, 0.14, chifre, 'head');        // ponta fina erguida
    h.box(0, 1.05, -1.08, 0.06, 0.12, 0.08, '#fbf8f0', 'head');     // ponta final

    // Olhos bravos vermelhos escuros sob aba da testa (pequenos, nas laterais).
    h.pair(0.23, 0.80, -0.64, 0.09, 0.07, 0.06, olho, 'head');
  },
};

// #112 Rhydon — bípede pesado e musculoso de armadura cinza, barriga clara
// segmentada em placas, ombros armados e placa dorsal, cauda grossa longa
// rígida para trás ('tail'), orelhas laterais espetadas, boca aberta e CHIFRE
// muito longo e cônico avançando para frente e para cima. Pernas em 2 clusters
// D e braços musculosos em 'body'. Porte 1,34 × 1,70 (sx = sy = 1).
// #112 Rhydon — bípede pesado e musculoso de armadura cinza, barriga clara
// segmentada em placas, braços com mãos de garras creme, cauda grossa longa
// pontuda para trás ('tail'), orelhas espetadas para cima e para fora, boca
// aberta e CHIFRE muito longo e cônico avançando para frente e para cima.
// Pernas em 2 clusters D e braços em 'body'. Porte 1,34 × 1,70 (sx = sy = 1).
const RHYDON: SpeciesArt = {
  build(h) {
    const cinza = '#a8a49e';
    const cinzaClaro = '#bdb8b0';
    const cinzaSombra = '#8f8b85';
    const ventre = '#ddd0b4';
    const ventreLinha = '#8f8472';
    const chifre = '#efe8d8';
    const chifreSombra = '#d6cbb6';
    const chifreLuz = '#f8f3e8';
    const boca = '#7a2e3a';
    const olho = '#221f22';

    // Duas pernas grossas e garras creme no chão — exatamente 2 clusters D.
    h.pair(0.30, 0.29, -0.02, 0.32, 0.58, 0.46, cinzaSombra, 'limb', { name: 'pernasRhydon' });
    h.pair(0.31, 0.05, -0.25, 0.24, 0.10, 0.10, chifre, 'limb', { name: 'garrasPesRhydon' });

    // Cauda grossa longa e pontuda saindo para trás (pivô na raiz dentro do quadril).
    h.chain(0, 0.62, 0.30, 0.05, -0.07, 0.26, 3,
      [[0.34, 0.32, 0.38], [0.24, 0.24, 0.34], [0.14, 0.14, 0.28]],
      [cinza, cinzaSombra, cinzaClaro], 'tail', { name: 'caudaRhydon' });

    // Tronco em armadura cinza (quadril, barriga, peito/ombros).
    h.box(0, 0.64, 0.04, 0.70, 0.36, 0.50, cinzaSombra, 'body', { name: 'quadrilRhydon' });
    h.box(0, 0.98, 0.02, 0.78, 0.44, 0.54, cinza, 'body', { name: 'troncoRhydon' });
    h.box(0, 1.24, 0.03, 0.86, 0.24, 0.50, cinza, 'body', { name: 'peitoRhydon' });

    // Barriga segmentada em placas claras com linhas escuras.
    h.box(0, 0.86, -0.24, 0.46, 0.58, 0.16, ventre, 'body', { name: 'placasAbdominais' });
    h.box(0, 0.78, -0.31, 0.44, 0.03, 0.08, ventreLinha, 'body', { name: 'linhaAbd1' });
    h.box(0, 0.93, -0.31, 0.44, 0.03, 0.08, ventreLinha, 'body', { name: 'linhaAbd2' });

    // Braços musculosos descendo dos ombros com mãos de garras creme (±0,67).
    h.pair(0.54, 1.16, -0.06, 0.26, 0.30, 0.30, cinzaSombra, 'body', { name: 'bracosRhydon' });
    h.pair(0.59, 1.04, -0.20, 0.14, 0.12, 0.12, chifre, 'body', { name: 'maosGarrasRhydon' });

    // Cabeça triangular com focinho projetado, mandíbula e boca escura aberta.
    h.box(0, 1.55, -0.06, 0.48, 0.30, 0.42, cinza, 'head', { name: 'cranioRhydon' });
    h.box(0, 1.37, -0.30, 0.36, 0.20, 0.30, cinzaClaro, 'head', { name: 'focinhoRhydon' });
    h.box(0, 1.13, -0.27, 0.32, 0.12, 0.28, cinzaSombra, 'head', { name: 'mandibulaRhydon' });
    h.box(0, 1.23, -0.26, 0.28, 0.12, 0.24, boca, 'head', { name: 'bocaRhydon' });
    h.pair(0.18, 1.52, -0.26, 0.085, 0.065, 0.10, olho, 'head', { name: 'olhosRhydon' });

    // Orelhas espigadas em dois degraus subindo para fora (topo máximo y = 1,70).
    h.pair(0.27, 1.58, -0.04, 0.16, 0.16, 0.16, cinza, 'head', { name: 'orelhasRhydon' });
    h.pair(0.34, 1.65, -0.04, 0.08, 0.10, 0.12, cinzaClaro, 'head', { name: 'pontasOrelhas' });

    // CHIFRE longo e esbelto cônico em três degraus (z até -1,08).
    h.box(0, 1.43, -0.42, 0.20, 0.20, 0.28, chifreSombra, 'head', { name: 'chifreRhy1' });
    h.box(0, 1.49, -0.68, 0.14, 0.15, 0.28, chifre, 'head', { name: 'chifreRhy2' });
    h.box(0, 1.55, -0.91, 0.07, 0.09, 0.28, chifreLuz, 'head', { name: 'chifreRhy3' });
  },
};

// #114 Tangela — arbusto esférico de vinhas azuis grossas emaranhadas com laços
// e gavinhas desiguais sobre interior escuro, cara preta funda com dois olhos
// brancos grandes e pupilas pretas minúsculas (cara e vinha da testa em 'head'),
// e dois pés raízes terracota avermelhados na base. Sem braços.
// Porte 1,23 × 1,54 escrito direto no espaço final (sx = sy = 1).
// #114 Tangela — arbusto de vinhas azuis grossas emaranhadas cobrindo toda a
// esfera (frente, laterais, trama azul nas costas e coroa de gavinhas), com
// ganchos curvos desencontrados em profundidades variadas sobre fundo escuro
// que só aparece nos vãos; dois olhos brancos grandes quase encostados com
// pupilas pretas e franja de vinha azul na testa em 'head' (giram no nicho da
// cara); dois pés raízes terracota arredondados no chão. Sem braços.
// Porte 1,23 × 1,54 escrito direto no espaço final (sx = sy = 1).
// #114 Tangela — arbusto esférico de vinhas azuis grossas emaranhadas cobrindo
// frente, laterais, topo e costas (azul-médio e azul-sombra entre as tramas),
// com um único nicho escuro atrás dos dois olhos brancos grandes quase juntos
// (olhos, pupilas e franja azul da testa em 'head', girando dentro do arbusto)
// e dois pés raízes terracota arredondados no chão. Sem braços.
// Porte 1,23 × 1,54 escrito direto no espaço final (sx = sy = 1).
const TANGELA: SpeciesArt = {
  build(h) {
    const vinha = '#4f86c6';
    const vinhaLuz = '#7cb4e6';
    const vinhaMedia = '#5f98d2';
    const vinhaEsc = '#356aa8';
    const branco = '#f7f8f4';
    const preto = '#121419';
    const pe = '#c9654b';

    // Dois pés raízes terracota pequenos na base (minY=0 em todos, 'body' p/ não abrirem pernas).
    h.pair(0.26, 0.08, -0.08, 0.28, 0.16, 0.34, pe, 'body');        // minY = 0 EXATO
    h.pair(0.28, 0.20, -0.02, 0.22, 0.14, 0.28, vinhaEsc, 'body');  // raiz azul saindo do pé

    // Esfera volumosa de vinhas azuis: massa principal azul média em degraus
    // arredondados (sem fundo preto e sem retângulo branco na cara!).
    h.box(0, 0.46, 0.02, 0.94, 0.44, 0.76, vinha, 'body');
    h.box(0, 0.86, 0.04, 1.10, 0.48, 0.84, vinha, 'body');
    h.box(0, 1.24, 0.04, 0.98, 0.34, 0.76, vinhaMedia, 'body');
    h.box(0, 1.44, 0.04, 0.66, 0.20, 0.56, vinhaLuz, 'body');       // topo coroa até 1,54 EXATO

    // Extremos laterais ±0,615 EXATO feitos de laços grossos de vinha (0,50+0,23/2? use 0.50 w=0.23 → 0.615).
    h.pair(0.50, 0.90, 0.02, 0.23, 0.46, 0.64, vinhaMedia, 'body'); // 0.50 + 0.115 = 0,615 EXATO

    // Trama frontal cheia de laços e ganchos azuis em TOM CLARO e ESCURO por
    // toda a cara (cobre o núcleo azul para ler como arbusto de cordas!).
    h.box(0, 1.24, -0.34, 0.78, 0.14, 0.18, vinhaLuz, 'body');      // franja superior
    h.box(-0.24, 1.10, -0.36, 0.34, 0.12, 0.18, vinhaEsc, 'body');  // faixa curva diagonal 1
    h.box(0.26, 1.06, -0.36, 0.30, 0.12, 0.18, vinhaLuz, 'body');
    h.box(0, 0.58, -0.34, 0.72, 0.14, 0.18, vinhaLuz, 'body');      // laço inferior
    h.box(-0.20, 0.46, -0.30, 0.36, 0.12, 0.18, vinhaEsc, 'body');
    h.box(0.22, 0.42, -0.30, 0.34, 0.12, 0.18, vinhaMedia, 'body');
    // Ganchos laterais enrolando para dentro (em "S"/espiral simples de 2 caixas).
    h.box(-0.42, 0.78, -0.36, 0.12, 0.32, 0.16, vinhaLuz, 'body');
    h.box(-0.32, 0.92, -0.40, 0.24, 0.10, 0.14, vinhaLuz, 'body');
    h.box(0.42, 0.72, -0.36, 0.12, 0.30, 0.16, vinhaEsc, 'body');
    h.box(0.33, 0.58, -0.40, 0.22, 0.10, 0.14, vinhaEsc, 'body');
    // Dois tufos claros no alto (cachos de gavinha).
    h.box(-0.18, 1.42, -0.22, 0.24, 0.16, 0.24, vinhaLuz, 'body');
    h.box(0.20, 1.44, -0.20, 0.22, 0.14, 0.22, vinhaMedia, 'body');

    // Dois olhos brancos grandes ovais (cruz de 2 caixas cada) ENTRE as vinhas,
    // em 'head' apenas os olhos + pequeno suporte azul rente (sem placa preta!).
    h.pair(0.12, 0.82, -0.37, 0.22, 0.26, 0.18, vinhaEsc, 'head');  // nicho azul-escuro só sob cada olho
    h.pair(0.12, 0.82, -0.46, 0.20, 0.20, 0.12, branco, 'head');    // esclera branca grande
    h.pair(0.12, 0.82, -0.46, 0.14, 0.28, 0.12, branco, 'head');    // formato oval vertical
    h.pair(0.12, 0.82, -0.52, 0.06, 0.08, 0.05, preto, 'head');     // pupilas pretas pequenas
  },
};

// #106 Hitmonlee — lutador de pernas compridíssimas e finas em mola/zigue-zague
// com anéis claros de faixa na canela, pés bege-claros com ponta vermelho-salmão,
// coxas na junção e braços curtos em 'body', cabeça oval lisa sem crista com
// fenda escura e dois olhos brancos de pupilas pretas centradas.
// Porte 1,27 × 1,60 no espaço final (sx = sy = 1); pernas todas em D (LDM/RDM).
const HITMONLEE: SpeciesArt = {
  build(h) {
    const tan = '#b88d5a';
    const tanDark = '#a87b4c';
    const tanLuz = '#caa070';
    const faixa = '#e2d0aa';
    const peCreme = '#eadbb8';
    const tiraVerm = '#b85c4e';
    const fenda = '#3a2c20';
    const branco = '#f7f4ee';
    const preto = '#181410';

    // Pés bege-claros (minY = 0 EXATO) com tira/sola vermelho-salmão discreta na ponta.
    h.pair(0.25, 0.08, -0.05, 0.26, 0.16, 0.30, peCreme, 'limb');
    h.pair(0.25, 0.05, -0.17, 0.18, 0.09, 0.08, tiraVerm, 'limb');

    // Pernas compridas finas em curva suave com faixas claras: TODOS centros y < 0.608.
    h.pair(0.23, 0.25, -0.02, 0.14, 0.26, 0.16, tan, 'limb');
    h.pair(0.23, 0.24, -0.02, 0.18, 0.05, 0.20, faixa, 'limb');
    h.pair(0.19, 0.44, 0, 0.14, 0.28, 0.17, tan, 'limb');
    h.pair(0.19, 0.43, 0, 0.18, 0.05, 0.21, faixa, 'limb');

    // Coxas na junção do quadril e tronco pera curto em 'body' (sem pescoço).
    h.pair(0.14, 0.69, 0.01, 0.18, 0.34, 0.20, tanDark, 'body');
    h.box(0, 0.88, 0.01, 0.36, 0.24, 0.26, tanDark, 'body');
    h.box(0, 1.10, 0, 0.44, 0.28, 0.30, tan, 'body');
    h.box(0, 1.28, -0.01, 0.38, 0.20, 0.28, tanLuz, 'body');

    // Braços baixos dobrados em pose de chute (descem dos ombros e avançam para
    // -Z à frente do tronco — nunca em T aberto horizontal!):
    // Braço direito (X positivo) mais baixo esticando-se em chute de braço:
    h.box(0.22, 1.18, -0.04, 0.15, 0.20, 0.16, tan, 'body');
    h.box(0.40, 1.10, -0.18, 0.26, 0.13, 0.16, tanDark, 'body');   // antebraço avançando à frente (z -0.10..-0.26)
    h.box(0.56, 1.10, -0.28, 0.15, 0.15, 0.16, tanLuz, 'body');    // punho (x 0.485..0.635 EXATO)
    // Braço esquerdo (X negativo) guarda a guarda perto do peito à frente:
    h.box(-0.22, 1.18, -0.04, 0.15, 0.20, 0.16, tan, 'body');
    h.box(-0.38, 1.12, -0.20, 0.22, 0.13, 0.16, tanDark, 'body');
    h.box(-0.56, 1.20, -0.30, 0.15, 0.15, 0.16, tanLuz, 'body');   // punho guardado (x -0.485..-0.635 EXATO)

    // Cabeça oval maior e mais redonda (maxY = 1.60 EXATO) com fenda maior e olhos focados.
    h.box(0, 1.45, 0, 0.46, 0.26, 0.40, tan, 'head');
    h.box(0, 1.55, 0.01, 0.34, 0.10, 0.30, tanLuz, 'head');
    h.box(0, 1.44, -0.20, 0.30, 0.10, 0.08, fenda, 'head');
    h.pair(0.09, 1.44, -0.24, 0.11, 0.08, 0.08, branco, 'head');
    h.pair(0.09, 1.44, -0.27, 0.045, 0.06, 0.05, preto, 'head');
  },
};

// #107 Hitmonchan — boxeador de peito marrom-tan largo, túnica cinza-lavanda com
// cinto escuro, DUAS luvas de boxe globulares vermelho-salmão enormes à frente e
// fora do peito, cabeça com rosto escuro estreito, topete de 3 pontas e abas
// laterais, pernas curtas grossas e sapatos avermelhados. Porte 1,27 × 1,60.
const HITMONCHAN: SpeciesArt = {
  build(h) {
    const tan = '#b88d5a';
    const pernaTan = '#a88258';
    const pele = '#c4a47c';
    const topete = '#c7ad76';
    const topeteLuz = '#dec78e';
    const aba = '#b28e84';
    const tunica = '#d2cedd';
    const cinto = '#3c3642';
    const luva = '#d15b6b';
    const luvaLuz = '#eb8390';
    const sapato = '#a8585e';
    const branco = '#f7f5ef';
    const preto = '#171412';

    // Pernas curtas grossas (minY = 0 EXATO) e sapatos avermelhados: 2 clusters D.
    h.pair(0.20, 0.08, -0.05, 0.30, 0.16, 0.38, sapato, 'limb');
    h.pair(0.20, 0.28, 0, 0.24, 0.36, 0.26, pernaTan, 'limb');

    // Túnica-lavanda na cintura/quadril, cinto escuro e peito marrom-tan largo.
    h.box(0, 0.52, 0, 0.62, 0.26, 0.42, tunica, 'body');
    h.box(0, 0.67, 0, 0.56, 0.12, 0.40, cinto, 'body');
    h.box(0, 0.92, 0.01, 0.58, 0.48, 0.40, tan, 'body');

    // Braços, munhequeiras claras e luvas ENORMES globulares em 'body' (maxX = 0.635).
    h.pair(0.35, 1.00, -0.05, 0.22, 0.24, 0.26, tan, 'body');
    h.pair(0.40, 0.93, -0.20, 0.20, 0.22, 0.18, tunica, 'body');
    h.pair(0.44, 0.97, -0.36, 0.39, 0.32, 0.36, luva, 'body'); // 0.44+0.195 = 0.635 EXATO
    h.pair(0.44, 0.97, -0.37, 0.29, 0.40, 0.32, luva, 'body');
    h.pair(0.44, 1.03, -0.53, 0.22, 0.18, 0.08, luvaLuz, 'body');

    // Cabecinha: capacete/base do topete unida (maxY = 1.60 EXATO nas 3 pontas),
    // abas finas em ponta nas têmporas e olhar severo de olhos brancos grandes.
    h.box(0, 1.28, -0.01, 0.36, 0.32, 0.34, pele, 'head');
    h.box(0, 1.43, 0, 0.35, 0.09, 0.33, topete, 'head');
    h.box(0, 1.515, 0.01, 0.12, 0.17, 0.16, topeteLuz, 'head'); // 1.515+0.085 = 1.60
    h.pair(0.12, 1.50, 0.01, 0.10, 0.14, 0.14, topeteLuz, 'head');
    h.pair(0.225, 1.32, 0, 0.11, 0.11, 0.16, aba, 'head');
    h.box(0, 1.36, -0.17, 0.30, 0.06, 0.10, tan, 'head');
    h.pair(0.08, 1.30, -0.18, 0.12, 0.10, 0.10, branco, 'head');
    h.pair(0.07, 1.30, -0.23, 0.04, 0.08, 0.06, preto, 'head');
  },
};

// #116 Horsea — cavalo-marinho azul-cobalto em curva "C", focinho tubular longo
// com boca escura, olhos vermelhos grandes com brilho, crista creme e espinhas
// na cabeça, placas ventrais claras horizontais, barbatana dorsal azul-clara nas
// costas e cauda enrolada em espiral oca firme ('tail', minY = 0 EXATO).
// Aquático (palco de água). Porte 0,74 × 1,13 no espaço final (sx = sy = 1).
const HORSEA: SpeciesArt = {
  build(h) {
    const azul = '#4d86d8';
    const azulEsc = '#3b72c4';
    const azulLuz = '#7cb4ea';
    const barbatana = '#9fd2f2';
    const barbatanaLuz = '#bfe8ff';
    const ventre = '#cbe6fa';
    const creme = '#efe5b2';
    const olhoVerm = '#d84858';
    const pupila = '#261c26';
    const branco = '#ffffff';
    const boca = '#1c3252';

    // Curva do corpo em 'body' (barriga e pescoço arqueados para frente em -Z).
    h.box(0, 0.42, 0.04, 0.28, 0.24, 0.26, azulEsc, 'body');
    h.box(0, 0.58, 0.02, 0.34, 0.24, 0.32, azul, 'body');
    h.box(0, 0.77, -0.04, 0.30, 0.24, 0.30, azul, 'body');

    // Placas ventrais horizontais claras rentes à face frontal do ventre.
    h.box(0, 0.77, -0.20, 0.25, 0.06, 0.10, ventre, 'body');
    h.box(0, 0.65, -0.16, 0.30, 0.06, 0.10, ventre, 'body');
    h.box(0, 0.53, -0.14, 0.28, 0.06, 0.10, ventre, 'body');

    // Barbatana dorsal em leque nas costas (+Z) encostada ao corpo.
    h.box(0, 0.64, 0.21, 0.08, 0.22, 0.22, barbatana, 'body');
    h.box(0, 0.65, 0.30, 0.08, 0.30, 0.16, barbatanaLuz, 'body');

    // Cauda enrolada em espiral em X-Y ('tail') com miolo aberto e minY = 0 EXATO.
    h.box(0.14, 0.07, 0.06, 0.34, 0.14, 0.20, azul, 'tail'); // minY = 0 EXATO
    h.box(-0.01, 0.19, 0.06, 0.14, 0.26, 0.18, azul, 'tail');
    h.box(0.28, 0.19, 0.06, 0.14, 0.26, 0.18, azul, 'tail'); // x1 = 0.35 < 0.37
    h.box(0.14, 0.31, 0.06, 0.32, 0.12, 0.18, azulEsc, 'tail');
    h.box(0.05, 0.23, 0.06, 0.12, 0.12, 0.14, azulLuz, 'tail'); // ponta para dentro/cima

    // Cabeça no alto (maxY = 1.13 EXATO, maxX/minX = ±0.37 EXATO) com espinhas.
    h.box(0, 0.97, -0.08, 0.36, 0.28, 0.32, azul, 'head');
    h.box(0, 1.06, -0.07, 0.26, 0.14, 0.26, azulLuz, 'head');
    h.box(0, 1.08, 0.08, 0.10, 0.10, 0.16, creme, 'head');
    h.box(0, 1.00, 0.11, 0.12, 0.08, 0.20, azulLuz, 'head');
    // Espinhas/barbatanas laterais em diagonal "V" para cima e fora (±0.37 EXATO).
    h.pair(0.23, 1.00, -0.01, 0.18, 0.11, 0.16, azul, 'head');
    h.pair(0.32, 1.05, 0.02, 0.10, 0.10, 0.14, azulLuz, 'head'); // 0.32+0.05 = 0.37

    // Focinho tubular de canudo projetado em -Z com boca escura na ponta.
    h.box(0, 0.90, -0.33, 0.20, 0.18, 0.26, azul, 'head');
    h.box(0, 0.90, -0.47, 0.22, 0.20, 0.12, azulLuz, 'head');
    h.box(0, 0.90, -0.52, 0.10, 0.10, 0.06, boca, 'head');

    // Olhos redondos grandes vermelhos alinhados com o focinho e pupila escura.
    h.pair(0.12, 1.00, -0.23, 0.12, 0.12, 0.10, olhoVerm, 'head');
    h.pair(0.12, 1.00, -0.27, 0.06, 0.08, 0.08, pupila, 'head');
  },
};

// #117 Seadra — cavalo-marinho azul-petróleo acinzentado escuro e espinhoso:
// coroa de espinhas grandes para cima/trás e espinho frontal na testa ('head'),
// focinho tubular longo e fino com ponta escura, olhos pequenos escuros, placas
// ventrais creme, barbatanas peitorais laterais (±0,485 EXATO) e espinhas dorsais
// em 'body', cauda espiral longa em 'tail' com janela aberta (minY = 0 EXATO).
// Aquático (palco de água). Porte 0,97 × 1,55 no espaço final (sx = sy = 1).
const SEADRA: SpeciesArt = {
  build(h) {
    const petroleo = '#5d738f';
    const azulClaro = '#7a90a8';
    const azulEscuro = '#465974';
    const espinho = '#9fb4cc';
    const espinhoLuz = '#d5e3f0';
    const ventre = '#e8dc9e';
    const barbatana = '#d9e2c8';
    const olho = '#1c2432';
    const anelBoca = '#3d506b';

    // Curva corporal em "C" escura ('body'): peito/barriga saliente à frente (-Z).
    h.box(0, 0.94, -0.08, 0.28, 0.24, 0.28, petroleo, 'body'); // pescoço
    h.box(0, 0.74, -0.12, 0.36, 0.26, 0.34, petroleo, 'body'); // peito/barriga convexa
    h.box(0, 0.55, -0.05, 0.34, 0.22, 0.30, azulEscuro, 'body'); // curva inferior

    // Placas ventrais creme horizontais na frente convexa (à frente da pele azul).
    h.box(0, 0.86, -0.21, 0.28, 0.06, 0.12, ventre, 'body');
    h.box(0, 0.74, -0.26, 0.34, 0.06, 0.14, ventre, 'body');
    h.box(0, 0.62, -0.24, 0.32, 0.06, 0.14, ventre, 'body');

    // Peitorais pequenas espetadas em ±0.485 EXATO e espinhas dorsais/nuca em 'body'.
    h.pair(0.30, 0.84, -0.04, 0.37, 0.11, 0.20, azulClaro, 'body'); // x1 = 0.485 EXATO
    h.pair(0.25, 0.89, -0.02, 0.24, 0.09, 0.16, espinho, 'body');
    h.box(0, 0.86, 0.15, 0.12, 0.26, 0.22, barbatana, 'body'); // leque dorsal creme
    h.box(0, 1.04, 0.13, 0.11, 0.16, 0.20, espinho, 'body'); // espinha da nuca

    // Cauda em espiral Y–Z ('tail') com miolo aberto; minY = 0 EXATO na base.
    h.box(0, 0.42, 0.11, 0.20, 0.20, 0.20, petroleo, 'tail'); // raiz: minZ_tail = 0.01
    h.box(0, 0.25, 0.15, 0.16, 0.28, 0.18, petroleo, 'tail'); // lado da frente do laço
    h.box(0, 0.08, 0.29, 0.15, 0.16, 0.34, petroleo, 'tail'); // base minY = 0 EXATO
    h.box(0, 0.25, 0.44, 0.14, 0.28, 0.14, azulClaro, 'tail'); // lado de trás do laço
    h.box(0, 0.40, 0.31, 0.13, 0.12, 0.24, azulClaro, 'tail'); // topo voltando p/ frente
    h.box(0, 0.33, 0.25, 0.11, 0.12, 0.12, espinho, 'tail'); // ponta enrolando no miolo

    // Cabeça no alto + focinho tubular comprido e fino com anel da mesma largura.
    h.box(0, 1.13, -0.08, 0.36, 0.30, 0.30, petroleo, 'head'); // z_max head = 0.07
    h.box(0, 1.05, -0.33, 0.12, 0.12, 0.28, petroleo, 'head');
    h.box(0, 1.05, -0.54, 0.11, 0.11, 0.18, azulClaro, 'head');
    h.box(0, 1.05, -0.62, 0.11, 0.11, 0.08, anelBoca, 'head'); // boca na ponta (-0.66)

    // Olhos pequenos escuros nas têmporas, afastados do focinho central.
    h.pair(0.14, 1.16, -0.22, 0.08, 0.09, 0.12, olho, 'head');

    // Coroa de espinhas em z compacto (não desloca maxZ do pivô de head para trás):
    // espinho curto da testa + crista central (maxY = 1.55 EXATO) + par em V.
    h.box(0, 1.30, -0.16, 0.11, 0.12, 0.20, espinhoLuz, 'head'); // espinho frontal da testa
    h.box(0, 1.33, 0.0, 0.14, 0.24, 0.14, espinho, 'head');
    h.box(0, 1.49, 0.0, 0.09, 0.12, 0.10, espinhoLuz, 'head'); // maxY = 1.55 EXATO
    h.pair(0.15, 1.33, 0.02, 0.12, 0.22, 0.12, espinhoLuz, 'head'); // par lateral em V
  },
};

// #118 Goldeen — peixe dourado laranja-avermelhado vivo com ventre/focinho creme,
// lábios rosados à frente, olhos grandes escuros com brilho, chifre curto-médio
// branco-creme na testa ('head'), grandes nadadeiras peitorais espalhadas em
// branco-creme (±0.39 EXATO), dorsal alta e duas fitas ventrais até minY = 0,
// e longa cauda dupla em véu esvoaçante branco-creme/rosado ('tail').
// Aquático. Porte 0,78 × 1,20 no espaço final (sx = sy = 1).
const GOLDEEN: SpeciesArt = {
  build(h) {
    const vermelho = '#e85032';
    const laranja = '#f06a44';
    const creme = '#f7f2ea';
    const rosaPale = '#f5d5cf';
    const labio = '#f0a8a0';
    const chifre = '#f6eed4';
    const chifreLuz = '#fffaf0';
    const olhoEsc = '#261e2a';
    const brilho = '#ffffff';

    // Corpo oval laranja-avermelhado vivo com ventre creme na parte baixa.
    h.box(0, 0.64, 0.02, 0.46, 0.44, 0.44, laranja, 'body');
    h.box(0, 0.49, 0.03, 0.34, 0.18, 0.34, vermelho, 'body');
    h.box(0, 0.52, -0.18, 0.26, 0.14, 0.12, creme, 'body'); // mancha branca do ventre

    // Grandes nadadeiras peitorais fluidas em véu branco-creme (±0.39 EXATO).
    h.pair(0.25, 0.63, 0.01, 0.20, 0.20, 0.22, creme, 'body');
    h.pair(0.33, 0.56, 0.08, 0.12, 0.16, 0.20, rosaPale, 'body'); // x1 = 0.39 EXATO

    // Barbatana dorsal baixa e espalhada nas costas (bem abaixo do chifre).
    h.box(0, 0.91, 0.14, 0.09, 0.18, 0.22, creme, 'body');

    // Barbatana anal única mediana (x = 0, não forma "pernas") curvando p/ trás.
    h.box(0, 0.35, 0.10, 0.13, 0.30, 0.18, rosaPale, 'body');
    h.box(0, 0.14, 0.20, 0.12, 0.28, 0.18, creme, 'body'); // minY = 0 EXATO

    // Cauda dupla em VÉU LARGO ESVOAÇANTE (largura lateral alargando até x=±0,30
    // por lobo — fluida e maior que o corpo, nunca curta de Magikarp!):
    h.box(0, 0.62, 0.24, 0.22, 0.24, 0.22, vermelho, 'tail'); // raiz minZ_tail = 0,13
    h.box(0, 0.58, 0.34, 0.28, 0.22, 0.24, vermelho, 'tail');    // pedúnculo caudal
    h.pair(0.20, 0.62, 0.50, 0.28, 0.18, 0.24, creme, 'tail');   // dois lóbulos superiores laterais
    h.pair(0.20, 0.44, 0.50, 0.28, 0.18, 0.24, creme, 'tail');   // dois lóbulos inferiores laterais
    h.pair(0.30, 0.58, 0.66, 0.16, 0.24, 0.18, rosaPale, 'tail');// pontas laterais externas largas (x até 0,40, y máx 0,70 << cabeça!)

    // Cabeça oval laranja, boca/focinho creme discreto e lábios rosados na frente.
    h.box(0, 0.75, -0.20, 0.40, 0.34, 0.26, laranja, 'head');
    h.box(0, 0.66, -0.32, 0.22, 0.10, 0.12, creme, 'head');
    h.box(0, 0.65, -0.37, 0.12, 0.06, 0.10, labio, 'head');

    // Olhos GRANDES ESCUROS SÓLIDOS de peixe (2 caixas por olho para formato
    // oval cheio escuro, sem barra branca horizontal cortando) e um ponto de
    // brilho MINÚSCULO no canto superior — sem faixa de "máscara"!
    h.pair(0.13, 0.78, -0.33, 0.14, 0.16, 0.12, olhoEsc, 'head');
    h.pair(0.13, 0.78, -0.34, 0.11, 0.20, 0.12, olhoEsc, 'head');
    h.pair(0.11, 0.83, -0.41, 0.035, 0.035, 0.04, brilho, 'head'); // ponto de luz minúsculo no topo do olho

    // CHIFRE BRANCO-CREME NACENDO NA TESTA ACIMA DA LINHA DOS OLHOS (base em
    // y = 0,92 > topo dos olhos em 0,88 — NUNCA corta os olhos!) e projetando-se
    // para frente (-Z) à frente da cabeça, afilando até maxY = 1,20 EXATO:
    h.box(0, 0.98, -0.40, 0.14, 0.14, 0.16, chifre, 'head');       // base y 0,91..1,05 (acima dos olhos!)
    h.box(0, 1.08, -0.43, 0.10, 0.14, 0.14, chifre, 'head');       // meio afilado
    h.box(0, 1.15, -0.45, 0.06, 0.10, 0.10, chifreLuz, 'head');    // ponta fina y 1,10..1,20 EXATO
  },
};

// #119 Seaking — peixe robusto e encorpado laranja-vermelho com marca escura no
// dorso e bochecha branca, GRANDE chifre de rinoceronte marinho na testa chegando
// a maxY = 1.59 EXATO e avançando em -Z ('head'), olhos escuros grandes, barbatana
// dorsal alta e serrilhada em leque e nadadeiras peitorais em ±0.495 EXATO ('body'),
// ventrais até minY = 0 EXATO e cauda em leque largo e arredondado escamosa
// vermelho-laranja/branca ('tail'). Distingue-se de Goldeen pelo chifre enorme,
// corpo musculoso, dorsal rígida e cauda em leque curto e largo.
// Aquático. Porte 0,99 × 1,59 no espaço final (sx = sy = 1).
const SEAKING: SpeciesArt = {
  build(h) {
    const laranja = '#e85032';
    const vermelho = '#cf3b24';
    const creme = '#f7f2ea';
    const chifre = '#f3e6cc';
    const chifreLuz = '#fff9ee';
    const nadVerm = '#e8563a';
    const nadClara = '#f7e8dc';
    const olhoEsc = '#1f1a1e';
    const brilho = '#ffffff';

    // Tronco musculoso arredondado laranja-vermelho (2 degraus encorpados).
    h.box(0, 0.78, 0.04, 0.60, 0.68, 0.54, laranja, 'body');
    h.box(0, 1.12, 0.06, 0.46, 0.18, 0.44, vermelho, 'body');

    // Nadadeiras peitorais largas laranja e creme até ±0.495 EXATO.
    h.pair(0.34, 0.82, 0.02, 0.28, 0.26, 0.32, nadVerm, 'body');
    h.pair(0.41, 0.75, 0.08, 0.17, 0.18, 0.26, creme, 'body'); // x1 = 0.495 EXATO

    // Barbatana dorsal alta rígida serrilhada nas costas (bem abaixo do chifre).
    h.box(0, 1.28, 0.24, 0.11, 0.24, 0.34, nadVerm, 'body');
    h.box(0, 1.38, 0.20, 0.09, 0.12, 0.14, nadClara, 'body'); // ponta clara 1
    h.box(0, 1.36, 0.35, 0.09, 0.12, 0.12, creme, 'body'); // ponta clara 2

    // Barbatana anal única mediana (x = 0, não forma "pernas") curvando p/ trás.
    h.box(0, 0.40, 0.12, 0.14, 0.34, 0.20, nadVerm, 'body');
    h.box(0, 0.14, 0.22, 0.13, 0.28, 0.20, creme, 'body'); // minY = 0 EXATO

    // Cauda em leque Y–Z arredondado com raios/faixas corrugadas ('tail'):
    // estreita no pedúnculo, alargando-se e curvando-se nos cantos arredondados.
    h.box(0, 0.80, 0.32, 0.28, 0.30, 0.24, laranja, 'tail'); // raiz minZ_tail = 0.20
    h.box(0, 0.81, 0.48, 0.34, 0.56, 0.22, nadVerm, 'tail'); // miolo do leque
    h.box(0, 1.08, 0.56, 0.40, 0.18, 0.22, nadClara, 'tail'); // raio superior
    h.box(0, 0.80, 0.62, 0.42, 0.18, 0.20, nadVerm, 'tail'); // raio central
    h.box(0, 0.54, 0.56, 0.40, 0.16, 0.22, nadClara, 'tail'); // raio inferior

    // Cabeça larga com focinho creme discreto e lábios pequenos.
    h.box(0, 1.02, -0.24, 0.52, 0.42, 0.34, laranja, 'head');
    h.box(0, 0.90, -0.40, 0.30, 0.16, 0.14, creme, 'head');
    h.box(0, 0.89, -0.46, 0.16, 0.10, 0.10, vermelho, 'head');

    // Olhos grandes escuros com brilho (laterais, acima do focinho creme).
    h.pair(0.18, 1.08, -0.40, 0.13, 0.14, 0.12, olhoEsc, 'head');
    h.pair(0.17, 1.10, -0.45, 0.05, 0.05, 0.08, brilho, 'head');

    // CHIFRE ENORME de rinoceronte marinho em 3 degraus afilados avançando para
    // cima e para a frente (maxY = 1.59 EXATO, sobreposição > 50% entre degraus).
    h.box(0, 1.25, -0.20, 0.22, 0.24, 0.24, chifre, 'head'); // Y[1.13,1.37] Z[-0.32,-0.08]
    h.box(0, 1.36, -0.31, 0.16, 0.20, 0.22, chifre, 'head'); // Y[1.26,1.46] Z[-0.42,-0.20]
    h.box(0, 1.47, -0.38, 0.10, 0.24, 0.12, chifreLuz, 'head'); // Y[1.35,1.59] EXATO
  },
};

export const ART_B04: Readonly<Record<number, SpeciesArt>> = {
  92: GASTLY,
  93: HAUNTER,
  94: GENGAR,
  95: ONIX,
  96: DROWZEE,
  97: HYPNO,
  98: KRABBY,
  99: KINGLER,
  100: VOLTORB,
  101: ELECTRODE,
  103: EXEGGUTOR,
  104: CUBONE,
  105: MAROWAK,
  109: KOFFING,
  110: WEEZING,
  113: CHANSEY,
  115: KANGASKHAN,
  120: STARYU,
  121: STARMIE,
  102: EXEGGCUTE,
  108: LICKITUNG,
  111: RHYHORN,
  112: RHYDON,
  114: TANGELA,
  106: HITMONLEE,
  107: HITMONCHAN,
  116: HORSEA,
  117: SEADRA,
  118: GOLDEEN,
  119: SEAKING,
};
