// Arte voxel autoral do lote B22 (#0686–#0721).
// Y para cima, frente em -Z. Fichas e referências em /tmp/opencode/refs.
import type { SpeciesArt } from '../../packages/shared/src/species/art.js';

// #700 Sylveon — laços na orelha esquerda e no pescoço, com dois pares de fitas.
const SYLVEON: SpeciesArt = {
  build(h) {
    const pelo = '#f7f4f5';
    const rosa = '#ed9aae';
    const miolo = '#526f9d';
    const olho = '#6bbddd';
    const laco = '#fdf4ee';
    const rubor = '#e9a1b3';
    const ponta = '#80cde6';

    h.box(0, 0.535, 0.118, 0.35, 0.30, 0.682, pelo, 'body');
    h.box(0, 0.705, -0.222, 0.285, 0.452, 0.34, pelo, 'body');
    // O rosa dos pés fica no mesmo grupo e pivô das canelas marfim.
    h.pair(0.14, 0.295, -0.224, 0.102, 0.416, 0.135, pelo, 'limb');
    h.pair(0.14, 0.081, -0.245, 0.116, 0.162, 0.174, rosa, 'limb');
    h.pair(0.141, 0.303, 0.322, 0.125, 0.43, 0.173, pelo, 'limb');
    h.pair(0.141, 0.079, 0.306, 0.129, 0.158, 0.179, rosa, 'limb');

    h.box(0, 0.959, -0.295, 0.441, 0.313, 0.331, rosa, 'head');
    h.box(0, 0.917, -0.45, 0.388, 0.217, 0.109, pelo, 'head');
    h.pair(0.108, 0.958, -0.509, 0.096, 0.126, 0.035, olho, 'head');
    h.box(-0.177, 1.249, -0.271, 0.154, 0.393, 0.136, rosa, 'head');
    h.box(-0.177, 1.252, -0.34, 0.071, 0.259, 0.041, miolo, 'head');
    h.box(0.222, 1.219, -0.239, 0.157, 0.373, 0.143, rosa, 'head');
    h.box(0.23, 1.247, -0.313, 0.071, 0.235, 0.043, miolo, 'head');

    h.box(0.03, 0.599, 0.454, 0.128, 0.139, 0.243, rosa, 'tail');
    h.box(0.056, 0.737, 0.595, 0.12, 0.21, 0.16, rosa, 'tail');

    // O laço da orelha e suas fitas acompanham a cabeça.
    h.box(0.248, 1.112, -0.359, 0.15, 0.172, 0.109, laco, 'head');
    h.box(0.351, 1.056, -0.394, 0.145, 0.129, 0.112, rubor, 'head');
    h.box(0.47, 1.045, -0.39, 0.182, 0.081, 0.128, laco, 'head');
    h.box(0.594, 1.101, -0.337, 0.12, 0.087, 0.114, ponta, 'head');
    h.box(-0.056, 1.117, -0.236, 0.73, 0.073, 0.162, laco, 'head');

    // As fitas da gola saem para lados opostos; uma recua junto ao flanco.
    h.box(-0.086, 0.732, -0.395, 0.197, 0.175, 0.129, laco, 'body');
    h.box(0.081, 0.765, -0.407, 0.185, 0.157, 0.123, rubor, 'body');
    h.box(-0.306, 0.636, -0.384, 0.34, 0.111, 0.079, laco, 'body');
    h.box(-0.517, 0.563, -0.322, 0.132, 0.107, 0.12, ponta, 'body');
    h.box(0.207, 0.701, -0.167, 0.103, 0.074, 0.434, laco, 'body');
  },
};

export const ART_B22: Readonly<Record<number, SpeciesArt>> = {
  700: SYLVEON,
};
