// GERADO por scripts/build-species-art.mjs a partir de data/art/b04.ts.
// Não edite à mão: rode node scripts/build-species-art.mjs --write.
// Caixas quantizadas ×100: [x,y,z,w,h,d,parte,cor,(nota?)] — parte 0..4 =
// body/head/limb/tail/wing; +5 marca floating: true (com a justificativa no
// 9º elemento); cor é o índice na tabela `c` da espécie.
import type { SpeciesArtChunk } from '@marcocraft/shared';

export const ART_B04: SpeciesArtChunk = {
  94: { c: ['#3c3060', '#584890', '#7a68b0', '#e85038', '#f0f0f0'], b: [[13,9,-3,16,17,18,2,0],[-13,9,-3,16,17,18,2,0],[0,30,0,46,32,42,0,1],[0,57,-1,62,30,46,1,1],[0,76,0,36,10,30,1,2],[18,85,3,10,15,10,1,1],[22,97,5,6,15,10,1,1],[-18,85,3,10,15,10,1,1],[-22,97,5,6,15,10,1,1],[38,62,2,18,6,13,1,1],[-38,62,2,18,6,13,1,1],[0,62,26,9,7,9,1,1],[17,52,25,8,6,8,1,1],[-17,52,25,8,6,8,1,1],[33,42,-2,14,9,14,2,1],[-33,42,-2,14,9,14,2,1],[17,56,-23,9,6,3,1,3],[-17,56,-23,9,6,3,1,3],[9,51,-23,9,6,3,1,3],[-9,51,-23,9,6,3,1,3],[0,37,-23,50,11,3,1,4],[27,45,-23,8,9,3,1,4],[-26,45,-23,8,9,3,1,4],[9,37,-25,2,11,1,1,0],[-8,37,-25,2,11,1,1,0],[0,37,-25,2,11,1,1,0]] },
};

export default ART_B04;
