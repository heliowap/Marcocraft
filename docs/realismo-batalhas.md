# Realismo, voo, batalhas e evolução

Base: `origin/main` em `4589711`. Implementação: `feat/realismo-batalhas`. As regras são comuns ao Clássico e à Expedição Aurora. Quem joga escolhe o tema localmente. Os nomes abaixo usam Aurora para facilitar a verificação com o guia do jogo.

**Como jogar:** selecione uma Pokébola ocupada, mire em uma criatura selvagem livre a até cinco blocos e use o botão direito ou **Desafiar** na tela de toque. Escolha **1 Atacar**, **2 Defender**, **3 Especial** ou **4 Fugir**. O vencedor avança uma etapa se houver uma próxima forma. Para soltar a captura, mire na face de cima de um bloco livre de criaturas.

## 1. Diagnóstico reproduzível

Em `https://marcocraft.intra.ia.br/`, entrei como Visitante, selecionei Expedição Aurora e observei o terreno à noite, a copa das árvores e a Lua perto do zênite. O disco era azul uniforme, de borda difusa. Havia pontos brancos **dentro** da Lua. No primeiro levantamento só havia duas criaturas aquáticas visíveis. A conexão caiu mais tarde. Invocações, mudança de horário e combate ficam restritos ao servidor descartável dos testes (seed 1337).

Na segunda visita, com tempo limpo no tick 3.690, o Sol era um círculo de cor uniforme num gradiente azul. `node scripts/check-deploy.mjs https://marcocraft.intra.ia.br/` confirmou os cinco arquivos do cliente idênticos ao build de `4589711` e a abertura da conexão WebSocket. A comparação cobre o cliente publicado; o estado do servidor local começa com outro banco.

| [Sol no site](realismo/sol-publicado.png) | [Lua no site](realismo/lua-publicada.png) |
|---|---|
| ![Disco solar no céu limpo](realismo/sol-publicado.png) | ![Estrelas brancas desenhadas sobre a Lua](realismo/lua-publicada.png) |

| Trajeto no código da base | Observação | Efeito a medir |
|---|---|---|
| `server.ts` → `PLAYER_STATE` → `main.ts:onPlayerState` | O servidor move cavaleiro e Montaria juntos a 20 Hz. O cliente substitui o corpo de uma vez e não prevê movimento montado. | Separar a taxa da rede da taxa de apresentação. |
| `entities.ts:update` → `self-view.ts` → `mounts.ts:poseMount/update` | A interpolação da entidade é sobrescrita com a posição bruta. Só a câmera faz `lerp` em coordenadas globais, depois de calcular a distância livre. A rotação já mudou. | A sela oscila em relação à tela. Ao virar, a câmera pode permanecer na direção anterior ou dentro de um obstáculo. |
| `physics.ts:stepPlayer`, `server.ts:syncMount` | O voo montado usa impulso vertical e atrito do voo livre; a altura do assento participa da colisão. | Dar peso à decolagem e à frenagem, manter controle de altitude e colisão. |
| `renderer.ts:SKY_FS`, `updateSky` | O Sol tem um halo largo e núcleo plano. A Lua tem cor constante. A última soma de estrelas ignora a oclusão; a nebulosidade atenua o Sol, mas as estrelas continuam visíveis. | Comparar dia, horizonte, noite e chuva com a mesma exposição. |
| `items.ts`, `server.ts:useItem/interactEntity`, `entities.ts:entityRecord` | A Esfera ocupada representa apenas uma Espécie, com quantidade 1. Soltar cria uma entidade `kept`. Não há progressão individual de batalha. | Preservar progresso ao guardar, mover, soltar, recapturar e salvar. |
| `main.ts:onEntitySpawn` | Um segundo spawn com o mesmo ID só atualiza a pilha. | A evolução deve trocar também a malha e a caixa para todos os observadores. |

### Isolamento da trepidação

`npm test -- tests/mounted-camera.test.ts`: no código original, 7 falhas. Deslocamento lateral de 0,4 bloco a cada 50 ms, FOV 70°, projeção de 800 × 800, um segundo de acomodação e um de medida. Para **cada** Montaria, amplitude pico a pico de 26,247 px a 30 Hz, 32,176 px a 60 Hz e 43,717 px a 120 Hz. Depois de uma rotação de 90°, sobraram 2,963 blocos no eixo anterior. Reproduz mesmo com um grupo vazio, sem asas, iluminação ou textura. Trocando só o seguimento global atrasado por aplicação imediata da posição da câmera no experimento, o desvio relativo foi 0,000 px nas três taxas. Ainda é necessário interpolar o conjunto para que o cenário também flua. Essa medição isola uma causa de trepidação; a verificação visual cobre outros artefatos possíveis.

`npm test -- tests/mounted-mesh.test.ts` também falhou nos dois modelos originais. A inspeção dos vértices encontrou quatro pares de faces coincidentes de cores diferentes por modelo: dois no ventre (plano local Y = 0,88, área 0,04005 por lado) e dois nas solas (Y = −0,41, área 0,0784 por pé). As solas ficam visíveis de baixo. A coincidência permite disputa de profundidade (*z-fighting*), um risco independente do deslocamento medido da câmera. O teste examina a geometria de cada peça, evitando confundir interseções passageiras de pivôs animados com faces permanentemente sobrepostas.

### Reprodução em partida e leitura de pixels

No servidor local com a versão publicada, em `−31,5 / 70 / −27,5`, montei com **R**, subi pelo menos nove blocos, girei 90° e voei lateralmente. Em dez quadros por espécie, o maior desvio horizontal do centro da Montaria em relação ao eixo da câmera foi **98,99 px** em Charizard e **17,35 px** em Zekrom (Firefox, Mesa, janela 720 × 480). Os dois mantiveram o cavaleiro na mesma coordenada horizontal. A diferença entre os valores depende do instante do giro e da chegada dos pacotes. A comparação controlada entre taxas de quadros acima usa outra métrica: amplitude pico a pico em voo uniforme.

Em Chromium com Mesa, o mesmo voo na base atingiu [24,94 px em Charizard](realismo/charizard-antes.png) e [69,78 px em Zekrom](realismo/zekrom-antes.png). As imagens documentam o enquadramento do fim do percurso. As medidas vêm da projeção gravada ao longo dos quadros.

No céu sem nuvens, centralizei a câmera na direção do astro, com campo de visão vertical de 35° e resolução de 720 × 480. Na área central de 40 × 24 pixels da Lua, medi a diferença entre os percentis 90 e 10 do canal verde (escala de 0 a 255). O contraste foi **zero** às 18.000 e 18.600 unidades do relógio. Na segunda amostra, o Chromium com SwiftShader produziu 25 pixels saturados no interior; a posição das estrelas varia conforme o renderizador. O teste compara também a mesma cena com 1,5 s de diferença no relógio de cintilação, mantendo fixa a direção da Lua.

Um atraso separado afetava o teste de montagem: em renderização por software lenta, o robô repetia **R** antes de observar a confirmação. O registro mostrou duas solicitações de montagem e uma de desmontagem. O ensaio deve aguardar a resposta, só repetindo diante de uma recusa. Isso evita atribuir falhas da automação à física.

## 2. Movimento e câmera

1. Manter a física e a validação de colisões no servidor a 20 Hz. Usar um ponto visual comum para cavaleiro, Montaria, olho, mira e origem dos raios de terceira pessoa. Amortecer o deslocamento do conjunto **uma vez** por quadro; nunca interpolar a posição final da câmera através de um obstáculo. Manter separadas as coordenadas confirmadas e as visuais. Limitar a defasagem a poucos ticks, sem derivar para além da posição recebida. Descartar a transição ao montar, trocar de entidade, morrer, trocar de dimensão, teletransportar ou desmontar.
2. O giro do usuário tem efeito imediato. Preservar distância de terceira pessoa em espaço aberto, encolher imediatamente ao encontrar teto ou parede, cobrir câmera traseira, frontal e primeira pessoa. Ocultar localmente o corpo que encobrir a visão quando a câmera ficar dentro dele; evitar alternância de visibilidade no limite. Preservar a visualização dos outros jogadores e restaurar a câmera de entrada ao sair. Conservar pivôs de asas, pernas, cauda e sela; não desativar o teste de profundidade global.
3. Voo: diferenciar aceleração, arrasto e limite vertical de uma Montaria dos de um jogador no Criativo. Acelerar em vários ticks até velocidade de cruzeiro, frear até repouso ao soltar, dissipar velocidade antes de inverter, impedir bônus diagonal, manter posição parado no ar. Subir e descer juntos não aceleram. Considerar corpo + assento ao colidir com chão/teto, impedir penetração e velocidade residual sobre o eixo bloqueado. Sem dano por queda enquanto montado. Desmontar em altitude continua arriscado em Sobrevivência.
4. Verificar os passos de criaturas terrestres: a IA passa a velocidade pretendida como velocidade atual para `stepBody`, o que anula o termo de aceleração. Separar intenção e inércia onde aplicável; preservar recuo, fluido, escalada e perseguição. Manter o comportamento já coberto de salto, degraus, gelo, natação e voo criativo.

**Aceite:** amplitude da sela < 1 px no ensaio acima, sem pausas de 50 ms no cenário em voo regular a 60 Hz; curva rápida não arrasta o ponto de vista para o outro lado da parede. Testes de avanço, parada, inversão, teclas diagonais, teto, chão e desmontagem. Inspeção WebGL com ambas as montarias, em movimento e paradas.

**Roteiro de medição:** variar a fase dos pacotes em relação ao quadro. Em voo regular, medir também o deslocamento da câmera no mundo: se a sela ficar fixa e o cenário ainda saltar, a correção está incompleta. Em cruzeiro a 12,5 blocos/s e com entregas regulares, esperar passos de aproximadamente 0,2083 bloco a 60 Hz e 0,1042 a 120 Hz, com variação máxima de 5% após a acomodação. Se faltarem pacotes, o conjunto pode parar na última posição confirmada. Quando chegar um lote, a mira e a pose devem usar a mesma amostra, inclusive na subida e na descida. Inspecionar em lateral, por baixo das asas, perto de paredes e em visão frontal. Em terceira pessoa, comparar com a distância nominal de 4 blocos em espaço livre.

**Referências de ajuste:** a 20 Hz, buscar 90% da velocidade horizontal de cruzeiro entre 3 e 20 passos, repouso em até 20 após soltar os controles e diferença de até 1% entre cruzeiro cardinal e diagonal. Medir a posição efetiva por passo e a velocidade devolvida após o arrasto separadamente. Insistir 20 passos contra cada limite e verificar também uma aterrissagem em Sobrevivência. Nos terrestres, testar o ciclo completo da IA que chama `stepBody`.

| Parâmetro inicial | Valor | Efeito esperado |
|---|---:|---|
| Cruzeiro / aceleração horizontal | 12,5 blocos/s e 18 blocos/s² | Partindo do repouso, atingir o cruzeiro em 14 passos, cerca de 0,7 s. |
| Arrasto sem comando horizontal | 6 s⁻¹ | Perder cerca de 26% da velocidade restante por passo até parar. |
| Subida e descida | 7,5 blocos/s e 24 blocos/s² | Atingir o limite em 7 passos; soltar as teclas leva ao voo estacionário. |
| Seguimento visual | Intervalo de rede de 50 ms, atraso máximo de 1,5 bloco | Interpolar as posições recebidas sem alterar a simulação. Reiniciar em saltos maiores que 4 blocos. |

### Decisão após a revisão de câmera

O primeiro ajuste manteve a sela fixa, mas a aproximação exponencial criava um pulso no movimento do cenário. A 60 Hz, a confirmação de 0,625 bloco gerava três passos de tamanhos diferentes. A versão final interpola em linha reta da posição visual atual até a nova posição confirmada ao longo de 50 ms. Sem nova confirmação, o movimento para no último destino. A limitação de atraso e o reinício em teletransportes impedem que o jogador continue atravessando o mapa depois de uma correção grande.

`main.ts` avança o ponto visual antes da interação. A mira e o olho usam essa amostra. A câmera calcula a obstrução já na orientação nova; o cavaleiro e a montaria são posicionados a partir da mesma amostra, descontando a altura da sela. Em terceira pessoa, o cliente oculta a montaria local quando a câmera entra no modelo ou fica a menos de 1,05 bloco do olho. Para reaparecer, a câmera deve estar fora da caixa ampliada em 0,25 bloco e a pelo menos 1,35 bloco do olho. Essa diferença entre as distâncias de entrada e saída evita alternar a visibilidade junto à parede.

## 3. Sol, Lua e atmosfera

- Manter o período de 24.000 ticks, nascer a leste (+X), ocaso a oeste, Lua na direção oposta. Derivar a orientação do relógio do Mundo. Evitar saltos de brilho nas passagens de horizonte e na virada do dia.
- Sol: núcleo luminoso definido, variação radial suave, halo próximo e dispersão mais ampla, luz mais quente e espessa ao amanhecer/entardecer. Harmonizar horizonte, neblina e iluminação do terreno. Evitar transformar o céu inteiro em branco.
- Lua: contorno antisserrilhado, volume esférico com iluminação direcional, manchas de albedo e pequenas crateras estáveis no disco, brilho mais fraco que o do Sol. Usar referencial que não degenere no zênite. Não depender de textura externa. Estrelas ficam atrás do disco, tênues perto do horizonte e sob chuva/neve. Não criar uma fase lunar que reinicie a cada noite: o servidor só conserva o horário dentro do dia.
- Respeitar o estilo voxel. Um passe de céu, sem recursos remotos, sem criar texturas ou malhas por quadro. Restringir cálculos caros à área dos astros. Verificar 0, 6.000, 12.000 e 18.000 ticks, com e sem nuvens, e ausência de erros de compilação no WebGL.

`sunAngle` em `shared/src/math.ts` posiciona o Sol cerca de 12° acima do horizonte nos ticks 0 e 12.000. Nos testes de transição, usar a mudança de sinal da altura do astro, passar pelo zênite e pela virada 23.999 → 0. Comparar a luminosidade do centro solar com o halo e a do centro lunar com o Sol. Usar como controle a estrela que a base desenha dentro da Lua. Conferir separadamente chuva e neve; o servidor envia o clima e o cliente seleciona neve conforme bioma e altitude.

## 4. Batalha jogável

**Decisão de escopo:** duelo por turnos entre o ocupante da Esfera selecionada e uma criatura selvagem visível. O jogador já tem uma forma de escolher o combatente: a Barra rápida. Sem duelos forçados contra criaturas de outros jogadores. O mundo multijogador continua rodando.

1. Usar uma Esfera ocupada sobre uma criatura inicia o duelo (botão de uso ou toque). Usar no topo de um bloco continua soltando a criatura; usar uma Esfera vazia continua capturando. Mostrar dica curta na descrição da Esfera. Sem comando de Operador. Participam as 12 Espécies capturáveis do catálogo existente, inclusive as de `damage: 0`. Usar apenas os nomes, modelos e recursos do projeto.
2. O servidor confere jogador vivo, acordado, sem Montaria e fora do Espectador; Esfera ocupada de quantidade 1 no Slot ativo; adversário vivo, selvagem, capturável, livre de cavaleiro, dono, `kept` e disputa simultânea; mesma Dimensão, até 5 blocos e linha de visão. Reservar o adversário para um duelo. Pausar a IA incompatível e impedir que a criatura seja montada ou capturada no meio de um turno.
3. Mostrar os dois nomes conforme o Tema, PV atuais/máximos, turno, feedback do último golpe e ações. Oferecer pelo menos **Atacar**, uma escolha tática (defesa com contra-ataque ou golpe especial limitado) e **Fugir**. Teclado e toque devem funcionar sem acionar mineração, tiro ou soltura simultânea. Explicar o comando no próprio jogo e no README. Interface compacta em PT-BR, barras distinguíveis também pelos números, sem cobrir a mira e sem extrapolar a tela estreita.
4. As fórmulas de PV e dano de duelo são próprias para a batalha, separadas dos PV físicos (o voador de ID 6 só tem 3 no Mundo). Dano mínimo 1, PV limitados a [0, máximo], vantagem moderada entre elementos e resposta automática do oponente vivo. Evitar turno duplo e reenvio de finalização. O cliente só pede ações; servidor calcula a resposta, progresso e resultado. Devolver vitória, derrota ou fuga com mensagem clara. Não matar permanentemente o aliado, produzir espólios nem duplicar a criatura. Impedir recompensa repetida contra o mesmo alvo sem intervalo.
5. Abortar sem ganho ao perder a Esfera, trocar de Slot, afastar-se, perder o alvo, morrer, mudar de Dimensão, sair ou ficar inativo. Validar também no turno final. Liberar as duas reservas e a interface em todas as saídas. Não deixar duelos pendentes no banco. Nenhum pacote de inventário deve transferir uma recompensa para outra Esfera.

### Contratos entre cliente e servidor

| Momento | Decisão | Caso que reprova |
|---|---|---|
| Entrada | `interaction.ts` escolhe uma única ação; o Slot deve ser confirmado ou enviado antes dela. O servidor aplica os mesmos limites de uso em Sobrevivência e no Criativo. | O gesto inicia um duelo e solta ou ataca uma criatura; uma recusa acaba gastando a Esfera. |
| Turno | Associar a escolha ao duelo e ao turno esperados. Revalidar alvo e posse antes de aplicar dano ou encerrar. A inatividade conta a partir da última ação válida. | Um toque duplo executa dois golpes; um pacote antigo age sobre outro duelo; `INPUT` contínuo mantém a reserva ociosa. |
| Posse | Bloquear ou invalidar a reserva antes de substituir a Esfera, inclusive por outra idêntica. Cobrir troca de mão, descarte, seleção, escolha de item no Criativo e movimentação na janela. `cloneWindow` copia as pilhas. | Duas trocas no mesmo tick transferem a vitória a outra Esfera ou concedem duas evoluções. |
| Saída | Retomar controles e IA uma vez, preservando outras telas abertas. Usar nomes do Tema local e registrar a forma confirmada no guia. | Esc abre a pausa sobre a batalha; o foco fica preso; a partir do celular é preciso recarregar a página para andar. |

### Balanceamento e mensagens

- **Atacar (1):** o aliado ataca primeiro. A selvagem responde se ainda tiver PV. **Defender (2):** receber metade do dano arredondado e, se sobreviver, contra-atacar com fator 0,65. **Especial (3):** fator 1,65, dois usos por batalha. **Fugir (4):** encerrar sem evolução. As ações também têm botões.
- `shared/src/battle.ts` concentra as estatísticas. Dano-base = `16 × ataque / (ataque + 0,6 × defesa adversária)`. Multiplicar pela potência e pelo tipo, arredondar ao inteiro mais próximo, mínimo 1. Fogo vence Planta e Inseto; Planta e Elétrico vencem Água; Água vence Fogo; Inseto vence Planta. Vantagem ×1,25; desvantagem ×0,8; outros pares ×1. Cada espécie usa um tipo de duelo, mesmo se o guia listar dois.
- Exemplo de aceite: Charmander (24 PV) ataca Bulbasaur (28 PV) e causa 14; recebe 10 na resposta. Outro ataque encerra a luta, sem revide final. A Esfera 1603 vira 1613, nunca 1606 nessa mesma vitória.
- `INTERACT_ENTITY` pede o encontro. `BATTLE_STATE` comunica ID de duelo, participante, adversário, PV, usos restantes, turno e texto. `BATTLE_ACTION` exige exatamente sete bytes após o código da mensagem: ID do duelo (`u32`), turno (`u16`) e ação (`u8`, valores 0 a 3). Descartar mensagens de tamanho diferente. Reenviar o estado vigente se o turno já passou. `BATTLE_END` informa resultado, formas finais, evolução de cada lado, dano efetivamente descontado no último golpe e PV finais. O painel usa os nomes do tema local.
- A reserva pausa a IA, a física e a maturação do adversário. O mundo e o jogador continuam sujeitos à simulação. Após 400 ticks sem ação válida (20 s a 20 Hz), liberar a reserva. Vitória, derrota e fuga iniciam uma recuperação de 600 ticks (30 s) para o adversário; uma interrupção involuntária libera-o imediatamente.
- Na entrada com Esfera, verificar a linha dos olhos ao centro do alvo. Capim baixo pode receber o raio de um bloco sem impedir a visão da criatura. Nesse caso, priorizar o encontro para evitar uma soltura acidental. Uma parede sólida continua bloqueando o encontro. Na saída, anunciar uma única vez o resultado e devolver os comandos conforme as outras telas abertas.

## 5. Evolução e persistência

Aplicar as linhas possíveis com os modelos já fornecidos. São saltos entre as formas disponíveis no catálogo. Não inventar formas ausentes. Espécies finais e lendárias podem batalhar, mas não mudam de espécie.

| IDs comuns | Clássico | Expedição Aurora |
|---|---|---|
| 3 → 13 → 6 | Pinpim → Porção → Pirrê | Charmander → Charmeleon → Charizard |
| 2 → 15 | Buvana → Capivara | Bulbasaur → Venusaur |
| 4 → 8 | Fofão → Gelurso | Squirtle → Blastoise |

- Uma vitória por estágio como valor inicial para teste e balanceamento: evoluir a Esfera no mesmo Slot, quantidade 1. Registrar a nova forma no guia do Tema Aurora e mostrar o resultado. O estágio é a própria Espécie. Uma única vitória não pode atravessar duas etapas.
- Uma selvagem também evolui quando vence. Além disso, permitir maturação autônoma por tempo de simulação ativa (referência: 12.000 ticks por etapa). Distribuir prazos ou preservar uma população de formas iniciais para evitar conversão em massa. Suspender crescimento quando distante, em região descarregada, bebê, domesticada, montada, morta ou em duelo. Conservar tempo de crescimento do indivíduo ao gravar e restaurar o Mundo. Não usar tempo de relógio com o servidor parado.
- Na mudança em campo, verificar espaço para a nova caixa e adiar se houver colisão. Manter posição, orientação, fração de vida válida e condição de criatura solta, limpar estado de IA incompatível. Trocar a definição, dimensões, comportamento e visual de todos que já a veem. Evitar dois indivíduos no mesmo ponto. Respeitar as regras especiais de água e Esfera Mestra. Gravações antigas sem progresso continuam válidas.
- A Esfera conserva a forma alcançada ao soltar e recapturar. A maturação por idade pertence à vida em campo; a Esfera armazenada evolui ao vencer, sem contar idade guardada. Não sobrecarregar durabilidade de ferramentas nem alterar os IDs de itens salvos.
- Persistir a maturação e a evolução pendente por falta de espaço em `entityRecord` e `restoreEntity`. Separar esse prazo da idade de reprodução. Adiar se a região necessária estiver indisponível. Conferir a transição com um observador já presente e outro que chegue depois: ambos devem ver um único indivíduo da espécie nova, com a mesma caixa de mira.

O contador `growthTicks` avança durante a simulação elegível. No surgimento natural, um atraso inicial de 0 a 11.999 ticks distribui a primeira transição entre 10 e 20 minutos ativos a 20 Hz. Aplicar a mesma distribuição a selvagens elegíveis em gravações antigas sem esse campo. Preservar valores explícitos, inclusive zero. Após uma mudança de forma, o contador recomeça em zero. Uma etapa subsequente dura 10 minutos ativos se já houver espaço. Ao atingir o limite com espaço insuficiente, manter a etapa pendente inclusive após reinicialização e conferir o espaço a cada 20 ticks ativos.

Uma criatura solta de uma Esfera (`kept`) permanece no mundo e pode amadurecer em campo a partir de zero. Fica protegida de desafios de outros jogadores. Ao recapturar, a Esfera guarda a espécie atingida. O tempo parcial de maturação e os PV físicos pertencem ao indivíduo em campo e não passam para o item.

## 6. Verificação e entrega

| Cenário | Evidência exigida |
|---|---|
| Câmera e voo | Testes numéricos de projeção/colisão e captura em partida com os dois voadores. |
| Céu | Comparação visual em horários controlados, disco sem estrelas, chuva, console WebGL limpo. |
| Batalha | Partida real com Esfera e selvagem, entrada, turno, derrota ou vitória e fuga. Testar também alvo ocupado, fora de alcance, troca de Slot e desconexão no servidor. |
| Evolução | As três linhas, terminais, selvagem por idade e vitória, retomada de save, colisão, atualização do modelo, captura e soltura. |
| Regressões | `npm run typecheck`, `npm test -- --maxWorkers=1 --minWorkers=1`, `npm run test:integration`, `npm run build` e testes de navegador relevantes. Executar em mundo descartável. |

**Compatibilidade:** o protocolo passou de 2 para 3. Uma aba antiga não tem o painel necessário para responder ao duelo; o servidor pede que o jogador recarregue a página. Publicar cliente e servidor compatíveis juntos, em etapa separada. Os ensaios com comandos de operador usaram uma base descartável.

### Medições controladas

| Indicador | Base `4589711` | Após as correções |
|---|---:|---:|
| Amplitude horizontal da sela a 30 Hz, ambos os voadores | 26,247 px | 0,000 px |
| Amplitude horizontal a 60 Hz | 32,176 px | 0,000 px |
| Amplitude horizontal a 120 Hz | 43,717 px | 0,000 px |
| Deslocamento residual no eixo antigo após girar 90° | 2,963 blocos | 0,000 bloco |
| Pares permanentes de faces coplanares de cores diferentes por modelo | 4 | 0 |

Em cruzeiro a 12,5 blocos/s e com entregas regulares a 20 Hz, os dois modelos produziram o mesmo passo mínimo e máximo: **0,20833 bloco/quadro a 60 Hz** e **0,10417 a 120 Hz**. A variação relativa ficou em **0,00%** na precisão do ensaio. Essas medidas avaliam a interpolação em condições controladas. Perdas ou atrasos de pacotes ainda podem interromper o movimento do cenário.

### Partida no Chromium com Mesa

O teste `tests/e2e-web/sky-flight.spec.ts` usa um mundo local de seed 1337. Ele mede a amplitude da posição projetada da sela em cada eixo e retém a maior. O trecho de cada manobra dura pelo menos 1,5 s e três quadros. O teste também exige deslocamento real e verifica se o cavaleiro e a montaria permanecem visíveis.

| Montaria | Avanço lateral | Descida | Oscilação no avanço / na descida | Maior distância horizontal entre cavaleiro e montaria no avanço |
|---|---:|---:|---:|---:|
| [Charizard](realismo/charizard-depois.png) | 14,720 blocos | [9,885 blocos](realismo/charizard-descida.png) | 0,000 / 0,000 px | 0,0000 bloco |
| [Zekrom](realismo/zekrom-depois.png) | 14,720 blocos | [10,260 blocos](realismo/zekrom-descida.png) | 0,000 / 0,000 px | 0,0000 bloco |

| Charizard antes | Charizard depois |
|---|---|
| ![Base: cavaleiro sobre Charizard](realismo/charizard-antes.png) | ![Voo lateral sobre as árvores](realismo/charizard-depois.png) |
| **Zekrom antes** | **Zekrom depois** |
| ![Base: cavaleiro sobre Zekrom](realismo/zekrom-antes.png) | ![Zekrom após a curva e o voo lateral](realismo/zekrom-depois.png) |

### Céu no mesmo enquadramento

| Base | Depois |
|---|---|
| ![Sol com disco plano](realismo/sol-antes.png) | ![Sol ao meio-dia com centro luminoso e halo](realismo/sol-depois.png) |
| ![Lua com uma estrela no interior](realismo/lua-antes.png) | ![Lua com relevo e estrelas ao fundo](realismo/lua-depois.png) |

No ensaio sem terreno ou nuvens, a câmera aponta para o astro. O centro é a mediana do canal verde em 40 × 24 pixels; o halo é a mediana de um anel entre 34 e 54 pixels de raio. A diferença entre os percentis 90 e 10 mede o contraste central. As amostras servem para comparar os desenhos no mesmo renderizador, sem pretensão de medir luminosidade física.

| Cena | Tick | Centro | Halo | Contraste |
|---|---:|---:|---:|---:|
| [Sol a leste](realismo/leste.png) | 0 | 252 | 189 | 9 |
| Sol no alto | 6.000 | 252 | 170 | 5 |
| Sol a oeste | 12.000 | 252 | 189 | 9 |
| [Lua no crepúsculo](realismo/lua-entardecer.png) | 13.000 | 96 | 45 | 26 |
| Lua em céu limpo | 18.000 e 18.600 | 121 | 7 | 38 |
| [Lua com atenuação de chuva](realismo/chuva.png) | 18.000 | 47 | 7 | 14 |

O contraste no centro da Lua passou de **0 para 38** nas duas amostras de noite limpa. O teste registrou **zero pixels verdes saturados** e **zero variação** no interior da Lua ao adiantar em 1,5 s o relógio de cintilação das estrelas, inclusive ao crepúsculo. A condição de chuva mede a atenuação atmosférica; a neve por bioma não foi isolada nesse ensaio.

### Duelo e evolução

| Entrada pelo teclado | Último golpe e evolução |
|---|---|
| ![Duelo de Charmander contra Bulbasaur, com foco em Atacar](realismo/duelo.png) | ![Vitória, dano final, PV e nova forma na barra](realismo/evolucao.png) |

`tests/e2e-web/battle.spec.ts` confirmou que **Tab** alcança as ações, **1** ataca e dois ataques vencem o duelo com 14/24 PV no aliado e 0/28 no adversário. A única Pokébola mudou de 1603 para 1613 no índice 27, o primeiro da barra. Ao recarregar e entrar com o mesmo jogador, a Pokébola ainda continha Charmeleon.

No toque, **Desafiar** abriu o encontro com Squirtle. A defesa recebeu oito pontos de dano e devolveu seis. As quatro ações ficaram visíveis sem rolagem em [568 × 320](realismo/duelo-568x320.png). Em [320 × 640](realismo/duelo-toque.png), **Fugir** devolveu o controle do movimento e preservou a Pokébola 1603.

### Alcance da validação

- **Tipos e build:** ambos passaram. A primeira verificação de tipos apontou que o teste de visibilidade em `interaction.ts` também retorna as caixas de blocos parciais. O tipo foi corrigido e a verificação repetida com sucesso.
- **Unidades:** 654 testes passaram nos 84 arquivos da rodada completa. Depois, o cenário de captura e reserva foi corrigido para manter o alvo presente no mundo, e foram acrescentados dois casos: soltar e recapturar a forma evoluída e amadurecer uma criatura solta sem permitir desafios. Os 19 testes do [arquivo alterado](../tests/realismo-batalha.test.ts) passaram na repetição exclusiva dele. A cobertura atual soma 656 casos. Houve um aviso `MaxListenersExceededWarning` nos eventos `blur` e `visibilitychange` do ambiente de testes com DOM simulado.
- **Integração:** 43 verificações aprovadas e nenhuma falha com o servidor local. A leitura do mundo após reiniciar o servidor também passou (`PERSIST PASS`).
- **Navegador:** a primeira execução local abrangeu 122 casos, com 116 aprovações e seis falhas. Os dois cenários de batalha precisaram de ajustes de direção, tempo de navegação e rótulo de toque. A medição do brilho passou a usar um jogador próprio, câmera no olho e luz intermediária para não depender da partida anterior. Os outros três casos passaram isoladamente também na base.
- **Após a revisão:** os oito casos afetados passaram no Chromium com Mesa e janela virtual: céu, voo, teclado no duelo, toque no duelo, controles remapeados, brilho, balde e reconexão do tablet. Sete passaram na primeira tentativa; o de teclado passou após aguardar a nova página do tema. A execução completa do navegador ocorreu antes das correções consolidadas. Os testes de toque usaram emulação de tela e entrada.

### Como reproduzir no projeto

Com as dependências do projeto e o Chromium de testes instalados, execute na raiz da cópia de desenvolvimento:

```sh
npm test -- --maxWorkers=1 --minWorkers=1 tests/mounted-camera.test.ts tests/mounted-mesh.test.ts tests/realismo-fisica.test.ts
npm test -- --maxWorkers=1 --minWorkers=1 tests/realismo-batalha.test.ts tests/realismo-ui.test.ts
npm run test:web -- sky-flight.spec.ts battle.spec.ts --workers=1
```

O [preparo dos testes web](../tests/e2e-web/global-setup.ts) cria o mundo descartável e remove-o ao final. A [configuração padrão](../playwright.config.ts) usa SwiftShader. Para comparar as medições deste relatório no Linux, use Chromium em janela virtual com Xvfb, Mesa por software (`LIBGL_ALWAYS_SOFTWARE=1`) e os argumentos `--use-gl=angle --use-angle=gl --ignore-gpu-blocklist` no lugar das opções de SwiftShader. A configuração temporária usada no ensaio fica fora da entrega. A distribuição das estrelas e o número de quadros por segundo podem variar com o renderizador.

Os registros `[sela]` e `[camera]` vêm do [ensaio de projeção](../tests/mounted-camera.test.ts). Os valores `[céu]` e `[voo]` e as capturas vêm do [ensaio WebGL](../tests/e2e-web/sky-flight.spec.ts). A [partida de batalha](../tests/e2e-web/battle.spec.ts) cria uma Esfera de teste no Criativo e invoca uma selvagem; os controles de duelo são os mesmos da Sobrevivência.
