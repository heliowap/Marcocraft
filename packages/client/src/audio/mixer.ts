import { type Bus, type Layer, type Sound } from './sound.js';
import type { Settings } from '../settings.js';

const channels: Bus[] = ['volumeBlocks','volumePlayer','volumeAmbient','volumeMobs','volumeUi','volumeMusic'];
const limit = Float32Array.from({ length: 2049 }, (_, i) => .93 * Math.tanh((i - 1024) / 952));

/** Largura e peso das três ressonâncias da voz. */
const MOUTH_Q = [5, 9, 12], MOUTH_LEVEL = [1, .75, .4];

export interface MixerOptions {
  /** Fonte de aleatoriedade do ruído, do tom e do offset; semeada na exportação para WAV estável. */
  random?: () => number;
  /** Soma camadas em cadeias binárias para o render offline não variar por ordem de soma. */
  deterministic?: boolean;
}

/** Soma entradas em pares encadeados (cada nó recebe no máximo dois sinais): float estável no Chromium. */
function sumNodes(ctx: BaseAudioContext, inputs: AudioNode[], keep: AudioNode[]): AudioNode | undefined {
  if (!inputs.length) return undefined;
  let acc = inputs[0];
  for (let i = 1; i < inputs.length; i++) {
    const sum = ctx.createGain();
    sum.gain.value = 1;
    acc.connect(sum);
    inputs[i].connect(sum);
    keep.push(sum);
    acc = sum;
  }
  return acc;
}

/** Mesmo grafo na partida e na exportação offline. Posições em blocos e ângulos em radianos. */
export class Mixer {
  private buses = new Map<Bus | 'volumeMaster', GainNode>();
  private noise: AudioBuffer;
  private track: GainNode;
  private voices = 0;
  private random: () => number;
  private deterministic: boolean;
  private kept: AudioNode[] = [];
  private trackInput?: AudioNode;
  constructor(private ctx: BaseAudioContext, settings: Settings, options: MixerOptions = {}) {
    this.random = options.random ?? Math.random;
    this.deterministic = options.deterministic ?? !!options.random;
    const master = ctx.createGain();
    const limiter = ctx.createWaveShaper();
    limiter.curve = limit;
    master.connect(limiter).connect(ctx.destination);
    this.buses.set('volumeMaster', master);
    const busGains: GainNode[] = [];
    for (const bus of channels) {
      const gain = ctx.createGain();
      busGains.push(gain);
      this.buses.set(bus, gain);
    }
    if (this.deterministic) sumNodes(ctx, busGains, this.kept)?.connect(master);
    else for (const gain of busGains) gain.connect(master);
    this.track = ctx.createGain();
    this.track.connect(this.buses.get('volumeMusic')!);
    this.volumes(settings, true);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i=0; i<data.length; i++) data[i] = this.random() * 2 - 1;
  }
  volumes(settings: Settings, initial = false) {
    for (const [key, node] of this.buses) {
      if (initial) node.gain.value = settings[key];
      else node.gain.setTargetAtTime(settings[key], this.ctx.currentTime, .014);
    }
  }
  listen(x: number, y: number, z: number, yaw: number, pitch: number) {
    const l = this.ctx.listener;
    const a = Math.sin(yaw), b = Math.cos(yaw), c = Math.cos(pitch), d = Math.sin(pitch);
    if (!l.positionX) {
      l.setPosition(x,y,z);
      l.setOrientation(-a*c,d,-b*c,a*d,c,b*d);
      return;
    }
    l.positionX.value=x; l.positionY.value=y; l.positionZ.value=z;
    l.forwardX.value=-a*c; l.forwardY.value=d; l.forwardZ.value=-b*c;
    l.upX.value=a*d; l.upY.value=c; l.upZ.value=b*d;
  }
  play(s: Sound, x?: number, y?: number, z?: number, volume = 1) {
    if (this.voices >= 32 || volume <= 0) return;
    const out = this.ctx.createGain();
    out.gain.value = s.volume * volume;
    const dest = this.buses.get(s.bus)!;
    let pan: PannerNode | undefined;
    if (x !== undefined && y !== undefined && z !== undefined) {
      pan = this.ctx.createPanner();
      pan.distanceModel = 'linear'; pan.maxDistance = 16; pan.refDistance = 2;
      if (pan.positionX) { pan.positionX.value=x; pan.positionY.value=y; pan.positionZ.value=z; }
      else pan.setPosition(x,y,z);
      out.connect(pan).connect(dest);
    } else out.connect(dest);
    this.voices++;
    let left = s.layers.length;
    const pitch = s.pitch * (.973 + this.random() * .054);
    const now = this.ctx.currentTime + .004;
    let destinations: AudioNode[] = s.layers.map(() => out);
    const sums: AudioNode[] = [];
    if (this.deterministic && s.layers.length > 1) {
      for (let i = 0; i < s.layers.length - 1; i++) {
        const sum = this.ctx.createGain();
        sum.gain.value = 1;
        sums.push(sum);
      }
      for (let i = 0; i < sums.length; i++) sums[i].connect(i === sums.length - 1 ? out : sums[i + 1]);
      destinations = s.layers.map((_, i) => sums[Math.max(0, i - 1)]);
    }
    s.layers.forEach((l, i) => this.layer(l, now, destinations[i], pitch, () => {
      if (--left === 0) {
        this.voices--;
        for (const sum of sums) sum.disconnect();
        out.disconnect();
        pan?.disconnect();
      }
    }));
  }
  fade(start: number, duration: number) {
    const gain = this.track.gain;
    if (!duration) {
      if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(start);
      else {
        const level = gain.value;
        gain.cancelScheduledValues(start);
        gain.setValueAtTime(level, start);
      }
      gain.setTargetAtTime(0, start, .29);
      return;
    }
    gain.setValueAtTime(0, start);
    gain.linearRampToValueAtTime(1, start + 3);
    gain.setValueAtTime(1, start + duration - 5);
    gain.linearRampToValueAtTime(0, start + duration);
  }
  note(layers: Layer[], at: number) {
    if (!this.deterministic) {
      for (const l of layers) this.layer(l, at, this.track, 1);
      return;
    }
    for (const l of layers) {
      const next = this.ctx.createGain();
      next.gain.value = 1;
      if (this.trackInput) {
        this.trackInput.connect(next);
        next.connect(this.track);
        this.trackInput.disconnect(this.track);
      } else next.connect(this.track);
      this.layer(l, at, next, 1);
      this.trackInput = next;
      this.kept.push(next);
    }
  }
  private layer(l: Layer, at: number, dest: AudioNode, pitch: number, done?: () => void) {
    const ctx = this.ctx, gain = ctx.createGain();
    const start = at + l.delay, end = start + l.duration;
    const filters: BiquadFilterNode[] = [], extra: GainNode[] = [];
    const filter = (type: BiquadFilterType, hz: number, q: number) => {
      const node = ctx.createBiquadFilter();
      node.type = type; node.frequency.value = hz; node.Q.value = q;
      filters.push(node);
      return node;
    };
    let source: AudioBufferSourceNode | OscillatorNode, frequency: AudioParam;
    if (l.wave === 'noise') {
      source = ctx.createBufferSource(); source.buffer = this.noise; source.loop = true;
      const band = filter('bandpass', l.hz, .78);
      frequency = band.frequency;
      source.connect(band).connect(gain);
    } else {
      source = ctx.createOscillator(); source.type = l.wave;
      frequency = source.frequency;
      if (l.mouth) {
        const [from, to] = l.mouth;
        const shares: GainNode[] = [];
        from.forEach((hz, i) => {
          const band = filter('bandpass', hz, MOUTH_Q[i]), share = ctx.createGain();
          band.frequency.setValueAtTime(hz, start);
          band.frequency.linearRampToValueAtTime(to[i], start + l.duration * .7);
          share.gain.value = MOUTH_LEVEL[i];
          extra.push(share);
          source.connect(band).connect(share);
          shares.push(share);
        });
        if (this.deterministic) sumNodes(ctx, shares, extra)?.connect(gain);
        else for (const share of shares) share.connect(gain);
      } else if (l.cut) source.connect(filter('lowpass', l.cut, .6)).connect(gain);
      else source.connect(gain);
    }
    frequency.setValueAtTime(l.hz * pitch, start);
    frequency.exponentialRampToValueAtTime(l.end * pitch, end);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(l.level, start + l.attack);
    if (l.sustain && l.sustain > l.attack) gain.gain.setValueAtTime(l.level, start + l.sustain);
    gain.gain.exponentialRampToValueAtTime(.0001, end - .003);
    gain.gain.linearRampToValueAtTime(0, end);
    gain.connect(dest);
    source.onended = () => {
      for (const node of [source, ...filters, ...extra, gain]) node.disconnect();
      done?.();
    };
    if (source instanceof AudioBufferSourceNode) source.start(start, this.random());
    else source.start(start);
    source.stop(end);
  }
}
