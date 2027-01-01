# Arte voxel — décimo sétimo lote da escala

Este lote volta a Unova e reúne duas linhas de fantasmas, duas linhas
de dragões e Emolga.

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0562 | Yamask | Forma violeta com haste, sem a máscara dourada, os braços e os olhos vermelhos |
| 0563 | Cofagrigus | Forma violeta com haste, sem o sarcófago dourado e as mãos de sombra |
| 0587 | Emolga | Ave amarela, sem a silhueta de esquilo, a membrana escura e a face branca |
| 0607 | Litwick | Forma violeta com haste, sem o corpo de cera, o olho amarelo e a chama lilás |
| 0608 | Lampent | Forma violeta com haste, sem o globo de lanterna e os dois braços curvos |
| 0609 | Chandelure | Forma violeta com haste, sem os quatro braços de lustre e as chamas |
| 0610 | Axew | Bípede verde genérico, sem as presas claras, a crista e a gola marcada |
| 0611 | Fraxure | Bípede verde parecido com Axew, sem as presas longas e as placas escuras |
| 0612 | Haxorus | Bípede ocre, sem as presas em machado, o contraste escuro e a cauda robusta |
| 0633 | Deino | Quadrúpede azul com olhos visíveis, sem a franja escura que cobre a cabeça |
| 0634 | Zweilous | Quadrúpede azul de uma cabeça, sem a segunda cabeça e os tufos escuros |
| 0635 | Hydreigon | Forma violeta com haste, sem as três cabeças, as asas e a cauda |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

Os 12 candidatos somam **350 caixas**, conectadas após a
quantização. Litwick usa 21 caixas e Deino, 29; os outros modelos
usam 30.

## Diagnóstico da primeira versão

**Lote em revisão.** A primeira versão dos 12 modelos está no
commit `3729eaa`.

| Faixa | Candidato | Resultado da leitura cega e próximo ajuste |
|---|---|---|
| B18 | Yamask | Reconhecido com confiança baixa em ¾; de frente chegou a parecer uma ave. Engrossar a máscara dourada, marcar o rosto gravado e separar a leitura dos braços. |
| B18 | Cofagrigus | Reconhecido numa rodada, indefinido em outra. Dar ombros e pés afunilados ao sarcófago, reforçar olhos, sorriso e as quatro mãos. |
| B18 | Emolga | Reconhecido em ¾ pelos patágios, face branca e cauda escura. Uma vista pequena confundiu com Morpeko. |
| B19 | Litwick | Reconhecido pela cera clara, pelo olho amarelo e pela chama violeta. |
| B19 | Lampent | Reconhecido em ¾ pela tampa e pelos braços curvos; em vistas ortográficas foi confundido. |
| B19 | Chandelure | Reconhecido em ¾ com confiança baixa. Arredondar e escurecer o globo, destacar os olhos e separar as quatro chamas laterais da central. |
| B19 | Axew | Reconhecido em ¾ pelas presas claras, olhos vermelhos e crista. |
| B19 | Fraxure | Confundido com humanoide/inseto. Separar as presas no maxilar, avançar as pontas carmim e dar contraste à região traseira cinza. |
| B19 | Haxorus | Reconhecido pelas lâminas vermelhas, armadura ocre e cauda grossa. |
| B20 | Deino | Indefinido. Avançar o focinho azul e deixar pescoço e quatro apoios claros, mantendo os olhos sob a franja. |
| B20 | Zweilous | Reconhecido em ¾; de frente, as duas cabeças pareceram orelhas. Separar pescoços e focinhos e manter quatro apoios. |
| B20 | Hydreigon | Confundido com humanoide alado. Dar boca e volume às duas cabeças laterais, destacar seis lâminas de asa e manter as pernas recolhidas acima da cauda. |

Na primeira versão, foram abertas **36 capturas** em Expedição Aurora,
Clássico e Pokédex. Passaram 45 testes direcionados, tipos, catálogo e
build. O benchmark mediu **1.413.386 B brutos / 368.230 B gzip** no
carregamento inicial e **14.100 B brutos / 4.822 B gzip** no maior
carregamento de geração, incluindo o módulo compartilhado. Com 96
criaturas, o p95 ficou em **15,9 ms**. Repetir as capturas afetadas, as
verificações e o benchmark depois dos ajustes.

## Continuação do Devin local

O commit `eb16eee` preserva as três fontes do Devin byte a byte e
atualiza os chunks gerados. Na comparação com a primeira versão, só
as sete entradas abaixo mudaram; as outras sete entradas dos chunks
B18–B20 ficaram idênticas.

| Espécie | Refino e resultado recuperado da revisão cega |
|---|---|
| Yamask | Máscara mais espessa e braços curvos. Confundido com Emboar na prancha coletiva; não há conclusão isolada registrada. |
| Cofagrigus | Sarcófago afunilado e quatro mãos de sombra. Reconhecido com confiança alta na leitura isolada. |
| Chandelure | Globo gradeado mais escuro e cinco chamas com volumes separados. Reconhecido com confiança alta na leitura coletiva. |
| Fraxure | Presas separadas, focinho mais escuro e quadril cinza. Ainda confundido com Haxorus na leitura isolada. O Devin tentou iniciar um segundo refino, mas atingiu o limite do modelo antes da edição. |
| Deino | Focinho azul mais projetado, juba baixa e quatro apoios. Reconhecido com confiança alta na leitura coletiva. |
| Zweilous | Pescoços e focinhos mais separados. Reconhecido com confiança alta na leitura isolada. |
| Hydreigon | Cabeças laterais maiores e quadril recolhido. Reconhecido com confiança média na leitura coletiva. |

O compilador em memória validou **217 espécies e 6.382 caixas** no
catálogo autoral, incluindo as mesmas **350 caixas do lote 17**.
Depois de sincronizar os chunks, passaram a checagem do catálogo,
os 45 testes direcionados, tipos e build. A revisão cega ainda está
incompleta. As 36 capturas e o benchmark acima são da primeira
versão; falta repetir a conferência em jogo e medir a versão final.

## Verificação técnica da retomada (2027-01-01)

- Base `9afccf5` com `3729eaa` e `eb16eee` aplicados por cherry-pick.
- Sincronização dos chunks sem alterações; catálogo, 45 testes direcionados, tipos e build aprovados.
- Fontes em `data/art` só com linhas adicionadas em relação à base.
- Benchmark: inicial 1.413.386 B brutos / 368.229 B gzip; maior geração 14.100 B brutos; p95 de 14,8 ms com 96 criaturas.
- **Aceite visual pendente:** Fraxure, leitura cega de Yamask e as 36 capturas finais não foram feitos nesta retomada. Não publicar na `main` antes disso.
