// Arte voxel autoral do lote B01 (#0001–#0031).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades em
// blocos do porte declarado (a normalização escala o conjunto ao porte, então
// o que importa aqui é a PROPORÇÃO entre as peças). Cores por região vêm da
// ficha, não da paleta de tipo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #12 Butterfree — ficha /tmp/opencode/refs/butterfree.json.
// Silhueta: inseto em voo dominado por 4 asas brancas gigantes de contorno
// preto (~80% da massa visual); corpo roxo mínimo em duas esferas pendurado
// no centro inferior; olhos compostos vermelhos enormes; antenas finas pretas.
// As asas são lajes no plano XY (degraus) com fundo preto ligeiramente maior
// atrás de cada placa branca — o contorno negro da arte — e mancha oval preta
// na asa superior. Extremidades azul-turquesa quase escondidas sob o abdome.
const BUTTERFREE: SpeciesArt = {
  build(h) {
    const asa = '#e8eef8';      // branco azul-pálido das asas
    const preto = '#2a2a35';    // bordas, veias, manchas e antenas
    const roxo = '#5a4a8f';     // corpo (cabeça + abdome)
    const olhoV = '#d84838';    // olhos compostos vermelhos
    const turq = '#58c8d8';     // boca, mãos e pés

    // Corpinho roxo mínimo, pendurado no centro inferior das asas.
    h.box(0, 0.44, -0.06, 0.18, 0.17, 0.15, roxo, 'head', { name: 'cabeca' });
    h.box(0, 0.28, 0.02, 0.14, 0.18, 0.14, roxo, 'body', { name: 'abdome' });

    // Olhos compostos vermelhos ENORMES ocupando quase todo o rosto — na arte
    // são o traço mais marcante do corpinho: decalques frontais grandes.
    h.pair(0.05, 0.48, -0.13, 0.1, 0.15, 0.06, olhoV, 'head', { name: 'olhos' });
    // Boquinha turquesa com presas, na face frontal.
    h.box(0, 0.37, -0.12, 0.07, 0.05, 0.04, turq, 'head', { name: 'boca' });
    // Mãos e pés turquesa minúsculos sob o abdome.
    h.pair(0.07, 0.28, -0.05, 0.035, 0.05, 0.035, turq, 'limb', { name: 'maos' });
    h.pair(0.045, 0.15, 0.02, 0.035, 0.07, 0.035, turq, 'limb', { name: 'pes' });

    // Antenas pretas inclinadas para fora com pontas ARREDONDADAS grossas —
    // traço de inseto que a separa de morcego/ave na leitura cega.
    h.pair(0.045, 0.66, -0.04, 0.04, 0.2, 0.04, preto, 'head', { name: 'antenasBase' });
    h.pair(0.085, 0.8, -0.04, 0.075, 0.11, 0.075, preto, 'head', { name: 'antenasPonta' });

    // Asas superiores: membrana CONTÍNUA em 3 colunas sobrepostas por lado,
    // triângulo de leque — borda inferior alta no centro descendo para fora,
    // topo subindo para a ponta. Contorno preto na capa da ponta e mancha.
    h.pair(0.22, 0.58, 0.02, 0.4, 0.4, 0.03, asa, 'wing', { name: 'asaSup' });
    h.pair(0.5, 0.74, 0.02, 0.32, 0.6, 0.03, asa, 'wing');
    // Capa preta da ponta externa curvada (borda negra característica).
    h.pair(0.68, 0.97, 0.02, 0.14, 0.22, 0.035, preto, 'wing', { name: 'capa' });
    // Fundo preto um pouco maior ATRÁS de cada coluna branca: é o contorno
    // negro que desenha a asa de borboleta na arte oficial — sem ele os
    // painéis brancos leem como papel/morcego na leitura cega. Também dá
    // espessura lateral ao conjunto (a vista de lado era uma linha).
    h.pair(0.22, 0.58, 0.045, 0.44, 0.44, 0.03, preto, 'wing', { name: 'fundoAsa' });
    h.pair(0.5, 0.74, 0.045, 0.36, 0.64, 0.03, preto, 'wing');
    // Mancha oval preta em cada asa superior (decalque na face frontal).
    h.pair(0.42, 0.68, 0, 0.1, 0.13, 0.028, preto, 'wing', { name: 'mancha' });

    // Asas inferiores: menores, em 2 colunas por lado sob o corpinho,
    // com a borda inferior preta (o serrilhado escuro da arte).
    h.pair(0.18, 0.15, 0.02, 0.32, 0.26, 0.03, asa, 'wing', { name: 'asaInf' });
    h.pair(0.2, 0.03, 0.02, 0.36, 0.06, 0.035, preto, 'wing', { name: 'bordaInf' });
  },
};

// #16 Pidgey — ficha /tmp/opencode/refs/pidgey.json.
// Silhueta: passarinho redondo e compacto quase sem pescoço, corpo em ovo
// inclinado para frente; peito creme contrastando com dorso marrom; crista
// de penas espetadas no topo; bico rosado curto; asas dobradas nos flancos;
// cauda curta em leque horizontal; pés rosados de garras claras.
const PIDGEY: SpeciesArt = {
  build(h) {
    const marrom = '#a0683c';   // dorso, cabeça, asas e cauda
    const cristaC = '#8f5a30';  // crista (marrom mais escuro/quente)
    const creme = '#f2ecc2';    // peito, barriga e faixas
    const mascC = '#3a2e22';    // mancha escura em torno do olho
    const rosa = '#c99ab5';     // bico, pernas e pés
    const garra = '#e8e8e8';    // garras claras
    const olhoC = '#1b1a24';

    // Pernas e pés rosados CONSPÍCUOS — na arte o rosa-carne de bico e pés é o
    // que separa o Pidgey de um passarinho marrom qualquer. Pés grandes e chatos.
    h.pair(0.08, 0.1, 0.02, 0.06, 0.2, 0.06, rosa, 'limb', { name: 'pernas' });
    h.pair(0.08, 0.035, -0.05, 0.11, 0.06, 0.2, rosa, 'limb', { name: 'pes' });
    h.pair(0.08, 0.045, -0.15, 0.05, 0.045, 0.05, garra, 'limb', { name: 'garras' });

    // Corpo em ovo INCLINADO para frente: na arte o Pidgey se debruça sobre as
    // pernas, com o peito creme dominando toda a frente. Duas massas em degrau:
    // base mais recuada e peito projetado, e a massa creme ampla cobrindo a
    // frente inteira — sem ela o bicho vira um mamífero genérico de avental.
    h.box(0, 0.36, 0.06, 0.36, 0.4, 0.4, marrom, 'body', { name: 'corpo' });
    h.box(0, 0.42, -0.12, 0.3, 0.3, 0.2, creme, 'body', { name: 'peitoVolume' });
    h.box(0, 0.36, -0.23, 0.28, 0.26, 0.04, creme, 'body', { name: 'peito' });
    h.box(0, 0.55, -0.2, 0.22, 0.1, 0.04, creme, 'body', { name: 'peitoAlto' });

    // Cabeça fundida ao tronco (sem pescoço), marrom, quase esférica, alta.
    h.box(0, 0.71, -0.06, 0.28, 0.26, 0.28, marrom, 'head', { name: 'cabeca' });
    h.box(0, 0.81, -0.02, 0.22, 0.1, 0.22, marrom, 'head', { name: 'coroa' });
    // Máscara escura em torno dos olhos + olho negro + faixa creme sobre o olho.
    h.pair(0.125, 0.73, -0.17, 0.03, 0.08, 0.07, mascC, 'head', { name: 'mascara' });
    h.pair(0.07, 0.73, -0.21, 0.075, 0.09, 0.015, '#f0ead0', 'head', { name: 'olhosBase' });
    h.pair(0.07, 0.73, -0.225, 0.045, 0.06, 0.015, olhoC, 'head', { name: 'olhosFrontais' });

    // Bico rosado curto e grosso, projetado à frente do rosto — bloco único
    // grande o bastante para ler de frente (antes ficava escondido atrás do peito).
    h.box(0, 0.67, -0.29, 0.1, 0.1, 0.16, rosa, 'head', { name: 'bico' });
    h.box(0, 0.61, -0.33, 0.07, 0.05, 0.09, rosa, 'head', { name: 'bicoPonta' });

    // Crista de penas espetadas: 3 espinhos largos sobrepostos recuando para trás.
    h.box(0, 0.9, -0.05, 0.09, 0.17, 0.07, cristaC, 'head', { name: 'crista1' });
    h.box(0, 0.86, 0.04, 0.09, 0.16, 0.07, cristaC, 'head', { name: 'crista2' });
    h.box(0, 0.81, 0.12, 0.08, 0.14, 0.07, cristaC, 'head', { name: 'crista3' });

    // Asas dobradas contra os flancos: painel marrom com borda creme embaixo.
    h.pair(0.21, 0.38, 0.05, 0.04, 0.24, 0.26, marrom, 'wing', { name: 'asas' });
    h.pair(0.21, 0.25, 0.08, 0.04, 0.05, 0.2, creme, 'wing', { name: 'bordaAsa' });

    // Cauda em leque HORIZONTAL projetada para trás — longa o bastante para
    // ler de lado: é o que alonga a silhueta e a tira do formato de "urso".
    h.pair(0.05, 0.4, 0.36, 0.1, 0.05, 0.3, marrom, 'tail', { name: 'cauda' });
    h.box(0, 0.44, 0.3, 0.14, 0.05, 0.18, marrom, 'tail', { name: 'caudaMeio' });
  },
};

// #21 Spearow — ficha /tmp/opencode/refs/spearow.json.
// Silhueta: pássaro ereto e agressivo; cabeça dominada por juba de penas
// espetadas marrom em zig-zag que desce até o peito; asas vermelho-salmão de
// pontas creme parcialmente abertas; bico comprido e bicudo; pernas longas.
const SPEAROW: SpeciesArt = {
  build(h) {
    const marrom = '#8f5a30';   // juba, dorso e cauda
    const creme = '#f0ead0';    // peito e barriga
    const asaV = '#c4536a';     // face superior das asas (vermelho-salmão)
    const pontaC = '#f0dcc8';   // pontas creme das asas
    const rosa = '#e8c8c0';     // bico claro
    const pernaC = '#c99a95';   // pernas e pés
    const garra = '#f0f0f0';
    const olhoC = '#1b1a24';
    const branco = '#f4f4f4';   // branco angular do olhar bravo

    // Pernas compridas e separadas, pés de 3 dedos com garras (bloco único).
    h.pair(0.09, 0.16, -0.02, 0.055, 0.34, 0.055, pernaC, 'limb', { name: 'pernas' });
    h.pair(0.09, 0.03, -0.05, 0.1, 0.05, 0.16, pernaC, 'limb', { name: 'pes' });
    h.pair(0.09, 0.04, -0.14, 0.1, 0.04, 0.04, garra, 'limb', { name: 'garras' });

    // Corpo compacto ereto, marrom, com peito creme na face frontal.
    h.box(0, 0.5, 0.02, 0.34, 0.36, 0.34, marrom, 'body', { name: 'corpo' });
    h.box(0, 0.48, -0.16, 0.26, 0.26, 0.05, creme, 'body', { name: 'peito' });

    // Cabeça grande marrom com olhar angular bravo (branco + pupila escura).
    h.box(0, 0.78, -0.04, 0.26, 0.24, 0.26, marrom, 'head', { name: 'cabeca' });
    h.pair(0.1, 0.85, -0.15, 0.04, 0.06, 0.06, branco, 'head', { name: 'olhoBranco' });
    h.pair(0.105, 0.84, -0.17, 0.025, 0.045, 0.04, olhoC, 'head', { name: 'pupilas' });

    // Bico comprido, fino e bicudo, rosado-claro, projetado à frente — na arte
    // o bico do Spearow é quase do tamanho da cabeça, traço de separação do Pidgey.
    h.box(0, 0.75, -0.3, 0.08, 0.08, 0.24, rosa, 'head', { name: 'bico' });
    h.box(0, 0.72, -0.46, 0.05, 0.05, 0.09, rosa, 'head', { name: 'bicoPonta' });

    // Juba espetada em zig-zag: espinhos grossos sobrepostos cobrindo cabeça
    // e nuca, descendo em leque até o dorso — o traço nº1 da espécie.
    h.box(0, 0.99, 0.0, 0.09, 0.24, 0.1, marrom, 'head', { name: 'juba1' });
    h.box(0, 0.95, 0.11, 0.09, 0.22, 0.1, marrom, 'head', { name: 'juba2' });
    h.box(0, 0.86, 0.2, 0.09, 0.2, 0.1, marrom, 'head', { name: 'juba3' });
    h.box(0, 0.73, 0.27, 0.08, 0.16, 0.09, marrom, 'head', { name: 'juba4' });

    // Asas vermelho-salmão ABERTAS em ângulo com pontas creme: na arte as asas
    // vermelhas dominam a silhueta (é o que o separa de qualquer pardal marrom).
    // Painel alto encostado no corpo + continuação externa + ponta creme.
    h.pair(0.24, 0.72, 0.04, 0.28, 0.36, 0.05, asaV, 'wing', { name: 'asas' });
    h.pair(0.44, 0.66, 0.04, 0.16, 0.26, 0.05, asaV, 'wing');
    h.pair(0.52, 0.55, 0.04, 0.12, 0.16, 0.05, pontaC, 'wing', { name: 'pontasAsa' });

    // Cauda curta marrom de 2 penas na horizontal.
    h.pair(0.05, 0.52, 0.28, 0.08, 0.05, 0.2, marrom, 'tail', { name: 'cauda' });
  },
};

// #23 Ekans — ficha /tmp/opencode/refs/ekans.json.
// Silhueta: serpente roxa enrolada em voltas sobrepostas formando base oval;
// do centro sobe o pescoço ereto com largo colar amarelo sob a cabeça
// triangular-arredondada de boca aberta; a cauda sai por trás das voltas,
// ergue-se curvada e termina em chocalho amarelo de segmentos empilhados.
const EKANS: SpeciesArt = {
  build(h) {
    const roxo = '#9b5fa8';     // corpo e voltas
    const ventre = '#b080b8';   // ventral / sombra das voltas
    const amarelo = '#e8d878';  // colar do pescoço
    const chocalhoC = '#e0d070';// chocalho
    const iris = '#f0e8a0';     // olho amarelo-claro
    const pupila = '#1b1a24';
    const bocaC = '#c05868';    // interior da boca

    // Voltas enroladas: 3 lajes largas e achatadas empilhadas e deslocadas,
    // formando a base ovalada (a mais larga embaixo).
    h.box(0, 0.09, 0.02, 0.66, 0.15, 0.5, roxo, 'body', { name: 'volta1' });
    h.box(-0.03, 0.21, 0.05, 0.56, 0.13, 0.42, roxo, 'body', { name: 'volta2' });
    h.box(0.02, 0.31, 0.03, 0.46, 0.12, 0.36, ventre, 'body', { name: 'volta3' });

    // Pescoço espesso subindo do centro das voltas em curva para frente.
    h.box(0.01, 0.44, 0.0, 0.17, 0.18, 0.16, roxo, 'body', { name: 'pescoco1' });
    h.box(0, 0.57, -0.03, 0.16, 0.16, 0.15, roxo, 'body', { name: 'pescoco2' });

    // Colar amarelo-creme largo circulando o pescoço logo abaixo da cabeça.
    h.box(0, 0.68, -0.04, 0.18, 0.09, 0.18, amarelo, 'body', { name: 'colar' });

    // Cabeça grande triangular-arredondada, com focinho projetado e boca
    // aberta: corte escuro rosado na face frontal sob o focinho.
    h.box(0, 0.8, -0.04, 0.27, 0.17, 0.22, roxo, 'head', { name: 'cabeca' });
    h.box(0, 0.76, -0.17, 0.18, 0.1, 0.06, roxo, 'head', { name: 'focinho' });
    h.box(0, 0.72, -0.155, 0.14, 0.07, 0.04, bocaC, 'head', { name: 'boca' });

    // Olhos grandes amarelo-claros com pupila vertical em fenda (escura).
    h.pair(0.095, 0.85, -0.1, 0.03, 0.09, 0.07, iris, 'head', { name: 'olhos' });
    h.pair(0.1, 0.85, -0.1, 0.015, 0.07, 0.03, pupila, 'head', { name: 'pupilas' });

    // Cauda saindo por trás das voltas, erguendo-se curvada (fina).
    h.box(0.3, 0.13, 0.2, 0.09, 0.09, 0.16, roxo, 'tail', { name: 'cauda1' });
    h.box(0.38, 0.2, 0.24, 0.08, 0.12, 0.1, roxo, 'tail', { name: 'cauda2' });
    h.box(0.42, 0.32, 0.24, 0.07, 0.16, 0.07, roxo, 'tail', { name: 'cauda3' });

    // Chocalho: 4 segmentos amarelos empilhados afinando para cima.
    h.chain(0.42, 0.46, 0.24, 0.005, 0.06, 0, 4, [[0.08, 0.075, 0.08], [0.07, 0.07, 0.07], [0.06, 0.065, 0.06], [0.05, 0.065, 0.05]], chocalhoC, 'tail', { name: 'chocalho' });
  },
};

export const ART_B01: Readonly<Record<number, SpeciesArt>> = {
  12: BUTTERFREE,
  16: PIDGEY,
  21: SPEAROW,
  23: EKANS,
};
