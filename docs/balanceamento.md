# Balanceamento, IA, drops e combate das 1013 novas (F3b)

Este documento fecha o contrato F3a × F3b e registra as regras observáveis de F3b para as **1013 espécies novas**. Os **12 legados** (kinds 1–8 e 12–15) e os **3 mobs originais** (Esquálido 9, Ossarco 10, Surrão 11) são invariantes: mantêm exatamente `MobDef`, stats, drops, XP, corpo, montarias, raridade e funções de sobrevivência (Vuvu fibra, Buvana leite/couro/carne, Pinpim ovos, Fofão/Pirrê carne/pena, Lambari peixe/escama, Gelurso, Tecenho fio, Porção couro/ouro, Capivara carne, Brasilha). Nenhuma espécie nova ganhou golpe ou habilidade própria; o combate é o duelo comum de `battle.ts`.

Arquivos de F3b: `packages/shared/src/mobs.ts` (derive de `MobDef`, drops, flags, montaria), `packages/shared/src/battle.ts` (faixas de duelo), `packages/server/src/entities.ts` (IA/locomoção), `packages/server/src/habitat.ts` (água, voo, território), `packages/server/src/server.ts` (soltura/evolução/captura), ajustes de contrato em `spawn.ts`.

## Contrato de habitat (`habitat.ts`)

| Parte | Dono | Regra |
|---|---|---|
| Tabela, seleção, posicionamento inicial, tetos, dificuldade, dimensão | F3a (`spawn.ts`) | Consome `groundAt`, `roomy` e `swimmableVolume` (puros, sem RNG) |
| `roomy` | F3a/F3b (contrato) | Corpo inteiro: amostra centro + bordas de largura e níveis de altura (passo ≤ 0,5), rejeitando colisão e fluido |
| `swimmableVolume` | F3a/F3b (contrato) | Volume de água para a **largura e altura inteiras** (bordas, centro e níveis ≤ 0,4); usado no spawn, na soltura e na evolução |
| `swim`, `hover`, `atHome`, `pickHabitat` | F3b | Locomoção/IA/território; `pickHabitat` continua só no spawn Clássico de Brasilha/Lambari, com o mesmo consumo de RNG |
| Validação de soltura/evolução | F3b (`server.ts`) | `swimmableVolume` com `width`/`height` completos (não mais coluna central nem `min(altura, 0.9)`) |

## Arquétipos e flags

`buildSpeciesDef` consome `Species.category`, `archetype` e `flags` de F1 sem redefinir classificação. `legendary` e `mythical` ficam **separados** em `MobDef`; territorial = `legendary || mythical`.

| Arquétipo / flag | Comportamento observável | Espécies novas |
|---|---|---:|
| `passive` | Foge (25% mais rápida por 5 s) ao ser ferida; não inicia briga | 395 |
| `neutral` (`provokedOnly`) | Idle até ser provocada; revida e persegue; perdoa em 20–40 s; `rally` quando o lote define (`provokedOnly` total 199 = 181 neutras + 18 lendárias/míticas aquáticas/voadoras) | 181 |
| `hostile` | Persegue jogador de Sobrevivência em 24 blocos; `burnsInSun`, `shootsArrows` e `explodes` como nos legados | 186 |
| `aquatic` (flag `aquatic`/categoria) | Nada em 3D (`swim`) mantendo largura e altura dentro da água; fora da água debate-se e seca (1 dano/2 s), exceto `kept` | 143 |
| `flying` (flag `flying`) | Paira (`hover`) sobre chão/água com largura inteira; persegue alvos próximos | 108 |
| `ambient` | Nenhuma nova usa o arquétipo; `flying` mapeia para `category = ambient` | 0 |
| `aquatic + flying` | Nada quando está na água e paira quando fora (Gyarados, Wingull, Pelipper, Ducklett, Swanna, Mantine, Mantyke, Cramorant): 8 espécies | 8 |
| `nightSpawn` | Perfil de spawn noturno (F3a); hostis novos só iniciam caça à noite ou com luz do céu ≤ 7 | 267 |
| `climbs` | Sobe paredes continuamente enquanto avança contra bloco (novos e Tecenho legado) | 73 |
| `explodes` / `explodesRadius` | Ao ser atingido (não hostil) ou ao alcançar o alvo (provocado), acende pavio de 30 ticks e explode no raio | Voltorb 100 e Electrode 101 (raio 3) |
| `shootsArrows` | Atira flechas a até 16 blocos com recuo; flag preservada para lotes futuros (hoje Ossarco/Brasilha legados) | 0 |
| `legendary` / `mythical` | Territoriais: `home` ao nascer/soltar; perseguem só dentro de `HOME_RANGE` (14) e, em terra/ar, sem descer mais de `HOME_DROP` (7) do chão de casa; aquáticas usam território horizontal. Exigem Esfera Mestra e duelam | 69 lendárias + 23 míticas |
| `mount` | `Species.mount` do lote tem prioridade; senão derivação automática (abaixo) | 287 novas |
| `foodItem`, `tameItem`, `canShear`, `shearDrops`, `rally`, `babyScale` | Copiados fielmente de `Species.flags` (sem novos valores nos lotes atuais) | — |

Legado preservado: Pirrê (kind 6) mantém a reserva antiga de voo e a montaria `{ seat: 1.1, back: 0.29 }`; Brasilha (14) continua pairando no pico e monta `{ seat: 1.1 }`; Lambari (5) continua nadando na água (território horizontal agora conta para lendária aquática); ambos exigem Esfera Mestra e Brasilha atira flechas.

### Regras de locomoção e colisão

- **Natação**: `wetBody`/`wetAcross` conferem o corpo inteiro (largura × altura) na entrada, no destino, no meio do trajeto, na parede à frente (centro + bordas em 3 alturas) e no teto/fundo. O corpo nunca fica com o topo fora da água durante o nado; `swimmableVolume` é usado no posicionamento, soltura e evolução com largura e altura completas.
- **Voo**: todo voador novo (e o legado Brasilha) paira com `hover`; alvos de passeio usam `surfaceTop` (sobe fluidos) e `roomy` do corpo; paredes são testadas com centro + bordas em duas alturas; territoriais ignoram alvos fora de `atHome`. Voadores não territoriais passeiam em `FLY_RANGE = 12`.
- **Colisão**: `roomy` cobre centro, bordas e todos os níveis de altura; soltura/evolução usam `swimmableVolume` completo. Aquático+voador pode ser solto fora da água (voa); aquático puro exige volume de água que caiba o corpo.

## Estatísticas físicas (1013 novas)

Fórmulas em `mobs.ts`; `statsOverride` do lote substitui campo a campo (o valor do lote não é recalculado). `health/speed/damage/xpDrop` dos 12 legados não passam por estas fórmulas.

| Campo | Fórmula | Faixa observada (1013) | Extremos |
|---|---|---|---|
| PV (`health`) | `max(4, round(hp / 4))` | 4–64 | Diglett 4 · Blissey 64 |
| Velocidade | `clamp(0.55 + spe / 180, 0.55, 2.2)` (2 casas) | 0,58–1,66 | Shuckle 0,58 · Regieleki 1,66 |
| Dano hostil | `max(1, round(max(atk, spa) / 20))` | 4–9 | Kartana 9 |
| Dano neutro/provocado | `max(1, round(max(atk, spa) / 25))` | 1–7 | — |
| XP (`xpDrop`) | `round((total - 200) / 90) + 2` + bônus raro (lendária +2, mítica +3) | 2–11 | Metapod 2 · Arceus 11 |

Por arquétipo (novas; `drops` vazio nos passivos com dano 0 exceto provocados):

| Arquétipo | Espécies | PV | Dano | Velocidade | XP | Montarias derivadas |
|---|---:|---|---|---|---|---:|
| `passive` | 395 | 4–64 | 0 | 0,58–1,36 | 2–7 | 90 |
| `neutral` | 181 | 9–50 | 1–7 | 0,63–1,66 | 4–11 | 147 |
| `hostile` | 186 | 4–56 | 4–9 | 0,62–1,39 | 2–6 | 0 |
| `aquatic` | 143 | 4–43 | 0–6 | 0,58–1,31 | 2–9 | 0 |
| `flying` | 108 | 8–38 | 0–6 | 0,77–1,44 | 2–9 | 50 |
| `ambient` | 0 | — | — | — | — | 0 |

## Drops e economia

`deriveSpeciesDrops` (em `mobs.ts`) é usado quando `Species.drops === null`. Se o lote define `drops` (inclusive `[]`), os drops do lote substituem a derivação por completo; `statsOverride` idem.

- **Tipo primário**: material da tabela abaixo com chance-base; multiplicador de arquétipo ×1,25 hostil, ×1,1 neutro, ×1 demais; raras multiplicam ×2,5 (chance final limitada a 0,6).
- **Tipo secundário**: mesmo material (se diferente do primário) com 60% da chance-base escalada.
- **Raras** (`legendary`/`mythical`): ganham `Cristalita` (1102) com chance 0,4 (lendária) ou 0,3 (mítica).
- **Comida**: só fruta-do-vale (1404) para Planta passiva/ambiental, chance 0,12 (rara 0,25). **Nunca** carne crua (1400), ovo (1405), leite (1406), peixe (1407) ou peixe assado (1408) — os legados continuam sendo a única fonte de carne/ovo/leite/peixe. Quantidades derivadas são sempre `min 0, max 1`.
- **Economia**: cada drop derivado tem chance 0,02–0,45 e quantidade esperada < 1; o valor esperado total de itens por abate fica abaixo de 0,6 para todas as 1013 (máximo observado: Moltres, 0,53 com Cristalita inclusa). Não existe drop garantido de comida ou material valioso; criaturas `kept` seguem a mesma tabela.

| Tipo | Item | Nome | Chance-base | Espécies novas com o item |
|---|---|---:|---:|---:|
| Normal / Dark | 1115 | Couro | 0,12 | 198 |
| Fire | 1100 | Carvão | 0,18 | 78 |
| Water / Dragon | 1121 | Escama | 0,12 (Water) / 0,10 (Dragon) | 215 |
| Electric | 1117 | Pó de Trovão | 0,10 | 67 |
| Grass | 1110 | Sementes | 0,18 | 125 |
| Ice | 1126 | Gelo Eterno | 0,04 | 48 |
| Fighting | 1108 | Osso | 0,14 | 73 |
| Poison | 1118 | Tinta Violeta | 0,14 | 81 |
| Ground | 1107 | Graveto | 0,20 | 75 |
| Flying | 1109 | Pluma | 0,14 | 108 |
| Psychic | 1119 | Tinta-sol | 0,10 | 102 |
| Bug | 1116 | Fio | 0,14 | 91 |
| Rock | 1101 | Cobre Bruto | 0,12 | 74 |
| Ghost | 1120 | Tinta-lua | 0,12 | 65 |
| Steel | 1104 | Ferro | 0,06 | 65 |
| Fairy | 1103 | Pó de Lume | 0,12 | 64 |
| raras | 1102 | Cristalita | 0,4 lendária / 0,3 mítica | 92 |
| Planta passiva | 1404 | Fruta-do-vale | 0,12 (0,25 rara) | 89 |

Resumo observável das 1013: 1711 entradas de drop (média 1,69 por espécie), 0 espécies sem drop, 0 com comida legada, 92 raras com Cristalita. Exemplos fixos: Gyarados (130) `Escama 0,12` + `Pluma 0,08`; Voltorb (100) `Pó de Trovão 0,10`; Mew (151) `Tinta-sol 0,28` + `Cristalita 0,30`.

### Criaturas soltas (`kept`) e recursos legados

- Soltar uma Esfera ocupada no topo de um bloco cria a criatura com `kept = true` e devolve a esfera vazia correspondente a `ballFor(species)` (Pokébola comum ou Esfera Mestra para lendária/mítica). `kept` não conta para tetos nem despawna longe de jogadores/pausa; persiste em `entityRecord`/`restoreEntity` (com `home`, `health`, `kept`). Pode ser recapturada e, ao morrer, usa os mesmos drops/XP; não pode ser desafiada em duelo.
- **Seguir o dono**: a criatura solta grava `owner` (quem a libertou) e o acompanha por padrão — aproxima-se quando ele está além de ~3,5 blocos e para junto dele, respeitando a própria locomoção (terrestre caminha/pula, aquática segue no volume da água, voadora paira). Além de ~30 blocos na horizontal ela aparece ao lado dele, como os domesticados da Referência; aquáticas puras não teleportam (fora da água morreriam). Montar suspende o seguir enquanto dura; provocada, fugindo, em duelo ou territorial (lendárias/míticas com `home`) não segue. **Agachar + interagir** na própria criatura alterna seguir/esperar (`followOff`); o vínculo permanece mesmo desligado. `owner`/`followOff` persistem no save; dono deslogado, morto, espectador ou em outra dimensão → ela espera onde está. O teleporte de aproximação procura vaga livre junto ao dono e não materializa dentro de bloco, no ar profundo ou em fluido — sem vaga, ela não teleporta naquele tick. Decisões de escopo registradas: filhotes nascidos em criação NÃO herdam vínculo (o vínculo nasce da soltura da Esfera, não da criação); as linhas de espécies novas não evoluem, então não há evolução de criatura com dono a preservar hoje — se evolução de novas chegar, o vínculo deve ser mantido no `grow()`.
- O mundo Pokémon mantém os 12 legados na tabela de spawn (pesos 500; Lambari 700; Brasilha 4) e a densidade mínima de 5% por balde de F3a; os drops novos não incluem os itens de sobrevivência legados. Vuvu continua tosquiável, Buvana ordenhável, Pinpim/Fofão/Lambari/Pirrê/Gelurso fontes de comida e materiais.
- Lendárias/míticas novas nascem/são soltas com `home`; o spawn natural Pokémon grava `home.y = chão + 1` para que o território aéreo não fique acima do alcance de `atHome`.

## Combate (duelos)

`battleStats(kind)` cobre as 1025 espécies: os 12 legados mantêm a tabela manual `BATTLE_SPECIES`; as 1013 novas derivam dos stats oficiais. A evolução continua só nas 4 linhas legadas (`Pinpim→Porção→Pirrê`, `Buvana→Capivara`, `Fofão→Gelurso`); nenhuma espécie nova evolui.

| Campo de duelo | Fórmula | Faixa observada (novas) |
|---|---|---|
| PV | `clamp(round(hp / 3,2) + 14, 22, 64)` | 22–64 |
| Ataque | `clamp(round(max(atk, spa) / 7) + 2, 4, 20)` | 4–20 |
| Defesa | `clamp(round(def / 8) + 2, 2, 16)` | 3–16 |
| Tipo | 1º tipo mapeado em `Electric/Grass/Fire/Water/Ice→water/Bug`, senão 2º, senão `normal` | grass 116, water 184, bug 85, electric 61, fire 75, normal 492 |

- Captura/duelo: lendárias e míticas (novas ou legadas) só são capturadas com Esfera Mestra; a Esfera comum é recusada; a ocupada (`POKEBOLA + kind`) entra em duelo normalmente, sem evoluir. Comuns novas capturam com Pokébola, soltam, recapturam e duelam. A vitória/derrota não cria golpes por espécie.

## Montarias

- Lote (`Species.mount`) tem prioridade; legados Pirrê/Brasilha preservados.
- Derivação automática para novas: `seat = round(clamp(height × 0,55, 0,9, 1,5), 2)` para espécies com `height ≥ 1,6`, `width ≥ 1,1`, não aquáticas, não hostis e não explosivas; sem `back` (modelos novos não usam o deslocamento do modelo clássico). Resultado: 287 espécies novas montáveis (90 passivas, 147 neutras, 50 voadoras), com assento 0,90–1,50; Gyarados/Lapras (aquáticas), Diglett (pequena) e Beedrill (hostil) não montam. O teto/parede e a troca de assento usam a mesma física dos legados.

## Testes e medição

- `tests/f3b.test.ts` (17 casos): flags/arquétipos e separação lendária/mítica, overrides de `drops`/`stats`/`mount`, snapshot exato dos 15 legados (stats/drops/XP/montarias), tabela de drops/economia sem comida legada, faixas de stats físicas e de duelo, captura/soltura/duelo de lendária e mítica novas, `kept` (persistência, despawn, esfera devolvida, drops/XP ao morrer), volume/colisão de água e `roomy`, natação de Lapras/Wailord, Gyarados aquático+voador, pairado de Pidgey/Dragonite, território de Rayquaza/Mew, noturnas/escaladoras/explosivas, arqueiro legado, montaria nova, disponibilidade dos recursos legados no mundo Pokémon e playtest de 300 ticks com 14 entidades mistas (p95 < 50 ms).
- Regressões cobertas pela suíte completa (`npm run check`): `flee.test.ts`, `mount.test.ts`, `habitat.test.ts`, `neutral.test.ts`, `spawn.test.ts` (inclui simulação de 1800 ticks), `realismo-batalha.test.ts`, `species.test.ts`, `world-theme.test.ts` etc.
- Medição local (máquina de desenvolvimento, `npm run check`): typecheck + suíte Vitest completos verdes; sem E2E nesta etapa.
