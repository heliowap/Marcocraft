# Arte voxel — oitavo lote da escala

Este lote volta a Sinnoh para as famílias de Luxray, Floatzel, Lopunny e
Lucario, além de Rotom, Dialga e Palkia em suas formas normais.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0403 | Shinx | Bípede amarelo, sem pelagem azul e cauda com estrela |
| 0404 | Luxio | Bípede amarelo, sem quatro apoios, juba escura nem cauda estrelada |
| 0405 | Luxray | Quadrúpede amarelo genérico, sem juba volumosa ou placas de cor distintas |
| 0418 | Buizel | Peixe azul, sem o colar flutuador e a cauda dupla |
| 0419 | Floatzel | Peixe azul, sem a boia alongada em torno do tronco nem a cauda dupla |
| 0427 | Buneary | Bípede acinzentado, sem uma orelha dobrada e sem os tufos creme |
| 0428 | Lopunny | Bípede acinzentado, sem as orelhas longas e pendentes e os tufos claros |
| 0447 | Riolu | Bípede vermelho, sem a máscara escura e a pelagem azul |
| 0448 | Lucario | Bípede azul estreito, sem o focinho, as pontas do peito e das mãos e a máscara |
| 0479 | Rotom | Forma amarela flutuante, sem núcleo laranja nem braços de raio |
| 0483 | Dialga | Quadrúpede cinza genérico, sem pescoço blindado, crista e diamante frontal |
| 0484 | Palkia | Bípede azul, sem a armadura marfim e as pérolas dos ombros |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores identificaram Buneary pela orelha dobrada e pelos
tufos creme na parte inferior, e Lopunny pela silhueta alta e pelas
orelhas longas e pendentes. Riolu foi reconhecido pela postura
compacta, pela máscara e pela cauda curta, com confiança média.
Lucario foi reconhecido com confiança alta pelo focinho saliente,
pelas orelhas altas e pelo peito creme.

Rotom, Dialga e Palkia também foram reconhecidos com confiança alta
nos dois pareceres. Em Rotom, os revisores citaram o núcleo laranja
e os raios azul-claros. Em Dialga, destacaram o apoio quadrúpede, o
pescoço alto e as placas claras. Em Palkia, citaram o apoio bípede, as
pérolas dos ombros e a cauda curvada.

Shinx, Luxio e Luxray foram distinguidos pela progressão da juba:
Shinx tem a face azul-clara e orelhas largas, Luxio tem pelo escuro
ao redor do pescoço e Luxray tem uma juba preta angulosa. A ponta
amarela da cauda liga as três formas. Em Buizel, os dois pareceres
citaram o porte esguio e as orelhas altas; em Floatzel, a boia grossa
pelas laterais do tronco e a cauda mais volumosa. Buizel recebeu
confiança média; os demais reconhecimentos tiveram confiança alta.

Os 12 modelos novos usam 30 caixas por espécie. As nove entradas
anteriores de B13 e as três de B14 permaneceram idênticas nos chunks
gerados.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. Palkia também foi conferido em terra nos dois Temas, pois
a água encobria parte da armadura e dos apoios nas primeiras vistas.

Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build. A entrada mediu **1.413.386 B brutos / 368.230 B
gzip**, e o maior chunk, B13 com o módulo compartilhado, mediu
**11.670 B brutos / 3.969 B gzip**. O benchmark carregou os 1.013
modelos sem os legados e mediu **11,8 ms de p95 com 96 criaturas**.
