// Famílias de materiais do Marcocraft. Os intervalos reservam espaço entre famílias
// para que novas entradas não alterem os IDs gravados em mundos existentes.
import type { B, BlockDef } from './blocks.js';

export type CatalogGroup = 'stone' | 'wood' | 'ceramic' | 'textile' | 'glass' | 'light' | 'mineral' | 'nature' | 'utility';
export type CatalogPattern =
  | 'grain' | 'strata' | 'veins' | 'brick' | 'tile' | 'mosaic' | 'carved' | 'pebbles'
  | 'bark' | 'rings' | 'boards' | 'parquet' | 'weave' | 'panel'
  | 'glass' | 'lattice' | 'glaze' | 'medallion' | 'felt' | 'stitches' | 'matte'
  | 'ore' | 'crystal' | 'plate' | 'rivet' | 'foliage' | 'sprig' | 'flower' | 'fungus'
  | 'lamp' | 'lantern' | 'beacon' | 'filament' | 'bench' | 'ladder' | 'grip' | 'vent';

export interface CatalogPaint {
  pattern: CatalogPattern;
  base: string;
  accent: string;
}

export interface CatalogBlock extends BlockDef {
  group: CatalogGroup;
  family: string;
  variant: string;
  sourceId: number;
  paint: CatalogPaint;
}

type Material = readonly [key: string, name: string, base: string, accent: string];
type Finish = readonly [key: string, label: string, pattern: CatalogPattern];
type Props = Partial<Pick<BlockDef, 'solid' | 'opaque' | 'render' | 'hardness' | 'tool' | 'minTier' | 'toolSpeeds' | 'light' |
  'soundType' | 'transparent' | 'collide' | 'climbable' | 'replaceable' | 'slowFactor' | 'flammable' | 'interact'>>;

const rocks: readonly Material[] = [
  ['ardosia', 'Ardósia', '#535d71', '#94a5b5'], ['basalto', 'Basalto', '#46424c', '#777483'],
  ['travertino', 'Travertino', '#a9987f', '#e1c9a1'], ['laterita', 'Laterita', '#9e5f4d', '#cb8864'],
  ['gnaisse', 'Gnaisse', '#7a737b', '#c7b5ad'], ['serpentina', 'Serpentina', '#597768', '#acc59a'],
  ['granada', 'Granada', '#816071', '#c9969d'], ['andesito', 'Andesito', '#697175', '#a9acac'],
  ['porfiro', 'Pórfiro', '#765d65', '#d2a4a8'], ['jaspe', 'Jaspe', '#ab644c', '#e39e62'],
  ['riolito', 'Riolito', '#a28b86', '#d6b4a1'], ['arenito_dunas', 'Arenito de Dunas', '#b58a55', '#e2bf85'],
  ['arenito_rosado', 'Arenito Rosado', '#b9867e', '#f0beb0'], ['calcario_concha', 'Calcário de Concha', '#bdbaa4', '#eee1be'],
  ['marmore_bruma', 'Mármore de Bruma', '#aab6c2', '#e7ece7'], ['marmore_oliva', 'Mármore Oliva', '#777f58', '#c3c693'],
  ['tufo', 'Tufo', '#817c65', '#b9ad82'], ['quartzito', 'Quartzito', '#a897a5', '#dfccd7'],
];

const woods: readonly Material[] = [
  ['trau', 'Trau', '#936644', '#d1a270'], ['pinho', 'Pinho', '#826349', '#c7a071'],
  ['salix', 'Salix', '#a58d72', '#dbc4a1'], ['cedril', 'Cedril', '#a16b50', '#d59872'],
  ['juncal', 'Juncal', '#b29a58', '#d5c379'], ['brumal', 'Brumal', '#7c748b', '#b5a5bd'],
  ['doural', 'Doural', '#af8552', '#e0b977'], ['rubral', 'Rubral', '#985657', '#cf897e'],
  ['umbril', 'Umbril', '#5f5058', '#a27a6d'], ['alval', 'Alval', '#c2ae87', '#f0daba'],
  ['teiral', 'Teiral', '#7a8467', '#b4b697'], ['ambral', 'Ambral', '#aa7753', '#dda768'],
];

const colors: readonly Material[] = [
  ['marfim', 'Marfim', '#d3c3a8', '#fff0cf'], ['fumaca', 'Fumaça', '#9b9da9', '#d8d7d9'],
  ['carvao', 'Carvão', '#454a56', '#8a90a0'], ['framboesa', 'Framboesa', '#a44d66', '#ed9b9e'],
  ['papoula', 'Papoula', '#b4544b', '#f69e79'], ['tangerina', 'Tangerina', '#b77546', '#f9b57b'],
  ['acafrao', 'Açafrão', '#bc984c', '#f7db8b'], ['oliva', 'Oliva', '#7f8953', '#cbd189'],
  ['samambaia', 'Samambaia', '#598560', '#9ece93'], ['lagoa', 'Lagoa', '#548f8c', '#95d0bd'],
  ['petroleo', 'Petróleo', '#446d81', '#88b6be'], ['anil', 'Anil', '#576fa2', '#a1b7e6'],
  ['iris', 'Íris', '#80699f', '#c3a7d9'], ['lavanda', 'Lavanda', '#a88fac', '#e0c4e2'],
  ['goiaba', 'Goiaba', '#bd838a', '#f4bdab'], ['cacau', 'Cacau', '#8e6a5c', '#ce9d7d'],
];

const minerals: readonly Material[] = [
  ['calcopirita', 'Calcopirita', '#74686a', '#eaaa60'], ['coltan', 'Coltan', '#454454', '#9a94ab'],
  ['hematita', 'Hematita', '#656071', '#d18c8a'], ['magnetita', 'Magnetita', '#41495b', '#899ab5'],
  ['esfalerita', 'Esfalerita', '#73534d', '#d29469'], ['galena', 'Galena', '#676b80', '#aebad4'],
  ['pirita', 'Pirita', '#87764e', '#e9c776'], ['cuprita', 'Cuprita', '#85575d', '#df9186'],
  ['berilo', 'Berilo', '#567b71', '#a9df9e'], ['cianita', 'Cianita', '#536c92', '#8fe1ec'],
  ['albita', 'Albita', '#877d91', '#e3d1ee'], ['fluorita', 'Fluorita', '#806694', '#d9a7e6'],
];

const flora: readonly Material[] = [
  ['brisa', 'Brisa', '#4a786b', '#a0d0af'], ['orvalha', 'Orvalha', '#426a66', '#9ad7e1'],
  ['fagulha', 'Fagulha', '#58744d', '#f1b675'], ['campanha', 'Campanha', '#587957', '#daa6c4'],
  ['marola', 'Marola', '#487565', '#a0cda5'], ['nimbla', 'Nimbla', '#526e70', '#c5c1dd'],
  ['melva', 'Melva', '#63784f', '#e7d28a'], ['espinela', 'Espinela', '#57775b', '#d1879d'],
  ['vinhata', 'Vinhata', '#536557', '#b6a1d0'], ['umbela', 'Umbela', '#747b53', '#e2c2a3'],
  ['guara', 'Guará', '#66785c', '#e08c67'], ['cantil', 'Cantil', '#5f755f', '#9bc3a0'],
  ['sambral', 'Sambral', '#526652', '#d4a783'], ['nevada', 'Nevada', '#638580', '#e1ebd3'],
  ['lunaria', 'Lunária', '#536f67', '#a8addb'], ['duna', 'Duna', '#747951', '#e6c28b'],
];

const rockFinishes: readonly Finish[] = [
  ['bruta', 'Rocha bruta', 'grain'], ['estrato', 'Bloco estratificado', 'strata'],
  ['polida', 'Placa polida', 'veins'], ['tijolo', 'Tijolos', 'brick'],
  ['pavimento', 'Pavimento', 'tile'], ['mosaico', 'Mosaico', 'mosaic'],
  ['entalhe', 'Friso entalhado', 'carved'], ['seixos', 'Seixos compactados', 'pebbles'],
];

const woodFinishes: readonly Finish[] = [
  ['casca', 'Madeira com casca', 'bark'], ['corte', 'Madeira de topo', 'rings'],
  ['tabua', 'Tábuas', 'boards'], ['parquete', 'Parquete', 'parquet'],
  ['fibra', 'Trama de madeira', 'weave'], ['painel', 'Painel almofadado', 'panel'],
  ['mosaico', 'Mosaico de marchetaria', 'mosaic'], ['friso', 'Friso de madeira', 'carved'],
];

const colorFinishes: ReadonlyArray<readonly [Finish, CatalogGroup]> = [
  [['argila', 'Argila tingida', 'matte'], 'ceramic'], [['esmalte', 'Cerâmica esmaltada', 'glaze'], 'ceramic'],
  [['tijolo', 'Tijolos esmaltados', 'brick'], 'ceramic'], [['azulejo', 'Azulejos', 'tile'], 'ceramic'],
  [['rosacea', 'Azulejo floral', 'medallion'], 'ceramic'], [['mosaico', 'Pastilhas', 'mosaic'], 'ceramic'],
  [['tecido', 'Tecido trançado', 'weave'], 'textile'], [['feltro', 'Feltro', 'felt'], 'textile'],
  [['bordado', 'Bordado', 'stitches'], 'textile'], [['vidro', 'Vitral', 'glass'], 'glass'],
  [['grade', 'Vitral com treliça', 'lattice'], 'glass'],
];

const mineralFinishes: readonly Finish[] = [
  ['minerio', 'Rocha com', 'ore'], ['cristal', 'Agregado de', 'crystal'],
  ['placa', 'Placa de', 'plate'], ['rebite', 'Painel rebitado de', 'rivet'],
  ['polida', 'Bloco mineral polido', 'veins'],
];

const plantFinishes: readonly Finish[] = [
  ['folhagem', 'Folhagem', 'foliage'], ['ramo', 'Ramos', 'sprig'],
  ['flor', 'Flores', 'flower'], ['fungo', 'Fungos', 'fungus'],
];

const lightFinishes: readonly Finish[] = [
  ['celula', 'Célula luminosa', 'lamp'], ['lanterna', 'Lanterna', 'lantern'],
  ['farol', 'Farol', 'beacon'], ['filamento', 'Filamento de luz', 'filament'],
];

const utilityFinishes: readonly Finish[] = [
  ['bancada', 'Bancada de trabalho', 'bench'], ['escada', 'Escada de mão', 'ladder'],
  ['aderente', 'Piso aderente', 'grip'], ['vazado', 'Painel vazado', 'vent'],
];

export function createBlockCatalog(base: typeof B): readonly CatalogBlock[] {
  const result: CatalogBlock[] = [];
  const add = (id: number, material: Material, finish: Finish, group: CatalogGroup, sourceId: number, props: Props) => {
    const [family, name, color, accent] = material;
    const [variant, label, pattern] = finish;
    result.push({
      id, name: `${group}_${family}_${variant}`, itemName: `${label} · ${name}`, tiles: [id + 166],
      group, family, variant, sourceId, paint: { pattern, base: color, accent },
      solid: true, opaque: true, render: 'cube', hardness: 1.5, tool: 'pickaxe', minTier: 1, light: 0, soundType: 'stone',
      ...props,
    });
  };
  // Os Acabamentos não existem no Java. Cada um copia dureza e ferramenta do bloco citado (minecraft.wiki/w/Breaking).
  const stoneProps: Props = { tool: 'pickaxe', hardness: 1.5, minTier: 1 };                    // Andesite, Stone Bricks
  const woodProps: Props = { tool: 'axe', hardness: 2, minTier: 0, soundType: 'wood', flammable: true };
  const transparent: Props = { render: 'translucent', opaque: false, transparent: true, tool: 'none', minTier: 0, hardness: 0.3, soundType: 'glass' }; // Stained Glass
  const cross: Props = { render: 'cross', solid: false, opaque: false, transparent: true, collide: false, tool: 'none', minTier: 0, hardness: 0, soundType: 'plant' }; // Flower, Mushroom

  rocks.forEach((m, i) => rockFinishes.forEach((f, j) =>
    add(90 + i * 8 + j, m, f, 'stone', i >= 11 && i <= 13 ? base.SAND : base.COBBLE,
      // Sandstone 0,8; seixos como Cobblestone 2.
      { ...stoneProps, hardness: i >= 11 && i <= 13 ? 0.8 : f[0] === 'seixos' ? 2 : 1.5 })));
  const woodSources = [base.PLANKS_TRAU, base.PLANKS_PINHO, base.PLANKS_SALIX];
  const logSources = [base.LOG_TRAU, base.LOG_PINHO, base.LOG_SALIX];
  woods.forEach((m, i) => woodFinishes.forEach((f, j) =>
    add(240 + i * 8 + j, m, f, 'wood', (j < 2 ? logSources : woodSources)[i % 3], woodProps)));
  colors.forEach((m, i) => colorFinishes.forEach(([f, group], j) => {
    const props: Props = group === 'glass' ? transparent
      : group === 'textile' ? { tool: 'shears', toolSpeeds: { shears: 5 }, minTier: 0, hardness: 0.8, soundType: 'cloth', flammable: true } // Wool
      // Terracotta 1,25; Bricks 2; demais como Glazed Terracotta 1,4.
      : { ...stoneProps, hardness: f[0] === 'argila' ? 1.25 : f[0] === 'tijolo' ? 2 : 1.4 };
    const source = group === 'glass' ? base.GLASS : group === 'textile' ? base.FIBRA_BLOCK : base.CLAY;
    add(340 + i * 11 + j, m, f, group, source, props);
  }));
  const mineralSources = [base.BLOCK_COPPER, base.BLOCK_COAL, base.BLOCK_IRON, base.BLOCK_IRON,
    base.BLOCK_COPPER, base.BLOCK_IRON, base.BLOCK_GOLD, base.BLOCK_COPPER,
    base.BLOCK_CRISTALITA, base.BLOCK_CRISTALITA, base.BLOCK_IRON, base.BLOCK_CRISTALITA];
  minerals.forEach((m, i) => mineralFinishes.forEach((f, j) =>
    add(530 + i * 5 + j, m, f, 'mineral', mineralSources[i],
      // Coal Ore 3; Block of Amethyst e Polished Andesite 1,5; Cut Copper 3 com picareta de pedra.
      { tool: 'pickaxe', hardness: f[0] === 'cristal' || f[0] === 'polida' ? 1.5 : 3,
        minTier: j === 2 || j === 3 ? 2 : 1, soundType: j === 2 || j === 3 ? 'metal' : 'stone' })));
  const plantSources = [base.FLOR_VIOLETA, base.FLOR_SOL, base.FLOR_LUA];
  flora.forEach((m, i) => plantFinishes.forEach((f, j) => {
    const props: Props = j === 0
      ? { ...cross, render: 'cutout', tool: 'hoe', toolSpeeds: { shears: 15, sword: 1.5 }, hardness: 0.2, flammable: true } // Leaves
      : cross;
    add(600 + i * 4 + j, m, f, 'nature', plantSources[i % 3], props);
  }));
  colors.slice(0, 12).forEach((m, i) => lightFinishes.forEach((f, j) =>
    add(675 + i * 4 + j, m, f, 'light', base.PEDRALUZ,
      // Lantern 3,5 com picareta; End Rod 0; célula e farol como Sea Lantern 0,3.
      j === 1 ? { ...cross, tool: 'pickaxe', minTier: 1, light: 13, hardness: 3.5, soundType: 'glass' }
        : j === 3 ? { ...cross, light: 10, soundType: 'glass' }
          : { tool: 'none', minTier: 0, light: j === 2 ? 15 : 12, hardness: 0.3, soundType: 'glass' })));
  woods.forEach((m, i) => utilityFinishes.forEach((f, j) => {
    const props: Props[] = [
      // Crafting Table 2,5; Ladder 0,4; Planks 2; Wooden Trapdoor 3.
      { ...woodProps, hardness: 2.5, interact: 'workbench' }, { ...cross, tool: 'axe', climbable: true, soundType: 'wood', hardness: 0.4 },
      { ...woodProps, slowFactor: 0.78 }, { ...woodProps, hardness: 3, opaque: false, transparent: true, render: 'cutout' },
    ];
    add(735 + i * 4 + j, m, f, 'utility', woodSources[i % 3], props[j]);
  }));
  return result;
}
