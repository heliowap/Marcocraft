// Comandos de operador do Blocária.

import type { GameServer } from './server.js';
import type { ServerPlayer } from './player.js';
import { GM } from './player.js';
import { makeEntity, makeItemDrop } from './entities.js';
import { ITEM, itemDef, mkStack, B, ITEMS, MOB, MOBS, DAY_LENGTH_TICKS, emptyStack, isEmpty } from '@blocaria/shared';

const USAGE = 'Uso: /gamemode /montar /desmontar /tp /time /weather /give /summon /kill /setspawn /seed /op /kick /ban /save';

export function runCommand(sv: GameServer, p: ServerPlayer, text: string): void {
  const parts = text.slice(1).trim().split(/\s+/);
  const cmd = (parts.shift() ?? '').toLowerCase();
  const needOp = (c: string) => {
    if (!p.op) { sv.sendChatTo(p, '<red>Sem permissão para /' + c + '</red>'); return true; }
    return false;
  };
  const say = (m: string) => sv.sendChatTo(p, `<gray>${m}</gray>`);

  const findPlayer = (n: string) => sv.playerByName(n);

  switch (cmd) {
    case 'montar': {
      const id = Number(parts[0]);
      if (parts.length !== 1 || !Number.isInteger(id) || id <= 0 || id > 0xffffffff) {
        say('Uso: /montar <id>');
        break;
      }
      say(sv.mountPlayer(p, id));
      break;
    }
    case 'desmontar': {
      say(sv.dismountPlayer(p) ? 'Você desmontou.' : 'Você não está montado.');
      break;
    }
    case 'gamemode': case 'gm': {
      const modeName = (parts[0] ?? '').toLowerCase();
      const ownMode = sv.cfg.allowSelfModeChange === true && parts.length === 1 &&
        ['criativo', 'sobrevivencia', 'sobrevivência', '0', '1'].includes(modeName);
      if (!ownMode && needOp(cmd)) return;
      const target = parts[1] ? findPlayer(parts[1]) : p;
      if (!target) { say('Jogador não encontrado.'); return; }
      const mode = modeName.startsWith('c') || modeName === '1' ? GM.CRIATIVO
        : modeName.startsWith('e') || modeName.startsWith('spec') || modeName === '2' ? GM.ESPECTADOR
        : GM.SOBREVIVENCIA;
      if (mode !== target.gamemode) {
        sv.dismountPlayer(target);
        target.fallStartY = undefined;
      }
      target.gamemode = mode;
      target.body.flying = target.mountId !== undefined || mode === GM.CRIATIVO;
      target.body.noClip = mode === GM.ESPECTADOR;
      say(`Modo de ${target.name}: ${['sobrevivência', 'criativo', 'espectador'][mode]}`);
      break;
    }
    case 'tp': case 'teleport': {
      if (needOp(cmd)) return;
      if (parts.length >= 3) {
        const x = parseFloat(parts[0]), y = parseFloat(parts[1]), z = parseFloat(parts[2]);
        if ([x, y, z].some(isNaN)) { say('Coordenadas inválidas.'); return; }
        sv.dismountPlayer(p);
        p.x = x; p.y = y; p.z = z;
        p.body.x = x; p.body.y = y; p.body.z = z;
        p.body.vx = p.body.vy = p.body.vz = 0;
        p.sentChunks.clear(); p.knownEntities.clear();
        say(`Teleportado para ${x} ${y} ${z}`);
      } else if (parts.length === 1) {
        const t = findPlayer(parts[0]);
        if (!t) { say('Jogador não encontrado.'); return; }
        sv.dismountPlayer(p);
        p.x = t.x; p.y = t.y; p.z = t.z;
        p.body.x = t.x; p.body.y = t.y; p.body.z = t.z;
        p.sentChunks.clear(); p.knownEntities.clear();
        say(`Teleportado para ${t.name}`);
      } else say('Uso: /tp <x> <y> <z> | /tp <jogador>');
      break;
    }
    case 'time': {
      if (needOp(cmd)) return;
      const v = parts[0] === 'set' ? parts[1] : parts[0];
      if (v === 'dia' || v === 'day') sv.worldTime = 1000;
      else if (v === 'noite' || v === 'night') sv.worldTime = 14000;
      else {
        const n = parseInt(v ?? '', 10);
        if (isNaN(n)) { say('Uso: /time set dia|noite|<ticks>'); return; }
        sv.worldTime = n % DAY_LENGTH_TICKS;
      }
      sv.broadcastWorldState();
      say(`Hora: ${sv.worldTime}`);
      break;
    }
    case 'weather': {
      if (needOp(cmd)) return;
      const v = (parts[0] ?? '').toLowerCase();
      sv.weather = v.startsWith('chuva') || v === 'rain' ? 1 : v.startsWith('neve') || v === 'snow' ? 2 : 0;
      sv.broadcastWorldState();
      say('Clima alterado.');
      break;
    }
    case 'give': {
      if (needOp(cmd)) return;
      const target = parts[0] && parts.length >= 2 ? findPlayer(parts[0]) : p;
      const itemName = parts.length >= 2 ? parts[1] : parts[0];
      const count = parseInt(parts.length >= 3 ? parts[2] : (parts[1] ?? '1'), 10) || 1;
      if (!target) { say('Jogador não encontrado.'); return; }
      const id = resolveItem(itemName);
      if (id === null) { say(`Item desconhecido: ${itemName}`); return; }
      const rest = sv.givePlayerItem(target.id, mkStack(id, count));
      if (rest.count > 0) sv.spawnEntity(makeItemDrop(target.x, target.y + 1, target.z, rest));
      say(`Dado ${count}x ${itemDef(id)?.desc ?? id} para ${target.name}`);
      break;
    }
    case 'summon': {
      if (needOp(cmd)) return;
      const name = (parts[0] ?? '').toLowerCase();
      const kind = resolveMob(name);
      if (kind === null) { say(`Mob desconhecido: ${name}`); return; }
      const dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw);
      const e = makeEntity(kind, p.x + dx * 3, p.y + 1, p.z + dz * 3);
      sv.spawnEntity(e);
      say('Criatura invocada.');
      break;
    }
    case 'kill': {
      if (needOp(cmd)) return;
      const t = parts[0] ? findPlayer(parts[0]) : p;
      if (t) { sv.damagePlayer(t, 9999, 'comando'); }
      else {
        for (const e of sv.ents.entities.values()) {
          const d = Math.hypot(e.x - p.x, e.z - p.z);
          if (d < 64 && e.def) sv.ents.damage(e, 9999, p.id);
        }
      }
      say('Feito.');
      break;
    }
    case 'setspawn': {
      if (needOp(cmd)) return;
      sv.spawn = { x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z) };
      sv.broadcastWorldState();
      say('Spawn do mundo definido.');
      break;
    }
    case 'seed': {
      say(`Seed: ${sv.cfg.seed}`);
      break;
    }
    case 'op': {
      if (needOp(cmd)) return;
      const t = findPlayer(parts[0] ?? '');
      if (!t) { say('Jogador não encontrado.'); return; }
      t.op = true;
      sv.ops.add(t.name.toLowerCase());
      say(`${t.name} agora é operador.`);
      break;
    }
    case 'kick': {
      if (needOp(cmd)) return;
      const t = findPlayer(parts[0] ?? '');
      if (!t) { say('Jogador não encontrado.'); return; }
      sv.kick(t, parts.slice(1).join(' ') || 'Expulso');
      break;
    }
    case 'ban': {
      if (needOp(cmd)) return;
      const t = findPlayer(parts[0] ?? '');
      const n = (parts[0] ?? '').toLowerCase();
      if (!n) return;
      sv.banned.add(n);
      if (t) sv.kick(t, 'Banido');
      say(`${n} banido.`);
      break;
    }
    case 'save': {
      if (needOp(cmd)) return;
      sv.saveAll();
      say('Mundo salvo.');
      break;
    }
    case 'clear': {
      if (needOp(cmd)) return;
      p.inventory = p.inventory.map(() => emptyStack());
      say('Inventário limpo.');
      break;
    }
    case 'heal': {
      if (needOp(cmd)) return;
      p.health = 20; p.hunger = 20;
      say('Curado.');
      break;
    }
    default:
      say(`Comando desconhecido. ${USAGE}`);
  }
}

function resolveItem(name: string): number | null {
  const n = name.toLowerCase();
  for (const it of ITEMS) {
    if (it && (it.name === n || it.desc?.toLowerCase() === n)) return it.id;
  }
  const num = parseInt(n, 10);
  if (!isNaN(num) && itemDef(num)) return num;
  return null;
}

function resolveMob(name: string): number | null {
  if (name === 'pikachu') return MOB.VUVU;
  if (name === 'charizard') return MOB.PIRRE;
  if (name === 'zekrom' || name === 'zekrum') return MOB.BRASILHA;
  const n = name.toLowerCase();
  for (const m of Object.values(MOBS)) {
    if (m.name.toLowerCase() === n) return m.kind;
  }
  return null;
}
