# Avaliação — CI pesado único no fim × CI contínuo/por PR

> **Errata (2026-12-30):** este documento foi corrigido após a entrega, quando o dono encontrou defeitos reais que escaparam para a `main` — contradizendo a afirmação original de "nenhum defeito escapado" (corrigida na seção de defeitos), e revelando que os tempos de parede incluíam longa parada ociosa (corrigido na linha do tempo) e que a projeção de custo do cenário contínuo assumia o workflow completo em todo push (refeita com a configuração híbrida adotada no workflow). Os dados originais medidos (tokens, durações dos runs, resultados dos testes) foram preservados como histórico; apenas as interpretações erradas foram corrigidas.

Avaliação da metodologia usada neste repositório para implementar as **1025 espécies canônicas** (issues #1–#42): **testes rápidos + validação funcional local por issue/lote, sem gate de CI/GitHub Actions, e um único teste pesado completo no final** — comparada à metodologia padrão de **CI contínua/por PR** (workflow `testes.yml` rodando em cada push/PR). Registro da issue #42.

## Desenho do eval

- **Unidade avaliada:** o repositório `heliowap/Marcocraft` (público), partindo de `origin/main` em `dddd651` até a entrega na `main` da implementação das 1025 espécies (fundações F1, F1b, F2a, F2b, F3a, F3b, F4, 32 lotes B01–B32 e #42).
- **Metodologia adotada (single heavy no fim):**
  - cada issue/lote foi implementado em worktree/worker próprio e fechado com testes direcionados (`tsc` + Vitest do lote/fundação), folha de contato (`invalid=0`) e validação funcional local; nenhum gate de CI por issue/push/PR;
  - ao final, uma única execução do teste pesado completo: `npm run check` (typecheck + Vitest), `npm run test:integration`, `npm run build` e o Playwright completo (`npm run test:web` / workflow `testes.yml` com seus 16 jobs, incluindo 12 shards de navegador);
  - após validação, push/merge final na `main`.
- **Metodologia comparada (CI contínua/por PR):** o workflow `testes.yml` (tipos, unidades, integração, build e 12 shards de navegador) rodando a cada push/PR, bloqueando o merge. Usamos como referência o histórico real do repositório (`gh run list`/`gh run view`) e o custo por execução do workflow; para simular o cenário contínuo, multiplicamos uma execução completa pelo número de pushes/PRs que a entrega teria (39 issues/lotes + integrações/merges).
- **Métricas:** lead time, minutos de runner/custo, tempo de feedback, defeitos/regressões (quando e onde foram pegos), tokens/re-trabalho, ruído/paralelismo (filas, cancelamentos) e estado final da `main`.

## Dados da execução deste mapa

### Entrega e paralelismo

- 39 issues de implementação (#2, #3, #4, #37, #38, #39, #40, #5–#36) + #41 (backlog, não implementado) + #42 (esta avaliação).
- **33 commits** entre `dddd651` e o commit de integração dos lotes (incluindo merges): 228 arquivos alterados, 56.926 inserções e 523 remoções antes dos docs de avaliação.
- **15 sessões de worker** em paralelo controlado (4 vCPU / 7 GB nesta máquina):
  - 6 fundações (#2 F1 na sessão principal; #37 F1b, #3 F2a, #38 F2b, #4 F3a e #39 F3b em worktrees);
  - #40 F4 em duas tentativas (a 1ª falhou por indisponibilidade do modelo do provedor, não por defeito de código; retomada finalizou);
  - 8 workers de lotes, cada um com 4 lotes Bxx (32 lotes no total), em worktrees isoladas e com commits próprios.
- Linha do tempo (horários locais de commit): primeiro commit de dados `6d2122f` em 12:10:46; fundações/F1–F3b integradas até 13:06:54; F4 `0a57470` em 15:13:36; 32 lotes integrados até 15:32; ajuste de integração de spawn `960198a` em 15:37:15 — **~3 h 26 min de parede total** até a árvore verde local, das quais **~1 h 46 min foram parada ociosa** na falha do F4 (indisponibilidade do modelo do provedor: as fundações ficaram integradas às 13:06:54, mas F4 só commitou às 15:13:36), restando **~1 h 40 min de trabalho ativo**. *(Corrigido na errata 2026-12-30: a redação original tratava as 3 h 26 como tempo de trabalho.)*

### Tokens reais (banco de sessões do OpenCode)

Consulta agregada a `session_v2` (`tokens_input`, `tokens_output`, `tokens_reasoning`, `tokens_cache_read`; valores cumulativos por sessão, incluindo leitura de contexto cacheada). O custo em `cost` ficou zerado no provedor (assinatura/Go); a coluna “equiv. API” usa a tabela do `opencode-go/deepseek-v4.1-flash` (entrada US$ 0,15/M, saída US$ 0,60/M, cache read US$ 0,003/M; reasoning tratado como saída para teto conservador).

| Grupo | Sessões | Input | Output | Reasoning | Cache read | Equiv. API (US$) |
|---|---:|---:|---:|---:|---:|---:|
| Sessão principal (F1 + orquestração/merges) | 1 | 3.667.392 | 200.555 | 219.126 | 105.967.360 | ~2,05 |
| Fundações (F1b, F2a, F2b, F3a, F3b) | 5 | 1.030.480 | 278.722 | 458.620 | 70.849.024 | ~1,07 |
| Piloto F4 (2 tentativas) | 2 | 336.827 | 36.043 | 56.012 | 8.817.408 | ~0,16 |
| Lotes B01–B32 (8 workers) | 8 | 2.137.984 | 375.443 | 419.718 | 60.842.752 | ~1,05 |
| **Total** | **16** | **7.172.683** | **890.763** | **1.153.476** | **246.476.544** | **~4,3** |

Observações:
- `tokens_input` é a soma de entradas de todas as chamadas (o mesmo contexto aparece várias vezes por causa de cache), não o pico de uma janela; o pico observado por worker ficou bem abaixo dos 400k do planejamento (os maiores volumes vieram de workers que leram muitos documentos/testes; o worker B05–B08 somou 633k de input cumulativo em várias chamadas).
- **Re-trabalho:** a tentativa falha do F4 custou ~279k input + 27k output; a retomada custou ~58k input + 9k output; o ajuste de densidade de spawn pós-integração custou uma edição pequena + 1 rodada de testes direcionados. O resto foi trabalho repetível. O custo repetível medido no F4 foi ≤5k tokens/espécie (ver `docs/piloto-f4.md`).
- O worker de fundação F2a (~195k input / 86k output) e F2b (~271k input / 55k output) foram os mais caros por exigirem geração/validação visual e procedural; os lotes em si são baratos porque modelo/retrato/voz/spawn/economia são derivados do catálogo.

### Testes e validação

- **Por issue/lote:** cada worker rodou `tsc -b` + testes do seu lote/fundação (25–37 testes por worker de lotes; 15 no piloto F4; 13–17 por fundação) e gerou a folha de contato do lote (32 folhas, todas `invalid=0`, `floatingExceptions=0`; a folha do piloto está versionada em `docs/piloto-f4/folha.svg`).
- **Check final local:** `npm run check` verde — **124 arquivos / 993 testes**, typecheck ok (Vitest 133,6 s com `--maxWorkers=2`).
- **Integração local:** `npm run test:integration` — **43 PASS / 0 FAIL** + `PERSIST PASS`; `npm run build` — verde em 9 s (bundle inicial ~1,32 MB bruto / ~352 KB gzip; 32 chunks lazy `bNN` de ~0,11 KB cada).
- **Playwright local:** a máquina tem 4 vCPU sem GPU (SwiftShader); a suíte completa de 127 testes com 1 worker não terminou em 30 min (49/127; testes de HUD/teclado chegaram a >90 s por evento, e o `perf.spec` mede 0,9 fps contra o limiar de >2 fps). A tentativa local foi interrompida por timeout e não foi usada como sinal final.
- **Teste pesado único (CI completo no fim):** `gh workflow run testes.yml --ref feat/pokemon-1025` — run **52822620214** (workflow completo: tipos, unidades, integração, build e 12 shards de navegador). **Resultado: sucesso**, 16/16 jobs verdes, parede de **7 min 17 s** (19:22:46Z–19:30:03Z) e **35,2 minutos de runner somados**; todos os 12 shards de navegador passaram (o mais lento, `navegador 9`, levou 7,12 min; `tipos` 0,28, `unidades` 0,93, `integracao` 0,97, `build` 0,45). O run completo do Playwright executou os 127 testes da suíte no runner hospedado, incluindo `perf.spec`, `hud.spec` e `screens.spec` que não caberam no timeout da máquina local sem GPU.

### Histórico de CI do repositório (referência para o contraponto)

- Run `52744489833` (push em `main` em 2026-12-30, commit `dddd651`): **sucesso**, 16 jobs, **31,8 minutos de runner somados**, **11 min 12 s de parede** (criado 11:53:49Z, concluído 12:05:01Z). Jobs rápidos: tipos 0,38 min, unidades 0,65, integração 1,03, build 0,30; 12 shards de navegador entre 1,67 e 4,95 min cada.
- Run `52822620214` (teste pesado único desta entrega, `workflow_dispatch` em `feat/pokemon-1025`): **sucesso**, 16 jobs, **35,2 minutos de runner somados**, **7 min 17 s de parede**; 12 shards de navegador entre 1,48 e 7,12 min.
- Runs anteriores no mesmo dia (repositório privado, bloqueio de gastos/billing): 8 falhas rápidas de 10–21 s (`52706624779`, `52651025128`, etc.) antes de o repositório ser tornado público; um dispatch manual (`52744278291`) foi cancelado por concorrência. Isso mostra o custo operacional/fila do CI contínuo em repositório privado e o ruído de notificações, mas não serve para medir o tempo de teste em si.
- Em repositório público, minutos de runner padrão do GitHub são gratuitos; ainda assim, o custo em tempo de parede/CPU e a limitação de concorrência existem. Em conta privada equivalente, 31,8 min × US$ 0,008/min ≈ US$ 0,25 por execução completa (sem contar armazenamento/artefatos).

### Projeção do cenário “CI contínuo/por PR”

*(Projeção refeita na errata 2026-12-30. A versão original assumia 45 execuções do workflow **completo** de 16 jobs — 45 × 35,2 ≈ **1.584 min de runner**, ~720 jobs, ~US$ 12,60 em conta privada — o que é irreal: na configuração híbrida adotada no `testes.yml`, os 4 jobs rápidos rodam em todo push, mas os 12 shards de navegador só rodam em push na `main`/`ci/**`, em PR e em dispatch.)*

Com a configuração híbrida, os mesmos ≈ 45 pushes/PRs custariam aproximadamente:

- **Jobs rápidos em todo push:** 45 × ~2,7 min de runner somados (tipos 0,28 + unidades 0,93 + integração 0,97 + build 0,45) ≈ **~121 min**;
- **Navegador só em PR/merge na main:** estimando ~10–12 execuções × ~32 min de runner somados dos 12 shards ≈ **~320–384 min**;
- **Total ≈ 440–505 min de runner** — cerca de um terço dos ~1.584 min projetados originalmente — contra os **35,2 min** que de fato aconteceram (1 execução completa no fim + validação local paralela);
- **~2–3 min de feedback rápido por push** (tipos/unidades/integração/build em paralelo) e ~7–11 min de parede só nos momentos de PR/merge (sem contar fila/limite de concorrência; o grupo `concurrency` cancela execuções antigas do mesmo ref, o que pode descartar validações);
- ~300–325 jobs e notificações (vs. ~720 na projeção original); em conta privada, ~US$ 3,50–4,00 de minutos de runner ao preço de US$ 0,008/min, além do risco de bloqueio por gastos como o observado.

Ou seja: o híbrido entrega feedback automatizado contínuo por uma fração do custo projetado antes, mas ainda assim não teria pego nenhum dos três defeitos escapados (ver seção seguinte) — eles estavam fora do alcance de qualquer teste automatizado da suíte.

## Defeitos, feedback e qualidade

- **Defeitos encontrados durante o desenvolvimento (antes do merge final):**
  - divergências de dados/ícones do PokemonDB: auditoria por 4 subagentes (dados, referências, PNGs) → 0 divergências;
  - violações específicas das fundações pegas pelos testes paramétricos dos próprios workers (ex.: F2a silhuetas/limites/fallback, F3a tetos/densidade, F3b drops/legados, F2b determinismo/RNG, F1b não revelar não vistos);
  - **defeito de interação entre lotes:** a curadoria de 32 lotes em paralelo alterou a soma de pesos de spawn; a checagem completa **local** `npm run check` (pós-integração dos lotes) pegou `bioma 7 land` sem legado e `water day` com 4,96% de legado (<5%). Corrigido em `960198a` com ajuste mínimo (restrição de bioma de Klawf/Iron Bundle e Staryu/Starmie noturnos) antes de qualquer push; detectado só na integração final, não em CI por PR isolado.
  - a falha do worker F4 foi indisponibilidade do modelo (`opencode-go/deepseek-v4.1-flash`), não defeito de código; a retomada validou o mesmo diff parcial.
- **Defeitos escapados para a `main`:** *(corrigido na errata 2026-12-30)* — a redação original dizia "nenhum até o fechamento desta avaliação", o que estava **errado**. Após a entrega, o dono encontrou **três defeitos reais que escaparam** de todos os gates automatizados (inclusive do CI pesado único verde, 16/16 jobs):
  1. **`PROTOCOL_VERSION` ficou em `3`** apesar da mudança de formato do protocolo (kind `u16`, byte de tema no `INIT`): os probes e2e usavam a versão literal hardcoded, o que escondeu o descasamento — teste e código concordavam no erro;
  2. **Victini (#494) faltou na lista de míticos** (`special.json`): entrou como spawn comum de peso 100 em vez de raro de peso 2 — defeito de dados que nenhum teste de formato/soma de pesos detecta;
  3. **Fidelidade visual das 1013 espécies:** nenhum worker abriu imagem de referência das espécies; o `invalid=0` da folha de contato só validava geometria (colisão/encaixe de blocos), não semelhança com a criatura. Resultado: criaturas irreconhecíveis (ex.: Roggenrola virou quadrúpede; Pidgey/Spearow cinza-azulados; quadrúpedes de B16 diferindo só na cor).
  
  **Classificação:** os três são defeitos de dados/requisito visual **fora do alcance dos testes automatizados** — o CI pesado único não os pegou, mas um CI contínuo por PR tampouco os pegaria, porque a suíte inteira passa com dados errados. A lição é que **gates de formato/dados (ex.: checar `PROTOCOL_VERSION` contra o literal do protocolo, validar listas de classificação contra a fonte canônica) e revisão visual humana das folhas de contato não são substituíveis por CI** — são gates de natureza diferente, que precisam existir independentemente da metodologia de integração.
- **Limitação de Feedback:** o modelo single-heavy concentra a detecção de regressões cruzadas no fim; neste mapa isso custou um ciclo curto de correção (~5 min) porque o teste rápido completo local foi rodado antes do push. Em mapas com 32 lotes concorrentes, um erro de integração que só apareça no Playwright final pode custar mais caro (retrabalho de várias branches); a mitigação adotada foi rodar `npm run check` completo após integrar os lotes e antes do CI pesado.

## Conclusão e recomendação

**Em quais condições “testes rápidos por issue + um único teste pesado no fim” vence:**

- muitas entregas pequenas e independentes (como os 32 lotes gerados a partir de uma fundação data-driven), com testes paramétricos baratos e validação local reproduzível;
- repositório/conta com minutos de CI limitados ou caros, ou fila de runners que atrasaria PRs paralelos;
- risco baixo de regressões cruzadas entre lotes isolados (ou possibilidade de rodar o `check` rápido completo localmente após cada onda de merge, antes do pesado);
- times/agentes que conseguem rodar `check` + validação funcional local com confiança.

**Em quais condições o CI contínuo/por PR é preferível:**

- mudanças frequentes em código compartilhado (servidor/cliente/protocolo) com alto risco de regressão cruzada;
- colaboradores externos/PRs não confiáveis, nos quais o gate de branch protection é necessário;
- quando o Playwright pesado é rápido e confiável em runners hospedados, e o custo de minutos é gratuito/aceitável;
- quando o feedback precoce por PR vale mais que a economia de minutos de runner.

**Recomendação para o próximo mapa** *(atualizada na errata 2026-12-30)*: adotar o **modelo híbrido** — jobs rápidos (tipos/unidades/integração/build) em **todo push** e o Playwright pesado restrito a **PR/merge na main** — que é a configuração agora implementada no `testes.yml`. O híbrido captura a maior parte do benefício do CI contínuo (feedback rápido de regressão em ~2–3 min por push, gate pesado nos momentos de integração) por ~440–505 min projetados nesta entrega, contra ~1.584 min do CI completo em todo push — e com muito menos ruído. O single-heavy puro segue mais barato em minutos (35,2 no fim + validação local), mas entrega feedback muito mais tarde.

Com qualquer uma das metodologias, manter as salvaguardas que **não dependem de CI** e que esta entrega mostrou serem insubstituíveis: (1) rodar o `npm run check` completo após integrar cada onda de merges e antes do teste pesado final (foi o que pegou o defeito de densidade de spawn); (2) reservar o Playwright completo para execução em runner com GPU/mais CPU (nesta máquina 4 vCPU/SwiftShader ele é o gargalo: 49/127 testes em 30 min; `perf.spec` não atinge 2 fps); (3) **gates de formato/dados explícitos** — versão de protocolo checada contra o literal usado nos probes, listas de classificação (míticos/lendários) validadas contra a fonte canônica — e **revisão visual humana das folhas de contato com imagens de referência**, pois os três defeitos escapados passariam por qualquer CI. Para alterações sensíveis de protocolo/servidor ou colaboração externa, o gate de PR no híbrido já cobre o caminho.

Sobre lead time: o **~1 h 40 min de trabalho ativo** (vs. 3 h 26 de parede com parada ociosa) reforça que o gargalo deste mapa foi disponibilidade de modelo e validação — não minutos de CI —, o que enfraquece ainda mais o argumento de economia de runner como razão para adiar todo o feedback.

## Limitações do eval

- Amostra única de um mapa (não estatisticamente representativa); o histórico de CI do repositório tem viés de conta privada/bloqueio de billing antes de tornar-se público.
- Tokens vêm do banco local do OpenCode: `input` é cumulativo por chamada com cache; picos por janela não são medidos pelo provedor; custo `cost` ficou zerado na assinatura, então o valor em US$ da tabela é uma equivalência pela tabela de preços do modelo, não faturamento real.
- A execução local do Playwright não pôde ser usada como sinal final nesta máquina (4 vCPU sem GPU); o resultado completo é o do workflow `testes.yml` no GitHub Actions (run `52822620214`, 16/16 jobs verdes), executado uma vez no fim como teste pesado único. O push/merge final na `main` pode disparar automaticamente o workflow de push da `main`; isso é consequência do gatilho existente no repositório, não um gate por issue/lote.
- Tempos de parede do GitHub Actions incluem fila/agendamento dos runners; a comparação de runner-minutos usa a soma dos 16 jobs do run de referência.
