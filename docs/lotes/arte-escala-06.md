# Arte voxel — sexto lote da escala

Este lote reúne as três famílias de iniciais de Sinnoh e a de
Garchomp. A comparação inclui as três formas de cada linha, na mesma
escala.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0387 | Turtwig | Quadrúpede verde sem o broto no topo da cabeça ou o casco definido |
| 0388 | Grotle | Figura erguida, sem os quatro apoios e os arbustos sobre o casco |
| 0389 | Torterra | Quadrúpede com apêndices pequenos no dorso, sem a árvore e o casco rochoso |
| 0390 | Chimchar | Bípede laranja sem a chama na garupa nem a face clara de primata |
| 0391 | Monferno | Bípede laranja sem a máscara azul nem a cauda longa com chama |
| 0392 | Infernape | Bípede laranja genérico, sem crista de fogo, pelagem branca ou placas douradas |
| 0393 | Piplup | Bípede azul estreito, sem o bico amarelo nem a máscara branca |
| 0394 | Prinplup | Bípede azul genérico, sem cristas amarelas nem marcas brancas no ventre |
| 0395 | Empoleon | Bípede azul-claro, sem o tridente da testa nem as nadadeiras laminadas |
| 0443 | Gible | Quadrúpede roxo, sem a boca larga nem a barbatana no alto da cabeça |
| 0444 | Gabite | Bípede roxo sem nadadeiras laterais nem peito vermelho |
| 0445 | Garchomp | Quadrúpede roxo, sem silhueta bípede, braços em lâmina ou barbatanas |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores também distinguiram os nove iniciais e suas evoluções.
O broto de Turtwig, os arbustos de Grotle e a árvore com rochas de
Torterra separaram os três quadrúpedes. Na linha de Chimchar, distinguiram
o porte compacto e a chama rente à garupa, a máscara azul e a cauda longa
de Monferno, e a coroa de fogo e as extremidades escuras de Infernape.
Piplup foi reconhecido pela cabeça grande e pelo rosto claro; Prinplup,
pelas duas cristas amarelas; e Empoleon, pelo tridente e as nadadeiras
largas. Prinplup recebeu confiança média em um parecer; os demais
reconhecimentos tiveram confiança alta.

Os dois revisores reconheceram os três estágios da linha de Garchomp
sem os nomes. Em Gible, citaram a bocarra e a nadadeira sobre a cabeça.
Em Gabite, citaram o focinho projetado, o peito alaranjado e as pontas
claras dos membros. Em Garchomp, destacaram a cabeça larga, os braços
em lâmina e a marca amarela no ventre. Gabite recebeu confiança média
em um parecer; os demais reconhecimentos tiveram confiança alta.

Foram abertas as 36 capturas de Expedição Aurora, Clássico e Pokédex,
mais quatro vistas em ¾ de Prinplup e Empoleon.
Na linha de Piplup, o perfil em jogo evidencia o bico e as nadadeiras,
enquanto a frente mostra as duas pontas de Prinplup e o tridente de
Empoleon. O lote soma **357 caixas**: 27 para Piplup e 30 para cada uma
das outras 11 espécies.

Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build. A entrada mediu **1.413.386 B brutos / 368.234 B
gzip** e o maior chunk mediu **9.066 B brutos / 3.112 B gzip** com o
módulo compartilhado.

Com 96 criaturas, as três rodadas de 36 quadros deram p95 de 42,1 ms,
10,6 ms e 56,4 ms. Para comparar a variação com a `main`, foram medidas
quatro rodadas alternadas de 180 quadros na mesma cena: **17,1 e 20,4 ms**
na `main` e **23,5 e 12,7 ms** no candidato com Rapidash e este lote.
A cena passou de 636 para 638 draw calls e de 22.044 para 22.248
triângulos. As duas rodadas mais longas do candidato ficaram dentro
do alvo de 33,3 ms.
