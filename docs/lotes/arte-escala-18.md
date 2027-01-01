# Arte voxel — décimo oitavo lote da escala

Este lote volta a Kanto e reúne duplas e linhas evolutivas conhecidas.
Alakazam, Machamp e Dragonite servem de comparação. As fichas foram
recriadas a partir da arte oficial e do ícone de cada espécie,
aproveitando as distinções anotadas na sessão do Devin.

| # | Espécie | Foco do redesenho |
|---|---|---|
| 0052 | Meowth | Cabeça felina com moeda, focinho, patas e cauda curvada |
| 0053 | Persian | Postura de felino adulto em quatro patas, gema vermelha e cauda comprida |
| 0054 | Psyduck | Bico largo, topete de três fios e pés palmados |
| 0055 | Golduck | Apoio bípede, cabeça com gema e membranas entre os dedos |
| 0056 | Mankey | Corpo compacto e felpudo, focinho suíno e cauda curva |
| 0057 | Primeape | Corpo eriçado, punhos de luva, braceletes e postura firme |
| 0063 | Abra | Postura sentada, pálpebras fechadas, orelhas pontudas e ombros ocres |
| 0064 | Kadabra | Estrela na testa, bigode, cauda espessa e colher |
| 0066 | Machop | Corpo compacto cinza-azulado, três cristas e braços musculosos |
| 0067 | Machoke | Ombros largos, cinto e marcas vermelhas nos braços |
| 0147 | Dratini | Corpo serpentino curto, orelhas claras e ventre de outro tom |
| 0148 | Dragonair | Corpo serpentino longo, chifre, orelhas grandes e orbes azuis |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

São **344 caixas** em 12 novos modelos: Dratini usa 23, Psyduck 26,
Golduck e Mankey 28–29 e as demais espécies 29–30. As modelagens
foram só inserções nas fontes B02/B03/B05: as 30 entradas autorais
anteriores dos três chunks ficaram byte a byte idênticas.

Na leitura coletiva cega das fotos Aurora renomeadas, os revisores
nomearam **11 das 12 espécies**: Meowth (86), Golduck (82) e
Psyduck (80) com confiança alta; Abra (85) também alta. Dragonair
(65), Machop (60), Machoke (60) e Primeape (60) receberam
confiança média; Mankey (55), Kadabra (55) e Dratini (60) ficaram
entre média e baixa, sempre com os traços certos (moeda dourada e
bigodes do Meowth; bico creme enorme e fios pretos do Psyduck;
gema rubra e mãos palmadas do Golduck; focinho suíno rosa dos
primatas, separados pelos grilhões pretos e pela ausência de
cauda do Primeape; olhos fechados e ombreiras do Abra; estrela,
bigode e colher única do Kadabra; cristas triplas do Machop;
listras rubras e cinto dourado do Machoke; orbes do Dragonair).
Persian foi descrito como quadrúpede creme de cabeça erguida com
marcas avermelhadas na cabeça/pescoço e quatro pernas finas
(65/100), sem o nome — em ¾ a gema e os olhos se fundem num bloco
rubro ao lado da cabeça virada; de frente, no retrato da Pokédex,
a gema central sobre o focinho distingue o quadrúpede adulto do
Meowth bípede de moeda.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. As espécies aquáticas foram fotografadas no palco de
água do script; as serpentes se apoiam nas espiras, sem pernas.
Alakazam (preexistente) segue maior, com duas colheres, e Machamp
com quatro braços; Dragonite permanece o bípede alado laranja,
sem relação visual com as serpentes.

Passaram o catálogo (229 espécies autorais, 6.724 caixas no
total), os 45 testes direcionados, a checagem de tipos e o build.
O carregamento inicial mediu **1.413.386 B brutos / 368.235 B
gzip**, o maior carregamento de geração **14.848 B brutos /
5.092 B gzip** (incluindo o módulo compartilhado) e, com 96
criaturas, o p95 ficou em **13,5 ms** — dentro dos tetos de
1.450 KiB / 400 KiB, 24 KiB por geração e 33,3 ms.
