// Arte voxel autoral do lote B32 (#0996–#1025).
// Y-up, frente em -Z, X à direita visto de frente.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

const POLTCHAGEIST: SpeciesArt = {
  build(h) {
    const ceramica = '#6c5848';
    const ceramicaEsc = '#4a3a30';
    const rosto = '#ece8d8';
    const tampa = '#dcd8c8';
    const verde = '#58a048';
    const verdeEsc = '#3c7830';
    const olho = '#2a2428';

    // Corpo-pote redondo escuro (cerâmica marrom-escura!) com rosto pintado claro na frente (o Poltchageist é um POTE marrom-escuro com cara branca pintada!):
    h.box(0, 0.48, 0, 0.74, 0.56, 0.62, ceramica, 'body');            // corpo pote y 0,19..0,73, x ±0,37
    h.box(0, 0.14, 0, 0.62, 0.28, 0.52, ceramicaEsc, 'body');         // base do pote y 0,12..0,32 — minY precisa ser 0! Ajusto base para cy=0.14 h=0.28 → y 0..0,28 (ov corpo y 0,19..0,73 = 0,09 EXATO, minY = 0 EXATO!)

    // Rosto branco-creme arredondado na frente (máscara/painel claro onde estão os olhos e a boca):
    h.box(0, 0.44, -0.30, 0.60, 0.46, 0.12, rosto, 'body');           // painel claro y 0,21..0,67, z -0,36..-0,24 (ov corpo z -0,31..0,31 = -0,24 - (-0,31) = 0,07 EXATO, frente -0,36)

    // Dois olhões ovais pretos arredondados e boca de sorriso em arco na face clara:
    h.pair(0.16, 0.50, -0.35, 0.14, 0.18, 0.10, olho, 'head');        // olhos pretos ovais y 0,41..0,59, z -0,40..-0,30 (ov painel -0,36: ov Z = -0,30 - (-0,36) = 0,06 EXATO, frente olho -0,40!)
    // Brilho/anel claro no interior do olho para dar o estilo "olho de anel pintado" (2 pequenos quadrados claros menores que o olho):
    h.pair(0.16, 0.53, -0.38, 0.07, 0.08, 0.08, rosto, 'head');       // miolo claro (z -0,42..-0,34: ov olho (-0,40..-0,30) Z = -0,34 - (-0,40) = 0,06 EXATO, frente -0,42 < olho -0,40! Fica um olho de anel preto com centro claro, igual à arte!)
    // Boca fina escura em arco embaixo (y 0,32 — bem abaixo dos olhos):
    h.box(0, 0.31, -0.35, 0.22, 0.06, 0.10, olho, 'head');            // y 0,28..0,34, z -0,40..-0,30 (ov painel Z = 0,06 EXATO)

    // Três pintinhas pretas na testa acima dos olhos + mancha verde-matcha subindo pela lateral:
    h.pair(0.08, 0.68, -0.34, 0.06, 0.06, 0.10, olho, 'head');        // pintinhas (y 0,65..0,71 — olho vai até 0,59, sem overlap!)
    h.pair(0.40, 0.58, 0.0, 0.16, 0.22, 0.22, verde, 'body');
    h.pair(0.40, 0.46, 0.0, 0.14, 0.12, 0.20, verdeEsc, 'body');

    // Tampa clara do pote com botão redondo no topo (maxY = 1,16 EXATO!):
    h.box(0, 0.82, 0.0, 0.58, 0.24, 0.50, tampa, 'body');             // tampa base y 0,69..0,91 (ov corpo 0,20..0,76 = 0,07 EXATO)
    h.box(0, 0.96, 0.0, 0.40, 0.20, 0.34, '#f0ece0', 'body');         // botão base y 0,86..1,02 (ov tampa base (até 0,91) = 0,05 borda → botão base `cy=0.92 h=0.18` → y 0,83..1,01: ov tampa (até 0,91) Y = 0,08 EXATO!)
    h.box(0, 1.08, 0.0, 0.26, 0.16, 0.22, '#f4f0e4', 'head');
  },
};

const SINISTCHA: SpeciesArt = {
  build(h) {
    const ceramica = '#5c4838';
    const ceramicaEsc = '#3e3026';
    const faixa = '#e8e4d4';
    const chasen = '#c8c878';
    const chasenEsc = '#98a850';
    const verde = '#68b050';
    const olho = '#282420';

    // Corpo de tigela/matchawan marrom-escuro escuro por fora com faixa clara pintada na frente (minY = 0 no pé da tigela):
    h.box(0, 0.16, 0.04, 0.80, 0.32, 0.62, ceramicaEsc, 'body');      // pé da tigela y 0..0,24 (minY = 0 EXATO!)
    h.box(0, 0.50, 0.04, 1.10, 0.60, 0.90, ceramica, 'body');         // tigela larga y 0,20..0,76, x ±0,55 (ov pé Y = 0,04... pé h=0.32 cy=0.16 → y 0..0,32: ov tigela (0,20..0,76) Y = 0,12 EXATO!)
    h.box(0, 0.84, 0.04, 1.22, 0.24, 1.00, ceramicaEsc, 'body');      // borda/boca da tigela y 0,71..0,93 (ov tigela até 0,76 = 0,05... tigela `cy=0.50 h=0.60` → 0,20..0,80 e borda `cy=0.84 h=0.24` → 0,72..0,96: ov tigela Y = 0,08 EXATO!)

    // Grande faixa clara de rosto na frente da tigela com dois grandes olhos de anel (marca nº1 da Sinistcha!):
    h.box(0, 0.54, -0.40, 1.00, 0.50, 0.18, faixa, 'body');           // painel claro (z -0,52..-0,36 vs tigela z -0,41..0,49 → ov Z = -0,36 - (-0,41) = 0,05 borda → painel `z=-0.40 d=0.18` → z -0,49..-0,31: ov tigela (-0,41) = -0,31 - (-0,41) = 0,10 EXATO, frente painel -0,49! E borda da tigela `cy=0.84` está acima em y 0,72..0,96 — painel y 0,29..0,79 sobrepõe borda em Y [0,72..0,79] onde borda frente z=-0,46 vs painel -0,49 → painel frente -0,49 < borda -0,46, então o painel continua visível por cima da borda!)
    // Olhos de anel escuros na faixa clara (anel escuro com centro claro):
    h.pair(0.28, 0.56, -0.47, 0.24, 0.28, 0.10, olho, 'head');        // anel escuro grande y 0,42..0,70, z -0,52..-0,42 (ov painel -0,49 = -0,42 - (-0,49) = 0,07 EXATO, frente anel -0,52)
    h.pair(0.28, 0.56, -0.50, 0.12, 0.15, 0.08, faixa, 'head');       // miolo claro do anel (z -0,54..-0,46: ov anel -0,52 = -0,46 - (-0,52) = 0,06 EXATO, frente -0,54 < anel -0,52!)

    h.pair(0.58, 0.74, 0.04, 0.23, 0.18, 0.42, ceramicaEsc, 'body');

    // Matcha VERDE transbordando da tigela + escova CHASEN (cilindro cônico creme/oliva com cerdas finas — é o pincel de bambu saindo da tigela!):
    h.box(0, 1.04, 0.04, 0.96, 0.28, 0.78, verde, 'body');            // espuma verde matcha na boca da tigela y 0,90..1,18 (ov borda y 0,72..0,96 = 0,06 EXATO, Z ok!)
    // Base da escova chasen (verde folhosa com cerdas abertas em leque — formas curvas por partes em degraus!):
    h.box(0, 1.18, 0.02, 0.70, 0.30, 0.58, verde, 'body');            // cabeça verde da escova com olhinhos próprios? Na arte oficial a escova tem olhos amarelos pequenos — adiciono 2 olhinhos claros nela? Não, os olhos principais são da tigela (mais fortes); a escova tem os fios!
    h.pair(0.30, 1.22, -0.02, 0.22, 0.36, 0.36, chasenEsc, 'body');   // cerdas curvas laterais da escova (y 1,04..1,40, x 0,19..0,41 — ov cabeça verde x ±0,35 = 0,16 EXATO, Y [1,04..1,33] = 0,29!)

    // Cabo cilíndrico da escova subindo alto e pontudo (creme/amarelo-bambu — silhueta de "chaminé" que é marca registrada da Sinistcha!):
        h.box(0, 1.48, 0.04, 0.44, 0.50, 0.40, chasen, 'head');
    h.box(0, 1.71, 0.04, 0.48, 0.12, 0.44, chasen, 'head');
  },
};

const OKIDOGI: SpeciesArt = {
  build(h) {
    const pelagem = '#2c2c2c';
    const pelagemEsc = '#1c1c1c';
    const verde = '#5ca838';
    const verdeEsc = '#448428';
    const mag = '#c84090';
    const magEsc = '#982868';
    const branco = '#f4f4ec';
    const amarelo = '#f0d848';
    const rosaLingua = '#c85078';

    // Pernas fortes pretas com patas e unhas verdes (LDM/RDM, centro y < 0.866, minY = 0):
    h.pair(0.34, 0.38, 0.02, 0.36, 0.76, 0.38, pelagem, 'limb');      // y 0..0,76
    h.pair(0.34, 0.10, -0.12, 0.38, 0.20, 0.24, verde, 'limb');       // pés verdes y 0..0,20 (ov perna Y 0,20, minY = 0)

    // Tronco musculoso preto com peito e costas VERDES (pelugem verde-lima nas costas e peito):
    h.box(0, 1.24, 0.02, 0.92, 0.96, 0.66, pelagem, 'body');          // x ±0,46, y 0,76..1,72
    h.box(0, 1.42, -0.30, 0.58, 0.54, 0.14, verde, 'body');           // peito verde (y 1,15..1,69, z -0,37..-0,23: ov tronco z -0,31 = -0,23 - (-0,31) = 0,08 EXATO, frente -0,37!)
    // Tufos verdes espetados nos ombros (bordas superiores):
    h.pair(0.44, 1.70, 0.06, 0.28, 0.30, 0.44, pelagemEsc, 'body');   // ombros grandes (x 0,30..0,58 — minX/maxX chegaremos a ±0,88 = meta.width 1,76/2 pelos punhos!)

    // Grande cadeia magenta de elos rosas/magentas no pescoço e ombros (assinatura nº1 do Okidogi!):
    h.pair(0.30, 1.72, -0.24, 0.20, 0.18, 0.20, mag, 'body');         // elos frontais (z -0,34..-0,14 — sobrepõe peito verde (-0,37) e tronco (-0,31): ov Z com peito = -0,23 - (-0,34)? Não: peito z -0,37..-0,23 ∩ elo -0,34..-0,14 = 0,11 EXATO! Frente elo -0,34 > peito -0,37, então peito está na frente do elo! Melhor elo MAIS à frente: `z=-0.36 d=0.20` → -0,46..-0,26: ov peito (-0,37) = -0,26 - (-0,37) = 0,11 EXATO, frente elo -0,46 < peito -0,37 → ELO MAGENTA APARECE POR CIMA DO PEITO VERDE!)
    h.pair(0.40, 1.84, -0.14, 0.20, 0.18, 0.20, magEsc, 'body');      // elos subindo no pescoço (y 1,75..1,93 — ajusto abaixo)
    h.pair(0.54, 1.92, -0.06, 0.22, 0.20, 0.22, mag, 'body');         // elos grandes nos ombros estendendo a silhueta!

    // Braços longos musculosos pretos com mãos VERDES grandes (dedos verdes abertos para fora — chegando a maxX = ±0,88 EXATO!):
    h.pair(0.56, 1.36, -0.04, 0.34, 0.64, 0.40, pelagem, 'body');     // braço principal x 0,39..0,73, y 1,04..1,68 (ov ombro x 0,30..0,58 → ov X 0,19, Y ok, Z ok!)
    h.pair(0.76, 1.14, -0.12, 0.24, 0.42, 0.32, verde, 'body');       // mãos/antebraços verdes grandes x 0,64..0,88 (maxX = ±0,88 EXATO para meta.width = 1,76!), y 0,93..1,35: ov braço preto (`x 0,39..0,73, y 1,04..1,68`) X = 0,73-0,64 = 0,09 EXATO, Y = 1,35-1,04 = 0,31, Z (`braço z -0,24..0,16`, mão `z -0,28..0,04` → ov Z = 0,28 EXATO!)

    // Pescoço verde curto + cabeça preta com máscara facial verde, olhos amarelos/verdes, focinho preto e língua rosa:
    h.box(0, 1.74, -0.02, 0.44, 0.26, 0.40, verdeEsc, 'head');        // pescoço y 1,61..1,87 (ov tronco y até 1,72 = 0,11 EXATO, Z ok!)
    h.box(0, 1.98, -0.06, 0.56, 0.40, 0.46, pelagem, 'head');         // cabeça y 1,79..2,17, x ±0,28, z -0,29..0,17 (ov pescoço Y = 2,17? pescoço vai até 1,87 → ov Y = 1,87-1,79 = 0,08 EXATO!)
    // Orelhas pretas triangulares com interior verde nas laterais do topo (pontas altas):
    h.pair(0.22, 2.20, -0.04, 0.18, 0.16, 0.22, pelagem, 'head');     // orelhas y 2,12..2,28 = maxY EXATO (1,98? cabeça vai até 2,17: ov orelha (2,12..2,28) com cabeça (até 2,17) Y = 0,05... cabeça `cy=1.98 h=0.40` → y 1,78..2,18 → ov orelha Y = 0,06 EXATO, maxY = 2,28 EXATO!)
    h.pair(0.22, 2.18, -0.14, 0.10, 0.10, 0.10, verde, 'head');

    // Máscara verde facial (nariz testa) + olhos amarelos pequenos brilhantes:
    h.box(0, 2.06, -0.28, 0.30, 0.20, 0.10, verde, 'head');           // máscara verde y 1,96..2,16, z -0,33..-0,23 (ov cabeça -0,29 = 0,06 EXATO, frente -0,33)
    h.pair(0.11, 2.04, -0.31, 0.10, 0.08, 0.10, amarelo, 'head');     // olhos amarelos y 2,00..2,08, z -0,36..-0,26 (ov máscara -0,33 = -0,26 - (-0,33) = 0,07 EXATO, frente olho -0,36 < máscara -0,33!)
    // Focinho preto projetado ABAIXO dos olhos com boca aberta branca e língua rosa:
    h.box(0, 1.86, -0.34, 0.32, 0.24, 0.24, pelagemEsc, 'head');      // focinho y 1,78..1,98 (< olho mín 2,00!), z -0,48..-0,24 (ov cabeça z -0,29 = -0,24 - (-0,29) = 0,05... focinho `z=-0.34 d=0.24` → -0,46..-0,22: ov cabeça -0,29 = 0,07 EXATO, frente focinho -0,46!)
    h.box(0, 1.90, -0.42, 0.24, 0.10, 0.10, branco, 'head');          // dentes brancos (y 1,82..1,94, z -0,49..-0,41 vs focinho -0,46 → ov Z = -0,41 - (-0,46) = 0,05... `z=-0.42 d=0.10` → -0,47..-0,37: ov focinho (-0,46..-0,22) = 0,09 EXATO, frente -0,47 < focinho -0,46!)
    h.box(0, 1.74, -0.44, 0.18, 0.12, 0.14, rosaLingua, 'head');      // língua rosa pendurada (y 1,71..1,83 — abaixo dos dentes, ov dentes Y = 0,01... tira overlap com dentes movendo língua para `cy=1.75 h=0.14` → y 1,68..1,82: ov focinho (1,78..1,98) Y = 0,04... focinho cy=1.86 h=0.24 → y 1,74..1,98: língua `cy=1.74 h=0.12` → y 1,68..1,80 ∩ focinho (1,74..1,98) = 0,06 EXATO, z língua `-0.46..-0,34`? Língua `z=-0.44 d=0.14` → -0,51..-0,37: ov focinho (`-0.46..-0.22`) = -0,37 - (-0,46) = 0,09 EXATO, frente língua -0,51! E dentes `cy=1.90 h=0.10` → y 1,85..1,95 (< olho mín 2,00), língua máx 1,80 < dentes mín 1,85 — separados por 5 cm!)
  },
};

const MUNKIDORI: SpeciesArt = {
  build(h) {
    const preto = '#26262c';
    const cinzaPel = '#383840';
    const azulFace = '#80a8dc';
    const azulEsc = '#5c84bc';
    const azulClaro = '#a8c8f0';
    const rosaBand = '#d84898';
    const rosaEsc = '#b03078';
    const olho = '#e8d838';

    // Pernas finas longas pretas com pés azulados/roxos (LDM/RDM, centro y < 0.646, minY = 0):
    h.pair(0.16, 0.32, 0.02, 0.18, 0.64, 0.22, preto, 'limb');        // y 0..0,64
    h.pair(0.16, 0.07, -0.10, 0.20, 0.14, 0.26, azulEsc, 'limb');     // pés azulados y 0..0,14 (ov perna Y 0,14, minY = 0)

    // Tronco esbelto preto de macaco com marcas azuis na barriga/peito e corrente/aura azul nos ombros:
    h.box(0, 0.93, 0.02, 0.46, 0.70, 0.34, preto, 'body');            // y 0,63..1,25, x ±0,23 (ov perna Y 0,01... perna vai até 0,64 → ov 0,01 (<0,05)! Sobe tronco para baixo: `cy=0.90 h=0.64` → y 0,58..1,22: ov perna (até 0,64) Y = 0,06 EXATO!)
    h.box(0, 1.04, -0.15, 0.22, 0.22, 0.12, azulClaro, 'body');       // losango azul-claro no peito (y 0,95..1,17, z -0,21..-0,11: ov tronco z -0,15 = -0,11 - (-0,15) = 0,04 (<0,05)! `z=-0.15 d=0.12` → -0,21..-0,09: ov tronco (-0,15) = 0,06 EXATO, frente -0,21!)

    // Braços LONGOS pretos de macaco pendentes com pontas azuis (não em T — caem inclinados para baixo):
    h.pair(0.26, 1.06, 0.0, 0.20, 0.44, 0.24, cinzaPel, 'body');      // braço superior x 0,21..0,39, y 0,84..1,28 (ov tronco x ±0,23 = 0,02... aproximo braço para `cx=0.27 w=0.18` → 0,18..0,36: ov tronco = 0,23-0,18 = 0,05... `cx=0.26 w=0.20` → 0,16..0,36: ov tronco = 0,07 EXATO!)
    h.pair(0.35, 0.82, -0.04, 0.24, 0.30, 0.20, preto, 'body');       // antebraço descendente x 0,26..0,42, y 0,65..0,95 (ov braço sup Y [0,84..0,95] = 0,11 EXATO, X [0,26..0,36] = 0,10 EXATO, Z ok!)
    h.pair(0.52, 0.76, -0.06, 0.22, 0.22, 0.22, azulEsc, 'body');

    // Cabeça preta de macaco com juba pontuda, ROSTO AZUL-CLARO (a cara azulada clara da arte oficial do Munkidori!) e faixa rosa-magenta na testa com nó:
    h.box(0, 1.42, -0.02, 0.48, 0.40, 0.40, preto, 'head');           // crânio y 1,22..1,62, x ±0,24, z -0,22..0,18 (ov tronco y 0,58..1,22? Tronco `cy=0.90 h=0.64` → 0,58..1,22 toca em 1,22! Ajusto tronco `cy=0.93 h=0.70` → y 0,58..1,28: ov crânio (1,22..1,62) Y = 0,06 EXATO!)
    // Rosto azul-celeste quadrado suave à frente (y 1,26..1,54 — abaixo da faixa rosa e cobrindo a face do crânio):
    h.box(0, 1.40, -0.20, 0.38, 0.30, 0.10, azulFace, 'head');        // face azul y 1,25..1,55, z -0,25..-0,15 (ov crânio z -0,22..0,18 = -0,15 - (-0,22) = 0,07 EXATO, frente face -0,25!)
    // Olhos amarelos oblíquos pequenos na face azul + sobrancelhas finas escuras:
    h.pair(0.09, 1.42, -0.22, 0.09, 0.06, 0.10, olho, 'head');        // olhos y 1,39..1,45, z -0,28..-0,20 (ov face -0,25 = -0,20 - (-0,25) = 0,05... olho `z=-0.22 d=0.10` → -0,27..-0,17: ov face (-0,25..-0,15) = -0,17 - (-0,25) = 0,08 EXATO, frente olho -0,27 < face -0,25!)
    // Focinho azul-claro saliente abaixo dos olhos (y 1,28..1,36):
    h.box(0, 1.32, -0.25, 0.16, 0.10, 0.12, azulClaro, 'head');       // focinho (y 1,27..1,37 — olho mín 1,39 → NÃO corta olhos! z -0,31..-0,19: ov face -0,25 = -0,19 - (-0,25) = 0,06 EXATO, frente focinho -0,31!)

    // Faixa/nó rosa-magenta na testa (a corrente de cabelo rosa característica do Munkidori — acima dos olhos em y ≥ 1,49!):
    h.box(0, 1.53, -0.21, 0.44, 0.10, 0.10, rosaBand, 'head');        // faixa rosa testa (y 1,48..1,58 — olho vai até 1,45 → LIVRE! Z -0,26..-0,16: ov crânio (-0,22) = -0,16 - (-0,22) = 0,06 EXATO e ov face (-0,25) = 0,09 EXATO! Frente faixa -0,26 > olho -0,27, e disjuntos em Y mesmo assim!)
    h.pair(0.20, 1.56, -0.18, 0.18, 0.18, 0.16, rosaBand, 'head');
    h.pair(0.23, 1.61, -0.16, 0.10, 0.12, 0.12, rosaEsc, 'head');

    // Tufo de cabelo preto pontudo subindo no topo (maxY = 1,70 EXATO!):
    h.box(0, 1.63, 0.0, 0.22, 0.14, 0.22, preto, 'head');             // y 1,57..1,71 — ajusto para maxY = 1,70: `cy=1.63 h=0.14` → y 1,56..1,70: ov crânio (até 1,62) Y = 0,06 EXATO!
  },
};

export const ART_B32: Readonly<Record<number, SpeciesArt>> = {
  // #1012 Poltchageist — pote de chá matcha escuro com rosto creme de olhos oval vazados,
  // três pontos na testa, tampa creme, respingos de matcha e pá de bambu encostada.
  1012: {
    build(h) {
      const jar = '#303030';
      const jarDark = '#202020';
      const cream = '#f0f0e0';
      const lidCream = '#d0d0c0';
      const matcha = '#60a060';
      const bamboo = '#d0c890';

      h.box(0, 0.09, 0.02, 0.64, 0.18, 0.60, jar, 'body');
      h.box(0, 0.46, 0.02, 0.80, 0.80, 0.74, jar, 'body');
      h.box(0, 0.71, 0.02, 0.70, 0.14, 0.66, jarDark, 'body');

      h.box(0, 0.94, 0.02, 0.58, 0.14, 0.54, lidCream, 'head');
      h.box(0, 1.06, 0.02, 0.28, 0.20, 0.26, cream, 'head');

      h.box(0, 0.44, -0.32, 0.70, 0.62, 0.14, cream, 'head');
      h.box(0, 0.74, -0.31, 0.34, 0.20, 0.14, cream, 'head');

      h.pair(0.18, 0.47, -0.38, 0.15, 0.28, 0.12, jarDark, 'head');
      h.pair(0.18, 0.47, -0.43, 0.06, 0.17, 0.12, cream, 'head');
      h.pair(0.07, 0.77, -0.37, 0.06, 0.06, 0.12, jarDark, 'head');
      h.box(0, 0.69, -0.37, 0.06, 0.06, 0.12, jarDark, 'head');

      h.box(0, 0.25, -0.39, 0.10, 0.05, 0.12, jarDark, 'head');
      h.pair(0.055, 0.265, -0.39, 0.05, 0.05, 0.12, jarDark, 'head');

      h.box(-0.28, 0.80, -0.30, 0.22, 0.16, 0.20, matcha, 'body');
      h.box(-0.32, 0.68, -0.35, 0.08, 0.18, 0.12, matcha, 'body');
      h.box(-0.40, 0.06, -0.18, 0.16, 0.12, 0.22, matcha, 'body');
      h.box(-0.44, 0.05, -0.27, 0.08, 0.10, 0.10, matcha, 'body');

      h.box(0.37, 0.22, -0.08, 0.12, 0.28, 0.12, bamboo, 'body');
      h.box(0.40, 0.44, -0.08, 0.12, 0.28, 0.12, bamboo, 'body');
      h.box(0.42, 0.66, -0.08, 0.12, 0.28, 0.12, bamboo, 'body');
    },
  },

  // #1013 Sinistcha — tigela matchawan escura com painel creme de olhos vazados e borda escura,
  // espírito verde-matcha com olhos amarelados, braços verdes finos pendendo e batedor de bambu (chasen).
  1013: {
    build(h) {
      const dark = '#303030';
      const rim = '#202020';
      const cream = '#d0d0c0';
      const matcha = '#60a060';
      const matchaDark = '#508050';
      const eyeCream = '#e8e0a0';
      const bamboo = '#d0c890';
      const bambooTip = '#c0c080';

      h.box(0, 0.08, 0.02, 0.80, 0.16, 0.70, rim, 'body');
      h.pair(0.24, 0.05, -0.24, 0.14, 0.10, 0.20, matcha, 'body');
      h.box(0, 0.30, 0.02, 1.12, 0.44, 0.96, dark, 'body');
      h.box(0, 0.62, 0.02, 1.28, 0.44, 1.08, dark, 'body');
      h.box(0, 0.85, 0.02, 1.39, 0.12, 1.16, rim, 'body');

      h.box(0.10, 0.50, -0.50, 1.00, 0.62, 0.16, cream, 'body');
      h.box(-0.10, 0.52, -0.57, 0.24, 0.40, 0.12, rim, 'body');
      h.box(-0.10, 0.52, -0.62, 0.12, 0.28, 0.12, cream, 'body');
      h.box(0.32, 0.52, -0.57, 0.22, 0.38, 0.12, rim, 'body');
      h.box(0.32, 0.52, -0.62, 0.10, 0.26, 0.12, cream, 'body');
      h.box(0.12, 0.28, -0.57, 0.56, 0.06, 0.12, rim, 'body');

      h.box(0, 1.12, 0.02, 0.68, 0.52, 0.62, matcha, 'body');
      h.box(0, 1.36, 0.0, 0.56, 0.20, 0.54, matcha, 'head');
      h.pair(0.14, 1.16, -0.28, 0.16, 0.20, 0.12, eyeCream, 'head');
      h.pair(0.14, 1.16, -0.33, 0.07, 0.11, 0.12, rim, 'head');
      h.box(0, 1.01, -0.28, 0.12, 0.04, 0.12, rim, 'head');

      h.pair(0.28, 1.06, -0.26, 0.10, 0.44, 0.14, matchaDark, 'body');
      h.box(-0.20, 0.96, -0.36, 0.08, 0.40, 0.14, matcha, 'body');
      h.box(-0.38, 0.90, -0.44, 0.10, 0.42, 0.14, matcha, 'body');
      h.box(-0.38, 0.70, -0.48, 0.14, 0.12, 0.16, matcha, 'body');

      h.box(0, 1.46, 0.0, 0.48, 0.20, 0.46, bambooTip, 'head');
      h.box(0, 1.54, 0.0, 0.34, 0.06, 0.34, rim, 'head');
      h.box(0, 1.63, 0.0, 0.28, 0.22, 0.28, bamboo, 'head');
      h.box(0, 1.72, 0.0, 0.30, 0.10, 0.30, bambooTip, 'head');
    },
  },

  // #1014 Okidogi — cão bípede musculoso preto/carvão com juba verde no peito, cabelo verde nas pernas e pés,
  // marcações rosas nos olhos amarelos, presas brancas, manilha rosa no punho e corrente rosa subindo atrás do ombro.
  1014: {
    build(h) {
      const fur = '#303030';
      const dark = '#202020';
      const green = '#609030';
      const greenHi = '#78b040';
      const pink = '#c04090';
      const eyeYellow = '#e0d848';
      const fang = '#f0f0e0';

      h.pair(0.27, 0.09, -0.08, 0.34, 0.18, 0.46, green, 'limb');
      h.pair(0.26, 0.31, 0.0, 0.28, 0.36, 0.30, green, 'limb');
      h.pair(0.25, 0.58, 0.02, 0.32, 0.34, 0.34, fur, 'limb');

      h.box(0, 1.10, 0.02, 0.82, 0.84, 0.50, fur, 'body');
      h.box(0, 0.80, -0.02, 0.86, 0.16, 0.54, green, 'body');
      h.box(0, 1.20, -0.23, 0.40, 0.32, 0.12, greenHi, 'body');

      h.pair(0.62, 1.38, 0.04, 0.52, 0.38, 0.54, fur, 'body');

      h.box(-0.64, 1.06, -0.06, 0.28, 0.52, 0.34, fur, 'body');
      h.box(-0.68, 0.80, -0.12, 0.28, 0.12, 0.34, pink, 'body');
      h.box(-0.68, 0.70, -0.12, 0.24, 0.18, 0.26, green, 'body');

      h.box(0.64, 1.08, -0.02, 0.28, 0.50, 0.34, fur, 'body');
      h.box(0.68, 0.76, -0.08, 0.28, 0.24, 0.30, green, 'body');

      h.box(0, 1.74, -0.02, 0.56, 0.56, 0.50, fur, 'head');
      h.pair(0.22, 2.12, -0.02, 0.14, 0.32, 0.16, dark, 'head');
      h.pair(0.15, 1.84, -0.26, 0.18, 0.15, 0.12, pink, 'head');
      h.pair(0.14, 1.83, -0.31, 0.11, 0.09, 0.12, eyeYellow, 'head');
      h.box(0, 1.64, -0.30, 0.40, 0.20, 0.22, dark, 'head');
      h.pair(0.12, 1.61, -0.40, 0.06, 0.09, 0.10, fang, 'head');

      h.box(0.28, 1.50, 0.24, 0.24, 0.24, 0.16, pink, 'body');
      h.box(0.44, 1.64, 0.24, 0.24, 0.24, 0.16, pink, 'body');
      h.box(0.60, 1.78, 0.24, 0.24, 0.24, 0.16, pink, 'body');
      h.box(0.76, 1.92, 0.24, 0.24, 0.24, 0.16, pink, 'body');
    },
  },

  // #1015 Munkidori — macaco psíquico magro e preto de braços compridos (um erguido à corrente rosa),
  // cara azul-pervinca com olhos amarelos, marca azul em V no peito, banda/corrente rosa na testa e topete preto.
  1015: {
    build(h) {
      const fur = '#303030';
      const dark = '#202020';
      const blue = '#90b0e0';
      const pink = '#c04090';
      const yellow = '#f0e048';
      const pupil = '#101010';

      h.pair(0.18, 0.05, -0.06, 0.22, 0.10, 0.32, blue, 'limb');
      h.pair(0.17, 0.22, 0.0, 0.18, 0.34, 0.20, fur, 'limb');
      h.pair(0.16, 0.46, 0.02, 0.22, 0.24, 0.24, fur, 'limb');

      h.box(0, 0.80, 0.02, 0.52, 0.56, 0.32, fur, 'body');
      h.box(0, 0.90, -0.13, 0.24, 0.24, 0.12, blue, 'body');

      h.box(-0.32, 0.88, 0.0, 0.22, 0.46, 0.22, fur, 'body');
      h.box(-0.48, 0.60, -0.04, 0.22, 0.32, 0.22, fur, 'body');
      h.box(-0.54, 0.43, -0.06, 0.17, 0.14, 0.20, blue, 'body');

      h.box(0.33, 1.02, 0.0, 0.24, 0.22, 0.22, fur, 'body');
      h.box(0.51, 1.14, 0.0, 0.23, 0.24, 0.22, fur, 'body');
      h.box(0.46, 1.34, -0.02, 0.18, 0.30, 0.20, fur, 'body');
      h.box(0.42, 1.50, -0.04, 0.16, 0.12, 0.16, blue, 'body');

      h.box(0, 1.21, 0.0, 0.38, 0.36, 0.34, fur, 'head');
      h.pair(0.21, 1.24, 0.02, 0.14, 0.34, 0.30, dark, 'head');
      h.box(0, 1.43, 0.02, 0.32, 0.20, 0.28, fur, 'head');
      h.box(0, 1.59, 0.02, 0.12, 0.22, 0.16, dark, 'head');
      h.box(0, 1.20, -0.16, 0.30, 0.28, 0.12, blue, 'head');
      h.box(0, 1.09, -0.20, 0.22, 0.12, 0.12, blue, 'head');

      h.pair(0.075, 1.25, -0.21, 0.10, 0.09, 0.12, yellow, 'head');
      h.pair(0.075, 1.24, -0.26, 0.05, 0.06, 0.10, pupil, 'head');

      h.box(0, 1.37, -0.18, 0.44, 0.10, 0.16, pink, 'body');
      h.box(0.30, 1.44, -0.06, 0.16, 0.18, 0.16, pink, 'body');
      h.box(0.30, 1.55, -0.06, 0.16, 0.14, 0.16, pink, 'body');
    },
  },
};
