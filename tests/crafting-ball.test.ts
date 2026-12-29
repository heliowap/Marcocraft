import { expect, it } from 'vitest';
import { B, ITEM, MOB, capturable, capturedKind, findRecipe, itemDef, maxStack } from '../packages/shared/src/index.js';

it('fabrica duas esferas de captura no inventário em qualquer ordem', () => {
  const recipe = findRecipe([0, ITEM.GRAVETO, B.COBBLE, B.SAND], 2, 2);
  expect(recipe).toMatchObject({ result: ITEM.POKEBOLA, resultCount: 2, needsTable: false });
  expect(findRecipe([0, 0, B.COBBLE, B.SAND], 2, 2)).toBeNull();
});

it('registra uma esfera ocupada para cada espécie capturável', () => {
  const kinds = [MOB.VUVU, MOB.BUVANA, MOB.PINPIM, MOB.FOFAO, MOB.LAMBARI, MOB.PIRRE,
    MOB.LUVAR, MOB.GELURSO, MOB.TECENHO, MOB.PORCAO, MOB.BRASILHA, MOB.CAPIVARA];
  for (const kind of kinds) {
    const id = ITEM.POKEBOLA + kind;
    expect(capturable(kind)).toBe(true);
    expect(capturedKind(id)).toBe(kind);
    expect(itemDef(id)).toBeDefined();
    expect(maxStack(id)).toBe(1);
  }
  expect(capturedKind(ITEM.POKEBOLA)).toBeUndefined();
  expect(capturable(MOB.OSSARCO)).toBe(false);
  expect(capturedKind(ITEM.POKEBOLA + MOB.OSSARCO)).toBeUndefined();
});
