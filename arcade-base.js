/* Jogos Enzola — base do Arcade: missões, medalhas, estante de troféus, desafio do dia, sons, pausa e skin nos jogos simples.
   Cada jogo só avisa o que aconteceu na partida (AK.add / AK.max) e mostra o quadro do fim (AK.over).
   Progresso: aparelho + conta (tabela game_saves, jogo "arcade"). Moedas das missões: função arcade_reward (arcade.sql).
   Sem o arcade.sql nada quebra: a missão fica cumprida e as moedas esperam na fila (S.pay). */
const AK = (function () {
  const MED = ["", "Bronze", "Prata", "Ouro", "Platina", "Diamante"], COINS = [0, 5, 10, 20], NIV = ["", "Fácil", "Média", "Difícil"];
  /* missão: [id, nível, texto, contador, meta, soma?]  soma = junta entre partidas; sem soma = precisa ser na mesma partida */
  const G = {
    flappy: {
      name: "Flappy Enzola", s: "Flappy", un: "pontos", med: [10, 25, 40, 60, 100], dia: 10, tit: "Ás dos Céus", fx: "rastro de estrelas no voo",
      mis: [
        ["f1", 1, "Pegue 5 melancias", "mel", 5, 1], ["f2", 1, "Passe 10 canos numa partida", "canos", 10], ["f3", 1, "Dê 3 raspões", "rasp", 3, 1], ["f4", 1, "Passe 5 canos seguidos sem pegar melancia", "seco", 5],
        ["f5", 2, "Chegue à Noite (20 canos)", "canos", 20], ["f6", 2, "Pegue 10 melancias numa partida", "mel", 10], ["f7", 2, "Use 5 poderes", "pod", 5, 1], ["f8", 2, "Dê 3 raspões seguidos", "raspseq", 3],
        ["f9", 3, "Chegue ao Espaço (30 canos)", "canos", 30], ["f10", 3, "Passe 20 canos sem usar poder", "puro", 20], ["f11", 3, "Pegue 100 melancias", "mel", 100, 1], ["f12", 3, "Chegue ao Vulcão (50 canos)", "canos", 50]]
    },
    runner: {
      name: "Enzola Runner", s: "Runner", un: "pontos", med: [1000, 2500, 5000, 9000, 15000], dia: 1000, tit: "Lenda da Savana", fx: "rastro dourado na corrida",
      mis: [
        ["r1", 1, "Corra 500 m numa partida", "m", 500], ["r2", 1, "Pegue 40 melancias", "mel", 40, 1], ["r3", 1, "Abaixe de 10 perigos", "abaixo", 10, 1], ["r4", 1, "Use a Fúria", "furia", 1],
        ["r5", 2, "Corra 1.000 m numa partida", "m", 1000], ["r6", 2, "Use a Fúria 2 vezes numa partida", "furia", 2], ["r7", 2, "Atropele 15 obstáculos com a Fúria", "atrop", 15, 1], ["r8", 2, "Salte 10 buracos", "buraco", 10, 1],
        ["r9", 3, "Chegue à neve (3.000 m)", "m", 3000], ["r10", 3, "Corra 600 m sem pegar melancia", "seco", 600], ["r11", 3, "Pegue 90 melancias numa partida", "mel", 90], ["r12", 3, "Corra 20.000 m no total", "m", 20000, 1]]
    },
    snake: {
      name: "Cobra do Hipopótamo", s: "Cobra", un: "pontos", med: [10, 25, 45, 70, 110], dia: 10, tit: "Rei da Melancia", fx: "corpo com brilho dourado",
      mis: [
        ["s1", 1, "Coma 10 frutas numa partida", "fr", 10], ["s2", 1, "Coma 3 melancias douradas", "ouro", 3, 1], ["s3", 1, "Termine uma partida Sem paredes com 8 pontos", "livre", 8], ["s4", 1, "Coma 2 frutas de gelo", "gelo", 2, 1],
        ["s5", 2, "Chegue ao nível 4 sem usar gelo", "nvseco", 4], ["s6", 2, "Prove gelo, pimenta e estrela na mesma partida", "tipos", 3], ["s7", 2, "Coma 5 frutas ardendo de pimenta numa partida", "ardendo", 5], ["s8", 2, "Faça 15 pontos no Labirinto", "lab", 15],
        ["s9", 3, "Fique com o corpo de 30 partes", "corpo", 30], ["s10", 3, "Atravesse pedras ou o próprio corpo 5 vezes com a estrela", "atrav", 5, 1], ["s11", 3, "Chegue ao nível 6 (60 pontos)", "nv", 6], ["s12", 3, "Faça 35 pontos no Labirinto", "lab", 35]]
    },
    torre: {
      name: "Torre de Hipopótamos", s: "Torre", un: "andares", med: [10, 20, 32, 48, 70], dia: 12, tit: "Mestre de Obras", fx: "andares perfeitos com contorno dourado",
      mis: [
        ["t1", 1, "Chegue ao andar 8", "an", 8], ["t2", 1, "Acerte 5 blocos em cheio", "cheio", 5, 1], ["t3", 1, "Acerte 2 em cheio seguidos", "seq", 2], ["t4", 1, "Empilhe 40 andares", "tot", 40, 1],
        ["t5", 2, "Chegue às Nuvens (15 andares)", "an", 15], ["t6", 2, "Acerte 4 em cheio seguidos", "seq", 4], ["t7", 2, "Encaixe 5 blocos de gelo", "gelo", 5, 1], ["t8", 2, "Acerte em cheio 3 blocos de ouro", "ouro", 3, 1],
        ["t9", 3, "Chegue às Estrelas (45 andares)", "an", 45], ["t10", 3, "Acerte 8 em cheio seguidos", "seq", 8], ["t11", 3, "Suba 25 andares sem gastar a rede", "semrede", 25], ["t12", 3, "Empilhe 600 andares", "tot", 600, 1]]
    },
    boneco: {
      name: "Boneco de Pancada", s: "Boneco", un: "de algodão", med: [800, 2000, 4000, 7000, 11000], dia: 1500, tit: "Mão de Ferro", fx: "",
      mis: [
        ["b1", 1, "Acerte 40 golpes", "hit", 40, 1], ["b2", 1, "Faça um combo de 10", "combo", 10], ["b3", 1, "Desmonte um boneco", "ko", 1, 1], ["b4", 1, "Acerte 300 gotas do jato", "gotas", 300, 1],
        ["b5", 2, "Deixe um boneco encharcado", "encharca", 1], ["b6", 2, "Use 5 ferramentas diferentes numa partida", "tipos", 5], ["b7", 2, "Jogue o boneco contra a parede ou o chão 10 vezes", "arrem", 10, 1], ["b8", 2, "Dê um curto-circuito", "curto", 1],
        ["b9", 3, "Faça um combo de 40", "combo", 40], ["b10", 3, "Quebre um picolé amarelo", "picole", 1], ["b11", 3, "Desmonte 4 bonecos numa partida", "kos", 4], ["b12", 3, "Desmonte 50 bonecos", "ko", 50, 1]]
    },
    namoro: {
      name: "Conquiste o Enzola", s: "Conquiste", un: "pontos", med: [900, 1400, 1900, 2400, 2900], dia: 1300, tit: "Cupido Oficial", fx: "",
      mis: [
        ["n1", 1, "Vá a 2 encontros", "enc", 2, 1], ["n2", 1, "Dê 5 respostas engraçadas", "j_g", 5, 1], ["n3", 1, "Peça ajuda a um amigo", "ajuda", 1, 1], ["n4", 1, "Dê 2 presentes comprados", "presente", 2, 1],
        ["n5", 2, "Termine uma história", "hist", 1, 1], ["n6", 2, "Acerte 4 respostas boas seguidas", "seq", 4], ["n7", 2, "Tire 3 estrelas em 3 minijogos", "perf", 3, 1], ["n8", 2, "Conheça 5 lugares diferentes", "lug", 5],
        ["n9", 3, "Chegue a 80 de amor", "amor", 80], ["n10", 3, "Comece a namorar", "namorou", 1], ["n11", 3, "Descubra 8 finais", "fins", 8], ["n12", 3, "Case com o Enzola", "casou", 1]]
    },
    angry: {
      name: "Enzola Furioso", s: "Furioso", un: "pontos", med: [120000, 350000, 700000, 1100000, 1500000], dia: 15000, tit: "Terror das Máscaras", fx: "",
      mis: [
        ["a1", 1, "Derrube 10 máscaras", "masc", 10, 1], ["a2", 1, "Vença a fase 4", "fase", 4], ["a3", 1, "Use o poder 5 vezes", "poder", 5, 1], ["a4", 1, "Quebre 60 peças", "peca", 60, 1],
        ["a5", 2, "Derrube 3 máscaras num lançamento só", "golpe", 3], ["a6", 2, "Vença a fase 16", "fase", 16], ["a7", 2, "Exploda 10 caixas de TNT", "tnt", 10, 1], ["a8", 2, "Estoure 8 balões", "balao", 8, 1],
        ["a9", 3, "Derrote 3 chefões", "chefe", 3, 1], ["a10", 3, "Vença a fase 32", "fase", 32], ["a11", 3, "Vença 5 vezes com 3 Enzolas sobrando", "folga", 5, 1], ["a12", 3, "Ganhe 3 estrelas em 25 fases", "tri", 25]]
    },
    car: {
      name: "Enzola Car", s: "Car", un: "metros", med: [200, 500, 1000, 1800, 3000], dia: 250, tit: "Rei da Ladeira", fx: "",
      mis: [
        ["w1", 1, "Rode 500 m", "m", 500, 1], ["w2", 1, "Pegue 60 moedas na pista", "moeda", 60, 1], ["w3", 1, "Dê 3 saltos longos", "salto", 3, 1], ["w4", 1, "Dirija em 2 pistas diferentes", "pistas", 2],
        ["w5", 2, "Dê um mortal e caia de pé", "mortal", 1], ["w6", 2, "Fique 1 segundo no ar", "ar", 1], ["w7", 2, "Termine um contra o tempo", "tempo", 1, 1], ["w8", 2, "Faça 500 m numa corrida", "mm", 500],
        ["w9", 3, "Vença 3 fantasmas", "fant", 3, 1], ["w10", 3, "Faça 400 pontos de manobra numa corrida", "man", 400], ["w11", 3, "Faça 1.200 m numa corrida", "mm", 1200], ["w12", 3, "Dirija nas 6 pistas", "pistas", 6]]
    },
    cidade: {
      name: "Prefeito de Enzópolis", s: "Prefeito", un: "pontos", med: [500, 800, 1100, 1400, 1700], dia: 550, tit: "Prefeito do Povo", fx: "",
      mis: [
        ["k1", 1, "Resolva 20 chamados", "fix", 20, 1], ["k2", 1, "Construa 3 prédios", "obra", 3, 1], ["k3", 1, "Responda a 3 pedidos", "carta", 3, 1], ["k4", 1, "Feche um mês no azul", "azul", 1, 1],
        ["k5", 2, "Chegue a 80% de felicidade", "feliz", 80], ["k6", 2, "Melhore 5 prédios", "up", 5, 1], ["k7", 2, "Junte R$ 20.000 no caixa", "caixa", 20000], ["k8", 2, "Cumpra 3 pedidos dos conselheiros", "cons", 3, 1],
        ["k9", 3, "Chegue a 20.000 moradores", "povo", 20000], ["k10", 3, "Apague 25 incêndios", "fogo", 25, 1], ["k11", 3, "Feche 10 meses no azul num mandato", "azul", 10], ["k12", 3, "Chegue a 95% de felicidade", "feliz", 95]]
    },
    eleicao: {
      name: "Enzola Presidente", s: "Presidente", un: "pontos", med: [55, 160, 190, 215, 235], dia: 120, tit: "Presidente do Povo", fx: "",
      mis: [
        ["p1", 1, "Lance uma candidatura", "lanca", 1], ["p2", 1, "Faça 10 ações de campanha", "acao", 10, 1], ["p3", 1, "Tire nota 6 ou mais num debate", "debok", 1], ["p4", 1, "Resolva 2 confusões do seu vice", "vice", 2, 1],
        ["p5", 2, "Ganhe uma eleição", "ganhou", 1], ["p6", 2, "Aprove 5 leis no Congresso", "lei", 5, 1], ["p7", 2, "Responda a 5 crises", "crise", 5, 1], ["p8", 2, "Tire nota 9 num debate", "nota", 9],
        ["p9", 3, "Termine um mandato com 80% de aprovação", "aprov", 80], ["p10", 3, "Seja reeleito", "reel", 1], ["p11", 3, "Cumpra as 3 promessas", "prom", 3], ["p12", 3, "Vença com 60% dos votos", "voto", 60]]
    },
    lavajato: {
      name: "Lava-Jato do Enzola", s: "Lava-Jato", un: "pontos", med: [250, 1000, 2200, 3600, 4800], dia: 420, tit: "Mestre do Jato", fx: "",
      mis: [
        ["w1", 1, "Limpe 2 lugares", "lugares", 2, 1], ["w2", 1, "Deixe 15 partes limpas", "partes", 15, 1], ["w3", 1, "Ache um objeto escondido", "acha", 1, 1], ["w4", 1, "Termine um lugar no modo relaxar", "relax", 1],
        ["w5", 2, "Ganhe 5 estrelas de tempo", "rapido", 5, 1], ["w6", 2, "Vença uma corrida", "corrida", 1], ["w7", 2, "Tire graxa de 2 lugares", "graxa", 2, 1], ["w8", 2, "Derreta o gelo de 2 lugares", "gelo", 2, 1],
        ["w9", 3, "Raspe chiclete de 3 lugares", "chiclete", 3, 1], ["w10", 3, "Vença 5 corridas", "corrida", 5, 1], ["w11", 3, "Junte 45 estrelas", "estr", 45], ["w12", 3, "Limpe 30 lugares", "lugares", 30, 1]]
    },
    casa: {
      name: "Casa do Enzola", s: "Casa", un: "pontos", med: [250, 1000, 2400, 4000, 5800], dia: 180, tit: "Decorador da Turma", fx: "",
      mis: [
        ["h1", 1, "Entregue um projeto", "proj", 1, 1], ["h2", 1, "Coloque 10 peças", "pecas", 10, 1], ["h3", 1, "Pinte 5 peças de outra cor", "cor", 5, 1], ["h4", 1, "Visite a casa de um amigo", "visita", 1],
        ["h5", 2, "Entregue 3 projetos com 3 estrelas", "tres", 3, 1], ["h6", 2, "Use 8 peças do estilo pedido num projeto", "estilo", 8], ["h7", 2, "Curta 3 casas", "curtiu", 3, 1], ["h8", 2, "Guarde uma arrumação", "guardou", 1],
        ["h9", 3, "Entregue 12 projetos", "proj", 12, 1], ["h10", 3, "Termine um projeto com metade da verba sobrando", "sobra", 50], ["h11", 3, "Tenha R$ 4.000 em móveis na sua casa", "valor", 4000], ["h12", 3, "Decore 7 cômodos da sua casa", "comodos", 7]]
    },
    manager: {
      name: "Enzola Manager", s: "Manager", un: "pontos na temporada", med: [30, 60, 90, 120, 150], dia: 100, tit: "Professor", fx: "",
      mis: [
        ["m1", 1, "Vença 3 partidas", "vit", 3, 1], ["m2", 1, "Marque 3 gols numa partida", "gols", 3], ["m3", 1, "Contrate um jogador", "con", 1, 1], ["m4", 1, "Fique 4 rodadas sem perder", "inv", 4],
        ["m5", 2, "Vença 5 partidas sem levar gol", "zero", 5, 1], ["m6", 2, "Vença um time bem mais forte que o seu", "zebra", 1], ["m7", 2, "Vença um jogo que estava perdendo", "vira", 1], ["m8", 2, "Termine a temporada entre os 4 primeiros", "g4", 1],
        ["m9", 3, "Seja campeão", "tit", 1], ["m10", 3, "Chegue a 75 pontos na tabela", "ptab", 75], ["m11", 3, "Vença por 5 gols de diferença", "dif", 5], ["m12", 3, "Vença 100 partidas", "vit", 100, 1]]
    },
    piano: {
      name: "Piano do Enzola", s: "Piano", un: "pontos", med: [300, 700, 1200, 2000, 3500], dia: 250, tit: "Maestro", fx: "",
      mis: [
        ["p1", 1, "Toque 200 teclas", "tec", 200, 1], ["p2", 1, "Termine uma música", "fez", 1, 1], ["p3", 1, "Faça 30 teclas seguidas", "seq", 30], ["p4", 1, "Segure 5 teclas compridas até o fim", "seg", 5, 1],
        ["p5", 2, "Termine uma música no Normal ou no Difícil", "norm", 1, 1], ["p6", 2, "Acerte 100 perfeitos numa partida", "perf", 100], ["p7", 2, "Ganhe uma coroa", "co", 1], ["p8", 2, "Toque 3 músicas seguidas no Sem fim", "sf", 3],
        ["p9", 3, "Termine uma música no Difícil", "dif", 1, 1], ["p10", 3, "Faça 200 teclas seguidas", "seq", 200], ["p11", 3, "Termine uma música completa no Normal ou no Difícil", "int", 1, 1], ["p12", 3, "Toque 8 músicas seguidas no Sem fim", "sf", 8]]
    },
    story: {
      name: "Enzola Story", s: "Story", un: "pontos na Maratona", med: [60, 150, 300, 500, 800], dia: 100, tit: "Roteirista", fx: "",
      mis: [
        ["h1", 1, "Termine 2 histórias", "hist", 2, 1], ["h2", 1, "Faça 3 estrelas num minijogo", "tresm", 1], ["h3", 1, "Passe 5 rodadas na sala de minijogos", "sala", 5, 1], ["h4", 1, "Passe por 3 minijogos numa Maratona", "mar", 3],
        ["h5", 2, "Termine uma história com 3 estrelas", "hist3", 1], ["h6", 2, "Passe por 8 minijogos numa Maratona", "mar", 8], ["h7", 2, "Termine uma história no modo difícil", "dif", 1], ["h8", 2, "Junte 40 estrelas nos minijogos", "est", 40, 1],
        ["h9", 3, "Passe por 15 minijogos numa Maratona", "mar", 15], ["h10", 3, "Faça 3 estrelas numa história no modo difícil", "dif3", 1], ["h11", 3, "Termine 22 histórias", "hist", 22, 1], ["h12", 3, "Faça 3 estrelas em 5 minijogos seguidos da Maratona", "seq3", 5]]
    },
    truco: {
      name: "Truco do Enzola", s: "Truco", un: "pontos", med: [120, 250, 380, 480, 560], dia: 120, tit: "Rei do Zap", fx: "",
      mis: [
        ["k1", 1, "Ganhe 5 mãos", "mao", 5, 1], ["k2", 1, "Peça truco 3 vezes", "pede", 3, 1], ["k3", 1, "Ganhe uma mão jogando uma manilha", "manil", 1], ["k4", 1, "Termine 2 partidas", "fim", 2, 1],
        ["k5", 2, "Faça alguém correr do seu truco 5 vezes", "corre", 5, 1], ["k6", 2, "Vença uma partida contra o Caubói ou o King", "vmed", 1], ["k7", 2, "Ganhe uma mão valendo 6 ou mais", "vale", 6], ["k8", 2, "Vença uma partida em dupla", "dup", 1],
        ["k9", 3, "Vença o King", "vdif", 1], ["k10", 3, "Vença deixando o outro lado com no máximo 3 pontos", "lavada", 1], ["k11", 3, "Blefe de verdade: faça alguém correr 5 vezes sem ter carta boa", "blefe", 5, 1], ["k12", 3, "Vença 30 partidas", "vit", 30, 1]]
    },
    naval: {
      name: "Batalha Naval", s: "Naval", un: "pontos", med: [150, 350, 550, 750, 900], dia: 120, tit: "Almirante", fx: "",
      mis: [
        ["n1", 1, "Acerte 15 tiros", "acerto", 15, 1], ["n2", 1, "Afunde 5 navios", "afunda", 5, 1], ["n3", 1, "Acerte 3 tiros seguidos", "seq", 3], ["n4", 1, "Termine 2 partidas", "fim", 2, 1],
        ["n5", 2, "Vença uma partida contra o Pirata ou o Ninja", "vmed", 1], ["n6", 2, "Acerte 6 tiros seguidos", "seq", 6], ["n7", 2, "Vença uma partida no modo especial", "vesp", 1], ["n8", 2, "Vença com 3 navios ainda na água", "sobra", 3],
        ["n9", 3, "Vença o Ninja", "vdif", 1], ["n10", 3, "Vença com 40 tiros ou menos", "rapido", 1], ["n11", 3, "Vença sem perder nenhum navio", "sobra", 5], ["n12", 3, "Vença 30 partidas", "vit", 30, 1]]
    },
    chess: {
      name: "Xadrez dos Personagens", s: "Xadrez", un: "pontos", med: [200, 450, 800, 1200, 1600], dia: 250, tit: "Grão-Mestre", fx: "",
      mis: [
        ["x1", 1, "Termine 2 partidas", "fim", 2, 1], ["x2", 1, "Capture 15 peças", "cap", 15, 1], ["x3", 1, "Resolva 3 problemas", "prob", 3, 1], ["x4", 1, "Faça um roque", "roque", 1],
        ["x5", 2, "Vença a Lata roxa ou alguém mais forte", "vmed", 1], ["x6", 2, "Promova um peão", "promo", 1], ["x7", 2, "Vença sem dica e sem desfazer", "limpa", 1], ["x8", 2, "Resolva 15 problemas", "prob", 15, 1],
        ["x9", 3, "Vença o CJ ou o Leão", "vdif", 1], ["x10", 3, "Dê xeque-mate em até 30 lances", "rapido", 1], ["x11", 3, "Ganhe 3 estrelas em 25 problemas", "tri", 25], ["x12", 3, "Vença o Leão", "vmes", 1]]
    },
    stop: {
      name: "Stop (Adedanha)", s: "Stop", un: "pontos", med: [200, 400, 550, 700, 850], dia: 0, semDia: 1, tit: "Rei do Stop", fx: "",
      mis: [
        ["s1", 1, "Termine 2 partidas", "fim", 2, 1], ["s2", 1, "Acerte 20 respostas", "certa", 20, 1], ["s3", 1, "Grite STOP primeiro", "grita", 1, 1], ["s4", 1, "Preencha tudo em uma rodada", "cheio", 1, 1],
        ["s5", 2, "Dê 12 respostas únicas em uma partida", "unica", 12], ["s6", 2, "Vença com 3 pessoas ou mais", "v3", 1], ["s7", 2, "Grite STOP em 3 rodadas da mesma partida", "grita", 3], ["s8", 2, "Faça 80 pontos em uma rodada", "prod", 80],
        ["s9", 3, "Vença 10 partidas", "vit", 10, 1], ["s10", 3, "Acerte 8 categorias ou mais sem errar nenhuma", "perf", 1], ["s11", 3, "Dê 100 respostas únicas", "unica", 100, 1], ["s12", 3, "Vença depois de estar em último", "vira", 1]]
    },
    termo: {
      name: "Termos", s: "Termos", un: "vitórias", med: [5, 25, 60, 120, 250], dia: 0, semDia: 1, tit: "Mestre das Letras", fx: "",
      mis: [
        ["p1", 1, "Termine 5 Termos", "fim", 5, 1], ["p2", 1, "Acerte 3 Termos", "ac", 3, 1], ["p3", 1, "Acerte em até 3 tentativas", "rap", 1], ["p4", 1, "Vença o Dueto", "vdue", 1],
        ["p5", 2, "Vença o Quarteto", "vqua", 1], ["p6", 2, "Acerte 10 palavras em outros idiomas", "idi", 10, 1], ["p7", 2, "Acerte 3 vezes no modo difícil", "dif", 3, 1], ["p8", 2, "Acerte 25 Termos", "ac", 25, 1],
        ["p9", 3, "Acerte em até 2 tentativas", "dois", 1], ["p10", 3, "Vença o Quarteto 10 vezes", "vqua", 10, 1], ["p11", 3, "Acerte 40 palavras em outros idiomas", "idi", 40, 1], ["p12", 3, "Acerte 100 Termos", "ac", 100, 1]]
    },
    contexto: {
      name: "Contexto do Enzola", s: "Contexto", un: "pontos", med: [200, 400, 600, 800, 920], dia: 0, semDia: 1, tit: "Leitor de Mentes", fx: "",
      mis: [
        ["c1", 1, "Dê 30 palpites", "palp", 30, 1], ["c2", 1, "Chegue entre as 10 palavras mais próximas", "perto", 1], ["c3", 1, "Acerte a palavra", "ac", 1, 1], ["c4", 1, "Acerte uma palavra de outro dia", "velho", 1, 1],
        ["c5", 2, "Acerte sem pedir dica", "semd", 1, 1], ["c6", 2, "Acerte em até 60 palpites", "a60", 1], ["c7", 2, "Acerte 5 palavras", "ac", 5, 1], ["c8", 2, "Dê 300 palpites", "palp", 300, 1],
        ["c9", 3, "Acerte em até 30 palpites", "a30", 1], ["c10", 3, "Acerte 10 sem pedir dica", "semd", 10, 1], ["c11", 3, "Acerte em até 15 palpites", "a15", 1], ["c12", 3, "Acerte 30 palavras", "ac", 30, 1]]
    },
    lingo: {
      name: "Enzolingo", s: "Enzolingo", un: "XP", med: [100, 500, 1500, 4000, 10000], dia: 0, semDia: 1, tit: "Poliglota da Lagoa", fx: "",
      mis: [
        ["l1", 1, "Faça 3 lições", "lic", 3, 1], ["l2", 1, "Faça uma lição sem errar", "perf", 1, 1], ["l3", 1, "Leia uma história", "hist", 1, 1], ["l4", 1, "Acerte 10 no desafio de 60 segundos", "rush", 10],
        ["l5", 2, "Faça uma lição de revisão", "rev", 1, 1], ["l6", 2, "Complete 3 unidades em um idioma", "uni", 3], ["l7", 2, "Faça 10 lições sem errar", "perf", 10, 1], ["l8", 2, "Acerte 20 no desafio de 60 segundos", "rush", 20],
        ["l9", 3, "Faça lições em 3 idiomas", "idi", 3], ["l10", 3, "Leia as 6 histórias de um idioma", "hists", 6], ["l11", 3, "Faça 60 lições", "lic", 60, 1], ["l12", 3, "Complete as 14 unidades de um idioma", "uni", 14]]
    },
    show: {
      name: "Show do Enzolão", s: "Show", un: "pontos", med: [100, 220, 330, 450, 650], dia: 0, semDia: 1, tit: "Dono do Palco", fx: "",
      mis: [
        ["w1", 1, "Jogue 3 shows", "fim", 3, 1], ["w2", 1, "Acerte 15 perguntas", "ac", 15, 1], ["w3", 1, "Pare e leve o prêmio", "para", 1, 1], ["w4", 1, "Use as três ajudas em um show", "aju3", 1],
        ["w5", 2, "Acerte 8 perguntas em um show", "ac", 8], ["w6", 2, "Acerte 10 perguntas de hipopótamo", "hip", 10, 1], ["w7", 2, "Jogue 3 shows com amigos", "sala", 3, 1], ["w8", 2, "Acerte 6 seguidas sem usar ajuda", "seco", 6],
        ["w9", 3, "Acerte 15 perguntas em um show", "ac", 15], ["w10", 3, "Vença 5 shows com amigos", "vsala", 5, 1], ["w11", 3, "Acerte 200 perguntas", "ac", 200, 1], ["w12", 3, "Acerte as 20 perguntas", "gab", 1, 1]]
    },
    arvore: {
      name: "Árvore do Enzola", s: "Árvore", un: "frutos", med: [5, 30, 100, 250, 600], dia: 0, semDia: 1, tit: "Mão Verde", fx: "",
      mis: [
        ["v1", 1, "Cuide das árvores 10 vezes", "cui", 10, 1], ["v2", 1, "Colha 5 frutos", "col", 5, 1], ["v3", 1, "Regue a árvore de um amigo", "reg", 1, 1], ["v4", 1, "Compre um enfeite", "enf", 1, 1],
        ["v5", 2, "Use o adubo especial 3 vezes", "esp", 3, 1], ["v6", 2, "Regue 10 árvores de amigos", "reg", 10, 1], ["v7", 2, "Colha 50 frutos", "col", 50, 1], ["v8", 2, "Chegue ao nível 8", "niv", 8],
        ["v9", 3, "Colha 5 frutos dourados", "our", 5, 1], ["v10", 3, "Compre 6 enfeites", "enf", 6, 1], ["v11", 3, "Colha 5 tipos de fruto", "tip", 5], ["v12", 3, "Chegue ao nível 20", "niv", 20]]
    },
    pet: {
      name: "Meu Bichinho", s: "Bichinho", un: "nível", med: [2, 5, 9, 14, 20], dia: 0, semDia: 1, tit: "Melhor Amigo", fx: "",
      mis: [
        ["h1", 1, "Cuide dele 15 vezes", "cui", 15, 1], ["h2", 1, "Complete os cuidados de um dia", "dia", 1, 1], ["h3", 1, "Troque a roupa 3 vezes", "rou", 3, 1], ["h4", 1, "Faça 15 pontos em Pegar comida", "pcx", 15],
        ["h5", 2, "Acerte 5 rodadas no Esconde-esconde", "esx", 5], ["h6", 2, "Visite 5 bichinhos de amigos", "vis", 5, 1], ["h7", 2, "Chegue ao nível 6", "niv", 6], ["h8", 2, "Faça 15 gols no Quintal", "gol", 15, 1],
        ["h9", 3, "Complete os cuidados de 10 dias", "dia", 10, 1], ["h10", 3, "Faça 45 pontos em Pegar comida", "pcx", 45], ["h11", 3, "Acerte 9 rodadas no Esconde-esconde", "esx", 9], ["h12", 3, "Chegue ao nível 15", "niv", 15]]
    },
    album: {
      name: "Álbum de Figurinhas", s: "Álbum", un: "figurinhas", med: [10, 25, 40, 55, 65], dia: 0, semDia: 1, tit: "Rei das Figurinhas", fx: "",
      mis: [
        ["f1", 1, "Abra 3 baús", "abre", 3, 1], ["f2", 1, "Ganhe 5 figurinhas novas", "nova", 5, 1], ["f3", 1, "Troque 3 repetidas por 1 nova", "troca", 1, 1], ["f4", 1, "Receba o prêmio de uma página", "pag", 1, 1],
        ["f5", 2, "Tire uma figurinha rara", "rara", 1, 1], ["f6", 2, "Abra 25 baús", "abre", 25, 1], ["f7", 2, "Receba o prêmio de 4 páginas", "pag", 4, 1], ["f8", 2, "Troque repetidas 5 vezes", "troca", 5, 1],
        ["f9", 3, "Tire uma figurinha lendária", "lenda", 1, 1], ["f10", 3, "Ganhe 30 figurinhas novas", "nova", 30, 1], ["f11", 3, "Receba o prêmio de 8 páginas", "pag", 8, 1], ["f12", 3, "Abra 100 baús", "abre", 100, 1]]
    },
    draw: {
      name: "Desenha & Adivinha", s: "Desenha", un: "pontos", med: [100, 250, 400, 550, 700], dia: 0, semDia: 1, tit: "Artista da Turma", fx: "",
      mis: [
        ["a1", 1, "Termine 2 partidas", "fim", 2, 1], ["a2", 1, "Acerte 5 desenhos", "ac", 5, 1], ["a3", 1, "Desenhe 3 palavras", "des", 3, 1], ["a4", 1, "Seja o primeiro a acertar", "prim", 1],
        ["a5", 2, "Acerte 4 desenhos em uma partida", "ac", 4], ["a6", 2, "Faça todo mundo acertar o seu desenho", "todos", 1], ["a7", 2, "Acerte logo no começo do turno", "rapido", 1], ["a8", 2, "Vença com 3 pessoas ou mais", "v3", 1],
        ["a9", 3, "Tenha o desenho favorito da turma", "fav", 1], ["a10", 3, "Acerte 50 desenhos", "ac", 50, 1], ["a11", 3, "Vença 10 partidas", "vit", 10, 1], ["a12", 3, "Faça todo mundo acertar 10 desenhos seus", "todos", 10, 1]]
    },
    bingo: {
      name: "Bingo em Grupo", s: "Bingo", un: "pontos", med: [120, 240, 550, 750, 880], dia: 0, semDia: 1, tit: "Rei do Bingo", fx: "",
      mis: [
        ["b1", 1, "Jogue 3 rodadas", "fim", 3, 1], ["b2", 1, "Marque 30 casas", "marca", 30, 1], ["b3", 1, "Fique a uma casa do bingo", "perto", 1], ["b4", 1, "Jogue com a cartela de personagens", "fig", 1],
        ["b5", 2, "Vença uma rodada", "vit", 1], ["b6", 2, "Vença com 3 pessoas ou mais", "v3", 1], ["b7", 2, "Vença fazendo o X", "vx", 1], ["b8", 2, "Fique a uma casa do bingo em 10 rodadas", "perto", 10, 1],
        ["b9", 3, "Vença com a cartela cheia", "vcheia", 1], ["b10", 3, "Feche uma linha com até 25 sorteados", "rapida", 1], ["b11", 3, "Marque 400 casas", "marca", 400, 1], ["b12", 3, "Vença 15 rodadas", "vit", 15, 1]]
    },
    cadeiras: {
      name: "Dança das Cadeiras", s: "Cadeiras", un: "pontos", med: [60, 200, 500, 1100, 2000], dia: 150, tit: "Rei da Festa", fx: "",
      mis: [
        ["cd1", 1, "Passe de 10 rodadas", "rod", 10, 1], ["cd2", 1, "Passe de 2 rodadas numa partida", "rodp", 2], ["cd3", 1, "Sente em menos de 0,6 segundo", "rapido", 1, 1], ["cd4", 1, "Passe 2 rodadas seguidas sem tropeçar", "limpa", 2],
        ["cd5", 2, "Vença uma festa", "festa", 1, 1], ["cd6", 2, "Passe de 50 rodadas", "rod", 50, 1], ["cd7", 2, "Sente rápido 20 vezes", "rapido", 20, 1], ["cd8", 2, "Passe de 7 rodadas numa partida", "rodp", 7],
        ["cd9", 3, "Vença 2 festas numa partida", "festas", 2], ["cd10", 3, "Passe 10 rodadas seguidas sem tropeçar", "limpa", 10], ["cd11", 3, "Vença 15 festas", "festa", 15, 1], ["cd12", 3, "Vença 3 festas numa partida", "festas", 3]]
    },
    domino: {
      name: "Dominó do Enzola", s: "Dominó", un: "pontos", med: [120, 220, 300, 400, 480], dia: 0, semDia: 1, tit: "Mestre da Carroça", fx: "",
      mis: [
        ["dm1", 1, "Termine 2 partidas", "fim", 2, 1], ["dm2", 1, "Jogue 30 pedras", "pedra", 30, 1], ["dm3", 1, "Jogue 5 carroças", "carroca", 5, 1], ["dm4", 1, "Faça um adversário passar 5 vezes", "passou", 5, 1],
        ["dm5", 2, "Vença 3 partidas", "vit", 3, 1], ["dm6", 2, "Bata 10 rodadas", "bati", 10, 1], ["dm7", 2, "Ganhe uma rodada trancada", "tranca", 1, 1], ["dm8", 2, "Vença o Galo ou o Leão", "vmed", 1, 1],
        ["dm9", 3, "Vença sem levar ponto", "zero", 1, 1], ["dm10", 3, "Ganhe um lá e ló", "lalo", 1, 1], ["dm11", 3, "Ganhe uma cruzada", "cruz", 1, 1], ["dm12", 3, "Vença o Leão 5 vezes", "vdif", 5, 1]]
    },
    blefe: {
      name: "Mesa do Mentiroso", s: "Mentiroso", un: "pontos", med: [80, 160, 240, 320, 420], dia: 0, semDia: 1, tit: "Mentiroso Oficial", fx: "",
      mis: [
        ["bf1", 1, "Termine 2 partidas", "fim", 2, 1], ["bf2", 1, "Engane a mesa 3 vezes", "enrola", 3, 1], ["bf3", 1, "Grite “Mentira!” 5 vezes", "chama", 5, 1], ["bf4", 1, "Pegue uma mentira", "pega", 1, 1],
        ["bf5", 2, "Vença uma partida", "vit", 1, 1], ["bf6", 2, "Pegue 3 mentiras numa partida", "pegap", 3], ["bf7", 2, "Escape da torta 5 vezes", "ufa", 5, 1], ["bf8", 2, "Engane a mesa 5 vezes numa partida", "enrolap", 5],
        ["bf9", 3, "Vença 3 vezes no Porão ou na Cobertura", "vmed", 3, 1], ["bf10", 3, "Escape da torta 4 vezes na mesma partida", "risco", 4], ["bf11", 3, "Vença sem puxar a alavanca", "limpo", 1, 1], ["bf12", 3, "Vença 5 vezes na Cobertura", "vdif", 5, 1]]
    },
    pistas: {
      name: "As 3 Pistas do Enzola", s: "3 Pistas", un: "pontos", med: [50, 100, 150, 190, 230], dia: 0, semDia: 1, tit: "Detetive do Palco", fx: "",
      mis: [
        ["pt1", 1, "Termine 2 partidas", "fim", 2, 1], ["pt2", 1, "Acerte 5 palavras", "ac", 5, 1], ["pt3", 1, "Acerte uma na primeira pista", "pri", 1, 1], ["pt4", 1, "Acerte 3 palavras numa partida", "acp", 3],
        ["pt5", 2, "Vença 3 partidas", "vit", 3, 1], ["pt6", 2, "Acerte 2 na primeira pista na mesma partida", "prip", 2], ["pt7", 2, "Acerte 40 palavras", "ac", 40, 1], ["pt8", 2, "Vença 2 vezes a Vaca esperta ou o Tigre", "vmed", 2, 1],
        ["pt9", 3, "Acerte 6 palavras numa partida", "acp", 6], ["pt10", 3, "Acerte 20 na primeira pista", "pri", 20, 1], ["pt11", 3, "Acerte 4 na primeira pista na mesma partida", "prip", 4], ["pt12", 3, "Vença o Tigre 5 vezes", "vdif", 5, 1]]
    },
    soletra: {
      name: "Soletrando", s: "Soletrando", un: "pontos", med: [60, 180, 350, 600, 1000], dia: 0, semDia: 1, tit: "Dono do Dicionário", fx: "",
      mis: [
        ["sl1", 1, "Acerte 10 palavras", "ac", 10, 1], ["sl2", 1, "Acerte 3 seguidas", "seg", 3], ["sl3", 1, "Acerte 5 palavras com acento ou cedilha", "acento", 5, 1], ["sl4", 1, "Acerte 5 numa partida", "acp", 5],
        ["sl5", 2, "Acerte 8 seguidas", "seg", 8], ["sl6", 2, "Acerte 8 numa partida sem usar dica", "semd", 8], ["sl7", 2, "Vença um mata-mata", "mata", 1, 1], ["sl8", 2, "Acerte 50 palavras", "ac", 50, 1],
        ["sl9", 3, "Acerte 15 palavras difíceis", "dif", 15, 1], ["sl10", 3, "Acerte 20 numa partida", "acp", 20], ["sl11", 3, "Vença 10 mata-matas", "mata", 10, 1], ["sl12", 3, "Acerte 15 seguidas", "seg", 15]]
    },
    volei: {
      name: "Vôlei do Enzola", s: "Vôlei", un: "pontos", med: [40, 150, 300, 550, 900], dia: 100, tit: "Rei da Praia", fx: "",
      mis: [
        ["vl1", 1, "Faça 10 pontos", "pt", 10, 1], ["vl2", 1, "Vença um jogo", "vit", 1, 1], ["vl3", 1, "Dê uma cortada que vira ponto", "cort", 1, 1], ["vl4", 1, "Troque 6 bolas no mesmo lance", "rali", 6],
        ["vl5", 2, "Vença 2 jogos seguidos no torneio", "fila", 2], ["vl6", 2, "Faça 4 pontos seguidos", "seguida", 4], ["vl7", 2, "Faça 15 cortadas", "cort", 15, 1], ["vl8", 2, "Dê 4 cortadas numa partida", "cortp", 4],
        ["vl9", 3, "Vença 4 jogos seguidos no torneio", "fila", 4], ["vl10", 3, "Vença um jogo sem levar ponto", "zero", 1, 1], ["vl11", 3, "Troque 15 bolas no mesmo lance", "rali", 15], ["vl12", 3, "Vença os 8 adversários do torneio", "fila", 8]]
    },
    zoo: {
      name: "Zoológico do Enzola", s: "Zoológico", un: "de atração", med: [60, 300, 1000, 2500, 5000], dia: 0, semDia: 1, tit: "Diretor do Zoológico", fx: "",
      mis: [
        ["zo1", 1, "Construa 2 áreas", "area", 2, 1], ["zo2", 1, "Compre 5 animais", "bic", 5, 1], ["zo3", 1, "Receba 50 visitantes", "vis", 50, 1], ["zo4", 1, "Alimente ou limpe 10 vezes", "cui", 10, 1],
        ["zo5", 2, "Chegue ao nível 6", "niv", 6], ["zo6", 2, "Tenha 8 espécies", "esp", 8], ["zo7", 2, "Recolha 40 lixos", "lix", 40, 1], ["zo8", 2, "Veja nascer 3 filhotes", "fil", 3, 1],
        ["zo9", 3, "Receba 2.000 visitantes", "vis", 2000, 1], ["zo10", 3, "Chegue à nota 4,8", "nota", 48], ["zo11", 3, "Tenha 20 espécies", "esp", 20], ["zo12", 3, "Chegue ao nível 15", "niv", 15]]
    },
    "termo-duelo": {
      name: "Termo Duelo", s: "Duelo", un: "pontos", med: [150, 350, 600, 800, 950], dia: 0, semDia: 1, tit: "Dono das Palavras", fx: "",
      mis: [
        ["t1", 1, "Termine 2 partidas", "fim", 2, 1], ["t2", 1, "Acerte 3 palavras", "ac", 3, 1], ["t3", 1, "Vença uma rodada", "rodv", 1, 1], ["t4", 1, "Jogue com 3 pessoas ou mais", "tres", 1],
        ["t5", 2, "Acerte em até 3 tentativas", "rap", 1], ["t6", 2, "Vença uma melhor de 3 ou de 5", "serie", 1], ["t7", 2, "Vença uma rodada no Dueto", "vdue", 1], ["t8", 2, "Vença 10 rodadas", "rodv", 10, 1],
        ["t9", 3, "Acerte em até 2 tentativas", "dois", 1], ["t10", 3, "Vença uma melhor de 5 sem perder rodada", "limpo", 1], ["t11", 3, "Vença com 4 pessoas ou mais", "v4", 1], ["t12", 3, "Vença 20 partidas", "vit", 20, 1]]
    },
    damas: {
      name: "Damas do Enzola", s: "Damas", un: "pontos", med: [150, 350, 600, 900, 1150], dia: 250, tit: "Dono do Tabuleiro", fx: "",
      mis: [
        ["d1", 1, "Termine 2 partidas", "fim", 2, 1], ["d2", 1, "Capture 15 peças", "come", 15, 1], ["d3", 1, "Faça uma dama", "dama", 1], ["d4", 1, "Resolva 3 desafios", "prob", 3, 1],
        ["d5", 2, "Vença o Capanga ou o Chefão", "vmed", 1], ["d6", 2, "Capture 3 peças de uma vez", "multi", 3], ["d7", 2, "Vença sem dica e sem desfazer", "limpa", 1], ["d8", 2, "Resolva 12 desafios", "prob", 12, 1],
        ["d9", 3, "Vença o Chefão", "vdif", 1], ["d10", 3, "Vença com 7 peças sobrando", "sobra", 7], ["d11", 3, "Ganhe 3 estrelas em 25 desafios", "tri", 25], ["d12", 3, "Vença 30 partidas", "vit", 30, 1]]
    },
    cards: {
      name: "Duelo de Cartas", s: "Cartas", un: "pontos", med: [200, 350, 500, 700, 950], dia: 250, tit: "Mestre do Baralho", fx: "",
      mis: [
        ["c1", 1, "Vença 6 rodadas", "rod", 6, 1], ["c2", 1, "Termine 3 partidas", "fim", 3, 1], ["c3", 1, "Vença uma rodada com uma carta Comum", "comum", 1], ["c4", 1, "Monte seu baralho", "deck", 1],
        ["c5", 2, "Vença uma partida no Normal ou no Difícil", "vmed", 1], ["c6", 2, "Vença 3 rodadas seguidas", "seq", 3], ["c7", 2, "Vença uma rodada por 50 de diferença", "dif", 50], ["c8", 2, "Passe da fase 6 da campanha", "fase", 6],
        ["c9", 3, "Vença uma partida no Difícil", "vdif", 1], ["c10", 3, "Vença as 5 rodadas de uma partida", "perf", 1], ["c11", 3, "Vença o chefão da campanha", "fase", 12], ["c12", 3, "Vença 30 partidas", "vit", 30, 1]]
    },
    g2048: {
      name: "2048 dos Hipopótamos", s: "2048", un: "pontos", med: [1500, 5000, 12000, 25000, 50000], dia: 2000, tit: "Presidente do Tabuleiro", fx: "tabuleiro com moldura dourada",
      mis: [
        ["g1", 1, "Chegue ao Caubói (64)", "pc", 64], ["g2", 1, "Faça 60 junções", "jun", 60, 1], ["g3", 1, "Junte 2 pares numa jogada só", "par", 2], ["g4", 1, "Faça 1.000 pontos numa partida", "pts", 1000],
        ["g5", 2, "Chegue ao Mago (256)", "pc", 256], ["g6", 2, "Junte 3 pares numa jogada só", "par", 3], ["g7", 2, "Use 3 poderes", "pod", 3, 1], ["g8", 2, "Chegue ao Cavalheiro (128) sem desfazer", "semdes", 128],
        ["g9", 3, "Chegue ao Enzola King (1024)", "pc", 1024], ["g10", 3, "Chegue ao Super-herói (512) sem desfazer nem usar poder", "puro", 512], ["g11", 3, "Faça 3.000 junções", "jun", 3000, 1], ["g12", 3, "Chegue ao Presidente (2048)", "pc", 2048]]
    },
    memory: {
      name: "Jogo da Memória", s: "Memória", un: "pontos", med: [800, 1600, 2800, 4500, 6500], dia: 1200, tit: "Memória de Hipopótamo", fx: "verso dourado nas cartas",
      mis: [
        ["m1", 1, "Ache 20 pares", "par", 20, 1], ["m2", 1, "Ache 2 pares seguidos", "seq", 2], ["m3", 1, "Termine o Fácil em até 14 jogadas", "facil14", 1], ["m4", 1, "Ache 3 pares dourados", "ouro", 3, 1],
        ["m5", 2, "Termine o Médio", "fim_medio", 1], ["m6", 2, "Ache 4 pares seguidos", "seq", 4], ["m7", 2, "Ache 12 pares numa partida contra o relógio", "rel", 12], ["m8", 2, "Termine o Difícil sem espiar", "sempiar", 1],
        ["m9", 3, "Termine o Extremo", "fim_extremo", 1], ["m10", 3, "Ache 6 pares seguidos", "seq", 6], ["m11", 3, "Termine o Médio em até 20 jogadas", "medio20", 1], ["m12", 3, "Ache 30 pares numa partida contra o relógio", "rel", 30]]
    },
    puzzle: {
      name: "Quebra-cabeça", s: "Puzzle", un: "pontos", med: [400, 900, 1600, 2400, 3300], dia: 700, tit: "Montador de Elite", fx: "moldura dourada no tabuleiro",
      mis: [
        ["p1", 1, "Monte 2 fotos", "mont", 2, 1], ["p2", 1, "Encaixe 5 peças seguidas sem errar", "seq", 5], ["p3", 1, "Vença a fase 5", "fase", 5], ["p4", 1, "Monte uma foto no modo Trocar", "troca", 1],
        ["p5", 2, "Monte um Médio sem usar dica", "semdica", 1], ["p6", 2, "Vença a fase 12", "fase", 12], ["p7", 2, "Encaixe 15 peças seguidas sem errar", "seq", 15], ["p8", 2, "Resolva 3 deslizantes", "des", 3, 1],
        ["p9", 3, "Monte um Extremo", "extremo", 1], ["p10", 3, "Vença a fase 24", "fase", 24], ["p11", 3, "Monte um Difícil com peças giradas", "giro", 1], ["p12", 3, "Ganhe 3 estrelas em 15 fases", "tri", 15]]
    },
    find: {
      name: "Cadê o Enzola?", s: "Cadê?", un: "pontos", med: [600, 1500, 2800, 4500, 7000], dia: 1000, tit: "Olho de Águia", fx: "lupa dourada na busca",
      mis: [
        ["q1", 1, "Ache 10 personagens", "ach", 10, 1], ["q2", 1, "Ache alguém em menos de 3 segundos", "rap", 1], ["q3", 1, "Vença a fase 5", "fase", 5], ["q4", 1, "Ache 3 seguidos sem errar", "seq", 3],
        ["q5", 2, "Vença a fase 12", "fase", 12], ["q6", 2, "Ache 8 seguidos sem errar", "seq", 8], ["q7", 2, "Ache 10 procurados do cartaz", "proc", 10, 1], ["q8", 2, "Passe da rodada 8 no Sem fim", "rod", 8],
        ["q9", 3, "Vença a fase 24", "fase", 24], ["q10", 3, "Passe da rodada 18 no Sem fim", "rod", 18], ["q11", 3, "Vença 3 fases no escuro sem errar", "escuro", 3, 1], ["q12", 3, "Ganhe 3 estrelas em 15 fases", "tri", 15]]
    },
    race: {
      name: "Corrida de Hipopótamos", s: "Corrida", un: "pontos", med: [250, 700, 1300, 2200, 3500], dia: 400, tit: "Campeão da Savana", fx: "rastro dourado na pista",
      mis: [
        ["c1", 1, "Termine 3 corridas", "cor", 3, 1], ["c2", 1, "Pule 10 obstáculos", "pul", 10, 1], ["c3", 1, "Suba ao pódio na prova 3", "fase", 3], ["c4", 1, "Pegue 20 melancias", "mel", 20, 1],
        ["c5", 2, "Complete a Copa Savana", "fase", 6], ["c6", 2, "Vença uma corrida sem bater em nada", "limpa", 1], ["c7", 2, "Faça 3 largadas perfeitas", "larg", 3, 1], ["c8", 2, "Vença 4 corridas na mesma Maratona", "vit", 4],
        ["c9", 3, "Complete a Copa Vulcão", "fase", 18], ["c10", 3, "Vença 8 corridas na mesma Maratona", "vit", 8], ["c11", 3, "Vença com 2 segundos de folga", "folga", 1], ["c12", 3, "Ganhe ouro em 15 provas", "tri", 15]]
    },
  };
  const e = s => typeof esc === "function" ? esc(s) : s, uid = () => user ? user.id : "x", K = () => "ark:" + uid();
  const hoje = () => typeof spDay === "function" ? spDay(0) : new Date().toLocaleDateString("sv-SE"), ymd = () => hoje().replace(/-/g, "").slice(2);
  const num = n => Number(n || 0).toLocaleString("pt-BR");

  /* ---------- progresso ---------- */
  let S = null, dono = "", sT = 0, lido = false, lendo = null;
  const vazio = () => ({ v: 1, g: {}, pay: [], day: {} });
  const val = x => x && typeof x === "object" && x.g ? { ...vazio(), ...x } : vazio();
  function st() { if (!S || dono !== K()) { S = val(lsGet(K())); dono = K(); lido = false; lendo = null } return S }
  const gs = id => { const s = st(); const g = s.g[id] = s.g[id] || {}; g.d = g.d || []; g.c = g.c || {}; return g };
  function junta(a, b) {   // dois aparelhos: vale o melhor de cada um
    a = val(a); b = val(b); const o = vazio();
    for (const id of new Set([...Object.keys(a.g), ...Object.keys(b.g)])) {
      const x = a.g[id] || {}, y = b.g[id] || {}, c = { ...(x.c || {}) }; for (const k in y.c || {}) c[k] = Math.max(c[k] || 0, y.c[k]);
      o.g[id] = { d: [...new Set([...(x.d || []), ...(y.d || [])])], c, m: Math.max(x.m || 0, y.m || 0), n: Math.max(x.n || 0, y.n || 0), b: Math.max(x.b || 0, y.b || 0) };
    }
    const vis = new Set(); o.pay = [...a.pay, ...b.pay].filter(p => { const k = p.join(":"); return vis.has(k) ? false : vis.add(k) });
    o.day = (a.day.d || "") === (b.day.d || "") ? { d: a.day.d, b: Math.max(a.day.b || 0, b.day.b || 0), ok: !!(a.day.ok || b.day.ok) } : (a.day.d || "") > (b.day.d || "") ? a.day : b.day;
    return o;
  }
  function salva() {
    lsSet(K(), st()); clearTimeout(sT); const k = K();
    if (user && sb && lido) sT = setTimeout(() => { if (k === K()) sb.from("game_saves").upsert({ user_id: user.id, game: "arcade", data: S, updated_at: new Date().toISOString() }).then(() => { }, () => { }) }, 1200);
  }
  function carrega() {
    st(); if (lido || lendo || !user || !sb) return lendo || Promise.resolve();
    const k = K();
    return lendo = (async () => {
      try {
        const [r, sc] = await Promise.all([sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "arcade").maybeSingle(), sb.from("game_scores").select("game,score").eq("user_id", user.id)]);
        if (k !== K()) return;
        // recordes feitos em outro aparelho
        if (!sc.error) for (const x of sc.data || []) if (G[x.game]) { const b = hubBest(x.game); if (b == null || x.score > b) lsSet(hubBestKey(x.game), x.score); const g = gs(x.game); g.m = Math.max(g.m || 0, medalha(x.game, x.score)) }
        if (!r.error) { S = junta(S, r.data && r.data.data); lido = true; salva(); paga(); pinta() }
      } catch (er) { } finally { lendo = null }
    })();
  }
  /* moedas das missões: uma vez por missão, com limite por dia no servidor; o que passar do limite entra no dia seguinte */
  let pagando = false;
  async function paga() {
    if (pagando || !user || !sb || !st().pay.length) return 0; pagando = true; let got = 0; const k = K();
    try {
      for (const p of S.pay.slice()) {
        if (k !== K()) break;
        if (typeof W !== "undefined" && W.missing) { got += lgAward(p[2], "arcade", { group: false }); S.pay = S.pay.filter(x => x !== p); continue }
        const r = await walletCall("arcade_reward", { p_game: p[0], p_id: p[1], p_coins: p[2] }, { quiet: true });
        if (!r || r.state === "limite") break;
        got += r.got || 0; S.pay = S.pay.filter(x => x[0] !== p[0] || x[1] !== p[1]);
      }
    } finally { pagando = false }
    if (got) toast(`+${got} Enzola Coins das missões 🪙`); salva(); return got;
  }

  /* ---------- medalhas e missões ---------- */
  const medalha = (id, v) => G[id] ? G[id].med.filter(x => (v || 0) >= x).length : 0;
  const falta = id => G[id].mis.filter(m => !gs(id).d.includes(m[0]));
  function ativas(id) {   // uma fácil, uma média e uma difícil; acabou um nível, entra a próxima da fila
    const f = falta(id), o = []; for (const n of [1, 2, 3]) { const m = f.find(x => x[1] === n); if (m) o.push(m) }
    for (const m of f) if (o.length < 3 && !o.includes(m)) o.push(m); return o.sort((a, b) => a[1] - b[1]);
  }
  const completo = id => G[id] && gs(id).d.length >= G[id].mis.length;
  let R = null;   // partida em andamento
  const prog = (id, m) => { let run = R && R.id === id ? R.k[m[3]] || 0 : 0; const base = gs(id).c[m[0]] || 0; if (m[3] === "fase") run = Math.max(run, vencidas(id)); else if (m[3] === "tri") run = Math.max(run, tres(id)); return m[5] ? base + run : Math.max(run, 0) };
  function start(id) { fim(true); R = { id, k: {}, at: ativas(id), feitas: [], dia: quer === id }; pinta(); const r = R; if (vencidas(id)) setTimeout(() => { if (R === r && !r.fim) { checa("fase"); checa("tri") } }, 900); return R }
  /* ---------- fases com estrelas (Quebra-cabeça, Cadê o Enzola e Corrida) ----------
     ficam nos contadores (c.j1, c.j2…), que já juntam pelo maior valor entre os aparelhos */
  const estrela = (id, n) => gs(id).c["j" + n] || 0, vencidas = id => { let n = 0; while (estrela(id, n + 1)) n++; return n }, tres = id => Object.entries(gs(id).c).filter(([k, v]) => /^j\d+$/.test(k) && v >= 3).length;
  function ganhou(id, n, e) { const a = estrela(id, n); if (e > a) gs(id).c["j" + n] = e; max("fase", vencidas(id)); max("tri", tres(id)); salva(); return Math.max(0, e - a) }
  const estSvg = (n, s = 14) => `<span class="ak-es" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map(i => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" class="${i <= n ? "on" : ""}" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg>`).join("")}</span>`;
  const cadeado = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
  /* mapa de fases. mundos: [[nome, cor, quantas]]; at: atributo do botão; tag(n): o que a fase tem de especial */
  function mapa(id, mundos, at, tag) {
    let k = 0; const ate = vencidas(id) + 1, tot = mundos.reduce((a, m) => a + m[2], 0), so = Array.from({ length: tot }, (_, i) => estrela(id, i + 1)).reduce((a, b) => a + b, 0);
    return `<div class="ak-map"><p class="ak-mtot">${estSvg(3, 16)} <b>${so}</b> de ${tot * 3} estrelas</p>${mundos.map(([n, cor, q]) => `<section style="--mc:${cor}"><h3>${e(n)}</h3><div>${Array.from({ length: q }, () => { k++; const t = tag ? tag(k) : "", ab = k <= ate; return `<button ${at}="fase:${k}" class="${k === ate ? "vez" : ab ? "" : "fe"}"${ab ? "" : " disabled"} aria-label="Fase ${k}${ab ? "" : ", bloqueada"}${t ? ": " + e(t) : ""}"><b>${ab ? k : cadeado}</b>${ab ? estSvg(estrela(id, k), 12) : ""}<small>${e(t)}</small></button>` }).join("")}</div></section>`).join("")}</div>`;
  }
  /* quadro do fim de uma fase */
  function overFase(r, o) {
    return `<div class="ak-over${o.e ? " festa" : ""}"><h3>${o.t}</h3>${o.e ? `<div class="ak-esg">${estSvg(o.e, 40)}</div>` : ""}<p class="ak-nx">${o.sub || ""}</p>${r.vals.length ? `<ul class="ak-l">${r.vals.map(linha).join("")}</ul>` : ""}<p class="ak-co" data-ak-coins>${moedas(r)}</p>
      <div class="cg-menu-a">${o.prox ? `<button class="btn" ${o.prox}>Próxima</button>` : ""}<button class="btn${o.prox ? " ghost" : ""}" ${o.again}>${o.e ? "Repetir" : "Tentar de novo"}</button><button class="btn ghost" ${o.mapa}>Fases</button></div></div>`;
  }
  function checa(k) {
    for (const m of R.at) if (m[3] === k && !R.feitas.includes(m) && prog(R.id, m) >= m[4]) {
      R.feitas.push(m); const g = gs(R.id); if (!g.d.includes(m[0])) { g.d.push(m[0]); S.pay.push([R.id, m[0], COINS[m[1]]]) }
      aviso(`<span>${svgAlvo}</span><div><small>Missão cumprida</small><b>${e(m[2])}</b></div>`); snd("missao"); pinta(); salva();
    }
  }
  const add = (k, n = 1) => { if (!R || R.fim) return; R.k[k] = (R.k[k] || 0) + n; checa(k) };
  const max = (k, v) => { if (!R || R.fim || v <= (R.k[k] || 0)) return; R.k[k] = v; checa(k) };
  function fim(saiu) {   // guarda o que soma entre partidas (vale também quando a pessoa sai no meio)
    if (!R || R.fim) return; R.fim = true; const g = gs(R.id);
    for (const m of R.at) if (m[5] && !R.feitas.includes(m) && R.k[m[3]]) g.c[m[0]] = (g.c[m[0]] || 0) + R.k[m[3]];
    if (!saiu) g.n = (g.n || 0) + 1; R.k = {}; salva();
  }
  /* fim da partida: recorde, medalha, desafio do dia e moedas. Devolve o que o quadro final mostra. */
  function end(id, pts, o = {}) {
    const at = R ? R.at : [], feitas = R ? R.feitas : [], dia = R && R.dia, vals = at.map(m => [m, Math.min(m[4], prog(id, m)), feitas.includes(m)]);
    fim(); const g = gs(id), old = hubBest(id) || 0, vale = o.rank !== false; let rec = false;
    if (vale) rec = hubScore(id, pts) && pts > 0; else if (window.sePlay) sePlay(id);
    const m0 = g.m || 0, m1 = vale ? Math.max(m0, medalha(id, pts)) : m0; g.m = m1;
    const r = { id, pts, rec, old, best: Math.max(old, vale ? pts : 0), vals, m: m1, nova: m1 > m0, dia, vale, mp: medalha(id, pts), coins: 0 };
    if (o.x && o.x > (g.b || 0)) g.b = o.x;
    if (dia) {
      const s = st(), d = hoje(); if (s.day.d !== d) s.day = { d }; r.dOld = s.day.b || 0; s.day.b = Math.max(r.dOld, pts);
      if (sb && user) sb.rpc("score_submit", { p_game: `d${ymd()}-${id}`, p_score: Math.round(pts), p_low: false }).then(() => { }, () => { });
      if (!s.day.ok && pts >= G[id].dia) { s.day.ok = true; S.pay.push(["dia", ymd(), 15]); r.dOk = true }
    }
    publica(id); salva(); paga(); if (rec || r.nova) snd("vitoria");
    if (o.coins && o.src) { r.coins = -1; mgEarn(o.src, o.coins, id[0] + Date.now()).then(n => { r.coins = n || 0; const b = document.querySelector("[data-ak-coins]"); if (b) b.innerHTML = moedas(r) }, () => { }) }
    return r;
  }
  function publica(id) {   // quantas missões a pessoa já fez (aparece na estante do perfil para os amigos)
    const n = gs(id).d.length; if (n && sb && user && gs(id).p !== n) { gs(id).p = n; sb.rpc("score_submit", { p_game: "mis-" + id, p_score: n, p_low: false }).then(() => { }, () => { }) }
  }

  /* ---------- desenho das peças ---------- */
  const COR = [["#64748b", "#334155"], ["#e0a071", "#8a4b22"], ["#e8eef7", "#8494ab"], ["#ffe08a", "#c98a0c"], ["#b8fff0", "#1f9d8b"], ["#d7e3ff", "#5b7cfa"]];
  const medSvg = (n, s = 34) => `<svg class="ak-med" width="${s}" height="${s}" viewBox="0 0 40 40" role="img" aria-label="${n ? "Medalha de " + MED[n] : "Sem medalha"}"><path d="M12 2h7l3 12-7 3zM28 2h-7l-3 12 7 3z" fill="${n ? COR[n][1] : "#475569"}" opacity=".85"/><circle cx="20" cy="25" r="12.5" fill="${COR[n][0]}" stroke="${COR[n][1]}" stroke-width="2.4"/>${n === 5 ? `<path d="M14 23l3-4h6l3 4-6 8z" fill="#fff" stroke="${COR[5][1]}" stroke-width="1.6" stroke-linejoin="round"/>` : n ? `<path d="M20 18.4l2 4.2 4.6.6-3.4 3.1.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.1 4.6-.6z" fill="${COR[n][1]}"/>` : `<path d="M16 25h8" stroke="#94a3b8" stroke-width="2.4" stroke-linecap="round"/>`}</svg>`;
  const svgAlvo = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>`;
  const svgOk = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
  const linha = ([m, v, ok]) => `<li class="n${m[1]}${ok ? " ok" : ""}"><div><span>${e(m[2])}</span><em>${ok ? svgOk : `${num(v)}/${num(m[4])}`}</em></div><i><b style="transform:scaleX(${Math.min(1, v / m[4])})"></b></i></li>`;
  /* faixa embaixo do jogo: as 3 missões do momento e os atalhos */
  function strip(id, extra = "") {
    const n = gs(id).d.length, D = diaria(), eh = D === id, on = R && R.id === id && R.dia;
    return `<section class="ak" data-ak-box="${id}" aria-label="Missões"><header><b>Missões</b><button class="link" data-ak="mis:${id}">${n}/${G[id].mis.length} · ver todas</button></header>
      ${completo(id) ? `<p class="ak-fim">Você fechou este jogo. Título <b>${e(G[id].tit)}</b> conquistado.</p>` : `<ul class="ak-l">${ativas(id).map(m => linha([m, Math.min(m[4], prog(id, m)), false])).join("")}</ul>`}
      <div class="ak-b">${G[id].semDia ? "" : `<button class="btn ${on ? "" : "ghost "}sm" data-ak="dia">${on ? "No desafio do dia" : eh ? "Desafio de hoje" : "Desafio do dia"}</button>`}<button class="btn ghost sm" data-ar-how="${id}">Como jogar</button><button class="btn ghost sm" data-ak="som" aria-pressed="${som()}">${som() ? "Som ligado" : "Som desligado"}</button>${extra}</div></section>`;
  }
  function pinta() { document.querySelectorAll("[data-ak-box]").forEach(b => { const id = b.dataset.akBox, x = b.querySelector(".ak-b [data-ak-x]"); const t = document.createElement("div"); t.innerHTML = strip(id, x ? x.outerHTML : ""); b.replaceWith(t.firstElementChild) }) }
  const moedas = r => r.coins > 0 ? `+${r.coins} Enzola Coins` : r.coins < 0 ? "&nbsp;" : "";
  /* quadro do fim, igual em todos os jogos */
  function over(r, o = {}) {
    const g = G[r.id], pr = g.med[r.m], nx = pr ? `Faltaram ${num(pr - r.pts)} para a medalha de ${MED[r.m + 1]}` : "Você já tem todas as medalhas";
    const t = r.nova ? `Medalha de ${MED[r.m]}!` : r.rec ? "Novo recorde!" : o.t || "Fim de jogo";
    return `<div class="ak-over${r.nova || r.rec ? " festa" : ""}"><div class="ak-top">${medSvg(r.nova ? r.m : r.mp, 46)}<div><h3>${t}</h3><p><b>${num(r.pts)}</b> ${o.un || g.un}${o.sub ? ` · ${o.sub}` : ""}</p></div></div>
      <p class="ak-nx">${r.vale ? `${r.rec && r.old ? `Recorde anterior: ${num(r.old)}. ` : !r.rec ? `Recorde: ${num(r.best)}. ` : ""}${nx}.${o.nx ? ` ${o.nx}.` : ""}` : o.nx ? o.nx + "." : "Neste modo não vale recorde nem medalha."}${r.dia ? `<br><strong>Desafio do dia:</strong> seu melhor hoje é ${num(Math.max(r.dOld || 0, r.pts))}${r.dOk ? " · +15 moedas" : ""}` : ""}</p>
      ${r.vals.length ? `<ul class="ak-l">${r.vals.map(linha).join("")}</ul>` : ""}
      <p class="ak-co" data-ak-coins>${moedas(r)}</p>
      <div class="cg-menu-a"><button class="btn" ${o.again || ""}>Jogar de novo</button><button class="btn ghost" ${r.dia ? `data-ak="rkdia"` : `data-hub-rk="${r.id}"`}>Ranking</button></div></div>`;
  }
  function aviso(h) {
    const s = document.querySelector("body[data-ar-game] .ar-stage, body[data-ar-game] .st-palco, body[data-ar-game] .mgr"); if (!s) return; let f = s.querySelector(".ak-av"); if (!f) { f = document.createElement("div"); f.className = "ak-av"; f.setAttribute("aria-live", "polite"); s.appendChild(f) }
    const d = document.createElement("div"); d.className = "ak-chip"; d.innerHTML = h; f.appendChild(d); setTimeout(() => d.remove(), 2600);
  }

  /* ---------- telas: missões do jogo, estante e desafio do dia ---------- */
  function telaMis(id) {
    const g = G[id], s = gs(id), at = ativas(id), rec = hubBest(id) || 0;
    modalShell(`<h2>${e(g.name)}</h2><p class="sub">${s.d.length} de ${g.mis.length} missões · recorde ${num(rec)}</p>
      <div class="ak-meds">${g.med.map((v, i) => `<div class="${(s.m || 0) > i ? "on" : ""}">${medSvg((s.m || 0) > i ? i + 1 : 0, 38)}<b>${MED[i + 1]}</b><small>${num(v)}</small></div>`).join("")}</div>
      ${[1, 2, 3].map(n => `<h3 class="ak-h">${NIV[n]} <small>${COINS[n]} moedas cada</small></h3><ul class="ak-l">${g.mis.filter(m => m[1] === n).map(m => { const ok = s.d.includes(m[0]); return linha([m, ok ? m[4] : Math.min(m[4], prog(id, m)), ok]).replace('<li class="', `<li class="${ok || at.includes(m) ? "" : "esp "}`) }).join("")}</ul>`).join("")}
      <p class="ak-premio${completo(id) ? " on" : ""}"><b>Prêmio final:</b> título “${e(g.tit)}” no seu perfil${g.fx ? ` e ${e(g.fx)}` : ""}.</p>`, true);
  }
  const GAMES = () => Object.keys(G);
  const cart = (id, b, m, n) => `<button class="ak-tr${n >= G[id].mis.length ? " full" : ""}" ${user && b !== undefined ? `data-ak="mis:${id}"` : ""}>${medSvg(m, 44)}<span><b>${e(G[id].name)}</b><small>${n}/${G[id].mis.length} missões${b ? ` · ${num(b)}` : ""}</small><i><u style="transform:scaleX(${n / G[id].mis.length})"></u></i>${n >= G[id].mis.length ? `<em>${e(G[id].tit)}</em>` : ""}</span></button>`;
  const tot = () => GAMES().reduce((a, i) => a + gs(i).d.length, 0), totM = () => GAMES().reduce((a, i) => a + G[i].mis.length, 0);
  function estante() { modalShell(`<h2>Estante de troféus</h2><p class="sub">${tot()} de ${totM()} missões do Arcade</p><div class="ak-est">${GAMES().map(id => cart(id, hubBest(id) || 0, gs(id).m || 0, gs(id).d.length)).join("")}</div>${st().pay.length ? `<p class="muted ak-pay">${st().pay.reduce((a, p) => a + p[2], 0)} moedas de missões esperando: há um limite por dia, e elas entram sozinhas.</p>` : ""}`, true) }
  const diaria = () => { const L = GAMES().filter(i => !G[i].semDia); return L[Math.floor(Date.parse(hoje() + "T12:00:00Z") / 864e5) % L.length] };   // roda por todos os jogos, um por dia
  let quer = null;
  /* sorteio com semente: no desafio do dia, a partida é igual para todo mundo */
  function rnd() { if (!(R && R.dia)) return Math.random; let a = 0; for (const c of hoje() + R.id) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  async function telaDia() {
    const id = diaria(), d = st().day.d === hoje() ? st().day : {}, on = R && R.dia;
    modalShell(`<h2>Desafio do dia</h2><p class="sub">${e(G[id].name)} · a mesma partida para todo mundo, só hoje</p>
      <div class="ak-dia"><img src="capas/${id}.webp" alt=""><div><p>Seu melhor hoje: <b>${num(d.b)}</b></p><p class="muted">${d.ok ? "Prêmio de hoje garantido. Suba no ranking!" : `Faça ${num(G[id].dia)} ${G[id].un} e ganhe 15 moedas.`}</p><button class="btn" data-ak="${on ? "sairdia" : "jogardia"}">${on ? "Voltar ao jogo normal" : "Jogar o desafio"}</button></div></div>
      <h3 class="ak-h">Ranking de hoje</h3><div class="hub-rk" id="ak-rk"><div class="muted">Carregando…</div></div>`, false);
    const L = await placar(`d${ymd()}-${id}`, d.b), box = $("#ak-rk"); if (!box) return;
    box.innerHTML = L.length ? L.slice(0, 20).map((x, i) => `<div class="hub-rk-r${x.eu ? " me" : ""}"><b class="hub-rk-n">${i + 1}</b><span class="av xs">${avatar(x.a)}</span><span>${nmHTML({ avatar: x.a }, x.n)}${x.eu ? " (você)" : ""}</span><b>${num(x.score)}</b></div>`).join("") : `<div class="hub-rk-empty">Ninguém jogou hoje ainda. Seja o primeiro!</div>`;
  }
  async function placar(jogo, meu) {
    if (!sb || !user) return []; const ids = [user.id, ...(typeof frAccepted === "function" ? frAccepted().map(other) : [])]; let L = [];
    try { const r = await sb.from("game_scores").select("*").eq("game", jogo).in("user_id", ids); if (!r.error) L = r.data || [] } catch (er) { }
    const m = L.find(x => x.user_id === user.id); if (m) m.score = Math.max(m.score, meu || 0); else if (meu) L.push({ user_id: user.id, score: meu });
    return L.map(x => { const eu = x.user_id === user.id, p = eu ? { nickname: nick(), avatar: profile && profile.avatar } : pOf(x.user_id) || {}; return { eu, score: x.score, a: p.avatar, n: p.nickname || p.username || "amigo" } }).sort((a, b) => b.score - a.score);
  }
  /* ranking de amigos de uma parte do jogo (uma música, um minijogo). meu: recorde deste aparelho, que sobe junto */
  async function rank(k, nome, sub, meu) {
    if (!user) return toast("Entre na sua conta para ver o ranking."); modalShell(`<h2>${e(nome)}</h2><p class="sub">${e(sub)}</p><div class="hub-rk" id="ak-rkp"><div class="muted">Carregando…</div></div>`, false);
    if (meu) { hubScore(k, meu); if (sb) sb.rpc("score_submit", { p_game: k, p_score: Math.round(meu), p_low: false }).then(() => { }, () => { }) } const L = await placar(k, meu), b = $("#ak-rkp"); if (!b) return;
    b.innerHTML = L.length ? L.slice(0, 30).map((q, i) => `<div class="hub-rk-r${q.eu ? " me" : ""}"><b class="hub-rk-n">${i + 1}</b><span class="av xs">${avatar(q.a)}</span><span>${nmHTML({ avatar: q.a }, q.n)}${q.eu ? " (você)" : ""}</span><b>${num(q.score)}</b></div>`).join("") : `<div class="hub-rk-empty">Ninguém jogou ainda. Seja o primeiro!</div>`;
  }
  /* cartões na seção Arcade da tela de minigames */
  function hubBox() {
    const id = diaria(), d = st().day.d === hoje() ? st().day : {}; setTimeout(carrega, 400);
    return `<div class="ak-hub"><button data-ak="estante">${medSvg(Math.max(0, ...GAMES().map(i => gs(i).m || 0)), 40)}<span><b>Estante de troféus</b><small>${tot()} de ${totM()} missões</small></span></button><button data-ak="dia">${svgAlvo}<span><b>Desafio do dia</b><small>${e(G[id].name)}${d.b ? ` · seu melhor: ${num(d.b)}` : ""}</small></span></button></div>`;
  }
  /* estante no perfil (o seu e o dos amigos): lê o ranking, que amigos já podem ver */
  function perfil(id) {
    const eu = user && id === user.id; setTimeout(async () => {
      if (!sb) return; let L = []; try { const r = await sb.from("game_scores").select("game,score").eq("user_id", id); if (!r.error) L = r.data || [] } catch (er) { }
      const v = g => (L.find(x => x.game === g) || {}).score || 0;
      const J = GAMES().map(g => { const b = Math.max(v(g), eu ? hubBest(g) || 0 : 0); return [g, b, medalha(g, b), Math.min(12, Math.max(v("mis-" + g), eu ? gs(g).d.length : 0))] }).filter(x => x[2] || x[3]);
      const box = document.querySelector(`[data-ak-perfil="${id}"]`); if (!box || !J.length) return; 
      J.sort((a, b) => b[2] - a[2] || b[3] - a[3]); const mais = J.length - 6;
      box.innerHTML = `<div class="ak-pf"><b>Arcade</b>${J.map((x, i) => `<span class="${i > 5 ? "x" : ""}" title="${e(G[x[0]].name)}: ${x[2] ? MED[x[2]] : "sem medalha"}, ${x[3]}/12 missões">${medSvg(x[2], 30)}<small>${e(G[x[0]].s)}</small></span>`).join("")}${eu ? `<button class="link" data-ak="estante">${mais > 0 ? `Ver as ${J.length}` : "Ver estante"}</button>` : mais > 0 ? `<button class="link" data-ak="pfmais" aria-expanded="false">Ver as ${J.length}</button>` : ""}</div>`;
    }, 30);
    return `<div data-ak-perfil="${id}"></div>`;
  }

  /* ---------- sons (feitos na hora, sem arquivos) e vibração ---------- */
  let ac = null; const som = () => lsGet("ark-som") !== false;
  function nota(f, t, d, v = .06, tipo = "triangle", f2) {
    const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d);
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .008); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + d + .02);
  }
  const ESC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], SONS = {
    asa: () => nota(320, 0, .09, .035, "sine", 520), pulo: () => nota(260, 0, .14, .05, "sine", 520), pulo2: () => nota(420, 0, .14, .05, "sine", 760), ponto: () => nota(880, 0, .07, .03),
    fruta: n => nota(523 * 2 ** (ESC[Math.min(10, n || 0)] / 12), 0, .12, .05), ouro: () => [0, 4, 7, 12].forEach((s, i) => nota(659 * 2 ** (s / 12), i * .05, .14, .05)),
    raspao: () => nota(1200, 0, .1, .03, "sawtooth", 1900), poder: () => [0, 5, 12].forEach((s, i) => nota(392 * 2 ** (s / 12), i * .07, .2, .05, "square")), bate: () => { nota(170, 0, .25, .12, "square", 50); nota(90, .02, .3, .1, "sawtooth", 40) },
    quebra: () => nota(240, 0, .1, .07, "square", 80), gelo: () => nota(1500, 0, .3, .04, "sine", 700), mundo: () => [0, 7, 12].forEach((s, i) => nota(440 * 2 ** (s / 12), i * .09, .22, .04)),
    missao: () => [0, 4, 7, 12, 16].forEach((s, i) => nota(523 * 2 ** (s / 12), i * .07, .22, .05)), vitoria: () => [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => nota(392 * 2 ** (s / 12), i * .1, .28, .05)), vira: () => nota(520, 0, .05, .025, "triangle", 720), junta: n => nota(196 * 2 ** (ESC[Math.min(10, n || 0)] / 12), 0, .16, .06), torre: n => nota(262 * 2 ** (ESC[(n || 0) % 11] / 12), 0, .3, .07),
  };
  function snd(k, n) {
    if (!som() || !SONS[k] || document.hidden) return;
    try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A() } if (ac.state === "suspended") ac.resume(); SONS[k](n) } catch (er) { }
  }
  const vib = p => { if (som() && navigator.vibrate) try { navigator.vibrate(p) } catch (er) { } };

  /* ---------- skin equipada dentro do jogo ---------- */
  /* onde o corpo do hipopótamo fica dentro da imagem de cada skin (esquerda, topo e largura, em frações da largura): chapéu e capa não mudam o tamanho nem o lugar dele */
  const POS = {chef:[-0.004,0.45,0.971],mago:[-0.004,0.578,1.006],pirata:[-0.004,0.35,1.009],cauboi:[-0.004,0.312,0.883],fone:[-0.004,0.187,1.009],cavalheiro:[-0.004,0.436,0.971],festeiro:[-0.041,0.405,0.777],heroi:[0.09,0.022,0.904],rei:[0.243,0.29,0.761],colecionador:[-0.004,0.303,1.009],esportista:[-0.004,0.011,1.009],formado:[-0.004,0.29,1.009],palhaco:[0.034,0.447,0.977],noel:[-0.004,0.288,0.967],coelho:[-0.033,0.498,0.979],crianca:[0.041,0.368,0.948],caipira:[-0.004,0.276,0.992],bruxo:[0.177,0.37,0.82],folia:[0.033,0.522,0.955],reveillon:[-0.035,0.283,1.033],boia:[0.079,0.042,0.772],flores:[-0.035,0.186,1.033],paixao:[-0.044,0.417,1.042],gamer:[-0.004,0.187,1.009],brasil:[-0.031,0.273,0.925],aniversario:[0.199,0.273,0.801],gala:[0.0,0.103,0.997],noiva:[0.183,0.102,0.817],cineasta:[0.182,0.177,0.818]};
  function por(cx, sk, x, pe, w, esc = 1) {   // desenha com o corpo de largura w, centro em x e pés em pe
    const im = sk.img; if (!(im.complete && im.naturalWidth)) return false; const p = POS[sk.id], W = p ? w / p[2] : w, h = W * im.naturalHeight / im.naturalWidth;
    p ? cx.drawImage(mgSprite(im, W * esc), x - w / 2 - p[0] * W, pe - w * 1.17 - p[1] * W, W, h) : cx.drawImage(mgSprite(im, W * esc), x - w / 2, pe - h, W, h); return true;
  }
  function skin(base = "jogos/enzola.webp") { try { lg = lg || lgLoad(); const s = skinOf(lg.skin); if (s.kind === "hip" && s.id !== "classico" && skinHas(s.id)) return { id: s.id, img: mgImg(s.img) } } catch (er) { } return { id: "classico", img: mgImg(base) } }

  /* ---------- cliques ---------- */
  document.addEventListener("click", async ev => {
    const b = ev.target.closest && ev.target.closest("[data-ak]"); if (!b) return; const [a, v] = b.dataset.ak.split(":"); if (a === "pfmais") { const c = b.closest(".ak-pf"), on = c.classList.toggle("tudo"); b.setAttribute("aria-expanded", on); b.textContent = on ? "Mostrar menos" : `Ver as ${c.querySelectorAll("span").length}`; return }
    if (a === "som") { lsSet("ark-som", !som()); pinta(); if (som()) snd("ouro"); return }
    window.dispatchEvent(new Event("ak-pausa"));
    if (a === "mis") telaMis(v); else if (a === "estante") estante(); else if (a === "dia" || a === "rkdia") telaDia();
    else if (a === "jogardia") { const id = diaria(); closeModal(); await hubGo(id); quer = id; if (AR_EXT[id] && hub.cur === id && $("#x-root")) AR_EXT[id].mount($("#x-root")) }
    else if (a === "sairdia") { closeModal(); const id = R && R.id; quer = null; fim(true); R = null; if (id && $("#x-root")) AR_EXT[id].mount($("#x-root")) }
  });
  const sair = () => { fim(true); R = null; quer = null };
  const aberto = () => !!(R && document.querySelector(`[data-ak-box="${R.id}"]`));
  return { G, MED, medalha, start, add, max, end, over, strip, pinta, sair, aberto, rnd, snd, vib, skin, por, POS, aviso, medSvg, completo, gs, st, carrega, paga, placar, rank, hubBox, perfil, ativas, junta, diaria, estrela, vencidas, ganhou, estSvg, mapa, overFase, get dia() { return !!(R && R.dia) || quer != null }, medalha };
})();
