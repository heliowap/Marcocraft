// Lote B25 (Gen 7) — modelos voxel das espécies novas #0781 a #0809.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b25.ts, gerado de data/art/b25.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B25 } from './art-b25.js';

export default defineModelBatch(25, 781, 809, ART_B25);
