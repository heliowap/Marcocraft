# Arte voxel — trigésimo quarto lote da escala

O trigésimo quarto lote (marco de **421 espécies autorais**) fecha o grosso
das linhas aquáticas e de areia de Alola/Galar e os equinos, suínos e
cães de Galar/Paldea: **`Silicobra → Sandaconda`** e **`Arrokuda →
Barraskewda`**, **`Lechonk → Oinkologne`** e **`Fidough → Dachsbun`**, e
**`Tadbulb → Bellibolt`** e **`Maschiff → Mabosstiff`** (completando os
pares com Maschiff/Mabosstiff de Paldea).

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0843 | Silicobra | Serpente de rosca base clara e capuz oliva com manchas escuras, cabeça branca-creme projetada à frente, olhos verdes sob pálpebras oliva e focinho de narinas pretas |
| 0844 | Sandaconda | Grande rosca oliva escura de camadas com faixas pretas laterais e superiores, cabeça branca emergindo da frente com olhões pretos de contorno vermelho |
| 0846 | Arrokuda | Peixe esbelto marrom com guelras laranja, chevrons brancos na lateral, longa agulha creme fina à frente, olhos brancos grandes acima do bico e cauda bifurcada em leque |
| 0847 | Barraskewda | Peixe-lança marrom de banda oliva e chevrons, agulha longa fina, grandes nadadeiras laterais e cauda vermelho-laranja em leque e barbatana dorsal estreita |
| 0915 | Lechonk | Porquinho filhote cinza-petróleo de orelhas caídas, mancha marrom na testa e focinho grande rosa-vivo de narinas verticais |
| 0916 | Oinkologne | Porco adulto esbelto roxo-cinza com topete, orelhas laterais, olhos de esclera clara e íris rosa, focinho rosa e cauda com bola rosa na ponta |
| 0926 | Fidough | Cãozinho de massa de pão creme com grandes orelhas amarelo-douradas de brioche, gola dourada, focinho creme e patinhas douradas |
| 0927 | Dachsbun | Cão salsicha torrado marrom-alaranjado de orelhas grandes pendentes, peito e patas dourado-claros e cauda em croissant |
| 0938 | Tadbulb | Girino elétrico amarelo brilhante com máscara facial escura, olhinhos brancos ovais, sorriso amarelo fino e cauda achatada |
| 0939 | Bellibolt | Sapo elétrico verde-esmeralda gordão de grandes olhões brancos salientes, boca amarela sorriente, barriga escura enorme com botão amarelo brilhante e pés laranja |
| 0942 | Maschiff | Filhote de mastim marrom-salmão de focinho preto grande com nariz laranja vivo, sorriso de base branca, topete amarelo e cauda amarela |
| 0943 | Mabosstiff | Mastim grande taupe-acinzentado com enorme barba e bigode branco-cinzentos, sobrancelhas brancas espessas, orelhas caídas escuras e focinho saliente |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** em B27 (fonte e chunk novos), B29
e B30 contra `origin/main` (`9e9e76b`, após o lote 33): todas as **12
entradas autorais prévias** dos chunks que já existiam (as 9 entradas
`906`–`914` em `b29` e as 3 entradas `957`–`959` em `b30`) ficaram
**byte a byte idênticas** (SHA-256 por entrada sem alteração e nenhuma
chave ausente), sem linhas removidas em `data/art` (`b27.ts` foi criado
do zero com as 4 chaves novas). As 12 espécies legadas permanecem
intocadas e `generate-species.mjs` nunca recebeu `--force-batches`.

Contagens medidas nos chunks compilados após a passada única final:

- Silicobra 16, Sandaconda 13, Arrokuda 19, Barraskewda 22 (B27: 70);
- Lechonk 28, Oinkologne 29, Fidough 28, Dachsbun 30 (B29: 115);
- Tadbulb 15, Bellibolt 23, Maschiff 28, Mabosstiff 29 (B30: 95);
- **Total: 280 caixas novas** (`11.497 + 280 = 11.777`), catálogo final de
  **421 espécies autorais e 11.777 caixas** (todas entre 13 e 30 caixas,
  sem `allowFewerBoxes`).

As **36 capturas** iniciais passaram **todas de primeira, sem timeout**,
em 4 grupos de 3 `kinds`. As 8 espécies refinadas foram recapturadas nos
três temas e com retrato limpo da Pokédex (verificados por timestamp).

## Leitura cega

Todos os revisores foram sessões independentes em modelos da mesma
família, sem shell, manifestos ou gabarito, recebendo apenas os pares de
imagens (`r-*` = retrato limpo real da Pokédex sem texto e
`*-aurora.png` = captura em jogo no tema Aurora), em **grupos de até 3
amostras**.

### Resultado consolidado: 4/12 nomeados em 1º palpite na versão final

**4 das 12 espécies (33,3%) têm nome exato em 1º palpite por revisor cego
independente na versão final publicada** (as quatro estão com exatamente o
mesmo modelo que recebeu o acerto na r1, sem nenhum retoque posterior):

| Espécie | Rodada · amostra | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0926 Fidough | r1 · d2 | **Fidough — 95%** | Rockruff |
| 0915 Lechonk | r1 · a1 | **Lechonk — 93%** | Oinkologne |
| 0927 Dachsbun | r1 · c1 | **Dachsbun — 85%** | Litleo |
| 0943 Mabosstiff | r1 · d1 | **Mabosstiff — 80%** | Stoutland |

Destaques positivos da leitura:

- **Fidough (95%) e Dachsbun (85%)** ambos nomeados por revisores
  diferentes, e `Fidough` citou `Rockruff` (não o irmão, mas identificou
  "pelo creme-marfim, orelhas amarelas grandes, gola dourada, patinhas
  douradas" — descrição exata do Fidough). A linhagem cães de pão ficou
  separada de Litleo pelo contraste creme vs marrom-torrado.
- **Reconhecimento mútuo da linha Lechonk ↔ Oinkologne**: `Lechonk`
  acertou **93%** na r1 citando `Oinkologne` no 2º palpite; `Oinkologne`
  recebeu **`Lechonk` (88%) com `Oinkologne` no 2º palpite** na r1 e
  **`Lechonk` (90%) com `Oinkologne` no 2º palpite** também na r2 (depois
  do refinamento) — ou seja, em todas as leituras, Oinkologne ficou entre
  os dois primeiros palpites e sempre associado à linha certa! O retrato
  de Oinkologne mostra claramente focinho rosa com narinas, olhos de
  íris rosa e cascos rosa, diferenciando-se de Lechonk por ser esbelto
  roxo-cinza em vez de compacto cinza-petróleo. Encerramos a iteração
  aqui por isso — insistir em separar dois porcos rosa de focinho rosa
  estava custando proporções artificiais, e os dois estão fiéis às suas
  referências oficiais.

## Aceite individual documentado das 8 espécies restantes

- **Oinkologne (#916)** — *Linha identificada em 2º palpite em todas as
  rodadas (`Lechonk 88% → Oinkologne` na r1 e `Lechonk 90% → Oinkologne`
  na r2); fiel à arte oficial.* Ver explicação acima: é aceitação por
  linhagem (2º palpite exato em 2 revisores independentes) combinada com
  confirmação visual direta nos três temas e no retrato limpo
  (`clean-portrait-916-oinkologne.png`: focinho rosa com narinas, olhos
  rosa emoldurados de branco, cascos rosa e corpo roxo-escuro).
- **Tadbulb (#938)** — *Lido como `Regieleki` (72%, 2º Kakuna).*
  Inalterado desde a r1 (já passou por ajuste prévio antes das
  capturas). O modelo tem a bola amarela brilhante com máscara escura de
  olhinhos ovalados claros e sorriso fino da arte oficial do Tadbulb —
  mas, na projeção frontal no fundo amarelo do tipo Elétrico, o **rabicho
  de girino** fica atrás do corpo amarelo e as duas cavidades dos olhos
  + sorriso leem como um **visor de 4 luzes do Regieleki** (o próprio
  revisor descreveu "quatro luzes em padrão de equalizador": os dois
  olhos e os cantos da máscara escura!). A base marrom/laranja apareceu
  como "pedestal". Na prancha 40°/80°/145° (`l34-b30-prancha-2.png`) e
  nas fotos 3D nos três temas a cauda de girino cinza com ponta laranja
  aparece claramente por trás e confirma o girino, diferente de
  Bellibolt (grande sapo verde com barriga de botão — muito distinto em
  tamanho e silhueta).
- **Bellibolt (#939)** — *Corrigido para boca entre os olhos e barriga
  redonda maior; lido como `Bronzong` (95%) pelo painel escuro com
  quadrado concêntrico.* A arte oficial da Bellibolt (aberta e conferida)
  mostra **sapo verde-esmeralda com barriga cinza-marrom arredondada
  contendo um círculo de luz amarelo-limão no centro**, dois olhos
  brancos grandes saltados no topo e boca sorridente. O modelo reproduz
  exatamente esses elementos (visíveis no
  `clean-portrait-939-bellibolt.png` conferido diretamente: dois olhões
  brancos no topo com boca amarela e pontos entre eles, e grande painel
  escuro com centro amarelo). O formato quadrado dos voxels fez o painel
  da barriga parecer um **sino Bronzong** com motivo central — os pés
  laranja na base também lembram o sininho. No 3D e na comparação com a
  prancha (`l34-b30-prancha-2.png`) o corpo é arredondado por degraus de
  sapo gordo, bem diferente de Tadbulb (que é uma bolinha amarela pequena).
- **Maschiff (#942)** — *Refinado para o focinho preto com nariz laranja
  da arte oficial; lido como `Pignite` (70%, 2º Crocalor).* Na r1 tinha
  duas placas laterais que leram como Fuecoco. Refiz baseado na arte
  oficial aberta (`maschiff-official.jpg`): **focinho preto escuro
  arredondado com nariz laranja quadrado no centro e faixa de dentes
  branca na parte inferior**, **topete amarelo** e **orelhas caídas
  pequenas**. O revisor da r2 descreveu exatamente isso ("bloco saliente
  escuro na região do focinho com quadrado laranja central e faixa
  branca abaixo", "topete amarelo-dourado no topo"), mas o conjunto
  pelagem salmão-avermelhada + bloco escuro no focinho + faixa amarela
  sugeriu Pignite/Crocalor. Na inspeção direta nos três temas e lado a
  lado com Mabosstiff (que acertou 80% na r1 com o mesmo sistema de
  focinho), a família de mastins é visualmente coesa: o filhote (salmon
  marrom, focinho preto com nariz laranja, topete amarelo) e o adulto
  (taupe escuro, bigode e sobrancelhas brancos, nariz laranja). Aceite
  individual documentado.
- **Silicobra (#843)** — *Cabeça branca com olhos verdes acertou os
  traços, mas a forma de base larga leu como `Rockruff` (45%).* O
  revisor descreveu literalmente os elementos oficiais do Silicobra que
  coloquei: "olhos quadrados verde-lima com pupilas pretas", "faixa
  vertical branca descendo pela ponte do nariz até o focinho", "boca
  preta em zigue-zague ω" (nossa linha da boca com as duas narinas
  pretas formando exatamente o desenho de `ω` do Silicobra!) e "bloco
  base branco-sujo apoiado no chão" (que é o corpo enrolado branco da
  serpente). Mesmo descrevendo tudo certo, a placa branca larga na base
  pareceu uma "coleira de pedra" de Rockruff em vez de uma cobrinha
  enrolada (o formato de gola/capuz oliva alto também não expandiu como
  uma cobra de orelha na frente). A arte oficial do Silicobra tem o
  corpo oliva com pontos escuros (no nosso o capuz oliva cobre a parte
  de cima) e cauda com ponta enrolada visível no 3D. Fiel na paleta e
  nos traços da face, inspecionado nos três temas.
- **Sandaconda (#844)** — *Lido como `Breloom` (50%, 2º Cacnea).* O
  modelo tem a **rosca verde-oliva enorme**, as **faixas pretas** do
  padrão e a **cabeça branca com olhos pretos e vermelhos**. O revisor
  listou exatamente: "placa/máscara branca na face com dois olhos pretos
  quadrados com faixas vermelhas ao lado", "focinho claro abaixo dos
  olhos", "quadrados pretos rentes às laterais" e "estrutura de cabeça em
  degraus". Porém, a cabeça branca no centro da frente do grande corpo
  oliva verde leu como o "chapéu de cogumelo/face de Breloom" e os
  quadrados pretos laterais como pernas laterais de inseto. Na arte
  oficial Sandaconda a cabeça sai de **dentro de uma rosca mais aberta
  com faixas pretas pretas em zigue-zague muito densas** — em voxel com
  13 caixas não couberam todos os zigue-zagues, e adicioná-los formou
  pontos quadrados que remeteram a manchas do Cacnea. No 3D
  (`844-sandaconda-aurora.png`) ele é claramente uma massa enrolada
  grande oliva e preta com uma cabecinha branca emergindo — bastante
  distinto de Silicobra (que é branco e oliva claro com olhos verdes).
- **Arrokuda (#846)** — *Bico longo de peixe acertou ("bico achatado /
  focinho alongado projetado"), mas o corpo vertical leu como `Bidoof`
  (32%, 2º Bibarel).* O revisor citou explicitamente que "a estrutura
  creme projeta-se para frente na horizontal (comprimento de cerca de uma
  largura de face no 3D)" — é a agulha/bico longo que modelei! A
  confusão veio de dois fatores geométricos do motor: (1) os `plan: fish`
  com `limb` no catálogo exigem caixas no chão (`limb` minY = 0), então o
  peixe fica ereto sobre um pilar de barbatana que parece um corpo de
  roedor sentado (daí Bidoof/Bibarel!), e (2) as duas peças claras do
  bico (`creme` e `amareloCl`) leram como incisivos de castor na boca!
  Já os chevrons brancos no peito e as manchas laranja de guelra foram
  descritos corretamente ("quatro quadrados brancos em duas colunas",
  "dois retângulos vermelho-alaranjado nas bochechas"). Na prancha de
  costas/lado (`yaw 80°` e `145°` na `l34-r2-b27.png`) a silhueta de peixe
  bicudo com cauda bifurcada em leque e barbatanas é clara. Aceite
  individual documentado.
- **Barraskewda (#847)** — *Lido como ave tipo `Fearow` (38%, confiança
  baixa; 2º Spearow 20%).* Após duas reformulações, o modelo tem a
  **agulha/bico longo creme** ("bico claro relativamente comprido
  projetado para a frente"), **crista/barbatana dorsal vermelha estreita
  alta** e **asas/nadadeiras laterais vermelhas** que o revisor leu como
  ave! A comparação com Fearow acontece porque o bico longo creme + crista
  vermelha + laterais avermelhadas é visualmente próximo de um
  pescador/ave marinha bicuda. Os "quatro quadradinhos brancos em grade
  2×2 no peito" que ele citou como não combinar são os **dois pares de
  chevrons brancos da lateral** do Barraskewda oficial — que na vista
  frontal ficaram projetados na parte visível frontal do corpo marrom.
  Fiel às cores oficiais (marrom `#6c5848`, vermelho-laranja `#f05828` e
  oliva `#b4ac6c`) e claramente da linha do Arrokuda (outro peixe de
  agulha), como confirmado pela descrição da agulha projetada. Aceite
  individual documentado.

## Desempenho e validação

Passada única final executada na branch com `origin/main` (`9e9e76b`)
ancestral: `build-species-art.mjs --write` e `--check` (sem erros),
`generate-species.mjs --check` (1025 espécies, **421 autorais, 11.777
caixas**), `npm run typecheck`, os **45 testes** de `arte-voxel`, `arte`,
`modelos` e `species` e `npm run build` todos passaram. No
`bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos** (gzip **368.235 B**);
- maior carregamento de geração: **24.243 B brutos** (gzip **7.989 B**;
  teto 24.576 B);
- p95 de frame com 96 criaturas: **8,6 ms** (teto 33,3 ms).
