# Arte voxel — vigésimo terceiro lote da escala

Este lote fecha **completamente as faixas B02 (32–61) e B03 (62–91)** e
ainda avança por B04 e B05. Com ele não sobra nenhuma espécie
procedural (fora as 12 legadas do mundo Clássico) nas três primeiras
faixas de Kanto. Paras, Parasect, Venonat, Venomoth, Diglett e Dugtrio
reúnem os insetos-fungo e as toupeiras; Farfetch'd é a ave com o
alho-poró; Koffing e Weezing formam a dupla de gás venenoso; Mr. Mime,
Jynx e Tauros são os três clássicos humanoides e bovino. Vileplume e
Meowth, já autorais, servem de comparação nas faixas.

| # | Espécie | Foco do redesenho |
|---|---|---|
| 0046 | Paras | Inseto laranja de seis patas, 3 cogumelos vermelhos separados de pintas brancas e presas |
| 0047 | Parasect | Cogumelo coral gigante manchado de amarelo sobre corpo escondido, olhos brancos sem pupila e pinças |
| 0048 | Venonat | Bola peluda roxa de olhos vermelhos compostos enormes e antenas de pontas brancas |
| 0049 | Venomoth | Mariposa de asas lilás abertas com manchas vinho, olhos rosa e antenas finas brancas |
| 0050 | Diglett | Cilindro marrom único sem membros saindo de monte de terra e pedras |
| 0051 | Dugtrio | Três cabeças cilíndricas de alturas escalonadas num único monte de terra |
| 0083 | Farfetch'd | Pato marrom de peito creme, bico chato amarelo e alho-poró verde longo segurado na mão |
| 0109 | Koffing | Esfera roxa de uma chaminé cinza, boca com presas e emblema de caveira e ossos |
| 0110 | Weezing | Duas esferas roxas fundidas com duas chaminés, duas caras e duas caveiras |
| 0122 | Mr. Mime | Palhaço bípede de madeixas azuis laterais, traje branco de manchas rosas e luvas brancas |
| 0124 | Jynx | Vestido campânula coral, gola amarela, cabelo loiro longo, rosto lilás e lábios vermelhos |
| 0128 | Tauros | Touro quadrúpede marrom de juba cinza, chifres em crescente e três caudas atrás |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

As fontes foram **só inserções** em B02, B03, B04 e B05 contra a base
pré-lote (`2b0f05e`): todas as entradas autorais prévias dos quatro
chunks permaneceram **byte a byte idênticas** (conferidas por
SHA-256 por entrada) e `git diff -U0` contra a base tem **0 linhas
removidas** nos quatro arquivos. São **337 caixas novas** nos doze modelos (Paras 30, Parasect 29,
Venonat 29, Venomoth 27, Diglett 17, Dugtrio 27, Farfetch'd 30,
Koffing 30, Weezing 29, Mr. Mime 29, Jynx 30 e Tauros 30), sem
exceções de `allowFewerBoxes`. O compilador valida
o catálogo completo após o round-trip em **289 espécies autorais e
8.352 caixas** (275/999 da escala além das 14 do piloto; faltam 724).

## Leitura cega e aceite visual

As amostras usaram o retrato frontal ampliado sem texto da Pokédex
junto da foto no mundo em Expedição Aurora, com nomes de arquivo
neutros embaralhados, gabarito fora da pasta das imagens e revisores
que não modelaram nenhuma espécie.

- **Rodada inicial** (12 espécies, dois revisores novos nos grupos K
  e L): **10/12 exatas no primeiro palpite** (83%) — Dugtrio (98),
  Farfetch'd (97), Jynx (95), Parasect (95), Koffing (93), Venonat
  (92), Tauros (90), Diglett (88), Mr. Mime (80) e Paras (55, com o
  revisor descrevendo exatamente a fronteira Paras/Parasect e
  inclinando para Paras pelas pupilas pretas e pelo dorso exposto).
  Os dois que não receberam o nome exato revelaram causas visuais
  claras: o **Weezing** foi lido como Nidorino (62) porque a
  chaminé central alta e reta lia como um único chifre; e o
  **Venomoth** foi lido como Nidoran♂ de baixa confiança (34) porque
  as asas verticais pareciam orelhas e as antenas retas pareciam
  chifres. Todos os dez modelos aprovados de imediato permaneceram
  **intocados** no refino.
- **Refino e confirmação cega** (apenas Venomoth e Weezing
  refeitos): o Weezing passou a ter **duas bolas simétricas de
  altura igual com duas chaminés curtas gêmeas**, duas caras com
  olhos/pupilas e duas caveiras; o Venomoth passou a ter **leque de
  asas bicolor amplo na altura da cabeça** (arquitetura de inseto
  alado) com manchas vinho, corpo escuro contrastante, olhos rosa
  separados e antenas finas. Após refazer validação completa e
  recapturar só essas duas espécies nos três temas, um **revisor
  novo** avaliou quatro amostras embaralhadas (as duas refeitas mais
  Venonat e Koffing como controles): **4/4 exatas no primeiro
  palpite** — **Venomoth (88)**, **Weezing (88)**, Venonat (85) e
  Koffing (75) — e o revisor identificou corretamente, sem nomes nem
  gabarito, **as duas linhagens evolutivas completas** na prancha
  (`Koffing → Weezing` e `Venonat → Venomoth`), separando-as pelo
  par chaminés × antenas/olhos compostos/asas e não cruzando os
  parentescos pelo roxo comum. Somadas as dez aprovações na leitura
  ampla às duas confirmações na leitura focada, todas as **12
  espécies do lote foram reconhecidas pelo nome exato sem o rótulo**.

Foram abertas as **36 capturas** finais em Expedição Aurora, Clássico
e Pokédex (as 30 das espécies não alteradas preservadas e as 6 das
duas espécies refeitas substituídas em pasta própria, com
`missing: []` e `failures: []`). A inspeção nos três temas confirma os
pares e linhas: 3 cogumelos vermelhos separados do Paras × chapéu
coral manchado de amarelo do Parasect; olhos vermelhos gigantes sem
asas do Venonat × asas lilás manchadas e antenas brancas do Venomoth;
cilindro único do Diglett × trio escalonado do Dugtrio; Farfetch'd
com o alho-poró alto verde ao lado do corpo; Koffing de uma bola e
uma chaminé × Weezing de duas bolas e duas chaminés; Mr. Mime de
madeixas azuis e luvas brancas, Jynx de vestido coral e cabelo loiro
e Tauros marrom de chifres e juba cinza. Para a inspeção em jogo foi
usada, sem alterar o script versionado, uma cópia temporária em
`scripts/` (apagada antes do commit, `git status` limpo) que
enquadra a câmera na direção real do olhar da cabeça.

Passaram a sincronia arte↔chunks (`build-species-art.mjs`),
`generate-species.mjs --check` (catálogo com **289 espécies autorais,
8.352 caixas**), a checagem de tipos (`typecheck`), os **45 testes
direcionados** (`arte-voxel`, `arte`, `modelos`, `species`) e o
`build`. O carregamento inicial mediu **1.413.386 B brutos /
368.230 B gzip** (tetos 1.484.800 / 409.600 B), o maior carregamento
de geração com chunk compartilhado **23.523 B brutos / 7.707 B gzip**
(teto 24.576 B — atenção monitorada: a faixa B03 com 33 entradas
autorais aproxima-se do teto bruto de 24 KiB, o que motiva evitar
novas adições em B03 nos próximos lotes até uma revisão de chunking)
e, com 96 criaturas, o p95 ficou em **16,7 ms** (teto 33,3 ms).
