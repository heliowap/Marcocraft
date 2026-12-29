import { expect, it } from 'vitest';
import { dayLightFactor, isDarkOutside, isNight, sunAngle } from '@marcocraft/shared';
import { runCommand } from '../packages/server/src/commands';
import { GameServer } from '../packages/server/src/server';

// Horários de https://minecraft.wiki/w/Daylight_cycle
it('o sol fica a pino ao meio-dia, embaixo à meia-noite, e some e aparece no horizonte', () => {
  expect(sunAngle(6000)).toBeCloseTo(Math.PI / 2);
  expect(sunAngle(18000)).toBeCloseTo(Math.PI * 1.5);
  expect(Math.cos(sunAngle(0))).toBeGreaterThan(0.9); // manhã no Leste
  expect(Math.cos(sunAngle(12000))).toBeLessThan(-0.9); // tarde no Oeste
  expect(Math.sin(sunAngle(12786))).toBeCloseTo(0, 2);
  expect(Math.sin(sunAngle(23216))).toBeCloseTo(0, 2);
});

it('a luz do céu é cheia o dia todo e mínima de 13670 a 22331', () => {
  for (const t of [0, 1000, 6000, 12040, 23961, 30000]) expect(dayLightFactor(t), String(t)).toBe(1);
  for (const t of [13670, 18000, 22331]) expect(dayLightFactor(t), String(t)).toBeCloseTo(0.12);
  expect(dayLightFactor(12855)).toBeCloseTo(0.56);
});

it('dorme-se de 12542 a 23459 e hostis surgem a céu aberto de 13188 a 22812', () => {
  expect([12541, 12542, 23459, 23460, 0].map(isNight)).toEqual([false, true, true, false, false]);
  expect([13187, 13188, 22812, 22813].map(isDarkOutside)).toEqual([false, true, true, false]);
});

it('/time set usa as horas do Java', () => {
  const server = new GameServer();
  const hour = (text: string) => { runCommand(server, { op: true, ws: { send() {} } } as never, `/time set ${text}`); return server.worldTime; };
  expect(hour('dia')).toBe(1000);
  expect(server.isDay()).toBe(true);
  expect(hour('noite')).toBe(13000);
  expect(server.isDay()).toBe(false);
  expect(['meio-dia', 'midnight', '25000'].map(hour)).toEqual([6000, 18000, 1000]);
  expect(hour('-5')).toBe(1000); // recusado: fica como estava
});
