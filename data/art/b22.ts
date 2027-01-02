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
    h.box(0, 0.73, 0.07, 0.72, 0.22, 0.74, pink, 'body');
    h.box(0, 0.87, 0.01, 0.54, 0.18, 0.50, pink, 'body');
    h.pair(0.35, 0.70, -0.01, 0.12, 0.20, 0.48, pinkDark, 'body');
    // Capuz branco pontudo e longas fitas brancas nas laterais (atingem x = ±0.46).
    h.box(0, 0.98, 0.03, 0.40, 0.16, 0.46, white, 'body');
    h.box(0, 1.04, 0.03, 0.18, 0.14, 0.34, white, 'body');
    h.pair(0.34, 0.62, 0.03, 0.18, 0.30, 0.30, white, 'body');
    h.pair(0.39, 0.36, 0.01, 0.14, 0.34, 0.22, white, 'body');
    // Manchas amarelas brilhantes do manto rosa.
    h.pair(0.14, 0.75, -0.28, 0.10, 0.11, 0.10, yellow, 'body');
    h.pair(0.28, 0.70, -0.28, 0.08, 0.09, 0.10, yellow, 'body');
    // Cabeça/corpo azul-celeste, grandes olhos escuros com brilho e nariz rosa.
    h.box(0, 0.50, -0.02, 0.56, 0.36, 0.52, blue, 'head');
    h.box(0, 0.37, -0.02, 0.44, 0.18, 0.44, blue, 'head');
    h.pair(0.13, 0.52, -0.26, 0.17, 0.19, 0.12, eyeWhite, 'head');
    h.pair(0.13, 0.52, -0.32, 0.11, 0.13, 0.12, pupil, 'head');
    h.pair(0.11, 0.55, -0.38, 0.06, 0.06, 0.12, '#ffffff', 'head');
    h.box(0, 0.43, -0.28, 0.07, 0.09, 0.12, nose, 'head');
    // Tentáculos azuis pendentes (minY = 0); os dois externos inferiores formam LDM/RDM.
    h.pair(0.21, 0.17, -0.04, 0.12, 0.34, 0.14, blue, 'limb');
    h.pair(0.08, 0.21, -0.12, 0.10, 0.30, 0.14, blue, 'body');
    h.pair(0.06, 0.06, -0.12, 0.08, 0.12, 0.12, blueDark, 'body');
  },
};

// #687 Malamar — lula vampira índigo com crista/gola magenta, olhos amarelos e longas fitas lilás.
const MALAMAR: SpeciesArt = {
  build(h) {
    const indigo = '#7070a0';
    const torso = '#706080';
    const magenta = '#c04080';
    const lilac = '#c0c0d0';
    const yellow = '#f4d840';
    const dark = '#282038';
    const faceCol = '#504060';
    const tipIndigo = '#606890';

    // Tronco alongado roxo-índigo e manto superior.
    h.box(0, 0.74, 0.07, 0.36, 0.50, 0.56, torso, 'body');
    h.box(0, 1.08, 0.03, 0.48, 0.36, 0.46, indigo, 'body');
    // Assinatura nº1: gola/crista rosa-magenta brilhante e ombreiras cor-de-rosa.
    h.box(0, 1.31, -0.14, 0.38, 0.10, 0.18, magenta, 'body');
    h.pair(0.32, 1.22, 0, 0.34, 0.22, 0.28, magenta, 'body');
    // Grandes nadadeiras laterais atingindo x = ±0.67.
    h.pair(0.55, 1.14, 0.01, 0.24, 0.24, 0.24, indigo, 'body');
    // Manto-lança superior com fio magenta e pontas curvas (maxY = 1.69).
    h.box(0, 1.37, 0.04, 0.44, 0.30, 0.40, indigo, 'body');
    h.box(0, 1.48, -0.14, 0.10, 0.34, 0.12, magenta, 'body');
    h.box(0, 1.57, 0.04, 0.18, 0.24, 0.28, indigo, 'body');
    h.pair(0.24, 1.48, 0.05, 0.18, 0.22, 0.26, indigo, 'body');
    h.pair(0.33, 1.59, 0.05, 0.14, 0.18, 0.22, tipIndigo, 'body');
    // Manchas amarelas hipnóticas no ventre.
    h.pair(0.08, 0.72, -0.15, 0.08, 0.24, 0.14, yellow, 'body');
    // Rosto escuro com dois olhos amarelos separados de pupilas verticais sob sobrancelha magenta.
    h.box(0, 1.21, -0.18, 0.30, 0.24, 0.20, faceCol, 'head');
    h.pair(0.08, 1.23, -0.27, 0.09, 0.08, 0.12, yellow, 'head');
    h.pair(0.08, 1.23, -0.32, 0.06, 0.06, 0.12, dark, 'head');
    // Longos tentáculos: dois frontais em 'limb' com pontas lilás, fitas externas lilás curvas.
    h.pair(0.16, 0.28, -0.06, 0.14, 0.56, 0.16, indigo, 'limb');
    h.pair(0.16, 0.08, -0.09, 0.14, 0.16, 0.16, lilac, 'limb');
    h.pair(0.29, 0.90, 0, 0.16, 0.56, 0.16, lilac, 'body');
    h.pair(0.38, 0.47, -0.02, 0.14, 0.46, 0.14, lilac, 'body');
  },
};

// #696 Tyrunt — tiranossauro bebê de rocha marrom-acinzentada, chifres laranja e espinhas brancas.
const TYRUNT: SpeciesArt = {
  build(h) {
    const stone = '#706050';
    const stoneDark = '#605040';
    const stoneLight = '#908070';
    const white = '#e0e0e0';
    const tooth = '#f6f6f6';
    const horn = '#e89030';
    const mouthCol = '#6e3545';
    const eyeWhite = '#f4f4f8';
    const pupil = '#1e1a24';

    // Corpo robusto, espinhas brancas do pescoço e braços minúsculos.
    h.box(0, 0.60, 0.14, 0.62, 0.60, 0.56, stone, 'body');
    h.pair(0.33, 0.92, 0.06, 0.16, 0.24, 0.18, white, 'body');
    h.pair(0.24, 0.50, -0.14, 0.12, 0.20, 0.16, stoneDark, 'body');
    // Patas traseiras grossas em 'limb' (clusters LDM/RDM, minY = 0, x externo = ±0.535) e garras.
    h.pair(0.37, 0.24, 0.16, 0.33, 0.48, 0.38, stone, 'limb');
    h.pair(0.37, 0.05, -0.03, 0.25, 0.10, 0.14, tooth, 'limb');
    // Cauda pesada curvada para cima com ponta de chifre laranja.
    h.box(0, 0.56, 0.44, 0.38, 0.32, 0.28, stone, 'tail');
    h.box(0, 0.78, 0.54, 0.28, 0.34, 0.22, stone, 'tail');
    h.box(0, 0.96, 0.58, 0.20, 0.20, 0.18, stoneDark, 'tail');
    h.box(0, 1.07, 0.58, 0.12, 0.14, 0.14, horn, 'tail');
    // Crânio, focinho superior e mandíbula inferior aberta com boca escura recuada e dentes.
    h.box(0, 1.04, -0.26, 0.64, 0.42, 0.56, stone, 'head');
    h.box(0, 0.98, -0.54, 0.58, 0.14, 0.28, stoneLight, 'head');
    h.box(0, 0.68, -0.44, 0.52, 0.18, 0.48, stoneLight, 'head');
    h.box(0, 0.83, -0.40, 0.44, 0.24, 0.40, mouthCol, 'head');
    h.pair(0.17, 0.87, -0.60, 0.08, 0.14, 0.14, tooth, 'head');
    h.pair(0.08, 0.81, -0.60, 0.07, 0.14, 0.14, tooth, 'head');
    // Olhos grandes bravos com sobrancelha pesada (acima do focinho, sem corte) e chifres laranja.
    h.pair(0.15, 1.14, -0.51, 0.16, 0.15, 0.12, eyeWhite, 'head');
    h.pair(0.15, 1.13, -0.56, 0.10, 0.10, 0.12, pupil, 'head');
    h.pair(0.16, 1.235, -0.53, 0.20, 0.09, 0.14, stoneDark, 'head');
    h.pair(0.17, 1.25, -0.44, 0.13, 0.14, 0.16, horn, 'head');
  },
};

// #697 Tyrantrum — rei dinossauro vermelho-carmim com imensa juba/barba branca e coroa laranja.
const TYRANTRUM: SpeciesArt = {
  build(h) {
    const red = '#a05050';
    const redDark = '#804040';
    const redSnout = '#b05848';
    const jawTan = '#b08070';
    const white = '#e0e0e0';
    const tooth = '#f8f8f8';
    const orange = '#e09050';
    const eyeYellow = '#f2c438';
    const mouthCol = '#4e2228';
    const claw = '#808080';

    // Tronco carmesim robusto, pequenos braços de T-Rex laterais e juba/barba branca (x = ±0.71).
    h.box(0, 0.90, 0.10, 0.74, 0.86, 0.72, red, 'body');
    h.pair(0.36, 0.84, -0.30, 0.14, 0.20, 0.24, redDark, 'body');
    h.box(0, 0.96, -0.34, 0.60, 0.40, 0.30, white, 'body');
    h.pair(0.42, 1.36, 0.02, 0.26, 0.34, 0.24, white, 'body');
    h.pair(0.58, 1.44, 0.06, 0.26, 0.28, 0.22, white, 'body');
    // Patas fortes escuras com garras em 'limb' (centro y < 0.38*1.81, LDM/RDM, minY = 0).
    h.pair(0.34, 0.34, 0.20, 0.30, 0.68, 0.42, redDark, 'limb');
    h.pair(0.34, 0.06, -0.03, 0.26, 0.12, 0.16, claw, 'limb');
    // Cauda longa e grossa curvada para cima com espádula laranja na ponta (raiz dentro do tronco).
    h.box(0, 0.92, 0.52, 0.46, 0.44, 0.34, red, 'tail');
    h.box(0, 1.30, 0.64, 0.30, 0.44, 0.32, red, 'tail');
    h.box(0, 1.50, 0.64, 0.36, 0.20, 0.24, orange, 'tail');
    // Crânio carmesim, focinho quadrado, mandíbula aberta com cavidade escura recuada e presas.
    h.box(0, 1.47, -0.34, 0.76, 0.50, 0.60, red, 'head');
    h.box(0, 1.36, -0.68, 0.64, 0.22, 0.26, redSnout, 'head');
    h.box(0, 0.98, -0.58, 0.54, 0.20, 0.46, jawTan, 'head');
    h.box(0, 1.15, -0.48, 0.44, 0.26, 0.44, mouthCol, 'head');
    h.pair(0.20, 1.20, -0.71, 0.10, 0.16, 0.14, tooth, 'head');
    h.pair(0.08, 1.11, -0.71, 0.08, 0.14, 0.14, tooth, 'head');
    // Olhos amarelos brilhantes sob sobrancelhas carmesim escuras (bem acima do focinho).
    h.pair(0.20, 1.56, -0.62, 0.16, 0.10, 0.12, eyeYellow, 'head');
    h.pair(0.20, 1.65, -0.62, 0.20, 0.08, 0.12, redDark, 'head');
    // Coroa de três chifres laranja-dourado (pico central em maxY = 1.81).
    h.box(0, 1.72, -0.58, 0.14, 0.18, 0.16, orange, 'head');
    h.pair(0.22, 1.69, -0.58, 0.12, 0.16, 0.16, orange, 'head');
  },
};

export const ART_B22: Readonly<Record<number, SpeciesArt>> = {
  686: INKAY,
  687: MALAMAR,
  696: TYRUNT,
  697: TYRANTRUM,
  700: SYLVEON,
};
