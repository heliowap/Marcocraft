// Modelos das criaturas próprias do Marcocraft, iguais nos dois Temas. A chave é o nome em shared/species.ts.
import type { AuroraCreature } from '../creature-parts.js';
import { models as legendsA } from './legends-a.js';
import { models as legendsB } from './legends-b.js';
import { models as water } from './water.js';

export const creatureModels: Record<string, AuroraCreature> = { ...water, ...legendsA, ...legendsB };
