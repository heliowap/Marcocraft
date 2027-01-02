// Arte voxel autoral do lote B08. Y para cima, frente em -Z.
// Referências por espécie em /tmp/opencode/refs/<slug>.json.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #236 Tyrogue — bebê de luta marrom-rosado, de shorts azul-acinzentados com pernas
// separadas, pés largos no chão e braços flexionados com faixas claras nos punhos.
const TYROGUE: SpeciesArt = {
  build(h) {
    const pele = '#c98a72';
    const peleClara = '#d89b82';
    const peleSombra = '#b97a62';
    const shorts = '#5a6f9c';
    const pe = '#5e4032';
    const topete = '#6e4234';
    const olho = '#241e26';
    const branco = '#f5efe8';
    const boca = '#5e352e';
    const faixa = '#ece5da';

    h.box(0, 0.36, 0, 0.44, 0.14, 0.32, shorts, 'body');
    h.pair(0.12, 0.27, 0, 0.2, 0.14, 0.32, shorts, 'body');
    h.box(0, 0.49, 0, 0.38, 0.18, 0.28, pele, 'body');
    h.box(0, 0.53, -0.01, 0.4, 0.12, 0.3, peleClara, 'body');
    h.box(0, 0.6, -0.01, 0.24, 0.12, 0.24, peleSombra, 'body');

    h.pair(0.12, 0.18, 0, 0.14, 0.18, 0.2, pele, 'limb');
    h.pair(0.16, 0.07, -0.02, 0.24, 0.14, 0.32, pe, 'limb');

    h.pair(0.23, 0.5, 0, 0.16, 0.16, 0.2, pele, 'body');
    h.pair(0.27, 0.52, -0.12, 0.14, 0.14, 0.22, pele, 'body');
    h.pair(0.28, 0.54, -0.18, 0.14, 0.1, 0.08, faixa, 'body');
    h.pair(0.3, 0.55, -0.23, 0.12, 0.12, 0.12, peleClara, 'body');

    h.box(0, 0.67, -0.02, 0.48, 0.26, 0.4, pele, 'head');
    h.pair(0.24, 0.66, -0.01, 0.1, 0.1, 0.12, peleSombra, 'head');
    h.box(0, 0.8, 0, 0.18, 0.1, 0.18, topete, 'head');
    h.pair(0.12, 0.68, -0.22, 0.11, 0.12, 0.12, olho, 'head');
    h.pair(0.1, 0.7, -0.27, 0.05, 0.05, 0.08, branco, 'head');
    h.pair(0.12, 0.75, -0.22, 0.14, 0.06, 0.12, topete, 'head');
    h.box(0, 0.57, -0.22, 0.12, 0.05, 0.12, boca, 'head');
  },
};

// #237 Hitmontop — pião azul-ardoise com corpo esférico, coroa-anel horizontal de
// bordas pontiagudas e cone na cabeça, pernas-lâmina em A e mãos curtas.
const HITMONTOP: SpeciesArt = {
  build(h) {
    const azul = '#6b8fc4';
    const azulEsc = '#4f76ad';
    const azulCla = '#8fb2e0';
    const pele = '#d8b088';
    const olho = '#1e1c26';
    const branco = '#f4f6fb';

    h.box(0, 0.66, 0, 0.74, 0.5, 0.68, azul, 'body');
    h.box(0, 0.88, 0.02, 0.58, 0.22, 0.56, azulCla, 'body');
    h.box(0, 0.44, 0, 0.56, 0.2, 0.56, azulEsc, 'body');
    h.box(0, 0.56, 0, 0.78, 0.12, 0.72, azulEsc, 'body');

    h.pair(0.36, 0.68, 0, 0.2, 0.2, 0.24, azul, 'body');
    h.pair(0.46, 0.62, -0.05, 0.18, 0.18, 0.22, pele, 'body');

    h.box(0, 0.88, -0.14, 0.54, 0.3, 0.44, pele, 'head');
    h.pair(0.12, 0.86, -0.37, 0.12, 0.12, 0.12, olho, 'head');
    h.pair(0.1, 0.88, -0.42, 0.06, 0.06, 0.08, branco, 'head');
    h.pair(0.12, 0.92, -0.37, 0.14, 0.06, 0.12, azulEsc, 'head');
    h.box(0, 0.77, -0.37, 0.12, 0.06, 0.12, olho, 'head');

    // Anel-coroa horizontal de bordas pontiagudas em cruz octogonal + cone achatado.
    h.box(0, 1.04, 0, 1.1, 0.12, 0.72, azulEsc, 'head');
    h.box(0, 1.04, 0, 0.72, 0.12, 1.1, azulEsc, 'head');
    h.box(0, 1.08, 0, 0.92, 0.1, 0.92, azulCla, 'head');
    h.box(0, 1.18, 0, 0.8, 0.2, 0.8, azul, 'head');
    h.box(0, 1.3, 0, 0.56, 0.16, 0.56, azulCla, 'head');
    h.box(0, 1.39, 0, 0.26, 0.12, 0.26, azul, 'head');

    h.pair(0.24, 0.38, 0, 0.32, 0.24, 0.34, azulCla, 'limb');
    h.pair(0.33, 0.22, -0.01, 0.24, 0.24, 0.3, azul, 'limb');
    h.pair(0.4, 0.08, -0.02, 0.16, 0.16, 0.26, azulEsc, 'limb');
  },
};

// #239 Elekid — bebê elétrico amarelo com duas listras pretas (a inferior em
// zigue-zague), tomadas pretas de duas pontas paralelas em gancho na cabeça.
const ELEKID: SpeciesArt = {
  build(h) {
    const amarelo = '#f4d84e';
    const preto = '#1e1c22';
    const branco = '#f8f4e8';
    const boca = '#6e2434';

    h.box(0, 0.34, 0.01, 0.48, 0.28, 0.42, amarelo, 'body');
    h.box(0, 0.47, 0.01, 0.42, 0.14, 0.38, amarelo, 'body');
    h.box(0, 0.44, 0.01, 0.52, 0.08, 0.46, preto, 'body');
    h.pair(0.18, 0.32, 0, 0.16, 0.08, 0.44, preto, 'body');
    h.box(0, 0.29, 0, 0.3, 0.08, 0.44, preto, 'body');

    h.pair(0.27, 0.43, -0.01, 0.16, 0.12, 0.16, amarelo, 'body');
    h.pair(0.31, 0.42, -0.06, 0.1, 0.1, 0.12, preto, 'body');

    h.pair(0.12, 0.16, 0, 0.14, 0.2, 0.2, amarelo, 'limb');
    h.pair(0.13, 0.06, -0.03, 0.18, 0.12, 0.24, preto, 'limb');

    h.box(0, 0.6, 0, 0.5, 0.24, 0.44, amarelo, 'head');

    // Tomadas laterais: soquete preto na lateral da cabeça, duas pontas paralelas
    // pretas por lado e bico externo em gancho (topo maxY = 0,90).
    h.pair(0.25, 0.68, 0, 0.18, 0.12, 0.2, preto, 'head');
    h.pair(0.2, 0.79, 0, 0.06, 0.22, 0.1, preto, 'head');
    h.pair(0.3, 0.79, 0, 0.06, 0.22, 0.1, preto, 'head');
    h.pair(0.31, 0.87, 0, 0.1, 0.06, 0.1, preto, 'head');

    h.pair(0.11, 0.61, -0.22, 0.12, 0.14, 0.12, preto, 'head');
    h.pair(0.1, 0.64, -0.27, 0.06, 0.06, 0.08, branco, 'head');
    h.box(0, 0.52, -0.22, 0.14, 0.06, 0.12, boca, 'head');
  },
};

// #240 Magby — patinho de fogo vermelho-fogo com mancha de chama amarela em
// línguas na barriga, gola preta fina, bico pontiagudo projetado, chama única na
// coroa e cauda curta com chama na ponta.
const MAGBY: SpeciesArt = {
  build(h) {
    const vermelho = '#ea4936';
    const vermelhoEsc = '#c93426';
    const chama = '#f7c838';
    const laranja = '#f58828';
    const bico = '#e8c894';
    const bicoEsc = '#cfa870';
    const coleira = '#26222a';
    const iris = '#2f6fd0';
    const garra = '#f4efe4';

    h.box(0, 0.24, 0.02, 0.42, 0.24, 0.38, vermelho, 'body');
    h.box(0, 0.38, 0.01, 0.5, 0.24, 0.44, vermelho, 'body');
    h.box(0, 0.5, 0, 0.46, 0.1, 0.42, coleira, 'body');

    h.box(0, 0.27, -0.18, 0.3, 0.18, 0.12, chama, 'body');
    h.box(0, 0.38, -0.19, 0.12, 0.14, 0.1, chama, 'body');
    h.pair(0.1, 0.34, -0.19, 0.08, 0.1, 0.1, chama, 'body');

    h.pair(0.28, 0.4, -0.02, 0.16, 0.14, 0.18, vermelho, 'body');

    h.pair(0.13, 0.15, 0, 0.16, 0.2, 0.2, vermelho, 'limb');
    h.pair(0.14, 0.06, -0.03, 0.2, 0.12, 0.24, vermelhoEsc, 'limb');
    h.pair(0.14, 0.04, -0.13, 0.14, 0.08, 0.1, garra, 'limb');

    h.box(0, 0.34, 0.42, 0.18, 0.22, 0.18, laranja, 'tail');
    h.box(0, 0.27, 0.28, 0.2, 0.2, 0.24, vermelho, 'tail');
    h.box(0, 0.44, 0.44, 0.12, 0.12, 0.12, chama, 'tail');

    h.box(0, 0.62, -0.01, 0.46, 0.28, 0.42, vermelho, 'head');
    h.box(0, 0.58, -0.24, 0.24, 0.12, 0.2, bico, 'head');
    h.box(0, 0.57, -0.35, 0.14, 0.08, 0.12, bicoEsc, 'head');
    h.pair(0.13, 0.7, -0.22, 0.12, 0.1, 0.12, iris, 'head');
    h.pair(0.13, 0.74, -0.22, 0.14, 0.06, 0.12, vermelhoEsc, 'head');

    // Crista única de chama curva: base laranja e língua amarela inclinada (maxY = 0,90).
    h.box(0, 0.77, 0, 0.24, 0.12, 0.22, laranja, 'head');
    h.box(0.04, 0.82, 0.01, 0.16, 0.12, 0.16, laranja, 'head');
    h.box(0.08, 0.86, 0.02, 0.1, 0.08, 0.1, chama, 'head');
  },
};

// #223 Remoraid — peixe-canhão azul-petróleo alongado em -Z, boca circular
// escura em boca de canhão com aro claro saliente e interior recuado, olhos
// brancos laterais, listras dorsais escuras, nadadeira dorsal pontuda e cauda
// bifurcada azul-marinho aberta.
const REMORAID: SpeciesArt = {
  build(h) {
    const corpo = '#6f9aa8';
    const corpoClaro = '#86b2be';
    const barriga = '#c2d8d0';
    const listra = '#45747c';
    const nadadeira = '#5d87a0';
    const nadadeiraClara = '#7ea6ba';
    const cauda = '#3b5f82';
    const caudaClara = '#4f7ca2';
    const boca = '#1b2834';
    const labio = '#a8ccd2';
    const olhoBranco = '#f6fbf7';
    const pupila = '#16222e';

    h.box(0, 0.4, -0.24, 0.36, 0.3, 0.28, corpo, 'head');
    h.box(0, 0.4, 0.06, 0.34, 0.28, 0.46, corpo, 'body');
    h.box(0, 0.27, -0.02, 0.26, 0.12, 0.4, barriga, 'body');
    h.box(0, 0.4, 0.34, 0.22, 0.2, 0.16, corpoClaro, 'body');

    h.box(0, 0.38, -0.37, 0.12, 0.12, 0.12, boca, 'head');
    h.box(0, 0.46, -0.39, 0.24, 0.06, 0.14, labio, 'head');
    h.box(0, 0.3, -0.39, 0.24, 0.06, 0.14, labio, 'head');
    h.pair(0.09, 0.38, -0.39, 0.06, 0.1, 0.14, labio, 'head');

    h.pair(0.16, 0.46, -0.28, 0.12, 0.12, 0.14, olhoBranco, 'head');
    h.pair(0.2, 0.46, -0.28, 0.12, 0.06, 0.08, pupila, 'head');

    h.pair(0.15, 0.44, 0.06, 0.06, 0.1, 0.24, listra, 'body');
    h.box(0, 0.52, 0.1, 0.1, 0.06, 0.22, listra, 'body');

    h.box(0, 0.58, -0.02, 0.08, 0.24, 0.28, nadadeira, 'body');
    h.box(0, 0.69, 0.04, 0.06, 0.12, 0.18, nadadeiraClara, 'body');
    h.box(0, 0.68, 0.08, 0.1, 0.08, 0.12, nadadeiraClara, 'body');

    h.box(0, 0.19, 0.1, 0.08, 0.24, 0.2, nadadeira, 'body');
    h.box(0, 0.06, 0.11, 0.06, 0.12, 0.14, nadadeiraClara, 'body');
    h.pair(0.2, 0.32, -0.06, 0.15, 0.08, 0.2, nadadeiraClara, 'body');

    h.box(0, 0.4, 0.39, 0.12, 0.12, 0.16, cauda, 'tail');
    h.box(0, 0.51, 0.42, 0.08, 0.16, 0.14, cauda, 'tail');
    h.box(0, 0.29, 0.42, 0.08, 0.16, 0.14, cauda, 'tail');
    h.box(0, 0.6, 0.46, 0.06, 0.12, 0.1, caudaClara, 'tail');
    h.box(0, 0.2, 0.46, 0.06, 0.12, 0.1, caudaClara, 'tail');
  },
};

// #224 Octillery — polvo-canhão vermelho-escarlate de cabeça globosa alta,
// boca-funil grande saliente para -Z na parte alta da face, olhos grandes
// abaixo e ao lado dela, manchas amarelas acima dos olhos e tentáculos
// vermelhos curvados para cima com ventosas amarelas nas pontas.
const OCTILLERY: SpeciesArt = {
  build(h) {
    const vermelho = '#df5248';
    const vermelhoClaro = '#ec6858';
    const vermelhoEscuro = '#bf3d34';
    const amarelo = '#f7d250';
    const branco = '#f8f6f2';
    const preto = '#1b1216';

    h.box(0, 1.08, -0.02, 0.68, 0.48, 0.6, vermelho, 'head');
    h.box(0, 1.36, 0, 0.5, 0.18, 0.46, vermelhoClaro, 'head');
    h.pair(0.16, 1.36, -0.22, 0.12, 0.08, 0.1, amarelo, 'head');

    h.pair(0.2, 1.02, -0.28, 0.2, 0.22, 0.1, branco, 'head');
    h.pair(0.2, 1.01, -0.33, 0.12, 0.12, 0.1, preto, 'head');

    h.box(0, 1.21, -0.38, 0.24, 0.26, 0.22, vermelhoClaro, 'head');
    h.box(0, 1.21, -0.49, 0.14, 0.16, 0.12, preto, 'head');

    h.box(0, 0.74, -0.02, 0.42, 0.36, 0.38, vermelho, 'body');
    h.box(0, 0.46, 0, 0.62, 0.34, 0.54, vermelhoEscuro, 'body');

    h.pair(0.22, 0.21, -0.32, 0.22, 0.42, 0.22, vermelho, 'limb');
    h.pair(0.22, 0.08, -0.4, 0.12, 0.1, 0.1, amarelo, 'limb');

    h.pair(0.38, 0.22, -0.14, 0.24, 0.26, 0.22, vermelho, 'body');
    h.pair(0.4, 0.36, -0.14, 0.12, 0.14, 0.12, amarelo, 'body');
    h.pair(0.36, 0.2, 0.22, 0.26, 0.26, 0.24, vermelho, 'body');
    h.pair(0.38, 0.35, 0.22, 0.12, 0.14, 0.12, amarelo, 'body');
    h.pair(0.14, 0.22, 0.38, 0.22, 0.24, 0.22, vermelho, 'body');
    h.pair(0.14, 0.34, 0.38, 0.12, 0.14, 0.12, amarelo, 'body');
  },
};

// #231 Phanpy — elefantinho bebê azul-celeste, orelhas grandes arredondadas com
// manchas coral-avermelhadas embaixo (arte oficial e ícone), tromba curta azul
// estendida para frente (-Z) abaixo dos olhos com narina escura, patas azuis
// com pés creme e cauda curta com ponta coral.
const PHANPY: SpeciesArt = {
  build(h) {
    const azul = '#8cd5de';
    const azulClaro = '#a4dfe4';
    const azulSombra = '#7bbcc4';
    const coral = '#e26649';
    const creme = '#f0ead6';
    const preto = '#121a1c';
    const boca = '#d85858';
    const focinho = '#4f7e8a';

    // Quatro patas azuis com patas inferiores creme (minY = 0 exato, 2 clusters LDM/RDM).
    h.pair(0.2, 0.18, -0.2, 0.16, 0.32, 0.16, azul, 'limb');
    h.pair(0.2, 0.06, -0.2, 0.18, 0.12, 0.2, creme, 'limb');
    h.pair(0.2, 0.18, 0.22, 0.16, 0.32, 0.16, azulSombra, 'limb');
    h.pair(0.2, 0.06, 0.22, 0.18, 0.12, 0.2, creme, 'limb');

    // Tronco arredondado azul-celeste (largura total ±0,375 vem do corpo/tronco).
    h.box(0, 0.48, 0.04, 0.75, 0.26, 0.44, azul, 'body');
    h.box(0, 0.46, 0.02, 0.46, 0.36, 0.52, azul, 'body');
    h.box(0, 0.62, 0.02, 0.4, 0.12, 0.44, azulClaro, 'body');
    h.box(0, 0.28, 0.02, 0.34, 0.08, 0.4, azulSombra, 'body');

    // Cabeça arredondada (face em z = -0,40) e bochechas/lado.
    h.box(0, 0.72, -0.22, 0.48, 0.36, 0.36, azul, 'head');          // face zFront = -0,40
    h.box(0, 0.88, -0.20, 0.36, 0.14, 0.28, azulClaro, 'head');

    // Orelhas GRANDES azuis saindo das laterais da cabeça com GRANDES MANCHAS CORAIS
    // projetadas à frente da face (zFront ≈ -0,43 — visíveis de frente, não escondidas!):
    h.pair(0.29, 0.78, -0.18, 0.16, 0.34, 0.26, azulClaro, 'head');
    h.pair(0.27, 0.78, -0.34, 0.16, 0.20, 0.16, coral, 'head');    // placa coral na face externa da orelha (zFront=-0,42 < cabeça -0,40 → visível de frente!)

    // Olhinhos pretos pequenos (NÃO brilho branco gigante que vira olho branco!) + sorriso aberto:
    h.pair(0.11, 0.76, -0.40, 0.06, 0.09, 0.08, preto, 'head');      // olho preto oval (frente -0,44)
    h.pair(0.10, 0.79, -0.43, 0.022, 0.024, 0.06, '#ffffff', 'head');// pontinho de luz minúsculo (frente -0,46)
    h.box(0, 0.64, -0.40, 0.14, 0.06, 0.08, boca, 'head');           // boca aberta rosa curva

    // Tromba grossa azul projetada para baixo e para a frente (-Z) abaixo da boca:
    h.box(0, 0.52, -0.42, 0.18, 0.16, 0.20, azul, 'head');           // tromba 1 y 0,44..0,60 (frente -0,52)
    h.box(0, 0.50, -0.54, 0.16, 0.14, 0.14, azulSombra, 'head');     // tromba 2 y 0,43..0,57 (frente -0,61)
    h.box(0, 0.50, -0.60, 0.12, 0.10, 0.08, focinho, 'head');        // ponta da tromba (frente -0,64)

    // Cauda curta com ponta coral.
    h.box(0, 0.48, 0.3, 0.1, 0.1, 0.18, azul, 'tail');
    h.box(0, 0.5, 0.38, 0.08, 0.08, 0.14, coral, 'tail');
  },
};
const DONPHAN: SpeciesArt = {
  build(h) {
    const peleClara = '#bccad6';
    const pata = '#6a747e';
    const carapaca = '#3c414a';
    const carapacaEscura = '#2f343c';
    const carapacaClara = '#4d535e';
    const sulco = '#87919d';
    const unha = '#d8e0e4';
    const marfim = '#f2f5ee';
    const marfimLuz = '#fbfcf6';
    const preto = '#1a1a20';

    h.pair(0.36, 0.34, -0.34, 0.30, 0.56, 0.30, peleClara, 'limb');   // canelas frontais cinza-claras (y 0,06..0,62)
    h.pair(0.36, 0.06, -0.35, 0.32, 0.12, 0.32, pata, 'limb');        // casco/pé cinza-escuro minY=0 EXATO
    h.pair(0.36, 0.34, 0.4, 0.30, 0.56, 0.30, peleClara, 'limb');     // canelas traseiras cinza-claras
    h.pair(0.36, 0.06, 0.39, 0.32, 0.12, 0.32, pata, 'limb');

    h.box(0, 0.96, 0.16, 0.88, 0.68, 1.32, peleClara, 'body');
    h.pair(0.51, 1.32, 0.14, 0.43, 0.5, 1.32, carapaca, 'body');
    h.box(0, 1.68, 0.14, 0.72, 0.34, 1.24, carapacaClara, 'body');

    h.box(0, 1.06, -0.44, 0.66, 0.52, 0.46, peleClara, 'head');
    h.box(0, 1.36, -0.5, 0.96, 0.22, 0.56, carapaca, 'head');
    h.pair(0.52, 1.22, -0.32, 0.22, 0.22, 0.44, carapacaEscura, 'head');

    h.pair(0.2, 1.1, -0.64, 0.12, 0.1, 0.08, preto, 'head');
    h.pair(0.2, 1.18, -0.64, 0.16, 0.08, 0.1, carapacaEscura, 'head');

    // Tromba grossa cinza-clara segmentada com faixas escuras nos sulcos (não preta inteira!):
    h.box(0, 1.08, -0.68, 0.26, 0.42, 0.26, peleClara, 'head');
    h.box(0, 1.12, -0.80, 0.20, 0.07, 0.06, carapacaClara, 'head');
    h.box(0, 0.98, -0.80, 0.20, 0.06, 0.06, carapacaClara, 'head');
    h.box(0, 0.75, -0.74, 0.22, 0.38, 0.24, peleClara, 'head');
    h.box(0, 0.62, -0.74, 0.23, 0.06, 0.25, carapacaClara, 'head');

    h.pair(0.32, 0.82, -0.66, 0.20, 0.16, 0.20, marfim, 'head');      // raiz das presas na lateral da tromba (frente -0,76 < cabeça -0,67!)
    h.pair(0.46, 0.94, -0.68, 0.20, 0.12, 0.16, marfimLuz, 'head');   // pontas das presas curvando para cima e fora (x até 0,56)

    h.box(0, 1.12, 0.88, 0.14, 0.14, 0.28, carapaca, 'tail');
  },
};

export const ART_B08: Readonly<Record<number, SpeciesArt>> = {
  // Swinub: cúpula baixa rajada e focinho rente ao chão.
  220: {
    build(h) {
      const pelo = '#ad866b';
      const dorso = '#bd997e';
      const barra = '#987157';
      const listra = '#674332';
      const focinho = '#d4858e';
      const traco = '#503139';

      h.box(0, 0.267, 0.035, 0.86, 0.35, 1.15, pelo, 'body');
      h.box(0, 0.438, 0.023, 0.82, 0.351, 1.06, pelo, 'body');
      h.box(0, 0.592, 0.06, 0.69, 0.26, 0.81, dorso, 'body');
      h.box(0, 0.71, 0.105, 0.49, 0.15, 0.63, dorso, 'body');
      h.box(0, 0.164, 0.133, 0.70, 0.17, 1.22, barra, 'body');

      // Três listras atravessam o dorso e descem em degraus pelos flancos.
      for (const z of [-0.145, 0.055, 0.265]) {
        h.box(0, 0.78, z, 0.50, 0.034, 0.088, listra, 'body');
        h.pair(0.281, 0.722, z + 0.029, 0.135, 0.114, 0.112, listra, 'body');
        h.pair(0.377, 0.593, z + 0.071, 0.115, 0.18, 0.127, listra, 'body');
      }

      h.box(0, 0.31, -0.50, 0.62, 0.352, 0.262, pelo, 'head');
      h.box(0, 0.223, -0.639, 0.32, 0.172, 0.146, focinho, 'head');
      h.pair(0.079, 0.236, -0.715, 0.027, 0.059, 0.025, traco, 'head');
      h.pair(0.177, 0.383, -0.629, 0.147, 0.035, 0.038, traco, 'head');

      h.pair(0.246, 0.095, -0.424, 0.183, 0.19, 0.237, barra, 'limb');
      h.pair(0.245, 0.095, 0.388, 0.19, 0.19, 0.258, barra, 'limb');
    },
  },

  // Piloswine: capuz inclinado, franja irregular e presas curtas sob o pelo.
  221: {
    build(h) {
      const pelo = '#a88268';
      const dorso = '#b08a70';
      const franja = '#a27a61';
      const barra = '#916c55';
      const focinho = '#d88c8d';
      const narina = '#683d41';
      const marfim = '#e9e1d4';
      const casco = '#6e5141';

      h.box(0, 0.794, 0.215, 1.046, 1.19, 1.12, pelo, 'body');
      h.box(0, 1.284, 0.184, 0.97, 0.69, 1.02, pelo, 'body');
      h.box(0, 1.578, 0.196, 0.79, 0.42, 0.808, dorso, 'body');
      h.box(0, 1.75, 0.219, 0.534, 0.197, 0.571, dorso, 'body');
      h.box(0, 0.285, 0.14, 1.015, 0.321, 1.35, barra, 'body');
      h.box(-0.15, 0.194, 0.65, 0.64, 0.171, 0.511, barra, 'body');

      // Cada faixa avança em -Z ao descer do alto do capuz.
      h.box(0, 1.351, -0.293, 0.74, 0.439, 0.636, pelo, 'head');
      h.box(0, 1.044, -0.378, 0.932, 0.583, 0.639, pelo, 'head');
      h.box(0, 0.681, -0.435, 1.099, 0.438, 0.697, franja, 'head');
      h.box(-0.454, 0.389, -0.522, 0.254, 0.486, 0.555, franja, 'head');
      h.box(-0.235, 0.489, -0.703, 0.19, 0.271, 0.259, franja, 'head');
      h.box(0.032, 0.536, -0.744, 0.236, 0.276, 0.255, franja, 'head');
      h.box(0.421, 0.418, -0.564, 0.261, 0.441, 0.481, franja, 'head');

      // O focinho fica atrás da aba. As presas fazem um U curto junto ao chão.
      h.box(0, 0.267, -0.65, 0.341, 0.183, 0.217, focinho, 'head');
      h.pair(0.078, 0.268, -0.755, 0.033, 0.052, 0.027, narina, 'head');
      h.pair(0.272, 0.262, -0.621, 0.17, 0.203, 0.18, marfim, 'head');
      h.pair(0.291, 0.151, -0.716, 0.171, 0.156, 0.223, marfim, 'head');
      h.pair(0.317, 0.217, -0.813, 0.081, 0.184, 0.097, marfim, 'head');

      // As pontas dos cascos mal saem da bainha; cada casco segue sua perna.
      h.pair(0.299, 0.189, -0.363, 0.23, 0.325, 0.294, barra, 'limb');
      h.pair(0.299, 0.041, -0.398, 0.207, 0.082, 0.24, casco, 'limb');
      h.pair(0.318, 0.189, 0.535, 0.238, 0.325, 0.283, barra, 'limb');
      h.pair(0.318, 0.041, 0.507, 0.214, 0.082, 0.223, casco, 'limb');
    },
  },

  // Skarmory: bico de lança e primárias carmesim sob as lâminas de aço.
  227: {
    build(h) {
      const aco = '#c9d2e6';
      const placa = '#9ca7be';
      const junta = '#68718e';
      const pena = '#ab3e42';
      const olho = '#e9c453';
      const pupila = '#282939';

      h.box(0, 0.79, 0.08, 0.75, 0.66, 0.77, aco, 'body', { name: 'tronco' });
      h.box(0, 0.65, -0.02, 0.61, 0.44, 0.65, placa, 'body');
      h.box(0, 1.08, -0.27, 0.41, 0.46, 0.42, junta, 'body');
      h.box(0, 1.33, -0.43, 0.30, 0.32, 0.36, placa, 'body');

      h.box(0, 1.57, -0.58, 0.38, 0.31, 0.37, aco, 'head', { name: 'cabeca' });
      h.box(...h.at('cabeca.front', 0, -0.02, -0.10), 0.30, 0.16, 0.35, aco, 'head');
      h.box(...h.at('cabeca.front', 0, -0.06, -0.30), 0.16, 0.09, 0.18, placa, 'head');
      h.box(...h.at('cabeca.top', 0, 0.05, 0.09), 0.23, 0.22, 0.24, aco, 'head');
      h.box(...h.at('cabeca.top', 0, 0.19, 0.16), 0.12, 0.16, 0.15, aco, 'head');
      h.pair(0.18, 1.61, -0.74, 0.10, 0.092, 0.10, olho, 'head');
      h.pair(0.199, 1.611, -0.781, 0.043, 0.054, 0.035, pupila, 'head');

      h.pair(0.48, 1.07, 0.13, 0.57, 0.31, 0.48, placa, 'wing');
      h.pair(0.74, 1.04, 0.40, 0.79, 0.19, 0.36, '#873539', 'wing');
      h.pair(1.01, 1.20, 0.46, 0.87, 0.22, 0.40, pena, 'wing');
      h.pair(1.16, 1.38, 0.42, 0.97, 0.20, 0.40, pena, 'wing');
      h.pair(1.18, 1.55, 0.33, 1.07, 0.19, 0.42, aco, 'wing');

      h.pair(0.23, 0.43, 0.17, 0.15, 0.37, 0.21, junta, 'limb');
      h.pair(0.25, 0.26, 0.12, 0.22, 0.13, 0.31, pupila, 'limb');
      h.box(...h.at('tronco.back', 0, -0.10, 0.08), 0.23, 0.25, 0.35, junta, 'tail');
      h.box(0, 0.82, 0.76, 0.17, 0.25, 0.22, junta, 'tail');
      h.box(0, 0.99, 0.84, 0.10, 0.23, 0.15, junta, 'tail');
    },
  },

  // Houndour: focinho rombo ferrugem, testa óssea e duas faixas no dorso.
  228: {
    build(h) {
      const pelo = '#4d4947';
      const pata = '#423f3e';
      const ferrugem = '#d5844e';
      const osso = '#d6d2d2';
      const ouvido = '#353130';
      const olho = '#eee8de';
      const nariz = '#262324';

      h.box(0, 0.74, 0.12, 0.67, 0.50, 1.14, pelo, 'body');
      h.box(0, 0.55, 0.07, 0.51, 0.24, 0.85, ferrugem, 'body');
      h.box(0, 0.93, -0.39, 0.57, 0.73, 0.50, pelo, 'body');

      h.box(0, 1.22, -0.49, 0.62, 0.44, 0.51, pelo, 'head');
      h.box(0, 1.08, -0.76, 0.51, 0.26, 0.45, ferrugem, 'head');
      h.box(0, 1.14, -0.97, 0.20, 0.10, 0.10, nariz, 'head');
      h.pair(0.242, 1.244, -0.728, 0.17, 0.085, 0.11, olho, 'head');
      h.box(0, 1.38, -0.676, 0.49, 0.20, 0.22, osso, 'head');
      h.box(0, 1.406, -0.783, 0.22, 0.096, 0.045, ouvido, 'head');
      h.pair(0.27, 1.39, -0.30, 0.25, 0.21, 0.29, pelo, 'head');
      h.pair(0.35, 1.54, -0.19, 0.12, 0.21, 0.19, ouvido, 'head');

      h.box(0, 0.91, 0.02, 0.74, 0.26, 0.16, osso, 'body');
      h.box(0, 0.90, 0.32, 0.73, 0.26, 0.15, osso, 'body');

      // Cada faixa e pata gira no mesmo pivô da perna, por lado e fila.
      h.pair(0.24, 0.33, -0.37, 0.24, 0.57, 0.28, pelo, 'limb');
      h.pair(0.27, 0.34, 0.49, 0.25, 0.58, 0.34, pelo, 'limb');
      h.pair(0.24, 0.16, -0.37, 0.29, 0.13, 0.29, osso, 'limb');
      h.pair(0.27, 0.16, 0.49, 0.30, 0.13, 0.30, osso, 'limb');
      h.pair(0.24, 0.065, -0.43, 0.28, 0.13, 0.35, pata, 'limb');
      h.pair(0.27, 0.065, 0.43, 0.29, 0.13, 0.34, pata, 'limb');
      h.box(0, 0.81, 0.74, 0.24, 0.23, 0.32, pelo, 'tail');
      h.box(0, 0.93, 0.93, 0.16, 0.16, 0.20, pata, 'tail');
    },
  },

  // Houndoom: chifres recurvados, três costelas e cauda fina em seta.
  229: {
    build(h) {
      const pelo = '#4d4748';
      const ferrugem = '#d47f50';
      const osso = '#c9c4bd';
      const ossoClaro = '#dfd6cd';
      const olho = '#e4a397';
      const ponta = '#30292d';

      h.box(0, 0.97, 0.13, 0.79, 0.60, 1.27, pelo, 'body');
      h.box(0, 0.71, 0.08, 0.66, 0.23, 0.91, ferrugem, 'body');
      h.box(0, 1.22, -0.45, 0.63, 0.88, 0.60, pelo, 'body');

      h.box(0, 1.61, -0.55, 0.58, 0.49, 0.56, pelo, 'head');
      h.box(0, 1.47, -0.90, 0.31, 0.22, 0.40, ferrugem, 'head');
      h.pair(0.215, 1.61, -0.814, 0.16, 0.084, 0.105, olho, 'head');

      h.pair(0.31, 1.76, -0.41, 0.26, 0.19, 0.30, osso, 'head');
      h.pair(0.45, 1.86, -0.31, 0.26, 0.19, 0.28, ossoClaro, 'head');
      h.pair(0.55, 1.70, -0.20, 0.14, 0.32, 0.17, osso, 'head');

      h.box(0, 1.12, -0.54, 0.70, 0.23, 0.52, osso, 'body');
      h.box(0, 1.01, -0.78, 0.18, 0.24, 0.16, ossoClaro, 'body');
      h.box(0, 1.16, -0.04, 0.84, 0.30, 0.125, osso, 'body');
      h.box(0, 1.16, 0.20, 0.85, 0.30, 0.125, osso, 'body');
      h.box(0, 1.14, 0.44, 0.84, 0.29, 0.125, osso, 'body');

      h.pair(0.29, 0.46, -0.45, 0.25, 0.92, 0.35, pelo, 'limb');
      h.pair(0.32, 0.47, 0.54, 0.27, 0.94, 0.39, pelo, 'limb');
      h.pair(0.29, 0.21, -0.45, 0.32, 0.17, 0.40, osso, 'limb');
      h.pair(0.32, 0.21, 0.54, 0.32, 0.17, 0.44, osso, 'limb');

      // A ponta volta para a frente acima da base, deixando vão na silhueta.
      h.box(0, 1.07, 0.98, 0.11, 0.10, 0.52, ponta, 'tail');
      h.box(0, 1.28, 1.21, 0.10, 0.46, 0.11, ponta, 'tail');
      h.box(0, 1.48, 0.97, 0.09, 0.09, 0.51, ponta, 'tail');
      h.box(0, 1.43, 0.71, 0.22, 0.19, 0.22, ponta, 'tail');
    },
  },

  // Porygon2: volumes arredondados em degraus, pescoço curvo e pés ovais.
  233: {
    build(h) {
      const coral = '#d65f75';
      const pescoco = '#c8546d';
      const azul = '#6eb4cf';
      const azulEscuro = '#5598b7';
      const branco = '#f3eee9';
      const pupila = '#29232c';

      h.box(0, 0.463, 0.176, 0.846, 0.408, 0.924, coral, 'body');
      h.box(0, 0.608, 0.142, 0.702, 0.351, 0.818, coral, 'body');
      h.box(0, 0.766, 0.095, 0.534, 0.163, 0.628, coral, 'body');
      h.box(0, 0.333, -0.157, 0.68, 0.234, 0.352, azulEscuro, 'body');
      h.box(0, 0.246, 0.025, 0.564, 0.181, 0.648, azulEscuro, 'body');
      h.box(0, 0.857, -0.123, 0.338, 0.298, 0.414, coral, 'body');
      h.box(0, 1.01, -0.229, 0.256, 0.332, 0.337, pescoco, 'body');

      h.box(0, 1.301, -0.343, 0.663, 0.432, 0.592, coral, 'head');
      h.box(0, 1.5, -0.342, 0.575, 0.227, 0.514, coral, 'head');
      h.box(0, 1.595, -0.331, 0.43, 0.124, 0.403, coral, 'head');
      h.box(0, 1.142, -0.361, 0.491, 0.218, 0.491, coral, 'head');
      h.pair(0.272, 1.373, -0.558, 0.133, 0.241, 0.208, branco, 'head');
      h.pair(0.274, 1.373, -0.573, 0.151, 0.183, 0.2, branco, 'head');
      h.pair(0.291, 1.365, -0.644, 0.073, 0.132, 0.079, pupila, 'head');

      h.box(0, 1.225, -0.648, 0.454, 0.193, 0.257, azul, 'head');
      h.box(0, 1.189, -0.791, 0.485, 0.139, 0.231, azul, 'head');
      h.box(0, 1.159, -0.921, 0.355, 0.102, 0.101, azul, 'head');

      h.pair(0.432, 0.233, 0.174, 0.31, 0.339, 0.456, azul, 'limb');
      h.pair(0.426, 0.12, 0.174, 0.235, 0.24, 0.332, azul, 'limb');

      h.box(0, 0.695, 0.496, 0.17, 0.272, 0.228, azulEscuro, 'tail');
      h.box(0, 0.868, 0.583, 0.207, 0.212, 0.203, azulEscuro, 'tail');
      h.box(0, 1.048, 0.665, 0.28, 0.305, 0.259, azul, 'tail');
      h.box(0, 1.235, 0.727, 0.272, 0.257, 0.236, azul, 'tail');
      h.box(0, 1.392, 0.77, 0.151, 0.13, 0.128, azul, 'tail');
    },
  },

  // Raikou: felino listrado, presas de sabre e cauda azul em raio.
  243: {
    build(h) {
      const ouro = '#e9bd50';
      const juba = '#dedce6';
      const marfim = '#f2e9ca';
      const listra = '#343136';
      const iris = '#c74f53';
      const azul = '#8ed0e0';
      const nuvem = '#a77e9a';
      const nuvemClara = '#bd92ad';

      h.box(0, 1.03, 0.13, 0.88, 0.71, 1.53, ouro, 'body');
      h.box(0, 1.05, -0.56, 0.62, 0.76, 0.55, juba, 'body');

      // A crista de tempestade cresce para trás, deixando a face livre.
      h.box(0, 1.45, 0.14, 0.91, 0.27, 1.44, nuvem, 'body');
      h.box(0, 1.68, 0.52, 0.82, 0.36, 0.74, nuvem, 'body');
      h.box(0.06, 1.94, 0.60, 0.49, 0.36, 0.45, nuvemClara, 'body');

      h.box(0, 1.53, -0.63, 0.90, 0.50, 0.61, juba, 'head');
      h.box(0, 1.78, -0.71, 0.79, 0.24, 0.48, listra, 'head');
      h.pair(0.31, 1.634, -0.929, 0.145, 0.106, 0.129, iris, 'head');
      h.box(0, 1.47, -0.91, 1.13, 0.17, 0.25, azul, 'head');
      h.box(0, 1.40, -1.015, 0.47, 0.21, 0.27, azul, 'head');
      h.pair(0.224, 1.19, -1.039, 0.126, 0.43, 0.153, marfim, 'head');

      // Mancha e garra seguem juntas com cada perna durante a passada.
      h.pair(0.31, 0.58, -0.46, 0.36, 1.16, 0.38, ouro, 'limb');
      h.pair(0.33, 0.59, 0.59, 0.38, 1.18, 0.43, ouro, 'limb');
      h.pair(0.31, 0.08, -0.62, 0.32, 0.16, 0.30, marfim, 'limb');
      h.pair(0.33, 0.08, 0.43, 0.34, 0.16, 0.30, marfim, 'limb');
      h.pair(0.46, 0.77, -0.48, 0.15, 0.45, 0.16, listra, 'limb');
      h.pair(0.48, 0.76, 0.62, 0.15, 0.31, 0.32, listra, 'limb');

      h.box(0, 1.03, 0.99, 0.17, 0.14, 0.34, azul, 'tail');
      h.box(0.09, 0.91, 1.18, 0.17, 0.28, 0.27, azul, 'tail');
      h.box(0.18, 1.40, 1.30, 0.15, 1.13, 0.14, azul, 'tail');
      h.box(0.26, 1.92, 1.46, 0.16, 0.13, 0.42, azul, 'tail');
      h.box(0.33, 1.72, 1.64, 0.22, 0.47, 0.17, azul, 'tail');
    },
  },

  // Entei: peito de leão, coroa dourada e lâminas de aço sobre o dorso.
  244: {
    build(h) {
      const pelo = '#9b6039';
      const juba = '#80512f';
      const peito = '#e2ce99';
      const mascara = '#aa3e36';
      const ouro = '#ecc65b';
      const focinho = '#c9d0ce';
      const olho = '#f2e8dd';
      const aro = '#3d3c42';
      const aco = '#8998a8';
      const fumaca = '#bfc8b9';

      h.box(0, 1.12, 0.13, 0.94, 0.72, 1.56, pelo, 'body');
      h.box(0, 1.31, -0.50, 1.08, 1.05, 0.73, juba, 'body');
      h.box(0, 1.17, -0.84, 0.49, 0.78, 0.24, peito, 'body');

      h.box(0, 1.79, -0.78, 1.00, 0.39, 0.48, mascara, 'head');
      h.box(0, 1.904, -1.021, 0.78, 0.073, 0.12, olho, 'head');
      h.box(0, 1.77, -1.075, 0.58, 0.29, 0.31, focinho, 'head');
      h.pair(0.226, 1.55, -1.114, 0.14, 0.25, 0.23, focinho, 'head');
      h.box(0, 1.993, -1.008, 0.72, 0.172, 0.26, ouro, 'head');
      h.pair(0.32, 2.141, -0.87, 0.23, 0.23, 0.34, ouro, 'head');

      // Lâminas laterais sobem e recuam, em vez de formar uma crista central.
      h.pair(0.42, 1.52, 0.13, 0.36, 0.28, 0.66, aco, 'body');
      h.pair(0.60, 1.75, 0.44, 0.24, 0.24, 0.66, aco, 'body');
      h.box(0, 1.68, -0.14, 0.55, 0.32, 0.40, fumaca, 'body');
      h.box(0, 1.13, 0.97, 0.39, 0.33, 0.49, fumaca, 'tail');
      h.box(0, 1.33, 1.17, 0.25, 0.24, 0.28, fumaca, 'tail');

      // Aro e dedos giram junto da perna; os ombros e o quadril cobrem o pivô.
      h.pair(0.35, 0.61, -0.53, 0.32, 1.17, 0.38, pelo, 'limb');
      h.pair(0.34, 0.61, 0.60, 0.33, 1.17, 0.45, juba, 'limb');
      h.pair(0.35, 0.35, -0.53, 0.37, 0.14, 0.43, aro, 'limb');
      h.pair(0.34, 0.35, 0.60, 0.38, 0.14, 0.47, aro, 'limb');
      h.pair(0.35, 0.09, -0.64, 0.35, 0.18, 0.42, focinho, 'limb');
      h.pair(0.34, 0.09, 0.53, 0.35, 0.18, 0.41, aco, 'limb');
    },
  },

  // Suicune: quadrúpede esguio, cristal azul e duas fitas brancas separadas.
  245: {
    build(h) {
      const azul = '#70b5bf';
      const cristal = '#3d8d9f';
      const aresta = '#61adb8';
      const juba = '#876b97';
      const jubaClara = '#a482ab';
      const branco = '#e5eee0';
      const olho = '#a95259';

      h.box(0, 1.13, 0.18, 0.65, 0.51, 1.31, azul, 'body');
      h.box(0, 1.31, -0.44, 0.48, 0.72, 0.54, azul, 'body');
      h.box(0, 1.21, -0.66, 0.39, 0.57, 0.22, branco, 'body');

      // A juba ondula no perfil e se projeta atrás do tronco.
      h.box(0, 1.62, -0.22, 0.57, 0.40, 0.84, juba, 'body');
      h.box(0, 1.80, 0.11, 0.59, 0.40, 0.64, jubaClara, 'body');
      h.box(0, 1.83, 0.70, 0.40, 0.27, 0.77, juba, 'body');

      h.box(0, 1.61, -0.69, 0.43, 0.37, 0.48, azul, 'head');
      h.box(0, 1.50, -0.93, 0.31, 0.16, 0.29, branco, 'head');
      h.box(0, 1.64, -0.85, 0.46, 0.069, 0.14, olho, 'head');
      h.box(0, 1.77, -0.94, 0.19, 0.31, 0.28, cristal, 'head');
      h.box(0, 1.99, -0.81, 0.40, 0.30, 0.27, cristal, 'head');
      h.box(0, 2.23, -0.70, 0.18, 0.24, 0.18, aresta, 'head');

      // Duas marcas em cada flanco, independentes das fitas.
      h.pair(0.312, 1.11, -0.19, 0.08, 0.17, 0.19, branco, 'body');
      h.pair(0.314, 1.19, 0.42, 0.08, 0.15, 0.19, branco, 'body');

      // As fitas partem do quadril e passam à frente dele sem cobrir as manchas.
      h.pair(0.42, 1.25, 0.69, 0.29, 0.10, 0.28, branco, 'body');
      h.pair(0.55, 1.37, 0.71, 0.11, 0.28, 0.42, branco, 'body');
      h.pair(0.60, 1.51, 0.22, 0.10, 0.10, 0.80, branco, 'body');
      h.pair(0.64, 1.40, -0.36, 0.09, 0.17, 0.59, branco, 'body');

      h.pair(0.23, 0.603, -0.48, 0.21, 1.16, 0.27, azul, 'limb');
      h.pair(0.236, 0.60, 0.62, 0.23, 1.20, 0.30, azul, 'limb');
      h.pair(0.23, 0.07, -0.55, 0.23, 0.14, 0.29, azul, 'limb');
    },
  },

  // Larvitar: filhote compacto, um chifre alto e losango vermelho no peito.
  246: {
    build(h) {
      const verde = '#9da879';
      const testa = '#acb78a';
      const musgo = '#828e65';
      const peito = '#a93e35';
      const sombraVermelha = '#91342f';
      const escuro = '#393735';
      const marfim = '#e9ebe2';
      const iris = '#a84138';

      h.box(0, 0.36, 0.05, 0.68, 0.53, 0.56, verde, 'body');
      h.box(0, 0.59, 0.01, 0.58, 0.43, 0.53, verde, 'body');
      h.box(0, 0.84, -0.07, 0.59, 0.43, 0.55, verde, 'head');
      h.box(0, 0.81, -0.32, 0.46, 0.23, 0.24, testa, 'head');
      h.box(0, 1.035, -0.04, 0.29, 0.28, 0.33, testa, 'head');
      h.box(0, 1.21, -0.01, 0.20, 0.28, 0.23, verde, 'head');
      h.box(0, 1.39, 0.01, 0.11, 0.18, 0.13, testa, 'head');

      h.pair(0.24, 0.83, -0.31, 0.20, 0.115, 0.13, escuro, 'head');
      h.pair(0.246, 0.843, -0.363, 0.155, 0.082, 0.068, marfim, 'head');
      h.pair(0.248, 0.85, -0.39, 0.068, 0.077, 0.034, iris, 'head');
      h.pair(0.248, 0.749, -0.347, 0.075, 0.12, 0.077, escuro, 'head');

      h.box(0, 0.51, -0.276, 0.14, 0.17, 0.11, peito, 'body');
      h.box(0, 0.40, -0.249, 0.27, 0.14, 0.17, peito, 'body');
      h.box(0, 0.28, -0.236, 0.15, 0.15, 0.15, sombraVermelha, 'body');
      h.pair(0.27, 0.37, -0.216, 0.14, 0.13, 0.095, escuro, 'body');

      h.pair(0.34, 0.655, -0.105, 0.28, 0.15, 0.23, verde, 'limb');
      h.pair(0.26, 0.205, 0.02, 0.30, 0.41, 0.38, musgo, 'limb');
      h.pair(0.26, 0.057, -0.173, 0.21, 0.114, 0.17, marfim, 'limb');
      h.box(0, 0.32, 0.31, 0.35, 0.27, 0.35, musgo, 'tail');
      h.box(0, 0.30, 0.51, 0.27, 0.14, 0.23, verde, 'tail');
      h.box(0, 0.43, 0.42, 0.23, 0.14, 0.23, verde, 'tail');
      h.box(0, 0.20, 0.42, 0.20, 0.13, 0.19, musgo, 'tail');
    },
  },

  // Pupitar: crisálida azul-cinza segmentada, sem membros e com coroa de espinhos.
  247: {
    build(h) {
      const casco = '#9aa5c0';
      const aresta = '#b4c0d8';
      const sombra = '#78839f';
      const junta = '#69758f';
      const cavidade = '#242531';
      const branco = '#f2eee5';
      const iris = '#ad4053';

      h.box(0, 0.135, 0.16, 0.29, 0.27, 0.37, sombra, 'body');
      h.box(0, 0.30, 0.11, 0.46, 0.25, 0.45, casco, 'body');
      h.box(0, 0.40, 0.07, 0.53, 0.10, 0.54, junta, 'body');
      h.box(0, 0.55, 0.05, 0.64, 0.26, 0.61, casco, 'body');
      h.box(0, 0.67, 0.01, 0.71, 0.12, 0.65, sombra, 'body');
      h.box(0, 0.90, -0.01, 0.83, 0.42, 0.67, casco, 'head');
      h.box(0, 1.10, 0.02, 0.69, 0.28, 0.64, aresta, 'head');
      h.box(0, 0.92, -0.33, 0.25, 0.39, 0.15, casco, 'head');
      h.box(0, 1.20, -0.025, 0.19, 0.29, 0.29, aresta, 'head');

      h.pair(0.255, 1.20, 0.015, 0.25, 0.29, 0.44, casco, 'head');
      h.pair(0.303, 1.36, 0.035, 0.18, 0.27, 0.30, aresta, 'head');
      h.pair(0.335, 1.52, 0.05, 0.10, 0.17, 0.17, aresta, 'head');
      h.pair(0.415, 1.055, 0.05, 0.23, 0.19, 0.34, casco, 'head');
      h.pair(0.495, 1.12, 0.08, 0.15, 0.10, 0.22, aresta, 'head');
      h.pair(0.395, 0.775, -0.045, 0.22, 0.18, 0.39, aresta, 'head');

      h.pair(0.257, 0.906, -0.322, 0.26, 0.25, 0.15, cavidade, 'head');
      h.pair(0.238, 0.902, -0.385, 0.153, 0.145, 0.065, branco, 'head');
      h.pair(0.215, 0.92, -0.414, 0.055, 0.096, 0.040, iris, 'head');
      h.pair(0.182, 1.137, -0.307, 0.112, 0.109, 0.108, cavidade, 'head');
    },
  },

  // Tyranitar: bípede maciço, couraça serrilhada e ventre em losango.
  248: {
    build(h) {
      const couraca = '#a8b681';
      const placa = '#b6c491';
      const sombra = '#829068';
      const ventre = '#7e91b1';
      const fenda = '#363537';
      const unha = '#e0e1dc';

      h.box(0, 0.76, 0.12, 1.00, 0.91, 0.92, couraca, 'body', { name: 'quadril' });
      h.box(0, 1.39, -0.03, 0.91, 0.69, 0.90, couraca, 'body');
      h.box(0, 1.81, -0.13, 0.61, 0.53, 0.67, couraca, 'head', { name: 'cabeca' });
      h.box(...h.at('cabeca.front', 0, 0.12, -0.09), 0.52, 0.22, 0.39, placa, 'head');
      h.box(...h.at('cabeca.front', 0, -0.16, -0.08), 0.42, 0.19, 0.29, sombra, 'head');
      h.box(0, 1.78, -0.52, 0.39, 0.25, 0.24, '#68494a', 'head');
      h.pair(0.19, 1.93, -0.62, 0.135, 0.062, 0.13, unha, 'head');
      h.pair(0.25, 2.01, 0.14, 0.21, 0.19, 0.57, couraca, 'head');

      h.pair(0.47, 1.56, 0.24, 0.36, 0.25, 0.55, placa, 'body');
      h.pair(0.64, 1.69, 0.45, 0.29, 0.17, 0.49, couraca, 'body');

      h.box(0, 1.20, -0.497, 0.27, 0.24, 0.10, '#8e9fbd', 'body');
      h.box(0, 0.96, -0.46, 0.46, 0.29, 0.21, ventre, 'body');
      h.box(0, 0.72, -0.39, 0.26, 0.25, 0.15, '#7083a4', 'body');
      h.pair(0.31, 1.42, -0.46, 0.16, 0.095, 0.095, fenda, 'body');

      h.pair(0.56, 1.18, -0.31, 0.35, 0.30, 0.46, couraca, 'limb');
      h.pair(0.43, 0.40, 0.045, 0.54, 0.80, 0.63, couraca, 'limb');
      h.pair(0.47, 0.55, -0.288, 0.20, 0.16, 0.09, fenda, 'limb');
      h.pair(0.44, 0.09, -0.30, 0.38, 0.18, 0.24, unha, 'limb');

      h.box(...h.at('quadril.back', 0, -0.26, 0.07), 0.59, 0.49, 0.56, sombra, 'tail');
      h.box(0, 0.32, 1.04, 0.41, 0.31, 0.51, couraca, 'tail');
      h.box(0, 0.36, 1.36, 0.23, 0.19, 0.30, sombra, 'tail');
    },
  },

  // Lugia: pescoço longo, asas-mãos e placas dorsais azul-marinho.
  249: {
    build(h) {
      const branco = '#eef0fa';
      const prata = '#bdc5d8';
      const ventre = '#8fa9ce';
      const marinho = '#354976';
      const olho = '#171c2b';

      h.box(0, 0.99, 0.13, 0.93, 0.96, 0.91, branco, 'body');
      h.box(0, 0.95, -0.33, 0.64, 0.59, 0.24, ventre, 'body');
      h.box(0, 0.66, -0.23, 0.43, 0.24, 0.26, '#7995c1', 'body');
      h.box(0, 1.43, -0.25, 0.43, 0.52, 0.57, branco, 'body');
      h.box(0, 1.73, -0.52, 0.31, 0.34, 0.54, branco, 'body');
      h.box(0, 1.94, -0.74, 0.46, 0.29, 0.46, branco, 'head', { name: 'cabeca' });
      h.box(...h.at('cabeca.front', 0, -0.07, -0.06), 0.27, 0.17, 0.23, prata, 'head');
      h.pair(0.20, 2.01, -0.79, 0.15, 0.26, 0.27, marinho, 'head');
      h.pair(0.195, 1.99, -0.926, 0.05, 0.06, 0.045, olho, 'head');

      h.pair(0.70, 1.32, 0.04, 0.74, 0.30, 0.42, branco, 'wing');
      h.pair(1.20, 1.47, 0.08, 0.67, 0.43, 0.73, prata, 'wing');
      // Quatro pontas distinguíveis: abertas no plano da mão, como dedos.
      h.pair(1.22, 1.72, -0.21, 0.22, 0.40, 0.21, branco, 'wing');
      h.pair(1.48, 1.76, -0.022, 0.26, 0.51, 0.20, branco, 'wing');
      h.pair(1.63, 1.65, 0.18, 0.52, 0.25, 0.22, branco, 'wing');
      h.pair(1.47, 1.39, 0.43, 0.42, 0.19, 0.35, branco, 'wing');

      h.pair(0.30, 0.52, 0.29, 0.35, 0.49, 0.36, prata, 'limb');
      h.box(0, 0.74, 0.68, 0.51, 0.41, 0.52, prata, 'tail');
      h.box(0, 0.66, 1.07, 0.25, 0.19, 0.45, prata, 'tail');
      h.box(0, 1.29, 0.56, 0.22, 0.53, 0.22, marinho, 'body');
      h.box(0, 0.96, 0.66, 0.24, 0.28, 0.27, marinho, 'body');
      h.box(0, 0.78, 1.30, 0.18, 0.27, 0.23, marinho, 'tail');
    },
  },

  // Ho-Oh: fênix de três faixas nas asas e leque caudal dourado.
  250: {
    build(h) {
      const carmim = '#d43d2d';
      const sombra = '#b83227';
      const marfim = '#e9ebd9';
      const verde = '#a8bd59';
      const ouro = '#eeb142';
      const luz = '#f6cc62';

      h.box(0, 0.86, 0.07, 0.82, 0.93, 0.83, carmim, 'body', { name: 'tronco' });
      h.box(0, 0.66, -0.063, 0.67, 0.64, 0.70, marfim, 'body');
      h.box(0, 1.28, -0.24, 0.45, 0.49, 0.44, carmim, 'body');
      h.box(0, 1.51, -0.41, 0.32, 0.17, 0.33, verde, 'body');
      h.box(0, 1.67, -0.45, 0.44, 0.30, 0.37, carmim, 'head', { name: 'cabeca' });
      h.box(...h.at('cabeca.front', 0, -0.06, -0.09), 0.26, 0.16, 0.35, ouro, 'head');
      h.box(...h.at('cabeca.top', 0, 0.07, 0.18), 0.34, 0.27, 0.31, ouro, 'head');
      h.pair(0.19, 1.73, -0.625, 0.10, 0.095, 0.10, '#342d36', 'head');

      h.pair(0.66, 1.25, 0.08, 0.87, 0.47, 0.55, carmim, 'wing');
      h.pair(0.75, 1.07, 0.29, 0.83, 0.21, 0.42, marfim, 'wing');
      h.pair(0.79, 0.96, 0.40, 0.82, 0.21, 0.29, verde, 'wing');
      h.pair(1.26, 1.48, 0.08, 0.92, 0.52, 0.49, sombra, 'wing');
      h.pair(1.36, 1.25, 0.29, 0.91, 0.22, 0.40, marfim, 'wing');
      h.pair(1.43, 1.15, 0.40, 0.87, 0.21, 0.27, verde, 'wing');
      h.pair(1.65, 1.69, 0.12, 0.50, 0.31, 0.43, carmim, 'wing');

      h.pair(0.23, 0.35, 0.01, 0.23, 0.23, 0.35, '#515d79', 'limb');
      h.box(...h.at('tronco.back', 0, -0.20, 0.22), 0.51, 0.24, 0.64, ouro, 'tail');
      h.pair(0.26, 0.49, 0.99, 0.35, 0.23, 0.60, ouro, 'tail');
      h.pair(0.50, 0.41, 1.13, 0.39, 0.17, 0.60, luz, 'tail');
    },
  },

  // Celebi: bulbo assimétrico, antenas de ponta azul e olhos bem grandes.
  251: {
    build(h) {
      const cabeca = '#cfe4bb';
      const broto = '#a6ca82';
      const corpo = '#8fb472';
      const asa = '#d5ece3';
      const ponta = '#62a9cf';
      const iris = '#4c9ac5';
      const contorno = '#302e34';
      const branco = '#f8f8ec';

      h.box(0, 0.36, 0.031, 0.37, 0.37, 0.35, corpo, 'body');
      h.box(0, 0.41, -0.11, 0.28, 0.25, 0.18, broto, 'body');
      h.box(0, 0.65, -0.09, 0.64, 0.24, 0.55, cabeca, 'head');
      h.box(0, 0.86, -0.03, 0.78, 0.37, 0.64, cabeca, 'head', { name: 'bulbo' });
      h.box(...h.at('bulbo.top', 0, 0.03, 0.10), 0.63, 0.27, 0.54, cabeca, 'head');
      h.box(...h.at('bulbo.top', 0, 0.17, 0.23), 0.40, 0.26, 0.35, broto, 'head');
      h.box(...h.at('bulbo.top', 0, 0.31, 0.32), 0.19, 0.19, 0.23, broto, 'head');

      h.pair(0.22, 0.80, -0.35, 0.28, 0.29, 0.12, contorno, 'head');
      h.pair(0.223, 0.80, -0.409, 0.21, 0.23, 0.06, branco, 'head');
      h.pair(0.219, 0.80, -0.436, 0.15, 0.205, 0.030, iris, 'head');
      h.pair(0.202, 0.856, -0.450, 0.055, 0.057, 0.016, branco, 'head');
      h.box(0, 0.622, -0.358, 0.085, 0.021, 0.034, '#79916d', 'head');

      h.pair(0.213, 1.055, -0.27, 0.07, 0.26, 0.09, cabeca, 'head');
      h.pair(0.267, 1.21, -0.29, 0.075, 0.21, 0.081, cabeca, 'head');
      h.pair(0.307, 1.36, -0.27, 0.077, 0.16, 0.094, ponta, 'head');

      h.pair(0.32, 0.49, 0.015, 0.39, 0.12, 0.15, cabeca, 'limb');
      h.pair(0.118, 0.19, 0.12, 0.15, 0.28, 0.22, corpo, 'limb');
      h.pair(0.27, 0.50, 0.243, 0.26, 0.19, 0.14, asa, 'wing');
      h.pair(0.40, 0.60, 0.298, 0.23, 0.16, 0.13, asa, 'wing');
    },
  },
  236: TYROGUE,
  237: HITMONTOP,
  239: ELEKID,
  240: MAGBY,
  223: REMORAID,
  224: OCTILLERY,
  231: PHANPY,
  232: DONPHAN,
};
