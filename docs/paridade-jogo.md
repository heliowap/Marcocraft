# Paridade: sensação de jogo (Java 1.21) e toque (Bedrock)

Referência consultada em minecraft.wiki em 2026-12-29. A wiki descreve a versão atual do jogo, que pode ser posterior à 1.21. "Atual" vem da leitura do código em `ff0c850`; nada foi executado em navegador. Caminhos relativos a `packages/`.

Abreviações de fonte: `W:` = `https://minecraft.wiki/w/`.

Estado: `pendente`, `equivalente` ou `diferença intencional` (só o que o pedido manda preservar).

## 5. Sensação de jogo

### Movimento e câmera

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-01 | Velocidade ao andar | 4,317 m/s | W:Walking#Speed | `shared/constants.ts` `WALK_SPEED` 4.317; `client/player.ts:move` | — | equivalente |
| S-02 | Velocidade ao correr | 5,612 m/s | W:Sprinting#Usage | cliente `SPEED.sprint` 5.6; `server.ts:moveSpeed` 5.612 | — | equivalente |
| S-03 | Atalho de correr | Tecla de correr ou duplo toque em W; janela padrão de 7 ticks | W:Sprinting#Activating; W:Options#Controls | `Input` aceita duplo toque na tecla de avançar em 7 ticks; Ctrl+W continua reservado pelo navegador | P0 | parcial |
| S-04 | Condições para correr | Fome ≥ 7; só para a frente; termina ao bater em bloco (> 8°), atacar ou comer | W:Sprinting#Usage | `stepPlayer` verifica fome, direção e postura; falta interrupção por colisão, ataque e comida | P1 | parcial |
| S-05 | Velocidade ao agachar | ~1,3 m/s | W:Sneaking#Effects | cliente 1.3; servidor 1.31 | — | equivalente |
| S-06 | Altura ao agachar | Olho desce 0,35; hitbox 1,5 | W:Sneaking#Effects | `stepPlayer` reduz a caixa e só permite levantar com espaço; falta pose remota | P1 | parcial |
| S-07 | Proteção de borda ao agachar | Não cai de desníveis > 0,6 | W:Sneaking#Effects | `physics.ts:moveAxis` bloqueia a saída do apoio | — | equivalente |
| S-08 | Altura do pulo | 1,2522 bloco; impulso 0,42 bloco/tick | W:Jumping#Jump height; W:Attribute#Jump Strength | `stepPlayer` a 20 Hz nos dois lados, com impulso de Blocária (8,8 blocos/s) | P1 | parcial |
| S-09 | Corrida com pulo | Média de 7,127 m/s | W:Sprinting#Usage | Sem impulso no pulo (`stepBody`, aceleração aérea 0.12); máximo 5,612 | P1 | pendente |
| S-10 | Subida de degraus | `step_height` 0,6; auto-pulo desligado por padrão | W:Attribute#Step Height; W:Options#Controls | `stepBody(autoStep)` sobe 1 bloco com câmera suave (`player.ts:advanceCamera`) | — | diferença intencional |
| S-11 | Voo: alternar | Toque duplo no pulo (criativo) | W:Flying#Controls | `main.ts:frame`, janela de 280 ms | — | equivalente |
| S-12 | Voo: desligar ao pousar | No criativo, o voo desliga ao descer até uma superfície | W:Flying#Controls | `stepPlayer` desliga ao pousar descendo, exceto em Montaria | P1 | equivalente |
| S-13 | Voo: velocidade | ~10,92 m/s; 21,6 correndo | W:Flying#Speed | `stepPlayer` usa 10,89/21,6 nos dois lados | P1 | equivalente |
| S-14 | Voo: inércia | Atrito como no gelo; desliza alguns blocos ao parar | W:Flying#Speed | Aceleração 0.12/tick no ar; subida e descida ±6 m/s | P2 | pendente |
| S-15 | Nado na superfície | 2,20 blocos/s parado; agachar afunda mais rápido | W:Swimming#Usage | `stepPlayer` usa 2,4 nos dois lados; agachar não altera a velocidade vertical | P2 | parcial |
| S-16 | Nado com corrida | 3,918 m/s, pose horizontal de 0,6 de altura, passa em vão de 1 | W:Swimming#Sprint-swimming | Não existe | P1 | pendente |
| S-17 | Lentidão na lava | 0,784 m/s | W:Walking#Speed | `move`/`moveSpeed` só reduzem em água; na lava anda a 4,317 | P1 | pendente |
| S-18 | Areia de alma | 2,508 m/s | W:Walking#Speed | `areia_alma` usa `slipperiness` 0.6 (só atrasa a aceleração), sem redução de velocidade | P2 | pendente |
| S-19 | Escada de mão | 3,00 m/s na horizontal; descida ~3 blocos/s | W:Walking#Speed; W:Player#Climbing | `stepBody`: sobe 2.2, desce 1.5, horizontal 4,317 | P2 | pendente |
| S-20 | Mesma física no cliente e no servidor | Movimento consistente, sem puxões | sem fonte (requisito do jogo) | Constantes duplicadas em `player.ts:SPEED` e `server.ts:moveSpeed`; cliente integra por quadro e servidor por tick | P2 | pendente |
| S-21 | FOV padrão | 70° vertical ("Normal") | W:Options#Video Settings | `main.ts:settings.fov` 75 | P2 | pendente |
| S-22 | FOV ao correr | Alarga um pouco; multiplicador: sem fonte. Há opção "Efeitos de FOV" (100%) | W:Sprinting; W:Options#Accessibility Settings | `player.ts:tick` soma +12° enquanto Ctrl está apertado, mesmo parado; sem opção | P1 | pendente |
| S-23 | FOV ao voar | +10%; maior ainda correndo | W:Flying#Controls | Nenhum (`fovKick` zera em voo) | P1 | pendente |
| S-24 | FOV ao puxar arco | Aproxima levemente; multiplicador: sem fonte | W:Bow#Attacking | O jogo não tem arco para o jogador | P2 | pendente |
| S-25 | Balanço de câmera | "View Bobbing" ligado por padrão e desligável; fórmula: sem fonte | W:Options#Accessibility Settings | `player.ts:visualEyeY` soma ±0,05 só na vertical e **desloca a mira**; a fase congela ao parar (olho fica fora do lugar); sem opção | P1 | pendente |
| S-26 | Inclinação ao levar dano | A tela inclina na direção da origem; opção "Damage Tilt" 100% | W:Health#Health bar; W:Damage#Effects | Só véu vermelho de 150 ms (`ui.ts:damageFlash`) | P1 | pendente |
| S-27 | F5: ciclo | 1ª → 3ª de costas → 3ª de frente | W:First-person view#Usage | `main.ts:frame` `camMode` 0..2 | — | equivalente |
| S-28 | F5: distância e colisão | 4 blocos, encurtada por blocos | W:First-person view#Usage | `player.ts:cameraPos` `maxD` 4 com raycast | — | equivalente |
| S-29 | F5: o próprio personagem | Aparece na tela | W:First-person view#Usage | Não é desenhado: `main.ts:onEntitySpawn` ignora `myId`; só há `rider` quando montado | P0 | pendente |
| S-30 | F5: câmera frontal | Olha de frente para o jogador em qualquer inclinação | W:First-person view#Usage | `main.ts:frame` soma π ao yaw sem inverter o pitch; o jogador sai do centro ao olhar para cima ou baixo | P1 | pendente |
| S-31 | Montarias e captura | Próprias do jogo | — | `main.ts:applyMount`, `server.ts:interactEntity` | — | diferença intencional |

### Mão, item e mira

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-32 | Mão em 1ª pessoa | Mão sempre visível à direita | W:Heads-up display#Hand | Não existe | P1 | pendente |
| S-33 | Item na mão | O item selecionado substitui a mão; animação de troca | W:Heads-up display#Hand | Não existe em 1ª pessoa; `entities.ts:heldAnchor` nunca é preenchido (outros jogadores sem item) | P1 | pendente |
| S-34 | Balanço do braço | Balança ao bater, minerar, colocar e usar; duração: sem fonte | W:Breaking#Basics of breaking | `player.swing` é calculado e nunca desenhado; remotos só balançam ao andar | P1 | pendente |
| S-35 | Rachaduras | 10 estágios proporcionais ao progresso | W:Breaking#Basics of breaking (contagem de 10: sem fonte no texto) | `server.ts:tickDig` envia 0..9; `renderer.ts:setCrack` gera a textura; só uma rachadura visível por vez | — | equivalente |
| S-36 | Contorno: forma | Segue a forma do bloco (tocha, flor, porta, escada, cama) | W:Breaking#Basics of breaking; forma por bloco: sem fonte | `renderer.ts:selectBox` é sempre cubo 1,002 | P1 | pendente |
| S-37 | Contorno: cor e espessura | Arame escuro; valores exatos: sem fonte | W:Breaking#Basics of breaking | Preto, opacidade 0,7, linha de 1 px | P2 | pendente |
| S-38 | Alcance de bloco | Sobrevivência 4,5; criativo 5,2 na wiki (o pedido cita 5) | W:Breaking#Reach | `REACH_DISTANCE` 5 nos dois; mineração, colocação e uso de item medem dos olhos à caixa, inclusive em lajes. `useBlock` mantém a validação anterior | P1 | parcial |
| S-39 | Alcance de entidade | 3; no criativo 5 segurando um item | W:Melee attack#Attack range; W:Attribute#Entity Interaction Range | Servidor mede dos olhos à superfície da caixa; mantém o Alcance de Blocária (5). Falta integrar a mira do cliente | P1 | parcial |
| S-40 | Alvo de entidade | A hitbox de cada criatura | W:Melee attack#Attack range | `rayAABB` e `entityAABB` compartilhadas com projéteis; falta ligar `main.ts` | P1 | parcial |

### Partículas e sons

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-41 | Partículas de quebra | Pedaços com a textura do bloco | W:Particles (Block or item particles) | `renderer.ts:spawnParticles` cria cor aleatória por hash (servidor manda id, cliente manda tile: cores diferentes); duplicadas (8 do servidor + 12 do cliente) | P1 | pendente |
| S-42 | Partículas ao minerar | Saem da face batida | W:Particles (Block or item particles); ritmo: sem fonte | `handleInteraction`: 30% por quadro, no centro do bloco (ficam escondidas dentro dele) | P2 | pendente |
| S-43 | Partículas de corrida | Nos pés, só ao correr, com textura do bloco | W:Sprinting#Usage | Aparecem também andando (50% por passo) | P2 | pendente |
| S-44 | Partículas de crítico | Emissor próprio no alvo | W:Particles (critical_hit_emitter) | Não existe | P1 | pendente |
| S-45 | Partículas de varredura | Rajada `sweep_attack` | W:Particles (sweep_attack) | Não existe | P2 | pendente |
| S-46 | Partículas ao comer | Pedaços do item | W:Particles (breaking_item_icon) | Não existe | P2 | pendente |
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
| S-54 | Tempo base | dureza × 1,5 s se pode colher, × 5 se não, ÷ velocidade, arredondado para cima em ticks. Pedra: 7,5 s à mão, 1,15 s com picareta de madeira; terra 0,75 s | W:Breaking#Mining efficiency | `mining` arredonda para cima e acumula progresso por tick. Mantém dureza em segundos de Blocária, sem multiplicador por colheita | P1 | parcial |
| S-55 | Velocidade por material | mão 1, madeira 2, pedra 4, ferro 6, diamante 8; tesoura 2 (lã 5, folhas 15); espada 1,5 | W:Breaking#Mining efficiency | `items.ts:TIER_SPEED` 1,2,4,6,9; sem bônus de espada/tesoura por bloco | P2 | pendente |
| S-56 | "Pode colher" | Ferramenta e nível mínimos para obter o drop | W:Breaking#Basics of breaking | `mining` retorna `harvest` a partir do catálogo | — | equivalente |
| S-57 | Penalidade na água | ×5 com a cabeça submersa | W:Breaking#Mining efficiency | `mining` recebe submersão na altura dos olhos | P1 | equivalente |
| S-58 | Penalidade no ar | ×5 sem pés no chão (25× flutuando) | W:Breaking#Mining efficiency | `mining` acumula as duas penalidades | P1 | equivalente |
| S-59 | Atraso entre blocos | 6 ticks, salvo quebra instantânea | W:Breaking#Instant breaking | `tickDig` aguarda 6 ticks após quebra não instantânea | P1 | equivalente |
| S-60 | Quebra no criativo | Instantânea, com intervalo entre blocos ao segurar (valor exato: sem fonte); espada não quebra | W:Breaking#Instant breaking | Servidor bloqueia espadas e limita a uma quebra em 4 ticks (sem fonte, por analogia com S-75); cliente ainda envia por quadro | P0 | parcial |
| S-61 | Progresso reinicia | Ao soltar ou mudar de bloco | W:Breaking#Basics of breaking | `handleInteraction`/`stopDig` | — | equivalente |
| S-62 | Desgaste em bloco instantâneo | Não gasta durabilidade | W:Breaking#Best tools | `tickDig` gasta 1 em qualquer bloco | P2 | pendente |

### Combate

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-63 | Carga de ataque | 20 ÷ velocidade de ataque (mão 5 ticks, espada 12, picareta 16, machado 20–25); indicador sob a mira | W:Melee attack#Attack cooldown | `attackStrength`: Lâmina de Maré 8 e Malho de Brasa 19 (catálogo próprio, sem fonte externa); demais 5. Falta indicador | P1 | parcial |
| S-64 | Dano por carga | base × (0,2 + 0,8p²) | W:Melee attack#Attack cooldown | `meleeAttack` calcula o dano antes da armadura | P1 | equivalente |
| S-65 | Dano por arma | Ver tabela auxiliar | W:Melee attack#Attack damage | `items.ts:TIER_DMG` | P1 | pendente |
| S-66 | Crítico | +50% caindo, carga ≥ 84,8%, sem correr, fora de água/escada | W:Melee attack#Critical hit | Não existe | P1 | pendente |
| S-67 | Varredura | Espada, no chão, sem correr, carga ≥ 84,8%: 1 PV nos vizinhos | W:Melee attack#Sweep attack | Não existe | P2 | pendente |
| S-68 | Recuo em criaturas | Empurrão na direção do olhar, vertical até 0,4 bloco/tick; correndo soma e encerra a corrida | W:Melee attack#Attack knockback; W:Knockback (mechanic)#Sprint-knockback attack | Impulso de Blocária após a IA: 6 horizontal e 3 vertical em blocos/s, sem bônus de corrida | P2 | parcial |
| S-69 | Recuo no jogador | Dano de criaturas/jogadores empurra o alvo | W:Damage#Effects | `knockback` aplica o impulso de Blocária também ao jogador | P1 | equivalente |
| S-70 | Invulnerabilidade | 10 ticks, alvo vermelho | W:Damage#Immunity | `receiveHit` desconta o maior golpe anterior por 10 ticks em combate; efeito visual pendente | P1 | parcial |
| S-71 | Vermelho no alvo | 10 ticks (0,5 s) | W:Damage#Immunity | `entities.ts:update` `hurtFlash` −0,05 por quadro (varia com o fps) | P2 | pendente |
| S-72 | Desgaste da arma | Golpe que acerta gasta durabilidade | W:Durability (Weapons with durability take damage from attacks) | `attackEntity` gasta uma unidade em Sobrevivência quando o golpe causa dano | P1 | equivalente |

### Comer, usar e sobrevivência

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| S-73 | Tempo de comer | 32 ticks segurando usar, com animação e lentidão | W:Food#Consumption time; W:Sprinting#Usage | Servidor conta 32 ticks desde `USE_ITEM`. Falta cliente emitir `USE_STOP` ao soltar, animar e aplicar lentidão | P1 | parcial |
| S-74 | Comer no criativo | Não gasta o item | sem fonte | `useItem` gasta em qualquer modo | P2 | pendente |
| S-75 | Repetição do botão direito | Segurar repete colocar/usar; intervalo de 4 ticks citado no pedido, sem fonte | sem fonte | `USE_REPEAT_TICKS` disponível; falta repetição em `handleInteraction` | P1 | parcial |
| S-76 | Regeneração | Fome ≥ 18: 1 PV a cada 80 ticks; fome 20 com saturação: 1 PV a cada 10 ticks, gastando saturação | W:Hunger#Natural regeneration; W:Hunger#Saturation boost | `tickSurvival`: 1 PV a cada 40 ticks, −0,6 saturação; a fome nunca cai por curar | P1 | pendente |
| S-77 | Exaustão | 4,0 = 1 saturação/fome. Pulo 0,05; pulo correndo 0,2; corrida 0,1/m; ataque e dano 0,1; mineração 0,005; regeneração consome | W:Hunger#Exhaustion | Só corrida: 0,1 de saturação por segundo | P1 | pendente |
| S-78 | Inanição | 1 PV/80 ticks; para em 10 PV (fácil) ou 1 PV (normal) | W:Hunger#Starvation | 1 PV/40 ticks até morrer | P1 | pendente |
| S-79 | Sinais na HUD | Fome treme com saturação 0; corações tremem com ≤ 4 PV; piscam 1 s ao levar dano | W:Hunger#Saturation; W:Health#Health bar | `ui.ts:updateStats` estático | P2 | pendente |
| S-80 | Aviso de dano | Som, piscar dos corações e inclinação; sem mensagem no chat | W:Damage#Effects | `main.ts:onDamage` escreve "−N PV · causa" no chat | P2 | pendente |
| S-81 | Dano de queda | `floor(distância − 3)` | W:Damage#Fall damage | `server.ts:tickPlayer` | — | equivalente |
| S-82 | Armadura contra queda e afins | Armadura não reduz queda; inanição ignora armadura | W:Armor#Enchantments; W:Hunger#Starvation | Queda, fome e afogamento ignoram armadura | P1 | equivalente |
| S-83 | Dano de afogamento | 2 PV por segundo, a partir de 1 s após o ar acabar | W:Damage#Drowning | `stepBreathing` reinicia a contagem ao respirar | P0 | equivalente |
| S-84 | Bolhas | 10 bolhas enquanto submerso ou recuperando (ar 300 ticks = 15 s) | W:Damage#Drowning; W:Heads-up display#Status bars | `PLAYER_STATE.oxygen` em pontos de 0 a 20 (2 por bolha); 20 só com a reserva cheia | P0 | equivalente |
| S-85 | Recuperação do ar | 1 bolha a cada 4 ticks | W:Oxygen (texto "1 bubble every 0.2 seconds") | +4 ticks de ar por tick (≈1 bolha a cada 7,5 ticks) | P2 | pendente |
| S-86 | Estalo de bolha | Som a cada bolha, cada vez mais agudo | W:Damage#Drowning | Um estalo por bolha perdida (2 pontos de oxigênio), dez alturas crescentes | P2 | equivalente |
| S-87 | Soltar item | Q solta 1; Ctrl+Q a pilha; segurar Q solta em série | W:Controls#Configurable controls | `main.ts:frame`; `input.ts` ignora repetição, e Ctrl+Q usa só Ctrl esquerdo | P2 | pendente |

## 6. Toque

Medidas de botões: imagem da wiki `Customize Touch Controls (Bedrock).png` (2400×1080, ligada em W:Heads-up display#Mobile controller), em % da altura H e da largura W da tela. São de uma tela só; a escala do Bedrock é configurável.

| ID | Item | Original (com números) | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| M-01 | Esquemas | Joystick + tocar para interagir; joystick + mira; D-pad (com opção de controles separados) | W:Controls#Touch | Dois esquemas, pela preferência `touchScheme`: joystick + tocar (padrão) e joystick + mira. D-pad não existe; a tela da opção é da frente telas | P2 | parcial |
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
| M-19 | Soltar item pela hotbar | Segurar o slot ~2 s (a wiki marca "verificar") solta a pilha | W:Controls#Touch (Drop item) | Não existe | P1 | pendente |
| M-20 | Soltar pelo inventário | Tocar na pilha e depois fora da janela | W:Controls#Touch (Drop item) | `ui.ts` fecha o inventário ao tocar fora; o toque não tem nenhum meio de soltar | P1 | pendente |
| M-21 | Dividir pilha | Toque longo abre barra com a quantidade; arrastar ajusta; tocar em slot vazio move | W:Controls#Touch (Split stack) | Sem toque longo; `slotEl` só divide com botão direito do mouse | P1 | pendente |
| M-22 | Distribuir e juntar | Arrastar por slots divide igualmente; toque duplo junta | W:Controls#Touch | Não existe | P2 | pendente |
| M-23 | Pausa e chat | Fileira de botões no topo (perspectiva opcional, pausa, chat, emotes) | W:Controls#Touch; W:Heads-up display#Mobile controller | Pausa, chat (e Registrar no Aurora) no centro do topo; sem emotes, o jogo não os tem | P2 | equivalente |
| M-24 | Botão de perspectiva | Opcional; alterna as três câmeras | W:Controls#Touch | Botão opcional (`perspectiveButton`), desligado por padrão | P2 | equivalente |
| M-25 | HUD Pocket | Vida e armadura num canto superior, fome e bolhas no outro | W:Heads-up display#Status bars | Vida e armadura no canto superior esquerdo, fome e bolhas no direito (CSS em `touch.css`) | P1 | equivalente |
| M-26 | Personalizar controles | Posição, tamanho e opacidade; escolha do modo | W:Controls#Touch | Preferências `touchScheme`, `touchSize`, `touchOpacity`; sem tela (frente telas) e sem mover botões | P2 | parcial |
| M-27 | Alcance no toque | 6 (sobrevivência), 12 (criativo) | W:Breaking#Reach | 5; o servidor é quem valida o alcance (frente regras) | P2 | pendente |
| M-28 | Mochila no toque | Interface Pocket com armadura, grade e boneco; livro de receitas; detalhes da disposição: sem fonte | W:Creative inventory#Bedrock Edition | `ui.ts:renderInvScreen`: painel rolável, sem boneco, botão "Detalhes" próprio | P2 | pendente |
| M-29 | Criativo no toque | Abas Construção, Equipamento, Itens, Natureza, na lateral na interface Pocket; alternância com o inventário de sobrevivência | W:Creative inventory#Bedrock Edition | Abas de texto Blocos, Natureza, Ferramentas, Comida, Redstone, Mobs, Todos | P2 | pendente |
| M-30 | Menus no toque | Toque seleciona, arraste rola, teclado do aparelho em campos | W:Menu screen#Description | `ui.ts` CSS `pointer: coarse` | — | equivalente |
| M-31 | Tela inicial e pausa Bedrock | Primeira entrada oferece o modo de toque; disposição dos botões: sem fonte | W:Title screen#Quick world creation | Menu próprio; pausa com troca de modo e Pokédex (preservar) | P2 | pendente |
| M-32 | Subir degraus | Auto-pulo próprio do jogo | — | `stepBody(autoStep)` | — | diferença intencional |
| M-33 | Botão "Registrar" | Próprio do tema | — | `touch.ts` | — | diferença intencional |

## Tabela auxiliar: blocos

Dureza e velocidade: W:Module:Hardness values e W:Breaking. Ferramenta: infobox de cada página (W:Stone, W:Dirt etc.). "nível" = `minTier` (0 mão, 1 madeira, 2 pedra, 3 ferro, 4 cristalita ≈ diamante). Diferenças marcadas com ≠.

| Bloco (`shared/blocks.ts`) | Atual: dureza, ferramenta, nível | Equivalente: dureza, ferramenta para drop/rapidez | Veredito |
|---|---|---|---|
| pedra | 1,5 pick 1 | Stone 1,5, picareta de madeira | igual |
| terra / grama | 0,5 / 0,6 shovel | Dirt 0,5 / Grass Block 0,6, pá | igual |
| areia, cascalho, argila | 0,5 / 0,6 / 0,6 shovel | idem | igual |
| grama_nevada | 0,6 shovel | Grass Block 0,6 | igual |
| neve | 0,2 shovel 0 | Snow Block 0,2, exige pá | ≠ nível (dropa à mão) |
| gelo | 0,5 pick | Ice 0,5 | igual |
| rocha-mae | −1 | Bedrock −1 | igual |
| troncos, tábuas (3 madeiras) | 2 axe | 2, machado | igual |
| folhas (3) | 0,2 none | Leaves 0,2, tesoura/enxada/espada aceleram | ≠ ferramenta |
| pedregulho, pedra_musgosa | 2 pick 1 | 2, picareta | igual |
| tijolos_pedra | 2 pick 1 | Stone Bricks 1,5 | ≠ dureza |
| minerio_carvao | 3 pick 1 | Coal Ore 3, madeira | igual |
| minerio_cobre / ferro | 3 pick 2 | 3, pedra | igual |
| minerio_ouro | 3 pick 3 | 3, ferro | igual |
| minerio_cristalita | 4 pick 3 | Diamond Ore 3, ferro | ≠ dureza |
| bloco_ferro | 5 pick 2 | Block of Iron 5, pedra | igual |
| bloco_ouro | 5 pick 3 | Block of Gold 3, ferro | ≠ dureza |
| bloco_cobre | 5 pick 2 | Block of Copper 3, pedra | ≠ dureza |
| bloco_carvao | 5 pick 1 | Block of Coal 5, madeira | igual |
| bloco_cristalita | 5 pick 3 | Block of Diamond 5, ferro | igual (emite luz: próprio) |
| vidro | 0,3 | Glass 0,3 | igual |
| tocha, flores, capim, cana, mudas, trigo | 0 | 0 | igual |
| cacto | 0,4 | Cactus 0,4 | igual |
| pedralume | 3 pick 1 | próprio; o análogo Glowstone é 0,3 sem ferramenta | sem equivalente direto |
| terra_arada (2) | 0,6 shovel | Farmland 0,6, pá | igual |
| mesa_trabalho, bau | 2,5 axe | 2,5, machado | igual |
| fornalha (2) | 3,5 pick 1 | Furnace 3,5, madeira | igual |
| cama | 0,2 | Bed 0,2 | igual |
| porta (4 estados) | 3 axe | Oak Door 3 | igual |
| escada_mao | 0,4 axe | Ladder 0,4, machado | igual |
| cerca | 2 axe | Fence 2 | igual |
| obsidiana | 15 pick 3 | Obsidian 50, diamante | ≠ dureza e nível |
| netherrocha | 0,4 pick 0 | Netherrack 0,4, exige picareta | ≠ nível |
| areia_alma | 0,5 shovel, cai | Soul Sand 0,5, pá, não cai | dureza igual; ≠ queda |
| pedraluz | 0,3 | Glowstone 0,3 | igual |
| portal | −1 | Nether Portal −1 | igual |
| bloco_fibra | 0,8 shears | Wool 0,8, tesoura | igual |
| estante | 1,5 axe | Bookshelf 1,5, machado | igual |
| abobruma | 1 axe | Pumpkin 1, machado | igual |
| água, lava | −1 | líquidos não podem ser mirados (W:Breaking#Best tools) | igual |

## Tabela auxiliar: armas e ferramentas

Dano em PV (inclui o 1 base) e golpes por segundo: W:Melee attack#Attack damage e #Attack cooldown. Atual: `items.ts:TIER_DMG`, espada +3; velocidade de ataque não existe (ilimitada). Cristalita comparada a diamante.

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

Multiplicadores de FOV (correr, arco); fórmula do balanço de câmera; duração da animação do braço; cor e espessura do contorno; contagem de 10 rachaduras no texto da wiki; intervalo de 4 ticks do botão direito; intervalo de quebra no criativo; consumo de comida no criativo; ritmo de passos e de partículas de mineração; ícone de três pontos; posição central dos botões de pausa/chat; disposição exata da mochila, do título e da pausa no Bedrock.
