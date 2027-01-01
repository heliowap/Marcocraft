# Arte voxel — vigésimo lote da escala

Este lote continua Kanto com aves, o rato adulto, a cobra de
capuz, as fadas, as plantas dormideiras e as águas-vivas.
Pidgey (piloto), Bellsprout e Cloyster já modelados servem de
comparação nas faixas.

| # | Espécie | Foco do redesenho |
|---|---|---|
| 0017 | Pidgeotto | Crista rubra dupla e leque caudal curto |
| 0018 | Pidgeot | Filetes rubros longos e leque caudal vermelho |
| 0020 | Raticate | Dentes incisivos enormes, bigodes e cauda anelada |
| 0024 | Arbok | Capuz com padrão no peito e língua bifurcada |
| 0035 | Clefairy | Cachinho na testa, orelhas de ponta escura e bochechas |
| 0036 | Clefable | Asinhas rosas dorsais e corpo mais alto |
| 0043 | Oddish | Corpo azul redondo e cinco folhas no topo |
| 0044 | Gloom | Botões avermelhados e baba escorrendo da boca |
| 0045 | Vileplume | Flor rosa enorme manchada sobre o corpo azul |
| 0072 | Tentacool | Sino azul, olhos rubros e dois tentáculos longos |
| 0073 | Tentacruel | Olhos rubros duplos, gema central e massa de tentáculos |
| 0090 | Shellder | Concha roxa espinhosa, olhos brancos e língua rosa |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

São **305 caixas** em 12 novos modelos: Oddish usa 18, Gloom 21,
Tentacool 22 e as demais espécies 25–30. As modelagens foram só
inserções nas fontes B01/B02/B03: as 42 entradas autorais
anteriores dos três chunks ficaram byte a byte idênticas.

## Leitura cega e aceite visual

A leitura coletiva com retrato frontal ampliado (sem texto) +
foto Aurora por amostra, com revisores que não modelaram as
espécies, nomeou Oddish (70/100). As demais foram descritas
pelos traços distintivos sem o nome ou com o nome da irmã:
Vileplume→Gloom (cobertura floral rosa manchada sobre o corpo
azul); Shellder→Lickitung (língua rosa longa pendente);
Tentacruel→Venonat e Tentacool→Venomoth (olhos rubros enormes
sobre o sino azul); Gloom→Phanpy (segmento marrom de botões no
topo e prolongamento branco descendente = a baba); Clefairy e
Clefable como coelhas rosadas de orelhas de ponta marrom
(asa dorsal rosa notada na Clefable); Pidgeotto e Pidgeot
agrupados como a mesma ave de crista rubra, peito creme e asas
laterais, sem distinção de estágio no frontal; Raticate como
hamster de bigodes brancos e barriga creme; Arbok como corpo
roxo de manchas laranja com contorno preto e apêndice rosa
comprido ao centro da face (= língua bifurcada).

Foram abertas as **36 capturas** em Expedição Aurora, Clássico
e Pokédex e conferidas contra a arte oficial e o ícone. Os
retratos e as vistas laterais distinguem as evoluções: crista
rubra média e cauda curta do Pidgeotto × filetes rubro-dourados
longos e leque vermelho do Pidgeot; incisivos enormes e cauda
anelada do Raticate; padrão preto/rubro/amarelo do capuz e
língua bifurcada do Arbok de frente; cachinho, orelhas de ponta
escura e bochechas da Clefairy × asinhas dorsais e sorriso
fechado da Clefable; folhas verdes do Oddish × botões
avermelhados com baba do Gloom × flor rosa manchada da
Vileplume; dois tentáculos do Tentacool × massa de tentáculos
com gema central do Tentacruel; Shellder aberto de língua
rosa × Cloyster fechado e espinhoso (preexistente). As
espécies aquáticas foram fotografadas no palco de água do
script.

Passaram o catálogo (253 espécies autorais, 7.352 caixas no
total), os 45 testes direcionados, a checagem de tipos e o
build. O carregamento inicial mediu **1.413.386 B brutos /
368.235 B gzip**, o maior carregamento de geração **17.579 B
brutos / 5.825 B gzip** (incluindo o módulo compartilhado) e,
com 96 criaturas, o p95 ficou em **9,3 ms** — dentro dos tetos
de 1.450 KiB / 400 KiB, 24 KiB por geração e 33,3 ms.
