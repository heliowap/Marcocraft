# Validação de celular e tablet

O Playwright usa Chromium com toque emulado e WebGL via SwiftShader. O servidor de jogo roda com a seed 1337 e um banco SQLite descartável. As capturas mostram o cliente local. Taxas de quadros dessa máquina não estimam o desempenho de um aparelho físico.

## Fluxo principal

- Entrar, caminhar com o joystick, girar e pular com três dedos. Comparar a trajetória com os pacotes de posição do servidor ao olhar para leste, norte e oeste.
- Trocar o espaço ativo, girar a tela, abrir e fechar mochila, chat e pausa. Conferir o retorno dos controles.
- Buscar `pokebola` no criativo, inspecionar e selecionar o item. Capturar e soltar Pikachu. Montar e desmontar de Charizard em 320 × 640.
- Usar dois clientes para verificar modos simultâneos, exclusividade das montarias, voo, queda, captura e persistência após reinício.

- Tocar na cena para colocar ou usar no ponto do dedo, segurar para minerar e tocar numa criatura para atacar (`world-target.spec.ts`).
- Correr empurrando o joystick até o fim, travar o agachar e encerrar o voo com toque duplo, apertar outro controle com o joystick seguro e trocar as preferências do toque (`touch-controls.spec.ts`).
- Só um aparelho real confirma: área segura com entalhe, pinça e toque duplo no iOS, conforto dos polegares e o tempo do toque longo.

## Interrupções

- Cancelar gestos e fechar a conexão com a mochila aberta. Confirmar que o jogo suspende os comandos e que **Reconectar** restaura a identidade.
- Interromper a receita em um tablet de 768 × 1024. Conferir o total de materiais após reconectar, refazer a receita e recolher exatamente duas Pokébolas.
- Simular ausência de resposta antes e depois da entrada, expulsão e notificações de fechamento repetidas. Verificar devolução de materiais, morte, excesso de itens e isolamento das bancadas.

## Teclado, mouse e HTTPS

- Em uma tela sensível ao toque, entrar por toque e clicar no mundo com o mouse. Verificar a captura do cursor, a mira e a mochila pelo teclado. Voltar ao toque com W pressionado e conferir se o joystick libera somente a própria direção.
- Com a captura recusada, conferir os dois eixos do mouse, a roda, a mochila e a digitação no chat.
- Com OpenSSL disponível, o teste HTTPS cria um certificado local temporário, compila o cliente e usa um proxy de teste para validar o upgrade WSS na mesma origem. O cenário não depende do DNS público.

## Reprodução

Com as dependências instaladas, execute `npm run check`, `npm run test:integration` e `npm run test:web`. Para repetir somente os cenários de toque, use `npm run test:web -- navigation.spec.ts touch.spec.ts touch-controls.spec.ts world-mobile.spec.ts https.spec.ts hybrid.spec.ts mouse.spec.ts walking.spec.ts inventory-use.spec.ts fullscreen.spec.ts world-target.spec.ts`. Cada execução web usa as portas 3100 e 25566; para rodar duas ao mesmo tempo, defina `MARCOCRAFT_WEB_PORT` e `MARCOCRAFT_GAME_PORT`. Os testes web compartilham o mundo e o operador, por isso usam um único worker. A integração abre outra porta e outro banco. O build escreve em dist e deve ser coordenado com outras compilações.

## Publicação

Atualize o servidor e o cliente juntos. A entrada automática antiga da seed 1337 em `(-7.5, 59, -7.5)` é recalculada em terreno aberto. Posições salvas dos jogadores e pontos definidos por administradores são preservados. Para conferir o novo ponto, use um jogador novo.

## Quedas ao caminhar

O cliente pode continuar mostrando um trecho já removido do cache do servidor. O teste `terrain-residency.test.ts` simula 420 ticks em repouso (21 segundos), deixa expirar o trecho vizinho e avança sobre um piso salvo com lava embaixo. Antes da correção, a posição vertical caiu de 80 para 19,15 no plano e nos dois desníveis. A regressão exige altura mínima de 80, 79 ou 78 conforme o piso e nenhum evento de dano.

O servidor carrega os trechos alcançáveis antes da colisão. No cliente, a falta de dados adia a previsão do movimento. O teste `walking.spec.ts` parte de `(11.5, 73, -52.5)` na seed 1337, atravessa a divisa X=16 com o joystick e confere a altura e os eventos de dano recebidos pela rede. Na volta, a tecla S leva o jogador de Y=71 a Y=73 passando por Y=72, sem salto e sem perder vida. Para repetir apenas esse cenário, rode `npm run test:web -- walking.spec.ts`.

## Teste da publicação e resposta 403

Execute `node scripts/check-deploy.mjs https://marcocraft.intra.ia.br/` com o build que foi publicado. O script verifica em ordem a página inicial, o conteúdo dos arquivos e o upgrade WebSocket. Um 403 no primeiro passo impede confirmar a versão, iniciar o cliente ou testar o canal do jogo.

Para identificar a origem do bloqueio, correlacione o horário UTC e o CF-Ray exibidos com os eventos de segurança do Cloudflare e com os registros do proxy e da origem. Se a requisição chegou à origem, confira o status que ela devolveu. Se houver um evento de bloqueio no serviço de borda, confira a regra e o público autorizado para o domínio. O identificador sozinho não informa qual regra respondeu. Mantenha as restrições de acesso do servidor.

## Mochila, mesa e ferramentas

- `inventory-use.spec.ts` cobre equipar vidro em 320 px, colocar, levar com o mouse à Barra rápida, transferir com Shift e recuperar uma pilha ao fechar.
- `window-touch.spec.ts` cobre, deitado e em pé, os alvos de 44 px, distribuir, juntar, dividir, soltar, o catálogo e o baú duplo. `window-mouse.spec.ts` cobre os gestos de mouse e teclado, um por teste. `window-layout.spec.ts` pega o item de texto mais longo em todas as Janelas, em três telas e nos dois Temas, e confere que nada muda de lugar.
- `workbench-use.spec.ts` usa dez tábuas em um tablet emulado. Fabrica a mesa, coloca, abre, fabrica a porta, equipa e abre a porta pela metade superior.
- `use-tools.spec.ts` verifica o uso da enxada e das sementes, o balde apontado para o céu e a recuperação de água pela mira.
- `recipe-book.test.ts` verifica todas as receitas, inclusive deslocamento e espelhamento. `player-camera.test.ts` isola a altura visual da posição do corpo, simula correções do servidor e compara o deslocamento com intervalos diferentes entre quadros.
