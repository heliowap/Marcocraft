# Arte voxel — vigésimo quinto lote da escala

Este lote **fecha 100% da Geração 1 (Kanto, #001–#151)** no catálogo de
modelos autorais, além das **12 criaturas legadas** do mundo Clássico que
permanecem intocadas por regra do projeto. As doze últimas espécies
procedurais não legadas que restavam de Kanto (em B04 e B05) recebem arte
autoral, e o lote já inicia Johto com a linha completa
`Hoppip → Skiploom → Jumpluff`.

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0106 | Hitmonlee | Lutador marrom-tan de cabeça lisa, olhos focados sob sobrancelha, pernas longas com faixas claras, pés creme de base vermelha e braços em pose de chute |
| 0107 | Hitmonchan | Boxeador marrom de luvas vermelho-rosadas grandes, cinto preto, túnica branca e sapatos bordô |
| 0116 | Horsea | Cavalo-marinho azul-céu de focinho tubular, olhos vermelhos, listras claras no ventre e cauda enrolada em espiral |
| 0117 | Seadra | Cavalo-marinho azul-ardósia escuro de focinho tubular longo, coroa de espinhos claros, placas amarelo-creme e barbatana dorsal |
| 0118 | Goldeen | Peixe laranja-avermelhado de chifre creme pontiagudo acima dos olhos, olhos escuros grandes, peitorais e véu caudal branco-rosados |
| 0119 | Seaking | Peixe laranja robusto de chifre de rinoceronte longo em três degraus, dorsal alta e véus claros |
| 0125 | Electabuzz | Humanoide amarelo de listras pretas, faixa/máscara preta nos olhos, orelhas com pontas pretas e garras claras |
| 0126 | Magmar | Lagarto de fogo vermelho-coral de faixas amarelas no peito, duas chamas com pontas amarelas na coroa e bico bege largo |
| 0127 | Pinsir | Besouro marrom-escuro bípede de abdômen sulcado, grandes pinças creme curvas com dentes e garras claras |
| 0187 | Hoppip | Bolinha rosa de olhos amarelos grandes, sorriso fino em U, orelhas de pontas escuras e duas frondes verdes em V |
| 0188 | Skiploom | Planta verde de folhas laterais largas, corola amarelo-creme com miolo claro no topo e olhos vermelho-coral |
| 0189 | Jumpluff | Corpo azul-índigo com três pompons grandes de algodão branco-creme (um na cabeça sobre folhinhas verdes e dois nas mãos) e olhos rosados |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes foram **só inserções** em B04, B05 e B07 contra `origin/main`
da época (`41db0f7`, após o lote 24): as **62 entradas autorais prévias**
desses três chunks ficaram **byte a byte idênticas** (verificadas por
SHA-256 da linha codificada de cada chave) e `git diff -U0 origin/main`
tem **0 linhas removidas** nos três arquivos `data/art/*.ts`. Nenhuma das
12 espécies legadas foi tocada e `generate-species.mjs` nunca recebeu
`--force-batches`.

Contagens medidas após `encodeSpeciesArtEntry`/`decodeSpeciesArtEntry`
e `compileSpeciesArt` (fonte da verdade do compilador):

- Hitmonlee 30, Hitmonchan 29, Horsea 28, Seadra 29, Goldeen 30,
  Seaking 26 (total B04 novo: 172 caixas);
- Electabuzz 29, Magmar 29, Pinsir 30 (total B05 novo: 88 caixas);
- Hoppip 29, Skiploom 28, Jumpluff 29 (total B07 novo: 86 caixas);
- **Total: 346 caixas novas** (nenhuma espécie precisou de
  `allowFewerBoxes`, todas entre 26 e 30 caixas), levando o catálogo a
  **313 espécies autorais e 9.010 caixas** (antes: 301 e 8.664).

Com 12 modelos autorais novos, as 36 capturas (12 espécies × temas
Aurora, Clássico e Pokédex) foram conferidas. Horsea e Seadra tiveram
timeout de espera no palco Clássico na primeira corrida em lote e foram
recapturados normalmente na segunda; Goldeen e Hoppip foram recapturados
após os ajustes abaixo e conferidos nos três temas.

## Leitura cega

Dois revisores independentes em sessões novas, sem nomes, referências ou
gabarito, avaliaram 12 amostras cada par recebendo um par de imagens por
amostra (`r-*` = retrato frontal recortado da Pokédex e `*-aurora.png` =
captura em jogo no tema Aurora), sem acesso a shell ou manifestos.

### Primeira rodada (antes dos ajustes de Goldeen e Hoppip)

| Amostra | Espécie real | 1º palpite | Confiança | 2º palpite |
|---|---|---|---|---|
| p1 | Pinsir | **Pinsir** | 88% | Stantler |
| p2 | Skiploom | **Skiploom** | 88% | Bellossom |
| p3 | Electabuzz | **Electabuzz** | 72% | Elekid |
| p4 | Hitmonlee | **Hitmonlee** | 78% | Tyrogue |
| p5 | Hitmonchan | **Hitmonchan** | 97% | Hitmonlee |
| p6 | Goldeen | Magikarp | 97% | Goldeen |
| q1 | Seaking | Magikarp | 95% | Goldeen |
| q2 | Jumpluff | **Jumpluff** | 88% | Oddish |
| q3 | Magmar | **Magmar** | 72% | Magby |
| q4 | Seadra | **Seadra** | 82% | Horsea |
| q5 | Hoppip | Pumpkaboo | 75% | Hoppip |
| q6 | Horsea | **Horsea** | 95% | Seadra |

Na primeira leitura foram **9/12 no 1º palpite** (Pinsir, Skiploom,
Electabuzz, Hitmonlee, Hitmonchan, Jumpluff, Magmar, Seadra e Horsea). Os três desvios têm causa geométrica clara registrada
pelos próprios revisores:

- **Goldeen e Seaking lidos como Magikarp**: no retrato frontal de
  `paintModelPortrait` (ordenado por `z - d/2`), o chifre de Goldeen
  estava atrás da face da cabeça (só a ponta aparecia, lendo como
  barbatana dorsal de Magikarp) e a cauda em véu não aparecia larga.
  Seaking tem o mesmo padrão de peixe laranja de boca clara e chifre
  central compacto em projeção frontal.
- **Hoppip lido como Pumpkaboo**: a boca preta era um retângulo vazado
  grande (`0,15 × 0,12`), lida como boca de abóbora *jack-o'-lantern*.

### Ajustes pós-leitura e segunda/terceira rodadas

1. **Goldeen**: chifre creme passou a nascer na testa acima da linha
   dos olhos e projetado para `-Z` (à frente da cabeça), afilando em
   três degraus até `maxY = 1,20`; olhos grandes escuros sólidos com
   ponto minúsculo de brilho (sem faixa escura contínua que leu como
   máscara na rodada intermediária); véu caudal mantido atrás do tronco
   e alargado lateralmente sem subir acima da cabeça (evitando halo).
2. **Hoppip**: a boca virou um sorriso fino em U (`0,028` de espessura,
   cantos levemente mais altos).

Numa rodada intermediária com revisor novo (4 imagens), **Hoppip foi
nomeado exatamente em 1º palpite (97%)** e Goldeen foi lido como
"Linoone de Galar" (85%) porque o chifre descia cortando os olhos em
duas metades (fazendo faixa preta horizontal). Corrigido o chifre para
acima dos olhos e refeita a captura nos três temas, um **terceiro revisor
novo** leu Goldeen em **1º palpite: Goldeen (confiança 55%, 2º palpite
Magikarp)**, citando como evidências o chifre creme na testa distinto da
barbatana dorsal, o ventre branco, as barbatanas/véus grandes branco-
rosados e a cabeça compacta.

### Resultado final do lote

- **11 das 12 espécies (91,7%) têm nome exato em 1º palpite em leitura
  cega por revisor independente novo** (9 na primeira rodada + Hoppip e
  Goldeen nas rodadas de confirmação com revisores novos). Para as 11,
  o aceite individual combina a confirmação cega com a inspeção das
  capturas nos três temas.
- **Seaking (#119)** — aceite individual documentado: na leitura cega
  foi lido como Magikarp (95%, 2º palpite Goldeen), não sendo nomeado
  Seaking de primeira. O modelo é **fiel à arte oficial moderna da
  folha de referência** (verificado por comparação direta lado a lado
  na prancha e nos cartões retrato capturados): tronco laranja
  substancialmente mais robusto (`meta` 0,99 × 1,59 contra 0,78 × 1,20 de
  Goldeen e ~0,8 × 1,2 de Magikarp no catálogo), **chifre de rinoceronte
  enorme em três degraus** até o topo de 1,59 m, **barbatana dorsal
  alta serrilhada** e cauda em leque com raios claros. No retrato
  frontal (que é ortográfico em X/Y) e nas capturas 3D do mundo Aurora,
  Clássico e Pokédex, ele se distingue claramente de Magikarp (que tem
  barbatanas amarelas pequenas, bigodes laterais e corpo mais delgado
  curvo) e de Goldeen (menor, chifre muito mais fino e curto, mais
  branco nas nadadeiras). Como o padrão estrutural é o de peixe laranja
  com chifre central, um revisor sem contexto confunde com o peixe
  laranja icônico (Magikarp); a distinção fica evidenciada na inspeção
  direta lado a lado com os irmãos e com o oficial. Aceitamos Seaking
  com essa evidência visual direta, sem alterar entradas anteriores
  para contornar a leitura cega.

## Desempenho e validação

Passada única completa executada na branch (`281ffb1` e commit do
documento): `build-species-art.mjs --write` (prova de só inserções
acima), `generate-species.mjs --check` (1025 espécies, 313 autorais,
9.010 caixas), `npm run typecheck`, os 45 testes de
`arte-voxel`/`arte`/`modelos`/`species` e `npm run build` passaram.
No `bench-models.mjs` (orçamentos verdes em `withinBudget`):

- bundle inicial: **1.413.386 B brutos / 368.242 B gzip** (tetos
  1.484.800 / 409.600 B);
- maior carregamento de geração com chunk compartilhado: **24.243 B
  brutos / 7.989 B gzip** (teto 24.576 B);
- p95 de frame com 96 criaturas: **12,1 ms** (teto 33,3 ms).

Observação de margem de bundle: o chunk `art-b04` ficou em ~23,8 KB e
`maxGeneration` em 24.243 B (333 B abaixo do teto de 24.576 B), porque
essa faixa acumula 30 entradas autorais densas. Fica registrado que
**futuros lotes não devem adicionar espécies em `b03.ts` nem em
`b04.ts`** sem antes reduzir compactação de outras entradas — próximos
alvos devem priorizar `b06.ts`–`b22.ts`.
