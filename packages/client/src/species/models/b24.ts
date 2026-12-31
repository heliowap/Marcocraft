// Lote B24 (Gen 7) — modelos voxel das espécies novas #0752 a #0780.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b24.ts, gerado de data/art/b24.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B24 } from './art-b24.js';

export default defineModelBatch(24, 752, 780, ART_B24);
