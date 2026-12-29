# Regras compartilhadas de Blocária

Importe de `@blocaria/shared`. O servidor aplica os efeitos. Os cálculos não escrevem no estado recebido. Os identificadores S e H apontam para as fontes e o estado de cada regra em [jogabilidade](paridade-jogo.md) e [HUD](paridade.md). Os valores próprios vêm do catálogo e da física de Blocária, sem fonte externa.

## Passo do jogador

- `stepPlayer(body, { keys, yaw, hunger, creative?, mounted? }, getBlock)` avança um tick e devolve `{ body, sprinting, sneaking }`. `PLAYER_KEYS` define a máscara de teclas. A posição é em blocos, com Y nos pés; velocidades em blocos/s; `yaw` em radianos. `flying` e `noClip` já devem refletir o Modo de jogo. Quem está em Montaria tem `mounted` e `flying` verdadeiros.
- Antes do passo, carregue o terreno até `playerTerrainRadius(body)` blocos em X e Z. O cliente adia a previsão se faltar um trecho. A Montaria continua sob controle exclusivo do servidor.
- `ClientPlayer.tick(dt)` recebe segundos e acumula passos a `TICK_RATE` (20 Hz). `advanceCamera(dt)` mantém o amortecimento de degraus por quadro. Para a origem da mira use `visualX`, `visualEyeY`, `visualZ`. A interpolação entre passos cobre X/Z; em Y a suavização trata degraus e correções. S-03, S-04, S-06, S-08, S-12, S-13, H-13.

## Mira e mineração

- `entityAABB({ x, y, z, width, height }, margin?)` usa a base central e dimensões em blocos. Use os tamanhos da Espécie ou `playerAABB` para jogadores. `distanceToBox(x,y,z,box)` mede a menor distância à caixa. S-38 a S-40.
- `rayAABB(x,y,z,dx,dy,dz,box,limit)` devolve o primeiro parâmetro entre zero e `limit`, ou `Infinity` se não atingir. Com direção unitária o resultado é em blocos. Na mira, limite pelo bloco mais próximo e pelo Alcance. Nos projéteis a direção é o deslocamento do passo e o limite é 1.
- `mining(blockId,itemId,{ onGround, submerged, creative? },previous = 0)` avança um tick. `submerged` diz se os olhos estão na água. Passe o `progress` anterior, fração de 0 a 1, apenas para o mesmo bloco. `ticks` é o tempo total nas condições atuais, `Infinity` indica quebra proibida. `stage` corresponde ao byte 0–9 de `S2C.DIG_PROGRESS`. `harvest` permite soltar o item e `delay` informa o intervalo em ticks. S-54 a S-60.

## Combate

- `attackStrength(ticks,itemId)` devolve a fração de Carga de ataque em [0,1]. Conte ticks desde o último golpe ou troca de item. O primeiro item começa carregado. Lâmina de Maré e Malho de Brasa usam 8 e 19 ticks, respectivamente. Demais itens usam 5. O Intervalo de disparo do Propulsor de Centelhas é independente.
- `meleeAttack(ticks,itemId)` devolve `damage` em PV antes da armadura e `wear`, que só se aplica ao causar dano em Sobrevivência. `receiveHit(previous,tick,damage)` recebe o tick absoluto e devolve `damage` adicional e `window` para o próximo golpe. O golpe maior não prolonga a janela de dez ticks. `knockback(target,from)` devolve um impulso em blocos/s. S-63, S-64, S-68 a S-72.

## Uso e sobrevivência

- `C2S.USE_ITEM` inicia o consumo. Reenviar durante o uso da mesma Pilha não reinicia o relógio. Envie `C2S.USE_STOP` (`0x14`, sem dados) ao soltar, perder o foco ou abrir uma Janela. Clientes antigos consomem após o prazo mesmo que soltem antes. `eatFood(itemId,elapsed,hunger,saturation)` devolve `null` antes de `EAT_TICKS` (32) ou se não puder comer; no sucesso retorna fome e saturação em pontos. `USE_REPEAT_TICKS` vale 4 (sem fonte, definido no pedido). S-73 e S-75.
- `stepBreathing({ oxygen, drowningTicks }, submerged)` recebe e devolve os contadores em ticks e retorna `damage` em PV. `oxygenForHud(ticks)` converte a reserva interna de 300 ticks para `PLAYER_STATE.oxygen` (`u16`, 0–20 pontos). Com 20, oculte a barra; abaixo disso, acenda `ceil(oxygen / 2)` das dez bolhas. Não converta o pacote de novo. S-83, S-84, H-16, H-17.
- `xpForLevel(level)` dá o custo em pontos do nível atual para o próximo. `gainXp(level,xp,amount)` retorna `{ level, xp }`, com a sobra no nível. A fração da barra é `xp / xpForLevel(level)`. A curva de Blocária e a representação salva foram mantidas. `S2C.XP` envia dois `u16` na ordem XP, nível, inclusive ao morrer. H-19, H-21.
