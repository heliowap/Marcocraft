// Arte voxel autoral do lote B03 (#0062–#0091).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades em
// blocos do porte declarado (a normalização escala o conjunto ao porte, então
// o que importa aqui é a PROPORÇÃO entre as peças). Cores por região vêm da
// ficha, não da paleta de tipo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #63 Abra — ficha do lote 18 (/tmp/opencode/refs-lote18/abra-official.jpg + abra-icon.png).
// Silhueta: sentado em meditação — base de pernas dobradas no chão, olhos
// fechados, ombreiras marrons e mãos grandes de dedos avançados; cauda
// longa enrolando para cima ao lado do corpo com faixa cinza perto da ponta.
const ABRA: SpeciesArt = {
  build(h) {
    const pele = '#eec93f';
    const peleSombra = '#cfa62f';
    const marrom = '#8a6a4a';
    const marromEscuro = '#6e5540';
    const cinza = '#9a9a98';
    const faixa = '#8f9296';
    const olhoEscuro = '#3a2c1e';
    const nariz = '#e9dfc8';

    // Base sentada: pernas dobradas formando o apoio no chão.
    h.box(0, 0.07, 0.03, 0.52, 0.14, 0.30, peleSombra, 'body');
    h.box(0, 0.32, 0.04, 0.34, 0.38, 0.26, pele, 'body');
    // Placa de peito marrom entre as ombreiras redondas.
    h.box(0, 0.44, -0.07, 0.27, 0.17, 0.09, marromEscuro, 'body');
    h.pair(0.20, 0.52, -0.01, 0.21, 0.14, 0.21, marrom, 'body');

    // Braços finos avançando para a frente e para baixo, mãos grandes com
    // dedos abertos apontando para a frente.
    h.pair(0.26, 0.40, -0.06, 0.11, 0.26, 0.12, pele, 'limb');
    h.pair(0.29, 0.25, -0.17, 0.10, 0.15, 0.24, pele, 'limb');
    h.pair(0.32, 0.115, -0.31, 0.22, 0.13, 0.19, pele, 'limb');
    for (const lado of [1, -1] as const) {
      for (const desloc of [-0.06, 0.06]) {
        h.box(lado * 0.32 + desloc, 0.10, -0.44, 0.055, 0.05, 0.11, pele, 'limb');
      }
    }

    // Cabeça de raposa: focinho curto em tom mais escuro com ponta clara,
    // orelhas pontudas escalonadas para fora (interior cinza) e olhos
    // fechados em linhas curvas escuras.
    h.box(0, 0.66, 0.02, 0.36, 0.34, 0.30, pele, 'head');
    h.box(0, 0.59, -0.15, 0.17, 0.15, 0.13, peleSombra, 'head');
    h.box(0, 0.615, -0.225, 0.075, 0.05, 0.03, nariz, 'head');
    h.pair(0.145, 0.87, 0.03, 0.15, 0.13, 0.12, pele, 'head');
    h.pair(0.185, 0.97, 0.03, 0.08, 0.12, 0.10, pele, 'head');
    h.pair(0.145, 0.87, -0.035, 0.07, 0.09, 0.03, cinza, 'head');
    h.pair(0.095, 0.71, -0.135, 0.10, 0.022, 0.025, olhoEscuro, 'head');

    // Cauda longa enrolando para cima ao lado do corpo; faixa cinza perto da ponta.
    h.chain(0.24, 0.20, 0.14, 0.06, 0.14, -0.01, 4,
      [[0.14, 0.17, 0.14], [0.13, 0.18, 0.13], [0.12, 0.14, 0.12], [0.11, 0.18, 0.11]],
      [peleSombra, pele, faixa, pele], 'tail');
  },
};

// #64 Kadabra — ficha do lote 18 (/tmp/opencode/refs-lote18/kadabra-official.jpg + kadabra-icon.png).
// Silhueta: bípede curvado apoiado na cauda grossa atrás (contraste com o
// Abra sentado). Uma mão levantada segura UMA colher prateada dobrada para
// cima — Alakazam usa duas; estrela escura na testa, bigode longo descendo
// das bochechas e três marcas rosas na coxa.
const KADABRA: SpeciesArt = {
  build(h) {
    const pele = '#e5bd33';
    const peleSombra = '#c39a26';
    const torax = '#6b4a3a';
    const cintura = '#8a7a68';
    const estrela = '#4a3325';
    const bigode = '#f0d96a';
    const olhos = '#3a2a1a';
    const colher = '#d2d5cb';
    const garras = '#ece5d3';
    const rosa = '#e88bb0';

    // Cintura cinza-marrom (a faixa de transição do Abra) e peito marrom.
    h.box(0, 0.42, 0.08, 0.31, 0.24, 0.26, cintura, 'body');
    h.box(0, 0.63, 0.01, 0.34, 0.28, 0.26, torax, 'body');

    // Pernas digitígradas amarelas: coxa, canela, pé e garras com o mesmo
    // centro X por membro; três marcas onduladas rosas na coxa direita.
    h.pair(0.17, 0.31, 0.03, 0.15, 0.24, 0.17, pele, 'limb');
    h.pair(0.17, 0.15, 0.07, 0.11, 0.20, 0.12, peleSombra, 'limb');
    h.pair(0.17, 0.045, -0.01, 0.13, 0.09, 0.24, pele, 'limb');
    h.pair(0.17, 0.028, -0.145, 0.12, 0.045, 0.06, garras, 'limb');
    for (const dx of [-0.045, 0, 0.045]) {
      h.box(0.17 + dx, 0.32, -0.06, 0.028, 0.11, 0.02, rosa, 'limb');
    }

    // Cauda grossa atrás no chão: terceiro apoio do bípede curvado.
    h.box(0, 0.17, 0.27, 0.19, 0.34, 0.22, peleSombra, 'tail');

    // Cabeça curvada de focinho pontudo: estrela na testa, olhos estreitos
    // e bigode de dois filamentos longos descendo das bochechas pelo pescoço.
    h.box(0, 0.87, -0.04, 0.28, 0.26, 0.26, pele, 'head');
    h.box(0, 0.83, -0.20, 0.15, 0.13, 0.18, pele, 'head');
    h.pair(0.12, 1.03, -0.01, 0.10, 0.20, 0.11, pele, 'head');
    h.box(0, 0.95, -0.175, 0.085, 0.085, 0.03, estrela, 'head');
    h.pair(0.085, 0.89, -0.175, 0.075, 0.028, 0.025, olhos, 'head');
    h.pair(0.15, 0.66, -0.15, 0.05, 0.34, 0.04, bigode, 'head');

    // Mão levantada segurando uma única colher prateada dobrada para cima:
    // braço erguido, mão que corta o cabo, cabo horizontal para fora e
    // concha oval na ponta, longe da cabeça.
    h.box(-0.22, 0.87, -0.03, 0.14, 0.44, 0.11, pele, 'limb');
    h.box(-0.24, 1.07, -0.04, 0.15, 0.11, 0.12, pele, 'limb');
    h.box(-0.30, 1.12, -0.04, 0.28, 0.035, 0.045, colher, 'limb');
    h.box(-0.48, 1.15, -0.04, 0.15, 0.09, 0.05, colher, 'limb');

    // Outra mão aberta com garras claras nas pontas, estendida para o lado.
    h.box(0.22, 0.68, -0.02, 0.13, 0.28, 0.11, pele, 'limb');
    h.box(0.40, 0.82, -0.05, 0.28, 0.12, 0.10, pele, 'limb');
    h.box(0.52, 0.83, -0.05, 0.07, 0.10, 0.07, garras, 'limb');
  },
};

// #65 Alakazam — ficha /tmp/opencode/refs/alakazam.json.
const ALAKAZAM: SpeciesArt = {
  build(h) {
    const pele = '#ddbb46';
    const peleSombra = '#b18f37';
    const bigode = '#ecd45d';
    const torax = '#4c3f43';
    const articulacoes = '#655752';
    const olhos = '#f0eee3';
    const colheres = '#d2d5cb';

    // Cintura estreita, ombreiras marrons e joelhos abertos sobre pés grandes.
    h.box(0, 0.39, 0.04, 0.24, 0.16, 0.19, peleSombra, 'body');
    h.box(0, 0.56, 0.03, 0.25, 0.23, 0.22, torax, 'body');
    h.pair(0.17, 0.62, 0.03, 0.16, 0.15, 0.2, articulacoes, 'body');
    h.pair(0.151, 0.261, 0.03, 0.14, 0.245, 0.13, peleSombra, 'limb');
    h.pair(0.21, 0.075, -0.035, 0.17, 0.15, 0.25, pele, 'limb');

    // A mão corta o cabo; as duas colheres acompanham os braços.
    h.pair(0.27, 0.55, -0.055, 0.19, 0.08, 0.16, pele, 'limb');
    h.pair(0.36, 0.52, -0.15, 0.115, 0.115, 0.13, pele, 'limb');
    h.pair(0.36, 0.475, -0.20, 0.033, 0.19, 0.035, colheres, 'limb');
    h.pair(0.36, 0.59, -0.20, 0.115, 0.10, 0.051, colheres, 'limb');

    // Cabeça afunilada num focinho longo; orelhas e bigode abrem em V.
    h.box(0, 0.805, 0.02, 0.28, 0.23, 0.23, pele, 'head');
    h.box(0, 0.745, -0.105, 0.12, 0.13, 0.16, pele, 'head');
    h.pair(0.15, 0.925, 0.03, 0.11, 0.18, 0.11, pele, 'head');
    h.pair(0.22, 1.025, 0.055, 0.065, 0.15, 0.065, pele, 'head');
    h.pair(0.09, 0.785, -0.10, 0.062, 0.035, 0.024, olhos, 'head');
    h.pair(0.14, 0.725, -0.14, 0.175, 0.033, 0.06, bigode, 'head');
    h.pair(0.26, 0.763, -0.12, 0.134, 0.06, 0.065, bigode, 'head');
    h.pair(0.36, 0.81, -0.10, 0.134, 0.074, 0.061, bigode, 'head');
  },
};

// #66 Machop — ficha do lote 18 (/tmp/opencode/refs-lote18/machop-official.jpg + machop-icon.png).
// Silhueta: corpo compacto cinza-azulado, três cristas claras em leque no
// topo-traseira da cabeça, olhos grandes vermelhos e sorriso rosa aberto.
// Sem cinto, sem marcas vermelhas e sem roupa — contraste com Machoke.
const MACHOP: SpeciesArt = {
  build(h) {
    const pele = '#93a5b0';
    const sombra = '#748a9c';
    const cristas = '#d8cdb4';
    const olhosVermelhos = '#c23b47';
    const pupila = '#1c1c22';
    const boca = '#eba9cb';
    const bocaInterior = '#c05b8e';
    const linhas = '#4e5e6e';

    // Torso compacto e quadril curto, sem roupa.
    h.box(0, 0.50, 0.02, 0.34, 0.42, 0.26, pele, 'body');
    h.box(0, 0.32, 0.02, 0.30, 0.24, 0.24, sombra, 'body');

    // Três linhas escuras curtas de cada lado do peito.
    for (const yLinha of [0.62, 0.565, 0.51]) {
      h.pair(0.09, yLinha, -0.115, 0.10, 0.018, 0.02, linhas, 'body');
    }

    // Braços musculosos com punhos grandes; um punho avançado para a frente.
    h.pair(0.22, 0.60, 0.0, 0.16, 0.24, 0.16, pele, 'limb');
    h.pair(0.30, 0.43, -0.03, 0.15, 0.20, 0.17, pele, 'limb');
    h.pair(0.32, 0.27, -0.06, 0.20, 0.18, 0.20, pele, 'limb');
    h.box(0.32, 0.27, -0.20, 0.19, 0.17, 0.13, pele, 'limb');

    // Pernas curtas e pés com dedos, mesmo centro X por membro.
    h.pair(0.14, 0.21, 0.02, 0.16, 0.20, 0.17, pele, 'limb');
    h.pair(0.14, 0.07, -0.03, 0.15, 0.14, 0.22, sombra, 'limb');

    // Cabeça lisa: cristas claras em leque, olhos vermelhos grandes com
    // pupila e sorriso largo rosa aberto.
    h.box(0, 0.81, -0.02, 0.32, 0.28, 0.28, pele, 'head');
    h.box(0, 0.99, 0.07, 0.09, 0.17, 0.15, cristas, 'head');
    h.pair(0.105, 0.97, 0.06, 0.07, 0.15, 0.13, cristas, 'head');
    h.pair(0.095, 0.85, -0.165, 0.085, 0.13, 0.02, olhosVermelhos, 'head');
    h.pair(0.095, 0.85, -0.18, 0.035, 0.06, 0.015, pupila, 'head');
    h.box(0, 0.72, -0.165, 0.21, 0.10, 0.02, boca, 'head');
    h.box(0, 0.715, -0.18, 0.13, 0.055, 0.015, bocaInterior, 'head');
  },
};

// #67 Machoke — ficha do lote 18 (/tmp/opencode/refs-lote18/machoke-official.jpg + machoke-icon.png).
// Silhueta: musculoso cinza-azulado bem maior que Machop, com DOIS braços
// apenas (Machamp tem quatro). Os traços decisivos são as três listras
// vermelhas em cada braço e o cinto dourado largo com fivela circular e
// ponto rubro central, sobre o calção preto.
const MACHOKE: SpeciesArt = {
  build(h) {
    const pele = '#93a5b0';
    const sombra = '#74869a';
    const crista = '#b3a184';
    const vermelho = '#c23b47';
    const cinto = '#d9a72e';
    const fivela = '#e9c54f';
    const traje = '#29232c';
    const boca = '#cf7fa8';
    const dentes = '#f2eee2';

    // Torso enorme, calção preto e cinto dourado largo com fivela circular.
    h.box(0, 0.64, 0.02, 0.42, 0.48, 0.30, pele, 'body');
    h.box(0, 0.40, 0.02, 0.36, 0.20, 0.27, traje, 'body');
    h.box(0, 0.52, 0.01, 0.44, 0.09, 0.32, cinto, 'body');
    h.box(0, 0.52, -0.165, 0.17, 0.13, 0.05, fivela, 'body');
    h.box(0, 0.52, -0.195, 0.07, 0.065, 0.025, vermelho, 'body');

    // DOIS braços enormes com punhos; três listras vermelhas em cada braço.
    h.pair(0.29, 0.75, 0.0, 0.22, 0.26, 0.22, pele, 'limb');
    h.pair(0.37, 0.53, -0.02, 0.18, 0.24, 0.20, pele, 'limb');
    h.pair(0.39, 0.35, -0.04, 0.22, 0.20, 0.22, pele, 'limb');
    for (const yListra of [0.82, 0.75, 0.68]) {
      h.pair(0.29, yListra, -0.115, 0.17, 0.032, 0.025, vermelho, 'limb');
    }

    // Pernas musculosas e pés largos de dedos, mesmo centro X por membro.
    h.pair(0.16, 0.27, 0.02, 0.19, 0.26, 0.20, pele, 'limb');
    h.pair(0.16, 0.13, 0.03, 0.15, 0.17, 0.17, sombra, 'limb');
    h.pair(0.16, 0.045, -0.02, 0.18, 0.09, 0.24, pele, 'limb');

    // Cabeça com maxilar projetado, sorriso com dentes e crista única tan.
    h.box(0, 0.99, -0.02, 0.30, 0.26, 0.28, pele, 'head');
    h.box(0, 0.91, -0.18, 0.24, 0.14, 0.14, pele, 'head');
    h.box(0, 1.14, 0.02, 0.13, 0.11, 0.22, crista, 'head');
    h.pair(0.09, 1.03, -0.165, 0.07, 0.05, 0.02, vermelho, 'head');
    h.box(0, 0.875, -0.255, 0.19, 0.05, 0.02, boca, 'head');
    h.box(0, 0.895, -0.262, 0.09, 0.028, 0.015, dentes, 'head');
  },
};

// #68 Machamp — ficha /tmp/opencode/refs/machamp.json.
const MACHAMP: SpeciesArt = {
  build(h) {
    const pele = '#91afc8';
    const sombra = '#71839f';
    const cristas = '#a89a89';
    const labios = '#ead87b';
    const boca = '#a36199';
    const olhos = '#bc5965';
    const traje = '#29232c';
    const cinto = '#716137';
    const fivela = '#e9c54f';

    h.box(0, 0.53, 0.025, 0.36, 0.32, 0.27, sombra, 'body');
    h.pair(0.088, 0.61, -0.10, 0.17, 0.16, 0.105, pele, 'body');
    h.box(0, 0.34, 0.015, 0.25, 0.15, 0.21, traje, 'body');
    h.box(0, 0.41, 0.015, 0.27, 0.055, 0.23, cinto, 'body');
    h.box(0, 0.41, -0.115, 0.105, 0.09, 0.042, fivela, 'body');

    h.pair(0.145, 0.31, -0.02, 0.17, 0.20, 0.175, pele, 'limb');
    h.pair(0.21, 0.16, 0.008, 0.115, 0.18, 0.12, sombra, 'limb');
    h.pair(0.22, 0.055, -0.02, 0.15, 0.11, 0.185, pele, 'limb');

    // O par dorsal abre os cotovelos e ergue os punhos; o par da frente
    // desce a partir dos ombros. A separação em Z mantém as duas fileiras.
    h.pair(0.231, 0.706, 0.135, 0.228, 0.141, 0.14, sombra, 'limb');
    h.pair(0.332, 0.817, 0.14, 0.105, 0.20, 0.13, pele, 'limb');
    h.pair(0.313, 0.945, 0.119, 0.159, 0.126, 0.165, pele, 'limb');
    h.pair(0.229, 0.586, -0.065, 0.183, 0.139, 0.16, pele, 'limb');
    h.pair(0.35, 0.487, -0.14, 0.152, 0.151, 0.194, sombra, 'limb');

    h.box(0, 0.739, -0.02, 0.205, 0.17, 0.205, pele, 'head');
    h.box(0, 0.838, -0.015, 0.045, 0.12, 0.14, cristas, 'head');
    h.pair(0.058, 0.815, -0.02, 0.04, 0.105, 0.13, cristas, 'head');
    h.pair(0.057, 0.765, -0.138, 0.052, 0.038, 0.039, olhos, 'head');
    h.box(0, 0.702, -0.127, 0.175, 0.075, 0.067, labios, 'head');
    h.box(0, 0.697, -0.163, 0.125, 0.036, 0.02, boca, 'head');
  },
};

// #69 Bellsprout — ficha /tmp/opencode/refs/bellsprout.json.
// Silhueta: planta enraizada. Caule marrom fino em curva de S sobre raízes
// finas espalhadas pelo chão (NUNCA pernas/tronco grosso); duas folhas-lâmina
// verdes grandes no terço médio como braços; cabeça amarela gigante em sino
// inclinada à frente com boca tubular rosada aberta. Autoria com bbox alvo
// 0.82 × 1.0 (a razão do porte 0.94×1.14) para a normalização não distorcer.
const BELLSPROUT: SpeciesArt = {
  build(h) {
    const amarelo = '#e8d83a';       // campânula (corpo da cabeça)
    const amareloLuz = '#f4e878';    // topo iluminado do sino
    const labio = '#d8a8a0';         // lábio tubular rosado
    const bocaEscura = '#382828';    // interior da boca
    const olho = '#202020';
    const caule = '#98805c';         // caule/raízes marrom claro (arte)
    const cauleEscuro = '#7c7850';   // sombra esverdeada do caule
    const folha = '#78b060';
    const folhaSombra = '#589048';
    const nervura = '#407038';

    // --- Raízes: dedos finos espalhados no chão (apoio da criatura),
    // desencontrados como na arte — nunca simétricos demais ---
    h.pair(0.145, 0.015, -0.02, 0.24, 0.03, 0.04, caule, 'body', { name: 'raizesLR' });
    h.pair(0.03, 0.015, 0.095, 0.04, 0.03, 0.19, cauleEscuro, 'body', { name: 'raizesFB' });
    // Base do caule alargada, de onde as raízes saem.
    h.box(0, 0.06, 0, 0.10, 0.10, 0.09, cauleEscuro, 'body', { name: 'base' });

    // --- Caule fino em curva de S: caixas altas com deslocamentos
    // laterais/profundos que desenham a sinuosidade da arte; no topo ele
    // inclina para TRÁS e some por trás do sino, como na referência ---
    h.chain(0, 0.16, 0, -0.045, 0.17, 0.03, 2, [[0.06, 0.20, 0.055]], caule, 'body', { name: 'cauleBaixo' });
    h.box(0.03, 0.55, 0.06, 0.055, 0.24, 0.05, caule, 'body', { name: 'cauleAlto' });
    h.box(0.03, 0.71, 0.12, 0.05, 0.10, 0.05, caule, 'body', { name: 'cauleTopo' });

    // --- Folhas-lâmina: grandes, finas, erguidas em V para os lados como na
    // arte — dois segmentos SOBREPOSTOS por lâmina (o degrau superior nasce
    // dentro do vão do inferior; separá-los rasgaria a lâmina e soltaria a caixa).
    // Centros abaixo de yMid (38% do porte) para o par inteiro cair no mesmo
    // cluster de membro e balançar como peça única.
    for (const lado of [1, -1] as const) {
      const nome = lado > 0 ? 'folhaDir' : 'folhaEsq';
      // Nascem TOCANDO o caule (ele serpenteia para x≈-0.06, z≈0.1 nessa altura).
      h.box(lado * 0.12, 0.30, 0.07, 0.24, 0.045, 0.15, folhaSombra, 'limb', { name: nome });
      h.box(lado * 0.26, 0.385, 0.07, 0.17, 0.045, 0.13, folha, 'limb');
      // Ponta da lâmina: MESMA altura do segmento médio, encostada nele (lâmina
      // triangular horizontal — em voxel, subir em diagonal com degrau solto rasga a peça).
      h.box(lado * 0.40, 0.385, 0.07, 0.12, 0.04, 0.10, folha, 'limb');
    }
    // Nervura central embutida no vão de cada lâmina, acompanhando a subida.
    h.pair(0.20, 0.36, 0.07, 0.22, 0.012, 0.028, nervura, 'limb', { name: 'nervuras' });

    // --- Cabeça: campânula amarela enorme inclinada à frente — a massa
    // dominante da criatura. O sino é um cone de três volumes: massa central
    // larga, cúpula arredondada atrás/em cima e taper inferior que afunila
    // até a tromba da boca, como na arte ---
    h.box(0, 0.855, -0.015, 0.34, 0.27, 0.31, amarelo, 'head', { name: 'sino' });
    h.box(0, 0.95, 0.04, 0.28, 0.15, 0.26, amarelo, 'head', { name: 'topoSino' });
    h.box(0, 1.035, 0.05, 0.18, 0.05, 0.17, amareloLuz, 'head', { name: 'luzSino' });
    h.box(0, 0.665, -0.06, 0.24, 0.13, 0.24, amarelo, 'head', { name: 'taper' });

    // Boca tubular: tromba rosada projetada da base do taper, aberta — o
    // traço de identidade mais importante depois do sino amarelo.
    h.box(0, 0.635, -0.225, 0.16, 0.15, 0.15, labio, 'head', { name: 'labio' });
    // Interior escuro elíptico, levemente à frente da face do tubo: no voxel
    // o disco escuro orgulhoso é o que lê como a abertura da tromba.
    h.box(0, 0.635, -0.305, 0.105, 0.095, 0.05, bocaEscura, 'head', { name: 'boca' });

    // Olhos: dois pontinhos pretos na frente superior do sino.
    h.pair(0.075, 0.845, -0.16, 0.035, 0.045, 0.02, olho, 'head', { name: 'olhos' });
  },
};

// #70 Weepinbell — lote 19 (/tmp/opencode/refs-lote19/weepinbell-official.jpg + weepinbell-icon.png).
// Silhueta: jarro amarelo com pintas verdes; a BOCA ROSA enorme aberta ocupa
// a frente inferior e domina a feição (contraste com o sino juvenil do
// Bellsprout). Duas FOLHAS VERDES GRANDES horizontais como abas laterais da
// cabeça e haste marrom enrolada no topo-traseiro. Sem tampa sobre a boca,
// sem presas; olhos grandes brancos acima da boca. Porte 1,13×1,40.
const WEEPINBELL: SpeciesArt = {
  build(h) {
    const amarelo = '#ecd65a';
    const amareloSombra = '#cdb23e';
    const pinta = '#7a9a3a';
    const folha = '#6fbf5a';
    const folhaSombra = '#4e9a3e';
    const labio = '#e8a3ad';
    const bocaEscura = '#241820';
    const lingua = '#c86a8a';
    const branco = '#fbfbf6';
    const pupila = '#141414';
    const caule = '#7a5a3c';

    // --- Corpo-jarro: taper inferior, massa central e cúpula superior ---
    h.box(0, 0.10, 0, 0.34, 0.20, 0.30, amareloSombra, 'body', { name: 'base' });
    h.box(0, 0.36, 0, 0.48, 0.40, 0.40, amarelo, 'body', { name: 'jarro' });
    h.box(0, 0.68, 0.01, 0.46, 0.34, 0.40, amarelo, 'head', { name: 'cupula' });
    h.box(0, 0.90, 0.03, 0.34, 0.14, 0.32, amarelo, 'head', { name: 'topo' });

    // Pintas verdes esparsas na frente e nas laterais do jarro.
    h.box(-0.12, 0.52, -0.205, 0.07, 0.07, 0.02, pinta, 'body', { name: 'pinta1' });
    h.box(0.13, 0.78, -0.195, 0.06, 0.06, 0.02, pinta, 'head', { name: 'pinta2' });
    h.box(0.20, 0.44, -0.14, 0.06, 0.09, 0.10, pinta, 'body', { name: 'pinta3' });

    // --- Folhas-abas horizontais saindo dos lados da cabeça: segmento
    // interno encostado na cúpula e ponta larga para fora ---
    h.pair(0.31, 0.78, 0.02, 0.24, 0.16, 0.14, folhaSombra, 'limb', { name: 'folhaBase' });
    h.pair(0.47, 0.81, 0.02, 0.22, 0.26, 0.17, folha, 'limb', { name: 'folhaPonta' });

    // --- Boca rosa enorme e aberta na frente inferior: lábios grossos,
    // interior escuro orgulhoso e língua rosa no fundo inferior ---
    h.box(0, 0.33, -0.20, 0.36, 0.34, 0.09, labio, 'head', { name: 'labios' });
    h.box(0, 0.33, -0.255, 0.24, 0.24, 0.04, bocaEscura, 'head', { name: 'boca' });
    h.box(0.04, 0.245, -0.28, 0.13, 0.11, 0.025, lingua, 'head', { name: 'lingua' });

    // Olhos grandes brancos redondos com pupilas, ACIMA da boca.
    h.pair(0.115, 0.72, -0.205, 0.115, 0.135, 0.03, branco, 'head', { name: 'olhos' });
    h.pair(0.115, 0.72, -0.225, 0.055, 0.075, 0.02, pupila, 'head', { name: 'pupilas' });

    // Haste marrom enrolada subindo do topo-traseiro, curvando para trás.
    h.box(0.07, 1.01, 0.09, 0.09, 0.12, 0.09, caule, 'body', { name: 'haste1' });
    h.box(0.14, 1.09, 0.12, 0.08, 0.09, 0.08, caule, 'body', { name: 'haste2' });
    h.box(0.22, 1.10, 0.13, 0.09, 0.06, 0.07, caule, 'body', { name: 'haste3' });
  },
};

// #71 Victreebel — lote 19 (/tmp/opencode/refs-lote19/victreebel-official.jpg + victreebel-icon.png).
// Evolução adulta e carnívora (contraste com Weepinbell): jarro amarelo
// maior com pintas, BOCA NO TOPO com borda rosa grossa, interior preto e
// duas presas brancas; a feição decisiva é a TAMPA de folha verde grande em
// capuz sobre o topo da boca. Folhas laterais inferiores como braços, vinha
// marrom enrolada no topo e outra lateral com folha pequena. Olhos quase
// escondidos sob a tampa — nada de olhos grandes. Porte 1,35×1,71.
const VICTREEBEL: SpeciesArt = {
  build(h) {
    const amarelo = '#ecd65a';
    const amareloSombra = '#c9ad3a';
    const pinta = '#7a9a3a';
    const folha = '#6fbf5a';
    const folhaSombra = '#4e9a3e';
    const labio = '#dda0a8';
    const bocaPreta = '#171210';
    const presa = '#f5f2e8';
    const caule = '#6e5238';
    const broto = '#b8d84a';

    // --- Jarro maior: base afunilada, massa central e ombro superior ---
    h.box(0, 0.12, 0, 0.38, 0.24, 0.33, amareloSombra, 'body', { name: 'base' });
    h.box(0, 0.42, 0, 0.50, 0.46, 0.42, amarelo, 'body', { name: 'jarro' });
    h.box(0, 0.74, 0, 0.46, 0.30, 0.40, amarelo, 'body', { name: 'ombro' });

    // Pintas verdes esparsas na frente do jarro.
    h.box(-0.11, 0.50, -0.215, 0.07, 0.09, 0.02, pinta, 'body', { name: 'pinta1' });
    h.box(0.08, 0.30, -0.215, 0.06, 0.07, 0.02, pinta, 'body', { name: 'pinta2' });
    h.box(0.14, 0.62, -0.20, 0.05, 0.06, 0.02, pinta, 'body', { name: 'pinta3' });

    // --- Boca no topo: borda rosa grossa, interior preto aberto e presas
    // brancas penduradas da borda superior, dentes inferiores menores ---
    h.box(0, 0.95, -0.04, 0.42, 0.24, 0.32, labio, 'head', { name: 'bordaBoca' });
    h.box(0, 0.97, -0.16, 0.32, 0.19, 0.10, bocaPreta, 'head', { name: 'boca' });
    h.pair(0.115, 0.94, -0.20, 0.065, 0.13, 0.035, presa, 'head', { name: 'presas' });
    h.pair(0.14, 0.855, -0.20, 0.055, 0.06, 0.03, presa, 'head', { name: 'dentesBaixo' });

    // --- Tampa de folha em capuz cobrindo o topo da boca, com pontas
    // caindo dos lados como um lenço (feição decisiva, sobre a boca) ---
    h.box(0, 1.14, -0.01, 0.60, 0.15, 0.44, folha, 'head', { name: 'tampa' });
    h.box(0, 1.05, -0.22, 0.48, 0.16, 0.07, folhaSombra, 'head', { name: 'tampaFrente' });
    h.pair(0.34, 1.02, -0.06, 0.16, 0.22, 0.24, folha, 'head', { name: 'tampaPontas' });

    // --- Folhas laterais inferiores grandes como braços, encostadas no jarro ---
    h.pair(0.33, 0.42, 0.02, 0.26, 0.22, 0.16, folhaSombra, 'limb', { name: 'folhaBase' });
    h.pair(0.50, 0.47, 0.02, 0.20, 0.18, 0.14, folha, 'limb', { name: 'folhaPonta' });

    // Vinha marrom enrolada subindo do topo-traseiro do capuz.
    h.box(0.02, 1.24, 0.12, 0.09, 0.11, 0.09, caule, 'body', { name: 'vinhaTopo1' });
    h.box(0.10, 1.32, 0.13, 0.08, 0.09, 0.08, caule, 'body', { name: 'vinhaTopo2' });
    h.box(0.17, 1.33, 0.12, 0.09, 0.06, 0.07, caule, 'body', { name: 'vinhaTopo3' });

    // Vinha lateral baixa descendo do jarro com folha-broto clara na ponta.
    h.box(-0.34, 0.20, 0.04, 0.26, 0.05, 0.06, caule, 'limb', { name: 'vinhaBaixa' });
    h.box(-0.52, 0.24, 0.04, 0.13, 0.18, 0.09, broto, 'limb', { name: 'broto' });
  },
};

// #72 Tentacool — lote 20 (/tmp/opencode/refs-lote20/tentacool-official.jpg + tentacool-icon.png).
// Silhueta: água-viva azul-clara flutuante; SINO em cone/domo pontudo no topo,
// OLHOS RUBROS grandes na frente superior (um orbe grande centro-frontal e um
// lateral menor), boquinha com dentes brancos sob os olhos e SAIA ESCURA
// (disco preto-azulado) sob o sino. Apenas DOIS tentáculos longos cinzentos
// descendo dos lados e enrolando para fora — a feição que o separa do
// Tentacruel. Porte float 0,80×1,24.
const TENTACOOL: SpeciesArt = {
  build(h) {
    const sino = '#79bfe6';
    const sinoSombra = '#579fcb';
    const sinoLuz = '#9fd4f2';
    const saia = '#17233b';
    const rubi = '#c01e38';
    const bocaEscura = '#2a1820';
    const dentes = '#f5f2e8';
    const tentaculo = '#8f9296';
    const tentaculoSombra = '#73777c';

    // --- Sino em cone: massa larga, domo, taper e ponta no topo ---
    h.box(0, 0.80, 0, 0.62, 0.36, 0.52, sino, 'head', { name: 'sino' });
    h.box(0, 1.04, 0.02, 0.48, 0.24, 0.44, sino, 'head', { name: 'domo' });
    h.box(0, 1.14, 0.03, 0.36, 0.14, 0.36, sino, 'head', { name: 'coneMeio' });
    h.box(0, 1.20, 0.04, 0.28, 0.16, 0.30, sinoLuz, 'head', { name: 'cone' });
    h.box(0, 1.30, 0.05, 0.12, 0.08, 0.16, sinoLuz, 'head', { name: 'ponta' });

    // Abas laterais do sino e saia escura (disco preto-azulado) sob ele.
    h.pair(0.30, 0.66, 0, 0.22, 0.14, 0.40, sinoSombra, 'head', { name: 'abas' });
    h.box(0, 0.58, 0, 0.58, 0.13, 0.48, saia, 'body', { name: 'saia' });

    // Olhos rubros: orbe grande centro-frontal e orbe lateral menor, com
    // brilho claro no orbe maior.
    h.box(0.11, 0.92, -0.27, 0.25, 0.27, 0.07, rubi, 'head', { name: 'olhoGrande' });
    h.box(-0.20, 0.88, -0.27, 0.15, 0.19, 0.07, rubi, 'head', { name: 'olhoLateral' });
    h.box(0.18, 0.99, -0.31, 0.06, 0.06, 0.02, dentes, 'head', { name: 'brilhoOlho' });

    // Boquinha pequena com dentes brancos sob os olhos.
    h.box(-0.02, 0.68, -0.27, 0.20, 0.11, 0.05, bocaEscura, 'head', { name: 'boca' });
    for (const desloc of [-0.045, 0.045]) {
      h.box(-0.02 + desloc, 0.655, -0.30, 0.055, 0.06, 0.03, dentes, 'head', { name: 'dentes' });
    }

    // Apenas DOIS tentáculos longos e finos: descem dos lados da saia,
    // enrolando para fora e subindo na ponta, em degraus.
    for (const lado of [1, -1] as const) {
      h.box(lado * 0.21, 0.40, 0.02, 0.09, 0.30, 0.09, tentaculoSombra, 'limb', { name: 'tentaculoBaixo' });
      h.box(lado * 0.25, 0.19, 0.02, 0.085, 0.24, 0.085, tentaculo, 'limb', { name: 'tentaculoMeio' });
      h.box(lado * 0.32, 0.11, 0.02, 0.20, 0.085, 0.085, tentaculo, 'limb', { name: 'tentaculoCurva' });
      h.box(lado * 0.39, 0.18, 0.02, 0.085, 0.16, 0.085, tentaculo, 'limb', { name: 'tentaculoPonta' });
    }
  },
};

// #73 Tentacruel — lote 20 (/tmp/opencode/refs-lote20/tentacruel-official.jpg + tentacruel-icon.png).
// Evolução MAIOR (contraste com Tentacool): sino azul bem mais largo e alto,
// DOIS OLHOS RUBROS GIGANTES no topo-frontal e uma GEMA RUBRA PEQUENA redonda
// no CENTRO da testa entre os olhos — três pontos rubros, feição decisiva.
// Boca escura com presas brancas e MASSA de cerca de dez tentáculos cinzentos
// pendendo e enrolando sob o sino em várias fileiras, mais um tentáculo
// central azul pontudo descendo à frente. Porte float 1,10×1,79.
const TENTACRUEL: SpeciesArt = {
  build(h) {
    const sino = '#5da9dc';
    const sinoSombra = '#3f84bd';
    const sinoLuz = '#82c2ec';
    const saia = '#1c2b44';
    const rubi = '#b81f36';
    const bocaEscura = '#22141c';
    const dentes = '#f5f1e6';
    const tentaculo = '#8f9296';
    const tentaculoSombra = '#6f7276';

    // --- Sino grande: massa larga, domo, coroa no topo e asas laterais ---
    h.box(0, 1.10, 0, 0.98, 0.56, 0.72, sino, 'head', { name: 'sino' });
    h.box(0, 1.44, 0.03, 0.76, 0.28, 0.60, sino, 'head', { name: 'domo' });
    h.box(0, 1.62, 0.06, 0.42, 0.16, 0.44, sinoLuz, 'head', { name: 'coroa' });
    h.pair(0.44, 1.02, 0, 0.24, 0.20, 0.44, sinoSombra, 'head', { name: 'asas' });

    // Disco escuro sob o sino, de onde pende a massa de tentáculos.
    h.box(0, 0.82, 0, 0.84, 0.12, 0.62, saia, 'body', { name: 'saia' });

    // DOIS olhos rubros gigantes no topo-frontal e a gema rubra pequena no
    // centro da testa entre eles (três pontos rubros separados pelo azul).
    h.pair(0.26, 1.32, -0.37, 0.25, 0.38, 0.08, rubi, 'head', { name: 'olhos' });
    h.box(0, 1.14, -0.38, 0.12, 0.12, 0.07, rubi, 'head', { name: 'gema' });

    // Boca escura com presas brancas penduradas sob os olhos.
    h.box(0, 0.94, -0.37, 0.44, 0.18, 0.07, bocaEscura, 'head', { name: 'boca' });
    h.pair(0.13, 0.88, -0.405, 0.07, 0.14, 0.04, dentes, 'head', { name: 'presas' });

    // Tentáculo central azul pontudo descendo à frente, afunilando.
    h.box(0, 0.70, -0.20, 0.24, 0.36, 0.16, sino, 'limb', { name: 'central1' });
    h.box(0, 0.42, -0.20, 0.18, 0.30, 0.13, sinoSombra, 'limb', { name: 'central2' });
    h.box(0, 0.17, -0.20, 0.11, 0.26, 0.10, sinoSombra, 'limb', { name: 'centralPonta' });

    // Tentáculos externos enrolando para fora nas laterais.
    for (const lado of [1, -1] as const) {
      h.box(lado * 0.38, 0.56, 0.06, 0.09, 0.48, 0.09, tentaculoSombra, 'limb', { name: 'tentaculoFora' });
      h.box(lado * 0.44, 0.36, 0.06, 0.18, 0.08, 0.09, tentaculo, 'limb', { name: 'tentaculoCurva' });
      h.box(lado * 0.50, 0.44, 0.06, 0.08, 0.18, 0.09, tentaculo, 'limb', { name: 'tentaculoPonta' });
    }

    // Fileiras de tentáculos cinzentos pendendo sob o sino (frente e costas).
    for (const xTent of [-0.30, -0.15, 0.15, 0.30]) {
      h.box(xTent, 0.48, -0.14, 0.08, 0.66, 0.08, tentaculo, 'limb', { name: 'tentaculosFrente' });
    }
    for (const xTent of [-0.23, -0.08, 0.08, 0.23]) {
      h.box(xTent, 0.52, 0.18, 0.08, 0.56, 0.08, tentaculoSombra, 'limb', { name: 'tentaculosTras' });
    }
  },
};

// #76 Golem — ficha /tmp/opencode/refs/golem.json.
const GOLEM: SpeciesArt = {
  build(h) {
    const juntas = '#39363c';
    const placaSombra = '#726e72';
    const placa = '#85897b';
    const placaTopo = '#a6a898';
    const pele = '#7b6e80';
    const pes = '#63586f';
    const focinho = '#96857c';
    const boca = '#6e4161';
    const olhos = '#efdbc6';
    const garras = '#e7e1dc';

    // O pedregulho desce quase até os pés: as três faixas se alargam no
    // meio, inclusive em profundidade. Placas grandes interrompem o contorno.
    h.box(0, 0.495, 0.095, 0.831, 0.43, 0.725, juntas, 'body');
    h.box(0, 0.718, 0.10, 0.653, 0.304, 0.594, juntas, 'body');
    h.box(0, 0.269, 0.078, 0.629, 0.302, 0.547, juntas, 'body');
    h.box(0.022, 0.852, 0.087, 0.437, 0.141, 0.398, placaTopo, 'body');
    h.box(-0.17, 0.648, -0.194, 0.292, 0.304, 0.189, placa, 'body');
    h.box(0.182, 0.482, -0.222, 0.271, 0.284, 0.174, placaTopo, 'body');
    h.box(-0.372, 0.502, 0.072, 0.188, 0.305, 0.395, placaSombra, 'body');
    h.box(0.371, 0.552, 0.088, 0.176, 0.335, 0.402, placa, 'body');
    h.box(0.058, 0.49, 0.381, 0.454, 0.338, 0.198, placaSombra, 'body');

    // Pernas curtas sob o casco. Um braço contorna o flanco e o outro
    // cruza a placa dianteira, com a mão bem abaixo do topo do pedregulho.
    h.pair(0.249, 0.135, 0.028, 0.218, 0.208, 0.221, pele, 'limb');
    h.pair(0.27, 0.061, -0.071, 0.236, 0.122, 0.223, pes, 'limb');
    h.pair(0.287, 0.027, -0.174, 0.152, 0.054, 0.062, garras, 'limb');
    h.box(-0.322, 0.39, -0.198, 0.204, 0.165, 0.227, pele, 'limb');
    h.box(-0.401, 0.462, -0.237, 0.145, 0.144, 0.151, pele, 'limb');
    h.box(-0.468, 0.482, -0.277, 0.081, 0.055, 0.072, garras, 'limb');
    h.box(-0.42, 0.535, -0.274, 0.042, 0.079, 0.068, garras, 'limb');
    h.box(0.381, 0.371, -0.208, 0.159, 0.185, 0.194, pele, 'limb');
    h.box(0.356, 0.426, -0.281, 0.149, 0.141, 0.145, pele, 'limb');
    h.box(0.307, 0.482, -0.312, 0.044, 0.08, 0.072, garras, 'limb');
    h.box(0.382, 0.492, -0.316, 0.045, 0.069, 0.071, garras, 'limb');

    // Cabeça reptiliana na face de baixo, projetada para além do casco.
    h.box(0, 0.285, -0.243, 0.319, 0.228, 0.219, pele, 'head');
    h.box(0, 0.293, -0.354, 0.181, 0.085, 0.213, focinho, 'head');
    h.box(0, 0.189, -0.355, 0.214, 0.082, 0.163, pes, 'head');
    h.box(0, 0.239, -0.365, 0.201, 0.071, 0.067, boca, 'head');
    h.box(0.054, 0.217, -0.41, 0.044, 0.045, 0.05, garras, 'head');
    h.pair(0.106, 0.336, -0.354, 0.082, 0.043, 0.059, olhos, 'head');
  },
};

// #77 Ponyta — ficha /tmp/opencode/refs/ponyta.json.
const PONYTA: SpeciesArt = {
  build(h) {
    const pelagem = '#f8efc9';
    const sombra = '#e1d5ac';
    const orelhas = '#b27262';
    const olhos = '#443027';
    const cascos = '#274668';
    const chama = '#e86937';
    const chamaMedia = '#f58b25';
    const chamaPonta = '#ffcd16';

    // Barril compacto, peito cheio e pescoço grosso de potro.
    h.box(0, 0.60, 0.045, 0.37, 0.28, 0.58, pelagem, 'body');
    h.box(0, 0.67, -0.164, 0.33, 0.34, 0.27, pelagem, 'body');
    h.box(0, 0.84, -0.22, 0.225, 0.32, 0.22, pelagem, 'body');

    h.box(0, 1.014, -0.296, 0.266, 0.22, 0.28, pelagem, 'head');
    h.box(0, 0.944, -0.449, 0.191, 0.128, 0.176, sombra, 'head');
    h.pair(0.132, 1.073, -0.193, 0.08, 0.135, 0.101, orelhas, 'head');
    h.pair(0.125, 1.033, -0.409, 0.052, 0.072, 0.078, olhos, 'head');

    // O topete cobre a testa sem chifre e se curva para trás acima das orelhas.
    h.box(0, 1.151, -0.347, 0.24, 0.176, 0.225, chamaMedia, 'head');
    h.box(-0.02, 1.229, -0.292, 0.207, 0.144, 0.27, chamaPonta, 'head');
    h.box(-0.038, 1.291, -0.152, 0.122, 0.155, 0.131, chama, 'head');
    h.box(0, 0.921, -0.083, 0.13, 0.242, 0.138, chama, 'body');
    h.box(0.014, 0.776, -0.01, 0.14, 0.138, 0.187, chamaMedia, 'body');

    // Cada casco e labareda compartilha o pivô da perna correspondente.
    h.pair(0.124, 0.326, -0.207, 0.123, 0.593, 0.136, pelagem, 'limb');
    h.pair(0.124, 0.045, -0.228, 0.139, 0.09, 0.159, cascos, 'limb');
    h.pair(0.157, 0.349, 0.233, 0.141, 0.621, 0.155, sombra, 'limb');
    h.pair(0.157, 0.045, 0.218, 0.155, 0.09, 0.167, cascos, 'limb');
    h.pair(0.174, 0.396, -0.156, 0.106, 0.221, 0.14, chamaMedia, 'limb');
    h.pair(0.195, 0.407, 0.281, 0.102, 0.222, 0.153, chama, 'limb');

    // Pluma larga e erguida, em contraste com a cauda alongada de Rapidash.
    h.box(0, 0.644, 0.342, 0.162, 0.173, 0.203, chama, 'tail');
    h.box(0, 0.762, 0.444, 0.267, 0.203, 0.252, chama, 'tail');
    h.box(-0.023, 0.87, 0.493, 0.305, 0.186, 0.267, chamaMedia, 'tail');
    h.box(0.045, 0.999, 0.568, 0.189, 0.167, 0.197, chamaPonta, 'tail');
  },
};

// #78 Rapidash — ficha /tmp/opencode/refs/rapidash.json.
const RAPIDASH: SpeciesArt = {
  build(h) {
    const pelagem = '#f1e9c8';
    const sombra = '#d9d0ad';
    const orelhas = '#c2957b';
    const chifreBase = '#c9ae80';
    const chifrePonta = '#fff3d4';
    const chama = '#e16442';
    const chamaMedia = '#f18b34';
    const chamaPonta = '#ffd34a';
    const cascos = '#374d77';
    const olhos = '#5b3e3a';

    // Barril comprido e peito alto; a nuca envolve o pivô da cabeça.
    h.box(0, 0.86, 0.075, 0.28, 0.22, 0.59, pelagem, 'body');
    h.box(0, 0.95, -0.165, 0.23, 0.42, 0.25, sombra, 'body');
    h.box(0, 1.15, -0.235, 0.16, 0.45, 0.18, pelagem, 'body');

    h.box(0, 1.30, -0.32, 0.16, 0.18, 0.25, pelagem, 'head');
    h.box(0, 1.21, -0.46, 0.11, 0.12, 0.18, sombra, 'head');
    h.pair(0.079, 1.40, -0.23, 0.042, 0.125, 0.072, orelhas, 'head');
    // A testa livre de fogo sustenta um único chifre de marfim, mais alto
    // que as orelhas e a crina, com a base em sombra e a ponta clara.
    h.box(0, 1.429, -0.426, 0.057, 0.15, 0.095, chifreBase, 'head');
    h.box(0, 1.555, -0.454, 0.039, 0.14, 0.075, pelagem, 'head');
    h.box(0, 1.685, -0.482, 0.030, 0.14, 0.052, chifrePonta, 'head');
    // A cabeça encobre o centro da caixa, deixando só um olho de cada lado.
    h.box(0, 1.33, -0.372, 0.18, 0.025, 0.055, olhos, 'head');

    // As dianteiras entram no peito; os jarretes, mais abertos e recuados,
    // entram na garupa. Cascos e chamas compartilham o pivô da respectiva perna.
    h.pair(0.097, 0.440, -0.22, 0.075, 0.82, 0.093, pelagem, 'limb');
    h.pair(0.097, 0.038, -0.235, 0.093, 0.075, 0.126, cascos, 'limb');
    h.pair(0.125, 0.586, 0.277, 0.097, 0.51, 0.177, sombra, 'limb');
    h.pair(0.146, 0.220, 0.311, 0.08, 0.37, 0.093, pelagem, 'limb');
    h.pair(0.146, 0.038, 0.294, 0.105, 0.075, 0.122, cascos, 'limb');
    h.pair(0.177, 0.245, 0.356, 0.077, 0.19, 0.103, chamaMedia, 'limb');

    // A crina nasce na nuca e cresce para trás, com amarelo nas pontas.
    h.box(0, 0.99, -0.043, 0.18, 0.37, 0.21, chama, 'body');
    h.box(0.015, 1.20, -0.084, 0.19, 0.34, 0.16, chamaMedia, 'body');
    h.box(-0.022, 1.36, -0.064, 0.145, 0.20, 0.15, chamaMedia, 'body');
    h.box(-0.058, 1.455, 0.020, 0.092, 0.127, 0.16, chamaPonta, 'body');
    // A raiz entra na garupa para manter a cauda presa durante o balanço.
    h.box(0, 0.87, 0.346, 0.15, 0.16, 0.18, chama, 'tail');
    h.box(0.033, 0.94, 0.488, 0.145, 0.19, 0.23, chamaMedia, 'tail');
    h.box(0.062, 1.035, 0.637, 0.095, 0.145, 0.21, chamaPonta, 'tail');
  },
};

// #79 Slowpoke — ficha /tmp/opencode/refs/slowpoke.json.
const SLOWPOKE: SpeciesArt = {
  build(h) {
    const pele = '#eaa4b1';
    const sombra = '#d18a99';
    const peleLuz = '#edafbd';
    const orelhas = '#d996a7';
    const focinho = '#f1dfba';
    const labio = '#d7c299';
    const boca = '#78505c';
    const lingua = '#db9fab';
    const branco = '#fbf7f6';
    const pupila = '#38272e';
    const pontaCauda = '#f6d5de';

    // O ventre comprido quase roça o chão; o dorso e a testa se unem sem pescoço.
    h.box(0, 0.124, -0.02, 0.58, 0.18, 0.94, sombra, 'body');
    h.box(0, 0.262, 0.015, 0.65, 0.25, 0.982, pele, 'body');
    h.box(0, 0.361, 0.057, 0.536, 0.188, 0.728, pele, 'body');
    h.box(0, 0.302, -0.378, 0.655, 0.342, 0.439, pele, 'head');
    h.box(0, 0.434, -0.391, 0.52, 0.142, 0.321, peleLuz, 'head');
    h.pair(0.292, 0.466, -0.404, 0.146, 0.103, 0.152, orelhas, 'head');
    h.pair(0.289, 0.512, -0.401, 0.099, 0.077, 0.107, pele, 'head');
    h.pair(0.205, 0.405, -0.59, 0.139, 0.129, 0.051, branco, 'head');
    h.pair(0.209, 0.425, -0.623, 0.026, 0.029, 0.034, pupila, 'head');

    // Focinho creme largo e rombo, com o sorriso aberto logo abaixo.
    h.box(0, 0.161, -0.553, 0.481, 0.167, 0.175, labio, 'head');
    h.box(0, 0.183, -0.641, 0.411, 0.105, 0.043, boca, 'head');
    h.box(0, 0.151, -0.658, 0.294, 0.059, 0.04, lingua, 'head');
    h.box(0, 0.273, -0.593, 0.612, 0.099, 0.167, focinho, 'head');
    h.box(0, 0.337, -0.592, 0.452, 0.097, 0.144, focinho, 'head');

    // Patas curtas e baixas; as unhas dianteiras acompanham as patas na passada.
    h.pair(0.256, 0.07, -0.462, 0.211, 0.14, 0.302, pele, 'limb');
    h.pair(0.267, 0.06, 0.373, 0.223, 0.12, 0.329, pele, 'limb');
    h.pair(0.279, 0.03, -0.613, 0.082, 0.06, 0.077, branco, 'limb');

    // A base grossa sai da garupa; o arco se alonga sobre o dorso e afina até a ponta clara.
    h.box(0, 0.381, 0.443, 0.308, 0.338, 0.294, sombra, 'tail');
    h.box(0.013, 0.529, 0.561, 0.276, 0.315, 0.285, pele, 'tail');
    h.box(0.008, 0.695, 0.568, 0.232, 0.256, 0.245, pele, 'tail');
    h.box(-0.01, 0.827, 0.493, 0.192, 0.213, 0.244, pele, 'tail');
    h.box(-0.035, 0.885, 0.351, 0.153, 0.137, 0.263, peleLuz, 'tail');
    h.box(-0.055, 0.871, 0.189, 0.105, 0.095, 0.231, pontaCauda, 'tail');
  },
};

// #80 Slowbro — ficha /tmp/opencode/refs/slowbro.json.
const SLOWBRO: SpeciesArt = {
  build(h) {
    const pele = '#e58da9';
    const sombra = '#cb7895';
    const peleLuz = '#efa4b9';
    const focinho = '#f3edc8';
    const labio = '#d7c6a0';
    const boca = '#72485f';
    const lingua = '#e88eae';
    const branco = '#faf7f4';
    const pupila = '#392738';
    const ventreFaixa = '#e8dcb1';
    const ventreBase = '#d4c197';
    const concha = '#9ba8bf';
    const conchaLuz = '#b4c4d6';
    const conchaSombra = '#6d7897';
    const bocaConcha = '#4b3b58';

    // Tronco em pera com três faixas de ventre, recuando na direção dos pés.
    h.box(0, 0.49, 0.027, 0.736, 0.626, 0.602, sombra, 'body');
    h.box(0, 0.889, 0.005, 0.617, 0.49, 0.491, pele, 'body');
    h.box(0, 0.302, -0.238, 0.455, 0.167, 0.239, ventreBase, 'body');
    h.box(0, 0.417, -0.267, 0.564, 0.143, 0.243, ventreFaixa, 'body');
    h.box(0, 0.539, -0.266, 0.541, 0.133, 0.219, focinho, 'body');

    h.box(0, 1.247, -0.092, 0.572, 0.485, 0.447, pele, 'head');
    h.pair(0.268, 1.480, -0.047, 0.191, 0.171, 0.174, peleLuz, 'head');
    h.pair(0.162, 1.339, -0.319, 0.124, 0.173, 0.044, branco, 'head');
    h.pair(0.159, 1.352, -0.346, 0.027, 0.04, 0.027, pupila, 'head');
    h.box(0, 1.109, -0.29, 0.462, 0.225, 0.198, labio, 'head');
    h.box(0, 1.125, -0.391, 0.365, 0.151, 0.053, boca, 'head');
    h.box(0, 1.079, -0.42, 0.23, 0.061, 0.026, lingua, 'head');
    h.box(0, 1.232, -0.324, 0.505, 0.122, 0.222, focinho, 'head');

    h.pair(0.321, 0.718, -0.191, 0.226, 0.418, 0.267, peleLuz, 'limb');
    h.pair(0.323, 0.224, -0.069, 0.243, 0.448, 0.355, pele, 'limb');
    h.pair(0.328, 0.048, -0.256, 0.171, 0.096, 0.102, branco, 'limb');

    // Shellder morde a cauda rosa: abertura escura na base e anéis
    // cinza-azulados que se estreitam para trás, com espinhos em degraus.
    h.box(-0.071, 0.262, 0.337, 0.301, 0.239, 0.349, pele, 'tail');
    h.box(-0.193, 0.455, 0.499, 0.583, 0.51, 0.431, concha, 'tail');
    h.box(-0.219, 0.623, 0.691, 0.524, 0.482, 0.372, conchaLuz, 'tail');
    h.box(-0.243, 0.791, 0.835, 0.361, 0.337, 0.273, concha, 'tail');
    h.box(-0.265, 0.964, 0.922, 0.158, 0.184, 0.144, conchaSombra, 'tail');
    h.box(-0.462, 0.719, 0.681, 0.151, 0.146, 0.151, conchaLuz, 'tail');
    h.box(-0.478, 0.348, 0.366, 0.059, 0.177, 0.179, bocaConcha, 'tail');
    h.box(-0.484, 0.516, 0.403, 0.043, 0.064, 0.136, branco, 'tail');
  },
};

// #81 Magnemite — ficha /tmp/opencode/refs/magnemite.json.
// Silhueta: esfera metálica clara de UM olho, flutuante; dois ímãs em
// ferradura laterais (peças soltas → floating+note), pontas vermelha/azul;
// parafuso de cabeça-disco no topo. Autoria com bbox alvo 1.4 × 1.0 (a razão
// do porte 1.15×0.82) — Magnemite é mais largo que alto.
const MAGNEMITE: SpeciesArt = {
  build(h) {
    const aco = '#b4cbd6';           // corpo metálico claro
    const acoLuz = '#e8f0f4';        // topo iluminado
    const acoSombra = '#8fa8b8';     // base em sombra
    const branco = '#f4f8fa';        // esclera do olho
    const pupila = '#1a1a1e';
    const ima = '#9aa8b4';           // ferraduras cinza-metálicas
    const vermelho = '#d04850';      // ponta vermelha do ímã
    const azul = '#3e78c8';          // ponta azul do ímã
    const parafuso = '#98a8bc';
    const fenda = '#5a6a80';

    // --- Esfera central: núcleo + faixas de topo/base arredondando ---
    h.box(0, 0.40, 0, 0.40, 0.40, 0.42, aco, 'body', { name: 'corpo' });
    h.box(0, 0.615, 0, 0.26, 0.09, 0.28, acoLuz, 'body', { name: 'corpoTopo' });
    h.box(0, 0.155, 0, 0.26, 0.09, 0.28, acoSombra, 'body', { name: 'corpoBase' });

    // --- Olho único: esclera branca grande central + pupila pontual ---
    // A esclera é a peça de cabeça: Magnemite é corpo-cabeça único e o olho
    // é o que acompanha o olhar.
    h.box(0, 0.40, -0.20, 0.26, 0.26, 0.03, branco, 'head', { name: 'olho' });
    h.box(0, 0.40, -0.219, 0.04, 0.04, 0.012, pupila, 'head', { name: 'pupila' });

    // --- Parafusos Phillips frontais inferiores (cabeça redonda prateada) ---
    h.pair(0.12, 0.245, -0.20, 0.055, 0.055, 0.04, parafuso, 'body', { name: 'philips' });

    // --- Parafuso do topo: haste rosqueada + cabeça em disco largo,
    // inclinado para trás como na arte ---
    h.box(0, 0.705, 0.10, 0.095, 0.10, 0.095, parafuso, 'body', { name: 'hasteParafuso' });
    h.box(0, 0.7825, 0.10, 0.25, 0.055, 0.22, parafuso, 'body', { name: 'discoParafuso' });
    h.box(0, 0.8125, 0.10, 0.13, 0.005, 0.035, fenda, 'body', { name: 'fendaParafuso' });

    // --- Ímãs em ferradura: peças soltas levitando ao lado do corpo
    // (floating justificado: na arte colam por magnetismo, não encaixe).
    // Ferradura em C aberta para fora: coluna vertical interna + dois braços
    // horizontais; em cada ímã uma ponta azul e uma vermelha (invertidas
    // entre os lados, como na arte oficial).
    const NOTA_IMA = 'ímã em ferradura solto: levita ao lado do corpo por magnetismo, como na arte oficial';
    for (const lado of [1, -1] as const) {
      // Coluna interna da ferradura rente à esfera: na arte os ímãs encostam
      // no corpo por magnetismo e cada ferradura quase tem a altura do corpo.
      h.box(lado * 0.23, 0.42, 0, 0.09, 0.36, 0.14, ima, 'body', { floating: true, note: NOTA_IMA });
      // Braços horizontais + ponta colorida. Na arte oficial: à direita (+X)
      // azul na ponta de cima e vermelho na de baixo; à esquerda o inverso.
      const azulEmCima = lado > 0;
      const corCima = azulEmCima ? azul : vermelho;
      const corBaixo = azulEmCima ? vermelho : azul;
      for (const [yBraco, cor] of [[0.565, corCima], [0.275, corBaixo]] as const) {
        h.box(lado * 0.40, yBraco, 0, 0.26, 0.075, 0.14, ima, 'body', { floating: true, note: NOTA_IMA });
        h.box(lado * 0.555, yBraco, 0, 0.13, 0.085, 0.14, cor, 'body', { floating: true, note: NOTA_IMA });
      }
    }
  },
};

// #82 Magneton de Kanto — ficha /tmp/opencode/refs/magneton.json.
const MAGNETON: SpeciesArt = {
  build(h) {
    const aco = '#b4cbd6';
    const acoLuz = '#c5dbe4';
    const ima = '#82929d';
    const vermelho = '#d45d65';
    const azul = '#4788cf';
    const branco = '#f4f8fa';
    const pupila = '#242932';
    const parafuso = '#9aabbf';

    // O núcleo superior une os outros dois sem fechar o vão inferior.
    // Cada olho permanece rígido com a sua cápsula metálica.
    h.box(0, 0.88, 0.04, 0.48, 0.45, 0.43, acoLuz, 'body');
    h.box(0, 1.055, 0.042, 0.34, 0.15, 0.33, aco, 'body');
    h.pair(0.33, 0.53, -0.02, 0.43, 0.41, 0.42, aco, 'body');
    h.box(0, 0.879, -0.181, 0.235, 0.237, 0.038, branco, 'body');
    h.box(0, 0.875, -0.204, 0.036, 0.044, 0.02, pupila, 'body');
    h.pair(0.365, 0.514, -0.237, 0.205, 0.218, 0.04, branco, 'body');
    h.pair(0.389, 0.511, -0.261, 0.034, 0.039, 0.02, pupila, 'body');
    // O parafuso é a única peça móvel, com a haste embutida na coroa.
    h.box(0, 1.147, 0.045, 0.11, 0.132, 0.106, ima, 'head');
    h.box(0, 1.224, 0.045, 0.224, 0.053, 0.187, parafuso, 'head');

    // Seis ferraduras em três pares: as superiores abrem para cima, as
    // médias para fora e as inferiores para baixo, separadas em profundidade.
    h.pair(0.307, 0.968, 0.06, 0.26, 0.14, 0.152, ima, 'body');
    h.pair(0.255, 1.124, 0.06, 0.082, 0.22, 0.152, vermelho, 'body');
    h.pair(0.412, 1.097, 0.06, 0.082, 0.175, 0.152, azul, 'body');
    h.pair(0.52, 0.631, 0.02, 0.12, 0.265, 0.16, ima, 'body');
    h.pair(0.636, 0.721, 0.02, 0.162, 0.086, 0.16, azul, 'body');
    h.pair(0.655, 0.543, 0.02, 0.19, 0.089, 0.16, vermelho, 'body');
    h.pair(0.238, 0.325, -0.04, 0.153, 0.203, 0.346, ima, 'body');
    h.pair(0.267, 0.209, -0.166, 0.109, 0.15, 0.086, azul, 'body');
    h.pair(0.21, 0.156, 0.093, 0.115, 0.226, 0.085, vermelho, 'body');
  },
};

// #88 Grimer — lote 19 (/tmp/opencode/refs-lote19/grimer-official.jpg + grimer-icon.png).
// Silhueta: lodo ROXO-LAVANDA ereto em monte compacto sobre base espalhada
// como poça achatada; cabeça no topo-centro com dois olhos brancos ovais,
// boca aberta escura com interior cinza-claro, dois braços curtos de lodo
// com dedos bulbosos e LISTRAS onduladas roxo-escuras em 4 bandas serrilhadas
// atravessando o corpo. Contraste com Muk: ereto e compacto. Porte 0,99×1,21.
const GRIMER: SpeciesArt = {
  build(h) {
    const lodo = '#b39cc9';
    const lodoSombra = '#9a7fb8';
    const faixa = '#6e5488';
    const branco = '#faf7f2';
    const bocaEscura = '#1a1424';
    const bocaClara = '#bcc3c8';

    // --- Monte ereto: poça achatada no chão, corpo e cabeça no topo-centro ---
    h.box(0, 0.06, 0, 0.64, 0.12, 0.54, lodoSombra, 'body', { name: 'poca' });
    h.box(0, 0.26, 0, 0.54, 0.34, 0.46, lodo, 'body', { name: 'monteBaixo' });
    h.box(0, 0.54, 0, 0.46, 0.32, 0.40, lodo, 'body', { name: 'monteAlto' });
    h.box(0, 0.80, 0, 0.38, 0.30, 0.34, lodo, 'head', { name: 'cabeca' });

    // Listras roxo-escuras horizontais em bandas degrau, acompanhando o monte.
    h.box(0, 0.17, 0, 0.60, 0.06, 0.50, faixa, 'body', { name: 'faixa1' });
    h.box(0, 0.36, 0, 0.55, 0.055, 0.47, faixa, 'body', { name: 'faixa2' });
    h.box(0, 0.55, 0, 0.48, 0.055, 0.42, faixa, 'body', { name: 'faixa3' });
    h.box(0, 0.74, 0, 0.40, 0.05, 0.36, faixa, 'head', { name: 'faixa4' });

    // Olhos brancos ovais no topo da cabeça.
    h.pair(0.095, 0.86, -0.175, 0.095, 0.13, 0.03, branco, 'head', { name: 'olhos' });

    // Boca aberta escura com interior cinza-claro na parte inferior.
    h.box(0, 0.64, -0.21, 0.26, 0.22, 0.04, bocaEscura, 'head', { name: 'boca' });
    h.box(0, 0.585, -0.235, 0.16, 0.09, 0.025, bocaClara, 'head', { name: 'bocaInterior' });

    // Braços curtos de lodo saindo das laterais, mãos e dedos bulbosos.
    h.pair(0.31, 0.46, -0.04, 0.18, 0.15, 0.16, lodo, 'limb', { name: 'bracos' });
    h.pair(0.44, 0.42, -0.08, 0.14, 0.17, 0.17, lodo, 'limb', { name: 'maos' });
    for (const lado of [1, -1] as const) {
      for (const desloc of [-0.045, 0.045]) {
        h.box(lado * 0.44 + desloc, 0.50, -0.18, 0.06, 0.09, 0.06, lodo, 'limb', { name: 'dedos' });
      }
    }

    // Pingos da poça espalhados no chão, encostados na base.
    h.pair(0.34, 0.035, -0.24, 0.20, 0.07, 0.14, lodoSombra, 'body', { name: 'pingos' });
  },
};

// #89 Muk — lote 19 (/tmp/opencode/refs-lote19/muk-official.jpg + muk-icon.png).
// Evolução de Grimer (contraste): lodo MUITO MAIOR, baixo, largo e espalhado
// em poça ampla; cabeça fundida no topo do monte com olhos brancos pequenos,
// BOCA ENORME escura no centro, braços grossos estendendo-se para os lados
// (um bem comprido lateral), listras roxo-escuras em bandas e pingos nas
// bordas da poça. Grimer é ereto e compacto; Muk é achatado. Porte 1,37×1,74.
const MUK: SpeciesArt = {
  build(h) {
    const lodo = '#ab8fc2';
    const lodoSombra = '#8f72ad';
    const faixa = '#62497e';
    const branco = '#faf7f2';
    const bocaEscura = '#171020';
    const bocaClara = '#aeb8b0';

    // --- Monte baixo e espalhado: poça ampla, corpo achatado e cúpula fundida ---
    h.box(0, 0.08, 0, 0.94, 0.16, 0.64, lodoSombra, 'body', { name: 'poca' });
    h.box(0, 0.30, 0, 0.82, 0.36, 0.58, lodo, 'body', { name: 'monte' });
    h.box(-0.05, 0.56, 0, 0.66, 0.32, 0.50, lodo, 'head', { name: 'cupula' });
    h.box(-0.08, 0.74, 0, 0.50, 0.18, 0.42, lodo, 'head', { name: 'topo' });

    // Listras roxo-escuras em bandas largas atravessando o monte baixo.
    h.box(0, 0.19, 0, 0.95, 0.07, 0.65, faixa, 'body', { name: 'faixa1' });
    h.box(-0.02, 0.40, 0, 0.84, 0.06, 0.59, faixa, 'body', { name: 'faixa2' });
    h.box(-0.05, 0.62, 0, 0.68, 0.055, 0.51, faixa, 'head', { name: 'faixa3' });

    // Olhos brancos pequenos quase no topo da cúpula fundida.
    h.pair(0.11, 0.78, -0.225, 0.09, 0.11, 0.03, branco, 'head', { name: 'olhos' });

    // BOCA ENORME escura no centro do monte, interior claro embaixo.
    h.box(-0.05, 0.48, -0.27, 0.42, 0.34, 0.06, bocaEscura, 'head', { name: 'boca' });
    h.box(-0.05, 0.395, -0.30, 0.22, 0.09, 0.03, bocaClara, 'head', { name: 'bocaInterior' });

    // Braço direito GROSSO e bem comprido estendendo-se para o lado no chão,
    // terminando em bulbo com dedos; braço esquerdo curto e grosso.
    h.box(0.52, 0.24, 0.04, 0.34, 0.19, 0.30, lodo, 'limb', { name: 'bracoDir' });
    h.box(0.74, 0.22, 0.04, 0.22, 0.20, 0.32, lodo, 'limb', { name: 'maoDir' });
    h.box(-0.48, 0.26, -0.04, 0.28, 0.20, 0.28, lodo, 'limb', { name: 'bracoEsq' });
    h.box(-0.66, 0.23, -0.06, 0.18, 0.18, 0.26, lodo, 'limb', { name: 'maoEsq' });
    for (const desloc of [-0.05, 0.05]) {
      h.box(0.78 + desloc, 0.30, -0.14, 0.07, 0.09, 0.10, lodo, 'limb', { name: 'dedosDir' });
    }

    // Braço traseiro erguendo um dedo bulboso atrás da cúpula (eleva a
    // silhueta sem levantar o monte, que segue baixo e espalhado).
    h.box(0.36, 0.62, 0.18, 0.16, 0.42, 0.18, lodo, 'limb', { name: 'bracoTraseiro' });
    h.box(0.40, 0.90, 0.18, 0.19, 0.18, 0.19, lodoSombra, 'limb', { name: 'dedoTraseiro' });

    // Pingos/gotejamentos nas bordas da poça ampla.
    h.box(-0.36, 0.04, -0.36, 0.26, 0.08, 0.16, lodoSombra, 'body', { name: 'pingo1' });
    h.box(0.32, 0.04, -0.38, 0.24, 0.08, 0.15, lodoSombra, 'body', { name: 'pingo2' });
    h.box(0.10, 0.04, 0.36, 0.22, 0.08, 0.14, lodoSombra, 'body', { name: 'pingo3' });
  },
};

// #90 Shellder — lote 20 (/tmp/opencode/refs-lote20/shellder-official.jpg + shellder-icon.png).
// Silhueta: molusco bivalve ROXO; concha de duas valvas com nervuras em
// degraus e ESPINHOS (pontas no topo e nas laterais); corpo PRETO visível no
// vão frontal entre as valvas com DOIS OLHOS BRANCOS GRANDES de pupila
// pontual olhando para cima; LÍNGUA ROSA LONGA E LARGA pendente para
// fora/baixo no centro frontal — feição decisiva. Contraste com Cloyster
// (#91, abaixo): maior, toda espinhosa e fechada, sem língua nem olhos
// brancos assim. Porte blob 0,75×1,15.
const SHELLDER: SpeciesArt = {
  build(h) {
    const concha = '#8f7fbc';
    const conchaLuz = '#a394cc';
    const conchaSombra = '#7766a8';
    const conchaEscura = '#65538f';
    const corpo = '#17121e';
    const branco = '#fafafa';
    const lingua = '#e9aeb8';
    const linguaEscura = '#c97b8c';

    // --- Valva superior: massa larga e baixa, domo e nervuras em degraus ---
    h.box(0, 1.38, 0.02, 0.96, 0.52, 0.72, concha, 'body', { name: 'valvaTopo' });
    h.box(0, 1.68, 0.06, 0.68, 0.28, 0.60, conchaLuz, 'body', { name: 'domo' });
    h.box(0, 1.52, -0.35, 0.82, 0.07, 0.06, conchaEscura, 'body', { name: 'nervura1' });
    h.box(0, 1.30, -0.35, 0.88, 0.07, 0.06, conchaLuz, 'body', { name: 'nervura2' });
    h.pair(0.33, 1.48, -0.35, 0.09, 0.28, 0.06, conchaLuz, 'body', { name: 'lamelas' });

    // --- Valva inferior apoiada no chão, com nervura frontal ---
    h.box(0, 0.48, 0.04, 0.88, 0.36, 0.66, conchaSombra, 'body', { name: 'valvaBaixo' });
    h.box(0, 0.34, -0.30, 0.72, 0.07, 0.06, conchaLuz, 'body', { name: 'nervuraBaixo' });

    // Corpo preto largo no vão frontal entre as valvas.
    h.box(0, 0.92, -0.08, 0.72, 0.58, 0.60, corpo, 'body', { name: 'corpoPreto' });

    // DOIS OLHOS BRANCOS GRANDES com pupila pontual olhando para cima.
    h.pair(0.19, 0.98, -0.40, 0.25, 0.30, 0.06, branco, 'head', { name: 'olhos' });
    h.pair(0.19, 1.06, -0.44, 0.05, 0.065, 0.03, corpo, 'head', { name: 'pupilas' });

    // LÍNGUA ROSA longa e larga pendente à frente, em três segmentos
    // afunilando, com sulco central escuro.
    h.box(0, 0.58, -0.40, 0.30, 0.36, 0.09, lingua, 'head', { name: 'lingua1' });
    h.box(0, 0.28, -0.40, 0.28, 0.34, 0.09, lingua, 'head', { name: 'lingua2' });
    h.box(0, 0.09, -0.40, 0.24, 0.22, 0.09, lingua, 'head', { name: 'linguaPonta' });
    h.box(0, 0.32, -0.455, 0.035, 0.42, 0.03, linguaEscura, 'head', { name: 'sulcoLingua' });

    // Espinhos escalonados para fora/cima: pontas no topo e laterais.
    h.pair(0.52, 1.56, 0.04, 0.22, 0.20, 0.20, conchaEscura, 'body', { name: 'espinhosTopo' });
    h.pair(0.62, 1.68, 0.04, 0.12, 0.24, 0.16, conchaLuz, 'body', { name: 'pontasTopo' });
    h.pair(0.50, 1.20, 0.06, 0.20, 0.18, 0.22, conchaEscura, 'body', { name: 'espinhosLado' });
    h.pair(0.48, 0.48, 0.06, 0.16, 0.18, 0.20, concha, 'body', { name: 'espinhosBaixo' });
  },
};

// #91 Cloyster — ficha /tmp/opencode/refs/cloyster.json.
const CLOYSTER: SpeciesArt = {
  build(h) {
    const exterior = '#837596';
    const espinhos = '#9b8cb1';
    const pontas = '#b8a8ca';
    const borda = '#bdb0cb';
    const interior = '#63536d';
    const espinhoFrontal = '#acbfcb';
    const perola = '#312941';
    const perolaSombra = '#211b30';
    const olhosDentes = '#d8d5df';

    // Abertura ovalada em dois degraus: larga no meio e fechada acima e
    // abaixo da pérola. Os lóbulos de cada valva se projetam em Z.
    h.box(0, 0.462, 0.107, 0.695, 0.506, 0.407, exterior, 'body');
    h.box(0, 0.707, 0.096, 0.527, 0.283, 0.349, exterior, 'body');
    h.box(0, 0.145, 0.081, 0.335, 0.29, 0.299, exterior, 'body');
    h.box(0, 0.451, -0.098, 0.555, 0.388, 0.161, interior, 'body');
    h.box(0, 0.473, -0.091, 0.408, 0.606, 0.152, interior, 'body');
    h.box(-0.319, 0.469, -0.113, 0.115, 0.31, 0.305, borda, 'body');
    h.box(0.317, 0.469, -0.042, 0.113, 0.311, 0.296, espinhos, 'body');
    h.box(-0.251, 0.672, -0.058, 0.154, 0.167, 0.245, borda, 'body');
    h.box(0.25, 0.676, -0.107, 0.154, 0.172, 0.218, borda, 'body');
    h.box(-0.24, 0.272, -0.039, 0.163, 0.184, 0.246, borda, 'body');
    h.box(0.231, 0.266, -0.116, 0.16, 0.188, 0.23, borda, 'body');
    h.box(0, 0.775, -0.064, 0.427, 0.092, 0.219, borda, 'body');
    h.box(0, 0.175, -0.089, 0.383, 0.109, 0.187, borda, 'body');

    // Espinhos radiais escalonados; no meio, a ponta azul-cinza avança
    // bem à frente do plano das duas valvas.
    h.pair(0.304, 0.735, 0.048, 0.201, 0.162, 0.194, espinhos, 'body');
    h.box(-0.433, 0.81, 0.012, 0.151, 0.115, 0.107, pontas, 'body');
    h.box(0.436, 0.843, 0.043, 0.143, 0.122, 0.105, pontas, 'body');
    h.pair(0.387, 0.449, 0.128, 0.177, 0.146, 0.214, espinhos, 'body');
    h.pair(0.491, 0.452, 0.106, 0.147, 0.082, 0.126, pontas, 'body');
    h.pair(0.331, 0.238, 0.072, 0.173, 0.093, 0.128, pontas, 'body');
    h.box(0, 0.681, -0.185, 0.134, 0.153, 0.248, espinhoFrontal, 'body');
    h.box(-0.023, 0.764, -0.329, 0.064, 0.113, 0.184, espinhoFrontal, 'body');

    // Pérola quase preta, menor que a abertura. Olhos em fenda e um
    // sorriso fino deixam a moldura e os espinhos dominarem a silhueta.
    h.box(0, 0.456, -0.135, 0.379, 0.211, 0.144, perolaSombra, 'head');
    h.box(0, 0.461, -0.139, 0.294, 0.276, 0.181, perola, 'head');
    h.pair(0.089, 0.48, -0.231, 0.073, 0.027, 0.026, olhosDentes, 'head');
    h.box(0, 0.412, -0.23, 0.132, 0.029, 0.026, olhosDentes, 'head');
  },
};

// #74 Geodude — lote 21, refino pós-leitura cega (/tmp/opencode/refs-lote21/geodude-official.jpg).
// Pedregulho oval arredondado SEM pernas (cinza #aba8a3, luz #b7b9b2, sombra #8d8892).
// Braços musculosos em "U" / bíceps flexionado ('body'): ombro na linha média do corpo
// (abaixo dos olhos), cotovelo saliente para FORA (x=±0.47) e antebraço curvando para cima
// até PUNHOS FECHADOS GRANDES (w=0.28) com nós de dedos verticais separados na frente (sem
// faixa horizontal de orelha!) e polegar saliente frontal-interno — leitura de mão fechada.
// Rosto ('head') com sobrancelhas em V, olhos brancos/pupila e BOCA ESCURA GROSSA (h=0.06)
// com face frontal mais negativa que a face da cabeça (não embutida nem coberta pelo corpo).
// #74 Geodude — pedregulho cinza sem pernas, sobrancelhas carrancudas e
// dois braços musculosos dobrados em bíceps com punhos cerrados no alto.
// Coordenadas em unidades normalizadas (minX=-0,47, maxX=0,47, minY=0, maxY=1,14).
// #74 Geodude — pedregulho cinza redondo sem pernas e dois braços finos
// que saem dos flancos e dobram para cima em punhos grandes e cerrados.
// Coordenadas finais (minX=-0,47, maxX=0,47, minY=0, maxY=1,14).
// #74 Geodude — pedregulho cinza redondo sem pernas, sobrancelhas em
// carranca e dois braços curvos subindo em punhos grandes de fora.
// Coordenadas finais (minX=-0,47, maxX=0,47, minY=0, maxY=1,14).
// #74 Geodude — pedregulho cinza largo e redondo sem pernas, carranca
// marcada e dois braços curtos e grossos dobrados com punhos grandes.
// Coordenadas finais (minX=-0,47, maxX=0,47, minY=0, maxY=1,14).
// #74 Geodude — pedregulho cinza redondo sem pernas com sobrancelhas em V
// carrancudo e dois braços curvos separados do corpo por um vão de ar,
// terminados em punhos grandes com dedos. Coordenadas finais
// (minX=-0,47, maxX=0,47, minY=0, maxY=1,14).
// #74 Geodude — pedregulho cinza sem pernas, facetas irregulares, carranca
// marcada e dois braços curvos de punhos cerrados ABAIXO do topo da rocha.
// Coordenadas finais (minX=-0,47, maxX=0,47, minY=0, maxY=1,14).
// #74 Geodude — pedregulho cinza sem pernas (arredondado até a base),
// carranca marcada em V e dois braços de punhos cerrados abertos para fora.
// Coordenadas finais (minX=-0,47, maxX=0,47, minY=0, maxY=1,14).
// #74 Geodude — pedregulho redondo e largo sem pernas, carranca em V e
// dois braços curvos à frente dos flancos com punhos cerrados grandes.
// Coordenadas finais (minX=-0,47, maxX=0,47, minY=0, maxY=1,14).
const GEODUDE: SpeciesArt = {
  build(h) {
    const rocha = '#aba8a3';
    const rochaLuz = '#c6c2b9';
    const rochaSombra = '#8d8892';
    const sobr = '#52475d';
    const olho = '#f2f4f6';
    const pupila = '#1e1a22';
    const boca = '#3b3341';

    // Pedregulho ovoide arredondado no chão e no topo, largo (x até ±0,39).
    h.box(0, 0.09, 0.02, 0.52, 0.18, 0.46, rochaSombra, 'body');
    h.box(0, 0.25, 0.02, 0.72, 0.24, 0.62, rocha, 'body');
    h.box(0, 0.52, 0.02, 0.78, 0.32, 0.68, rocha, 'body');
    h.box(-0.01, 0.80, 0.02, 0.72, 0.28, 0.62, rocha, 'body');
    h.box(-0.09, 0.99, 0.01, 0.46, 0.22, 0.42, rocha, 'body');
    h.box(-0.11, 1.06, -0.02, 0.24, 0.16, 0.28, rochaLuz, 'body'); // lasca irregular (topo 1,14)
    h.box(0.13, 1.03, 0.05, 0.18, 0.12, 0.22, rochaSombra, 'body');
    // Facetas sombreadas laterais na própria rocha.
    h.pair(0.38, 0.56, 0.04, 0.04, 0.24, 0.34, rochaSombra, 'body');

    // Face frontal na rocha (frente em z = -0,33), carranca em V.
    h.pair(0.11, 0.56, -0.335, 0.13, 0.10, 0.03, olho, 'head');
    h.pair(0.095, 0.56, -0.355, 0.045, 0.06, 0.025, pupila, 'head');
    h.box(0.125, 0.635, -0.335, 0.10, 0.045, 0.03, sobr, 'head');
    h.box(0.055, 0.61, -0.335, 0.08, 0.045, 0.03, sobr, 'head');
    h.box(-0.125, 0.635, -0.335, 0.10, 0.045, 0.03, sobr, 'head');
    h.box(-0.055, 0.61, -0.335, 0.08, 0.045, 0.03, sobr, 'head');
    h.box(0, 0.39, -0.335, 0.16, 0.035, 0.03, boca, 'head');

    // Dois braços CURVADOS À FRENTE dos flancos (z negativo, não no meio do
    // corpo) e para fora até ±0,47: antebraço de fora + punho grande na altura
    // do meio da rocha (nunca acima dela). Peças vizinhas se sobrepõem em X.
    h.pair(0.32, 0.36, -0.24, 0.20, 0.16, 0.20, rochaSombra, 'body');
    h.pair(0.405, 0.50, -0.26, 0.13, 0.22, 0.16, rocha, 'body');
    h.pair(0.37, 0.73, -0.25, 0.20, 0.28, 0.20, rocha, 'body');
    h.pair(0.37, 0.82, -0.36, 0.15, 0.06, 0.04, rochaLuz, 'body');
  },
};

// #75 Graveler — lote 21, refino pós-leitura cega (/tmp/opencode/refs-lote21/graveler-official.jpg).
// Corpo-disco ARREDONDADO (fim do retângulo azul "calça"): miolo azul-petróleo (#54666d) tocando o chão,
// base arredondada com lóbulos laterais, transição intermediária (#87958c/#9da996) com borda irregular
// serrilhada, carapaça sálvia oval (#b4bead/#c6ccbe) e manchas de relevo. Braços largos saindo dos
// ombros superiores para FORA da silhueta do corpo, terminando em MÃOS GRANDES (#7d8c78) com TRÊS GARRAS
// LONGAS ABERTAS EM LEQUE separadas por vãos de ar (#586a56/#6b7b67). Olhos estreitos bravos (#f4f7f2)
// sob sobrancelhas duras (#2c2f2b) e boca rosa curta limpa (#e384a6, sem contorno preto de caveira).
// #75 Graveler — rocha larga e facetada com faixa inferior azul-acinzentada,
// quatro braços (dois superiores musculosos e dois inferiores de garras
// compridas), olhos carrancudos e boca rosada aberta.
// Coordenadas normalizadas (minX=-0,565, maxX=0,565, minY=0, maxY=1,4).
// #75 Graveler — rocha larga facetada com base azul-acinzentada e QUATRO
// braços laterais curtos (dois por lado, escalonados) com mãos de garras.
// Coordenadas finais (minX=-0,565, maxX=0,565, minY=0, maxY=1,4).
// #75 Graveler — rocha larga facetada de base azul-acinzentada com QUATRO
// braços curtos e separados do corpo (dois por lado) terminados em mãos
// de pedra com garras. Coordenadas finais (minX=-0,565, maxX=0,565,
// minY=0, maxY=1,4).
// #75 Graveler — rocha larga facetada com base azul-acinzentada integrada
// e QUATRO braços curtos saindo dos flancos com mãos e garras de pedra.
// Coordenadas finais (minX=-0,565, maxX=0,565, minY=0, maxY=1,4).
// #75 Graveler — rocha larga e baixa de cintura azul-acinzentada e boca
// rosada grande aberta, com QUATRO braços laterais de mãos de garras.
// Coordenadas finais (minX=-0,565, maxX=0,565, minY=0, maxY=1,4).
// #75 Graveler — rocha larga e baixa de cintura azul-acinzentada, boca
// rosada grande aberta e QUATRO braços à frente dos flancos com garras.
// Coordenadas finais (minX=-0,565, maxX=0,565, minY=0, maxY=1,4).
const GRAVELER: SpeciesArt = {
  build(h) {
    const pedra = '#b4bead';
    const pedraClara = '#c6ccbe';
    const pedraLuz = '#d8dfd0';
    const azulRocha = '#869697';
    const azulRochaEsc = '#6b7d80';
    const mao = '#95a38d';
    const garra = '#586a56';
    const linha = '#2c2f2b';
    const olho = '#f4f7f2';
    const bocaRosa = '#e384a6';
    const bocaFundo = '#5a3646';

    // Rocha ovoide baixa e larga (x até ±0,43), base arredondada no chão.
    h.box(0, 0.09, 0.06, 0.54, 0.18, 0.52, azulRochaEsc, 'body');
    h.box(0, 0.26, 0.06, 0.76, 0.24, 0.68, azulRocha, 'body');
    h.box(0, 0.46, 0.06, 0.86, 0.20, 0.74, azulRocha, 'body');
    h.box(0, 0.68, 0.06, 0.88, 0.30, 0.78, pedra, 'body');
    h.box(-0.02, 0.98, 0.06, 0.78, 0.34, 0.70, pedra, 'body');
    h.box(-0.06, 1.23, 0.05, 0.58, 0.24, 0.52, pedra, 'body');
    h.box(-0.10, 1.31, 0.02, 0.32, 0.18, 0.34, pedraClara, 'body');
    h.box(-0.06, 1.37, 0.04, 0.22, 0.06, 0.24, pedraLuz, 'body'); // topo exato 1,40

    // Face frontal na rocha: olhos carrancudos e boca ROSADA grande.
    h.pair(0.12, 0.93, -0.34, 0.14, 0.09, 0.04, olho, 'head');
    h.pair(0.12, 0.99, -0.345, 0.17, 0.04, 0.04, linha, 'head');
    h.pair(0.105, 0.93, -0.365, 0.045, 0.045, 0.025, linha, 'head');
    h.box(0, 0.75, -0.34, 0.27, 0.15, 0.04, bocaFundo, 'head');
    h.box(0, 0.73, -0.36, 0.23, 0.11, 0.03, bocaRosa, 'head');

    // QUATRO braços À FRENTE dos flancos (z≈-0,30..-0,42, fora da frente da
    // rocha), separados em X/Z e em altura para aparecerem nos 3 ângulos.
    h.pair(0.43, 0.93, -0.32, 0.22, 0.20, 0.22, pedra, 'body');    // antebraço sup. horizontal (y .83..1,03)
    h.pair(0.515, 0.90, -0.42, 0.10, 0.18, 0.12, mao, 'body');    // mão sup. (topo 0,99 << topo da rocha)
    h.pair(0.515, 0.79, -0.46, 0.07, 0.06, 0.08, garra, 'body');
    h.pair(0.43, 0.48, -0.32, 0.20, 0.18, 0.22, azulRocha, 'body'); // antebraço inf. (y .39..0,57, vão 0,83-0,57 = 0,26)
    h.pair(0.505, 0.42, -0.42, 0.12, 0.16, 0.14, mao, 'body');
    h.pair(0.55, 0.90, -0.42, 0.03, 0.12, 0.10, mao, 'body');      // extremo exato ±0,565
  },
};

// #84 Doduo — lote 21, refeito do zero (/tmp/opencode/refs-lote21/doduo-official.jpg + /tmp/opencode/refs/doduo.json).
// Corpo ovo marrom uniforme e fofo (#b97c44, camadas arredondadas sem peito creme retangular,
// com tufos laterais de penas e rabinho). DUAS pernas longas cáqui (#a89d79) com pés de 2
// dedos compridos à frente (-Z) separados por vão ('limb' nível D → exatamente 2 clusters
// L/R coesos com pivô no quadril). Dois pescoços MUITO LONGOS verde-oliva escuros (#323c2b)
// divergem em V bem aberto com amplo vão de ar ('head' com as cabeças, bases fundas no ovo).
// Cabeças marrons arredondadas com olho preto brilhante (#141214 + brilho #ffffff) e bicos
// LONGOS finos marfim (#dcc48e/#c7ad72) projetados para frente (-Z) em 2 degraus afunilados
// alinhados sob cada cabeça (não barras horizontais de lado!). Porte 1.03×1.17.
const DODUO: SpeciesArt = {
  build(h) {
    const penas = '#b97c44';
    const penasLuz = '#c98e55';
    const penasSombra = '#9b6838';
    const pescoco = '#323c2b';
    const bico = '#dcc48e';
    const bicoPonta = '#c7ad72';
    const perna = '#a89d79';
    const preto = '#141214';
    const brilho = '#ffffff';

    // Pernas e pés cáqui ('limb' → 2 clusters L/R em nível D).
    h.pair(0.17, 0.20, 0.02, 0.07, 0.38, 0.085, perna, 'limb');
    h.pair(0.208, 0.04, -0.11, 0.048, 0.08, 0.30, perna, 'limb');
    h.pair(0.132, 0.04, -0.11, 0.048, 0.08, 0.30, perna, 'limb');

    // Corpo ovo marrom arredondado + tufos laterais de penas + rabinho ('body').
    h.box(0, 0.32, 0.03, 0.38, 0.12, 0.38, penasSombra, 'body');
    h.box(0, 0.49, 0.03, 0.48, 0.24, 0.46, penas, 'body');
    h.box(0, 0.65, 0.04, 0.38, 0.12, 0.38, penasLuz, 'body');
    h.pair(0.245, 0.49, 0.03, 0.06, 0.16, 0.28, penas, 'body');
    h.box(0, 0.57, 0.28, 0.18, 0.12, 0.14, penasSombra, 'body');

    // Dois pescoços LONGOS verde-escuros em V bem aberto ('head', 3 degraus por lado).
    for (const lado of [1, -1] as const) {
      h.chain(lado * 0.10, 0.54, 0.0, lado * 0.05, 0.165, 0.0, 3,
        [[0.08, 0.23, 0.08], [0.074, 0.23, 0.074], [0.07, 0.23, 0.07]] as const,
        pescoco, 'head');
    }

    // Cabeças arredondadas (maxY=1.17 exato), bicos longos finos para -Z e olhos pretos.
    h.pair(0.24, 1.065, -0.02, 0.22, 0.20, 0.22, penas, 'head');
    h.pair(0.245, 1.02, -0.20, 0.11, 0.068, 0.24, bico, 'head');
    h.pair(0.26, 1.012, -0.38, 0.06, 0.042, 0.24, bicoPonta, 'head');
    h.pair(0.235, 1.10, -0.135, 0.06, 0.058, 0.05, preto, 'head');
    h.pair(0.226, 1.112, -0.16, 0.022, 0.022, 0.024, brilho, 'head');
  },
};

// #85 Dodrio — lote 21, refino pós-leitura cega (/tmp/opencode/refs-lote21/dodrio-official.jpg).
// Três cabeças marrons (#b57a3e) largamente separadas (central alta em x=0, laterais muito abertas
// em x=±0.48 com vão de ar nítido, em 3 alturas diferentes — não empilham umas atrás das outras),
// cada uma com bico claro de 2 segmentos (#dcb972/#987547) projetado para -Z (leve divergência X mínima,
// sem barras horizontais de "orelha") e olho branco (#f5f2e8) bem exposto. Três pescoços longos
// bege-creme (#e2c58f) em V com vãos claros entre eles (pescoço girando com a cabeça em 'head' como
// no Doduo de 99/100 para nunca descolar em yaw=±0.8). Tronco marrom arredondado (#b97a42) SEM cinto
// verde: só 2 tufos verdes laterais baixos e 1 pluma fina varrida para trás (+Z). Cauda rosa
// (#f4818b/#ea6d7e) em 3 penas finas separadas ('tail' com pivô dentro da garupa). Pernas longas cáqui
// com pés ('limb' nível D, exatamente 2 clusters L/R). Porte 1.41×1.65.
// #85 Dodrio — avestruz de três cabeças castanhas em leque sobre pescoços
// creme afastados, bicos em leque, penas verde-escuras na base e leque
// caudal rosa. Coordenadas normalizadas (minX=-0,705, maxX=0,705,
// minY=0, maxY=1,65).
// #85 Dodrio — três cabeças castanhas em leque aberto com bicos apontando
// para fora, penas verde-escuras arrepiadas atrás dos pescoços, corpo
// marrom redondo e cauda rosa pequena ATRÁS. Coordenadas finais
// (minX=-0,705 nos bicos externos, maxX=0,705, minY=0, maxY=1,65).
const DODRIO: SpeciesArt = {
  build(h) {
    const cabeca = '#b57a3e';
    const corpo = '#b97a42';
    const corpoLuz = '#cf9155';
    const corpoSombra = '#9f6837';
    const bico = '#e3c384';
    const bicoPonta = '#987547';
    const olho = '#f5f2e8';
    const verdeEsc = '#2c4224';
    const pescoco = '#e2c58f';
    const cauda = '#f4818b';
    const cauda2 = '#ea6d7e';
    const perna = '#d9b778';

    // Pernas longas e finas com pés de três dedos tocando y=0.
    h.pair(0.16, 0.29, 0.06, 0.07, 0.58, 0.08, perna, 'limb');
    h.pair(0.16, 0.045, -0.05, 0.15, 0.09, 0.26, perna, 'limb');

    // Corpo redondo e fofo; saia e penas dorsais verde-escuras.
    h.box(0, 0.58, 0.06, 0.50, 0.20, 0.48, verdeEsc, 'body');
    h.box(0, 0.78, 0.06, 0.66, 0.32, 0.64, corpo, 'body');
    h.box(0, 1.00, 0.05, 0.48, 0.16, 0.48, corpoLuz, 'body');
    // Tufo de penas escuras arrepiadas atrás dos pescoços.
    h.box(0, 1.14, 0.22, 0.30, 0.16, 0.18, verdeEsc, 'body');
    h.pair(0.16, 1.12, 0.20, 0.10, 0.14, 0.16, verdeEsc, 'body');
    // Cauda rosa curta centrada ATRÁS (+Z), nunca nas laterais.
    h.box(0, 0.74, 0.44, 0.26, 0.12, 0.28, cauda, 'tail');
    h.box(0, 0.82, 0.58, 0.20, 0.08, 0.14, cauda2, 'tail');

    // Pescoço central + cabeça principal no topo (maxY=1,65).
    h.box(0, 1.28, 0.0, 0.085, 0.36, 0.09, pescoco, 'head');
    h.box(0, 1.535, -0.04, 0.27, 0.23, 0.27, cabeca, 'head');
    h.box(0, 1.50, -0.24, 0.11, 0.08, 0.20, bico, 'head');
    h.box(0, 1.49, -0.37, 0.07, 0.055, 0.10, bicoPonta, 'head');
    h.pair(0.10, 1.57, -0.17, 0.06, 0.055, 0.04, olho, 'head');

    // Cabeças externas mais baixas, inclinadas para fora: pescoços em
    // degraus diagonais e bicos apontando para fora (tocam ±0,705).
    h.pair(0.14, 1.17, 0.0, 0.08, 0.20, 0.09, pescoco, 'head');
    h.pair(0.25, 1.26, -0.02, 0.10, 0.16, 0.09, pescoco, 'head');
    h.pair(0.40, 1.34, -0.05, 0.27, 0.23, 0.26, cabeca, 'head');
    h.pair(0.56, 1.31, -0.13, 0.20, 0.075, 0.16, bico, 'head');
    h.pair(0.68, 1.30, -0.17, 0.05, 0.05, 0.11, bicoPonta, 'head');
    h.pair(0.44, 1.39, -0.18, 0.10, 0.05, 0.04, olho, 'head');
  },
};

// #62 Poliwrath — lote 22 (/tmp/opencode/refs-lote22/poliwrath-official.jpg + poliwrath-icon.png).
// Bípede de luta azul largo e arredondado, sem cauda, pernas abertas firmes no
// chão (minY = 0, coxa+pé no mesmo cluster limb L/R de nível D). Cabeça e tronco
// fundidos num domo contínuo até y = 1,78 com olhos brancos grandes e próximos
// sob pálpebras azuis escuras rentes (carranca) e boca rosa pequena logo abaixo
// dos olhos. Barriga oval branca grande (y 0,62..1,22) com margem branca larga e
// espiral preta fina (t = 0,05) de 8 segmentos contínuos com canais limpos.
// Braços azuis e luvas brancas grandes globulares à frente-lateral acima da
// linha média da barriga, tocando x = ±0,55 exato. Porte 1,10×1,78.
const POLIWRATH: SpeciesArt = {
  build(h) {
    const azul = '#3f82c4';
    const azulEsc = '#1f4f82';
    const azulPele = '#3580c8';
    const branco = '#f4f6f8';
    const preto = '#161a22';
    const rosa = '#d96b7b';

    h.pair(0.30, 0.10, -0.10, 0.34, 0.20, 0.44, azul, 'limb');
    h.pair(0.26, 0.30, 0.02, 0.30, 0.28, 0.42, azul, 'limb');

    // Tronco robusto azul (mais escuro e encorpado que Poliwag/Poliwhirl).
    h.box(0, 0.84, 0.02, 0.90, 0.78, 0.74, azulPele, 'body');

    // Barriga branca grande com espiral preta bem desenhada (linha grossa
    // contínua em forma de espiral quadrada arredondada de 2 voltas).
    h.box(0, 0.68, -0.34, 0.50, 0.24, 0.14, branco, 'body');
    h.box(0, 0.87, -0.34, 0.68, 0.26, 0.14, branco, 'body');
    h.box(0, 1.05, -0.33, 0.50, 0.18, 0.12, branco, 'body');
    h.box(0, 1.02, -0.40, 0.38, 0.05, 0.10, preto, 'body');
    h.box(0.17, 0.90, -0.40, 0.05, 0.26, 0.10, preto, 'body');
    h.box(0, 0.78, -0.40, 0.38, 0.05, 0.10, preto, 'body');
    h.box(-0.17, 0.88, -0.40, 0.05, 0.20, 0.10, preto, 'body');
    h.box(-0.02, 0.96, -0.40, 0.24, 0.05, 0.10, preto, 'body');
    h.box(-0.12, 0.90, -0.40, 0.05, 0.14, 0.10, preto, 'body');
    h.box(-0.04, 0.84, -0.40, 0.16, 0.05, 0.10, preto, 'body');
    h.box(0.03, 0.89, -0.40, 0.05, 0.11, 0.10, preto, 'body');

    // Braços azuis fortes erguidos com punhos azuis (externo exato ±0,55).
    h.pair(0.43, 1.24, -0.04, 0.24, 0.34, 0.30, azulPele, 'body');
    h.pair(0.40, 1.06, -0.24, 0.28, 0.28, 0.28, azul, 'body');

    // Cabeça azul quadrada de lutador (boca/máscara escura abaixo dos olhos).
    h.box(0, 1.38, -0.09, 0.90, 0.38, 0.58, azulPele, 'head');
    h.box(0, 1.64, -0.07, 0.62, 0.28, 0.50, azulPele, 'head');     // topo 1,78

    // Sobrancelha PESADA em "V" carrancudo real (degraus inclinados, mais
    // alta nas laterais e descendo ao centro, em azul-quase-preto!) +
    // olhos finos brancos por baixo da tampa.
    h.box(0.22, 1.60, -0.37, 0.24, 0.11, 0.12, azulEsc, 'head');
    h.box(0.07, 1.54, -0.37, 0.20, 0.10, 0.12, azulEsc, 'head');
    h.box(-0.22, 1.60, -0.37, 0.24, 0.11, 0.12, azulEsc, 'head');
    h.box(-0.07, 1.54, -0.37, 0.20, 0.10, 0.12, azulEsc, 'head');
    // Olhos: pupila preta grande com pequena margem branca abaixo da tampa
    h.pair(0.16, 1.44, -0.36, 0.22, 0.09, 0.10, preto, 'head');
    h.box(0, 1.25, -0.35, 0.30, 0.06, 0.10, '#1d2c40', 'head');    // boca escura reta e brava (SEM rosa largo)
  },
};

// #86 Seel — lote 22 (/tmp/opencode/refs-lote22/seel-official.jpg + seel-icon.png).
// Filhote de foca branco-azulado deitado e curvado (sombreado azul-cinza para
// volume real no motor Aurora): corpo baixo e comprido no chão, cabeça redonda
// em cúpula projetada à frente (coroa tocando maxY = 1,21) com chifrinho creme
// MINÚSCULO na testa, olhos pretos grandes e lisos, nariz rosa-acinzentado e
// lábio creme fino com pontinha de língua. Remos dianteiros largos abertos nos
// lados (±0,395 exato) e cauda bifurcada em leque horizontal chato atrás.
// Sem 'limb'/'wing': barbatanas em 'body' e cauda em 'tail'. Porte 0,79×1,21.
const SEEL: SpeciesArt = {
  build(h) {
    const pele = '#dce6ee';
    const sombra = '#b8c9d8';
    const creme = '#efe3bf';
    const nariz = '#8a5d67';
    const lingua = '#d88ea2';
    const olho = '#1b2028';

    // Corpo de foca baixo e comprido deitado no chão (base sombra minY = 0).
    h.box(0, 0.11, 0.12, 0.64, 0.22, 0.88, sombra, 'body');
    h.box(0, 0.26, 0.16, 0.62, 0.34, 0.80, pele, 'body');
    h.box(0, 0.40, 0.22, 0.46, 0.24, 0.50, pele, 'body');
    h.box(0, 0.26, -0.22, 0.56, 0.30, 0.36, pele, 'body');

    // Remos dianteiros abertos para os lados e para a frente (±0,395 exato).
    h.pair(0.30, 0.16, -0.26, 0.19, 0.20, 0.30, pele, 'body');
    h.pair(0.30, 0.06, -0.30, 0.19, 0.12, 0.30, sombra, 'body');

    // Cauda bifurcada em leque horizontal chato (pedúnculo conectado em X).
    h.box(0, 0.38, 0.52, 0.26, 0.20, 0.30, pele, 'tail');
    h.pair(0.22, 0.50, 0.62, 0.30, 0.12, 0.24, pele, 'tail');

    // Cabeça redonda suave (cúpula 0,58 → 0,48 → 0,32, topo y = 1,21).
    h.box(0, 0.68, -0.22, 0.58, 0.32, 0.48, pele, 'head');
    h.box(0, 0.90, -0.21, 0.48, 0.28, 0.42, pele, 'head');
    h.box(0, 1.10, -0.20, 0.32, 0.22, 0.32, pele, 'head');
    // Chifrinho creme minúsculo integrado na frente da coroa (topo em 1,19).
    h.box(0, 1.14, -0.36, 0.06, 0.10, 0.08, creme, 'head');
    // Focinho curto com nariz pequeno e lábio creme fino.
    h.box(0, 0.68, -0.47, 0.28, 0.16, 0.12, pele, 'head');
    h.box(0, 0.75, -0.53, 0.08, 0.05, 0.06, nariz, 'head');
    h.box(0, 0.65, -0.53, 0.24, 0.06, 0.06, creme, 'head');
    h.box(0, 0.615, -0.54, 0.08, 0.04, 0.06, lingua, 'head');
    // Olhos pretos grandes e lisos na face frontal, próximos.
    h.pair(0.11, 0.89, -0.42, 0.11, 0.14, 0.12, olho, 'head');
  },
};

// #87 Dewgong — lote 22 (/tmp/opencode/refs-lote22/dewgong-official.jpg + dewgong-icon.png).
// Leão-marinho/narval branco-azulado esbelto e alongado (sombreado azul-cinza
// para volume), pescoço curvo em arco avançando para a frente (degraus -Z) e
// cabeça-cunha pequena projetada à frente do peito (menos vertical, mais foca),
// olhos pretos grandes e lisos na face, nariz mínimo e presinhas finas, chifre
// creme longo inclinado até maxY = 1,66 exato, barbatanas peitorais nos flancos
// e cauda bifurcada em leque horizontal largo e fino cujos lobos chegam a
// x = ±0,515 exato. Porte 1,03×1,66 (espaço normalizado: ±0,515, Y 0..1,66).
const DEWGONG: SpeciesArt = {
  build(h) {
    const pele = '#d2e0ec';
    const sombra = '#a3bdd2';
    const caudaSombra = '#98b4c9';
    const creme = '#f2e4ba';
    const olho = '#1b1e28';
    const nariz = '#6b5460';

    // Corpo de foca LARGO e deitado encostando a barriga toda no chão (não
    // ponta central!): base larga ocupa ±0,42 e muito do eixo Z.
    h.box(0, 0.14, 0.12, 0.86, 0.28, 1.06, sombra, 'body');      // minY = 0 em toda a base!
    h.box(0, 0.36, 0.12, 0.90, 0.30, 1.06, pele, 'body');
    h.box(0, 0.60, 0.06, 0.84, 0.28, 0.88, pele, 'body');
    h.box(0, 0.80, -0.14, 0.70, 0.26, 0.64, pele, 'body');

    // Barbatanas peitorais largas e planas espalhadas para os lados e para
    // trás (como nadadeiras de foca apoiadas), definindo ±0,515 exato.
    h.pair(0.41, 0.34, -0.06, 0.21, 0.14, 0.44, sombra, 'body'); // externo 0.41+0.105 = 0.515 EXATO
    h.pair(0.36, 0.52, -0.16, 0.22, 0.18, 0.32, pele, 'body');   // ombro da barbatana

    // Cauda bifurcada em leque largo atrás (dois lobos em ω horizontal).
    h.box(0, 0.34, 0.64, 0.36, 0.20, 0.32, pele, 'tail');
    h.pair(0.24, 0.44, 0.82, 0.38, 0.14, 0.28, caudaSombra, 'tail');
    h.pair(0.30, 0.52, 0.90, 0.24, 0.08, 0.18, pele, 'tail');

    // Cabeça de foca ARREDONDADA e larga (largura próxima à do pescoço, sem
    // gargalo estreito! Pescoço curto e largo = contínuidade de foca).
    h.box(0, 1.04, -0.26, 0.52, 0.26, 0.50, pele, 'head');      // pescoço/cabeça base larga
    h.box(0, 1.28, -0.28, 0.58, 0.26, 0.54, pele, 'head');      // cabeça larga 0,58
    h.box(0, 1.48, -0.26, 0.42, 0.16, 0.42, pele, 'head');
    // Focinho curto saliente baixo
    h.box(0, 1.18, -0.56, 0.32, 0.18, 0.12, pele, 'head');
    h.box(0, 1.24, -0.62, 0.10, 0.07, 0.04, nariz, 'head');
    // Olhos grandes pretos acima do focinho (y = 1,38..1,49, focinho termina em 1,27)
    h.pair(0.16, 1.41, -0.54, 0.12, 0.13, 0.08, olho, 'head');

    // Chifre creme claro afunilado até y = 1,66 EXATO (encaixado na testa).
    h.box(0, 1.58, -0.28, 0.14, 0.14, 0.14, creme, 'head');     // minY = 1,51 (sobrepo coroa em 1,56!)
    h.box(0, 1.62, -0.30, 0.08, 0.08, 0.08, creme, 'head');     // topo 1,66 exato
  },
};

// #83 Farfetch'd — lote 23 (/tmp/opencode/refs-lote23/farfetchd-official.jpg + farfetchd-icon.png).
// Pato selvagem bípede marrom-aveia (#9c7b55/#b39168) com peito/barriga creme (#f5eedc) em
// escudo, bico chato amarelo-alaranjado, topete marrom-escuro de 3 pontas e sobrancelha em V
// carrancuda sobre olhos escuros. Alho-poró comprido segurado pela asa em 'body' no lado +X
// (mão esquerda da tela, como na arte oficial): a asa marrom abraça a haste por fora/frente,
// deixando a base branco-verde e o leque de 3 lâminas verdes escalonadas à mostra (folha
// externa define maxX = 0,59). Asa oposta recolhida até minX = -0,59; cauda ('tail') e
// patas/pés palmados escuros ('limb' nível D). Coordenadas finais: porte 1,18 × 1,36.
const FARFETCHD: SpeciesArt = {
  build(h) {
    const marrom = '#9c7b55';
    const marromClaro = '#b39168';
    const asa = '#7d5f40';
    const creme = '#f5eedc';
    const crista = '#4a3526';
    const olho = '#18120e';
    const bicoBase = '#e5a232';
    const bico = '#f2b84b';
    const perna = '#5c3d2e';
    const pe = '#4a3024';
    const haste1 = '#d6e8b4';
    const haste2 = '#b7df7d';
    const haste3 = '#9fd35b';
    const folhaEsc = '#4f9230';
    const folhaClara = '#6ab544';
    const folhaMedia = '#5a9e38';

    // Pernas e pés palmados largos no chão ('limb', 2 clusters L/R nível D, minY=0).
    h.pair(0.19, 0.18, 0, 0.08, 0.32, 0.08, perna, 'limb');
    h.pair(0.19, 0.03, -0.05, 0.22, 0.06, 0.24, pe, 'limb');

    // Tronco marrom-aveia, dorso claro e peito/barriga creme em escudo na frente (-Z).
    h.box(0, 0.49, 0.02, 0.56, 0.38, 0.50, marrom, 'body');
    h.box(0, 0.72, 0.03, 0.48, 0.14, 0.44, marromClaro, 'body');
    h.box(0, 0.43, -0.22, 0.42, 0.26, 0.14, creme, 'body');
    h.box(0, 0.63, -0.22, 0.26, 0.16, 0.14, creme, 'body');

    // Asas adaptadas a braços ('body'): -X recolhida com ponta ascendente até minX = -0,59 exato;
    // +X avança como mão em z=-0,15 abraçando a haste do alho-poró por fora e pela frente.
    h.box(-0.28, 0.58, 0.01, 0.16, 0.32, 0.40, marrom, 'body');
    h.box(-0.45, 0.64, 0.04, 0.28, 0.20, 0.30, asa, 'body');
    h.box(0.28, 0.53, -0.15, 0.22, 0.32, 0.28, asa, 'body');

    // Cauda pontuda curta para trás (+Z).
    h.box(0, 0.55, 0.29, 0.20, 0.20, 0.20, asa, 'tail');

    // ALHO-PORÓ ('body', +X): haste inclinada branco-verde → verde-claro → verde (base até y=0,27,
    // topo da haste em y=0,97) e leque de 3 lâminas com alturas escalonadas (1,14 / 1,25 / 1,31)
    // e maxX = 0,59 exato na folha externa.
    h.box(0.37, 0.42, -0.13, 0.12, 0.30, 0.10, haste1, 'body');
    h.box(0.40, 0.66, -0.13, 0.12, 0.28, 0.10, haste2, 'body');
    h.box(0.43, 0.84, -0.13, 0.14, 0.26, 0.10, haste3, 'body');
    h.box(0.33, 1.01, -0.12, 0.14, 0.26, 0.08, folhaEsc, 'body');
    h.box(0.42, 1.06, -0.11, 0.12, 0.38, 0.08, folhaClara, 'body');
    h.box(0.50, 1.09, -0.13, 0.18, 0.44, 0.08, folhaMedia, 'body');

    // Cabeça, topete de 3 pontas sobre base comum (maxY = 1,36 na ponta central), sobrancelha V e bico.
    h.box(0, 0.91, -0.10, 0.44, 0.40, 0.38, marrom, 'head');
    h.box(0, 1.09, -0.14, 0.32, 0.08, 0.12, crista, 'head');
    h.box(0, 1.22, -0.10, 0.12, 0.28, 0.12, crista, 'head');
    h.pair(0.125, 1.18, -0.09, 0.10, 0.24, 0.11, crista, 'head');
    h.pair(0.10, 1.01, -0.28, 0.16, 0.05, 0.08, crista, 'head');
    h.box(0, 0.99, -0.28, 0.08, 0.07, 0.08, crista, 'head');
    h.pair(0.13, 0.95, -0.28, 0.06, 0.08, 0.08, olho, 'head');
    h.box(0, 0.81, -0.32, 0.22, 0.10, 0.16, bicoBase, 'head');
    h.box(0, 0.79, -0.40, 0.30, 0.08, 0.16, bico, 'head');
  },
};

export const ART_B03: Readonly<Record<number, SpeciesArt>> = {
  62: POLIWRATH,
  63: ABRA,
  64: KADABRA,
  65: ALAKAZAM,
  66: MACHOP,
  67: MACHOKE,
  68: MACHAMP,
  69: BELLSPROUT,
  70: WEEPINBELL,
  71: VICTREEBEL,
  72: TENTACOOL,
  73: TENTACRUEL,
  74: GEODUDE,
  75: GRAVELER,
  76: GOLEM,
  77: PONYTA,
  78: RAPIDASH,
  79: SLOWPOKE,
  80: SLOWBRO,
  81: MAGNEMITE,
  82: MAGNETON,
  84: DODUO,
  85: DODRIO,
  86: SEEL,
  87: DEWGONG,
  88: GRIMER,
  89: MUK,
  90: SHELLDER,
  91: CLOYSTER,
  83: FARFETCHD,
};
