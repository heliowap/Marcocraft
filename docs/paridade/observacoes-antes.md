# Observações das capturas "antes"

Defeitos visíveis nas imagens de [`antes/`](antes/index.md), comparados com o Minecraft Java. Base `f5edf35`.

Viewports: **D** = 1920x1080, **L** = 1366x768, **M** = 844x390 (toque, dsf 2). O nome da captura é `antes/<cena>-<viewport>.webp`.

O HUD do nome do item foi mantido visível pelo script, porque o navegador das capturas é mais lento que os 2 s em que ele aparece.

As capturas saem de um navegador sem GPU: fluidez, FPS e animações não se avaliam por elas.

## Comuns a várias cenas

| Onde | Defeito | Capturas |
| --- | --- | --- |
| D L M | Corações vazios saem como caixas de "glifo ausente". O mesmo ocorre com o fogo da fornalha. | `jogo-hud-*`, `fornalha-*` |
| D L M | Vida, fome, armadura e ar são caracteres de fonte (♥ ◆ ▣ ●), sem sprites. A fome vira losangos e a armadura repete o total em número. | `jogo-hud-*`, `hud-oxigenio-*` |
| D | A GUI não escala: a 1080p, hotbar, HUD e painéis ficam com o mesmo tamanho em pixels de 768p, pequenos para a tela. | `jogo-hud-1920x1080`, `inventario-1920x1080` |
| D L M | Não há mão nem item segurado em primeira pessoa. | `jogo-hud-*`, `minerando-*` |
| D L M | A bússola com graus fica sempre no topo (não existe no Minecraft) e aparece também atrás de menus e painéis. | `jogo-hud-*`, `pausa-*` |
| D L | Nos painéis abertos, o HUD e a hotbar continuam desenhados atrás, duplicando a hotbar do painel. | `bau-*`, `criativo-*`, `inventario-1920x1080` |
| D L M | Os painéis têm botões de texto "Detalhes" e "Fechar" e a frase "Selecione uma pilha e escolha onde guardar". | `inventario-*`, `bau-*` |
| D L M | Não há boneco do jogador no inventário. A coluna de armadura aparece também em baú, fornalha e catálogo criativo. | `inventario-*`, `bau-*`, `fornalha-*` |
| M | Os painéis viram uma coluna rolável: linhas cortadas ao meio e inventário principal fora da vista. | `inventario-844x390`, `fornalha-844x390` |

## Por cena

### Menu inicial e carregamento

- **menu-inicial** — D L M: a hotbar vazia, a linha de XP e a moldura da bússola aparecem atrás do menu, sobre fundo quase preto, sem panorama. A bússola mostra caracteres embaralhados (D L M). O endereço do servidor é um campo exposto (`localhost:porta`). O seletor de tema é o controle nativo do navegador.
- **menu-inicial-aurora** — M: o cartão é mais alto que a tela; "Entrar no jogo" fica cortado e "Tela cheia" fora da vista.
- **carregamento** — D L M: só "Conectando…" numa caixa, com hotbar, XP e bússola atrás; sem barra de progresso nem fundo de terra.

### HUD

- **jogo-hud / controles-toque** — D L M: o número do nível fica acima dos corações e longe da barra de XP; a armadura fica entre os corações e a barra, centralizada, e não acima dos corações. M: a fileira de vida e fome cruza o meio do cenário, o joystick e os seis botões de texto cobrem cerca de um terço da tela, e o nível fica quase sobre a mira.
- **hud-oxigenio** — D L M: as bolhas ficam abaixo da barra de XP, entre ela e a hotbar, e não acima da fome. **O ar desta captura foi fixado pelo script**: o servidor envia 0 a 300 e o HUD só desenha bolhas quando o valor é menor que 20 (`ui.ts`, `updateStats`), ou seja, no jogo real elas só surgem no último segundo antes do dano. D L M: o chat mostra mensagens do sistema (troca de modo e, em alguns tamanhos, teleporte) sobre o cenário.
- **nome-do-item / propulsor-na-barra** — D L: o nome é desenhado sobre a armadura e a barra de XP, ilegível em parte. M: cobre o número do nível e encosta nos corações.
- **f3** — D L M: o relógio aparece como número de ponto flutuante cru (`11194.664000000004 (0min)`); o bloco tem poucas linhas e um fundo único em vez de colunas. M: a caixa cobre a bússola e boa parte da visão.
- **lista-tab** — D L: caixa estreita sem título, sob a bússola, com o modo de jogo por extenso e ping em número. M: os botões de toque cortam o ping.

### Chat

- **chat-mensagens** — D L: o texto quebra numa coluna que quase encosta nos corações e não tem fundo por linha; as tags `<yellow>…</yellow>` digitadas por um jogador aparecem literalmente. M: o chat vai para o meio da tela e só a última mensagem aparece inteira.
- **chat-aberto** — D L: o campo é uma caixa arredondada, mais estreita que a tela, que cobre a última linha do histórico. M: botões "Enviar" e "×" ao lado; o histórico cobre o HUD.

### Menus do jogo

- **pausa** — D L M: título "Pausa" e linha "Modo atual"; o botão de trocar de modo vem antes de "Voltar ao jogo"; o fundo escurece muito. M: o cartão encobre hotbar e bússola pela metade.
- **opcoes** — D L: sliders azuis nativos do navegador, com o valor solto à direita; "Ambient Occlusion" em inglês e botões "ON"/"OFF". Tela única, sem subtelas. M: só cabe até "Ambient Occlusion"; o resto depende de rolagem, sem indicação.
- **morte** — D L M: o motivo é só uma palavra ("comando"), sem frase de morte nem pontuação; há apenas "Renascer", sem voltar ao título. O chat mostra `−7199.5 PV · comando`. M: a mensagem de chat aparece atrás do cartão.

### Inventário e blocos

- **inventario** — D L M: o livro de receitas é uma grade embutida no próprio painel, sem abas nem busca, e empurra o inventário para baixo. L: a terceira linha do inventário é cortada ao meio. M: o inventário principal não aparece.
- **inventario-tooltip / livro-de-receitas** — D L: a dica descreve os ingredientes só em texto, sem desenhar a receita na grade, e cobre as receitas vizinhas. M: a dica vira uma faixa fixa no topo do painel e empurra a grade.
- **mesa-de-trabalho** — L: o inventário principal fica quase todo fora do painel (aparece uma fresta sob a barra rápida). D L M: não há título; a seta é um caractere.
- **acabamentos** — D L M: o catálogo de 636 itens fica dentro da mesa, com seletor nativo e paginação. L M: ao rolar, o conteúdo passa por baixo de "Detalhes" e "Fechar". M: o seletor e a busca ficam cortados.
- **fornalha** — D L M: no lugar da chama e da seta de progresso há texto ("Combustível 1536/1600 Progresso 68%") e um glifo ausente; entrada e combustível ficam lado a lado, não um sobre o outro. Não há título.
- **bau** — D L: o título é "Baú", e a coluna de armadura ao lado desalinha o painel. M: o inventário do jogador não aparece.
- **criativo / criativo-busca / criativo-categoria-*** — D L M: categorias num seletor suspenso em vez de abas; paginação "805 itens · 1/23" em vez de rolagem; armadura ao lado. M: a última linha da grade é cortada e a paginação fica quase toda escondida (só `criativo-categoria-weapons` mostra os botões).
- **criativo-categoria-*** (só L, com pedra e armas em D e M) — ícones de blocos são faces planas, não cubos; várias ferramentas, armaduras, comidas e baldes são silhuetas de poucos pixels difíceis de distinguir.
- **mochila-aurora** — D L M: mesmos defeitos do inventário, com o mesmo painel cinza do tema clássico.

### Mundo

- **contorno-bloco / contorno-laje / contorno-escada** — D L M: o contorno é fino e quase some em blocos escuros. Na escada, o contorno envolve só a parte sob a mira (a metade de baixo), não a forma inteira (`contorno-escada-*`).
- **minerando** — D L M: a rachadura são retângulos pretos espalhados que lembram ruído, não fissuras que crescem do centro. O estágio 5 sobre a pedra foi fixado pelo script.
- **terceira-pessoa / terceira-pessoa-frente** — D L M: **o personagem do jogador não é desenhado** em nenhuma das duas vistas (só quando montado, `main.ts`). A bússola e a hotbar continuam iguais.
- **Cenário** (todas) — capim alto como tiras verticais soltas, sem textura recortada; criaturas pequenas parecem retângulos flutuantes a distância.
