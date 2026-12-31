# Arte voxel — décimo segundo lote da escala

Este lote reúne evoluções de linhas conhecidas e completa os modelos
autorais das evoluções de Eevee. Magnemite e Porygon servem de comparação.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0082 | Magneton | Robô bípede amarelo, sem os três núcleos e pares de ímãs |
| 0215 | Sneasel | Bípede escuro genérico, sem a mecha lateral, as garras e a cauda vermelha |
| 0220 | Swinub | Quadrúpede fino e alto, sem a pelagem baixa, as listras e o focinho rosado |
| 0221 | Piloswine | Quadrúpede de pernas compridas, sem a franja que encobre os olhos e as presas claras |
| 0233 | Porygon2 | Bípede rosa e azul sem bico arredondado, corpo liso e cauda erguida |
| 0461 | Weavile | Bípede escuro de detalhes ciano, sem a crista rubra e o colar de penas |
| 0462 | Magnezone | Robô bípede amarelo, sem disco metálico, olho vermelho e módulos laterais |
| 0470 | Leafeon | Quadrúpede verde uniforme, sem o corpo creme e as folhas nas orelhas e na cauda |
| 0471 | Glaceon | Quadrúpede azul uniforme, sem a franja em pontas e as marcas azul-escuras |
| 0473 | Mamoswine | Quadrúpede ciano, sem a massa marrom, a máscara azul e as presas de mamute |
| 0474 | Porygon-Z | Bípede cinza-esverdeado, sem olhos amarelos, cabeça deslocada e apêndices azuis |
| 0700 | Sylveon | Quadrúpede rosa e branco, sem os laços bicolores e as fitas |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores reconheceram Magneton e Sylveon com confiança alta.
Os três núcleos monoculares em triângulo e os ímãs vermelhos e azuis
distinguiram Magneton do Magnemite de um único núcleo. O corpo branco e
rosa, os olhos azuis e as fitas com pontas claras distinguiram Sylveon
de Eevee e Umbreon.

Ambos reconheceram Sneasel pela orelha e cauda rosas e pelas garras
claras, Swinub pelo corpo baixo listrado e focinho achatado e Porygon2
pelo corpo rosa arredondado, bico ciano e cauda erguida. Um leitor
confundiu Piloswine com Mamoswine; a franja, o perfil e as presas
voltaram para ajuste.

Na segunda prancha, os dois reconheceram Piloswine pela pelagem que
cobre o rosto, pelo focinho baixo e pelas presas curtas. Ambos o
distinguiram de Mamoswine, com máscara azul, patas grossas e presas
maiores. A crista larga e a gola vermelha separaram Weavile da orelha
longa de Sneasel. Magnezone se distinguiu pelo disco achatado, olho
vermelho e antena amarela. Leafeon tem folhagem verde no corpo creme;
Glaceon, mechas e cauda com pontas azul-escuras. Os olhos amarelos,
a cabeça separada e a cauda voltada para baixo distinguiram Porygon-Z
de Porygon2. As 12 espécies foram identificadas pelos dois revisores.

O lote soma **359 caixas**. A cabeça separada de Porygon-Z tem
justificativa na fonte e os demais modelos são conectados. Os 30
modelos anteriores nos chunks B03, B07, B08 e B15 ficaram idênticos.

Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. Os dois Temas mostram a franja que encobre os olhos de Piloswine
e a máscara azul com presas longas de Mamoswine. Os retratos distinguem
as três evoluções de Eevee pelas folhas, pelas mechas e pelas fitas.

O carregamento inicial mediu **1.413.386 B brutos / 368.234 B gzip**.
O maior chunk, com o módulo compartilhado, mediu **11.670 B brutos /
3.965 B gzip**. A rodada carregou os 1.013 modelos sem os legados;
com 96 criaturas, o p95 ficou em **17,2 ms** e o máximo, em 17,7 ms.
