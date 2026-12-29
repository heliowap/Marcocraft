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

**Estado:** `pendente`, `servidor pronto` (o servidor já aceita e valida; falta o cliente), `equivalente` ou `diferença justificada` (o motivo está em Atual).

## 1. Telas

| ID | Item | Original | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| T-01 | Escala e fonte de telas, HUD e recipientes | Escala inteira automática (a maior disponível); fonte pixelada própria, corpo 8 px, sombra de 1 px | OPT#Video Settings (GUI Scale); corpo e sombra: sem fonte | `ui.ts:css`: px CSS fixos, `Courier New`, sem `--g` | P1 | pendente |
| T-02 | Menu inicial: botões | Coluna centrada de botões 200×20, passo 24 (y=108, 132, 156 em tela de 240); «Opções...» e «Sair» 98×20 em y=204 | `Java_Edition_26.4.1.png` | `ui.ts:showMainMenu`: painel com nome, servidor, tema, Pokédex e «Entrar no jogo» | P1 | pendente |
| T-03 | Menu inicial: acesso a Opções | Botão «Opções...» no menu inicial | TIT#Java Edition | `ui.ts:showMainMenu`: não há | P1 | pendente |
| T-04 | Menu inicial: fundo, logotipo e rodapé | Panorama ao fundo, logotipo no topo, versão no canto inferior esquerdo (usar arte própria) | TIT; `Java_Edition_26.4.1.png` | `ui.ts:showMainMenu`: fundo escuro ou gradiente; sem versão | P2 | pendente |
| T-05 | Carregamento do mundo | Tela própria com progresso dos chunks iniciais até o mundo estar pronto | LOA#Java Edition | `main.ts:joinGame` mostra «Conectando…»; `onInit` fecha a tela antes de haver chunks ou malhas | P1 | pendente |
| T-06 | Conexão: cancelar | Botão para cancelar enquanto conecta | LOA#Bedrock Edition; Java: sem fonte | `main.ts:joinGame`: sem botão | P1 | pendente |
| T-07 | Pausa: layout e ordem | Título em y≈40; «Voltar ao jogo» 204×20 em y=76; pares de 98×20 com vão de 8; passo 24; «Desconectar» por último | `Java_Edition_Multiplayer_Pause_Menu.png`; PAU#Java Edition | `ui.ts:showPause`: painel com modo primeiro, Pokédex, Voltar, Opções, Tela cheia, Sair | P1 | pendente |
| T-08 | Pausa: Esc volta ao jogo | Esc na pausa fecha o menu | sem fonte (PAU só cita Esc para abrir) | `main.ts:frame` → `openPause` retorna se já há menu; Esc não faz nada | P1 | pendente |
| T-09 | Opções: Esc volta um nível | Esc volta à tela anterior | sem fonte | `main.ts:showOptions`: só o botão «Voltar» | P1 | pendente |
| T-10 | Opções: subtelas | Principal com FOV e botões para Skin, Música e sons, Vídeo, Controles, Idioma, Chat, Recursos, Acessibilidade | OPT#Options | `main.ts:showOptions`: lista única | P1 | pendente |
| T-11 | FOV | Padrão 70 («Normal»), máximo 110 («Quake Pro»); mínimo 30 | OPT#Options (FOV) | `main.ts:showOptions`: padrão 75, faixa 50–110 | P2 | pendente |
| T-12 | Vídeo: itens básicos | Distância de renderização, escala da GUI, tela cheia, brilho, iluminação suave, nuvens, partículas | OPT#Video Settings | `main.ts:showOptions`: só distância, AO, nuvens, partículas; faltam escala e brilho | P1 | pendente |
| T-13 | Vídeo: iluminação suave tem efeito | Liga/desliga a oclusão nos blocos | OPT#Video Settings (Smooth Lighting) | `main.ts:showOptions` «Ambient Occlusion» grava `settings.ao`, que ninguém lê | P0 | pendente |
| T-14 | Vídeo: nuvens persistem | A escolha vale após reabrir | sem fonte | `settings.clouds` só é aplicado no clique; ao entrar, nuvens voltam ligadas | P2 | pendente |
| T-15 | Sons: volumes por categoria | Master, música, jukebox, clima, blocos, hostis, amigáveis, jogadores, ambiente, voz, interface; todos 100% | OPT#Music & Sounds | Só «geral» e «música» (`main.ts:showOptions`); `audio.ts:volumes` tem mais categorias sem controle | P1 | pendente |
| T-16 | Sons: volumes persistem | Guardados nas opções | OPT (introdução: options.txt) | `audio.volumes` não é salvo por `saveSettings`; volta ao padrão | P1 | pendente |
| T-17 | Controles: atribuição de teclas | Tela «Atribuição de teclas» com remapeamento | OPT#Controls (Key Binds) | `input.ts:Input` lê `blocaria.binds`, sem tela; vários atalhos fixos em `main.ts:frame` | P1 | pendente |
| T-18 | Controles: salto automático | Opção, padrão DESLIGADO (no toque vale o Bedrock) | OPT#Controls (Auto-Jump) | `player.ts:applyStep`: `autoStep: true` sempre, sem opção | P1 | pendente |
| T-19 | Mouse: sensibilidade e inverter Y | Sensibilidade em % (padrão 100%); inverter Y | OPT#Mouse Settings | `main.ts:showOptions`: número 0,1–3 sem %; inverter Y existe | P2 | pendente |
| T-20 | Idioma | Trocar o idioma traduz a interface | OPT#Language | `main.ts:showOptions`: o botão só troca o próprio texto | P0 | pendente |
| T-21 | Chat: configurações | Visibilidade, opacidade do texto (100%) e do fundo (50%), tamanho, largura 320, altura focado 180 e sem foco 90 | OPT#Chat Settings | Não existem | P2 | pendente |
| T-22 | Acessibilidade | Legendas, balanço da visão, efeitos de FOV, inclinação de dano, opacidade do fundo do texto | OPT#Accessibility Settings | Tela não existe | P2 | pendente |
| T-23 | Morte: botões | «Renascer» e «Tela de título», 200×20 em y=132 e 156 | DEA#Player effects; `1.9_death_screen.png` | `ui.ts:showDeath`: só «Renascer», dentro de painel | P1 | pendente |
| T-24 | Morte: visual | Sem painel; mundo tingido de vermelho; título grande em y≈60, mensagem em y≈85, pontuação em y≈100 | DEA#Player effects; `1.9_death_screen.png` | `ui.ts:showDeath`: painel escuro, sem pontuação | P1 | pendente |
| T-25 | Morte: mensagem | Frase completa com o nome («Fulano caiu de um lugar alto») | DEA#Player effects; texto pt-BR: sem fonte | `server.ts:damagePlayer`: só a causa («fome», «lava») | P2 | pendente |
| T-26 | Texto de jogador nas telas é literal | Nome e causa nunca são interpretados como marcação | sem fonte (requisito de segurança) | `ui.ts:showDeath` (causa inclui nome do atacante) e `main.ts:onPlayerList` usam `innerHTML` sem escape; `server.ts:onHello` não filtra o nome | P0 | pendente |
| T-27 | Chat: abrir, enviar, fechar | T abre; «/» abre com barra; Enter envia; Esc fecha; até 256 caracteres | CHT#Usage, #Commands; 256: sem fonte | `main.ts:frame`, `ui.ts:openChat` | P2 | equivalente |
| T-28 | Chat: histórico de enviados | Setas ↑/↓ repetem mensagens enviadas | CHT#Message history | `ui.ts` (`chatinput` keydown): só trata Esc | P1 | pendente |
| T-29 | Chat: rolagem | Roda ou PageUp/PageDown; guarda 100 mensagens | CHT#Message history | `ui.ts:chat` mantém 12 linhas, `overflow: hidden` | P1 | pendente |
| T-30 | Chat: completar com Tab | Tab completa comando e nome, com sugestões | CHT#Commands | Não há | P2 | pendente |
| T-31 | Chat: geometria e formato | Canto inferior esquerdo, largura 320, fundo por linha a 50%; mensagem `<Nome> texto` | OPT#Chat Settings; CHT#Communication | `ui.ts:css #chatlog`: 460 px CSS, sem fundo; `server.ts:onChat`: `Nome: texto` | P2 | pendente |
| T-32 | Chat: some sozinho | Linhas somem após alguns segundos e voltam ao abrir o chat | CHT#Usage (3 s; para Java, 10 s: sem fonte) | `ui.ts:chat`: 12 s, sem transição; depois de abrir e fechar o chat, as linhas antigas ficam na tela para sempre (`closeChat` não as esconde) | P1 | pendente |
| T-33 | Lista Tab: exibição | Segurar Tab mostra a lista no topo | PLY#Java Edition | `main.ts:frame` | P2 | equivalente |
| T-34 | Lista Tab: linha | Rosto do jogador, nome e ícone de barras de ping (faixas 150/300/600/1000 ms) | PLY#Java Edition | `main.ts:onPlayerList`: nome, modo e «ms» em texto | P2 | pendente |

## 2. HUD

| ID | Item | Original | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| H-01 | Hotbar: geometria | 182×22, centrada, encostada na base; passo de 20 por slot; ícone 16×16; moldura de seleção maior que o slot | `HUD_example.png`, `HUD.png` | `ui.ts:css #hotbar .slot`: 46 px CSS soltos, vão de 2, base a 8 | P1 | pendente |
| H-02 | Hotbar: teclas 1–9 e roda | 1–9 escolhem; roda percorre e dá a volta | INV#Slots; CTL | `main.ts:frame` | P1 | equivalente |
| H-03 | Hotbar: slot da mão secundária | Slot separado ao lado, só quando há item | HUD#Hotbar | `ui.ts:renderHotbar`: não mostra `offhand` | P1 | pendente |
| H-04 | Hotbar: sem contagem no criativo | Pilhas não mostram número | HUD#Hotbar | `ui.ts:slotEl`: mostra quando > 1 | P2 | pendente |
| H-05 | Barra de durabilidade | Barra na base do ícone, parte vazia cinza, cor de verde a amarelo, laranja e vermelho | DUR (barra de durabilidade) | `ui.ts:css .slot .dur`: sempre verde, sem fundo | P1 | pendente |
| H-06 | HUD de status por modo | Vida, fome, armadura, ar e XP só em Sobrevivência/Aventura | HUD#Status bars | `ui.ts:updateStats`: visíveis também em Criativo e Espectador | P1 | pendente |
| H-07 | Vida: ícones | 10 corações de 9×9, passo 8 (largura 81), alinhados à esquerda da hotbar, topo a 39 da base; meio coração distinto | HEA#Health bar; `HUD_example.png` | `ui.ts:updateStats`: glifos ♥ ♡ 🖤, centralizados | P1 | pendente |
| H-08 | Vida: piscar no dano | Barra pisca por 1 s e mostra em tom pálido o que foi perdido | DMG (dano sofrido pelo jogador) | `ui.ts:damageFlash`: tela vermelha por 150 ms; barra não pisca | P1 | pendente |
| H-09 | Vida: tremor | Treme com 4 pontos ou menos | HEA#Health bar | Não há | P2 | pendente |
| H-10 | Fome: meio ícone | 20 pontos = 10 ícones com metades | HUN | `ui.ts:updateStats`: `food > i*2` acende o ícone inteiro (19 parece cheio) | P1 | pendente |
| H-11 | Fome: posição e sentido | Alinhada à direita da hotbar, mesma linha dos corações; esvazia da esquerda para a direita | HUD#Status bars; `HUD_example.png`; sentido: sem fonte | `ui.ts:css #bars`: vão fixo, esvazia da direita para a esquerda | P2 | pendente |
| H-12 | Fome: tremor sem saturação | A barra treme periodicamente com saturação 0 | HUN | Não há | P2 | pendente |
| H-13 | Fome: corrida bloqueada | Com fome ≤ 6 não corre | HUN#Sprinting | `stepPlayer` verifica a fome nos dois lados em Sobrevivência | P1 | equivalente |
| H-14 | Fome: cura e inanição | Cura com fome ≥ 18 a cada 80 ticks; fome 0 tira 1 ponto a cada 80 ticks | HUN | `server.ts:tickSurvival`: ambos a cada 40 ticks | P1 | pendente |
| H-15 | Armadura | 10 ícones (2 pontos cada, com metades) acima dos corações, topo a 49 da base | ARM; `HUD_example.png` | `ui.ts:updateStats`: «▣▣ N» centrado | P1 | pendente |
| H-16 | Ar: quando aparece | 10 bolhas acima da fome assim que o jogador submerge (15 s de ar) | HUD#Status bars; DRO | `oxygenForHud` envia 19 na primeira perda de ar e 20 ao completar; posição do HUD a conferir | P0 | parcial |
| H-17 | Ar: dano de afogamento | 2 pontos por segundo depois que o ar acaba | DRO | `stepBreathing` conta segundos completos sem ar | P0 | equivalente |
| H-18 | Ar: recuperação | 1 bolha a cada 4 ticks | DRO | `server.ts:tickSurvival`: +4 por tick (cheio em 75 ticks em vez de 40) | P2 | pendente |
| H-19 | XP: preenchimento | Custo do próximo nível: 2L+7 (0–15), 5L−38 (16–30), 9L−158 (31+); a barra mostra a fração | XP (fórmulas de nível) | `gainXp` recalcula `xpForLevel` a cada nível ganho; curva de Blocária 7L+7 preservada. Falta usar `xp / xpForLevel(level)` no HUD | P0 | parcial |
| H-20 | XP: geometria | Barra de 182×5, topo a 29 da base, número do nível em verde acima | `HUD_example.png`, `HUD.png`; HUD#Experience bar | `ui.ts:css #xpbar`: 380 px CSS | P2 | pendente |
| H-21 | XP: valor ao entrar e ao morrer | Barra reflete o XP real | XP | `INIT` na entrada e `S2C.XP` zerado ao morrer | P1 | equivalente |
| H-22 | Mira: forma | Cruz de 9×9 que inverte as cores do fundo | HUD#Crosshair; `HUD_example.png` | `ui.ts:css #crosshair`: «+» de 20 px branco translúcido | P2 | pendente |
| H-23 | Mira: só em 1ª pessoa | Some em 3ª pessoa | HUD#Crosshair (histórico) | `main.ts:frame` | P2 | equivalente |
| H-24 | Indicador de ataque | Sob a mira (padrão) ou ao lado da hotbar; some quando cheio; «+» com alvo ao alcance | HUD#Attack indicator; OPT#Preferences | Não há | P1 | pendente |
| H-25 | Recarga de ataque | T = 20/velocidade ticks (mão 5, espada 12); dano × 0,2 + ((t+0,5)/T)²×0,8 | MEL#Attack cooldown | `server.ts:attackEntity`: dano cheio a cada clique | P1 | pendente |
| H-26 | Nome do item: gatilho | Aparece só ao trocar o item na mão | HUD#Item text | `ui.ts:renderHotbar` reinicia o tempo a cada atualização de inventário; trocar para slot vazio mantém o nome antigo | P2 | pendente |
| H-27 | Nome do item: tempo e posição | Acima do nível de XP, some com transição (≈40 ticks) | HUD#Item text; duração: sem fonte | `main.ts:frame`: corta em 2 s; `#itemname` a 64 px CSS da base sobrepõe `#stats` | P2 | pendente |
| H-28 | Balão de ações | Texto curto acima da hotbar para avisos contextuais | HUD#Action bar | Não há; avisos vão para o chat (`server.ts:sendChatTo`) | P2 | pendente |
| H-29 | Dano não escreve no chat | Só som, inclinação e barra | DMG | `main.ts:onDamage`: «−x PV · causa» no chat a cada dano | P1 | pendente |
| H-30 | F1 | Esconde o HUD (inclusive chat) | HUD#Description | `main.ts:frame`: chat e ajuda de montaria continuam | P2 | pendente |
| H-31 | F3: conteúdo | XYZ, Block, Chunk (3 eixos), direção, bioma, luz; duas colunas, fundo por linha | DBG#Information lines (player_position, biome, light_levels) | `main.ts:frame`: uma coluna, sem Block, Chunk só X/Z | P2 | pendente |
| H-32 | F3: abrir e fechar | F3 alterna | DBG | `main.ts:frame` | P2 | equivalente |
| H-33 | Vinheta | Escurece conforme a escuridão; opção liga/desliga | OPT#Video Settings, #Preferences (Show Vignette) | `ui.ts:css #vign`: fixa | P2 | pendente |
| H-34 | Bússola no topo | Não existe no HUD do jogador (recurso próprio do projeto; preservar, avaliar opção para ocultar) | HUD#Compass (só no Editor) | `ui.ts:updateCompass` sempre visível | P2 | pendente |

## 3. Recipientes

| ID | Item | Original | Fonte | Atual | Gravidade | Estado |
|---|---|---|---|---|---|---|
| R-01 | Inventário: painel | 176×166; slot 18×18 (ícone 16) | `Inventory.png` | `ui/containers.ts` e `containers.css`: painel fixo de 176×166 px de GUI, slots de 18 | P1 | equivalente |
| R-02 | Inventário: posições | Armadura x=8, y=8/26/44/62; mão secundária (77,62); grade 2×2 (98,18); resultado (154,28); livro (104,61) 20×18; mochila 9×3 em (8,84); hotbar em (8,142) | `Inventory.png` | `ui/containers.ts:inventoryParts`, nas posições da referência | P1 | equivalente |
| R-03 | Inventário: boneco | Modelo do jogador em área ≈49×70 em (26,8) | INV (introdução); `Inventory.png` | `ui/doll.ts`: modelo do jogador em 49×70, olha para o ponteiro. A armadura vestida não aparece nele, porque o jogo ainda não a desenha no jogador | P1 | diferença justificada |
| R-04 | Slots vazios de armadura/secundária | Silhueta da peça | `Inventory.png` | Silhuetas próprias de `ui/sprites.ts` | P2 | equivalente |
| R-05 | Armadura aceita só a peça certa | Capacete, peitoral, calças e botas, cada um no seu slot | INV#Slots | `shared/window.ts` recusa peça errada; `server.ts:applyWindow` aplica | P1 | equivalente |
| R-06 | Abrir e fechar | E abre e fecha; Esc fecha | INV#Overview | `main.ts:frame`; Esc e E fecham, também a mesa, o baú e a fornalha | P1 | equivalente |
| R-07 | Fechar com item no cursor ou na grade | Volta ao inventário; o que não couber cai no chão | sem fonte | `server.ts:returnItems` (`INV_CLOSE` e `closeWindow`) | P1 | equivalente |
| R-08 | Criativo: abas | Abas com ícone em cima e embaixo do painel: blocos, coloridos, naturais, funcionais, redstone, ferramentas, combate, comida, ingredientes, ovos, busca, inventário | CRE#Java Edition | `catalog-view.ts:DESKTOP_TABS`: abas com ícone em cima e embaixo. Os grupos seguem os itens do Marcocraft; não há ovos | P2 | diferença justificada |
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
| R-24 | Fornalha: layout | 176×166; título centrado; entrada (56,17); combustível (56,53); saída 26×26 em torno de (116,35) | `Furnace_GUI.png` | `ui/containers.ts:furnaceParts`, nas posições da referência. Sem livro de receitas próprio | P1 | diferença justificada |
| R-25 | Fornalha: chama e seta | Chama em (57,37) que encolhe com o combustível; seta em (80,35) que enche com o cozimento | `Furnace_GUI.png`; FUR | Chama e seta desenhadas pelos ticks que o servidor envia | P1 | equivalente |
| R-26 | Fornalha: tempo por item | 200 ticks (10 s) | FUR (cooking_time_spent) | `recipes.ts:SMELT_TICKS` = 200 | P1 | equivalente |
| R-27 | Fornalha: saída só retira | Não se coloca item na saída | FUR (interface) | `shared/window.ts`: a saída não aceita depósito | P1 | equivalente |
| R-28 | Fornalha: XP ao retirar | Dá experiência ao tirar o resultado | FUR (RecipesUsed) | `furnace.ts:stepFurnace` acumula, `server.ts:giveSmeltXp` entrega ao retirar, na proporção do que saiu (Smelting#Recipes) | P1 | equivalente |
| R-29 | Fornalha: progresso sem combustível | O progresso se perde | FUR (cooking_time_spent) | `furnace.ts:stepFurnace`: sem fogo volta 2 por tick (Smelting#Furnace); troca de entrada recomeça | P2 | equivalente |
| R-30 | Fornalha: continua após reinício | Retoma sem precisar abrir | sem fonte | `server/containers.ts:resume` retoma ao iniciar | P2 | equivalente |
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
| I-19 | Q segurado | Continua soltando um a um | CTL (Drop) | `main.ts:frame`: repete após 500 ms (ritmo sem fonte) | P2 | equivalente |
| I-20 | Recolher o que foi solto | 40 ticks para item jogado; 10 para os demais | ITE | 40 para item jogado, 10 para os demais | P2 | equivalente |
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
