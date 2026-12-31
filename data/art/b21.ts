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

export const ART_B21: Readonly<Record<number, SpeciesArt>> = {
  659: BUNNELBY,
};
