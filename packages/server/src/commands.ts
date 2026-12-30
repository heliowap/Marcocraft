// Comandos de operador do Marcocraft.

import type { GameServer } from './server.js';
import type { ServerPlayer } from './player.js';
import { GM } from './player.js';
import { PEAK_Y, nearestColumn } from './habitat.js';
import { makeEntity, makeItemDrop } from './entities.js';
import {
  ITEM, itemDef, mkStack, B, ITEMS, MOB, MOBS, DAY_LENGTH_TICKS, NAMED_TIMES, SEA_LEVEL, emptyStack, isEmpty,
  isItemEligible, isMobEligible, resolveSpeciesKind, speciesByKind,
} from '@marcocraft/shared';

/** Ticks entre dois teletransportes de quem não é Operador: cada um pode gerar terreno novo. */
const TELEPORT_WAIT = 40;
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
      sv.notify(p, sv.mountPlayer(p, id));
      break;
    }
    case 'desmontar': {
      sv.notify(p, sv.dismountPlayer(p) ? 'Você desmontou.' : 'Você não está montado.');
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
      if (!sv.cfg.allowSelfTeleport && needOp(cmd)) return;
      if (!p.op && sv.tick < (p.teleportAt ?? 0)) { say('Espere um instante para se teletransportar de novo.'); return; }
      p.teleportAt = sv.tick + TELEPORT_WAIT;
      const from = { x: p.x, y: p.y, z: p.z };
      const go = (to: { x: number; y: number; z: number } | undefined, where: string) => {
        if (!to || !sv.teleportPlayer(p, to.x, to.y, to.z)) { say('Destino inválido ou sem espaço seguro.'); return; }
        p.cameFrom = from;
        say(`Teleportado para ${where}`);
      };
      const place = (parts[0] ?? '').toLowerCase();
      if (parts.length >= 3) go({ x: parseFloat(parts[0]), y: parseFloat(parts[1]), z: parseFloat(parts[2]) }, parts.slice(0, 3).join(' '));
      else if (parts.length !== 1) say('Uso: /tp <x> <y> <z> | /tp <jogador> | /tp inicio, cama, voltar, montanha ou mar');
      else if (place === 'inicio' || place === 'início') go(sv.spawn, 'o início');
      else if (place === 'cama') { if (p.bedX === undefined) say('Durma numa cama primeiro.'); else go(sv.respawnPosition(p), 'a sua cama'); }
      else if (place === 'voltar') { if (p.cameFrom) go(p.cameFrom, 'o lugar anterior'); else say('Ainda não há um lugar anterior.'); }
      else if (place === 'montanha') go(nearestColumn(sv.world, p, h => h >= PEAK_Y + 6), 'a montanha');
      else if (place === 'mar') go(nearestColumn(sv.world, p, h => h <= SEA_LEVEL - 14), 'o mar');
      else {
        const t = findPlayer(parts[0]);
        if (!t) { say('Jogador não encontrado.'); return; }
        go(t, t.name);
      }
      break;
    }
    case 'time': {
      if (needOp(cmd)) return;
      const v = parts[0] === 'set' ? parts[1] : parts[0];
      const name = { day: 'dia', noon: 'meio-dia', night: 'noite', midnight: 'meia-noite' }[v ?? ''] ?? v ?? '';
      const n = NAMED_TIMES[name] ?? parseInt(name, 10);
      if (!(n >= 0)) { say('Uso: /time set dia|meio-dia|noite|meia-noite|<ticks>'); return; }
      sv.worldTime = n % DAY_LENGTH_TICKS;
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
      if (!isItemEligible(id, sv.worldTheme)) {
        say('Este item só existe em mundo de tema Pokémon.');
        return;
      }
      const rest = sv.givePlayerItem(target.id, mkStack(id, count));
      if (rest.count > 0) sv.spawnEntity(makeItemDrop(target.x, target.y + 1, target.z, rest));
      say(`Dado ${count}x ${itemDef(id)?.desc ?? id} para ${target.name}`);
      break;
    }
    case 'summon': {
      if (needOp(cmd)) return;
      const name = parts.join(' ').toLowerCase();
      const kind = resolveMob(name);
      if (kind === null) { say(`Mob desconhecido: ${name}`); return; }
      if (!isMobEligible(kind, sv.worldTheme)) {
        const species = speciesByKind(kind);
        say(species ? `${species.name} só existe em mundo de tema Pokémon.` : 'Esta criatura não existe neste mundo.');
        return;
      }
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
      say(sv.trySave() ? 'Mundo salvo.' : 'Falha ao salvar. Veja o registro do servidor.');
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
  if (name === 'zekrum') return MOB.BRASILHA;
  const fromCatalog = resolveSpeciesKind(name);
  if (fromCatalog !== undefined) return fromCatalog;
  const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const n = plain(name);
  for (const m of Object.values(MOBS)) {
    if (m && !speciesByKind(m.kind) && plain(m.name) === n) return m.kind;
  }
  return null;
}
