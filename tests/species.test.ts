import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ITEM, ITEMS, MOB, MOBS, LEGACY_MOBS, PROTOCOL_VERSION, Writer, Reader,
  msgEntitySpawn, msgInit, msgBattleState, msgBattleEnd,
  SPECIES, SPECIES_BY_KIND, SPECIES_BY_NO, SPECIES_COUNT, SPECIES_NEW_COUNT, LEGACY_SPECIES_COUNT,
  LEGACY_SPECIES, kindOfNo, ballItemId, ballFor, capturable, capturedKind, isLegendary, isMythical, isRare,
  resolveSpeciesKind, speciesByKind, speciesByNo, speciesDisplayName, speciesModelMeta,
  isMobEligible, isItemEligible, normalizeWorldTheme, SPECIES_RARITY_COUNTS as SPECIAL_COUNTS,
  isPlaceholder, POKEBALL_ITEM_ID, MASTER_BALL_ITEM_ID, FUTURE_FORM_KIND_MIN, FUTURE_FORM_KIND_MAX,
} from '@marcocraft/shared';

const json = JSON.parse(readFileSync('data/pokemon/pokemondb.json', 'utf8')) as {
  species: Array<{ no: number; name: string; slug: string; types: string[]; total: number; hp: number; atk: number; def: number; spa: number; spd: number; spe: number }>;
};
const special = JSON.parse(readFileSync('data/pokemon/special.json', 'utf8')) as { legendary: number[]; mythical: number[] };

describe('catálogo das 1025 espécies', () => {
  it('cobre exatamente um registro por número da Pokédex, com dados do JSON', () => {
    expect(SPECIES_COUNT).toBe(1025);
    expect(SPECIES.length).toBe(1025);
    expect(SPECIES_NEW_COUNT).toBe(1013);
    expect(LEGACY_SPECIES_COUNT).toBe(12);
    expect(new Set(SPECIES.map(s => s.no)).size).toBe(1025);
    expect(new Set(SPECIES.map(s => s.slug)).size).toBe(1025);
    expect(new Set(SPECIES.map(s => s.kind)).size).toBe(1025);
    for (const raw of json.species) {
      const s = speciesByNo(raw.no)!;
      expect(s, `#${raw.no}`).toBeDefined();
      expect(s.name).toBe(raw.name);
      expect(s.slug).toBe(raw.slug);
      expect(s.types).toEqual(raw.types);
      expect(s.stats).toEqual({ hp: raw.hp, atk: raw.atk, def: raw.def, spa: raw.spa, spd: raw.spd, spe: raw.spe, total: raw.total });
    }
    expect(SPECIES_BY_NO.size).toBe(1025);
    expect(SPECIES_BY_KIND.size).toBe(1025);
  });

  it('aplica a fórmula permanente de kinds e preserva as 12 legadas', () => {
    const legacyKinds = new Set([1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 14, 15]);
    const legacy = SPECIES.filter(s => s.legacy);
    expect(legacy.length).toBe(12);
    expect(new Set(legacy.map(s => s.kind))).toEqual(legacyKinds);
    for (const [no, { kind, classicName }] of LEGACY_SPECIES) {
      const s = speciesByNo(no)!;
      expect(s.kind).toBe(kind);
      expect(s.classicName).toBe(classicName);
      expect(kindOfNo(no)).toBe(kind);
    }
    const newOnes = SPECIES.filter(s => !s.legacy);
    expect(newOnes.length).toBe(1013);
    for (const s of newOnes) {
      expect(s.kind).toBe(1000 + s.no);
      expect(kindOfNo(s.no)).toBe(s.kind);
      expect(s.kind).toBeGreaterThanOrEqual(1001);
      expect(s.kind).toBeLessThanOrEqual(2025);
      expect(s.classicName).toBeNull();
      expect(s.legacy).toBe(false);
    }
    expect(kindOfNo(1)).toBe(2); // Bulbasaur = Buvana
    expect(kindOfNo(2)).toBe(1002); // Ivysaur é nova
    expect(kindOfNo(1025)).toBe(2025); // Pecharunt
    expect(kindOfNo(1000)).toBe(2000);
  });

  it('os 12 legados preservam MobDef nominal e os 3 mobs originais continuam', () => {
    for (const [no, { kind }] of LEGACY_SPECIES) {
      expect(MOBS[kind], `#${no}`).toBe(LEGACY_MOBS[kind]);
      expect(MOBS[kind].kind).toBe(kind);
      expect(MOBS[kind].category).toBe(LEGACY_MOBS[kind].category);
    }
    for (const kind of [9, 10, 11]) {
      expect(MOBS[kind]).toBe(LEGACY_MOBS[kind]);
      expect(speciesByKind(kind)).toBeUndefined();
    }
    expect(speciesDisplayName(1, false)).toBe('Vuvu');
    expect(speciesDisplayName(1, true)).toBe('Pikachu');
    expect(speciesDisplayName(1002, false)).toBe('Ivysaur');
    expect(speciesDisplayName(1002, true)).toBe('Ivysaur');
  });

  it('raridade vem da lista curada, sem inferência', () => {
    expect(SPECIAL_COUNTS).toEqual({ legendary: special.legendary.length, mythical: special.mythical.length });
    expect(new Set([...special.legendary, ...special.mythical]).size).toBe(special.legendary.length + special.mythical.length);
    for (const no of special.legendary) {
      const s = speciesByNo(no)!;
      expect(s.rarity, `#${no}`).toBe('legendary');
      expect(isLegendary(s.kind)).toBe(true);
      expect(isMythical(s.kind)).toBe(false);
      expect(isRare(s.kind)).toBe(true);
      expect(s.flags.legendary).toBe(true);
    }
    for (const no of special.mythical) {
      const s = speciesByNo(no)!;
      expect(s.rarity, `#${no}`).toBe('mythical');
      expect(isMythical(s.kind)).toBe(true);
      expect(isRare(s.kind)).toBe(true);
      expect(s.flags.mythical).toBe(true);
    }
    for (const no of [2, 4, 25, 151, 382, 644]) {
      const s = speciesByNo(no)!;
      if (special.legendary.includes(no) || special.mythical.includes(no)) continue;
      expect(s.rarity).toBe('common');
    }
    expect(isLegendary(5)).toBe(true); // Kyogre/Lambari
    expect(isLegendary(14)).toBe(true); // Zekrom/Brasilha
    expect(isMythical(kindOfNo(151))).toBe(true); // Mew
    expect(isMythical(2025)).toBe(true); // #1025 Pecharunt
    expect(isLegendary(1002)).toBe(false);
  });

  it('todas as espécies estão concluídas nos 32 lotes; placeholders ficam fora do spawn', () => {
    expect(SPECIES.every(s => s.done)).toBe(true);
    expect(SPECIES.every(s => !isPlaceholder(s))).toBe(true);
    expect(SPECIES.every(s => s.spawn.enabled && s.spawn.weight > 0 && s.spawn.biomes.length > 0)).toBe(true);
    for (const s of SPECIES) {
      const meta = speciesModelMeta(s);
      expect(meta.width).toBeGreaterThan(0);
      expect(meta.height).toBeGreaterThan(0);
      expect(meta.palette).toHaveLength(4);
      for (const color of meta.palette) expect(color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(Number.isInteger(s.seed)).toBe(true);
      expect(s.voice.hz).toBeGreaterThan(20);
      expect(s.voice.size).toBeGreaterThan(0);
    }
    const batchCounts = new Map<number, number>();
    for (const file of readdirSync('packages/shared/src/species')) {
      if (!/^b\d\d\.ts$/.test(file)) continue;
      const src = readFileSync(join('packages/shared/src/species', file), 'utf8');
      const ids = [...src.matchAll(/no:\s*(\d+)\s*,/g)].map(m => Number(m[1]));
      for (const no of ids) batchCounts.set(no, (batchCounts.get(no) ?? 0) + 1);
    }
    expect(batchCounts.size).toBe(1025);
    expect([...batchCounts.values()].every(n => n === 1)).toBe(true);
  });

  it('o gerador determinístico regenera os dados-base sem divergência', () => {
    const result = execFileSync(process.execPath, ['scripts/generate-species.mjs', '--check'], { encoding: 'utf8' });
    expect(result).toContain('1025');
    expect(readFileSync('packages/shared/src/species/generated.ts', 'utf8')).toContain('GERADO por scripts/generate-species.mjs');
  });

  it('o catálogo não importa itens nem mobs (sem ciclo de importação)', () => {
    for (const file of readdirSync('packages/shared/src/species')) {
      if (!file.endsWith('.ts')) continue;
      const src = readFileSync(join('packages/shared/src/species', file), 'utf8');
      expect(src, file).not.toMatch(/from\s+['"]\.\.?\/(items|mobs)\.js['"]/);
      expect(src, file).not.toMatch(/from\s+['"]\.\/(items|mobs)\.js['"]/);
    }
  });

  it('registra uma esfera u16 por espécie, sem colisão, com a Mestra para lendárias/míticas', () => {
    expect(ITEM.POKEBOLA).toBe(1600);
    expect(ITEM.ESFERA_MESTRA).toBe(1599);
    expect(POKEBALL_ITEM_ID).toBe(1600);
    expect(MASTER_BALL_ITEM_ID).toBe(1599);
    const seen = new Set<number>();
    for (const s of SPECIES) {
      expect(s.ball).toBe(1600 + s.kind);
      expect(s.ball).toBe(ballItemId(s.kind));
      expect(s.ball).toBeLessThanOrEqual(3625);
      expect(seen.has(s.ball)).toBe(false);
      seen.add(s.ball);
      expect(capturable(s.kind)).toBe(true);
      expect(capturedKind(s.ball)).toBe(s.kind);
      const def = ITEMS[s.ball];
      expect(def, `#${s.no}`).toBeDefined();
      expect(def!.id).toBe(s.ball);
      expect(def!.stack).toBe(1);
      expect(def!.tile).toBe(isRare(s.kind) ? 219 : 217);
      expect(ballFor(s.kind)).toBe(isRare(s.kind) ? ITEM.ESFERA_MESTRA : ITEM.POKEBOLA);
    }
    expect(capturable(MOB.OSSARCO)).toBe(false);
    expect(capturedKind(ITEM.POKEBOLA)).toBeUndefined();
    expect(capturedKind(ITEM.ESFERA_MESTRA)).toBeUndefined();
    expect(capturedKind(ITEM.POKEBOLA + 9)).toBeUndefined();
    for (const kind of [1, 2, 5, 6, 14, 15]) {
      expect(ITEMS[ITEM.POKEBOLA + kind]).toBeDefined();
      expect(capturedKind(ITEM.POKEBOLA + kind)).toBe(kind);
    }
    // Faixa reservada de formas futuras: esferas 4601–6600 continuam cabendo em u16.
    const futureMin = POKEBALL_ITEM_ID + FUTURE_FORM_KIND_MIN;
    const futureMax = POKEBALL_ITEM_ID + FUTURE_FORM_KIND_MAX;
    expect([futureMin, futureMax]).toEqual([4601, 6600]);
    expect(futureMax).toBeLessThanOrEqual(0xffff);
    for (const id of seen) expect(id < futureMin).toBe(true);
  });

  it('resolve slug, nome oficial, apelido clássico e número, inclusive com pontuação', () => {
    expect(resolveSpeciesKind('bulbasaur')).toBe(2);
    expect(resolveSpeciesKind('Buvana')).toBe(2);
    expect(resolveSpeciesKind('mr-mime')).toBe(1122);
    expect(resolveSpeciesKind('Mr. Mime')).toBe(1122);
    expect(resolveSpeciesKind('type-null')).toBe(1772);
    expect(resolveSpeciesKind('Type: Null')).toBe(1772);
    expect(resolveSpeciesKind('great-tusk')).toBe(1984);
    expect(resolveSpeciesKind('Great Tusk')).toBe(1984);
    expect(resolveSpeciesKind('nidoran-f')).toBe(1029);
    expect(resolveSpeciesKind('Nidoran♀')).toBe(1029);
    expect(resolveSpeciesKind('nidoran-m')).toBe(1032);
    expect(resolveSpeciesKind('Nidoran♂')).toBe(1032);
    expect(resolveSpeciesKind('farfetchd')).toBe(1083);
    expect(resolveSpeciesKind("Farfetch'd")).toBe(1083);
    expect(resolveSpeciesKind('flabebe')).toBe(1669);
    expect(resolveSpeciesKind('Flabébé')).toBe(1669);
    expect(resolveSpeciesKind('sirfetchd')).toBe(1865);
    expect(resolveSpeciesKind('#025')).toBe(1);
    expect(resolveSpeciesKind('025')).toBe(1);
    expect(resolveSpeciesKind('25')).toBe(1);
    expect(resolveSpeciesKind('não existe')).toBeUndefined();
  });

  it('elegibilidade por tema bloqueia as 1013 novas no Clássico e libera no Pokémon', () => {
    expect(normalizeWorldTheme('pokemon')).toBe('pokemon');
    expect(normalizeWorldTheme('classic')).toBe('classic');
    expect(normalizeWorldTheme('outro')).toBe('classic');
    for (const s of SPECIES) {
      expect(isMobEligible(s.kind, 'pokemon'), s.name).toBe(true);
      expect(isMobEligible(s.kind, 'classic'), s.name).toBe(s.legacy);
      expect(isItemEligible(s.ball, 'pokemon'), s.name).toBe(true);
      expect(isItemEligible(s.ball, 'classic'), s.name).toBe(s.legacy);
    }
    for (const kind of [9, 10, 11, MOB.PLAYER, MOB.ITEM_DROP, MOB.XP_ORB, MOB.ARROW]) {
      expect(isMobEligible(kind, 'classic')).toBe(true);
      expect(isMobEligible(kind, 'pokemon')).toBe(true);
    }
    expect(isMobEligible(9999, 'pokemon')).toBe(false);
    expect(isItemEligible(ITEM.POKEBOLA, 'classic')).toBe(true);
    expect(isItemEligible(ITEM.ESFERA_MESTRA, 'classic')).toBe(true);
    expect(isItemEligible(1100, 'classic')).toBe(true);
  });
});

describe('protocolo v4 com kinds em u16', () => {
  it('faz round-trip de kind > 255 e item > 3625 em ENTITY_SPAWN', () => {
    expect(PROTOCOL_VERSION).toBe(4);
    const w = new Writer();
    msgEntitySpawn(w, {
      id: 0x12345678, kind: 2025, x: 1.5, y: 70.25, z: -3.5, yaw: .5, pitch: -.25,
      name: 'Pecharunt', itemId: 3625, itemCount: 1, offhandId: 1599,
    });
    const out = w.out();
    expect([...out.slice(4, 6)]).toEqual([2025 & 255, 2025 >> 8]);
    const r = new Reader(out);
    expect(r.u32()).toBe(0x12345678);
    expect(r.u16()).toBe(2025);
    expect(r.f32()).toBeCloseTo(1.5);
    expect(r.f32()).toBeCloseTo(70.25);
    expect(r.f32()).toBeCloseTo(-3.5);
    expect(r.f32()).toBeCloseTo(.5);
    expect(r.f32()).toBeCloseTo(-.25);
    expect(r.str()).toBe('Pecharunt');
    expect(r.u16()).toBe(3625);
    expect(r.u8()).toBe(1);
    expect(r.u16()).toBe(1599);
    expect(r.remaining).toBe(0);
  });

  it('INIT leva o tema do mundo no fim e duelos usam kinds u16', () => {
    const base = {
      playerId: 1, seed: 1337, spawnX: 0, spawnY: 60, spawnZ: 0, gamemode: 0, time: 0, difficulty: 2, motd: 'x',
      health: 20, hunger: 20, saturation: 5, xp: 0, level: 0, posX: 0, posY: 60, posZ: 0, yaw: 0, pitch: 0,
      allowSelfModeChange: false, allowSelfTeleport: true,
    };
    const classic = new Writer(); msgInit(classic, { ...base, worldTheme: 'classic' });
    const pokemon = new Writer(); msgInit(pokemon, { ...base, worldTheme: 'pokemon' });
    expect(classic.out().at(-1)).toBe(0);
    expect(pokemon.out().at(-1)).toBe(1);
    const bs = new Writer();
    msgBattleState(bs, { duelId: 9, allyKind: 2025, allyHp: 10, allyMax: 20, enemyId: 5, enemyKind: 1002, enemyHp: 4, enemyMax: 8, specialLeft: 2, turn: 1, message: 'ok' });
    const rb = new Reader(bs.out());
    expect(rb.u32()).toBe(9);
    expect(rb.u16()).toBe(2025);
    rb.u16(); rb.u16(); expect(rb.u32()).toBe(5); expect(rb.u16()).toBe(1002);
    const be = new Writer();
    msgBattleEnd(be, { duelId: 9, result: 1, allyKind: 2025, allyEvolved: false, enemyKind: 1002, enemyEvolved: false, damage: 3, allyHp: 10, allyMax: 20, enemyHp: 0, enemyMax: 8, message: 'ok' });
    const re = new Reader(be.out());
    expect(re.u32()).toBe(9); expect(re.u8()).toBe(1); expect(re.u16()).toBe(2025); expect(re.bool()).toBe(false); expect(re.u16()).toBe(1002);
  });

  it('kind de container continua u8 e ids de item continuam u16', () => {
    const w = new Writer().u16(3625).u8(1).u16(0);
    const r = new Reader(w.out());
    expect(r.stack()).toEqual({ id: 3625, count: 1, durability: undefined });
    expect(r.remaining).toBe(0);
  });
});
