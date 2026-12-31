# Piloto de arte voxel — registro de aceite por espécie

Piloto do redesenho de fidelidade visual (`docs/arte-voxel.md`), handoff de
2026-12-30. 12 espécies de corpos variados: Butterfree (#12, inseto/asas),
Pidgey (#16, ave), Spearow (#21, ave), Ekans (#23, serpente), Magnemite (#81,
flutuante), Gengar (#94, bípede/blob), Magikarp (#129, peixe), Gyarados (#130,
serpente grande), Ditto (#132, amorfo — exceção de caixas), Victini (#494,
bípede cabeçudo), Samurott (#503, quadrúpede), Roggenrola (#524, rocha ereta
de dois pés), Bellsprout (#69, planta) e Bunnelby (#659, bípede de orelhas
longas). *(14 com as 2 adicionadas para cobrir os planos `plant` e bípede
lagomorfo.)*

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
Após iteração: Butterfree, Pidgey, Spearow e Roggenrola refeitas; Ditto
corrigida no detalhe. Rodada 2 do cego em curso com a prancha iterada.

## Registro final

| # | Espécie | Modelador | Revisor | Estado | Motivo / notas |
|---|---|---|---|---|---|
| 0012 | Butterfree | subagentes+orquestrador | cego R2 | pendente | |
| 0016 | Pidgey | subagentes+orquestrador | cego R2 | pendente | |
| 0021 | Spearow | subagentes+orquestrador | cego R2 | pendente | |
| 0023 | Ekans | swarm | cego R2 | pendente | |
| 0069 | Bellsprout | swarm | cego R2 | pendente | |
| 0081 | Magnemite | swarm | cego R2 | pendente | |
| 0094 | Gengar | swarm | cego R2 | pendente | |
| 0129 | Magikarp | swarm | cego R2 | pendente | |
| 0130 | Gyarados | swarm | cego R2 | pendente | |
| 0132 | Ditto | swarm | cego R2 | pendente | exceção `allowFewerBoxes` |
| 0494 | Victini | swarm | cego R2 | pendente | |
| 0503 | Samurott | swarm | cego R2 | pendente | |
| 0524 | Roggenrola | subagentes+orquestrador | cego R2 | pendente | correção: não é quadrúpede |
| 0659 | Bunnelby | swarm | cego R2 | pendente | |

## Verificação no jogo e retrato

(preencher após aprovação visual das pranchas: evidência nos dois Temas
visuais e no retrato da Pokédex — spec Playwright ou captura manual)

## Aprovação do dono

**PENDENTE — parada obrigatória antes da escala.**
