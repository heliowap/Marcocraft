# Regras compartilhadas do Marcocraft

Importe de `@blocaria/shared`. O servidor aplica os efeitos. Os cálculos não escrevem no estado recebido. Os identificadores S e H apontam para as fontes e o estado de cada regra em [jogabilidade](paridade-jogo.md) e [HUD](paridade.md). Os valores são os do Minecraft Java, com a página da wiki citada no código. O que é próprio do jogo segue uma analogia declarada ao lado do valor.

## Passo do jogador

- `stepPlayer(body, { keys, yaw, pitch?, hunger, creative?, seat?, using? }, getBlock)` avança um tick e devolve `{ body, sprinting, sneaking, swimming, distance, exhaustion }`. `PLAYER_KEYS` define a máscara de teclas. A posição é em blocos, com Y nos pés; ângulos em radianos. `flying` e `noClip` já devem refletir o Modo de jogo. Quem está em Montaria tem `mounted` e `flying` verdadeiros. `using` indica comida em uso.
- `body.vx`, `vy` e `vz` são blocos/s **depois** do atrito do passo, como no Java. Para passos, balanço e campo de visão, use `distance` (blocos no tick).
- `body.height` é a pose: 1,8 em pé, 1,5 agachado, 0,6 nadando ou rastejando. `playerEye(body)` dá a altura dos olhos. S-06, S-16.
- `SPRINT` é a intenção de correr; `sprinting` é o resultado. A corrida para com fome abaixo de 7, ao bater a mais de 8°, ao comer e na lava. S-04.
- Antes do passo, carregue o terreno até `playerTerrainRadius(body)` blocos em X e Z. O cliente adia a previsão se faltar um trecho. A Montaria continua sob controle exclusivo do servidor.
- `ClientPlayer.tick(dt)` recebe segundos e acumula passos a `TICK_RATE` (20 Hz). `advanceCamera(dt)` mantém o amortecimento de degraus por quadro. Para a origem da mira use `visualX`, `visualEyeY`, `visualZ`. S-03, S-08, S-12 a S-20.
- `stepBody(getBlock, body, dt, wishX, wishZ)` move criaturas, itens e esferas de XP.

## Mira e mineração

- `reach(creative, itemId?, touch?)` devolve `{ block, entity }` em blocos, dos olhos à superfície da caixa: 4,5 e 3 em Sobrevivência; no Criativo, 5 e 3, ou 5 e 5 com item na mão. `ClientPlayer.reach(itemId?)` usa o Modo de jogo atual. No toque (`touch`), blocos passam a 6, e a 12 no Criativo; criaturas não mudam. O servidor recusa o que passar disso. S-38, S-39, M-27.
- `C2S.SET_SETTINGS` leva a distância de visão (`u8`) e, opcional, um `u8` com 1 se o jogador está no toque. Reenvie ao trocar entre toque e mouse; no cliente, atualize `ClientPlayer.touch` junto. Sem o segundo byte vale o Alcance do mouse.
- `entityAABB({ x, y, z, width, height }, margin?)` usa a base central e dimensões em blocos. Use os tamanhos da Espécie ou `playerAABB` para jogadores. `distanceToBox(x,y,z,box)` mede a menor distância à caixa. S-40.
- `rayAABB(x,y,z,dx,dy,dz,box,limit)` devolve o primeiro parâmetro entre zero e `limit`, ou `Infinity` se não atingir. Com direção unitária o resultado é em blocos. Na mira, limite pelo bloco mais próximo e pelo Alcance. Nos projéteis a direção é o deslocamento do passo e o limite é 1.
- `mining(blockId,itemId,{ onGround, submerged, creative? },previous = 0)` avança um tick. `submerged` diz se os olhos estão na água. Passe o `progress` anterior, fração de 0 a 1, apenas para o mesmo bloco. `ticks` é o tempo total nas condições atuais, `Infinity` indica quebra proibida. `stage` corresponde ao byte 0–9 de `S2C.DIG_PROGRESS`. `harvest` permite soltar o item, `delay` informa o intervalo em ticks e `wear` o desgaste ao concluir. S-54 a S-62.
- `S2C.DIG_ABORT` (`0x1f`: `i32` x, `i16` y, `i32` z) chega só a quem minerava quando o servidor desiste sem quebrar: longe demais, bloco trocado, outro Modo de jogo. Um `DIG_START` recusado de início não tem resposta. `interaction.ts` descarta o andamento e recomeça 5 ticks depois (sem fonte) se o botão seguir apertado; após cerca de 0,7 s sem `DIG_PROGRESS` ele repete o `DIG_START`, que no servidor não reinicia uma quebra em andamento.

## Combate

- `attackStrength(ticks,itemId)` devolve a fração de Carga de ataque em [0,1] para o indicador. Conte ticks desde o último golpe, bloco quebrado ou troca do item da mão (minecraft.wiki, Melee attack#Attack cooldown). Só o ID conta, nos dois lados: outro Slot com o mesmo item não zera. O primeiro item começa carregado. O Intervalo de disparo do Propulsor de Centelhas é independente.
- `meleeAttack(ticks,itemId,{ falling?, sprinting?, still? })` devolve `damage` em PV antes da armadura, `wear` e `kind`: `weak`, `strong`, `knockback`, `crit` ou `sweep`. Os três últimos exigem 84,8% da Carga; `knockback` tem prioridade sobre `crit`. S-63 a S-67.
- Cada golpe que causa dano envia `S2C.EFFECT` com o número de `HIT_EFFECT[kind]` (`crit` 5, `sweep` 6, `knockback` 7, `strong` 8, `weak` 9) e o id do alvo (`u32`). Clientes que não conhecem o número o ignoram. O som sai por `S2C.SOUND`, na posição do atacante: `attack_weak`, `attack_strong`, `attack_crit` ou `attack_sweep`; o golpe de corrida usa `attack_strong`.
- `receiveHit(previous,tick,damage)` recebe o tick absoluto e devolve `damage` adicional, `window` para o próximo golpe e `fresh`, verdadeiro só no primeiro golpe da janela de dez ticks. `knockback(target,dx,dz,strength?)` devolve a nova velocidade do alvo em blocos/s; `strength` em blocos/tick. S-68 a S-72.
- No cliente, chame `ClientPlayer.attack(itemId)` ao enviar um ataque `resetCharge()` quando um bloco quebrar e `hold(itemId, segundos)` uma vez por quadro, também montado: é ele que avança a Carga e nota a troca de item. `charge(itemId)` alimenta o indicador.

## Uso e sobrevivência

- `C2S.USE_ITEM` inicia o consumo. Reenviar durante o uso da mesma Pilha não reinicia o relógio. `interaction.ts` envia `C2S.USE_STOP` (`0x16`, sem dados) quando a refeição para antes do fim; `ClientPlayer.using` só prevê a lentidão. `eatFood(itemId,elapsed,hunger,saturation,creative?)` devolve `null` antes de `EAT_TICKS` (32) ou se não puder comer; no sucesso retorna fome e saturação em pontos. `USE_REPEAT_TICKS` vale 4 (sem fonte, definido no pedido). S-73 a S-75.
- `stepHunger({ hunger, saturation, exhaustion, foodTicks }, health, difficulty)` avança um tick e devolve `{ state, heal, damage }` em PV. Some antes em `exhaustion` o gasto do tick: `stepPlayer` informa o do movimento e `EXHAUSTION` traz os demais. S-76 a S-78.
- `stepBreathing({ oxygen, drowningTicks }, submerged)` recebe e devolve os contadores em ticks e retorna `damage` em PV. `oxygenForHud(ticks)` converte a reserva interna de 300 ticks para `PLAYER_STATE.oxygen` (`u16`, 0–20 pontos). Com 20, oculte a barra; abaixo disso, acenda `ceil(oxygen / 2)` das dez bolhas. Não converta o pacote de novo. S-83 a S-85, H-16, H-17.
- `xpForLevel(level)` dá o custo em pontos do nível atual para o próximo. `gainXp(level,xp,amount)` retorna `{ level, xp }`, com a sobra no nível. A fração da barra é `xp / xpForLevel(level)`. `S2C.XP` envia dois `u16` na ordem XP, nível, inclusive ao morrer. Mundos gravados na curva antiga são convertidos uma vez, ao abrir (`meta.schema` = 1). H-19, H-21.
- `PLAYER_STATE` arredonda vida e saturação para cima: zero só aparece quando acabou.

## Pose dos outros jogadores

`ENTITY_DELTA.flags` de um jogador: 1 correndo, 2 agachado, 4 nadando ou rastejando, 8 comendo. De uma criatura: 1 (`ENTITY_RIDDEN`) levando um cavaleiro.

`MobDef.mount` diz se a Espécie serve de Montaria. `seat` é a altura do assento, em blocos, usada pelo servidor, pela colisão (`stepPlayer`) e pelo cliente. Ela é da Espécie, não do Tema: Pirrê e Charizard são a mesma criatura. `back` é a altura das costas do modelo clássico quando não alcança o assento; o cliente então desenha o modelo encostado no cavaleiro.

## Gravação do Mundo

- `GameServer.saveAll()` grava jogadores, Recipientes, entidades, itens soltos e terreno numa só transação. Roda a cada 5 minutos, em `/save`, ao desligar e sempre que alguém sai. Não grave uma dessas partes sozinha: elas trocam itens entre si. `trySave()` registra o erro e devolve `false`.
- `ChunkManager.has()` só consulta se o terreno está carregado; `get()` e `getBlock()` contam como uso e adiam o descarte.
- Um chunk alterado fica na memória até a próxima gravação geral.
- Itens soltos e esferas de XP guardam o tempo que falta para sumir. A mais de 128 blocos de todos os jogadores, ou em terreno descarregado, entidades ficam paradas e esse tempo não corre.
- Recipientes usam a chave `x,y,z`. Registros antigos, de chave numérica, passam para a nova quando o bloco é aberto, quebrado ou retomado; sem dono certo, continuam gravados.

## Limites da rede

Pacote de até 64 KiB; 200 por segundo, com folga de 2000 (`INPUT` conta um quinto), e quem passa disso é desconectado. Giro acima de 100.000 rad é ignorado e a inclinação fica entre ±π/2. No Criativo, soltar itens tem saldo de 74 seguidos e depois um por segundo; sem saldo, o gesto é recusado e o item fica onde estava. Ao fechar a Janela com o Inventário cheio e ao morrer, os itens caem sempre. Valores sem fonte.
