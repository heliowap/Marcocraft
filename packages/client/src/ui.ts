// UI: HUD pixel-art, menus, inventários, chat, bússola, F3, livro de receitas.

import {
  Stack, isEmpty, itemDef, RECIPES,
  itemTile, B, MOB, ITEM, blockDef,
} from '@blocaria/shared';
import { portrait } from './entities.js';
import { aurora, dex, displayItem, guide, themeKey } from './aurora.js';
import { finishes, FINISH_RECIPE } from '@blocaria/shared';
import { CatalogView } from './catalog-view.js';
import { tileUrl } from './atlas.js';
import { NetClient, defaultServerAddress, resolveServerUrl } from './net.js';
import { fullscreenControl } from './fullscreen.js';
import { GM } from './player.js';
import { azimuthToCardinal, yawToAzimuth } from '@blocaria/shared';

export const INV_REGION = { INV: 0, HOTBAR: 1, CRAFT: 2, CONTAINER: 3, ARMOR: 4, RESULT: 5, OFFHAND: 6 } as const;

interface SlotDef { region: number; index: number }

const css = `
#ui { position: fixed; inset: 0; pointer-events: none; font-family: 'Courier New', monospace; user-select: none; }
#ui * { box-sizing: border-box; }
.pxfont { font-family: 'Courier New', monospace; font-weight: bold; text-shadow: 2px 2px 0 rgba(0,0,0,.6); }
#crosshair { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); font-size: 20px; color: rgba(255,255,255,.8); }
#hotbar { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); display: flex; gap: 2px; }
.slot { width: 46px; height: 46px; background: rgba(0,0,0,.45); border: 2px solid rgba(255,255,255,.25); position: relative; image-rendering: pixelated; }
.slot.sel { border-color: #fff; box-shadow: 0 0 6px rgba(255,255,255,.7); }
.slot img { width: 38px; height: 38px; margin: 2px; image-rendering: pixelated; }
.slot .cnt { position: absolute; right: 3px; bottom: 1px; color: #fff; font-size: 14px; font-weight: bold; text-shadow: 1px 1px 0 #000; }
.slot .dur { position: absolute; left: 3px; bottom: 1px; height: 3px; background: #4f4; }
#stats { position: absolute; bottom: 60px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 4px; }
#bars { display: flex; gap: 60px; }
#hearts, #foods { display: flex; gap: 1px; font-size: 18px; }
#hearts span { color: #e33; }
#foods span { color: #d93; }
#armorbar { display: flex; gap: 1px; font-size: 14px; color: #aac; }
#xpbar { width: 380px; height: 5px; background: rgba(0,0,0,.5); border: 1px solid #000; }
#xpfill { height: 100%; background: #7e2; }
#xplvl { position: absolute; top: -16px; left: 50%; transform: translateX(-50%); color: #7e2; font-size: 14px; }
#oxy { display: flex; gap: 2px; font-size: 14px; color: #7df; margin-top: 2px; }
#compass { position: absolute; top: 6px; left: 50%; transform: translateX(-50%); width: 420px; height: 30px; overflow: hidden; background: rgba(0,0,0,.35); border: 1px solid rgba(255,255,255,.2); }
#compassInner { position: absolute; top: 0; height: 100%; white-space: nowrap; }
.compm { position: absolute; top: 2px; font-size: 14px; color: #fff; transform: translateX(-50%); }
.compm.sub { font-size: 11px; top: 15px; color: #ccc; }
#azim { position: absolute; top: 38px; left: 50%; transform: translateX(-50%); font-size: 13px; color: #ffe; text-shadow: 1px 1px 0 #000; }
#itemname { position: absolute; bottom: 64px; left: 50%; transform: translateX(-50%); color: #fff; font-size: 15px; transition: opacity .3s; }
#chatlog { position: absolute; left: 8px; bottom: 10px; width: 460px; max-height: 220px; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; }
#chatlog div { color: #fff; font-size: 14px; text-shadow: 1px 1px 0 #000; margin-top: 2px; word-wrap: break-word; }
#chatcompose { position: absolute; left: 8px; bottom: 8px; width: 460px; display: flex; pointer-events: auto; }
#chatcompose[hidden], #chatcompose button { display: none; }
#chatinput { width: 100%; min-width: 0; padding: 6px; background: rgba(0,0,0,.75); border: 1px solid #666; color: #fff; font-family: monospace; }
#debug { position: absolute; left: 8px; top: 8px; color: #fff; font-size: 12px; text-shadow: 1px 1px 0 #000; background: rgba(0,0,0,.4); padding: 8px; display: none; white-space: pre; }
#playerlist { position: absolute; top: 50px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,.5); padding: 10px; display: none; min-width: 200px; }
#playerlist div { color: #fff; font-size: 14px; display: flex; justify-content: space-between; gap: 20px; }
.screen { position: absolute; inset: 0; background: rgba(10,10,20,.75); display: flex; align-items: center; justify-content: center; pointer-events: auto; flex-direction: column; }
.panel { background: #2b2b35; border: 3px solid #111; box-shadow: 0 0 0 2px #555 inset, 8px 8px 0 rgba(0,0,0,.4); padding: 18px; display: flex; flex-direction: column; gap: 10px; max-height: 90vh; overflow: auto; }
.panel h1 { color: #ffd75e; font-size: 26px; margin: 0; text-align: center; text-shadow: 2px 2px 0 #000; }
.panel h2 { color: #fff; font-size: 16px; margin: 4px 0; }
button.px { background: #4a4a55; color: #fff; border: 2px solid #222; box-shadow: 0 0 0 2px #777 inset, 0 3px 0 #222; padding: 9px 18px; font-family: monospace; font-weight: bold; font-size: 15px; cursor: pointer; }
button.px:hover { background: #5a5a68; }
button.px:active { transform: translateY(2px); box-shadow: 0 0 0 2px #777 inset; }
#start { width: min(360px, 94vw); }
#start label, .journal { color: #bdeee1; font-size: 14px; line-height: 1.5; }
#start select { width: 100%; margin-top: 4px; cursor: pointer; }
#start :focus-visible { outline: 2px solid #6debd5; outline-offset: 2px; }
.aurora { background: linear-gradient(155deg,#16213f 15%,#23625c 56%,#181832 90%); }
.aurora #start { background: #15243b; box-shadow: inset 0 0 0 2px #478583, 8px 8px #101726; }
.aurora #start button { background: #82efc5; color: #13293a; box-shadow: inset 0 0 0 2px #bfffe1, 0 3px #111; }
#start .mascot { align-self: center; margin: -4px auto; image-rendering: pixelated; }
.journal { max-width: 310px; }
.journal summary { cursor: pointer; font-weight: bold; color: #ffd75e; }
.journal-touch { display: none; }
.dex { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 6px; margin-top: 8px; }
.dex article { padding: 7px; font-size: 13px; color: white; text-align: center; }
.dex canvas { display: block; margin: 0 auto; image-rendering: pixelated; }
.dex small { display: block; color: #fff; }
select.px, input.px { background: #14141c; border: 2px solid #444; color: #fff; padding: 8px; font-family: monospace; font-size: 14px; }
.invgrid { display: grid; gap: 2px; }
.invrow { display: flex; gap: 2px; }
#uibig { display: none; }
.invscreen { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.55); pointer-events: auto; }
.invpanel { background: #c6c6c6; border: 3px solid #fff; box-shadow: 0 0 0 3px #555, 6px 6px 0 rgba(0,0,0,.4); padding: 12px; max-height: calc(100% - 24px); overflow: auto; }
.invpanel .slot { background: #8b8b8b; border: 2px solid; border-color: #373737 #fff #fff #373737; }
.invpanel .slot.sel { border-color: #153e38; box-shadow: inset 0 0 0 2px #a9ede3; }
.invpanel .slot[draggable="true"] { cursor: grab; }
.invpanel .slot.drag-target { outline: 2px solid #275c55; outline-offset: -2px; }
.invtitle { color: #333; font-size: 14px; font-weight: bold; margin-bottom: 6px; }
.invtop { display: flex; gap: 24px; }
.invleft { display: flex; flex-direction: column; gap: 8px; }
.invarmor { display: flex; flex-direction: column; gap: 2px; }
.invclose { position: sticky; top: 0; z-index: 2; padding-bottom: 6px; background: #c6c6c6; }
.invtools { display: flex; gap: 6px; justify-content: space-between; }
.invinspect[aria-pressed="true"] { background: #275c55; }
.invdetails { margin-top: 4px; padding: 5px 7px; color: #17171c; background: #e7e7e7; font-size: 13px; line-height: 1.25; overflow: auto; max-height: min(80px, 22dvh); }
.invtransfer { position: sticky; bottom: -1px; z-index: 1; margin-top: 8px; padding: 6px 0 2px; background: #c6c6c6; border-top: 1px solid #898989; }
.invtransfer .invtitle { margin-bottom: 4px; }
.invcursor { display: flex; align-items: center; gap: 6px; min-height: 24px; margin-bottom: 5px; font-size: 12px; color: #24262b; }
.invcursor.moving { padding: 2px 5px; background: #e0f0e9; color: #133a32; }
.invcursor img { width: 20px; height: 20px; image-rendering: pixelated; }
.invtransfer .invrow .slot { cursor: pointer; }
.creative-items { max-height: 260px; overflow-y: auto; min-height: 40px; }
.catalog-view { display: grid; gap: 6px; color: #262632; font-size: 13px; }
.catalog-nav { display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); gap: 4px; }
.catalog-nav > * { min-width: 0; }
.catalog-pager { display:flex; justify-content:space-between; align-items:center; gap:6px; }
.catalog-view .tab { min-width: 40px; min-height: 34px; }
.catalog-view .slot { cursor:pointer; }
.catalog-view .tab:disabled { opacity:.55; }
.workshop { max-width:430px; color:#222; }
.workshop summary { cursor:pointer; font-weight:bold; padding:9px 4px; }
.workshop button.px { width:100%; white-space:normal; padding:7px; }
.workshop button:disabled { opacity:.65; }
.recipes { display: flex; flex-wrap: wrap; gap: 4px; max-width: 250px; max-height: 380px; overflow-y: auto; }
.recipes .slot { width: 34px; height: 34px; }
.recipes .slot img { width: 28px; height: 28px; }
.recipes .slot:hover { border-color: #ff0; }
.tooltip { position: fixed; background: rgba(16,0,16,.92); border: 2px solid #6a2aa0; color: #fff; padding: 5px 8px; font-size: 12px; pointer-events: none; z-index: 99; white-space: pre; }
#vign { position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 120px rgba(0,0,0,.5); }
#dmgv { position: absolute; inset: 0; pointer-events: none; background: rgba(255,0,0,0); transition: background .1s; }
#waterfog { position: absolute; inset: 0; pointer-events: none; background: rgba(20,40,160,0); }
#deathtitle { color: #f55; font-size: 42px; text-shadow: 3px 3px 0 #000; }
.tabbar { display: flex; gap: 4px; flex-wrap: wrap; }
.tab { background: #999; border: 2px solid #555; padding: 4px 8px; cursor: pointer; font-size: 12px; }
.tab.active { background: #ddd; }
#mapview { image-rendering: pixelated; border: 2px solid #444; }
kbd { background: #333; border: 1px solid #666; padding: 1px 5px; font-size: 12px; }
@media (pointer: coarse), (any-pointer: coarse) {
  #hotbar { bottom: 6px; width: min(360px, calc(100% - 12px)); height: 36px; }
  #hotbar .slot { flex: 1 1 0; min-width: 0; height: 100%; touch-action: manipulation; }
  #hotbar .slot img { display: block; width: min(28px, calc(100% - 2px)); height: auto; margin: 2px auto 0; }
  #stats { bottom: 46px; width: min(360px, calc(100% - 12px)); gap: 2px; }
  #bars { gap: clamp(8px, 4vw, 24px); }
  #hearts, #foods { font-size: clamp(10px, 4vw, 16px); }
  #xpbar { width: 100%; }
  #itemname { bottom: 91px; max-width: calc(100% - 16px); text-align: center; }
  #compass { width: min(420px, calc(100% - 112px)); }
  #chatinput, input.px, select.px { font-size: 16px; min-height: 44px; }
  .screen, .invscreen { padding: max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left)); touch-action: pan-y; }
  .panel, .invpanel { max-width: 100%; max-height: 100%; min-height: 0; overflow: auto; overscroll-behavior: contain; }
  .panel { padding: 12px; gap: 8px; }
  .panel h1 { font-size: 22px; }
  .panel > * { flex-shrink: 0; }
  .panel input[type="range"] { width: min(28vw, 160px) !important; min-height: 28px; }
  .panel input.px, .panel select.px { min-width: 0; }
  .panel button.px, .invclose button { min-height: 44px; }
  .invpanel { width: min(460px, 100%); padding: 8px; --inv-slot: clamp(21px, calc((100vw - 56px) / 9), 40px); }
  .invtop { flex-direction: column; gap: 8px; }
  .invarmor { flex-direction: row; }
  .invpanel .slot { flex: 0 0 auto; width: var(--inv-slot); height: var(--inv-slot); }
  .invpanel .slot img { width: calc(100% - 4px); height: calc(100% - 4px); }
  .invpanel .slot .cnt, #hotbar .slot .cnt { font-size: 11px; }
  .recipes, .creative-items { max-width: 100%; max-height: min(180px, 36dvh); overflow-y: auto; }
  .tab { min-height: 32px; }
  .tooltip { display: none !important; }
  .journal-touch { display: block; }
  .journal-desktop { display: none; }
  .journal summary { min-height: 34px; }
}
@media (max-height: 400px) and (pointer: coarse), (max-height: 400px) and (any-pointer: coarse) {
  #start .mascot { width: 48px; height: 48px; }
}
`;

const CHAT_COLORS: Record<string, string> = {
  white: '#fff', yellow: '#ff5', red: '#f55', green: '#5f5', aqua: '#5ff', gray: '#aaa', gold: '#fa5', blue: '#59f',
};

export class UI {
  root: HTMLElement;
  els: Record<string, HTMLElement> = {};
  chatOpen = false;
  invOpen = false;
  containerOpen = false;
  debug = false;
  hudHidden = false;
  tabOpen = false;
  mapOpen = false;
  cursorEl: HTMLDivElement | null = null;
  inv: Stack[] = [];
  armor: Stack[] = [];
  offhand: Stack = { id: 0, count: 0 };
  cursor: Stack = { id: 0, count: 0 };
  craftGrid: Stack[] = [];
  craftResult: Stack = { id: 0, count: 0 };
  containerSlots: Stack[] = [];
  containerKind = -1;
  hotbarSlot = 0;
  private creative = new CatalogView();
  private workshop = new CatalogView();
  private workshopOpen = false;
  private finishId = 0;
  private inspecting = false;
  private inspectedText = '';
  furnaceState = { burn: 0, cook: 0, burnTotal: 1 };
  onSelectSlot?: (index: number) => void;
  onInvAction: ((region: number, slot: number, button: number) => void) | null = null;
  onChatSend: ((t: string) => void) | null = null;
  onOverlayClose: (() => void) | null = null;
  onRespawn: (() => void) | null = null;
  onRecipeClick: ((id: number) => void) | null = null;
  tooltipEl: HTMLDivElement;
  itemNameTimer = 0;
  playerList: { name: string; ping: number }[] = [];
  mapCanvas: HTMLCanvasElement;
  mapData = new Map<string, Uint8Array>();

  constructor(private net: NetClient) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    this.root = document.getElementById('ui')!;
    this.root.innerHTML = `
      <div id="vign"></div><div id="waterfog"></div><div id="dmgv"></div>
      <div id="crosshair">+</div>
      <div id="compass"><div id="compassInner"></div></div>
      <div id="azim"></div>
      <div id="itemname"></div>
      <div id="stats"><div id="bars"><div id="hearts"></div><div id="foods"></div></div>
        <div id="armorbar"></div><div id="xpbar"><div id="xpfill"></div><div id="xplvl"></div></div>
        <div id="oxy"></div></div>
      <div id="hotbar"></div>
      <div id="chatlog"></div>
      <form id="chatcompose" hidden>
        <input id="chatinput" aria-label="Mensagem" maxlength="256" enterkeyhint="send" />
        <button class="px" type="submit">Enviar</button>
        <button class="px" type="button" id="chatclose" aria-label="Fechar chat">×</button>
      </form>
      <div id="debug"></div>
      <div id="playerlist"></div>
      <div id="invroot"></div>
      <div id="menuroot"></div>
    `;
    for (const id of ['crosshair', 'compass', 'compassInner', 'azim', 'itemname', 'stats', 'hearts', 'foods', 'armorbar', 'xpbar', 'xpfill', 'xplvl', 'oxy', 'hotbar', 'chatlog', 'chatcompose', 'chatinput', 'chatclose', 'debug', 'playerlist', 'invroot', 'menuroot', 'dmgv', 'waterfog']) {
      this.els[id] = this.root.querySelector('#' + id)!;
    }
    // bússola: fita
    const marks: [string, number, boolean][] = [];
    const names: Record<number, string> = { 0: 'N', 45: 'NE', 90: 'L', 135: 'SE', 180: 'S', 225: 'SO', 270: 'O', 315: 'NO' };
    for (let rep = -1; rep <= 1; rep++) {
      for (let d = 0; d < 360; d += 15) {
        const dd = (d + rep * 360);
        marks.push([names[d] ?? `${d}°`, dd, names[d] !== undefined]);
      }
    }
    this.els.compassInner.innerHTML = marks.map(([t, d, big]) =>
      `<span class="compm ${big ? '' : 'sub'}" data-deg="${d}">${t}</span>`).join('');
    new ResizeObserver(() => { this.compassYaw = NaN; }).observe(this.els.compass);
    this.compassMarks = [...this.els.compassInner.querySelectorAll('.compm')] as HTMLElement[];

    // chat
    const ci = this.els.chatinput as HTMLInputElement;
    this.els.chatcompose.addEventListener('submit', e => {
      e.preventDefault();
      this.onChatSend?.(ci.value);
      this.closeChat();
    });
    this.els.chatclose.addEventListener('click', () => this.closeChat());
    ci.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') this.closeChat();
    });

    this.tooltipEl = document.createElement('div');
    this.tooltipEl.className = 'tooltip';
    this.tooltipEl.style.display = 'none';
    document.body.appendChild(this.tooltipEl);

    this.mapCanvas = document.createElement('canvas');
    this.mapCanvas.id = 'mapview';
    this.mapCanvas.width = 256; this.mapCanvas.height = 256;
    this.renderHotbar();
  }

  compassMarks: HTMLElement[] = [];

  // ---- HUD ----------------------------------------------------------------

  private compassYaw = NaN;
  updateCompass(yaw: number): void {
    if (this.compassYaw === yaw) return;
    this.compassYaw = yaw;
    const az = yawToAzimuth(yaw);
    const w = this.els.compass.clientWidth;
    const pxPerDeg = w / 90; // 90° visíveis
    if (w !== this._compassW) {
      // posições estáticas por grau; a faixa inteira é transladada por frame
      this._compassW = w;
      for (const m of this.compassMarks) m.style.left = `${Number(m.dataset.deg) * pxPerDeg}px`;
    }
    this.els.compassInner.style.transform = `translateX(${w / 2 - az * pxPerDeg}px)`;
    const azTxt = `${Math.round(az)}° ${azimuthToCardinal(az)}`;
    if (azTxt !== this._azTxt) { this._azTxt = azTxt; this.els.azim.textContent = azTxt; }
  }
  private _compassW = -1;
  private _azTxt = '';

  renderHotbar(): void {
    const hb = this.els.hotbar;
    hb.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const s = this.inv[27 + i];
      hb.appendChild(this.slotEl(INV_REGION.HOTBAR, i, s, i === this.hotbarSlot, () => this.onSelectSlot?.(i)));
    }
    const sel = this.inv[27 + this.hotbarSlot];
    if (sel && !isEmpty(sel)) {
      this.els.itemname.textContent = displayItem(sel.id);
      this.itemNameTimer = performance.now();
    }
  }

  private slotEl(region: number, index: number, s: Stack | undefined, sel = false, activate?: () => void, recipeText?: string): HTMLDivElement {
    const d = document.createElement('div');
    d.className = 'slot' + (sel ? ' sel' : '');
    d.dataset.region = String(region); d.dataset.index = String(index);
    let description = 'Slot vazio';
    if (s && !isEmpty(s)) {
      d.dataset.item = String(s.id);
      const img = document.createElement('img');
      img.src = tileUrl(itemTile(s.id));
      img.draggable = false;
      d.appendChild(img);
      if (s.count > 1) {
        const c = document.createElement('span');
        c.className = 'cnt'; c.textContent = String(s.count);
        d.appendChild(c);
      }
      const def = itemDef(s.id);
      const notes = [displayItem(s.id)];
      if (def?.durability) notes.push(`Durabilidade: ${s.durability ?? def.durability}/${def.durability}`);
      if (def?.food) notes.push(`+${def.food} fome`);
      if (def?.ranged) notes.push(`Usar para disparar · ${displayItem(def.ranged.ammo)} · Dano ${def.ranged.damage}`);
      if (def?.damage) notes.push(`Dano: ${def.damage}`);
      if (def?.armor) notes.push(`Armadura: +${def.armor}`);
      if (recipeText) notes.push(recipeText);
      description = notes.join('\n');
      d.setAttribute('aria-label', notes[0]);
      if (def?.durability && s.durability !== undefined && s.durability < def.durability) {
        const db = document.createElement('div');
        db.className = 'dur';
        db.style.width = `calc((100% - 6px) * ${s.durability / def.durability})`;
        d.appendChild(db);
      }
      d.addEventListener('mouseenter', () => {
        this.tooltipEl.style.display = 'block';
        this.tooltipEl.textContent = description;
      });
      d.addEventListener('mousemove', (e) => {
        this.tooltipEl.style.left = (e.clientX + 12) + 'px';
        this.tooltipEl.style.top = (e.clientY - 10) + 'px';
      });
      d.addEventListener('mouseleave', () => { this.tooltipEl.style.display = 'none'; });
    }
    d.addEventListener('click', e => {
      if (this.inspecting && d.closest('.invpanel')) {
        this.inspectedText = description.replaceAll('\n', ' · ');
        const details = this.els.invroot.querySelector('.invdetails');
        if (details) details.textContent = this.inspectedText;
      } else if (activate) activate();
      else this.onInvAction?.(region, index, e.shiftKey ? 2 : 0);
    });
    if (!activate) {
      d.addEventListener('mousedown', e => {
        if (e.button !== 2 || (this.inspecting && d.closest('.invpanel'))) return;
        e.preventDefault();
        this.onInvAction?.(region, index, 1);
      });
    }
    d.addEventListener('contextmenu', e => e.preventDefault());
    return d;
  }

  private _stats = { hp: -1, food: -1, sat: -1, xp: -1, lvl: -1, oxy: -1, armor: -1 };

  updateStats(hp: number, food: number, sat: number, xp: number, lvl: number, oxy: number, armor: number): void {
    const c = this._stats;
    if (c.hp !== hp) {
      c.hp = hp;
      const h = this.els.hearts;
      h.innerHTML = '';
      for (let i = 0; i < 10; i++) {
        const s = document.createElement('span');
        s.textContent = hp >= (i + 1) * 2 ? '♥' : hp > i * 2 ? '♡' : '🖤';
        s.style.color = hp > i * 2 ? '#e33' : '#555';
        h.appendChild(s);
      }
    }
    if (c.food !== food) {
      c.food = food;
      const f = this.els.foods;
      f.innerHTML = '';
      for (let i = 0; i < 10; i++) {
        const s = document.createElement('span');
        s.textContent = '◆';
        s.style.color = food > i * 2 ? '#d93' : '#555';
        f.appendChild(s);
      }
    }
    if (c.armor !== armor) {
      c.armor = armor;
      this.els.armorbar.innerHTML = armor > 0 ? `<span style="color:#9ad">${'▣'.repeat(Math.ceil(armor / 2))} ${armor}</span>` : '';
    }
    if (c.xp !== xp) { c.xp = xp; this.els.xpfill.style.width = `${Math.min(100, xp % 100)}%`; }
    if (c.lvl !== lvl) { c.lvl = lvl; this.els.xplvl.textContent = lvl > 0 ? String(lvl) : ''; }
    if (c.oxy !== oxy) {
      c.oxy = oxy;
      const o = this.els.oxy;
      o.innerHTML = '';
      if (oxy < 20) for (let i = 0; i < 10; i++) {
        const b = document.createElement('span');
        b.textContent = '●';
        b.style.color = oxy > i * 2 ? '#7df' : '#345';
        o.appendChild(b);
      }
    }
  }

  chat(text: string): void {
    const d = document.createElement('div');
    // tags <cor>
    let html = '', i = 0, cur = '#fff';
    while (i < text.length) {
      const m = text.slice(i).match(/^<(\w+)>/);
      if (m && CHAT_COLORS[m[1]]) { cur = CHAT_COLORS[m[1]]; i += m[0].length; continue; }
      const mc = text.slice(i).match(/^<\/(\w+)>/);
      if (mc) { cur = '#fff'; i += mc[0].length; continue; }
      const next = text.indexOf('<', i + 1);
      const end = next < 0 ? text.length : next;
      html += `<span style="color:${cur}">${text.slice(i, end).replace(/</g, '&lt;')}</span>`;
      i = end;
    }
    d.innerHTML = html;
    this.els.chatlog.appendChild(d);
    while (this.els.chatlog.children.length > 12) this.els.chatlog.firstChild!.remove();
    setTimeout(() => { if (!this.chatOpen && d.parentElement) d.style.opacity = '0'; }, 12000);
  }

  openChat(prefix = ''): void {
    this.chatOpen = true;
    const ci = this.els.chatinput as HTMLInputElement;
    this.els.chatcompose.hidden = false;
    this.root.classList.add('chat-open');
    ci.value = prefix;
    window.visualViewport?.addEventListener('resize', this.adjustChatForKeyboard);
    window.visualViewport?.addEventListener('scroll', this.adjustChatForKeyboard);
    this.adjustChatForKeyboard();
    ci.focus();
    for (const c of [...this.els.chatlog.children] as HTMLElement[]) c.style.opacity = '1';
  }
  closeChat(): void {
    this.chatOpen = false;
    this.els.chatcompose.hidden = true;
    this.els.chatinput.blur();
    this.root.classList.remove('chat-open');
    window.visualViewport?.removeEventListener('resize', this.adjustChatForKeyboard);
    window.visualViewport?.removeEventListener('scroll', this.adjustChatForKeyboard);
    this.root.style.removeProperty('--chat-keyboard');
    this.root.style.removeProperty('--chat-height');
    this.onOverlayClose?.();
  }

  private adjustChatForKeyboard = (): void => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    this.root.style.setProperty('--chat-keyboard', `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
    this.root.style.setProperty('--chat-height', `${viewport.height}px`);
  };

  // ---- inventário ----------------------------------------------------------

  openInventory(creative: boolean): void {
    this.invOpen = true;
    this.containerOpen = false;
    this.renderInvScreen(creative ? 'creative' : 'inv');
  }

  openContainer(kind: number, slots: Stack[]): void {
    this.invOpen = true;
    this.containerOpen = true;
    this.containerKind = kind;
    this.containerSlots = slots;
    this.renderInvScreen(kind === 0 ? 'chest' : kind === 1 ? 'furnace' : 'workbench');
  }

  closeInventory(): void {
    if (!this.invOpen) return;
    this.net.invClose();
    this.invOpen = false;
    this.workshopOpen = false;
    this.finishId = 0;
    this.inspecting = false;
    this.inspectedText = '';
    this.containerOpen = false;
    this.containerKind = -1;
    this.els.invroot.innerHTML = '';
    this.tooltipEl.style.display = 'none';
    this.onOverlayClose?.();
  }

  renderInvScreen(mode: 'inv' | 'creative' | 'chest' | 'furnace' | 'workbench'): void {
    const root = this.els.invroot;
    const panelScroll = root.querySelector('.invpanel')?.scrollTop ?? 0;
    const creativeScroll = root.querySelector('.creative-items')?.scrollTop ?? 0;
    root.innerHTML = '';
    const scr = document.createElement('div');
    scr.className = 'invscreen';
    scr.addEventListener('click', (e) => { if (e.target === scr) this.closeInventory(); });
    const p = document.createElement('div');
    p.className = 'invpanel';
    scr.appendChild(p);
    const closeRow = document.createElement('div');
    closeRow.className = 'invclose';
    const tools = document.createElement('div');
    tools.className = 'invtools';
    const inspect = document.createElement('button');
    inspect.type = 'button';
    inspect.className = 'px invinspect';
    inspect.textContent = 'Detalhes';
    const details = document.createElement('div');
    details.className = 'invdetails';
    details.setAttribute('role', 'status');
    const updateInspect = () => {
      inspect.setAttribute('aria-pressed', String(this.inspecting));
      details.hidden = !this.inspecting;
      details.textContent = this.inspectedText || 'Toque em um item ou em uma receita para ver os detalhes.';
    };
    inspect.addEventListener('click', () => {
      this.inspecting = !this.inspecting;
      this.inspectedText = '';
      updateInspect();
    });
    updateInspect();
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'px';
    close.textContent = 'Fechar';
    close.setAttribute('aria-label', 'Fechar inventário');
    close.addEventListener('click', () => this.closeInventory());
    tools.append(inspect, close);
    closeRow.append(tools, details);
    p.appendChild(closeRow);

    const grid = (slots: Stack[], region: number, cols: number, label?: string): HTMLDivElement => {
      const wrap = document.createElement('div');
      if (label) { const t = document.createElement('div'); t.className = 'invtitle'; t.textContent = label; wrap.appendChild(t); }
      const g = document.createElement('div');
      g.className = 'invgrid';
      for (let r = 0; r < Math.ceil(slots.length / cols); r++) {
        const row = document.createElement('div');
        row.className = 'invrow';
        for (let c = 0; c < cols && r * cols + c < slots.length; c++) {
          const i = r * cols + c;
          row.appendChild(this.slotEl(region, i, slots[i]));
        }
        g.appendChild(row);
      }
      wrap.appendChild(g);
      return wrap;
    };

    const topRow = document.createElement('div');
    topRow.className = 'invtop';
    p.appendChild(topRow);
    const leftCol = document.createElement('div');
    leftCol.className = 'invleft';
    topRow.appendChild(leftCol);

    if (mode === 'workbench' || mode === 'inv') {
      // grade de craft 2x2 (inv) ou 3x3 (workbench = container slots 0-8 + result)
      const w = document.createElement('div');
      w.style.display = 'flex'; w.style.alignItems = 'center'; w.style.gap = '16px';
      const g = document.createElement('div');
      g.className = 'invgrid';
      const n = mode === 'workbench' ? 9 : 4;
      const cols = mode === 'workbench' ? 3 : 2;
      const slots = mode === 'workbench' ? this.containerSlots.slice(0, 9) : this.craftGrid;
      const region = mode === 'workbench' ? INV_REGION.CONTAINER : INV_REGION.CRAFT;
      for (let r = 0; r < n / cols; r++) {
        const row = document.createElement('div');
        row.className = 'invrow';
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          row.appendChild(this.slotEl(region, i, slots[i] as Stack));
        }
        g.appendChild(row);
      }
      w.appendChild(g);
      const arrow = document.createElement('div');
      arrow.textContent = '→'; arrow.style.fontSize = '24px';
      w.appendChild(arrow);
      const resIdx = mode === 'workbench' ? 9 : 0;
      const res = mode === 'workbench' ? this.containerSlots[9] : this.craftResult;
      w.appendChild(this.slotEl(mode === 'workbench' ? INV_REGION.CONTAINER : INV_REGION.RESULT, resIdx, res));
      leftCol.appendChild(w);
      // livro de receitas
      leftCol.appendChild(this.recipeBook(mode === 'workbench' ? 3 : 2));
      if (mode === 'workbench') leftCol.append(this.finishPicker());
    } else if (mode === 'chest') {
      leftCol.appendChild(grid(this.containerSlots.slice(0, 27), INV_REGION.CONTAINER, 9, 'Baú'));
    } else if (mode === 'furnace') {
      const w = document.createElement('div');
      w.style.display = 'flex'; w.style.alignItems = 'center'; w.style.gap = '10px';
      w.appendChild(this.slotEl(INV_REGION.CONTAINER, 0, this.containerSlots[0])); // input
      w.appendChild(this.slotEl(INV_REGION.CONTAINER, 1, this.containerSlots[1])); // fuel
      const arrow = document.createElement('div');
      arrow.textContent = '🔥→';
      w.appendChild(arrow);
      w.appendChild(this.slotEl(INV_REGION.CONTAINER, 2, this.containerSlots[2])); // output
      leftCol.appendChild(w);
      const burn = document.createElement('div');
      burn.className = 'invtitle';
      burn.textContent = `Combustível ${Math.round(this.furnaceState.burn)}/${Math.round(this.furnaceState.burnTotal)}  Progresso ${Math.round(this.furnaceState.cook)}%`;
      leftCol.appendChild(burn);
    } else if (mode === 'creative') {
      leftCol.append(this.creative.render(false, id => this.slotEl(-1, id, { id, count: 1 }, false, () => {
        this.net.pickBlock(id);
      }), () => this.closeInventory()));
    }

    // inventário do jogador
    const invWrap = document.createElement('div');
    invWrap.style.marginTop = '10px';
    const main = this.inv.slice(0, 27);
    invWrap.appendChild(grid(main, INV_REGION.INV, 9, 'Inventário'));
    p.appendChild(invWrap);

    const transfer = document.createElement('div');
    transfer.className = 'invtransfer';
    const cursor = document.createElement('div');
    cursor.className = 'invcursor';
    cursor.setAttribute('role', 'status');
    if (isEmpty(this.cursor)) {
      cursor.textContent = 'Selecione uma pilha e escolha onde guardar.';
    } else {
      cursor.classList.add('moving');
      const icon = document.createElement('img');
      icon.src = tileUrl(itemTile(this.cursor.id));
      icon.alt = '';
      cursor.append(icon, `Movendo ${this.cursor.count} × ${displayItem(this.cursor.id)}`);
    }
    const hotbarTitle = document.createElement('div');
    hotbarTitle.className = 'invtitle';
    hotbarTitle.textContent = 'Barra rápida';
    const hbRow = document.createElement('div');
    hbRow.className = 'invrow';
    for (let i = 0; i < 9; i++) {
      const stack = this.inv[27 + i];
      const active = i === this.hotbarSlot;
      const cell = this.slotEl(INV_REGION.HOTBAR, i, stack, active);
      const item = isEmpty(stack) ? 'vazio' : displayItem(stack.id);
      cell.setAttribute('aria-label', `Barra rápida ${i + 1}, ${item}${active ? ', em uso' : ''}`);
      hbRow.appendChild(cell);
    }
    transfer.append(cursor, hotbarTitle, hbRow);
    p.appendChild(transfer);

    // armadura + offhand
    const armorCol = document.createElement('div');
    armorCol.className = 'invarmor';
    for (let i = 0; i < 4; i++) armorCol.appendChild(this.slotEl(INV_REGION.ARMOR, i, this.armor[i]));
    armorCol.appendChild(this.slotEl(INV_REGION.OFFHAND, 0, this.offhand));
    topRow.appendChild(armorCol);

    if (matchMedia('(any-pointer: fine)').matches && isEmpty(this.cursor)) {
      const cells = new Map<HTMLElement, SlotDef>();
      for (const cell of p.querySelectorAll<HTMLElement>('.slot[data-region][data-index]')) {
        const region = Number(cell.dataset.region), index = Number(cell.dataset.index);
        if (region < 0 || region === INV_REGION.RESULT ||
            (region === INV_REGION.CONTAINER && ((mode === 'workbench' && index === 9) || (mode === 'furnace' && index === 2)))) continue;
        cells.set(cell, { region, index });
        cell.draggable = Boolean(cell.dataset.item);
      }
      const target = (e: DragEvent) => (e.target as HTMLElement | null)?.closest<HTMLElement>('.slot');
      let source: HTMLElement | undefined;
      p.addEventListener('dragstart', e => {
        const cell = target(e);
        if (this.inspecting || !cell || !cells.has(cell) || !e.dataTransfer) { e.preventDefault(); return; }
        source = cell;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', 'slot');
      });
      p.addEventListener('dragover', e => {
        const cell = target(e);
        if (source && cell && cell !== source && cells.has(cell)) {
          e.preventDefault();
          cell.classList.add('drag-target');
          if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        }
      });
      p.addEventListener('dragleave', e => target(e)?.classList.remove('drag-target'));
      p.addEventListener('dragend', () => { source = undefined; p.querySelector('.drag-target')?.classList.remove('drag-target'); });
      p.addEventListener('drop', e => {
        const cell = target(e);
        const from = source && cells.get(source);
        const to = cell && cells.get(cell);
        if (!cell || !from || !to || cell === source) return;
        e.preventDefault();
        cell.classList.remove('drag-target');
        source = undefined;
        this.onInvAction?.(from.region, from.index, 0);
        this.onInvAction?.(to.region, to.index, 0);
      });
    }

    root.appendChild(scr);
    p.scrollTop = panelScroll;
    const creativeGrid = p.querySelector('.creative-items');
    if (creativeGrid) creativeGrid.scrollTop = creativeScroll;
  }

  private recipeBook(cols: number): HTMLElement {
    const w = document.createElement('div');
    const t = document.createElement('div');
    t.className = 'invtitle'; t.textContent = 'Livro de Receitas';
    w.appendChild(t);
    const list = document.createElement('div');
    list.className = 'recipes';
    const needsTable = cols === 3;
    for (const r of RECIPES) {
      if (r.needsTable === needsTable || (needsTable && !r.needsTable)) {
        const counts = new Map<number, number>();
        for (const id of r.pattern) if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
        const ingredients = [...counts].map(([id, count]) => `${count}× ${displayItem(id)}`).join(', ');
        const recipeText = `Produz ${r.resultCount} · Ingredientes: ${ingredients}`;
        const d = this.slotEl(-2, r.id, { id: r.result, count: r.resultCount }, false,
          () => this.onRecipeClick?.(r.id), recipeText);
        d.title = displayItem(r.result);
        list.appendChild(d);
      }
    }
    w.appendChild(list);
    return w;
  }

  private finishPicker(): HTMLElement {
    const panel = document.createElement('details');
    panel.className = 'workshop';
    const summary = document.createElement('summary');
    summary.textContent = 'Acabamentos de blocos';
    panel.append(summary);
    const show = () => {
      if (panel.childElementCount > 1) return;
      const make = document.createElement('button');
      make.type = 'button';
      make.className = 'px';
      const select = (id: number) => {
        this.finishId = id;
        const source = finishes.get(id)?.sourceId;
        const have = this.inv.some(s => s.id === source && s.count > 0);
        make.disabled = !have;
        make.textContent = source
          ? (have ? 'Criar ' : 'Falta material para ') + displayItem(id) + ' · 1× ' + displayItem(source)
          : 'Escolha um acabamento';
        for (const cell of panel.querySelectorAll<HTMLElement>('.slot')) {
          cell.classList.toggle('sel', Number(cell.dataset.item) === id);
        }
      };
      make.onclick = () => this.onRecipeClick?.(FINISH_RECIPE + this.finishId);
      const grid = this.workshop.render(true, id =>
        this.slotEl(-3, id, { id, count: 1 }, this.finishId === id, () => select(id),
          'Requer 1× ' + displayItem(finishes.get(id)!.sourceId)), () => this.closeInventory());
      panel.append(grid, make);
      select(this.finishId);
    };
    panel.open = this.workshopOpen;
    if (panel.open) show();
    panel.ontoggle = () => {
      if (!panel.isConnected) return;
      this.workshopOpen = panel.open;
      if (panel.open) show();
    };
    return panel;
  }

  // ---- menus ---------------------------------------------------------------

  showMainMenu(onJoin: (url: URL, name: string) => void): void {
    const root = this.els.menuroot;
    root.innerHTML = '';
    const scr = document.createElement('div');
    scr.className = 'screen';
    const p = document.createElement('div');
    p.className = 'panel';
    p.innerHTML = `<h1>BLOCÁRIA</h1><h2 style="text-align:center;color:#9ac">sandbox voxel multiplayer</h2>`;
    p.id = 'start';
    if (aurora) {
      scr.classList.add('aurora');
      const mascot = portrait(MOB.VUVU);
      mascot.className = 'mascot';
      mascot.setAttribute('aria-label', 'Pikachu');
      p.prepend(mascot);
      p.querySelector('h2')!.textContent = 'Pokémon · Expedição Aurora';
    }
    const theme = document.createElement('label');
    theme.innerHTML = 'Tema visual<select class="px"><option value="classic">Clássico</option><option value="aurora">Pokémon · Expedição Aurora</option></select>';
    const select = theme.querySelector('select')!;
    select.value = aurora ? 'aurora' : 'classic';
    const name = document.createElement('input');
    name.className = 'px';
    name.placeholder = 'Nome do jogador';
    name.value = localStorage.getItem('blocaria.name') ?? 'Jogador' + Math.floor(Math.random() * 999);
    const host = document.createElement('input');
    host.className = 'px';
    host.placeholder = 'Servidor (host:porta)';
    host.value = localStorage.getItem('blocaria.server') ?? defaultServerAddress(location);
    host.addEventListener('input', () => host.setCustomValidity(''));
    const btn = document.createElement('button');
    btn.className = 'px';
    btn.textContent = 'Entrar no jogo';
    btn.onclick = () => {
      let url: URL;
      try { url = resolveServerUrl(host.value, location); }
      catch (error) {
        host.setCustomValidity((error as Error).message);
        host.reportValidity();
        return;
      }
      localStorage.setItem('blocaria.name', name.value);
      localStorage.setItem('blocaria.server', host.value.trim());
      onJoin(url, name.value);
    };
    select.onchange = () => {
      localStorage.setItem(themeKey, select.value);
      localStorage.setItem('blocaria.name', name.value);
      localStorage.setItem('blocaria.server', host.value);
      location.reload(); // O atlas e as malhas são criados no início da página.
    };
    name.setAttribute('aria-label', name.placeholder);
    host.setAttribute('aria-label', host.placeholder);
    p.append(name, host, theme);
    if (guide) p.append(this.journal());
    p.append(btn, fullscreenControl());
    scr.appendChild(p);
    root.appendChild(scr);
    btn.focus({ preventScroll: true });
  }

  private journal(): HTMLElement {
    const details = document.createElement('details');
    details.className = 'journal';
    const summary = document.createElement('summary');
    summary.textContent = 'Pokédex · ' + guide!.progress;
    const desktop = document.createElement('p');
    desktop.className = 'journal-desktop';
    desktop.textContent = 'Mire na criatura e pressione G para registrar. Com a Pokébola na mão, clique com o botão direito na criatura para capturar ou no chão para soltar. Use R para montar ou desmontar.';
    const touch = document.createElement('p');
    touch.className = 'journal-touch';
    touch.textContent = 'Arraste a tela para mirar e toque em Registrar. Selecione a Pokébola na barra rápida e toque em Usar mirando na criatura para capturá-la, ou no chão para soltá-la. Perto de uma montaria, toque em Montar. Use Subir e Descer para voar e Sair para desmontar.';
    details.append(summary, desktop, touch);
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      const grid = document.createElement('div');
      grid.className = 'dex';
      for (const [kind, number, name, type, color] of dex) {
        const found = guide!.has(kind);
        const row = document.createElement('article');
        row.style.background = color;
        const caption = document.createElement('small');
        caption.textContent = '#' + String(number).padStart(3, '0') + ' · ' + type;
        const picture = portrait(kind);
        if (!found) picture.style.filter = 'brightness(0.22)';
        row.append(caption, picture, found ? '✓ ' + name : '???');
        grid.append(row);
      }
      details.append(grid);
    }, { once: true });
    return details;
  }

  showDeath(cause: string): void {
    const root = this.els.menuroot;
    const scr = document.createElement('div');
    scr.className = 'screen';
    const p = document.createElement('div');
    p.className = 'panel';
    p.innerHTML = `<h1 id="deathtitle">Você morreu!</h1><h2 style="text-align:center">${cause}</h2>`;
    const btn = document.createElement('button');
    btn.className = 'px'; btn.textContent = 'Renascer';
    btn.onclick = () => { scr.remove(); this.onRespawn?.(); };
    p.appendChild(btn);
    scr.appendChild(p);
    root.appendChild(scr);
  }

  modeControl(onMode: () => void): DocumentFragment {
    const controls = document.createDocumentFragment();
    const current = document.createElement('h2');
    current.id = 'currentMode';
    current.setAttribute('aria-live', 'polite');
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'switchMode';
    button.className = 'px';
    button.onclick = onMode;
    controls.append(current, button);
    return controls;
  }

  showPause(onOpt: () => void, onQuit: () => void, onMode: () => void, onResume: () => void, focusOptions = false): void {
    const root = this.els.menuroot;
    const scr = document.createElement('div');
    scr.className = 'screen';
    scr.id = 'pausescr';
    const p = document.createElement('div');
    p.className = 'panel';
    p.innerHTML = '<h1>Pausa</h1>';
    p.append(this.modeControl(onMode));
    const b1 = document.createElement('button'); b1.className = 'px'; b1.textContent = 'Voltar ao jogo';
    b1.onclick = () => { scr.remove(); onResume(); };
    const b2 = document.createElement('button'); b2.className = 'px'; b2.textContent = 'Opções';
    b2.onclick = () => { scr.remove(); onOpt(); };
    const b3 = document.createElement('button'); b3.className = 'px'; b3.textContent = 'Sair do mundo';
    b3.onclick = onQuit;
    if (guide) p.append(this.journal());
    p.append(b1, b2, fullscreenControl(), b3);
    scr.appendChild(p);
    root.appendChild(scr);
    (focusOptions ? b2 : b1).focus();
  }

  closeMenus(): void { this.els.menuroot.innerHTML = ''; }

  damageFlash(): void {
    this.els.dmgv.style.background = 'rgba(255,0,0,0.3)';
    setTimeout(() => this.els.dmgv.style.background = 'rgba(255,0,0,0)', 150);
  }

  setWaterFog(on: boolean): void {
    this.els.waterfog.style.background = on ? 'rgba(20,40,160,0.35)' : 'rgba(0,0,0,0)';
  }

  setLavaFog(on: boolean): void {
    if (on) this.els.waterfog.style.background = 'rgba(200,60,0,0.45)';
  }

  renderMap(world: { getBlock: (x: number, y: number, z: number) => number; biomeAt: (x: number, z: number) => number }, px: number, pz: number): void {
    const c = this.mapCanvas;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(256, 256);
    for (let dz = -128; dz < 128; dz++) {
      for (let dx = -128; dx < 128; dx++) {
        const wx = px + dx, wz = pz + dz;
        // encontra topo
        let y = 200;
        while (y > 40 && [0, 37, 38, 39, 40, 41, 42, 43, 44, 45].includes(world.getBlock(wx, y, wz))) y--;
        const id = world.getBlock(wx, y, wz);
        const def = blockDef(id);
        let r = 60, g = 90, b = 60;
        const tile = def?.tiles?.[0] ?? 0;
        const h = (tile * 2654435761) >>> 0;
        r = ((h >> 16) & 255); g = ((h >> 8) & 255); b = (h & 255);
        const shade = Math.max(0.4, Math.min(1, y / 80));
        const i = ((dz + 128) * 256 + (dx + 128)) * 4;
        img.data[i] = r * shade; img.data[i + 1] = g * shade; img.data[i + 2] = b * shade; img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // marcador do jogador
    ctx.fillStyle = '#f00';
    ctx.fillRect(126, 126, 4, 4);
  }
}
