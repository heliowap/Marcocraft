# Tema do mundo (Clássico × Pokémon)

O **Tema** visual do menu é escolha local do cliente (Clássico ou Expedição Aurora). O **tema do mundo** é um metadado do servidor/save (`worldTheme: "classic" | "pokemon"`) e controla o que existe no mundo; ele não é alterado pelo Tema visual do cliente. O tema chega ao cliente no `INIT` (`packages/client/src/world-theme.ts`).

## Criação e precedência

- O metadado `worldTheme` fica no banco do mundo (`meta`, chave `worldTheme`).
- Em um mundo **novo e vazio**, vale `worldTheme` de `server.config.json` (padrão `"classic"`). Para criar um mundo Pokémon, defina `"worldTheme": "pokemon"` na configuração antes do primeiro início.
- Em um **save existente**, o metadado do mundo tem precedência sobre a configuração. Save antigo sem `worldTheme` é migrado para `"classic"` (nunca vira Pokémon só por mudar a configuração).
- A conversão de tema é explícita, com backup; veja abaixo.

## O que cada tema permite

| Conteúdo | Clássico (`classic`) | Pokémon (`pokemon`) |
|---|---|---|
| 12 espécies legadas + 3 mobs originais (15 kinds) | sim | sim |
| 1013 espécies novas | bloqueado | sim |
| 1025 esferas ocupadas | só as 12 legadas | todas |
| Pokébolas/Mestra e itens/receitas existentes | sim | sim |
| Pokédex (Tema visual Aurora) | disponível — o caderno é do jogador; o progresso vem de mundos Pokémon, onde as espécies novas existem | disponível (F1b) |
| Spawn natural | 15 mobs originais (legado) | tabela das 1025 + legados (F3a) |

O helper único é `packages/shared/src/species/eligibility.ts`:

- `isMobEligible(kind, theme)` — usado por spawn, `/summon`, captura/soltura, batalha, `EntityManager.add` e `restoreEntity`.
- `isItemEligible(itemId, theme)` — usado por `/give`, catálogo criativo, `givePlayerItem`, inventário/mão/cursor, baús/fornalhas e drops no chão.
- Entidades internas 100–103 e os 3 mobs originais (9–11) continuam permitidos.

## Bloqueios no Clássico (todas as vias)

- **Spawn**: o spawn clássico só usa os 15 mobs originais; F3a mantém a tabela nova exclusiva do tema Pokémon.
- **Comandos**: `/summon` usa `resolveSpeciesKind` (slug/nome oficial/apelido clássico/número) e recusa espécie nova no Clássico; `/give` recusa item/esfera nova e por ID numérico. O autocomplete (`chat-rules.ts`) filtra por tema e aceita nomes com espaço no `/summon`.
- **Catálogo criativo**: `catalog-view.ts` filtra por `isItemEligible` e o servidor rejeita qualquer gesto de Janela que produza item bloqueado no tema (`applyWindow`).
- **Captura/soltura/duelo**: `interactEntity`, `useItem` e `startBattle` verificam o tema (`mundo Clássico` só aceita as 12 legadas/esferas legadas).
- **Save/inventário/mão/secundária/baús**: ao entrar, o servidor descarta itens desconhecidos ou bloqueados no inventário, armadura, mão secundária, cursor e grade de fabricação; `Containers` sanitiza baús/fornalhas ao abrir; `restoreEntity` descarta kind/item desconhecido ou bloqueado. Entidades/item drops desconhecidos nunca derrubam o save.

## Backups, upgrade e downgrade

- `WorldDb.open` atual para `schema = 3`. Antes de migrar um mundo existente, copia o arquivo para `world.sqlite.pre-v3.bak` (uma vez; não sobrescreve). Save antigo recebe `worldTheme = "classic"`.
- Um mundo novo e vazio não grava `worldTheme` no banco na abertura; o servidor grava o tema escolhido pela configuração.
- **Downgrade**: pare o servidor e copie `world.sqlite.pre-v3.bak` sobre `world.sqlite` (o backup está no schema anterior e sem `worldTheme`); um servidor antigo volta a abrir o mundo. Como alternativa, versões antigas devem recusar mundo com `schema` maior que o suportado (o código atual recusa `schema > 3`). O binário antigo não conhece o metadado novo; restaurar o backup é o caminho seguro.
- **Conversão de tema** (com o servidor parado ou sem jogadores):
  - Pela API `GameServer.convertWorldTheme(theme)`, que exige `playerMap.size === 0`, copia o SQLite para `world.sqlite.theme-<origem>-para-<destino>-<timestamp>.bak`, atualiza o metadado e remove entidades incompatíveis com o novo tema.
  - Ou pelo utilitário `node scripts/convert-world-theme.mjs <pastaDoMundo> <classic|pokemon>` (exige schema 3; cria backup antes de gravar).

## Testes

`tests/world-theme.test.ts` cobre backup/migração v3, precedência config × metadado, recusa de schema mais novo, conversão com backup e limpeza de entidades, `restoreEntity`, sanitização de baús, volume de água na soltura, bloqueio de `/summon`/`/give`/`givePlayerItem` e sanitização do save de jogador.
