import { xpForLevel } from '@marcocraft/shared';

/** Frase da tela de morte a partir da causa enviada pelo servidor. Causa desconhecida aparece como veio. */
export function deathMessage(name: string, cause: string): string {
  const attacker = /^ataque de (.+)$/s.exec(cause)?.[1];
  if (attacker) return `${name} morreu em um ataque de ${attacker}`;
  const known: Record<string, string> = {
    queda: 'caiu de um lugar alto', void: 'caiu para fora do mundo', fome: 'morreu de fome',
    afogamento: 'se afogou', lava: 'tentou nadar na lava', sufocamento: 'sufocou em uma parede',
    cacto: 'levou espetadas até morrer', 'explosão': 'explodiu', comando: 'morreu',
  };
  if (Object.hasOwn(known, cause)) return `${name} ${known[cause]}`;
  return cause ? `${name} morreu (${cause})` : `${name} morreu`;
}

/** Pontuação da tela de morte: toda a experiência dos níveis atuais. `xp` é a sobra dentro do nível. */
export function deathScore(level: number, xp: number): number {
  let total = xp;
  for (let l = 0; l < level; l++) total += xpForLevel(l);
  return total;
}
