// Lote B01 (Gen 1) — modelos voxel das espécies novas #0001 a #0031.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b01.ts, gerado de data/art/b01.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B01 } from './art-b01.js';

export default defineModelBatch(1, 1, 31, ART_B01);
