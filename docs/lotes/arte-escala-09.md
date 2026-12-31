# Arte voxel — nono lote da escala

Este lote completa as famílias de Ampharos, Houndoom e Tyranitar,
compara Scyther com o Scizor já aprovado e inclui Murkrow, Slowking,
Misdreavus e Raikou.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0123 | Scyther | Inseto horizontal sem lâminas nos braços e sem o apoio bípede |
| 0179 | Mareep | Quadrúpede creme genérico, sem o volume da lã e a esfera na cauda |
| 0180 | Flaaffy | Bípede rosa sem lã na cabeça e no pescoço e sem a cauda listrada |
| 0181 | Ampharos | Bípede amarelo estreito, sem o pescoço longo e as esferas rubras |
| 0198 | Murkrow | Ave escura genérica, sem o chapéu pontudo e a cauda em leque |
| 0199 | Slowking | Bípede rosa sem a concha real na cabeça e a gola contrastante |
| 0200 | Misdreavus | Fantasma roxo genérico, sem as mechas onduladas e as contas rubras |
| 0228 | Houndour | Cão escuro sem a placa clara na cabeça e as marcas ósseas |
| 0229 | Houndoom | Cão escuro sem os chifres curvos, as costelas claras e a cauda em ponta |
| 0243 | Raikou | Quadrúpede amarelo genérico, sem presas, listras escuras nem cauda em raio |
| 0246 | Larvitar | Bípede verde compacto sem a crista única e a marca ventral vermelha |
| 0247 | Pupitar | Cápsula bege genérica, sem as placas azul-acinzentadas e as pontas do casco |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores reconheceram Scyther pelas foices claras e pelas asas,
distinguindo-o do Scizor vermelho com pinças. Mareep foi reconhecido pelo
tosão, rosto azul e esfera laranja; Flaaffy, pela pele rosa, lã no pescoço
e esfera azul; Ampharos, pelo pescoço longo com faixas e ponta vermelha
da cauda.

Houndour e Houndoom foram distinguidos pelas placas claras, pelo porte e
pelos chifres curvos de Houndoom. Na família de Tyranitar, os revisores
citaram a crista e a marca vermelha de Larvitar e o casco azulado e
afunilado de Pupitar. Larvitar recebeu confiança média; os outros
reconhecimentos tiveram confiança alta. Scizor e Tyranitar participaram
da leitura com os modelos já aprovados.

Murkrow, Slowking e Raikou foram reconhecidos com confiança alta nas
duas leituras. Os revisores citaram o chapéu pontudo de Murkrow, a
coroa clara sobre o corpo rosa de Slowking e as marcas escuras, o
dorso lilás e a cauda azul em zigue-zague de Raikou. Misdreavus foi
confundido com Sneasel por um revisor; o colar e o contorno do manto
voltaram para ajuste.

A primeira revisão de Misdreavus ainda lembrou Sneasel ou Totodile.
Na versão final, uma cabeça mais larga, um manto curto e sem pés e
cinco contas separadas abaixo do rosto definiram a silhueta. Os dois
revisores reconheceram Misdreavus pelo colar, pelos olhos amarelados
e pela cabeça azul-petróleo, com confiança alta e média.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. Os 27 modelos anteriores de B05 a B08 permaneceram idênticos
nos chunks gerados. O lote soma **359 caixas**: 29 para Pupitar e 30
para cada uma das outras 11 espécies.

Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build. A entrada mediu **1.413.386 B brutos / 368.230 B
gzip**, e o maior chunk, B13 com o módulo compartilhado, mediu
**11.670 B brutos / 3.964 B gzip**. O benchmark carregou os 1.013
modelos sem os legados. Com 96 criaturas, o p95 ficou em **28,7 ms**,
com máximo de 252,9 ms na rodada por software.
