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

Os 12 modelos somam **348 caixas**, conectadas após a
quantização: Litwick usa 21, Yamask 28 e Deino 29; os outros usam 30.

## Diagnóstico da primeira versão

A primeira versão dos 12 modelos está no commit `3729eaa`
(preservado por cherry-pick sobre a base `9afccf5`).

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

## Continuação do Devin local

O commit `eb16eee` preservou as três fontes do Devin byte a byte e
atualizou os chunks gerados. Na comparação com a primeira versão, só
sete entradas mudaram; as outras sete entradas dos chunks B18–B20
ficaram idênticas.

| Espécie | Refino e resultado recuperado da revisão cega |
|---|---|
| Yamask | Máscara mais espessa e braços curvos. Confundido com Emboar na prancha coletiva; sem conclusão isolada registrada. |
| Cofagrigus | Sarcófago afunilado e quatro mãos de sombra. Reconhecido com confiança alta na leitura isolada. |
| Chandelure | Globo gradeado mais escuro e cinco chamas com volumes separados. Reconhecido com confiança alta na leitura coletiva. |
| Fraxure | Presas separadas, focinho mais escuro e quadril cinza. Ainda confundido com Haxorus na leitura isolada. |
| Deino | Focinho azul mais projetado, juba baixa e quatro apoios. Reconhecido com confiança alta na leitura coletiva. |
| Zweilous | Pescoços e focinhos mais separados. Reconhecido com confiança alta na leitura isolada. |
| Hydreigon | Cabeças laterais maiores e quadril recolhido. Reconhecido com confiança média na leitura coletiva. |

## Retomada (2027-01-01)

Na branch `ci/arte-escala-17b`, criada da `origin/main` (`9afccf5`)
com `3729eaa` e `eb16eee` aplicados por cherry-pick, o checkout
local do Devin foi preservado sem alterações. Só duas espécies
voltaram a ser modeladas:

- **Fraxure** (ainda confundido com Haxorus): as presas viraram três
  segmentos por lado nascendo nos cantos do maxilar e avançando
  para a frente (-Z) e para fora, cinza-escuras com ponta rubra;
  boca aberta com língua rosa entre elas; crista fundida numa
  lâmina baixa varrendo para trás; manchas rubras sobre o quadril
  cinza (ausentes antes); coxa/canela/pé/garra com o mesmo pivô.
- **Yamask** (leitura isolada pendente): a máscara desceu e se
  separou do capuz por um vão escuro atravessado só pela fita;
  oval mais largo com o rosto gravado em relevo marrom espesso
  (olhos fechados, nariz e boca); olho rubro maior e redondo com
  pupila; braços finos descendentes terminando em punhos
  bulbosos, com vão entre braços e máscara (28 caixas).

Depois da sincronização dos chunks, as únicas entradas alteradas
em relação a `eb16eee` são #562 e #611: as outras 12 entradas dos
chunks B18–B20 (incluindo Zorua e Zoroark) ficaram byte a byte
idênticas, e as fontes só têm linhas adicionadas em relação à base.

## Leitura cega e aceite visual

A leitura isolada foi repetida a cada rodada com revisores que não
modelaram as espécies e sem nomes, referências ou gabarito. Em
Fraxure, os palpites evoluíram de "humanoide/inseto" (diagnóstico
inicial) e "goblin de orelhas pontudas" para um bípede terópode
verde-cinza (35–45/100) que descreve focinho cinza projetado, boca
aberta com língua rosa, ponta avermelhada da presa em perfil,
manchas rubras nas pernas e cauda grossa horizontal. Em Yamask,
os palpites evoluíram de "morcego/pinguim" para um espectro de um
só olho rubro (35/100) que descreve capuz afunilado com gancho,
olho vermelho com pupila, braços segmentados descendentes com
mãos, segmento dourado separado por haste escura com marcas de
face (olhos, nariz e boca) e apoio flutuante — todos os traços
distintivos, sem nomear a espécie. Na leitura coletiva final com
as fotos Aurora renomeadas, Emolga e Litwick foram nomeados
(45/100 e 40/100), Zweilous foi confundido com Deino (a espécie
irmã) e as demais foram descritas por gênero e traços corretos
com confiança baixa a média.

Foram abertas as **36 capturas finais** (Aurora, Clássico e
Pokédex) da versão refinada e conferidas contra a arte oficial e
o ícone de cada espécie. Os retratos frontais distinguem as
evoluções: Axew (crista única alta, presas curtas de marfim),
Fraxure (presas longas de ponta rubra avançando do maxilar,
manchas rubras no cinza) e Haxorus (lâminas verticais rubras,
armadura oliva); Yamask (sombra de um olho com a máscara dourada
pendente separada) e Cofagrigus (sarcófago fechado com toucado
azul e quatro mãos); Litwick, Lampent e Chandelure pelas chamas
e pelos braços; Deino, Zweilous e Hydreigon pelo número de
cabeças sob a franja escura. Os fantasmas foram fotografados ao
pôr do sol (cópia temporária do script de captura, fora do Git),
com luz ≥ 0,45 e sem flash de dano.

Passaram o catálogo (217 espécies autorais, 6.380 caixas no
total), os 45 testes direcionados, a checagem de tipos e o build.
O carregamento inicial mediu **1.413.386 B brutos / 368.234 B
gzip**, o maior carregamento de geração **14.100 B brutos /
4.822 B gzip** (incluindo o módulo compartilhado) e, com 96
criaturas, o p95 ficou em **10,4 ms** — dentro dos tetos de
1.450 KiB / 400 KiB, 24 KiB por geração e 33,3 ms.
