// Lote B17 (Gen 5) — modelos voxel das espécies novas #0526 a #0556.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b17.ts, gerado de data/art/b17.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B17 } from './art-b17.js';

export default defineModelBatch(17, 526, 556, ART_B17);
