// Lote B31 (Gen 9) — modelos voxel das espécies novas #0966 a #0995.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b31.ts, gerado de data/art/b31.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B31 } from './art-b31.js';

export default defineModelBatch(31, 966, 995, ART_B31);
