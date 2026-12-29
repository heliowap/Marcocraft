// Execute contra um mundo de teste isolado. Mede conexão até 12 chunks distintos.
import WebSocket from 'ws';
import { once } from 'node:events';

const samples = [];
for (let i = 0; i < 5; i++) {
  const start = performance.now();
  const ws = new WebSocket('ws://127.0.0.1:' + (process.env.MARCOCRAFT_TEST_PORT ?? 25565));
  const timer = setTimeout(() => ws.terminate(), 15000);
  const chunks = new Set();
  const name = Buffer.from('Bench' + i);
  ws.on('open', () => ws.send(Buffer.concat([Buffer.from([1, 1, name.length, 0]), name])));
  ws.on('message', data => {
    if (data[0] !== 2 || chunks.size >= 12) return;
    chunks.add(data.subarray(1, 9).toString('hex'));
    if (chunks.size === 12) {
      samples.push(Math.round(performance.now() - start));
      ws.close();
    }
  });
  await once(ws, 'close');
  clearTimeout(timer);
  if (chunks.size < 12) throw new Error('Conexão encerrada antes de receber 12 chunks');
}
console.log({ samples, medianMs: [...samples].sort((a, b) => a - b)[2] });
