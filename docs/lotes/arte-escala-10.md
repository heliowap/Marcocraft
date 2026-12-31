# Arte voxel — décimo lote da escala

Este lote volta a Kanto. Ponyta e os dois primeiros fantasmas entram
na comparação com Rapidash e Gengar, que já têm arte autoral.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0077 | Ponyta | Quadrúpede alaranjado genérico, sem crina e cauda de fogo |
| 0079 | Slowpoke | Quadrúpede rosa estreito, sem o focinho largo, as orelhas curvas e a cauda robusta |
| 0080 | Slowbro | Bípede rosa sem a concha na cauda, que o distingue de Slowking |
| 0092 | Gastly | Forma roxa com haste, sem núcleo escuro e nuvem de gás ao redor |
| 0093 | Haunter | Forma roxa com haste, sem rosto angular e mãos suspensas |
| 0100 | Voltorb | Corpo vermelho com membros, sem esfera bicolor |
| 0101 | Electrode | Corpo vermelho com membros, sem a esfera de cores invertidas e o sorriso |
| 0120 | Staryu | Forma com apêndices verticais, sem as cinco pontas nem a gema central clara |
| 0121 | Starmie | Forma roxa erguida, sem os dois discos estrelados e a gema rubra |
| 0131 | Lapras | Peixe azul, sem o pescoço erguido, casco e quatro nadadeiras |
| 0137 | Porygon | Bípede rosa e azul sem bico, corpo facetado nem cauda angular |
| 0143 | Snorlax | Bípede estreito e escuro, sem o ventre creme largo e as patas curtas |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores identificaram Ponyta e Rapidash com confiança alta.
Ponyta foi reconhecido pelo porte menor e pela crina de fogo, enquanto
o chifre e as pernas longas distinguiram Rapidash. Ambos reconheceram
Slowbro pela concha na cauda, distinguindo-o da coroa de Slowking.
Slowpoke recebeu um palpite correto e outro de Rattata; a proporção da
cabeça, do focinho e da cauda voltou para ajuste. Na nova leitura,
ambos reconheceram Slowpoke com confiança alta pelo corpo rosa
alongado e rente ao chão, pelo focinho creme e pela cauda curva.

Os dois revisores também reconheceram os seis modelos de B04 com
confiança alta. A nuvem roxa de Gastly e as mãos separadas de Haunter
distinguiram os dois do sorriso e dos pés de Gengar. Voltorb e
Electrode se distinguiram pela posição das metades vermelha e branca
e pela expressão. A joia de moldura dourada aparece nas duas estrelas;
Staryu tem cinco pontas ocres e Starmie, duas camadas roxas.

As partículas de gás de Gastly e as mãos de Haunter são as quatro
peças intencionalmente separadas, com justificativa na fonte.

Lapras, Porygon e Snorlax também foram reconhecidos com confiança alta
pelos dois revisores: o pescoço comprido e o casco espinhoso de Lapras;
o bico em cunha, o corpo rosa e ciano e a cauda voltada para cima de
Porygon; e o corpo largo azul-petróleo, a barriga creme e os olhos
fechados de Snorlax.

Os 12 modelos somam **350 caixas**. Os 23 modelos anteriores de B03 a
B05 permaneceram idênticos nos chunks gerados.

Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. Seis vistas em três quartos, nos dois Temas, complementam a
leitura da concha de Slowbro e das pontas e joias de Staryu e Starmie.

O carregamento inicial mediu **1.413.386 B brutos / 368.236 B gzip**.
O maior chunk, com o módulo compartilhado, mediu **11.670 B brutos /
3.965 B gzip**. A rodada carregou os 1.013 modelos sem os legados;
com 96 criaturas, o p95 ficou em **21,1 ms** e o máximo, em 21,4 ms.
