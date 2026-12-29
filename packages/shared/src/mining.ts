import { B, blockDef } from './blocks.js';
import { TICK_RATE } from './constants.js';
import { itemDef } from './items.js';

/** Avança um tick; progresso em [0,1]. Infinity indica quebra proibida. */
export function mining(blockId: number, itemId: number, state: {
  onGround: boolean; submerged: boolean; creative?: boolean;
}, previous = 0) {
  const block = blockDef(blockId);
  const item = itemDef(itemId);
  const matches = block.tool !== 'none' && item?.tool === block.tool;
  const harvest = block.minTier === 0 || (matches && (item?.tier ?? 0) >= block.minTier);
  const speed = matches ? item?.digSpeed ?? 1 : 1;
  const penalty = (state.onGround ? 1 : 5) * (state.submerged ? 5 : 1);
  const forbidden = blockId === B.AIR || block.hardness < 0 || !!block.fluid ||
    (state.creative && item?.tool === 'sword');
  const ticks = forbidden ? Infinity : state.creative ? 1
    : Math.max(1, Math.ceil(block.hardness * TICK_RATE * penalty / speed));
  const sum = previous + 1 / ticks;
  const progress = forbidden ? 0 : sum >= 1 - 1e-10 ? 1 : sum;
  return { ticks, harvest: !!harvest && !forbidden && !state.creative, progress,
    stage: Math.min(9, Math.floor(progress * 10 + 1e-10)), delay: state.creative ? 4 : ticks === 1 ? 0 : 6 };
}
