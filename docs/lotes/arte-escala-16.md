# Arte voxel — décimo sexto lote da escala

Este lote reúne espécies de Johto e completa, nas gerações vizinhas,
as linhas evolutivas de Onix, Togepi, Wobbuffet e Sudowoodo.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0095 | Onix | Serpente cinza horizontal, sem a sequência de rochas irregulares e o chifre |
| 0163 | Hoothoot | Ave marrom genérica, sem corpo redondo, olhos vermelhos e o apoio de uma pata |
| 0164 | Noctowl | Ave marrom genérica, sem sobrancelhas altas, peito marcado e proporções adultas |
| 0175 | Togepi | Forma rosa, sem o casco claro com manchas coloridas e a cabeça em estrela |
| 0176 | Togetic | Ave rosa, sem o pescoço alongado, as asas claras e os triângulos no ventre |
| 0185 | Sudowoodo | Bípede verde e marrom, sem a silhueta de tronco e as três esferas por mão |
| 0201 | Unown | Forma escura com haste, sem o contorno da letra A e o olho central |
| 0202 | Wobbuffet | Forma azul e rosa, sem os braços azuis, a expressão e a cauda preta |
| 0208 | Steelix | Serpente cinza horizontal, sem maxilar metálico, segmentos afiados e aletas |
| 0360 | Wynaut | Forma azul genérica, sem o topete, as orelhas largas e a cauda preta |
| 0438 | Bonsly | Quadrúpede ocre, sem o corpo ereto em vaso e a copa de esferas verdes |
| 0468 | Togekiss | Ave rosa estreita, sem a envergadura branca e as marcas azuis e vermelhas |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores reconheceram Bonsly pela copa de três volumes
verdes, pela base larga e pelos pés curtos. Wynaut voltou para
ajuste após ser confundido com Wobbuffet ou Totodile. A envergadura
e o corpo de Togekiss também voltaram para ajuste após os dois
palpites de Togetic.

Hoothoot, Noctowl, Togepi, Togetic e Sudowoodo receberam confiança
alta dos dois revisores. Hoothoot tem olhos coral largos e um apoio
central; Noctowl, sobrancelhas marfim, peito marcado e duas patas.
A casca manchada distingue Togepi do pescoço comprido e das asas
pequenas de Togetic. Sudowoodo tem tronco alto, forquilha e braços
com volumes verdes, distintos da copa de Bonsly.

Onix e Steelix também receberam confiança alta dos dois revisores.
As rochas e o chifre único de Onix se distinguem do maxilar largo e
das aletas metálicas de Steelix. Unown foi reconhecido pelo olho
único e pelo glifo fino, com a forma A identificada por um revisor.
Wobbuffet foi reconhecido pela postura ereta, pelos braços erguidos
e pela cauda preta com olhos falsos.

Após o ajuste, ambos reconheceram Wynaut pelo porte baixo, pelo
tufo e pela boca aberta; reconheceram Togekiss pelo corpo branco
alongado para trás e pelas asas largas. Nessa segunda prancha,
Togetic recebeu um palpite de Togepi; o perfil e as asas são os
traços que melhor distinguem as duas formas.

São **352 caixas** em 12 novos modelos: 22 para Unown e 30 para
cada uma das outras espécies. Os 57 modelos anteriores nos chunks
afetados permaneceram idênticos. Passaram 45 testes direcionados, a
checagem de tipos, a checagem do catálogo e o build.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. As asas pequenas, o pescoço e os pés distinguem Togetic da
casca de Togepi nos dois Temas; Togekiss tem o corpo alongado de voo.

O carregamento inicial mediu **1.413.386 B brutos / 368.226 B gzip**.
O maior chunk, com o módulo compartilhado, mediu **14.100 B brutos /
4.830 B gzip**. A rodada carregou os 1.013 modelos sem os legados;
com 96 criaturas, o p95 ficou em **13,7 ms** e o máximo, em 18,4 ms.
