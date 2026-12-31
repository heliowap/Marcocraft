// Arte voxel autoral do lote B04 (#0092–#0121).
// Fonte legível e revisável: cada entrada nasce da ficha de referência da
// espécie (/tmp/opencode/refs/<slug>.json + arte oficial) e é compilada por
// scripts/build-species-art.mjs nos chunks lazy packages/client/src/species/models/art-bNN.ts.
//
// Convenções: Y-up, frente em -Z, X à direita visto de frente; unidades em
// blocos do porte declarado (a normalização escala o conjunto ao porte, então
// o que importa aqui é a PROPORÇÃO entre as peças). Cores por região vêm da
// ficha, não da paleta de tipo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #94 Gengar — ficha /tmp/opencode/refs/gengar.json.
// Silhueta: fantasma corpulento roxo-escuro, quase tão largo quanto alto;
// cabeça e tronco fundidos numa massa arredondada coberta de espinhos;
// orelhas-chifre longas no topo, espinhos laterais largos, olhos vermelhos
// inclinados e sorriso largo de dentes brancos. Autoria com bbox alvo
// ~1.0 × 1.0 — Gengar é atarracado, não alto e estreito.
const GENGAR: SpeciesArt = {
  build(h) {
    const corpo = '#584890';         // roxo principal
    const corpoLuz = '#7a68b0';      // luz do topo
    const corpoSombra = '#3c3060';   // sombra (pernas, base)
    const olhoCor = '#e85038';       // vermelho dos olhos
    const dentes = '#f0f0f0';

    // --- Base: pernas atarracadas tocando o chão, embutidas no tronco ---
    h.pair(0.13, 0.085, -0.03, 0.16, 0.17, 0.18, corpoSombra, 'limb', { name: 'pernas' });

    // --- Massa central: tronco + cabeça fundidos, arredondados em degraus;
    // a cabeça é mais larga que o tronco (silhueta de fantasma corpulento) ---
    h.box(0, 0.30, 0, 0.46, 0.32, 0.42, corpo, 'body', { name: 'tronco' });
    h.box(0, 0.57, -0.01, 0.62, 0.30, 0.46, corpo, 'head', { name: 'massaCabeca' });
    // Cume arredondado iluminado no topo da massa.
    h.box(0, 0.76, 0, 0.36, 0.10, 0.30, corpoLuz, 'head', { name: 'cume' });

    // --- Orelhas-chifre: longas, pontudas, inclinadas para fora/trás ---
    h.steps(0.18, 0.85, 0.03, 0.045, 0.115, 0.02, 2, [0.10, 0.055], 0.15, 0.10, corpo, 'head', { name: 'orelhaDir' });
    h.steps(-0.18, 0.85, 0.03, -0.045, 0.115, 0.02, 2, [0.10, 0.055], 0.15, 0.10, corpo, 'head', { name: 'orelhaEsq' });

    // --- Espinhos laterais largos na altura da cabeça (silhueta larga) ---
    h.pair(0.38, 0.62, 0.02, 0.18, 0.055, 0.13, corpo, 'head', { name: 'espinhos' });
    // Espinhos das costas: fileira curta de pontas.
    h.box(0, 0.62, 0.26, 0.09, 0.065, 0.09, corpo, 'head', { name: 'espinhoCostas' });
    h.pair(0.17, 0.52, 0.25, 0.08, 0.055, 0.08, corpo, 'head', { name: 'espinhosCostasLat' });

    // --- Braços curtos e grossos abertos para os lados ---
    h.pair(0.33, 0.42, -0.02, 0.14, 0.09, 0.14, corpo, 'limb', { name: 'bracos' });

    // --- Rosto: olhos vermelhos inclinados (canto externo alto, interno
    // baixo — dois degraus por olho) e o sorriso ENORME de dentes brancos
    // que atravessa a face inteira, com os cantos subindo — na arte o sorriso
    // é o traço dominante, quase da largura da cabeça. Tudo encostado na
    // face frontal da massa cefálica (-Z = -0.23).
    h.pair(0.17, 0.56, -0.235, 0.09, 0.06, 0.03, olhoCor, 'head', { name: 'olhosExternos' });
    h.pair(0.09, 0.505, -0.235, 0.09, 0.06, 0.03, olhoCor, 'head', { name: 'olhosInternos' });
    h.box(0, 0.37, -0.235, 0.5, 0.11, 0.03, dentes, 'head', { name: 'sorriso' });
    h.pair(0.265, 0.45, -0.235, 0.08, 0.09, 0.03, dentes, 'head', { name: 'cantosSorriso' });
    // Separações entre os dentes: fendas finas roxas sobre a faixa branca.
    h.pair(0.085, 0.37, -0.251, 0.02, 0.11, 0.008, corpoSombra, 'head', { name: 'fendasDentes' });
    h.box(0, 0.37, -0.251, 0.02, 0.11, 0.008, corpoSombra, 'head', { name: 'fendaCentral' });
  },
};

export const ART_B04: Readonly<Record<number, SpeciesArt>> = {
  94: GENGAR,
};
