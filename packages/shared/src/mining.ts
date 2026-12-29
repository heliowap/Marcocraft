import { B, blockDef, type BlockDef } from './blocks.js';
import { TICK_RATE } from './constants.js';
import { ITEM, itemDef, type ItemDef } from './items.js';

function toolSpeed(block: BlockDef, item: ItemDef | undefined): number {
  const special = item?.tool && block.toolSpeeds?.[item.tool];
  if (special) return special;
  return block.tool !== 'none' && item?.tool === block.tool ? item.digSpeed ?? 1 : 1;
}

/**
 * Avança um tick; progresso em [0,1]. Infinity indica quebra proibida.
 * Tempo base: dureza × 1,5 s se o item permite colher, × 5 s se não (minecraft.wiki/w/Breaking#Mining_efficiency).
 * `wear` é o desgaste do item ao concluir (minecraft.wiki/w/Durability#Tool_&_weapon_durability).
 */
export function mining(blockId: number, itemId: number, state: {
  onGround: boolean; submerged: boolean; creative?: boolean;
}, previous = 0) {
  const block = blockDef(blockId);
  const item = itemDef(itemId);
  const harvest = block.minTier === 0 || (block.tool !== 'none' && item?.tool === block.tool && (item.tier ?? 0) >= block.minTier);
  // O Malho de Brasa segue a Mace: não acelera a quebra e gasta 2, como a espada.
  const weapon = item?.tool === 'sword' || itemId === ITEM.MALHO_BRASA;
  const penalty = (state.onGround ? 1 : 5) * (state.submerged ? 5 : 1);
  const forbidden = blockId === B.AIR || block.hardness < 0 || !!block.fluid ||
    (state.creative && weapon);
  const ticks = forbidden ? Infinity : state.creative ? 1
    // O corte evita que o ponto flutuante acrescente um tick a um resultado exato.
    : Math.max(1, Math.ceil(block.hardness * (harvest ? 1.5 : 5) * TICK_RATE * penalty / toolSpeed(block, item) - 1e-9));
  const sum = previous + 1 / ticks;
  const progress = forbidden ? 0 : sum >= 1 - 1e-10 ? 1 : sum;
  const shears = item?.tool === 'shears';
  const wear = state.creative || !item?.durability || (!weapon && item.tool === 'none') || (block.hardness === 0 && !shears) ? 0
    : weapon ? 2 : 1;
  return { ticks, harvest: harvest && !forbidden && !state.creative, progress, wear,
    stage: Math.min(9, Math.floor(progress * 10 + 1e-10)), delay: state.creative ? 4 : ticks === 1 ? 0 : 6 };
}
