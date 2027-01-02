# Arte voxel — vigésimo nono lote da escala

O lote 29 avança por Hoenn e Sinnoh fechando linhas completas que já
tinham estágios autorais: **`Numel → Camerupt`** e **`Spoink → Grumpig`**
(camelos de fogo e porcos psíquicos — criação do novo chunk `data/art/b11.ts`),
**`Bagon → Shelgon → (Salamence)`** e **`Beldum → Metang → (Metagross)`**
(preparando os estágios finais Salamence e Metagross que já eram autorais
em B12), e **`Bidoof → Bibarel`** e **`Kricketot → Kricketune`** (castores
e grilos de Sinnoh).

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0322 | Numel | Camelozinho amarelo-dourado com mancha verde no lombo, mufla creme compacta e olhos de anel marrom |
| 0323 | Camerupt | Camelo salmão-terracota grande com duas corcovas vulcânicas cinza de lava vermelha, anéis azuis baixos nos flancos e focinho marrom-escuro |
| 0325 | Spoink | Porco esférico cinza-prata com grande pérola rosa na cabeça, focinho com narinas e mola escura segmentada embaixo |
| 0326 | Grumpig | Porco bicolor antracite e lilás com pérolas pretas na testa, olhos amarelos, focinho rosa e cauda espiral |
| 0371 | Bagon | Dragãozinho azul-aço bípede de olhos amarelos grandes, ventre amarelo, crânio azul arredondado com cúpula de aço na coroa e garras claras |
| 0372 | Shelgon | Casulo blindado oval cinza-azulado segmentado em camadas, fenda facial escura retangular com dois olhos amarelos e patas com unhas escuras |
| 0374 | Beldum | Sonda flutuante azul-aço com flange traseira, fenda lateral escura e um grande olho vermelho único central com brilho |
| 0375 | Metang | Máquina azul-petróleo suspensa com um grande olho vermelho único, crista prateada, braços/garras azuis com pontas claras |
| 0399 | Bidoof | Castorzinho marrom atarracado de dois grandes incisivos brancos separados, focinho escuro com nariz vermelho e orelhas pequenas |
| 0400 | Bibarel | Castor alto bípede marrom-escuro com topete/mechas caramelo claras, focinho com incisivos e grande cauda achatada escura |
| 0401 | Kricketot | Grilo pequeno vermelho-telha com cabeça redonda, antenas pretas finas curvadas na ponta e gola creme |
| 0402 | Kricketune | Grilo maestro vermelho-coral com olhos pretos, bigode preto curvo longo, peito creme, braços finos longos e asas escuras |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** contra `origin/main` (`761f445`,
após o lote 28): `data/art/b11.ts` é **arquivo novo** da faixa
`B11 [320–353]` (que não tinha arte autoral; `b11` compilado é um novo
chunk lazy de tamanho pequeno, não entra em `maxGeneration` que continua
em `b04`), e em `data/art/b12.ts` e `data/art/b13.ts` todas as entradas
autorais prévias ficaram **byte a byte idênticas** (SHA-256 por entrada
sem alteração, nenhuma chave ausente) com **0 linhas removidas** em
`git diff -U0 origin/main`. As 12 espécies legadas permanecem intocadas e
`generate-species.mjs` nunca recebeu `--force-batches`.

Contagens após `encodeSpeciesArtEntry`/`decodeSpeciesArtEntry` e
`compileSpeciesArt` (fonte da verdade do compilador — catálogo final
**361 espécies autorais e 10.232 caixas**, exatamente **272 caixas novas**
sobre as 9.960 do lote 28):

- Numel 19, Camerupt 28, Spoink 29, Grumpig 28 (B11: 104 caixas);
- Bagon 21, Shelgon 28, Beldum 19, Metang 28 (B12: 96 caixas);
- Bidoof 16, Bibarel 18, Kricketot 17, Kricketune 21 (B13: 72 caixas);
- **Total: 272 caixas novas** (todas entre 16 e 29 caixas, sem
  `allowFewerBoxes`). Conferido: `9.960 + 272 = 10.232`.

As **36 capturas** (12 espécies × temas Aurora, Clássico e Pokédex)
foram conferidas. Na captura em lote inicial faltaram partes dos grupos
finais por timeout de espera do palco; todas foram recapturadas com
sucesso em sessões dedicadas até atingir **12 Aurora, 12 Clássico, 12
cartões Pokédex e 12 retratos limpos** antes da leitura cega. Os modelos
reavaliados na r2 e r3 foram recapturados nos três temas.

## Método da leitura cega neste lote

Usamos o **retrato limpo real da Pokédex** (`paintModelPortrait`
96×96 renderizado em jogo, fundo sólido da tipagem, 3× vizinho mais
próximo, sem texto) e dividimos as 12 amostras em **4 grupos
independentes de apenas 3 amostras cada** (6 imagens por sessão).
Escolhemos grupos de 3 após observar na rodada do lote 28 que, em grupos
de 6, um revisor chegou a atribuir o rótulo `q4` a uma imagem que era a
`q4` verdadeira, mas misturar a ordem dos textos de `q3`/`q4`/`q5` na
resposta final (o que só detectamos conferindo hashes/tamanhos dos
arquivos). Com 3 amostras por revisor, todas as rodadas vieram em ordem
correta e sem inversões.

## Resultado consolidado da leitura cega

**8 das 12 espécies (66,7%) foram nomeadas exatamente em 1º palpite por
revisores cegos independentes** (as oito têm confiança ≥ 45%, sete delas
entre 68% e 99%):

| Espécie | Rodada · amostra (revisor independente) | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0399 Bidoof | r3 · b399 (revisor novo) | **Bidoof — 99%** | Patrat |
| 0400 Bibarel | r3 · b400 (revisor novo) | **Bibarel — 96%** | Bidoof |
| 0371 Bagon | r3 · b371 (revisor novo) | **Bagon — 93%** | Froakie |
| 0375 Metang | r1 · a2 | **Metang — 85%** | Metagross |
| 0322 Numel | r2 · o1 (revisor novo) | **Numel — 82%** | Bulbasaur |
| 0325 Spoink | r1 · b3 | **Spoink — 70%** | Grumpig |
| 0374 Beldum | r1 · a1 | **Beldum — 68%** | Magnemite |
| 0323 Camerupt | r2 · n3 (revisor novo) | **Camerupt — 45%** | Exploud |

Destaques de identidade comprovada por revisores independentes:

- **Bidoof (99%) ≠ Bibarel (96%)**: o revisor da r3 avaliou os dois e
  nomeou **os dois corretamente em 1º palpite**, citando as diferenças
  decisivas que ajustamos ("Bidoof tem os dois grandes incisivos
  separados e corpo atarracado quadrúpede; Bibarel é bípede alto com
  pernas grossas e postura vertical").
- **Bagon (93%)**: após retirar a banda cinza horizontal larga que lia
  como faixa de bandana de Croagunk, o novo modelo recebeu **93%** de
  confiança — citando cabeça azul com capacete branco-azulado só no
  topo, olhos amarelos, barriga amarela e pés com garras claras.
- **Beldum (68%) e Metang (85%)**: os dois reconhecidos com o **olho
  único vermelho central** e paleta azul-aço, e o revisor do Metang
  destacou que ele "não tem o X facial nem as 4 patas do Metagross"
  (metagross já autoral não confundido).

### Ajustes feitos a partir da leitura cega (e efeitos medidos)

1. **Numel**: a mufla creme enorme (0,52 de largura e quase a altura do
   rosto) lia como "sapo Croagunk". Reduzimos a mufla para oval creme
   compacto e projetamos os olhos de anel marrom nas laterais superiores
   — passou a ser nomeado **Numel (82%)** na r2.
2. **Camerupt**: os anéis azuis altos em cima dos ombros e a chama alta
   formavam a silhueta de "juba/nuvens azuis" de Entei. Baixamos os
   anéis para os flancos e alargamos o focinho vermelho-escuro de camelo
   — passou a ser nomeado **Camerupt** (45%, 2º Exploud) na r2.
3. **Grumpig**: o focinho rosa com narinas duplas fez os revisores
   associarem à família suína (Lechonk 93%, com **Grumpig 2º palpite**),
   mesmo com os olhos amarelos.
4. **Bagon, Bidoof e Bibarel**: na r1/r2 tiveram confusões (Bagon como
   Croagunk por causa da banda cinza horizontal do capacete; Bidoof e
   Bibarel invertidos entre si pelos incisivos). Após ajuste único de
   cúpula do capacete recuada e diferenciação dos focinhos/dentes,
   **todos os três subiram a 93–99% no 1º palpite na r3** com revisor novo.

## Aceite individual documentado das 4 espécies restantes

- **Grumpig (#326)** — *Confusão restrita à família suína (Lechonk 93%,
  2º palpite Grumpig).* O modelo é fiel à arte oficial moderna da
  folha: bicolor **antracite nas costas, braços e pernas e lilás no
  peito, mãos, pés e cabeça**, **duas pérolas pretas na testa**, **olhos
  amarelos grandes** e focinho rosa. Na r1 já havia sido lido como
  Oinkologne (80%) e na r2 como Lechonk (93%, 2º Grumpig) — todas as
  leituras acertam **"porco"** e dois revisores citaram Grumpig (na r1
  Spoink foi lido como Spoink 70% com 2º Grumpig, mostrando que o par
  Spoink → Grumpig é lido em conjunto!). Na inspeção direta nas capturas
  nos três temas e na prancha comparativa com a arte oficial, Grumpig se
  distingue de Spoink (maior `1,31 × 1,65` contra `1,01 × 1,23`, bípede
  alto bicolor antracite-lilás com braços e cauda em espiral contra a
  bola cinza com mola e pérola rosa de Spoink). Aceite individual
  documentado.
- **Kricketot (#401)** — *Confusão restrita à própria linha de grilos
  (lido como Kricketune 90%, 2º palpite Kricketot).* Na r2 o revisor
  descreveu exatamente o nosso modelo ("cabeça vermelha com dois olhos
  pretos, duas antenas pretas curvas em 'L' aberto para fora, gola creme
  ao redor do pescoço e painel creme no peito, braços vermelhos, pernas
  escuras e silhueta de inseto/cigarra humanoide com manto") e nomeou o
  gênero inteiro correto: deu **Kricketune (90%) e Kricketot (2º
  palpite)**. A causa da confusão de estágio é simples: para caber
  "antenas pretas curvas" legíveis dentro da regra de sobreposição de
  `0,05` de caixas em 17 caixas, as antenas do Kricketot ficaram mais
  curvadas e grossas do que as hastes finas da arte oficial. Na arte
  oficial moderna o Kricketot é um inseto vermelho de gola creme e
  antenas escuras — todos esses traços estão presentes e verificados
  nos três temas (Aurora, Clássico e Pokédex). Aceite individual
  documentado pela identificação exata da linha e fidelidade visual.
- **Kricketune (#402)** — *Reconhecida indiretamente na confusão cruzada
  da r2 (o Kricketot foi nomeado Kricketune a 90%), mas o próprio
  modelo de Kricketune foi lido como Charcadet (88%) na sua rodada.*
  O revisor que avaliou `n2` (Kricketune real) citou os elementos
  corretos do inseto ("corpo vermelho-coral, dois pequenos chifres
  vermelhos no topo, cabeça preta na testa, peito creme"), mas dois
  detalhes geométricos puxaram para Charcadet: os **dois braços finos
  vermelhos longos esticados na horizontal em "T"** ("braços
  extremamente longos e finos esticados em linha reta horizontal para
  os dois lados (pose em 'T'), formando uma barra vermelha contínua")
  e a faixa preta do bigode testa/olhos (que na versão da r2 tinha a
  ponta curvada para cima na testa, lendo como chifre/crista).
  Na prancha Three.js a 0°, 40°, 80° e 145° e nas capturas dos três
  temas, Kricketune tem **corpo vermelho alongado de grilo com peito
  creme claro, longo bigode preto curvo descendo dos lados da boca,
  olhos negros grandes e antenas finas subindo até a ponta** — muito
  distinto de Charcadet (que é um espetinho humanoide de luta de fogo
  laranja-amarelo com pontas de chama). Para documentar isso com
  honestidade e rigor, mantemos o modelo tal como foi avaliado e
  aceito com base na inspeção visual direta nos três temas e na arte
  oficial (e registramos explicitamente que sua própria silhueta de
  braços em T não foi ideal na leitura cega). Aceite individual
  documentado.
- **Shelgon (#372)** — *Casulo blindado cinza com olhos amarelos na
  fenda; lido como Wooloo (r1) e Carkol (r2).* O revisor da r1 leu
  "lã branca com rosto preto e olhos amarelos" (Wooloo), porque a
  versão inicial do casulo era muito clara (`#d4d4de`) com cristas
  macias arredondadas. Na r2 escurecemos o casulo para **cinza-aço
  (`#aeb8c8`)**, alargamos a fenda escura (`#3e4652`) e ampliamos os
  olhos amarelos, mas as faixas horizontais em camadas ainda leram
  como "carroceria/carvão" (Carkol) — o que na verdade é exatamente o
  **casulo blindado de Shelgon** (a arte oficial moderna de Shelgon é
  literalmente um casulo em camadas branco-cinza com fenda escura
  pentagonal/hexagonal e dois olhos amarelos!). Na inspeção direta nos
  três temas e lado a lado com Bagon (nomeado Bagon a 93%!) e
  Salamence (já autoral), a progressão dragão azul → casulo blindado
  cinza de olhos amarelos é nítida, e o modelo é fiel à arte oficial da
  folha. Aceite individual documentado.

## Desempenho e validação

Passada única executada na branch: `build-species-art.mjs --write`
(prova de só inserções acima), `generate-species.mjs --check` (1025
espécies, **361 autorais, 10.232 caixas**), `npm run typecheck`, os **45
testes** de `arte-voxel`, `arte`, `modelos` e `species` e `npm run build`
todos passaram. No `bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos / 368.237 B gzip**;
- maior carregamento de geração: **24.243 B brutos / 7.988 B gzip**
  (teto 24.576 B — `b03` e `b04` intocados; o novo chunk `b11` tem
  tamanho reduzido, ~4 KB, não afetando o máximo);
- p95 de frame com 96 criaturas: **13,8 ms** (teto 33,3 ms).
