// Trilha do Tema Pokémon, no espírito das séries de aventura dos anos 90: melodia cantável, baixo que anda e bateria.
// Composições originais do Marcocraft; não citam a música da série nem dos jogos.
import { noise, tone, type Layer } from './sound.js';
import type { Note, Piece, Scene } from './music.js';

/** Uma seção tem compassos de 4 tempos separados por `|`. Nota: `D5:1.5` (nome, oitava e tempos); `-` é pausa. */
interface Section { chords: string; melody: string }
interface Song {
  scene: Scene; name: string; bpm: number; form: string; sections: Record<string, Section>;
  /** Timbre da melodia, desenho dos acordes e bateria. */
  lead: 'brass' | 'flute' | 'bell'; comp: 'stab' | 'pad' | 'pluck' | 'drive'; drums: 'march' | 'rock' | 'soft' | 'none';
}

export const songs: Song[] = [
  { scene: 'menu', name: 'Manhã de partida', bpm: 144, form: 'IABCAC', lead: 'brass', comp: 'drive', drums: 'rock', sections: {
    I: { chords: 'Bm G A A', melody: 'F#5:.5 F#5:.5 F#5:1 D5:1 F#5:1 | G5:1.5 F#5:.5 D5:1 B4:1 | E5:1 A4:1 C#5:1 E5:1 | A5:3 -:1' },
    A: { chords: 'G A F#m Bm G A D D', melody: '-:.5 B4:.5 D5:.5 G5:1 F#5:.5 D5:1 | E5:1.5 C#5:.5 A4:2 | -:.5 A4:.5 C#5:.5 F#5:1 E5:.5 C#5:1 | D5:1.5 B4:.5 F#4:1 A4:1 | B4:1 D5:.5 G5:1 A5:.5 G5:1 | E5:1 C#5:.5 E5:1 G5:.5 E5:1 | F#5:1.5 E5:.5 D5:2 | -:2 A4:1 D5:1' },
    B: { chords: 'Bm G D A Bm G Em A', melody: 'D5:1 F#5:1 B5:1.5 A5:.5 | G5:1 D5:1 B4:2 | F#5:1 A5:1 D5:1.5 E5:.5 | E5:2 C#5:2 | D5:1 F#5:1 B5:1 C#6:1 | B5:1 G5:1 D5:2 | E5:.5 G5:.5 B5:1 G5:1 E5:1 | A5:4' },
    C: { chords: 'G A D Bm G A D D', melody: 'B5:1.5 A5:.5 G5:1 D5:1 | A5:1.5 G5:.5 E5:1 C#5:1 | F#5:1 A5:.5 D6:1.5 A5:1 | B5:2 F#5:1 D5:1 | G5:1 B5:.5 D6:1.5 B5:1 | C#6:1 A5:.5 E5:1.5 A5:1 | D6:3 -:1 | -:4' } } },
  { scene: 'day', name: 'Trilha dos doze', bpm: 116, form: 'ABAB', lead: 'flute', comp: 'stab', drums: 'march', sections: {
    A: { chords: 'F C Dm Am Bb F Gm C', melody: 'C5:1 F5:.5 A5:1.5 G5:.5 F5:.5 | E5:1 G5:1 C5:2 | D5:1 F5:.5 A5:1.5 F5:1 | E5:1.5 C5:.5 A4:2 | D5:1 F5:1 Bb5:1 A5:1 | A5:1 F5:1 C5:2 | D5:.5 G5:.5 Bb5:1 A5:1 G5:1 | G5:2 E5:1 C5:1' },
    B: { chords: 'Bb C Am Dm Bb C F F', melody: 'F5:1.5 D5:.5 Bb4:1 D5:1 | E5:1.5 G5:.5 C5:2 | C5:1 E5:1 A5:1 G5:1 | F5:2 D5:1 A4:1 | Bb4:1 D5:1 F5:1 G5:1 | G5:1 E5:1 C5:1 E5:1 | F5:3 -:1 | -:4' } } },
  { scene: 'day', name: 'Mochila e pão', bpm: 104, form: 'ABAB', lead: 'bell', comp: 'pluck', drums: 'soft', sections: {
    A: { chords: 'G Em C D G Em Am D', melody: 'D5:1 B4:.5 D5:.5 G5:1 -:1 | G5:.5 F#5:.5 E5:1 B4:2 | C5:1 E5:.5 G5:.5 E5:1 C5:1 | D5:1 F#5:1 A5:2 | B5:1 G5:.5 B5:.5 D5:1 -:1 | E5:.5 G5:.5 B5:1 G5:2 | A5:1 E5:.5 C5:.5 E5:1 A5:1 | F#5:3 -:1' },
    B: { chords: 'C D Bm Em C D G G', melody: 'E5:1.5 G5:.5 C5:2 | F#5:1.5 A5:.5 D5:2 | D5:1 F#5:1 B5:1 F#5:1 | G5:2 E5:2 | C5:1 E5:1 G5:1 E5:1 | D5:1 F#5:1 A5:1 F#5:1 | G5:3 -:1 | -:4' } } },
  { scene: 'day', name: 'Do alto da colina', bpm: 126, form: 'ABAB', lead: 'brass', comp: 'stab', drums: 'soft', sections: {
    A: { chords: 'Eb Bb Cm Ab Eb Bb Ab Bb', melody: 'G5:1.5 Bb5:.5 Eb5:2 | F5:1.5 D5:.5 Bb4:2 | Eb5:1 G5:1 C6:1 G5:1 | Ab5:2 Eb5:1 C5:1 | G5:1 Eb5:.5 G5:.5 Bb5:2 | Bb5:1 F5:1 D5:1 F5:1 | Eb5:1 C5:1 Ab5:1 G5:1 | F5:3 -:1' },
    B: { chords: 'Ab Bb Gm Cm Ab Bb Eb Eb', melody: 'C5:.5 Eb5:.5 Ab5:1 G5:1 Eb5:1 | D5:.5 F5:.5 Bb5:2 F5:1 | G5:1 D5:1 Bb4:2 | C5:1 Eb5:1 G5:2 | Ab5:1 C6:1 Ab5:1 Eb5:1 | F5:1 Bb5:1 D5:1 F5:1 | Eb5:3 -:1 | -:4' } } },
  { scene: 'night', name: 'Fogueira baixa', bpm: 76, form: 'ABA', lead: 'flute', comp: 'pad', drums: 'none', sections: {
    A: { chords: 'C G Am Em F C F G', melody: 'G4:2 E5:2 | D5:3 B4:1 | C5:2 E5:1 A5:1 | G5:3 -:1 | A5:1.5 F5:.5 C5:2 | E5:2 G4:2 | F5:1 A5:1 C5:2 | D5:3 -:1' },
    B: { chords: 'Am F C G F Em Dm C', melody: 'C5:1 E5:1 A5:2 | A5:1 F5:1 C5:2 | G5:2 E5:1 C5:1 | B4:2 D5:2 | A4:1 C5:1 F5:2 | E5:2 B4:1 G4:1 | A4:1 D5:1 F5:1 D5:1 | C5:4' } } },
  { scene: 'cave', name: 'Eco de cristal', bpm: 84, form: 'ABAB', lead: 'bell', comp: 'pad', drums: 'none', sections: {
    A: { chords: 'Dm Bb Gm A Dm Bb Gm A', melody: '-:1 D5:1 F5:2 | -:1 D5:1 Bb4:2 | -:1 G5:1 Bb5:2 | A5:2 E5:1 C#5:1 | D5:1 A5:1 F5:2 | F5:1 D5:1 Bb4:2 | Bb4:1 D5:1 G5:2 | E5:2 C#5:2' },
    B: { chords: 'Gm Dm Bb A', melody: 'G5:2 D5:1 Bb4:1 | A4:1 D5:1 F5:2 | D5:1 F5:1 Bb5:2 | A5:3 -:1' } } },
  { scene: 'nether', name: 'Trio de trapaceiros', bpm: 108, form: 'AABAABBA', lead: 'brass', comp: 'stab', drums: 'march', sections: {
    A: { chords: 'Em C Am B', melody: 'E5:.5 -:.5 E5:.5 G5:.5 F#5:1 E5:1 | C5:.5 -:.5 C5:.5 E5:.5 G5:2 | A4:.5 -:.5 C5:.5 E5:.5 A5:1 E5:1 | D#5:1 F#5:1 B4:2' },
    B: { chords: 'Am Em C B', melody: 'C5:1 A4:.5 C5:.5 E5:2 | G5:1 E5:.5 G5:.5 B5:2 | G5:1 E5:1 C5:1 E5:1 | F#5:2 D#5:2' } } },
  { scene: 'battle', name: 'Desafio aceito', bpm: 168, form: 'IAABABA', lead: 'brass', comp: 'drive', drums: 'rock', sections: {
    I: { chords: 'Cm Cm Ab G', melody: 'C5:.5 G4:.5 C5:.5 G4:.5 Eb5:.5 C5:.5 G5:.5 Eb5:.5 | C5:.5 G4:.5 C5:.5 G4:.5 Eb5:.5 C5:.5 G5:.5 Eb5:.5 | C5:.5 Ab4:.5 C5:.5 Eb5:.5 Ab5:.5 Eb5:.5 C6:.5 Ab5:.5 | G5:3 -:1' },
    A: { chords: 'Cm Ab Bb Gm Cm Ab Fm G', melody: 'C5:.5 C5:.5 Eb5:.5 G5:1 F5:.5 Eb5:1 | C5:.5 Eb5:.5 Ab5:1 G5:1 Eb5:1 | D5:.5 F5:.5 Bb5:1 Ab5:.5 F5:1.5 | G5:1.5 D5:.5 Bb4:2 | C5:.5 Eb5:.5 G5:.5 C6:1 Bb5:.5 G5:1 | Ab5:1.5 Eb5:.5 C5:2 | F5:1 Ab5:.5 C6:1 Ab5:.5 F5:1 | G5:1 B4:1 D5:1 G5:1' },
    B: { chords: 'Ab Bb Cm Cm Ab Bb G G', melody: 'Eb5:1 Ab5:1 C6:1.5 Bb5:.5 | Bb5:1 F5:1 D5:2 | Eb5:1 G5:1 C6:2 | G5:1 Eb5:1 C5:2 | C6:1 Ab5:1 Eb5:1 Ab5:1 | Bb5:1 D6:1 F5:1 Bb5:1 | B5:2 G5:1 D5:1 | G5:3 -:1' } } },
];

const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const step = (name: string) => STEPS[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0);
/** `F#m` vira a fundamental de 0 a 11 e as três notas acima dela. */
export function chord(name: string): { root: number; notes: number[] } {
  const root = (step(name) + 12) % 12, minor = name.endsWith('m');
  return { root, notes: [0, minor ? 3 : 4, 7].map(n => root + n) };
}
/** Compassos com `[nota MIDI ou 0, tempos]`. */
export function bars(melody: string): [number, number][][] {
  return melody.split('|').map(bar => bar.trim().split(/\s+/).map(token => {
    const [note, beats] = token.split(':');
    return [note === '-' ? 0 : step(note) + 12 * (Number(note.at(-1)) + 1), Number(beats)];
  }));
}

const hz = (key: number) => 440 * 2 ** ((key - 69) / 12);
function lead(kind: Song['lead'], key: number, length: number): Layer[] {
  const f = hz(key);
  if (kind === 'bell') return [tone(f, Math.max(.7, length * 1.3), .11), tone(f * 3, .32, .028), tone(f * 5.02, .13, .012)];
  if (kind === 'flute') return [{ ...tone(f, length, .088, f, 0, .045), sustain: length * .72 }, { ...tone(f * 2, length, .022, f * 2, 0, .06), sustain: length * .5 },
    { ...noise(f * 2.2, length * .6, .022, f * 2, 0, .04) }];
  return [{ ...tone(f, length, .062, f, 0, .016), wave: 'sawtooth', sustain: length * .74, cut: 2500 },
    { ...tone(f * 1.005, length, .036, f * 1.005, 0, .02), wave: 'square', sustain: length * .7, cut: 1700 }];
}
const kick = () => [tone(142, .17, .2, 44)];
const snare = () => [noise(2100, .13, .13, 1500), tone(196, .09, .07, 130)];
const hat = (level: number) => [noise(8200, .045, level)];

export function arrange(song: Song): { notes: Note[]; duration: number } {
  const beat = 60 / song.bpm, notes: Note[] = [];
  const put = (at: number, layers: Layer[]) => notes.push({ time: at * beat, layers });
  const calm = song.drums === 'none';
  let bar = 0;
  [...song.form].forEach((letter, index) => {
    const { chords, melody } = song.sections[letter], tune = bars(melody);
    chords.split(' ').forEach((name, i, all) => {
      const at = bar++ * 4, { root, notes: triad } = chord(name);
      let t = at;
      for (const [key, beats] of tune[i]) {
        if (key) put(t, lead(song.lead, key, beats * beat * .96));
        t += beats;
      }
      const low = 36 + (root > 7 ? root - 12 : root), middle = triad.map(n => 60 + (n > 7 ? n - 12 : n));
      const bass = (offset: number, key: number, beats: number, level = .1) =>
        put(at + offset, [{ ...tone(hz(key), beats * beat, level, hz(key), 0, .01), wave: 'triangle', sustain: beats * beat * .6 }]);
      if (calm) bass(0, low, 3.8, .085);
      else if (song.comp === 'drive') for (let n = 0; n < 8; n++) bass(n / 2, low + (n % 4 === 3 ? 12 : 0), .46);
      else { bass(0, low, .9); bass(1.5, low, .4); bass(2, low + 7, .9); bass(3, low + 12, .8); }

      if (song.comp === 'pad') put(at, middle.map(key => ({ ...tone(hz(key), 3.9 * beat, .026, hz(key), 0, .35), wave: 'triangle' as const, sustain: 2.6 * beat })));
      else if (song.comp === 'pluck') [0, 1, 2, 1, 0, 1, 2, 1].forEach((n, k) => put(at + k / 2, [tone(hz(middle[n]), .34, .034), tone(hz(middle[n]) * 2, .16, .011)]));
      else for (const k of song.comp === 'drive' ? [.5, 1.5, 2.5, 3.5] : [1, 3]) {
        put(at + k, middle.map(key => ({ ...tone(hz(key), .21, .026, hz(key), 0, .006), wave: 'sawtooth' as const, sustain: .09, cut: 1800 })));
      }

      if (calm) return;
      const fill = i === all.length - 1 && index < song.form.length - 1;
      if (song.drums === 'rock') {
        for (const k of [0, 1.5, 2]) put(at + k, kick());
        for (const k of fill ? [1, 2.5, 3, 3.25, 3.5, 3.75] : [1, 3]) put(at + k, snare());
        for (let k = 0; k < 4; k += .5) put(at + k, hat(k % 1 ? .05 : .03));
      } else if (song.drums === 'march') {
        for (const k of [0, 2]) put(at + k, kick());
        for (const k of fill ? [1, 3, 3.25, 3.5, 3.75] : [1, 3, 3.5]) put(at + k, snare().map(l => ({ ...l, level: l.level * .6 })));
      } else {
        put(at, kick().map(l => ({ ...l, level: l.level * .55 })));
        for (const k of [1, 2, 2.5, 3]) put(at + k, hat(k === 2.5 ? .025 : .045));
      }
    });
  });
  return { notes: notes.sort((a, b) => a.time - b.time), duration: beat * (bar * 4 + 3) };
}

export const auroraPieces: Piece[] = songs.map(song => ({ scene: song.scene, name: song.name, score: () => arrange(song) }));
