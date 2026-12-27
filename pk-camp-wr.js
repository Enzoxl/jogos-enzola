/* Criador de Campeonato — Wild Rift: acompanhamento da turma na ranqueada 5x5.
   Não é disputa: cada número é comparado com o comum da FUNÇÃO da pessoa, e a tela mostra a evolução de cada um.
   Fica em c.wr = { ps: [partida], pe: pesos próprios (opcional) }
   partida = { id, d: "AAAA-MM-DD", w: 1 vitória | 0 derrota, pl: [abates do nosso time, abates deles] (opcional), j: [5 linhas, na ordem das funções] }
   linha   = [jogador ("" = fora da turma), campeão, abates, mortes, assistências, dano, estilo ("" automático, ou a classe marcada à mão), dano sofrido, cura e escudo, ouro, { outras estatísticas }]  (sofrido e cura entram na nota com peso pequeno; ouro só aparece)
   partida.t = duração em segundos (opcional); partida.f = retratos ainda sem nome
   c.wr.rt = { campeão: [retratos] } e c.wr.ch = campeões novos buscados na base da Riot

   COMO A NOTA É FEITA (3 a 10; 6,8 = partida comum da função)
   - Abates e assistências: parte dos abates do time. Dano: parte do dano do time. Mortes: comparadas com o ritmo da partida (média de abates dos dois lados).
     Assim, partida longa ou cheia de luta não infla ninguém, e uma partida de 12 abates e uma de 45 ficam na mesma régua.
   - Cada item vira "quanto acima ou abaixo do comum da função" e entra com o peso da função.
   REF: médias por função de 20.793 ranqueadas (abates, mortes e assistências) e medianas de 640 partidas (parte do dano), do League of Legends de PC, que tem as mesmas 5 funções.
   As proporções dentro do time quase não dependem da duração, por isso servem para o Wild Rift. Com umas 30 partidas da turma vale recalibrar. */
(function () {
  /* sof e cura (parte do time em dano sofrido e em cura e escudo): valores PROVISÓRIOS, estimados. Recalibrar com 15 a 20 partidas da turma.
     Meio e Dragão ficam com 0: apanhar não é mérito deles, e cura depende só do campeão. */
  const FN = [
    { n: "Barão", l: "Barão", o: "Segura a lane sozinho e abre espaço. Luta menos com o time, então assistência baixa é normal.", r: { dmg: .23, k: .196, a: .174, d: .198, sof: .26, cura: .2 }, p: { dmg: 26, k: 16, d: 25, a: 16, sof: 4, cura: 3, det: 10 } },
    { n: "Selva", l: "Selva", o: "Está em quase toda jogada. O que mais conta é participar dos abates, não o dano.", r: { dmg: .185, k: .24, a: .247, d: .198, sof: .25, cura: .27 }, p: { dmg: 17, k: 16, d: 21, a: 29, sof: 4, cura: 3, det: 10 } },
    { n: "Meio", l: "Meio", o: "Dano e abates, com saída para ajudar as outras lanes.", r: { dmg: .24, k: .234, a: .225, d: .195, sof: .16, cura: .1 }, p: { dmg: 32, k: 22, d: 18, a: 18, sof: 0, cura: 0, det: 10 } },
    { n: "Dragão", l: "Dragão", o: "O atirador: precisa causar muito dano sem morrer.", r: { dmg: .24, k: .256, a: .225, d: .214, sof: .15, cura: .13 }, p: { dmg: 36, k: 23, d: 22, a: 9, sof: 0, cura: 0, det: 10 } },
    { n: "Suporte", l: "Sup.", o: "Vive de assistência. Poucos abates e pouco dano não derrubam a nota.", r: { dmg: .105, k: .074, a: .465, d: .195, sof: .18, cura: .3 }, p: { dmg: 7, k: 4, d: 20, a: 48, sof: 3, cura: 8, det: 10 } },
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
  const IT = [["dmg", 5, "Dano"], ["k", 2, "Abates"], ["d", 3, "Mortes"], ["a", 4, "Assistências"], ["sof", 7, "Dano sofrido"], ["cura", 8, "Cura e escudo"], ["det", -1, "Detalhes"]], CH = ["dmg", "k", "d", "a", "sof", "cura", "det"], soma = p => CH.reduce((a, k) => a + p[k], 0), BASE = 6.8, ESC = 1.55, BAIXO = .75, RES = .2, MIN = 3;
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
  /* Detalhes na nota: 10% ao todo. r = parte comum de cada função no time (Barão, Selva, Meio, Dragão, Suporte), w = peso dentro dos detalhes. Valores PROVISÓRIOS */
  const DT = {
    est: { n: "Dano a estruturas", r: [.26, .13, .2, .33, .08], w: [2, 1, 1, 3, 0] }, cc: { n: "Controle de grupo", r: [.24, .22, .16, .08, .3], w: [1, 1, 1, 0, 2] }, vis: { n: "Placar de visão", r: [.16, .18, .17, .15, .34], w: [1, 1, 1, 1, 4] },
    sent: { n: "Sentinelas", r: [.18, .18, .19, .18, .27], w: [0, 1, 1, 0, 2] }, farm: { n: "Ouro de tropas e monstros", r: [.25, .23, .25, .25, .02], w: [2, 1, 2, 3, 0] }, mit: { n: "Dano mitigado", r: [.27, .25, .14, .14, .2], w: [1, 1, 0, 0, 1] },
    drag: { n: "Dragões", r: [.15, .32, .2, .18, .15], w: [1, 3, 1, 1, 1], q: 1 }, solo: { n: "Abates solo", r: [.35, .2, .25, .15, .05], w: [1, 0, 1, 0, 0], q: 1 }, conv: { n: "Dano por ouro", w: [1, 1, 2, 2, 0] }, alto: { n: "Mortes de alto valor", w: [1, 1, 1, 1, 1] }, rdrag: { n: "Roubo de dragão", w: [2, 2, 2, 2, 2] } };
  const OUROF = [.205, .2, .21, .235, .15], CCX = { T: 1.5, E: 1.2, M: 1.1, L: 1, S: .5, A: .5, R: .45 };
  let A = null;   // ferramentas emprestadas do pk-camp.js
  const W = { v: "equipe", tv: "geral", who: "", fn: -1, per: "", pid: "", f: null, busy: "", n: 20 };
  const virg = (v, n = 1) => v == null ? "–" : v.toFixed(n).replace(".", ","), pc = v => v == null ? "–" : Math.round(v * 100 + 1e-9) + "%", mil = v => v == null ? "–" : Math.round(v).toLocaleString("pt-BR"), pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const dados = c => c.wr = c.wr && Array.isArray(c.wr.ps) ? c.wr : { ps: [] };

  /* ---------- conta da nota ---------- */
  const classe = (c, l) => l[6] || (z => z ? z.c : "")(champ(c, l[1]));   // o que a pessoa marcou vale mais que o do campeão
  const pesos = (c, i) => { const p = c && c.wr && c.wr.pe && c.wr.pe[i]; return p && CH.every(k => p[k] >= 0) && soma(p) > 0 ? p : FN[i].p };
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
    const S = L.reduce((a, x) => a + x.w, 0); return L.length < 3 ? null : { L: L.map(x => ({ ...x, p: x.w / S })), q: L.reduce((a, x) => a + x.w * x.q, 0) / S };
  }
  function nota(c, p, i) {
    const l = p.j[i]; if (!l || l[2] == null || l[3] == null || l[4] == null) return null; const T = total(p); if (T.k == null || T.d == null) return null;
    const RR = comuns(c, p), r = RR[i], cl = classe(c, l), w0 = pesos(c, i), w = { ...w0 }, rit = (T.k + T.d) / 2, temD = l[5] != null && T.dmg > 0; if (cl === "T" && i !== 4) { const x = w.dmg * .5; w.dmg -= x; w.d += x / 2; w.a += x / 2 } if (!temD) w.dmg = 0;
    /* suporte: o de linha de frente é medido pelo que segura, o encantador pelo que cura; o de dano, por nenhum dos dois */
    if (i === 4 && cl) { if (pct(cl)) w.sof = w.cura = 0; else if (cl === "T") { w.sof += w.cura; w.cura = 0 } else if (cl === "E") { w.cura += w.sof; w.sof = 0 } }
    if (!(l[7] != null && T.sof > 0)) w.sof = 0; if (!(l[8] != null && T.cura > 0)) w.cura = 0;
    const dt = w.det > 0 ? detalhes(c, p, i, RR, T) : null; if (!dt) w.det = 0;
    const S = soma(w); if (!S) return null;
    /* desvio: quanto é normal variar numa partida. Pouca luta = número pouco confiável = pesa menos */
    const dv = m => Math.sqrt(Math.max(m, .3)) * 1.05 + .55, lim = q => Math.max(-2, Math.min(2.3, q)), I = [];
    const poe = (k, v, m, q) => { if (w[k] > 0) I.push({ k, v, m, q: lim(q), c: w[k] / S * ESC * lim(q), w: w[k] / S }) };
    if (temD) poe("dmg", l[5] / T.dmg, r.dmg, (l[5] / T.dmg - r.dmg) / (r.dmg * .22 + .012));
    poe("k", l[2], r.k * T.k, (l[2] - r.k * T.k) / dv(r.k * T.k)); poe("d", l[3], r.d * rit, -(l[3] - r.d * rit) / dv(r.d * rit)); poe("a", l[4], r.a * T.k, (l[4] - r.a * T.k) / dv(r.a * T.k));
    if (w.sof) { const f = r.sof, v = l[7] / T.sof; poe("sof", v, f, (v - f) / (f * .25 + .02)) } if (w.cura) { const v = l[8] / T.cura; poe("cura", v, r.cura, (v - r.cura) / (r.cura * .4 + .03)) } if (dt) { poe("det", 0, 0, dt.q); const u = I[I.length - 1]; if (u && u.k === "det") u.L = dt.L }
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
    return { n: L.length, w: L.filter(x => x.p.w).length, nota: m(x => x.n && x.n.tot), k: m(x => x.l[2]), d: m(x => x.l[3]), a: m(x => x.l[4]), dmg: m(x => x.l[5]), sof: m(x => x.l[7]), cura: m(x => x.l[8]), ouro: m(x => x.l[9]), min: m(x => x.p.t && x.l[5] != null ? x.l[5] / x.p.t * 60 : null), mt: Object.fromEntries(Object.keys(MT).map(k => [k, m(x => met(x.p, x.i, k, x.T))])), dz: (() => { const o = {}; L.forEach(x => { const y = x.n && x.n.I.find(q => q.k === "det"); if (y) y.L.forEach(q => { (o[q.k] = o[q.k] || []).push(q.q) }) }); Object.keys(o).forEach(k => { o[k] = o[k].reduce((a, b) => a + b, 0) / o[k].length }); return o })(), kda: (so(2) + so(4)) / Math.max(1, so(3)), part: kt[1] ? kt[0] / kt[1] : null, pd: m(x => x.T.dmg && x.l[5] != null ? x.l[5] / x.T.dmg : null), t, z, fn: +Object.keys(fn).sort((a, b) => fn[b] - fn[a] || a - b)[0], fns: fn };
  }
  const comR = c => c.teams.map(t => ({ id: t.id, r: resumo(jogos(c, t.id)) })).filter(x => x.r).sort((a, b) => a.r.fn - b.r.fn || A.tn(c, a.id).localeCompare(A.tn(c, b.id), "pt-BR"));

  /* ---------- peças ---------- */
  const E = s => esc(s), dt = d => `${d.slice(8)}/${d.slice(5, 7)}`, sinal = v => Math.abs(v) < .05 ? "0,0" : v > 0 ? "+" + virg(v) : "−" + virg(Math.abs(v));
  const tend = t => t == null ? "" : Math.abs(t) < .5 ? `<span class="wr-t">estável</span>` : `<span class="wr-t ${t > 0 ? "up" : "dn"}">${A.ico(t > 0 ? "cima" : "baixo")}${t > 0 ? "subindo" : "caindo"} (${sinal(t)})</span>`;
  const chip = (v, ref) => { const h = A.chipN(v); return v == null ? `<span class="cpk-nt" title="Faltam números para dar nota">–</span>` : ref ? h.replace("<span", `<button data-wr="nota:${ref}" title="Ver como a nota foi formada" aria-label="Nota ${virg(v)}: ver como foi formada"`).replace("</span>", "</button>") : h };
  const perHTML = () => `<div class="cpk-chips wr-per" role="group" aria-label="Período">${PER.map(([k, n]) => `<button data-wr="per:${k}" aria-pressed="${W.per === k}">${n}</button>`).join("")}</div>`;
  const vazio = (c, t) => `<section class="cpk-card wr-v"><h5>${t}</h5><p class="muted">${A.ro ? "Assim que o grupo lançar partidas, elas aparecem aqui." : "Lance a primeira ranqueada com os prints do fim da partida ou à mão."}</p>${A.ro ? "" : `<button class="btn" data-wr="nova">Lançar partida</button>`}</section>`;

  /* ---------- Equipe ---------- */
  function equipe(c) {
    if (W.who) return jogador(c); if (!dados(c).ps.length) return vazio(c, "Nenhuma partida ainda"); const P = ordem(c).filter(noPer), L = comR(c), w = P.filter(p => p.w).length;
    const mat = L.map(x => `<tr><th>${E(A.tn(c, x.id))}</th>${FN.map((f, i) => { const r = resumo(jogos(c, x.id, i)); return `<td>${r ? `${chip(r.nota)}<small>${r.n}</small>` : ""}</td>` }).join("")}</tr>`).join("");
    return `${perHTML()}${!P.length ? `<p class="muted cpk-empty">Nenhuma partida neste período.</p>` : `<section class="cpk-card wr-kpi"><div><b>${P.length}</b><small>${P.length === 1 ? "partida" : "partidas"}</small></div><div><b>${w} × ${P.length - w}</b><small>vitórias × derrotas</small></div><div><b>${pc(w / P.length)}</b><small>aproveitamento</small></div></section>
      <section class="cpk-card"><h5>Como está cada um</h5><p class="muted cpk-leg">A nota compara a pessoa com o comum da função que ela jogou (6,8). Não é ranking: a ordem é por função.</p>
      <div class="wr-l">${L.map(x => `<button data-wr="quem:${x.id}" aria-label="Ver ${E(A.tn(c, x.id))}">${A.av(c, x.id, "g")}<span><b>${E(A.tn(c, x.id))}</b><small>${FN[x.r.fn].n}, ${pl(x.r.n, "partida", "partidas")}, ${pc(x.r.w / x.r.n)} de vitórias</small><small>${virg(x.r.k)} / ${virg(x.r.d)} / ${virg(x.r.a)}, KDA ${virg(x.r.kda)}</small></span><span class="wr-n">${chip(x.r.nota)}${tend(x.r.t)}</span></button>`).join("")}</div></section>
      <section class="cpk-card"><h5>Quem rende em cada função</h5><p class="muted cpk-leg">Nota média e, embaixo, em quantas partidas. Com menos de ${MIN} partidas, ainda diz pouco.</p><div class="cpk-scr"><table class="wr-m"><thead><tr><th></th>${FN.map(f => `<th>${f.l}</th>`).join("")}</tr></thead><tbody>${mat}</tbody></table></div></section>
      ${destaques(c, L)}${ondeMelhorar(c, L)}`}<div class="cpk-tools"><button class="btn ghost sm" data-cpk="foto">${A.ico("baixar")} Baixar foto</button><button class="btn ghost sm" data-cpk="share">${A.ico("enviar")} Compartilhar</button></div>`;
  }
  /* o time em vitórias e derrotas: o que muda de uma para outra */
  function ondeMelhorar(c) {
    const P = ordem(c).filter(noPer), V = P.filter(p => p.w), D = P.filter(p => !p.w); if (V.length < 3 || D.length < 3) return ""; const m = (L, f) => { const X = L.map(f).filter(v => v != null); return X.length ? X.reduce((a, b) => a + b, 0) / X.length : null };
    const Q = [["Abates do time", p => total(p).k, v => virg(v)], ["Mortes do time", p => total(p).d, v => virg(v)], ["Dano do time", p => total(p).dmg, mil]].map(([n, f, g]) => [n, m(V, f), m(D, f), g]).filter(x => x[1] != null && x[2] != null);
    return Q.length ? `<section class="cpk-card"><h5>O time quando ganha e quando perde</h5><table class="cpk-st wr-vd"><thead><tr><th>Por partida</th><th>Vitórias</th><th>Derrotas</th></tr></thead><tbody>${Q.map(([n, a, b, g]) => `<tr><th>${n}</th><td>${g(a)}</td><td>${g(b)}</td></tr>`).join("")}</tbody></table></section>` : "";
  }

  /* ---------- página do jogador ---------- */
  function leitura(r, fn) {   // frases curtas: o que está acima e abaixo do comum da função
    const T = { dmg: ["causa mais dano que o comum", "causa menos dano que o comum"], k: ["pega mais abates", "pega menos abates"], d: ["morre pouco", "morre mais do que o comum"], a: ["participa bem das jogadas do time", "aparece pouco nos abates do time"], sof: ["segura bem a linha de frente", "segura pouco a linha de frente"], cura: ["cura e protege bem o time", "cura e protege pouco"], det: ["vai bem em visão, objetivos e farm", "pode melhorar em visão, objetivos e farm"] }, w = FN[fn].p, L = IT.map(([k]) => [k, r.z[k]]).filter(x => x[1] != null && w[x[0]] >= 10), b = L.filter(x => x[1] >= .35).sort((a, z) => z[1] * w[z[0]] - a[1] * w[a[0]]), m = L.filter(x => x[1] <= -.35).sort((a, z) => a[1] * w[a[0]] - z[1] * w[z[0]]);
    if (r.n < MIN) return `Com ${pl(r.n, "partida", "partidas")} ainda é cedo para tirar conclusão.`; const J = (L, i) => L.slice(0, 2).map(x => T[x[0]][i]).join(" e ");
    return [b.length ? `Ponto forte: ${J(b, 0)}.` : "", m.length ? `Para melhorar primeiro: ${J(m, 1)}.` : "", !b.length && !m.length ? "Está dentro do comum da função em tudo." : ""].filter(Boolean).join(" ");
  }
  function barras(r, fn) {
    const v = { dmg: r.pd == null ? "–" : `${pc(r.pd)} do dano do time`, k: `${virg(r.k)} por partida`, d: `${virg(r.d)} por partida`, a: `${virg(r.a)} por partida`, sof: `${mil(r.sof)} por partida`, cura: `${mil(r.cura)} por partida`, det: "visão, objetivos, farm e outros" };
    return `<ul class="wr-b">${IT.filter(([k]) => r.z[k] != null).map(([k, , n]) => { const q = Math.max(-1, Math.min(1, r.z[k] / 1.5)), nm = Math.abs(r.z[k]) < .35 ? "no comum" : r.z[k] > 0 ? "melhor que o comum" : "abaixo do comum"; return `<li><div><b>${n}</b><span>${v[k]}</span></div><i role="img" aria-label="${n}: ${nm}"><u class="${q < 0 ? "ng" : ""}" style="${q < 0 ? "right" : "left"}:50%;transform:scaleX(${Math.abs(q)});transform-origin:${q < 0 ? "right" : "left"}"></u></i><small>${nm}</small></li>` }).join("")}</ul><p class="muted cpk-leg">A linha do meio é o comum ${fn < 0 ? "das funções que jogou" : `de ${FN[fn].n}`}. Em mortes, para a direita é morrer menos.${r.z.sof != null ? " Em dano sofrido, é segurar mais a linha de frente." : ""}</p>`;
  }
  function evolucao(L) {
    const N = L.filter(x => x.n).slice(-30); if (N.length < 3) return `<p class="muted cpk-leg">O gráfico aparece com 3 partidas ou mais.</p>`;
    const X = i => 34 + i * (560 / (N.length - 1)), Y = v => 14 + (10 - v) / 7 * 150, mv = N.map((_, i) => { const z = N.slice(Math.max(0, i - 4), i + 1); return z.reduce((a, x) => a + x.n.tot, 0) / z.length });
    return `<svg class="wr-ev" viewBox="0 0 610 200" role="img" aria-label="Nota nas últimas ${N.length} partidas: começou em ${virg(N[0].n.tot)} e a mais nova foi ${virg(N[N.length - 1].n.tot)}">${[4, 6, 8, 10].map(v => `<line x1="34" x2="594" y1="${Y(v)}" y2="${Y(v)}" class="g"/><text x="26" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join("")}<line x1="34" x2="594" y1="${Y(BASE)}" y2="${Y(BASE)}" class="c"/><polyline points="${mv.map((v, i) => `${X(i)},${Y(v)}`).join(" ")}"/>${N.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.n.tot)}" r="4.5" class="${x.p.w ? "v" : "d"}"><title>${dt(x.p.d)}, ${FN[x.i].n}: nota ${virg(x.n.tot)}, ${x.p.w ? "vitória" : "derrota"}</title></circle>`).join("")}<text x="34" y="194">${dt(N[0].p.d)}</text><text x="594" y="194" text-anchor="end">${dt(N[N.length - 1].p.d)}</text></svg>
      <p class="muted cpk-leg wr-lg"><span><i class="v"></i>vitória</span><span><i class="d"></i>derrota</span><span><i class="m"></i>média das últimas 5</span><span><i class="c"></i>comum da função</span></p>`;
  }
  function jogador(c) {
    const id = W.who, all = resumo(jogos(c, id)), Q = comR(c); if (!all) { return `<div class="cpk-sub"><button class="cpk-back" data-wr="quem:">${A.ico("volta")}<span>Equipe</span></button><h4>${E(A.tn(c, id))}</h4><div></div></div>${perHTML()}<p class="muted cpk-empty">Nenhuma partida neste período.</p>` }
    const fs = Object.keys(all.fns).map(Number), fn = fs.includes(W.fn) ? W.fn : fs.length === 1 ? fs[0] : -1, L = jogos(c, id, fn), r = resumo(L), ch = {}; L.forEach(x => { const k = x.l[1] || "Sem campeão anotado"; (ch[k] = ch[k] || []).push(x) });
    const C = Object.entries(ch).map(([k, l]) => [k, resumo(l)]).sort((a, b) => b[1].n - a[1].n || (b[1].nota || 0) - (a[1].nota || 0)), li = (n, v) => `<div><b>${v}</b><small>${n}</small></div>`;
    return `<div class="cpk-sub"><button class="cpk-back" data-wr="quem:">${A.ico("volta")}<span>Equipe</span></button><h4>Desempenho</h4><div></div></div>${perHTML()}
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
      <section class="cpk-card"><header class="wr-ph"><i class="wr-rs ${p.w ? "v" : "d"}">${p.w ? "Vitória" : "Derrota"}</i><b>${placar(p)}</b>${p.t ? `<small class="muted">${Math.floor(p.t / 60)}:${String(p.t % 60).padStart(2, "0")}</small>` : ""}</header>${G.length ? `<div class="cpk-chips wr-tv" role="group" aria-label="Tela">${[["geral", "Geral"], ...G].map(g => `<button data-wr="tv:${g[0]}" aria-pressed="${tv === g[0]}">${g[1]}</button>`).join("")}</div>` : ""}${tv !== "geral" ? tela(c, p, G.find(g => g[0] === tv), T) : ""}<div class="cpk-scr"${tv === "geral" ? "" : " hidden"}><table class="cpk-gm wr-g${X.length ? " lg" : ""}"><thead><tr><th>Jogador</th><th>Nota</th><th title="Abates, mortes e assistências">K/M/A</th><th>Particip.</th><th>Dano</th><th>% do dano</th>${X.map(x => `<th>${x[1]}</th>`).join("")}</tr></thead><tbody>${p.j.map((l, i) => `<tr class="${l[0] ? "" : "fora"}"><th><b>${l[0] ? E(A.tn(c, l[0])) : "Fora da turma"}</b><small>${FN[i].n}${l[1] ? `, ${E(l[1])}` : ""}${classe(c, l) ? ` (${CL[classe(c, l)][0].toLowerCase()})` : ""}</small></th><td>${l[0] ? chip(N[i] && N[i].tot, `${p.id}:${i}`) : ""}</td><td>${l[2] ?? "–"}/${l[3] ?? "–"}/${l[4] ?? "–"}</td><td>${T.k && l[2] != null && l[4] != null ? pc((l[2] + l[4]) / T.k) : "–"}</td><td>${mil(l[5])}</td><td>${T.dmg && l[5] != null ? pc(l[5] / T.dmg) : "–"}</td>${X.map(x => `<td>${mil(l[x[0]])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      ${tv !== "geral" ? "" : `<p class="muted cpk-leg">${falta || "Toque na nota para ver de onde ela saiu."}</p>`}${A.ro ? "" : `<div class="cpk-acts"><button class="btn ghost sm" data-wr="edita:${p.id}">Corrigir</button><button class="btn ghost sm cpk-del" data-wr="apaga:${p.id}">Apagar</button></div>`}</section>${analiseHTML(c, p)}`;
  }
  /* uma tela de estatísticas da partida; em destaque, o maior do time em cada coluna */
  function tela(c, p, g, T) {
    const K = g[2].filter(k => p.j.some((_, i) => met(p, i, k, T) != null)), mx = Object.fromEntries(K.map(k => [k, Math.max(...p.j.map((_, i) => met(p, i, k, T) ?? -1))]));
    return `<div class="cpk-scr"><table class="cpk-gm wr-g wr-tl" style="min-width:${150 + K.length * 92}px"><thead><tr><th>Jogador</th>${K.map(k => `<th>${MT[k][0]}</th>`).join("")}</tr></thead><tbody>${p.j.map((l, i) => `<tr class="${l[0] ? "" : "fora"}"><th><b>${l[0] ? E(A.tn(c, l[0])) : "Fora da turma"}</b><small>${FN[i].n}</small></th>${K.map(k => { const v = met(p, i, k, T); return `<td>${v != null && v > 0 && v === mx[k] ? `<b class="mx">${fm(k, v)}</b>` : fm(k, v)}</td>` }).join("")}</tr>`).join("")}</tbody></table></div>`;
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
    return `<section class="cpk-card"><h5>Destaques da turma</h5><p class="muted cpk-leg">Maior média por partida em cada métrica${M >= MIN ? `, entre quem tem ${MIN} partidas ou mais` : ""}. Cada função puxa para um lado, então é para conhecer o time, não para comparar.</p><div class="wr-ds">${O.map(([n, b, k]) => `<button data-wr="quem:${b.id}">${A.av(c, b.id)}<span><small>${n}</small><b>${E(A.tn(c, b.id))}</b></span><em>${fm(k, b.r.mt[k])}</em></button>`).join("")}</div></section>`;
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
      if (!l[0]) return; const n = nota(c, p, i), x = C[i], k = classe(c, l); if (!n) return; const o = [], q = z => n.I.find(y => y.k === z), Z = n.I.filter(y => y.w >= .09 && y.k !== "det").sort((a, b) => b.c - a.c), b = Z[0], m = Z[Z.length - 1];
      const F = { dmg: y => `causou ${pc(y.v)} do dano do time, e o esperado era ${pc(y.m)}`, k: y => `fez ${pl(y.v, "abate", "abates")}, e o esperado era ${virg(y.m)}`, d: y => `morreu ${pl(y.v, "vez", "vezes")}, e o esperado neste ritmo era ${virg(y.m)}`, a: y => `deu ${pl(y.v, "assistência", "assistências")}, e o esperado era ${virg(y.m)}`, sof: y => `segurou ${pc(y.v)} do dano recebido pelo time, e o esperado era ${pc(y.m)}`, cura: y => `fez ${pc(y.v)} da cura e escudo do time, e o esperado era ${pc(y.m)}` };
      if (k) o.push(`${CL[k][0]}: o papel é ${CL[k][1]}.`); if (b && b.q > .45) o.push(`Foi bem porque ${F[b.k](b)}.`); if (m && m !== b && m.q < -.45) o.push(`Pesou contra: ${F[m.k](m)}.`); if ((!b || b.q <= .45) && (!m || m.q >= -.45)) o.push("Ficou perto do esperado em tudo.");
      const dt = q("det"); if (dt) { const M = dt.L.filter(y => y.p >= .08).sort((a, b) => b.q - a.q), b1 = M[0], m1 = M[M.length - 1], nm = y => DT[y.k].n.toLowerCase(); if (b1 && b1.q > .8) o.push(`Destaque em ${nm(b1)}.`); if (m1 && m1 !== b1 && m1.q < -.8) o.push(`Ficou devendo em ${nm(m1)}.`) }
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
    const tx = { dmg: x => `${pc(x.v)} do dano do time (comum: ${pc(x.m)})`, k: x => `${x.v} de ${n.T.k} do time (comum: ${virg(x.m)})`, d: x => `${x.v} (comum neste ritmo: ${virg(x.m)})`, a: x => `${x.v} em ${n.T.k} abates do time (comum: ${virg(x.m)})`, sof: x => `${pc(x.v)} do que o time sofreu (comum: ${pc(x.m)})`, cura: x => `${pc(x.v)} da cura e escudo do time (comum: ${pc(x.m)})`, det: x => `<details class="wr-dt"><summary>Ver os ${x.L.length} detalhes</summary>${x.L.slice().sort((a, b) => b.p * b.q - a.p * a.q).map(y => `<span class="${Math.abs(y.q) < .35 ? "" : y.q > 0 ? "up" : "dn"}">${DT[y.k].n}: ${y.k === "conv" ? virg(y.v) : y.v < 10 ? Math.round(y.v) : mil(y.v)}${y.k === "rdrag" ? "" : ` (comum: ${y.k === "conv" || y.m < 10 ? virg(y.m) : mil(y.m)})`}</span>`).join("")}</details>` };
    A.dlg(`Nota de ${A.tn(c, l[0])}`, `<div class="cpk-ntt">${A.chipN(n.tot)}<p>${FN[i].n}${l[1] ? `, ${E(l[1])}` : ""}. Uma partida comum da função vale ${virg(BASE)}; cada item soma ou tira.</p></div><ul class="wr-x">${n.I.map(x => `<li><span><b>${IT.find(y => y[0] === x.k)[2]} <em>peso ${Math.round(x.w * 100)}%</em></b><small>${tx[x.k](x)}</small></span>${c1(x.c)}</li>`).join("")}<li><span><b>Resultado</b><small>${p.w ? "Vitória" : "Derrota"}</small></span>${c1(n.res)}</li></ul>${classe(c, l) ? `<p class="muted cpk-leg">${CL[classe(c, l)][0]}: o esperado já leva em conta o estilo do campeão e os outros quatro do time.</p>` : ""}`);
  }

  /* ---------- Lançar ---------- */
  const estOpt = (c, l) => { const x = champ(c, l[1]); return `<option value="">Automático${x ? ` (${CL[x.c][0].toLowerCase()})` : ""}</option>${Object.keys(CL).map(k => `<option value="${k}" ${l[6] === k ? "selected" : ""}>${CL[k][0]}</option>`).join("")}` };
  const novo = () => ({ id: "", d: dia(0), w: null, pl: [null, null], j: FN.map(() => ["", "", null, null, null, null, "", null, null, null, null]), av: [] });
  function lancar(c) {
    const f = W.f = W.f && W.f.cid === c.id ? W.f : { ...novo(), cid: c.id }, S1 = q => f.j.reduce((a, l) => a + (l[q] || 0), 0), opt = (l, i) => `<option value="">Fora da turma</option>${c.teams.map(t => `<option value="${t.id}" ${l[0] === t.id ? "selected" : ""}>${E(t.n)}</option>`).join("")}`;
    return `${f.id ? `<div class="cpk-sub"><button class="cpk-back" data-wr="cancela">${A.ico("volta")}<span>Cancelar</span></button><h4>Corrigir partida</h4><div></div></div>` : ""}
      <section class="cpk-card wr-up"><h5>Ler dos prints</h5><p class="muted cpk-leg">Mande de uma vez os prints da mesma partida, em qualquer ordem: o placar e as telas de Estatísticas. O placar e a tela Geral já dão a nota; as outras completam as métricas.</p>${W.busy ? `<p class="wr-bz" role="status">${E(W.busy)}</p>` : `<label class="btn ghost cpk-up">${A.ico("mais")} ${f.tl ? "Adicionar prints" : "Escolher prints"}<input type="file" accept="image/*" multiple data-wr-file class="cpk-sr"></label>`}${f.tl ? `<ol class="wr-tls" aria-label="Telas lidas">${TL.map((n, i) => { const t = f.tl.find(x => x.q === i); return `<li class="${t ? "ok" : ""}">${t && t.im ? `<img src="${t.im}" alt="">` : "<i></i>"}<span>${i + 1}. ${n}</span></li>` }).join("")}</ol>` : ""}</section>
      ${f.av.length ? `<div class="${f.ruim || !f.nk ? "cpk-warn" : "wr-ok"} wr-av">${f.av.map(E).join("<br>")}</div>` : ""}
      <section class="cpk-card"><div class="wr-fh"><label class="cpk-f"><span>Data</span><input type="date" data-wr-d value="${f.d}" max="${dia(0)}"></label><div class="cpk-f"><span>Resultado</span><div class="cpk-chips"><button data-wr="res:1" aria-pressed="${f.w === 1}">Vitória</button><button data-wr="res:0" aria-pressed="${f.w === 0}">Derrota</button></div></div>
        <div class="cpk-f"><span>Placar de abates (opcional)</span><div class="wr-pl"><input class="cpk-n" inputmode="numeric" data-wr-pl="0" value="${f.pl[0] ?? ""}" placeholder="${S1(2) || "nós"}" aria-label="Abates do nosso time"><i>×</i><input class="cpk-n" inputmode="numeric" data-wr-pl="1" value="${f.pl[1] ?? ""}" placeholder="${S1(3) || "eles"}" aria-label="Abates do time deles"></div></div></div>
      <p class="muted cpk-leg">Com os cinco preenchidos o placar sai sozinho. Faltou alguém de fora da turma? Coloque o placar, que já dá nota. O dano só entra com o dos cinco.</p>
      <datalist id="wr-camp">${CAMP.map(x => `<option value="${E(x)}">`).join("")}</datalist>
      <div class="wr-f">${f.j.map((l, i) => `<fieldset><legend>${FN[i].n}</legend><select data-wr-j="${i}:0" aria-label="Quem jogou de ${FN[i].n}">${opt(l, i)}</select><div class="wr-cp">${f.th && f.th[i] ? `<img src="${f.th[i]}" alt="Retrato lido do print">` : ""}<input data-wr-j="${i}:1" list="wr-camp" value="${E(l[1])}" placeholder="Campeão" maxlength="24" autocomplete="off" aria-label="Campeão de ${FN[i].n}"></div>${f.au && f.au[i] && l[1] ? `<small class="wr-au">Reconhecido pelo retrato</small>` : f.th && f.th[i] && !l[1] ? `<small class="wr-au n">Quem é? Diga uma vez e o site reconhece nas próximas.</small>` : ""}
        <div class="wr-nu">${[[2, "Abates"], [3, "Mortes"], [4, "Assist."], [5, "Dano"]].map(([q, n]) => `<label><span>${n}</span><input class="cpk-n" inputmode="numeric" data-wr-j="${i}:${q}" value="${l[q] ?? ""}"></label>`).join("")}</div>
        <details><summary>Outras estatísticas (opcional)</summary><div class="wr-nu tr">${[[7, "Sofrido"], [8, "Cura/escudo"], [9, "Ouro"]].map(([q, n]) => `<label><span>${n}</span><input class="cpk-n" inputmode="numeric" data-wr-j="${i}:${q}" value="${l[q] ?? ""}"></label>`).join("")}${XK.map(k => `<label><span>${MT[k][0]}</span><input class="cpk-n" inputmode="numeric" data-wr-x="${i}:${k}" value="${(l[10] || {})[k] ?? ""}"></label>`).join("")}</div></details>
        <label class="wr-es"><span>Estilo</span><select data-wr-es="${i}">${estOpt(c, l)}</select></label></fieldset>`).join("")}</div>
      <div class="cpk-acts"><button class="btn" data-wr="salva">${f.id ? "Salvar correção" : "Salvar partida"}</button>${f.id ? "" : `<button class="btn ghost" data-wr="limpa">Limpar</button>`}</div></section>`;
  }
  async function salva(c) {
    const f = W.f; if (f.w == null) return toast("Marque se foi vitória ou derrota."); if (!/^20\d\d-\d\d-\d\d$/.test(f.d) || f.d > dia(0)) return toast("Confira a data da partida.");
    const Q = f.j.filter(l => l[0]); if (!Q.length) return toast("Escolha pelo menos uma pessoa da turma."); const rep = Q.map(l => l[0]).find((x, i, a) => a.indexOf(x) !== i); if (rep) return toast(`${A.tn(c, rep)} está em duas funções.`);
    const fal = Q.find(l => l[2] == null || l[3] == null || l[4] == null); if (fal) return toast(`Faltam abates, mortes ou assistências de ${A.tn(c, fal[0])}.`);
    const p = { id: f.id || A.uid(), d: f.d, w: f.w, j: f.j.map(l => l.slice(0, 11)), at: f.at || Date.now() }; if (f.t) p.t = f.t; if (f.fp && f.fp.some((x, z) => x && !p.j[z][1])) p.f = f.fp.map((x, z) => p.j[z][1] ? null : x); if (f.pl[0] != null || f.pl[1] != null) p.pl = f.pl.slice(); const T = total(p), D = [];
    if (T.k != null) { const s = f.j.reduce((a, l) => a + (l[2] || 0), 0); if (f.pl[0] != null && s > f.pl[0]) D.push(`os abates somam ${s}, mais que o placar (${f.pl[0]})`); f.j.forEach((l, i) => { if (l[2] != null && l[4] != null && l[2] + l[4] > T.k) D.push(`${l[0] ? A.tn(c, l[0]) : FN[i].n} tem mais abates e assistências (${l[2] + l[4]}) do que o time tem de abates (${T.k})`) }) }
    const ig = x => JSON.stringify([x.w, x.j.map(l => l.slice(2, 6))]); if (dados(c).ps.some(x => x.id !== p.id && x.d === p.d && ig(x) === ig(p))) D.push("já existe uma partida igual neste dia");
    if (D.length && !(await A.PERG(`Salvar mesmo assim? Confira: ${D.slice(0, 3).join("; ")}.`))) return;
    const R = dados(c), i = R.ps.findIndex(x => x.id === p.id); if (i < 0) R.ps.push(p); else R.ps[i] = p; if (f.nk) f.nk.forEach((k, z) => { const t = p.j[z][0] && c.teams.find(x => x.id === p.j[z][0]); if (t && k && quem(c, k) !== t.id && !quem(c, k)) t.al = (t.al || []).concat(k).slice(-12) }); W.f = null; W.pid = p.id; A.S.tab = "partidas"; p.j.forEach(l => { const k = nz(l[1]); if (k && !DB[k] && NOVOS[k]) (R.ch = R.ch || {})[k] = NOVOS[k] });
    let ens = 0; if (f.fp) f.fp.forEach((x, z) => { if (x && p.j[z][1]) ens += aprende(c, p.j[z][1], x) }); const at = ens ? completa(c) : 0;
    A.touch(c); A.render(); A.topo(); toast((i < 0 ? "Partida salva." : "Partida corrigida.") + (ens ? ` ${pl(ens, "retrato novo guardado", "retratos novos guardados")}.` : "") + (at ? ` Preenchi o campeão em ${pl(at, "lugar", "lugares")} de partidas antigas.` : ""));
  }
  /* ---------- retratos: o site aprende o rosto de cada campeão ----------
     Tudo no aparelho, sem IA: acha os círculos na tela, reduz cada retrato a 10x10 cores e compara com os que a turma já nomeou (c.wr.rt).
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
  async function prints(c, files) {
    const F = files.filter(f => /^image\//.test(f.type)).slice(0, 8); if (!F.length || W.busy) return; if (!user || !sb) return toast("Entre na sua conta para ler prints."); let er = "", ok = 0; const tl = [], ant = W.f && !W.f.id && W.f.tl ? W.f : null;
    const diz = () => { W.busy = `Lendo os prints: ${ok} de ${F.length}…`; if (S_ok(c)) { const e = document.querySelector(".wr-bz"); if (e) e.textContent = W.busy; else A.render() } }; diz();
    /* de 2 em 2, ao mesmo tempo: mais rápido, e se um envio falhar os outros valem */
    const lote = async (L, vez = 0) => {
      try {
        const images = []; for (const f of L) images.push({ mime: "image/jpeg", data: await A.b64(await A.paraIA(f)) }); let tm;
        const { data, error } = await Promise.race([sb.functions.invoke("enzola-prints", { body: { mode: "wr", images } }), new Promise((_, no) => { tm = setTimeout(() => no({ code: "lento" }), 100000) })]).finally(() => clearTimeout(tm)); if (error) { let k = "falha"; try { k = (await error.context.json()).error || k } catch (e) { } throw { code: k } } if (!data || !Array.isArray(data.wr2)) throw { code: "antigo" };
        for (let i = 0; i < L.length; i++) { const t = data.wr2[i]; if (t) tl.push({ ...t, im: await mini(L[i]) }) } ok += L.length; diz();
      } catch (e) { const k = e && e.code || "falha"; if (!vez && !["antigo", "limite_dia", "sem_chave", "login"].includes(k)) { if (k === "calma" || k === "cota") await new Promise(z => setTimeout(z, 15000)); return lote(L, 1) } if (!e || !e.code) console.warn(e); er = er || k }
    };
    const LT = []; for (let i = 0; i < F.length; i += 2) LT.push(F.slice(i, i + 2)); let ret = ant ? ant.ret : null;
    const rt = (async () => { for (const f of F) { try { const x = await retratos(f); if (x && (!ret || x.s > ret.s)) ret = { ...x.l, s: x.s } } catch (e) { console.warn(e) } } })(); await Promise.all([rt, ...LT.map(L => lote(L))]);
    W.busy = ""; if (tl.length) preenche(c, tl, ret, ant); if (S_ok(c)) A.render(); if (er) toast(er === "antigo" ? "O leitor de prints do servidor é o antigo. Atualize a função enzola-prints no Supabase." : tl.length ? "Alguns prints não foram lidos. Mande de novo só os que faltam." : A.ERR[er] || "Não consegui ler agora. Tente de novo ou lance à mão.");
  }
  const S_ok = c => A.S.cur === c.id;
  /* as duas telas mostram os times na mesma ordem, e a ordem é a das funções: Barão, Selva, Meio, Dragão e Suporte */
  function quem(c, n) {
    const k = A.nl(n); if (!k) return ""; const T = c.teams.map(t => { const p = A.turma.find(p => A.nl(p[0]) === A.nl(t.n)); return [t.id, [t.n, ...(t.al || []), ...(p ? p.slice(1) : [])].map(A.nl).filter(Boolean)] }), e = T.find(t => t[1].includes(k)); if (e) return e[0];
    const L = T.filter(t => t[1].some(a => Math.min(a.length, k.length) >= 6 && Math.abs(a.length - k.length) <= 3 && (a.startsWith(k) || k.startsWith(a)))); return L.length === 1 ? L[0][0] : "";
  }
  const cheia = t => t.l.reduce((a, x) => a + x.v.filter(v => v != null).length, 0);
  function preenche(c, novas, ret, ant) {
    const av = [], dif = []; let T = novas.filter(t => t.q >= 0 && t.l.length); const fora = novas.length - T.length;
    /* prints de partidas diferentes: vale o placar que mais aparece */
    const ch = t => t.ab ? t.ab.join("x") : "", cont = {}; T.forEach(t => { if (ch(t)) cont[ch(t)] = (cont[ch(t)] || 0) + 1 }); const pl0 = Object.keys(cont).sort((a, b) => cont[b] - cont[a])[0] || ""; const outra = T.filter(t => ch(t) && ch(t) !== pl0); T = T.filter(t => !outra.includes(t));
    if (ant && (!pl0 || !ant.pl0 || ant.pl0 === pl0)) T = [...ant.tl, ...T]; else ant = null;
    const P = {}; T.forEach(t => { if (!P[t.q] || cheia(t) >= cheia(P[t.q])) P[t.q] = t }); T = Object.values(P).sort((a, b) => a.q - b.q);   // na ordem do jogo, uma de cada
    const f = { ...novo(), cid: c.id, d: W.f ? W.f.d : dia(0), id: W.f ? W.f.id : "", at: W.f && W.f.at, tl: T, pl0, ret }; const velho = ant && ant.j; W.f = f;
    if (!T.length) { f.tl = null; f.av = ["Não reconheci estes prints. Mande o placar e as telas de Estatísticas da partida."]; f.ruim = 1; return }
    const G = {}; let ab = null, res = null, seg = null, meu = null;
    T.forEach(t => { if (t.ab && !ab) ab = t.ab; if (t.res != null && res == null) res = t.res; if (t.seg && !seg) seg = t.seg; t.l.forEach(x => { if (x.eu && meu == null) meu = x.lado; const g = G[x.lado * 5 + x.pos] = G[x.lado * 5 + x.pos] || { V: {}, PC: {} }; if ((x.nick || "").length > (g.nick || "").length) g.nick = x.nick; if (x.ch && !g.ch) g.ch = x.ch; COL[t.q].forEach((k, z) => { if (x.v[z] != null) (g.V[k] = g.V[k] || []).push(x.v[z]); if (x.pc[z] != null && g.PC[k] == null) g.PC[k] = x.pc[z] }) }) });
    const n = l => [0, 1, 2, 3, 4].filter(i => G[l * 5 + i] && quem(c, G[l * 5 + i].nick)).length; if (meu == null) meu = n(1) > n(0) ? 1 : 0; const N = [0, 1, 2, 3, 4].map(i => G[meu * 5 + i] || { V: {}, PC: {} }), usado = new Set(), nm = (g, i) => g.nick || FN[i].n;
    /* o mesmo número aparece em mais de uma tela: vale o que mais se repete, e a diferença vira aviso */
    N.forEach((g, i) => { g.x = {}; Object.entries(g.V).forEach(([k, L]) => { const q = {}; L.forEach(v => { q[v] = (q[v] || 0) + 1 }); const O = Object.keys(q).sort((a, b) => q[b] - q[a]); g.x[k] = +O[0]; if (O.length > 1 && q[O[0]] === q[O[1]]) dif.push(`${(MT[k] || [k])[0].toLowerCase()} de ${nm(g, i)} aparece como ${O.slice(0, 2).map(v => mil(+v)).join(" e ")}`) }) });
    if (res != null) f.w = res; if (ab) f.pl = meu ? [ab[1], ab[0]] : ab.slice(); if (seg) f.t = seg;
    /* sem o placar, as outras telas permitem deduzir abates, mortes e assistências */
    if (!P[0]) { const K = N.every(g => g.x.k != null) ? N.reduce((a, g) => a + g.x.k, 0) : null; N.forEach(g => { const x = g.x; if (x.d == null && x.sof && x.spm) x.d = Math.round(x.sof / x.spm) - 1; if (x.a == null && K && x.part != null && x.k != null) x.a = Math.max(0, Math.round(x.part / 100 * K) - x.k) }) }
    f.fp = [0, 1, 2, 3, 4].map(i => ret && ret[meu] && ret[meu][i] ? ret[meu][i].fp : null); f.th = [0, 1, 2, 3, 4].map(i => ret && ret[meu] && ret[meu][i] ? ret[meu][i].th : ""); f.au = [];
    f.j = N.map((g, i) => {
      let t = quem(c, g.nick); if (usado.has(t)) t = ""; if (!t && velho) t = velho[i][0]; if (t) usado.add(t); const fp = f.fp[i], rec = fp && reconhece(c, fp), z = champ(c, g.ch), ch = velho && velho[i][1] ? velho[i][1] : rec ? rec.n : z ? z.n : ""; f.au.push(rec && rec.n === ch ? 1 : 0);
      const x = g.x, X = {}; XK.forEach(k => { if (x[k] != null) X[k] = x[k] }); return [t, ch, x.k ?? null, x.d ?? null, x.a ?? null, x.dmg ?? null, velho ? velho[i][6] : "", x.sof ?? null, x.cura ?? null, x.ouro ?? null, Object.keys(X).length ? X : null];
    }); f.nk = N.map(g => g.nick || "");
    /* prova real: somas, porcentagens e as contas que o próprio jogo faz */
    const so = q => f.j.every(l => l[q] != null) ? f.j.reduce((a, l) => a + l[q], 0) : null, K = so(2), M = so(3), perto = (a, b, t = 1.01) => Math.abs(a - b) <= t, spc = [["dmg", 5, "o dano"], ["sof", 7, "o dano sofrido"], ["cura", 8, "a cura"], ["ouro", 9, "o ouro"]].map(x => [...x, so(x[1])]), pre = N.every(g => g.x.pre != null) ? N.reduce((a, g) => a + g.x.pre, 0) : 0; let ct = 0; const ve = (certo, t) => { ct++; if (!certo) dif.push(t) };
    if (ab && K != null) ve(K === f.pl[0], `os abates somam ${K} e o placar diz ${f.pl[0]}`); if (ab && M != null) ve(M === f.pl[1], `as mortes somam ${M} e o placar diz ${f.pl[1]}`);
    N.forEach((g, i) => {
      const l = f.j[i], x = g.x, w = nm(g, i); spc.forEach(([k, q, t, S1]) => { if (S1 && g.PC[k] != null) ve(perto(l[q] / S1 * 100, g.PC[k]), `${t} de ${w} não bate com ${g.PC[k]}%`) }); if (pre && g.PC.pre != null) ve(perto(x.pre / pre * 100, g.PC.pre), `o dano antes da mitigação de ${w} não bate com ${g.PC.pre}%`);
      if (P[0] && K && x.part != null && l[4] != null) ve(perto((l[2] + l[4]) / K * 100, x.part), `abates e assistências de ${w} não batem com ${x.part}% de participação`);
      if (P[0] && x.spm != null && x.sof != null && l[3] != null) ve(perto(x.sof / (l[3] + 1), x.spm, 1.5), `o dano sofrido por morte de ${w} não bate`);
      [["conv", 5, spc[0][3], "a conversão de dano"], ["convs", 7, spc[1][3], "a conversão de dano sofrido"]].forEach(([k, q, S1, t]) => { if (x[k] != null && S1 && spc[3][3] && l[9]) ve(perto(l[q] / S1 / (l[9] / spc[3][3]), x[k], .08), `${t} de ${w} não bate`) });
      if (x.solo != null && l[2] != null) ve(x.solo <= l[2], `${w} tem mais abates solo do que abates`); if (x.pre != null && x.sof != null) ve(x.pre >= x.sof, `o dano sofrido de ${w} é maior que o de antes da mitigação`); if (l[9] && ["gk", "gt", "gm", "ge"].every(k => x[k] != null)) ve(x.gk + x.gt + x.gm + x.ge <= l[9], `as partes do ouro de ${w} passam do total`);
    });
    f.ct = ct; const fal = [0, 1, 2, 3, 4, 5, 6].filter(i => !P[i]);
    av.push(dif.length ? `Confira ${dif.length === 1 ? "este ponto" : `estes ${dif.length} pontos`}: ${dif.slice(0, 5).join("; ")}.` : ct ? `${T.length === 1 ? "1 tela lida" : `${T.length} telas lidas`} e ${ct} contas conferidas: tudo bate.` : `${T.length === 1 ? "1 tela lida" : `${T.length} telas lidas`}. Confira os números.`);
    if (fal.includes(0) && f.j.every(l => l[2] != null && l[3] != null && l[4] != null)) av.push("Sem o placar, deduzi mortes e assistências pelas outras telas. Confira."); else if (fal.includes(0)) av.push("Falta o placar, que tem abates, mortes e assistências."); if (so(5) == null) av.push("Falta o dano: mande a tela Geral ou Dano causado.");
    if (outra.length) av.push(`${outra.length === 1 ? "1 print é" : `${outra.length} prints são`} de outra partida e ficou de fora.`); if (fora) av.push(`${fora === 1 ? "1 imagem não é" : `${fora} imagens não são`} de uma tela que o site usa.`);
    const sem = f.j.map((l, i) => l[0] ? "" : f.nk[i]).filter(Boolean); if (sem.length) av.push(`Não reconheci ${sem.join(", ")}. Se for da turma, escolha o nome no lugar dele: o nick fica guardado para a próxima vez.`); f.av = av; f.ruim = dif.length ? 1 : 0;
  }

  /* ---------- Pesos ---------- */
  function pesosHTML(c) {
    const K = [["dmg", "Dano"], ["k", "Abates"], ["d", "Mortes"], ["a", "Assist."], ["sof", "Sofrido"], ["cura", "Cura"], ["det", "Detalhes"]];
    return `<div class="cpk-form"><p class="muted cpk-leg">Quanto cada número vale na nota de cada função, em %. Mudou aqui, todas as notas são refeitas.</p><div class="cpk-scr"><table class="cpk-st wr-pe"><thead><tr><th></th>${K.map(k => `<th>${k[1]}</th>`).join("")}<th>Soma</th></tr></thead><tbody>${FN.map((f, i) => { const p = pesos(c, i); return `<tr><th>${f.n}</th>${K.map(([k, n]) => `<td><input class="cpk-n" inputmode="numeric" data-wr-pe="${i}:${k}" value="${p[k]}" aria-label="${n} para ${f.n}"></td>`).join("")}<td>${soma(p)}</td></tr>` }).join("")}</tbody></table></div><p class="muted cpk-leg">Se a soma não der 100, a proporção é ajustada sozinha. Dano sofrido e cura têm peso pequeno e valores provisórios até calibrar com as partidas de vocês. No Suporte, tanque é medido pelo dano sofrido e encantador pela cura. Detalhes junta visão, sentinelas, dragões, controle de grupo, farm, dano a estruturas, abates solo e outros, e só entra quando os prints dessas telas foram enviados.</p>
      ${FN.map(f => `<p class="cpk-leg"><b>${f.n}:</b> <span class="muted">${f.o}</span></p>`).join("")}<button class="btn ghost sm" data-wr="pzero"${c.wr && c.wr.pe ? "" : " hidden"}>Voltar aos pesos sugeridos</button></div>`;
  }

  /* ---------- ligação com o pk-camp.js ---------- */
  function html(c, tab) { return tab === "lancar" ? lancar(c) : tab === "partidas" ? partidas(c) : equipe(c) }
  async function click(b, c) {
    const s = b.dataset.wr, i = s.indexOf(":"), a = i < 0 ? s : s.slice(0, i), v = i < 0 ? "" : s.slice(i + 1), vai = () => { A.render(); A.topo() };
    if (a === "tv") { W.tv = v; A.render() } else if (a === "per") { W.per = v; A.render() } else if (a === "fn") { W.fn = +v; A.render() } else if (a === "quem") { W.who = v; W.fn = -1; vai() } else if (a === "nota") { const [p, j] = v.split(":"); explica(c, p, j) }
    else if (a === "ver") { W.pid = v; A.S.tab = "partidas"; vai() } else if (a === "mais") { W.n += 20; A.render() } else if (a === "nova") { W.f = null; A.S.tab = "lancar"; vai() }
    else if (A.ro) return; else if (a === "res") { W.f.w = +v; A.render() } else if (a === "salva") salva(c); else if (a === "limpa" || a === "cancela") { const ed = W.f && W.f.id; W.f = null; if (ed) { W.pid = ed; A.S.tab = "partidas" } vai() }
    else if (a === "edita") { const p = dados(c).ps.find(x => x.id === v); if (p) { W.f = { ...novo(), ...JSON.parse(JSON.stringify(p)), pl: (p.pl || [null, null]).slice(), cid: c.id, av: [], fp: (p.f || []).slice(), f: undefined }; A.S.tab = "lancar"; vai() } }
    else if (a === "apaga") { if (!(await A.PERG("Apagar esta partida? Os números dela saem das estatísticas."))) return; c.wr.ps = c.wr.ps.filter(x => x.id !== v); W.pid = ""; A.touch(c); vai(); toast("Partida apagada.") }
    else if (a === "pzero") { delete c.wr.pe; A.touch(c); A.render() }
  }
  const inteiro = (t, max) => { const s = String(t.value).trim().toLowerCase(), m = /^(\d+(?:[.,]\d+)?)\s*(?:k|mil)$/.exec(s), n = m ? Math.round(parseFloat(m[1].replace(",", ".")) * 1000) : s.replace(/[.\s]/g, "") === "" ? null : Number(s.replace(/[.\s]/g, "")), v = n == null || !Number.isFinite(n) || n < 0 ? null : Math.min(max, Math.round(n)); t.value = v ?? ""; return v };
  function change(t, c) {
    const D = t.dataset; if ("wrQuem" in D) { W.who = t.value; W.fn = -1; t.blur(); A.render(); return true } if (A.ro) return false; const f = W.f;
    if ("wrFile" in D) { const L = [...t.files]; t.value = ""; prints(c, L); return true }
    if ("wrPe" in D) { const [i, k] = D.wrPe.split(":"), R = dados(c), v = inteiro(t, 100) ?? 0; R.pe = FN.map((_, z) => ({ ...pesos(c, z) })); R.pe[+i][k] = v; if (!soma(R.pe[+i])) { R.pe[+i] = { ...FN[+i].p }; toast("Deixe pelo menos um peso.") } A.touch(c); const q = R.pe[+i], tr = t.closest("tr"); if (tr) { tr.lastElementChild.textContent = soma(q); tr.querySelectorAll("[data-wr-pe]").forEach(e => { e.value = q[e.dataset.wrPe.split(":")[1]] }) } const z = document.querySelector("[data-wr=pzero]"); if (z) z.hidden = false; return true }
    if (!f) return false; if ("wrD" in D) { f.d = t.value; return true } if ("wrPl" in D) { f.pl[+D.wrPl] = inteiro(t, 200); return true }
    if ("wrEs" in D) { f.j[+D.wrEs][6] = CL[t.value] ? t.value : ""; return true }
    if ("wrX" in D) { const [i, k] = D.wrX.split(":"), l = f.j[+i], v = inteiro(t, 9999999); l[10] = { ...(l[10] || {}) }; if (v == null) delete l[10][k]; else l[10][k] = v; if (!Object.keys(l[10]).length) l[10] = null; return true }
    if ("wrJ" in D) { const [i, q] = D.wrJ.split(":").map(Number), l = f.j[i]; if (q === 0) l[0] = t.value; else if (q === 1) { l[1] = t.value.trim().slice(0, 24); const z = champ(c, l[1]), pinta = () => { const e = document.querySelector(`[data-wr-es="${i}"]`); if (e) e.innerHTML = estOpt(c, l) }; if (z) t.value = l[1] = z.n; pinta(); if (l[1] && !z) buscaRiot(c, l[1]).then(x => { if (x && W.f === f && nz(f.j[i][1]) === nz(x.n)) { l[1] = x.n; if (t.isConnected) t.value = x.n; pinta() } }) } else l[q] = inteiro(t, q >= 5 ? 9999999 : 99); return true }
    return false;
  }
  function volta() { if (W.pid && A.S.tab === "partidas") { W.pid = ""; return true } if (W.who && A.S.tab === "equipe") { W.who = ""; return true } return false }
  const zera = () => { Object.assign(W, { who: "", fn: -1, per: "", pid: "", f: null, n: 20 }) };
  const tabela = c => comR(c).map(x => ({ id: x.id, f: FN[x.r.fn].n, r: x.r }));
  const foto = c => { const T = tabela(c); return [{ nr: 1, head: ["", "Jogador", "Função", "Partidas", "Vitórias", "K / M / A", "KDA", "Particip.", "Dano", "Nota"], ids: T.map(x => x.id), rows: T.map(x => ["", A.tn(c, x.id), x.f, x.r.n, pc(x.r.w / x.r.n), `${virg(x.r.k)} / ${virg(x.r.d)} / ${virg(x.r.a)}`, virg(x.r.kda), pc(x.r.part), x.r.pd == null ? "–" : pc(x.r.pd), virg(x.r.nota)]), big: 9 }] };
  const texto = c => `\nComo está cada um (nota pela função, 6,8 = comum):\n` + tabela(c).map(x => `${A.tn(c, x.id)}, ${x.f}: nota ${virg(x.r.nota)}, ${pl(x.r.n, "partida", "partidas")}, ${pc(x.r.w / x.r.n)} de vitórias, ${virg(x.r.k)}/${virg(x.r.d)}/${virg(x.r.a)}`).join("\n") + "\n";
  const descreve = (a, b) => { const M = c => Object.fromEntries(((c.wr || {}).ps || []).map(p => [p.id, p])), X = M(a), Y = M(b), o = [], q = (n, v) => { if (n) o.push(`${pl(n, "partida", "partidas")} ${v}${n > 1 ? "s" : ""}`) }; q(Object.keys(Y).filter(i => !X[i]).length, "lançada"); q(Object.keys(X).filter(i => !Y[i]).length, "apagada"); q(Object.keys(Y).filter(i => X[i] && JSON.stringify(X[i]) !== JSON.stringify(Y[i])).length, "corrigida"); if (JSON.stringify((a.wr || {}).pe) !== JSON.stringify((b.wr || {}).pe)) o.push("Pesos da nota"); return o };
  window.PKWR = { usa(a) { A = a }, html, click, change, pesosHTML, volta, zera, foto, texto, descreve, nota, analise, met, MT, detalhes, retratos, parecido, reconhece, FN, W };
})();
