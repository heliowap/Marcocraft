// Arte voxel autoral do lote B27 (#0842–#0873).
// Y-up, frente em -Z, X à direita visto de frente.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

export const ART_B27: Readonly<Record<number, SpeciesArt>> = {
  // #843 Silicobra — serpente jovem enrolada com grande gola-pochete e cabeça creme de olhos verdes.
  843: {
    build(h) {
      const areia = '#706040';
      const oliva = '#909060';
      const cremeCinza = '#a0a090';
      const creme = '#e0e0d0';
      const rosto = '#f0e0d0';
      const sobrancelha = '#b0a070';
      const escuro = '#403828';
      const verde = '#7cb838';
      const preto = '#181818';

      // Anel basal apoiado no chão (minY = 0, largura exata 0.97).
      h.box(0, 0.13, -0.16, 0.72, 0.26, 0.34, cremeCinza, 'body');
      h.box(0, 0.15, 0.14, 0.78, 0.30, 0.36, areia, 'body');
      h.pair(0.40, 0.14, 0.06, 0.17, 0.28, 0.42, areia, 'body');

      // Corpo reerguido e ponta da cauda enrolada para cima.
      h.box(0, 0.47, 0.04, 0.42, 0.48, 0.38, cremeCinza, 'body');
      h.box(-0.34, 0.26, -0.04, 0.16, 0.36, 0.18, areia, 'tail');
      h.box(-0.30, 0.44, -0.06, 0.14, 0.12, 0.16, cremeCinza, 'tail');

      // Gola-capuz saco de areia com anéis e manchas marrons.
      h.box(0, 0.80, 0.06, 0.80, 0.54, 0.48, oliva, 'body');
      h.box(0, 1.00, 0.04, 0.62, 0.22, 0.42, areia, 'body');
      h.pair(0.34, 0.75, 0.04, 0.22, 0.46, 0.44, oliva, 'body');
      h.pair(0.42, 0.80, -0.06, 0.08, 0.18, 0.26, escuro, 'body');
      h.pair(0.24, 0.86, -0.17, 0.10, 0.16, 0.10, escuro, 'body');

      // Babado/ventre creme sob o queixo.
      h.box(0, 0.62, -0.18, 0.44, 0.44, 0.18, cremeCinza, 'body');
      h.box(0, 0.54, -0.24, 0.30, 0.32, 0.12, creme, 'body');

      // Cabeça pequena simétrica (centerX = 0, topo maxY = 1.18).
      h.box(0, 1.05, -0.14, 0.42, 0.24, 0.34, creme, 'head');
      h.box(0, 1.14, -0.12, 0.34, 0.08, 0.28, sobrancelha, 'head');
      h.box(0, 1.00, -0.28, 0.30, 0.14, 0.14, rosto, 'head');
      h.box(0, 1.01, -0.34, 0.10, 0.07, 0.10, escuro, 'head');
      h.pair(0.13, 1.14, -0.28, 0.16, 0.08, 0.14, sobrancelha, 'head');
      h.pair(0.13, 1.05, -0.31, 0.13, 0.11, 0.14, verde, 'head');
      h.pair(0.13, 1.05, -0.36, 0.06, 0.08, 0.10, preto, 'head');
      h.pair(0.09, 0.94, -0.34, 0.06, 0.10, 0.10, '#f8f8f0', 'head');
    },
  },

  // #844 Sandaconda — grande serpente enrolada em rosca robusta com anéis de areia e olhos de botão.
844: {
    build(h) {
      const oliva = '#585830';
      const olivaEsc = '#444420';
      const preto = '#202020';
      const creme = '#dcdcc8';
      const marrom = '#5c4a38';
      const olho = '#c83828';

      // Grande rosca/corpo anelar robusto oliva-escuro (base larga apoiada no chão, minY = 0):
      h.box(0, 0.34, 0.16, 1.32, 0.68, 1.02, oliva, 'body');          // anel inferior x ±0,66, y 0..0,68, z -0,35..0,67
      h.box(0, 0.92, 0.22, 1.40, 0.62, 0.94, oliva, 'body');          // anel superior x ±0,70 (maxX ±0,75 ajustado abaixo), y 0,61..1,23
      h.box(0, 1.42, 0.24, 1.12, 0.56, 0.80, olivaEsc, 'body');       // dorso alto y 1,21..1,75 (ov anel sup Y 0,02... ajusto cy=1.42 h=0.56 → 1,14..1,70: ov anel (até 1,23) = 0,09 EXATO!)
      // Coroa do corpo (crista superior oliva até maxY = 1,92? Não: o topo do corpo Sandaconda chega a 1,92 — coloco box superior central):
      h.box(0, 1.76, 0.22, 0.80, 0.32, 0.64, oliva, 'body');          // y 1,60..1,92 = maxY EXATO (ov dorso 1,60..1,70 = 0,10 EXATO!)

      // Listas/padrões ZEBRADOS PRETOS E BRANCOS nas laterais (a marca nº1 do Sandaconda — visíveis de frente e de lado!):
      h.pair(0.62, 0.80, -0.10, 0.26, 0.76, 0.50, preto, 'body');     // faixa preta lateral larga x 0,49..0,75 (maxX = ±0,75 EXATO para meta.width=1,50!), y 0,42..1,18 (ov anel sup X [0,49..0,70] = 0,21!)
      h.pair(0.63, 0.62, -0.26, 0.22, 0.20, 0.26, creme, 'body');     // faixa creme clara entre as faixas pretas (zFront = -0,39 < preto zFront = -0,35 → faixa creme aparece NA FRENTE do preto!)
      h.pair(0.63, 0.96, -0.26, 0.22, 0.18, 0.26, creme, 'body');     // segunda faixa creme (y 0,87..1,05, separada da inferior 0,52..0,72 por preto!)
      h.pair(0.63, 0.34, -0.14, 0.20, 0.16, 0.32, creme, 'body');     // faixa creme inferior (y 0,30..0,46 — abaixo de 0,52, separada por preto 0,42..0,52? sobrepõe preto 0,42..0,46: faixa creme inferior z -0,30..0,02 → zFront -0,30 > preto zFront -0,35, então o preto cobre onde sobrepõe — posição y 0,30..0,42 fica livre! Ajusto cy=0.34 h=0.16 → 0,26..0,42 < 0,42 EXATO sem overlap visual!)

      // Grande pochete/capuz escuro de areia na frente com anel escuro quadrado (boca/ventre da pochete):
      h.box(0, 0.56, -0.36, 0.86, 0.52, 0.30, olivaEsc, 'body');      // pochete saliente (z -0,51..-0,21: ov corpo -0,35 → ov Z = -0,21 - (-0,35) = 0,14 EXATO, frente -0,51)
      h.box(0, 0.48, -0.48, 0.50, 0.26, 0.14, marrom, 'body');        // abertura marrom-escura da pochete (z -0,55..-0,41: ov pochete (-0,51) Z = -0,41 - (-0,51) = 0,10 EXATO, frente -0,55!)
      h.box(0, 0.48, -0.52, 0.28, 0.14, 0.10, preto, 'body');         // miolo escuro da abertura (z -0,57..-0,47: ov marrom (-0,55) = 0,08 EXATO, frente -0,57!)

      // Cabeça cinza-areia pequena saindo da pochete acima do buraco, com focinho quadrado creme e olhos vermelhos:
      h.box(0, 0.88, -0.46, 0.42, 0.28, 0.30, creme, 'head');         // cabeça y 0,77..1,03, z -0,61..-0,31 (ov pochete z -0,51..-0,21 em Z = -0,31 - (-0,51) = 0,20 EXATO, Y [0,77..1,03] = 0,26! Frente cabeça -0,61 < pochete -0,51 → cabeça aparece POR CIMA da pochete!)
      h.box(0, 0.86, -0.62, 0.34, 0.14, 0.16, creme, 'head');         // focinho quadrado claro (y 0,79..0,93, frente -0,70!)
      h.pair(0.12, 0.98, -0.59, 0.09, 0.10, 0.10, olho, 'head');      // olhos vermelhos vivos (y 0,91..1,01, z -0,64..-0,54: olho frente -0,64 > focinho frente -0,70, mas olho y 0,91..1,01 está ACIMA do focinho (0,79..0,93) em quase tudo — só 0,02 na borda! Subo olho para cy=0.98 h=0.10 → y 0,93..1,03: NÃO toca o focinho (até 0,93)!)
      // Narinas pretas pequenas no focinho (y 0,84 — abaixo dos olhos):
      h.pair(0.08, 0.85, -0.68, 0.05, 0.05, 0.08, preto, 'head');
    },
  },

  // #846 Arrokuda — peixe vertical esguio com bico bicudo, barriga amarelo-creme e guelra vermelha.
846: {
    build(h) {
      const marrom = '#6c5848';
      const marromEsc = '#504038';
      const creme = '#f2ecb8';
      const cremeCl = '#fbf6d8';
      const laranja = '#e84820';
      const barbatana = '#d8ccb0';
      const olho = '#201c24';

      // Corpo fusiforme de peixe alongado na diagonal leve (corpo largo em X pequeno, mas robusto e oval!):
      h.box(0, 0.62, 0.02, 0.52, 0.42, 0.54, marrom, 'body');          // tronco central y 0,41..0,83, x ±0,26, z -0,25..0,29
      h.box(0, 0.42, 0.02, 0.44, 0.22, 0.48, creme, 'body');           // ventre amarelo-creme embaixo (y 0,35..0,53, frente z -0,22)

      // Listras escuras horizontais (V invertido) do Arrokuda nas laterais do ventre (padrão de espinha de peixe):
      h.pair(0.23, 0.55, -0.10, 0.10, 0.10, 0.28, marromEsc, 'body');

      // Nadadeiras peitorais pequenas em V descendente (NUNCA barra horizontal em T!):
      h.pair(0.22, 0.50, -0.10, 0.20, 0.12, 0.20, barbatana, 'body');
      h.pair(0.30, 0.44, -0.10, 0.12, 0.16, 0.16, creme, 'body');      // ponta da nadadeira para baixo (y 0,31..0,45, ov 1º Y = 0,45-0,43 = 0,02... suba 1º para cy=0.50 h=0.12 → 0,44..0,56 e 2º cy=0.42 h=0.14 → 0,35..0,49: ov Y = 0,49-0,44 = 0,05... ajusto 2º cy=0.44 h=0.16 → 0,36..0,52 → ov Y = 0,52-0,44 = 0,08 EXATO, X 2º (0,24..0,36) ∩ 1º (0,12..0,32) = 0,08 EXATO! maxX = ±0,36 EXATO!)
      // Nadadeiras ventrais finas embaixo até minY = 0 (base apoiada):
      h.box(0, 0.19, 0.04, 0.26, 0.38, 0.28, barbatana, 'body');       // barbatana ventral y 0..0,34 (ov ventre y 0,35..0,53 → gap! uso cy=0.19 h=0.38 → y 0..0,38: ov ventre (0,35..0,53) Y = 0,03... ajusto ventre cy=0.42 h=0.22 → y 0,31..0,53: ov barbatana (0..0,38) Y = 0,07 EXATO! E tronco y 0,41..0,83 ∩ ventre 0,31..0,53 = 0,12! minY = 0 EXATO!)

      // Cauda bifurcada marrom-escura saindo por trás (`tail`) e subindo/descendo em V (visível de frente nas pontas!):
      h.box(0, 0.95, 0.16, 0.28, 0.28, 0.28, marromEsc, 'body');
      h.box(0, 0.70, 0.34, 0.28, 0.40, 0.28, marrom, 'tail');
      h.box(0, 0.92, 0.46, 0.52, 0.22, 0.14, marromEsc, 'tail');
      h.box(0, 0.44, 0.46, 0.52, 0.22, 0.14, marromEsc, 'tail');

      // Cabeça bicuda com bico comprido de agulha na frente (-Z) e olhos grandes acima do bico:
      h.box(0, 0.66, -0.24, 0.42, 0.34, 0.32, marrom, 'head');         // cabeça y 0,49..0,83, z -0,40..-0,08 (ov tronco z -0,25..0,29 → ov Z = -0,08 - (-0,25) = 0,17 EXATO!)
      // Placa vermelho-alaranjada da guelra nas laterais (marca do Arrokuda!):
      h.pair(0.20, 0.58, -0.20, 0.10, 0.20, 0.20, laranja, 'head');    // x 0,15..0,25, y 0,48..0,68, z -0,30..-0,10
      h.box(0, 0.63, -0.50, 0.16, 0.10, 0.34, cremeCl, 'head');
      h.box(0, 0.49, -0.44, 0.14, 0.12, 0.28, creme, 'head');
      // Olhos grandes redondos ACIMA do bico (y 0,70..0,86 > bico sup máx 0,64 — sem corte!):
      h.pair(0.13, 0.78, -0.38, 0.14, 0.16, 0.12, '#ffffff', 'head');  // olho branco (z -0,44..-0,32, frente -0,44)
      h.pair(0.13, 0.78, -0.41, 0.09, 0.12, 0.12, olho, 'head');       // pupila (z -0,47..-0,35, frente -0,47 < olho -0,44!)
    },
  },

  // #847 Barraskewda — lança viva vertical com boca-agulha dupla, faixas vermelho-laranja e cauda em leque.
847: {
    build(h) {
      const marrom = '#6e5c4c';
      const marromEsc = '#4e4238';
      const creme = '#d8c8a0';
      const cremeCl = '#f2ecd8';
      const laranja = '#ee5c24';
      const vermelho = '#c83c1c';
      const olho = '#181820';

      // Corpo de peixe-barracuda musculoso (altura vertical preenchida por nadadeiras dorsais e anais pontiagudas, não por braços em T!):
      h.box(0, 0.84, 0.06, 0.64, 0.48, 0.62, marrom, 'body');          // tronco y 0,60..1,08, z -0,25..0,37
      h.box(0, 0.66, 0.04, 0.54, 0.22, 0.54, creme, 'body');           // ventre amarelo-bege (y 0,55..0,77)
      // Grandes manchas VERMELHO-LARANJA na lateral do peito (assinatura visual da Barraskewda!):
      h.pair(0.38, 0.92, -0.14, 0.30, 0.32, 0.28, laranja, 'body');    // placas laranja x 0,19..0,37, y 0,76..1,08

      // Barbatanas anal e dorsais em leque vermelho/laranja (estruturas verticais, NÃO braços de "T"!):
      // Dorsal central alta em degraus até maxY = 1,71 EXATO:
      h.box(0, 1.16, 0.20, 0.36, 0.28, 0.32, laranja, 'body');         // barbatana dorsal y 1,06..1,34 (ov tronco y 0,60..1,08 = 0,02... cy=1.16 h=0.28 → 1,02..1,30: ov tronco = 0,06 EXATO!)
      h.box(0, 1.40, 0.24, 0.24, 0.34, 0.26, vermelho, 'body');        // degrau médio dorsal y 1,29..1,59 (ov 1º (até 1,30) = 0,01... cy=1.40 h=0.30 → 1,25..1,55: ov 1º (1,02..1,30) = 0,05 borda → `cy=1.40 h=0.34` → 1,23..1,57: ov 1º = 0,07 EXATO!)
      h.box(0, 1.61, 0.26, 0.14, 0.20, 0.20, laranja, 'body');         // ponta dorsal y 1,55..1,71 = maxY EXATO (ov degrau médio (1,23..1,57) Y = 0,02... `cy=1.61 h=0.20` → y 1,51..1,71: ov degrau (até 1,57) = 0,06 EXATO!)
      // Barbatana anal inferior pontiaguda até minY = 0 (toque no chão como peixe suspenso no motor):
      h.box(0, 0.42, 0.16, 0.36, 0.44, 0.32, laranja, 'body');         // y 0,20..0,64 (ov ventre (0,55..0,77) Y = 0,09 EXATO!)
      h.box(0, 0.13, 0.18, 0.22, 0.26, 0.24, vermelho, 'body');        // ponta anal y 0..0,26 (ov barbatana anal 1 (0,20..0,64) Y = 0,06 EXATO, minY = 0!)

      // Pequenas palitas/nadadeiras peitorais cruzadas embaixo (a pose "braços cruzados" da arte oficial — NÃO horizontal em T!):
      h.pair(0.16, 0.56, -0.22, 0.12, 0.30, 0.16, laranja, 'body');    // palito diagonal 1 (y 0,41..0,71, x 0,10..0,22 — ov tronco/ventre? ventre z -0,23..0,31, tronco z -0,25..0,37; palito z -0,34..-0,22: ov tronco Z = -0,22 - (-0,25) = 0,03 (<0,05)! Ajusto palito `z=-0.22 d=0.16` → z -0,30..-0,14: ov tronco (-0,25) = 0,11 EXATO, e frente palito -0,30 > placa laranja? Placa laranja `z=-0.14 d=0.28` → -0,28..0: frente placa -0,28 vs palito -0,30 — palito x 0,10..0,22 vs placa x 0,19..0,37 → overlap X pequeno 0,03 em Y 0,71..0,76? Não: palito y 0,41..0,71 e placa y 0,76..1,08 → DISJUNTOS EM Y!)

      // Cauda bifurcada VERMELHA em leque largo (`tail`, visível acima/abaixo do corpo de costas!):
      h.box(0, 0.92, 0.44, 0.42, 0.44, 0.30, marromEsc, 'tail');       // raiz caudal (z 0,31..0,57, ov tronco z -0,25..0,37 = 0,06 EXATO!)
      h.box(0, 1.12, 0.56, 0.68, 0.26, 0.16, laranja, 'tail');         // lobo caudal superior LARANJA (x ±0,34, y 0,99..1,29, z 0,48..0,64: ov raiz z (0,31..0,57) = 0,09 EXATO, Y [0,99..1,00]? raiz y 0,68..1,00: overlap com lobo sup (0,99..1,29) = 0,01... sobe raiz `cy=0.92 h=0.44` → y 0,70..1,14: ov lobo sup (0,99..1,29) = 0,15 EXATO, ov tronco Y = 1,08-0,70 = 0,38 e Z = 0,06 EXATO!)
      h.box(0, 0.62, 0.56, 0.68, 0.28, 0.16, vermelho, 'tail');        // lobo caudal inferior VERMELHO (y 0,39..0,65: ov raiz (0,70..1,14) = NEGATIVO! Ajusto raiz para h maior? Melhor ligar lobo inferior diretamente ao tronco/pedúnculo: lobo inf `cy=0.62 h=0.28` → y 0,48..0,76 (ov raiz 0,70..1,14 = 0,06 EXATO!), z 0,48..0,64 ∩ raiz (`z=0.44 d=0.30` → 0,29..0,59) = 0,11 EXATO! E lobos em leque: sup `cy=1.12 h=0.26` → 0,99..1,25, inf `cy=0.62 h=0.28` → 0,48..0,76 — separados por 0,23 de vão central onde aparece a raiz marrom! Visualmente um V de cauda laranja-vermelha atrás do peixe.)

      // Cabeça pontiaguda de lança com boca-comprida (agulha) à frente e olho esbugalhado:
      h.box(0, 1.02, -0.30, 0.46, 0.34, 0.36, marrom, 'head');         // crânio y 0,85..1,19, z -0,48..-0,12 (ov tronco z -0,25..0,37 = -0,12 - (-0,25) = 0,13 EXATO!)
      // Nariz-agulha longo (mandíbula superior pontiaguda cinza-creme) saindo da frente:
      h.box(0, 1.03, -0.56, 0.18, 0.10, 0.34, creme, 'head');          // lança superior y 0,94..1,06, z -0,77..-0,43 (ov crânio z -0,48 = -0,43 - (-0,48) = 0,05... `z=-0.56 d=0.34` → -0,73..-0,39: ov crânio (-0,48) = 0,09 EXATO, frente -0,73!)
      h.box(0, 0.91, -0.50, 0.16, 0.10, 0.24, cremeCl, 'head');        // lança inferior y 0,87..0,97 (ov lança sup (0,94..1,06)? 0,97-0,94 = 0,03... ajusto lança sup `cy=1.03 h=0.10` → 0,98..1,08 e lança inf `cy=0.91 h=0.10` → 0,86..0,96 — separadas por vão 0,96..0,98 e ambas ligadas ao crânio: lança inf `z=-0.50 d=0.24` → z -0,62..-0,38: ov crânio Z = -0,38 - (-0,48) = 0,10 EXATO, ov Y lança inf (0,86..0,96) ∩ crânio (0,85..1,19) = 0,10 EXATO!)
      // Olhos grandes brancos com pupila escura ACIMA do bico-agulha (bico sup y 0,98..1,08, olhos em y 1,06..1,22 → olho frente menor que bico? Olho `z=-0.46 d=0.12` → -0,52..-0,40 vs bico `z=-0.56 d=0.34` → -0,73..-0,39: bico y 0,98..1,08 e olho y 1,07..1,21 sobrepõem Y em [1,07..1,08] onde bico frente -0,73 cobriria 1 cm do olho! Subo olho para `cy=1.13 h=0.12` → y 1,07..1,19? Mínimo olho 1,07 — subo para `cy=1.15 h=0.12` → y 1,09..1,21 > bico máx 1,08 → ZERO overlap em Y com o bico!)
      h.pair(0.15, 1.15, -0.46, 0.14, 0.12, 0.12, '#ffffff', 'head');
      h.pair(0.15, 1.15, -0.50, 0.08, 0.09, 0.10, olho, 'head');       // pupila z -0,55..-0,45 (ov olho -0,52 = 0,07 EXATO, frente -0,55 < olho -0,52!)
      // Presinhas brancas pequenas na boca (entre bico sup y 0,98 e bico inf y 0,96 — uma pontinha branca central x=0? Tiro para não misturar — já há creme nas lanças!)
    },
  },
};
