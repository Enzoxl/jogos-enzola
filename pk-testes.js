/* Ferramentas — Testes: quizzes de personalidade (diversão) e avaliações de triagem (sérias).
   Quizzes: cada resposta soma pontos para um ou mais resultados; ganha o resultado com mais pontos.
   Avaliação: AQ-10 (Autism Research Centre, Universidade de Cambridge), versão para adultos. Não é diagnóstico e nada é salvo. */
(function () {
  let root = null, view = { id: null };
  const back = "";
  const cod = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), dec = t => { try { return JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/"))))) } catch (e) { return null } };
  const eu = () => user ? (typeof nick === "function" && nick()) || uname() : "Eu", link = (id, o) => `${location.origin}${location.pathname}#pacote/testes/${id}/c/${cod(o)}`;
  /* imagem do resultado, pronta para o feed */
  async function imagem({ top, tit, txt, img, emo, bars, cor }) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), F = "Figtree,system-ui,'Apple Color Emoji','Noto Color Emoji',sans-serif"; c.width = 1080; c.height = 1350; const g = x.createLinearGradient(0, 0, 700, 1350); g.addColorStop(0, cor || "#3b3fc4"); g.addColorStop(1, "#0b1026"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350); x.textAlign = "center"; x.fillStyle = "rgba(255,255,255,.85)";
    const q = (t, f, y, lh, w = 900, m = 9) => { x.font = f; tlQuebra(x, t, w, m).forEach(l => { x.fillText(l, 540, y); y += lh }); return y }; let y = q(top, `600 38px ${F}`, 110, 48, 900, 2) + 20;
    if (img) try { const im = await PKU.foto(img), k = Math.min(430 / im.naturalWidth, 430 / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; x.drawImage(im, 540 - w / 2, y, w, h); y += h + 90 } catch (e) { emo = emo || "🦛" } if (!img && emo) { x.font = `220px ${F}`; x.fillText(emo, 540, y + 210); y += 340 }
    x.fillStyle = "#fff"; y = q(tit, `800 76px ${F}`, y, 84, 960, 3) + 6; x.fillStyle = "rgba(255,255,255,.88)"; if (txt) y = q(txt, `500 36px ${F}`, y, 50, 880, bars ? 3 : 7) + 14;
    if (bars) for (const [a, v, b] of bars) { x.font = `700 28px ${F}`; x.fillStyle = "rgba(255,255,255,.9)"; x.textAlign = "left"; x.fillText(a, 110, y); x.textAlign = "right"; x.fillText(b, 970, y); x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.roundRect ? x.roundRect(110, y + 16, 860, 16, 8) : x.rect(110, y + 16, 860, 16); x.fill(); x.fillStyle = "#facc15"; x.beginPath(); x.arc(110 + 860 * (50 + v / 2) / 100, y + 24, 17, 0, 7); x.fill(); y += 92; x.textAlign = "center" }
    x.textAlign = "center"; x.fillStyle = "rgba(255,255,255,.6)"; x.font = `600 28px ${F}`; x.fillText("Faça o seu em Jogos Enzola › Testes", 540, 1300); return new Promise(r => c.toBlob(r, "image/png"));
  }
  const convida = (id, n, o) => PKU.enviar("o convite do teste", async () => link(id, o), `Fiz o teste “${n}”. Faça o seu e veja o quanto a gente combina:`);
  window.TST = { imagem, convida, eu, dec };
  const IMG = id => id === "classico" ? "hipopotamo.webp" : `loja/h-${id}.webp`;
  /* ---------- quizzes de diversão ---------- */
  const QZ = [
    { id: "enzola", e: "🦛", n: "Qual personagem do Movimento Enzola você é?", d: "Descubra qual hipopótamo do Movimento Enzola tem a sua cara.",
      r: {
        classico: { n: "Enzola", img: IMG("classico"), t: "O original, o gênio contemporâneo. Tranquilo, de boa na lagoa, mas todo mundo sabe que você é a alma do grupo. Não precisa de fantasia: você já é a lenda." },
        festeiro: { n: "Festeiro", img: IMG("festeiro"), t: "Onde você chega, a festa começa. Conhece todo mundo, puxa o coro e nunca deixa o rolê morrer. O grupo sem você é só uma reunião." },
        chef: { n: "Chef", img: IMG("chef"), t: "Você resolve tudo com comida boa. Cuida dos amigos, inventa receita do nada e acha que todo problema melhora depois de um lanche caprichado." },
        fone: { n: "DJ de fone", img: IMG("fone"), t: "Vive com trilha sonora própria. Foca no que gosta, tem gosto musical refinado e às vezes some no seu mundo, mas volta com a playlist perfeita." },
        pirata: { n: "Pirata", img: IMG("pirata"), t: "Aventureiro de carteirinha. Topa qualquer rolê novo, adora explorar e sempre tem uma história absurda pra contar." },
        mago: { n: "Mago", img: IMG("mago"), t: "Misterioso e criativo. Ninguém entende como, mas você sempre tira uma solução da cartola. Pensa diferente, e isso é seu superpoder." },
        heroi: { n: "Super-herói", img: IMG("heroi"), t: "O primeiro a ajudar quando dá ruim. Corajoso, protetor e com senso de justiça afiado. Seus amigos sabem que podem contar com você." },
        rei: { n: "Enzola King", img: IMG("rei"), t: "Nasceu pra liderar. Tem presença, toma decisão rápido e gosta das coisas do seu jeito. Majestade, o grupo aguarda suas ordens." },
      },
      q: [
        ["Sexta à noite, o plano é…", [["Festa até tarde", { festeiro: 2, fone: 1 }], ["Cozinhar algo especial", { chef: 2 }], ["Maratona de jogos no sofá", { classico: 2 }], ["Um rolê aleatório que ninguém planejou", { pirata: 2, mago: 1 }]]],
        ["Qual trilha sonora combina com você?", [["Funk ou pagode no talo", { festeiro: 2 }], ["Eletrônica no fone, de olhos fechados", { fone: 2 }], ["Trilha de filme épico", { heroi: 2, rei: 1 }], ["Qualquer uma, desde que eu possa cantar junto", { classico: 1, chef: 1 }]]],
        ["Escolha um superpoder:", [["Magia de verdade", { mago: 2 }], ["Voar e salvar as pessoas", { heroi: 2 }], ["Todo mundo obedecer você", { rei: 2 }], ["Comer de tudo sem passar mal", { chef: 2 }]]],
        ["Seu lugar favorito:", [["Um navio em mar aberto", { pirata: 2 }], ["Um castelo enorme", { rei: 2, mago: 1 }], ["Uma cozinha bem equipada", { chef: 2 }], ["Uma lagoa tranquila", { classico: 2 }]]],
        ["Seus amigos dizem que você é…", [["O engraçado do grupo", { festeiro: 2, classico: 1 }], ["O misterioso", { mago: 2 }], ["O líder", { rei: 2, heroi: 1 }], ["O que some com o fone de ouvido", { fone: 2 }]]],
        ["Lanche perfeito:", [["Hambúrguer feito por mim", { chef: 2 }], ["Pipoca vendo filme", { classico: 2 }], ["Um banquete digno de rei", { rei: 2 }], ["Fruta exótica de uma ilha qualquer", { pirata: 2 }]]],
        ["Deu um problemão. Você…", [["Inventa uma solução criativa", { mago: 2 }], ["Parte pra cima e resolve", { heroi: 2, pirata: 1 }], ["Faz uma festa e esquece", { festeiro: 2 }], ["Coloca o fone e foca até resolver", { fone: 2 }]]],
      ] },
    { id: "politico", e: "🏛️", n: "Qual figura política da história você é?", d: "Personalidade, não ideologia: veja com qual líder histórico você mais se parece.",
      note: "Quiz de personalidade, só de brincadeira. Cada figura histórica também tomou decisões muito criticadas; o resultado fala do seu jeito de ser, não de opinião política.",
      r: {
        jk: { n: "Juscelino Kubitschek", e: "🏗️", t: "Presidente do Brasil (1956–1961) do “50 anos em 5”, que tirou Brasília do papel. Como ele, você é otimista, pensa grande e adora começar projetos ambiciosos." },
        dpedro2: { n: "Dom Pedro II", e: "📚", t: "Imperador do Brasil por quase 50 anos, apaixonado por ciência, livros e novidades como a fotografia e o telefone. Você é curioso, estudioso e quer saber de tudo." },
        lincoln: { n: "Abraham Lincoln", e: "🎩", t: "Presidente dos EUA durante a Guerra Civil, que levou ao fim da escravidão no país. Você é paciente, firme nas suas convicções e conta ótimas histórias." },
        churchill: { n: "Winston Churchill", e: "🎙️", t: "Primeiro-ministro britânico na Segunda Guerra, famoso pelos discursos. Você é teimoso, não desiste fácil e tem uma resposta afiada pra tudo." },
        mandela: { n: "Nelson Mandela", e: "🕊️", t: "Passou 27 anos preso e se tornou o primeiro presidente negro da África do Sul, apostando na reconciliação. Você é paciente, perdoa e une as pessoas." },
        isabel: { n: "Princesa Isabel", e: "📜", t: "Como regente do Império, assinou a Lei Áurea em 1888. Você toma decisões importantes quando chega a hora, mesmo sabendo que vão custar caro." },
        tiradentes: { n: "Tiradentes", e: "⚔️", t: "Símbolo da Inconfidência Mineira, que sonhava com um Brasil independente. Você é idealista, corajoso e defende o que acredita até o fim." },
        ulysses: { n: "Ulysses Guimarães", e: "🤝", t: "Presidiu a Assembleia que escreveu a Constituição de 1988. Você é o mestre do diálogo: negocia, escuta todo mundo e faz o acordo sair." },
      },
      q: [
        ["Num trabalho em grupo, você é quem…", [["Tem a ideia grande e ambiciosa", { jk: 2, tiradentes: 1 }], ["Junta todo mundo e acalma as brigas", { mandela: 2, ulysses: 1 }], ["Pesquisa tudo antes de decidir", { dpedro2: 2, lincoln: 1 }], ["Assume o comando quando dá tudo errado", { churchill: 2, isabel: 1 }]]],
        ["Fim de semana ideal:", [["Museu, livro e aprender algo novo", { dpedro2: 2 }], ["Viajar e conhecer uma cidade nova", { jk: 2 }], ["Churrasco com muito papo e debate", { ulysses: 2, churchill: 1 }], ["Ajudar numa causa ou voluntariado", { mandela: 2, isabel: 1 }]]],
        ["Alguém discorda de você. Você…", [["Escuta e procura um meio-termo", { ulysses: 2, mandela: 1 }], ["Defende sua ideia até o fim", { churchill: 2, tiradentes: 1 }], ["Argumenta com calma e com fatos", { lincoln: 2, dpedro2: 1 }], ["Deixa pra lá, tem coisa mais importante", { isabel: 1, lincoln: 1 }]]],
        ["Qual frase é a sua cara?", [["“Bora fazer acontecer, e rápido!”", { jk: 2 }], ["“Nunca, nunca desista.”", { churchill: 2 }], ["“O certo é o certo, mesmo que custe caro.”", { isabel: 2, lincoln: 1 }], ["“Liberdade, ainda que tardia.”", { tiradentes: 2 }]]],
        ["Escolha um superpoder:", [["Paciência infinita", { mandela: 2, lincoln: 2 }], ["Saber tudo de tudo", { dpedro2: 2 }], ["Convencer qualquer pessoa", { ulysses: 2, churchill: 1 }], ["Construir qualquer coisa num estalo", { jk: 2, tiradentes: 1 }]]],
        ["Quando vê algo injusto, você…", [["Luta contra, mesmo sozinho", { tiradentes: 2, lincoln: 1 }], ["Usa sua posição pra mudar as regras", { isabel: 2, ulysses: 1 }], ["Conversa até todo mundo concordar", { mandela: 2 }], ["Faz um discurso que ninguém esquece", { churchill: 2 }]]],
        ["Escolha um lugar:", [["Uma cidade nova vista de cima", { jk: 2 }], ["Uma biblioteca antiga", { dpedro2: 2 }], ["Uma cidadezinha histórica de Minas", { tiradentes: 2 }], ["Um plenário lotado", { ulysses: 2, lincoln: 1 }]]],
        ["Seu maior defeito:", [["Teimosia", { churchill: 2, tiradentes: 1 }], ["Gastar além da conta", { jk: 2 }], ["Demorar pra decidir", { lincoln: 2, dpedro2: 1 }], ["Confiar demais nas pessoas", { mandela: 1, isabel: 2 }]]],
      ] },
    { id: "gamer", e: "🎮", n: "Que tipo de gamer você é?", d: "Tryhard, explorador, colecionador… qual é o seu estilo de jogar?",
      r: {
        tryhard: { n: "Tryhard", e: "🏆", t: "Você joga pra ganhar. Treina, estuda as metas e não descansa até subir de elo. Perder? Só se for pra aprender." },
        explorador: { n: "Explorador", e: "🗺️", t: "O mapa existe pra ser descoberto. Você entra em toda caverna, lê todo bilhete e conhece o lore melhor que os devs." },
        colecionador: { n: "Colecionador", e: "💎", t: "100% ou nada. Conquistas, skins, itens raros: se dá pra coletar, você vai ter. Sua biblioteca é um museu." },
        chill: { n: "Gamer chill", e: "🌿", t: "Jogo pra relaxar. Fazendinha, construção, música boa e zero estresse. Você joga no seu ritmo e é feliz assim." },
        estrategista: { n: "Estrategista", e: "♟️", t: "Pensa três jogadas à frente. Ama estratégia, puzzles e planejar o combo perfeito antes de agir." },
        social: { n: "Gamer social", e: "🎉", t: "O jogo é só desculpa pra estar com a galera. Call ligada, risada garantida e o melhor momento é o caos do squad." },
      },
      q: [
        ["Comprou um jogo novo. Primeira coisa que você faz:", [["Já vai pro ranqueado", { tryhard: 2 }], ["Sai andando pelo mapa", { explorador: 2 }], ["Abre a lista de conquistas", { colecionador: 2 }], ["Chama os amigos pra jogar junto", { social: 2 }]]],
        ["Gênero favorito:", [["Competitivo (FPS, MOBA)", { tryhard: 2, social: 1 }], ["Mundo aberto e RPG", { explorador: 2 }], ["Estratégia e puzzle", { estrategista: 2 }], ["Simulação e construção", { chill: 2 }]]],
        ["Você perdeu 5 partidas seguidas. E aí?", [["Mais uma, eu vou virar isso", { tryhard: 2 }], ["Vou analisar o que deu errado", { estrategista: 2 }], ["Troco pra um jogo tranquilo", { chill: 2 }], ["Tá tudo bem, a call tá rindo", { social: 2 }]]],
        ["O que te dá mais orgulho?", [["Subir de elo", { tryhard: 2 }], ["Platinar um jogo", { colecionador: 2 }], ["Descobrir um segredo escondido", { explorador: 2 }], ["Uma jogada genial que eu planejei", { estrategista: 2 }]]],
        ["Na loja do jogo, você…", [["Compra a skin mais rara", { colecionador: 2 }], ["Só compra o que ajuda a ganhar", { tryhard: 1, estrategista: 1 }], ["Nem abre", { explorador: 1, chill: 1 }], ["Combina skin com os amigos", { social: 2 }]]],
        ["Jogo perfeito pra um domingo:", [["Stardew Valley ou Minecraft", { chill: 2 }], ["Um RPG gigante", { explorador: 2 }], ["Xadrez ou estratégia", { estrategista: 2 }], ["Party game com a galera", { social: 2 }]]],
      ] },
    { id: "personagem", e: "🦸", n: "Qual personagem de videogame você é?", d: "Mario, Kratos, Geralt, Ellie, Steve… 16 heróis dos games. Qual tem a sua cara?",
      r: {
        mario: { n: "Mario", e: "🍄", t: "Alegre, prestativo e sempre pronto pra ajudar. Você encara qualquer desafio com um sorriso e não deixa ninguém pra trás." },
        luigi: { n: "Luigi", e: "👻", t: "Medroso? Talvez. Leal? Demais. Você fica na sombra de alguém às vezes, mas quando precisa, mostra que é tão bom quanto." },
        link: { n: "Link", e: "🗡️", t: "Fala pouco e faz muito. Você é corajoso, curioso e adora explorar cada cantinho antes de seguir em frente." },
        sonic: { n: "Sonic", e: "💨", t: "Rápido, confiante e sem paciência pra esperar. Vive no seu próprio ritmo e odeia ficar parado." },
        kratos: { n: "Kratos", e: "🪓", t: "Cara fechada, coração gigante. Você é intenso, protetor com quem ama e não leva desaforo pra casa." },
        pikachu: { n: "Pikachu", e: "⚡", t: "Carismático e cheio de energia. Todo mundo gosta de você, mas cuidado: quando irrita, solta um choque." },
        lara: { n: "Lara Croft", e: "🏺", t: "Inteligente e destemida. Você ama história, mistérios e uma boa aventura, de preferência em lugar que ninguém foi." },
        chief: { n: "Master Chief", e: "🪖", t: "O líder que resolve. Disciplinado, focado na missão e sempre a pessoa certa quando a situação aperta." },
        kirby: { n: "Kirby", e: "🌸", t: "Fofo por fora, fortíssimo por dentro. Você é doce, ama comer e surpreende todo mundo quando leva a sério." },
        steve: { n: "Steve", e: "⛏️", t: "Construtor nato. Você é prático, criativo e transforma qualquer coisinha num projeto incrível. Sem pressa, bloco por bloco." },
        crash: { n: "Crash Bandicoot", e: "🌀", t: "Caos puro e muita alegria. Você é desastrado, engraçado e gira pra resolver tudo (às vezes dá certo)." },
        geralt: { n: "Geralt de Rívia", e: "🐺", t: "Sério, experiente e com um humor seco que pouca gente pega. Resolve problemas dos outros, mas sempre do seu jeito." },
        arthur: { n: "Arthur Morgan", e: "🤠", t: "Durão por fora, sensível por dentro. Leal até o fim ao seu grupo e cheio de reflexões que ninguém espera de você." },
        ellie: { n: "Ellie", e: "🎸", t: "Sobrevivente com senso de humor. Você é forte, sarcástico na medida e protege quem ama com unhas e dentes." },
        yoshi: { n: "Yoshi", e: "🦖", t: "O parceiro perfeito. Sempre disposto a carregar os amigos (literalmente) e feliz com qualquer frutinha." },
        ezio: { n: "Ezio Auditore", e: "🦅", t: "Charmoso, ágil e estrategista. Você planeja tudo nas sombras e aparece na hora certa pra fazer bonito." },
      },
      q: [
        ["Como você começa o dia?", [["Animado, pronto pra tudo", { mario: 2, pikachu: 1, yoshi: 1 }], ["Correndo, já atrasado", { sonic: 2, crash: 1 }], ["Café da manhã reforçado", { kirby: 2, yoshi: 1 }], ["Em silêncio, focado", { chief: 2, geralt: 1, kratos: 1 }]]],
        ["Seu passeio ideal:", [["Ruínas antigas e mistérios", { lara: 2 }], ["Floresta pra explorar", { link: 2, steve: 1 }], ["Cavalgar sem destino", { arthur: 2, geralt: 1 }], ["Corrida, bike, adrenalina", { sonic: 2, crash: 1 }]]],
        ["Alguém mexe com seu amigo. Você…", [["Parte pra cima na hora", { kratos: 2, ellie: 1 }], ["Defende com estratégia", { chief: 1, ezio: 2 }], ["Solta uma resposta elétrica", { pikachu: 2, geralt: 1 }], ["Ajuda a resolver numa boa", { mario: 2, luigi: 1 }]]],
        ["Escolha um item:", [["Espada e escudo", { link: 2, geralt: 1 }], ["Machado gigante", { kratos: 2 }], ["Picareta", { steve: 2 }], ["Violão", { ellie: 2 }]]],
        ["Seu jeito de falar:", [["Quase não falo", { link: 2, chief: 1 }], ["Falo rápido demais", { sonic: 2, crash: 1 }], ["Grito “bora!” toda hora", { mario: 2 }], ["Comentários secos e irônicos", { geralt: 2, ellie: 1 }]]],
        ["Comida favorita:", [["Massa bem caprichada", { mario: 1, luigi: 2 }], ["Qualquer coisa, e muito", { kirby: 2 }], ["Frutas", { yoshi: 2, crash: 1 }], ["Feijão no fogo de chão", { arthur: 1, geralt: 1 }]]],
        ["Na hora do medo, você…", [["Treme, mas vai", { luigi: 2 }], ["Medo? Que medo?", { kratos: 1, chief: 1, sonic: 1 }], ["Faz uma piada pra aliviar", { ellie: 2, crash: 1 }], ["Analisa e acha uma saída", { lara: 2, ezio: 1 }]]],
        ["O que mais te define?", [["Coragem", { lara: 2, link: 1 }], ["Lealdade", { arthur: 1, yoshi: 1, luigi: 1 }], ["Criatividade", { steve: 2 }], ["Fofura (perigosa)", { kirby: 2, pikachu: 2 }]]],
        ["Num time, você é…", [["O líder da missão", { chief: 2 }], ["O que explora e acha o caminho", { lara: 1, link: 1, steve: 1 }], ["O mascote que todo mundo ama", { pikachu: 1, kirby: 1, yoshi: 2 }], ["O que puxa todo mundo pra frente", { mario: 1, crash: 1, sonic: 1 }]]],
        ["Seu estilo:", [["Capa e capuz", { ezio: 2 }], ["Chapéu de caubói", { arthur: 2 }], ["Boné e macacão", { mario: 1, luigi: 2 }], ["Bermuda e tênis", { crash: 2, sonic: 1 }]]],
        ["Problema difícil? Você…", [["Constrói uma solução do zero", { steve: 2 }], ["Usa a experiência de anos", { geralt: 2, arthur: 1 }], ["Vai no instinto", { kratos: 1, crash: 2 }], ["Sobe no lugar mais alto pra ver melhor", { ezio: 2, lara: 1 }]]],
        ["Música pra jogar:", [["Trilha épica orquestrada", { kratos: 1, chief: 2, geralt: 1 }], ["Country / sertanejo raiz", { arthur: 2 }], ["Algo animado e chiclete", { pikachu: 2, kirby: 1, yoshi: 1 }], ["Rock/indie no violão", { ellie: 2 }]]],
      ] },
    { id: "jogo", e: "🕹️", n: "Que jogo você seria?", d: "Se você fosse um jogo, qual seria?",
      r: {
        minecraft: { n: "Minecraft", e: "⛏️", t: "Criativo e livre. Você constrói o próprio mundo do zero e transforma qualquer bloco em obra-prima." },
        gta: { n: "GTA", e: "🚗", t: "Caótico (no bom sentido). Imprevisível, cheio de energia e sempre aprontando alguma." },
        stardew: { n: "Stardew Valley", e: "🌾", t: "Paz e rotina boa. Você cuida das suas coisas com carinho e é o amigo que todo mundo quer por perto." },
        elden: { n: "Elden Ring", e: "⚔️", t: "Persistente demais. Cai 50 vezes e levanta 51. Desafio difícil é com você." },
        fc: { n: "EA Sports FC", e: "⚽", t: "Competitivo e boleiro. Ama uma disputa, uma resenha e não aceita perder pro amigo." },
        sims: { n: "The Sims", e: "🏠", t: "Planeja a vida dos outros (e a sua) nos mínimos detalhes. Ama decorar, criar histórias e um drama." },
        amongus: { n: "Among Us", e: "🚀", t: "Desconfiado e ótimo de lábia. Ninguém sabe se você é tripulante ou impostor." },
        fortnite: { n: "Fortnite", e: "🪂", t: "Sempre na moda: dancinha, skin nova e energia lá em cima. Você é puro estilo e diversão." },
      },
      q: [
        ["Seu ritmo de vida:", [["Tranquilo e organizado", { stardew: 2, sims: 1 }], ["Caótico e divertido", { gta: 2, fortnite: 1 }], ["Focado em superar desafios", { elden: 2 }], ["Criando coisas o tempo todo", { minecraft: 2 }]]],
        ["Num jogo com os amigos, você…", [["Desconfia de todo mundo", { amongus: 2 }], ["Quer ganhar a qualquer custo", { fc: 2, elden: 1 }], ["Faz dancinha na vitória", { fortnite: 2 }], ["Monta a base do grupo", { minecraft: 2 }]]],
        ["Um sábado perfeito:", [["Futebol com a galera", { fc: 2 }], ["Decorar o quarto", { sims: 2 }], ["Cuidar das plantas", { stardew: 2 }], ["Sair sem rumo pela cidade", { gta: 2 }]]],
        ["Você é bom em…", [["Mentir no jogo (só no jogo!)", { amongus: 2 }], ["Não desistir nunca", { elden: 2 }], ["Construir e criar", { minecraft: 2, sims: 1 }], ["Seguir as tendências", { fortnite: 2 }]]],
        ["O que te irrita mais?", [["Perder no último minuto", { fc: 2 }], ["Rotina chata", { gta: 2 }], ["Bagunça", { sims: 2, stardew: 1 }], ["Alguém mentindo pra você", { amongus: 1, elden: 1 }]]],
        ["Escolha um bicho:", [["Galinha da fazenda", { stardew: 2 }], ["Lobo solitário", { elden: 2 }], ["Papagaio que fala demais", { amongus: 1, gta: 1 }], ["Gato que faz o que quer", { sims: 1, minecraft: 1, fortnite: 1 }]]],
        ["Seu lema:", [["“Se dá pra imaginar, dá pra construir.”", { minecraft: 2 }], ["“Vem que tem!”", { fortnite: 2, fc: 1 }], ["“Calma que tudo se ajeita.”", { stardew: 2 }], ["“Quem desconfia, vive mais.”", { amongus: 2 }]]],
      ] },
  ];
  /* ---------- avaliações (sérias) ---------- */
  const AV = [{ id: "aq10", e: "🧩", n: "Teste de traços autistas (AQ-10)", d: "Triagem de Cambridge para adultos, com 10 perguntas. Não é diagnóstico e nada é salvo." }];

  /* ---------- tela inicial ---------- */
  function home() {
    const last = (() => { try { return JSON.parse(localStorage.getItem("ts-last") || "{}") } catch (e) { return {} } })();
    const card = (t, serious) => `<button class="ts-card${serious ? " sv" : ""}" data-ts-open="${t.id}"><span class="ts-e">${t.e}</span><span class="ts-tx"><b>${esc(t.n)}</b><small>${esc(t.d)}</small>${!serious && last[t.id] ? `<em>Seu último resultado: ${esc(last[t.id])}</em>` : ""}</span></button>`;
    root.innerHTML = `<div class="ts">      <button class="ts-feat" data-ts-open="ideologia"><span class="ts-fe">🧭</span><span class="ts-ft"><b>Teste político completo</b><em>Bússola política, 5 eixos, ideologia mais próxima, seu governo ideal, 11 temas e estilo de pensamento.</em>${last.ideologia ? `<i>Seu último resultado: ${esc(last.ideologia)}</i>` : ""}</span><span class="ts-fgo">Fazer o teste →</span></button>
      <h4 class="ts-h">🎭 Quizzes de personalidade <small>só diversão</small></h4><div class="ts-grid">${QZ.map(t => card(t)).join("")}</div>
      <h4 class="ts-h">🩺 Avaliações <small>triagem séria · não é diagnóstico</small></h4><div class="ts-grid">${AV.map(t => card(t, 1)).join("")}</div></div>`;
  }
  /* ---------- motor dos quizzes ---------- */
  function quiz() {
    const t = QZ.find(x => x.id === view.id), i = view.step;
    if (i < t.q.length) {
      const [txt, opts] = t.q[i];
      root.innerHTML = `${back}<div class="aq">${view.cmp ? `<p class="ts-cv">${esc(view.cmp.n)} já fez. Responda para comparar!</p>` : ""}<div class="aq-bar"><i style="width:${i / t.q.length * 100}%"></i></div><small class="aq-n">Pergunta ${i + 1} de ${t.q.length}</small>
        <div class="aq-card"><p class="aq-q">${esc(txt)}</p><div class="aq-opts">${opts.map(([o], k) => `<button class="aq-o${view.ans[i] === k ? " on" : ""}" data-ts-a="${k}">${esc(o)}</button>`).join("")}</div></div>
        <div class="aq-nav">${i ? `<button class="btn ghost sm" data-ts-prev>← Voltar</button>` : `<span></span>`}</div></div>`;
      return;
    }
    const sc = {}; Object.keys(t.r).forEach(k => sc[k] = 0);
    view.ans.forEach((a, qi) => { const w = t.q[qi][1][a][1]; for (const k in w) sc[k] += w[k] });
    const max = Math.max(...Object.values(sc)), win = Object.keys(sc).filter(k => sc[k] === max), k = win[view.tie % win.length], r = t.r[k];
    const tot = Object.values(sc).reduce((a, b) => a + b, 0) || 1, top = Object.keys(sc).filter(x => x !== k).sort((a, b) => sc[b] - sc[a]).slice(0, 2);
    try { const L = JSON.parse(localStorage.getItem("ts-last") || "{}"); L[t.id] = r.n; localStorage.setItem("ts-last", JSON.stringify(L)) } catch (e) { }
    view.res = { t, r, k, v: Object.keys(t.r).map(z => sc[z] || 0) };
    root.innerHTML = `${back}<div class="aq"><div class="aq-card ts-res"><small>${esc(t.n)}</small>
      <div class="ts-pic">${r.img ? `<img src="${r.img}" alt="">` : `<span>${r.e}</span>`}</div><h3>Você é: ${esc(r.n)}!</h3><p>${esc(r.t)}</p>
      <div class="ts-also"><small>Também tem um pouco de:</small>${top.map(x => `<span>${t.r[x].e || "🦛"} ${esc(t.r[x].n)} <i>${Math.round(sc[x] / tot * 100)}%</i></span>`).join("")}</div>
      ${t.note ? `<p class="muted ts-note">${esc(t.note)}</p>` : ""}
      ${view.cmp && t.r[view.cmp.k] ? (() => { const o = view.cmp, A = Object.keys(t.r), va = A.map(z => sc[z] || 0), vb = A.map((z, i) => +(o.v || [])[i] || 0), m = v => Math.hypot(...v) || 1, sim = Math.round(va.reduce((a, z, i) => a + z * vb[i], 0) / m(va) / m(vb) * 100), R2 = t.r[o.k]; return `<div class="ts-cmp"><div><small>Você</small><b>${esc(r.n)}</b></div><strong>${sim}%<small>combinam</small></strong><div><small>${esc(o.n)}</small><b>${esc(R2.n)}</b></div></div>` })() : ""}
      <div class="ts-acts"><button class="btn" data-ts-img>Postar ou enviar</button><button class="btn ghost" data-ts-cmp>Comparar com amigos</button><button class="btn ghost" data-ts-share>Copiar</button><button class="btn ghost" data-ts-again>Fazer de novo</button></div></div></div>`;
  }
  /* ---------- AQ-10 ---------- */
  const Q = [
    ["Muitas vezes eu percebo sons baixinhos que as outras pessoas não percebem.", true],
    ["Normalmente eu presto mais atenção no todo do que nos pequenos detalhes.", false],
    ["Para mim é fácil fazer mais de uma coisa ao mesmo tempo.", false],
    ["Se alguém me interrompe, eu consigo voltar bem rápido para o que estava fazendo.", false],
    ["Para mim é fácil “ler nas entrelinhas” quando alguém está falando comigo.", false],
    ["Eu sei perceber quando a pessoa que está me ouvindo está ficando entediada.", false],
    ["Quando leio uma história, acho difícil entender as intenções dos personagens.", true],
    ["Eu gosto de juntar informações sobre categorias de coisas (tipos de carro, de pássaro, de trem, de planta etc.).", true],
    ["Para mim é fácil saber o que alguém está pensando ou sentindo só de olhar para o rosto da pessoa.", false],
    ["Eu acho difícil entender as intenções das pessoas.", true],
  ];
  const OPT = [["Concordo totalmente", 1], ["Concordo um pouco", 1], ["Discordo um pouco", 0], ["Discordo totalmente", 0]];
  let st = { step: -1, ans: [] };
  const score = () => st.ans.reduce((s, a, i) => s + ((Q[i][1] ? OPT[a][1] === 1 : OPT[a][1] === 0) ? 1 : 0), 0);
  function aqRender() {
    if (st.step < 0) {
      root.innerHTML = `${back}<div class="aq"><div class="aq-card aq-intro"><div class="aq-ic">🧩</div><h3>Teste de traços autistas (AQ-10)</h3>
        <p>São <b>10 afirmações</b>. Para cada uma, diga o quanto você concorda. Leva uns 2 minutos.</p>
        <ul><li>É um questionário de <b>triagem</b> criado pelo Autism Research Centre, da Universidade de Cambridge, e usado por profissionais de saúde como <b>primeiro passo</b>.</li>
        <li><b>Não é diagnóstico.</b> Só um profissional (psicólogo, psiquiatra ou neurologista) pode dizer se uma pessoa é autista, depois de uma avaliação completa.</li>
        <li>É a versão para <b>adultos</b> (16 anos ou mais). Se você é mais novo, o melhor é conversar com seus pais ou responsáveis e com um médico.</li>
        <li>🔒 <b>Nada é salvo nem enviado.</b> O resultado aparece só na sua tela.</li></ul>
        <button class="btn" data-aq="start">Começar</button></div></div>`;
      return;
    }
    if (st.step < Q.length) {
      const i = st.step, a = st.ans[i];
      root.innerHTML = `${back}<div class="aq"><div class="aq-bar"><i style="width:${i / Q.length * 100}%"></i></div><small class="aq-n">Pergunta ${i + 1} de ${Q.length}</small>
        <div class="aq-card"><p class="aq-q">${Q[i][0]}</p><div class="aq-opts">${OPT.map(([t], k) => `<button class="aq-o${a === k ? " on" : ""}" data-aq-a="${k}">${t}</button>`).join("")}</div></div>
        <div class="aq-nav">${i ? `<button class="btn ghost sm" data-aq="back">← Voltar</button>` : `<span></span>`}<button class="btn ghost sm" data-aq="reset">Recomeçar</button></div></div>`;
      return;
    }
    const s = score(), hi = s >= 6;
    root.innerHTML = `${back}<div class="aq"><div class="aq-card aq-res ${hi ? "hi" : "lo"}"><small>Sua pontuação</small><div class="aq-sc"><b>${s}</b>/10</div>
      ${hi ? `<h3>Você marcou ${s} pontos, e o ponto de corte é 6.</h3><p>Pelas orientações que acompanham o teste, quando a pontuação é 6 ou mais <b>vale procurar um profissional para uma avaliação completa</b>. Isso não quer dizer que você é autista: muita gente pontua alto por outros motivos, como ansiedade ou timidez, e só a avaliação pode dizer.</p>`
        : `<h3>Você marcou ${s} pontos, abaixo do ponto de corte (6).</h3><p>Nesta triagem apareceram poucos traços. Mas o teste é curto e pode errar: se você se identifica com dificuldades parecidas no dia a dia, <b>conversar com um profissional continua valendo</b>.</p>`}
      <div class="aq-help"><b>Onde procurar ajuda</b><ul><li>Pelo SUS: comece pela <b>UBS (posto de saúde)</b> do seu bairro, que pode encaminhar para avaliação.</li><li>Particular ou convênio: <b>psicólogo</b>, <b>psiquiatra</b> ou <b>neurologista</b> que trabalhe com TEA em adultos.</li><li>Leve este resultado se quiser, mas lembre: o profissional vai fazer a avaliação dele.</li></ul></div>
      <p class="muted aq-src">AQ-10 (Allison, Auyeung e Baron-Cohen, 2012; Autism Research Centre, Universidade de Cambridge), recomendado pelo NICE para adultos sem deficiência intelectual. Tradução livre. É só uma triagem e não substitui avaliação profissional.</p>
      <button class="btn ghost" data-aq="reset">Fazer de novo</button></div></div>`;
  }

  function render() {
    if (!root) return;
    if (!view.id) { pkNav(); return home() } pkNav("Testes", () => { if (location.hash !== "#pacote/testes") { location.hash = "pacote/testes"; return } view = { id: null }; st = { step: -1, ans: [] }; render(); scrollTo(0, 0) }, view.id === "ideologia" ? "Teste político" : view.id === "aq10" ? "AQ-10" : QZ.find(x => x.id === view.id).n);
    if (view.id === "aq10") return aqRender();
    if (view.id === "ideologia") { if (window.IDEO) return IDEO.render(root, back); root.innerHTML = back + (typeof hippoLoad === "function" ? hippoLoad("Abrindo o teste…") : ""); loadJs("pk-ideologia.js").then(() => { if (view.id === "ideologia" && window.IDEO) { IDEO.reset(view.cmp); IDEO.render(root, back) } }, () => { root.innerHTML = back + `<p class="muted">Não consegui abrir o teste. Confira a internet.</p>` }); return }
    return quiz();
  }
  document.addEventListener("click", e => {
    if (!root || !root.contains(e.target)) return; let b;
    if (view.id === "ideologia" && window.IDEO && !e.target.closest("[data-ts-home]") && IDEO.click(e, root, back)) return;
    if ((b = e.target.closest("[data-ts-home]"))) { view = { id: null }; st = { step: -1, ans: [] }; render(); window.scrollTo({ top: 0, behavior: "smooth" }); return }
    if ((b = e.target.closest("[data-ts-open]"))) { if (window.IDEO) IDEO.reset(); view = { id: b.dataset.tsOpen, step: 0, ans: [], tie: Math.floor(Math.random() * 8) }; st = { step: -1, ans: [] }; render(); window.scrollTo({ top: 0, behavior: "smooth" }); return }
    if ((b = e.target.closest("[data-ts-a]"))) { view.ans[view.step] = +b.dataset.tsA; view.step++; render(); return }
    if ((b = e.target.closest("[data-ts-prev]"))) { view.step = Math.max(0, view.step - 1); render(); return }
    if ((b = e.target.closest("[data-ts-again]"))) { view = { id: view.id, step: 0, ans: [], tie: Math.floor(Math.random() * 8), cmp: view.cmp }; render(); return }
    if ((b = e.target.closest("[data-ts-img]")) && view.res) { const { t, r } = view.res; b.disabled = true; imagem({ top: t.n, tit: r.n, txt: r.t, img: r.img, emo: r.e }).then(bl => PKU.saida(bl, `teste-${t.id}.png`, "Seu resultado"), () => toast("Não deu para gerar a imagem.")).then(() => { b.disabled = false }); return }
    if (e.target.closest("[data-ts-cmp]") && view.res) return convida(view.res.t.id, view.res.t.n, { n: String(eu()).slice(0, 24), k: view.res.k, v: view.res.v });
    if ((b = e.target.closest("[data-ts-share]"))) {
      const t = QZ.find(x => x.id === view.id), h3 = root.querySelector(".ts-res h3"), txt = `${t.e} ${t.n}\n${h3 ? h3.textContent : ""}\nFaça o teste no Jogos Enzola: https://jogos-enzola.vercel.app/#pacote/testes`;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast("Resultado copiado! É só colar no grupo."), () => toast("Não consegui copiar automaticamente."));
      return;
    }
    // AQ-10
    if ((b = e.target.closest("[data-aq-a]"))) { st.ans[st.step] = +b.dataset.aqA; st.step++; render(); return }
    if ((b = e.target.closest("[data-aq]"))) { const a = b.dataset.aq; if (a === "start") st = { step: 0, ans: [] }; else if (a === "back") st.step = Math.max(0, st.step - 1); else if (a === "reset") st = { step: -1, ans: [] }; render() }
  });
  PK.testes = { mount(el, sub0) { const sub = String(sub0 || "").split("/")[0]; root = el; view = { id: null }; st = { step: -1, ans: [] }; if (sub && (QZ.some(x => x.id === sub) || sub === "aq10" || sub === "ideologia")) view = { id: sub, step: 0, ans: [], tie: 0 }; const cm = String(sub0 || "").split("/"); if (cm[1] === "c" && view.id) { const o = dec(cm[2] || ""); if (o && typeof o.n === "string") view.cmp = { ...o, n: o.n.slice(0, 24) } } if (window.IDEO) IDEO.reset(view.cmp); render() }, stop() { root = null; view = { id: null }; st = { step: -1, ans: [] } } };
})();
