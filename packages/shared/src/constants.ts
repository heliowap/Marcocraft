// Dimensões do mundo e constantes globais do Marcocraft.

export const CHUNK_X = 16;
export const CHUNK_Z = 16;
export const CHUNK_Y = 256;
export const CHUNK_VOLUME = CHUNK_X * CHUNK_Z * CHUNK_Y;

export const SEA_LEVEL = 62;
export const LAVA_LAKE_MAX_Y = 11;
export const BEDROCK_Y = 0;

export const TICK_RATE = 20;
export const TICK_MS = 1000 / TICK_RATE;

/** Duração total do ciclo dia/noite: 20 minutos reais, em ticks. */
export const DAY_LENGTH_TICKS = 24000;

export const DEFAULT_VIEW_DISTANCE = 8;
export const MAX_VIEW_DISTANCE = 12;

export const MAX_PLAYERS = 32;

/** Maior Alcance de bloco. Para agir, use `reach`, que depende do Modo de jogo. */
export const REACH_DISTANCE = 5;
export const MAX_MESSAGE_LEN = 256;
export const CHAT_RATE_LIMIT = 4; // mensagens por janela
export const CHAT_RATE_WINDOW_MS = 4000;

// Caixa por pose: minecraft.wiki/w/Player (infobox) e /Sneaking#Effects. Olho nadando: sem fonte.
export const PLAYER_WIDTH = 0.6;
export const PLAYER_HEIGHT = 1.8;
export const PLAYER_EYE = 1.62;
export const PLAYER_SNEAK_EYE = 1.27;
export const PLAYER_SNEAK_HEIGHT = 1.5;
export const PLAYER_SWIM_HEIGHT = 0.6;
export const PLAYER_SWIM_EYE = 0.4;

// Movimento do jogador. Aceleração e impulso em blocos/tick; valores finais em blocos/s.
// minecraft.wiki/w/Player#Movement_speed, /Walking#Speed, /Sprinting#Usage, /Swimming, /Flying#Speed e /Attribute.
// A wiki dá a velocidade final de água, lava, gelo e escada; os coeficientes abaixo a reproduzem.
export const MOVE_SPEED = 0.1;
export const SPRINT_BOOST = 1.3;
export const SNEAK_FACTOR = 0.3;
/** Comando reduzido com item em uso. Sem fonte na wiki baixada. */
export const USE_FACTOR = 0.2;
export const AIR_ACCEL = 0.02;
export const FLUID_ACCEL = 0.02;
export const AIR_FRICTION = 0.91;
export const GROUND_SLIP = 0.6;
export const PLAYER_GRAVITY = 0.08;
export const JUMP_STRENGTH = 0.42;
/** Empurrão do pulo correndo; com ele a média chega aos 7,127 m/s de /Sprinting#Usage. */
export const SPRINT_JUMP_PUSH = 0.2;
/** Meio segundo entre pulos com a tecla segurada: /Jumping#History (Beta 1.9 Prerelease 2). */
export const JUMP_DELAY_TICKS = 10;
export const CLIMB_LIMIT = 0.15;
export const CLIMB_RISE = 0.2;
export const FLUID_LIFT = 0.04;
export const FLUID_JUMP_DEPTH = 0.4;
export const FLY_SPEED = 10.92;
export const FLY_SPRINT_SPEED = 21.6;
/** Impulso vertical do voo, em blocos/tick. Sem fonte. */
export const FLY_LIFT = 0.15;

// Voo da Montaria: aceleração e arrasto próprios, separados do jogador no Criativo. Sem fonte.
/** Velocidade de cruzeiro, em blocos/s. */
export const MOUNT_SPEED = 12.5;
/** Aceleração horizontal e vertical, em blocos/s². */
export const MOUNT_ACCEL = 18;
/** Arrasto horizontal ao soltar as teclas, em 1/s. */
export const MOUNT_DRAG = 6;
/** Limite de subida e descida, em blocos/s. */
export const MOUNT_LIFT_SPEED = 7.5;
/** Aceleração vertical até o limite, em blocos/s². */
export const MOUNT_LIFT_ACCEL = 24;
export const SPRINT_HUNGER = 7;
/** 8 graus: /Sprinting#Usage. */
export const MINOR_COLLISION_ANGLE = 8 * Math.PI / 180;
export const STEP_HEIGHT = 0.6;
/** Subida automática de um bloco, diferença intencional (S-10). */
export const AUTO_STEP_HEIGHT = 1;

// Criaturas, itens e esferas de XP (valores do jogo).
export const GRAVITY = 27.0; // m/s²
export const TERMINAL_VELOCITY = 55.0;

export const MAX_STACK = 64;
export const INV_SIZE = 36; // 27 principais + 9 hotbar
export const HOTBAR_SIZE = 9;
export const ARMOR_SLOTS = 4;
export const CRAFT2_SIZE = 4; // 2x2

export const MAX_HEALTH = 20;
export const MAX_HUNGER = 20;
export const OXYGEN_MAX = 300; // ticks submerso (~15 s)

export const MOB_DESPAWN_DIST = 128;
export const MOB_SPAWN_MIN_LIGHT = 7;

export const AUTOSAVE_INTERVAL_MS = 5 * 60 * 1000;

/** Origem em X da dimensão do Nether (mesmo espaço de mundo, offset fixo). */
export const NETHER_X = 1_000_000;
/** 1 bloco no Nether = 8 no mundo normal. */
export const NETHER_SCALE = 8;
export const NETHER_LAVA_Y = 27;
export const NETHER_CEIL = 118;
export const isNetherX = (wx: number): boolean => wx >= NETHER_X;

/**
 * Versão do protocolo binário — cliente e servidor devem coincidir.
 * v2: opcodes 0x09/0x11 aposentados. v3: `kind` em u16 e byte de tema no INIT
 * (nunca publicada com versão própria — erro corrigido na v4).
 * v4: primeira versão com `kind` u16 e byte de tema no INIT. Qualquer mudança
 * de formato exige nova versão; tests/protocol.test.ts fixa os bytes exatos.
 */
export const PROTOCOL_VERSION = 4;
