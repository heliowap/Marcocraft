import { expect, it, vi } from 'vitest';
import { BATTLE_RESULT, MOB } from '@marcocraft/shared';

it('mensagem única de BATTLE_END traz resultado, evolução, dano final e PV finais no Tema', async () => {
  vi.resetModules();
  vi.stubGlobal('location', { search: '?tema=aurora' });
  try {
    const { battleResultMessage } = await import('../packages/client/src/ui/battle.js');
    const win = battleResultMessage({
      duelId: 1, result: BATTLE_RESULT.WIN,
      allyKind: MOB.PORCAO, allyEvolved: true,
      enemyKind: MOB.BUVANA, enemyEvolved: false,
      damage: 14, allyHp: 14, allyMax: 24, enemyHp: 0, enemyMax: 28,
      message: 'Vitória no duelo!',
    }, { allyKind: MOB.PINPIM, enemyKind: MOB.BUVANA });
    expect(win).toContain('Vitória');
    expect(win).toContain('Charmander');
    expect(win).toContain('Charmeleon');
    expect(win).toContain('Dano final 14');
    expect(win).toContain('PV do aliado 14/24');
    expect(win).toContain('PV do selvagem 0/28');

    const loss = battleResultMessage({
      duelId: 2, result: BATTLE_RESULT.LOSS,
      allyKind: MOB.LUVAR, allyEvolved: false,
      enemyKind: MOB.CAPIVARA, enemyEvolved: true,
      damage: 12, allyHp: 0, allyMax: 24, enemyHp: 8, enemyMax: 28,
      message: 'Derrota no duelo.',
    }, { allyKind: MOB.LUVAR, enemyKind: MOB.BUVANA });
    expect(loss).toContain('Derrota');
    expect(loss).toContain('Bulbasaur');
    expect(loss).toContain('Venusaur');
    expect(loss).toContain('Dano final 12');
    expect(loss).toContain('PV do aliado 0/24');
    expect(loss).toContain('PV do selvagem 8/28');

    const fled = battleResultMessage({
      duelId: 3, result: BATTLE_RESULT.FLED,
      allyKind: MOB.PINPIM, allyEvolved: false,
      enemyKind: MOB.BUVANA, enemyEvolved: false,
      damage: 0, allyHp: 10, allyMax: 24, enemyHp: 6, enemyMax: 28,
      message: 'Você fugiu do duelo.',
    }, null);
    expect(fled).toContain('fugiu');
    expect(fled).toContain('Dano final 0');
    expect(fled).toContain('PV do aliado 10/24');
  } finally {
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
