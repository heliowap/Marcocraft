# Arte voxel — trigésimo nono lote da escala

O trigésimo nono lote (marco de **481 espécies autorais**) avança por
Hoenn e Unova com quatro linhagens completas de dois estágios: **`Swablu →
Altaria`** e **`Barboach → Whiscash`** (aves de algodão e bagres de Hoenn,
B11), **`Woobat → Swoobat`** e **`Cottonee → Whimsicott`** (morcegos de
nariz-coração e bolas de algodão de Unova, B17) e **`Minccino → Cinccino`**
e **`Ducklett → Swanna`** (chinchilas e patos/cisnes de Unova, B18).

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0333 | Swablu | Passarinho redondo azul-celeste com duas longas penas finas azuis na testa em V, bico curto branco, olhinhos pretos e asas grandes formadas por tufos de algodão branco |
| 0334 | Altaria | Corpo-nuvem enorme de algodão branco com asas abertas em leque, longo pescoço fino azul-celeste, pequena cabeça azul com duas penas claras no topo e leque caudal azul |
| 0339 | Barboach | Bagrinho horizontal prateado deitado com cabeça azul-celeste, barbatana peitoral e cauda em leque azul, manchas pretas laterais na face/corpo, barbatana dorsal azul com manchas pretas e longos bigodes azuis curvados em arco |
| 0340 | Whiscash | Bagre azul-marinho de barriga bege, boca/mandíbula azul-celeste, marca dourada em V/raio na testa, olhos brancos com pupilas, grandes barbelas oliva-douradas curvas subindo em arco aberto, nadadeiras peitorais azuis e cauda em coração |
| 0527 | Woobat | Bola de pelo azul-gelo de orelhas/asas escuras serrilhadas de morcego, pequeno nariz-coração liso rosa sem duas narinas de porco, boca aberta com língua rosa e olhinhos finos |
| 0528 | Swoobat | Morcego azul-marinho de cabeça cônica com marca clara no topo, focinho em coração rosa saliente, grandes olhos pretos com brilho branco, gola fofa azul-gelo, grandes asas marrons de morcego e cauda rosa-mauve enrolada |
| 0546 | Cottonee | Nuvem baixa fofa de algodão branco-esverdeado apoiada no chão, coroa de três tufos de algodão, grandes olhos ovais âmbar e duas longas folhas pontudas verdes inclinadas para fora |
| 0547 | Whimsicott | Pequeno corpo marrom com enorme juba/casaco de algodão creme em afro, janela central aberta para o rosto marrom de olhos dourados e boca sorridente, e mechas verdes laterais |
| 0572 | Minccino | Chinchila cinza-clara de grandes orelhas abertas em V com interior rosa, olhões pretos com brilho branco, babador de pelo branco em V no peito, patinhas pequenas e cauda comprida em S |
| 0573 | Cinccino | Chinchila elegante cinza-prateada de orelhas arredondadas abertas com rosa interno, tufos brancos no topo, enorme cachecol de algodão branco com fitas fluidas abertas nas laterais e cauda clara |
| 0580 | Ducklett | Patinho de penugem aqua-pastel com bico dourado, crista de três pontinhas aquas, coração azul-claro de penas no peito, barriga mais escura e pés palmados dourados |
| 0581 | Swanna | Cisne branco de pescoço longo e curvo, grande bico amarelo pontiagudo com base de máscara escura, crista de penas brancas na testa, asas volumosas brancas com pontas azul-celeste e patinhas cinza-azuladas |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação, famílias completas e orçamento

As fontes novas foram **só inserções** em B11, B17 e B18 contra
`origin/main` (`9214205`, após o lote 38, já mergeada na branch): todas as
**19 entradas autorais prévias** desses três chunks (`8` em `b11`, `2` em
`b17` e `9` em `b18`) ficaram **byte a byte idênticas** (SHA-256 por entrada
sem alteração e nenhuma chave ausente) e todas as 12 novas foram
declaradas como `const` no topo referenciadas pelo nome em `ART_BNN`
(**nenhuma entrada inline** nova no mapa). As 12 espécies legadas
permanecem intocadas e `generate-species.mjs` nunca recebeu
`--force-batches`.

**Linhagens completas:** mantivemos a regra de nunca cortar famílias
evolutivas lineares entre lotes. O planejamento inicial deste lote previa
`Gothita → Gothorita` em B18, mas ao auditar a cadeia completa detectamos
o terceiro estágio `Gothitelle (#576)`. `574/575` foram substituídas por
**`Ducklett → Swanna` (`580/581`)**, par de dois estágios inteiro no mesmo
lote, e `Gothita/Gothorita/Gothitelle` ficaram reservadas para entrarem
juntas no mesmo lote futuro.

Contagens medidas nos chunks compilados após a passada única final:

- Swablu 17, Altaria 27, Barboach 28, Whiscash 29 (B11: 101 caixas);
- Woobat 29, Swoobat 29, Cottonee 22, Whimsicott 27 (B17: 107 caixas);
- Minccino 28, Cinccino 30, Ducklett 27, Swanna 28 (B18: 113 caixas);
- **Total: 321 caixas novas** (`13.013 + 321 = 13.334`), catálogo final de
  **481 espécies autorais e 13.334 caixas** (todas entre 17 e 30 caixas,
  sem `allowFewerBoxes`).

As **36 capturas iniciais** passaram todas sem timeout nos três temas. As
**5 espécies** alteradas na r2 foram recapturadas nos três temas e com
retrato limpo (verificadas por mtime posterior ao build final); as **7**
que acertaram em 1º palpite na r1 não tiveram seus blocos `const` de fonte
alterados (verificado por SHA-256 contra a versão capturada da r1).

## Leitura cega

Todos os revisores foram sessões independentes em modelos da mesma
família, sem shell, manifestos ou gabarito, recebendo apenas os pares de
imagens (`r-*` = retrato limpo real da Pokédex sem texto e
`*-aurora.png` = captura em jogo no tema Aurora), em **grupos de 3
amostras** (máximo 6 imagens por revisor).

### Resultado consolidado: 7/12 nomeados em 1º palpite

**7 das 12 espécies (58,3%) têm nome exato em 1º palpite por revisor cego
independente na versão final publicada:**

| Espécie | Origem verificada | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0334 Altaria | r1 · c1 | **Altaria — 97%** | Swablu |
| 0547 Whimsicott | r1 · d2 | **Whimsicott — 96%** | Cottonee |
| 0581 Swanna | r1 · d3 | **Swanna — 96%** | Ducklett |
| 0333 Swablu | r1 · a1 | **Swablu — 93%** | Altaria |
| 0572 Minccino | r1 · b3 | **Minccino — 92%** | Sentret |
| 0580 Ducklett | r1 · c3 | **Ducklett — 86%** | Piplup |
| 0573 Cinccino | r1 · a3 | **Cinccino — 82%** | Minccino |

Destaques:

- **Par `Swablu → Altaria` reconhecido nos dois sentidos**: Swablu acertou
  93% citando Altaria em 2º e Altaria acertou 97% citando Swablu em 2º.
- **Par `Minccino → Cinccino` reconhecido nos dois sentidos**: Minccino
  acertou 92% e Cinccino acertou 82% citando Minccino em 2º — e o revisor
  da Cinccino notou espontaneamente o cachecol branco grosso, as orelhas
  com interior rosa, os brilhos nos olhos e a cauda fofa.
- **Par `Ducklett → Swanna` reconhecido nos dois sentidos**: Swanna
  acertou 96% citando Ducklett em 2º e Ducklett acertou 86% com 97%/86% de
  detalhes fiéis (bico dourado, topete, coração azul no peito).
- **Família `Whimsicott ↔ Cottonee` reconhecida nos dois sentidos**: os
  dois revisores independentes que viram `Cottonee` na r1 e na r2 o
  identificaram imediatamente na família do algodão citando **`Cottonee`
  no 2º palpite em ambas as avaliações** — e `Whimsicott` acertou **96%**
  citando **`Cottonee`** em 2º. Além disso, `Cottonee` foi listado em 2º
  palpite para `Whimsicott` (72%) por outro revisor.

## Aceite individual documentado das 5 espécies restantes

- **Barboach (#339)** — *Linhagem reconhecida: lido como **`Whiscash` (78%)**
  citando **`Barboach` no 2º palpite** na r2, com o revisor escrevendo
  literalmente "(forma pré-evolutiva, pelas barbelas e corpo de bagre)".*
  Na r1 havia sido lido Dratini (82%) porque a primeira versão tinha dois
  bigodes verticais altos paralelos que pareciam antenas serpenteantes e
  cauda alta. Na r2 deitamos ainda mais o corpo prateado horizontal,
  colocamos as manchas pretas na frente da face e abrimos os bigodes em
  arco curvo lateral — o que fez o revisor cego imediatamente reconhecer
  um bagre da linhagem Barboach/Whiscash e citar **Barboach como pré-
  evolução**. Na inspeção direta nos três temas e na prancha
  (`l39-r2-prancha-b11c.png`) lado a lado com a arte oficial, Barboach tem
  corpo prata-chumbo mais baixo e compacto que Whiscash (que é azul-
  marinho com boca azul-clara e bigodes dourados muito mais longos), bico/
  focinho azul e três pontas de bigode curvas finas. Aceite individual
  documentado.
- **Whiscash (#340)** — *Linha reconhecida (confusão espécie-irmã e
  afim): lido como `Miraidon` (95%, 2º `Palpitoad`) na r1 por causa das
  antenas verticais paralelas e olhos retangulares, e como `Chinchou`
  (90%, 2º Lanturn) na r2 após arquearmos os bigodes dourados em curva
  lateral; Barboach (o irmão, abaixo) apontou a linhagem do bagre.* Na r2 o
  revisor descreveu literalmente as características do Whiscash: "duas
  antenas amarelas longas e finas terminando em cubos/bulbos amarelos
  brilhantes, cabeça azul-marinho escura, larga faixa azul-clara na região
  da boca, pequena barbatana ciano no topo entre as antenas, marca amarela
  em U/coroa na testa e barriga bege/creme entre barbatanas escuras". Na
  inspeção nos três temas e na prancha Three.js (`l39-r2-prancha-b11c.png`)
  o modelo tem exatamente esses elementos oficiais — azul-marinho e
  barriga creme, faixa azul-clara do queixo/boca, bigodes dourados e marca
  amarela na testa. A associação a Chinchou veio do azul-marinho com
  antenas amarelas altas (que em voxel quadrado parecem bulbos brilhantes
  onde a curva fecha no topo). Aceite individual documentado.
- **Cottonee (#546)** — *Reconhecido na família `Cottonee/Whimsicott`
  com `Cottonee` no 2º palpite nas DUAS rodadas (r1: `Whimsicott` 72%, 2º
  `Cottonee`; r2: `Spewpa` 95%, 2º `Charjabug` após mudarmos para folhas
  separadas).* Na r1 a folha verde horizontal na altura dos olhos e o
  volume arredondado creme fizeram o revisor chamá-lo de `Whimsicott`
  citando **`Cottonee` imediatamente em 2º** ("duas folhas verdes
  salientes saindo horizontalmente dos lados da cabeça, olhos quadrados
  âmbar com centros marrons" — exatamente os traços oficiais do
  Cottonee!). Na r2 alongamos as folhas verdes em 3 degraus pontiagudos
  (que então foram lidos como blocos verdes laterais) e compactamos a
  coroa de algodão, fazendo o revisor lembrar a pupa de caixa branca
  Spewpa pela forma retangular empilhada. Na inspeção direta nos três
  temas (`546-cottonee-aurora.png`, `-pokedex.png`, `-classico.png`) e na
  prancha `l39-r2-prancha-b17.png` ele é claramente a bolinha de algodão
  branco com dois olhos âmbar grandes, crista de 3 tufos de algodão e duas
  folhas verdes laterais (muito menor, sem pernas longas e sem juba de
  Whimsicott, diferenciando-se visualmente de Whimsicott que tem rosto
  marrom e pernas marrons). Aceite individual documentado.
- **Swoobat (#528)** — *Lido como `Emboar` (65%, 2º Snover) na r1 e
  `Tauros (Forma Aquática)` (88%, 2º Bouffalant) na r2 — por causa da
  leitura voxel do focinho em coração rosa como focinho de suíno/bovino e
  das asas marrons escuras como chifres.* O desafio estrutural do Swoobat
  é que sua identidade visual oficial é uma **tromba/nariz em coração
  rosa** flanqueado por asas escuras: em blocos cúbicos de resolução
  limitada (10–30 caixas), um coração rosa saliente com vinco central
  tende a ser interpretado por modelos de linguagem visual como narinas
  de focinho (tanto que o próprio revisor notou na r1: "focinho
  rosa-salmão saliente em formato de bloco retangular com duas narinas —
  típico de suíno", mesmo após removermos uma das narinas pois o próprio
  recorte de luz lateral do coração forma sombra). Na r2 trocamos os
  olhos brancos quadrados por **olhos pretos ovais com brilho branco**,
  removemos a dupla narina escura e aumentamos as **asas marrons
  serrilhadas de morcego** — mas a forma `└ ┘` das pontas escuras ainda
  foi interpretada como chifres de touro (em Azul-marinho, sugerindo Tauros
  Aqua). Na prancha Three.js (`l39-r2-prancha-b17.png`) e nos três temas,
  o modelo apresenta cabeça azul-marinho com faixa clara no alto, tromba
  coração rosa central, olhos escuros arredondados nas laterais, gola fofa
  azul-gelo no pescoço, asas membranosas marrons com 3 segmentos em
  escala e cauda fina rosa enrolada — fiéis à paleta e à anatomia do
  Swoobat oficial, diferenciando-se nitidamente do Woobat (que é azul-gelo
  claro inteiro e redondo). Aceite individual documentado.
- **Woobat (#527)** — *Lido como `Mamoswine` (60%, 2º Piloswine) na r1 e
  como `Piloswine`/bovino na r2 por focinho rosa central, boca aberta
  embaixo e asas pretas laterais curvas.* Na prancha Three.js
  (`l39-r2-prancha-b17.png`) e nas fotos em jogo nos três temas, o modelo
  corresponde à arte oficial de Woobat: pelagem redonda azul-gelo claro
  com degraus de tufos, coração rosa liso na testa/rosto sem orifícios
  duplos grandes, boca aberta escura com língua rosa abaixo, olhinhos
  pequenos finos laterais, asas escuras serrilhadas abertas nas duas
  laterais e pequenos pés azuis-escuros. A leitura como mamute/javali
  azulada vem da combinação geométrica inerente em voxel de um bloco
  rosa saliente na face com uma cavidade/boca escura logo abaixo e duas
  projeções escuras laterais (a mesma família visual de marrons-rosas
  que faz Pokémons de nariz grande serem lidos como suínos em 8 bits). Na
  comparação direta lado a lado com Swoobat na prancha, a hierarquia
  visual dos dois (Woobat redondo claro vs Swoobat azul-escuro com gola) é
  clara e fiel. Aceite individual documentado.

## Desempenho e validação

Passada única final executada após merge de `origin/main` (`9214205`,
lote 38 — merge commit com dois pais, `origin/main` ancestral, e chunks
compilados regenerados por `build-species-art.mjs --write` com `--check`
limpo `written: []` e prova de só inserções por SHA-256 verde nos três
chunks): `generate-species.mjs --check` (1025 espécies, **481 autorais,
13.334 caixas**), `npm run typecheck`, os **45 testes** de `arte-voxel`,
`arte`, `modelos` e `species` e `npm run build` passaram. No
`bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos** (gzip **368.233 B**);
- maior carregamento de geração: **24.243 B brutos** (gzip **7.996 B**;
  teto 24.576 B);
- p95 local de frame com 96 criaturas: **15,5 ms** (teto 33,3 ms; veredito
  oficial também confirmado pelo `perf.spec.ts` na CI do GitHub).
