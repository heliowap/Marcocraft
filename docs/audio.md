# Áudio do Marcocraft

Para ouvir sem abrir uma partida, execute `node scripts/export-audio.mjs [pasta] [Pokémon|Clássico]` na raiz com as dependências do projeto e o Chromium do Playwright instalados. Abra `dist/audio/index.html` ou envie esse arquivo sozinho. Ele contém os WAV mono PCM de 16 bits a 24 kHz e os espectrogramas. A mesma pasta contém cada WAV e PNG separado e `metrics.json` (com o filtro usado). Nada disso entra no pacote do jogo.

### Filtros de exportação (aplicados antes de sintetizar)

Use `--help` para a lista. Os filtros aceitam argumentos ou variáveis de ambiente equivalentes e são aplicados à lista de nomes/metadados **antes** de construir versões ou renderizar: o custo é proporcional ao filtro, não às 1025 espécies.

| Argumento | Ambiente | Exemplo |
|---|---|---|
| `--theme=Pokémon\|Clássico\|aurora\|classic` | `EXPORT_THEME` | `--theme=Clássico` |
| `--species=nome,slug,25,1-31,kind:9` | `EXPORT_SPECIES` | `--species=pikachu,25` |
| `--batch=b06` (ou `--batch=6,b01-b05`) | `EXPORT_BATCH` | `--batch=b06` |
| `--limit=N` | `EXPORT_LIMIT` | `--limit=5` (máximo de eventos/peças selecionados) |
| `--out=pasta` | `EXPORT_DIR` | `--out=dist/audio` |

O primeiro e o segundo argumentos posicionais continuam sendo pasta e Tema. Números em `--species` são o número da Pokédex (para as três criaturas clássicas sem número use `kind:9`, `kind:10`, `kind:11`); nomes aceitam o nome oficial, o apelido clássico ou o slug. Os lotes são `b01` a `b32`, os mesmos intervalos de `species/bNN.ts` (documentados em `SPECIES_BATCHES` em `audio/voice.ts`). Sem filtro de Tema, um filtro de espécie/lote traz as versões do som nos dois Temas. Música e efeitos sem espécie ficam de fora quando há filtro de espécie ou lote. `--limit` corta a seleção antes da expansão das versões e da renderização; o critério de custo é o tempo de enfileirar notas em `metrics.json` (`timing`), e cada item selecionado renderiza no máximo as suas versões de chamado. Para uma amostra barata, prefira `--theme` + `--species`/`--batch` + `--limit`; o export completo dos 1025 é o caso mais caro.

**Preset, variação e WAV.** São três coisas distintas:

1. **Preset determinístico** (`voicePreset` em `audio/voice.ts`): derivado da espécie (seed, `hz`, `size`, `rasp`, `bend`, `pulses`, `breath` e tipos), sem `Math.random`; inclui as sílabas e o chamado clássico. A mesma espécie sempre obtém os mesmos parâmetros.
2. **Variação por chamado**: cada `mob_idle_<kind>` procedural tem 2 ou 3 versões determinísticas; `sound(nome, tema, rng?)` sorteia uma a cada chamado. Na partida o RNG padrão é `Math.random`; testes e chamadas reproduzíveis podem passar um RNG semeado (`createRng`/`seedFrom` em `audio/random.ts`). O Mixer também aceita `{ random }` para variar ruído, tom e offset; com `random` (ou `deterministic: true`), ele soma as camadas em cadeias binárias para o `OfflineAudioContext` do Chromium não variar por ordem de soma. O jogo usa o grafo direto por padrão.
3. **WAV exportado**: é um arquivo fixo por preset/filtro. A exportação deriva uma semente estável de `tema + evento/peça + versão` e a entrega ao Mixer, ao `sound()` clássico e ao sorteio de versões; o mesmo filtro produz os mesmos bytes de WAV (os tempos em `metrics.json` variam com a máquina). O `index.html`/PNG também são estáveis para o mesmo conjunto selecionado.

## Uso no cliente

- `new Audio(settings)` uma vez por página. O primeiro gesto cria o contexto; a aba oculta o suspende. `play(nome, x?, y?, z?, volume?)` toca no centro ou em coordenadas do Mundo em blocos. Volume linear, padrão 1. Eventos desconhecidos ficam silenciosos.
- `setListener(x, y, z, yaw, pitch)` recebe posição e ângulos em radianos após atualizar a câmera. `surroundings(world, entities.values(), noite, chuva)` atualiza a paisagem sonora; sem argumentos volta ao menu. `setMusic(boolean)` e `setAmbient(boolean)` controlam a trilha e os novos efeitos ambientais.
- `onHear(nome, posição?)` avisa cada efeito a até 16 blocos, mesmo com o volume zerado: é a fonte das legendas (`ui/captions.ts`). Evento novo fora da interface precisa de texto em `audio/captions.ts`, a menos que siga `ação_material` ou `mob_estado_N`; o teste cobra.
- Preferências de 0 a 1, passo 0,01: `volumeMaster` 0,8; `volumeMusic` 0,22; `volumeBlocks` 1; `volumeMobs` 0,85; `volumePlayer` 1; `volumeAmbient` 0,6; `volumeUi` 0,75. A mudança vale também para sons em curso.

## Fontes e escolhas de desenho

As referências de volume, altura e alcance estão em [S-47 a S-53 e S-86](paridade.md). Os outros números abaixo são escolhas do projeto, sem fonte de paridade. Todo sinal nasce de osciladores e ruído filtrado; não há gravações ou melodias externas.

`audio/events.ts` liga cada ação à ressonância e ao atrito do material. `plant` inclui folhas, `cloth` inclui lã e fibra. `mob_idle_N`, `mob_hurt_N` e `mob_die_N` usam o número da Espécie (kind) nos dois Temas: os 15 mobs clássicos mantêm os kinds 1–15 (1 Vuvu, 2 Buvana, 3 Pinpim, 4 Fofão, 5 Lambari, 6 Pirrê, 7 Luvar, 8 Gelurso, 9 Esquálido, 10 Ossarco, 11 Surrão, 12 Tecenho, 13 Porção, 14 Brasilha, 15 Capivara) e as 1013 espécies novas usam `1000 + número da Pokédex`. O catálogo aceita `attack_weak`, `attack_strong`, `attack_crit` e `attack_sweep`. Eventos de combate vêm do servidor. Não há som na seleção da Barra rápida. O mundo Clássico não ganha as espécies novas (a elegibilidade de spawn/captura continua só no mundo Pokémon), mas o áudio delas existe nos dois Temas visuais dentro de mundo Pokémon.

O servidor envia quebra, colocação, dano, abertura e fechamento de baú pelo protocolo de som já existente. O cliente detecta interruptor e lâmpada pela mudança de bloco. A cada 680 ms procura a fonte próxima de cada tipo no volume de 9 × 7 × 9 blocos em torno da câmera. O fogo crepita na fornalha acesa; o trovão é ocasional durante chuva a céu aberto. O Mundo não tem bloco independente de fogo nem estado de tempestade.

`audio/mixer.ts` limita os efeitos a 32 vozes simultâneas, cada qual com camadas sincronizadas. Há uma curva de saturação suave na saída, ataque e queda por camada e desconexão no final. A música tem canal próprio. As nove partituras de `audio/music.ts` duram 16 compassos cada: quatro diurnas, duas noturnas, uma no menu, uma no Nether e uma em cavernas escuras abaixo de 50 blocos. O relógio de áudio agenda até 600 ms à frente a cada 150 ms, com 75 a 210 segundos de pausa entre peças no mesmo lugar. Uma troca de lugar encerra a peça com redução gradual do volume.

## Tema Pokémon e Tema clássico

`sound(nome, emAurora?, rng?)` e `Music` escolhem o conjunto pelo Tema. O Tema Pokémon troca só o que lhe é próprio e recorre aos sons comuns no resto; o Tema clássico usa as vozes clássicas, mas agora também tem sons procedurais para as 1013 espécies novas (no mundo Pokémon). As 12 vozes manuais (`audio/aurora-events.ts`) e os 15 chamados manuais clássicos (`audio/events.ts`) são preservados, assim como os efeitos especiais.

- **Vozes (`audio/aurora-events.ts`, `audio/voice.ts`):** cada Espécie do guia diz o nome, como no desenho. `say` monta sílabas: ruído da consoante e uma onda dente de serra por três ressonâncias da boca (`Layer.mouth`), que deslizam de uma vogal a outra. `size` desloca as ressonâncias, `hz` é a altura e `rasp`, a rouquidão. As legadas mantêm suas frases manuais; as 1013 novas usam `voicePreset` determinístico (sílabas, `hz`, `size`, `rasp`, `bend`, `pulses`, `breath`) e têm 2 ou 3 versões idle, além de hurt e die. O Tema clássico gera `mob_*` procedural sem boca, com os mesmos parâmetros do preset.
- **Características por tipo:** `typeAccents` acrescenta camadas próprias ao som procedural (faíscas elétricas, crepitar e calor de fogo, bolhas/onda de água, folhas, gelo, impacto de lutador, bolhas de veneno, baque de terra, asa, brilho psíquico, zumbido de inseto, pedras, sussurro fantasma, rugido de dragão, rumor sombrio, metal, sinos de fada e sopro normal). Tipos secundários entram mais fracos.
- **Carregamento sob demanda:** `auroraEvents` e `classicEvents` são mapas preguiçosos (`audio/lazy.ts`): o import monta só os efeitos fixos e os nomes; cada `mob_idle/hurt/die_<kind>` é construído na primeira consulta e fica em cache. O boot não monta os 1025 × 3 sons.
- **Efeitos:** captura (arremesso, luz, três balanços, trava e festa, 3,9 s), soltura (`release`, também com som próprio no clássico), Pokédex, nível, experiência, coleta, clique, renascimento, morte e golpes.
- **Legendas (`audio/captions.ts`, `ui/captions.ts`):** `captionOf(nome, especie, emAurora?)` recebe o Tema; as legendas usam o nome oficial no Aurora e o apelido das 12 legadas no Clássico, e existem para todas as 1025 espécies nos dois Temas. Interface, música e eventos desconhecidos não têm legenda.
- **Trilha (`audio/aurora-music.ts`):** oito peças escritas em compassos e acordes. A cena `battle` começa em um golpe com força ouvido a até 16 blocos, repete sem pausa e termina 14 s depois do último; o lugar volta a ter música após 20 s.

As composições e as vozes são originais do Marcocraft e sintetizadas. Não use gravações, melodias nem vinhetas da série ou dos jogos.

## Como conferir

`tests/audio.test.ts` verifica nomes do servidor, materiais, volumes, relógio, as 1025 espécies com idle/hurt/die válidos nos dois Temas e o sorteio reproduzível com RNG semeado. `tests/voice.test.ts` cobre o boot preguiçoso (nenhum som dinâmico construído no import), preset determinístico sem `Math.random`, características por tipo, lotes `b01`–`b32`, filtro de exportação (argumentos e ambiente), elegibilidade do mundo Clássico e a existência de áudio das espécies novas nos dois Temas. `tests/captions.test.ts` cobre as legendas das 1025 espécies nos dois Temas. `tests/e2e-web/audio.spec.ts` renderiza uma fonte à direita longe da origem e gira o ouvinte, verifica silêncio fora de alcance e volume zerado, e confere voz/legenda nos dois Temas e render offline reproduzível com Mixer semeado. O exportador usa o mesmo Mixer em `OfflineAudioContext`. A duração inclui a cauda; `initial` e `end` são os instantes em segundos da primeira e última amostras acima de 0,0001 em módulo. Pico e RMS são lineares. O custo é o tempo de enfileirar notas por janela não vazia, sem a renderização do sinal. Na partida, o ruído e a pequena variação de tom mudam a cada execução; na exportação filtrada são semeados e estáveis. A tabela de medição abaixo foi feita antes da F2b, com os 15 mobs clássicos.

Validação local da F2b (30/12/2026): `node --check scripts/export-audio.mjs` e `node scripts/export-audio.mjs --help` passaram; `npm run check` ficou verde; o export filtrado `--theme=Clássico --species=pikachu` (e a forma posicional equivalente) gerou só os três eventos da espécie e os mesmos sha256 de WAV nas duas execuções; `--theme=Pokémon --species=ivysaur --limit=1` gerou só as duas versões de `pokemon Ivysaur chama`; `--theme=Clássico --batch=b06 --limit=1` gerou só `mob_idle_1152`; `tests/e2e-web/audio.spec.ts` passou (2 testes, em portas alternativas para não colidir com outro worktree). O export completo dos 1025 não foi executado.

### Medição no Chromium, 29/12/2026

Amostras isoladas, sem posição, com os volumes padrão e multiplicador de evento 1. Para cada categoria, a mediana usa o elemento central superior da lista de RMS por arquivo, em ordem crescente. Valores em dBFS calculados com `20 log10(RMS)`. Não são LUFS.

| Grupo | Arquivos | Pico máximo linear | RMS mediano (dBFS) |
|---|---:|---:|---:|
| Blocos | 72 | 0,617 | −34,5 |
| Criaturas | 45 | 0,269 | −34,9 |
| Jogador | 33 | 0,367 | −34,0 |
| Ambiente | 7 | 0,115 | −43,5 |
| Interface | 3 | 0,109 | −38,4 |
| Música | 9 | 0,051 | −43,5 |

Nenhuma amostra atingiu 1 em módulo. Efeitos: 79 a 2.515 ms, silêncio inicial de 4,04 a 6,25 ms. Música: 55,83 a 83,75 s, silêncio inicial de 11,63 a 88,79 ms. O agendamento de notas em 421 janelas não vazias teve p95 de 0,5 ms e máximo de 13,9 ms no contexto offline. Essa medida não inclui o desenho do quadro, a preparação da partitura nem o custo do dispositivo físico.

Na inspeção dos espectrogramas, o metal sustentou uma faixa estreita; o vidro mostrou parciais mais altas e fragmentos separados. O cascalho mostrou uma sequência de impactos mais definida que a areia. Entre as vozes em repouso, por exemplo, a Buvana produziu um único arco grave descendente e o Pinpim três pulsos agudos ascendentes. Resta julgar de ouvido a identificação durante a partida, o conforto em sessões longas, a mistura de muitas fontes e a reprodução em alto-falantes pequenos.
