# Marcocraft

Jogo sandbox voxel 3D multiplayer para navegador — sobrevivência + criativo.
O visual clássico é o padrão. No menu inicial, escolha **Pokémon · Expedição Aurora** para ativar os modelos voxel adaptados das imagens enviadas, o traje de exploração, a vegetação, os minerais e os itens temáticos. A seleção recarrega a página e conserva nome e endereço.

## Exploração e modos

- Clique no mundo para controlar a câmera. Mire de perto em um Pokémon e pressione **G** para registrá-lo. A **Pokédex** está disponível no Tema visual **Pokémon · Expedição Aurora** em qualquer mundo, inclusive em um mundo Clássico. O progresso fica no navegador (`marcocraft.guide`), compartilhado entre mundos, com contador `n/1025` de espécies descobertas. A lista virtualizada mostra as 1025 espécies; a busca aceita nome Aurora, nome clássico, slug e número, e o filtro é por tipo, ambos apenas sobre espécies descobertas. Espécies não vistas aparecem como `???`, sem nome, tipo ou cor, e não são reveladas pela busca, pelo filtro, por contagem individual nem pela URL. O registro é visual e mantém a criatura no mundo.
- O catálogo tem 1025 espécies; o mundo Clássico mantém as criaturas originais. Os comandos continuam usando os nomes do servidor. Por exemplo, um operador pode usar `/summon vuvu` para ver Pikachu, `/summon buvana` para Bulbasaur e `/summon fofao` para Squirtle. O inventário aceita busca pelo nome clássico ou temático.
- **Pokébolas**. Combine uma areia, um pedregulho e um graveto em qualquer ordem na grade pessoal 2×2 para obter duas. No visual clássico o item se chama Esfera de Captura.
- **Capturar e soltar**. Selecione a Pokébola vazia e clique com o botão direito em uma criatura elegível do mundo a até cinco blocos, sem obstáculos. A criatura deve estar viva, sem dono e sem cavaleiro. Se a pilha tiver várias bolas, deixe um slot livre. A captura registra a espécie na bola e, no Tema Aurora, na Pokédex. Clique com a bola cheia no topo de um bloco sólido com espaço livre para soltar um novo indivíduo da espécie e recuperar a bola vazia. A forma alcançada é conservada ao soltar e recapturar. Ao ser solta, a criatura segue o dono por padrão, exceto se for territorial. Para alternar entre seguir e esperar, agache e interaja com ela de mão vazia (botão direito no desktop).
- **Batalha e evolução**. Com uma Pokébola ocupada de quantidade 1 na mão, clique com o botão direito (ou use o botão **Desafiar** no toque) em uma criatura selvagem a até cinco blocos, com linha de visão. O duelo é por turnos: **Atacar [1]**, **Defender [2]** (reduz o dano e contra-ataca), **Especial [3]** (dois usos) e **Fugir [4]**. Os botões também funcionam por clique e toque; os números 1–4 não mineram, não atiram nem soltam a bola. As fórmulas de PV e dano são próprias do duelo. Uma vitória evolui uma etapa a forma guardada na **mesma Esfera** (Pinpim → Porção → Pirrê, Buvana → Capivara, Fofão → Gelurso) e registra a nova forma na Pokédex no Tema Aurora; formas finais e lendárias duelam sem mudar de espécie. Criaturas selvagens também evoluem ao vencer e amadurecem em campo após tempo de simulação ativa (12.000 ticks por etapa, suspenso quando distantes, bebês, domesticados, montados ou em duelo; o primeiro estágio natural leva de 10 a 20 minutos ativos). O duelo é interrompido sem ganho ao trocar de Slot, perder a Esfera, afastar-se, morrer, mudar de Dimensão, desconectar ou ficar inativo.
- **Lendários**. Zekrom (Brasilha no clássico) nasce no alto das montanhas, a partir da altura 100, e não desce de lá; só ataca quem o ferir. Kyogre (Lambari) vive dentro da água e nada em todas as direções.
- **Esfera Mestra**. É a única que captura Zekrom e Kyogre, e volta para a mão quando a criatura é solta. Na mesa de trabalho, coloque a Pokébola no centro, cristalita nos quatro cantos, tinta violeta em cima, tinta-lua à esquerda, tinta-sol à direita e um lingote de ouro embaixo. No Criativo, está na aba **Especiais**. Kyogre só pode ser solto dentro da água. Criaturas soltas por um jogador não somem quando ele se afasta.
- **Teletransporte**. Abra a pausa e escolha **Teletransporte...**: alto da montanha, mar fundo, início do mundo, sua cama, lugar anterior, outro jogador ou coordenadas. Pelo chat: `/tp montanha`, `/tp mar`, `/tp inicio`, `/tp cama`, `/tp voltar`, `/tp Nome` ou `/tp x y z`. Para deixar só para operadores, defina `"allowSelfTeleport": false` em `server.config.json`; configurações antigas sem essa chave continuam restritas.
- **Voar**. Aproxime-se de Charizard ou Zekrom a até cinco blocos e pressione **R**. Use **WASD**, **Espaço** para subir e **Shift** para descer. Pressione **R** outra vez para desmontar perto do chão. Em sobrevivência a queda pode causar dano. Um operador pode usar `/summon charizard` e `/summon zekrom` em local aberto.
- Durante a partida, abra **Pausa (Esc ou Ⅱ) → Opções → Mudar para Criativo**. Use o mesmo botão para voltar à sobrevivência. Há também um atalho na pausa. Posição e inventário são mantidos. A troca vale apenas para você. **Tab** mostra o modo de cada jogador. A partida multiplayer continua durante a pausa.
- A configuração distribuída e os novos arquivos de configuração permitem a troca individual. Isso permite levar itens criativos para sobrevivência. Para restringir a troca aos operadores, defina `"allowSelfModeChange": false` em `server.config.json`. Configurações antigas sem essa chave continuam restritas. Para liberar, adicione `"allowSelfModeChange": true` e reinicie o servidor. O primeiro jogador de um mundo novo é operador e pode usar `/gamemode criativo Nome` para mudar o modo de outro jogador.
- A resolução 3D se adapta à cadência de quadros, mantendo os menus em resolução nativa. Para fixar a escala, use `?px=1` na URL.

## Construção e equipamentos

- **Criativo** — abra o Inventário e escolha uma aba, ou use a de busca com palavras como `farol marfim`. A busca ignora acentos e abrange todos os itens. No mouse, cada clique soma uma unidade no Cursor e Shift + clique pega a pilha cheia; depois clique no slot de destino. No toque, um toque no item já o equipa.
- **Sobrevivência** — abra uma mesa de trabalho e passe para a aba **Acabamentos de blocos**. Escolha entre 636 variações de pedra, madeira, cerâmica, tecido, vidro, iluminação, minerais, natureza e utilidades. Confira o material indicado antes de confirmar. Cada conversão consome uma unidade da mochila e devolve uma peça acabada.
- **Lajes e escadas** — use duas tábuas iguais ou dois pedregulhos lado a lado para fazer quatro lajes. Na mesa, use seis peças em forma de escada para fabricar quatro escadas. Coloque uma escada sozinha na grade para girá-la em 90°.
- **Circuitos** — coloque um interruptor junto a uma lâmpada de cristal ou ligue os dois com até sete condutores de cobre, encostados pelas faces. Mire no interruptor e pressione **Usar** ou o botão direito para alternar a luz.
- **Equipamentos** — procure a Picareta de Veio, o Machado de Cunha, a Pá de Fenda, a Lâmina de Maré, o Malho de Brasa e o Propulsor de Centelhas no livro de receitas da mesa. Para disparar, equipe o propulsor e pressione **Usar** ou o botão direito. Em sobrevivência, cada disparo consome uma Cápsula de Centelha. Combine cascalho e Pó de Lume para obter quatro cápsulas.

Consulte o [diagnóstico de usabilidade e bibliotecas](docs/usabilidade.md) e o [plano de desempenho](docs/desempenho.md).

### Espécies no mundo compartilhado

O tema é uma escolha local. Quem usa o visual clássico vê a mesma criatura na mesma posição. Cada espécie herda o comportamento e o habitat de sua correspondente. Mensagens administrativas podem usar os nomes clássicos.

| Pokédex | Clássico | Pokédex | Clássico |
|---|---|---|---|
| #001 Bulbasaur | Buvana | #009 Blastoise | Gelurso |
| #003 Venusaur | Capivara | #010 Caterpie | Tecenho |
| #004 Charmander | Pinpim | #019 Rattata | Luvar |
| #005 Charmeleon | Porção | #025 Pikachu | Vuvu |
| #006 Charizard | Pirrê | #382 Kyogre | Lambari |
| #007 Squirtle | Fofão | #644 Zekrom | Brasilha |

## Rodando

```bash
npm ci
npm run dev
```

- Cliente: http://localhost:3000 (Vite)
- Servidor: ws://localhost:25565 (autoritativo, 20 TPS)
- `npm run build` — build de produção; `npm start` — sobe só o servidor; `npm test` — Vitest.
- `npm run typecheck` — tsc estrito dos 3 pacotes.

### Hospedagem HTTPS

Sirva `packages/client/dist` na raiz do domínio e encaminhe o upgrade de WebSocket em `/` ao processo do jogo na porta interna 25565. A página HTTPS usa automaticamente o mesmo domínio e porta em WSS. Também é possível informar um endereço como `wss://jogo.example/partida`. Se o navegador guardou a porta antiga, apague o conteúdo de **Servidor** para voltar ao padrão.

Para publicar atrás de um proxy HTTPS, use `npm run build:public` e defina `MARCOCRAFT_ORIGIN` com o endereço público (por exemplo, `https://jogo.exemplo`). O servidor passa a entregar a página e o WebSocket na mesma porta, só em `127.0.0.1`, recusa conexões de outros endereços e não dá permissão de operador a ninguém, porque apelido sem senha não identifica o dono.

Após o build, rode `node scripts/check-deploy.mjs https://marcocraft.intra.ia.br/` para comparar os arquivos publicados com os locais e verificar o upgrade WebSocket. A verificação não cria jogador e não identifica a revisão do backend.

O servidor identifica jogadores pelo nome e dá poderes de operador ao primeiro jogador. Restrinja o acesso ao grupo autorizado tanto para HTTP quanto para WebSocket. Preserve o diretório do mundo e o arquivo de configuração ao atualizar o servidor. Cliente e servidor usam o protocolo 4 e devem ser publicados juntos; quem ficou com uma página antiga aberta precisa recarregar para entrar.

### Validação local

Use Node 24 para reproduzir o ambiente validado. Atualize cliente e servidor juntos para habilitar a identificação da montaria e o modo individual.

```bash
npm run check
npm run test:integration
npx playwright install chromium --only-shell
npm run test:web
npm run bench:start
npm run build
```

A integração cria um mundo temporário, conecta dois clientes e reinicia o servidor para conferir a persistência. O navegador usa outro mundo, com portas 3100 e 25566. Para medir o início de sessão, rode o benchmark sem outras cargas intensas.

Config do servidor em `packages/server/server.config.json` (porta, seed, max players, viewDistance, dificuldade, MOTD).

## Estrutura

```
packages/shared   # blocos, itens, receitas, ruído, terreno, física, luz, protocolo binário
packages/server   # tick 20 TPS, chunks+worker_threads, SQLite, IA de mobs, comandos
packages/client   # Vite+Three.js WebGL2, meshing em Worker, atlas procedural, UI pixel-art
scripts/e2e.mjs   # teste de integração contra servidor real (2 clientes WS)
```

## Controles

### Celular e tablet

- Arraste o joystick da esquerda para andar e deslize outro dedo na cena para olhar. Empurre o joystick até a borda, para a frente, para correr.
- Caminhe contra um degrau de um bloco para subir automaticamente. Deixe espaço livre acima da cabeça e solte o comando de agachar.
- Toque na cena para colocar um bloco, abrir um baú ou porta e usar o item no ponto tocado. Toque numa criatura para atacar. Segure o dedo parado sobre um bloco para minerar; o anel mostra o progresso. Segure sobre uma criatura para interagir e, com comida na mão, para comer.
- O botão de agachar vale enquanto seguro; um toque duplo o trava, e outro o solta. Em **Criativo**, um toque duplo em **Pular** voa, e um toque duplo em **Subir** ou **Descer** encerra o voo.
- Acima da barra rápida aparecem **Montar**, **Sair**, **Capturar**, **Desafiar**, **Ordenhar**, **Tosquiar**, **Alimentar** e **Domesticar** quando há o que fazer. No duelo, toque nos botões **Atacar**, **Defender**, **Especial** e **Fugir** do painel. O botão **⋯**, ao lado da barra, abre o inventário; no alto ficam a pausa e o chat.
- O botão **⋯** abre o Inventário e as receitas. Toque na pilha e depois em um slot da **Barra rápida**: o jogo já o seleciona. Arraste por vários slots para distribuir, toque duas vezes para juntar os iguais e segure uma pilha para escolher quanto levar. Tocar fora do painel solta no Mundo a pilha que está no Cursor. A descrição do item tocado aparece embaixo. Na partida, segurar um slot da Barra rápida por 2 s solta a pilha. **Ⅱ** abre a pausa e a troca de modo.
- Ative **Detalhes** e toque em um item ou receita para ler os atributos e ingredientes sem mover nada. Desative **Detalhes** para voltar a manipular os itens. No criativo, a busca aceita `pokebola` em qualquer aba.
- Para construir uma porta, faça uma **Mesa de Trabalho** com quatro tábuas do mesmo tipo. Toque no chão para colocar a mesa e toque nela para abrir. Escolha a receita de porta que combina com suas seis tábuas restantes e recolha o resultado. Use a porta pela parte de cima ou de baixo para abrir e fechar.
- Com a enxada, toque na face superior da terra ou grama. Troque para as sementes e toque no solo arado. Com o balde vazio, toque na fonte de água ou lava. Com o balde cheio, toque na face de um bloco para despejar.
- Em sobrevivência, use uma areia, um pedregulho e um graveto na receita de Pokébola. Toque no resultado para recolher as duas bolas.
- Se a conexão cair, toque em **Reconectar**. Ao voltar, confira o inventário. Os materiais da grade e do cursor voltam ao inventário. Se faltar espaço, o excedente cai ao lado do personagem.
- No tema Pokémon, use **Registrar** com a mira sobre a criatura. Toque em **Montar** perto de Charizard ou Zekrom. Use **Subir** e **Descer** durante o voo e **Sair** para desmontar.
- Selecione **Tela cheia** no menu inicial ou na pausa, em navegadores compatíveis. Para mais espaço, jogue com o celular na horizontal. A distância inicial no toque é de cinco chunks. O menu de opções permite ajustar esse valor.

### Dispositivos híbridos

Clique na cena para controlar a câmera pelo mouse. Toque na cena para voltar ao joystick. O teclado funciona nos dois modos. Se o navegador negar a captura do cursor, mova o mouse dentro da área de jogo.

### Teclado e mouse

No Inventário (E), clique na pilha e depois no destino. O botão direito pega metade ou coloca uma unidade; arrastar com a pilha no Cursor distribui; duplo clique junta os iguais; Shift + clique transfere. Com o ponteiro sobre um slot, 1–9 troca com a Barra rápida, F com a mão secundária e Q solta (Ctrl + Q solta a pilha). Clicar fora do painel solta o que está no Cursor.

Sem mouse, as setas andam pelos slots, Tab pula entre as regiões da Janela, Enter ou Espaço clicam no slot em foco e Shift + Enter transfere. 1–9, F e Q agem nesse slot.

Estas são as teclas padrão. Em **Opções → Controles → Atribuição de teclas**, qualquer ação, inclusive atacar, usar e escolher bloco, aceita uma tecla ou um botão do mouse.

WASD mover · Espaço pular · Shift agachar · Ctrl correr · mouse olhar (clique p/ pointer lock)
Esq quebrar/atacar · Dir colocar/usar · Meio escolher bloco (Criativo) · roda ou 1–9 hotbar · E inventário · Q soltar item · F trocar as mãos
No duelo: 1 Atacar · 2 Defender · 3 Especial · 4 Fugir
T chat · `/` comando · Esc menu · F1 HUD · F3 debug · F5 1ª/3ª pessoa · M mapa · C bússola

## Comandos (op)

`/gamemode sobrevivencia|criativo|espectador [alvo]` · `/tp x y z|jogador` · `/time set dia|meio-dia|noite|meia-noite|<ticks>`
`/weather limpar|chuva|neve` · `/give [jog] item [n]` · `/summon <mob>` · `/kill [jog]`
`/setspawn` · `/seed` · `/op <jog>` · `/kick <jog>` · `/ban <jog>` · `/save` · `/heal` · `/clear`

O primeiro jogador a entrar num mundo novo vira op automaticamente.

## Mundo

- Chunks 16×16×256, seed numérica, ruído Simplex próprio (2D/3D), fBm + continentalidade + erosão + ridged.
- 8 biomas: planície, floresta, deserto, tundra, montanha, pântano, oceano, praia.
- Cavernas espaguete+queijo, lava abaixo de Y≈12, minérios: carvão, cobre, ferro, ouro, cristalita.
- Água/lava com níveis 0–7; água+lava=pedra; bedrock em Y=0; 3 espécies de árvore.
- Ciclo dia/noite de 20 min, sol nasce no Leste (+X), lua oposta; chuva/neve por bioma.
- Bússola em fita (N/NE/L/SE/S/SO/O/NO + azimute 0–360°; −Z=Norte, +X=Leste).

## Gameplay

- Sobrevivência: vida, fome, saturação, oxigênio, queda, afogamento, mineração cronometrada
  por dureza×ferramenta, durabilidade, armadura, crafting 2×2/3×3 com livro de receitas,
  fornalha com combustível, baú sincronizado, agricultura (trigo), cama com voto de sono, XP.
- Criativo: voo (duplo espaço), sem dano/fome, quebra instantânea, inventário com abas/busca,
  pick-block (botão do meio). Espectador atravessa blocos.
- Criaturas originais do mundo Clássico: Vuvu (lã), Buvana (leite), Pinpim (ovos), Fofão (carne), Lambari (peixe),
  Pirrê (pássaro), Luvar (lobo domesticável), Gelurso (neutro de tundra), Esquálido,
  Ossarco (arqueiro), Surrão (explosivo), Aranji (escaladora). IA em máquina de estados + A*.

## Rede

- Protocolo binário: 1 byte opcode, little-endian; chunks com RLE+deflate (pako).
- Streaming priorizado por distância/olhar; snapshots delta 20 Hz; interpolação 100 ms.
- Até 32 jogadores; chat com cores `<red>…</red>`; lista Tab com ping; rate limit 4 msg/4 s.
- Persistência SQLite: delta de chunks, jogadores, entidades, hora; autosave 5 min + SIGINT.
- Autoritativo: física, dano, inventário, crafting e alcance (≤5 blocos) validados no servidor.

## Testes

`npm test` — ruído determinístico, terreno (seed/bedrock), protocolo (roundtrip LE, RLE+deflate),
crafting, iluminação voxel (céu/tocha/BFS), física AABB (queda, parede, pulo), greedy meshing.

`node scripts/e2e.mjs` com o servidor rodando — aceite multiplayer: 2 clientes se veem,
quebram/colocam sincronizado, craftam picareta de pedra, invocam mob hostil à noite,
morrem/respawnam; `node scripts/e2e_persist.mjs <x,y,z>` verifica o marcador após restart.
