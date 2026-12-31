// Lote B28 (Gen 8) — modelos voxel das espécies novas #0874 a #0905.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b28.ts, gerado de data/art/b28.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B28 } from './art-b28.js';

export default defineModelBatch(28, 874, 905, ART_B28);
