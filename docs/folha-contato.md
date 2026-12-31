# Folha de contato dos modelos voxel (F2a)

Ferramenta para revisão barata de um lote/faixa de espécies em uma única imagem, sem WebGL e sem depender da pasta local de ícones. As referências são o catálogo compartilhado (dados compilados de `data/pokemon/pokemondb.json`/`.tsv` e `special.json`).

## Uso

```bash
# Um lote (B01..B32) em SVG
node scripts/contact-sheet.mjs --batch 1 --aprovador "Revisão de arte" --out /tmp/opencode/folha-b01.svg

# Uma faixa de números da Pokédex, só frente e lado
node scripts/contact-sheet.mjs --from 25 --to 60 --views front,side --out /tmp/opencode/faixa.svg

# Lista de kinds
node scripts/contact-sheet.mjs --kinds 1008,1009,1010 --out /tmp/opencode/escolha.svg

# PNG (usa Chromium/Playwright já instalado; sem servidor)
node scripts/contact-sheet.mjs --batch 1 --out /tmp/opencode/folha-b01.png

# Com a referência visual ao lado das 3 vistas (revisão de arte autoral)
node scripts/contact-sheet.mjs --kinds 1132 --refs --out /tmp/opencode/prancha-ditto.png
```

Opções: `--batch 1..32` (ou `--from/--to` em números 1..1025, ou `--kinds`), `--views front,side,back` (padrão fixo: as três), `--columns 6`, `--aprovador "Nome"`, `--out caminho` (`.svg` por padrão; `.png` quando a extensão pedir). O script imprime um JSON com `species`, `views`, `pxPerBlock`, `legacy`, `floatingExceptions` e `invalid`, e sai com código 1 se houver modelo inválido ou caixa solta sem justificativa.

## Referência visual (`--refs`)

Com `--refs`, cada célula ganha um painel extra à direita das vistas com a imagem de referência da espécie:

1. `/tmp/opencode/refs/<slug>.jpg` (arte oficial baixada pela ficha de referência), se existir;
2. senão o ícone do catálogo em `data/pokemon/icons/` (campo `image_file` de `pokemondb.json`, equivalente a `icons/<slug>.png`);
3. se nenhum existir, o painel marca `sem ref` e a folha segue normal.

`--refsize N` ajusta o lado do painel (padrão 86 px, o mesmo das vistas). A imagem é incorporada como **data URI base64 transitório** no SVG — e funciona também no PNG rasterizado via Playwright. **Imagens nunca são versionadas**: só atravessam o arquivo de saída. Sem `--refs` o comportamento é o de sempre: nenhum arquivo de imagem é lido.

Espécies com arte autoral (`data/art/bNN.ts`) renderizam o modelo autoral compilado — não o procedural — e a célula mostra a marca `arte autoral`; a validação respeita a exceção documentada `allowFewerBoxes` do descritor.

## Folha cega (`--blind`)

Com `--blind` a folha serve ao teste cego de reconhecimento (o aceite exige "reconhecível sem o nome"): as células escondem `#nnnn Nome`, kind, plano e porte, e ganham rótulos neutros (`amostra A`, `amostra B`…) embaralhados deterministicamente por seed derivada dos kinds — o revisor não infere pela ordem da Pokédex e a mesma seleção reproduz os mesmos rótulos. `--blind` vence `--refs` (a referência entregaria a resposta) e o rodapé marca "Folha cega para teste de reconhecimento".

O script carrega os módulos TypeScript via `tsx/esm/api` (já na árvore de dependências) e funciona sem build do cliente. A escrita em `packages/shared`/`packages/client` não é necessária para revisar.

## Vistas, escala e exceções

- **Vistas fixas**: `front` (frente, olhando de −Z), `side` (lado, de −X) e `back` (costas, de +Z), cada uma em uma janela de 86 px com a legenda embaixo. As caixas são desenhadas em ordem de profundidade e recortadas na janela.
- **Escala comum**: uma única `pxPerBlock = 86 / maior_dimensão_da_seleção` para todas as vistas e todas as espécies do recorte; espécies maiores aparecem proporcionalmente maiores. O valor aparece no cabeçalho.
- **Peças flutuantes**: o gerador não produz peças soltas; se um lote futuro marcar `floating: true` em uma caixa, ela é aceita pela validação (`floatingExceptions` em `packages/shared/src/species/model.ts`) e o script a lista por índice/parte na célula (`exceções: #n: parte`). Sem `floating: true`, a validação reprova a folha (`caixas soltas sem justificativa`). A justificativa deve constar na revisão do lote.
- **Legado**: os 12 modelos preservados manualmente (kinds 1–15 de `LEGACY_SPECIES`) não passam pelo gerador; a célula os marca como `Legado preservado` (exceção justificada, revisão no jogo em `entities.ts`/`mobs.ts`), sem tentar redesenhá-los como caixas geradas.
- **Cores**: cada célula mostra nome, número, kind, plano, porte (`W×H`), número de caixas e as quatro cores da paleta; erros de validação aparecem em vermelho e peças soltas em laranja.

## Aprovação e aceite

Cada folha traz no rodapé o campo **Aprovação responsável** preenchido por `--aprovador` (use o nome do responsável pela revisão do lote; sem a opção o campo fica explicitamente pendente como `revisão de arte do lote (informar --aprovador)`). O aceite de um lote usa a aprovação da folha de contato e **substitui o critério antigo de “reconhecíveis”**: o lote só é aprovado quando a folha do lote (ou da faixa que o cobre) é revisada com as vistas fixas, escala comum, exceções listadas e o campo de aprovação preenchido. O `--aprovador` também é útil para registrar quem revisou no histórico da tarefa/PR.

Não há dependência de ícones locais nem de arquivos de imagem externos; a folha é derivada do catálogo e das mesmas funções determinísticas usadas pelo cliente.
