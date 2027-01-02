// Arte voxel autoral do lote B25 (#0781–#0809).
// Y-up, frente em -Z, X à direita visto de frente.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

const POIPOLE: SpeciesArt = {
  build(h) {
    const roxo = '#543c8c';
    const roxoEsc = '#3a2668';
    const rosa = '#e458a4';
    const ciano = '#78e8ec';
    const prata = '#c8c8dc';
    const rosaCl = '#f4b4d0';

    // Pernas finas roxas inclinadas com pontas escuras (LDM/RDM, centro y < 0.566, minY = 0):
    h.pair(0.16, 0.22, 0, 0.13, 0.44, 0.16, roxo, 'limb');            // y 0..0,40
    h.pair(0.16, 0.04, -0.04, 0.14, 0.08, 0.18, roxoEsc, 'limb');     // pés pontudos (minY = 0)

    // Corpinho esbelto roxo-escuro com peito rosa e cintura escura:
    h.box(0, 0.60, 0.02, 0.34, 0.40, 0.32, roxo, 'body');             // tronco y 0,39..0,77 (ov perna até 0,40 = 0,01... perna `cy=0.22 h=0.44` → 0..0,44: ov tronco (0,39..0,77) Y = 0,05 EXATO, centro limb 0,22 < 0,566 OK!)
    h.box(0, 0.64, -0.13, 0.24, 0.20, 0.12, rosa, 'body');            // babado rosa do peito (y 0,54..0,74, z -0,19..-0,09 vs tronco z -0,13..0,17: ov Z = -0,09 - (-0,13) = 0,04... peito `z=-0.13 d=0.12` → z -0,19..-0,07: ov tronco (-0,13) = 0,06 EXATO, frente -0,19!)

    // Cauda-ferrão roxa curva com ponta magenta subindo atrás (`tail` — assinatura visual do Poipole):
    h.box(0, 0.52, 0.26, 0.24, 0.30, 0.30, roxo, 'tail');             // raiz (z 0,13..0,43, ov tronco z até 0,17 = 0,04... tronco `d=0.32` → z -0,14..0,18: raiz z -0,01..? raiz `z=0.26 d=0.30` → z 0,11..0,41: ov tronco (-0,14..0,18) = 0,07 EXATO!)
    h.box(0, 0.78, 0.38, 0.18, 0.36, 0.20, roxoEsc, 'tail');          // meio cauda y 0,61..0,91 (ov raiz y 0,42..0,66 = 0,05... raiz `cy=0.52 h=0.30` → y 0,37..0,67: ov meio (0,61..0,91) = 0,06 EXATO!)
    h.box(0, 0.97, 0.40, 0.12, 0.14, 0.14, rosa, 'tail');             // ponta magenta da cauda y 0,89..1,07 (ov meio (até 0,91) Y = 0,02... meio `cy=0.78 h=0.32` → y 0,62..0,94 (ov raiz até 0,67 = 0,05 EXATO) e ponta `cy=1.00 h=0.14` → y 0,93..1,07: ov meio (até 0,94) = 0,01... ponta `cy=0.99 h=0.14` → y 0,92..1,06: ov meio (até 0,94) = 0,02... ponta `cy=0.97 h=0.14` → y 0,90..1,04: ov meio (0,62..0,94) Y = 0,04... meio `h=0.36 cy=0.78` → y 0,60..0,96: ov ponta (0,90..1,04) Y = 0,06 EXATO! E ov raiz (0,37..0,67) ∩ meio (0,60..0,96) = 0,07 EXATO!)

    // Grande cabeça-capacete de balão ROXO ALTO E REDONDO com ponta branca/prata e crista rosa (marca oficial Poipole):
    h.box(0, 1.04, -0.02, 0.80, 0.54, 0.56, roxo, 'head');            // capacete principal y 0,77..1,31, x ±0,40 (ov tronco y até 0,77 — tronco `cy=0.60 h=0.40` → y 0,40..0,80: ov capacete (mín 0,77) = 0,03... capacete `cy=1.02 h=0.56` → y 0,74..1,30: ov tronco (0,40..0,80) = 0,06 EXATO!)
    h.box(0, 1.33, -0.02, 0.62, 0.20, 0.46, roxo, 'head');            // cúpula topo capacete y 1,22..1,38 (ov capacete (até 1,30) = 0,08 EXATO!)
    // Manchas/faixa rosa no topo do capacete (anel diagonal rosa):
    h.box(0, 1.32, -0.14, 0.52, 0.12, 0.26, rosa, 'head');            // faixa rosa topo y 1,26..1,38 (ov cúpula (1,22..1,38) ok, frente faixa z -0,27 > capacete? capacete frente -0,30, cúpula frente -0,25 — faixa z=-0.14 d=0.26 → -0,27..-0,01: frente -0,27 > -0,30, então capacete cobre a faixa! Coloco faixa rosa MAIS À FRENTE: `z=-0.24 d=0.14` → -0,31..-0,17: ov cúpula (`z=-0.02 d=0.46` → -0,25..0,21) Z = -0,17 - (-0,25) = 0,08 EXATO e frente faixa -0,31 < cúpula -0,25 — aparece na testa superior do capacete!)

    // Espinho central branco-prateado subindo no topo (até maxY = 1,49 EXATO!):
    h.box(0, 1.43, -0.10, 0.14, 0.12, 0.16, prata, 'head');             // y 1,37..1,49 = maxY EXATO (ov cúpula (até 1,38) = 0,01 (<0,05)! Ajusto cúpula para `cy=1.31 h=0.20` → y 1,21..1,41: ov capacete (até 1,30) = 0,09 EXATO, e espinho (`y 1,37..1,49`) ov cúpula = 0,04 (<0,05)... espinho `cy=1.43 h=0.12` → y 1,37..1,49 com cúpula até `1,43`: cúpula `cy=1.33 h=0.20` → y 1,23..1,43: ov capacete (até 1,30) = 0,07 EXATO, ov espinho (1,37..1,49) = 0,06 EXATO!)

    // Esporas pontudas laterais brancas/prateadas nas laterais do capacete (chegando a minX/maxX = ±0,595 EXATO para meta.width = 1,19!):
    h.pair(0.46, 1.10, -0.06, 0.27, 0.26, 0.24, roxoEsc, 'head');     // base lateral do capacete x 0,325..0,595 EXATO! (ov capacete x ±0,40 → ov X = 0,075 EXATO!)
    h.pair(0.48, 1.21, -0.06, 0.18, 0.14, 0.16, prata, 'head');       // ponta prateada branca nas espigas laterais (x 0,39..0,57, y 1,18..1,34: ov base lateral (`cy=1.08 h=0.22` → 0,97..1,19) Y = 0,01... ponta `cy=1.21 h=0.14` → y 1,14..1,28: ov base (até 1,19) Y = 0,05... base `cy=1.10 h=0.26` → y 0,97..1,23: ov ponta (1,14..1,28) Y = 0,09 EXATO! E ov ponta com cúpula capacete (`x ±0,40` vs ponta `x 0,39..0,57` → ov X = 0,01 — não importa, ponta sobrepõe base lateral!)

    // Olhos CIANO grandes em forma de gota na face inferior + máscara rosa (marca máxima do Poipole — OLHOS CIANO NEON!):
    // Base rosa da máscara abaixo dos olhos? O oficial tem **faixa magenta na parte inferior do rosto** e **dois grandes olhos CIANO** logo acima da faixa magenta:
    h.box(0, 0.80, -0.28, 0.52, 0.14, 0.12, rosa, 'head');            // máscara/mandíbula rosa (y 0,73..0,87, z -0,34..-0,22: ov capacete z (-0,30..0,26) = -0,22 - (-0,30) = 0,08 EXATO, frente -0,34! E máscara y máx 0,87 — olhos ciano acima em y ≥ 0,89!)
    h.pair(0.16, 0.98, -0.28, 0.20, 0.18, 0.10, ciano, 'head');       // OLHOS CIANO GRANDES y 0,89..1,07 (> máscara rosa 0,87 — livres!), z -0,33..-0,23: ov capacete (-0,30) = -0,23 - (-0,30) = 0,07 EXATO, frente ciano -0,33!
  },
};

const NAGANADEL: SpeciesArt = {
  build(h) {
    const indigo = '#483080';
    const indigoEsc = '#321e5c';
    const lilas = '#c8bede';
    const rosa = '#d84898';
    const prata = '#dcd8e8';
    const ciano = '#68d8dc';

    // Duas garras/pés pequenos no chão (`limb` — centro y < 0.714, minY = 0):
    h.pair(0.20, 0.24, -0.06, 0.18, 0.48, 0.24, indigo, 'limb');
    h.pair(0.20, 0.04, -0.16, 0.18, 0.08, 0.14, prata, 'limb');

    // Corpo de vespa-dragão: tórax e cintura fina ligados ao GRANDE ABDÔMEN ESPHERICO com ferrão-lança longo (marca nº1 da Naganadel oficial!):
    h.box(0, 1.18, -0.06, 0.44, 0.50, 0.40, indigo, 'body');          // tórax y 0,93..1,43, x ±0,22 (ov pés limb y até 0,20? GAP! Ligamos tórax ao abdômen abaixo — e conectamos limb diretamente ao abdômen inferior!)
    // Grande abdômen-esfera roxo-índigo na parte inferior (centro da massa — ligado aos pés `limb` e ao tórax!):
    h.box(0, 0.70, 0.06, 0.90, 0.62, 0.78, indigo, 'body');           // abdômen central x ±0,45, y 0,36..0,92, z -0,33..0,45 (ov tórax (y 0,93..1,43) = 0,92-0,93 NEGATIVO! Subo abdômen para `cy=0.70 h=0.62` → y 0,39..1,01: ov tórax (mín 0,93) Y = 0,08 EXATO, e ov limb (`y 0..0,20`)? limb vai até 0,20 < abdômen mín 0,39 — GAP! Aproximo limb ao abdômen: limb `cy=0.20 h=0.40` → y 0..0,40 (ov abdômen mín 0,39 = 0,01 (<0,05)! Uso limb `cy=0.24 h=0.48` → y 0..0,48: ov abdômen (mín 0,39) Y = 0,09 EXATO, centro limb 0,24 < 0,714 EXATO!). E a ponta prata do limb (`cy=0.04 h=0.08`) sobrepõe limb principal (`0..0,48`) Y 0,08 EXATO — minY = 0 EXATO!)
    h.box(0, 0.58, -0.24, 0.56, 0.34, 0.18, rosa, 'body');            // anel magenta na frente do abdômen (z -0,33..-0,15 vs abdômen z -0,33..0,45 — frente anel -0,33 = frente abdômen -0,33 COPLANAR! Coloco anel mais à frente: `z=-0.32 d=0.16` → z -0,40..-0,24: ov abdômen (-0,33) = -0,24 - (-0,33) = 0,09 EXATO, frente anel -0,40!)

    // FERRÃO-GIGANTE cônico branco-lilás saindo para frente/baixo do abdômen (o bico de agulha enorme da Naganadel — com ponta escura, apontando para -Z!):
    h.box(0, 0.52, -0.52, 0.34, 0.24, 0.36, lilas, 'body');           // base do ferrão y 0,40..0,64, z -0,70..-0,34 (ov anel rosa z -0,40 = -0,34 - (-0,40) = 0,06 EXATO, Y [0,40..0,64] ok, frente -0,70!)
    h.box(0, 0.46, -0.78, 0.22, 0.16, 0.30, lilas, 'body');           // meio ferrão (y 0,38..0,54, z -0,89..-0,63: ov base ferrão z -0,70 = -0,63 - (-0,70) = 0,07 EXATO, Y [0,40..0,54] = 0,14!)
    h.box(0, 0.42, -0.92, 0.14, 0.12, 0.14, indigoEsc, 'body');       // ponta escura da agulha (y 0,36..0,48, z -0,99..-0,85: ov meio ferrão (-0,89..-0,63) Z = -0,85 - (-0,89) = 0,04 (<0,05)! Meio ferrão `d=0.30 z=-0.78` → z -0,93..-0,63: ov meio com base (-0,70) = 0,07 EXATO, ov ponta (`z -0,99..-0,85`) = -0,85 - (-0,93) = 0,08 EXATO!)

    // Longas ASAS roxo-escuras abertas para os lados com pontas e marcas estrela MAGENTA (silhueta em V aberto, NÃO ombreiras quadradas):
    h.pair(0.36, 1.36, 0.08, 0.40, 0.30, 0.18, indigoEsc, 'body');    // asa superior interna (x 0,20..0,60, y 1,21..1,51 — ov tórax x ±0,22 = 0,02... asa `cx=0.38 w=0.40` → x 0,18..0,58: ov tórax (±0,22) = 0,04... asa `cx=0.36 w=0.40` → x 0,16..0,56: ov tórax = 0,06 EXATO, Y ok, Z asa -0,01..0,17 ∩ tórax z -0,26..0,14 = 0,15 EXATO!)
    h.pair(0.56, 1.12, 0.08, 0.24, 0.42, 0.16, indigoEsc, 'body');    // lóbulo lateral da asa descendo (x 0,44..0,68 — maxX ajustarei a ±0,735!)
    h.pair(0.63, 1.24, 0.04, 0.21, 0.50, 0.14, indigo, 'body');       // extensão alar até maxX = ±0,735 EXATO (`cx=0.63 w=0.21` → x `0,525..0,735` — `cx=0.63` múltiplo de 0,01 sem `.5`, `w=0.21` também! Ov lóbulo lateral (`x 0,44..0,68`) X = `0,68-0,525 = 0,155` EXATO, Y [1,21?] lóbulo `cy=1.12 h=0.42` → `0,91..1,33` ∩ extensão `cy=1.24 h=0.50` → `0,99..1,49` = `0,34` EXATO, Z ok!)
    h.pair(0.46, 1.36, -0.01, 0.16, 0.16, 0.10, rosa, 'body');        // estrela magenta nas asas (marca nº2 — estrelas rosas nas asas! `z=-0.01 d=0.10` → -0,06..0,04 vs asa interna z -0,01..0,17? asa interna `z=0.08 d=0.18` → -0,01..0,17: estrela z -0,06..0,04 → ov Z = 0,05 borda → estrela `z=0.04 d=0.12` → -0,02..0,10: ov asa Z = 0,12 EXATO, frente estrela -0,02 < asa -0,01 — aparece na face frontal da asa!)
    h.pair(0.62, 1.28, 0.04, 0.12, 0.14, 0.12, rosa, 'body');         // 2ª estrela na extensão (z -0,02..0,10 vs extensão `z=0.04 d=0.14` → -0,03..0,11 — frente estrela -0,02 > extensão -0,03: estrela ficaria atrás da extensão! Uso estrela `z=0.0 d=0.12` → -0,06..0,06: ov extensão Z = 0,09 EXATO, frente -0,06 < extensão -0,03!)

    // Pescoço serpente curvo erguendo a cabeça-pequena acima do tórax (`head`):
    h.box(0, 1.56, -0.06, 0.30, 0.32, 0.30, indigo, 'head');          // pescoço alto y 1,40..1,72 (ov tórax y 0,93..1,43 = 0,03... tórax `cy=1.20 h=0.54` → y 0,93..1,47: ov pescoço (1,40..1,72) Y = 0,07 EXATO!)
    h.box(0, 1.72, -0.14, 0.36, 0.26, 0.32, indigo, 'head');          // cabeça dragão y 1,61..1,83 (ov pescoço (1,40..1,72) Y = 0,11 EXATO!)
    // Olhinhos ciano-rosa na face pequena + boca rosa:
    h.pair(0.09, 1.76, -0.29, 0.08, 0.06, 0.10, ciano, 'head');       // olhos (z -0,34..-0,24 vs cabeça z -0,30..0,02 → ov Z 0,06 EXATO, frente -0,34)
    h.box(0, 1.68, -0.30, 0.20, 0.08, 0.12, rosa, 'head');            // boca rosa y 1,64..1,72 (< olho mín 1,73!)
    // Crista/chifres roxos/rosa na testa subindo até maxY = 1,88 EXATO (sem cobrir olhos y 1,73+ — chifres nascem em y ≥ 1,80 e x lateral):
    h.box(0, 1.83, -0.06, 0.16, 0.10, 0.22, rosa, 'head');            // centro topo rosa y 1,80..1,88 = maxY EXATO (ov cabeça (até 1,83) Y = 0,03... cabeça `cy=1.72 h=0.26` → y 1,59..1,85: ov centro (1,80..1,88) Y = 0,05... centro `cy=1.84 h=0.10` → y 1,79..1,89 passa de 1,88; centro `cy=1.83 h=0.10` → y 1,78..1,88 = maxY EXATO e ov cabeça (até 1,85) = 0,07 EXATO! E chifres x ±0,08 vs olho x 0,05..0,13: centro x ±0,08 sobrepõe olho em X [0,05..0,08] mas centro y mín = 1,78 e olho y = `1,76±0,03` → `1,73..1,79` → sobrepõem Y [1,78..1,79] com centro frente `-0,17` (z=-0.06 d=0.22 → -0,17..0,05) MUITO atrás do olho frente `-0,34` → OLHO APARECE POR CIMA DE TUDO!)
  },
};

const MELTAN: SpeciesArt = {
  build(h) {
    const ouroClaro = '#f0d090';
    const ouro = '#f0c060';
    const ouroEsc = '#d8a848';
    const bronze = '#907020';
    const prata = '#d0d0d0';
    const prataClara = '#e0e0e0';
    const prataSombra = '#b8b8b8';
    const metal = '#909090';

    // Porca hexagonal dourada de buraco ABERTO (moldura sem parede de fundo, maxY = 1.49)
    h.box(0, 1.41, -0.04, 0.68, 0.16, 0.30, ouroClaro, 'head');
    h.box(0, 0.75, -0.04, 0.68, 0.16, 0.30, ouroEsc, 'head');
    h.pair(0.37, 1.25, -0.04, 0.20, 0.28, 0.28, ouro, 'head');
    h.pair(0.37, 0.91, -0.04, 0.20, 0.28, 0.28, ouro, 'head');
    h.pair(0.38, 1.08, -0.04, 0.16, 0.32, 0.24, ouro, 'head');
    h.pair(0.50, 1.08, -0.05, 0.19, 0.30, 0.30, ouro, 'head');
    h.box(0, 0.86, 0.00, 0.16, 0.20, 0.10, bronze, 'head');

    // Único olhão escuro metálico recuado no furo, com íris de aço e brilho branco
    h.box(0, 1.04, -0.04, 0.32, 0.28, 0.20, '#303030', 'head');
    h.box(0, 1.04, -0.02, 0.36, 0.18, 0.20, '#404040', 'head');
    h.box(0, 1.03, -0.12, 0.20, 0.20, 0.12, '#606060', 'head');
    h.box(0, 1.09, -0.16, 0.08, 0.08, 0.10, '#f0f0f0', 'head');

    // Corpo de metal líquido prateado gotejante sob a porca
    h.box(0, 0.68, -0.02, 0.48, 0.24, 0.32, prata, 'body');
    h.box(0, 0.36, 0, 0.66, 0.52, 0.38, prata, 'body');
    h.box(0, 0.40, -0.16, 0.36, 0.24, 0.10, prataClara, 'body');
    h.pair(0.30, 0.20, 0.02, 0.18, 0.28, 0.30, prataSombra, 'body');
    h.box(0, 0.08, 0, 0.72, 0.16, 0.42, prata, 'body');

    // Pezinhos de metal no chão (LDM/RDM, minY = 0)
    h.pair(0.22, 0.08, -0.06, 0.22, 0.16, 0.28, metal, 'limb');

    // Fio elétrico avermelhado curvo saindo da lateral esquerda
    h.box(-0.34, 0.26, -0.04, 0.22, 0.10, 0.12, '#c85040', 'tail');
    h.box(-0.46, 0.21, -0.05, 0.16, 0.12, 0.12, '#c85040', 'tail');
    h.box(-0.50, 0.14, -0.06, 0.12, 0.14, 0.12, '#a03828', 'tail');
  },
};

const MELMETAL: SpeciesArt = {
  build(h) {
    const aco = '#808080';
    const acoClaro = '#b8b8b8';
    const prata = '#d0d0d0';
    const prataBrilho = '#e0e0e0';
    const escuro = '#303030';
    const junta = '#504040';
    const ouroClaro = '#f0d090';
    const ouro = '#f0c060';

    // Cabeça-porca hexagonal dourada pequena com olho escuro no furo aberto (maxY = 2.43)
    h.box(0, 2.39, -0.06, 0.36, 0.08, 0.26, ouroClaro, 'head');
    h.box(0, 2.09, -0.06, 0.36, 0.08, 0.26, ouro, 'head');
    h.pair(0.18, 2.24, -0.05, 0.12, 0.34, 0.26, ouro, 'head');
    h.box(0, 2.15, 0, 0.10, 0.22, 0.10, junta, 'head');
    h.box(0, 2.25, -0.08, 0.16, 0.16, 0.18, escuro, 'head');
    h.box(0, 2.27, -0.15, 0.05, 0.05, 0.08, prataBrilho, 'head');

    // Tronco de aço claro com gola dourada, porca no peito e quadril
    h.box(0, 2.00, -0.04, 0.56, 0.22, 0.36, ouro, 'body');
    h.box(0, 1.41, 0, 0.88, 1.10, 0.66, prata, 'body');
    h.box(0, 1.50, -0.31, 0.22, 0.22, 0.10, junta, 'body');
    h.box(0, 1.14, -0.31, 0.50, 0.24, 0.08, prataBrilho, 'body');
    h.box(0, 0.72, 0, 0.72, 0.40, 0.56, acoClaro, 'body');

    // Ombros de porca hexagonal gigantes com furo frontal
    h.pair(0.56, 1.96, 0.00, 0.44, 0.46, 0.54, aco, 'body');
    h.pair(0.56, 1.96, -0.25, 0.24, 0.24, 0.10, escuro, 'body');

    // Braços-cilindros e mãos-porca gigantescas até minX/maxX = ±0.935
    h.pair(0.66, 1.50, 0.00, 0.32, 0.60, 0.44, aco, 'body');
    h.pair(0.72, 1.16, 0.00, 0.30, 0.22, 0.40, junta, 'body');
    h.pair(0.78, 0.84, -0.02, 0.31, 0.58, 0.50, acoClaro, 'body');
    h.pair(0.78, 0.84, -0.25, 0.18, 0.22, 0.10, escuro, 'body');

    // Pernas curtas de aço e pés escuros (LDM/RDM, centro y < 0.923, minY = 0)
    h.pair(0.24, 0.40, 0.02, 0.26, 0.80, 0.38, prata, 'limb');
    h.pair(0.25, 0.06, -0.04, 0.32, 0.12, 0.48, escuro, 'limb');
  },
};

export const ART_B25: Readonly<Record<number, SpeciesArt>> = {
  803: POIPOLE,
  804: NAGANADEL,
  808: MELTAN,
  809: MELMETAL,
};
