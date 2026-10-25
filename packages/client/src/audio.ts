// Áudio 100% sintetizado com WebAudio: passos, blocos, mobs, ambiente, música.

export class Audio {
  ctx: AudioContext;
  master: GainNode;
  listener = { x: 0, y: 0, z: 0, yaw: 0 };
  volumes = { master: 0.8, blocks: 1, mobs: 1, ambient: 0.6, music: 0.5 };
  private musicTimer: number | null = null;
  private ambientTimer: number | null = null;
  enabled = true;

  constructor() {
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volumes.master;
    this.master.connect(this.ctx.destination);
  }

  resume(): void { if (this.ctx.state === 'suspended') void this.ctx.resume(); }

  setListener(x: number, y: number, z: number, yaw: number): void {
    this.listener = { x, y, z, yaw };
  }

  private pan3d(x: number, y: number, z: number): PannerNode {
    const p = this.ctx.createPanner();
    p.panningModel = 'equalpower';
    p.distanceModel = 'linear';
    p.maxDistance = 32;
    p.refDistance = 2;
    p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z;
    return p;
  }

  private out(x?: number, y?: number, z?: number, category: keyof Audio['volumes'] = 'blocks'): GainNode {
    const g = this.ctx.createGain();
    g.gain.value = this.volumes[category];
    if (x !== undefined) {
      const pan = this.pan3d(x, y ?? 0, z ?? 0);
      g.connect(pan);
      pan.connect(this.master);
    } else g.connect(this.master);
    return g;
  }

  private noiseBuf(dur: number): AudioBuffer {
    const b = this.ctx.createBuffer(1, Math.ceil(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, out: GainNode, slide = 0): void {
    const o = this.ctx.createOscillator();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), this.ctx.currentTime + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g); g.connect(out);
    o.start(); o.stop(this.ctx.currentTime + dur);
  }

  private noise(dur: number, vol: number, out: GainNode, filterFreq = 1200, q = 1, type: BiquadFilterType = 'lowpass'): void {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf(dur);
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.frequency.value = filterFreq; f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(); s.stop(this.ctx.currentTime + dur);
  }

  /** toca som pelo nome enviado do servidor */
  play(name: string, x?: number, y?: number, z?: number, vol = 1): void {
    if (!this.enabled) return;
    this.resume();
    const out = this.out(x, y, z);
    out.gain.value *= vol;
    switch (name) {
      case 'step_stone': this.noise(0.08, 0.15, out, 900); break;
      case 'step_grass': this.noise(0.1, 0.12, out, 600); break;
      case 'step_sand': this.noise(0.12, 0.13, out, 500); break;
      case 'step_snow': this.noise(0.12, 0.1, out, 400); break;
      case 'step_wood': this.noise(0.07, 0.15, out, 800, 2); this.tone(160, 0.06, 'triangle', 0.1, out); break;
      case 'step_glass': this.noise(0.06, 0.1, out, 3000, 3, 'highpass'); break;
      case 'step_water': this.noise(0.15, 0.12, out, 1000); break;
      case 'break_stone': this.noise(0.25, 0.4, out, 700); break;
      case 'break_wood': this.noise(0.2, 0.35, out, 500); this.tone(120, 0.1, 'triangle', 0.2, out, -40); break;
      case 'break_grass': case 'break_dirt': this.noise(0.2, 0.3, out, 450); break;
      case 'break_sand': this.noise(0.22, 0.3, out, 380); break;
      case 'break_snow': this.noise(0.2, 0.25, out, 350); break;
      case 'break_glass': this.noise(0.2, 0.4, out, 3200, 2, 'highpass'); this.tone(2400, 0.15, 'sine', 0.1, out); break;
      case 'break_metal': this.noise(0.2, 0.4, out, 900); this.tone(500, 0.15, 'square', 0.05, out, -200); break;
      case 'break_plant': case 'break_crop': this.noise(0.12, 0.2, out, 1400, 1, 'highpass'); break;
      case 'place_stone': this.noise(0.08, 0.3, out, 800); this.tone(150, 0.05, 'triangle', 0.15, out); break;
      case 'place_wood': this.noise(0.08, 0.3, out, 600); this.tone(180, 0.06, 'triangle', 0.15, out); break;
      case 'place_grass': case 'place_dirt': case 'place_sand': this.noise(0.1, 0.25, out, 500); break;
      case 'place_glass': this.tone(2200, 0.08, 'sine', 0.15, out); break;
      case 'place_metal': this.tone(400, 0.1, 'square', 0.08, out); this.noise(0.08, 0.25, out, 1000); break;
      case 'hurt': this.tone(220, 0.15, 'sawtooth', 0.25, out, -80); this.noise(0.1, 0.2, out, 800); break;
      case 'eat': for (let i = 0; i < 3; i++) setTimeout(() => this.noise(0.08, 0.25, out, 700), i * 130); break;
      case 'drink': this.tone(400, 0.2, 'sine', 0.15, out, 300); break;
      case 'explosion': this.noise(0.8, 0.9, out, 200); this.tone(60, 0.5, 'sine', 0.5, out, -30); break;
      case 'splash': this.noise(0.3, 0.3, out, 1200); this.tone(200, 0.2, 'sine', 0.1, out, 100); break;
      case 'swim': this.noise(0.15, 0.12, out, 900); break;
      case 'rain': this.noise(0.4, 0.06, out, 3000, 0.5, 'highpass'); break;
      case 'levelup': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'sine', 0.2, out), i * 120)); break;
      case 'xp': this.tone(1200 + Math.random() * 400, 0.08, 'sine', 0.1, out); break;
      case 'pop': this.tone(600, 0.06, 'sine', 0.15, out, 200); break;
      case 'click': this.tone(800, 0.04, 'square', 0.08, out); break;
      case 'chest_open': this.tone(180, 0.15, 'triangle', 0.15, out, 60); break;
      case 'chest_close': this.tone(240, 0.12, 'triangle', 0.15, out, -60); break;
      case 'door': this.noise(0.15, 0.2, out, 400); this.tone(140, 0.1, 'triangle', 0.1, out); break;
      case 'furnace': this.noise(0.2, 0.15, out, 600); break;
      case 'bow': this.tone(300, 0.15, 'sine', 0.2, out, 600); break;
      case 'arrow_hit': this.tone(180, 0.08, 'triangle', 0.2, out, -60); break;
      case 'death': this.tone(300, 0.6, 'sawtooth', 0.25, out, -200); break;
      case 'respawn': this.tone(440, 0.3, 'sine', 0.15, out, 100); break;
      // criaturas
      case 'vuvu': this.tone(480 + Math.random() * 60, 0.2, 'sine', 0.2, out, -100); break;
      case 'buvana': this.tone(180, 0.4, 'sawtooth', 0.15, out, -40); break;
      case 'pinpim': this.tone(900 + Math.random() * 300, 0.1, 'square', 0.1, out, 200); break;
      case 'fofao': this.tone(260, 0.3, 'triangle', 0.15, out, -60); break;
      case 'lambari': this.noise(0.15, 0.15, out, 900); break;
      case 'pirre': this.tone(1200 + Math.random() * 500, 0.15, 'sine', 0.12, out, -300); break;
      case 'luvar': this.tone(320, 0.35, 'sawtooth', 0.12, out, -80); break;
      case 'gelurso': this.tone(140, 0.5, 'sawtooth', 0.2, out, -50); break;
      case 'esqualido': this.tone(220, 0.4, 'sawtooth', 0.2, out, -60); this.noise(0.3, 0.12, out, 600); break;
      case 'ossarco': this.noise(0.15, 0.2, out, 2000, 3, 'highpass'); this.tone(500, 0.1, 'square', 0.05, out, -100); break;
      case 'surrao': this.noise(0.2, 0.15, out, 700); break;
      case 'tecenho': this.noise(0.12, 0.1, out, 1600, 2, 'highpass'); break;
      case 'fuse': this.noise(1.2, 0.3, out, 3000, 1, 'highpass'); break;
      case 'wolf_growl': this.tone(150, 0.5, 'sawtooth', 0.18, out, -40); break;
      case 'cave': this.noise(1.5, 0.08, out, 200, 1); this.tone(90, 1.2, 'sine', 0.06, out, -20); break;
      case 'portal': this.tone(160, 0.9, 'sine', 0.22, out, 500); this.noise(0.4, 0.1, out, 4000, 2, 'highpass'); break;
      default: this.noise(0.1, 0.15, out, 800); break;
    }
  }

  /** música ambiente generativa (pentatônica) */
  startMusic(): void {
    if (this.musicTimer !== null) return;
    const scale = [0, 2, 4, 7, 9];
    const base = 220;
    const tick = () => {
      if (!this.enabled) return;
      const out = this.out(undefined, undefined, undefined, 'music');
      const n = scale[Math.floor(Math.random() * scale.length)] + 12 * Math.floor(Math.random() * 2);
      const f = base * Math.pow(2, n / 12);
      this.tone(f, 2.5, 'sine', 0.07, out);
      if (Math.random() < 0.3) this.tone(f * 1.5, 2.0, 'sine', 0.04, out);
      this.musicTimer = window.setTimeout(tick, 3000 + Math.random() * 9000);
    };
    this.musicTimer = window.setTimeout(tick, 5000);
  }

  /** sons ambientes (caverna) aleatórios */
  startAmbient(inCave: () => boolean): void {
    const tick = () => {
      if (this.enabled && inCave() && Math.random() < 0.5) {
        this.play('cave');
      }
      this.ambientTimer = window.setTimeout(tick, 12000 + Math.random() * 20000);
    };
    this.ambientTimer = window.setTimeout(tick, 8000);
  }
}
