# Espécies (1025 canônicas)

O catálogo do Marcocraft cobre as **1025 espécies canônicas** da Pokédex Nacional (uma por número), a partir de `data/pokemon/pokemondb.json` e `data/pokemon/special.json`. As 236 formas alternativas ficam reservadas para o backlog (#41).

## Dados

- `data/pokemon/pokemondb.json` é a fonte única (nome oficial, slug, tipos, stats, URL e ícone de referência). `pokemondb.tsv` é uma representação tabular verificável.
- `data/pokemon/special.json` é a lista curada explícita de **lendárias** e **míticas** (o PokemonDB não classifica raridade). Não inferir raridade por nome ou stats.
- `data/pokemon/icons/` é referência visual local e não entra no Git; validações e folhas de contato não dependem dele.
- `packages/shared/src/species/generated.ts` é gerado por `node scripts/generate-species.mjs`. `node scripts/generate-species.mjs --check` confere a regeneração e a cobertura dos 32 lotes (`tests/species.test.ts` roda essa checagem).
- Os dados editáveis ficam em `packages/shared/src/species/b01.ts` … `b32.ts`. Cada lote edita apenas o próprio arquivo. Caixas de modelo (F2a) e vozes (F2b) são derivadas/lazy a partir desses metadados; o registro de `MOBS`/`ITEMS` não importa caixas.

## IDs permanentes

| Conteúdo | Kind | Esfera |
|---|---|---|
| 1013 espécies novas | `1000 + nº` (1002–2025; 1001 não é usado) | `ITEM.POKEBOLA + kind` = 2602–3625 |
| 12 espécies legadas | kinds 1–8 e 12–15 (Buvana=2, Capivara=15, Pinpim=3, Porção=13, Pirrê=6, Fofão=4, Gelurso=8, Tecenho=12, Luvar=7, Vuvu=1, Lambari=5, Brasilha=14) | 1601–1615 (só os 12 kinds) |
| Mobs originais fora do catálogo | 9 (Esquálido), 10 (Ossarco), 11 (Surrão) | — |
| Entidades internas | 100–103 (`PLAYER`, `ITEM_DROP`, `XP_ORB`, `ARROW`) | — |
| Formas alternativas futuras | 3001–5000 | 4601–6600 |

`PROTOCOL_VERSION` é 4. `kind` de entidades, duelo e esferas trafega em `u16`; `kind` de container continua `u8`. A fórmula de kinds não muda depois. (Este formato — `kind` u16 e byte de tema no `INIT` — foi introduzido sem bump de versão; a v4 é a primeira versão que o representa. Os bytes exatos estão fixados em `tests/protocol.test.ts`.)

## Espécies novas, legadas e Spawn

- O catálogo tem `Species.legacy`, `classicName`, `archetype`, `category`, `flags`, `voice`, `spawn`, `palette`, `plan`, `size` e `done`.
- As **12 legadas** preservam `MobDef` (stats, drops, XP, corpo, montaria), modelos e vozes atuais; o nome oficial aparece no Tema Aurora e o apelido clássico no Tema Clássico.
- As **1013 novas** usam nome oficial nos dois Temas.
- `done: false` é placeholder válido (invocável em teste, `spawn.enabled=false`, fora do spawn natural). Nos 32 lotes finais todas estão `done: true`.
- `resolveSpeciesKind` aceita slug (inclusive `mr-mime`, `type-null`, `great-tusk`, `nidoran-f`), nome oficial com pontuação, apelido clássico dos 12 e número `#025;025;25`. Use slug para autocomplete/scripts.

## Captura e esferas

- Há uma esfera ocupada registrada por espécie em `ITEMS` (`id = 1600 + kind`, `stack=1`, tile 217 comum / 219 rara, descrição "Esfera com …"). Os IDs ficam dentro de `u16` e não colidem com itens existentes.
- `capturable(kind)` vale para as 1025; `capturedKind(id)` faz o caminho inverso; `ballFor(kind)` devolve `ESFERA_MESTRA` para lendárias e míticas e `POKEBOLA` para as demais.
- A soltura aquática valida o **volume** de água para a largura e altura inteiras do corpo (`swimmableVolume` em `packages/server/src/habitat.ts`), não apenas a coluna central.

## Testes e documentação relacionados

- `tests/species.test.ts`: integridade das 1025, fórmula de kinds, esferas, raridade, resolução de nomes, regeneração, ausência de ciclo de importação e protocolo `u16`.
- `docs/mundo-tema.md`: tema do mundo, elegibilidade Clássico × Pokémon, conversão com backup, rollback e downgrade.
- `docs/spawn.md` e `docs/audio.md`: regras de spawn (F3a) e vozes/exportação (F2b).
- `docs/balanceamento.md`: IA/locomoção, arquétipos, drops/economia, montarias, combate e faixas numéricas das 1013 novas (F3b).
