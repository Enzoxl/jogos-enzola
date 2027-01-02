/* Jogos Enzola — As 3 Pistas do Enzola (Minigames): o apresentador dá até três pistas e cada lado tenta adivinhar.
   Contra um robô, em dois no mesmo celular ou online em sala para dois (grupo-base.js).
   Na 1ª pista vale 30, na 2ª vale 20 e na 3ª vale 10. Errou ou passou, o outro lado ouve a próxima pista.
   Banco: [categoria, resposta e outras formas aceitas separadas por |, pista 1 (difícil), pista 2, pista 3 (fácil)]. */
(function () {
  const B = [
    ["Animal", "hipopótamo|hipopotamo pigmeu|enzola", "Meu nome quer dizer cavalo do rio", "Passo o dia dentro da água e saio à noite para comer", "Sou o mascote deste site"],
    ["Animal", "girafa", "Durmo muito pouco por dia", "Minha língua é azulada e bem comprida", "Tenho o pescoço mais longo de todos"],
    ["Animal", "pinguim", "Sou ave, mas minhas asas servem para nadar", "O macho choca o ovo em cima dos pés", "Pareço estar sempre de smoking"],
    ["Animal", "polvo", "Tenho três corações", "Mudo de cor e solto tinta para fugir", "Tenho oito braços"],
    ["Animal", "camaleão", "Cada olho meu olha para um lado", "Pego insetos com a língua", "Mudo de cor"],
    ["Animal", "elefante", "Fico grávida por quase dois anos", "Tenho medo de abelha, e não de rato", "Tenho tromba"],
    ["Animal", "morcego", "Sou mamífero e durmo de um jeito estranho", "Enxergo com os ouvidos no escuro", "Dizem que eu viro vampiro"],
    ["Animal", "tartaruga|jabuti|cágado", "Posso passar dos cem anos", "Nasço na praia e corro para o mar", "Levo a casa nas costas"],
    ["Animal", "coruja", "Giro a cabeça quase toda", "Sou símbolo da sabedoria", "Fico acordada a noite inteira"],
    ["Animal", "canguru", "Não consigo andar para trás direito", "Meu rabo serve de apoio na luta", "Levo o filhote na bolsa"],
    ["Animal", "capivara", "Sou o maior roedor do mundo", "Vivo em bando perto de rios e lagos", "Sou famosa por ser calma com todo bicho"],
    ["Animal", "galo", "Tenho crista e esporas", "Sou mascote de um time de Minas", "Acordo todo mundo de manhã"],
    ["Animal", "tubarão", "Troco de dente a vida inteira", "Meu esqueleto é de cartilagem", "Um filme me deixou com fama de mau no mar"],
    ["Animal", "abelha", "Danço para avisar onde tem comida", "Moro num lugar cheio de hexágonos", "Faço mel"],
    ["Animal", "formiga", "Carrego muito mais que o meu peso", "Ando em fila", "Adoro o açúcar da sua cozinha"],
    ["Animal", "cobra|serpente", "Cheiro com a língua", "Troco de pele", "Não tenho patas e posso ter veneno"],
    ["Animal", "pavão", "Só o macho se exibe desse jeito", "Viro sinônimo de gente vaidosa", "Abro um leque de penas coloridas"],
    ["Animal", "bicho-preguiça|preguiça", "Desço da árvore uma vez por semana", "Tenho algas morando no pelo", "Meu nome é um pecado"],
    ["Comida", "pipoca", "Fui um grão antes de ficar famosa", "Faço barulho na panela", "Sem mim, cinema não tem graça"],
    ["Comida", "brigadeiro", "Tenho o nome de uma patente militar", "Levo leite condensado", "Sou a bolinha de chocolate das festas"],
    ["Comida", "feijoada", "Costumo aparecer na quarta e no sábado", "Vou com couve, farofa e laranja", "Sou feita de feijão preto com carne de porco"],
    ["Comida", "pão de queijo", "Minha massa leva polvilho", "Sou orgulho de Minas Gerais", "Sou uma bolinha quente que combina com café"],
    ["Comida", "pizza", "Uma das minhas versões tem nome de rainha", "Chego em casa numa caixa quadrada", "Sou redonda e cortada em fatias"],
    ["Comida", "sushi", "Levo vinagre no arroz", "Me comem com dois pauzinhos", "Sou japonês e tenho peixe cru"],
    ["Comida", "coxinha", "Tenho formato de gota", "Dizem que se come começando pela ponta ou pela base", "Sou frita e recheada com frango"],
    ["Comida", "açaí", "Venho de uma palmeira da Amazônia", "No Pará me comem com farinha e peixe", "Sou roxo e gelado na tigela"],
    ["Comida", "churrasco", "No Sul eu sou quase uma religião", "Preciso de brasa e sal grosso", "Domingo tem picanha e linguiça"],
    ["Comida", "chocolate", "Os astecas me bebiam amargo", "Venho do cacau", "Viro ovo na Páscoa"],
    ["Comida", "melancia", "Sou quase toda feita de água", "Sou verde por fora", "Sou vermelha por dentro e cheia de sementes"],
    ["Comida", "ovo", "Posso ser pochê", "Tenho clara", "A galinha me bota"],
    ["Comida", "sorvete", "Fico triste no calor, mas é quando mais me querem", "Posso ir na casquinha", "Sou gelado e tenho muitos sabores"],
    ["Comida", "tapioca", "Sou feita de goma", "Não levo farinha de trigo", "Sou a panquequinha branca do Nordeste"],
    ["Comida", "limão", "Evitei uma doença dos marinheiros antigos", "Faço careta aparecer", "Sou verde, azedo e viro caipirinha"],
    ["Objeto", "espelho", "Dizem que me quebrar dá sete anos de azar", "Troco a direita pela esquerda", "Você me usa para se ver"],
    ["Objeto", "guarda-chuva|sombrinha", "Dizem que me abrir dentro de casa dá azar", "Vivo sendo esquecido nos lugares", "Só lembram de mim quando chove"],
    ["Objeto", "relógio", "Já fui de sol e de areia", "Tenho ponteiros", "Mostro as horas"],
    ["Objeto", "tesoura", "Ganho do papel e perco da pedra", "Tenho duas lâminas", "Sirvo para cortar"],
    ["Objeto", "chave", "Sou pequena e abro caminho", "Vivo num chaveiro", "Sem mim você não entra em casa"],
    ["Objeto", "travesseiro|almofada", "Sei de todos os seus pensamentos da noite", "Viro arma em guerra de criança", "Você deita a cabeça em mim"],
    ["Objeto", "geladeira", "Tenho uma luz que ninguém sabe se apaga", "Guardo ímãs na porta", "Deixo a comida fria"],
    ["Objeto", "controle remoto|controle", "Me escondo no sofá", "Já levei muito tapa quando a pilha acabou", "Troco o canal da televisão"],
    ["Objeto", "óculos", "Tenho hastes, mas não sou bandeira", "Fico apoiado no nariz", "Ajudo a enxergar"],
    ["Objeto", "escada", "Dizem que passar embaixo de mim dá azar", "Tenho degraus", "Levo você para cima e para baixo"],
    ["Objeto", "vela", "Diminuo enquanto trabalho", "Tenho pavio", "Você me apaga no aniversário"],
    ["Objeto", "bússola", "Tenho uma agulha, mas não costuro", "Os navegadores não viviam sem mim", "Aponto para o norte"],
    ["Objeto", "violão", "Tenho braço, mas não tenho mão", "Tenho seis cordas", "Sou o rei da roda de música"],
    ["Objeto", "piano", "Tenho martelos por dentro", "Posso ser de cauda", "Tenho teclas brancas e pretas"],
    ["Objeto", "microfone", "Repito o que você diz, só que mais alto", "Vivo na mão do apresentador", "O cantor segura em mim"],
    ["Objeto", "despertador", "Muita gente me odeia e me escolhe todo dia", "Tenho uma função chamada soneca", "Toco de manhã para você acordar"],
    ["Objeto", "mala", "Já viajei mais do que muita gente", "Tenho rodinhas", "Você guarda roupa em mim para viajar"],
    ["Objeto", "escova de dentes|escova", "Devo ser trocada a cada três meses", "Tenho cerdas", "Trabalho com a pasta de dente"],
    ["Objeto", "dado|dados", "Minhas faces opostas somam sete", "Tenho seis lados", "Você me joga nos jogos de tabuleiro"],
    ["Objeto", "garrafa", "Já levei mensagem pelo mar", "Tenho gargalo", "Guardo bebida e tenho tampa"],
    ["Objeto", "sino", "Tenho um badalo", "Fico no alto da igreja", "Faço blém-blém"],
    ["Lugar", "Egito", "Tenho um rio que atravessa o deserto", "Fui terra de Cleópatra", "Tenho pirâmides e múmias"],
    ["Lugar", "Japão", "Sou feito de milhares de ilhas", "Meus trens são famosos por chegar na hora", "Sou a terra dos samurais e dos animes"],
    ["Lugar", "Paris|França", "Sou chamada de cidade luz", "Tenho um museu com uma pirâmide de vidro", "Tenho a Torre Eiffel"],
    ["Lugar", "Rio de Janeiro|Rio", "Já fui capital do país", "Tenho um bondinho famoso", "Tenho o Cristo Redentor"],
    ["Lugar", "Amazônia|floresta amazônica", "Fico em nove países", "Tenho mais espécies que qualquer outro lugar assim", "Sou a maior floresta tropical do mundo"],
    ["Lugar", "Austrália", "Sou país e quase um continente inteiro", "Sydney não é a minha capital", "Sou a terra dos cangurus"],
    ["Lugar", "Lua", "Só doze pessoas já pisaram em mim", "Mexo com as marés", "Apareço cheia, nova, crescente ou minguante"],
    ["Lugar", "Marte", "Meu nome é o de um deus da guerra", "Tenho o maior vulcão do Sistema Solar", "Sou o planeta vermelho"],
    ["Lugar", "escola", "Tenho um sinal que todos esperam", "Tenho recreio", "Você vai lá para estudar"],
    ["Lugar", "praia", "Tenho bandeira que avisa o perigo", "Vendem mate e queijo coalho em mim", "Tenho areia, sol e mar"],
    ["Lugar", "cinema", "Nasci com os irmãos Lumière", "Peço silêncio e celular desligado", "Tenho telão e pipoca"],
    ["Lugar", "hospital", "Funciono a noite inteira", "Tenho emergência", "É onde trabalham médicos e enfermeiros"],
    ["Lugar", "aeroporto", "Tenho esteira, mas não sou academia", "Tenho portão de embarque", "É de onde saem os aviões"],
    ["Lugar", "circo", "Moro numa lona e vivo mudando de cidade", "Tenho picadeiro", "Tenho palhaço e trapezista"],
    ["Lugar", "biblioteca", "Empresto sem cobrar juros", "Peço silêncio", "Sou cheia de livros"],
    ["Lugar", "Brasil", "Tenho seis biomas", "Sou o único da América que fala português", "Tenho cinco estrelas no futebol"],
    ["Lugar", "Fernando de Noronha|Noronha", "Limito o número de visitantes", "Golfinhos moram numa das minhas baías", "Sou um arquipélago famoso de Pernambuco"],
    ["Profissão", "bombeiro", "Meu trabalho tem escada e sirene", "Também tiro gato de árvore", "Apago incêndios"],
    ["Profissão", "astronauta", "Treino dentro de uma piscina", "Meu banheiro é bem complicado", "Trabalho no espaço"],
    ["Profissão", "dentista", "Muita gente tem medo da minha cadeira", "Uso motorzinho", "Cuido dos seus dentes"],
    ["Profissão", "carteiro", "Cachorro não costuma gostar de mim", "Ando o dia inteiro de porta em porta", "Entrego cartas"],
    ["Profissão", "padeiro", "Começo a trabalhar de madrugada", "Vivo cheio de farinha", "Faço o pãozinho francês"],
    ["Profissão", "professor|professora", "Levo trabalho para casa", "Peço silêncio várias vezes por dia", "Dou aula"],
    ["Profissão", "árbitro|juiz|juiz de futebol", "Sou sempre xingado, mesmo quando acerto", "Trabalho com dois cartões", "Apito o jogo"],
    ["Profissão", "mágico", "Nunca conto como faço", "Uso cartola", "Tiro coelho de onde não tem"],
    ["Profissão", "detetive", "Sigo pistas, assim como você", "Uso lupa nos desenhos", "Sherlock Holmes é o mais famoso"],
    ["Esporte", "futebol", "Nasci na Inglaterra com regras escritas num bar", "Tenho impedimento", "São onze contra onze e uma bola"],
    ["Esporte", "vôlei", "Nasci com o nome de mintonette", "Tenho líbero", "São seis de cada lado e uma rede no meio"],
    ["Esporte", "xadrez", "Tenho roque, mas não tenho guitarra", "Tenho torres, bispos e cavalos", "Acabo com um xeque-mate"],
    ["Esporte", "natação", "Tenho um estilo chamado borboleta", "Uso touca e óculos", "Acontece dentro da piscina"],
    ["Esporte", "capoeira", "Nasci com os africanos escravizados no Brasil", "Tenho berimbau", "Sou luta, dança e jogo de roda"],
    ["Esporte", "surfe|surf", "Dependo da lua e do vento", "Gabriel Medina é craque em mim", "Preciso de prancha e de onda"],
    ["Esporte", "boxe", "Tenho rounds", "Tenho ringue", "Uso luvas para dar socos"],
    ["Esporte", "basquete", "Nasci com cestos de pêssego", "Tenho lance livre e bola de três", "Enterro é jogada bonita em mim"],
    ["Esporte", "maratona", "Homenageio um soldado grego", "Tenho pouco mais de 42 quilômetros", "Sou uma corrida bem comprida"],
    ["Data", "Natal", "No Brasil eu caio no verão", "Tenho peru, rabanada e amigo secreto", "Papai Noel aparece"],
    ["Data", "Carnaval", "Minha data muda todo ano", "Acabo numa quarta-feira de cinzas", "Tenho blocos, fantasia e escola de samba"],
    ["Data", "Páscoa", "Dependo da lua cheia para ter data", "Venho depois da Quaresma", "Tenho coelho e ovo de chocolate"],
    ["Data", "festa junina|são joão", "Tenho casamento de mentira", "Tenho correio elegante e pescaria", "Tenho quadrilha, fogueira e milho"],
    ["Data", "aniversário", "Todo mundo tem um por ano", "Sempre cantam a mesma música", "Você sopra velinhas"],
    ["Data", "Réveillon|ano novo|virada do ano", "Muita gente usa branco em mim", "Pulam sete ondas", "Conto de dez até zero e tem fogos"],
    ["Natureza", "arco-íris", "Apareço quando sol e chuva se encontram", "Dizem que tenho um pote de ouro", "Tenho sete cores"],
    ["Natureza", "vulcão", "Posso dormir por séculos", "Tenho cratera", "Solto lava"],
    ["Natureza", "raio|relâmpago", "Sou mais quente que a superfície do Sol", "Chego antes do meu próprio barulho", "Apareço na tempestade"],
    ["Natureza", "sol", "Minha luz leva oito minutos para chegar", "Sou uma estrela", "Nasço de manhã e me ponho à tarde"],
    ["Natureza", "neve", "Cada floco meu é diferente", "Sou rara no Brasil", "Sirvo para fazer boneco"],
    ["Natureza", "cachoeira|cascata|queda d'água", "Sou um rio que perdeu o chão", "Gero energia nas usinas", "Tenho banho gelado e pedras"],
    ["Natureza", "cacto", "Guardo água onde quase não chove", "Sou comum na Caatinga", "Sou verde e cheio de espinhos"],
    ["Natureza", "girassol", "Van Gogh me pintou várias vezes", "Dou óleo para a cozinha", "Sou a flor que segue o sol"],
    ["Corpo", "coração", "Trabalho sem férias a vida inteira", "Bato cerca de cem mil vezes por dia", "Dizem que é onde mora o amor"],
    ["Corpo", "cérebro", "Gasto muita energia, mesmo parado", "Tenho dois hemisférios", "Fico dentro da cabeça e penso"],
    ["Corpo", "pele", "Sou o maior órgão do corpo", "Me renovo mais ou menos todo mês", "Sofro com o sol sem protetor"],
    ["Corpo", "nariz", "Sou feito de cartilagem", "O do Pinóquio denuncia", "Sinto cheiros"],
    ["Corpo", "umbigo", "Sou a sua primeira cicatriz", "Fico no meio da barriga", "Quem só pensa em si olha muito para mim"],
    ["Corpo", "joelho", "Dobro o tempo todo", "Fico ralado na infância", "Fico no meio da perna"],
    ["Transporte", "bicicleta", "Não gasto combustível", "Aprender comigo ninguém esquece", "Tenho dois pedais"],
    ["Transporte", "submarino", "Tenho periscópio", "Os Beatles cantaram um amarelo", "Ando embaixo da água"],
    ["Transporte", "helicóptero", "Consigo ficar parado no ar", "Não preciso de pista", "Tenho uma hélice grande em cima"],
    ["Transporte", "metrô", "Tenho linhas coloridas", "Fujo do trânsito", "Ando embaixo da terra"],
    ["Transporte", "foguete", "Conto de trás para a frente antes de sair", "Solto partes de mim no caminho", "Vou para o espaço"],
    ["Transporte", "caminhão", "Às vezes levo frases engraçadas atrás", "Passo dias na estrada", "Levo carga pesada"],
    ["Objeto", "bola", "Cada esporte tem a sua", "Vivo levando chute", "Sou redonda"],
    ["Objeto", "cadeira", "Tenho pés, mas não ando", "Falto uma quando a música para", "Você se senta em mim"],
    ["Objeto", "ventilador", "No verão ninguém me divide", "Faço voz de robô com criança", "Giro para fazer vento"],
    ["Objeto", "dinheiro", "Tenho animais de um lado", "Dizem que não trago felicidade", "Sirvo para pagar"],
    ["Objeto", "livro", "Tenho orelha, mas não escuto", "Tenho capa, mas não voo", "Você me lê"],
    ["Objeto", "celular|telefone", "Você deve estar me vendo agora", "Sofro quando caio de tela", "Faço ligação e tiro foto"],
    ["Personagem", "saci|saci-pererê", "Ando em redemoinho", "Faço trança na crina do cavalo", "Tenho uma perna só e gorro vermelho"],
    ["Personagem", "curupira", "Protejo a floresta", "Confundo os caçadores", "Tenho os pés virados para trás"],
    ["Personagem", "sereia|iara", "Meu canto é perigoso", "Encanto pescadores", "Sou metade mulher e metade peixe"],
    ["Personagem", "vampiro|drácula", "Não gosto de alho", "Não apareço no espelho", "Durmo em caixão e bebo sangue"],
    ["Personagem", "cinderela|gata borralheira", "Meu transporte virou abóbora", "Tinha hora para voltar", "Perdi um sapatinho de cristal"],
    ["Personagem", "chapeuzinho vermelho", "Levei doces pela floresta", "Estranhei os olhos e os dentes da minha avó", "Encontrei um lobo mau"],
    ["Personagem", "papai noel", "Trabalho uma noite por ano", "Tenho renas", "Entrego presentes"],
    ["Personagem", "lobisomem", "Dizem que sou o sétimo filho", "Apareço na lua cheia", "Viro lobo"],
  ];
  const VAL = [30, 20, 10], RIV = [["pato", "Pato", "Distraído"], ["vaca", "Vaca esperta", "Esperta"], ["tigre", "Tigre", "Sabe tudo"]], PB = [[.05, .22, .5], [.14, .4, .7], [.28, .58, .85]], MUL = [1, 1.25, 1.6], NP = 8, TEMPO = 25;
  let G = null, raiz = null, tela = "menu", T = [], tick = 0; const cfg = () => ({ m: "bot", nv: 0, ...(lsGet("pst-cfg") || {}) }), depois = (f, ms) => { const g = G; T.push(setTimeout(() => { if (G === g && raiz) f() }, ms)) }, limpa = () => { T.forEach(clearTimeout); T = []; clearInterval(tick) };
  const dist = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t } } return d[b.length] };
  const art = t => TJ.limpa(t).replace(/^(o|a|os|as|um|uma)\s+/, "").replace(/ /g, ""), certa = (t, r) => { const a = art(t); return !!a && r.split("|").some(k => { const b = art(k); return a === b || a === b + "s" || b === a + "s" || b.length >= 6 && dist(a, b) <= 1 }) }, nomeDe = l => G.m === "dois" ? l ? "Jogador 2" : "Jogador 1" : G.m === "on" ? l ? G.ami : "Você" : l ? TJ.nome(RIV[G.nv][0]) : "Você";
  /* 8 palavras que a pessoa ainda não viu, no máximo 2 por categoria */
  function escolhe() {
    const k = "pst-v:" + (user ? user.id : "x"); let v = (lsGet(k) || []).filter(i => i < B.length); if (B.length - v.length < NP) v = v.slice(-20); const L = []; const cats = {}; for (const i of TJ.mistura(B.map((_, i) => i).filter(i => !v.includes(i)))) { if ((cats[B[i][0]] || 0) >= 2) continue; cats[B[i][0]] = (cats[B[i][0]] || 0) + 1; L.push(i); if (L.length === NP) break } lsSet(k, [...v, ...L]); return L
  }
  function nova() {
    limpa(); const c = cfg(), L = escolhe(); if (c.m === "bot") AK.start("pistas");
    G = { m: c.m, nv: c.nv, L, i: -1, pt: [0, 0], ac: 0, pri: 0 }; tela = "jogo"; TJ.abre(); TJ.prepara(["pop", "tambor", "palmas", "ah", "relogio", "j-ok", "j-vitoria", "j-falhou", "recusa", "sino"]); palavra()
  }
  function palavra() { limpa(); G.i++; if (G.i >= G.L.length) return termina(); G.w = B[G.L[G.i]]; G.p = 0; G.lado = G.i % 2; G.st = "abre"; G.hist = []; pinta(); TJ.fx("sino", .5); depois(vez, 1500) }
  function vez() { G.st = "vez"; G.msg = ""; G.resp = ""; pinta(); TJ.fx("pop", .6); if (lsGet("pst-voz") !== 0) TJ.fala(G.w[2 + G.p], 1); if (G.m === "bot" && G.lado) { depois(() => { const ok = Math.random() < PB[G.nv][G.p]; ok ? acertou(G.w[1].split("|")[0]) : errou(["Não sei…", "Hmm, passo.", "Tá difícil!", "Nem ideia."][Math.random() * 4 | 0], 1) }, 3200 + Math.random() * 2200); return } G.t = TEMPO; clearInterval(tick); tick = setInterval(() => { if (document.hidden || $("#modal").innerHTML) return; G.t--; const e = raiz && raiz.querySelector(".pst-tm"); if (e) { e.style.setProperty("--p", G.t / TEMPO); e.querySelector("b").textContent = G.t; e.classList.toggle("fim", G.t <= 5) } if (G.t <= 5 && G.t > 0) TJ.fx("clic", .5); if (G.t <= 0) errou("O tempo acabou", 1) }, 1000) }
  function acertou(t) { limpa(); TJ.calado(); const l = G.lado, v = VAL[G.p]; G.pt[l] += v; G.st = "certo"; G.resp = t; if (!l && G.m === "bot") { G.ac++; AK.add("ac"); AK.max("acp", G.ac); if (!G.p) { AK.add("pri"); AK.max("prip", ++G.pri) } } TJ.fx("j-ok", .8); TJ.fx("palmas", .5); AK.vib(20); pinta(); depois(palavra, 2600) }
  function errou(t, passou) { limpa(); TJ.calado(); G.st = "errado"; G.resp = t; G.hist.push([G.lado, t]); TJ.fx(passou ? "ah" : "recusa", .6); pinta(); depois(() => { if (G.p < 2) { G.p++; G.lado = 1 - G.lado; vez() } else { G.st = "nada"; pinta(); depois(palavra, 2800) } }, 1500) }
  function manda(t) { if (G && G.m === "on") return mandaOn(t); if (!G || G.st !== "vez" || G.m === "bot" && G.lado) return; t = t.trim(); if (!t) return; certa(t, G.w[1]) ? acertou(G.w[1].split("|")[0]) : errou(t) }
  /* ---------- online: uma sala para dois. Quem é líder cuida do relógio e confere as respostas; os dois desenham o mesmo estado ---------- */
  let S = null, err = ""; const DUR = { abre: 1900, vez: TEMPO * 1000, errado: 1700, certo: 2700, nada: 2900 }, NOME = "As 3 Pistas do Enzola";
  const pub = (x, ms) => { const st = S.st; S.R.pub({ ...st, ...x, n: st.n + 1, ate: ms ? Date.now() + ms : null }) }, falta = () => S.st && S.st.quem && S.st.quem.find(id => !S.R.players.some(p => p.id === id));
  function comeca() { if (!S || !S.R.host || S.R.players.length < 2) return; const a = S.st && S.st.quem, q = S.R.players.slice(0, 2).map(p => p.id), ini = a && a.join() === q.join() ? 1 - (S.st.ini || 0) : Math.random() * 2 | 0; S.R.pub({ j: Math.random().toString(36).slice(2, 9), n: 1, st: "abre", L: escolhe(), i: 0, p: 0, ini, vez: ini, pt: [0, 0], ac: [0, 0], quem: q, nomes: Object.fromEntries(S.R.players.map(p => [p.id, p.n])), resp: "", ate: Date.now() + DUR.abre }) }
  function avanca() {   // só o líder: o tempo desta parte acabou
    const s = S.st; if (s.st === "abre") return pub({ st: "vez" }, DUR.vez); if (s.st === "vez") return erra("O tempo acabou");
    if (s.st === "errado") return s.p < 2 ? pub({ st: "vez", p: s.p + 1, vez: 1 - s.vez, resp: "" }, DUR.vez) : pub({ st: "nada" }, DUR.nada);
    if (s.i + 1 >= s.L.length) return pub({ st: "fim" }); pub({ st: "abre", i: s.i + 1, p: 0, vez: (s.ini + s.i + 1) % 2, resp: "" }, DUR.abre)
  }
  const erra = t => pub({ st: "errado", resp: String(t).slice(0, 40) }, DUR.errado);
  function julga(p, de) { const s = S.st; if (!S.R.host || !s) return; if (p.k === "dnv") { if (s.st === "fim" && p.j === s.j && s.quem.includes(de)) comeca(); return } if (p.k !== "r" || s.st !== "vez" || p.n !== s.n || s.quem[s.vez] !== de) return; if (p.x) return erra("Passou"); const t = String(p.t || "").trim().slice(0, 40); if (!t) return; if (!certa(t, B[s.L[s.i]][1])) return erra(t); const pt = [...s.pt], ac = [...s.ac]; pt[s.vez] += VAL[s.p]; ac[s.vez]++; pub({ st: "certo", pt, ac, resp: t }, DUR.certo) }
  function evento(p) { if (S.R.host) julga(p, user.id); else S.R.send("ev", p) }
  function mandaOn(t, x) { if (!S || !S.st || S.st.st !== "vez" || G.lado || S.foi === S.st.n || falta()) return; t = (t || "").trim(); if (!t && !x) return; S.foi = S.st.n; evento({ k: "r", n: S.st.n, t, x }); if (!S.R.host) { const b = raiz.querySelector(".pst-f"); if (b) b.classList.add("foi") } }
  function estado(s) {
    const v = S.st; S.st = s; if (!s || s.st === "sala") { S.falta = null; G = null; S.res = null; return pinta() } if (v && v.j === s.j && v.n === s.n) return; const eu = s.quem.indexOf(user.id), m = Math.max(0, eu), novo = !v || v.j !== s.j, mudou = !novo && v.n !== s.n;
    if (novo) { S.res = null; S.pri = 0; TJ.prepara(["pop", "palmas", "ah", "j-ok", "j-vitoria", "j-falhou", "recusa", "sino"]); if (eu >= 0) { AK.start("pistas"); const k = "pst-v:" + user.id, a = lsGet(k) || []; lsSet(k, [...a, ...s.L.filter(i => !a.includes(i))].slice(-B.length)) } }
    G = { m: "on", L: s.L, i: s.i, w: B[s.L[s.i]], p: s.p, st: s.st, lado: s.vez === m ? 0 : 1, pt: [s.pt[m], s.pt[1 - m]], resp: s.resp, t: TEMPO, ami: s.nomes[s.quem[1 - m]] || "Amigo", ver: eu < 0 };
    if (s.st === "abre") TJ.fx("sino", .5); else if (s.st === "vez") { TJ.fx("pop", .6); if (!G.lado) AK.vib(25); if (lsGet("pst-voz") !== 0) TJ.fala(G.w[2 + s.p], 1) } else if (s.st === "certo") { TJ.calado(); TJ.fx(G.lado ? "ah" : "j-ok", .8); if (!G.lado) { TJ.fx("palmas", .5); if (mudou && eu >= 0) { AK.add("ac"); AK.max("acp", s.ac[m]); if (!s.p) { AK.add("pri"); AK.max("prip", ++S.pri) } } } } else if (s.st === "errado") { TJ.calado(); TJ.fx(/^(O tempo acabou|Passou)$/.test(s.resp) ? "ah" : "recusa", .6) }
    if (s.st === "fim" && eu >= 0 && !S.res) { const g = G.pt[0] > G.pt[1], ja = lsGet("pst-pago") === s.j; lsSet("pst-pago", s.j); if (!ja) { AK.add("fim"); if (g) AK.add("vit") } const k = Math.round((G.pt[0] + (g ? 50 : 0)) * 1.25); S.res = AK.end("pistas", k, { src: "pistas", coins: ja ? 0 : Math.min(30, Math.round(k / 9)) }); TJ.fx(g ? "j-vitoria" : "j-falhou", .7); if (g && typeof confetti === "function" && !mgReduce()) confetti() } G.r = S.res; pinta()
  }
  function relogio() {
    if (!S || !raiz) return; if (S.R.players.findIndex(p => p.id === user.id) >= 2 && Date.now() - S.at > 2500) { S.R.leave(); return S.erro("Essa sala já tem 2 pessoas.") } const s = S.st; if (!s || !s.quem || s.st === "fim") return; const f = falta() || null; if (f !== S.falta) { S.falta = f; if (!f && S.R.host && S.resta) { const r = S.resta; S.resta = 0; S.R.pub({ ...s, ate: Date.now() + r }) } else if (f) S.resta = Math.max(1500, (s.ate || 0) - Date.now()); return pinta() }
    if (f || !s.ate) return; const r = Math.max(0, Math.ceil((s.ate - Date.now()) / 1000)), e = raiz.querySelector(".pst-tm"); if (e && s.st === "vez") { e.style.setProperty("--p", Math.min(1, r / TEMPO)); const b = e.querySelector("b"); if (b.textContent !== String(r)) { b.textContent = r; if (r <= 5 && r > 0 && !G.lado) TJ.fx("clic", .5) } e.classList.toggle("fim", r <= 5) } if (S.R.host && Date.now() >= s.ate) avanca()
  }
  const sai = () => { clearInterval(tick); if (S && S.R) S.R.leave(); S = null };
  function entra(code) {
    limpa(); sai(); const c = code || MG_CODE(), g = MZ.sala("pistas"), velho = g && g.c === c && g.v; G = null; tela = "jogo"; err = ""; raiz.innerHTML = ""; TJ.abre(); const E = S = { st: null, falta: null, R: null, at: Date.now() }, vale = () => S === E && raiz;
    const erro = t => { if (S !== E) return; sai(); G = null; tela = "menu"; err = t; if (raiz) menu() };
    S.erro = erro; const R = S.R = GR.grupo("pistas", c, { max: 2, onPlayers: () => { if (!vale()) return; if (!S.st || S.st.st === "sala") pinta(); else relogio() }, onState: s => { if (!vale()) return; MZ.poeSala("pistas", c, s.st === "fim" || s.st === "sala" ? null : s); estado(s) }, onEv: (p, de) => { if (vale()) julga(p, de) },
      onLider: () => { if (!vale()) return; if (!S.st && velho && velho.quem) R.pub({ ...velho, n: velho.n + 1, ate: velho.ate ? Date.now() + 9000 : null }); else if (S.st && S.st.ate) R.pub({ ...S.st, n: S.st.n + (S.st.st === "vez" ? 0 : 1), ate: Math.max(S.st.ate, Date.now() + 1500) }) },
      onError: () => erro("Não consegui entrar na sala. Confira o código ou tente de novo."), onFull: () => { R.leave(); erro("Essa sala já tem 2 pessoas.") } });
    if (!velho) MZ.poeSala("pistas", c, null); tick = setInterval(relogio, 200); pinta()
  }
  const barra = () => mgRoomBar(S.R, NOME, 'data-pst="sair"');
  function saguao() { const R = S.R, n = R.players.length; raiz.innerHTML = `<div class="ar-game tj tj-pistas grp">${barra()}<section class="msa-c msa-sl pst-sl"><div class="tj-capa" style="background-image:url(capas/pistas.webp)"></div><h3>Sala ${esc(R.code)}</h3>${GR.gente(R)}${n < 2 ? `<p>${R.ok ? "Mande o código ou convide um amigo. A partida é de dois." : "Entrando na sala…"}</p>` : R.host ? `<button class="btn msa-go" data-pst="comeca">Começar</button>` : `<p>Quem criou a sala começa a partida.</p>`}</section></div>${R.ok ? GR.reacoes(R) : ""}` }

  function termina() { G.st = "fim"; const v = G.pt[0] > G.pt[1]; if (G.m === "bot") { const s = Math.round((G.pt[0] + (v ? 50 : 0)) * MUL[G.nv]); AK.add("fim"); if (v) { AK.add("vit"); if (G.nv) AK.add("vmed"); if (G.nv === 2) AK.add("vdif") } G.r = AK.end("pistas", s, { src: "pistas", coins: Math.min(30, Math.round(s / 9)) }) } TJ.fx(v || G.m === "dois" ? "j-vitoria" : "j-falhou", .7); if ((v || G.m === "dois") && typeof confetti === "function" && !mgReduce()) confetti(); pinta() }
  const lugar = l => `<div class="pst-lg${G.lado === l && G.st !== "abre" && G.st !== "fim" ? " vez" : ""}">${G.m === "on" ? `<span class="av pst-aw">${avatar(((S.R.players.find(p => l ? p.id !== user.id : p.id === user.id)) || {}).a)}</span>` : l && G.m === "bot" ? `<img src="${TJ.foto(RIV[G.nv][0])}" alt="">` : `<img src="${l ? TJ.foto("gato") : TJ.euFoto()}" alt="">`}<b>${esc(nomeDe(l).split(" ")[0] === "Jogador" ? nomeDe(l) : nomeDe(l).split(" ")[0])}</b><strong>${G.pt[l]}</strong></div>`;
  function pinta() {
    if (!raiz) return; if (tela === "menu") return menu(); const on = tela === "jogo" && S; if (on && !G) return saguao(); const aus = on && S.falta, velho = raiz.querySelector("#pst-i"), txt = on && velho && velho.dataset.n === String(S.st.n) ? velho.value : ""; const w = G.w, r = w[1].split("|")[0], min = G.st === "vez" && !aus && !(G.m !== "dois" && G.lado), rev = G.st === "certo" || G.st === "nada";
    const h = `<div class="pst-pc"><div class="pst-pl">${lugar(0)}<span class="pst-n">${Math.min(NP, G.i + 1)} de ${NP}</span>${lugar(1)}</div><div class="pst-ho"><img src="loja/h-cavalheiro.webp" alt="Enzola apresentador"><div class="pst-fa"><em>${esc(w[0])}</em>${G.st === "abre" ? `<p>Prepare-se. Quem começa ${G.lado ? `é ${esc(nomeDe(1))}` : G.m === "dois" ? "é o Jogador 1" : "é você"}!</p>` : rev ? `<p class="re">${esc(r[0].toUpperCase() + r.slice(1))}</p>` : `<p>${esc(w[2 + G.p])}.</p>`}</div></div></div>
      <ol class="pst-ps">${[0, 1, 2].map(i => { const on = G.st !== "abre" && (i <= G.p || rev); return `<li class="${on ? "on" : ""}${i === G.p && !rev && G.st !== "abre" ? " at" : ""}"><span>${VAL[i]}</span><p>${on ? esc(w[2 + i]) : `Pista ${i + 1}`}</p></li>` }).join("")}</ol>
      <div class="pst-ac">${min ? `<div class="pst-tm" style="--p:${(G.t || TEMPO) / TEMPO}"><b>${G.t || TEMPO}</b></div><form class="pst-f"><label for="pst-i">${G.m === "dois" ? `${nomeDe(G.lado)}, o que é?` : "O que é?"}</label><div><input id="pst-i"${on ? ` data-n="${S.st.n}" value="${esc(txt)}"` : ""} autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="40" enterkeyhint="done" placeholder="Sua resposta"><button class="btn">Responder</button></div><button type="button" class="link" data-pst="passa">Passar</button></form>` : `${on && G.st === "vez" && !aus ? `<div class="pst-tm"><b>${TEMPO}</b></div>` : ""}<p class="pst-av ${aus ? "" : G.st}">${aus ? `${esc(S.st.nomes[aus] || "Seu amigo")} saiu. A partida espera a volta.` : G.st === "certo" ? `${esc(nomeDe(G.lado))} acertou! +${VAL[G.p]}` : G.st === "errado" ? `“${esc(G.resp)}”` : G.st === "nada" ? "Ninguém acertou. A resposta está aí em cima." : G.st === "vez" ? `${esc(nomeDe(1))} está pensando…` : "&nbsp;"}</p>`}</div>
      ${G.st === "fim" && (!on || G.r) ? G.m !== "dois" ? TJ.fim(G.r, { t: G.pt[0] > G.pt[1] ? "Você venceu!" : G.pt[0] === G.pt[1] ? "Empate!" : `${esc(nomeDe(1))} venceu`, sub: `${G.pt[0]} a ${G.pt[1]}`, again: 'data-pst="nova"' }) : `<div class="ar-ov mg-ov tj-fim"><div class="ak-over festa"><h3>${G.pt[0] === G.pt[1] ? "Empate!" : `${nomeDe(G.pt[0] > G.pt[1] ? 0 : 1)} venceu!`}</h3><p class="ak-nx">${G.pt[0]} a ${G.pt[1]}</p><div class="cg-menu-a"><button class="btn" data-pst="nova">Jogar de novo</button><button class="btn ghost" data-pst="menu">Voltar</button></div></div></div>` : ""}`;
    const q = raiz.querySelector(".pst"); if (q) q.innerHTML = h; else if (on) raiz.innerHTML = `<div class="ar-game tj tj-pistas grp">${barra()}<div class="pst">${h}</div></div>${GR.reacoes(S.R)}`; else raiz.innerHTML = TJ.moldura("pistas", "As 3 Pistas do Enzola", `<div class="pst">${h}</div>`, `<button class="iconbtn" data-pst="voz" aria-pressed="${lsGet("pst-voz") !== 0}" aria-label="Ler as pistas em voz alta">${ic(lsGet("pst-voz") !== 0 ? "music" : "mute")}</button><button class="iconbtn" data-pst="menu" aria-label="Sair da partida">${ic("x")}</button>`); if (min) { const i = raiz.querySelector("#pst-i"); if (i) { i.focus({ preventScroll: true }); i.selectionStart = i.selectionEnd = i.value.length } }
  }
  function online() { const s = MZ.sala("pistas"); return `<div class="pst-onl">${s ? `<button class="msa-ct" data-pst="volta"><span><b>Voltar para a sala ${esc(s.c)}</b><small>A partida ficou guardada</small></span></button>` : ""}<button class="btn tj-go" data-mg-create="pistas">Criar sala</button><form class="msa-cod" data-mg-join="pistas"><input maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código da sala" aria-label="Código da sala"><button class="btn ghost" type="submit">Entrar</button></form>${err ? `<p class="dg-err" role="alert">${esc(err)}</p>` : ""}</div>` }
  function menu() { const c = cfg(); raiz.innerHTML = TJ.entrada({ id: "pistas", tit: "As 3 Pistas do Enzola", txt: "Adivinhe com o mínimo de pistas. Na primeira vale 30, na segunda 20 e na terceira 10.", corpo: `${TJ.escolha("Jogo", "data-pst-m", [["on", "Contra um amigo", "Sala online"], ["bot", "Contra um robô", "3 níveis"], ["dois", "2 aqui", "No mesmo celular"]], c.m)}${c.m === "bot" ? MZ.rivais("data-pst-nv", RIV.map(r => [TJ.foto(r[0]), r[1], r[2]]), c.nv) : c.m === "on" ? online() : `<p class="msa-nt">Passem o celular de mão em mão. Não vale recorde.</p>`}`, botao: c.m === "on" ? "" : 'data-pst="nova"' }) }
  function mount(x) { sai(); raiz = x; tela = "menu"; G = null; AK.carrega(); if (window.mgPending && window.mgPending.game === "pistas") { const c = window.mgPending.code; window.mgPending = null; lsSet("pst-cfg", { ...cfg(), m: "on" }); return entra(c) } menu() }
  document.addEventListener("submit", e => { if (raiz && e.target.classList.contains("pst-f")) { e.preventDefault(); manda(e.target.querySelector("input").value) } else if (raiz && e.target.matches("[data-mg-join='pistas']")) { e.preventDefault(); const c = MZ.codigo(e.target); if (!c) { err = "O código tem 5 letras ou números."; return menu() } entra(c) } });
  document.addEventListener("click", e => { if (!raiz) return; if (e.target.closest("[data-mg-create='pistas']")) return entra(); let b = e.target.closest("[data-pst-m],[data-pst-nv]"); if (b) { err = ""; lsSet("pst-cfg", { ...cfg(), ...(b.dataset.pstM ? { m: b.dataset.pstM } : { nv: +b.dataset.pstNv }) }); return menu() } if (!(b = e.target.closest("[data-pst]"))) return; const a = b.dataset.pst; if (a === "nova") S ? S.st && evento({ k: "dnv", j: S.st.j }) : nova(); else if (a === "volta") { const s = MZ.sala("pistas"); s ? entra(s.c) : menu() } else if (a === "comeca") comeca(); else if (a === "sair") { MZ.poeSala("pistas", null); sai(); G = null; TJ.calado(); tela = "menu"; AK.sair(); menu() } else if (a === "menu") { limpa(); TJ.calado(); tela = "menu"; AK.sair(); menu() } else if (a === "passa" && G.st === "vez") S ? mandaOn("", 1) : errou("Passou", 1); else if (a === "voz") { const on = lsGet("pst-voz") !== 0; lsSet("pst-voz", on ? 0 : 1); if (on) TJ.calado(); b.setAttribute("aria-pressed", !on); b.innerHTML = ic(on ? "mute" : "music") } });
  AR_EXT.pistas = { mount, stop() { limpa(); sai(); TJ.fecha(); raiz = null; G = null }, get dbg() { return { G, B, S, certa, manda } } };
})();
