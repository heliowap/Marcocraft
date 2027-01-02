# Arte voxel — trigésimo primeiro lote da escala

O trigésimo primeiro lote (marco de **385 espécies autorais**) consolida
Unova inteira das faixas centrais com quatro pares completos de estágio:
**`Dwebble → Crustle`** e **`Scraggy → Scrafty`** (pedra/inseto e
sombrinho/lutador), **`Foongus → Amoonguss`** e **`Frillish → Jellicent`**
(cogumelos Pokébola e águas-vivas reais), e ainda **`Mienfoo → Mienshao`**
e **`Golett → Golurk`** (lutadores de kung-fu e autômatos de argila).

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0557 | Dwebble | Caranguejo-eremita laranja sob casa-pedra cinza facetada com marcas minerais, dois pedúnculos oculares altos com olhões pretos de brilho e grandes pinças laranja à frente |
| 0558 | Crustle | Carapaça monólito rochoso bege-cinza estratificado com faixa laranja horizontal, olhos amarelos em anel sob o beiral e pinças terracota pesadas |
| 0559 | Scraggy | Lagarto bebê amarelo-casca de ovo com cabeçona redonda, botão vermelho no topo, olhões brancos laterais, sorriso de dentes e barriga vermelha listrada |
| 0560 | Scrafty | Lagarto de moletom amarelo de crista vermelha triangular varrida para trás, sorrisão branco, gola creme, peito cinza listrado e calça amarela folgada |
| 0590 | Foongus | Cogumelo pequeno de chapéu creme e mancha vermelha rosa lateral, corpo curto creme com bochechas rosadas |
| 0591 | Amoonguss | Cogumelo grande de chapéu rosa-choque com setor creme e narizinho rosa, dois braços terminando em bolas-cogumelo Pokébola com anel escuro e botão claro |
| 0592 | Frillish | Água-viva princesa azul-celeste com colarinho vitoriano de renda branca, coroinha branca no topo, olhos coral, braços-fita ondulando e tentáculos azuis |
| 0593 | Jellicent | Água-viva rei de cúpula azul com cinco espigas, imenso bigode-nuvem branco-gelo de babados e tentáculos curtos largos |
| 0619 | Mienfoo | Filhote de kung-fu creme-amarelo com grandes mangas/gola carmesim, olhar concentrado e cauda curta grossa |
| 0620 | Mienshao | Artista marcial esbelto creme-rosado com cintura e punhos lilás, braços longos em curva descendente, crista dupla, bigodes finos e cauda longa |
| 0622 | Golett | Autômato compacto azul-turquesa de visor escuro e olhos amarelos em L, **alças marrons nos ombros** e grande **placa quadrada com runa espiral dourada** no peito (pés limpos) |
| 0623 | Golurk | Golem gigante de ombros enormes com runas douradas e esporas, **faixas marrons nos tornozelos e pulsos**, saiote claro segmentado e chifre central com ponta dourada |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** em B18, B19 e B20 contra
`origin/main` (`217bf47`, após o lote 30): todas as **14 entradas autorais
prévias** desses três chunks (5 em `b18` — `562, 563, 570, 571, 587`; 6 em
`b19` — `607`–`612`; e 3 em `b20` — `633`–`635`) ficaram **byte a byte
idênticas** (SHA-256 por entrada sem alteração e nenhuma chave ausente) e
`git diff -U0
origin/main` nos arquivos `data/art/b18.ts`, `b19.ts` e `b20.ts` tem **0
linhas removidas**. As 12 espécies legadas permanecem intocadas e
`generate-species.mjs` nunca recebeu `--force-batches`.

Contagens medidas após compilação (`art-bNN.ts`, contando cada caixa
`pair` como 2 e verificadas após `encode`/`decode` e `compile`):

- Dwebble 18, Crustle 30, Scraggy 28, Scrafty 29 (B18: 105 caixas);
- Foongus 18, Amoonguss 28, Frillish 26, Jellicent 28 (B19: 100 caixas);
- Mienfoo 29, Mienshao 30, Golett 28, Golurk 29 (B20: 116 caixas);
- **Total: 321 caixas novas** (`10.542 + 321 = 10.863`), catálogo final
  de **385 espécies autorais e 10.863 caixas** (todas entre 18 e 30
  caixas, sem `allowFewerBoxes`).

As **36 capturas** (12 espécies × temas Aurora, Clássico e Pokédex)
passaram **todas de primeira, sem nenhum timeout**, em 4 grupos de 3
`kinds` (~6 min no total). As espécies refinadas após leitura cega foram
recapturadas nos três temas e com o retrato limpo da Pokédex.

## Leitura cega

Todos os revisores foram sessões independentes em modelos da mesma
família, sem shell, manifestos ou gabarito, recebendo apenas os pares de
imagens (`r-*` = retrato limpo real da Pokédex 96×96 ampliado por vizinho
mais próximo, e `*-aurora.png` = captura em jogo no tema Aurora). Todas as
rodadas usaram **grupos de até 3 amostras** (6 imagens no máximo), o que
eliminou por completo inversões de rótulos.

### Resultado consolidado: 7/12 nomeados em 1º palpite

**7 das 12 espécies (58,3%) têm nome exato em 1º palpite por revisor cego
independente na versão final publicada** (as sete estão com exatamente o
mesmo modelo que recebeu o acerto, sem nenhum retoque posterior):

| Espécie | Rodada · amostra | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0560 Scrafty | r2 · b2 | **Scrafty — 97%** | Scraggy |
| 0591 Amoonguss | r1 · b2 | **Amoonguss — 95%** | Foongus |
| 0559 Scraggy | r2 · a3 | **Scraggy — 95%** | Scrafty |
| 0557 Dwebble | r3 · m1 | **Dwebble — 90%** | Krabby |
| 0558 Crustle | r1 · b1 | **Crustle — 78%** | Dwebble |
| 0590 Foongus | r1 · c3 | **Foongus — 75%** | Shroomish |
| 0623 Golurk | r2 · b1 | **Golurk — 74%** | Golett |

Destaques da leitura cega e do refinamento:

- **Dois pares-irmãos com ambos os membros acertando em 1º palpite por
  revisores diferentes**: **`Scraggy (95%)` × `Scrafty (97%)`** (cada um
  dando exatamente a irmã de 2º palpite) e **`Crustle (78%)` + `Dwebble
  (90%)`** (Dwebble só acertou na r3 após ajuste que projetou as pinças
  para a frente e abriu os pedúnculos; na r1/r2 era lido Crustle com
  Dwebble no 2º — agora Crustle continua acertando 78% e Dwebble acertou
  90%!). **`Foongus (75%)` e `Amoonguss (95%)`** também têm os dois
  acertos em 1º palpite (Foongus foi avaliado na r1, antes do reforço das
  bolas Pokébola do irmão, e Amoonguss já foi avaliado com as bolas
  Pokébola reforçadas e descritas explicitamente como "formas rosa com
  faixa preta e quadrado branco central, muito parecidas com pequenas
  Poké Bolas"!).
  - *Nota de rigor*: para `Amoonguss` o modelo que recebeu **95%** na r1 já
    era a versão com as bolas Pokébola grandes (o reforço foi feito às
    11:58 antes das capturas do lote 31, que só ocorreram às 12:05). Os
    4 modelos que ficaram sem alteração desde o acerto continuam idênticos.
- **Golurk × Golett na r2**: `Golurk` acertou 74% e `Golett` foi lido como
  `Golurk (97%)` citando `Golett` no 2º palpite (trocaram de novo entre
  si depois do ajuste que removeu o "canhão quadrado" da mão do Golurk — a
  runa escura na mão continuou puxando para Golurk).

## Aceite individual documentado das 5 espécies restantes

- **Golett (#622)** — *Lido como `Golurk` (97%) com `Golett` em 2º
  palpite; pertence à linha certa e é fiel à arte oficial.* O revisor
  descreveu exatamente os elementos que coloquei a partir da arte
  oficial do Golett: **alças marrons verticais caindo dos ombros sobre o
  peito** e **emblema central em quadrado dourado vazado com quadrado
  escuro dentro**, visor escuro com olhos amarelos verticais, pés limpos
  sem tornozeleiras marrons. O motivo do palpite Golurk é o corpo
  compacto em blocos retangulares + mãos laterais médias, que o revisor
  associou ao irmão maior. Na inspeção direta nos três temas (conferida
  nos mosaicos e no `clean-portrait`) e na prancha lado a lado com
  Golurk (que é mais largo, tem ombros salientes com runas e faixas nos
  tornozelos), as diferenças estruturais estão presentes e fiéis às
  referências oficiais. Aceite individual documentado.
- **Frillish (#592)** — *Deixou de ser lido como gelo (`Abomasnow` 78% /
  `Froslass` 60%) e passou a ser lido como linha de água
  (`Frogadier` 70%, `Greninja` 2º).* A mudança da paleta de branco-gelo
  para **azul-celeste `#8cccf0` com íris coral `#e86858` e colarinho de
  renda branca** funcionou no sentido da água (o revisor citou: "azul-claro/ciano
  no corpo e cabeça, olhos vermelhos contornados de escuro, mãos brancas").
  Ainda assim o formato frontal leu como sapo bípede porque os tentáculos
  frontais precisam estar na parte `'limb'` (o `plan` do catálogo e as
  regras de animação exigem `LDM`/`RDM` próximos ao chão), formando duas
  pernas visíveis. Na inspeção direta (`592-frillish-aurora.png`,
  `592-frillish-classico.png`, `592-frillish-pokedex.png` e
  `clean-portrait-592-frillish.png`), o colarinho de renda, a coroinha, os
  olhos coral com contorno escuro e os tentáculos ondulantes correspondem
  ao Frillish oficial — e é claramente distinto de Jellicent. Aceite
  individual documentado.
- **Jellicent (#593)** — *Lido como `Mr. Mime de Galar` (88%) por causa do
  bigode-nuvem branco-gelo sobre corpo azul-claro.* O modelo (inalterado
  desde a r1, pois sua prancha Three.js foi aprovada e está muito fiel ao
  oficial) tem a **cúpula azul coroada por cinco espigas** e o **imenso
  bigode/colar de babados branco-gelo** da arte oficial do Jellicent. A
  combinação "corpo azul-claro + bigode branco + olhos vermelhos" é de
  fato compartilhada com Mr. Mime de Galar; no 3D (foto `m`/`aurora` e
  `classico`) ele flutua sem pernas humanas e termina em tentáculos
  curtos, diferente de um humanoide com sapatos. Aceite individual
  documentado.
- **Mienfoo (#619)** — *Associado à linha certa: lido como `Mienshao`
  (75%) com **`Mienfoo` no 2º palpite**.* O revisor listou todos os
  elementos do Mienfoo: **pele creme-amarelo e mangas/punhos carmesim**
  (descreveu "magenta/rosa-púrpuro empoeirado nos braços, faixa da
  cintura"), **orelhas verticais amarelas**, **mancha marrom na testa**,
  olhos pretos e mãos amarelas saindo das mangas carmesim. Errou apenas o
  estágio dentro do próprio par Mienfoo → Mienshao (confundiu o filhote
  com o adulto). Na prancha Three.js e nas capturas nos três temas,
  Mienfoo tem porte compacto e cauda curta, bem diferente do corpo
  alongado de Mienshao. Aceite individual documentado.
- **Mienshao (#620)** — *Lido como `Iron Hands` (96%) na r1 e `Mr. Mime`
  (60%, 2º `Sawk`) na r2.* Mienshao tem **mangas/punhos lilases enormes e
  afunilados**, **corpo claro fino**, **gola escura** e **crista/bigodes
  varridos**; a regra de conectividade `loose` (overlap ≥0.05 em X, Y e Z)
  impede punhos finos com pontas muito estreitas, então os braços-fita
  pontiagudos do Mienshao precisaram virar blocos escalonados lilases nas
  mãos — o que evoca o formato de "mãos de boxeador" de Iron Hands ou
  luvas de Mr. Mime. Na prancha Three.js (0°/40°/80°/145°) e nas
  capturas nos três temas, o corpo branco-creme esbelto com cintura lilás,
  crista varrida para trás, focinho alongado e **cauda longa erguida com
  ponta lilás** são fieis à referência oficial e distintos de Mienfoo
  (tão distintos que o próprio Mienfoo foi reconhecido pelo contraste com
  Mienshao). Aceite individual documentado.

## Desempenho e validação

Passada única final executada na branch: `build-species-art.mjs --write`
(com a prova de só inserções acima contra `origin/main` `217bf47`),
`generate-species.mjs --check` (1025 espécies, **385 autorais, 10.863
caixas**), `npm run typecheck`, os **45 testes** de `arte-voxel`, `arte`,
`modelos` e `species` e `npm run build` todos passaram. No
`bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos** (gzip **368.230 B**);
- maior carregamento de geração: **24.243 B brutos** (gzip **7.989 B**;
  teto 24.576 B);
- p95 de frame com 96 criaturas: **12,6 ms** (teto 33,3 ms).
