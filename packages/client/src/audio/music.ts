import { aurora } from '../aurora.js';
import { auroraPieces } from './aurora-music.js';
import { tone, type Layer } from './sound.js';

/** `battle` só tem peça no Tema Pokémon. */
export type Scene = 'menu' | 'day' | 'night' | 'nether' | 'cave' | 'battle';
export interface Note { time: number; layers: Layer[] }
export interface Piece { scene: Scene; name: string; score(): { notes: Note[]; duration: number } }
interface Sketch {
  scene: Scene; name: string; bpm: number; strings: boolean;
  bass: number[]; melody: number[][]; rhythm: number[];
}
// Quatro compassos por frase. Cada linha da melodia distribui as notas pelos
// acentos de um compasso; 0 é pausa. Alturas em semitons (69 = lá de 440 Hz).
const sketches: Sketch[] = [
  { scene:'day', name:'Pipa de linho', bpm:67, strings:false, rhythm:[0,.75,2.5],
    bass:[38,45,47,43,40,42,43,45,47,42,38,43,40,45,43,38],
    melody:[[66,69,76],[73,69],[71,74,78],[76,71],[67,71,74],[69,66],[0,62,69],[73],[78,76,71],[73,69],[66,64,62],[71,69],[67,62],[64,69,73],[71,67],[66]] },
  { scene:'day', name:'Barco no capim', bpm:59, strings:true, rhythm:[.5,2,3],
    bass:[41,48,46,43,45,41,43,48,38,45,46,41,43,46,48,41],
    melody:[[69,72],[67,64,67],[65,70],[74],[72,69],[65,67,69],[70,74],[67],[65,69],[76,72,69],[70],[69,65],[62,67,69],[65,62],[64,67],[65]] },
  { scene:'day', name:'Pedras de rio', bpm:72, strings:false, rhythm:[0,1.5,2,3.5],
    bass:[36,40,41,45,38,43,40,41,45,43,41,40,38,41,43,36],
    melody:[[64,67,72],[71,67,64,62],[65,69],[72,76],[74,69,65],[67,71],[76,71,67],[69],[72,69,64,67],[71,74],[69,67,65],[64],[62,65,69],[72,69],[67,62,71],[72]] },
  { scene:'day', name:'Vento do vale', bpm:63, strings:true, rhythm:[0,1,2.75],
    bass:[43,38,40,36,45,40,38,43,36,43,47,40,45,36,38,43],
    melody:[[71,67],[66,69,74],[76,71],[72],[69,64],[67,71,76],[74,69],[67],[64,67,72],[71,74],[78,74],[76,71,67],[69],[72,67,64],[66,62],[67]] },
  { scene:'night', name:'Quintal azul', bpm:53, strings:false, rhythm:[.25,2.5,3],
    bass:[45,40,41,36,38,45,43,40,41,43,36,40,38,41,40,45],
    melody:[[72,71],[67],[69,65],[64,60],[62,65,69],[64],[],[71,67],[65,69],[74,71],[72],[67,64],[65,62],[60,65],[64,71],[69]] },
  { scene:'night', name:'Luz na janela', bpm:56, strings:true, rhythm:[0,1.75,3.25],
    bass:[40,47,43,38,36,43,45,47,40,38,36,43,45,47,38,40],
    melody:[[67,66,64],[62],[59,62],[69,66],[67],[71,74],[72,69],[66],[64,71],[69,62],[],[67,62,59],[60,64],[66,71],[69,66],[64]] },
  { scene:'nether', name:'Forja distante', bpm:48, strings:true, rhythm:[0,2.75],
    bass:[31,32,31,38,34,32,36,31,39,38,31,32,36,34,38,31],
    melody:[[55,62],[63],[58,55],[],[65,58],[56],[60,67],[62],[63,58],[57],[55,58],[56],[60,55],[53],[57,62],[55]] },
  { scene:'cave', name:'Poço de mica', bpm:51, strings:false, rhythm:[.5,1.25,3],
    bass:[38,45,36,43,34,41,36,38,43,36,41,45,34,36,45,38],
    melody:[[74,69],[],[64,67,72],[67],[65,62],[],[67,64],[62],[70,67],[72,67],[],[69,64],[65,70],[67],[64,69],[62]] },
  { scene:'menu', name:'Casa sem teto', bpm:61, strings:false, rhythm:[0,1.5,2.75],
    bass:[46,41,43,39,36,43,41,46,39,38,43,36,39,41,43,46],
    melody:[[65,70,72],[69,65],[62,67],[70],[72,67],[74,70],[69,72,65],[62],[63,70],[69,65],[67,62,70],[72],[67,63],[65,69,72],[70,67],[65]] },
];

function play(piece: Sketch) {
  const beat = 60 / piece.bpm;
  const notes: Note[] = [];
  function note(time: number, key: number, bass = false) {
    if (!key) return;
    const f = 440 * 2 ** ((key - 69) / 12);
    const d = beat * (bass ? 5 : piece.strings ? 3.8 : 3.1);
    const gain = bass ? .085 : .113;
    const attack = piece.strings ? .47 : .016;
    notes.push({ time: time * beat, layers: [tone(f,d,gain,f,0,attack),
      tone(f * 2.002,d * .72,gain * .29,f * 2,0,attack),
      tone(f * (piece.strings ? 1.006 : 3.01),d * .49,gain * .17,f * (piece.strings ? 1.003 : 3),0,attack)] });
  }
  piece.bass.forEach((root, bar) => {
    note(bar * 4, root, true);
    if (bar % 4 !== 3) note(bar * 4 + 1.25, root + 7, true);
    piece.melody[bar].forEach((key,i) => note(bar * 4 + piece.rhythm[i], key));
  });
  return { notes: notes.sort((a,b)=>a.time-b.time), duration: beat * (piece.bass.length * 4 + 3) };
}

export const classicPieces: Piece[] = sketches.map(sketch => ({ scene: sketch.scene, name: sketch.name, score: () => play(sketch) }));

/** Relógio do contexto em segundos. Um único avanço por janela, sem recuperar notas atrasadas. */
export class Music {
  private scene: Scene | null = null;
  private next = 0;
  private previous?: Piece;
  private current?: ReturnType<Piece['score']>;
  private index = 0;
  private start = 0;
  constructor(private emit: (layers: Layer[], at: number) => void, private fade: (start: number, duration: number) => void,
    private pieces = aurora ? auroraPieces : classicPieces) {}

  has(scene: Scene): boolean { return this.pieces.some(p => p.scene === scene); }

  select(scene: Scene | null, now: number) {
    if (this.scene === scene) return;
    const after = this.scene;
    this.scene = scene;
    this.current = undefined;
    this.fade(now, 0);
    // A batalha entra na hora e deixa um silêncio atrás de si; os lugares esperam a peça anterior sumir.
    this.next = now + (scene === 'battle' ? .35 : scene === 'menu' ? .4 : after === 'battle' ? 20 : 3);
  }
  tick(now: number) {
    if (!this.scene) return;
    if (now >= this.next) {
      const choices = this.pieces.filter(p => p.scene === this.scene);
      const pool = choices.length > 1 ? choices.filter(p => p !== this.previous) : choices;
      this.previous = pool[Math.floor(Math.random() * pool.length)];
      this.current = this.previous.score();
      this.index = 0;
      this.start = now + .08;
      this.fade(this.start, this.current.duration);
      this.next = this.start + this.current.duration + (this.scene === 'battle' ? 0 : 75 + Math.random() * 135);
    }
    if (!this.current) return;
    const notes = this.current.notes;
    while (this.index < notes.length && this.start + notes[this.index].time < now + .6) {
      const n = notes[this.index++];
      if (this.start + n.time >= now) this.emit(n.layers, this.start + n.time);
    }
  }
}
