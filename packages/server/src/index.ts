import { GameServer } from './server.js';

const sv = new GameServer();
sv.start().catch((e) => {
  console.error('falha ao iniciar servidor:', e);
  process.exit(1);
});
