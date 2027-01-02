// Arte voxel autoral do lote B17 (#0526–#0556).
// Y para cima, frente em -Z; o compilador ajusta as proporções ao porte.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #529 Drilbur — /tmp/opencode/refs/drilbur.json.
const DRILBUR: SpeciesArt = {
  build(h) {
    const pelo = '#59504b';
    const patas = '#493f3b';
    const ventre = '#625f65';
    const faixa = '#596d90';
    const sombraFaixa = '#48536e';
    const garras = '#f1ede5';
    const garrasBase = '#d7cdc0';
    const focinho = '#fcf5e9';
    const nariz = '#e5938d';

    // Pés curtos sob o ventre em pera, com a raiz embutida na anca.
    h.pair(0.20, 0.12, 0.03, 0.19, 0.24, 0.27, patas, 'limb');
    h.box(0, 0.23, 0.035, 0.64, 0.23, 0.52, sombraFaixa, 'body');
    h.box(0, 0.51, 0.025, 0.72, 0.49, 0.59, pelo, 'body');
    h.box(0, 0.76, 0.022, 0.52, 0.33, 0.51, pelo, 'body');

    // O ventre cinza deixa aparente a faixa azul da anca até a axila.
    h.box(0, 0.448, -0.228, 0.66, 0.31, 0.158, ventre, 'body');
    h.box(-0.176, 0.376, -0.275, 0.329, 0.183, 0.12, faixa, 'body');
    h.box(-0.024, 0.479, -0.277, 0.39, 0.181, 0.13, faixa, 'body');
    h.box(0.145, 0.60, -0.268, 0.322, 0.191, 0.126, faixa, 'body');

    // Testa livre; o focinho marfim projeta-se em cunha até a ponta rosada.
    h.box(0, 0.99, -0.054, 0.53, 0.44, 0.54, pelo, 'head');
    h.box(0, 1.18, -0.025, 0.41, 0.14, 0.43, pelo, 'head');
    h.box(0, 0.976, -0.319, 0.392, 0.32, 0.236, focinho, 'head');
    h.box(0, 1.016, -0.515, 0.318, 0.214, 0.351, focinho, 'head');
    h.box(0, 1.069, -0.687, 0.249, 0.175, 0.222, focinho, 'head');
    h.box(0, 1.10, -0.798, 0.192, 0.164, 0.114, nariz, 'head');
    h.pair(0.212, 1.025, -0.32, 0.109, 0.174, 0.104, '#fffdf8', 'head');
    h.pair(0.224, 1.044, -0.37, 0.034, 0.058, 0.03, '#242129', 'head');
    h.box(0, 0.879, -0.437, 0.2, 0.122, 0.077, '#713a42', 'head');

    // Cada pá sai de um ombro por um braço escuro e um punho ardósia.
    // Uma mão avança junto ao focinho; a outra aponta para fora e para baixo.
    // As patas traseiras têm os únicos pivôs de passada.
    h.box(-0.325, 0.70, -0.06, 0.31, 0.23, 0.36, patas, 'body');
    h.box(-0.477, 0.651, -0.21, 0.27, 0.194, 0.31, faixa, 'body');
    h.box(-0.582, 0.608, -0.338, 0.27, 0.18, 0.31, garrasBase, 'body');
    h.box(-0.652, 0.557, -0.438, 0.219, 0.142, 0.29, garras, 'body');
    h.box(-0.707, 0.522, -0.548, 0.139, 0.10, 0.18, garras, 'body');

    h.box(0.332, 0.676, 0.017, 0.31, 0.234, 0.33, patas, 'body');
    h.box(0.483, 0.613, -0.064, 0.269, 0.193, 0.30, faixa, 'body');
    h.box(0.614, 0.543, -0.124, 0.265, 0.18, 0.304, garrasBase, 'body');
    h.box(0.719, 0.472, -0.177, 0.188, 0.145, 0.239, garras, 'body');
    h.box(0.797, 0.416, -0.216, 0.121, 0.102, 0.145, garras, 'body');
  },
};

// #530 Excadrill — /tmp/opencode/refs/excadrill.json (forma normal).
const EXCADRILL: SpeciesArt = {
  build(h) {
    const pelo = '#544943';
    const flanco = '#423837';
    const patas = '#30292c';
    const marca = '#ab504c';
    const aco = '#bfc3c7';
    const acoSombra = '#a0a5ae';
    const acoClaro = '#d9dade';

    // Coxa e pé de cada lado compartilham pivô; o pé fica embutido na coxa.
    h.pair(0.31, 0.09, 0.025, 0.235, 0.18, 0.38, patas, 'limb');
    h.pair(0.352, 0.284, 0.06, 0.35, 0.425, 0.445, flanco, 'limb');
    h.box(0, 0.50, 0.105, 0.83, 0.62, 0.73, flanco, 'body');
    h.box(0, 0.855, -0.015, 0.67, 0.62, 0.62, pelo, 'body');

    // Três marcas rubras no peito, com as duas maiores em degraus oblíquos.
    h.box(-0.229, 0.723, -0.312, 0.122, 0.21, 0.14, marca, 'body');
    h.box(-0.174, 0.823, -0.317, 0.113, 0.20, 0.14, marca, 'body');
    h.box(-0.026, 0.623, -0.308, 0.139, 0.22, 0.15, marca, 'body');
    h.box(0.044, 0.77, -0.316, 0.139, 0.29, 0.15, marca, 'body');
    h.box(0.231, 0.745, -0.316, 0.10, 0.29, 0.145, marca, 'body');

    // Focinho claro e estreito e olhos sob o visor.
    h.box(0, 1.215, -0.11, 0.54, 0.41, 0.56, pelo, 'head');
    h.box(0, 1.188, -0.421, 0.304, 0.195, 0.27, '#f3e8e4', 'head');
    h.box(0, 1.115, -0.547, 0.127, 0.109, 0.095, '#d98785', 'head');
    h.pair(0.184, 1.267, -0.389, 0.107, 0.058, 0.054, '#e8d9cb', 'head');

    // Broca cefálica: a crista nasce na nuca e o visor afina para a frente.
    h.box(0, 1.453, -0.223, 0.55, 0.25, 0.48, aco, 'head');
    h.box(0, 1.426, -0.471, 0.405, 0.19, 0.29, aco, 'head');
    h.box(0, 1.346, -0.652, 0.215, 0.137, 0.216, acoSombra, 'head');
    h.box(0, 1.627, -0.086, 0.20, 0.34, 0.235, acoClaro, 'head');

    // Ombros baixos e garras serrilhadas de aço. As pontas projetam-se à
    // frente sem cruzar a divisão entre os pivôs superiores e os dos pés.
    h.pair(0.45, 0.85, -0.132, 0.31, 0.31, 0.34, pelo, 'limb');
    h.pair(0.622, 0.81, -0.202, 0.265, 0.28, 0.29, aco, 'limb');
    h.pair(0.752, 0.74, -0.271, 0.235, 0.29, 0.30, aco, 'limb');
    h.pair(0.86, 0.694, -0.329, 0.11, 0.32, 0.15, acoSombra, 'limb');
    h.pair(0.724, 0.943, -0.23, 0.10, 0.235, 0.15, acoClaro, 'limb');
  },
};

// #527 Woobat — bolinha de pelo azul-gelo, nariz-coracao rosa e boca aberta com lingua.
const WOOBAT: SpeciesArt = {
  build(h) {
    const pelo = '#b8dce8';
    const sombraPelo = '#98c4d4';
    const asa = '#2e2a2c';
    const nariz = '#d86878';
    const cavidade = '#6c2834';
    const boca = '#5c2030';
    const lingua = '#f08898';
    const olho = '#383238';
    const pe = '#4f7898';

    // Bola de pelo fofa com sombra inferior e tufos salientes na borda.
    h.box(0, 0.28, 0.02, 0.62, 0.44, 0.52, sombraPelo, 'body');
    h.box(0, 0.62, 0, 0.68, 0.58, 0.56, pelo, 'body');
    h.box(0, 0.95, -0.01, 0.52, 0.28, 0.48, pelo, 'head');
    h.pair(0.35, 0.68, -0.01, 0.12, 0.20, 0.38, pelo, 'body');
    h.pair(0.30, 0.36, 0.01, 0.12, 0.18, 0.36, sombraPelo, 'body');
    h.box(0, 1.09, -0.01, 0.16, 0.14, 0.32, pelo, 'head');
    h.pair(0.14, 0.08, -0.08, 0.14, 0.16, 0.22, pe, 'limb');

    // Marca do Woobat: coracao rosa com duas cavidades escuras, boca aberta e lingua embaixo.
    h.box(0, 0.82, -0.28, 0.28, 0.16, 0.14, nariz, 'head');
    h.pair(0.075, 0.89, -0.28, 0.14, 0.10, 0.14, nariz, 'head');
    h.box(0, 0.75, -0.28, 0.14, 0.12, 0.14, nariz, 'head');
    h.pair(0.05, 0.83, -0.35, 0.06, 0.09, 0.12, cavidade, 'head');
    h.box(0, 0.57, -0.27, 0.32, 0.22, 0.14, boca, 'head');
    h.box(0, 0.51, -0.35, 0.22, 0.10, 0.14, lingua, 'head');
    h.pair(0.20, 0.86, -0.27, 0.06, 0.06, 0.14, olho, 'head');

    // Asas de morcego escuras recuadas em Z, varrendo para fora e para cima (maxX = +-0.53).
    h.pair(0.30, 0.88, 0.10, 0.20, 0.28, 0.12, asa, 'wing');
    h.pair(0.42, 0.99, 0.11, 0.16, 0.26, 0.12, asa, 'wing');
    h.pair(0.485, 1.06, 0.12, 0.09, 0.20, 0.12, asa, 'wing');
  },
};

// #528 Swoobat — morcego azul-marinho com tromba de coracao rosa, gola de pelo gelo e cauda espiral.
const SWOOBAT: SpeciesArt = {
  build(h) {
    const cabeca = '#3c5488';
    const corpo = '#354a78';
    const pe = '#2b3d66';
    const marcaClara = '#a8d4f0';
    const juba = '#bce0f0';
    const focinho = '#d87088';
    const narina = '#7c2e44';
    const branco = '#f4f8fc';
    const pupila = '#1e2230';
    const asa = '#2c2830';
    const cauda = '#c48ca0';

    // Patinhas pequenas no chao, tronco curto e gola fofa azul-gelo ao redor do pescoco.
    h.pair(0.14, 0.11, -0.02, 0.13, 0.22, 0.22, pe, 'limb');
    h.box(0, 0.43, 0.03, 0.36, 0.58, 0.36, corpo, 'body');
    h.box(0, 0.80, -0.02, 0.68, 0.28, 0.56, juba, 'body');
    h.pair(0.34, 0.80, -0.02, 0.18, 0.24, 0.48, juba, 'body');
    h.box(0, 0.66, -0.14, 0.32, 0.20, 0.32, juba, 'body');

    // Cabecinha oval/conica azul com marcacao clara no topo.
    h.box(0, 1.07, -0.02, 0.44, 0.42, 0.42, cabeca, 'head');
    h.box(0, 1.32, -0.01, 0.30, 0.20, 0.34, cabeca, 'head');
    h.box(0, 1.34, -0.17, 0.20, 0.14, 0.12, marcaClara, 'head');

    // Tromba/focinho de coracao projetado na frente, olhos grandes brancos laterais livres.
    h.box(0, 1.09, -0.27, 0.20, 0.18, 0.20, focinho, 'head');
    h.pair(0.055, 1.17, -0.27, 0.11, 0.12, 0.20, focinho, 'head');
    h.pair(0.04, 1.10, -0.37, 0.05, 0.07, 0.12, narina, 'head');
    h.pair(0.175, 1.12, -0.22, 0.12, 0.16, 0.14, branco, 'head');
    h.pair(0.175, 1.11, -0.30, 0.06, 0.09, 0.14, pupila, 'head');

    // Grandes asas marrons/pretas abertas em diagonal ate maxX=0.65 e maxY=1.51.
    h.pair(0.30, 0.99, 0.12, 0.20, 0.30, 0.12, asa, 'wing');
    h.pair(0.44, 1.13, 0.13, 0.22, 0.34, 0.12, asa, 'wing');
    h.pair(0.57, 1.37, 0.14, 0.16, 0.28, 0.12, asa, 'wing');

    // Cauda fina curva rosa-mauve enrolada saindo de tras e aparecendo na lateral.
    h.box(0.16, 0.34, 0.20, 0.12, 0.26, 0.16, cauda, 'tail');
    h.box(0.24, 0.19, 0.20, 0.16, 0.16, 0.14, cauda, 'tail');
    h.box(0.32, 0.28, 0.20, 0.12, 0.18, 0.14, cauda, 'tail');
  },
};

// #546 Cottonee — nuvem de algodao branco-esverdeado, coroa de 3 tufos, olhos ambar e folhas verdes.
const COTTONEE: SpeciesArt = {
  build(h) {
    const pelo = '#f2f6ec';
    const base = '#dfe8d8';
    const olho = '#e8a040';
    const pupila = '#8c4c14';
    const folha = '#58b858';
    const folhaEsc = '#3c9848';

    // Corpo de algodao arredondado apoiado direto no chao (minY = 0) com base em tufos.
    h.box(0, 0.22, 0.01, 0.56, 0.44, 0.50, base, 'body');
    h.box(0, 0.54, 0, 0.66, 0.60, 0.56, pelo, 'body');
    h.pair(0.15, 0.10, -0.04, 0.20, 0.20, 0.40, base, 'body');
    h.pair(0.27, 0.24, -0.10, 0.14, 0.18, 0.30, base, 'body');
    h.pair(0.31, 0.42, 0, 0.12, 0.24, 0.44, base, 'body');

    // Coroa de 3 bolas de algodao distintas (maxY = 1.09) e tufo de queixo abaixo dos olhos.
    h.box(0, 0.92, -0.02, 0.26, 0.34, 0.40, pelo, 'head');
    h.pair(0.22, 0.88, -0.01, 0.24, 0.24, 0.38, pelo, 'head');
    h.box(0, 0.38, -0.25, 0.42, 0.20, 0.16, base, 'body');

    // Olhos ovais grandes ambar bem a frente em Z, livres de qualquer tufo.
    h.pair(0.155, 0.62, -0.29, 0.13, 0.20, 0.14, olho, 'head');
    h.pair(0.155, 0.63, -0.36, 0.06, 0.10, 0.12, pupila, 'head');

    // Duas folhas pontudas triangulares para fora e para cima alcancando maxX = +-0.45.
    h.pair(0.33, 0.62, -0.04, 0.18, 0.22, 0.22, folhaEsc, 'limb');
    h.pair(0.38, 0.73, -0.04, 0.14, 0.22, 0.18, folha, 'limb');
  },
};

// #547 Whimsicott — rosto marrom de duende com olhos dourados, mechas verdes e enorme afro de algodao.
const WHIMSICOTT: SpeciesArt = {
  build(h) {
    const tronco = '#9c7c50';
    const perna = '#8f7048';
    const rosto = '#a88458';
    const algodao = '#f6f2dc';
    const sombraAlgodao = '#e4dec4';
    const olho = '#f0a840';
    const boca = '#6c3838';
    const lingua = '#f4a0a0';
    const folha = '#68c068';

    // Perninhas curtas no chao (minY = 0), tronco marrom e bracinhos finos laterais.
    h.pair(0.12, 0.12, 0, 0.12, 0.24, 0.16, perna, 'limb');
    h.box(0, 0.34, 0.02, 0.32, 0.36, 0.30, tronco, 'body');
    h.box(0, 0.58, 0.02, 0.40, 0.30, 0.32, tronco, 'body');
    h.pair(0.21, 0.66, -0.04, 0.14, 0.28, 0.12, tronco, 'limb');

    // Enorme juba de algodao creme: massa posterior, coroa alta (maxY=1.68) e laterais largas.
    h.box(0, 1.02, 0.10, 0.86, 0.72, 0.40, sombraAlgodao, 'body');
    h.box(0, 1.50, 0.02, 0.44, 0.36, 0.44, algodao, 'body');
    h.pair(0.30, 1.44, 0.03, 0.34, 0.34, 0.42, algodao, 'body');
    h.pair(0.50, 1.20, 0.04, 0.34, 0.40, 0.40, algodao, 'body');
    h.pair(0.46, 0.86, 0.02, 0.40, 0.40, 0.44, sombraAlgodao, 'body');

    // Rosto marrom avancado em -Z na janela central aberta, franja recuada acima.
    h.box(0, 0.86, -0.18, 0.38, 0.40, 0.38, rosto, 'head');
    h.box(0, 1.14, -0.12, 0.42, 0.22, 0.26, algodao, 'body');
    h.pair(0.115, 0.91, -0.38, 0.08, 0.12, 0.14, olho, 'head');
    h.box(0, 0.77, -0.38, 0.18, 0.11, 0.14, boca, 'head');
    h.box(0, 0.745, -0.45, 0.11, 0.06, 0.12, lingua, 'head');

    // Longas mechas verdes laterais recuadas (nunca sobre os olhos) e tufos de bochecha/peito.
    h.pair(0.24, 0.90, -0.15, 0.16, 0.34, 0.20, folha, 'body');
    h.pair(0.23, 0.71, -0.14, 0.14, 0.18, 0.18, folha, 'body');
    h.pair(0.23, 0.62, -0.06, 0.22, 0.20, 0.24, algodao, 'body');
    h.box(0, 0.57, -0.20, 0.22, 0.18, 0.24, algodao, 'body');
  },
};


export const ART_B17: Readonly<Record<number, SpeciesArt>> = {
  527: WOOBAT,
  528: SWOOBAT,
  546: COTTONEE,
  547: WHIMSICOTT,
  529: DRILBUR,
  530: EXCADRILL,
};
