// Lote B14 (Gen 4) — modelos voxel das espécies novas #0423 a #0458.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b14.ts, gerado de data/art/b14.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B14 } from './art-b14.js';

export default defineModelBatch(14, 423, 458, ART_B14);
