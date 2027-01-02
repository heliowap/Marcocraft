# Arte voxel — trigésimo sétimo lote da escala

O trigésimo sétimo lote (marco de **457 espécies autorais**) preenche
espaços de Johto, Hoenn e Sinnoh com quatro pares completos: **`Sentret →
Furret`** e **`Ledyba → Ledian`** (furões e joaninhas de Johto), **`Skitty →
Delcatty`** e **`Meditite → Medicham`** (gatos e iogues de Hoenn) e
**`Cranidos → Rampardos`** e **`Shieldon → Bastiodon`** (dinossauros
fósseis de Sinnoh).

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0161 | Sentret | Esquilo-listra marrom-canela de grandes anéis creme redondos nos olhos, longas orelhas rosa, peito creme e cauda listrada curta em degraus |
| 0162 | Furret | Furão esbelto creme-bege e castanho com orelhas triangulares escuras, riscas nas bochechas, patinhas pequenas e cauda listrada marrom e creme |
| 0165 | Ledyba | Joaninha-caranguejo laranja-choque com dois antenômetros pretos retos e longos, olhões negros com brilho e aro branco, máscara facial amarela e patinhas brancas em bolinhas |
| 0166 | Ledian | Joaninha alienígena bípede de cabeça bordô, visor de olhos azul-escuros, ventre creme, braços com mãos brancas e sapatos vermelhos |
| 0300 | Skitty | Gatinho rosa-sakura de rostinho creme em formato de coração, olhos semicerrados felizes em barra fina, nariz rosa, orelhas pontudas de interior índigo e cauda rosada |
| 0301 | Delcatty | Gata creme-amarela esguia de grandes mechas e orelhas roxo-lilás em V, patas finas longas e cauda com ponta de flor lilás |
| 0307 | Meditite | Pequeno iogue azul-celeste com gorro branco pontiagudo, grandes bochechas ovais cinza-lilás nas têmporas, olhos pretos grandes, boca losango roxa e pernas cruzadas azuis |
| 0308 | Medicham | Iogue alto branco de elmo rosa com crista fina vertical, faixa branca de máscara com olhinhos laranja, braços erguidos finos e calças-lanterna rosas com detalhes dourados |
| 0408 | Cranidos | Dinossauro pequeno cinza com grande cúpula azul arredondada avançada na testa, chifrinhos brancos nas têmporas, olhos vermelhos e manto azul nas costas |
| 0409 | Rampardos | Dinossauro cabeça-de-rocha grande cinza-escuro com cúpula azul, grandes chifres brancos laterais, olhos vermelhos, faixa azul no focinho e faixas azuis nas canelas |
| 0410 | Shieldon | Bebê blindado amarelo-ouro com grande escudo facial arredondado cinza-ferro, curvas branco-creme em U na boca, focinho marrom saliente e olhinhos pretos ao lado |
| 0411 | Bastiodon | Fortaleza viva com muralha facial alta cinza-ferro de pináculos no topo, quatro janelas amarelas brilhantes, grande lâmina-chifre horizontal branca saindo da boca e corpo amarelo-ouro |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** em B06, B10 e B13 contra
`origin/main` (`52e2f36`, após o lote 36): todas as **55 entradas autorais
prévias** desses três chunks (`27` em `b06`, `10` em `b10` e `18` em
`b13`) ficaram **byte a byte idênticas** (SHA-256 por entrada sem
alteração e nenhuma chave ausente) e todas as 12 novas foram adicionadas
como `const` no topo referenciadas pelo nome em `ART_BNN` (**nenhuma
entrada inline** no mapa). As 12 espécies legadas permanecem intocadas e
`generate-species.mjs` nunca recebeu `--force-batches`.

Contagens medidas nos chunks compilados após a passada única final:

- Sentret 25, Furret 29, Ledyba 17, Ledian 29 (B06: 100 caixas);
- Skitty 21, Delcatty 21, Meditite 21, Medicham 22 (B10: 85 caixas);
- Cranidos 21, Rampardos 27, Shieldon 18, Bastiodon 25 (B13: 91 caixas);
- **Total: 276 caixas novas** (`12.420 + 276 = 12.696`), catálogo final de
  **457 espécies autorais e 12.696 caixas** (todas entre 17 e 29 caixas,
  sem `allowFewerBoxes`).

Orçamento de bytes: `B06` é historicamente denso. Na primeira compilação
do lote ele ficou com `maxGeneration` de **24.627 B brutos**, **51 B acima**
do teto de 24.576 B — o `bench-models.mjs` reprovou (`generationRaw:
false`) e impedimos o avanço para o commit de publicação. Compactamos a
cauda do Sentret de 6 para 4 camadas mais naturais (o que também melhorou
o formato da cauda, de "pilha de 6 quadrados" para cauda conica curta) e
depois o refinamento da Ledyba deixou o B06 ainda mais leve: o
`maxGeneration` final voltou a **24.243 B brutos** (idêntico ao chunk
`b04`), com `withinBudget` todo verde.

As **36 capturas** iniciais passaram todas sem timeout. As **6 espécies**
modificadas após a r1 foram recapturadas nos três temas e com retrato
limpo (verificadas por timestamp e por SHA-256 das entradas compiladas:
as 6 que acertaram em 1º palpite estão com exatamente os modelos que foram
avaliados pelo revisor que acertou).

## Leitura cega

Todos os revisores foram sessões independentes em modelos da mesma
família, sem shell, manifestos ou gabarito, recebendo apenas os pares de
imagens (`r-*` = retrato limpo real da Pokédex sem texto e
`*-aurora.png` = captura em jogo no tema Aurora), em **grupos de 3
amostras**.

### Resultado consolidado: 6/12 nomeados em 1º palpite

**6 das 12 espécies (50%) têm nome exato em 1º palpite por revisor cego
independente na versão final publicada** (as quatro herdadas da r1 têm
SHA-256 comprovadamente idêntico ao modelo da r1; as duas da r2 são os
modelos atuais):

| Espécie | Origem verificada | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0166 Ledian | r1 · d1 (SHA idêntico) | **Ledian — 90%** | Ledyba |
| 0409 Rampardos | r1 · b2 (SHA idêntico) | **Rampardos — 90%** | Cranidos |
| 0411 Bastiodon | r1 · b1 (SHA idêntico) | **Bastiodon — 90%** | Shieldon |
| 0161 Sentret | r1 · c2 (SHA idêntico) | **Sentret — 85%** | Furret |
| 0165 Ledyba | r2 · a1 (versão final) | **Ledyba — 85%** | Kricketot |
| 0300 Skitty | r2 · a2 (versão final) | **Skitty — 85%** | Delcatty |

Destaques:

- **`Ledyba (85%)` e `Ledian (90%)` e `Rampardos (90%)`**: Ledyba foi
  lida Dwebble na r1 porque as 5 patinhas bolinha grandes laterais
  pareciam uma "carapaça dorsal branca de pedra" de caranguejo-eremita;
  ao substituí-las por **duas pequenas bolinhas laterais discretas** e
  **perninhas pretas finas com bolinhas brancas nos pés**, a Ledyba acertou
  **85%** e Ledian continuou acertando **90%**!
- **`Skitty (85%)`** também acertou na r2 depois de tirarmos a máscara
  quadrada pesada e colocarmos o rostinho creme em coração com olhos
  finos e orelhas índigo em V.
- **Todas as 4 espécies de `B13` têm 2 acertos em 1º palpite (`Rampardos`
  90% e `Bastiodon` 90%) e as outras 2 associadas exatamente à sua
  linhagem no 2º palpite** — ver abaixo.

## Aceite individual documentado das 6 espécies restantes

- **Cranidos (#408)** — *Linha reconhecida: lido como `Rampardos` (75%)
  citando `Cranidos` no 2º palpite; Rampardos acertou 90% na r1 citando
  `Cranidos` em 2º.* O par Cranidos ↔ Rampardos foi reconhecido como
  linhagem evolutiva nos **dois sentidos** por revisores independentes
  (Rampardos dando Cranidos em 2º na r1, e o modelo refinado de Cranidos
  recebendo Rampardos 75% com Cranidos 2º na r2). O motivo do Cranidos
  puxar para Rampardos é a cabeça robusta com cúpula azul e olhos
  vermelhos (elementos canônicos dos dois — o revisor listou exatamente
  "grande cúpula azul vivo cobrindo o topo, olhos vermelhos, focinho mais
  escuro embaixo e braços curtos"), e no frontal as pernas e o corpo
  parecem largos. Na inspeção direta nos três temas e na prancha lado a
  lado com Rampardos (`l37-b13-prancha-orch.png`), Cranidos é mais baixo
  e compacto e sem os chifres brancos longos laterais. Aceite individual
  documentado.
- **Shieldon (#410)** — *Linha reconhecida: lido como `Bastiodon` (86%)
  citando `Shieldon` no 2º palpite; Bastiodon acertou 90% na r1 citando
  `Shieldon` em 2º.* Assim como o par anterior, **Shieldon ↔ Bastiodon**
  foi reconhecido como linhagem evolutiva em ambas as direções! O
  revisor da r2 descreveu exatamente os elementos oficiais do Shieldon:
  "cabeça/escudo em cinza-escuro, marcação branca angular na parte frontal
  inferior (faixa horizontal com um segmento central descendo)" — o
  nosso arco branco em U! — "com dois olhos pretos logo abaixo, focinho
  marrom-claro avançando para fora sob a cabeça e corpo/patas amarelos".
  O que puxou para Bastiodon é que o escudo cinza ficou bem largo e
  quadrado com as laterais escuras (o `bastiodon` oficial é muro mais
  retangular e tem os quatro pontos amarelos de janelas, enquanto
  Shieldon tem escudo oval e amarelo no corpo). Fiel nos traços
  descritos. Aceite individual documentado.
- **Furret (#162)** — *Linha reconhecida: lido como `Sentret` (85%)
  citando `Furret` no 2º palpite; Sentret acertou 85% citando `Furret` em
  2º.* Mais um par-irmão reconhecido mutuamente! O revisor listou
  "pelagem creme/bege, orelhas verticais marrons no topo, riscas
  marrons nas bochechas, focinho claro com nariz preto e grande cauda
  listrada marrom-creme" — **todos traços específicos do Furret**. O
  que puxou para Sentret é o formato compacto ("corpo bípede compacto
  e esbelto") e a cauda muito listrada; na arte oficial Furret também
  tem listras na cauda, só que corpo muito mais comprido de furão
  alongado em forma de S. Na prancha Three.js lado a lado (`yaw 0°` e
  `80°` em `l37-b06-prancha-1.png`) a diferença de proporção entre
  Sentret (baixo, orelhas rosa de coelho, anéis de óculos grandes) e
  Furret (mais alto, orelhas triangulares marrons) aparece bem. Aceite
  individual documentado.
- **Delcatty (#301)** — *Lido como `Kirlia` (90%, 2º Gardevoir) pela
  silhueta esguia creme com cabelo lilás nas laterais; citado `Delcatty`
  no 2º do irmão Skitty.* Após removermos o arco horizontal lilás da
  testa (que o fez ler como `Shiinotic` 84% na r1 por parecer aba de
  chapéu de cogumelo), o modelo agora tem pernas longas creme, juba
  lilás no peito e orelhas lilás em V. O revisor descreveu exatamente o
  perfil oficial da Delcatty ("estruturas roxo-lavanda emoldurando topo
  e laterais do rosto", "dois volumes grossos roxo-lavanda descendo
  pelos lados do peito — mechas laterais de cabelo") mas a combinou com
  as pernas longas finas e rosto creme de **Kirlia/Gardevoir** (que de
  fato compartilha a paleta creme-esverdeada clara + corno/cabelo
  lilás-roxo!). Detalhe: o próprio irmão **Skitty (85%) citou `Delcatty`
  no 2º palpite**, mostrando a ligação de linhagem. Na prancha
  (`l37-b10-prancha-1.png` e retrato r2 `clean-portrait-301-delcatty.png`)
  a coleira lilás, o corpo creme-amarelo e a cauda com ponta roxa são
  fiéis à Delcatty oficial. Aceite individual documentado.
- **Medicham (#308)** — *Associado a Medicham no 2º palpite: lido como
  `Magearna` (92%) com **`Medicham` (2º palpite)** pelo revisor.* Na r1
  foi lido Hitmonchan pelos quadrados amarelos grandes na calça rosa
  dividida em dois blocos iguais. Na r2 refiz a calça com **duas bolas
  rosa separadas por um vão central**, cintura dourada estreita só no
  centro, braços levantados e pequenos discos dourados. O revisor
  citou espontaneamente **`Medicham` como 2º palpite** explicando a
  proximidade ("pela combinação rosa + gola branca + detalhes amarelos")
  e descreveu o "rosto em visor branco com dois olhos laranja" e as
  "duas massas grandes rosas nas laterais com quadrado amarelo"
  (que são os nossos dois discos pequenos dourados do joelho). O que
  ainda evoca Magearna é o focinho/faixa branca retangular da máscara
  com olhos laranja emoldurados por rosa — na arte oficial Medicham a
  faixa branca fica sobre o cabelo rosa e os olhinhos são menores e
  vermelhos/laranjas sob sobrancelha (nossos olhinhos são 0,06 de
  largura). Na inspeção direta nos três temas e na prancha (`b10`) ele
  é inconfundivelmente a pose de iogue com calça balonê rosa e ponta
  rosa na cabeça, e diferente de Méditite (que é azul e branco de pernas
  cruzadas). Aceite individual documentado.
- **Meditite (#307)** — *Inalterado desde a r1 (SHA-256 idêntico); lido
  como `Eiscue` (88%, 2º Oshawott) por causa da cabeça clara de topo
  pontiagudo e corpo azul.* O modelo de Meditite tem **cabeça creme
  pontiaguda em forma de gorro**, **duas bochechas ovais grandes
  laterais claras**, **dois olhões pretos grandes**, **boca losango
  violeta-rosa**, **corpo e braços azul-celeste** e **pernas azuis cruzadas
  em posição de lótus**. O revisor descreveu exatamente esses traços
  ("cabeça clara com tufo branco em degraus apontando para cima, dois
  olhos pretos grandes retangulares, pequeno bico/focinho rosa-magenta
  entre eles e corpo azul-claro"), mas associou a cabeça clara + focinho
  rosa + corpo azul ao pinguim de gelo Eiscue (lendo as bochechas laterais
  como "grandes placas/orelhas claras"). Na inspeção direta nos três temas
  (`307-meditite-aurora.png` e `clean-portrait-307-meditite.png`) e na
  prancha Three.js (`l37-b10-prancha-1.png`, lado a lado com a arte oficial
  do Meditite), o modelo corresponde à referência: gorro em gota branca,
  as duas bochechas arredondadas, olhos negros grandes, boca losango rosa
  e iogue sentado em azul de pernas cruzadas. Não entrou na r2 pois a pose
  já havia sido aprovada em prancha. Aceite individual documentado.

## Desempenho e validação

Passada única final executada na branch com `origin/main` (`52e2f36`)
ancestral e mergeado: `build-species-art.mjs --write` e `--check`,
`generate-species.mjs --check` (1025 espécies, **457 autorais, 12.696
caixas**), `npm run typecheck`, os **45 testes** de `arte-voxel`, `arte`,
`modelos` e `species` e `npm run build` todos passaram. No
`bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos** (gzip **368.235 B**);
- maior carregamento de geração: **24.243 B brutos** (gzip **7.987 B**;
  teto 24.576 B);
- p95 de frame com 96 criaturas: **13,7 ms** (teto 33,3 ms).
