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

export const ART_B03: Readonly<Record<number, SpeciesArt>> = {
  69: BELLSPROUT,
  81: MAGNEMITE,
};
