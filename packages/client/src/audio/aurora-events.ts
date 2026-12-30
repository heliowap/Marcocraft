// Sons próprios do Tema Pokémon. As criaturas dizem o nome, como no desenho; o resto do conjunto vem de events.ts.
// Tudo é sintetizado e composto para o Marcocraft: nenhuma gravação, melodia ou vinheta da série.
import { MOB, SPECIES } from '@marcocraft/shared';
import { noise, reed, tone, type Bus, type Layer, type Sound } from './sound.js';

type Formants = [number, number, number];
/** Ressonâncias da boca de um adulto, em Hz. `size` de cada voz as desloca: boca menor, mais agudas. */
const VOWELS = {
  a: [800, 1250, 2550], e: [500, 1850, 2550], i: [310, 2250, 3000], o: [470, 880, 2450], u: [330, 780, 2300],
  r: [470, 1330, 1720], // o «er» do inglês
  m: [270, 1050, 2200],
} satisfies Record<string, Formants>;
type Vowel = keyof typeof VOWELS;
/** Ruído da consoante: centro em Hz, duração e nível. As sonoras já começam com voz. */
const CONSONANTS: Record<string, [number, number, number]> = {
  p: [1100, .03, .5], t: [4300, .035, .5], k: [2300, .045, .55], b: [420, .025, .42], d: [2900, .02, .3],
  c: [3500, .1, .5], s: [6200, .11, .4], z: [5200, .08, .24], v: [2700, .05, .14], '': [0, 0, 0],
};
/** Consoante, vogal inicial, vogal final, altura no começo e no fim (× a da voz) e duração em segundos. */
type Syllable = [consonant: string, from: Vowel, to: Vowel, start: number, end: number, length: number];
interface Voice { hz: number; size: number; rasp: number; /** Iguala o volume entre as vozes; padrão 0,7. */ level?: number; calls: Syllable[][]; hurt: Syllable[]; faint: Syllable[] }

function say({ hz, size, rasp }: Voice, syllables: Syllable[]): Layer[] {
  const layers: Layer[] = [];
  let at = 0;
  for (const [consonant, from, to, start, end, length] of syllables) {
    const [band, burst, level] = CONSONANTS[consonant];
    if (burst) {
      layers.push(noise(Math.min(9000, band * Math.sqrt(size)), burst + .02, level, band * .85, at, .002));
      at += burst * .8;
    }
    const mouth = (v: Vowel) => VOWELS[v].map(f => f * size) as Formants;
    layers.push({ ...tone(hz * start, length, .34, hz * end, at, .014), wave: 'sawtooth', sustain: length * .62, mouth: [mouth(from), mouth(to)] },
      { ...tone(hz * start, length, .045, hz * end, at, .014), sustain: length * .55 });
    if (rasp) layers.push({ ...noise(VOWELS[from][0] * size, length, rasp, VOWELS[to][0] * size, at, .03), sustain: length * .5 });
    at += length + .018;
  }
  return layers;
}

const voices: Record<number, Voice> = {
  [MOB.VUVU]: { hz: 640, size: 1.42, rasp: 0, // Pikachu
    calls: [[['p','i','i',1,1.12,.13], ['k','a','a',1.2,.95,.2]],
      [['p','i','i',1,1.1,.12], ['k','a','a',1.18,1.05,.13], ['c','u','u',1.08,1.38,.27]],
      [['p','i','i',1.05,1.5,.24]]],
    hurt: [['p','i','i',1.5,1.15,.17]], faint: [['p','i','i',1.1,.9,.2], ['k','a','a',.86,.5,.52]] },
  [MOB.BUVANA]: { hz: 262, size: 1.16, rasp: .05, // Bulbasaur
    calls: [[['b','u','u',1,1.08,.17], ['b','a','a',1.2,.9,.24]],
      [['b','u','u',1,1.05,.14], ['b','a','a',1.12,1,.14], ['s','o','r',1.1,.8,.32]]],
    hurt: [['b','u','a',1.4,1.05,.2]], faint: [['b','u','u',1,.85,.24], ['b','a','u',.8,.48,.55]] },
  [MOB.CAPIVARA]: { hz: 104, size: .84, rasp: .16, // Venusaur
    calls: [[['v','e','i',1,1.1,.24], ['','u','u',1.1,.95,.2], ['s','o','r',1,.72,.55]], [['','o','r',.9,.7,.7]]],
    hurt: [['v','e','a',1.35,1,.3]], faint: [['v','e','u',1,.8,.4], ['s','o','r',.78,.45,.8]] },
  [MOB.PINPIM]: { hz: 405, size: 1.3, rasp: .03, // Charmander
    calls: [[['c','a','r',1,1.18,.24]], [['c','a','r',1,1.12,.17], ['c','a','r',1.15,.94,.24]],
      [['c','a','r',1,1.05,.15], ['','m','a',1.1,1.2,.17], ['d','r','r',1.05,.85,.2]]],
    hurt: [['c','a','a',1.5,1.1,.19]], faint: [['c','a','r',1.05,.8,.3], ['','m','a',.8,.48,.5]] },
  [MOB.PORCAO]: { hz: 208, size: 1.04, rasp: .13, // Charmeleon
    calls: [[['c','a','r',1,1.15,.26]], [['c','a','r',1,1.05,.18], ['','m','i',1.2,1.3,.18], ['','m','o',1.1,.8,.28]]],
    hurt: [['c','a','a',1.5,1.05,.24]], faint: [['c','a','r',1,.75,.38], ['','m','o',.75,.45,.6]] },
  [MOB.PIRRE]: { hz: 128, size: .86, rasp: .34, // Charizard: rugido
    calls: [[['','o','a',.75,1.35,.32], ['','a','a',1.35,1.1,.5], ['','a','r',1.05,.6,.4]], [['','o','a',.8,1.2,.24], ['','a','o',1.15,.65,.45]]],
    hurt: [['','a','a',1.5,.95,.38]], faint: [['','a','o',1.2,.8,.5], ['','o','u',.78,.38,.9]] },
  [MOB.FOFAO]: { hz: 350, size: 1.24, rasp: .02, level: .55, // Squirtle
    calls: [[['s','m','u',1,1,.05], ['k','u','r',1.05,1.2,.18], ['t','o','u',1,.9,.2]],
      [['k','u','r',1.1,1.3,.14], ['k','u','r',1.2,1,.2]]],
    hurt: [['k','u','r',1.5,1.15,.18]], faint: [['k','u','r',1.05,.85,.28], ['t','o','u',.8,.5,.5]] },
  [MOB.GELURSO]: { hz: 96, size: .8, rasp: .2, // Blastoise
    calls: [[['b','a','a',1,1.15,.28], ['s','m','m',.95,.95,.05], ['t','o','i',1.1,.7,.5]], [['b','a','a',1.05,.7,.55]]],
    hurt: [['b','a','a',1.4,1,.3]], faint: [['b','a','o',1,.75,.45], ['t','o','u',.7,.42,.8]] },
  [MOB.TECENHO]: { hz: 560, size: 1.5, rasp: .06, // Caterpie
    calls: [[['k','a','a',.9,1,.1], ['t','r','r',1.05,1.05,.1], ['p','i','i',1.15,1.5,.24]], [['p','i','i',1,1.35,.26]]],
    hurt: [['p','i','i',1.6,1.2,.16]], faint: [['p','i','i',1.1,.85,.22], ['p','i','u',.85,.5,.42]] },
  [MOB.LUVAR]: { hz: 500, size: 1.4, rasp: .08, // Rattata
    calls: [[['','r','a',.95,1.1,.1], ['t','a','a',1.15,1.15,.09], ['t','a','a',1.25,1,.18]], [['','r','a',1,1.3,.13], ['t','a','a',1.3,1.05,.15]]],
    hurt: [['t','a','a',1.6,1.15,.14]], faint: [['','r','a',1.1,.9,.2], ['t','a','a',.85,.48,.45]] },
  [MOB.LAMBARI]: { hz: 170, size: .95, rasp: 0, level: .5, // Kyogre: canto de baleia
    calls: [[['','u','o',.8,2.1,.75], ['','o','u',2.05,1.1,.7]], [['','u','u',1.6,2.4,.5], ['','u','o',2.3,.9,.9]]],
    hurt: [['','o','i',1.7,2.6,.4]], faint: [['','o','u',2,1.1,.7], ['','u','u',1.05,.5,1]] },
  [MOB.BRASILHA]: { hz: 74, size: .76, rasp: .3, // Zekrom
    calls: [[['z','e','e',1,1.25,.35], ['k','r','o',1.3,.8,.5], ['','m','m',.75,.6,.35]], [['z','e','a',1,1.4,.75]]],
    hurt: [['z','a','a',1.6,1,.4]], faint: [['z','e','o',1.1,.7,.6], ['','o','m',.68,.36,1]] },
};

// Preset determinístico das 1013 espécies novas (voz própria nos dois Temas; F2b refina o gerador).
for (const species of SPECIES) {
  if (voices[species.kind]) continue;
  const preset = species.voice;
  const call = (start: number, end: number, length: number): Syllable[] =>
    [['', 'o', 'a', start, end, length]];
  voices[species.kind] = {
    hz: preset.hz, size: preset.size, rasp: preset.rasp,
    calls: [call(0.9, 1.15, .16 + preset.size * .06), call(1.02, preset.bend, .12 + preset.size * .05)],
    hurt: call(1.25, 1.05, .14 + preset.size * .04),
    faint: call(1, .55, .24 + preset.size * .08),
  };
}

/** Cada nome guarda uma ou mais versões; o jogo sorteia uma a cada vez. */
export const auroraEvents = new Map<string, Sound[]>();
const add = (name: string, bus: Bus, versions: Layer[][], volume = 1) =>
  auroraEvents.set(name, versions.map(layers => ({ bus, layers, volume, pitch: 1 })));

for (const [kind, voice] of Object.entries(voices)) {
  add(`mob_idle_${kind}`, 'volumeMobs', voice.calls.map(call => say(voice, call)), voice.level ?? .7);
  add(`mob_hurt_${kind}`, 'volumeMobs', [say(voice, voice.hurt)], voice.level ?? .7);
  add(`mob_die_${kind}`, 'volumeMobs', [say(voice, voice.faint)], voice.level ?? .7);
}
// Faíscas nas vozes elétricas.
const sparks = (at: number, count: number) => Array.from({ length: count }, (_, i) =>
  noise(4200 + i % 3 * 1500, .035, .26, 2600, at + i * .043 + i % 2 * .017));
auroraEvents.get(`mob_hurt_${MOB.VUVU}`)![0].layers.push(...sparks(.1, 4));
for (const { layers } of auroraEvents.get(`mob_idle_${MOB.BRASILHA}`)!) layers.push(...sparks(.2, 9));

const pitch = (key: number) => 440 * 2 ** ((key - 69) / 12);
/** Metal sintético, para fanfarras: [nota MIDI, início, duração]. */
const brass = (...notes: [number, number, number][]): Layer[] => notes.flatMap(([key, at, length]) => [
  { ...tone(pitch(key), length, .075, pitch(key), at, .012), wave: 'sawtooth' as const, sustain: length * .6, cut: 2900 },
  { ...tone(pitch(key) * 1.004, length, .045, pitch(key) * 1.004, at, .012), wave: 'square' as const, sustain: length * .55, cut: 1900 }]);
const chime = (step: number, ...keys: number[]) => keys.flatMap((key, i) =>
  [tone(pitch(key), .5, .1, pitch(key), i * step), tone(pitch(key) * 3, .2, .022, pitch(key) * 3, i * step)]);
const blip = (hz: number, at: number, length = .055): Layer =>
  ({ ...tone(hz, length, .06, hz, at, .002), wave: 'square', sustain: length * .7, cut: 4200 });

// Pokébola: arremesso, abertura, luz que recolhe a criatura, três balanços, trava e festa.
const wobble = (at: number) => [reed(310, .07, .13, 220, at), noise(1500, .04, .3, 900, at), reed(250, .08, .1, 330, at + .11)];
add('capture', 'volumePlayer', [[noise(900, .17, .32, 2700, 0, .05), tone(1250, .09, .14, 1900, .16), noise(3600, .05, .35, 2200, .16),
  { ...tone(2100, .46, .07, 330, .22, .02), wave: 'sawtooth', sustain: .3, cut: 3400 }, tone(2600, .46, .06, 480, .22, .02),
  ...wobble(.82), ...wobble(1.22), ...wobble(1.62), noise(4300, .035, .5, 2500, 2.02), tone(1480, .16, .12, 1480, 2.02),
  ...brass([67, 2.24, .13], [67, 2.38, .13], [71, 2.52, .13], [74, 2.66, .26], [72, 2.93, .13], [76, 3.07, .13], [79, 3.21, .62], [71, 3.21, .62], [74, 3.21, .62])]]);
add('release', 'volumePlayer', [[tone(1300, .08, .13, 2000), noise(3300, .05, .34, 2100),
  { ...tone(300, .42, .07, 2300, .07, .02), wave: 'sawtooth', sustain: .26, cut: 3600 }, tone(440, .42, .07, 2900, .07, .02), ...chime(.05, 88, 93).map(l => ({ ...l, delay: l.delay + .42 }))]]);
// Pokédex: leitura, resposta e destaque.
add('discovery', 'volumeUi', [[...[0, .07, .14, .21, .28].map((t, i) => blip(i % 2 ? 1320 : 990, t)), tone(700, .3, .05, 1500, .36, .03),
  ...brass([74, .7, .12], [78, .83, .12], [81, .96, .4], [86, .96, .4])]]);
add('levelup', 'volumePlayer', [brass([65, 0, .11], [69, .12, .11], [72, .24, .11], [77, .36, .24], [74, .62, .11], [76, .74, .11], [77, .86, .6], [72, .86, .6], [69, .86, .6])], .7);
add('xp', 'volumePlayer', [[blip(1175, 0, .05), blip(1568, .06, .08)]]);
add('pickup', 'volumePlayer', [[blip(784, 0, .035), tone(900, .08, .1, 1500, .035)]]);
add('click', 'volumeUi', [[blip(1046, 0, .035), blip(1397, .04, .045)]]);
add('respawn', 'volumePlayer', [chime(.19, 76, 72, 74, 79, 84)]);
add('death', 'volumePlayer', [[...[0, .16, .32, .48].map((t, i) => ({ ...reed(520 - i * 85, .17, .15, 400 - i * 75, t), sustain: .09 })), reed(230, .75, .16, 62, .66), noise(240, .3, .4, 90, 1.25)]]);
// Golpes com o exagero do desenho: vento, estalo e corpo.
add('attack_strong', 'volumePlayer', [[noise(700, .11, .4, 2600, 0, .05), noise(1700, .2, .66, 330, .085), tone(230, .25, .3, 48, .085)]]);
add('attack_crit', 'volumePlayer', [[noise(800, .12, .42, 3400, 0, .05), noise(2300, .34, .72, 280, .09), tone(260, .42, .34, 40, .09), ...sparks(.12, 6), tone(1900, .4, .06, 2500, .1)]]);
