// Arte voxel autoral do lote B16 (#0494–#0525).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades já em
// blocos do porte declarado (a normalização é quase identidade: o que importa
// é a PROPORÇÃO entre as peças). Cores por região vêm da ficha/arte oficial.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #494 Victini — ficha /tmp/opencode/refs/victini.json.
// Silhueta: chibi de cabeça ENORME creme (~metade da altura sem a crista) com
// a grande crista/orelhas em V laranja-avermelhada dominando o topo — as
// lâminas são sanduíches creme(face frontal)/preto(miolo)/laranja(face
// externa), como na arte oficial, subindo e abrindo em V com pontas creme.
// Corpinha creme minúscula, asas-capuz bege nas costas, bracinhos abertos com
// mãos alaranjadas, pezinhos pontudos laranja. Olhos azuis gigantes com
// brilho, boca aberta roxa com dentinhos.
const VICTINI: SpeciesArt = {
  build(h) {
    const creme = '#f2e6bc';      // corpo e cabeça (creme amarelo-pálido)
    const laranja = '#e05528';    // face externa das lâminas do V
    const preto = '#26221e';      // interior das lâminas
    const pontaCreme = '#e8dcb4'; // pontas das lâminas e face interna
    const asaTan = '#cdb98f';     // asinhas-capuz das costas
    const azul = '#1e82d8';       // olhos
    const boca = '#7a3b52';       // boca aberta
    const branco = '#ffffff';

    // Pezinhos pontudos alaranjados, lado a lado (sem pernas: saem do corpo).
    h.pair(0.09, 0.04, -0.03, 0.09, 0.08, 0.13, laranja, 'limb', { name: 'pes' });
    // Corpinha compacta, levemente à frente — minúscula perto da cabeça.
    h.box(0, 0.23, -0.02, 0.32, 0.3, 0.26, creme, 'body', { name: 'corpo' });
    // Asinhas/manto cor creme-queimado nas costas, finas e caídas para baixo.
    h.pair(0.16, 0.3, 0.14, 0.08, 0.26, 0.15, asaTan, 'wing', { name: 'asas' });
    // Bracinhos curtos abertos lateralmente.
    h.pair(0.23, 0.38, -0.02, 0.13, 0.07, 0.08, creme, 'limb', { name: 'bracos' });
    // Mãozinhas de 3 dedos pontiagudos (lidas como um bloco laranja).
    h.pair(0.32, 0.4, -0.02, 0.07, 0.09, 0.09, laranja, 'limb', { name: 'maos' });

    // Cabeça enorme e redonda: metade da altura entre os pés e a base da crista.
    h.box(0, 0.6, 0, 0.42, 0.48, 0.42, creme, 'head', { name: 'cabeca' });
    // Boca grande aberta (roxa) na metade inferior do rosto + um dentinho central.
    h.box(0, 0.47, -0.215, 0.2, 0.09, 0.02, boca, 'head', { name: 'boca' });
    h.box(0, 0.5, -0.215, 0.03, 0.03, 0.015, branco, 'head');
    // Olhos azuis gigantes lado a lado na face frontal.
    h.pair(0.12, 0.71, -0.215, 0.12, 0.19, 0.02, azul, 'head', { name: 'olhos' });

    // Crista/orelhas em V ASSIMÉTRICO, como na arte oficial: a lâmina da
    // esquerda (-X) é curta e sobe quase vertical; a da direita (+X) é LONGA
    // e abre quase horizontal — é o desenho inteiro da cabeça. Cada lâmina
    // é sanduíche laranja(face externa)/preto(miolo interior)/creme(pontas),
    // com as faixas empilhadas em X para o bicolor aparecer de frente.
    // Lâmina curta esquerda: dois degraus grossos subindo e abrindo pouco.
    h.chain(-0.1, 0.85, 0, -0.05, 0.14, 0, 2,
      [[0.16, 0.15, 0.08], [0.13, 0.15, 0.08]], laranja, 'head', { name: 'orelha' });
    // Interior preto da lâmina curta.
    h.chain(-0.05, 0.85, 0, -0.05, 0.14, 0, 2,
      [[0.09, 0.15, 0.085], [0.07, 0.15, 0.085]], preto, 'head');
    // Lâmina longa direita: três degraus grossos abrindo na horizontal.
    h.chain(0.12, 0.9, 0, 0.15, 0.05, 0, 3,
      [[0.17, 0.13, 0.08], [0.16, 0.12, 0.08], [0.14, 0.11, 0.08]], laranja, 'head');
    // Interior preto da lâmina longa, acompanhando o vão.
    h.chain(0.12, 0.84, 0, 0.15, 0.05, 0, 2,
      [[0.12, 0.08, 0.085], [0.1, 0.08, 0.085]], preto, 'head');
    // Pontas creme claro nos terminais das duas lâminas.
    h.box(-0.2, 1.12, 0, 0.1, 0.13, 0.07, pontaCreme, 'head');
    h.box(0.48, 1.0, 0, 0.1, 0.09, 0.07, pontaCreme, 'head');
  },
};

// #503 Samurott — ficha /tmp/opencode/refs/samurott.json.
// Silhueta: quadrúpede massivo e baixo azul-escuro de linha de costas
// horizontal, dominado pelo capacete de carapaça bege com CHIFRE longo frontal
// e espiga atrás, bigodes brancos longos saindo das bochechas, placas de
// carapaça bege nas pernas e a cauda-espada: leque vertical azul com lâmina
// bege central. Cabeça pequena (~1/4 do comprimento) — erro a evitar: cabeção.
const SAMUROTT: SpeciesArt = {
  build(h) {
    const azul = '#3b68a6';       // corpo
    const azulEsc = '#2c4e80';    // sombra/profundidade do azul
    const bege = '#e0d6a4';       // carapaça
    const begeEsc = '#b8ac78';    // sombra da carapaça
    const branco = '#f0f0ec';     // bigodes
    const garra = '#252c40';      // garras quase pretas
    const nariz = '#d05850';      // focinho vermelho-rosado

    // Pernas dianteiras grossas, abertas em pose de investida.
    h.pair(0.31, 0.32, -0.4, 0.24, 0.64, 0.28, azul, 'limb', { name: 'pernasDiant' });
    // Pernas traseiras junto às ancas.
    h.pair(0.3, 0.28, 0.52, 0.24, 0.56, 0.28, azul, 'limb', { name: 'pernasTras' });
    // Garras escuras nos pés dianteiros e traseiros.
    h.pair(0.31, 0.06, -0.46, 0.2, 0.12, 0.24, garra, 'limb', { name: 'garrasDiant' });
    h.pair(0.3, 0.06, 0.58, 0.2, 0.12, 0.24, garra, 'limb', { name: 'garrasTras' });

    // Torso longo, massivo e baixo — a linha de costas horizontal do leão-marinho.
    h.box(0, 0.7, 0.05, 0.8, 0.6, 1.35, azul, 'body', { name: 'torso' });
    // Peito e ventre cinza-azulado claro em placa lisa, na frente do torso.
    h.box(0, 0.52, -0.52, 0.44, 0.34, 0.2, '#b4d2d6', 'body', { name: 'peito' });

    // Carapaças bege segmentadas: fileira de 3 placas na face externa de cada
    // perna dianteira, e faixa única mais alta nas traseiras.
    h.chain(0.45, 0.2, -0.4, 0, 0.21, 0, 2,
      [[0.07, 0.17, 0.24]], bege, 'limb', { name: 'placaDiant' });
    h.chain(-0.45, 0.2, -0.4, 0, 0.21, 0, 2,
      [[0.07, 0.17, 0.24]], bege, 'limb');
    h.pair(0.44, 0.28, 0.52, 0.07, 0.18, 0.26, bege, 'limb', { name: 'placaTras' });

    // Cabeça pequena azul com focinho curto, olhos vermelho-acastanhados e
    // nariz vermelho-rosado na ponta.
    h.box(0, 0.92, -0.75, 0.38, 0.34, 0.36, azul, 'head', { name: 'cabeca' });
    h.box(0, 0.82, -1.0, 0.26, 0.2, 0.18, azulEsc, 'head', { name: 'focinho' });
    h.box(0, 0.87, -1.1, 0.13, 0.11, 0.06, nariz, 'head', { name: 'nariz' });
    // Capacete-concha de carapaça bege: placa grande engolindo topo da cabeça
    // e nuca, com DUAS espigas erguidas atrás e um CHIFRE-ESPADA longo e
    // serrilhado projetado para a frente a partir da testa — o conjunto inteiro
    // é o traço dominante da arte oficial.
    h.box(0, 1.08, -0.62, 0.52, 0.22, 0.62, bege, 'head', { name: 'capacete' });
    h.box(0, 1.26, -0.45, 0.26, 0.18, 0.1, bege, 'head', { name: 'espiga' });
    // Chifre-espada: haste longa afunilando em dois segmentos, com os dentes
    // serrilhados da base (a silhueta irregular da arte).
    h.box(0, 1.13, -1.2, 0.1, 0.11, 0.5, bege, 'head', { name: 'chifre' });
    h.box(0, 1.16, -1.56, 0.07, 0.08, 0.3, bege, 'head', { name: 'pontaChifre' });

    // Juba/barbearia branca ENORME: a grande pluma branca que sai das
    // bochechas, cobre o peito e varre para trás e para os lados — na arte
    // é quase tão marcante quanto o capacete. Duas asas largas e planas
    // nascendo na mandíbula e projetando-se sobre os ombros.
    h.pair(0.5, 0.8, -0.55, 0.55, 0.2, 0.3, branco, 'head', { name: 'bigodes' });
    // Cortina central descendo pelo peito.
    h.box(0, 0.62, -0.62, 0.3, 0.34, 0.16, branco, 'head', { name: 'barba' });

    // Cauda-espada: base azul fina subindo atrás da garupa, lâmina central
    // bege no meio do leque e aleta azul alta por cima.
    h.chain(0, 0.95, 0.74, 0, 0.13, 0.05, 2, [[0.26, 0.2, 0.12]], azulEsc, 'tail', { name: 'cauda' });
    h.box(0, 1.16, 0.92, 0.1, 0.5, 0.08, bege, 'tail', { name: 'lamina' });
    h.box(0, 1.34, 0.84, 0.28, 0.28, 0.1, azul, 'tail', { name: 'aleta' });
  },
};

// #524 Roggenrola — ficha /tmp/opencode/refs/roggenrola.json. CORREÇÃO: a rocha
// é ERETA sobre DOIS pezinhos marrons — nunca quadrúpede, sem braços nem boca.
// Silhueta: esfera rochosa facetada azul-escura (o corpo É a cabeça), crista/
// fragmento marrom vertical no topo, e na face frontal o hexágono amarelo de
// abertura com núcleo preto — o único "rosto". Pés: dois blocos marrons minúsculos.
const ROGGENROLA: SpeciesArt = {
  build(h) {
    const rocha = '#3e4e7c';      // corpo rochoso azul-escuro
    const facetaClara = '#5a6c9e';
    const facetaEscura = '#2e3a5e';
    const marrom = '#a9884f';     // fragmento do topo
    const marromClaro = '#c0a068';
    const pe = '#9c7e4c';         // pezinhos
    const amarelo = '#efc340';    // abertura hexagonal
    const laranja = '#d09828';    // sombra da abertura
    const nucleo = '#181820';     // núcleo negro

    // Dois pezinhos de pedra marrom, chatos e afastados — só dois, sempre —
    // meio embutidos na base da rocha: só a sola aparece sob a massa (ereto).
    h.pair(0.15, 0.15, 0.03, 0.14, 0.3, 0.18, pe, 'limb', { name: 'pes' });

    // Massa rochosa principal (corpo-cabeça único) e facetas irregulares.
    h.box(0, 0.53, 0, 0.52, 0.6, 0.5, rocha, 'body', { name: 'rocha' });
    h.pair(0.21, 0.62, 0.03, 0.12, 0.34, 0.36, facetaEscura, 'body', { name: 'laterais' });
    h.box(0.03, 0.8, 0.02, 0.36, 0.14, 0.36, facetaClara, 'body', { name: 'faceTopo' });

    // Fragmento hexagonal marrom vertical no topo, com face facetada clara.
    h.box(-0.02, 0.96, 0.03, 0.16, 0.26, 0.16, marrom, 'head', { name: 'crista' });
    h.box(-0.02, 1.04, -0.03, 0.1, 0.1, 0.14, marromClaro, 'head', { name: 'cristaLuz' });

    // Abertura frontal: hexágono amarelo sugerido por placa central + ombreiras
    // laterais, com sombra alaranjada na base e o núcleo preto ao centro,
    // embutido na placa amarela como decalque (sobreposição parcial, sem
    // exceção flutuante: a peça toca a placa de verdade).
    h.box(0, 0.5, -0.252, 0.24, 0.28, 0.02, amarelo, 'body', { name: 'abertura' });
    h.pair(0.15, 0.5, -0.245, 0.06, 0.18, 0.02, amarelo, 'body', { name: 'ombreiras' });
    h.box(0, 0.355, -0.252, 0.16, 0.05, 0.02, laranja, 'body', { name: 'sombraAbertura' });
    h.box(0, 0.5, -0.24, 0.16, 0.17, 0.03, nucleo, 'body', { name: 'nucleo' });
  },
};

export const ART_B16: Readonly<Record<number, SpeciesArt>> = {
  494: VICTINI,
  503: SAMUROTT,
  524: ROGGENROLA,
};
