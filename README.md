# Blocária

Jogo sandbox voxel 3D multiplayer para navegador — sobrevivência + criativo.
100% original: nome, texturas (procedurais), sons (sintetizados), mobs e identidade.

## Rodando

```bash
npm install
npm run dev
```

- Cliente: http://localhost:3000 (Vite)
- Servidor: ws://localhost:25565 (autoritativo, 20 TPS)
- `npm run build` — build de produção; `npm start` — sobe só o servidor; `npm test` — Vitest.
- `npm run typecheck` — tsc estrito dos 3 pacotes.

Config do servidor em `packages/server/server.config.json` (porta, seed, max players, viewDistance, dificuldade, MOTD).

## Estrutura

```
packages/shared   # blocos, itens, receitas, ruído, terreno, física, luz, protocolo binário
packages/server   # tick 20 TPS, chunks+worker_threads, SQLite, IA de mobs, comandos
packages/client   # Vite+Three.js WebGL2, meshing em Worker, atlas procedural, UI pixel-art
scripts/e2e.mjs   # teste de integração contra servidor real (2 clientes WS)
```

## Controles

WASD mover · Espaço pular · Shift agachar · Ctrl correr · mouse olhar (clique p/ pointer lock)
Esq quebrar/atacar · Dir colocar/usar · roda ou 1–9 hotbar · E inventário · Q soltar item
T chat · `/` comando · Esc menu · F1 HUD · F3 debug · F5 1ª/3ª pessoa · M mapa · C bússola

## Comandos (op)

`/gamemode sobrevivencia|criativo|espectador [alvo]` · `/tp x y z|jogador` · `/time set dia|noite|<ticks>`
`/weather limpar|chuva|neve` · `/give [jog] item [n]` · `/summon <mob>` · `/kill [jog]`
`/setspawn` · `/seed` · `/op <jog>` · `/kick <jog>` · `/ban <jog>` · `/save` · `/heal` · `/clear`

O primeiro jogador a entrar num mundo novo vira op automaticamente.

## Mundo

- Chunks 16×16×256, seed numérica, ruído Simplex próprio (2D/3D), fBm + continentalidade + erosão + ridged.
- 8 biomas: planície, floresta, deserto, tundra, montanha, pântano, oceano, praia.
- Cavernas espaguete+queijo, lava abaixo de Y≈12, minérios: carvão, cobre, ferro, ouro, cristalita.
- Água/lava com níveis 0–7; água+lava=pedra; bedrock em Y=0; 3 espécies de árvore.
- Ciclo dia/noite de 20 min, sol nasce no Leste (+X), lua oposta; chuva/neve por bioma.
- Bússola em fita (N/NE/L/SE/S/SO/O/NO + azimute 0–360°; −Z=Norte, +X=Leste).

## Gameplay

- Sobrevivência: vida, fome, saturação, oxigênio, queda, afogamento, mineração cronometrada
  por dureza×ferramenta, durabilidade, armadura, crafting 2×2/3×3 com livro de receitas,
  fornalha com combustível, baú sincronizado, agricultura (trigo), cama com voto de sono, XP.
- Criativo: voo (duplo espaço), sem dano/fome, quebra instantânea, inventário com abas/busca,
  pick-block (botão do meio). Espectador atravessa blocos.
- 12 mobs originais: Vuvu (lã), Buvana (leite), Pinpim (ovos), Fofão (carne), Lambari (peixe),
  Pirrê (pássaro), Luvar (lobo domesticável), Gelurso (neutro de tundra), Esquálido,
  Ossarco (arqueiro), Surrão (explosivo), Aranji (escaladora). IA em máquina de estados + A*.

## Rede

- Protocolo binário: 1 byte opcode, little-endian; chunks com RLE+deflate (pako).
- Streaming priorizado por distância/olhar; snapshots delta 20 Hz; interpolação 100 ms.
- Até 32 jogadores; chat com cores `<red>…</red>`; lista Tab com ping; rate limit 4 msg/4 s.
- Persistência SQLite: delta de chunks, jogadores, entidades, hora; autosave 5 min + SIGINT.
- Autoritativo: física, dano, inventário, crafting e alcance (≤5 blocos) validados no servidor.

## Testes

`npm test` — ruído determinístico, terreno (seed/bedrock), protocolo (roundtrip LE, RLE+deflate),
crafting, iluminação voxel (céu/tocha/BFS), física AABB (queda, parede, pulo), greedy meshing.

`node scripts/e2e.mjs` com o servidor rodando — aceite multiplayer: 2 clientes se veem,
quebram/colocam sincronizado, craftam picareta de pedra, invocam mob hostil à noite,
morrem/respawnam; `node scripts/e2e_persist.mjs <x,y,z>` verifica o marcador após restart.
