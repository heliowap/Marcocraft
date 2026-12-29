// Verifica o cliente publicado contra o build local, sem criar um jogador no mundo.
import { readFile, readdir } from 'node:fs/promises';
import { once } from 'node:events';
import { WebSocket } from 'ws';

const dist = new URL('../packages/client/dist/', import.meta.url);
async function verify(site) {
  const origin = new URL(site);
  if (!['https:', 'http:'].includes(origin.protocol) || origin.pathname !== '/' ||
      origin.search || origin.hash || origin.username || origin.password) {
    throw new Error('Informe somente a origem HTTP ou HTTPS do jogo.');
  }
  const get = async path => {
    const res = await fetch(new URL(path, origin), {
      redirect: 'manual', signal: AbortSignal.timeout(10000),
    });
    const ray = res.headers.get('cf-ray');
    if (res.status !== 200) throw new Error(`${path} HTTP ${res.status}${ray ? ' · CF-Ray ' + ray : ''}`);
    return Buffer.from(await res.arrayBuffer());
  };

  const html = (await get('/')).toString();
  const local = await readFile(new URL('index.html', dist), 'utf8');
  const entries = [...local.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m => m[1]);
  if (!entries.length || !entries.every(entry => html.includes(entry))) {
    throw new Error('A página entregue não aponta para os arquivos do build local.');
  }
  const assets = await readdir(new URL('assets/', dist));
  await Promise.all(assets.map(async file => {
    const path = 'assets/' + file;
    const expected = await readFile(new URL(path, dist));
    if (!expected.equals(await get('/' + path))) throw new Error('Arquivo diferente do build local — ' + path);
  }));
  console.log(`Cliente verificado · ${assets.length} arquivos idênticos ao build local.`);
  const endpoint = new URL(origin);
  endpoint.protocol = origin.protocol === 'https:' ? 'wss:' : 'ws:';
  const socket = new WebSocket(endpoint, { origin: origin.origin, handshakeTimeout: 10000 });
  await once(socket, 'open');
  socket.close();
  console.log('Upgrade WebSocket confirmado na mesma origem.');
}

verify(process.argv[2]).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
