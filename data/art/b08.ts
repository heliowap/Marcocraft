// Arte voxel autoral do lote B08. Y para cima, frente em -Z.
// Referências por espécie em /tmp/opencode/refs/<slug>.json.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

export const ART_B08: Readonly<Record<number, SpeciesArt>> = {
  // Skarmory: bico de lança e primárias carmesim sob as lâminas de aço.
  227: {
    build(h) {
      const aco = '#c9d2e6';
      const placa = '#9ca7be';
      const junta = '#68718e';
      const pena = '#ab3e42';
      const olho = '#e9c453';
      const pupila = '#282939';

      h.box(0, 0.79, 0.08, 0.75, 0.66, 0.77, aco, 'body', { name: 'tronco' });
      h.box(0, 0.65, -0.02, 0.61, 0.44, 0.65, placa, 'body');
      h.box(0, 1.08, -0.27, 0.41, 0.46, 0.42, junta, 'body');
      h.box(0, 1.33, -0.43, 0.30, 0.32, 0.36, placa, 'body');

      h.box(0, 1.57, -0.58, 0.38, 0.31, 0.37, aco, 'head', { name: 'cabeca' });
      h.box(...h.at('cabeca.front', 0, -0.02, -0.10), 0.30, 0.16, 0.35, aco, 'head');
      h.box(...h.at('cabeca.front', 0, -0.06, -0.30), 0.16, 0.09, 0.18, placa, 'head');
      h.box(...h.at('cabeca.top', 0, 0.05, 0.09), 0.23, 0.22, 0.24, aco, 'head');
      h.box(...h.at('cabeca.top', 0, 0.19, 0.16), 0.12, 0.16, 0.15, aco, 'head');
      h.pair(0.18, 1.61, -0.74, 0.10, 0.092, 0.10, olho, 'head');
      h.pair(0.199, 1.611, -0.781, 0.043, 0.054, 0.035, pupila, 'head');

      h.pair(0.48, 1.07, 0.13, 0.57, 0.31, 0.48, placa, 'wing');
      h.pair(0.74, 1.04, 0.40, 0.79, 0.19, 0.36, '#873539', 'wing');
      h.pair(1.01, 1.20, 0.46, 0.87, 0.22, 0.40, pena, 'wing');
      h.pair(1.16, 1.38, 0.42, 0.97, 0.20, 0.40, pena, 'wing');
      h.pair(1.18, 1.55, 0.33, 1.07, 0.19, 0.42, aco, 'wing');

      h.pair(0.23, 0.43, 0.17, 0.15, 0.37, 0.21, junta, 'limb');
      h.pair(0.25, 0.26, 0.12, 0.22, 0.13, 0.31, pupila, 'limb');
      h.box(...h.at('tronco.back', 0, -0.10, 0.08), 0.23, 0.25, 0.35, junta, 'tail');
      h.box(0, 0.82, 0.76, 0.17, 0.25, 0.22, junta, 'tail');
      h.box(0, 0.99, 0.84, 0.10, 0.23, 0.15, junta, 'tail');
    },
  },

  // Tyranitar: bípede maciço, couraça serrilhada e ventre em losango.
  248: {
    build(h) {
      const couraca = '#a8b681';
      const placa = '#b6c491';
      const sombra = '#829068';
      const ventre = '#7e91b1';
      const fenda = '#363537';
      const unha = '#e0e1dc';

      h.box(0, 0.76, 0.12, 1.00, 0.91, 0.92, couraca, 'body', { name: 'quadril' });
      h.box(0, 1.39, -0.03, 0.91, 0.69, 0.90, couraca, 'body');
      h.box(0, 1.81, -0.13, 0.61, 0.53, 0.67, couraca, 'head', { name: 'cabeca' });
      h.box(...h.at('cabeca.front', 0, 0.12, -0.09), 0.52, 0.22, 0.39, placa, 'head');
      h.box(...h.at('cabeca.front', 0, -0.16, -0.08), 0.42, 0.19, 0.29, sombra, 'head');
      h.box(0, 1.78, -0.52, 0.39, 0.25, 0.24, '#68494a', 'head');
      h.pair(0.19, 1.93, -0.62, 0.135, 0.062, 0.13, unha, 'head');
      h.pair(0.25, 2.01, 0.14, 0.21, 0.19, 0.57, couraca, 'head');

      h.pair(0.47, 1.56, 0.24, 0.36, 0.25, 0.55, placa, 'body');
      h.pair(0.64, 1.69, 0.45, 0.29, 0.17, 0.49, couraca, 'body');

      h.box(0, 1.20, -0.497, 0.27, 0.24, 0.10, '#8e9fbd', 'body');
      h.box(0, 0.96, -0.46, 0.46, 0.29, 0.21, ventre, 'body');
      h.box(0, 0.72, -0.39, 0.26, 0.25, 0.15, '#7083a4', 'body');
      h.pair(0.31, 1.42, -0.46, 0.16, 0.095, 0.095, fenda, 'body');

      h.pair(0.56, 1.18, -0.31, 0.35, 0.30, 0.46, couraca, 'limb');
      h.pair(0.43, 0.40, 0.045, 0.54, 0.80, 0.63, couraca, 'limb');
      h.pair(0.47, 0.55, -0.288, 0.20, 0.16, 0.09, fenda, 'limb');
      h.pair(0.44, 0.09, -0.30, 0.38, 0.18, 0.24, unha, 'limb');

      h.box(...h.at('quadril.back', 0, -0.26, 0.07), 0.59, 0.49, 0.56, sombra, 'tail');
      h.box(0, 0.32, 1.04, 0.41, 0.31, 0.51, couraca, 'tail');
      h.box(0, 0.36, 1.36, 0.23, 0.19, 0.30, sombra, 'tail');
    },
  },

  // Lugia: pescoço longo, asas-mãos e placas dorsais azul-marinho.
  249: {
    build(h) {
      const branco = '#eef0fa';
      const prata = '#bdc5d8';
      const ventre = '#8fa9ce';
      const marinho = '#354976';
      const olho = '#171c2b';

      h.box(0, 0.99, 0.13, 0.93, 0.96, 0.91, branco, 'body');
      h.box(0, 0.95, -0.33, 0.64, 0.59, 0.24, ventre, 'body');
      h.box(0, 0.66, -0.23, 0.43, 0.24, 0.26, '#7995c1', 'body');
      h.box(0, 1.43, -0.25, 0.43, 0.52, 0.57, branco, 'body');
      h.box(0, 1.73, -0.52, 0.31, 0.34, 0.54, branco, 'body');
      h.box(0, 1.94, -0.74, 0.46, 0.29, 0.46, branco, 'head', { name: 'cabeca' });
      h.box(...h.at('cabeca.front', 0, -0.07, -0.06), 0.27, 0.17, 0.23, prata, 'head');
      h.pair(0.20, 2.01, -0.79, 0.15, 0.26, 0.27, marinho, 'head');
      h.pair(0.195, 1.99, -0.926, 0.05, 0.06, 0.045, olho, 'head');

      h.pair(0.70, 1.32, 0.04, 0.74, 0.30, 0.42, branco, 'wing');
      h.pair(1.20, 1.47, 0.08, 0.67, 0.43, 0.73, prata, 'wing');
      // Quatro pontas distinguíveis: abertas no plano da mão, como dedos.
      h.pair(1.22, 1.72, -0.21, 0.22, 0.40, 0.21, branco, 'wing');
      h.pair(1.48, 1.76, -0.022, 0.26, 0.51, 0.20, branco, 'wing');
      h.pair(1.63, 1.65, 0.18, 0.52, 0.25, 0.22, branco, 'wing');
      h.pair(1.47, 1.39, 0.43, 0.42, 0.19, 0.35, branco, 'wing');

      h.pair(0.30, 0.52, 0.29, 0.35, 0.49, 0.36, prata, 'limb');
      h.box(0, 0.74, 0.68, 0.51, 0.41, 0.52, prata, 'tail');
      h.box(0, 0.66, 1.07, 0.25, 0.19, 0.45, prata, 'tail');
      h.box(0, 1.29, 0.56, 0.22, 0.53, 0.22, marinho, 'body');
      h.box(0, 0.96, 0.66, 0.24, 0.28, 0.27, marinho, 'body');
      h.box(0, 0.78, 1.30, 0.18, 0.27, 0.23, marinho, 'tail');
    },
  },

  // Ho-Oh: fênix de três faixas nas asas e leque caudal dourado.
  250: {
    build(h) {
      const carmim = '#d43d2d';
      const sombra = '#b83227';
      const marfim = '#e9ebd9';
      const verde = '#a8bd59';
      const ouro = '#eeb142';
      const luz = '#f6cc62';

      h.box(0, 0.86, 0.07, 0.82, 0.93, 0.83, carmim, 'body', { name: 'tronco' });
      h.box(0, 0.66, -0.063, 0.67, 0.64, 0.70, marfim, 'body');
      h.box(0, 1.28, -0.24, 0.45, 0.49, 0.44, carmim, 'body');
      h.box(0, 1.51, -0.41, 0.32, 0.17, 0.33, verde, 'body');
      h.box(0, 1.67, -0.45, 0.44, 0.30, 0.37, carmim, 'head', { name: 'cabeca' });
      h.box(...h.at('cabeca.front', 0, -0.06, -0.09), 0.26, 0.16, 0.35, ouro, 'head');
      h.box(...h.at('cabeca.top', 0, 0.07, 0.18), 0.34, 0.27, 0.31, ouro, 'head');
      h.pair(0.19, 1.73, -0.625, 0.10, 0.095, 0.10, '#342d36', 'head');

      h.pair(0.66, 1.25, 0.08, 0.87, 0.47, 0.55, carmim, 'wing');
      h.pair(0.75, 1.07, 0.29, 0.83, 0.21, 0.42, marfim, 'wing');
      h.pair(0.79, 0.96, 0.40, 0.82, 0.21, 0.29, verde, 'wing');
      h.pair(1.26, 1.48, 0.08, 0.92, 0.52, 0.49, sombra, 'wing');
      h.pair(1.36, 1.25, 0.29, 0.91, 0.22, 0.40, marfim, 'wing');
      h.pair(1.43, 1.15, 0.40, 0.87, 0.21, 0.27, verde, 'wing');
      h.pair(1.65, 1.69, 0.12, 0.50, 0.31, 0.43, carmim, 'wing');

      h.pair(0.23, 0.35, 0.01, 0.23, 0.23, 0.35, '#515d79', 'limb');
      h.box(...h.at('tronco.back', 0, -0.20, 0.22), 0.51, 0.24, 0.64, ouro, 'tail');
      h.pair(0.26, 0.49, 0.99, 0.35, 0.23, 0.60, ouro, 'tail');
      h.pair(0.50, 0.41, 1.13, 0.39, 0.17, 0.60, luz, 'tail');
    },
  },

  // Celebi: bulbo assimétrico, antenas de ponta azul e olhos bem grandes.
  251: {
    build(h) {
      const cabeca = '#cfe4bb';
      const broto = '#a6ca82';
      const corpo = '#8fb472';
      const asa = '#d5ece3';
      const ponta = '#62a9cf';
      const iris = '#4c9ac5';
      const contorno = '#302e34';
      const branco = '#f8f8ec';

      h.box(0, 0.36, 0.031, 0.37, 0.37, 0.35, corpo, 'body');
      h.box(0, 0.41, -0.11, 0.28, 0.25, 0.18, broto, 'body');
      h.box(0, 0.65, -0.09, 0.64, 0.24, 0.55, cabeca, 'head');
      h.box(0, 0.86, -0.03, 0.78, 0.37, 0.64, cabeca, 'head', { name: 'bulbo' });
      h.box(...h.at('bulbo.top', 0, 0.03, 0.10), 0.63, 0.27, 0.54, cabeca, 'head');
      h.box(...h.at('bulbo.top', 0, 0.17, 0.23), 0.40, 0.26, 0.35, broto, 'head');
      h.box(...h.at('bulbo.top', 0, 0.31, 0.32), 0.19, 0.19, 0.23, broto, 'head');

      h.pair(0.22, 0.80, -0.35, 0.28, 0.29, 0.12, contorno, 'head');
      h.pair(0.223, 0.80, -0.409, 0.21, 0.23, 0.06, branco, 'head');
      h.pair(0.219, 0.80, -0.436, 0.15, 0.205, 0.030, iris, 'head');
      h.pair(0.202, 0.856, -0.450, 0.055, 0.057, 0.016, branco, 'head');
      h.box(0, 0.622, -0.358, 0.085, 0.021, 0.034, '#79916d', 'head');

      h.pair(0.213, 1.055, -0.27, 0.07, 0.26, 0.09, cabeca, 'head');
      h.pair(0.267, 1.21, -0.29, 0.075, 0.21, 0.081, cabeca, 'head');
      h.pair(0.307, 1.36, -0.27, 0.077, 0.16, 0.094, ponta, 'head');

      h.pair(0.32, 0.49, 0.015, 0.39, 0.12, 0.15, cabeca, 'limb');
      h.pair(0.118, 0.19, 0.12, 0.15, 0.28, 0.22, corpo, 'limb');
      h.pair(0.27, 0.50, 0.243, 0.26, 0.19, 0.14, asa, 'wing');
      h.pair(0.40, 0.60, 0.298, 0.23, 0.16, 0.13, asa, 'wing');
    },
  },
};
