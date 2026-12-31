// Lote B06 (Gen 2) — modelos voxel das espécies novas #0152 a #0185.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b06.ts, gerado de data/art/b06.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B06 } from './art-b06.js';

export default defineModelBatch(6, 152, 185, ART_B06);
