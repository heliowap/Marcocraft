# Paridade: sensação de jogo (Java 1.21) e toque (Bedrock)

Referência consultada em minecraft.wiki em 2026-12-29. A wiki descreve a versão atual do jogo, que pode ser posterior à 1.21. "Atual" vem da leitura do código em `ff0c850`; nada foi executado em navegador. Caminhos relativos a `packages/`.

Abreviações de fonte: `W:` = `https://minecraft.wiki/w/`.

Estado: `pendente`, `equivalente` ou `diferença intencional` (só o que o pedido manda preservar).

## 5. Sensação de jogo

### Movimento e câmera

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-01 | Velocidade ao andar | 4,317 m/s | W:Walking#Speed | `stepPlayer`: 4,317 m/s medido em `tests/movement.test.ts` | — | equivalente |
| S-02 | Velocidade ao correr | 5,612 m/s | W:Sprinting#Usage | `stepPlayer`: 5,612 m/s nos dois lados | — | equivalente |
| S-03 | Atalho de correr | Tecla de correr ou duplo toque em W; janela padrão de 7 ticks | W:Sprinting#Activating; W:Options#Controls | Duplo toque na tecla de avançar em 7 ticks, ou a tecla de correr. No navegador, Ctrl+W fecha a aba e a página não pode impedir; por isso o padrão é o duplo toque, e a tecla de correr pode ser trocada em Controles | P0 | diferença intencional |
| S-04 | Condições para correr | Fome ≥ 7; só para a frente; termina ao bater em bloco (> 8°), atacar ou comer | W:Sprinting#Usage | `stepPlayer` exige fome, direção e postura e para ao bater a mais de 8°, ao comer e ao rastejar. O golpe com recuo gasta a corrida e encerra o duplo toque (`ClientPlayer.attack`) | P1 | equivalente |
| S-05 | Velocidade ao agachar | ~1,3 m/s | W:Sneaking#Effects | cliente 1.3; servidor 1.31 | — | equivalente |
| S-06 | Altura ao agachar | Olho desce 0,35; hitbox 1,5 | W:Sneaking#Effects | `stepPlayer` reduz a caixa e só permite levantar com espaço. A câmera desce em alguns ticks; a pose aparece nos outros e em F5 | P1 | equivalente |
| S-07 | Proteção de borda ao agachar | Não cai de desníveis > 0,6 | W:Sneaking#Effects | `physics.ts:moveAxis` bloqueia a saída do apoio | — | equivalente |
| S-08 | Altura do pulo | 1,2522 bloco; impulso 0,42 bloco/tick | W:Jumping#Jump height; W:Attribute#Jump Strength | `stepPlayer`: 0,42 bloco/tick e 1,2522 bloco | P1 | equivalente |
| S-09 | Corrida com pulo | Média de 7,127 m/s | W:Sprinting#Usage | Média medida de 7,136 m/s, 0,1% acima da wiki | P1 | equivalente |
| S-10 | Subida de degraus | `step_height` 0,6; auto-pulo desligado por padrão | W:Attribute#Step Height; W:Options#Controls | `stepBody(autoStep)` sobe 1 bloco com câmera suave (`player.ts:advanceCamera`) | — | diferença intencional |
| S-11 | Voo: alternar | Toque duplo no pulo (criativo) | W:Flying#Controls | `main.ts:frame`, janela de 280 ms | — | equivalente |
| S-12 | Voo: desligar ao pousar | No criativo, o voo desliga ao descer até uma superfície | W:Flying#Controls | `stepPlayer` desliga ao pousar descendo, exceto em Montaria | P1 | equivalente |
| S-13 | Voo: velocidade | ~10,92 m/s; 21,6 correndo | W:Flying#Speed | `stepPlayer` usa 10,92/21,6 nos dois lados | P1 | equivalente |
| S-14 | Voo: inércia | Atrito como no gelo; desliza alguns blocos ao parar | W:Flying#Speed | Atrito 0,91 por tick, como no ar; ao soltar desliza cerca de 6 blocos. Impulso vertical sem fonte | P2 | equivalente |
| S-15 | Nado na superfície | 2,20 blocos/s parado; agachar afunda mais rápido | W:Swimming#Usage | 1,96 submerso; agachar afunda mais rápido; na superfície, com pulo, 2,33 blocos/s contra 2,20 da wiki. A diferença de 6% vem da oscilação na linha d'água; igualar pediria uma regra só para esse caso | P2 | diferença intencional |
| S-16 | Nado com corrida | 3,918 m/s, pose horizontal de 0,6 de altura, passa em vão de 1 | W:Swimming#Sprint-swimming | `stepPlayer`: 3,92 m/s, caixa de 0,6 e olho em 0,4. `player-body.ts` deita o corpo, com braçadas e pernas (ritmo sem fonte), nos outros (`ENTITY_DELTA.flags` bit 4) e em F5; vale também para rastejar | P1 | equivalente |
| S-17 | Lentidão na lava | 0,784 m/s | W:Walking#Speed | 0,784 m/s, sem corrida; cada tick em lava reduz a queda à metade | P1 | equivalente |
| S-18 | Areia de alma | 2,508 m/s | W:Walking#Speed | `slowFactor` 0,4: 2,508 m/s; o bloco deixou de cair | P2 | equivalente |
| S-19 | Escada de mão | 3,00 m/s na horizontal; descida ~3 blocos/s | W:Walking#Speed; W:Player#Climbing | Sobe 2,35, desce no máximo 3,00 e anda de lado a 3,00 blocos/s; agachar segura | P2 | equivalente |
| S-20 | Mesma física no cliente e no servidor | Movimento consistente, sem puxões | sem fonte (requisito do jogo) | Uma só função, `stepPlayer`, a 20 Hz nos dois lados; constantes em `shared/constants.ts` | P2 | equivalente |
| S-21 | FOV padrão | 70° vertical ("Normal") | W:Options#Video Settings | `settings.ts` 70, de 30 a 110 | P2 | equivalente |
| S-22 | FOV ao correr | Alarga um pouco; multiplicador: sem fonte. Há opção "Efeitos de FOV" (100%) | W:Sprinting; W:Options#Accessibility Settings | `view-effects.ts`: 1,15 com a corrida confirmada pelo passo (valor sem fonte), transição de metade da distância por tick; opção `fovEffects` | P1 | equivalente |
| S-23 | FOV ao voar | +10%; maior ainda correndo | W:Flying#Controls | `view-effects.ts`: 1,1, que multiplica o da corrida | P1 | equivalente |
| S-24 | FOV ao puxar arco | Aproxima levemente; multiplicador: sem fonte | W:Bow#Attacking | O jogo não tem arco para o jogador; o Propulsor dispara na hora, sem puxada | P2 | diferença intencional |
| S-25 | Balanço de câmera | "View Bobbing" ligado por padrão e desligável; fórmula: sem fonte | W:Options#Accessibility Settings | `view-effects.ts`, por distância percorrida; a mira não se desloca; opção `viewBobbing`. A mão usa o mesmo balanço. Fórmula sem fonte | P1 | equivalente |
| S-26 | Inclinação ao levar dano | A tela inclina na direção da origem; opção "Damage Tilt" 100% | W:Health#Health bar; W:Damage#Effects | `S2C.DAMAGE` leva o ângulo do agressor; sem agressor repete o último lado. 14° por 10 ticks (sem fonte); opção `damageTilt` | P1 | equivalente |
| S-27 | F5: ciclo | 1ª → 3ª de costas → 3ª de frente | W:First-person view#Usage | `main.ts:frame` `camMode` 0..2 | — | equivalente |
| S-28 | F5: distância e colisão | 4 blocos, encurtada por blocos | W:First-person view#Usage | `camera.ts:cameraDistance`: 4 blocos, nove raios, forma real dos blocos; vidro não encurta | — | equivalente |
| S-29 | F5: o próprio personagem | Aparece na tela | W:First-person view#Usage | `self-view.ts` desenha o corpo com `player-body.ts`, o mesmo dos outros jogadores | P0 | equivalente |
| S-30 | F5: câmera frontal | Olha de frente para o jogador em qualquer inclinação | W:First-person view#Usage | `player.ts:cameraPos` gira meia volta e inverte a inclinação | P1 | equivalente |
| S-31 | Montarias e captura | Próprias do jogo | — | `main.ts:applyMount`, `server.ts:interactEntity` | — | diferença intencional |

### Mão, item e mira

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-32 | Mão em 1ª pessoa | Mão sempre visível à direita | W:Heads-up display#Hand | `hand.ts`: braço com a aparência do jogador, em cena própria com FOV 70. Some com F1, morto e no Espectador | P1 | equivalente |
| S-33 | Item na mão | O item selecionado substitui a mão; animação de troca | W:Heads-up display#Hand | `hand.ts` e `item-model.ts`: blocos em 3D, demais itens com 1/16 de espessura, troca pela altura da mão. `S2C.HELD_ITEM` mostra o item dos outros. Mão secundária em S-89 | P1 | equivalente |
| S-89 | Item na mão secundária | Aparece do lado oposto ao da principal; vazia, a mão não aparece | W:Heads-up display#Hand; W:Dual wield#Usage; pose exata: sem fonte | `hand.ts`, em primeira pessoa, e `player-body.ts`, em F5 e nos outros: a pose da mão principal espelhada (`item-model.ts:otherHand`). Vai no fim de `S2C.HELD_ITEM` e `ENTITY_SPAWN` | P1 | equivalente |
| S-90 | Item solto no chão | Bloco a 1/4 da escala e item plano a 1/2, com espessura; 1, 2, 3, 4 ou 5 cópias para 1, 2–16, 17–32, 33–48 e 49+; sobe e desce entre 0,0625 e 0,2625 bloco em π s e gira 1 rad/s, com fase própria | W:Item (entity)#Appearance | `dropped-item.ts`, com os mesmos números. As cópias formam uma malha por item e tamanho, e a luz tem 24 passos por unidade: geometria e material são de todos. O espalhamento é fixo por item, e não sorteado a cada um. Recolher parte da pilha atualiza as cópias | P1 | equivalente |
| S-91 | Olhar das criaturas | A cabeça acompanha o jogador próximo | sem fonte (alcance, ângulos e ritmo) | `gaze.ts`: até 8 blocos, 63° para cada lado e 40° para cima ou para baixo, aos poucos; parada, vira também o corpo. Quem foge e o Lambari olham em frente. Chifres, orelhas, focinho e bico giram com a cabeça (`MobDef.head`) | P2 | equivalente |
| S-92 | Frente das criaturas aladas | Voam de frente, com ou sem cavaleiro | sem fonte (requisito do jogo) | O servidor manda o giro da montaria na convenção das criaturas, e o cliente desenha todas do mesmo jeito | P1 | equivalente |
| S-93 | Fuga da criatura passiva | Ferida, corre em direções aleatórias por alguns segundos, 25% mais rápida; a domesticada não reage ao dono | W:Mob#Behavior; W:Cow#Behavior (velocidade marcada como não verificada); W:Wolf#Behavior; duração exata: sem fonte | `entities.ts`, estado `flee`: 100 ticks a contar do último golpe, 1,25 da velocidade, novo rumo a cada 5 blocos ou 40 ticks. Vale para golpe ou disparo de jogador e de criatura | P1 | equivalente |
| S-94 | Neutras revidam | Atacam quem as feriu; o grupo próximo reage junto (lobos em 33×21×33, piglins zumbis em 67×22×67 ou mais, com novo chamado a cada 4–6 s), salvo morte no primeiro golpe. Com o alvo fora de alcance ou de vista, perdoam em 20–55 s; perdoam quem morre; o lobo nunca ataca o dono | W:Wolf#Behavior; W:Zombified Piglin#Hostility; W:Polar Bear#Behavior; prazo de lobos e ursos: sem fonte | `entities.ts:foeOf` e `rally`: Luvar como lobo, Porção como piglin zumbi, alcance 35, perdão em 20–40 s para as três (sem os 15 s extras de quem está perto mas escondido). O Gelurso reage sozinho: no urso polar o grupo depende de filhote, e ele não se reproduz. No Pacífico não reagem ao jogador; no Java reagem sem causar dano | P1 | diferença intencional |
| S-88 | Ícone de cada ferramenta | Desenho próprio por ferramenta e material | sem fonte (requisito do jogo) | `items.ts:TOOL_TILES`: 20 tiles seguidos. Antes os tiles se sobrepunham, e 14 das 20 mostravam outro item (a Espada de Cristalita, o Peitoral de Ferro) | P1 | equivalente |
| S-34 | Balanço do braço | Balança ao bater, minerar, colocar e usar; duração: sem fonte | W:Breaking#Basics of breaking | `body-motion.ts:ArmSwing`, 6 ticks; `C2S.SWING` e o contador `anim` levam o golpe aos outros | P1 | equivalente |
| S-35 | Rachaduras | 10 estágios proporcionais ao progresso | W:Breaking#Basics of breaking (contagem de 10: sem fonte no texto) | `target-overlay.ts`: 10 estágios cumulativos, na forma do bloco, em vários blocos ao mesmo tempo | — | equivalente |
| S-36 | Contorno: forma | Segue a forma do bloco (tocha, flor, porta, escada, cama) | W:Breaking#Basics of breaking; forma por bloco: sem fonte | `block-look.ts:targetBoxes` serve à mira, ao contorno e à rachadura. Cama, cerca e escada de mão continuam com a forma que o jogo desenha | P1 | equivalente |
| S-37 | Contorno: cor e espessura | Arame escuro; valores exatos: sem fonte | W:Breaking#Basics of breaking | `target-overlay.ts`: preto a 40%, 2,5 px em 1920 de largura (sem fonte) | P2 | equivalente |
| S-38 | Alcance de bloco | Sobrevivência 4,5; criativo 5,2 na wiki (o pedido cita 5) | W:Breaking#Reach | `reach(criativo)`: 4,5 e 5, dos olhos à caixa, em mineração, colocação, item e `useBlock`; `ClientPlayer.rayHit` usa o mesmo limite | P1 | equivalente |
| S-39 | Alcance de entidade | 3; no criativo 5 segurando um item | W:Melee attack#Attack range; W:Attribute#Entity Interaction Range | `reach(criativo, item)`: 3, e 5 no Criativo com item, no servidor e na mira do cliente. A Pokébola captura a até 5 em qualquer Modo, regra própria do jogo | P1 | equivalente |
| S-40 | Alvo de entidade | A hitbox de cada criatura | W:Melee attack#Attack range | `interaction.ts:entityInSight` usa `rayAABB` com a caixa desenhada da Espécie | P1 | equivalente |

### Partículas e sons

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-41 | Partículas de quebra | Pedaços com a textura do bloco | W:Particles (Block or item particles) | `particles.ts:breakBlock`: recortes de 4×4 px do tile, 64 por bloco inteiro, uma vez por quebra | P1 | equivalente |
| S-42 | Partículas ao minerar | Saem da face batida | W:Particles (Block or item particles); ritmo: sem fonte | `particles.ts:chip`: um pedaço por tick, na face mirada | P2 | equivalente |
| S-43 | Partículas de corrida | Nos pés, só ao correr, com textura do bloco | W:Sprinting#Usage | `particles.ts:sprint`: um pedaço por tick, só correndo no chão, também nos outros jogadores | P2 | equivalente |
| S-44 | Partículas de crítico | Emissor próprio no alvo | W:Particles (critical_hit_emitter) | `particles.ts:critical`, com `HIT_EFFECT.crit`: 3 ticks de faíscas em volta do alvo | P1 | equivalente |
| S-45 | Partículas de varredura | Rajada `sweep_attack` | W:Particles (sweep_attack) | `particles.ts:sweep`, com `HIT_EFFECT.sweep`: arco de 2 blocos por 4 ticks, no alvo principal | P2 | equivalente |
| S-46 | Partículas ao comer | Pedaços do item | W:Particles (breaking_item_icon) | `particles.ts:crumbs`: 5 a cada 4 ticks e 16 no fim (sem fonte) | P2 | equivalente |
| S-47 | Sons posicionados | Audíveis perto do jogador, em geral até 16 blocos | W:Sound#Gameplay | `audio/mixer.ts`: ouvinte na posição e orientação da câmera por quadro; atenuação linear entre 2 e 16 blocos. Teste estéreo no Nether | P0 | equivalente |
| S-48 | Som de passo | Volume 0,15, tom 1,0; não toca para si ao agachar | W:Sound#Gameplay; template W:Template:Sound_table/Block/Stone/JE; W:Sneaking#Effects | Passo por distância horizontal (1,65 bloco, sem fonte), volume 0,15 e tom base 1; silencioso ao agachar | P2 | equivalente |
| S-49 | Som de mineração | "Block breaking": volume 0,25, tom 0,5, repetido enquanto bate | W:Template:Sound_table/Block/Stone/JE; W:Breaking#Basics of breaking | `interaction.ts`: batida por material com volume 0,25 e tom base 0,5, intervalo de 200 ms (sem fonte) | P1 | equivalente |
| S-50 | Som de quebrar e colocar | Uma vez, volume 1,0, tom 0,8 | W:Template:Sound_table/Block/Stone/JE | Quebra e colocação só pelo servidor, volume 1 e tom base 0,8. Removido também o segundo dano local | P2 | equivalente |
| S-51 | Variação de tom | Sons repetidos variam o tom (várias tabelas usam 0,8–1,2); por evento: sem fonte para blocos | W:Block (tabelas de som) | Cada efeito varia o tom em até ±2,7% (escolha própria, sem fonte) | P2 | equivalente |
| S-52 | Som de queda | "Falling on block": volume 0,5, tom 0,75 | W:Template:Sound_table/Block/Stone/JE | Ao pousar, volume 0,5 e tom base 0,75 por material | P2 | equivalente |
| S-53 | Sons próprios por evento | Coleta, ferramentas, criaturas com som distinto | W:Sound | Catálogo sintetizado por evento, material e Espécie, com teste dos nomes emitidos pelo servidor. Ver [áudio](audio.md) | P2 | equivalente |

### Mineração

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-54 | Tempo base | dureza × 1,5 s se pode colher, × 5 se não, ÷ velocidade, arredondado para cima em ticks. Pedra: 7,5 s à mão, 1,15 s com picareta de madeira; terra 0,75 s | W:Breaking#Mining efficiency | `mining`: dureza × 1,5 ou × 5, arredondado para cima em ticks; dureza do Java em todo bloco com equivalente e por analogia nos Acabamentos | P1 | equivalente |
| S-55 | Velocidade por material | mão 1, madeira 2, pedra 4, ferro 6, diamante 8; tesoura 2 (lã 5, folhas 15); espada 1,5 | W:Breaking#Mining efficiency | `digSpeed` 2, 4, 6 e 8; `toolSpeeds` para tesoura (folhas 15, lã 5) e espada (folhas e abóbora 1,5) | P2 | equivalente |
| S-56 | "Pode colher" | Ferramenta e nível mínimos para obter o drop | W:Breaking#Basics of breaking | `mining` retorna `harvest` a partir do catálogo | — | equivalente |
| S-57 | Penalidade na água | ×5 com a cabeça submersa | W:Breaking#Mining efficiency | `mining` recebe submersão na altura dos olhos | P1 | equivalente |
| S-58 | Penalidade no ar | ×5 sem pés no chão (25× flutuando) | W:Breaking#Mining efficiency | `mining` acumula as duas penalidades | P1 | equivalente |
| S-59 | Atraso entre blocos | 6 ticks, salvo quebra instantânea | W:Breaking#Instant breaking | `tickDig` aguarda 6 ticks após quebra não instantânea | P1 | equivalente |
| S-60 | Quebra no criativo | Instantânea, com intervalo entre blocos ao segurar (valor exato: sem fonte); espada não quebra | W:Breaking#Instant breaking | O clique quebra na hora; segurando, o intervalo é o de `mining().delay` mais 1 tick; espada só golpeia | P0 | equivalente |
| S-61 | Progresso reinicia | Ao soltar ou mudar de bloco | W:Breaking#Basics of breaking | `handleInteraction`/`stopDig` | — | equivalente |
| S-62 | Desgaste em bloco instantâneo | Não gasta durabilidade | W:Breaking#Best tools | `mining` devolve `wear`: 0 em bloco instantâneo, 1 em ferramentas, 2 em espada | P2 | equivalente |

### Combate

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-63 | Carga de ataque | 20 ÷ velocidade de ataque (mão 5 ticks, espada 12, picareta 16, machado 20–25); indicador sob a mira | W:Melee attack#Attack cooldown | Ticks do Java por arma em `items.ts`; Lâmina de Maré 8 e Malho de Brasa 19 (próprios). Quebrar bloco zera a Carga. Indicador sob a mira em `ui/hud.ts` | P1 | equivalente |
| S-64 | Dano por carga | base × (0,2 + 0,8p²) | W:Melee attack#Attack cooldown | `meleeAttack` calcula o dano antes da armadura | P1 | equivalente |
| S-65 | Dano por arma | Ver tabela auxiliar | W:Melee attack#Attack damage | `items.ts:MELEE`, com os danos da tabela auxiliar | P1 | equivalente |
| S-66 | Crítico | +50% caindo, carga ≥ 84,8%, sem correr, fora de água/escada | W:Melee attack#Critical hit | `meleeAttack` devolve `crit`; partícula em S-44 e som `attack_crit` | P1 | equivalente |
| S-67 | Varredura | Espada, no chão, sem correr, carga ≥ 84,8%: 1 PV nos vizinhos | W:Melee attack#Sweep attack | 1 PV e recuo de 0,4 nos vizinhos; partícula em S-45 e som `attack_sweep` | P2 | equivalente |
| S-68 | Recuo em criaturas | Empurrão na direção do olhar, vertical até 0,4 bloco/tick; correndo soma e encerra a corrida | W:Melee attack#Attack knockback; W:Knockback (mechanic)#Sprint-knockback attack | 0,4 bloco/tick na direção do olhar, mais 0,5 correndo; o atacante fica com 60% da velocidade. Dura até a criatura pousar | P2 | equivalente |
| S-69 | Recuo no jogador | Dano de criaturas/jogadores empurra o alvo | W:Damage#Effects | `knockback` aplica o impulso de Blocária também ao jogador | P1 | equivalente |
| S-70 | Invulnerabilidade | 10 ticks, alvo vermelho | W:Damage#Immunity | `receiveHit` desconta o maior golpe anterior por 10 ticks; o alvo fica vermelho, inclusive jogadores | P1 | equivalente |
| S-71 | Vermelho no alvo | 10 ticks (0,5 s) | W:Damage#Immunity | `EntityView.hurt`: 10 ticks por tempo decorrido | P2 | equivalente |
| S-72 | Desgaste da arma | Golpe que acerta gasta durabilidade | W:Durability (Weapons with durability take damage from attacks) | Espada 1 por golpe, ferramentas 2, só em Sobrevivência e quando o golpe causa dano | P1 | equivalente |

### Comer, usar e sobrevivência

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-73 | Tempo de comer | 32 ticks segurando usar, com animação e lentidão | W:Food#Consumption time; W:Sprinting#Usage | 32 ticks, animação, migalhas e lentidão com um só relógio (`ClientPlayer.useTicks`); `USE_STOP` ao soltar, trocar de item, perder o foco ou abrir janela | P1 | equivalente |
| S-74 | Comer no criativo | Não gasta o item | sem fonte | Come de barriga cheia e não gasta | P2 | equivalente |
| S-75 | Repetição do botão direito | Segurar repete colocar/usar; intervalo de 4 ticks citado no pedido, sem fonte | sem fonte | `interaction.ts:useHeld` repete a cada 4 ticks com o mesmo item. Portas, alavancas, criaturas, captura e disparo pedem um clique por ação | P1 | equivalente |
| S-76 | Regeneração | Fome ≥ 18: 1 PV a cada 80 ticks; fome 20 com saturação: 1 PV a cada 10 ticks, gastando saturação | W:Hunger#Natural regeneration; W:Hunger#Saturation boost | `stepHunger`: 80 ticks com fome ≥ 18; 10 ticks com fome 20 e saturação | P1 | equivalente |
| S-77 | Exaustão | 4,0 = 1 saturação/fome. Pulo 0,05; pulo correndo 0,2; corrida 0,1/m; ataque e dano 0,1; mineração 0,005; regeneração consome | W:Hunger#Exhaustion | Exaustão por ação em `EXHAUSTION`; 4,0 custa um ponto | P1 | equivalente |
| S-78 | Inanição | 1 PV/80 ticks; para em 10 PV (fácil) ou 1 PV (normal) | W:Hunger#Starvation | 1 PV a cada 80 ticks; para em 10, 1 ou 0 PV conforme a dificuldade do servidor (padrão normal) | P1 | equivalente |
| S-79 | Sinais na HUD | Fome treme com saturação 0; corações tremem com ≤ 4 PV; piscam 1 s ao levar dano | W:Hunger#Saturation; W:Health#Health bar | `ui/hud-rules.ts`: `heartShake`, `foodShake`, `createHealthBlink` | P2 | equivalente |
| S-80 | Aviso de dano | Som, piscar dos corações e inclinação; sem mensagem no chat | W:Damage#Effects | Som `hurt`, corações piscando e inclinação da câmera (`view-effects.ts:tilt`, opção `damageTilt`); sem mensagem no chat nem tela vermelha | P2 | equivalente |
| S-81 | Dano de queda | `floor(distância − 3)` | W:Damage#Fall damage | `server.ts:tickPlayer` | — | equivalente |
| S-82 | Armadura contra queda e afins | Armadura não reduz queda; inanição ignora armadura | W:Armor#Enchantments; W:Hunger#Starvation | Queda, fome e afogamento ignoram armadura | P1 | equivalente |
| S-83 | Dano de afogamento | 2 PV por segundo, a partir de 1 s após o ar acabar | W:Damage#Drowning | `stepBreathing` reinicia a contagem ao respirar | P0 | equivalente |
| S-84 | Bolhas | 10 bolhas enquanto submerso ou recuperando (ar 300 ticks = 15 s) | W:Damage#Drowning; W:Heads-up display#Status bars | `PLAYER_STATE.oxygen` em pontos de 0 a 20 (2 por bolha); 20 só com a reserva cheia | P0 | equivalente |
| S-85 | Recuperação do ar | 1 bolha a cada 4 ticks | W:Oxygen (texto "1 bubble every 0.2 seconds") | `stepBreathing` devolve 7,5 ticks de ar por tick: uma bolha a cada 4 | P2 | equivalente |
| S-86 | Estalo de bolha | Som a cada bolha, cada vez mais agudo | W:Damage#Drowning | Um estalo por bolha perdida (2 pontos de oxigênio), dez alturas crescentes | P2 | equivalente |
| S-87 | Soltar item | Q solta 1; Ctrl+Q a pilha; segurar Q solta em série | W:Controls#Configurable controls | Segurar a tecla repete no ritmo do teclado; o servidor recusa morto e Espectador. Aceita os dois Ctrl | P2 | equivalente |
| S-95 | Ciclo do dia | 0 amanhecer, 6000 meio-dia, 12000 pôr do sol, 18000 meia-noite; luz do céu 15 até 12040, 4 de 13670 a 22331; cama de 12542 a 23459; hostis a céu aberto de 13188 a 22812 | W:Daylight cycle | `shared/math.ts`: mesmos horários e fórmula do sol. Antes o céu contava desde a meia-noite e o servidor desde o amanhecer: dormir acordava à meia-noite. Hora gravada convertida uma vez (`db.ts`, `schema` 2). Chuva não antecipa a cama; brilho mínimo da noite 0,12: sem fonte | P1 | equivalente |

## 6. Toque

Medidas de botões: imagem da wiki `Customize Touch Controls (Bedrock).png` (2400×1080, ligada em W:Heads-up display#Mobile controller), em % da altura H e da largura W da tela. São de uma tela só; a escala do Bedrock é configurável.

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| M-01 | Esquemas | Joystick + tocar para interagir; joystick + mira; D-pad (com opção de controles separados) | W:Controls#Touch | Dois esquemas, em Opções > Toque: joystick + tocar (padrão) e joystick + mira. Sem D-pad: o joystick cobre as mesmas direções | P2 | diferença intencional |
| M-02 | Toque curto em bloco | Coloca no ponto tocado | W:Controls#Touch (Place Block) | Toque curto coloca no ponto tocado (`interaction.ts:tap`) | P0 | equivalente |
| M-03 | Onde tocar | Sem controles separados, age no ponto tocado | W:Controls#Touch | O raio sai do ponto do dedo em qualquer parte da cena | P1 | equivalente |
| M-04 | Toque curto para usar | Toca no bloco para usar (porta, baú); o bloco tem prioridade sobre o item | W:Controls#Touch (Use Block) | Toque curto usa o bloco (porta, baú), que tem prioridade sobre o item | P1 | equivalente |
| M-05 | Toque curto em criatura | Ataca ou interage; regra exata: sem fonte | W:Controls#Touch | Ataca a criatura sob o dedo; toque longo interage | — | equivalente |
| M-06 | Toque longo para minerar | Segurar no bloco quebra | W:Controls#Touch (Break Block) | Segurar 400 ms parado minera o bloco sob o dedo (tempo: sem fonte) | P1 | equivalente |
| M-07 | Anel de progresso | Indicador de 24 lados no toque | W:Controls#Touch (Break Block) | Anel de 24 lados no ponto do dedo, preenchido pelo progresso do servidor; 92 px (sem fonte) | P1 | equivalente |
| M-08 | Mira no modo tocar | Só com arma de longo alcance ou luneta | W:Heads-up display#Crosshair | No esquema de tocar, mira só com arma de longo alcance; não há luneta no jogo | P2 | equivalente |
| M-09 | Joystick: tamanho e posição | Base 33% H, botão central 16% H (49% da base); borda esquerda 7,5% W; base termina a 28,5% H do rodapé | imagem citada | Base quadrada 33% e botão 16% do lado menor, esquerda 7,5% W; base a 28,5% do rodapé (mínimo 114 px). Teto de 149 px em tablet (sem fonte) | P2 | equivalente |
| M-10 | Botão de pular | Quadrado de 13,7% H, com ícone, a 4,5% W da direita e 33% H do topo | imagem citada; W:Controls#Touch | Quadrado de 13,7% (44–62 px) com ícone próprio, 4,5% W da direita, topo a 33% em paisagem | P1 | equivalente |
| M-11 | Agachar | Toque duplo alterna; ícone muda | W:Sneaking#Controls; W:Controls#Touch | Segurar agacha; toque duplo (7 ticks) trava e destrava, com ícone próprio | P1 | equivalente |
| M-12 | Correr | Empurrar o joystick para cima (opção) ou botão de correr; no D-pad, toque duplo à frente | W:Controls#Touch | Joystick até a borda para a frente corre; com `joystickSprint` desligado, botão de correr que liga e desliga | P0 | equivalente |
| M-13 | Voar | Toque duplo no pulo; botões subir/descer; toque duplo neles encerra o voo | W:Controls#Touch | Toque duplo no pulo voa; botões subir/descer; toque duplo em qualquer um encerra | P2 | equivalente |
| M-14 | Nadar | Botões subir/descer na água | W:Controls#Touch | Na água os botões viram Subir/Descer com setas; afundar depende da física (S-15) | P2 | equivalente |
| M-15 | Botões de ataque e interação | Só no modo joystick + mira | W:Controls#Touch | Só no esquema joystick + mira (posição: sem fonte) | P2 | equivalente |
| M-16 | Ação contextual | Botão acima da hotbar quando há ação (Montar, Desmontar, Ordenhar, Tosquiar) | W:Controls#Touch (Interact button) | Montar/Sair (R) e Capturar, Ordenhar, Tosquiar, Alimentar, Domesticar acima da barra rápida, só quando há o que fazer; o cliente não sabe se a criatura já foi tosquiada | P2 | equivalente |
| M-17 | Botão do inventário | Botão extra junto à hotbar (três pontos, conforme o pedido; o ícone não está na fonte) | W:Heads-up display#Hotbar | Botão de três pontos à direita da barra rápida | P1 | equivalente |
| M-18 | Selecionar na hotbar | Toque no slot | W:Heads-up display#Hotbar | `ui.ts:renderHotbar` | — | equivalente |
| M-19 | Soltar item pela hotbar | Segurar o slot ~2 s (a wiki marca "verificar") solta a pilha | W:Controls#Touch (Drop item) | Segurar o slot 2 s solta a pilha (`ui/slot.ts`) | P1 | equivalente |
| M-20 | Soltar pelo inventário | Tocar na pilha e depois fora da janela | W:Controls#Touch (Drop item) | Com a pilha no Cursor, tocar fora do painel a solta; a Janela só fecha no botão | P1 | equivalente |
| M-21 | Dividir pilha | Toque longo abre barra com a quantidade; arrastar ajusta; tocar em slot vazio move | W:Controls#Touch (Split stack) | Toque longo de 450 ms (sem fonte) abre a barra; arrastar ajusta e soltar leva ao Cursor | P1 | equivalente |
| M-22 | Distribuir e juntar | Arrastar por slots divide igualmente; toque duplo junta | W:Controls#Touch | Arrastar distribui com prévia; toque duplo junta | P2 | equivalente |
| M-23 | Pausa e chat | Fileira de botões no topo (perspectiva opcional, pausa, chat, emotes) | W:Controls#Touch; W:Heads-up display#Mobile controller | Pausa, chat (e Registrar no Aurora) no centro do topo; sem emotes, o jogo não os tem | P2 | equivalente |
| M-24 | Botão de perspectiva | Opcional; alterna as três câmeras | W:Controls#Touch | Botão opcional (`perspectiveButton`), desligado por padrão | P2 | equivalente |
| M-25 | HUD Pocket | Vida e armadura num canto superior, fome e bolhas no outro | W:Heads-up display#Status bars | Vida e armadura no canto superior esquerdo, fome e bolhas no direito (CSS em `touch.css`) | P1 | equivalente |
| M-26 | Personalizar controles | Posição, tamanho e opacidade; escolha do modo | W:Controls#Touch | Opções > Toque ajusta esquema, tamanho, opacidade, correr e perspectiva. Não move botões: a posição já se adapta à tela e às margens seguras | P2 | diferença intencional |
| M-27 | Alcance no toque | 6 (sobrevivência), 12 (criativo) | W:Breaking#Reach | `reach(criativo, item, toque)`: 6 e 12, só para blocos. O cliente avisa por `SET_SETTINGS` e o servidor valida | P2 | equivalente |
| M-28 | Mochila no toque | Interface Pocket com armadura, grade e boneco; livro de receitas; detalhes da disposição: sem fonte | W:Creative inventory#Bedrock Edition | Tela inteira com livro, grade, Mochila e Barra rápida; ao fechar o livro aparecem armadura e boneco. Alvos de pelo menos 44 px | P2 | equivalente |
| M-29 | Criativo no toque | Abas Construção, Equipamento, Itens, Natureza, na lateral na interface Pocket; alternância com o inventário de sobrevivência | W:Creative inventory#Bedrock Edition | Abas do Bedrock na lateral quando deitado e em cima quando em pé, mais Busca e Inventário; um toque equipa | P2 | equivalente |
| M-30 | Menus no toque | Toque seleciona, arraste rola, teclado do aparelho em campos | W:Menu screen#Description | `ui.ts` CSS `pointer: coarse` | — | equivalente |
| M-31 | Tela inicial e pausa Bedrock | Primeira entrada oferece o modo de toque; disposição dos botões: sem fonte | W:Title screen#Quick world creation | As mesmas telas do desktop, com botões de toque, troca de modo e Pokédex. Um só conjunto de telas para os dois aparelhos | P2 | diferença intencional |
| M-32 | Subir degraus | Auto-pulo próprio do jogo | — | `stepBody(autoStep)` | — | diferença intencional |
| M-33 | Botão "Registrar" | Próprio do tema | — | `touch.ts` | — | diferença intencional |

## Tabela auxiliar: blocos

Dureza e velocidade: W:Module:Hardness values e W:Breaking. Ferramenta: infobox de cada página (W:Stone, W:Dirt etc.). "nível" = `minTier` (0 mão, 1 madeira, 2 pedra, 3 ferro, 4 cristalita ≈ diamante). Conferida em `tests/mining.test.ts`.

| Bloco (`shared/blocks.ts`) | Atual: dureza, ferramenta, nível | Equivalente: dureza, ferramenta para drop/rapidez | Veredito |
|---|---|---|---|
| pedra | 1,5 pick 1 | Stone 1,5, picareta de madeira | igual |
| terra / grama | 0,5 / 0,6 shovel | Dirt 0,5 / Grass Block 0,6, pá | igual |
| areia, cascalho, argila | 0,5 / 0,6 / 0,6 shovel | idem | igual |
| grama_nevada | 0,6 shovel | Grass Block 0,6 | igual |
| neve | 0,2 shovel 1 | Snow Block 0,2, exige pá | igual |
| gelo | 0,5 pick | Ice 0,5 | igual |
| rocha-mae | −1 | Bedrock −1 | igual |
| troncos, tábuas (3 madeiras) | 2 axe | 2, machado | igual |
| folhas (3) | 0,2 hoe; tesoura 15, espada 1,5 | Leaves 0,2, tesoura/enxada/espada aceleram | igual |
| pedregulho, pedra_musgosa | 2 pick 1 | 2, picareta | igual |
| tijolos_pedra | 1,5 pick 1 | Stone Bricks 1,5 | igual |
| minerio_carvao | 3 pick 1 | Coal Ore 3, madeira | igual |
| minerio_cobre / ferro | 3 pick 2 | 3, pedra | igual |
| minerio_ouro | 3 pick 3 | 3, ferro | igual |
| minerio_cristalita | 3 pick 3 | Diamond Ore 3, ferro | igual |
| bloco_ferro | 5 pick 2 | Block of Iron 5, pedra | igual |
| bloco_ouro | 3 pick 3 | Block of Gold 3, ferro | igual |
| bloco_cobre | 3 pick 2 | Block of Copper 3, pedra | igual |
| bloco_carvao | 5 pick 1 | Block of Coal 5, madeira | igual |
| bloco_cristalita | 5 pick 3 | Block of Diamond 5, ferro | igual (emite luz: próprio) |
| vidro | 0,3 | Glass 0,3 | igual |
| tocha, flores, capim, cana, mudas, trigo | 0 | 0 | igual |
| cacto | 0,4 | Cactus 0,4 | igual |
| pedralume | 3 pick 1 | próprio; o análogo Glowstone é 0,3 sem ferramenta | próprio: solta pó como um minério e usa a dureza dos minérios |
| terra_arada (2) | 0,6 shovel | Farmland 0,6, pá | igual |
| mesa_trabalho, bau | 2,5 axe | 2,5, machado | igual |
| fornalha (2) | 3,5 pick 1 | Furnace 3,5, madeira | igual |
| cama | 0,2 | Bed 0,2 | igual |
| porta (4 estados) | 3 axe | Oak Door 3 | igual |
| escada_mao | 0,4 axe | Ladder 0,4, machado | igual |
| cerca | 2 axe | Fence 2 | igual |
| obsidiana | 50 pick 4 | Obsidian 50, diamante | igual |
| netherrocha | 0,4 pick 1 | Netherrack 0,4, exige picareta | igual |
| areia_alma | 0,5 shovel, não cai | Soul Sand 0,5, pá, não cai | igual |
| pedraluz | 0,3 | Glowstone 0,3 | igual |
| portal | −1 | Nether Portal −1 | igual |
| bloco_fibra | 0,8 shears | Wool 0,8, tesoura | igual |
| estante | 1,5 axe | Bookshelf 1,5, machado | igual |
| abobruma | 1 axe | Pumpkin 1, machado | igual |
| laje e escada de madeira / pedra | 2 axe / 2 pick 1 | Oak Slab 2, machado / Cobblestone Slab 2, picareta | igual |
| interruptor, lâmpada, condutor | 0,5 / 0,3 / 3 pick 2 | próprios; como Lever, Redstone Lamp e Block of Copper | analogia |
| Acabamentos (636) | `blockCatalog.ts` cita o bloco copiado em cada família | próprios | analogia |
| água, lava | −1 | líquidos não podem ser mirados (W:Breaking#Best tools) | igual |

## Tabela auxiliar: armas e ferramentas

Dano em PV (inclui o 1 base) e golpes por segundo: W:Melee attack#Attack damage e #Attack cooldown. Os valores do Java estão em `items.ts:MELEE`; a tabela guarda o que havia antes ("atual → Java"). Cristalita comparada a diamante.

Equipamentos próprios, por analogia com a ferramenta de mesmo tipo e nível: Picareta de Veio 3 PV e 16 ticks; Machado de Cunha 9 e 22; Pá de Fenda 3,5 e 20. Lâmina de Maré (6 PV, 8 ticks) e Malho de Brasa (10 PV, 19 ticks) têm carga definida pelo jogo.

| Item | Madeira atual → Java (vel.) | Pedra | Ferro | Cristalita/Diamante |
|---|---|---|---|---|
| Espada | 5 → 4 (1,6) | 6 → 5 (1,6) | 7 → 6 (1,6) | 9 → 7 (1,6) |
| Machado | 2 → 7 (0,8) | 3 → 9 (0,8) | 4 → 9 (0,9) | 6 → 9 (1,0) |
| Picareta | 2 → 2 (1,2) | 3 → 3 (1,2) | 4 → 4 (1,2) | 6 → 5 (1,2) |
| Pá | 2 → 2,5 (1,0) | 3 → 3,5 (1,0) | 4 → 4,5 (1,0) | 6 → 5,5 (1,0) |
| Enxada | 2 → 1 (1,0) | 3 → 1 (2,0) | 4 → 1 (3,0) | 6 → 1 (4,0) |
| Mão | 1 → 1 (4,0) | | | |
| Tesoura, isqueiro | 1 → 1 (outros itens) | | | |
| Arco | o jogo não tem | | | |

## Sem fonte

Multiplicadores de FOV (correr, arco); fórmula do balanço de câmera; duração da animação do braço; cor e espessura do contorno; contagem de 10 rachaduras no texto da wiki; intervalo de 4 ticks do botão direito; intervalo de quebra no criativo; consumo de comida no criativo; ritmo de passos e de partículas de mineração; ícone de três pontos; posição central dos botões de pausa/chat; disposição exata da mochila, do título e da pausa no Bedrock; redução do comando ao usar item (20%); impulso vertical do voo; altura do olho nadando (0,4).
