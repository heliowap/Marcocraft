# Dados Pokémon (PokemonDB)

Dados e ícones extraídos de <https://pokemondb.net/pokedex/all> em **2026-12-30** (`fetched_at`: `2026-12-30T10:29:30Z`).

## Arquivos

- `pokemondb.json` — metadados + arrays `species` (1025 espécies canônicas) e `forms` (236 formas alternativas).
- `pokemondb.tsv` — as mesmas 1261 linhas na ordem original da página (cabeçalho + 1261 linhas), com a coluna `canonical` (`true`/`false`).
- `icons/` — 1215 PNGs únicos (120 × 112 px), nome = basename da URL de origem. Total ~7,5 MB.

## Schema do JSON

Chaves de topo: `source`, `fetched_at`, `counts`, `fields`, `type_names_pt`, `species`, `forms`.

Itens de `species` e `forms` (campos descritos em `fields`):

| Campo | Tipo | Conteúdo |
|---|---|---|
| `no` | int | Número da Pokédex Nacional |
| `name` | string | Nome de exibição no PokemonDB (inglês) |
| `slug` | string | Slug da URL do PokemonDB |
| `types` | string[] | Tipos em inglês |
| `total` | int | Total de stats base |
| `hp`, `atk`, `def`, `spa`, `spd`, `spe` | int | Stats base |
| `form` | string \| null | Rótulo da forma quando a linha é uma forma (`null` em linhas base sem rótulo) |
| `page_url` | string | URL da página no PokemonDB |
| `image_url` | string | URL do ícone no PokemonDB |
| `image_file` | string \| null | Caminho local relativo a `data/pokemon/` (`icons/<arquivo>.png`, nome = basename da URL); `null` quando o site não tem ícone |

O TSV usa as colunas: `no`, `canonical`, `name`, `form`, `slug`, `types` (separados por `|`), `total`, `hp`, `atk`, `def`, `spa`, `spd`, `spe`, `page_url`, `image_url`, `image_file`. Em `form`, linhas base sem rótulo ficam vazias; `image_file` fica vazio quando não há ícone.

## Contagens (`counts`)

- `canonical_species`: 1025 (números 1–1025, únicos, um por número)
- `alternate_forms`: 236
- `total_rows`: 1261
- `downloaded_icons`: 1215
- `rows_without_icon`: 46

Os 46 casos sem ícone são todos formas alternativas: `image_url` é o placeholder `https://img.pokemondb.net/s.png` e `image_file` é `null` (ex.: Mega Raichu X/Y, Mega Clefable, Mega Victreebel). Todas as 1025 espécies canônicas têm ícone; todos os `image_file` listados existem em `icons/`.

## Convenções

- **Tipos**: nomes em inglês (`Normal`, `Fire`, …) no campo `types`; o mapa `type_names_pt` traduz os 18 tipos para português (ex.: `Grass` → `Planta`, `Water` → `Água`, `Electric` → `Elétrico`).
- **Slugs especiais** (sem acento/pontuação): `nidoran-f` (Nidoran♀, nº 29), `nidoran-m` (Nidoran♂, nº 32), `farfetchd` (Farfetch'd, nº 83), `flabebe` (Flabébé, nº 669), `sirfetchd` (Sirfetch'd, nº 865).
- **Formas padrão rotuladas**: 40 das 1025 linhas canônicas têm `form` preenchido porque a linha padrão no site traz um rótulo (ex.: Deoxys `Normal Forme`). As demais canônicas têm `form: null`.
- `species` e `forms` separam as linhas pelo conceito de espécie canônica vs. forma alternativa, não apenas por `form != null`.

## Relação com o mapa (issue #1)

O escopo do mapa são as **1025 espécies canônicas** (uma por número da Pokédex Nacional), distribuídas nos 32 lotes. As **236 formas alternativas** ficam documentadas em `forms` e fora dos 32 lotes.

Os 12 Pokémon já existentes no Tema Aurora: 0001 Bulbasaur=Buvana, 0003 Venusaur=Capivara, 0004 Charmander=Pinpim, 0005 Charmeleon=Porção, 0006 Charizard=Pirrê, 0007 Squirtle=Fofão, 0009 Blastoise=Gelurso, 0010 Caterpie=Tecenho, 0019 Rattata=Luvar, 0025 Pikachu=Vuvu, 0382 Kyogre=Lambari, 0644 Zekrom=Brasilha.

## Observação

Os ícones em `icons/` são **referência visual** (arte oficial do PokemonDB para consulta), não assets finais do jogo.

No Git entram apenas `pokemondb.json`, `pokemondb.tsv` e este `README.md`; `icons/` fica como referência local fora do repositório (ignorado em `.gitignore`, conforme a revisão do plano). O JSON/TSV é a fonte que o gerador do catálogo deve consumir.
