/* Matérias pra Estudo — Fundamental 2 (6º ao 9º ano). Texto escrito e revisado; nada é gerado na hora. */
window.EST = window.EST || {};
EST.f2 = { subjects: {} };

EST.f2.subjects.mat = { n: "Matemática", e: "➗", c1: "#3b82f6", c2: "#1d4ed8", aulas: [
{ id: "fracoes", t: "Frações", d: "O que são, como comparar, somar e multiplicar", tags: "fração numerador denominador mmc",
intro: "E aí! Hoje a gente vai dividir uma pizza (de mentira, infelizmente). Fração é só um jeito de dizer **quantas partes de um todo** você pegou.",
body: `## O que é uma fração
Uma fração tem duas partes. Em **3/4**, o número de baixo (**denominador**) diz em quantas partes iguais o inteiro foi dividido: 4. O número de cima (**numerador**) diz quantas dessas partes você pegou: 3.

! Uma pizza cortada em 8 pedaços. Você comeu 3.
Você comeu 3/8 da pizza. Sobraram 5/8.

## Frações equivalentes
Multiplicar (ou dividir) em cima e embaixo pelo mesmo número não muda o valor da fração.
- 1/2 = 2/4 = 4/8
- 6/9 dividido por 3 em cima e embaixo = 2/3 (isso é **simplificar**)

## Comparar frações
Com o mesmo denominador, é maior quem tem o numerador maior: 5/7 > 3/7.
Com denominadores diferentes, transforme em frações equivalentes com o mesmo denominador (use o MMC).

! Quem é maior: 2/3 ou 3/5?
MMC de 3 e 5 = 15. Então 2/3 = 10/15 e 3/5 = 9/15.
Logo, 2/3 é maior.

## Somar e subtrair
Só dá para somar direto quando o denominador é igual: 2/7 + 3/7 = 5/7.
Se for diferente, primeiro iguale os denominadores.

! 1/2 + 1/3
MMC de 2 e 3 = 6 → 3/6 + 2/6 = 5/6.

## Multiplicar e dividir
- Multiplicar: numerador vezes numerador, denominador vezes denominador. 2/3 × 4/5 = 8/15.
- Dividir: repete a primeira e multiplica pelo **inverso** da segunda. 2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12 = 5/6.

> Dica do Enzola: na divisão, lembre do "repete a primeira, inverte a segunda e multiplica".`,
resumo: ["Denominador = em quantas partes o inteiro foi dividido; numerador = quantas partes pegou.", "Frações equivalentes têm o mesmo valor (1/2 = 2/4).", "Para somar ou comparar, iguale os denominadores com o MMC.", "Multiplicação: direto. Divisão: multiplica pelo inverso da segunda."],
quiz: [
{ q: "Uma barra de chocolate tem 10 pedaços e você comeu 4. Que fração sobrou?", o: ["4/10", "6/10", "10/6", "4/6"], a: 1, x: "Sobraram 6 dos 10 pedaços: 6/10 (ou 3/5 simplificado)." },
{ q: "Quanto é 1/4 + 2/4?", o: ["3/8", "3/4", "2/16", "1/2"], a: 1, x: "Mesmo denominador: soma só os numeradores. 1 + 2 = 3 → 3/4." },
{ q: "Quanto é 3/5 ÷ 1/2?", o: ["3/10", "6/5", "5/6", "4/7"], a: 1, x: "Inverte a segunda: 3/5 × 2/1 = 6/5." },
{ q: "Qual fração é equivalente a 2/3?", o: ["4/9", "6/9", "3/2", "2/6"], a: 1, x: "Multiplicando em cima e embaixo por 3: 6/9." }] },

{ id: "decimais-porcentagem", t: "Números decimais e porcentagem", d: "Vírgula, desconto, aumento e como calcular %", tags: "decimal porcento desconto juros",
intro: "Porcentagem está em todo lugar: desconto de jogo na Steam, bateria do celular, nota da prova. Bora entender de vez!",
body: `## Números decimais
Os números depois da vírgula são pedaços do inteiro: 0,5 é metade, 0,25 é um quarto, 0,1 é um décimo.
- Para somar ou subtrair, alinhe as vírgulas: 2,5 + 1,25 = 3,75.
- Multiplicar por 10, 100, 1000 anda com a vírgula para a direita: 3,47 × 100 = 347.

## O que é porcentagem
"Por cento" quer dizer "a cada 100". Então **25% = 25/100 = 0,25**.
- 50% = metade
- 25% = um quarto
- 10% = um décimo
- 100% = o todo

## Como calcular
Para achar x% de um valor, multiplique o valor pelo número decimal.

! Quanto é 30% de 80?
30% = 0,30 → 0,30 × 80 = 24.

> Dica do Enzola: 10% é só andar a vírgula uma casa para a esquerda. 10% de 250 = 25. Depois é só multiplicar: 30% = 3 × 25 = 75.

## Desconto e aumento
! Um jogo de R$ 200 está com 15% de desconto. Quanto fica?
15% de 200 = 30. Preço final: 200 − 30 = R$ 170.
Atalho: pagar 85% do preço → 0,85 × 200 = 170.

! Um salário de R$ 1.500 teve aumento de 8%.
1,08 × 1.500 = R$ 1.620.

## Quanto por cento é?
Divida a parte pelo total e multiplique por 100.

! Acertei 18 de 24 questões. Quantos %?
18 ÷ 24 = 0,75 → 75%.`,
resumo: ["Porcentagem = parte de 100 (25% = 0,25).", "x% de um valor: multiplique pelo decimal.", "Desconto de 15% = pagar 85%; aumento de 8% = multiplicar por 1,08.", "Para saber quantos %: parte ÷ total × 100."],
quiz: [
{ q: "Quanto é 20% de 150?", o: ["20", "30", "15", "45"], a: 1, x: "0,20 × 150 = 30." },
{ q: "Um tênis de R$ 300 tem 10% de desconto. Quanto você paga?", o: ["R$ 30", "R$ 290", "R$ 270", "R$ 310"], a: 2, x: "10% de 300 = 30; 300 − 30 = 270." },
{ q: "Acertei 9 de 12 questões. Qual a porcentagem?", o: ["75%", "90%", "70%", "80%"], a: 0, x: "9 ÷ 12 = 0,75 = 75%." },
{ q: "Quanto é 2,4 × 100?", o: ["24", "0,024", "240", "2,400"], a: 2, x: "Multiplicar por 100 anda a vírgula duas casas para a direita." }] },

{ id: "potencias-raizes", t: "Potências e raízes", d: "Expoente, regras das potências e raiz quadrada", tags: "potência expoente raiz quadrada",
intro: "Potência é um atalho para multiplicação repetida. Em vez de escrever 2 × 2 × 2 × 2 × 2, a gente escreve 2^5. Bem mais preguiçoso, do jeito que eu gosto.",
body: `## O que é potência
Em **2^5**, o 2 é a **base** e o 5 é o **expoente**: multiplique o 2 por ele mesmo 5 vezes. 2^5 = 32.
- Qualquer número elevado a 1 é ele mesmo: 7^1 = 7.
- Qualquer número (diferente de zero) elevado a 0 é 1: 9^0 = 1.
- Base negativa com expoente par dá positivo: (−3)^2 = 9. Com expoente ímpar dá negativo: (−2)^3 = −8.

## Regras que facilitam
- Multiplicação de mesma base: **soma os expoentes**. 2^3 × 2^4 = 2^7.
- Divisão de mesma base: **subtrai os expoentes**. 5^6 ÷ 5^2 = 5^4.
- Potência de potência: **multiplica os expoentes**. (3^2)^3 = 3^6.

## Potências de 10
10^2 = 100, 10^3 = 1000, 10^6 = 1 milhão. O expoente diz quantos zeros tem.
Isso é usado para escrever números enormes, como a distância até o Sol: cerca de 1,5 × 10^8 km.

## Raiz quadrada
A raiz quadrada é o caminho de volta da potência de 2. A raiz quadrada de 49 é 7, porque 7^2 = 49.

! Quadrados perfeitos que vale decorar
1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144
Raiz de 81 = 9 · raiz de 144 = 12.

> Dica do Enzola: a raiz quadrada de um número negativo não existe nos números reais. Nenhum número vezes ele mesmo dá negativo!`,
resumo: ["Base^expoente = base multiplicada por ela mesma 'expoente' vezes.", "Expoente 0 dá 1; expoente 1 dá a própria base.", "Mesma base: multiplicação soma expoentes, divisão subtrai.", "Raiz quadrada desfaz o quadrado: √64 = 8."],
quiz: [
{ q: "Quanto é 3^4?", o: ["12", "81", "64", "27"], a: 1, x: "3 × 3 × 3 × 3 = 81." },
{ q: "Quanto é 2^3 × 2^2?", o: ["2^6", "2^5", "4^5", "2^1"], a: 1, x: "Mesma base na multiplicação: soma os expoentes, 3 + 2 = 5." },
{ q: "Qual é a raiz quadrada de 121?", o: ["11", "12", "10", "60,5"], a: 0, x: "11 × 11 = 121." },
{ q: "Quanto é 15^0?", o: ["0", "15", "1", "Não existe"], a: 2, x: "Todo número diferente de zero elevado a 0 vale 1." }] },

{ id: "equacao-1grau", t: "Equações do 1º grau", d: "Achar o valor de x passo a passo", tags: "equação incógnita x álgebra",
intro: "Equação é uma balança: o que está de um lado do = vale o mesmo que o outro lado. Nossa missão é descobrir quanto vale o **x** sem desequilibrar nada.",
body: `## A ideia da balança
Em **x + 5 = 12**, a pergunta é: que número somado com 5 dá 12? A resposta é 7.
Tudo o que você fizer de um lado da equação, faça também do outro, e ela continua verdadeira.

## O passo a passo
- Deixe os termos com x de um lado e os números do outro.
- Quando um termo **muda de lado**, ele faz a operação contrária: soma vira subtração, multiplicação vira divisão.
- No fim, divida pelo número que acompanha o x.

! Resolva 3x − 4 = 11
3x = 11 + 4 (o −4 passou somando)
3x = 15
x = 15 ÷ 3 (o 3 multiplicava, passou dividindo)
x = 5

! Resolva 5x + 2 = 2x + 14
5x − 2x = 14 − 2
3x = 12
x = 4

## Tirando a prova
Coloque o valor encontrado no lugar do x. Se os dois lados ficarem iguais, está certo.
Prova do primeiro exemplo: 3 × 5 − 4 = 15 − 4 = 11. ✔

## Problemas com equação
! A soma da minha idade com o dobro dela é 39. Quantos anos eu tenho?
Idade = x → x + 2x = 39 → 3x = 39 → x = 13 anos.

> Dica do Enzola: em problema, a primeira coisa é dizer quem é o x. Escreva "x = ..." antes de montar a conta.`,
resumo: ["Equação é uma balança: os dois lados valem o mesmo.", "Ao mudar de lado, o termo faz a operação contrária.", "Isole o x e divida pelo número que o acompanha.", "Tire a prova colocando o resultado no lugar do x."],
quiz: [
{ q: "Qual é o valor de x em x + 8 = 20?", o: ["28", "12", "8", "2,5"], a: 1, x: "x = 20 − 8 = 12." },
{ q: "Resolva 4x = 36.", o: ["x = 9", "x = 32", "x = 40", "x = 144"], a: 0, x: "x = 36 ÷ 4 = 9." },
{ q: "Resolva 2x − 6 = 10.", o: ["x = 2", "x = 8", "x = 16", "x = 4"], a: 1, x: "2x = 16 → x = 8." },
{ q: "O triplo de um número mais 5 é 26. Que número é esse?", o: ["7", "9", "21", "31"], a: 0, x: "3x + 5 = 26 → 3x = 21 → x = 7." }] },

{ id: "regra-de-tres", t: "Razão, proporção e regra de três", d: "Receitas, velocidade, mapas e o famoso 'x'", tags: "razão proporção regra de três diretamente inversamente",
intro: "Regra de três é a ferramenta mais útil do dia a dia. Se 2 pastéis custam 10 reais, quanto custam 7? Bora!",
body: `## Razão
Razão é a comparação entre duas quantidades por divisão. Numa turma com 12 meninas e 18 meninos, a razão de meninas para meninos é 12/18 = 2/3.

## Proporção
Proporção é a igualdade entre duas razões: 2/4 = 5/10. Numa proporção, **o produto dos meios é igual ao produto dos extremos** (multiplicação cruzada): 2 × 10 = 4 × 5.

## Regra de três simples — diretamente proporcional
Quando uma grandeza aumenta e a outra **também aumenta** na mesma proporção.

! 2 pastéis custam R$ 10. Quanto custam 7?
2 — 10
7 — x
Multiplica cruzado: 2x = 70 → x = R$ 35.

## Inversamente proporcional
Quando uma aumenta e a outra **diminui**. Exemplo clássico: mais trabalhadores, menos dias.

! 4 pedreiros fazem um muro em 6 dias. Em quantos dias 8 pedreiros fazem?
Dobrou o número de pedreiros, então o tempo cai pela metade: 3 dias.
Na conta: inverte uma das colunas e multiplica cruzado → 8x = 4 × 6 → x = 3.

> Dica do Enzola: antes de fazer a conta, pergunte "se um aumenta, o outro aumenta ou diminui?". Isso decide se é direta ou inversa.

## Escala de mapas
Escala 1:100.000 quer dizer que 1 cm no mapa vale 100.000 cm (1 km) na realidade.`,
resumo: ["Razão compara duas quantidades por divisão.", "Proporção: duas razões iguais; multiplicação cruzada.", "Diretamente proporcional: os dois aumentam juntos.", "Inversamente proporcional: um aumenta, o outro diminui."],
quiz: [
{ q: "3 cadernos custam R$ 24. Quanto custam 5?", o: ["R$ 30", "R$ 40", "R$ 45", "R$ 36"], a: 1, x: "Cada caderno custa 8; 5 × 8 = 40." },
{ q: "6 torneiras enchem um tanque em 4 horas. Quanto tempo levam 3 torneiras?", o: ["2 horas", "8 horas", "6 horas", "12 horas"], a: 1, x: "Inversamente proporcional: metade das torneiras, o dobro do tempo." },
{ q: "Numa escala 1:50.000, 2 cm no mapa são quantos km de verdade?", o: ["1 km", "10 km", "100 km", "0,5 km"], a: 0, x: "2 × 50.000 = 100.000 cm = 1 km." },
{ q: "Qual destas é uma proporção?", o: ["2/3 = 4/5", "3/4 = 6/8", "1/2 = 2/3", "5/6 = 6/7"], a: 1, x: "3 × 8 = 24 e 4 × 6 = 24. Os produtos cruzados são iguais." }] },

{ id: "geometria-areas", t: "Ângulos, perímetro e área", d: "Figuras planas e como medir cada uma", tags: "geometria ângulo área perímetro triângulo círculo",
intro: "Geometria é a matemática das formas. Hoje você aprende a medir o contorno e o espaço de dentro das figuras — útil até para saber quanta tinta comprar.",
body: `## Ângulos
Ângulo mede a abertura entre duas linhas, em graus (°).
- **Agudo**: menor que 90°.
- **Reto**: exatamente 90° (o cantinho de um caderno).
- **Obtuso**: entre 90° e 180°.
- **Raso**: 180° (uma linha reta).
A soma dos ângulos internos de qualquer **triângulo** é 180°. De um quadrilátero, 360°.

## Perímetro
É a medida do **contorno**: some todos os lados.
! Um retângulo de 8 m por 3 m tem perímetro 8 + 3 + 8 + 3 = 22 m.

## Área
É o espaço **de dentro**, medido em unidades ao quadrado (m², cm²).
- Quadrado: lado × lado
- Retângulo: base × altura
- Triângulo: (base × altura) ÷ 2
- Paralelogramo: base × altura
- Trapézio: (base maior + base menor) × altura ÷ 2
- Círculo: π × raio² (use π ≈ 3,14)

! Área de um triângulo com base 10 cm e altura 6 cm
(10 × 6) ÷ 2 = 30 cm².

! Área de um círculo de raio 5 m
3,14 × 5² = 3,14 × 25 = 78,5 m².

## Comprimento da circunferência
O contorno do círculo é **2 × π × raio**. Uma roda de raio 30 cm tem contorno de cerca de 188 cm.

> Dica do Enzola: perímetro é a cerca, área é a grama. Se a pergunta fala de rodapé ou cerca, é perímetro. Se fala de piso ou tinta, é área.`,
resumo: ["Agudo < 90°, reto = 90°, obtuso > 90°; triângulo soma 180°.", "Perímetro = soma dos lados (o contorno).", "Área = espaço de dentro, em unidades²; triângulo = b × h ÷ 2.", "Círculo: área = π r²; contorno = 2 π r."],
quiz: [
{ q: "Um triângulo tem ângulos de 50° e 70°. Quanto mede o terceiro?", o: ["60°", "80°", "120°", "90°"], a: 0, x: "180 − 50 − 70 = 60°." },
{ q: "Qual a área de um retângulo de 7 m por 4 m?", o: ["11 m²", "22 m²", "28 m²", "14 m²"], a: 2, x: "Base × altura = 7 × 4 = 28 m²." },
{ q: "Para saber quanto rodapé comprar para uma sala, você calcula:", o: ["A área", "O perímetro", "O volume", "O ângulo"], a: 1, x: "Rodapé vai no contorno das paredes: perímetro." },
{ q: "Qual a área de um círculo de raio 2 cm (π ≈ 3,14)?", o: ["6,28 cm²", "12,56 cm²", "4 cm²", "3,14 cm²"], a: 1, x: "3,14 × 2² = 3,14 × 4 = 12,56 cm²." }] },

{ id: "pitagoras", t: "Teorema de Pitágoras", d: "A relação entre os lados do triângulo retângulo", tags: "pitágoras hipotenusa cateto triângulo retângulo",
intro: "Esse teorema tem uns 2.500 anos e ainda é usado por pedreiros, engenheiros e até em jogos para calcular distâncias. Vale cada minuto!",
body: `## O triângulo retângulo
É o triângulo que tem um ângulo **reto** (90°).
- O lado oposto ao ângulo reto é o maior e se chama **hipotenusa**.
- Os outros dois lados são os **catetos**.

## O teorema
**hipotenusa² = cateto² + cateto²**
Ou: a² = b² + c², em que a é a hipotenusa.

! Os catetos medem 3 e 4. Quanto mede a hipotenusa?
a² = 3² + 4² = 9 + 16 = 25
a = √25 = 5

## Achando um cateto
! A hipotenusa mede 13 e um cateto mede 5. Quanto mede o outro?
13² = 5² + c² → 169 = 25 + c² → c² = 144 → c = 12.

## Trios famosos
Alguns trios de números inteiros sempre formam triângulos retângulos. Vale decorar:
- 3, 4, 5
- 5, 12, 13
- 6, 8, 10 (o dobro de 3, 4, 5)

## No dia a dia
! Uma escada de 5 m está encostada num muro, com o pé a 3 m da parede. Até que altura ela alcança?
5² = 3² + h² → 25 = 9 + h² → h² = 16 → h = 4 m.

> Dica do Enzola: a hipotenusa é sempre o lado sozinho do sinal de igual, e sempre o maior lado. Se o resultado der um cateto maior que a hipotenusa, tem erro na conta!`,
resumo: ["Só vale para triângulo retângulo (com ângulo de 90°).", "Hipotenusa = maior lado, oposta ao ângulo reto.", "a² = b² + c².", "Trios famosos: 3-4-5, 5-12-13, 6-8-10."],
quiz: [
{ q: "Os catetos medem 6 e 8. Quanto mede a hipotenusa?", o: ["14", "10", "48", "12"], a: 1, x: "36 + 64 = 100 → √100 = 10." },
{ q: "Como se chama o maior lado do triângulo retângulo?", o: ["Cateto", "Base", "Hipotenusa", "Mediana"], a: 2, x: "A hipotenusa fica oposta ao ângulo reto e é sempre o maior lado." },
{ q: "Hipotenusa 10 e um cateto 6. Quanto mede o outro cateto?", o: ["4", "8", "16", "√136"], a: 1, x: "100 = 36 + c² → c² = 64 → c = 8." },
{ q: "O teorema de Pitágoras vale para qual triângulo?", o: ["Qualquer triângulo", "Só o equilátero", "Só o retângulo", "Só o isósceles"], a: 2, x: "A relação a² = b² + c² vale apenas quando há um ângulo de 90°." }] },
] };

EST.f2.subjects.por = { n: "Português", e: "📖", c1: "#ef4444", c2: "#b91c1c", aulas: [
{ id: "classes", t: "Classes de palavras", d: "Substantivo, adjetivo, verbo, advérbio e companhia", tags: "classes gramaticais substantivo adjetivo verbo advérbio pronome",
intro: "Toda palavra tem uma 'profissão' na frase. Saber a profissão de cada uma ajuda em tudo: interpretar, escrever e acertar a vírgula.",
body: `## As 10 classes
O português tem 10 classes de palavras. As mais cobradas são estas:
- **Substantivo**: dá nome a seres, coisas, lugares e sentimentos. *Enzola, cidade, amor.*
- **Adjetivo**: dá característica ao substantivo. *Hipopótamo **fofo**.*
- **Verbo**: indica ação, estado ou fenômeno da natureza, e muda com o tempo. *Correr, estar, chover.*
- **Advérbio**: modifica o verbo, o adjetivo ou outro advérbio, indicando tempo, lugar, modo, intensidade... *Chegou **cedo**. Muito **bem**.*
- **Pronome**: substitui ou acompanha o substantivo. *Ele, minha, este, alguém.*
- **Artigo**: vem antes do substantivo. Definidos: o, a, os, as. Indefinidos: um, uma, uns, umas.
- **Numeral**: indica quantidade ou ordem. *Dois, segundo, metade.*
- **Preposição**: liga palavras. *De, em, para, com, por, sem, sobre...*
- **Conjunção**: liga orações. *E, mas, porque, quando, embora...*
- **Interjeição**: expressa emoção. *Uau! Ai! Eita!*

! Classifique: "O gato preto dormiu tranquilamente."
O = artigo · gato = substantivo · preto = adjetivo · dormiu = verbo · tranquilamente = advérbio de modo.

## A mesma palavra, classes diferentes
A classe depende do papel na frase.
- "O **jantar** está pronto." → substantivo (tem artigo antes).
- "Vamos **jantar** fora." → verbo.

> Dica do Enzola: palavras terminadas em **-mente** quase sempre são advérbios de modo: rapidamente, felizmente.`,
resumo: ["Substantivo nomeia; adjetivo caracteriza; verbo indica ação, estado ou fenômeno.", "Advérbio modifica verbo, adjetivo ou outro advérbio.", "Preposição liga palavras; conjunção liga orações.", "A classe depende do papel da palavra na frase."],
quiz: [
{ q: "Na frase 'O bolo ficou delicioso', qual palavra é adjetivo?", o: ["bolo", "ficou", "delicioso", "O"], a: 2, x: "'Delicioso' dá uma característica ao substantivo 'bolo'." },
{ q: "Em 'Ela falou baixo', a palavra 'baixo' é:", o: ["Adjetivo", "Advérbio", "Substantivo", "Verbo"], a: 1, x: "Modifica o verbo 'falou', indicando o modo: advérbio." },
{ q: "Qual destas palavras é uma preposição?", o: ["mas", "para", "ontem", "nossa"], a: 1, x: "'Para' liga palavras. 'Mas' é conjunção e 'ontem' é advérbio." },
{ q: "Em 'O andar de cima está vazio', 'andar' é:", o: ["Verbo", "Substantivo", "Advérbio", "Adjetivo"], a: 1, x: "Com o artigo 'o' antes, 'andar' virou nome de uma coisa: substantivo." }] },

{ id: "acentuacao", t: "Acentuação", d: "Sílaba tônica e as regras que valem hoje", tags: "acento oxítona paroxítona proparoxítona novo acordo",
intro: "Acento não é enfeite! Ele muda o sentido: **sábia**, **sabia** e **sabiá** são três palavras diferentes. Vamos às regras.",
body: `## Sílaba tônica
É a sílaba pronunciada com mais força. Conte de trás para frente:
- **Oxítona**: a tônica é a última. ca-**fé**, a-**mor**.
- **Paroxítona**: a tônica é a penúltima. **me**-sa, **fá**-cil.
- **Proparoxítona**: a tônica é a antepenúltima. **lâm**-pa-da.

## As regras
**Proparoxítonas**: todas levam acento. *Música, ônibus, médico, matemática.*

**Oxítonas**: levam acento as terminadas em **a(s), e(s), o(s), em, ens**.
*Sofá, você, avô, também, parabéns.* (Já *caju*, *amor* e *anel* não levam.)

**Paroxítonas**: levam acento as terminadas em **l, n, r, x, ps, ã(s), ão(s), i(s), us, um, uns** e em **ditongo**.
*Fácil, hífen, açúcar, tórax, bíceps, órfã, órgão, táxi, vírus, álbum, história.*

> Dica do Enzola: as paroxítonas terminadas em a, e, o, em (as mais comuns, tipo *casa*, *jovem*) **não** levam acento. Por isso as oxítonas com essas terminações levam: para diferenciar.

## O que mudou com o Novo Acordo
- Ditongos abertos **ei** e **oi** em paroxítonas perderam o acento: *ideia, assembleia, heroico, jiboia*.
- **oo** e **ee** perderam o acento: *voo, enjoo, leem, creem*.
- O trema sumiu: *linguiça, frequente*.

## Acentos diferenciais que ficaram
- **pôde** (passado) × pode (presente)
- **pôr** (verbo) × por (preposição)
- **têm** (eles) × tem (ele) · **vêm** (eles) × vem (ele)`,
resumo: ["Toda proparoxítona é acentuada.", "Oxítonas acentuadas: terminadas em a, e, o, em, ens.", "Paroxítonas acentuadas: l, n, r, x, ps, ã, ão, i, us, um e ditongo.", "Novo Acordo: ideia, heroico, voo e leem sem acento."],
quiz: [
{ q: "Qual destas palavras está escrita corretamente segundo o Novo Acordo?", o: ["idéia", "ideia", "idèia", "idêia"], a: 1, x: "Ditongo aberto 'ei' em paroxítona perdeu o acento." },
{ q: "Por que 'fácil' tem acento?", o: ["É proparoxítona", "É paroxítona terminada em L", "É oxítona terminada em L", "Por causa do C"], a: 1, x: "Fá-cil: paroxítona terminada em L." },
{ q: "Qual frase está correta?", o: ["Eles tem dois gatos.", "Eles têm dois gatos.", "Ele têm dois gatos.", "Eles têem dois gatos."], a: 1, x: "Plural de 'ter' no presente leva circunflexo: eles têm." },
{ q: "Qual palavra é proparoxítona?", o: ["café", "mesa", "lâmpada", "caju"], a: 2, x: "LÂM-pa-da: tônica na antepenúltima." }] },

{ id: "virgula", t: "Uso da vírgula", d: "Quando usar e o erro que mais cai", tags: "vírgula pontuação vocativo aposto",
intro: "A vírgula muda tudo. 'Vamos comer, gente!' e 'Vamos comer gente!' são frases MUITO diferentes. Bora salvar vidas com pontuação.",
body: `## A regra de ouro: o que NÃO pode
**Nunca separe o sujeito do verbo**, nem o verbo do seu complemento.
- Errado: *Os alunos do 8º ano, fizeram a prova.*
- Certo: *Os alunos do 8º ano fizeram a prova.*

## Quando usar
**1. Enumeração** (lista de itens):
*Comprei arroz, feijão, ovos e pão.*

**2. Vocativo** (quando você chama alguém):
*Enzola, venha jantar! · Obrigado, professora.*

**3. Aposto** (explicação sobre um termo):
*Brasília, a capital do Brasil, foi inaugurada em 1960.*

**4. Expressões explicativas**: *isto é, ou seja, por exemplo, aliás*.
*Ele é poliglota, ou seja, fala várias línguas.*

**5. Adjunto adverbial deslocado** (tempo, lugar, modo no começo da frase):
*Na semana passada, choveu muito.*
(Se for curto, a vírgula é opcional: *Ontem choveu.*)

**6. Antes de "mas", "porém", "contudo"** (ideia de oposição):
*Estudei muito, mas a prova estava difícil.*

**7. Para separar orações** com sujeitos diferentes ligadas por "e", quando ajuda a leitura:
*Eu lavei a louça, e meu irmão secou.*

! Vocativo muda o sentido
"Não, Enzola, espere." → falando com o Enzola.
"Não espere o Enzola." → dizendo para não esperar por ele.

> Dica do Enzola: leia em voz alta. Mas cuidado: nem toda pausa da fala é vírgula. Sujeito e verbo continuam proibidos de se separar, mesmo que você respire no meio!`,
resumo: ["Nunca separe sujeito e verbo com vírgula.", "Use em listas, vocativo, aposto e expressões explicativas.", "Use antes de 'mas' e 'porém'.", "Adjunto adverbial no início costuma levar vírgula."],
quiz: [
{ q: "Qual frase está com a vírgula correta?", o: ["O professor de história, faltou hoje.", "O professor de história faltou, hoje.", "O professor de história faltou hoje.", "O professor, de história faltou hoje."], a: 2, x: "Sujeito ('O professor de história') não se separa do verbo ('faltou')." },
{ q: "Em 'Maria, traga o livro', a vírgula separa:", o: ["Aposto", "Vocativo", "Enumeração", "Sujeito"], a: 1, x: "Maria está sendo chamada: é vocativo." },
{ q: "Em 'Pelé, o rei do futebol, nasceu em Minas', o trecho entre vírgulas é:", o: ["Vocativo", "Aposto", "Sujeito", "Verbo"], a: 1, x: "Ele explica quem é Pelé: é um aposto." },
{ q: "Onde a vírgula é obrigatória?", o: ["Antes de 'mas' ligando ideias opostas", "Entre o verbo e o objeto", "Entre artigo e substantivo", "Depois de todo sujeito"], a: 0, x: "Antes de conjunções adversativas como 'mas' usa-se vírgula." }] },

{ id: "sujeito-predicado", t: "Sujeito e predicado", d: "Os dois pedaços de toda oração", tags: "sintaxe sujeito predicado oração sem sujeito",
intro: "Toda oração tem um 'de quem se fala' e um 'o que se fala'. Achando os dois, metade da análise sintática está resolvida.",
body: `## O que é cada um
- **Sujeito**: o termo sobre o qual se declara algo. O verbo concorda com ele.
- **Predicado**: tudo o que se declara sobre o sujeito. Sempre tem um verbo.

! "Os meninos jogaram bola no parque."
Sujeito: Os meninos · Predicado: jogaram bola no parque.

> Dica do Enzola: para achar o sujeito, pergunte ao verbo "quem?" ou "o quê?". Quem jogou? Os meninos.

## Tipos de sujeito
- **Simples**: um núcleo. *O **cachorro** latiu.*
- **Composto**: dois ou mais núcleos. *O **cachorro** e o **gato** brigaram.*
- **Oculto (desinencial)**: não aparece, mas dá para saber pela terminação do verbo. *Fomos ao cinema.* (nós)
- **Indeterminado**: existe, mas não dá para identificar quem é. *Roubaram minha bicicleta.* · *Precisa-se de vendedor.*

## Oração sem sujeito
Acontece com verbos que indicam:
- **Fenômenos da natureza**: *Choveu muito ontem. Amanheceu.*
- **Haver** no sentido de existir: *Havia muitas pessoas na festa.* (sempre no singular!)
- **Fazer** e **haver** indicando tempo: *Faz dois anos que não o vejo.*

! Erro comum
Errado: *Haviam muitos alunos.* · Certo: *Havia muitos alunos.*
Como não tem sujeito, o verbo haver (= existir) fica no singular.

## Sujeito depois do verbo
Nem sempre o sujeito vem no começo: *Chegaram as encomendas.* Quem chegou? As encomendas → sujeito.`,
resumo: ["Sujeito: de quem se fala; predicado: o que se fala (tem verbo).", "Pergunte 'quem?' ao verbo para achar o sujeito.", "Tipos: simples, composto, oculto e indeterminado.", "Sem sujeito: fenômenos da natureza e 'haver' = existir (singular)."],
quiz: [
{ q: "Qual é o sujeito em 'Chegaram as cartas ontem'?", o: ["Ontem", "As cartas", "Chegaram", "Oculto"], a: 1, x: "Quem chegou? As cartas." },
{ q: "Em 'Choveu a noite toda', o sujeito é:", o: ["A noite", "Oculto", "Inexistente (oração sem sujeito)", "Indeterminado"], a: 2, x: "Fenômeno da natureza: oração sem sujeito." },
{ q: "Qual frase está correta?", o: ["Haviam muitas dúvidas.", "Havia muitas dúvidas.", "Houveram muitas dúvidas.", "Haviam muita dúvida."], a: 1, x: "Haver = existir fica sempre no singular." },
{ q: "Em 'Estudamos para a prova', o sujeito é:", o: ["Oculto (nós)", "A prova", "Indeterminado", "Composto"], a: 0, x: "A terminação '-amos' mostra que o sujeito é 'nós'." }] },

{ id: "generos", t: "Tipos e gêneros textuais", d: "Narração, descrição, dissertação e os gêneros do dia a dia", tags: "tipologia gênero textual narração dissertação crônica notícia",
intro: "Uma receita, uma notícia e um conto são textos bem diferentes. Saber identificar o tipo ajuda a interpretar e a escrever melhor.",
body: `## Tipos textuais (a estrutura)
São poucos e aparecem dentro dos gêneros:
- **Narrativo**: conta uma história com personagens, tempo, lugar e acontecimentos.
- **Descritivo**: mostra como algo ou alguém é, com características.
- **Dissertativo-argumentativo**: defende uma opinião com argumentos.
- **Expositivo**: explica um assunto, sem defender opinião.
- **Injuntivo (instrucional)**: dá ordens ou instruções, com verbos no imperativo.

## Gêneros textuais (os textos do dia a dia)
São infinitos e mudam com o tempo. Alguns:
- **Conto e crônica**: narrativos. A crônica fala do cotidiano, com leveza.
- **Notícia**: relata um fato real e recente, de forma objetiva (o quê, quem, quando, onde, como, por quê).
- **Reportagem**: aprofunda um assunto, com entrevistas e dados.
- **Artigo de opinião**: argumentativo, assinado pelo autor.
- **Receita e manual**: injuntivos.
- **Carta, e-mail, post**: podem misturar tipos.

! Qual o tipo?
"Misture a farinha com os ovos e leve ao forno por 30 minutos." → injuntivo (instrução).
"Acredito que o celular deveria ser proibido na sala, pois atrapalha a concentração." → argumentativo.

## Os elementos da narrativa
Narrador (1ª ou 3ª pessoa), personagens, tempo, espaço, enredo (situação inicial → conflito → clímax → desfecho).

> Dica do Enzola: o gênero é o "nome" do texto (notícia, receita). O tipo é a "estrutura" que ele usa (narrar, instruir). Uma notícia, por exemplo, usa o tipo narrativo.`,
resumo: ["Tipos: narrativo, descritivo, argumentativo, expositivo e injuntivo.", "Gêneros são os textos do dia a dia: notícia, crônica, receita...", "Notícia é objetiva; artigo de opinião defende um ponto de vista.", "Narrativa: narrador, personagens, tempo, espaço e enredo."],
quiz: [
{ q: "Uma receita de bolo é predominantemente do tipo:", o: ["Narrativo", "Injuntivo", "Argumentativo", "Descritivo"], a: 1, x: "Ela dá instruções com verbos no imperativo." },
{ q: "Qual gênero relata um fato real e recente de forma objetiva?", o: ["Crônica", "Conto", "Notícia", "Poema"], a: 2, x: "A notícia informa fatos de forma objetiva." },
{ q: "O texto que defende uma opinião com argumentos é:", o: ["Expositivo", "Dissertativo-argumentativo", "Injuntivo", "Descritivo"], a: 1, x: "Defender ponto de vista é característica do argumentativo." },
{ q: "O momento de maior tensão de uma narrativa se chama:", o: ["Desfecho", "Clímax", "Situação inicial", "Narrador"], a: 1, x: "O clímax é o ponto alto do conflito, antes do desfecho." }] },

{ id: "figuras", t: "Figuras de linguagem", d: "Metáfora, comparação, hipérbole, ironia e outras", tags: "metáfora comparação hipérbole ironia personificação",
intro: "Figuras de linguagem são truques para deixar o texto mais expressivo. Você usa várias todo dia sem perceber — tipo 'já te falei mil vezes'.",
body: `## As mais cobradas
**Comparação**: aproxima duas coisas usando um conectivo (como, igual a, feito, tal qual).
*Ele é forte **como** um touro.*

**Metáfora**: aproxima duas coisas **sem** conectivo; uma vira a outra.
*Ele é um touro.* · *Meu coração é um balde despejado.*

**Hipérbole**: exagero proposital.
*Já te falei **um milhão de vezes**!* · *Morri de rir.*

**Personificação (prosopopeia)**: dá características humanas a seres não humanos.
*O vento **sussurrava** na janela.* · *O celular **implorava** por carga.*

**Ironia**: diz o contrário do que quer dizer, geralmente com humor ou crítica.
*Que beleza, tirei zero!*

**Eufemismo**: suaviza algo desagradável.
*Ele **partiu desta para melhor**.* (morreu)

**Onomatopeia**: imita sons.
*Tic-tac, au-au, vrum, cof-cof.*

**Antítese**: aproxima ideias opostas.
*Ri no **início**, chorei no **fim**.*

**Metonímia**: troca uma palavra por outra que tem relação com ela.
*Li **Machado de Assis**.* (a obra dele) · *Bebi **um copo** de suco.* (o conteúdo)

! Comparação ou metáfora?
"Seus olhos brilham como estrelas" → comparação (tem "como").
"Seus olhos são estrelas" → metáfora.

> Dica do Enzola: o "como" é o detector. Achou o conectivo de comparação? É comparação. Não achou, mas uma coisa virou a outra? Metáfora.`,
resumo: ["Comparação tem conectivo (como); metáfora não tem.", "Hipérbole é exagero; eufemismo é suavização.", "Personificação dá ações humanas a não humanos.", "Ironia diz o contrário; onomatopeia imita sons."],
quiz: [
{ q: "'Estou morrendo de fome' é um exemplo de:", o: ["Eufemismo", "Hipérbole", "Ironia", "Onomatopeia"], a: 1, x: "É um exagero proposital." },
{ q: "'A cidade dormia em silêncio' é:", o: ["Personificação", "Comparação", "Antítese", "Metonímia"], a: 0, x: "Dormir é ação de ser vivo, atribuída à cidade." },
{ q: "'Ela é uma flor' é:", o: ["Comparação", "Metáfora", "Hipérbole", "Onomatopeia"], a: 1, x: "Aproxima sem conectivo: metáfora." },
{ q: "Depois de cair na lama: 'Que dia maravilhoso!'. A figura é:", o: ["Ironia", "Eufemismo", "Antítese", "Personificação"], a: 0, x: "Diz o contrário do que sente: ironia." }] },
] };

EST.f2.subjects.cie = { n: "Ciências", e: "🔬", c1: "#10b981", c2: "#047857", aulas: [
{ id: "celula", t: "A célula", d: "A menor unidade da vida e suas partes", tags: "célula núcleo membrana citoplasma organelas animal vegetal",
intro: "Você é feito de trilhões de células. Eu também! Elas são os tijolinhos de todo ser vivo — vamos ver o que tem dentro de uma.",
body: `## O que é a célula
A célula é a **menor unidade viva**. Alguns seres têm uma célula só (**unicelulares**, como bactérias e amebas). Outros têm muitas (**pluricelulares**, como plantas e animais).

## As três partes básicas
- **Membrana plasmática**: o "muro" que envolve a célula e controla o que entra e sai.
- **Citoplasma**: o interior, um líquido gelatinoso onde ficam as organelas.
- **Material genético (DNA)**: as "instruções" da célula. Nas células com **núcleo**, ele fica guardado lá dentro.

## Procariontes e eucariontes
- **Procariontes**: sem núcleo organizado; o DNA fica solto no citoplasma. Ex.: bactérias.
- **Eucariontes**: com núcleo. Ex.: células de animais, plantas e fungos.

## Algumas organelas
- **Mitocôndria**: produz energia para a célula (respiração celular).
- **Ribossomos**: fabricam proteínas.
- **Cloroplasto**: faz fotossíntese (só em células vegetais e de algas).

## Célula animal × célula vegetal
A célula vegetal tem três coisas que a animal não tem:
- **Parede celular** (de celulose), que dá rigidez.
- **Cloroplastos**, para a fotossíntese.
- **Vacúolo** grande, que guarda água.

! Níveis de organização
Célula → tecido → órgão → sistema → organismo.
Ex.: célula muscular → tecido muscular → coração → sistema circulatório → você.

> Dica do Enzola: para lembrar o que só a planta tem, pense em "PCV": Parede, Cloroplasto e Vacúolo grande.`,
resumo: ["A célula é a menor unidade viva.", "Partes básicas: membrana, citoplasma e material genético.", "Procariontes não têm núcleo; eucariontes têm.", "Só a célula vegetal tem parede celular, cloroplastos e vacúolo grande."],
quiz: [
{ q: "Qual organela faz a fotossíntese?", o: ["Mitocôndria", "Cloroplasto", "Ribossomo", "Núcleo"], a: 1, x: "O cloroplasto tem clorofila e faz fotossíntese." },
{ q: "As bactérias são:", o: ["Eucariontes pluricelulares", "Procariontes", "Eucariontes vegetais", "Vírus"], a: 1, x: "Bactérias não têm núcleo organizado: procariontes." },
{ q: "O que a célula vegetal tem e a animal não tem?", o: ["Membrana plasmática", "Citoplasma", "Parede celular", "Mitocôndria"], a: 2, x: "Parede celular de celulose é exclusiva da vegetal (entre essas)." },
{ q: "Qual a ordem correta dos níveis de organização?", o: ["Órgão → célula → tecido", "Célula → tecido → órgão → sistema", "Tecido → célula → sistema", "Sistema → órgão → célula"], a: 1, x: "Do menor para o maior: célula, tecido, órgão, sistema, organismo." }] },

{ id: "digestorio", t: "Sistema digestório", d: "O caminho da comida, da boca ao intestino", tags: "digestão estômago intestino fígado boca",
intro: "Quando você come um pão de queijo, ele faz uma viagem de vários metros pelo seu corpo. Vamos acompanhar essa jornada!",
body: `## Para que serve
O sistema digestório transforma os alimentos em partes bem pequenas (**nutrientes**) que o corpo consegue absorver e usar.

## O caminho do alimento
**1. Boca**: os dentes cortam e trituram (digestão mecânica). A **saliva** começa a digerir o amido (com a enzima amilase).
**2. Faringe e esôfago**: o alimento é engolido e descido por movimentos de contração chamados **peristaltismo**.
**3. Estômago**: o **suco gástrico**, muito ácido, começa a digerir as **proteínas**. O alimento vira uma pasta.
**4. Intestino delgado**: é onde acontece a maior parte da digestão e quase toda a **absorção** de nutrientes, que passam para o sangue.
**5. Intestino grosso**: absorve principalmente **água** e forma as fezes.
**6. Reto e ânus**: as fezes são eliminadas.

## Os ajudantes (glândulas anexas)
- **Fígado**: produz a **bile**, que ajuda a digerir as gorduras. Ela fica guardada na **vesícula biliar**.
- **Pâncreas**: produz o suco pancreático, com enzimas que digerem vários tipos de nutrientes.
- **Glândulas salivares**: produzem a saliva.

! Resumo da viagem
Boca → faringe → esôfago → estômago → intestino delgado → intestino grosso → reto → ânus.

> Dica do Enzola: o intestino delgado é "delgado" porque é fino, não porque é curto. Ele mede vários metros e é o mais comprido do tubo digestório!`,
resumo: ["Digestão quebra o alimento em nutrientes que o corpo absorve.", "Boca começa (saliva); estômago digere proteínas com suco gástrico.", "Intestino delgado: maior parte da digestão e absorção.", "Intestino grosso absorve água; fígado produz bile."],
quiz: [
{ q: "Onde acontece a maior parte da absorção dos nutrientes?", o: ["Estômago", "Intestino delgado", "Esôfago", "Boca"], a: 1, x: "As paredes do intestino delgado absorvem os nutrientes para o sangue." },
{ q: "Qual órgão produz a bile?", o: ["Pâncreas", "Vesícula biliar", "Fígado", "Estômago"], a: 2, x: "O fígado produz; a vesícula só armazena." },
{ q: "O movimento que empurra o alimento pelo esôfago se chama:", o: ["Peristaltismo", "Mastigação", "Respiração", "Absorção"], a: 0, x: "São contrações em onda dos músculos do tubo digestório." },
{ q: "Qual a principal função do intestino grosso?", o: ["Digerir proteínas", "Produzir saliva", "Absorver água", "Produzir bile"], a: 2, x: "Ele absorve água e forma as fezes." }] },

{ id: "circulatorio", t: "Sistema circulatório", d: "Coração, vasos e sangue", tags: "coração sangue artéria veia circulação",
intro: "Seu coração bate umas 100 mil vezes por dia sem você pedir. Hoje a gente descobre o que ele está fazendo esse tempo todo.",
body: `## Para que serve
Levar oxigênio e nutrientes a todas as células e recolher o gás carbônico e outros resíduos.

## O coração
É um músculo do tamanho de um punho fechado, com **4 cavidades**:
- 2 **átrios** (em cima): recebem o sangue.
- 2 **ventrículos** (embaixo): bombeiam o sangue para fora.
O lado **direito** cuida do sangue pobre em oxigênio; o **esquerdo**, do sangue rico em oxigênio. Eles não se misturam.

## Os vasos sanguíneos
- **Artérias**: levam o sangue **do coração para o corpo**. Têm paredes grossas.
- **Veias**: trazem o sangue **do corpo de volta ao coração**.
- **Capilares**: vasos finíssimos onde acontecem as trocas com as células.

## As duas circulações
- **Pequena circulação** (pulmonar): coração → pulmões → coração. O sangue pega oxigênio e deixa gás carbônico.
- **Grande circulação** (sistêmica): coração → corpo todo → coração. O sangue entrega oxigênio às células.

## O sangue
- **Plasma**: a parte líquida.
- **Hemácias** (glóbulos vermelhos): transportam oxigênio (graças à hemoglobina).
- **Leucócitos** (glóbulos brancos): defendem o corpo.
- **Plaquetas**: ajudam na coagulação quando você se machuca.

> Dica do Enzola: **A**rtéria **A**fasta do coração. Veia volta. Pronto, nunca mais confunde!`,
resumo: ["Coração: 4 cavidades (2 átrios e 2 ventrículos).", "Artérias saem do coração; veias voltam para ele.", "Pequena circulação passa pelos pulmões; grande circulação vai ao corpo.", "Hemácias levam oxigênio; leucócitos defendem; plaquetas coagulam."],
quiz: [
{ q: "Quais vasos levam o sangue do coração para o corpo?", o: ["Veias", "Artérias", "Capilares linfáticos", "Brônquios"], a: 1, x: "Artéria afasta do coração." },
{ q: "Que parte do sangue transporta oxigênio?", o: ["Plaquetas", "Leucócitos", "Hemácias", "Plasma"], a: 2, x: "A hemoglobina das hemácias carrega o oxigênio." },
{ q: "Na pequena circulação, o sangue vai do coração para:", o: ["O cérebro", "Os pulmões", "Os rins", "O fígado"], a: 1, x: "É a circulação pulmonar, onde o sangue se oxigena." },
{ q: "Quantas cavidades tem o coração humano?", o: ["2", "3", "4", "6"], a: 2, x: "Dois átrios e dois ventrículos." }] },

{ id: "ecologia", t: "Cadeias e teias alimentares", d: "Quem come quem e para onde vai a energia", tags: "ecologia produtor consumidor decompositor cadeia teia",
intro: "Na natureza todo mundo está ligado pela comida. O capim alimenta o boi, o boi alimenta a onça... e eu, hipopótamo, fico no capim mesmo. 🌱",
body: `## Os papéis na cadeia
- **Produtores**: fazem o próprio alimento pela **fotossíntese**, usando a luz do Sol. Ex.: plantas e algas.
- **Consumidores**: comem outros seres.
  - Primários: comem produtores (herbívoros). Ex.: gafanhoto, coelho.
  - Secundários: comem os primários. Ex.: sapo, cobra.
  - Terciários: comem os secundários. Ex.: gavião.
- **Decompositores**: fungos e bactérias que decompõem restos de seres mortos e devolvem nutrientes ao solo.

! Uma cadeia alimentar
Capim → gafanhoto → sapo → cobra → gavião
(produtor → consumidor 1º → 2º → 3º → 4º)

## Teia alimentar
Na natureza, um animal come vários tipos de alimento e é comido por vários predadores. Juntando muitas cadeias, forma-se uma **teia alimentar**.

## A energia vai diminuindo
A energia entra pelo Sol e passa de um nível para o outro, mas a cada passagem **boa parte se perde** (em calor e nas atividades do ser vivo). Por isso:
- Existem muito mais plantas do que herbívoros, e mais herbívoros do que predadores.
- As cadeias costumam ter poucos níveis.

## O que acontece se um ser some?
Se os sapos desaparecerem, os gafanhotos podem aumentar muito e destruir as plantações, e as cobras ficam sem comida. Tudo está ligado!

> Dica do Enzola: a energia **flui** em um sentido só (do Sol para os consumidores), mas a matéria **circula**, graças aos decompositores.`,
resumo: ["Produtores fazem fotossíntese; consumidores comem outros seres.", "Decompositores (fungos e bactérias) reciclam nutrientes.", "Teia alimentar = várias cadeias ligadas.", "A energia diminui a cada nível da cadeia."],
quiz: [
{ q: "Na cadeia 'capim → coelho → raposa', o coelho é:", o: ["Produtor", "Consumidor primário", "Consumidor secundário", "Decompositor"], a: 1, x: "Ele come o produtor (capim)." },
{ q: "Quem são os decompositores?", o: ["Plantas e algas", "Fungos e bactérias", "Herbívoros", "Carnívoros"], a: 1, x: "Fungos e bactérias decompõem a matéria morta." },
{ q: "Por que há mais plantas do que predadores num ecossistema?", o: ["Porque as plantas vivem mais", "Porque a energia diminui a cada nível", "Porque predadores não comem", "Por acaso"], a: 1, x: "Como a energia se perde de nível em nível, os de cima são sustentados em menor número." },
{ q: "Os produtores obtêm energia:", o: ["Comendo herbívoros", "Pela fotossíntese, com luz do Sol", "Decompondo restos", "Bebendo água"], a: 1, x: "Plantas e algas usam a luz para produzir seu alimento." }] },

{ id: "materia", t: "Estados físicos e mudanças da matéria", d: "Sólido, líquido, gasoso e o ciclo da água", tags: "estados físicos fusão evaporação condensação ebulição sublimação",
intro: "Gelo, água e vapor são a mesma substância em estados diferentes. Hoje você aprende os nomes de cada transformação — cai MUITO em prova.",
body: `## Os três estados principais
- **Sólido**: forma e volume definidos. As partículas ficam bem juntinhas, só vibrando. Ex.: gelo.
- **Líquido**: volume definido, mas a forma é a do recipiente. Ex.: água.
- **Gasoso**: nem forma nem volume definidos; as partículas ficam bem separadas e agitadas. Ex.: vapor.

## As mudanças de estado
Quando **recebe calor**:
- **Fusão**: sólido → líquido (gelo derretendo).
- **Vaporização**: líquido → gasoso. Pode ser:
  - Evaporação: lenta, na superfície (roupa secando no varal).
  - Ebulição: rápida, com bolhas (água fervendo).
- **Sublimação**: sólido → gasoso direto (naftalina, gelo seco).

Quando **perde calor**:
- **Solidificação**: líquido → sólido (água virando gelo no freezer).
- **Condensação (liquefação)**: gasoso → líquido (gotinhas no copo gelado, espelho embaçado).

! Temperaturas da água (ao nível do mar)
Funde/solidifica a **0 °C** e ferve a **100 °C**.
Em lugares altos, como montanhas, a pressão é menor e a água ferve abaixo de 100 °C.

## O ciclo da água
O Sol aquece rios e mares → a água **evapora** → o vapor sobe, esfria e **condensa** formando nuvens → cai como chuva (**precipitação**) → volta para rios, mares e o solo.

> Dica do Enzola: o copo de refrigerante gelado "suando" não está vazando! É o vapor de água do ar que condensa ao encostar no vidro frio.`,
resumo: ["Sólido tem forma fixa; líquido toma a forma do recipiente; gás ocupa todo o espaço.", "Fusão (S→L), vaporização (L→G), sublimação (S→G).", "Solidificação (L→S) e condensação (G→L) acontecem ao perder calor.", "Ciclo da água: evaporação, condensação e precipitação."],
quiz: [
{ q: "O gelo derretendo é um exemplo de:", o: ["Solidificação", "Fusão", "Condensação", "Sublimação"], a: 1, x: "Sólido virando líquido é fusão." },
{ q: "O espelho do banheiro embaçado depois do banho é:", o: ["Evaporação", "Condensação", "Fusão", "Ebulição"], a: 1, x: "O vapor esfria no espelho e vira gotinhas de água." },
{ q: "A roupa secando no varal é um exemplo de:", o: ["Ebulição", "Evaporação", "Sublimação", "Solidificação"], a: 1, x: "Vaporização lenta, na superfície, sem bolhas." },
{ q: "Ao nível do mar, a água pura ferve a:", o: ["0 °C", "50 °C", "100 °C", "212 °C"], a: 2, x: "100 °C na escala Celsius (212 °F é na Fahrenheit)." }] },

{ id: "sistema-solar", t: "O Sistema Solar", d: "Sol, planetas, movimentos da Terra e fases da Lua", tags: "planetas sol lua rotação translação estações",
intro: "Pega o capacete que hoje a aula é no espaço! 🚀 Vamos conhecer a nossa vizinhança cósmica.",
body: `## O Sol
É uma **estrela**, uma enorme bola de gás muito quente que produz luz e calor. Fica a cerca de 150 milhões de km da Terra.

## Os 8 planetas
Em ordem a partir do Sol:
- **Rochosos** (pequenos e sólidos): Mercúrio, Vênus, Terra e Marte.
- **Gasosos** (gigantes): Júpiter, Saturno, Urano e Netuno.
Júpiter é o maior. Mercúrio é o menor e o mais próximo do Sol. Plutão hoje é classificado como **planeta-anão** (desde 2006).

> Dica do Enzola: para decorar a ordem, use a frase "**M**inha **V**ó **T**em **M**uitas **J**oias, **S**ó **U**sa **N**o pescoço". Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano, Netuno!

## Os movimentos da Terra
- **Rotação**: a Terra gira em torno de si mesma. Dura cerca de **24 horas** e causa o **dia e a noite**.
- **Translação**: a Terra dá a volta em torno do Sol. Dura cerca de **365 dias e 6 horas** (a cada 4 anos, as horas somadas viram o dia 29 de fevereiro, no ano bissexto).

## Estações do ano
Acontecem porque o eixo da Terra é **inclinado**. Durante a translação, cada hemisfério recebe mais ou menos luz solar em épocas diferentes. Não é por causa da distância ao Sol!
Quando é verão no Brasil (Hemisfério Sul), é inverno na Europa (Hemisfério Norte).

## A Lua
É o satélite natural da Terra. Ela não tem luz própria: **reflete** a luz do Sol. As **fases** (nova, crescente, cheia e minguante) mudam conforme a posição entre Sol, Terra e Lua, num ciclo de cerca de 29,5 dias.`,
resumo: ["O Sol é uma estrela; há 8 planetas (4 rochosos e 4 gasosos).", "Rotação (~24 h) causa dia e noite; translação (~365 dias) é a volta no Sol.", "As estações acontecem pela inclinação do eixo da Terra.", "A Lua reflete a luz do Sol; suas fases duram ~29,5 dias no total."],
quiz: [
{ q: "Qual movimento da Terra causa o dia e a noite?", o: ["Translação", "Rotação", "Revolução lunar", "Precessão"], a: 1, x: "Girando em torno de si mesma, cada lado fica ora iluminado, ora no escuro." },
{ q: "Qual é o maior planeta do Sistema Solar?", o: ["Saturno", "Terra", "Júpiter", "Netuno"], a: 2, x: "Júpiter é o gigante gasoso mais massivo e maior." },
{ q: "Por que existem estações do ano?", o: ["A Terra se aproxima e se afasta muito do Sol", "Pela inclinação do eixo da Terra", "Por causa da Lua", "Por causa das nuvens"], a: 1, x: "A inclinação faz cada hemisfério receber mais ou menos luz ao longo do ano." },
{ q: "A Lua brilha porque:", o: ["Tem luz própria", "Reflete a luz do Sol", "É uma estrela", "Tem vulcões ativos"], a: 1, x: "Ela é iluminada pelo Sol e reflete essa luz." }] },
] };

EST.f2.subjects.his = { n: "História", e: "🏛️", c1: "#d97706", c2: "#92400e", aulas: [
{ id: "pre-historia", t: "Pré-história", d: "Paleolítico, Neolítico e a Idade dos Metais", tags: "paleolítico neolítico pedra lascada polida agricultura escrita",
intro: "Antes da escrita, os humanos já viviam aventuras incríveis: dominaram o fogo, pintaram cavernas e inventaram a agricultura. Bora voltar no tempo!",
body: `## Por que "Pré-história"?
É o período antes da invenção da **escrita**, que surgiu por volta de 3500 a.C. na Mesopotâmia. Como não há textos dessa época, a gente conhece esses povos por **vestígios**: ferramentas, ossos, fósseis e pinturas rupestres.

## Paleolítico (Idade da Pedra Lascada)
- Ferramentas feitas batendo uma pedra na outra (lascando).
- Os grupos eram **nômades**: mudavam de lugar atrás de comida.
- Viviam da **caça, da pesca e da coleta** de frutos.
- Grande conquista: o **domínio do fogo** (para aquecer, cozinhar, iluminar e se proteger).
- Pinturas nas paredes das cavernas (**arte rupestre**).

## Neolítico (Idade da Pedra Polida)
Começou há cerca de 10 mil anos e trouxe a **Revolução Agrícola**:
- Os humanos aprenderam a **plantar** e a **domesticar animais**.
- Com comida garantida, passaram a viver num lugar fixo (**sedentarização**).
- Surgiram as primeiras aldeias, a cerâmica e a tecelagem.

## Idade dos Metais
Os humanos aprenderam a trabalhar com cobre, bronze e ferro, fazendo armas e ferramentas mais resistentes. As aldeias cresceram e viraram as primeiras cidades.

## E no Brasil?
Há muitos sítios arqueológicos por aqui, como a **Serra da Capivara** (Piauí), com milhares de pinturas rupestres. Um dos fósseis humanos mais antigos das Américas, apelidado de **Luzia**, foi encontrado em Minas Gerais e tem cerca de 11 mil anos.

> Dica do Enzola: Paleo = antigo, Neo = novo, lítico = pedra. Pedra antiga (lascada) e pedra nova (polida).`,
resumo: ["Pré-história = antes da escrita (por volta de 3500 a.C.).", "Paleolítico: nômades, caça e coleta, pedra lascada, domínio do fogo.", "Neolítico: agricultura, domesticação de animais e sedentarização.", "Idade dos Metais: cobre, bronze e ferro; surgem as cidades."],
quiz: [
{ q: "O que marca o fim da Pré-história?", o: ["O domínio do fogo", "A invenção da escrita", "A agricultura", "A roda"], a: 1, x: "A História começa com os registros escritos." },
{ q: "A principal mudança do Neolítico foi:", o: ["O nomadismo", "A agricultura e a sedentarização", "A escrita cuneiforme", "As navegações"], a: 1, x: "A Revolução Agrícola fez os grupos se fixarem num lugar." },
{ q: "Os grupos do Paleolítico eram:", o: ["Sedentários e agricultores", "Nômades, caçadores e coletores", "Moradores de grandes cidades", "Navegadores"], a: 1, x: "Mudavam de lugar em busca de alimento." },
{ q: "A Serra da Capivara, famosa pelas pinturas rupestres, fica no:", o: ["Piauí", "Rio Grande do Sul", "Amazonas", "Paraná"], a: 0, x: "O Parque Nacional da Serra da Capivara fica no Piauí." }] },

{ id: "grecia", t: "Grécia Antiga", d: "Pólis, Atenas, Esparta e a democracia", tags: "grécia atenas esparta democracia pólis filosofia olimpíadas",
intro: "Democracia, filosofia, teatro e Olimpíadas: muita coisa que a gente usa até hoje nasceu na Grécia Antiga. Vamos lá!",
body: `## As pólis
A Grécia Antiga não era um país unificado. Era formada por várias **cidades-Estado** (pólis), cada uma com seu governo, leis e exército. As duas mais famosas eram Atenas e Esparta.

## Atenas
- Valorizava a **filosofia, as artes e o comércio**.
- Criou a **democracia** (por volta do século V a.C.): os cidadãos votavam diretamente nas assembleias.
- Mas atenção: só eram cidadãos os **homens adultos, livres e filhos de atenienses**. Mulheres, estrangeiros e pessoas escravizadas ficavam de fora.

## Esparta
- Era **militarista**: tudo girava em torno da guerra.
- Os meninos saíam de casa aos 7 anos para treinar como soldados.
- O governo era oligárquico (poucos mandavam).

## Legados gregos
- **Filosofia**: Sócrates, Platão e Aristóteles.
- **Jogos Olímpicos**: começaram em 776 a.C., em homenagem a Zeus, em Olímpia.
- **Teatro**: tragédias e comédias.
- **Mitologia**: deuses como Zeus, Atena, Poseidon e Hades.
- Muitas palavras do português vêm do grego: democracia (*demos* = povo, *kratos* = poder), biologia, geografia.

! Democracia ateniense × democracia de hoje
Em Atenas: **direta** (o cidadão votava cada lei) e com poucos cidadãos.
No Brasil hoje: **representativa** (elegemos quem faz as leis) e o voto é de todos os maiores de 16 anos.

> Dica do Enzola: Atenas = cabeça (pensar, votar, filosofar). Esparta = músculo (treinar e guerrear).`,
resumo: ["A Grécia era dividida em cidades-Estado (pólis).", "Atenas criou a democracia direta, mas com poucos cidadãos.", "Esparta era militarista e oligárquica.", "Legados: filosofia, Olimpíadas, teatro e mitologia."],
quiz: [
{ q: "Quem podia votar na democracia de Atenas?", o: ["Todos os moradores", "Homens adultos, livres e filhos de atenienses", "Mulheres e estrangeiros", "Só o rei"], a: 1, x: "Mulheres, estrangeiros e escravizados não eram cidadãos." },
{ q: "Qual pólis era conhecida pela educação militar?", o: ["Atenas", "Esparta", "Roma", "Olímpia"], a: 1, x: "Em Esparta, os meninos treinavam para a guerra desde os 7 anos." },
{ q: "A palavra 'democracia' significa:", o: ["Governo de um só", "Poder do povo", "Governo dos ricos", "Poder dos deuses"], a: 1, x: "Demos = povo; kratos = poder." },
{ q: "Qual destes é um filósofo grego?", o: ["Júlio César", "Aristóteles", "Carlos Magno", "Napoleão"], a: 1, x: "Aristóteles foi aluno de Platão, que foi aluno de Sócrates." }] },

{ id: "roma", t: "Roma Antiga", d: "Monarquia, República, Império e a queda", tags: "roma república império patrícios plebeus senado",
intro: "Roma começou como uma vila e virou um império gigante em volta do Mar Mediterrâneo. E o português veio do latim deles!",
body: `## As três fases
**1. Monarquia** (753 a.C. a 509 a.C.)
Segundo a lenda, Roma foi fundada pelos gêmeos Rômulo e Remo, criados por uma loba. Era governada por reis.

**2. República** (509 a.C. a 27 a.C.)
- O poder ficava com o **Senado** e com os **cônsules**.
- A sociedade se dividia em **patrícios** (ricos, donos de terras e com direitos políticos) e **plebeus** (a maioria, que lutou por mais direitos).
- Roma conquistou muitas terras ao redor do Mediterrâneo.

**3. Império** (27 a.C. a 476 d.C.)
- **Otávio Augusto** se tornou o primeiro imperador.
- Política do **"pão e circo"**: distribuir comida e oferecer espetáculos (como lutas de gladiadores) para acalmar o povo.
- O cristianismo, perseguido no início, virou a religião oficial do Império no fim do século IV.

## A queda
Em 395, o Império foi dividido em **Ocidente** (capital Roma) e **Oriente** (capital Constantinopla). Enfraquecido por crises e pelas invasões de povos que os romanos chamavam de "bárbaros", o **Império Romano do Ocidente caiu em 476**. Essa data marca o início da **Idade Média**.

## Legados romanos
- **Direito romano**: base das leis de muitos países, inclusive o Brasil.
- **Latim**: deu origem ao português, espanhol, italiano, francês e romeno.
- Engenharia: estradas, aquedutos e o arco.

> Dica do Enzola: Monarquia → República → Império. Rei → Senado → Imperador. "Roma: Rei, Senado, Imperador" — é só seguir as letras R, S, I.`,
resumo: ["Fases: Monarquia, República (Senado) e Império (imperador).", "Patrícios tinham poder; plebeus lutaram por direitos.", "Pão e circo: comida e espetáculos para controlar o povo.", "Queda do Império do Ocidente em 476 marca o início da Idade Média."],
quiz: [
{ q: "Quem foi o primeiro imperador romano?", o: ["Júlio César", "Otávio Augusto", "Nero", "Rômulo"], a: 1, x: "Otávio recebeu o título de Augusto em 27 a.C." },
{ q: "Na República romana, quem tinha mais poder político?", o: ["Plebeus", "Patrícios", "Escravizados", "Estrangeiros"], a: 1, x: "Os patrícios eram a elite dona de terras." },
{ q: "A política do 'pão e circo' servia para:", o: ["Ensinar o povo a ler", "Acalmar a população e evitar revoltas", "Treinar soldados", "Cobrar impostos"], a: 1, x: "Comida e diversão diminuíam a insatisfação popular." },
{ q: "Que língua deu origem ao português?", o: ["Grego", "Latim", "Árabe", "Tupi"], a: 1, x: "O português é uma língua latina (românica)." }] },

{ id: "idade-media", t: "Idade Média e feudalismo", d: "Senhores, servos, Igreja e a Peste Negra", tags: "idade média feudalismo feudo servo senhor igreja cruzadas peste negra",
intro: "Castelos, cavaleiros e reis... mas também muito trabalho no campo e muita doença. Bora entender como era a vida na Idade Média europeia.",
body: `## Quando foi
Vai de **476** (queda do Império Romano do Ocidente) até **1453** (tomada de Constantinopla pelos turcos otomanos). São quase mil anos!

## O feudalismo
Foi a forma de organização da Europa Ocidental durante boa parte da Idade Média.
- A economia era **agrária** e quase sem comércio. Cada **feudo** (grande propriedade de terra) produzia quase tudo o que precisava.
- O poder era descentralizado: os **senhores feudais** mandavam nas suas terras, mais do que o rei.

## A sociedade
Era dividida em grupos quase sem mobilidade (quem nascia servo, morria servo):
- **Clero**: os religiosos, que rezavam.
- **Nobreza**: os senhores e cavaleiros, que guerreavam e protegiam.
- **Servos**: os camponeses, que trabalhavam a terra e pagavam obrigações ao senhor.

## Suserania e vassalagem
Um nobre (suserano) dava terras a outro (vassalo). Em troca, o vassalo jurava **fidelidade** e ajuda militar.

## O poder da Igreja Católica
A Igreja era a instituição mais poderosa: tinha muitas terras, influenciava reis e controlava a educação e a cultura. Os monges copiavam livros à mão nos mosteiros.

## As Cruzadas
Expedições militares (séculos XI a XIII) de cristãos europeus para tomar Jerusalém, considerada sagrada. Ajudaram a reativar o comércio entre Europa e Oriente.

## A Peste Negra
Epidemia que atingiu a Europa no século XIV e matou cerca de **um terço** da população. Contribuiu para a crise do feudalismo.

> Dica do Enzola: os três grupos medievais são "os que rezam, os que guerreiam e os que trabalham". Clero, nobreza e servos.`,
resumo: ["Idade Média: de 476 a 1453.", "Feudalismo: economia agrária, feudos e poder descentralizado.", "Sociedade: clero, nobreza e servos, quase sem mobilidade.", "A Igreja era muito poderosa; a Peste Negra matou 1/3 da Europa."],
quiz: [
{ q: "Que fato marca o início da Idade Média?", o: ["Chegada a Jerusalém", "Queda do Império Romano do Ocidente (476)", "Invenção da escrita", "Descoberta da América"], a: 1, x: "Por convenção, a Idade Média começa em 476." },
{ q: "No feudalismo, quem trabalhava a terra?", o: ["O clero", "Os nobres", "Os servos", "Os reis"], a: 2, x: "Os servos cultivavam e pagavam obrigações ao senhor feudal." },
{ q: "A economia feudal era principalmente:", o: ["Industrial", "Agrária", "Baseada em bancos", "Marítima"], a: 1, x: "A terra era a principal riqueza." },
{ q: "A Peste Negra aconteceu no século:", o: ["V", "X", "XIV", "XIX"], a: 2, x: "Ela chegou à Europa por volta de 1347." }] },

{ id: "navegacoes", t: "Grandes Navegações e a chegada ao Brasil", d: "Por que Portugal saiu ao mar e o que aconteceu em 1500", tags: "navegações cabral colombo vasco da gama tordesilhas descobrimento",
intro: "No século XV, navegar era uma aventura perigosa. Mesmo assim, portugueses e espanhóis se lançaram ao oceano. Por quê? Vamos descobrir!",
body: `## Os motivos
- Os europeus queriam as **especiarias** do Oriente (pimenta, cravo, canela, noz-moscada), muito valiosas.
- Em **1453**, os turcos tomaram Constantinopla e dificultaram o comércio pelo caminho de terra. Era preciso achar um caminho **pelo mar**.
- Também buscavam ouro, prata e espalhar o cristianismo.

## Por que Portugal foi pioneiro
- Já era um reino **centralizado** (com o poder nas mãos do rei) desde cedo.
- Tinha uma posição geográfica favorável, virada para o Atlântico.
- Investiu em tecnologia: a **caravela**, a bússola e o astrolábio.

## As viagens mais importantes
- **1492**: Cristóvão Colombo, navegando pela Espanha, chega à América (achando que era a Índia).
- **1494**: o **Tratado de Tordesilhas** divide as terras "descobertas" e a descobrir entre Portugal e Espanha por uma linha imaginária.
- **1498**: Vasco da Gama chega à Índia contornando a África.
- **1500**: Pedro Álvares Cabral chega ao Brasil, em **22 de abril**, no litoral do atual sul da Bahia.

## O "descobrimento"
Os portugueses não chegaram a uma terra vazia. Aqui já viviam **milhões de indígenas**, de muitos povos diferentes, com línguas e culturas próprias. Por isso muitos historiadores preferem falar em **chegada** ou **conquista** dos portugueses.

> Dica do Enzola: a carta de Pero Vaz de Caminha, escrivão da frota de Cabral, é considerada a "certidão de nascimento" do Brasil. Ela descreve a terra e o primeiro encontro com os indígenas.`,
resumo: ["Os europeus buscavam especiarias e um caminho marítimo para o Oriente.", "Portugal foi pioneiro: Estado centralizado, posição geográfica e caravelas.", "1492 Colombo na América; 1498 Vasco da Gama na Índia; 1500 Cabral no Brasil.", "Tordesilhas (1494) dividiu as terras entre Portugal e Espanha."],
quiz: [
{ q: "O que os europeus buscavam no Oriente?", o: ["Café e açúcar", "Especiarias", "Petróleo", "Algodão"], a: 1, x: "Pimenta, cravo e canela valiam muito na Europa." },
{ q: "Em que ano Cabral chegou ao Brasil?", o: ["1492", "1498", "1500", "1530"], a: 2, x: "Em 22 de abril de 1500." },
{ q: "O Tratado de Tordesilhas dividiu terras entre:", o: ["Portugal e Espanha", "França e Inglaterra", "Portugal e Holanda", "Espanha e Itália"], a: 0, x: "Assinado em 1494 entre as duas potências ibéricas." },
{ q: "Por que muitos historiadores criticam o termo 'descobrimento'?", o: ["Porque Cabral nunca veio", "Porque já havia milhões de indígenas vivendo aqui", "Porque foi em 1600", "Porque foram os espanhóis"], a: 1, x: "A terra já era habitada por muitos povos." }] },

{ id: "colonia", t: "Brasil Colônia", d: "Pau-brasil, capitanias, açúcar, escravidão e ouro", tags: "colônia capitanias açúcar engenho escravidão quilombo palmares mineração",
intro: "Por mais de 300 anos, o Brasil foi colônia de Portugal. Entender esse período ajuda a explicar muita coisa do Brasil de hoje.",
body: `## Os primeiros anos: pau-brasil
Nas primeiras décadas, Portugal explorou o **pau-brasil**, árvore que dava uma tinta vermelha usada em tecidos. O trabalho era feito por indígenas, em troca de objetos (o **escambo**).

## Organizando a colônia
- **1534 — Capitanias hereditárias**: o território foi dividido em faixas entregues a nobres portugueses (donatários), que deviam ocupá-las com recursos próprios. A maioria fracassou.
- **1549 — Governo-geral**: Tomé de Sousa chega e funda **Salvador**, a primeira capital.

## O ciclo do açúcar
O açúcar virou a grande riqueza do Brasil nos séculos XVI e XVII, principalmente no **Nordeste** (Pernambuco e Bahia). O sistema era chamado de **plantation**:
- Grandes propriedades (**latifúndio**).
- Um só produto (**monocultura**).
- Produção para **exportação**.
- Trabalho de pessoas **escravizadas**.

## A escravidão
Milhões de africanos foram trazidos à força para o Brasil e escravizados. Indígenas também foram escravizados. As pessoas escravizadas **resistiram** de muitas formas: fugas, revoltas e a formação de **quilombos**.
O maior foi o **Quilombo dos Palmares**, em Alagoas, que resistiu por quase um século. Seu líder mais famoso foi **Zumbi**, morto em 20 de novembro de 1695 — data que hoje é o **Dia da Consciência Negra**.

## O ciclo do ouro
No século XVIII, foi encontrado ouro em **Minas Gerais**. A riqueza deslocou o centro econômico para o Sudeste, e em **1763** a capital passou de Salvador para o **Rio de Janeiro**.

> Dica do Enzola: o plantation tem 4 marcas: **L**atifúndio, **M**onocultura, **E**xportação e **E**scravidão. Esse sistema deixou marcas como a concentração de terras e o racismo, que o Brasil enfrenta até hoje.`,
resumo: ["Primeiro, extração de pau-brasil com trabalho indígena (escambo).", "Capitanias (1534) e Governo-geral (1549, capital em Salvador).", "Açúcar no Nordeste: latifúndio, monocultura, exportação e escravidão.", "Resistência: quilombos como Palmares (Zumbi). Ouro em MG no século XVIII."],
quiz: [
{ q: "Qual foi a primeira capital do Brasil?", o: ["Rio de Janeiro", "São Paulo", "Salvador", "Brasília"], a: 2, x: "Fundada por Tomé de Sousa em 1549." },
{ q: "O sistema de plantation tinha:", o: ["Pequenas propriedades e vários produtos", "Latifúndio, monocultura, exportação e escravidão", "Indústrias e trabalho assalariado", "Comércio só interno"], a: 1, x: "Essas eram as características do engenho de açúcar." },
{ q: "Quem foi Zumbi?", o: ["Um governador-geral", "Líder do Quilombo dos Palmares", "Um donatário", "Um navegador"], a: 1, x: "O 20 de novembro, Dia da Consciência Negra, lembra a sua morte." },
{ q: "A descoberta de ouro no século XVIII aconteceu principalmente em:", o: ["Minas Gerais", "Pernambuco", "Rio Grande do Sul", "Pará"], a: 0, x: "A mineração mudou o centro econômico para o Sudeste." }] },

{ id: "independencia", t: "Independência do Brasil", d: "Da chegada da família real ao 7 de setembro", tags: "independência família real dom joão dom pedro ipiranga 1822",
intro: "O grito do Ipiranga é famoso, mas a independência foi um processo que começou bem antes. Vamos ver como Portugal 'perdeu' o Brasil.",
body: `## A família real foge para o Brasil (1808)
Napoleão Bonaparte invadiu Portugal. Para fugir, a família real portuguesa, com o príncipe regente **Dom João**, veio para o Brasil e se instalou no **Rio de Janeiro**.
Isso mudou muita coisa:
- **Abertura dos portos** às nações amigas (fim do monopólio comercial de Portugal).
- Criação do Banco do Brasil, da Imprensa Régia e do Jardim Botânico.
- Em **1815**, o Brasil virou **Reino Unido** a Portugal e Algarves — deixou de ser colônia na prática.

## A volta de Dom João
Em **1821**, Portugal exigiu a volta do rei. Dom João VI voltou e deixou o filho, **Dom Pedro**, como príncipe regente. As cortes portuguesas queriam que o Brasil voltasse a ser colônia.

## O Dia do Fico (9 de janeiro de 1822)
Portugal mandou Dom Pedro voltar. Ele se recusou e disse a frase famosa: **"Fico!"**.

## O 7 de setembro de 1822
Às margens do riacho **Ipiranga**, em São Paulo, Dom Pedro proclamou a independência. Logo depois foi coroado **Dom Pedro I**, imperador do Brasil.

## Não foi tão pacífica
Em várias províncias houve **guerras** contra as tropas portuguesas. Na **Bahia**, a luta terminou só em **2 de julho de 1823** — data comemorada até hoje pelos baianos.

## O que não mudou
O Brasil virou um império independente, mas a estrutura social continuou: a **escravidão** seguiu até **1888** (Lei Áurea), e o poder ficou com a elite dona de terras.

> Dica do Enzola: a ordem é 1808 (família real chega) → 1815 (Reino Unido) → 1821 (Dom João volta) → 1822 (Fico e Independência).`,
resumo: ["1808: a família real foge de Napoleão e vem para o Rio; abertura dos portos.", "1815: Brasil vira Reino Unido a Portugal.", "9/1/1822 Dia do Fico; 7/9/1822 Independência; Dom Pedro I imperador.", "Houve guerras (Bahia, 2 de julho de 1823) e a escravidão continuou até 1888."],
quiz: [
{ q: "Por que a família real veio para o Brasil em 1808?", o: ["Para passear", "Fugindo da invasão de Napoleão a Portugal", "Para abolir a escravidão", "Porque o Brasil pediu"], a: 1, x: "As tropas francesas invadiram Portugal." },
{ q: "O que foi o Dia do Fico?", o: ["A recusa de Dom Pedro em voltar a Portugal", "A coroação de Dom João", "A abolição da escravidão", "A chegada de Cabral"], a: 0, x: "Em 9 de janeiro de 1822, Dom Pedro decidiu ficar no Brasil." },
{ q: "Depois da independência, a escravidão:", o: ["Acabou em 1822", "Continuou até 1888", "Nunca existiu", "Acabou em 1808"], a: 1, x: "Ela só foi abolida pela Lei Áurea, em 1888." },
{ q: "Em que estado a luta pela independência terminou em 2 de julho de 1823?", o: ["São Paulo", "Bahia", "Rio de Janeiro", "Minas Gerais"], a: 1, x: "O 2 de Julho é a data da Independência da Bahia." }] },
] };

EST.f2.subjects.geo = { n: "Geografia", e: "🌎", c1: "#14b8a6", c2: "#0f766e", aulas: [
{ id: "coordenadas", t: "Orientação e coordenadas geográficas", d: "Pontos cardeais, latitude, longitude e fusos horários", tags: "pontos cardeais latitude longitude equador greenwich fuso horário",
intro: "Como dizer exatamente onde você está no planeta? Com um endereço feito de números! Hoje você aprende o 'GPS' da Geografia.",
body: `## Pontos cardeais
São quatro: **Norte (N)**, **Sul (S)**, **Leste (L ou E)** e **Oeste (O ou W)**.
Entre eles ficam os **colaterais**: Nordeste (NE), Sudeste (SE), Sudoeste (SO) e Noroeste (NO).
O Sol nasce no lado **leste** e se põe no lado **oeste**. Com o braço direito apontando para onde o Sol nasce, você fica de frente para o Norte.

## As linhas imaginárias
- **Linha do Equador**: divide a Terra em **Hemisfério Norte** e **Hemisfério Sul**. É a latitude 0°.
- **Meridiano de Greenwich**: passa por Londres e divide a Terra em **Hemisfério Leste (Oriental)** e **Hemisfério Oeste (Ocidental)**. É a longitude 0°.
- **Trópicos de Câncer e Capricórnio** e os **Círculos Polares** também são linhas importantes. O Trópico de Capricórnio passa por São Paulo!

## Latitude e longitude
- **Latitude**: distância em graus até a Linha do Equador. Vai de 0° a 90° (Norte ou Sul).
- **Longitude**: distância em graus até Greenwich. Vai de 0° a 180° (Leste ou Oeste).
Juntas, formam as **coordenadas geográficas**: o endereço exato de qualquer ponto.

! Exemplo
Brasília fica mais ou menos em 15° S e 47° O. Ou seja: ao sul do Equador e a oeste de Greenwich.

## Fusos horários
A Terra gira 360° em 24 horas, ou seja, 15° por hora. Por isso o planeta foi dividido em **24 fusos** de cerca de 15° cada.
- Indo para o **leste**, as horas **aumentam**; para o **oeste**, **diminuem**.
- O Brasil tem **4 fusos**. O horário de Brasília fica 3 horas atrás de Greenwich (UTC−3).

> Dica do Enzola: **lat**itude = linhas "deitadas", como degraus de uma escada (paralelos). **Long**itude = linhas **long**as, que vão de polo a polo (meridianos).`,
resumo: ["Pontos cardeais: N, S, L e O; o Sol nasce a leste.", "Equador (0° de latitude) divide Norte e Sul; Greenwich (0° de longitude) divide Leste e Oeste.", "Latitude vai até 90°; longitude vai até 180°.", "24 fusos de 15°; o Brasil tem 4; Brasília é UTC−3."],
quiz: [
{ q: "Qual linha divide a Terra em Hemisfério Norte e Sul?", o: ["Greenwich", "Equador", "Trópico de Câncer", "Círculo Polar"], a: 1, x: "A Linha do Equador é a latitude 0°." },
{ q: "Quantos fusos horários tem o Brasil?", o: ["1", "2", "3", "4"], a: 3, x: "O Brasil tem 4 fusos, incluindo o das ilhas oceânicas." },
{ q: "Se em Londres são 15h, que horas são em Brasília (UTC−3)?", o: ["18h", "12h", "15h", "9h"], a: 1, x: "Brasília está 3 horas atrás: 15 − 3 = 12h." },
{ q: "A longitude mede a distância até:", o: ["O Equador", "O Meridiano de Greenwich", "O Polo Sul", "O Trópico de Capricórnio"], a: 1, x: "A longitude vai de 0° a 180° a partir de Greenwich." }] },

{ id: "estrutura-terra", t: "Estrutura da Terra e placas tectônicas", d: "Crosta, manto, núcleo, terremotos e vulcões", tags: "crosta manto núcleo placas tectônicas terremoto vulcão",
intro: "Debaixo dos seus pés tem um planeta inteiro se mexendo bem devagar. Vamos 'cavar' até o centro da Terra!",
body: `## As camadas da Terra
- **Crosta**: a camada mais fina e externa, onde vivemos. É sólida e rochosa.
- **Manto**: a camada mais grossa, logo abaixo da crosta. Tem rochas muito quentes que se movimentam lentamente (como uma massa pastosa).
- **Núcleo**: o centro, formado principalmente por ferro e níquel. O **núcleo externo** é líquido e o **núcleo interno** é sólido, por causa da pressão enorme. A temperatura passa de 5.000 °C.

## Placas tectônicas
A crosta não é uma peça única: ela é dividida em grandes blocos, as **placas tectônicas**, que "boiam" sobre o manto e se movem alguns centímetros por ano.
Há milhões de anos, os continentes estavam juntos num supercontinente chamado **Pangeia**. Por isso o litoral do Brasil e o da África parecem se encaixar.

## Quando as placas se encontram
- Podem **se afastar**, **se chocar** ou **deslizar** uma ao lado da outra.
- Esses movimentos causam **terremotos**, **vulcões** e formam grandes **cordilheiras**, como os Andes e o Himalaia.
- Terremotos no fundo do mar podem provocar **tsunamis**.

## E o Brasil?
O Brasil fica **no meio da Placa Sul-Americana**, longe das bordas. Por isso aqui não há vulcões ativos e os terremotos são raros e geralmente fracos. Já o Chile, na borda da placa, tem muitos terremotos.

> Dica do Enzola: pense num pêssego. A casca fininha é a crosta, a polpa é o manto e o caroço é o núcleo.`,
resumo: ["Camadas: crosta (fina), manto (mais grossa) e núcleo (externo líquido, interno sólido).", "A crosta é dividida em placas tectônicas que se movem sobre o manto.", "O encontro das placas causa terremotos, vulcões e cordilheiras.", "O Brasil fica no meio da Placa Sul-Americana: poucos terremotos."],
quiz: [
{ q: "Em qual camada da Terra nós vivemos?", o: ["Manto", "Núcleo", "Crosta", "Núcleo externo"], a: 2, x: "A crosta é a camada externa e sólida." },
{ q: "Por que o Brasil quase não tem terremotos fortes?", o: ["Porque é muito quente", "Porque fica no meio da placa tectônica", "Porque não tem montanhas", "Porque é cercado de mar"], a: 1, x: "Os grandes tremores acontecem nas bordas das placas." },
{ q: "Como se chamava o supercontinente que existia há milhões de anos?", o: ["Atlântida", "Pangeia", "Gondwana Sul", "Eurásia"], a: 1, x: "A Pangeia se fragmentou e formou os continentes atuais." },
{ q: "O núcleo interno da Terra é:", o: ["Líquido", "Gasoso", "Sólido", "Feito de água"], a: 2, x: "A pressão enorme mantém o núcleo interno sólido." }] },

{ id: "clima", t: "Tempo, clima e os climas do Brasil", d: "A diferença entre tempo e clima e o que influencia cada um", tags: "clima tempo latitude altitude maritimidade massas de ar equatorial semiárido",
intro: "'Hoje está chovendo' é tempo. 'Em Manaus chove muito o ano todo' é clima. Parece igual, mas não é! Vamos entender.",
body: `## Tempo × clima
- **Tempo**: as condições da atmosfera **num momento**. Muda de hora em hora. "Amanhã vai fazer 30 °C."
- **Clima**: o comportamento do tempo ao longo de **muitos anos** num lugar. "O Nordeste tem verões quentes."

## O que influencia o clima
- **Latitude**: quanto mais perto do Equador, mais quente; quanto mais perto dos polos, mais frio.
- **Altitude**: quanto mais alto, mais frio. Por isso Campos do Jordão (SP), na serra, é mais fria que a capital.
- **Maritimidade e continentalidade**: perto do mar, a temperatura varia menos. No interior, a diferença entre dia e noite é maior.
- **Massas de ar**: grandes porções de ar com temperatura e umidade próprias. A massa polar traz o frio para o Sul e o Sudeste.
- **Vegetação e relevo** também interferem: serras podem barrar a umidade.

## Os climas do Brasil
- **Equatorial**: quente e muito úmido o ano todo. Região amazônica.
- **Tropical**: quente, com verão chuvoso e inverno seco. Grande parte do Centro-Oeste e do Sudeste.
- **Tropical de altitude**: temperaturas mais amenas, nas serras do Sudeste.
- **Tropical litorâneo (atlântico)**: quente e úmido, no litoral do Nordeste e do Sudeste.
- **Semiárido**: quente, com chuvas escassas e irregulares. Sertão nordestino.
- **Subtropical**: estações bem definidas, invernos frios e até geada e neve em pontos altos. Região Sul.

> Dica do Enzola: a previsão do tempo no jornal fala de **tempo**. O livro de Geografia fala de **clima**. Se tiver "hoje", "amanhã" ou "nesta semana", é tempo!`,
resumo: ["Tempo = condição do momento; clima = padrão de muitos anos.", "Fatores: latitude, altitude, maritimidade, massas de ar e relevo.", "Brasil: equatorial, tropical, tropical de altitude, litorâneo, semiárido e subtropical.", "O semiárido (sertão) tem chuvas escassas; o subtropical (Sul) tem invernos frios."],
quiz: [
{ q: "'Vai chover em São Paulo amanhã à tarde' fala de:", o: ["Clima", "Tempo", "Relevo", "Vegetação"], a: 1, x: "É uma condição de um momento específico: tempo." },
{ q: "Quanto maior a altitude, a temperatura tende a:", o: ["Subir", "Diminuir", "Ficar igual", "Virar semiárida"], a: 1, x: "Lugares altos são mais frios." },
{ q: "Qual clima predomina no sertão nordestino?", o: ["Equatorial", "Subtropical", "Semiárido", "Tropical de altitude"], a: 2, x: "O semiárido tem poucas chuvas, mal distribuídas." },
{ q: "Que região do Brasil tem o clima subtropical?", o: ["Norte", "Nordeste", "Sul", "Centro-Oeste"], a: 2, x: "O Sul tem estações bem definidas e invernos frios." }] },

{ id: "biomas", t: "Biomas brasileiros", d: "Amazônia, Cerrado, Mata Atlântica, Caatinga, Pampa e Pantanal", tags: "biomas amazônia cerrado mata atlântica caatinga pampa pantanal",
intro: "O Brasil é um dos países com mais biodiversidade do mundo. Bora fazer um tour pelos seis biomas sem sair do sofá!",
body: `## O que é bioma
É um grande conjunto de vida (plantas e animais) com clima, solo e paisagem parecidos. O IBGE considera **6 biomas** no Brasil.

## Amazônia
- O **maior bioma** do país: ocupa quase metade do território.
- Floresta densa e úmida, com a maior bacia hidrográfica do mundo.
- Ameaças: **desmatamento**, queimadas e garimpo ilegal.

## Cerrado
- O **segundo maior**, no Brasil Central.
- Árvores baixas de troncos retorcidos e cascas grossas, que resistem ao fogo.
- Chamado de "berço das águas": nascem nele rios importantes. Muito ameaçado pela expansão da agropecuária.

## Mata Atlântica
- Acompanha o litoral. Era enorme, mas é o bioma **mais devastado**: resta só uma pequena parte da floresta original.
- Lá vivem a maior parte dos brasileiros e ficam grandes cidades.

## Caatinga
- O único bioma **exclusivamente brasileiro**, no sertão nordestino.
- Plantas adaptadas à seca: cactos (como o mandacaru) e árvores que perdem as folhas na estiagem.
- O nome vem do tupi e significa "mata branca".

## Pampa
- No Rio Grande do Sul. Campos com vegetação rasteira (gramíneas), bons para a criação de gado.

## Pantanal
- A **maior planície alagável** do mundo, em Mato Grosso e Mato Grosso do Sul.
- Fica cheio de água na época das chuvas. Muitos animais: onças, jacarés, capivaras e tuiuiús.

> Dica do Enzola: "A-C-M-C-P-P" — Amazônia, Cerrado, Mata Atlântica, Caatinga, Pampa e Pantanal. Os dois "P" são os do Sul e do Centro-Oeste.`,
resumo: ["O Brasil tem 6 biomas.", "Amazônia é o maior; Cerrado é o segundo maior.", "Mata Atlântica é o mais devastado; Caatinga é exclusivamente brasileira.", "Pantanal é a maior planície alagável; Pampa tem campos no RS."],
quiz: [
{ q: "Qual é o maior bioma brasileiro?", o: ["Cerrado", "Amazônia", "Mata Atlântica", "Pantanal"], a: 1, x: "A Amazônia ocupa quase metade do território." },
{ q: "Qual bioma existe somente no Brasil?", o: ["Pampa", "Amazônia", "Caatinga", "Pantanal"], a: 2, x: "A Caatinga é exclusivamente brasileira." },
{ q: "Qual bioma foi o mais devastado ao longo da história?", o: ["Mata Atlântica", "Pampa", "Caatinga", "Amazônia"], a: 0, x: "Ocupado desde a colonização, resta só uma pequena parte dele." },
{ q: "O Pantanal é conhecido por ser:", o: ["Um deserto", "A maior planície alagável do mundo", "Uma floresta de pinheiros", "Uma região de montanhas"], a: 1, x: "Fica alagado na época das chuvas." }] },

{ id: "regioes", t: "As regiões do Brasil", d: "Os 26 estados, o DF e as 5 regiões do IBGE", tags: "regiões estados norte nordeste sudeste sul centro-oeste ibge",
intro: "O Brasil é gigante: o quinto maior país do mundo em área. Para estudar melhor, o IBGE dividiu o país em 5 regiões. Vamos conhecer cada uma!",
body: `## A divisão do IBGE
O Brasil tem **26 estados e o Distrito Federal**, agrupados em **5 regiões**.

## Norte (7 estados)
Acre, Amapá, Amazonas, Pará, Rondônia, Roraima e Tocantins.
- A **maior região** em área, coberta em grande parte pela Amazônia.
- A **menos povoada** em relação ao tamanho. Grandes rios usados como estradas.

## Nordeste (9 estados)
Maranhão, Piauí, Ceará, Rio Grande do Norte, Paraíba, Pernambuco, Alagoas, Sergipe e Bahia.
- A região com **mais estados**.
- Tem o sertão semiárido, o litoral turístico e uma cultura riquíssima (forró, frevo, cordel).

## Centro-Oeste (3 estados + DF)
Mato Grosso, Mato Grosso do Sul, Goiás e o **Distrito Federal**, onde fica **Brasília**, a capital do país.
- Forte na **agropecuária** (soja, milho, gado). Tem o Cerrado e o Pantanal.

## Sudeste (4 estados)
São Paulo, Rio de Janeiro, Minas Gerais e Espírito Santo.
- A região **mais populosa** e com a maior economia do país.
- Tem as duas maiores cidades: São Paulo e Rio de Janeiro.

## Sul (3 estados)
Paraná, Santa Catarina e Rio Grande do Sul.
- A **menor região** em área. Clima subtropical e forte influência de imigrantes europeus.

! Conferindo a conta
7 (Norte) + 9 (Nordeste) + 3 (Centro-Oeste) + 4 (Sudeste) + 3 (Sul) = 26 estados, mais o DF.

> Dica do Enzola: a capital do Brasil já foi Salvador (até 1763), depois o Rio de Janeiro e, desde 1960, Brasília.`,
resumo: ["26 estados + DF em 5 regiões.", "Norte: maior em área e menos povoada; Nordeste: mais estados (9).", "Sudeste: mais populosa e rica; Sul: menor em área.", "Brasília (DF), no Centro-Oeste, é a capital desde 1960."],
quiz: [
{ q: "Qual região tem mais estados?", o: ["Norte", "Nordeste", "Sudeste", "Sul"], a: 1, x: "O Nordeste tem 9 estados." },
{ q: "Qual é a região mais populosa do Brasil?", o: ["Nordeste", "Sul", "Sudeste", "Norte"], a: 2, x: "O Sudeste concentra a maior parte da população." },
{ q: "Em que região fica o Distrito Federal?", o: ["Centro-Oeste", "Sudeste", "Norte", "Nordeste"], a: 0, x: "Brasília fica no Centro-Oeste." },
{ q: "Qual estado faz parte da Região Sul?", o: ["São Paulo", "Santa Catarina", "Goiás", "Espírito Santo"], a: 1, x: "O Sul é formado por Paraná, Santa Catarina e Rio Grande do Sul." }] },

{ id: "populacao", t: "População e urbanização", d: "Quantos somos, onde vivemos e o êxodo rural", tags: "população densidade demográfica urbanização êxodo rural migração",
intro: "Somos mais de 200 milhões de brasileiros! Mas onde a gente mora e por quê? Vamos entender a população do Brasil.",
body: `## Quantos somos
Pelo Censo do IBGE de 2022, o Brasil tem cerca de **203 milhões de habitantes**. É um dos países mais populosos do mundo.

## Populoso × povoado
- **População absoluta**: o total de pessoas. O Brasil é **populoso**.
- **Densidade demográfica**: quantas pessoas há por km² (população ÷ área). Como o Brasil é enorme, a densidade é baixa: é um país **pouco povoado**.

! Calculando a densidade
Uma cidade com 50.000 habitantes e 100 km² tem densidade de 50.000 ÷ 100 = **500 hab/km²**.

## Distribuição desigual
A população se concentra no **litoral** e no **Sudeste**. Isso vem da história: a colonização começou pelo litoral, e depois a industrialização se concentrou no Sudeste. O Norte e o Centro-Oeste têm grandes áreas pouco habitadas.

## Urbanização
Hoje, mais de **8 em cada 10 brasileiros** vivem em cidades. Mas nem sempre foi assim: até os anos 1960, a maioria vivia no campo.
Essa mudança veio com o **êxodo rural**: a saída em massa de pessoas do campo para as cidades, atrás de emprego nas indústrias e melhores condições de vida, e também por causa da mecanização do campo.

## Os problemas do crescimento rápido
As cidades cresceram mais rápido do que a infraestrutura. Resultado:
- Falta de moradia e crescimento de favelas e ocupações em áreas de risco.
- Trânsito, poluição e falta de saneamento básico em muitos bairros.

## Migrações internas
Muitos nordestinos migraram para o Sudeste ao longo do século XX, principalmente para São Paulo e Rio de Janeiro. Hoje também há migração para o Centro-Oeste e para cidades médias.

> Dica do Enzola: populoso é quem tem **muita gente**. Povoado é quem tem gente **bem juntinha**. O Brasil é populoso, mas pouco povoado.`,
resumo: ["O Brasil tem cerca de 203 milhões de habitantes (Censo 2022).", "Densidade demográfica = população ÷ área.", "A população se concentra no litoral e no Sudeste.", "Êxodo rural levou a maioria para as cidades, com problemas urbanos."],
quiz: [
{ q: "Densidade demográfica é:", o: ["O total de habitantes", "Habitantes por km²", "Número de cidades", "Taxa de natalidade"], a: 1, x: "Divide-se a população pela área." },
{ q: "O êxodo rural é:", o: ["A saída de pessoas da cidade para o campo", "A saída de pessoas do campo para a cidade", "A chegada de imigrantes", "O crescimento das florestas"], a: 1, x: "Muitas pessoas deixaram o campo em busca de trabalho nas cidades." },
{ q: "Uma cidade com 20.000 habitantes e 400 km² tem densidade de:", o: ["50 hab/km²", "80 hab/km²", "500 hab/km²", "8.000 hab/km²"], a: 0, x: "20.000 ÷ 400 = 50 hab/km²." },
{ q: "O Brasil pode ser considerado:", o: ["Pouco populoso e muito povoado", "Populoso e pouco povoado", "Pouco populoso e pouco povoado", "Muito povoado em todas as regiões"], a: 1, x: "Tem muita gente, mas espalhada num território enorme." }] },
] };

EST.f2.subjects.ing = { n: "Inglês", e: "🇺🇸", c1: "#6366f1", c2: "#3730a3", aulas: [
{ id: "to-be", t: "Verb to be", d: "Am, is, are: ser e estar", tags: "verb to be am is are pronouns",
intro: "Hello! O verbo **to be** é o mais importante do inglês. Ele significa **ser** e **estar** ao mesmo tempo. Let's go!",
body: `## As formas no presente
- I **am** (eu sou / estou)
- You **are** (você é / está)
- He **is** · She **is** · It **is** (ele, ela, isso)
- We **are** · You **are** (vocês) · They **are** (eles, elas)

> Dica do Enzola: **I** sempre com **am**; **he, she, it** com **is**; o resto com **are**.

## Contrações (o jeito falado)
I'm · you're · he's · she's · it's · we're · they're
! I'm Enzola. I'm a hippo. I'm happy!
Eu sou o Enzola. Eu sou um hipopótamo. Eu estou feliz!

## Negativa
Coloque **not** depois do verbo:
- I am **not** tired. (I'm not tired.)
- She is **not** at home. (She **isn't** at home.)
- They are **not** students. (They **aren't** students.)

## Pergunta
Inverta: o verbo vem **antes** do sujeito.
! Pergunta e resposta curta
**Are** you Brazilian? — Yes, I **am**. / No, I'm **not**.
**Is** he your brother? — Yes, he **is**. / No, he **isn't**.

## It
Usamos **it** para coisas, animais (quando não sabemos o sexo) e para falar de tempo e clima: *It is cold today.* (Está frio hoje.)`,
resumo: ["To be = ser e estar.", "I am · he/she/it is · you/we/they are.", "Negativa: not depois do verbo (isn't, aren't).", "Pergunta: verbo antes do sujeito (Are you...?)."],
quiz: [
{ q: "Complete: She ___ my friend.", o: ["am", "is", "are", "be"], a: 1, x: "She usa is." },
{ q: "Qual é a negativa de 'They are late'?", o: ["They not are late.", "They aren't late.", "They isn't late.", "They don't are late."], a: 1, x: "Coloca not depois de are: aren't." },
{ q: "Como perguntar 'Você está com fome?'", o: ["You are hungry?", "Are you hungry?", "Is you hungry?", "Do you hungry?"], a: 1, x: "Na pergunta, o verbo to be vem antes do sujeito." },
{ q: "Complete: I ___ 13 years old.", o: ["is", "are", "am", "have"], a: 2, x: "Em inglês, idade se diz com to be: I am 13 years old." }] },

{ id: "pronomes", t: "Pronomes em inglês", d: "Subject, object e possessive", tags: "pronouns subject object possessive my your his her",
intro: "Em português dizemos 'eu', 'me' e 'meu'. Em inglês também existem formas diferentes para cada função. Vamos colocar ordem nisso!",
body: `## Subject pronouns (sujeito)
Fazem a ação; vêm **antes** do verbo.
I · you · he · she · it · we · you · they
*She plays video games.*

## Object pronouns (objeto)
Recebem a ação; vêm **depois** do verbo ou da preposição.
me · you · him · her · it · us · you · them
*I love **her**. · Look at **me**! · Call **them**.*

## Possessive adjectives (posse)
Vêm **antes** de um substantivo.
my · your · his · her · its · our · your · their
*This is **my** phone. · **Their** house is big.*

## Tabela resumo
! I → me → my
You → you → your
He → him → his
She → her → her
It → it → its
We → us → our
They → them → their

## Pegadinhas
- **his** (dele) × **her** (dela): em inglês, o possessivo concorda com o **dono**, não com a coisa. *Her car* = o carro dela.
- **its** (dele/dela para coisas e animais) não tem apóstrofo. **It's** = it is.
- **their** (deles) × **there** (lá) × **they're** (they are): soam parecido, mas são diferentes!

> Dica do Enzola: depois do verbo, use o pronome objeto. Nunca diga "I love she", diga "I love **her**".`,
resumo: ["Sujeito: I, you, he, she, it, we, they.", "Objeto (depois do verbo): me, you, him, her, it, us, them.", "Posse (antes do substantivo): my, your, his, her, its, our, their.", "Its (posse) ≠ it's (it is); their ≠ there ≠ they're."],
quiz: [
{ q: "Complete: Can you help ___? (me)", o: ["I", "me", "my", "mine"], a: 1, x: "Depois do verbo usamos o pronome objeto: me." },
{ q: "'O cachorro dela' em inglês é:", o: ["his dog", "her dog", "she dog", "hers dog"], a: 1, x: "Her = dela." },
{ q: "Complete: ___ are my best friends.", o: ["Them", "Their", "They", "There"], a: 2, x: "Sujeito antes do verbo: they." },
{ q: "Qual frase está correta?", o: ["The cat licks it's paw.", "The cat licks its paw.", "The cat licks his' paw.", "The cat licks it paw."], a: 1, x: "Its (sem apóstrofo) indica posse." }] },

{ id: "simple-present", t: "Simple Present", d: "Rotina, hábitos e verdades; do, does e o -s", tags: "simple present do does third person s routine",
intro: "Para falar da sua rotina, do que você gosta e de verdades universais, use o **Simple Present**. Ele tem só um segredinho: o -s da terceira pessoa.",
body: `## Quando usar
- Hábitos e rotina: *I wake up at 7.*
- Gostos: *She likes pizza.*
- Verdades: *Water boils at 100 °C.*
Palavras que costumam aparecer: always, usually, often, sometimes, never, every day.

## Afirmativa
O verbo fica igual, **menos com he, she, it**, que ganham **-s**.
- I play · You play · We play · They play
- He play**s** · She play**s** · It play**s**

## Regras do -s
- Termina em **-s, -sh, -ch, -x, -o**: acrescenta **-es**. watch → watch**es**, go → go**es**.
- Consoante + **y**: troca o y por **-ies**. study → stud**ies**.
- Irregular: have → **has**.

## Negativa
Use **don't** (do not) ou **doesn't** (does not, para he/she/it). O verbo volta à forma básica, sem -s!
! Comparando
I **don't** like coffee.
She **doesn't** like coffee. (e não "doesn't likes")

## Pergunta
Comece com **Do** ou **Does**:
- **Do** you play soccer? — Yes, I do. / No, I don't.
- **Does** he speak English? — Yes, he does. / No, he doesn't.

> Dica do Enzola: o -s é um só. Se ele já está no **does**, o verbo não ganha outro: *Does she play?* (e não "Does she plays?").`,
resumo: ["Usado para rotina, hábitos, gostos e verdades.", "He/she/it: verbo com -s (goes, studies, has).", "Negativa: don't / doesn't + verbo sem -s.", "Pergunta: Do / Does + sujeito + verbo sem -s."],
quiz: [
{ q: "Complete: My brother ___ video games every day.", o: ["play", "plays", "playing", "is play"], a: 1, x: "My brother = he → plays." },
{ q: "Qual é a negativa correta?", o: ["She don't eat meat.", "She doesn't eats meat.", "She doesn't eat meat.", "She not eat meat."], a: 2, x: "Doesn't + verbo na forma básica." },
{ q: "Qual é a forma de 'study' para he?", o: ["studys", "studies", "studyes", "studing"], a: 1, x: "Consoante + y: troca por -ies." },
{ q: "Complete: ___ they live in Brazil?", o: ["Does", "Do", "Are", "Is"], a: 1, x: "Com they usamos do." }] },

{ id: "present-continuous", t: "Present Continuous", d: "O que está acontecendo agora (-ing)", tags: "present continuous progressive ing now",
intro: "Neste exato momento você está lendo esta aula. Em inglês: *You are reading this lesson.* Esse é o Present Continuous!",
body: `## Quando usar
Para ações que estão **acontecendo agora** ou num período atual.
Palavras-chave: now, right now, at the moment, look!, listen!

## Como formar
**to be (am / is / are) + verbo com -ing**
- I **am playing**.
- She **is studying**.
- They **are watching** TV.

## Regras do -ing
- Regra geral: play → play**ing**, read → read**ing**.
- Termina em **-e**: tira o e. make → mak**ing**, dance → danc**ing**.
- Consoante + vogal + consoante (sílaba tônica): **dobra** a última. run → ru**nn**ing, swim → swi**mm**ing, sit → si**tt**ing.
- Termina em **-ie**: troca por **y**. lie → l**ying**, die → d**ying**.

## Negativa e pergunta
Funcionam igual ao verbo to be:
! Exemplos
She **isn't** sleeping. (Ela não está dormindo.)
**Are** you listening to me? — Yes, I am.
What **are** you doing? — I'm studying English!

## Simple Present × Present Continuous
- *I **play** soccer on Saturdays.* → hábito.
- *I **am playing** soccer now.* → agora.

> Dica do Enzola: alguns verbos de estado quase nunca vão para o -ing, como **like, love, want, know, need**. Diga *I want pizza*, e não "I am wanting pizza".`,
resumo: ["Ações acontecendo agora (now, at the moment).", "Forma: am/is/are + verbo-ing.", "-ing: make → making; run → running; lie → lying.", "Verbos de estado (like, want, know) não costumam ir para o -ing."],
quiz: [
{ q: "Complete: Look! The baby ___.", o: ["sleeps", "is sleeping", "sleeping", "are sleeping"], a: 1, x: "'Look!' indica algo acontecendo agora: is sleeping." },
{ q: "Qual é a forma -ing de 'swim'?", o: ["swiming", "swimming", "swimeing", "swimms"], a: 1, x: "Consoante + vogal + consoante: dobra o m." },
{ q: "Qual frase está correta?", o: ["They is playing.", "They are play.", "They are playing.", "They playing."], a: 2, x: "They + are + verbo-ing." },
{ q: "Qual frase descreve um hábito?", o: ["I am reading now.", "I read every night.", "I am reading at the moment.", "Look, I am reading!"], a: 1, x: "'Every night' indica rotina: Simple Present." }] },

{ id: "simple-past", t: "Simple Past", d: "Passado: verbos regulares, irregulares e did", tags: "simple past did regular irregular ed was were",
intro: "Yesterday I played Termo and I won! Para contar o que já aconteceu, a gente usa o **Simple Past**. Vamos nessa.",
body: `## Quando usar
Para ações **terminadas no passado**. Palavras-chave: yesterday, last week, last year, ago, in 2020.

## Verbos regulares: -ed
- play → play**ed** · watch → watch**ed**
- Termina em -e: só **-d**. like → like**d**
- Consoante + y: **-ied**. study → stud**ied**
- Consoante + vogal + consoante: dobra. stop → sto**pp**ed
A forma é a **mesma para todas as pessoas**: I played, she played, they played.

## Verbos irregulares
Não seguem regra, precisam ser decorados. Os mais usados:
! go → went · have → had · do → did · see → saw
eat → ate · make → made · get → got · come → came
buy → bought · take → took · say → said · write → wrote

## To be no passado
- I / he / she / it → **was**
- you / we / they → **were**
*I was tired. · They were at school.*

## Negativa e pergunta com DID
Use **didn't** (did not) e **did**. O verbo volta para a forma básica!
- I **didn't go** to the party. (e não "didn't went")
- **Did** you **see** the game? — Yes, I did. / No, I didn't.

> Dica do Enzola: o "did" já carrega o passado. Então, depois dele, o verbo fica "pelado": *Did she **eat**?* e não "Did she ate?".`,
resumo: ["Ações terminadas no passado (yesterday, ago, last...).", "Regulares: -ed (played, liked, studied, stopped).", "Irregulares precisam ser decorados (go → went, buy → bought).", "Negativa/pergunta: didn't / did + verbo na forma básica."],
quiz: [
{ q: "Qual é o passado de 'go'?", o: ["goed", "went", "gone", "goes"], a: 1, x: "Go é irregular: went." },
{ q: "Complete: I ___ my homework yesterday.", o: ["do", "did", "does", "doing"], a: 1, x: "Do no passado é did." },
{ q: "Qual frase está correta?", o: ["She didn't went home.", "She didn't go home.", "She don't went home.", "She not go home."], a: 1, x: "Didn't + verbo na forma básica." },
{ q: "Complete: They ___ at the beach last weekend.", o: ["was", "were", "are", "is"], a: 1, x: "They no passado do to be: were." }] },

{ id: "there-is", t: "There is / There are e preposições", d: "Dizer o que existe e onde está", tags: "there is there are in on under next to between prepositions",
intro: "Como dizer 'tem um gato embaixo da mesa' em inglês? Com **there is** e as preposições de lugar. Bora decorar o quarto do Enzola!",
body: `## There is / there are (= existe, há, tem)
- **There is** (there's) + singular: *There is a cat in the room.*
- **There are** + plural: *There are three books on the table.*

## Negativa e pergunta
- *There **isn't** a TV in my room.* · *There **aren't** any apples.*
- ***Is there** a bank near here?* — Yes, there is. / No, there isn't.
- ***Are there** any students in the classroom?* — Yes, there are.
- *How many people **are there**?* (Quantas pessoas há?)

## No passado
**There was** (singular) e **there were** (plural): *There were many people at the party.*

## Preposições de lugar
- **in**: dentro. *The phone is **in** my bag.*
- **on**: em cima, encostado na superfície. *The book is **on** the table.*
- **under**: embaixo. *The cat is **under** the bed.*
- **next to**: ao lado. *The lamp is **next to** the sofa.*
- **between**: entre (dois). *The ball is **between** the chairs.*
- **behind**: atrás. **in front of**: na frente.

! Descrevendo um quarto
There is a bed next to the window. There are two pillows on the bed. There is a hippo under the blanket! 🦛

> Dica do Enzola: não use "have" para dizer que algo existe num lugar. Em português dizemos "tem um parque aqui", mas em inglês é *There is a park here*.`,
resumo: ["There is + singular; there are + plural (= há, existe).", "Negativa: there isn't / aren't; pergunta: Is there / Are there?", "Passado: there was / there were.", "Preposições: in, on, under, next to, between, behind, in front of."],
quiz: [
{ q: "Complete: ___ two cats in the garden.", o: ["There is", "There are", "It is", "They have"], a: 1, x: "Plural: there are." },
{ q: "'O livro está em cima da mesa' em inglês é:", o: ["The book is in the table.", "The book is on the table.", "The book is under the table.", "The book is between the table."], a: 1, x: "On = em cima, apoiado na superfície." },
{ q: "Como perguntar 'Tem um banheiro aqui?'", o: ["Have a bathroom here?", "Is there a bathroom here?", "Are there a bathroom here?", "There is a bathroom here?"], a: 1, x: "Singular: Is there...?" },
{ q: "Complete: There ___ a lot of people at the concert yesterday.", o: ["was", "were", "is", "are"], a: 1, x: "Passado e plural (people): there were." }] },
] };
