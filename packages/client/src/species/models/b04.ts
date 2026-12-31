// Lote B04 (Gen 1) — modelos voxel das espécies novas #0092 a #0121.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b04.ts, gerado de data/art/b04.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B04 } from './art-b04.js';

export default defineModelBatch(4, 92, 121, ART_B04);
