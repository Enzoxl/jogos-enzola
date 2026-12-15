/* Matérias pra Estudo — Ensino Médio / ENEM. Texto escrito e revisado; nada é gerado na hora. */
window.EST = window.EST || {};
EST.em = { subjects: {} };

EST.em.subjects.mat = { n: "Matemática", e: "📐", c1: "#3b82f6", c2: "#1d4ed8", aulas: [
{ id: "funcao-afim", t: "Função do 1º grau (afim)", d: "f(x) = ax + b, gráfico e taxa de variação", tags: "função afim primeiro grau reta coeficiente angular linear",
intro: "Conta de táxi, plano de celular, salário com comissão: tudo isso vira função do 1º grau. É das mais cobradas no ENEM!",
body: `## A forma
**f(x) = ax + b**, com a ≠ 0.
- **a** (coeficiente angular / taxa de variação): quanto y muda quando x aumenta 1.
- **b** (coeficiente linear / valor inicial): o valor de y quando x = 0. É onde a reta corta o eixo y.

! Corrida de aplicativo: R$ 5 de bandeirada + R$ 2 por km
f(x) = 2x + 5. Uma corrida de 8 km custa f(8) = 2·8 + 5 = R$ 21.

## O gráfico é uma reta
- a > 0: função **crescente** (reta sobe).
- a < 0: função **decrescente** (reta desce).
- A **raiz** (zero da função) é onde a reta corta o eixo x: resolva ax + b = 0 → x = −b/a.

## Achando a lei a partir de dois pontos
! A reta passa por (1, 5) e (3, 11)
a = (11 − 5)/(3 − 1) = 6/2 = 3.
Substituindo (1, 5): 5 = 3·1 + b → b = 2. Logo f(x) = 3x + 2.

## Função linear e proporcionalidade
Se b = 0, f(x) = ax é **linear**: y é diretamente proporcional a x.

## Como cai no ENEM
Quase sempre num contexto: tarifa de água, plano de academia, gráfico de consumo. Leia o gráfico, identifique o valor inicial (b) e a taxa (a), monte a lei e responda.

> Dica do Enzola: "valor fixo" é o b, "por unidade" é o a. Achou essas duas palavras, a função está pronta.`,
resumo: ["f(x) = ax + b; a é a taxa de variação, b é o valor inicial.", "a > 0 crescente; a < 0 decrescente.", "Raiz: x = −b/a.", "a = (y2 − y1)/(x2 − x1)."],
quiz: [
{ q: "Uma academia cobra R$ 60 de matrícula e R$ 90 por mês. Qual função dá o gasto em x meses?", o: ["f(x) = 60x + 90", "f(x) = 90x + 60", "f(x) = 150x", "f(x) = 90x − 60"], a: 1, x: "Valor fixo (b) = 60; por mês (a) = 90." },
{ q: "Qual é a raiz de f(x) = 2x − 8?", o: ["−4", "4", "8", "−8"], a: 1, x: "2x − 8 = 0 → x = 4." },
{ q: "A reta passa por (0, 3) e (2, 7). Qual é o coeficiente angular?", o: ["2", "3", "4", "5"], a: 0, x: "(7 − 3)/(2 − 0) = 2." },
{ q: "f(x) = −3x + 1 é:", o: ["Crescente", "Decrescente", "Constante", "Quadrática"], a: 1, x: "a = −3 < 0: decrescente." }] },

{ id: "funcao-quadratica", t: "Função do 2º grau", d: "Parábola, Bhaskara e vértice", tags: "função quadrática segundo grau parábola bhaskara delta vértice máximo mínimo",
intro: "A trajetória de uma bola chutada é uma parábola. Saber achar o ponto mais alto dela vale muitos pontos no ENEM!",
body: `## A forma
**f(x) = ax² + bx + c**, com a ≠ 0. O gráfico é uma **parábola**.
- a > 0: concavidade para **cima** (tem ponto de **mínimo**) ☺
- a < 0: concavidade para **baixo** (tem ponto de **máximo**) ☹
- c: onde a parábola corta o eixo y.

## Raízes: fórmula de Bhaskara
Δ = b² − 4ac
x = (−b ± √Δ) / 2a
- Δ > 0: duas raízes reais diferentes.
- Δ = 0: uma raiz (duas iguais).
- Δ < 0: não tem raiz real (a parábola não toca o eixo x).

! Raízes de x² − 5x + 6
Δ = 25 − 24 = 1 → x = (5 ± 1)/2 → x = 3 ou x = 2.
Atalho: soma das raízes = −b/a = 5 e produto = c/a = 6 → 2 e 3.

## O vértice
- xᵥ = −b / 2a
- yᵥ = −Δ / 4a (ou substitua xᵥ na função)
O yᵥ é o **valor máximo ou mínimo** da função.

! Lucro L(x) = −x² + 40x − 300. Qual o lucro máximo?
xᵥ = −40 / (2·(−1)) = 20 unidades.
L(20) = −400 + 800 − 300 = 100. Lucro máximo: 100.

## Como cai no ENEM
Problemas de **máximo e mínimo**: lucro máximo, altura máxima, área máxima de um cercado. Achou "máximo" ou "mínimo" numa função quadrática? Vá direto ao vértice.

> Dica do Enzola: o xᵥ fica exatamente no meio das duas raízes. Se as raízes são 2 e 8, o vértice está em x = 5.`,
resumo: ["f(x) = ax² + bx + c; gráfico é parábola.", "a > 0 tem mínimo; a < 0 tem máximo.", "Δ = b² − 4ac; x = (−b ± √Δ)/2a.", "Vértice: xᵥ = −b/2a; yᵥ é o máximo ou mínimo."],
quiz: [
{ q: "Quais as raízes de x² − 7x + 10?", o: ["2 e 5", "−2 e −5", "1 e 10", "3 e 4"], a: 0, x: "Soma 7 e produto 10: 2 e 5." },
{ q: "Se a < 0, a parábola tem:", o: ["Ponto de mínimo", "Ponto de máximo", "Nenhuma raiz", "Concavidade para cima"], a: 1, x: "Concavidade para baixo: ponto de máximo." },
{ q: "A altura de uma bola é h(t) = −5t² + 20t. Em que instante ela atinge a altura máxima?", o: ["t = 1", "t = 2", "t = 4", "t = 20"], a: 1, x: "tᵥ = −20/(2·(−5)) = 2." },
{ q: "Se Δ < 0, a função:", o: ["Tem duas raízes", "Tem uma raiz", "Não tem raiz real", "É do 1º grau"], a: 2, x: "Raiz de número negativo não é real." }] },

{ id: "porcentagem-juros", t: "Porcentagem e juros", d: "Aumentos sucessivos, juros simples e compostos", tags: "porcentagem juros simples compostos montante fator aumento desconto",
intro: "Financiamento, cartão de crédito, poupança, inflação. Matemática financeira é cobrada todo ano no ENEM e na vida!",
body: `## Fator multiplicativo
- Aumento de i%: multiplique por **(1 + i)**. Aumento de 15% → × 1,15.
- Desconto de i%: multiplique por **(1 − i)**. Desconto de 20% → × 0,80.

## Aumentos e descontos sucessivos
Não se somam as porcentagens! Multiplique os fatores.
! Aumento de 10% e depois desconto de 10%
1,10 × 0,90 = 0,99 → o preço final é 1% **menor** que o original.

## Juros simples
Os juros são calculados **sempre sobre o valor inicial**.
J = C · i · t  e  M = C + J
(C = capital, i = taxa, t = tempo, M = montante)
! R$ 1.000 a 2% ao mês por 5 meses
J = 1000 · 0,02 · 5 = R$ 100 → M = R$ 1.100.

## Juros compostos ("juros sobre juros")
Os juros de cada período entram no cálculo do próximo.
M = C · (1 + i)ᵗ
! R$ 1.000 a 10% ao ano por 2 anos
M = 1000 · 1,1² = 1000 · 1,21 = R$ 1.210.

## Como cai no ENEM
Comparar duas formas de pagamento (à vista com desconto × parcelado), calcular aumentos acumulados ou interpretar gráfico de inflação. Atenção: a taxa e o tempo precisam estar na **mesma unidade** (mês com mês, ano com ano).

> Dica do Enzola: juros compostos crescem como bola de neve. É por isso que dívida de cartão de crédito vira um monstro!`,
resumo: ["Aumento de i% → × (1 + i); desconto → × (1 − i).", "Porcentagens sucessivas: multiplique os fatores.", "Juros simples: J = C·i·t.", "Juros compostos: M = C·(1 + i)ᵗ."],
quiz: [
{ q: "Um produto de R$ 200 teve aumento de 20% e depois desconto de 20%. Qual o preço final?", o: ["R$ 200", "R$ 192", "R$ 208", "R$ 180"], a: 1, x: "200 × 1,2 × 0,8 = 192." },
{ q: "Juros simples de R$ 500 a 3% ao mês durante 4 meses:", o: ["R$ 15", "R$ 60", "R$ 120", "R$ 6"], a: 1, x: "500 × 0,03 × 4 = 60." },
{ q: "R$ 2.000 a 10% ao ano em juros compostos, por 2 anos, viram:", o: ["R$ 2.400", "R$ 2.420", "R$ 2.200", "R$ 4.000"], a: 1, x: "2000 × 1,21 = 2420." },
{ q: "Desconto de 25% equivale a multiplicar o preço por:", o: ["0,25", "1,25", "0,75", "0,52"], a: 2, x: "1 − 0,25 = 0,75." }] },

{ id: "estatistica", t: "Estatística: média, mediana e moda", d: "Medidas de tendência central e gráficos", tags: "estatística média mediana moda ponderada gráfico",
intro: "O ENEM adora uma tabela com notas, salários ou temperaturas. Média, mediana e moda resolvem quase tudo!",
body: `## Média aritmética
Some tudo e divida pela quantidade.
! Notas 6, 7, 8, 9
(6 + 7 + 8 + 9) / 4 = 30 / 4 = 7,5.

## Média ponderada
Cada valor tem um **peso**.
! Prova (peso 2) nota 8 e trabalho (peso 1) nota 5
(8·2 + 5·1) / (2 + 1) = 21 / 3 = 7.

## Mediana
O valor do **meio** quando os dados estão em **ordem**.
- Quantidade ímpar: é o termo central.
- Quantidade par: média dos dois centrais.
! 3, 9, 4, 7, 10 → em ordem: 3, 4, **7**, 9, 10 → mediana 7.
! 2, 5, 8, 12 → (5 + 8) / 2 = 6,5.

## Moda
O valor que **mais se repete**. Pode haver mais de uma moda, ou nenhuma.
! 1, 3, 3, 5, 7, 3 → moda 3.

## Por que a mediana importa
A média é sensível a valores extremos. Numa empresa com salários 2, 2, 3, 3 e 40 mil, a média é 10 mil, mas a mediana (3 mil) representa melhor o "salário típico".

## Como cai no ENEM
Tabelas e gráficos (barras, linhas, setores). Muitas questões pedem a **mediana**, e o erro clássico é esquecer de **ordenar** os dados antes.

> Dica do Enzola: para não errar a mediana, escreva os números em ordem SEMPRE, mesmo se parecerem já estar ordenados.`,
resumo: ["Média: soma ÷ quantidade.", "Média ponderada: soma dos (valor × peso) ÷ soma dos pesos.", "Mediana: valor do meio com os dados ordenados.", "Moda: valor mais frequente."],
quiz: [
{ q: "Qual a mediana de 8, 2, 6, 4, 10?", o: ["6", "4", "8", "5"], a: 0, x: "Ordenando: 2, 4, 6, 8, 10 → o meio é 6." },
{ q: "Qual a moda de 2, 4, 4, 5, 6, 6, 6?", o: ["4", "5", "6", "Não tem"], a: 2, x: "O 6 aparece 3 vezes." },
{ q: "Média ponderada de 9 (peso 3) e 5 (peso 1):", o: ["7", "8", "6", "7,5"], a: 1, x: "(27 + 5)/4 = 8." },
{ q: "Qual medida é menos afetada por um valor muito alto?", o: ["Média", "Mediana", "Soma"], a: 1, x: "A mediana não muda com valores extremos." }] },

{ id: "probabilidade", t: "Probabilidade e contagem", d: "Casos favoráveis, princípio multiplicativo", tags: "probabilidade contagem princípio fundamental arranjo combinação",
intro: "Qual a chance de tirar 6 no dado? E de acertar a senha do Wi-Fi do vizinho? Probabilidade responde!",
body: `## Probabilidade
P = casos favoráveis / casos possíveis
Vai de 0 (impossível) a 1 (certeza), ou de 0% a 100%.
! Chance de tirar número par num dado
Favoráveis: 2, 4, 6 = 3. Possíveis: 6. P = 3/6 = 1/2 = 50%.

## Evento complementar
P(não acontecer) = 1 − P(acontecer).
! Chance de NÃO tirar 6: 1 − 1/6 = 5/6.

## Eventos independentes ("e")
Multiplique as probabilidades.
! Tirar cara duas vezes seguidas: 1/2 × 1/2 = 1/4.

## Princípio fundamental da contagem
Se uma escolha tem m opções e outra tem n, juntas têm **m × n** possibilidades.
! 3 camisetas e 4 bermudas → 3 × 4 = 12 combinações de roupa.
! Senha de 4 dígitos (0 a 9) → 10 × 10 × 10 × 10 = 10.000.

## Arranjo × combinação
- **Arranjo**: a ordem importa (pódio, senha).
- **Combinação**: a ordem não importa (grupo de trabalho, aposta da loteria).
! Escolher 2 pessoas de 4 para uma dupla
Com ordem: 4 × 3 = 12. Como a dupla AB = BA, divide por 2: 6 duplas.

## Como cai no ENEM
Sorteios, jogos, exames médicos e senhas. Muitas questões se resolvem só com o princípio multiplicativo, sem decorar fórmula.

> Dica do Enzola: pergunte "trocar a ordem muda o resultado?". Se mudar, é arranjo; se não, divida as repetições.`,
resumo: ["P = favoráveis ÷ possíveis.", "P(não A) = 1 − P(A).", "Eventos independentes: multiplique as probabilidades.", "Princípio multiplicativo: m × n possibilidades."],
quiz: [
{ q: "Numa urna com 3 bolas azuis e 7 vermelhas, qual a chance de tirar azul?", o: ["3%", "30%", "70%", "3/7"], a: 1, x: "3/10 = 30%." },
{ q: "Quantas placas com 2 letras (26) seguidas de 1 dígito (10) existem?", o: ["36", "520", "6.760", "676"], a: 2, x: "26 × 26 × 10 = 6.760." },
{ q: "Jogando duas moedas, a chance de dar duas caras é:", o: ["1/2", "1/3", "1/4", "1/8"], a: 2, x: "1/2 × 1/2 = 1/4." },
{ q: "Escolher 3 alunos de uma turma para uma comissão (sem cargos) é:", o: ["Arranjo", "Combinação", "Permutação com ordem"], a: 1, x: "A ordem não importa: combinação." }] },

{ id: "geometria-espacial", t: "Geometria espacial: volumes", d: "Prismas, cilindros, cones, pirâmides e esferas", tags: "geometria espacial volume prisma cilindro cone esfera pirâmide litro",
intro: "Quantos litros cabem na caixa d'água? Quanto concreto vai na laje? Volume é geometria espacial pura — e cai muito!",
body: `## A ideia básica
Volume é o espaço que um sólido ocupa. Unidade: m³, cm³...
**1 dm³ = 1 litro** e **1 m³ = 1.000 litros**.

## Prismas e cilindros: área da base × altura
- **Paralelepípedo**: V = comprimento × largura × altura.
- **Cubo**: V = a³.
- **Cilindro**: V = π · r² · h.
! Caixa d'água cilíndrica com raio 1 m e altura 2 m (π ≈ 3)
V = 3 · 1² · 2 = 6 m³ = 6.000 litros.

## Pirâmides e cones: um terço
- **Pirâmide**: V = (área da base × altura) / 3.
- **Cone**: V = (π · r² · h) / 3.
Um cone tem exatamente 1/3 do volume do cilindro de mesma base e altura.

## Esfera
V = (4/3) · π · r³

## Escala de volumes
Se as medidas de um sólido dobram, o volume fica **2³ = 8 vezes** maior. Se triplicam, 27 vezes.

## Como cai no ENEM
Embalagens (qual lata comporta mais?), caixas d'água, piscinas, conversão de m³ para litros. Leia com atenção se o problema dá o **diâmetro** (aí o raio é a metade!).

> Dica do Enzola: o ENEM costuma dar π ≈ 3 para facilitar a conta. Use o valor que o enunciado mandar.`,
resumo: ["Prisma e cilindro: V = área da base × altura.", "Pirâmide e cone: V = (base × altura)/3.", "Esfera: V = (4/3)πr³.", "1 dm³ = 1 L; 1 m³ = 1.000 L."],
quiz: [
{ q: "Uma piscina de 10 m × 5 m × 2 m tem quantos litros?", o: ["100.000", "10.000", "1.000", "100"], a: 0, x: "100 m³ × 1.000 = 100.000 L." },
{ q: "Um cilindro tem raio 2 cm e altura 5 cm (π ≈ 3). Volume:", o: ["30 cm³", "60 cm³", "20 cm³", "120 cm³"], a: 1, x: "3 × 4 × 5 = 60 cm³." },
{ q: "Um cone e um cilindro de mesma base e altura. O cone tem:", o: ["O mesmo volume", "A metade", "Um terço", "O dobro"], a: 2, x: "V do cone = V do cilindro / 3." },
{ q: "Se todas as medidas de um cubo dobram, o volume:", o: ["Dobra", "Quadruplica", "Fica 8 vezes maior", "Não muda"], a: 2, x: "2³ = 8." }] },

{ id: "progressoes", t: "Progressões: PA e PG", d: "Sequências que somam ou multiplicam", tags: "progressão aritmética geométrica razão termo geral soma",
intro: "Sequências com padrão aparecem em economia, biologia e até em pilhas de latas no mercado. Vamos às duas principais!",
body: `## Progressão Aritmética (PA): soma sempre o mesmo
A diferença entre termos seguidos é a **razão r**.
2, 5, 8, 11, 14... → r = 3.
- Termo geral: **aₙ = a₁ + (n − 1)·r**
- Soma dos n termos: **Sₙ = (a₁ + aₙ)·n / 2**
! Qual o 20º termo de 2, 5, 8...?
a₂₀ = 2 + 19·3 = 59.
! Soma de 1 a 100 (o famoso truque de Gauss)
S = (1 + 100)·100 / 2 = 5.050.

## Progressão Geométrica (PG): multiplica sempre pelo mesmo
O quociente entre termos seguidos é a **razão q**.
3, 6, 12, 24... → q = 2.
- Termo geral: **aₙ = a₁ · qⁿ⁻¹**
- Soma finita: **Sₙ = a₁ · (qⁿ − 1) / (q − 1)**
! Uma bactéria se divide a cada hora. Partindo de 1, quantas há depois de 10 divisões?
1 · 2¹⁰ = 1.024.

## Ligações com outros assuntos
- PA tem crescimento **linear** (como a função afim).
- PG tem crescimento **exponencial** (como juros compostos!).

## Como cai no ENEM
Padrões de figuras ("quantos palitos na 10ª figura?"), crescimento populacional, depreciação de um carro (PG com q < 1).

> Dica do Enzola: subtraiu dois termos seguidos e deu sempre igual? PA. Dividiu e deu sempre igual? PG.`,
resumo: ["PA: soma a razão r; aₙ = a₁ + (n − 1)r.", "Soma da PA: (a₁ + aₙ)·n/2.", "PG: multiplica pela razão q; aₙ = a₁·qⁿ⁻¹.", "PA é crescimento linear; PG é exponencial."],
quiz: [
{ q: "Qual o 10º termo da PA 4, 7, 10...?", o: ["31", "30", "34", "37"], a: 0, x: "4 + 9·3 = 31." },
{ q: "Qual a razão da PG 5, 15, 45...?", o: ["10", "3", "5", "30"], a: 1, x: "15 ÷ 5 = 3." },
{ q: "A soma dos números de 1 a 50 é:", o: ["1.250", "1.275", "2.550", "2.500"], a: 1, x: "(1 + 50)·50/2 = 1.275." },
{ q: "Um carro perde 10% do valor por ano. Os valores formam:", o: ["Uma PA", "Uma PG de razão 0,9", "Uma PG de razão 1,1", "Nenhuma sequência"], a: 1, x: "Cada ano multiplica por 0,9." }] },
] };

EST.em.subjects.por = { n: "Português", e: "📚", c1: "#ef4444", c2: "#b91c1c", aulas: [
{ id: "interpretacao", t: "Interpretação de texto", d: "Tema, tese, inferência e as pegadinhas", tags: "interpretação leitura inferência tema tese compreensão",
intro: "Metade do ENEM é leitura. Quem lê bem acerta questões de todas as matérias. Vamos treinar o olhar!",
body: `## Compreender × interpretar
- **Compreender**: entender o que está **escrito** no texto (informação explícita).
- **Interpretar**: tirar conclusões a partir do texto (informação **implícita**, a inferência).

## Tema e tese
- **Tema**: o assunto geral. Ex.: "uso de celulares na escola".
- **Tese**: a opinião defendida sobre o tema. Ex.: "o celular deve ser usado como ferramenta pedagógica".

## Inferência
É deduzir algo que o texto não diz com todas as letras, mas que dá para concluir com segurança.
! "Ana saiu de guarda-chuva e voltou encharcada."
Inferência possível: choveu muito (ou ventou forte). Inferência exagerada: Ana odeia chuva.

## As alternativas-pegadinha
- **Extrapolação**: vai além do que o texto permite.
- **Redução**: pega só um detalhe e diz que é o texto todo.
- **Contradição**: diz o contrário do texto.
- **Verdade fora do texto**: é uma afirmação correta no mundo real, mas o texto não fala disso.

## Método rápido
- Leia o **comando** da questão primeiro.
- Leia o texto (incluindo título, fonte e data).
- Volte ao texto para confirmar cada alternativa.

> Dica do Enzola: no ENEM, a resposta certa está SEMPRE apoiada no texto. Se você precisou "imaginar muito" para justificar uma alternativa, desconfie.`,
resumo: ["Compreender é o explícito; interpretar é inferir.", "Tema é o assunto; tese é a opinião defendida.", "Cuidado com extrapolação, redução e contradição.", "A resposta tem que estar apoiada no texto."],
quiz: [
{ q: "A opinião defendida por um autor sobre um assunto é a:", o: ["Tese", "Tema", "Fonte", "Coesão"], a: 0, x: "Tema é o assunto; tese é a posição sobre ele." },
{ q: "Uma alternativa que vai além do que o texto permite concluir comete:", o: ["Redução", "Extrapolação", "Paráfrase", "Coerência"], a: 1, x: "Extrapolar é ir além do texto." },
{ q: "Deduzir uma informação implícita a partir do texto é fazer uma:", o: ["Inferência", "Citação", "Contradição"], a: 0, x: "Inferência é a conclusão apoiada no texto." }] },

{ id: "funcoes-linguagem", t: "Funções da linguagem", d: "As 6 funções de Jakobson", tags: "funções da linguagem referencial emotiva conativa fática metalinguística poética",
intro: "Toda mensagem tem uma intenção: informar, emocionar, convencer... Essas intenções são as funções da linguagem, figurinha carimbada no ENEM.",
body: `## Os elementos da comunicação
Emissor → mensagem → receptor, por um **canal**, usando um **código**, sobre um **referente** (o assunto). Cada função destaca um desses elementos.

## As seis funções
- **Referencial (denotativa)**: foco no **assunto**. Informa de forma objetiva. Ex.: notícias, textos científicos.
- **Emotiva (expressiva)**: foco no **emissor**. Expressa sentimentos, em 1ª pessoa. Ex.: diários, poemas líricos.
- **Conativa (apelativa)**: foco no **receptor**. Quer convencer ou dar ordens; usa imperativo e "você". Ex.: propagandas, discursos.
- **Fática**: foco no **canal**. Testa ou mantém o contato. Ex.: "Alô?", "Tá me ouvindo?", "Bom dia!".
- **Metalinguística**: foco no **código**. A linguagem falando dela mesma. Ex.: dicionário, um poema sobre escrever poemas, um filme sobre fazer filmes.
- **Poética**: foco na **mensagem**, na forma. Rimas, ritmo, jogos de palavras. Ex.: poemas, slogans criativos.

! Identifique
"Beba Enzola-Cola. Você merece!" → conativa.
"Saudade: substantivo feminino, lembrança nostálgica..." → metalinguística.

## Um texto, várias funções
Um mesmo texto pode ter várias funções. A questão pede a **predominante**.

## Como cai no ENEM
Tirinhas, propagandas e poemas. A propaganda quase sempre é **conativa**; textos sobre o próprio ato de escrever são **metalinguísticos**.

> Dica do Enzola: imperativo + "você" = conativa. Linguagem explicando linguagem = metalinguística. Essas duas são as que mais caem.`,
resumo: ["Referencial informa; emotiva expressa sentimentos.", "Conativa convence o receptor (imperativo, você).", "Fática testa o canal; metalinguística explica o código.", "Poética trabalha a forma da mensagem."],
quiz: [
{ q: "Um anúncio 'Compre já o seu!' tem função predominante:", o: ["Referencial", "Conativa", "Fática", "Emotiva"], a: 1, x: "Quer convencer o receptor, com imperativo." },
{ q: "'Alô, alô, está me ouvindo?' é exemplo de função:", o: ["Fática", "Poética", "Metalinguística"], a: 0, x: "Testa o canal de comunicação." },
{ q: "Um poema que fala sobre como escrever poemas tem função:", o: ["Emotiva", "Referencial", "Metalinguística"], a: 2, x: "A linguagem fala de si mesma." }] },

{ id: "variacao", t: "Variação linguística", d: "Regional, social, histórica e preconceito linguístico", tags: "variação linguística norma padrão regionalismo gíria preconceito linguístico",
intro: "\"Mandioca, aipim ou macaxeira?\" O português muda de lugar para lugar, de grupo para grupo e com o tempo. E isso não é erro!",
body: `## A língua varia
Toda língua viva muda. As principais variações:
- **Regional (diatópica)**: muda conforme o lugar. *Mandioca, aipim, macaxeira; biscoito ou bolacha.*
- **Social (diastrática)**: muda conforme o grupo social, a idade ou a profissão. Inclui **gírias** e **jargões** (a linguagem técnica de médicos, gamers, advogados...).
- **Histórica (diacrônica)**: muda com o tempo. *Vossa mercê → vosmecê → você.*
- **Situacional (diafásica)**: muda conforme a situação, formal ou informal. Você não fala igual numa entrevista de emprego e no grupo dos amigos.

## Norma-padrão
É a variedade usada em situações formais e ensinada na escola. É importante dominá-la (na redação do ENEM, por exemplo), mas ela **não é a única correta**.

## Adequação, e não "certo ou errado"
O que existe é linguagem **adequada** ou **inadequada** à situação. Gíria num artigo científico é inadequada; norma super formal numa conversa com os amigos também soa estranha.

## Preconceito linguístico
É julgar uma pessoa como "inferior" pelo jeito de falar (sotaque, origem, escolaridade). O ENEM costuma criticar esse preconceito.

## Como cai no ENEM
Textos com falas regionais, letras de música, tirinhas e cartas antigas. A resposta certa costuma **valorizar a diversidade** e falar em adequação ao contexto.

> Dica do Enzola: alternativa que diz que alguém "fala errado" porque é de outra região quase sempre está errada no ENEM.`,
resumo: ["Variações: regional, social, histórica e situacional.", "Norma-padrão é usada em situações formais.", "O critério é adequação ao contexto.", "Preconceito linguístico é discriminar pelo jeito de falar."],
quiz: [
{ q: "'Aipim' no Rio e 'macaxeira' no Nordeste é variação:", o: ["Histórica", "Regional", "Situacional"], a: 1, x: "Muda conforme a região." },
{ q: "O vocabulário técnico de uma profissão é chamado de:", o: ["Jargão", "Arcaísmo", "Regionalismo"], a: 0, x: "Jargão é a linguagem própria de um grupo profissional." },
{ q: "Segundo a visão adotada pelo ENEM, o mais adequado é falar em:", o: ["Certo e errado", "Adequação ao contexto", "Língua superior"], a: 1, x: "A linguagem deve ser adequada à situação." }] },

{ id: "coesao", t: "Coesão e conectivos", d: "Como ligar ideias no texto", tags: "coesão coerência conectivos conjunções porém portanto embora",
intro: "Um texto é como um colar: as ideias são as contas e os conectivos são o fio. Sem fio, cai tudo no chão!",
body: `## Coesão × coerência
- **Coesão**: as ligações **gramaticais** entre as partes do texto (pronomes, conectivos, sinônimos).
- **Coerência**: o **sentido** lógico do texto, sem contradições.

## Retomando termos (coesão referencial)
Para não repetir palavras:
- pronomes: *O Enzola chegou. **Ele** estava com fome.*
- sinônimos: *O hipopótamo... o animal... o mamífero...*

## Os conectivos e suas relações
- **Adição**: e, além disso, também, ademais.
- **Oposição**: mas, porém, contudo, todavia, no entanto.
- **Concessão**: embora, ainda que, apesar de (admite algo, mas não muda a conclusão).
- **Causa**: porque, pois, já que, visto que.
- **Consequência**: tanto que, de modo que.
- **Conclusão**: portanto, logo, assim, dessa forma.
- **Condição**: se, caso, desde que.
- **Finalidade**: para que, a fim de que.

! Trocando o conectivo, muda o sentido
"Estudei, **mas** fui mal." (oposição)
"Estudei, **portanto** fui bem." (conclusão)

## Como cai no ENEM
Questões pedem o sentido de um conectivo ou qual palavra pode substituí-lo **sem mudar o sentido**. Na redação, conectivos bem usados valem pontos na competência 4.

> Dica do Enzola: "embora" vem com verbo no subjuntivo: "Embora **estivesse** cansado, jogou mais uma." Nunca "embora estava".`,
resumo: ["Coesão liga as partes; coerência dá sentido.", "Pronomes e sinônimos evitam repetição.", "Mas/porém = oposição; embora = concessão; portanto = conclusão.", "Trocar o conectivo pode mudar todo o sentido."],
quiz: [
{ q: "Qual conectivo indica conclusão?", o: ["Porém", "Portanto", "Embora", "Porque"], a: 1, x: "Portanto, logo, assim indicam conclusão." },
{ q: "'Embora chovesse, saímos.' O conectivo expressa:", o: ["Causa", "Concessão", "Finalidade", "Adição"], a: 1, x: "Admite um obstáculo que não impede a ação." },
{ q: "Qual palavra pode substituir 'contudo' sem mudar o sentido?", o: ["Pois", "No entanto", "Logo", "Se"], a: 1, x: "Ambos indicam oposição." }] },

{ id: "redacao-enem", t: "Redação do ENEM", d: "As 5 competências e a estrutura do texto", tags: "redação enem dissertativo argumentativo competências proposta de intervenção",
intro: "A redação vale até 1.000 pontos e pode decidir sua vaga. Com estrutura e treino, dá para ir muito bem. Bora!",
body: `## O tipo de texto
**Dissertativo-argumentativo**, em prosa, na norma-padrão, sobre um tema social. Até 30 linhas.

## As 5 competências (até 200 pontos cada)
- **C1**: domínio da norma-padrão (ortografia, concordância, pontuação).
- **C2**: entender o tema e usar repertório de outras áreas, no formato dissertativo-argumentativo.
- **C3**: organizar e defender um ponto de vista (argumentação).
- **C4**: coesão (conectivos e retomadas).
- **C5**: **proposta de intervenção** para o problema, respeitando os direitos humanos.

## Estrutura de 4 parágrafos
- **Introdução**: contextualize o tema (repertório) e apresente a **tese**.
- **Desenvolvimento 1**: primeiro argumento + repertório + explicação.
- **Desenvolvimento 2**: segundo argumento + repertório + explicação.
- **Conclusão**: retome a tese e faça a **proposta de intervenção**.

## A proposta de intervenção completa
Tenha os 5 elementos:
- **Agente**: quem faz (Ministério da Educação, mídia, escolas...).
- **Ação**: o que fazer.
- **Meio/modo**: como fazer.
- **Finalidade**: para quê.
- **Detalhamento**: explique melhor um dos elementos.

! Exemplo
"O Ministério da Educação (agente) deve criar oficinas de leitura (ação) por meio de parcerias com bibliotecas públicas (meio), a fim de ampliar o acesso à cultura (finalidade). Essas oficinas, gratuitas e abertas à comunidade (detalhamento), ..."

## O que zera a redação
Fugir totalmente do tema, não ser dissertativo-argumentativo, texto com até 7 linhas, parte desconectada do tema ou folha em branco.

> Dica do Enzola: repertório bom é repertório explicado. Citar um filósofo sem ligar a ideia dele ao tema não ajuda quase nada.`,
resumo: ["Texto dissertativo-argumentativo, até 30 linhas.", "5 competências de 200 pontos cada.", "Introdução com tese, 2 desenvolvimentos e conclusão.", "Proposta: agente, ação, meio, finalidade e detalhamento."],
quiz: [
{ q: "Qual competência avalia a proposta de intervenção?", o: ["C1", "C3", "C5", "C2"], a: 2, x: "A C5 avalia a proposta, que deve respeitar os direitos humanos." },
{ q: "Qual destes elementos faz parte da proposta de intervenção completa?", o: ["Título", "Agente", "Rima", "Diálogo"], a: 1, x: "Agente, ação, meio, finalidade e detalhamento." },
{ q: "O tipo de texto exigido na redação do ENEM é:", o: ["Narrativo", "Dissertativo-argumentativo", "Poema", "Carta pessoal"], a: 1, x: "É um texto que defende uma tese com argumentos." }] },

{ id: "literatura", t: "Escolas literárias: um resumão", d: "Do Quinhentismo ao Modernismo", tags: "literatura escolas literárias romantismo realismo modernismo machado de assis",
intro: "Cada época tem seu jeito de escrever. Com uma linha do tempo das escolas literárias, você se localiza em qualquer questão!",
body: `## Linha do tempo (principais)
- **Quinhentismo** (séc. XVI): textos sobre o Brasil recém-chegado. *Carta de Pero Vaz de Caminha.*
- **Barroco** (séc. XVII): conflito entre fé e prazer, muitas antíteses. *Gregório de Matos, Padre Antônio Vieira.*
- **Arcadismo** (séc. XVIII): vida simples no campo, natureza idealizada. *Tomás Antônio Gonzaga.*
- **Romantismo** (séc. XIX): emoção, nacionalismo, amor idealizado, o indígena como herói. *José de Alencar (Iracema), Gonçalves Dias, Álvares de Azevedo, Castro Alves.*
- **Realismo/Naturalismo** (fim do séc. XIX): crítica social, análise psicológica, objetividade. *Machado de Assis (Dom Casmurro, Memórias Póstumas de Brás Cubas), Aluísio Azevedo (O Cortiço).*
- **Parnasianismo** (fim do séc. XIX): "arte pela arte", forma perfeita, sonetos. *Olavo Bilac.*
- **Simbolismo**: musicalidade, espiritualidade, o mistério. *Cruz e Sousa.*
- **Pré-Modernismo** (início do séc. XX): realidade brasileira e seus problemas. *Euclides da Cunha (Os Sertões), Lima Barreto, Monteiro Lobato.*
- **Modernismo** (a partir da **Semana de Arte Moderna de 1922**): liberdade de forma, linguagem coloquial, humor, identidade brasileira. *Mário e Oswald de Andrade, Manuel Bandeira, Carlos Drummond, Graciliano Ramos (Vidas Secas), Clarice Lispector, Guimarães Rosa.*

## Como cai no ENEM
O ENEM raramente pede datas. Ele mostra um trecho e pergunta as **características** (ex.: "o texto apresenta traços de crítica social, típicos do Realismo"). Também gosta muito do **Modernismo** e de autores contemporâneos.

> Dica do Enzola: Romantismo idealiza (tudo perfeito), Realismo critica (tudo como é), Modernismo quebra as regras (verso livre, linguagem do povo).`,
resumo: ["Romantismo: emoção, nacionalismo e idealização.", "Realismo: crítica social e psicológica (Machado de Assis).", "Parnasianismo: forma perfeita; Simbolismo: musicalidade.", "Modernismo (1922): liberdade de forma e linguagem coloquial."],
quiz: [
{ q: "Qual autor é o principal nome do Realismo brasileiro?", o: ["José de Alencar", "Machado de Assis", "Olavo Bilac", "Gregório de Matos"], a: 1, x: "Machado escreveu Dom Casmurro e Memórias Póstumas." },
{ q: "A Semana de Arte Moderna, marco do Modernismo, aconteceu em:", o: ["1822", "1888", "1922", "1964"], a: 2, x: "Em fevereiro de 1922, em São Paulo." },
{ q: "Idealização do amor e do indígena como herói são marcas do:", o: ["Romantismo", "Realismo", "Barroco"], a: 0, x: "O Romantismo idealiza e valoriza o nacional." }] },
] };

EST.em.subjects.bio = { n: "Biologia", e: "🧬", c1: "#10b981", c2: "#047857", aulas: [
{ id: "celula-energia", t: "Célula: organelas, fotossíntese e respiração", d: "Como a célula funciona e produz energia", tags: "citologia organelas mitocôndria cloroplasto fotossíntese respiração celular ATP",
intro: "A célula é uma fábrica: tem portaria, central de comando, usina de energia e linha de produção. Vamos visitar!",
body: `## As organelas principais
- **Membrana plasmática**: controla o que entra e sai (permeabilidade seletiva).
- **Núcleo**: guarda o **DNA** e comanda a célula.
- **Ribossomos**: fabricam proteínas.
- **Retículo endoplasmático**: transporte; o rugoso (com ribossomos) produz proteínas.
- **Complexo golgiense**: embala e envia substâncias (secreção).
- **Lisossomos**: digestão intracelular.
- **Mitocôndria**: **respiração celular**, produz energia (ATP).
- **Cloroplasto** (só em plantas e algas): **fotossíntese**.

## Fotossíntese
6 CO₂ + 6 H₂O + luz → C₆H₁₂O₆ (glicose) + 6 O₂
A planta usa luz para transformar gás carbônico e água em glicose, liberando **oxigênio**.

## Respiração celular (aeróbia)
C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + energia (ATP)
É praticamente o "inverso" da fotossíntese. **As plantas também respiram**, dia e noite!

## Fermentação
Produção de energia **sem oxigênio**, que rende menos ATP.
- Alcoólica (leveduras): faz o pão crescer e produz álcool.
- Láctica (bactérias e músculos em esforço intenso): produz ácido láctico; é usada para fazer iogurte.

## Como cai no ENEM
Relação entre fotossíntese e respiração (ciclo do carbono), fermentação no dia a dia (pão, iogurte) e funções de organelas em situações-problema.

> Dica do Enzola: erro clássico é achar que a planta só faz fotossíntese. Ela respira o tempo todo; só faz fotossíntese quando há luz.`,
resumo: ["Mitocôndria: respiração celular (ATP); cloroplasto: fotossíntese.", "Fotossíntese: CO₂ + H₂O + luz → glicose + O₂.", "Respiração: glicose + O₂ → CO₂ + H₂O + energia.", "Fermentação gera energia sem oxigênio (pão, iogurte)."],
quiz: [
{ q: "Qual organela produz a maior parte do ATP?", o: ["Ribossomo", "Mitocôndria", "Lisossomo", "Golgi"], a: 1, x: "A mitocôndria faz a respiração celular." },
{ q: "Qual gás é liberado na fotossíntese?", o: ["Gás carbônico", "Oxigênio", "Nitrogênio", "Metano"], a: 1, x: "A fotossíntese libera O₂." },
{ q: "O pão cresce por causa da:", o: ["Fermentação alcoólica (leveduras)", "Fotossíntese", "Respiração das plantas"], a: 0, x: "O CO₂ liberado pelas leveduras faz a massa crescer." },
{ q: "As plantas respiram:", o: ["Só à noite", "Só de dia", "Dia e noite", "Nunca"], a: 2, x: "A respiração é contínua." }] },

{ id: "genetica", t: "DNA e genética de Mendel", d: "Genes, alelos e cruzamentos", tags: "genética mendel dna gene alelo dominante recessivo genótipo fenótipo heredograma",
intro: "Por que você tem os olhos da sua mãe e o nariz do seu avô? A resposta está nos genes. Vamos de genética!",
body: `## DNA, genes e cromossomos
- O **DNA** guarda as informações hereditárias. É formado por bases nitrogenadas: A, T, C e G (A pareia com T; C com G).
- **Gene**: trecho de DNA com a "receita" de uma característica (de uma proteína).
- **Cromossomos**: o DNA enrolado. Os humanos têm **46** (23 pares): metade vem do pai, metade da mãe.

## Os termos de Mendel
- **Alelos**: versões de um gene (ex.: A e a).
- **Dominante** (A): aparece mesmo em dose única.
- **Recessivo** (a): só aparece em dose dupla (aa).
- **Genótipo**: os alelos (AA, Aa, aa).
- **Fenótipo**: a característica que aparece (cor, forma...).
- **Homozigoto**: AA ou aa. **Heterozigoto**: Aa.

## Cruzamento clássico: Aa × Aa
! Quadro de Punnett
A × A = AA · A × a = Aa · a × A = Aa · a × a = aa
Genótipos: 1 AA : 2 Aa : 1 aa
Fenótipos: 3 dominantes : 1 recessivo → **75%** e **25%**.

## Grupos sanguíneos (sistema ABO)
Alelos Iᴬ e Iᴮ são codominantes; i é recessivo.
- A: IᴬIᴬ ou Iᴬi · B: IᴮIᴮ ou Iᴮi · AB: IᴬIᴮ · O: ii

## Como cai no ENEM
Cálculo de probabilidade em cruzamentos, heredogramas (árvores genealógicas), doenças genéticas e biotecnologia (transgênicos, teste de DNA).

> Dica do Enzola: dois pais com fenótipo dominante podem ter um filho recessivo, se os dois forem Aa. Esse é o truque de muitos heredogramas!`,
resumo: ["Gene é um trecho de DNA; temos 46 cromossomos.", "Dominante aparece em dose única; recessivo só em dose dupla.", "Aa × Aa → 3:1 (75% dominante, 25% recessivo).", "Tipo sanguíneo O é ii; AB é IᴬIᴮ."],
quiz: [
{ q: "Do cruzamento Aa × Aa, qual a chance de um filho aa?", o: ["0%", "25%", "50%", "75%"], a: 1, x: "1 em 4 combinações é aa." },
{ q: "Um indivíduo Aa é:", o: ["Homozigoto dominante", "Heterozigoto", "Homozigoto recessivo"], a: 1, x: "Tem dois alelos diferentes." },
{ q: "No DNA, a base A sempre pareia com:", o: ["C", "G", "T", "U"], a: 2, x: "A–T e C–G." },
{ q: "Uma pessoa de sangue tipo O tem genótipo:", o: ["IᴬIᴮ", "ii", "Iᴬi", "IᴮIᴮ"], a: 1, x: "O alelo i é recessivo." }] },

{ id: "evolucao", t: "Evolução", d: "Darwin, seleção natural e resistência", tags: "evolução darwin lamarck seleção natural adaptação resistência bactérias",
intro: "Por que as bactérias estão ficando resistentes aos antibióticos? A evolução explica — e o ENEM ama esse tema!",
body: `## Lamarck (ideia superada)
- **Uso e desuso**: órgãos usados se desenvolvem; os não usados atrofiam.
- **Herança dos caracteres adquiridos**: o que o indivíduo "ganha" na vida passa aos filhos.
Ex. lamarckista: a girafa esticou o pescoço e passou isso aos filhotes. **Hoje sabemos que não é assim.**

## Darwin e a seleção natural
- Os indivíduos de uma espécie são **diferentes** entre si (variabilidade).
- Nascem mais indivíduos do que o ambiente consegue sustentar.
- Os que têm características **mais vantajosas** naquele ambiente sobrevivem e se reproduzem mais.
- Essas características passam às próximas gerações.
O ambiente **seleciona**; ele não "cria" a característica.

## Teoria sintética (neodarwinismo)
Junta Darwin com a genética: a variabilidade vem de **mutações** e da **recombinação genética** (reprodução sexuada).

! Bactérias resistentes
Num grupo de bactérias, algumas já têm, por mutação, resistência a um antibiótico. O remédio mata as sensíveis e as resistentes sobrevivem e se multiplicam. O antibiótico **selecionou**, não "ensinou" as bactérias.

## Evidências da evolução
Fósseis, órgãos homólogos (mesma origem, ex.: braço humano e asa do morcego), semelhanças no DNA.

## Como cai no ENEM
Resistência de bactérias e de insetos a inseticidas. Alternativa com "a bactéria **se adaptou** porque precisou" é lamarckista: está errada!

> Dica do Enzola: na seleção natural, a característica já existia antes. O ambiente só decide quem sobra.`,
resumo: ["Lamarck: uso e desuso (ideia superada).", "Darwin: variabilidade + seleção natural.", "Mutações e recombinação geram a variabilidade.", "Resistência a antibióticos é seleção natural."],
quiz: [
{ q: "Segundo Darwin, o que explica a resistência de bactérias a antibióticos?", o: ["As bactérias aprenderam a resistir", "O antibiótico selecionou as que já eram resistentes", "Uso e desuso"], a: 1, x: "A variação já existia; o antibiótico eliminou as sensíveis." },
{ q: "'Herança dos caracteres adquiridos' é ideia de:", o: ["Darwin", "Lamarck", "Mendel"], a: 1, x: "Lamarck propôs isso; hoje está superado." },
{ q: "A principal fonte de novas variações genéticas é:", o: ["A mutação", "O uso dos órgãos", "A vontade do animal"], a: 0, x: "Mutações criam novos alelos." }] },

{ id: "ecologia", t: "Ecologia: relações e ciclos", d: "Relações ecológicas, ciclos e impactos", tags: "ecologia relações ecológicas mutualismo parasitismo ciclo do carbono nitrogênio eutrofização",
intro: "Ecologia é a parte da Biologia que mais conversa com o mundo real: clima, poluição, agricultura. Bora!",
body: `## Relações ecológicas
**Harmônicas** (ninguém sai prejudicado):
- **Mutualismo**: os dois ganham e dependem um do outro. Ex.: liquens (fungo + alga).
- **Protocooperação**: os dois ganham, mas podem viver separados. Ex.: anu e boi.
- **Comensalismo**: um ganha, o outro nem ganha nem perde. Ex.: rêmora e tubarão.
**Desarmônicas**:
- **Predatismo**: um mata e come o outro.
- **Parasitismo**: um vive às custas do outro, sem matá-lo logo. Ex.: piolho.
- **Competição**: disputa por recursos (dentro da mesma espécie ou entre espécies).

## Ciclo do carbono
Fotossíntese retira CO₂ do ar; respiração, decomposição e **queima de combustíveis fósseis** devolvem. O excesso de CO₂ intensifica o **efeito estufa**.

## Ciclo do nitrogênio
As plantas não usam o N₂ do ar diretamente. **Bactérias fixadoras** (nas raízes de leguminosas como o feijão e a soja) transformam o nitrogênio em formas aproveitáveis. Por isso a **rotação de culturas** com leguminosas aduba o solo.

## Impactos importantes
- **Eutrofização**: excesso de nutrientes (esgoto, fertilizantes) num lago → explosão de algas → falta de oxigênio → morte dos peixes.
- **Magnificação trófica**: substâncias tóxicas (como mercúrio e alguns agrotóxicos) se acumulam e ficam mais concentradas nos níveis mais altos da cadeia.

## Como cai no ENEM
Questões ambientais com gráficos e situações reais: eutrofização, efeito estufa, controle biológico de pragas e relações ecológicas.

> Dica do Enzola: eutrofização mata os peixes por **falta de oxigênio**, não diretamente pelo esgoto. Essa sequência cai muito!`,
resumo: ["Mutualismo e protocooperação: os dois ganham.", "Parasitismo e predatismo são desarmônicas.", "Ciclo do carbono e efeito estufa; bactérias fixam nitrogênio.", "Eutrofização: nutrientes → algas → falta de O₂."],
quiz: [
{ q: "Na eutrofização, os peixes morrem principalmente por:", o: ["Excesso de luz", "Falta de oxigênio na água", "Frio", "Excesso de peixes"], a: 1, x: "A decomposição das algas consome o oxigênio." },
{ q: "A relação entre um piolho e uma pessoa é:", o: ["Mutualismo", "Parasitismo", "Comensalismo"], a: 1, x: "O piolho vive às custas do hospedeiro." },
{ q: "Por que plantar feijão ajuda a adubar o solo?", o: ["Porque ele tem raízes grandes", "Por causa das bactérias fixadoras de nitrogênio", "Porque absorve CO₂"], a: 1, x: "Leguminosas se associam a bactérias que fixam N." }] },

{ id: "imunologia", t: "Sistema imune, vacinas e soros", d: "Como o corpo se defende", tags: "imunologia vacina soro anticorpo antígeno imunidade ativa passiva",
intro: "Vacina e soro parecem a mesma coisa, mas não são. Essa diferença é um clássico do ENEM!",
body: `## A defesa do corpo
- **Barreiras**: pele, mucosas, saliva, lágrimas, suco gástrico.
- **Glóbulos brancos (leucócitos)**: combatem invasores. Alguns "engolem" micróbios (fagocitose), outros produzem **anticorpos**.
- **Antígeno**: substância estranha que provoca a defesa (ex.: parte de um vírus).
- **Anticorpo**: proteína produzida pelo corpo que se liga ao antígeno de forma **específica**.

## Memória imunológica
Depois de enfrentar um invasor, o corpo guarda **células de memória**. Num segundo contato, a resposta é mais rápida e forte.

## Vacina: imunidade ativa
Contém o antígeno (micróbio morto, enfraquecido ou só partes dele). O **próprio corpo** produz os anticorpos e as células de memória.
- É **preventiva**.
- A proteção demora alguns dias para se formar, mas é **duradoura**.

## Soro: imunidade passiva
Contém **anticorpos prontos** (produzidos em outro organismo, como cavalos).
- É **curativo**, para emergências (picada de cobra, tétano).
- Age **na hora**, mas a proteção é **temporária** (não gera memória).

! Picada de jararaca
Precisa de soro antiofídico, porque não dá tempo de o corpo produzir anticorpos.

## Imunidade de rebanho
Quando muita gente se vacina, o micróbio circula menos e protege até quem não pode tomar a vacina.

> Dica do Enzola: **V**acina = **V**ai produzir (ativa, prevenção). **S**oro = **S**ocorro (passiva, anticorpos prontos).`,
resumo: ["Antígeno provoca defesa; anticorpo é específico contra ele.", "Vacina: antígeno → imunidade ativa, preventiva e duradoura.", "Soro: anticorpos prontos → passiva, imediata e temporária.", "Vacinação em massa gera imunidade de rebanho."],
quiz: [
{ q: "Para uma picada de cobra, o indicado é:", o: ["Vacina", "Soro", "Antibiótico", "Vitamina"], a: 1, x: "O soro traz anticorpos prontos, de ação imediata." },
{ q: "A vacina gera imunidade:", o: ["Passiva e temporária", "Ativa e com memória", "Nenhuma"], a: 1, x: "O corpo produz os próprios anticorpos e células de memória." },
{ q: "O que a vacina contém?", o: ["Anticorpos prontos", "Antígenos", "Antibióticos"], a: 1, x: "Contém antígenos que estimulam o sistema imune." }] },

{ id: "doencas", t: "Vírus, bactérias e doenças", d: "Viroses, bacterioses, parasitoses e prevenção", tags: "vírus bactérias doenças dengue antibiótico saneamento parasitoses",
intro: "Dengue, gripe, tuberculose, verminoses... O ENEM cobra saúde pública com foco em prevenção. Vamos organizar!",
body: `## Vírus
- Não têm célula: são formados por material genético e uma capa de proteína.
- Só se reproduzem **dentro** de células (são parasitas obrigatórios).
- **Antibiótico não funciona contra vírus.**
- Exemplos de viroses: gripe, COVID-19, dengue, zika, chikungunya, sarampo, HPV, HIV/aids.

## Bactérias
- Seres unicelulares procariontes (sem núcleo).
- Muitas são úteis (intestino, iogurte, decomposição).
- Doenças bacterianas: tuberculose, tétano, cólera, leptospirose, sífilis.
- Tratamento com **antibióticos** (usar sempre até o fim e só com receita, para evitar resistência).

## Protozoários e vermes
- Protozoários: doença de Chagas (barbeiro), malária (mosquito Anopheles), giardíase.
- Vermes: esquistossomose ("barriga d'água"), ascaridíase (lombriga), teníase.

## Prevenção: o mais importante
- **Saneamento básico** (água tratada e esgoto) previne muitas doenças.
- Eliminar **água parada** combate o *Aedes aegypti* (dengue, zika e chikungunya).
- Vacinação, lavar as mãos e alimentos, usar preservativo.

## Como cai no ENEM
Medidas de prevenção ligadas ao ciclo da doença. Saber **como** ela é transmitida mostra **onde** cortar o ciclo.

> Dica do Enzola: gripe é vírus → antibiótico não adianta! Tomar antibiótico à toa só ajuda a criar bactérias resistentes.`,
resumo: ["Vírus não têm célula e não são combatidos por antibiótico.", "Bactérias são procariontes; algumas causam doenças.", "Dengue, zika e chikungunya: Aedes aegypti — eliminar água parada.", "Saneamento básico previne muitas doenças."],
quiz: [
{ q: "Antibióticos são eficazes contra:", o: ["Vírus", "Bactérias", "Vermes"], a: 1, x: "Eles atacam estruturas das bactérias." },
{ q: "A principal forma de combater a dengue é:", o: ["Tomar antibiótico", "Eliminar água parada", "Ferver o leite"], a: 1, x: "O mosquito se reproduz em água parada." },
{ q: "A doença de Chagas é transmitida pelo:", o: ["Barbeiro", "Aedes aegypti", "Caramujo", "Rato"], a: 0, x: "O protozoário é transmitido pelo inseto barbeiro." }] },
] };

EST.em.subjects.fis = { n: "Física", e: "⚡", c1: "#f59e0b", c2: "#b45309", aulas: [
{ id: "cinematica", t: "Cinemática: velocidade e aceleração", d: "MU, MUV e unidades", tags: "cinemática velocidade média aceleração MRU MRUV km/h m/s",
intro: "Quanto tempo leva uma viagem? Quanto um carro precisa para frear? Cinemática é a física do movimento. Vamos acelerar!",
body: `## Velocidade média
v = Δs / Δt (distância ÷ tempo)
! Uma viagem de 300 km em 4 h
v = 300 / 4 = 75 km/h.

## Conversão de unidades
**km/h ÷ 3,6 = m/s** e **m/s × 3,6 = km/h**.
! 72 km/h = 72 / 3,6 = 20 m/s.

## Movimento uniforme (MU)
Velocidade constante. s = s₀ + v·t

## Movimento uniformemente variado (MUV)
A velocidade muda sempre do mesmo jeito: existe **aceleração** constante.
- a = Δv / Δt
- v = v₀ + a·t
- s = s₀ + v₀·t + a·t²/2
- **Torricelli**: v² = v₀² + 2·a·Δs (quando o tempo não aparece)
! Um carro parte do repouso com a = 2 m/s². Velocidade após 5 s?
v = 0 + 2·5 = 10 m/s.

## Queda livre
Sem resistência do ar, todos os corpos caem com a mesma aceleração: **g ≈ 10 m/s²**, independentemente da massa.

## Como cai no ENEM
Velocidade média em viagens, interpretação de gráficos (posição × tempo e velocidade × tempo), distância de frenagem. No gráfico v × t, a **área** é a distância percorrida.

> Dica do Enzola: velocidade média não é a média das velocidades! Sempre divida a distância total pelo tempo total.`,
resumo: ["v = Δs/Δt; km/h ÷ 3,6 = m/s.", "MU: velocidade constante.", "MUV: v = v₀ + at; Torricelli: v² = v₀² + 2aΔs.", "Queda livre: g ≈ 10 m/s² para qualquer massa."],
quiz: [
{ q: "Quanto é 108 km/h em m/s?", o: ["30 m/s", "10,8 m/s", "388,8 m/s", "36 m/s"], a: 0, x: "108 ÷ 3,6 = 30." },
{ q: "Um ônibus percorre 240 km em 3 h. Velocidade média:", o: ["60 km/h", "80 km/h", "72 km/h", "720 km/h"], a: 1, x: "240 ÷ 3 = 80." },
{ q: "Um corpo parte do repouso com a = 3 m/s². Velocidade após 4 s:", o: ["7 m/s", "12 m/s", "1,3 m/s", "24 m/s"], a: 1, x: "v = 0 + 3·4 = 12 m/s." },
{ q: "No vácuo, uma pena e uma bola de chumbo soltas juntas:", o: ["A bola chega antes", "A pena chega antes", "Chegam juntas"], a: 2, x: "Sem ar, a aceleração é a mesma para todos." }] },

{ id: "newton", t: "Leis de Newton", d: "Inércia, F = m·a e ação e reação", tags: "leis de newton inércia força resultante ação reação atrito peso",
intro: "Por que você é jogado para a frente quando o ônibus freia? Newton explica, com três leis que valem ouro no ENEM.",
body: `## 1ª lei — Inércia
Um corpo tende a continuar como está: parado continua parado, em movimento continua em movimento retilíneo e uniforme, **a não ser que uma força resultante atue sobre ele**.
! O ônibus freia e você "vai para a frente"
Seu corpo tende a continuar em movimento. Por isso o **cinto de segurança** salva vidas.

## 2ª lei — Princípio fundamental
**F = m · a** (força resultante = massa × aceleração)
Unidade de força: **newton (N)**.
! Força para acelerar 2 m/s² um carrinho de 50 kg
F = 50 · 2 = 100 N.

## Peso × massa
- **Massa** (kg): quantidade de matéria; não muda de lugar para lugar.
- **Peso** (N): força da gravidade. **P = m · g**. Na Terra, uma pessoa de 60 kg pesa 600 N; na Lua, pesaria bem menos.

## 3ª lei — Ação e reação
Toda ação tem uma reação de **mesma intensidade**, **mesma direção** e **sentido oposto**, atuando em **corpos diferentes**.
Ex.: o foguete empurra os gases para baixo e os gases empurram o foguete para cima; ao andar, você empurra o chão para trás e o chão te empurra para a frente.

## Atrito
Força que se opõe ao deslizamento. Sem atrito, não conseguiríamos andar nem frear.

## Como cai no ENEM
Situações de trânsito (cinto, air bag), foguetes, elevadores e atrito em pneus.

> Dica do Enzola: ação e reação nunca se anulam, porque atuam em corpos diferentes.`,
resumo: ["1ª lei: inércia — corpos mantêm seu estado de movimento.", "2ª lei: F = m·a; peso P = m·g.", "3ª lei: ação e reação, iguais e opostas, em corpos diferentes.", "Massa não muda; peso depende da gravidade."],
quiz: [
{ q: "O cinto de segurança está ligado a qual lei de Newton?", o: ["1ª lei (inércia)", "2ª lei", "3ª lei"], a: 0, x: "Ele impede que o corpo continue em movimento quando o carro freia." },
{ q: "Que força é necessária para dar a = 3 m/s² a um corpo de 10 kg?", o: ["13 N", "30 N", "3,3 N", "300 N"], a: 1, x: "F = 10 · 3 = 30 N." },
{ q: "Uma pessoa de 70 kg na Terra (g = 10 m/s²) tem peso de:", o: ["70 N", "7 N", "700 N", "7.000 N"], a: 2, x: "P = 70 · 10 = 700 N." },
{ q: "O foguete sobe porque:", o: ["Os gases empurram o ar", "Ele empurra os gases e os gases o empurram (ação e reação)", "Não tem atrito"], a: 1, x: "É a 3ª lei de Newton." }] },

{ id: "energia", t: "Energia, trabalho e potência", d: "Cinética, potencial e conservação", tags: "energia cinética potencial gravitacional conservação trabalho potência watt usina",
intro: "Energia não se cria nem se destrói: se transforma. Essa ideia explica de montanha-russa a usina hidrelétrica!",
body: `## Tipos de energia mecânica
- **Cinética** (movimento): **Ec = m·v² / 2**
- **Potencial gravitacional** (altura): **Ep = m·g·h**
- **Potencial elástica** (molas): Ep = k·x² / 2

## Conservação da energia
Sem atrito, a energia mecânica total se conserva: a potencial vira cinética e vice-versa.
! Uma bola de 2 kg cai de 5 m. Com que velocidade chega ao chão? (g = 10)
Ep = 2·10·5 = 100 J → vira Ec: 100 = 2·v²/2 → v² = 100 → v = 10 m/s.
Com atrito, parte da energia vira **calor** (ela não some!).

## Trabalho
Energia transferida por uma força: **τ = F · d** (força na direção do deslocamento). Unidade: **joule (J)**.

## Potência
Rapidez com que a energia é transferida: **P = E / t**. Unidade: **watt (W)** = J/s.

## Rendimento
η = energia útil / energia total. Nenhuma máquina tem 100%: parte sempre se perde em calor.

## Transformações nas usinas
- **Hidrelétrica**: potencial (água no alto) → cinética → elétrica.
- **Termelétrica**: química (combustível) → térmica → cinética → elétrica.
- **Eólica**: cinética do vento → elétrica.
- **Solar fotovoltaica**: luz → elétrica.

## Como cai no ENEM
Sequências de transformação de energia em usinas e aparelhos, conservação de energia e rendimento.

> Dica do Enzola: dobrou a velocidade, a energia cinética **quadruplica** (por causa do v²). Por isso batidas em alta velocidade são tão perigosas.`,
resumo: ["Ec = mv²/2; Ep = mgh.", "Sem atrito, a energia mecânica se conserva.", "Trabalho τ = F·d (J); potência P = E/t (W).", "Hidrelétrica: potencial → cinética → elétrica."],
quiz: [
{ q: "Se a velocidade de um carro dobra, sua energia cinética:", o: ["Dobra", "Quadruplica", "Fica igual", "Cai pela metade"], a: 1, x: "Ec depende de v²: 2² = 4." },
{ q: "Energia potencial de um corpo de 3 kg a 10 m de altura (g = 10):", o: ["30 J", "300 J", "13 J", "3.000 J"], a: 1, x: "Ep = 3·10·10 = 300 J." },
{ q: "Numa hidrelétrica, a energia da água no alto do reservatório é:", o: ["Química", "Potencial gravitacional", "Nuclear", "Elástica"], a: 1, x: "Ela depende da altura da água." },
{ q: "Potência é medida em:", o: ["Joule", "Newton", "Watt", "Volt"], a: 2, x: "1 W = 1 J por segundo." }] },

{ id: "termologia", t: "Calor e temperatura", d: "Escalas, propagação do calor e mudanças de estado", tags: "termologia calor temperatura celsius kelvin condução convecção irradiação",
intro: "Por que a colher de metal esquenta e a de madeira não? Por que a geladeira tem o congelador em cima? Termologia responde!",
body: `## Temperatura × calor
- **Temperatura**: mede a agitação das partículas (quente ou frio).
- **Calor**: energia térmica **em trânsito**, que passa espontaneamente do corpo mais quente para o mais frio.
O "equilíbrio térmico" acontece quando os dois ficam com a mesma temperatura.

## Escalas termométricas
- **Celsius**: água congela a 0 °C e ferve a 100 °C (ao nível do mar).
- **Fahrenheit**: 32 °F e 212 °F.
- **Kelvin** (absoluta): **K = °C + 273**. O zero absoluto (0 K) é a menor temperatura possível.
Conversão C/F: **C/5 = (F − 32)/9**.
! 25 °C em kelvin = 298 K.

## Propagação do calor
- **Condução**: de partícula em partícula, principalmente em sólidos. Metais são bons condutores; madeira, isopor e ar são **isolantes**.
- **Convecção**: movimento de fluidos (líquidos e gases). O ar quente sobe e o frio desce. Por isso o **ar-condicionado** fica no alto e o **congelador** da geladeira, em cima.
- **Irradiação**: por ondas eletromagnéticas; não precisa de meio. É assim que o calor do Sol chega à Terra.

## Calor sensível e latente
- **Sensível**: muda a temperatura. **Q = m·c·ΔT**
- **Latente**: muda o estado físico, sem mudar a temperatura (ex.: gelo derretendo a 0 °C).

## Como cai no ENEM
Garrafa térmica (evita as três formas de propagação), estufas, brisas litorâneas (convecção) e escolha de materiais isolantes.

> Dica do Enzola: não existe "frio" entrando. Quando você segura gelo, é o calor que sai da sua mão!`,
resumo: ["Calor é energia em trânsito, do quente para o frio.", "K = °C + 273.", "Condução (sólidos), convecção (fluidos), irradiação (ondas).", "Q = m·c·ΔT muda temperatura; calor latente muda estado."],
quiz: [
{ q: "O congelador fica em cima na geladeira por causa da:", o: ["Condução", "Convecção", "Irradiação"], a: 1, x: "O ar frio, mais denso, desce e resfria o resto." },
{ q: "O calor do Sol chega à Terra por:", o: ["Condução", "Convecção", "Irradiação"], a: 2, x: "Pelo vácuo do espaço, só por ondas eletromagnéticas." },
{ q: "Quanto é 27 °C em kelvin?", o: ["246 K", "300 K", "27 K", "273 K"], a: 1, x: "27 + 273 = 300 K." },
{ q: "Durante a fusão do gelo, a temperatura:", o: ["Sobe", "Fica constante", "Desce"], a: 1, x: "O calor latente muda o estado sem mudar a temperatura." }] },

{ id: "ondas", t: "Ondas: som e luz", d: "Frequência, comprimento e fenômenos ondulatórios", tags: "ondas som luz frequência comprimento de onda refração reflexão espectro",
intro: "Música, Wi-Fi, raio X, arco-íris: tudo é onda! Entender ondas explica muita tecnologia do dia a dia.",
body: `## O que é onda
Perturbação que **transporta energia sem transportar matéria**.
- **Mecânicas**: precisam de um meio (som, ondas do mar). O som **não se propaga no vácuo**.
- **Eletromagnéticas**: não precisam de meio (luz, rádio, micro-ondas, raio X).

## Grandezas
- **Comprimento de onda (λ)**: distância entre duas cristas.
- **Frequência (f)**: quantas oscilações por segundo, em **hertz (Hz)**.
- **Equação fundamental**: **v = λ · f**
! Uma onda de 10 m/s e frequência 5 Hz tem λ = 10/5 = 2 m.

## O som
- **Altura**: grave (baixa frequência) ou agudo (alta frequência).
- **Intensidade**: fraco ou forte (volume), medida em decibéis (dB).
- **Timbre**: o que diferencia um violão de um piano tocando a mesma nota.
- Humanos ouvem de ~20 Hz a 20.000 Hz. Acima disso é **ultrassom** (ultrassonografia, morcegos).

## Fenômenos
- **Reflexão**: a onda bate e volta (eco, espelho).
- **Refração**: a onda muda de meio e de velocidade (o lápis que parece "quebrado" no copo d'água).
- **Difração**: a onda contorna obstáculos (ouvimos alguém atrás do muro).
- **Ressonância**: um corpo vibra mais quando recebe ondas na sua frequência natural.

## Espectro eletromagnético
Do menos ao mais energético: rádio, micro-ondas, infravermelho, **luz visível**, ultravioleta, raio X, raios gama.

> Dica do Enzola: em filme de espaço com explosão barulhenta, a física chora. No vácuo não tem som!`,
resumo: ["Ondas transportam energia, não matéria.", "Som é mecânico (não vai no vácuo); luz é eletromagnética.", "v = λ·f.", "Reflexão, refração, difração e ressonância."],
quiz: [
{ q: "O som não se propaga:", o: ["No ar", "Na água", "No vácuo", "Nos metais"], a: 2, x: "Ele precisa de um meio material." },
{ q: "Uma onda tem v = 340 m/s e f = 170 Hz. Seu comprimento é:", o: ["2 m", "0,5 m", "510 m", "57.800 m"], a: 0, x: "λ = 340/170 = 2 m." },
{ q: "O lápis que parece quebrado dentro do copo d'água é exemplo de:", o: ["Reflexão", "Refração", "Difração"], a: 1, x: "A luz muda de velocidade ao passar da água para o ar." },
{ q: "Um som agudo tem:", o: ["Frequência alta", "Frequência baixa", "Volume alto"], a: 0, x: "Altura do som está ligada à frequência." }] },

{ id: "eletricidade", t: "Eletricidade e consumo de energia", d: "Tensão, corrente, potência e conta de luz", tags: "eletricidade tensão corrente resistência ohm potência kWh consumo circuito",
intro: "Quanto o chuveiro pesa na conta de luz? Essa é uma das questões favoritas do ENEM. Vamos aprender a calcular!",
body: `## As grandezas
- **Tensão (U)**, em volts (V): a "força" que empurra as cargas. Tomadas: 127 V ou 220 V.
- **Corrente (i)**, em ampères (A): quantidade de carga passando por segundo.
- **Resistência (R)**, em ohms (Ω): dificuldade à passagem da corrente.

## Lei de Ohm
**U = R · i**

## Potência elétrica
**P = U · i** (também P = R·i² ou P = U²/R). Unidade: watt (W).

## Consumo de energia (a conta de luz!)
**E = P · t**
Na conta, a unidade é o **kWh** (quilowatt-hora): potência em kW × tempo em horas.
! Chuveiro de 5.000 W ligado 30 min por dia, por 30 dias
P = 5 kW · t = 0,5 h/dia × 30 dias = 15 h
E = 5 × 15 = **75 kWh** no mês.
Se o kWh custa R$ 0,80: 75 × 0,80 = **R$ 60**.

## Circuitos
- **Série**: um caminho só; se um aparelho queima, todos apagam.
- **Paralelo**: vários caminhos; cada aparelho funciona independente. **As casas usam paralelo**, e todos os aparelhos recebem a mesma tensão.

## Segurança
- **Disjuntor/fusível**: desligam o circuito quando a corrente fica alta demais.
- Fio terra protege contra choques.

## Como cai no ENEM
Comparar o consumo de aparelhos, calcular o custo na conta de luz, escolher lâmpadas mais econômicas (LED) e entender o chuveiro (posição inverno = menor resistência = mais potência).

> Dica do Enzola: o chuveiro e o ar-condicionado costumam ser os campeões da conta de luz. Banho curto economiza energia e água!`,
resumo: ["U = R·i (lei de Ohm).", "P = U·i, em watts.", "E = P·t; conta de luz em kWh.", "Casas usam circuito em paralelo."],
quiz: [
{ q: "Um aparelho de 2.000 W ligado 3 h consome:", o: ["6 kWh", "600 kWh", "0,6 kWh", "2,3 kWh"], a: 0, x: "2 kW × 3 h = 6 kWh." },
{ q: "Numa tomada de 220 V, um aparelho puxa 10 A. Sua potência é:", o: ["22 W", "230 W", "2.200 W", "22.000 W"], a: 2, x: "P = 220 × 10 = 2.200 W." },
{ q: "Nas residências, os aparelhos são ligados em:", o: ["Série", "Paralelo"], a: 1, x: "Assim cada um funciona independente e recebe a mesma tensão." },
{ q: "Lâmpadas de LED são mais econômicas porque:", o: ["Têm maior potência para a mesma luz", "Gastam menos energia para produzir a mesma luz", "Funcionam sem eletricidade"], a: 1, x: "Elas têm maior rendimento e esquentam menos." }] },
] };

EST.em.subjects.qui = { n: "Química", e: "⚗️", c1: "#a855f7", c2: "#6b21a8", aulas: [
{ id: "atomo-tabela", t: "Átomo e tabela periódica", d: "Prótons, nêutrons, elétrons e famílias", tags: "átomo próton nêutron elétron número atômico massa isótopos tabela periódica famílias",
intro: "Tudo que existe é feito de átomos. E a tabela periódica é o mapa deles. Vamos aprender a ler esse mapa!",
body: `## As partículas do átomo
- **Prótons** (+): no núcleo.
- **Nêutrons** (sem carga): no núcleo.
- **Elétrons** (−): na eletrosfera, em volta do núcleo.

## Números importantes
- **Número atômico (Z)**: quantidade de prótons. É a "identidade" do elemento.
- **Número de massa (A)**: prótons + nêutrons → **A = Z + N**.
- Átomo neutro: nº de elétrons = nº de prótons.
! Sódio: Z = 11, A = 23
11 prótons, 11 elétrons e 23 − 11 = 12 nêutrons.

## Íons
- **Cátion** (+): perdeu elétrons. Ex.: Na⁺.
- **Ânion** (−): ganhou elétrons. Ex.: Cl⁻.

## Isótopos
Mesmo número de prótons, massas diferentes. Ex.: carbono-12 e carbono-14 (usado para datar fósseis).

## A tabela periódica
- Organizada por **número atômico** crescente.
- **Períodos** (linhas): número de camadas eletrônicas.
- **Famílias** (colunas): elementos com propriedades parecidas.
  - 1: metais alcalinos (Na, K) — muito reativos.
  - 2: metais alcalinoterrosos (Mg, Ca).
  - 17: halogênios (F, Cl).
  - 18: gases nobres (He, Ne, Ar) — quase não reagem.
- Metais à esquerda (conduzem eletricidade e calor); ametais à direita.

## Como cai no ENEM
Isótopos radioativos (datação por C-14, medicina), reatividade de metais e contas simples com Z, A e N.

> Dica do Enzola: **Z** de "zé-ntidade": o número de prótons define o elemento. Mudou o número de prótons, virou outro elemento!`,
resumo: ["Prótons e nêutrons no núcleo; elétrons na eletrosfera.", "Z = prótons; A = Z + N.", "Cátion perdeu elétrons; ânion ganhou.", "Tabela por número atômico; famílias têm propriedades parecidas."],
quiz: [
{ q: "Um átomo com Z = 17 e A = 35 tem quantos nêutrons?", o: ["17", "18", "35", "52"], a: 1, x: "N = A − Z = 35 − 17 = 18." },
{ q: "O que define qual é o elemento químico?", o: ["Número de nêutrons", "Número de prótons", "Número de massa"], a: 1, x: "O número atômico (prótons) identifica o elemento." },
{ q: "Os gases nobres ficam na família:", o: ["1", "2", "17", "18"], a: 3, x: "A família 18 reúne He, Ne, Ar..." },
{ q: "Um átomo que perdeu elétrons vira um:", o: ["Ânion", "Cátion", "Isótopo"], a: 1, x: "Fica com mais prótons que elétrons: carga positiva." }] },

{ id: "ligacoes", t: "Ligações químicas", d: "Iônica, covalente e metálica", tags: "ligação iônica covalente metálica regra do octeto polaridade",
intro: "Por que o sal se dissolve na água e o óleo não? Tudo começa em como os átomos se ligam. Vamos lá!",
body: `## Regra do octeto
Os átomos tendem a ficar estáveis com **8 elétrons na última camada** (como os gases nobres). Para isso, eles ganham, perdem ou compartilham elétrons.

## Ligação iônica
Entre **metal** e **ametal**. O metal **doa** elétrons e o ametal **recebe**, formando íons que se atraem.
Ex.: NaCl (sal de cozinha).
- Sólidos com alto ponto de fusão.
- Conduzem eletricidade quando **dissolvidos em água** ou derretidos.

## Ligação covalente
Entre **ametais**. Os átomos **compartilham** pares de elétrons.
Ex.: H₂O, CO₂, O₂, CH₄.
- **Polar**: elétrons compartilhados de forma desigual (ex.: água).
- **Apolar**: compartilhamento igual (ex.: O₂, gás carbônico como molécula, óleos).

## Ligação metálica
Entre **metais**. Os elétrons ficam livres ("mar de elétrons").
- Explica o **brilho**, a **condução de eletricidade** e a maleabilidade dos metais.

## Semelhante dissolve semelhante
- Substância **polar** dissolve polar (sal e açúcar na água).
- **Apolar** dissolve apolar (gordura na gasolina).
- Por isso água e óleo não se misturam. O **sabão** tem uma parte polar e outra apolar: ele "abraça" a gordura e a água leva embora.

## Como cai no ENEM
Funcionamento do sabão e do detergente, condutividade de soluções, misturas que se separam.

> Dica do Enzola: metal + ametal = iônica; ametal + ametal = covalente; metal + metal = metálica. Decorou isso, resolveu metade das questões.`,
resumo: ["Átomos buscam 8 elétrons na última camada.", "Iônica: metal + ametal (transferência).", "Covalente: ametais (compartilhamento); metálica: metais.", "Semelhante dissolve semelhante; o sabão une água e gordura."],
quiz: [
{ q: "O sal de cozinha (NaCl) é formado por ligação:", o: ["Covalente", "Iônica", "Metálica"], a: 1, x: "Na é metal e Cl é ametal." },
{ q: "Por que óleo e água não se misturam?", o: ["Porque o óleo é mais pesado", "Porque a água é polar e o óleo é apolar", "Porque a água é metálica"], a: 1, x: "Polar dissolve polar; apolar dissolve apolar." },
{ q: "A boa condução elétrica dos metais se deve:", o: ["Aos elétrons livres", "Aos nêutrons", "Ao núcleo grande"], a: 0, x: "Na ligação metálica há um mar de elétrons livres." }] },

{ id: "acidos-bases", t: "Ácidos, bases e pH", d: "Funções inorgânicas e neutralização", tags: "ácido base sal óxido pH neutralização chuva ácida indicador",
intro: "Limão, sabão, refrigerante, antiácido. Tudo isso tem a ver com ácidos e bases. Vamos medir o pH do mundo!",
body: `## Ácidos
Em água, liberam íons **H⁺**. Sabor azedo, corrosivos.
Ex.: HCl (ácido do estômago), ácido cítrico (limão), H₂SO₄ (bateria), ácido acético (vinagre).

## Bases (hidróxidos)
Em água, liberam **OH⁻**. Sabor adstringente ("amarram" a boca), escorregadias.
Ex.: NaOH (soda cáustica), Mg(OH)₂ (leite de magnésia, antiácido), produtos de limpeza.

## Escala de pH (a 25 °C)
- **pH < 7**: ácido (quanto menor, mais ácido).
- **pH = 7**: neutro (água pura).
- **pH > 7**: básico ou alcalino.
Ex.: suco gástrico ~2, refrigerante ~3, sangue ~7,4, água sanitária ~12.

## Neutralização
**ácido + base → sal + água**
HCl + NaOH → NaCl + H₂O
! O antiácido
Uma base fraca neutraliza o excesso de ácido do estômago e alivia a azia.

## Óxidos e chuva ácida
- Óxidos são compostos com oxigênio. CO₂, SO₂ e NO₂ são **óxidos ácidos**.
- A queima de combustíveis fósseis lança SO₂ e NOₓ, que reagem com a água da chuva e formam **chuva ácida**, que corrói monumentos e prejudica lagos e plantas.
- **Calagem**: jogar calcário (CaCO₃) no solo ácido para corrigir o pH.

## Como cai no ENEM
Antiácidos, chuva ácida, correção de solo, indicadores (repolho roxo muda de cor com o pH).

> Dica do Enzola: a escala de pH é logarítmica. pH 3 é **10 vezes** mais ácido que pH 4, e 100 vezes mais que pH 5!`,
resumo: ["Ácidos liberam H⁺; bases liberam OH⁻.", "pH < 7 ácido, = 7 neutro, > 7 básico.", "Neutralização: ácido + base → sal + água.", "SO₂ e NOₓ causam chuva ácida; calcário corrige solo ácido."],
quiz: [
{ q: "Uma solução com pH 2 é:", o: ["Básica", "Neutra", "Ácida"], a: 2, x: "pH abaixo de 7 é ácido." },
{ q: "O antiácido alivia a azia porque é:", o: ["Um ácido forte", "Uma base que neutraliza o ácido", "Um sal ácido"], a: 1, x: "Ele neutraliza o excesso de HCl no estômago." },
{ q: "Ácido + base produz:", o: ["Sal + água", "Óxido + gás", "Só água"], a: 0, x: "É a reação de neutralização." },
{ q: "A chuva ácida é causada principalmente por:", o: ["Óxidos de enxofre e nitrogênio", "Oxigênio puro", "Vapor de água limpo"], a: 0, x: "SO₂ e NOₓ formam ácidos com a água." }] },

{ id: "estequiometria", t: "Mol e estequiometria", d: "Contando átomos com balança", tags: "mol massa molar estequiometria proporção balanceamento avogadro",
intro: "Átomos são pequenos demais para contar um por um. Então os químicos inventaram uma \"dúzia gigante\": o mol!",
body: `## O mol
**1 mol = 6 × 10²³ unidades** (constante de Avogadro).
Assim como 1 dúzia = 12, 1 mol de moléculas = 6 × 10²³ moléculas.

## Massa molar (M)
Massa de 1 mol, em g/mol. Some as massas atômicas.
! Água (H₂O), com H = 1 e O = 16
M = 2·1 + 16 = 18 g/mol. Ou seja, 18 g de água têm 6 × 10²³ moléculas.

## Quantidade de matéria
**n = m / M** (mols = massa ÷ massa molar)
! Quantos mols há em 36 g de água?
n = 36 / 18 = 2 mol.

## Balanceamento
A quantidade de cada átomo deve ser igual dos dois lados (Lavoisier: "na natureza nada se cria, nada se perde, tudo se transforma").
2 H₂ + O₂ → 2 H₂O

## Estequiometria: regra de três com a equação
Os coeficientes da equação balanceada dão a **proporção em mols**.
! Quantos gramas de água se formam com 4 g de H₂? (H = 1, O = 16)
2 H₂ (2 × 2 g = 4 g) formam 2 H₂O (2 × 18 g = 36 g).
Resposta: 36 g de água.

## Como cai no ENEM
Quantidade de CO₂ emitida por combustíveis, de calcário para corrigir solo, de reagentes em processos industriais. É regra de três com a equação balanceada.

> Dica do Enzola: passo a passo campeão: 1) balanceie; 2) escreva a proporção em mol; 3) converta para gramas; 4) regra de três.`,
resumo: ["1 mol = 6 × 10²³ unidades.", "Massa molar: soma das massas atômicas (g/mol).", "n = m / M.", "Estequiometria: proporção da equação balanceada + regra de três."],
quiz: [
{ q: "Qual a massa molar do CO₂? (C = 12, O = 16)", o: ["28 g/mol", "44 g/mol", "32 g/mol", "60 g/mol"], a: 1, x: "12 + 2·16 = 44." },
{ q: "Quantos mols há em 88 g de CO₂?", o: ["1", "2", "4", "44"], a: 1, x: "88 ÷ 44 = 2 mol." },
{ q: "1 mol de qualquer substância tem:", o: ["6 × 10²³ unidades", "12 unidades", "1 grama"], a: 0, x: "É a constante de Avogadro." }] },

{ id: "solucoes", t: "Soluções e concentração", d: "g/L, mol/L, diluição e porcentagem", tags: "soluções concentração comum molaridade diluição soluto solvente ppm",
intro: "Soro caseiro, suco concentrado, água sanitária: tudo é solução. Saber a concentração evita erro (e até intoxicação)!",
body: `## Os termos
- **Soluto**: o que é dissolvido (sal, açúcar).
- **Solvente**: o que dissolve (geralmente a água).
- **Solução**: a mistura homogênea dos dois.

## Concentração comum (g/L)
**C = m(soluto) / V(solução)**
! 20 g de açúcar em 0,5 L de suco
C = 20 / 0,5 = 40 g/L.

## Concentração em mol/L
**M = n / V** (mols de soluto por litro de solução).

## Porcentagem e ppm
- **% em massa**: gramas de soluto em 100 g de solução.
- **ppm** (partes por milhão): para quantidades muito pequenas, como poluentes na água. 1 ppm ≈ 1 mg por litro de água.

## Diluição
Acrescentar solvente **não muda a quantidade de soluto**, só a concentração.
**C₁ · V₁ = C₂ · V₂**
! Diluir 100 mL de suco a 80 g/L até 400 mL
80 · 100 = C₂ · 400 → C₂ = 20 g/L.

## Solubilidade
Quantidade máxima de soluto que dissolve numa quantidade de solvente, a uma temperatura. Para a maioria dos sólidos, aumenta com a temperatura. Para **gases**, diminui com o calor (refrigerante quente perde o gás!).

## Como cai no ENEM
Rótulos de remédios e alimentos, diluição de produtos de limpeza, concentração de poluentes e soro de reidratação.

> Dica do Enzola: na diluição, o soluto é o mesmo antes e depois. Só a água muda. Por isso C₁V₁ = C₂V₂.`,
resumo: ["Soluto é dissolvido pelo solvente.", "C = m/V (g/L); M = n/V (mol/L).", "Diluição: C₁V₁ = C₂V₂.", "Gases dissolvem menos em temperatura alta."],
quiz: [
{ q: "30 g de sal em 2 L de solução têm concentração de:", o: ["60 g/L", "15 g/L", "32 g/L", "28 g/L"], a: 1, x: "30 ÷ 2 = 15 g/L." },
{ q: "Ao diluir uma solução com água, a quantidade de soluto:", o: ["Aumenta", "Diminui", "Não muda"], a: 2, x: "Só a quantidade de solvente aumenta." },
{ q: "Por que o refrigerante quente perde o gás mais rápido?", o: ["Gases dissolvem menos em temperatura alta", "O açúcar evapora", "A garrafa encolhe"], a: 0, x: "A solubilidade dos gases diminui com o aquecimento." }] },

{ id: "organica", t: "Química orgânica", d: "Carbono, cadeias, funções e polímeros", tags: "química orgânica carbono hidrocarbonetos funções orgânicas álcool polímeros petróleo",
intro: "Plástico, gasolina, remédio, açúcar e você: todos são feitos de compostos de carbono. Bem-vindo à química orgânica!",
body: `## O carbono
É **tetravalente**: faz 4 ligações. Por isso forma cadeias enormes e variadas.

## Hidrocarbonetos
Só têm **C e H**. São os principais componentes do **petróleo** e do **gás natural**.
- **Alcanos**: só ligações simples. Ex.: metano (CH₄), butano (gás de cozinha).
- **Alcenos**: uma ligação dupla. Ex.: eteno (amadurece frutas).
- **Aromáticos**: anel benzênico.

## Funções orgânicas principais
- **Álcool** (−OH ligado a carbono saturado): etanol (combustível e bebidas).
- **Ácido carboxílico** (−COOH): ácido acético (vinagre).
- **Éster**: aromas de frutas e perfumes; formado por ácido + álcool.
- **Aldeído** e **cetona**: formol (aldeído) e acetona (cetona).
- **Amina**: cheiro de peixe; base de muitos remédios.

## Combustão
Combustível orgânico + O₂ → **CO₂ + H₂O** + energia.
Com pouco oxigênio, a queima é incompleta e forma **CO** (monóxido de carbono, tóxico) e fuligem.

## Polímeros
Moléculas gigantes formadas por unidades repetidas (monômeros).
- Plásticos: polietileno (sacolas), PET (garrafas), PVC (canos).
- Naturais: amido, celulose, proteínas, borracha natural.
Muitos plásticos demoram séculos para se decompor → importância da **reciclagem** e dos **biodegradáveis**.

## Como cai no ENEM
Biocombustíveis (etanol e biodiesel), combustão, plásticos e meio ambiente, identificar funções em moléculas de remédios.

> Dica do Enzola: etanol da cana é **renovável**: a cana absorve CO₂ enquanto cresce. Gasolina vem do petróleo, que é **não renovável**.`,
resumo: ["Carbono faz 4 ligações e forma cadeias.", "Hidrocarbonetos (C e H) vêm do petróleo.", "Funções: álcool, ácido carboxílico, éster, aldeído, cetona, amina.", "Polímeros: plásticos e moléculas naturais gigantes."],
quiz: [
{ q: "Quantas ligações o carbono faz?", o: ["2", "3", "4", "6"], a: 2, x: "O carbono é tetravalente." },
{ q: "O etanol pertence à função:", o: ["Álcool", "Éster", "Cetona", "Amina"], a: 0, x: "Tem o grupo −OH." },
{ q: "A combustão incompleta pode produzir o gás tóxico:", o: ["O₂", "CO", "N₂", "He"], a: 1, x: "Com pouco oxigênio forma-se monóxido de carbono." },
{ q: "Garrafas PET são exemplos de:", o: ["Polímeros", "Metais", "Sais"], a: 0, x: "PET é um polímero (plástico)." }] },
] };

EST.em.subjects.his = { n: "História", e: "🏛️", c1: "#d97706", c2: "#92400e", aulas: [
{ id: "iluminismo-revolucoes", t: "Iluminismo e Revolução Francesa", d: "Razão, liberdade e o fim do Antigo Regime", tags: "iluminismo revolução francesa montesquieu rousseau absolutismo direitos do homem",
intro: "\"Liberdade, igualdade, fraternidade\". Essas ideias mudaram o mundo — e caem todo ano no ENEM.",
body: `## O Antigo Regime
Na Europa do século XVIII: reis com poder **absoluto**, sociedade dividida em **estados** (clero, nobreza e o terceiro estado — o resto da população, que pagava os impostos) e economia mercantilista.

## Iluminismo (século XVIII)
Movimento que defendia a **razão** contra a tradição e os privilégios.
- **Locke**: direitos naturais (vida, liberdade, propriedade).
- **Montesquieu**: **separação dos três poderes** (Executivo, Legislativo e Judiciário).
- **Voltaire**: liberdade de expressão e crítica à intolerância religiosa.
- **Rousseau**: soberania popular, "contrato social".
- **Adam Smith**: liberalismo econômico, menos interferência do Estado.
Essas ideias inspiraram a **Independência dos EUA (1776)**, a Revolução Francesa e movimentos no Brasil, como a **Inconfidência Mineira**.

## Revolução Francesa (1789)
- Causas: crise financeira, fome, privilégios do clero e da nobreza, ideias iluministas.
- **14 de julho de 1789**: Queda da **Bastilha**.
- **Declaração dos Direitos do Homem e do Cidadão**: igualdade perante a lei, liberdade, propriedade.
- Fases: Monarquia Constitucional → República (com a radicalização jacobina, o "Terror") → Diretório → Golpe de **Napoleão** (1799).
- Lema: **Liberdade, Igualdade, Fraternidade**.

## Legado
Fim dos privilégios de nascimento, cidadania, ideia de direitos universais e a divisão política entre "esquerda" e "direita" (vem da posição dos deputados na assembleia).

> Dica do Enzola: Montesquieu e os três poderes aparecem até em questões sobre o Brasil atual. Lembre: o poder deve ser dividido para não virar tirania.`,
resumo: ["Antigo Regime: absolutismo e sociedade de estados.", "Iluminismo: razão, direitos naturais, três poderes (Montesquieu).", "Revolução Francesa (1789): Bastilha e Declaração dos Direitos.", "Lema: liberdade, igualdade e fraternidade."],
quiz: [
{ q: "Quem defendeu a separação dos três poderes?", o: ["Rousseau", "Montesquieu", "Voltaire", "Napoleão"], a: 1, x: "Em 'O Espírito das Leis'." },
{ q: "A Revolução Francesa começou em:", o: ["1500", "1776", "1789", "1822"], a: 2, x: "Com a Queda da Bastilha em 14 de julho de 1789." },
{ q: "O Iluminismo valorizava principalmente:", o: ["A razão", "O absolutismo", "Os privilégios da nobreza"], a: 0, x: "A razão como guia contra a tradição e os privilégios." }] },

{ id: "revolucao-industrial", t: "Revolução Industrial", d: "Máquinas, fábricas e trabalho", tags: "revolução industrial inglaterra máquina a vapor operários sindicatos capitalismo",
intro: "Antes, quase tudo era feito à mão. Depois da Revolução Industrial, vieram as máquinas, as fábricas e um novo jeito de viver.",
body: `## Onde e quando
Começou na **Inglaterra**, na segunda metade do século XVIII.
Por que lá? Tinha **carvão** e **ferro**, capital acumulado com o comércio, mão de obra disponível (camponeses expulsos do campo pelos **cercamentos**) e um mercado consumidor.

## As fases
- **1ª Revolução** (séc. XVIII–XIX): **máquina a vapor**, carvão, indústria têxtil, ferrovias.
- **2ª Revolução** (fim do séc. XIX): **eletricidade**, **petróleo**, aço, química; produção em massa (linha de montagem de **Ford**).
- **3ª Revolução** (meados do séc. XX): eletrônica, informática, robótica.
- Há quem fale numa **4ª**: internet, inteligência artificial, automação total.

## Consequências sociais
- **Urbanização** rápida e cidades poluídas e superlotadas.
- Jornadas de até **16 horas**, inclusive de mulheres e crianças, com salários baixos.
- Surgem a **burguesia industrial** e o **proletariado** (os operários).

## Reações dos trabalhadores
- **Ludismo**: quebra de máquinas.
- **Cartismo**: luta por direitos políticos.
- **Sindicatos**: organização por melhores salários e jornadas.
- Ideias socialistas, como as de **Karl Marx**, criticam a exploração do trabalho.

## Como cai no ENEM
Relação entre tecnologia e trabalho (inclusive hoje, com aplicativos e automação), condições de vida dos operários e impactos ambientais.

> Dica do Enzola: muitos direitos que você conhece — jornada de 8 horas, férias, proibição do trabalho infantil — vieram da luta dos trabalhadores dessa época.`,
resumo: ["Começou na Inglaterra no século XVIII.", "1ª: vapor e carvão; 2ª: eletricidade, petróleo e linha de montagem.", "Urbanização e exploração do trabalho.", "Reações: ludismo, cartismo e sindicatos."],
quiz: [
{ q: "Em que país começou a Revolução Industrial?", o: ["França", "Inglaterra", "Estados Unidos", "Alemanha"], a: 1, x: "A Inglaterra reunia carvão, ferro, capital e mão de obra." },
{ q: "A principal fonte de energia da 1ª Revolução Industrial foi:", o: ["Petróleo", "Carvão (máquina a vapor)", "Energia solar"], a: 1, x: "As máquinas a vapor queimavam carvão." },
{ q: "Os trabalhadores que quebravam máquinas ficaram conhecidos como:", o: ["Luditas", "Cartistas", "Jacobinos"], a: 0, x: "O ludismo culpava as máquinas pelo desemprego." }] },

{ id: "guerras-mundiais", t: "As duas Guerras Mundiais", d: "Causas, alianças e consequências", tags: "primeira guerra mundial segunda guerra nazismo fascismo holocausto onu",
intro: "Duas guerras, milhões de mortos e um mundo totalmente redesenhado. Entender as duas é entender o século XX.",
body: `## 1ª Guerra Mundial (1914–1918)
- **Causas**: disputa imperialista por colônias e mercados, nacionalismos, corrida armamentista e alianças militares.
- **Estopim**: assassinato do arquiduque austríaco Francisco Ferdinando, em Sarajevo.
- **Lados**: Tríplice Entente (Inglaterra, França, Rússia) × Tríplice Aliança/Impérios Centrais (Alemanha, Áustria-Hungria).
- **Guerra de trincheiras**, novas armas (metralhadora, gás, tanques).
- **Fim**: **Tratado de Versalhes** (1919), muito duro com a Alemanha, que ficou humilhada e endividada.
- Durante a guerra, a **Revolução Russa (1917)** criou o primeiro Estado socialista.

## Entre as guerras
- **Crise de 1929**: quebra da Bolsa de Nova York e depressão mundial.
- Ascensão dos **regimes totalitários**: **fascismo** (Mussolini, Itália) e **nazismo** (Hitler, Alemanha) — autoritarismo, nacionalismo extremo, culto ao líder, perseguição a opositores e racismo.

## 2ª Guerra Mundial (1939–1945)
- **Início**: Alemanha invade a **Polônia** (1939).
- **Lados**: **Eixo** (Alemanha, Itália, Japão) × **Aliados** (Inglaterra, França, depois EUA e URSS).
- **Holocausto**: genocídio de cerca de **6 milhões de judeus**, além de ciganos, pessoas com deficiência, homossexuais e opositores.
- O **Brasil** lutou com os Aliados, enviando a **FEB** à Itália.
- **Fim**: em 1945, com a derrota alemã e as bombas atômicas dos EUA em **Hiroshima e Nagasaki**.

## Consequências
Criação da **ONU** (1945), Declaração Universal dos Direitos Humanos (1948) e o início da **Guerra Fria**.

> Dica do Enzola: a humilhação de Versalhes e a crise de 1929 ajudam a explicar por que os nazistas ganharam apoio. Uma guerra ajuda a entender a outra.`,
resumo: ["1ª Guerra (1914–18): imperialismo e alianças; Tratado de Versalhes.", "Crise de 1929 e totalitarismos (nazismo e fascismo).", "2ª Guerra (1939–45): Eixo × Aliados; Holocausto.", "Pós-guerra: ONU, direitos humanos e Guerra Fria."],
quiz: [
{ q: "Qual tratado encerrou a 1ª Guerra e puniu duramente a Alemanha?", o: ["Tordesilhas", "Versalhes", "Westfália"], a: 1, x: "O Tratado de Versalhes, de 1919." },
{ q: "Quais países formavam o Eixo na 2ª Guerra?", o: ["EUA, URSS e Inglaterra", "Alemanha, Itália e Japão", "França, Brasil e China"], a: 1, x: "Essas eram as potências do Eixo." },
{ q: "A ONU foi criada em:", o: ["1919", "1945", "1964", "1989"], a: 1, x: "No fim da 2ª Guerra Mundial." }] },

{ id: "guerra-fria", t: "Guerra Fria", d: "EUA × URSS, capitalismo × socialismo", tags: "guerra fria capitalismo socialismo muro de berlim corrida espacial otan",
intro: "Uma guerra sem batalha direta entre as duas superpotências, mas com medo de bomba atômica, corrida espacial e muita propaganda.",
body: `## O que foi
Disputa entre **EUA** (capitalismo) e **URSS** (socialismo), de **1947 a 1991**, por influência no mundo. As duas nunca se enfrentaram diretamente, por medo de uma guerra nuclear.

## Características
- **Corrida armamentista** e nuclear.
- **Corrida espacial**: a URSS lançou o primeiro satélite (Sputnik, 1957) e o primeiro homem ao espaço (Gagarin, 1961); os EUA levaram o homem à **Lua (1969)**.
- **Alianças militares**: **OTAN** (EUA e aliados) × **Pacto de Varsóvia** (URSS e aliados).
- **Propaganda** ideológica nos filmes, na imprensa e nos esportes.

## Conflitos "quentes" em outros países
Guerra da **Coreia**, Guerra do **Vietnã**, **Revolução Cubana** e a **Crise dos Mísseis** (1962), quando o mundo chegou muito perto de uma guerra nuclear.

## O Muro de Berlim
A Alemanha foi dividida em Ocidental (capitalista) e Oriental (socialista). Em **1961** ergueu-se o Muro de Berlim. Sua **queda em 1989** virou o símbolo do fim da Guerra Fria.

## O fim
Crise econômica soviética, reformas de Gorbachev (glasnost e perestroika) e o **fim da URSS em 1991**.

## E a América Latina?
Os EUA apoiaram vários **golpes militares** na região, temendo o avanço do socialismo — inclusive no **Brasil (1964)**.

> Dica do Enzola: "fria" porque as superpotências não se enfrentaram diretamente. Mas em lugares como o Vietnã, a guerra foi bem quente.`,
resumo: ["EUA (capitalismo) × URSS (socialismo), de 1947 a 1991.", "Corrida armamentista e espacial; OTAN × Pacto de Varsóvia.", "Conflitos indiretos: Coreia, Vietnã, Cuba.", "Queda do Muro (1989) e fim da URSS (1991)."],
quiz: [
{ q: "A Guerra Fria opôs principalmente:", o: ["Alemanha e França", "EUA e URSS", "China e Japão"], a: 1, x: "As duas superpotências do pós-guerra." },
{ q: "Qual evento simboliza o fim da Guerra Fria?", o: ["Queda do Muro de Berlim", "Revolução Francesa", "Crise de 1929"], a: 0, x: "O muro caiu em 1989." },
{ q: "O primeiro homem a pisar na Lua foi levado por qual país?", o: ["URSS", "EUA", "China"], a: 1, x: "A missão Apollo 11 (EUA), em 1969." }] },

{ id: "republica-velha", t: "República Velha (1889–1930)", d: "Oligarquias, café com leite e revoltas", tags: "república velha primeira república café com leite coronelismo canudos voto de cabresto",
intro: "A República chegou em 1889, mas o poder ficou com poucos. Vamos entender o \"café com leite\" e o voto de cabresto.",
body: `## Proclamação
Em **15 de novembro de 1889**, um golpe militar liderado por **Marechal Deodoro da Fonseca** derrubou a monarquia de Dom Pedro II.

## Características
- Poder nas mãos das **oligarquias** (elites agrárias).
- **Política do café com leite**: revezamento na presidência entre São Paulo (café) e Minas Gerais (leite e gado).
- **Política dos governadores**: troca de apoio entre o presidente e os governos estaduais.
- **Coronelismo**: os "coronéis" (grandes fazendeiros) controlavam o voto da região.
- **Voto de cabresto**: o voto era **aberto**, e o eleitor votava em quem o coronel mandava. Mulheres e analfabetos não votavam.

## Revoltas
- **Canudos** (BA, 1896–97): comunidade liderada por **Antônio Conselheiro**, massacrada pelo Exército. Retratada em *Os Sertões*, de Euclides da Cunha.
- **Contestado** (PR/SC): camponeses expulsos de suas terras.
- **Revolta da Vacina** (RJ, 1904): contra a vacinação obrigatória feita de forma autoritária.
- **Revolta da Chibata** (1910): marinheiros contra os castigos físicos.
- **Tenentismo** (anos 1920): jovens oficiais contra as oligarquias.

## O fim
A **Revolução de 1930** levou **Getúlio Vargas** ao poder.

> Dica do Enzola: voto aberto + coronel poderoso = voto de cabresto. É por isso que hoje o voto é **secreto**.`,
resumo: ["República proclamada em 1889 (Deodoro).", "Café com leite: SP e MG revezavam a presidência.", "Coronelismo e voto de cabresto (voto aberto).", "Revoltas: Canudos, Vacina, Chibata; fim em 1930."],
quiz: [
{ q: "A 'política do café com leite' envolvia quais estados?", o: ["RJ e BA", "SP e MG", "RS e PE"], a: 1, x: "São Paulo e Minas Gerais se revezavam." },
{ q: "O voto de cabresto era possível porque o voto era:", o: ["Secreto", "Aberto", "Eletrônico"], a: 1, x: "Com o voto aberto, o coronel controlava o eleitor." },
{ q: "Antônio Conselheiro liderou:", o: ["Canudos", "A Revolta da Chibata", "O Tenentismo"], a: 0, x: "A comunidade de Canudos, no sertão baiano." }] },

{ id: "era-vargas", t: "Era Vargas (1930–1945)", d: "Estado Novo, CLT e nacionalismo", tags: "era vargas getúlio estado novo clt trabalhismo populismo petrobras",
intro: "Getúlio Vargas governou o Brasil por 15 anos seguidos e marcou o país até hoje, das leis trabalhistas à Petrobras.",
body: `## Chegada ao poder
Com a **Revolução de 1930**, que derrubou a República Velha.

## As fases
- **Governo Provisório** (1930–34): centralização do poder.
  - **Revolução Constitucionalista de 1932** (SP) exigia uma Constituição.
- **Governo Constitucional** (1934–37): Constituição de 1934, que incluiu o **voto feminino** e o **voto secreto**.
- **Estado Novo** (1937–45): **ditadura**. Congresso fechado, censura (DIP), perseguição a opositores e culto à imagem de Vargas.

## Trabalhismo e populismo
- Criação do Ministério do Trabalho.
- **CLT (1943)**: Consolidação das Leis do Trabalho — carteira assinada, salário mínimo, férias, jornada de 8 horas.
- Ao mesmo tempo, os **sindicatos** ficaram sob controle do Estado.
- Vargas ficou conhecido como "pai dos pobres".

## Nacionalismo e industrialização
- **Companhia Siderúrgica Nacional** (Volta Redonda).
- Vale do Rio Doce.
- Na volta ao poder, eleito (1951–54), criou a **Petrobras** ("O petróleo é nosso!") e se suicidou em **1954**, em meio a uma grave crise política.

## Como cai no ENEM
A relação ambígua entre direitos trabalhistas e controle dos sindicatos, a propaganda do Estado Novo e o nacionalismo econômico.

> Dica do Enzola: Vargas deu direitos aos trabalhadores, mas também foi ditador. O ENEM gosta de questões que mostram essas duas faces.`,
resumo: ["Revolução de 1930 levou Vargas ao poder.", "Constituição de 1934: voto feminino e secreto.", "Estado Novo (1937–45): ditadura, censura e culto ao líder.", "CLT (1943), CSN e, depois, Petrobras."],
quiz: [
{ q: "A CLT, que reúne as leis trabalhistas, foi criada em:", o: ["1889", "1943", "1964", "1988"], a: 1, x: "Durante o Estado Novo de Vargas." },
{ q: "O Estado Novo (1937–1945) foi:", o: ["Uma democracia plena", "Uma ditadura", "Uma monarquia"], a: 1, x: "Teve Congresso fechado e censura." },
{ q: "O voto feminino entrou na Constituição de:", o: ["1891", "1934", "1967"], a: 1, x: "A Constituição de 1934 garantiu o voto às mulheres." }] },

{ id: "ditadura-redemocratizacao", t: "Ditadura Militar e redemocratização", d: "De 1964 à Constituição de 1988", tags: "ditadura militar 1964 ai-5 censura diretas já constituição 1988 anistia",
intro: "Entre 1964 e 1985, o Brasil viveu uma ditadura. Entender esse período é essencial para entender a democracia de hoje.",
body: `## O golpe de 1964
Em **31 de março/1º de abril de 1964**, militares, com apoio de setores civis e dos EUA (no contexto da Guerra Fria), derrubaram o presidente **João Goulart**.

## Características
- **Atos Institucionais (AIs)**: decretos que davam poderes extraordinários ao governo.
- **AI-5 (1968)**: o mais duro. Fechou o Congresso, suspendeu o *habeas corpus*, ampliou a **censura** e a repressão.
- Perseguição, **prisões, tortura**, mortes e exílio de opositores.
- Bipartidarismo: ARENA (governo) × MDB (oposição consentida).
- Eleições indiretas para presidente.

## Economia
- **"Milagre econômico"** (1968–73): grande crescimento, obras gigantes (Transamazônica, Itaipu), mas com **concentração de renda** e aumento da dívida externa.
- Nos anos 1980: crise, inflação altíssima e dívida.

## Resistência
Movimento estudantil, artistas (MPB com músicas driblando a censura), imprensa alternativa, greves operárias no ABC paulista e luta armada.

## Abertura e redemocratização
- **Lei da Anistia (1979)**.
- **Diretas Já (1984)**: grande campanha popular por eleições diretas (a emenda foi derrotada).
- **1985**: Tancredo Neves é eleito indiretamente (morre antes da posse; assume Sarney).
- **Constituição de 1988**, a "Constituição Cidadã": amplia direitos, cria o SUS, garante o voto aos analfabetos e o voto facultativo aos 16 anos.
- **1989**: primeira eleição direta para presidente desde 1960.

> Dica do Enzola: o ENEM usa muito canções da MPB da época, como as de Chico Buarque, para falar da censura. Fique atento às metáforas nas letras!`,
resumo: ["Golpe de 1964 derrubou João Goulart.", "AI-5 (1968): censura e repressão ampliadas.", "Milagre econômico com concentração de renda.", "Anistia (1979), Diretas Já (1984) e Constituição de 1988."],
quiz: [
{ q: "O ato institucional mais duro da ditadura foi o:", o: ["AI-1", "AI-5", "AI-2"], a: 1, x: "O AI-5, de 1968." },
{ q: "A campanha popular por eleições diretas em 1984 se chamou:", o: ["Diretas Já", "Caras-pintadas", "Revolução de 30"], a: 0, x: "Diretas Já reuniu multidões em comícios." },
{ q: "A 'Constituição Cidadã' é de:", o: ["1946", "1967", "1988", "2002"], a: 2, x: "A Constituição atual foi promulgada em 1988." }] },
] };

EST.em.subjects.geo = { n: "Geografia", e: "🌍", c1: "#14b8a6", c2: "#0f766e", aulas: [
{ id: "cartografia", t: "Cartografia: escala e projeções", d: "Escala numérica e gráfica, projeções e fusos", tags: "cartografia escala projeção mercator peters fuso horário",
intro: "Mapa nunca é neutro: cada um escolhe o que mostrar e como distorcer. Saber ler escala e projeção é obrigatório no ENEM.",
body: `## Escala
Relação entre o tamanho no mapa e o real.
- **Numérica**: 1:100.000 → 1 cm no mapa = 100.000 cm = **1 km** no real.
- **Gráfica**: uma régua desenhada no mapa.
! Dois pontos a 5 cm num mapa de escala 1:200.000
5 × 200.000 = 1.000.000 cm = 10 km.

## Escala grande × pequena
- **Escala grande** (ex.: 1:1.000): mostra área **pequena** com **muitos detalhes** (planta de um bairro).
- **Escala pequena** (ex.: 1:50.000.000): mostra área **grande** com **poucos detalhes** (mapa-múndi).
Quanto **menor o denominador**, maior a escala.

## Projeções cartográficas
É impossível passar a Terra (esférica) para o papel sem distorcer. Cada projeção escolhe o que preservar.
- **Mercator** (conforme): preserva as **formas** e os ângulos; boa para navegação. Mas **aumenta** as áreas perto dos polos (a Groenlândia parece do tamanho da África, que é ~14 vezes maior!). Visão **eurocêntrica**.
- **Peters** (equivalente): preserva as **áreas**, mas distorce as formas. Valoriza os países do Sul.
- **Azimutal (polar)**: a partir de um ponto central, usada em aviação e no símbolo da ONU.

## Fusos horários
360° ÷ 24 h = **15° por hora**. Indo para o **leste**, as horas **aumentam**.
O Brasil tem 4 fusos; Brasília é UTC−3.

> Dica do Enzola: escala "grande" parece ao contrário, mas pense em zoom: o mapa do bairro está com zoom grande.`,
resumo: ["1:100.000 → 1 cm = 1 km.", "Escala grande: área pequena e detalhada.", "Mercator preserva formas e aumenta áreas polares; Peters preserva áreas.", "Cada fuso tem 15°; leste adianta as horas."],
quiz: [
{ q: "Num mapa 1:50.000, 4 cm correspondem a:", o: ["2 km", "20 km", "200 m", "4 km"], a: 0, x: "4 × 50.000 = 200.000 cm = 2 km." },
{ q: "Qual escala mostra mais detalhes?", o: ["1:1.000", "1:1.000.000", "1:50.000.000"], a: 0, x: "Menor denominador = escala maior = mais detalhes." },
{ q: "A projeção de Mercator distorce principalmente:", o: ["As áreas perto dos polos", "As formas dos continentes", "Os oceanos"], a: 0, x: "Ela preserva formas, mas aumenta muito as áreas próximas aos polos." }] },

{ id: "demografia", t: "População e transição demográfica", d: "Natalidade, envelhecimento e pirâmides etárias", tags: "demografia natalidade mortalidade transição demográfica pirâmide etária envelhecimento migração",
intro: "O Brasil está envelhecendo e tendo menos filhos. Isso muda tudo: previdência, escolas, saúde e mercado de trabalho.",
body: `## Conceitos
- **Taxa de natalidade**: nascimentos por mil habitantes.
- **Taxa de mortalidade**: mortes por mil habitantes.
- **Crescimento vegetativo (natural)** = natalidade − mortalidade.
- **Taxa de fecundidade**: média de filhos por mulher. No Brasil, já está **abaixo de 2,1** (nível de reposição).
- **Expectativa de vida**: quantos anos, em média, se espera viver.

## Transição demográfica
- **1ª fase**: natalidade e mortalidade altas → crescimento lento.
- **2ª fase**: mortalidade cai (vacinas, saneamento, medicina), natalidade segue alta → **explosão demográfica**.
- **3ª fase**: natalidade cai (urbanização, mulheres no mercado de trabalho, métodos contraceptivos) → crescimento desacelera.
- **4ª fase**: natalidade e mortalidade baixas → crescimento quase zero e **envelhecimento**.
O Brasil está entre a 3ª e a 4ª fase.

## Pirâmide etária
- Base **larga**: muitos jovens (país com alta natalidade).
- Topo **largo**: muitos idosos (país envelhecido).
A pirâmide brasileira está **estreitando a base e alargando o topo**.

## Bônus demográfico
Período em que há muitas pessoas em idade de trabalhar em relação a crianças e idosos. É uma oportunidade de crescimento econômico — que o Brasil está deixando para trás.

## Migrações
Êxodo rural, migração nordestina para o Sudeste no século XX e, hoje, migrações para cidades médias e para o Centro-Oeste.

> Dica do Enzola: menos jovens trabalhando e mais idosos aposentados = pressão sobre a Previdência. Essa ligação aparece muito em questões.`,
resumo: ["Crescimento vegetativo = natalidade − mortalidade.", "Transição demográfica: queda da mortalidade, depois da natalidade.", "Brasil: fecundidade baixa e envelhecimento.", "Pirâmide com base estreita e topo largo = população envelhecida."],
quiz: [
{ q: "Uma pirâmide etária com base estreita e topo largo indica:", o: ["População jovem", "População envelhecida", "Alta natalidade"], a: 1, x: "Poucos nascimentos e muitos idosos." },
{ q: "Crescimento vegetativo é:", o: ["Natalidade − mortalidade", "Imigração − emigração", "População ÷ área"], a: 0, x: "É o crescimento natural da população." },
{ q: "Um fator que reduziu a natalidade no Brasil foi:", o: ["A urbanização e a entrada das mulheres no mercado de trabalho", "O aumento das áreas rurais", "A queda da expectativa de vida"], a: 0, x: "Esses fatores levaram a famílias menores." }] },

{ id: "urbanizacao", t: "Urbanização e problemas urbanos", d: "Metrópoles, segregação e mobilidade", tags: "urbanização metrópole conurbação segregação socioespacial favelização mobilidade ilha de calor",
intro: "Mais de 8 em cada 10 brasileiros vivem em cidades. Elas cresceram rápido, e os problemas cresceram junto. Vamos entender por quê.",
body: `## Como foi a urbanização no Brasil
Rápida e concentrada, principalmente entre 1950 e 1980, puxada pela **industrialização** e pelo **êxodo rural** (inclusive com a mecanização do campo).

## Conceitos importantes
- **Metrópole**: grande cidade que influencia uma região inteira.
- **Região metropolitana**: a metrópole e as cidades ao redor, integradas.
- **Conurbação**: quando cidades crescem e se "encostam", sem divisão visível.
- **Megalópole**: união de grandes metrópoles (ex.: o eixo Rio–São Paulo).
- **Rede urbana / hierarquia urbana**: cidades se relacionam e se influenciam.

## Problemas urbanos
- **Segregação socioespacial**: ricos em áreas com infraestrutura; pobres em periferias distantes ou áreas de risco.
- **Favelização** e déficit habitacional.
- **Mobilidade**: congestionamentos e transporte público insuficiente.
- **Ilha de calor**: centros com muito asfalto e concreto ficam mais quentes.
- **Enchentes**: impermeabilização do solo e ocupação de margens de rios.
- **Inversão térmica**: no inverno, uma camada de ar frio fica presa embaixo, segurando a poluição (comum em São Paulo).

## Soluções discutidas
Transporte coletivo e ciclovias, áreas verdes, moradia popular em áreas centrais, **Estatuto da Cidade** e planos diretores.

> Dica do Enzola: as enchentes urbanas não são só "culpa da chuva". O solo coberto de asfalto não absorve a água, e ela corre toda de uma vez para os rios.`,
resumo: ["Urbanização brasileira foi rápida, ligada à indústria e ao êxodo rural.", "Conurbação: cidades que se juntam.", "Problemas: segregação, favelização, mobilidade, enchentes.", "Ilha de calor e inversão térmica pioram o clima e a poluição urbana."],
quiz: [
{ q: "Quando duas cidades crescem e se juntam fisicamente, ocorre:", o: ["Conurbação", "Êxodo rural", "Inversão térmica"], a: 0, x: "As manchas urbanas se unem." },
{ q: "A impermeabilização do solo nas cidades contribui para:", o: ["Enchentes", "Mais chuva", "Menos calor"], a: 0, x: "A água não infiltra e escoa rapidamente." },
{ q: "A concentração de ricos e pobres em áreas diferentes da cidade é chamada de:", o: ["Segregação socioespacial", "Conurbação", "Metropolização"], a: 0, x: "É a desigualdade expressa no espaço urbano." }] },

{ id: "agro", t: "Agropecuária e questão agrária", d: "Agronegócio, agricultura familiar e fronteira agrícola", tags: "agropecuária agronegócio agricultura familiar reforma agrária latifúndio fronteira agrícola commodities",
intro: "O Brasil é um gigante do agro. Mas quem planta a comida do dia a dia? E por que a terra é tão concentrada? Vamos ver.",
body: `## Agronegócio
Produção em grande escala, muito mecanizada e voltada para a **exportação** de **commodities**: soja, milho, carne, café, açúcar, laranja, celulose.
O Brasil está entre os maiores exportadores de alimentos do mundo.

## Agricultura familiar
Pequenas propriedades com mão de obra da família. Segundo o IBGE, responde por grande parte dos alimentos do **mercado interno** (como mandioca, feijão e hortaliças) e por boa parte dos empregos no campo.

## Concentração de terras
A estrutura fundiária brasileira é muito **concentrada**: poucos grandes proprietários (latifúndios) têm a maior parte das terras. Isso vem desde as sesmarias e capitanias do período colonial.
- **Reforma agrária**: redistribuição de terras improdutivas. Movimentos como o **MST** lutam por ela.
- **Conflitos no campo** entre fazendeiros, posseiros, indígenas e quilombolas.

## Fronteira agrícola
Expansão da agropecuária sobre o **Cerrado** e a **Amazônia** (o "arco do desmatamento"), com destaque para soja e gado. A **Embrapa** desenvolveu técnicas para plantar no solo ácido do Cerrado (correção com calcário).

## Impactos ambientais
Desmatamento, perda de biodiversidade, uso intenso de agrotóxicos, erosão e assoreamento de rios.

## Como cai no ENEM
Contraste agronegócio × agricultura familiar, expansão da fronteira agrícola e impactos ambientais.

> Dica do Enzola: "commodity" é um produto padronizado, vendido em grande quantidade, com preço definido no mercado internacional. Soja é o exemplo clássico.`,
resumo: ["Agronegócio: grande escala, mecanizado, exportação de commodities.", "Agricultura familiar abastece muito do mercado interno.", "Terra muito concentrada; reforma agrária e conflitos.", "Fronteira agrícola avança sobre Cerrado e Amazônia."],
quiz: [
{ q: "Soja, milho e carne exportados em grande escala são exemplos de:", o: ["Commodities", "Produtos artesanais", "Serviços"], a: 0, x: "São produtos padronizados do comércio internacional." },
{ q: "A redistribuição de terras improdutivas é chamada de:", o: ["Reforma agrária", "Êxodo rural", "Agronegócio"], a: 0, x: "Busca diminuir a concentração fundiária." },
{ q: "O avanço recente da fronteira agrícola ocorre principalmente sobre:", o: ["O Pampa", "O Cerrado e a Amazônia", "A Mata Atlântica do litoral"], a: 1, x: "Soja e gado avançam nessas regiões." }] },

{ id: "energia-ambiente", t: "Energia e questões ambientais", d: "Matriz energética, efeito estufa e mudanças climáticas", tags: "matriz energética renovável hidrelétrica efeito estufa aquecimento global acordo de paris desmatamento",
intro: "De onde vem a energia que liga o seu celular? E o que isso tem a ver com o aquecimento global? Esse é um dos temas mais quentes do ENEM.",
body: `## Fontes de energia
- **Não renováveis**: petróleo, carvão mineral, gás natural, nuclear.
- **Renováveis**: hidráulica, solar, eólica, biomassa (bagaço de cana, etanol).

## A matriz brasileira
- A **matriz elétrica** do Brasil é muito **renovável**: as **hidrelétricas** são a maior fonte, e a **eólica** (forte no Nordeste) e a **solar** cresceram muito.
- Hidrelétricas também têm impactos: alagam grandes áreas, deslocam populações (inclusive indígenas e ribeirinhas) e afetam rios e peixes.

## Efeito estufa
É um fenômeno **natural** e necessário: gases como CO₂, metano (CH₄) e vapor d'água seguram parte do calor e mantêm a Terra habitável.
O problema é a **intensificação**: a queima de combustíveis fósseis, o **desmatamento** e a pecuária aumentam esses gases e causam o **aquecimento global**.

## Consequências das mudanças climáticas
Derretimento de geleiras, aumento do nível do mar, eventos extremos mais frequentes (secas, enchentes, ondas de calor) e perda de biodiversidade.

## No Brasil
A maior parte das emissões brasileiras vem do **desmatamento** e da **agropecuária**, e não da energia — diferente dos países industrializados.

## Acordos internacionais
- **Protocolo de Kyoto** (1997).
- **Acordo de Paris** (2015): limitar o aquecimento bem abaixo de 2 °C (de preferência 1,5 °C) em relação à era pré-industrial.

## Não confundir
- **Efeito estufa** ≠ **camada de ozônio**. O buraco na camada de ozônio foi causado pelos CFCs e está se recuperando graças ao **Protocolo de Montreal**.

> Dica do Enzola: efeito estufa natural é bom (sem ele, a Terra seria gelada). O problema é o efeito estufa **intensificado** pelos humanos.`,
resumo: ["Renováveis: hídrica, solar, eólica, biomassa.", "A matriz elétrica brasileira é majoritariamente renovável (hidrelétricas).", "Efeito estufa intensificado causa aquecimento global.", "No Brasil, desmatamento e agropecuária são as maiores fontes de emissão."],
quiz: [
{ q: "A principal fonte de geração de eletricidade no Brasil é:", o: ["Carvão", "Hidrelétrica", "Nuclear", "Petróleo"], a: 1, x: "As hidrelétricas lideram a matriz elétrica." },
{ q: "No Brasil, a maior parte das emissões de gases de efeito estufa vem:", o: ["Das indústrias", "Do desmatamento e da agropecuária", "Dos carros elétricos"], a: 1, x: "Diferente dos países industrializados." },
{ q: "O buraco na camada de ozônio foi causado principalmente por:", o: ["CO₂", "CFCs", "Vapor d'água"], a: 1, x: "Os CFCs foram restringidos pelo Protocolo de Montreal." },
{ q: "O efeito estufa natural é:", o: ["Sempre prejudicial", "Necessário para manter a Terra aquecida", "Causado só pelos carros"], a: 1, x: "Sem ele, a Terra seria muito fria." }] },

{ id: "globalizacao", t: "Globalização e geopolítica", d: "Blocos econômicos, multinacionais e desigualdades", tags: "globalização blocos econômicos mercosul união europeia brics multinacionais meio técnico-científico-informacional",
intro: "Seu celular foi desenhado nos EUA, montado na Ásia e vendido no Brasil. Isso é globalização. Vamos entender esse mundo conectado.",
body: `## O que é globalização
Aumento da **integração** econômica, cultural e tecnológica entre os países, acelerada a partir dos anos 1990 pela internet, pelos transportes e pelo fim da Guerra Fria.
Milton Santos chamou esse momento de **meio técnico-científico-informacional**.

## Características
- **Empresas multinacionais (transnacionais)**: espalham a produção por vários países em busca de mão de obra barata, incentivos fiscais e mercados.
- **Fluxos** rápidos de capital, informação, mercadorias e pessoas.
- **Revolução técnico-científica**: tecnologia e informação como base da economia.

## Blocos econômicos
- **União Europeia**: o mais integrado (moeda única — o euro — e livre circulação de pessoas).
- **Mercosul**: Brasil, Argentina, Uruguai e Paraguai (e outros associados).
- **USMCA (antigo NAFTA)**: EUA, Canadá e México.
- **BRICS**: grupo de economias emergentes (Brasil, Rússia, Índia, China e África do Sul, ampliado recentemente). Não é um bloco econômico formal, mas uma articulação política e econômica.

## Contradições
- Aumento das **desigualdades** entre e dentro dos países.
- **Exclusão digital**.
- Padronização cultural × valorização de identidades locais.
- Questões migratórias e xenofobia.

## Divisão do mundo hoje
Mais usada que "1º/3º mundo": **Norte** (países desenvolvidos) × **Sul** (países em desenvolvimento).

> Dica do Enzola: globalização não é "todo mundo igual e conectado". Ela conecta muito alguns lugares e deixa outros de fora. O ENEM adora essa crítica.`,
resumo: ["Globalização: integração econômica, cultural e tecnológica.", "Multinacionais espalham a produção pelo mundo.", "Blocos: União Europeia, Mercosul, USMCA; BRICS como articulação.", "Contradições: desigualdade, exclusão digital, xenofobia."],
quiz: [
{ q: "Qual bloco tem moeda única e livre circulação de pessoas?", o: ["Mercosul", "União Europeia", "BRICS"], a: 1, x: "A UE usa o euro em boa parte de seus países." },
{ q: "O Brasil faz parte do:", o: ["Mercosul", "USMCA", "União Europeia"], a: 0, x: "É membro fundador do Mercosul." },
{ q: "Uma crítica comum à globalização é que ela:", o: ["Acabou com todas as desigualdades", "Aumenta desigualdades e a exclusão digital", "Isolou os países"], a: 1, x: "Os benefícios são distribuídos de forma desigual." }] },
] };

EST.em.subjects.ing = { n: "Inglês", e: "🇬🇧", c1: "#6366f1", c2: "#3730a3", aulas: [
{ id: "estrategias-leitura", t: "Estratégias de leitura em inglês", d: "Cognatos, skimming, scanning e o comando da questão", tags: "reading strategies cognatos skimming scanning enem inglês interpretação",
intro: "No ENEM, inglês é interpretação de texto. Você não precisa saber todas as palavras — precisa saber ler com estratégia!",
body: `## O formato no ENEM
São 5 questões de inglês (ou espanhol, à sua escolha). Os textos são reais: tirinhas, notícias, poemas, anúncios, letras de música. **As perguntas e alternativas vêm em português.**

## Estratégia 1: leia o comando primeiro
Saber o que a questão quer economiza tempo e direciona sua leitura.

## Estratégia 2: cognatos
Palavras parecidas com o português e de mesmo sentido: *important*, *information*, *problem*, *technology*, *possible*, *family*.

## Estratégia 3: skimming e scanning
- **Skimming**: leitura rápida para pegar a **ideia geral** (título, primeiras frases, imagens).
- **Scanning**: procurar uma **informação específica** (um número, um nome, uma data).

## Estratégia 4: elementos não verbais
Imagens, gráficos, títulos, fonte e data dão muitas pistas.

## Estratégia 5: contexto e inferência
Não sabe uma palavra? Olhe a frase inteira. Muitas vezes dá para deduzir o sentido.

! Exemplo
"The new park attracted thousands of visitors on its first weekend."
Mesmo sem saber *attracted*, o cognato (atraiu) e o contexto (*thousands of visitors*) mostram que o parque foi um sucesso.

## Cuidado com os falsos cognatos
Veja a próxima aula: eles são a pegadinha favorita!

> Dica do Enzola: no ENEM, a alternativa certa costuma ser a que resume a ideia principal do texto, e não um detalhe solto.`,
resumo: ["Perguntas e alternativas do ENEM vêm em português.", "Leia o comando antes do texto.", "Cognatos ajudam; skimming dá a ideia geral, scanning acha detalhes.", "Use imagens, título e contexto para deduzir."],
quiz: [
{ q: "Ler rapidamente um texto para captar a ideia geral é:", o: ["Scanning", "Skimming", "Tradução literal"], a: 1, x: "Skimming é a leitura panorâmica." },
{ q: "Procurar uma data específica no texto é:", o: ["Scanning", "Skimming"], a: 0, x: "Scanning busca informação pontual." },
{ q: "Qual destas é um cognato verdadeiro?", o: ["Pretend", "Information", "Push", "Parents"], a: 1, x: "Information = informação." }] },

{ id: "falsos-cognatos", t: "Falsos cognatos", d: "As palavras que parecem, mas não são", tags: "falsos cognatos false friends actually pretend parents push",
intro: "Algumas palavras inglesas parecem português, mas significam outra coisa. São os \"false friends\" — e o ENEM adora uma pegadinha!",
body: `## Os mais famosos
- **Actually** = na verdade (não "atualmente", que é *currently* / *nowadays*)
- **Pretend** = fingir (não "pretender", que é *intend*)
- **Parents** = pais (não "parentes", que é *relatives*)
- **Push** = empurrar (não "puxar", que é *pull*)
- **College** = faculdade (não "colégio", que é *school*)
- **Library** = biblioteca (não "livraria", que é *bookstore*)
- **Exquisite** = requintado, delicado (não "esquisito", que é *weird*)
- **Lunch** = almoço (não "lanche", que é *snack*)
- **Realize** = perceber (não "realizar", que é *accomplish*)
- **Sensible** = sensato (não "sensível", que é *sensitive*)
- **Assist** = ajudar (não "assistir", que é *watch*)
- **Comprehensive** = abrangente, completo (não "compreensivo", que é *understanding*)
- **Fabric** = tecido (não "fábrica", que é *factory*)
- **Novel** = romance, livro (não "novela", que é *soap opera*)

! Cuidado
"Actually, my parents pretend to be busy."
= "Na verdade, meus pais fingem estar ocupados."

## Como cai no ENEM
Uma alternativa que traduz *actually* como "atualmente" ou *pretend* como "pretender" costuma ser a pegadinha.

> Dica do Enzola: se a tradução "óbvia" deixar a frase sem sentido no contexto, desconfie de falso cognato!`,
resumo: ["Actually = na verdade; pretend = fingir.", "Parents = pais; relatives = parentes.", "Push = empurrar; pull = puxar.", "College = faculdade; library = biblioteca."],
quiz: [
{ q: "'Actually' significa:", o: ["Atualmente", "Na verdade", "Atividade"], a: 1, x: "Atualmente é currently." },
{ q: "'My parents are at home' quer dizer:", o: ["Meus parentes estão em casa", "Meus pais estão em casa"], a: 1, x: "Parents = pais." },
{ q: "'Library' é:", o: ["Livraria", "Biblioteca", "Liberdade"], a: 1, x: "Livraria é bookstore." }] },

{ id: "present-perfect", t: "Present Perfect", d: "have/has + particípio: experiências e ações até agora", tags: "present perfect have has particípio ever never already yet since for",
intro: "\"I have visited\" não é passado simples nem presente. É o Present Perfect, que liga o passado ao agora. Vamos entender!",
body: `## Forma
**have/has + particípio passado**
- I/you/we/they **have** played.
- he/she/it **has** played.
Contrações: I've, she's (has), they've.

## Quando usar
- **Experiências** (sem dizer quando): *I **have been** to Salvador.* (Já estive em Salvador.)
- Ações que **começaram no passado e continuam**: *She **has lived** here **for** ten years.*
- Ações recentes com efeito no presente: *I **have lost** my keys.* (e ainda não achei)

## Palavras-chave
- **ever** (alguma vez) e **never** (nunca)
- **already** (já) e **yet** (ainda / já, em perguntas e negativas)
- **just** (acabou de)
- **for** (por um período: *for two years*) e **since** (desde um ponto: *since 2020*)

## Present Perfect × Simple Past
- *I **have seen** that movie.* → experiência, sem tempo definido.
- *I **saw** that movie **yesterday**.* → tempo definido: Simple Past.
Com *yesterday, last week, ago, in 2010*, use o **Simple Past**.

## Particípios irregulares comuns
go → **gone** · see → **seen** · do → **done** · eat → **eaten** · write → **written** · be → **been**

> Dica do Enzola: se a frase diz exatamente QUANDO aconteceu, é Simple Past. Se o tempo não importa ou continua até agora, é Present Perfect.`,
resumo: ["have/has + particípio.", "Experiências, ações que continuam e ações recentes.", "for = período; since = desde um ponto.", "Tempo definido (yesterday, ago) → Simple Past."],
quiz: [
{ q: "Complete: She ___ lived in Brazil since 2015.", o: ["have", "has", "is", "did"], a: 1, x: "She → has; since indica que continua até agora." },
{ q: "'I have never eaten sushi' significa:", o: ["Eu nunca comi sushi", "Eu não vou comer sushi", "Eu comi sushi ontem"], a: 0, x: "Experiência: nunca comi." },
{ q: "Qual frase está correta?", o: ["I have seen him yesterday.", "I saw him yesterday.", "I have saw him yesterday."], a: 1, x: "Com 'yesterday' usamos o Simple Past." }] },

{ id: "modais", t: "Modal verbs", d: "can, could, must, should, may, might, will, would", tags: "modal verbs can could must should may might would obrigação possibilidade conselho",
intro: "Os modal verbs mudam o tom da frase: poder, dever, talvez, ter que... Eles aparecem muito em textos de opinião e anúncios.",
body: `## Regras gerais
- O verbo depois do modal fica no **infinitivo sem "to"**: *She **can swim**.*
- Não ganham -s na 3ª pessoa: *He **can**.* (nunca "cans")
- Negativa com **not**; pergunta invertendo: *Can you help?*

## Os principais e seus sentidos
- **can**: habilidade ou permissão. *I can speak English.*
- **could**: habilidade no passado, pedido educado ou possibilidade. *Could you help me?*
- **must**: obrigação forte ou dedução. *You must wear a seatbelt.* · *He must be tired.*
- **mustn't**: **proibição**. *You mustn't smoke here.*
- **should**: **conselho**. *You should drink more water.*
- **may / might**: possibilidade (might = menos provável). *It may rain later.*
- **will**: futuro ou promessa. *I will call you.*
- **would**: condicional ou pedido educado. *I would travel if I had money.*

## Atenção: must not × don't have to
- *You **mustn't** do it.* = Você **não pode** fazer (proibido).
- *You **don't have to** do it.* = Você **não precisa** fazer (é opcional).

! Em anúncios e campanhas
"You should recycle. You must not throw trash on the beach."
= conselho + proibição.

> Dica do Enzola: should = conselho de amigo; must = regra de verdade. Ambos falam de "dever", mas com forças diferentes.`,
resumo: ["Modal + verbo sem 'to' e sem -s.", "can = habilidade/permissão; should = conselho.", "must = obrigação; mustn't = proibição.", "may/might = possibilidade; would = condicional ou pedido educado."],
quiz: [
{ q: "Qual modal expressa conselho?", o: ["Must", "Should", "Can", "Will"], a: 1, x: "Should dá conselho ou recomendação." },
{ q: "'You mustn't use your phone here' indica:", o: ["Possibilidade", "Proibição", "Conselho"], a: 1, x: "Mustn't = proibido." },
{ q: "Qual frase está correta?", o: ["She cans dance.", "She can to dance.", "She can dance."], a: 2, x: "Modal + verbo sem to e sem -s." }] },

{ id: "condicionais", t: "Conditionals (if clauses)", d: "Zero, first, second e third conditional", tags: "conditionals if clause zero first second third condicional",
intro: "\"If I had a million dollars...\" As frases com IF falam de condições reais ou imaginárias. Vamos às quatro principais!",
body: `## Zero conditional — verdades gerais
**If + present, present**
*If you heat water to 100 °C, it boils.*

## First conditional — situações reais e prováveis no futuro
**If + present, will + verbo**
*If it rains, I will stay home.* (Se chover, vou ficar em casa.)

## Second conditional — situações imaginárias ou improváveis no presente
**If + past, would + verbo**
*If I had more time, I would learn Japanese.* (Se eu tivesse mais tempo, aprenderia japonês.)
Com o verbo *to be*, usa-se **were** para todas as pessoas: *If I **were** you, I would study.*

## Third conditional — passado que não aconteceu (arrependimentos)
**If + had + particípio, would have + particípio**
*If I had studied, I would have passed.* (Se eu tivesse estudado, teria passado.)

! Comparando
If I win, I will buy a car. → acho possível.
If I won, I would buy a car. → acho improvável (é um sonho).
If I had won, I would have bought a car. → não ganhei (passado).

## Unless
**Unless** = a menos que (if not). *You won't pass unless you study.*

> Dica do Enzola: identifique o tempo verbal da parte com IF. Presente → zero ou first; passado → second; had + particípio → third.`,
resumo: ["Zero: if + present, present (verdades).", "First: if + present, will (futuro provável).", "Second: if + past, would (imaginário).", "Third: if + had + particípio, would have + particípio (passado que não houve)."],
quiz: [
{ q: "'If I were rich, I would travel the world' é:", o: ["First conditional", "Second conditional", "Zero conditional"], a: 1, x: "If + past, would: situação imaginária." },
{ q: "Complete: If it rains tomorrow, we ___ the game.", o: ["would cancel", "will cancel", "cancelled"], a: 1, x: "First conditional: will + verbo." },
{ q: "'Unless' significa:", o: ["A menos que", "Porque", "Portanto"], a: 0, x: "Unless = if not." }] },

{ id: "conectivos-ingles", t: "Linking words", d: "Conectivos em inglês: however, although, therefore...", tags: "linking words connectives however although therefore because despite moreover",
intro: "Os conectivos mostram a lógica do texto em inglês. Entender um \"however\" pode ser a chave da questão inteira!",
body: `## Adição
**and**, **also**, **moreover**, **furthermore**, **in addition** (além disso)

## Contraste / oposição
- **but** (mas), **however** (no entanto), **nevertheless** (contudo)
- **although / though / even though** (embora) + oração
- **despite / in spite of** (apesar de) + substantivo ou verbo com -ing
*Although it was raining, we went out.* = *Despite the rain, we went out.*
- **whereas / while** (enquanto, ao passo que — comparando)

## Causa
**because** (porque) + oração · **because of** (por causa de) + substantivo · **since**, **as** (já que)

## Consequência / conclusão
**so** (então), **therefore**, **thus**, **consequently** (portanto)

## Exemplo e explicação
**for example / for instance**, **such as** (como), **that is** (ou seja)

## Sequência
**first**, **then**, **next**, **finally**, **in conclusion**

! Lendo a virada do texto
"The city has grown a lot. **However**, public transportation has not improved."
O *however* indica que a parte importante vem depois: o problema do transporte.

## Como cai no ENEM
Muitas questões dependem de perceber uma **virada** no texto (however, but, although). A ideia principal costuma estar depois do conectivo de contraste.

> Dica do Enzola: depois de "however" e "but" vem quase sempre o que o autor quer destacar. Leia essa parte com atenção dobrada!`,
resumo: ["Adição: moreover, furthermore, in addition.", "Contraste: however, although, despite, whereas.", "Causa: because, because of; consequência: so, therefore.", "Depois do contraste costuma vir a ideia principal."],
quiz: [
{ q: "'However' significa:", o: ["Portanto", "No entanto", "Além disso"], a: 1, x: "Indica contraste." },
{ q: "Complete: ___ the traffic, we arrived on time.", o: ["Although", "Despite", "Because"], a: 1, x: "Despite + substantivo (the traffic)." },
{ q: "Qual conectivo indica conclusão?", o: ["Therefore", "Although", "Whereas"], a: 0, x: "Therefore = portanto." }] },
] };
