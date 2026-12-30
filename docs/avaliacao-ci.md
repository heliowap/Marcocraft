# Avaliação — CI pesado único no fim × CI contínuo/por PR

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
- Linha do tempo (horários locais de commit): primeiro commit de dados `6d2122f` em 12:10:46; fundações/F1–F3b integradas até 13:06:54; F4 `0a57470` em 15:13:36; 32 lotes integrados até 15:32; ajuste de integração de spawn `960198a` em 15:37:15 — **~3 h 26 min de parede** até a árvore verde local.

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

### Projeção do cenário “CI contínua/por PR”

Se cada uma das 39 issues/lotes e cada integração/merge tivesse passado pelo workflow completo (≈ 45 execuções, incluindo re-trabalho), teríamos aproximadamente:

- **~1.584 minutos de runner** (45 × 35,2 min, usando o run pesado desta entrega; ~1.431 se usar a referência de 31,8 min), contra **1 execução completa no fim** (35,2 min de runner no CI + validação local paralela);
- **~7–11 min de espera de parede por PR** (sem contar fila/limite de concorrência; o grupo `concurrency` cancela execuções antigas do mesmo ref, o que pode descartar validações);
- ~45 × 16 = ~720 jobs e notificações; em conta privada, ~US$ 12–13 de minutos de runner ao preço público de US$ 0,008/min (45 × US$ 0,28 ≈ US$ 12,60), além do risco de bloqueio por gastos como o observado.

## Defeitos, feedback e qualidade

- **Defeitos encontrados durante o desenvolvimento (antes do merge final):**
  - divergências de dados/ícones do PokemonDB: auditoria por 4 subagentes (dados, referências, PNGs) → 0 divergências;
  - violações específicas das fundações pegas pelos testes paramétricos dos próprios workers (ex.: F2a silhuetas/limites/fallback, F3a tetos/densidade, F3b drops/legados, F2b determinismo/RNG, F1b não revelar não vistos);
  - **defeito de interação entre lotes:** a curadoria de 32 lotes em paralelo alterou a soma de pesos de spawn; a checagem completa **local** `npm run check` (pós-integração dos lotes) pegou `bioma 7 land` sem legado e `water day` com 4,96% de legado (<5%). Corrigido em `960198a` com ajuste mínimo (restrição de bioma de Klawf/Iron Bundle e Staryu/Starmie noturnos) antes de qualquer push; detectado só na integração final, não em CI por PR isolado.
  - a falha do worker F4 foi indisponibilidade do modelo (`opencode-go/deepseek-v4.1-flash`), não defeito de código; a retomada validou o mesmo diff parcial.
- **Defeitos escapados para a `main`:** nenhum até o fechamento desta avaliação; o push final ocorre após o teste pesado único verde.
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

**Recomendação para o próximo mapa:** manter o modelo adotado para ondas de lotes isolados, com **duas salvaguardas baratas**: (1) rodar o `npm run check` completo (typecheck + Vitest) **uma vez após integrar cada onda de merges** e antes do teste pesado final (foi o que pegou o defeito de densidade de spawn); (2) reservar o Playwright completo para **uma única execução pesada final** em runner com GPU/mais CPU (ou workflow dedicado), já que nesta máquina 4 vCPU/SwiftShader ele é o gargalo (49/127 testes em 30 min; `perf.spec` não atinge 2 fps). Para alterações sensíveis de protocolo/servidor ou colaboração externa, usar CI por PR apenas nesses caminhos — não em todos os 32 lotes.

## Limitações do eval

- Amostra única de um mapa (não estatisticamente representativa); o histórico de CI do repositório tem viés de conta privada/bloqueio de billing antes de tornar-se público.
- Tokens vêm do banco local do OpenCode: `input` é cumulativo por chamada com cache; picos por janela não são medidos pelo provedor; custo `cost` ficou zerado na assinatura, então o valor em US$ da tabela é uma equivalência pela tabela de preços do modelo, não faturamento real.
- A execução local do Playwright não pôde ser usada como sinal final nesta máquina (4 vCPU sem GPU); o resultado completo é o do workflow `testes.yml` no GitHub Actions (run `52822620214`, 16/16 jobs verdes), executado uma vez no fim como teste pesado único. O push/merge final na `main` pode disparar automaticamente o workflow de push da `main`; isso é consequência do gatilho existente no repositório, não um gate por issue/lote.
- Tempos de parede do GitHub Actions incluem fila/agendamento dos runners; a comparação de runner-minutos usa a soma dos 16 jobs do run de referência.
