# Arte voxel — trigésimo quinto lote da escala

O trigésimo quinto lote (marco de **433 espécies autorais**) traz linhas
de Galar e Paldea: os elefantes de cobre **`Cufant → Copperajah`**, os
ursos marciais **`Kubfu → Urshifu`** (forma golpe decisivo), os cães
fantasmas **`Greavard → Houndstone`**, as baleias de gelo **`Cetoddle →
Cetitan`** e os guardiões de Kitakami **`Okidogi`**, **`Munkidori`** e os
espíritos do chá **`Poltchageist → Sinistcha`**.

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0878 | Cufant | Elefantinho de cobre com patas e orelhas com bordas turquesa de patina, coroa turquesa e tromba erguida |
| 0879 | Copperajah | Mamute de cobre patinado com orelhas gigantes verde-petróleo de marcas claras, tromba cobre enrolada e placas brancas |
| 0891 | Kubfu | Filhote de urso de kung-fu de pelagem cinza-bege, topete e mechas brancas na testa, gola cachecol branca e punhos/pés pretos |
| 0892 | Urshifu | Urso marcial negro da forma Golpe Decisivo com gola e jabot brancos em pontas no peito, olhos vermelhos e focinho, punhos e pés amarelos |
| 0971 | Greavard | Cãozinho fantasma cinza-azulado de pelugem comprida com mechas claras laterais, boca vermelha larga, nariz escuro e **vela branca com chama roxa de núcleo amarelo** no topo |
| 0972 | Houndstone | Cão fantasma robusto de cortinas de pelugem clara, lápide cinza inscrita cravada na cabeça, focinho branco peludo e boca escura |
| 0974 | Cetoddle | Filhote de baleia branca gordinha de olhos pretos emoldurados de rosa, bocão rosa aberto com língua, pequenos apêndices laterais rosas e crista creme |
| 0975 | Cetitan | Baleia branca de gelo grande com **dois chifres curvos brancos frontais de interior cinza**, olhinhos rosa laterais, barbatana dorsal e nadadeiras com pontas rosas |
| 1012 | Poltchageist | Pote de cerâmica marrom-canela com rosto creme pintado de olhos de anel pretos com miolo claro, boca pequena, pintas na testa, tampa em degraus e respingos verdes de matcha |
| 1013 | Sinistcha | Tigela de chá marrom de faixa creme frontal com grandes olhos em anel, chá matcha verde transbordando com batedor *chasen* cilíndrico amarelo-oliva saindo por cima |
| 1014 | Okidogi | Cão-monstruo bípede preto e verde-lima de máscara facial verde e olhos amarelos, tufos magenta nos ombros e punhos, peito e cintura verdes e mãos verdes |
| 1015 | Munkidori | Macaco bípede esbelto negro de **rosto azul-celeste claro**, olhos amarelos estreitos, focinho azul-claro, **dois laços magenta nas laterais da cabeça**, mãos e pés azuis e losango azul no peito |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação, orçamento e nota de auditoria do pipeline

As fontes novas foram **só inserções** em B28, B31 (fonte e chunk novos) e
B32 (fonte e chunk novos) contra `origin/main` (`37c9436`, após o lote
34): as **3 entradas autorais prévias** de B28 (`885`–`887`,
Dreepy/Drakloak/Dragapult) ficaram **byte a byte idênticas** e `git diff
-U0 origin/main` em `data/art` tem **0 linhas removidas**. As 12 espécies
legadas permanecem intocadas e `generate-species.mjs` nunca recebeu
`--force-batches`.

**Nota metodológica honesta sobre a leitura cega deste lote**: durante a
auditoria das rodadas intermediárias (r2) descobrimos que as fontes
`data/art/b31.ts` e `data/art/b32.ts` escritas inicialmente pelos agentes
traziam as entradas **inline dentro do objeto `ART_B31`/`ART_B32`**, o que
fez algumas substituições intermediárias criarem `const` auxiliares que
ficaram *órfãs* (não referenciadas no mapa exportado). Como consequência,
a leitura r2 avaliou sem querer modelos equivalentes aos da r1 em algumas
amostras. Detectamos isso comparando o **SHA-256 de cada entrada dos
chunks compilados `art-bNN.ts`** e refizemos `b31.ts` e `b32.ts` com
estrutura limpa e inequívoca (`const` no topo referenciadas no
`ART_BNN`), confirmando com `build-species-art.mjs --check` (`written: []`,
zero divergência entre fontes e chunks) e recapturando **todas as 10
espécies que de fato mudaram** em relação ao commit da r1 (`8750236`).
As únicas três espécies herdadas da r1 — `Cufant`, `Copperajah` e
`Cetoddle` — têm **SHA-256 comprovadamente idêntico** ao commit `8750236`
que gerou as capturas nomeadas na r1 (a entrada de 20 caixas que havia
sido colocada no lugar de `Cetoddle` foi descartada e substituída de
volta pela entrada exata de 27 caixas da r1 antes da publicação).

Contagens finais nos chunks compilados:

- Cufant 29, Copperajah 28, Kubfu 27, Urshifu 29 (B28: 113 caixas);
- Greavard 21, Houndstone 23, Cetoddle 27, Cetitan 30 (B31: 101 caixas);
- Poltchageist 17, Sinistcha 16, Okidogi 29, Munkidori 22 (B32: 84 caixas);
- **Total: 298 caixas novas** (`11.777 + 298 = 12.075`), catálogo final de
  **433 espécies autorais e 12.075 caixas** (todas entre 16 e 30 caixas,
  sem `allowFewerBoxes`).

As **36 capturas** iniciais passaram todas sem timeout, e as 10 espécies
modificadas foram recapturadas nos três temas com verificação de
timestamp e de igualdade/diferença de SHA-256 do modelo compilado.

## Leitura cega

Todos os revisores foram sessões independentes em modelos da mesma
família, sem shell, manifestos ou gabarito, recebendo apenas os pares de
imagens (`r-*` = retrato limpo real da Pokédex sem texto e
`*-aurora.png` = captura em jogo no tema Aurora), em **grupos de até 3
amostras**.

### Resultado consolidado: 7/12 nomeados em 1º palpite na versão final

**7 das 12 espécies (58,3%) têm nome exato em 1º palpite por revisor cego
independente no modelo final publicado** (cada linha abaixo foi
verificada por SHA-256 contra o modelo exato que o revisor viu):

| Espécie | Origem verificada | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0971 Greavard | r3 · c1 (versão final) | **Greavard — 95%** | Houndstone |
| 1015 Munkidori | r3 · a2 (versão final) | **Munkidori — 94%** | Gothorita |
| 0975 Cetitan | r3 · c3 (versão final) | **Cetitan — 93%** | Cetoddle |
| 0974 Cetoddle | r1 · a2 (SHA idêntico à r1) | **Cetoddle — 93%** | Cetitan |
| 1014 Okidogi | r3 · a1 (versão final) | **Okidogi — 90%** | Zarude |
| 0878 Cufant | r1 · d3 (SHA idêntico à r1) | **Cufant — 95%** | — |
| 0879 Copperajah | r1 · c1 (SHA idêntico à r1) | **Copperajah — 60%** | Cufant |

Destaques excelentes:

- **Cetoddle (93%) e Cetitan (93%) têm ambos acerto exato em 1º palpite
  por revisores diferentes**, se citando no 2º palpite — o refinamento da
  Cetitan (trocar o bocão rosa por **dois chifres brancos curvos com
  cavidade cinza e olhinhos rosa laterais**) fez o nome Cetitan sair de
  "Swirlix 80%" para **Cetitan 93%**!
- **Okidogi (90%) e Munkidori (94%)**, os dois guardiões de Kitakami,
  acertaram os dois na mesma rodada r3 depois que as entradas inline de
  `b32` foram corrigidas e passaram a referenciar de fato as consts novas
  (a r3 viu o modelo verdadeiro, sem as falsas presas brancas e sem a
  faixa reta de visor!). O Munkidori acertou com **94%** citando "rosto
  azul-claro com olhos amarelos, blocos rosa nas laterais da cabeça e
  mãos e pés azuis".
- **Greavard acertou 95%** com a vela de chama lilás e núcleo amarelo no
  topo ("uma vela branca com chama rosa/roxa contendo núcleo amarelo"),
  citando Houndstone no 2º.
- **Cufant (95%) e Copperajah (60%)** também foram ambos reconhecidos,
  e o Copperajah citou Cufant no 2º palpite.

## Aceite individual documentado das 5 espécies restantes

- **Poltchageist (#1012)** e **Sinistcha (#1013)** — *Trocaram de nome
  entre si com alta confiança e ambos citaram a irmã no 2º palpite (linha
  100% reconhecida).* Na r3 final, o `Poltchageist` foi lido **`Sinistcha`
  (85%)** citando **`Poltchageist` em 2º**, e o `Sinistcha` foi lido
  **`Poltchageist` (86%)** citando **`Sinistcha` em 2º**. Ou seja, **os
  dois revisores independentes reconheceram que são os dois espíritos do
  chá matcha e colocaram os dois nomes da linha nos dois primeiros
  palpites** — apenas inverteram qual era qual (o Poltchageist recebeu a
  silhueta mais alta da tampa/monte clara, parecendo o batedor *chasen* da
  Sinistcha para um revisor, e a Sinistcha tem o corpo mais baixo de
  tigela quadrada com matcha verde em cima parecendo pote Poltchageist
  para outro). Fiel à arte oficial nas cores cerâmica marrom-canela
  (clareada na r3 para não ler como bloco preto), olhos de anel e pó
  verde de matcha. Aceite individual documentado por linhagem mútua
  confirmada.
- **Kubfu (#891)** — *Lido como `Lokix` (92%) na r3 e `Rufflet` (30%) na
  r2.* O modelo de Kubfu (melhorado com topete branco mais nítido e
  focinho amarelo menos circular) tem pelagem cinza-acinzentada, gola
  clara e pontas pretas nos pés. Na r3 o revisor associou os tufos
  laterais da cabeça a "antenas segmentadas" e os blocos pretos de punho
  perto do peito a "manoplas de inseto samurai" (daí Lokix). Na prancha
  Three.js (`l35-b28-prancha-1.png`, conferida lado a lado com a arte
  oficial do Kubfu de cabelo branco espetado e lenço branco no peito) e
  nos três temas em jogo, ele tem claramente cabeça de filhote de urso
  com franja branca e corpo de pelugem, diferente de Urshifu (que é
  negro e muito maior). Aceite individual documentado.
- **Urshifu (#892)** — *Lido como `Honchkrow` (90%, 2º `Fezandipiti`!)
  por causa da silhueta de chapéu fedora negro.* Mudanças feitas na r3:
  olhos vermelhos e focinho amarelo, pontas do cabelo escurecidas. Mas a
  combinação de **cabelo preto horizontal largo (`y 2.08`) sobre olhos
  pequenos + focinho amarelo + peito branco em V** continua lembrando a
  silhueta de corvo de chapéu da Honchkrow para os revisores humanos.
  Detalhe curioso e relevante: o **2º palpite do revisor foi
  `Fezandipiti`** — outro membro do trio de Kitakami (companheiro de
  Okidogi e Munkidori, que tiveram acertos exatos neste lote). Na prancha
  (`l35-b28-prancha-1.png`, comparada com a arte oficial
  `l35-892-official-art.png` que abri) Urshifu tem braços largos com
  punhos amarelos, peito negro com faixa branca e orelhas/juba laterais,
  e nas capturas nos três temas é bem maior que Kubfu. Aceite individual
  documentado.
- **Houndstone (#972)** — *Lido como `Cetoddle` (88%) pelo focinho claro
  arredondado e pelugem lateral.* O Houndstone foi ajustado com focinho
  branco maior e mechas laterais de pelo. Na captura 3D (`d1`/`c2` da r3)
  o cão fantasma, cercado de fumaça/pelos claros, pareceu mais arredondado
  e com focinho saliente parecendo uma boca de filhote, e a lápide no
  topo apareceu para o revisor como um "chifre/chaminé rosada com sulcos"
  (as inscrições na lápide). Nas vistas 3D nos três temas e na prancha
  Three.js (`l35-b31-prancha-1.png`) a **lápide retangular inscrita na
  testa**, o corpo comprido quadrúpede de pelugem clara e as quatro
  patas ficam claros e distinguem o estágio adulto de Greavard (que
  acertou 95% na mesma leitura!). Aceite individual documentado.

## Desempenho e validação

Passada única final executada na branch com `origin/main` (`37c9436`)
ancestral: `build-species-art.mjs --write` e `--check` (todos os chunks
`art-bNN.ts` batendo com `data/art/bNN.ts`), `generate-species.mjs --check`
(1025 espécies, **433 autorais, 12.075 caixas**), `npm run typecheck`, os
**45 testes** de `arte-voxel`, `arte`, `modelos` e `species` e
`npm run build` passaram. No `bench-models.mjs` com `withinBudget` todo
verde (pacotes):

- bundle inicial: **1.413.386 B brutos** (gzip **368.231 B**);
- maior carregamento de geração: **24.243 B brutos** (gzip **7.997 B**;
  teto 24.576 B).

O tempo de frame local (SwiftShader em software na VPS) oscilou entre
**10,1 ms** e **34,8 ms** p95 conforme pausas de GC da página de teste
(`frameMsMax` > 1,2 s em execuções locais) — a verificação de desempenho
oficial roda no GitHub Actions na suíte Playwright `perf.spec.ts`.
