// Arte voxel autoral do lote B05 (#0122–#0151).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades em
// blocos do porte declarado (a normalização escala o conjunto ao porte, então
// o que importa aqui é a PROPORÇÃO entre as peças). Cores por região vêm da
// ficha, não da paleta de tipo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #132 Ditto — ficha /tmp/opencode/refs/ditto.json.
// Silhueta: massa gelatinosa amorfa rosa-lilás, mais larga na base (poça),
// contorno irregular e ondulado com lobos laterais e protuberância à direita;
// topo arredondado mais estreito. Sem cabeça/corpo distintos: o rosto mínimo
// (dois olhos em ponto + sorriso de traço único) fica no terço superior da
// face frontal. SEM nenhum membro — o modelo deve evitar simetria de bloco.
const DITTO: SpeciesArt = {
  // Exceção documentada ao piso de 10 caixas: a ficha prevê 4–8 caixas e o
  // must-have é justamente a ausência de anatomia; esticar para 10 inventaria
  // membros/estrutura que a espécie não tem.
  allowFewerBoxes: 'Ditto é uma massa amorfa única sem membros nem anatomia: a ficha de referência prevê 4–8 caixas; forçar 10 inventaria anatomia falsa.',
  build(h) {
    const massa = '#d0a8d8';   // massa principal (ficha: segue o ícone)
    const luz = '#e8c8e8';     // luz do topo
    const sombra = '#b088c0';  // sombra da base
    const olho = '#181818';
    const boca = '#482840';   // linha de sorriso escura (na arte é traço fino escuro)

    // Poça baixa e espalhada: a ficha pede uma massa que derrete no chão,
    // mais larga que alta. Como a normalização estica o conjunto ao porte
    // (0,85 × 1,0), a forma autoral é achatada de propósito: a base larga e
    // baixa domina a silhueta e o topo fica curto.
    h.box(0, 0.06, 0.02, 0.88, 0.11, 0.62, sombra, 'body', { name: 'pocinha' });
    // Massa central: núcleo do blob, deslocada um pouco à frente.
    h.box(0, 0.24, 0.02, 0.64, 0.30, 0.48, massa, 'body', { name: 'corpo' });
    // Lobos laterais irregulares (propositalmente assimétricos: o direito é
    // a protuberância arredondada da arte, mais alto e mais volumoso).
    h.box(-0.38, 0.12, 0.04, 0.20, 0.18, 0.32, massa, 'body', { name: 'loboEsq' });
    h.box(0.35, 0.16, -0.02, 0.18, 0.26, 0.30, massa, 'body', { name: 'loboDir' });
    // Topo arredondado mais estreito, em cor de luz, levemente à esquerda.
    h.box(-0.04, 0.47, 0.02, 0.42, 0.16, 0.36, luz, 'body', { name: 'topo' });

    // Rosto mínimo no terço superior da face frontal: dois olhos em ponto
    // (espelhados) e um sorriso simples de traço único. As peças mergulham
    // um pouco no topo e sobem um pouco para fora da superfície — decalques.
    h.pair(0.08, 0.49, -0.14, 0.04, 0.05, 0.06, olho, 'head', { name: 'olhos' });
    h.box(0, 0.42, -0.14, 0.14, 0.03, 0.06, boca, 'head', { name: 'sorriso' });
  },
};

// #129 Magikarp — ficha /tmp/opencode/refs/magikarp.json.
// Silhueta: peixe vermelho-alaranjado oval com cabeça grande fundida ao corpo,
// nadadeira dorsal amarela em coroa/zig-zag espetada no dorso (espelhada pela
// nadadeira anal embaixo), cauda em leque branco-prateado com margem vermelha,
// bigodes dourados longos curvando para frente/baixo, olho branco redondo
// enorme e vazio com pupila mínima e boca rosada aberta em 'O'.
const MAGIKARP: SpeciesArt = {
  build(h) {
    const escama = '#e84828';   // vermelho vivo do corpo
    const ventreC = '#f06840';  // vermelho mais claro alaranjado do ventre
    const nadad = '#f0c040';    // amarelo das nadadeiras dorsal/anal e bigodes
    const branco = '#eceef4';   // cauda e nadadeiras peitorais
    const labio = '#e8a0b8';    // lábios rosados
    const bocaC = '#4a2030';    // interior escuro da boca
    const pupila = '#1b1a24';

    // Corpo oval: massa grande (cabeça fundida, ~metade dianteira) + traseira
    // afunilando para o pedúnculo. O peixe nada na horizontal, focinho em -Z.
    h.box(0, 0.44, -0.02, 0.38, 0.4, 0.32, escama, 'body', { name: 'corpo' });
    h.box(0, 0.47, 0.24, 0.3, 0.32, 0.22, escama, 'body', { name: 'traseira' });
    // Ventre levemente mais claro, placa inferior frontal pequena — na arte
    // o peixe é quase uniformemente vermelho; o ventre só alivia a base.
    h.box(0, 0.28, -0.02, 0.24, 0.12, 0.2, ventreC, 'body', { name: 'ventre' });

    // Nadadeira dorsal amarela em coroa/zig-zag: base alta unindo as 3
    // pontas (a central mais alta) — de perfil lê a coroa serrilhada da arte.
    h.box(0, 0.68, 0.02, 0.15, 0.12, 0.24, nadad, 'body', { name: 'dorsalBase' });
    h.box(0, 0.76, -0.08, 0.09, 0.14, 0.06, nadad, 'body', { name: 'dorsal1' });
    h.box(0, 0.81, 0.04, 0.09, 0.18, 0.06, nadad, 'body', { name: 'dorsal2' });
    h.box(0, 0.75, 0.14, 0.09, 0.12, 0.06, nadad, 'body', { name: 'dorsal3' });

    // Nadadeira anal amarela espelhada embaixo da traseira (atrás do corpo,
    // antes do pedúnculo): base + 2 pontas descendo.
    h.box(0, 0.28, 0.22, 0.14, 0.06, 0.14, nadad, 'body', { name: 'analBase' });
    h.box(0, 0.2, 0.16, 0.07, 0.12, 0.07, nadad, 'body', { name: 'anal1' });
    h.box(0, 0.21, 0.26, 0.07, 0.1, 0.07, nadad, 'body', { name: 'anal2' });

    // Nadadeiras peitorais brancas: lajes pequenas nos flancos, abertas
    // para fora.
    h.pair(0.19, 0.36, -0.08, 0.05, 0.15, 0.09, branco, 'wing', { name: 'peitoral' });

    // Pedúnculo vermelho + cauda bifurcada branca: dois lobos verticais
    // finos (plano lateral, como a cauda real de peixe) bem separados no
    // meio — a forquilha — com margem vermelha nas pontas externas.
    h.box(0, 0.48, 0.4, 0.1, 0.12, 0.14, escama, 'tail', { name: 'pedunculo' });
    h.box(0, 0.64, 0.5, 0.05, 0.2, 0.09, branco, 'tail', { name: 'caudaSup' });
    h.box(0, 0.32, 0.5, 0.05, 0.2, 0.09, branco, 'tail', { name: 'caudaInf' });
    h.box(0, 0.75, 0.5, 0.055, 0.06, 0.095, escama, 'tail', { name: 'margemSup' });
    h.box(0, 0.21, 0.5, 0.055, 0.06, 0.095, escama, 'tail', { name: 'margemInf' });

    // Bigodes dourados longos: 2 segmentos finos por lado, saindo dos cantos
    // da boca e curvando para frente/baixo (espelhados à mão, fora do eixo).
    for (const lado of [1, -1]) {
      h.box(lado * 0.11, 0.39, -0.25, 0.03, 0.04, 0.18, nadad, 'head',
        lado === 1 ? { name: 'bigodeBase' } : undefined);
      h.box(lado * 0.135, 0.29, -0.33, 0.03, 0.17, 0.07, nadad, 'head');
    }

    // Olho branco redondo enorme e vazio, com pupila mínima — o olhar bobo
    // característico. Saliente no flanco frontal da cabeça.
    h.pair(0.12, 0.53, -0.19, 0.11, 0.13, 0.06, '#f4f6fa', 'head', { name: 'olhos' });
    h.pair(0.12, 0.54, -0.225, 0.03, 0.035, 0.015, pupila, 'head', { name: 'pupilas' });

    // Boca aberta em 'O': lábios rosados projetados à frente do focinho com
    // o interior escuro afundado no centro.
    h.box(0, 0.4, -0.19, 0.13, 0.1, 0.05, labio, 'head', { name: 'labios' });
    h.box(0, 0.4, -0.215, 0.07, 0.055, 0.02, bocaC, 'head', { name: 'interiorBoca' });
  },
};

// #130 Gyarados — ficha /tmp/opencode/refs/gyarados.json.
// Silhueta: serpente marinha gigante azul em curva de S — coluna vertical à
// frente coroada pela cabeça escancarada, corpo descendo e serpenteando para
// a direita com a cauda afunilando até o leque caudal. Ventre creme em
// anéis/placas contrastando com o azul das costas; crista de 3 pontas
// turquesa no topo da cabeça; presas brancas; espinhos cinza-azulados no
// dorso; barbatanas em leque. Modelo mais complexo do piloto: 29 caixas.
const GYARADOS: SpeciesArt = {
  build(h) {
    const azul = '#3d8fd1';     // corpo: costas e laterais
    const creme = '#d8c098';    // ventre segmentado em anéis
    const cremeLuz = '#e8d8b8'; // luz do ventre (placas da cauda)
    const cristaC = '#2e8faa';  // crista turquesa do topo da cabeça
    const barbatana = '#b8c8d8';// espinhos e leques cinza-azulados
    const olhoV = '#c83838';    // olhos vermelhos
    const bocaC = '#682838';    // interior escuro da boca
    const presa = '#f0f0f0';    // presas brancas

    // Corpo serpentino em curva de S: 7 segmentos afunilando da coluna
    // frontal vertical para a cauda fina que sobe à direita. Posições e
    // tamanhos em tabela — a cadeia manual permite a curva em S que um
    // passo único de `chain` não descreve. Espaçamento curto entre centros
    // para a coluna ler como massa contínua (não contas separadas).
    const seg: ReadonlyArray<readonly [number, number, number, number]> = [
      // x, y, z, tamanho
      [-0.42, 1.36, 0.02, 0.34], // pescoço atrás da cabeça
      [-0.4, 1.04, 0.04, 0.38],
      [-0.32, 0.72, 0.05, 0.4],
      [-0.14, 0.44, 0.06, 0.4],
      [0.14, 0.24, 0.04, 0.36],
      [0.44, 0.26, 0, 0.3],
      [0.68, 0.44, -0.02, 0.23], // ponta da cauda
    ];
    for (let i = 0; i < seg.length; i++) {
      const [x, y, z, s] = seg[i]!;
      const parte = i <= 4 ? 'body' as const : 'tail' as const;
      h.box(x, y, z, s, s, s, azul, parte, i === 0 ? { name: 'corpo' } : undefined);
      // Placa creme do ventre na face frontal de CADA segmento, inclusive a
      // cauda: o anel segmentado é o traço dominante da espécie. As placas
      // cobrem quase toda a face e quase se tocam em altura — na arte os
      // anéis formam uma coluna creme contínua riscada por linhas azuis.
      const cor = i <= 4 ? creme : cremeLuz;
      // A placa do pescoço (i 0) some atrás das barbatanas laterais — economia
      // para os barbilhões dentro do teto de 30 caixas.
      if (i > 0) h.box(x, y, z - s / 2 - 0.02, s * 0.8, s * 0.78, 0.06, cor, parte,
        i === 1 ? { name: 'ventre' } : undefined);
    }

    // Cabeça grande e angulosa, voltada para o observador (-Z), no alto da
    // coluna frontal. Mandíbula escancarada: crânio + teto do focinho à
    // frente, caixa escura alta como interior da boca (ponte vertical) e
    // mandíbula inferior caída bem abaixo — o vão escuro entre elas é o
    // traço principal da espécie. O bordo creme da mandíbula inferior imita
    // o lábio claro característico da arte.
    h.box(-0.46, 1.68, -0.06, 0.4, 0.3, 0.36, azul, 'head', { name: 'cranio' });
    h.box(-0.46, 1.63, -0.36, 0.3, 0.13, 0.3, azul, 'head', { name: 'focinho' });
    h.box(-0.46, 1.43, -0.31, 0.28, 0.28, 0.26, bocaC, 'head', { name: 'interiorBoca' });
    h.box(-0.46, 1.245, -0.27, 0.24, 0.1, 0.36, azul, 'head', { name: 'mandibula' });

    // Presas brancas da mandíbula superior: faixa única dentada nos cantos,
    // contra o fundo escuro.
    h.box(-0.46, 1.53, -0.46, 0.22, 0.09, 0.035, presa, 'head', { name: 'presas' });

    // Barbilhões longos azuis: os fios característicos que descem dos cantos
    // do focinho e curvam para frente — traço-chave da arte oficial. Um fio
    // grosso vertical por lado, pendendo abaixo da mandíbula.
    for (const lado of [1, -1]) {
      // Nascem DENTRO dos cantos da boca (tocam o interior escuro) e pendem
      // abaixo da mandíbula — encostadas, sem exceção flutuante.
      h.box(-0.46 + lado * 0.13, 1.2, -0.35, 0.06, 0.55, 0.05, azul, 'head',
        lado === 1 ? { name: 'barbilhoes' } : undefined);
    }

    // Crista de 3 pontas turquesa no topo da cabeça: chifre central longo e
    // dois espinhos laterais.
    h.box(-0.46, 2.0, -0.06, 0.07, 0.34, 0.09, cristaC, 'head', { name: 'cristaCentral' });
    h.box(-0.63, 1.9, -0.02, 0.06, 0.22, 0.07, cristaC, 'head', { name: 'cristaEsq' });
    h.box(-0.29, 1.9, -0.02, 0.06, 0.22, 0.07, cristaC, 'head', { name: 'cristaDir' });

    // Olhos vermelhos pequenos e zangados, no alto da base do focinho —
    // posição de crocodilo, como na arte.
    for (const lado of [1, -1]) {
      h.box(-0.46 + lado * 0.1, 1.73, -0.25, 0.07, 0.05, 0.04, olhoV, 'head',
        lado === 1 ? { name: 'olhos' } : undefined);
    }

    // Barbatanas cinza-azuladas em leque atrás da cabeça: lajes finas
    // grandes espetadas para fora nos flancos do crânio — na arte são asas
    // de morcego esvaziadas atrás da cabeça (manual, fora do eixo).
    for (const lado of [1, -1]) {
      h.box(-0.46 + lado * 0.28, 1.52, -0.04, 0.22, 0.32, 0.04, barbatana, 'wing',
        lado === 1 ? { name: 'nadadeirasLaterais' } : undefined);
    }

    // Espinho cinza-azulado grande atrás da cabeça (na junção
    // crânio/pescoço), o mais alto do conjunto como na arte.
    h.box(-0.42, 1.78, 0.18, 0.05, 0.26, 0.12, barbatana, 'body', { name: 'espinho1' });

    // Leque caudal bifurcado cinza-azulado: dois lobos verticais finos
    // divergindo da ponta da cauda e pendendo para baixo, como na arte.
    h.box(0.78, 0.56, -0.02, 0.11, 0.24, 0.04, barbatana, 'tail', { name: 'caudaLobo1' });
    h.box(0.79, 0.27, -0.02, 0.11, 0.26, 0.04, barbatana, 'tail', { name: 'caudaLobo2' });
  },
};

export const ART_B05: Readonly<Record<number, SpeciesArt>> = {
  129: MAGIKARP,
  130: GYARADOS,
  132: DITTO,
};
