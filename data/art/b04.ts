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
    const juba = '#f4efe2';
    const jubaSombra = '#e3d9c3';
    const garras = '#f6edd2';
    const olho = '#2a241c';
    const corda = '#6e665a';
    const prata = '#c9ced6';
    const prataEscura = '#555a63';

    // Pernas longas abertas com pés e garras claras (cluster D por lado).
    h.pair(0.31, 0.39, 0.02, 0.24, 0.78, 0.30, amarelo, 'limb', { name: 'pernasHypno' });
    h.pair(0.31, 0.05, -0.14, 0.20, 0.10, 0.12, garras, 'limb', { name: 'garrasPes' });

    // Tronco amarelo único subindo até dentro da gola.
    h.box(0, 0.94, 0.01, 0.54, 0.58, 0.40, amarelo, 'body', { name: 'troncoHypno' });

    // Braços erguidos em V com punhos altos (extremos X em ±0.67).
    h.pair(0.37, 1.06, -0.02, 0.32, 0.20, 0.24, amarelo, 'body', { name: 'bracosHypno' });
    h.pair(0.57, 1.20, -0.10, 0.20, 0.28, 0.24, amareloLuz, 'body', { name: 'punhosHypno' });

    // Pêndulo preso ao punho -X: dedo conector + corda fina + disco prateado
    // em cruz com centro escuro, à frente da juba para nunca ficar escondido.
    h.box(-0.55, 1.10, -0.21, 0.12, 0.12, 0.24, amareloLuz, 'body', { name: 'dedoSuportePendulo' });
    h.box(-0.54, 0.96, -0.31, 0.04, 0.36, 0.06, corda, 'body', { name: 'cordaPendulo' });
    h.box(-0.54, 0.73, -0.33, 0.24, 0.17, 0.08, prata, 'body', { name: 'penduloHorizontal' });
    h.box(-0.54, 0.73, -0.33, 0.17, 0.25, 0.08, prata, 'body', { name: 'penduloVertical' });
    h.box(-0.54, 0.73, -0.35, 0.11, 0.11, 0.07, prataEscura, 'body', { name: 'centroPendulo' });

    // Gola/juba branco-creme volumosa e fofa em volta do pescoço.
    h.box(0, 1.14, -0.04, 0.78, 0.28, 0.60, juba, 'head', { name: 'jubaNucleo' });
    h.pair(0.43, 1.14, -0.04, 0.22, 0.28, 0.50, juba, 'head', { name: 'jubaLaterais' });
    h.box(0, 0.97, -0.16, 0.46, 0.18, 0.36, jubaSombra, 'head', { name: 'jubaBabadoFrontal' });

    // Crânio amarelo e orelhas grandes pontudas com interior escuro (topo em 1.69).
    h.box(0, 1.36, 0.00, 0.52, 0.38, 0.46, amarelo, 'head', { name: 'craniumHypno' });
    h.pair(0.22, 1.57, -0.13, 0.20, 0.20, 0.22, amarelo, 'head', { name: 'orelhaHypnoBase' });
    h.pair(0.25, 1.64, -0.12, 0.10, 0.10, 0.16, amarelo, 'head', { name: 'orelhaHypnoPonta' });
    h.pair(0.22, 1.58, -0.23, 0.11, 0.13, 0.08, '#6b5038', 'head', { name: 'orelhaHypnoInterior' });

    // Olhos serenos semicerrados (linhas horizontais escuras) livres do focinho.
    h.pair(0.19, 1.40, -0.23, 0.11, 0.04, 0.08, olho, 'head', { name: 'olhosHypno' });

    // Focinho longo cônico avançando para frente (-Z) e afunilando em 3 degraus.
    h.box(0, 1.34, -0.31, 0.24, 0.22, 0.26, amarelo, 'head', { name: 'focinhoBase' });
    h.box(0, 1.30, -0.50, 0.18, 0.16, 0.24, amarelo, 'head', { name: 'focinhoMeio' });
    h.box(0, 1.25, -0.67, 0.11, 0.10, 0.20, amareloLuz, 'head', { name: 'focinhoPonta' });
  },
};

// #98 Krabby — caranguejo compacto e baixo: carapaça marrom-alaranjada com
// mandíbula branca embaixo, dois olhos brancos grandes com pupilas escuras,
// três cristas pequenas entre os olhos, pinças médias simétricas em ferradura
// aberta erguidas dos dois lados e 4 perninhas cinzentas laterais por lado.
const KRABBY: SpeciesArt = {
  build(h) {
    const laranja = '#dc7b45';
    const laranjaClaro = '#ea9058';
    const laranjaEscuro = '#b95f31';
    const creme = '#f3e9dc';
    const cinzaPerna = '#8b8985';
    const cinzaBraco = '#b2b0ab';
    const branco = '#fbfbf8';
    const preto = '#1f1d22';
    const bocaEscura = '#5a3424';

    // Três perninhas cinza laterais por lado, rentes ao chão (extremos em ±0.395).
    h.pair(0.32, 0.09, -0.15, 0.15, 0.18, 0.08, cinzaPerna, 'body', { name: 'pernas1' });
    h.pair(0.32, 0.075, -0.01, 0.15, 0.15, 0.08, cinzaPerna, 'body', { name: 'pernas2' });
    h.pair(0.32, 0.09, 0.12, 0.15, 0.18, 0.08, cinzaPerna, 'body', { name: 'pernas3' });

    // Corpo achatado: metade de baixo branca/creme e carapaça laranja em cima.
    h.box(0, 0.25, -0.02, 0.58, 0.30, 0.42, creme, 'body', { name: 'mandibulaBranca' });
    h.box(0, 0.50, 0.02, 0.56, 0.34, 0.44, laranja, 'body', { name: 'carapaca' });
    h.box(0, 0.68, 0.01, 0.46, 0.14, 0.38, laranjaClaro, 'body', { name: 'domoCarapaca' });

    // Pinças simétricas em C aberto: antebraço claro, dorso grosso, dedo
    // superior alto (topo em 1.21) com dente interno, polegar inferior e
    // parede escura recuada no fundo da abertura para leitura da mandíbula.
    h.pair(0.23, 0.52, -0.06, 0.16, 0.16, 0.18, cinzaBraco, 'body', { name: 'antebracoPinça' });
    h.pair(0.31, 0.82, -0.06, 0.12, 0.56, 0.16, laranja, 'body', { name: 'dorsoPinca' });
    h.pair(0.23, 1.13, -0.06, 0.24, 0.16, 0.16, laranjaClaro, 'body', { name: 'dedoSuperiorPinca' });
    h.pair(0.15, 1.08, -0.06, 0.08, 0.10, 0.14, laranja, 'body', { name: 'dentePinca' });
    h.pair(0.21, 0.76, -0.06, 0.20, 0.12, 0.14, laranja, 'body', { name: 'polegarPinca' });
    h.pair(0.20, 0.925, 0.02, 0.18, 0.22, 0.08, bocaEscura, 'body', { name: 'interiorPinca' });

    // Placa facial rente à frente da carapaça, olhos salientes e cristas.
    h.box(0, 0.52, -0.18, 0.50, 0.22, 0.16, laranja, 'head', { name: 'placaFacial' });
    h.box(0, 0.43, -0.24, 0.32, 0.06, 0.08, bocaEscura, 'head', { name: 'linhaBoca' });
    h.pair(0.13, 0.78, -0.20, 0.15, 0.18, 0.14, branco, 'head', { name: 'olhosKrabby' });
    h.pair(0.12, 0.81, -0.26, 0.06, 0.06, 0.07, preto, 'head', { name: 'pupilasKrabby' });
    h.box(0, 0.78, -0.20, 0.03, 0.16, 0.16, laranjaEscuro, 'head', { name: 'cristaCentral' });
    h.pair(0.065, 0.765, -0.20, 0.03, 0.13, 0.16, laranjaEscuro, 'head', { name: 'cristasLaterais' });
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
    const laranjaEscuro = '#b95827';
    const coroa = '#e87f36';
    const interior = '#3d1d14';
    const creme = '#f1e5d2';
    const cinzaPerna = '#878582';
    const branco = '#fbfbf7';
    const preto = '#1e1c20';

    // Três pares de patas finas cinza laterais no chão (±0.515).
    h.pair(0.42, 0.10, -0.15, 0.19, 0.20, 0.09, cinzaPerna, 'body', { name: 'patasKingler1' });
    h.pair(0.42, 0.10, -0.01, 0.19, 0.20, 0.09, cinzaPerna, 'body', { name: 'patasKingler2' });
    h.pair(0.42, 0.10, 0.13, 0.19, 0.20, 0.09, cinzaPerna, 'body', { name: 'patasKingler3' });

    // Carapaça robusta: base creme e dorso laranja vivo.
    h.box(0, 0.32, -0.03, 0.74, 0.34, 0.44, creme, 'body', { name: 'baseCreme' });
    h.box(0, 0.61, 0.02, 0.72, 0.34, 0.44, laranja, 'body', { name: 'carapacaKingler' });
    h.box(0, 0.80, 0.00, 0.58, 0.14, 0.40, laranjaVivo, 'body', { name: 'topoCarapaca' });

    // PINÇA GIGANTE em -X: antebraço pesado, dorso enorme, garra superior alta,
    // ponta interna, mandíbula inferior e parede escura no fundo da boca aberta.
    h.box(-0.36, 0.50, -0.04, 0.24, 0.24, 0.28, laranja, 'body', { name: 'bracoGigante' });
    h.box(-0.41, 1.01, -0.04, 0.21, 0.94, 0.32, laranja, 'body', { name: 'dorsoGigante' });
    h.box(-0.29, 1.54, -0.04, 0.38, 0.24, 0.32, laranjaVivo, 'body', { name: 'garraSupGigante' });
    h.box(-0.14, 1.40, -0.04, 0.10, 0.20, 0.28, laranjaEscuro, 'body', { name: 'pontaGarraGigante' });
    h.box(-0.33, 0.82, -0.04, 0.30, 0.22, 0.30, laranja, 'body', { name: 'mandibulaGigante' });
    h.box(-0.23, 1.16, -0.05, 0.18, 0.56, 0.12, interior, 'body', { name: 'interiorPinçaGigante' });

    // PINÇA PEQUENA em +X: bem menor e mais baixa (topo em ~1.05).
    h.box(0.34, 0.48, -0.06, 0.18, 0.18, 0.20, laranja, 'body', { name: 'bracoPequeno' });
    h.box(0.42, 0.75, -0.06, 0.13, 0.46, 0.20, laranja, 'body', { name: 'dorsoPequeno' });
    h.box(0.36, 0.99, -0.06, 0.20, 0.12, 0.18, laranjaVivo, 'body', { name: 'garraPequena' });
    h.box(0.36, 0.81, -0.06, 0.12, 0.12, 0.16, laranja, 'body', { name: 'polegarPequeno' });

    // Placa frontal da testa, olhos brancos com pupilas e coroa de 5 pontas.
    h.box(0, 0.64, -0.17, 0.58, 0.22, 0.16, laranja, 'head', { name: 'testaKingler' });
    h.pair(0.14, 0.79, -0.22, 0.16, 0.17, 0.14, branco, 'head', { name: 'olhosKingler' });
    h.pair(0.13, 0.80, -0.28, 0.06, 0.07, 0.07, preto, 'head', { name: 'pupilasKingler' });
    h.box(0, 0.96, -0.19, 0.09, 0.32, 0.12, coroa, 'head', { name: 'coroaCentral' });
    h.pair(0.12, 0.95, -0.20, 0.09, 0.28, 0.12, coroa, 'head', { name: 'coroaInterna' });
    h.pair(0.23, 0.92, -0.19, 0.08, 0.24, 0.12, coroa, 'head', { name: 'coroaExterna' });
    h.box(0, 1.14, -0.19, 0.05, 0.14, 0.08, laranjaClaro, 'head', { name: 'coroaPontaTopo' });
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
    const metalLuz = '#ada3ba';
    const canal = '#251e30';
    const creme = '#efe6d2';
    const escuro = '#2a2133';
    const branco = '#f6f3fa';
    const bocaEsc = '#2b1525';

    // Duas esferas fundidas lado a lado (centros x = -0,25 e +0,25, frentes de equador
    // coplanares em z = -0,37) com degraus arredondados e decote central de 0,08 entre
    // as coroas (bola esquerda ligeiramente mais alta, direita ligeiramente menor).
    h.box(-0.25, 0.12, -0.03, 0.50, 0.24, 0.54, roxo, 'body', { name: 'esqBase' });
    h.box(-0.25, 0.40, -0.03, 0.74, 0.40, 0.68, roxo, 'body', { name: 'esqEquador' });
    h.box(-0.25, 0.70, -0.03, 0.62, 0.28, 0.60, roxo, 'body', { name: 'esqOmbro' });
    h.box(-0.25, 1.03, -0.03, 0.44, 0.44, 0.46, roxo, 'body', { name: 'esqCoroa' });
    h.box(0.25, 0.13, -0.03, 0.48, 0.26, 0.54, roxo, 'body', { name: 'dirBase' });
    h.box(0.25, 0.50, -0.03, 0.70, 0.42, 0.68, roxo, 'body', { name: 'dirEquador' });
    h.box(0.25, 0.93, -0.03, 0.40, 0.50, 0.46, roxo, 'body', { name: 'dirCoroa' });

    // Bocais de metal: chaminé principal grossa com lábio claro e boca escura em y = 1,71,
    // chaminé secundária mais baixa na segunda bola e bocais laterais tocando x = ±0,675.
    // minY = 0 fica nas bases roxas arredondadas das duas bolas (sem pernas nem pés).
    h.box(-0.25, 1.43, -0.03, 0.26, 0.44, 0.26, metal, 'body', { name: 'canoTopo' });
    h.box(-0.25, 1.65, -0.03, 0.34, 0.10, 0.34, metalLuz, 'body', { name: 'labioTopo' });
    h.box(-0.25, 1.70, -0.03, 0.20, 0.02, 0.20, canal, 'body', { name: 'bocaCanoTopo' });
    h.box(0.25, 1.29, -0.03, 0.26, 0.22, 0.26, metalLuz, 'body', { name: 'canoSegundaBola' });
    h.pair(0.61, 0.44, -0.03, 0.13, 0.16, 0.16, metal, 'body', { name: 'bocaisLaterais' });

    // Duas caras na frente coplanar (frentes de equador em -0,37): dois olhos por bola
    // com vão roxo de 0,12 dentro de cada cara e vão maior (0,20) entre as duas caras,
    // para ler imediatamente "duas caras com dois olhos" e não 4 quadrados ou 2 barras.
    h.pair(0.37, 0.56, -0.39, 0.10, 0.11, 0.12, branco, 'body', { name: 'olhosExternos' });
    h.pair(0.15, 0.54, -0.39, 0.10, 0.11, 0.12, branco, 'body', { name: 'olhosInternos' });
    h.pair(0.25, 0.385, -0.40, 0.22, 0.10, 0.12, bocaEsc, 'body', { name: 'bocas' });
    h.pair(0.31, 0.365, -0.465, 0.05, 0.11, 0.06, branco, 'body', { name: 'presas' });

    // Duas caveiras na barriga (frente -0,45) com dois olhinhos escuros cada e barra
    // de osso creme abaixo separada por vão roxo de 0,028, bem acima da base roxa.
    h.pair(0.25, 0.205, -0.36, 0.14, 0.10, 0.18, creme, 'body', { name: 'cranios' });
    h.pair(0.215, 0.21, -0.46, 0.034, 0.034, 0.06, escuro, 'body', { name: 'olhosCrâniosInt' });
    h.pair(0.285, 0.21, -0.46, 0.034, 0.034, 0.06, escuro, 'body', { name: 'olhosCrâniosExt' });
    h.pair(0.25, 0.105, -0.36, 0.20, 0.045, 0.18, creme, 'body', { name: 'ossos' });

    // Núcleo oculto de 'head': o pivô fica dentro do cubo de 0,08; varrendo qualquer
    // rotação ele permanece a ≥0,02 de x e ≥0,08 de y dentro do equador esquerdo roxo.
    h.box(0, 0.40, -0.03, 0.08, 0.08, 0.08, roxo, 'head', { name: 'nucleoCabeca' });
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
    const rosa = '#e8b0a8';
    const rosaLuz = '#f2c4ba';
    const rosaSombra = '#cc8e88';
    const rachadura = '#fff2ec';
    const cavidade = '#5c4646';
    const gema = '#f5d35c';
    const rosto = '#2b1d22';
    const rosaOlho = '#8a5c60';

    // --- Ovo central da frente ('head'): casca em 3 faixas ovais ---
    h.box(0, 0.26, -0.19, 0.27, 0.12, 0.38, rosaSombra, 'head', { name: 'ovoFrenteBase' });
    h.box(0, 0.46, -0.19, 0.38, 0.36, 0.38, rosa, 'head', { name: 'ovoFrenteMeio' });
    h.box(0, 0.67, -0.19, 0.27, 0.14, 0.38, rosaLuz, 'head', { name: 'ovoFrenteTopo' });
    h.box(-0.07, 0.545, -0.40, 0.075, 0.03, 0.12, rosto, 'head', { name: 'sobrancelhaEsq' });
    h.box(0.07, 0.545, -0.40, 0.075, 0.03, 0.12, rosto, 'head', { name: 'sobrancelhaDir' });
    h.box(-0.066, 0.49, -0.40, 0.05, 0.06, 0.12, rosto, 'head', { name: 'olhoOvoEsq' });
    h.box(0.066, 0.49, -0.40, 0.05, 0.06, 0.12, rosto, 'head', { name: 'olhoOvoDir' });
    h.box(0, 0.40, -0.40, 0.12, 0.03, 0.12, rosto, 'head', { name: 'bocaOvo' });

    // --- Ovo do topo ('body'): coroa em y = 1,21 e olhinhos serenos ---
    h.box(0.02, 0.71, -0.02, 0.30, 0.18, 0.34, rosaSombra, 'body', { name: 'ovoTopoBase' });
    h.box(0.02, 0.90, -0.02, 0.40, 0.32, 0.34, rosa, 'body', { name: 'ovoTopoMeio' });
    h.box(0.02, 1.11, -0.02, 0.28, 0.20, 0.34, rosaLuz, 'body', { name: 'ovoTopoCoroa' });
    h.box(-0.04, 0.88, -0.20, 0.06, 0.03, 0.08, rosaOlho, 'body', { name: 'olhoSerenoEsq' });
    h.box(0.08, 0.88, -0.20, 0.06, 0.03, 0.08, rosaOlho, 'body', { name: 'olhoSerenoDir' });

    // --- Ovo inferior esquerdo no chão ('body'): minY = 0 ---
    h.box(-0.23, 0.09, -0.05, 0.25, 0.18, 0.36, rosaSombra, 'body', { name: 'ovoBaixoEsqBase' });
    h.box(-0.23, 0.32, -0.05, 0.34, 0.40, 0.36, rosa, 'body', { name: 'ovoBaixoEsqMeio' });
    h.box(-0.23, 0.55, -0.05, 0.24, 0.22, 0.36, rosaLuz, 'body', { name: 'ovoBaixoEsqTopo' });

    // --- Ovo inferior direito no chão ('body'): minY = 0 ---
    h.box(0.23, 0.09, -0.05, 0.25, 0.18, 0.36, rosaSombra, 'body', { name: 'ovoBaixoDirBase' });
    h.box(0.23, 0.32, -0.05, 0.34, 0.40, 0.36, rosaLuz, 'body', { name: 'ovoBaixoDirMeio' });
    h.box(0.23, 0.55, -0.05, 0.24, 0.22, 0.36, rosa, 'body', { name: 'ovoBaixoDirTopo' });

    // --- Ovo lateral esquerdo rachado ('body'): minX = -0,495 ---
    h.box(-0.325, 0.61, -0.08, 0.24, 0.14, 0.32, rosaSombra, 'body', { name: 'ovoRachadoBase' });
    h.box(-0.325, 0.74, -0.08, 0.34, 0.24, 0.32, rosa, 'body', { name: 'ovoRachadoMeio' });
    h.box(-0.325, 0.92, -0.08, 0.25, 0.24, 0.32, rosa, 'body', { name: 'ovoRachadoTopo' });
    h.box(-0.34, 0.93, -0.25, 0.15, 0.09, 0.10, cavidade, 'body', { name: 'aberturaRachadura' });
    h.box(-0.34, 0.93, -0.27, 0.08, 0.06, 0.10, gema, 'body', { name: 'gemaAparecendo' });

    // --- Ovo lateral direito com rachadura clara ('body'): maxX = +0,495 ---
    h.box(0.325, 0.63, -0.08, 0.24, 0.14, 0.32, rosaSombra, 'body', { name: 'ovoDirBase' });
    h.box(0.325, 0.76, -0.08, 0.34, 0.24, 0.32, rosaLuz, 'body', { name: 'ovoDirMeio' });
    h.box(0.325, 0.94, -0.08, 0.25, 0.24, 0.32, rosa, 'body', { name: 'ovoDirTopo' });
    h.box(0.35, 0.80, -0.25, 0.15, 0.03, 0.10, rachadura, 'body', { name: 'zigueZague1' });
    h.box(0.33, 0.75, -0.25, 0.06, 0.08, 0.10, rachadura, 'body', { name: 'zigueZague2' });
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
    const pedraSombra = '#8d8b88';
    const pedraClara = '#b8b7b2';
    const carapaca = '#7c7a78';
    const bordaEscura = '#5e5c5a';
    const casco = '#63615f';
    const chifre = '#efe8d8';
    const chifreSombra = '#d8ceba';
    const chifreLuz = '#f8f3e8';
    const olho = '#242123';

    // Quatro pernas curtas e grossas com cascos e unhas — 4 clusters D exatos.
    h.pair(0.38, 0.22, -0.32, 0.27, 0.44, 0.28, pedra, 'limb', { name: 'pernasDianteiras' });
    h.pair(0.38, 0.22, 0.32, 0.27, 0.44, 0.28, pedraSombra, 'limb', { name: 'pernasTraseiras' });
    h.pair(0.38, 0.06, -0.34, 0.27, 0.12, 0.30, casco, 'limb', { name: 'cascosDianteiras' });
    h.pair(0.38, 0.06, 0.34, 0.27, 0.12, 0.30, casco, 'limb', { name: 'cascosTraseiras' });
    h.pair(0.38, 0.04, -0.48, 0.20, 0.08, 0.08, chifre, 'limb', { name: 'unhasPesRhyhorn' });

    // Corpo baixo alongado em Z, elevado para revelar as quatro pernas.
    h.box(0, 0.48, 0.05, 0.64, 0.18, 0.88, pedraSombra, 'body', { name: 'ventreBloco' });
    h.box(0, 0.64, 0.04, 0.78, 0.36, 0.96, pedra, 'body', { name: 'troncoRocha' });

    // Carapaça rochosa escura facetada com borda escura e crista dorsal no lombo.
    h.box(0, 0.88, 0.14, 0.86, 0.14, 0.82, bordaEscura, 'body', { name: 'bordaCarapaca' });
    h.box(0, 1.00, 0.16, 0.72, 0.28, 0.76, carapaca, 'body', { name: 'carapacaPrincipal' });
    h.pair(0.36, 0.96, 0.16, 0.16, 0.20, 0.56, pedraSombra, 'body', { name: 'placasLateraisCarapaca' });
    h.box(0, 1.13, 0.18, 0.24, 0.18, 0.44, pedraClara, 'body', { name: 'cristaDorsalBase' });
    h.box(0, 1.22, 0.18, 0.13, 0.10, 0.32, pedraClara, 'body', { name: 'cristaDorsalPonta' });
    h.box(0, 1.06, -0.20, 0.16, 0.18, 0.20, pedraClara, 'body', { name: 'cristaPescoco' });

    // Cabeça baixa em cunha avançando para a frente (-Z).
    h.box(0, 0.70, -0.34, 0.58, 0.34, 0.44, pedra, 'head', { name: 'cabecaBloco' });
    h.box(0, 0.80, -0.52, 0.48, 0.26, 0.20, pedraClara, 'head', { name: 'escudoTesta' });
    h.box(0, 0.72, -0.62, 0.12, 0.20, 0.10, pedraSombra, 'head', { name: 'vincoNasal' });
    h.box(0, 0.56, -0.60, 0.40, 0.24, 0.24, pedraSombra, 'head', { name: 'focinhoRhyhorn' });

    // Chifre curto-médio creme cônico curvado para cima na ponta do focinho.
    h.box(0, 0.56, -0.72, 0.15, 0.14, 0.16, chifreSombra, 'head', { name: 'chifreBase' });
    h.box(0, 0.63, -0.80, 0.11, 0.14, 0.14, chifre, 'head', { name: 'chifreMeio' });
    h.box(0, 0.70, -0.86, 0.07, 0.12, 0.10, chifreLuz, 'head', { name: 'chifrePonta' });

    // Olhos pequenos bravos e narinas.
    h.pair(0.23, 0.74, -0.60, 0.075, 0.06, 0.12, olho, 'head', { name: 'olhosRhyhorn' });
    h.pair(0.10, 0.50, -0.72, 0.04, 0.04, 0.06, '#4a4846', 'head', { name: 'narinasRhyhorn' });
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
    const vinhaLuz = '#6fa9dc';
    const vinhaSombra = '#3b6ca6';
    const fundoAzul = '#2d5688';
    const buraco = '#10141d';
    const branco = '#f8f8f5';
    const pe = '#cf6b57';
    const peSombra = '#b85445';

    // Dois pés raízes terracota no chão (2 clusters D por lado).
    h.pair(0.33, 0.11, -0.26, 0.26, 0.22, 0.34, pe, 'limb', { name: 'pesTangelaBase' });
    h.pair(0.33, 0.22, -0.24, 0.20, 0.12, 0.28, peSombra, 'limb', { name: 'pesTangelaTopo' });

    // Massa azul central que sustenta todo o arbusto (nunca preta nas costas).
    h.box(0, 0.74, 0.05, 0.94, 1.16, 0.72, fundoAzul, 'body', { name: 'massaAzulCentral' });

    // Trama azul cobrindo as costas em camadas desencontradas.
    h.box(-0.12, 0.42, 0.40, 0.66, 0.24, 0.16, vinha, 'body', { name: 'dorsoVinha1' });
    h.box(0.12, 0.66, 0.40, 0.70, 0.22, 0.16, vinhaLuz, 'body', { name: 'dorsoVinha2' });
    h.box(-0.08, 0.90, 0.40, 0.68, 0.22, 0.16, vinhaSombra, 'body', { name: 'dorsoVinha3' });
    h.box(0.06, 1.13, 0.38, 0.60, 0.22, 0.16, vinhaLuz, 'body', { name: 'dorsoVinha4' });

    // Laterais arredondadas com laços (definem minX = -0,615 e maxX = +0,615).
    h.pair(0.46, 0.42, 0.04, 0.22, 0.28, 0.66, vinha, 'body', { name: 'lateraisBaixas' });
    h.pair(0.51, 0.86, 0.04, 0.21, 0.44, 0.62, vinhaLuz, 'body', { name: 'lateraisAltas' });

    // Coroa de gavinhas (topo em y = 1,54) e vinhas densas acima e abaixo da cara.
    h.box(0, 1.30, -0.14, 0.76, 0.20, 0.38, vinha, 'body', { name: 'coroaFrente' });
    h.box(-0.17, 1.44, -0.08, 0.32, 0.20, 0.30, vinhaLuz, 'body', { name: 'gavinhaTopoEsq' });
    h.box(0.14, 1.42, -0.06, 0.30, 0.20, 0.28, vinha, 'body', { name: 'gavinhaTopoDir' });
    h.box(0.38, 1.36, -0.12, 0.24, 0.16, 0.28, vinhaSombra, 'body', { name: 'enroladoCoroaDir' });
    h.box(0.0, 1.07, -0.33, 0.62, 0.12, 0.20, vinhaSombra, 'body', { name: 'vinhaTesta' });
    h.box(-0.08, 0.52, -0.34, 0.56, 0.16, 0.22, vinha, 'body', { name: 'vinhaSobCara' });
    h.box(0.12, 0.37, -0.32, 0.48, 0.16, 0.20, vinhaLuz, 'body', { name: 'vinhaBaixaFronte' });

    // Ganchos em L desencontrados nas laterais da cara.
    h.box(-0.31, 0.67, -0.33, 0.13, 0.26, 0.20, vinhaLuz, 'body', { name: 'ganchoEsqVertical' });
    h.box(-0.26, 0.86, -0.36, 0.24, 0.10, 0.22, vinha, 'body', { name: 'ganchoEsqDobra' });
    h.box(0.33, 0.80, -0.33, 0.13, 0.28, 0.20, vinhaSombra, 'body', { name: 'ganchoDirVertical' });

    // Niche preto compacto em 'head' só atrás dos olhos; pivô dentro do nicho
    // (escondido pela própria placa preta e pela franja azul em qualquer rotação).
    h.box(0, 0.80, -0.34, 0.48, 0.30, 0.24, buraco, 'head', { name: 'mioloCara' });
    h.pair(0.095, 0.80, -0.45, 0.16, 0.22, 0.12, branco, 'head', { name: 'olhosTangela' });
    h.pair(0.09, 0.82, -0.50, 0.045, 0.055, 0.06, '#151318', 'head', { name: 'pupilasTangela' });
    h.box(0.02, 0.93, -0.41, 0.38, 0.08, 0.14, vinhaLuz, 'head', { name: 'franjaTangela' });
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
};
