# Arte voxel — décimo quarto lote da escala

Este lote reúne os iniciais de Galar e a linha de Dragapult.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0810 | Grookey | Bípede verde, sem focinho alaranjado, topete e graveto |
| 0811 | Thwackey | Bípede verde genérico, sem as cores do rosto e os dois gravetos |
| 0812 | Rillaboom | Bípede verde esguio, sem o volume de gorila, a juba e o tambor |
| 0813 | Scorbunny | Bípede laranja, sem pelagem branca, orelhas de coelho e marca no nariz |
| 0814 | Raboot | Bípede laranja, sem gola alta, extremidades escuras e orelhas que recuam |
| 0815 | Cinderace | Bípede laranja, sem o contraste branco, vermelho e escuro nem a postura de corredor |
| 0816 | Sobble | Bípede azul, sem o corpo baixo, a crista clara e a cauda enrolada |
| 0817 | Drizzile | Bípede azul genérico, sem a franja, a cauda curvada e os detalhes esverdeados |
| 0818 | Inteleon | Bípede azul curto, sem a silhueta delgada, crista e cauda comprida |
| 0885 | Dreepy | Forma roxa com haste, sem a cabeça achatada, olhos amarelos e cauda afilada |
| 0886 | Drakloak | Forma roxa com haste, sem os braços laterais nem o Dreepy carregado na cabeça |
| 0887 | Dragapult | Forma roxa com haste, sem a cabeça larga em cunha, a cauda longa e os Dreepy |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores reconheceram Dreepy e Dragapult com confiança alta,
e Drakloak com confiança média. A forma pequena tem olhos amarelos,
cabeça achatada e cauda fina. Drakloak se distingue pelo filhote no
topo, peito claro e cauda curva; Dragapult, pelos dois lançadores rosa
na cabeça larga e pela cauda turquesa em gancho.

Todos os iniciais também foram reconhecidos pelos dois revisores.
Thwackey recebeu confiança média; os outros oito, alta. A linha de
Grookey progride do broto e focinho alaranjado aos dois gravetos e
braços escuros, até a juba larga e o apoio nos nós dos dedos de
Rillaboom. Rillaboom segue a pose do ícone, sem tambor. Na linha de
Scorbunny, as pontas laranja dão lugar à gola alta de Raboot e às
pernas longas e faixas de Cinderace. Na linha de Sobble, a crista
amarela, a franja roxa com extremidades verdes e a cauda longa em
gancho separam as três formas.

São **360 caixas** em B26 e B28, todas conectadas após a quantização.
Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. As duas vistas no mundo mostram o filhote sobre Drakloak
e os dois lançadores de Dragapult; a crista, a franja e a cauda
comprida distinguem os três membros da linha de Sobble.

O carregamento inicial mediu **1.413.386 B brutos / 368.237 B gzip**.
O maior chunk, com o módulo compartilhado, mediu **11.670 B brutos /
3.963 B gzip**. A rodada carregou os 1.013 modelos sem os legados;
com 96 criaturas, o p95 ficou em **12,3 ms** e o máximo, em 13,6 ms.
