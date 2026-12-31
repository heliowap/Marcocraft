# Arte voxel — quinto lote da escala

Este lote completa as famílias dos iniciais de Hoenn e a de Aggron.
Inclui também quatro espécies com silhuetas marcantes que se perdiam no
gerador procedural.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0253 | Grovyle | Bípede verde sem folhas salientes nos braços e na cabeça |
| 0254 | Sceptile | Bípede verde sem a cauda ramificada e as sementes do dorso |
| 0256 | Combusken | Bípede laranja sem bico, crista ou pernas de ave bem definidas |
| 0257 | Blaziken | Figura laranja genérica, sem plumas claras nem tornozelos marcados |
| 0259 | Marshtomp | Corpo de peixe, sem apoio bípede nem barbatanas laterais da cabeça |
| 0260 | Swampert | Corpo de peixe, sem pernas, antebraços e cristas bem definidos |
| 0297 | Hariyama | Corpo estreito sem a silhueta de lutador e as mãos largas |
| 0304 | Aron | Quadrúpede cinza genérico, sem a cabeça blindada e seus orifícios escuros |
| 0305 | Lairon | Apoio bípede, sem as placas claras em degraus sobre o dorso |
| 0359 | Absol | Quadrúpede branco sem o chifre em foice nem a juba característica |
| 0373 | Salamence | Ave bípede púrpura, sem quatro apoios nem asas vermelhas em crescente |
| 0376 | Metagross | Quadrúpede claro, sem as placas azuis e o X frontal |

O aceite segue os [critérios de arte voxel](../arte-voxel.md). Referências
e capturas ficam fora do Git.

Os dois revisores reconheceram Aron, Absol, Salamence e Metagross nas
pranchas sem nomes. Em Aron citaram o porte compacto, o capacete claro e
os detalhes azuis; em Absol, a pelagem branca, a face escura e a foice.
As asas vermelhas distinguiram Salamence, e o X frontal e as pernas
angulares distinguiram Metagross.

Hariyama foi confundido com Diggersby e, após um primeiro ajuste, com
Infernape. Os dois revisores da prancha final identificaram Hariyama com
confiança alta: citaram a postura larga, as palmas abertas, o saiote
amarelo e as pernas azul-escuras. Lairon foi inicialmente confundido com
Cetitan; depois do ajuste, ambos o reconheceram pelas placas dorsais
com orifícios e pelo corpo de quatro apoios baixos.

Os dois revisores também distinguiram as três linhas dos iniciais de
Hoenn. Grovyle foi reconhecido pela folha longa da cabeça e as pontas dos
punhos; Sceptile, pelas sementes dorsais e a cauda ramificada. A crista
estreita e as coxas laranja distinguiram Combusken, enquanto as plumas
claras e as pernas longas distinguiram Blaziken. Marshtomp foi
reconhecido pela crista única e o ventre alaranjado; Swampert, pelas duas
barbatanas altas, o corpo largo e a cauda escura.

A primeira captura de Metagross expôs um problema nas sapatas durante
a caminhada. A arte foi ajustada para manter canela, sapata e garra da
mesma perna no mesmo pivô. O renderizador gera quatro grupos móveis para
as pernas após a quantização, e as novas capturas mostram as sapatas
unidas às pernas. Os dois revisores voltaram a reconhecer Metagross,
ambos com confiança alta.

Foram abertas e conferidas as **36 capturas**: 12 em Expedição Aurora,
12 no Clássico e 12 na Pokédex. Os modelos já aprovados de B09 e B10
permaneceram idênticos nos chunks gerados. Os 12 novos modelos somam
359 caixas, dentro do teto de 30 por espécie.

Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build. O benchmark mediu **1.413.386 B brutos / 368.227 B
gzip** na entrada e **9.066 B brutos / 3.117 B gzip** no maior chunk por
geração, já com o módulo compartilhado. Carregou os 1.013 modelos sem os
legados e mediu **16,5 ms de p95 com 96 criaturas**.
