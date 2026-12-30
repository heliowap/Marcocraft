// Índice de lotes lazy: cada import() vira um chunk próprio da geração no build.
import type { ModelBatchModule } from '../batch.js';

export interface ModelBatchEntry {
  readonly id: number;
  readonly firstNo: number;
  readonly lastNo: number;
  readonly load: () => Promise<{ default: ModelBatchModule }>;
}

export const MODEL_BATCHES: readonly ModelBatchEntry[] = [
  { id: 1, firstNo: 1, lastNo: 31, load: () => import('./b01.js') },
  { id: 2, firstNo: 32, lastNo: 61, load: () => import('./b02.js') },
  { id: 3, firstNo: 62, lastNo: 91, load: () => import('./b03.js') },
  { id: 4, firstNo: 92, lastNo: 121, load: () => import('./b04.js') },
  { id: 5, firstNo: 122, lastNo: 151, load: () => import('./b05.js') },
  { id: 6, firstNo: 152, lastNo: 185, load: () => import('./b06.js') },
  { id: 7, firstNo: 186, lastNo: 218, load: () => import('./b07.js') },
  { id: 8, firstNo: 219, lastNo: 251, load: () => import('./b08.js') },
  { id: 9, firstNo: 252, lastNo: 285, load: () => import('./b09.js') },
  { id: 10, firstNo: 286, lastNo: 319, load: () => import('./b10.js') },
  { id: 11, firstNo: 320, lastNo: 353, load: () => import('./b11.js') },
  { id: 12, firstNo: 354, lastNo: 386, load: () => import('./b12.js') },
  { id: 13, firstNo: 387, lastNo: 422, load: () => import('./b13.js') },
  { id: 14, firstNo: 423, lastNo: 458, load: () => import('./b14.js') },
  { id: 15, firstNo: 459, lastNo: 493, load: () => import('./b15.js') },
  { id: 16, firstNo: 494, lastNo: 525, load: () => import('./b16.js') },
  { id: 17, firstNo: 526, lastNo: 556, load: () => import('./b17.js') },
  { id: 18, firstNo: 557, lastNo: 587, load: () => import('./b18.js') },
  { id: 19, firstNo: 588, lastNo: 618, load: () => import('./b19.js') },
  { id: 20, firstNo: 619, lastNo: 649, load: () => import('./b20.js') },
  { id: 21, firstNo: 650, lastNo: 685, load: () => import('./b21.js') },
  { id: 22, firstNo: 686, lastNo: 721, load: () => import('./b22.js') },
  { id: 23, firstNo: 722, lastNo: 751, load: () => import('./b23.js') },
  { id: 24, firstNo: 752, lastNo: 780, load: () => import('./b24.js') },
  { id: 25, firstNo: 781, lastNo: 809, load: () => import('./b25.js') },
  { id: 26, firstNo: 810, lastNo: 841, load: () => import('./b26.js') },
  { id: 27, firstNo: 842, lastNo: 873, load: () => import('./b27.js') },
  { id: 28, firstNo: 874, lastNo: 905, load: () => import('./b28.js') },
  { id: 29, firstNo: 906, lastNo: 935, load: () => import('./b29.js') },
  { id: 30, firstNo: 936, lastNo: 965, load: () => import('./b30.js') },
  { id: 31, firstNo: 966, lastNo: 995, load: () => import('./b31.js') },
  { id: 32, firstNo: 996, lastNo: 1025, load: () => import('./b32.js') },
];
