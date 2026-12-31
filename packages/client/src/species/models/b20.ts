// Lote B20 (Gen 5) — modelos voxel das espécies novas #0619 a #0649.
// Módulo lazy: carregado por import() apenas quando uma espécie deste lote aparece.
// Espécies com arte autoral (art-b20.ts, gerado de data/art/b20.ts) compilam o
// descritor; as demais usam o plano procedural como fallback.
import { defineModelBatch } from '../batch.js';
import { ART_B20 } from './art-b20.js';

export default defineModelBatch(20, 619, 649, ART_B20);
