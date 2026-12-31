// Lote B05 (Gen 1) — modelos voxel das espécies novas #0122 a #0151.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b05.ts, gerado de data/art/b05.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B05 } from './art-b05.js';

export default defineModelBatch(5, 122, 151, ART_B05);
