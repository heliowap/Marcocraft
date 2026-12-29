import { it, expect } from 'vitest';
import { B, ITEM, RECIPES, findRecipe } from '@marcocraft/shared';

it('reconhece todas as receitas do livro nas grades permitidas, inclusive espelhadas', () => {
  for (const recipe of RECIPES) {
    for (const size of recipe.needsTable ? [3] : [2, 3]) {
      const grid = Array<number>(size * size).fill(0);
      recipe.pattern.forEach((id, i) => {
        const width = recipe.w || size;
        grid[Math.floor(i / width) * size + i % width] = id;
      });
      expect(findRecipe(grid, size, size), recipe.name).toBe(recipe);
      const reflected = grid.map((_, i) => grid[i + size - 1 - 2 * (i % size)]);
      expect(findRecipe(reflected, size, size), recipe.name).toBe(recipe);
    }
  }
});

it('aceita deslocamento, respeita a mesa e rejeita ingredientes extras', () => {
  const w = B.PLANKS_TRAU;
  expect(findRecipe([0, 0, 0, 0, 0, w, 0, 0, w], 3, 3)?.result).toBe(ITEM.GRAVETO);
  expect(findRecipe([0, ITEM.FERRO, ITEM.FERRO, 0], 2, 2)).toBeNull();
  expect(findRecipe([w, w, 0, w, w, 0, w, w, B.DIRT], 3, 3)).toBeNull();
});
