# Piloto de arte voxel — registro de aceite por espécie

Piloto do redesenho de fidelidade visual (`docs/arte-voxel.md`), handoff de
2026-12-30. 14 espécies de corpos variados: Butterfree (#12, inseto/asas),
Pidgey (#16, ave), Spearow (#21, ave), Ekans (#23, serpente), Magnemite (#81,
flutuante), Gengar (#94, bípede/blob), Magikarp (#129, peixe), Gyarados (#130,
serpente grande), Ditto (#132, amorfo — exceção de caixas), Victini (#494,
bípede cabeçudo), Samurott (#503, quadrúpede), Roggenrola (#524, rocha ereta
de dois pés), Bellsprout (#69, planta) e Bunnelby (#659, bípede de orelhas
longas).

Critérios de aceite por espécie (do handoff):

- silhueta e apoio corretos, e cores nas regiões certas;
- pelo menos 3 traços marcantes visíveis;
- reconhecível **sem o nome**, por um revisor que não viu a resposta;
- distinta das evoluções e de espécies parecidas;
- conferida também no jogo, nos dois Temas visuais, e no retrato da Pokédex;
- dentro dos limites de `docs/desempenho-modelos.md` (exceções registradas e
  perguntadas ao dono).

Regra: **quem revisa não é quem modelou**; sem abrir a imagem da prancha, o
estado é "pendente".

## Registro

Rodada 1 do teste cego (2 revisores independentes que não modelaram nem
viram nomes/referências; folha cega com rótulos embaralhados):

| # | Espécie | Cego R1 rev1 | Cego R1 rev2 | Ação |
|---|---|---|---|---|
| 0012 | Butterfree | Zubat/Golbat ✗ | Lugia/Articuino ✗ | iterada: manchas duplas nas asas, olhos maiores, antenas com ponta grossa |
| 0016 | Pidgey | roedor marrom genérico ✗ | castor/roedor genérico ✗ | iterada: bico/pés rosa-carne grandes, olhos frontais |
| 0021 | Spearow | ave marrom genérica ✗ | Hitmonchan ✗ | iterada: bico longo, asas vermelhas abertas maiores |
| 0023 | Ekans | serpente enroscada/gosma ~ | Ekans ✓ alta | ok |
| 0069 | Bellsprout | Bellsprout ~ média-alta | Bellsprout ✓ alta | ok |
| 0081 | Magnemite | Magnemite ~ baixa | Magnemite ✓ alta | ok (ímãs flutuantes justificados) |
| 0094 | Gengar | Gengar ~ média | Gengar ✓ alta | ok |
| 0129 | Magikarp | caranguejo/lagarto ✗ | Magikarp ✓ alta | ok (lado do peixe convence) |
| 0130 | Gyarados | Dratini/Dragonair ~ média | Gyarados ✓ alta | ok |
| 0132 | Ditto | blob indeterminado ~ | blob rosa ~ baixa | inerente à espécie; corrigida cor do sorriso |
| 0494 | Victini | coelho/Fennekin ~ baixa | Victini ✓ média-alta | ok |
| 0503 | Samurott | ambíguo ✗ | Samurott ✓ média-alta | ok |
| 0524 | Roggenrola | indeterminada ✗ | Croagunk/Makuhita ✗ | iterada: pés embutidos, facetas assimétricas sem leitura de braços |
| 0659 | Bunnelby | coelho/chifres ~ baixa | Bunnelby ✓ alta | ok |

Placar R1 (consenso dos dois revisores): 8 reconhecíveis, 6 a iterar.

Rodada 2 (após iteração, 2 novos revisores independentes): 7 fortes
(Gyarados, Gengar, Magikarp, Bellsprout, Ekans, Magnemite, Bunnelby) +
Ditto legível como blob + Victini parcial; reprovaram Butterfree (asas
lisas/papel), Samurott (bigodes-canhões), Spearow/Pidgey (aves genéricas),
Roggenrola (boneco humanóide). Iterado: contorno negro de borboleta,
Pidgey inclinado com cauda horizontal, bigodes plumados, crista maior.

Rodada 3 (2 novos revisores): Butterfree e Victini receberam identificações
positivas individuais; Pidgey e Spearow foram evocados com confiança
baixa a média. Roggenrola ainda foi lido como humanoide ou Squirtle e
Samurott como Blastoise ou veículo. Iterações: membrana contínua nas asas
do Butterfree, abertura frontal deslocada no Roggenrola e bigodes
verticais no Samurott.

Rodada 4 (1 revisor): 6 acertos de confiança alta (Bellsprout, Magnemite,
Gengar, Magikarp, Gyarados e Victini) e 4 de confiança média (Pidgey,
Ekans, Ditto e Bunnelby). Butterfree evocou Kartana, Spearow evocou
Ho-Oh ou Fearow, Samurott foi confundido com Blastoise e Roggenrola ficou
indefinido. Na sequência, ganhamos contraste nos olhos e nas manchas das
asas do Butterfree, encurtamos e curvamos o bico do Spearow, ajustamos chifre,
olhos e armadura do Samurott e tornamos visível o núcleo escuro da abertura
do Roggenrola. Esses ajustes exigem nova leitura cega.

## Registro final

| # | Espécie | Traços conferidos na prancha com a referência | Parecer cego R4 |
|---|---|---|---|
| 0012 | Butterfree | Asas claras com borda e manchas pretas; corpo roxo; olhos vermelhos | Confundido com Kartana, antes do último ajuste |
| 0016 | Pidgey | Bico e pés rosa; peito creme; crista e cauda marrons | Acerto, confiança média |
| 0021 | Spearow | Asas salmão com pontas claras; juba marrom; pernas mais longas que as de Pidgey | Ho-Oh/Fearow, antes do ajuste do bico |
| 0023 | Ekans | Corpo roxo enrolado; anel amarelo; ponta da cauda amarela | Acerto, confiança média |
| 0069 | Bellsprout | Cabeça amarela; boca rosa; folhas verdes e caule marrom | Acerto, confiança alta |
| 0081 | Magnemite | Olho central; parafuso no topo; ímãs vermelhos e azuis | Acerto, confiança alta |
| 0094 | Gengar | Corpo roxo com espinhos; olhos vermelhos; sorriso branco | Acerto, confiança alta |
| 0129 | Magikarp | Corpo vermelho; coroa e barbilhões amarelos; barbatanas claras | Acerto, confiança alta |
| 0130 | Gyarados | Serpente azul; ventre segmentado claro; crista, barbatanas e boca aberta | Acerto, confiança alta |
| 0132 | Ditto | Massa amorfa lavanda; olhos pontuais; sorriso escuro. Exceção `allowFewerBoxes`. | Acerto com alternativa, confiança média |
| 0494 | Victini | Orelhas laranja em V; olhos azuis; corpo creme com mãos/pés laranja | Acerto, confiança alta |
| 0503 | Samurott | Capacete claro com chifre; armadura nas patas; bigodes brancos e cauda laminada | Confundido com Blastoise, antes do ajuste do chifre |
| 0524 | Roggenrola | Massa de rocha azul; dois pés e crista marrons; abertura amarela com núcleo preto | Indefinido, antes da correção do núcleo |
| 0659 | Bunnelby | Orelhas altas de pontas marrons; pelagem cinza; nariz e pés marrons | Acerto com alternativa, confiança média |

O parecer cego é de revisores que não fizeram a modelagem. O aceite de
todas as espécies permanece pendente da revisão da versão atual, da
conferência das capturas e da decisão sobre o orçamento.

## Verificação no jogo e retrato

Comando de captura: `node scripts/capture-species.mjs --auto --out <pasta>`.
`--theme aurora`, `--theme classico` e `--theme pokedex` permitem repetir
cada conjunto separadamente. A captura usa um mundo Pokémon descartável,
invocação pelo servidor e a câmera da cena em jogo; a Pokédex é aberta pelo
menu da partida, com as espécies-alvo já marcadas como descobertas no
navegador.

Os 14 modelos foram capturados e abertos em Expedição Aurora e no Tema
Clássico. A captura expôs uma falha da animação do Gyarados: as duas
barbatanas ficam na mesma malha e o código tentava animar uma segunda.
Após a correção, o Gyarados foi conferido nos dois Temas. Na primeira
rodada de retratos, vários cartões abriram com a imagem de espera; essa
rodada não conta como validação do retrato.

## Aprovação do dono

**PENDENTE — parada obrigatória antes da escala.**
