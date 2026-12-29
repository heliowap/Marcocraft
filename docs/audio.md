# Áudio do Marcocraft

Para ouvir sem abrir uma partida, execute `node scripts/export-audio.mjs [pasta] [Pokémon|Clássico]` na raiz com as dependências do projeto e o Chromium do Playwright instalados. Abra `dist/audio/index.html` ou envie esse arquivo sozinho. Ele contém os WAV mono PCM de 16 bits a 24 kHz e os espectrogramas. A mesma pasta contém cada WAV e PNG separado e `metrics.json`. É possível passar outra pasta como argumento. Nada disso entra no pacote do jogo.

## Uso no cliente

- `new Audio(settings)` uma vez por página. O primeiro gesto cria o contexto; a aba oculta o suspende. `play(nome, x?, y?, z?, volume?)` toca no centro ou em coordenadas do Mundo em blocos. Volume linear, padrão 1. Eventos desconhecidos ficam silenciosos.
- `setListener(x, y, z, yaw, pitch)` recebe posição e ângulos em radianos após atualizar a câmera. `surroundings(world, entities.values(), noite, chuva)` atualiza a paisagem sonora; sem argumentos volta ao menu. `setMusic(boolean)` e `setAmbient(boolean)` controlam a trilha e os novos efeitos ambientais.
- `onHear(nome, posição?)` avisa cada efeito a até 16 blocos, mesmo com o volume zerado: é a fonte das legendas (`ui/captions.ts`). Evento novo fora da interface precisa de texto em `audio/captions.ts`, a menos que siga `ação_material` ou `mob_estado_N`; o teste cobra.
- Preferências de 0 a 1, passo 0,01: `volumeMaster` 0,8; `volumeMusic` 0,22; `volumeBlocks` 1; `volumeMobs` 0,85; `volumePlayer` 1; `volumeAmbient` 0,6; `volumeUi` 0,75. A mudança vale também para sons em curso.

## Fontes e escolhas de desenho

As referências de volume, altura e alcance estão em [S-47 a S-53 e S-86](paridade.md). Os outros números abaixo são escolhas do projeto, sem fonte de paridade. Todo sinal nasce de osciladores e ruído filtrado; não há gravações ou melodias externas.

`audio/events.ts` liga cada ação à ressonância e ao atrito do material. `plant` inclui folhas, `cloth` inclui lã e fibra. `mob_idle_N`, `mob_hurt_N` e `mob_die_N` usam o número da Espécie nos dois Temas: 1 Vuvu, 2 Buvana, 3 Pinpim, 4 Fofão, 5 Lambari, 6 Pirrê, 7 Luvar, 8 Gelurso, 9 Esquálido, 10 Ossarco, 11 Surrão, 12 Tecenho, 13 Porção, 14 Brasilha, 15 Capivara. O catálogo aceita `attack_weak`, `attack_strong`, `attack_crit` e `attack_sweep`. Eventos de combate vêm do servidor. Não há som na seleção da Barra rápida.

O servidor envia quebra, colocação, dano, abertura e fechamento de baú pelo protocolo de som já existente. O cliente detecta interruptor e lâmpada pela mudança de bloco. A cada 680 ms procura a fonte próxima de cada tipo no volume de 9 × 7 × 9 blocos em torno da câmera. O fogo crepita na fornalha acesa; o trovão é ocasional durante chuva a céu aberto. O Mundo não tem bloco independente de fogo nem estado de tempestade.

`audio/mixer.ts` limita os efeitos a 32 vozes simultâneas, cada qual com camadas sincronizadas. Há uma curva de saturação suave na saída, ataque e queda por camada e desconexão no final. A música tem canal próprio. As nove partituras de `audio/music.ts` duram 16 compassos cada: quatro diurnas, duas noturnas, uma no menu, uma no Nether e uma em cavernas escuras abaixo de 50 blocos. O relógio de áudio agenda até 600 ms à frente a cada 150 ms, com 75 a 210 segundos de pausa entre peças no mesmo lugar. Uma troca de lugar encerra a peça com redução gradual do volume.

## Tema Pokémon

`sound(nome)` e `Music` escolhem o conjunto pelo Tema. O Tema Pokémon troca só o que lhe é próprio e recorre aos sons comuns no resto; o Tema clássico não muda.

- **Vozes (`audio/aurora-events.ts`):** cada Espécie do guia diz o nome, como no desenho. `say` monta sílabas: ruído da consoante e uma onda dente de serra por três ressonâncias da boca (`Layer.mouth`), que deslizam de uma vogal a outra. `size` desloca as ressonâncias, `hz` é a altura e `rasp`, a rouquidão. Chamados têm até três versões, sorteadas a cada vez. Charizard ruge e Kyogre canta.
- **Efeitos:** captura (arremesso, luz, três balanços, trava e festa, 3,9 s), soltura (`release`, também com som próprio no clássico), Pokédex, nível, experiência, coleta, clique, renascimento, morte e golpes.
- **Trilha (`audio/aurora-music.ts`):** oito peças escritas em compassos e acordes. A cena `battle` começa em um golpe com força ouvido a até 16 blocos, repete sem pausa e termina 14 s depois do último; o lugar volta a ter música após 20 s.

As composições e as vozes são originais do Marcocraft e sintetizadas. Não use gravações, melodias nem vinhetas da série ou dos jogos.

## Como conferir

`tests/audio.test.ts` verifica nomes do servidor, materiais, volumes e relógio. `tests/e2e-web/audio.spec.ts` renderiza uma fonte à direita longe da origem e gira o ouvinte; também verifica silêncio fora de alcance e com volume de blocos zerado. O exportador usa o mesmo Mixer em `OfflineAudioContext`. A duração inclui a cauda; `initial` e `end` são os instantes em segundos da primeira e última amostras acima de 0,0001 em módulo. Pico e RMS são lineares. O custo é o tempo de enfileirar notas por janela não vazia, sem a renderização do sinal. O ruído e a pequena variação de tom mudam a cada execução.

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
