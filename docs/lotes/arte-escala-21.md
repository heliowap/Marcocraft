# Arte voxel — vigésimo primeiro lote da escala

Este lote continua Kanto com a linha dos insetos de casco, as duas
larvas-casulo, a linha das bolas doces, os morcegos, duas pedras da
linha do Golem e as duas avestruzes. Butterfree, Ninetales e Golem
já modelados servem de comparação nas faixas.

| # | Espécie | Foco do redesenho |
|---|---|---|
| 0011 | Metapod | Casulo verde angular em bico, sulcos horizontais e olhos brancos de tampa pesada |
| 0013 | Weedle | Anéis ocre com pintas rosas, chifre branco na testa e focinho rosa grande |
| 0014 | Kakuna | Casulo cônico amarelo com topo angular, olhos pretos e braços cruzados na frente |
| 0015 | Beedrill | Inseto de listras amarelo/preto com ferrão caudal e agulhões brancos longos |
| 0039 | Jigglypuff | Bola rosa de olhos cianos grandes, cachinho na testa e orelhas de ponta escura |
| 0040 | Wigglytuff | Corpo rosa oval de orelhas longas de interior escuro e barriga clara |
| 0041 | Zubat | Morcego azul sem olhos, boca aberta de caninos, orelhas pontudas e asas magenta |
| 0042 | Golbat | Boca preta imensa com presas e língua, olhos brancos e asas mauve abertas em V |
| 0074 | Geodude | Pedregulho cinza sem pernas, sobrancelhas em V e dois braços de punhos cerrados |
| 0075 | Graveler | Rocha larga de cintura azul-acinzentada, boca rosada e quatro braços de garras |
| 0084 | Doduo | Corpo marrom de duas cabeças em pescoços escuros longos e patas cáqui |
| 0085 | Dodrio | Três cabeças castanhas em leque com bicos para fora, penas verdes e cauda rosa |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

São **336 caixas** em 12 novos modelos: Jigglypuff usa 25; Metapod
e Geodude usam 26; Kakuna 27; Golbat, Graveler e Doduo 28;
Wigglytuff e Zubat 29; Weedle, Beedrill e Dodrio 30. As modelagens foram
só inserções nas fontes B01/B02/B03 contra a base do lote 20
(`d5902f1`): as 54 entradas autorais anteriores dos três chunks
ficaram byte a byte idênticas (verificadas por SHA-256 por entrada) e
`git diff -U0` contra a base tem **0 linhas removidas** nos três
arquivos. Na última rodada de refino, as sete entradas não alteradas
também permaneceram byte a byte idênticas às da rodada anterior.

## Leitura cega e aceite visual

O lote passou por três rodadas de leitura cega com revisores que não
modelaram as espécies. A amostra usou o retrato frontal ampliado sem
texto da Pokédex mais a foto em Expedição Aurora, com arquivos de
nomes neutros e gabarito fora da pasta das imagens.

- **Rodada 1** (coletiva): 7/12 nomeados no primeiro palpite
  (Doduo 99, Beedrill 92, Jigglypuff 92, Metapod 75, Golbat 60,
  Kakuna 45 e Wigglytuff 35); Weedle, Zubat, Geodude, Graveler e
  Dodrio motivaram o primeiro refino.
- **Rodada 2** (após o refino 2, revisores novos): 6/12 no primeiro
  palpite (Doduo 93, Jigglypuff 94, Beedrill 92, Wigglytuff 90,
  Dodrio 86 e Golbat 72), mas a inspeção em jogo mostrou fraquezas
  reais remanescentes: Weedle sem o focinho rosa, Golbat com asas
  verticais que sumiam em ¾, Geodude alongado parecido com um totem,
  Graveler lendo como Geodude e Dodrio com cabeças se cruzando no
  olhar lateral.
- **Rodada final** (após o refino 3 de Weedle, Golbat, Geodude,
  Graveler e Dodrio, com revisores novos nos grupos E e F):
  **8/12 exatas no primeiro palpite**, com confiança média 81 nos
  acertos — Golbat (78), Dodrio (90), Jigglypuff (86), Graveler (62,
  com os quatro braços reconhecidos como quatro e distinguindo-se
  de Geodude), Doduo (98, «inequívoco»), Wigglytuff (82, distinguindo
  de Jigglypuff pelas orelhas longas de interior escuro), Zubat (65)
  e Beedrill (88). Os quatro que não receberam o nome exato no
  primeiro palpite foram descritos pelos traços próprios: Geodude
  recebeu Aron (50) com **Geodude como segundo palpite** (sobrancelha
  escura pesada, olhos brancos e corpo de rocha); Metapod recebeu a
  pré-evolução Caterpie (45) e citou Metapod explicitamente como
  alternativa (corpo verde segmentado tipo casulo); Weedle recebeu
  Hippopotas (60), mas com focinho rosa retangular enorme dominando a
  face, olhos pretos com brilho branco, corpo bege/ocre, pintas e
  patas rosas e cone branco no topo (todos os traços do Weedle,
  incluindo o focinho novo); Kakuna recebeu Hypno (55), lendo o corpo
  amarelo cônico e os olhos de tampa semicerrados e confundindo a
  crista/braços cruzados com focinho.

Foram abertas as **36 capturas** finais em Expedição Aurora, Clássico
e Pokédex (também montadas em mosaicos sem perda), conferidas contra
a arte oficial e o ícone. Os retratos e as fotos distinguem as
evoluções e espécies próximas: casulo verde angular do Metapod ×
larva de anéis ocre com focinho rosa e chifre branco do Weedle ×
casulo amarelo de ponta e braços do Kakuna × abelha de olhos vermelhos,
lanças brancas e listras do Beedrill; bola rosa de olhos turquesa e
cachinho da Jigglypuff × orelhas compridas de interior escuro e
barriga clara da Wigglytuff; boca pequena sem olhos e asas magenta
da Zubat × boca preta enorme com quatro presas, língua e asas mauve
em V do Golbat; pedregulho cinza de dois braços e boca escura do
Geodude × rocha de quatro braços, cintura azul-acinzentada e boca
rosada do Graveler (com Golem #76 já autoral muito diferente); duas
cabeças em pescoços escuros do Doduo × três cabeças em leque e
penas escuras do Dodrio.

Passaram a sincronia arte↔chunks (`build-species-art.mjs`),
`generate-species.mjs --check` (catálogo com **265 espécies autorais,
7.688 caixas**; 251/999 da escala além das 14 do piloto, faltando 748),
a checagem de tipos (`typecheck`), os **45 testes direcionados**
(`arte-voxel`, `arte`, `modelos`, `species`) e o `build`. O
carregamento inicial mediu **1.413.386 B brutos / 368.228 B gzip**
(tetos 1.484.800 / 409.600 B), o maior carregamento de geração com
chunk compartilhado **20.642 B brutos / 6.754 B gzip** (teto
24.576 B) e, com 96 criaturas, o p95 ficou em **13,7 ms** (teto
33,3 ms).
