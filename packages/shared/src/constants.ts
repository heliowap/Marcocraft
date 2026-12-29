// Dimensões do mundo e constantes globais do Blocária.

export const CHUNK_X = 16;
export const CHUNK_Z = 16;
export const CHUNK_Y = 256;
export const SECTION_H = 16;
export const SECTIONS_PER_CHUNK = CHUNK_Y / SECTION_H; // 16
export const CHUNK_VOLUME = CHUNK_X * CHUNK_Z * CHUNK_Y;

export const SEA_LEVEL = 62;
export const LAVA_LAKE_MAX_Y = 11;
export const BEDROCK_Y = 0;

export const TICK_RATE = 20;
export const TICK_MS = 1000 / TICK_RATE;

/** Duração total do ciclo dia/noite: 20 minutos reais, em ticks. */
export const DAY_LENGTH_TICKS = 24000;
export const TICKS_PER_SECOND = 20;
/** Fração do ciclo em que é de dia (0..1). Ajustada para ~10 min de dia. */
export const DAY_FRACTION = 0.5;

export const DEFAULT_VIEW_DISTANCE = 8;
export const MAX_VIEW_DISTANCE = 12;
export const MIN_VIEW_DISTANCE = 3;

export const MAX_PLAYERS = 32;
export const INTERPOLATION_DELAY_MS = 100;
export const SNAPSHOT_RATE = 20; // Hz

export const REACH_DISTANCE = 5;
export const MAX_MESSAGE_LEN = 256;
export const CHAT_RATE_LIMIT = 4; // mensagens por janela
export const CHAT_RATE_WINDOW_MS = 4000;

export const PLAYER_WIDTH = 0.6;
export const PLAYER_HEIGHT = 1.8;
export const PLAYER_EYE = 1.62;
export const PLAYER_SNEAK_EYE = 1.27;
export const PLAYER_SNEAK_HEIGHT = 1.5;

export const GRAVITY = 27.0; // m/s²
export const TERMINAL_VELOCITY = 55.0;
export const JUMP_VELOCITY = 8.8;
export const WALK_SPEED = 4.317;
export const SPRINT_SPEED = 5.612;
export const SNEAK_SPEED = 1.31;
export const FLY_SPEED = 10.89;
export const FLY_SPRINT_SPEED = 21.6;
export const SWIM_SPEED = 2.4;
export const WATER_DRAG = 0.8;
export const STEP_HEIGHT = 0.6;

export const MAX_STACK = 64;
export const INV_SIZE = 36; // 27 principais + 9 hotbar
export const HOTBAR_SIZE = 9;
export const ARMOR_SLOTS = 4;
export const CRAFT2_SIZE = 4; // 2x2
export const CRAFT3_SIZE = 9; // 3x3
export const CHEST_SIZE = 27;
export const FURNACE_SIZE = 3; // input, fuel, output

export const MAX_HEALTH = 20;
export const MAX_HUNGER = 20;
export const MAX_SATURATION = 20;
export const OXYGEN_MAX = 300; // ticks submerso (~15 s)
export const OXYGEN_BAR_SECONDS = 15;

export const MOB_CAP_PER_CHUNK = 4;
export const MOB_DESPAWN_DIST = 128;
export const MOB_SPAWN_MIN_LIGHT = 7;
export const MOB_SPAWN_RADIUS_MIN = 24;
export const MOB_SPAWN_RADIUS_MAX = 80;

export const AUTOSAVE_INTERVAL_MS = 5 * 60 * 1000;

/** Origem em X da dimensão do Nether (mesmo espaço de mundo, offset fixo). */
export const NETHER_X = 1_000_000;
/** 1 bloco no Nether = 8 no mundo normal. */
export const NETHER_SCALE = 8;
export const NETHER_LAVA_Y = 27;
export const NETHER_CEIL = 118;
export const isNetherX = (wx: number): boolean => wx >= NETHER_X;

/** Versão do protocolo binário — cliente e servidor devem coincidir. */
export const PROTOCOL_VERSION = 2;

export const ATLAS_TILE = 16;
export const ATLAS_COLS = 16;

/** Convenção: -Z = Norte, +X = Leste. */
export const NORTH_DEG = 0;
export const EAST_DEG = 90;
export const SOUTH_DEG = 180;
export const WEST_DEG = 270;
