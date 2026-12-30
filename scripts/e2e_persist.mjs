// Verifica persistência após restart: bloco de ouro em MARKER e posição do jogador.
import WebSocket from 'ws';
import { inflate } from 'pako';
import { PROTOCOL_VERSION } from '../packages/shared/src/constants.ts';
const MK = process.argv[2] || '15,53,12';
class Wr{constructor(){this.b=[]}u8(v){this.b.push(v&255);return this}u16(v){this.b.push(v&255,v>>8&255);return this}i32(v){this.b.push(v&255,v>>8&255,v>>16&255,v>>>24&255);return this}u32(v){return this.i32(v>>>0)}f32(v){const a=new DataView(new ArrayBuffer(4));a.setFloat32(0,v,true);for(let i=0;i<4;i++)this.b.push(a.getUint8(i));return this}str(s){const x=new TextEncoder().encode(s);this.u16(x.length);for(const c of x)this.b.push(c);return this}out(){return new Uint8Array(this.b)}}
class R{constructor(b){this.dv=new DataView(b.buffer,b.byteOffset,b.byteLength);this.p=0}u8(){return this.dv.getUint8(this.p++)}i16(){const v=this.dv.getInt16(this.p,true);this.p+=2;return v}u16(){const v=this.dv.getUint16(this.p,true);this.p+=2;return v}u32(){const v=this.dv.getUint32(this.p,true);this.p+=4;return v}i32(){const v=this.dv.getInt32(this.p,true);this.p+=4;return v}f32(){const v=this.dv.getFloat32(this.p,true);this.p+=4;return v}str(){const n=this.u16();const x=new Uint8Array(this.dv.buffer,this.dv.byteOffset+this.p,n);this.p+=n;return new TextDecoder().decode(x)}bytes(n){const x=new Uint8Array(this.dv.buffer,this.dv.byteOffset+this.p,n);this.p+=n;return x}}
function rleDec(d,l){const o=new Uint16Array(l);let i=0,p=0;while(p<l&&i+3<d.length+1){const v=d[i]|d[i+1]<<8;const r=d[i+2]|d[i+3]<<8;o.fill(v,p,p+r);p+=r;i+=4}return o}
const chunks=new Map();let pos=null,init=null;
const ws=new WebSocket('ws://localhost:' + (process.env.MARCOCRAFT_TEST_PORT ?? 25565));ws.binaryType='arraybuffer';
const send=(op,f)=>{const w=new Wr().u8(op);if(f)f(w);ws.send(w.out())};
ws.on('open',()=>send(1,w=>w.u8(PROTOCOL_VERSION).str('PersistProbe')));
let t0=Date.now();
ws.on('message',d=>{const r=new R(new Uint8Array(d));const op=r.u8();
if(op===1){const id=r.u32();const seed=r.u32();r.f32();r.f32();r.f32();const gm=r.u8();const time=r.u32();r.u8();r.str();const h=r.u8();const hu=r.u8();r.u8();r.u16();r.u16();const x=r.f32(),y=r.f32(),z=r.f32();init={id,seed,gm,time,h,hu,x,y,z};console.log('INIT',JSON.stringify(init));}
if(op===2){const cx=r.i32(),cz=r.i32();r.bytes(256);const n=r.u32();const comp=r.bytes(n);try{chunks.set(cx+','+cz,rleDec(inflate(comp),65536))}catch{}}
if(op===8){const x=r.f32(),y=r.f32(),z=r.f32();pos={x,y,z};}
});
const [mx,my,mz]=MK.split(',').map(Number);
const iv=setInterval(()=>{
  const c=chunks.get(Math.floor(mx/16)+','+Math.floor(mz/16));
  if(c&&pos){
    const id=c[(my*16+(mz-Math.floor(mz/16)*16))*16+(mx-Math.floor(mx/16)*16)];
    console.log(`bloco em ${MK} = ${id} (esperado 29=bloco_ouro)`);
    console.log('pos do jogador persistida:', JSON.stringify(pos));
    console.log(id===29?'PERSIST PASS':'PERSIST FAIL');
    process.exit(id===29?0:1);
  }
  if(Date.now()-t0>25000){console.log('timeout, chunks:',chunks.size,'pos:',JSON.stringify(pos));process.exit(1);}
},300);
