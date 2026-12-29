import { expect, it } from 'vitest';
import { B, blockDef, CATALOG_BLOCKS, makeFinish, mkStack, emptyStack, maxStack } from '@marcocraft/shared';
import { refreshCircuit } from '../packages/server/src/circuit';

it('propaga até oito ligações e desliga ao remover um condutor', () => {
  const line: number[] = [B.SWITCH_ON, ...Array(7).fill(B.CONDUCTOR), B.LAMP];
  const refresh = (x: number) => refreshCircuit({x,y:12,z:0},
    (bx,y,z) => y === 12 && z === 0 ? line[bx] ?? 0 : 0, (bx,_y,_z,id) => { line[bx] = id; });
  refresh(0);
  expect(line[8]).toBe(B.LAMP_ON);
  expect(blockDef(line[8]).light).toBe(15);
  line[4] = B.AIR;
  refresh(4);
  expect(line[8]).toBe(B.LAMP);
  line[4] = B.CONDUCTOR;
  line.splice(1,0,B.CONDUCTOR);
  refresh(0);
  expect(line[9]).toBe(B.LAMP);
});

it('preserva a alimentação de outra fonte até desligar os dois interruptores', () => {
  const line: number[] = [B.SWITCH, B.CONDUCTOR, B.LAMP_ON, B.CONDUCTOR, B.SWITCH_ON];
  const refresh = (x:number) => refreshCircuit({x,y:64,z:0},
    (bx,y,z) => y === 64 && z === 0 ? line[bx] ?? 0 : 0, (bx,_y,_z,id) => { line[bx] = id; });
  refresh(0);
  expect(line[2]).toBe(B.LAMP_ON);
  line[4] = B.SWITCH;
  refresh(4);
  expect(line[2]).toBe(B.LAMP);
});

it('converte exatamente um material por acabamento sem descartar pilhas', () => {
  for (const {id,sourceId} of CATALOG_BLOCKS) {
    const base = mkStack(sourceId,2);
    expect(makeFinish([base], id)).toBeUndefined();
    expect(base.count).toBe(2);
    expect(makeFinish([base,emptyStack()],id)).toEqual([mkStack(sourceId),mkStack(id)]);
    expect(makeFinish([mkStack(sourceId)],id)).toEqual([mkStack(id)]);
    expect(makeFinish([base,mkStack(id, maxStack(id))],id)).toBeUndefined();
  }
  expect(makeFinish([mkStack(B.STONE)], B.LAMP_ON)).toBeUndefined();
});

it('mira atravessa a parte vazia de uma laje e detecta a face a meia altura', async () => {
  const {raycast} = await import('@marcocraft/shared');
  const box = blockDef(B.SLAB_STONE).shape!.boxes;
  const get = (x:number, y:number) => y === 0 && (x === 1 ? box : x === 2);
  expect(raycast(.5,.75,.5,1,0,0,5,get)?.x).toBe(2);
  expect(raycast(.5,.25,.5,1,0,0,5,get)?.x).toBe(1);
  expect(raycast(1.5,2.5,.5,0,-1,0,5,get)).toMatchObject({ny:1,dist:2});
});
