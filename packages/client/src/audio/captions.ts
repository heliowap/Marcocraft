// Texto e direção das legendas de som. Materiais e Espécies saem do nome do evento; só os avulsos têm texto próprio.

import { aurora } from '../aurora.js';
import { sound } from './events.js';

/** Como no Java, o bloco não é dito (https://minecraft.wiki/w/Closed_captions#Usage). */
const ACTIONS: Record<string, string> = {
  step: 'Passos', hit: 'Bloco sendo quebrado', break: 'Bloco quebrado', place: 'Bloco colocado', fall: 'Algo cai sobre um bloco',
};
const STATES: Record<string, string> = { idle: 'chama', hurt: 'se machuca', die: 'morre' };
const SINGLE: Record<string, string> = {
  hurt: 'Jogador se machuca', death: 'Jogador morre', respawn: 'Jogador renasce', burp: 'Arroto', eat: 'Alguém come', drink: 'Alguém bebe',
  swing: 'Golpe no ar', attack_weak: 'Golpe fraco', attack_strong: 'Golpe forte', attack_crit: 'Golpe crítico', attack_sweep: 'Golpe em área',
  item_break: 'Item se quebra', pickup: 'Item recolhido', xp: 'Experiência recebida', levelup: 'Jogador sobe de nível',
  splash: 'Mergulho', swim: 'Alguém nada', bubble: 'Bolhas estouram', arrow_shoot: 'Flecha disparada', arrow_hit: 'Flecha acerta',
  hoe: 'Enxada ara a terra', shear: 'Tesoura corta', milk: 'Balde se enche de leite', capture: 'Criatura capturada', release: 'Criatura liberada',
  door: 'Porta range', chest_open: 'Baú se abre', chest_close: 'Baú se fecha', lever: 'Interruptor clica', lamp: 'Lâmpada estala',
  explosion: 'Explosão', portal: 'Portal zumbe', water: 'Água corre', lava: 'Lava borbulha', fire: 'Fogo crepita', furnace: 'Fornalha crepita',
  cave: 'Ruído sinistro', rain: 'Chuva cai', thunder: 'Trovão ressoa',
};

/** Legenda do evento. Interface, música e eventos desconhecidos não têm. `species` dá o nome da Espécie no Tema. */
export function captionOf(name: string, species: (kind: number) => string, inAurora = aurora): string | undefined {
  const known = sound(name, inAurora);
  if (!known || known.bus === 'volumeUi') return undefined;
  const [action, state, kind] = name.split('_');
  if (action === 'mob') return `${species(Number(kind))} ${STATES[state]}`;
  return SINGLE[name] ?? SINGLE[action] ?? ACTIONS[action];
}

export interface Ear { x: number; y: number; z: number; yaw: number; pitch: number }
export interface Point { x: number; y: number; z: number }

/** Lado de onde o som vem: -1 esquerda, 1 direita, 0 na tela, no próprio jogador ou sem lugar. */
export function sideOf(ear: Ear, at: Point | undefined): -1 | 0 | 1 {
  if (!at) return 0;
  const dx = at.x - ear.x, dy = at.y - ear.y, dz = at.z - ear.z;
  if (Math.hypot(dx, dz) < 1) return 0;
  const { yaw, pitch } = ear, flat = Math.cos(pitch), distance = Math.hypot(dx, dy, dz);
  const ahead = (-Math.sin(yaw) * flat * dx + Math.sin(pitch) * dy - Math.cos(yaw) * flat * dz) / distance;
  // Cone de 60° para cada lado do olhar. Medida sem fonte.
  if (ahead > .5) return 0;
  return Math.cos(yaw) * dx - Math.sin(yaw) * dz < 0 ? -1 : 1;
}
