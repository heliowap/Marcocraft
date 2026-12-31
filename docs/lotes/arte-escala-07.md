# Arte voxel — sétimo lote da escala

Este lote completa as famílias dos iniciais de Unova e inclui as linhas
de Excadrill e Zoroark. Samurott entra na comparação com Oshawott e Dewott
com o modelo do piloto.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0495 | Snivy | Bípede verde compacto, sem a gola clara e a folha larga da cauda |
| 0496 | Servine | Bípede verde genérico, sem o colar amarelo e a silhueta alongada |
| 0497 | Serperior | Serpente verde baixa, sem pescoço erguido e lapelas claras |
| 0498 | Tepig | Quadrúpede alaranjado, sem orelhas escuras nem a ponta da cauda |
| 0499 | Pignite | Bípede estreito, sem o focinho suíno e o tronco arredondado |
| 0500 | Emboar | Bípede laranja sem a gola de fogo, o ventre escuro e as espirais |
| 0501 | Oshawott | Bípede azul estreito, sem cabeça clara grande e concha no ventre |
| 0502 | Dewott | Bípede azul genérico, sem as conchas laterais nem os bigodes claros |
| 0529 | Drilbur | Bípede ocre, sem o focinho rosado e as garras largas |
| 0530 | Excadrill | Quadrúpede ocre, sem apoio bípede, lâmina na cabeça e garras de aço |
| 0570 | Zorua | Bípede marrom, sem a silhueta de raposa, o tufo vermelho e as quatro patas |
| 0571 | Zoroark | Bípede marrom, sem a juba longa vermelha e as garras marcadas |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Na primeira revisão cega, ambos identificaram Excadrill pela broca na
cabeça, pelas garras metálicas e pelas marcas rubras do peito. Drilbur foi
confundido com Pinsir porque as duas mãos erguidas pareciam pinças saindo
da cabeça. Zoroark foi reconhecido pela postura bípede, pelo focinho e
pela juba vermelha longa. Zorua foi confundido com Litten: a cauda fina,
as orelhas verticais e as marcas vermelhas aproximavam a silhueta da
de um gato. Drilbur e Zorua voltaram para ajuste.

Na segunda prancha, os dois revisores reconheceram Zorua com confiança
alta. O topete alto, as orelhas abertas, a cauda cheia e as manchas
isoladas sobre os olhos distinguem a raposa. Ambos também voltaram a
reconhecer Zoroark.

Na leitura seguinte de Drilbur, ambos reconheceram a toupeira pelo
focinho rosado, pelas mãos em pá e pelas marcas azuladas no ventre.
As mãos agora partem dos ombros abaixo da cabeça. Os dois revisores
também voltaram a reconhecer Excadrill com confiança alta.

Os dois revisores distinguiram as três linhas dos iniciais, incluindo
Samurott como referência. Snivy ficou marcado pelo focinho e a folha
erguida; Servine, pela gola amarela e a cauda horizontal; Serperior,
pelo corpo serpentino e as duas pontas douradas. O quadrúpede Tepig
separou-se do bípede Pignite pelo apoio e pela ponta rubra da cauda,
enquanto Emboar foi reconhecido pela gola de fogo e o tronco escuro.
Em Oshawott, os traços mais úteis foram a cabeça branca e a concha no
ventre; em Dewott, a cabeça azul-clara e as duas conchas nos quadris.
Dewott recebeu confiança média em um parecer; os demais reconhecimentos
tiveram confiança alta.

As **36 capturas** foram abertas e conferidas: 12 em Expedição Aurora,
12 no Clássico e 12 na Pokédex. Os três modelos já aprovados em B16
permaneceram idênticos no chunk gerado. Os 12 novos modelos têm 359
caixas no total, com Oshawott usando 29 e cada um dos demais usando 30.

Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build. A entrada mediu **1.413.386 B brutos / 368.236 B
gzip** e o maior chunk mediu **9.066 B brutos / 3.155 B gzip**, incluindo
o módulo compartilhado. O benchmark carregou os 1.013 modelos sem os
legados e mediu **13,6 ms de p95 com 96 criaturas**.
