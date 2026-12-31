# Arte voxel — décimo terceiro lote da escala

Este lote reúne os iniciais de Alola, Rockruff, Lycanroc na Forma
Diurna e Mimikyu com o disfarce. Pikachu serve de comparação para
Mimikyu.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0722 | Rowlet | Ave verde, sem o volume redondo castanho, a face clara e o laço de folhas |
| 0723 | Dartrix | Ave verde genérica, sem a franja, a face clara e as asas longas |
| 0724 | Decidueye | Ave verde e roxa, sem o capuz de folhas nem as asas que formam o manto |
| 0725 | Litten | Felino laranja, sem corpo escuro, faixas vermelhas no rosto e tufos nas bochechas |
| 0726 | Torracat | Felino laranja liso, sem a juba escura, as faixas e o sino de fogo |
| 0727 | Incineroar | Bípede laranja, sem listras escuras, ombros largos e cinturão de fogo |
| 0728 | Popplio | Quadrúpede azul de patas finas, sem a gola, o nariz rosa e as nadadeiras |
| 0729 | Brionne | Bípede azul, sem o focinho de leão-marinho e as camadas da gola |
| 0730 | Primarina | Bípede azul e rosa, sem a juba clara, as pérolas e o corpo de nadadeira |
| 0744 | Rockruff | Quadrúpede ocre genérico, sem o colar de pedras e a cauda clara |
| 0745 | Lycanroc | Quadrúpede ocre, sem manto claro, juba rochosa e postura de lobo |
| 0778 | Mimikyu | Bípede roxo com pés, sem o pano bege, o rosto desenhado e a falsa cauda |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores reconheceram Mimikyu com confiança alta pelo manto
bege de bainha irregular, pelo rosto de traços escuros, pelas orelhas
assimétricas e pela cauda marrom em zigue-zague. A comparação com
Pikachu mostra também os olhos verdadeiros na altura do manto.

Ambos reconheceram Rockruff com confiança alta pelo porte pequeno,
pelos olhos azuis, pelo colar claro e pela cauda erguida. Lycanroc
Forma Diurna recebeu confiança média dos dois: as pernas longas,
o focinho alongado, as orelhas eretas e a juba volumosa distinguem
a forma adulta.

Os nove iniciais foram reconhecidos com confiança alta pelos dois
revisores. Na linha de Rowlet, o disco facial e o laço dão lugar à
franja de Dartrix e ao capuz e ao manto de Decidueye. Torracat se
distingue de Litten pelo porte e pelo sino de fogo; Incineroar tem
apoio bípede, ombros largos e cinturão. A gola azul de Popplio, os
babados claros de Brionne e a mecha longa de Primarina distinguem
as três silhuetas aquáticas.

São **358 caixas** em B23 e B24, todas conectadas após a quantização.
Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. Para Decidueye, as duas capturas no mundo foram refeitas ao
anoitecer: a luz permite ver o capuz verde e o manto castanho sem
o tom vermelho do dano solar.

O carregamento inicial mediu **1.413.386 B brutos / 368.228 B gzip**.
O maior chunk, com o módulo compartilhado, mediu **11.670 B brutos /
3.974 B gzip**. A rodada carregou os 1.013 modelos sem os legados;
com 96 criaturas, o p95 ficou em **11,9 ms** e o máximo, em 12 ms.
