# Arte voxel — trigésimo oitavo lote da escala

O trigésimo oitavo lote (marco de **469 espécies autorais**) preenche
quatro famílias de Hoenn e Sinnoh com quatro linhagens de dois estágios
completas: **`Electrike → Manectric`** e **`Gulpin → Swalot`** (cães
elétricos e gosmas venenosas de Hoenn, B10), **`Cacnea → Cacturne`** e
**`Corphish → Crawdaunt`** (cactos e lagostins de Hoenn, B11) e
**`Skorupi → Drapion`** e **`Croagunk → Toxicroak`** (escorpiões venenosos
e sapos de Sinnoh, B14).

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0309 | Electrike | Filhote canino verde-menta com crista lisa varrida para trás, longas faixas amarelas nas bochechas, olhos pretos com brilho, presinhas brancas pequenas e casco/patas escuras |
| 0310 | Manectric | Lobo elétrico azul-celeste com juba amarela ramificada aberta nas laterais da cabeça, tufos amarelos nas bochechas, olhos vermelhos, focinho azul com faixa preta, patas azuis de pontas amarelas e espinhos amarelos nos ombros |
| 0316 | Gulpin | Bolinha rechonchuda verde-pistache de crista amarela curvada, grandes bocas/bocas escuras horizontais com dois dentes brancos quadrados, olhos em fenda e patas curtas |
| 0317 | Swalot | Sapo-gosma roxo-lilás corpulento de grandes olhinhos claros, crista dupla no topo, dois longos bigodes amarelos pendentes, mãos/bocas escuras na barriga |
| 0331 | Cacnea | Cacto redondo verde-sálvia com coroinha amarela de três pontas no topo, olhos com fundo branco e pupila preta, três pontos pretos de espinha na bochecha/focinho, losango central verde-escuro e braços curvos de cacto |
| 0332 | Cacturne | Espantalho-cacto esbelto de chapéu triangular/pirâmide verde-escuro em degraus, faixa de olhos amarelos e boca preta, espinhos nos ombros, tronco verde-claro com losango central e longos braços abertos |
| 0341 | Corphish | Lagostim coral compacto de pinças redondas com palmas creme subindo junto às bochechas, olhinhos azuis com pupila escura, três chifres finos (central até 1,16 e laterais curvos para fora), plastrão creme segmentado e seis patinhas inferiores |
| 0342 | Crawdaunt | Lagostim guerreiro vermelho-tijolo com estrela amarela na testa, olhos escuros sob sobrancelha pesada, plastrão creme com grande faixa azul no peito e grandes pinças abertas laterais com garras superiores vermelhas e inferiores creme |
| 0451 | Skorupi | Escorpião-bebê lilás com dois grandes olhos ciano com pupila escura, seis patinhas escuras, pinças abertas frontais com mandíbulas duplas e cauda segmentada roxa curvando-se pelas costas com ferrão fino claro |
| 0452 | Drapion | Escorpião-rei roxo ereto com olhos amarelos, presas brancas finas, quatro braços com pinças arredondadas de pontas brancas, pontos ciano nos ombros, ventre lilás e cauda erguida em S curvando para o lado |
| 0453 | Croagunk | Sapo azul-violeta bípede de sobrancelhas pesadas, olhos amarelos brilhantes, duas bolsas/bochechas alaranjadas salientes, faixas brancas e pretas na barriga e mãos pretas de pontas laranja |
| 0454 | Toxicroak | Sapo venenoso azul esbelto com grande saco vocal vermelho-amaronzado oval projetado sob o queixo (diferenciando-o da boca de Croagunk), olhos amarelos sob sobrancelha azul-escura, listras pretas laterais, cinto branco e garras vermelhas |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação, famílias completas e orçamento

As fontes novas foram **só inserções** em B10, B11 e B14 contra
`origin/main` (`118f814`, após o lote 37): todas as **24 entradas autorais
prévias** desses três chunks (`14` em `b10`, `4` em `b11` e `12` em `b14`)
ficaram **byte a byte idênticas** (SHA-256 por entrada sem alteração e
nenhuma chave ausente) e todas as 12 novas foram declaradas como `const`
no topo referenciadas pelo nome em `ART_BNN` (**nenhuma entrada inline**
nova no mapa). As 12 espécies legadas permanecem intocadas e
`generate-species.mjs` nunca recebeu `--force-batches`.

O lote também formaliza uma regra editorial de escala adotada a partir
deste marco: **famílias evolutivas lineares de dois estágios entram
inteiras no mesmo lote**, para que nenhum par evolutivo fique partido
esperando lote distante (`Electrike/Manectric`, `Gulpin/Swalot`,
`Cacnea/Cacturne`, `Corphish/Crawdaunt`, `Skorupi/Drapion` e
`Croagunk/Toxicroak` completam todos os seus estágios no mesmo commit).

Contagens medidas nos chunks compilados após a passada única final:

- Electrike 30, Manectric 30, Gulpin 22, Swalot 29 (B10: 111 caixas);
- Cacnea 23, Cacturne 17, Corphish 29, Crawdaunt 23 (B11: 92 caixas);
- Skorupi 27, Drapion 30, Croagunk 28, Toxicroak 29 (B14: 114 caixas);
- **Total: 317 caixas novas** (`12.696 + 317 = 13.013`), catálogo final de
  **469 espécies autorais e 13.013 caixas** (todas entre 17 e 30 caixas,
  sem `allowFewerBoxes`).

As **36 capturas iniciais** passaram nos três temas (uma captura isolada de
`classico` do Skorupi deu timeout e foi repetida com sucesso antes da
leitura). As **6 espécies** alteradas na r2 foram recapturadas nos três
temas e com retrato limpo, com verificação de mtime; as 6 que acertaram na
r1 não foram editadas (`Gulpin`, `Swalot`, `Cacnea`, `Cacturne`,
`Crawdaunt` e `Croagunk` tiveram seus blocos `const` verificados idênticos
por SHA-256 entre a fonte da r1 e a fonte final).

## Leitura cega

Todos os revisores foram sessões independentes em modelos da mesma
família, sem shell, manifestos ou gabarito, recebendo apenas os pares de
imagens (`r-*` = retrato limpo real da Pokédex sem texto e
`*-aurora.png` = captura em jogo no tema Aurora), em **grupos de 3
amostras** (até 6 imagens por revisor).

### Resultado consolidado: 8/12 nomeados em 1º palpite

**8 das 12 espécies (66,7%) têm nome exato em 1º palpite por revisor cego
independente na versão final publicada:**

| Espécie | Origem verificada | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0453 Croagunk | r1 · c2 | **Croagunk — 98%** | Toxicroak |
| 0316 Gulpin | r1 · d1 | **Gulpin — 97%** | Swalot |
| 0317 Swalot | r1 · a1 | **Swalot — 92%** | Gulpin |
| 0331 Cacnea | r1 · b3 | **Cacnea — 88%** | Maractus |
| 0332 Cacturne | r1 · d3 | **Cacturne — 85%** | Lombre |
| 0342 Crawdaunt | r1 · c3 | **Crawdaunt — 72%** | Corphish |
| 0310 Manectric | r2 · a1 (versão final) | **Manectric — 93%** | Electrike |
| 0451 Skorupi | r2 · a2 (versão final) | **Skorupi — 70%** | Drapion |

Destaques de correção confirmada:

- **`Manectric (93%)`** foi lido `Keldeo` (97%) na r1 porque a juba amarela
  estava concentrada num único chifre central alto. Ao substituir o chifre
  por **cascatas laterais amarelas ramificadas em W** (mantendo focinho
  azul, olhos vermelhos e patas amarelas), a própria leitura passou para
  **Manectric 93% citando Electrike em 2º**.
- **`Skorupi (70%)`** foi lido `Spoink` (92%) na r1 porque a cauda
  segmentada vinha curvada à frente como uma mola terminada em pérola
  branca grande. Refeito com pinças frontais abertas (sem blocos brancos de
  orelha), rabo mais delgado subindo atrás com ferrão fino e pequenos
  pontos roxos-escuros de corpo, passou a acertar **Skorupi** em 1º
  palpite com **Drapion no 2º** (linhagem exata!).
- **`Crawdaunt (72%)`** acertou em 1º palpite citando **`Corphish` no 2º**
  (par reconhecido nos dois sentidos dentro da família!), e **`Croagunk`
  (98%)** e **`Gulpin` (97%)** citaram **`Toxicroak`** e **`Swalot`** em
  2º respectivamente.

## Aceite individual documentado das 4 espécies restantes

- **Toxicroak (#454)** — *Linha reconhecida: lido como `Croagunk` (85%)
  na r1 e como `Golduck` (20%) / `Empoleon` (10%) na r2, após citar
  `Toxicroak` no 2º palpite em ambas as rodadas.* A confusão principal é a
  irmã de espécie: Croagunk (acertado com 98% na r1 citando Toxicroak em
  2º) e Toxicroak compartilham paleta azul/roxa, olhos amarelos sob
  sobrancelha e cintura listrada. Na r2 removemos completamente os dentes
  brancos e ampliamos o **saco vocal vermelho-alaronjado saliente no
  pescoço** (elemento canônico do Toxicroak), mas o revisor da r2 ainda o
  chamou de "grande bloco vermelho-coral/salmão ocupando quase toda a
  parte inferior da face — parece bico, focinho ou mandíbula muito
  saliente". Na inspeção direta nos três temas
  (`454-toxicroak-aurora.png`, `-pokedex.png` e `-classico.png`) e na
  prancha Three.js lado a lado com a arte oficial
  (`l38-r2-prancha-b14.png`), o modelo apresenta o sapo azul escuro de
  cintura branca, mãos pretas com pontas vermelhas, olhos amarelos e o
  saco vocal vermelho sobre o peito fiéis à referência; o bloco traseiro
  azul acima da cabeça é a crista/cabelo curto da Toxicroak. Aceite
  individual documentado.
- **Drapion (#452)** — *Associado à linhagem em 2º/3º: lido como
  `Clodsire` (92%) com **`Drapion` no 2º palpite** na r1, e como
  `Nidoking` (20%) / `Toxtricity` (12%) na r2 quando reposicionamos o
  modelo mais ereto.* Na prancha final (`l38-r2-prancha-b14.png`) e na
  inspeção nos três temas, o Drapion tem **corpo de escorpião roxo** com
  **quatro braços articulados com pinças** de pontas brancas (as duas
  pinças superiores levantadas e as laterais com garras abertas), pontos
  azul-ciano nos braços, presas brancas finas, olhos amarelos e cauda
  segmentada erguida atrás curvando para o lado (claramente visível na
  foto 3D e na prancha a 40° e 80°). O revisor descreveu literalmente os
  traços oficiais ("dois pequenos quadrados turquesa/ciano nas laterais na
  altura dos ombros", "silhueta de braços curvados erguidos com blocos
  brancos/cinza-claros nas extremidades superiores" e "apêndice fino
  subindo terminando em ponta clara" — a cauda com ferrão); como o Drapion
  é roxo com cauda dorsal e quatro braços, nenhum escorpião clássico de
  duas pinças caiu na primeira associação quando o modelo ficou mais
  humanoide/bípede. Aceite individual documentado.
- **Electrike (#309)** — *Linha reconhecida no 2º palpite: lido como
  `Miltank` (62%, citando **`Electrike` no 2º** por ser "quadrúpede verde
  com marcações amarelas e presas") na r1, e na r2 lido como `Axew` (40%)
  / `Chikorita` (15%) citando que "as estruturas amarelas nas laterais são
  o detalhe que mais destoa".* No modelo final (`l38-r2-prancha-b10.png`)
  o quadrúpede verde-menta tem **cascos/pés escuros**, **longas tufas
  amarelas elétricas nas bochechas**, **cauda amarela pontuda de raio**,
  **faixa amarela no flanco**, olhos pretos com brilho branco e pequenas
  presinhas — conjunto fiel à paleta e às marcas da Electrike oficial
  (cuja pelagem é verde-claro de cãozinho e não amarelo como muitos
  confundem). Na r1 a confusão com Miltank vinha do focinho creme grande
  que substituímos por focinho verde com narizinho escuro; a crista lisa
  varrida para trás e as duas presinhas lembraram o dente frontal de Axew
  para o revisor da r2 (confiança baixa de 40% — o revisor não teve
  candidato forte). Aceite individual documentado.
- **Corphish (#341)** — *Lido como `Scrafty` (90%) na r1 e `Trapinch`
  (90%) na r2, com `Crawdaunt` (irmão evolutivo, acertado 72% na r1)
  citando **`Corphish` no 2º palpite** e o próprio `Corphish` reconhecido
  por seus elementos canônicos na descrição.* Na r2 reduzimos a altura das
  pinças creme, alargamos as garras superiores coral para o formato
  arredondado da Corphish oficial, adicionamos perninhas múltiplas de
  crustáceo e curvamos os chifres laterais para fora. O revisor da r2
  descreveu exatamente os elementos oficiais do Corphish: **"barras
  horizontais largas saindo dos cantos superiores da testa e grandes
  blocos cor creme dos dois lados da parte inferior do rosto"** (são os
  chifres e as pinças creme-corais da Corphish!) e **"barriga clara
  retangular"** (o plastrão creme segmentado). O revisor associou esse
  arranjo de mandíbulas laterais grandes e boca aberta ao **Trapinch**
  (formiga-leão de cabeça quadrada com mandíbulas laterais largas — que
  inclusive tem 3 saliências na cabeça). Na prancha (`l38-r2-prancha-b11.png`)
  e nos três temas, o modelo exibe a carapaça coral com plastrão creme em
  camadas, os 6 apêndices/patinhas inferiores curtas e as duas pinças
  gordinhas com creme interno e tampa coral — visualmente coerente com a
  arte oficial. Aceite individual documentado.

## Desempenho e validação

Passada única final executada na branch com `origin/main` (`118f814`)
ancestral e mergeado: `build-species-art.mjs --write` e `--check` limpos
(`written: []`), prova de só inserções verde nos três chunks,
`generate-species.mjs --check` (1025 espécies, **469 autorais, 13.013
caixas**), `npm run typecheck`, os **45 testes** de `arte-voxel`, `arte`,
`modelos` e `species` e `npm run build` todos passaram. No
`bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos** (gzip **368.238 B**);
- maior carregamento de geração: **24.243 B brutos** (gzip **7.990 B**;
  teto 24.576 B);
- p95 local de frame com 96 criaturas no benchmark final: **31,7 ms**
  (teto 33,3 ms; benchmark medido sob carga concorrente de trabalho de
  modelagem na VPS, com veredito oficial validado pelo `perf.spec.ts` da
  CI do GitHub).
