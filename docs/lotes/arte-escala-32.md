# Arte voxel — trigésimo segundo lote da escala

O trigésimo segundo lote (marco de **397 espécies autorais**) avança por
Kalos e Alola com dois pares completos de pandas e gatos psíquicos, um
par de lulas bioluminescentes e um par de dinossauros fósseis, e dois
pares de caranguejos e equinos de barro: **`Pancham → Pangoro`**,
**`Espurr → Meowstic`**, **`Inkay → Malamar`**, **`Tyrunt → Tyrantrum`**,
**`Crabrawler → Crabominable`** e **`Mudbray → Mudsdale`**.

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0674 | Pancham | Filhote de panda creme e chumbo-escuro com orelhas redondas escuras, manchas oculares bravas, patas escuras e folha verde-oliva na boca |
| 0675 | Pangoro | Panda adulto lutador de tronco carvão, juba/gola clara espessa, barriga creme, braços longos com punhos cinzas e galho de bambu verde na boca |
| 0677 | Espurr | Gatinho psíquico cinza-ardósia claro de grandes abas de orelha com fios creme, topete triplo e grandes olhos rosa-lilás com íris violeta |
| 0678 | Meowstic | Gato adulto azul-marinho e branco gelo, grandes olhos amarelos brilhantes com pupilas azuis, orelhas triangulares azuis e plumas brancas laterais |
| 0686 | Inkay | Lulinha de corpo azul-celeste, manto rosa-salmão pontudo com quatro manchas amarelas, capuz e fitas brancas, grandes olhos brancos de pupila escura e nariz rosa |
| 0687 | Malamar | Lula vampiro de manto roxo-índigo em lança com pontas ciano, fitas magenta curvas descendo da cabeça, braços-tentáculo lilás e seis manchas amarelas na barriga |
| 0696 | Tyrunt | Filhote de T-Rex marrom-pedra com cabeçona enorme, grandes olhões brancos, bochechas cinza-claras, chifres laranja na testa, espinhas brancas e boca com dentes |
| 0697 | Tyrantrum | Rei dinossauro carmesim de mandíbula aberta com dentes brancos, coroa de chifres laranja varrida, grandes mechas de barba branca nas laterais e peito branco |
| 0739 | Crabrawler | Caranguejo boxeador de tórax roxo e plastrão amarelo-creme, chifre creme longo na cabeça e duas enormes pinças arredondadas azul-ciano erguidas |
| 0740 | Crabominable | Yeti caranguejo branco-gelo com pelugem maciça, pinças grandes brancas de palma ciano e garras roxo-escuras, crista amarela e bigode roxo com presas brancas |
| 0749 | Mudbray | Burrinho filhote marrom-rosado com orelhas longas de interior rosado, focinho creme com nariz escuro, meias creme com cascos pretos e cauda preta |
| 0750 | Mudsdale | Cavalo de tração robusto marrom de juba maciça carvão com faixa coral, penachos coral nos tornozelos, cascos escuros e cauda coral pesada |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** em B21, B22 e B23 contra
`origin/main` (`543ed43`, após o lote 31): todas as **13 entradas
autorais prévias** desses três chunks (`659` em `b21`; `700` Sylveon em
`b22`; e as 11 chaves `722`–`730`, `744`, `745` em `b23`) ficaram
**byte a byte idênticas** (SHA-256 por entrada sem alteração e nenhuma
chave ausente) e `git diff -U0 origin/main` nos arquivos `data/art/b21.ts`,
`b22.ts` e `b23.ts` tem **0 linhas removidas**. As 12 espécies legadas
permanecem intocadas e `generate-species.mjs` nunca recebeu
`--force-batches`.

Contagens medidas nos chunks compilados após compilação final:

- Pancham 28, Pangoro 28, Espurr 29, Meowstic 29 (B21: 114 caixas);
- Inkay 28, Malamar 29, Tyrunt 29, Tyrantrum 30 (B22: 116 caixas);
- Crabrawler 23, Crabominable 29, Mudbray 27, Mudsdale 29 (B23: 108 caixas);
- **Total: 338 caixas novas** (`10.863 + 338 = 11.201`), catálogo final
  de **397 espécies autorais e 11.201 caixas** (todas entre 23 e 30
  caixas, sem `allowFewerBoxes`).

As **36 capturas** iniciais passaram **todas de primeira, sem nenhum
timeout**, em 4 grupos de 3 `kinds`. As 8 espécies refinadas após a r1
foram recapturadas nos três temas e com o retrato limpo da Pokédex (com
verificação de timestamp de recência dos arquivos antes de montar a
pasta da r2).

## Leitura cega

Todos os revisores foram sessões independentes em modelos da mesma
família, sem shell, manifestos ou gabarito, recebendo apenas os pares de
imagens (`r-*` = retrato limpo real da Pokédex sem texto e
`*-aurora.png` = captura em jogo no tema Aurora), sempre em **grupos de
até 3 amostras (máximo 6 imagens)**.

### Resultado consolidado: 8/12 nomeados em 1º palpite

**8 das 12 espécies (66,7%) têm nome exato em 1º palpite por revisor cego
independente na versão final publicada** (nenhuma das oito sofreu
alteração depois de aprovada):

| Espécie | Rodada · amostra | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0686 Inkay | r2 · b1 | **Inkay — 97%** | Frillish |
| 0674 Pancham | r1 · a2 | **Pancham — 97%** | Pangoro |
| 0675 Pangoro | r1 · a3 | **Pangoro — 96%** | Pancham |
| 0697 Tyrantrum | r2 · c1 | **Tyrantrum — 97%** | Emboar |
| 0677 Espurr | r2 · a1 | **Espurr — 94%** | Meowstic |
| 0678 Meowstic | r1 · a1 | **Meowstic — 88%** | Lucario |
| 0749 Mudbray | r2 · b3 | **Mudbray — 85%** | Mudsdale |
| 0750 Mudsdale | r1 · d3 | **Mudsdale — 75%** | Tauros |

Destaques e aprendizados visuais:

- **Dois pares-irmãos com os dois membros acertando em 1º palpite**:
  - **`Pancham (97%)` × `Pangoro (96%)`** — o grupo A inteiro acertou 3/3
    na r1, com Pancham e Pangoro se citando mutuamente no 2º palpite.
  - **`Espurr (94%)` × `Meowstic (88%)`** — Meowstic acertou na r1 (88%,
    distinto de Lucario pelas mechas laterais brancas e corpo compacto).
    Espurr errou na r1 (`Komala 80%`) por um **erro de briefing meu**: a
    memória clássica dizia "olhos pretos vazios", mas a arte oficial
    moderna de Espurr (verificada abrindo a imagem oficial) tem **olhos
    rosa-lilás `#f4b6e2` com íris violeta `#7850b8`**! Depois de corrigir
    a cor dos olhos e os tufos creme das orelhas, Espurr acertou **94%** —
    validação direta de olhar a arte oficial moderna em vez da memória.
- **`Mudbray (85%)` e `Mudsdale (75%)`** ambos acertaram (em revisores
  diferentes), se citando no 2º palpite — diferenciação perfeita da
  linhagem de equinos.

## Aceite individual documentado das 4 espécies restantes

- **Tyrunt (#696)** — *Fiel à arte oficial após refazer a cabeça; lido
  como `Maschiff` (40%, leitura explicitamente incerta).* Na r1 Tyrunt
  parecia tartaruga (`Drednaw 86%`) porque tinha uma grade de 4 dentes
  quadrados e chifres achatados. Na versão final reduzi os dentes para
  presinhas pontiagudas, fiz cabeçona de bebê T-Rex com grandes olhões
  brancos, **placas cinza-claras nas bochechas**, **mandíbula bege**,
  **chifres laranja altos na testa** e **espinhas brancas no pescoço**.
  O revisor da r2 descreveu literalmente esses elementos (olhos enormes
  brancos no topo, mandíbula cinza-taupe, chifres/placas laranja no topo,
  presas brancas) e deu **40% com palpite explicitamente incerto** —
  "cabeça grande e em bloco na cor marrom... duas placas laranjas... área
  cinza-taupe clara". A causa de puxar para caninos/ursídeos é a postura
  vertical em `'limb'` (as duas patas traseiras grossas ficam abertas em
  LDM/RDM e o focinho avançado lê como focinho de cachorro). Na inspeção
  direta nos três temas (e lado a lado com Tyrantrum, que acertou **97%**
  com grande confiança), ele é claramente o filhote menor de rocha marrom
  com chifres laranja e olhos grandes da arte oficial, e totalmente
  distinto do T-Rex vermelho de barba branca. Aceite individual
  documentado.
- **Malamar (#687)** — *Associado a forma de sapo/ultra-beast bípede;
  lido como `Grafaiai` (91%)*. O modelo original foi refeito na r2 de
  acordo com a arte oficial (manto-índigo com pontas ciano, fitas magenta
  em curva descendente, braços-tentáculo lilás, seis manchas amarelas).
  O revisor da r2 descreveu **todos esses traços canônicos da Malamar**
  ("seis marcações amarelas dispostas em duas colunas de três", "faixa
  magenta larga envolvendo pescoço/ombros com prolongamentos rosa
  descendo lateralmente", "olhos amarelos", "face escura"), e mesmo
  assim mapeou a silhueta vertical de braços grandes pendentes para o
  Grafaiai — outro Pokémon magro de braços compridos coloridos com
  marcas brilhantes. No 3D (`687-malamar-aurora.png`, conferida nos
  mosaicos das três versões) o corpo é suspenso/flutuante (`plan: float`),
  sem cabeça de mamífero e com a ponta de lança índigo acima do rosto;
  é **claramente diferente de Inkay**, que acertou **Inkay 97%** na
  mesma rodada, confirmando a linhagem. Aceite individual documentado.
- **Crabrawler (#739)** — *Pinças gigantes ciano funcionaram, mas a
  silhueta vertical leu como `Nidoking` (78%).* Na r1 foi lido Seismitoad
  (94%) por causa das pinças roxas altas parecendo bolsas de sapo. Refiz
  o modelo com as pinças **ciano grandes nas laterais**, chifre creme
  vertical e tórax roxo com plastrão amarelo. Na r2 o revisor descreveu
  exatamente as "duas estruturas laterais muito grandes em ciano/azul-
  turquesa", a "projeção única no topo em amarelo-pálido/creme" (o chifre
  do Crabrawler!) e o "peito claro amarelo" — mas interpretou as pinças
  ciano como orelhas de Nidoking e a cabeça roxa estreita entre elas
  como focinho de réptil bípede. O motivo estrutural é a regra do motor
  de animação que obriga `'limb'` a ter **dois clusters separados
  LDM/RDM**: pernas de caranguejo espaçadas leem como duas pernas
  humanoides. Na inspeção direta nos três temas (`739-crabrawler-aurora.png`
  e retrato `clean-portrait-739-crabrawler.png`) e prancha 0°/40°/80°/145°,
  as pinças ciano laterais grandes, o tórax roxo e o chifre creme
  longo correspondem fielmente à arte oficial (só as garras são múltiplas
  em vez de 6 patinhas laterais finas). Aceite individual documentado.
- **Crabominable (#740)** — *Lido como `Indeedee` (91%) pelo rosto claro
  com marcas laterais ciano e dois chifres creme.* Reestruturei a
  Crabominable da r1 (que era lida como Eiscue 70% por causa da máscara
  escura quadrada inteira) para ter **cabeça branca de neve sem máscara
  escura**, **pinças brancas de palma ciano com garras roxo-escuras** e
  **bigode roxo com dois pelos brancos caindo**, como a arte oficial do
  yeti. O revisor descreveu todos esses elementos ("olhos azul-ciano",
  "boca larga roxa exibindo dentes/presas brancos", "estruturas amarelas
  em cima"), porém a cabeça clara emoldurada pelas grandes pinças
  azul-ciano laterais lembrou as orelhas azuis do Indeedee (uma associação
  de silhueta cabeça branca + laterais ciano). Na inspeção direta nos
  três temas e lado a lado com Crabrawler, ela é claramente o caranguejo
  de neve maior de pelugem branca, pinças gigantes ciano nas mãos e
  bigode de presas roxas. Aceite individual documentado.

## Desempenho e validação

Passada única final executada na branch após merge de `origin/main`
(`543ed43`): `build-species-art.mjs --write` (prova de só inserções
acima), `generate-species.mjs --check` (1025 espécies, **397 autorais,
11.201 caixas**), `npm run typecheck`, os **45 testes** de `arte-voxel`,
`arte`, `modelos` e `species` e `npm run build` todos passaram. No
`bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos** (gzip **368.228 B**);
- maior carregamento de geração: **24.243 B brutos** (gzip **7.986 B**;
  teto 24.576 B);
- p95 de frame com 96 criaturas: **10,4 ms** (teto 33,3 ms).
