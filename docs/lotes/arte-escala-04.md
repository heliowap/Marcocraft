# Arte voxel — quarto lote da escala

Este lote completa as famílias dos iniciais de Johto, além de reunir
cinco espécies de Hoenn. As evoluções são comparadas entre si e com os
modelos já aprovados de Chikorita e Cyndaquil.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0153 | Bayleef | A folha em foice e o colar de brotos não aparecem |
| 0154 | Meganium | Faltam a flor ao redor do pescoço e as antenas |
| 0156 | Quilava | Dorso pouco definido; faltam as chamas na cabeça e na garupa |
| 0157 | Typhlosion | Corpo quadrúpede alaranjado, sem colar de fogo |
| 0158 | Totodile | Bípede estreito, sem o focinho de crocodilo e a cauda robusta |
| 0159 | Croconaw | Focinho pequeno e manchas claras do ventre pouco legíveis |
| 0160 | Feraligatr | Figura alta e estreita, sem a mandíbula larga e os espinhos dorsais |
| 0281 | Kirlia | Bípede rosa sem saia, cabelo verde ou projeções vermelhas |
| 0282 | Gardevoir | Silhueta rosa sem vestido longo e sem cabelo verde |
| 0302 | Sableye | Cores apagadas; olhos de gema e garras não se destacam |
| 0303 | Mawile | Mandíbula posterior reduzida a uma peça pequena |
| 0306 | Aggron | Bípede azul estreito, sem placas de armadura e cauda robusta |

O aceite segue os [critérios de arte voxel](../arte-voxel.md): comparação
com referência, revisão cega, conferência nos dois Temas e na Pokédex, e
benchmark.

Na primeira prancha cega, os dois revisores identificaram Kirlia e
Gardevoir com confiança alta. Em Kirlia citaram as aletas rosadas, a saia
curta e as pernas verdes. Em Gardevoir citaram a franja, a aleta do peito
e o vestido longo de base aberta.

Na prancha com as três linhas de Johto, os dois revisores distinguiram
cada evolução, incluindo Chikorita e Cyndaquil como comparação. Também
reconheceram Sableye, Mawile e Aggron. A confiança foi alta, exceto para
Aggron, que recebeu confiança média nos dois pareceres.

| Espécie | Traços que sustentaram a identificação |
|---|---|
| Bayleef | Corpo amarelo-claro, pescoço erguido, folha curva e colar de brotos |
| Meganium | Pescoço comprido, antenas amarelas e corola rosa larga |
| Quilava | Corpo baixo com dorso azul-escuro, ventre creme e chamas nas duas extremidades |
| Typhlosion | Apoio bípede, ventre creme, costas escuras e colar de fogo |
| Totodile | Corpo azul compacto, boca aberta, focinho longo e espinhos vermelhos |
| Croconaw | Corpo azul mais atarracado, ventre amarelo marcado e crista vermelha alta |
| Feraligatr | Mandíbula saliente, braços largos, corpo robusto e cristas vermelhas |
| Sableye | Corpo roxo, orelhas pontudas, olhos de gema e rubi no peito |
| Mawile | Corpo amarelo pequeno, olhos rosados e mandíbula escura dentada atrás da cabeça |
| Aggron | Cabeça blindada, dois chifres claros, placas nos membros e cauda robusta |

Foram abertas e conferidas as **36 capturas**: 12 em Expedição Aurora,
12 no Clássico e 12 nos retratos carregados da Pokédex. Os modelos já
aprovados de B06 e B09 permaneceram idênticos nos chunks gerados.

Passaram 50 testes direcionados, a checagem de tipos e a checagem do
catálogo. O benchmark mediu **1.413.386 B brutos / 368.236 B gzip** na
entrada e **7.681 B brutos / 2.829 B gzip** no maior chunk por geração,
já contando o módulo compartilhado. Carregou os 1.013 modelos sem os
legados e mediu 21,5 ms no p95 com 96 criaturas.
