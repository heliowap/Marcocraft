// Lote B30 (Gen 9) — modelos voxel das espécies novas #0936 a #0965.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b30.ts, gerado de data/art/b30.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B30 } from './art-b30.js';

export default defineModelBatch(30, 936, 965, ART_B30);
