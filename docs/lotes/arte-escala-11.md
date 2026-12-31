# Arte voxel — décimo primeiro lote da escala

Este lote reúne as três famílias de iniciais de Paldea e a de
Tinkaton. A comparação inclui as três formas de cada linha na mesma
escala.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0906 | Sprigatito | Bípede verde, sem apoio felino nem máscara de folhas no rosto |
| 0907 | Floragato | Bípede verde genérico, sem gola escura, tufos nas bochechas e flor na haste |
| 0908 | Meowscarada | Bípede verde e marrom, sem máscara, capa e gola de pétalas claras |
| 0909 | Fuecoco | Quadrúpede alaranjado, sem a cabeça larga, a face clara e os dois dentes |
| 0910 | Crocalor | Quadrúpede alaranjado, sem a coroa de fogo e sem o apoio bípede |
| 0911 | Skeledirge | Quadrúpede alaranjado estreito, sem o crânio claro, as chamas e o pássaro |
| 0912 | Quaxly | Bípede azul estreito, sem plumagem branca, bico amarelo e topete azul |
| 0913 | Quaxwell | Bípede azul genérico, sem penteado alto e nadadeiras ou asas distintas |
| 0914 | Quaquaval | Bípede azul estreito, sem penacho e cauda em leque |
| 0957 | Tinkatink | Bípede rosa sem martelo nem as mechas claras do topo da cabeça |
| 0958 | Tinkatuff | Bípede rosa sem o martelo de metal e as duas mechas da cabeça |
| 0959 | Tinkaton | Bípede rosa sem o martelo desproporcional e a cabeleira clara |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os dois revisores identificaram as 12 espécies sem ver os nomes.
Sprigatito, Meowscarada, Fuecoco, Skeledirge, Quaxly, Quaxwell,
Quaquaval e Tinkaton receberam confiança alta dos dois. Floragato e
Crocalor receberam confiança média dos dois; Tinkatink e Tinkatuff,
alta de um e média do outro.

As linhas se distinguiram pela passagem de felino quadrúpede a
mascarado de pernas longas, pelo tufo e pela coroa de fogo antes do
crocodilo comprido, e pelo topete, bico e postura crescentes das aves.
Nos martelos, o destaque passa do pequeno cabo erguido ao martelo de
duas chapas e à marreta maior que o corpo. Meowscarada conserva a
máscara e a gola clara; a flor suspensa não aparece no modelo.

São **353 caixas** em B29 (iniciais) e B30 (família Tinkatink),
sem caixas desconectadas após a quantização.

Passaram 45 testes direcionados, a checagem de tipos e a checagem do
catálogo, além do build sobre a base com o lote 10.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico e
Pokédex. As vistas em três quartos da linha de Quaxly mostram a
progressão dos topetes e das asas, e as da linha de Tinkatink
confirmam a progressão de tamanho e formato dos martelos.

O carregamento inicial mediu **1.413.386 B brutos / 368.226 B gzip**.
O maior chunk, com o módulo compartilhado, mediu **11.670 B brutos /
3.974 B gzip**. A rodada carregou os 1.013 modelos sem os legados;
com 96 criaturas, o p95 ficou em **15,1 ms** e o máximo, em 16,4 ms.
