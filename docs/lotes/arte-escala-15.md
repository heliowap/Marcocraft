# Arte voxel — décimo quinto lote da escala

Este lote reúne lendários e míticos de Kanto, Johto, Hoenn e Sinnoh.
Mewtwo, Raikou, Dialga e Palkia servem de comparação.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0144 | Articuno | Ave azul genérica, sem crista, peito claro e cauda longa em fita |
| 0145 | Zapdos | Ave amarela genérica, sem a silhueta serrilhada das asas e o bico longo |
| 0146 | Moltres | Ave laranja genérica, sem as chamas da crista, das asas e da cauda |
| 0151 | Mew | Forma rosa com haste, sem cabeça felina, patas curtas e cauda comprida |
| 0244 | Entei | Quadrúpede alaranjado, sem a máscara vermelha e dourada e o manto cinza |
| 0245 | Suicune | Quadrúpede azul, sem o diadema, a juba violeta e as duas fitas |
| 0380 | Latias | Quadrúpede violeta, sem asas, corpo branco e vermelho e a marca no peito |
| 0381 | Latios | Quadrúpede violeta, sem o corpo aerodinâmico azul e branco e as asas |
| 0383 | Groudon | Quadrúpede vermelho, sem o porte bípede, as placas com sulcos e as garras claras |
| 0384 | Rayquaza | Serpente verde, sem os anéis amarelos, as aletas e a cabeça alongada |
| 0487 | Giratina | Forma violeta com haste, sem os seis apoios, a armadura e as asas negras |
| 0493 | Arceus | Quadrúpede claro, sem o anel dourado, a crista e os cascos angulados |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores reconheceram Entei e Suicune com confiança alta e
os distinguiram de Raikou. Entei tem porte robusto, coroa dourada e
carmim, peito claro e placas cinza no dorso. Suicune tem pernas
mais finas, crista azul, juba violeta e duas fitas claras.

Giratina Forma Alterada e Arceus também receberam confiança alta
dos dois revisores. O elmo dourado, as faixas do pescoço e as asas
negras com pontas vermelhas identificam Giratina. Os seis apoios
aparecem de perfil; o par central fica fixo na passada. Arceus se
distingue pelo pescoço alto, anel dourado vazado e cascos dourados.

Articuno, Zapdos e Mew receberam confiança alta dos dois revisores;
Moltres, alta de um e média do outro. Articuno se distingue pelo
peito claro e pela cauda azul em fita; Zapdos, pelas asas serrilhadas
e pelo bico fino; Moltres, pelas chamas nas bordas das asas, crista e
cauda. O porte pequeno, a cor rosa e a cauda fina identificam Mew e
o separam de Mewtwo.

Latias, Latios e Rayquaza também receberam confiança alta dos dois
revisores. Latias é mais compacta e tem pescoço erguido e marca
ciano no peito; Latios tem focinho baixo e longo, asas recuadas
e marca rosa. Rayquaza se destaca pelo corpo serpentino verde,
pelas aletas na cabeça e pelos detalhes vermelhos e amarelos.
Groudon voltou para ajuste após ser confundido com Krookodile. Os dois
revisores reconheceram a nova versão com confiança alta pela cabeça
mais baixa e larga, pelos sulcos, pelas garras e pela cauda em pá.

São **360 caixas** em 12 novos modelos, todas conectadas após a
quantização. Os 38 modelos anteriores de B05, B08, B12 e B15
permaneceram idênticos nos chunks gerados.

Passaram 45 testes direcionados, a checagem de tipos, a checagem do
catálogo e o build.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. Giratina foi fotografada ao anoitecer para que a iluminação
mostrasse as cores sem o efeito de dano solar.

Quatro capturas laterais complementam a leitura da cauda e das garras
de Groudon e das três fileiras de pernas de Giratina.

O carregamento inicial mediu **1.413.386 B brutos / 368.235 B gzip**.
O maior chunk, com o módulo compartilhado, mediu **13.453 B brutos /
4.637 B gzip**. A rodada carregou os 1.013 modelos sem os legados;
com 96 criaturas, o p95 ficou em **15,1 ms** e o máximo, em 17,3 ms.
