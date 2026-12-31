// Lote B03 (Gen 1) — modelos voxel das espécies novas #0062 a #0091.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b03.ts, gerado de data/art/b03.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B03 } from './art-b03.js';

export default defineModelBatch(3, 62, 91, ART_B03);
