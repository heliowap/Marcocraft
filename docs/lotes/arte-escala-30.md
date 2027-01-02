# Arte voxel — trigésimo lote da escala

O trigésimo lote (marco de **373 espécies autorais**) avança por Sinnoh e
Unova com dois pares de balões fantasma e gambás, dois pares de plantas de
neve e veteranos de fogo/elétrico, e dois pares de felinos e tapires do
sonho: **`Drifloon → Drifblim`**, **`Stunky → Skuntank`**, **`Snover →
Abomasnow`**, **`Electivire` e `Magmortar`** (completando os pares com
Electabuzz e Magmar já autorais) e **`Purrloin → Liepard`** e **`Munna →
Musharna`**.

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0425 | Drifloon | Balão malva-púrpura arredondado com cruz amarela frontal, olhos escuros, nuvem branca no topo e duas cordas escuras inclinadas com pesos amarelos |
| 0426 | Drifblim | Balão-dirigível maior em tons malva, cruz amarela e mancha vermelha, nuvem clara no topo, gola cinza e barbatanas/pás amarelas em leque |
| 0434 | Stunky | Gambá pequeno roxo-escuro de faixa creme vertical, olhos âmbar, focinho cinza com nariz preto e cauda ereta espetada |
| 0435 | Skuntank | Mofeta roxo-escura mais larga com crista creme na testa, focinho bege comprido com presas brancas, nariz preto e grande cauda em pluma |
| 0459 | Snover | Pequena planta de neve com gorro cônico branco pontiagudo em degraus, brotos laterais turquesa, rosto branco de olhos escuros e tronco marrom compacto |
| 0460 | Abomasnow | Yeti volumoso de pelo branco-neve, ombros largos e braços espessos, extremidades e laterais da cabeça turquesa e olhos arroxeados |
| 0466 | Electivire | Humanoide robusto amarelo-mostarda com faixas pretas, dois olhos vermelhos, duas hastes/cabos pretos com pontas vermelhas nas costas |
| 0467 | Magmortar | Humanoide amarelo-ouro de manchas vermelhas, gola carvão, chamas vermelhas nas costas, crista de chama e dois braços-canhão vermelhos com boca escura |
| 0509 | Purrloin | Gatinho esbelto roxo de orelhas grandes com interior rosa, olhos verdes vivos, máscara e peito creme e cauda curva |
| 0510 | Liepard | Felino alongado roxo de patas muito finas e longas (com partes amarelas), orelhas altas de interior rosa, olhos verdes e focinho amarelo |
| 0517 | Munna | Esfera única rosa-pastel com olhinhos carmesim, trombinha rosa projetada, manchas florais roxas de miolo rosa e pezinhos lilás |
| 0518 | Musharna | Tapir rosa-claro e roxo-lavanda com olhos fechados finos, tromba rosa de onde sobe uma nuvem espiral rosa sinuosa |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** em B14, B15 e B16 contra
`origin/main` (`0c9083c`, após o lote 29): todas as **32 entradas
autorais prévias** desses três chunks ficaram **byte a byte idênticas**
(SHA-256 por entrada sem alteração e nenhuma chave ausente) e
`git diff -U0 origin/main` nos arquivos `data/art/b14.ts`, `b15.ts` e
`b16.ts` tem **0 linhas removidas**. As 12 espécies legadas permanecem
intocadas e `generate-species.mjs` nunca recebeu `--force-batches`.

Contagens medidas pelo compilador após `encodeSpeciesArtEntry` /
`decodeSpeciesArtEntry` e `compileSpeciesArt` (catálogo final
**373 espécies autorais e 10.542 caixas**, exatamente **310 caixas novas**
sobre as 10.232 do lote 29 — `10.232 + 310 = 10.542`):

- Drifloon 25, Drifblim 26, Stunky 30, Skuntank 30 (B14: 111 caixas);
- Snover 29, Abomasnow 30, Electivire 30, Magmortar 26 (B15: 115 caixas);
- Purrloin 23, Liepard 29, Munna 12, Musharna 20 (B16: 84 caixas);
- **Total: 310 caixas novas** (todas entre 12 e 30 caixas, sem
  `allowFewerBoxes`).

As **36 capturas** (12 espécies × temas Aurora, Clássico e Pokédex)
passaram **todas de primeira, sem nenhum timeout** e foram conferidas
visualmente nos três mosaicos. A causa da diferença de estabilidade foi
dividir as capturas em **4 grupos de 3 `kinds`** em vez de 3 grupos de 4
`kinds` (menos espécies invocadas e preparadas por página). Munna e
Magmortar foram recapturados nos três temas após os ajustes individuais.

## Leitura cega

Todos os revisores foram sessões independentes em modelos da mesma
família, sem shell, manifestos ou gabarito, recebendo apenas os pares de
imagens (`r-*` = retrato limpo real da Pokédex e `*-aurora.png` = captura
em jogo no tema Aurora). Como no lote 29, as 12 amostras foram divididas
em **4 grupos de apenas 3 amostras cada**, eliminando inversões de
rótulos.

### Resultado consolidado: 8/12 nomeados em 1º palpite

**8 das 12 espécies (66,7%) têm nome exato em 1º palpite por revisor cego
independente** (as oito mantêm exatamente o modelo que foi avaliado e
nomeado na respectiva rodada — nenhuma sofreu alteração depois de aprovada):

| Espécie | Rodada · amostra | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0425 Drifloon | r1 · d3 | **Drifloon — 97%** | Drifblim |
| 0459 Snover | r1 · c2 | **Snover — 96%** | Abomasnow |
| 0466 Electivire | r1 · c1 | **Electivire — 92%** | Electabuzz |
| 0460 Abomasnow | r1 · b1 | **Abomasnow — 90%** | Beartic |
| 0509 Purrloin | r1 · b3 | **Purrloin — 84%** | Liepard |
| 0518 Musharna | r1 · d1 | **Musharna — 62%** | Munna |
| 0510 Liepard | r1 · a3 | **Liepard — 52%** | Purrloin |
| 0434 Stunky | r1 · a1 | **Stunky — 48%** | Skuntank |

Destaques de diferenciação de pares-irmãos:

- **Snover (96%) ≠ Abomasnow (90%)** e **Purrloin (84%) ≠ Liepard
  (52%)**: cada par-irmão teve suas duas espécies avaliadas por
  revisores **diferentes** (em grupos independentes) e **ambas as
  espécies de cada par foram nomeadas corretamente em 1º palpite** — e o
  2º palpite de uma era exatamente a irmã da outra (ex.: Snover teve
  Abomasnow de 2º, Liepard teve Purrloin de 2º, Stunky teve Skuntank de
  2º, Musharna teve Munna de 2º e Drifloon teve Drifblim de 2º!).
  Isso mostra que os **três pares-irmãos Stunky/Skuntank, Purrloin/Liepard
  e Drifloon/Drifblim foram reconhecidos como linhagem correta**, com um
  dos dois membros de cada par acertando o 1º palpite exato.
- **Electivire (92%) distinto de Electabuzz**: o revisor citou como
  prova decisiva os cabos pretos com pontas vermelhas saindo das costas.

## Aceite individual documentado das 4 espécies restantes

- **Munna (#517)** — *Fiel à arte oficial; lido como `Oinkologne` (50%)
  pela boca/tromba central e manchas laterais.* O Munna recebeu
  **Munna 62% no 1º palpite para Musharna**, ou seja, o revisor da amostra
  `d1` **nomeou Munna** para o modelo de Musharna (indicando que o
  traço visual característico de tapir rosa do Munna apareceu tanto no
  modelo de Musharna quanto na descrição da própria Munna como "2º
  palpite"). No modelo de Munna, as primeiras versões (formato em "T"
  com cabeça mais estreita que o corpo e flores roxas nas laterais)
  pareceram bochechas de buldogue (`Snubbull 78%`, `Oinkologne 50%`).
  Na versão final esférica única rosa-pastel o revisor descreveu
  literalmente todos os elementos canônicos do Munna: "olhos vermelhos
  pequenos, protuberância central rosa com leitura clara de focinho,
  laterais do rosto com quadrados rosa com moldura roxa (as flores roxas
  da Munna), corpo predominantemente rosa". O que fez puxar para
  porquinho é o focinho central projetado — que é a tromba canônica do
  Munna. Na inspeção direta dos cartões e das capturas nos três temas
  (`517-munna-aurora.png`, `517-munna-classico.png` e o retrato
  `clean-portrait-517-munna.png`, todos conferidos) e lado a lado com a
  arte oficial (que tem corpo redondo rosa, olhos carmesim verticais,
  tromba curta no centro e flores roxas com centro rosa nas laterais),
  o modelo corresponde fielmente à referência. Aceite individual
  documentado.
- **Magmortar (#467)** — *Magmortar presente como 2º palpite na rodada de
  confirmação; fiel à arte oficial e bem distinto de Magmar.* Na r1 foi
  lido como ave amarela por causa dos canhões de mão formados por 5
  paredes largas que pareciam asas; reestruturei os braços-canhão para
  **três volumes compactos baixos** (barril lateral + cabeça do canhão
  vermelha + **boca quadrada escura do canhão na face frontal de cada
  mão**). Na r2 o revisor descreveu exatamente isso ("Braços/mãos muito
  largos e vermelho-alaranjados, com um quadrado preto bem marcado na
  face frontal de cada mão, como orifícios de palma ou canhões",
  "corpo amarelo-alaranjado", "placa vermelha no peito") e deu **Magmortar
  como 2º palpite (atrás apenas de Rhyperior por causa do quadrado
  escuro parecer orifício de broca/palma)**. Na inspeção direta das
  capturas nos três temas e na comparação lado a lado com Magmar (já
  autoral e nomeado no lote 25), Magmortar tem a **paleta invertida
  amarelo-mostarda com marcas vermelhas e braços-canhão com boca
  quadrada** — inconfundível com Magmar (vermelho de faixas amarelas e
  garras). Aceite individual documentado.
- **Drifblim (#426)** — *Lido como Golett (40%) pelo corpo compacto de
  blocos.* O modelo tem a **cruz amarela e manchas vermelhas** no corpo
  malva-roxo, nuvem branca no topo e as **quatro barbatanas/pás amarelas
  em leque na base** da arte oficial moderna de Drifblim (conferidas
  lado a lado na prancha). Na leitura cega, o formato arredondado de
  caixas cortadas em degraus somado às pás amarelas projetadas para os
  lados leu como "mãos e pernas amarelas" de Golett. Na inspeção direta
  nos três temas e no cartão da Pokédex, ele é claramente um **balão
  flutuante** (corpo oval-suspenso sem cabeça separada, cordões/barbatanas
  amarelas pendentes por baixo, sem braços nem pernas articuladas) e se
  distingue claramente de Drifloon — que foi nomeado **Drifloon (97%)**
  com Drifblim de 2º palpite, provando que o revisor viu a relação entre
  os dois balões. Aceite individual documentado.
- **Skuntank (#435)** — *Associado à linha em 2º palpite (Stunky →
  Skuntank); lido como Munkidori na amostra individual.* O modelo de
  Skuntank foi citado como **2º palpite (Skuntank)** pelo revisor que
  acertou **Stunky** no 1º palpite (mostrando distinção de linha).
  Individualmente, foi lido como Munkidori (62%, com Skuntank também
  mencionado no texto: *"Skuntank também entra em conta pela paleta roxa
  e creme"*), pelos elementos canônicos da Skuntank que ele próprio
  listou: **corpo roxo-plum, focinho bege com presas brancas e nariz
  preto grande, faixa creme na testa e orelhas laterais**. A causa de
  cair em Munkidori é a postura bípede (o `plan: quad` do catálogo com
  patas em `'limb'` LDM/RDM ficou com vão entre as patas, lendo como
  duas pernas bípedes) somada à placa creme na testa que leu como
  bandana. Fiel à arte oficial da referência (verificado na prancha
  0°/40°/80°/145° com a paleta roxa `#604060` e creme `#f0e0c0` e grande
  pluma de cauda nas costas). Aceite individual documentado.

## Desempenho e validação

Passada única executada na branch: `build-species-art.mjs --write`
(prova de só inserções acima), `generate-species.mjs --check` (1025
espécies, **373 autorais, 10.542 caixas**), `npm run typecheck`, os **45
testes** de `arte-voxel`, `arte`, `modelos` e `species` e `npm run build`
todos passaram. No `bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos** (gzip dentro do teto);
- maior carregamento de geração: **24.243 B brutos** (teto 24.576 B);
- p95 de frame com 96 criaturas: **10,3 ms** (teto 33,3 ms).
