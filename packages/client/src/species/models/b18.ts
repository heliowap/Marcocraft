// Lote B18 (Gen 5) — modelos voxel das espécies novas #0557 a #0587.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b18.ts, gerado de data/art/b18.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B18 } from './art-b18.js';

export default defineModelBatch(18, 557, 587, ART_B18);
