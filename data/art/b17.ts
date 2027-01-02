// Arte voxel autoral do lote B17 (#0526–#0556).
// Y para cima, frente em -Z; o compilador ajusta as proporções ao porte.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #529 Drilbur — /tmp/opencode/refs/drilbur.json.
const DRILBUR: SpeciesArt = {
  build(h) {
    const pelo = '#59504b';
    const patas = '#493f3b';
    const ventre = '#625f65';
    const faixa = '#596d90';
    const sombraFaixa = '#48536e';
    const garras = '#f1ede5';
    const garrasBase = '#d7cdc0';
    const focinho = '#fcf5e9';
    const nariz = '#e5938d';

    // Pés curtos sob o ventre em pera, com a raiz embutida na anca.
    h.pair(0.20, 0.12, 0.03, 0.19, 0.24, 0.27, patas, 'limb');
    h.box(0, 0.23, 0.035, 0.64, 0.23, 0.52, sombraFaixa, 'body');
    h.box(0, 0.51, 0.025, 0.72, 0.49, 0.59, pelo, 'body');
    h.box(0, 0.76, 0.022, 0.52, 0.33, 0.51, pelo, 'body');

    // O ventre cinza deixa aparente a faixa azul da anca até a axila.
    h.box(0, 0.448, -0.228, 0.66, 0.31, 0.158, ventre, 'body');
    h.box(-0.176, 0.376, -0.275, 0.329, 0.183, 0.12, faixa, 'body');
    h.box(-0.024, 0.479, -0.277, 0.39, 0.181, 0.13, faixa, 'body');
    h.box(0.145, 0.60, -0.268, 0.322, 0.191, 0.126, faixa, 'body');

    // Testa livre; o focinho marfim projeta-se em cunha até a ponta rosada.
    h.box(0, 0.99, -0.054, 0.53, 0.44, 0.54, pelo, 'head');
    h.box(0, 1.18, -0.025, 0.41, 0.14, 0.43, pelo, 'head');
    h.box(0, 0.976, -0.319, 0.392, 0.32, 0.236, focinho, 'head');
    h.box(0, 1.016, -0.515, 0.318, 0.214, 0.351, focinho, 'head');
    h.box(0, 1.069, -0.687, 0.249, 0.175, 0.222, focinho, 'head');
    h.box(0, 1.10, -0.798, 0.192, 0.164, 0.114, nariz, 'head');
    h.pair(0.212, 1.025, -0.32, 0.109, 0.174, 0.104, '#fffdf8', 'head');
    h.pair(0.224, 1.044, -0.37, 0.034, 0.058, 0.03, '#242129', 'head');
    h.box(0, 0.879, -0.437, 0.2, 0.122, 0.077, '#713a42', 'head');

    // Cada pá sai de um ombro por um braço escuro e um punho ardósia.
    // Uma mão avança junto ao focinho; a outra aponta para fora e para baixo.
    // As patas traseiras têm os únicos pivôs de passada.
    h.box(-0.325, 0.70, -0.06, 0.31, 0.23, 0.36, patas, 'body');
    h.box(-0.477, 0.651, -0.21, 0.27, 0.194, 0.31, faixa, 'body');
    h.box(-0.582, 0.608, -0.338, 0.27, 0.18, 0.31, garrasBase, 'body');
    h.box(-0.652, 0.557, -0.438, 0.219, 0.142, 0.29, garras, 'body');
    h.box(-0.707, 0.522, -0.548, 0.139, 0.10, 0.18, garras, 'body');

    h.box(0.332, 0.676, 0.017, 0.31, 0.234, 0.33, patas, 'body');
    h.box(0.483, 0.613, -0.064, 0.269, 0.193, 0.30, faixa, 'body');
    h.box(0.614, 0.543, -0.124, 0.265, 0.18, 0.304, garrasBase, 'body');
    h.box(0.719, 0.472, -0.177, 0.188, 0.145, 0.239, garras, 'body');
    h.box(0.797, 0.416, -0.216, 0.121, 0.102, 0.145, garras, 'body');
  },
};

// #530 Excadrill — /tmp/opencode/refs/excadrill.json (forma normal).
const EXCADRILL: SpeciesArt = {
  build(h) {
    const pelo = '#544943';
    const flanco = '#423837';
    const patas = '#30292c';
    const marca = '#ab504c';
    const aco = '#bfc3c7';
    const acoSombra = '#a0a5ae';
    const acoClaro = '#d9dade';

    // Coxa e pé de cada lado compartilham pivô; o pé fica embutido na coxa.
    h.pair(0.31, 0.09, 0.025, 0.235, 0.18, 0.38, patas, 'limb');
    h.pair(0.352, 0.284, 0.06, 0.35, 0.425, 0.445, flanco, 'limb');
    h.box(0, 0.50, 0.105, 0.83, 0.62, 0.73, flanco, 'body');
    h.box(0, 0.855, -0.015, 0.67, 0.62, 0.62, pelo, 'body');

    // Três marcas rubras no peito, com as duas maiores em degraus oblíquos.
    h.box(-0.229, 0.723, -0.312, 0.122, 0.21, 0.14, marca, 'body');
    h.box(-0.174, 0.823, -0.317, 0.113, 0.20, 0.14, marca, 'body');
    h.box(-0.026, 0.623, -0.308, 0.139, 0.22, 0.15, marca, 'body');
    h.box(0.044, 0.77, -0.316, 0.139, 0.29, 0.15, marca, 'body');
    h.box(0.231, 0.745, -0.316, 0.10, 0.29, 0.145, marca, 'body');

    // Focinho claro e estreito e olhos sob o visor.
    h.box(0, 1.215, -0.11, 0.54, 0.41, 0.56, pelo, 'head');
    h.box(0, 1.188, -0.421, 0.304, 0.195, 0.27, '#f3e8e4', 'head');
    h.box(0, 1.115, -0.547, 0.127, 0.109, 0.095, '#d98785', 'head');
    h.pair(0.184, 1.267, -0.389, 0.107, 0.058, 0.054, '#e8d9cb', 'head');

    // Broca cefálica: a crista nasce na nuca e o visor afina para a frente.
    h.box(0, 1.453, -0.223, 0.55, 0.25, 0.48, aco, 'head');
    h.box(0, 1.426, -0.471, 0.405, 0.19, 0.29, aco, 'head');
    h.box(0, 1.346, -0.652, 0.215, 0.137, 0.216, acoSombra, 'head');
    h.box(0, 1.627, -0.086, 0.20, 0.34, 0.235, acoClaro, 'head');

    // Ombros baixos e garras serrilhadas de aço. As pontas projetam-se à
    // frente sem cruzar a divisão entre os pivôs superiores e os dos pés.
    h.pair(0.45, 0.85, -0.132, 0.31, 0.31, 0.34, pelo, 'limb');
    h.pair(0.622, 0.81, -0.202, 0.265, 0.28, 0.29, aco, 'limb');
    h.pair(0.752, 0.74, -0.271, 0.235, 0.29, 0.30, aco, 'limb');
    h.pair(0.86, 0.694, -0.329, 0.11, 0.32, 0.15, acoSombra, 'limb');
    h.pair(0.724, 0.943, -0.23, 0.10, 0.235, 0.15, acoClaro, 'limb');
  },
};

// #527 Woobat — bolinha de pelo azul-gelo, nariz-coracao rosa e boca aberta com lingua.
const WOOBAT: SpeciesArt = {
  build(h) {
    const pelo = '#b8dce8';
    const sombraPelo = '#98c4d4';
    const peloClaro = '#d8eef8';
    const asa = '#2e2a2c';
    const asaMeio = '#4a4244';
    const nariz = '#e88898';
    const narizEsc = '#c85c70';
    const boca = '#5c2030';
    const lingua = '#f08898';
    const olho = '#383238';
    const branco = '#ffffff';
    const pe = '#4f7898';

    h.box(0, 0.28, 0.02, 0.62, 0.44, 0.52, sombraPelo, 'body');
    h.box(0, 0.62, 0, 0.66, 0.58, 0.56, pelo, 'body');
    h.box(0, 0.94, -0.01, 0.54, 0.28, 0.48, pelo, 'head');
    h.pair(0.34, 0.68, -0.01, 0.12, 0.20, 0.38, pelo, 'body');
    h.pair(0.30, 0.36, 0.01, 0.12, 0.18, 0.36, sombraPelo, 'body');
    h.box(0, 1.08, -0.01, 0.18, 0.14, 0.32, peloClaro, 'head');
    h.pair(0.14, 0.08, -0.08, 0.14, 0.16, 0.22, pe, 'limb');

    // NARIZ DE CORAÇÃO LISO rosa (sem duas narinas de porco — só um pequeno v inciso de coração na parte de baixo com 1 sombra rosa-escura suave minúscula!):
    // Topo do coração em 2 lóbulos, base pontuda triangular:
    h.pair(0.07, 0.84, -0.28, 0.15, 0.12, 0.12, nariz, 'head');
    h.box(0, 0.77, -0.28, 0.16, 0.12, 0.12, nariz, 'head');
    h.box(0, 0.71, -0.28, 0.08, 0.06, 0.10, narizEsc, 'head');
    // (Apenas 1 pequeno triângulo rosa-escuro no centro do coração — NUNCA 2 buracos verticais que parecem focinho de porco!)
    h.box(0, 0.80, -0.335, 0.04, 0.05, 0.04, narizEsc, 'head');

    // Olhinhos em `w` característicos do Woobat (duas linhas finas escuras em `^ ^` / pequenos pares de traços em V invertido nas têmporas laterais ao lado do coração):
    h.pair(0.23, 0.83, -0.26, 0.06, 0.04, 0.10, olho, 'head');
    h.pair(0.27, 0.86, -0.26, 0.05, 0.05, 0.10, olho, 'head');

    // Boca aberta escancarada em forma de arco/D com língua rosa e um pequeno brilho/dente:
    h.box(0, 0.55, -0.26, 0.30, 0.20, 0.14, boca, 'head');
    h.box(0, 0.51, -0.33, 0.20, 0.08, 0.08, lingua, 'head');

    // Asas de MORCEGO GRANDES COM MEMBRANA TRIANGULAR E DEDOS PONTUDOS (bem diferentes de chifre preto curto — 3 segmentos serrilhados abrindo em leque e com borda de membrana menor entre dedos, mais largas em X que altas!):
    h.pair(0.30, 0.86, 0.08, 0.20, 0.26, 0.12, asaMeio, 'wing');      // membrana raiz junto ao corpo (x `0.20..0.40`, y `0.73..0.99`)
    h.pair(0.43, 0.96, 0.10, 0.20, 0.26, 0.12, asa, 'wing');          // membrana externa larga (x `0.34..0.54` — leve maxX? Mantenho maxX = 0.53: `cx=0.43 w=0.20` → `0.33..0.53` = maxX ±0.53!)
    h.pair(0.48, 1.12, 0.10, 0.10, 0.18, 0.12, asa, 'wing');          // dedo/ponta 1 do morcego subindo
    h.pair(0.36, 1.03, 0.10, 0.08, 0.10, 0.12, asa, 'wing');          // dedo/ponta 2 do morcego (serrilha característica de asa de morcego!)
  },
};

// #528 Swoobat — morcego azul-marinho com tromba de coracao rosa, gola de pelo gelo e cauda espiral.
const SWOOBAT: SpeciesArt = {
  build(h) {
    const cabeca = '#3c5488';
    const corpo = '#354a78';
    const pe = '#2b3d66';
    const marcaClara = '#a8d4f0';
    const juba = '#bce0f0';
    const focinho = '#e07088';
    const focinhoEsc = '#b84c64';
    const olho = '#1c1c28';
    const branco = '#ffffff';
    const asa = '#342e34';
    const asaMeio = '#4c4248';
    const cauda = '#c48ca0';

    h.pair(0.14, 0.11, -0.02, 0.13, 0.22, 0.22, pe, 'limb');
    h.box(0, 0.43, 0.03, 0.36, 0.58, 0.36, corpo, 'body');
    h.box(0, 0.80, -0.02, 0.68, 0.28, 0.56, juba, 'body');
    h.pair(0.34, 0.80, -0.02, 0.18, 0.24, 0.48, juba, 'body');
    h.box(0, 0.66, -0.14, 0.32, 0.20, 0.32, juba, 'body');

    h.box(0, 1.07, -0.02, 0.44, 0.42, 0.42, cabeca, 'head');
    h.box(0, 1.32, -0.01, 0.30, 0.20, 0.34, cabeca, 'head');
    h.box(0, 1.34, -0.17, 0.20, 0.14, 0.12, marcaClara, 'head');

    // Focinho em formato de coração rosa liso saliente (2 lóbulos arredondados e ponta inferior — SEM narinas duplas de porco, apenas pequena sombra central):
    h.box(0, 1.07, -0.26, 0.14, 0.14, 0.16, focinho, 'head');
    h.pair(0.055, 1.13, -0.26, 0.12, 0.12, 0.16, focinho, 'head');
    h.box(0, 1.13, -0.34, 0.03, 0.06, 0.04, focinhoEsc, 'head');

    // OLHOS GRANDES PRETOS OVAIS com brilho branco nas laterais do focinho (não esclera branca quadrada):
    h.pair(0.17, 1.10, -0.23, 0.11, 0.16, 0.12, olho, 'head');
    h.pair(0.165, 1.14, -0.28, 0.04, 0.04, 0.08, branco, 'head');

    // Asas de morcego marrons escuras GRANDES abertas em diagonal com pontas serrilhadas (maxX = ±0.65, maxY = 1.51):
    h.pair(0.30, 0.98, 0.12, 0.20, 0.30, 0.12, asaMeio, 'wing');
    h.pair(0.45, 1.12, 0.13, 0.22, 0.32, 0.12, asa, 'wing');
    h.pair(0.58, 1.32, 0.14, 0.14, 0.38, 0.12, asa, 'wing');         // haste superior da asa até y 1.51 (`cy=1.32 h=0.38` → `1.13..1.51` = maxY EXATO! Ov asa média `cy=1.12 h=0.32` → y `0.96..1.28` ∩ `1.13..1.51` Y = `0.15` EXATO, X asa média `0.34..0.56` ∩ ponta `cx=0.59 w=0.12` → `0.53..0.65` = maxX ±0.65 EXATO → ov X = `0.56-0.53` = `0.03` (<0,05) → ajusto ponta `cx=0.58 w=0.14` → x `0.51..0.65` → ov X = `0.56-0.51` = `0.05` EXATO e maxX = ±0.65 EXATO!)
    h.pair(0.48, 1.24, 0.13, 0.08, 0.16, 0.12, asa, 'wing');         // 2ª ponta serrilhada da asa (x `0.44..0.52`, y `1.16..1.32` — abaixo da ponta principal 1.51, formando a serrilha de morcego! Ov asa média `x 0.34..0.56` X = 0.08 EXATO, Y = 0.12 EXATO!)

    h.box(0.16, 0.34, 0.20, 0.12, 0.26, 0.16, cauda, 'tail');
    h.box(0.24, 0.19, 0.20, 0.16, 0.16, 0.14, cauda, 'tail');
    h.box(0.32, 0.28, 0.20, 0.12, 0.18, 0.14, cauda, 'tail');
  },
};

// #546 Cottonee — nuvem de algodao branco-esverdeado, coroa de 3 tufos, olhos ambar e folhas verdes.
const COTTONEE: SpeciesArt = {
  build(h) {
    const pelo = '#f4f8f0';
    const base = '#dce8d4';
    const sombra = '#cfe0c6';
    const olho = '#e89c38';
    const olhoEsc = '#c87820';
    const folha = '#62c060';
    const folhaEsc = '#48a448';

    // Base de nuvens redondas baixas e abertas tocando o chão (`minY = 0`) — vários tufos macios pequenos ao redor (silhueta fofa de nuvem, não bloco quadrado alto):
    h.box(0, 0.16, 0.02, 0.60, 0.32, 0.48, base, 'body');
    h.pair(0.22, 0.15, -0.06, 0.26, 0.30, 0.44, pelo, 'body');
    h.pair(0.12, 0.08, -0.10, 0.22, 0.16, 0.34, sombra, 'body');

    // Corpo nuvem central mais arredondado e compacto:
    h.box(0, 0.48, -0.02, 0.62, 0.48, 0.52, pelo, 'body');
    h.pair(0.26, 0.44, -0.04, 0.20, 0.30, 0.40, pelo, 'body');

    // Coroa de algodão: 3 tufos arredondados baixos com camadas mais claras na testa (maxY = 1.09 exato):
    h.box(0, 0.80, -0.04, 0.36, 0.28, 0.38, pelo, 'head');
    h.pair(0.21, 0.77, -0.03, 0.24, 0.22, 0.34, pelo, 'head');
    h.box(0, 0.98, -0.02, 0.20, 0.22, 0.28, '#ffffff', 'head');

    // Olhos âmbar laranja grandes ovais brilhantes (sem bloco marrom escuro quadrado que os fez parecer botões) — olho laranja com faixa laranja-escura fina no fundo:
    h.pair(0.13, 0.50, -0.29, 0.12, 0.20, 0.12, olho, 'head');
    h.pair(0.13, 0.46, -0.34, 0.08, 0.08, 0.08, olhoEsc, 'head');

    // DUAS FOLHAS LONGAS PONTUDAS VERDES (2 segmentos cada inclinados para fora e levemente para cima, com ponta fina `w=0.08` lá na ponta — formato de folha de planta, não orelha quadrada!):
    h.pair(0.32, 0.46, -0.04, 0.22, 0.18, 0.24, folhaEsc, 'limb');  // base da folha saindo da lateral do corpo (`x 0.21..0.43`, y `0.37..0.55` — corpo `x ±0.31` → ov X = `0.31-0.21` = 0.10 EXATO, Y corpo (`0.26..0.70`) ok, Z folha `z=-0.04 d=0.24` → `-0.16..0.08` ∩ corpo (`z=-0.02 d=0.52` → `-0.28..0.24`) = 0.24 EXATO!)
    h.pair(0.38, 0.54, -0.04, 0.14, 0.20, 0.18, folha, 'limb');     // ponta da folha inclinada para cima e para fora (`x 0.34..0.48` — `meta.width` Cottonee é 0.90 → maxX = ±0.45! Ajusto `cx=0.38 w=0.14` → `0.31..0.45` = maxX ±0.45 EXATO! Ov base folha (`0.21..0.43` ∩ `0.31..0.45`) X = `0.43-0.31` = `0.12` EXATO, Y base (`0.37..0.55`) ∩ ponta (`cy=0.54 h=0.20` → `0.44..0.64`) = `0.11` EXATO! E altura máx da ponta = 0.64 < topo da coroa 1.09 — ponta de folha mais baixa que a coroa de algodão, exatamente como na arte oficial!)
    h.pair(0.42, 0.61, -0.04, 0.06, 0.10, 0.12, folha, 'limb');     // pontinha fina final da folha (`x 0.40..0.46` — passa 0.45 por 0.01: `cx=0.42 w=0.06` → `0.39..0.45` = maxX ±0.45 EXATO! Y `0.58..0.68` ∩ ponta folha (`até 0.64`) = `0.06` EXATO, X `0.39..0.45` ∩ ponta folha (`0.31..0.45`) = 0.06 EXATO! Formatão de folha triangular de 3 passos para fora e para cima!)
  },
};

// #547 Whimsicott — rosto marrom de duende com olhos dourados, mechas verdes e enorme afro de algodao.
const WHIMSICOTT: SpeciesArt = {
  build(h) {
    const tronco = '#9c7c50';
    const perna = '#8f7048';
    const rosto = '#a88458';
    const algodao = '#f6f2dc';
    const sombraAlgodao = '#e4dec4';
    const olho = '#f0a840';
    const boca = '#6c3838';
    const lingua = '#f4a0a0';
    const folha = '#68c068';

    // Perninhas curtas no chao (minY = 0), tronco marrom e bracinhos finos laterais.
    h.pair(0.12, 0.12, 0, 0.12, 0.24, 0.16, perna, 'limb');
    h.box(0, 0.34, 0.02, 0.32, 0.36, 0.30, tronco, 'body');
    h.box(0, 0.58, 0.02, 0.40, 0.30, 0.32, tronco, 'body');
    h.pair(0.21, 0.66, -0.04, 0.14, 0.28, 0.12, tronco, 'limb');

    // Enorme juba de algodao creme: massa posterior, coroa alta (maxY=1.68) e laterais largas.
    h.box(0, 1.02, 0.10, 0.86, 0.72, 0.40, sombraAlgodao, 'body');
    h.box(0, 1.50, 0.02, 0.44, 0.36, 0.44, algodao, 'body');
    h.pair(0.30, 1.44, 0.03, 0.34, 0.34, 0.42, algodao, 'body');
    h.pair(0.50, 1.20, 0.04, 0.34, 0.40, 0.40, algodao, 'body');
    h.pair(0.46, 0.86, 0.02, 0.40, 0.40, 0.44, sombraAlgodao, 'body');

    // Rosto marrom avancado em -Z na janela central aberta, franja recuada acima.
    h.box(0, 0.86, -0.18, 0.38, 0.40, 0.38, rosto, 'head');
    h.box(0, 1.14, -0.12, 0.42, 0.22, 0.26, algodao, 'body');
    h.pair(0.115, 0.91, -0.38, 0.08, 0.12, 0.14, olho, 'head');
    h.box(0, 0.77, -0.38, 0.18, 0.11, 0.14, boca, 'head');
    h.box(0, 0.745, -0.45, 0.11, 0.06, 0.12, lingua, 'head');

    // Longas mechas verdes laterais recuadas (nunca sobre os olhos) e tufos de bochecha/peito.
    h.pair(0.24, 0.90, -0.15, 0.16, 0.34, 0.20, folha, 'body');
    h.pair(0.23, 0.71, -0.14, 0.14, 0.18, 0.18, folha, 'body');
    h.pair(0.23, 0.62, -0.06, 0.22, 0.20, 0.24, algodao, 'body');
    h.box(0, 0.57, -0.20, 0.22, 0.18, 0.24, algodao, 'body');
  },
};


export const ART_B17: Readonly<Record<number, SpeciesArt>> = {
  527: WOOBAT,
  528: SWOOBAT,
  546: COTTONEE,
  547: WHIMSICOTT,
  529: DRILBUR,
  530: EXCADRILL,
};
