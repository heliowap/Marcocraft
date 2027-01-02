// Arte voxel autoral do lote B21 (#0650–#0685).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades já em
// blocos do porte declarado (a normalização é quase identidade: o que importa
// é a PROPORÇÃO entre as peças). Cores por região vêm da ficha/arte oficial.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #659 Bunnelby — ficha /tmp/opencode/refs/bunnelby.json.
// Silhueta: coelho BÍPEDE cinza (nunca quadrúpede) dominado pelas orelhas
// enormes erguidas em V — metade inferior cinza com interior rosa, metade
// superior marrom-escura terminando em ponta lobada (3 lóbulos como dedos/pá
// de escavação). Cabeça grande redonda, incisivo branco único sob o nariz
// rosa, gola marrom irregular no peito, corpinho em pera e pés grandes marrons.
const BUNNELBY: SpeciesArt = {
  build(h) {
    const cinza = '#a8a8a8';       // pelagem principal
    const cinzaClaro = '#c8c8c0';  // rabinho
    const marrom = '#8a6440';      // pontas das orelhas / pés
    const marromEsc = '#6e4e30';   // lóbulos do topo das orelhas
    const rosa = '#e89098';        // nariz
    const rosaOrelha = '#e8a0a8';  // interior das orelhas
    const gola = '#7c5838';        // gola de terra/folhas secas
    const branco = '#f0f0e8';      // olhos e incisivo
    const preto = '#282828';       // pupilas

    // Pés grandes, chatos e marrons — a base de tudo (bípede).
    h.pair(0.11, 0.05, -0.04, 0.14, 0.1, 0.26, marrom, 'limb', { name: 'pes' });
    // Corpinho em pera: coxas largas embaixo, tronco estreito em cima.
    h.box(0, 0.25, 0.02, 0.34, 0.3, 0.3, cinza, 'body', { name: 'corpo' });
    h.box(0, 0.4, -0.01, 0.26, 0.14, 0.2, cinza, 'body', { name: 'peito' });
    // Gola marrom irregular no peito/pescoço, como lascas de terra.
    h.box(0, 0.475, -0.12, 0.26, 0.09, 0.08, gola, 'body', { name: 'gola' });
    // Rabicho pompom cinza-claro atrás.
    h.box(0, 0.22, 0.18, 0.11, 0.11, 0.08, cinzaClaro, 'tail', { name: 'rabo' });

    // Cabeça grande e redonda.
    h.box(0, 0.62, -0.01, 0.36, 0.32, 0.32, cinza, 'head', { name: 'cabeca' });
    // Olhos enormes: ovais brancos com pupilas pretas pequenas.
    h.pair(0.095, 0.69, -0.175, 0.08, 0.13, 0.015, branco, 'head', { name: 'olhos' });
    h.pair(0.095, 0.685, -0.175, 0.03, 0.06, 0.02, preto, 'head');
    // Nariz rosa pequeno e o incisivo branco único e proeminente descendo dele.
    h.box(0, 0.57, -0.178, 0.05, 0.04, 0.02, rosa, 'head', { name: 'nariz' });
    h.box(0, 0.505, -0.175, 0.055, 0.08, 0.02, branco, 'head', { name: 'incisivo' });

    // Orelhas gigantes em V (~40% da altura): dois degraus cinza subindo e
    // abrindo, ponta marrom larga coroada por 3 lóbulos (central mais alto e
    // dois laterais) como dedos de pá de escavação.
    for (const s of [-1, 1] as const) {
      const passo = 0.05 * s;
      // Metade inferior cinza: base estreita + trecho alargando.
      h.chain(0.06 * s, 0.8, 0, passo, 0.1, 0, 3,
        [[0.1, 0.12, 0.08], [0.11, 0.12, 0.08], [0.12, 0.12, 0.08]], cinza, 'head',
        s === 1 ? { name: 'orelha' } : undefined);
      // Metade superior marrom (cobre ~40% da orelha, como na arte): dois
      // degraus largos continuando a subir, embutidos no degrau cinza.
      h.chain(0.28 * s, 1.04, 0, passo, 0.1, 0, 2,
        [[0.18, 0.13, 0.08]], marrom, 'head');
      // Lóbulos da ponta: central mais alto e dois laterais mais baixos,
      // todos embutidos ~0,01 no degrau marrom (a quantização ×100 separa
      // peças apenas encostadas).
      h.box(0.38 * s, 1.3, 0, 0.07, 0.12, 0.08, marromEsc, 'head');
      h.box(0.31 * s, 1.27, 0, 0.07, 0.08, 0.08, marrom, 'head');
      h.box(0.42 * s, 1.265, 0, 0.07, 0.075, 0.08, marrom, 'head');
    }
  },
};


// #674 Pancham — filhote de panda bípede carvão e creme, manchas escuras
// inclinadas de bravo nos olhos, folha verde de bambu na boca, topete e
// bochechas creme e pontas escuras de pelo no peito creme.
const PANCHAM: SpeciesArt = {
  build(h) {
    const carvao = '#505060';
    const carvaoEsc = '#444450';
    const creme = '#f0f0d0';
    const olho = '#22202a';
    const brilho = '#ffffff';
    const folha = '#5ec46c';
    const talo = '#4ca45c';

    // Pernas curtas escuras no chão (2 clusters LDM/RDM, minY = 0).
    h.pair(0.2, 0.16, -0.03, 0.22, 0.32, 0.28, carvao, 'limb', { name: 'pernas' });
    // Tufinho de rabo creme preso ao quadril (penetração 0,06).
    h.box(0, 0.34, 0.22, 0.16, 0.16, 0.16, creme, 'tail', { name: 'rabo' });

    // Tronco carvão, babador creme com 2 pontas escuras de pelo e braços curtos.
    h.box(0, 0.42, 0.02, 0.5, 0.38, 0.36, carvao, 'body', { name: 'torso' });
    h.box(0, 0.45, -0.16, 0.28, 0.24, 0.08, creme, 'body', { name: 'peito' });
    h.pair(0.06, 0.51, -0.19, 0.08, 0.1, 0.08, carvao, 'body', { name: 'zigzague' });
    h.pair(0.27, 0.45, -0.1, 0.16, 0.22, 0.2, carvao, 'body', { name: 'bracos' });
    h.pair(0.27, 0.37, -0.18, 0.14, 0.09, 0.08, creme, 'body', { name: 'patas' });

    // Folhinha verde de bambu pendurada na boca (caule + lâmina verde).
    h.box(-0.12, 0.65, -0.26, 0.16, 0.06, 0.1, talo, 'body', { name: 'talo' });
    h.box(-0.21, 0.63, -0.28, 0.16, 0.16, 0.1, folha, 'body', { name: 'folha' });

    // Cabeçona creme simétrica, topete (maxY = 1,28), orelhas e bochechas (maxX = 0,52).
    h.box(0, 0.83, 0, 0.82, 0.58, 0.56, creme, 'head', { name: 'cabeca' });
    h.box(0, 1.17, 0.01, 0.14, 0.22, 0.2, creme, 'head', { name: 'topete' });
    h.pair(0.36, 1.1, -0.06, 0.24, 0.24, 0.22, carvaoEsc, 'head', { name: 'orelhas' });
    h.pair(0.43, 0.72, -0.04, 0.18, 0.16, 0.24, creme, 'head', { name: 'bochechas' });
    // Manchas escuras em degrau descendo para dentro (\ /) — expressão brava.
    h.pair(0.22, 0.89, -0.26, 0.23, 0.22, 0.1, carvaoEsc, 'head', { name: 'manchasExt' });
    h.pair(0.1, 0.82, -0.26, 0.14, 0.18, 0.1, carvaoEsc, 'head', { name: 'manchasInt' });
    h.pair(0.19, 0.85, -0.285, 0.14, 0.14, 0.07, olho, 'head', { name: 'olhos' });
    h.pair(0.2, 0.88, -0.24, 0.06, 0.06, 0.12, brilho, 'head', { name: 'brilhos' });
    h.box(0, 0.72, -0.26, 0.1, 0.07, 0.1, olho, 'head', { name: 'nariz' });
  },
};

// #675 Pangoro — panda lutador grande: gola de juba creme no pescoço e barriga
// creme separadas por faixa escura, capa escura esfarrapada atrás dos ombros,
// braços compridos escuros com punhos cinzas, máscara escura nos olhos e
// galho de bambu verde com folhas na boca.
const PANGORO: SpeciesArt = {
  build(h) {
    const carvao = '#505060';
    const carvaoEsc = '#404050';
    const creme = '#f0f0e0';
    const punho = '#7c7c8c';
    const olho = '#1c1c26';
    const bambu = '#78b858';
    const folhaA = '#58b848';
    const folhaB = '#489c3c';

    // Pernas robustas no chão (centro y = 0,23 < 0,657; clusters LDM/RDM, minY = 0).
    h.pair(0.34, 0.23, -0.04, 0.28, 0.46, 0.34, carvao, 'limb', { name: 'pernas' });
    // Cauda curta escura (raiz penetra 0,08 no quadril).
    h.box(0, 0.56, 0.3, 0.22, 0.2, 0.22, carvaoEsc, 'tail', { name: 'rabo' });

    // Tronco escuro, barriga creme, gola de juba creme e capa escura nas costas.
    h.box(0, 0.76, 0.02, 0.82, 0.76, 0.5, carvao, 'body', { name: 'torso' });
    h.box(0, 0.72, -0.22, 0.44, 0.32, 0.1, creme, 'body', { name: 'barriga' });
    h.box(0, 1.15, -0.02, 0.92, 0.24, 0.54, creme, 'body', { name: 'gola' });
    h.box(0, 0.88, 0.26, 0.96, 0.56, 0.14, carvaoEsc, 'body', { name: 'capaCostas' });

    // Braços longos pendentes com punhos cinzas (maxX = ±0,685).
    h.pair(0.45, 1.04, -0.02, 0.24, 0.32, 0.3, carvao, 'body', { name: 'bracoSup' });
    h.pair(0.57, 0.8, -0.08, 0.22, 0.34, 0.26, carvao, 'body', { name: 'antebraco' });
    h.pair(0.61, 0.62, -0.13, 0.15, 0.24, 0.26, punho, 'body', { name: 'punhos' });

    // Galho de bambu verde saindo da boca com duas folhas na ponta.
    h.box(-0.26, 1.29, -0.25, 0.62, 0.06, 0.1, bambu, 'body', { name: 'bambu' });
    h.box(-0.56, 1.37, -0.26, 0.12, 0.22, 0.1, folhaA, 'body', { name: 'folhaA' });
    h.box(-0.58, 1.28, -0.25, 0.12, 0.1, 0.1, folhaB, 'body', { name: 'folhaB' });

    // Cabeça simétrica: rosto creme, bochechas em ponta, orelhas escuras (maxY = 1,73).
    h.box(0, 1.42, -0.03, 0.52, 0.42, 0.46, creme, 'head', { name: 'cabeca' });
    h.pair(0.23, 1.64, 0, 0.18, 0.18, 0.18, carvaoEsc, 'head', { name: 'orelhas' });
    h.pair(0.28, 1.34, -0.05, 0.16, 0.16, 0.24, creme, 'head', { name: 'bochechas' });
    // Máscara escura com olhos claros de pupilas escuras, nariz e barbicha.
    h.box(0, 1.43, -0.24, 0.48, 0.16, 0.1, carvaoEsc, 'head', { name: 'mascara' });
    h.pair(0.12, 1.43, -0.27, 0.12, 0.1, 0.08, creme, 'head', { name: 'olhos' });
    h.pair(0.12, 1.43, -0.3, 0.06, 0.08, 0.1, olho, 'head', { name: 'pupilas' });
    h.box(0, 1.34, -0.25, 0.1, 0.06, 0.12, olho, 'head', { name: 'nariz' });
    h.box(0, 1.24, -0.25, 0.14, 0.1, 0.1, carvaoEsc, 'head', { name: 'barbicha' });
  },
};

// #677 Espurr — gatinho psíquico cinza-ardósia claro uniforme, olhões escuros
// vazios com pontinho branco, boca mínima reta, orelhas dobradas como abas
// redondas largas com fios creme e topete enrolado.
const ESPURR: SpeciesArt = {
  build(h) {
    const cinza = '#b0b0c0';
    const cinzaEsc = '#a0a0b2';
    const cinzaClaro = '#bcbcc8';
    const cremePelo = '#e8e4dc';
    const socket = '#3e3648';
    const vazio = '#201c24';
    const brilho = '#f0f0f6';
    const boca = '#3a3440';

    // Patinhas no chão (2 clusters LDM/RDM, minY = 0).
    h.pair(0.11, 0.1, -0.02, 0.13, 0.2, 0.2, cinzaEsc, 'limb', { name: 'pernas' });
    // Rabinho curto preso ao corpo.
    h.box(0, 0.24, 0.16, 0.14, 0.14, 0.18, cinzaEsc, 'tail', { name: 'rabo' });

    // Corpinho compacto cinza uniforme, rufa creme no pescoço e bracinhos.
    h.box(0, 0.32, 0, 0.34, 0.44, 0.26, cinza, 'body', { name: 'corpo' });
    h.box(0, 0.48, -0.15, 0.32, 0.14, 0.18, cremePelo, 'body', { name: 'gola' });
    h.pair(0.17, 0.3, -0.07, 0.12, 0.22, 0.14, cinza, 'body', { name: 'bracos' });
    h.pair(0.17, 0.22, -0.11, 0.1, 0.1, 0.1, cremePelo, 'body', { name: 'maozinhas' });

    // Cabeça grande redonda cinza simétrica.
    h.box(0, 0.78, -0.02, 0.68, 0.64, 0.54, cinza, 'head', { name: 'cabeca' });
    // Topete enrolado no topo (maxY = 1,30).
    h.box(0, 1.1, 0, 0.22, 0.16, 0.22, cinza, 'head', { name: 'tufoBase' });
    h.box(0, 1.21, -0.02, 0.12, 0.18, 0.16, cinzaClaro, 'head', { name: 'tufoPonta' });
    // Grandes abas de orelhas dobradas (maxX = ±0,53) e fios creme por baixo.
    h.pair(0.4, 1.0, -0.02, 0.26, 0.26, 0.34, cinzaClaro, 'head', { name: 'orelhas' });
    h.pair(0.41, 0.88, -0.19, 0.16, 0.12, 0.14, cremePelo, 'head', { name: 'peloOrelha' });
    // Tufos de pelo nas bochechas.
    h.pair(0.34, 0.65, -0.1, 0.14, 0.18, 0.24, cinzaClaro, 'head', { name: 'bochechas' });
    // Olhos GRANDES ESCUROS de olhar vazio com um pequeno ponto branco.
    h.pair(0.15, 0.78, -0.27, 0.2, 0.23, 0.08, socket, 'head', { name: 'orbita' });
    h.pair(0.15, 0.78, -0.29, 0.15, 0.18, 0.08, vazio, 'head', { name: 'olhos' });
    h.pair(0.17, 0.83, -0.31, 0.06, 0.06, 0.1, brilho, 'head', { name: 'brilhos' });
    // Boca minúscula reta fina bem abaixo dos olhos.
    h.box(0, 0.62, -0.28, 0.07, 0.06, 0.1, boca, 'head', { name: 'boca' });
  },
};

// #678 Meowstic — gato adulto esbelto azul-marinho e branco gelo: cabeça clara
// com coroa azul, olhos amarelos brilhantes de pupilas azuis, grandes orelhas
// azuis com faixa branca frontal, plumas brancas laterais varridas, mãos
// brancas, pés azuis e cauda azul curva com ponta branca.
const MEOWSTIC: SpeciesArt = {
  build(h) {
    const azul = '#305090';
    const branco = '#f4f4f4';
    const amarelo = '#f4d83c';
    const pupila = '#1c2c50';

    // Pés azuis no chão (minY = 0) e canelas brancas (clusters LDM/RDM).
    h.pair(0.17, 0.07, -0.04, 0.15, 0.14, 0.24, azul, 'limb', { name: 'pes' });
    h.pair(0.17, 0.22, 0, 0.14, 0.28, 0.2, branco, 'limb', { name: 'pernas' });

    // Cauda azul curva subindo para o lado com ponta branca (raiz na anca, pen. 0,08).
    h.box(0.1, 0.46, 0.2, 0.16, 0.18, 0.22, azul, 'tail', { name: 'caudaBase' });
    h.box(0.2, 0.62, 0.24, 0.16, 0.26, 0.16, azul, 'tail', { name: 'caudaMeio' });
    h.box(0.29, 0.8, 0.24, 0.14, 0.22, 0.14, branco, 'tail', { name: 'caudaPonta' });

    // Tronco azul-marinho esbelto, peito/rufa branca, braços azuis e mãos brancas.
    h.box(0, 0.6, 0.01, 0.36, 0.64, 0.32, azul, 'body', { name: 'torso' });
    h.box(0, 0.86, -0.14, 0.24, 0.14, 0.1, branco, 'body', { name: 'peito' });
    h.pair(0.2, 0.66, -0.08, 0.14, 0.34, 0.16, azul, 'body', { name: 'bracos' });
    h.pair(0.2, 0.49, -0.15, 0.15, 0.12, 0.1, branco, 'body', { name: 'maos' });

    // Cabeça branca com coroa azul-marinho e orelhas azuis de faixa branca (maxY = 1,64).
    h.box(0, 1.06, -0.02, 0.52, 0.4, 0.4, branco, 'head', { name: 'cabeca' });
    h.box(0, 1.23, -0.18, 0.36, 0.12, 0.12, azul, 'head', { name: 'coroa' });
    h.pair(0.2, 1.3, 0, 0.2, 0.24, 0.2, azul, 'head', { name: 'orelhaBase' });
    h.pair(0.25, 1.5, 0, 0.14, 0.28, 0.16, azul, 'head', { name: 'orelhaPonta' });
    h.pair(0.2, 1.31, -0.09, 0.09, 0.2, 0.1, branco, 'head', { name: 'orelhaInterior' });

    // Plumas brancas laterais em dois degraus varridos (maxX = ±0,65 → W = 1,30).
    h.pair(0.32, 1.08, -0.01, 0.24, 0.22, 0.24, branco, 'head', { name: 'plumaBase' });
    h.pair(0.51, 1.02, 0, 0.28, 0.18, 0.22, branco, 'head', { name: 'plumaPonta' });

    // Olhos amarelos brilhantes com pupilas azul-escuras.
    h.pair(0.12, 1.06, -0.2, 0.14, 0.14, 0.1, amarelo, 'head', { name: 'olhos' });
    h.pair(0.12, 1.06, -0.23, 0.06, 0.09, 0.1, pupila, 'head', { name: 'pupilas' });
  },
};

export const ART_B21: Readonly<Record<number, SpeciesArt>> = {
  659: BUNNELBY,
  674: PANCHAM,
  675: PANGORO,
  677: ESPURR,
  678: MEOWSTIC,
};
