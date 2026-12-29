// Monta a interface dentro de #ui e guarda os itens do jogador. Cada parte é usada direto: ui.hud, ui.chat...

import type { Stack } from '@marcocraft/shared';
import type { PlayControls } from '../play-controls.js';
import type { SlotAction } from '../slot-actions.js';
import './font.css';
import './base.css';
import { createHud, type Hud } from './hud.js';
import { createCaptions, type Captions } from './captions.js';
import { createChat, type Chat } from './chat.js';
import { createContainers, type Containers, type ContainersDeps } from './containers.js';
import { createScreens, type ScreenDeps, type Screens } from './screens.js';
import { createSlots } from './slot.js';
import { installSprites } from './sprites.js';
import type { PlayerItems } from './items.js';

export interface UiDeps extends ScreenDeps {
  controls: PlayControls;
  /** Rede e entrada das Janelas. */
  windows: Omit<ContainersDeps, 'controls' | 'onItems'>;
  /** Slot da Barra rápida usado durante a partida. */
  onSlotAction(action: SlotAction): void;
  onChatSend(text: string): void;
}

const empty = (): Stack => ({ id: 0, count: 0 });

export class UI implements PlayerItems {
  // Itens do jogador, já com a previsão da Janela. Quem altera é `containers`.
  inv: Stack[] = [];
  armor: Stack[] = [];
  offhand = empty();
  cursor = empty();
  craftGrid: Stack[] = [];
  craftResult = empty();
  hotbarSlot = 0;
  /** Jogadores conectados, como na última lista do servidor. */
  playerNames: string[] = [];

  readonly root = document.getElementById('ui')!;
  readonly hud: Hud;
  readonly captions: Captions;
  readonly chat: Chat;
  readonly containers: Containers;
  readonly screens: Screens;
  /** Elementos com id criados na montagem. */
  readonly els: Record<string, HTMLElement> = {};

  constructor(deps: UiDeps) {
    installSprites();
    this.root.replaceChildren(); // Tira o aviso de abertura de index.html.
    const slots = createSlots(deps.onSlotAction);
    // A ordem de criação é a ordem de empilhamento na tela.
    this.hud = createHud(this.root, this, slots, deps.settings.values, deps.onSlotAction);
    this.captions = createCaptions(this.root, deps.settings);
    this.chat = createChat(this.root, deps.controls, deps.settings, deps.onChatSend, () => this.playerNames);
    this.root.insertAdjacentHTML('beforeend', '<div id="debug"></div><div id="invroot"></div><div id="menuroot"></div>');
    for (const el of this.root.querySelectorAll<HTMLElement>('[id]')) this.els[el.id] = el;
    this.containers = createContainers(this.els.invroot, this, {
      ...deps.windows, controls: deps.controls,
      onItems: items => { Object.assign(this, items); this.hud.refreshItems(); },
    });
    this.screens = createScreens(this.els.menuroot, deps);
  }

  /** Troca o slot ativo. Os itens chegam por `containers.confirmItems`. */
  selectSlot(slot: number): void {
    this.hotbarSlot = slot;
    this.hud.refreshItems();
    this.containers.refreshItems();
  }

  // Leitura para window.__marcocraft.ui, usada pelos testes.
  get containerSlots(): Stack[] { return this.containers.slots; }
  get invOpen(): boolean { return this.containers.isOpen; }
  get chatOpen(): boolean { return this.chat.isOpen; }
}
