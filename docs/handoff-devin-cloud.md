# Handoff do Marcocraft para o Devin Cloud

## Ponto de retomada

Após a sessão local do Devin, a `main` permanece em `9afccf5`, com o [lote 16 publicado e 16 jobs verdes](https://github.com/heliowap/Marcocraft/actions/runs/53020348334). São **191 das 999 espécies da escala publicadas, além das 14 do piloto**. Faltam **808**.

| Lote | Estado na pausa | Onde retomar |
|---|---|---|
| 17 — Unova | O Devin refinou sete dos 12 modelos. As três fontes e os chunks sincronizados estão preservados. Falta fechar a leitura cega; Fraxure ainda foi confundido com Haxorus. | Commits `3729eaa` (primeira versão) e `eb16eee` (refinos); [diagnóstico por espécie](lotes/arte-escala-17.md). |
| 18 — Kanto | O Devin preparou 12 fichas temporárias, que não estão mais no caminho local. Não há modelagem nas fontes. | [Plano e notas recuperadas](lotes/arte-escala-18.md). Faixas B02 (#52–57), B03 (#63, #64, #66, #67) e B05 (#147–148). |

Para retomar em um checkout limpo, buscar `main` e `handoff/devin-cloud-arte-voxel` no remoto, criar uma branch `ci/arte-escala-17` a partir da `main` atualizada e aplicar, em ordem, `3729eaa094b0b9a411243e05920e16d200ada592` e `eb16eeeab9f069f3057759b673f37b45267adf4e` com `git cherry-pick`, se ainda não estiverem presentes. O registro atualizado da revisão fica neste rascunho até o aceite. Se retomar do checkout local usado pelo Devin, as sete alterações já estão no diretório de trabalho e a primeira versão é o commit equivalente `7b2f08f`; conferir `git status` e comparar as fontes antes de aplicar qualquer commit. Antes de começar o lote 18, conferir se cada espécie continua procedural e confirmar as faixas em [`scripts/species-batches.mjs`](../scripts/species-batches.mjs). Continuar em lotes de até 12, priorizando espécies conhecidas ou mais descaracterizadas.

## Fechar o lote 17

1. Retomar por **Fraxure** em `data/art/b19.ts`: destacá-lo de Haxorus na silhueta, no porte e na leitura das presas. Em seguida, concluir a leitura isolada de **Yamask** e confirmar os casos pendentes no [diagnóstico](lotes/arte-escala-17.md). Preservar as entradas autorais anteriores.
2. Abrir **arte oficial e ícone** de cada espécie. O catálogo [`data/pokemon/pokemondb.json`](../data/pokemon/pokemondb.json) registra a URL do ícone. Fazer as fichas de silhueta, proporção, apoio, cores por região e traços distintivos; abrir o PNG com a referência lado a lado. Recriar as fichas, pranchas e capturas necessárias: as evidências temporárias da sessão anterior não estão disponíveis no caminho original. Referências, capturas e gabaritos ficam fora do Git.
3. Enviar pranchas com rótulos e nomes de arquivo neutros a revisores que não modelaram as espécies e não sabem quais estão na prancha. Usar `scripts/contact-sheet.mjs --blind`; complementar frente/perfil/costas com ¾ e uma escala legível se necessário. Na última rodada, SWE 2.1 foi usado para implementação e DeepSeek V4.1 Flash do OpenCode Go (`high`) para verificação. Registrar o primeiro palpite, confiança e traços. O aceite precisa de **reconhecimento sem nome**, silhueta e apoio corretos, cores por região, pelo menos três traços visíveis e distinção das evoluções.
4. Gerar os chunks, validar o catálogo e comparar os descritores já existentes nos arquivos tocados com a base. A frente é `-Z`; deixar pequena sobreposição nas juntas após a quantização. Em `packages/client/src/species/render.ts`, canela, pé e garras do mesmo membro devem compartilhar pivô na passada.
5. Capturar e **abrir** as 36 imagens finais (Aurora, Clássico e Pokédex para cada espécie). O script usa um mundo descartável com rede, física e animação reais; outras criaturas ficam ocultas só na foto. Conferir luz ≥0,45 e usar vistas laterais ou em ¾ se houver oclusão. Para os fantasmas sensíveis ao sol, a rodada anterior usou uma cópia temporária do script que enviava `/time set 12555` após preparar o palco e esperava `hurtFlash === 0` antes da foto. O script do repo ficou intacto.

### Comandos de validação

Com Node 24, a partir da raiz:

```bash
npm ci --no-audit --no-fund
npx playwright install chromium --only-shell
mkdir -p /tmp/opencode
node scripts/build-species-art.mjs --write
node scripts/generate-species.mjs --check
npm test -- --maxWorkers=1 --minWorkers=1 tests/arte-voxel.test.ts tests/arte.test.ts tests/modelos.test.ts tests/species.test.ts
npm run typecheck
npm run build
```

Uma sessão Chromium por vez. Para capturar o lote, rodar em grupos com `node scripts/capture-species.mjs --kinds <lista> --out /tmp/opencode/arte-escala-17-em-jogo`: `1562,1563,1587`; `1607,1608,1609`; `1610,1611,1612`; `1633,1634,1635`. Sem `--theme`, o script gera as três vistas por espécie. Ao terminar as capturas, rodar `node scripts/bench-models.mjs --out /tmp/opencode/arte-escala-17-benchmark.json` sem outra sessão Chromium. Tetos: **1.450 KiB brutos / 400 KiB gzip iniciais**, **24 KiB brutos por geração** (incluindo o chunk compartilhado), **p95 ≤33,3 ms com 96 criaturas**. Se o SwiftShader oscilar acima da meta, repetir sem concorrência e comparar com a base; registrar também as rodadas altas.

## Publicação

- Registrar o aceite e as medições no arquivo do lote. Publicar cada lote aceito após a CI completa do **SHA exato** em `ci/**`: quatro jobs rápidos e doze shards de navegador. A suíte Playwright completa roda só no GitHub. Após `git fetch origin main`, conferir `git merge-base --is-ancestor origin/main HEAD`; publicar via `git push origin HEAD:refs/heads/main` sem força e acompanhar a CI da `main`. Se a base mudar, atualizar a branch e validar o novo SHA antes de publicar.
- O teste de duelo por teclado reaproveita a aproximação do teste por toque desde `26959ec`. No lote 15, um shard falhou em `npm ci` por timeout de rede no `better-sqlite3` e passou ao repetir o job no mesmo SHA. Distinguir falha de instalação de regressão na suíte.
- Não usar `generate-species.mjs --force-batches`, não alterar os 12 modelos legados manuais e não versionar `data/pokemon/icons` nem referências. Deploy e conversão de mundo ficam para pedido explícito.

Documentação de apoio: [arte voxel](arte-voxel.md), [folha de contato](folha-contato.md), [desempenho de modelos](desempenho-modelos.md) e [último lote publicado](lotes/arte-escala-16.md).
