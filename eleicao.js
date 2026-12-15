/* Jogos Enzola — Enzola Presidente (Minigames), jogo de decisões no estilo BitLife.
   1) Monte a chapa e escolha o adversário (personagens do site, sem ser os Enzolas).
   2) Campanha de 6 semanas: 3 ações por semana + um acontecimento com escolha. Pesquisa de votos sempre visível.
   3) Debate do SBT: perguntas do mediador, ataques do adversário, pergunta da plateia e considerações finais.
   4) Apuração ao vivo. Perdeu? Fim. Ganhou? Monte os ministérios.
   5) Mandato de 4 anos: decisões que podem dar certo ou não (ministro bom ajuda). Termine com aprovação do povo ≥ 50% para vencer.
   Tudo fictício e de brincadeira. Progresso salvo neste aparelho. */
(function () {
  const ADV = {
    leao: { n: "Leão", img: "convite/c3.jpg", p: "PJ — Partido da Juba", st: "Populista: lota comícios", wk: 1.7, atk: "ruge" },
    cj: { n: "CJ", img: "convite/c16.jpg", p: "PGS — Partido Grove Street", st: "Rei das redes sociais", wk: 1.6, atk: "viral" },
    picapau: { n: "Pica-pau", img: "convite/c6.jpg", p: "PRB — Partido do Riso e da Bagunça", st: "Provocador: ataca muito no debate", wk: 1.3, atk: "provoca", deb: 1.4 },
    lata: { n: "Lata Roxa", img: "convite/c14.jpg", p: "PLR — Partido da Lata Reciclada", st: "Muito dinheiro de campanha", wk: 1.9, atk: "rico" },
    hamster: { n: "Hamster", img: "cards/x-hamster.webp", p: "PRG — Partido da Rodinha Giratória", st: "Fofo e querido pelo povão", wk: 1.5, atk: "fofo" },
    galo: { n: "Galo de Casaco", img: "convite/c2.jpg", p: "PGC — Partido do Galo de Casaco", st: "Experiente e elegante", wk: 1.4, atk: "elegante", deb: 1.3 },
  };
  const PARTS = ["PHE — Partido dos Hipopótamos Enzolas", "MEN — Movimento Enzola Nacional", "PAZ — Partido da Alegria e da Zoeira", "PDB — Partido do Biscoito (não é bolacha)", "PCM — Partido do Café com Moranguinho"];
  /* partido e número livres: a pessoa digita o que quiser (as sugestões só preenchem os campos) */
  function partFix() { if (E.sig == null) { const p = PARTS[E.part || 0].split(" — "); E.sig = p[0]; E.pn = p[1] } if (E.num == null || E.num === "") E.num = "77"; E.num = String(E.num) }
  const SIG = () => (E.sig || "").trim() || "PHE";
  const PART = () => SIG() + ((E.pn || "").trim() ? " — " + E.pn.trim() : "");
  const AREAS = { eco: ["💰", "Economia"], sau: ["🏥", "Saúde"], edu: ["📚", "Educação"], seg: ["🚓", "Segurança"], amb: ["🌳", "Meio ambiente"] };
  const CITIES = ["Salvador", "Recife", "Belo Horizonte", "Manaus", "Porto Alegre", "Fortaleza", "Curitiba", "Belém", "Goiânia", "São Luís", "Natal", "Cuiabá", "Florianópolis", "Campo Grande", "Teresina", "Maceió", "Vitória", "Aracaju", "Palmas", "Boa Vista", "Macapá", "Porto Velho", "Rio Branco", "João Pessoa", "Brasília", "Rio de Janeiro", "São Paulo"];
  const KEY = () => "eleicao:" + (user ? user.id : "x");
  const ME = "loja/a-presidente.webp";
  let E = null, root = null, busy = 0;
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const f1 = v => (Math.round(v * 10) / 10).toLocaleString("pt-BR");

  function fresh() { E = { f: "setup", adv: null, part: 0, num: 77, band: "sau", sem: 1, act: 3, v: 22, o: 30, din: 60, car: 50, rep: 60, prep: 0, dirt: 0, cong: 40, log: [], deck: null, dI: 0, dS: 0, res: null, min: {}, mq: {}, ano: 1, dc: 0, aprov: 55, ar: { eco: 50, sau: 50, edu: 50, seg: 50, amb: 50 }, mdeck: null, crisis: [], scand: 0 } }
  function save() { try { if (E) localStorage.setItem(KEY(), JSON.stringify(E)) } catch (e) { } }
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY()) || "null"); if (o && o.f) { E = o; return true } } catch (e) { } return false }
  const A = () => ADV[E.adv];
  const und = () => Math.max(0, 100 - E.v - E.o);
  function vote(dv, dop) {   // dv: votos ganhos (dos indecisos); dop: votos tirados do adversário
    if (dv > 0) E.v += Math.min(dv, und()); else E.v = Math.max(3, E.v + dv);
    if (dop) { const t = Math.min(dop, E.o - 3); E.o -= t; if (dop > 0) E.v += t * .5 }
    E.v = cl(E.v, 3, 90); E.o = cl(E.o, 3, 90);
  }
  function log(t, cls) { E.log.push([t, cls || ""]); if (E.log.length > 80) E.log.shift() }

  /* ---------------- campanha ---------------- */
  const ACTS = {
    comicio: { e: "🎤", n: "Comício", d: "Gasta R$ 10 mil", din: 10, run() { const c = pick(CITIES), g = R(1.4, 3) * (.7 + E.car / 100); vote(g); return [`🎤 Comício lotado em ${c}! A galera gritou "Enzola!". +${f1(g)}% nas pesquisas.`, "good"] } },
    redes: { e: "📱", n: "Live nas redes", d: "Grátis, mas arriscado", run() { const r = Math.random(); if (r < .25) { vote(4.2); E.car += 4; return ["📱 Sua live viralizou! Até a sua tia compartilhou. +4,2%", "great"] } if (r < .42) { vote(-1.8); E.rep -= 5; return ["📱 Você falou uma besteira ao vivo e virou meme. -1,8%", "bad"] } const g = R(.8, 2); vote(g); return [`📱 Live tranquila, bastante gente assistindo. +${f1(g)}%`, "good"] } },
    feira: { e: "🍌", n: "Corpo a corpo na feira", d: "Ganha carisma", run() { const g = R(.6, 1.4); vote(g); E.car += 3; E.rep += 2; return [`🍌 Você comeu pastel e abraçou feirantes em ${pick(CITIES)}. +${f1(g)}% e mais carisma.`, "good"] } },
    tv: { e: "📺", n: "Propaganda na TV", d: "Gasta R$ 20 mil", din: 20, run() { const g = R(2.2, 3.6); vote(g); return [`📺 Sua propaganda com jingle grudento passou no horário nobre. +${f1(g)}%`, "good"] } },
    doacao: { e: "💰", n: "Arrecadar doações", d: "Ganha dinheiro", run() { E.din += 22; if (Math.random() < .18) { E.rep -= 7; return ["💰 Arrecadou R$ 22 mil… mas um doador era meio suspeito. Reputação caiu.", "bad"] } return ["💰 Jantar de arrecadação: +R$ 22 mil para a campanha.", "good"] } },
    alianca: { e: "🤝", n: "Fazer aliança", d: "Mais apoio, menos reputação", run() { E.din += 15; E.cong += 12; E.rep -= 5; vote(1.6); return ["🤝 Você fechou aliança com o PCB (Partido dos Cachorros-quentes do Brasil). +1,6%, mais tempo de TV e apoio no Congresso.", "good"] } },
    dossie: { e: "🕵️", n: "Investigar o adversário", d: "Gasta R$ 8 mil", din: 8, run() { if (!E.dirt && Math.random() < .45) { E.dirt = 1; return [`🕵️ Achou algo! ${A().n} já deu calote no açougue do bairro. Guarde isso para o debate…`, "great"] } return ["🕵️ A investigação não achou nada de interessante.", ""] } },
    ataque: { e: "🗯️", n: "Propaganda contra o rival", d: "Tira votos dele, mancha você", din: 12, run() { const t = R(1.5, 3); vote(0, t); E.rep -= 4; return [`🗯️ Sua propaganda pegou no pé de ${A().n}. Ele caiu ${f1(t)}%, mas teve gente achando feio.`, ""] } },
    treino: { e: "🎓", n: "Treinar para o debate", d: "Melhora o debate", run() { E.prep++; return ["🎓 Você passou a tarde treinando respostas com sua equipe. Vai mandar bem no debate!", "good"] } },
  };
  const EVS = [
    { q: "📰 Um jornalista pergunta por que seu primo trabalha no seu partido.", o: [["Explicar com calma e mostrar o currículo dele", { rep: 4, v: .5 }], ["Fugir da pergunta", { v: -1.2 }], ["Brigar com o jornalista ao vivo", { v: -2, car: 3, rep: -6 }]] },
    { q: "🎤 Um cantor famoso quer gravar um vídeo apoiando você.", o: [["Aceitar e postar em todo lugar", { v: 2.5 }], ["Agradecer, mas não usar", { rep: 3 }]] },
    { q: "🥵 Você está exausto(a) depois de 20 cidades em uma semana.", o: [["Tirar um dia de folga", { car: 3 }], ["Seguir mesmo cansado(a)", { v: 1, car: -4, risk: [.35, { v: -2.5, t: "Você cochilou no meio de um comício e virou meme. 😴" }] }]] },
    { q: "🐶 Uma ONG pede que você adote um cachorro do abrigo como mascote da campanha.", o: [["Adotar o Caramelo!", { v: 2, car: 4 }], ["Não dá tempo de cuidar", { v: -.5 }]] },
    { q: "📊 Uma pesquisa mostra que você está atrás no Nordeste.", o: [["Fazer uma caravana pelo Nordeste", { din: -12, v: 2.6 }], ["Focar onde já está bem", { v: .6 }]] },
    { q: "📱 Espalharam uma fake news dizendo que você odeia pão de queijo.", o: [["Gravar vídeo comendo 10 pães de queijo", { v: 1.8, car: 3 }], ["Processar quem espalhou", { din: -6, rep: 3 }], ["Ignorar", { v: -1.5 }]] },
    { q: "💼 Um empresário oferece R$ 40 mil, mas quer um ministério se você ganhar.", o: [["Aceitar o dinheiro", { din: 40, rep: -8, risk: [.3, { v: -3.5, t: "Vazou o acordo com o empresário! Escândalo nos jornais." }] }], ["Recusar na hora", { rep: 6 }]] },
    { q: "🎬 Um programa de auditório te convida para dançar na TV.", o: [["Dançar o passinho do Enzola", { v: 2.4, car: 5, risk: [.25, { v: -1, t: "Você caiu no meio da dança… pelo menos rendeu risada." }] }], ["Ir só para a entrevista", { v: 1 }]] },
    { q: "🏫 Estudantes pedem que você assine compromisso com a educação.", o: [["Assinar e prometer mais escolas", { v: 1.6, rep: 2 }], ["Dizer que vai estudar o assunto", { v: -.4 }]] },
    { q: `🤡 O adversário te chamou de "hipopótamo sem graça" na TV.`, o: [["Responder com uma piada", { v: 1.4, car: 4 }], ["Ficar quieto(a) e ser elegante", { rep: 4 }], ["Xingar de volta", { v: -1, rep: -5, car: 2 }]] },
    { q: "🌧️ Uma enchente atinge uma cidade no meio da campanha.", o: [["Ir ajudar pessoalmente, sem câmeras", { rep: 6, v: 1 }], ["Ir ajudar e postar tudo", { v: 2, rep: -2 }], ["Manter a agenda", { v: -2 }]] },
    { q: "🧑‍💼 Seu marqueteiro quer mudar seu jingle para um funk.", o: [["Topar o funk", { v: 1.8, risk: [.3, { v: -1.2, t: "Os mais velhos não curtiram o funk…" }] }], ["Manter o jingle antigo", { v: .3 }]] },
    { q: "📸 Tiraram uma foto sua furando a fila da padaria.", o: [["Pedir desculpas publicamente", { rep: 2, v: -.4 }], ["Dizer que era montagem", { rep: -6, risk: [.5, { v: -2.4, t: "Provaram que a foto era real. Pegou mal!" }] }]] },
    { q: "🎮 Um streamer gigante te chama para jogar ao vivo.", o: [["Topar e jogar", { v: 2, car: 3 }], ["Não é coisa de candidato", { v: -.5 }]] },
    { q: "⛪ Líderes de vários grupos querem uma reunião com você.", o: [["Ir e ouvir todo mundo", { v: 1.2, cong: 6 }], ["Recusar, foco no povo", { rep: 2 }]] },
    { q: "🧾 Descobriram que sua campanha gastou demais com balões.", o: [["Assumir o erro e cortar gastos", { rep: 4, din: 5 }], ["Culpar o tesoureiro", { rep: -4 }]] },
  ];
  function weekEnd() {
    const a = A(); let g = R(.9, 2.2) * a.wk; g *= und() > 10 ? 1 : .4;
    E.o = cl(E.o + Math.min(g, und()), 3, 90);
    log(`${pick(["🦁", "📣", "📢"])} ${a.n} ${pick(["fez carreata", "gravou propaganda", "visitou um mercado", "fez live", "deu entrevista"])} e subiu ${f1(g)}%.`, "opp");
    if (!E.deck || !E.deck.length) E.deck = [...EVS.keys()].sort(() => Math.random() - .5);
    E.ev = E.deck.pop(); E.f = "ev"; save(); draw();
  }
  function applyFx(fx) {
    const t = [];
    if (fx.v) { vote(fx.v); t.push(`${fx.v > 0 ? "+" : ""}${f1(fx.v)}% votos`) }
    if (fx.din) { E.din += fx.din; t.push(`${fx.din > 0 ? "+" : "-"}R$ ${Math.abs(fx.din)} mil`) }
    if (fx.car) { E.car = cl(E.car + fx.car); t.push(`${fx.car > 0 ? "+" : ""}${fx.car} carisma`) }
    if (fx.rep) { E.rep = cl(E.rep + fx.rep); t.push(`${fx.rep > 0 ? "+" : ""}${fx.rep} reputação`) }
    if (fx.cong) E.cong = cl(E.cong + fx.cong);
    let extra = ""; if (fx.risk && Math.random() < fx.risk[0]) { const r = fx.risk[1]; vote(r.v); extra = " " + r.t + ` (${f1(r.v)}%)` }
    return [t.join(", "), extra];
  }

  /* ---------------- debate ---------------- */
  const TOP = { sau: "a fila nos hospitais", edu: "as escolas sem professor", seg: "a violência nas cidades", eco: "o preço do arroz e do feijão", amb: "as queimadas nas florestas" };
  function debRounds() {
    const a = A(), tp = Object.keys(TOP), t1 = E.band, t2 = pick(tp.filter(x => x !== t1));
    return [
      { who: "med", q: `Candidato Enzola, o que o senhor vai fazer sobre ${TOP[t1]}? Essa é a sua bandeira principal.`, o: [["Apresentar um plano com números e prazos", 3, "A plateia gostou do plano detalhado!"], ["Contar a história emocionante de uma família", 2.4, "Teve gente chorando na plateia."], ["Dizer que vai resolver tudo em 100 dias", .5, "Ninguém acreditou muito…"]] },
      { who: "adv", q: { ruge: "Você nunca trabalhou na vida! Eu sou o rei da selva! ROAR!", viral: "Seus vídeos têm menos curtidas que os meus. O povo não te conhece!", provoca: "Ha-ha-ha-há-há! Você é tão chato que até o mediador dormiu!", rico: "Com o meu dinheiro eu compraria o seu partido inteiro.", fofo: "Eu só queria que todo mundo tivesse uma rodinha para correr… e você?", elegante: "Com todo respeito, seu plano é tão fraco quanto seu terno." }[a.atk], o: [["Responder com calma e mostrar seus resultados", 2.6, "Resposta firme e elegante. Ponto para o Enzola!"], ["Fazer uma piada de volta", 2, "A plateia riu… da piada certa!"], ["Perder a paciência e gritar", -2.5, "O mediador teve que pedir calma. Pegou mal."]] },
      { who: "pla", q: `Pergunta da plateia: "Candidato, e ${TOP[t2]}? Ninguém fala disso!"`, o: [["Admitir que precisa melhorar e prometer ouvir especialistas", 2.2, "Honestidade conta pontos!"], ["Inventar um número bonito na hora", .4, "Os checadores de fatos já estão de olho…"], ["Mudar de assunto para sua bandeira", -.6, "A plateia percebeu a fuga."]] },
      { who: "you", q: `Agora é a sua vez de fazer uma pergunta para ${a.n}.`, o: [["Perguntar sobre o plano de governo dele", 1.8, `${a.n} gaguejou na resposta!`], ["Perguntar algo pessoal para provocar", .2, "Pareceu meio baixo nível…"], ...(E.dirt ? [["🕵️ Revelar o calote no açougue!", 4.2, `${a.n} ficou sem palavras! O estúdio inteiro fez "UOOOU".`]] : []), ["Elogiar ele e pedir uma resposta sobre emprego", 1.3, "Jogada esperta e simpática."]] },
      { who: "adv", q: `${a.n}: "Seu partido fez aliança com qualquer um só para ganhar tempo de TV!"`, o: [["Pedir direito de resposta e explicar as alianças", 1.8, "O mediador concedeu o direito de resposta."], ["Dizer que ele fez pior", .9, "Virou bate-boca, empate técnico."], ["Ficar em silêncio", -1.5, "O silêncio pareceu concordância."]] },
      { who: "med", q: "Considerações finais. Você tem um minuto.", o: [["Falar olhando para a câmera, com o coração", 2.8, "Encerramento emocionante!"], ["Repetir as propostas principais", 1.8, "Claro e objetivo."], ["Cantar o jingle da campanha", R(-1, 3.4), "Ninguém esperava por isso… 🎶"]] },
    ];
  }
  /* ---------------- governo ---------------- */
  const MINIS = {
    eco: [["Dra. Helena Prado", "Economista premiada", "tec"], ["Seu Jorginho do Centrão", "Aliado no Congresso", "ali"], ["Barão Patacas", "Milionário famoso", "fam"]],
    sau: [["Dr. Rafael Nunes", "Médico do SUS há 30 anos", "tec"], ["Dep. Marlene Souza", "Aliada de longa data", "ali"], ["Dr. Bombado", "Influencer fitness", "fam"]],
    edu: [["Profa. Lúcia Andrade", "Diretora de escola modelo", "tec"], ["Sen. Otávio Lima", "Aliado do partido", "ali"], ["MC Saber", "Cantor que faz rap de matemática", "fam"]],
    seg: [["Del. Carla Mendes", "Delegada experiente", "tec"], ["Cel. Ademar", "Aliado do Congresso", "ali"], ["Capitão Bigode", "Apresentador de TV policial", "fam"]],
    amb: [["Dra. Iara Tupã", "Cientista da Amazônia", "tec"], ["Dep. Fábio Verde", "Aliado do partido", "ali"], ["Flora Ativista", "Influencer verde famosa nas redes", "fam"]],
  };
  const DA = k => k === "amb" ? "do" : "da";
  const MT = { tec: ["Técnico", "Faz tudo dar certo mais vezes", "#22c55e"], ali: ["Aliado", "Mais apoio do Congresso", "#3b82f6"], fam: ["Famoso", "Povo gosta, mas é arriscado", "#f59e0b"] };
  const DECS = [
    { a: "eco", q: "💸 A inflação está subindo e o arroz ficou caro.", o: [["Congelar os preços", { ok: { aprov: 6, eco: -4 }, bad: { aprov: -4, eco: -10, t: "Sumiu arroz dos mercados!" } }], ["Cortar impostos dos alimentos", { ok: { aprov: 5, eco: 3 }, bad: { aprov: 1, eco: -5, t: "O governo ficou sem dinheiro para outras coisas." } }], ["Não mexer em nada", { ok: { aprov: -4, eco: 4 } }]] },
    { a: "sau", q: "🦠 Um vírus novo começou a se espalhar.", o: [["Vacinação em massa imediata", { ok: { aprov: 9, sau: 12 }, bad: { aprov: -3, sau: 2, t: "As vacinas atrasaram e o povo reclamou." } }], ["Esperar para ver", { ok: { aprov: -2 }, bad: { aprov: -10, sau: -14, t: "O vírus se espalhou rápido demais!" }, p: .35 }]] },
    { a: "edu", q: "📚 Professores entraram em greve pedindo aumento.", o: [["Dar o aumento", { ok: { aprov: 6, edu: 10, eco: -4 }, bad: { aprov: 2, eco: -7, t: "O aumento estourou o orçamento." } }], ["Negociar um meio-termo", { ok: { aprov: 3, edu: 5 }, bad: { aprov: -3, edu: -4, t: "A greve durou dois meses." } }], ["Cortar o ponto dos grevistas", { ok: { aprov: -6, edu: -6, eco: 2 } }]] },
    { a: "seg", q: "🚨 Os assaltos aumentaram nas capitais.", o: [["Mais policiais nas ruas", { ok: { aprov: 6, seg: 10, eco: -3 }, bad: { aprov: -2, seg: 2, t: "A polícia demorou para chegar nos bairros." } }], ["Investir em escolas e empregos para os jovens", { ok: { aprov: 3, seg: 6, edu: 4 }, bad: { aprov: -4, t: "O povo achou que demorava demais para ter efeito." } }]] },
    { a: "amb", q: "🔥 Queimadas enormes estão destruindo a floresta.", o: [["Mandar bombeiros e multar quem queimou", { ok: { aprov: 7, amb: 12 }, bad: { aprov: -2, amb: 3, t: "O fogo foi maior que os bombeiros." } }], ["Liberar a área para plantações", { ok: { aprov: -8, amb: -15, eco: 6 } }]] },
    { a: "eco", q: "🏭 Uma montadora quer abrir fábrica se ganhar isenção de impostos.", o: [["Dar a isenção", { ok: { aprov: 5, eco: 8 }, bad: { aprov: -2, eco: -2, t: "A fábrica abriu e fechou em um ano." } }], ["Recusar", { ok: { aprov: -2, eco: -1 } }]] },
    { a: "sau", q: "🏥 Faltam médicos no interior.", o: [["Programa de médicos no interior", { ok: { aprov: 7, sau: 10, eco: -3 }, bad: { aprov: 1, sau: 2, t: "Poucos médicos se inscreveram." } }], ["Telemedicina pelo celular", { ok: { aprov: 4, sau: 6 }, bad: { aprov: -3, t: "Metade do interior não tem internet boa." } }]] },
    { a: "edu", q: "💻 Proposta: dar um tablet para cada aluno da rede pública.", o: [["Aprovar", { ok: { aprov: 6, edu: 8, eco: -5 }, bad: { aprov: -3, eco: -6, t: "Os tablets quebraram em 3 meses." } }], ["Investir em reforma das escolas", { ok: { aprov: 4, edu: 6 }, bad: { aprov: 0, t: "As obras atrasaram." } }]] },
    { a: "seg", q: "🚓 Um vídeo mostra policiais exagerando numa abordagem.", o: [["Investigar e punir", { ok: { aprov: 5, seg: 3 }, bad: { aprov: -2, t: "A investigação foi lenta." } }], ["Defender os policiais", { ok: { aprov: -4, seg: 1 } }]] },
    { a: "amb", q: "🌊 Lixo plástico está tomando as praias.", o: [["Proibir canudos e sacolas plásticas", { ok: { aprov: 3, amb: 8, eco: -1 }, bad: { aprov: -3, t: "Comerciantes reclamaram muito." } }], ["Mutirão nacional de limpeza", { ok: { aprov: 5, amb: 5 }, bad: { aprov: 1, t: "Pouca gente apareceu." } }]] },
    { a: "eco", q: "📉 O dólar disparou.", o: [["Vender reservas para segurar o dólar", { ok: { aprov: 3, eco: 5 }, bad: { aprov: -4, eco: -6, t: "O dólar subiu mesmo assim." } }], ["Deixar o mercado se ajustar", { ok: { aprov: -3, eco: 3 }, bad: { aprov: -6, eco: -5, t: "As viagens e os videogames ficaram caríssimos." } }]] },
    { a: "sau", q: "🦟 Surto de dengue no verão.", o: [["Campanha com agentes de casa em casa", { ok: { aprov: 6, sau: 8 }, bad: { aprov: -1, t: "A chuva atrapalhou tudo." } }], ["Fumacê em todas as cidades", { ok: { aprov: 3, sau: 4, amb: -3 } }]] },
    { a: "edu", q: "🎓 Estudantes pedem passe livre no ônibus.", o: [["Aprovar o passe livre", { ok: { aprov: 7, edu: 5, eco: -4 } }], ["Dar desconto de 50%", { ok: { aprov: 3, edu: 2, eco: -1 } }]] },
    { a: "seg", q: "🏟️ Brigas de torcida estão assustando os estádios.", o: [["Torcida única nos clássicos", { ok: { aprov: 2, seg: 5 }, bad: { aprov: -3, t: "Os torcedores odiaram." } }], ["Cadastro com foto na entrada", { ok: { aprov: 4, seg: 7 }, bad: { aprov: -2, t: "As filas na entrada viraram caos." } }]] },
    { a: "amb", q: "⚡ Proposta de construir uma usina solar gigante no sertão.", o: [["Construir", { ok: { aprov: 6, amb: 8, eco: 3 }, bad: { aprov: -2, eco: -4, t: "A obra ficou mais cara que o previsto." } }], ["Fazer uma hidrelétrica no lugar", { ok: { aprov: 1, eco: 4, amb: -8 } }]] },
    { a: "eco", q: "🏛️ O Congresso quer aumentar o próprio salário.", o: [["Vetar", { ok: { aprov: 8, cong: -12 } }], ["Aprovar para ter apoio", { ok: { aprov: -7, cong: 12 } }]] },
  ];

  /* ---------------- tela ---------------- */
  function bars() {
    if (["camp", "ev", "debate"].includes(E.f)) {
      const u = und();
      return `<div class="el-poll"><div class="el-pl"><span><img src="${ME}" alt="">Enzola <b>${f1(E.v)}%</b></span><span class="u">Indecisos ${f1(u)}%</span><span><b>${f1(E.o)}%</b> ${esc(A().n)}<img class="el-ai" src="${A().img}" alt=""></span></div>
        <div class="el-pb"><i class="me" style="width:${E.v}%"></i><i class="un" style="width:${u}%"></i><i class="op" style="width:${E.o}%"></i></div>
        <div class="el-mini"><span>💵 R$ ${Math.round(E.din)} mil</span><span>✨ Carisma ${Math.round(E.car)}</span><span>🛡️ Reputação ${Math.round(E.rep)}</span></div></div>`;
    }
    if (["gov", "dec", "ano"].includes(E.f)) {
      return `<div class="el-poll"><div class="el-ap"><b>${Math.round(E.aprov)}%</b><span>aprovação do povo</span><span class="el-cg">🏛️ Congresso ${Math.round(E.cong)}%</span></div>
        <div class="el-areas">${Object.keys(AREAS).map(k => `<div><span>${AREAS[k][0]} ${AREAS[k][1]}</span><i><b style="width:${E.ar[k]}%;background:${E.ar[k] >= 60 ? "#22c55e" : E.ar[k] >= 40 ? "#f59e0b" : "#ef4444"}"></b></i></div>`).join("")}</div></div>`;
    }
    return "";
  }
  function phaseName() { return { setup: "Montando a chapa", camp: `Campanha · Semana ${E.sem} de 6`, ev: `Campanha · Semana ${E.sem} de 6`, debate: "📺 Debate do SBT", apur: "🗳️ Apuração", minis: "🏛️ Montando o governo", gov: `Mandato · Ano ${E.ano} de 4`, dec: `Mandato · Ano ${E.ano} de 4`, ano: `Mandato · Ano ${E.ano} de 4`, fim: "Fim de jogo" }[E.f] || "" }
  function shell(body) {
    return `<div class="ar-game el">${mgHud("Enzola Presidente", [["Recorde", "el-best", hubBest("eleicao") || 0]])}
      <div class="el-card"><img class="el-me" src="${ME}" alt="Enzola"><div><b>Enzola ${E.f !== "setup" ? esc(E.num) : ""}</b><small>${E.f !== "setup" ? esc(PART()) : "Candidato(a) à Presidência"}</small><em>${phaseName()}</em></div>${E.adv && !["gov", "dec", "ano", "fim", "minis"].includes(E.f) ? `<span class="el-vs">VS</span><img class="el-adv el-ai" src="${A().img}" alt="${esc(A().n)}">` : ""}</div>
      ${bars()}<div class="el-body">${body}</div></div>`;
  }
  function feed() { return `<div class="el-feed" id="el-feed">${E.log.slice(-14).map(([t, c]) => `<p class="${c}">${t}</p>`).join("")}</div>` }
  function draw() {
    if (!root) return; let b = "";
    if (E.f === "setup") {
      b = `<h3 class="el-h">Escolha seu adversário</h3><div class="el-advs">${Object.keys(ADV).map(k => `<button class="el-ac" data-el-adv="${k}" aria-pressed="${E.adv === k}"><img class="el-ai" src="${ADV[k].img}" alt=""><b>${ADV[k].n}</b><small>${ADV[k].st}</small></button>`).join("")}</div>
        <h3 class="el-h">Seu partido e número</h3>
        <div class="el-form"><label class="el-f sig"><span>Sigla</span><input id="el-sig" maxlength="6" autocomplete="off" autocapitalize="characters" value="${esc(E.sig || "")}" placeholder="PHE"></label>
          <label class="el-f num"><span>Número</span><input id="el-num" maxlength="2" inputmode="numeric" pattern="[0-9]*" autocomplete="off" value="${esc(E.num || "")}" placeholder="77"></label>
          <label class="el-f nm"><span>Nome do partido</span><input id="el-pn" maxlength="44" autocomplete="off" value="${esc(E.pn || "")}" placeholder="Partido dos Hipopótamos Enzolas"></label></div>
        <p class="el-tip">Digite o que quiser, ou toque numa ideia:</p>
        <div class="el-chips">${PARTS.map((p, i) => `<button data-el-part="${i}">${p}</button>`).join("")}</div>
        <h3 class="el-h">Sua bandeira principal</h3><div class="el-chips">${Object.keys(AREAS).map(k => `<button data-el-band="${k}" aria-pressed="${E.band === k}">${AREAS[k][0]} ${AREAS[k][1]}</button>`).join("")}</div>
        <button class="btn el-go" data-el="start" ${E.adv ? "" : "disabled"}>${E.adv ? "🚀 Lançar candidatura" : "Escolha um adversário"}</button>`;
    } else if (E.f === "camp") {
      b = `${feed()}<p class="el-sub">Semana ${E.sem}: você tem <b>${E.act}</b> ${E.act === 1 ? "ação" : "ações"} esta semana</p>
        <div class="el-acts">${Object.keys(ACTS).map(k => { const a = ACTS[k], no = a.din && E.din < a.din; return `<button class="el-act" data-el-act="${k}" ${no ? "disabled" : ""}><span>${a.e}</span><b>${a.n}</b><small>${no ? "Sem dinheiro" : a.d}</small></button>` }).join("")}</div>`;
    } else if (E.f === "ev") {
      const ev = EVS[E.ev];
      b = `${feed()}<div class="el-pop"><span class="el-tag">Acontecimento da semana ${E.sem}</span><p class="el-q">${ev.q}</p>${ev.o.map((o, i) => `<button class="el-op" data-el-ev="${i}">${o[0]}</button>`).join("")}</div>`;
    } else if (E.f === "debate") {
      const r = debRounds()[E.dI] || debRounds()[0]; E._r = r;
      const who = { med: ["🎙️", "Mediador"], adv: ["", A().n], pla: ["🙋", "Plateia"], you: ["", "Sua pergunta"] }[r.who];
      b = `<div class="el-studio"><div class="el-logo">DEBATE <b>SBT</b> · Presidente</div>
        <div class="el-pods"><div class="el-pod me ${r.who === "you" ? "on" : ""}"><img src="${ME}" alt=""><span>Enzola</span></div><div class="el-mod ${r.who === "med" || r.who === "pla" ? "on" : ""}">${r.who === "pla" ? "🙋" : "🎙️"}<span>${r.who === "pla" ? "Plateia" : "Mediador"}</span></div><div class="el-pod op ${r.who === "adv" ? "on" : ""}"><img class="el-ai" src="${A().img}" alt=""><span>${esc(A().n)}</span></div></div>
        <div class="el-meter"><span>Plateia</span><i><b style="width:${cl(50 + E.dS * 5)}%"></b></i></div>
        <div class="el-bub ${r.who}"><small>${who[0]} ${esc(who[1])} · Bloco ${E.dI + 1} de 6</small><p>${r.q}</p></div></div>
        <div class="el-ops">${r.o.map((o, i) => `<button class="el-op" data-el-deb="${i}">${o[0]}</button>`).join("")}</div>`;
    } else if (E.f === "apur") {
      b = `<div class="el-apur"><div class="el-logo">🗳️ APURAÇÃO · Presidente</div><p class="el-urn"><b id="el-urn">0,00%</b> das urnas apuradas</p>
        <div class="el-cand"><img src="${ME}" alt=""><div><b>Enzola ${esc(E.num)}</b><i><b id="el-bm"></b></i></div><strong id="el-pm">0%</strong></div>
        <div class="el-cand"><img class="el-ai" src="${A().img}" alt=""><div><b>${esc(A().n)}</b><i><b id="el-bo" class="o"></b></i></div><strong id="el-po">0%</strong></div>
        <div id="el-ares"></div></div>`;
    } else if (E.f === "minis") {
      const k = Object.keys(MINIS).find(x => E.min[x] == null);
      if (!k) { E.f = "gov"; return draw() }
      b = `<div class="el-pop"><span class="el-tag">🏛️ Ministério ${Object.keys(E.min).length + 1} de 5</span><p class="el-q">Quem vai ser o(a) ministro(a) ${DA(k)} <b>${AREAS[k][1]}</b>?</p>
        ${MINIS[k].map((m, i) => `<button class="el-op el-mi" data-el-min="${k}:${i}"><b>${m[0]}</b><small>${m[1]}</small><em style="--c:${MT[m[2]][2]}">${MT[m[2]][0]} · ${MT[m[2]][1]}</em></button>`).join("")}</div>`;
    } else if (E.f === "gov") {
      b = `${feed()}<button class="btn el-go" data-el="dec">📋 Próxima decisão (${E.dc + 1} de 3 do ano ${E.ano})</button>`;
    } else if (E.f === "dec") {
      const d = DECS[E.cur];
      b = `${feed()}<div class="el-pop"><span class="el-tag">${AREAS[d.a][0]} ${AREAS[d.a][1]} · Ministro(a): ${esc(MINIS[d.a][E.min[d.a]][0])}</span><p class="el-q">${d.q}</p>${d.o.map((o, i) => `<button class="el-op" data-el-dec="${i}">${o[0]}</button>`).join("")}</div>`;
    } else if (E.f === "ano") {
      b = `${feed()}<div class="el-pop"><span class="el-tag">📊 Fim do ano ${E.ano}</span><p class="el-q">${E.anoTxt || ""}</p><button class="btn el-go" data-el="ano">${E.ano >= 4 ? "Ver o fim do mandato" : "Começar o ano " + (E.ano + 1)}</button></div>`;
    } else if (E.f === "fim") {
      const r = E.end;
      b = `<div class="el-end"><span>${r.e}</span><h3>${r.t}</h3><p>${r.d}</p><p class="el-sc">${r.best ? "🏆 Novo recorde: " : "Pontuação: "}<b>${r.s}</b></p>
        <div class="cg-menu-a"><button class="btn" data-el="novo">Jogar de novo</button><button class="btn ghost" data-hub-rk="eleicao">Ranking</button></div></div>${feed()}`;
    }
    root.innerHTML = shell(b);
    const fd = $("#el-feed"); if (fd) fd.scrollTop = fd.scrollHeight;
    if (E.f === "apur") apur();
  }
  /* ---------------- fluxo ---------------- */
  function act(k) {
    if (E.f !== "camp" || E.act <= 0) return; const a = ACTS[k]; if (a.din && E.din < a.din) return;
    if (a.din) E.din -= a.din; const [t, c] = a.run(); E.car = cl(E.car); E.rep = cl(E.rep); log(t, c); E.act--;
    if (E.act <= 0) return weekEnd(); save(); draw();
  }
  function evPick(i) {
    const ev = EVS[E.ev], o = ev.o[i]; if (!o) return; const [t, x] = applyFx(o[1]);
    log(`👉 ${o[0]}${t ? " (" + t + ")" : ""}.${x ? " 😬" + x : ""}`, x ? "bad" : "");
    if (E.sem >= 6) { E.f = "debate"; E.dI = 0; E.dS = E.prep * .6; log("📺 Chegou o grande dia: Debate do SBT!", "great") }
    else { E.sem++; E.act = 3; E.f = "camp"; log(`— Semana ${E.sem} —`, "sep") }
    save(); draw();
  }
  function debPick(i) {
    if (busy) return; const r = E._r, o = r.o[i]; if (!o) return; busy = 1;
    let pts = o[1] + (E.car - 50) / 40 + E.prep * .25 - (A().deb || 1) * .4 + R(-.6, .6);
    if (o[1] < 0) pts = o[1] - R(0, .8);
    E.dS += pts;
    const bub = $(".el-bub"); if (bub) { bub.innerHTML = `<small>${pts >= 1.5 ? "👏 Plateia aplaudiu!" : pts >= .5 ? "🙂 Boa resposta" : pts >= 0 ? "😐 Morna" : "😬 Vaias"}</small><p>${o[2]}</p>`; bub.className = "el-bub res " + (pts >= .5 ? "good" : pts < 0 ? "bad" : "") }
    $$("[data-el-deb]").forEach(b => b.disabled = true);
    const m = $(".el-meter b"); if (m) m.style.width = cl(50 + E.dS * 5) + "%";
    setTimeout(() => {
      busy = 0; E.dI++;
      if (E.dI >= 6) {
        const g = E.dS * .75; vote(g > 0 ? g : g, g > 0 ? g * .35 : 0); if (g < 0) E.o = cl(E.o - g * .4, 3, 90);
        log(`📺 Debate encerrado! ${E.dS >= 6 ? "Todo mundo diz que você venceu." : E.dS >= 2 ? "Você foi bem." : E.dS >= 0 ? "Empate técnico." : "Você não foi bem…"} (${g >= 0 ? "+" : ""}${f1(g)}%)`, E.dS >= 2 ? "great" : E.dS < 0 ? "bad" : "");
        E.f = "apur"; const u = und(), w = Math.pow(E.v, 1.15) * (.8 + E.rep / 250), wo = Math.pow(E.o, 1.15) * 1.05;
        let fv = E.v + u * w / (w + wo) + R(-2.5, 2.5); let fo = 100 - fv; E.res = { v: cl(fv / (fv + fo) * 100, 1, 99) };
      }
      save(); draw();
    }, 1700);
  }
  function apur() {
    const fin = E.res.v, t0 = performance.now(), D = 7000; busy = 1;
    const step = now => {
      if (!root || !document.body.contains(root) || E.f !== "apur") { busy = 0; return }
      const p = Math.min(1, (now - t0) / D), noise = (1 - p) * Math.sin(now / 300) * 6;
      const v = cl(fin + noise * (1 - p) + (fin > 50 ? -1 : 1) * (1 - p) * 4, 1, 99);
      const set = (id, x) => { const e = $(id); if (e) e.textContent = x };
      set("#el-urn", (p * 100).toFixed(2).replace(".", ",") + "%"); set("#el-pm", f1(v) + "%"); set("#el-po", f1(100 - v) + "%");
      const bm = $("#el-bm"), bo = $("#el-bo"); if (bm) bm.style.width = v + "%"; if (bo) bo.style.width = 100 - v + "%";
      if (p < 1) requestAnimationFrame(step); else { busy = 0; apurEnd() }
    };
    requestAnimationFrame(step);
  }
  function apurEnd() {
    const won = E.res.v > 50, el = $("#el-ares"); if (!el) return;
    if (won) {
      log(`🎉 ELEITO(A)! Enzola venceu com ${f1(E.res.v)}% dos votos válidos!`, "great");
      el.innerHTML = `<div class="el-win"><span>🎉🦛🎉</span><h3>Enzola é o novo presidente!</h3><p>${f1(E.res.v)}% dos votos válidos. Agora é hora de governar.</p><button class="btn" data-el="posse">🏛️ Tomar posse</button></div>`;
      confetti();
    } else {
      el.innerHTML = `<div class="el-win lose"><span>😢</span><h3>${esc(A().n)} venceu a eleição</h3><p>Você teve ${f1(E.res.v)}% dos votos válidos.</p><button class="btn" data-el="perdeu">Continuar</button></div>`;
    }
    save();
  }
  function confetti() { const s = document.createElement("div"); s.className = "el-conf"; s.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random()}s;background:hsl(${Math.random() * 360} 90% 60%)"></i>`).join(""); document.body.appendChild(s); setTimeout(() => s.remove(), 4000) }
  function finish(kind) {
    let s, e, t, d;
    if (kind === "perdeu") { s = Math.round(E.res.v); e = "🗳️"; t = "Não foi dessa vez"; d = `${A().n} ganhou a eleição. Você teve ${f1(E.res.v)}% dos votos válidos. Tente outra estratégia!` }
    else if (kind === "imp") { s = 100 + Math.round(E.aprov / 2); e = "🔨"; t = "Impeachment!"; d = `Com ${Math.round(E.aprov)}% de aprovação e sem apoio no Congresso, você foi afastado(a) no ano ${E.ano}.` }
    else { const ok = E.aprov >= 50; s = 100 + Math.round(E.aprov) + (ok ? 50 : 0); e = ok ? "🏆" : "😬"; t = ok ? (E.aprov >= 70 ? "Presidente histórico!" : "Mandato aprovado!") : "Mandato reprovado"; d = ok ? `Você terminou os 4 anos com ${Math.round(E.aprov)}% de aprovação. O povo quer estátua do Enzola na praça!` : `Você terminou os 4 anos com só ${Math.round(E.aprov)}% de aprovação. O povo não gostou do governo.` }
    const best = hubScore("eleicao", s); mgEarn("eleicao", Math.min(40, Math.round(s / 6)), "e" + Date.now());
    E.end = { e, t, d, s, best }; E.f = "fim"; save(); draw();
    const b = $("#el-best"); if (b) b.textContent = Math.max(hubBest("eleicao") || 0, s);
    if (kind === "fim" && E.aprov >= 50) win();
  }
  /* vitória: libera a skin Enzola Presidente e passa o vídeo da vitória */
  function giveSkin() {
    try {
      lg = lg || lgLoad(); if (skinHas("presidente")) return false;
      lg.skins = { ...(lg.skins || {}), presidente: true }; lg.cert = lg.cert || {}; lg.cert.pres = spDay(0); lgSave(true);
      if (typeof W !== "undefined" && !W.missing && W.ok) setTimeout(() => walletCall("wallet_claim_skin", { p_id: "presidente" }, { quiet: true }).then(walletRefresh).catch(() => { }), 2500);   // espera o perfil salvar
      return true;
    } catch (e) { return false }
  }
  function win() {
    const fresh = giveSkin();
    const o = document.createElement("div"); o.className = "el-vic"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Você venceu");
    o.innerHTML = `<div class="el-vic-in">
      <video src="videos/presidente-vitoria.mp4" poster="videos/presidente-vitoria.jpg" playsinline autoplay></video>
      <div class="el-vic-top"><span>🏆</span><b>VOCÊ VENCEU!</b><small>Enzola terminou o mandato com ${Math.round(E.aprov)}% de aprovação</small></div>
      <button class="el-vic-snd" data-elv="snd" aria-label="Som">🔊</button>
      <div class="el-vic-bot"><div class="el-vic-skin"><img src="loja/a-presidente.webp" alt=""><div><b>${fresh ? "Skin desbloqueada!" : "Skin Enzola Presidente"}</b><small>${fresh ? "Enzola Presidente, com a faixa. Equipe na loja de skins." : "Você já tem essa skin. Equipe na loja de skins."}</small></div></div>
      <button class="btn" data-elv="ok">Continuar</button></div></div>`;
    document.body.appendChild(o); confetti();
    const v = o.querySelector("video");
    v.play().catch(() => { v.muted = true; o.querySelector("[data-elv=snd]").textContent = "🔇"; v.play().catch(() => { }) });
    o.addEventListener("click", e => {
      const b = e.target.closest("[data-elv]");
      if (!b) { if (e.target === v && v.paused) v.play().catch(() => { }); return }
      if (b.dataset.elv === "snd") { v.muted = !v.muted; b.textContent = v.muted ? "🔇" : "🔊" }
      else { v.pause(); o.remove() }
    });
    v.addEventListener("ended", () => o.classList.add("done"));
  }
  function minPick(k, i) {
    E.min[k] = i; const ty = MINIS[k][i][2];
    E.mq[k] = ty === "tec" ? .25 : ty === "ali" ? .05 : -.05;
    if (ty === "ali") E.cong = cl(E.cong + 8); if (ty === "tec") E.cong = cl(E.cong - 3); if (ty === "fam") { E.aprov = cl(E.aprov + 3); E.scand++ }
    log(`🏛️ ${MINIS[k][i][0]} é o(a) novo(a) ministro(a) ${DA(k)} ${AREAS[k][1]}.`, "");
    if (Object.keys(E.min).length >= 5) { E.f = "gov"; E.mdeck = [...DECS.keys()].sort(() => Math.random() - .5); log("— Ano 1 de mandato —", "sep") }
    save(); draw();
  }
  function decOpen() { if (!E.mdeck || !E.mdeck.length) E.mdeck = [...DECS.keys()].sort(() => Math.random() - .5); E.cur = E.mdeck.pop(); E.f = "dec"; save(); draw() }
  function decPick(i) {
    const d = DECS[E.cur], o = d.o[i]; if (!o) return; const fx = o[1];
    const pOk = fx.bad ? cl(.5 + (E.mq[d.a] || 0) + (E.cong - 50) / 400, .15, .92) : 1;
    const ok = Math.random() < (fx.p != null ? fx.p + (E.mq[d.a] || 0) : pOk), r = ok ? fx.ok : fx.bad;
    const ch = [];
    for (const k in r) { if (k === "t") continue; if (k === "aprov") E.aprov = cl(E.aprov + r[k]); else if (k === "cong") E.cong = cl(E.cong + r[k]); else E.ar[k] = cl(E.ar[k] + r[k]); if (k !== "t") ch.push(`${k === "aprov" ? "aprovação" : k === "cong" ? "Congresso" : AREAS[k][1]} ${r[k] > 0 ? "+" : ""}${r[k]}`) }
    log(`${ok ? "✅" : "❌"} ${o[0]}: ${ok ? "deu certo!" : r.t || "não deu muito certo."} (${ch.join(", ")})`, ok ? "good" : "bad");
    E.dc++;
    if (E.dc >= 3) { yearEnd() } else { E.f = "gov"; save(); draw() }
  }
  function yearEnd() {
    const avg = Object.values(E.ar).reduce((a, b) => a + b, 0) / 5;
    let txt = "";
    if (E.scand && Math.random() < .3 * E.scand) { const k = Object.keys(E.min).find(x => MINIS[x][E.min[x]][2] === "fam"); if (k) { E.aprov = cl(E.aprov - 8); E.scand--; txt += `😱 Escândalo: ${MINIS[k][E.min[k]][0]} postou foto de férias em iate com dinheiro público! -8 de aprovação.<br>` } }
    E.aprov = cl(E.aprov + (avg - E.aprov) * .25 + (E.ar.eco - 50) / 10 - 4);   // -4: desgaste natural de governar
    txt += `Sua aprovação está em <b>${Math.round(E.aprov)}%</b>. ${E.aprov >= 60 ? "O povo está gostando!" : E.aprov >= 40 ? "O povo está dividido." : "O povo está bravo com o governo."}`;
    log(`📊 Fim do ano ${E.ano}: aprovação ${Math.round(E.aprov)}%.`, "sep");
    if (E.aprov < 20 && E.cong < 40) return finish("imp");
    E.anoTxt = txt; E.f = "ano"; save(); draw();
  }
  function mount(el) {
    root = el; if (!load()) fresh(); partFix(); busy = 0;
    if (E.f === "apur" && E.end) E.f = "fim";
    draw();
  }
  function stop() { save(); root = null }
  document.addEventListener("click", e => {
    if (!root || !document.body.contains(root) || !E) return; let b;
    if ((b = e.target.closest("[data-el-adv]"))) { E.adv = b.dataset.elAdv; return draw() }
    if ((b = e.target.closest("[data-el-part]"))) { const p = PARTS[+b.dataset.elPart].split(" — "); E.sig = p[0]; E.pn = p[1]; save(); return draw() }
    if ((b = e.target.closest("[data-el-band]"))) { E.band = b.dataset.elBand; return draw() }
    if ((b = e.target.closest("[data-el-act]"))) return act(b.dataset.elAct);
    if ((b = e.target.closest("[data-el-ev]"))) return evPick(+b.dataset.elEv);
    if ((b = e.target.closest("[data-el-deb]"))) return debPick(+b.dataset.elDeb);
    if ((b = e.target.closest("[data-el-min]"))) { const [k, i] = b.dataset.elMin.split(":"); return minPick(k, +i) }
    if ((b = e.target.closest("[data-el-dec]"))) return decPick(+b.dataset.elDec);
    if ((b = e.target.closest("[data-el]"))) {
      const a = b.dataset.el;
      if (a === "start" && E.adv) { E.sig = SIG().toUpperCase(); E.pn = (E.pn || "").trim(); E.num = /^\d{2}$/.test(E.num) && +E.num >= 10 ? E.num : "77"; E.f = "camp"; E.o = 29 + Math.round(R(0, 8)); E.log = []; log(`🚀 Enzola ${esc(E.num)} lançou candidatura pelo ${esc(SIG())}! Bandeira: ${AREAS[E.band][0]} ${AREAS[E.band][1]}.`, "great"); log(`${ADV[E.adv].n} (${ADV[E.adv].p.split(" — ")[0]}) começa na frente nas pesquisas.`, "opp"); log("— Semana 1 —", "sep"); save(); draw() }
      else if (a === "posse") { E.f = "minis"; log("🏛️ Posse em Brasília! Hora de montar os ministérios.", "great"); save(); draw() }
      else if (a === "perdeu") finish("perdeu");
      else if (a === "dec") decOpen();
      else if (a === "ano") { if (E.ano >= 4) return finish("fim"); E.ano++; E.dc = 0; E.f = "gov"; log(`— Ano ${E.ano} de mandato —`, "sep"); save(); draw() }
      else if (a === "novo") { const k = [E.sig, E.pn, E.num]; fresh(); [E.sig, E.pn, E.num] = k; partFix(); save(); draw() }
    }
  });
  document.addEventListener("input", e => {
    if (!root || !E || E.f !== "setup") return; const t = e.target;
    if (t.id === "el-sig") { const v = t.value.toUpperCase().replace(/[^A-ZÀ-Ú0-9]/g, "").slice(0, 6); if (v !== t.value) t.value = v; E.sig = v }
    else if (t.id === "el-num") { const v = t.value.replace(/\D/g, "").slice(0, 2); if (v !== t.value) t.value = v; E.num = v }
    else if (t.id === "el-pn") E.pn = t.value.slice(0, 44);
    else return; save();
  });
  AR_EXT.eleicao = { mount, stop };
})();
