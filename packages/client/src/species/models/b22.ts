// Lote B22 (Gen 6) — modelos voxel das espécies novas #0686 a #0721.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b22.ts, gerado de data/art/b22.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B22 } from './art-b22.js';

export default defineModelBatch(22, 686, 721, ART_B22);
