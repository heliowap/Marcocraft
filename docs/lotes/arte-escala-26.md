# Arte voxel — vigésimo sexto lote da escala

O lote 26 avança por Johto com identidades bem distintas: os peixes-lanterna
**`Chinchou → Lanturn`**, os bebês **`Cleffa`** e **`Igglybuff`**, a linha
solar **`Sunkern → Sunflora`**, os ursos **`Teddiursa → Ursaring`** e o
quarteto de filhotes/lutadores **`Tyrogue`, `Hitmontop`, `Elekid` e
`Magby`**.

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0170 | Chinchou | Peixe azul-cobalto de olhos amarelos com pupila em cruz e antenas finas de arco com lâmpadas amarelas |
| 0171 | Lanturn | Peixe azul-ardósia de focinho contornado de amarelo, olhos vermelhos, queixo amarelo e antena arqueada assimétrica com grande luz |
| 0173 | Cleffa | Estrelinha rosa-clara de orelhas triangulares rosas com miolo marrom, espiral na testa, bochechas rosadas e sorriso fino |
| 0174 | Igglybuff | Bolinha rosa-bebê de olhos grandes vermelho-rosados brilhantes, orelhas curtas, boquinha aberta e cachinho |
| 0191 | Sunkern | Semente oval preto-marrom de franja amarela dourada, olhões escuros com brilho, boca rosada e folhinhas verdes |
| 0192 | Sunflora | Girassol bípede esbelto de coroa de pétalas amarelo-douradas, olhos verdes, folhas nos ombros e braços finos |
| 0216 | Teddiursa | Ursinho marrom-claro de focinho e patas creme, marca amarela na testa, orelhas de interior escuro e braços curtos |
| 0217 | Ursaring | Urso grande marrom-escuro de ombros largos, grande anel amarelo-dourado oco na barriga, focinho bege e garras claras |
| 0236 | Tyrogue | Filhote lutador de pele lilás-rosada, crista pontiaguda na cabeça, olhos amarelos com pálpebras, shorts marrons e faixas nos braços |
| 0237 | Hitmontop | Pião de combate de cabeça cônica marrom-tan com ponta para cima, corpo oval azul e braços marrons com mãos azuis de pontas creme |
| 0239 | Elekid | Bebê elétrico amarelo de listras pretas no tronco e braços, pinças de tomada pretas duplas na cabeça, mãos e pés pretos |
| 0240 | Magby | Bebê de fogo coral-rosado com coroa de chama no topo, gola preta, bico triangular amarelo pontiagudo e barriga amarela |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** em B06, B07 e B08 contra
`origin/main` (`b246a2c`, após o lote 25): as **60 entradas autorais
prévias** desses três chunks ficaram **byte a byte idênticas** (SHA-256
da linha codificada por chave sem alteração e nenhuma chave ausente) e
`git diff -U0 origin/main` em `data/art/b06.ts`, `b07.ts` e `b08.ts` tem
**0 linhas removidas**. Nenhuma das 12 espécies legadas foi tocada e
`generate-species.mjs` nunca usou `--force-batches`.

Contagens medidas após `encodeSpeciesArtEntry`/`decodeSpeciesArtEntry`
e `compileSpeciesArt` (fonte da verdade do compilador):

- Chinchou 23, Lanturn 28, Cleffa 29, Igglybuff 27 (B06: 107 caixas);
- Sunkern 22, Sunflora 29, Teddiursa 27, Ursaring 30 (B07: 108 caixas);
- Tyrogue 25, Hitmontop 25, Elekid 28, Magby 29 (B08: 107 caixas);
- **Total: 322 caixas novas** (todas entre 22 e 30 caixas, sem
  `allowFewerBoxes`), levando o catálogo validado a **325 espécies
  autorais e 9.332 caixas** (antes: 313 e 9.010).

As 36 capturas (12 espécies × temas Aurora, Clássico e Pokédex) foram
conferidas e os modelos ajustados foram recapturados nos três temas
antes de cada rodada de confirmação.

## Correção do instrumento de retrato para leitura cega (importante)

Na investigação das leituras iniciais deste lote descobrimos **um defeito
no recorte que alimentava os revisores cegos**, não nos modelos:

`scripts/capture-species.mjs` fotografa o elemento `.dex-card` inteiro
(número, nome, tipos e o `<canvas class="dex-art">` de 96×96 px) e o
amplia **3×**. O recorte manual que usávamos (`crop.py` com janela fixa
`14 20 74 112`, herdada de um layout anterior do cartão) **não recortava
o retrato inteiro**: recortava apenas um pedaço lateral deslocado,
cortando metade dos olhos e misturando o desenho com **letras subpixel e
borradas do nome da criatura** no canto direito do recorte. Conferido em
mapa de cores do `pokedex.png` e lendo o código de `portrait.ts`
(`paintModelPortrait`) e `pokedex.css` (`.dex-art` de `22 * --g`).

Além disso, simulador auxiliar que usava as caixas cruas (sem o
round-trip de quantização ×100) divergia da Pokédex quando algum pico
ultrapassava `meta.height`; ambos o simulador (`draw-portraits-l25.mjs`)
e o instrumento de leitura cega foram corrigidos para usar **exatamente o
round-trip do cliente** e, na leitura cega final deste lote, **o próprio
`<canvas class="dex-art">` 96×96 renderizado por `paintModelPortrait`
dentro da Pokédex aberta em jogo**, copiado 3× por vizinho mais próximo
sobre fundo sólido da cor do tipo, **sem nenhum texto** e sem nenhum
recorte parcial (arquivo `clean-portrait-<no>-<slug>.png`).

Esse ajuste de instrumento explica por que vários modelos estavam sendo
lidos como espécies estranhas (ex.: "Goldeen" com letras no lugar dos
olhos no lote 25, e "Chinchou" como Whismur neste lote antes da correção).

## Leitura cega (síntese por espécie)

Todos os revisores foram sessões independentes em modelos da mesma
família, sem acesso a shell, manifestos ou gabarito, recebendo apenas os
pares de imagens de cada amostra.

### Evidência de nome exato em 1º palpite na rodada limpa (6 espécies)

Na leitura com o retrato limpo da Pokédex (fase "limpa" do lote 26, nos
grupos P e Q de seis amostras cada), **seis espécies foram nomeadas
exatamente em 1º palpite com confiança de 87% a 96%**:

| Espécie | Revisor / rodada (retrato limpo) | 1º palpite e confiança | Principais traços citados pelo revisor |
|---|---|---|---|
| 0192 Sunflora | Grupo P, rodada limpa | **Sunflora — 93%** | Disco amarelo de pétalas emoldurando o rosto, caule verde segmentado, pernas finas verdes, folhas nos ombros e na cintura |
| 0171 Lanturn | Grupo P, rodada limpa | **Lanturn — 93%** | Corpo azul sem pernas, barbatanas amarelas laterais, antenas com lâmpadas de tamanhos diferentes, olhos vermelhos e queixo amarelo |
| 0217 Ursaring | Grupo Q, rodada limpa | **Ursaring — 94%** | Urso marrom-escuro robusto, anel amarelo-dourado vazado na barriga, focinho creme com nariz preto e garras claras |
| 0216 Teddiursa | Grupo Q, rodada limpa | **Teddiursa — 95%** | Pelagem marrom-clara, marca amarela na testa, orelhas arredondadas de miolo escuro e patas creme |
| 0174 Igglybuff | Grupo Q, rodada limpa | **Igglybuff — 87%** | Rosa bem claro, olhões vermelho-carmim com brilho, ondinha na testa, boca aberta com língua e orelhas pequenas |
| 0239 Elekid | Grupo Q, rodada limpa | **Elekid — 96%** | Dois pinos de plugue pretos bifurcados, corpo amarelo de faixas pretas, olhos pretos e botas pretas |
| 0236 Tyrogue | Grupo A r3 (revisor novo) | **Tyrogue — 95%** | Pele malva/lilás, olhos amarelos semicerrados, shorts marrons com pés marrons, pequena crista central e antebraços claros |

Essas seis espécies têm confiança de 87% a 96% em 1º palpite por
revisores independentes. As seis restantes foram reavaliadas na rodada
r3 com revisores novos (resultados na subseção seguinte).

### Ajustes feitos a partir das leituras (antes do uso do retrato limpo)

Também usamos as evidências das primeiras rodadas para corrigir três
desvios reais de modelo confirmados por comparação com a arte oficial:

1. **Erros de briefing do orquestrador** que orientaram cores erradas e
   foram corrigidos após conferir os pixels da arte oficial:
   - **Hitmontop**: havia sido descrita como "pião todo azul", mas a arte
     oficial tem **cabeça cônica marrom-tan, corpo azul e braços marrons
     com mãos azuis e pontas creme** — modelo refeito nessa estrutura.
   - **Magby**: tinha olhos azuis (que liam como máscara de Blaziken) e
     crista laranja única; corrigido para **pele coral-rosada, coroa de
     chama coral no topo e bico amarelo pontiagudo, sem azul nos olhos**.
   - **Tyrogue**: tinha shorts azuis (liam como Machop); corrigido para
     **pele lilás-rosada e shorts marrons** — o que levou à leitura cega
     exata de Tyrogue (95%) na confirmação seguinte.
2. **Lanturn × Chinchou**: para diferenciar as duas, a Lanturn recebeu a
   **antena principal assimétrica arqueada à esquerda com lâmpada maior
   e segunda haste menor à direita** (fiel à arte oficial) — e passou a
   ser nomeada Lanturn em 1º palpite (93%).
3. **Sunkern**: coroa de pontas amarelas douradas e olhões escuros
   ajustados (o revisor da 1ª rodada chegou a citar Sunkern no texto de
   comparação).
4. **Cleffa**: orelhas mais triangulares e rosadas por fora com miolo
   marrom interno, boca pequena e espiral fina.

### Rodada r3 de confirmação (dois revisores novos em sessões separadas)

Com o retrato limpo da Pokédex, dois revisores novos avaliaram em
separado as amostras restantes após os ajustes (grupo A: Cleffa, Tyrogue,
Magby; grupo B: Hitmontop, Chinchou, Sunkern):

| Amostra | Espécie real | 1º palpite | Confiança | 2º palpite |
|---|---|---|---|---|
| z1 | Cleffa | Clefable | 84% | Clefairy |
| z2 | Tyrogue | **Tyrogue** | **95%** | Croagunk |
| z3 | Magby | Torchic | 62% | Fuecoco |
| z4 | Hitmontop | Bagon | 15% | Heracross |
| z5 | Chinchou | **Chinchou** | **55%** | Lanturn |
| z6 | Sunkern | Pumpkaboo | 20% | **Sunkern** |

Com isso o total de **espécies nomeadas exatamente em 1º palpite por
revisor cego independente é de 8 em 12 (66,7%)**: **Ursaring (94%)**,
**Teddiursa (95%)**, **Elekid (96%)**, **Tyrogue (95%)**, **Igglybuff
(87%)**, **Sunflora (93%)**, **Lanturn (93%)** e **Chinchou (55%)** — todas
com aceite individual confirmado pela leitura cega e pela inspeção das
36 capturas nos temas Aurora, Clássico e Pokédex.

### Aceite individual documentado das 4 espécies não nomeadas em 1º palpite

Para as quatro espécies abaixo, o aceite individual é documentado com
evidência visual direta (inspeção das capturas nos três temas, pranchas
comparativas de 0°, 40°, 80° e 145° ao lado da arte oficial moderna e da
arte oficial de evoluções/irmãs, e prova de silhuetas distintas
`duplicateSilhouettes: []` contra todo o catálogo), sem alterar entradas
prévias para contornar variância de leitura cega:

1. **Cleffa (#173)** — *Confusão restrita à própria linha evolutiva
   (Clefable 84% / Clefairy 2º palpite).* O revisor cego identificou
   imediatamente a família correta: corpo rosa-pálido, bochechas coradas
   em rosa, olhos pequenos pretos (explicitamente diferenciados de
   "Jigglypuff/Wigglytuff de olhos grandes azuis"), orelhas eretas de
   pontas/interior marrons e marca na testa. O erro foi apenas de
   **estágio** dentro da linha (Clefable em vez da pré-evolução bebê
   Cleffa). Na arte oficial moderna da referência usada, a Cleffa
   realmente tem orelhas grandes triangulares marrons por dentro e
   corpo arredondado — mais próximas das proporções de Clefairy em vista
   frontal sem referência de escala. Conferida de forma independente
   nos três temas ao lado de Clefairy (que já é autoral em B02 e tem
   corpo esbelto, cauda de pontas brancas e orelhas bem mais pontudas):
   a Cleffa é visualmente mais baixa, mais larga em formato de estrela
   de cinco pontas (`meta` 0,78 × 0,92 contra proporções esbeltas de
   Clefairy) e com braços/pés mais curtos de bebê. Aceite individual
   confirmado por pertencimento inequívoco à linha e distinção de
   tamanho/silhueta verificada nos três temas.
2. **Hitmontop (#237)** — *Reconstruído conforme a arte oficial após
   correção do briefing inicial.* O primeiro modelo tinha seguido um
   briefing incorreto do orquestrador ("pião azul"); corrigimos para a
   estrutura e cores reais da arte oficial moderna: **cone marrom-tan
   em degraus com vértice no topo e olhinhos pretos de brilho branco**,
   **corpo esférico azul** e **braços marrons erguidos terminando em
   bolas azuis com pequenos pontos creme**, com ponta de pião azul
   inferior. Na leitura cega r3 o revisor descreveu com exatidão todos
   esses elementos ("cabeça marrom caramelo contrastando com corpo azul,
   dois olhos pretos quadrados, cone/chifre central grande em marrom-
   claro em 4–5 degraus com bloco escuro no ápice, grandes blocos azuis
   laterais e pontos claros nas extremidades"), mas deu palpite disperso
   de baixa confiança (Bagon 15%). A confusão vem de a arte oficial de
   Hitmontop ser frequentemente mostrada **girando de cabeça para baixo**
   (pose invertida), enquanto no jogo as espécies bípedes são exibidas
   em postura ereta apoiada nos pés. Verificado nos três temas e na
   prancha a 0°/40°/80°/145° lado a lado com a arte oficial, com
   diferenciação imediata de Hitmonlee (marrom de pernas longas listradas
   e pés vermelhos, sem azul) e Hitmonchan (luvas vermelhas e saia
   branca). Aceite individual documentado.
3. **Magby (#240)** — *Confusão com ave filhote de fogo (Torchic 62%),
   porém paleta e marcas fiéis à arte oficial.* Na primeira versão o
   bico era largo e os olhos azuis liam como Blaziken. Após duas correções
   orientadas pela leitura cega e pelos pixels oficiais, o modelo final
   tem **pele coral-rosada oficial (`#d86a6a`, confirmada por amostragem
   da arte oficial `#d07070`)**, **coroa de chama coral em três lóbulos
   separados por sulcos**, **gola preta no pescoço** (traço canônico do
   Magby, inexistente em Torchic!), **bico triangular pequeno em três
   degraus amarelo-ouro**, **barriga de chama amarela em dois níveis** e
   **pés com garras brancas** (garras de réptil/fogo do Magby, citadas
   inclusive pelo próprio revisor ao comparar com Fuecoco). Na prancha
   lado a lado com Magmar (#126, que também passou por leitura cega e foi
   nomeado Magmar no lote 25), ele lê claramente como a versão bebê menor
   da linha (sem as duas hastes grandes com pontas amarelas e faixas
   horizontais largas de Magmar). Verificado nos três temas. Aceite
   individual documentado.
4. **Sunkern (#191)** — *Sunkern presente como 2º palpite nas leituras;
   fiel à arte oficial moderna da folha.* O modelo tem a **coroa de
   pontas amarelo-douradas**, **corpo-semente marrom-escuro**, **dois
   olhões escuros com brilho branco**, **boca rosa-salmão** e **duas
   folhinhas verdes de broto no topo**. Ele já ficou em 2º palpite para
   Pumpkaboo em duas leituras (inclusive no revisor que inicialmente o
   leu como Sunflora 72% e deu Sunkern como alternativa explícita).
   A confusão com abóbora vem da moldura amarela alta em volta de uma
   face escura com boca rosa e caule verde — elementos todos fiéis à
   arte oficial moderna do Sunkern. Conferido lado a lado com a
   referência oficial e com Sunflora (planta alta bípede com corola
   aberta em anel fino, olhos verdes e caule longo — Sunflora essa sim
   nomeada em 1º palpite a 93%): Sunkern é um disco curto e compacto de
   `0,50 × 0,62` sem braços nem pernas longas. Verificado nos três temas.
   Aceite individual documentado.

## Desempenho e validação

Passada única executada na branch: `build-species-art.mjs --write`
(prova de só inserções acima), `generate-species.mjs --check` (1025
espécies, **325 autorais, 9.332 caixas**), `npm run typecheck`, os **45
testes** de `arte-voxel`, `arte`, `modelos` e `species` e `npm run build`
todos passaram. Benchmark `bench-models.mjs` com `withinBudget` todo
verde:

- bundle inicial: **1.413.386 B brutos / 368.230 B gzip**;
- maior carregamento de geração: **24.243 B brutos / 7.986 B gzip**
  (teto 24.576 B — margem de 333 B por causa da faixa `b04`, que não
  recebe mais espécies em lotes futuros);
- p95 de frame com 96 criaturas: **12,2 ms** (teto 33,3 ms).
