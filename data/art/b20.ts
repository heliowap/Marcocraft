// Arte voxel autoral do lote B20 (#0619–#0649).
// Y-up, frente em -Z. Fichas e referências em /tmp/opencode/refs.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #633 Deino — quadrúpede pequeno, de cabeça única e sem asas.
const DEINO: SpeciesArt = {
  build(h) {
    const pele = '#50739b';
    const focinho = '#6088ae';
    const crina = '#494341';
    const franja = '#544d49';
    const pintas = '#a64b78';
    const boca = '#754b62';

    // Tronco erguido sobre quatro colunas azuis separadas em duas fileiras.
    h.box(0, 0.34, 0.15, 0.64, 0.34, 0.62, pele, 'body');
    h.pair(0.25, 0.17, -0.13, 0.19, 0.34, 0.24, pele, 'limb');
    h.pair(0.28, 0.18, 0.36, 0.20, 0.36, 0.25, pele, 'limb');

    // Gola escura arrepiada sobre o dorso, com pintas visíveis de frente e de lado.
    h.box(0, 0.47, -0.03, 0.68, 0.30, 0.50, crina, 'body');
    h.pair(0.30, 0.51, 0.02, 0.24, 0.16, 0.36, crina, 'body');
    h.pair(0.25, 0.39, -0.23, 0.15, 0.14, 0.20, crina, 'body');
    h.box(0.145, 0.455, -0.298, 0.09, 0.075, 0.04, pintas, 'body');
    h.box(-0.175, 0.49, -0.288, 0.065, 0.06, 0.04, pintas, 'body');
    h.pair(0.355, 0.455, 0.01, 0.04, 0.07, 0.085, pintas, 'body');
    h.box(0, 0.39, 0.50, 0.19, 0.14, 0.22, pele, 'tail');
    h.box(0, 0.43, 0.60, 0.11, 0.08, 0.14, pele, 'tail');

    // Dois segmentos de pescoço avançam para a frente antes da cabeça grande.
    h.box(0, 0.60, -0.15, 0.28, 0.46, 0.30, crina, 'head');
    h.box(0, 0.78, -0.29, 0.30, 0.42, 0.32, crina, 'head');
    h.box(0, 0.94, -0.42, 0.56, 0.36, 0.42, crina, 'head');

    // O focinho azul projeta-se bem além da franja; os olhos continuam cobertos.
    h.box(0, 0.78, -0.58, 0.43, 0.24, 0.28, focinho, 'head');
    h.box(0, 0.69, -0.68, 0.32, 0.22, 0.20, focinho, 'head');
    h.box(0, 0.645, -0.79, 0.24, 0.052, 0.055, boca, 'head');
    h.box(0, 0.90, -0.64, 0.57, 0.22, 0.22, franja, 'head');
    h.pair(0.17, 0.86, -0.66, 0.14, 0.12, 0.16, franja, 'head');
    h.box(0, 0.86, -0.665, 0.12, 0.12, 0.15, franja, 'head');

    // Um único tufo alto, escalonado para trás como a ponta varrida da referência.
    h.box(0, 1.06, -0.29, 0.22, 0.18, 0.22, crina, 'head');
    h.box(0, 1.16, -0.18, 0.14, 0.16, 0.16, crina, 'head');
    h.box(0, 1.26, -0.06, 0.085, 0.12, 0.10, crina, 'head');
  },
};

// #634 Zweilous — dois pescoços, quatro patas, um par de asas vestigiais.
const ZWEILOUS: SpeciesArt = {
  build(h) {
    const pele = '#46668b';
    const focinho = '#517da8';
    const crina = '#48423f';
    const franja = '#514947';
    const asa = '#393638';
    const faixa = '#893d68';
    const boca = '#8b526c';
    const garras = '#dad0bd';

    h.box(0, 0.35, 0.14, 0.82, 0.46, 0.76, pele, 'body');
    h.pair(0.31, 0.29, -0.12, 0.20, 0.22, 0.30, faixa, 'body');
    h.box(0, 0.53, -0.02, 0.74, 0.26, 0.55, crina, 'body');
    h.box(0, 0.35, 0.59, 0.21, 0.17, 0.24, pele, 'tail');

    // Quatro apoios robustos, com garras claras voltadas para a frente.
    h.pair(0.38, 0.20, -0.16, 0.27, 0.40, 0.29, pele, 'limb');
    h.pair(0.41, 0.21, 0.38, 0.28, 0.42, 0.30, pele, 'limb');
    h.pair(0.41, 0.05, -0.325, 0.15, 0.10, 0.11, garras, 'limb');
    h.pair(0.44, 0.05, 0.215, 0.15, 0.10, 0.11, garras, 'limb');

    // Uma única lâmina vestigial por lado, fina e baixa atrás dos pescoços.
    h.pair(0.40, 0.66, 0.25, 0.52, 0.09, 0.17, asa, 'wing');

    // A gola comum fica baixa; cada pescoço sobe em dois segmentos independentes.
    h.box(0, 0.64, -0.10, 0.68, 0.28, 0.45, crina, 'head');
    for (const lado of [-1, 1]) {
      const x = lado * 0.34;
      const alto = lado < 0 ? 0.03 : 0;
      const desvio = lado < 0 ? -0.035 : 0.035;

      h.box(lado * 0.20, 0.78 + alto * 0.35, -0.12 + desvio * 0.4, 0.22, 0.42, 0.26, crina, 'head');
      h.box(lado * 0.30, 1.00 + alto * 0.65, -0.22 + desvio, 0.23, 0.40, 0.27, crina, 'head');
      h.box(x, 1.20 + alto, -0.33 + desvio, 0.42, 0.34, 0.40, franja, 'head');
      h.box(x, 1.11 + alto, -0.52 + desvio, 0.33, 0.18, 0.23, focinho, 'head');
      h.box(x, 1.055 + alto, -0.645 + desvio, lado < 0 ? 0.24 : 0.20, lado < 0 ? 0.14 : 0.055, 0.045, boca, 'head');
      h.box(x - lado * 0.12, 1.43 + alto, -0.28 + desvio, 0.09, 0.25, 0.12, crina, 'head');
      h.box(x + lado * 0.13, 1.46 + alto, -0.20 + desvio, 0.10, 0.28, 0.13, crina, 'head');
    }
  },
};

// #635 Hydreigon — cabeça alta, duas nos braços, três lâminas alares por lado.
const HYDREIGON: SpeciesArt = {
  build(h) {
    const pele = '#4d79a4';
    const focinho = '#608ab2';
    const crina = '#4b4443';
    const asa = '#39363e';
    const gola = '#a34d7f';
    const ventre = '#87375e';
    const olhos = '#a14d68';
    const boca = '#63364f';

    // O tronco fica curto e inclinado para a frente; as pernas são apenas
    // dois apêndices recolhidos, muito acima da ponta da cauda.
    h.box(0, 1.00, 0.02, 0.48, 0.46, 0.50, pele, 'body');
    h.box(0, 0.84, 0.00, 0.18, 0.82, 0.10, ventre, 'body');
    h.pair(0.16, 0.69, -0.03, 0.13, 0.30, 0.17, pele, 'body');
    h.box(0, 1.34, 0.17, 0.86, 0.82, 0.50, crina, 'body');

    // Cauda comprida e estreita até o chão, com a ponta escura quebrada para trás.
    h.box(0, 0.43, 0.16, 0.21, 0.86, 0.24, pele, 'tail');
    h.box(0.04, 0.17, 0.29, 0.16, 0.34, 0.20, crina, 'tail');

    // Os braços escuros avançam em profundidade, não como braços humanos
    // abertos. Cada mão é uma cabeça azul alongada, com boca aberta em magenta.
    h.pair(0.40, 1.10, -0.18, 0.24, 0.14, 0.50, crina, 'body');
    h.pair(0.55, 1.12, -0.31, 0.30, 0.28, 0.30, focinho, 'body');
    h.pair(0.56, 1.04, -0.49, 0.25, 0.17, 0.20, focinho, 'body');
    h.pair(0.56, 0.985, -0.605, 0.21, 0.11, 0.045, boca, 'body');

    // Uma raiz estreita fica escondida na capa dorsal e sustenta as três
    // lâminas escuras de cada lado, escalonadas em altura e profundidade.
    h.pair(0.31, 1.58, 0.44, 0.24, 0.82, 0.16, crina, 'wing');
    h.pair(0.62, 1.32, 0.42, 0.52, 0.11, 0.16, asa, 'wing');
    h.pair(0.66, 1.62, 0.46, 0.56, 0.11, 0.16, asa, 'wing');
    h.pair(0.64, 1.86, 0.45, 0.50, 0.14, 0.16, asa, 'wing');

    // A cabeça principal avança à frente da capa escura; só ela tem olhos.
    // A placa magenta larga forma a moldura sem virar uma coroa humana.
    h.box(0, 1.66, -0.01, 0.58, 0.40, 0.15, gola, 'head');
    h.box(0, 1.80, 0.00, 0.16, 0.34, 0.14, gola, 'head');
    h.box(0, 1.58, -0.20, 0.42, 0.34, 0.34, pele, 'head');
    h.box(0, 1.48, -0.43, 0.30, 0.22, 0.24, focinho, 'head');
    h.box(0, 1.405, -0.565, 0.23, 0.10, 0.05, boca, 'head');
    h.pair(0.14, 1.65, -0.39, 0.085, 0.07, 0.055, olhos, 'head');
  },
};
// #619 Mienfoo — filhote de kung-fu: pelagem creme, mangas largas carmesim e gola de quimono.
const MIENFOO: SpeciesArt = {
  build(h) {
    const pele = '#f0f0a0';
    const peleEsc = '#d8ce82';
    const manga = '#c96476';
    const verm = '#a84c5e';
    const vermEsc = '#86384a';
    const marca = '#a89868';
    const olho = '#38222c';

    // Pernas curtas carmesim: somente LDM/RDM abaixo de 0.38*1.28, minY = 0.
    h.pair(0.22, 0.11, 0.02, 0.24, 0.22, 0.3, verm, 'limb');
    h.pair(0.22, 0.28, 0.02, 0.22, 0.24, 0.28, manga, 'limb');

    // Barriga creme em pera, cintura carmesim e gola/capa carmesim do quimono.
    h.box(0, 0.54, 0.02, 0.52, 0.42, 0.4, pele, 'body');
    h.box(0, 0.39, 0.03, 0.54, 0.14, 0.46, verm, 'body');
    h.box(0, 0.79, -0.03, 0.34, 0.28, 0.32, pele, 'body');
    h.box(0, 0.87, 0.06, 0.58, 0.2, 0.44, verm, 'body');
    h.box(0, 0.99, 0.2, 0.5, 0.27, 0.18, manga, 'body');

    // Mangas largas estilo quimono com as patas creme avançando para fora.
    h.pair(0.36, 0.7, 0, 0.32, 0.28, 0.28, manga, 'body');
    h.pair(0.36, 0.67, -0.21, 0.28, 0.26, 0.26, verm, 'body');
    h.pair(0.36, 0.67, -0.36, 0.18, 0.18, 0.16, pele, 'body');

    // Cauda curta grossa presa ao dorso.
    h.box(0, 0.54, 0.24, 0.2, 0.18, 0.24, pele, 'tail');
    h.box(0, 0.6, 0.4, 0.14, 0.14, 0.2, manga, 'tail');

    // Cabeça creme: marca na testa, olhos sob sobrancelhas, focinho, orelhas e tufos de bochecha.
    h.box(0, 1.03, -0.02, 0.44, 0.34, 0.4, pele, 'head');
    h.box(0, 0.96, -0.22, 0.28, 0.18, 0.14, pele, 'head');
    h.box(0, 0.99, -0.29, 0.08, 0.06, 0.12, vermEsc, 'head');
    h.box(0, 1.13, -0.21, 0.12, 0.12, 0.08, marca, 'head');
    h.pair(0.13, 1.09, -0.2, 0.08, 0.1, 0.12, olho, 'head');
    h.pair(0.14, 1.16, -0.2, 0.14, 0.06, 0.14, peleEsc, 'head');
    h.pair(0.17, 1.21, -0.01, 0.12, 0.14, 0.14, pele, 'head');
    h.pair(0.23, 0.99, -0.18, 0.14, 0.08, 0.12, pele, 'head');
  },
};

// #620 Mienshao — mestra de kung-fu alta e esbelta, pelagem branco-creme e lilás, braços longos.
const MIENSHAO: SpeciesArt = {
  build(h) {
    const pele = '#e8dce2';
    const lilas = '#a890c0';
    const olho = '#3c2848';
    const gola = '#6a5e78';

    // Pernas altas e finas: exatamente LDM/RDM abaixo de 0.38*1.78, minY = 0.
    h.pair(0.22, 0.12, -0.03, 0.20, 0.24, 0.32, lilas, 'limb');
    h.pair(0.22, 0.40, 0.00, 0.18, 0.44, 0.24, pele, 'limb');

    // Tronco esbelto, cintura lilás, gola escura e pescoço fino.
    h.box(0, 0.65, 0.00, 0.40, 0.23, 0.32, lilas, 'body');
    h.box(0, 0.96, 0.01, 0.36, 0.52, 0.32, pele, 'body');
    h.box(0, 1.23, 0.03, 0.38, 0.14, 0.34, gola, 'body');
    h.box(0, 1.35, -0.01, 0.20, 0.22, 0.22, pele, 'body');

    // Longos braços de kung-fu em curva contínua descendente até ±0.70 (bodyW = 1.40).
    h.pair(0.20, 1.08, 0.00, 0.24, 0.30, 0.26, pele, 'body');
    h.pair(0.35, 0.90, -0.04, 0.26, 0.30, 0.24, pele, 'body');
    h.pair(0.54, 0.72, -0.07, 0.28, 0.30, 0.24, pele, 'body');
    h.pair(0.63, 0.60, -0.08, 0.14, 0.24, 0.20, lilas, 'body');

    // Cauda longa e fina erguendo-se atrás do corpo, com ponta lilás.
    h.box(0, 0.76, 0.20, 0.14, 0.18, 0.26, pele, 'tail');
    h.box(0, 0.89, 0.38, 0.12, 0.20, 0.22, pele, 'tail');
    h.box(0, 1.02, 0.53, 0.10, 0.20, 0.18, lilas, 'tail');

    // Cabeça estreita com focinho pontiagudo, crista dupla varrida e bigodes finos inclinados.
    h.box(0, 1.53, -0.02, 0.30, 0.26, 0.32, pele, 'head');
    h.box(0, 1.48, -0.22, 0.20, 0.14, 0.20, pele, 'head');
    h.box(0, 1.50, -0.32, 0.10, 0.06, 0.12, lilas, 'head');
    h.box(0, 1.65, 0.08, 0.20, 0.18, 0.24, lilas, 'head');
    h.box(0, 1.72, 0.11, 0.12, 0.12, 0.20, pele, 'head');
    h.pair(0.09, 1.58, -0.17, 0.07, 0.05, 0.13, olho, 'head');
    h.pair(0.19, 1.47, -0.16, 0.22, 0.08, 0.10, pele, 'head');
    h.pair(0.30, 1.44, -0.16, 0.14, 0.10, 0.12, lilas, 'head');
  },
};

// #622 Golett — golem quadrado de argila turquesa, tiras marrons, runa no peito e olhos amarelos.
const GOLETT: SpeciesArt = {
  build(h) {
    const argila = '#6eb2b0';
    const argilaEsc = '#4f8a86';
    const argilaCla = '#8cc8c4';
    const escuro = '#2c5254';
    const couro = '#705040';
    const ouro = '#f2dc6c';

    // Pernas curtas e grossas SEM faixa marrom no tornozelo (Golett tem pés limpos!):
    h.pair(0.20, 0.10, -0.05, 0.26, 0.20, 0.32, argila, 'limb');
    h.pair(0.20, 0.26, 0.01, 0.23, 0.26, 0.28, argilaEsc, 'limb');

    // Tronco compacto arredondado com ALÇAS MARRONS CRUZADAS (essência visual do Golett!):
    h.box(0, 0.55, 0.02, 0.52, 0.44, 0.42, argila, 'body');
    h.box(0, 0.48, -0.19, 0.46, 0.10, 0.12, couro, 'body');          // cinturão baixo
    h.pair(0.21, 0.61, -0.20, 0.09, 0.28, 0.12, couro, 'body');     // alças diagonais verticais laterais x 0,165..0,255
    h.pair(0.23, 0.72, -0.12, 0.14, 0.12, 0.26, couro, 'body');     // alças sobre os ombros
    h.pair(0.21, 0.61, -0.23, 0.08, 0.20, 0.10, couro, 'body');     // reforço frontal alça

    // Grande placa losangular/quadrada do peito com runa espiral amarela:
    h.box(0, 0.58, -0.24, 0.32, 0.30, 0.10, argilaCla, 'body');     // placa x ±0,16, y 0,43..0,73 (sobrepõe alças!)
    h.box(0, 0.58, -0.28, 0.22, 0.22, 0.10, ouro, 'body');          // z -0,34..-0,24
    h.box(0, 0.58, -0.32, 0.12, 0.12, 0.10, argilaEsc, 'body');     // miolo da espiral (frente -0,38)

    // Braços e mãos grandes em body (mão esquerda levantada como na arte? Mantemos simétricos nas laterais, maxX ±0,475):
    h.pair(0.30, 0.67, 0.02, 0.22, 0.24, 0.28, argila, 'body');
    h.pair(0.35, 0.50, -0.03, 0.25, 0.26, 0.28, argila, 'body');
    h.pair(0.35, 0.47, -0.17, 0.19, 0.16, 0.10, argilaEsc, 'body'); // dedos da mão

    // Capacete inclinado de Golett: visor escuro largo, olhos amarelos grandes em L, topo pontiagudo lateral (crista):
    h.box(0, 0.89, -0.01, 0.46, 0.32, 0.40, argila, 'head');
    h.box(0, 0.88, -0.20, 0.38, 0.22, 0.10, escuro, 'head');        // visor z -0,26..-0,16
    h.box(0, 1.04, 0.02, 0.28, 0.14, 0.26, argilaEsc, 'head');
    h.box(0.08, 1.10, 0.02, 0.12, 0.10, 0.20, argila, 'head');
    h.box(-0.08, 1.10, 0.02, 0.12, 0.10, 0.20, argila, 'head');
    h.pair(0.10, 0.89, -0.24, 0.09, 0.16, 0.12, ouro, 'head');      // olhos amarelos altos (frente -0,31)
  },
};

// #623 Golurk — mecha gigante: faixas marrons nos tornozelos e pulsos, ombros enormes com runas, chifre central e saia de placas.
const GOLURK: SpeciesArt = {
  build(h) {
    const turq = '#70b0b0';
    const turqEsc = '#4f8684';
    const turqCla = '#8ec6c4';
    const escuro = '#244648';
    const couro = '#705040';
    const ouro = '#f0dc68';

    // Pés largos com FAIXAS MARRONS NOS TORNOZELOS (marca nº1 que diferencia Golurk de Golett!):
    h.pair(0.28, 0.10, -0.03, 0.34, 0.20, 0.44, turq, 'limb');
    h.pair(0.28, 0.21, -0.01, 0.32, 0.14, 0.38, couro, 'limb');
    h.pair(0.28, 0.42, 0, 0.26, 0.40, 0.30, turq, 'limb');

    // Saiote de placas claras e tronco largo (sem placa central quadrada — peito limpo com faixas!):
    h.box(0, 0.72, 0.05, 0.76, 0.30, 0.50, turqCla, 'body');
    h.box(0, 1.05, 0.02, 0.78, 0.50, 0.52, turq, 'body');
    h.box(0, 0.94, -0.23, 0.74, 0.08, 0.08, turqEsc, 'body');      // linha do cinto no peito (textura fina sem parecer placa central)

    // Ombros enormes com esporas superiores e runas quadradas amarelas:
    h.pair(0.43, 1.16, 0.02, 0.34, 0.44, 0.46, turq, 'body');
    h.pair(0.52, 1.46, 0.03, 0.18, 0.26, 0.22, turqEsc, 'body');
    h.pair(0.45, 1.20, -0.22, 0.18, 0.18, 0.12, ouro, 'body');

    // Conector + braços colossais com faixas marrons no pulso e mãos grandes com runa:
    h.pair(0.36, 1.02, 0.00, 0.22, 0.28, 0.30, turq, 'body');
    h.pair(0.53, 0.95, -0.01, 0.24, 0.16, 0.37, couro, 'body');
    h.pair(0.53, 0.74, -0.05, 0.28, 0.38, 0.36, turq, 'body');
    h.pair(0.53, 0.72, -0.22, 0.14, 0.14, 0.12, ouro, 'body');

    // Cabeça pequena com chifre central único projetado para cima (maxY = 1.69):
    h.box(0, 1.39, 0, 0.40, 0.30, 0.36, turq, 'head');
    h.box(0, 1.40, -0.18, 0.30, 0.16, 0.10, escuro, 'head');
    h.box(0, 1.58, 0.01, 0.20, 0.16, 0.22, turqEsc, 'head');
    h.box(0, 1.65, 0.01, 0.12, 0.08, 0.14, ouro, 'head');
    h.pair(0.09, 1.40, -0.23, 0.08, 0.10, 0.10, ouro, 'head');
  },
};

// #627 Rufflet — filhote de águia com juba enorme de penas creme espetadas, 3 penas vermelhas na coroa e máscara azul.
const RUFFLET: SpeciesArt = {
  build(h) {
    const creme = '#f0f0e0';
    const creme2 = '#e8e8d4';
    const verm = '#d83840';
    const mascara = '#5068a0';
    const corpo = '#6e78a0';
    const asa = '#5c668c';
    const perna = '#bab076';
    const garra = '#30303c';
    const iris = '#f4cc40';
    const olho = '#1e1e2c';
    const bico = '#f0c838';
    const bicoPonta = '#707480';

    // Patas grossas e pés grandes com garras pretas à frente (somente LDM/RDM, minY = 0).
    h.pair(0.18, 0.19, -0.01, 0.18, 0.38, 0.20, perna, 'limb');
    h.pair(0.18, 0.06, -0.14, 0.22, 0.12, 0.24, perna, 'limb');
    h.pair(0.18, 0.05, -0.25, 0.20, 0.10, 0.12, garra, 'limb');

    // Corpo roxo-azulado e pequenas asinhas cinzas nas laterais.
    h.box(0, 0.50, 0.04, 0.52, 0.46, 0.44, corpo, 'body');
    h.pair(0.28, 0.46, 0.09, 0.20, 0.26, 0.36, asa, 'body');

    // Juba creme enorme e espetada (maxX = ±0.56, maxY = 1.28), atrás e acima do rosto.
    h.box(0, 0.97, 0.07, 0.80, 0.56, 0.50, creme, 'head');
    h.pair(0.46, 1.00, 0.04, 0.20, 0.30, 0.40, creme2, 'head');
    h.pair(0.24, 1.21, 0.04, 0.22, 0.14, 0.36, creme, 'head');
    h.box(0, 1.21, 0.08, 0.24, 0.14, 0.32, creme2, 'head');

    // Gola frontal de penas creme abraçando as bochechas e passando sob o bico.
    h.pair(0.23, 0.78, -0.18, 0.16, 0.24, 0.24, creme, 'head');
    h.box(0, 0.69, -0.18, 0.38, 0.12, 0.22, creme2, 'head');

    // Máscara azul-marinho em asas com sobrancelhas espetadas; olhos amarelos e pupilas na frente.
    h.box(0, 0.94, -0.16, 0.46, 0.32, 0.32, mascara, 'head');
    h.pair(0.20, 1.03, -0.20, 0.12, 0.22, 0.20, mascara, 'head');
    h.pair(0.11, 0.95, -0.31, 0.14, 0.13, 0.12, iris, 'head');
    h.pair(0.11, 0.95, -0.36, 0.08, 0.09, 0.10, olho, 'head');

    // Três penas vermelhas na coroa/testa, todas acima da linha dos olhos.
    h.box(0, 1.13, -0.22, 0.14, 0.20, 0.16, verm, 'head');
    h.pair(0.13, 1.10, -0.21, 0.11, 0.16, 0.16, verm, 'head');

    // Bico amarelo curto e forte abaixo dos olhos, com pequena ponta cinza só na frente.
    h.box(0, 0.81, -0.35, 0.24, 0.15, 0.24, bico, 'head');
    h.box(0, 0.765, -0.45, 0.12, 0.08, 0.12, bicoPonta, 'head');
  },
};

// #628 Braviary — águia guerreira: cabeça creme baixa e avançada, máscara vermelha, peito vermelho e grandes asas azul-ardósia em V.
const BRAVIARY: SpeciesArt = {
  build(h) {
    const creme = '#f0eee4';
    const creme2 = '#e4e0d4';
    const verm = '#c84830';
    const vermEsc = '#b83828';
    const azul = '#505878';
    const azulEsc = '#484868';
    const perna = '#686c7a';
    const pe = '#d8b838';
    const garra = '#34363e';
    const iris = '#f8d848';
    const olho = '#1e2030';
    const bico = '#f0c838';
    const bicoEsc = '#3c3e48';

    // Pernas emplumadas escuras, pés amarelos e garras pretas (LDM/RDM, minY = 0).
    h.pair(0.22, 0.36, 0.02, 0.24, 0.48, 0.26, perna, 'limb');
    h.pair(0.23, 0.10, -0.06, 0.26, 0.20, 0.34, pe, 'limb');
    h.pair(0.23, 0.045, -0.23, 0.24, 0.09, 0.14, garra, 'limb');

    // Barriga azul-ardósia escura ampla, colar vermelho-telha e cauda creme.
    h.box(0, 0.78, 0.06, 0.68, 0.56, 0.58, azul, 'body');
    h.box(0, 1.10, -0.04, 0.60, 0.32, 0.52, verm, 'body');
    h.box(0, 0.62, 0.40, 0.40, 0.26, 0.24, creme2, 'tail');

    // Asas em V largas e finas: plano azul-ardósia subindo do dorso, borda/capa vermelha nos ombros (nunca braços nem T).
    h.pair(0.30, 1.08, 0.14, 0.28, 0.46, 0.20, azulEsc, 'body');
    h.pair(0.50, 1.34, 0.14, 0.28, 0.38, 0.18, azul, 'body');
    h.pair(0.665, 1.55, 0.14, 0.18, 0.30, 0.16, azulEsc, 'body');
    h.pair(0.36, 1.27, 0.11, 0.30, 0.20, 0.18, verm, 'body');
    h.pair(0.46, 1.08, 0.15, 0.24, 0.26, 0.16, azulEsc, 'body');

    // Cabeça creme avançada à frente do colar, penas varridas para trás até maxY = 1.78, máscara vermelha e bico curvo.
    h.box(0, 1.39, -0.10, 0.52, 0.34, 0.46, creme, 'head');
    h.box(0, 1.64, 0.10, 0.36, 0.28, 0.34, creme, 'head');
    h.box(0, 1.38, -0.32, 0.36, 0.26, 0.14, verm, 'head');
    h.pair(0.10, 1.47, -0.38, 0.16, 0.08, 0.10, creme, 'head');
    h.pair(0.10, 1.38, -0.39, 0.10, 0.09, 0.12, iris, 'head');
    h.pair(0.10, 1.38, -0.43, 0.06, 0.07, 0.12, olho, 'head');
    h.box(0, 1.24, -0.42, 0.28, 0.18, 0.26, bico, 'head');
    h.box(0, 1.16, -0.54, 0.16, 0.12, 0.10, bicoEsc, 'head');
  },
};

// #636 Larvesta — larva-pelúcia branco-creme com olhos azuis em máscara escura, 5 chifres de chama curvos e casco marrom-dourado.
const LARVESTA: SpeciesArt = {
  build(h) {
    const pelo = '#f0f0e8';
    const pelo2 = '#e6e2d6';
    const casco = '#a08048';
    const chama = '#f06040';
    const chamaEsc = '#e84830';
    const chamaLuz = '#ff7a48';
    const mascara = '#2c2c34';
    const olho = '#181c28';
    const iris = '#58d0f0';
    const pe = '#383430';

    // Patinhas pequenas escuras embaixo (LDM/RDM, minY = 0).
    h.pair(0.23, 0.10, -0.12, 0.15, 0.20, 0.15, pe, 'limb');
    h.pair(0.23, 0.10, 0.10, 0.15, 0.20, 0.15, pe, 'limb');

    // Corpinho marrom-dourado de casco atrás da pelúcia branca.
    h.box(0, 0.34, 0.20, 0.64, 0.48, 0.62, casco, 'body');
    h.box(0, 0.54, -0.04, 0.72, 0.56, 0.60, pelo, 'body');

    // Capuz branco peludo, máscara escura com 2 olhos grandes pretos de íris azul-celeste e tufos serrilhados de pelo.
    h.box(0, 0.85, -0.12, 0.68, 0.50, 0.52, pelo, 'head');
    h.box(0, 0.78, -0.35, 0.46, 0.28, 0.16, mascara, 'head');
    h.pair(0.13, 0.78, -0.43, 0.17, 0.18, 0.14, olho, 'head');
    h.pair(0.13, 0.78, -0.50, 0.10, 0.11, 0.14, iris, 'head');
    h.box(0, 0.96, -0.44, 0.14, 0.22, 0.16, pelo, 'head');
    h.pair(0.14, 0.97, -0.43, 0.14, 0.20, 0.16, pelo2, 'head');
    h.pair(0.36, 0.80, -0.10, 0.18, 0.34, 0.42, pelo2, 'head');

    // Cinco chifres de chama finos e curvos: 1 central alto (maxY = 1.31) e 2 pares laterais curvos (maxX = ±0.53 na ponta inferior).
    h.box(0, 1.12, -0.05, 0.16, 0.24, 0.15, chama, 'head');
    h.box(0, 1.24, -0.05, 0.09, 0.14, 0.10, chamaLuz, 'head');
    h.pair(0.23, 1.00, -0.04, 0.18, 0.16, 0.14, chamaEsc, 'head');
    h.pair(0.33, 1.09, -0.04, 0.15, 0.15, 0.12, chama, 'head');
    h.pair(0.39, 1.15, -0.04, 0.11, 0.13, 0.10, chamaLuz, 'head');
    h.pair(0.33, 0.87, -0.02, 0.22, 0.15, 0.14, chama, 'head');
    h.pair(0.45, 0.93, -0.02, 0.16, 0.14, 0.12, chamaLuz, 'head');
  },
};

// #637 Volcarona — mariposa solar com 6 grandes asas laranja pontilhadas de preto, colar branco-gelo e abdômen azulado.
const VOLCARONA: SpeciesArt = {
  build(h) {
    const preto = '#303030';
    const pretoEsc = '#242428';
    const gola = '#e8ecec';
    const abd1 = '#5c88a8';
    const abd2 = '#466e8c';
    const olho = '#48b8f0';
    const crista = '#e83828';
    const laranja = '#f5844c';
    const laranja2 = '#f4783c';
    const ponta = '#1e1e22';

    // Corpo preto pequeno, colar branco-gelo e abdômen azul-petróleo afunilando até o chão (minY = 0).
    h.box(0, 1.08, -0.10, 0.34, 0.46, 0.34, preto, 'body');
    h.box(0, 1.28, -0.13, 0.56, 0.26, 0.44, gola, 'body');
    h.box(0, 0.85, -0.06, 0.42, 0.44, 0.34, abd1, 'body');
    h.box(0, 0.35, -0.04, 0.26, 0.70, 0.26, abd2, 'body');

    // Cabeça preta com olhos azuis grandes e três pontas vermelhas na coroa (acima da linha dos olhos).
    h.box(0, 1.50, -0.14, 0.34, 0.32, 0.32, pretoEsc, 'head');
    h.pair(0.09, 1.51, -0.29, 0.12, 0.14, 0.14, olho, 'head');
    h.box(0, 1.69, -0.12, 0.09, 0.22, 0.12, crista, 'head');
    h.pair(0.11, 1.67, -0.12, 0.08, 0.18, 0.12, crista, 'head');

    // 6 grandes asas laranja em estrela atrás do corpo/colar (zFront -0.03 das asas > zFront do corpo/colar), sem T horizontal.
    // Par superior: 3 degraus largos curvando para cima e fora até maxY = 1.91.
    h.pair(0.24, 1.34, 0.08, 0.30, 0.38, 0.22, laranja, 'wing');
    h.pair(0.38, 1.54, 0.08, 0.32, 0.40, 0.22, laranja2, 'wing');
    h.pair(0.50, 1.78, 0.08, 0.24, 0.26, 0.22, laranja, 'wing');
    // Par médio: para fora e inclinado para cima até maxX = ±0.75.
    h.pair(0.25, 1.12, 0.08, 0.40, 0.40, 0.22, laranja, 'wing');
    h.pair(0.56, 1.28, 0.08, 0.38, 0.38, 0.22, laranja2, 'wing');
    // Par inferior: inclinado para baixo e fora.
    h.pair(0.25, 0.86, 0.08, 0.34, 0.40, 0.22, laranja, 'wing');
    h.pair(0.45, 0.60, 0.08, 0.30, 0.34, 0.22, laranja2, 'wing');

    // Pontos pretos embutidos na face das asas, cercados de laranja e na frente do plano alaranjado.
    h.pair(0.31, 1.44, 0.02, 0.12, 0.12, 0.12, ponta, 'wing');
    h.pair(0.38, 1.19, 0.02, 0.12, 0.12, 0.12, ponta, 'wing');
    h.pair(0.33, 0.73, 0.02, 0.12, 0.12, 0.12, ponta, 'wing');
  },
};

export const ART_B20: Readonly<Record<number, SpeciesArt>> = {
  633: DEINO,
  634: ZWEILOUS,
  635: HYDREIGON,
  619: MIENFOO,
  620: MIENSHAO,
  622: GOLETT,
  623: GOLURK,
  627: RUFFLET,
  628: BRAVIARY,
  636: LARVESTA,
  637: VOLCARONA,
};
