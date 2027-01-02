# Arte voxel — vigésimo segundo lote da escala

Este lote continua Kanto e fecha todas as espécies procedurais
restantes das faixas B01 (1–31), B02 (32–61) e B03 (62–91), mais
três famílias clássicas de B04 (Drowzee/Hypno e Krabby/Kingler):
a ave do bico longo, as raposas de fogo, o filhote-cão, a linha
completa dos girinos (Poliwag → Poliwhirl → Poliwrath), as focas e
as duas famílias de apoio de B04. Spearow, Ninetales, Arcanine e
Golem já modelados servem de comparação nas faixas.

| # | Espécie | Foco do redesenho |
|---|---|---|
| 0022 | Fearow | Bico rosa-salmão comprido curvado, crista vermelha e asas marrons de pontas creme |
| 0037 | Vulpix | Pelagem castanho-avermelhada, cacheado laranja na testa, orelhas escuras e caudas enroladas |
| 0058 | Growlithe | Filhote laranja com listras pretas, topete e peito cremes e cauda creme curta |
| 0060 | Poliwag | Girino azul redondo sem braços, olhos pretos grandes, lábio rosa, espiral na barriga e cauda |
| 0061 | Poliwhirl | Bípede azul com luvas brancas grandes nos flancos, olhos no topo da cabeça e espiral |
| 0062 | Poliwrath | Lutador azul de carranca pesada em V, punhos azuis grossos e espiral na barriga branca |
| 0086 | Seel | Foca filhote branco-azulada de chifrinho creme, nariz discreto e barbatanas remo |
| 0087 | Dewgong | Foca maior de pescoço mais longo, cabeça arredondada com olhos grandes e chifre creme |
| 0096 | Drowzee | Bípede bicolor amarelo em cima e marrom embaixo de fronteira ondulada e tromba curta |
| 0097 | Hypno | Bípede inteiramente amarelo de juba creme volumosa, focinho longo e pêndulo na mão |
| 0098 | Krabby | Caranguejo ovoide laranja e creme de olhos brancos centrais e duas pinças simétricas |
| 0099 | Kingler | Caranguejo de coroa de cinco espinhos e pinça gigante assimétrica no lado direito da tela |

O aceite segue os [critérios de arte voxel](../arte-voxel.md).
Referências e capturas ficam fora do Git.

São **327 caixas** em 12 novos modelos: Seel usa 21; Dewgong 22,
Poliwag 24, Kingler 26, Krabby 28, Poliwhirl 28, Fearow e Poliwrath
29, e Vulpix, Growlithe, Drowzee e Hypno 30. As modelagens foram só
inserções nas fontes B01–B04 contra a base do lote 21 (`6328752`):
as **77 entradas autorais anteriores** dos quatro chunks ficaram byte
a byte idênticas (verificadas por SHA-256 por entrada), o `git diff
-U0` contra `origin/main` tem **0 linhas removidas** nos quatro
arquivos e o refino posterior não tocou em nenhuma outra entrada.

## Leitura cega e aceite visual

O lote passou por leituras cegas com revisores que não modelaram as
espécies, usando retrato frontal ampliado sem texto da Pokédex e foto
no mundo em Expedição Aurora, arquivos de nomes neutros embaralhados
e gabarito guardado fora da pasta das imagens.

- **Rodada 1** (doze espécies, dois revisores novos nos grupos G e
  H): **6/12 exatas no primeiro palpite** — Poliwag (99), Drowzee
  (94), Fearow (90), Seel (80), Vulpix (80) e Growlithe (70).
  A inspeção própria das 36 capturas revelou dois fatores que
  prejudicavam a leitura em jogo: os caranguejos com pinças esticadas
  em colunas verticais que liam como orelhas ("Buneary" 88 para o
  Kingler e "Chimchar" 60 para o Krabby), inversão de estágio entre
  Poliwhirl e Poliwrath (o primeiro com pernas curtas e mãos
  pequenas demais; o segundo esbelto com olhos brancos grandes de
  Poliwhirl), o pêndulo quadrado de centro escuro do Hypno sendo
  lido como colher de Kadabra (78) e o pescoço do Dewgong longo
  demais sugerindo cisne ("Swanna" 82). Além disso, a câmera do
  script oficial enquadra pela direção do corpo (e usa ângulo lateral
  para aquáticos), ignorando o giro da cabeça, o que gerou fotos
  laterais e de costas de espécies vivas.
- **Refino** de seis modelos (Poliwhirl, Poliwrath, Dewgong, Hypno,
  Krabby e Kingler), sem tocar nas outras seis espécies do lote:
  caranguejos refeitos com pinças curvas abertas para frente e olhos
  centrais livres, Poliwhirl com luvas brancas grandes e olhos de
  pupila preta no topo, Poliwrath com carranca pesada azul-escura e
  punhos azuis grossos, Hypno com pêndulo prateado claro redondo e
  olhos finos, e Dewgong com pescoço curto e focinho baixo.
  Conferido em simulação do retrato 2D da Pokédex antes de capturar.
- **Rodada final** (revisores novos nos grupos I e J, amostras
  embaralhadas de novo): **5/12 exatas no primeiro palpite**, todas
  com traços muito nítidos — Hypno (97, descrito como «inequívoco»
  pelo pêndulo no fio, juba creme e corpo amarelo), Poliwhirl (85),
  Poliwag (85), Drowzee (50) e Dewgong (50). Os demais tiveram a
  linha ou os traços reconhecidos sem fechar o nome exato no
  primeiro palpite: Poliwrath oscilou entre Poliwhirl (45) e
  **Poliwrath (segundo palpite)** exatamente por não ter luvas
  brancas e ter braços azuis; Growlithe apareceu como **segundo
  palpite** atrás de Arcanine (48), com listras pretas, juba creme,
  topete e focinho claro descritos corretamente; Fearow teve a
  crista vermelha, o focinho/bico rosa-salmão longo, as pernas
  rosadas e as asas simétricas de pontas creme descritos, mas na
  foto Aurora o bico em perspectiva foi lido como presa (35%,
  Mamoswine, com ressalva explícita de que lendo-o como bico e as
  pontas curvas como asas apontava para ave da linha Pidgey).

Foram abertas as **36 capturas** da versão final em Expedição Aurora,
Clássico e Pokédex (conferidas em mosaicos sem perda e cartões
ampliados). Nelas os pares se distinguem nos três lugares: crista
vermelha e bico rosa do Fearow × Spearow (já autoral); pelagem ruiva
de Vulpix × Ninetales creme; listras pretas e topete do Growlithe ×
Arcanine adulto; girino de barrigão e cauda do Poliwag × bípede de
luvas brancas e olhos salientes do Poliwhirl × lutador de carranca e
punhos azuis do Poliwrath; Seel compacto de chifrinho × Dewgong de
pescoço mais longo e corpo maior; Drowzee bicolor de marrom embaixo ×
Hypno amarelo de gola branca e pêndulo; Krabby simétrico × Kingler de
coroa de espinhos e pinça gigante (incluindo contra Golem e Graveler
já autorais). Para a leitura de progressão completa em jogo, além das
capturas com o script oficial foram verificadas capturas com câmera
alinhada à direção real do olhar da cabeça por meio de uma cópia
temporária não versionada do script (removida depois, mantendo
`scripts/capture-species.mjs` intacto).

Passaram a sincronia arte↔chunks (`build-species-art.mjs`),
`generate-species.mjs --check` (catálogo com **277 espécies autorais,
8.015 caixas**; 263/999 da escala além das 14 do piloto, faltando 736;
B01–B03 sem nenhuma espécie procedural fora das 12 legadas), a
checagem de tipos (`typecheck`), os **45 testes direcionados**
(`arte-voxel`, `arte`, `modelos`, `species`) e o `build`. O
carregamento inicial mediu **1.413.386 B brutos / 368.236 B gzip**
(tetos 1.484.800 / 409.600 B), o maior carregamento de geração com
chunk compartilhado **22.611 B brutos / 7.384 B gzip** (teto
24.576 B) e, com 96 criaturas, o p95 ficou em **20,5 ms** (teto
33,3 ms).
