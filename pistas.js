/* Jogos Enzola — As 3 Pistas do Enzola (Minigames): o apresentador dá até três pistas e cada lado tenta adivinhar.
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
  const art = t => TJ.limpa(t).replace(/^(o|a|os|as|um|uma)\s+/, "").replace(/ /g, ""), certa = (t, r) => { const a = art(t); return !!a && r.split("|").some(k => { const b = art(k); return a === b || a === b + "s" || b === a + "s" || b.length >= 6 && dist(a, b) <= 1 }) }, nomeDe = l => G.m === "dois" ? l ? "Jogador 2" : "Jogador 1" : l ? TJ.nome(RIV[G.nv][0]) : "Você";
  function nova() {
    limpa(); const c = cfg(); if (c.m === "bot") AK.start("pistas"); const k = "pst-v:" + (user ? user.id : "x"); let v = (lsGet(k) || []).filter(i => i < B.length); if (B.length - v.length < NP) v = v.slice(-20); const L = []; const cats = {}; for (const i of TJ.mistura(B.map((_, i) => i).filter(i => !v.includes(i)))) { if ((cats[B[i][0]] || 0) >= 2) continue; cats[B[i][0]] = (cats[B[i][0]] || 0) + 1; L.push(i); if (L.length === NP) break } lsSet(k, [...v, ...L]);
    G = { m: c.m, nv: c.nv, L, i: -1, pt: [0, 0], ac: 0, pri: 0 }; tela = "jogo"; TJ.abre(); TJ.prepara(["pop", "tambor", "palmas", "ah", "relogio", "j-ok", "j-vitoria", "j-falhou", "recusa", "sino"]); palavra()
  }
  function palavra() { limpa(); G.i++; if (G.i >= G.L.length) return termina(); G.w = B[G.L[G.i]]; G.p = 0; G.lado = G.i % 2; G.st = "abre"; G.hist = []; pinta(); TJ.fx("sino", .5); depois(vez, 1500) }
  function vez() { G.st = "vez"; G.msg = ""; G.resp = ""; pinta(); TJ.fx("pop", .6); if (lsGet("pst-voz") !== 0) TJ.fala(G.w[2 + G.p], 1); if (G.m === "bot" && G.lado) { depois(() => { const ok = Math.random() < PB[G.nv][G.p]; ok ? acertou(G.w[1].split("|")[0]) : errou(["Não sei…", "Hmm, passo.", "Tá difícil!", "Nem ideia."][Math.random() * 4 | 0], 1) }, 3200 + Math.random() * 2200); return } G.t = TEMPO; clearInterval(tick); tick = setInterval(() => { if (document.hidden || $("#modal").innerHTML) return; G.t--; const e = raiz && raiz.querySelector(".pst-tm"); if (e) { e.style.setProperty("--p", G.t / TEMPO); e.querySelector("b").textContent = G.t; e.classList.toggle("fim", G.t <= 5) } if (G.t <= 5 && G.t > 0) TJ.fx("clic", .5); if (G.t <= 0) errou("O tempo acabou", 1) }, 1000) }
  function acertou(t) { limpa(); TJ.calado(); const l = G.lado, v = VAL[G.p]; G.pt[l] += v; G.st = "certo"; G.resp = t; if (!l && G.m === "bot") { G.ac++; AK.add("ac"); AK.max("acp", G.ac); if (!G.p) { AK.add("pri"); AK.max("prip", ++G.pri) } } TJ.fx("j-ok", .8); TJ.fx("palmas", .5); AK.vib(20); pinta(); depois(palavra, 2600) }
  function errou(t, passou) { limpa(); TJ.calado(); G.st = "errado"; G.resp = t; G.hist.push([G.lado, t]); TJ.fx(passou ? "ah" : "recusa", .6); pinta(); depois(() => { if (G.p < 2) { G.p++; G.lado = 1 - G.lado; vez() } else { G.st = "nada"; pinta(); depois(palavra, 2800) } }, 1500) }
  function manda(t) { if (!G || G.st !== "vez" || G.m === "bot" && G.lado) return; t = t.trim(); if (!t) return; certa(t, G.w[1]) ? acertou(G.w[1].split("|")[0]) : errou(t) }
  function termina() { G.st = "fim"; const v = G.pt[0] > G.pt[1]; if (G.m === "bot") { const s = Math.round((G.pt[0] + (v ? 50 : 0)) * MUL[G.nv]); AK.add("fim"); if (v) { AK.add("vit"); if (G.nv) AK.add("vmed"); if (G.nv === 2) AK.add("vdif") } G.r = AK.end("pistas", s, { src: "pistas", coins: Math.min(30, Math.round(s / 9)) }) } TJ.fx(v || G.m === "dois" ? "j-vitoria" : "j-falhou", .7); if ((v || G.m === "dois") && typeof confetti === "function" && !mgReduce()) confetti(); pinta() }
  const lugar = l => `<div class="pst-lg${G.lado === l && G.st !== "abre" && G.st !== "fim" ? " vez" : ""}">${l && G.m === "bot" ? `<img src="${TJ.foto(RIV[G.nv][0])}" alt="">` : `<img src="${l ? TJ.foto("gato") : TJ.euFoto()}" alt="">`}<b>${esc(nomeDe(l).split(" ")[0] === "Jogador" ? nomeDe(l) : nomeDe(l).split(" ")[0])}</b><strong>${G.pt[l]}</strong></div>`;
  function pinta() {
    if (!raiz) return; if (tela === "menu") return menu(); const w = G.w, r = w[1].split("|")[0], min = G.st === "vez" && !(G.m === "bot" && G.lado), rev = G.st === "certo" || G.st === "nada";
    const h = `<div class="pst-pc"><div class="pst-pl">${lugar(0)}<span class="pst-n">${Math.min(NP, G.i + 1)} de ${NP}</span>${lugar(1)}</div><div class="pst-ho"><img src="loja/h-cavalheiro.webp" alt="Enzola apresentador"><div class="pst-fa"><em>${esc(w[0])}</em>${G.st === "abre" ? `<p>Prepare-se. Quem começa ${G.lado ? `é ${esc(nomeDe(1))}` : G.m === "dois" ? "é o Jogador 1" : "é você"}!</p>` : rev ? `<p class="re">${esc(r[0].toUpperCase() + r.slice(1))}</p>` : `<p>${esc(w[2 + G.p])}.</p>`}</div></div></div>
      <ol class="pst-ps">${[0, 1, 2].map(i => { const on = G.st !== "abre" && (i <= G.p || rev); return `<li class="${on ? "on" : ""}${i === G.p && !rev && G.st !== "abre" ? " at" : ""}"><span>${VAL[i]}</span><p>${on ? esc(w[2 + i]) : `Pista ${i + 1}`}</p></li>` }).join("")}</ol>
      <div class="pst-ac">${min ? `<div class="pst-tm" style="--p:${(G.t || TEMPO) / TEMPO}"><b>${G.t || TEMPO}</b></div><form class="pst-f"><label for="pst-i">${G.m === "dois" ? `${nomeDe(G.lado)}, o que é?` : "O que é?"}</label><div><input id="pst-i" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="40" enterkeyhint="done" placeholder="Sua resposta"><button class="btn">Responder</button></div><button type="button" class="link" data-pst="passa">Passar</button></form>` : `<p class="pst-av ${G.st}">${G.st === "certo" ? `${esc(nomeDe(G.lado))} acertou! +${VAL[G.p]}` : G.st === "errado" ? `“${esc(G.resp)}”` : G.st === "nada" ? "Ninguém acertou. A resposta está aí em cima." : G.st === "vez" ? `${esc(nomeDe(1))} está pensando…` : "&nbsp;"}</p>`}</div>
      ${G.st === "fim" ? G.m === "bot" ? TJ.fim(G.r, { t: G.pt[0] > G.pt[1] ? "Você venceu!" : G.pt[0] === G.pt[1] ? "Empate!" : `${esc(nomeDe(1))} venceu`, sub: `${G.pt[0]} a ${G.pt[1]}`, again: 'data-pst="nova"' }) : `<div class="ar-ov mg-ov tj-fim"><div class="ak-over festa"><h3>${G.pt[0] === G.pt[1] ? "Empate!" : `${nomeDe(G.pt[0] > G.pt[1] ? 0 : 1)} venceu!`}</h3><p class="ak-nx">${G.pt[0]} a ${G.pt[1]}</p><div class="cg-menu-a"><button class="btn" data-pst="nova">Jogar de novo</button><button class="btn ghost" data-pst="menu">Voltar</button></div></div></div>` : ""}`;
    const q = raiz.querySelector(".pst"); if (q) q.innerHTML = h; else raiz.innerHTML = TJ.moldura("pistas", "As 3 Pistas do Enzola", `<div class="pst">${h}</div>`, `<button class="iconbtn" data-pst="voz" aria-pressed="${lsGet("pst-voz") !== 0}" aria-label="Ler as pistas em voz alta">${ic(lsGet("pst-voz") !== 0 ? "music" : "mute")}</button><button class="iconbtn" data-pst="menu" aria-label="Sair da partida">${ic("x")}</button>`); if (min) { const i = raiz.querySelector("#pst-i"); if (i) i.focus({ preventScroll: true }) }
  }
  function menu() { const c = cfg(); raiz.innerHTML = TJ.entrada({ id: "pistas", tit: "As 3 Pistas do Enzola", txt: "Adivinhe com o mínimo de pistas. Na primeira vale 30, na segunda 20 e na terceira 10.", corpo: `${TJ.escolha("Jogo", "data-pst-m", [["bot", "Contra um convidado"], ["dois", "2 jogadores aqui"]], c.m)}${c.m === "bot" ? MZ.rivais("data-pst-nv", RIV.map(r => [TJ.foto(r[0]), r[1], r[2]]), c.nv) : `<p class="msa-nt">Passem o celular de mão em mão. Não vale recorde.</p>`}`, botao: 'data-pst="nova"' }) }
  function mount(x) { raiz = x; tela = "menu"; G = null; AK.carrega(); menu() }
  document.addEventListener("submit", e => { if (raiz && e.target.classList.contains("pst-f")) { e.preventDefault(); manda(e.target.querySelector("input").value) } });
  document.addEventListener("click", e => { if (!raiz) return; let b = e.target.closest("[data-pst-m],[data-pst-nv]"); if (b) { lsSet("pst-cfg", { ...cfg(), ...(b.dataset.pstM ? { m: b.dataset.pstM } : { nv: +b.dataset.pstNv }) }); return menu() } if (!(b = e.target.closest("[data-pst]"))) return; const a = b.dataset.pst; if (a === "nova") nova(); else if (a === "menu") { limpa(); TJ.calado(); tela = "menu"; AK.sair(); menu() } else if (a === "passa" && G.st === "vez") errou("Passou", 1); else if (a === "voz") { const on = lsGet("pst-voz") !== 0; lsSet("pst-voz", on ? 0 : 1); if (on) TJ.calado(); b.setAttribute("aria-pressed", !on); b.innerHTML = ic(on ? "mute" : "music") } });
  AR_EXT.pistas = { mount, stop() { limpa(); TJ.fecha(); raiz = null; G = null }, get dbg() { return { G, B, certa, manda } } };
})();
