# Modelos voxel, retratos e desempenho (F2a)

## Fronteira e carregamento lazy

- **Metadados síncronos**: `SpeciesModelMeta` (`plan`, `width`, `height`, `palette`, `seed`) continua no catálogo compartilhado (`packages/shared/src/species/types.ts`, `placeholder.ts`). `MOBS`/`ITEMS` não recebem caixas: as 1013 espécies novas mantêm o fallback de 1 caixa de `buildSpeciesDef` em `packages/shared/src/mobs.ts`; os 12 legados e os 3 mobs clássicos continuam em `LEGACY_MOBS`.
- **Gerador determinístico**: `packages/shared/src/species/model.ts` constrói 10–30 caixas a partir de `plan/palette/size/seed`, sem DOM, Three.js ou `Math.random()`. Cada plano (`quad`, `biped`, `bird`, `fish`, `serpent`, `insect`, `blob`, `plant`, `float`, `mech`) tem peças de corpo/cabeça/membros/cauda/asas quando cabem. O mesmo módulo valida paleta, limites, peças soltas (`floating: true` é a exceção justificada), porte/altura, silhueta e compara silhuetas (frente + lado, 32×32, IoU; limite 0,965).
- **32 módulos lazy**: `packages/client/src/species/models/b01.ts` … `b32.ts` (um por geração/lote). `packages/client/src/species/models/index.ts` só contém 32 `import()` dinâmicos; `loader.ts` (`loadSpeciesModel(kind)`) carrega o lote uma vez, deduplica promessas em voo e registra as specs no `registry.ts`. `batch.ts` gera as espécies do lote a partir do catálogo. O `MOBS`/`ITEMS` compartilhado não importa esses módulos.
- **API de arte dos lotes**: `packages/client/src/species/registry.ts` expõe `registerSpeciesModel/registerSpeciesModels`, `registerSpeciesPalette`, `registerSpeciesPortrait`, `registerSpeciesArt`, e consultas `speciesModel`, `speciesPalette`, `speciesPortraitOverride`, `speciesArtVersion`, `registryStats`.
- **Fallback e troca**: `EntityView` de espécie nova monta o fallback de 1 caixa na hora, dispara `loadSpeciesModel` e troca a malha quando o lote resolve, mantendo nome, luz e posição. Falha de import ou `undefined` preservam o fallback. `dispose()` invalida o callback pendente: entidade removida durante o carregamento não adquire geometria nem mexe no grupo.
- **Legados**: os 12 modelos Aurora de `auroraCreatures` (`entities.ts`) e os modelos Clássico de `LEGACY_MOBS` (`mobs.ts`) não foram alterados; usam o caminho síncrono antigo. `portrait()` dos 12 legados mantém o desenho original e devolve um canvas novo por chamada.
- **Retrato data-driven**: `packages/client/src/species/portrait.ts` desenha as caixas do modelo registrado (ou o fallback da paleta) em canvas 96×96, sem WebGL, com cache LRU de 48 canvases (`PORTRAIT_CACHE_LIMIT`). A Pokédex só pede retratos para cartões visíveis de espécies descobertas. Se a espécie ainda não foi renderizada na sessão, o cartão solicita seu lote lazy e atualiza o canvas assim que o modelo chega.

## Dono dos recursos e limpeza

- **Geometria compartilhada por espécie/tema/peça**: `voxels.ts` (`acquireSharedGeometry`/`releaseSharedGeometry`) mantém um cache por chave `kind:tema:hash-da-spec:peça`, com contagem de referências e até `SHARED_GEOMETRY_IDLE_LIMIT = 192` geometrias ociosas antes de descartar. Criaturas da mesma espécie/tema compartilham a mesma `BufferGeometry`.
- **Materiais**: há um material-base por tema/atlas (`materialTemplates`, compartilhado) e cada criatura recebe um clone raso (1 material para todas as peças da criatura). Isso é necessário porque `LitMaterials` altera `material.color` por indivíduo (luz/vermelho de dano); não há um material único por espécie nem por caixa, e o número de materiais ativos acompanha as criaturas visíveis.
- **Propriedade/limpeza**: `LitMaterials` agora deduplica materiais por `Map`, tem `remove(root)` para troca de malha e `clear()`; `disposeModel(root)` devolve geometrias compartilhadas ao cache (ou dispõe as privadas), dispõe cada material próprio uma vez e nunca descarta texturas compartilhadas. No `EntityView`, a troca de fallback remove o modelo antigo do `LitMaterials`, do grupo e chama `disposeModel`; `dispose()` limpa `LitMaterials` e descarta o grupo.
- **Ociosidade**: `sharedGeometryStats()` reporta `cached/active/idle/activeRefs`; `clearSharedGeometryCache()` libera geometrias ociosas (ou tudo em teste).

## Orçamento de bundle

Medido no build de produção (`npm run build -w @marcocraft/client`, Vite 5.4.21, Node 24.23.0) e `node scripts/bench-models.mjs`. Valores brutos são os servidos hoje por `packages/server/src/web.ts` (sem compressão); gzip/brotli são apenas referência de transporte futuro.

| Item | Base F1 (`a757420`) | F2a | Variação |
|---|---:|---:|---:|
| JS de entrada, bruto | 1.273.354 B | 1.301.166 B | +27.812 B (+2,18%) |
| JS de entrada, gzip -9 | 329.369 B | 339.029 B | +9.660 B |
| JS de entrada, brotli | 268.845 B | 276.557 B | +7.712 B |
| Inicial total (JS+CSS+fonte), bruto | 1.358.064 B | 1.385.876 B | +27.812 B |
| Inicial total, gzip -9 | — | 356.934 B | — |
| Inicial total, brotli | — | 292.370 B | — |
| Chunks de modelo `bNN` | 0 | 32 arquivos, 108–113 B cada | — |
| Chunk compartilhado `batch-*.js` | — | 225 B | — |
| Geração (bNN + batch), bruto | — | 338 B máx. | — |
| Geração (bNN + batch), gzip/brotli | — | 323 B / 294 B máx. | — |

**Tetos na medição F2a**: inicial total bruto ≤ **1.450 KiB** (1.484.800 B), gzip ≤ **400 KiB** (409.600 B), por geração bruto ≤ **2 KiB** (2.048 B). Medido: 1.385.876 B / 356.934 B / 338 B — todos dentro do teto. O acréscimo inicial é o gerador/loader/registro/retrato (~27,7 KB brutos), não as caixas; as caixas são calculadas sob demanda e nenhuma das 1013 specs vai para o bundle inicial. `docs/desempenho.md` registra a base histórica de ~848 KB do JS principal antes do catálogo F1; a base F1 acima foi reconstruída e medida para isolar o delta de F2a.

### Medição do piloto de arte autoral (handoff, dez/2026)

Com a arte autoral compilada embutida nos próprios chunks de lote (o Vite os
fundiu por serem módulos pequenos de importação única), build de produção:

| Chunk de lote | Bruto | gzip -9 | Espécies com arte |
|---|---:|---:|---|
| b01 (gen 1a) | 2.825 B | 1.039 B | 4 (Butterfree, Pidgey, Spearow, Ekans) |
| b03 | 2.219 B | 668 B | 2 (Bellsprout, Magnemite) |
| b04 | 763 B | 356 B | 1 (Gengar) |
| b05 | 1.888 B | 793 B | 3 (Magikarp, Gyarados, Ditto) |
| b16 | 1.988 B | 819 B | 3 (Victini, Samurott, Roggenrola) |
| b21 | 863 B | 379 B | 1 (Bunnelby) |

Os seis chunks somam 10.546 B brutos / 4.054 B gzip, incluindo os stubs.
Descontando o stub por lote, a média do piloto é de aproximadamente
**700 B brutos / 230 B gzip por espécie**. Uma extrapolação linear para
32 espécies dá **~22 KiB brutos / ~7 KiB gzip**, antes de medir o efeito
da compressão em um lote cheio. O pior carregamento medido (b01 + batch)
foi de **3.165 B brutos / 1.308 B gzip**, acima do teto histórico de 2 KiB.
O total inicial (JS + CSS + fonte) mediu **1.413.392 B brutos / 368.238 B gzip**, dentro
dos dois limites. **O teto bruto por geração aprovado para a escala é
24 KiB (24.576 B)**, medido pelo `scripts/bench-models.mjs` e incluindo o
chunk compartilhado. Os limites de carregamento inicial permanecem em
1.450 KiB brutos e 400 KiB gzip.

## Carga sintética equivalente ao catálogo final

`packages/client/src/species/bench.ts` + `scripts/bench-models.mjs` carregam as 1013 espécies pelos 32 lotes e renderizam criaturas em Chromium headless com SwiftShader (`--enable-precise-memory-info`), sem servidor. Cada rodada aquece 8 quadros e mede 36 quadros com `gl.finish()`, reportando p50/p95 do tempo de render.

- Modelos carregados: **1013** em **32 lotes** (1013 registrados, 0 geometrias antes de instanciar).
- Caixas geradas: **17.569** (média **17,34**/espécie, faixa 10–24; todas as 1013 válidas).
- Tempo de carga das 1013 specs (32 `import()` + geração): **1653 ms** nesta execução.
- Heap após carregar o catálogo (specs): **15,8 MB**.
- Sem silhuetas quase idênticas: `findNearDuplicateSilhouettes` retorna **0** pares no limiar 0,965 (IoU frente+lado).

| Criaturas | Malhas | Draw calls | Triângulos | Frame p50 | Frame p95 | Frame máx | Heap |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 | 0,1 ms | 0,3 ms | 1,0 ms | 17,2 MB |
| 32 | 206 | 206 | 6.420 | 1,4 ms | 4,6 ms | 7,6 ms | 18,7 MB |
| 64 | 419 | 419 | 12.876 | 9,6 ms | 23,4 ms | 34,7 ms | 21,1 MB |
| 96 | 634 | 634 | 19.584 | 6,0 ms | 18,0 ms | 23,7 ms | 30,2 MB |
| 128 | 844 | 844 | 26.316 | 7,6 ms | 20,4 ms | 21,1 ms | 39,6 MB |
| 192 | 1.267 | 1.267 | 40.116 | 12,6 ms | 22,9 ms | 276,2 ms | 45,5 MB |
| 256 | 1.686 | 1.685 | 53.316 | 24,5 ms | 64,2 ms | 82,3 ms | 64,3 MB |
| 384 | 2.534 | 2.533 | 79.536 | 28,6 ms | 86,7 ms | 112,8 ms | 71,5 MB |

**Limite medido de criaturas na tela**: com orçamento de 30 fps (frame p95 ≤ 33,3 ms) no renderizador por software desta máquina, **96 criaturas** (≈634 draw calls, ≈19,6 mil triângulos, p95 18,0 ms nesta rodada; até 32,6 ms em rodada anterior) é o limite conservador adotado; **128** também passou (p95 20,4 ms; 32,1 ms na rodada anterior), **192** é instável (22,9 ms nesta rodada, 45,2 ms na anterior, com pico de 276 ms) e **256/384** reprovam (p95 64,2/86,7 ms). A média é ~6,6 malhas/draw calls por criatura (corpo/cabeça/membros/cauda/asas por pivô). A orientação prática é manter até ~96 criaturas visíveis simultâneas no cliente (128 no máximo em máquina folgada) e reavaliar em GPU real; a variabilidade vem do SwiftShader/CPU compartilhada.

Comparação com `docs/desempenho.md`: o diagnóstico anterior media a cena do mundo em software (47 quadros em 5 s, 66 draw calls, ~93–160 mil triângulos) e o JS inicial em ~848 KB antes de F1. Aqui o custo novo é +27,7 KB brutos no inicial (0,34 KB por geração carregada) e ~6,6 draw calls por criatura; o limite de 96 criaturas acima é uma medição sintética de modelos, não substitui a medição de quadro do mundo em GPU física.

## Validação

- `tests/modelos.test.ts`: paramétrico nas 1025 (1013 modelos completos + 12 legados), 1025 retratos, limites 10–30, paleta vazia, peça solta/justificada, porte incoerente, silhuetas quase idênticas, fallbacks fora das regras de silhueta, fronteira lazy (32 `import()`), loader/deduplicação, API de registro, fallback→modelo, remoção durante carregamento, falha de import, geometria compartilhada, materiais por indivíduo, cache LRU de retrato e 12 legados Aurora.
- `tests/arte.test.ts`: valida os modelos gerados e cores das 1013 novas; `tests/creature-look.test.ts`: 15 mobs clássicos/legados e fallback das novas.
- `tests/e2e-web/models.spec.ts`: carrega uma espécie nova (Ivysaur, kind 1008) nos dois Temas no Chromium; `node scripts/contact-sheet.mjs --batch 1 ...` gera a folha do lote sem erros.
