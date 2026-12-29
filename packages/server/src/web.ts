import { createServer, type Server } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { WebSocketServer } from 'ws';

/** Serve o jogo pronto e o WebSocket na mesma porta local, para um proxy HTTPS. Só aceita conexões vindas de `origin`. */
export function serveGame(
  port: number, origin: string, maxPlayers: number, maxPayload: number,
  dist = new URL('../../client/dist/', import.meta.url),
): { wss: WebSocketServer; http: Server } {
  const pages = new Map<string, { type: string; data: Buffer }>();
  pages.set('/', { type: 'text/html', data: readFileSync(new URL('index.html', dist)) });
  for (const name of readdirSync(new URL('assets/', dist))) {
    const type = name.endsWith('.js') ? 'text/javascript; charset=utf-8'
      : name.endsWith('.css') ? 'text/css; charset=utf-8'
      : name.endsWith('.ttf') ? 'font/ttf' : null;
    if (!type) continue;
    pages.set(`/assets/${name}`, {
      type,
      data: readFileSync(new URL(`assets/${name}`, dist)),
    });
  }
  const server = createServer((req, res) => {
    const path = req.url?.split('?')[0] ?? '';
    const file = pages.get(path === '/index.html' ? '/' : path);
    if (!file || (req.method !== 'GET' && req.method !== 'HEAD')) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': file.type === 'text/html' ? 'text/html; charset=utf-8' : file.type,
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self' wss:; frame-ancestors 'none'; base-uri 'none'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    });
    res.end(file.data);
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload });
  server.on('upgrade', (req, socket, head) => {
    if (req.url !== '/' || req.headers.origin !== origin || wss.clients.size >= maxPlayers + 8) {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
  });
  server.listen(port, '127.0.0.1');
  return { wss, http: server };
}
