# Paridade com o Minecraft: Java 1.21 no desktop, Bedrock no toque

## Como ler

Uma linha por comportamento verificável. «Atual» aponta o arquivo e a função do jogo que cuidam dele, a partir de `packages/`. Medidas em **px de GUI**; tempos em ticks (20 ticks = 1 s).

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

**Estado:** `equivalente`, ou `diferença intencional` com o motivo em «Atual». Nada foi conferido em aparelho real nem com placa de vídeo.

Nas seções 5 e 6, `W:` abrevia `https://minecraft.wiki/w/`.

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
| H-34 | Bússola no topo | Não existe no HUD do jogador (recurso próprio do projeto; preservar, avaliar opção para ocultar) | HUD#Compass (só no Editor) | Mantida, na escala da interface; some sob a lista de jogadores, o F3 e a tela de morte e com F1 | P2 | diferença intencional |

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
| I-20 | Recolher o que foi solto | 40 ticks para item jogado, 10 para os demais; caixa do jogador mais 1 bloco dos lados e 0,5 em cima e embaixo; itens iguais a 0,5 bloco se juntam; gravidade 0,04 e arrasto 0,98 | ITE | `entities.ts:tickItemDrop` e `physics.ts:stepDrop`: mesmos números; todos somem após 6000 ticks. Antes o item deslizava sem parar e um ímã de 2,2 blocos o devolvia a quem o jogou. O recolhido voa até o jogador em 3 ticks (sem fonte), como a velocidade do arremesso e a subida na água | P1 | equivalente |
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
| S-31 | Montarias e captura | Próprias do jogo | — | `main.ts:applyMount`, `server.ts:interactEntity`; `server.ts:mountPlayer` afasta da parede a criatura estreita, para o jogador caber (`tests/mount.test.ts`) | — | diferença intencional |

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
| S-88 | Ícone de cada item | 16×16, com desenho próprio por item e material, reconhecível sem o nome | sem fonte (arte original) | `item-art.ts`: itens planos em texto, com contorno escuro, luz do alto à esquerda e só alfa 0 ou 255, legíveis no cinza dos slots e na Barra rápida. As ferramentas ocupam 20 tiles seguidos (`items.ts:TOOL_TILES`); antes os tiles se sobrepunham, e 14 das 20 mostravam outro item. O Tema Aurora tem oito desenhos próprios (`AURORA_ITEM_ART`); ferramentas especiais e esferas são iguais nos dois Temas. Antes e depois em `docs/paridade/depois/sensacao/icones-*.png` | P1 | equivalente |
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
| S-69 | Recuo no jogador | Dano de criaturas/jogadores empurra o alvo | W:Damage#Effects | `knockback` aplica o impulso de Marcocraft também ao jogador | P1 | equivalente |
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
