// Arte voxel autoral do lote B11 (#0320–#0353).
// Y para cima, frente em -Z. As caixas descrevem proporções; o porte vem do catálogo.

import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #322 Numel — camelozinho amarelo-ouro de manto verde no dorso e mufla creme saliente.
const NUMEL: SpeciesArt = {
  build(h) {
    const pele = '#f2d275';
    const peleClara = '#f7dc8c';
    const creme = '#f6e8b8';
    const verde = '#6cb868';
    const anel = '#8a5a34';
    const olho = '#26201c';
    const boca = '#9c6860';

    h.pair(0.24, 0.22, -0.11, 0.18, 0.44, 0.26, pele, 'limb');
    h.pair(0.24, 0.22, 0.11, 0.18, 0.44, 0.26, pele, 'limb');

    h.box(0, 0.58, 0.08, 0.95, 0.44, 0.62, pele, 'body');
    h.box(0, 0.78, 0.12, 0.58, 0.30, 0.54, peleClara, 'body');
    h.box(0, 0.90, 0.14, 0.62, 0.16, 0.50, verde, 'body');

    h.box(0, 0.52, 0.44, 0.16, 0.16, 0.20, pele, 'tail');

    // Cabeça lisa amarela e mufla creme REDONDA PEQUENA (não bloco gigante que leu como sapo!):
    h.box(0, 0.80, -0.22, 0.44, 0.38, 0.30, pele, 'head');
    h.box(0, 0.95, -0.22, 0.56, 0.34, 0.34, peleClara, 'head');     // crânio alto e redondo y 0,78..1,18
    h.pair(0.26, 1.08, -0.20, 0.18, 0.14, 0.22, pele, 'head');      // orelhinhas redondas douradas x 0,19..0,37, y 1,08..1,24
    // Mufla creme arredondada compacta (duas caixas de sobreposição formando oval horizontal, com sorriso curvo abaixo):
    h.box(0, 0.82, -0.42, 0.32, 0.16, 0.16, creme, 'head');         // mufla central x ±0,16, y 0,74..0,90, frente -0,50
    h.box(0, 0.84, -0.48, 0.24, 0.12, 0.14, creme, 'head');         // ponta da mufla x ±0,12, y 0,78..0,90, frente -0,53 (mufla projetada)
    // Olhos grandes de anel marrom NAS LATERAIS da cabeça (não escondidos pela mufla — olhos x=±0,22 acima da mufla!):
    h.pair(0.20, 1.02, -0.37, 0.12, 0.15, 0.08, anel, 'head');      // anel marrom x 0,14..0,26, y 0,945..1,095 (z -0,41..-0,33)
    h.pair(0.20, 1.02, -0.39, 0.075, 0.10, 0.08, olho, 'head');     // olho preto interior (z -0,43..-0,37)
    // Bocinha pequena fina visível no centro da mufla:
    h.box(0, 0.80, -0.53, 0.10, 0.025, 0.08, boca, 'head');
  },
};

// #323 Camerupt — camelo salmão-terracota com duas corcovas vulcânicas e anéis azuis.
const CAMERUPT: SpeciesArt = {
  build(h) {
    const pele = '#d98068';
    const peleEsc = '#c46c55';
    const focinho = '#9e5c4c';
    const pedra = '#aba59e';
    const pedraEsc = '#8f8a86';
    const lava = '#e05538';
    const azul = '#4aaad0';
    const chama = '#d9683c';
    const branco = '#f4f0e8';
    const olho = '#222024';

    h.pair(0.34, 0.28, -0.20, 0.28, 0.56, 0.34, pele, 'limb');
    h.pair(0.34, 0.28, 0.08, 0.28, 0.56, 0.34, pele, 'limb');

    h.box(0, 0.70, 0.02, 1.08, 0.68, 1.02, pele, 'body');
    h.box(0, 0.78, -0.40, 0.66, 0.44, 0.30, pele, 'body');

    for (const zc of [-0.02, 0.32]) {
      h.box(0, 1.05, zc, 0.72, 0.22, 0.42, pedraEsc, 'body');
      h.box(0, 1.32, zc, 0.44, 0.44, 0.30, pedra, 'body');
      h.box(0, 1.55, zc, 0.36, 0.14, 0.22, lava, 'body');
    }

    // Anéis azuis BAIXOS nos flancos (o traço azul do Camerupt sem parecer juba de Entei — y máximo 0,75, bem abaixo da cabeça!):
    for (const zr of [-0.18, 0.08, 0.30]) {
      h.pair(0.57, 0.56, zr, 0.15, 0.26, 0.15, azul, 'body');
    }

    h.box(0, 0.70, 0.58, 0.18, 0.20, 0.24, peleEsc, 'tail');

    // Cabeça baixa marrom-coral com focinho rosa-escuro de camelo (menos focinho branco de urso!), olhos pequenos e penachos curtos escuros laterais:
    h.box(0, 0.96, -0.62, 0.56, 0.42, 0.40, pele, 'head');
    h.box(0, 0.84, -0.84, 0.44, 0.24, 0.28, focinho, 'head');        // focinho vermelho-escuro projetado (y 0,72..0,96)
    h.pair(0.16, 1.04, -0.80, 0.10, 0.11, 0.10, branco, 'head');     // olhos pequenos acima do focinho (y 0,985..1,095)
    h.pair(0.16, 1.04, -0.84, 0.05, 0.07, 0.06, olho, 'head');
    h.pair(0.30, 1.20, -0.58, 0.16, 0.24, 0.20, chama, 'head');      // orelhas/penachos laterais marrom-chama (não coroa central alta!)
    h.box(0, 1.20, -0.62, 0.24, 0.14, 0.20, chama, 'head');          // pequeno tufo central baixo
  },
};

// #325 Spoink — porquinho cinza-prata esférico com grande pérola rosa e mola helicoidal.
const SPOINK: SpeciesArt = {
  build(h) {
    const pele = '#9a9aa0';
    const peleSombra = '#888890';
    const orelha = '#767680';
    const focinho = '#84818c';
    const mola = '#55555e';
    const molaEsc = '#484850';
    const perola = '#f4a8bc';
    const perolaClara = '#ffc2d2';
    const bochecha = '#f2b4c4';
    const olho = '#1c1c20';
    const brilho = '#ffffff';

    // Corpo esférico cinza (peito mais largo, base afinando para a mola).
    h.box(0, 0.48, 0.02, 0.64, 0.24, 0.56, peleSombra, 'body');
    h.box(0, 0.65, 0.02, 0.90, 0.32, 0.76, pele, 'body');
    h.pair(0.445, 0.62, -0.04, 0.12, 0.14, 0.22, pele, 'body');
    h.box(0, 0.80, 0.02, 0.74, 0.20, 0.64, pele, 'body');
    h.box(0, 0.21, 0.01, 0.14, 0.42, 0.16, molaEsc, 'body');

    // Mola helicoidal: três espiras largas com vãos livres ao redor da haste central.
    for (const ym of [0.41, 0.27, 0.13]) {
      h.pair(0.11, ym, -0.02, 0.20, 0.08, 0.28, mola, 'limb');
    }
    h.pair(0.11, 0.04, -0.02, 0.20, 0.08, 0.28, mola, 'limb');

    // Topo da cabeça fundido ao corpo, orelhas caídas e a ENORME pérola rosa (maxY = 1,23).
    h.box(0, 0.86, 0.02, 0.64, 0.22, 0.58, pele, 'head');
    h.box(0, 0.95, 0.02, 0.38, 0.08, 0.36, pele, 'head');
    h.pair(0.30, 0.92, 0.02, 0.16, 0.12, 0.20, orelha, 'head');
    h.box(0, 0.99, 0.02, 0.22, 0.08, 0.22, perola, 'head');
    h.box(0, 1.07, 0.02, 0.46, 0.22, 0.46, perola, 'head');
    h.box(0, 1.18, 0.02, 0.32, 0.10, 0.32, perolaClara, 'head');
    h.box(-0.11, 1.11, -0.19, 0.10, 0.10, 0.08, brilho, 'head');

    // Rosto: focinho arroxeado saliente com duas narinas, olhinhos pretos e bochechas rosas.
    h.box(0, 0.80, -0.32, 0.30, 0.18, 0.24, focinho, 'head');
    h.pair(0.07, 0.81, -0.42, 0.06, 0.08, 0.08, olho, 'head');
    h.pair(0.14, 0.93, -0.25, 0.08, 0.08, 0.10, olho, 'head');
    h.pair(0.25, 0.83, -0.26, 0.10, 0.06, 0.10, bochecha, 'head');
  },
};

// #326 Grumpig — porco psíquico bípede lilás e antracite, pérolas pretas e cauda espiral rosa.
const GRUMPIG: SpeciesArt = {
  build(h) {
    const lilas = '#cfaed2';
    const escuro = '#4c4c52';
    const perola = '#232328';
    const focinho = '#efa0b6';
    const cauda = '#efaec6';
    const olhoAm = '#f4c838';
    const pupila = '#1e1e24';

    h.box(0, 0.68, 0.04, 0.80, 0.40, 0.58, escuro, 'body');
    h.box(0, 0.96, -0.04, 0.56, 0.44, 0.50, lilas, 'body');

    h.pair(0.45, 0.94, -0.02, 0.32, 0.24, 0.32, escuro, 'body');
    h.pair(0.55, 0.88, -0.22, 0.21, 0.18, 0.22, lilas, 'body');

    h.pair(0.26, 0.29, 0.02, 0.28, 0.58, 0.36, escuro, 'limb');
    h.pair(0.27, 0.06, -0.06, 0.30, 0.12, 0.44, lilas, 'limb');

    h.box(0.24, 0.80, 0.34, 0.26, 0.16, 0.22, cauda, 'tail');
    h.box(0.42, 0.96, 0.38, 0.24, 0.32, 0.18, cauda, 'tail');
    h.box(0.34, 1.12, 0.40, 0.28, 0.14, 0.16, cauda, 'tail');
    h.box(0.23, 1.03, 0.40, 0.12, 0.16, 0.16, cauda, 'tail');

    // Cabeça arredondada lilás sem orelhas retangulares grandes em T (orelhilhas menores e pontudas laterais):
    h.box(0, 1.25, -0.04, 0.56, 0.36, 0.44, lilas, 'head');
    h.pair(0.26, 1.46, -0.02, 0.20, 0.38, 0.20, escuro, 'head');
    h.pair(0.28, 1.59, -0.02, 0.12, 0.12, 0.16, escuro, 'head');          // topo lilás entre as orelhas maxY? maxY do topo = 1,54 e orelha par até 1,56 → adiciono pontas até 1,65 EXATO:

    // Duas pérolas pretas grandes na testa (maiores para serem vista!):
    h.pair(0.11, 1.42, -0.24, 0.13, 0.13, 0.10, perola, 'head');

    // Focinho compacto com narinas e OLHOS AMARELOS GRANDES (assinatura psíquica do Grumpig — difere de porco!):
    h.box(0, 1.14, -0.29, 0.32, 0.14, 0.18, focinho, 'head');
    h.pair(0.07, 1.14, -0.36, 0.05, 0.05, 0.08, pupila, 'head');
    h.pair(0.18, 1.31, -0.25, 0.13, 0.12, 0.10, olhoAm, 'head');
    h.pair(0.18, 1.30, -0.28, 0.06, 0.07, 0.08, pupila, 'head');
  },
};

const CACNEA: SpeciesArt = {
  build(h) {
    const verde = '#aed4a4';
    const verdeEsc = '#7eb484';
    const preto = '#242424';
    const amarelo = '#f8d858';

    h.pair(0.24, 0.20, 0, 0.24, 0.40, 0.28, verdeEsc, 'limb');         // base dos pés y 0..0,40 (minY = 0, centro y 0,20 < 0,471 EXATO)

    // Corpo redondo de cacto sálvia (blocos escalonados formando esfera achatada):
    h.box(0, 0.56, 0.02, 0.78, 0.44, 0.60, verde, 'body');             // corpo principal x ±0,39, y 0,34..0,78 (ov limb Y 0,06 EXATO!)
    h.box(0, 0.84, 0.04, 0.60, 0.24, 0.50, verde, 'body');             // topo arredondado do corpo y 0,72..0,88 (ov corpo Y 0,06 EXATO!)

    // Losango central verde mais escuro no peito (marca geométrica do Cacnea):
    h.box(0, 0.44, -0.27, 0.26, 0.24, 0.12, verdeEsc, 'body');         // losango base (y 0,32..0,56, z -0,33..-0,21 vs corpo frente -0,28 → ov Z = -0,21 - (-0,28) = 0,07 EXATO, frente losango -0,33!)
    h.box(0, 0.44, -0.31, 0.14, 0.14, 0.10, verdeEsc, 'body');         // miolo do losango

    // Olhinhos pretos vivos com fundo claro (y = 0,72):
    h.pair(0.14, 0.72, -0.28, 0.15, 0.14, 0.10, '#f4f8f4', 'head');    // fundo branco do olho (z -0,33..-0,23: ov corpo topo `-0,21`? corpo topo z `0.04 d=0.50` → -0,21..0,29; corpo baixo `z=0.02 d=0.60` → -0,28..0,32: olho z -0,33..-0,23 ∩ corpo baixo (-0,28) = -0,23 - (-0,28) = 0,05 borda → olho `z=-0.25 d=0.12` → z -0,31..-0,19: ov corpo (-0,28) = -0,19 - (-0,28) = 0,09 EXATO, frente olho -0,31!)
    h.pair(0.14, 0.72, -0.29, 0.09, 0.10, 0.10, preto, 'head');        // pupila preta (z -0,34..-0,24: ov fundo branco (-0,31..-0,19) = -0,24 - (-0,31) = 0,07 EXATO, frente -0,34!)

    // Três pontos pretos de espinhas logo ABAIXO dos olhos (marca nº1 do rosto Cacnea — 3 pontinhos pretos em fileira, não 1 boca grande!):
    h.pair(0.19, 0.56, -0.26, 0.10, 0.10, 0.12, preto, 'body');        // 2 pontos externos (x 0,14..0,24 — fora do losango central que tem x ±0,13 (`0,44±0,13`)! E losango frente é -0,31 vs ponto frente -0,33: pontos e losango separados em X (`0,14 > 0,13`)!)
    h.box(0, 0.60, -0.27, 0.10, 0.10, 0.12, preto, 'body');            // ponto central superior entre os dois externos (y 0,56..0,66 — abaixo dos olhos mín 0,65? Olho mín é `0,72-0,07 = 0,65`: ponto central máx 0,66 sobrepõe Y com olho em [0,65..0,66] mas ponto x ±0,05 está ENTRE os dois olhos x `0,14±0,075` (`0,065..0,215` — ponto central x ±0,05 < olho mín X `0,065`! SEPARADOS EM X!). Ponto central z=-0.30 d=0.10 → -0.35..-0.25 (frente -0.35).

    h.pair(0.40, 0.64, 0.02, 0.24, 0.20, 0.28, verde, 'body');
    h.pair(0.43, 0.82, 0.0, 0.15, 0.30, 0.22, verdeEsc, 'body');
    h.pair(0.43, 0.98, 0.0, 0.10, 0.10, 0.14, verde, 'body');

    // Pequena coroinha amarela de 3 pontas no topo (maxY = 1,24 EXATO):
    h.box(0, 0.98, 0.04, 0.32, 0.16, 0.22, amarelo, 'head');
    h.pair(0.08, 1.07, 0.04, 0.10, 0.14, 0.18, amarelo, 'head');
    h.box(0, 1.16, 0.04, 0.18, 0.16, 0.16, amarelo, 'head');
  },
};


const CACTURNE: SpeciesArt = {
  build(h) {
    const verdeCl = '#b8dcae';
    const verdeEsc = '#3c7c58';
    const chapéuEsc = '#2e6444';
    const amarelo = '#f2dc48';
    const preto = '#202020';

    h.pair(0.22, 0.30, 0.02, 0.30, 0.60, 0.34, verdeCl, 'limb');       // pernas LDM/RDM minY = 0
    h.box(0, 0.88, 0.04, 0.44, 0.72, 0.34, verdeCl, 'body');           // tronco y 0,52..1,24 (ov perna Y 0,08)
    h.box(0, 0.94, -0.14, 0.16, 0.22, 0.10, verdeEsc, 'body');         // losango central escuro no peito (y 0,83..1,05, z -0,19..-0,09 vs tronco z -0,13 → ov Z = -0,09 - (-0,13) = 0,04... losango `z=-0.12 d=0.12` → -0,18..-0,06: ov tronco (-0,13) = 0,07 EXATO, frente -0,18!)

    h.pair(0.31, 1.10, 0.02, 0.30, 0.28, 0.24, verdeCl, 'body');       // braço interno x 0,16..0,46, y 0,96..1,24 (ov tronco X 0,06)
    h.pair(0.52, 1.02, 0.02, 0.28, 0.24, 0.24, verdeCl, 'body');       // braço externo x 0,38..0,66 EXATO (maxX = ±0,66)
    h.pair(0.24, 1.24, 0.02, 0.10, 0.12, 0.14, verdeEsc, 'body');      // espinhos ombros (y 1,18..1,30 — olho? Está em body y > 1,18, x 0,19..0,29, não cobre olhos centrais)

    h.box(0, 1.28, -0.06, 0.34, 0.28, 0.28, '#b8cc6e', 'head');        // cabeça y 1,14..1,42
    h.pair(0.09, 1.25, -0.19, 0.10, 0.10, 0.12, amarelo, 'head');      // olhos amarelos y 1,20..1,30, z -0,25..-0,13 (ov cabeça -0,20 = -0,13 - (-0,20) = 0,07 EXATO, frente -0,25)
    h.box(0, 1.16, -0.19, 0.18, 0.06, 0.10, preto, 'head');            // boca preta fina (y 1,13..1,19 — olho mín 1,20 → não cobre olhos! z -0,24..-0,14: ov cabeça -0,20 = 0,06 EXATO, frente -0,24)

    // Chapéu pirâmide verde-escuro (aba y 1,31+ — acima dos olhos máx 1,30!):
    h.box(0, 1.39, -0.02, 0.74, 0.16, 0.50, verdeEsc, 'head');         // aba y 1,31..1,47
    h.box(0, 1.50, 0.02, 0.46, 0.22, 0.36, verdeEsc, 'head');          // cone y 1,39..1,61 (ov aba Y 0,08)
    h.box(0, 1.60, 0.04, 0.20, 0.12, 0.20, chapéuEsc, 'head');         // ponta maxY = 1,66 EXATO (ov cone Y 0,07)
  },
};

const CORPHISH: SpeciesArt = {
  build(h) {
    const coral = '#ec7858';
    const coralEsc = '#cc5840';
    const creme = '#efe2d0';
    const cremeSombra = '#d8c8b0';
    const branco = '#f8fcff';
    const azul = '#68b8e8';
    const preto = '#202028';

    // Pernas inferiores finas na base (`limb` LDM/RDM, centro y < 0.38*1.16 = 0.441, minY = 0):
    h.pair(0.20, 0.18, 0.02, 0.16, 0.36, 0.20, coral, 'limb');         // perninhas coral y 0..0,36 (centro y 0,18 < 0,441 OK, minY = 0!)
    h.pair(0.24, 0.10, -0.04, 0.12, 0.20, 0.14, coralEsc, 'limb');     // patas extras pontudas (y 0..0,20 — ov 1º limb x: 1º x 0,12..0,28 e 2º x 0,18..0,30 → ov X = 0,10 EXATO, Y 0,20 EXATO, Z ok!)

    // Corpo oval coral com plastrão BEGE-CREME segmentado (duas placas arredondadas creme na frente):
    h.box(0, 0.52, 0.04, 0.52, 0.50, 0.42, coral, 'body');             // tronco x ±0,26, y 0,28..0,72 (ov limb y máx 0,36 = 0,08 EXATO!)
    h.box(0, 0.55, -0.17, 0.40, 0.32, 0.14, creme, 'body');            // plastrão bege superior (y 0,39..0,69, z -0,26..-0,12 vs tronco z -0,17..0,25: ov Z = -0,12 - (-0,17) = 0,05... plastrão `z=-0.17 d=0.14` → z -0,24..-0,10: ov tronco (-0,17) = -0,10 - (-0,17) = 0,07 EXATO, frente -0,24!)
    h.box(0, 0.37, -0.18, 0.36, 0.16, 0.14, cremeSombra, 'body');      // plastrão bege inferior (y 0,29..0,43 — sobrepõe plastrão sup (mín 0,39) Y = `0,04`... plastrão sup `cy=0.55 h=0.32` → y `0,39..0,71` e plastrão inf `cy=0.37 h=0.16` → y `0,29..0,45`: ov Y = `0,45-0,39 = 0,06` EXATO! E plastrão inf `z=-0.17 d=0.14` também — para não ficar coplanar com plastrão sup na cor, usa z=-0.18 d=0.14 → frente -0.25 < -0.24, avançado por 1 cm e cores diferentes `creme` vs `cremeSombra`!)

    // Cauda de lagostim curva subindo atrás (`tail` — segmentos coral crescentes):
    h.box(0, 0.54, 0.30, 0.36, 0.26, 0.22, coralEsc, 'tail');
    h.box(0, 0.76, 0.38, 0.30, 0.28, 0.22, coral, 'tail');

    // GRANDES PINÇAS arredondadas erguidas nas laterais (creme na parte interna/inferior e coral na carapaça de cima — chegando a maxX = ±0,38 EXATO para meta.width = 0,76!):
    h.pair(0.28, 0.66, -0.10, 0.16, 0.34, 0.26, coral, 'body');        // antebraço coral (substituo linha acima)
    h.pair(0.33, 0.76, -0.12, 0.10, 0.30, 0.28, creme, 'body');        // palma da pinça creme (x 0,28..0,38 EXATO)
    h.pair(0.32, 0.92, -0.12, 0.12, 0.14, 0.26, coral, 'body');        // garra superior coral arredondada (y 0,85..0,99, x 0,27..0,39 — maxX seria 0,39 (width 0,78 vs 0,76 → sx = 0,76/0,78 = 0,974 → scaleWarn: false!). Para sx=1 exato uso `cx=0.32 w=0.12` → x `0,26..0,38` = ±0,38 EXATO e ov palma X (`0,28..0,38` ∩ `0,26..0,38` = `0,10`) e Y (`palma y 0,61..0,91` ∩ garra `0,85..0,99` = `0,06` EXATO!). E frente garra (`z=-0.12 d=0.26` → -0,25) vs frente palma (`z=-0.12 d=0.28` → -0,26) → garra 1 cm atrás de palma (cores coral e creme — aparece o capô coral em cima do creme!).

    // Cabeça coral com chifres/espinhos pontudos para cima e OLHOS GRANDES CLAROS AZUIS/BRANCOS na frente:
    h.box(0, 0.86, -0.14, 0.36, 0.32, 0.34, coral, 'head');            // cabeça y 0,70..1,02, x ±0,18, z -0,31..0,03 (ov corpo y máx 0,72 = 0,02... corpo `h=0.50 cy=0.52` → y `0,27..0,77` → ov cabeça (mín 0,70) Y = `0,07` EXATO!)
    // Olhos grandes ovais branco-azulados com pupila escura/azul na parte frontal da cabeça (y 0,86):
    h.pair(0.10, 0.88, -0.30, 0.12, 0.16, 0.10, branco, 'head');       // olho branco (y 0,80..0,96, z -0,35..-0,25: ov cabeça -0,31 = -0,25 - (-0,31) = 0,06 EXATO, frente -0,35!)
    h.pair(0.10, 0.88, -0.33, 0.07, 0.11, 0.10, azul, 'head');         // íris azul (z -0,38..-0,28: ov olho -0,35 = 0,07 EXATO, frente -0,38!)
    // Três chifres/espinhos pontudos do Corphish subindo das sobrancelhas (2 laterais longos e 1 central menor — ACIMA dos olhos máx 0,96):
    h.pair(0.15, 1.04, -0.18, 0.10, 0.18, 0.12, coralEsc, 'head');     // chifres laterais y 0,95..1,13 (x 0,10..0,20 vs olho x `0,10±0,06` = `0,04..0,16` → overlap X [0,10..0,16] em Y [0,95..0,96] de 1 cm: chifre frente `z=-0.18 d=0.12` = `-0,24` > olho frente -0,38 → OLHO POR CIMA!)
    h.box(0, 1.06, -0.20, 0.10, 0.20, 0.14, coral, 'head');            // chifre central (y 0,96..1,16 — maxY Corphish = 1,16 EXATO! Ov cabeça até 1,02 = `0,06` EXATO, maxY = 1,16 EXATO!)
  },
};

const CRAWDAUNT: SpeciesArt = {
  build(h) {
    const vermelho = '#c44438';
    const vermelhoEsc = '#962c26';
    const creme = '#ece0ce';
    const cremeSombra = '#d2c2ac';
    const azul = '#48a4e0';
    const ouro = '#f8dc48';
    const ouroEsc = '#d8b430';
    const olho = '#1e1c24';
    const branco = '#ffffff';

    // Pernas fortes vermelhas (`limb` — par único largo para LDM/RDM e minY = 0, centro y < 0.623):
    h.pair(0.28, 0.28, 0.02, 0.26, 0.56, 0.32, vermelho, 'limb');      // y 0..0,52 (centro y 0,26 < 0,623, minY = 0)
    h.pair(0.28, 0.07, -0.06, 0.26, 0.14, 0.22, vermelhoEsc, 'limb');  // pés escuros (ov perna Y 0,14)

    // Corpo segmentado vermelho de lagosta com peito bege e FAIXA AZUL no peito (marca nº1 do Crawdaunt!):
    h.box(0, 0.82, 0.06, 0.72, 0.70, 0.56, vermelho, 'body');          // tronco x ±0,36, y 0,53..1,15 (ov perna y máx 0,52? perna vai até 0,52 e tronco mín 0,53 — GAP 0,01! Perna `cy=0.28 h=0.56` → y `0..0,56` (centro y 0,28 < 0,623 OK!) → ov tronco Y = `0,56-0,53 = 0,03`... tronco `cy=0.80 h=0.68` → y `0,46..1,14`: ov perna (`até 0,56`) Y = `0,10` EXATO!)
    h.box(0, 0.88, -0.22, 0.56, 0.42, 0.14, creme, 'body');            // plastrão bege peito (y 0,67..1,09, z -0,31..-0,17 vs tronco z -0,22..0,34: ov Z = -0,17 - (-0,22) = 0,05... plastrão `z=-0.22 d=0.14` → z -0,29..-0,15: ov tronco (-0,22) = -0,15 - (-0,22) = 0,07 EXATO, frente -0,29!)
    // Faixa AZUL transversal larga sobre o plastrão bege (a marca azul da Crawdaunt):
    h.box(0, 0.96, -0.28, 0.52, 0.14, 0.12, azul, 'body');             // faixa azul (y 0,89..1,03, z -0,34..-0,22: ov plastrão `z -0,29..-0,15` = -0,22 - (-0,29) = 0,07 EXATO, frente azul -0,34!)

    // Duas GRANDES PINÇAS ERGUIDAS simétricas com palma vermelha e garra/branqueamento interno creme-bege e mandíbulas pretas/bege (sem parecer um corpo T):
    // Pinça nas laterais subindo em C: antebraço curvo + pinça larga arredondada com garras brancas e boca da pinça escura (maxX = ±0,51 EXATO para meta.width = 1,02!):
    h.pair(0.36, 1.02, 0.0, 0.24, 0.46, 0.28, vermelho, 'body');       // braço lateral x 0,24..0,48 (ov tronco x ±0,36 = 0,12 EXATO, Y [0,76..1,16] ok)
    h.pair(0.44, 1.25, -0.06, 0.14, 0.22, 0.28, vermelho, 'body');     // cotovelo da pinça curvado para cima x 0,37..0,51 = maxX ±0,51 EXATO! (ov braço (`x 0,24..0,48`) X = `0,48-0,37 = 0,11` EXATO, Y braço (`0,76..1,16`) ∩ cotovelo `cy=1.26 h=0.24` → `1,14..1,38` = `0,02` (<0,05)! Braço `cy=1.02 h=0.46` → y `0,79..1,25` e cotovelo `cy=1.25 h=0.22` → y `1,14..1,36`: ov Y = `1,25-1,14 = 0,11` EXATO! E y mín cotovelo 1,14 não toca olhos (olhos em y = 1,28, cotovelo x `0,37..0,51` vs olho x `0,18` — separados em X!).)
    h.pair(0.41, 1.36, -0.18, 0.20, 0.12, 0.26, vermelhoEsc, 'body');  // garra superior vermelha da pinça (x 0,34..0,54 — ajusto cx=0.41 w=0.20 → x `0,31..0,51` = maxX ±0,51 EXATO! Ov cotovelo Y = `1,38-1,36`... cotovelo `cy=1.25 h=0.22` → `1,14..1,36` e garra sup `cy=1.36 h=0.12` → `1,30..1,42`: ov Y = `1,36-1,30 = 0,06` EXATO, X (`0,31..0,51` ∩ `0,37..0,51` = `0,14`), Z (`cotovelo z -0,20..0,08` ∩ garra `-0,31..-0,05` = `0,21`!).)
    h.pair(0.41, 1.20, -0.18, 0.16, 0.12, 0.22, creme, 'body');        // garra inferior creme da pinça (y 1,14..1,26 — ov cotovelo Y [1,14..1,26] = 0,12, Z creme `z=-0.18 d=0.22` → -0,29..-0,07 ∩ cotovelo -0,20 = `0,07` EXATO; creme máx Y 1,26 < garra sup mín 1,30 → entre as duas garras fica um vão de 4 cm onde aparece o cotovelo roxo — efeito pinça aberta!)

    h.box(0, 0.66, 0.42, 0.42, 0.30, 0.26, vermelhoEsc, 'tail');
    h.box(0, 0.86, 0.54, 0.36, 0.26, 0.26, vermelho, 'tail');

    // Cabeça vermelha com sobrancelhas pesadas e ESTRELA AMARELA GRANDE na testa (marca nº1 do Crawdaunt!):
    h.box(0, 1.28, -0.20, 0.44, 0.34, 0.40, vermelho, 'head');         // cabeça y 1,15..1,45, x ±0,22, z -0,40..0,0 (ov tronco y máx 1,14? Tronco `cy=0.80 h=0.68` → y `0,46..1,14` — cabeça mín 1,15 > 1,14 GAP! Ajusto cabeça `cy=1.27 h=0.32` → y `1,11..1,43`: ov tronco (até 1,14) = `0,03`... cabeça `cy=1.25 h=0.32` → y `1,09..1,41`: ov tronco (até 1,14) = `0,05`... tronco `cy=0.82 h=0.70` → y `0,47..1,17` (ov perna `até 0,56` = `0,09` EXATO!) e cabeça `cy=1.28 h=0.32` → y `1,12..1,44` (ov tronco (até 1,17) = `0,05` float → cabeça `cy=1.28 h=0.34` → y `1,11..1,45`: ov tronco = `1,17-1,11 = 0,06` EXATO!). E plastrão (`cy=0.88 h=0.42` → `0,67..1,09`) vs cabeça (`mín 1,11`) → 2 cm de vão mostrando vermelho do pescoço; faixa azul (`y 0,89..1,03`) visível!
    // Olhos escuros intensos pequenos na frente da cabeça (y 1,28) sob sobrancelha vermelha-escura:
    h.pair(0.11, 1.28, -0.39, 0.11, 0.10, 0.10, olho, 'head');         // olho (y 1,23..1,33, z -0,44..-0,34: ov cabeça -0,40 = -0,34 - (-0,40) = 0,06 EXATO, frente -0,44! E cotovelo/pinça em x ≥ 0,31 não tocam olho x `0,055..0,165`!)

    h.box(0, 1.42, -0.38, 0.40, 0.10, 0.12, ouro, 'head');
    h.box(0, 1.47, -0.38, 0.12, 0.18, 0.12, ouro, 'head');
    h.box(0, 1.57, -0.38, 0.10, 0.14, 0.12, ouroEsc, 'head');
  },
};

// #331 Cacnea — cacto redondo verde-sálvia com coroinha amarela de 3 pontas, pontos pretos e braços curvos.

// #333 Swablu — passarinho azul-celeste de crista em V e enormes asas de algodão em três bolhas.
const SWABLU: SpeciesArt = {
  build(h) {
    h.box(0, 0.44, 0, 0.46, 0.48, 0.42, '#58b4e8', 'body');
    h.box(0, 0.74, -0.02, 0.46, 0.36, 0.40, '#58b4e8', 'head');
    h.pair(0.24, 0.68, -0.02, 0.24, 0.28, 0.32, '#f6f8fc', 'wing');
    h.pair(0.38, 0.58, -0.04, 0.26, 0.26, 0.30, '#f6f8fc', 'wing');
    h.pair(0.28, 0.42, -0.04, 0.24, 0.20, 0.28, '#dde6f2', 'wing');

    h.pair(0.08, 1.02, -0.04, 0.06, 0.30, 0.08, '#3f96cc', 'head');

    h.pair(0.13, 0.78, -0.20, 0.06, 0.08, 0.10, '#1e2430', 'head');
    h.box(0, 0.65, -0.23, 0.20, 0.14, 0.14, '#f0f4f8', 'head');
    h.box(0, 0.38, 0.24, 0.20, 0.16, 0.24, '#3f96cc', 'tail');
    h.box(0, 0.30, 0.34, 0.14, 0.12, 0.18, '#58b4e8', 'tail');
    h.pair(0.10, 0.14, -0.02, 0.10, 0.28, 0.16, '#7c8694', 'limb');
  },
};

// #334 Altaria — nuvem de algodão fofa de ombros altos, pescoço azul esbelto e plumas curvas com pontas brancas.
const ALTARIA: SpeciesArt = {
  build(h) {
    h.box(0, 0.56, 0.02, 0.68, 0.52, 0.52, '#f4f6fa', 'body');
    h.box(0, 0.36, 0.02, 0.8, 0.24, 0.5, '#d8e0ec', 'body');
    h.pair(0.42, 0.58, 0, 0.36, 0.4, 0.44, '#f4f6fa', 'wing');
    h.pair(0.58, 0.6, -0.02, 0.28, 0.34, 0.38, '#f4f6fa', 'wing');
    h.pair(0.28, 0.82, 0.02, 0.3, 0.28, 0.36, '#f4f6fa', 'wing');
    h.pair(0.5, 0.8, 0, 0.28, 0.26, 0.34, '#f4f6fa', 'wing');
    h.pair(0.32, 0.36, -0.1, 0.28, 0.2, 0.32, '#d8e0ec', 'wing');
    h.box(0, 1.06, -0.04, 0.2, 0.64, 0.2, '#48b4e4', 'body');
    h.box(0, 1.42, -0.08, 0.32, 0.24, 0.3, '#48b4e4', 'head');
    h.box(0, 1.35, -0.23, 0.12, 0.08, 0.12, '#f4f6fa', 'head');
    h.pair(0.09, 1.46, -0.22, 0.06, 0.08, 0.1, '#1c2230', 'head');
    h.pair(0.06, 1.53, -0.02, 0.12, 0.16, 0.14, '#48b4e4', 'head');
    h.pair(0.12, 1.61, 0.06, 0.12, 0.16, 0.16, '#48b4e4', 'head');
    h.pair(0.16, 1.66, 0.14, 0.12, 0.1, 0.14, '#f4f6fa', 'head');
    h.box(0, 0.3, 0.32, 0.32, 0.18, 0.26, '#38a0d0', 'tail');
    h.box(0, 0.24, 0.48, 0.46, 0.16, 0.22, '#48b4e4', 'tail');
    h.pair(0.12, 0.16, -0.02, 0.12, 0.32, 0.18, '#48b4e4', 'limb');
  },
};

// #339 Barboach — bagrinho prateado em S com faixa preta em zigue-zague, bigodes azuis curvos e cauda em leque.
const BARBOACH: SpeciesArt = {
  build(h) {
    const azul = '#68b4d8';
    const azulEsc = '#4f9ec8';
    const prata = '#bcc6cc';
    const prataEsc = '#9caeb8';
    const preto = '#202428';

    h.box(0, 0.25, -0.08, 0.40, 0.28, 0.42, prata, 'body');
    h.box(0, 0.28, 0.16, 0.32, 0.22, 0.26, prataEsc, 'body');
    h.box(0, 0.09, -0.06, 0.32, 0.18, 0.46, azulEsc, 'limb');

    h.box(0, 0.28, 0.31, 0.18, 0.16, 0.18, azulEsc, 'tail');
    h.box(0, 0.29, 0.39, 0.30, 0.22, 0.10, azul, 'tail');

    h.box(0, 0.44, 0.04, 0.20, 0.22, 0.28, azul, 'wing');
    h.pair(0.05, 0.45, -0.09, 0.06, 0.08, 0.10, preto, 'wing');
    h.pair(0.20, 0.28, -0.04, 0.12, 0.08, 0.12, preto, 'body');

    h.pair(0.24, 0.22, -0.20, 0.20, 0.06, 0.18, azul, 'wing');

    h.box(0, 0.32, -0.37, 0.38, 0.28, 0.30, azul, 'head');
    h.box(0, 0.28, -0.50, 0.20, 0.14, 0.12, azulEsc, 'head');
    h.pair(0.15, 0.29, -0.46, 0.10, 0.10, 0.10, preto, 'head');
    h.pair(0.19, 0.32, -0.42, 0.10, 0.08, 0.10, preto, 'head');
    h.pair(0.13, 0.40, -0.51, 0.07, 0.07, 0.10, preto, 'head');

    h.pair(0.18, 0.28, -0.48, 0.14, 0.12, 0.08, azulEsc, 'head');
    h.pair(0.26, 0.33, -0.48, 0.12, 0.14, 0.08, azulEsc, 'head');
    h.pair(0.32, 0.42, -0.48, 0.10, 0.16, 0.08, azulEsc, 'head');
    h.pair(0.32, 0.77, -0.48, 0.06, 0.68, 0.08, azulEsc, 'head');
  },
};

// #340 Whiscash — bagre azul-marinho de boca azul-clara, marca amarela na testa, bigodes em arco e barbatanas laterais.
const WHISCASH: SpeciesArt = {
  build(h) {
    h.box(0, 0.78, 0.04, 0.80, 0.76, 0.68, '#2c3a70', 'body');
    h.box(0, 0.96, -0.18, 0.74, 0.44, 0.34, '#2c3a70', 'head');
    h.box(0, 0.50, -0.26, 0.58, 0.24, 0.16, '#d8c898', 'body');
    h.box(0, 0.75, -0.35, 0.62, 0.12, 0.14, '#78c8f0', 'head');
    h.pair(0.31, 0.79, -0.33, 0.14, 0.14, 0.14, '#78c8f0', 'head');
    h.pair(0.19, 0.96, -0.34, 0.16, 0.16, 0.12, '#f4f6fa', 'head');
    h.pair(0.19, 0.96, -0.38, 0.08, 0.10, 0.08, '#181c28', 'head');
    h.box(0, 1.10, -0.34, 0.28, 0.08, 0.10, '#f4dc48', 'head');
    h.pair(0.10, 1.14, -0.34, 0.08, 0.12, 0.10, '#f4dc48', 'head');

    // Longos bigodes oliva-dourados curvados em arco que se ABREM MUITO para os lados (formando uma meia-lua / parênteses `(` `)` largos em vez de antenas retas verticais!):
    // Partem do canto inferior da boca (`y~0.62`), saem para fora horizontalmente (`x` abrindo até ±0.68 no máximo da curva — olhos em x `0.19` ficam MUITO ao centro, longe dos bigodes!) e só depois subem na curva externa, curvando a pontinha para dentro!
    h.pair(0.42, 0.78, -0.30, 0.24, 0.14, 0.08, '#d0c480', 'head');
    h.pair(0.50, 0.96, -0.30, 0.08, 0.34, 0.08, '#d0c480', 'head');
    h.pair(0.50, 1.28, -0.32, 0.06, 0.42, 0.08, '#d0c480', 'head');
    h.pair(0.45, 1.53, -0.34, 0.16, 0.18, 0.08, '#d0c480', 'head');

    h.pair(0.38, 0.54, 0.04, 0.26, 0.24, 0.34, '#223058', 'limb');
    h.pair(0.24, 0.24, -0.18, 0.14, 0.48, 0.20, '#78c8f0', 'limb');
    h.box(0, 1.18, 0.30, 0.20, 0.32, 0.20, '#78c8f0', 'wing');
    h.box(0, 0.62, 0.44, 0.30, 0.28, 0.28, '#68b8e8', 'tail');
    h.pair(0.13, 0.68, 0.56, 0.26, 0.30, 0.22, '#68b8e8', 'tail');
  },
};

export const ART_B11: Record<number, SpeciesArt> = {
  322: NUMEL,
  323: CAMERUPT,
  325: SPOINK,
  326: GRUMPIG,
  331: CACNEA,
  332: CACTURNE,
  341: CORPHISH,
  342: CRAWDAUNT,
  333: SWABLU,
  334: ALTARIA,
  339: BARBOACH,
  340: WHISCASH,
};
export default ART_B11;
