# Arte voxel — segundo lote da escala

Foram modeladas dez espécies de Kanto e dois iniciais de Johto. Cubone e
Marowak ficaram juntos para conferir se crânio, proporção e pose os
distinguem sem os nomes. **Onze avançaram na entrega original; Rapidash
foi aceito após uma revisão separada.**

| # | Espécie | Problema observado no modelo procedural |
|---|---|---|
| 0065 | Alakazam | Corpo suspenso e rosa; faltam as colheres e o bigode |
| 0068 | Machamp | Bípede cinza com apenas dois braços visíveis |
| 0076 | Golem | Corpo estreito e reto; falta o casco rochoso arredondado |
| 0078 | Rapidash | Quadrúpede alaranjado; chifre e crina de fogo se perdem |
| 0091 | Cloyster | Corpo azul e alongado; não aparecem as duas conchas |
| 0103 | Exeggutor | Planta verde genérica; faltam as três cabeças claras |
| 0104 | Cubone | Bípede marrom sem crânio claro nem osso na mão |
| 0105 | Marowak | Corpo marrom semelhante ao de Cubone, sem a máscara e a clava |
| 0113 | Chansey | Tronco rosa estreito e pernas longas; ovo e bolsa ausentes |
| 0115 | Kangaskhan | Bípede marrom sem filhote na bolsa e sem a cauda robusta |
| 0152 | Chikorita | Quadrúpede verde; folha e colar de brotos não aparecem |
| 0155 | Cyndaquil | Quadrúpede sem a silhueta do focinho e da labareda dorsal |

O aceite segue os [critérios de arte voxel](../arte-voxel.md): comparação
com referência, revisão independente sem nomes, conferência nos dois Temas
e na Pokédex, e benchmark do bundle.

Na primeira prancha cega, os dois revisores identificaram as sete
espécies com confiança alta. Os traços que sustentaram os palpites:

| Espécie | Traços reconhecidos |
|---|---|
| Exeggutor | Copa verde, rostos amarelos e tronco com pernas grossas |
| Cubone | Corpo compacto, crânio pontudo e osso inclinado junto ao chão |
| Marowak | Corpo ereto, focinho ósseo saliente e clava erguida |
| Chansey | Corpo rosa arredondado, mechas laterais e ovo na bolsa |
| Kangaskhan | Corpo marrom robusto, cauda grossa e filhote na bolsa |
| Chikorita | Quatro patas, folha única longa e olhos avermelhados |
| Cyndaquil | Focinho comprido, dorso azul-escuro, ventre creme e labareda dorsal |

Na segunda prancha cega, Machamp, Rapidash e Alakazam foram reconhecidos
pelos dois revisores: apareceram os quatro braços e o cinturão de Machamp,
o chifre e a crina em chamas de Rapidash, e o bigode e as duas colheres de
Alakazam. Golem foi confundido com Oinkologne na primeira tentativa. Num
teste com a escala menor, a concha de Cloyster também perdeu a leitura.

Após outras iterações, os dois revisores identificaram as duas espécies
na prancha cega de **28,85 px/bloco**. Golem foi reconhecido pelo casco
facetado, cabeça baixa e membros curtos (confiança média e baixa). Cloyster
foi reconhecido pelas valvas roxas, os espinhos e o centro escuro
(confiança média nos dois pareceres). O chifre de Rapidash voltou para
ajuste: nessa escala, um dos revisores o confundiu com Ponyta.

Na leitura após o alongamento do chifre, um novo revisor reconheceu
Rapidash com confiança alta; outro ainda respondeu Ponyta. As duas
leituras cegas em jogo também responderam Ponyta, uma em cada Tema. Por isso,
Rapidash ficou procedural na entrega original.

Os dois revisores reconheceram Cyndaquil após a ponta da labareda ficar
amarela para contrastar com o fundo laranja da Pokédex.

Foram abertas e conferidas as **33 capturas dos 11 modelos aceitos**:
11 em Expedição Aurora, 11 no Clássico e 11 nos cartões carregados da
Pokédex. A clareira do mundo de captura deixa os apoios visíveis; cada
foto usa o renderizador real do Tema.

A checagem do catálogo, 39 testes direcionados e a checagem de tipos
passaram. O build das espécies aceitas mediu **1.413.386 B brutos /
368.232 B gzip** na entrada e **7.031 B brutos / 2.598 B gzip** no maior
chunk de geração, já contando o módulo compartilhado.

## Revisão de Rapidash

A versão final elevou o chifre acima das orelhas e da crina, alongou as
patas e destacou o peito erguido, a pelagem creme e os cascos escuros.
Dois revisores reconheceram Rapidash com confiança alta na prancha
sem nomes e em ambas as capturas de jogo, em Expedição Aurora e no
Clássico. O retrato da Pokédex também foi aberto e conferido.

O modelo tem 30 caixas conectadas após a quantização e quatro apoios.
As peças de cada perna mantêm a união na passada. A revisão acrescenta
somente Rapidash ao chunk B03.

Passaram 16 testes de arte, a checagem do catálogo e o build do cliente.
B03 passou a medir **6.588 B brutos / 2.325 B gzip** com o módulo
compartilhado; o maior chunk continua em **9.066 B brutos**.
