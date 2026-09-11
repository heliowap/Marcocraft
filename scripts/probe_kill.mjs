import WebSocket from 'ws';
class Wr{constructor(){this.b=[]}u8(v){this.b.push(v&255);return this}u16(v){this.b.push(v&255,v>>8&255);return this}i32(v){this.b.push(v&255,v>>8&255,v>>16&255,v>>>24&255);return this}u32(v){return this.i32(v>>>0)}f32(v){const a=new DataView(new ArrayBuffer(4));a.setFloat32(0,v,true);for(let i=0;i<4;i++)this.b.push(a.getUint8(i));return this}str(s){const x=new TextEncoder().encode(s);this.u16(x.length);for(const c of x)this.b.push(c);return this}out(){return new Uint8Array(this.b)}}
class R{constructor(b){this.dv=new DataView(b.buffer,b.byteOffset,b.byteLength);this.p=0}u8(){return this.dv.getUint8(this.p++)}i16(){const v=this.dv.getInt16(this.p,true);this.p+=2;return v}u16(){const v=this.dv.getUint16(this.p,true);this.p+=2;return v}u32(){const v=this.dv.getUint32(this.p,true);this.p+=4;return v}i32(){const v=this.dv.getInt32(this.p,true);this.p+=4;return v}f32(){const v=this.dv.getFloat32(this.p,true);this.p+=4;return v}str(){const n=this.u16();const x=new Uint8Array(this.dv.buffer,this.dv.byteOffset+this.p,n);this.p+=n;return new TextDecoder().decode(x)}bytes(n){const x=new Uint8Array(this.dv.buffer,this.dv.byteOffset+this.p,n);this.p+=n;return x}}
const ws=new WebSocket('ws://localhost:25565');ws.binaryType='arraybuffer';
const send=(op,f)=>{const w=new Wr().u8(op);if(f)f(w);ws.send(w.out())};
ws.on('open',()=>send(1,w=>w.u8(1).str('Jogador58')));
ws.on('message',d=>{const r=new R(new Uint8Array(d));const op=r.u8();
if(op===1){const id=r.u32();r.u32();r.f32();r.f32();r.f32();const gm=r.u8();r.u32();r.u8();r.str();const h=r.u8();r.u8();r.u8();r.u16();r.u16();const x=r.f32(),y=r.f32(),z=r.f32();console.log('INIT gm',gm,'hp',h,'pos',x,y,z);
setTimeout(()=>{console.log('cmd gamemode sobrevivencia');send(8,w=>w.str('/gamemode sobrevivencia'))},300);
setTimeout(()=>{console.log('cmd kill');send(8,w=>w.str('/kill'))},800);
setTimeout(()=>process.exit(0),2500);}
if(op===0x08){r.f32();r.f32();r.f32();r.f32();r.f32();r.f32();const h=r.u8();r.u8();r.u8();r.u16();const gm=r.u8();console.log('PS hp',h,'gm',gm);}
if(op===0x0d)console.log('CHAT',r.str());
if(op===0x12){const d2=r.f32();const c=r.str();console.log('DAMAGE',d2,c);}
if(op===0x13)console.log('DEATH',r.str());
});
