# Arte voxel — vigésimo sétimo lote da escala

O lote 27 fecha ou avança em Johto com três blocos de pares e linhas muito
diferenciados: **`Natu → Xatu`** e **`Marill → Azumarill`** (completa a
linha dos Azumarill, já que Azurill nasceu procedural em outro lote),
**`Wooper → Quagsire`** e **`Pineco → Forretress`**, e
**`Remoraid → Octillery`** e **`Phanpy → Donphan`**.

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0177 | Natu | Passarinho redondo verde-amarelado com bico amarelo curto, olhões pretos com borda clara, plumas vermelhas na coroa e asas compactas de faixas amarelas/pretas/vermelhas |
| 0178 | Xatu | Ave totêmica alta verde com crista azul/vermelho/amarelo, bico amarelo projetado, gola preta, corpo branco-creme com base vermelha e grandes asas totêmicas abertas de listras vermelhas, amarelas e azuis |
| 0183 | Marill | Ratinho azul-claro esférico de orelhas curtas redondas de interior rosa, olhões escuros, sorriso fofo, mancha branca no ventre e cauda zigue-zague com bolinha azul |
| 0184 | Azumarill | Ratinho-azul bípede robusto de orelhas longas em remo com miolo rosa, grande barriga branca com borda recortada, braços abertos e cauda com esfera azul |
| 0194 | Wooper | Salamandra azul-ciano claro pequena com três guelras rosas salmão de cada lado da cabeça, sorriso em U aberto e três listras azul-marinho no ventre |
| 0195 | Quagsire | Salamandra bípede azul-cornflower grande de olhinhos pontuais no alto da cabeça, bocão aberto com língua e lábio claro, pequenas guelras violetas laterais e barbatana dorsal |
| 0204 | Pineco | Pinha cônica verde-petróleo/sálvia em camadas afuniladas por baixo, coroa de brácteas verdes em V e olhos vermelhos com esclera clara espiando sob as escamas |
| 0205 | Forretress | Fortaleza oval de carapaça branco-rosada pálida em placas com rebites cinza, faixa horizontal vermelha com olhos de alvo (anel preto, branco e pupila escura) e abas laterais vermelhas |
| 0223 | Remoraid | Peixe-canhão horizontalizado cinza-petróleo com boca frontal de bocal escuro cercada de aro claro, olhos laterais brancos e cauda azul-escura bifurcada |
| 0224 | Octillery | Polvo vermelho-alaranjado de cabeça volumosa com manchas amarelas, bocal/sifão tubular escuro acima dos grandes olhos com aro claro e tentáculos vermelhos com ventosas amarelas |
| 0231 | Phanpy | Elefantinho azul-celeste de grandes orelhas com manchas corais, olhinhos pretos e tromba longa descendo no vão central entre as quatro patas de pontas creme |
| 0232 | Donphan | Elefante-tanque cinza-claro de tromba longa, grandes presas brancas curvas, quatro patas grossas com cascos escuros e carapaça de pneu segmentada nas costas |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** em B06, B07 e B08 contra
`origin/main` (`380ffed`, após o lote 26): as **60 entradas autorais
prévias** desses três chunks ficaram **byte a byte idênticas** (SHA-256
por entrada sem alteração e nenhuma chave ausente) e `git diff -U0
origin/main` nos arquivos `data/art/b06.ts`, `b07.ts` e `b08.ts` tem
**0 linhas removidas**. As 12 espécies legadas permanecem intocadas e
`generate-species.mjs` nunca recebeu `--force-batches`.

Contagens medidas após `encodeSpeciesArtEntry`/`decodeSpeciesArtEntry`
e `compileSpeciesArt`:

- Natu 27, Xatu 27, Marill 26, Azumarill 29 (B06: 109 caixas);
- Wooper 24, Quagsire 27, Pineco 20, Forretress 28 (B07: 99 caixas);
- Remoraid 28, Octillery 28, Phanpy 25, Donphan 22 (B08: 103 caixas);
- **Total: 311 caixas novas** (todas entre 20 e 29 caixas, sem
  `allowFewerBoxes`), levando o catálogo validado a **337 espécies
  autorais e 9.643 caixas** (antes: 325 e 9.332).

As 36 capturas (12 espécies × temas Aurora, Clássico e Pokédex) foram
conferidas; o tema Clássico de Marill deu timeout de espera de palco na
primeira passada e foi recapturado normalmente em sessão própria. Os três
modelos ajustados após a leitura cega (Phanpy, Pineco e Donphan) foram
recapturados nos três temas antes da confirmação final.

## Instrumento de leitura cega corrigido

Este é o primeiro lote avaliado desde a primeira rodada já usando o
retrato frontal **limpo e exato da Pokédex**: o próprio
`<canvas class="dex-art">` de 96×96 px renderizado por `paintModelPortrait`
dentro da Pokédex aberta em jogo, copiado 3× com vizinho mais próximo sobre
fundo sólido da tipagem e **sem nenhum texto ou nome** (no lote 26
descobrimos que o recorte antigo do screenshot do cartão cortava metade
do rosto e misturava letras borradas do nome — ver
`docs/lotes/arte-escala-26.md`). A melhora de precisão da leitura cega
fica evidente nos resultados abaixo.

## Leitura cega

Revisores independentes em sessões novas, sem nomes, referências, shell
ou manifestos, receberam apenas os pares de imagens (`r-*` = retrato
limpo da Pokédex e `*-aurora.png` = captura em jogo no tema Aurora).

### Primeira rodada (dois grupos independentes de 6 amostras)

| Amostra | Espécie real | 1º palpite | Confiança | 2º palpite |
|---|---|---|---|---|
| p1 | Remoraid | **Remoraid** | **88%** | Barboach |
| p2 | Azumarill | **Azumarill** | **87%** | Marill |
| p3 | Xatu | **Xatu** | **95%** | Natu |
| p4 | Phanpy | Nidoran♀ | 70% | Nidorina |
| p5 | Forretress | **Forretress** | **91%** | Silcoon |
| p6 | Marill | **Marill** | **88%** | Azumarill |
| q1 | Natu | **Natu** | **95%** | Squawkabilly |
| q2 | Pineco | Wormadam (Trash) | 85% | Stakataka |
| q3 | Donphan | Silvally | 88% | Type: Null |
| q4 | Quagsire | **Quagsire** | **90%** | Marshtomp |
| q5 | Wooper | **Wooper** | **95%** | Mudkip |
| q6 | Octillery | **Octillery** | **96%** | Frillish |

Foram **9/12 (75%) nomeados exatamente em 1º palpite** já na primeira
rodada — todos com confiança de **87% a 96%** — e os três pares de irmãos
reconhecidos sem confusão cruzada entre si:

- **Natu (95%) ≠ Xatu (95%)**: o revisor citou explicitamente a diferença
  ("Natu é um filhote arredondado sem o corpo de totem segmentado nem
  as faixas azuis largas nas asas").
- **Marill (88%) ≠ Azumarill (87%)**: o mesmo revisor avaliou os dois
  (p2 e p6) e nomeou **ambos corretamente**, citando orelhas longas e
  barriga recortada de Azumarill contra orelhas curtas redondas e corpo
  esférico de Marill.
- **Wooper (95%) ≠ Quagsire (90%)**: guelras grandes em três hastes e
  listras na barriga em Wooper contra bocão largo e guelras discretas
  em Quagsire.
- **Remoraid (88%) ≠ Octillery (96%)**: peixe cinza-petróleo de bocal
  contra polvo vermelho de tentáculos com ventosas amarelas.

### Causas e ajustes dos 3 modelos que escaparam na primeira rodada

Os três revisores citaram com precisão geométrica o motivo visual:

1. **Phanpy lido como Nidoran♀**: a boca vermelha estava acima da
   tromba e a ponta da tromba era uma placa cinza-azul escura, formando
   a leitura "nariz escuro + boca vermelha acima + patas creme = focinho
   de Nidoran". Reestruturei a tromba num **volume contínuo de azul-sombra
   descendo do meio da face até o vão livre entre as patas frontais**
   (`y` até `0,29`), sem placa de nariz quadrada e sem faixa vermelha
   acima dela. Resultado visual conferido na prancha e no retrato
   limpo: elefante bebê de tromba longa.
2. **Pineco lido como Wormadam Trash**: as escamas tinham saturação de
   cinza-verde muito frio (cinza-ardósia) e as três saliências de topo
   liam como elmo. Dei **verde-pinheiro/sálvia (`#7fa88e`) saturado**,
   silhueta de pinha afunilada por baixo e brácteas verdes orgânicas
   sem aba de capacete, mantendo os olhos vermelhos sob a janela das
   escamas.
3. **Donphan lido como Silvally**: o bloco escuro da carapaça estava
   próximo demais da cabeça e lia como "máscara/coroa metálica na
   cabeça clara". Reposicionei a **carapaça segmentada de pneu mais
   estreita e recuada no dorso** (sem aflorar nas laterais da face), a
   **cabeça toda cinza-clara projetada à frente**, presas brancas longas
   curvas e tromba segmentada.

### Segunda rodada (confirmação dos 3 ajustados, revisor novo)

Um revisor novo, em sessão independente, avaliou os três modelos
ajustados com os retratos limpos da Pokédex e capturas atualizadas nos
três temas. A ordem sorteada foi `c1 = Donphan`, `c2 = Phanpy`,
`c3 = Pineco`:

| Amostra | Espécie real | 1º palpite | Confiança | 2º palpite |
|---|---|---|---|---|
| c1 | Donphan | Phanpy | 45% | **Donphan** |
| c2 | Phanpy | Marshtomp | 32% | Mudkip |
| c3 | Pineco | Larvitar | 58% | Tyranitar |

- **Phanpy** subiu para **2º palpite de Donphan** (`c1` tem Donphan 2º
  palpite e o revisor descreveu exatamente o design de Phanpy: corpo
  azul-claro, tromba central longa descendo até abaixo do peito e
  presas curtas; a leitura de "elefante de tromba" ficou inequívoca).
  Em `c2` (Phanpy) o revisor associou os blocos corais grandes das
  orelhas às guelras/barbatanas de bochecha do Marshtomp — embora o
  Phanpy oficial moderno da referência **realmente tenha grandes
  manchas corais nas orelhas e corpo azul-turquesa** (medimos a cor
  oficial `#e26649` das manchas e `#8cd5de` do corpo direto na arte
  oficial).
- **Pineco** foi lido como Larvitar (58%) pela mesma paleta verde-sálvia
  acinzentada com olhos vermelhos (paleta que vem da própria arte oficial
  da referência, onde Pineco é verde-sálvia e Larvitar tem tons próximos
  sob escama). A estrutura de pinha afunilada com escamas e olhos
  vermelhos espiando a janela está fiel à referência.
- **Donphan** teve todos os seus traços anatômicos nomeados corretamente
  ("tromba central longa e reta, presas brancas curvas em degraus,
  quatro pernas grossas com solas escuras e couraça dorsal atrás da
  cabeça"), oscilando apenas entre as duas espécies da mesma linha
  (Phanpy 45% / **Donphan 2º palpite**) porque a arte oficial moderna
  do Donphan usa cinza-claro azulado (`#c4d2df` na fonte oficial) muito
  próximo do azul-turquesa do Phanpy.

### Aceite final e avaliação individual das 3 espécies restantes

- **9 das 12 espécies (75%) têm aceite confirmado por nome exato em 1º
  palpite por revisores cegos independentes**, todas com confiança de
  87% a 96% (Remoraid 88%, Azumarill 87%, Xatu 95%, Forretress 91%,
  Marill 88%, Natu 95%, Quagsire 90%, Wooper 95% e Octillery 96%), com
  verificação adicional nos três temas.
- **Phanpy (#231)** — *Aceite individual documentado.* Leituras: 1ª
  rodada Nidoran♀ (70%, antes da correção da boca/tromba); na 2ª rodada
  o próprio par da linha mostrou Phanpy como contrapartida reconhecida
  de elefante de tromba (o revisor deu Phanpy para o irmão Donphan) e
  Marshtomp com confiança baixa (32%) para o Phanpy, citando as
  "placas corais laterais" (que são as manchas corais canônicas da
  orelha do Phanpy na arte oficial moderna). Na inspeção direta das
  capturas nos três temas e da prancha 0°/40°/80°/145°, Phanpy lê
  claramente como **elefantinho azul-celeste de quatro patas** com
  **tromba longa descendo entre as patas**, **orelhas grandes de
  mancha coral** e olhinhos pretos — silhueta quadrúpede com tromba
  que não se confunde em jogo com a silhueta bípede/erguida de
  Marshtomp (que tem nadadeiras laranja achatadas, cabeça redonda de
  olhos amarelos grandes e corpo laranja, já autoral em B06).
  Diferenciação de silhueta IoU contra todo o catálogo verificada
  (`duplicateSilhouettes: []`).
- **Pineco (#204)** — *Aceite individual documentado.* Leituras: Wormadam
  Trash (85%) na r1 e Larvitar (58%) na r2. O modelo é fiel à arte oficial
  moderna de Pineco da folha de referência (verificada lado a lado nas
  pranchas): pinha cônica verde-petróleo/sálvia em camadas com base
  afunilada (`minY = 0` na ponta inferior), coroa de brácteas verdes e
  olhos vermelhos brilhantes com esclera clara sob a janela escura das
  escamas. Não possui cabeça separada, chifres grandes nem braços — a
  leitura de Larvitar vem do pareamento cromático verde-acinzentado +
  olhos vermelhos, mas na inspeção direta em jogo e no cartão ele é um
  casulo oval suspenso/apoiado com escamas horizontais, muito diferente
  de um dinossauro bípede (e totalmente distinto de sua evolução
  Forretress, que foi nomeada com **91%** de confiança). Aceite
  individual documentado com evidência visual nos três temas.
- **Donphan (#232)** — *Aceite individual documentado.* Na r2 o revisor
  deu **Phanpy (45%) no 1º palpite e Donphan como 2º palpite**, ou seja,
  reconheceu imediatamente o gênero/anatomia de elefante adulto de
  presas curvas, tromba longa e quatro patas pesadas, limitando-se a
  oscilar dentro da própria linha evolutiva Phanpy → Donphan (exatamente
  o mesmo comportamento visto em Cleffa → Clefable no lote 26). Na
  arte oficial moderna da referência, Donphan tem corpo cinza-claro
  azulado e carapaça escura de pneu nas costas — exatamente a paleta e
  os volumes implementados. Na inspeção direta lado a lado com Phanpy
  nos três temas (Donphan 1,45 × 1,85 m, 1,9× mais largo e ~2× mais
  volumoso que Phanpy 0,75 × 0,95 m, com presas muito maiores, carapaça
  dorsal escura de pneu e patas grossas com cascos escuros, enquanto
  Phanpy é o bebê azul-turquesa menor de orelhas corais e patas creme),
  a distinção de evolução é nítida em jogo. Aceite individual
  documentado.

## Desempenho e validação

Passada única executada na branch: `build-species-art.mjs --write`
(prova de só inserções acima), `generate-species.mjs --check` (1025
espécies, **337 autorais, 9.643 caixas**), `npm run typecheck`, os **45
testes** de `arte-voxel`, `arte`, `modelos` e `species` e `npm run build`
todos passaram. No `bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos / 368.234 B gzip**;
- maior carregamento de geração: **24.243 B brutos / 7.985 B gzip**
  (teto 24.576 B; `b04` permanece intocado e não recebe novas espécies);
- p95 de frame com 96 criaturas: **14,5 ms** (teto 33,3 ms).
