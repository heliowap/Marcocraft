// Divisão dos 32 lotes de geração das 1025 espécies canônicas.
// Módulo pequeno e sem dependências: importado por generate-species.mjs e
// build-species-art.mjs sem puxar o fluxo de geração inteiro.

export const BATCHES = [
  [1, 31, 'Gen 1'], [32, 61, 'Gen 1'], [62, 91, 'Gen 1'], [92, 121, 'Gen 1'], [122, 151, 'Gen 1'],
  [152, 185, 'Gen 2'], [186, 218, 'Gen 2'], [219, 251, 'Gen 2'],
  [252, 285, 'Gen 3'], [286, 319, 'Gen 3'], [320, 353, 'Gen 3'], [354, 386, 'Gen 3'],
  [387, 422, 'Gen 4'], [423, 458, 'Gen 4'], [459, 493, 'Gen 4'],
  [494, 525, 'Gen 5'], [526, 556, 'Gen 5'], [557, 587, 'Gen 5'], [588, 618, 'Gen 5'], [619, 649, 'Gen 5'],
  [650, 685, 'Gen 6'], [686, 721, 'Gen 6'],
  [722, 751, 'Gen 7'], [752, 780, 'Gen 7'], [781, 809, 'Gen 7'],
  [810, 841, 'Gen 8'], [842, 873, 'Gen 8'], [874, 905, 'Gen 8'],
  [906, 935, 'Gen 9'], [936, 965, 'Gen 9'], [966, 995, 'Gen 9'], [996, 1025, 'Gen 9'],
];
