# Arte voxel por espécie (redesenho de F2a)

Documento de desenho da nova infraestrutura de modelos, criada no handoff de
fidelidade visual. Substitui progressivamente os modelos puramente procedurais
de `model.ts`, que se provaram insuficientes: plano + paleta + jitter não
reproduzem os traços próprios de cada espécie (ver exemplos no handoff:
Roggenrola quadrúpede, Pidgey/Spearow cinza-azulados, quadrúpedes de B16
diferindo só na cor).

## Diagnóstico

O gerador procedural tem três limites estruturais:

1. **Sem dados por espécie.** Tudo vem de `plan/palette/size/seed`; duas
   espécies do mesmo plano diferem apenas por jitter aleatório.
2. **Paleta cega.** 4 slots fixos (`main/accent/belly/eye`) sem vínculo com
   regiões anatômicas reais; as cores eram derivadas do TIPO, não da arte da
   espécie — daí os cinza-azulados errados em pássaros marrons.
3. **Proporções aleatórias.** A semente escolhe ornamentos e proporções sem
   relação com a espécie; a forma resultante é um animal genérico.

A conclusão da Etapa 1 do piloto é: **o gerador precisa de dados autorais por
espécie**. Não existe atalho paramétrico que produza 1013 criaturas
reconhecíveis a partir de tipos/stats.

## Arquitetura

### Camadas

```
data/art/bNN.ts            fonte autoral legível (versionada, revisável)
        │  scripts/build-species-art.mjs  (valida + empacota, rodado no --check)
        ▼
packages/client/src/species/models/art-bNN.ts   GERADO, compacto, lazy
        │  batch.ts resolve: artesanais primeiro, procedural como fallback
        ▼
generateSpeciesModel(meta, art?)   shared: compila o descritor em ModelBox[]
```

- **Fonte autoral** em `data/art/bNN.ts`: uma entrada por espécie, escrita à
  mão com auxílio de referência visual. DSL de TypeScript com helpers de
  composição (espelhamento, cadeias, leques, degraus).
- **Compilação**: `scripts/build-species-art.mjs` valida (contagem de caixas,
  cores, partes válidas, peças dentro do porte) e emite os chunks compactos.
  `generate-species.mjs --check` passa a conferir também a sincronia arte↔
  chunks.
- **Runtime**: `batch.ts` injeta o descritor da espécie quando existe;
  `generateSpeciesModel(meta, art)` compila as caixas de forma determinística.
  Espécies sem arte autoral continuam no gerador procedural atual (fallback
  temporário até a cobertura total).

### DSL de composição (primitivos)

O renderizador só aceita caixas paralelas aos eixos — a estética voxel usa
escadas/degraus no lugar de rotações. Primitivos pensados para autoria rápida:

- `box(x, y, z, w, h, d, cor, parte)` — caixa absoluta, fundamento de tudo.
- `pair(x, ..., gap?)` — par espelhado em X (pernas, braços, asas, olhos).
- `chain(origem, passo, n, tamanhos, cor, parte)` — caudas, pescoços, corpos
  de serpente como sequência articulada.
- `fan(...)` / `steps(...)` — leques de asa/cauda e superfícies inclinadas em
  degraus.
- coordenadas relativas a âncoras nomeadas (`body`, `head`, `tail.base`):
  o descritor não depende de números absolutos frágeis.

Cada caixa compilada recebe `part` correta (`body/head/limb/tail/wing`) —
crucial para a animação (`render.ts` agrupa membros por lado/altura/fila e
balança asas/cabeça/cauda). Caixas deliberadamente soltas usam
`floating: true` com justificativa (ex.: ímãs do Magnemite, núcleo do
Roggenrola).

### Implementação (infra inicial, lote piloto)

Concretizado em `packages/shared/src/species/art.ts` + `data/art/bNN.ts`:

- O descritor `SpeciesArt` é um objeto `{ build(h), allowFewerBoxes? }`; o
  corpo chama os primitivos de `h` em ordem e eles acumulam as caixas
  (imperativo, determinístico). `box/pair/chain/steps` conforme o desenho;
  `fan` ficou fora da v1 (compor leques com `steps` por enquanto).
- **Âncoras**: cada primitivo com `opts.name` registra pontos — centro e
  faces (`corpo.top/base/front/back/left/right`), centros do par
  (`pernas.left/right`), extremos da cadeia (`cauda.base/tip` + centros
  `cauda.0..n`); `h.at('corpo.back', dx?, dy?, dz?)` devolve `[x,y,z]` para
  usar com spread (`h.chain(...h.at('corpo.back'), …)`), sem números mágicos
  repetidos; `h.anchor(nome, x, y, z)` registra pontos manuais.
- `floating: true` exige `opts.note` com a justificativa já na composição —
  o compilador reprova sem ela.
- `compileSpeciesArt(art, meta)` aplica a MESMA `normalizeBoxes` do gerador
  (agora em `species/normalize.ts`): o conteúdo preenche width×height do
  porte — a autoria trabalha em proporções, não em escala absoluta, e a
  forma é achatada/esticada conforme o porte declarado.
- Exceção ao piso de 10 caixas: `art.allowFewerBoxes: 'motivo'` no
  descritor; o compilador passa `minBoxes: 1` ao `validateSpeciesModel` e
  reprova a exceção quando ela se torna desnecessária (≥ 10 caixas).
- O chunk gerado guarda caixas quantizadas ×100 (`[x,y,z,w,h,d,parte,cor]` +
  nota das flutuantes); a validação roda DEPOIS do round-trip, então o
  validado é byte-a-byte o que o cliente compila em runtime.

### Cores por região

`colors` passa a ser um mapa de regiões nomeadas → hex, extraído da arte
oficial (PokémonDB) pelos fichas de referência. A `palette` de 4 slots
permanece para fallback/retrato clássico e derivados de gameplay, mas a arte
autoral usa cores por peça. Os retratos da Pokédex e a renderização em ambos
os temas consomem as mesmas caixas, então a cor certa por região aparece nos
três lugares.

### Orçamento

- 10–30 caixas por espécie (teto do renderizador; média alvo ~18–22 com
  espelhamento contando como 2). Espécies simples demais para 10 caixas
  serão exceção documentada e revisada (ex.: Ditto), não regra nova.
- Tamanho dos chunks, medido no piloto (14 espécies em 6 lotes, ainda sem
  compressão de pares espelhados): **310–450 B gzip por espécie**,
  ~650–1300 B brutos. Projeção de geração cheia (~32 espécies autorais):
  **~10–14 KiB brutos / 3,5–5 KiB gzip** por geração, carregados sob demanda
  (nunca no bundle inicial). O teto histórico de 2 KiB brutos/geração em
  `bench-models.mjs` foi calibrado para stubs de 113 B e precisará de
  reajuste consciente do dono; com compressão de pares espelhados (v1)
  os números caem mais ~25–35%. **Decisão pendente do dono no gate do
  piloto.**
  **Medição da infraestrutura (Ditto #132, única espécie):** 748 B brutos /
  527 B gzip o arquivo `art-b05.ts` inteiro, com ~21,4 chars por caixa
  (quantização ×100, cores deduplicadas por espécie). Projeção honesta para
  32 espécies/geração com média de ~20 caixas: **~15–18 KiB brutos / ~4–6 KiB
  gzip** — acima da faixa-alvo bruta de 4–10 KiB. Os dígitos dominam (8
  números por caixa); uma compressão de pares espelhados (caixas de `pair`
  reemitidas como marcador) reduziria ~25–35% no piloto típico, mas foi
  adiada para manter o formato legível na v1 — decidir com o dono junto do
  reajuste do teto de `bench-models.mjs` quando a cobertura escalar.

## Processo (Etapa 1 — piloto) e aceite

1. Ficha de referência por espécie (`/tmp/opencode/refs/<slug>.json`):
   silhueta, proporção, apoio, cores por região, 3–5 traços marcantes —
   produzida abrindo a arte oficial e o ícone.
2. Autoria do descritor + render da prancha (frente/lado/costas + referência
   lado a lado) → abrir o PNG → corrigir → repetir.
3. Revisão por quem não modelou, com os critérios do handoff:
   - silhueta e apoio corretos; cores nas regiões certas;
   - ≥3 traços marcantes visíveis;
   - reconhecível **sem o nome** por revisor que não viu a resposta;
   - distinta de evoluções e espécies parecidas;
   - conferida no jogo nos dois Temas visuais e no retrato da Pokédex;
   - dentro dos limites de desempenho.
4. Registro por espécie em `docs/lotes/arte-piloto.md`: aprovado/refazer,
   motivo, revisor. Sem abrir a imagem, o estado é "pendente".
5. **Parada obrigatória**: o dono aprova antes da escala.

## Não objetivos

- Não alterar os 12 modelos legados manuais.
- Não versionar imagens de referência.
- Não mudar a fórmula de kinds, spawn, voz ou gameplay — apenas geometria e
  cor por região.
