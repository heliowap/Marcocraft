// Arte voxel autoral do lote B27 (#0842–#0873).
// Y-up, frente em -Z, X à direita visto de frente.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

export const ART_B27: Readonly<Record<number, SpeciesArt>> = {
  // #843 Silicobra — serpente jovem enrolada com grande gola-pochete e cabeça creme de olhos verdes.
  843: {
    build(h) {
      const oliva = '#8e8058';
      const olivaEsc = '#6e6240';
      const branco = '#f0f0e4';
      const brancoSombra = '#d4d4c8';
      const preto = '#222428';
      const verde = '#a8d848';

      h.box(0, 0.16, 0.12, 0.97, 0.32, 0.72, brancoSombra, 'body');     // anel base claro x ±0,485 EXATO, y 0..0,32 (minY = 0)
      h.box(0, 0.40, 0.10, 0.78, 0.32, 0.64, olivaEsc, 'body');         // anel inter oliva y 0,24..0,56 (ov base Y 0,08)
      h.box(0, 0.83, 0.14, 0.80, 0.70, 0.54, oliva, 'body');            // capuz oliva y 0,48..1,18 = maxY EXATO (ov anel inter Y 0,08)
      h.pair(0.36, 0.84, -0.12, 0.10, 0.22, 0.16, olivaEsc, 'body');    // manchas oliva escuras na capa

      // Grande cabeça branca-creme projetada para a frente:
      h.box(0, 0.74, -0.28, 0.52, 0.32, 0.44, branco, 'head');          // y 0,58..0,90, z -0,50..-0,06
      h.box(0, 0.62, -0.46, 0.46, 0.16, 0.20, branco, 'head');          // focinho avançado y 0,54..0,70

      // Olhos verdes sob pálpebras oliva (pálpebra y ≥ 0,82 > olho máx 0,82 sem cobrir; focinho y máx 0,70 ≤ olho mín 0,70):
      h.pair(0.18, 0.87, -0.42, 0.20, 0.10, 0.22, oliva, 'head');
      h.pair(0.18, 0.76, -0.49, 0.18, 0.12, 0.10, verde, 'head');
      h.pair(0.18, 0.76, -0.52, 0.10, 0.10, 0.08, preto, 'head');

      h.box(0, 0.61, -0.55, 0.32, 0.04, 0.06, preto, 'head');
      h.pair(0.10, 0.65, -0.55, 0.06, 0.06, 0.06, preto, 'head');
    },
  },

  // #844 Sandaconda — grande serpente enrolada em rosca robusta com anéis de areia e olhos de botão.
844: {
    build(h) {
      const oliva = '#5e5a2e';
      const olivaEsc = '#444020';
      const preto = '#1c1c1c';
      const creme = '#eceada';
      const vermelho = '#c83828';

      // Rosca maciça do corpo em degraus concêntricos (minX/maxX = ±0,75 EXATO, minY = 0, maxY = 1,92):
      h.box(0, 0.18, 0.16, 1.24, 0.36, 0.90, olivaEsc, 'body');         // base y 0..0,36 (minY = 0)
      h.box(0, 0.90, 0.14, 1.50, 1.20, 1.10, oliva, 'body');            // anel principal y 0,30..1,50 (ov base Y 0,06)
      h.box(0, 1.56, 0.14, 1.12, 0.44, 0.92, oliva, 'body');            // cume y 1,34..1,78 (ov anel principal Y 0,16)
      h.box(0, 1.82, 0.16, 0.70, 0.20, 0.68, olivaEsc, 'body');         // topo y 1,72..1,92 = maxY EXATO (ov cume Y 0,06)

      // Listras pretas do corpo longe da face (lateral/topo, sem parecerem braços):
      h.box(0, 1.40, -0.32, 0.56, 0.18, 0.14, preto, 'body');           // faixa superior acima da cabeça (y 1,31..1,49, ov cume y mín 1,34 = 0,15, X ok, Z cume -0,32..0,60 ∩ faixa -0,43..-0,29 = 0,03... faixa `z=-0.32 d=0.14` → -0,39..-0,25: ov cume -0,32 = 0,07 EXATO, frente -0,39 < cume -0,32!)
      h.pair(0.56, 0.56, -0.36, 0.28, 0.26, 0.14, preto, 'body');       // faixas laterais baixas (x 0,42..0,70 — fora da cabeça x ±0,31!)

      // Cabeça branca emergindo da frente do anel:
      h.box(0, 0.86, -0.38, 0.62, 0.52, 0.30, creme, 'head');           // y 0,60..1,12, x ±0,31, z -0,53..-0,23 (ov anel z -0,41 = 0,18 EXATO)
      h.box(0, 0.68, -0.52, 0.50, 0.24, 0.20, '#d8d6c8', 'head');       // mandíbula y 0,56..0,80 (ov cabeça Y 0,24, Z 0,11)

      // Olhões pretos grandes redondos com aro vermelho lateral (acima da mandíbula 0,80!):
      h.pair(0.16, 0.96, -0.52, 0.20, 0.20, 0.12, vermelho, 'head');
      h.pair(0.14, 0.96, -0.55, 0.15, 0.18, 0.12, preto, 'head');
    },
  },

  // #846 Arrokuda — peixe vertical esguio com bico bicudo, barriga amarelo-creme e guelra vermelha.
846: {
    build(h) {
      const marrom = '#6e5c48';
      const marromEsc = '#4e4034';
      const creme = '#f2ecb4';
      const amareloCl = '#faf4c8';
      const laranja = '#e85028';
      const branco = '#ffffff';
      const preto = '#1e1a20';

      h.box(0, 0.56, 0.04, 0.54, 0.52, 0.42, marrom, 'body');           // corpo y 0,30..0,82
      h.pair(0.11, 0.62, -0.15, 0.10, 0.08, 0.12, branco, 'body');      // chevron sup (y 0,58..0,66)
      h.pair(0.11, 0.50, -0.15, 0.10, 0.08, 0.12, branco, 'body');      // chevron inf (y 0,46..0,54 — vão 0,04 entre eles!)
      h.box(0, 0.18, 0.06, 0.26, 0.36, 0.24, creme, 'body');            // barbatana ventral y 0..0,36 (ov corpo mín 0,30 = 0,06 EXATO, minY = 0)
      h.pair(0.23, 0.70, -0.12, 0.12, 0.18, 0.18, laranja, 'body');     // guelra laranja (y 0,61..0,79 — chevron sup x 0,06..0,16 vs guelra x 0,17..0,29 → separados em X!)

      // Cauda em V duplo com maxX = ±0,36 EXATO e maxY = 1,09 EXATO:
      h.box(0, 0.62, 0.28, 0.22, 0.50, 0.26, creme, 'tail');            // pedúnculo y 0,37..0,87
      h.box(0, 0.90, 0.38, 0.72, 0.26, 0.16, marromEsc, 'tail');        // lobo sup x ±0,36, y 0,77..1,03
      h.box(0, 0.32, 0.38, 0.72, 0.24, 0.16, marromEsc, 'tail');        // lobo inf y 0,20..0,44 (ov pedúnculo Y 0,07)
      h.box(0, 1.03, 0.38, 0.52, 0.12, 0.14, creme, 'tail');            // borda creme y 0,97..1,09 = maxY EXATO (ov lobo sup Y 0,06)

      // Cabeça e longa agulha estreita:
      h.box(0, 0.86, -0.20, 0.44, 0.30, 0.32, marrom, 'head');          // y 0,71..1,01, z -0,36..-0,04
      h.box(0, 0.80, -0.50, 0.14, 0.10, 0.46, creme, 'head');           // bico/agulha y 0,75..0,85 (ov cabeça Z 0,09)
      h.box(0, 0.72, -0.38, 0.14, 0.10, 0.24, amareloCl, 'head');       // maxilar inf y 0,67..0,77 (ov cabeça Y 0,06)

      h.pair(0.13, 0.93, -0.34, 0.15, 0.12, 0.10, branco, 'head');      // olhos brancos y 0,87..0,99 (> bico máx 0,85!)
      h.pair(0.13, 0.93, -0.37, 0.08, 0.09, 0.08, preto, 'head');       // pupilas
    },
  },

  // #847 Barraskewda — lança viva vertical com boca-agulha dupla, faixas vermelho-laranja e cauda em leque.
847: {
    build(h) {
      const marrom = '#6c5848';
      const verdeOliva = '#b4ac6c';
      const laranja = '#f05828';
      const vermelho = '#c83c1c';
      const branco = '#ffffff';
      const creme = '#e8d8a8';
      const preto = '#1e1c22';

      h.box(0, 0.88, 0.04, 0.54, 0.60, 0.40, marrom, 'body');           // corpo y 0,58..1,18
      h.box(0, 1.10, -0.10, 0.40, 0.16, 0.20, verdeOliva, 'body');      // banda verde y 1,02..1,18 (ov corpo Z 0,16)
      h.pair(0.10, 0.96, -0.16, 0.10, 0.08, 0.12, branco, 'body');      // chevron sup y 0,92..1,00 (< banda mín 1,02!)
      h.pair(0.10, 0.84, -0.16, 0.10, 0.08, 0.12, branco, 'body');      // chevron inf y 0,80..0,88

      h.box(0, 0.42, 0.04, 0.26, 0.44, 0.24, laranja, 'body');          // haste ventral y 0,20..0,64 (ov corpo mín 0,58 = 0,06)
      h.box(0, 0.13, 0.04, 0.20, 0.26, 0.20, vermelho, 'body');         // ponta vermelha y 0..0,26 (ov haste mín 0,20 = 0,06, minY = 0)

      h.pair(0.35, 1.06, 0.04, 0.36, 0.32, 0.22, laranja, 'body');      // nadadeira laranja x 0,17..0,53 EXATO
      h.pair(0.39, 0.82, 0.04, 0.28, 0.28, 0.20, vermelho, 'body');     // nadadeira vermelha x 0,25..0,53 EXATO

      h.box(0, 0.96, 0.28, 0.24, 0.48, 0.26, marrom, 'tail');           // pedúnculo caudal y 0,72..1,20
      h.box(0, 1.18, 0.42, 0.68, 0.24, 0.16, laranja, 'tail');          // lobo sup laranja
      h.box(0, 0.68, 0.42, 0.68, 0.24, 0.16, vermelho, 'tail');         // lobo inf vermelho

      h.box(0, 1.30, -0.18, 0.40, 0.36, 0.32, marrom, 'head');          // cabeça y 1,12..1,48 (ov corpo y até 1,18 = 0,06 EXATO)
      h.box(0, 1.26, -0.56, 0.10, 0.10, 0.58, creme, 'head');           // agulha longa y 1,21..1,31 (ov cabeça Z 0,07)
      h.pair(0.11, 1.38, -0.33, 0.12, 0.11, 0.10, branco, 'head');      // olhos y 1,325..1,435 (> agulha máx 1,31!)
      h.pair(0.11, 1.38, -0.35, 0.06, 0.07, 0.08, preto, 'head');
      h.box(0, 1.52, 0.04, 0.12, 0.38, 0.28, laranja, 'body');          // barbatana dorsal estreita y 1,33..1,71 = maxY EXATO (ov cabeça Y 0,15, Z 0,08!)
    },
  },
};
