/* =====================================================================
   Show do Enzolão — quiz de 20 perguntas dentro do Enzolingo
   Três ajudas, prêmio que cresce e opção de parar e levar. Com amigos: show-sala.js.
   5 dos seus jogos · 3 gerais · 3 inglês · 2 espanhol · 3 hipopótamos · 2 Movimento Enzola · 2 finais (confusas de propósito)
   Acertou as 20? Ganha o avatar e o banner do hipopótamo apresentador.
   Áudios em premios/audio/ (se faltar algum, o show segue sem ele).
   ===================================================================== */
const SH_TOTAL = 20, SH_TIME = 25, SH_AUDIO = "premios/audio/";
// SH_GEN (conhecimentos gerais) fica em show-banco.js
const SH_LANG = [
  ["🇺🇸", "Complete: “She ___ to school every day.”", "goes", ["go", "going", "gone"]],
  ["🇺🇸", "Complete: “I have lived here ___ 2020.”", "since", ["for", "from", "during"]],
  ["🇺🇸", "O que significa “although”?", "embora", ["durante", "enquanto", "através"]],
  ["🇺🇸", "Qual é o passado de “buy”?", "bought", ["buyed", "boughten", "buyt"]],
  ["🇺🇸", "“He hardly studies” quer dizer…", "Ele quase não estuda", ["Ele estuda muito", "Ele estuda com dificuldade", "Ele estuda sempre"]],
  ["🇺🇸", "Qual palavra é sinônimo de “huge”?", "enormous", ["tiny", "weak", "quick"]],
  ["🇺🇸", "Qual frase está correta?", "There are two apples.", ["There is two apples.", "They is two apples.", "There am two apples."]],
  ["🇺🇸", "“Library” em português é…", "biblioteca", ["livraria", "livro", "laboratório"]],
  ["🇺🇸", "“Actually” significa…", "na verdade", ["atualmente", "ativamente", "antigamente"]],
  ["🇺🇸", "Complete: “If I ___ rich, I would travel the world.”", "were", ["am", "will be", "be"]],
  ["🇺🇸", "Qual é o plural de “child”?", "children", ["childs", "childrens", "childes"]],
  ["🇺🇸", "“I used to play” significa…", "Eu costumava jogar", ["Eu estou usando para jogar", "Eu vou jogar", "Eu jogo agora"]],
  ["🇪🇸", "“Embarazada” em espanhol significa…", "grávida", ["envergonhada", "ocupada", "cansada"]],
  ["🇪🇸", "Complete: “Ayer ___ al cine.” (ir)", "fui", ["voy", "iré", "iría"]],
  ["🇪🇸", "“Exquisito” em espanhol significa…", "delicioso", ["esquisito", "exigente", "exótico"]],
  ["🇪🇸", "Como se diz “estou pronto” em espanhol?", "Estoy listo", ["Estoy pronto", "Estoy prontamente", "Estoy listado"]],
  ["🇪🇸", "“Hace frío” significa…", "Está frio", ["Está quente", "Está chovendo", "Está nublado"]],
  ["🇪🇸", "“Mucho gusto” usa-se para…", "conhecer alguém", ["despedir-se", "pedir comida", "agradecer"]],
  ["🇪🇸", "“El problema” é uma palavra…", "masculina", ["feminina", "neutra", "sempre plural"]],
  ["🇪🇸", "Complete: “Mañana ___ a trabajar.” (voy)", "voy", ["fui", "iba", "ido"]],
  ["🇪🇸", "Qual é a tradução de “obrigado” (dito por um homem)?", "gracias", ["por favor", "de nada", "perdón"]],
  ["🇪🇸", "“Hay un gato” significa…", "Há um gato", ["Ele é um gato", "Eu tenho um gato", "Ali vai um gato"]],
  ["🇺🇸", "“Push” em uma porta quer dizer…", "empurre", ["puxe", "pare", "entre"]],
  ["🇺🇸", "“Pretend” significa…", "fingir", ["pretender", "prender", "prometer"]],
  ["🇺🇸", "Complete: “She is ___ than her brother.”", "taller", ["tall", "tallest", "more tall"]],
  ["🇺🇸", "“Parents” em português é…", "pais", ["parentes", "padres", "pares"]],
  ["🇺🇸", "Qual é o passado de “go”?", "went", ["goed", "gone", "wented"]],
  ["🇺🇸", "“Exit” em inglês significa…", "saída", ["êxito", "entrada", "exame"]],
  ["🇺🇸", "Complete: “They ___ playing right now.”", "are", ["is", "am", "be"]],
  ["🇺🇸", "“Lunch” é qual refeição?", "almoço", ["lanche da noite", "café da manhã", "jantar"]],
  ["🇺🇸", "O que significa “to give up”?", "desistir", ["dar um presente", "levantar", "acordar"]],
  ["🇺🇸", "Qual é o plural de “mouse” (o animal)?", "mice", ["mouses", "mousen", "meese"]],
  ["🇺🇸", "“I’m looking forward to it” quer dizer…", "Estou ansioso por isso", ["Estou olhando para a frente", "Estou procurando isso", "Estou com medo disso"]],
  ["🇺🇸", "Complete: “How ___ money do you have?”", "much", ["many", "long", "often"]],
  ["🇺🇸", "“Notebook”, em inglês, costuma ser…", "caderno", ["computador portátil", "livro de receitas", "agenda de telefone"]],
  ["🇺🇸", "Qual é o contrário de “early”?", "late", ["soon", "fast", "before"]],
  ["🇺🇸", "“It’s raining cats and dogs” quer dizer…", "Está chovendo muito", ["Tem animais na rua", "Está fazendo sol", "Os bichos fugiram"]],
  ["🇺🇸", "Complete: “I don’t ___ coffee.”", "like", ["likes", "liking", "liked"]],
  ["🇺🇸", "“Costume” em inglês significa…", "fantasia", ["hábito", "costura", "gosto"]],
  ["🇺🇸", "Qual palavra quer dizer “segunda-feira”?", "Monday", ["Sunday", "Tuesday", "Second day"]],
  ["🇺🇸", "“She has already left” quer dizer…", "Ela já foi embora", ["Ela virou à esquerda", "Ela ainda está aqui", "Ela vai sair amanhã"]],
  ["🇺🇸", "Como se diz “joelho” em inglês?", "knee", ["elbow", "ankle", "knife"]],
  ["🇺🇸", "“Hippo” é o apelido de qual animal?", "hipopótamo", ["cavalo", "hiena", "ouriço"]],
  ["🇪🇸", "“Vaso” em espanhol é…", "copo", ["vaso de flor", "garrafa", "prato"]],
  ["🇪🇸", "“Apellido” em espanhol significa…", "sobrenome", ["apelido", "nome do meio", "endereço"]],
  ["🇪🇸", "Como se diz “ontem” em espanhol?", "ayer", ["hoy", "mañana", "antes"]],
  ["🇪🇸", "“Oficina” em espanhol é…", "escritório", ["oficina mecânica", "fábrica", "loja"]],
  ["🇪🇸", "Complete: “Me ___ los hipopótamos.”", "gustan", ["gusta", "gusto", "gustas"]],
  ["🇪🇸", "“Cena” em espanhol significa…", "jantar", ["cena de filme", "almoço", "café da manhã"]],
  ["🇪🇸", "“Zurdo” é a pessoa que…", "escreve com a mão esquerda", ["não escuta", "não fala", "dorme muito"]],
  ["🇪🇸", "Como se escreve o número 15 em espanhol?", "quince", ["quinze", "cinco", "cincuenta"]],
  ["🇪🇸", "“Basura” em espanhol é…", "lixo", ["vassoura", "base", "barulho"]],
  ["🇪🇸", "“Largo” em espanhol significa…", "comprido", ["largo", "pequeno", "pesado"]],
  ["🇪🇸", "Complete: “Nosotros ___ brasileños.”", "somos", ["son", "sois", "estamos"]],
  ["🇪🇸", "“Tengo hambre” significa…", "Estou com fome", ["Estou com sede", "Estou com sono", "Tenho um homem"]],
  ["🇪🇸", "“Coche”, na Espanha, é…", "carro", ["colchão", "cachorro", "coxa"]],
  ["🇪🇸", "“Rato” em espanhol pode significar…", "um momento", ["um animal grande", "um risco", "um prato"]],
  ["🇪🇸", "Como se diz “sábado” em espanhol?", "sábado", ["sabato", "samedi", "sabadillo"]],
  ["🇪🇸", "“¿Cuánto cuesta?” é uma pergunta sobre…", "o preço", ["a idade", "a distância", "o horário"]],
  ["🇪🇸", "“Cerrar” em espanhol significa…", "fechar", ["serrar", "abrir", "subir"]],
  ["🇪🇸", "“Pelirrojo” é quem tem…", "cabelo ruivo", ["pele vermelha de sol", "roupa vermelha", "barba longa"]],
];
const SH_HIPPO = [
  ["Qual destes animais é o parente vivo mais próximo do hipopótamo?", "Baleia", ["Porco", "Rinoceronte", "Elefante"]],
  ["“Hipopótamo” vem do grego e significa…", "cavalo do rio", ["boi d’água", "porco do pântano", "gigante da lama"]],
  ["Em qual continente vivem hipopótamos selvagens?", "África", ["Ásia", "América do Sul", "Oceania"]],
  ["A secreção avermelhada que cobre a pele do hipopótamo funciona como…", "protetor solar natural", ["sangue", "perfume", "veneno"]],
  ["Por cerca de quanto tempo um hipopótamo consegue prender a respiração debaixo d’água?", "uns 5 minutos", ["10 segundos", "30 minutos", "2 horas"]],
  ["Qual é a base da alimentação do hipopótamo?", "capim e plantas", ["peixes", "carne", "frutas do mar"]],
  ["Um hipopótamo macho adulto pesa, em média…", "mais de 1.500 kg", ["150 kg", "500 kg", "50 kg"]],
  ["Em qual país vive uma população de hipopótamos descendentes dos trazidos por Pablo Escobar?", "Colômbia", ["México", "Peru", "Argentina"]],
  ["Qual é o nome científico do hipopótamo comum?", "Hippopotamus amphibius", ["Equus africanus", "Hippopotamus rex", "Sus scrofa"]],
  ["Quantas espécies de hipopótamo existem hoje?", "2", ["1", "5", "9"]],
  ["Além do comum, qual é a outra espécie de hipopótamo?", "hipopótamo-pigmeu", ["hipopótamo-de-crina", "hipopótamo-listrado", "hipopótamo-marinho"]],
  ["Em que parte da África vive o hipopótamo-pigmeu?", "África Ocidental", ["África do Sul", "Egito", "Madagascar"]],
  ["Quanto tempo dura a gestação de um hipopótamo?", "cerca de 8 meses", ["cerca de 2 meses", "cerca de 2 anos", "cerca de 3 semanas"]],
  ["Quantos filhotes uma hipopótama costuma ter por vez?", "1", ["4", "6", "10"]],
  ["Quanto pesa, mais ou menos, um hipopótamo ao nascer?", "uns 40 kg", ["uns 2 kg", "uns 300 kg", "uns 500 g"]],
  ["Quantos dedos o hipopótamo tem em cada pata?", "4", ["2", "3", "5"]],
  ["Em que horário o hipopótamo costuma sair para pastar?", "à noite", ["ao meio-dia", "só de manhã", "só quando chove"]],
  ["Onde o hipopótamo passa a maior parte do dia?", "na água ou na lama", ["em cima de árvores", "em cavernas", "correndo na savana"]],
  ["Quanto capim um hipopótamo adulto come por noite?", "uns 40 kg", ["uns 2 kg", "uns 400 kg", "uns 200 g"]],
  ["Até quanto o hipopótamo consegue abrir a boca?", "cerca de 150 graus", ["cerca de 30 graus", "cerca de 60 graus", "360 graus"]],
  ["Os caninos de um hipopótamo podem chegar a…", "50 cm", ["5 cm", "2 metros", "1 cm"]],
  ["A que velocidade um hipopótamo consegue correr em terra?", "uns 30 km/h", ["uns 5 km/h", "uns 90 km/h", "uns 120 km/h"]],
  ["Como o hipopótamo se move no fundo do rio?", "andando e dando saltos", ["batendo as orelhas", "rolando de lado", "boiando de costas"]],
  ["Por que olhos, orelhas e narinas ficam no alto da cabeça?", "para respirar e vigiar quase submerso", ["para parecer maior", "para comer melhor", "para espantar moscas"]],
  ["O que acontece com as narinas do hipopótamo no mergulho?", "elas se fecham", ["elas dobram de tamanho", "elas mudam de cor", "elas soltam bolhas sem parar"]],
  ["Como o hipopótamo macho marca o seu território?", "espalhando cocô com o rabo", ["cantando de madrugada", "cavando buracos", "quebrando galhos"]],
  ["Em inglês, como se chama um grupo de hipopótamos?", "bloat", ["pride", "pack", "school"]],
  ["Quantos anos um hipopótamo costuma viver na natureza?", "de 40 a 50", ["de 5 a 10", "de 90 a 100", "de 150 a 200"]],
  ["Quando um hipopótamo abre a boca para outro, ele quase sempre está…", "ameaçando", ["com sono", "rindo", "pedindo comida"]],
  ["No Egito antigo, qual deusa tinha forma de hipopótamo?", "Tuéris", ["Ísis", "Bastet", "Nut"]],
  ["Moo Deng, que ficou famosa em 2024, é uma filhote de…", "hipopótamo-pigmeu", ["elefante", "capivara", "porco-espinho"]],
  ["Em qual país vive a hipopótama Moo Deng?", "Tailândia", ["Japão", "Quênia", "Austrália"]],
  ["Na animação “Madagascar”, como se chama a hipopótama?", "Gloria", ["Marta", "Dori", "Nala"]],
  ["No filme “Fantasia”, de 1940, o que os hipopótamos fazem?", "dançam balé", ["jogam futebol", "pilotam aviões", "cozinham"]],
  ["Em que dia se comemora o Dia Mundial do Hipopótamo?", "15 de fevereiro", ["4 de outubro", "1º de abril", "25 de dezembro"]],
  ["O hipopótamo é considerado uma espécie…", "vulnerável", ["extinta", "invasora em todo o mundo", "sem nenhum risco"]],
  ["Qual é a espessura aproximada da pele do hipopótamo?", "uns 5 cm", ["1 mm", "30 cm", "1 metro"]],
  ["O que o hipopótamo faz enquanto dorme dentro da água?", "sobe para respirar sem acordar", ["prende o ar a noite toda", "ronca bolhas de sabão", "nada até a margem de hora em hora"]],
  ["Onde o filhote de hipopótamo consegue mamar?", "até debaixo da água", ["só em cima de pedras", "só no colo do pai", "só em pé na areia"]],
  ["Qual destes animais é mais pesado que o hipopótamo?", "elefante-africano", ["girafa", "búfalo", "leão"]],
  ["O casco do hipopótamo o coloca no mesmo grande grupo de…", "bois e porcos", ["cavalos e zebras", "leões e tigres", "cangurus e coalas"]],
  ["A hipopótama Fiona, nascida antes do tempo em 2017, ficou famosa em qual país?", "Estados Unidos", ["França", "China", "Brasil"]],
];
const SH_MOV = [
  ["Em que data foi criado o Movimento Enzola?", "13 de setembro de 2023", ["13 de setembro de 2026", "13 de setembro de 2025", "7 de setembro de 2023"]],
  ["Qual é o foco do Movimento Enzola?", "valorização dos hipopótamos", ["valorização das girafas", "preservação das capivaras", "campeonatos de games"]],
  ["Quem criou o Movimento Enzola?", "Enzola, o gênio contemporâneo", ["Silvio Santos", "Datena", "Neymar"]],
  ["Em que dia se comemora o Enzola Day?", "9 de novembro", ["13 de setembro", "1º de abril", "25 de dezembro"]],
  ["Qual skin aparece no aniversário do Movimento Enzola?", "Enzola de Gala", ["Enzola Noel", "Enzola Folião", "Enzola Chef"]],
  ["Como se chama a moeda do site?", "Enzola Coins", ["Hipocréditos", "Tacarulhas", "Enzodólar"]],
  ["Como se chama, de fábrica, a cachorra que mora com o seu bichinho?", "DiegaP", ["Lessie", "Pandora", "Mel"]],
  ["Quantas figurinhas tem o álbum de hipopótamos?", "65", ["50", "100", "24"]],
  ["Quantos quintais existem na Árvore do Enzola?", "8", ["3", "5", "12"]],
  ["Quantas historinhas dá para jogar no Enzola Story?", "22", ["10", "15", "40"]],
  ["Qual é a cidade que você governa em um dos minigames?", "Enzópolis", ["Hipolândia", "Lagoa City", "Tacarulhópolis"]],
  ["O que é preciso fazer para ganhar a skin Colecionador?", "completar o álbum", ["acertar 100 Termos", "vencer no Truco", "chegar ao nível 50"]],
  ["Qual skin se ganha ao concluir todo o Enzolingo?", "Enzola Pássaro", ["Enzola Palhaço", "Enzola Dragão", "Enzola Pirata"]],
  ["Em qual cômodo do Meu Bichinho você personaliza o carro?", "Garagem", ["Cozinha", "Quarto", "Banheiro"]],
  ["No 2048 dos Hipopótamos, qual é a última peça?", "Enzola Presidente", ["Enzola Rei", "Enzola Mago", "Enzola Noel"]],
  ["No Enzola Furioso, com o que você lança os Enzolas?", "um estilingue", ["um canhão", "uma catapulta", "um foguete"]],
  ["Qual é o endereço do Movimento Enzola no Instagram?", "@movimento.enzola", ["@enzola.oficial", "@hipopotamos.br", "@enzola.games"]],
];
/* as 2 finais: sempre estas, sempre nesta ordem, de propósito sem sentido */
const SH_FINAL = [
  { cat: "Pergunta final", q: "qual o dia oficial que se comemora os batuques do cebolonha a morei", options: ["Datenas", "Posso perguntar", "13 tacarulhas", "32 de trezembro", "batuques"], labels: ["a", "b", "c", "d", "h"], answers: ["batuques"], answer: "batuques", fixed: true },
  { cat: "Pergunta final", q: "quantos tacarulhas são necessários pra preencher o rio bananada", options: ["neymar", "0,5 xilitros", "esfolamentos", "muitos cebolonhas", "alternativa b"], labels: ["a", "b", "g", "h", "e"], answers: ["0,5 xilitros", "alternativa b"], answer: "0,5 xilitros", fixed: true },
];
const SH_FAMOUS = ["The Witcher 3", "God of War", "Red Dead Redemption 2", "Hollow Knight", "Celeste", "Hades", "Elden Ring", "Dark Souls", "Cyberpunk 2077", "Portal 2", "Half-Life 2", "BioShock", "Mass Effect", "Dishonored", "Horizon Zero Dawn", "The Last of Us", "Resident Evil 4", "Doom Eternal", "Stardew Valley", "Cuphead", "Undertale", "Sekiro", "Control", "Death Stranding", "Persona 5", "Fallout 4", "Skyrim", "Terraria", "Limbo", "Inside"];
const SH_GENRE_PT = { Action: "Ação", Adventure: "Aventura", RPG: "RPG", Shooter: "Tiro", Strategy: "Estratégia", Puzzle: "Quebra-cabeça", Platformer: "Plataforma", Racing: "Corrida", Sports: "Esportes", Simulation: "Simulação", Fighting: "Luta", Indie: "Indie", Casual: "Casual", Family: "Família", Arcade: "Arcade" };
const SH_GENRES_ALL = ["Action", "Adventure", "RPG", "Shooter", "Strategy", "Puzzle", "Platformer", "Racing", "Sports", "Simulation", "Fighting", "Arcade"];

const shShuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const shPick = (a, n) => shShuffle(a).slice(0, n);
const shMC = (cat, q, answer, wrong, extra = {}) => ({ cat, q, answer, answers: [answer], options: shShuffle([answer, ...wrong.slice(0, 3)]), ...extra });

/* ---------- memória do que já foi perguntado ----------
   Em cada tema, o show escolhe primeiro as perguntas que você não vê há mais tempo (empates são sorteados),
   então uma pergunta só volta depois de o banco daquele tema ter passado. */
const shSeenKey = () => "sh-seen:" + (user ? user.id : "anon");
const shHash = s => { let h = 5381; for (const c of String(s)) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36) };
function shFresh(pool, n, textOf) {
  const seen = lsGet(shSeenKey()) || {};
  return shShuffle(pool).sort((a, b) => (seen[shHash(textOf(a))] || 0) - (seen[shHash(textOf(b))] || 0)).slice(0, n);
}
function shMarkSeen(qs) {
  const seen = lsGet(shSeenKey()) || {}, t = Date.now();
  for (const q of qs) if (q && q.q && !q.fixed) seen[shHash(q.q)] = t;
  const ks = Object.keys(seen); if (ks.length > 700) ks.sort((a, b) => seen[a] - seen[b]).slice(0, ks.length - 700).forEach(k => delete seen[k]);
  lsSet(shSeenKey(), seen);
}

/* ---------- prêmios ---------- */
const shReward = () => (profile && profile.settings && profile.settings.rewards) || {};
function rewardsHas(k) { try { return !!(shReward()[k] || (user && (lsGet("rewards:" + user.id) || {})[k])) } catch (e) { return false } }
async function rewardsGive(k) {
  try { lsSet("rewards:" + user.id, { ...(lsGet("rewards:" + user.id) || {}), [k]: true }) } catch (e) { }
  if (profile) { const settings = { ...(profile.settings || {}), rewards: { ...shReward(), [k]: true } }; await saveProfile({ settings }) }
}
function rewardsHTML() {
  return rewardsHTML0() + (typeof skinsHTML === "function" ? skinsHTML() : "");
}
function rewardsHTML0() {
  const k = "silvio", R = REWARDS[k], has = rewardsHas(k);
  return `<div class="rw-box"><div class="fld" style="margin-bottom:6px">Prêmios <span class="hint">· ganhos no Show do Enzolão (aba Minigames)</span></div>
    <div class="rw-row${has ? "" : " locked"}"><img class="rw-av" src="${R.avatar}" alt="" width="56" height="56"><div class="rw-t"><b>${esc(R.name)}</b><span class="hint">${has ? "Avatar e banner desbloqueados." : "Acerte as 20 perguntas para desbloquear."}</span></div>
    ${has ? `<div class="rw-b"><button type="button" class="btn ghost sm" data-equip="avatar:${k}">Usar avatar</button><button type="button" class="btn ghost sm" data-equip="banner:${k}">Usar banner</button></div>` : `<span class="rw-lock">🔒</span>`}</div></div>`;
}

/* ---------- montar as perguntas ---------- */
function shGameQs() {
  const fin = games.filter(g => g.status === "Finalizado"), out = [];
  if (!fin.length) return out;
  const have = games.map(g => norm(g.name)), famous = SH_FAMOUS.filter(n => !have.some(h => h.length > 2 && (h.includes(norm(n)) || norm(n).includes(h))));
  const cat = "Os seus jogos";
  for (const g of fin) out.push(shMC(cat, "Qual destes jogos você já zerou?", g.name, shPick(famous, 3), { k: "fin:" + g.id }));
  const plats = new Set(fin.map(g => g.platform).filter(Boolean));
  for (const g of fin) {
    if (g.platform) out.push(shMC(cat, `Em qual plataforma você jogou ${g.name}?`, g.platform, shPick(PLATS.filter(p => p !== g.platform), 3), { k: "plat:" + g.id }));
    if (g.exp) out.push(shMC(cat, `Que nota de experiência você deu para ${g.name}?`, g.exp, shPick(EXPS.filter(x => x !== g.exp), 3), { k: "exp:" + g.id }));
    const gens = String(g.genre || "").split(",").map(x => x.trim()).filter(Boolean);
    if (gens.length) { const c = gens[Math.floor(Math.random() * gens.length)], lab = x => SH_GENRE_PT[x] || x; out.push(shMC(cat, `Qual destes é um gênero de ${g.name}?`, lab(c), shPick(SH_GENRES_ALL.filter(x => !gens.includes(x)), 3).map(lab), { k: "gen:" + g.id })) }
    out.push(shMC(cat, `Qual é o seu status em ${g.name}?`, "Finalizado", shPick(STATUS.filter(x => x !== "Finalizado"), 3), { k: "st:" + g.id }));
    if (g.rating != null && g.rating !== "" && !isNaN(g.rating)) { const r = Number(g.rating), v = new Set([r]); for (const d of shShuffle([-3, -2, -1, 1, 2, 3])) if (v.size < 4 && r + d >= 0 && r + d <= 10) v.add(r + d); out.push(shMC(cat, `Que nota você deu para ${g.name}?`, rateTxt(g), [...v].filter(x => x !== r).map(x => String(x).replace(".", ",")), { k: "rate:" + g.id })) }
    const hh = Math.round(Number(g.hours));
    if (hh > 0) { const v = new Set([hh]); for (const m of shShuffle([.5, .7, 1.4, 1.8, 2.5])) { const x = Math.max(1, Math.round(hh * m)); if (v.size < 4) v.add(x) } if (v.size >= 3) out.push(shMC(cat, `Quantas horas, aproximadamente, você tem em ${g.name}?`, `${hh} h`, [...v].filter(x => x !== hh).map(x => `${x} h`), { k: "hrs:" + g.id })) }
    const y = parseInt(g.year, 10);
    if (y > 1970) { const ys = new Set([y]); for (const d of shShuffle([-3, -2, -1, 1, 2, 3, 4])) { if (ys.size < 4 && y + d <= new Date().getFullYear()) ys.add(y + d) } out.push(shMC(cat, `Em que ano ${g.name} foi lançado?`, String(y), [...ys].filter(v => v !== y).map(String), { k: "year:" + g.id })) }
  }
  const dated = fin.filter(g => parseInt(g.year, 10) > 1970);
  for (let n = 0; n < 3 && dated.length >= 2; n++) {
    const [a, b] = shPick(dated, 2); if (a.year === b.year) continue;
    const first = parseInt(a.year, 10) < parseInt(b.year, 10) ? a : b, second = first === a ? b : a;
    out.push(shMC(cat, "Qual destes jogos que você zerou foi lançado primeiro?", first.name, [second.name], { k: `cmp:${a.id}:${b.id}` }));
  }
  const mc = fin.filter(g => g.metacritic > 0);
  for (let n = 0; n < 2 && mc.length >= 2; n++) {
    const [a, b] = shPick(mc, 2); if (a.metacritic === b.metacritic) continue;
    const top = a.metacritic > b.metacritic ? a : b, low = top === a ? b : a;
    out.push(shMC(cat, "Qual destes tem a nota mais alta no Metacritic?", top.name, [low.name], { k: `mc:${a.id}:${b.id}` }));
  }
  { const n = fin.length, v = new Set([n]); for (const d of shShuffle([-3, -2, -1, 1, 2, 3, 4])) if (v.size < 4 && n + d >= 0) v.add(n + d); out.push(shMC(cat, "Quantos jogos você já finalizou na sua conta?", String(n), [...v].filter(x => x !== n).map(String), { k: "count:all" })) }
  // extras que só dependem dos jogos finalizados (garantem as 5 mesmo com poucos jogos)
  if (fin.length >= 3 && famous.length) out.push(shMC(cat, "Qual destes jogos você NÃO marcou como Finalizado?", shPick(famous, 1)[0], shPick(fin, 3).map(g => g.name), { k: "notfin" }));
  // só uma pergunta de cada tipo+jogo; primeiro no máximo 2 do mesmo tipo, depois completa sem esse limite
  const seen = new Set(), kinds = {}, res = [], rest = [];
  for (const q of shShuffle(out)) { const kind = q.k.split(":")[0]; if (seen.has(q.k)) continue; seen.add(q.k); if ((kinds[kind] || 0) >= 2) { rest.push(q); continue } kinds[kind] = (kinds[kind] || 0) + 1; res.push(q) }
  res.push(...rest);
  return res;
}
function shLangQs() {
  const pick = (f, n) => shFresh(SH_LANG.filter(x => x[0] === f), n, x => x[1]).map(([fl, q, a, w]) => shMC(`${fl} Idiomas`, q, a, w));
  return [...pick("🇺🇸", 3), ...pick("🇪🇸", 2)];
}
function shBuild() {
  const g = shGameQs().slice(0, 5), l = shLangQs();
  const hip = shFresh(SH_HIPPO, 3, x => x[0]).map(([q, a, w]) => shMC("🦛 Hipopótamos", q, a, w));
  const mov = shFresh(SH_MOV, 2, x => x[0]).map(([q, a, w]) => shMC("Movimento Enzola", q, a, w));
  const hasGames = typeof games !== "undefined" && games.length > 0;
  const gen = shFresh(hasGames && typeof SH_GAMEQ !== "undefined" ? [...SH_GEN, ...SH_GAMEQ] : SH_GEN, 14, x => x[0]).map(([q, a, w]) => shMC("Conhecimentos gerais", q, a, w));
  const need = SH_TOTAL - SH_FINAL.length - l.length - g.length - hip.length - mov.length;
  const main = shShuffle([...l, ...g, ...hip, ...mov, ...gen.slice(0, need)]);
  return { qs: [...main, ...SH_FINAL.map(q => ({ ...q }))], games: g.length };
}

/* ---------- áudio ---------- */
function shSnd(name, o = {}) {
  try {
    const a = mediaSrc(new Audio(), SH_AUDIO + name); a.volume = o.vol == null ? 1 : o.vol; a.loop = !!o.loop;
    let failed = false; const bad = () => { if (failed) return; failed = true; if (o.fb) o.fb() };
    a.addEventListener("error", bad); if (o.onend) a.addEventListener("ended", o.onend);
    const p = a.play(); if (p && p.catch) p.catch(bad);
    (sh ? (sh.snd = sh.snd || []) : (shLoose = shLoose || [])).push(a); return a;
  } catch (e) { if (o.fb) o.fb(); return null }
}
let shLoose = null;
function shStop(list) { (list || []).forEach(a => { try { a.pause(); a.currentTime = 0 } catch (e) { } }) }
/* música de fundo: começa ao abrir o show e só para ao sair */
let shBg = null;
function shMusic(vol) {
  try {
    if (!shBg) { shBg = mediaSrc(new Audio(), SH_AUDIO + "fundo.mp3"); shBg.loop = true; shBg.volume = vol; const p = shBg.play(); if (p && p.catch) p.catch(() => { }); return }
    shBg.volume = vol; if (shBg.paused) { const p = shBg.play(); if (p && p.catch) p.catch(() => { }) }
  } catch (e) { }
}
function shMusicOff() { if (shBg) { try { shBg.pause() } catch (e) { } shBg = null } }
function shStopAll() { if (sh) { shStop(sh.snd); sh.snd = [] } shStop(shLoose); shLoose = [] }
function shBeep(k) { if (typeof lgBeep === "function") { try { lg = lg || lgLoad(); lgBeep(k) } catch (e) { } } }

/* ---------- telas ---------- */
let sh = null;
/* prêmio por pergunta certa: cresce a cada etapa de 5. Parou, leva tudo; errou, leva 1 moeda por acerto (o dobro para quem tem o prêmio) */
const SH_ESC = [0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 17, 20, 23, 26, 29, 33, 38, 43, 49, 56, 70];
const shVale = n => n ? SH_ESC[Math.min(20, n)] + (rewardsHas("silvio") ? n : 0) : 0, shMin = n => n * (rewardsHas("silvio") ? 2 : 1);
const SH_AJU = [["cin", "Eliminar duas"], ["pul", "Trocar a pergunta"], ["pla", "Plateia"]];
const shPts = s => s.right * 20 + s.bonus + (s.right === s.qs.length ? 100 : 0);
/* opinião da plateia: quase sempre ela ajuda, mas nem sempre acerta (nas últimas perguntas erra mais) */
function shPlateia(q, n, fora) {
  const L = q.options.map((_, i) => i).filter(i => !fora.includes(i)), certa = L.find(i => q.answers.includes(q.options[i])), sabe = Math.random() < (q.fixed ? .6 : .92 - n * .012), fav = sabe ? certa : L[Math.floor(Math.random() * L.length)], p = {}; let resta = 100;
  const base = Math.round(40 + Math.random() * 34); p[fav] = base; resta -= base; const o = shShuffle(L.filter(i => i !== fav)); o.forEach((i, k) => { const v = k === o.length - 1 ? resta : Math.round(resta * (.3 + Math.random() * .4)); p[i] = v; resta -= v }); return p;
}
function shAjuda(k) {
  const s = sh, q = s && s.qs[s.i]; if (!s || s.answered || !s.aju[k]) return;
  if (k === "pul") { if (q.fixed) return toast("Nas perguntas finais não dá para trocar."); const us = new Set(s.qs.map(x => x.q)), n = shFresh(SH_GEN.filter(x => !us.has(x[0])), 1, x => x[0])[0]; if (!n) return; s.aju.pul = 0; s.qs[s.i] = shMC("Conhecimentos gerais", n[0], n[1], n[2]); shMarkSeen([s.qs[s.i]]); AK.max("aju3", SH_AJU.every(([x]) => !s.aju[x]) ? 1 : 0); return shQ() }
  s.aju[k] = 0; AK.max("aju3", SH_AJU.every(([x]) => !s.aju[x]) ? 1 : 0); shBeep("ok");
  if (k === "cin") { s.fora = shShuffle(q.options.map((_, i) => i).filter(i => !q.answers.includes(q.options[i]))).slice(0, 2); if (s.fora.includes(s.sel)) { s.sel = null; const ok = $("#sh-ok"); if (ok) ok.disabled = true } document.querySelectorAll(".sh-opt").forEach((b, i) => { if (s.fora.includes(i)) { b.disabled = true; b.classList.add("fora"); b.classList.remove("sel") } }) }
  else { const p = shPlateia(q, s.i, s.fora); document.querySelectorAll(".sh-opt").forEach((b, i) => { if (p[i] == null) return; const e = document.createElement("em"); e.className = "sh-pl"; e.innerHTML = `<i style="transform:scaleX(${p[i] / 100})"></i><b>${p[i]}%</b>`; b.append(e) }) }
  document.querySelectorAll("[data-sh-aju]").forEach(b => { b.disabled = !s.aju[b.dataset.shAju] });
}
/* sair no meio: pergunta antes, e quem sai leva o que já ganhou */
function shSair() {
  const s = sh; if (!s || !s.qs || s.fim || !document.querySelector(".sh-q")) return shClose(); if ($("#sh-perg")) return;
  const v = shVale(s.right), d = document.createElement("div"); d.id = "sh-perg"; d.className = "sh-perg"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-label", "Parar o show");
  d.innerHTML = `<div><h3>${v ? "Parar e levar o prêmio?" : "Sair do show?"}</h3><p>${v ? `Você leva <b>${v} ${v === 1 ? "Enzola Coin" : "Enzola Coins"}</b>${s.right >= 5 ? " e um baú" : ""}.${s.answered ? "" : " O tempo continua correndo."}` : "Você ainda não acertou nenhuma pergunta."}</p><div class="sh-acts"><button class="btn ghost" data-sh-fica>Continuar jogando</button><button class="btn sh-go" data-sh-para>${v ? "Parar e levar" : "Sair"}</button></div></div>`;
  shBox().append(d); d.querySelector("[data-sh-fica]").focus();
}
function shPara() { const s = sh; if (!s || s.fim) return shClose(); if (!s.right) { s.fim = 1; AK.end("show", 0, { rank: false }); return shClose() } AK.add("para"); shFim(s, "parou") }
/* fim do show, por qualquer caminho: moedas, baú, recorde e missões (uma vez só) */
function shFim(s, como) {
  if (s.fim) return; s.fim = 1; clearInterval(s.timer); shStopAll(); if (window.sePlay) sePlay("show"); const total = s.qs.length, perfeito = s.right === total, owned = rewardsHas("silvio");
  s.gb = lgAward(como === "errou" ? shMin(s.right) : shVale(s.right), "show"); s.chRar = perfeito ? "epico" : s.right >= 15 ? "raro" : "comum"; s.chest = s.right >= 5 && typeof chestGive === "function" ? chestGive(1, null, s.chRar, "show") : 0;
  try { if (profile && user) { const old = (profile.settings && profile.settings.show) || {}, show = { best: Math.max(old.best || 0, s.right), plays: (old.plays || 0) + 1 }; saveProfile({ settings: { ...(profile.settings || {}), ...(perfeito ? { rewards: { ...shReward(), silvio: true } } : {}), show } }) } } catch (e) { }
  AK.add("fim"); if (perfeito) AK.add("gab"); s.res = AK.end("show", shPts(s), { rank: s.right > 0 }); if (como === "parou") shParou(s);
}
const shGanho = s => `${s.chest ? `<div class="sh-gb">🎁 <b>+${s.chest}</b> ${typeof chR === "function" ? chR(s.chRar).name.toLowerCase() : "baú"}</div>` : ""}${s.gb ? `<div class="sh-gb">${gbI()}<b>+${s.gb}</b> Enzola Coins</div>` : ""}`;
function shParou(s) {
  shMusic(.12); shBeep("ok");
  shBox().innerHTML = `<div class="sh-end"><div class="sh-score"><b>${s.right}</b><span>acertos</span></div><h2>Você parou e levou!</h2>${shGanho(s)}<p>${s.right >= 15 ? "Que sangue frio! Parou bem perto do prêmio máximo." : "Decisão esperta. Da próxima, dá para arriscar mais."}</p><div class="sh-acts"><button class="btn sh-go" data-sh-start>Jogar de novo</button><button class="btn ghost" data-sh-close>Fechar</button></div></div>`;
}
const shLabel = (q, i) => String((q.labels || ["A", "B", "C", "D"])[i]).toUpperCase();
function shBox() { let b = $("#sh-ovl"); if (!b) { b = document.createElement("div"); b.id = "sh-ovl"; b.className = "sh-ovl"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", "Show do Enzolão"); document.body.append(b); document.documentElement.classList.add("lg-open") } return b }
function shClose() { if (sh) { if (sh.timer) clearInterval(sh.timer); if (sh.introT) clearTimeout(sh.introT) } shStopAll(); shMusicOff(); sh = null; const b = $("#sh-ovl"); if (b) b.remove(); document.documentElement.classList.remove("lg-open"); try { if (bgm.started && !bgm.userPaused) musicPlay() } catch (e) { } if (tab === "idiomas") renderLingo() }
function shIntro() {
  const R = REWARDS.silvio, has = rewardsHas("silvio");
  shBox().innerHTML = `<div class="sh-in"><button class="iconbtn sh-x" data-sh-close aria-label="Fechar">${ic("x")}</button>
    <div class="sh-ban" style="background-image:url('${R.banner}')"></div>
    <h2>Show do Enzolão</h2>
    <p class="sh-sub">${SH_TOTAL} perguntas, ${SH_TIME} segundos para cada uma. O prêmio cresce a cada acerto e você pode parar quando quiser.</p>
    <ol class="sh-esc" aria-label="Prêmio por etapa">${[5, 10, 15, 20].map(n => `<li><small>${n} acertos</small><b>${shVale(n)}</b><small>moedas</small></li>`).join("")}</ol>
    <ul class="sh-rules">${games.some(g => g.status === "Finalizado") ? `<li><b>5</b> sobre os jogos que você zerou</li><li><b>3</b> de conhecimentos gerais</li>` : `<li><b>8</b> de conhecimentos gerais (Brasil, ciência, música, filmes, esportes…)</li>`}<li><b>3</b> de inglês e <b>2</b> de espanhol</li><li><b>3</b> sobre hipopótamos 🦛</li><li><b>2</b> sobre o Movimento Enzola</li><li><b>3</b> ajudas: eliminar duas alternativas, trocar a pergunta e ouvir a plateia</li><li><b>2</b> perguntas finais… diferentes</li></ul>
    <div class="sh-prize"><img src="${R.avatar}" alt="" width="72" height="72"><div><b>Prêmio: ${esc(R.name)}</b><span>${has ? "Você já ganhou! Pode jogar de novo por diversão." : "Acertou todas? Avatar e banner exclusivos para o seu perfil."}</span></div></div>
    <div class="sh-acts"><button class="btn sh-go" data-sh-start>${ic("play")}Começar o show</button>${has ? `<button class="btn ghost" data-sh-equip="both">Equipar o prêmio</button>` : ""}</div></div>`;
}
function shStart() {
  shStopAll();
  const { qs, games: ng } = shBuild(); shMarkSeen(qs);
  sh = { qs, i: 0, right: 0, wrong: 0, answered: false, sel: null, games: ng, end: 0, timer: null, log: [], snd: [], introT: null, playing: false, aju: { cin: 1, pul: 1, pla: 1 }, fora: [], bonus: 0 }; AK.carrega(); AK.start("show");
  shEntrance();
}
/* entrada do hipopótamo apresentador, com a música ao fundo, antes das perguntas */
function shEntrance() {
  const s = sh, box = shBox(); shMusic(.06);
  box.innerHTML = `<div class="sh-stage"><button class="btn ghost sm sh-skip" data-sh-skip>Pular</button>
    <div class="sh-rays" aria-hidden="true"></div><div class="sh-curt l" aria-hidden="true"></div><div class="sh-curt r" aria-hidden="true"></div>
    <div class="sh-host"><img src="premios/apresentador.webp" alt="Hipopótamo apresentador" width="420" height="492"></div>
    <div class="sh-title"><span>Bem-vindo ao</span><b>Show do Enzolão</b></div></div>`;
  let done = false; const go = () => { if (done || sh !== s) return; done = true; clearTimeout(s.introT); shStop(s.snd); shQ() };
  s.skip = go;
  s.introT = setTimeout(go, 9000);
  const a = shSnd("tacarulhas.mp3", { vol: .9, onend: go, fb: () => { clearTimeout(s.introT); s.introT = setTimeout(go, 4500); shBeep("ok") } });
  if (a) a.addEventListener("loadedmetadata", () => { if (isFinite(a.duration)) { clearTimeout(s.introT); s.introT = setTimeout(go, Math.min(a.duration * 1000 + 400, 14000)) } });
}
function shQ() {
  const s = sh, q = s.qs[s.i], box = shBox(); if (!q) return shEnd();
  shStopAll(); shMusic(.22);
  s.answered = false; s.sel = null; s.fora = []; s.end = Date.now() + SH_TIME * 1000;
  clearInterval(s.timer); s.timer = setInterval(shTick, 100);
  box.innerHTML = `<div class="sh-q"><div class="sh-top"><button class="iconbtn sh-x" data-sh-close aria-label="Sair">${ic("x")}</button>
      <div class="sh-meter"><span>Pergunta ${s.i + 1}/${s.qs.length}</span><div class="sh-dots">${s.qs.map((_, i) => `<i class="${i < s.log.length ? (s.log[i] ? "ok" : "bad") : i === s.i ? "cur" : ""}"></i>`).join("")}</div></div>
      <span class="sh-clock" id="sh-clock">${SH_TIME}</span></div>
    <div class="sh-tbar"><i id="sh-tbar"></i></div>
    <div class="sh-body"><div class="sh-linha"><span class="sh-cat">${esc(q.cat)}</span><span class="sh-vale">Valendo <b>${shVale(s.i + 1)}</b> ${shVale(s.i + 1) === 1 ? "moeda" : "moedas"}</span></div><h2 class="sh-prompt">${esc(q.q)}</h2>
      <div class="sh-opts">${q.options.map((o, i) => `<button class="sh-opt" data-sh-opt="${i}"><kbd>${shLabel(q, i)}</kbd><span>${esc(o)}</span></button>`).join("")}</div>
      <div class="sh-fb" id="sh-fb" aria-live="polite"></div></div>
    <div class="sh-aju" role="group" aria-label="Ajudas">${SH_AJU.map(([k, n]) => `<button data-sh-aju="${k}"${s.aju[k] && !(k === "pul" && q.fixed) ? "" : " disabled"}>${n}</button>`).join("")}</div>
    <div class="sh-foot">${s.right ? `<button class="btn ghost" id="sh-stop" data-sh-close>Parar e levar ${shVale(s.right)}</button>` : ""}<button class="btn sh-go" id="sh-ok" data-sh-ok disabled>Confirmar</button><button class="btn" id="sh-next" hidden>Próxima</button></div></div>`;
}
function shTick() {
  if (!sh || sh.answered) return; const left = Math.max(0, sh.end - Date.now());
  const bar = $("#sh-tbar"); if (bar) bar.style.width = (left / (SH_TIME * 10)) + "%";
  const c = $("#sh-clock"); if (c) { c.textContent = Math.ceil(left / 1000); c.classList.toggle("low", left < 6000) }
  if (!left) shAnswer(-1);
}
/* escolher (ainda sem confirmar): toca um dos áudios de suspense */
function shSelect(i) {
  const s = sh; if (!s || s.answered || !s.qs[s.i].options[i] || s.fora.includes(i) || $("#sh-perg")) return;
  s.sel = i;
  document.querySelectorAll(".sh-opt").forEach((b, j) => b.classList.toggle("sel", j === i));
  const ok = $("#sh-ok"); if (ok) { ok.disabled = false; ok.focus({ preventScroll: true }) }
  shStop(s.snd); s.snd = [];
  shSnd(Math.random() < .5 ? "possoperguntar.mp3" : "estacertodisso.mp3");
}
function shAnswer(i) {
  const s = sh; if (!s || s.answered) return; s.answered = true; clearInterval(s.timer);
  const q = s.qs[s.i], ok = i >= 0 && q.answers.includes(q.options[i]);
  const pg = $("#sh-perg"); if (pg) pg.remove(); if (ok) { s.right++; s.bonus += Math.round(20 * Math.max(0, s.end - Date.now()) / (SH_TIME * 1000)); AK.add("ac"); if (/^🦛/.test(q.cat)) AK.add("hip"); if (SH_AJU.every(([k]) => s.aju[k])) AK.max("seco", s.right) } else s.wrong++;
  s.log.push(ok);
  shStop(s.snd); s.snd = [];
  if (!ok) return shLose(q, i);
  shSnd("certa.resposta.mp3", { fb: () => shBeep("ok") });
  document.querySelectorAll(".sh-opt").forEach((b, j) => { b.disabled = true; b.classList.remove("sel"); if (q.answers.includes(q.options[j])) b.classList.add("right"); else if (j === i) b.classList.add("wrong") });
  $("#sh-fb").innerHTML = ok ? `<b>Certa resposta!</b>` : `<b>${i < 0 ? "O tempo acabou." : "Você errou!"}</b><span>Resposta: ${q.answers.map(esc).join(" ou ")}</span>`;
  $("#sh-fb").className = "sh-fb " + (ok ? "ok" : "bad");
  const dots = document.querySelectorAll(".sh-dots i"); if (dots[s.i]) dots[s.i].className = ok ? "ok" : "bad";
  const okb = $("#sh-ok"); if (okb) okb.hidden = true; const st = $("#sh-stop"), vl = document.querySelector(".sh-vale"); if (vl) vl.innerHTML = `Você já tem <b>${shVale(s.right)}</b> ${shVale(s.right) === 1 ? "moeda" : "moedas"}`; if (st) { st.textContent = `Parar e levar ${shVale(s.right)}`; if (s.i + 1 >= s.qs.length) st.remove() } document.querySelectorAll("[data-sh-aju]").forEach(b => { b.disabled = true });
  const n = $("#sh-next"); n.hidden = false; n.textContent = s.i + 1 >= s.qs.length ? "Ver resultado" : "Próxima"; n.focus({ preventScroll: true });
}
/* errou: acabou o show. Tela própria, áudio e botão de reiniciar */
function shLose(q, i) {
  const s = sh; shFim(s, "errou"); shMusic(.1); shSnd("vcerrou.mp3", { fb: () => shBeep("bad") });
  shBox().innerHTML = `<div class="sh-end lose"><div class="sh-sad" aria-hidden="true">😢</div><h2>Que pena, você errou!</h2>
    <p>${i < 0 ? "O tempo acabou na pergunta " : "Você caiu na pergunta "}${s.i + 1} de ${s.qs.length}.</p>
    <div class="sh-wrongq"><span>${esc(q.q)}</span><b>Resposta: ${q.answers.map(esc).join(" ou ")}</b></div>
    <div class="sh-score"><b>${s.right}</b><span>acertos</span></div>${shGanho(s)}${s.right > 4 ? `<p class="sh-note">Se tivesse parado antes, eram ${shVale(s.right)} moedas.</p>` : ""}
    <div class="sh-acts"><button class="btn sh-go" data-sh-start>Jogar de novo</button><button class="btn ghost" data-sh-close>Fechar</button></div></div>`;
}
async function shEnd() {
  const s = sh, total = s.qs.length, perfect = s.right === total, first = perfect && !rewardsHas("silvio"), R = REWARDS.silvio; shFim(s, "fim"); shMusic(.12);
  if (perfect) { shSnd("maoe.mp3", { fb: () => shBeep("ok") }); await rewardsGive("silvio"); if (sh !== s) return }
  const msg = perfect ? (first ? "Você acertou TUDO! O prêmio é seu." : "Gabaritou de novo! Que show.") : s.right >= total - 3 ? "Passou raspando! Tente de novo para levar o prêmio." : s.right >= total / 2 ? "Foi bem! Falta pouco para o prêmio." : "O hipopótamo apresentador acredita em você. Tente de novo!";
  const conf = n => Array.from({ length: n }, () => `<i style="--x:${(Math.random() * 100).toFixed(0)}%;--d:${(Math.random() * 1.2).toFixed(2)}s;--c:${["#FFC800", "#E8505B", "#fff", "#2B7DE9"][Math.floor(Math.random() * 4)]}"></i>`).join("");
  shBox().innerHTML = `<div class="sh-end ${perfect ? "win" : ""}">
    ${perfect ? `<div class="sh-rays win" aria-hidden="true"></div><div class="lg-confetti" aria-hidden="true">${conf(60)}</div>` : ""}
    <div class="sh-score"><b>${s.right}</b><span>/ ${total}</span></div>${shGanho(s)}<h2>${perfect ? "Gabaritou!" : "Fim do show"}</h2><p>${msg}</p>
    ${s.games < 5 && games.length ? `<p class="sh-note">Dica: marque mais jogos como Finalizado para ganhar perguntas só sobre eles.</p>` : ""}
    ${perfect ? `<div class="sh-win"><div class="sh-medal"><img src="${R.avatar}" alt="" width="96" height="96"></div><div class="sh-winb" style="background-image:url('${R.banner}')"></div></div>
      <div class="sh-acts"><button class="btn sh-go" data-sh-equip="both">Equipar avatar e banner</button></div>` : ""}
    <div class="sh-acts"><button class="btn ghost" data-sh-start>Jogar de novo</button><button class="btn ghost" data-sh-close>Fechar</button></div></div>`;
}
async function shEquip(which) {
  const patch = {}; if (which === "both" || which === "avatar") patch.avatar = "reward:silvio"; if (which === "both" || which === "banner") patch.banner = "reward:silvio";
  if (await saveProfile(patch)) toast("Prêmio equipado no seu perfil! 🎤");
}
document.addEventListener("click", e => {
  const c = s => e.target.closest(s); let b;
  if (c("[data-show-open]")) { if (!user || !loaded) return; shIntro(); try { musicPause(false) } catch (e) { } shMusic(.3); return }
  if (c("[data-sh-close]")) { shSair(); return } if (c("[data-sh-fica]")) { const d = $("#sh-perg"); if (d) d.remove(); return } if (c("[data-sh-para]")) { shPara(); return } if (b = c("[data-sh-aju]")) { shAjuda(b.dataset.shAju); return }
  if (c("[data-sh-start]")) { shStart(); return }
  if (b = c("[data-sh-equip]")) { shEquip(b.dataset.shEquip); return }
  if (!sh) return;
  if (c("[data-sh-skip]")) { if (sh.skip) sh.skip(); return }
  if (b = c("[data-sh-opt]")) { shSelect(+b.dataset.shOpt); return }
  if (c("#sh-ok")) { if (sh.sel != null) shAnswer(sh.sel); return }
  if (c("#sh-next")) { sh.i++; shQ(); return }
});
document.addEventListener("keydown", e => {
  if (!$("#sh-ovl")) return;
  if (e.key === "Escape") { e.preventDefault(); const d = $("#sh-perg"); d ? d.remove() : shSair(); return } if ($("#sh-perg")) return;
  if (!sh || !sh.qs[sh.i]) return;
  const q = sh.qs[sh.i];
  if (!sh.answered && e.key.length === 1 && /[0-9a-z]/i.test(e.key)) {
    let i = /\d/.test(e.key) ? +e.key - 1 : q.options.findIndex((_, j) => shLabel(q, j) === e.key.toUpperCase());
    if (q.options[i] != null) { e.preventDefault(); shSelect(i) }
  } else if (e.key === "Enter") {
    if (!sh.answered && sh.sel != null) { e.preventDefault(); shAnswer(sh.sel) }
    else if (sh.answered) { const n = $("#sh-next"); if (n && !n.hidden) { e.preventDefault(); n.click() } }
  }
});
