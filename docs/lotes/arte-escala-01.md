# Arte voxel — primeiro lote da escala

O [piloto visual](arte-piloto.md) foi aprovado. Este lote reúne 11 espécies
da primeira geração, priorizando as mais conhecidas e as que perderam
silhueta ou cores na arte procedural. As três evoluções de Eevee entram
juntas para comparar suas formas diretamente.

| # | Espécie | Problema observado na prancha procedural | Traços conferidos ao lado da referência |
|---|---|---|---|
| 0002 | Ivysaur | Apoio bípede; o botão dorsal não domina a silhueta | Quatro apoios, botão rosa fechado, folhas abertas e manchas azul-petróleo |
| 0008 | Wartortle | Cabeça e cauda genéricas; as orelhas características não se destacam | Orelhas em aleta, cauda clara enrolada e casco castanho de borda clara |
| 0026 | Raichu | Faltam o desenho da cauda e a separação de cores do rosto | Orelhas bicolores, bochechas amarelas, ventre marfim e cauda com raio |
| 0038 | Ninetales | Tem uma cauda fina e a cor é alaranjada | Nove caudas em leque, pelagem creme e olhos rubros |
| 0059 | Arcanine | Corpo laranja genérico, sem juba e listras legíveis | Juba e cauda claras, listras nos flancos e tufos nos jarretes |
| 0133 | Eevee | O colar e o volume da cauda não se destacam | Orelhas altas, gola creme e cauda marrom em pluma com ponta clara |
| 0134 | Vaporeon | Não se distinguem as barbatanas da cabeça nem o formato da cauda | Aletas creme, crista azul, gola clara e cauda bifurcada |
| 0135 | Jolteon | Apoio bípede, com poucos espinhos visíveis | Quatro apoios, gola branca serrilhada, orelhas altas e garupa amarela espinhosa |
| 0136 | Flareon | Juba, tufo e cauda pouco definidos | Quatro apoios, juba, topete e cauda creme de grande volume |
| 0149 | Dragonite | Corpo azul e forma de ave genérica | Corpo alaranjado, ventre creme segmentado, asas verdes e antenas |
| 0150 | Mewtwo | Corpo bípede genérico; a cauda não define a silhueta | Corpo claro esguio, pernas largas, mãos de três dedos e cauda púrpura curvada |

O aceite exige comparação visual com a referência, identificação sem o
nome por revisor independente, conferência nos dois Temas e na Pokédex,
e medição do bundle com teto de 24 KiB brutos por chunk de geração. As
referências e capturas são evidências transitórias e ficam fora do Git.

Dois revisores independentes identificaram as **11 espécies de primeira**
na prancha sem nomes. A confiança foi alta em todos os palpites, exceto
Ninetales, que recebeu confiança média de um dos revisores: o leque
aparece, mas os contornos das caudas se sobrepõem na projeção ortográfica.

O build de produção ficou em **1.413.386 B brutos / 368.233 B gzip** no
carregamento inicial. B05 foi o maior chunk de geração: **7.031 B brutos /
2.596 B gzip**, incluindo o módulo compartilhado, abaixo de 24 KiB brutos.
O benchmark carregou os 1.013 modelos sem os legados e mediu 18,9 ms de
tempo de quadro no p95 com 96 criaturas.
Os dados gerados das 14 espécies do piloto continuaram idênticos. A
conferência abriu as 33 capturas: 11 em Expedição Aurora, 11 no Clássico e
11 na Pokédex, com os retratos já carregados. Os enquadramentos de
Arcanine, Jolteon e Flareon foram refeitos e conferidos para mostrar
também as patas.
