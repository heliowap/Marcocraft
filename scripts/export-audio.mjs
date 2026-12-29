// Execute na raiz: node scripts/export-audio.mjs [pasta] [Pokémon|Clássico]. O navegador só carrega o módulo de áudio e as preferências.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const dir = process.argv[2] ?? 'dist/audio';
mkdirSync(dir, { recursive:true });
const server = await createServer({ root:'packages/client', configFile:false, server:{ host:'127.0.0.1', port:0 } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0] + 'src/settings.ts');
  const names = await page.evaluate(async only => {
    const { soundNames } = await import('/src/audio/events.ts');
    const { auroraEvents } = await import('/src/audio/aurora-events.ts');
    const { classicPieces } = await import('/src/audio/music.ts');
    const { auroraPieces } = await import('/src/audio/aurora-music.ts');
    const { speciesName } = await import('/src/aurora.ts');
    const label = name => { const m = name.match(/^mob_(\w+)_(\d+)$/); return m ? `${speciesName(Number(m[2]), true)} ${{ idle: 'chama', hurt: 'machucado', die: 'desmaia' }[m[1]]}` : name; };
    return [
      ...auroraPieces.map(p => ({ theme: 'Pokémon', name: `pokemon ${p.name}`, piece: p.name })),
      ...[...auroraEvents].flatMap(([event, versions]) => versions.map((_, i) => ({ theme: 'Pokémon', name: `pokemon ${label(event)}${versions.length > 1 ? ' ' + (i + 1) : ''}`, event, version: i }))),
      ...classicPieces.map(p => ({ theme: 'Clássico', name: p.name, piece: p.name })),
      ...soundNames.map(event => ({ theme: 'Clássico', name: event, event })),
    ].filter(item => !only || item.theme === only);
  }, process.argv[3]);
  const metrics = [], costs = [];
  let html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Marcocraft • Escuta</title>
    <style>body{background:#10232b;color:#eff;font:16px system-ui;margin:3vw}section{display:flex;align-items:center;gap:1em;flex-wrap:wrap;border-top:1px solid #456;padding:8px}b{width:13em}img{width:220px}small{color:#ade}</style>
    <h1>Marcocraft • Escuta</h1><p>Volumes padrão, sem normalização. Frequências de 60 Hz a 7 kHz, graves embaixo. Tempo ajustado à duração de cada som.</p>`;
  let theme;
  for (const item of names) {
    const { name } = item;
    if (theme !== item.theme) html += `<h2>Tema ${theme = item.theme}</h2>`;
    const { pcm, png, row, times } = await page.evaluate(async item => {
      const { name, theme, version } = item;
      const { sound } = await import('/src/audio/events.ts');
      const { auroraEvents } = await import('/src/audio/aurora-events.ts');
      const { classicPieces } = await import('/src/audio/music.ts');
      const { auroraPieces } = await import('/src/audio/aurora-music.ts');
      const { Mixer } = await import('/src/audio/mixer.ts');
      const { createSettings } = await import('/src/settings.ts');
      const rate = 24000, event = item.event && (theme === 'Pokémon' ? auroraEvents.get(item.event)[version] : sound(item.event, false));
      const piece = [...auroraPieces, ...classicPieces].find(p => p.name === item.piece);
      const track = piece?.score();
      const duration = track?.duration ?? Math.max(...event.layers.map(l=>l.delay+l.duration)) + .015;
      const ctx = new OfflineAudioContext(1, Math.ceil(rate*duration), rate);
      const mixer = new Mixer(ctx, createSettings({ getItem:()=>null }).values);
      const times = [];
      if (track) {
        mixer.fade(0, duration);
        let i=0;
        for (let t=0;t<duration;t+=.15) {
          const start=performance.now(), before=i;
          while (track.notes[i]?.time < t+.6) {
            const n = track.notes[i++];
            mixer.note(n.layers,n.time);
          }
          if (before !== i) times.push(performance.now()-start);
        }
      } else mixer.play(event);
      const data = (await ctx.startRendering()).getChannelData(0);
      const shorts = new Int16Array(data.length);
      let peak=0, energy=0, clips=0, first=-1, last=0;
      for (let i=0;i<data.length;i++) {
        const level=Math.abs(data[i]);
        if (!Number.isFinite(level)) throw Error(name);
        if (level>.0001) { if (first===-1) first=i; last=i; }
        if (level>=1) clips++;
        peak=Math.max(peak,level); energy+=level*level;
        shorts[i]=Math.round(data[i]*32767);
      }
      if (!peak || clips) throw Error(`${name}: pico ${peak}, ${clips} estouros`);
      const bytes = new Uint8Array(shorts.buffer);
      let raw='';
      for(let i=0;i<bytes.length;i+=16384) raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
      // Goertzel em 64 bandas logarítmicas, janela de Hann de 512 amostras.
      const canvas=document.createElement('canvas');
      canvas.width=144; canvas.height=64;
      const g=canvas.getContext('2d');
      const window=Float64Array.from({length:512},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/511));
      for(let y=0;y<64;y++) {
        const f=60*(7000/60)**(y/63), coeff=2*Math.cos(2*Math.PI*f/rate);
        for(let x=0;x<144;x++) {
          const base=Math.floor(x*data.length/144)-256;
          let a=0,b=0;
          for(let j=0;j<512;j++) {
            const c=coeff*a-b+(data[base+j]??0)*window[j];
            b=a; a=c;
          }
          const power=Math.max(1e-10,(a*a+b*b-coeff*a*b)/16384);
          const v=Math.max(0,1+Math.log10(power)/9);
          g.fillStyle=`hsl(${220-175*v} 83% ${6+v*80}%)`;
          g.fillRect(x,63-y,1,1);
        }
      }
      const row={name,theme,group:event?.bus??piece.scene,peak,rms:Math.sqrt(energy/data.length),duration:data.length/rate,initial:first/rate,end:last/rate,clips};
      return { pcm:btoa(raw), png:canvas.toDataURL(), row, times };
    }, item);
    costs.push(...times);
    metrics.push(row);
    const data=Buffer.from(pcm,'base64'), header=Buffer.alloc(44);
    header.write('RIFF'); header.writeUInt32LE(36+data.length,4); header.write('WAVEfmt ',8);
    header.writeUInt32LE(16,16); header.writeUInt16LE(1,20); header.writeUInt16LE(1,22);
    header.writeUInt32LE(24000,24); header.writeUInt32LE(48000,28); header.writeUInt16LE(2,32);
    header.writeUInt16LE(16,34); header.write('data',36); header.writeUInt32LE(data.length,40);
    const wav=Buffer.concat([header,data]);
    writeFileSync(`${dir}/${name}.wav`,wav);
    writeFileSync(`${dir}/${name}.png`,Buffer.from(png.split(',')[1],'base64'));
    html+=`<section><b>${name}<br><small>${row.group}</small></b><audio controls preload="none" src="data:audio/wav;base64,${wav.toString('base64')}"></audio><img src="${png}" alt="Espectrograma"><small>${row.duration.toFixed(2)} s • pico ${row.peak.toFixed(3)} • RMS ${row.rms.toFixed(4)}</small></section>`;
  }
  costs.sort((a,b)=>a-b);
  const timing = { windows:costs.length, p95ms:costs[Math.floor(.95*costs.length)], maxMs:costs.at(-1) };
  writeFileSync(`${dir}/index.html`,html+'</html>');
  writeFileSync(`${dir}/metrics.json`,JSON.stringify({timing,metrics},null,2));
  console.log(dir, metrics.length, timing);
} finally {
  await browser?.close();
  await server.close();
}
