/* Jogos Enzola — Enzola Presidente (Minigames), jogo de decisões no estilo BitLife.
   Dois modos:
   • Rápido (o clássico): chapa → 6 semanas de campanha → debate do SBT → apuração → ministérios → 4 anos de mandato.
   • Completo: tudo do rápido e mais mapa do Brasil (viagens por região), 3 promessas de campanha cobradas no mandato,
     candidatos nanicos e 2º turno, debate com cronômetro, direito de resposta e nota da imprensa, Jornal do Enzola com a
     pesquisa Datahipo, votações no Congresso, crises (CPI, escândalos, impeachment), consequências encadeadas, reeleição,
     vários finais, conquistas que pagam Enzola Coins, ranking dos presidentes e cartão para postar no feed.
   Tudo fictício e de brincadeira. Progresso salvo no aparelho e na conta (tabela game_saves). */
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
  let E = null, root = null, busy = 0, tmr = 0;
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const f1 = v => (Math.round(v * 10) / 10).toLocaleString("pt-BR");
  const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a };
  const C = () => !!E && E.mode === "c";

  /* ---------------- modo completo: Brasil, promessas e conquistas ---------------- */
  /* regiões: [nome, emoji, tema que o povo de lá mais cobra, % do eleitorado] */
  const REG = { N: ["Norte", "🌳", "amb", 8], NE: ["Nordeste", "☀️", "edu", 27], CO: ["Centro-Oeste", "🌾", "eco", 8], SE: ["Sudeste", "🏙️", "seg", 42], S: ["Sul", "🧉", "sau", 15] };
  /* mapa em quadradinhos (linha, coluna) — um desenho simplificado do Brasil */
  const UFS = [["RR", "Roraima", "N", 0, 1], ["AP", "Amapá", "N", 0, 3], ["AC", "Acre", "N", 1, 0], ["AM", "Amazonas", "N", 1, 1], ["PA", "Pará", "N", 1, 2], ["MA", "Maranhão", "NE", 1, 3], ["CE", "Ceará", "NE", 1, 4], ["RN", "Rio Grande do Norte", "NE", 1, 5],
    ["RO", "Rondônia", "N", 2, 1], ["MT", "Mato Grosso", "CO", 2, 2], ["TO", "Tocantins", "N", 2, 3], ["PI", "Piauí", "NE", 2, 4], ["PB", "Paraíba", "NE", 2, 5], ["MS", "Mato Grosso do Sul", "CO", 3, 2], ["GO", "Goiás", "CO", 3, 3], ["BA", "Bahia", "NE", 3, 4], ["PE", "Pernambuco", "NE", 3, 5],
    ["PR", "Paraná", "S", 4, 2], ["DF", "Distrito Federal", "CO", 4, 3], ["MG", "Minas Gerais", "SE", 4, 4], ["AL", "Alagoas", "NE", 4, 5], ["SC", "Santa Catarina", "S", 5, 2], ["SP", "São Paulo", "SE", 5, 3], ["ES", "Espírito Santo", "SE", 5, 4], ["SE", "Sergipe", "NE", 5, 5], ["RS", "Rio Grande do Sul", "S", 6, 2], ["RJ", "Rio de Janeiro", "SE", 6, 4]];
  const UF = Object.fromEntries(UFS.map(u => [u[0], u]));
  const THEME = { amb: "floresta e rios cuidados", edu: "escola boa e emprego", eco: "economia forte e agro", seg: "segurança nas cidades", sau: "hospital que funcione" };
  const PROMS = {
    hosp: ["🏥", "Hospital em toda cidade grande", "sau"], rem: ["💊", "Remédio de graça na farmácia", "sau"], integ: ["🏫", "Escola em tempo integral", "edu"], net: ["📶", "Internet grátis nas escolas", "edu"],
    pol: ["🚓", "Mais policiais nas ruas", "seg"], luz: ["💡", "Praças iluminadas e seguras", "seg"], mata: ["🌳", "Desmatamento zero", "amb"], rios: ["🐟", "Rios limpos", "amb"],
    arroz: ["🍚", "Arroz e feijão mais baratos", "eco"], emp: ["💼", "1 milhão de empregos", "eco"], pastel: ["🥟", "Pastel de feira a 1 real", "eco"],
  };
  const PROM_OK = 62;   // a área precisa chegar a 62 para a promessa contar como cumprida
  const kept = id => E.ar[PROMS[id][2]] >= PROM_OK;
  const CONQ = {
    t1: ["🥇", "Ganhou no 1º turno", 15], virada: ["🔄", "Virada no 2º turno", 15], deb: ["🎙️", "Massacre no debate (nota 9 ou mais)", 10], mapa: ["🗺️", "Pintou o Brasil: venceu nas 5 regiões", 20],
    ficha: ["🧼", "Ficha limpa: mandato sem escândalo", 20], m80: ["🌟", "Fim de mandato com 80% de aprovação", 30], prom: ["🤝", "Promessa é dívida: cumpriu as 3", 20], reel: ["🔁", "Reeleito!", 25],
    imp: ["🛡️", "Escapou do impeachment", 15], cong: ["🏛️", "Rolo compressor: 5 leis aprovadas", 10], estatua: ["🗽", "Estátua na praça: 8 anos e 70%+", 30],
  };
  const CQK = () => "eleicao-conq:" + (user ? user.id : "x");
  let CQ = null;
  function cqLoad() { if (CQ) return CQ; try { CQ = JSON.parse(localStorage.getItem(CQK()) || "[]") } catch (e) { CQ = [] } if (!Array.isArray(CQ)) CQ = []; return CQ }
  function cqSave() { try { localStorage.setItem(CQK(), JSON.stringify(CQ)) } catch (e) { } if (user && sb) sb.from("game_saves").upsert({ user_id: user.id, game: "elei-conq", data: { ids: CQ }, updated_at: new Date().toISOString() }).then(() => { }, () => { }) }
  function conq(id) {
    cqLoad(); if (!CONQ[id] || CQ.includes(id)) return; CQ.push(id); cqSave();
    const c = CONQ[id]; log(`🏅 Conquista desbloqueada: ${c[0]} ${c[1]}!`, "great");
    try { toast(`🏅 Conquista: ${c[1]} (+${c[2]} 🪙)`) } catch (e) { }
    mgEarn("eleicao-conq", c[2], "conq-" + id);   // ref única: só paga uma vez por conta
  }

  function fresh() {
    const mode = E && E.mode || "r", prom = E && E.prom || [];
    E = { f: "setup", mode, adv: null, part: 0, num: 77, band: "sau", sem: 1, act: 3, v: 22, o: 30, din: 60, car: 50, rep: 60, prep: 0, dirt: 0, cong: 40, log: [], deck: null, dI: 0, dS: 0, res: null, min: {}, mq: {}, ano: 1, dc: 0, aprov: 55, ar: { eco: 50, sau: 50, edu: 50, seg: 50, amb: 50 }, mdeck: null, crisis: [], scand: 0,
      /* completo */ n: 0, rg: { N: 0, NE: 0, CO: 0, SE: 0, S: 0 }, prom: [...prom], fl: {}, flu: {}, t2: 0, t1res: null, mand: 1, jor: null, q: [], proj: 0, scn: 0, kp: 0, drU: 0, dtp: null, cru: [], advs: [] };
  }
  /* ---------------- salvar: aparelho + conta ---------------- */
  let cT = 0;
  function cloudSave(now) {
    if (!user || !sb || !E) return; clearTimeout(cT);
    const go = () => { if (!E) return; const d = { ...E, log: E.log.slice(-40) }; delete d._r; sb.from("game_saves").upsert({ user_id: user.id, game: "eleicao", data: d, updated_at: new Date().toISOString() }).then(() => { }, () => { }) };
    if (now) go(); else cT = setTimeout(go, 2500);
  }
  function save() { if (!E) return; E.ts = Date.now(); try { const d = { ...E }; delete d._r; localStorage.setItem(KEY(), JSON.stringify(d)) } catch (e) { } cloudSave() }
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY()) || "null"); if (o && o.f) { E = o; return true } } catch (e) { } return false }
  async function cloudLoad() {
    if (!user || !sb) return;
    try {
      const { data } = await sb.from("game_saves").select("game,data").eq("user_id", user.id).in("game", ["eleicao", "elei-conq"]);
      for (const r of data || []) {
        if (r.game === "elei-conq") { cqLoad(); const ids = (r.data && r.data.ids) || []; let ch = 0; ids.forEach(i => { if (CONQ[i] && !CQ.includes(i)) { CQ.push(i); ch = 1 } }); if (ch) try { localStorage.setItem(CQK(), JSON.stringify(CQ)) } catch (e) { } }
        else if (r.data && r.data.f && (r.data.ts || 0) > ((E && E.ts) || 0) + 1000) {
          E = r.data; norm(); try { localStorage.setItem(KEY(), JSON.stringify(E)) } catch (e) { }
          if (root && document.body.contains(root) && !busy) { draw(); try { toast("☁️ Progresso carregado da sua conta") } catch (e) { } }
        }
      }
    } catch (e) { }
  }
  /* jogos salvos antes do modo completo existir viram "rápido" */
  function norm() {
    if (!E.mode) E.mode = "r"; if (!E.rg) E.rg = { N: 0, NE: 0, CO: 0, SE: 0, S: 0 }; if (!E.prom) E.prom = []; if (!E.fl) E.fl = {}; if (!E.flu) E.flu = {}; if (!E.q) E.q = []; if (!E.cru) E.cru = []; if (!E.advs) E.advs = [];
    if (E.mand == null) E.mand = 1; if (E.n == null) E.n = 0; if (E.proj == null) E.proj = 0; if (E.scn == null) E.scn = 0; if (E.kp == null) E.kp = 0;
    partFix(); if (E.f === "apur" && E.end) E.f = "fim";
  }
  const A = () => ADV[E.adv];
  const und = () => Math.max(0, 100 - E.v - E.o - (E.n || 0));
  function vote(dv, dop) {   // dv: votos ganhos (dos indecisos); dop: votos tirados do adversário
    if (dv > 0) E.v += Math.min(dv, und()); else E.v = Math.max(3, E.v + dv);
    if (dop) { const t = Math.min(dop, E.o - 3); E.o -= t; if (dop > 0) E.v += t * .5 }
    E.v = cl(E.v, 3, 90); E.o = cl(E.o, 3, 90);
  }
  function log(t, cls) { E.log.push([t, cls || ""]); if (E.log.length > 80) E.log.shift() }

  /* ---------------- campanha ---------------- */
  const ACTS = {
    comicio: { e: "🎤", n: "Comício", d: "Gasta R$ 10 mil", din: 10, run() { const c = pick(CITIES), g = R(1.4, 3) * (.7 + E.car / 100); vote(g); return [`🎤 Comício lotado em ${c}! A galera gritou "Enzola!". +${f1(g)}% nas pesquisas.`, "good"] } },
    viagem: { e: "✈️", n: "Viajar pelo Brasil", d: "Escolha no mapa · R$ 8 mil", din: 8, c: 1 },
    redes: { e: "📱", n: "Live nas redes", d: "Grátis, mas arriscado", run() { const r = Math.random(); if (r < .25) { vote(4.2); E.car += 4; return ["📱 Sua live viralizou! Até a sua tia compartilhou. +4,2%", "great"] } if (r < .42) { vote(-1.8); E.rep -= 5; return ["📱 Você falou uma besteira ao vivo e virou meme. -1,8%", "bad"] } const g = R(.8, 2); vote(g); return [`📱 Live tranquila, bastante gente assistindo. +${f1(g)}%`, "good"] } },
    feira: { e: "🍌", n: "Corpo a corpo na feira", d: "Ganha carisma", run() { const g = R(.6, 1.4); vote(g); E.car += 3; E.rep += 2; return [`🍌 Você comeu pastel e abraçou feirantes em ${pick(CITIES)}. +${f1(g)}% e mais carisma.`, "good"] } },
    tv: { e: "📺", n: "Propaganda na TV", d: "Gasta R$ 20 mil", din: 20, run() { const g = R(2.2, 3.6); vote(g); return [`📺 Sua propaganda com jingle grudento passou no horário nobre. +${f1(g)}%`, "good"] } },
    doacao: { e: "💰", n: "Arrecadar doações", d: "Ganha dinheiro", run() { E.din += 22; if (Math.random() < .18) { E.rep -= 7; return ["💰 Arrecadou R$ 22 mil… mas um doador era meio suspeito. Reputação caiu.", "bad"] } return ["💰 Jantar de arrecadação: +R$ 22 mil para a campanha.", "good"] } },
    alianca: { e: "🤝", n: "Fazer aliança", d: "Mais apoio, menos reputação", run() { E.din += 15; E.cong += 12; E.rep -= 5; vote(1.6); if (C()) E.fl.alianca = 1; return ["🤝 Você fechou aliança com o PCB (Partido dos Cachorros-quentes do Brasil). +1,6%, mais tempo de TV e apoio no Congresso.", "good"] } },
    dossie: { e: "🕵️", n: "Investigar o adversário", d: "Gasta R$ 8 mil", din: 8, run() { if (!E.dirt && Math.random() < .45) { E.dirt = 1; return [`🕵️ Achou algo! ${A().n} já deu calote no açougue do bairro. Guarde isso para o debate…`, "great"] } return ["🕵️ A investigação não achou nada de interessante.", ""] } },
    ataque: { e: "🗯️", n: "Propaganda contra o rival", d: "Tira votos dele, mancha você", din: 12, run() { const t = R(1.5, 3); vote(0, t); E.rep -= 4; return [`🗯️ Sua propaganda pegou no pé de ${A().n}. Ele caiu ${f1(t)}%, mas teve gente achando feio.`, ""] } },
    treino: { e: "🎓", n: "Treinar para o debate", d: "Melhora o debate", run() { E.prep++; return ["🎓 Você passou a tarde treinando respostas com sua equipe. Vai mandar bem no debate!", "good"] } },
  };
  /* fl: marca uma escolha que volta a aparecer no mandato (modo completo) */
  const EVS = [
    { q: "📰 Um jornalista pergunta por que seu primo trabalha no seu partido.", o: [["Explicar com calma e mostrar o currículo dele", { rep: 4, v: .5 }], ["Fugir da pergunta", { v: -1.2, fl: "primo" }], ["Brigar com o jornalista ao vivo", { v: -2, car: 3, rep: -6, fl: "primo" }]] },
    { q: "🎤 Um cantor famoso quer gravar um vídeo apoiando você.", o: [["Aceitar e postar em todo lugar", { v: 2.5, fl: "cantor" }], ["Agradecer, mas não usar", { rep: 3 }]] },
    { q: "🥵 Você está exausto(a) depois de 20 cidades em uma semana.", o: [["Tirar um dia de folga", { car: 3 }], ["Seguir mesmo cansado(a)", { v: 1, car: -4, risk: [.35, { v: -2.5, t: "Você cochilou no meio de um comício e virou meme. 😴" }] }]] },
    { q: "🐶 Uma ONG pede que você adote um cachorro do abrigo como mascote da campanha.", o: [["Adotar o Caramelo!", { v: 2, car: 4, fl: "caramelo" }], ["Não dá tempo de cuidar", { v: -.5 }]] },
    { q: "📊 Uma pesquisa mostra que você está atrás no Nordeste.", o: [["Fazer uma caravana pelo Nordeste", { din: -12, v: 2.6, rg: "NE" }], ["Focar onde já está bem", { v: .6 }]] },
    { q: "📱 Espalharam uma fake news dizendo que você odeia pão de queijo.", o: [["Gravar vídeo comendo 10 pães de queijo", { v: 1.8, car: 3, rg: "SE" }], ["Processar quem espalhou", { din: -6, rep: 3 }], ["Ignorar", { v: -1.5 }]] },
    { q: "💼 Um empresário oferece R$ 40 mil, mas quer um ministério se você ganhar.", o: [["Aceitar o dinheiro", { din: 40, rep: -8, fl: "empresario", risk: [.3, { v: -3.5, t: "Vazou o acordo com o empresário! Escândalo nos jornais." }] }], ["Recusar na hora", { rep: 6 }]] },
    { q: "🎬 Um programa de auditório te convida para dançar na TV.", o: [["Dançar o passinho do Enzola", { v: 2.4, car: 5, risk: [.25, { v: -1, t: "Você caiu no meio da dança… pelo menos rendeu risada." }] }], ["Ir só para a entrevista", { v: 1 }]] },
    { q: "🏫 Estudantes pedem que você assine compromisso com a educação.", o: [["Assinar e prometer mais escolas", { v: 1.6, rep: 2 }], ["Dizer que vai estudar o assunto", { v: -.4 }]] },
    { q: `🤡 O adversário te chamou de "hipopótamo sem graça" na TV.`, o: [["Responder com uma piada", { v: 1.4, car: 4 }], ["Ficar quieto(a) e ser elegante", { rep: 4 }], ["Xingar de volta", { v: -1, rep: -5, car: 2 }]] },
    { q: "🌧️ Uma enchente atinge uma cidade no meio da campanha.", o: [["Ir ajudar pessoalmente, sem câmeras", { rep: 6, v: 1 }], ["Ir ajudar e postar tudo", { v: 2, rep: -2 }], ["Manter a agenda", { v: -2 }]] },
    { q: "🧑‍💼 Seu marqueteiro quer mudar seu jingle para um funk.", o: [["Topar o funk", { v: 1.8, fl: "funk", risk: [.3, { v: -1.2, t: "Os mais velhos não curtiram o funk…" }] }], ["Manter o jingle antigo", { v: .3 }]] },
    { q: "📸 Tiraram uma foto sua furando a fila da padaria.", o: [["Pedir desculpas publicamente", { rep: 2, v: -.4 }], ["Dizer que era montagem", { rep: -6, fl: "montagem", risk: [.5, { v: -2.4, t: "Provaram que a foto era real. Pegou mal!" }] }]] },
    { q: "🎮 Um streamer gigante te chama para jogar ao vivo.", o: [["Topar e jogar", { v: 2, car: 3 }], ["Não é coisa de candidato", { v: -.5 }]] },
    { q: "⛪ Líderes de vários grupos querem uma reunião com você.", o: [["Ir e ouvir todo mundo", { v: 1.2, cong: 6 }], ["Recusar, foco no povo", { rep: 2 }]] },
    { q: "🧾 Descobriram que sua campanha gastou demais com balões.", o: [["Assumir o erro e cortar gastos", { rep: 4, din: 5 }], ["Culpar o tesoureiro", { rep: -4 }]] },
  ];
  /* acontecimentos extras do modo completo (rg: região que gosta da escolha) */
  const EVS2 = [
    { q: "🌵 Uma seca forte castiga o sertão nordestino.", o: [["Prometer cisternas para todas as famílias", { v: 1.8, rg: "NE" }], ["Dizer que é problema dos governadores", { v: -1.5, rg: "NE", rgv: -4 }]] },
    { q: "🌳 Garimpeiros ilegais invadiram terras indígenas no Norte.", o: [["Prometer expulsar os garimpeiros", { v: 1.2, rep: 3, rg: "N" }], ["Evitar o assunto", { v: -.8, rg: "N", rgv: -2 }]] },
    { q: "🧉 Um gaúcho te desafia a tomar chimarrão ao vivo, sem fazer careta.", o: [["Tomar tudo sorrindo", { v: 1, car: 3, rg: "S", risk: [.3, { v: -.6, t: "Você queimou a língua e fez careta ao vivo. 🥵" }] }], ["Recusar educadamente", { rg: "S", rgv: -1 }]] },
    { q: "🌾 Produtores do agro pedem uma reunião em Goiás.", o: [["Ir e ouvir as demandas", { v: 1, din: 8, rg: "CO" }], ["Mandar um assessor", { rg: "CO", rgv: -2 }]] },
    { q: "🚇 O metrô de São Paulo parou e você estava dentro!", o: [["Gravar vídeo conversando com os passageiros", { v: 2, car: 3, rg: "SE" }], ["Reclamar do trânsito nas redes", { v: -1 }]] },
    { q: "🐊 Um jacaré apareceu no seu comício no Pantanal.", o: [["Fazer carinho (com cuidado) no jacaré", { v: 2.2, car: 5, rg: "CO", risk: [.2, { v: -1, t: "O jacaré não gostou e você saiu correndo. Virou meme." }] }], ["Cancelar o comício", { v: -.6 }]] },
    { q: "🎸 Uma dupla sertaneja quer fazer a música da sua campanha.", o: [["Aceitar o sertanejo", { v: 1.6, rg: "CO" }], ["Preferir um forró", { v: 1, rg: "NE" }]] },
    { q: "🗳️ O TSE te multou por propaganda antes da hora.", o: [["Pagar a multa e pedir desculpas", { din: -6, rep: 3 }], ["Recorrer na Justiça", { din: -3, risk: [.4, { v: -1.2, t: "Você perdeu o recurso e virou notícia." }] }]] },
    { q: "👵 Uma vovó viralizou dizendo que vai votar em você.", o: [["Visitar a vovó com um bolo", { v: 2, car: 3 }], ["Repostar o vídeo", { v: 1 }]] },
    { q: "🤖 Um vídeo falso feito por IA mostra você cantando muito mal.", o: [["Cantar de verdade para provar que é pior ainda", { v: 1.6, car: 4 }], ["Denunciar à polícia", { rep: 3, din: -4 }]] },
    { q: "🏖️ Te convidaram para um luau numa praia do Nordeste.", o: [["Ir e tocar violão", { v: 1.4, rg: "NE" }], ["Ficar trabalhando", { rep: 2 }]] },
    { q: "🧑‍🌾 Pequenos agricultores do Sul pedem crédito barato.", o: [["Prometer crédito com juros baixos", { v: 1.4, rg: "S" }], ["Dizer que não tem dinheiro", { v: -.8, rg: "S", rgv: -2 }]] },
    { q: "📺 Um telejornal quer uma entrevista de 30 minutos, sem cortes.", o: [["Aceitar e estudar muito antes", { v: 1.6, prep: 1 }], ["Recusar", { v: -1.2 }]] },
    { q: "🏥 Médicos denunciam falta de remédios nos postos.", o: [["Visitar um posto e ouvir a equipe", { v: 1.2, rep: 2, rg: "S" }], ["Prometer remédio de graça para todos", { v: 2, rep: -3 }]] },
    { q: "🚧 Uma ponte desabou numa rodovia federal.", o: [["Prometer a obra pronta em 6 meses", { v: 1, risk: [.3, { v: -1.4, t: "Engenheiros disseram que é impossível. Pegou mal." }] }], ["Prometer investigar os culpados", { rep: 3 }]] },
    { q: "🦛 O zoológico quer batizar um hipopótamo bebê de Enzolinha.", o: [["Aceitar e ir conhecer o filhote", { v: 2.2, car: 4 }], ["Não misturar política com bicho", { v: -.3 }]] },
    { q: "💬 O grupo de WhatsApp da família espalhou que você é extraterrestre.", o: [["Fazer live com a sua mãe desmentindo", { v: 1.4, car: 3 }], ["Brincar: \"só sou de Marte nos fins de semana\"", { v: 1, car: 4 }]] },
    { q: "📉 Uma pesquisa estranha te coloca em 3º lugar.", o: [["Questionar a pesquisa na TV", { rep: -1, v: .4 }], ["Usar para animar a militância", { v: 1.2 }]] },
    { q: "🛵 Entregadores de aplicativo fazem protesto em São Paulo.", o: [["Ir lá e prometer direitos", { v: 1.8, rg: "SE" }], ["Ficar neutro", { v: -.4 }]] },
    { q: "🎓 Universitários vaiam você num campus.", o: [["Sentar e debater com eles", { v: 1.5, rep: 4 }], ["Ir embora", { v: -1 }]] },
    { q: "🥘 Te ofereceram um acarajé bem apimentado em Salvador.", o: [["Comer tudo", { v: 1.6, car: 3, rg: "NE", risk: [.25, { v: -.6, t: "Você chorou de pimenta ao vivo. 🌶️" }] }], ["Pedir sem pimenta", { rg: "NE", rgv: -1 }]] },
    { q: "🚤 Ribeirinhos da Amazônia te convidam para conhecer a região de barco.", o: [["Ir de barco", { v: 1.2, din: -5, rg: "N", rgv: 5 }], ["Agradecer por vídeo", { v: .3 }]] },
    { q: "🏭 Metalúrgicos do ABC querem ouvir suas propostas.", o: [["Discursar em cima do caminhão de som", { v: 1.6, rg: "SE" }], ["Mandar um vídeo", { v: .4 }]] },
    { q: "💸 Seu tesoureiro sugere caixa 2 para pagar a propaganda.", o: [["Recusar e demitir o tesoureiro", { rep: 6 }], ["Aceitar", { din: 30, rep: -10, fl: "caixa2", risk: [.35, { v: -3, t: "A Polícia Federal descobriu o caixa 2!" }] }]] },
    { q: "🎭 Um humorista famoso fez uma imitação sua.", o: [["Rir e gravar um vídeo junto", { v: 1.6, car: 4 }], ["Pedir para tirar do ar", { v: -1.4, rep: -2 }]] },
    { q: "🌏 Num podcast, perguntam qual é a capital da Austrália.", o: [["Responder \"Camberra\"", { v: .8, rep: 2 }], ["Chutar \"Sydney\"", { v: -.8, car: 2 }]] },
    { q: "🐄 Uma vaca invadiu o palanque num comício no Centro-Oeste.", o: [["Adotar a vaca como vice simbólica", { v: 2, car: 5, rg: "CO" }], ["Pedir para tirarem a vaca", { v: -.4 }]] },
    { q: "🧒 Crianças de uma escola te mandaram desenhos.", o: [["Fazer um mural com os desenhos", { v: 1.2, car: 2 }], ["Usar os desenhos na propaganda", { v: 1.6, rep: -2 }]] },
    { q: "🌐 Hackers invadiram o site da campanha.", o: [["Contratar especialistas", { din: -8, rep: 2 }], ["Fazer piada com isso", { v: .6, risk: [.3, { v: -1.4, t: "Os hackers vazaram seus memes ruins." }] }]] },
    { q: "⚽ Um ex-jogador da Seleção quer te apoiar.", o: [["Aceitar e bater uma bola com ele", { v: 2, car: 3 }], ["Agradecer sem usar", { rep: 2 }]] },
    { q: "🏔️ Frio recorde no Sul, com neve na serra.", o: [["Lançar a campanha do agasalho", { v: 1.4, rg: "S", rgv: 4 }], ["Postar foto brincando na neve", { v: .6, rep: -1 }]] },
    { q: "🏛️ Um partido grande oferece apoio em troca de cargos.", o: [["Aceitar o apoio", { cong: 14, v: 1.2, rep: -4, fl: "centrao" }], ["Recusar", { rep: 4 }]] },
    { q: "📻 Uma rádio do interior quer uma entrevista às 5h da manhã.", o: [["Acordar cedo e ir", { v: 1.2, car: 2 }], ["Dormir mais um pouco", { v: -.6 }]] },
    { q: "🍕 Perguntaram: pizza com ou sem ketchup?", o: [["Sem ketchup, claro", { v: .8, rg: "SE" }], ["Com ketchup!", { v: 1, car: 3, rep: -2, risk: [.3, { v: -.8, t: "Os paulistanos ficaram revoltados. 🍕" }] }]] },
  ];
  const EVA = EVS.concat(EVS2);
  function weekEnd() {
    const a = A(); let g = R(.9, 2.2) * a.wk * (C() ? (E.mand === 2 ? 1.25 : 1) * (E.t2 ? 1.1 : 1) : 1); g *= und() > 10 ? 1 : .4;
    E.o = cl(E.o + Math.min(g, und()), 3, 90);
    log(`${pick(["🦁", "📣", "📢"])} ${a.n} ${pick(["fez carreata", "gravou propaganda", "visitou um mercado", "fez live", "deu entrevista"])} e subiu ${f1(g)}%.`, "opp");
    if (C()) {
      const r = pick(Object.keys(REG)); E.rg[r] = cl(E.rg[r] - R(.8, 2), -20, 20);
      if (!E.t2) { const dn = R(-.7, .5); E.n = cl(E.n + Math.min(dn, und()), 3, 20) }
      E.jor = jornalCamp();
    }
    if (!E.deck || !E.deck.length) E.deck = shuf([...(C() ? EVA : EVS).keys()]);
    E.ev = E.deck.pop(); E.f = "ev"; save(); draw();
  }
  function applyFx(fx) {
    const t = [];
    if (fx.v) { vote(fx.v); t.push(`${fx.v > 0 ? "+" : ""}${f1(fx.v)}% votos`) }
    if (fx.din) { E.din += fx.din; t.push(`${fx.din > 0 ? "+" : "-"}R$ ${Math.abs(fx.din)} mil`) }
    if (fx.car) { E.car = cl(E.car + fx.car); t.push(`${fx.car > 0 ? "+" : ""}${fx.car} carisma`) }
    if (fx.rep) { E.rep = cl(E.rep + fx.rep); t.push(`${fx.rep > 0 ? "+" : ""}${fx.rep} reputação`) }
    if (fx.cong) E.cong = cl(E.cong + fx.cong);
    if (fx.prep) E.prep += fx.prep;
    if (C()) {
      if (fx.fl) E.fl[fx.fl] = 1;
      if (fx.rg) { const d = fx.rgv != null ? fx.rgv : 3.5; E.rg[fx.rg] = cl(E.rg[fx.rg] + d, -20, 20); t.push(`${d > 0 ? "+" : ""}${f1(d)} no ${REG[fx.rg][0]}`) }
    }
    let extra = ""; if (fx.risk && Math.random() < fx.risk[0]) { const r = fx.risk[1]; vote(r.v); extra = " " + r.t + ` (${f1(r.v)}%)` }
    return [t.join(", "), extra];
  }
  /* viagem pelo mapa (modo completo) */
  function travel(uf) {
    const u = UF[uf]; if (!u || E.f !== "mapa" || E.din < 8) return; const r = u[2], th = REG[r][2];
    const match = (E.band === th ? 1 : 0) + E.prom.filter(p => PROMS[p][2] === th).length;
    E.din -= 8; const g = R(.8, 1.8) * (.75 + E.car / 120) * (1 + .25 * match) * (.6 + REG[r][3] / 50); vote(g);
    const rv = R(3, 5) * (1 + .3 * match); E.rg[r] = cl(E.rg[r] + rv, -20, 20);
    log(`✈️ Você foi para ${u[1]} (${REG[r][0]}). O povo de lá quer ${THEME[th]}.${match ? ` Sua proposta de ${AREAS[th][1]} fez sucesso!` : ""} +${f1(g)}% e +${f1(rv)} de apoio no ${REG[r][0]}.`, match ? "great" : "good");
    E.act--; if (E.act <= 0) return weekEnd(); E.f = "camp"; save(); draw();
  }
  /* Jornal do Enzola + pesquisa Datahipo */
  function datahipo() { const e = () => R(-1.5, 1.5), v = cl(E.v + e(), 1, 95), o = cl(E.o + e(), 1, 95), n = C() && !E.t2 ? cl(E.n + e() * .5, 0, 30) : 0; return [v, o, n] }
  function jornalCamp() {
    const a = A(), p = datahipo(), d = p[0] - p[1];
    const h = d > 6 ? `Enzola dispara e abre ${f1(d)} pontos sobre ${a.n}` : d > 0 ? `Enzola passa à frente de ${a.n} na pesquisa` : d > -4 ? `Empate técnico: Enzola e ${a.n} brigam voto a voto` : `${a.n} lidera e Enzola corre atrás`;
    const s = pick([`Comitê do ${SIG()} comemora o crescimento nas redes.`, `Analistas dizem que os indecisos vão decidir a eleição.`, `${a.n} promete "virar o jogo" no debate.`, `Eleitores do ${REG[Object.keys(E.rg).sort((x, y) => E.rg[y] - E.rg[x])[0]][0]} são os que mais gostam de Enzola.`, `Campanhas gastam milhões em santinhos e jingles.`]);
    return { h, s, p, ed: 100 + E.sem + (E.t2 ? 10 : 0) + (E.mand - 1) * 50 };
  }
  function jornalHTML(j) {
    if (!j) return ""; const a = E.adv ? A() : null;
    return `<div class="el-jor"><div class="el-jor-h"><b>📰 JORNAL DO ENZOLA</b><small>Edição nº ${j.ed}</small></div><h4>${esc(j.h)}</h4><p>${esc(j.s)}</p>
      ${j.p && a ? `<div class="el-dh"><span>📊 Pesquisa Datahipo</span><b>Enzola ${f1(j.p[0])}%</b><b class="o">${esc(a.n)} ${f1(j.p[1])}%</b>${j.p[2] ? `<b class="n">Outros ${f1(j.p[2])}%</b>` : ""}<small>margem de erro de 2 pontos</small></div>` : ""}
      ${j.ap != null ? `<div class="el-dh"><span>📊 Datahipo</span><b>Aprovam o governo: ${Math.round(j.ap)}%</b><small>margem de erro de 2 pontos</small></div>` : ""}</div>`;
  }

  /* ---------------- debate ---------------- */
  const TOP = { sau: "a fila nos hospitais", edu: "as escolas sem professor", seg: "a violência nas cidades", eco: "o preço do arroz e do feijão", amb: "as queimadas nas florestas" };
  function debRounds() {
    const a = A(), tp = Object.keys(TOP), t1 = E.band;
    if (!E.dtp || E.dtp === t1) E.dtp = pick(tp.filter(x => x !== t1)); const t2 = E.dtp;
    if (E.dJ == null) E.dJ = R(-1, 3.4);
    const all = [
      { who: "med", q: `Candidato Enzola, o que o senhor vai fazer sobre ${TOP[t1]}? Essa é a sua bandeira principal.`, o: [["Apresentar um plano com números e prazos", 3, "A plateia gostou do plano detalhado!"], ["Contar a história emocionante de uma família", 2.4, "Teve gente chorando na plateia."], ["Dizer que vai resolver tudo em 100 dias", .5, "Ninguém acreditou muito…"]] },
      { who: "adv", q: { ruge: "Você nunca trabalhou na vida! Eu sou o rei da selva! ROAR!", viral: "Seus vídeos têm menos curtidas que os meus. O povo não te conhece!", provoca: "Ha-ha-ha-há-há! Você é tão chato que até o mediador dormiu!", rico: "Com o meu dinheiro eu compraria o seu partido inteiro.", fofo: "Eu só queria que todo mundo tivesse uma rodinha para correr… e você?", elegante: "Com todo respeito, seu plano é tão fraco quanto seu terno." }[a.atk], o: [["Responder com calma e mostrar seus resultados", 2.6, "Resposta firme e elegante. Ponto para o Enzola!"], ["Fazer uma piada de volta", 2, "A plateia riu… da piada certa!"], ["Perder a paciência e gritar", -2.5, "O mediador teve que pedir calma. Pegou mal."]] },
      { who: "pla", q: `Pergunta da plateia: "Candidato, e ${TOP[t2]}? Ninguém fala disso!"`, o: [["Admitir que precisa melhorar e prometer ouvir especialistas", 2.2, "Honestidade conta pontos!"], ["Inventar um número bonito na hora", .4, "Os checadores de fatos já estão de olho…"], ["Mudar de assunto para sua bandeira", -.6, "A plateia percebeu a fuga."]] },
      { who: "you", q: `Agora é a sua vez de fazer uma pergunta para ${a.n}.`, o: [["Perguntar sobre o plano de governo dele", 1.8, `${a.n} gaguejou na resposta!`], ["Perguntar algo pessoal para provocar", .2, "Pareceu meio baixo nível…"], ...(E.dirt ? [["🕵️ Revelar o calote no açougue!", 4.2, `${a.n} ficou sem palavras! O estúdio inteiro fez "UOOOU".`, "acougue"]] : []), ["Elogiar ele e pedir uma resposta sobre emprego", 1.3, "Jogada esperta e simpática."]] },
      { who: "adv", q: `${a.n}: "Seu partido fez aliança com qualquer um só para ganhar tempo de TV!"`, o: [["Explicar as alianças com calma", 1.8, "Resposta clara, o mediador aprovou."], ["Dizer que ele fez pior", .9, "Virou bate-boca, empate técnico."], ["Ficar em silêncio", -1.5, "O silêncio pareceu concordância."]] },
      { who: "med", q: "Considerações finais. Você tem um minuto.", o: [["Falar olhando para a câmera, com o coração", 2.8, "Encerramento emocionante!"], ["Repetir as propostas principais", 1.8, "Claro e objetivo."], ["Cantar o jingle da campanha", E.dJ, "Ninguém esperava por isso… 🎶"]] },
    ];
    if (C() && E.mand === 2) all[1].q = `${a.n}: "Você teve 4 anos e o país continua com ${TOP[t2]}! Por que o povo deveria te dar mais 4?"`;
    return C() && E.t2 ? [all[0], all[1], all[3], all[5]] : all;
  }
  /* direito de resposta (modo completo): pedido no lugar de responder um ataque */
  const DR = () => ({ who: "you", dr: 1, q: `✋ Direito de resposta concedido! Você tem 1 minuto para responder ao ataque de ${A().n}.`, o: [["Desmontar a acusação com dados e calma", 3.2, "Resposta certeira! O adversário ficou vermelho."], ["Devolver o ataque com uma piada", 2, "A plateia gargalhou."], ["Ficar nervoso(a) e gaguejar", -1.2, "Desperdiçou o direito de resposta…"]] });
  const TD = () => E.t2 ? 10000 : 12000;
  function tStop() { if (tmr) { clearTimeout(tmr); tmr = 0 } }
  function tStart() {
    tStop(); const b = $(".el-tmr b"); if (!b) return; const d = TD();
    b.style.transition = "none"; b.style.width = "100%"; void b.offsetWidth; b.style.transition = `width ${d}ms linear`; b.style.width = "0%";
    tmr = setTimeout(() => { tmr = 0; if (root && E && E.f === "debate" && !busy) debResolve(null) }, d);
  }
  function react(pts) {
    const st = $(".el-studio"); if (!st) return;
    const set = pts >= 1.5 ? ["👏", "🎉", "👏", "😍", "👏"] : pts >= .5 ? ["🙂", "👍", "👏"] : pts >= 0 ? ["😐", "🤷"] : ["😡", "👎", "😴", "🍅"];
    set.forEach((e, i) => { const s = document.createElement("span"); s.className = "el-rx"; s.textContent = e; s.style.left = R(8, 88) + "%"; s.style.animationDelay = i * .12 + "s"; st.appendChild(s); setTimeout(() => s.remove(), 2400) });
  }
  const DN = () => C() && E.t2 ? 4 : 6;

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
  /* lei: 1 → no modo completo o projeto precisa passar na Câmara (257 de 513 votos) */
  const DECS = [
    { a: "eco", q: "💸 A inflação está subindo e o arroz ficou caro.", o: [["Congelar os preços", { ok: { aprov: 6, eco: -4 }, bad: { aprov: -4, eco: -10, t: "Sumiu arroz dos mercados!" } }], ["Cortar impostos dos alimentos", { ok: { aprov: 5, eco: 3 }, bad: { aprov: 1, eco: -5, t: "O governo ficou sem dinheiro para outras coisas." } }], ["Não mexer em nada", { ok: { aprov: -4, eco: 4 } }]] },
    { a: "sau", q: "🦠 Um vírus novo começou a se espalhar.", o: [["Vacinação em massa imediata", { ok: { aprov: 9, sau: 12 }, bad: { aprov: -3, sau: 2, t: "As vacinas atrasaram e o povo reclamou." } }], ["Esperar para ver", { ok: { aprov: -2 }, bad: { aprov: -10, sau: -14, t: "O vírus se espalhou rápido demais!" }, p: .35 }]] },
    { a: "edu", q: "📚 Professores entraram em greve pedindo aumento.", o: [["Dar o aumento", { ok: { aprov: 6, edu: 10, eco: -4 }, bad: { aprov: 2, eco: -7, t: "O aumento estourou o orçamento." } }], ["Negociar um meio-termo", { ok: { aprov: 3, edu: 5 }, bad: { aprov: -3, edu: -4, t: "A greve durou dois meses." } }], ["Cortar o ponto dos grevistas", { ok: { aprov: -6, edu: -6, eco: 2 } }]] },
    { a: "seg", q: "🚨 Os assaltos aumentaram nas capitais.", o: [["Mais policiais nas ruas", { ok: { aprov: 6, seg: 10, eco: -3 }, bad: { aprov: -2, seg: 2, t: "A polícia demorou para chegar nos bairros." } }], ["Investir em escolas e empregos para os jovens", { ok: { aprov: 3, seg: 6, edu: 4 }, bad: { aprov: -4, t: "O povo achou que demorava demais para ter efeito." } }]] },
    { a: "amb", q: "🔥 Queimadas enormes estão destruindo a floresta.", o: [["Mandar bombeiros e multar quem queimou", { ok: { aprov: 7, amb: 12 }, bad: { aprov: -2, amb: 3, t: "O fogo foi maior que os bombeiros." } }], ["Liberar a área para plantações", { ok: { aprov: -8, amb: -15, eco: 6 } }]] },
    { a: "eco", q: "🏭 Uma montadora quer abrir fábrica se ganhar isenção de impostos.", o: [["Dar a isenção", { ok: { aprov: 5, eco: 8 }, bad: { aprov: -2, eco: -2, t: "A fábrica abriu e fechou em um ano." } }], ["Recusar", { ok: { aprov: -2, eco: -1 } }]] },
    { a: "sau", q: "🏥 Faltam médicos no interior.", o: [["Programa de médicos no interior", { lei: 1, ok: { aprov: 7, sau: 10, eco: -3 }, bad: { aprov: 1, sau: 2, t: "Poucos médicos se inscreveram." } }], ["Telemedicina pelo celular", { ok: { aprov: 4, sau: 6 }, bad: { aprov: -3, t: "Metade do interior não tem internet boa." } }]] },
    { a: "edu", q: "💻 Proposta: dar um tablet para cada aluno da rede pública.", o: [["Aprovar", { lei: 1, ok: { aprov: 6, edu: 8, eco: -5 }, bad: { aprov: -3, eco: -6, t: "Os tablets quebraram em 3 meses." } }], ["Investir em reforma das escolas", { ok: { aprov: 4, edu: 6 }, bad: { aprov: 0, t: "As obras atrasaram." } }]] },
    { a: "seg", q: "🚓 Um vídeo mostra policiais exagerando numa abordagem.", o: [["Investigar e punir", { ok: { aprov: 5, seg: 3 }, bad: { aprov: -2, t: "A investigação foi lenta." } }], ["Defender os policiais", { ok: { aprov: -4, seg: 1 } }]] },
    { a: "amb", q: "🌊 Lixo plástico está tomando as praias.", o: [["Proibir canudos e sacolas plásticas", { lei: 1, ok: { aprov: 3, amb: 8, eco: -1 }, bad: { aprov: -3, t: "Comerciantes reclamaram muito." } }], ["Mutirão nacional de limpeza", { ok: { aprov: 5, amb: 5 }, bad: { aprov: 1, t: "Pouca gente apareceu." } }]] },
    { a: "eco", q: "📉 O dólar disparou.", o: [["Vender reservas para segurar o dólar", { ok: { aprov: 3, eco: 5 }, bad: { aprov: -4, eco: -6, t: "O dólar subiu mesmo assim." } }], ["Deixar o mercado se ajustar", { ok: { aprov: -3, eco: 3 }, bad: { aprov: -6, eco: -5, t: "As viagens e os videogames ficaram caríssimos." } }]] },
    { a: "sau", q: "🦟 Surto de dengue no verão.", o: [["Campanha com agentes de casa em casa", { ok: { aprov: 6, sau: 8 }, bad: { aprov: -1, t: "A chuva atrapalhou tudo." } }], ["Fumacê em todas as cidades", { ok: { aprov: 3, sau: 4, amb: -3 } }]] },
    { a: "edu", q: "🎓 Estudantes pedem passe livre no ônibus.", o: [["Aprovar o passe livre", { lei: 1, ok: { aprov: 7, edu: 5, eco: -4 } }], ["Dar desconto de 50%", { ok: { aprov: 3, edu: 2, eco: -1 } }]] },
    { a: "seg", q: "🏟️ Brigas de torcida estão assustando os estádios.", o: [["Torcida única nos clássicos", { ok: { aprov: 2, seg: 5 }, bad: { aprov: -3, t: "Os torcedores odiaram." } }], ["Cadastro com foto na entrada", { ok: { aprov: 4, seg: 7 }, bad: { aprov: -2, t: "As filas na entrada viraram caos." } }]] },
    { a: "amb", q: "⚡ Proposta de construir uma usina solar gigante no sertão.", o: [["Construir", { ok: { aprov: 6, amb: 8, eco: 3 }, bad: { aprov: -2, eco: -4, t: "A obra ficou mais cara que o previsto." } }], ["Fazer uma hidrelétrica no lugar", { ok: { aprov: 1, eco: 4, amb: -8 } }]] },
    { a: "eco", q: "🏛️ O Congresso quer aumentar o próprio salário.", o: [["Vetar", { ok: { aprov: 8, cong: -12 } }], ["Aprovar para ter apoio", { ok: { aprov: -7, cong: 12 } }]] },
  ];
  /* decisões extras do modo completo */
  const DECS2 = [
    { a: "eco", q: "🧾 Reforma tributária: juntar vários impostos em um só.", o: [["Mandar o projeto ao Congresso", { lei: 1, ok: { aprov: 6, eco: 10 }, bad: { aprov: -2, eco: -3, t: "Ninguém entendeu as regras novas." } }], ["Deixar para o próximo governo", { ok: { aprov: -2 } }]] },
    { a: "eco", q: "🏠 Milhões de famílias não têm casa própria.", o: [["Construir 1 milhão de casas populares", { lei: 1, ok: { aprov: 8, eco: 3 }, bad: { aprov: -2, eco: -5, t: "As obras pararam no meio." } }], ["Dar vale-aluguel", { ok: { aprov: 3, eco: -2 } }]] },
    { a: "eco", q: "💼 O desemprego subiu entre os jovens.", o: [["Programa de primeiro emprego", { lei: 1, ok: { aprov: 6, eco: 6, edu: 2 }, bad: { aprov: -1, t: "As empresas não aderiram." } }], ["Cursos técnicos gratuitos", { ok: { aprov: 4, edu: 5 }, bad: { aprov: 0, t: "Faltaram vagas nos cursos." } }]] },
    { a: "eco", q: "⛽ A gasolina subiu de novo.", o: [["Reduzir o imposto do combustível", { ok: { aprov: 6, eco: -5 } }], ["Investir em ônibus elétricos", { ok: { aprov: 2, amb: 6, eco: -2 }, bad: { aprov: -3, t: "Os ônibus demoraram a chegar." } }]] },
    { a: "eco", q: "🎰 Proposta de liberar cassinos no país.", o: [["Liberar os cassinos", { lei: 1, ok: { aprov: -3, eco: 7 }, bad: { aprov: -6, seg: -4, t: "Virou uma bagunça." } }], ["Manter proibido", { ok: { aprov: 2 } }]] },
    { a: "sau", q: "🧠 Filas enormes para atendimento de saúde mental.", o: [["Abrir centros de atendimento", { ok: { aprov: 6, sau: 9, eco: -3 }, bad: { aprov: 0, sau: 2, t: "Faltaram psicólogos." } }], ["Atendimento online", { ok: { aprov: 3, sau: 5 }, bad: { aprov: -2, t: "O aplicativo vivia fora do ar." } }]] },
    { a: "sau", q: "🚑 Ambulâncias velhas estão quebrando no caminho.", o: [["Comprar 2 mil ambulâncias novas", { ok: { aprov: 6, sau: 8, eco: -4 }, bad: { aprov: -2, eco: -4, t: "A compra saiu bem mais cara que o normal!" } }], ["Consertar as antigas", { ok: { aprov: 2, sau: 3 } }]] },
    { a: "sau", q: "🥤 Proposta de imposto sobre refrigerante.", o: [["Aprovar o imposto", { lei: 1, ok: { aprov: -2, sau: 8, eco: 3 }, bad: { aprov: -5, t: "O povo odiou pagar mais caro." } }], ["Campanha de alimentação saudável", { ok: { aprov: 2, sau: 4 } }]] },
    { a: "sau", q: "💉 Faltou vacina da gripe em vários estados.", o: [["Comprar vacinas de outro país às pressas", { ok: { aprov: 5, sau: 7, eco: -3 }, bad: { aprov: -3, t: "As vacinas chegaram atrasadas." } }], ["Esperar a fábrica nacional", { ok: { aprov: -3, sau: -3 }, bad: { aprov: -8, sau: -8, t: "A gripe se espalhou." }, p: .5 }]] },
    { a: "sau", q: "🦷 Proposta de dentista de graça para todos.", o: [["Aprovar para todo mundo", { lei: 1, ok: { aprov: 7, sau: 8, eco: -4 }, bad: { aprov: 0, t: "As filas ficaram enormes." } }], ["Começar pelas crianças", { ok: { aprov: 4, sau: 4 } }]] },
    { a: "edu", q: "📖 Muitos alunos chegam ao 5º ano sem saber ler direito.", o: [["Programa de alfabetização com reforço", { ok: { aprov: 5, edu: 10 }, bad: { aprov: 0, edu: 2, t: "Faltaram professores de reforço." } }], ["Distribuir livros", { ok: { aprov: 2, edu: 3 } }]] },
    { a: "edu", q: "🏫 Escolas caindo aos pedaços no interior.", o: [["Reformar 5 mil escolas", { lei: 1, ok: { aprov: 6, edu: 9, eco: -3 }, bad: { aprov: -2, eco: -4, t: "As empreiteiras atrasaram tudo." } }], ["Salas provisórias de contêiner", { ok: { aprov: -4, edu: 1 } }]] },
    { a: "edu", q: "🎮 Proposta: aulas de programação e games nas escolas.", o: [["Aprovar", { ok: { aprov: 5, edu: 7 }, bad: { aprov: 1, t: "Os computadores eram velhos demais." } }], ["Focar em português e matemática", { ok: { aprov: 2, edu: 4 } }]] },
    { a: "edu", q: "🎓 Bolsas nas universidades estão em debate.", o: [["Ampliar as bolsas", { lei: 1, ok: { aprov: 5, edu: 8, eco: -3 }, bad: { aprov: -2, t: "Houve muita briga no Congresso." } }], ["Manter como está", { ok: { aprov: -1 } }]] },
    { a: "seg", q: "🔒 Facções criminosas dominam presídios.", o: [["Presídios de segurança máxima", { ok: { aprov: 5, seg: 8, eco: -4 }, bad: { aprov: -3, seg: 2, t: "Houve uma fuga em massa durante a obra." } }], ["Inteligência para cortar o dinheiro das facções", { ok: { aprov: 4, seg: 10 }, bad: { aprov: -2, t: "A investigação demorou anos." } }]] },
    { a: "seg", q: "📱 Roubos de celular explodiram nas capitais.", o: [["Bloquear celular roubado em todo o país", { ok: { aprov: 6, seg: 7 }, bad: { aprov: -1, t: "As operadoras enrolaram." } }], ["Mais câmeras nas ruas", { ok: { aprov: 3, seg: 5, eco: -2 } }]] },
    { a: "seg", q: "🚦 Acidentes de trânsito bateram recorde.", o: [["Lei seca mais dura", { lei: 1, ok: { aprov: 3, seg: 6, sau: 3 }, bad: { aprov: -3, t: "Os bares reclamaram muito." } }], ["Campanha na TV", { ok: { aprov: 2, seg: 2 } }]] },
    { a: "seg", q: "🌐 Golpes por Pix estão enganando os idosos.", o: [["Criar delegacia de crimes digitais", { ok: { aprov: 6, seg: 7 }, bad: { aprov: 0, t: "Os golpistas mudaram de truque." } }], ["Campanha de alerta com os netos", { ok: { aprov: 3, seg: 3 } }]] },
    { a: "amb", q: "🐟 Rios poluídos por esgoto em todo o país.", o: [["Saneamento básico para todos", { lei: 1, ok: { aprov: 7, amb: 9, sau: 4, eco: -4 }, bad: { aprov: -1, eco: -5, t: "A obra ficou caríssima." } }], ["Multar as cidades que poluem", { ok: { aprov: -1, amb: 4 } }]] },
    { a: "amb", q: "🐆 Uma espécie de onça corre risco de sumir.", o: [["Criar um parque nacional protegido", { ok: { aprov: 4, amb: 8 }, bad: { aprov: -1, t: "Os fazendeiros vizinhos protestaram." } }], ["Deixar com as ONGs", { ok: { aprov: -1, amb: 1 } }]] },
    { a: "amb", q: "🌡️ Onda de calor histórica.", o: [["Plantar 1 bilhão de árvores", { ok: { aprov: 6, amb: 9 }, bad: { aprov: 0, amb: 3, t: "Metade das mudas morreu." } }], ["Distribuir ventiladores", { ok: { aprov: 3, eco: -2 } }]] },
    { a: "amb", q: "♻️ Lixões a céu aberto em centenas de cidades.", o: [["Lei de reciclagem obrigatória", { lei: 1, ok: { aprov: 4, amb: 8 }, bad: { aprov: -3, t: "Ninguém separou o lixo." } }], ["Fechar os lixões e fazer aterros", { ok: { aprov: 3, amb: 5, eco: -2 } }]] },
    { a: "amb", q: "🛢️ Acharam petróleo perto de um recife de corais.", o: [["Explorar o petróleo", { ok: { aprov: -3, eco: 9, amb: -10 }, bad: { aprov: -9, amb: -15, t: "Vazou óleo nas praias!" } }], ["Proteger o recife", { ok: { aprov: 3, amb: 6, eco: -2 } }]] },
    { a: "eco", q: "💰 O Congresso quer um fundo bilionário para campanhas.", o: [["Vetar", { ok: { aprov: 7, cong: -10 } }], ["Sancionar", { ok: { aprov: -6, cong: 10 } }]] },
  ];
  const DECA = DECS.concat(DECS2);
  const DECL = () => C() ? DECA : DECS;
  const DPY = () => C() ? 4 : 3;
  /* consequências encadeadas: uma escolha da campanha volta no mandato */
  const CH = {
    primo: { q: "📰 Lembra do seu primo no partido? Ele foi pego usando o jatinho oficial para ir a um show.", o: [["Demitir o primo na hora", { aprov: 3, rep: 3 }], ["Defender o primo", { aprov: -6, scn: 1 }]] },
    cantor: { q: "🎤 O cantor que te apoiou na campanha quer um show de R$ 2 milhões pago pelo governo.", o: [["Recusar", { aprov: 2, cong: -2 }], ["Pagar o show", { aprov: -5, scn: 1 }]] },
    caramelo: { q: "🐶 O Caramelo, mascote da campanha, virou o cão oficial do Palácio. O povo amou!", o: [["Fazer um passeio com ele na rampa", { aprov: 4 }], ["Dar uma festa de aniversário para ele", { aprov: 2, eco: -1 }]] },
    empresario: { q: "💼 O empresário que doou R$ 40 mil na campanha cobra o ministério prometido.", o: [["Dar um cargo para ele", { aprov: -5, cong: 4, scn: 1 }], ["Recusar e assumir o erro", { aprov: -2, rep: 4 }]] },
    funk: { q: "🎶 O funk da sua campanha virou hit no Carnaval!", o: [["Desfilar numa escola de samba", { aprov: 4 }], ["Só agradecer", { aprov: 1 }]] },
    montagem: { q: "📸 Um perito provou que aquela foto furando a fila da padaria era real.", o: [["Pedir desculpas, finalmente", { aprov: -1, rep: 2 }], ["Insistir que é montagem", { aprov: -6, scn: 1 }]] },
    caixa2: { q: "🚔 A Polícia Federal investiga o caixa 2 da sua campanha.", o: [["Colaborar com a investigação", { aprov: -4, rep: 3 }], ["Atacar a Polícia Federal", { aprov: -8, cong: -6, scn: 1 }]] },
    centrao: { q: "🏛️ O partido grande que te apoiou na campanha quer 3 ministérios.", o: [["Dar os cargos", { cong: 12, aprov: -4 }], ["Negar", { cong: -12, aprov: 2 }]] },
    alianca: { q: "🌭 O PCB (Partido dos Cachorros-quentes do Brasil), seu aliado, quer o Dia Nacional do Cachorro-Quente.", o: [["Criar o feriado", { aprov: 3, cong: 4, eco: -2 }], ["Dizer que não dá", { cong: -6 }]] },
    acougue: { q: "🥩 O açougueiro do calote do adversário virou celebridade e quer te conhecer.", o: [["Visitar o açougue e comprar picanha", { aprov: 3 }], ["Ignorar", { aprov: 0 }]] },
  };
  /* crises que podem cair no fim do ano */
  const CRI = [
    { q: "🌧️ Enchentes históricas no Sul deixaram milhares sem casa.", o: [["Ir até lá e liberar ajuda de emergência", { aprov: 6, eco: -3 }], ["Mandar um ministro", { aprov: -3 }]] },
    { q: "⚽ O Brasil perdeu a Copa e o povo está de mau humor.", o: [["Decretar feriado para animar o povo", { aprov: 2, eco: -2 }], ["Não fazer nada", { aprov: -2 }]] },
    { q: "🚛 Uma greve de caminhoneiros parou o país.", o: [["Negociar o preço do diesel", { aprov: 3, eco: -4 }], ["Mandar liberar as estradas à força", { aprov: -4, seg: 3 }]] },
    { q: "💻 Hackers vazaram dados do governo.", o: [["Assumir e reforçar a segurança digital", { aprov: 1, seg: 2 }], ["Culpar o governo anterior", { aprov: -3 }]] },
    { q: "🦛 Uma gripe de hipopótamo assusta o país.", o: [["Campanha de vacinação", { aprov: 4, sau: 4, eco: -2 }], ["Dizer que é só um resfriado", { aprov: -7, sau: -6 }]] },
    { q: "📉 Uma crise mundial derrubou a bolsa.", o: [["Pacote de ajuda às empresas", { aprov: 2, eco: 4 }], ["Cortar gastos do governo", { aprov: -3, eco: 2 }]] },
    { q: "🔥 Seca histórica no Pantanal.", o: [["Bombeiros e brigadistas", { aprov: 4, amb: 5 }], ["Esperar a chuva", { aprov: -4, amb: -6 }]] },
  ];

  /* ---------------- tela ---------------- */
  function bars() {
    if (["camp", "ev", "debate", "mapa", "nota"].includes(E.f)) {
      const u = und(), n = C() ? E.n : 0;
      return `<div class="el-poll"><div class="el-pl"><span><img src="${ME}" alt="">Enzola <b>${f1(E.v)}%</b></span><span class="u">${n ? `Outros ${f1(n)}% · ` : ""}Indecisos ${f1(u)}%</span><span><b>${f1(E.o)}%</b> ${esc(A().n)}<img class="el-ai" src="${A().img}" alt=""></span></div>
        <div class="el-pb"><i class="me" style="width:${E.v}%"></i><i class="un" style="width:${u}%"></i>${n ? `<i class="nn" style="width:${n}%"></i>` : ""}<i class="op" style="width:${E.o}%"></i></div>
        <div class="el-mini"><span>💵 R$ ${Math.round(E.din)} mil</span><span>✨ Carisma ${Math.round(E.car)}</span><span>🛡️ Reputação ${Math.round(E.rep)}</span></div>
        ${C() ? `<div class="el-rgs">${Object.keys(REG).map(r => `<span title="Apoio no ${REG[r][0]}" class="${E.rg[r] > 1 ? "up" : E.rg[r] < -1 ? "dn" : ""}">${REG[r][1]} ${r} ${E.rg[r] > 0 ? "+" : ""}${Math.round(E.rg[r])}</span>`).join("")}</div>` : ""}</div>`;
    }
    if (["gov", "dec", "ano", "vot", "cri"].includes(E.f)) {
      return `<div class="el-poll"><div class="el-ap"><b>${Math.round(E.aprov)}%</b><span>aprovação do povo</span><span class="el-cg">🏛️ Congresso ${Math.round(E.cong)}%</span></div>
        <div class="el-areas">${Object.keys(AREAS).map(k => `<div><span>${AREAS[k][0]} ${AREAS[k][1]}</span><i><b style="width:${E.ar[k]}%;background:${E.ar[k] >= 60 ? "#22c55e" : E.ar[k] >= 40 ? "#f59e0b" : "#ef4444"}"></b></i></div>`).join("")}</div>
        ${C() && E.prom.length ? `<div class="el-pms">${E.prom.map(p => `<span class="${kept(p) ? "ok" : ""}" title="${kept(p) ? "Cumprindo" : `${AREAS[PROMS[p][2]][1]} precisa chegar a ${PROM_OK}`}">${PROMS[p][0]} ${esc(PROMS[p][1])} ${kept(p) ? "✅" : "⏳"}</span>`).join("")}</div>` : ""}</div>`;
    }
    return "";
  }
  function phaseName() {
    const m = C() && E.mand === 2 ? " · Reeleição" : "";
    const camp = C() && E.t2 ? `2º turno · Semana ${E.sem} de 2` : `Campanha${m} · Semana ${E.sem} de 6`;
    const gov = `${C() && E.mand === 2 ? "2º mandato" : "Mandato"} · Ano ${E.ano} de 4`;
    return { setup: "Montando a chapa", camp, ev: camp, mapa: camp, debate: "📺 Debate do SBT" + (C() && E.t2 ? " · 2º turno" : ""), nota: "📰 Depois do debate", apur: "🗳️ Apuração", minis: "🏛️ Montando o governo", gov, dec: gov, vot: gov, cri: gov, ano: gov, fim: "Fim de jogo" }[E.f] || "";
  }
  function shell(body) {
    return `<div class="ar-game el">${mgHud("Enzola Presidente", [["Recorde", "el-best", hubBest(C() ? "eleicao-c" : "eleicao") || 0]])}
      <div class="el-card"><img class="el-me" src="${ME}" alt="Enzola"><div><b>Enzola ${E.f !== "setup" ? esc(E.num) : ""}</b><small>${E.f !== "setup" ? esc(PART()) : "Candidato(a) à Presidência"}</small><em>${phaseName()}</em></div>${E.adv && !["gov", "dec", "ano", "fim", "minis", "vot", "cri"].includes(E.f) ? `<span class="el-vs">VS</span><img class="el-adv el-ai" src="${A().img}" alt="${esc(A().n)}">` : ""}</div>
      ${bars()}<div class="el-body">${body}</div></div>`;
  }
  function feed() { return `<div class="el-feed" id="el-feed">${E.log.slice(-14).map(([t, c]) => `<p class="${c}">${t}</p>`).join("")}</div>` }
  /* mapa: "pick" escolhe destino; "apur" pinta estado por estado */
  function mapHTML(kind) {
    return `<div class="el-map" role="${kind === "pick" ? "group" : "img"}" aria-label="${kind === "pick" ? "Mapa do Brasil: escolha um estado" : "Mapa da apuração"}">${UFS.map(([uf, nm, r, y, x]) => {
      const st = `grid-row:${y + 1};grid-column:${x + 1}`;
      if (kind === "pick") { const s = E.rg[r], bg = s >= 0 ? `rgba(34,197,94,${(.14 + Math.min(.7, s / 18)).toFixed(2)})` : `rgba(239,68,68,${(.14 + Math.min(.7, -s / 18)).toFixed(2)})`; return `<button class="el-uf" style="${st};background:${bg}" data-el-uf="${uf}" title="${nm} · ${REG[r][0]}">${uf}</button>` }
      const sh = E.res && E.res.st ? E.res.st[uf] : 50, done = E.f !== "apur";
      return `<span class="el-uf${done ? (sh > 50 ? " me" : " op") : ""}" id="el-uf-${uf}" style="${st}" title="${nm}${done ? `: Enzola ${sh}%` : ""}">${uf}</span>`;
    }).join("")}</div>`;
  }
  function regSummary() {
    if (!E.res || !E.res.rw) return "";
    return `<div class="el-rgres">${Object.keys(REG).map(r => `<span class="${E.res.rw[r] ? "w" : "l"}">${REG[r][1]} ${REG[r][0]} ${E.res.rw[r] ? "✅" : "❌"}</span>`).join("")}</div>`;
  }
  function setupHTML() {
    const cq = cqLoad().length, nProm = E.prom.length, ready = E.adv && (!C() || nProm === 3);
    return `<div class="el-modes" role="group" aria-label="Modo de jogo">
        <button class="el-mode" data-el-mode="r" aria-pressed="${!C()}"><span>⚡</span><b>Modo Rápido</b><small>O clássico: campanha, debate e 4 anos de governo. Uns 10 minutos.</small></button>
        <button class="el-mode" data-el-mode="c" aria-pressed="${C()}"><span>🏛️</span><b>Modo Completo</b><small>Mapa do Brasil, promessas, 2º turno, Congresso, crises, reeleição e conquistas.</small></button></div>
      <h3 class="el-h">Escolha seu adversário</h3><div class="el-advs">${Object.keys(ADV).map(k => `<button class="el-ac" data-el-adv="${k}" aria-pressed="${E.adv === k}"><img class="el-ai" src="${ADV[k].img}" alt=""><b>${ADV[k].n}</b><small>${ADV[k].st}</small></button>`).join("")}</div>
      <h3 class="el-h">Seu partido e número</h3>
      <div class="el-form"><label class="el-f sig"><span>Sigla</span><input id="el-sig" maxlength="6" autocomplete="off" autocapitalize="characters" value="${esc(E.sig || "")}" placeholder="PHE"></label>
        <label class="el-f num"><span>Número</span><input id="el-num" maxlength="2" inputmode="numeric" pattern="[0-9]*" autocomplete="off" value="${esc(E.num || "")}" placeholder="77"></label>
        <label class="el-f nm"><span>Nome do partido</span><input id="el-pn" maxlength="44" autocomplete="off" value="${esc(E.pn || "")}" placeholder="Partido dos Hipopótamos Enzolas"></label></div>
      <p class="el-tip">Digite o que quiser, ou toque numa ideia:</p>
      <div class="el-chips">${PARTS.map((p, i) => `<button data-el-part="${i}">${p}</button>`).join("")}</div>
      <h3 class="el-h">Sua bandeira principal</h3><div class="el-chips">${Object.keys(AREAS).map(k => `<button data-el-band="${k}" aria-pressed="${E.band === k}">${AREAS[k][0]} ${AREAS[k][1]}</button>`).join("")}</div>
      ${C() ? `<h3 class="el-h">Suas 3 promessas de campanha <small class="el-cnt">${nProm}/3</small></h3><p class="el-tip">No mandato o povo vai cobrar. Conta como cumprida quando a área da promessa chega a ${PROM_OK} ou mais.</p>
        <div class="el-chips el-prom">${Object.keys(PROMS).map(k => { const on = E.prom.includes(k); return `<button data-el-prom="${k}" aria-pressed="${on}" ${!on && nProm >= 3 ? "disabled" : ""}>${PROMS[k][0]} ${PROMS[k][1]}</button>` }).join("")}</div>` : ""}
      <button class="btn el-go" data-el="start" ${ready ? "" : "disabled"}>${!E.adv ? "Escolha um adversário" : !ready ? `Escolha mais ${3 - nProm} ${3 - nProm === 1 ? "promessa" : "promessas"}` : "🚀 Lançar candidatura"}</button>
      <div class="el-xtra"><button class="btn ghost sm" data-el="rank">🏆 Ranking dos presidentes</button><button class="btn ghost sm" data-el="conq">🏅 Conquistas ${cq}/${Object.keys(CONQ).length}</button></div>`;
  }
  function draw() {
    if (!root) return; tStop(); let b = "";
    if (E.f === "setup") b = setupHTML();
    else if (E.f === "camp") {
      const ks = Object.keys(ACTS).filter(k => !ACTS[k].c || C());
      b = `${feed()}<p class="el-sub">${C() && E.t2 ? "2º turno · " : ""}Semana ${E.sem}: você tem <b>${E.act}</b> ${E.act === 1 ? "ação" : "ações"} esta semana</p>
        <div class="el-acts">${ks.map(k => { const a = ACTS[k], no = a.din && E.din < a.din; return `<button class="el-act${a.c ? " el-trip" : ""}" data-el-act="${k}" ${no ? "disabled" : ""}><span>${a.e}</span><b>${a.n}</b><small>${no ? "Sem dinheiro" : a.d}</small></button>` }).join("")}</div>`;
    } else if (E.f === "mapa") {
      b = `<div class="el-pop"><span class="el-tag">✈️ Para onde você vai?</span><p class="el-q">Toque num estado. Cada região cobra um tema: se for a sua bandeira ou uma promessa sua, a visita rende mais.</p>${mapHTML("pick")}
        <div class="el-regs">${Object.keys(REG).map(r => `<span>${REG[r][1]} <b>${REG[r][0]}</b> · ${AREAS[REG[r][2]][0]} ${THEME[REG[r][2]]} · ${REG[r][3]}% dos votos</span>`).join("")}</div>
        <button class="btn ghost" data-el="mapx">Voltar</button></div>`;
    } else if (E.f === "ev") {
      const ev = (C() ? EVA : EVS)[E.ev];
      b = `${C() ? jornalHTML(E.jor) : feed()}<div class="el-pop"><span class="el-tag">Acontecimento da semana ${E.sem}</span><p class="el-q">${ev.q}</p>${ev.o.map((o, i) => `<button class="el-op" data-el-ev="${i}">${o[0]}</button>`).join("")}</div>${C() ? feed() : ""}`;
    } else if (E.f === "debate") {
      const rs = debRounds(), r = E._dr ? DR() : (rs[E.dI] || rs[0]); E._r = r;
      const who = { med: ["🎙️", "Mediador"], adv: ["", A().n], pla: ["🙋", "Plateia"], you: ["", r.dr ? "Direito de resposta" : "Sua pergunta"] }[r.who];
      const canDR = C() && r.who === "adv" && !E.drU && !E._dr;
      b = `<div class="el-studio"><div class="el-logo">DEBATE <b>SBT</b> · ${C() && E.t2 ? "2º turno" : "Presidente"}</div>
        <div class="el-pods"><div class="el-pod me ${r.who === "you" ? "on" : ""}"><img src="${ME}" alt=""><span>Enzola</span></div><div class="el-mod ${r.who === "med" || r.who === "pla" ? "on" : ""}">${r.who === "pla" ? "🙋" : "🎙️"}<span>${r.who === "pla" ? "Plateia" : "Mediador"}</span></div><div class="el-pod op ${r.who === "adv" ? "on" : ""}"><img class="el-ai" src="${A().img}" alt=""><span>${esc(A().n)}</span></div></div>
        <div class="el-meter"><span>Plateia</span><i><b style="width:${cl(50 + E.dS * 5)}%"></b></i></div>
        <div class="el-bub ${r.who}"><small>${who[0]} ${esc(who[1])} · Bloco ${E.dI + 1} de ${DN()}</small><p>${r.q}</p></div>
        ${C() ? `<div class="el-tmr" aria-hidden="true"><b></b></div>` : ""}</div>
        <div class="el-ops">${r.o.map((o, i) => `<button class="el-op" data-el-deb="${i}">${o[0]}</button>`).join("")}${canDR ? `<button class="el-op el-dr" data-el="dr">✋ Pedir direito de resposta</button>` : ""}</div>`;
    } else if (E.f === "nota") {
      const g = cl(5 + E.dS * .55, 0, 10), gr = Math.round(g * 10) / 10, who = cl(50 + E.dS * 4, 8, 92);
      const tier = g >= 8 ? 0 : g >= 6 ? 1 : g >= 4 ? 2 : 3, a = A().n;
      const OUT = [["🗞️ Folha do Hipopótamo", [`"Enzola deu um show e dominou o debate."`, `"Enzola foi bem, sem grandes erros."`, `"Debate morno, ninguém se destacou."`, `"Enzola se enrolou e ${a} aproveitou."`]], ["💻 Portal Enzola News", [`"Memes do debate: todos a favor do Enzola!"`, `"Enzola foi seguro nas respostas."`, `"Os dois candidatos fugiram das perguntas."`, `"Noite para esquecer na campanha do Enzola."`]], ["📻 Rádio Lagoa FM", [`"Ouvintes ligaram para elogiar o Enzola."`, `"Enzola agradou a maioria dos ouvintes."`, `"Ouvintes ficaram divididos."`, `"A maioria dos ouvintes preferiu ${a}."`]]];
      b = `<div class="el-pop el-nota"><span class="el-tag">📰 Nota da imprensa</span><div class="el-grade"><b>${gr.toLocaleString("pt-BR")}</b><small>de 10</small></div>
        ${OUT.map(o => `<p class="el-out"><b>${o[0]}</b> ${esc(o[1][tier])}</p>`).join("")}
        <div class="el-dh"><span>📊 Datahipo · quem venceu o debate?</span><b>Enzola ${Math.round(who)}%</b><b class="o">${esc(a)} ${100 - Math.round(who)}%</b></div>
        <button class="btn el-go" data-el="apur">🗳️ Ir para a apuração</button></div>`;
    } else if (E.f === "apur") {
      const t2 = C() && E.res.t === 2, three = C() && !t2;
      b = `<div class="el-apur"><div class="el-logo">🗳️ APURAÇÃO · ${C() ? (t2 ? "2º turno" : "1º turno") : "Presidente"}</div><p class="el-urn"><b id="el-urn">0,00%</b> das urnas apuradas</p>
        ${C() ? mapHTML("apur") : ""}
        <div class="el-cand"><img src="${ME}" alt=""><div><b>Enzola ${esc(E.num)}</b><i><b id="el-bm"></b></i></div><strong id="el-pm">0%</strong></div>
        <div class="el-cand"><img class="el-ai" src="${A().img}" alt=""><div><b>${esc(A().n)}</b><i><b id="el-bo" class="o"></b></i></div><strong id="el-po">0%</strong></div>
        ${three ? `<div class="el-cand nn"><span class="el-nnav">👥</span><div><b>Outros candidatos</b><i><b id="el-bn" class="n"></b></i></div><strong id="el-pn2">0%</strong></div>` : ""}
        <div id="el-ares"></div></div>`;
    } else if (E.f === "minis") {
      const k = Object.keys(MINIS).find(x => E.min[x] == null);
      if (!k) { E.f = "gov"; return draw() }
      b = `<div class="el-pop"><span class="el-tag">🏛️ Ministério ${Object.keys(E.min).length + 1} de 5</span><p class="el-q">Quem vai ser o(a) ministro(a) ${DA(k)} <b>${AREAS[k][1]}</b>?</p>
        ${MINIS[k].map((m, i) => `<button class="el-op el-mi" data-el-min="${k}:${i}"><b>${m[0]}</b><small>${m[1]}</small><em style="--c:${MT[m[2]][2]}">${MT[m[2]][0]} · ${MT[m[2]][1]}</em></button>`).join("")}</div>`;
    } else if (E.f === "gov") {
      b = `${feed()}<button class="btn el-go" data-el="dec">📋 Próxima decisão (${E.dc + 1} de ${DPY()} do ano ${E.ano})</button>`;
    } else if (E.f === "dec") {
      const d = DECL()[E.cur];
      b = `${feed()}<div class="el-pop"><span class="el-tag">${AREAS[d.a][0]} ${AREAS[d.a][1]} · Ministro(a): ${esc(MINIS[d.a][E.min[d.a]][0])}</span><p class="el-q">${d.q}</p>${d.o.map((o, i) => `<button class="el-op" data-el-dec="${i}">${o[0]}${C() && o[1].lei ? `<small class="el-lei">🏛️ Precisa passar no Congresso</small>` : ""}</button>`).join("")}</div>`;
    } else if (E.f === "vot") {
      const v = E.vot, o = DECA[v.d].o[v.i];
      b = `${feed()}<div class="el-pop"><span class="el-tag">🏛️ Votação na Câmara dos Deputados</span><p class="el-q">Projeto: <b>${esc(o[0])}</b></p>
        <div class="el-cam"><div class="el-camb"><i class="s" style="width:${v.sim / 5.13}%"></i><i class="ln" style="left:${257 / 5.13}%"></i></div><p id="el-camt"><b>${v.sim}</b> deputados a favor · precisa de <b>257</b> de 513</p></div>
        ${!v.neg ? `<button class="el-op" data-el-vot="neg">🤝 Negociar com o Centrão<small>Ganha 40 a 60 votos, mas perde 3 de aprovação</small></button>` : ""}
        ${!v.lig ? `<button class="el-op" data-el-vot="lig">📞 Ligar para deputados indecisos<small>Ganha 10 a 25 votos</small></button>` : ""}
        <button class="el-op" data-el-vot="go">🗳️ Colocar em votação agora</button>
        <button class="el-op" data-el-vot="des">🙅 Desistir do projeto<small>Perde 1 de aprovação</small></button></div>`;
    } else if (E.f === "cri") {
      const it = E.q[0] || {};
      if (it.imp) {
        const m = E.imp, contra = 513 - m.al;
        b = `${feed()}<div class="el-pop el-impp"><span class="el-tag">🔨 Pedido de impeachment</span><p class="el-q">Com a aprovação em ${Math.round(E.aprov)}%, a oposição abriu um processo de impeachment. Para te tirar do cargo, a Câmara precisa de <b>342</b> dos 513 votos.</p>
          <div class="el-cam"><div class="el-camb imp"><i class="s" style="width:${contra / 5.13}%"></i><i class="ln" style="left:${342 / 5.13}%"></i></div><p>A favor do impeachment hoje: <b>${contra}</b> · seus aliados: <b>${m.al}</b></p></div>
          ${!m.neg ? `<button class="el-op" data-el-imp="neg">🤝 Negociar cargos com o Centrão<small>Mais aliados, menos aprovação</small></button>` : ""}
          ${!m.tv ? `<button class="el-op" data-el-imp="tv">📺 Pronunciamento em rede nacional<small>Pode convencer… ou piorar</small></button>` : ""}
          <button class="el-op" data-el-imp="vot">🗳️ Enfrentar a votação</button>
          <button class="el-op" data-el-imp="ren">🏳️ Renunciar</button></div>`;
      } else {
        const c = criItem(it);
        b = `${feed()}<div class="el-pop"><span class="el-tag">${c.tag}</span><p class="el-q">${c.q}</p>${c.html || ""}${c.o.map((o, i) => `<button class="el-op" data-el-cri="${i}">${o[0]}</button>`).join("")}</div>`;
      }
    } else if (E.f === "ano") {
      const last = C() && E.ano >= 4;
      b = `${C() ? jornalHTML(E.jor) : ""}${feed()}<div class="el-pop"><span class="el-tag">📊 Fim do ano ${E.ano}${C() && E.mand === 2 ? " do 2º mandato" : ""}</span><p class="el-q">${E.anoTxt || ""}</p>
        ${last && E.mand === 1 ? `<button class="btn el-go" data-el="reel">🗳️ Disputar a reeleição</button><button class="btn ghost el-go" data-el="ano">🏁 Encerrar o mandato</button>` : `<button class="btn el-go" data-el="ano">${E.ano >= 4 ? "Ver o fim do mandato" : "Começar o ano " + (E.ano + 1)}</button>`}</div>`;
    } else if (E.f === "fim") {
      const r = E.end;
      b = `<div class="el-end"><span>${r.e}</span><h3>${r.t}</h3><p>${r.d}</p>${r.sum ? `<p class="el-sum">${r.sum}</p>` : ""}<p class="el-sc">${r.best ? "🏆 Novo recorde: " : "Pontuação: "}<b>${r.s}</b></p>
        <div class="cg-menu-a"><button class="btn" data-el="novo">Jogar de novo</button><button class="btn ghost" data-el="post">📣 Postar no feed</button><button class="btn ghost" data-el="rank">🏆 Ranking</button>${C() ? `<button class="btn ghost" data-el="conq">🏅 Conquistas</button>` : ""}</div></div>${feed()}`;
    }
    root.innerHTML = shell(b);
    const fd = $("#el-feed"); if (fd) fd.scrollTop = fd.scrollHeight;
    if (E.f === "apur") apur();
    if (E.f === "debate" && C() && !busy) tStart();
  }
  /* ---------------- fluxo ---------------- */
  function act(k) {
    if (E.f !== "camp" || E.act <= 0) return; const a = ACTS[k]; if (!a || (a.c && !C())) return; if (a.din && E.din < a.din) return;
    if (k === "viagem") { E.f = "mapa"; return draw() }
    if (a.din) E.din -= a.din; const [t, c] = a.run(); E.car = cl(E.car); E.rep = cl(E.rep); log(t, c); E.act--;
    if (E.act <= 0) return weekEnd(); save(); draw();
  }
  function evPick(i) {
    const ev = (C() ? EVA : EVS)[E.ev], o = ev && ev.o[i]; if (!o) return; const [t, x] = applyFx(o[1]);
    log(`👉 ${o[0]}${t ? " (" + t + ")" : ""}.${x ? " 😬" + x : ""}`, x ? "bad" : "");
    const last = C() && E.t2 ? 2 : 6;
    if (E.sem >= last) { E.f = "debate"; E.dI = 0; E.dS = E.prep * .6; E.drU = 0; E._dr = 0; E.dtp = null; E.dJ = null; log(`📺 Chegou o grande dia: Debate do SBT${C() && E.t2 ? " do 2º turno" : ""}!`, "great") }
    else { E.sem++; E.act = 3; E.f = "camp"; log(`— Semana ${E.sem} —`, "sep") }
    save(); draw();
  }
  function debPick(i) {
    if (busy) return; const r = E._r, o = r && r.o[i]; if (!o) return;
    let pts = o[1] + (E.car - 50) / 40 + E.prep * .25 - (A().deb || 1) * .4 + R(-.6, .6);
    if (o[1] < 0) pts = o[1] - R(0, .8);
    if (o[3] === "acougue" && C()) E.fl.acougue = 1;
    debResolve(pts, o[2]);
  }
  function debResolve(pts, txt) {
    if (busy) return; busy = 1; tStop();
    if (pts == null) { pts = -1.6 - R(0, .4); txt = "⏰ O tempo acabou e você ficou em silêncio…" }
    E.dS += pts; E._dr = 0;
    const bub = $(".el-bub"); if (bub) { bub.innerHTML = `<small>${pts >= 1.5 ? "👏 Plateia aplaudiu!" : pts >= .5 ? "🙂 Boa resposta" : pts >= 0 ? "😐 Morna" : "😬 Vaias"}</small><p>${txt}</p>`; bub.className = "el-bub res " + (pts >= .5 ? "good" : pts < 0 ? "bad" : "") }
    $$("[data-el-deb],[data-el=dr]").forEach(b => b.disabled = true);
    const m = $(".el-meter b"); if (m) m.style.width = cl(50 + E.dS * 5) + "%";
    const tb = $(".el-tmr b"); if (tb) { const w = getComputedStyle(tb).width; tb.style.transition = "none"; tb.style.width = w }
    if (C()) react(pts);
    setTimeout(() => {
      busy = 0; E.dI++;
      if (E.dI >= DN()) {
        const g = E.dS * (C() && E.t2 ? 1 : .75); vote(g > 0 ? g : g, g > 0 ? g * .35 : 0); if (g < 0) E.o = cl(E.o - g * .4, 3, 90);
        log(`📺 Debate encerrado! ${E.dS >= 6 ? "Todo mundo diz que você venceu." : E.dS >= 2 ? "Você foi bem." : E.dS >= 0 ? "Empate técnico." : "Você não foi bem…"} (${g >= 0 ? "+" : ""}${f1(g)}%)`, E.dS >= 2 ? "great" : E.dS < 0 ? "bad" : "");
        if (C()) { resC(); E.f = "nota"; if (5 + E.dS * .55 >= 9) conq("deb") }
        else {
          E.f = "apur"; const u = und(), w = Math.pow(E.v, 1.15) * (.8 + E.rep / 250), wo = Math.pow(E.o, 1.15) * 1.05;
          let fv = E.v + u * w / (w + wo) + R(-2.5, 2.5); let fo = 100 - fv; E.res = { v: cl(fv / (fv + fo) * 100, 1, 99) };
        }
      }
      save(); draw();
    }, 1700);
  }
  /* resultado do modo completo: 1º turno com nanicos, 2º turno mano a mano, e estado por estado */
  function resC() {
    const u = und(), mv = E.mand === 2 ? 1.05 : 1;
    const wv = Math.pow(E.v, 1.15) * (.8 + E.rep / 250), wo = Math.pow(E.o, 1.15) * 1.05 * mv, wn = E.t2 ? 0 : Math.pow(Math.max(E.n, .1), 1.1) * .6, ws = wv + wo + wn;
    const adj = Object.keys(REG).reduce((s, r) => s + REG[r][3] / 100 * E.rg[r], 0) * .5;
    let fv = E.v + u * wv / ws + R(-2, 2) + adj, fo = E.o + u * wo / ws - adj, fn = E.t2 ? 0 : E.n + u * wn / ws;
    fv = Math.max(1, fv); fo = Math.max(1, fo); const tot = fv + fo + fn;
    const res = { v: cl(fv / tot * 100, 1, 99), o: cl(fo / tot * 100, 1, 99), t: E.t2 ? 2 : 1 }; res.n = E.t2 ? 0 : Math.max(0, 100 - res.v - res.o);
    const two = res.v / (res.v + res.o) * 100, st = {}, rs = { N: [], NE: [], CO: [], SE: [], S: [] };
    UFS.forEach(([uf, , r]) => { const s = Math.round(cl(two + (E.rg[r] - adj * 2) * .9 + R(-7, 7), 5, 95)); st[uf] = s; rs[r].push(s) });
    res.st = st; res.rw = {}; Object.keys(rs).forEach(r => res.rw[r] = rs[r].reduce((a, b) => a + b, 0) / rs[r].length > 50);
    res.ord = shuf(UFS.map(u => u[0]));
    E.res = res;
  }
  function apur() {
    const fin = E.res.v, t0 = performance.now(), D = C() ? 9000 : 7000; busy = 1;
    const three = C() && E.res.t === 1, shown = {};
    const step = now => {
      if (!root || !document.body.contains(root) || E.f !== "apur") { busy = 0; return }
      const p = Math.min(1, (now - t0) / D), noise = (1 - p) * Math.sin(now / 300) * 6;
      const v = cl(fin + noise * (1 - p) + (fin > 50 ? -1 : 1) * (1 - p) * 4, 1, 99);
      let o = 100 - v, n = 0;
      if (three) { o = cl(E.res.o - noise * (1 - p) * .7 + (fin > 50 ? 1 : -1) * (1 - p) * 3, 1, 99); n = Math.max(0, 100 - v - o) }
      const set = (id, x) => { const e = $(id); if (e) e.textContent = x };
      set("#el-urn", (p * 100).toFixed(2).replace(".", ",") + "%"); set("#el-pm", f1(v) + "%"); set("#el-po", f1(o) + "%");
      const bm = $("#el-bm"), bo = $("#el-bo"); if (bm) bm.style.width = v + "%"; if (bo) bo.style.width = o + "%";
      if (three) { set("#el-pn2", f1(n) + "%"); const bn = $("#el-bn"); if (bn) bn.style.width = n + "%" }
      if (C() && E.res.ord) { const k = Math.floor(p * 27); for (let i = 0; i < k; i++) { const uf = E.res.ord[i]; if (shown[uf]) continue; shown[uf] = 1; const el = $("#el-uf-" + uf); if (el) { el.classList.add(E.res.st[uf] > 50 ? "me" : "op", "pop"); el.title = `${UF[uf][1]}: Enzola ${E.res.st[uf]}%` } } }
      if (p < 1) requestAnimationFrame(step); else { busy = 0; apurEnd() }
    };
    requestAnimationFrame(step);
  }
  function apurEnd() {
    const el = $("#el-ares"); if (!el) return;
    if (C()) return apurEndC(el);
    const won = E.res.v > 50;
    if (won) {
      log(`🎉 ELEITO(A)! Enzola venceu com ${f1(E.res.v)}% dos votos válidos!`, "great");
      el.innerHTML = `<div class="el-win"><span>🎉🦛🎉</span><h3>Enzola é o novo presidente!</h3><p>${f1(E.res.v)}% dos votos válidos. Agora é hora de governar.</p><button class="btn" data-el="posse">🏛️ Tomar posse</button></div>`;
      confetti();
    } else {
      el.innerHTML = `<div class="el-win lose"><span>😢</span><h3>${esc(A().n)} venceu a eleição</h3><p>Você teve ${f1(E.res.v)}% dos votos válidos.</p><button class="btn" data-el="perdeu">Continuar</button></div>`;
    }
    save();
  }
  function apurEndC(el) {
    const r = E.res, a = A().n; let h;
    if (r.done) { /* já anunciado (voltou para a tela) */ }
    if (r.t === 1 && r.v <= 50 && r.o <= 50) {
      if (!r.done) { E.t1res = { v: r.v, o: r.o, n: r.n }; log(`🔁 Ninguém passou de 50%: Enzola ${f1(r.v)}% × ${a} ${f1(r.o)}%. Vai ter 2º turno!`, "great") }
      h = `<div class="el-win t2"><span>🔁</span><h3>Vai ter 2º turno!</h3><p>Enzola ${f1(r.v)}% × ${esc(a)} ${f1(r.o)}% · outros ${f1(r.n)}%. Ninguém passou de 50% dos votos válidos.</p>${regSummary()}<button class="btn" data-el="t2">🗳️ Começar o 2º turno</button></div>`;
    } else if (r.v > 50) {
      const re = E.mand === 2;
      if (!r.done) {
        log(`🎉 ${re ? "REELEITO(A)" : "ELEITO(A)"}! Enzola venceu ${r.t === 1 ? "no 1º turno" : "no 2º turno"} com ${f1(r.v)}% dos votos válidos!`, "great");
        if (r.t === 1) conq("t1"); else if (E.t1res && E.t1res.v < E.t1res.o) conq("virada");
        if (Object.values(r.rw).every(Boolean)) conq("mapa");
        if (re) conq("reel");
        E.vbest = Math.max(E.vbest || 0, r.v); hubScore("elei-voto", Math.round(r.v * 10));
        confetti();
      }
      h = `<div class="el-win"><span>🎉🦛🎉</span><h3>${re ? "Enzola foi reeleito!" : "Enzola é o novo presidente!"}</h3><p>${f1(r.v)}% dos votos válidos ${r.t === 1 ? "já no 1º turno" : "no 2º turno"}.</p>${regSummary()}<button class="btn" data-el="posse">🏛️ ${re ? "Começar o 2º mandato" : "Tomar posse"}</button></div>`;
    } else {
      h = `<div class="el-win lose"><span>😢</span><h3>${esc(a)} venceu ${r.t === 1 ? "no 1º turno" : "a eleição"}</h3><p>Você teve ${f1(r.v)}% dos votos válidos.</p>${regSummary()}<button class="btn" data-el="perdeu">Continuar</button></div>`;
    }
    r.done = 1; el.innerHTML = h; save();
  }
  function t2Start() {
    const r = E.res; if (!r || r.t !== 1) return; E.t2 = 1; E.v = r.v * .8; E.o = r.o * .8; E.n = 0; E.sem = 1; E.act = 3; E.f = "camp"; E.din += 25; E.dirt = 0; E.jor = null;
    log("— 2º turno · 2 semanas de campanha —", "sep"); log(`Os eleitores dos outros candidatos estão indecisos. Conquiste esses votos! (+R$ 25 mil do fundo partidário)`, "");
    save(); draw();
  }
  function confetti() { const s = document.createElement("div"); s.className = "el-conf"; s.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random()}s;background:hsl(${Math.random() * 360} 90% 60%)"></i>`).join(""); document.body.appendChild(s); setTimeout(() => s.remove(), 4000) }
  function postLine(kind) {
    if (kind === "perdeu" || kind === "naoreel") return `🗳️ Enzola ${E.num} (${SIG()}) ${kind === "naoreel" ? "não foi reeleito" : "perdeu a eleição"} para ${A().n} com ${f1(E.res.v)}% dos votos.`;
    if (kind === "imp") return `🔨 Enzola ${E.num} (${SIG()}) sofreu impeachment no ano ${E.ano}${C() && E.mand === 2 ? " do 2º mandato" : ""}.`;
    if (kind === "renuncia") return `🏳️ Enzola ${E.num} (${SIG()}) renunciou à Presidência.`;
    return `🏆 Enzola ${E.num} (${SIG()}) ${C() && E.mand === 2 ? "foi reeleito e governou 8 anos" : `eleito com ${f1((E.vbest || (E.res && E.res.v)) || 0)}%`} · aprovação final ${Math.round(E.aprov)}%`;
  }
  function finish(kind) {
    let s, e, t, d;
    if (kind === "perdeu") { s = Math.round(E.res.v); e = "🗳️"; t = "Não foi dessa vez"; d = `${A().n} ganhou a eleição. Você teve ${f1(E.res.v)}% dos votos válidos. Tente outra estratégia!` }
    else if (kind === "imp") { s = 100 + Math.round(E.aprov / 2); e = "🔨"; t = "Impeachment!"; d = `Com ${Math.round(E.aprov)}% de aprovação e sem apoio no Congresso, você foi afastado(a) no ano ${E.ano}.` }
    else { const ok = E.aprov >= 50; s = 100 + Math.round(E.aprov) + (ok ? 50 : 0); e = ok ? "🏆" : "😬"; t = ok ? (E.aprov >= 70 ? "Presidente histórico!" : "Mandato aprovado!") : "Mandato reprovado"; d = ok ? `Você terminou os 4 anos com ${Math.round(E.aprov)}% de aprovação. O povo quer estátua do Enzola na praça!` : `Você terminou os 4 anos com só ${Math.round(E.aprov)}% de aprovação. O povo não gostou do governo.` }
    const best = hubScore("eleicao", s); mgEarn("eleicao", Math.min(40, Math.round(s / 6)), "e" + Date.now());
    E.end = { e, t, d, s, best, post: postLine(kind) }; E.f = "fim"; save(); draw();
    const b = $("#el-best"); if (b) b.textContent = Math.max(hubBest("eleicao") || 0, s);
    if (kind === "fim" && E.aprov >= 50) win();
  }
  function finishC(kind) {
    let s, e, t, d; const ap = Math.round(E.aprov), m2 = E.mand === 2 ? 150 : 0;
    if (kind === "perdeu") { s = Math.round(E.res.v) + (E.t2 ? 10 : 0); e = "🗳️"; t = "Não foi dessa vez"; d = `${A().n} ganhou ${E.t2 ? "no 2º turno" : "no 1º turno"}. Você teve ${f1(E.res.v)}% dos votos válidos.` }
    else if (kind === "naoreel") { s = 150 + Math.round(E.apF || 0) + Math.round(E.res.v); e = "🗳️"; t = "Não foi reeleito"; d = `Depois de 4 anos, o povo preferiu ${A().n}. Você teve ${f1(E.res.v)}% dos votos.` }
    else if (kind === "imp") { s = 100 + Math.round(ap / 2) + m2; e = "🔨"; t = "Impeachment!"; d = `A Câmara aprovou o impeachment no ano ${E.ano}${E.mand === 2 ? " do 2º mandato" : ""}. Aprovação: ${ap}%.` }
    else if (kind === "renuncia") { s = 80 + m2; e = "🏳️"; t = "Renúncia"; d = `Enzola renunciou no ano ${E.ano}${E.mand === 2 ? " do 2º mandato" : ""} para não enfrentar a votação do impeachment.` }
    else {
      const ok = ap >= 50; s = 100 + ap + (ok ? 50 : 0) + E.kp * 15 + E.proj * 3 + m2;
      const est = ap >= 70;
      e = est ? "🗽" : ok ? "🏆" : "😬";
      t = E.mand === 2 ? (est ? "Lenda: estátua na praça!" : ok ? "8 anos de governo aprovados!" : "Fim de 8 anos sem festa") : (est ? "Presidente histórico!" : ok ? "Mandato aprovado!" : "Mandato reprovado");
      d = `Você terminou ${E.mand === 2 ? "os 8 anos" : "os 4 anos"} com ${ap}% de aprovação.${est ? " O povo fez uma estátua do Enzola na praça!" : ok ? " O povo gostou do governo." : " O povo não gostou do governo."}`;
      if (ap >= 80) conq("m80"); if (E.scn === 0 && E.rep >= 55) conq("ficha"); if (E.mand === 2 && ap >= 70) conq("estatua");
      hubScore("elei-aprov", ap);
    }
    s = Math.round(s);
    const sum = kind !== "perdeu" ? `📊 Votação ${f1(E.vbest || (E.res && E.res.v) || 0)}% · aprovação ${ap}% · promessas ${E.kp}/3 · leis aprovadas ${E.proj}${E.scn ? ` · escândalos ${E.scn}` : ""}` : "";
    const best = hubScore("eleicao-c", s); mgEarn("eleicao", Math.min(40, Math.round(s / 7)), "c" + Date.now());
    E.end = { e, t, d, s, best, sum, post: postLine(kind) }; E.f = "fim"; save(); cloudSave(true); draw();
    const b = $("#el-best"); if (b) b.textContent = Math.max(hubBest("eleicao-c") || 0, s);
    if (kind === "fim" && ap >= 50) win();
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
      <video src="${window.MEDIA_HOST || ""}videos/presidente-vitoria.mp4" poster="videos/presidente-vitoria.jpg" playsinline autoplay></video>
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
    if (Object.keys(E.min).length >= 5) { E.f = "gov"; E.mdeck = shuf([...DECL().keys()]); log("— Ano 1 de mandato —", "sep") }
    save(); draw();
  }
  function decOpen() { if (!E.mdeck || !E.mdeck.length) E.mdeck = shuf([...DECL().keys()]); E.cur = E.mdeck.pop(); E.f = "dec"; save(); draw() }
  function decPick(i) {
    const d = DECL()[E.cur], o = d && d.o[i]; if (!o) return;
    if (C() && o[1].lei) {
      const sim = Math.round(513 * (.25 + E.cong / 100 * .55) + R(-25, 25));
      E.vot = { d: E.cur, i, sim: cl(sim, 60, 480) }; E.f = "vot"; log(`🏛️ O projeto "${o[0]}" foi para a Câmara.`, ""); save(); return draw();
    }
    decApply(d, o);
  }
  function decApply(d, o) {
    const fx = o[1];
    const pOk = fx.bad ? cl(.5 + (E.mq[d.a] || 0) + (E.cong - 50) / 400, .15, .92) : 1;
    const ok = Math.random() < (fx.p != null ? fx.p + (E.mq[d.a] || 0) : pOk), r = ok ? fx.ok : fx.bad;
    const ch = [];
    for (const k in r) { if (k === "t") continue; if (k === "aprov") E.aprov = cl(E.aprov + r[k]); else if (k === "cong") E.cong = cl(E.cong + r[k]); else E.ar[k] = cl(E.ar[k] + r[k]); ch.push(`${k === "aprov" ? "aprovação" : k === "cong" ? "Congresso" : AREAS[k][1]} ${r[k] > 0 ? "+" : ""}${r[k]}`) }
    log(`${ok ? "✅" : "❌"} ${o[0]}: ${ok ? "deu certo!" : r.t || "não deu muito certo."} (${ch.join(", ")})`, ok ? "good" : "bad");
    decNext();
  }
  function decNext() { E.dc++; if (E.dc >= DPY()) { C() ? yearEndC() : yearEnd() } else { E.f = "gov"; save(); draw() } }
  function votAct(a) {
    const v = E.vot; if (!v || busy || E.f !== "vot") return; const d = DECA[v.d], o = d.o[v.i];
    if (a === "neg" && !v.neg) { v.neg = 1; const g = Math.round(R(40, 60)); v.sim = Math.min(500, v.sim + g); E.aprov = cl(E.aprov - 3); log(`🤝 Você negociou cargos com o Centrão: +${g} votos, -3 de aprovação.`, ""); save(); return draw() }
    if (a === "lig" && !v.lig) { v.lig = 1; const g = Math.round(R(10, 25)); v.sim = Math.min(500, v.sim + g); log(`📞 Você ligou para deputados indecisos: +${g} votos.`, ""); save(); return draw() }
    if (a === "des") { E.aprov = cl(E.aprov - 1); log(`🙅 Você desistiu do projeto "${o[0]}".`, "bad"); E.vot = null; return decNext() }
    if (a === "go") {
      const fin = cl(Math.round(v.sim + R(-14, 14)), 0, 513), pass = fin >= 257; busy = 1;
      const t = $("#el-camt"); if (t) t.innerHTML = `Resultado: <b>${fin}</b> sim × <b>${513 - fin}</b> não · <b class="${pass ? "ok" : "no"}">${pass ? "APROVADO! 🎉" : "REJEITADO 😬"}</b>`;
      const sb_ = $(".el-camb .s"); if (sb_) sb_.style.width = fin / 5.13 + "%";
      $$("[data-el-vot]").forEach(b => b.disabled = true);
      setTimeout(() => {
        busy = 0; E.vot = null;
        if (pass) { E.proj++; log(`🏛️ A Câmara aprovou "${o[0]}" por ${fin} a ${513 - fin}!`, "great"); if (E.proj >= 5) conq("cong"); decApply(d, o) }
        else { E.aprov = cl(E.aprov - 3); E.cong = cl(E.cong - 2); log(`🏛️ A Câmara rejeitou "${o[0]}" (${fin} a ${513 - fin}). Aprovação -3.`, "bad"); decNext() }
      }, 1600);
    }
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
  /* fim de ano do modo completo: fila de consequências, crises, CPI, cobrança das promessas e, se precisar, impeachment */
  function yearEndC() {
    const avg = Object.values(E.ar).reduce((a, b) => a + b, 0) / 5; E.yTxt = "";
    if (E.scand && Math.random() < .3 * E.scand) { const k = Object.keys(E.min).find(x => MINIS[x][E.min[x]][2] === "fam"); if (k) { E.aprov = cl(E.aprov - 8); E.scand--; E.scn++; E.yTxt += `😱 Escândalo: ${MINIS[k][E.min[k]][0]} postou foto de férias em iate com dinheiro público! -8 de aprovação.<br>`; log(`😱 Escândalo no ministério ${DA(k)} ${AREAS[k][1]}! -8 de aprovação.`, "bad") } }
    E.aprov = cl(E.aprov + (avg - E.aprov) * .25 + (E.ar.eco - 50) / 10 - 4);
    const q = [];
    const av = Object.keys(E.fl).filter(k => CH[k] && !E.flu[k]);
    if (av.length && Math.random() < [0, .6, .85, .85, .6][E.ano]) q.push({ ch: pick(av) });
    if ((E.scand > 0 || E.rep < 45 || E.scn > 0) && !E.cpiY && Math.random() < .4) q.push({ cpi: 1 });
    if (Math.random() < .55) { const free = CRI.map((_, i) => i).filter(i => !E.cru.includes(i)); if (free.length) { const i = pick(free); E.cru.push(i); q.push({ cr: i }) } }
    if (E.ano === 2 || E.ano === 4) q.push({ pr: 1 });
    E.q = q; criNext();
  }
  function criItem(it) {
    if (it.ch) { const c = CH[it.ch]; return { tag: "🔙 A campanha voltou para te assombrar", q: c.q, o: c.o } }
    if (it.cr != null) { const c = CRI[it.cr]; return { tag: "🚨 Crise", q: c.q, o: c.o } }
    if (it.cpi) {
      const k = Object.keys(E.min).find(x => MINIS[x][E.min[x]][2] !== "tec") || "eco", nm = MINIS[k][E.min[k] || 0][0];
      return { tag: "🔎 CPI no Congresso", q: `Deputados abriram uma CPI para investigar ${esc(nm)}, ministro(a) ${DA(k)} ${AREAS[k][1]}.`, o: [["Colaborar com a investigação", { aprov: 2, cong: -4, clr: 1 }], ["Trocar por um ministro técnico", { aprov: 1, swap: k }], ["Dizer que é perseguição", { aprov: -6, cong: 3, scn: 1 }]] };
    }
    if (it.pr) {
      const last = E.ano === 4, ls = E.prom.map(p => `<li class="${kept(p) ? "ok" : ""}">${PROMS[p][0]} ${esc(PROMS[p][1])} — ${kept(p) ? "✅ cumprida" : `❌ ainda não (${AREAS[PROMS[p][2]][1]} em ${Math.round(E.ar[PROMS[p][2]])}, precisa de ${PROM_OK})`}</li>`).join("");
      const n = E.prom.filter(kept).length, fx = last ? n * 3 - (3 - n) * 5 : n * 2 - (3 - n) * 3;
      return { tag: last ? "📣 O povo faz o balanço das promessas" : "📣 O povo cobra suas promessas", q: last ? `Fim de mandato! Das 3 promessas de campanha, você cumpriu <b>${n}</b>.` : `Metade do mandato! O povo foi às redes perguntar: "Cadê as promessas?"`, html: `<ul class="el-pl2">${ls}</ul><p class="el-tip">Efeito na aprovação: <b>${fx > 0 ? "+" : ""}${fx}</b></p>`, o: [["Continuar", { aprov: fx, kp: last ? n : null }]] };
    }
    return { tag: "", q: "", o: [["Continuar", {}]] };
  }
  function govFx(fx) {
    const ch = [];
    for (const k in fx) {
      const v = fx[k]; if (v == null) continue;
      if (k === "aprov") { E.aprov = cl(E.aprov + v); if (v) ch.push(`aprovação ${v > 0 ? "+" : ""}${v}`) }
      else if (k === "cong") { E.cong = cl(E.cong + v); ch.push(`Congresso ${v > 0 ? "+" : ""}${v}`) }
      else if (k === "rep") E.rep = cl(E.rep + v);
      else if (k === "scn") { E.scn += v; ch.push("😱 escândalo") }
      else if (k === "clr") { E.scand = 0; E.cpiY = 1 }
      else if (k === "kp") { E.kp = v; if (v === 3) conq("prom") }
      else if (k === "swap") { E.min[v] = 0; E.mq[v] = .25; if (E.scand) E.scand--; E.cpiY = 1; ch.push(`novo(a) ministro(a): ${MINIS[v][0][0]}`) }
      else if (AREAS[k]) { E.ar[k] = cl(E.ar[k] + v); ch.push(`${AREAS[k][1]} ${v > 0 ? "+" : ""}${v}`) }
    }
    return ch.join(", ");
  }
  function criPick(i) {
    const it = E.q[0]; if (!it || it.imp || E.f !== "cri") return; const c = criItem(it), o = c.o[i]; if (!o) return;
    if (it.cpi) E.cpiY = 1; if (it.ch) E.flu[it.ch] = 1;
    const t = govFx(o[1]);
    if (!it.pr) log(`👉 ${o[0]}${t ? " (" + t + ")" : ""}.`, /-\d/.test(t) && !/\+\d/.test(t) ? "bad" : "");
    else log(`📣 Promessas: ${E.prom.filter(kept).length} de 3 cumpridas${t ? " (" + t + ")" : ""}.`, "");
    E.q.shift(); criNext();
  }
  function criNext() {
    if (E.q.length) { E.f = "cri"; save(); return draw() }
    if (E.aprov < 25 && E.impY !== E.mand * 10 + E.ano) {
      E.impY = E.mand * 10 + E.ano;
      E.imp = { al: cl(Math.round(513 * (.18 + E.cong / 100 * .45) + E.aprov * 1.5 + R(-20, 20)), 60, 400) };
      E.q = [{ imp: 1 }]; E.f = "cri"; log("🔨 A oposição abriu um processo de impeachment!", "bad"); save(); return draw();
    }
    anoFinish();
  }
  function impAct(a) {
    const m = E.imp; if (!m || busy || E.f !== "cri") return;
    if (a === "neg" && !m.neg) { m.neg = 1; const g = Math.round(R(40, 70)); m.al += g; E.aprov = cl(E.aprov - 4); log(`🤝 Você distribuiu cargos para o Centrão: +${g} aliados, -4 de aprovação.`, ""); save(); return draw() }
    if (a === "tv" && !m.tv) { m.tv = 1; if (Math.random() < .5) { m.al += 20; E.aprov = cl(E.aprov + 5); log("📺 Seu pronunciamento emocionou o país: +5 de aprovação e +20 aliados.", "good") } else { m.al -= 10; E.aprov = cl(E.aprov - 3); log("📺 O pronunciamento foi alvo de panelaço. -3 de aprovação.", "bad") } save(); return draw() }
    if (a === "ren") { log("🏳️ Enzola renunciou à Presidência.", "bad"); E.q = []; E.imp = null; return finishC("renuncia") }
    if (a === "vot") {
      const al = cl(Math.round(m.al + R(-15, 15)), 0, 513), contra = 513 - al;
      E.q = []; E.imp = null;
      if (contra >= 342) { log(`🔨 A Câmara aprovou o impeachment por ${contra} a ${al}.`, "bad"); return finishC("imp") }
      log(`🛡️ O impeachment foi barrado! Só ${contra} votos a favor (precisava de 342).`, "great"); conq("imp"); E.aprov = cl(E.aprov + 3); E.cong = cl(E.cong + 4); anoFinish();
    }
  }
  function anoFinish() {
    const ap = Math.round(E.aprov), a = Object.keys(E.ar).sort((x, y) => E.ar[y] - E.ar[x]), best = a[0], worst = a[a.length - 1];
    E.anoTxt = (E.yTxt || "") + `Sua aprovação está em <b>${ap}%</b>. ${ap >= 60 ? "O povo está gostando!" : ap >= 40 ? "O povo está dividido." : "O povo está bravo com o governo."}`;
    const h = ap >= 70 ? "Governo Enzola bate recorde de aprovação" : ap >= 55 ? "Maioria aprova o governo Enzola" : ap >= 40 ? "Povo dividido com o governo Enzola" : ap >= 25 ? "Aprovação de Enzola despenca" : "Crise! Governo Enzola tem a pior aprovação da história";
    E.jor = { h, s: `Destaque do ano: ${AREAS[best][1]} (${Math.round(E.ar[best])}). Ponto fraco: ${AREAS[worst][1]} (${Math.round(E.ar[worst])}).`, ap: cl(E.aprov + R(-1.5, 1.5)), ed: 200 + E.ano + (E.mand - 1) * 4 };
    log(`📊 Fim do ano ${E.ano}: aprovação ${ap}%.`, "sep");
    E.f = "ano"; save(); draw();
  }
  /* reeleição: nova campanha contra outro adversário, mais difícil */
  function reel() {
    if (window.sePlay) sePlay("eleicao");
    E.apF = E.aprov; if (E.aprov >= 80) conq("m80"); if (E.scn === 0 && E.rep >= 55) conq("ficha");
    hubScore("elei-aprov", Math.round(E.aprov));
    E.advs.push(E.adv); const opts = Object.keys(ADV).filter(k => !E.advs.includes(k)); E.adv = pick(opts.length ? opts : Object.keys(ADV).filter(k => k !== E.adv));
    E.mand = 2; E.f = "camp"; E.sem = 1; E.act = 3; E.v = cl(E.aprov * .42, 8, 40); E.o = 26 + R(0, 6); E.n = 8 + R(0, 3);
    E.din = 40 + E.aprov * .6; E.prep = 0; E.dirt = 0; E.t2 = 0; E.t1res = null; E.res = null; E.deck = null; E.dI = 0; E.dS = 0; E.jor = null;
    Object.keys(E.rg).forEach(r => E.rg[r] = Math.round(E.rg[r] / 2));
    log("— 🗳️ Campanha da reeleição —", "sep"); log(`${A().n} (${A().p.split(" — ")[0]}) é o novo adversário e promete "acabar com a era Enzola".`, "opp");
    save(); draw();
  }
  /* ---------------- ranking, conquistas e feed ---------------- */
  const RK = [["eleicao-c", "🏛️ Completo"], ["elei-voto", "🗳️ Votação"], ["elei-aprov", "📊 Aprovação"], ["eleicao", "⚡ Rápido"]];
  const rkFmt = (g, s) => g === "elei-voto" ? (s / 10).toLocaleString("pt-BR") + "%" : g === "elei-aprov" ? s + "%" : s;
  function rankOpen(g) {
    g = g || (C() ? "eleicao-c" : "eleicao");
    modalShell(`<h2>🏆 Ranking dos presidentes</h2><p class="sub">Você e seus amigos</p><div class="el-rkt" role="tablist">${RK.map(([k, n]) => `<button role="tab" data-el-rk="${k}" aria-selected="${k === g}">${n}</button>`).join("")}</div><p class="muted el-rkd" id="el-rkd"></p><div class="hub-rk" id="el-rk"><div class="muted">Carregando…</div></div>`, false);
    rankLoad(g);
  }
  async function rankLoad(g) {
    $$("[data-el-rk]").forEach(b => b.setAttribute("aria-selected", b.dataset.elRk === g));
    const dd = $("#el-rkd"); if (dd) dd.textContent = { "eleicao-c": "Pontuação no modo completo (8 anos, promessas e leis contam).", "elei-voto": "Maior votação numa vitória (modo completo).", "elei-aprov": "Maior aprovação no fim de um mandato (modo completo).", eleicao: "Pontuação no modo rápido." }[g];
    const box = $("#el-rk"); if (!box) return; box.innerHTML = `<div class="muted">Carregando…</div>`;
    const ids = [user.id, ...(typeof frAccepted === "function" ? frAccepted().map(other) : [])];
    let rows = []; const r = await sb.from("game_scores").select("user_id,score").eq("game", g).in("user_id", ids);
    if (!r.error) rows = r.data || [];
    const mine = hubBest(g); if (mine != null && !rows.some(x => x.user_id === user.id)) rows.push({ user_id: user.id, score: mine });
    rows.sort((a, b) => b.score - a.score);
    const bx = $("#el-rk"); if (!bx) return;
    if (!rows.length) { bx.innerHTML = `<div class="hub-rk-empty">Ninguém tem pontuação aqui ainda. Seja o primeiro presidente! 🦛</div>`; return }
    bx.innerHTML = rows.slice(0, 30).map((x, i) => { const p = x.user_id === user.id ? { nickname: nick(), avatar: profile && profile.avatar } : (typeof pOf === "function" ? pOf(x.user_id) : {}) || {};
      return `<div class="hub-rk-r${x.user_id === user.id ? " me" : ""}"><b class="hub-rk-n">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</b><span class="av xs">${avatar(p.avatar)}</span><span>${esc(p.nickname || p.username || "amigo")}${x.user_id === user.id ? " (você)" : ""}</span><b>${rkFmt(g, x.score)}</b></div>` }).join("");
  }
  function conqOpen() {
    cqLoad(); const tot = Object.keys(CONQ).reduce((s, k) => s + CONQ[k][2], 0), got = CQ.reduce((s, k) => s + (CONQ[k] ? CONQ[k][2] : 0), 0);
    modalShell(`<h2>🏅 Conquistas do Presidente</h2><p class="sub">Modo completo · ${CQ.length} de ${Object.keys(CONQ).length} · ${got} de ${tot} Enzola Coins ganhas</p>
      <div class="el-cqs">${Object.keys(CONQ).map(k => { const c = CONQ[k], on = CQ.includes(k); return `<div class="el-cq${on ? " on" : ""}"><span>${on ? c[0] : "🔒"}</span><b>${c[1]}</b><small>${on ? "Conquistada" : `+${c[2]} 🪙`}</small></div>` }).join("")}</div>`, false);
  }
  async function postFeed(btn) {
    if (!E.end || !user || !sb) return; if (btn) { btn.disabled = true; btn.textContent = "Postando…" }
    try {
      const blob = await cardBlob();
      const body = `${E.end.post}\n${E.end.t} · ${E.end.s} pontos no Enzola Presidente${C() ? " (modo completo)" : ""} 🦛🗳️`;
      let image = null; if (blob && typeof hmUpload === "function") { try { image = await hmUpload(blob) } catch (e) { image = null } }
      const { data, error } = await sb.from("posts").insert({ body, image, tags: [] }).select().single();
      if (error) throw error;
      if (typeof hm !== "undefined" && hm && Array.isArray(hm.posts)) hm.posts.unshift(data);
      toast("📣 Publicado no feed!"); if (btn) btn.textContent = "✅ Postado";
    } catch (e) { toast("Não foi possível postar agora."); if (btn) { btn.disabled = false; btn.textContent = "📣 Postar no feed" } }
  }
  /* cartão do resultado (1080×1080) para o post */
  async function cardBlob() {
    try {
      const S = 1080, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d");
      const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, "#15803d"); g.addColorStop(1, "#1e3a8a"); x.fillStyle = g; x.fillRect(0, 0, S, S);
      x.fillStyle = "rgba(255,255,255,.07)"; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(R(0, S), R(0, S), R(40, 160), 0, 7); x.fill() }
      const img = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = ME });
      x.beginPath(); x.arc(S / 2, 300, 170, 0, 7); x.fillStyle = "#fde047"; x.fill();
      if (img) { x.save(); x.beginPath(); x.arc(S / 2, 300, 160, 0, 7); x.clip(); x.fillStyle = "#0b1129"; x.fillRect(S / 2 - 160, 140, 320, 320); x.drawImage(img, S / 2 - 160, 140, 320, 320); x.restore() }
      x.textAlign = "center"; x.fillStyle = "#fde047"; x.font = "900 46px system-ui,sans-serif"; x.fillText("ENZOLA PRESIDENTE", S / 2, 80);
      x.fillStyle = "#fff"; x.font = "900 70px system-ui,sans-serif"; x.fillText(`${E.end.e} ${E.end.t}`, S / 2, 580, 1000);
      x.font = "700 38px system-ui,sans-serif"; wrap(x, E.end.post.replace(/^\S+\s/, ""), S / 2, 660, 920, 50);
      x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(140, 830, 800, 120); x.fillStyle = "#fde047"; x.font = "900 64px system-ui,sans-serif"; x.fillText(`${E.end.s} pontos`, S / 2, 912);
      x.fillStyle = "rgba(255,255,255,.85)"; x.font = "600 30px system-ui,sans-serif"; x.fillText(`${PART()} · nº ${E.num}  ·  jogos-enzola.vercel.app`, S / 2, 1030, 1000);
      return await new Promise(res => c.toBlob(res, "image/jpeg", .9));
    } catch (e) { return null }
  }
  function wrap(x, t, cx, y, mw, lh) { const w = t.split(" "); let l = ""; for (const p of w) { const s = l ? l + " " + p : p; if (x.measureText(s).width > mw && l) { x.fillText(l, cx, y); y += lh; l = p } else l = s } if (l) x.fillText(l, cx, y) }

  function mount(el) {
    root = el; if (!load()) fresh(); norm(); busy = 0; cqLoad();
    draw(); cloudLoad();
  }
  function stop() { tStop(); save(); cloudSave(true); root = null }
  document.addEventListener("click", e => {
    if (!root || !document.body.contains(root) || !E) return; let b;
    if ((b = e.target.closest("[data-el-rk]"))) return rankLoad(b.dataset.elRk);
    if (e.target.closest(".modal")) return;
    if ((b = e.target.closest("[data-el-mode]"))) { if (E.f === "setup") { E.mode = b.dataset.elMode; save(); draw() } return }
    if ((b = e.target.closest("[data-el-prom]"))) { if (E.f !== "setup") return; const k = b.dataset.elProm, i = E.prom.indexOf(k); if (i >= 0) E.prom.splice(i, 1); else if (E.prom.length < 3) E.prom.push(k); save(); return draw() }
    if ((b = e.target.closest("[data-el-adv]"))) { E.adv = b.dataset.elAdv; return draw() }
    if ((b = e.target.closest("[data-el-part]"))) { const p = PARTS[+b.dataset.elPart].split(" — "); E.sig = p[0]; E.pn = p[1]; save(); return draw() }
    if ((b = e.target.closest("[data-el-band]"))) { E.band = b.dataset.elBand; return draw() }
    if ((b = e.target.closest("[data-el-act]"))) return act(b.dataset.elAct);
    if ((b = e.target.closest("[data-el-uf]"))) return travel(b.dataset.elUf);
    if ((b = e.target.closest("[data-el-ev]"))) return E.f === "ev" && evPick(+b.dataset.elEv);
    if ((b = e.target.closest("[data-el-deb]"))) return debPick(+b.dataset.elDeb);
    if ((b = e.target.closest("[data-el-min]"))) { const [k, i] = b.dataset.elMin.split(":"); return minPick(k, +i) }
    if ((b = e.target.closest("[data-el-dec]"))) return E.f === "dec" && decPick(+b.dataset.elDec);
    if ((b = e.target.closest("[data-el-vot]"))) return votAct(b.dataset.elVot);
    if ((b = e.target.closest("[data-el-cri]"))) return criPick(+b.dataset.elCri);
    if ((b = e.target.closest("[data-el-imp]"))) return impAct(b.dataset.elImp);
    if ((b = e.target.closest("[data-el]"))) {
      const a = b.dataset.el;
      if (a === "start" && E.adv && (!C() || E.prom.length === 3)) {
        E.sig = SIG().toUpperCase(); E.pn = (E.pn || "").trim(); E.num = /^\d{2}$/.test(E.num) && +E.num >= 10 ? E.num : "77"; E.f = "camp"; E.o = 29 + Math.round(R(0, 8)); E.log = [];
        if (C()) { E.o = 27 + Math.round(R(0, 6)); E.n = 10 + Math.round(R(0, 4)); E.v = 20 + E.prom.length * .6 }
        log(`🚀 Enzola ${esc(E.num)} lançou candidatura pelo ${esc(SIG())}! Bandeira: ${AREAS[E.band][0]} ${AREAS[E.band][1]}.`, "great");
        if (C()) log(`📜 Promessas: ${E.prom.map(p => PROMS[p][0] + " " + PROMS[p][1]).join(" · ")}.`, "");
        log(`${ADV[E.adv].n} (${ADV[E.adv].p.split(" — ")[0]}) começa na frente nas pesquisas.`, "opp"); log("— Semana 1 —", "sep"); save(); draw();
      }
      else if (a === "mapx") { if (E.f === "mapa") { E.f = "camp"; draw() } }
      else if (a === "dr") {
        if (E.f !== "debate" || busy || E.drU) return; E.drU = 1; tStop();
        if (Math.random() < .45 + E.rep / 250) { E._dr = 1; log("✋ O mediador concedeu o direito de resposta!", "good"); draw() }
        else { E.dS -= .3; const bub = $(".el-bub"); if (bub) { bub.className = "el-bub res bad"; bub.innerHTML = `<small>🎙️ Mediador</small><p>"Direito de resposta negado, candidato. Responda à pergunta."</p>` } b.remove(); tStart() }
      }
      else if (a === "apur") { if (E.f === "nota") { E.f = "apur"; save(); draw() } }
      else if (a === "t2") { if (E.f === "apur") t2Start() }
      else if (a === "posse") {
        if (E.f !== "apur") return;
        if (C() && E.mand === 2) { E.f = "gov"; E.ano = 1; E.dc = 0; E.mdeck = shuf([...DECA.keys()]); E.cru = []; E.cpiY = 0; log("🏛️ Posse do 2º mandato! Os ministros continuam.", "great"); log("— 2º mandato · Ano 1 —", "sep"); save(); draw() }
        else { E.f = "minis"; log("🏛️ Posse em Brasília! Hora de montar os ministérios.", "great"); save(); draw() }
      }
      else if (a === "perdeu") { if (E.f === "apur") C() ? finishC(E.mand === 2 ? "naoreel" : "perdeu") : finish("perdeu") }
      else if (a === "dec") { if (E.f === "gov") decOpen() }
      else if (a === "ano") {
        if (E.f !== "ano") return;
        if (E.ano >= 4) return C() ? finishC("fim") : finish("fim");
        E.ano++; E.dc = 0; E.f = "gov"; log(`— ${C() && E.mand === 2 ? "2º mandato · " : ""}Ano ${E.ano} de mandato —`, "sep"); save(); draw();
      }
      else if (a === "reel") { if (C() && E.f === "ano" && E.mand === 1) reel() }
      else if (a === "novo") { const k = [E.sig, E.pn, E.num]; fresh(); [E.sig, E.pn, E.num] = k; partFix(); save(); draw() }
      else if (a === "rank") rankOpen();
      else if (a === "conq") conqOpen();
      else if (a === "post") postFeed(b);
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
