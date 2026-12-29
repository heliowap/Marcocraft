import { B, blockDef, isNetherX } from '@marcocraft/shared';
import type { SettingsStore } from './settings.js';
import type { ClientWorld } from './world.js';
import type { EntityView } from './entities.js';
import { sound } from './audio/events.js';
import { Mixer } from './audio/mixer.js';
import { Music, type Scene } from './audio/music.js';

/** A música de batalha dura isto depois do último golpe acertado por perto. */
const FIGHT_SECONDS = 14;

/** Uma instância por página. Até o primeiro gesto e na aba oculta, eventos são descartados. */
export class Audio {
  private ctx?: AudioContext;
  private mixer?: Mixer;
  private music?: Music;
  private scene: Scene = 'menu';
  private nextScan = 0;
  private nextCall = 0;
  private nextThunder = 0;
  private nextCave = 0;
  private fightUntil = 0;
  private ambient = true;
  private musical = true;
  private x = 0; private y = 0; private z = 0;
  /** Avisa cada efeito ao alcance, mesmo com o volume zerado ou sem áudio no aparelho. */
  onHear: ((name: string, at?: { x: number; y: number; z: number }) => void) | null = null;

  constructor(settings: SettingsStore) {
    const unlock = () => {
      if (document.hidden || !window.AudioContext) return;
      if (!this.ctx) {
        const ctx = this.ctx = new AudioContext();
        const mixer = this.mixer = new Mixer(ctx, settings.values);
        settings.subscribe((key, values) => { if (key.startsWith('volume')) mixer.volumes(values); });
        const music = this.music = new Music((layers, at) => mixer.note(layers, at), (at,d) => mixer.fade(at,d));
        music.select(this.musical ? this.scene : null, ctx.currentTime);
        window.setInterval(() => { if (ctx.state === 'running' && !document.hidden) music.tick(ctx.currentTime); }, 150);
      }
      if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
    };
    for (const event of ['pointerdown','keydown','touchend','click']) window.addEventListener(event, unlock, true);
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) void this.ctx.suspend();
      else void this.ctx.resume().catch(() => {});
    });
    document.addEventListener('click', e => {
      if (e.target instanceof Element && e.target.closest('button:not(.slot):not(:disabled)')) this.play('click');
    }, true);
  }
  setMusic(enabled: boolean) {
    this.musical = enabled;
    this.music?.select(enabled ? this.scene : null, this.ctx!.currentTime);
  }
  setAmbient(enabled: boolean) { this.ambient = enabled; }
  /** Coordenadas em blocos; sem coordenadas toca no centro. Volume linear de 0 a 1. */
  play(name: string, x?: number, y?: number, z?: number, volume = 1) {
    if (document.hidden) return;
    if (x !== undefined && Math.hypot(x-this.x, y!-this.y, z!-this.z) >= 16) return;
    const s = sound(name);
    if (!s || (!this.ambient && s.bus === 'volumeAmbient')) return;
    this.onHear?.(name, x === undefined ? undefined : { x, y: y!, z: z! });
    if (name.startsWith('attack_') && name !== 'attack_weak') this.fightUntil = (this.ctx?.currentTime ?? 0) + FIGHT_SECONDS;
    if (this.ctx && this.ctx.state !== 'closed') this.mixer?.play(s,x,y,z,volume);
  }
  /** A cada quadro, depois da câmera. Ângulos em radianos. */
  setListener(x: number, y: number, z: number, yaw: number, pitch: number) {
    this.x = x; this.y = y; this.z = z;
    this.mixer?.listen(x,y,z,yaw,pitch);
  }
  /** Sem Mundo volta ao menu. A busca de fontes próximas usa o relógio do áudio. */
  surroundings(world?: Pick<ClientWorld, 'getBlock' | 'skyAt'>, entities?: Iterable<EntityView>, night = false, rain = false) {
    const now = this.ctx?.currentTime ?? 0;
    if (world && now < this.nextScan) return;
    const x = Math.floor(this.x), y = Math.floor(this.y), z = Math.floor(this.z);
    const sky = world?.skyAt(x,y,z) ?? 15;
    this.scene = !world ? 'menu' : isNetherX(x) ? 'nether' : sky < 5 && y < 50 ? 'cave' : night ? 'night' : 'day';
    if (world && now < this.fightUntil && this.music?.has('battle')) this.scene = 'battle';
    else if (!world) this.fightUntil = 0;
    if (this.musical) this.music?.select(this.scene, now);
    if (!this.ctx || !world || document.hidden) return;
    this.nextScan = now + .68;
    if (entities && now >= this.nextCall) {
      this.nextCall = now + 4 + Math.random() * 7;
      let chosen: EntityView | undefined, count = 0;
      for (const e of entities) {
        const p = e.group.position;
        if (sound(`mob_idle_${e.kind}`) && Math.hypot(p.x-x,p.y-y,p.z-z) < 14 && Math.random() < 1 / ++count) chosen = e;
      }
      if (chosen) {
        const p = chosen.group.position;
        this.play(`mob_idle_${chosen.kind}`, p.x,p.y,p.z,.68);
      }
    }
    if (!this.ambient) return;
    if (sky < 5 && y < 50 && !isNetherX(x) && now >= this.nextCave) {
      this.nextCave = now + 24 + Math.random() * 35;
      this.play('cave');
    }
    if (rain && sky >= 12 && !isNetherX(x)) {
      this.play('rain');
      if (now >= this.nextThunder) {
        if (this.nextThunder) this.play('thunder');
        this.nextThunder = now + 36 + Math.random() * 69;
      }
    } else this.nextThunder = 0;
    const nearest = new Map<string, { x: number; y: number; z: number; distance: number }>();
    for (let i=-4; i<=4; i++) for (let j=-3; j<=3; j++) for (let k=-4; k<=4; k++) {
      const id = world.getBlock(x+i,y+j,z+k);
      if (!id) continue;
      const name = id === B.FURNACE_LIT ? 'furnace' : id === B.PORTAL ? 'portal' : blockDef(id).fluid;
      if (!name) continue;
      const distance = i*i+j*j+k*k;
      if (distance < (nearest.get(name)?.distance ?? Infinity)) nearest.set(name, { x:x+i+.5,y:y+j+.5,z:z+k+.5,distance });
    }
    for (const [name,p] of nearest) {
      this.play(name,p.x,p.y,p.z,name === 'portal' ? .18 : .82);
      if (name === 'furnace' && Math.random() < .4) this.play('fire',p.x,p.y,p.z);
    }
  }
}
