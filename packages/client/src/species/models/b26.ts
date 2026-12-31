// Lote B26 (Gen 8) — modelos voxel das espécies novas #0810 a #0841.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b26.ts, gerado de data/art/b26.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B26 } from './art-b26.js';

export default defineModelBatch(26, 810, 841, ART_B26);
