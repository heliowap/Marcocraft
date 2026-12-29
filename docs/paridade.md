# Paridade com o Minecraft Java 1.21

## Como ler

Uma linha por comportamento verificável. «Atual» aponta arquivo:função do código na base `ff0c850`, verificado por leitura (nada foi executado). Medidas em **px de GUI**; tempos em ticks (20 ticks = 1 s).

**Fonte padrão:** [minecraft.wiki](https://minecraft.wiki), consultado em 29/12/2026. A wiki descreve a versão mais recente do Java, que pode diferir da 1.21; onde a diferença for conhecida, vale a 1.21. «sem fonte» marca o que não foi encontrado; o número que acompanha essa marca é só indicação e precisa de confirmação.

| Chave | Página | Chave | Página |
|---|---|---|---|
| HUD | https://minecraft.wiki/w/Heads-up_display | TIT | https://minecraft.wiki/w/Title_screen |
| INV | https://minecraft.wiki/w/Inventory | PAU | https://minecraft.wiki/w/Pause_screen |
| CTL | https://minecraft.wiki/w/Controls | DEA | https://minecraft.wiki/w/Death_screen |
| OPT | https://minecraft.wiki/w/Options | LOA | https://minecraft.wiki/w/Loading_screen |
| CHT | https://minecraft.wiki/w/Chat | PLY | https://minecraft.wiki/w/Multiplayer#Player_list |
| DBG | https://minecraft.wiki/w/Debug_screen | CRE | https://minecraft.wiki/w/Creative_inventory |
| REC | https://minecraft.wiki/w/Recipe_book | FUR | https://minecraft.wiki/w/Furnace |
| CHS | https://minecraft.wiki/w/Chest | TTP | https://minecraft.wiki/w/Tooltip |
| HUN | https://minecraft.wiki/w/Hunger | HEA | https://minecraft.wiki/w/Health |
| DRO | https://minecraft.wiki/w/Drowning | XP | https://minecraft.wiki/w/Experience |
| ARM | https://minecraft.wiki/w/Armor | MEL | https://minecraft.wiki/w/Melee_attack |
| DUR | https://minecraft.wiki/w/Durability | ITE | https://minecraft.wiki/w/Item_(entity) |
| DMG | https://minecraft.wiki/w/Damage | CRA | https://minecraft.wiki/w/Crafting |

**Imagens medidas** (arquivos `https://minecraft.wiki/w/File:<nome>`; nenhuma entra no repositório):

| Imagem | Pixels | Escala usada |
|---|---|---|
| `Inventory.png`, `Furnace_GUI.png`, `Crafting_Table_GUI.png` | 352×332 | 2 |
| `Chest_GUI.png` | 352×334 | 2 |
| `Crafting_Recipe_Book_(inventory).png` | 1428×664 | 4 |
| `Creative tab inventory gui.png` | 256×256 (painel 195×136) | 1 |
| `HUD_example.png` | 1920×1080 | 4 (tela 480×270) |
| `HUD.png` | 364×50 | 2 |
| `Java_Edition_26.4.1.png` (menu inicial), `1.9_death_screen.png` | 854×480 | 2 (tela 427×240) |
| `Java_Edition_Multiplayer_Pause_Menu.png` | 1920×1080 | 4 (tela 480×270) |
| `Tooltip_item_JE.png` | 280×143 | ≈8 |

**Gravidade:** P0 impede ou engana o jogador (inclui perda de item); P1 diferença evidente para quem conhece o Minecraft; P2 acabamento.

**Estado:** `pendente`, `servidor pronto` (o servidor já aceita e valida; falta o cliente), `parcial` (o que falta está em «Atual»), `diferença intencional` (motivo em «Atual») ou `equivalente`.

## 1. Telas

| ID | Item | Original | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| T-01 | Escala e fonte de telas, HUD e recipientes | Escala inteira automática (a maior disponível); fonte pixelada própria, corpo 8 px, sombra de 1 px | OPT#Video Settings (GUI Scale); corpo e sombra: sem fonte | `ui/scale.ts` escolhe a maior escala inteira que caiba, ou a das Opções; `ui/widgets.css` mede tudo em `--g`; fonte Marcocraft de 8 px com sombra de 1 px | P1 | equivalente |
| T-02 | Menu inicial: botões | Coluna centrada de botões 200×20, passo 24 (y=108, 132, 156 em tela de 240); «Opções...» e «Sair» 98×20 em y=204 | `Java_Edition_26.4.1.png` | `ui/screens.ts:showMainMenu`: mesmas medidas e posições. No lugar de «Um jogador» e «Multijogador» há «Entrar no jogo» (nome e servidor guardados) e «Multijogador...» (nome e endereço), porque todo mundo do Marcocraft fica em um servidor; «Realms» deu lugar ao Tema e, no Aurora, a linha seguinte é a Pokédex. «Tela cheia» ocupa o lugar de «Sair», que não existe em uma página | P1 | diferença intencional |
| T-03 | Menu inicial: acesso a Opções | Botão «Opções...» no menu inicial | TIT#Java Edition | `ui/screens.ts:showMainMenu`: «Opções...» em y=204 | P1 | equivalente |
| T-04 | Menu inicial: fundo, logotipo e rodapé | Panorama ao fundo, logotipo no topo, versão no canto inferior esquerdo (usar arte própria) | TIT; `Java_Edition_26.4.1.png` | `panorama.ts`: terreno gerado no aparelho, com câmera girando; logotipo próprio 256×44 em y=30, frase amarela pulsando, versão no canto esquerdo e nome e servidor no direito | P2 | equivalente |
| T-05 | Carregamento do mundo | Tela própria com progresso dos chunks iniciais até o mundo estar pronto | LOA#Java Edition | `main.ts:loadTerrain` e `ui/screens.ts:showLoading`: mapa de chunks e porcentagem até os 3×3 chunks em volta do jogador terem malha. Sem nada novo por 10 s (sem fonte), entra se houver chão sob o jogador; sem ele, mostra o erro com «Reconectar» e «Voltar ao início» | P1 | equivalente |
| T-06 | Conexão: cancelar | Botão para cancelar enquanto conecta | LOA#Bedrock Edition; Java: sem fonte | `ui/screens.ts:showConnecting`: «Cancelar» ou Esc fecha a conexão e volta ao início; o carregamento também pode ser cancelado | P1 | equivalente |
| T-07 | Pausa: layout e ordem | Título em y≈40; «Voltar ao jogo» 204×20 em y=76; pares de 98×20 com vão de 8; passo 24; «Desconectar» por último | `Java_Edition_Multiplayer_Pause_Menu.png`; PAU#Java Edition | `ui/screens.ts:showPause`: mesmas medidas. Os pares de Conquistas e Estatísticas, que não existem no jogo, deram lugar à Pokédex (Aurora) e ao Modo de jogo; «Tela cheia» fica ao lado de «Opções...» | P1 | diferença intencional |
| T-08 | Pausa: Esc volta ao jogo | Esc na pausa fecha o menu | sem fonte (PAU só cita Esc para abrir) | `ui/screens.ts:showPause` | P1 | equivalente |
| T-09 | Opções: Esc volta um nível | Esc volta à tela anterior | sem fonte | `ui/options.ts`: Esc e «Concluído» voltam um nível, com o foco no botão que abriu a tela | P1 | equivalente |
| T-10 | Opções: subtelas | Principal com FOV e botões para Skin, Música e sons, Vídeo, Controles, Idioma, Chat, Recursos, Acessibilidade | OPT#Options | `ui/options.ts`: Música e sons, Vídeo, Controles, Chat, Acessibilidade e, em aparelho de toque, Toque. Skin, Recursos e Idioma não existem no jogo. Ao lado do campo de visão fica o Modo de jogo (na partida) ou o Tema (no início) | P1 | diferença intencional |
| T-11 | FOV | Padrão 70 («Normal»), máximo 110 («Quake Pro»); mínimo 30 | OPT#Options (FOV) | `settings.ts`: 30 a 110, padrão 70 | P2 | equivalente |
| T-12 | Vídeo: itens básicos | Distância de renderização, escala da GUI, tela cheia, brilho, iluminação suave, nuvens, partículas | OPT#Video Settings | `ui/options.ts:video`: todos os itens valem na hora. O brilho age na luz do terreno (`renderer.ts:setBrightness`), não na das criaturas | P1 | equivalente |
| T-13 | Vídeo: iluminação suave tem efeito | Liga/desliga a oclusão nos blocos | OPT#Video Settings (Smooth Lighting) | `renderer.ts:smoothLighting`: liga e desliga a oclusão dos cantos na hora | P0 | equivalente |
| T-14 | Vídeo: nuvens persistem | A escolha vale após reabrir | sem fonte | `main.ts` aplica `settings.clouds` ao abrir e a cada troca | P2 | equivalente |
| T-15 | Sons: volumes por categoria | Master, música, jukebox, clima, blocos, hostis, amigáveis, jogadores, ambiente, voz, interface; todos 100% | OPT#Music & Sounds | `ui/options.ts:sound`: um controle para cada chave `volume*`, aplicada na hora por `audio.ts`: geral, música, blocos, criaturas, jogadores, ambiente e interface. Jukebox e voz não existem no jogo; hostis e amigáveis dividem «Criaturas»; os padrões são os da mixagem própria, não 100% | P1 | diferença intencional |
| T-16 | Sons: volumes persistem | Guardados nas opções | OPT (introdução: options.txt) | `settings.ts` grava as chaves `volume*` e `audio.ts` as aplica | P1 | equivalente |
| T-17 | Controles: atribuição de teclas | Tela «Atribuição de teclas» com remapeamento | OPT#Controls (Key Binds) | `keybinds.ts` e `ui/options.ts:keys`: remapeamento, também com o ponteiro sobre um item na Janela; aviso de conflito, Esc deixa sem tecla, redefinir uma ou todas. Toda ação, inclusive atacar, usar e escolher bloco, aceita tecla ou botão do mouse (`Mouse0` a `Mouse4`); na Janela, esquerdo e direito são fixos | P1 | equivalente |
| T-18 | Controles: salto automático | Opção, padrão DESLIGADO (no toque vale o Bedrock) | OPT#Controls (Auto-Jump) | `physics.ts:stepBody`: o jogador sobe degraus de um bloco sem pular, sem opção. É decisão do projeto (S-10) | P1 | diferença intencional |
| T-19 | Mouse: sensibilidade e inverter Y | Sensibilidade em % (padrão 100%); inverter Y | OPT#Mouse Settings | `ui/options.ts:mouse`: 10% a 200%, padrão 100%; inverter Y | P2 | equivalente |
| T-20 | Idioma | Trocar o idioma traduz a interface | OPT#Language | Só há português. O botão, que não traduzia nada, foi retirado | P0 | diferença intencional |
| T-21 | Chat: configurações | Visibilidade, opacidade do texto (100%) e do fundo (50%), tamanho, largura 320, altura focado 180 e sem foco 90 | OPT#Chat Settings | `ui/options.ts:chat` controla as chaves que `ui/chat.ts` aplica (limites sem fonte). Sem «Só comandos», cores, links e atraso | P2 | equivalente |
| T-22 | Acessibilidade | Legendas, balanço da visão, efeitos de FOV, inclinação de dano, opacidade do fundo do texto | OPT#Accessibility Settings | `ui/options.ts:accessibility`: desfoque do fundo, fundo do texto, balanço da visão, efeitos de visão, tremor ao sofrer dano, giro do panorama e ocultar frases, todos com efeito na hora. `ui/captions.ts` e `audio/captions.ts`: legendas dos sons a até 16 blocos, desligadas por padrão, também em Música e sons; caixa preta acima do canto inferior direito, `<` ou `>` para o que está fora da tela e texto que perde o branco ([Closed captions](https://minecraft.wiki/w/Closed_captions#Usage)). Duração de 3 s, tom final e ângulo da seta: sem fonte. No toque ficam no alto, à direita | P2 | equivalente |
| T-23 | Morte: botões | «Renascer» e «Tela de título», 200×20 em y=132 e 156 | DEA#Player effects; `1.9_death_screen.png` | `ui/screens.ts:showDeath`: mesmas medidas, espera de 20 ticks e confirmação ao sair para o título | P1 | equivalente |
| T-24 | Morte: visual | Sem painel; mundo tingido de vermelho; título grande em y≈60, mensagem em y≈85, pontuação em y≈100 | DEA#Player effects; `1.9_death_screen.png` | `ui/screens.ts:showDeath`: véu vermelho sobre o mundo, título em escala dupla, frase e pontuação | P1 | equivalente |
| T-25 | Morte: mensagem | Frase completa com o nome («Fulano caiu de um lugar alto») | DEA#Player effects; texto pt-BR: sem fonte | `ui/death-message.ts` monta a frase com o nome a partir da causa enviada | P2 | equivalente |
| T-26 | Texto de jogador nas telas é literal | Nome e causa nunca são interpretados como marcação | sem fonte (requisito de segurança) | Telas e lista de jogadores usam `textContent`; tests/e2e-web/network-text.spec.ts | P0 | equivalente |
| T-27 | Chat: abrir, enviar, fechar | T abre; «/» abre com barra; Enter envia; Esc fecha; até 256 caracteres | CHT#Usage, #Commands; 256: sem fonte | `main.ts:frame`, `ui.ts:openChat` | P2 | equivalente |
| T-28 | Chat: histórico de enviados | Setas ↑/↓ repetem mensagens enviadas | CHT#Message history | `ui/chat.ts`, `chat-rules.ts:createHistory`: ↑/↓, rascunho preservado, 100 entradas | P1 | equivalente |
| T-29 | Chat: rolagem | Roda ou PageUp/PageDown; guarda 100 mensagens | CHT#Message history | `ui/chat.ts`: roda (7 linhas; 1 com Shift), PageUp/PageDown, 100 mensagens. Passos da roda e da página: sem fonte | P1 | equivalente |
| T-30 | Chat: completar com Tab | Tab completa comando e nome, com sugestões | CHT#Commands | `chat-rules.ts:completions`: comandos, argumentos e nomes; Tab e Shift+Tab percorrem a lista. Só aparece ao apertar Tab (sem sugestão automática) e não completa coordenadas | P2 | equivalente |
| T-31 | Chat: geometria e formato | Canto inferior esquerdo, largura 320, fundo por linha a 50%; mensagem `<Nome> texto` | OPT#Chat Settings; CHT#Communication | `ui/chat.css`: canto inferior esquerdo, 320 + 4 de cada lado, linhas de 9, fundo a 50% por linha, base a 40 (sem fonte); fala `<Nome> texto` como texto puro (`CHAT` leva nome e texto ao fim) | P2 | equivalente |
| T-32 | Chat: some sozinho | Linhas somem após alguns segundos e voltam ao abrir o chat | CHT#Usage (3 s; para Java, 10 s: sem fonte) | `chat-rules.ts:chatOpacity`: 10 s, sumindo no último (10 s no Java: sem fonte); o chat aberto mostra todas | P1 | equivalente |
| T-33 | Lista Tab: exibição | Segurar Tab mostra a lista no topo | PLY#Java Edition | `main.ts:frame` | P2 | equivalente |
| T-34 | Lista Tab: linha | Rosto do jogador, nome e ícone de barras de ping (faixas 150/300/600/1000 ms) | PLY#Java Edition | `ui/playerlist.ts`: rosto próprio, nome e barras pelas faixas; Espectador em itálico cinza. O modo fica só no texto acessível | P2 | equivalente |

## 2. HUD

| ID | Item | Original | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| H-01 | Hotbar: geometria | 182×22, centrada, encostada na base; passo de 20 por slot; ícone 16×16; moldura de seleção maior que o slot | `HUD_example.png`, `HUD.png` | `ui/hud.css #hotbar`: 182×22 na base, passo 20, ícone 16, seleção 24×24 | P1 | equivalente |
| H-02 | Hotbar: teclas 1–9 e roda | 1–9 escolhem; roda percorre e dá a volta | INV#Slots; CTL | `main.ts:frame` | P1 | equivalente |
| H-03 | Hotbar: slot da mão secundária | Slot separado ao lado, só quando há item | HUD#Hotbar | `ui/hud.css #offhand`: 22×22 a 29 px à esquerda, só com item (posição: sem fonte) | P1 | equivalente |
| H-04 | Hotbar: sem contagem no criativo | Pilhas não mostram número | HUD#Hotbar | Contagem escondida no Criativo | P2 | equivalente |
| H-05 | Barra de durabilidade | Barra na base do ícone, parte vazia cinza, cor de verde a amarelo, laranja e vermelho | DUR (barra de durabilidade) | 13×2 sobre preto em (2,13) do ícone, do verde ao vermelho (preto em vez de cinza: DUR#History, 1.11) | P1 | equivalente |
| H-06 | HUD de status por modo | Vida, fome, armadura, ar e XP só em Sobrevivência/Aventura | HUD#Status bars | `hud-rules.ts:hudParts`: status só em Sobrevivência; Espectador sem barra rápida e mira | P1 | equivalente |
| H-07 | Vida: ícones | 10 corações de 9×9, passo 8 (largura 81), alinhados à esquerda da hotbar, topo a 39 da base; meio coração distinto | HEA#Health bar; `HUD_example.png` | Sprites 9×9 nas posições de `HUD_example.png`, com meio coração | P1 | equivalente |
| H-08 | Vida: piscar no dano | Barra pisca por 1 s e mostra em tom pálido o que foi perdido | DMG (dano sofrido pelo jogador) | `hud-rules.ts:createHealthBlink`: contorno pisca 1 s e o perdido aparece pálido; a tela ainda pisca vermelha até existir a inclinação da câmera (frente sensação) | P1 | equivalente |
| H-09 | Vida: tremor | Treme com 4 pontos ou menos | HEA#Health bar | `hud-rules.ts:heartShake` (amplitude: sem fonte) | P2 | equivalente |
| H-10 | Fome: meio ícone | 20 pontos = 10 ícones com metades | HUN | `hud-rules.ts:fills` | P1 | equivalente |
| H-11 | Fome: posição e sentido | Alinhada à direita da hotbar, mesma linha dos corações; esvazia da esquerda para a direita | HUD#Status bars; `HUD_example.png`; sentido: sem fonte | Alinhada à direita, primeiro ícone na ponta direita | P2 | equivalente |
| H-12 | Fome: tremor sem saturação | A barra treme periodicamente com saturação 0 | HUN | `hud-rules.ts:foodShake` (período: sem fonte) | P2 | equivalente |
| H-13 | Fome: corrida bloqueada | Com fome ≤ 6 não corre | HUN#Sprinting | `stepPlayer` verifica a fome nos dois lados em Sobrevivência | P1 | equivalente |
| H-14 | Fome: cura e inanição | Cura com fome ≥ 18 a cada 80 ticks; fome 0 tira 1 ponto a cada 80 ticks | HUN | `shared/survival.ts:stepHunger`: cura 1 PV a cada 80 ticks com fome ≥ 18 (10 ticks com fome 20 e saturação); com fome 0 tira 1 PV a cada 80, parando em 10 no Fácil e em 1 no Normal. `tests/survival-state.test.ts` S-76 a S-78 | P1 | equivalente |
| H-15 | Armadura | 10 ícones (2 pontos cada, com metades) acima dos corações, topo a 49 da base | ARM; `HUD_example.png` | 10 ícones com metades a 49 da base | P1 | equivalente |
| H-16 | Ar: quando aparece | 10 bolhas acima da fome assim que o jogador submerge (15 s de ar) | HUD#Status bars; DRO | 10 bolhas acima da fome enquanto `oxygen` < 20, com estouro ao perder uma | P0 | equivalente |
| H-17 | Ar: dano de afogamento | 2 pontos por segundo depois que o ar acaba | DRO | `stepBreathing` conta segundos completos sem ar | P0 | equivalente |
| H-18 | Ar: recuperação | 1 bolha a cada 4 ticks | DRO | `stepBreathing`: 7,5 de ar por tick, uma bolha a cada 4 ticks. `tests/survival-state.test.ts` S-85 | P2 | equivalente |
| H-19 | XP: preenchimento | Custo do próximo nível: 2L+7 (0–15), 5L−38 (16–30), 9L−158 (31+); a barra mostra a fração | XP (fórmulas de nível) | Barra mostra `xp / xpForLevel(level)`, com o custo do Java | P0 | equivalente |
| H-20 | XP: geometria | Barra de 182×5, topo a 29 da base, número do nível em verde acima | `HUD_example.png`, `HUD.png`; HUD#Experience bar | 182×5 a 29 da base, nível em verde com contorno (altura do número: sem fonte) | P2 | equivalente |
| H-21 | XP: valor ao entrar e ao morrer | Barra reflete o XP real | XP | `INIT` na entrada e `S2C.XP` zerado ao morrer | P1 | equivalente |
| H-22 | Mira: forma | Cruz de 9×9 que inverte as cores do fundo | HUD#Crosshair; `HUD_example.png` | Braços de 9 px, `mix-blend-mode: difference`, fora de `#ui` | P2 | equivalente |
| H-23 | Mira: só em 1ª pessoa | Some em 3ª pessoa | HUD#Crosshair (histórico) | `main.ts:frame` | P2 | equivalente |
| H-24 | Indicador de ataque | Sob a mira (padrão) ou ao lado da hotbar; some quando cheio; «+» com alvo ao alcance | HUD#Attack indicator; OPT#Preferences | `ui/hud.ts:drawCrosshair`: barra 16×4 sob a mira; «+» com alvo ao alcance e arma de carga lenta. Sem a opção «ao lado da hotbar» | P1 | equivalente |
| H-25 | Recarga de ataque | T = 20/velocidade ticks (mão 5, espada 12); dano × 0,2 + ((t+0,5)/T)²×0,8 | MEL#Attack cooldown | `shared/combat.ts:meleeAttack`: dano × (0,2 + 0,8 p²), p = (t+0,5)/T; zera ao atacar, quebrar bloco ou trocar o item, no servidor e em `ClientPlayer`; Lâmina de Maré 8 e Malho de Brasa 19 ticks. `tests/melee.test.ts` | P1 | equivalente |
| H-26 | Nome do item: gatilho | Aparece só ao trocar o item na mão | HUD#Item text | Só quando o id do item na mão muda; slot vazio apaga | P2 | equivalente |
| H-27 | Nome do item: tempo e posição | Acima do nível de XP, some com transição (≈40 ticks) | HUD#Item text; duração: sem fonte | 59 da base (45 no Criativo), 2 s, sumindo no último meio segundo (duração: sem fonte) | P2 | equivalente |
| H-28 | Balão de ações | Texto curto acima da hotbar para avisos contextuais | HUD#Action bar | `#actionbar`, 3 s: avisos do cliente e do servidor (`server.ts:notify`: dormir, portal, captura, montaria, munição); jogadores, comandos, entrada, saída e morte seguem no chat. `tests/notice.test.ts` | P2 | equivalente |
| H-29 | Dano não escreve no chat | Só som, inclinação e barra | DMG | Dano não escreve no chat | P1 | equivalente |
| H-30 | F1 | Esconde o HUD (inclusive chat) | HUD#Description | F1 esconde HUD, mira, chat fechado, lista, F3, bússola e ajuda da montaria; contorno do bloco e mão são da frente sensação | P2 | equivalente |
| H-31 | F3: conteúdo | XYZ, Block, Chunk (3 eixos), direção, bioma, luz; duas colunas, fundo por linha | DBG#Information lines (player_position, biome, light_levels) | `ui/debug.ts`: duas colunas com fundo por linha; XYZ, Bloco, Chunk com 3 eixos, direção, luz, bioma, bloco mirado, memória e tela. Rótulos em português | P2 | equivalente |
| H-32 | F3: abrir e fechar | F3 alterna | DBG | `main.ts:frame` | P2 | equivalente |
| H-33 | Vinheta | Escurece conforme a escuridão; opção liga/desliga | OPT#Video Settings, #Preferences (Show Vignette) | `ui/hud.css #vign` acompanha a luz nos olhos (`hud-rules.ts:vignette`, `ClientWorld.brightness`); some na luz. Curva linear própria. Opção «Vinheta», ligada por padrão, em Vídeo como no Java e também em Acessibilidade, onde a wiki não a lista | P2 | equivalente |
| H-34 | Bússola no topo | Não existe no HUD do jogador (recurso próprio do projeto; preservar, avaliar opção para ocultar) | HUD#Compass (só no Editor) | Mantida; some sob a lista de jogadores e com F1 | P2 | diferença intencional |

## 3. Recipientes

| ID | Item | Original | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| R-01 | Inventário: painel | 176×166; slot 18×18 (ícone 16) | `Inventory.png` | `ui/containers.ts` e `containers.css`: painel fixo de 176×166 px de GUI, slots de 18 | P1 | equivalente |
| R-02 | Inventário: posições | Armadura x=8, y=8/26/44/62; mão secundária (77,62); grade 2×2 (98,18); resultado (154,28); livro (104,61) 20×18; mochila 9×3 em (8,84); hotbar em (8,142) | `Inventory.png` | `ui/containers.ts:inventoryParts`, nas posições da referência | P1 | equivalente |
| R-03 | Inventário: boneco | Modelo do jogador em área ≈49×70 em (26,8) | INV (introdução); `Inventory.png` | `ui/doll.ts`: modelo do jogador em 49×70, olha para o ponteiro. A armadura vestida não aparece nele, porque o jogo ainda não a desenha no jogador | P1 | diferença intencional |
| R-04 | Slots vazios de armadura/secundária | Silhueta da peça | `Inventory.png` | Silhuetas próprias de `ui/sprites.ts` | P2 | equivalente |
| R-05 | Armadura aceita só a peça certa | Capacete, peitoral, calças e botas, cada um no seu slot | INV#Slots | `shared/window.ts` recusa peça errada; `server.ts:applyWindow` aplica | P1 | equivalente |
| R-06 | Abrir e fechar | E abre e fecha; Esc fecha | INV#Overview | `main.ts:frame`; Esc e E fecham, também a mesa, o baú e a fornalha | P1 | equivalente |
| R-07 | Fechar com item no cursor ou na grade | Volta ao inventário; o que não couber cai no chão | sem fonte | `server.ts:returnItems` (`INV_CLOSE` e `closeWindow`) | P1 | equivalente |
| R-08 | Criativo: abas | Abas com ícone em cima e embaixo do painel: blocos, coloridos, naturais, funcionais, redstone, ferramentas, combate, comida, ingredientes, ovos, busca, inventário | CRE#Java Edition | `catalog-view.ts:DESKTOP_TABS`: abas com ícone em cima e embaixo. Os grupos seguem os itens do Marcocraft; não há ovos | P2 | diferença intencional |
| R-09 | Criativo: painel e grade | 195×136; grade 9×5 com barra de rolagem; só a hotbar embaixo | tamanho: `Creative tab inventory gui.png`; grade 9×5: sem fonte | Painel 195×136, grade 9×5 com rolagem por linha; só as linhas visíveis entram no DOM | P1 | equivalente |
| R-10 | Criativo: aba de inventário | Aba com armadura, mochila, hotbar e boneco | CRE; `Creative tab inventory gui.png` | Aba Inventário com armadura, mão secundária, boneco, Mochila e Barra rápida | P1 | equivalente |
| R-11 | Criativo: slot de destruição | Em (173,112) na aba de inventário; destrói o item do cursor; Shift+clique limpa tudo | CTL (Shift); `Creative tab inventory gui.png` | Slot de destruir em (173,112); Shift limpa tudo | P1 | equivalente |
| R-12 | Criativo: busca | Aba com campo; procura em todos os itens, sem repetição | CRE#Java Edition | Aba Buscar itens: procura em todos, ignora acentos e aceita o nome da categoria | P2 | equivalente |
| R-13 | Criativo: pegar não destrói o que há na mão | O item vai para o cursor; nada no inventário é substituído sem o jogador soltar ali | CRE#Java Edition | Vai para o Cursor. No toque, um toque equipa sem destruir o que havia (`pickItem`) | P0 | equivalente |
| R-14 | Criativo: quantidade | Cada clique soma 1 no cursor; Shift+clique pega a pilha cheia | CRE#Java Edition | Cada clique soma 1; Shift pega a pilha cheia | P1 | equivalente |
| R-15 | Criativo: ícones sem número | Sem contagem na grade | sem fonte | Sem número na grade | P2 | equivalente |
| R-16 | Mesa de trabalho: layout | 176×166; título em (29,6); 3×3 em (30,17); resultado (124,35) em moldura 26×26; livro (5,34) | `Crafting_Table_GUI.png` | `ui/containers.ts:tableParts`, nas posições da referência. Uma segunda aba abre os Acabamentos | P1 | equivalente |
| R-17 | Resultado vai para o cursor | Clique pega o resultado no cursor; cliques repetidos acumulam na mesma pilha | INV#Managing inventory; acúmulo: sem fonte | Clique leva ao Cursor e acumula | P1 | equivalente |
| R-18 | Grade devolve ingredientes e calcula receita | Formas, espelho e sem forma | CRA | `recipes.ts:findRecipe`, `server.ts:updateCraftResult` | P1 | equivalente |
| R-19 | Livro: botão e painel | Fechado até clicar no ícone; painel 147×166 à esquerda | REC#Java Edition; `Crafting_Recipe_Book_(inventory).png` | Fechado até clicar no livro; 147×166 à esquerda. No toque abre junto, como no Bedrock | P1 | equivalente |
| R-20 | Livro: abas, busca e filtro | Abas por categoria, campo de busca, alternar «mostrar todas/fabricáveis», páginas de 5×4 botões 25×25 | REC#Java Edition; `Crafting_Recipe_Book_(inventory).png` | `ui/recipe-book.ts`: abas, busca, filtro e páginas de 5×4 | P1 | equivalente |
| R-21 | Livro: receita sem material | Botão em vermelho; clique mostra o padrão na grade | REC#Java Edition | Botão vermelho; clique mostra a receita na grade, sem consumir nada | P1 | equivalente |
| R-22 | Livro: Shift+clique | Preenche a grade com o máximo possível | REC#Java Edition | Shift preenche a grade com o máximo | P1 | equivalente |
| R-23 | Livro: variantes agrupadas | Um botão por resultado; alternativas no mesmo botão | REC#Java Edition | Um botão por resultado; o clique direito mostra as alternativas | P2 | equivalente |
| R-24 | Fornalha: layout | 176×166; título centrado; entrada (56,17); combustível (56,53); saída 26×26 em torno de (116,35) | `Furnace_GUI.png` | `ui/containers.ts:furnaceParts`, nas posições da referência. Sem livro de receitas próprio | P1 | diferença intencional |
| R-25 | Fornalha: chama e seta | Chama em (57,37) que encolhe com o combustível; seta em (80,35) que enche com o cozimento | `Furnace_GUI.png`; FUR | Chama e seta desenhadas pelos ticks que o servidor envia | P1 | equivalente |
| R-26 | Fornalha: tempo por item | 200 ticks (10 s) | FUR (cooking_time_spent) | `recipes.ts:SMELT_TICKS` = 200 | P1 | equivalente |
| R-27 | Fornalha: saída só retira | Não se coloca item na saída | FUR (interface) | `shared/window.ts`: a saída não aceita depósito | P1 | equivalente |
| R-28 | Fornalha: XP ao retirar | Dá experiência ao tirar o resultado | FUR (RecipesUsed) | `furnace.ts:stepFurnace` acumula, `server.ts:giveSmeltXp` entrega ao retirar, na proporção do que saiu (Smelting#Recipes) | P1 | equivalente |
| R-29 | Fornalha: progresso sem combustível | O progresso se perde | FUR (cooking_time_spent) | `furnace.ts:stepFurnace`: sem fogo volta 2 por tick (Smelting#Furnace); troca de entrada recomeça | P2 | equivalente |
| R-30 | Fornalha: continua após reinício | Retoma sem precisar abrir | sem fonte | `Containers.resume` retoma na partida as fornalhas ativas | P2 | equivalente |
| R-31 | Baú: layout | 176×167; título em (8,6); baú em (8,18); rótulo «Inventário» (8,73); mochila (8,85); hotbar (8,143) | `Chest_GUI.png` | Painel de 176×168, nas posições da referência | P1 | equivalente |
| R-32 | Baú e fornalha quebrados soltam o conteúdo | Itens caem no chão | CHS; FUR | `server.ts:emptyBlock` (quebra, explosão e portal) | P0 | equivalente |
| R-33 | Recipiente quebrado fecha a tela | A tela fecha para quem estiver usando | sem fonte | A Janela fecha com `CONTAINER_CLOSE`; um baú novo no mesmo lugar começa vazio | P1 | equivalente |
| R-34 | Baú grande | Dois baús vizinhos formam um de 54 slots | CHS | 54 slots em painel de 176×222 | P1 | equivalente |
| R-35 | Ícone de bloco | Bloco em perspectiva, com topo e dois lados; os demais itens planos | `Crafting_Recipe_Book_(inventory).png` | `ui/item-icon.ts`: cubo, laje e escada pela forma do bloco; também na Barra rápida | P1 | equivalente |

## 4. Interações

| ID | Item | Original | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| I-01 | Clique esquerdo | Pega, coloca, junta iguais ou troca | INV#Managing inventory | `server.ts:onInvClick` `button 0` | P1 | equivalente |
| I-02 | Clique direito: metade e um | Pega a metade maior; com item no cursor, coloca 1 | INV#Managing inventory | `server.ts:onInvClick` `button 1` | P1 | equivalente |
| I-03 | Clique direito em item diferente | Troca com o cursor | INV#Managing inventory | `shared/window.ts` `pickup` | P1 | equivalente |
| I-04 | Item no cursor | Ícone e quantidade seguem o ponteiro | sem fonte | Ícone e quantidade seguem o ponteiro, acima de tudo | P1 | equivalente |
| I-05 | Shift+clique mochila ↔ hotbar | Move na ordem esquerda→direita, cima→baixo | INV#Managing inventory | `server.ts:onInvClick` `quickTransfer` | P1 | equivalente |
| I-06 | Shift+clique equipa | Armadura vai ao slot dela e volta; escudo à mão secundária | CTL (Shift) | `shared/window.ts` `quickMove`: armadura equipa e volta. Escudo não existe no jogo | P1 | equivalente |
| I-07 | Shift+clique para a fornalha | Fundível vai à entrada, combustível ao slot de baixo; o resto não entra; nada vai à saída | CTL (Shift) | `shared/window.ts` `quickMove`: fundível na entrada, combustível embaixo, resto entre Mochila e Barra rápida | P0 | equivalente |
| I-08 | Shift+clique do recipiente para o jogador | Começa pela hotbar, da direita para a esquerda, de baixo para cima | INV#Managing inventory | `shared/window.ts` `quickMove`: da direita para a esquerda, a partir da Barra rápida | P2 | equivalente |
| I-09 | Shift+clique na mesa de trabalho | Item do inventário vai para a grade 3×3 | CTL (Shift) | `server.ts:onInvClick` | P2 | equivalente |
| I-10 | Shift+clique no resultado | Fabrica o máximo (até uma pilha de cada) e manda ao inventário | CTL (Shift) | `shared/window.ts` `quickMove` no resultado: fabrica enquanto couber | P1 | equivalente |
| I-11 | Arrastar com esquerdo | Divide por igual entre slots vazios ou do mesmo item; sobra no cursor | INV#Managing inventory | `ui/gestures.ts`, com prévia durante o arraste | P1 | equivalente |
| I-12 | Arrastar com direito | Coloca 1 em cada slot percorrido | INV#Managing inventory | `ui/gestures.ts`, com prévia durante o arraste | P1 | equivalente |
| I-13 | Duplo clique | Junta no cursor até uma pilha dos iguais | INV#Managing inventory | `ui/gestures.ts`: dois cliques em até 250 ms (tempo sem fonte) | P1 | equivalente |
| I-14 | Shift+duplo clique | Move todos os iguais entre inventário e recipiente | INV#Managing inventory | `ui/gestures.ts:moveAlike` | P2 | equivalente |
| I-15 | 1–9 sobre slot | Troca o slot com o da hotbar | INV#Managing inventory | `ui/gestures.ts` | P1 | equivalente |
| I-16 | F sobre slot | Troca com a mão secundária | INV#Managing inventory | `ui/gestures.ts` | P1 | equivalente |
| I-17 | F no jogo | Troca mão principal e secundária | INV#Slots; CTL | `main.ts:frame` envia `SWAP_HANDS` | P1 | equivalente |
| I-18 | Q no jogo | Solta 1; Ctrl+Q solta a pilha | INV#Managing inventory | `main.ts:frame` (`ControlLeft`), `server.ts` `DROP_ITEM` | P1 | equivalente |
| I-19 | Q segurado | Continua soltando um a um | CTL (Drop) | `input.ts` repete no ritmo do teclado; `main.ts:handleKeys` envia | P2 | equivalente |
| I-20 | Recolher o que foi solto | 40 ticks para item jogado; 10 para os demais | ITE | 40 ticks para item jogado e 10 para os demais; todos somem após 6000 | P2 | equivalente |
| I-21 | Q e Ctrl+Q sobre slot | Solta 1 ou a pilha do slot sob o ponteiro | INV#Managing inventory | `ui/gestures.ts`; Q segurado repete | P1 | equivalente |
| I-22 | Clique fora com item | Solta no mundo (esquerdo a pilha, direito 1) sem fechar a tela | INV#Managing inventory; direito = 1: sem fonte | Solta sem fechar a Janela | P1 | equivalente |
| I-23 | Clique do meio no criativo (tela) | Pega pilha cheia sem tirar do slot; arrastar preenche | INV#Managing inventory | Botão do meio pega a pilha cheia; arrastar preenche | P2 | equivalente |
| I-24 | Clique do meio no mundo | Seleciona o bloco se já estiver na hotbar; senão usa slot livre ou troca, sem destruir | CTL (Pick Block); seleção de slot: sem fonte | `inventory.ts:pickItem`: seleciona, usa slot vazio ou troca, sem destruir | P0 | equivalente |
| I-25 | Tooltip: quando aparece | Sobre item, com o cursor vazio; some ao sair ou esvaziar | TTP#Item tooltips; cursor vazio: sem fonte | Só com o Cursor vazio; some ao sair ou esvaziar | P2 | equivalente |
| I-26 | Tooltip: visual | Fundo quase preto arroxeado (#1B0C1B), borda roxa de 1 (#2C0863), texto de 8, margem total 4 | `Tooltip_item_JE.png` | `.g-tooltip`, com as cores e margens medidas | P2 | equivalente |
| I-27 | Tooltip: posição | À direita e acima do ponteiro, sem sair da tela | sem fonte (TTP só diz «ao lado do cursor») | À direita e acima do ponteiro, sempre dentro da tela | P2 | equivalente |
| I-28 | Tooltip: ordem das linhas | Nome → (categoria do criativo) → encantamentos → atributos → durabilidade e ID só com F3+H | TTP#Description of item tooltip lines | `ui/tooltip.ts:describeStack`; F3+H liga durabilidade e ID | P2 | equivalente |
| I-29 | Tooltip: cores e atributos | Nome branco ou cor de raridade; atributos sob «Quando na mão principal/no corpo:», coloridos; comida não mostra pontos | TTP#Description of item tooltip lines; cabeçalho e cores no Java: sem fonte | Nome branco e atributos coloridos sob o cabeçalho; comida sem pontos. Não há raridade no jogo | P2 | equivalente |
| I-30 | Toque: ver detalhes do item | Tocar no item mostra o tooltip na parte de baixo | TTP#Item tooltips | Tocar no item mostra a descrição no rodapé | P2 | equivalente |
| I-31 | Teclado nos slots | Extensão nossa: tudo o que o clique esquerdo faz num slot também se faz pelo teclado | sem fonte | `ui/slot-focus.ts`: setas andam pelos slots, Tab dá uma parada por região, Enter e Espaço clicam, com Shift movem | P1 | equivalente |
