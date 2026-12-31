# Piloto F4 — 9 espécies de ponta a ponta

Piloto de 9 espécies novas do catálogo de 1025, implementadas nas fundações F1/F1b/F2a/F2b/F3a/F3b já integradas (`4b154f0`). O objetivo foi exercitar o fluxo completo com uma amostra fixada antes de codar e calibrar o tamanho dos lotes B01–B32.

## Amostra e lotes de origem

Amostra fixada em 2026-12-30 no comentário da issue #40, com aprovação/responsável registrado antes da implementação: orquestrador do mapa (DeepSeek V4.1 Flash, sessão principal), com revisão final do dono do repositório no fechamento.

| # | Espécie | Kind | Lote | Papel na amostra |
|---|---|---:|---|---|
| 0059 | Arcanine | 1059 | B02 | Montaria terrestre nova (assento `seat: 1.12`) |
| 0130 | Gyarados | 1130 | B05 | Voador + aquático, grande, `serpent` (`hover`/`swim`) |
| 0131 | Lapras | 1131 | B05 | Aquático grande |
| 0143 | Snorlax | 1143 | B05 | IA especial/neutra, grande, territorial/sono (`blob`, `provokedOnly`) |
| 0151 | Mew | 1151 | B05 | Mítica obrigatória (Esfera Mestra, raridade explícita) |
| 0448 | Lucario | 1448 | B14 | Gen 4, bípede neutro, outra geração |
| 0658 | Greninja | 1658 | B21 | Gen 6, bípede aquático/ágil, outra geração |
| 0772 | Type: Null | 1772 | B24 | Gen 7, lendária, slug difícil (`type-null`), pontuação |
| 0984 | Great Tusk | 1984 | B31 | Gen 9, slug difícil (`great-tusk`), porte grande |

Cobertura da amostra: 1 mítica (Mew), 1 lendária (Type: Null), 2 slugs difíceis de gerações diferentes, 1 voador+aquático (Gyarados), 1 aquático grande (Lapras), 1 montaria terrestre (Arcanine, além das legadas Charizard/Zekrom), 1 IA especial/neutra (Snorlax), 5 gerações (1, 4, 6, 7, 9) e 6 lotes de origem (B02, B05, B14, B21, B24, B31).

## Fatias

Implementação em **duas fatias com verificação intermediária**, total 9 espécies:

- **Fatia 1 — B05 (4 espécies)**: Gyarados (0130), Lapras (0131), Snorlax (0143) e Mew (0151).
- **Fatia 2 — demais lotes (5 espécies)**: Arcanine (0059, B02), Lucario (0448, B14), Greninja (0658, B21), Type: Null (0772, B24) e Great Tusk (0984, B31).

Os ajustes ficaram nos arquivos de lote de origem, com `done: true`; as outras 1016 espécies não foram alteradas. Não há placeholder restante nas 9 espécies.

## Ajustes por espécie

Só as linhas das 9 espécies piloto em `packages/shared/src/species/b02.ts`, `b05.ts`, `b14.ts`, `b21.ts`, `b24.ts` e `b31.ts` foram alteradas. Modelo voxel, retrato, voz, esfera, drops, atributos de batalha e spawn derivam do catálogo e são gerados de forma procedural.

- **0059 Arcanine** (`b02.ts`): `hostile` → `neutral`; mantido `quad`; paleta laranja/preta/creme; porte 1,51×1,93 → 1,45×1,85; spawn diurno terrestre nos biomas `[0,1,4]`, luz 8–15; `provokedOnly`; montaria terrestre com `mount: { seat: 1.12 }`; voz ajustada (235 Hz, porte 1,18, 2 pulsos).
- **0130 Gyarados** (`b05.ts`): `flying`/`bird` → `aquatic`/`serpent`; porte 1,6×1,95; paleta azul/creme; flags `aquatic` e `flying` (solta em água ou paira fora dela); spawn aquático em qualquer hora, luz 0–15, peso 100, grupo `water`; voz grave (150 Hz, 3 pulsos).
- **0131 Lapras** (`b05.ts`): mantido `aquatic`/`fish`, porte 1,14×1,86; paleta azul-clara/creme; spawn aquático em qualquer hora, luz 0–15; voz 205 Hz, 2 pulsos; sem flag `flying` (aquática pura).
- **0143 Snorlax** (`b05.ts`): `passive`/`quad` → `neutral`/`blob`; porte 1,72×2,2; paleta azul-escura/creme; spawn terrestre diurno/noturno (qualquer hora), luz 0–15, biomas `[0,1]`; `provokedOnly`; voz grave (118 Hz); montaria derivada presente no `MOBS`.
- **0151 Mew** (`b05.ts`): mantido `neutral`/`float`, porte reduzido 1,87×2,43 → 0,95×1,25; paleta rosa; flags `mythical` + `flying`; spawn raro (`weight: 2`, grupo `rare`) nos biomas `[0,1,4,5]`, qualquer hora, luz 0–15; `provokedOnly`; voz mais aguda (760 Hz); esfera ocupada 2151 e captura exigindo Esfera Mestra.
- **0448 Lucario** (`b14.ts`): `hostile`/`quad` → `neutral`/`biped`; porte 1,18×1,58; paleta azul/preta/creme; spawn terrestre em qualquer hora, luz 0–15, biomas `[0,4,1]`; `provokedOnly`; voz 260 Hz, 2 pulsos.
- **0658 Greninja** (`b21.ts`): `aquatic`/`fish` → `aquatic`/`biped`; porte 1×1,55; paleta azul/ciano/creme; mantido spawn aquático noturno, luz 0–7 (`nightSpawn`); voz 345 Hz, 3 pulsos.
- **0772 Type: Null** (`b24.ts`): mantido `neutral`/`quad`; porte 1,42×1,92; paleta cinza-aço; lendária (`isLegendary`, `weight: 4`, grupo `rare`, drops com Cristalita); spawn terrestre em qualquer hora nos biomas `[0,4,3]`; `provokedOnly`; voz 195 Hz; slug `type-null` e nome `Type: Null`.
- **0984 Great Tusk** (`b31.ts`): mantido `hostile`/`quad`; porte 1,9×2,3; paleta marrom/marfim; mantido spawn noturno, luz 0–7 (`nightSpawn`), biomas `[2,4,0]`; voz grave (112 Hz, 2 pulsos); slug `great-tusk`.

## Folha de contato e aprovação

Responsável/aprovador da folha: **Orquestrador F4 (DeepSeek V4.1 Flash)**. A folha versionada está em `docs/piloto-f4/folha.svg` (SVG, 9 espécies, vistas fixas frente/lado/costas, escala comum de 25,6835 px/bloco).

Para reproduzir a folha versionada, selecione arte autoral somente para
Gyarados. Os outros modelos usam o gerador procedural, como na folha:

```bash
node scripts/contact-sheet.mjs --kinds 1059,1130,1131,1143,1151,1448,1658,1772,1984 --art-kinds 1130 \
  --aprovador "Orquestrador F4 (DeepSeek V4.1 Flash)" --out /tmp/opencode/folha-check.svg
```

Saída registrada:

```json
{
  "out": "/tmp/opencode/folha-check.svg",
  "species": 9,
  "views": ["front", "side", "back"],
  "pxPerBlock": 25.6835,
  "approver": "Orquestrador F4 (DeepSeek V4.1 Flash)",
  "legacy": 0,
  "floatingExceptions": 0,
  "invalid": 0
}
```

A folha tem `invalid: 0`, `legacy: 0` e `floatingExceptions: 0`. O teste do piloto regenera a folha e exige igualdade com a versionada e o rodapé “Aprovação responsável: Orquestrador F4 (DeepSeek V4.1 Flash)”. Não foi gerado PNG nesta retomada (opcional).

## Cobertura e validação funcional local

Novo teste `tests/piloto-f4.test.ts` (909 linhas, 15 testes), todo derivado do catálogo e sem snapshots compartilhados; as expectativas são paramétricas sobre as 9 espécies e o próprio catálogo. Cobre ponta a ponta:

1. **Catálogo/ID/esfera/slug**: `speciesByNo`, `speciesByKind`, `speciesBySlug`, `kindOfNo` (`1000+no`), `done`, `legacy: false`, raridade, plano, arquétipo, spawn, esfera `1600+kind` u16, `ballFor` (Pokébola × Esfera Mestra), item, `resolveSpeciesKind` por slug/nome oficial com pontuação/número, `nextForm`, presença nos arquivos `bNN` de origem, drops derivados (sem comida legada, Cristalita para raras) e casos de Mew (mítica), Type: Null (lendária), Gyarados (aquático+voador), Lapras (aquática pura), Arcanine (montaria), Snorlax (provocado/porte), Lucario/Greninja (`biped`) e Great Tusk (porte/slug).
2. **Modelos, retratos e folha**: gera as 9 specs pelo gerador determinístico, valida com `validateSpeciesModel({ complete: true })` e `floatingExceptions` vazio, 10–30 caixas, peças obrigatórias, retratos 96×96 com cache, `findNearDuplicateSilhouettes` (0 pares no limiar 0,965), registro dos 9 e folha de contato com aprovação.
3. **Voz e legenda nos dois Temas**: presets determinísticos e distintos para as 9, eventos `mob_idle/hurt/die_<kind>` válidos no Tema Pokémon (Aurora) e no Clássico, barramento `volumeMobs`, camadas com boca no Aurora e sem boca no Clássico, legendas com nome oficial nos dois Temas.
4. **Spawn natural**: `isSpawnEligible` verdadeiro só em `pokemon`; `SpawnTable(SPECIES, 'classic')` com 0 espécies; `speciesCanSpawnAt` e `profileAllows` para bioma/hora/altura/luz/ambiente; entrada no `POKEMON_SPAWN_TABLE` com peso/grupo; `planPokemonSpawn` em terreno sintético (terra, água e ar); Mew/Type: Null no grupo raro e esferas bloqueadas no Clássico.
5. **Captura, soltura, kept e persistência**: captura e soltura das 9 com a esfera certa (Esfera Mestra para Mew e Type: Null), `kept: true`, `home` para raras, recusa de soltura aquática pura em terra, volume de água inteiro para Gyarados/Lapras em tanque raso/fundo, Gyarados solto fora da água pairando; Mew recusa Pokébola e só aceita Esfera Mestra, devolvendo Mestra ao soltar kept; `restoreEntity` sobrevive a serialização JSON e descarta as 9 no Clássico; teste com servidor real (`openWorld` com SQLite) grava `saveAll`, reabre o mundo e restaura os 9 `kept` (com `home` das raras), e `convertWorldTheme('classic')` cria backup e remove os 9.
6. **Montaria Arcanine**: captura, solta kept, `MOBS[1059].mount.seat === 1.12`, `mountPlayer`/`dismountPlayer` com altura do jogador e mensagens de montaria.
7. **Duelos/batalha**: `battleStats` derivado dentro dos limites de tipo/HP/ataque/defesa e `startBattle` + ações até o fim do duelo para as 9, preservando a esfera ocupada.
8. **Pokédex virtualizada**: `tests/piloto-f4.test.ts` usa o DOM falso, diário de 9/1025, `guide.record` de Mew, filtro por slug/nome (incluindo `type-null`, `great-tusk`, `mew`, `arcanine`) e grade virtual com busca/estados.
9. **Comandos por tema**: `/summon type-null`, `/summon Type: Null`, `/summon great-tusk`, `/summon Great Tusk`, `/summon arcanine`, `/summon mew`, `/give … esfera_ocupada_1772`, `3372`, `esfera_ocupada_1984`, `3584` bloqueados no Clássico com orientação do tema Pokémon; legado (`/summon vuvu`, `/give … 1600`) continua liberado no Clássico; no mundo Pokémon os slugs/nomes e esferas são aceitos (`/summon`, `/give` por nome e ID, incluindo `esfera_mestra`).

Validação executada nesta retomada (worktree `f4`, branch `feat/f4`):

- `npx vitest run tests/piloto-f4.test.ts`: **15/15 testes passando** (1 arquivo, 3,65 s de testes; 7,71 s de execução).
- `npm run check` (typecheck + Vitest): **verde** — 92 arquivos, 760 testes passando, typecheck sem erros; duração do Vitest 100,18 s.
- `node scripts/generate-species.mjs --check`: **`ok: 1025 espécies, 71 lendárias, 22 míticas`**.
- `node scripts/contact-sheet.mjs --kinds 1059,1130,1131,1143,1151,1448,1658,1772,1984 --aprovador "Orquestrador F4 (DeepSeek V4.1 Flash)"`: `species: 9`, `invalid: 0`, `legacy: 0`, `floatingExceptions: 0` (e SVG idêntico ao versionado).

Preservação e integração com a fundação (também exercitadas pela suíte geral): mundo Clássico sem espécies novas/legado intacto (`tests/world-theme.test.ts`, `tests/spawn.test.ts`, `tests/species.test.ts`), dois Temas visuais no mesmo mundo e export filtrado de áudio (`tests/voice.test.ts`, `tests/audio.test.ts`, `tests/captions.test.ts`), captura/soltura/persistência (`tests/capture.test.ts`, `tests/storage.test.ts`), montaria (`tests/mount.test.ts`), duelos (`tests/realismo-batalha.test.ts`) e Pokédex (`tests/pokedex.test.ts`). Dois clientes com Temas visuais diferentes usam o mesmo mundo Pokémon e recebem o áudio/legenda do Tema local; o tema do mundo (`classic`/`pokemon`) é metadado do servidor e não muda com o Tema visual do cliente.

## Desempenho

As 9 espécies entram no mesmo caminho procedural das 1013 novas, sem código especial de modelo/retrato/voz. A folha de contato e os retratos usam as mesmas funções determinísticas do cliente. A referência de desempenho com **carga sintética equivalente ao catálogo final** está em `docs/desempenho-modelos.md` (medição de F2a, não reexecutada nesta retomada): 1013 modelos em 32 lotes, 17.569 caixas (média 17,34, faixa 10–24), carga das 1013 specs em 1653 ms, 15,8 MB de heap após as specs, 0 silhuetas quase idênticas no limiar 0,965, bundle inicial 1.385.876 B brutos / 356.934 B gzip / 292.370 B brotli dentro dos tetos de 1.450 KiB / 400 KiB, e limite conservador de 96 criaturas visíveis (634 draw calls, p95 18,0 ms) no renderizador por software. O piloto não altera esse orçamento: o gerador/lote é o mesmo e os ajustes são apenas dados do catálogo.

## Medição de tokens e retângulo de custo

Estimativas conservadoras baseadas no tamanho real da tarefa (duas fatias + retomada após falha do worker anterior), não em medidor de faturamento do provedor. Para o piloto de 9 espécies: **pico de contexto ~150–250k tokens** e **tokens totais por sessão ~180–280k** (somando leitura, edição, testes, folha e documentação).

| Componente | Estimativa conservadora | Natureza |
|---|---:|---|
| Leitura/entendimento das fundações (docs e APIs de F1/F1b/F2a/F2b/F3a/F3b, schemas de save/protocolo, testes existentes, catálogo de 1025) | ~80k tokens | Fixo por sessão/lote |
| Retrabalho da fundação/retomada (retomada após falha do worker anterior, releitura do diff, reexecução de testes; **nenhuma alteração de código da fundação** foi necessária nesta retomada) | ~30k tokens | One-off do F4, não repetível por lote |
| Artefatos específicos do piloto (`tests/piloto-f4.test.ts` com 909 linhas, revisão/geração da folha, este documento) | ~60–80k tokens | One-off do piloto, não escala por lote |
| Edição/testes repetíveis por espécie (ajuste de 1 linha no arquivo de lote + validação paramétrica derivada do catálogo) | **≤5k tokens/espécie** (conservador; custo marginal esperado ~1–2k, sem snapshots nem arte por espécie) | Repetível por espécie |

**Justificativa do ≤5k/espécie**: a geração é procedural — modelo voxel, retrato, preset de voz, esfera/ID, drops, atributos de batalha e spawn são derivados do catálogo; a edição por espécie é uma linha de tuning no `bNN.ts`, e os testes são paramétricos sobre o catálogo (sem arquivos de arte/snapshot por espécie). O teto de 5k é, portanto, folgado (5–10× o custo marginal de edição), reservando espaço para revisão e correções pontuais.

**Fórmula do mapa** — `⌊(320k − custo fixo medido) / custo conservador por espécie⌋`, com teto 36 e reserva de 20%:

- Custo fixo combinado conservador (leitura/entendimento + retrabalho one-off): **110k tokens**.
- Sem reserva: `⌊(320k − 110k) / 5k⌋ = ⌊42,0⌋ = 42` → **teto 36**.
- Com reserva de 20% (orçamento útil = 320k × 0,8 = 256k): `⌊(256k − 110k) / 5k⌋ = ⌊29,2⌋ = 29`.
- Sensibilidade: com custo fixo de 90k, o resultado com reserva seria 33; mesmo no limite conservador de 110k o resultado (29) permanece na faixa atual de **29–36**. Se o custo medido por espécie passasse de 5k (ex.: 5–7k), o resultado cairia para ~24; acima de 7k, para 16–18.

**Recomendação explícita**: **manter os lotes atuais de 29–36 espécies**, sem redimensionar. A geração procedural sustenta custo repetível ≤5k/espécie e a reserva de 20% ainda cabe no limite inferior da faixa. Caso medições futuras mostrem >5k/espécie, o redimensionamento (ex.: ~24 para 5–7k ou 16–18 para >7k) exigiria **criar/dividir issues, atualizar faixas de lotes, registros e dependências** antes de liberar os lotes. A decisão final será publicada na issue #1 pelo orquestrador.
