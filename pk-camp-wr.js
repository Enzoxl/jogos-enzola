/* Criador de Campeonato — Wild Rift: acompanhamento do grupo na ranqueada 5x5.
   Não é disputa: cada número é comparado com o comum da FUNÇÃO da pessoa, e a tela mostra a evolução de cada um.
   Fica em c.wr = { ps: [partida], pe: pesos próprios (opcional) }
   partida = { id, d: "AAAA-MM-DD", w: 1 vitória | 0 derrota, pl: [abates do nosso time, abates deles] (opcional), j: [5 linhas, na ordem das funções] }
   linha   = [jogador ("" = fora do grupo), campeão, abates, mortes, assistências, dano, estilo ("" automático, ou a classe marcada à mão), dano sofrido, cura e escudo, ouro, { outras estatísticas }]  (sofrido e cura entram na nota com peso pequeno; ouro só aparece)
   partida.t = duração em segundos (opcional); partida.f = retratos ainda sem nome
   c.wr.rt = { campeão: [retratos] } e c.wr.ch = campeões novos buscados na base da Riot

   COMO A NOTA É FEITA (3 a 10; 6,8 = partida comum da função)
   - Abates e assistências: parte dos abates do time. Dano: parte do dano do time. Mortes: comparadas com o ritmo da partida (média de abates dos dois lados).
     Assim, partida longa ou cheia de luta não infla ninguém, e uma partida de 12 abates e uma de 45 ficam na mesma régua.
   - Cada item vira "quanto acima ou abaixo do comum da função" e entra com o peso da função.
   REF: médias por função de 20.793 ranqueadas (abates, mortes e assistências) e medianas de 640 partidas (parte do dano), do League of Legends de PC, que tem as mesmas 5 funções.
   As proporções dentro do time quase não dependem da duração, por isso servem para o Wild Rift. Com umas 30 partidas do grupo vale recalibrar. */
(function () {
  /* sof e cura (parte do time em dano sofrido e em cura e escudo): valores PROVISÓRIOS, estimados. Recalibrar com 15 a 20 partidas do grupo.
     Meio e Dragão ficam com 0: apanhar não é mérito deles, e cura depende só do campeão. */
  const FN = [
    { n: "Barão", l: "Barão", o: "Segura a lane sozinho e abre espaço. Luta menos com o time, então assistência baixa é normal.", r: { dmg: .23, k: .196, a: .174, d: .198, sof: .26, cura: .2 }, p: { dmg: 24, k: 14, d: 23, a: 13, sof: 5, cura: 2, obj: 14, det: 5 } },
    { n: "Selva", l: "Selva", o: "Está em quase toda jogada. O que mais conta é participar dos abates, não o dano.", r: { dmg: .185, k: .24, a: .247, d: .198, sof: .25, cura: .27 }, p: { dmg: 13, k: 14, d: 20, a: 28, sof: 4, cura: 2, obj: 14, det: 5 } },
    { n: "Meio", l: "Meio", o: "Dano e abates, com saída para ajudar as outras lanes.", r: { dmg: .24, k: .234, a: .225, d: .195, sof: .16, cura: .1 }, p: { dmg: 31, k: 20, d: 18, a: 17, sof: 0, cura: 0, obj: 9, det: 5 } },
    { n: "Dragão", l: "Dragão", o: "O atirador: precisa causar muito dano sem morrer.", r: { dmg: .24, k: .256, a: .225, d: .214, sof: .15, cura: .13 }, p: { dmg: 33, k: 20, d: 22, a: 8, sof: 0, cura: 0, obj: 12, det: 5 } },
    { n: "Suporte", l: "Sup.", o: "Vive de assistência. Poucos abates e pouco dano não derrubam a nota.", r: { dmg: .105, k: .074, a: .465, d: .195, sof: .18, cura: .3 }, p: { dmg: 5, k: 3, d: 19, a: 42, sof: 3, cura: 8, obj: 15, det: 5 } },
  ];
  /* ---------- campeões ---------- 
     nome | classe | dano (F físico, M mágico, X misto) | fase forte (1 início, 2 meio, 3 fim) | marcas
     classes: T tanque, L lutador, S duelista, A assassino, M mago, R atirador, E encantador
     marcas: c se cura, e inicia luta, p protege, k prende de longe, s pressiona lane, z alcance longo, m tem fuga, x finaliza, g cura ou dá escudo a aliados
     Lista dos campeões disponíveis no Wild Rift em dez/2026. Campeão novo que não estiver aqui é buscado na base pública da Riot (Data Dragon) e fica guardado no campeonato. */
  const BASE_CH = `Aatrox|L|F|2|c;Ahri|M|M|2|mk;Akali|A|M|2|mx;Akshan|R|F|2|m;Alistar|T|M|1|ep;Ambessa|L|F|2|m;Amumu|T|M|2|e;Annie|M|M|2|e;Ashe|R|F|2|zk;Aurelion Sol|M|M|3|z;Aurora|M|M|2|m;Bard|E|M|2|kg;Blitzcrank|T|M|1|k;Brand|M|M|2|z;Braum|T|M|1|p;Caitlyn|R|F|3|z;Camille|S|F|2|ms;Cho'Gath|T|M|3|x;Corki|R|X|2|z;Darius|L|F|1|cx;Diana|L|M|2|e;Dr. Mundo|T|X|3|c;Draven|R|F|1|x;Ekko|A|M|2|m;Evelynn|A|M|2|x;Ezreal|R|F|2|mz;Fiddlesticks|M|M|2|ce;Fiora|S|F|3|sc;Fizz|A|M|2|m;Galio|T|M|2|ep;Garen|L|F|2|cx;Gnar|L|F|2|e;Gragas|T|M|2|e;Graves|R|F|1|m;Gwen|S|M|3|c;Hecarim|L|F|2|ec;Heimerdinger|M|M|2|s;Hwei|M|M|2|z;Irelia|S|F|2|mc;Janna|E|M|1|pg;Jarvan IV|L|F|1|e;Jax|S|F|3|s;Jayce|L|F|1|z;Jhin|R|F|2|z;Jinx|R|F|3|zx;K'Sante|T|F|2|p;Kai'Sa|R|X|3|m;Kalista|R|F|1|m;Karma|E|M|1|gz;Kassadin|A|M|3|m;Katarina|A|M|2|x;Kayle|S|X|3|g;Kayn|A|F|2|m;Kennen|M|M|2|e;Kha'Zix|A|F|2|x;Kindred|R|F|2|m;Kog'Maw|R|X|3|z;Lee Sin|L|F|1|m;Leona|T|M|1|e;Lillia|M|M|2|c;Lissandra|M|M|2|e;Lucian|R|F|1|m;Lulu|E|M|2|pg;Lux|M|M|2|zk;Malphite|T|M|2|e;Maokai|T|M|2|e;Master Yi|S|F|3|x;Mel|M|M|2|z;Milio|E|M|2|pg;Miss Fortune|R|F|2|z;Mordekaiser|L|M|2|c;Morgana|M|M|1|kp;Nami|E|M|1|gk;Nasus|L|F|3|cs;Nautilus|T|M|1|ek;Nidalee|A|M|1|m;Nilah|S|F|2|m;Nocturne|A|F|2|e;Norra|M|M|2|;Nunu e Willump|T|M|1|e;Olaf|L|F|1|c;Orianna|M|M|2|e;Ornn|T|M|3|e;Pantheon|L|F|1|e;Poppy|T|F|1|p;Pyke|A|F|1|kx;Rakan|E|M|1|eg;Rammus|T|M|1|e;Rek'Sai|L|F|1|m;Rell|T|M|1|e;Renekton|L|F|1|c;Rengar|A|F|2|x;Riven|S|F|2|m;Rumble|M|M|1|;Ryze|M|M|3|;Samira|R|F|2|cx;Senna|R|F|3|gz;Seraphine|E|M|3|gz;Sett|L|F|1|e;Shen|T|X|2|p;Shyvana|L|X|3|;Singed|T|M|2|s;Sion|T|F|3|es;Sivir|R|F|3|;Skarner|T|F|2|ke;Smolder|R|F|3|m;Sona|E|M|3|g;Soraka|E|M|2|g;Swain|M|M|2|ck;Sylas|A|M|2|c;Syndra|M|M|3|z;Taliyah|M|M|2|z;Talon|A|F|1|m;Teemo|M|M|2|s;Thresh|T|M|1|kp;Tristana|R|F|3|ms;Tryndamere|S|F|3|s;Twisted Fate|M|M|2|k;Twitch|R|F|3|x;Urgot|L|F|2|x;Varus|R|X|2|zk;Vayne|R|F|3|ms;Veigar|M|M|3|k;Vel'Koz|M|M|2|z;Vex|M|M|2|e;Vi|L|F|1|e;Viego|S|F|2|x;Viktor|M|M|3|z;Vladimir|M|M|3|c;Volibear|L|X|1|ec;Warwick|L|X|1|c;Wukong|L|F|2|e;Xayah|R|F|2|p;Xin Zhao|L|F|1|e;Yasuo|S|F|2|m;Yone|S|X|3|e;Yunara|R|X|3|;Yuumi|E|M|3|g;Zed|A|F|2|m;Zeri|R|F|3|m;Ziggs|M|M|2|zs;Zilean|E|M|2|p;Zoe|M|M|2|zk;Zyra|M|M|1|zk`;
  const nz = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, "e").replace(/[^a-z0-9]+/g, " ").trim();
  const DB = {}; BASE_CH.split(";").forEach(x => { const [n, c, d, f, m] = x.split("|"); DB[nz(n)] = { n, c, d, f: +f, m } }); DB.nunu = DB["nunu e willump"]; const CAMP = BASE_CH.split(";").map(x => x.split("|")[0]);
  const NOVOS = {};   // campeões achados na base da Riot nesta visita
  const champ = (c, n) => { const k = nz(n); return k ? DB[k] || (c && c.wr && c.wr.ch && c.wr.ch[k]) || NOVOS[k] || null : null };
  const CL = {
    T: ["Tanque", "segurar a linha de frente e abrir as lutas", { dmg: .74, k: .75, a: 1.3, d: 1.05, sof: 1.25, cura: 1 }], L: ["Lutador", "brigar de perto, causando dano e aguentando dano", { sof: 1.1, cura: 1.1 }],
    S: ["Duelista", "ganhar o um contra um e pressionar a lane", { dmg: 1.05, k: 1.1, a: .85, cura: 1.1 }], A: ["Assassino", "eliminar rápido os alvos frágeis", { dmg: .95, k: 1.2, a: .95, d: 1.05, sof: .75, cura: .6 }],
    M: ["Mago", "causar dano de longe e controlar a luta", { dmg: 1.05, a: 1.05, d: .95, sof: .75, cura: .5 }], R: ["Atirador", "causar dano constante sem ser alcançado", { dmg: 1.05, k: 1.05, a: .95, d: .95, sof: .75, cura: .8 }],
    E: ["Encantador", "curar, proteger e dar controle para o time", { dmg: .85, k: .8, a: 1.25, sof: .8, cura: 1.6 }] };
  async function buscaRiot(c, n) {   // campeão que ainda não está na lista
    const k = nz(n); if (!k || champ(c, n)) return champ(c, n); try {
      const lim = u => fetch(u, { signal: AbortSignal.timeout(7000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json() }), v = (await lim("https://ddragon.leagueoflegends.com/api/versions.json"))[0], D = (await lim(`https://ddragon.leagueoflegends.com/cdn/${v}/data/pt_BR/champion.json`)).data, x = Object.values(D).find(x => nz(x.name) === k || nz(x.id) === k); if (!x) return null;
      const T = x.tags || [], cl = { Tank: "T", Fighter: "L", Assassin: "A", Mage: T.includes("Support") ? "E" : "M", Marksman: "R", Support: T.includes("Tank") ? "T" : "E" }[T[0]] || "L", I = x.info || {}; return NOVOS[k] = { n: x.name, c: cl, d: I.magic > I.attack + 2 ? "M" : I.attack > I.magic + 2 ? "F" : "X", f: 2, m: "" };
    } catch (e) { return null }
  }
  const IT = [["dmg", 5, "Dano"], ["k", 2, "Abates"], ["d", 3, "Mortes"], ["a", 4, "Assistências"], ["sof", 7, "Dano sofrido"], ["cura", 8, "Cura e escudo"], ["obj", -1, "Objetivo da função"], ["det", -1, "Detalhes"]], CH = ["dmg", "k", "d", "a", "sof", "cura", "obj", "det"], soma = p => CH.reduce((a, k) => a + p[k], 0), BASE = 6.8, ESC = 1.55, BAIXO = .75, RES = .2, MIN = 3;
  /* ---------- todas as estatísticas do jogo ----------
     Guardadas em l[10] = { chave: número }. t = tela do jogo; f = formato (n inteiro, d decimal, p porcentagem, s segundos); c = calculada pelo site */
  const MT = {
    part: ["Participação nos abates", "p", 1], cura: ["Cura e escudo", "n", 1], cc: ["Controle de grupo", "s"], drag: ["Dragões (participação)", "n"], rdrag: ["Roubos de dragão", "n"],
    dmg: ["Dano causado", "n", 1], dpm: ["Dano por minuto", "n", 1], conv: ["Dano por ouro", "d", 1], k: ["Abates", "n", 1], solo: ["Abates solo", "n"], est: ["Dano a estruturas", "n"],
    sof: ["Dano sofrido", "n", 1], pre: ["Dano antes da mitigação", "n"], mit: ["Dano mitigado", "n", 1], spm: ["Sofrido por vida", "n", 1], convs: ["Sofrido por ouro", "d", 1], alto: ["Mortes de alto valor", "n"],
    ouro: ["Ouro total", "n", 1], opm: ["Ouro por minuto", "n", 1], gk: ["Ouro de abates", "n"], gt: ["Ouro de tropas", "n"], gm: ["Ouro de monstros", "n"], ge: ["Ouro de torres", "n"],
    vis: ["Placar de visão", "n"], sp: ["Sentinelas colocadas", "n"], sd: ["Sentinelas destruídas", "n"] };
  const GP = [["equipe", "Equipe", ["part", "cura", "cc", "drag", "rdrag"]], ["dano", "Dano", ["dmg", "dpm", "conv", "solo", "est"]], ["defesa", "Defesa", ["sof", "pre", "mit", "spm", "convs", "alto"]], ["ouro", "Ouro", ["ouro", "opm", "gk", "gt", "gm", "ge"]], ["visao", "Visão", ["vis", "sp", "sd"]]], XK = Object.keys(MT).filter(k => !MT[k][2]);
  /* as 7 telas, na ordem do jogo, e o que há em cada coluna */
  const TL = ["Placar", "Geral", "Equipe", "Dano causado", "Dano sofrido", "Ouro", "Visão"], COL = [["k", "d", "a", "ouro"], ["dmg", "sof", "cura", "part", "ouro"], ["part", "cura", "cc", "drag", "rdrag"], ["dmg", "conv", "k", "solo", "est"], ["sof", "pre", "spm", "convs", "alto"], ["ouro", "gk", "gt", "gm", "ge"], ["vis", "sp", "sd"]];
  /* OBJETIVO: o que define cada função, além de dano, abates e assistências (peso próprio na nota). DETALHES: o resto, com peso pequeno.
     r = parte comum de cada função no time (Barão, Selva, Meio, Dragão, Suporte); w = peso dentro dos detalhes; OB = [métrica, peso] do objetivo. Valores PROVISÓRIOS */
  const OB = [
    { t: "pressionar a lane e derrubar torres", m: [["est", 3], ["farm", 2], ["mit", 1]] }, { t: "garantir os dragões e manter o farm da selva", m: [["drag", 3], ["farm", 1], ["vis", 1]] },
    { t: "aproveitar bem o ouro e manter o farm", m: [["conv", 2], ["farm", 2]] }, { t: "farmar, transformar ouro em dano e derrubar torres", m: [["farm", 2], ["conv", 2], ["est", 2]] }, { t: "dar visão e controle de grupo", m: [["vis", 3], ["cc", 2], ["sent", 2]] }];
  const DT = {
    est: { n: "Dano a estruturas", r: [.26, .13, .2, .33, .08], w: [2, 1, 1, 3, 0] }, cc: { n: "Controle de grupo", r: [.24, .22, .16, .08, .3], w: [1, 1, 1, 0, 2] }, vis: { n: "Placar de visão", r: [.16, .18, .17, .15, .34], w: [1, 1, 1, 1, 4] },
    sent: { n: "Sentinelas", r: [.18, .18, .19, .18, .27], w: [0, 1, 1, 0, 2] }, farm: { n: "Ouro de tropas e monstros", r: [.25, .23, .25, .25, .02], w: [2, 1, 2, 3, 0] }, mit: { n: "Dano mitigado", r: [.27, .25, .14, .14, .2], w: [1, 1, 0, 0, 1] },
    drag: { n: "Dragões", r: [.15, .32, .2, .18, .15], w: [1, 3, 1, 1, 1], q: 1 }, solo: { n: "Abates solo", r: [.35, .2, .25, .15, .05], w: [1, 0, 1, 0, 0], q: 1 }, conv: { n: "Dano por ouro", w: [1, 1, 2, 2, 0] }, alto: { n: "Mortes de alto valor", w: [1, 1, 1, 1, 1] }, rdrag: { n: "Roubo de dragão", w: [2, 2, 2, 2, 2] } };
  const OUROF = [.205, .2, .21, .235, .15], CCX = { T: 1.5, E: 1.2, M: 1.1, L: 1, S: .5, A: .5, R: .45 };
  let A = null;   // ferramentas emprestadas do pk-camp.js
  const W = { tela: "", vs: null, vf: -2, pk: 0, ev: "", so: "nota", asc: false, tv: "geral", who: "", fn: -1, per: "", pid: "", f: null, busy: "", n: 20 };
  const virg = (v, n = 1) => v == null ? "–" : v.toFixed(n).replace(".", ","), pc = v => v == null ? "–" : Math.round(v * 100 + 1e-9) + "%", mil = v => v == null ? "–" : Math.round(v).toLocaleString("pt-BR"), pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const dados = c => c.wr = c.wr && Array.isArray(c.wr.ps) ? c.wr : { ps: [] };

  /* ---------- conta da nota ---------- */
  const classe = (c, l) => l[6] || (z => z ? z.c : "")(champ(c, l[1]));   // o que a pessoa marcou vale mais que o do campeão
  const pesos = (c, i) => { const q = c && c.wr && c.wr.pe && c.wr.pe[i], p = q && { ...FN[i].p, ...q }; return p && CH.every(k => p[k] >= 0) && soma(p) > 0 ? p : FN[i].p };
  const pct = c => c === "M" || c === "R" || c === "A";
  /* o comum de cada um, pela função e pelo estilo do campeão. Dano, abates, sofrido e cura fecham 100% no time: se há dois tanques, espera-se mais dano dos outros */
  function comuns(c, p) {
    const O = p.j.map((l, i) => { const r = { ...FN[i].r }, k = classe(c, l); if (!k) return r; if (i === 4) { if (pct(k)) { r.dmg = .18; r.k = .12; r.a = .39 } else if (k === "T") { r.sof *= 1.3; r.cura *= .6 } else if (k === "E") { r.sof *= .8; r.cura *= 1.2 } return r } const m = CL[k][2]; for (const q in m) r[q] *= m[q]; return r });
    ["dmg", "k", "sof", "cura"].forEach(q => { const t = O.reduce((a, r) => a + r[q], 0); O.forEach(r => { r[q] /= t }) }); return O;
  }
  function total(p) {
    const s = q => p.j.every(l => l[q] != null) ? p.j.reduce((a, l) => a + l[q], 0) : null, P = p.pl || [], some = q => p.j.reduce((a, l) => a + (l[q] || 0), 0), k = P[0] != null ? Math.max(P[0], some(2)) : s(2), d = P[1] != null ? P[1] : s(3);
    return { k, d, dmg: s(5), sof: s(7), cura: s(8), ouro: s(9) };
  }
  /* uma estatística de uma linha, lida ou calculada */
  function met(p, i, k, T = total(p)) {
    const l = p.j[i], x = l[10] || {}, q = { dmg: 5, k: 2, sof: 7, cura: 8, ouro: 9 }[k]; if (q) return l[q]; if (!MT[k] || !MT[k][2]) return k === "sent" ? (x.sp != null && x.sd != null ? x.sp + x.sd : null) : k === "farm" ? (x.gt != null && x.gm != null ? x.gt + x.gm : null) : x[k] ?? null;
    if (k === "part") return T.k && l[2] != null && l[4] != null ? (l[2] + l[4]) / T.k : null; if (k === "dpm") return p.t && l[5] != null ? l[5] / p.t * 60 : null; if (k === "opm") return p.t && l[9] != null ? l[9] / p.t * 60 : null;
    if (k === "conv" || k === "convs") { const t = k === "conv" ? T.dmg : T.sof, v = l[k === "conv" ? 5 : 7]; return t && T.ouro && v != null && l[9] ? v / t / (l[9] / T.ouro) : null } if (k === "mit") return x.pre != null && l[7] != null ? Math.max(0, x.pre - l[7]) : null; return l[7] != null && l[3] != null ? l[7] / (l[3] + 1) : null;   // spm: dividido pelas vidas usadas (mortes + 1), como no jogo
  }
  const fm = (k, v) => v == null ? "–" : { p: pc, d: v => virg(v), s: v => Math.round(v) + "s", n: v => v < 10 && v % 1 ? virg(v) : mil(v) }[(MT[k] || [0, "n"])[1]](v);
  function detalhes(c, p, i, R, T) {
    const cl = classe(c, p.j[i]), L = []; Object.entries(DT).forEach(([k, D]) => {
      const w = D.w[i]; if (!w) return; const v = met(p, i, k, T); if (v == null) return; const poe = (m, q) => L.push({ k, v, m, w, q: Math.max(-2, Math.min(2, q)) });
      if (k === "conv") { const g = R[i].dmg / OUROF[i]; return poe(g, (v - g) / .35) } if (k === "alto") return poe(.4, -(v - .4) / .8); if (k === "rdrag") { if (v > 0) poe(0, 1.8); return }
      const V = p.j.map((_, z) => met(p, z, k, T)); if (V.some(x => x == null)) return; const t = V.reduce((a, b) => a + b, 0); if (!t) return;
      const e = D.r.map((x, z) => { const q = classe(c, p.j[z]); return x * (k === "cc" ? CCX[q] || 1 : k === "mit" && q && z < 4 ? CL[q][2].sof || 1 : 1) }), m = e[i] / e.reduce((a, b) => a + b, 0) * t; poe(m, D.q ? (v - m) / (Math.sqrt(m) + .6) : (v - m) / (m * .5 + t * .03));
    });
    const junta = X => { const S = X.reduce((a, x) => a + x.w, 0); return { L: X.map(x => ({ ...x, p: x.w / S })), q: X.reduce((a, x) => a + x.w * x.q, 0) / S } }, ob = OB[i].m.map(([k, w]) => { const y = L.find(x => x.k === k); return y ? { ...y, w } : null }).filter(Boolean), pr = OB[i].m[0][0], de = L.filter(x => !OB[i].m.some(y => y[0] === x.k));
    return { obj: ob.some(x => x.k === pr) && ob.length > 1 ? junta(ob) : null, det: de.length > 1 ? junta(de) : null };
  }
  function nota(c, p, i) {
    const l = p.j[i]; if (!l || l[2] == null || l[3] == null || l[4] == null) return null; const T = total(p); if (T.k == null || T.d == null) return null;
    const RR = comuns(c, p), r = RR[i], cl = classe(c, l), w0 = pesos(c, i), w = { ...w0 }, rit = (T.k + T.d) / 2, temD = l[5] != null && T.dmg > 0; if (cl === "T" && i !== 4) { const x = w.dmg * .5; w.dmg -= x; w.d += x / 2; w.a += x / 2 } if (!temD) w.dmg = 0;
    /* suporte: o de linha de frente é medido pelo que segura, o encantador pelo que cura; o de dano, por nenhum dos dois */
    if (i === 4 && cl) { if (pct(cl)) w.sof = w.cura = 0; else if (cl === "T") { w.sof += w.cura; w.cura = 0 } else if (cl === "E") { w.cura += w.sof; w.sof = 0 } }
    if (!(l[7] != null && T.sof > 0)) w.sof = 0; if (!(l[8] != null && T.cura > 0)) w.cura = 0;
    const dt = detalhes(c, p, i, RR, T); ["obj", "det"].forEach(k => { if (!dt[k]) w[k] = 0 });
    const S = soma(w); if (!S) return null;
    /* desvio: quanto é normal variar numa partida. Pouca luta = número pouco confiável = pesa menos */
    const dv = m => Math.sqrt(Math.max(m, .3)) * 1.05 + .55, lim = q => Math.max(-2, Math.min(2.3, q)), I = [];
    const poe = (k, v, m, q) => { if (w[k] > 0) I.push({ k, v, m, q: lim(q), c: w[k] / S * ESC * lim(q), w: w[k] / S }) };
    if (temD) poe("dmg", l[5] / T.dmg, r.dmg, (l[5] / T.dmg - r.dmg) / (r.dmg * .22 + .012));
    poe("k", l[2], r.k * T.k, (l[2] - r.k * T.k) / dv(r.k * T.k)); poe("d", l[3], r.d * rit, -(l[3] - r.d * rit) / dv(r.d * rit)); poe("a", l[4], r.a * T.k, (l[4] - r.a * T.k) / dv(r.a * T.k));
    if (w.sof) { const f = r.sof, v = l[7] / T.sof; poe("sof", v, f, (v - f) / (f * .25 + .02)) } if (w.cura) { const v = l[8] / T.cura; poe("cura", v, r.cura, (v - r.cura) / (r.cura * .4 + .03)) } ["obj", "det"].forEach(k => { if (w[k]) { poe(k, 0, 0, dt[k].q); I[I.length - 1].L = dt[k].L } });
    const z = I.reduce((a, x) => a + x.c, 0); if (z < 0) I.forEach(x => { x.c *= BAIXO }); const res = p.w ? RES : -RES;
    return { I, res, tot: Math.max(3, Math.min(10, BASE + (z < 0 ? z * BAIXO : z) + res)), T, semD: !temD };
  }

  /* ---------- soma por jogador ---------- */
  const dia = n => { const d = new Date(Date.now() - n * 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }, PER = [["", "Tudo", 0], ["30", "Últimos 30 dias", 30], ["7", "Últimos 7 dias", 7]];
  const ordem = c => dados(c).ps.map((p, i) => [p, i]).sort((a, b) => a[0].d < b[0].d ? -1 : a[0].d > b[0].d ? 1 : (a[0].at || 0) - (b[0].at || 0) || a[1] - b[1]).map(x => x[0]);   // da mais antiga para a mais nova
  const noPer = p => { const n = +W.per; return !n || p.d >= dia(n - 1) };
  function jogos(c, id, fn = -1, todos) { const L = []; ordem(c).forEach(p => { if (!todos && !noPer(p)) return; p.j.forEach((l, i) => { if (l[0] === id && l[2] != null && (fn < 0 || fn === i)) L.push({ p, i, l, n: nota(c, p, i), T: total(p) }) }) }); return L }
  function resumo(L) {
    if (!L.length) return null; const m = f => { const V = L.map(f).filter(v => v != null && isFinite(v)); return V.length ? V.reduce((a, b) => a + b, 0) / V.length : null }, so = q => L.reduce((a, x) => a + (x.l[q] || 0), 0), N = L.map(x => x.n && x.n.tot).filter(v => v != null), mm = V => V.reduce((a, b) => a + b, 0) / V.length;
    const fn = {}; L.forEach(x => { fn[x.i] = (fn[x.i] || 0) + 1 }); const t = N.length >= 6 ? (z => mm(N.slice(-z)) - mm(N.slice(-2 * z, -z)))(Math.min(5, Math.floor(N.length / 2))) : null;
    const z = {}; IT.forEach(([k]) => { z[k] = m(x => { const y = x.n && x.n.I.find(q => q.k === k); return y ? y.q : null }) });
    const kt = L.reduce((a, x) => x.T.k != null ? [a[0] + x.l[2] + x.l[4], a[1] + x.T.k] : a, [0, 0]);
    return { n: L.length, w: L.filter(x => x.p.w).length, nota: m(x => x.n && x.n.tot), k: m(x => x.l[2]), d: m(x => x.l[3]), a: m(x => x.l[4]), dmg: m(x => x.l[5]), sof: m(x => x.l[7]), cura: m(x => x.l[8]), ouro: m(x => x.l[9]), min: m(x => x.p.t && x.l[5] != null ? x.l[5] / x.p.t * 60 : null), mt: Object.fromEntries(Object.keys(MT).map(k => [k, m(x => met(x.p, x.i, k, x.T))])), dz: (() => { const o = {}; L.forEach(x => { (x.n ? x.n.I : []).forEach(y => { if (y.L) y.L.forEach(q => { (o[q.k] = o[q.k] || []).push(q.q) }) }) }); Object.keys(o).forEach(k => { o[k] = o[k].reduce((a, b) => a + b, 0) / o[k].length }); return o })(), kda: (so(2) + so(4)) / Math.max(1, so(3)), part: kt[1] ? kt[0] / kt[1] : null, pd: m(x => x.T.dmg && x.l[5] != null ? x.l[5] / x.T.dmg : null), t, z, fn: +Object.keys(fn).sort((a, b) => fn[b] - fn[a] || a - b)[0], fns: fn };
  }
  const comR = c => c.teams.map(t => ({ id: t.id, r: resumo(jogos(c, t.id)) })).filter(x => x.r).sort((a, b) => a.r.fn - b.r.fn || A.tn(c, a.id).localeCompare(A.tn(c, b.id), "pt-BR"));

  /* ---------- peças ---------- */
  const E = s => esc(s), dt = d => `${d.slice(8)}/${d.slice(5, 7)}`, sinal = v => Math.abs(v) < .05 ? "0,0" : v > 0 ? "+" + virg(v) : "−" + virg(Math.abs(v));
  const tend = t => t == null ? "" : Math.abs(t) < .5 ? `<span class="wr-t">estável</span>` : `<span class="wr-t ${t > 0 ? "up" : "dn"}">${A.ico(t > 0 ? "cima" : "baixo")}${t > 0 ? "subindo" : "caindo"} (${sinal(t)})</span>`;
  const chip = (v, ref) => { const h = A.chipN(v); return v == null ? `<span class="cpk-nt" title="Faltam números para dar nota">–</span>` : ref ? h.replace("<span", `<button data-wr="nota:${ref}" title="Ver como a nota foi formada" aria-label="Nota ${virg(v)}: ver como foi formada"`).replace("</span>", "</button>") : h };
  const perHTML = () => `<div class="cpk-chips wr-per" role="group" aria-label="Período">${PER.map(([k, n]) => `<button data-wr="per:${k}" aria-pressed="${W.per === k}">${n}</button>`).join("")}</div>`;
  const vazio = (c, t) => `<section class="cpk-card wr-v"><h5>${t}</h5><p class="muted">${A.ro ? "Assim que o grupo lançar partidas, elas aparecem aqui." : "Lance a primeira ranqueada com os prints do fim da partida ou à mão."}</p>${A.ro ? "" : `<button class="btn" data-wr="nova">Lançar partida</button>`}</section>`;

  /* ---------- Equipe ---------- */
  const VS = [["", "Geral"], ["est", "Estatísticas"], ["rec", "Recordes"], ["fun", "Funções"]];
  /* colunas da tabela: [chave, título completo, curto, valor, texto] */
  const TC = [["nota", "Nota", "Nota", r => r.nota], ["n", "Partidas", "Part.", r => r.n, r => r.n], ["wr", "Vitórias", "Vit.", r => r.w / r.n, r => pc(r.w / r.n)], ["kda", "KDA", "KDA", r => r.kda, r => virg(r.kda)], ["kma", "Abates / mortes / assist.", "K / M / A", r => r.k + r.a, r => `${virg(r.k)} / ${virg(r.d)} / ${virg(r.a)}`], ["part", "Participação", "Particip.", r => r.part, r => pc(r.part)], ["pd", "Dano do time", "% dano", r => r.pd, r => pc(r.pd)], ["obj", "Objetivo da função", "Objetivo", r => r.z.obj, r => r.z.obj == null ? "–" : `<span class="wr-oj ${r.z.obj > .35 ? "up" : r.z.obj < -.35 ? "dn" : ""}">${r.z.obj > .35 ? "Acima" : r.z.obj < -.35 ? "Abaixo" : "No comum"}</span>`]];
  /* posição pela nota média, sem exceção; no empate, quem jogou mais */
  function ranking(c) { return comR(c).sort((a, b) => (b.r.nota ?? -1) - (a.r.nota ?? -1) || b.r.n - a.r.n).map((x, i) => ({ ...x, ps: x.r.nota == null ? 0 : i + 1 })) }
  function geral(c, R) {
    const C = TC.filter(x => R.some(y => x[3](y.r) != null)), so = C.find(x => x[0] === W.so) || C[0], alt = so[0] !== "nota" || W.asc, L = alt ? R.slice().sort((a, b) => { const x = so[3](a.r), y = so[3](b.r); return x == null || y == null ? (x == null) - (y == null) : (W.asc ? x - y : y - x) || a.ps - b.ps }) : R, F = R.filter(x => x.r.n < MIN).length;
    return `<div class="cpk-scr"><table class="cpk-lb wide wr-tb" style="--c:${C.length}"><thead><tr><th class="r">#</th><th class="l">Jogador</th>${C.map(x => `<th class="c-${x[0]}" aria-sort="${so === x ? (W.asc ? "ascending" : "descending") : "none"}"><button data-wr="so:${x[0]}" title="Ordenar por ${x[1].toLowerCase()}"><span>${x[2]}</span>${so === x ? A.ico(W.asc ? "cima" : "baixo") : ""}</button></th>`).join("")}</tr></thead><tbody>${L.map((x, i) => `<tr class="${!alt && x.ps && x.ps < 4 ? "t" + x.ps : ""}"><td class="r"><span>${alt ? i + 1 : x.ps || "–"}</span></td><th class="l" scope="row"><button data-wr="quem:${x.id}">${A.av(c, x.id)}<span>${E(A.tn(c, x.id))}<small>${Object.keys(x.r.fns).length > 1 ? `${FN[x.r.fn].n} e mais ${Object.keys(x.r.fns).length - 1}` : FN[x.r.fn].n}</small></span></button></th>${C.map(y => `<td class="${so === y ? "on" : ""}">${y[0] === "nota" ? `${chip(x.r.nota)}${x.r.t != null && Math.abs(x.r.t) >= .5 ? `<i class="wr-st ${x.r.t > 0 ? "up" : "dn"}" title="${x.r.t > 0 ? "Subindo" : "Caindo"} nas últimas partidas">${A.ico(x.r.t > 0 ? "cima" : "baixo")}</i>` : ""}` : y[3](x.r) == null ? "–" : y[4](x.r)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${alt ? `<div class="cpk-ordf"><span>Ordenado por ${so[1].toLowerCase()}, ${W.asc ? "do menor para o maior" : "do maior para o menor"}</span><button data-wr="so:">Voltar para a nota</button></div>` : ""}</section>
      <p class="muted cpk-leg">A posição é pela nota média. A nota compara cada um com o comum da função que jogou (6,8), então suporte e atirador disputam em pé de igualdade.${F && F < R.length ? ` Com menos de ${MIN} partidas, a nota ainda muda bastante.` : ""} Toque no título de uma coluna para ordenar.</p>`;
  }
  /* recordes: o maior número numa partida só */
  function recordes(c) {
    const M = ordem(c).filter(noPer), R = [], q = [["nota", "Maior nota", (p, i) => { const n = nota(c, p, i); return n && n.tot }, v => virg(v)], ["k", "Mais abates"], ["a", "Mais assistências", (p, i) => p.j[i][4], mil], ["kda", "Melhor KDA", (p, i) => { const l = p.j[i]; return l[2] == null || l[3] == null || l[4] == null ? null : (l[2] + l[4]) / Math.max(1, l[3]) }, v => virg(v)], ["part", "Maior participação nos abates"], ["dmg", "Maior dano"], ["dpm", "Maior dano por minuto"], ["est", "Mais dano a estruturas"], ["solo", "Mais abates solo"], ["cura", "Maior cura e escudo"], ["mit", "Mais dano mitigado"], ["cc", "Mais controle de grupo"], ["drag", "Mais dragões"], ["rdrag", "Mais roubos de dragão"], ["vis", "Maior placar de visão"], ["sd", "Mais sentinelas destruídas"], ["opm", "Mais ouro por minuto"]];
    q.forEach(([k, n, f, g]) => { let b = null; M.forEach(p => { const T = total(p); p.j.forEach((l, i) => { if (!l[0] || !c.teams.some(t => t.id === l[0])) return; const v = f ? f(p, i) : met(p, i, k, T); if (v == null || !(v > 0)) return; if (!b || v > b.v + 1e-9) b = { v, p, i, e: new Set() }; else if (Math.abs(v - b.v) < 1e-9 && l[0] !== b.p.j[b.i][0]) b.e.add(l[0]) }) }); if (b) R.push({ n, v: g ? g(b.v) : fm(k, b.v), id: b.p.j[b.i][0], p: b.p, i: b.i, e: b.e.size }) }); return R;
  }
  function recHTML(c) {
    const P = ordem(c).filter(noPer), R = recordes(c), T = []; let s = 0, mx = null, a = null; P.forEach(p => { if (p.w) { if (!s) a = p; s++; if (!mx || s > mx.v) mx = { v: s, a, b: p } } else s = 0 });
    const td = (n, f, g, men) => { let b = null; P.forEach(p => { const v = f(p); if (v != null && (!b || (men ? v < b.v : v > b.v))) b = { v, p } }); if (b) T.push([n, g(b.v), b.p]) }; td("Mais abates do time", p => total(p).k, mil); td("Maior dano do time", p => total(p).dmg, mil); td("Vitória mais rápida", p => p.w && p.t ? p.t : null, tp, 1); td("Partida mais longa", p => p.t || null, tp);
    return `<div class="cpk-in"><h5>Numa partida só</h5><ul class="cpk-rec">${R.map(r => `<li>${A.av(c, r.id, "m")}<div><small>${r.n}</small><button data-wr="quem:${r.id}">${E(A.tn(c, r.id))}</button><small><button class="cpk-ln" data-wr="ver:${r.p.id}">${dt(r.p.d)}</button>, ${FN[r.i].n}${r.p.j[r.i][1] ? `, ${E(r.p.j[r.i][1])}` : ""}${r.e ? `, mais ${r.e} com a mesma marca` : ""}</small></div><b>${r.v}</b></li>`).join("")}</ul>${T.length ? `<h5>Do time</h5><ul class="cpk-rec wr-rt">${T.map(([n, v, p]) => `<li><div><small>${n}</small><small><button class="cpk-ln" data-wr="ver:${p.id}">${dt(p.d)}</button></small></div><b>${v}</b></li>`).join("")}${mx && mx.v > 1 ? `<li><div><small>Maior sequência de vitórias</small><small>${mx.a.d === mx.b.d ? dt(mx.b.d) : `${dt(mx.a.d)} a ${dt(mx.b.d)}`}</small></div><b>${mx.v} seguidas</b></li>` : ""}</ul>` : ""}</div></section>`;
  }
  const tp = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  function funHTML(c, L) {
    return `<div class="cpk-in"><p class="muted cpk-leg">Nota média de cada um por função e, embaixo, em quantas partidas. Com menos de ${MIN}, ainda diz pouco.</p><div class="cpk-scr"><table class="wr-m"><thead><tr><th></th>${FN.map(f => `<th>${f.l}</th>`).join("")}</tr></thead><tbody>${L.map(x => `<tr><th>${E(A.tn(c, x.id))}</th>${FN.map((f, i) => { const r = resumo(jogos(c, x.id, i)); return `<td>${r ? `${chip(r.nota)}<small>${r.n}</small>` : ""}</td>` }).join("")}</tr>`).join("")}</tbody></table></div><ul class="wr-ob">${FN.map((f, i) => `<li><b>${f.n}</b><span>${f.o}</span><small>Objetivo na nota: ${OB[i].t}.</small></li>`).join("")}</ul></div></section>`;
  }
  function estHTML(c, L, P) {
    const w = P.filter(p => p.w).length, m = f => { const X = P.map(f).filter(v => v != null); return X.length ? X.reduce((a, b) => a + b, 0) / X.length : null }, li = (v, n) => v == null ? "" : `<div><b>${v}</b><small>${n}</small></div>`, k = m(p => total(p).k), d = m(p => total(p).d), g = m(p => total(p).dmg), t = m(p => p.t || null);
    return `<div class="cpk-in"><div class="wr-kpi">${li(P.length, P.length === 1 ? "partida" : "partidas")}${li(`${w} × ${P.length - w}`, "vitórias × derrotas")}${li(pc(w / P.length), "aproveitamento")}${li(k == null ? null : `${virg(k)} × ${virg(d)}`, "abates por partida")}${li(g == null ? null : mil(g), "dano do time por partida")}${li(t == null ? null : tp(Math.round(t)), "duração média")}</div></div></section>${destaques(c, L)}${ondeMelhorar(c)}`;
  }
  function equipe(c) {
    if (W.tela && dados(c).ps.length) return W.tela === "vs" ? vsHTML(c) : fotoHTML(c); if (W.who) return jogador(c); if (!dados(c).ps.length) return vazio(c, "Nenhuma partida ainda"); const P = ordem(c).filter(noPer), R = P.length ? ranking(c) : [], v = VS.some(x => x[0] === W.ev) ? W.ev : "";
    return `<section class="cpk-card cpk-tabc wr-in"><div class="cpk-bar"><div class="cpk-view" role="group" aria-label="O que ver">${VS.map(([k, n]) => `<button data-wr="ev:${k}" aria-pressed="${v === k}">${n}</button>`).join("")}</div><div class="cpk-dr"><label class="cpk-per"><span class="cpk-sr">Período</span><select data-wr-per>${PER.map(([k, n]) => `<option value="${k}" ${W.per === k ? "selected" : ""}>${n}</option>`).join("")}</select></label></div></div>${!P.length ? `<p class="muted cpk-empty">Nenhuma partida neste período.</p></section>` : v === "est" ? estHTML(c, R, P) : v === "rec" ? recHTML(c) : v === "fun" ? funHTML(c, R) : geral(c, R)}
      ${v ? "" : `<div class="cpk-tools">${R.length > 1 ? `<button class="btn sm" data-wr="tela:vs">${A.ico("versus")} Comparar</button>` : ""}<button class="btn ghost sm" data-wr="tela:foto">${A.ico("baixar")} Baixar foto</button><button class="btn ghost sm" data-cpk="share">${A.ico("enviar")} Compartilhar</button><button class="btn ghost sm" data-cpk="xlsx">${A.ico("tabela")} Planilha</button></div>`}`;
  }
  /* ---------- escolher estatísticas (foto da tabela e comparação), guardado neste aparelho ---------- */
  const frente = v => v == null ? "–" : v > .35 ? "Acima" : v < -.35 ? "Abaixo" : "No comum";
  /* [chave, nome, valor, texto, grupo, sentido]. sentido: 1 mais é melhor, -1 menos é melhor, 0 não disputa (depende da função ou do estilo) */
  const EC = [["fun", "Função", r => r.fn, r => FN[r.fn].n, "Principais", 0], ["n", "Partidas", r => r.n, r => r.n, "Principais", 0], ["wr", "Vitórias", r => r.w / r.n, r => pc(r.w / r.n), "Principais", 1], ["kma", "K / M / A", r => r.k + r.a, r => `${virg(r.k)} / ${virg(r.d)} / ${virg(r.a)}`, "Principais", 0], ["k", "Abates", r => r.k, r => virg(r.k), "Principais", 1], ["d", "Mortes", r => r.d, r => virg(r.d), "Principais", -1], ["a", "Assistências", r => r.a, r => virg(r.a), "Principais", 1], ["kda", "KDA", r => r.kda, r => virg(r.kda), "Principais", 1], ["part", "Participação", r => r.part, r => pc(r.part), "Principais", 1], ["pd", "% do dano", r => r.pd, r => pc(r.pd), "Principais", 1], ["obj", "Objetivo", r => r.z.obj, r => frente(r.z.obj), "Principais", 1],
    ...GP.flatMap(g => g[2].filter(k => k !== "part").map(k => [k, MT[k][0], r => r.mt[k], r => fm(k, r.mt[k]), g[1], k === "alto" ? -1 : ["sof", "pre", "spm", "convs"].includes(k) ? 0 : 1]))];
  const NOTA = ["nota", "Nota", r => r.nota, r => virg(r.nota), "Principais", 1], SEM = { foto: ["nota"], vs: ["nota", "fun", "kma"] };
  const PAD = { foto: ["fun", "n", "wr", "kma", "kda", "part", "pd"], vs: ["n", "wr", "k", "d", "a", "kda", "part", "pd", "cura", "cc", "drag", "dmg", "dpm", "conv", "solo", "est", "mit", "alto", "opm", "gt", "vis", "sp", "sd"] };
  const cols = (w, L) => EC.filter(x => !SEM[w].includes(x[0]) && L.some(y => x[2](y) != null));
  function esco(w, c, v) { const K = `pk-camp-wr-${w}:${c.id}`; try { if (v === null) localStorage.removeItem(K); else if (v) { localStorage.setItem(K, JSON.stringify(v)); return v } } catch (e) { if (v) return v } let o = null; try { o = JSON.parse(localStorage.getItem(K) || "null") } catch (e) { } return o && Array.isArray(o.c) ? o : { c: PAD[w].slice(), o: "nota" } }
  function painel(c, w, C) {
    const o = esco(w, c), B = (k, n, on, off) => `<button data-wr="col:${w}|${k}" role="checkbox" aria-checked="${on}" ${off ? "disabled" : ""}><i></i>${n}</button>`;
    return `<div class="cpk-pick wr-pk">${["Principais", ...GP.map(g => g[1])].map(g => { const L = C.filter(x => x[4] === g); return L.length ? `<fieldset><legend>${g}</legend><div class="cpk-opt">${g === "Principais" ? B("nota", "Nota", true, true) : ""}${L.map(x => B(x[0], x[1], o.c.includes(x[0]))).join("")}</div></fieldset>` : "" }).join("")}<div class="cpk-pf0"><button class="btn ghost sm" data-wr="col:${w}|+">Marcar todas</button><button class="btn ghost sm" data-wr="col:${w}|*">Voltar ao padrão</button></div></div>`;
  }
  const subTopo = (t, x = "") => `<div class="cpk-sub"><button class="cpk-back" data-wr="tela:">${A.ico("volta")}<span>${W.who ? "Voltar" : "Tabela"}</span></button><h4>${t}</h4><div>${x}</div></div>`;
  /* ---------- foto da tabela ---------- */
  const escF = (c, R) => { const o = esco("foto", c), L = [NOTA, ...cols("foto", R.map(x => x.r))], C = L.slice(1).filter(x => o.c.includes(x[0])).concat([NOTA]); return { C, L, k: C.find(x => x[0] === o.o && x[0] !== "fun") || NOTA } };
  function fotoHTML(c) {
    const R = ranking(c); if (!R.length) return `${subTopo("Foto da tabela")}${perHTML()}<p class="muted cpk-empty">Nenhuma partida neste período.</p>`; const F = escF(c, R);
    return `${subTopo("Foto da tabela")}${perHTML()}<section class="cpk-card"><h5>O que vai aparecer</h5>${painel(c, "foto", F.L.slice(1))}
      <label class="cpk-f cpk-short"><span>Ordenar por</span><select data-wr-fo>${[NOTA, ...F.C.filter(x => x[0] !== "nota" && x[0] !== "fun")].map(x => `<option value="${x[0]}" ${F.k === x ? "selected" : ""}>${x[1]}</option>`).join("")}</select></label>${F.C.length > 11 ? `<p class="muted cpk-leg">Com ${F.C.length} colunas a foto fica bem larga, e as letras ficam pequenas no celular.</p>` : ""}
      <div class="cpk-tools"><button class="btn" data-cpk="foto">${A.ico("baixar")} Baixar foto da tabela</button></div></section>`;
  }
  const foto = c => {
    const R = ranking(c), F = escF(c, R), v = F.k[2], s = F.k[5] < 0 ? -1 : 1, T = F.k === NOTA ? R : R.slice().sort((a, b) => { const x = v(a.r), y = v(b.r); return x == null || y == null ? (x == null) - (y == null) : (y - x) * s || a.ps - b.ps });
    return [{ title: W.per ? PER.find(p => p[0] === W.per)[1] : "", nr: T.slice(0, 3).some(x => v(x.r) == null) ? 1 : 0, head: ["#", "Jogador", ...F.C.map(x => x[1])], ids: T.map(x => x.id), rows: T.map((x, i) => [v(x.r) == null ? "–" : i + 1, A.tn(c, x.id), ...F.C.map(y => y[2](x.r) == null ? "–" : String(y[3](x.r)))]), big: F.C.indexOf(F.k) + 2 }];
  };
  /* ---------- comparar dois jogadores ----------
     Na mesma função, todas as médias disputam. Em funções diferentes, os números crus não são comparáveis: disputa só o que já é medido contra o comum da função de cada um. */
  function vsDados(c) {
    const T = ranking(c), X = id => T.find(x => x.id === id); let [a, b] = W.vs || []; if (T.length < 2) return null; if (!X(a)) a = T[0].id; if (!X(b) || b === a) b = T.find(x => x.id !== a).id; W.vs = [a, b];
    const fa = X(a).r.fns, fb = X(b).r.fns, CM = Object.keys(fa).filter(k => fb[k]).map(Number).sort((x, y) => Math.min(fa[y], fb[y]) - Math.min(fa[x], fb[x]) || x - y), fn = W.vf === -1 ? -1 : CM.includes(W.vf) ? W.vf : CM.length ? CM[0] : -1, ig = fn >= 0;
    const La = jogos(c, a, fn), Lb = jogos(c, b, fn), A1 = resumo(La), B1 = resumo(Lb), o = esco("vs", c); let wa = 0, wb = 0;
    const lin = (n, x, z, ta, tb, sen, conta) => { const f = !conta || !sen || x == null || z == null || String(ta) === String(tb) ? 0 : (x > z ? 1 : -1) * sen, m = Math.max(Math.abs(x || 0), Math.abs(z || 0)) || 1; if (f > 0) wa++; if (f < 0) wb++; return { n, low: sen < 0, a: String(ta), b: String(tb), f, pa: Math.max(0, x || 0) / m, pb: Math.max(0, z || 0) / m } };
    const G = [], q = v => Math.max(0, Math.min(1, .5 + v / 3)), nm = { d: "Sobrevivência", sof: "Linha de frente", obj: "Objetivo da função" }, EX = IT.filter(([k]) => A1.z[k] != null && B1.z[k] != null);
    if (!ig) G.push(["Frente ao comum da função de cada um", [lin("Nota", A1.nota, B1.nota, virg(A1.nota), virg(B1.nota), 1, 1), ...EX.map(([k, , n]) => { const x = lin(nm[k] || n, A1.z[k], B1.z[k], frente(A1.z[k]), frente(B1.z[k]), 1, 1); x.pa = q(A1.z[k]); x.pb = q(B1.z[k]); return x })]]);
    const C = cols("vs", [A1, B1]).filter(x => o.c.includes(x[0]) && !(x[0] === "obj" && !ig)); ["Principais", ...GP.map(g => g[1])].forEach(g => { const L = C.filter(x => x[4] === g).map(x => lin(x[1], x[2](A1), x[2](B1), x[3](A1), x[3](B1), x[5], ig || x[0] === "wr")); if (g === "Principais" && ig) L.unshift(lin("Nota", A1.nota, B1.nota, virg(A1.nota), virg(B1.nota), 1, 1)); if (L.length) G.push([g === "Principais" ? ig ? `Médias de ${FN[fn].n}` : "Médias por partida" : g, L]) });
    const N = EX.length, L = N > 2 ? [A1, B1].map(r => EX.map(([k, , n], i) => ({ n: { d: "Sobreviv.", a: "Assist.", sof: "Frente", cura: "Cura", obj: "Objetivo" }[k] || n, a: -Math.PI / 2 + i * 2 * Math.PI / N, r: Math.max(.04, q(r.z[k])), t: frente(r.z[k]).toLowerCase() }))) : null;
    const J = La.concat(fn < 0 ? [] : jogos(c, a)).map(x => x.p).filter((p, i, Z) => Z.indexOf(p) === i && p.j.some(l => l[0] === b)), jw = J.filter(p => p.w).length, sub = r => `${ig ? FN[fn].n : FN[r.fn].n}, ${pl(r.n, "partida", "partidas")}`;
    return { D: { a, b, wa, wb, G, roda: !!L }, L, CM, fn, ig, fa, fb, A1, B1, dir: J.length ? `Juntos: ${pl(jw, "vitória", "vitórias")} em ${pl(J.length, "partida", "partidas")}` : "", sa: `${sub(A1)}, nota ${virg(A1.nota)}`, sb: `${sub(B1)}, nota ${virg(B1.nota)}` };
  }
  function vsHTML(c) {
    const Z = vsDados(c); if (!Z) return `${subTopo("Comparativo")}${perHTML()}<p class="muted cpk-empty">A comparação precisa de dois jogadores com partidas neste período.</p>`; const { D } = Z, T = ranking(c), na = E(A.tn(c, D.a)), nb = E(A.tn(c, D.b));
    const sel = (v, k, l) => `<select data-wr-vs="${k}" aria-label="${l}">${T.map(x => `<option value="${x.id}" ${x.id === v ? "selected" : ""}>${E(A.tn(c, x.id))}</option>`).join("")}</select>`, lin = y => `<div class="cpk-vr ${y.f > 0 ? "wa" : y.f < 0 ? "wb" : ""}"><b>${E(y.a)}</b><span>${y.n}${y.low ? "<small>menos é melhor</small>" : ""}</span><b>${E(y.b)}</b><i><u style="width:${(y.pa * 100).toFixed(1)}%"></u></i><i><u style="width:${(y.pb * 100).toFixed(1)}%"></u></i></div>`;
    const S1 = D.G.map(([t, L]) => `<section class="cpk-card cpk-vsl"><h5>${t}</h5>${L.map(lin).join("")}</section>`), roda = Z.L ? `<section class="cpk-card"><h5>Roda de desempenho</h5>${A.radar(c, [D.a, D.b], Z.L, "Cada item é medido contra o comum da função. O meio do caminho até a borda é o comum; mais para fora, melhor.")}</section>` : "", X = [roda, ...S1].filter(Boolean), met1 = X.filter((_, i) => i % 2 === 0), met2 = X.filter((_, i) => i % 2);
    return `${subTopo("Comparativo")}${perHTML()}
      <section class="cpk-card cpk-duel"><div class="s0">${A.av(c, D.a, "g")}${sel(D.a, 0, "Primeiro jogador")}<small>${Z.sa}</small></div><div class="cpk-sc0" aria-label="${D.wa} a ${D.wb} em estatísticas vencidas"><b class="${D.wa > D.wb ? "m" : ""}">${D.wa}</b><i>×</i><b class="${D.wb > D.wa ? "m" : ""}">${D.wb}</b><small>estatísticas vencidas</small></div><div class="s1">${A.av(c, D.b, "g")}${sel(D.b, 1, "Segundo jogador")}<small>${Z.sb}</small></div>${Z.dir ? `<p class="cpk-dir">${Z.dir}</p>` : ""}</section>
      ${Z.CM.length ? `<div class="cpk-chips" role="group" aria-label="Função comparada">${Z.CM.map(i => `<button data-wr="vf:${i}" aria-pressed="${Z.fn === i}">${FN[i].n} (${Z.fa[i]} e ${Z.fb[i]})</button>`).join("")}<button data-wr="vf:-1" aria-pressed="${Z.fn < 0}">Todas as funções</button></div>` : ""}
      <p class="muted cpk-leg">${Z.ig ? `Só as partidas em que os dois jogaram de ${FN[Z.fn].n}, então os números são comparados direto.` : `${Z.CM.length ? "Somando todas as funções" : `${na} e ${nb} não jogaram na mesma função`}: conta no placar só o que é medido contra o comum da função de cada um, e as vitórias. As outras médias aparecem sem disputar.`}${Math.min(Z.A1.n, Z.B1.n) < MIN ? ` Com menos de ${MIN} partidas de um dos lados, ainda diz pouco.` : ""}</p>
      <div class="cpk-tools"><button class="btn ghost sm" data-wr="vpk" aria-expanded="${!!W.pk}">${A.ico("filtro")} Estatísticas</button><button class="btn sm" data-wr="vfoto">${A.ico("baixar")} Baixar foto</button></div>
      ${W.pk ? `<section class="cpk-card">${painel(c, "vs", cols("vs", [Z.A1, Z.B1]))}<small class="muted">O que você marcar aqui vale para a tela e para a foto.</small></section>` : ""}<div class="cpk-duo wr-vs"><div>${met1.join("")}</div><div>${met2.join("")}</div></div>`;
  }
  /* o time em vitórias e derrotas: o que muda de uma para outra */
  function ondeMelhorar(c) {
    const P = ordem(c).filter(noPer), V = P.filter(p => p.w), D = P.filter(p => !p.w); if (V.length < 3 || D.length < 3) return ""; const m = (L, f) => { const X = L.map(f).filter(v => v != null); return X.length ? X.reduce((a, b) => a + b, 0) / X.length : null };
    const Q = [["Abates do time", p => total(p).k, v => virg(v)], ["Mortes do time", p => total(p).d, v => virg(v)], ["Dano do time", p => total(p).dmg, mil]].map(([n, f, g]) => [n, m(V, f), m(D, f), g]).filter(x => x[1] != null && x[2] != null);
    return Q.length ? `<section class="cpk-card"><h5>O time quando ganha e quando perde</h5><table class="cpk-st wr-vd"><thead><tr><th>Por partida</th><th>Vitórias</th><th>Derrotas</th></tr></thead><tbody>${Q.map(([n, a, b, g]) => `<tr><th>${n}</th><td>${g(a)}</td><td>${g(b)}</td></tr>`).join("")}</tbody></table></section>` : "";
  }

  /* ---------- página do jogador ---------- */
  function leitura(r, fn) {   // frases curtas: o que está acima e abaixo do comum da função
    const T = { dmg: ["causa mais dano que o comum", "causa menos dano que o comum"], k: ["pega mais abates", "pega menos abates"], d: ["morre pouco", "morre mais do que o comum"], a: ["participa bem das jogadas do time", "aparece pouco nos abates do time"], sof: ["segura bem a linha de frente", "segura pouco a linha de frente"], cura: ["cura e protege bem o time", "cura e protege pouco"], obj: [`cumpre bem o objetivo da função: ${OB[fn].t}`, `pode melhorar no objetivo da função: ${OB[fn].t}`], det: ["", ""] }, w = FN[fn].p, L = IT.map(([k]) => [k, r.z[k]]).filter(x => x[1] != null && w[x[0]] >= 9), b = L.filter(x => x[1] >= .35).sort((a, z) => z[1] * w[z[0]] - a[1] * w[a[0]]), m = L.filter(x => x[1] <= -.35).sort((a, z) => a[1] * w[a[0]] - z[1] * w[z[0]]);
    if (r.n < MIN) return `Com ${pl(r.n, "partida", "partidas")} ainda é cedo para tirar conclusão.`; const J = (L, i) => L.slice(0, 2).map(x => T[x[0]][i]).join(" e ");
    return [b.length ? `Ponto forte: ${J(b, 0)}.` : "", m.length ? `Para melhorar primeiro: ${J(m, 1)}.` : "", !b.length && !m.length ? "Está dentro do comum da função em tudo." : ""].filter(Boolean).join(" ");
  }
  function barras(r, fn) {
    const v = { dmg: r.pd == null ? "–" : `${pc(r.pd)} do dano do time`, k: `${virg(r.k)} por partida`, d: `${virg(r.d)} por partida`, a: `${virg(r.a)} por partida`, sof: `${mil(r.sof)} por partida`, cura: `${mil(r.cura)} por partida`, obj: fn < 0 ? "o que cada função precisa entregar" : OB[fn].t, det: "outras estatísticas" };
    return `<ul class="wr-b">${IT.filter(([k]) => r.z[k] != null).map(([k, , n]) => { const q = Math.max(-1, Math.min(1, r.z[k] / 1.5)), nm = Math.abs(r.z[k]) < .35 ? "no comum" : r.z[k] > 0 ? "melhor que o comum" : "abaixo do comum"; return `<li><div><b>${n}</b><span>${v[k]}</span></div><i role="img" aria-label="${n}: ${nm}"><u class="${q < 0 ? "ng" : ""}" style="${q < 0 ? "right" : "left"}:50%;transform:scaleX(${Math.abs(q)});transform-origin:${q < 0 ? "right" : "left"}"></u></i><small>${nm}</small></li>` }).join("")}</ul><p class="muted cpk-leg">A linha do meio é o comum ${fn < 0 ? "das funções que jogou" : `de ${FN[fn].n}`}. Em mortes, para a direita é morrer menos.${r.z.sof != null ? " Em dano sofrido, é segurar mais a linha de frente." : ""}</p>`;
  }
  function evolucao(L) {
    const N = L.filter(x => x.n).slice(-30); if (N.length < 3) return `<p class="muted cpk-leg">O gráfico aparece com 3 partidas ou mais.</p>`;
    const X = i => 34 + i * (560 / (N.length - 1)), NT = N.map(x => x.n.tot), lo = Math.max(3, Math.min(5, Math.floor(Math.min(...NT, BASE) - .25))), hi = Math.min(10, Math.max(lo + 3, Math.ceil(Math.max(...NT, BASE) + .25))), Y = v => 14 + (hi - v) / (hi - lo) * 150, mv = N.map((_, i) => { const z = N.slice(Math.max(0, i - 4), i + 1); return z.reduce((a, x) => a + x.n.tot, 0) / z.length });
    return `<svg class="wr-ev" viewBox="0 0 610 200" role="img" aria-label="Nota nas últimas ${N.length} partidas: começou em ${virg(N[0].n.tot)} e a mais nova foi ${virg(N[N.length - 1].n.tot)}">${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(v => `<line x1="34" x2="594" y1="${Y(v)}" y2="${Y(v)}" class="g"/><text x="26" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join("")}<line x1="34" x2="594" y1="${Y(BASE)}" y2="${Y(BASE)}" class="c"/><polyline points="${mv.map((v, i) => `${X(i)},${Y(v)}`).join(" ")}"/>${N.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.n.tot)}" r="4.5" class="${x.p.w ? "v" : "d"}"><title>${dt(x.p.d)}, ${FN[x.i].n}: nota ${virg(x.n.tot)}, ${x.p.w ? "vitória" : "derrota"}</title></circle>`).join("")}<text x="34" y="194">${dt(N[0].p.d)}</text><text x="594" y="194" text-anchor="end">${dt(N[N.length - 1].p.d)}</text></svg>
      <p class="muted cpk-leg wr-lg"><span><i class="v"></i>vitória</span><span><i class="d"></i>derrota</span><span><i class="m"></i>média das últimas 5</span><span><i class="c"></i>comum da função</span></p>`;
  }
  function jogador(c) {
    const id = W.who, all = resumo(jogos(c, id)), Q = comR(c); if (!all) { return `<div class="cpk-sub"><button class="cpk-back" data-wr="quem:">${A.ico("volta")}<span>Tabela</span></button><h4>${E(A.tn(c, id))}</h4><div></div></div>${perHTML()}<p class="muted cpk-empty">Nenhuma partida neste período.</p>` }
    const fs = Object.keys(all.fns).map(Number), fn = fs.includes(W.fn) ? W.fn : fs.length === 1 ? fs[0] : -1, L = jogos(c, id, fn), r = resumo(L), ch = {}; L.forEach(x => { const k = x.l[1] || "Sem campeão anotado"; (ch[k] = ch[k] || []).push(x) });
    const C = Object.entries(ch).map(([k, l]) => [k, resumo(l)]).sort((a, b) => b[1].n - a[1].n || (b[1].nota || 0) - (a[1].nota || 0)), li = (n, v) => `<div><b>${v}</b><small>${n}</small></div>`;
    return `<div class="cpk-sub"><button class="cpk-back" data-wr="quem:">${A.ico("volta")}<span>Tabela</span></button><h4>Desempenho</h4><div>${Q.length > 1 ? `<button class="btn sm" data-wr="vsde:${id}">${A.ico("versus")} Comparar</button>` : ""}</div></div>${perHTML()}
      <section class="cpk-card wr-pf"><header>${A.av(c, id, "g")}<div><select data-wr-quem aria-label="Escolher jogador">${Q.map(x => `<option value="${x.id}" ${x.id === id ? "selected" : ""}>${E(A.tn(c, x.id))}</option>`).join("")}</select><small>${pl(r.n, "partida", "partidas")}, ${r.w} × ${r.n - r.w}</small></div><span class="wr-n">${chip(r.nota)}${tend(r.t)}</span></header>
      ${fs.length > 1 ? `<div class="cpk-chips" role="group" aria-label="Função"><button data-wr="fn:-1" aria-pressed="${fn < 0}">Todas</button>${fs.sort().map(i => `<button data-wr="fn:${i}" aria-pressed="${fn === i}">${FN[i].n} (${all.fns[i]})</button>`).join("")}</div>` : ""}
      <p class="wr-le">${leitura(r, fn < 0 ? r.fn : fn)}</p>${fn >= 0 ? `<p class="muted cpk-leg"><b>${FN[fn].n}:</b> ${FN[fn].o}</p>` : ""}</section>
      <div class="cpk-duo"><section class="cpk-card"><h5>Comparado com a função</h5>${barras(r, fn)}</section>
      <section class="cpk-card"><h5>Médias por partida</h5><div class="wr-kp">${li("abates", virg(r.k))}${li("mortes", virg(r.d))}${li("assistências", virg(r.a))}${li("KDA", virg(r.kda))}${li("participação nos abates", pc(r.part))}${li("dano causado", mil(r.dmg))}${r.sof == null ? "" : li("dano sofrido", mil(r.sof))}${r.cura == null ? "" : li("cura e escudo", mil(r.cura))}${r.ouro == null ? "" : li("ouro", mil(r.ouro))}${r.min == null ? "" : li("dano por minuto", mil(r.min))}</div></section></div>
      ${metricas(r)}
      <section class="cpk-card"><h5>Evolução</h5>${evolucao(L)}</section>
      <section class="cpk-card"><h5>Campeões</h5><div class="cpk-scr"><table class="cpk-st wr-ch"><thead><tr><th>Campeão</th><th>Jogos</th><th>Vitórias</th><th>KDA</th><th>Nota</th></tr></thead><tbody>${C.slice(0, 12).map(([k, x]) => `<tr><th>${E(k)}</th><td>${x.n}</td><td>${pc(x.w / x.n)}</td><td>${virg(x.kda)}</td><td>${chip(x.nota)}</td></tr>`).join("")}</tbody></table></div></section>
      <section class="cpk-card"><h5>Últimas partidas</h5><div class="wr-ps">${L.slice(-10).reverse().map(x => `<div><button class="wr-pb" data-wr="ver:${x.p.id}"><i class="${x.p.w ? "v" : "d"}">${x.p.w ? "V" : "D"}</i><span><b>${E(x.l[1] || FN[x.i].n)}</b><small>${dt(x.p.d)}, ${FN[x.i].n}, ${x.l[2]}/${x.l[3]}/${x.l[4]}</small></span></button>${chip(x.n && x.n.tot, `${x.p.id}:${x.i}`)}</div>`).join("")}</div></section>`;
  }

  /* ---------- Partidas ---------- */
  const placar = p => { const T = total(p); return T.k != null && T.d != null ? `${T.k} × ${T.d}` : "" };
  function partidas(c) {
    if (W.pid) { const p = dados(c).ps.find(x => x.id === W.pid); if (p) return partida(c, p); W.pid = "" } const L = ordem(c).reverse(); if (!L.length) return vazio(c, "Nenhuma partida ainda"); let u = "";
    return `<div class="wr-ps lg">${L.slice(0, W.n).map(p => { const h = p.d !== u ? `<h4 class="cpk-h2">${new Date(p.d + "T12:00").toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" })}</h4>` : ""; u = p.d; return `${h}<button class="wr-pb" data-wr="ver:${p.id}"><i class="${p.w ? "v" : "d"}">${p.w ? "V" : "D"}</i><span><b>${p.w ? "Vitória" : "Derrota"}${placar(p) ? ` ${placar(p)}` : ""}</b><small>${p.j.map((l, i) => l[0] ? `${E(A.tn(c, l[0]))} (${FN[i].l})` : "").filter(Boolean).join(", ")}</small></span>${A.ico("seta")}</button>` }).join("")}</div>${L.length > W.n ? `<button class="btn ghost sm" data-wr="mais">Ver mais ${Math.min(20, L.length - W.n)}</button>` : ""}`;
  }
  function partida(c, p) {
    const T = total(p), G = GP.filter(g => g[2].some(k => p.j.some((l, i) => (MT[k][2] ? k !== "part" && k !== "dmg" && k !== "ouro" && k !== "opm" && k !== "dpm" : 1) && met(p, i, k, T) != null))), tv = G.some(g => g[0] === W.tv) ? W.tv : "geral", X = [], N = p.j.map((_, i) => nota(c, p, i)), falta = T.k == null || T.d == null ? "Sem nota: faltam os abates e as mortes dos cinco, ou o placar de abates." : T.dmg == null ? "O dano não entrou na nota porque falta o de alguém do time." : "";
    return `<div class="cpk-sub"><button class="cpk-back" data-wr="ver:">${A.ico("volta")}<span>Partidas</span></button><h4>${dt(p.d)}</h4><div></div></div>
      <section class="cpk-card"><header class="wr-ph"><i class="wr-rs ${p.w ? "v" : "d"}">${p.w ? "Vitória" : "Derrota"}</i><b>${placar(p)}</b>${p.t ? `<small class="muted">${Math.floor(p.t / 60)}:${String(p.t % 60).padStart(2, "0")}</small>` : ""}</header>${G.length ? `<div class="cpk-chips wr-tv" role="group" aria-label="Tela">${[["geral", "Geral"], ...G].map(g => `<button data-wr="tv:${g[0]}" aria-pressed="${tv === g[0]}">${g[1]}</button>`).join("")}</div>` : ""}${tv !== "geral" ? tela(c, p, G.find(g => g[0] === tv), T) : ""}<div class="cpk-scr"${tv === "geral" ? "" : " hidden"}><table class="cpk-gm wr-g${X.length ? " lg" : ""}"><thead><tr><th>Jogador</th><th>Nota</th><th title="Abates, mortes e assistências">K/M/A</th><th>Particip.</th><th>Dano</th><th>% do dano</th>${X.map(x => `<th>${x[1]}</th>`).join("")}</tr></thead><tbody>${p.j.map((l, i) => `<tr class="${l[0] ? "" : "fora"}"><th><b>${l[0] ? E(A.tn(c, l[0])) : "Fora do grupo"}</b><small>${FN[i].n}${l[1] ? `, ${E(l[1])}` : ""}${classe(c, l) ? ` (${CL[classe(c, l)][0].toLowerCase()})` : ""}</small></th><td>${l[0] ? chip(N[i] && N[i].tot, `${p.id}:${i}`) : ""}</td><td>${l[2] ?? "–"}/${l[3] ?? "–"}/${l[4] ?? "–"}</td><td>${T.k && l[2] != null && l[4] != null ? pc((l[2] + l[4]) / T.k) : "–"}</td><td>${mil(l[5])}</td><td>${T.dmg && l[5] != null ? pc(l[5] / T.dmg) : "–"}</td>${X.map(x => `<td>${mil(l[x[0]])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      ${!A.ro && faltam(p).length ? `<p class="cpk-warn">Falta${faltam(p).length > 1 ? "m" : ""} ${lista(faltam(p).map(i => TL[i]))}. Toque em Corrigir ou completar e mande só ${faltam(p).length > 1 ? "esses prints" : "esse print"}.</p>` : ""}${tv !== "geral" ? "" : `<p class="muted cpk-leg">${falta || "Toque na nota para ver de onde ela saiu."}</p>`}${A.ro ? "" : `<div class="cpk-acts"><button class="btn ghost sm" data-wr="edita:${p.id}">${faltam(p).length ? "Corrigir ou completar" : "Corrigir"}</button><button class="btn ghost sm cpk-del" data-wr="apaga:${p.id}">Apagar</button></div>`}</section>${analiseHTML(c, p)}`;
  }
  /* uma tela de estatísticas da partida; em destaque, o maior do time em cada coluna */
  function tela(c, p, g, T) {
    const K = g[2].filter(k => p.j.some((_, i) => met(p, i, k, T) != null)), mx = Object.fromEntries(K.map(k => [k, Math.max(...p.j.map((_, i) => met(p, i, k, T) ?? -1))]));
    return `<div class="cpk-scr"><table class="cpk-gm wr-g wr-tl" style="min-width:${150 + K.length * 92}px"><thead><tr><th>Jogador</th>${K.map(k => `<th>${MT[k][0]}</th>`).join("")}</tr></thead><tbody>${p.j.map((l, i) => `<tr class="${l[0] ? "" : "fora"}"><th><b>${l[0] ? E(A.tn(c, l[0])) : "Fora do grupo"}</b><small>${FN[i].n}</small></th>${K.map(k => { const v = met(p, i, k, T); return `<td>${v != null && v > 0 && v === mx[k] ? `<b class="mx">${fm(k, v)}</b>` : fm(k, v)}</td>` }).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  /* médias de tudo, por jogador */
  const DE = { sp: "sent", sd: "sent", gt: "farm", gm: "farm" };
  function metricas(r) {
    const G = GP.map(g => [g[1], g[2].filter(k => r.mt[k] != null)]).filter(g => g[1].some(k => !MT[k][2])); if (!G.length) return "";
    return `<section class="cpk-card"><h5>Todas as métricas</h5><p class="muted cpk-leg">Médias por partida. A seta compara com o comum da função, quando existe referência.</p><div class="wr-mt">${G.map(([n, K]) => `<div><h6>${n}</h6>${K.map(k => { const z = r.dz[DE[k] || k]; return `<p><span>${MT[k][0]}</span><b class="${z == null || Math.abs(z) < .5 ? "" : z > 0 ? "up" : "dn"}">${z == null || Math.abs(z) < .5 ? "" : A.ico(z > 0 ? "cima" : "baixo")}${fm(k, r.mt[k])}</b></p>` }).join("")}</div>`).join("")}</div></section>`;
  }
  /* quem mais se destaca em cada métrica, na média */
  function destaques(c, L) {
    const Q = [["dpm", "Mais dano por minuto"], ["conv", "Mais dano com o ouro que tem"], ["est", "Mais dano a estruturas"], ["solo", "Mais abates solo"], ["part", "Mais presente nos abates"], ["cc", "Mais controle de grupo"], ["drag", "Mais presente nos dragões"], ["mit", "Mais dano mitigado"], ["cura", "Mais cura e escudo"], ["vis", "Melhor visão"], ["sp", "Mais sentinelas colocadas"], ["sd", "Mais sentinelas destruídas"], ["gt", "Melhor farm de tropas"], ["opm", "Mais ouro por minuto"]]; if (!L.some(x => XK.some(k => x.r.mt[k] != null))) return "";
    const M = Math.max(...L.map(x => x.r.n)), J = L.filter(x => x.r.n >= Math.min(MIN, M)), O = Q.map(([k, n]) => { const b = J.filter(x => x.r.mt[k] != null).sort((a, z) => z.r.mt[k] - a.r.mt[k])[0]; return b && b.r.mt[k] > 0 ? [n, b, k] : null }).filter(Boolean);
    return `<section class="cpk-card"><h5>Destaques do grupo</h5><p class="muted cpk-leg">Maior média por partida em cada métrica${M >= MIN ? `, entre quem tem ${MIN} partidas ou mais` : ""}. Cada função puxa para um lado, então é para conhecer o time, não para comparar.</p><div class="wr-ds">${O.map(([n, b, k]) => `<button data-wr="quem:${b.id}">${A.av(c, b.id)}<span><small>${n}</small><b>${E(A.tn(c, b.id))}</b></span><em>${fm(k, b.r.mt[k])}</em></button>`).join("")}</div></section>`;
  }
  /* ---------- leitura da partida: números + estilo de cada campeão ---------- */
  const lista = L => L.length > 1 ? `${L.slice(0, -1).join(", ")} e ${L[L.length - 1]}` : L[0] || "", LONGA = 22 * 60, CURTA = 14 * 60;
  function analise(c, p) {
    const T = total(p), C = p.j.map(l => champ(c, l[1])), t = p.t, tm = [], sab = C.filter(Boolean).length, J = [];
    if (sab === 5) {
      if (T.dmg) { let mg = 0; C.forEach((x, i) => { mg += p.j[i][5] * (x.d === "M" ? 1 : x.d === "X" ? .5 : 0) }); const q = mg / T.dmg; if (q > .72 || q < .28) tm.push(`O dano veio quase todo ${q > .5 ? "mágico" : "físico"} (${pc(q > .5 ? q : 1 - q)}): o rival consegue se defender com um tipo só de item. Vale misturar.`); else tm.push(`O dano ficou ${q > .6 ? "mais mágico, mas com parte física" : q < .4 ? "mais físico, mas com parte mágica" : "bem dividido"}: físico ${pc(1 - q)}, mágico ${pc(q)}.`) }
      const f = C.filter(x => x.c === "T"), e = C.filter(x => /[ek]/.test(x.m)); if (!f.length) tm.push("Não havia tanque: sem linha de frente, os de trás ficam mais expostos."); if (!e.length) tm.push("Ninguém tinha boa iniciação, então as lutas dependiam do erro do rival."); else tm.push(`Quem podia começar a luta: ${lista(e.map(x => x.n))}.`);
      const fim = C.filter(x => x.f === 3), ini = C.filter(x => x.f === 1); if (t >= LONGA && fim.length) tm.push(`A partida foi longa, o que ajuda ${lista(fim.map(x => x.n))}.`); if (t && t <= CURTA && ini.length) tm.push(`A partida acabou cedo, no melhor momento de ${lista(ini.map(x => x.n))}.`);
    }
    p.j.forEach((l, i) => {
      if (!l[0]) return; const n = nota(c, p, i), x = C[i], k = classe(c, l); if (!n) return; const o = [], q = z => n.I.find(y => y.k === z), Z = n.I.filter(y => y.w >= .09 && !y.L).sort((a, b) => b.c - a.c), b = Z[0], m = Z[Z.length - 1];
      const F = { dmg: y => `causou ${pc(y.v)} do dano do time, e o esperado era ${pc(y.m)}`, k: y => `fez ${pl(y.v, "abate", "abates")}, e o esperado era ${virg(y.m)}`, d: y => `morreu ${pl(y.v, "vez", "vezes")}, e o esperado neste ritmo era ${virg(y.m)}`, a: y => `deu ${pl(y.v, "assistência", "assistências")}, e o esperado era ${virg(y.m)}`, sof: y => `segurou ${pc(y.v)} do dano recebido pelo time, e o esperado era ${pc(y.m)}`, cura: y => `fez ${pc(y.v)} da cura e escudo do time, e o esperado era ${pc(y.m)}` };
      if (k) o.push(`${CL[k][0]}: o papel é ${CL[k][1]}.`); if (b && b.q > .45) o.push(`Foi bem porque ${F[b.k](b)}.`); if (m && m !== b && m.q < -.45) o.push(`Pesou contra: ${F[m.k](m)}.`); if ((!b || b.q <= .45) && (!m || m.q >= -.45)) o.push("Ficou perto do esperado em tudo.");
      const ob = q("obj"); if (ob) { const M = ob.L.slice().sort((a, b) => b.p * b.q - a.p * a.q), nm = y => DT[y.k].n.toLowerCase(), b1 = M[0], m1 = M[M.length - 1]; o.push(`Objetivo da função (${OB[i].t}): ${ob.q > .45 ? "cumpriu bem" : ob.q < -.45 ? "ficou abaixo" : "dentro do comum"}${ob.q > .45 ? `, com destaque em ${nm(b1)}` : ob.q < -.45 ? `, principalmente em ${nm(m1)}` : ""}.`) }
      const d = q("d"); if (x && d && d.q < -.6) o.push(/m/.test(x.m) ? `${x.n} tem como escapar: vale guardar essa habilidade para sair, e não para entrar.` : x.c === "T" || x.c === "L" ? "Morrer faz parte de quem entra primeiro, mas só compensa quando o time vem junto." : `${x.n} não tem fuga: precisa ficar atrás da linha de frente.`);
      if (x && x.f === 3 && t && t <= CURTA) o.push(`${x.n} cresce no fim, e a partida acabou antes disso.`); else if (x && x.f === 1 && t >= LONGA && !p.w) o.push(`${x.n} é mais forte no começo: em partida longa vai perdendo espaço.`);
      J.push([i, o.join(" ")]);
    });
    return { tm, J, sab };
  }
  function analiseHTML(c, p) {
    const R = analise(c, p); if (!R.J.length) return ""; const fal = 5 - R.sab;
    return `<section class="cpk-card"><h5>Leitura da partida</h5><p class="muted cpk-leg">Feita com os números e o estilo de cada campeão. É um ponto de partida para a conversa, não um veredito.</p>${R.tm.length ? `<p class="wr-le">${R.tm.map(E).join(" ")}</p>` : ""}${fal ? `<p class="muted cpk-leg">${fal === 1 ? "Falta 1 campeão" : `Faltam ${fal} campeões`} para a leitura do time. ${A.ro ? "" : "Toque em Corrigir para preencher."}</p>` : ""}
      <ul class="wr-an">${R.J.map(([i, x]) => { const l = p.j[i]; return `<li>${A.av(c, l[0])}<div><b>${E(A.tn(c, l[0]))}</b><small>${FN[i].n}${l[1] ? `, ${E(l[1])}` : ""}</small><p>${E(x)}</p></div></li>` }).join("")}</ul></section>`;
  }
  function explica(c, pid, i) {
    const p = dados(c).ps.find(x => x.id === pid), n = p && nota(c, p, +i); if (!n) return; const l = p.j[i], c1 = v => `<b class="${Math.abs(v) < .05 ? "" : v > 0 ? "up" : "dn"}">${sinal(v)}</b>`;
    const tx = { dmg: x => `${pc(x.v)} do dano do time (comum: ${pc(x.m)})`, k: x => `${x.v} de ${n.T.k} do time (comum: ${virg(x.m)})`, d: x => `${x.v} (comum neste ritmo: ${virg(x.m)})`, a: x => `${x.v} em ${n.T.k} abates do time (comum: ${virg(x.m)})`, sof: x => `${pc(x.v)} do que o time sofreu (comum: ${pc(x.m)})`, cura: x => `${pc(x.v)} da cura e escudo do time (comum: ${pc(x.m)})`, obj: x => `${OB[i].t[0].toUpperCase()}${OB[i].t.slice(1)}.<span class="wr-dt">${x.L.slice().sort((a, b) => b.p * b.q - a.p * a.q).map(y => `<span class="${Math.abs(y.q) < .35 ? "" : y.q > 0 ? "up" : "dn"}">${DT[y.k].n}: ${y.k === "conv" ? virg(y.v) : y.v < 10 ? Math.round(y.v) : mil(y.v)}${y.k === "rdrag" ? "" : ` (comum: ${y.k === "conv" || y.m < 10 ? virg(y.m) : mil(y.m)})`}</span>`).join("")}</span>`, det: x => `<details class="wr-dt"><summary>Ver ${pl(x.L.length, "detalhe", "detalhes")}</summary>${x.L.slice().sort((a, b) => b.p * b.q - a.p * a.q).map(y => `<span class="${Math.abs(y.q) < .35 ? "" : y.q > 0 ? "up" : "dn"}">${DT[y.k].n}: ${y.k === "conv" ? virg(y.v) : y.v < 10 ? Math.round(y.v) : mil(y.v)}${y.k === "rdrag" ? "" : ` (comum: ${y.k === "conv" || y.m < 10 ? virg(y.m) : mil(y.m)})`}</span>`).join("")}</details>` };
    A.dlg(`Nota de ${A.tn(c, l[0])}`, `<div class="cpk-ntt">${A.chipN(n.tot)}<p>${FN[i].n}${l[1] ? `, ${E(l[1])}` : ""}. Uma partida comum da função vale ${virg(BASE)}; cada item soma ou tira.</p></div><ul class="wr-x">${n.I.map(x => `<li><span><b>${IT.find(y => y[0] === x.k)[2]} <em>peso ${Math.round(x.w * 100)}%</em></b><small>${tx[x.k](x)}</small></span>${c1(x.c)}</li>`).join("")}<li><span><b>Resultado</b><small>${p.w ? "Vitória" : "Derrota"}</small></span>${c1(n.res)}</li></ul>${classe(c, l) ? `<p class="muted cpk-leg">${CL[classe(c, l)][0]}: o esperado já leva em conta o estilo do campeão e os outros quatro do time.</p>` : ""}`);
  }

  /* ---------- Lançar ---------- */
  const estOpt = (c, l) => { const x = champ(c, l[1]); return `<option value="">Automático${x ? ` (${CL[x.c][0].toLowerCase()})` : ""}</option>${Object.keys(CL).map(k => `<option value="${k}" ${l[6] === k ? "selected" : ""}>${CL[k][0]}</option>`).join("")}` };
  const novo = () => ({ id: "", d: dia(0), w: null, pl: [null, null], j: FN.map(() => ["", "", null, null, null, null, "", null, null, null, null]), av: [] });
  function lancar(c) {
    const f = W.f = W.f && W.f.cid === c.id ? W.f : { ...novo(), cid: c.id }, S1 = q => f.j.reduce((a, l) => a + (l[q] || 0), 0), opt = (l, i) => `<option value="">Fora do grupo</option>${c.teams.map(t => `<option value="${t.id}" ${l[0] === t.id ? "selected" : ""}>${E(t.n)}</option>`).join("")}`;
    return `${f.id ? `<div class="cpk-sub"><button class="cpk-back" data-wr="cancela">${A.ico("volta")}<span>Cancelar</span></button><h4>Corrigir partida</h4><div></div></div>` : ""}
      <section class="cpk-card wr-up"><h5>Ler dos prints</h5><p class="muted cpk-leg">Mande de uma vez os prints da mesma partida, em qualquer ordem: o placar e as telas de Estatísticas. O placar e a tela Geral já dão a nota; as outras completam as métricas.</p>${W.busy ? `<p class="wr-bz" role="status">${E(W.busy)}</p>` : `<label class="btn ghost cpk-up">${A.ico("mais")} ${f.tl ? "Adicionar prints" : "Escolher prints"}<input type="file" accept="image/*" multiple data-wr-file class="cpk-sr"></label>`}${f.tl ? `<ol class="wr-tls" aria-label="Telas lidas">${TL.map((n, i) => { const t = f.tl.find(x => x.q === i); return `<li class="${t ? "ok" : f.fal && f.fal.includes(i) ? "falta" : ""}">${t && t.im ? `<img src="${t.im}" alt="">` : "<i></i>"}<span>${i + 1}. ${n}</span></li>` }).join("")}</ol>` : ""}${f.nl && f.nl.length ? `<div class="wr-nl"><b>Não reconhecidos</b><ol class="wr-tls">${f.nl.map(x => `<li class="no">${x.im ? `<img src="${x.im}" alt="Print não reconhecido">` : "<i></i>"}</li>`).join("")}</ol>${W.busy ? "" : `<button class="btn ghost sm" data-wr="denovo">Tentar de novo</button>`}</div>` : ""}</section>
      ${f.av.length ? `<div class="${f.ruim || !f.nk ? "cpk-warn" : "wr-ok"} wr-av">${f.av.map(E).join("<br>")}</div>` : ""}
      <section class="cpk-card"><div class="wr-fh"><label class="cpk-f"><span>Data</span><input type="date" data-wr-d value="${f.d}" max="${dia(0)}"></label><div class="cpk-f"><span>Resultado</span><div class="cpk-chips"><button data-wr="res:1" aria-pressed="${f.w === 1}">Vitória</button><button data-wr="res:0" aria-pressed="${f.w === 0}">Derrota</button></div></div>
        <div class="cpk-f"><span>Placar de abates (opcional)</span><div class="wr-pl"><input class="cpk-n" inputmode="numeric" data-wr-pl="0" value="${f.pl[0] ?? ""}" placeholder="${S1(2) || "nós"}" aria-label="Abates do nosso time"><i>×</i><input class="cpk-n" inputmode="numeric" data-wr-pl="1" value="${f.pl[1] ?? ""}" placeholder="${S1(3) || "eles"}" aria-label="Abates do time deles"></div></div></div>
      <p class="muted cpk-leg">Com os cinco preenchidos o placar sai sozinho. Faltou alguém de fora do grupo? Coloque o placar, que já dá nota. O dano só entra com o dos cinco.</p>
      <datalist id="wr-camp">${CAMP.map(x => `<option value="${E(x)}">`).join("")}</datalist>
      <div class="wr-f">${f.j.map((l, i) => `<fieldset><legend>${FN[i].n}</legend><select data-wr-j="${i}:0" aria-label="Quem jogou de ${FN[i].n}">${opt(l, i)}</select><div class="wr-cp">${f.th && f.th[i] ? `<img src="${f.th[i]}" alt="Retrato lido do print">` : ""}<input data-wr-j="${i}:1" list="wr-camp" value="${E(l[1])}" placeholder="Campeão" maxlength="24" autocomplete="off" aria-label="Campeão de ${FN[i].n}"></div>${f.au && f.au[i] && l[1] ? `<small class="wr-au">Reconhecido pelo retrato</small>` : f.th && f.th[i] && !l[1] ? `<small class="wr-au n">Quem é? Diga uma vez e o site reconhece nas próximas.</small>` : ""}
        <div class="wr-nu">${[[2, "Abates"], [3, "Mortes"], [4, "Assist."], [5, "Dano"]].map(([q, n]) => `<label><span>${n}</span><input class="cpk-n" inputmode="numeric" data-wr-j="${i}:${q}" value="${l[q] ?? ""}"></label>`).join("")}</div>
        <details><summary>Outras estatísticas (opcional)</summary><div class="wr-nu tr">${[[7, "Sofrido"], [8, "Cura/escudo"], [9, "Ouro"]].map(([q, n]) => `<label><span>${n}</span><input class="cpk-n" inputmode="numeric" data-wr-j="${i}:${q}" value="${l[q] ?? ""}"></label>`).join("")}${XK.map(k => `<label><span>${MT[k][0]}</span><input class="cpk-n" inputmode="numeric" data-wr-x="${i}:${k}" value="${(l[10] || {})[k] ?? ""}"></label>`).join("")}</div></details>
        <label class="wr-es"><span>Estilo</span><select data-wr-es="${i}">${estOpt(c, l)}</select></label></fieldset>`).join("")}</div>
      <div class="cpk-acts"><button class="btn" data-wr="salva">${f.id ? "Salvar correção" : "Salvar partida"}</button>${f.id ? "" : `<button class="btn ghost" data-wr="limpa">Limpar</button>`}</div></section>`;
  }
  async function salva(c) {
    const f = W.f; if (f.w == null) return toast("Marque se foi vitória ou derrota."); if (!/^20\d\d-\d\d-\d\d$/.test(f.d) || f.d > dia(0)) return toast("Confira a data da partida.");
    const Q = f.j.filter(l => l[0]); if (!Q.length) return toast("Escolha pelo menos uma pessoa do grupo."); const rep = Q.map(l => l[0]).find((x, i, a) => a.indexOf(x) !== i); if (rep) return toast(`${A.tn(c, rep)} está em duas funções.`);
    const fal = Q.find(l => l[2] == null || l[3] == null || l[4] == null); if (fal) return toast(`Faltam abates, mortes ou assistências de ${A.tn(c, fal[0])}.`);
    const p = { id: f.id || A.uid(), d: f.d, w: f.w, j: f.j.map(l => l.slice(0, 11)), at: f.at || Date.now() }; if (f.t) p.t = f.t; if (f.fp && f.fp.some((x, z) => x && !p.j[z][1])) p.f = f.fp.map((x, z) => p.j[z][1] ? null : x); if (f.pl[0] != null || f.pl[1] != null) p.pl = f.pl.slice(); const T = total(p), D = [];
    if (T.k != null) { const s = f.j.reduce((a, l) => a + (l[2] || 0), 0); if (f.pl[0] != null && s > f.pl[0]) D.push(`os abates somam ${s}, mais que o placar (${f.pl[0]})`); f.j.forEach((l, i) => { if (l[2] != null && l[4] != null && l[2] + l[4] > T.k) D.push(`${l[0] ? A.tn(c, l[0]) : FN[i].n} tem mais abates e assistências (${l[2] + l[4]}) do que o time tem de abates (${T.k})`) }) }
    const ig = x => JSON.stringify([x.w, x.j.map(l => l.slice(2, 6))]); if (dados(c).ps.some(x => x.id !== p.id && x.d === p.d && ig(x) === ig(p))) D.push("já existe uma partida igual neste dia");
    if (f.fal && f.fal.length && f.tl && f.tl.length > 2) D.push(`falta${f.fal.length > 1 ? "m" : ""} ${lista(f.fal.map(i => TL[i]))}, e essas estatísticas ficam de fora`);
    if (D.length && !(await A.PERG(`Salvar mesmo assim? Confira: ${D.slice(0, 3).join("; ")}.`))) return;
    const R = dados(c), i = R.ps.findIndex(x => x.id === p.id); if (i < 0) R.ps.push(p); else R.ps[i] = p; if (f.nk) f.nk.forEach((k, z) => { const t = p.j[z][0] && c.teams.find(x => x.id === p.j[z][0]); if (t && k && quem(c, k) !== t.id && !quem(c, k)) t.al = (t.al || []).concat(k).slice(-12) }); W.f = null; W.pid = p.id; A.S.tab = "partidas"; p.j.forEach(l => { const k = nz(l[1]); if (k && !DB[k] && NOVOS[k]) (R.ch = R.ch || {})[k] = NOVOS[k] });
    let ens = 0; if (f.fp) f.fp.forEach((x, z) => { if (x && p.j[z][1]) ens += aprende(c, p.j[z][1], x) }); const at = ens ? completa(c) : 0;
    A.touch(c); A.render(); A.topo(); toast((i < 0 ? "Partida salva." : "Partida corrigida.") + (ens ? ` ${pl(ens, "retrato novo guardado", "retratos novos guardados")}.` : "") + (at ? ` Preenchi o campeão em ${pl(at, "lugar", "lugares")} de partidas antigas.` : ""));
  }
  /* ---------- retratos: o site aprende o rosto de cada campeão ----------
     Tudo no aparelho, sem IA: acha os círculos na tela, reduz cada retrato a 10x10 cores e compara com os que o grupo já nomeou (c.wr.rt).
     Skin diferente tem retrato diferente: basta nomear uma vez cada uma. */
  const TELA = [[-578, 105.5, [173, 271.5, 370, 468, 567], 33], [-646, 62, [181, 273, 366, 459, 551], 36]], FPN = 10, IGUAL = .86;   // placar e estatísticas, medidos do centro numa tela de 738 de altura
  async function retratos(file) {
    const u = URL.createObjectURL(file), im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("img")); i.src = u }).finally(() => URL.revokeObjectURL(u)), H = 738, w = Math.round(im.naturalWidth * H / im.naturalHeight); if (w < 900 || w > 2400) return null;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, w, H); const D = g.getImageData(0, 0, w, H).data;
    const ANG = Array.from({ length: 20 }, (_, i) => [Math.cos(i * .314), Math.sin(i * .314)]), cor = (x, y, lado) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= H) return 0; const k = (y * w + x) * 4, v = lado ? D[k] - D[k + 2] : D[k + 2] - D[k]; return v < 0 ? 0 : v > 90 ? 90 : v };
    const pos = (t, dx, s, dy) => [0, 1].map(l => t[2].map(y => [w / 2 + t[l] * s + dx, H / 2 + (y - H / 2) * s + dy, t[3] * s]));
    /* o aro é azul no time da esquerda e vermelho no da direita, com fundo escuro em volta */
    const pts = P => { let a = 0; P.forEach((L, l) => L.forEach(([x, y, r]) => { let n = 0; for (const [c, z] of ANG) n += cor(x + r * c, y + r * z, l) - cor(x + (r + 6) * c, y + (r + 6) * z, l); a += Math.min(40, n / ANG.length) })); return a / 10 };
    let b = { s: -1 }; for (const t of TELA) for (const s of [1, .95, .9, .85, .8, .75, .7, 1.05]) for (let dx = -140; dx <= 140; dx += 4) { const v = pts(pos(t, dx, s, 0)); if (v > b.s) b = { s: v, t, sc: s, dx, dy: 0 } }
    for (const st of [[2, 2, .02], [1, 1, .01]]) { const o = b; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const q = { t: o.t, sc: o.sc + k * st[2], dx: o.dx + i * st[0], dy: o.dy + j * st[1] }, v = pts(pos(q.t, q.dx, q.sc, q.dy)); if (v > b.s) b = { s: v, ...q } } } if (b.s < 12) return null;
    const mini = document.createElement("canvas"), mg = mini.getContext("2d", { willReadFrequently: true }), P = pos(b.t, b.dx, b.sc, b.dy);
    return { s: b.s, l: P.map(L => L.map(([x, y, r]) => { const q = r * .82; mini.width = mini.height = 40; mg.imageSmoothingQuality = "high"; mg.drawImage(cv, x - q, y - q, q * 2, q * 2, 0, 0, 40, 40); const M = mg.getImageData(0, 0, 40, 40).data; let o = ""; for (let i = 0; i < FPN * FPN; i++) { const s = [0, 0, 0]; for (let a = 0; a < 16; a++) { const k = (((i / FPN | 0) * 4 + (a >> 2)) * 40 + (i % FPN) * 4 + (a & 3)) * 4; s[0] += M[k]; s[1] += M[k + 1]; s[2] += M[k + 2] } o += String.fromCharCode(...s.map(v => Math.round(v / 16))) } const fp = btoa(o); mini.width = mini.height = 88; mg.imageSmoothingQuality = "high"; mg.drawImage(im, (x - r) * im.naturalWidth / w, (y - r) * im.naturalHeight / H, 2 * r * im.naturalWidth / w, 2 * r * im.naturalHeight / H, 0, 0, 88, 88); return { fp, th: mini.toDataURL("image/jpeg", .85) } })) };
  }
  const vC = new Map(), DENTRO = Array.from({ length: FPN * FPN }, (_, i) => i).filter(i => Math.hypot(i % FPN - 4.5, (i / FPN | 0) - 4.5) < 5);
  function vetor(fp) { let v = vC.get(fp); if (v) return v; const s = atob(fp); v = []; for (let c = 0; c < 3; c++) DENTRO.forEach(i => v.push(s.charCodeAt(i * 3 + c))); const m = v.reduce((a, b) => a + b, 0) / v.length, n = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0)) || 1; v = v.map(x => (x - m) / n); vC.set(fp, v); return v }
  const parecido = (a, b) => { const x = vetor(a), y = vetor(b); let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * y[i]; return s };
  function reconhece(c, fp) { let b = null, s2 = 0; Object.entries((c.wr || {}).rt || {}).forEach(([n, L]) => { const s = Math.max(...L.map(x => parecido(x, fp))); if (!b || s > b.s) { s2 = b ? b.s : 0; b = { n, s } } else if (s > s2) s2 = s }); return b && b.s >= IGUAL && b.s - s2 >= .03 ? b : null }
  function aprende(c, n, fp) {   // devolve 1 se guardou um retrato novo. Se o rosto estava com outro nome, vale a correção
    const R = dados(c), rt = R.rt = R.rt || {}; Object.keys(rt).forEach(k => { if (k === n) return; rt[k] = rt[k].filter(x => parecido(x, fp) < IGUAL); if (!rt[k].length) delete rt[k] });
    const L = rt[n] = rt[n] || []; if (L.some(x => parecido(x, fp) >= .95)) return 0; L.push(fp); if (L.length > 6) L.shift(); return 1;
  }
  function completa(c) { let n = 0; dados(c).ps.forEach(p => { if (!p.f) return; p.f = p.f.map((x, i) => { if (!x || p.j[i][1]) return null; const r = reconhece(c, x); if (!r) return x; p.j[i][1] = r.n; n++; return null }); if (!p.f.some(Boolean)) delete p.f }); return n }
  /* prints: a função enzola-prints (modo "wr") copia os números; aqui eles são juntados pelo nick e a pessoa confere */
  const mini = f => new Promise(ok => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const cv = document.createElement("canvas"); cv.width = 176; cv.height = Math.round(176 * im.naturalHeight / im.naturalWidth); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); ok(cv.toDataURL("image/jpeg", .7)) }; im.onerror = () => { URL.revokeObjectURL(u); ok("") }; im.src = u });
  const vazias = t => t.l.length < 10 ? 99 : t.l.reduce((a, x) => a + x.v.filter(v => v == null).length, 0);
  /* Cada print é lido DUAS vezes, por modelos diferentes. O que ficar em dúvida (tela não reconhecida, número que faltou ou que não bate) é lido uma terceira vez, sozinho.
     F = [{ f: arquivo, im: miniatura, rs: [leituras] }] */
  async function prints(c, files) {
    const I = files.filter(f => /^image\//.test(f.type)); if (!I.length || W.busy) return; if (!user || !sb) return toast("Entre na sua conta para ler prints."); if (I.length > 8) toast("São no máximo 8 prints por vez. Li os 8 primeiros.");
    const F = I.slice(0, 8).map(f => ({ f, im: "", rs: [] })), base = W.f && W.f.cid === c.id ? W.f : null; let er = "", fim = 0;
    const diz = x => { W.busy = x; if (S_ok(c)) { const e = document.querySelector(".wr-bz"); if (e) e.textContent = x; else A.render() } }; diz(`Lendo ${pl(F.length, "print", "prints")}…`);
    const jp = new Map(), dado = x => { if (!jp.has(x)) jp.set(x, A.paraIA(x.f).then(A.b64)); return jp.get(x) };
    const lote = async (L, vez, t = 0) => {
      try {
        const images = []; for (const x of L) images.push({ mime: "image/jpeg", data: await dado(x) }); let tm;
        const { data, error } = await Promise.race([sb.functions.invoke("enzola-prints", { body: { mode: "wr", images, vez } }), new Promise((_, no) => { tm = setTimeout(() => no({ code: "lento" }), 100000) })]).finally(() => clearTimeout(tm)); if (error) { let k = "falha"; try { k = (await error.context.json()).error || k } catch (e) { } throw { code: k } } if (!data || !Array.isArray(data.wr2)) throw { code: "antigo" };
        L.forEach((x, i) => { const t = data.wr2[i]; if (t && t.q >= 0 && t.l.length) x.rs.push(t) });
      } catch (e) { const k = e && e.code || "falha"; if (!t && vez !== 1 && !["antigo", "limite_dia", "sem_chave", "login"].includes(k)) { if (k === "calma" || k === "cota") await new Promise(z => setTimeout(z, 15000)); return lote(L, vez, 1) } if (!e || !e.code) console.warn(e); er = er || k }
      if (vez < 2) { fim += L.length; diz(`Lendo ${pl(F.length, "print", "prints")}, duas vezes cada: ${Math.min(99, Math.round(fim / F.length * 50))}%`) }
    };
    const pares = L => L.reduce((a, x, i) => (i % 2 ? a[a.length - 1].push(x) : a.push([x]), a), []), G = F.slice(1).concat(F.slice(0, 1)); let ret = null;   // na 2ª leitura os pares mudam
    const rt = (async () => { for (const x of F) { x.im = await mini(x.f); try { const y = await retratos(x.f); if (y && (!ret || y.s > ret.s)) ret = { ...y.l, s: y.s } } catch (e) { console.warn(e) } } })();
    await Promise.all([rt, ...pares(F).map(L => lote(L, 0)), ...pares(G).map(L => lote(L, 1))]);
    /* dúvidas: 3ª leitura, um print por vez */
    if (F.some(x => x.rs.length)) {
      const tela = x => { const q = x.rs.map(t => t.q); return q.length && q.every(y => y === q[0]) ? q[0] : -1 }, sus = preenche(c, F, ret, base), D = F.filter(x => tela(x) < 0 || Math.min(...x.rs.map(vazias)) > 0 || sus.has(tela(x)) || F.some(y => y !== x && tela(y) === tela(x))).slice(0, 5);
      if (D.length) { diz(`Conferindo de novo ${pl(D.length, "print", "prints")}…`); const e0 = er; await Promise.all(D.map(x => lote([x], 2))); er = e0 }
    }
    W.busy = ""; const leu = F.some(x => x.rs.length); if (leu) preenche(c, F, ret, base); if (S_ok(c)) A.render(); if (!leu) toast(er === "antigo" ? "O leitor de prints do servidor é o antigo. Atualize a função enzola-prints no Supabase." : er ? A.ERR[er] || "Não consegui ler agora. Tente de novo ou lance à mão." : "Não reconheci estes prints. Mande o placar e as telas de Estatísticas da partida.");
  }
  const S_ok = c => A.S.cur === c.id;
  /* as duas telas mostram os times na mesma ordem, e a ordem é a das funções: Barão, Selva, Meio, Dragão e Suporte */
  function quem(c, n) {
    const k = A.nl(n); if (!k) return ""; const T = c.teams.map(t => { const p = A.turma.find(p => A.nl(p[0]) === A.nl(t.n)); return [t.id, [t.n, ...(t.al || []), ...(p ? p.slice(1) : [])].map(A.nl).filter(Boolean)] }), e = T.find(t => t[1].includes(k)); if (e) return e[0];
    const L = T.filter(t => t[1].some(a => Math.min(a.length, k.length) >= 6 && Math.abs(a.length - k.length) <= 3 && (a.startsWith(k) || k.startsWith(a)))); return L.length === 1 ? L[0][0] : "";
  }
  /* o que mais se repete numa lista; empate = "duv" */
  function voto(L) { const q = new Map(); L.forEach(v => q.set(v, (q.get(v) || 0) + 1)); const O = [...q].sort((a, b) => b[1] - a[1]); return { v: O.length ? O[0][0] : null, L: O.map(x => x[0]), duv: O.length > 1 && O[0][1] === O[1][1], emp: O.filter(x => x[1] === O[0][1]).map(x => x[0]) } }
  const mesmoNick = (a, b) => { a = A.nl(a); b = A.nl(b); return !!a && !!b && (a === b || Math.min(a.length, b.length) >= 5 && (a.startsWith(b) || b.startsWith(a))) };
  /* duas telas são da mesma partida? Pelos dez nicks; sem eles, pelos números que se repetem ou pelo placar de abates */
  function mesma(a, b) {
    let n = 0, t = 0; a.l.forEach(x => b.l.forEach(y => { if (x.nick && y.nick && x.lado === y.lado && x.pos === y.pos) { t++; if (mesmoNick(x.nick, y.nick)) n++ } })); if (t >= 7) return n >= t - 2 || n >= 5 && !!a.ab && !!b.ab && a.ab.join() === b.ab.join();
    let i = 0, m = 0; COL[a.q].forEach((k, z) => { const w = COL[b.q].indexOf(k); if (w >= 0) a.l.forEach(x => { const y = b.l.find(y => y.lado === x.lado && y.pos === x.pos); if (y && x.v[z] != null && y.v[w] != null) { m++; if (x.v[z] === y.v[w]) i++ } }) }); if (m >= 5) return i >= m / 2; return !a.ab || !b.ab || a.ab.join() === b.ab.join();
  }
  /* linha lida no lugar errado: volta para a posição do nick */
  function alinha(L) {
    const R = [0, 1].map(l => [0, 1, 2, 3, 4].map(i => { const N = L.flatMap(t => t.l.filter(x => x.lado === l && x.pos === i && x.nick).map(x => A.nl(x.nick))); return N.length ? voto(N).v : "" })); if (new Set(R.flat()).size < 10) return;
    L.forEach(t => [0, 1].forEach(l => { const X = t.l.filter(x => x.lado === l); if (X.length !== 5 || X.filter(x => mesmoNick(x.nick, R[l][x.pos])).length >= 4) return; const P = X.map(x => R[l].findIndex(n => mesmoNick(n, x.nick))); if (P.every(p => p >= 0) && new Set(P).size === 5) X.forEach((x, i) => { x.pos = P[i] }) }));
  }
  /* junta as leituras no formulário. Devolve as telas em que algum número não fecha */
  function preenche(c, F, ret, base) {
    const av = [], dif = [], sus = new Set(), poe = (t, q) => { dif.push(t); q.forEach(x => sus.add(x)) }, telaDe = x => { const v = voto(x.rs.map(t => t.q)); return v.duv ? x.rs[x.rs.length - 1].q : v.v };
    let X = F.filter(x => x.rs.length).map(x => { const q = telaDe(x); return { q, im: x.im, f: x.f, rs: x.rs.filter(t => t.q === q).map(t => ({ ...t, l: t.l.map(y => ({ ...y })) })) } }), nl = F.filter(x => !x.rs.length).map(x => ({ im: x.im, f: x.f }));
    /* prints de partidas diferentes: fica o grupo maior */
    const viz = x => X.filter(y => mesma(x.rs[0], y.rs[0])), ref = X.slice().sort((a, b) => viz(b).length - viz(a).length)[0], ok = ref ? viz(ref) : []; let outra = X.filter(x => !ok.includes(x)); X = ok;
    /* o que já estava no formulário (prints anteriores, partida salva ou digitado) continua valendo, se for da mesma partida */
    let bs = base && (base.id || base.tl || base.j.some(l => l.slice(1).some(v => v != null && v !== ""))) ? base : null; if (bs && X.length) {
      const m = bs.tl && bs.tl.length ? mesma(X[0].rs[0], bs.tl[0].rs[0]) : (() => { let i = 0, t = 0; [0, 1].forEach(l => { let a = 0, b = 0; X.forEach(x => x.rs[0].l.filter(y => y.lado === l).forEach(y => COL[x.q].forEach((k, z) => { const q = { k: 2, d: 3, a: 4, dmg: 5, sof: 7, cura: 8, ouro: 9 }[k], v = q ? bs.j[y.pos][q] : (bs.j[y.pos][10] || {})[k]; if (v != null && y.v[z] != null) { b++; if (v === y.v[z]) a++ } }))); if (a > i || !t) { i = Math.max(a, i); t = b } }); return t < 5 || i >= t / 2 })();
      if (!m) { outra = outra.concat(X); X = [] }
    }
    if (bs && bs.ret && (!ret || bs.ret.s > ret.s)) ret = bs.ret;
    if (bs && bs.tl) bs.tl.forEach(o => { const n = X.find(x => x.q === o.q); if (n) n.rs = o.rs.concat(n.rs); else X.push(o) });
    const P = {}; X.forEach(x => { if (P[x.q]) P[x.q].rs = P[x.q].rs.concat(x.rs); else P[x.q] = { ...x } }); const T = Object.values(P).sort((a, b) => a.q - b.q), fim = f => { f.av = av; f.ruim = dif.length || nl.length || outra.length || f.fal && f.fal.length ? 1 : 0; f.nl = nl; W.f = f; return sus };   // na ordem do jogo, uma de cada
    if (outra.length) av.push(`${outra.length === 1 ? "1 print é" : `${outra.length} prints são`} de outra partida e ficou de fora.${X.length ? "" : " Salve ou limpe esta antes de lançar a outra."}`);
    if (!T.length) { const f = bs || { ...novo(), cid: c.id }; if (!outra.length) av.push("Não reconheci estes prints. Mande o placar e as telas de Estatísticas da partida."); return fim(f) }
    const f = { ...novo(), cid: c.id, d: base ? base.d : dia(0), id: bs ? bs.id : "", at: bs && bs.at, man: bs && bs.man || {}, ret }, man = f.man, TD = T.flatMap(x => x.rs); alinha(TD); f.tl = T;
    const G = {}, V = { ab: [], res: [], seg: [], eu: [] };
    T.forEach(x => x.rs.forEach(t => { if (t.ab) V.ab.push(t.ab.join("x")); if (t.res != null) V.res.push(t.res); if (t.seg) V.seg.push(t.seg); t.l.forEach(y => { if (y.eu) V.eu.push(y.lado); const g = G[y.lado * 5 + y.pos] = G[y.lado * 5 + y.pos] || { V: {}, PC: {}, nk: [], ch: [] }; if (y.nick) g.nk.push(y.nick); if (y.ch) g.ch.push(y.ch); COL[x.q].forEach((k, z) => { if (y.v[z] != null) (g.V[k] = g.V[k] || []).push(y.v[z]); if (y.pc[z] != null) (g.PC[k] = g.PC[k] || []).push(y.pc[z]) }) }) }));
    Object.values(G).forEach(g => { const v = voto(g.nk.map(n => A.nl(n))).v; g.nick = g.nk.filter(n => A.nl(n) === v)[0] || ""; g.ch = voto(g.ch).v; Object.keys(g.PC).forEach(k => { g.PC[k] = voto(g.PC[k]).v }) });
    const n = l => [0, 1, 2, 3, 4].filter(i => G[l * 5 + i] && quem(c, G[l * 5 + i].nick)).length, eu = voto(V.eu), meu = n(0) !== n(1) && Math.max(n(0), n(1)) > 1 ? (n(1) > n(0) ? 1 : 0) : eu.v != null ? eu.v : n(1) > n(0) ? 1 : 0, N = [0, 1, 2, 3, 4].map(i => G[meu * 5 + i] || { V: {}, PC: {} }), usado = new Set(), nm = (g, i) => { const t = quem(c, g.nick); return t ? A.tn(c, t) : g.nick || FN[i].n }, tem = k => T.filter(x => COL[x.q].includes(k)).map(x => x.q);
    const abv = voto(V.ab).v, ab = abv ? abv.split("x").map(Number) : null, res = voto(V.res).v, seg = voto(V.seg).v;
    /* o mesmo número aparece em várias leituras: vale o que mais se repete; no empate, o que fecha com a porcentagem ao lado dele */
    N.forEach(g => { g.x = {}; g.E = {}; Object.entries(g.V).forEach(([k, L]) => { const v = voto(L); g.x[k] = v.v; if (v.duv) g.E[k] = v.emp }) });
    N.forEach((g, i) => Object.entries(g.E).forEach(([k, L]) => {
      const o = N.filter(y => y !== g).map(y => y.x[k]), pp = g.PC[k]; if (pp != null && ["dmg", "sof", "cura", "ouro", "pre"].includes(k) && o.every(v => v != null)) { const s = o.reduce((a, b) => a + b, 0), B = L.filter(v => Math.abs(v / (s + v || 1) * 100 - pp) <= .75); if (B.length === 1) { g.x[k] = B[0]; return } }
      if (man[`${i}:${k}`]) return; poe(`${(MT[k] || [k === "d" ? "mortes" : "assistências"])[0].toLowerCase()} de ${nm(g, i)}: li ${L.slice(0, 2).map(v => virgN(k, v)).join(" e ")}`, tem(k));
    }));
    if (res != null) f.w = res; else if (bs) f.w = bs.w; if (ab) f.pl = meu ? [ab[1], ab[0]] : ab.slice(); else if (bs) f.pl = bs.pl.slice(); if (seg) f.t = seg; else if (bs && bs.t) f.t = bs.t; if (man.w) f.w = bs.w; if (man.pl) f.pl = bs.pl.slice();
    /* sem o placar, as outras telas permitem deduzir abates, mortes e assistências */
    const semPl = !P[0]; if (semPl) { const K = N.every(g => g.x.k != null) ? N.reduce((a, g) => a + g.x.k, 0) : null; N.forEach(g => { const x = g.x; if (x.d == null && x.sof && x.spm) x.d = Math.round(x.sof / x.spm) - 1; if (x.a == null && K && x.part != null && x.k != null) x.a = Math.max(0, Math.round(x.part / 100 * K) - x.k) }) }
    f.fp = [0, 1, 2, 3, 4].map(i => ret && ret[meu] && ret[meu][i] ? ret[meu][i].fp : null); f.th = [0, 1, 2, 3, 4].map(i => ret && ret[meu] && ret[meu][i] ? ret[meu][i].th : ""); f.au = [];
    f.j = N.map((g, i) => {
      const b = bs ? bs.j[i] : null; let t = man[`${i}:0`] ? b[0] : quem(c, g.nick); if (usado.has(t)) t = ""; if (!t && b) t = b[0]; if (t) usado.add(t); const fp = f.fp[i], rec = fp && reconhece(c, fp), z = champ(c, g.ch), ch = b && b[1] ? b[1] : rec ? rec.n : z ? z.n : ""; f.au.push(rec && rec.n === ch ? 1 : 0);
      const x = g.x, B = { k: 2, d: 3, a: 4, dmg: 5, sof: 7, cura: 8, ouro: 9 }, val = k => { const v = b ? k in B ? b[B[k]] : (b[10] || {})[k] : null; return man[`${i}:${k}`] ? v ?? null : x[k] ?? v ?? null }, X = {}; XK.forEach(k => { const v = val(k); if (v != null) X[k] = v }); return [t, ch, val("k"), val("d"), val("a"), val("dmg"), b ? b[6] : "", val("sof"), val("cura"), val("ouro"), Object.keys(X).length ? X : null];
    }); f.nk = N.map(g => g.nick || "");
    /* célula que ninguém conseguiu ler */
    const fc = []; T.forEach(x => COL[x.q].forEach(k => { if (["part", "conv", "convs", "spm"].includes(k)) return; const B = { k: 2, d: 3, a: 4, dmg: 5, sof: 7, cura: 8, ouro: 9 }; N.forEach((g, i) => { const l = f.j[i], v = k in B ? l[B[k]] : (l[10] || {})[k]; if (v == null) { fc.push(`${(MT[k] || [k === "d" ? "mortes" : "assistências"])[0].toLowerCase()} de ${nm(g, i)}`); sus.add(x.q) } }) }));
    /* prova real: somas, porcentagens e as contas que o próprio jogo faz. De cada conta que não fecha, aponta só o mais provável */
    const so = q => f.j.every(l => l[q] != null) ? f.j.reduce((a, l) => a + l[q], 0) : null, K = so(2), M = so(3), O = l => l[10] || {}, pre = f.j.every(l => O(l).pre != null) ? f.j.reduce((a, l) => a + O(l).pre, 0) : 0, ruim = {}; let ct = 0; const ve = (certo, t, q) => { ct++; if (!certo) poe(t, q); return certo };
    if (ab && K != null) ve(K === f.pl[0], `os abates somam ${K} e o placar diz ${f.pl[0]}`, tem("k")); if (ab && M != null) ve(M === f.pl[1], `as mortes somam ${M} e o placar diz ${f.pl[1]}`, tem("d"));
    [["dmg", l => l[5], so(5), "o dano"], ["sof", l => l[7], so(7), "o dano sofrido"], ["cura", l => l[8], so(8), "a cura"], ["ouro", l => l[9], so(9), "o ouro"], ["pre", l => O(l).pre, pre, "o dano antes da mitigação"]].forEach(([k, g1, S1, t]) => { if (!S1) return; let b = null; N.forEach((g, i) => { if (g.PC[k] == null) return; ct++; const e = Math.abs(g1(f.j[i]) / S1 * 100 - g.PC[k]); if (e > 1.01 && (!b || e > b.e)) b = { e, i, p: g.PC[k] } }); if (b) { ruim[k] = 1; poe(`${t} de ${nm(N[b.i], b.i)} não fecha com ${b.p}%`, tem(k)) } });
    const S5 = so(5), S7 = so(7), S9 = so(9); N.forEach((g, i) => {
      const l = f.j[i], o = O(l), x = g.x, w = nm(g, i), perto = (a, b, t = 1.01) => Math.abs(a - b) <= t;
      if (!semPl && K && x.part != null && l[4] != null) ve(perto((l[2] + l[4]) / K * 100, x.part), `abates e assistências de ${w} não batem com ${x.part}% de participação`, [0, 1, 2, 3]);
      if (!semPl && x.spm != null && l[7] != null && l[3] != null && !ruim.sof) ve(perto(l[7] / (l[3] + 1), x.spm, 1.5), `o dano sofrido por morte de ${w} não bate`, [0, 4]);
      if (x.conv != null && S5 && S9 && l[9] && !ruim.dmg && !ruim.ouro) ve(perto(l[5] / S5 / (l[9] / S9), x.conv, .08), `a conversão de dano de ${w} não bate`, [3]); if (x.convs != null && S7 && S9 && l[9] && !ruim.sof && !ruim.ouro) ve(perto(l[7] / S7 / (l[9] / S9), x.convs, .08), `a conversão de dano sofrido de ${w} não bate`, [4]);
      if (o.solo != null && l[2] != null) ve(o.solo <= l[2], `${w} tem mais abates solo do que abates`, [3]); if (o.pre != null && l[7] != null) ve(o.pre >= l[7], `o dano sofrido de ${w} é maior que o de antes da mitigação`, [4]); if (l[9] && ["gk", "gt", "gm", "ge"].every(k => o[k] != null)) ve(o.gk + o.gt + o.gm + o.ge <= l[9], `as partes do ouro de ${w} passam do total`, [5]);
      if (o.rdrag != null && o.drag != null) ve(o.rdrag <= o.drag, `${w} tem mais roubos de dragão do que dragões`, [2]); if (o.alto != null && l[3] != null) ve(o.alto <= l[3], `${w} tem mais mortes de alto valor do que mortes`, [4]);
    });
    f.fal = [0, 1, 2, 3, 4, 5, 6].filter(i => !P[i] && !(bs && bs.id && !temTela(f.j, i).f)); const tn = pl(T.length, "tela lida", "telas lidas"), um = T.filter(x => x.rs.length < 2).length;
    if (f.fal.length) av.unshift(`Falta${f.fal.length > 1 ? "m" : ""} ${lista(f.fal.map(i => TL[i]))}. Toque em Adicionar prints e mande só ${f.fal.length > 1 ? "elas" : "ela"}.`);
    if (nl.length) av.push(`${nl.length === 1 ? "1 print não foi reconhecido" : `${nl.length} prints não foram reconhecidos`}. Veja abaixo e toque em Tentar de novo.`); if (fc.length) av.push(`Não consegui ler: ${lista(fc.slice(0, 6))}${fc.length > 6 ? ` e mais ${fc.length - 6}` : ""}. Preencha à mão ou mande a tela de novo.`);
    if (dif.length) av.push(`Confira ${dif.length === 1 ? "este ponto" : `estes ${dif.length} pontos`}: ${dif.slice(0, 5).join("; ")}.`); else av.push(`${tn}${ct ? ` e ${ct} contas conferidas: tudo bate` : ""}.${um ? ` ${um === 1 ? "1 delas foi lida" : `${um} delas foram lidas`} uma vez só, então dê uma olhada nos números.` : ""}`);
    if (semPl && f.j.every(l => l[2] != null && l[3] != null && l[4] != null) && !(bs && bs.id)) av.push("Sem o placar, deduzi mortes e assistências pelas outras telas. Confira.");
    const sem = f.j.map((l, i) => l[0] ? "" : f.nk[i]).filter(Boolean); if (sem.length) av.push(`Não reconheci ${sem.join(", ")}. Se for do grupo, escolha o nome no lugar dele: o nick fica guardado para a próxima vez.`); if (fc.length) dif.push(""); return fim(f);
  }
  const virgN = (k, v) => k === "conv" || k === "convs" ? virg(v) : mil(v);
  /* que telas uma partida salva tem: f = faltando por inteiro */
  function temTela(j, i) { const B = { k: 2, d: 3, a: 4, dmg: 5, sof: 7, cura: 8, ouro: 9 }, C = COL[i].filter(k => !["part", "conv", "convs", "spm"].includes(k)), U = i === 0 ? ["a"] : i === 1 ? ["sof"] : C.filter(k => !(k in B)); return { f: U.every(k => j.every(l => (k in B ? l[B[k]] : (l[10] || {})[k]) == null)) } }
  const faltam = p => { const X = [2, 3, 4, 5, 6], L = X.filter(i => temTela(p.j, i).f); return L.length && L.length < 5 ? L : [] };

  /* ---------- Pesos ---------- */
  function pesosHTML(c) {
    const K = [["dmg", "Dano"], ["k", "Abates"], ["d", "Mortes"], ["a", "Assist."], ["sof", "Sofrido"], ["cura", "Cura"], ["obj", "Objetivo"], ["det", "Detalhes"]];
    return `<div class="cpk-form"><p class="muted cpk-leg">Quanto cada número vale na nota de cada função, em %. Mudou aqui, todas as notas são refeitas.</p><div class="cpk-scr"><table class="cpk-st wr-pe"><thead><tr><th></th>${K.map(k => `<th>${k[1]}</th>`).join("")}<th>Soma</th></tr></thead><tbody>${FN.map((f, i) => { const p = pesos(c, i); return `<tr><th>${f.n}</th>${K.map(([k, n]) => `<td><input class="cpk-n" inputmode="numeric" data-wr-pe="${i}:${k}" value="${p[k]}" aria-label="${n} para ${f.n}"></td>`).join("")}<td>${soma(p)}</td></tr>` }).join("")}</tbody></table></div><p class="muted cpk-leg">Se a soma não der 100, a proporção é ajustada sozinha. Dano sofrido e cura têm peso pequeno e valores provisórios até calibrar com as partidas de vocês. No Suporte, tanque é medido pelo dano sofrido e encantador pela cura. Objetivo é o que define a função (${OB.map((o, i) => `${FN[i].n}: ${o.t}`).join("; ")}). Detalhes são as outras estatísticas. Os dois só entram quando os prints dessas telas foram enviados.</p>
      ${FN.map(f => `<p class="cpk-leg"><b>${f.n}:</b> <span class="muted">${f.o}</span></p>`).join("")}<button class="btn ghost sm" data-wr="pzero"${c.wr && c.wr.pe ? "" : " hidden"}>Voltar aos pesos sugeridos</button></div>`;
  }

  /* ---------- ligação com o pk-camp.js ---------- */
  function html(c, tab) { return tab === "lancar" ? lancar(c) : tab === "partidas" ? partidas(c) : equipe(c) }
  async function click(b, c) {
    const s = b.dataset.wr, i = s.indexOf(":"), a = i < 0 ? s : s.slice(0, i), v = i < 0 ? "" : s.slice(i + 1), vai = () => { A.render(); A.topo() };
    if (a === "tela") { W.tela = v; W.pk = 0; if (v === "vs") W.vf = -2; vai() } else if (a === "vsde") { const fn = W.fn, T = ranking(c), eu = T.find(x => x.id === v), q = fn >= 0 ? fn : eu.r.fn, o = T.filter(x => x.id !== v).sort((x, y) => (y.r.fns[q] || 0) - (x.r.fns[q] || 0))[0]; W.vs = [v, o && o.id]; W.vf = fn >= 0 ? fn : -2; W.tela = "vs"; W.pk = 0; vai() }
    else if (a === "vf") { W.vf = +v; A.render() } else if (a === "vpk") { W.pk = !W.pk; A.render() }
    else if (a === "col") { const [w, k] = v.split("|"); if (k === "*") esco(w, c, null); else { const o = esco(w, c); o.c = k === "+" ? EC.map(x => x[0]) : o.c.includes(k) ? o.c.filter(x => x !== k) : o.c.concat(k); esco(w, c, o) } A.render() }
    else if (a === "vfoto") { const Z = vsDados(c); if (!Z) return; b.disabled = true; try { pkDownload(await A.vsFoto(c, Z.D.a, Z.D.b, Z), `${pkSafeName(`${A.tn(c, Z.D.a)} x ${A.tn(c, Z.D.b)}`)}.png`); toast("Foto do comparativo baixada!") } catch (e) { console.error(e); toast("Não consegui criar a foto.") } b.disabled = false }
    else if (a === "ev") { W.ev = v; A.render() } else if (a === "so") { if (!v) { W.so = "nota"; W.asc = false } else if (W.so === v) W.asc = !W.asc; else { W.so = v; W.asc = false } A.render() } else if (a === "tv") { W.tv = v; A.render() } else if (a === "per") { W.per = v; A.render() } else if (a === "fn") { W.fn = +v; A.render() } else if (a === "quem") { W.who = v; W.fn = -1; vai() } else if (a === "nota") { const [p, j] = v.split(":"); explica(c, p, j) }
    else if (a === "ver") { W.pid = v; A.S.tab = "partidas"; vai() } else if (a === "mais") { W.n += 20; A.render() } else if (a === "nova") { W.f = null; A.S.tab = "lancar"; vai() }
    else if (A.ro) return; else if (a === "res") { W.f.w = +v; (W.f.man = W.f.man || {}).w = 1; A.render() } else if (a === "salva") salva(c); else if (a === "denovo") prints(c, (W.f.nl || []).map(x => x.f)); else if (a === "limpa" || a === "cancela") { const ed = W.f && W.f.id; W.f = null; if (ed) { W.pid = ed; A.S.tab = "partidas" } vai() }
    else if (a === "edita") { const p = dados(c).ps.find(x => x.id === v); if (p) { W.f = { ...novo(), ...JSON.parse(JSON.stringify(p)), pl: (p.pl || [null, null]).slice(), cid: c.id, av: [], fp: (p.f || []).slice(), f: undefined, man: {} }; A.S.tab = "lancar"; vai() } }
    else if (a === "apaga") { if (!(await A.PERG("Apagar esta partida? Os números dela saem das estatísticas."))) return; c.wr.ps = c.wr.ps.filter(x => x.id !== v); W.pid = ""; A.touch(c); vai(); toast("Partida apagada.") }
    else if (a === "pzero") { delete c.wr.pe; A.touch(c); A.render() }
  }
  const inteiro = (t, max) => { const s = String(t.value).trim().toLowerCase(), m = /^(\d+(?:[.,]\d+)?)\s*(?:k|mil)$/.exec(s), n = m ? Math.round(parseFloat(m[1].replace(",", ".")) * 1000) : s.replace(/[.\s]/g, "") === "" ? null : Number(s.replace(/[.\s]/g, "")), v = n == null || !Number.isFinite(n) || n < 0 ? null : Math.min(max, Math.round(n)); t.value = v ?? ""; return v };
  function change(t, c) {
    const D = t.dataset; if ("wrQuem" in D) { W.who = t.value; W.fn = -1; t.blur(); A.render(); return true } if ("wrFo" in D) { const o = esco("foto", c); o.o = t.value; esco("foto", c, o); return true } if ("wrVs" in D) { const i = +D.wrVs, V = W.vs.slice(); if (V[1 - i] === t.value) V[1 - i] = V[i]; V[i] = t.value; W.vs = V; W.vf = -2; t.blur(); A.render(); return true } if ("wrPer" in D) { W.per = t.value; t.blur(); A.render(); return true } if (A.ro) return false; const f = W.f;
    if ("wrFile" in D) { const L = [...t.files]; t.value = ""; prints(c, L); return true }
    if ("wrPe" in D) { const [i, k] = D.wrPe.split(":"), R = dados(c), v = inteiro(t, 100) ?? 0; R.pe = FN.map((_, z) => ({ ...pesos(c, z) })); R.pe[+i][k] = v; if (!soma(R.pe[+i])) { R.pe[+i] = { ...FN[+i].p }; toast("Deixe pelo menos um peso.") } A.touch(c); const q = R.pe[+i], tr = t.closest("tr"); if (tr) { tr.lastElementChild.textContent = soma(q); tr.querySelectorAll("[data-wr-pe]").forEach(e => { e.value = q[e.dataset.wrPe.split(":")[1]] }) } const z = document.querySelector("[data-wr=pzero]"); if (z) z.hidden = false; return true }
    if (!f) return false; const mao = k => { (f.man = f.man || {})[k] = 1 }; if ("wrD" in D) { f.d = t.value; return true } if ("wrPl" in D) { f.pl[+D.wrPl] = inteiro(t, 200); mao("pl"); return true }
    if ("wrEs" in D) { f.j[+D.wrEs][6] = CL[t.value] ? t.value : ""; return true }
    if ("wrX" in D) { const [i, k] = D.wrX.split(":"), l = f.j[+i], v = inteiro(t, 9999999); mao(D.wrX); l[10] = { ...(l[10] || {}) }; if (v == null) delete l[10][k]; else l[10][k] = v; if (!Object.keys(l[10]).length) l[10] = null; return true }
    if ("wrJ" in D) { const [i, q] = D.wrJ.split(":").map(Number), l = f.j[i]; if (q !== 1) mao(`${i}:${q ? { 2: "k", 3: "d", 4: "a", 5: "dmg", 7: "sof", 8: "cura", 9: "ouro" }[q] : 0}`); if (q === 0) l[0] = t.value; else if (q === 1) { l[1] = t.value.trim().slice(0, 24); const z = champ(c, l[1]), pinta = () => { const e = document.querySelector(`[data-wr-es="${i}"]`); if (e) e.innerHTML = estOpt(c, l) }; if (z) t.value = l[1] = z.n; pinta(); if (l[1] && !z) buscaRiot(c, l[1]).then(x => { if (x && W.f === f && nz(f.j[i][1]) === nz(x.n)) { l[1] = x.n; if (t.isConnected) t.value = x.n; pinta() } }) } else l[q] = inteiro(t, q >= 5 ? 9999999 : 99); return true }
    return false;
  }
  function volta() { if (W.pid && A.S.tab === "partidas") { W.pid = ""; return true } if (W.tela && A.S.tab === "equipe") { W.tela = ""; return true } if (W.who && A.S.tab === "equipe") { W.who = ""; return true } return false }
  const zera = () => { Object.assign(W, { who: "", fn: -1, per: "", pid: "", f: null, n: 20, tela: "", vs: null, vf: -2, pk: 0, ev: "", so: "nota", asc: false }) };
  const tabela = c => ranking(c).map(x => ({ id: x.id, ps: x.ps, f: FN[x.r.fn].n, r: x.r }));
  const texto = c => `\nClassificação pela nota média (comparada com a função; 6,8 = comum):\n` + tabela(c).map(x => `${x.ps ? x.ps + ". " : "– "}${A.tn(c, x.id)}, ${x.f}: nota ${virg(x.r.nota)}, ${pl(x.r.n, "partida", "partidas")}, ${pc(x.r.w / x.r.n)} de vitórias, ${virg(x.r.k)}/${virg(x.r.d)}/${virg(x.r.a)}`).join("\n") + "\n";
  const descreve = (a, b) => { const M = c => Object.fromEntries(((c.wr || {}).ps || []).map(p => [p.id, p])), X = M(a), Y = M(b), o = [], q = (n, v) => { if (n) o.push(`${pl(n, "partida", "partidas")} ${v}${n > 1 ? "s" : ""}`) }; q(Object.keys(Y).filter(i => !X[i]).length, "lançada"); q(Object.keys(X).filter(i => !Y[i]).length, "apagada"); q(Object.keys(Y).filter(i => X[i] && JSON.stringify(X[i]) !== JSON.stringify(Y[i])).length, "corrigida"); if (JSON.stringify((a.wr || {}).pe) !== JSON.stringify((b.wr || {}).pe)) o.push("Pesos da nota"); return o };
  window.PKWR = { usa(a) { A = a }, html, click, change, pesosHTML, volta, zera, foto, texto, descreve, nota, analise, met, MT, ranking, ordem, EC, preenche, prints, retratos, parecido, reconhece, FN, W };
})();
