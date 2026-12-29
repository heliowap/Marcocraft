# Validação de celular e tablet

O Playwright usa Chromium com toque emulado e WebGL via SwiftShader. O servidor de jogo roda com a seed 1337 e um banco SQLite descartável. As capturas mostram o cliente local. Taxas de quadros dessa máquina não estimam o desempenho de um aparelho físico.

## Fluxo principal

- Entrar, caminhar com o joystick, girar e pular com três dedos. Comparar a trajetória com os pacotes de posição do servidor ao olhar para leste, norte e oeste.
- Trocar o espaço ativo, girar a tela, abrir e fechar mochila, chat e pausa. Conferir o retorno dos controles.
- Buscar `pokebola` no criativo, inspecionar e selecionar o item. Capturar e soltar Pikachu. Montar e desmontar de Charizard em 320 × 640.
- Usar dois clientes para verificar modos simultâneos, exclusividade das montarias, voo, queda, captura e persistência após reinício.

## Interrupções

- Cancelar gestos e fechar a conexão com a mochila aberta. Confirmar que o jogo suspende os comandos e que **Reconectar** restaura a identidade.
- Interromper a receita em um tablet de 768 × 1024. Conferir o total de materiais após reconectar, refazer a receita e recolher exatamente duas Pokébolas.
- Simular ausência de resposta antes e depois da entrada, expulsão e notificações de fechamento repetidas. Verificar devolução de materiais, morte, excesso de itens e isolamento das bancadas.

## Teclado, mouse e HTTPS

- Em uma tela sensível ao toque, entrar por toque e clicar no mundo com o mouse. Verificar a captura do cursor, a mira e a mochila pelo teclado. Voltar ao toque com W pressionado e conferir se o joystick libera somente a própria direção.
- Com a captura recusada, conferir os dois eixos do mouse, a roda, a mochila e a digitação no chat.
- Com OpenSSL disponível, o teste HTTPS cria um certificado local temporário, compila o cliente e usa um proxy de teste para validar o upgrade WSS na mesma origem. O cenário não depende do DNS público.

## Reprodução

Com as dependências instaladas, execute `npm run check`, `npm run test:integration` e `npm run test:web`. Para repetir somente os cenários de toque, use `npm run test:web -- navigation.spec.ts touch.spec.ts world-mobile.spec.ts https.spec.ts hybrid.spec.ts mouse.spec.ts walking.spec.ts inventory-use.spec.ts fullscreen.spec.ts world-target.spec.ts`. Cada execução web precisa das portas 3100 e 25566. Os testes web compartilham o mundo e o operador, por isso usam um único worker. A integração abre outra porta e outro banco. O build escreve em dist e deve ser coordenado com outras compilações.

## Publicação

Atualize o servidor e o cliente juntos. A entrada automática antiga da seed 1337 em `(-7.5, 59, -7.5)` é recalculada em terreno aberto. Posições salvas dos jogadores e pontos definidos por administradores são preservados. Para conferir o novo ponto, use um jogador novo.

## Quedas ao caminhar

O cliente pode continuar mostrando um trecho já removido do cache do servidor. O teste `terrain-residency.test.ts` simula 420 ticks em repouso (21 segundos), deixa expirar o trecho vizinho e avança sobre um piso salvo com lava embaixo. Antes da correção, a posição vertical caiu de 80 para 19,15 no plano e nos dois desníveis. A regressão exige altura mínima de 80, 79 ou 78 conforme o piso e nenhum evento de dano.

O servidor carrega os trechos alcançáveis antes da colisão. No cliente, a falta de dados adia a previsão do movimento. O teste `walking.spec.ts` parte de `(11.5, 73, -52.5)` na seed 1337, atravessa a divisa X=16 com o joystick e confere a altura e os eventos de dano recebidos pela rede. Na volta, a tecla S leva o jogador de Y=71 a Y=73 passando por Y=72, sem salto e sem perder vida. Para repetir apenas esse cenário, rode `npm run test:web -- walking.spec.ts`.
