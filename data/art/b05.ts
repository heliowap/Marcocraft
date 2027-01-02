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

// #123 Scyther — ficha /tmp/opencode/refs/scyther.json.
// Louva-a-deus verde com cintura fina, foices claras e asas creme em dois lóbulos.
const SCYTHER: SpeciesArt = {
  build(h) {
    const casco = '#8fba72';
    const segmentos = '#729b62';
    const canelas = '#80a66a';
    const juntas = '#d9cfa2';
    const foices = '#e0e8e8';
    const asaSuperior = '#eee5c7';
    const asaInferior = '#dcd3b3';
    const olho = '#283637';

    h.box(0, 1.16, -0.045, 0.45, 0.32, 0.37, casco, 'body');
    h.box(0, 1.115, -0.228, 0.25, 0.22, 0.10, juntas, 'body');
    h.box(0, 0.925, 0.015, 0.17, 0.25, 0.20, juntas, 'body');
    h.box(0, 0.75, 0.16, 0.39, 0.27, 0.42, casco, 'body');
    h.box(0, 0.575, 0.23, 0.31, 0.18, 0.39, segmentos, 'body');

    // O focinho avança sob os olhos; três pontas curtas recortam a coroa.
    h.box(0, 1.405, -0.155, 0.36, 0.31, 0.28, casco, 'head');
    h.box(0, 1.315, -0.295, 0.22, 0.14, 0.19, casco, 'head');
    h.box(0, 1.575, -0.13, 0.115, 0.21, 0.16, casco, 'head');
    h.pair(0.16, 1.53, -0.105, 0.14, 0.18, 0.135, casco, 'head');
    h.pair(0.113, 1.418, -0.305, 0.085, 0.055, 0.05, olho, 'head');

    // Coxa, canela e garra ficam na mesma fila de animação em cada perna.
    h.pair(0.22, 0.56, 0.17, 0.22, 0.32, 0.26, casco, 'limb');
    h.pair(0.33, 0.23, 0.16, 0.19, 0.46, 0.25, canelas, 'limb');
    h.pair(0.35, 0.05, 0.04, 0.12, 0.10, 0.20, foices, 'limb');

    // Os degraus sobem à esquerda e descem à direita: a ponta afina em
    // relação à lâmina, sem o recorte de duas mandíbulas de Scizor.
    h.box(-0.31, 1.225, -0.235, 0.28, 0.18, 0.23, casco, 'limb');
    h.box(-0.46, 1.305, -0.29, 0.20, 0.21, 0.145, foices, 'limb');
    h.box(-0.555, 1.455, -0.32, 0.205, 0.23, 0.125, foices, 'limb');
    h.box(-0.665, 1.575, -0.355, 0.20, 0.115, 0.075, foices, 'limb');
    h.box(0.32, 1.12, -0.235, 0.29, 0.18, 0.23, casco, 'limb');
    h.box(0.482, 1.125, -0.32, 0.23, 0.185, 0.155, foices, 'limb');
    h.box(0.614, 1.01, -0.375, 0.20, 0.185, 0.13, foices, 'limb');
    h.box(0.665, 0.865, -0.415, 0.115, 0.21, 0.084, foices, 'limb');

    // O lóbulo superior se abre e recua; o inferior fica junto ao tórax.
    h.pair(0.27, 1.11, 0.26, 0.30, 0.26, 0.26, asaInferior, 'wing');
    h.pair(0.46, 1.32, 0.38, 0.37, 0.20, 0.23, asaSuperior, 'wing');
  },
};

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

// #131 Lapras — ficha /tmp/opencode/refs/lapras.json.
// Pescoço alto à frente do casco cinza; quatro remos baixos e ventre creme.
const LAPRAS: SpeciesArt = {
  build(h) {
    const pele = '#58a8cf';
    const creme = '#ead9aa';
    const casco = '#aaa8b1';
    const aro = '#9595a3';
    const espinho = '#c9c7ce';
    const orelha = '#4598c0';
    const olho = '#382d2a';

    h.box(0, 0.263, 0.19, 0.74, 0.32, 0.91, pele, 'body');
    h.box(0, 0.158, 0.137, 0.62, 0.22, 0.85, creme, 'body');
    h.box(0, 0.432, 0.258, 0.815, 0.27, 0.86, aro, 'body');
    h.box(0, 0.597, 0.266, 0.66, 0.29, 0.69, casco, 'body');
    h.box(0, 0.801, 0.195, 0.156, 0.193, 0.164, espinho, 'body');
    h.box(0.298, 0.66, 0.146, 0.151, 0.161, 0.184, espinho, 'body');
    h.box(-0.233, 0.721, 0.497, 0.16, 0.174, 0.185, espinho, 'body');

    // O peito cheio avança e o pescoço afina e recua antes da cabeça.
    h.box(0, 0.487, -0.263, 0.434, 0.666, 0.369, pele, 'body');
    h.box(0, 1.001, -0.215, 0.291, 0.751, 0.284, pele, 'body');
    h.box(0, 0.468, -0.438, 0.314, 0.692, 0.139, creme, 'body');
    h.box(0, 1.009, -0.358, 0.209, 0.54, 0.145, creme, 'body');

    h.box(0, 1.372, -0.293, 0.389, 0.332, 0.355, pele, 'head');
    h.box(0, 1.306, -0.488, 0.325, 0.148, 0.283, pele, 'head');
    h.box(0, 1.247, -0.453, 0.274, 0.109, 0.299, creme, 'head');
    h.pair(0.21, 1.491, -0.232, 0.173, 0.191, 0.176, orelha, 'head');
    h.box(0, 1.527, -0.452, 0.093, 0.187, 0.117, pele, 'head');
    h.pair(0.157, 1.364, -0.468, 0.109, 0.059, 0.066, olho, 'head');

    // O motor bate cada par lateral em torno de um eixo comum. As duas
    // raízes de cada lado entram fundo no tronco; só as pontas tocam a base.
    h.pair(0.363, 0.163, -0.157, 0.373, 0.176, 0.35, pele, 'wing');
    h.pair(0.571, 0.099, -0.273, 0.30, 0.151, 0.294, pele, 'wing');
    h.pair(0.72, 0.05, -0.371, 0.199, 0.10, 0.224, pele, 'wing');
    h.pair(0.332, 0.161, 0.469, 0.311, 0.176, 0.279, pele, 'wing');
    h.pair(0.493, 0.059, 0.626, 0.275, 0.118, 0.288, pele, 'wing');
    h.box(0, 0.18, 0.722, 0.19, 0.162, 0.341, pele, 'tail');
  },
};

// #133 Eevee — ficha /tmp/opencode/refs/eevee.json.
// Raposa compacta: cabeça grande, orelhas de folha, gola creme e pincel bicolor.
const EEVEE: SpeciesArt = {
  build(h) {
    const pelo = '#ba8759';
    const focinho = '#cc9a68';
    const ouvido = '#56351f';
    const gola = '#ead6aa';
    const peito = '#f4e3bf';
    const cauda = '#9e704d';
    const ponta = '#e9cfa1';
    const olho = '#291d19';

    h.box(0, 0.39, 0.13, 0.41, 0.31, 0.54, pelo, 'body', { name: 'tronco' });
    h.box(0, 0.45, 0.02, 0.44, 0.28, 0.39, pelo, 'body');
    h.pair(0.13, 0.16, -0.15, 0.14, 0.32, 0.17, pelo, 'limb');
    h.pair(0.14, 0.29, 0.31, 0.19, 0.22, 0.23, pelo, 'limb');
    h.pair(0.14, 0.12, 0.32, 0.15, 0.24, 0.19, pelo, 'limb');

    // A gola envolve o pescoço e desce em um lobo claro no centro do peito.
    h.box(0, 0.54, -0.12, 0.52, 0.25, 0.34, gola, 'body');
    h.box(0, 0.45, -0.26, 0.31, 0.24, 0.14, peito, 'body');
    h.box(0, 0.76, -0.22, 0.46, 0.34, 0.37, pelo, 'head');
    h.box(0, 0.68, -0.37, 0.34, 0.16, 0.15, focinho, 'head');
    h.pair(0.133, 0.775, -0.407, 0.09, 0.125, 0.038, olho, 'head');
    h.pair(0.12, 0.81, -0.43, 0.031, 0.035, 0.021, '#f4e3bf', 'head');
    h.box(0, 0.692, -0.45, 0.049, 0.028, 0.027, olho, 'head');

    // Cada orelha alarga no meio e afina para fora, com miolo escuro na frente.
    h.pair(0.198, 0.94, -0.18, 0.15, 0.18, 0.18, pelo, 'head');
    h.pair(0.275, 1.055, -0.155, 0.17, 0.17, 0.15, pelo, 'head');
    h.pair(0.343, 1.16, -0.13, 0.101, 0.13, 0.116, pelo, 'head');
    h.pair(0.268, 1.039, -0.231, 0.099, 0.151, 0.035, ouvido, 'head');

    // A mancha creme aparece apenas no fim da cauda, acima da massa castanha.
    h.box(...h.at('tronco.back', 0.035, 0.06, 0.015), 0.18, 0.19, 0.23, cauda, 'tail');
    h.box(0.115, 0.585, 0.563, 0.345, 0.32, 0.365, cauda, 'tail');
    h.box(0.165, 0.727, 0.661, 0.339, 0.25, 0.331, cauda, 'tail');
    h.box(0.208, 0.879, 0.756, 0.221, 0.193, 0.197, ponta, 'tail');
  },
};

// #134 Vaporeon — ficha /tmp/opencode/refs/vaporeon.json.
// Nadadeiras de cabeça abertas, gola radial fria, dorso escuro e cauda bífida.
const VAPOREON: SpeciesArt = {
  build(h) {
    const pele = '#73c7d7';
    const crista = '#31748b';
    const membrana = '#e9e3b6';
    const gola = '#e0e7f2';
    const bordaGola = '#c6d3e2';
    const olho = '#242036';

    h.box(0, 0.42, 0.17, 0.36, 0.29, 0.66, pele, 'body');
    h.box(0, 0.51, -0.16, 0.35, 0.39, 0.26, pele, 'body');
    h.pair(0.113, 0.19, -0.22, 0.105, 0.38, 0.14, pele, 'limb');
    h.pair(0.139, 0.18, 0.39, 0.143, 0.36, 0.155, pele, 'limb');

    // A gola tem profundidade de disco, com abas frias em volta do pescoço.
    h.box(0, 0.64, -0.225, 0.37, 0.34, 0.17, gola, 'body');
    h.pair(0.20, 0.655, -0.21, 0.14, 0.23, 0.125, bordaGola, 'body');
    h.box(0, 0.465, -0.265, 0.19, 0.095, 0.12, gola, 'body');

    h.box(0, 0.81, -0.31, 0.38, 0.305, 0.28, pele, 'head');
    h.box(0, 0.742, -0.45, 0.265, 0.12, 0.12, pele, 'head');
    h.pair(0.111, 0.824, -0.452, 0.083, 0.082, 0.041, olho, 'head');
    h.box(0, 0.758, -0.513, 0.03, 0.025, 0.025, olho, 'head');

    // As abas laterais crescem para fora, não para cima como orelhas de pelo.
    h.pair(0.25, 0.875, -0.282, 0.235, 0.228, 0.084, crista, 'head');
    h.pair(0.327, 0.858, -0.296, 0.223, 0.192, 0.086, membrana, 'head');
    h.pair(0.455, 0.938, -0.264, 0.122, 0.165, 0.065, membrana, 'head');
    h.box(0, 0.996, -0.258, 0.103, 0.145, 0.205, crista, 'head');
    h.box(0, 1.105, -0.22, 0.052, 0.115, 0.105, crista, 'head');

    // Dois degraus escuros marcam a linha dorsal, antes da cauda de peixe.
    h.box(0, 0.574, 0.08, 0.108, 0.098, 0.29, crista, 'body');
    h.box(0, 0.573, 0.345, 0.088, 0.086, 0.28, crista, 'body');
    h.box(0.025, 0.4, 0.583, 0.205, 0.185, 0.33, pele, 'tail');
    h.box(0.095, 0.325, 0.858, 0.16, 0.122, 0.32, pele, 'tail');
    h.box(0.145, 0.366, 1.10, 0.153, 0.135, 0.23, pele, 'tail');
    // O recuo desigual entre os lobos deixa a forquilha legível de perfil.
    h.box(0.02, 0.497, 1.263, 0.23, 0.167, 0.285, pele, 'tail');
    h.box(0.284, 0.273, 1.341, 0.23, 0.146, 0.307, pele, 'tail');
  },
};

// #135 Jolteon — ficha /tmp/opencode/refs/jolteon.json.
// Orelhas varridas para trás, gola em lanças brancas e garupa em raios amarelos.
const JOLTEON: SpeciesArt = {
  build(h) {
    const pelo = '#f4cc54';
    const espinho = '#ffda64';
    const ouvido = '#32213f';
    const gola = '#e9f1f5';
    const luzGola = '#f7fafb';
    const olho = '#292030';

    h.box(0, 0.559, 0.12, 0.35, 0.245, 0.58, pelo, 'body');
    h.box(0, 0.557, 0.365, 0.405, 0.295, 0.255, pelo, 'body');
    h.pair(0.126, 0.25, -0.185, 0.114, 0.50, 0.135, pelo, 'limb');
    h.pair(0.151, 0.404, 0.39, 0.157, 0.278, 0.19, pelo, 'limb');
    h.pair(0.151, 0.15, 0.443, 0.107, 0.30, 0.153, pelo, 'limb');

    // Gola radial com recortes: pontas superiores recuam, as inferiores avançam.
    h.box(0, 0.626, -0.144, 0.352, 0.272, 0.295, gola, 'body');
    h.pair(0.245, 0.726, -0.032, 0.227, 0.103, 0.317, gola, 'body');
    h.pair(0.177, 0.536, -0.295, 0.131, 0.208, 0.132, luzGola, 'body');
    h.box(0, 0.461, -0.295, 0.125, 0.239, 0.128, luzGola, 'body');

    h.box(0, 0.81, -0.234, 0.353, 0.248, 0.289, pelo, 'head');
    h.box(0, 0.752, -0.378, 0.219, 0.121, 0.184, pelo, 'head');
    h.pair(0.115, 0.839, -0.383, 0.083, 0.065, 0.05, olho, 'head');
    h.box(0, 0.766, -0.472, 0.039, 0.026, 0.028, olho, 'head');

    h.pair(0.145, 0.978, -0.173, 0.141, 0.194, 0.167, pelo, 'head');
    h.pair(0.20, 1.126, -0.079, 0.112, 0.178, 0.161, espinho, 'head');
    h.pair(0.172, 1.025, -0.251, 0.073, 0.171, 0.065, ouvido, 'head');

    // Pelagem rígida contínua com a garupa, sem apêndice para animar como cauda.
    h.pair(0.167, 0.705, 0.437, 0.189, 0.183, 0.188, espinho, 'body');
    h.pair(0.244, 0.611, 0.543, 0.205, 0.088, 0.205, pelo, 'body');
    h.box(0, 0.797, 0.456, 0.106, 0.202, 0.138, espinho, 'body');
  },
};

// #136 Flareon — ficha /tmp/opencode/refs/flareon.json.
// Corpo laranja baixo entre três massas douradas: topete, juba e cauda.
const FLAREON: SpeciesArt = {
  build(h) {
    const pelo = '#ed8044';
    const focinho = '#f28a50';
    const ouvido = '#203b49';
    const juba = '#f2db8a';
    const cauda = '#e8ce7e';
    const ponta = '#f8e394';
    const olho = '#1b2b35';

    h.box(0, 0.392, 0.16, 0.49, 0.32, 0.65, pelo, 'body', { name: 'tronco' });
    h.box(0, 0.464, 0.322, 0.448, 0.314, 0.369, pelo, 'body');
    h.pair(0.161, 0.17, -0.213, 0.168, 0.34, 0.232, pelo, 'limb');
    h.pair(0.165, 0.29, 0.401, 0.229, 0.264, 0.253, pelo, 'limb');
    h.pair(0.175, 0.12, 0.396, 0.164, 0.24, 0.222, pelo, 'limb');

    h.box(0, 0.514, -0.18, 0.61, 0.369, 0.352, juba, 'body');
    h.box(0, 0.36, -0.254, 0.408, 0.241, 0.264, juba, 'body');
    h.box(0, 0.284, -0.292, 0.209, 0.149, 0.171, ponta, 'body');

    h.box(0, 0.705, -0.262, 0.438, 0.321, 0.37, pelo, 'head');
    h.box(0, 0.643, -0.43, 0.325, 0.151, 0.16, focinho, 'head');
    h.pair(0.139, 0.721, -0.453, 0.086, 0.08, 0.044, olho, 'head');
    h.box(0, 0.658, -0.509, 0.048, 0.027, 0.03, olho, 'head');

    h.pair(0.193, 0.903, -0.216, 0.157, 0.237, 0.141, pelo, 'head');
    h.pair(0.262, 1.064, -0.155, 0.118, 0.234, 0.123, pelo, 'head');
    h.pair(0.218, 0.944, -0.287, 0.081, 0.208, 0.048, ouvido, 'head');
    h.box(0, 0.875, -0.421, 0.253, 0.181, 0.192, juba, 'head');
    h.box(0.047, 0.984, -0.377, 0.147, 0.168, 0.162, ponta, 'head');

    // Uma pluma inteira dourada, que abre junto à raiz e se recolhe na ponta.
    h.box(...h.at('tronco.back', 0.016, 0.049, 0.017), 0.242, 0.224, 0.27, cauda, 'tail');
    h.box(0.055, 0.588, 0.651, 0.459, 0.412, 0.38, cauda, 'tail');
    h.box(0.079, 0.777, 0.774, 0.488, 0.371, 0.414, juba, 'tail');
    h.box(-0.122, 0.897, 0.685, 0.228, 0.264, 0.254, cauda, 'tail');
    h.box(0.149, 0.962, 0.889, 0.351, 0.263, 0.312, juba, 'tail');
    h.box(0.20, 1.107, 0.989, 0.154, 0.233, 0.16, ponta, 'tail');
  },
};

// #137 Porygon — ficha /tmp/opencode/refs/porygon.json.
// Ave digital de planos rosa-coral e ciano, com bico em cunha e cauda erguida.
const PORYGON: SpeciesArt = {
  build(h) {
    const rosa = '#dc6275';
    const topo = '#f2a0ac';
    const flanco = '#ae4a61';
    const ciano = '#63b5c3';
    const aresta = '#a4d5dc';
    const sombra = '#3795a6';
    const branco = '#f3f0e9';
    const pupila = '#211b22';

    h.box(0, 0.353, 0.148, 0.5, 0.411, 0.579, flanco, 'body');
    h.box(0, 0.538, 0.126, 0.576, 0.251, 0.527, rosa, 'body');
    h.box(0, 0.673, 0.186, 0.395, 0.113, 0.322, topo, 'body');
    h.box(0, 0.378, -0.182, 0.397, 0.308, 0.267, ciano, 'body');
    h.box(0, 0.404, -0.303, 0.295, 0.205, 0.083, aresta, 'body');
    h.box(0, 0.635, -0.13, 0.344, 0.384, 0.321, rosa, 'body');

    // Lajes curtas mudam de largura e altura nas quebras de plano do bico.
    h.box(0, 0.855, -0.229, 0.457, 0.395, 0.397, rosa, 'head');
    h.box(0, 1.014, -0.286, 0.331, 0.159, 0.334, topo, 'head');
    h.box(0, 0.824, -0.442, 0.354, 0.237, 0.274, rosa, 'head');
    h.box(0, 0.738, -0.564, 0.294, 0.191, 0.236, ciano, 'head');
    h.box(0, 0.688, -0.683, 0.206, 0.127, 0.12, aresta, 'head');
    h.pair(0.192, 0.884, -0.417, 0.108, 0.151, 0.149, branco, 'head');
    h.pair(0.215, 0.886, -0.469, 0.084, 0.058, 0.061, pupila, 'head');

    // As duas faces de cada pé compartilham pivô com a raiz do bloco.
    h.pair(0.309, 0.207, 0.031, 0.276, 0.394, 0.489, sombra, 'limb');
    h.pair(0.354, 0.127, -0.026, 0.249, 0.254, 0.392, ciano, 'limb');
    h.pair(0.353, 0.118, -0.207, 0.177, 0.191, 0.108, aresta, 'limb');

    // Cauda em cunha: a ponta recua a cada degrau, em vez de virar uma haste.
    h.box(0, 0.501, 0.439, 0.244, 0.219, 0.244, sombra, 'tail');
    h.box(0, 0.657, 0.529, 0.195, 0.236, 0.208, ciano, 'tail');
    h.box(0, 0.825, 0.597, 0.134, 0.208, 0.152, ciano, 'tail');
    h.box(0, 0.993, 0.64, 0.075, 0.175, 0.103, aresta, 'tail');
  },
};

// #143 Snorlax — ficha /tmp/opencode/refs/snorlax.json.
// Massa periforme azul-petróleo, barriga creme e rosto sonolento com presas.
const SNORLAX: SpeciesArt = {
  build(h) {
    const pelo = '#326d83';
    const creme = '#e9dfcd';
    const pes = '#d9ccba';
    const almofada = '#9b8973';
    const unha = '#f0eff0';
    const rosto = '#322c2c';

    h.box(0, 0.613, 0.086, 1.233, 0.699, 0.946, pelo, 'body');
    h.box(0, 1.019, 0.015, 1.01, 0.579, 0.837, pelo, 'body');
    h.box(0, 0.304, 0.061, 1.042, 0.433, 0.828, pelo, 'body');
    // Três larguras dão a volta do ventre; a barriga projeta-se em perfil.
    h.box(0, 0.65, -0.352, 1.055, 0.445, 0.341, creme, 'body');
    h.box(0, 0.936, -0.322, 0.805, 0.342, 0.302, creme, 'body');
    h.box(0, 0.372, -0.337, 0.813, 0.296, 0.326, creme, 'body');

    h.box(0, 1.325, -0.153, 0.772, 0.441, 0.599, pelo, 'head');
    h.box(0, 1.541, -0.111, 0.656, 0.139, 0.449, pelo, 'head');
    h.pair(0.32, 1.587, -0.154, 0.135, 0.209, 0.204, pelo, 'head');
    // Duas abas creme sobem nos cantos da testa e deixam o V azul no meio.
    h.box(0, 1.286, -0.401, 0.569, 0.261, 0.166, creme, 'head');
    h.pair(0.181, 1.383, -0.401, 0.217, 0.173, 0.151, creme, 'head');
    h.pair(0.145, 1.322, -0.481, 0.121, 0.022, 0.024, rosto, 'head');
    h.box(0, 1.219, -0.485, 0.196, 0.026, 0.044, rosto, 'head');
    h.pair(0.091, 1.243, -0.496, 0.04, 0.067, 0.039, unha, 'head');

    h.pair(0.511, 1.023, 0.144, 0.408, 0.355, 0.441, pelo, 'limb');
    h.pair(0.697, 0.86, 0.081, 0.315, 0.299, 0.459, pelo, 'limb');
    // Pés plantados, segundo o ícone, com sola visível sem adotar a pose sentada.
    h.pair(0.401, 0.155, -0.277, 0.374, 0.31, 0.488, pes, 'limb');
    h.pair(0.4, 0.105, -0.518, 0.204, 0.147, 0.077, almofada, 'limb');
    h.pair(0.322, 0.284, -0.494, 0.082, 0.101, 0.113, unha, 'limb');
    h.pair(0.468, 0.255, -0.49, 0.073, 0.097, 0.114, unha, 'limb');
  },
};

// #144 Articuno — ficha /tmp/opencode/refs/articuno.json.
// Ave erguida, com asas altas, peito de gelo, coroa de três penas e cauda em fita.
const ARTICUNO: SpeciesArt = {
  build(h) {
    const plumagem = '#87acdb';
    const primaria = '#a2c2e8';
    const peito = '#e0f0f7';
    const coroa = '#3e78a7';
    const fita = '#4479ae';
    const bico = '#9e9894';
    const olho = '#513a25';

    h.box(0, 1.143, 0.065, 0.65, 0.881, 0.71, plumagem, 'body');
    h.box(0, 1.518, -0.162, 0.32, 0.58, 0.36, plumagem, 'body');
    h.box(0, 1.335, -0.292, 0.415, 0.49, 0.26, peito, 'body');
    h.box(0, 1.071, -0.295, 0.31, 0.39, 0.205, peito, 'body');

    h.box(0, 1.827, -0.221, 0.41, 0.369, 0.365, plumagem, 'head');
    h.box(0, 1.778, -0.433, 0.148, 0.104, 0.168, bico, 'head');
    h.pair(0.135, 1.867, -0.391, 0.096, 0.075, 0.065, olho, 'head');
    h.box(0, 2.084, -0.253, 0.119, 0.36, 0.16, coroa, 'head');
    h.pair(0.143, 2.005, -0.235, 0.178, 0.229, 0.137, coroa, 'head');

    h.pair(0.211, 0.517, 0.092, 0.108, 0.464, 0.137, bico, 'limb');
    h.pair(0.229, 0.301, -0.035, 0.204, 0.099, 0.309, bico, 'limb');

    // O ombro entra no tronco; de frente as primárias crescem em altura,
    // enquanto as penas de trás recuam em Z e deixam a borda inferior livre.
    h.pair(0.29, 1.46, 0.079, 0.586, 0.49, 0.335, plumagem, 'wing');
    h.pair(0.622, 1.685, 0.114, 0.428, 0.557, 0.251, plumagem, 'wing');
    h.pair(0.853, 1.963, 0.168, 0.452, 0.544, 0.205, primaria, 'wing');
    h.pair(1.038, 2.142, 0.23, 0.312, 0.38, 0.161, primaria, 'wing');

    // Fita achatada: sai baixa, abre a curva de um lado e cai na ponta.
    h.box(0.027, 0.925, 0.411, 0.287, 0.159, 0.434, fita, 'tail');
    h.box(0.215, 0.885, 0.737, 0.375, 0.161, 0.425, fita, 'tail');
    h.box(0.461, 0.985, 0.992, 0.382, 0.171, 0.38, fita, 'tail');
    h.box(0.687, 1.074, 1.247, 0.394, 0.17, 0.338, fita, 'tail');
    h.box(0.765, 0.9, 1.407, 0.285, 0.268, 0.28, coroa, 'tail');
    h.box(0.616, 0.685, 1.396, 0.359, 0.248, 0.232, fita, 'tail');
    h.box(0.413, 0.503, 1.238, 0.215, 0.19, 0.234, plumagem, 'tail');
  },
};

// #145 Zapdos — ficha /tmp/opencode/refs/zapdos.json.
// Silhueta radial em raios amarelos e negros, bico comprido e garras à frente.
const ZAPDOS: SpeciesArt = {
  build(h) {
    const pena = '#f2cb52';
    const raio = '#f8dc6c';
    const preto = '#343948';
    const bico = '#cf9c5d';
    const pes = '#987b60';
    const olho = '#f7f5e9';

    h.box(0, 1.32, -0.051, 0.555, 0.864, 0.662, pena, 'body');

    h.box(0, 1.811, -0.278, 0.428, 0.345, 0.378, pena, 'head');
    h.box(0, 2.046, -0.265, 0.107, 0.474, 0.173, raio, 'head');
    h.pair(0.227, 1.979, -0.288, 0.175, 0.281, 0.158, raio, 'head');
    h.pair(0.134, 1.852, -0.461, 0.109, 0.087, 0.059, preto, 'head');
    h.pair(0.11, 1.825, -0.496, 0.064, 0.046, 0.026, olho, 'head');
    h.box(0, 1.725, -0.545, 0.128, 0.132, 0.226, bico, 'head');
    h.box(0, 1.615, -0.735, 0.072, 0.115, 0.268, bico, 'head');

    h.pair(0.252, 1.003, -0.139, 0.203, 0.306, 0.26, pes, 'limb');
    h.pair(0.357, 0.958, -0.331, 0.267, 0.107, 0.279, bico, 'limb');

    // Cada asa abre em lanças amarelas sobre primárias negras escalonadas.
    // As penas escuras aparecem entre as pontas, além de cobrir o verso.
    h.pair(0.385, 1.573, 0.051, 0.549, 0.403, 0.389, pena, 'wing');
    h.pair(0.722, 1.849, 0.012, 0.509, 0.348, 0.247, raio, 'wing');
    h.pair(1.047, 2.041, -0.009, 0.497, 0.167, 0.171, raio, 'wing');
    h.pair(0.992, 1.737, 0.142, 0.569, 0.182, 0.18, preto, 'wing');
    h.pair(0.73, 1.439, 0.127, 0.654, 0.126, 0.205, raio, 'wing');

    // Leque curto para baixo: espigão central e dois raios laterais.
    h.box(0, 0.944, 0.255, 0.298, 0.367, 0.406, pena, 'tail');
    h.box(0, 0.668, 0.452, 0.565, 0.308, 0.213, preto, 'tail');
    h.pair(0.236, 0.523, 0.42, 0.178, 0.386, 0.144, raio, 'tail');
    h.box(0, 0.488, 0.401, 0.157, 0.456, 0.155, raio, 'tail');
  },
};

// #146 Moltres — ficha /tmp/opencode/refs/moltres.json.
// Corpo dourado em flecha, com chamas na nuca, nas asas e na cauda.
const MOLTRES: SpeciesArt = {
  build(h) {
    const plumagem = '#eec569';
    const bordo = '#f8d77f';
    const brasa = '#ffc15f';
    const chama = '#ed744f';
    const bico = '#a48d7b';
    const olho = '#342836';

    h.box(0, 0.923, 0.058, 0.53, 0.484, 0.676, plumagem, 'body');
    h.box(0, 1.073, 0.182, 0.522, 0.455, 0.439, bordo, 'body');
    h.box(0, 0.897, -0.343, 0.29, 0.254, 0.445, plumagem, 'body');

    h.box(0, 0.812, -0.569, 0.345, 0.265, 0.31, plumagem, 'head');
    h.box(0, 0.763, -0.775, 0.118, 0.091, 0.264, bico, 'head');
    h.pair(0.121, 0.855, -0.705, 0.112, 0.068, 0.072, olho, 'head');
    h.box(0, 1.016, -0.577, 0.166, 0.299, 0.237, brasa, 'head');
    h.box(0.022, 1.241, -0.481, 0.115, 0.268, 0.205, chama, 'head');

    h.pair(0.212, 0.621, 0.208, 0.113, 0.289, 0.169, bico, 'limb');
    h.pair(0.231, 0.493, 0.312, 0.174, 0.081, 0.225, bico, 'limb');

    // A faixa dourada é o bordo dianteiro; atrás dela a chama solta
    // línguas em alturas e profundidades diferentes, no mesmo pivô.
    h.pair(0.276, 1.018, 0.093, 0.549, 0.258, 0.459, plumagem, 'wing');
    h.pair(0.658, 1.106, 0.171, 0.468, 0.177, 0.305, bordo, 'wing');
    h.pair(0.998, 1.234, 0.298, 0.385, 0.178, 0.241, bordo, 'wing');
    h.pair(0.539, 0.974, 0.358, 0.428, 0.236, 0.365, chama, 'wing');
    h.pair(0.827, 1.123, 0.451, 0.396, 0.305, 0.321, brasa, 'wing');
    h.pair(1.086, 1.252, 0.473, 0.327, 0.268, 0.232, chama, 'wing');

    h.box(0, 0.959, 0.406, 0.277, 0.203, 0.406, brasa, 'tail');
    h.box(0, 1.104, 0.661, 0.341, 0.268, 0.313, chama, 'tail');
    h.box(-0.087, 1.248, 0.815, 0.198, 0.293, 0.297, brasa, 'tail');
    h.box(0.094, 1.205, 0.856, 0.164, 0.26, 0.244, chama, 'tail');
    h.box(-0.128, 1.463, 0.909, 0.128, 0.261, 0.236, chama, 'tail');
  },
};

// #147 Dratini — serpente curta azul-clara, focinho branco bulboso e
// barbatanas cefálicas brancas pequenas. Sem pernas, sem orbes — contraste
// com Dragonite (#149, o bípede alado).
const DRATINI: SpeciesArt = {
  build(h) {
    const azul = '#84b4dc';
    const ventre = '#f4f1e8';
    const branco = '#eef1f3';
    const olho = '#43284f';
    const brilho = '#ffffff';

    // Espiras baixas no chão: a traseira recua em +Z (cauda longa para trás),
    // a dianteira sustenta o pescoço erguido — o apoio é a própria serpente.
    h.box(0.05, 0.16, 0.40, 1.00, 0.32, 0.62, azul, 'body', { name: 'corpo' });
    h.box(-0.05, 0.20, -0.02, 0.95, 0.34, 0.50, azul, 'body');
    h.box(-0.02, 0.42, -0.06, 0.50, 0.38, 0.42, azul, 'body');
    h.box(0, 0.68, -0.10, 0.44, 0.36, 0.38, azul, 'body');
    h.box(0, 0.92, -0.14, 0.38, 0.34, 0.34, azul, 'body');

    // Cauda baixa afunilando para trás (+Z), ponta azul levemente erguida.
    h.box(0.28, 0.20, 0.60, 0.42, 0.26, 0.48, azul, 'tail');
    h.box(0.38, 0.26, 0.90, 0.32, 0.20, 0.42, azul, 'tail');
    h.box(0.42, 0.34, 1.16, 0.22, 0.16, 0.34, azul, 'tail', { name: 'pontaCauda' });

    // Ventre branco largo em degraus descendo a frente da espira, do pescoço
    // ao chão — a faixa clara frontal é o traço dominante da frente.
    h.box(-0.05, 0.20, -0.29, 0.68, 0.26, 0.08, ventre, 'body', { name: 'ventre' });
    h.box(-0.02, 0.44, -0.29, 0.36, 0.30, 0.08, ventre, 'body');
    h.box(0, 0.70, -0.31, 0.32, 0.28, 0.08, ventre, 'body');
    // A placa superior para antes do queixo: a faixa azul entre ela e o
    // focinho mantém o bulboso branco distinto do ventre na frente.
    h.box(0, 0.88, -0.33, 0.26, 0.20, 0.08, ventre, 'body');

    // Cabeça redonda erguida, avançada sobre o pescoço; o focinho branco
    // bulboso projeta-se à frente, sob os olhos grandes escuros/roxos.
    h.box(0, 1.22, -0.18, 0.46, 0.40, 0.38, azul, 'head', { name: 'cranio' });
    h.box(0, 1.17, -0.40, 0.38, 0.22, 0.26, branco, 'head', { name: 'focinho' });
    h.pair(0.15, 1.33, -0.36, 0.12, 0.18, 0.06, olho, 'head', { name: 'olhos' });
    h.pair(0.15, 1.37, -0.40, 0.035, 0.05, 0.03, brilho, 'head');

    // Barbatanas cefálicas brancas pequenas: par pontudo ao lado da cabeça
    // apontando para trás-cima (degrau externo inclinado em +Z) e uma no topo.
    h.pair(0.27, 1.28, -0.06, 0.16, 0.24, 0.10, branco, 'head', { name: 'barbatanas' });
    h.pair(0.34, 1.45, 0.03, 0.11, 0.22, 0.08, branco, 'head');
    h.box(0, 1.50, -0.04, 0.11, 0.20, 0.09, branco, 'head');
  },
};

// #148 Dragonair — serpente longa azul mais profunda, pescoço alto, chifre
// branco curto no focinho, grandes barbatanas cefálicas em camadas e orbes
// azuis no pescoço e na ponta erguida da cauda. Sem pernas nem asas de voo.
const DRAGONAIR: SpeciesArt = {
  build(h) {
    const azul = '#5d9bd3';
    const ventre = '#f4f1e8';
    const branco = '#eef3f1';
    const olho = '#7a2436';
    const orbe = '#256fb8';

    // Espiras largas no chão, alongadas em profundidade (+Z): a dianteira
    // sustenta o pescoço longo e erguido; a traseira recebe a cauda.
    h.box(0, 0.18, 0.36, 0.90, 0.34, 0.72, azul, 'body', { name: 'corpo' });
    h.box(0, 0.22, -0.12, 1.00, 0.36, 0.56, azul, 'body');
    h.box(-0.02, 0.50, -0.12, 0.48, 0.40, 0.40, azul, 'body');
    h.box(0, 0.82, -0.13, 0.42, 0.38, 0.36, azul, 'body');
    h.box(0, 1.12, -0.13, 0.38, 0.36, 0.34, azul, 'body');
    h.box(0, 1.38, -0.12, 0.34, 0.34, 0.32, azul, 'body');

    // Cauda erguendo-se em curva na lateral traseira (+X/+Z), afunilando
    // até o conjunto de três orbes da ponta.
    h.box(0.38, 0.28, 0.48, 0.42, 0.26, 0.42, azul, 'tail');
    h.box(0.56, 0.50, 0.52, 0.34, 0.30, 0.34, azul, 'tail');
    h.box(0.68, 0.74, 0.54, 0.26, 0.28, 0.28, azul, 'tail');
    h.box(0.74, 0.97, 0.55, 0.19, 0.28, 0.22, azul, 'tail', { name: 'pontaCauda' });

    // Ventre branco em degraus na frente da espira e de todo o pescoço.
    h.box(0, 0.22, -0.42, 0.72, 0.26, 0.08, ventre, 'body', { name: 'ventre' });
    h.box(-0.02, 0.55, -0.34, 0.36, 0.32, 0.08, ventre, 'body');
    h.box(0, 0.88, -0.33, 0.32, 0.30, 0.08, ventre, 'body');
    h.box(0, 1.18, -0.32, 0.28, 0.28, 0.08, ventre, 'body');
    h.box(0, 1.40, -0.29, 0.24, 0.26, 0.08, ventre, 'body');

    // Cabeça azul no alto do pescoço; chifre branco curto e pontudo no topo
    // do focinho, avançando em -Z em dois degraus.
    h.box(0, 1.68, -0.13, 0.44, 0.40, 0.38, azul, 'head', { name: 'cranio' });
    h.box(0, 1.64, -0.33, 0.30, 0.20, 0.24, azul, 'head', { name: 'focinho' });
    h.box(0, 1.76, -0.32, 0.12, 0.14, 0.14, branco, 'head', { name: 'chifre' });
    h.box(0, 1.80, -0.44, 0.08, 0.10, 0.14, branco, 'head');
    h.pair(0.15, 1.74, -0.32, 0.10, 0.15, 0.06, olho, 'head', { name: 'olhos' });

    // Barbatanas/orelhas brancas grandes em asa ao lado da cabeça, em duas
    // camadas encostadas — bem maiores que as do Dratini.
    h.pair(0.29, 1.72, -0.02, 0.20, 0.34, 0.11, branco, 'head', { name: 'barbatanas' });
    h.pair(0.41, 1.84, 0.02, 0.17, 0.34, 0.10, branco, 'head');

    // Orbe redondo sob o pescoço, encostado no ventre logo abaixo da cabeça.
    h.box(0, 1.40, -0.34, 0.19, 0.19, 0.18, orbe, 'body', { name: 'orbePescoco' });

    // Três orbes na ponta erguida da cauda, encostados em cadeia: dois
    // redondos e o pontudo no topo.
    h.box(0.74, 1.13, 0.55, 0.20, 0.20, 0.20, orbe, 'tail', { name: 'orbeCauda1' });
    h.box(0.85, 1.27, 0.55, 0.16, 0.16, 0.16, orbe, 'tail');
    h.box(0.79, 1.38, 0.55, 0.10, 0.22, 0.10, orbe, 'tail');
  },
};

// #149 Dragonite — ficha /tmp/opencode/refs/dragonite.json.
// Dragão periforme, com antenas curvadas, barriga em placas e asas curtas de morcego.
const DRAGONITE: SpeciesArt = {
  build(h) {
    const pele = '#edac50';
    const focinho = '#f2b85f';
    const ventre = '#f2e5b8';
    const junta = '#d9c796';
    const membrana = '#2b9c9b';
    const antena = '#f4d28d';
    const olho = '#392d22';

    h.box(0, 0.744, 0.045, 0.68, 0.825, 0.635, pele, 'body', { name: 'corpo' });
    // Placas com um degrau na projeção de cada junta: mais largas na barriga.
    h.box(0, 0.603, -0.238, 0.447, 0.321, 0.195, ventre, 'body');
    h.box(0, 0.834, -0.267, 0.488, 0.15, 0.169, junta, 'body');
    h.box(0, 1.091, -0.203, 0.347, 0.365, 0.248, ventre, 'body');
    h.pair(0.261, 0.402, 0.087, 0.321, 0.434, 0.358, pele, 'limb');
    h.pair(0.262, 0.101, -0.02, 0.287, 0.202, 0.367, focinho, 'limb');
    h.pair(0.371, 0.922, -0.125, 0.251, 0.315, 0.322, pele, 'limb');

    h.box(0, 1.408, -0.096, 0.402, 0.465, 0.378, pele, 'head');
    h.box(0, 1.358, -0.3, 0.333, 0.206, 0.306, focinho, 'head');
    h.pair(0.106, 1.499, -0.279, 0.065, 0.102, 0.042, olho, 'head');
    h.box(0, 1.66, -0.075, 0.089, 0.121, 0.098, pele, 'head');

    // Antenas arqueadas: haste na testa, extensão lateral e ponta voltada ao alto.
    h.pair(0.167, 1.65, -0.062, 0.108, 0.112, 0.049, antena, 'head');
    h.pair(0.276, 1.706, -0.054, 0.175, 0.047, 0.047, antena, 'head');
    h.pair(0.35, 1.754, -0.045, 0.047, 0.114, 0.05, antena, 'head');

    // O painel interno é raso; a extremidade abre e desce numa borda laranja.
    h.pair(0.403, 1.158, 0.271, 0.349, 0.183, 0.143, membrana, 'wing');
    h.pair(0.594, 1.211, 0.303, 0.244, 0.321, 0.127, membrana, 'wing');
    h.pair(0.701, 1.233, 0.284, 0.074, 0.394, 0.111, pele, 'wing');

    h.box(...h.at('corpo.back', 0.027, -0.292, 0.075), 0.415, 0.315, 0.395, pele, 'tail');
    h.box(0.14, 0.44, 0.735, 0.321, 0.215, 0.391, pele, 'tail');
    h.box(0.248, 0.555, 0.958, 0.171, 0.168, 0.206, focinho, 'tail');
  },
};

// #150 Mewtwo — ficha /tmp/opencode/refs/mewtwo.json.
// Humanoide felino claro de cintura fina, tubo na nuca e cauda em arco roxo.
const MEWTWO: SpeciesArt = {
  build(h) {
    const pele = '#d9d4e4';
    const peito = '#ebe6f0';
    const tubo = '#bdb3cb';
    const cauda = '#a575ad';
    const olho = '#543456';

    h.box(0, 0.958, 0.012, 0.258, 0.418, 0.258, pele, 'body');
    h.box(0, 1.206, -0.035, 0.467, 0.286, 0.401, peito, 'body');
    h.box(0, 0.707, 0.053, 0.323, 0.334, 0.329, cauda, 'body', { name: 'pelve' });
    h.box(0, 1.348, -0.049, 0.135, 0.225, 0.169, pele, 'body');

    // Tubo no exterior da nuca: mantém um vão entre ele e o pescoço dianteiro.
    h.box(0, 1.326, 0.218, 0.079, 0.246, 0.123, tubo, 'body');
    h.box(0, 1.452, 0.152, 0.077, 0.083, 0.224, tubo, 'body');
    h.box(0, 1.591, -0.061, 0.433, 0.29, 0.316, pele, 'head');
    h.box(0, 1.496, -0.202, 0.287, 0.154, 0.181, pele, 'head');
    h.pair(0.153, 1.765, -0.008, 0.111, 0.199, 0.146, pele, 'head');
    h.pair(0.124, 1.613, -0.221, 0.093, 0.054, 0.043, olho, 'head');

    h.pair(0.201, 0.667, 0.041, 0.265, 0.417, 0.304, pele, 'limb');
    h.pair(0.254, 0.3, 0.083, 0.107, 0.39, 0.11, pele, 'limb');
    h.pair(0.27, 0.08, -0.033, 0.207, 0.16, 0.286, pele, 'limb');

    // Uma mão avança e abre os três dedos de pontas rombudas.
    h.box(-0.366, 1.222, -0.104, 0.30, 0.121, 0.21, pele, 'limb');
    h.box(-0.534, 1.218, -0.241, 0.155, 0.153, 0.192, pele, 'limb');
    h.box(-0.561, 1.318, -0.336, 0.069, 0.107, 0.108, peito, 'limb');
    h.box(-0.632, 1.203, -0.359, 0.091, 0.074, 0.113, peito, 'limb');
    h.box(-0.491, 1.164, -0.357, 0.08, 0.075, 0.137, peito, 'limb');
    h.box(0.327, 1.088, 0.005, 0.232, 0.269, 0.109, pele, 'limb');
    h.box(0.43, 0.952, -0.013, 0.132, 0.141, 0.136, peito, 'limb');

    // A raiz grossa sai da pelve. O arco fica mais fino até a ponta rombuda.
    h.box(...h.at('pelve.back', 0.09, -0.137, 0.106), 0.384, 0.295, 0.432, cauda, 'tail');
    h.box(0.339, 0.698, 0.515, 0.308, 0.386, 0.33, cauda, 'tail');
    h.box(0.49, 0.964, 0.565, 0.221, 0.351, 0.259, cauda, 'tail');
    h.box(0.64, 1.185, 0.547, 0.286, 0.163, 0.219, cauda, 'tail');
    h.box(0.746, 1.062, 0.462, 0.163, 0.257, 0.217, cauda, 'tail');
  },
};

// #151 Mew — ficha /tmp/opencode/refs/mew.json.
// Felino rosa de cabeça grande, pés pendentes e cauda fina em laço.
const MEW: SpeciesArt = {
  build(h) {
    const pele = '#edb7cf';
    const luz = '#f6c7d9';
    const rosa = '#dba1bb';
    const haste = '#bf839f';
    const branco = '#f5f0f6';
    const azul = '#39769b';
    const brilho = '#fff9ff';

    h.box(0, 0.657, -0.015, 0.264, 0.297, 0.243, pele, 'body');
    h.box(0, 0.493, 0.042, 0.39, 0.279, 0.337, pele, 'body');
    h.box(0, 0.411, -0.016, 0.321, 0.18, 0.261, rosa, 'body');

    h.box(0, 0.955, -0.116, 0.574, 0.336, 0.389, pele, 'head');
    h.box(0, 1.09, -0.111, 0.433, 0.171, 0.329, pele, 'head');
    h.box(0, 0.822, -0.248, 0.378, 0.197, 0.214, luz, 'head');
    h.pair(0.213, 1.126, -0.108, 0.147, 0.179, 0.157, pele, 'head');
    h.pair(0.173, 0.943, -0.315, 0.14, 0.166, 0.073, branco, 'head');
    h.pair(0.158, 0.934, -0.358, 0.082, 0.118, 0.039, azul, 'head');
    h.pair(0.145, 0.973, -0.377, 0.037, 0.041, 0.022, brilho, 'head');

    h.pair(0.179, 0.713, -0.052, 0.163, 0.102, 0.142, pele, 'limb');
    h.pair(0.271, 0.668, -0.095, 0.112, 0.094, 0.132, luz, 'limb');
    h.pair(0.146, 0.326, 0.033, 0.156, 0.243, 0.177, pele, 'limb');
    h.box(-0.162, 0.188, 0.013, 0.123, 0.235, 0.194, pele, 'limb');
    h.box(0.177, 0.156, -0.063, 0.133, 0.284, 0.207, pele, 'limb');

    // A haste rosa cruza atrás do dorso e reaparece do outro lado da cabeça.
    // A ponta achatada é mais larga que a haste, como na arte e no ícone.
    h.box(0.118, 0.491, 0.211, 0.227, 0.088, 0.232, haste, 'tail');
    h.box(0.323, 0.496, 0.315, 0.366, 0.086, 0.112, haste, 'tail');
    h.box(0.521, 0.575, 0.358, 0.107, 0.201, 0.114, haste, 'tail');
    h.box(0.521, 0.733, 0.411, 0.106, 0.206, 0.107, haste, 'tail');
    h.box(0.018, 0.827, 0.435, 1.064, 0.075, 0.086, haste, 'tail');
    h.box(-0.489, 0.945, 0.385, 0.088, 0.266, 0.103, haste, 'tail');
    h.box(-0.489, 1.078, 0.265, 0.081, 0.101, 0.209, haste, 'tail');
    h.box(-0.446, 1.182, 0.17, 0.233, 0.139, 0.145, luz, 'tail');
  },
};

// #122 Mr. Mime — arte oficial e ícone da folha de referência do lote 23.
// Mímico de rosto rosa-pálido e cabelo azul em dois chifres curvos, traje branco
// com manchas rosas separadas, luvas brancas de pontas rosas e sapatos azuis curvos.
const MR_MIME: SpeciesArt = {
  build(h) {
    const hairBlue = '#1f5172';
    const facePale = '#fce9ed';
    const pink = '#ed829c';
    const cheekPink = '#ee8aa6';
    const suitWhite = '#f2f4f8';
    const gloveWhite = '#f6f8fc';
    const smileRose = '#e35d7e';
    const eyeDark = '#221c26';

    // Cabeça rosada e chifres azuis em curva de 3 degraus para fora e para cima
    // (x máximo ±0.525, y máximo 1.45: escala exata). Juba fica atrás dos olhos.
    h.box(0, 1.14, -0.02, 0.42, 0.42, 0.36, facePale, 'head');
    h.pair(0.2, 1.2, 0.03, 0.2, 0.24, 0.26, hairBlue, 'head');
    h.pair(0.36, 1.3, 0.04, 0.24, 0.22, 0.24, hairBlue, 'head');
    h.pair(0.42, 1.4, 0.05, 0.21, 0.1, 0.2, hairBlue, 'head');
    // Olhos escuros, nariz rosa pontudo saliente, sorriso rose e bochechas rosas.
    h.pair(0.07, 1.2, -0.2, 0.06, 0.1, 0.1, eyeDark, 'head');
    h.box(0, 1.12, -0.21, 0.08, 0.08, 0.1, pink, 'head');
    h.box(0, 1.02, -0.2, 0.16, 0.08, 0.1, smileRose, 'head');
    h.pair(0.14, 1.1, -0.2, 0.08, 0.08, 0.08, cheekPink, 'head');

    // Tronco branco com bola rosa central na barriga e ombreiras rosas separadas por branco.
    h.box(0, 0.72, 0, 0.42, 0.54, 0.32, suitWhite, 'body');
    h.box(0, 0.66, -0.16, 0.22, 0.24, 0.08, pink, 'body');
    h.pair(0.26, 0.8, 0, 0.22, 0.22, 0.26, pink, 'body');

    // Braços erguidos em 'body' com palmas brancas grandes e pontas rosas no topo.
    h.pair(0.36, 0.93, -0.03, 0.2, 0.26, 0.16, pink, 'body');
    h.pair(0.42, 1.12, -0.1, 0.21, 0.24, 0.14, gloveWhite, 'body');
    h.pair(0.42, 1.22, -0.15, 0.2, 0.06, 0.08, pink, 'body');

    // Pernas brancas e sapatos azuis com bico curvado para cima (L/R em LDM/RDM).
    h.pair(0.15, 0.28, 0.01, 0.14, 0.38, 0.16, suitWhite, 'limb');
    h.pair(0.18, 0.09, -0.06, 0.2, 0.18, 0.3, hairBlue, 'limb');
    h.pair(0.21, 0.15, -0.2, 0.14, 0.14, 0.14, hairBlue, 'limb');
  },
};

// #124 Jynx — arte oficial e ícone da folha de referência do lote 23.
// Vestido sino vermelho-coral com cascata frontal da gola até a barra, peruca
// loiro-creme volumosa, rosto lilás com boquinha rosa e dois lábios vermelhos com fenda amarela.
const JYNX: SpeciesArt = {
  build(h) {
    const dressMain = '#d65e56';
    const dressBright = '#e47466';
    const dressDark = '#b85048';
    const collarGold = '#f4e57e';
    const hairLight = '#f4efc8';
    const hairMid = '#eadfa8';
    const facePurple = '#a386b8';
    const lipBright = '#dc665e';
    const mouthPink = '#f2a8b8';
    const eyeWhite = '#f8f8fc';
    const pupilDark = '#2a2034';
    const sleeveWhite = '#e8e8f0';
    const handPurple = '#7a6088';

    // Vestido sino em 'body': 4 camadas bem sobrepostas alargando de forma contínua,
    // base plana em y=0 e frentes inclinadas formando uma campânula suave.
    h.box(0, 0.9, 0.08, 0.54, 0.32, 0.4, dressMain, 'body');
    h.box(0, 0.68, 0.06, 0.7, 0.34, 0.48, dressMain, 'body');
    h.box(0, 0.42, 0.04, 0.84, 0.34, 0.58, dressMain, 'body');
    h.box(0, 0.17, 0.02, 0.94, 0.34, 0.68, dressMain, 'body');
    // Babados escuros nas extremidades da barra e cascata salmon contínua da gola ao chão.
    h.pair(0.45, 0.08, -0.04, 0.1, 0.16, 0.48, dressDark, 'body');
    h.box(0, 0.46, -0.25, 0.2, 0.92, 0.14, dressBright, 'body');

    // Gola amarela arredondada em 'body', aparecendo em U sob os lábios salientes.
    h.box(0, 0.94, -0.1, 0.44, 0.2, 0.4, collarGold, 'body');

    // Mangas brancas e mãos roxas abertas (palma + leque de dedos) definindo ±0.5.
    h.pair(0.3, 0.92, -0.04, 0.26, 0.14, 0.14, sleeveWhite, 'body');
    h.pair(0.43, 1.02, -0.05, 0.12, 0.18, 0.1, handPurple, 'body');
    h.pair(0.43, 1.13, -0.05, 0.14, 0.08, 0.1, handPurple, 'body');

    // Rosto lilás, olhos brancos com pupilas escuras, boquinha rosa e dois lábios
    // vermelhos salientes separados por fenda amarela central recuada (arte oficial).
    h.box(0, 1.22, -0.04, 0.42, 0.44, 0.34, facePurple, 'head');
    h.pair(0.1, 1.32, -0.22, 0.11, 0.12, 0.12, eyeWhite, 'head');
    h.pair(0.1, 1.32, -0.27, 0.06, 0.08, 0.08, pupilDark, 'head');
    h.box(0, 1.21, -0.23, 0.08, 0.1, 0.12, mouthPink, 'head');
    h.pair(0.12, 1.1, -0.24, 0.14, 0.16, 0.16, lipBright, 'head');
    h.box(0, 1.04, -0.22, 0.08, 0.2, 0.12, collarGold, 'head');

    // Peruca loiro-creme volumosa em cúpula: dois degraus de coroa (topo y=1.48),
    // franja em V acima dos olhos, cortinas laterais até os ombros e nuca contínua.
    h.box(0, 1.40, 0.02, 0.40, 0.16, 0.36, hairLight, 'head');  // topo 1,48 exato
    h.box(0, 1.31, 0.03, 0.58, 0.14, 0.42, hairLight, 'head');
    h.pair(0.08, 1.39, -0.20, 0.13, 0.10, 0.10, hairMid, 'head'); // franja repartida
    h.pair(0.26, 1.18, 0.0, 0.16, 0.42, 0.38, hairMid, 'head');  // cortinas laterais finas
    h.box(0, 1.24, 0.16, 0.50, 0.42, 0.12, hairMid, 'head');
  },
};

// #128 Tauros — arte oficial e ícone da folha de referência do lote 23.
// Touro marrom massivo com juba acinzentada nos ombros, chifres em crescente curvo,
// tufa creme na testa, focinho com narinas, 4 pernas com cascos e 3 caudas em leque.
const TAUROS: SpeciesArt = {
  build(h) {
    const bodyBrown = '#9c6438';
    const maneGreyCream = '#857b6d';
    const maneDark = '#584e44';
    const headTan = '#d4a05c';
    const muzzleBrown = '#aa7a48';
    const hornBase = '#b8b2b4';
    const hornLight = '#e2ded8';
    const creamTuft = '#e8e1cf';
    const legBrown = '#5a3a2e';
    const hoofDark = '#3d3836';
    const stemBrown = '#3e2e24';
    const tuftColor = '#5a6284';
    const eyeDark = '#1c1614';
    const nostrilDark = '#1e1612';

    // Tronco largo e musculoso + manto de juba nos ombros (lombo mais alto) + barba escura.
    h.box(0, 1.1, 0.1, 0.94, 0.62, 1.08, bodyBrown, 'body');
    h.box(0, 1.2, -0.3, 1.02, 0.56, 0.48, maneGreyCream, 'body');
    h.box(0, 0.88, -0.36, 0.84, 0.26, 0.36, maneDark, 'body');

    // Quatro pernas fortes: dianteiras em x=±0.27/z=-0.3, traseiras em x=±0.31/z=+0.3.
    // Centros y (0.52 e 0.07) todos abaixo de 0.38*1.71 e zMid=0 → LDF, RDF, LDB, RDB.
    h.pair(0.27, 0.52, -0.3, 0.25, 0.94, 0.28, legBrown, 'limb');
    h.pair(0.31, 0.52, 0.3, 0.25, 0.94, 0.28, legBrown, 'limb');
    h.pair(0.27, 0.07, -0.3, 0.28, 0.14, 0.3, hoofDark, 'limb');
    h.pair(0.31, 0.07, 0.3, 0.28, 0.14, 0.3, hoofDark, 'limb');

    // Três caudas subindo em leque para trás (+Z e +Y) a partir do mesmo minZ (0.55)
    // na garupa, com tufos azul-acinzentados nas pontas (central + duas laterais).
    h.box(0, 1.12, 0.70, 0.07, 0.16, 0.32, stemBrown, 'tail');
    h.box(0, 1.06, 0.90, 0.14, 0.14, 0.18, tuftColor, 'tail');
    h.pair(0.14, 1.06, 0.70, 0.07, 0.14, 0.32, stemBrown, 'tail');
    h.pair(0.20, 1.0, 0.88, 0.13, 0.13, 0.18, tuftColor, 'tail');

    // Cabeça tan à frente (-Z), focinho largo com narinas pequenas e olhos ferozes.
    h.box(0, 1.28, -0.62, 0.5, 0.44, 0.44, headTan, 'head');
    h.box(0, 1.13, -0.88, 0.44, 0.24, 0.2, muzzleBrown, 'head');
    h.pair(0.12, 1.16, -0.98, 0.06, 0.05, 0.08, nostrilDark, 'head');
    h.pair(0.18, 1.32, -0.83, 0.1, 0.08, 0.08, eyeDark, 'head');

    // Chifres em crescente de 3 degraus diagonais e afunilados: sobem ~40° na base,
    // ~50° no meio e ~65° na ponta até x=±0.675 e y=1.71 (escala width×height exata).
    h.pair(0.29, 1.28, -0.6, 0.24, 0.24, 0.2, hornBase, 'head');
    h.pair(0.48, 1.44, -0.62, 0.24, 0.26, 0.16, hornBase, 'head');
    h.pair(0.6, 1.61, -0.62, 0.15, 0.2, 0.14, hornLight, 'head');
    h.box(0, 1.50, -0.80, 0.34, 0.22, 0.16, creamTuft, 'head');
  },
};

// #138 Omanyte — lote 24. Molusco fóssil de concha espiral azul-clara arredondada
// com faixas azuis mais escuras envolvendo o corpo da concha, espiral em redemoinho
// nas laterais, dois grandes olhos pretos arredondados e tentáculos curtos azuis
// abertos (dois curvando para cima emoldurando o rosto). SEM chifre (≠ Omastar).
const OMANYTE: SpeciesArt = {
  build(h) {
    const shellBlue = '#dfd3b4';
    const shellLight = '#ece2c8';
    const shellBright = '#f5eed8';
    const stripeBlue = '#a89472';
    const tentBlue = '#4e8ad8';
    const tentDark = '#3f76c4';
    const eyeWhite = '#eef6ff';
    const eyeBlack = '#141821';

    // Concha caracol em cúpula arredondada de 5 degraus (topo y=1.30 exato).
    h.box(0, 0.54, 0.08, 0.64, 0.24, 0.60, shellBlue, 'body');
    h.box(0, 0.72, 0.08, 0.76, 0.26, 0.72, shellLight, 'body');
    h.box(0, 0.93, 0.10, 0.70, 0.28, 0.68, shellBlue, 'body');
    h.box(0, 1.12, 0.12, 0.50, 0.22, 0.54, shellLight, 'body');
    h.box(0, 1.24, 0.12, 0.30, 0.12, 0.36, shellBright, 'body');

    // Faixas azuis médias envolvendo a concha (listras de crescimento/radiais) e topo.
    h.box(0, 0.80, 0.08, 0.78, 0.07, 0.74, stripeBlue, 'body');
    h.box(0, 1.04, 0.10, 0.72, 0.06, 0.70, stripeBlue, 'body');
    h.box(0, 1.27, 0.12, 0.08, 0.06, 0.40, stripeBlue, 'body');

    // Redemoinho/espiral nas laterais da concha (disco claro em cruz + miolo azul).
    h.pair(0.35, 0.92, 0.10, 0.12, 0.36, 0.22, shellBright, 'body');
    h.pair(0.35, 0.92, 0.10, 0.12, 0.22, 0.36, shellBright, 'body');
    h.pair(0.39, 0.95, 0.07, 0.06, 0.14, 0.14, stripeBlue, 'body'); // maxX = ±0.42 exato

    // Listras radiais verticais descendo pela frente da concha (cruzam as faixas).
    h.pair(0.19, 0.88, -0.25, 0.10, 0.36, 0.14, stripeBlue, 'body');

    // Corpo azul e tentáculos curtos em 'body': saia azul, 2 braços laterais curvando
    // para cima e 4 tentáculos dianteiros curtos até o chão (y=0 exato).
    h.box(0, 0.32, -0.20, 0.58, 0.32, 0.36, tentBlue, 'body');
    h.pair(0.32, 0.38, -0.24, 0.16, 0.36, 0.22, tentBlue, 'body');
    h.pair(0.35, 0.60, -0.24, 0.11, 0.20, 0.16, tentBlue, 'body');
    h.pair(0.24, 0.14, -0.32, 0.15, 0.28, 0.16, tentDark, 'body');
    h.pair(0.10, 0.15, -0.36, 0.13, 0.30, 0.16, tentBlue, 'body');

    // Cabecinha frontal azul-royal com dois grandes olhos pretos arredondados de contorno claro.
    h.box(0, 0.44, -0.34, 0.50, 0.24, 0.20, tentDark, 'head');
    h.pair(0.14, 0.45, -0.43, 0.19, 0.20, 0.10, eyeWhite, 'head');
    h.pair(0.14, 0.45, -0.46, 0.14, 0.15, 0.08, eyeBlack, 'head');
  },
};

// #139 Omastar — lote 24. Capacete azul-marinho escuro com longo chifre pontiagudo
// projetado para frente e espinhos/crista, olhos amarelos brilhantes sob a testa
// escura, boca escura aberta com bico claro e cortina longa de tentáculos azuis
// abertos (externos curvando para cima). Contraste imediato com Omanyte.
const OMASTAR: SpeciesArt = {
  build(h) {
    const shell = '#e6decb';
    const shellLuz = '#f4eedf';
    const shellStripe = '#b0a48a';
    const tent = '#62bce0';
    const tentDark = '#44a0cc';
    const helmet = '#2c3a52';
    const helmetLuz = '#3e506e';
    const eyeYel = '#f5d452';
    const pupil = '#181420';
    const lip = '#f0e8d4';
    const boca = '#2e1528';

    // Tentáculos azuis curvos (base com minY = 0 nos centrais; externos ±0,535):
    h.box(0, 0.20, -0.14, 0.40, 0.40, 0.32, tent, 'body');         // minY = 0
    h.box(0, 0.52, -0.06, 0.58, 0.28, 0.42, tent, 'body');         // manto azul ligando base à cabeça
    h.pair(0.30, 0.24, -0.10, 0.14, 0.44, 0.18, tentDark, 'body'); // tentáculos médios
    h.pair(0.46, 0.42, -0.08, 0.14, 0.40, 0.14, tentDark, 'body'); // tentáculos laterais
    h.pair(0.48, 0.66, -0.08, 0.10, 0.14, 0.12, tent, 'body');     // pontas curvadas p/ cima
    h.pair(0.475, 0.22, -0.12, 0.12, 0.22, 0.16, tent, 'body');    // externos exatos ±0,535

    // Cabeça azul com olhos amarelos MENORES e separados (não faixa amarela contínua
    // de Omanyte!) sob CAPACETE ESCURO de Omastar, e BOCA GRANDE com bico creme:
    h.box(0, 0.92, -0.14, 0.68, 0.36, 0.44, tent, 'head');
    // Olhos amarelos redondos separados por ponte azul de 0,14:
    h.pair(0.16, 0.94, -0.37, 0.18, 0.19, 0.10, eyeYel, 'head');
    h.pair(0.16, 0.94, -0.43, 0.06, 0.13, 0.05, pupil, 'head');
    // BOCA GRANDE escura com bico/crista creme em cruz (marca nº1 do Omastar!):
    h.box(0, 0.70, -0.35, 0.36, 0.26, 0.12, boca, 'head');
    h.box(0, 0.70, -0.41, 0.05, 0.26, 0.05, lip, 'head');          // barra vertical do bico
    h.box(0, 0.70, -0.41, 0.36, 0.05, 0.05, lip, 'head');          // barra horizontal do bico

    // CAPACETE ESCURO azul-marinho no topo da cabeça (não concha creme direto no rosto!):
    h.box(0, 1.20, -0.10, 0.78, 0.20, 0.50, helmet, 'body');       // capacete (frente -0,35)
    h.box(0, 1.34, -0.06, 0.60, 0.12, 0.44, helmetLuz, 'body');    // coroa do capacete
    // Pequeno chifre do capacete avançando para frente em -Z (baixo, não alto):
    h.box(0, 1.26, -0.38, 0.16, 0.12, 0.16, helmetLuz, 'body');

    // CONCHA CREAM GRANDE COM TRÊS ESPINHOS PONTIAGUDOS GRANDES atrás/acima do capacete:
    h.box(0, 1.44, 0.16, 0.84, 0.32, 0.64, shell, 'body');
    h.box(0, 1.66, 0.20, 0.58, 0.14, 0.50, shellLuz, 'body');      // topo da concha até 1,73 EXATO!
    h.box(0, 1.44, -0.15, 0.66, 0.05, 0.06, shellStripe, 'body');
    // TRÊS ESPINHOS CREAM GRANDES subindo da concha (até y = 1,73 na coroa — bem
    // nítidos na silhueta de frente para diferenciar do caracol liso do Omanyte!):
    h.box(0, 1.60, -0.06, 0.16, 0.26, 0.16, shellLuz, 'body');     // espinho central alto ligado à concha
    h.pair(0.28, 1.64, 0.02, 0.14, 0.18, 0.14, shellLuz, 'body');  // dois espinhos laterais na concha
  },
};

// #140 Kabuto — lote 24. Caranguejo-ferradura com cúpula hemisférica marrom baixa
// e arredondada cobrindo o corpo como escudo, dois sulcos escuros no dorso e brilho
// lateral, dois olhos negros minúsculos escondidos sob a aba frontal, perninhas
// finas marrons e pequeno abdômen pontiagudo atrás. Sem braços-faca.
const KABUTO: SpeciesArt = {
  build(h) {
    const shell = '#b98d58';
    const shellLuz = '#d4b07e';
    const shellDark = '#9a7142';
    const preto = '#1b131b';
    const olho = '#f26a8d';
    const palpo = '#f0cf74';

    // Bloco preto baixo e largo da face (minY = 0 EXATO):
    h.box(0, 0.15, -0.06, 0.64, 0.30, 0.52, preto, 'body');         // x ±0,32, y 0..0,30, frente -0,32

    // CASCO marrom arredondado baixo em cúpula suave (sem pilar):
    h.box(0, 0.40, 0.02, 0.72, 0.16, 0.74, shellDark, 'body');
    h.box(0, 0.56, 0.02, 0.62, 0.20, 0.64, shell, 'body');
    h.box(0, 0.76, 0.02, 0.50, 0.24, 0.52, shell, 'body');
    h.box(0, 0.96, 0.02, 0.32, 0.18, 0.36, shellLuz, 'body');      // cúpula arredondada suave até 1,05 EXATO
    h.box(-0.08, 0.62, -0.28, 0.18, 0.09, 0.08, shellLuz, 'body'); // brilho claro

    // DOIS OLHOS ROSA GRANDES OVAIS PERFEITOS (cruz de 2 caixas por olho) LIMPOS
    // na faixa preta — NADA de palpo nem outra caixa tocando na frente deles!
    h.pair(0.13, 0.18, -0.35, 0.20, 0.14, 0.08, olho, 'head');      // largura 0,20
    h.pair(0.13, 0.18, -0.36, 0.15, 0.20, 0.08, olho, 'head');      // altura 0,20 → oval rosa perfeito (topo 0,28)
    h.pair(0.13, 0.18, -0.41, 0.09, 0.11, 0.04, '#ff9cb4', 'head'); // centro rosa-claro vivo

    // PALPOS AMARELOS GRANDES CURVADOS EM GANCHO LÁ FORA (x a partir de 0,22,
    // AFASTADOS do olho que vai até x = 0,205 → vão livre de preto entre olho e palpo!):
    h.pair(0.27, 0.16, -0.34, 0.10, 0.22, 0.12, palpo, 'body');     // coluna do palpo x 0,22..0,32 (olho acaba em 0,205!)
    h.pair(0.23, 0.06, -0.37, 0.12, 0.12, 0.14, palpo, 'body');     // curva inferior voltando só até x = 0,17 embaixo dos olhos
    // Palpos com extremo externo em ±0,36 (toca casco): faixa casco em 0,72 tem w=0,72 → ±0,36; os palpos x .22...32 tocam o preto (até 0,32) e o casco!
  },
};

// #141 Kabutops — predador marrom de viseira em V e foices brancas curvas.
const KABUTOPS: SpeciesArt = {
  build(h) {
    const marrom = '#9a6e3c';
    const marromEsc = '#704b27';
    const marromClaro = '#b48652';
    const peito = '#d6cfc0';
    const lamina = '#f7f4ec';
    const ombroCinza = '#c2b9aa';

    // Pernas articuladas magras (2 clusters D, minY = 0 nos pés).
    h.pair(0.16, 0.44, 0.0, 0.16, 0.38, 0.20, marrom, 'limb');
    h.pair(0.18, 0.20, 0.04, 0.12, 0.28, 0.16, marromEsc, 'limb');
    h.pair(0.18, 0.06, -0.06, 0.18, 0.12, 0.26, marromClaro, 'limb');

    h.box(0, 0.78, 0.0, 0.32, 0.34, 0.26, marromEsc, 'body');
    h.box(0, 1.10, -0.02, 0.42, 0.36, 0.30, marrom, 'body');
    h.box(0, 1.00, -0.18, 0.22, 0.28, 0.08, peito, 'body');

    // FOICES EM ARCO CURVO DE FOICE (lâminas triangulares que abrem para FORA e
    // caem em diagonal até ponta fina — separadas do corpo por vão de ar e com
    // cabo marrom fino ligando à ponta superior, nunca parecendo mangas!):
    // Foices CURVAS em lâmina inclinada (4 degraus curtos diagonais sem trecho
    // vertical longo — curvam para fora no topo e voltam em diagonal para
    // baixo-dentro-frente, formato de foice e não de pa/baqueta):
    h.pair(0.28, 1.24, -0.08, 0.22, 0.08, 0.08, marromEsc, 'body');  // cabo marrom do ombro (x .17...39)
    // D1 (topo curvo saindo para fora e para cima):
    h.pair(0.38, 1.32, -0.12, 0.13, 0.14, 0.09, lamina, 'body');     // x .315...445, y 1,25..1,39 (toca cabo!)
    // D2 (lado externo mais aberto, inclinado para fora):
    h.pair(0.465, 1.20, -0.16, 0.12, 0.18, 0.09, lamina, 'body');    // x .405...525 EXATO (0,465+0,06 = 0,525!), y 1,11..1,29 (sobrepõe D1)
    // D3 (lâmina descendo na diagonal para DENTRO, não vertical):
    h.pair(0.41, 1.04, -0.22, 0.11, 0.16, 0.09, lamina, 'body');     // x .355...465, y .96..1,12 (sobrepõe D2 em X .405...465 e Y .96...1,12!)
    // D4 (ponta fina de foice apontando para dentro e para frente):
    h.pair(0.34, 0.90, -0.28, 0.11, 0.14, 0.09, lamina, 'body');     // x .285...395, y .83...97 (sobrepõe D3 em X .355...395 e Y .83...96!)
    // Cabeça triangular marrom lisa (sem aba nem pinos!):
    h.box(0, 1.50, -0.02, 0.62, 0.18, 0.32, marrom, 'head');        // base triangular y 1,41..1,59, frente -0,18
    h.box(0, 1.67, 0.0, 0.40, 0.16, 0.28, marromClaro, 'head');     // coroa triangular até y = 1,75 EXATO
    // Olhos CLAROS NÍTIDOS na face frontal ACIMA do bico (na placa em z=-0,18, olhos projetados até -0,25!):
    h.pair(0.12, 1.50, -0.20, 0.11, 0.07, 0.06, '#fff4dc', 'head'); // esclera creme nítida (frente -0,23)
    h.pair(0.12, 1.50, -0.23, 0.045, 0.05, 0.03, '#23180e', 'head');// pupila escura bem visível!
    // Ponta do bico BAIXA (y 1,30..1,38 — abaixo dos olhos que estão em 1,465..1,535!):
    h.box(0, 1.38, -0.18, 0.28, 0.10, 0.16, marromEsc, 'head');     // ponta do cone
    h.box(0, 1.31, -0.26, 0.14, 0.08, 0.12, marromEsc, 'head');     // bico projetado abaixo dos olhos
  },
};

// #142 Aerodactyl — lote 24. Pterodátilo cinza-lavanda com juba/colar roxo-violeta
// escuro espetada no pescoço, focinho longo afunilando de w=0.30 a 0.12 com linha de
// boca escura e dentes brancos, olhos amarelos ferazes e crista grande para trás,
// asas membranosas largas roxo-pardas com borda/braço mais claro subindo em V alto,
// patas garrudas e cauda fina longa com ponta.
const AERODACTYL: SpeciesArt = {
  build(h) {
    const cinza = '#b6a8c6';
    const cinzaLuz = '#d4cade';
    const cinzaEsc = '#9686a8';
    const membrane = '#c0a6e2';
    const membraneEsc = '#a588cc';
    const boca = '#381c2c';
    const olho = '#4fd2ec';
    const dente = '#faf8ff';

    h.pair(0.18, 0.26, 0.04, 0.14, 0.34, 0.18, cinza, 'limb');
    h.pair(0.18, 0.07, -0.06, 0.18, 0.14, 0.28, cinzaEsc, 'limb'); // minY = 0 EXATO
    h.box(0, 0.44, 0.42, 0.10, 0.10, 0.46, cinza, 'tail');
    h.box(0, 0.44, 0.68, 0.16, 0.12, 0.18, cinzaEsc, 'tail');

    h.box(0, 0.68, 0.04, 0.34, 0.44, 0.44, cinza, 'body');
    h.box(0, 1.00, -0.08, 0.16, 0.26, 0.20, cinzaLuz, 'body');     // pescoço fino

    // CABEÇA + FOCINHO COMPRIDO na FRENTE (z de -0,28 até -0,76), com boca
    // ESCANCARADA e fileira de dentes brancos visível na frente:
    h.box(0, 1.32, -0.14, 0.28, 0.22, 0.28, cinza, 'head');
    h.box(0, 1.40, -0.42, 0.22, 0.12, 0.32, cinza, 'head');        // mandíbula superior larga e longa
    h.box(0, 1.40, -0.64, 0.14, 0.09, 0.14, cinzaLuz, 'head');     // ponta do focinho até z = -0,71
    // Boca escura escancarada LOGO ABAIXO da mandíbula superior (y 1,16..1,33):
    h.box(0, 1.24, -0.40, 0.20, 0.18, 0.34, boca, 'head');         // boca aberta escura grande
    h.box(0, 1.12, -0.40, 0.18, 0.07, 0.34, cinzaEsc, 'head');     // mandíbula inferior longa embaixo
    // Fileira de dentes brancos pontiagudos saindo da boca na frente (visível de frente!):
    h.box(0, 1.31, -0.52, 0.16, 0.06, 0.12, dente, 'head');        // tira de dentes superiores
    h.box(0, 1.17, -0.52, 0.15, 0.05, 0.12, dente, 'head');        // tira de dentes inferiores
    h.pair(0.11, 1.37, -0.31, 0.07, 0.08, 0.08, olho, 'head');     // olhos azuis grandes no crânio (não perdidos na boca!)

    // Crista ÓSSEA LONGA E BAIXA PARA TRÁS (y não sobe acima do focinho):
    // maxY = 1,79 vem da ponta traseira da crista longe do rosto (em z = +0,52, atrás da cabeça).
    h.box(0, 1.40, 0.12, 0.10, 0.16, 0.30, cinzaEsc, 'head');      // base baixa da crista (y 1,27..1,37, abaixo do focinho 1,46!)
    h.box(0, 1.50, 0.34, 0.08, 0.14, 0.26, cinzaEsc, 'head');     // sobe só atrás
    h.box(0, 1.65, 0.48, 0.07, 0.28, 0.22, cinzaEsc, 'head');      // ponta traseira maxY = 1,79 EXATO

    // ASAS MEMBRANOSAS NASCENDO NOS OMBROS (não no topo da cabeça!) e abrindo
    // em V largo para os lados — raiz em y = 0,80 (altura dos ombros), subindo
    // para fora até ±0,76 EXATO: como elas começam no ombro e o rosto está
    // avançado em -Z com focinho longo, não leem como "orelhas"!
    h.pair(0.24, 0.94, 0.12, 0.28, 0.44, 0.16, membrane, 'wing');   // raiz na altura do ombro: x .10...38, y .72..1,16
    h.pair(0.44, 1.10, 0.12, 0.24, 0.54, 0.16, membrane, 'wing');   // meio subindo: x .32...56, y .83..1,37
    h.pair(0.62, 1.28, 0.12, 0.20, 0.52, 0.14, membraneEsc, 'wing');// ponta: x .52...72, y 1,02..1,54
    h.pair(0.74, 1.40, 0.12, 0.04, 0.30, 0.12, cinzaEsc, 'wing');   // borda externa exata ±0,76
  },
};

// #125 Electabuzz — lote 25. Bípede elétrico amarelo-vivo com listras pretas grossas
// (cinto torácico, faixas nas coxas, anel nos braços e máscara facial preta),
// duas antenas em V amarelas com pontas pretas, boca vinho aberta com presas brancas,
// punhos de garras brancas e cauda curta amarela de ponta preta.
const ELECTABUZZ: SpeciesArt = {
  build(h) {
    const yellow = '#f2d442';
    const yellowDeep = '#e5c532';
    const black = '#1e1c22';
    const mouthWine = '#6e2c38';
    const white = '#f5f2e8';
    const eyeCream = '#fff4c8';

    // Tronco amarelo cortado por um largo cinto preto contínuo que se projeta
    // à frente das placas amarelas de cima e de baixo.
    h.box(0, 0.50, 0.02, 0.48, 0.30, 0.40, yellow, 'body');
    h.box(0, 0.69, 0.0, 0.56, 0.14, 0.46, black, 'body');
    h.box(0, 0.90, 0.01, 0.60, 0.32, 0.42, yellow, 'body');

    // Braços fortes abertos em 'body' (não balançam como pernas), faixa preta grossa
    // no braço superior e punhos de garras brancas avançando em -Z. x máx = ±0,675.
    h.pair(0.38, 0.90, -0.01, 0.26, 0.30, 0.28, yellow, 'body');
    h.pair(0.41, 0.86, -0.02, 0.28, 0.12, 0.30, black, 'body');
    h.pair(0.55, 0.80, -0.06, 0.25, 0.26, 0.26, yellowDeep, 'body');
    h.pair(0.58, 0.64, -0.14, 0.18, 0.16, 0.18, white, 'body');

    // Pernas em 2 clusters D (todos os centros y < 0,65): faixa preta larga na coxa
    // entre pelve e canela amarela, pés com minY = 0 e garras brancas à frente.
    h.pair(0.23, 0.46, -0.03, 0.26, 0.34, 0.34, black, 'limb');
    h.pair(0.23, 0.17, -0.04, 0.22, 0.34, 0.34, yellow, 'limb');
    h.pair(0.23, 0.05, -0.22, 0.20, 0.10, 0.12, white, 'limb');

    // Cabeça arredondada amarela com máscara preta larga envolvendo os olhos
    // claros, boca vinho aberta projetada à frente e faixa de dentes/presas.
    h.box(0, 1.23, -0.03, 0.56, 0.36, 0.44, yellow, 'head');
    h.box(0, 1.28, -0.03, 0.58, 0.11, 0.46, black, 'head');
    h.pair(0.13, 1.28, -0.25, 0.11, 0.07, 0.10, eyeCream, 'head');
    h.box(0, 1.11, -0.26, 0.38, 0.16, 0.14, mouthWine, 'head');
    h.box(0, 1.15, -0.32, 0.28, 0.08, 0.10, white, 'head');

    // Duas antenas em V: haste amarela e ponta preta afunilada (teto y = 1,71 exato).
    h.pair(0.22, 1.44, -0.02, 0.16, 0.24, 0.14, yellow, 'head');
    h.pair(0.29, 1.59, -0.02, 0.12, 0.24, 0.14, black, 'head');

    // Cauda curta erguendo-se atrás (+Z) com ponta preta em ângulo.
    h.box(0, 0.68, 0.32, 0.12, 0.14, 0.36, yellowDeep, 'tail');
    h.box(0, 0.82, 0.50, 0.10, 0.24, 0.14, black, 'tail');
  },
};

// #126 Magmar — lote 25. Lagarto/ave de fogo vermelho-fogo vivo com faixas de
// chama amarela/dourada no peito e na barriga, gola preta curta, bico de ave de
// rapina bege pontiagudo, olhos dourados bravos, duas chamas pontudas na cabeça
// (base laranja, ponta amarela), garras de 3 dedos brancos e cauda de chama amarela.
const MAGMAR: SpeciesArt = {
  build(h) {
    const redFire = '#e84838';
    const redDeep = '#d93828';
    const flameYellow = '#f8cc34';
    const flameGold = '#f5b824';
    const flameOrange = '#f58828';
    const beakLight = '#d6c2a0';
    const beakDark = '#ab9270';
    const eyeWhite = '#fbf7ea';
    const pupilDark = '#1c1820';
    const clawWhite = '#f6f4ee';

    // Corpo vermelho-fogo com duas largas listras de chama amarela na frente.
    h.box(0, 0.54, 0.03, 0.54, 0.38, 0.44, redFire, 'body');
    h.box(0, 0.87, 0.0, 0.66, 0.38, 0.48, redFire, 'body');
    h.box(0, 0.52, -0.18, 0.46, 0.12, 0.12, flameYellow, 'body');
    h.box(0, 0.80, -0.22, 0.50, 0.12, 0.10, flameGold, 'body');

    // Antebraços vermelhos fortes em 'body' com 3 dedos de garra branca separados
    // por vãos de ar e projetados para frente; extremo x = ±0,685 exato.
    h.pair(0.46, 0.84, -0.10, 0.45, 0.28, 0.38, redFire, 'body');
    h.pair(0.47, 0.77, -0.32, 0.06, 0.12, 0.20, clawWhite, 'body');
    h.pair(0.56, 0.77, -0.32, 0.06, 0.12, 0.20, clawWhite, 'body');
    h.pair(0.65, 0.77, -0.32, 0.06, 0.12, 0.20, clawWhite, 'body');

    // Pernas vermelhas grossas em 2 clusters D (centros y < 0,657), minY = 0
    // nos pés e garras brancas frontais.
    h.pair(0.22, 0.26, -0.01, 0.26, 0.52, 0.34, redFire, 'limb');
    h.pair(0.22, 0.05, -0.19, 0.24, 0.10, 0.16, clawWhite, 'limb');

    // Cauda grossa de fogo subindo atrás com grande chama amarela na ponta.
    h.box(0, 0.56, 0.36, 0.22, 0.24, 0.44, redFire, 'tail');
    h.box(0, 0.80, 0.60, 0.24, 0.42, 0.26, flameYellow, 'tail');

    // Cabeça vermelha com focinho de ave pontiagudo em duas peças até z = -0,53,
    // olhos brancos com pupila escura acima do bico e chamas na coroa (maxY = 1,73).
    h.box(0, 1.23, -0.02, 0.52, 0.36, 0.46, redFire, 'head');
    h.box(0, 1.20, -0.28, 0.32, 0.14, 0.26, beakLight, 'head');
    h.box(0, 1.15, -0.43, 0.20, 0.12, 0.20, beakDark, 'head');
    h.pair(0.15, 1.33, -0.23, 0.14, 0.10, 0.10, eyeWhite, 'head');
    h.pair(0.15, 1.33, -0.26, 0.06, 0.06, 0.08, pupilDark, 'head');
    h.pair(0.19, 1.47, 0.0, 0.20, 0.24, 0.20, flameOrange, 'head');
    h.pair(0.24, 1.63, 0.0, 0.16, 0.20, 0.16, flameYellow, 'head');
  },
};

// #127 Pinsir — lote 25. Besouro marrom-castanho escuro com caparço fechado,
// tórax mais claro e abdômen segmentado, coroado por DUAS grandes pinças curvas
// creme-bege muito mais claras que o corpo (até y = 1,74 e x = ±0,685 exatos)
// com dois dentes internos em cada arco; boca escura rugindo com duas presas
// brancas, olhos claros sob a base das pinças e braços laterais com ganchos.
const PINSIR: SpeciesArt = {
  build(h) {
    const bodyBrown = '#8c5d34';
    const shellLight = '#a87745';
    const bodyDark = '#754a28';
    const grooveDark = '#5c371d';
    const hornMain = '#d8c29e';
    const hornRoot = '#c4a878';
    const white = '#f6f2e8';
    const eyeWhite = '#f4f0e4';
    const mouthDark = '#632834';

    // Três segmentos principais por pinça em arco C largo: ponte na lateral da
    // cabeça, parede externa subindo até x = ±0,685 e gancho superior curvando
    // para dentro até y = 1,74. Sobreposições >= 0,05 em X, Y e Z em cada emenda.
    h.pair(0.35, 1.00, -0.03, 0.32, 0.32, 0.20, hornRoot, 'head');
    h.pair(0.56, 1.35, -0.03, 0.25, 0.48, 0.18, hornMain, 'head');
    h.pair(0.33, 1.63, -0.03, 0.36, 0.22, 0.18, hornMain, 'head');
    // Dois espinhos/dentes internos por pinça salientes para dentro do vão.
    h.pair(0.37, 1.31, -0.03, 0.24, 0.08, 0.14, hornRoot, 'head');
    h.pair(0.39, 1.46, -0.03, 0.20, 0.08, 0.14, hornRoot, 'head');

    // Caparço dorsal fechado marrom-escuro, placa de tórax marrom-clara e sulcos
    // escuros segmentando o abdômen frontal.
    h.box(0, 0.58, 0.08, 0.78, 0.50, 0.64, bodyBrown, 'body');
    h.box(0, 0.86, -0.08, 0.68, 0.34, 0.46, shellLight, 'body');
    h.box(0, 0.48, -0.22, 0.62, 0.06, 0.08, grooveDark, 'body');
    h.box(0, 0.60, -0.22, 0.66, 0.06, 0.08, grooveDark, 'body');

    // Braços laterais erguidos em 'body' com ganchos curvos claros, posicionados
    // abaixo das pinças para nunca tampar as hastes claras de frente.
    h.pair(0.45, 0.75, -0.02, 0.24, 0.28, 0.26, bodyDark, 'body');
    h.pair(0.56, 0.92, -0.04, 0.20, 0.26, 0.22, bodyBrown, 'body');
    h.pair(0.58, 1.03, -0.06, 0.18, 0.12, 0.20, hornMain, 'body');

    // Pernas curtas grossas em 2 clusters D (centros y < 0,66), minY = 0 nos
    // pés e garras frontais claras.
    h.pair(0.25, 0.22, 0.0, 0.24, 0.44, 0.30, bodyDark, 'limb');
    h.pair(0.25, 0.05, -0.17, 0.22, 0.10, 0.14, hornRoot, 'limb');

    // Cabeça marrom escura entre as bases das pinças: olhos claros bem sob os
    // chifres, boca escancarada marrom-vinho à frente de tudo e duas grandes
    // presas brancas pontudas subindo dos cantos da boca.
    h.box(0, 1.02, -0.12, 0.56, 0.36, 0.44, bodyBrown, 'head');
    h.box(0, 0.89, -0.34, 0.42, 0.20, 0.12, mouthDark, 'head');
    h.pair(0.16, 0.90, -0.39, 0.09, 0.22, 0.10, white, 'head');
    h.pair(0.17, 1.12, -0.33, 0.11, 0.08, 0.10, eyeWhite, 'head');
  },
};

export const ART_B05: Readonly<Record<number, SpeciesArt>> = {
  122: MR_MIME,
  123: SCYTHER,
  124: JYNX,
  128: TAUROS,
  129: MAGIKARP,
  130: GYARADOS,
  131: LAPRAS,
  132: DITTO,
  133: EEVEE,
  134: VAPOREON,
  135: JOLTEON,
  136: FLAREON,
  137: PORYGON,
  138: OMANYTE,
  139: OMASTAR,
  140: KABUTO,
  141: KABUTOPS,
  142: AERODACTYL,
  143: SNORLAX,
  144: ARTICUNO,
  145: ZAPDOS,
  146: MOLTRES,
  147: DRATINI,
  148: DRAGONAIR,
  149: DRAGONITE,
  150: MEWTWO,
  151: MEW,
  125: ELECTABUZZ,
  126: MAGMAR,
  127: PINSIR,
};
