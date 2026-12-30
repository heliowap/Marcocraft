import { MOB, SPECIES, speciesByKind, type BlockDef } from '@marcocraft/shared';
import { aurora } from '../aurora.js';
import { auroraEvents } from './aurora-events.js';
import { LazyMap } from './lazy.js';
import { noise, reed, tone, type Bus, type Layer, type Sound } from './sound.js';
import { classicLayers, proceduralClassicLayers, voicePreset, VOICE_STATES, type VoiceState } from './voice.js';

const MOB_EVENT = /^mob_(idle|hurt|die)_(\d+)$/;
const classicKinds = [...new Set<number>([
  ...Object.values(MOB).filter(kind => kind < 100),
  ...SPECIES.map(species => species.kind),
])].sort((a, b) => a - b);

export const classicEvents = new LazyMap<Sound>({
  names: function* () {
    for (const kind of classicKinds) for (const state of VOICE_STATES) yield `mob_${state}_${kind}`;
  },
  get(name) {
    if (!name.startsWith('mob_')) return undefined;
    const match = MOB_EVENT.exec(name);
    if (!match) return undefined;
    return classicMob(Number(match[2]), match[1] as VoiceState);
  },
});
const events = classicEvents;
function add(name: string, bus: Bus, layers: Layer[], volume = 1, pitch = 1) {
  events.set(name, { bus, layers, volume, pitch });
}

// Ressonância, centro do atrito, cauda, intensidade do impacto e número de fragmentos.
const surfaces = {
  stone: [339, 1460, .138, .13, 4], wood: [187, 805, .17, .18, 2],
  dirt: [116, 625, .12, .09, 3], grass: [143, 2540, .15, .06, 5],
  sand: [101, 3740, .19, .035, 7], gravel: [485, 1860, .1, .085, 8],
  glass: [2230, 5120, .29, .095, 6], cloth: [83, 370, .21, .055, 1],
  metal: [740, 3180, .32, .14, 3], snow: [255, 1080, .23, .052, 6],
  plant: [205, 4600, .13, .033, 6], crop: [299, 3300, .16, .05, 4], water: [391, 1330, .25, .063, 5],
} satisfies Record<BlockDef['soundType'], number[]>;
const actions = { step: [.15, 1], hit: [.25, .5], break: [1, .8], place: [1, .8], fall: [.5, .75] };
for (const [material, [f, band, tail, gain, count]] of Object.entries(surfaces)) {
  for (const [action, [volume, pitch]] of Object.entries(actions)) {
    const d = tail * (action === 'step' || action === 'hit' ? .64 : 1);
    const ring = material === 'metal' || material === 'glass';
    const layers = [noise(band, d, .41, band * .54), tone(f, d, gain, ring ? f : f * .68)];
    if (ring) layers.push(tone(f * 1.63, d * .7, gain * .46));
    if (action === 'break' || action === 'step') {
      for (let i = 1; i <= count; i++) {
        const at = i * (action === 'step' ? .009 : .029);
        layers.push(noise(band * (1 + i % 3 * .26), d * .46, .22 / Math.sqrt(i), band, at));
        if (ring || material === 'gravel') layers.push(tone(f * (1 + i * .17), d * .52, gain * .52, f * (1 + i * .17), at));
      }
    } else if (action === 'place') layers.push(reed(168, .11, .13, 75, .018));
    else if (action === 'fall') layers.push(tone(135, .23, .2, 48), noise(band, d, .32, band, .065));
    add(`${action}_${material}`, 'volumeBlocks', layers, volume, pitch);
  }
}

// Cada Espécie tem registro, inflexão, articulação e sopro próprios nos dois Temas.
const calls: Record<number, number[]> = {
  [MOB.VUVU]: [456, .73, .19, 3, 980], [MOB.BUVANA]: [151, .62, .59, 1, 455],
  [MOB.PINPIM]: [862, 1.42, .082, 3, 2580], [MOB.FOFAO]: [235, .54, .16, 2, 690],
  [MOB.LAMBARI]: [384, 2.1, .092, 2, 1220], [MOB.PIRRE]: [1330, .64, .135, 4, 3440],
  [MOB.LUVAR]: [313, 1.65, .35, 2, 840], [MOB.GELURSO]: [99, .68, .68, 1, 348],
  [MOB.ESQUALIDO]: [174, .52, .43, 2, 565], [MOB.OSSARCO]: [590, .75, .076, 4, 1940],
  [MOB.SURRAO]: [291, .86, .32, 1, 3800], [MOB.TECENHO]: [703, 1.3, .054, 5, 4200],
  [MOB.PORCAO]: [196, 1.23, .26, 3, 628], [MOB.BRASILHA]: [117, 2.3, .47, 2, 2180],
  [MOB.CAPIVARA]: [526, 1.17, .22, 2, 1400],
};
// As 1013 espécies novas também têm chamados clássicos próprios, derivados do preset do catálogo.
// Construídos sob demanda: o boot não monta os 1025 × 3 sons.
function classicMob(kind: number, state: VoiceState): Sound | undefined {
  const manual = calls[kind];
  if (manual) return { bus: 'volumeMobs', layers: classicLayers(manual, state), volume: 1, pitch: 1 };
  const species = speciesByKind(kind);
  if (!species) return undefined;
  const preset = voicePreset(species);
  return { bus: 'volumeMobs', layers: proceduralClassicLayers(preset, state), volume: 1, pitch: 1 };
}

const player = (name: string, ...layers: Layer[]) => add(name, 'volumePlayer', layers);
const blocks = (name: string, ...layers: Layer[]) => add(name, 'volumeBlocks', layers);
const ambient = (name: string, ...layers: Layer[]) => add(name, 'volumeAmbient', layers);
const ui = (name: string, ...layers: Layer[]) => add(name, 'volumeUi', layers);
const bells = (...notes: number[]) => notes.map((f, i) => tone(f, .45, .105, f, i * .112));
player('hurt', reed(240,.23,.17,97), noise(990,.14,.52,360));
player('death', reed(265,.73,.15,61), tone(127,.83,.15,55,.1), noise(580,.41,.38));
player('respawn', ...bells(294,440,587));
player('burp', reed(103,.35,.13,65), noise(390,.27,.39,210));
player('eat', ...[0,.13,.29].flatMap(t => [noise(1670,.11,.44,640,t), tone(198,.085,.1,120,t)]));
player('drink', tone(287,.2,.1,721), tone(258,.17,.1,552,.21));
player('swing', noise(670,.2,.34,1970,0,.065));
player('attack_weak', noise(1190,.14,.32,530), tone(186,.09,.09,95));
player('attack_strong', noise(1380,.22,.55,350), reed(183,.21,.21,61));
player('attack_crit', noise(2870,.24,.52,680), tone(246,.2,.18,60), ...bells(1430,1840));
player('attack_sweep', noise(490,.38,.53,3110,0,.107), noise(3000,.26,.38,440,.17), tone(693,.32,.076,402));
player('item_break', ...[0,.053,.138].map((t,i) => reed(940-i*217,.16,.13,324,t)), noise(3240,.33,.4));
player('pickup', tone(417,.104,.129,865));
player('xp', ...bells(1090,1453));
player('levelup', ...bells(440,659,554,831,1108));
player('splash', noise(2050,.54,.49,480), tone(139,.29,.12,371));
player('swim', noise(390,.42,.35,1370,0,.092), noise(1100,.29,.24,420,.17));
for (let i=0; i<10; i++) player(`bubble_${i}`, tone(330+i*65,.098,.112,630+i*102), noise(2150,.052,.11));
player('arrow_shoot', noise(2470,.25,.35,672), reed(510,.14,.091,196));
player('arrow_hit', noise(1970,.12,.43), tone(239,.17,.13,115));
player('hoe', noise(1320,.21,.45,418), reed(115,.17,.104,70));
player('shear', noise(4800,.07,.29), noise(3680,.057,.31,1800,.079), tone(1760,.11,.05));
player('milk', ...[0,.099,.23].map(t=>tone(420,.13,.09,211,t)), noise(875,.36,.25));
player('release', tone(392,.12,.11,784), ...bells(588,784,996));
player('capture', tone(996,.31,.11,174), ...bells(784,392,588));
blocks('door', reed(165,.26,.121,321), noise(678,.19,.41), tone(97,.15,.17,66,.22));
blocks('chest_open', reed(174,.39,.11,395), noise(891,.34,.28,1506), tone(386,.16,.08));
blocks('chest_close', reed(327,.27,.1,153), noise(622,.21,.32,411,.17), tone(129,.19,.17,65,.19));
blocks('lever', noise(2520,.084,.39), reed(740,.063,.1,360), tone(273,.065,.09,249,.041));
blocks('lamp', tone(970,.12,.08,1320), noise(3650,.06,.17));
blocks('explosion', noise(2360,.19,.67,480), noise(620,1.3,.86,127), tone(104,.9,.31,31), noise(380,.81,.58,151,.21));
blocks('portal', tone(142,1.31,.1,412), tone(148,1.24,.08,318), noise(1140,.97,.18,2670));
ambient('water', noise(1240,1.8,.14,930,0,.39), ...[.2,.51,.7].map((t,i)=>tone(371+i*90,.11,.025,632,t)));
ambient('lava', noise(426,1.72,.19,220,0,.34), tone(128,.23,.073,271,.28), tone(83,.24,.058,182,.66));
ambient('fire', noise(1830,1.2,.15,810,0,.16), ...[.09,.24,.57].map(t=>noise(3370,.048,.22,948,t)));
ambient('furnace', noise(398,1.54,.23,531,0,.25), noise(1980,.081,.21,597,.19), noise(970,.13,.18,403,.49));
ambient('cave', tone(86,2.4,.052,62,0,.42), noise(291,1.81,.16,158,0,.34));
ambient('rain', noise(3470,2,.093,3190,0,.54), noise(1120,2,.083,1240,0,.61));
ambient('thunder', noise(1190,.34,.35,370), noise(384,2.5,.51,93,0,.13), tone(73,1.97,.122,36,0,.22));
ui('click', noise(1570,.06,.26,821), tone(586,.071,.074,320));
ui('pop', tone(595,.089,.057,790));
ui('discovery', ...bells(554,740,988,831));

const aliases: Record<string,string> = { mob_die: 'mob_die_9', crit: 'attack_crit', critical: 'attack_crit', attack_critical: 'attack_crit', sweep: 'attack_sweep', weak: 'attack_weak', strong: 'attack_strong' };
export const soundNames = [...events.keys()];
/** Som do evento no Tema pedido. No Tema Pokémon, sorteia uma das versões próprias e recorre às comuns no resto. */
export function sound(name: string, inAurora = aurora, random: () => number = Math.random): Sound | undefined {
  const key = Object.hasOwn(aliases, name) ? aliases[name] : name;
  const own = inAurora ? auroraEvents.get(key) : undefined;
  if (own?.length) {
    const index = Math.min(own.length - 1, Math.max(0, Math.floor(random() * own.length)));
    return own[index];
  }
  return events.get(key);
}
