/* Matérias pra Estudo — Fundamental 1 (1º ao 5º ano). Aulas curtas, linguagem simples. Texto escrito e revisado. */
window.EST = window.EST || {};
EST.f1 = { subjects: {} };

EST.f1.subjects.mat = { n: "Matemática", e: "🔢", c1: "#3b82f6", c2: "#1d4ed8", aulas: [
{ id: "valor-posicional", t: "Unidades, dezenas e centenas", d: "Como os números são formados", tags: "unidade dezena centena valor posicional número",
intro: "Oi! Você sabia que o lugar onde o número fica muda o valor dele? O 2 de 25 vale bem mais que o 2 de 52. Vamos descobrir por quê!",
body: `## Agrupando de 10 em 10
Contamos de **10 em 10**. Quando juntamos 10 unidades, formamos **1 dezena**. Quando juntamos 10 dezenas, formamos **1 centena**.
- 1 dezena = 10 unidades
- 1 centena = 10 dezenas = 100 unidades
- 1 unidade de milhar = 10 centenas = 1.000

## O lugar de cada algarismo
No número **352**:
- o **2** está na casa das **unidades** e vale 2;
- o **5** está na casa das **dezenas** e vale 50;
- o **3** está na casa das **centenas** e vale 300.

! Decompondo
352 = 300 + 50 + 2
3 centenas, 5 dezenas e 2 unidades.

## Comparando números
Para saber qual é maior, olhe primeiro a casa mais alta. 431 é maior que 398, porque 4 centenas é mais que 3 centenas.
Usamos os sinais: **>** (maior que), **<** (menor que) e **=** (igual).

> Dica do Enzola: o "bico" do sinal < ou > sempre aponta para o número menor. Ele é guloso e abre a boca para o maior!`,
resumo: ["10 unidades = 1 dezena; 10 dezenas = 1 centena.", "O valor do algarismo depende da casa onde ele está.", "352 = 300 + 50 + 2.", "> maior que, < menor que."],
quiz: [
{ q: "No número 485, quanto vale o 8?", o: ["8", "80", "800", "85"], a: 1, x: "O 8 está na casa das dezenas: vale 80." },
{ q: "Quantas unidades tem 1 centena?", o: ["10", "100", "1.000", "50"], a: 1, x: "1 centena = 100 unidades." },
{ q: "Qual sinal completa: 527 ___ 572?", o: [">", "<", "="], a: 1, x: "527 tem 2 dezenas e 572 tem 7 dezenas, então 527 é menor." }] },

{ id: "soma-subtracao", t: "Adição e subtração", d: "Juntar, tirar e a conta armada", tags: "adição soma subtração menos vai um empresta",
intro: "Somar é juntar, subtrair é tirar. Parece fácil, e é! Hoje você aprende a fazer a conta armada sem medo.",
body: `## Adição (+): juntar
Quando juntamos quantidades, fazemos uma adição. O resultado se chama **soma** ou **total**.
! Tenho 12 figurinhas e ganhei mais 7.
12 + 7 = 19 figurinhas.

## Subtração (−): tirar, comparar, quanto falta
O resultado se chama **diferença** ou **resto**.
! Tinha 20 balas e dei 8.
20 − 8 = 12 balas.

## Conta armada
Coloque unidade embaixo de unidade e dezena embaixo de dezena. Comece sempre pela **direita** (pelas unidades).

! Adição com "vai um": 48 + 35
8 + 5 = 13 → escreve 3 e "vai 1" para as dezenas.
4 + 3 + 1 = 8 → resultado: 83.

! Subtração com "empresta": 52 − 27
2 − 7 não dá → o 5 empresta 1 dezena, o 2 vira 12.
12 − 7 = 5. Depois 4 − 2 = 2 → resultado: 25.

> Dica do Enzola: para conferir uma subtração, some o resultado com o número que você tirou. 25 + 27 = 52. Deu certo!`,
resumo: ["Adição junta quantidades; o resultado é a soma.", "Subtração tira ou compara; o resultado é a diferença.", "Na conta armada, comece pelas unidades (direita).", "Confira a subtração com uma adição."],
quiz: [
{ q: "Quanto é 36 + 27?", o: ["53", "63", "513", "59"], a: 1, x: "6 + 7 = 13 (vai 1); 3 + 2 + 1 = 6 → 63." },
{ q: "Quanto é 70 − 24?", o: ["46", "54", "56", "44"], a: 0, x: "70 − 24 = 46. Prova: 46 + 24 = 70." },
{ q: "Ana tem 15 lápis e Pedro tem 9. Quantos lápis Ana tem a mais?", o: ["24", "6", "5", "7"], a: 1, x: "Comparar é subtrair: 15 − 9 = 6." }] },

{ id: "multiplicacao", t: "Multiplicação e tabuada", d: "Somar o mesmo número várias vezes", tags: "multiplicação vezes tabuada dobro triplo",
intro: "Multiplicação é um atalho para somas repetidas. Em vez de 5 + 5 + 5 + 5, a gente fala 4 vezes 5. Bora!",
body: `## A ideia
**4 × 5** quer dizer "4 vezes o número 5": 5 + 5 + 5 + 5 = 20.
O resultado se chama **produto**.

! 3 caixas com 6 ovos em cada uma
3 × 6 = 18 ovos.

## Palavras importantes
- **Dobro**: vezes 2. O dobro de 7 é 14.
- **Triplo**: vezes 3. O triplo de 5 é 15.

## Truques da tabuada
- Qualquer número vezes **1** é ele mesmo: 8 × 1 = 8.
- Qualquer número vezes **0** é 0: 9 × 0 = 0.
- Vezes **10**: é só colocar um zero no fim: 7 × 10 = 70.
- Vezes **5**: o resultado sempre termina em 0 ou 5.
- A ordem não muda o resultado: 3 × 8 = 8 × 3 = 24.

## Tabuada do 9 na mão
Abra as 10 mãos. Para 9 × 3, abaixe o 3º dedo: ficam 2 dedos antes e 7 depois → **27**!

> Dica do Enzola: não precisa decorar tudo de uma vez. Aprenda uma tabuada por semana e treine com jogos!`,
resumo: ["Multiplicar é somar o mesmo número várias vezes.", "Dobro = ×2; triplo = ×3.", "×1 dá o próprio número; ×0 dá zero; ×10 põe um zero.", "A ordem dos números não muda o produto."],
quiz: [
{ q: "Quanto é 6 × 7?", o: ["42", "36", "48", "13"], a: 0, x: "6 × 7 = 42." },
{ q: "Qual é o triplo de 8?", o: ["16", "11", "24", "32"], a: 2, x: "Triplo é vezes 3: 3 × 8 = 24." },
{ q: "Quanto é 25 × 0?", o: ["25", "0", "1", "250"], a: 1, x: "Qualquer número vezes zero é zero." },
{ q: "5 amigos têm 4 cartas cada. Quantas cartas ao todo?", o: ["9", "20", "1", "25"], a: 1, x: "5 × 4 = 20." }] },

{ id: "divisao", t: "Divisão", d: "Repartir em partes iguais", tags: "divisão dividir metade resto",
intro: "Dividir é repartir igualzinho, sem ninguém ficar com mais. Ideal para dividir pizza entre amigos!",
body: `## A ideia
**12 ÷ 3** quer dizer: repartir 12 em 3 partes iguais. Cada parte fica com **4**.
O resultado se chama **quociente**.

! 20 balas para 4 crianças
20 ÷ 4 = 5 balas para cada uma.

## Divisão e multiplicação são parceiras
Se 4 × 5 = 20, então 20 ÷ 4 = 5 e 20 ÷ 5 = 4.
Usar a tabuada ajuda muito a dividir!

## Metade, terça parte...
- **Metade**: dividir por 2. A metade de 18 é 9.
- **Terça parte**: dividir por 3. A terça parte de 15 é 5.

## Quando sobra: o resto
Nem toda divisão é exata.
! 14 figurinhas para 4 amigos
Cada um ganha 3 (4 × 3 = 12) e **sobram 2**.
14 ÷ 4 = 3, com **resto 2**.

> Dica do Enzola: o resto sempre tem que ser menor que o número pelo qual você está dividindo. Se sobrou mais, dá para dar mais um para cada!`,
resumo: ["Dividir é repartir em partes iguais.", "Divisão é o contrário da multiplicação.", "Metade = ÷2; terça parte = ÷3.", "Quando não dá exato, o que sobra é o resto."],
quiz: [
{ q: "Quanto é 36 ÷ 6?", o: ["5", "6", "7", "30"], a: 1, x: "6 × 6 = 36, então 36 ÷ 6 = 6." },
{ q: "Qual é a metade de 50?", o: ["20", "25", "100", "10"], a: 1, x: "50 ÷ 2 = 25." },
{ q: "17 ÷ 5 dá 3 e sobra quanto?", o: ["1", "2", "3", "5"], a: 1, x: "5 × 3 = 15; 17 − 15 = 2 de resto." }] },

{ id: "fracoes", t: "Frações para começar", d: "Metade, terço, quarto", tags: "fração metade terço quarto pizza",
intro: "Quando cortamos uma pizza em pedaços iguais, cada pedaço é uma fração dela. Bora comer... quer dizer, estudar!",
body: `## O que é fração
Fração é **uma parte de um inteiro** dividido em partes **iguais**.
Em **1/4** (um quarto):
- o número de baixo (4) diz em quantas partes o inteiro foi dividido;
- o número de cima (1) diz quantas partes pegamos.

## Os nomes
- 1/2 = um meio (metade)
- 1/3 = um terço
- 1/4 = um quarto
- 1/5 = um quinto
- 3/4 = três quartos

! Uma pizza cortada em 8 pedaços. Comi 3.
Comi 3/8 (três oitavos) da pizza.

## Quanto mais pedaços, menor cada um
Se a mesma pizza é dividida em 2, cada pedaço é grande. Dividida em 8, cada pedaço é pequeno.
Então **1/2 é maior que 1/8**.

## Fração de uma quantidade
! Quanto é 1/3 de 12 balas?
Divida 12 por 3: 12 ÷ 3 = 4 balas.

> Dica do Enzola: para a fração valer, as partes precisam ser iguais. Pedaço gigante e pedaço miniatura não conta!`,
resumo: ["Fração é parte de um inteiro dividido em partes iguais.", "Número de baixo: em quantas partes dividiu; de cima: quantas pegou.", "Quanto mais partes, menor cada pedaço.", "1/3 de 12 = 12 ÷ 3 = 4."],
quiz: [
{ q: "Um chocolate tem 4 pedaços e você comeu 1. Que fração comeu?", o: ["1/4", "4/1", "1/3", "3/4"], a: 0, x: "1 de 4 pedaços: um quarto." },
{ q: "O que é maior: 1/2 ou 1/6 da mesma pizza?", o: ["1/2", "1/6", "São iguais"], a: 0, x: "Com menos partes, cada pedaço é maior." },
{ q: "Quanto é a metade de 10 laranjas?", o: ["2", "5", "20", "8"], a: 1, x: "10 ÷ 2 = 5." }] },

{ id: "medidas", t: "Medidas: tempo, tamanho e dinheiro", d: "Horas, metros, quilos e reais", tags: "medidas hora minuto metro centímetro quilo litro dinheiro real",
intro: "Medir está em tudo: a hora do recreio, a sua altura, o troco da cantina. Vamos aprender as principais!",
body: `## Tempo
- 1 minuto = 60 segundos
- 1 hora = 60 minutos
- 1 dia = 24 horas
- 1 semana = 7 dias
- 1 ano = 12 meses (365 dias)
Meia hora são 30 minutos.

## Comprimento
- 1 metro (m) = 100 centímetros (cm)
- 1 quilômetro (km) = 1.000 metros
Usamos a régua para medir em centímetros e a fita métrica para medir em metros.

## Massa ("peso") e capacidade
- 1 quilograma (kg) = 1.000 gramas (g)
- 1 litro (L) = 1.000 mililitros (mL)

## Dinheiro
O dinheiro do Brasil é o **real (R$)**. 1 real = 100 centavos.
! Comprei um lanche de R$ 7,50 e paguei com R$ 10,00.
Troco: 10,00 − 7,50 = R$ 2,50.

> Dica do Enzola: para ler as horas no relógio de ponteiros, o ponteiro pequeno mostra a hora e o grande mostra os minutos.`,
resumo: ["1 hora = 60 minutos; 1 dia = 24 horas.", "1 metro = 100 centímetros; 1 km = 1.000 metros.", "1 kg = 1.000 g; 1 litro = 1.000 mL.", "1 real = 100 centavos."],
quiz: [
{ q: "Quantos minutos tem 1 hora?", o: ["24", "60", "100", "30"], a: 1, x: "1 hora = 60 minutos." },
{ q: "Quantos centímetros tem 1 metro?", o: ["10", "100", "1.000", "60"], a: 1, x: "1 m = 100 cm." },
{ q: "Paguei R$ 5,00 por algo de R$ 3,25. Qual o troco?", o: ["R$ 1,75", "R$ 2,25", "R$ 2,75", "R$ 1,25"], a: 0, x: "5,00 − 3,25 = 1,75." }] },

{ id: "formas", t: "Formas geométricas", d: "Figuras planas e sólidos", tags: "geometria quadrado triângulo círculo cubo esfera",
intro: "Olhe em volta: a janela é um retângulo, a bola é uma esfera, o dado é um cubo. Geometria está em todo lugar!",
body: `## Figuras planas (achatadas)
- **Quadrado**: 4 lados iguais e 4 cantos retos.
- **Retângulo**: 4 lados, com os lados opostos iguais.
- **Triângulo**: 3 lados.
- **Círculo**: redondo, sem lados nem cantos.
- **Pentágono**: 5 lados. **Hexágono**: 6 lados (como o favo de mel 🐝).

## Sólidos geométricos (que ocupam espaço)
- **Cubo**: 6 faces quadradas. Ex.: dado.
- **Paralelepípedo**: faces retangulares. Ex.: caixa de sapato, tijolo.
- **Esfera**: redonda por todos os lados. Ex.: bola.
- **Cilindro**: como uma lata de refrigerante.
- **Cone**: como a casquinha de sorvete.
- **Pirâmide**: base com lados e faces triangulares que se encontram em uma ponta.

## Faces, arestas e vértices
- **Face**: cada "lado" achatado do sólido.
- **Aresta**: a linha onde duas faces se encontram.
- **Vértice**: a ponta, o cantinho.
Um cubo tem 6 faces, 12 arestas e 8 vértices.

> Dica do Enzola: os sólidos que rolam (esfera, cilindro, cone) têm partes arredondadas. Os que não rolam têm só faces planas!`,
resumo: ["Figuras planas: quadrado, retângulo, triângulo, círculo.", "Sólidos: cubo, paralelepípedo, esfera, cilindro, cone, pirâmide.", "Faces, arestas e vértices formam os sólidos.", "Cubo: 6 faces, 12 arestas, 8 vértices."],
quiz: [
{ q: "Quantos lados tem um triângulo?", o: ["2", "3", "4", "5"], a: 1, x: "Tri = três." },
{ q: "Uma bola tem forma de:", o: ["Cubo", "Cone", "Esfera", "Pirâmide"], a: 2, x: "É redonda por todos os lados: esfera." },
{ q: "Quantas faces tem um dado (cubo)?", o: ["4", "6", "8", "12"], a: 1, x: "O dado tem 6 faces, numeradas de 1 a 6." }] },
] };

EST.f1.subjects.por = { n: "Português", e: "✏️", c1: "#ef4444", c2: "#b91c1c", aulas: [
{ id: "alfabeto", t: "Alfabeto, vogais e consoantes", d: "As 26 letras e a ordem alfabética", tags: "alfabeto letras vogais consoantes ordem alfabética",
intro: "Toda palavra é feita de letras. Vamos conhecer o time completo: as 26 letras do nosso alfabeto!",
body: `## O alfabeto
A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
São **26 letras**. As letras K, W e Y aparecem em nomes e palavras de outras línguas, como *kiwi*, *Wagner* e *Yasmin*.

## Vogais e consoantes
- **Vogais**: A, E, I, O, U. Toda sílaba tem pelo menos uma vogal.
- **Consoantes**: todas as outras letras (B, C, D, F, G...).

## Maiúsculas e minúsculas
Cada letra tem duas formas: **A** e **a**.
Usamos letra maiúscula no **começo das frases** e nos **nomes** de pessoas, cidades e países: *Enzola mora no Brasil.*

## Ordem alfabética
É a ordem das letras do alfabeto. É assim que os dicionários e as listas de chamada são organizados.
! Colocando em ordem alfabética
gato, abelha, macaco → **a**belha, **g**ato, **m**acaco
Se começar com a mesma letra, olhe a segunda: **ba**nana vem antes de **bo**la.

> Dica do Enzola: cante a música do alfabeto devagar, apontando cada letra. Ajuda muito a decorar a ordem!`,
resumo: ["O alfabeto tem 26 letras.", "Vogais: A, E, I, O, U; o resto são consoantes.", "Maiúscula no começo da frase e em nomes.", "Ordem alfabética: se a 1ª letra for igual, olhe a 2ª."],
quiz: [
{ q: "Quantas letras tem o nosso alfabeto?", o: ["23", "24", "26", "30"], a: 2, x: "São 26 letras, contando K, W e Y." },
{ q: "Qual destas letras é uma vogal?", o: ["B", "E", "T", "M"], a: 1, x: "As vogais são A, E, I, O, U." },
{ q: "Qual palavra vem primeiro na ordem alfabética?", o: ["pato", "bola", "casa", "dado"], a: 1, x: "B vem antes de C, D e P." }] },

{ id: "silabas", t: "Sílabas", d: "Separar palavras e contar pedacinhos", tags: "sílaba separação monossílaba dissílaba trissílaba polissílaba",
intro: "Fale devagar: ca-sa. Cada pedacinho que sai numa só vez é uma sílaba. Vamos bater palmas para contar!",
body: `## O que é sílaba
É cada pedaço da palavra que falamos de uma vez só.
**ja-ne-la** tem 3 sílabas.
Toda sílaba tem uma **vogal**.

## Quantas sílabas?
- **Monossílaba** (1 sílaba): pé, sol, mar.
- **Dissílaba** (2 sílabas): ca-sa, li-vro.
- **Trissílaba** (3 sílabas): sa-pa-to, bo-ne-ca.
- **Polissílaba** (4 ou mais): bor-bo-le-ta, hi-po-pó-ta-mo.

! Bata palmas!
hi-po-pó-ta-mo → 5 palmas → polissílaba. 🦛

## Separando sílabas com cuidado
- **rr** e **ss** se separam: car-ro, pás-sa-ro.
- **ch**, **lh**, **nh** ficam juntos: chu-va, fi-lho, ma-nhã.
- **qu** e **gu** ficam juntos: **que**-ri-do, **guer**-ra.

> Dica do Enzola: na hora de separar, fale a palavra em voz alta bem devagar, como se estivesse chamando alguém longe: "bor... bo... le... ta!"`,
resumo: ["Sílaba é cada pedaço falado de uma vez.", "Toda sílaba tem vogal.", "Mono (1), di (2), tri (3), poli (4 ou mais).", "rr e ss se separam; ch, lh, nh ficam juntos."],
quiz: [
{ q: "Quantas sílabas tem a palavra 'bola'?", o: ["1", "2", "3", "4"], a: 1, x: "bo-la: 2 sílabas." },
{ q: "Qual separação está correta?", o: ["ca-rro", "car-ro", "c-arro", "carr-o"], a: 1, x: "O rr se separa: car-ro." },
{ q: "A palavra 'sol' é:", o: ["Monossílaba", "Dissílaba", "Trissílaba", "Polissílaba"], a: 0, x: "Tem uma sílaba só." }] },

{ id: "substantivos", t: "Substantivos", d: "Palavras que dão nome às coisas", tags: "substantivo próprio comum coletivo nome",
intro: "Tudo tem nome: você, sua cidade, seu bichinho, a escola. As palavras que dão nome se chamam substantivos!",
body: `## O que é substantivo
É a palavra que dá nome a pessoas, animais, lugares, objetos e sentimentos.
*menino, cachorro, cidade, mesa, alegria*

## Comum e próprio
- **Comum**: nome geral, escrito com letra minúscula. *cachorro, rio, cidade*
- **Próprio**: nome específico de alguém ou de um lugar, com **letra maiúscula**. *Rex, Rio Amazonas, Salvador, Enzola*

! Comum ou próprio?
"A **menina** chamada **Laura** mora em **Recife**."
menina = comum · Laura = próprio · Recife = próprio

## Coletivos
Algumas palavras indicam um grupo:
- **cardume**: de peixes
- **rebanho**: de bois ou ovelhas
- **enxame**: de abelhas
- **alcateia**: de lobos
- **biblioteca**: de livros
- **constelação**: de estrelas

> Dica do Enzola: se dá para colocar "o", "a", "um" ou "uma" antes da palavra, ela provavelmente é um substantivo: *o* gato, *uma* flor.`,
resumo: ["Substantivo dá nome a seres, lugares, coisas e sentimentos.", "Comum: nome geral, minúscula.", "Próprio: nome específico, maiúscula.", "Coletivo: nome de um grupo (cardume, enxame)."],
quiz: [
{ q: "Qual destas palavras é um substantivo próprio?", o: ["cidade", "Brasil", "menino", "flor"], a: 1, x: "Brasil é o nome específico de um país." },
{ q: "Um grupo de abelhas se chama:", o: ["Cardume", "Enxame", "Rebanho", "Alcateia"], a: 1, x: "Enxame é o coletivo de abelhas." },
{ q: "Na frase 'O gato dormiu', qual é o substantivo?", o: ["O", "gato", "dormiu"], a: 1, x: "Gato dá nome a um animal." }] },

{ id: "genero-numero", t: "Masculino, feminino, singular e plural", d: "Como as palavras mudam", tags: "gênero número masculino feminino singular plural",
intro: "As palavras mudam de roupa: o menino vira a menina, o livro vira os livros. Vamos ver como!",
body: `## Masculino e feminino
- **Masculino**: usamos **o** ou **um**. *o menino, um gato*
- **Feminino**: usamos **a** ou **uma**. *a menina, uma gata*

Alguns jeitos de formar o feminino:
- trocando **o** por **a**: aluno → aluna
- acrescentando **a**: professor → professora
- palavra diferente: homem → mulher, boi → vaca, cavalo → égua, pai → mãe

## Singular e plural
- **Singular**: um só. *o lápis, a flor*
- **Plural**: mais de um. *os lápis, as flores*

Jeitos de formar o plural:
- acrescentando **s**: casa → casas
- palavras terminadas em **r**, **s** ou **z** ganham **es**: flor → flores, luz → luzes
- terminadas em **ão** podem virar **ões**, **ães** ou **ãos**: balão → balões, pão → pães, mão → mãos
- terminadas em **l** viram **is**: anel → anéis, animal → animais

! Tudo junto
"O menino feliz" → "As meninas felizes"

> Dica do Enzola: na dúvida sobre o plural de uma palavra com "ão", procure no dicionário. Nem o hipopótamo decora todas!`,
resumo: ["Masculino usa o/um; feminino usa a/uma.", "Alguns femininos são palavras diferentes (boi → vaca).", "Plural: s, es, is, ões/ães/ãos.", "Artigo e palavra combinam: as flores, os livros."],
quiz: [
{ q: "Qual é o feminino de 'cavalo'?", o: ["cavala", "égua", "vaca", "ovelha"], a: 1, x: "O feminino de cavalo é égua." },
{ q: "Qual é o plural de 'flor'?", o: ["flors", "flores", "floris", "flor"], a: 1, x: "Terminadas em R ganham ES." },
{ q: "Qual é o plural de 'pão'?", o: ["pãos", "pões", "pães", "pãoes"], a: 2, x: "O plural de pão é pães." }] },

{ id: "pontuacao", t: "Sinais de pontuação", d: "Ponto final, interrogação, exclamação e mais", tags: "pontuação ponto interrogação exclamação travessão vírgula",
intro: "Os sinais de pontuação mostram como ler a frase: perguntando, gritando de alegria ou só contando algo. Vamos conhecer!",
body: `## Os principais
- **Ponto final ( . )**: termina uma frase que afirma ou nega algo. *Hoje está sol.*
- **Ponto de interrogação ( ? )**: faz uma pergunta. *Você quer brincar?*
- **Ponto de exclamação ( ! )**: mostra emoção, surpresa ou alegria. *Que bolo gostoso!*
- **Vírgula ( , )**: faz uma pequena pausa e separa itens de uma lista. *Comprei maçã, banana e uva.*
- **Dois-pontos ( : )**: anunciam uma fala ou uma lista. *A professora disse:*
- **Travessão ( — )**: mostra que um personagem vai falar.

! Um diálogo
Enzola perguntou:
— Vamos jogar bola?
E o amigo respondeu:
— Vamos!

## A pontuação muda o sentido
*Você comeu o bolo.* → afirma.
*Você comeu o bolo?* → pergunta.
*Você comeu o bolo!* → surpresa!

> Dica do Enzola: depois do ponto final, a próxima frase começa com letra maiúscula. Sempre!`,
resumo: ["Ponto final termina frases que afirmam ou negam.", "? faz pergunta; ! mostra emoção.", "Vírgula separa itens de uma lista.", "Travessão mostra a fala do personagem."],
quiz: [
{ q: "Qual sinal usamos no fim de uma pergunta?", o: ["Ponto final", "Interrogação", "Exclamação", "Vírgula"], a: 1, x: "O ponto de interrogação indica pergunta." },
{ q: "Em 'Que dia lindo!', o sinal mostra:", o: ["Pergunta", "Emoção", "Lista", "Fala"], a: 1, x: "A exclamação mostra emoção." },
{ q: "Qual sinal indica a fala de um personagem no diálogo?", o: ["Travessão", "Ponto final", "Vírgula", "Interrogação"], a: 0, x: "O travessão abre a fala." }] },

{ id: "verbos-adjetivos", t: "Verbos e adjetivos", d: "Palavras de ação e de característica", tags: "verbo ação adjetivo característica tempo passado presente futuro",
intro: "Algumas palavras mostram o que a gente faz (correr, pular). Outras mostram como as coisas são (grande, fofo). Vamos ver!",
body: `## Verbos: as palavras de ação
Verbo indica uma **ação** (o que alguém faz), um **estado** ou um **fenômeno da natureza**.
*correr, comer, estudar, ser, estar, chover*

## O verbo mostra o tempo
- **Passado** (já aconteceu): *Ontem eu **joguei** bola.*
- **Presente** (está acontecendo): *Hoje eu **jogo** bola.*
- **Futuro** (vai acontecer): *Amanhã eu **jogarei** bola.*

## Adjetivos: as palavras de característica
Adjetivo diz **como é** o substantivo.
*O hipopótamo **fofo**. A casa **grande**. O dia **ensolarado**.*

! Encontre o adjetivo
"A menina alegre ganhou um presente bonito."
alegre e bonito são adjetivos.

## Adjetivos opostos (antônimos)
- grande × pequeno
- alto × baixo
- feliz × triste
- quente × frio

> Dica do Enzola: para achar o verbo, pergunte "o que aconteceu?". Para achar o adjetivo, pergunte "como ele é?".`,
resumo: ["Verbo indica ação, estado ou fenômeno da natureza.", "O verbo mostra o tempo: passado, presente ou futuro.", "Adjetivo dá característica ao substantivo.", "Antônimos são palavras de sentido oposto."],
quiz: [
{ q: "Qual destas palavras é um verbo?", o: ["bonito", "pular", "mesa", "azul"], a: 1, x: "Pular é uma ação." },
{ q: "Em 'O cachorro peludo latiu', qual é o adjetivo?", o: ["cachorro", "peludo", "latiu", "O"], a: 1, x: "Peludo diz como o cachorro é." },
{ q: "'Ontem eu brinquei' está em qual tempo?", o: ["Passado", "Presente", "Futuro"], a: 0, x: "Ontem já aconteceu: passado." }] },
] };

EST.f1.subjects.cie = { n: "Ciências", e: "🌱", c1: "#10b981", c2: "#047857", aulas: [
{ id: "seres-vivos", t: "Seres vivos e não vivos", d: "O que tem vida e o que não tem", tags: "seres vivos não vivos nascem crescem reproduzem",
intro: "Uma pedra e um cachorro: qual dos dois é vivo? Fácil! Mas por quê? Vamos descobrir o que os seres vivos têm em comum.",
body: `## O que os seres vivos fazem
Todo ser vivo:
- **nasce**;
- **cresce**;
- **se alimenta** (as plantas fabricam o próprio alimento);
- **respira**;
- pode **se reproduzir** (ter filhotes ou novas plantinhas);
- **morre**.

## Exemplos
- **Seres vivos**: pessoas, animais, plantas, fungos (como os cogumelos) e bactérias.
- **Elementos não vivos**: pedra, água, ar, areia, um brinquedo, o Sol.

! Pense
Um carro anda, mas não nasce, não cresce e não tem filhotes. Então ele **não** é um ser vivo.

## Os não vivos também são importantes
Os seres vivos precisam de elementos não vivos para viver: **água**, **ar**, **luz do Sol** e **solo**.

> Dica do Enzola: a pergunta mágica é "isso nasce, cresce e se reproduz?". Se a resposta for sim, é um ser vivo!`,
resumo: ["Seres vivos nascem, crescem, se alimentam, respiram, se reproduzem e morrem.", "Plantas, animais, fungos e bactérias são seres vivos.", "Pedra, água e ar não são seres vivos.", "Os seres vivos precisam de água, ar, luz e solo."],
quiz: [
{ q: "Qual destes é um ser vivo?", o: ["Pedra", "Árvore", "Bicicleta", "Água"], a: 1, x: "A árvore nasce, cresce e se reproduz." },
{ q: "O que TODO ser vivo faz?", o: ["Voa", "Nasce e cresce", "Fala", "Nada"], a: 1, x: "Todos nascem, crescem e se reproduzem." },
{ q: "Um robô que anda é um ser vivo?", o: ["Sim", "Não"], a: 1, x: "Ele não nasce, não cresce e não se reproduz." }] },

{ id: "corpo-sentidos", t: "O corpo humano e os cinco sentidos", d: "Visão, audição, olfato, paladar e tato", tags: "corpo humano sentidos visão audição olfato paladar tato",
intro: "Como você sabe que um bolo está cheiroso, quente e gostoso? Graças aos seus sentidos! Vamos conhecer os cinco.",
body: `## As partes do corpo
O corpo tem **cabeça**, **tronco** e **membros** (braços e pernas). Dentro dele há órgãos importantes, como o **coração** (bombeia o sangue), os **pulmões** (respiração), o **estômago** (digestão) e o **cérebro** (comanda tudo).

## Os cinco sentidos
- **Visão** 👀 — os **olhos** veem cores, formas e luz.
- **Audição** 👂 — as **orelhas** ouvem os sons.
- **Olfato** 👃 — o **nariz** sente os cheiros.
- **Paladar** 👅 — a **língua** sente os gostos: doce, salgado, azedo e amargo.
- **Tato** ✋ — a **pele** sente frio, calor, dor e se algo é macio ou áspero.

! Os sentidos trabalham juntos
Comendo uma pizza: você vê o queijo, sente o cheiro, ouve a crocância, sente o gosto e a temperatura!

## Cuidando do corpo
- Lavar as mãos antes de comer.
- Escovar os dentes depois das refeições.
- Dormir bem, beber água e brincar ao ar livre.
- Não olhar direto para o Sol e não ouvir música alta demais no fone.

> Dica do Enzola: a pele é o maior órgão do corpo! Ela cobre você inteirinho.`,
resumo: ["O corpo tem cabeça, tronco e membros.", "Visão (olhos), audição (orelhas), olfato (nariz), paladar (língua), tato (pele).", "Os sentidos trabalham juntos.", "Higiene e descanso ajudam a cuidar do corpo."],
quiz: [
{ q: "Qual órgão usamos para sentir cheiros?", o: ["Olhos", "Nariz", "Língua", "Pele"], a: 1, x: "O nariz é o órgão do olfato." },
{ q: "O tato acontece principalmente pela:", o: ["Língua", "Pele", "Orelha", "Boca"], a: 1, x: "A pele sente calor, frio e textura." },
{ q: "Qual órgão bombeia o sangue?", o: ["Pulmão", "Estômago", "Coração", "Cérebro"], a: 2, x: "O coração bombeia o sangue para o corpo todo." }] },

{ id: "alimentacao", t: "Alimentação saudável", d: "Grupos de alimentos e bons hábitos", tags: "alimentação saudável frutas verduras água açúcar",
intro: "Comida dá energia para brincar, estudar e crescer. Mas qual comida? Vamos montar um prato campeão!",
body: `## Para que servem os alimentos
Eles dão **energia**, ajudam a **crescer** e **protegem** o corpo contra doenças.

## Os grupos de alimentos
- **Energia**: arroz, pão, macarrão, batata, mandioca.
- **Construção** (ajudam a crescer): feijão, ovos, carne, peixe, leite.
- **Proteção** (vitaminas): frutas, verduras e legumes.

! Um prato colorido
Arroz + feijão + salada + um pedaço de carne ou ovo + uma fruta de sobremesa. Quanto mais colorido, melhor!

## Bons hábitos
- Beba bastante **água**.
- Coma frutas todos os dias.
- Evite exagerar em refrigerante, doces, salgadinhos e frituras.
- Coma devagar e mastigue bem.
- Lave as frutas e as mãos antes de comer.

> Dica do Enzola: eu sou hipopótamo e como basicamente capim o dia todo. Você não precisa ir tão longe, mas uma saladinha cai bem! 🥗`,
resumo: ["Alimentos dão energia, ajudam a crescer e protegem o corpo.", "Grupos: energia, construção e proteção.", "Prato colorido é prato saudável.", "Água sim; refrigerante e doce só de vez em quando."],
quiz: [
{ q: "Qual alimento é rico em vitaminas?", o: ["Refrigerante", "Fruta", "Salgadinho", "Bala"], a: 1, x: "Frutas, verduras e legumes protegem o corpo." },
{ q: "Qual é a melhor bebida para matar a sede?", o: ["Água", "Refrigerante", "Suco de caixinha com açúcar", "Café"], a: 0, x: "A água é a bebida mais importante para o corpo." },
{ q: "Arroz e pão dão principalmente:", o: ["Energia", "Vitaminas", "Nada"], a: 0, x: "São alimentos energéticos." }] },

{ id: "animais", t: "Os animais", d: "Vertebrados, invertebrados e como eles vivem", tags: "animais vertebrados invertebrados mamíferos aves peixes répteis anfíbios",
intro: "Do formigueiro ao oceano, o mundo é cheio de animais. Hoje você aprende a organizar essa bicharada!",
body: `## Com ou sem coluna
- **Vertebrados**: têm ossos e **coluna vertebral**. Ex.: cachorro, peixe, pássaro, sapo, cobra.
- **Invertebrados**: não têm coluna. Ex.: minhoca, borboleta, aranha, caracol, polvo. São a grande maioria dos animais!

## Os grupos de vertebrados
- **Mamíferos**: têm pelos e mamam leite quando filhotes. Ex.: cão, baleia, morcego, eu (hipopótamo)! 🦛
- **Aves**: têm penas, bico e botam ovos. Ex.: galinha, arara, pinguim.
- **Peixes**: vivem na água, respiram por **brânquias** e têm escamas e nadadeiras.
- **Répteis**: pele com escamas ou casco. Ex.: cobra, jacaré, tartaruga.
- **Anfíbios**: nascem na água e depois vivem também na terra; pele úmida. Ex.: sapo, rã.

## O que eles comem
- **Herbívoros**: comem plantas. Ex.: vaca, coelho.
- **Carnívoros**: comem outros animais. Ex.: leão, onça.
- **Onívoros**: comem de tudo. Ex.: ser humano, urso.

> Dica do Enzola: a baleia vive no mar, mas não é peixe! Ela é mamífera: respira com pulmões e o filhote mama.`,
resumo: ["Vertebrados têm coluna; invertebrados não.", "Mamíferos, aves, peixes, répteis e anfíbios são vertebrados.", "Herbívoros comem plantas; carnívoros, animais; onívoros, de tudo.", "A baleia é mamífero, não peixe."],
quiz: [
{ q: "Qual destes animais é um mamífero?", o: ["Tubarão", "Baleia", "Sapo", "Galinha"], a: 1, x: "A baleia mama quando filhote e respira com pulmões." },
{ q: "Qual animal é invertebrado?", o: ["Gato", "Minhoca", "Peixe", "Cobra"], a: 1, x: "A minhoca não tem coluna vertebral." },
{ q: "Um animal que só come plantas é:", o: ["Carnívoro", "Herbívoro", "Onívoro"], a: 1, x: "Herbívoro come plantas." }] },

{ id: "plantas", t: "As plantas", d: "Partes da planta e do que ela precisa", tags: "plantas raiz caule folha flor fruto semente fotossíntese",
intro: "As plantas não andam nem falam, mas fazem uma mágica incrível: produzem o próprio alimento usando a luz do Sol!",
body: `## As partes da planta
- **Raiz**: fica no solo, prende a planta e **absorve água** e sais minerais.
- **Caule**: sustenta a planta e leva a água da raiz até as folhas. O tronco da árvore é um caule.
- **Folhas**: fazem a **fotossíntese**, o jeito de a planta produzir seu alimento.
- **Flores**: ajudam na reprodução.
- **Frutos**: protegem as **sementes**.
- **Sementes**: quando plantadas, podem virar uma nova planta.

## Do que a planta precisa
**Água**, **luz do Sol**, **ar** e **solo** com nutrientes.

! Experimento
Coloque um feijão num algodão molhado, perto da janela. Em poucos dias ele **germina** (brota)! Se ficar no escuro, a plantinha cresce fraca e amarelada.

## Por que as plantas são importantes
- Produzem o **oxigênio** que respiramos.
- Servem de alimento para pessoas e animais.
- Dão sombra, frutas e ajudam a manter o solo e a água.

> Dica do Enzola: a gente come várias partes das plantas! Cenoura é raiz, alface é folha, brócolis é flor e o feijão é semente.`,
resumo: ["Partes: raiz, caule, folhas, flores, frutos e sementes.", "A raiz absorve água; as folhas fazem fotossíntese.", "As plantas precisam de água, luz, ar e solo.", "Elas produzem o oxigênio que respiramos."],
quiz: [
{ q: "Qual parte da planta absorve água do solo?", o: ["Folha", "Flor", "Raiz", "Fruto"], a: 2, x: "A raiz fica no solo e absorve água." },
{ q: "Onde as plantas produzem seu alimento?", o: ["Nas raízes", "Nas folhas", "Nas sementes", "No solo"], a: 1, x: "As folhas fazem a fotossíntese." },
{ q: "A cenoura que comemos é qual parte da planta?", o: ["Raiz", "Folha", "Flor", "Semente"], a: 0, x: "A cenoura é uma raiz." }] },

{ id: "agua-ambiente", t: "Água e meio ambiente", d: "Ciclo da água, lixo e reciclagem", tags: "água ciclo da água lixo reciclagem meio ambiente economizar",
intro: "Sem água não tem vida! E sem cuidar do planeta, não tem água limpa. Vamos ver como ajudar.",
body: `## Onde está a água
A água está nos rios, lagos, mares, nas nuvens, no gelo dos polos e debaixo da terra. A maior parte é **salgada** (dos mares). Só uma pequena parte é água **doce** que podemos beber.

## O ciclo da água
- O Sol esquenta a água dos rios e mares, e ela **evapora** (vira vapor).
- O vapor sobe, esfria e forma as **nuvens**.
- A água cai como **chuva** e volta para rios, mares e o solo.
E tudo recomeça!

## Economizando água
- Feche a torneira enquanto escova os dentes.
- Tome banhos mais curtos.
- Não use a mangueira para "varrer" a calçada.

## Lixo e reciclagem
Separar o lixo ajuda o planeta. Lembre os **3 Rs**:
- **Reduzir**: usar menos coisas descartáveis.
- **Reutilizar**: dar novo uso (um pote vira porta-lápis).
- **Reciclar**: transformar o material em produto novo.

! Cores das lixeiras de reciclagem
🔵 Azul: papel · 🔴 Vermelha: plástico · 🟢 Verde: vidro · 🟡 Amarela: metal · 🟤 Marrom: orgânico

> Dica do Enzola: lixo jogado na rua vai parar nos rios e no mar. Eu moro no rio e agradeço muito quem joga lixo no lixo! 🦛💙`,
resumo: ["Pouca água do planeta é doce e boa para beber.", "Ciclo da água: evaporação, nuvens e chuva.", "Economize: torneira fechada e banho curto.", "3 Rs: reduzir, reutilizar e reciclar."],
quiz: [
{ q: "Como a água dos rios vira nuvem?", o: ["Congelando", "Evaporando", "Fervendo no fogão", "Sumindo"], a: 1, x: "O Sol aquece a água, que evapora e forma nuvens." },
{ q: "Qual é a cor da lixeira para plástico?", o: ["Azul", "Vermelha", "Verde", "Amarela"], a: 1, x: "Plástico vai na vermelha." },
{ q: "Transformar um pote em porta-lápis é:", o: ["Reduzir", "Reutilizar", "Reciclar"], a: 1, x: "Dar um novo uso é reutilizar." }] },
] };

EST.f1.subjects.his = { n: "História", e: "📜", c1: "#d97706", c2: "#92400e", aulas: [
{ id: "minha-historia", t: "Eu tenho uma história", d: "Linha do tempo, documentos e lembranças", tags: "história pessoal linha do tempo documentos certidão",
intro: "Antes de estudar a história do mundo, vamos começar pela mais importante para você: a sua!",
body: `## Todo mundo tem uma história
Você nasceu num dia, num lugar, numa família. Desde então aconteceram muitas coisas: aprendeu a andar, a falar, entrou na escola...

## Como sabemos da nossa história
Pelas **fontes históricas**: coisas que guardam memórias.
- **Documentos**: certidão de nascimento, carteira de vacinação.
- **Fotos e vídeos**.
- **Objetos**: o primeiro brinquedo, uma roupa de bebê.
- **Lembranças** contadas pela família.

## Linha do tempo
É um jeito de organizar os acontecimentos na **ordem em que aconteceram**.
! Linha do tempo do Enzola
2020: nasceu → 2021: deu os primeiros passos → 2023: entrou na escola → 2026: aprendeu a nadar 🦛

## Passado, presente e futuro
- **Passado**: o que já aconteceu.
- **Presente**: o que está acontecendo agora.
- **Futuro**: o que ainda vai acontecer.

> Dica do Enzola: pergunte aos seus pais ou avós como era quando eles tinham a sua idade. Cada família guarda histórias incríveis!`,
resumo: ["Cada pessoa tem sua própria história.", "Fontes históricas: documentos, fotos, objetos e lembranças.", "A linha do tempo organiza os fatos em ordem.", "Passado, presente e futuro."],
quiz: [
{ q: "Qual destes é um documento?", o: ["Certidão de nascimento", "Bola", "Desenho animado", "Brinquedo"], a: 0, x: "A certidão registra quando e onde você nasceu." },
{ q: "Para que serve a linha do tempo?", o: ["Para desenhar", "Para organizar fatos em ordem", "Para medir a altura"], a: 1, x: "Ela mostra a ordem dos acontecimentos." },
{ q: "O que já aconteceu é:", o: ["Passado", "Presente", "Futuro"], a: 0, x: "O passado é o que já aconteceu." }] },

{ id: "familia-comunidade", t: "Família, escola e comunidade", d: "Os grupos de que fazemos parte", tags: "família tipos de família escola comunidade regras convivência",
intro: "Ninguém vive sozinho. A gente faz parte de vários grupos: a família, a turma da escola, o bairro. Vamos conhecê-los!",
body: `## Famílias diferentes
Existem muitos tipos de família:
- pai, mãe e filhos;
- só a mãe ou só o pai com os filhos;
- avós que cuidam dos netos;
- duas mães ou dois pais;
- tios, primos e outros parentes morando juntos.
O que faz uma família é o **cuidado** e o **carinho** entre as pessoas.

## A escola
Na escola a gente aprende, faz amigos e convive com pessoas diferentes. Lá trabalham professores, diretores, merendeiras, porteiros e faxineiros: todos são importantes.

## Regras de convivência
Para viver bem em grupo, precisamos de **regras**.
- Respeitar a vez do outro.
- Cuidar dos materiais e dos espaços.
- Pedir "por favor" e dizer "obrigado".
- Não maltratar ninguém.

## Comunidade
É o grupo de pessoas que vive num mesmo lugar, como o **bairro**. Na comunidade existem serviços importantes: posto de saúde, escola, mercado, praça.

> Dica do Enzola: respeitar as diferenças é a regra número 1. Cada pessoa é única, e isso é ótimo!`,
resumo: ["Existem muitos tipos de família.", "Na escola convivemos e aprendemos com muitas pessoas.", "Regras ajudam a viver bem em grupo.", "Comunidade é o grupo de pessoas de um mesmo lugar."],
quiz: [
{ q: "O que faz uma família?", o: ["Morar na mesma rua", "Cuidado e carinho entre as pessoas", "Ter o mesmo cabelo"], a: 1, x: "Famílias são diferentes, mas o cuidado une todas." },
{ q: "Para que servem as regras de convivência?", o: ["Para brigar", "Para viver bem em grupo", "Para nada"], a: 1, x: "Regras ajudam todos a conviver com respeito." },
{ q: "Qual destes é um serviço da comunidade?", o: ["Posto de saúde", "Videogame", "Sobremesa"], a: 0, x: "O posto de saúde atende as pessoas do bairro." }] },

{ id: "indigenas", t: "Os povos indígenas", d: "Os primeiros habitantes do Brasil", tags: "indígenas povos originários tupi guarani cultura",
intro: "Muito antes de os portugueses chegarem, o Brasil já tinha milhões de habitantes: os povos indígenas. Vamos conhecê-los!",
body: `## Os primeiros moradores
Os povos indígenas viviam nestas terras há **milhares de anos**. Eram muitos povos diferentes, cada um com sua **língua**, seus costumes, suas festas e seu jeito de viver.

## Como viviam (e muitos ainda vivem)
- Caçavam, pescavam e plantavam: **mandioca**, milho, batata-doce.
- Moravam em aldeias, em casas feitas de madeira e palha.
- Respeitavam muito a **natureza**.

## O que herdamos deles
- **Palavras**: muitas vêm do tupi, como *abacaxi*, *pipoca*, *capivara*, *jabuti* e *Ipanema*.
- **Comidas**: mandioca, farinha, tapioca, açaí.
- **Costumes**: dormir na **rede** e tomar banho todos os dias.

## Os indígenas hoje
Os povos indígenas não ficaram no passado! Hoje existem **mais de 300 povos** no Brasil, falando mais de 270 línguas. Alguns exemplos: Guarani, Yanomami, Pataxó, Terena e Kayapó. Eles moram em aldeias e também nas cidades, estudam, trabalham e lutam pelos seus direitos e pela proteção das suas terras.

> Dica do Enzola: em vez de "índio", muita gente prefere dizer **indígena** ou o nome do povo, como Guarani. É mais respeitoso!`,
resumo: ["Os indígenas viviam no Brasil muito antes dos portugueses.", "São muitos povos, com línguas e costumes diferentes.", "Herdamos palavras, comidas e a rede.", "Hoje há mais de 300 povos indígenas no Brasil."],
quiz: [
{ q: "Quem já vivia no Brasil antes dos portugueses?", o: ["Os povos indígenas", "Os espanhóis", "Ninguém"], a: 0, x: "Milhões de indígenas já viviam aqui." },
{ q: "Qual destas palavras vem do tupi?", o: ["Computador", "Pipoca", "Futebol"], a: 1, x: "Pipoca vem do tupi." },
{ q: "Qual costume herdamos dos indígenas?", o: ["Dormir na rede", "Andar de carro", "Usar celular"], a: 0, x: "A rede é uma herança indígena." }] },

{ id: "povo-brasileiro", t: "A formação do povo brasileiro", d: "Indígenas, africanos, europeus e imigrantes", tags: "povo brasileiro africanos portugueses imigrantes cultura diversidade",
intro: "O Brasil é uma mistura linda de povos. Cada um trouxe comidas, palavras, músicas e jeitos de viver. Vamos ver de onde viemos!",
body: `## Os povos que formaram o Brasil
- **Indígenas**: os primeiros habitantes.
- **Portugueses**: chegaram em **1500** e colonizaram o território. Trouxeram a língua portuguesa.
- **Africanos**: milhões foram trazidos à força e **escravizados** por mais de 300 anos. Mesmo assim, resistiram e criaram uma cultura riquíssima.
- **Imigrantes**: depois vieram italianos, japoneses, alemães, árabes, espanhóis e muitos outros.

## Heranças africanas
- **Comidas**: acarajé, vatapá, feijoada (com influências misturadas).
- **Música e dança**: samba e capoeira.
- **Palavras**: *caçula*, *cafuné*, *moleque*, *quitanda*.

## A escravidão e a liberdade
A escravidão foi uma enorme injustiça. As pessoas escravizadas lutaram por liberdade, formando **quilombos**. A escravidão só acabou em **1888**, com a **Lei Áurea**.
O **20 de novembro** é o **Dia da Consciência Negra**, em homenagem a **Zumbi dos Palmares**.

## Somos diversos
Por isso o Brasil tem tantos sotaques, comidas e festas diferentes. Essa **diversidade** é a nossa riqueza!

> Dica do Enzola: pergunte na sua família de onde vieram seus avós e bisavós. Você pode descobrir uma mistura surpreendente!`,
resumo: ["O Brasil foi formado por indígenas, portugueses, africanos e imigrantes.", "Os africanos foram escravizados, mas resistiram.", "A escravidão acabou em 1888 (Lei Áurea).", "A diversidade é a riqueza do Brasil."],
quiz: [
{ q: "Em que ano os portugueses chegaram ao Brasil?", o: ["1500", "1822", "1888", "2000"], a: 0, x: "Cabral chegou em 1500." },
{ q: "A capoeira é uma herança de qual povo?", o: ["Africano", "Japonês", "Alemão"], a: 0, x: "A capoeira foi criada por africanos e seus descendentes no Brasil." },
{ q: "A Lei Áurea, que acabou com a escravidão, é de:", o: ["1500", "1822", "1888", "1960"], a: 2, x: "Ela foi assinada em 13 de maio de 1888." }] },

{ id: "antes-e-hoje", t: "Como era antigamente", d: "Transportes, comunicação e brincadeiras", tags: "antigamente transporte comunicação brincadeiras mudanças tempo",
intro: "Seus avós não tinham celular, nem internet, nem videogame! Como eles viviam? Vamos viajar no tempo.",
body: `## Comunicação
- **Antes**: cartas que demoravam dias, telegrama, telefone fixo (e às vezes só um na rua!).
- **Hoje**: celular, mensagens e videochamadas na hora.

## Transportes
- **Antes**: cavalos, carroças, bondes e trens a vapor.
- **Hoje**: carros, ônibus, metrô, aviões.

## Brincadeiras
Muitas brincadeiras antigas ainda existem: **pião**, **bolinha de gude**, **amarelinha**, **pipa**, **pega-pega**, **esconde-esconde**, **cantigas de roda**. Os brinquedos eram muitas vezes feitos em casa, com madeira, pano e latas.

## A casa e a escola
- Antigamente muita gente cozinhava em **fogão a lenha** e buscava água no poço.
- Nas escolas, os alunos escreviam com giz em pequenas lousas ou com pena e tinta.

! O que mudou e o que permaneceu?
Mudou: o jeito de se comunicar e de viajar.
Permaneceu: brincar, estudar, ter amigos e reunir a família.

> Dica do Enzola: as coisas mudam com o tempo. Daqui a 50 anos, as crianças vão achar o seu celular "coisa de antigamente"!`,
resumo: ["A comunicação mudou das cartas para o celular.", "Os transportes mudaram das carroças para os aviões.", "Muitas brincadeiras antigas continuam até hoje.", "Algumas coisas mudam, outras permanecem."],
quiz: [
{ q: "Como as pessoas se comunicavam à distância antigamente?", o: ["Por cartas", "Por videochamada", "Por mensagem de celular"], a: 0, x: "As cartas eram o jeito mais comum." },
{ q: "Qual brincadeira é antiga e existe até hoje?", o: ["Pião", "Videogame", "Tablet"], a: 0, x: "O pião existe há muito tempo." },
{ q: "Qual destes era um transporte antigo?", o: ["Carroça", "Avião a jato", "Metrô"], a: 0, x: "A carroça era puxada por cavalos ou bois." }] },

{ id: "datas", t: "Datas comemorativas", d: "Por que comemoramos esses dias", tags: "datas comemorativas independência tiradentes consciência negra",
intro: "Muitos feriados lembram fatos importantes da nossa história. Vamos descobrir o que comemoramos em cada um!",
body: `## Datas da história do Brasil
- **21 de abril — Tiradentes**: lembra Joaquim José da Silva Xavier, o Tiradentes, que lutou contra os abusos de Portugal na Inconfidência Mineira.
- **22 de abril — Chegada dos portugueses** (1500).
- **13 de maio — Abolição da escravidão** (Lei Áurea, 1888).
- **7 de setembro — Independência do Brasil** (1822).
- **15 de novembro — Proclamação da República** (1889): o Brasil deixou de ter imperador.
- **20 de novembro — Dia da Consciência Negra**: homenagem a Zumbi dos Palmares.

## Outras datas importantes
- **19 de abril — Dia dos Povos Indígenas**.
- **5 de junho — Dia do Meio Ambiente**.
- **12 de outubro — Dia das Crianças** 🎉.
- **15 de outubro — Dia do Professor**.

! Festas populares
As **Festas Juninas** celebram santos como São João, com quadrilha, fogueira, milho e pé de moleque. São muito fortes no Nordeste.

> Dica do Enzola: feriado não é só dia de folga! É uma chance de lembrar quem lutou para o Brasil ser como é.`,
resumo: ["7 de setembro: Independência (1822).", "15 de novembro: Proclamação da República (1889).", "13 de maio: fim da escravidão (1888).", "20 de novembro: Consciência Negra; 19 de abril: Povos Indígenas."],
quiz: [
{ q: "O que comemoramos no dia 7 de setembro?", o: ["A Independência do Brasil", "O Natal", "O Dia das Crianças"], a: 0, x: "Em 7 de setembro de 1822 o Brasil se tornou independente." },
{ q: "Qual dia homenageia Zumbi dos Palmares?", o: ["20 de novembro", "21 de abril", "12 de outubro"], a: 0, x: "É o Dia da Consciência Negra." },
{ q: "Em 15 de novembro de 1889 aconteceu:", o: ["A chegada de Cabral", "A Proclamação da República", "A Copa do Mundo"], a: 1, x: "O Brasil virou república." }] },
] };

EST.f1.subjects.geo = { n: "Geografia", e: "🗺️", c1: "#14b8a6", c2: "#0f766e", aulas: [
{ id: "paisagem", t: "Paisagens", d: "Natural e modificada pelo ser humano", tags: "paisagem natural modificada elementos",
intro: "Tudo o que seus olhos alcançam quando você olha pela janela é uma paisagem. Vamos aprender a observá-las!",
body: `## O que é paisagem
É tudo o que conseguimos ver, ouvir e sentir num lugar: montanhas, rios, prédios, ruas, sons e cheiros.

## Dois tipos de elementos
- **Elementos naturais**: feitos pela natureza. Rios, morros, árvores, mar, nuvens.
- **Elementos culturais (humanos)**: feitos pelas pessoas. Casas, pontes, ruas, plantações, praças.

## Paisagem natural e modificada
- **Natural**: quase sem mudanças feitas por pessoas. Ex.: uma floresta fechada.
- **Modificada**: transformada pelas pessoas. Ex.: uma cidade, uma fazenda.

! Observe
Uma praia com prédios na beira do mar tem elementos naturais (mar, areia) e culturais (prédios, calçadão).

## As paisagens mudam
Elas mudam com o tempo: uma rua de terra vira rua asfaltada, uma árvore cresce, um prédio é construído. Também mudam de dia para noite e conforme as estações.

> Dica do Enzola: compare uma foto antiga da sua cidade com uma de hoje. Dá para ver o quanto a paisagem mudou!`,
resumo: ["Paisagem é tudo o que percebemos num lugar.", "Elementos naturais são da natureza; culturais, feitos pelas pessoas.", "Paisagens podem ser naturais ou modificadas.", "As paisagens mudam com o tempo."],
quiz: [
{ q: "Qual destes é um elemento natural?", o: ["Ponte", "Rio", "Prédio", "Rua"], a: 1, x: "O rio foi feito pela natureza." },
{ q: "Uma cidade grande é uma paisagem:", o: ["Natural", "Modificada"], a: 1, x: "Ela foi construída pelas pessoas." },
{ q: "As paisagens mudam com o tempo?", o: ["Sim", "Não, nunca"], a: 0, x: "Elas mudam pela natureza e pelas pessoas." }] },

{ id: "onde-moro", t: "Onde eu moro", d: "Rua, bairro, município, estado e país", tags: "endereço bairro município cidade estado país",
intro: "Se uma carta fosse mandada para você, como ela chegaria? Pelo seu endereço! Vamos entender cada pedaço dele.",
body: `## Do menor para o maior
- **Moradia**: sua casa ou apartamento.
- **Rua**: onde fica sua casa.
- **Bairro**: um conjunto de ruas.
- **Município**: a cidade e a área em volta dela (incluindo o campo). É governado pelo **prefeito**.
- **Estado**: reúne vários municípios. É governado pelo **governador**.
- **País**: reúne os estados. O Brasil é governado pelo **presidente**.

! O endereço do Enzola
Rua das Lagoas, 10 → Bairro Beira-Rio → Município de Lagoa Feliz → Estado de Minas Gerais → Brasil 🦛

## O endereço completo
Nome da rua, número da casa, bairro, cidade, estado e o **CEP** (um código que ajuda o carteiro).

## O Brasil e seus vizinhos
O Brasil fica na **América do Sul** e faz fronteira com quase todos os países do continente (só não faz com Chile e Equador).

> Dica do Enzola: saber o seu endereço de cor é importante, principalmente se você se perder. Treine com sua família!`,
resumo: ["Moradia → rua → bairro → município → estado → país.", "Município tem prefeito; estado tem governador; país tem presidente.", "O endereço completo tem o CEP.", "O Brasil fica na América do Sul."],
quiz: [
{ q: "Quem governa o município?", o: ["Presidente", "Governador", "Prefeito"], a: 2, x: "O prefeito governa a cidade." },
{ q: "O que é maior?", o: ["Bairro", "Estado", "Rua"], a: 1, x: "O estado reúne vários municípios." },
{ q: "Em que continente fica o Brasil?", o: ["Europa", "América do Sul", "África"], a: 1, x: "O Brasil fica na América do Sul." }] },

{ id: "orientacao", t: "Orientação e pontos cardeais", d: "Norte, sul, leste e oeste", tags: "pontos cardeais norte sul leste oeste bússola sol orientação",
intro: "Como os navegadores antigos sabiam para onde ir, sem GPS? Olhando para o Sol e para as estrelas! Vamos aprender.",
body: `## Os pontos cardeais
São quatro:
- **Norte (N)**
- **Sul (S)**
- **Leste (L)** — onde o Sol **nasce**.
- **Oeste (O)** — onde o Sol **se põe**.

## Orientação pelo Sol
Estique o braço **direito** para onde o Sol nasce (leste). Então:
- à sua **esquerda** fica o **oeste**;
- à sua **frente** fica o **norte**;
- às suas **costas** fica o **sul**.

## A bússola
É um instrumento com uma agulha que aponta sempre para o **norte**. Ela funciona com o magnetismo da Terra.

## Lateralidade: direita e esquerda, frente e atrás
Para explicar um caminho, usamos referências: "siga em frente, vire à direita na padaria e a escola fica à esquerda".

! Rosa dos ventos
É o desenho que mostra os pontos cardeais. Entre eles ficam os **colaterais**: nordeste (NE), sudeste (SE), sudoeste (SO) e noroeste (NO).

> Dica do Enzola: o Sol nasce do lado leste e se põe do lado oeste. Repare de manhã e à tarde na sua janela!`,
resumo: ["Pontos cardeais: norte, sul, leste e oeste.", "O Sol nasce a leste e se põe a oeste.", "A bússola aponta para o norte.", "Entre os cardeais ficam os colaterais (NE, SE, SO, NO)."],
quiz: [
{ q: "De que lado o Sol nasce?", o: ["Norte", "Sul", "Leste", "Oeste"], a: 2, x: "O Sol nasce a leste." },
{ q: "Para onde aponta a agulha da bússola?", o: ["Sul", "Norte", "Leste"], a: 1, x: "A agulha aponta para o norte." },
{ q: "O ponto entre o norte e o leste se chama:", o: ["Nordeste", "Sudeste", "Noroeste"], a: 0, x: "Norte + leste = nordeste." }] },

{ id: "mapas", t: "Mapas e plantas", d: "Visão de cima, legenda e escala", tags: "mapa planta legenda escala globo visão vertical",
intro: "Um mapa é como uma foto tirada lá do alto, mas desenhada. Vamos aprender a ler um!",
body: `## Visão de cima
Os mapas mostram os lugares vistos **de cima** (visão vertical), como um passarinho voando enxergaria.

## Planta e mapa
- **Planta**: desenho de um lugar pequeno visto de cima, como sua casa ou sua escola.
- **Mapa**: mostra lugares maiores, como um bairro, uma cidade, um país ou o mundo.
- **Globo**: é um modelo redondo da Terra.

## Partes de um mapa
- **Título**: diz o que o mapa mostra.
- **Legenda**: explica o que cada cor ou símbolo significa (ex.: azul = rio, verde = floresta).
- **Rosa dos ventos**: mostra os pontos cardeais.
- **Escala**: diz quantas vezes a realidade foi diminuída para caber no papel.

! Legenda inventada
🟦 rio · 🟩 parque · ⬛ estrada · 🏫 escola

## Mapas no dia a dia
Usamos mapas no celular para encontrar caminhos, e eles também estão em ônibus, metrô, shoppings e parques.

> Dica do Enzola: desenhe a planta do seu quarto vista de cima: a cama vira um retângulo, a mesa outro. Você virou cartógrafo!`,
resumo: ["Mapas mostram os lugares vistos de cima.", "Planta: lugar pequeno; mapa: lugar grande; globo: modelo da Terra.", "A legenda explica cores e símbolos.", "Título, legenda, rosa dos ventos e escala são partes do mapa."],
quiz: [
{ q: "O que a legenda do mapa faz?", o: ["Explica os símbolos e cores", "Mostra a hora", "Desenha o Sol"], a: 0, x: "A legenda diz o que cada símbolo significa." },
{ q: "O desenho da sua casa vista de cima se chama:", o: ["Globo", "Planta", "Foto"], a: 1, x: "Planta é o desenho de um lugar pequeno visto de cima." },
{ q: "Qual é o modelo redondo da Terra?", o: ["Mapa", "Globo", "Planta"], a: 1, x: "O globo representa a Terra com sua forma arredondada." }] },

{ id: "campo-cidade", t: "Campo e cidade", d: "Como se vive e o que se produz em cada lugar", tags: "campo cidade rural urbano agricultura pecuária indústria comércio",
intro: "O leite do seu café da manhã vem do campo. O celular, da indústria da cidade. Um precisa do outro!",
body: `## O campo (zona rural)
- Tem mais espaços abertos, plantações e criações de animais.
- Atividades principais: **agricultura** (plantar) e **pecuária** (criar animais).
- Produz alimentos e matérias-primas: arroz, feijão, frutas, leite, carne, algodão.

## A cidade (zona urbana)
- Tem mais casas, prédios, ruas, lojas e trânsito.
- Atividades principais: **indústria** (fábricas), **comércio** (lojas) e **serviços** (escolas, hospitais, bancos).

## Um precisa do outro
- O campo manda para a cidade: alimentos e matérias-primas.
- A cidade manda para o campo: máquinas, ferramentas, remédios, roupas.

! O caminho do pãozinho
O trigo é plantado no **campo** → vira farinha na **indústria** → o padeiro faz o pão na **cidade** → você come no café da manhã! 🍞

## Hoje, a maioria mora na cidade
No Brasil, a grande maioria das pessoas vive em cidades. Mas o campo continua essencial: sem ele, não tem comida!

> Dica do Enzola: da próxima vez que comer uma fruta, pense em quem plantou, colheu e transportou ela até você.`,
resumo: ["Campo: agricultura e pecuária.", "Cidade: indústria, comércio e serviços.", "Campo e cidade trocam produtos e dependem um do outro.", "A maioria dos brasileiros vive nas cidades."],
quiz: [
{ q: "Plantar alimentos é uma atividade chamada:", o: ["Agricultura", "Indústria", "Comércio"], a: 0, x: "Agricultura é o cultivo da terra." },
{ q: "Onde ficam a maioria das fábricas?", o: ["No campo", "Na cidade"], a: 1, x: "A indústria se concentra nas cidades." },
{ q: "O leite vem principalmente:", o: ["Do campo (pecuária)", "Do shopping", "Do banco"], a: 0, x: "As vacas são criadas no campo." }] },

{ id: "brasil", t: "Conhecendo o Brasil", d: "Estados, regiões e a capital", tags: "brasil estados regiões capital brasília bandeira",
intro: "O Brasil é enorme! É o maior país da América do Sul. Vamos dar uma volta por ele?",
body: `## O tamanho do Brasil
O Brasil é o **5º maior país do mundo** e o maior da América do Sul. Tem **26 estados** e o **Distrito Federal**, onde fica **Brasília**, a capital do país.

## As 5 regiões
- **Norte**: a maior em tamanho, com a Floresta Amazônica e muitos rios.
- **Nordeste**: o maior número de estados (9), praias lindas, sertão, forró e frevo.
- **Centro-Oeste**: onde fica Brasília; tem o Pantanal e muitas plantações.
- **Sudeste**: a região com mais gente, com São Paulo e Rio de Janeiro.
- **Sul**: a região mais fria, com chimarrão e influência de imigrantes.

## Os símbolos nacionais
- **Bandeira**: verde, amarelo, azul e branco, com o lema "Ordem e Progresso".
- **Hino Nacional**.
- **Armas** (brasão) e **Selo Nacional**.

! Na bandeira
O círculo azul mostra o céu estrelado. Cada estrela representa um estado ou o Distrito Federal: são **27 estrelas**.

> Dica do Enzola: o Brasil é tão grande que, enquanto alguém está de casaco no Sul, outra pessoa está de bermuda no Norte!`,
resumo: ["Brasil: 5º maior país do mundo, na América do Sul.", "26 estados + Distrito Federal; capital: Brasília.", "5 regiões: Norte, Nordeste, Centro-Oeste, Sudeste e Sul.", "A bandeira tem 27 estrelas."],
quiz: [
{ q: "Qual é a capital do Brasil?", o: ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador"], a: 2, x: "Brasília é a capital desde 1960." },
{ q: "Quantas regiões tem o Brasil?", o: ["3", "5", "7", "27"], a: 1, x: "Norte, Nordeste, Centro-Oeste, Sudeste e Sul." },
{ q: "Qual região tem a Floresta Amazônica?", o: ["Sul", "Norte", "Sudeste"], a: 1, x: "A maior parte da Amazônia fica no Norte." }] },
] };
