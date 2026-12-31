// Lote B07 (Gen 2) — modelos voxel das espécies novas #0186 a #0218.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b07.ts, gerado de data/art/b07.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B07 } from './art-b07.js';

export default defineModelBatch(7, 186, 218, ART_B07);
