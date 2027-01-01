# Arte voxel — décimo nono lote da escala

Este lote volta a Kanto e reúne as linhas do tatu, dos Nidoran e
das plantas carnívoras e do lodo. Bellsprout, Ninetales e Cloyster
já modelados servem de comparação nas faixas.

| # | Espécie | Foco do redesenho |
|---|---|---|
| 0027 | Sandshrew | Carapaça segmentada amarela, focinho claro e garras brancas |
| 0028 | Sandslash | Espinhos marrons no dorso e garras frontais enormes |
| 0029 | Nidoran♀ | Orelhas enormes de interior verde-azulado e manchas roxas |
| 0030 | Nidorina | Espinhos dorsais e orelhas médias |
| 0031 | Nidoqueen | Bípede azul de barriga creme segmentada e boca aberta |
| 0032 | Nidoran♂ | Orelhas enormes e chifre frontal maior que o da fêmea |
| 0033 | Nidorino | Espinhos dorsais maiores e manchas mais escuras |
| 0034 | Nidoking | Bípede roxo de barriga creme e cauda enrolada |
| 0070 | Weepinbell | Boca rosada aberta e folhas laterais grandes |
| 0071 | Victreebel | Tampa de folha, presas brancas e jarro amarelo |
| 0088 | Grimer | Lodo roxo ereto com listras e boca aberta |
| 0089 | Muk | Lodo maior e mais achatado, boca enorme |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

São **323 caixas** em 12 novos modelos: Weepinbell usa 21,
Grimer e Muk 22, Victreebel 25 e as demais espécies 28–30. As
modelagens foram só inserções nas fontes B01/B02/B03: as 30
entradas autorais anteriores dos três chunks ficaram byte a byte
idênticas.

## Leitura cega e aceite visual

A leitura coletiva com as fotos Aurora renomeadas não nomeou
nenhuma das 12 (animais genéricos com traços parcialmente
certos: orelhas de interior escuro e segmentos dorsais dos
Nidoran, barriga creme e boca rosada da Nidoqueen, corpo amarelo
e folhas do Weepinbell). Repetida com retrato frontal ampliado
(sem texto) + foto por amostra, com revisores novos que não
modelaram as espécies, o resultado foi: Nidoran♀ (65) e
Weepinbell (60) nomeados; o complexo Nidoran identificado nos
três machos e na Nidorina, com troca de sexo/estágio entre
irmãos (Nidorina→Nidoran♂, Nidoking→Nidoqueen, par
Nidoran♂/Nidorino invertido) sempre com os traços certos
(interior verde-azulado × azul-escuro das orelhas, chifre
frontal, espinhos dorsais, barriga creme segmentada dos
bípede); Sandshrew, Sandslash e Nidoqueen descritos por
placas/barriga creme, espinhos marrons e garras brancas e boca
enorme rosada sem o nome; Victreebel (tampa de folha e jarro
amarelo) e os lodos Grimer/Muk (listras roxo-escuras, boca
preta com interior cinza) igualmente descritos por traços.

Foram abertas as **36 capturas** em Expedição Aurora, Clássico
e Pokédex e conferidas contra a arte oficial e o ícone. Os
retratos frontais distinguem as evoluções: placas segmentadas
do Sandshrew × espinhos marrons e foices brancas do Sandslash;
orelhas enormes de interior verde-azulado (♀/♂) × azul-escuro
(Nidorina) × marrom (Nidoqueen adulta de barriga creme em
placas), machos roxos de chifre comprido × fêmeas azuis; boca
rosada frontal com olhos grandes do Weepinbell × tampa de
folha, presas e boca no topo do Victreebel; Grimer ereto e
compacto × Muk maior, de boca enorme e braço lateral comprido.

Passaram o catálogo (241 espécies autorais, 7.047 caixas no
total), os 45 testes direcionados, a checagem de tipos e o
build. O carregamento inicial mediu **1.413.386 B brutos /
368.227 B gzip**, o maior carregamento de geração **15.532 B
brutos / 5.197 B gzip** (incluindo o módulo compartilhado) e,
com 96 criaturas, o p95 ficou em **18,1 ms** — dentro dos
tetos de 1.450 KiB / 400 KiB, 24 KiB por geração e 33,3 ms.
