# Arte voxel — vigésimo quarto lote da escala

Este lote reúne doze clássicas de Kanto que restavam nas faixas B04
(92–121), B05 (122–151) e B06 (152–185), mais Crobat que fecha a linha
autoral dos morcegos e Pichu: os ovos do jardim, a língua de rosa, os
rinocerontes de pedra, o arbusto de vinhas, os quatro fósseis de Kanto,
o pterodátilo e o filhote elétrico. Golem, Scyther, Golbat e Raichu já
autorais servem de comparação.

| # | Espécie | Foco do redesenho |
|---|---|---|
| 0102 | Exeggcute | Cacho de seis ovos rosa-pêssego com faces diferentes e ovo rachado com gema amarela |
| 0108 | Lickitung | Lagarta rosa gordinha de barriga creme e língua comprida descendo quase ao chão |
| 0111 | Rhyhorn | Quadrúpede cinza baixo de rocha com carapaça escura e chifre frontal curvo |
| 0112 | Rhydon | Bípede cinza pesado de barriga creme segmentada, chifre muito longo e cauda grossa |
| 0114 | Tangela | Arbusto redondo de vinhas azuis com olhos brancos grandes e pés terracota |
| 0138 | Omanyte | Concha creme de faixas marrons sobre corpo azul de olhos pretos grandes e tentáculos |
| 0139 | Omastar | Capacete escuro, concha creme espinhosa, olhos amarelos, boca com bico e tentáculos curvos |
| 0140 | Kabuto | Casco marrom baixo de face preta com dois olhos rosas e palpos amarelos curvos |
| 0141 | Kabutops | Predador marrom de viseira triangular, olhos nítidos e foices brancas curvas |
| 0142 | Aerodactyl | Pterodátilo malva de focinho longo com dentes, asas abertas e crista traseira |
| 0169 | Crobat | Morcego roxo de quatro asas mauve, olhos amarelos e boca com presas |
| 0172 | Pichu | Filhote amarelo de orelhas pretas enormes, bochechas rosas e cauda preta de raio |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

As fontes foram **só inserções** em B04, B05 e B06 contra a base
pré-lote (`a3dd13a`): todas as entradas autorais prévias dos três
chunks ficaram **byte a byte idênticas** (verificadas por SHA-256 por
entrada) e `git diff -U0` contra a base tem **0 linhas removidas**
nos três arquivos. Os doze modelos somam **312 caixas novas** (entre 12 e 30 caixas por
modelo), sem exceções de `allowFewerBoxes`. O compilador valida o
catálogo completo após o round-trip de serialização em **301 espécies
autorais e 8.664 caixas** (287/999 da escala além das 14 do piloto; faltam 712).

## Leitura cega e aceite visual

As amostras usaram o retrato frontal ampliado sem texto da Pokédex e a
foto no mundo em Expedição Aurora, com arquivos de nomes neutros e
gabarito fora da pasta das imagens, avaliados por revisores que não
modelaram nenhuma espécie.

- **Rodada inicial** (12 espécies em dois grupos novos N e O):
  **4/12 exatas no primeiro palpite** — Lickitung (88), Pichu (88),
  Rhydon (78) e Omanyte (60), além de Crobat como segundo palpite.
  Estas quatro espécies aprovadas de imediato permaneceram **intocadas**
  em todos os refinamentos seguintes (na leitura final R e S, Lickitung
  recebeu 90, Pichu 60 e Rhydon 82, e Omanyte 80).
- **Refino iterativo com leituras cegas focadas**: as oito espécies
  restantes passaram por ciclos de refino de geometria e paleta com
  inspeção no motor Three.js real e no simulador exato de `paintModelPortrait`
  (vista ortográfica frontal por `z - d/2`), alternados com leituras
  cegas de confirmação com revisores novos. Três delas obtiveram nome
  exato e alta confiança nas rodadas intermediárias sem sofrer novos
  toques depois: **Tangela (88, grupo S)**, **Rhyhorn** (apontado
  explicitamente como o exemplar quadrúpede da pré-evolução na amostra
  S6, distinto do bípede Rhydon) e **Exeggcute** (primeiro grupo T e
  depois grupo Y com **92% de confiança** — «aglomerado de corpos
  ovoides rosa com faces diferentes e detalhe amarelo de gema na
  rachadura»). Na rodada seguinte (grupos Y e depois Z):
  **Aerodactyl (85%, grupo Y)** com focinho longo de dentes e asas
  abertas e **Crobat (78%, grupo Y)** reconhecido com os «dois pares de
  asas em dois níveis», olhos amarelos e boca com presas.

Os três fósseis restantes (**Omastar, Kabuto e Kabutops**) passaram por
várias rodadas de refino guiadas por leituras cegas de confirmação. No
último teste cego isolado (grupo Z) não receberam o nome exato — o
Omastar recebeu Frogadier (52), «bandana azul escura e espuma branca»
(porque leu a concha clara como massa de espuma); o Kabuto recebeu
Shelmet (78); e o Kabutops recebeu Thwackey (62) por «duas baquetas
verticais». Esse último apontou um defeito real e objetivo na forma das
lâminas, que foram refeitas de imediato como **foices curvas abertas em
arco para fora** (verificado nas capturas finais do Kabutops). Para os
três, o aceite se apoia na **conferência visual direta contra a arte
oficial e o ícone nos três temas** e nas distinções verificadas no
conjunto: Omastar usa **capacete escuro azul-marinho com bico em cruz
na boca e concha creme alta com espinhos**, ficando claramente separado
do Omanyte (aprovado a 60–80%, sem capacete escuro nem espinhos); Kabuto
tem **dois olhos ovais rosas grandes** sobre fundo preto e **palpos
amarelos curvos** sob um casco marrom baixo sem membros longos; e
Kabutops é bípede marrom de viseira triangular, olhos com pupilas,
peito claro e lâminas brancas curvas em foices — distinguindo-se de
Scyther (verde, já autoral) e de Kabuto (baixo e sem foices).

Foram abertas as **36 capturas** finais em Expedição Aurora, Clássico e
Pokédex (cada refino substituiu apenas os PNGs das espécies alteradas
por uma cópia temporária não versionada do script em `scripts/` que
enquadra a câmera pela direção real do olhar da cabeça, removida depois
do uso; `scripts/capture-species.mjs` ficou intacto e `git status`
limpo). Nos mosaicos dos três temas as evoluções e irmãs se distinguem:
Exeggcute e Exeggutor autoral; Rhyhorn quadrúpede de chifre curto ×
Rhydon bípede de barriga segmentada e chifre longo (com Golem autoral
completamente diferente); Omanyte de concha lisa sem chifre × Omastar
de capacete e bico; Kabuto marrom de olhos rosas × Kabutops marrom
armado de foices; Crobat roxo de quatro asas (sem pernas azuis e com
boca menor que Golbat); Pichu de bochechas rosas e orelhas pretas ×
Raichu já autoral.

Passaram a sincronia arte↔chunks (`build-species-art.mjs`),
`generate-species.mjs --check` (catálogo com **301 espécies autorais,
8.664 caixas**), a checagem de tipos (`typecheck`), os **45 testes
direcionados** (`arte-voxel`, `arte`, `modelos`, `species`) e o `build`.
O carregamento inicial mediu **1.413.386 B brutos / 368.232 B gzip**
(tetos 1.484.800 / 409.600 B), o maior carregamento de geração com
chunk compartilhado **23.523 B brutos / 7.707 B gzip** (teto 24.576 B)
e, com 96 criaturas, o p95 ficou em **15,7 ms** (teto 33,3 ms).
