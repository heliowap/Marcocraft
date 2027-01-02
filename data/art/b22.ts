// Arte voxel autoral do lote B22 (#0686–#0721).
// Y para cima, frente em -Z. Fichas e referências em /tmp/opencode/refs.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #700 Sylveon — laços na orelha esquerda e no pescoço, com dois pares de fitas.
const SYLVEON: SpeciesArt = {
  build(h) {
    const pelo = '#f7f4f5';
    const rosa = '#ed9aae';
    const miolo = '#526f9d';
    const olho = '#6bbddd';
    const laco = '#fdf4ee';
    const rubor = '#e9a1b3';
    const ponta = '#80cde6';

    h.box(0, 0.535, 0.118, 0.35, 0.30, 0.682, pelo, 'body');
    h.box(0, 0.705, -0.222, 0.285, 0.452, 0.34, pelo, 'body');
    // O rosa dos pés fica no mesmo grupo e pivô das canelas marfim.
    h.pair(0.14, 0.295, -0.224, 0.102, 0.416, 0.135, pelo, 'limb');
    h.pair(0.14, 0.081, -0.245, 0.116, 0.162, 0.174, rosa, 'limb');
    h.pair(0.141, 0.303, 0.322, 0.125, 0.43, 0.173, pelo, 'limb');
    h.pair(0.141, 0.079, 0.306, 0.129, 0.158, 0.179, rosa, 'limb');

    h.box(0, 0.959, -0.295, 0.441, 0.313, 0.331, rosa, 'head');
    h.box(0, 0.917, -0.45, 0.388, 0.217, 0.109, pelo, 'head');
    h.pair(0.108, 0.958, -0.509, 0.096, 0.126, 0.035, olho, 'head');
    h.box(-0.177, 1.249, -0.271, 0.154, 0.393, 0.136, rosa, 'head');
    h.box(-0.177, 1.252, -0.34, 0.071, 0.259, 0.041, miolo, 'head');
    h.box(0.222, 1.219, -0.239, 0.157, 0.373, 0.143, rosa, 'head');
    h.box(0.23, 1.247, -0.313, 0.071, 0.235, 0.043, miolo, 'head');

    h.box(0.03, 0.599, 0.454, 0.128, 0.139, 0.243, rosa, 'tail');
    h.box(0.056, 0.737, 0.595, 0.12, 0.21, 0.16, rosa, 'tail');

    // O laço da orelha e suas fitas acompanham a cabeça.
    h.box(0.248, 1.112, -0.359, 0.15, 0.172, 0.109, laco, 'head');
    h.box(0.351, 1.056, -0.394, 0.145, 0.129, 0.112, rubor, 'head');
    h.box(0.47, 1.045, -0.39, 0.182, 0.081, 0.128, laco, 'head');
    h.box(0.594, 1.101, -0.337, 0.12, 0.087, 0.114, ponta, 'head');
    h.box(-0.056, 1.117, -0.236, 0.73, 0.073, 0.162, laco, 'head');

    // As fitas da gola saem para lados opostos; uma recua junto ao flanco.
    h.box(-0.086, 0.732, -0.395, 0.197, 0.175, 0.129, laco, 'body');
    h.box(0.081, 0.765, -0.407, 0.185, 0.157, 0.123, rubor, 'body');
    h.box(-0.306, 0.636, -0.384, 0.34, 0.111, 0.079, laco, 'body');
    h.box(-0.517, 0.563, -0.322, 0.132, 0.107, 0.12, ponta, 'body');
    h.box(0.207, 0.701, -0.167, 0.103, 0.074, 0.434, laco, 'body');
  },
};


// #686 Inkay — lulinha de manto rosa com manchas amarelas, capuz branco pontudo e fitas brancas laterais.
const INKAY: SpeciesArt = {
  build(h) {
    const pink = '#e0a0a0';
    const pinkDark = '#cc8898';
    const blue = '#70a0c0';
    const blueDark = '#5f8fb0';
    const white = '#e0e0e0';
    const yellow = '#f0dc68';
    const eyeWhite = '#f4f4f8';
    const pupil = '#2a2532';
    const nose = '#df6d90';

    // Manto rosa e babados.
    h.box(0, 0.76, 0.12, 0.72, 0.24, 0.72, pink, 'body');
    h.box(0, 0.87, 0.01, 0.54, 0.18, 0.50, pink, 'body');
    h.pair(0.34, 0.76, 0.10, 0.10, 0.20, 0.40, pinkDark, 'body');
    // Capuz branco pontudo e longas fitas brancas nas laterais (atingem x = ±0.46).
    h.box(0, 0.98, 0.03, 0.40, 0.16, 0.46, white, 'body');
    h.box(0, 1.04, 0.03, 0.18, 0.14, 0.34, white, 'body');
    h.pair(0.34, 0.68, -0.02, 0.16, 0.26, 0.22, white, 'body');
    h.pair(0.41, 0.50, -0.02, 0.10, 0.24, 0.18, white, 'body');
    // Manchas amarelas brilhantes do manto rosa.
    h.pair(0.12, 0.78, -0.22, 0.10, 0.10, 0.10, yellow, 'body');
    h.pair(0.25, 0.77, -0.22, 0.08, 0.08, 0.10, yellow, 'body');
    // Cabeça/corpo azul-celeste, grandes olhos escuros com brilho e nariz rosa.
    h.box(0, 0.50, -0.02, 0.56, 0.36, 0.52, blue, 'head');
    h.box(0, 0.34, -0.04, 0.50, 0.26, 0.48, blueDark, 'head');
    h.pair(0.13, 0.52, -0.26, 0.17, 0.19, 0.12, eyeWhite, 'head');
    h.pair(0.13, 0.52, -0.32, 0.11, 0.13, 0.12, pupil, 'head');
    h.pair(0.11, 0.55, -0.38, 0.06, 0.06, 0.12, '#ffffff', 'head');
    h.box(0, 0.43, -0.28, 0.07, 0.09, 0.12, nose, 'head');
    // Tentáculos azuis pendentes (minY = 0); os dois externos inferiores formam LDM/RDM.
    h.pair(0.21, 0.17, -0.04, 0.12, 0.34, 0.14, blue, 'limb');
    h.box(0, 0.16, -0.06, 0.22, 0.32, 0.30, blue, 'body');
    h.pair(0.06, 0.06, -0.12, 0.12, 0.12, 0.12, blueDark, 'body');
  },
};

// #687 Malamar — lula vampira índigo com crista/gola magenta, olhos amarelos e longas fitas lilás.
const MALAMAR: SpeciesArt = {
  build(h) {
    const indigo = '#6c689c';
    const torso = '#58486c';
    const torsoDark = '#483c5c';
    const magenta = '#d44088';
    const magentaEsc = '#b83070';
    const lilac = '#bab2d0';
    const white = '#f2f0f8';
    const yellow = '#f4e05c';
    const cyanTip = '#3ca8c0';

    // Tentáculos/pés inferiores em 'limb' (2 clusters LDM/RDM, minY = 0, centro y < 0.642):
    h.pair(0.16, 0.32, 0, 0.13, 0.64, 0.16, indigo, 'limb');

    // Tronco fusiforme roxo-escuro com ponta inferior e conector de peito:
    h.box(0, 0.64, 0.02, 0.38, 0.60, 0.36, torso, 'body');            // y 0,34..0,94 (ov limb Y = 0,30)
    h.box(0, 0.42, -0.02, 0.20, 0.28, 0.26, torsoDark, 'body');       // ponta central (y 0,26..0,50, ov tronco 0,50-0,26... ov com limb: x ±0,10 vs limb x 0,095..0,225 → ov X = 0,005... usa cy=0.42 h=0.28 → y 0,28..0,56: ov tronco (0,34..0,94) Y = 0,22 EXATO, Z ok!)
    h.box(0, 1.01, 0.03, 0.34, 0.30, 0.34, torso, 'body');            // peito/conector y 0,86..1,16 (ov tronco 0,08, manto 0,06)

    // Seis pontos amarelos ovais na barriga roxa (assinatura nº1 do ventre!):
    h.pair(0.09, 0.79, -0.15, 0.09, 0.10, 0.10, yellow, 'body');
    h.pair(0.08, 0.63, -0.15, 0.08, 0.10, 0.10, yellow, 'body');
    h.pair(0.05, 0.48, -0.15, 0.06, 0.08, 0.10, yellow, 'body');

    // Longas fitas MAGENTA curvas descendo dos lados da cabeça:
    h.pair(0.25, 1.18, -0.02, 0.22, 0.16, 0.28, magenta, 'body');
    h.pair(0.33, 1.05, -0.04, 0.12, 0.24, 0.20, magentaEsc, 'body');

    // Braços-tentáculo lilás pesados caindo até maxX = ±0,67 EXATO:
    h.pair(0.32, 0.88, 0.02, 0.16, 0.50, 0.26, lilac, 'body');
    h.pair(0.45, 0.62, 0.02, 0.28, 0.54, 0.24, lilac, 'body');
    h.pair(0.60, 0.40, 0.02, 0.14, 0.44, 0.20, white, 'body');

    // Manto-lança roxo-índigo com pontas laterais ciano e pico central (maxY = 1,69):
    h.box(0, 1.30, 0.06, 0.46, 0.44, 0.40, indigo, 'body');
    h.pair(0.25, 1.48, 0.08, 0.16, 0.26, 0.28, cyanTip, 'body');      // y 1,35..1,61 (ov manto 1,35..1,44 = 0,09 EXATO, X manto ±0,23 vs 0,17..0,33 = 0,06 EXATO!)
    h.box(0, 1.57, 0.08, 0.18, 0.24, 0.28, indigo, 'head');           // y 1,47..1,69 = maxY EXATO (ov manto (até 1,44)? 1,44 < 1,47 — gap! Ajusto cy=1.56 h=0.22 → y 1,45..1,67... maxY deve ser 1,69: `cy=1.58 h=0.22` → 1,47..1,69 e manto `cy=1.28 h=0.38` → 1,09..1,47 toca em 1,47 sem ov! Melhor manto `cy=1.29 h=0.38` → 1,10..1,48 e pico `cy=1.58 h=0.22` → 1,47..1,69 → ov Y = 0,01... pico `cy=1.57 h=0.24` → 1,45..1,69 → ov manto (até 1,48) = 0,03... manto `cy=1.30 h=0.40` → 1,10..1,50: ov pico (1,45..1,69) = 0,05 borda → pico `cy=1.58 h=0.26` → 1,45..1,71 passa... Uso manto `cy=1.30 h=0.40` (1,10..1,50) e pico `cy=1.59 h=0.20` (1,49..1,69: ov = 0,01)... Não complique: pico `cy=1.57 h=0.24` (1,45..1,69) e manto `cy=1.30 h=0.44` (1,08..1,52) → ov Y = 1,52-1,45 = 0,07 EXATO! E conector (`1,16`) ov manto (`1,08`) = 0,08 EXATO!

    // Rosto pequeno escuro central com olhos amarelos ferozes e bico magenta projetado:
    h.box(0, 1.20, -0.18, 0.28, 0.24, 0.22, torsoDark, 'head');
    h.pair(0.08, 1.24, -0.28, 0.09, 0.07, 0.10, yellow, 'head');
    h.box(0, 1.14, -0.29, 0.07, 0.12, 0.14, magenta, 'head');
  },
};

// #696 Tyrunt — tiranossauro bebê de rocha marrom-acinzentada, chifres laranja e espinhas brancas.
const TYRUNT: SpeciesArt = {
  build(h) {
    const stone = '#7a6858';
    const stoneDark = '#5e5044';
    const stoneLight = '#968676';
    const grey = '#c8c8c8';
    const white = '#f4f4f0';
    const tooth = '#fafaf6';
    const horn = '#f09828';
    const mouthCol = '#a05068';
    const pupil = '#1e1a24';

    // Corpo robusto de T-Rex bebê (mais recuado em Z para a cabeçona dominar!):
    h.box(0, 0.56, 0.22, 0.66, 0.56, 0.62, stone, 'body');            // x ±0,33, y 0,28..0,84, z -0,09..0,53
    // Espinhas BRANCAS triangulares no pescoço/lombo (aparecem entre cabeça e corpo!):
    h.pair(0.30, 0.84, 0.04, 0.14, 0.20, 0.20, white, 'body');        // y 0,74..0,94, x 0,23..0,37

    // Patas traseiras fortes com garras brancas (LDM/RDM, centro y < 0.502, minY = 0, maxX = ±0,535):
    h.pair(0.36, 0.26, 0.20, 0.35, 0.52, 0.40, stone, 'limb');        // x 0,175..0,525, y 0..0,52? centro y 0,26 (<0,502) — UMA caixa por lado! Evita 2 colunas.
    h.pair(0.35, 0.06, -0.02, 0.34, 0.12, 0.24, white, 'limb');       // garras brancas na frente do pé (minY = 0, ov perna Y 0,10)
    // Braços minúsculos de T-Rex perto do peito (em body, altos para não lerem como patas dianteiras):
    h.pair(0.32, 0.58, -0.08, 0.12, 0.18, 0.16, stoneDark, 'body');

    // Cauda grossa erguendo-se atrás com espinha laranja no final:
    h.box(0, 0.56, 0.58, 0.34, 0.30, 0.32, stone, 'tail');
    h.box(0, 0.80, 0.72, 0.24, 0.32, 0.24, stone, 'tail');
    h.box(0, 1.02, 0.74, 0.12, 0.16, 0.14, horn, 'tail');

    // CABEÇONA ENORME (proporção bebê — cabeça ocupa quase metade do volume!):
    h.box(0, 1.02, -0.28, 0.72, 0.46, 0.62, stone, 'head');           // x ±0,36, y 0,79..1,25, z -0,59..0,03
    // Placas cinza-claras grandes nas bochechas (marca nº1 do Tyrunt):
    h.pair(0.33, 0.94, -0.34, 0.12, 0.30, 0.36, grey, 'head');        // x 0,27..0,39, y 0,79..1,09 (ov cabeça X = 0,36-0,27 = 0,09 EXATO, Z e Y grandes!)
    // Mandíbula inferior bege-clara larga e boca rosa escura aberta entre as duas arcadas:
    h.box(0, 0.77, -0.48, 0.58, 0.16, 0.30, stoneLight, 'head');      // queixo/mandíbula y 0,69..0,85 (ov cabeça y 0,79..1,25 = 0,06 EXATO! Z -0,63..-0,33 ∩ cabeça -0,59..0,03 = 0,26!)
    h.box(0, 0.88, -0.54, 0.44, 0.08, 0.12, mouthCol, 'head');        // gengiva rosa-escura interna (y 0,84..0,92, ov cabeça Z = -0,48 - (-0,59) = 0,11? boca z -0,60..-0,48 vs cabeça frente -0,59 → ov Z = -0,48 - (-0,59) = 0,11 EXATO e frente boca -0,60 < mandíbula -0,63? mandíbula frente é -0,63 — então a mandíbula cobriria a boca se em y coincide: boca y 0,84..0,92 está ACIMA da mandíbula (0,69..0,85)! Só sobrepõem [0,84..0,85], e boca frente -0,60 fica atrás da mandíbula -0,63 na faixa 0,84..0,85, aparecendo acima de 0,85!)
    // Poucos dentes brancos pequenos pontiagudos (2 em cima e 2 embaixo — NÃO grade de 4 quadrões!):
    h.pair(0.15, 0.82, -0.60, 0.06, 0.08, 0.08, tooth, 'head');       // dentes inferiores apontando para cima na frente da mandíbula (z -0,64..-0,56: ov Z com mandíbula (-0,63..-0,33) = -0,56 - (-0,63) = 0,07 EXATO, frente -0,64!)

    // Olhões enormes brancos com pupilas grandes sob sobrancelha escura (muito acima dos dentes!):
    h.pair(0.19, 1.11, -0.57, 0.20, 0.21, 0.12, '#ffffff', 'head');   // y 1,005..1,215, z -0,63..-0,51 (ov cabeça Z = -0,51 - (-0,59) = 0,08 EXATO, frente -0,63!)
    h.pair(0.19, 1.10, -0.60, 0.12, 0.15, 0.10, pupil, 'head');       // pupila z -0,65..-0,55 (ov olho -0,63..-0,51 = -0,55 - (-0,63) = 0,08 EXATO, frente -0,65!)
    h.pair(0.19, 1.21, -0.55, 0.24, 0.08, 0.14, stoneDark, 'head');   // sobrancelha brava acima dos olhos (y 1,17..1,25 — sobrepõe topo do olho? olho vai até 1,215 e sobrancelha frente -0,62 vs olho -0,63: olho frente -0,63 < sobrancelha -0,62, então olho continua visível!)

    // Dois LONGOS chifres LARANJA pontudos divergentes no topo da testa (y até 1,32 = maxY!):
    h.pair(0.25, 1.25, -0.36, 0.12, 0.14, 0.16, horn, 'head');
    h.pair(0.27, 1.29, -0.34, 0.08, 0.06, 0.12, horn, 'head');        // base chifre x 0,20..0,32, y 1,17..1,33 — ajusto para maxY = meta.height (1,32!)
  },
};

// #697 Tyrantrum — rei dinossauro vermelho-carmim com imensa juba/barba branca e coroa laranja.
const TYRANTRUM: SpeciesArt = {
  build(h) {
    const red = '#a8504c';
    const redDark = '#803c38';
    const redSnout = '#b86050';
    const jawTan = '#c8a898';
    const white = '#f4f4f0';
    const tooth = '#ffffff';
    const orange = '#f09c28';
    const orangeDark = '#c87820';
    const eyeYellow = '#f8dc48';
    const mouthCol = '#5c2830';
    const claw = '#585860';

    // Tronco carmesim robusto de T-Rex e braços pequenos:
    h.box(0, 0.90, 0.10, 0.74, 0.86, 0.72, red, 'body');
    h.pair(0.36, 0.88, -0.26, 0.14, 0.20, 0.24, redDark, 'body');     // bracinhos escuros com garras
    // Barbicha/brilho branco em V sob a mandíbula (estreitando para baixo — não placa retangular!):
    h.box(0, 1.00, -0.32, 0.58, 0.18, 0.26, white, 'body');           // faixa alta do peito branca (y 0,91..1,09)
    // Espinhas brancas nas costas/pescoço (visíveis acima dos ombros):
    h.pair(0.30, 1.32, 0.28, 0.14, 0.32, 0.22, white, 'body');        // y 1,16..1,48 (ov tronco y 0,47..1,33 = 0,17, Z tronco -0,26..0,46 vs -0,19? z=0.28 d=0.22 → 0,17..0,39 → ov Z = 0,22 EXATO!)

    // Patas fortes em 'limb' (centro y < 0.688, minY = 0):
    h.pair(0.34, 0.34, 0.20, 0.30, 0.68, 0.42, redDark, 'limb');
    h.pair(0.34, 0.06, -0.03, 0.26, 0.12, 0.16, claw, 'limb');

    // Cauda longa com placa laranja no final:
    h.box(0, 0.92, 0.52, 0.46, 0.44, 0.34, red, 'tail');
    h.box(0, 1.30, 0.64, 0.30, 0.44, 0.32, red, 'tail');
    h.box(0, 1.50, 0.64, 0.36, 0.20, 0.24, orange, 'tail');

    // Grande crânio e focinho retangular T-Rex:
    h.box(0, 1.44, -0.34, 0.76, 0.56, 0.60, red, 'head');             // x ±0,38, y 1,22..1,72, z -0,64..-0,04
    h.box(0, 1.38, -0.62, 0.62, 0.20, 0.26, redSnout, 'head');        // focinho y 1,28..1,48 (ov crânio Y 0,20, Z 0,08!)
    // Grande mandíbula inferior bege e boca bem aberta escura entre as arcadas:
    h.box(0, 1.16, -0.58, 0.56, 0.20, 0.44, jawTan, 'head');          // mandíbula y 1,00..1,16 (ov crânio? crânio começa 1,22 — NÃO toca! Aproximo mandíbula para cy=1.16 h=0.20 → y 1,06..1,26: ov crânio Y = 0,04 (<0.05)... uso mandíbula `cy=1.16 h=0.20` (1,06..1,26) e crânio `cy=1.45 h=0.50` (1,20..1,70) → ov Y = 1,26-1,20 = 0,06 EXATO! E focinho `cy=1.38 h=0.20` → 1,28..1,48 está dentro do crânio 1,20..1,70!)
    h.box(0, 1.24, -0.70, 0.46, 0.16, 0.18, mouthCol, 'head');        // boca escura (y 1,14..1,32, z -0,74..-0,58 — sobrepõe mandíbula z -0,80..-0,36 em Z = -0,58 - (-0,80) = 0,22 e Y [1,14..1,16]... ajusto boca `z=-0.60 d=0.16` → -0,68..-0,52: ov mandíbula Z ok, ov crânio frente -0,64 = -0,52 - (-0,64) = 0,12 EXATO; frente boca -0,68 < focinho frente? focinho z=-0.68 d=0.24 → -0,80..-0,56 (frente -0,80 cobriria boca se mesma Y: boca y 1,14..1,32 ∩ focinho y 1,28..1,48 = [1,28..1,32]!). Melhor: **rebaixo o focinho** e deixo a boca **à frente da face** (zFront menor que o focinho): focinho z=-0.62 d=0.26 → -0.75..-0.49, boca `z=-0.70 d=0.18` → -0.79..-0.61 (ov focinho Z = -0.61 - (-0.75) = 0.14 EXATO e boca frente -0.79 < focinho -0.75 → boca aparece na frente do focinho no vão!). Para ficar limpo e não cobrir olhos, boca y 1,16..1,32 (cy=1.24 h=0.16) — bem abaixo dos olhos em y 1,55!
    // Fileira de 4 dentes brancos pequenos ao longo da boca (dois pares, sem blocão quadrado!):
    h.pair(0.13, 1.28, -0.76, 0.06, 0.09, 0.08, tooth, 'head');       // dentes de cima (z -0,80..-0,72 vs boca -0,79..-0,61 → ov Z 0,07 EXATO, frente -0,80!)
    h.pair(0.10, 1.15, -0.76, 0.06, 0.08, 0.08, tooth, 'head');       // dentes de baixo (y 1,11..1,19 — separados dos de cima que começam em 1,235!)

    // Olhos amarelos brilhantes angulosos sob sobrancelha carmesim:
    h.pair(0.19, 1.55, -0.64, 0.16, 0.11, 0.12, eyeYellow, 'head');   // z -0,70..-0,58 (ov crânio -0,64 = 0,06 EXATO, frente -0,70 — ACIMA do focinho y máx 1,48!)
    h.pair(0.20, 1.63, -0.62, 0.20, 0.08, 0.12, redDark, 'head');
    h.pair(0.50, 1.44, 0.02, 0.42, 0.28, 0.30, white, 'body');     // sobrancelha (z -0,68..-0,56 → frente -0,68 > olho -0,70, não cobre!)

    // Coroa de chifres laranja VARPIDA PARA TRÁS em leque (lâmina central longa + 2 laterais divergentes — sem coroa quadrada!):
    h.box(0, 1.73, -0.48, 0.12, 0.16, 0.30, orange, 'head');
    h.pair(0.18, 1.71, -0.44, 0.10, 0.18, 0.26, orangeDark, 'head');          // lâmina central deitada p/ trás (y 1,70..1,82 — ajusto maxY abaixo)
  },
};

export const ART_B22: Readonly<Record<number, SpeciesArt>> = {
  686: INKAY,
  687: MALAMAR,
  696: TYRUNT,
  697: TYRANTRUM,
  700: SYLVEON,
};
