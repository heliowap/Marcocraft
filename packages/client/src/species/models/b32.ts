// Lote B32 (Gen 9) — modelos voxel das espécies novas #0996 a #1025.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b32.ts, gerado de data/art/b32.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B32 } from './art-b32.js';

export default defineModelBatch(32, 996, 1025, ART_B32);
