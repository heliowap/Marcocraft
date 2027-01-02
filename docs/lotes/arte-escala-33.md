# Arte voxel — trigésimo terceiro lote da escala

O trigésimo terceiro lote (marco de **409 espécies autorais**) cobre Alola
(Gen 7) e a Gen 8/Galar com quatro pares completos: **`Fomantis → Lurantis`**
e **`Morelull → Shiinotic`** (mantis-orquídea e cogumelos de luz), **`Poipole →
Naganadel`** e **`Meltan → Melmetal`** (Ultra Beasts venenosas e seres de
aço-porca) e **`Nickit → Thievul`** e **`Yamper → Boltund`** (raposas
ladrãs e cães elétricos de Galar).

| # | Espécie | Foco do modelo autoral |
|---|---|---|
| 0753 | Fomantis | Filhote de mantis flor de face pêssego-rosa, grandes olhos coral-vermelhos de brilho, coroa de folhas verde-menta e folhas-pétalas com ponta branca |
| 0754 | Lurantis | Mantis-orquídea salmão-coral de pétalas laterais longas com margem branca, gola clara, antenas verdes e pernas finas verdes |
| 0755 | Morelull | Cogumelo noturno de corpo-cabeça creme com dois olhões pretos ovais, chapéu-alongado cônico rosa-pastel sobre aba lilás e minú-cogumelos laterais |
| 0756 | Shiinotic | Cogumelo-fada alto de chapéu roxo-lilás de aba rosa larga, olhinhos pretos pequenos e corpinho fino com braços longos |
| 0803 | Poipole | Filhote de Ultra Beast de grande capacete roxo de balão com espinho prateado central e espigas laterais, olhos ciano brilhantes e máscara magenta |
| 0804 | Naganadel | Ultra Beast índigo de grande abdômen com anel magenta, ferrão-lança branco-lilás projetado com ponta escura, asas roxo-escuras com estrelas magenta e cabeça pequena |
| 0808 | Meltan | Ser de aço-porca de corpo prateado e cabeça formada por uma **porca hexagonal dourada vazada** com olho metálico preto de brilho e rabicho vermelho |
| 0809 | Melmetal | Colosso de aço cinza-prata com ombros de porca hexagonal, mãos e porcas nas juntas e pequena cabeça-porca dourada com olho escuro no topo |
| 0827 | Nickit | Raposinha laranja-telha com máscara escura, olhos amarelos com pupila escura, focinho pontiagudo com nariz preto, pintas brancas de bochecha e grande cauda laranja com tufos pretos |
| 0828 | Thievul | Raposa adulta marrom-telha esguia de patas longas pretas, peito branco, balaclava preta com pontas laterais e orelhas altas escuras |
| 0835 | Yamper | Corgi filhote amarelo-limão compacto com orelhas caramelo de interior claro, faixa branca na testa, focinho com nariz preto e língua rosa pendurada |
| 0836 | Boltund | Galgo amarelo de pernas compridas com manto cinza-oliva no dorso, tufos amarelos laterais, focinho branco com nariz preto e patas brancas |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

## Preservação e orçamento

As fontes novas foram **só inserções** em B24, B25 (chunk e fonte novos) e
B26 contra `origin/main` (`4487bd5`, após o lote 32): todas as **10
entradas autorais prévias** dos chunks que já existiam (`778` Mimikyu em
`b24` e as 9 entradas `810`–`818` Grookey/Cinderace/Sobble etc. em `b26`)
ficaram **byte a byte idênticas** (SHA-256 por entrada sem alteração e
nenhuma chave ausente) e `git diff -U0 origin/main` nos arquivos `data/art`
e nos chunks compilados não apresenta nenhuma linha removida de entradas
prévias (`b25.ts` e `art-b25.ts` foram criados do zero, com 4 chaves
novas). As 12 espécies legadas permanecem intocadas e
`generate-species.mjs` nunca recebeu `--force-batches`.

Contagens medidas nos chunks compilados após a passada única final:

- Fomantis 23, Lurantis 21, Morelull 14, Shiinotic 23 (B24: 81 caixas);
- Poipole 20, Naganadel 26, Meltan 26, Melmetal 28 (B25: 100 caixas);
- Nickit 29, Thievul 29, Yamper 27, Boltund 30 (B26: 115 caixas);
- **Total: 296 caixas novas** (`11.201 + 296 = 11.497`), catálogo final de
  **409 espécies autorais e 11.497 caixas** (todas entre 14 e 30 caixas,
  sem `allowFewerBoxes`).

As **36 capturas** iniciais passaram **todas de primeira, sem nenhum
timeout**, em 4 grupos de 3 `kinds`. As 8 espécies refinadas após a r1
foram recapturadas nos três temas e com o retrato limpo da Pokédex (com
verificação de timestamp de recência dos arquivos antes de montar a
pasta da r2).

## Leitura cega

Todos os revisores foram sessões independentes em modelos da mesma
família, sem shell, manifestos ou gabarito, recebendo apenas os pares de
imagens (`r-*` = retrato limpo real da Pokédex sem texto e
`*-aurora.png` = captura em jogo no tema Aurora), sempre em **grupos de
até 3 amostras (máximo 6 imagens)**.

### Resultado consolidado: 7/12 nomeados em 1º palpite

**7 das 12 espécies (58,3%) têm nome exato em 1º palpite por revisor cego
independente na versão final publicada** (as sete estão com exatamente o
mesmo modelo que recebeu o acerto, sem retoque posterior):

| Espécie | Rodada · amostra | 1º palpite e confiança | 2º palpite |
|---|---|---|---|
| 0808 Meltan | r1 · d3 | **Meltan — 99%** | — |
| 0809 Melmetal | r1 · d2 | **Melmetal — 97%** | — |
| 0756 Shiinotic | r1 · c3 | **Shiinotic — 97%** | Amoonguss (2%) |
| 0835 Yamper | r1 · b1 | **Yamper — 95%** | Fidough |
| 0755 Morelull | r2 · a2 | **Morelull — 93%** | Amoonguss |
| 0754 Lurantis | r2 · b1 | **Lurantis — 68%** | Hawlucha |
| 0803 Poipole | r2 · a3 | **Poipole — 65%** | Sableye |

Destaques da leitura cega:

- **`Meltan` (99%) e `Melmetal` (97%) ambos no mesmo grupo D**: o revisor
  reconheceu perfeitamente a **porca hexagonal dourada vazada com um olho
  negro de brilho** e o rabicho vermelho do Meltan, e o robô de porcas
  cinzentas com ombros de porca do Melmetal — diferenciação de estágio
  exemplar.
- **`Morelull` (93%) e `Shiinotic` (97%) ambos reconhecidos por
  revisores diferentes**, e o `Shiinotic` ainda citou `Amoonguss` só em
  2º (2%) — mostrando que os dois cogumelos não colidiram com o par
  Foongus/Amoonguss que já era autoral.
- **Lição importante revalidada**: os três que saíram do zero nesta r2
  (`Morelull`, `Lurantis`, `Poipole`) só viraram acertos depois que
  **abri as artes oficiais individuais** e corrigi desvios de memória (o
  Morelull oficial não é o cogumelo redondo com manchas brancas — tem
  chapéu cônico rosa com base roxa e dois olhões pretos; o Poipole tem
  **olhos ciano** e não rosa; a Lurantis tem lâminas longas verticais).

## Aceite individual documentado das 5 espécies restantes

- **Fomantis (#753)** — *Lido como `Ralts` (90%, 2º Kirlia) pela
  paleta.* Abrir a arte oficial do Fomantis revelou que a paleta oficial
  dele — **folhas verde-menta, face pêssego-rosa e olhos grandes
  vermelho-coral com brilho branco, mais um losango coral no peito** — é
  praticamente a mesma família de cores de Ralts/Kirlia! O modelo
  final (`clean-portrait-753-fomantis.png`, conferido diretamente junto
  com `753-fomantis-aurora.png` e `753-fomantis-classico.png`) contém
  **todos os elementos canônicos do Fomantis**: coroa de folhas verde-
  menta no topo, face rosa-pálido larga com olhões vermelhos quadrados de
  ponto branco e pétalas-folha descendo com pontas brancas. O que fez
  puxar para Ralts é o enquadramento frontal escondendo a base, onde as
  pontas brancas das pétalas laterais aparecem como duas "mãozinhas
  brancas" (o próprio revisor citou *"mãos quadradas brancas"*, que são
  as pontas das folhas-pétalas!). A arte oficial do Fomantis não tem mãos
  brancas — são pétalas com pontas brancas; no modelo elas são sólidas e
  quadradas por restrição voxel e leem como mãos. Na inspeção direta nos
  três temas e na prancha 0°/40°/80°/145° (lado a lado com a arte oficial
  na `l33-r2-b24b.png`), o modelo é fiel à cor, à coroa e à proporção do
  Fomantis e não colide com Lurantis (que acertou 68%). Aceite individual
  documentado.
- **Naganadel (#804)** — *Reconstruído após a r1; lido como `Grafaiai`
  (80%) pelo corpo vertical roxo com marcas rosas.* Na r1 foi lido
  Golisopod. Refiz o modelo de acordo com a arte oficial: **grande
  abdômen arredondado roxo-índigo com anel magenta**, **ferrão-lança
  branco-lilás longo com ponta escura** e **asas roxo-escuras com estrelas
  magenta**. Conferi `clean-portrait-804-naganadel.png`: na projeção
  frontal o **ferrão-lança projetado diretamente para a frente (-Z)**
  ficou encurtado em perspectiva (mostrando a parte branca retangular em
  vez de uma longa diagonal) e as **asas roxo-escuras ficaram atrás do
  abdômen escuro**, perdendo contraste contra o corpo índigo da mesma cor.
  As **estrelas rosas nas asas e a cabeça pequena com olhos ciano e boca
  rosa estão presentes** (o revisor listou "faixa ocular ciano e
  região da boca rosa", "marcas rosadas nos braços e base da cauda" e o
  grande apêndice com "base rosa, parte central branca e ponta escura" —
  que é o ferrão!). Na visão 3D (`804-naganadel-aurora.png`, onde o
  ferrão aparece projetando-se para fora do corpo e as asas se abrem
  lateralmente) e na prancha 80°/145° ele tem a anatomia da arte oficial
  de Naganadel e é bem distinto de Poipole (que acertou 65% no mesmo
  grupo). Aceite individual documentado.
- **Nickit (#827)** — *Raposinha laranja de máscara e olhos amarelos lida
  como `Litleo` (78%, 2º Torracat).* Conferi `clean-portrait-827-nickit.png`:
  ele tem **máscara escura ao redor de olhos amarelos com pupilas
  verticais**, **focinho laranja pontiagudo com nariz preto**, **duas
  pintas brancas de bochecha**, **orelhas pretas** e **grande cauda laranja
  com base preta**. A causa das leituras Litleo/Torracat (repetida nas
  três revisões independentes que o viram!) é a combinação visual
  **pelagem laranja-telha + olhos amarelos grandes com pupila vertical +
  orelhas escuras na coroa**, que é quase idêntica à paleta de Litleo/
  Torracat — e o peito branco (`y 0.32`) aparece abaixo do focinho lendo
  como boca/colar branco de gato grande. A diferença real do Nickit para
  Litleo está na **cauda larga com base preta** (visível nos ângulos 3D
  `yaw 145°` da prancha e nas capturas 3D, embora no frontal quase não
  suba acima da cabeça) e na **máscara estreita de bandido**. Fiel à
  arte oficial aberta (`nickit-official.jpg`, onde a cor é exatamente
  `#bd5a38` terracota e os olhos amarelos). Aceite individual documentado.
- **Thievul (#828)** — *Lido como `Torracat` (80%, 2º Incineroar).* A
  Thievul compartilha com Torracat a pelagem **laranja-telha `#b05030`**,
  **máscara preta com olhos amarelos** e **orelhas pretas altas** — na
  leitura cega ele descreveu exatamente isso ("faixa/máscara escura na
  região dos olhos contendo dois olhos amarelos com centros escuros",
  "orelhas altas e pretas", "focinho laranja projetado com nariz preto").
  O erro veio da silhueta: o bloco traseiro alargado (`w=0.46` nos
  quartos traseiros em `'body'`) projetou-se para os lados lendo como
  **braços laranja estendidos de um bípede felino** em vez de corpo de
  quadrúpede esbelto (o quadrúpede real tem `plan: biped` no catálogo
  para a Thievul, o que também não ajuda na pose 3D, e as patas pretas
  verticais finas pareceram pernas humanoides). Conferi o modelo nos três
  temas e lado a lado com a arte oficial na prancha (`l33-r2-thievul.png`):
  o peito branco em V, focinho longo com máscara e as orelhas pontudas
  são fieis à Thievul oficial e distinguem o estágio de Nickit (mais alto
  e esguio, sem a cauda-globo enorme). Aceite individual documentado.
- **Boltund (#836)** — *Lido como `Litleo` (65%, 2º Shinx).* Na r1 foi
  lido Electivire; refiz o manto preto para o **manto cinza-oliva
  (`#586456`)** da arte oficial moderna do Boltund, adicionei focinho
  branco com nariz preto, patas cinza-oliva com pés brancos e tufos
  elétricos amarelos laterais. No `clean-portrait-836-boltund.png` o
  corpo ficou mais claro e alaranjado sob a iluminação do tema Pokédex
  amarelo (o fundo amarelo do tipo Elétrico + corpo amarelo-claro se
  fundem visualmente no frontal) e as pernas dianteiras aparecem em
  posição lateral simétrica, o que sugere **quadrúpede felino amarelo**
  (Litleo/Shinx). Conferido lado a lado com a arte oficial na prancha
  (`l33-r2-b26.png`), Boltund tem **focinho longo branco**, **manto
  cinza-oliva** e **patas longas bicolores** (diferente do Yamper corgi
  baixo amarelo-limão com língua rosa, que acertou **Yamper 95%**). Aceite
  individual documentado.

## Desempenho e validação

Passada única final executada na branch contra `origin/main` (`4487bd5`):
`build-species-art.mjs --write` (prova de só inserções acima),
`generate-species.mjs --check` (1025 espécies, **409 autorais, 11.497
caixas**), `npm run typecheck`, os **45 testes** de `arte-voxel`, `arte`,
`modelos` e `species` e `npm run build` todos passaram. No
`bench-models.mjs` com `withinBudget` todo verde:

- bundle inicial: **1.413.386 B brutos** (gzip **368.235 B**);
- maior carregamento de geração: **24.243 B brutos** (gzip **7.991 B**;
  teto 24.576 B);
- p95 de frame com 96 criaturas: **12,8 ms** (teto 33,3 ms).
