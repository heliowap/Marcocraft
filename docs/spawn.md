# Spawn natural data-driven (F3a)

Este documento registra a tabela, os números e a divisão de responsabilidades do spawn natural das criaturas. A implementação fica em `packages/server/src/spawn.ts` (tabela, índice, tetos e posicionamento inicial), com a chamada em `EntityManager.trySpawn` (`packages/server/src/entities.ts`) e os helpers de terreno em `packages/server/src/habitat.ts`.

## Tema do mundo: Clássico × Pokémon

O tema vem de `GameServer.worldTheme`, carregado do metadado do mundo (`worldTheme`); o tema visual escolhido pelo cliente não interfere.

- **Clássico**: preserva exatamente o spawn original dos 15 mobs (`trySpawnClassic`): os kinds 1–8 e 12–15 das 12 espécies legadas e os 3 mobs originais sem espécie (Esquálido 9, Ossarco 10, Surrão 11), com as mesmas escolhas de bioma, luz, horário, Nether (Porção), pico (Brasilha) e mar (Lambari). Nenhuma espécie nova (kind ≥ 1001), item novo ou perfil da tabela Pokémon é consultado nesse tema.
- **Pokémon**: usa a tabela das 1025 espécies concluídas com `spawn.enabled` (as 1013 novas + as 12 legadas, que continuam fornecendo os recursos de sobrevivência do legado). O índice não consulta `SPECIES` por tentativa: é construído uma vez a partir de `Species.spawn` e `isMobEligible(kind, 'pokemon')`.

No Clássico, `pickHabitat` continua sendo o caminho dos lendários/fliers 1 e 6; os ajustes obrigatórios de contagem valem para os dois temas (abaixo).

## Tabela e índice

Fonte: `Species.spawn` (`SpeciesSpawnProfile` de F1: `enabled`, `water`, `air`, `biomes[0..7]`, `minLight`, `maxLight`, `time`, `minY`, `maxY`, `weight`, `group`), mais `done` e `isMobEligible`. `SpawnTable` (singleton `POKEMON_SPAWN_TABLE`) cria baldes por **bioma (0–7) × ambiente físico (`land`/`water`/`air`) × dia/noite** (`time: 'any'` entra nos dois), com listas de pesos e somas prefixadas.

- **Amostragem**: escolha ponderada por busca binária O(log n) na lista prefixada; até `SPAWN_PICK_TRIES = 8` rejeições quando um grupo está no teto. `totalWeight` é O(1). Nada varre as 1025 espécies por tentativa.
- **Ambiente**: uma tentativa escolhe uma coluna carregada no anel 24–80 blocos ao redor do jogador. O ambiente físico disponível (terra seca / coluna d'água / ar) é sorteado ponderado pelo peso total dos baldes daquele bioma/hora; depois a espécie é sorteada no balde do ambiente.
- **Perfil**: `profileAllows` confere bioma, ambiente, horário, `minY..maxY` e luz; `speciesCanSpawnAt = isSpawnEligible + profileAllows`. A luz efetiva é `max(blk, max(0, sky - (noite ? 11 : 0)))` (céu aberto à noite vale 4; dia vale 15).
- **Filtro**: `isSpawnEligible(s, theme)` exige `theme === 'pokemon'`, `done`, `spawn.enabled`, `weight > 0`, kind elegível no tema, biomas válidos (0–7), `0 ≤ minY ≤ maxY ≤ 256`, `0 ≤ minLight ≤ maxLight ≤ 15`. `SpawnTable` com tema `classic` fica vazio.

Distribuição atual das 1025 espécies habilitadas:

| Grupo (`spawn.group`) | Espécies | Ambiente |
|---|---:|---|
| terrestres (`land`) | 693 | `land` |
| aquáticas (`water`) | 142 | `water` |
| aéreas (`air`) | 96 | `air` |
| lendárias/míticas (`rare`) | 94 | conforme `water`/`air` (75 terra, 7 água, 12 ar) |

*(Valores medidos no catálogo em 2026-12-30, após a correção de Victini para mítico/raro e a curadoria de densidade; a tabela anterior estava desatualizada.)*

Pesos: comuns novos = 100; lendários = 4; míticos = 2; os 12 legados têm os perfis abaixo (adicionados nos lotes `b01.ts`, `b12.ts`, `b20.ts` e no gerador `scripts/generate-species.mjs`).

| Espécie | Clássico | Kind | Grupo | Biomas | Horário | Peso |
|---|---|---:|---|---|---|---:|
| Bulbasaur | Buvana | 2 | land | 0,1,5 | day | 500 |
| Venusaur | Capivara | 15 | land | 0,1,5 | day | 500 |
| Charmander | Pinpim | 3 | land | 0,1,2 | day | 500 |
| Charmeleon | Porção | 13 | land | 1,2,4,5 | any | 500 |
| Charizard | Pirrê | 6 | air | 0–7 | any | 500 |
| Squirtle | Fofão | 4 | land | 0–5 | day | 500 |
| Blastoise | Gelurso | 8 | land | 3,4 | any | 500 |
| Caterpie | Tecenho | 12 | land | 0,1,5 | night | 500 |
| Rattata | Luvar | 7 | land | 0–5 | any | 500 |
| Pikachu | Vuvu | 1 | land | 0,1,4 | day | 500 |
| Kyogre | Lambari | 5 | rare (water) | 5,6,7 | any | 700 |
| Zekrom | Brasilha | 14 | rare (air) | 4 | any | 4 |

**Densidade mínima dos legados**: em todo balde não vazio de bioma × ambiente × dia/noite, a soma dos pesos dos legados é **≥ 5%** do total (mínimo observado: 5,14% na água diurna dos biomas 6 e 7; 5,29% no ar diurno do bioma 0; 6,0% na terra noturna do bioma 4). O teste de densidade percorre todos os baldes e falha se algum cair abaixo de 5%. F3b definiu drops de materiais/fruta raros para as novas, mas mantém os legados como fontes de lã/leite/ovos/carne/peixe (nenhum drop novo usa 1400/1405/1406/1407/1408).

### Espécies sem spawn natural e outra obtenção

Hoje **não há espécie sem spawn natural**: todas as 1025 estão `done` e com `spawn.enabled = true`. A regra para o futuro (placeholders de F1 ou lotes que desliguem `enabled`/`done`): a espécie continua no catálogo, fica **fora** da tabela e do índice (nunca nasce selvagem), e é obtida pela **Esfera** — criativo/comando/evento ou evolução quando F4 definir a linha —; ao ser solta, a criatura entra com `kept = true`. Isso vale também para qualquer `done = false`: `isSpawnEligible` retorna falso.

Os 3 mobs que não são espécies canônicas (Esquálido 9, Ossarco 10, Surrão 11) não existem na tabela Pokémon (não têm espécie/Esfera); continuam apenas no spawn original do Clássico.

## Regras numéricas observáveis

### Tetos (por jogador e globais)

O teto local conta selvagens dentro de **128 blocos horizontais** (`SPAWN_LOCAL_RADIUS`) de cada jogador. O teto global conta todos os selvagens vivos do mundo. Antes de aceitar um nascimento, `withinSpawnCaps` confere o teto global e o teto do grupo em **todos os jogadores dentro de 128 blocos do ponto de nascimento**, então dois jogadores sobrepostos compartilham o mesmo espaço (não dobram a densidade).

| Dificuldade | land | water | air | rare (lendárias/míticas) | global | Peso hostil |
|---|---:|---:|---:|---:|---:|---:|
| 0 Pacífico | 0 | 0 | 0 | 0 | 0 | 0 (nenhum spawn) |
| 1 Fácil | 8 | 3 | 2 | 0 | 48 | ×0,5 |
| 2 Normal | 16 | 6 | 4 | 1 | 96 | ×1 |
| 3 Difícil | 20 | 8 | 5 | 2 | 120 | ×1,5 |

`SPAWN_CAPS` e `HOSTILE_WEIGHT_MULTIPLIER` estão em `spawn.ts`; o peso hostil só altera a proporção das espécies com `category === 'hostile'` (pelo `MobDef` correspondente), não os tetos. O Clássico preserva a política original: só a dificuldade 0 desliga o spawn; 1–3 não mudam suas escolhas.

### Selvagens × `kept`/domesticados e contagem corrigida

`isWildMob(e)` exige `e.def` (criatura, não item/orbe/flecha), `!dead`, `!kept` e `!tameOwner`. Só selvagens contam para tetos e para o limite local. `kept` (solta por jogador), domesticados (`tameOwner`), bebês/entidades mortas, drops (`ITEM_DROP`), orbes (`XP_ORB`) e flechas não ocupam vaga.

No Clássico, a contagem antiga incluía entidades sem `def` e usava `count > 24`, permitindo o 25º; agora usa `isWildMob` e `count >= 24` (24 é o máximo de mobs terrestres/neutros/hostis no raio 128; `pickHabitat` mantém seus próprios limites de 1 flier e 6 nadadores em 96 blocos, também ignorando `kept`/domesticados). O teto de 24 vale para ambos os temas na parte equivalente; no Pokémon os tetos por grupo/global acima substituem o limite antigo.

### Dimensão e posicionamento

- **Dimensão**: a tabela Pokémon só nasce na superfície (`x < NETHER_X`); se o jogador está no Nether (`isNetherX(p.x)`), `planPokemonSpawn` retorna sem tentar. No Clássico o Nether continua gerando apenas Porção (kind 13).
- **Posicionamento**: F3a chama os helpers existentes de `habitat.ts` — `groundAt` (altura da coluna carregada), `roomy` (corpo livre de colisão/fluido, exportado), `swimmableVolume` (volume de água para o corpo inteiro) — e não duplica `swim`/`hover`. Água escolhe uma altura entre `max(ground+1, minY)` e `min(maxY, SEA_LEVEL+1 - height)`, testando `swimmableVolume`; ar escolhe uma altura livre acima da superfície/água dentro de `minY..maxY`; terra usa `ground+1` com `roomy`. `SPAWN_SPOT_TRIES = 12`, `SPAWN_SPECIES_TRIES = 4`, `SPAWN_WATER_TRIES = 4`.
- **RNG**: todo sorteio do spawn (clássico e Pokémon) usa `server.rng` (padrão `Math.random`); `seededRng(seed)` exporta mulberry32 para testes determinísticos.
- **Contrato F3a × F3b (`habitat.ts`)**: F3a é dona da tabela, seleção, posicionamento inicial, elegibilidade, tetos e `planPokemonSpawn`, e consome de `habitat.ts` os helpers puros **`groundAt`**, **`roomy`** e **`swimmableVolume`** (sem RNG, corpo inteiro: largura × altura). F3b é dona de **`swim`**, **`hover`**, **`atHome`/`home`**, **`pickHabitat`** (somente spawn Clássico de Brasilha/Lambari), da validação de volume na soltura/evolução (`swimmableVolume` em `server.ts`) e de IA, combate, drops/economia e balanceamento (`entities.ts`, `mobs.ts`, `battle.ts`). `roomy` e `swimmableVolume` agora conferem o corpo inteiro (largura e altura), não só a coluna central nem `min(altura, 0.9)`.
- **Locomoção implementada em F3b**: todos os voadores novos pairam (`hover`) com largura inteira; aquáticos nadam (`swim`) pelo volume de água do corpo inteiro; voador+aquático (ex.: Gyarados) nada na água e paira fora dela; territoriais (lendárias/míticas por flags separadas de F1) têm `home` e não perseguem fora do território; Brasilha/Zekrom (legado) continua pairando no pico e Lambari/Kyogre (legado) nadando; Pirrê (legado) mantém a reserva antiga. Detalhes de arquétipos, drops e combate em `docs/balanceamento.md`.

## Testes e medição

Arquivos: `tests/spawn.test.ts` (13 casos) e `tests/habitat.test.ts` (complementado com o caso de domesticados não contarem no limite de habitat).

Cobertura principal:
- todas as 1025 espécies: `isSpawnEligible` só no tema Pokémon, rejeição de bioma/hora/luz/Y/ambiente errados, presença e sorteio ponderado em cada balde, e um `planPokemonSpawn` por espécie em terreno sintético controlado com RNG distinto (1025/1025 nascem no perfil); `done=false`/`enabled=false` nunca entram no índice; tema Clássico tem tabela vazia;
- Clássico: escolhas determinísticas originais para dia (6 passivos), tundra (2), noite (4 hostis), Nether (Porção), além dos habitats existentes (Brasilha/Lambari); teto 24 e contagem sem drops/orbes/kept/domesticados/mortos; simulação longa só produz kinds 1–15;
- Pokémon: nenhum kind 9/10/11 ou fora do catálogo; tabela só usa `done && spawn.enabled`; jogadores sobrepostos não dobram densidade; teto global 96 exercitado com 6 jogadores distantes; Nether Pokémon sem spawn; Pacífico sem spawn; pesos hostis por dificuldade; densidade ≥5% dos legados em todos os baldes;
- simulação multiusuário (4 jogadores em floresta, oceano, montanha e deserto; 1800 ticks; `ents.tick + ents.trySpawn`) com verificação de tetos a cada 80 ticks, distribuição e tempos de tick.

Medição local da simulação (seed 2026, 1800 ticks, máquina de desenvolvimento; tempos incluem `ents.tick` + `ents.trySpawn` no mundo sintético, sem geração de chunks nem rede):

| Métrica | Valor |
|---|---:|
| Entidades selvagens ao final / pico | 73 / 73 |
| Distribuição por grupo | land 48, water 6, air 16, rare 3 |
| Raridade | comum 70, lendária 3 |
| Legados | 15 |
| Espécies distintas | 63 |
| Tetos por jogador (land/water/air/rare) | 16/0/4/1, 0/6/4/1, 16/0/4/1, 16/0/4/0 |
| Tetos excedidos | nenhum |
| Tick médio / p50 / p95 / p99 / máx | 0,71 / 0,25 / 3,60 / 8,54 / 21,67 ms |

Os limites do teste são folgados para não oscilar com a carga da máquina: p50 < 10 ms, p95 < 25 ms e p99 < 50 ms, além de `entidades ≤ global` e tetos por grupo/global em todos os pontos medidos.

## Limitações

- O movimento especializado (`swim`/`hover`), os drops/economia, montarias e o combate das 1013 novas estão em F3b (`docs/balanceamento.md`); os 12 legados continuam sendo a fonte de carne/ovo/leite/peixe/fibra etc. e os drops novos nunca incluem esses itens de sobrevivência.
- A tabela só contempla a superfície; não há spawn natural Pokémon no Nether.
- Lendárias/míticas novas nascem com `home` no chão da coluna (mesmo quando o posicionamento aéreo as coloca alguns blocos acima) para manter o território coerente com `atHome`; o Clássico não muda.
- A medição de tick é de um mundo sintético com chunks sempre carregados, não inclui streaming/rede e não substitui E2E (não executado nesta etapa; `npm run check` cobre typecheck + Vitest).
- O teto global é absoluto por mundo (96 no Normal); com muitos jogadores distantes o limite coletivo é compartilhado e pode reduzir a densidade por jogador antes do teto local.
