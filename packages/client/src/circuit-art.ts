import { COLS, TILE } from './atlas-layout.js';

// Placas de ardósia com trilhas de cobre e um núcleo de cristal.
export function paintCircuit(ctx: CanvasRenderingContext2D): void {
  for (let tile = 1200; tile <= 1204; tile++) {
    ctx.save();
    ctx.translate(tile % COLS * TILE, Math.floor(tile / COLS) * TILE);
    const rect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    const active = tile === 1201 || tile === 1204;
    rect(0,0,16,16,'#222635');
    rect(1,1,14,14,'#495067');
    rect(2,2,12,12,'#313647');
    for (const x of [1,13]) for (const y of [1,13]) rect(x,y,2,2,'#b68b67');
    if (tile === 1202) {
      for (const i of [5,9]) {
        rect(0,i,16,2,'#ce7246');
        rect(i,0,2,16,'#ffa557');
      }
      rect(5,5,6,6,'#8a4233');
      rect(6,6,4,4,'#ffc576');
    } else if (tile < 1202) {
      rect(4,2,8,12,'#131822');
      rect(5,3,6,10,active ? '#38e2ac' : '#ad4834');
      rect(5,active ? 3 : 8,6,5,'#f5dec0');
      rect(5,active ? 6 : 11,6,2,'#ad8066');
    } else {
      rect(3,3,10,10,active ? '#ffb238' : '#705342');
      for (const x of [4,9]) for (const y of [4,9]) rect(x,y,3,3,active ? '#fff9ba' : '#b78358');
    }
    ctx.restore();
  }
}
