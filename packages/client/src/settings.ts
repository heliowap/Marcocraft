// Preferências do jogador: um valor sempre válido por chave, gravado a cada mudança.

import type { SafeStorage } from './storage.js';

export interface Settings {
  /** Distância de renderização, em chunks. */
  viewDist: number;
  /** Campo de visão vertical, em graus. */
  fov: number;
  /** Multiplicador da sensibilidade do mouse. */
  sens: number;
  /** Iluminação suave: oclusão nos cantos dos blocos. */
  ao: boolean;
  clouds: boolean;
  particles: boolean;
  invertY: boolean;
  /** Quanto a corrida e o voo alteram o campo de visão, de 0 a 1. */
  fovEffects: number;
  /** Balanço da câmera ao andar. */
  viewBobbing: boolean;
  /** Inclinação da câmera ao levar dano, de 0 a 1. */
  damageTilt: number;
  /** Bordas da tela escurecidas no escuro. */
  vignette: boolean;
  /** Escala da interface: 0 = automática; de 1 em diante, px CSS por px de GUI. */
  guiScale: number;
  /** Brilho do terreno: 0 = escuro, 0,5 = padrão, 1 = claro. */
  brightness: number;
  /** Desfoque do mundo atrás dos menus: 0 a 10. */
  menuBlur: number;
  /** Giro do panorama no menu inicial: 0 para, 1 é a velocidade normal. */
  panoramaSpeed: number;
  /** Esconde a frase amarela do menu inicial. */
  hideSplash: boolean;
  /** Toque: `toque` age no ponto tocado; `mira` usa a mira central e os botões Atacar e Usar. */
  touchScheme: 'toque' | 'mira';
  /** Toque: empurrar o joystick até o fim para a frente corre. Desligado, aparece o botão de correr. */
  joystickSprint: boolean;
  /** Toque: botão que alterna as três câmeras. */
  perspectiveButton: boolean;
  /** Tamanho e opacidade dos controles de toque, como multiplicadores. */
  touchSize: number;
  touchOpacity: number;
  /** Legendas dos sons próximos, no canto da tela. */
  captions: boolean;
  volumeMaster: number;
  volumeMusic: number;
  volumeBlocks: number;
  volumeMobs: number;
  volumePlayer: number;
  volumeAmbient: number;
  volumeUi: number;
  /** Chat mostrado; desligado, só aparece enquanto o campo está aberto. */
  chatVisible: boolean;
  /** Opacidade do texto e do fundo das linhas, de 0 a 1. */
  chatOpacity: number;
  chatBackground: number;
  /** Tamanho do chat em relação ao HUD. */
  chatScale: number;
  /** Largura e alturas máximas, em px de GUI; `Focused` vale com o campo aberto. */
  chatWidth: number;
  chatHeightFocused: number;
  chatHeightUnfocused: number;
  /** Espaço extra entre linhas, em frações da linha. */
  chatLineSpacing: number;
}

const DEFAULTS: Settings = {
  viewDist: 8, fov: 70, sens: 1, ao: true, clouds: true, particles: true,
  invertY: false, guiScale: 0,
  fovEffects: 1, viewBobbing: true, damageTilt: 1, vignette: true,
  brightness: 0.5, menuBlur: 5, panoramaSpeed: 1, hideSplash: false,
  touchScheme: 'toque', joystickSprint: true, perspectiveButton: false, touchSize: 1, touchOpacity: 1,
  captions: false,
  volumeMaster: 0.8, volumeMusic: 0.22, volumeBlocks: 1, volumeMobs: 0.85, volumePlayer: 1, volumeAmbient: 0.6, volumeUi: 0.75,
  chatVisible: true, chatOpacity: 1, chatBackground: 0.5, chatScale: 1,
  chatWidth: 320, chatHeightFocused: 180, chatHeightUnfocused: 90, chatLineSpacing: 0,
};

/** Limites aceitos para as preferências numéricas. Use-os também nos controles deslizantes. */
export const SETTING_LIMITS = {
  volumeMaster: { min: 0, max: 1, step: 0.01 },
  volumeMusic: { min: 0, max: 1, step: 0.01 },
  volumeBlocks: { min: 0, max: 1, step: 0.01 },
  volumeMobs: { min: 0, max: 1, step: 0.01 },
  volumePlayer: { min: 0, max: 1, step: 0.01 },
  volumeAmbient: { min: 0, max: 1, step: 0.01 },
  volumeUi: { min: 0, max: 1, step: 0.01 },
  viewDist: { min: 2, max: 12, step: 1 },
  fov: { min: 30, max: 110, step: 1 },
  sens: { min: 0.1, max: 2, step: 0.01 },
  brightness: { min: 0, max: 1, step: 0.01 },
  menuBlur: { min: 0, max: 10, step: 1 },
  panoramaSpeed: { min: 0, max: 1, step: 0.01 },
  guiScale: { min: 0, max: 16, step: 1 },
  // Padrões do Java (minecraft.wiki/w/Options#Chat_Settings); os limites não têm fonte.
  chatOpacity: { min: 0.1, max: 1, step: 0.01 },
  chatBackground: { min: 0, max: 1, step: 0.01 },
  chatScale: { min: 0.25, max: 1, step: 0.01 },
  chatWidth: { min: 40, max: 320, step: 1 },
  chatHeightFocused: { min: 20, max: 180, step: 1 },
  chatHeightUnfocused: { min: 20, max: 180, step: 1 },
  chatLineSpacing: { min: 0, max: 1, step: 0.01 },
  fovEffects: { min: 0, max: 1, step: 0.01 },
  damageTilt: { min: 0, max: 1, step: 0.01 },
  touchSize: { min: 0.7, max: 1.3, step: 0.05 },
  touchOpacity: { min: 0.2, max: 1, step: 0.05 },
} as const;

/** Valores aceitos para as preferências de escolha. */
const CHOICES = { touchScheme: ['toque', 'mira'] } as const;

const STORAGE_KEY = 'marcocraft.settings';

type Key = keyof Settings;
type Listener = (key: Key, values: Readonly<Settings>) => void;

export interface SettingsStore {
  /** Objeto vivo: leia sempre dele, sem copiar. Para alterar, use `set`. */
  readonly values: Readonly<Settings>;
  /** Ajusta aos limites, grava e avisa os assinantes. Sem mudança de valor, não avisa. */
  set<K extends Key>(key: K, value: Settings[K]): void;
  /** Avisa a partir da próxima mudança; o valor atual está em `values`. Devolve o cancelamento. */
  subscribe(listener: Listener): () => void;
}

/** O valor aceito para a chave, ou undefined quando o tipo não serve. */
function accept(key: Key, value: unknown): Settings[Key] | undefined {
  const options = CHOICES[key as keyof typeof CHOICES];
  if (options) return (options as readonly unknown[]).includes(value) ? value as Settings[Key] : undefined;
  if (typeof DEFAULTS[key] === 'boolean') return typeof value === 'boolean' ? value : undefined;
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  const { min, max } = SETTING_LIMITS[key as keyof typeof SETTING_LIMITS];
  const fit = Math.max(min, Math.min(max, value));
  return key === 'guiScale' ? Math.round(fit) : fit;
}

function acceptAll(source: unknown): Partial<Settings> {
  if (typeof source !== 'object' || source === null) return {};
  const entries = (Object.keys(DEFAULTS) as Key[])
    .map(key => [key, accept(key, (source as Record<string, unknown>)[key])])
    .filter(([, value]) => value !== undefined);
  return Object.fromEntries(entries) as Partial<Settings>;
}

/**
 * Carrega as preferências. Valor ausente, de outro tipo ou JSON inválido cai no padrão daquela chave.
 * `defaults` troca o padrão conforme o aparelho. `session` vale só nesta página
 * (parâmetro da URL) e não é gravado, a menos que o jogador altere a mesma chave.
 */
export function createSettings(
  storage: Pick<SafeStorage, 'getItem' | 'setItem'>,
  { defaults, session }: { defaults?: Partial<Settings>; session?: Partial<Settings> } = {},
): SettingsStore {
  let stored: unknown;
  try { stored = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}'); } catch { /* Usa os padrões. */ }
  const saved: Settings = { ...DEFAULTS, ...acceptAll(defaults), ...acceptAll(stored) };
  const values: Settings = { ...saved, ...acceptAll(session) };
  const listeners = new Set<Listener>();

  return {
    values,
    set(key, value) {
      const next = accept(key, value);
      if (next === undefined) return;
      const changed = values[key] !== next;
      Object.assign(values, { [key]: next });
      Object.assign(saved, { [key]: next });
      storage.setItem(STORAGE_KEY, JSON.stringify(saved));
      if (changed) for (const listener of [...listeners]) listener(key, values);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}
