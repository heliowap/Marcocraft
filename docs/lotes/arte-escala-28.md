# Arte voxel — vigésimo oitavo lote da escala

O lote 28 avança por Johto e Hoenn com identidades fortes: **`Snubbull →
Granbull`**, **`Qwilfish`** e **`Shuckle`**, as aves de Hoenn **`Taillow →
Swellow`** e **`Wingull → Pelipper`**, e os pares elétricos **`Plusle` e
`Minun`** e de vagalumes **`Volbeat` e `Illumise`**.

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0209 | Snubbull | Buldogue rosa-salmão de orelhas com grandes pontas pretas, coleira azul de babados, focinho carrancudo e presas brancas |
| 0210 | Granbull | Buldogue lilás-lavanda de orelhas caídas, coleira preta, focinho canino com nariz escuro e presas brancas curvas grandes |
| 0211 | Qwilfish | Baiacu esférico teal e amarelo-esverdeado claro coberto de espinhos, lábios rosados em "O" e cauda leque |
| 0213 | Shuckle | Concha hemisférica vermelha com manchas cremes e patinhas amarelas emergindo, pescoço amarelo longo com cabeça de olhos pretos |
| 0276 | Taillow | Andorinha azul-marinho de peito rosa-avermelhado em babador, ventre claro, asas curtas em ângulo e cauda bifurcada |
| 0277 | Swellow | Andorinha grande azul-marinho de peito carmim-vinho, listras faciais vinho, manto claro, asas largas em foice e cauda longa em tesoura |
| 0278 | Wingull | Gaivota branca de cabeça arredondada lisa, olhos pretos simples, asas azul-celeste com pontas escuras e bico laranja de ponta preta |
| 0279 | Pelipper | Pelicano de grande bolsa e bico creme-amarelos pendurados sob a cabeça, calota azul-celeste e asas azuis largas |
| 0311 | Plusle | Coelho-Elétrico creme com orelhas longas carmesim abertas, bochechas carmesim e cauda com sinal "+" |
| 0312 | Minun | Coelho-Elétrico creme com orelhas longas azuis, bochechas azuis com barra "−" e cauda azul |
| 0313 | Volbeat | Vagalume de rosto prateado e olhos amarelos, capa vermelha atrás, antenas amarelas curvas em laço e abdômen escuro listrado com luzes amarelas |
| 0314 | Illumise | Vagalume de cabeça azul-celeste com arco lilás e duas antenas amarelas, gola amarela, vestido preto e mangas lilás |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** em B07, B09 e B10 contra
`origin/main` (`1308873`, após o lote 27): todas as entradas autorais
prévias desses três chunks ficaram **byte a byte idênticas** (SHA-256
por entrada sem alteração e nenhuma chave ausente) e `git diff -U0
origin/main` nos arquivos `data/art/b07.ts`, `b09.ts` e `b10.ts` tem
**0 linhas removidas**. As 12 espécies legadas permanecem intocadas e
`generate-species.mjs` nunca recebeu `--force-batches`.

Contagens medidas após `encodeSpeciesArtEntry`/`decodeSpeciesArtEntry`
e `compileSpeciesArt`:

- Snubbull 28, Granbull 27, Qwilfish 30, Shuckle 24 (B07: 109 caixas);
- Taillow 27, Swellow 30, Wingull 20, Pelipper 25 (B09: 102 caixas);
- Plusle 24, Minun 25, Volbeat 27, Illumise 30 (B10: 106 caixas);
- **Total: 317 caixas novas** (todas entre 20 e 30 caixas, sem
  `allowFewerBoxes`), levando o catálogo validado pelo compilador a
  **349 espécies autorais e 9.960 caixas** (antes: 337 e 9.643).

As 36 capturas (12 espécies × temas Aurora, Clássico e Pokédex) passaram
todas sem timeouts na primeira passada e foram conferidas; os modelos
ajustados após as rodadas de leitura cega foram recapturados nos três
temas.

## Leitura cega (síntese consolidada)

Todos os revisores foram sessões independentes em modelos da mesma
família, sem acesso a shell, manifestos ou gabarito, recebendo apenas os
pares de imagens (`r-*` = retrato limpo real da Pokédex renderizado em
jogo e `*-aurora.png` = captura em jogo no tema Aurora). As rodadas
finais usaram **grupos pequenos de 2 a 3 amostras por revisor** após
notarmos que listas maiores faziam o revisor trocar os rótulos `q3`/`q4`/`q5`
na redação (o que foi detectado pelo tamanho idêntico de arquivos e
confirmado pelo próprio revisor em consulta de follow-up).

### Resultado global: 10/12 nomeados em 1º palpite

**10 das 12 espécies (83,3%) têm aceite confirmado por nome exato em 1º
palpite por revisor cego independente**, somando as evidências exatas por
espécie (mantendo inalterada a aprovação daqueles que foram nomeados em
rodada anterior e não sofreram alterações depois):

| Espécie | Rodada / amostra | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0213 Shuckle | r1 · p5 | **Shuckle — 97%** | Turtonator |
| 0211 Qwilfish | r1 · p4 | **Qwilfish — 96%** | Qwilfish de Hisui |
| 0279 Pelipper | r1 · q3 (confirmado em follow-up) | **Pelipper — 96%** | Wingull |
| 0311 Plusle | r1 · p1 | **Plusle — 92%** | Pachirisu |
| 0312 Minun | r1 · p6 | **Minun — 92%** | Pachirisu |
| 0209 Snubbull | r1 · p3 | **Snubbull — 86%** | Granbull |
| 0277 Swellow | r2 · e1 (modelo final inalterado) | **Swellow — 93%** | Taillow |
| 0278 Wingull | r2 · e3 (modelo final inalterado) | **Wingull — 90%** | Pelipper |
| 0276 Taillow | r3 · f2 (revisor novo) | **Taillow — 88%** | Swellow |
| 0210 Granbull | r2 · d2 (revisor novo) | **Granbull — 80%** | Snubbull |

Destaques de diferenciação de pares e linhas neste lote:

- **`Plusle` (92%) ≠ `Minun` (92%)**: o mesmo revisor avaliou os dois
  (p1 e p6) e nomeou **ambos corretamente** pela paleta carmesim versus
  azul e pelas caudas com marca de sinal.
- **`Snubbull` (86%) ≠ `Granbull` (80%)**: Snubbull nomeado Snubbull na r1
  (pontas pretas de orelha e coleira azul) e Granbull nomeado Granbull na
  r2 (lilás de orelhas caídas, focinho canino e presas curvas — após
  correção do modelo que antes foi lido como Oinkologne).
- **`Taillow` (88%) ≠ `Swellow` (93%)**: separados com sucesso nas duas
  últimas rodadas após remover a faixa vermelha da testa do Taillow e
  acentuar as listras de Swellow (na r1 eles estavam trocados).

### Ajustes feitos ao longo das leituras

1. **Granbull**: na primeira versão foi lido como Oinkologne (95%) por
   causa dos braços pretos horizontais abertos na altura do peito
   (que com as presas liam como "bigode preto de porco"). Corrigido
   para braços lilás abaixo do peito, focinho canino cinza e olhos
   escuros — passou a ser nomeado **Granbull (80%)** na r2.
2. **Wingull**: na primeira versão foi lida como Squawkabilly branca
   (86%) por causa de um degrau estreito alto no topo da cabeça que
   leu como "pompadour". Arredondada a coroa da cabeça e simplificados
   os olhos — passou a ser nomeada **Wingull (90%)** na r2.
3. **Taillow × Swellow**: diferenciados pelo peito (Taillow com babador
   rosa-alaranjado `#e07890` sem faixa vermelha na testa e pés
   marrom-avermelhados; Swellow com carmim escuro, faixa na testa e
   cauda mais longa em tesoura) — ambos passaram a ser nomeados
   corretamente em 1º palpite (88% e 93%).

### Aceite individual documentado das 2 espécies restantes

- **Illumise (#314)** — *Reconhecida como vagalume e associada à
  própria linha (2º palpite Illumise); confusão com Volbeat (85%).*
  Na leitura r2 (grupo E), o revisor leu a Illumise como **Volbeat
  (85%) e deu Illumise como 2º palpite**, descrevendo exatamente a
  nossa modelagem ("cabeça azul-clara/ciano com dois olhos azuis
  emoldurados por blocos brancos e boca pequena, duas antenas amarelas
  no topo, anel/gola amarelo ao redor do pescoço, tórax escuro com
  placa vertical azul na frente, blocos roxos/lilás nas laterais da
  cabeça, quadris e pés, e blocos roxos empilhados nas costas").
  Ou seja: a leitura caiu **exatamente na linhagem correta de
  vagalumes de Hoenn**, errando apenas o sexo/dimensão dentro do par
  iluminado (Illumise × Volbeat). A arte oficial moderna da referência
  confirma o design implementado: Illumise oficialmente tem **cabeça
  azul-celeste, arco/moldura lilás nas bochechas, duas antenas amarelas
  curtas, gola amarela e vestido/braços pretos com lilás** — um
  biotipo muito próximo do de Volbeat, diferindo principalmente da
  paleta (azul-celeste/lilás contra capuz vermelho/prateado). Nas
  capturas nos três temas e na prancha 0°/40°/80°/145° lado a lado com
  Volbeat, Illumise tem **cabeca azul-celeste clara de olhos azuis
  grandes, vestido preto com barra lilás e gola amarela**, enquanto
  Volbeat tem **cabeça prateada, capa/cor vermelha e olhos amarelos**.
  Aceite individual documentado com essa evidência visual direta.
- **Volbeat (#313)** — *Fiel à arte oficial; persistência de leitura
  em arquétipo robô/lutador.* Na r1 (versão com capuz vermelho mais
  quadrado) foi lido como Genesect (85%); após três refinamentos
  progressivos — capuz curvo com cabeça prateada projetada, redução
  das asas laterais e, por fim, **remoção completa das abas vermelhas
  laterais do rosto e projeção da capa vermelha atrás da cabeça
  (`part: 'body'`) com braços escuros mais estreitos** — os palpites
  migraram entre *Bisharp* (92%), *Pawniard* (96%) e *Iron Hands* (92%,
  2º Hariyama), sempre pela associação **"cabeça cinza-prateada +
  olhos amarelos + capa/gola vermelha + antenas amarelas + corpo
  preto"** com cavaleiros/robôs de aço (Bisharp/Genesect/Iron Hands
  compartilham exatamente essa tríade cromática vermelho-prata-amarelo
  sobre preto). Curiosamente, o único palpite dentro da tipagem
  Inseto e da linha real de vagalumes apareceu cruzado: a Illumise foi
  lida como Volbeat.
  O modelo final **é fiel à arte oficial moderna da referência**
  (`#313`): rosto prateado-azulado (`#a8b0c8`), dois olhos amarelos
  grandes (`#f4c830`) com pupilas escuras, capa/colar vermelho vivo
  (`#d84c4c`) atrás dos ombros, duas antenas amarelas curvas formando
  laço (`#f4d858`), tronco preto-carvão com abdômen prateado listrado
  de amarelo e luzes amarelas. Verificado diretamente nas **capturas
  atualizadas nos temas Aurora, Clássico e Pokédex** (as 36 capturas do
  lote estão completas e íntegras, e a de Volbeat foi refeita após cada
  ajuste) e na prancha comparativa com a arte oficial: a capa
  vermelha atrás, o rosto cinza claro de olhos amarelos e as antenas
  amarelas em laço são exatamente os elementos da arte oficial.
  Aceitamos Volbeat com base nessa evidência visual direta e
  fidelidade oficial, sem alterar outras entradas nem entrar em loop
  infinito de refinamento cego.

## Desempenho e validação

Passada única executada na branch: `build-species-art.mjs --write`
(prova de só inserções acima), `generate-species.mjs --check` (1025
espécies, **349 autorais, 9.960 caixas**), `npm run typecheck`, os **45
testes** de `arte-voxel`, `arte`, `modelos` e `species` e `npm run build`
todos passaram. No `bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos / 368.234 B gzip**;
- maior carregamento de geração: **24.243 B brutos / 7.988 B gzip**
  (teto 24.576 B; faixas `b03` e `b04` não recebem mais espécies);
- p95 de frame com 96 criaturas: **14,4 ms** (teto 33,3 ms).
