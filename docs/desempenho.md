# Diagnóstico e plano de desempenho

## Condições e caminho crítico

Base `8073289`. Node 24, Linux, cinco CPUs visíveis com cota de quatro, 16 GiB de memória, sem swap e 30 GiB de disco livre. O início tinha 99% de CPU ociosa e 0% de espera de I/O na segunda amostra de vmstat. Sem fila local observável. A consulta do GitHub Actions retornou zero execuções e a listagem de runners retornou 403. Não foram alocados runners pagos. Não há workflow nem configuração de lint na base.

1. Começar com uma instalação pelo lockfile. Em seguida preparar Chromium em paralelo com Vitest e TypeScript. Só repetir a instalação se o lockfile, Node ou sistema mudar. Usar as versões locais de Vite e tsx, inclusive no diretório temporário.
2. Durante a edição, executar `npx vitest run tests/queue.test.ts` ou outro arquivo afetado. Rodar `npm run typecheck` junto dos testes quando houver CPU livre. O build produz arquivos nos mesmos diretórios do TypeScript. Separar as escritas ou executar em sequência. Congelar a revisão antes do navegador para impedir que o Vite recarregue arquivos incompletos.
3. Após a integração dos arquivos, executar testes de navegador com `npx playwright test` e os dois clientes WebSocket em um mundo independente. As portas 3100 e 25566 são usadas pelo Playwright. O comando `npm run test:integration` cria um servidor descartável em porta dinâmica e mantém o SQLite isolado. Reiniciar esse servidor somente depois da gravação, então conferir o marcador de ouro. O Playwright aguarda a saída dos processos reais antes de remover seu mundo temporário.
4. Manter um worker de navegador nesta máquina. Os testes compartilham o primeiro operador, a base SQLite e o terreno. O Chromium com SwiftShader sozinho ocupou mais de três CPUs. Para executar shards independentes em máquinas maiores, separar porta, diretório de mundo, operador e artefatos por worker e distribuir por duração histórica. Validar primeiro o tempo total com e sem shards.
5. Registrar em cada execução os instantes de enfileiramento, início, instalação, validação, término e integração. Preservar logs mesmo em falhas. Usar mediana e p95 por classe de máquina e cache após ao menos 20 execuções comparáveis. Se a previsão passar de 300 s, medir progresso por arquivo, CPU, RSS, I/O e filas, deixar a suíte ativa em segundo plano e trabalhar nas outras etapas. Exigir todas as verificações antes do merge.

## Metas em segundos

| Operação | Meta | Limite desejado |
|---|---:|---:|
| Caso individual | 2 | 5 |
| Arquivo | 5 | 15 |
| Módulo | 15 | 30 |
| Lint incremental | 5 | 15 |
| Tipagem incremental | 10 | 30 |
| Checagens rápidas | 30 | 60 |
| Unitários completos | 60 | 120 |
| Integração | 90 | 180 |
| E2E | 120 | 180 |
| CI completo | 180 | 300 |

## Evidências

- `npm run bench:start` conecta cinco clientes em sequência a um servidor local de teste, seed 1337. Cronometra da abertura do WebSocket ao 12º chunk distinto. Antes, em ms, 4134, 4126, 4083, 4078 e 4133. Na rodada intermediária, 494, 476, 479, 519 e 454. Na revisão final, 465, 509, 433, 447 e 453. A mediana caiu de **4126 para 453 ms** (9,1×). Os primeiros lotes de quatro passaram de 40 para quatro ticks de intervalo. A distância final e o limite de quatro por lote continuam iguais. O indicador exclui composição de malha e exibição na GPU.
- No cliente, invalidar a luz cem vezes antes da atualização agora deixa uma única entrada na fila. Uma resposta de worker não limpa a solicitação de malha mais recente. A resolução adaptativa tem limite inferior de 0,5 para telas com escala nativa de pelo menos 0,5. O contador de FPS passa a medir intervalos reais, sem o corte da física de 100 ms.
- Na rodada intermediária, após despejar água, a média do tick subiu de menos de 2 ms para 70 ms por janela de 200 ticks. O teto lateral de nível 6 permitia ao fluido continuar avançando no mesmo nível. Os testes de corredor falharam na base para água e lava. A correção usa o nível terminal 7. A sincronização do navegador consulta as filas e os workers em lugar de inferir estabilidade por uma janela de silêncio.

## Como interpretar as medições

O cronômetro local usa tempo monotônico desde a invocação do comando, incluindo a preparação de cada servidor e o encerramento dos processos. A instalação fria foi medida à parte, antes das repetições com cache local. O `npm ci` consumiu 8,14 s e a preparação do Chromium headless e FFmpeg consumiu 59,95 s. A preparação do navegador pode começar assim que o lockfile estiver instalado. Em máquinas novas, é o caminho mais longo até o início dos testes de navegador. Para um próximo CI, salvar o binário por versão de Playwright e sistema operacional, verificar o cache antes de instalar e registrar os tempos das filas do provedor.

A base tinha 33 testes unitários e 22 verificações da sessão WebSocket. Os tempos posteriores incluem os novos cenários. Uma execução intermediária do navegador levou 291,22 s com falhas e motivou a investigação do fluido. Não serve de referência de sucesso. A suíte do navegador usa SwiftShader. A transferência de chunks, o tempo da primeira imagem e a taxa de quadros durante a partida medem etapas diferentes.

A amostra é insuficiente para medir p95 de entrega ou projetar gasto mensal. O uso de CPU corresponde a segundos de CPU dos processos filhos divididos pelo tempo decorrido, com 100% por núcleo. O pico de RSS corresponde ao maior processo filho, sem somar processos simultâneos. A medição de memória do grupo inclui também ferramentas e outras atividades da sessão.

### Próximos experimentos

- A inicialização do navegador e os testes de portal excedem o orçamento individual. O portal constrói a estrutura por comandos com limite de envio e espera duas transições de dimensão. Manter o teste de percurso completo e medir separadamente a preparação de blocos, a geração do destino e a confirmação do servidor.
- O teste de renderização exige uma amostra de cinco segundos após estabilizar as filas. Transferir a medição de FPS para um runner com GPU quando houver um autorizado e comparar o mesmo hardware entre revisões. Manter o teste funcional em software.
- No roteiro WebSocket, substituir o espaçamento fixo de comandos por uma fila que acompanhe a janela de quatro mensagens e aguarde a confirmação de cada pré-requisito. Preservar o limite real de chat e a validação de persistência.
- Se o navegador continuar no caminho crítico, experimentar dois mundos isolados em runners distintos. Distribuir portal e medição de desempenho entre eles. Comparar o tempo desde o enfileiramento até o último resultado, incluindo a preparação duplicada.

## Comparação local

| Métrica | Antes | Depois | Ganho ou limitação |
|---|---:|---:|---|
| Entrada até 12 chunks, mediana | 4126 ms | 453 ms | 9,1× |
| Tempo até entrega | sem histórico | cerca de 23 min até a validação local | inclui diagnóstico, implementação e correções, sem base comparável |
| Parede do CI remoto | sem workflow | sem workflow | p95 indisponível |
| Feedback local, tipagem e unitários em paralelo | 5,45 s | 5,08 s | 0,37 s em uma amostra, com 50 testes em vez de 33 |
| Bloqueio contínuo de desenvolvimento acima de 5 min | sem registro | nenhum observado | as verificações longas rodaram em segundo plano |
| Ociosidade dos agentes | sem telemetria | sem telemetria | trabalhos divididos por módulo |
| Filas e locks | sem fila observada | sem fila observada | sem instrumentação de duração |
| Tempo de máquina local, CPU das verificações rápidas | 14,67 s | 16,02 s | +1,35 s |
| Tempo de máquina remota | 0 s | 0 s | nenhuma execução em runner |
| Uso médio de CPU nas verificações rápidas | ~269% | ~315% | aumentou o uso dos quatro núcleos disponíveis |
| Maior RSS de filho nas verificações rápidas | 423 MiB | 480 MiB | +57 MiB |
| Taxa de acerto do cache | indisponível | indisponível | dependências e navegador reutilizados |
| Sucesso no primeiro push | sem histórico de CI | sem histórico de CI | sem taxa estimável |
| Custo mensal | desconhecido | desconhecido | nenhum runner adicional contratado |

O build de produção foi concluído em 6,94 s. A preparação fria medida soma 68,09 s se executada em sequência. O servidor de integração e a validação rápida podem iniciar durante a preparação do navegador. O ganho de 9,1× se restringe ao carregamento de chunks. Não há base para afirmar redução de 2× no ciclo inteiro.

A integração passou de 28,66 s para 41,37 s com os testes adicionais de modos, voo, captura e soltura. Houve 43 verificações bem-sucedidas com dois jogadores, seguidas da leitura do bloco marcador após reiniciar o servidor. A validação do navegador foi incremental. Nove casos passaram na execução de 113,37 s, que expôs um problema com a direção da câmera após atravessar o portal. O teste do tema agora sincroniza a direção com os comandos pendentes e acompanha o alvo móvel. A repetição com o novo caso do livro de receitas passou em 24,63 s. No teste de renderização em software, foram 47 quadros na janela de cinco segundos, com 66 chamadas de desenho no instante da coleta. O desempenho em uma GPU física ainda precisa ser medido.

A rodada com tipagem, testes, integração e navegador em paralelo teve caminho crítico de 113,37 s, dominado pelo navegador. Esse tempo exclui as novas tentativas. Não houve uma medição contínua de CI frio bem-sucedido. Para a próxima rodada fria, a soma das preparações e dessa amostra de navegador dá 181,46 s antes de considerar fila e novas tentativas. O primeiro alvo de otimização é o cache do Chromium.

A última repetição conjunta de portal, tema com voo e fabricação no navegador passou em 50,85 s. Os 11 casos de navegador foram cobertos em rodadas incrementais.

## Degraus, itens e malhas

Base `b152370`. O ambiente tinha cota de quatro CPUs, 16 GiB de memória e 30 GiB de disco livre. Dependências e Chromium já estavam disponíveis. A inicialização local está incluída nos tempos de comando. Os tempos não medem fila de CI nem uma instalação fria.

A subida conserva a colisão imediata e desloca a câmera com velocidade limitada a 4,5 blocos/s e amortecimento final de 14/s. No primeiro quadro de 100 ms, um degrau isolado passa de 1 bloco de deslocamento visual para 0,45, descontada a oscilação normal da caminhada. O teste também simula previsões repetidas depois de receber a posição do servidor.

Na geração de malhas, a oclusão ambiente passa de 12 para 8 consultas por face e dispensa 14 arrays temporários. A segunda passagem só calcula iluminação e UV para as formas que os utilizam. Em Node 24, a mediana caiu de 17,32 para 11,88 ms por chunk (31,4%). Foram sete rodadas alternadas de 42 malhas, após aquecimento, com a seed 1337, incluindo terreno comum, Nether e uma mistura de blocos. A comparação dos buffers foi idêntica nos sete casos, com 52.144 vértices ao todo.

O inventário reutiliza a imagem de cada textura enquanto o atlas permanece o mesmo. Cem pedidos da mesma textura exigem uma codificação PNG. O livro de receitas indexa formas e suas versões espelhadas ao iniciar o jogo. A consulta deixa de percorrer todas as receitas para cada alteração da grade.

A verificação rápida levou 12,38 s, a integração com persistência levou 43,81 s e a compilação levou 14,60 s. Uma rodada de dez cenários de navegador levou 112 s em paralelo com outros testes. Rodar o navegador com renderização por software e simultaneamente compilar sob cota de quatro CPUs aumentou a variabilidade. O teste de quebrar e colocar bloco levou 18,8 s e o de captura, 19,2 s. Para comparar o custo de malha, use o teste isolado, sem misturar compilação ou banco no mesmo período.

Na janela de cinco segundos do Chromium com SwiftShader, a amostra da base registrou 60 quadros e a nova registrou 82. A carga visível variou de 160.130 para 93.296 triângulos, com 44 e 52 chunks residentes, respectivamente. O comando completo levou 23,57 s e 27,12 s. As duas amostras não bastam para estimar o ganho de FPS em aparelho físico. A rodada de ferramentas levou 61 s, incluindo 24,8 s do portal com duas transições entre dimensões.
