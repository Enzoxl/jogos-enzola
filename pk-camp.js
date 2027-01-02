/* Pacote Enzola — Criador de Campeonato.
   Formatos: pontos corridos (só ida ou ida e volta), mata-mata (com folgas e disputa de 3º lugar) e grupos + mata-mata.
   Pontuação personalizada (qualquer jogo): critérios com o valor que a pessoa quiser, lançados por partida ou por dia, com N/A.
   Moderadores: o campeonato vai para a tabela camps e quem é moderador também altera. Prints: a função enzola-prints lê e a pessoa confere.
   Free Fire 4x4: 3 prints por partida viram o desempenho individual de cada jogador (informações, comparação X vs X e foto à escolha).
   Placar direto na tela, tabela de classificação, chaveamento, campeão com festa e texto para compartilhar.
   Salvo no aparelho e na conta (tabela game_saves, jogo "camp"). */
(function () {
  const ESP = [["🎯", "Personalizada"], ["⚽", "Futebol"], ["🏀", "Basquete"], ["🏐", "Vôlei"], ["🎮", "Videogame"], ["♟️", "Xadrez"], ["🏓", "Ping-pong"], ["🃏", "Truco"], ["🏆", "Outro"]];
  const FMT = { liga: ["📋", "Pontos corridos", "Todo mundo joga contra todo mundo. Campeão é quem fizer mais pontos."], mata: ["⚔️", "Mata-mata", "Perdeu, tá fora. Chaveamento até a grande final."], grupos: ["🧩", "Grupos + mata-mata", "Fase de grupos estilo Copa, e os 2 melhores de cada grupo vão para o mata-mata."], pontos: ["🎯", "Pontuação personalizada", "Para qualquer jogo: você cria o que vale ponto (kill, vitória, gol, tempo, colocação…) e quanto vale."], wr: ["🎮", "Wild Rift (ranqueada do grupo)", "Não é disputa: acompanha o desempenho de cada um, com nota conforme a função (Barão, Selva, Meio, Dragão e Suporte)."], br: ["🔥", "Free Fire (ranqueada do grupo)", "Não é disputa: junta squad, trio e duo e acompanha as estatísticas de cada um, com nota, recordes e comparativo."] };
  /* modelos de pontuação: dia = cada rodada é um dia inteiro (várias partidas somadas) */
  const PRE = {
    zero: ["✏️ Do meu jeito", { dia: false, unit: "Rodada", pos: [], rules: [["Pontos", 1]] }],
    ff: ["🔥 Free Fire 4x4 (3 prints por partida)", { dia: true, ff: 1, unit: "Dia", pos: [], rules: [["Kills", 1], ["Booyah", 10]], bal: "kd" }],
    dia: ["📅 Kills + vitórias por dia", { dia: true, unit: "Dia", pos: [], rules: [["Kills", 1], ["Vitórias", 10]], bal: "kd" }],
    br: ["🎮 Battle royale por partida (colocação + kills)", { dia: false, unit: "Partida", pos: [12, 9, 8, 7, 6, 5, 4, 3, 2, 1], rules: [["Kills", 1]], bal: "kd" }],
    corrida: ["🏁 Corrida", { dia: false, unit: "Corrida", pos: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], rules: [["Volta mais rápida", 1]] }],
    ginc: ["🎪 Gincana", { dia: false, unit: "Prova", pos: [5, 3, 1], rules: [["Ponto extra", 1], ["Penalidade", -1]] }]
  };
  const KEY = () => "pk-camp:" + (user ? user.id : "x");
  const S = { list: [], cur: null, tab: "", rd: 0, view: "home", form: null, ts: 0, meta: {}, q: "", revs: [], busy: null, blob: {}, sep: null, tgt: "", want: "", later: false, sort: "p", diag: "", sub: null, tv: "", open: {}, asc: false, pick: "", it: "", evo: "", ro: 0, pubB: 0, del: {}, arq: {}, verArq: false, pil: [], per: "", ds: "", av: null, avf: "", avn: 0, cd: { f: "feed", cor: 0, per: "", ori: (() => { try { return localStorage.getItem("pk-camp-card-foto") === "original" ? 1 : 0 } catch (e) { return 0 } })() }, hi: null };
  let root = null, cT = 0;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n };
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a };
  const num = v => v === "" || v == null || isNaN(+v) ? null : Math.max(0, Math.min(999, Math.round(+v)));

  /* número de ponto/quantidade: aceita vírgula e negativo */
  const dec = v => { if (v === "" || v == null) return null; const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? Math.max(-99999, Math.min(99999, Math.round(n * 100) / 100)) : null };
  const nf = n => String(Math.round(n * 100) / 100).replace(".", ",");
  const clone = o => JSON.parse(JSON.stringify(o));
  const setCfg = (o, k) => { const p = PRE[k][1]; o.pre = k; o.dia = p.dia; o.unit = p.unit; o.pos = p.pos.slice(); o.rules = p.rules.map(([n, v]) => ({ id: uid(), n, v })); delete o.bal; delete o.ff; if (p.ff) o.ff = 1; if (p.bal) setBal(o, p.bal) };
  /* KD ou saldo na pontuação personalizada: liga dois critérios (a = feitos, b = sofridos). O que faltar é criado valendo 0 ponto. */
  const BAL = { kd: ["💀 KD (kills ÷ mortes)", "KD", /kill|abate|elimin/i, /morte|death/i], saldo: ["⚖️ Saldo (feitos − sofridos)", "Saldo", /^gols?\b(?!.*(sofr|contra|lev))|feit|marcad|pr[óo]|^pontos?$/i, /sofrid|contra|levad/i] };
  const used = (c, id) => !!(c && c.quedas) && c.quedas.some(q => Object.values(q.r).some(x => x.v && x.v[id] != null));
  function setBal(o, t, c) {
    let R = o.rules.slice(); const B = o.bal;
    if (B) R = R.filter(r => !(r.auto && r.v === 0 && [B.a, B.b].includes(r.id) && !used(c, r.id)));   // tira o que foi criado sozinho e ninguém usou
    if (!t) { o.rules = R; delete o.bal; return true }
    const D = BAL[t]; let a = R.find(r => D[2].test(r.n) && !D[3].test(r.n)), b = R.find(r => r !== a && D[3].test(r.n));
    if (R.length + !a + !b > 12) { toast("São no máximo 12 critérios. Tire um para ligar o " + D[1] + "."); return false }
    if (!a) { a = { id: uid(), n: t === "kd" ? "Kills" : "Gols feitos", v: 0, auto: 1 }; R.push(a) }
    if (!b) { b = { id: uid(), n: t === "kd" ? "Mortes" : /ponto/i.test(a.n) ? "Pontos sofridos" : "Gols sofridos", v: 0, auto: 1 }; R.splice(R.indexOf(a) + 1, 0, b) }
    o.rules = R; o.bal = { t, a: a.id, b: b.id }; return true;
  }
  const balOf = c => { const B = c.cfg.bal; return B && BAL[B.t] && B.a !== B.b && c.cfg.rules.some(r => r.id === B.a) && c.cfg.rules.some(r => r.id === B.b) ? B : null };
  const ratio = (t, a, b) => t === "kd" ? (b ? a / b : a) : a - b;
  const balF = (t, v) => v == null ? "–" : t === "kd" ? v.toFixed(2).replace(".", ",") : (v > 0 ? "+" : "") + nf(v);
  const isBR = c => c.fmt === "br", isAc = c => c.fmt === "wr" || isBR(c), temFt = c => c.fmt === "pontos" || isAc(c), MOD = c => c && isAc(c) ? isBR(c) ? window.PKBR : window.PKWR : null;   // acompanhamento do grupo: Wild Rift (pk-camp-wr.js) e Free Fire ranqueado (pk-camp-br.js)
  const isKd = c => c.cfg.sg === "kd";   // pontos corridos e grupos: KD no lugar do saldo

  /* ---------- salvar ---------- */
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY()) || "null"); if (o && Array.isArray(o.list)) { S.list = o.list; S.ts = o.ts || 0; S.meta = o.meta || {}; S.del = o.del || {}; S.arq = o.arq || {}; S.list.forEach(old) } else { S.list = []; S.meta = {}; S.del = {} } } catch (e) { } }
  const local = () => { try { localStorage.setItem(KEY(), JSON.stringify({ list: S.list, ts: S.ts, meta: S.meta, del: S.del, arq: S.arq })) } catch (e) { } };
  function save() {
    S.ts = Date.now(); local();
    if (!user || !sb) return; clearTimeout(cT);
    cT = setTimeout(() => sb.from("game_saves").upsert({ user_id: user.id, game: "camp", data: { list: S.list.filter(c => !S.meta[c.id]), ts: S.ts, del: S.del, arq: S.arq }, updated_at: new Date().toISOString() }).then(() => { }, () => { }), 1500);
  }
  async function cloud() {
    if (!user || !sb) return;
    try {
      const { data } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "camp").maybeSingle();
      const L = data && data.data && data.data.list; if (!Array.isArray(L)) return;
      if (S.perg) await S.perg;
      let ch = 0; const by = Object.fromEntries(S.list.map(c => [c.id, c])), D = data.data.del || {};
      /* lista do que foi apagado, para um aparelho não trazer de volta o que o outro apagou (guardada por 1 ano) */
      { const q = data.data.arq || {}; Object.keys(q).forEach(id => { if (!S.arq[id] || q[id][0] > S.arq[id][0]) { S.arq[id] = q[id]; ch = 1 } }) }
      Object.keys(D).forEach(id => { S.del[id] = Math.max(S.del[id] || 0, D[id]) }); Object.keys(S.del).forEach(id => { if (Date.now() - S.del[id] > 31536e6) delete S.del[id] });
      const morto = c => !S.meta[c.id] && S.del[c.id] && S.del[c.id] >= (c.upd || 0); Object.values(by).forEach(c => { if (morto(c)) { delete by[c.id]; ch = 1 } });
      L.forEach(c => { old(c); if (S.meta[c.id] || morto(c)) return; const m = by[c.id]; if (!m || (c.upd || 0) > (m.upd || 0)) { by[c.id] = c; ch = 1 } });
      if (ch) { S.list = Object.values(by).sort((a, b) => (b.upd || 0) - (a.upd || 0)); const a0 = cur(); if (a0) foto0(a0); local(); soft() }
    } catch (e) { }
  }
  /* leituras que esperam conferência ficam guardadas neste aparelho: fechar a página não joga fora o trabalho da IA */
  const RK = () => "pk-camp-rev:" + (user ? user.id : "x"); let revJ = "";
  function guarda() { if (S.ro || !user) return; try { const j = JSON.stringify({ r: S.revs.filter(r => !r.edit), t: telasDe }); if (j !== revJ) { revJ = j; if (S.revs.length || Object.values(telasDe).some(x => x.length)) localStorage.setItem(RK(), j); else localStorage.removeItem(RK()) } } catch (e) { } }
  function devolve() {
    if (S.revs.length) return; try { const o = JSON.parse(localStorage.getItem(RK()) || "null"); if (!o) return; const viva = (cid, pids) => { const c = S.list.find(x => x.id === cid); return c && pids.every(id => (c.prints || []).some(p => p.id === id && p.st === "novo")) }; S.revs = (o.r || []).filter(r => viva(r.cid, r.pids || [])); Object.keys(o.t || {}).forEach(k => { const L = (o.t[k] || []).filter(t => viva(k, [t.pid])); if (L.length) telasDe[k] = L }) } catch (e) { }
  }
  const cur = () => S.list.find(c => c.id === S.cur);
  const gente = c => c.saiu && c.saiu.length ? c.teams.concat(c.saiu) : c.teams;   // na mesa + quem saiu (os números de quem saiu continuam nas partidas)
  const tn = (c, id) => { const t = gente(c).find(x => x.id === id); return t ? t.n : "?" };
  const touch = c => { if (S.ro) return; histLocal(c); c.upd = Date.now(); save(); if (S.meta[c.id]) pushSoon(c.id) };
  const fechado = c => c.fmt === "pontos" && !!c.fim;   // encerrado: só volta a aceitar lançamento depois de reabrir

  /* ---------- campeonato com moderadores (tabela camps) ---------- */
  const isOwner = c => !S.meta[c.id] || S.meta[c.id].owner === (user && user.id);
  const run = {};   // envio em andamento por campeonato (não é salvo)
  let poll = 0;
  /* texto estável (o banco devolve as chaves em outra ordem) */
  /* a antiga modalidade "Free Fire" virou "Personalizada", e booyah virou vitória */
  function old(c) { if (!c || c.e !== "🔥" || c.fmt === "br") return c; c.e = "🎯"; if (c.cfg && c.cfg.rules) c.cfg.rules.forEach(r => { if (/^booyahs?$/i.test(r.n)) r.n = "Vitórias" }); return c }
  const canon = v => Array.isArray(v) ? "[" + v.map(canon).join() + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ":" + canon(v[k])).join() + "}" : JSON.stringify(v ?? null);
  const same = (a, b) => canon(a) === canon(b);
  /* junta duas versões a partir da última em comum: cada um mexeu numa parte, ficam as duas; se mexeram no mesmo campo, vale a minha */
  function merge3(b, m, t, k) {
    if (same(m, t) || same(b, t)) return m; if (same(b, m)) return t; if (k === "ko" && !b) return t;
    const obj = x => x && typeof x === "object" && !Array.isArray(x);
    if (Array.isArray(m) && Array.isArray(t)) {
      const ided = a => a.every(x => obj(x) && x.id);
      if (ided(m) && ided(t)) {
        const B = Object.fromEntries((Array.isArray(b) ? b : []).map(x => [x.id, x])), M = Object.fromEntries(m.map(x => [x.id, x])), T = Object.fromEntries(t.map(x => [x.id, x])), out = [];
        t.forEach(x => { if (M[x.id]) out.push(merge3(B[x.id], M[x.id], x)); else if (!B[x.id] || !same(B[x.id], x)) out.push(x) });
        m.forEach(x => { if (!T[x.id] && (!B[x.id] || !same(B[x.id], x))) out.push(x) }); return out;
      }
      if (m.length === t.length && m.every(x => x && typeof x === "object")) return m.map((x, i) => merge3(Array.isArray(b) ? b[i] : undefined, x, t[i]));
      return m;
    }
    if (obj(m) && obj(t)) {
      const o = {}, B = obj(b) ? b : {};
      new Set([...Object.keys(m), ...Object.keys(t)]).forEach(q => {
        if (q in m && q in t) o[q] = merge3(B[q], m[q], t[q], q);
        else { const v = q in m ? m[q] : t[q]; if (!(q in B) || !same(B[q], v)) o[q] = v }
      }); return o;
    }
    return m;
  }
  const put = (id, c) => { foto0(c); const i = S.list.findIndex(x => x.id === id); if (i < 0) S.list.unshift(c); else S.list[i] = c };
  const drop = id => { S.list = S.list.filter(c => c.id !== id); delete S.meta[id]; save() };
  function pushSoon(id, ms = 900) { const R = run[id] = run[id] || {}; clearTimeout(R.t); R.t = setTimeout(() => push(id), ms) }
  async function push(id) {
    const m = S.meta[id], c = S.list.find(x => x.id === id), R = run[id] = run[id] || {}; if (!m || !c || !sb || !user) return;
    if (R.busy) { R.again = 1; return } R.busy = 1; R.again = 0; const sent = clone(c); let next = 0;
    try {
      const { data, error } = await sb.rpc("camp_save", { p_id: id, p_data: sent, p_rev: m.rev }); if (error) throw error; if (S.perg) await S.perg;
      const now = S.list.find(x => x.id === id);
      if (data.ok) { m.rev = data.rev; m.base = sent; m.by = user.id; if (R.off) { R.off = 0; setTimeout(soft, 0) } if (now && !same(now, sent)) next = 1; local() }
      else if (data.gone) { const n = c.name; drop(id); toast(`Você não tem mais acesso a "${n}".`); soft() }
      else if (now) { const j = merge3(m.base, now, data.data); if (j.ko) koSync(j.ko); m.base = data.data; m.rev = data.rev; m.mods = data.mods || m.mods; put(id, j); local(); next = 1; soft() }
    } catch (e) { const t = porque(e); if (R.off !== t) { toast(t); R.off = t; soft() } }
    R.busy = 0; if (next || R.again) pushSoon(id, 60);
  }
  /* o que deu errado ao enviar, em palavras (nem todo erro é falta de internet) */
  function porque(e) {
    const m = String(e && (e.message || e.code) || ""); if (!navigator.onLine || /fetch|network|timeout|load failed/i.test(m)) return "Sem conexão: a mudança está salva aqui e vai ser enviada depois.";
    if (/camps_tamanho/i.test(m)) return "O campeonato passou do tamanho que o servidor aceita. Apague prints antigos em Lançar › Prints guardados."; if (/jwt|login|expired|401/i.test(m)) return "Sua sessão expirou. Entre de novo na sua conta para enviar as mudanças."; return "O servidor não aceitou a última mudança. Ela está salva neste aparelho; toque em Tentar de novo.";
  }
  async function pull() {
    if (!sb || !user) return;
    try {
      const { data, error } = await sb.from("camps").select("id,owner,mods,rev,updated_by"); if (error || !Array.isArray(data)) return;
      let ch = 0; const on = new Set(data.map(x => x.id));
      Object.keys(S.meta).forEach(id => { if (!on.has(id) && !(run[id] && run[id].busy)) { S.list = S.list.filter(c => c.id !== id); delete S.meta[id]; ch = 1 } });
      const want = data.filter(x => !S.meta[x.id] || S.meta[x.id].rev < x.rev).map(x => x.id);
      data.forEach(x => { const m = S.meta[x.id]; if (m && !same(m.mods, x.mods)) { m.mods = x.mods; ch = 1 } });
      if (want.length) {
        const full = await sb.from("camps").select("id,owner,mods,rev,updated_by,data").in("id", want); if (S.perg) await S.perg;
        (full.data || []).forEach(x => {
          const m = S.meta[x.id], c = S.list.find(y => y.id === x.id); if (run[x.id] && run[x.id].busy || (m && m.rev >= x.rev)) return;
          const mine = m && c && !same(c, m.base), v = mine ? merge3(m.base, c, x.data) : clone(x.data); if (v.ko) koSync(v.ko); old(v);
          S.meta[x.id] = { owner: x.owner, mods: x.mods || [], rev: x.rev, by: x.updated_by, base: x.data }; put(x.id, v); if (mine) pushSoon(x.id); ch = 1;
        });
      }
      Object.keys(S.meta).forEach(id => { const c = S.list.find(x => x.id === id); if (c && !same(c, S.meta[id].base)) pushSoon(id) });
      const who = [...new Set(data.flatMap(x => [x.owner, ...(x.mods || [])]))].filter(x => x !== user.id && !(fr.profs || {})[x]); if (who.length) { await loadProfiles(who); ch = 1 }
      if (S.want) { const c = S.list.find(x => x.id === S.want); if (c) { openCamp(c.id); if (S.wantT) S.tab = S.wantT; ch = 1 } S.want = S.wantT = "" }
      if (ch) { S.list.sort((a, b) => (b.upd || 0) - (a.upd || 0)); local(); soft() }
    } catch (e) { }
  }
  /* redesenha sem atrapalhar quem está digitando */
  function soft() {
    if (!root || !document.body.contains(root)) return; const ae = document.activeElement;
    if (S.view === "new" || (ae && root.contains(ae) && /^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName) && ae.type !== "checkbox")) { S.later = S.view !== "new"; return }
    S.later = false; render();
  }
  function openCamp(id) { S.cur = id; S.view = "camp"; S.tab = ""; S.rd = 0; S.q = ""; S.tgt = ""; S.pun = ""; S.sort = "p"; S.asc = false; S.pick = ""; S.sub = null; S.pil = []; S.per = ""; S.ds = ""; S.sw = ""; S.avC = ""; S.av = null; S.avf = ""; S.avn = 0; S.hi = null; S.tv = ""; S.open = {}; S.pe = ""; [window.PKWR, window.PKBR].forEach(m => { if (m) m.zera() }); const c = cur(); if (!c) return; semear(c); foto0(c); const nr = (c.matches || []).find(m => m.sa == null || m.sb == null); if (nr) S.rd = nr.r }
  /* leva o campeonato para o servidor, para outras pessoas também verem */
  async function subir(c) { if (S.meta[c.id]) return; const d = clone(c), { data, error } = await sb.rpc("camp_share", { p_id: c.id, p_data: d }); if (error) throw error; S.meta[c.id] = { owner: user.id, mods: [], rev: Number(data), by: user.id, base: d }; save() }
  async function setMods(c, mods) {
    if (!user || !sb) { toast("Entre na sua conta para ter moderadores."); return }
    try {
      await subir(c);
      const { data, error } = await sb.rpc("camp_mods", { p_id: c.id, p_mods: mods }); if (error) throw error;
      const had = S.meta[c.id].mods.length; S.meta[c.id].mods = data || []; local(); render(); toast(S.meta[c.id].mods.length > had ? "🛡️ Moderador adicionado! Ele já recebeu um aviso." : "Moderador removido.");
    } catch (e) { toast(/limite/.test(e.message || "") ? "Chegou no limite de moderadores ou de campeonatos compartilhados." : "Não consegui mudar os moderadores agora.") }
  }

  /* ---------- pontuação personalizada ---------- */
  const fem = c => !/^(dia|round|jogo|treino|mapa|set)$/i.test(c.cfg.unit || "");
  /* no modo "um dia inteiro" cada dia é uma rodada, identificada pela data (e não por número) */
  const p2 = n => String(n).padStart(2, "0"), dm = iso => iso ? iso.slice(8) + "/" + iso.slice(5, 7) : "", SEM = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], diaSem = iso => SEM[new Date(iso + "T12:00").getDay()];
  const RDT = /(^|\D)(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?(?!\d)/;
  function lerData(c, n) { const m = RDT.exec(n || ""); if (!m) return ""; const d = +m[2], mo = +m[3]; if (!d || d > 31 || !mo || mo > 12) return ""; const b = new Date(c.created || Date.now()); let y = m[4] ? (+m[4] < 100 ? 2000 + +m[4] : +m[4]) : b.getFullYear(); if (!m[4] && mo - 1 - b.getMonth() < -6) y++; if (!m[4] && mo - 1 - b.getMonth() > 6) y--; return `${y}-${p2(mo)}-${p2(d)}` }
  const qDia = (c, q) => !q || !c.cfg.dia ? "" : q.d || lerData(c, q.n) || (z => z ? diaDe(z.at) : "")((q.ps || []).find(p => p.at));
  const apel = (c, q) => { const t = (q.n || "").replace(RDT, "$1").replace(/^[\s·,;:()-]+|[\s·,;:()-]+$/g, ""), u = (c.cfg.unit || "").toLowerCase(); return !t || t.toLowerCase() === u || new RegExp("^\\d+\\s*[ºª°]?\\s*(" + u.replace(/[^a-z0-9à-ú ]/g, "") + "|dia|rodada|x4)?$", "i").test(t) ? "" : t };
  const qName = (c, i) => { const q = c.quedas[i]; if (!c.cfg.dia) return q && q.n ? q.n : `${i + 1}${fem(c) ? "ª" : "º"} ${c.cfg.unit}`; const d = dm(qDia(c, q)), a = apel(c, q); return d ? (a ? `${d} · ${a}` : d) : a || `Sem data ${c.quedas.slice(0, i + 1).filter(x => !qDia(c, x) && !apel(c, x)).length}` };
  const qNew = c => c.cfg.dia ? "Nova rodada" : `${fem(c) ? "Nova" : "Novo"} ${c.cfg.unit.toLowerCase()}`;
  const uni = c => c.cfg.dia ? "rodada" : c.cfg.unit.toLowerCase();
  const ordQ = c => c.quedas.map((q, i) => i).sort((a, b) => { const x = qDia(c, c.quedas[a]), y = qDia(c, c.quedas[b]); return x && y ? x.localeCompare(y) || a - b : x ? 1 : y ? -1 : a - b });   // sem data primeiro, depois da mais antiga para a mais nova
  /* a modalidade (X4, 4x4…) é nome do jogo, não da rodada */
  const modal = c => c.game || (c.cfg && c.cfg.unit && !/^(dia|rodada|partida|queda|prova|corrida)s?$/i.test(c.cfg.unit) ? c.cfg.unit : "") || FMT[c.fmt][1];
  const has = e => !!e && !e.na && (e.pos != null || e.n != null || Object.values(e.v || {}).some(x => x != null));
  const posOf = c => c.cfg.dia ? [] : c.cfg.pos || [];
  const pts = (c, e) => !has(e) ? 0 : (e.pos ? posOf(c)[e.pos - 1] || 0 : 0) + c.cfg.rules.reduce((a, r) => a + (e.v && e.v[r.id] || 0) * r.v, 0);
  const isWin = r => /booyah|vit[óo]ria|\bwin/i.test(r.n);
  /* média geral do modo "dia inteiro": kills ÷ partidas do campeonato todo (sem critério de kill, usa os pontos). Só entram dias com as partidas preenchidas. */
  const killR = c => { const B = balOf(c); return B && B.t === "kd" ? c.cfg.rules.find(r => r.id === B.a) : c.cfg.rules.find(r => BAL.kd[2].test(r.n)) };
  const avgN = c => { const k = killR(c); return k ? `${k.n} por partida` : "Pontos por partida" }, avgV = (c, x) => x.n ? (killR(c) ? x.kn : x.pp) / x.n : null, avgF = v => v == null ? "–" : v.toFixed(2).replace(".", ",");
  function tableP(c) {
    const K = killR(c), B = balOf(c), r0 = (c.cfg.rules[0] || {}).id;
    const dif = (a, b) => b.p - a.p || b.w - a.w || (B ? (b.bal ?? -1e9) - (a.bal ?? -1e9) : 0) || (b.r[r0] || 0) - (a.r[r0] || 0);
    const L = c.teams.map(t => {
      const o = { id: t.id, p: 0, w: 0, j: 0, na: 0, n: 0, pp: 0, kn: 0, r: {}, ba: 0, bb: 0, bn: 0 };
      const pc = {};
      c.quedas.forEach(q => {
        const e = ent(c, q, t.id); if (e && e.na) { o.na++; return } if (!has(e)) return; o.j++; o.p += pts(c, e);
        partes(c, q, t.id).forEach(z => { if (B && z.v && z.v[B.b] != null) { o.bn++; o.ba += z.v[B.a] || 0; o.bb += z.v[B.b] } if (c.cfg.dia && z.n) { o.n += z.n; o.pp += pts(c, z); if (K) o.kn += z.v && z.v[K.id] || 0 } });
        if (!c.cfg.dia && e.pos === 1) o.w++;
        c.cfg.rules.forEach(r => { const v = e.v && e.v[r.id]; if (v != null && isPct(r)) pc[r.id] = (pc[r.id] || 0) + 1; if (v) { o.r[r.id] = (o.r[r.id] || 0) + v; if (isWin(r) && c.cfg.dia) o.w += v } });
      });
      Object.keys(pc).forEach(k => { if (o.r[k]) o.r[k] /= pc[k] });   // porcentagem é média, não soma
      o.bal = o.bn ? ratio(B.t, o.ba, o.bb) : null; o.pn = penOf(c, t.id); o.p -= o.pn; return o;
    }).sort((a, b) => dif(a, b) || tn(c, a.id).localeCompare(tn(c, b.id)));
    /* empate em tudo: entre dois, decide o confronto direto; se continuar igual, dividem a posição */
    for (let i = 0; i < L.length;) {
      let j = i + 1; while (j < L.length && L[i].j && L[j].j && !dif(L[i], L[j])) j++; let igual = j - i > 1;
      if (j - i === 2) { const z = pares(c).R[L[i].id + "|" + L[i + 1].id]; if (z && z.w * 2 !== z.n) { igual = false; if (z.w * 2 < z.n) L.splice(i, 2, L[i + 1], L[i]) } }
      for (let k = i; k < j; k++) { L[k].ps = igual ? i + 1 : k + 1; L[k].eq = igual ? 1 : 0 } i = j;
    }
    return L;
  }
  const qDone = q => !!(q.ps && q.ps.length) || Object.values(q.r).some(e => has(e) || e.na);

  /* ================= Free Fire 4x4: desempenho individual ================= */
  /* cada partida fica guardada dentro do dia (q.ps): { id, mid (ID do jogo), at (hora), s: [placar A, placar B], r: { jogador: [lado, ...ST] } }
     in:1 = a partida já estava somada à mão na tabela; nesse caso só o detalhe é usado e nenhum ponto muda. */
  const ST = [["k", "Kills", "K"], ["d", "Mortes", "M"], ["a", "Assistências", "A"], ["dmg", "Dano total", "Dano"], ["real", "Dano real", "D. real"], ["der", "Derrubados", "Derr."], ["cura", "Cura", "Cura"], ["lev", "Levantados", "Lev."], ["cap", "Kills na cabeça", "Capas"], ["mvp", "MVP do time", "MVP"]];
  const SI = Object.fromEntries(ST.map((x, i) => [x[0], i + 1]));
  /* o grupo: nome na tabela + nicks no jogo. Para incluir alguém de fábrica, acrescente uma linha aqui. */
  const TURMA = [["Taizun", "peguei covid"], ["Diegop", "zito bila"], ["Enzola", "LBM Datena"], ["M1znn", "m1znn7rlq"], ["Biel Amaro", "biel o sujo"], ["Micabosta", "Micael oN"], ["Ueslei", "wizzard.on", "wizzard.sx"], ["Agrião", "LBM Agrião"], ["Martins", "thorfinn"], ["Pain Alpha", "picolé açaí"], ["Dan"], ["Vini"], ["Alex"]];
  /* compara nicks ignorando acento, espaço, símbolo e letra enfeitada (あ, ᯤ) */
  const nl = s => { const a = nk(s), b = a.replace(/[^a-z0-9]/g, ""); return b.length >= 3 ? b : a };
  const turmaDe = N => { const L = N.map(nl).filter(Boolean); return TURMA.find(p => p.slice(1).some(a => L.includes(nl(a)))) };
  function timeDaTurma(c, p) {
    if (!p) return null; const K = [nl(p[0]), ...p.slice(1).map(nl)], ex = c.teams.find(t => K.includes(nl(t.n))); if (ex) return ex;
    const L = c.teams.filter(t => { const a = nl(t.n); return a.length > 3 && (K[0].startsWith(a) || a.startsWith(K[0])) }); return L.length === 1 ? L[0] : null;
  }
  /* cadastra sozinho os nicks do grupo nos participantes que já existem (uma vez por campeonato; não mexe em pontos) */
  function semear(c) {
    if (!c || S.ro || !isFF(c) || c.nks) return; let ch = 0;
    TURMA.forEach(p => { const t = timeDaTurma(c, p); if (!t) return; const add = p.slice(1).filter(a => !c.teams.some(o => (o.al || []).some(x => nl(x) === nl(a)))); if (add.length) { t.al = (t.al || []).concat(add).slice(-12); ch = 1 } });
    if (ch) { c.nks = 1; touch(c) }
  }
  const isFF = c => c.fmt === "pontos" && (c.cfg.ff != null ? !!c.cfg.ff : !!killR(c) && (!!c.cfg.dia || /free\s*fire|\bff\b/i.test(c.game || "")));
  const temPs = c => !!c.quedas && c.quedas.some(q => q.ps && q.ps.length);
  const ganhou = (p, l) => p.s && p.s[0] != null && p.s[1] != null && p.s[l] > p.s[1 - l];
  const isPct = r => /%|porcent/i.test(r.n);
  /* qual estatística do print alimenta cada critério do campeonato */
  function statDe(c, r) {
    const B = c.cfg.bal; if (B && B.t === "kd") { if (r.id === B.a) return "k"; if (r.id === B.b) return "d" }
    const n = r.n; if (/morte|death/i.test(n)) return "d"; if (isWin(r)) return "w"; if (/assist/i.test(n)) return "a"; if (/dano\s*real/i.test(n)) return "real"; if (/dano|dmg|damage/i.test(n)) return "dmg"; if (/derrub|knock/i.test(n)) return "der";
    if (/\bcura/i.test(n)) return "cura"; if (/levant|reviv/i.test(n)) return "lev"; if (/capa|cabe[çc]a|\bhs\b|headshot/i.test(n)) return isPct(r) ? "hs" : "cap"; if (/\bmvp\b/i.test(n)) return "mvp"; return /kill|abate|elimin/i.test(n) ? "k" : null;
  }
  const val = (p, L, s) => s === "w" ? (ganhou(p, L[0]) ? 1 : 0) : s === "hs" ? (L[SI.k] && L[SI.cap] != null ? L[SI.cap] / L[SI.k] * 100 : null) : L[SI[s]];
  function doPrint(c, p, t) { const L = p.r[t], v = {}; c.cfg.rules.forEach(r => { const s = statDe(c, r), x = s && val(p, L, s); if (x != null) v[r.id] = x }); const e = { n: 1, v }; if (posOf(c).length) e.pos = ganhou(p, L[0]) ? 1 : 2; return e }
  /* pedaços que formam o resultado de alguém na rodada: o lançado à mão + cada partida dos prints */
  function partes(c, q, t) { const e = q.r[t], P = (q.ps || []).filter(p => !p.in && p.r[t]).map(p => doPrint(c, p, t)); return has(e) ? [e, ...P] : P }
  function ent(c, q, t) {
    const L = partes(c, q, t); if (!L.length) return q.r[t]; if (L.length === 1) return L[0];
    const o = { v: {} }, nn = L.map(x => x.n).filter(x => x != null), po = L.map(x => x.pos).filter(Boolean); if (nn.length) o.n = nn.reduce((a, b) => a + b, 0); if (po.length) o.pos = Math.min(...po);
    c.cfg.rules.forEach(r => { const V = L.map(x => x.v && x.v[r.id]).filter(x => x != null); if (V.length) o.v[r.id] = V.reduce((a, b) => a + b, 0) / (isPct(r) ? V.length : 1) }); return o;
  }
  /* soma do desempenho detalhado de um jogador */
  function detalhe(c, t) {
    const o = { n: 0, w: 0, s: { nt: 0 }, c: { nt: 0 }, ck: 0, ms: [] }; ST.forEach(([k]) => { o.s[k] = 0; o.c[k] = 0 });
    c.quedas.forEach((q, i) => (q.ps || []).forEach(p => { const L = p.r[t]; if (!L) return; o.n++; if (ganhou(p, L[0])) o.w++; ST.forEach(([k]) => { const v = L[SI[k]]; if (v != null) { o.s[k] += v; o.c[k]++ } }); if (L[SI.cap] != null) o.ck += L[SI.k] || 0; const z = notas(p)[t]; if (z != null) { o.s.nt += z; o.c.nt++ } o.ms.push({ q: i, p, L }) }));
    return o;
  }
  const EIXOS = [["k", "Kills"], ["kd", "KD"], ["real", "Dano real"], ["der", "Derrubados"], ["a", "Assistências"], ["cura", "Cura"], ["lev", "Levantados"], ["hs", "% na cabeça"]];
  const med = (o, k) => k === "kd" ? (o.c.d ? ratio("kd", o.s.k, o.s.d) : null) : k === "hs" ? (o.ck ? o.s.cap / o.ck * 100 : o.c.cap ? 0 : null) : k === "wr" ? (o.n ? o.w / o.n * 100 : null) : o.c[k] ? o.s[k] / o.c[k] : null;
  const mf = (k, v) => v == null ? "–" : k === "hs" || k === "wr" ? v.toFixed(1).replace(".", ",") + "%" : k === "kd" ? v.toFixed(2).replace(".", ",") : ["dmg", "real", "cura"].includes(k) ? Math.round(v).toLocaleString("pt-BR") : v.toFixed(1).replace(".", ",");
  const int = v => v == null ? "–" : Math.round(v).toLocaleString("pt-BR");

  /* ---------- colunas da tabela e da foto ---------- */
  function colsDe(c) {
    const B = balOf(c), P = posOf(c).length, K = killR(c), C = [{ k: "p", n: "Pontos", v: x => x.p, f: x => nf(x.p), base: 1, main: 1 }];
    if (P) C.push({ k: "pos1", n: "1º lugar", v: x => x.w, f: x => x.w, base: 1, main: 1 });
    c.cfg.rules.forEach(r => C.push({ k: r.id, n: r.n, v: x => x.r[r.id] || 0, f: x => nf(x.r[r.id] || 0), base: 1, low: /morte|death|sofrid|penal/i.test(r.n) ? 1 : 0, main: r.v !== 0 || r === K || isWin(r) }));
    const kd = B && { k: "bal", n: BAL[B.t][1], v: x => x.bal, f: x => balF(B.t, x.bal), base: 1, main: 1 };
    if (kd) C.push(kd); if (hasPen(c)) C.push({ k: "pen", n: "Punição", v: x => x.pn, f: x => x.pn ? "−" + nf(x.pn) : "", base: 1 });
    if (c.cfg.dia) C.push({ k: "n", n: "Partidas", v: x => x.n, f: x => x.n || "–", base: 1, main: 1 }, ...(killR(c) ? [{ k: "avg", n: avgN(c), v: x => avgV(c, x), f: x => avgF(avgV(c, x)), base: 1 }] : []), { k: "j", n: "Rodadas", v: x => x.j, f: x => x.j, base: 1 });
    else C.push({ k: "j", n: isFF(c) ? "Partidas" : "Jogou", v: x => x.j, f: x => x.j, base: 1, main: 1 });
    /* pontos por partida: o total da tabela dividido pelas partidas jogadas (só mostra; não muda pontos nem posição) */
    const ppj = x => { const n = c.cfg.dia ? x.n : x.j; return n ? x.p / n : null }; C.push({ k: "ppj", n: "Pontos por partida", v: ppj, f: x => avgF(ppj(x)), base: c.cfg.dia && !killR(c) ? 1 : 0 });
    if (temPs(c)) {
      const D = {}, d = x => D[x.id] = D[x.id] || detalhe(c, x.id);
      if (!B || B.t !== "kd") C.push({ k: "t:d", n: "Mortes", g: "Total", low: 1, v: x => d(x).c.d ? d(x).s.d : null, f: x => d(x).c.d ? int(d(x).s.d) : "–" });
      C.push({ k: "m:d", n: "Mortes por partida", g: "Média", low: 1, v: x => med(d(x), "d"), f: x => mf("d", med(d(x), "d")) });
      ["a", "dmg", "real", "der", "cura", "lev"].forEach(k => { const n = ST[SI[k] - 1][1]; C.push({ k: "t:" + k, n, g: "Total", v: x => d(x).c[k] ? d(x).s[k] : null, f: x => d(x).c[k] ? int(d(x).s[k]) : "–" }, { k: "m:" + k, n: n + " por partida", g: "Média", v: x => med(d(x), k), f: x => mf(k, med(d(x), k)) }) });
      C.push({ k: "t:nt", n: "Nota", g: "Total", v: x => med(d(x), "nt"), f: x => nota1(med(d(x), "nt")) }, { k: "t:hs", n: "% na cabeça", g: "Total", v: x => med(d(x), "hs"), f: x => mf("hs", med(d(x), "hs")) }, { k: "t:mvp", n: "MVP", g: "Total", v: x => d(x).s.mvp, f: x => d(x).s.mvp }, { k: "t:wr", n: "% de vitórias", g: "Total", v: x => med(d(x), "wr"), f: x => mf("wr", med(d(x), "wr")) });
    }
    /* na tela: pontos, kills, booyah, partidas e KD, nesta ordem */
    if (kd) { const i = C.indexOf(kd); C.splice(i, 1); const j = C.findIndex(x => x.k === (c.cfg.dia ? "n" : "j")); C.mainOrder = [...C.slice(0, j + 1), kd, ...C.slice(j + 1)]; C.splice(i, 0, kd) } else C.mainOrder = C.slice(); return C;
  }
  function ordena(c, T, k, asc) { if (!k || (k === "p" && !asc)) return T; const C = colsDe(c).find(x => x.k === k); if (!C) return T; const n = x => { const v = C.v(x); return v == null || v === "" ? (asc ? 1e15 : -1e15) : +v }; return T.map((x, i) => [x, i]).sort((a, b) => (asc ? n(a[0]) - n(b[0]) : n(b[0]) - n(a[0])) || a[1] - b[1]).map(x => x[0]) }

  /* ---------- informações do jogador e comparação ---------- */
  const comPs = c => c.teams.filter(t => c.quedas.some(q => (q.ps || []).some(p => p.r[t.id])));
  /* ícones de traço (iguais em toda a ferramenta) */
  const ICO = { tabela: "M3 5h18M3 12h18M3 19h18M9 5v14", lapis: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z", ajustes: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5", data: "M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4", chave: "M4 5h5v5h6M4 19h5v-5M15 10h5M15 14h5v-4", versus: "M8 7H3m0 0 3-3M3 7l3 3M16 17h5m0 0-3-3m3 3-3 3M14 5l-4 14", baixar: "M12 4v11m0 0-4-4m4 4 4-4M4 20h16", enviar: "M12 15V4m0 0L8 8m4-4 4 4M5 12v8h14v-8", filtro: "M4 6h16M7 12h10M10 18h4", info: "M12 11v5M12 7.6v.1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", volta: "M19 12H5m0 0 6-6m-6 6 6 6", mais: "M12 5v14M5 12h14", lixo: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", cima: "M12 19V5m0 0-6 6m6-6 6 6", baixo: "M12 5v14m0 0 6-6m-6 6-6-6", seta: "m9 5 7 7-7 7", ante: "m15 5-7 7 7 7", fechar: "M6 6l12 12M18 6 6 18", pontos: "M5 12h.01M12 12h.01M19 12h.01", cadeado: "M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3", alerta: "M12 4 2.8 20h18.4ZM12 10v4.5M12 17.2v.1", megafone: "M4 10v4h3l8 5V5l-8 5ZM18.5 9a4 4 0 0 1 0 6", livro: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3ZM5 17a3 3 0 0 1 3-3h11", proibido: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM5.6 5.6l12.8 12.8", escudo: "M12 3 5 6v5.5c0 4.300 2.900 7.900 7 9.500 4.100-1.600 7-5.200 7-9.500V6ZM9 12l2.200 2.200L15.200 10", elo: "M10 14a4 4 0 0 0 5.700 0l3.100-3.100a4 4 0 0 0-5.700-5.700L12 6.300M14 10a4 4 0 0 0-5.700 0l-3.100 3.100a4 4 0 0 0 5.700 5.700l1.100-1.100", relogio: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5.200l3.200 2", pessoa: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20c.8-3.6 3.8-5 7.500-5s6.700 1.400 7.500 5", sorteio: "M4 7h3l10 10h3m0 0-3-3m3 3-3 3M4 17h3l2.5-2.5M14.5 9.5 17 7h3m0 0-3-3m3 3-3 3", trofeu: "M8 4h8v5a4 4 0 0 1-8 0ZM8 5H4.500c0 3 1.500 4.500 3.700 4.500M16 5h3.500c0 3-1.500 4.500-3.700 4.500M12 13v4M8.500 20h7M12 17c-1.500 0-2.500 1-2.500 3h5c0-2-1-3-2.500-3", estrela: "m12 4 2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8Z", raio: "M13 3 5 13.500h6L10 21l8-10.500h-6Z", card: "M6 3h12v18H6ZM9 17h6M12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z" };
  const ico = k => `<svg class="cpk-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k] || ""}"/></svg>`;

  /* escolhas de estatísticas (tabela, foto e comparativo), guardadas neste aparelho. esc0(onde, c) lê; com o 3º valor grava; null volta ao padrão */
  const PADRAO = { tab: c => colsDe(c).filter(x => x.main).map(x => x.k), foto: c => colsDe(c).filter(x => x.base).map(x => x.k), vs: c => colsDe(c).filter(x => ["p", "bal", "avg", ...(killR(c) ? [] : ["ppj"])].includes(x.k) || (x.main && x.k !== "pos1") || x.g === "Média" || ["t:nt", "t:hs", "t:wr"].includes(x.k)).map(x => x.k) };
  function esc0(w, c, v) {
    const K = `pk-camp-${w}:${c.id}`; try { if (v === null) { localStorage.removeItem(K); return } if (v) { localStorage.setItem(K, JSON.stringify(v)); return v } } catch (e) { return v }
    let o = null; try { o = JSON.parse(localStorage.getItem(K) || "null") } catch (e) { } const C = colsDe(c); if (!o || !Array.isArray(o.c)) o = { c: PADRAO[w](c), pad: 1 }; o.c = o.c.filter(k => C.some(x => x.k === k)); if (!o.c.length) o.c = ["p"]; if (!C.some(x => x.k === o.o)) o.o = "p"; delete o.pad; return o;
  }
  const colsTab = c => { const o = esc0("tab", c), M = colsDe(c).mainOrder, a = M.filter(x => x.main), z = M.filter(x => !x.main); return [...a, ...z].filter(x => x.k === "p" || o.c.includes(x.k)) };
  const ehMedia = x => x.g === "Média" || ["ppj", "avg", "bal", "t:nt", "t:hs", "t:wr"].includes(x.k);
  const curto = n => n.replace(" por partida", "");
  /* painel de escolha: o mesmo na tabela, na foto e no comparativo */
  function painel(c, w, trava) {
    const o = esc0(w, c), C = colsDe(c), G = [["Totais", C.filter(x => !ehMedia(x))], ["Médias por partida e aproveitamento", C.filter(ehMedia).sort((a, b) => (b.k === "ppj") - (a.k === "ppj"))]];
    return `<div class="cpk-pick">${G.map(([t, L]) => `<fieldset><legend>${t}</legend><div class="cpk-opt">${L.map(x => `<button data-cpk-col="${w}|${esc(x.k)}" role="checkbox" aria-checked="${x.k === trava || o.c.includes(x.k)}" ${x.k === trava ? "disabled" : ""}><i></i>${esc(x.k === "ppj" ? x.n : curto(x.n))}</button>`).join("")}</div></fieldset>`).join("")}
      ${!temPs(c) && isFF(c) ? `<small class="muted">Assistências, dano, cura e % na cabeça aparecem aqui depois que houver partidas com os 3 prints.</small>` : ""}
      <div class="cpk-pf0">${w === "foto" ? `<button class="btn ghost sm" data-cpk-col="${w}|=">Igual à tabela</button>` : ""}<button class="btn ghost sm" data-cpk-col="${w}|*">Voltar ao padrão</button></div></div>`;
  }
  const barraT = (c, dir) => `<section class="cpk-card cpk-tabc">${barra(c, dir)}`;
  const deOnde = () => { const z = S.pil[S.pil.length - 1]; return !z ? "Tabela" : z.sub ? "Voltar" : z.tab === "avisos" ? "Comunicados" : z.tv === "dest" ? "Destaques" : "Tabela" };
  const topo = (t, dir = "") => `<div class="cpk-sub"><button class="cpk-back" data-cpk-sub="" aria-label="${deOnde() === "Voltar" ? "Voltar para a tela anterior" : `Voltar para ${deOnde()}`}">${ico("volta")}<span>${deOnde()}</span></button><h4>${t}</h4><div>${dir}</div></div>`;

  /* ================= fotos, nota, evolução, recordes, parcerias e resumo da rodada ================= */
  /* foto padrão de cada jogador (pasta jogadores/). A chave é o nome da TURMA. A foto enviada em Ajustes fica em t.ft: endereço = enviada, "" = sem foto, ausente = padrão */
  const FOTO = { Taizun: "taizun", Diegop: "diegop", Enzola: "enzola", M1znn: "m1znn", "Biel Amaro": "biel", Micabosta: "micabosta", Ueslei: "ueslei", "Agrião": "agriao", Martins: "martins", "Pain Alpha": "pain-alpha", Dan: "dan", Vini: "vini", Alex: "alex" };
  let ftK = "", ftM = {};
  const ftOk = u => /^(https:\/\/|blob:)/.test(u || "");
  function ftPad(c, id) {
    const G = gente(c), K = c.id + JSON.stringify(G.map(t => [t.id, t.n, t.al])); if (K !== ftK) { ftK = K; ftM = {}; if (isFF(c) || isAc(c)) { TURMA.forEach(p => { const t = G.find(t => (t.al || []).some(a => p.slice(1).some(b => nl(a) === nl(b)))) || timeDaTurma({ teams: G }, p); if (t && !ftM[t.id]) ftM[t.id] = `jogadores/${FOTO[p[0]]}.webp` }) } } return ftM[id] || "";
  }
  const fotoDe = (c, id) => { const t = gente(c).find(x => x.id === id); return t && t.ft != null ? (ftOk(t.ft) ? t.ft : "") : ftPad(c, id) };
  const sigla = n => { const L = String(n).trim().split(/\s+/); return ((L[0] || "?")[0] + (L[1] ? L[1][0] : (L[0] || "")[1] || "")).toUpperCase() };
  const av = (c, id, k = "") => { const f = fotoDe(c, id), n = tn(c, id); return `<span class="cpk-av ${k}" aria-hidden="true">${f ? `<img src="${esc(f)}" alt="" loading="lazy"${/^https/.test(f) ? ` crossorigin="anonymous"` : ""}>` : esc(sigla(n))}</span>` };

  /* Nota da partida (3 a 10). Cada número é comparado com uma referência FIXA por round, então a nota não depende de quem mais jogou
     e as antigas não mudam quando entram partidas novas. Desempenho comum = NBASE. Ir mal desconta menos (NBAIXO) do que ir bem soma.
     REF: [valor comum por round, variação normal], tirados das 6 primeiras partidas detalhadas (dez/2026). Vale recalcular com umas 30. */
  const PESO = [["k", .3], ["real", .25], ["d", .15], ["a", .12], ["der", .08], ["lev", .05], ["cura", .05]], NBASE = 6.8, NESC = 1.4, NBAIXO = .75, NRES = .2, ntC = new WeakMap();
  const REF = { k: [.576, .249], real: [208.9, 64.4], dmg: [292.6, 90.1], d: [.579, .134], a: [.455, .225], der: [.763, .287], lev: [.143, .115], cura: [77.5, 27.9] };
  const rounds = p => { const n = p.s ? (+p.s[0] || 0) + (+p.s[1] || 0) : 0; return n > 0 ? n : 13 };   // sem placar, usa o tamanho comum de uma partida
  /* conta item por item: v = o número, m = o comum para o tamanho da partida, c = quanto somou ou tirou */
  function notaDe(p, l, tem) {
    const n = rounds(p), w = PESO.reduce((a, [k, x]) => a + (tem[k] ? x : 0), 0);
    const I = PESO.filter(([k]) => tem[k]).map(([k, x]) => { const f = tem[k], v = l[SI[f]], [m, d] = REF[f], q = Math.max(-2, Math.min(2.5, (v / n - m) / d)); return { k, v, m: m * n, c: x / w * NESC * (k === "d" ? -q : q) } });
    const z = I.reduce((a, x) => a + x.c, 0); if (z < 0) I.forEach(x => { x.c *= NBAIXO }); const res = ganhou(p, l[0]) ? NRES : -NRES;
    return { I, r: res, tot: Math.max(3, Math.min(10, NBASE + (z < 0 ? z * NBAIXO : z) + res)) };
  }
  /* quais números todos da partida têm (dano real em falta usa o dano total); sem kills, mortes ou dano não há nota */
  function notaTem(p) {
    const L = Object.values(p.r), ok = f => L.every(l => l[SI[f]] != null), t = {}; if (L.length < 4) return null; PESO.forEach(([k]) => { t[k] = ok(k) ? k : k === "real" && ok("dmg") ? "dmg" : "" }); return t.k && t.d && t.real ? t : null;
  }
  function notas(p) {
    if (ntC.has(p)) return ntC.get(p); const o = {}, t = notaTem(p); ntC.set(p, o); if (t) Object.entries(p.r).forEach(([id, l]) => { o[id] = notaDe(p, l, t).tot }); return o;
  }
  const nota1 = v => v == null ? "–" : v.toFixed(1).replace(".", ",");
  const notaC = z => { const v = z == null ? null : Math.round(z * 10) / 10; return v == null ? "" : v >= 8 ? "n4" : v >= 7 ? "n3" : v >= 6 ? "n2" : "n1" };
  const chipN = (v, ref) => ref ? `<button class="cpk-nt ${notaC(v)}" data-cpk-nt="${ref}" title="Ver como a nota foi formada" aria-label="Nota ${nota1(v)}: ver como foi formada">${nota1(v)}</button>` : `<span class="cpk-nt ${notaC(v)}">${nota1(v)}</span>`;

  /* mínimo de partidas para disputar posição em médias (KD, nota, dano por partida…) */
  const jogos = (c, x) => c.cfg.dia ? x.n : x.j;
  function minimo(c, det) { if (c.cfg.min != null) return c.cfg.min; const m = Math.max(0, ...(det ? c.teams.map(t => detalhe(c, t.id).n) : tableP(c).map(x => jogos(c, x)))); return Math.max(1, Math.ceil(m / 3)) }
  const colDet = k => /^[tm]:/.test(k);
  const fora = (c, x, y, m) => ehMedia(y) && (colDet(y.k) ? detalhe(c, x.id).n : jogos(c, x)) < m;

  /* rodadas com resultado, na ordem do tempo */
  const feitas = c => ordQ(c).filter(i => qDone(c.quedas[i]));
  const corta = (c, L, solta) => ({ ...c, quedas: L.map(i => c.quedas[i]), _q: new Set(L.map(i => c.quedas[i].id)), _ids: c._ids || new Set(c.quedas.map(q => q.id)), _solta: solta });
  const ate = (c, L, solta = L.length === feitas(c).length) => tableP(corta(c, L, solta));
  /* quantas posições cada um subiu ou caiu na última rodada */
  function setas(c) { const F = feitas(c), o = {}; if (F.length < 2) return o; const a = ate(c, F.slice(0, -1), true), b = tableP(c), P = Object.fromEntries(a.map(x => [x.id, x.j ? x.ps : null])); b.forEach(x => { if (x.j) o[x.id] = P[x.id] == null ? null : P[x.id] - x.ps }); return o }
  const seta = d => d === undefined ? "" : d === null ? `<small class="cpk-mv nv" title="Estreou na última rodada">novo</small>` : d ? `<small class="cpk-mv ${d > 0 ? "up" : "dn"}" title="${d > 0 ? "Subiu" : "Caiu"} ${Math.abs(d)} na última rodada">${ico(d > 0 ? "cima" : "baixo")}${Math.abs(d)}</small>` : `<small class="cpk-mv eq" title="Manteve a posição">=</small>`;

  function evolucao(c, id) {
    const F = feitas(c), out = []; F.forEach((i, z) => { const T = ate(c, F.slice(0, z + 1)), p = T.findIndex(x => x.id === id), x = T[p], q = c.quedas[i], e = ent(c, q, id), S1 = ate(c, [i]).find(y => y.id === id), nt = (q.ps || []).map(m => notas(m)[id]).filter(v => v != null); if (!x || !x.j) return; out.push({ q: q.id, n: qName(c, i), pos: x.ps, acum: x.p, pts: has(e) ? pts(c, e) : null, kd: S1 && S1.j ? S1.bal : null, nota: nt.length ? nt.reduce((a, b) => a + b, 0) / nt.length : null }) }); return out;
  }
  const EVO = [["pts", "Pontos na rodada", nf], ["pos", "Posição na tabela", v => v + "º"], ["kd", "KD", v => v.toFixed(2).replace(".", ",")], ["nota", "Nota", nota1]];
  function evoHTML(c, id) {
    const E = evolucao(c, id), K = EVO.filter(x => E.some(e => e[x[0]] != null)); if (!E.length) return `<p class="muted cpk-empty">A evolução aparece depois da primeira rodada.</p>`; const m = K.find(x => x[0] === S.evo) || K[0], D = E.map((e, i) => [i, e[m[0]], e.n]).filter(x => x[1] != null), MB = innerWidth < 620, W = MB ? 350 : 640, H = MB ? 220 : 250, L = MB ? 36 : 46, R = MB ? 18 : 24, T = 30, B = 34, inv = m[0] === "pos", v = D.map(x => x[1]); let a = Math.min(...v), b = Math.max(...v);
    if (inv) { a = 1; b = Math.max(c.teams.length, b) } else { a = Math.min(0, a); if (m[0] === "nota") b = 10; else { const st = 10 ** Math.floor(Math.log10(b || 1)), f = [1, 2, 2.5, 5, 10].find(x => x * st >= b) || 10; b = f * st } } if (a === b) b = a + 1;
    const X = i => E.length === 1 ? (L + W - R) / 2 : L + (W - L - R) * i / (E.length - 1), Y = z => { const f = (z - a) / (b - a); return T + (H - T - B) * (inv ? f : 1 - f) }, G = inv ? [...new Set([1, Math.round((1 + b) / 2), b])] : [a, (a + b) / 2, b], cad = Math.ceil(E.length / (MB ? 5 : 8));
    return `<section class="cpk-card"><h5>Evolução por ${esc(uni(c))}</h5><div class="cpk-chips">${K.map(x => `<button data-cpk-evo="${x[0]}" aria-pressed="${x === m}">${x[1]}</button>`).join("")}</div>
      <div class="cpk-evo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${m[1]}: ${esc(D.map(d => `${d[2]} ${m[2](d[1])}`).join(", "))}">${G.map(g => `<line class="g" x1="${L}" x2="${W - R}" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}"/><text x="${L - 10}" y="${(Y(g) + 4).toFixed(1)}" text-anchor="end">${inv ? g + "º" : nf(g)}</text>`).join("")}${E.map((e, i) => i % cad && i !== E.length - 1 ? "" : `<text x="${X(i).toFixed(1)}" y="${H - 12}" text-anchor="middle">${esc(e.n.slice(0, 9))}</text>`).join("")}
      <polyline class="l" points="${D.map(d => `${X(d[0]).toFixed(1)},${Y(d[1]).toFixed(1)}`).join(" ")}"/>${D.map((d, i) => `<g><circle class="p" cx="${X(d[0]).toFixed(1)}" cy="${Y(d[1]).toFixed(1)}" r="5"/>${D.length <= 8 || i === D.length - 1 ? `<text class="v" x="${X(d[0]).toFixed(1)}" y="${(Y(d[1]) - 12).toFixed(1)}" text-anchor="middle">${m[2](d[1])}</text>` : ""}<circle class="hit" cx="${X(d[0]).toFixed(1)}" cy="${Y(d[1]).toFixed(1)}" r="16"><title>${esc(d[2])}: ${m[2](d[1])}</title></circle></g>`).join("")}</svg></div></section>
      <section class="cpk-card"><h5>Rodada a rodada</h5><div class="cpk-scr"><table class="cpk-st cpk-ev"><thead><tr><th>${c.cfg.dia ? "Data" : "Rodada"}</th><th>Pontos</th><th>Soma</th><th>Posição</th><th>KD</th><th>Nota</th></tr></thead><tbody>${E.slice().reverse().map(e => `<tr><th>${esc(e.n)}</th><td>${e.pts == null ? "–" : nf(e.pts)}</td><td>${nf(e.acum)}</td><td>${e.pos}º</td><td>${e.kd == null ? "–" : e.kd.toFixed(2).replace(".", ",")}</td><td>${e.nota == null ? "–" : chipN(e.nota, `q:${e.q}:${id}`)}</td></tr>`).join("")}</tbody></table></div></section>`;
  }

  /* quem joga junto e quem se enfrenta (só partidas detalhadas, em que dá para saber os times) */
  const todasPs = c => c.quedas.flatMap((q, i) => (q.ps || []).map(p => ({ p, q: i }))).sort((a, b) => (a.p.at || 0) - (b.p.at || 0) || a.q - b.q);
  function pares(c) {
    const J = {}, R = {}, ok = new Set(c.teams.map(t => t.id)), add = (o, a, b, w) => { const k = a + "|" + b, z = o[k] = o[k] || { a, b, n: 0, w: 0 }; z.n++; if (w) z.w++ };
    todasPs(c).forEach(({ p }) => { if (!p.s || p.s[0] == null || p.s[0] === p.s[1]) return; const L = Object.entries(p.r).filter(x => ok.has(x[0])); L.forEach(([a, x]) => L.forEach(([b, y]) => { if (a === b) return; if (x[0] === y[0]) { if (a < b) add(J, a, b, ganhou(p, x[0])) } else add(R, a, b, ganhou(p, x[0])) })) }); return { J: Object.values(J), R };
  }
  const pct = z => Math.round(z.w / z.n * 100) + "%", porAprov = (a, b) => b.w / b.n - a.w / a.n || b.n - a.n;
  const jg = (c, id) => `<button class="cpk-jg" data-cpk-sub="info:${id}">${av(c, id)}<span>${esc(tn(c, id))}</span></button>`;
  function parcHTML(c, id) {
    const P = pares(c), J = P.J.filter(z => z.a === id || z.b === id).map(z => ({ ...z, o: z.a === id ? z.b : z.a })).sort(porAprov), R = Object.values(P.R).filter(z => z.a === id).map(z => ({ ...z, o: z.b })).sort(porAprov);
    const tb = (t, s, L) => `<section class="cpk-card"><h5>${t}</h5><p class="muted cpk-leg">${s}</p><table class="cpk-st cpk-pt"><thead><tr><th>Jogador</th><th>Partidas</th><th>Vitórias</th><th>%</th></tr></thead><tbody>${L.map(z => `<tr><th>${jg(c, z.o)}</th><td>${z.n}</td><td>${z.w}</td><td><b>${pct(z)}</b></td></tr>`).join("")}</tbody></table></section>`;
    return J.length || R.length ? `<div class="cpk-duo">${tb("No mesmo time", "Com quem mais ganha.", J)}${tb("Em times opostos", "Contra quem mais ganha.", R)}</div>` : `<p class="muted cpk-empty">As parcerias aparecem quando houver partidas com os 3 prints.</p>`;
  }
  const direto = (c, a, b) => { const P = pares(c), r = P.R[a + "|" + b], j = P.J.find(z => (z.a === a && z.b === b) || (z.a === b && z.b === a)); return { r, j } };

  /* ---------- destaques: recordes e duplas ---------- */
  function recordes(c) {
    const M = todasPs(c), R = [], quando = m => `${qName(c, m.q)}${m.p.at ? " às " + hora(m.p.at).slice(-5) : ""}`, ok = new Set(c.teams.map(t => t.id)), add = (n, f, fm) => { let b = null; M.forEach(m => Object.entries(m.p.r).forEach(([t, l]) => { if (!ok.has(t)) return; const v = f(l, m, t); if (v != null && v > 0 && (!b || v > b.v + 1e-9)) b = { v, t, m, e: 0 }; else if (b && v != null && Math.abs(v - b.v) < 1e-9 && t !== b.t) b.e++ })); if (b) R.push({ n, v: fm(b.v), t: b.t, w: quando(b.m), e: b.e, p: b.m.p.id }) };
    add("Maior nota", (l, m, t) => notas(m.p)[t], nota1); [["k", "Mais kills"], ["dmg", "Maior dano total"], ["real", "Maior dano real"], ["a", "Mais assistências"], ["der", "Mais derrubados"], ["cap", "Mais kills na cabeça"], ["lev", "Mais levantados"], ["cura", "Maior cura"]].forEach(([k, n]) => add(n, l => l[SI[k]], int)); add("Melhor KD", l => l[1] == null || l[2] == null ? null : ratio("kd", l[1], l[2]), v => v.toFixed(2).replace(".", ","));
    const G = []; c.teams.forEach(t => { let s = 0, i0 = null; M.forEach(m => { const l = m.p.r[t.id]; if (!l) return; if (ganhou(m.p, l[0])) { if (!s) i0 = m; s++; G.push({ v: s, t: t.id, a: i0, b: m }) } else s = 0 }) }); G.sort((a, b) => b.v - a.v); if (G[0] && G[0].v > 1) R.push({ n: "Maior sequência de vitórias", v: `${G[0].v} seguidas`, t: G[0].t, w: qName(c, G[0].a.q) === qName(c, G[0].b.q) ? qName(c, G[0].b.q) : `${qName(c, G[0].a.q)} a ${qName(c, G[0].b.q)}`, e: new Set(G.filter(x => x.v === G[0].v && x.t !== G[0].t).map(x => x.t)).size });
    let mr = null; feitas(c).forEach(i => c.teams.forEach(t => { const e = ent(c, c.quedas[i], t.id); if (has(e)) { const v = pts(c, e); if (!mr || v > mr.v) mr = { v, t: t.id, i } } })); if (mr) R.push({ n: `Mais pontos numa ${uni(c)}`, v: `${nf(mr.v)} pts`, t: mr.t, w: qName(c, mr.i), e: 0 }); return R;
  }
  function destHTML(c) {
    const D = temPs(c) ? DS : DS.filter(x => ["lid", "rec", "pre"].includes(x[0])), k = D.some(x => x[0] === S.ds) ? S.ds : D[0][0];
    return `${barraT(c, "")}<div class="cpk-dsn" role="group" aria-label="Destaques">${D.map(([a, n]) => `<button data-cpk-ds="${a}" aria-pressed="${a === k}">${n}</button>`).join("")}</div>${k === "semana" ? semanaHTML(c) : k === "lid" ? lidHTML(c) : k === "rec" ? recHTML(c) : k === "pre" ? preHTML(c) : ""}</section>${k === "dup" ? dupHTML(c) : ""}`;
  }
  function recHTML(c) {
    const R = recordes(c); return R.length ? `<div class="cpk-in"><ul class="cpk-rec">${R.map(r => `<li>${av(c, r.t, "m")}<div><small>${esc(r.n)}</small><button data-cpk-sub="info:${r.t}">${esc(tn(c, r.t))}</button><small>${r.p ? `<button class="cpk-ln" data-cpk-sub="jogo:${r.p}">${esc(r.w)}</button>` : esc(r.w)}${r.e ? `, mais ${r.e} com a mesma marca` : ""}</small></div><b>${esc(r.v)}</b></li>`).join("")}</ul></div>` : `<p class="muted cpk-empty">Os recordes aparecem depois da primeira ${esc(uni(c))}.</p>`;
  }
  function dupHTML(c) {
    const P = pares(c), mx = Math.max(0, ...P.J.map(z => z.n)), mi = Math.max(2, Math.ceil(mx / 3)), J = P.J.filter(z => z.n >= mi).sort(porAprov), riv = Object.values(P.R).filter(z => z.a < z.b && z.n >= mi).sort((a, b) => b.n - a.n || Math.abs(a.w * 2 - a.n) - Math.abs(b.w * 2 - b.n)).slice(0, 6);
    return J.length ? `<div class="cpk-duo"><section class="cpk-card"><h5>Melhores duplas</h5><p class="muted cpk-leg">No mesmo time, com pelo menos ${mi} partidas juntos.</p>${J.slice(0, 6).map(z => `<button class="cpk-dp" data-cpk-sub="vs:${z.a}:${z.b}"><span>${av(c, z.a)}${av(c, z.b)}</span><div><b>${esc(tn(c, z.a))} e ${esc(tn(c, z.b))}</b><small>${z.w} ${z.w === 1 ? "vitória" : "vitórias"} em ${z.n} partidas</small></div><strong>${pct(z)}</strong></button>`).join("")}</section>
      <section class="cpk-card"><h5>Rivalidades</h5><p class="muted cpk-leg">Quem mais se enfrentou em times opostos.</p>${riv.map(z => `<button class="cpk-dp" data-cpk-sub="vs:${z.a}:${z.b}"><span>${av(c, z.a)}${av(c, z.b)}</span><div><b>${esc(tn(c, z.a))} x ${esc(tn(c, z.b))}</b><small>${z.n} confrontos</small></div><strong>${z.w} × ${z.n - z.w}</strong></button>`).join("")}</section></div>` : `<p class="muted cpk-empty">As duplas aparecem depois de algumas partidas juntos.</p>`;
  }

  /* ---------- resumo da rodada ---------- */
  function rodadaDados(c, qi) {
    const q = c.quedas[qi], B = balOf(c), K = killR(c), ps = q.ps || [], T1 = ate(c, [qi]), L = T1.filter(x => x.j).map(x => { const N = ps.map(p => notas(p)[x.id]).filter(v => v != null), S0 = k => ps.reduce((a, p) => a + (p.r[x.id] ? p.r[x.id][SI[k]] || 0 : 0), 0); return { id: x.id, p: x.p + (x.pn || 0), k: K ? x.r[K.id] || 0 : null, kd: x.bal, d: B && x.bn ? x.r[B.b] || 0 : null, w: x.w, n: x.n || ps.filter(p => p.r[x.id]).length, nota: N.length ? N.reduce((a, b) => a + b, 0) / N.length : null, nn: N.length, real: S0("real"), a: S0("a"), lev: S0("lev") } }).sort((a, b) => b.p - a.p || b.w - a.w || (b.kd || 0) - (a.kd || 0));
    const mx = Math.max(0, ...L.map(x => x.nn)), C = L.filter(x => x.nota != null && x.nn >= mx / 2).sort((a, b) => b.nota - a.nota), mvp = C[0] || L[0], top = (k, n, f) => { const z = L.filter(x => x[k] != null).sort((a, b) => b[k] - a[k])[0]; return z && z[k] > 0 ? { n, id: z.id, v: f(z[k]) } : null };
    return { q, L, mvp, ps, H: [top("k", "Mais kills", nf), top("kd", "Melhor KD", v => v.toFixed(2).replace(".", ",")), top("real", "Maior dano real", int), top("a", "Mais assistências", int), top("lev", "Mais levantados", int)].filter(Boolean) };
  }
  const venceu = (c, p) => { const l = ganhou(p, 0) ? 0 : ganhou(p, 1) ? 1 : null; return l == null ? [] : Object.entries(p.r).filter(([t, x]) => x[0] === l && gente(c).some(y => y.id === t)).map(x => x[0]) };
  function resumoHTML(c, qid) {
    const F = feitas(c).slice().reverse(); let qi = c.quedas.findIndex(q => q.id === qid); if (qi < 0 || !F.includes(qi)) qi = F[0]; if (qi == null) { S.sub = null; return tabPHTML(c) } S.sub = { k: "rodada", a: c.quedas[qi].id }; const D = rodadaDados(c, qi), m = D.mvp, d = qDia(c, D.q);
    return `${topo("Resumo", `<button class="btn sm" data-cpk="rdfoto">${ico("baixar")} Baixar foto</button>`)}<section class="cpk-card cpk-rs"><label class="cpk-f"><span class="cpk-sr">Escolher ${esc(uni(c))}</span><select data-cpk-rs>${F.map(i => { const z = qDia(c, c.quedas[i]); return `<option value="${c.quedas[i].id}" ${i === qi ? "selected" : ""}>${c.cfg.dia ? "Rodada de " : ""}${esc(qName(c, i))}${z ? `, ${diaSem(z)}` : ""}</option>` }).join("")}</select></label>
      ${m ? `<div class="cpk-mvp">${av(c, m.id, "g")}<div><small>${m.nota != null ? "Melhor em campo" : "Maior pontuador"}</small><b>${esc(tn(c, m.id))}</b><small>${[`${nf(m.p)} pontos`, m.k != null && `${nf(m.k)} kills`, m.kd != null && `KD ${m.kd.toFixed(2).replace(".", ",")}`].filter(Boolean).join(" · ")}</small></div>${m.nota != null ? chipN(m.nota, `q:${D.q.id}:${m.id}`) : ""}</div>` : ""}</section>
      <div class="cpk-duo"><section class="cpk-card"><h5>Classificação do dia</h5><table class="cpk-st cpk-pt"><thead><tr><th>Jogador</th><th>Pontos</th><th>Kills</th><th>KD</th><th>Nota</th></tr></thead><tbody>${D.L.map(x => `<tr><th>${jg(c, x.id)}</th><td><b>${nf(x.p)}</b></td><td>${x.k == null ? "–" : nf(x.k)}</td><td>${x.kd == null ? "–" : x.kd.toFixed(2).replace(".", ",")}</td><td>${x.nota == null ? "–" : chipN(x.nota, `q:${D.q.id}:${x.id}`)}</td></tr>`).join("")}</tbody></table></section>
      <div class="cpk-pil"><section class="cpk-card"><h5>Destaques do dia</h5>${D.H.map(h => `<div class="cpk-dp"><span>${av(c, h.id)}</span><div><b>${esc(tn(c, h.id))}</b><small>${h.n}</small></div><strong>${h.v}</strong></div>`).join("")}</section>${D.ps.length ? `<section class="cpk-card"><h5>Partidas</h5>${D.ps.map((p, i) => `<button class="cpk-dp" data-cpk-sub="jogo:${p.id}"><span class="pl">${p.s ? `${Math.max(...p.s)}×${Math.min(...p.s)}` : "–"}</span><div><b>${i + 1}ª partida${p.at ? `, ${hora(p.at).slice(-5)}` : ""}</b><small>Vitória de ${esc(venceu(c, p).map(t => tn(c, t)).join(", ")) || "–"}</small></div>${ico("seta")}</button>`).join("")}</section>` : ""}</div></div>${S.ro ? "" : `<div class="cpk-tools"><button class="btn ghost sm" data-cpk-q="${D.q.id}">${ico("lapis")} Abrir em Lançar</button></div>`}`;
  }

  /* ---------- pincel das fotos (mesmo acabamento em todas) ---------- */
  const imgs = {}; const carrega = u => imgs[u] || (imgs[u] = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[u]; ok(null) }; if (/^https/.test(u)) i.crossOrigin = "anonymous"; i.src = u }));
  async function fotosDe(c, ids) { const o = {}; await Promise.all(ids.map(async t => { const f = fotoDe(c, t); if (f) o[t] = await carrega(f) })); return o }
  function bola(x, c, F, id, X, Y, r, cor, fam) { x.save(); x.beginPath(); x.arc(X, Y, r, 0, 7); x.closePath(); x.fillStyle = "#22305f"; x.fill(); x.clip(); if (F[id]) x.drawImage(F[id], X - r, Y - r, r * 2, r * 2); else { x.fillStyle = "#dfe6fb"; x.font = `700 ${Math.round(r * .8)}px ${fam}`; x.textAlign = "center"; const b = x.textBaseline; x.textBaseline = "middle"; x.fillText(sigla(tn(c, id)), X, Y + 1); x.textBaseline = b } x.restore(); if (cor) { x.beginPath(); x.arc(X, Y, r, 0, 7); x.lineWidth = Math.max(3, r / 14); x.strokeStyle = cor; x.stroke() } }
  async function rodadaFoto(c, qi) {
    const cs = getComputedStyle(document.documentElement), H = cs.getPropertyValue("--f-head") || "system-ui", B = cs.getPropertyValue("--f-body") || "system-ui"; try { await Promise.all([document.fonts.load(`700 60px ${H}`), document.fonts.load(`700 30px ${B}`), document.fonts.load(`500 24px ${B}`), document.fonts.ready]) } catch (e) { }
    const D = rodadaDados(c, qi), I = await fotosDe(c, D.L.map(x => x.id)), logo = await carrega("ia-enzola.webp"), W = 1080, P = 60, m = D.mvp, INK = "#f3f6ff", MUT = "#a3afd6", OURO = "#f2c14e", d = qDia(c, D.q), alt = 176 + (m ? 330 : 0) + 84 + Math.ceil(D.H.length / 2) * 112 + (D.ps.length ? 84 + D.ps.length * 84 : 0) + 118 + D.L.length * 72 + 100, k = Math.min(2, 8000 / alt), cv = document.createElement("canvas"), x = cv.getContext("2d"); cv.width = Math.round(W * k); cv.height = Math.round(alt * k); x.scale(k, k); x.textBaseline = "alphabetic";
    const tx = (t, X, Y, f, cor, al = "left", max) => { t = String(t); x.font = f; if (max) { const z = /(\d+)px/.exec(f); let n = +z[1]; while (x.measureText(t).width > max && n > 22) { n -= 2; x.font = f.replace(z[0], n + "px") } while (x.measureText(t).width > max && t.length > 2) t = t.slice(0, -2) + "…" } x.fillStyle = cor; x.textAlign = al; x.fillText(t, X, Y) }, cx = (X, Y, w, h, r, cor) => { x.fillStyle = cor; x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h); x.fill() }, nt = (v, X, Y, w = 74, h = 44, f = 26) => { const C = { n4: ["#1f9d63", "#fff"], n3: ["#3a7bd5", "#fff"], n2: ["#e0a93b", "#1b1400"], n1: ["#c9504a", "#fff"] }[notaC(v)]; cx(X - w / 2, Y - h / 2, w, h, h / 4, C[0]); tx(nota1(v), X, Y + f * .36, `700 ${f}px ${H}`, C[1], "center") };
    const g = x.createLinearGradient(0, 0, W, alt); g.addColorStop(0, "#16235a"); g.addColorStop(.45, "#0d1536"); g.addColorStop(1, "#0a1029"); x.fillStyle = g; x.fillRect(0, 0, W, alt);
    let y = 48; if (logo) { x.save(); x.beginPath(); x.arc(P + 40, y + 40, 40, 0, 7); x.clip(); x.drawImage(logo, P, y, 80, 80); x.restore() } const lx = P + (logo ? 104 : 0); tx(c.name, lx, y + 36, `700 38px ${H}`, INK, "left", 560); tx(`Resumo da rodada · ${modal(c)}`, lx, y + 72, `500 24px ${B}`, MUT, "left", 560); tx(qName(c, qi), W - P, y + 40, `700 46px ${H}`, INK, "right", 320); if (d) tx(diaSem(d), W - P, y + 72, `500 24px ${B}`, MUT, "right"); y = 176;
    if (m) { cx(P, y, W - P * 2, 290, 28, "rgba(242,193,78,.11)"); bola(x, c, I, m.id, P + 145, y + 145, 105, OURO, H); const X = P + 290; tx(m.nota != null ? "Melhor em campo" : "Maior pontuador", X, y + 76, `600 27px ${B}`, OURO); tx(tn(c, m.id), X, y + 146, `700 70px ${H}`, INK, "left", m.nota != null ? 440 : 610); tx([`${nf(m.p)} pontos`, m.k != null && `${nf(m.k)} kills`, m.kd != null && `KD ${m.kd.toFixed(2).replace(".", ",")}`].filter(Boolean).join("  ·  "), X, y + 200, `600 28px ${B}`, "#dbe3fb", "left", 460); if (m.nota != null) { nt(m.nota, W - P - 105, y + 132, 140, 100, 60); tx("nota do dia", W - P - 105, y + 218, `500 22px ${B}`, MUT, "center") } y += 330 }
    const tit = t => { tx(t, P, y + 40, `700 30px ${H}`, INK); y += 64 }; if (D.H.length) { tit("Destaques do dia"); const w = (W - P * 2 - 20) / 2; D.H.forEach((h, i) => { const X = P + (i % 2) * (w + 20), Y = y + Math.floor(i / 2) * 112, last = i === D.H.length - 1 && i % 2 === 0, ww = last ? W - P * 2 : w; cx(X, Y, ww, 96, 18, "rgba(170,190,240,.09)"); bola(x, c, I, h.id, X + 56, Y + 48, 34, "", H); tx(h.n, X + 108, Y + 40, `500 22px ${B}`, MUT); tx(tn(c, h.id), X + 108, Y + 74, `700 28px ${B}`, INK, "left", ww - 270); tx(h.v, X + ww - 24, Y + 61, `700 38px ${H}`, INK, "right") }); y += Math.ceil(D.H.length / 2) * 112 + 20 }
    if (D.ps.length) { tit("Partidas"); D.ps.forEach((p, i) => { const V = venceu(c, p); cx(P, y, W - P * 2, 70, 16, "rgba(170,190,240,.06)"); tx(p.s ? `${Math.max(...p.s)} × ${Math.min(...p.s)}` : "–", P + 24, y + 46, `700 32px ${H}`, INK); tx(`${i + 1}ª partida${p.at ? ` · ${hora(p.at).slice(-5)}` : ""}`, P + 150, y + 44, `500 23px ${B}`, MUT); let X = W - P - 40; V.slice().reverse().forEach(t => { bola(x, c, I, t, X, y + 35, 25, "", H); X -= 58 }); tx("venceram", X + 14, y + 44, `500 21px ${B}`, MUT, "right"); y += 84 }); y += 20 }
    tit("Classificação do dia"); const bl = balOf(c), KS = killR(c), Q = [["Pontos", l => nf(l.p)], ...(posOf(c).length || c.cfg.rules.some(isWin) ? [["Vitórias", l => nf(l.w)]] : []), ...(KS ? [["Kills", l => l.k == null ? "–" : nf(l.k)]] : []), ...(bl ? [[bl.t === "kd" ? "Mortes" : "Sofridos", l => l.d == null ? "–" : nf(l.d)], [BAL[bl.t][1], l => balF(bl.t, l.kd)]] : []), ...(D.L.some(l => l.nota != null) ? [["Nota", null]] : [])], qw = Math.min(125, 580 / Q.length), qx = i => W - P - 48 - (Q.length - 1 - i) * qw, nw = qx(0) - 52 - (P + 132); Q.forEach(([t], i) => tx(t, qx(i), y - 22, `600 21px ${B}`, MUT, "center")); y += 6;
    D.L.forEach((l, i) => { cx(P, y, W - P * 2, 62, 14, i % 2 ? "rgba(170,190,240,.045)" : "rgba(170,190,240,.095)"); tx(i + 1, P + 34, y + 41, `700 25px ${B}`, i < 3 ? OURO : MUT, "center"); bola(x, c, I, l.id, P + 92, y + 31, 23, "", H); tx(tn(c, l.id), P + 132, y + 41, `700 27px ${B}`, INK, "left", nw); Q.forEach(([t, f], j) => { if (f) tx(f(l), qx(j), y + 41, j ? `600 26px ${B}` : `700 29px ${B}`, j ? "#dbe3fb" : INK, "center"); else l.nota == null ? tx("–", qx(j), y + 41, `600 26px ${B}`, MUT, "center") : nt(l.nota, qx(j), y + 31, 70, 40, 24) }); y += 72 });
    tx("jogos-enzola.vercel.app", W / 2, alt - 36, `500 21px ${B}`, MUT, "center"); const f = await new Promise(ok => cv.toBlob(ok, "image/png")); if (!f) throw new Error("foto"); return f;
  }

  /* ---------- link público (só leitura) ---------- */
  const pubs = {}, slugs = {}; let slSql = 0;   // slugs: final do endereço de cada campeonato; slSql = falta rodar campeonato-link.sql
  const slugDe = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40).replace(/^-+|-+$/g, "");
  const linkPub = c => slugs[c.id] ? `${location.origin}/c/${slugs[c.id]}` : `${location.origin}${location.pathname.replace(/[^/]*$/, "")}campeonato.html?c=${c.id}`;
  async function pubVer(c) { if (S.ro || !S.meta[c.id] || pubs[c.id] !== undefined || !sb) return; pubs[c.id] = null; try { const ver = k => sb.from("camps").select(k).eq("id", c.id).maybeSingle(); let { data, error } = await ver("publico,slug"); if (error && /slug/i.test(error.message || "")) { slSql = 1; ({ data, error } = await ver("publico")) } if (error) throw error; slugs[c.id] = data && data.slug || ""; pubs[c.id] = !!(data && data.publico) } catch (e) { pubs[c.id] = "sql" } soft() }
  async function pubMuda(c, on) {
    if (!user || !sb) { toast("Entre na sua conta para criar o link."); return } S.pubB = 1; render();
    try { if (!S.meta[c.id]) { const d = clone(c), { data, error } = await sb.rpc("camp_share", { p_id: c.id, p_data: d }); if (error) throw error; S.meta[c.id] = { owner: user.id, mods: [], rev: Number(data), by: user.id, base: d }; save() } const { error } = await sb.rpc("camp_publicar", { p_id: c.id, p_on: on }); if (error) throw error; pubs[c.id] = on; if (on && !slugs[c.id] && !slSql) await slugTenta(c); toast(on ? "Link público ligado." : "Link desligado: quem tinha o endereço não vê mais.") }
    catch (e) { pubs[c.id] = /camp_publicar|schema cache|does not exist|PGRST202/i.test(`${e.message} ${e.code}`) ? "sql" : pubs[c.id]; toast(pubs[c.id] === "sql" ? "Falta rodar o arquivo campeonato-publico.sql no Supabase." : "Não consegui mudar o link agora.") } S.pubB = 0; render();
  }
  /* grava o final do endereço no servidor; devolve "" se deu certo ou o motivo */
  async function slugSalva(c, v) {
    try { const { data, error } = await sb.rpc("camp_slug", { p_id: c.id, p_slug: v }); if (error) throw error; slugs[c.id] = data || ""; return "" }
    catch (e) { const m = `${e && e.message} ${e && e.code}`; if (/slug_em_uso/.test(m)) return "uso"; if (/slug_invalido/.test(m)) return "inv"; if (/camp_slug|schema cache|does not exist|PGRST202/i.test(m)) { slSql = 1; return "sql" } return "erro" }
  }
  /* link recém-criado: já sai com o nome do campeonato. Se alguém usa, tenta com um número no fim */
  async function slugTenta(c) { const b = slugDe(c.name); if (b.length < 3) return; for (let i = 1; i < 6; i++) if (await slugSalva(c, i > 1 ? `${b.slice(0, 37).replace(/-$/, "")}-${i}` : b) !== "uso") return }
  async function slugForm(c, f) {
    const v = slugDe(f.elements.s.value), b = f.querySelector(".btn"); if (v.length < 3) { toast("Use pelo menos 3 letras ou números."); return } if (v === slugs[c.id]) { toast("O endereço já é esse."); return }
    if (slugs[c.id] && !(await PERG(`Trocar o endereço? Quem tem /c/${slugs[c.id]} vai precisar do novo.`))) return; b.disabled = true; const e = await slugSalva(c, v); b.disabled = false;
    if (e === "uso") { toast("Outro campeonato já usa esse nome. Tente outro."); return } if (e === "sql") toast("Falta rodar o arquivo campeonato-link.sql no Supabase."); else if (e) { toast(e === "inv" ? "Use só letras, números e hífen." : "Não consegui salvar agora. Tente de novo."); return } else toast("Endereço salvo!"); if (document.activeElement) document.activeElement.blur(); render();
  }
  function pubHTML(c) {
    const v = pubs[c.id]; return `<div class="cpk-form"><p class="muted cpk-leg">Quem abrir o link vê a tabela, os jogadores e os comparativos, sem precisar de conta e sem poder mudar nada. O dono e os moderadores podem ligar e desligar. Prints não aparecem. As punições e advertências publicadas nos comunicados aparecem com o motivo.</p>${v === "sql" ? `<p class="cpk-warn">Falta rodar o arquivo campeonato-publico.sql no Supabase (SQL Editor) para ligar esta função.</p>` : ""}
      ${v === true ? `<div class="cpk-lk"><input readonly value="${esc(linkPub(c))}" aria-label="Link público"><button class="btn sm" data-cpk="pubcop">Copiar link</button></div>${slSql ? `<p class="muted cpk-leg">Para escolher um nome no lugar desse código, rode o arquivo campeonato-link.sql no Supabase.</p>` : `<form class="cpk-f" data-cpk-slug><label for="cpk-slug">Final do endereço</label><div class="cpk-slg"><span>${esc(location.host)}/c/</span><input id="cpk-slug" name="s" maxlength="40" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" value="${esc(slugs[c.id] || slugDe(c.name))}"><button class="btn sm">Salvar</button></div><small class="muted">Letras, números e hífen. ${slugs[c.id] ? "O link antigo, com código, também continua abrindo." : "Salve para trocar o código pelo nome."}</small></form>`}<button class="btn ghost sm" data-cpk="puboff" ${S.pubB ? "disabled" : ""}>Desligar link</button>` : `<button class="btn sm" data-cpk="pubon" ${S.pubB ? "disabled" : ""}>Criar link público</button>`}</div>`;
  }
  /* página pública: campeonato.html chama PK.camp.publico(elemento, dados) */
  function publico(el, c) { const ja = root === el && S.ro; root = el; S.ro = 1; old(c); S.list = [c]; S.cur = c.id; S.view = "camp"; S.meta = {}; if (!ja) { S.tab = location.hash === "#sorteio" ? "times" : "tabela"; S.sub = null; S.sort = "p" } render() }

  /* ================= histórico de alterações (com desfazer) ================= */
  /* no servidor (campeonatos-historico.sql) fica o de todos; neste aparelho fica o que foi feito aqui. Cada versão guarda como estava ANTES da mudança. */
  const ant = {}, HK = id => "pk-camp-h:" + id, semP = c => { const o = clone(c); delete o.prints; return o };
  function foto0(c) { ant[c.id] = JSON.stringify(semP(c)) }
  const hLer = id => { try { return JSON.parse(localStorage.getItem(HK(id)) || "[]") } catch (e) { return [] } };
  function histLocal(c) {
    const a = ant[c.id], n = JSON.stringify(semP(c)); ant[c.id] = n; if (!a || a === n) return; const A = JSON.parse(a); if (same({ ...A, upd: 0 }, { ...JSON.parse(n), upd: 0 })) return;
    let H = hLer(c.id); if (!(H[0] && Date.now() - H[0].at < 45000)) H.unshift({ id: uid(), at: Date.now(), by: user ? user.id : "", d: A }); H = H.slice(0, 15);
    for (; H.length; H.pop()) { try { localStorage.setItem(HK(c.id), JSON.stringify(H)); break } catch (e) { } } if (S.hi && S.hi.id === c.id) S.hi = null;
  }
  async function hBuscar(c) {
    if (S.hi && (S.hi.id === c.id) && (S.hi.L || S.hi.busy)) return; S.hi = { id: c.id, busy: 1 }; let L = null, srv = 0;
    if (S.meta[c.id] && sb) { try { const { data, error } = await sb.rpc("camp_historico", { p_id: c.id }); if (!error && Array.isArray(data)) { L = data.map(x => ({ id: String(x.id), at: Date.parse(x.at), by: x.by, d: x.d })); srv = 1 } } catch (e) { } }
    const who = [...new Set((L || []).map(x => x.by))].filter(x => x && x !== (user && user.id) && !(fr.profs || {})[x]); if (who.length && typeof loadProfiles === "function") try { await loadProfiles(who) } catch (e) { }
    S.hi = { id: c.id, L: L || hLer(c.id), srv, sql: !!S.meta[c.id] && !srv }; soft();
  }
  /* o que mudou entre duas versões, em frases curtas */
  const penNm = p => p.adv ? "Advertência" : "Punição";
  function descreve(a, b) {
    const o = [], N = id => tn(b, id) !== "?" ? tn(b, id) : tn(a, id), M = (L, k = "id") => Object.fromEntries((L || []).map(x => [x[k], x])), lista = L => L.length > 3 ? `${L.slice(0, 3).join(", ")} e mais ${L.length - 3}` : L.join(", "), Q = (c, id) => { const i = (c.quedas || []).findIndex(q => q.id === id); return i < 0 ? "" : qName(c, i) };
    const TA = M(a.teams), TB = M(b.teams), ent1 = (b.teams || []).filter(t => !TA[t.id]), sai = (a.teams || []).filter(t => !TB[t.id]), ren = (b.teams || []).filter(t => TA[t.id] && TA[t.id].n !== t.n), nik = (b.teams || []).filter(t => TA[t.id] && !same(TA[t.id].al || [], t.al || []) && TA[t.id].n === t.n);
    if (ent1.length) o.push(`Entrou: ${lista(ent1.map(t => t.n))}`); if (sai.length) o.push(`Saiu: ${lista(sai.map(t => t.n))}`); ren.slice(0, 2).forEach(t => o.push(`${TA[t.id].n} virou ${t.n}`)); const fts = (b.teams || []).filter(t => TA[t.id] && TA[t.id].ft !== t.ft); if (fts.length) o.push(`Foto de ${lista(fts.map(t => t.n))}`); if (nik.length) o.push(`Nicks de ${lista(nik.map(t => t.n))}`);
    const QA = M(a.quedas), QB = M(b.quedas); let pn = [], px = [], pe = [];
    (b.quedas || []).forEach(q => { const z = QA[q.id], A = M(z && z.ps); (q.ps || []).forEach(p => { if (!A[p.id]) pn.push(q.id); else if (!same({ ...A[p.id], by: 0 }, { ...p, by: 0 })) pe.push(q.id) }); if (!z) { if (!(q.ps || []).length) o.push(`Rodada criada: ${Q(b, q.id)}`) } else { const J = [...new Set([...Object.keys(z.r), ...Object.keys(q.r)])].filter(t => !same(z.r[t], q.r[t])); if (J.length) o.push(`Totais de ${lista(J.map(N))} em ${Q(b, q.id)}`); if ((z.d || "") !== (q.d || "")) o.push(`Data da rodada: ${Q(a, q.id)} virou ${Q(b, q.id)}`) } });
    (a.quedas || []).forEach(q => { const z = QB[q.id], B = M(z && z.ps); (q.ps || []).forEach(p => { if (!B[p.id]) px.push(q.id) }); if (!z) o.push(`Rodada apagada: ${Q(a, q.id)}`) });
    const pt = (L, c, v) => { if (L.length) o.push(`${L.length} ${L.length === 1 ? "partida" : "partidas"} ${L.length === 1 ? v : v + "s"} em ${lista([...new Set(L)].map(id => Q(c, id)))}`) }; pt(pn, b, "lançada"); pt(px, a, "apagada"); pt(pe, b, "corrigida");
    const PA = M(a.pen), PB = M(b.pen); (b.pen || []).forEach(p => { const z = PA[p.id]; const w = penNm(p); if (!z) o.push(`${w}: ${N(p.t)}${p.adv ? "" : ` −${nf(p.p)}`}`); else if (!!z.off !== !!p.off) o.push(`${w} de ${N(p.t)} ${p.off ? "anulada" : "de volta"}`); else if (!same(z, p)) o.push(`${w} de ${N(p.t)} alterada`) }); (a.pen || []).forEach(p => { if (!PB[p.id]) o.push(`${penNm(p)} de ${N(p.t)} retirada`) });
    const VA = M(a.av), VB = M(b.av); (b.av || []).forEach(v => { if (!VA[v.id]) o.push(`Comunicado: ${v.t}`); else if (!same(VA[v.id], v)) o.push(`Comunicado alterado: ${v.t}`) }); (a.av || []).forEach(v => { if (!VB[v.id]) o.push(`Comunicado apagado: ${v.t}`) });
    if (MOD(b)) o.push(...MOD(b).descreve(a, b));
    if (a.name !== b.name) o.push(`Nome: ${b.name}`); if (!!a.fim !== !!b.fim) o.push(b.fim ? "Campeonato encerrado" : "Campeonato reaberto"); const g = c => ({ ...(c.cfg || {}), na: 0, nx: 0 }); if (!same(g(a), g(b))) o.push("Pontuação ou ajustes"); if (!same([(a.cfg || {}).na, (a.cfg || {}).nx], [(b.cfg || {}).na, (b.cfg || {}).nx])) o.push("Notícias automáticas"); if (!same(a.matches || [], b.matches || []) || !same(a.ko, b.ko)) o.push("Placares dos jogos");
    return o.length ? o : ["Pequeno ajuste"];
  }
  function histHTML(c) {
    if (!S.hi || S.hi.id !== c.id || (!S.hi.L && !S.hi.busy)) { setTimeout(() => hBuscar(c), 0) } const h = S.hi && S.hi.id === c.id ? S.hi : null; if (!h || !h.L) return `<p class="muted cpk-empty">Buscando as alterações…</p>`;
    const agora = semP(c), V = h.L.map((x, i) => [x, descreve(x.d, i ? h.L[i - 1].d : agora)]).filter(([x, D], i) => D[0] !== "Pequeno ajuste");
    return `<p class="muted cpk-leg">${h.srv ? "O que o dono e os moderadores mudaram, do mais novo para o mais antigo." : h.sql ? "Aqui aparece só o que foi feito neste aparelho. Para ver o de todos os moderadores, rode o arquivo campeonatos-historico.sql no Supabase." : "O que foi mudado neste aparelho, do mais novo para o mais antigo."} Desfazer tira só aquela mudança; o que veio depois continua.</p>
      ${V.length ? `<ol class="cpk-his">${V.map(([x, D]) => `<li><div><b>${esc(D.slice(0, 3).join(". "))}${D.length > 3 ? ` e mais ${D.length - 3}` : ""}</b><small>${[x.by && S.meta[c.id] ? pj(c, x.by) : "", hora(x.at)].filter(Boolean).join(", ")}</small></div><button class="btn ghost sm" data-cpk-des="${esc(x.id)}">Desfazer</button></li>`).join("")}</ol>` : `<p class="muted cpk-empty">Nenhuma alteração guardada ainda.</p>`}`;
  }
  async function desfaz(c, id) {
    const L = S.hi && S.hi.L || [], i = L.findIndex(x => x.id === id); if (i < 0) return; const antes = L[i].d, depois = i ? L[i - 1].d : semP(c), D = descreve(antes, depois);
    if (!(await PERG(`Desfazer esta mudança?\n\n${D.slice(0, 5).join("\n")}\n\nO que foi feito depois continua valendo.`))) return;
    const n = merge3(depois, antes, semP(c)); n.prints = c.prints || []; n.id = c.id; if (n.ko) koSync(n.ko); const k = S.list.findIndex(x => x.id === c.id); S.list[k] = n; if (n.quedas) ajPrints(n); S.hi = null; touch(n); render(); toast("Mudança desfeita.");
  }

  /* ================= comunicados ================= */
  const TAV = { geral: ["Aviso geral", "megafone", "", ""], prox: ["Próxima rodada", "data", "Próxima rodada", ""], adia: ["Rodada adiada ou cancelada", "data", "Rodada adiada", "A rodada de … foi adiada para …"], regra: ["Mudança de regra", "livro", "Mudança de regra", "A partir da próxima rodada, …"], proib: ["Personagens e armas proibidos", "proibido", "Proibidos no campeonato", "Não vale usar: …"], corr: ["Correção de resultado", "lapis", "Resultado corrigido", "A partida de … foi corrigida: …"], elenco: ["Entrada ou saída de jogador", "pessoa", "Mudança no elenco", "… entrou no campeonato."], premio: ["Premiação", "trofeu", "Premiação", "O campeão leva …"] };
  const TNA = { semana: ["Seleção da semana", "Sai quando a semana termina", "estrela"], resumo: ["Resumo da rodada", "Melhor em campo e números do dia", "tabela"], lider: ["Troca de líder", "Quando alguém assume o 1º lugar", "cima"], recorde: ["Recordes quebrados", "Kills, dano real e nota numa partida", "raio"], seq: ["Sequência de vitórias", "Quem venceu as últimas 3 ou mais", "raio"], campeao: ["Campeão", "Quando o campeonato é encerrado", "trofeu"] };
  const naOn = (c, k) => !((c.cfg.na || []).includes(k));
  const diaTxt = iso => `${diaSem(iso)}, ${dm(iso)}`, fimDia = (c, q) => Math.max(...(q.ps || []).map(p => p.at || 0), 0) || (qDia(c, q) ? +new Date(qDia(c, q) + "T23:30") : 0);
  const motivoTxt = p => { const m = String(p.m || p.why || "").trim().replace(/[.\s]+$/, ""); return !m ? "" : /^por\b/i.test(m) ? " " + m : " por " + m.charAt(0).toLowerCase() + m.slice(1) };
  /* p.adv: advertência, registrada sem tirar ponto (p.p = 0) */
  const advDe = (c, id) => (c.pen || []).filter(p => p.t === id && p.adv && !p.off).sort((a, b) => a.at - b.at), advLim = c => c.cfg.adl ?? 3;
  /* "2ª advertência": a publicada só conta as publicadas, para o número bater no link público */
  const advNm = (c, p) => { const i = advDe(c, p.t).filter(z => z.pub || !p.pub).findIndex(z => z.id === p.id); return i < 0 ? "Advertência" : `${i + 1}ª advertência` };
  const penTxt = (c, p) => p.adv ? `${tn(c, p.t)} recebeu uma advertência${motivoTxt(p)}, sem perder pontos.` : `${tn(c, p.t)} perdeu ${nf(p.p)} ${p.p === 1 ? "ponto" : "pontos"}${motivoTxt(p)}.`;
  /* notícias automáticas: não ficam guardadas, saem dos próprios resultados. Se um resultado muda, a notícia muda junto */
  let naK = "", naL = [];
  function autoNews(c) {
    if (c.fmt !== "pontos") return []; const k = c.id + (c.upd || 0) + "|" + (c.fim ? 1 : 0) + JSON.stringify(c.cfg.na || []) + (c.quedas || []).reduce((a, q) => a + (q.ps || []).length, 0) + c.quedas.length + new Date().toDateString(); if (k === naK) return naL; const F = feitas(c), O = [], rec = {}; let lid = null;
    F.forEach((qi, z) => {
      const q = c.quedas[qi], at = fimDia(c, q), base = { q: q.id, auto: 1 }, T = ate(c, F.slice(0, z + 1)), D = rodadaDados(c, qi), m = D.mvp;
      if (m) O.push({ ...base, id: "resumo:" + q.id, k: "resumo", at, t: `Rodada de ${qName(c, qi)}: ${tn(c, m.id)} foi o melhor`, x: `${[m.nota != null && `Nota ${nota1(m.nota)}`, m.k != null && `${nf(m.k)} kills`, `${nf(m.p)} pontos no dia`].filter(Boolean).join(", ")}.${D.ps.length ? ` ${D.ps.length} ${D.ps.length === 1 ? "partida disputada" : "partidas disputadas"}.` : ""}`, go: "rodada:" + q.id, ph: m.id });
      const l = T[0] && T[0].j && !T[0].eq ? T[0] : null, v = T[1]; if (l && lid && l.id !== lid) O.push({ ...base, id: "lider:" + q.id, k: "lider", at: at + 1, t: `${tn(c, l.id)} é o novo líder`, x: `Chegou a ${nf(l.p)} pontos e passou ${tn(c, lid)}.${v && v.j ? (l.p - v.p > 0 ? ` Vantagem de ${nf(l.p - v.p)} para ${tn(c, v.id)}.` : ` Está empatado em pontos com ${tn(c, v.id)} e leva no desempate.`) : ""}`, go: "info:" + l.id, ph: l.id }); if (l) lid = l.id;
      const nv = []; [["k", "kills", int], ["real", "dano real", int], ["nt", "nota", nota1]].forEach(([k, n, f]) => { let b = null; (q.ps || []).forEach(p => Object.entries(p.r).forEach(([t, L]) => { if (!c.teams.some(x => x.id === t)) return; const w = k === "nt" ? notas(p)[t] : L[SI[k]]; if (w != null && (!b || w > b.w)) b = { w, t, p: p.id } })); if (b && rec[k] != null && b.w > rec[k] + 1e-9) nv.push([n, b, f]); if (b) rec[k] = Math.max(rec[k] ?? -1, b.w) });
      if (nv.length) O.push({ ...base, id: "recorde:" + q.id, k: "recorde", at: at + 2, t: nv.length === 1 ? `Novo recorde de ${nv[0][0]}` : "Recordes quebrados", x: nv.map(([n, b, f]) => `${tn(c, b.t)}: ${f(b.w)}${n === "nota" ? " de nota" : " de " + n}`.replace(" de kills", " kills")).join(". ") + ", numa partida só.", go: "jogo:" + nv[0][1].p, ph: nv[0][1].t });
    });
    /* sequências abertas de 3 vitórias ou mais, todas numa notícia só */
    const M = todasPs(c), Z = c.teams.map(t => { let n = 0; for (let i = M.length - 1; i >= 0; i--) { const L = M[i].p.r[t.id]; if (!L) continue; if (!ganhou(M[i].p, L[0])) break; n++ } return { id: t.id, n } }).filter(x => x.n >= 3).sort((x, y) => y.n - x.n), um = M[M.length - 1];
    if (Z.length) O.push({ id: `seq:${um.p.id}`, k: "seq", auto: 1, q: c.quedas[um.q].id, at: (um.p.at || fimDia(c, c.quedas[um.q])) + 3, t: Z.length === 1 ? `${tn(c, Z[0].id)} venceu as últimas ${Z[0].n}` : "Quem está embalado", x: Z.length === 1 ? "A sequência continua aberta." : `${Z.map(x => `${tn(c, x.id)}: ${x.n} vitórias seguidas`).join(". ")}.`, go: "info:" + Z[0].id, ph: Z[0].id });
    semanas(c).forEach(w => { if (!w.fim && !c.fim) return; const E = selecao(c, w.k); if (E.L.length < 4) return; O.push({ id: "semana:" + w.k, k: "semana", auto: 1, at: Math.min(+new Date(w.ate + "T23:59"), c.fim ? (c.fimAt || Date.now()) - 1 : Infinity), t: `Seleção da semana, ${w.n}`, x: `${E.L.map(x => `${tn(c, x.id)} (${nota1(x.nota)})`).join(", ")}.`, go: "semana:" + w.k, ph: E.L[0].id }) });
    if (c.fim && champs(c).length) O.push({ id: "campeao", k: "campeao", auto: 1, at: c.fimAt || (F.length ? fimDia(c, c.quedas[F[F.length - 1]]) + 9 : Date.now()), t: `${chT(c)}: ${chN(c)}`, x: `${nf(tableP(c)[0].p)} pontos em ${jogos(c, tableP(c)[0])} partidas.`, go: "premios", ph: champs(c)[0] });
    naK = k; return naL = O;
  }
  const catAv = x => x.k === "pun" ? "pun" : x.auto ? "not" : "avi";
  function avLista(c, mod) {
    const P = (c.pen || []).filter(p => p.pub || mod).map(p => ({ id: p.id, k: "pun", at: p.at, q: p.q, t: p.off ? `${penNm(p)} anulada: ${tn(c, p.t)}` : `${tn(c, p.t)} foi ${p.adv ? "advertido" : "punido"}`, x: penTxt(c, p), pen: p, off: p.off, ph: p.t, priv: !p.pub })), nx = c.cfg.nx || [];
    return [...P, ...(c.av || []), ...autoNews(c).filter(x => naOn(c, x.k) && !nx.includes(x.id))].sort((a, b) => !!b.fix - !!a.fix || (b.at || 0) - (a.at || 0));
  }
  /* as notícias automáticas da mesma rodada viram uma só: a principal e, embaixo, as outras */
  const JUN = ["resumo", "lider", "recorde", "seq"];
  function avJunta(L) {
    const G = {}; L.forEach(x => { if (x.auto && x.q && JUN.includes(x.k)) (G[x.q] = G[x.q] || []).push(x) });
    return L.map(x => { const g = x.auto && G[x.q]; if (!g || g.length < 2 || !JUN.includes(x.k)) return x; const z = g.slice().sort((a, b) => JUN.indexOf(a.k) - JUN.indexOf(b.k)); return x === z[0] ? { ...x, sub: z.slice(1) } : null }).filter(Boolean);
  }
  const LK = c => "pk-camp-lido:" + c.id, lido = c => { try { return +localStorage.getItem(LK(c)) || 0 } catch (e) { return 0 } };
  const novos = c => { const l = lido(c) || Date.now() - 1728e5; return avJunta(avLista(c, false)).filter(x => (x.pub || x.at) > l && (x.at || 0) <= Date.now()).length };
  const irBt = x => `<button class="cpk-ln" data-cpk-go="${esc(x.go)}">${{ resumo: "Ver a rodada", recorde: "Ver a partida", semana: "Ver a seleção", campeao: "Ver os prêmios" }[x.k] || "Ver o jogador"}</button>`;
  function avHTML(c) {
    const mod = !S.ro, A = avJunta(avLista(c, mod)), K = [["", "Todos"], ["avi", "Avisos"], ["pun", "Punições"], ["not", "Notícias"]].filter(([k]) => !k || A.some(x => catAv(x) === k)), f = K.some(x => x[0] === S.avf) ? S.avf : "", L = A.filter(x => !f || catAv(x) === f), n = 12 + S.avn * 12, l0 = S.lido0 || 0; let dia = "";
    const item = x => {
      const ic = x.k === "pun" ? "alerta" : x.auto ? TNA[x.k][2] : (TAV[x.k] || TAV.geral)[1], qi = x.q ? (c.quedas || []).findIndex(q => q.id === x.q) : -1, d = x.at ? new Date(x.at) : null, ds = d ? d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" }) : "", cab = x.fix ? "Fixado" : ds, h = cab !== dia ? `<h6 class="cpk-nd">${cab}</h6>` : ""; dia = cab;
      const meta = [x.fix && ds, qi >= 0 && x.k !== "resumo" ? `Rodada de ${esc(qName(c, qi))}` : x.k === "pun" ? "Sem rodada" : "", x.pen && x.pen.adv && !x.off ? advNm(c, x.pen) : "", x.d ? `<b>${esc(diaTxt(x.d))}${x.h ? ` às ${esc(x.h.replace(":", "h"))}` : ""}</b>` : ""].filter(Boolean);
      const op = !mod ? "" : x.k === "pun" ? `${x.priv ? `<button data-cpk-avx="pub:${x.id}">Publicar</button>` : ""}${fechado(c) ? "" : `<button data-cpk-avx="edp:${x.id}">Editar</button><button data-cpk-avx="off:${x.id}">${x.off ? "Voltar a valer" : `Anular ${penNm(x.pen).toLowerCase()}`}</button><button data-cpk-avx="del:${x.id}">Apagar</button>`}` : x.sub ? `<button data-cpk-avx="esc:${esc([x, ...x.sub].map(z => z.id).join(","))}">Esconder esta</button><button data-cpk-pick="na">Escolher as notícias automáticas</button>` : x.auto ? `<button data-cpk-avx="esc:${esc(x.id)}">Esconder esta</button><button data-cpk-avx="tip:${x.k}">Desligar “${TNA[x.k][0]}”</button>` : `<button data-cpk-avx="ed:${x.id}">Editar</button><button data-cpk-avx="fix:${x.id}">${x.fix ? "Tirar do topo" : "Fixar no topo"}</button><button data-cpk-avx="del:${x.id}">Apagar</button>`;
      return `${h}<article class="cpk-nw ${catAv(x)} ${x.off ? "off" : ""} ${x.at > l0 && l0 ? "nv" : ""}"><span class="cpk-nwi">${x.ph && x.k !== "campeao" ? av(c, x.ph) : ""}<i>${ico(ic)}</i></span><div><h5>${esc(x.t)}</h5>${x.x ? `<p>${esc(x.x).replace(/\n/g, "<br>")}</p>` : ""}<small>${[...meta, x.priv ? "Só moderadores veem" : "", x.go ? irBt(x) : ""].filter(Boolean).map(z => `<span>${z}</span>`).join("")}</small>${x.sub ? `<ul>${x.sub.map(z => `<li>${ico(TNA[z.k][2])}<div><b>${esc(z.t)}</b><p>${esc(z.x)}</p>${irBt(z)}</div></li>`).join("")}</ul>` : ""}</div>${op ? `<details class="cpk-mn"><summary aria-label="Opções">${ico("pontos")}</summary><div>${op}</div></details>` : ""}</article>`;
    };
    const jb = c.fmt === "pontos" && A.length ? `<button class="btn ghost sm" data-cpk-go="jornal:">${ico("livro")} Jornal do dia</button>` : "";
    return `${!mod && jb ? `<div class="cpk-tools avt">${jb}</div>` : ""}${mod ? `${S.av ? avForm(c) : `<div class="cpk-tools avt"><button class="btn sm" data-cpk-avn="">${ico("mais")} Novo comunicado</button><button class="btn ghost sm" data-cpk-pick="na" aria-label="Notícias automáticas" title="Notícias automáticas" aria-expanded="${S.pick === "na"}">${ico("ajustes")} <span>Notícias automáticas</span></button>${jb}</div>`}${S.pick === "na" ? naHTML(c) : ""}` : ""}
      <section class="cpk-card cpk-tabc">${K.length > 2 ? `<div class="cpk-bar"><div class="cpk-view" role="group" aria-label="Filtrar comunicados">${K.map(([k, t]) => `<button data-cpk-avf="${k}" aria-pressed="${f === k}">${t}</button>`).join("")}</div></div>` : ""}
      <div class="cpk-nws">${L.slice(0, n).map(item).join("") || `<p class="muted cpk-empty">Nenhum comunicado ainda.${mod ? " Escreva o primeiro ou espere a próxima rodada: as notícias automáticas aparecem aqui." : ""}</p>`}</div>${L.length > n ? `<button class="cpk-mais" data-cpk-avm>Ver mais antigos</button>` : ""}</section>`;
  }
  function naHTML(c) {
    const nx = (c.cfg.nx || []).length; return `<section class="cpk-card cpk-na0"><div><h5>Notícias automáticas</h5><p class="muted cpk-leg">Saem sozinhas dos resultados. O que você desligar some para todo mundo, também no link público.</p></div>${Object.entries(TNA).map(([k, [n, d]]) => `<label class="cpk-sw"><span><b>${n}</b><small>${d}</small></span><input type="checkbox" role="switch" data-cpk-nw="${k}" ${naOn(c, k) ? "checked" : ""}><i></i></label>`).join("")}${nx ? `<button class="btn ghost sm" data-cpk-avx="mos:1">Mostrar de novo as ${nx} escondidas</button>` : ""}</section>`;
  }
  const MOT = ["usar o personagem ", "usar a arma ", "chegar atrasado", "abandonar a partida", "ofender outro jogador"];
  function avForm(c) {
    const a = S.av, pun = a.k === "pun", adv = pun && !!a.adv, F = c.quedas ? ordQ(c).slice().reverse() : [], comp = !!S.meta[c.id], selQ = `<label class="cpk-f"><span>Rodada</span><select name="q"><option value="">${pun ? "Sem rodada definida" : "Nenhuma"}</option>${F.map(i => `<option value="${c.quedas[i].id}" ${a.q === c.quedas[i].id ? "selected" : ""}>${esc(qName(c, i))}</option>`).join("")}</select></label>`;
    if (pun && fechado(c)) return trava(c);
    return `<form class="cpk-card cpk-avf" data-cpk-avform><div class="cpk-avh"><h5>${a.id ? "Editar" : pun ? "Nova" : "Novo"} ${adv ? "advertência" : pun ? "punição" : "comunicado"}</h5><button type="button" class="btn ghost sm" data-cpk-avn="x">Cancelar</button></div>
      ${a.id ? "" : `<label class="cpk-f"><span>Tipo</span><select name="k" data-cpk-avk><option value="pun" ${pun ? "selected" : ""}>Punição ou advertência</option>${Object.entries(TAV).map(([k, v]) => `<option value="${k}" ${a.k === k ? "selected" : ""}>${v[0]}</option>`).join("")}</select></label>`}
      ${pun ? `<div class="cpk-chips" role="group" aria-label="O que aplicar"><button type="button" data-cpk-adv="0" aria-pressed="${!adv}">Tirar pontos</button><button type="button" data-cpk-adv="1" aria-pressed="${adv}">Advertência, sem tirar pontos</button></div>
      <div class="cpk-g3"><label class="cpk-f"><span>Jogador</span><select name="t" required><option value="">Escolha</option>${gente(c).map(t => `<option value="${t.id}" ${a.t === t.id ? "selected" : ""}>${esc(t.n)}</option>`).join("")}</select></label>${adv ? "" : `<label class="cpk-f"><span>Pontos a tirar</span><input name="p" inputmode="decimal" required value="${a.p == null ? "" : nf(a.p)}" placeholder="5"></label>`}${selQ}</div>
      <label class="cpk-f"><span>${adv ? "Foi advertido por…" : "Perdeu pontos por…"}</span><input name="w" maxlength="120" value="${esc(a.w || "")}" placeholder="usar o personagem Luqueta"></label><div class="cpk-chips">${MOT.map(m => `<button type="button" data-cpk-mot="${esc(m)}">${esc(m.trim())}</button>`).join("")}</div>
      <p class="cpk-prv" aria-live="polite">${esc(avPrev(c, a))}</p>`
      : `<label class="cpk-f"><span>Título</span><input name="ti" maxlength="80" required value="${esc(a.t0 || "")}" placeholder="Ex.: Rodada de sábado confirmada"></label><label class="cpk-f"><span>Texto</span><textarea name="x" maxlength="600" rows="3" placeholder="Escreva o que todo mundo precisa saber.">${esc(a.x || "")}</textarea></label><div class="cpk-g3">${a.k === "prox" || a.d ? `<label class="cpk-f"><span>Dia</span><input type="date" name="d" value="${esc(a.d || "")}"></label><label class="cpk-f"><span>Hora</span><input type="time" name="h" value="${esc(a.h || "")}"></label>` : F.length ? selQ : ""}</div>`}
      <div class="cpk-avo">${pun ? `<label class="ck"><input type="checkbox" name="pub" ${a.pub !== 0 ? "checked" : ""}> Publicar nos comunicados (com o motivo)</label>` : `<label class="ck"><input type="checkbox" name="fix" ${a.fix ? "checked" : ""}> Fixar no topo</label>`}${comp && !a.id ? `<label class="ck"><input type="checkbox" name="si" ${a.si !== 0 ? "checked" : ""}> Avisar os moderadores no sininho</label>` : ""}</div>
      <div class="cpk-acts"><button class="btn">${a.id ? "Salvar" : pun ? `Aplicar ${adv ? "advertência" : "punição"}` : "Publicar"}</button></div></form>`;
  }
  const avPrev = (c, a) => { const qi = c.quedas ? c.quedas.findIndex(q => q.id === a.q) : -1; return a.t && (a.adv || a.p) ? `${penTxt(c, { t: a.t, p: a.p, m: a.w, adv: a.adv })}${qi >= 0 ? ` Rodada de ${qName(c, qi)}.` : ""}${a.adv && !(c.pen || []).some(p => p.id === a.id && p.adv) ? ` Será a ${advDe(c, a.t).length + 1}ª advertência.` : ""}` : `Escolha o jogador${a.adv ? "" : " e os pontos"} para ver como o comunicado vai sair.` };
  const avLe = f => { const g = n => f.elements[n], a = S.av; if (!a) return; if (a.k === "pun") { a.t = g("t").value; if (g("p")) a.p = Math.abs(dec(g("p").value) || 0) || null; a.q = g("q").value; a.w = g("w").value; a.pub = g("pub").checked ? 1 : 0 } else { a.t0 = g("ti").value; a.x = g("x").value; if (g("d")) { a.d = g("d").value; a.h = g("h").value } if (g("q")) a.q = g("q").value; a.fix = g("fix").checked } if (g("si")) a.si = g("si").checked ? 1 : 0 };
  async function sininho(c, t, x) { if (!S.meta[c.id] || !sb) return; try { const { error } = await sb.rpc("camp_avisa", { p_id: c.id, p_titulo: t.slice(0, 80), p_texto: x.slice(0, 200) }); if (error) throw error } catch (e) { toast(/does not exist|schema cache|Could not find/i.test(e && e.message || "") ? "Comunicado publicado. Para avisar no sininho, falta rodar campeonatos-historico.sql no Supabase." : /limite/.test(e && e.message || "") ? "Comunicado publicado. O sininho já tocou muitas vezes hoje." : "Comunicado publicado, mas não consegui avisar no sininho.") } }
  function avSalva(c) {
    const a = S.av, now = Date.now(); let t = "", x = "";
    let chega = ""; if (a.k === "pun") {
      if (fechado(c)) return; if (!a.t) { toast("Escolha o jogador."); return } if (!a.adv && !a.p) { toast("Escreva quantos pontos tirar."); return } const w = String(a.w || "").trim().slice(0, 120), o = a.id ? (c.pen || []).find(p => p.id === a.id) : null, p = { ...(o || { id: uid(), at: now, by: user ? user.id : null }), t: a.t, p: a.adv ? 0 : a.p, why: w, q: a.q || null, pub: a.pub }; if (a.adv) p.adv = 1; else delete p.adv;
      if (a.pub) { p.m = w; if (!o || !o.pub) p.pa = now } else delete p.m; c.pen = o ? c.pen.map(z => z.id === a.id ? p : z) : (c.pen || []).concat(p); t = `${tn(c, p.t)} foi ${p.adv ? "advertido" : "punido"}`; x = penTxt(c, p); if (!a.pub) a.si = 0; toast(o ? `${penNm(p)} atualizada.` : x); if (p.adv && !p.off && (!o || !o.adv || o.t !== p.t)) { const n = advDe(c, p.t).length, l = advLim(c); if (l && n % l === 0) chega = p.t }
    } else {
      t = String(a.t0 || "").trim().slice(0, 80); x = String(a.x || "").trim().slice(0, 600); if (!t) { toast("Escreva um título."); return } if (x && x === (TAV[a.k] || [])[3]) { toast("Complete o texto: ainda tem … para preencher."); return } const o = a.id ? (c.av || []).find(v => v.id === a.id) : null, v = { ...(o || { id: uid(), at: now }), k: a.k, t, x }; ["q", "d", "h"].forEach(k => { if (a[k]) v[k] = a[k]; else delete v[k] }); if (a.fix) v.fix = 1; else delete v.fix; c.av = o ? c.av.map(z => z.id === a.id ? v : z) : (c.av || []).concat(v).slice(-150); toast(o ? "Comunicado atualizado." : "Comunicado publicado."); if (v.d) x = `${diaTxt(v.d)}${v.h ? ` às ${v.h.replace(":", "h")}` : ""}${x ? `. ${x}` : "."}`;
    }
    const si = !a.id && a.si !== 0; S.av = null; if (document.activeElement) document.activeElement.blur(); touch(c); render(); if (si) sininho(c, t, x || t); if (chega) advAviso(c, chega);
  }
  function advAviso(c, id) { dlg(`${tn(c, id)} chegou a ${advDe(c, id).length} advertências`, `${penHist(c, id)}<p class="muted cpk-leg">Você pode punir com pontos ou só deixar registrado. O limite deste aviso fica em Ajustes, Jogadores.</p><div class="cpk-acts"><button class="btn" data-cpk-pun="${id}">Punir com pontos</button><button class="btn ghost" data-cpk-dx>Agora não</button></div>`) }
  const avVe = () => { const p = root.querySelector(".cpk-prv"); if (p) p.textContent = avPrev(cur(), S.av) };
  const penDe = (c, id) => (c.pen || []).filter(p => p.t === id && p.pub && !p.off && penVale(c, p));
  /* o "−5" ao lado dos pontos abre o histórico de punições do jogador */
  const penNum = (c, x) => x.pn ? `<button class="cpk-pnb" data-cpk-pn="${x.id}" aria-label="${esc(tn(c, x.id))} perdeu ${nf(x.pn)} pontos em punições: ver o histórico" title="Ver as punições">−${nf(x.pn)}</button>` : "";
  function penHist(c, id) {
    const L = (c.pen || []).filter(p => p.t === id && (!p.adv || p.pub || !S.ro)).sort((a, b) => b.at - a.at), v = L.filter(p => !p.off && !p.adv), na = L.filter(p => !p.off && p.adv).length, t = v.reduce((a, p) => a + p.p, 0);
    return `<p class="cpk-pht">${v.length ? `${v.length} ${v.length === 1 ? "punição" : "punições"}, <b>−${nf(t)} ${t === 1 ? "ponto" : "pontos"}</b> no total.` : "Nenhuma punição valendo."}${na ? ` ${na} ${na === 1 ? "advertência" : "advertências"}.` : ""}</p><ul class="cpk-phl">${L.map(p => { const qi = c.quedas ? c.quedas.findIndex(q => q.id === p.q) : -1, m = p.pub || !S.ro ? String(p.m || p.why || "").trim() : ""; return `<li class="${p.off ? "off" : ""}"><strong>${p.adv ? ico("alerta") : `−${nf(p.p)}`}</strong><div><b>${p.adv ? advNm(c, p) + (m ? ": " + esc(m) : "") : m ? esc(m.charAt(0).toUpperCase() + m.slice(1)) : "Motivo não informado"}</b><small>${[qi >= 0 ? `Rodada de ${esc(qName(c, qi))}` : `Aplicada em ${new Date(p.at).toLocaleDateString("pt-BR")}`, p.off && "anulada", !p.pub && !S.ro && "só moderadores veem o motivo"].filter(Boolean).join(", ")}</small></div></li>` }).join("")}</ul>`;
  }
  /* no perfil, só uma linha; o motivo e a rodada ficam no histórico */
  const penHTML = (c, id) => { const L = penDe(c, id), v = L.filter(p => !p.adv), na = L.length - v.length, t = v.reduce((a, p) => a + p.p, 0); return L.length ? `<p class="cpk-pnl">${[v.length ? `${v.length} ${v.length === 1 ? "punição" : "punições"} (−${nf(t)} ${t === 1 ? "ponto" : "pontos"})` : "", na ? `${na} ${na === 1 ? "advertência" : "advertências"}` : ""].filter(Boolean).join(" e ")}<button class="cpk-ln" data-cpk-pn="${id}">Ver histórico</button></p>` : "" };

  /* janela pequena (detalhe da nota, punição): funciona também no link público */
  function dlg(t, body) {
    fechaDlg(); const d = document.createElement("div"); d.className = "cpk-dlg cpk"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", t); d.innerHTML = `<div class="cpk-dlb"><header><h4>${esc(t)}</h4><button class="cpk-dx" data-cpk-dx aria-label="Fechar">${ico("fechar")}</button></header>${body}</div>`;
    d.addEventListener("click", e => { if (e.target === d) fechaDlg() }); document.body.append(d); d._f = document.activeElement; const b = d.querySelector("[data-cpk-dx]"); b.focus({ preventScroll: true });
  }
  function fechaDlg() { const d = document.querySelector(".cpk-dlg"); if (!d) return false; const f = d._f; d.remove(); if (ftE) { URL.revokeObjectURL(ftE.u); ftE = null } if (f && f.isConnected) f.focus({ preventScroll: true }); return true }

  /* ================= foto do jogador: enviar, trocar, remover ================= */
  function ftDlg(id) {
    const c = cur(), t = c && c.teams.find(x => x.id === id); if (!t) return; const f = fotoDe(c, id), p = ftPad(c, id);
    dlg(`Foto de ${t.n}`, `<div class="cpk-ftd">${av(c, id, "g")}<div><label class="btn cpk-up">${ico(f ? "lapis" : "mais")} ${f ? "Trocar foto" : "Escolher foto"}<input type="file" accept="image/*" data-cpk-ftf="${id}" class="cpk-sr"></label>${f ? `<button class="btn ghost cpk-del" data-cpk-ftx="${id}">${ico("lixo")} Remover foto</button>` : ""}${p && t.ft != null ? `<button class="btn ghost" data-cpk-ftp="${id}">Usar a foto original</button>` : ""}</div></div><p class="muted cpk-leg">Vale para todo mundo: aparece na tabela, nas fotos, no card e no link público.</p>`);
  }
  function ftMuda(id, v) { const c = cur(), t = c && c.teams.find(x => x.id === id); if (!t) return false; if (v == null) delete t.ft; else t.ft = v; touch(c); render(); return true }
  /* enquadrar: arrastar e aproximar num quadrado. F = foto; k = zoom; x,y = centro (0 a 1) */
  let ftE = null;
  const ftCv = (cv, n) => { const { im, k, x, y } = ftE, W = im.naturalWidth, H = im.naturalHeight, l = Math.min(W, H) / k; cv.width = cv.height = n; const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, n, n); g.imageSmoothingQuality = "high"; g.drawImage(im, x * W - l / 2, y * H - l / 2, l, l, 0, 0, n, n) };
  function ftMove(dx, dy, z) { const E = ftE; if (!E) return; if (z) E.k = Math.min(4, Math.max(1, z)); const W = E.im.naturalWidth, H = E.im.naturalHeight, l = Math.min(W, H) / E.k, lim = (v, T) => Math.min(1 - l / 2 / T, Math.max(l / 2 / T, v)); E.x = lim(E.x + dx * l / W, W); E.y = lim(E.y + dy * l / H, H); const cv = document.querySelector("[data-cpk-fcv]"); if (cv) ftCv(cv, 480) }
  function ftAbre(id, file) {
    if (!file) return; if (!/^image\//.test(file.type) || file.size > 25e6) { toast("Escolha uma imagem de até 25 MB."); return } const u = URL.createObjectURL(file), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(u); toast("Este aparelho não abre esse tipo de imagem. Tente um JPG ou PNG.") };
    im.onload = () => {
      const c = cur(); if (!c || !c.teams.some(t => t.id === id)) { URL.revokeObjectURL(u); return }
      dlg(`Enquadrar a foto de ${tn(c, id)}`, `<div class="cpk-fq"><canvas data-cpk-fcv tabindex="0" role="img" aria-label="Arraste para enquadrar. No teclado, use as setas."></canvas></div><label class="cpk-fz"><span>Aproximar</span><input type="range" min="1" max="4" step="0.05" value="1" data-cpk-fz></label><p class="muted cpk-leg">Arraste a foto para centralizar o rosto. O círculo mostra como fica na tabela.</p><div class="cpk-acts"><button class="btn" data-cpk-fok>Salvar foto</button><button class="btn ghost" data-cpk-dx>Cancelar</button></div>`); ftE = { im, id, u, k: 1, x: .5, y: im.naturalHeight > im.naturalWidth ? .4 : .5 }; ftMove(0, 0);
      const cv = document.querySelector("[data-cpk-fcv]"); let p = null; cv.addEventListener("pointerdown", e => { p = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId) } catch (x) { } }); cv.addEventListener("pointermove", e => { if (!p) return; const L = cv.clientWidth; ftMove(-(e.clientX - p[0]) / L, -(e.clientY - p[1]) / L); p = [e.clientX, e.clientY] }); ["pointerup", "pointercancel"].forEach(k => cv.addEventListener(k, () => { p = null }));
      cv.addEventListener("keydown", e => { const m = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.04], ArrowDown: [0, .04] }[e.key]; if (m) { e.preventDefault(); ftMove(...m) } }); document.querySelector("[data-cpk-fz]").addEventListener("input", e => ftMove(0, 0, +e.target.value));
    }; im.src = u;
  }
  async function ftSalva(b) {
    const E = ftE; if (!E) return; if (!user || !sb) { toast("Entre na sua conta para enviar a foto."); return } b.disabled = true; b.textContent = "Enviando…";
    try { const cv = document.createElement("canvas"); ftCv(cv, Math.min(640, Math.max(200, Math.round(Math.min(E.im.naturalWidth, E.im.naturalHeight) / E.k)))); const B = await new Promise((ok, no) => cv.toBlob(x => x ? ok(x) : no(new Error("img")), "image/jpeg", .86)), cid = S.cur, url = await hmUpload(B); if (S.cur !== cid) return; if (ftMuda(E.id, url)) toast("Foto salva."); if (ftE === E) fechaDlg() }
    catch (e) { console.warn(e); toast(/limite/i.test(e && e.message || "") ? "Seu espaço de fotos está cheio. Apague prints ou posts antigos." : "Não consegui enviar a foto. Confira a internet e tente de novo."); if (b.isConnected) { b.disabled = false; b.textContent = "Salvar foto" } }
  }

  /* ================= nota explicada ================= */
  const NPE = { k: "Kills", real: "Dano real", d: "Mortes", a: "Assistências", der: "Derrubados", lev: "Levantados", cura: "Cura" };
  /* a nota de uma partida, item por item, para a janela de detalhe */
  function notaPartes(p, id) { const l = p.r[id], t = l && notaTem(p); return t ? notaDe(p, l, t) : null }
  function notaDlg(c, ref) {
    const [e, a, b] = ref.split(":"), id = b || a, c1 = e === "t" ? recorte(c) : c, P = todasPs(c1).filter(m => e === "p" ? m.p.id === a : e === "q" ? c1.quedas[m.q].id === a : e === "s" ? semanaDe(qDia(c1, c1.quedas[m.q])) === a : true).filter(m => m.p.r[id]).map(m => notaPartes(m.p, id)).filter(Boolean); if (!P.length) return;
    const n = P.length, me = f => P.reduce((x, y) => x + f(y), 0) / n, tot = me(x => x.tot), I = PESO.map(([k]) => { const Z = P.map(x => x.I.find(y => y.k === k)).filter(Boolean); return Z.length ? { k, v: Z.reduce((x, y) => x + y.v, 0) / Z.length, m: Z.reduce((x, y) => x + y.m, 0) / Z.length, c: Z.reduce((x, y) => x + y.c, 0) / n } : null }).filter(Boolean), r = me(x => x.r), mx = Math.max(.6, ...I.map(x => Math.abs(x.c)), Math.abs(r)), s = v => `${v < -.049 ? "−" : v > .049 ? "+" : ""}${Math.abs(v).toFixed(1).replace(".", ",")}`, fv = (k, v) => ["real", "cura"].includes(k) ? int(v) : v.toFixed(n === 1 ? 0 : 1).replace(".", ","), mt = (k, v) => ["real", "cura"].includes(k) ? int(v) : v.toFixed(1).replace(".", ","), li = (nm, sub, v) => `<li><div><b>${nm}</b><small>${sub}</small></div><i class="${v >= 0 ? "u" : "d"}"><u style="width:${(Math.abs(v) / mx * 50).toFixed(1)}%"></u></i><strong>${s(v)}</strong></li>`;
    dlg(`Nota de ${tn(c, id)}`, `<div class="cpk-ntt">${chipN(tot)}<p>${n === 1 ? "Nesta partida" : `Média de ${n} partidas`}. Um desempenho comum vale ${nota1(NBASE)}; cada item soma ou tira.</p></div><ul class="cpk-ntl">${I.map(x => li(NPE[x.k], `${fv(x.k, x.v)} (comum: ${mt(x.k, x.m)})`, x.c)).join("")}${li("Resultado", n === 1 ? (r > 0 ? "vitória" : "derrota") : `${P.filter(x => x.r > 0).length} vitórias em ${n}`, r)}</ul>${Math.abs(NBASE + I.reduce((x, y) => x + y.c, 0) + r - tot) > .06 ? `<p class="muted cpk-leg">A nota vai de 3 a 10, por isso a soma pode passar um pouco.</p>` : ""}`);
  }

  /* ================= período, semana, forma, regularidade ================= */
  const semanaDe = iso => { if (!iso) return ""; const d = new Date(iso + "T12:00"); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` };   // a semana começa na segunda
  const maisD = (iso, n) => { const d = new Date(iso + "T12:00"); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` };
  function semanas(c) { const h = diaDe(Date.now()), K = [...new Set(feitas(c).map(i => semanaDe(qDia(c, c.quedas[i]))).filter(Boolean))].sort().reverse(); return K.map(k => { const ate1 = maisD(k, 6); return { k, ate: ate1, n: `${k.slice(0, 7) === ate1.slice(0, 7) ? k.slice(8) : dm(k)} a ${dm(ate1)}`, fim: ate1 < h } }) }
  /* os 4 de maior nota na semana, entre quem jogou pelo menos metade do que mais jogou */
  function selecao(c, k) {
    const M = todasPs(c).filter(m => semanaDe(qDia(c, c.quedas[m.q])) === k), J = {}; M.forEach(({ p }) => { const N = notas(p); Object.entries(p.r).forEach(([t, L]) => { if (N[t] == null || !c.teams.some(x => x.id === t)) return; const o = J[t] = J[t] || { id: t, n: 0, s: 0, k: 0, d: 0, w: 0 }; o.n++; o.s += N[t]; o.k += L[1] || 0; o.d += L[2] || 0; if (ganhou(p, L[0])) o.w++ }) });
    const A = Object.values(J), mi = Math.max(1, Math.ceil(Math.max(0, ...A.map(x => x.n)) / 2)); A.forEach(x => { x.nota = x.s / x.n; x.kd = ratio("kd", x.k, x.d) }); return { mi, n: M.length, L: A.filter(x => x.n >= mi).sort((a, b) => b.nota - a.nota || b.k - a.k).slice(0, 4) };
  }
  const PER = [["", "Todo o campeonato"], ["semana", "Última semana"], ["rodada", "Última rodada"], ["u5", "Últimas 5 partidas"]];
  function recorte(c, k = S.per) {
    if (!k) return c; const F = feitas(c); if (!F.length) return c; const cfg = { ...c.cfg }; delete cfg.min;
    if (k === "u5") { const M = todasPs(c).slice(-5), I = new Set(M.map(m => m.p.id)); if (!M.length) return c; return { ...c, fim: false, cfg, _p: k, quedas: c.quedas.filter(q => (q.ps || []).some(p => I.has(p.id))).map(q => ({ ...q, r: {}, ps: q.ps.filter(p => I.has(p.id)).map(p => { const z = { ...p }; delete z.in; return z }) })), _q: new Set(), _ids: new Set(c.quedas.map(q => q.id)), _solta: false } }
    const u = F[F.length - 1], w = semanaDe(qDia(c, c.quedas[u])); return { ...corta(c, k === "rodada" ? [u] : F.filter(i => semanaDe(qDia(c, c.quedas[i])) === w), false), fim: false, cfg, _p: k };
  }
  const perOk = c => { const n = todasPs(c).length, F = feitas(c), W = semanas(c); return PER.filter(([k]) => !k || (k === "u5" ? n > 5 : k === "semana" ? W.length > 1 : F.length > 1)) };
  const perSel = c => { const P = perOk(c); if (!P.some(x => x[0] === S.per)) S.per = ""; return P.length > 1 ? `<label class="cpk-per"><span class="cpk-sr">Período</span><select data-cpk-per>${P.map(([k, n]) => `<option value="${k}" ${k === S.per ? "selected" : ""}>${n}</option>`).join("")}</select></label>` : `<span></span>` };
  /* últimas partidas: um risquinho por jogo, da mais antiga para a mais nova; altura = nota */
  const forma = (c, id, n = 5) => todasPs(c).filter(m => m.p.r[id]).slice(-n).map(m => ({ p: m.p.id, v: notas(m.p)[id], w: ganhou(m.p, m.p.r[id][0]) }));
  function formaHTML(c, id) { const L = forma(c, id); return L.length < 2 ? "" : `<div class="cpk-fo" role="img" aria-label="Últimas ${L.length} partidas: ${L.map(x => `${x.w ? "vitória" : "derrota"}${x.v == null ? "" : `, nota ${nota1(x.v)}`}`).join("; ")}" title="Últimas ${L.length} partidas (a mais nova à direita)">${L.map(x => `<i class="${x.w ? "w" : ""}" style="--h:${Math.round(Math.max(18, Math.min(1, ((x.v ?? NBASE) - 4.5) / 4.5) * 100))}%"></i>`).join("")}</div>` }
  /* regularidade: quanto a nota varia de uma partida para outra */
  function regula(c, id) { const N = todasPs(c).map(m => [notas(m.p)[id], m]).filter(x => x[0] != null); if (N.length < 3) return null; const V = N.map(x => x[0]), m = V.reduce((a, b) => a + b, 0) / V.length, dp = Math.sqrt(V.reduce((a, b) => a + (b - m) ** 2, 0) / V.length), S0 = N.slice().sort((a, b) => b[0] - a[0]); return { dp, m, n: V.length, me: S0[0], pi: S0[S0.length - 1], t: dp < .5 ? "Muito regular" : dp < .9 ? "Regular" : "Oscila bastante" } }
  function regHTML(c, id) {
    const R = regula(c, id); if (!R) return ""; const lin = (n, [v, m]) => `<button class="cpk-dp" data-cpk-sub="jogo:${m.p.id}"><span class="cpk-nt ${notaC(v)}">${nota1(v)}</span><div><b>${n}</b><small>${esc(qName(c, m.q))}${m.p.at ? ` às ${hora(m.p.at).slice(-5)}` : ""}, ${ganhou(m.p, m.p.r[id][0]) ? "vitória" : "derrota"} por ${Math.max(...m.p.s)}×${Math.min(...m.p.s)}</small></div>${ico("seta")}</button>`;
    return `<section class="cpk-card cpk-reg"><div><h5>Regularidade: ${R.t.toLowerCase()}</h5><p class="muted cpk-leg">A nota costuma variar ${nota1(R.dp)} para mais ou para menos, em ${R.n} partidas.</p></div>${lin("Melhor partida", R.me)}${lin("Pior partida", R.pi)}</section>`;
  }

  /* ================= página da partida ================= */
  function jogoHTML(c, pid) {
    const M = todasPs(c), i = M.findIndex(m => m.p.id === pid); if (i < 0) { S.sub = null; return tabPHTML(c) } const { p, q } = M[i], N = notas(p), v = ganhou(p, 0) ? 0 : 1, lados = [v, 1 - v], C = [["k", "K"], ["d", "M"], ["a", "A"], ["real", "Dano real"], ["dmg", "Dano"], ["der", "Derr."], ["cura", "Cura"], ["lev", "Lev."]], J = Object.entries(p.r), top = J.map(([t]) => t).filter(t => N[t] != null).sort((a, b) => N[b] - N[a])[0], mx = Object.fromEntries(C.map(([k]) => [k, Math.max(...J.map(([, L]) => L[SI[k]] ?? -1))]));
    const nav = (d, t, ic) => M[i + d] ? `<button class="btn ghost sm" data-cpk-jogo="${M[i + d].p.id}">${ic < 0 ? ico("ante") : ""}<span>${t}</span>${ic > 0 ? ico("seta") : ""}</button>` : "<span></span>", nome = (t, L) => c.teams.some(x => x.id === t) ? `<button class="cpk-jg" data-cpk-sub="info:${t}">${av(c, t)}<span>${esc(tn(c, t))}${L[SI.mvp] ? `<small>MVP</small>` : ""}</span></button>` : `<span class="cpk-jg">${av(c, t)}<span>${esc(tn(c, t))}<small>saiu</small></span></span>`;
    return `${topo("Partida")}<section class="cpk-card cpk-plc"><p>${esc(diaTxt(qDia(c, c.quedas[q]) || diaDe(p.at || Date.now())))}${p.at ? `, ${hora(p.at).slice(-5).replace(":", "h")}` : ""}</p><div>${lados.map((l, z) => `<div class="${z ? "" : "g"}"><span class="cpk-avs">${J.filter(x => x[1][0] === l).map(([t]) => av(c, t)).join("")}</span><small>${z ? "Derrota" : "Vitória"}</small></div>`).join(`<strong>${p.s[v] ?? "–"}<i>×</i>${p.s[1 - v] ?? "–"}</strong>`)}</div>${top ? `<p class="cpk-top1">Melhor em campo: <button class="cpk-ln" data-cpk-sub="info:${top}">${esc(tn(c, top))}</button> ${chipN(N[top], `p:${pid}:${top}`)}</p>` : ""}</section>
      ${lados.map((l, z) => `<section class="cpk-card cpk-tabc"><h5 class="cpk-tit">${z ? "Time derrotado" : "Time vencedor"}</h5><div class="cpk-scr"><table class="cpk-gm cpk-jt"><thead><tr><th>Jogador</th><th>Nota</th>${C.map(([k, n]) => `<th title="${ST[SI[k] - 1][1]}">${n}</th>`).join("")}<th title="Kills na cabeça">Cabeça</th></tr></thead><tbody>${J.filter(x => x[1][0] === l).sort((a, b) => (N[b[0]] ?? 0) - (N[a[0]] ?? 0) || b[1][1] - a[1][1]).map(([t, L]) => `<tr><th>${nome(t, L)}</th><td>${N[t] == null ? "–" : chipN(N[t], `p:${pid}:${t}`)}</td>${C.map(([k]) => `<td class="${k !== "d" && L[SI[k]] === mx[k] && mx[k] > 0 ? "mx" : ""}">${int(L[SI[k]])}</td>`).join("")}<td>${L[SI.cap] == null ? "–" : L[SI.k] ? Math.round(L[SI.cap] / L[SI.k] * 100) + "%" : "0%"}</td></tr>`).join("")}</tbody></table></div></section>`).join("")}
      <p class="muted cpk-leg">Em destaque, o maior número da partida em cada coluna. Toque na nota para ver como ela foi formada.${p.in ? " Os pontos desta partida já estavam lançados no total do dia." : ""}</p>
      <div class="cpk-pn">${nav(-1, "Anterior", -1)}${S.ro || fechado(c) ? "" : `<button class="btn ghost sm" data-cpk-ped="${pid}">${ico("lapis")} Corrigir</button>`}${nav(1, "Próxima", 1)}</div>`;
  }

  /* ================= destaques: semana, líderes, recordes, duplas, prêmios ================= */
  const DS = [["semana", "Semana"], ["lid", "Líderes"], ["rec", "Recordes"], ["dup", "Duplas"], ["pre", "Prêmios"]];
  function semanaHTML(c) {
    const W = semanas(c); if (!W.length || !temPs(c)) return `<p class="muted cpk-empty">A seleção da semana aparece quando houver partidas com os 3 prints.</p>`; const w = W.find(x => x.k === S.sw) || W[0], E = selecao(c, w.k), i = W.indexOf(w);
    return `<div class="cpk-in cpk-sem"><div class="cpk-smh"><h5>Seleção da semana</h5><div><button class="cpk-ib" data-cpk-sw="${W[i + 1] ? W[i + 1].k : ""}" ${W[i + 1] ? "" : "disabled"} aria-label="Semana anterior">${ico("ante")}</button><span>${w.n}</span><button class="cpk-ib" data-cpk-sw="${W[i - 1] ? W[i - 1].k : ""}" ${W[i - 1] ? "" : "disabled"} aria-label="Próxima semana">${ico("seta")}</button></div></div>
      ${E.L.length ? `<ol class="cpk-sel">${E.L.map((x, n) => `<li class="${n ? "" : "um"}"><button data-cpk-sub="info:${x.id}" aria-label="Ver ${esc(tn(c, x.id))}">${av(c, x.id, "g")}<b>${esc(tn(c, x.id))}</b></button>${chipN(x.nota, `s:${w.k}:${x.id}`)}<small>${x.k} kills<br>KD ${x.kd.toFixed(2).replace(".", ",")}</small></li>`).join("")}</ol><p class="muted cpk-leg">${E.L.length === 4 ? "Os 4 melhores pela nota média" : "Ainda não há 4 jogadores com partidas suficientes"}, entre quem jogou pelo menos ${E.mi} ${E.mi === 1 ? "partida" : "partidas"} na semana.${w.fim ? "" : " A semana ainda não terminou."}</p>` : `<p class="muted cpk-empty">Nenhuma partida detalhada nesta semana.</p>`}</div>`;
  }
  function lideres(c) {
    const C = colsDe(c), T = tableP(c).filter(x => x.j), g = k => C.find(x => x.k === k), kk = killR(c); return [[kk && kk.id, "Kills"], ["bal", "KD"], ["t:nt", "Nota"], ["m:real", "Dano real por partida"], ["m:a", "Assistências por partida"], ["m:der", "Derrubados por partida"], ["t:hs", "% de kills na cabeça"], ["t:wr", "% de vitórias"]].map(([k, n]) => { const y = k && g(k); if (!y) return null; const mi = ehMedia(y) ? minimo(c, colDet(k)) : 0; return { k, n, mi, L: T.filter(x => y.v(x) != null && y.v(x) !== 0 && !(mi && fora(c, x, y, mi))).sort((a, b) => y.v(b) - y.v(a)).slice(0, 5).map(x => ({ id: x.id, t: y.f(x) })) } }).filter(x => x && x.L.length);
  }
  function lidHTML(c) { const c1 = recorte(c), L = lideres(c1); return `<div class="cpk-flt">${perSel(c)}</div>${L.length ? `<div class="cpk-lid">${L.map(x => `<section><h5>${x.n}</h5><ol>${x.L.map((y, i) => `<li><button data-cpk-sub="info:${y.id}"><i>${i + 1}</i>${av(c, y.id)}<span>${esc(tn(c, y.id))}</span><b>${esc(y.t)}</b></button></li>`).join("")}</ol></section>`).join("")}</div>` : `<p class="muted cpk-empty">Os líderes aparecem depois da primeira rodada.</p>`}` }
  /* prêmios: enquanto o campeonato corre, é a parcial */
  function premios(c) {
    const o = [], T = tableP(c).filter(x => x.j), mi = minimo(c, true), D = c.teams.map(t => [t.id, detalhe(c, t.id)]).filter(x => x[1].n >= mi), best = (L, f) => L.filter(x => f(x) != null).sort((a, b) => f(b) - f(a))[0], K = killR(c), B = balOf(c), mk = minimo(c); let b;
    if ((b = best(D, x => med(x[1], "nt")))) o.push({ k: "mvp", n: "MVP do campeonato", id: b[0], v: `nota ${nota1(med(b[1], "nt"))}`, s: "Melhor nota média" });
    if (K && (b = best(T, x => x.r[K.id] || null))) o.push({ k: "art", n: "Mais kills", id: b.id, v: `${nf(b.r[K.id])} kills`, s: `${avgF(avgV(c, b))} por partida` });
    if (B && B.t === "kd" && (b = best(T.filter(x => jogos(c, x) >= mk), x => x.bal))) o.push({ k: "kd", n: "Melhor KD", id: b.id, v: `KD ${balF("kd", b.bal)}`, s: `Entre quem tem ${mk} partidas ou mais` });
    const P = pares(c), mx = Math.max(0, ...P.J.map(z => z.n)), md = Math.max(2, Math.ceil(mx / 3)), J = P.J.filter(z => z.n >= md).sort(porAprov)[0]; if (J) o.push({ k: "dupla", n: "Melhor dupla", id: J.a, id2: J.b, v: pct(J), s: `${J.w} ${J.w === 1 ? "vitória" : "vitórias"} em ${J.n} partidas juntos` });
    const E = c.teams.map(t => { const N = todasPs(c).map(m => notas(m.p)[t.id]).filter(x => x != null), h = Math.floor(N.length / 2), m = L => L.reduce((a, z) => a + z, 0) / L.length; return N.length >= 4 ? { id: t.id, a: m(N.slice(0, h)), b: m(N.slice(-h)) } : null }).filter(x => x && x.b - x.a > .2).sort((x, y) => (y.b - y.a) - (x.b - x.a))[0]; if (E) o.push({ k: "evo", n: "Quem mais evoluiu", id: E.id, v: `+${nota1(E.b - E.a)}`, s: `De ${nota1(E.a)} para ${nota1(E.b)} de nota` });
    const R = c.teams.map(t => [t.id, regula(c, t.id)]).filter(x => x[1] && x[1].n >= mi && x[1].m >= 6.5).sort((a, b) => a[1].dp - b[1].dp)[0]; if (R) o.push({ k: "reg", n: "Mais regular", id: R[0], v: `nota ${nota1(R[1].m)}`, s: `Varia só ${nota1(R[1].dp)} por partida` }); return o;
  }
  function preHTML(c) { const L = premios(c); return `<div class="cpk-in"><div><h5>${c.fim ? "Prêmios do campeonato" : "Quem levaria os prêmios hoje"}</h5><p class="muted cpk-leg">${c.fim ? "Resultado final." : "Parcial. O resultado final sai quando o campeonato for encerrado."}</p></div>${L.length ? `<ul class="cpk-rec">${L.map(r => `<li><span class="cpk-avs">${av(c, r.id, "m")}${r.id2 ? av(c, r.id2, "m") : ""}</span><div><small>${r.n}</small><button data-cpk-sub="${r.id2 ? `vs:${r.id}:${r.id2}` : `info:${r.id}`}">${esc(tn(c, r.id))}${r.id2 ? ` e ${esc(tn(c, r.id2))}` : ""}</button><small>${esc(r.s)}</small></div><b>${esc(r.v)}</b></li>`).join("")}</ul>` : `<p class="muted cpk-empty">Os prêmios aparecem depois das primeiras partidas.</p>`}</div>` }

  /* ================= sorteio de times ================= */
  /* aba Sorteio: aparece no site e no link público. Tudo é recalculado das partidas do campeonato a cada sorteio; aqui não há número fixo de ninguém.
     guardado neste aparelho: quem está marcado (on), o modo (m: "eq" ou "ac"), a opção de separar parceiros (mix) e os sorteios das últimas 12 horas (H). sort0(c) lê; com o 2º valor grava */
  function sort0(c, v) { const K = "pk-camp-times:" + c.id; try { if (v) { localStorage.setItem(K, JSON.stringify(v)); return v } } catch (e) { return v } let o = null; try { o = JSON.parse(localStorage.getItem(K) || "null") } catch (e) { } const ok = new Set(c.teams.map(t => t.id)); if (!o || !Array.isArray(o.on)) { const F = feitas(c), q = c.quedas[F[F.length - 1]]; o = { on: q ? c.teams.filter(t => has(ent(c, q, t.id))).map(t => t.id) : [], H: [] } } if (o.m !== "ac") o.m = "eq"; o.on = o.on.filter(x => ok.has(x)); o.H = (o.H || []).filter(h => [...h.A, ...h.B].every(x => ok.has(x)) && Date.now() - h.at < 432e5); return o }
  /* força de cada um: a nota média. Com poucas partidas puxa para o comum (NBASE); sem nota, usa o KD da tabela */
  function forcas(c) {
    const T = tableP(c), K = T.filter(x => x.j && x.bal != null && balOf(c) && balOf(c).t === "kd"), mk = K.reduce((a, x) => a + x.bal, 0) / (K.length || 1), o = {};
    T.forEach(x => { const d = detalhe(c, x.id), n = d.c.nt, kd = K.includes(x) && mk ? Math.min(8, Math.max(5.5, NBASE + (x.bal / mk - 1) * 2)) : NBASE, base = (kd * 2 + NBASE) / 3; o[x.id] = ((n ? d.s.nt : 0) + base * 3) / (n + 3) }); return o;
  }
  /* quanto cada um pesa no placar, em rounds: regressão (ridge) no saldo de todas as partidas, descontando quem estava do lado e contra.
     TQL segura os extremos de quem jogou pouco: quanto maior, mais perto de zero */
  const TQL = 6;
  function impacto(c) {
    const M = todasPs(c).map(m => m.p).filter(p => p.s && p.s[0] != null && p.s[1] != null), I = [...new Set(M.flatMap(p => Object.keys(p.r)))], n = I.length, ix = Object.fromEntries(I.map((x, i) => [x, i])), X = I.map((_, i) => I.map((_, j) => i === j ? TQL : 0).concat(0));
    M.forEach(p => { const E = Object.entries(p.r).map(([t, L]) => [ix[t], L[0] ? -1 : 1]), y = p.s[0] - p.s[1]; E.forEach(([i, a]) => { E.forEach(([j, b]) => { X[i][j] += a * b }); X[i][n] += a * y }) });
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (i !== k) { const z = X[i][k] / X[k][k]; if (z) for (let j = k; j <= n; j++) X[i][j] -= z * X[k][j] }
    return Object.fromEntries(I.map((x, i) => [x, X[i][n] / X[i][i]]));
  }
  const par2 = (a, b) => a < b ? a + "|" + b : b + "|" + a;
  /* os dados do sorteio equilibrado: nota (f), rounds (im), confrontos diretos (R) e quem costuma jogar junto (us: 5 partidas ou mais, e 2 em cada 3 do mesmo lado) */
  function tqBase(c) { const P = pares(c), us = {}; P.J.forEach(z => { const v = P.R[z.a + "|" + z.b], t = z.n + (v ? v.n : 0); if (z.n >= 5 && z.n * 3 >= t * 2) us[par2(z.a, z.b)] = 1 }); return { f: forcas(c), im: impacto(c), R: P.R, us } }
  /* compara dois times: nota média, vitórias de um lado sobre o outro e saldo esperado de rounds */
  function tqMede(b, A, B) {
    const so = (L, o) => L.reduce((a, x) => a + (o[x] || 0), 0), k = Math.min(A.length, B.length), na = so(A, b.f) / A.length, nb = so(B, b.f) / B.length; let va = 0, vb = 0; A.forEach(x => B.forEach(y => { const z = b.R[x + "|" + y]; if (z) { va += z.w; vb += z.n - z.w } }));
    /* com um a menos, o time menor precisa ser mais forte: a vaga vazia conta como nota 5 */
    return { na, nb, va, vb, rd: so(A, b.im) - so(B, b.im), d: [Math.abs(so(A, b.f) - so(B, b.f) + 5 * (B.length - A.length)) / k, Math.abs(so(A, b.im) - so(B, b.im)), Math.abs(va - vb) / (va + vb + 10)] };
  }
  const TQE = 1.1, TQF = 2, TQT = 8, TQN = .45;   // limite de equilíbrio, peso do equilíbrio dentro do limite, teto do quanto uma dupla antiga pesa e maior diferença de nota média
  const TQP = [.4, .35, .25];   // peso de cada item de d: nota, rounds, confrontos diretos
  function sorteia(c, o, H) {
    const on = o.on, max = isFF(c) ? 8 : 100, n = Math.min(on.length, max); if (n < 2) return null; const k = Math.floor(n / 2), pronto = (A, B, F) => { const t = rnd(2); return { id: uid(), at: Date.now(), m: o.m, A: t ? B : A, B: t ? A : B, F } };
    if (o.m === "ac") { const L = shuf(on); return pronto(L.slice(0, k), L.slice(k, n), L.slice(n)) }
    /* mais gente que vagas: joga quem ficou mais tempo de fora; em empate, sorteio */
    const jg0 = id => H.reduce((a, h) => a + (h.A.includes(id) || h.B.includes(id) ? 1 : 0), 0), ord = shuf(on).sort((a, b) => jg0(a) - jg0(b)), J = ord.slice(0, n), b = tqBase(c);
    /* variedade: conta o campeonato inteiro e os sorteios de hoje que ainda não foram lançados. Cada partida soma para quem ficou junto e tira de quem ficou contra,
       na medida do que seria o normal (em 4 contra 4, uma dupla cai junta em 3 de cada 7). Positivo = jogaram juntos demais; negativo = de menos */
    const cv = h => [h.A, h.B].map(x => x.slice().sort().join()).sort().join("|"), pl = todasPs(c).map(m => { const E = Object.entries(m.p.r), l = k => E.filter(x => x[1][0] === k).map(x => x[0]); return { at: m.p.at || 0, A: l(0), B: l(1) } }), P = {}, livre = pl.filter(h => Date.now() - h.at < 432e5);
    const so = H.filter(h => { const i = livre.findIndex(p => p.at > h.at - 6e5 && cv(p) === cv(h)); if (i < 0) return true; livre.splice(i, 1); return false });
    const ds = L => L.flatMap((x, i) => L.slice(i + 1).map(y => par2(x, y))), so2 = k => k * (k - 1) / 2, tds = [...pl, ...so].sort((x, y) => y.at - x.at);
    tds.forEach(h => { const x = h.A.length, y = h.B.length, q = (so2(x) + so2(y)) / (so2(x + y) || 1); [h.A, h.B].forEach(L => ds(L).forEach(p => { P[p] = (P[p] || 0) + 1 - q })); h.A.forEach(i => h.B.forEach(j => { const p = par2(i, j); P[p] = (P[p] || 0) - q })) });
    const ul = tds[0] && Date.now() - tds[0].at < 432e5 ? new Set([tds[0].A, tds[0].B].flatMap(ds)) : new Set(), vis = new Set([...so, ...pl.filter(h => Date.now() - h.at < 432e5)].map(cv));
    const jun = L => ds(L).reduce((a, p) => a + Math.max(-TQT, Math.min(TQT, P[p] || 0)) + (ul.has(p) ? .5 : 0) + (o.mix && b.us[p] ? 2 : 0), 0);
    const O = [], add = A => { const s = new Set(A), B = J.filter(x => !s.has(x)); O.push({ A, B, d: tqMede(b, A, B).d, r: jun(A) + jun(B) + (vis.has(cv({ A, B })) ? 2 : 0) }) };
    if (n <= 14) { const vai = (i, A) => { if (A.length === k) return add(A); if (J.length - i < k - A.length) return; vai(i + 1, [...A, J[i]]); vai(i + 1, A) }; if (n % 2) vai(0, []); else vai(1, [J[0]]) } else for (let i = 0; i < 3000; i++) add(shuf(J).slice(0, k));
    /* cada item é medido na escala das próprias divisões possíveis (1 = uma divisão qualquer). Só concorre quem passa no limite de equilíbrio; entre essas, ganha a que junta quem menos jogou junto */
    const es = TQP.map((_, i) => Math.sqrt(O.reduce((a, x) => a + x.d[i] ** 2, 0) / O.length)); O.forEach(x => { x.e = TQP.reduce((a, w, i) => a + (es[i] > 1e-9 ? w * x.d[i] / es[i] : 0), 0) }); O.sort((x, y) => x.e - y.e);
    const lim = Math.max(o.mix ? TQE + .2 : TQE, O[Math.min(O.length, Math.max(3, Math.ceil(O.length * .2))) - 1].e), min0 = O[Math.min(O.length, 3) - 1].e, V = O.filter(x => x.e <= min0 || x.e <= lim && x.d[0] <= (n % 2 ? .65 : TQN)); V.forEach(x => { x.s = x.r + x.e * TQF }); V.sort((x, y) => x.s - y.s); const Z = V.filter((x, i) => i < 3 && x.s <= V[0].s + 1), e = Z[rnd(Z.length)]; return pronto(e.A, e.B, ord.slice(n));
  }
  function timesHTML(c) {
    const o = sort0(c), h = o.H[0], n = o.on.length, max = isFF(c) ? 8 : 100, T = tableP(c), M = todasPs(c), eq = o.m === "eq", F = feitas(c), ult = F.length ? qName(c, F[F.length - 1]) : "", jn = Math.min(n, max);
    const txt = n < 2 ? "Marque pelo menos 2 jogadores" : n > max ? `${jn} jogam, ${n - max} ${n - max === 1 ? "fica" : "ficam"} de fora` : `${Math.ceil(n / 2)} contra ${Math.floor(n / 2)}`;
    const leg = !eq ? "Puro acaso: não olha desempenho nem quem jogou com quem." : M.length ? `Equilibra pela nota, pelo saldo de rounds e pelos confrontos diretos, e dá preferência às duplas que menos jogaram juntas no campeonato. Usa ${M.length === 1 ? "a única partida lançada" : `as ${M.length} partidas lançadas`}${ult ? `, até ${esc(ult)}` : ""}.` : "Ainda não há partidas com os 3 prints: por enquanto o equilíbrio usa só o KD da tabela.";
    const lado = (L, t, k) => `<div class="s${k}"><h5>${t}</h5><ul>${L.map(x => `<li>${av(c, x, "m")}<span>${esc(tn(c, x))}</span></li>`).join("")}</ul></div>`;
    const conta = () => { const z = tqMede(tqBase(c), h.A, h.B), r = Math.abs(z.rd) < .05 ? 0 : z.rd, s = v => v > 0 ? "+" + nota1(v) : "–"; return `<details class="cpk-leg muted cpk-tqd"><summary>Comparar os times</summary><table class="cpk-st"><thead><tr><th></th><th>Time A</th><th>Time B</th></tr></thead><tbody><tr><th>Nota média</th><td>${nota1(z.na)}</td><td>${nota1(z.nb)}</td></tr><tr><th>Confrontos diretos</th><td>${z.va}</td><td>${z.vb}</td></tr><tr><th>Vantagem em rounds</th><td>${r ? s(r) : "–"}</td><td>${r ? s(-r) : "–"}</td></tr></tbody></table><p>É uma estimativa: com poucas partidas, os números ainda mudam bastante.</p></details>` };
    return `<section class="cpk-card cpk-sor"><header><h5>Quem vai jogar</h5><button class="cpk-ln" data-cpk="${n === T.length ? "tqnone" : "tqall"}">${n === T.length ? "Desmarcar todos" : "Marcar todos"}</button></header>
      <div class="cpk-tq">${T.map(x => `<button data-cpk-tq="${x.id}" role="checkbox" aria-checked="${o.on.includes(x.id)}">${av(c, x.id, "g")}<span>${esc(tn(c, x.id))}</span></button>`).join("")}</div>
      <div class="cpk-seg" role="group" aria-label="Tipo de sorteio"><button data-cpk-tqm="eq" aria-pressed="${eq}">Equilibrado</button><button data-cpk-tqm="ac" aria-pressed="${!eq}">Aleatório</button></div>
      <p class="muted cpk-tql">${leg}</p>
      ${eq && M.length ? `<label class="cpk-tqx"><input type="checkbox" data-cpk-tqx ${o.mix ? "checked" : ""}><span>Separar quem costuma jogar junto</span></label>` : ""}
      <button class="btn cpk-tqgo" data-cpk="${h ? "tqre" : "tqgo"}" ${n < 2 ? "disabled" : ""}>${h ? "Sortear de novo" : "Sortear times"}</button><p class="muted cpk-tqn" role="status">${n} ${n === 1 ? "marcado" : "marcados"}: ${txt}</p></section>
      ${h ? `<section class="cpk-card cpk-tms"><header><h5>${o.H.length > 1 ? `${o.H.length}ª partida` : "Times"}</h5><span>${h.m === "ac" ? "Aleatório" : "Equilibrado"}</span></header><div class="cpk-tmg">${lado(h.A, "Time A", 0)}${lado(h.B, "Time B", 1)}</div>${h.F && h.F.length ? `<p>De fora: ${esc(h.F.map(x => tn(c, x)).join(", "))}</p>` : ""}${h.m === "ac" || !M.length ? "" : conta()}
      <div class="cpk-tmb"><button class="btn sm" data-cpk="tqcp">Copiar times</button><button class="btn ghost sm" data-cpk="tqgo" ${n < 2 ? "disabled" : ""}>Próxima partida</button></div>
      ${o.H.length > 1 ? `<details class="cpk-leg muted cpk-tqh"><summary>Partidas anteriores</summary><ol>${o.H.slice(1).map((y, i) => `<li><b>${o.H.length - 1 - i}ª</b><span>${esc(y.A.map(x => tn(c, x)).join(", "))} <i>×</i> ${esc(y.B.map(x => tn(c, x)).join(", "))}</span></li>`).join("")}</ol><button class="cpk-ln" data-cpk="tqclr">Começar do zero</button></details>` : ""}</section>` : ""}`;
  }
  /* embaralha as fotos por um instante antes de mostrar o resultado (que já está decidido e salvo) */
  let tqT = 0;
  function tqAnima() {
    clearInterval(tqT); const m = root.querySelector(".cpk-tms"), b = root.querySelector(".cpk-tqgo"); if (!m) return; if (b) b.focus({ preventScroll: true }); m.scrollIntoView({ block: "nearest" }); if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const L = [...m.querySelectorAll(".cpk-tmg li")], fim = L.map(x => x.innerHTML); let i = 0; m.classList.add("roda"); const passo = () => { if (!m.isConnected) return clearInterval(tqT); if (++i > 9) { clearInterval(tqT); L.forEach((x, k) => { x.innerHTML = fim[k] }); return m.classList.remove("roda") } const z = shuf(fim); L.forEach((x, k) => { x.innerHTML = z[k] }) }; passo(); tqT = setInterval(passo, 85);
  }

  /* ================= card do jogador ================= */
  const CDF = [["feed", "Feed", 1080, 1350], ["story", "Story", 1080, 1920]], CDC = [["azul", "Azul", "#2F57D6"], ["brasa", "Brasa", "#C8401F"], ["mata", "Mata", "#0F7049"], ["grafite", "Grafite", "#3A414F"], ["ouro", "Ouro", "#E0AA33"]];
  function cardDados(c, id) {
    const c1 = recorte(c, S.cd.per), T = tableP(c1), x = T.find(y => y.id === id), o = detalhe(c1, id), C = colsDe(c1), f = k => { const y = C.find(z => z.k === k), v = y && y.v(x); return !y || v == null ? null : String(y.f(x)) }, K = killR(c1), W = c1.cfg.rules.find(isWin), F = feitas(c1), q0 = F.length ? qDia(c1, c1.quedas[F[0]]) : "", q1 = F.length ? qDia(c1, c1.quedas[F[F.length - 1]]) : "", N = todasPs(c1).filter(m => m.p.r[id]).slice(-8).map(m => ({ v: notas(m.p)[id], w: ganhou(m.p, m.p.r[id][0]) }));
    return { ori: S.cd.ori, nome: tn(c, id), foto: fotoDe(c, id), sigla: sigla(tn(c, id)), pos: x && x.j ? x.ps : null, de: T.filter(y => y.j).length, nota: med(o, "nt"), camp: c.name, modal: modal(c), per: S.cd.per ? PER.find(p => p[0] === S.cd.per)[1] : "", datas: q0 ? (q0 === q1 ? dm(q0) : `${dm(q0)} a ${dm(q1)}`) : "", pontos: x ? nf(x.p) : null, num: x ? [["Nota", med(o, "nt") == null ? null : nota1(med(o, "nt"))], [K ? K.n : "", K ? nf(x.r[K.id] || 0) : null], [W ? W.n : "", W ? nf(x.r[W.id] || 0) : null], ["KD", f("bal")], [c1.cfg.dia || isFF(c1) ? "Partidas" : "Rodadas", String(jogos(c1, x) || x.j)], ["Vitórias", o.n ? mf("wr", med(o, "wr")).replace(/,0%/, "%") : null], ["Dano por partida", o.c.real ? mf("real", med(o, "real")) : null], ["Kills na cabeça", o.ck ? mf("hs", med(o, "hs")).replace(/,0%/, "%") : null], ["Assistências por partida", o.c.a ? mf("a", med(o, "a")) : null]].filter(y => y[0] && y[1] != null && y[1] !== "–") : [], forma: N.filter(y => y.v != null), cor: CDC[S.cd.cor][0], hex: CDC[S.cd.cor][2], f: S.cd.f };
  }
  function cardHTML(c, id) {
    const x = tableP(c).find(y => y.id === id); if (!x) { S.sub = null; return tabPHTML(c) } const P = perOk(c), F = CDF.find(y => y[0] === S.cd.f); if (!P.some(y => y[0] === S.cd.per)) S.cd.per = "";
    return `${topo("Card do jogador")}<div class="cpk-cd"><div class="cpk-cdv ${F[0]}"><canvas data-cpk-cv width="${F[2]}" height="${F[3]}" role="img" aria-label="Card de ${esc(tn(c, id))}"></canvas></div>
      <section class="cpk-card"><label class="cpk-f"><span>Jogador</span>${sel(c, id, "data-cpk-cdj", "Escolher jogador")}</label>
      <div class="cpk-f"><span>Formato</span><div class="cpk-seg">${CDF.map(([k, n]) => `<button data-cpk-cdo="f:${k}" aria-pressed="${S.cd.f === k}">${n}</button>`).join("")}</div></div>
      <div class="cpk-f"><span>Cor</span><div class="cpk-cor">${CDC.map(([k, n, h], i) => `<button data-cpk-cdo="cor:${i}" aria-pressed="${S.cd.cor === i}" aria-label="${n}" title="${n}" style="--c:${h}"></button>`).join("")}</div></div>
      ${fotoDe(c, id) ? `<label class="cpk-sw"><span><b>Aplicar a cor na foto</b><small>Desligado, a foto fica com as cores originais</small></span><input type="checkbox" role="switch" data-cpk-cdf ${S.cd.ori ? "" : "checked"}><i></i></label>` : ""}
      ${P.length > 1 ? `<label class="cpk-f"><span>Números de</span><select data-cpk-cdp>${P.map(([k, n]) => `<option value="${k}" ${S.cd.per === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>` : ""}
      <div class="cpk-cda"><button class="btn" data-cpk="cdbaixa">${ico("baixar")} Baixar card</button>${temStory() ? `<button class="btn ghost" data-cpk="cdstory">${ico("mais")} Postar no story do site</button>` : ""}<button class="btn ghost" data-cpk="cdenvia">${ico("enviar")} Compartilhar fora do site</button></div></section></div>`;
  }
  let cdJ = null, cdN = 0;
  /* Meus jogos, conta ligada e planilha: ficam em pk-camp-eu.js, baixado só quando usa */
  let euJ = null; const euLib = () => window.PKEU ? Promise.resolve(window.PKEU) : euJ || (euJ = new Promise((ok, no) => { const s = document.createElement("script"); s.src = `pk-camp-eu.js?v=${window.APP_V || "1"}`; s.onload = () => { window.PKEU.usa({ S, FMT, ST, SI, tn, av, ico, nf, table, tableP, colsDe, champs, progress, koWin, rName, gLetters, groupIds, ordQ, qName, qDia, ent, has, pts, posOf, notas, pen: hasPen, isAc, isBR, isKd, V2, sgOf, MOD, acLib, isOwner, openCamp, render, touch, nk, other: typeof other === "function" ? other : null, subir, push: typeof push === "function" ? push : null, modal: typeof modal === "function" ? modal : null, root: () => root, old, PERG }); ok(window.PKEU) }; s.onerror = () => { euJ = null; s.remove(); no(new Error("rede")) }; document.head.append(s) }));
  const euFaz = f => euLib().then(f, () => toast("Não consegui abrir. Confira a internet."));
  const acJ = {}, acLib = m => acJ[m] || (acJ[m] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = `pk-camp-${m}.js?v=${window.APP_V || "1"}`; s.onload = () => { (m === "br" ? window.PKBR : window.PKWR).usa({ S, get ro() { return !!S.ro }, av, tn, ico, chipN, dlg, touch, render, uid, nl, b64, paraIA, radar, vsFoto, PERG, ERR, turma: TURMA, topo: () => root && root.scrollIntoView({ block: "start" }) }); ok() }; s.onerror = () => { acJ[m] = null; s.remove(); no(new Error(m)) }; document.head.append(s) }));
  const cardLib = () => window.PKCard ? Promise.resolve(window.PKCard) : cdJ || (cdJ = new Promise((ok, no) => { const s = document.createElement("script"); s.src = `pk-camp-card.js?v=${window.APP_V || "1"}`; s.onload = () => ok(window.PKCard); s.onerror = () => { cdJ = null; no(new Error("card")) }; document.head.append(s) }));
  async function cardPinta() {
    const c = cur(), cv = root && root.querySelector("[data-cpk-cv]"); if (!c || !cv || !S.sub) return; const n = ++cdN; try { const L = await cardLib(), D = cardDados(c, S.sub.a); const [foto, logo] = await Promise.all([D.foto ? carrega(D.foto) : null, carrega("ia-enzola.webp")]); if (n !== cdN || !cv.isConnected) return; await L.desenha(cv, { ...D, img: foto, logo }) } catch (e) { console.error(e); toast("Não consegui montar o card. Confira a internet.") }
  }
  /* story do próprio site: abre o "Novo story" já com o card (sempre no formato em pé), para a pessoa pôr legenda e postar */
  const temStory = () => !S.ro && user && typeof stNovo === "function";
  async function cardStory(c) {
    const L = await cardLib(), D = cardDados(c, S.sub.a), cv = document.createElement("canvas"), [img, logo] = await Promise.all([D.foto ? carrega(D.foto) : null, carrega("ia-enzola.webp")]); await L.desenha(cv, { ...D, f: "story", img, logo });
    const b = await new Promise(ok => cv.toBlob(ok, "image/jpeg", .9)); if (!b) throw new Error("card"); stNovo([b]);
  }
  async function cardArq(c) { await cardPinta(); const cv = root.querySelector("[data-cpk-cv]"), b = await new Promise(ok => cv.toBlob(ok, "image/png")); if (!b) throw new Error("card"); return [b, `${pkSafeName(`${tn(c, S.sub.a)} ${c.name}`)}.png`] }


  /* ================= jornal do dia ================= */
  /* em que dias a notícia sai: a da rodada, no dia da rodada; punição também no dia em que foi aplicada; aviso, no dia em que foi escrito */
  const jorDe = (c, x) => { const q = x.q && (c.quedas || []).find(z => z.id === x.q), d = q ? qDia(c, q) : "", a = x.at ? diaDe(x.at) : ""; return [...new Set(x.auto ? [d || a] : x.pen ? [a, d] : [a])].filter(Boolean) };
  const jorDias = c => { const D = new Set(); avLista(c, false).filter(x => !x.off).forEach(x => jorDe(c, x).forEach(d => D.add(d))); return [...D].sort().reverse() };
  const lst = L => L.length < 2 ? L.join("") : `${L.slice(0, -1).join(", ")} e ${L[L.length - 1]}`;
  function jorDados(c, dia) {
    const A = avLista(c, false).filter(x => !x.off && jorDe(c, x).includes(dia)), F = feitas(c), qi = F.find(i => qDia(c, c.quedas[i]) === dia), R = qi == null ? null : rodadaDados(c, qi), au = A.filter(x => x.auto), or = ["campeao", "resumo", "lider", "semana", "recorde", "seq"];
    const L = au.slice().sort((a, b) => or.indexOf(a.k) - or.indexOf(b.k))[0] || A.find(x => !x.auto && !x.pen) || A[0], of = A.filter(x => !x.auto && x !== L), not = au.filter(x => x !== L).sort((a, b) => or.indexOf(a.k) - or.indexOf(b.k)), res = x => x.k === "resumo" && R && R.mvp;
    const txt = x => x.pen ? `${penTxt(c, x.pen)}${x.pen.adv ? ` É a ${advNm(c, x.pen)}.` : ""}${x.q && qDia(c, c.quedas.find(q => q.id === x.q) || {}) !== dia ? ` Vale pela rodada de ${dm(qDia(c, c.quedas.find(q => q.id === x.q) || {}))}.` : ""}` : `${x.d ? `${diaTxt(x.d)}${x.h ? ` às ${x.h.replace(":", "h")}` : ""}${x.x ? ". " : "."}` : ""}${x.x || ""}`.replace(/^./, z => z.toUpperCase());
    const lead = x => { if (!res(x)) return { t: x.t, x: txt(x) }; const m = R.mvp, N = [m.nota != null && `nota ${nota1(m.nota)}`, m.k != null && `${nf(m.k)} kills`, m.kd != null && `KD ${m.kd.toFixed(2).replace(".", ",")}`].filter(Boolean), H = R.H.filter(h => h.id !== m.id).slice(0, 2); return { t: `${tn(c, m.id)} é o melhor da rodada`, x: `${N.length ? `Com ${lst(N)}, somou` : "Somou"} ${nf(m.p)} ${m.p === 1 ? "ponto" : "pontos"} ${c.cfg.dia ? `na ${diaSem(dia)}` : "na rodada"}.${H.length ? ` ${H.map(h => `${h.n}: ${tn(c, h.id)}, com ${h.v}`).join(". ")}.` : ""}` } };
    const ma = x => res(x) ? lead(x) : { t: x.t, x: txt(x) }, T = R ? ate(c, F.slice(0, F.indexOf(qi) + 1)).filter(x => x.j) : [], d = new Date(dia + "T12:00");
    return { nome: c.name, ed: qi == null ? "Edição extra" : `Edição nº ${F.indexOf(qi) + 1}`, data: d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }), foto: L && L.ph ? fotoDe(c, L.ph) : "", lead: L ? lead(L) : null, not: not.map(ma), of: of.map(ma), res: R ? R.ps.filter(p => p.s && p.s[0] != null).map(p => { const V = venceu(c, p).map(t => tn(c, t)); return { p: `${Math.max(...p.s)}×${Math.min(...p.s)}`, v: V.length ? `Vitória de ${lst(V)}` : "Sem vencedor" } }) : [], cl: T.length ? { t: "Classificação geral", L: T.slice(0, 5).map(x => ({ n: x.ps, nome: tn(c, x.id), p: nf(x.p) })) } : null };
  }
  function jorHTML(c) {
    const D = jorDias(c); if (!D.length) return `${topo("Jornal do dia")}<p class="muted cpk-empty">O jornal sai quando houver a primeira notícia ou punição.</p>`; const a = D.includes(S.sub.a) ? S.sub.a : D[0]; S.sub = { k: "jornal", a };
    return `${topo("Jornal do dia")}<div class="cpk-cd"><div class="cpk-cdv jor"><canvas data-cpk-jcv width="1080" height="1500" role="img" aria-label="Jornal de ${esc(diaTxt(a))}"></canvas></div>
      <section class="cpk-card"><label class="cpk-f"><span>Dia</span><select data-cpk-jd>${D.map(d => `<option value="${d}" ${d === a ? "selected" : ""}>${dm(d)}, ${diaSem(d)}</option>`).join("")}</select></label>
      <p class="muted cpk-leg">Junta as notícias, os avisos, as punições e as advertências publicadas naquele dia. O que estiver anulado ou só para moderadores não entra.</p>
      <div class="cpk-cda"><button class="btn" data-cpk="jbaixa">${ico("baixar")} Baixar jornal</button><button class="btn ghost" data-cpk="jenvia">${ico("enviar")} Compartilhar</button></div></section></div>`;
  }
  /* ================= retrospectiva (campeonato encerrado) ================= */
  function retDados(c) {
    const T = tableP(c).filter(x => x.j), F = feitas(c), q0 = F.length ? qDia(c, c.quedas[F[0]]) : "", q1 = F.length ? qDia(c, c.quedas[F[F.length - 1]]) : "", ch = champs(c), J = id => ({ id, nome: tn(c, id), sigla: sigla(tn(c, id)) }), K = killR(c), W = c.cfg.rules.find(isWin), O = []; if (!ch.length) return O;
    const x = T[0], o = detalhe(c, x.id), M = todasPs(c), bs = { camp: c.name, datas: q0 ? (q0 === q1 ? dm(q0) : `${dm(q0)} a ${dm(q1)}`) : "" }, B = balOf(c), add = z => O.push({ ...bs, ...z });
    add({ k: "campeao", nm: "Campeão", t: chT(c), nome: chN(c), J: ch.slice(0, 3).map(J), N: [["Pontos", nf(x.p)], ...(K ? [[K.n, nf(x.r[K.id] || 0)]] : []), ...(W ? [[W.n, nf(x.r[W.id] || 0)]] : []), ...(B && B.t === "kd" && x.bal != null ? [["KD", balF("kd", x.bal)]] : []), ["Partidas", String(jogos(c, x))], ...(o.c.nt ? [["Nota", nota1(med(o, "nt"))]] : [])] });
    add({ k: "lista", nm: "Classificação", t: "Classificação final", sub: "Pontos", L: T.slice(0, 10).map(y => ({ n: y.ps, J: [J(y.id)], nome: tn(c, y.id), v: nf(y.p) })) });
    const P = premios(c); if (P.length) add({ k: "lista", nm: "Prêmios", t: "Prêmios", L: P.map(p => ({ r: p.n, J: [p.id, p.id2].filter(Boolean).map(J), nome: [p.id, p.id2].filter(Boolean).map(z => tn(c, z)).join(" e "), v: p.v.replace(/^(nota|KD) /, "") })) });
    const R = recordes(c); if (R.length) add({ k: "lista", nm: "Recordes", t: "Recordes", sub: M.length ? "Os maiores números numa partida só" : "", L: R.filter(r => !/^Mais pontos|sequência/i.test(r.n)).concat(M.length ? [] : R).slice(0, 8).map(r => ({ r: `${r.n}${r.w ? `, ${r.w.slice(0, 5)}` : ""}`, J: [J(r.t)], nome: tn(c, r.t), v: r.v })) });
    /* a partida do campeonato: a de maior nota média entre todos os que jogaram */
    const Z = M.map(m => { const N = Object.values(notas(m.p)); return { m, v: N.length ? N.reduce((a, b) => a + b, 0) / N.length : 0 } }).filter(z => z.v && z.m.p.s && z.m.p.s[0] != null).sort((a, b) => b.v - a.v)[0];
    if (Z) { const p = Z.m.p, N = notas(p), g = ganhou(p, 0) ? 0 : 1, lado = l => Object.entries(p.r).filter(z => z[1][0] === l).sort((a, b) => (N[b[0]] || 0) - (N[a[0]] || 0)).slice(0, 5).map(([t, L]) => ({ ...J(t), x: `Nota ${nota1(N[t])}, ${L[SI.k]} kills` })); add({ k: "partida", nm: "Partida do campeonato", t: "Partida do campeonato", sub: `${diaTxt(qDia(c, c.quedas[Z.m.q]) || diaDe(p.at || Date.now())).replace(/^./, z => z.toUpperCase())}. A maior média de notas: ${nota1(Z.v)}`, p: `${p.s[g]} × ${p.s[1 - g]}`, T: [{ t: "Venceu", J: lado(g) }, { t: "Perdeu", J: lado(1 - g) }] }) }
    const so = f => T.reduce((a, y) => a + (f(y) || 0), 0), real = c.teams.reduce((a, t) => a + (detalhe(c, t.id).s.real || 0), 0), N = [["partidas", nf(totJ(c))], [F.length === 1 ? "rodada" : "rodadas", nf(F.length)], ["jogadores", nf(T.length)], ...(K ? [["kills", int(so(y => y.r[K.id]))]] : []), ...(real && M.length >= totJ(c) ? [["de dano real", int(real)]] : [])]; add({ k: "numeros", nm: "Números", t: "O campeonato em números", N }); return O;
  }
  function retHTML(c) {
    const D = c.fim ? retDados(c) : []; if (!D.length) { S.sub = null; return tabPHTML(c) } const i = Math.min(D.length - 1, Math.max(0, +S.sub.a || 0));
    return `${topo("Retrospectiva")}<div class="cpk-cd"><div class="cpk-cdv story"><canvas data-cpk-rcv width="1080" height="1920" role="img" aria-label="${esc(D[i].nm)}"></canvas></div>
      <section class="cpk-card"><div class="cpk-smh"><h5>${D[i].nm}</h5><div><button class="cpk-ib" data-cpk-rt="${i - 1}" ${i ? "" : "disabled"} aria-label="Imagem anterior">${ico("ante")}</button><span>${i + 1} de ${D.length}</span><button class="cpk-ib" data-cpk-rt="${i + 1}" ${i < D.length - 1 ? "" : "disabled"} aria-label="Próxima imagem">${ico("seta")}</button></div></div>
      <div class="cpk-chips">${D.map((d, n) => `<button data-cpk-rt="${n}" aria-pressed="${n === i}">${d.nm}</button>`).join("")}</div>${i ? "" : `<label class="cpk-sw"><span><b>Aplicar a cor na foto</b><small>Desligado, a foto fica com as cores originais</small></span><input type="checkbox" role="switch" data-cpk-cdf ${S.cd.ori ? "" : "checked"}><i></i></label>`}
      <div class="cpk-cda"><button class="btn" data-cpk="rbaixa">${ico("baixar")} Baixar esta</button><button class="btn ghost" data-cpk="rtudo">${ico("baixar")} Baixar as ${D.length}</button>${temStory() ? `<button class="btn ghost" data-cpk="rstory">${ico("mais")} Postar esta no story do site</button>` : ""}<button class="btn ghost" data-cpk="renvia">${ico("enviar")} Compartilhar as ${D.length} fora do site</button></div></section></div>`;
  }
  const cvBlob = (cv, t = "image/png", q) => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error("imagem")), t, q));
  async function retPinta(cv, c, d) { const L = await cardLib(), G = [...(d.J || []), ...(d.L || []).flatMap(l => l.J), ...(d.T || []).flatMap(t => t.J)], [I, logo] = await Promise.all([fotosDe(c, G.map(p => p.id)), carrega("ia-enzola.webp")]); G.forEach(p => { p.img = I[p.id] || null }); await L.retro(cv, { ...d, logo, ori: S.cd.ori }); return cv }
  async function jorPinta(cv, c, a) { const L = await cardLib(), D = jorDados(c, a); if (D.lead && D.foto) D.lead.img = await carrega(D.foto); await L.jornal(cv, D); return cv }
  /* desenha na tela a imagem da vez (jornal ou retrospectiva) */
  async function telaPinta() {
    const c = cur(), cv = root && root.querySelector("[data-cpk-jcv],[data-cpk-rcv]"); if (!c || !cv || !S.sub) return; const n = ++cdN;
    try { const o = document.createElement("canvas"); if (S.sub.k === "jornal") await jorPinta(o, c, S.sub.a); else { const D = retDados(c); await retPinta(o, c, D[Math.min(D.length - 1, Math.max(0, +S.sub.a || 0))]) } if (n !== cdN || !cv.isConnected) return; cv.width = o.width; cv.height = o.height; cv.getContext("2d").drawImage(o, 0, 0) } catch (e) { console.error(e); toast("Não consegui montar a imagem. Confira a internet.") }
  }
  const envia = async (c, A) => { const F = A.map(([b, n]) => new File([b], n, { type: b.type })); if (navigator.canShare && navigator.canShare({ files: F })) await navigator.share({ files: F, title: c.name }); else { await baixaT(A); toast("Este aparelho não compartilha imagem direto: ela foi baixada.") } };
  const baixaT = async A => { for (const [b, n] of A) { pkDownload(b, n); if (A.length > 1) await new Promise(ok => setTimeout(ok, 700)) } };
  const jorArq = async c => [[await cvBlob(await jorPinta(document.createElement("canvas"), c, S.sub.a)), `${pkSafeName(`Jornal ${c.name} ${dm(S.sub.a).replace("/", "-")}`)}.png`]];
  async function retArq(c, i) { const D = retDados(c), o = []; for (let n = 0; n < D.length; n++) if (i == null || n === i) o.push([await cvBlob(await retPinta(document.createElement("canvas"), c, D[n])), `${pkSafeName(`${c.name} ${n + 1} ${D[n].nm}`)}.png`]); return o }

  /* geometria da roda, usada na tela e na foto */
  function rodaPts(c, ids) {
    const mi = minimo(c, true), T = comPs(c).map(t => detalhe(c, t.id)).filter(o => o.n >= mi), mx = EIXOS.map(([k]) => Math.max(0, ...T.map(o => med(o, k) ?? 0)) || 1), N = EIXOS.length;
    return ids.map(id => { const o = detalhe(c, id); return EIXOS.map(([k, n], i) => ({ n, a: -Math.PI / 2 + i * 2 * Math.PI / N, r: Math.min(1, Math.max(0, med(o, k) ?? 0) / mx[i]), t: mf(k, med(o, k)) })) });
  }
  function radar(c, ids, D = rodaPts(c, ids), leg = "Médias por partida. A borda é o melhor número do campeonato em cada item.") {
    const R = 108, cx = 200, cy = 152, xy = (a, r) => (cx + Math.cos(a) * r).toFixed(1) + "," + (cy + Math.sin(a) * r).toFixed(1), E = D[0];
    return `<figure class="cpk-rad"><svg viewBox="0 0 400 304" role="img" aria-label="Roda de desempenho: ${esc(ids.map(i => tn(c, i)).join(" e "))}">
      ${[.25, .5, .75, 1].map(f => `<polygon class="g" points="${E.map(e => xy(e.a, R * f)).join(" ")}"/>`).join("")}${E.map(e => { const lx = cx + Math.cos(e.a) * (R + 18), ly = cy + Math.sin(e.a) * (R + 18), an = Math.abs(lx - cx) < 12 ? "middle" : lx > cx ? "start" : "end", [x, y] = xy(e.a, R).split(","); return `<line class="g" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/><text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${an}">${e.n}</text>` }).join("")}
      ${D.map((L, s) => `<polygon class="s${s}" points="${L.map(e => xy(e.a, R * e.r)).join(" ")}"/>`).join("")}${D.map((L, s) => L.map(e => { const [x, y] = xy(e.a, R * e.r).split(","); return `<g class="p${s}"><circle cx="${x}" cy="${y}" r="4"/><circle class="hit" cx="${x}" cy="${y}" r="11"><title>${esc(tn(c, ids[s]))} · ${e.n}: ${e.t}</title></circle></g>` }).join("")).join("")}</svg>
      <figcaption>${ids.length > 1 ? ids.map((id, s) => `<span><i class="k${s}"></i>${esc(tn(c, id))}</span>`).join("") : ""}<small>${leg}</small></figcaption></figure>`;
  }
  const sel = (c, v, attr, lab) => `<select ${attr} aria-label="${lab}">${tableP(c).map(x => `<option value="${x.id}" ${x.id === v ? "selected" : ""}>${esc(tn(c, x.id))}</option>`).join("")}</select>`;
  function infoHTML(c, id) {
    const T = tableP(c), i = T.findIndex(x => x.id === id), x = T[i]; if (!x) { S.sub = null; return tabPHTML(c) } const o = detalhe(c, id), t = c.teams.find(y => y.id === id), mi = minimo(c, true), all = comPs(c).map(y => [y.id, detalhe(c, y.id)]).filter(y => y[1].n >= mi), dentro = o.n >= mi, nota = med(o, "nt"), aba = ["evo", "par", "jog"].includes(S.it) ? S.it : "res";
    const pos = k => { const m = med(o, k); if (m == null) return ""; if (!dentro) return `<span class="cpk-pos" title="Precisa de ${mi} partidas">–</span>`; const p = 1 + all.filter(([z, d]) => z !== id && (k === "d" ? (med(d, k) ?? 1e9) < m : (med(d, k) ?? -1) > m)).length; return `<span class="cpk-pos ${p < 4 ? "t" + p : ""}">${p}º</span>` };
    const B0 = colsDe(c), top = B0.mainOrder.filter(y => y.main), mo = B0.find(y => y.base && y.low), G = (mo ? [...top.slice(0, 2), mo, ...top.slice(2)] : top).slice(0, 6), L = [["k"], ["d"], ["a"], ["dmg"], ["real"], ["der"], ["cura"], ["lev"]], vazio = `<p class="muted cpk-empty">Ainda não há partidas detalhadas de ${esc(tn(c, id))}. Elas aparecem quando os 3 prints da partida são enviados.</p>`;
    const res = () => o.n ? `<div class="cpk-duo"><section class="cpk-card"><h5>Roda de desempenho</h5>${radar(c, [id])}</section>
      <section class="cpk-card"><h5>Estatísticas${x.n && x.n > o.n ? `<small>Só das ${o.n} ${o.n === 1 ? "partida" : "partidas"} com prints, de ${x.n} jogadas</small>` : ""}</h5><table class="cpk-st"><thead><tr><th>Item</th><th>Total</th><th>Por partida</th><th>Posição</th></tr></thead><tbody>${L.map(([k]) => `<tr><th>${ST[SI[k] - 1][1]}</th><td>${o.c[k] ? int(o.s[k]) : "–"}</td><td>${mf(k, med(o, k))}</td><td>${pos(k)}</td></tr>`).join("")}<tr><th>Kills na cabeça</th><td>${o.c.cap ? `${o.s.cap} de ${o.ck}` : "–"}</td><td>${mf("hs", med(o, "hs"))}</td><td>${pos("hs")}</td></tr><tr><th>Vitórias</th><td>${o.w} de ${o.n}</td><td>${mf("wr", med(o, "wr"))}</td><td>${pos("wr")}</td></tr><tr><th>MVP do time</th><td>${o.s.mvp}</td><td>–</td><td></td></tr></tbody></table></section></div>
      <p class="cpk-leg muted">${o.n} ${o.n === 1 ? "partida detalhada" : "partidas detalhadas"}${x.n && x.n > o.n ? ` de ${x.n} na tabela (as outras só têm o total)` : ""}. Posição pela média, entre quem tem pelo menos ${mi} ${mi === 1 ? "partida" : "partidas"}${dentro ? "" : ` (${esc(tn(c, id))} ainda não tem)`}. Em mortes, 1º é quem morre menos.</p><details class="cpk-leg muted"><summary>Como a nota é calculada</summary>Em cada partida, os números do jogador são comparados com um desempenho comum para aquela quantidade de rounds: ${PESO.map(([k, w]) => `${NPE[k].toLowerCase()} (${Math.round(w * 100)}%)`).join(", ").replace(/, ([^,]*)$/, " e $1")}. O desempenho comum vale ${nota1(NBASE)}. Vitória soma ${nota1(NRES)} e derrota tira ${nota1(NRES)}. Ir mal desconta menos do que ir bem soma. A nota vai de 3 a 10. A nota geral é a média das partidas e não muda os pontos do campeonato.</details>` : vazio;
    const jog = () => o.n ? `<section class="cpk-card"><h5>Partida por partida</h5><div class="cpk-scr"><table class="cpk-gm"><thead><tr><th>Partida</th><th>Nota</th><th>Resultado</th>${ST.filter(y => y[0] !== "mvp").map(y => `<th title="${y[1]}">${y[2]}</th>`).join("")}</tr></thead><tbody>${o.ms.slice().sort((a, b) => (b.p.at || 0) - (a.p.at || 0) || b.q - a.q).map(m => `<tr><th><button class="cpk-ln" data-cpk-sub="jogo:${m.p.id}" aria-label="Abrir a partida de ${esc(qName(c, m.q))}${m.p.at ? ` às ${hora(m.p.at).slice(-5)}` : ""}">${esc(qName(c, m.q))}${m.p.at ? `<small>${hora(m.p.at).slice(-5)}</small>` : ""}</button></th><td>${notas(m.p)[id] == null ? "–" : chipN(notas(m.p)[id], `p:${m.p.id}:${id}`)}</td><td>${placar(m.p, m.L[0])}${m.L[SI.mvp] ? `<small>MVP</small>` : ""}</td>${ST.filter(y => y[0] !== "mvp").map(([k]) => `<td>${int(m.L[SI[k]])}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>` : vazio;
    return `${topo("Jogador", `<button class="btn ghost sm" data-cpk-sub="card:${id}">${ico("card")} Card</button><button class="btn sm" data-cpk-sub="vs:${id}">${ico("versus")} Comparar</button>`)}
      <section class="cpk-card cpk-perf"><header>${av(c, id, "g")}<div>${sel(c, id, "data-cpk-inf", "Escolher jogador")}<small>${x.ps}º lugar${t.al && t.al.length ? `, ${esc(t.al.join(", "))}` : ""}</small>${formaHTML(c, id)}</div>${nota == null ? "" : `<div class="cpk-ng">${chipN(nota, "g:" + id)}<small>nota</small></div>`}</header>
      <dl class="cpk-kpi" style="--n:${G.length}">${G.map(y => `<div><dt>${esc(y.n)}</dt><dd>${esc(y.f(x) === "" ? "0" : y.f(x))}</dd></div>`).join("")}</dl>
      <div class="cpk-view cpk-vi" role="group" aria-label="Partes do perfil">${[["res", "Resumo"], ["evo", "Evolução"], ["par", "Parcerias"], ["jog", "Partidas"]].map(([k, n]) => `<button data-cpk-it="${k}" aria-pressed="${aba === k}">${n}</button>`).join("")}</div></section>
      ${aba === "res" ? penHTML(c, id) : ""}${aba === "evo" ? evoHTML(c, id) + regHTML(c, id) : aba === "par" ? parcHTML(c, id) : aba === "jog" ? jog() : res()}`;
  }
  const hora = at => new Date(at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(",", "");
  const placar = (p, l) => !p.s || p.s[0] == null || p.s[1] == null ? "–" : `<span class="${ganhou(p, l) ? "cpk-w" : "cpk-neg"}">${ganhou(p, l) ? "V" : "D"} ${p.s[l]}×${p.s[1 - l]}</span>`;

  /* ---------- comparativo X vs X ---------- */
  function vsDados(c, a, b) {
    const T = tableP(c), X = id => T.find(x => x.id === id); if (!X(a)) a = T[0] && T[0].id; if (!X(b) || a === b) b = (T.find(x => x.id !== a) || {}).id; if (!b) return null;
    const A = X(a), B = X(b), o = esc0("vs", c), num0 = v => v == null || v === "" ? null : +v; let wa = 0, wb = 0;
    const L = colsDe(c).filter(y => o.c.includes(y.k)).map(y => { const x = num0(y.v(A)), z = num0(y.v(B)), conta = !["n", "j"].includes(y.k), f = !conta || x == null || z == null || Math.abs(x - z) < 1e-9 ? 0 : (x > z ? 1 : -1) * (y.low ? -1 : 1), m = Math.max(Math.abs(x || 0), Math.abs(z || 0)) || 1; if (f > 0) wa++; if (f < 0) wb++; return { n: ehMedia(y) ? curto(y.n) : y.n, low: y.low, med: ehMedia(y), a: y.f(A) === "" ? "0" : String(y.f(A)), b: y.f(B) === "" ? "0" : String(y.f(B)), f, pa: Math.abs(x || 0) / m, pb: Math.abs(z || 0) / m, vz: x == null && z == null } }).filter(y => !y.vz);
    return { a, b, A, B, wa, wb, ia: A.ps, ib: B.ps, G: [["Totais", L.filter(y => !y.med)], ["Médias por partida e aproveitamento", L.filter(y => y.med)]].filter(g => g[1].length), roda: o.r !== 0 && detalhe(c, a).n > 0 && detalhe(c, b).n > 0, na: detalhe(c, a).n, nb: detalhe(c, b).n };
  }
  function txtDireto(c, a, b) { const { r, j } = direto(c, a, b); return [r && `Confronto direto: ${tn(c, a)} ${r.w} × ${r.n - r.w} ${tn(c, b)}`, j && `Juntos: ${j.w} ${j.w === 1 ? "vitória" : "vitórias"} em ${j.n} ${j.n === 1 ? "partida" : "partidas"}`].filter(Boolean).join(" · ") }
  function vsHTML(c, a, b) {
    const D = vsDados(c, a, b); if (!D) { S.sub = null; return tabPHTML(c) } S.sub = { k: "vs", a: D.a, b: D.b }; const o = esc0("vs", c), pode = D.na && D.nb;
    const lin = y => `<div class="cpk-vr ${y.f > 0 ? "wa" : y.f < 0 ? "wb" : ""}"><b>${esc(y.a)}</b><span>${esc(y.n)}${y.low ? `<small>menos é melhor</small>` : ""}</span><b>${esc(y.b)}</b><i><u style="width:${(y.pa * 100).toFixed(1)}%"></u></i><i><u style="width:${(y.pb * 100).toFixed(1)}%"></u></i></div>`;
    return `${topo("Comparativo")}
      <section class="cpk-card cpk-duel"><div class="s0">${av(c, D.a, "g")}${sel(c, D.a, 'data-cpk-vs="a"', "Primeiro jogador")}<small>${D.ia}º lugar · ${nf(D.A.p)} pontos</small></div><div class="cpk-sc0" aria-label="${D.wa} a ${D.wb} em estatísticas vencidas"><b class="${D.wa > D.wb ? "m" : ""}">${D.wa}</b><i>×</i><b class="${D.wb > D.wa ? "m" : ""}">${D.wb}</b><small>estatísticas vencidas</small></div><div class="s1">${av(c, D.b, "g")}${sel(c, D.b, 'data-cpk-vs="b"', "Segundo jogador")}<small>${D.ib}º lugar · ${nf(D.B.p)} pontos</small></div>${txtDireto(c, D.a, D.b) ? `<p class="cpk-dir">${esc(txtDireto(c, D.a, D.b))}</p>` : ""}</section>
      <div class="cpk-tools"><button class="btn ghost sm" data-cpk-pick="vs" aria-expanded="${S.pick === "vs"}">${ico("filtro")} Estatísticas</button><button class="btn sm" data-cpk="vsfoto">${ico("baixar")} Baixar foto</button></div>
      ${S.pick === "vs" ? `<section class="cpk-card">${painel(c, "vs")}${pode ? `<label class="ck"><input type="checkbox" data-cpk-roda ${o.r !== 0 ? "checked" : ""}> Mostrar a roda de desempenho</label>` : ""}<small class="muted">O que você marcar aqui vale para a tela e para a foto.</small></section>` : ""}
      ${(z => D.roda ? `<div class="cpk-duo"><div class="cpk-pil"><section class="cpk-card"><h5>Roda de desempenho</h5>${radar(c, [D.a, D.b])}</section>${z.length > 1 ? z[0] : ""}</div>${z[z.length - 1]}</div>` : `<div class="${z.length > 1 ? "cpk-duo" : ""}">${z.join("")}</div>`)(D.G.map(([t, L]) => `<section class="cpk-card cpk-vsl"><h5>${t}</h5>${L.map(lin).join("")}</section>`))}
      ${pode ? `<p class="muted cpk-leg">Médias de ${D.na} partidas detalhadas de ${esc(tn(c, D.a))} e ${D.nb} de ${esc(tn(c, D.b))}. Partidas e rodadas aparecem, mas não contam no placar.</p>` : `<p class="muted cpk-leg">A roda e as outras estatísticas aparecem quando os dois tiverem partidas detalhadas.</p>`}`;
  }
  /* foto do comparativo: 1080 de largura (boa para story e WhatsApp), em alta resolução */
  async function vsFoto(c, a, b, Z = null) {   // Z: dados prontos (Wild Rift)
    try { await document.fonts.ready } catch (e) { } const logo = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "ia-enzola.webp" });
    const D = Z ? Z.D : vsDados(c, a, b), I = await fotosDe(c, [D.a, D.b]), dir = Z ? Z.dir : txtDireto(c, D.a, D.b), cs = getComputedStyle(document.documentElement), H = cs.getPropertyValue("--f-head") || "system-ui", F = cs.getPropertyValue("--f-body") || "system-ui", W = 1080, P = 64, M = W / 2, C0 = "#4f9bf5", C1 = "#f0763e", INK = "#f3f6ff", MUT = "#a3afd6", RH = 82, RR = 178;
    try { await Promise.all([document.fonts.load(`700 60px ${H}`), document.fonts.load(`700 30px ${F}`), document.fonts.load(`500 24px ${F}`)]) } catch (e) { }
    const alt = 548 + (dir ? 46 : 0) + (D.roda ? RR * 2 + 150 : 0) + D.G.reduce((s, g) => s + 78 + g[1].length * RH, 0) + 96, k = Math.min(2, 8000 / alt), cv = document.createElement("canvas"), x = cv.getContext("2d"); cv.width = Math.round(W * k); cv.height = Math.round(alt * k); x.scale(k, k); x.textBaseline = "alphabetic";
    const tx = (t, X, Y, f, cor, al = "left", max) => { x.font = f; if (max) { const z = /(\d+)px/.exec(f); let n = +z[1]; while (x.measureText(t).width > max && n > 26) { n -= 2; x.font = f.replace(z[0], n + "px") } while (x.measureText(t).width > max && t.length > 2) t = t.slice(0, -2) + "…" } x.fillStyle = cor; x.textAlign = al; x.fillText(t, X, Y) }, cx = (X, Y, w, h, r, cor) => { x.fillStyle = cor; x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h); x.fill() };
    x.fillStyle = "#0b1129"; x.fillRect(0, 0, W, alt); let g = x.createLinearGradient(0, 0, M, 0); g.addColorStop(0, "rgba(79,155,245,.26)"); g.addColorStop(1, "rgba(79,155,245,0)"); x.fillStyle = g; x.fillRect(0, 0, M, alt); g = x.createLinearGradient(W, 0, M, 0); g.addColorStop(0, "rgba(240,118,62,.24)"); g.addColorStop(1, "rgba(240,118,62,0)"); x.fillStyle = g; x.fillRect(M, 0, M, alt); g = x.createLinearGradient(0, 380, 0, 900); g.addColorStop(0, "rgba(11,17,41,0)"); g.addColorStop(1, "rgba(11,17,41,.72)"); x.fillStyle = g; x.fillRect(0, 380, W, alt - 380);
    /* cabeçalho centralizado */
    let y = 48; if (logo) { x.save(); x.beginPath(); x.arc(M, y + 38, 38, 0, 7); x.clip(); x.drawImage(logo, M - 38, y, 76, 76); x.restore(); y += 76 } tx(c.name, M, y + 44, `700 32px ${H}`, INK, "center", W - P * 2); tx(`${modal(c)} · comparativo de jogadores`, M, y + 80, `500 23px ${F}`, MUT, "center", W - P * 2); y += 80;
    /* duelo */
    const by = y + 34, fr = 74; bola(x, c, I, D.a, P + fr, by + fr, fr, C0, H); bola(x, c, I, D.b, W - P - fr, by + fr, fr, C1, H); tx(tn(c, D.a), P, by + 214, `700 60px ${H}`, INK, "left", 420); tx(tn(c, D.b), W - P, by + 214, `700 60px ${H}`, INK, "right", 420); tx(Z ? Z.sa : `${D.ia}º lugar · ${nf(D.A.p)} pontos`, P, by + 252, `600 25px ${F}`, MUT); tx(Z ? Z.sb : `${D.ib}º lugar · ${nf(D.B.p)} pontos`, W - P, by + 252, `600 25px ${F}`, MUT, "right"); cx(P, by + 276, M - P - 6, 8, 4, C0); cx(M + 6, by + 276, M - P - 6, 8, 4, C1);
    tx(String(D.wa), M - 34, by + 96, `700 96px ${H}`, D.wa >= D.wb ? INK : MUT, "right"); tx("×", M, by + 84, `500 44px ${H}`, MUT, "center"); tx(String(D.wb), M + 34, by + 96, `700 96px ${H}`, D.wb >= D.wa ? INK : MUT, "left"); tx("estatísticas vencidas", M, by + 136, `500 22px ${F}`, MUT, "center"); y = by + 296; if (dir) { tx(dir, M, y + 32, `600 24px ${F}`, "#dbe3fb", "center", W - P * 2); y += 46 }
    if (D.roda) {
      const L = Z ? Z.L : rodaPts(c, [D.a, D.b]), cy = y + 76 + RR, pt = (e, r) => [M + Math.cos(e.a) * r, cy + Math.sin(e.a) * r], pol = (f) => { x.beginPath(); L[0].forEach((e, i) => { const [X, Y] = f(e, i); i ? x.lineTo(X, Y) : x.moveTo(X, Y) }); x.closePath() }; x.lineWidth = 1.5; x.strokeStyle = "rgba(170,190,240,.26)"; [.25, .5, .75, 1].forEach(f => { pol(e => pt(e, RR * f)); x.stroke() }); L[0].forEach(e => { const [X, Y] = pt(e, RR); x.beginPath(); x.moveTo(M, cy); x.lineTo(X, Y); x.stroke(); const [lx, ly] = pt(e, RR + 26); tx(e.n, lx, ly + 8, `600 23px ${F}`, MUT, Math.abs(lx - M) < 14 ? "center" : lx > M ? "left" : "right") });
      L.forEach((l, s) => { const cor = s ? C1 : C0; pol((_, i) => pt(l[i], RR * l[i].r)); x.globalAlpha = .2; x.fillStyle = cor; x.fill(); x.globalAlpha = 1; x.lineWidth = 4; x.lineJoin = "round"; x.strokeStyle = cor; x.setLineDash(s ? [12, 7] : []); x.stroke(); x.setLineDash([]); l.forEach(e => { const [X, Y] = pt(e, RR * e.r); x.beginPath(); x.arc(X, Y, 7, 0, 7); x.fillStyle = cor; x.fill(); x.lineWidth = 3; x.strokeStyle = "#0b1129"; x.stroke() }) }); y = cy + RR + 74;
    }
    D.G.forEach(([t, L]) => { y += 58; tx(t, M, y, `700 27px ${H}`, INK, "center"); y += 20; L.forEach(l => { const V = (v, X, al, w) => tx(v, X, y + 44, `${w ? 700 : 500} 34px ${F}`, w ? INK : MUT, al); V(l.a, P, "left", l.f >= 0 && !(l.f < 0)); V(l.b, W - P, "right", l.f <= 0); tx(l.n + (l.low ? " (menos é melhor)" : ""), M, y + 41, `600 24px ${F}`, "#cfd8f5", "center", 460); const w = M - P - 6, h = 9, Y = y + 60; cx(P, Y, w, h, 4.5, "rgba(170,190,240,.13)"); cx(M + 6, Y, w, h, 4.5, "rgba(170,190,240,.13)"); x.globalAlpha = l.f < 0 ? .42 : 1; if (l.pa) cx(M - 6 - w * l.pa, Y, w * l.pa, h, 4.5, C0); x.globalAlpha = l.f > 0 ? .42 : 1; if (l.pb) cx(M + 6, Y, w * l.pb, h, 4.5, C1); x.globalAlpha = 1; y += RH }) });
    tx(`jogos-enzola.vercel.app · ${new Date().toLocaleDateString("pt-BR")}`, M, alt - 38, `500 21px ${F}`, MUT, "center");
    const f = await new Promise(ok => cv.toBlob(ok, "image/png")); if (!f) throw new Error("foto"); return f;
  }

  /* ---------- foto da tabela: escolher o que aparece ---------- */
  function fotoHTML(c) {
    const o = esc0("foto", c), C = colsDe(c);
    return `${topo("Foto da tabela")}<section class="cpk-card"><h5>O que vai aparecer</h5>${painel(c, "foto")}
      <label class="cpk-f cpk-short"><span>Ordenar por</span><select data-cpk-fo>${C.filter(x => x.k === "p" || o.c.includes(x.k)).map(x => `<option value="${esc(x.k)}" ${o.o === x.k ? "selected" : ""}>${esc(x.n)}</option>`).join("")}</select></label>
      <label class="cpk-sw"><span><b>Só quem jogou 50% das partidas ou mais</b><small>O mesmo filtro da tabela</small></span><input type="checkbox" role="switch" data-cpk-m50 ${esc0("tab", c).m ? "checked" : ""}><i></i></label>
      <div class="cpk-tools"><button class="btn" data-cpk="foto">${ico("baixar")} Baixar foto da tabela</button></div></section>${fotoDiaHTML(c)}`;
  }
  /* foto só com os números de um dia, junto da foto da tabela */
  const fotoDiaQ = c => { const F = feitas(c), i = c.quedas.findIndex(q => q.id === S.fd); return F.includes(i) ? i : F[F.length - 1] };
  function fotoDiaHTML(c) {
    const F = feitas(c).slice().reverse(), qi = fotoDiaQ(c); if (qi == null) return ""; const n = c.cfg.dia ? "do dia" : `${fem(c) ? "da" : "do"} ${esc(uni(c))}`;
    return `<section class="cpk-card"><h5>Foto ${n}</h5><p class="muted cpk-leg">Só os números ${c.cfg.dia ? "daquele dia" : "desse resultado"}: destaques e classificação.</p>
      <label class="cpk-f cpk-short"><span>${c.cfg.dia ? "Qual dia" : "Qual"}</span><select data-cpk-fd>${F.map(i => { const z = qDia(c, c.quedas[i]); return `<option value="${c.quedas[i].id}" ${i === qi ? "selected" : ""}>${esc(qName(c, i))}${z ? `, ${diaSem(z)}` : ""}</option>` }).join("")}</select></label>
      <div class="cpk-tools"><button class="btn ghost" data-cpk="fduas">Baixar as duas</button><button class="btn" data-cpk="fdia">${ico("baixar")} Baixar foto ${n}</button></div></section>`;
  }

  /* ---------- leitura dos 3 prints de cada partida ---------- */
  /* célula lida: r[campo]. x = [k,d,a,dano,real,derrubados,cura,levantados,%cabeça]; pc = as porcentagens das barras */
  const CP = ["k", "d", "a", "dmg", "real", "der", "cura", "lev", "hs"], CN = ["Kills", "Mortes", "Assistências", "Dano", "Dano real", "Derrubados", "Cura", "Levantados", "% na cabeça"], PCT = [3, 4, 5, 6, 7];
  const idN = s => String(s || "").replace(/\s/g, "").split("#")[0].replace(/\D/g, ""), idIgual = (a, b) => { a = idN(a); b = idN(b); return a.length > 14 && b.length > 14 && (a === b || (Math.abs(a.length - b.length) < 2 && lev(a, b) <= 1)) };
  /* o começo do ID do jogo carrega a hora da partida */
  function idHora(mid) { try { const d = idN(mid); if (d.length !== 19) return null; const t = Number((BigInt(d) >> 22n) + 1288834974657n), now = Date.now(); return t < now + 864e5 && t > now - 400 * 864e5 ? t : null } catch (e) { return null } }
  const diaDe = at => { const d = new Date(at - 6 * 36e5), z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}` };   // jogo de madrugada conta no dia anterior
  const moda = L => { const m = new Map(); L.forEach(x => { if (x != null && x !== "") m.set(x, (m.get(x) || 0) + 1) }); return [...m].sort((a, b) => b[1] - a[1])[0] || [null, 0] };
  const igual4 = (a, b) => [0, 1, 2, 3].filter(i => a[i] != null && a[i] === b[i]).length;
  const linhasDe = (t, l) => (t && t.linhas || []).filter(x => l == null || x.lado === l);
  /* recebe as telas lidas (duas leituras de cada print) e monta as partidas, em qualquer ordem de envio */
  function montar(telas) {
    const tipo = t => (t.a && t.a.tipo) || (t.b && t.b.tipo), R = t => [t.a, t.b].filter(Boolean), P = [], E = [], fora = [];
    telas.forEach(t => { const k = tipo(t); if (k === "placar") P.push(t); else if (k === "minha" || k === "oponente") E.push(t); else fora.push(t) });
    const jogos = []; P.forEach(p => { const L = [0, 1].flatMap(l => linhasDe(R(p)[0], l)), same = jogos.find(j => { const M = [0, 1].flatMap(l => linhasDe(R(j.p)[0], l)); return L.length && M.length === L.length && L.filter((x, i) => igual4(x.x, M[i].x) >= 3).length >= Math.min(6, L.length) }); if (same) same.extra.push(p); else jogos.push({ p, e: [null, null], extra: [] }) });
    const soltas = [];
    E.forEach(t => { let best = null, bs = 1; jogos.forEach(j => [0, 1].forEach(l => R(j.p).forEach(rp => R(t).forEach(rt => { const A = linhasDe(rp, l), B = linhasDe(rt), s = B.filter((x, i) => A[i] && igual4(x.x, A[i].x) >= 3).length; if (s > bs) { bs = s; best = [j, l] } })))); if (!best) { soltas.push(t); return } const [j, l] = best; if (j.e[l]) j.extra.push(t); else j.e[l] = t });
    return { jogos, soltas, fora };
  }
  /* junta as leituras de uma partida, célula por célula, e anota toda divergência */
  function fundir(j) {
    const R = t => t ? [t.a, t.b].filter(Boolean) : [], ps = R(j.p), all = [...ps, ...R(j.e[0]), ...R(j.e[1])], bad = {}, msgs = [], rows = [];
    const uma = [j.p, ...j.e].some(t => R(t).length < 2);
    [0, 1].forEach(l => {
      const V = ps.map(t => linhasDe(t, l)), T = R(j.e[l]).map(t => linhasDe(t)), n = moda([...V, ...T].map(x => x.length))[0] || 0; if ([...V, ...T].some(x => x.length !== n)) msgs.push(`As leituras não concordam em quantos jogadores tem o ${l + 1}º time.`);
      for (let i = 0; i < n; i++) {
        const v = V.map(x => x[i]).filter(Boolean), t = T.map(x => x[i]).filter(Boolean), nm = [...t, ...v].map(x => x.nick).filter(Boolean), y = { nm: moda(nm)[0] || nm[0] || "?", nms: [...new Set(nm)], lado: l, x: [], pc: [] };
        CP.forEach((k, f) => { const C = (f < 4 ? [...v, ...t] : t).map(z => z.x[f]), ok = C.filter(z => z != null), [m, q] = moda(ok); y.x[f] = m; if (m == null || ok.length < C.length || q < ok.length) { if (!(f < 4 && q >= 3 && m != null)) bad[rows.length + ":" + f] = m == null ? "não deu para ler" : "as leituras não concordam" } });
        PCT.forEach((f, z) => { y.pc[z] = moda(t.map(q => q.pc && q.pc[z]))[0] }); const mv = moda([...v, ...t].map(z => z.mvp ? 1 : 0)); y.mvp = mv[0] || 0; rows.push(y);
      }
    });
    const s = [0, 1].map(l => { const C = ps.map(t => t.placar && t.placar[l]), [m, q] = moda(C); if (m == null || q < C.length) msgs.push("Confira o placar."); return m });
    const mid = moda(all.map(t => t.id).filter(x => idN(x).length > 14))[0] || ""; if (!mid) msgs.push("Não consegui ler o ID da partida: confira a data da rodada.");
    if (uma) msgs.push("Só uma das duas leituras funcionou: confira os números com o print.");
    return { mid, at: idHora(mid), s, rows, bad, msgs: [...new Set(msgs)] };
  }
  /* contas que o próprio print permite fazer; qualquer número trocado que quebre uma delas é apontado */
  function conferir(m) {
    const bad = {}, msgs = [], mark = (i, f, w) => { if (!bad[i + ":" + f]) bad[i + ":" + f] = w }, L = [0, 1].map(l => m.rows.map((r, i) => [r, i]).filter(x => x[0].lado === l)), sum = (l, f) => L[l].reduce((a, [r]) => a + (r.x[f] || 0), 0);
    if (m.s[0] == null || m.s[1] == null || m.s[0] === m.s[1]) msgs.push("O placar precisa ter um vencedor.");
    if (!L[0].length || L[0].length !== L[1].length) msgs.push("Os times ficaram com quantidades diferentes de jogadores.");
    [0, 1].forEach(l => {
      PCT.forEach((f, z) => { const T = sum(l, f); if (!L[l].every(([r]) => r.pc && r.pc[z] != null)) return; if (L[l].some(([r]) => Math.abs((T ? (r.x[f] || 0) / T * 100 : 0) - r.pc[z]) > .55)) L[l].forEach(([r, i]) => mark(i, f, "não bate com a porcentagem da barra")) });
      const k = sum(l, 0), d = sum(1 - l, 1); if (k > d) { L[l].forEach(([, i]) => mark(i, 0, "mais kills do que mortes do rival")); L[1 - l].forEach(([, i]) => mark(i, 1, "menos mortes do que kills do rival")) } else if (d - k > 2) msgs.push(`O ${2 - l}º time tem ${d - k} mortes a mais do que as kills do rival. Confira.`);
      const mv = L[l].filter(([r]) => r.mvp).length; if (mv !== 1) msgs.push(`Confira o MVP do ${l + 1}º time.`);
    });
    m.rows.forEach((r, i) => { const [k, , , dm, re, , , , hs] = r.x; r.x.forEach((v, f) => { if (v == null) mark(i, f, "não deu para ler") }); if (dm != null && re != null && re > dm) { mark(i, 3, "dano real maior que o dano"); mark(i, 4, "dano real maior que o dano") } if (k != null && hs != null) { const h = hs * k / 100; if (hs > 100 || Math.abs(h - Math.round(h)) > .011 || (!k && hs)) { mark(i, 8, "não combina com as kills"); mark(i, 0, "não combina com a % na cabeça") } } });
    return { bad, msgs };
  }
  /* avisos que ainda valem: divergência entre leituras (até alguém corrigir a célula) + contas */
  const avisos = r => { if (r.man || r.edit) return { bad: {}, msgs: [] }; const k = conferir(r.m); return { bad: { ...r.m.bad, ...k.bad }, msgs: [...new Set([...r.m.msgs, ...k.msgs])] } };
  function repetida(c, m, menos) {
    for (let i = 0; i < c.quedas.length; i++) for (const p of c.quedas[i].ps || []) { if (p.id === menos) continue; if (m.mid && p.mid && idIgual(m.mid, p.mid)) return i; const V = Object.values(p.r), eq = m.rows.filter(r => V.some(L => L[0] != null && r.x[0] === L[1] && r.x[1] === L[2] && r.x[2] === L[3] && r.x[3] === L[4] && r.x[3] != null)).length; if (m.rows.length > 3 && eq >= Math.max(3, m.rows.length - 2)) return i } return -1;
  }
  /* em que rodada entra: a do mesmo dia, uma vazia, uma nova, ou pergunta */
  function rodadaDe(c, m) {
    const vaz = c.quedas.find(q => !qDone(q)); if (!c.cfg.dia) return vaz ? vaz.id : "new"; if (!m.at) return "";
    const iso = diaDe(m.at), q = c.quedas.find(q => qDia(c, q) === iso); if (q) return q.id;
    if (c.quedas.every(q => !qDone(q) || qDia(c, q))) { const v = c.quedas.find(q => !qDone(q) && !qDia(c, q)); return v ? v.id : "new" } return "";
  }
  /* a rodada já tem totais lançados à mão que ainda não têm detalhe? então a partida provavelmente já está somada */
  function jaSomada(c, q, rows) { if (!q || !c.cfg.dia) return false; const L = rows.map(r => r.t).filter(t => t && t !== "new" && has(q.r[t])); return L.length > 0 && L.filter(t => (q.r[t].n ?? 99) > (q.ps || []).filter(p => p.in && p.r[t]).length).length >= L.length / 2 }
  function novaRev(c, m, pids) {
    m.rows.forEach(r => { r.t = whoIs(c, r.nms || [r.nm], null) || (turmaDe(r.nms || [r.nm]) ? "new" : "") }); const seen = {}; m.rows.forEach(r => { if (r.t && r.t !== "new") { if (seen[r.t]) r.t = ""; seen[r.t] = 1 } });
    const q = rodadaDe(c, m), Q = c.quedas.find(x => x.id === q); return { id: uid(), cid: c.id, mode: "ff", m, q, in: jaSomada(c, Q, m.rows), pids, dup: repetida(c, m) };
  }
  /* pode entrar sem ninguém conferir? só com tudo batendo e nada duvidoso */
  function limpa(c, r) { const a = avisos(r), q = c.quedas.find(x => x.id === r.q); return r.dup < 0 && !!r.q && !r.in && !(q && Object.values(q.r).some(has)) && !Object.keys(a.bad).length && !a.msgs.length && r.m.rows.length === 8 && r.m.rows.every(x => x.t && x.t !== "new") }
  const telasDe = {};   // leituras em aberto por campeonato (só na memória)
  const paraIA = b => new Promise((ok, no) => { const u = URL.createObjectURL(b), im = new Image(); im.onload = () => { const k = 1920 / Math.max(im.width, im.height), cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); const g = cv.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); cv.toBlob(x => x ? ok(x) : no(new Error("img")), "image/jpeg", .92) }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error("img")) }; im.src = u });
  const espera = ms => new Promise(ok => setTimeout(ok, ms));
  /* manda de 3 em 3 prints, dois envios por vez; cada partida aparece assim que fica completa */
  async function readFF(cid, ids) {
    const get = () => S.list.find(x => x.id === cid); if (!get() || S.busy || !ids.length) return; telasDe[cid] = (telasDe[cid] || []).filter(t => !ids.includes(t.pid)); S.diag = "";
    S.revs = S.revs.filter(r => !(r.mode === "ff" && r.cid === cid && r.pids.some(p => ids.includes(p))));
    const fila = []; for (let i = 0; i < ids.length; i += 3) fila.push({ L: ids.slice(i, i + 3), n: 0 }); let bad = "", parar = false, feitos = 0, auto = 0, conf = 0; const t0 = Date.now();
    const conta = () => { if (!S.busy) return; S.busy.t = `${S.busy.w || "Lendo prints"}: ${feitos} de ${ids.length} prontos · ${Math.round((Date.now() - t0) / 1000)}s`; const e = root && root.querySelector("[data-cpk-busy]"); if (e) e.textContent = S.busy.t };
    S.busy = { cid, t: "" }; conta(); const rel = setInterval(conta, 1000); soft();
    const um = async f => {
      const images = []; for (const id of f.L) { let b = S.blob[id]; if (!b) { const p = (get().prints || []).find(x => x.id === id), r = await fetch(p.url); if (!r.ok) throw new Error("foto"); b = S.blob[id] = await r.blob() } images.push({ mime: "image/jpeg", data: await b64(await paraIA(b)) }) }
      let tm; const { data, error } = await Promise.race([sb.functions.invoke("enzola-prints", { body: { mode: "ff", images } }), new Promise((_, no) => { tm = setTimeout(() => no({ code: "lento" }), 110000) })]).finally(() => clearTimeout(tm));
      if (error) { let k = "falha"; try { const j = await error.context.json(); k = j.error || k; if (Array.isArray(j.log)) S.diag = j.log.join(" · ") } catch (e) { } throw { code: k } }
      if (!data || !Array.isArray(data.telas)) throw { code: "antigo" }; if (Array.isArray(data.log)) S.diag = data.log.join(" · ");
      f.L.forEach((pid, k) => telasDe[cid].push({ pid, a: data.telas[k] && data.telas[k][0] || null, b: data.telas[k] && data.telas[k][1] || null })); feitos += f.L.length;
      const r = junta(cid); auto += r[0]; conf += r[1]; conta(); soft();
    };
    const braco = async () => {
      while (fila.length && !parar) {
        const f = fila.shift(); try { await um(f) } catch (e) {
          const k = e && e.code; if (!k) console.error(e); if ((k === "calma" || k === "cota") && f.n++ < 2) { fila.unshift(f); if (S.busy) S.busy.w = "A IA pediu uma pausa, continuando já"; conta(); await espera(25000); if (S.busy) S.busy.w = ""; continue } if ((k === "lento" || k === "falha") && f.n++ < 1) { fila.push(f); continue }
          bad = ERR[k] || "Não consegui ler parte dos prints agora. Eles ficaram guardados: toque em Ler prints pendentes."; if (["cota", "sem_chave", "limite_dia", "calma", "antigo", "login"].includes(k)) parar = true;
        }
      }
    };
    await Promise.all([braco(), braco()]); clearInterval(rel); S.busy = null; if (!get()) return;
    toast(bad || [auto && `✅ ${auto} ${auto === 1 ? "partida lançada" : "partidas lançadas"} sozinha${auto > 1 ? "s" : ""}`, conf && `🔎 ${conf} para conferir`, telasDe[cid].length && "faltam prints para completar uma partida"].filter(Boolean).join(" · ") || "Não achei partidas nestes prints."); soft();
  }
  /* monta as partidas que já têm os 3 prints lidos; devolve [lançadas sozinhas, para conferir] */
  function junta(cid) {
    const c = S.list.find(x => x.id === cid), M = telasDe[cid] || []; if (!c) return [0, 0]; let auto = 0;
    const pr = montar(M).jogos.filter(j => j.e[0] && j.e[1]).map(j => ({ m: fundir(j), pids: [j.p, ...j.e, ...j.extra].map(t => t.pid) })).sort((a, b) => (a.m.at || 0) - (b.m.at || 0)), usados = new Set(pr.flatMap(x => x.pids)); telasDe[cid] = M.filter(t => !usados.has(t.pid));
    pr.forEach(x => { const r = novaRev(c, x.m, x.pids); if (c.cfg.auto !== false && !fechado(c) && limpa(c, r)) { gravaFF(c, r); auto++ } else S.revs.push(r) }); S.revs.sort((a, b) => a.mode === "ff" && b.mode === "ff" ? (a.m.at || 0) - (b.m.at || 0) : 0); if (auto) touch(c); return [auto, pr.length - auto];
  }
  const traz = (c, id) => { const t = (c.saiu || []).find(x => x.id === id); if (!t) return; c.saiu = c.saiu.filter(x => x !== t); if (!c.saiu.length) delete c.saiu; if (!c.teams.some(x => x.id === id)) c.teams.push(t) };
  function gravaFF(c, r) {
    const m = r.m; let q = c.quedas.find(x => x.id === r.q); if (!q && c.cfg.dia && m.at) q = c.quedas.find(x => qDia(c, x) === diaDe(m.at)); if (q && !c.cfg.dia && !r.edit && qDone(q)) q = null; if (!q) { q = { id: uid(), r: {} }; c.quedas.push(q) } const L = {};
    m.rows.forEach(x => {
      let t = x.t; if (!t) return;
      if (t === "new") { const p = turmaDe(x.nms || [x.nm]), nm = (p ? p[0] : x.nm || "Novo").slice(0, 40), vo = (c.saiu || []).find(y => nk(y.n) === nk(nm)); if (vo) traz(c, vo.id); const ex = c.teams.find(y => nk(y.n) === nk(nm)); t = ex ? ex.id : uid(); if (!ex) c.teams.push({ id: t, n: nm, ...(p ? { al: p.slice(1) } : {}) }) } if (!r.man && !r.edit) learn(c, t, x.nm);
      const v = x.x; L[t] = [x.lado, ...v.slice(0, 8).map(y => y ?? null), v[8] == null ? null : Math.round(v[8] * (v[0] || 0) / 100), x.mvp ? 1 : 0];
    });
    if (c.cfg.dia && m.at && !qDia(c, q)) q.d = diaDe(m.at);
    const id = r.edit || (idN(m.mid).length > 14 ? "m" + idN(m.mid) : uid()), p = { id, mid: m.mid || "", at: m.at || null, s: m.s, r: L, by: user ? user.id : null, ...(r.in ? { in: 1 } : {}) };
    c.quedas.forEach(z => { if (z.ps) z.ps = z.ps.filter(y => y.id !== id) }); q.ps = (q.ps || []).concat(p).sort((a, b) => (a.at || 0) - (b.at || 0));
    (c.prints || []).forEach(x => { if (r.pids.includes(x.id)) { x.st = "ok"; x.q = q.id; x.m = id } }); S.q = q.id; S.revs = S.revs.filter(x => x !== r); return q;
  }
  async function aplicaFF(r) {
    const c = cur(); if (!c || r.cid !== c.id) return; if (fechado(c)) { toast("Este campeonato está encerrado. Reabra em Ajustes para lançar."); return } const m = r.m, U = m.rows.filter(x => x.t), ids = U.map(x => x.t).filter(x => x !== "new");
    if (!U.length) { toast("Escolha quem é cada jogador."); return } if (new Set(ids).size < ids.length) { toast("O mesmo participante está em duas linhas."); return }
    if (!r.q) { toast("Escolha em que rodada esta partida entra."); return } if (m.s[0] == null || m.s[1] == null || m.s[0] === m.s[1]) { toast("Preencha o placar: é ele que diz quem ganhou."); return }
    if (U.some(x => x.x[0] == null || x.x[1] == null)) { toast("Kills e mortes não podem ficar vazias. Se foi zero, digite 0."); return }
    if (repetida(c, m, r.edit) >= 0) { toast("Esta partida já foi lançada."); return }
    const a = avisos(r), n = Object.keys(a.bad).length + a.msgs.length; if (n && !(await PERG(`Ainda há ${n} ${n === 1 ? "aviso" : "avisos"} nesta partida. Você conferiu com o print e quer lançar assim mesmo?`))) return;
    if (m.rows.some(x => !x.t && !r.man && !r.edit) && !(await PERG("Tem jogador marcado como ignorado: os números dele não entram. Continuar?"))) return;
    gravaFF(c, r); touch(c); S.sub = null; render(); toast(r.edit ? "✅ Partida corrigida." : r.in ? "✅ Detalhes guardados. Os pontos da tabela não mudaram." : "✅ Partida lançada.");
  }
  const vazia = l => ({ nm: "", lado: l, t: "", x: CP.map(() => null), pc: [], mvp: 0 });
  function revFF(c, r) {
    const m = r.m, a = avisos(r), nb = Object.keys(a.bad).length, qi = c.quedas.findIndex(q => q.id === r.q), G = !!c.cfg.dia;
    const cel = (x, i, f) => `<input class="cpk-n ${a.bad[i + ":" + f] ? "dup" : ""}" data-cpk-ff="${r.id}:${i}:${f}" inputmode="decimal" value="${x.x[f] == null ? "" : nf(x.x[f])}" aria-label="${CN[f]} de ${esc(x.nm || "jogador")}" title="${esc(a.bad[i + ":" + f] || CN[f])}">`;
    const lado = l => `<div class="cpk-tw"><div class="cpk-lg cpk-ffg"><span class="h l">${l ? "2º" : "1º"} time · <input class="cpk-n cpk-ps" data-cpk-ff="${r.id}:s:${l}" inputmode="numeric" value="${m.s[l] ?? ""}" aria-label="Rounds do ${l + 1}º time"></span>${["K", "M", "A", "Dano", "Real", "Derr.", "Cura", "Lev.", "% cab."].map(h => `<span class="h">${h}</span>`).join("")}<span class="h">MVP</span>
      ${m.rows.map((x, i) => x.lado !== l ? "" : `<span class="l cpk-who">${x.nm ? `<small>${esc(x.nm)}</small>` : ""}<select class="${x.t || r.man || r.edit ? "" : "dup"}" data-cpk-ff="${r.id}:${i}:t" aria-label="Quem é"><option value="">– ${r.man || r.edit ? "ninguém" : "quem é?"} –</option>${c.teams.map(t => `<option value="${t.id}" ${x.t === t.id ? "selected" : ""}>${esc(t.n)}</option>`).join("")}${x.nm ? `<option value="new" ${x.t === "new" ? "selected" : ""}>➕ ${esc((turmaDe(x.nms || [x.nm]) || [x.nm])[0])} (novo)</option>` : ""}</select></span>${CP.map((_, f) => cel(x, i, f)).join("")}<button class="cpk-na" data-cpk-mvp="${r.id}:${i}" aria-pressed="${!!x.mvp}" aria-label="MVP">⭐</button>`).join("")}</div></div>`;
    const ims = (c.prints || []).filter(p => r.pids.includes(p.id));
    return `<div class="cpk-rev"><h4 class="cpk-h">${r.edit ? "✏️ Corrigir partida" : r.man ? "✍️ Partida à mão" : "🔎 Confira esta partida"}${m.at ? ` · ${hora(m.at)}` : ""}</h4>
      ${r.dup >= 0 ? `<p class="cpk-warn">⚠️ Esta partida já foi lançada em ${esc(qName(c, r.dup))}. Ela não será somada de novo.</p><div class="cpk-acts"><button class="btn ghost" data-cpk-rno="${r.id}">Descartar</button></div></div>` : `
      ${r.man || r.edit ? `<small class="muted">Preencha só o que você tem: kills, mortes e placar são obrigatórios; o resto pode ficar vazio.</small>` : nb || a.msgs.length ? `<p class="cpk-warn">⚠️ ${nb ? `${nb} ${nb === 1 ? "número precisa" : "números precisam"} de conferência (em amarelo). ` : ""}${esc(a.msgs.join(" "))}</p>` : `<p class="cpk-okm">✅ As duas leituras são iguais e todas as contas do print batem.</p>`}
      ${ims.length ? `<div class="cpk-3p">${ims.slice(0, 3).map(p => `<a href="${esc(/^https:\/\//.test(p.url) ? p.url : "#")}" target="_blank" rel="noopener"><img src="${esc(p.url)}" alt="Print da partida" loading="lazy"></a>`).join("")}</div>` : ""}
      <label class="cpk-f cpk-short"><span>Entra em qual rodada</span><select class="${r.q ? "" : "dup"}" data-cpk-ff="${r.id}:q"><option value="">– escolha –</option>${c.quedas.map((q, i) => `<option value="${q.id}" ${r.q === q.id ? "selected" : ""}>${esc(qName(c, i))}</option>`).join("")}<option value="new" ${r.q === "new" ? "selected" : ""}>➕ ${esc(qNew(c))}${m.at && G ? ` (${dm(diaDe(m.at))})` : ""}</option></select></label>
      ${G && qi >= 0 && Object.values(c.quedas[qi].r).some(has) ? `<div class="cpk-f"><span>Esta partida já está somada na tabela?</span><div class="cpk-chips"><button data-cpk-in="${r.id}:1" aria-pressed="${!!r.in}">Sim, guardar só os detalhes</button><button data-cpk-in="${r.id}:0" aria-pressed="${!r.in}">Não, somar agora</button></div></div>` : ""}
      ${lado(0)}${lado(1)}<div class="cpk-acts"><button class="btn" data-cpk-rok="${r.id}">✅ ${r.edit ? "Salvar" : "Lançar partida"}</button><button class="btn ghost" data-cpk-rno="${r.id}">${r.man || r.edit ? "Cancelar" : "Descartar leitura"}</button></div></div>`}`;
  }

  /* ---------- tabela × prints: aponta diferenças sem mudar nada sozinho ---------- */
  function diferencas(c) {
    if (!c.cfg.dia || !temPs(c)) return []; const out = [], F = c.cfg.rules.map(r => [r, statDe(c, r)]).filter(x => ["k", "d", "w"].includes(x[1]));
    c.quedas.forEach((q, qi) => { const I = (q.ps || []).filter(p => p.in); if (!I.length) return; new Set(I.flatMap(p => Object.keys(p.r))).forEach(t => {
      const L = I.filter(p => p.r[t]), e = q.r[t], base = { q: q.id, qi, t }; if (!c.teams.some(x => x.id === t)) return;
      if (e && e.n != null && e.n > L.length) { out.push({ ...base, falta: e.n - L.length }); return }
      if (!has(e) || e.n == null || e.n !== L.length) out.push({ ...base, f: "n", n: "Partidas", tab: has(e) ? e.n ?? null : null, pr: L.length });
      F.forEach(([r, s]) => { const pr = L.reduce((a, p) => a + (val(p, p.r[t], s) || 0), 0), tab = has(e) && e.v ? e.v[r.id] ?? null : null; if ((tab ?? 0) !== pr) out.push({ ...base, f: r.id, n: r.n, tab, pr }) }) }) }); return out;
  }
  function difHTML(c) {
    const D = diferencas(c), E = D.filter(x => x.f), Fa = D.filter(x => x.falta); return `<div class="cpk-nav"><button class="btn ghost sm" data-cpk-sub="">← Tabela</button></div><div class="cpk-form"><h4 class="cpk-h">🔍 Tabela × prints</h4>
      ${E.length ? `<p class="muted cpk-leg">Estes números da tabela não são iguais aos dos prints. Nada muda até você tocar em Corrigir.</p><div class="cpk-tw"><table class="cpk-tb"><thead><tr><th class="l">Jogador</th><th>Dia</th><th>Item</th><th>Na tabela</th><th>Nos prints</th><th></th></tr></thead><tbody>${E.map(x => `<tr><td class="l">${esc(tn(c, x.t))}</td><td>${esc(qName(c, x.qi))}</td><td>${esc(x.n)}</td><td class="cpk-neg">${x.tab == null ? "vazio" : nf(x.tab)}</td><td><b>${nf(x.pr)}</b></td><td><button class="btn ghost sm" data-cpk-fix="${x.q}|${x.t}|${x.f}">Corrigir</button></td></tr>`).join("")}</tbody></table></div><button class="btn sm" data-cpk="fixall">Corrigir todos (${E.length})</button>` : `<p class="cpk-okm">✅ Nenhuma diferença nas partidas que já têm todos os prints.</p>`}
      ${Fa.length ? `<p class="muted cpk-leg">Ainda sem print para comparar: ${Fa.map(x => `${esc(tn(c, x.t))} (${esc(qName(c, x.qi))}: ${x.falta})`).join(", ")}.</p>` : ""}</div>`;
  }
  function corrige(c, L) { L.forEach(x => { const q = c.quedas.find(y => y.id === x.q); if (!q) return; let e = q.r[x.t]; if (!e || e.na) e = q.r[x.t] = { v: {} }; e.v = e.v || {}; if (x.f === "n") e.n = x.pr; else e.v[x.f] = x.pr }); touch(c) }

  /* ---------- gerar jogos ---------- */
  /* rodízio (método do círculo): cada rodada todo mundo joga uma vez; com número ímpar alguém folga */
  function roundRobin(ids, ida, tag) {
    const a = ids.slice(); if (a.length % 2) a.push(null);
    const n = a.length, rounds = [];
    for (let r = 0; r < n - 1; r++) {
      const pr = [];
      for (let i = 0; i < n / 2; i++) { const x = a[i], y = a[n - 1 - i]; if (x != null && y != null) pr.push(r % 2 ? [y, x] : [x, y]) }
      rounds.push(pr); a.splice(1, 0, a.pop());
    }
    const all = ida ? rounds.concat(rounds.map(r => r.map(([x, y]) => [y, x]))) : rounds;
    const ms = []; all.forEach((r, ri) => r.forEach(([x, y]) => ms.push({ id: uid(), st: tag, r: ri, a: x, b: y, sa: null, sb: null })));
    return ms;
  }
  /* chave do mata-mata: cabeças de chave espalhadas e folgas (bye) para os primeiros */
  function seedOrder(size) { let o = [1, 2]; while (o.length < size) { const m = o.length * 2 + 1, n = []; o.forEach(x => n.push(x, m - x)); o = n } return o }
  function koBuild(ids, third) {
    const size = Math.max(2, 2 ** Math.ceil(Math.log2(ids.length))), ord = seedOrder(size), first = [];
    for (let i = 0; i < size; i += 2) first.push({ id: uid(), a: ids[ord[i] - 1] ?? null, b: ids[ord[i + 1] - 1] ?? null, sa: null, sb: null, pa: null, pb: null });
    const rounds = [first]; let k = first.length;
    while (k > 1) { k /= 2; rounds.push(Array.from({ length: k }, () => ({ id: uid(), a: null, b: null, sa: null, sb: null, pa: null, pb: null }))) }
    return { rounds, third: third && size >= 4 ? { id: uid(), a: null, b: null, sa: null, sb: null, pa: null, pb: null } : null };
  }
  const BYE = "bye";
  /* vencedor de um jogo do mata-mata (null = ainda não decidido) */
  function koWin(m, first) {
    if (first) { if (m.a == null && m.b == null) return null; if (m.a == null) return m.b; if (m.b == null) return m.a }
    if (m.wo && m.a != null && m.b != null) return m.wo;
    if (m.a == null || m.b == null || m.sa == null || m.sb == null) return null;
    if (m.sa !== m.sb) return m.sa > m.sb ? m.a : m.b;
    if (m.pa == null || m.pb == null || m.pa === m.pb) return null; return m.pa > m.pb ? m.a : m.b;
  }
  const koLose = (m, first) => { const w = koWin(m, first); return w == null ? null : w === m.a ? m.b : m.a };
  /* recalcula quem chega em cada fase (se um placar antigo mudar, a fase seguinte é refeita) */
  /* quem saiu do campeonato (k.out) perde por W.O. os jogos que ainda não tinham resultado */
  function woSet(k, m, first) { delete m.wo; const O = k.out || []; if (m.a != null && m.b != null && (O.includes(m.a) || O.includes(m.b)) && koWin(m, first) == null) m.wo = O.includes(m.a) ? m.b : m.a }
  function koSync(k) {
    k.rounds[0].forEach(m => woSet(k, m, true));
    for (let r = 1; r < k.rounds.length; r++) k.rounds[r].forEach((m, j) => {
      const a = koWin(k.rounds[r - 1][2 * j], r === 1), b = koWin(k.rounds[r - 1][2 * j + 1], r === 1);
      if (m.a !== a || m.b !== b) { m.a = a; m.b = b; m.sa = m.sb = m.pa = m.pb = null }
      woSet(k, m, false);
    });
    if (k.third) { const sf = k.rounds[k.rounds.length - 2]; if (sf && sf.length === 2) { const a = koLose(sf[0], k.rounds.length === 2), b = koLose(sf[1], k.rounds.length === 2); if (k.third.a !== a || k.third.b !== b) { Object.assign(k.third, { a, b, sa: null, sb: null, pa: null, pb: null }) } } woSet(k, k.third, false) }
  }
  const rName = (n, i) => { const left = n - i; return left === 1 ? "Final" : left === 2 ? "Semifinal" : left === 3 ? "Quartas de final" : left === 4 ? "Oitavas de final" : left === 5 ? "16 avos de final" : `${i + 1}ª fase` };

  /* ---------- classificação ---------- */
  /* punição conta a partir da rodada dela. Num recorte do campeonato (ate/recorte), só valem as das rodadas que estão nele; as sem rodada só entram no total */
  const penVale = (c, p) => !p.off && (!c._q || (p.q && c._ids.has(p.q) ? c._q.has(p.q) : !!c._solta));
  const penOf = (c, id) => (c.pen || []).reduce((a, p) => a + (p.t === id && penVale(c, p) ? p.p : 0), 0);
  const hasPen = c => (c.pen || []).some(p => p.p && penVale(c, p));
  const sgOf = (c, r) => ratio(isKd(c) ? "kd" : "saldo", r.gp, r.gc), sgT = (c, r) => isKd(c) && !r.j ? "–" : balF(isKd(c) ? "kd" : "saldo", sgOf(c, r));
  function table(c, ms, ids) {
    const T = {}; ids.forEach(id => T[id] = { id, p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 });
    const [pv, pe, pd = 0] = c.cfg.pts;
    ms.forEach(m => {
      if (m.sa == null || m.sb == null || !T[m.a] || !T[m.b]) return; const A = T[m.a], B = T[m.b];
      A.j++; B.j++; A.gp += m.sa; A.gc += m.sb; B.gp += m.sb; B.gc += m.sa;
      if (m.sa > m.sb) { A.v++; B.d++; A.p += pv; B.p += pd } else if (m.sb > m.sa) { B.v++; A.d++; B.p += pv; A.p += pd } else { A.e++; B.e++; A.p += pe; B.p += pe }
    });
    ids.forEach(id => { T[id].pn = penOf(c, id); T[id].p -= T[id].pn });
    const L = Object.values(T).sort((a, b) => b.p - a.p || b.v - a.v || sgOf(c, b) - sgOf(c, a) || b.gp - a.gp || tn(c, a.id).localeCompare(tn(c, b.id)));
    return V2(c) ? desempata(c, L, ms) : L;
  }
  const groupIds = (c, g) => c.groups[g];
  /* campeonatos criados a partir da versão 2 das regras (cfg.v): confronto direto, título dividido, chave refeita ao corrigir um grupo e empate barrado.
     Os mais antigos não têm cfg.v e continuam exatamente com as regras de quando foram criados. */
  const V2 = c => !!(c.cfg && c.cfg.v >= 2);
  const sorte = id => String(id).slice(-5);   // sorteio fixo de cada um, para empate total na vaga do grupo
  function desempata(c, L, ms) {
    const dif = (a, b) => b.p - a.p || b.v - a.v || sgOf(c, b) - sgOf(c, a) || b.gp - a.gp, gr = ms.length && /^g/.test(ms[0].st);
    for (let i = 0; i < L.length;) {
      let j = i + 1; while (j < L.length && L[i].j && L[j].j && !dif(L[i], L[j])) j++; let igual = j - i > 1;
      if (j - i === 2) { const [a, b] = [L[i], L[i + 1]]; let x = 0; ms.forEach(m => { if (m.sa == null || m.sb == null) return; const k = Math.sign(m.sa - m.sb); if (m.a === a.id && m.b === b.id) x += k; else if (m.a === b.id && m.b === a.id) x -= k }); if (x) { igual = false; if (x < 0) L.splice(i, 2, b, a) } }
      if (igual && gr) { const z = L.slice(i, j).sort((a, b) => sorte(a.id) < sorte(b.id) ? -1 : 1); L.splice(i, j - i, ...z); z.forEach(y => { y.st = 1 }); igual = false }
      for (let k = i; k < j; k++) { L[k].ps = igual ? i + 1 : k + 1; L[k].eq = igual ? 1 : 0 } i = j;
    }
    return L;
  }
  const gLetters = c => Object.keys(c.groups || {});

  /* ---------- campeão ---------- */
  /* campeão ou campeões (título dividido quando o empate é total) */
  const champs = c => c.fmt === "liga" && V2(c) ? (champion(c) ? table(c, c.matches, c.teams.map(t => t.id)).filter(x => x.ps === 1).map(x => x.id) : []) : c.fmt !== "pontos" ? [champion(c)].filter(Boolean) : c.fim ? tableP(c).filter(x => x.j && x.ps === 1).map(x => x.id) : [];
  const chN = c => { const N = champs(c).map(id => tn(c, id)); return N.length > 1 ? `${N.slice(0, -1).join(", ")} e ${N[N.length - 1]}` : N[0] || "" }, chT = c => champs(c).length > 1 ? "Título dividido" : "Campeão";
  function champion(c) {
    if (c.fmt === "pontos") return champs(c)[0] || null;
    if (c.fmt === "liga") { const ms = c.matches; if (!ms.length || ms.some(m => m.sa == null || m.sb == null)) return null; return table(c, ms, c.teams.map(t => t.id))[0].id }
    if (!c.ko) return null; const f = c.ko.rounds[c.ko.rounds.length - 1][0]; return koWin(f, c.ko.rounds.length === 1);
  }
  function progress(c) {
    let all = [], done = 0;
    if (isAc(c)) { const w = c[c.fmt], n = w && w.ps ? w.ps.length : 0; return [n, n] }
    if (c.fmt === "pontos") return [c.quedas.filter(qDone).length, c.quedas.length];
    if (c.matches) all = all.concat(c.matches);
    if (c.ko) { c.ko.rounds.forEach((r, i) => r.forEach(m => { if (!(i === 0 && (m.a == null || m.b == null))) all.push(m) })); if (c.ko.third) all.push(c.ko.third) }
    done = all.filter(m => m.wo || m.sa != null && m.sb != null).length; return [done, all.length];
  }
  /* grupos terminados → monta o mata-mata cruzando 1º de um grupo com 2º do outro */
  function chaveDe(c) {
    const L = gLetters(c), q = [], tb = l => table(c, c.matches.filter(m => m.st === "g" + l), groupIds(c, l));
    if (L.length > 2 && Math.log2(L.length) % 1) {   // 6 grupos: os melhores 1ºs passam direto na primeira fase
      const G = L.map(tb), k = koBuild(G.map(t => t[0].id).concat(G.map(t => t[1].id)), c.cfg.terceiro); koSync(k); return k;
    }
    for (let i = 0; i < L.length; i += 2) { const A = tb(L[i]), B = L[i + 1] ? tb(L[i + 1]) : null; if (B) q.push([A[0].id, B[1].id], [B[0].id, A[1].id]); else q.push([A[0].id, A[1].id]) }
    const ko = koBuild(new Array(q.length * 2).fill(0).map((_, i) => i), c.cfg.terceiro);
    ko.rounds[0].forEach((m, i) => { m.a = q[i][0]; m.b = q[i][1] });
    /* com mais de 2 jogos na 1ª fase, separa os 1ºs colocados para não se cruzarem cedo */
    if (q.length > 2) { const ord = []; for (let i = 0; i < q.length; i += 2) ord.push(i); for (let i = 1; i < q.length; i += 2) ord.push(i); ko.rounds[0] = ord.map(i => ({ ...ko.rounds[0][i] })) }
    koSync(ko); return ko;
  }
  function groupsToKo(c) {
    if (c.matches.some(m => m.sa == null || m.sb == null)) return;
    if (c.ko) return void refazKo(c);
    c.ko = chaveDe(c); toast("🧩 Fase de grupos encerrada! O mata-mata foi montado."); S.tab = "chave";
  }
  /* placar de grupo corrigido depois de montar a chave: se mudou quem se classifica, refaz (só nas regras novas) */
  async function refazKo(c) {
    if (!V2(c) || (c.ko.out || []).length) return; const par = k => k.rounds[0].map(m => m.a + "|" + m.b).join(), n = chaveDe(c); if (par(n) === par(c.ko)) return;
    const jogou = c.ko.rounds.flat().concat(c.ko.third || []).some(m => m.sa != null || m.sb != null);
    if (jogou && !(await PERG("Refazer o mata-mata? A correção mudou quem se classifica. Os placares já lançados no mata-mata serão apagados."))) return;
    c.ko = jogou ? chaveDe(c) : n; touch(c); render(); toast("O mata-mata foi refeito com os classificados certos.");
  }

  /* ---------- criar ---------- */
  /* rascunho da criação: sair no meio não perde nada */
  const RF = () => "cpk-rasc:" + (user ? user.id : "x"), rasc = { t: 0 };
  function guardaForm() { clearTimeout(rasc.t); rasc.t = setTimeout(() => { try { if (S.form) localStorage.setItem(RF(), JSON.stringify(S.form)) } catch (e) { } }, 250) }
  const temForm = f => !!f && (!!f.name.trim() || !!f.names.trim() || f.st > 1);
  /* lista de participantes: aceita um por linha, separado por vírgula ou ponto e vírgula, e lista colada com número ou traço na frente */
  const lerNomes = t => String(t || "").split(/\n|;/).flatMap(l => l.includes("=") ? [l] : l.split(",")).map(l => { l = l.replace(/^\s*(?:\d{1,3}\s*[.)ºª-](?!\d)|[-–—•*·])\s*/, ""); const i = l.indexOf("="); return { n: (i >= 0 ? l.slice(0, i) : l).trim().slice(0, 40), al: i > 0 ? l.slice(i + 1).trim() : "" } }).filter(x => x.n);
  const nomesDe = f => lerNomes(f.names).map(x => x.n), unicos = f => new Set(nomesDe(f).map(nk)).size;
  const poe = (f, L) => { const T = lerNomes(f.names), H = new Set(T.map(x => nk(x.n))); L.forEach(x => { if (!H.has(nk(x.n))) { T.push(x); H.add(nk(x.n)) } }); f.names = T.map(x => x.al ? `${x.n} = ${x.al}` : x.n).join("\n") };
  /* quantos grupos cabem: sempre 2, 4 ou 8, com pelo menos 3 em cada */
  const ngDe = (n, q) => { const m = Math.min(q || (n <= 7 ? 2 : n <= 15 ? 4 : 8), Math.floor(n / 3)); return m >= 8 ? 8 : m >= 4 ? 4 : 2 };
  const ngOp = n => [2, 4, 8].filter(g => n >= g * 3);
  /* o que vai ser criado, em números */
  function plano(f) {
    const n = unicos(f), v = f.ida ? 2 : 1, par = k => k * (k - 1) / 2 * v, rd = k => (k % 2 ? k : k - 1) * v, z = { n, jogos: 0, rod: 0, L: [] };
    const mata = (k, t) => { const R = Math.ceil(Math.log2(Math.max(2, k))); z.fases = Array.from({ length: R }, (_, i) => rName(R, i)); return k - 1 + (t && k > 3 ? 1 : 0) };
    if (f.fmt === "liga") { z.jogos = par(n); z.rod = rd(n) }
    else if (f.fmt === "mata") { z.jogos = mata(n, f.terceiro); z.folga = 2 ** Math.ceil(Math.log2(Math.max(2, n))) - n }
    else if (f.fmt === "grupos") { const g = ngDe(n, f.ng); z.g = Array.from({ length: g }, (_, i) => Math.floor(n / g) + (i < n % g ? 1 : 0)); z.jg = z.g.reduce((a, k) => a + par(k), 0); z.rod = rd(Math.max(...z.g)); z.jm = mata(g * 2, f.terceiro); z.jogos = z.jg + z.jm }
    return z;
  }
  /* regra que não faz sentido: devolve o motivo */
  const ruim = f => isAc(f) ? "" : f.fmt === "pontos" ? (!f.rules.some(r => r.v) && (f.dia || !f.pos.some(Boolean)) ? "Do jeito que está, nada vale ponto. Dê valor a pelo menos um critério." : "") : f.fmt === "mata" ? "" : f.pts[0] <= f.pts[2] ? "A vitória precisa valer mais que a derrota." : f.empate && (f.pts[1] >= f.pts[0] || f.pts[1] < f.pts[2]) ? "O empate precisa valer menos que a vitória e não menos que a derrota." : "";
  const podeNovo = async () => !temForm(S.form) || await pkConfirm("Começar outro campeonato?", `O que você estava criando${S.form.name.trim() ? ` (“${S.form.name.trim()}”)` : ""} será descartado.`, "Começar outro");
  /* pergunta com a janela do site: a primeira frase vira o título. Enquanto ela está aberta, a nuvem espera (S.perg) */
  const PERG = t => { const m = /^([\s\S]*?[?])\s*([\s\S]*)$/.exec(t) || [0, t, ""]; const p = pkConfirm(m[1].trim(), m[2].trim(), "Continuar"); S.perg = p; p.then(() => { if (S.perg === p) S.perg = null }); return p };
  const repetidos = f => { const v = new Set(), r = new Map(); nomesDe(f).forEach(n => { const k = nk(n); if (v.has(k)) r.set(k, n); v.add(k) }); return [...r.values()] };
  const minF = f => isAc(f) ? 1 : f.fmt === "grupos" ? 6 : f.fmt === "pontos" ? 2 : 3;
  function passo(n) {
    const f = S.form; if (!f) return; const volta = (st, t) => { toast(t); f.st = st; render() };
    if (n > 2) { const q = unicos(f); if (q < minF(f)) return volta(2, minF(f) === 1 ? "Coloque pelo menos uma pessoa." : `Coloque pelo menos ${minF(f)} participantes.`); if (q > 64 || (f.fmt === "liga" && q > 24)) return volta(2, f.fmt === "liga" ? "Pontos corridos aceita até 24 participantes." : "No máximo 64 participantes.") }
    if (n > 3 && ruim(f)) return volta(3, ruim(f));
    f.st = n; guardaForm(); render(); root.scrollIntoView({ block: "start" });
  }
  /* repetir um campeonato: abre a criação com tudo igual, para conferir antes de criar */
  async function duplica(c) {
    if (!(await podeNovo())) return;
    const ex = {}; c.teams.forEach(t => { const { id, n, al, ...o } = t; if (Object.keys(o).length) ex[n.toLowerCase()] = o }); const g = c.cfg || {};
    newForm(); Object.assign(S.form, { name: (c.name.replace(/ \(\d+\)$/, "") + ` (${2 + S.list.filter(x => x.name.startsWith(c.name.replace(/ \(\d+\)$/, "") + " (")).length})`).slice(0, 60), e: c.e, fmt: c.fmt, names: c.teams.map(t => t.al && t.al.length ? `${t.n} = ${t.al.join(", ")}` : t.n).join("\n"), game: c.game || "", ex }, clone(isAc(c) ? {} : c.fmt === "pontos" ? { dia: g.dia, unit: g.unit, pos: g.pos || [], rules: g.rules || [], bal: g.bal, ff: g.ff, pre: "" } : { ida: !!g.ida, empate: g.empate !== false, pts: g.pts || [3, 1, 0], terceiro: g.terceiro !== false, sg: g.sg, ng: c.groups ? gLetters(c).length : 0 }), { em: 1 });
    if (S.form.bal == null) delete S.form.bal; if (S.form.ff == null) delete S.form.ff; guardaForm(); render(); root.scrollIntoView({ block: "start" });
  }
  const arquivado = c => !!(S.arq[c.id] && S.arq[c.id][1]);
  function newForm() { S.form = { st: 1, name: "", e: "⚽", fmt: "liga", names: "", ida: false, empate: true, terceiro: true, shuffle: true, ng: 0, pts: [3, 1, 0], nq: 1, game: "", mods: [], pub: false }; setCfg(S.form, "zero"); S.view = "new" }
  async function criar() {
    const r = repetidos(S.form); if (r.length) { if (!(await pkConfirm("Nomes repetidos", `${r.join(", ")} ${r.length > 1 ? "aparecem" : "aparece"} mais de uma vez. Cada participante precisa ter um nome diferente.`, "Deixar só um de cada"))) { if (S.form) { S.form.st = 2; render() } return } }
    if (S.form) create();
  }
  function create() {
    const nick = {}, f = S.form, names = lerNomes(f.names).filter((x, i, a) => a.findIndex(y => nk(y.n) === nk(x.n)) === i).map(x => { if (x.al) nick[x.n] = x.al; return x.n });
    const min = minF(f);
    if (ruim(f)) { toast(ruim(f)); f.st = 3; render(); return }
    if (names.length < min) { toast(`Coloque pelo menos ${min} participantes.`); return }
    if (names.length > 64) { toast("No máximo 64 participantes."); return }
    if (f.fmt === "liga" && names.length > 24) { toast("Pontos corridos aceita até 24 participantes."); return }
    const teams = (f.shuffle && !temFt(f) ? shuf(names) : names).map(n => ({ id: uid(), n, ...((f.ex || {})[n.toLowerCase()] || {}), ...(nick[n] ? { al: nicks(nick[n]) } : {}) }));
    const ids = teams.map(t => t.id);
    const c = { id: uid(), name: (f.name.trim() || (isBR(f) ? "Ranqueada do grupo" : isAc(f) ? "Wild Rift do grupo" : f.fmt === "pontos" && f.game.trim() ? `Campeonato de ${f.game.trim()}` : f.e === "🎯" ? "Campeonato personalizado" : `Campeonato de ${(ESP.find(x => x[0] === f.e) || ["", "jogos"])[1]}`)).slice(0, 60), e: f.e, fmt: f.fmt, teams, cfg: { ...(f.sg === "kd" && f.fmt !== "mata" ? { sg: "kd" } : {}), ida: f.ida, empate: f.fmt === "mata" ? false : f.empate, pts: f.pts.slice(), terceiro: f.terceiro && !(f.fmt === "mata" && names.length < 4), v: 2 }, matches: [], ko: null, created: Date.now(), upd: Date.now() };
    if (isAc(f)) { c.cfg = {}; c[f.fmt] = { ps: [] }; c.game = isBR(f) ? "Free Fire ranqueada" : "Wild Rift"; c.e = isBR(f) ? "🔥" : "🎮" }
    else if (f.fmt === "pontos") { c.cfg = { ...(f.ff != null ? { ff: f.ff } : {}), dia: f.dia, unit: f.unit, pos: f.pos, rules: f.rules, ...(f.bal ? { bal: f.bal } : {}) }; c.quedas = Array.from({ length: Math.max(1, Math.min(60, f.nq || 1)) }, () => ({ id: uid(), r: {} })); c.prints = []; if (f.game.trim()) c.game = f.game.trim().slice(0, 40) }
    else if (f.fmt === "liga") c.matches = roundRobin(ids, f.ida, "liga");
    else if (f.fmt === "mata") { c.ko = koBuild(ids, c.cfg.terceiro); koSync(c.ko) }
    else {
      const ng = ngDe(names.length, f.ng);
      const L = "ABCDEFGH".slice(0, ng).split(""); c.groups = Object.fromEntries(L.map(l => [l, []]));
      ids.forEach((id, i) => { const row = Math.floor(i / ng), col = row % 2 ? ng - 1 - i % ng : i % ng; c.groups[L[col]].push(id) });
      L.forEach(l => { c.matches = c.matches.concat(roundRobin(c.groups[l], f.ida, "g" + l)) });
    }
    S.list.unshift(c); S.cur = c.id; S.view = "camp"; S.tab = c.fmt === "mata" ? "chave" : c.fmt === "grupos" ? "grupos" : c.fmt === "pontos" || isAc(c) ? "lancar" : "tabela"; S.q = ""; S.rd = 0; S.form = null; clearTimeout(rasc.t); try { localStorage.removeItem(RF()) } catch (e) { } S.sort = "p"; S.sub = null; S.tv = ""; S.open = {}; S.pil = []; S.per = ""; S.av = null; S.hi = null; semear(c); foto0(c);
    save(); render(); scrollTo(0, 0); toast(isAc(c) ? "Tudo pronto. Lance a primeira partida." : "🏆 Campeonato criado!");
    const mods = f.mods || [], pub = f.pub && temFt(c); if (mods.length || pub) (async () => { if (mods.length) await setMods(c, mods); if (pub) await pubMuda(c, true) })();
  }

  /* ---------- telas ---------- */
  const euAbas = k => `<div class="cpk-view cpk-eua" role="group" aria-label="O que ver"><button data-cpk="lista" aria-pressed="${!k}">Campeonatos</button><button data-cpk="eu" aria-pressed="${!!k}">Meus jogos</button></div>`;
  function euHTML() { if (!window.PKEU) { euLib().then(() => S.view === "eu" && render(), () => { S.view = "home"; render(); toast("Não consegui abrir. Confira a internet.") }); return `<div class="cpk-home">${euAbas(1)}<p class="muted cpk-empty">Abrindo…</p></div>` } return `<div class="cpk-home">${euAbas(1)}${window.PKEU.html()}</div>` }
  function homeHTML() {
    const item = c => { const [d, t] = progress(c), ch = champion(c); return `<div class="cpk-itw"><button class="cpk-item" data-cpk-open="${c.id}"><span class="cpk-ie">${c.e}</span><div><b>${esc(c.name)}</b><small>${FMT[c.fmt][1]} · ${c.teams.length} participantes</small>${S.meta[c.id] ? `<small class="cpk-tag">${isOwner(c) ? `${S.meta[c.id].mods.length} moderador${S.meta[c.id].mods.length === 1 ? "" : "es"}` : "Você é moderador"}</small>` : ""}${ch ? `<em>🏆 ${chT(c)}: ${esc(chN(c))}</em>` : isAc(c) ? `<small>${d ? `${d} ${d === 1 ? "partida lançada" : "partidas lançadas"}` : "Nenhuma partida lançada"}</small>` : `<i class="cpk-pg"><b style="width:${t ? d / t * 100 : 0}%"></b></i><small>${d} de ${t} ${c.fmt === "pontos" ? "rodadas lançadas" : "jogos"}</small>`}</div></button><details class="cpk-mn cpk-itm"><summary aria-label="Opções de ${esc(c.name)}">⋯</summary><div><button data-cpk-dup="${c.id}">Duplicar</button><button data-cpk-arq="${c.id}">${arquivado(c) ? "Tirar do arquivo" : "Arquivar"}</button></div></details></div>` };
    const at = S.list.filter(c => !arquivado(c)), ar = S.list.filter(arquivado), ras = S.form;
    return `<div class="cpk-home">${euAbas("")}${temForm(ras) ? `<div class="cpk-ras"><div><b>Você estava criando ${ras.name.trim() ? `“${esc(ras.name.trim())}”` : "um campeonato"}</b><small>Parou no passo ${ras.st || 1} de 4</small></div><button class="btn sm" data-cpk="cont">Continuar</button><button class="btn ghost sm" data-cpk="desc">Descartar</button></div>` : ""}
      ${at.length ? `<div class="cpk-list">${at.map(item).join("")}</div>` : ar.length ? "" : `<p class="muted cpk-empty">Você ainda não tem campeonatos. Serve para qualquer jogo: futebol, videogame, truco ou o que o grupo inventar.</p>`}
      <button class="btn cpk-new" data-cpk="new">➕ Novo campeonato</button>
      ${ar.length ? `<button class="btn ghost sm cpk-arqb" data-cpk="verarq" aria-expanded="${!!S.verArq}">Arquivados (${ar.length})</button>${S.verArq ? `<div class="cpk-list arq">${ar.map(item).join("")}</div>` : ""}` : ""}</div>`;
  }
  function formHTML() {
    const f = S.form, n = nomesDe(f).length, ac = isAc(f);
    const fr0 = typeof frAccepted === "function" && typeof fr !== "undefined" && fr.rows ? frAccepted().map(other) : [], friends = fr0.map(id => pName(pOf(id))).filter(Boolean), tem = new Set(nomesDe(f).map(nk));
    const st = f.st || 1, rep = repetidos(f), P = ["Formato", "Participantes", ac ? "A nota" : f.fmt === "pontos" ? "Pontuação" : "Regras", "Conferir"], op = k => `<button class="cpk-fmt" data-cpk-fmt="${k}" aria-pressed="${f.fmt === k}"><span>${FMT[k][0]}</span><b>${FMT[k][1].replace(" (ranqueada do grupo)", "")}</b><small>${FMT[k][2].replace("Não é disputa: ", "").replace(/^./, x => x.toUpperCase())}</small></button>`;
    return `<div class="cpk-form"><ol class="cpk-etp">${P.map((x, i) => `<li><button data-cpk-st="${i + 1}" class="${i + 1 === st ? "on" : i + 1 < st ? "ok" : ""}" ${i + 1 === st ? 'aria-current="step"' : ""}><i>${i + 1}</i><span>${x}</span></button></li>`).join("")}</ol>
      ${st === 1 ? `<div class="cpk-f"><span>O que você quer fazer?</span><div class="cpk-tps"><button class="cpk-tp" data-cpk-tp="disp" aria-pressed="${!ac}">${ico("trofeu")}<b>Disputa</b><small>Tem campeão: liga, copa ou pontos.</small></button><button class="cpk-tp" data-cpk-tp="rank" aria-pressed="${ac}">${ico("tabela")}<b>Acompanhar ranqueada</b><small>Nota e estatísticas de cada um, sem campeão.</small></button></div></div>
      <label class="cpk-f"><span>Nome${ac ? "" : " do campeonato"}</span><input id="cpk-name" maxlength="60" value="${esc(f.name)}" placeholder="${ac ? "Ex.: Ranqueada da Labum" : "Ex.: Copa da Labum 2027"}"></label>
      <div class="cpk-f"><span>${ac ? "Qual jogo?" : "Formato"}</span><div class="cpk-fmts">${(ac ? ["br", "wr"] : ["liga", "mata", "grupos", "pontos"]).map(op).join("")}</div></div>
      ${ac ? "" : `<div class="cpk-f"><span>Modalidade</span><div class="cpk-chips">${ESP.filter(x => x[0] !== "🎯" || f.fmt === "pontos").map(([e, nm]) => `<button data-cpk-e="${e}" aria-pressed="${f.e === e}">${e} ${nm}</button>`).join("")}</div></div>`}` : ""}
      ${st === 2 ? `<label class="cpk-f"><span>Participantes · <b id="cpk-n">${n}</b></span><textarea id="cpk-names" rows="7" placeholder="Um por linha ou separados por vírgula&#10;Ex.:&#10;Flamenguinho&#10;Os Hipopótamos&#10;Enzola FC">${esc(f.names)}</textarea><small class="muted">O nick no jogo é diferente? Escreva assim: <b>Diego = xX_Dieguin_Xx</b>. A tabela mostra o nome, e o nick serve para achar a pessoa no print.</small></label><p class="cpk-rep" id="cpk-rep" role="status"${rep.length ? "" : " hidden"}>${rep.length ? `Nome repetido: ${esc(rep.join(", "))}` : ""}</p>
      <div class="cpk-f"><span>Adicionar rápido</span><div class="cpk-chips"><button data-cpk="turma">👥 Colocar a Labum (${TURMA.filter(p => p[1]).length})</button>${friends.slice(0, 30).map(nm => `<button data-cpk-fr="${esc(nm)}" ${tem.has(nk(nm)) ? "disabled" : ""}>+ ${esc(nm)}</button>`).join("")}</div></div>` : ""}
      ${st === 4 ? resumoF(f, fr0) : ""}
      ${st === 3 && isBR(f) ? `<div class="cpk-f"><span>Como a nota funciona</span><ul class="wr-cf"><li>Vai de 3 a 10. <b>6,8 é uma partida comum do grupo</b> naquele formato: squad, trio e duo são medidos em separado e todos contam na tabela.</li><li>O que mais pesa são os abates e o dano real. Depois vêm mortes, assistências, ajuda ao time (levantar e ressurgir), derrubados e cura.</li><li>Ninguém tem função definida, então cada um pode ir bem do seu jeito.</li><li>Booyah soma um pouco. Os pesos podem ser mudados depois, em Ajustes.</li></ul></div>` : st === 3 && isAc(f) ? `<div class="cpk-f"><span>Como a nota funciona</span><ul class="wr-cf"><li>Cada pessoa é comparada com o <b>comum da função</b> que jogou. 6,8 é uma partida comum em qualquer função.</li><li>No Suporte quase tudo é assistência; no Dragão, dano; na Selva, participação; no Barão, dano e não morrer.</li><li>Dano, abates e assistências entram como <b>parte do time</b>, então partida longa não infla ninguém.</li><li>Dano sofrido e cura contam um pouco para quem segura a linha de frente ou protege o time.</li><li>Os pesos de cada função podem ser mudados depois, em Ajustes.</li></ul></div>` : ""}
      ${st === 3 && !isAc(f) ? `      ${f.fmt === "pontos" ? `${`<label class="cpk-f"><span>Qual jogo ou disputa? (opcional)</span><input id="cpk-game" maxlength="40" value="${esc(f.game)}" placeholder="Fortnite, Valorant, Mario Kart, pesca, leitura…"></label>`}<div class="cpk-f"><span>Comece por um modelo (depois mude o que quiser)</span><div class="cpk-chips">${Object.keys(PRE).map(k => `<button data-cpk-pre="${k}" aria-pressed="${f.pre === k}">${PRE[k][0]}</button>`).join("")}</div></div>${rulesHTML(f)}
      <label class="cpk-f cpk-short"><span>Quantas rodadas já criar (dá para adicionar depois)</span><input type="number" id="cpk-nq" min="1" max="60" value="${f.nq}"></label>` : ""}
      ${f.fmt === "liga" || f.fmt === "grupos" ? ptsHTML(f.pts, f.empate, f.sg) : ""}
      ${f.fmt === "pontos" ? "" : `<div class="cpk-opts">
        ${f.fmt !== "mata" ? `<label class="ck"><input type="checkbox" id="cpk-ida" ${f.ida ? "checked" : ""}> Ida e volta</label><label class="ck"><input type="checkbox" id="cpk-emp" ${f.empate ? "checked" : ""}> Vale empate</label>` : ""}
        ${f.fmt !== "liga" && !(f.fmt === "mata" && unicos(f) < 4) ? `<label class="ck"><input type="checkbox" id="cpk-3" ${f.terceiro ? "checked" : ""}> Disputa de 3º lugar</label>` : ""}
        ${f.fmt === "grupos" ? `<label>Grupos <select id="cpk-ng"><option value="0">Automático (${ngDe(unicos(f), 0)})</option>${ngOp(unicos(f)).map(g => `<option value="${g}" ${f.ng === g ? "selected" : ""}>${g} grupos</option>`).join("")}</select></label>` : ""}
        <label class="ck"><input type="checkbox" id="cpk-shuf" ${f.shuffle ? "checked" : ""}> Sortear a ordem${f.fmt !== "liga" ? " (senão, a ordem da lista vira cabeça de chave)" : ""}</label>
      </div>`}
      ` : ""}
      <div class="cpk-nav">${st > 1 ? `<button class="btn ghost" data-cpk-st="${st - 1}">Voltar</button>` : ""}${st < 4 ? `<button class="btn cpk-go" data-cpk-st="${st + 1}">Continuar</button>` : `<button class="btn cpk-go" data-cpk="create">${isAc(f) ? "Criar" : "🏆 Criar campeonato"}</button>`}</div></div>`;
  }
  /* último passo: tudo na tela antes de criar */
  function resumoF(f, amigos) {
    const z = plano(f), ac = isAc(f), pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, N = nomesDe(f).filter((x, i, a) => a.findIndex(y => nk(y) === nk(x)) === i), lin = (st, t, v) => `<div class="cpk-rsl"><div><span>${t}</span><b>${v}</b></div><button class="btn ghost sm" data-cpk-st="${st}" aria-label="Mudar ${t.toLowerCase()}">Mudar</button></div>`;
    const num = ac ? [] : f.fmt === "pontos" ? [[f.nq, f.nq === 1 ? "rodada para começar" : "rodadas para começar"]] : [[z.jogos, z.jogos === 1 ? "jogo" : "jogos"], ...(z.rod ? [[z.rod, f.fmt === "grupos" ? "rodadas nos grupos" : "rodadas"]] : []), ...(z.g ? [[z.g.length, "grupos"]] : []), ...(f.fmt === "mata" ? [[z.fases.length, z.fases.length === 1 ? "fase" : "fases"]] : [])];
    const det = f.fmt === "grupos" ? `Grupos de ${[...new Set(z.g)].join(" e ")}: ${pl(z.jg, "jogo", "jogos")} nos grupos e ${z.jm} no mata-mata (${z.fases.join(", ").toLowerCase()}).` : f.fmt === "mata" ? `${z.fases.join(", ")}.${z.folga ? ` ${pl(z.folga, "participante passa", "participantes passam")} direto na primeira fase.` : ""}` : "";
    const regra = ac ? "Nota de 3 a 10" : f.fmt === "pontos" ? [...f.rules.filter(r => r.v).map(r => `${esc(r.n)} ${nf(r.v)}`), ...(!f.dia && f.pos.length ? [`1º lugar ${nf(f.pos[0])}`] : [])].join(", ") : f.fmt === "mata" ? "Perdeu, sai. Empate vai para o desempate" : `Vitória ${nf(f.pts[0])}, ${f.empate ? `empate ${nf(f.pts[1])}, ` : ""}derrota ${nf(f.pts[2])}`;
    const ext = [f.ida && f.fmt !== "mata" && f.fmt !== "pontos" && !ac && "ida e volta", !f.empate && (f.fmt === "liga" || f.fmt === "grupos") && "sem empate", f.terceiro && (f.fmt === "grupos" || f.fmt === "mata" && z.n > 3) && "disputa de 3º lugar", !ac && f.fmt !== "pontos" && (f.shuffle ? "ordem sorteada" : "ordem da lista")].filter(Boolean).join(", ");
    return `<div class="cpk-rs"><div class="cpk-rsh"><span class="cpk-ie">${ac ? FMT[f.fmt][0] : f.e}</span><div><h4>${esc(f.name.trim() || "Sem nome (o site dá um)")}</h4><small>${FMT[f.fmt][1]}</small></div></div>
      ${num.length ? `<div class="cpk-rsn">${num.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join("")}</div>` : ""}${det ? `<p class="muted cpk-leg">${det}</p>` : ""}
      ${z.jogos > 120 ? `<p class="cpk-warn">São ${z.jogos} jogos para lançar. ${f.ida ? "Tirar a ida e volta corta pela metade." : f.fmt === "grupos" && ngOp(z.n).some(g => g > z.g.length) ? "Com mais grupos, esse número cai bastante." : "O mata-mata ou os grupos têm bem menos."}</p>` : ""}
      ${lin(2, "Participantes", `${N.length}: ${esc(N.slice(0, 8).join(", "))}${N.length > 8 ? ` e mais ${N.length - 8}` : ""}`)}${lin(3, ac ? "A nota" : f.fmt === "mata" ? "Regra" : "Pontuação", regra)}${ext ? lin(3, "Opções", ext.replace(/^./, x => x.toUpperCase())) : ""}</div>
      <div class="cpk-f"><span>Moderadores (opcional)</span>${amigos.length ? `<div class="cpk-chips">${amigos.slice(0, 40).map(id => `<button data-cpk-fm="${id}" aria-pressed="${(f.mods || []).includes(id)}">${esc(pName(pOf(id)))}</button>`).join("")}</div>` : ""}<small class="muted">${amigos.length ? "Quem você marcar pode lançar resultados e mandar prints. Dá para mudar depois." : "Adicione amigos no site para poder escolher."}</small></div>
      ${temFt(f) ? `<label class="ck cpk-pbk"><input type="checkbox" id="cpk-pub" ${f.pub ? "checked" : ""}><span><b>Criar link público</b><small class="muted">Quem tiver o link vê a tabela sem precisar de conta.</small></span></label>` : ""}`;
  }
  const ptsHTML = (p, emp, sg) => `<div class="cpk-f"><span>Quanto vale cada resultado</span><div class="cpk-pts">${[["Vitória", 0], ["Empate", 1], ["Derrota", 2]].filter(x => emp || x[1] !== 1).map(([n, i]) => `<label>${n}<input class="cpk-n" inputmode="text" data-cpk-pt="${i}" value="${nf(p[i] || 0)}"></label>`).join("")}</div></div>
    <div class="cpk-f"><span>Na tabela, mostrar</span><div class="cpk-chips"><button data-cpk-sg="" aria-pressed="${sg !== "kd"}">⚖️ Saldo</button><button data-cpk-sg="kd" aria-pressed="${sg === "kd"}">💀 KD</button></div><small class="muted">${sg === "kd" ? "Lance no placar as kills de cada lado (ex.: 15 × 9). As kills de um são as mortes do outro." : "Saldo é o que fez menos o que levou. Para jogo de tiro (x1, 4x4), use KD."}</small></div>`;
  /* editor da pontuação (serve para criar e para mudar depois) */
  function rulesHTML(o) {
    const B = balOf({ cfg: o }) || (o.bal && o.bal.a === o.bal.b ? o.bal : null), sel = v => o.rules.map(r => `<option value="${r.id}" ${r.id === v ? "selected" : ""}>${esc(r.n)}</option>`).join("");
    return `<div class="cpk-rules"><div class="cpk-f"><span>Cada rodada é</span><div class="cpk-chips"><button data-cpk-dia="0" aria-pressed="${!o.dia}">🎮 Uma partida</button><button data-cpk-dia="1" aria-pressed="${!!o.dia}">📅 Um dia inteiro (várias partidas)</button></div><small class="muted">${o.dia ? "Cada rodada é identificada pela data. Você lança o total da pessoa no dia (ex.: 23 kills e 2 vitórias)." : "Você lança cada partida separada, com a colocação de cada um."}</small></div>
      <label class="cpk-f cpk-short"><span>${o.dia ? "Modalidade (ex.: X4)" : "Nome da rodada"}</span><input data-cpk-unit maxlength="14" value="${esc(o.unit)}" placeholder="Dia, Partida, Prova…"></label>
      <div class="cpk-f"><span>O que vale ponto</span>${o.rules.map(r => `<div class="cpk-rule"><input data-cpk-rn="${r.id}" maxlength="24" value="${esc(r.n)}" aria-label="Nome do critério"><i>vale</i><input class="cpk-n" data-cpk-rv="${r.id}" inputmode="text" value="${nf(r.v)}" aria-label="Pontos"><i>pts cada</i><button class="iconbtn" data-cpk-rdel="${r.id}" aria-label="Tirar critério" title="Tirar">✖</button></div>`).join("")}
        ${o.rules.length < 12 ? `<button class="btn ghost sm" data-cpk-radd>➕ Outro critério</button>` : ""}<small class="muted">Se o nome do critério for uma estatística do print (assistências, dano, dano real, derrubados, cura, levantados, MVP), ele é preenchido sozinho. Pode ser negativo (penalidade) e quebrado (0,5). Critério que vale 0 só aparece na tabela, não dá ponto.</small></div>
      <div class="cpk-f"><span>KD ou saldo na tabela</span><div class="cpk-chips"><button data-cpk-bal="" aria-pressed="${!B}">Nenhum</button>${Object.keys(BAL).map(k => `<button data-cpk-bal="${k}" aria-pressed="${!!B && B.t === k}">${BAL[k][0]}</button>`).join("")}</div>
        ${B ? `<div class="cpk-bal"><select data-cpk-bs="a" aria-label="Critério feito">${sel(B.a)}</select><i>${B.t === "kd" ? "÷" : "−"}</i><select data-cpk-bs="b" aria-label="Critério sofrido">${sel(B.b)}</select></div>` : ""}<small class="muted">${B ? `Não muda os pontos. ${B.a === B.b ? "Escolha dois critérios diferentes." : "Serve para comparar e para desempatar."}` : "Kills ÷ mortes nos jogos de tiro, gols feitos − sofridos no futebol."}</small></div>
      ${o.dia ? "" : `<div class="cpk-f"><span>Pontos por colocação</span><div class="cpk-posg">${o.pos.map((p, i) => `<label>${i + 1}º<input class="cpk-n" data-cpk-pos="${i}" inputmode="text" value="${nf(p)}"></label>`).join("")}</div><div class="cpk-chips"><button data-cpk-padd="1">➕ Colocação</button>${o.pos.length ? `<button data-cpk-padd="-1">➖ Tirar última</button>` : ""}</div></div>`}</div>`;
  }
  const pj = (c, id) => { const m = S.meta[c.id]; return id === (user && user.id) ? "Você" : esc(pName(pOf(id))) };

  /* partidas disputadas no campeonato (ou no período): em cada rodada, as detalhadas ou o maior total lançado para alguém */
  const totJ = c => c.cfg.dia ? feitas(c).reduce((a, i) => { const q = c.quedas[i]; return a + Math.max((q.ps || []).length, ...c.teams.map(t => { const e = ent(c, q, t.id); return e && !e.na && e.n || 0 })) }, 0) : feitas(c).length;
  /* ---------- telas da pontuação personalizada ---------- */
  const ABR = { "% na cabeça": "% cab.", Pontos: "Pts", Partidas: "Part.", "Pontos por partida": "Pts/part.", Participante: "Jogador" };
  const barra = (c, dir) => `<div class="cpk-bar"><div class="cpk-view" role="group" aria-label="Como ver a tabela"><button data-cpk-tv="" aria-pressed="${!S.tv}">Geral</button><button data-cpk-tv="dias" aria-pressed="${S.tv === "dias"}">Por ${esc(uni(c))}</button><button data-cpk-tv="dest" aria-pressed="${S.tv === "dest"}">Destaques</button></div>${dir ? `<div class="cpk-dr">${dir}</div>` : ""}</div>`;
  function tabPHTML(c0) {
    const sp = perSel(c0), c = recorte(c0), C = colsTab(c); if (C.length > 5 && S.sort !== "p") { const i = C.findIndex(x => x.k === S.sort); if (i > 1) C.splice(1, 0, ...C.splice(i, 1)) } const T = tableP(c), rk = Object.fromEntries(T.map((x, i) => [x.id, i])), so = C.some(x => x.k === S.sort) ? S.sort : "p", asc = S.asc && so === S.sort, m50 = esc0("tab", c0).m, tj = totJ(c), T0 = S.per ? T.filter(x => x.j) : T, T1 = m50 ? T0.filter(x => x.j && jogos(c, x) * 2 >= tj) : T0, t = ordena(c, T1, so, asc), R = c.cfg.rules, B = balOf(c), P = posOf(c).length, D = S.ro || fechado(c0) ? 0 : diferencas(c0).filter(x => x.f).length, alt = so !== "p" || asc, nc = C.length - PADRAO.tab(c).length;
    const mv = alt || S.per ? {} : setas(c), nd = C.some(x => /^[tm]:/.test(x.k)) ? T.reduce((z, x) => [z[0] + detalhe(c, x.id).n, z[1] + (c.cfg.dia ? x.n : x.j)], [0, 0]) : [0, 0], falta = nd[1] > nd[0] ? ` <b>Atenção:</b> ${esc(C.filter(x => /^[tm]:/.test(x.k)).map(x => x.n.toLowerCase()).join(", "))} só contam partidas com os 3 prints; as lançadas só com o total ficam de fora.` : "";
    return `${D ? `<button class="cpk-alert" data-cpk-sub="dif">${D} ${D === 1 ? "número da tabela é diferente" : "números da tabela são diferentes"} dos prints. <u>Ver</u></button>` : ""}
      <section class="cpk-card cpk-tabc">${barra(c0, `${sp}<button class="cpk-fil" data-cpk-pick="tab" aria-expanded="${S.pick === "tab"}">${ico("filtro")} Filtros${nc > 0 ? ` <em>+${nc}</em>` : ""}</button>`)}
      ${S.pick === "tab" ? `<div class="cpk-pick"><fieldset><legend>Quem aparece</legend><label class="cpk-sw"><span><b>Só quem jogou 50% das partidas ou mais</b><small>Até agora são ${tj} partidas: precisa de ${Math.ceil(tj / 2)}. Pontos e posições não mudam.</small></span><input type="checkbox" role="switch" data-cpk-m50 ${m50 ? "checked" : ""}><i></i></label></fieldset></div>${painel(c, "tab", "p")}` : ""}
      ${m50 ? `<div class="cpk-ordf cpk-m50"><span>${t.length} de ${T0.length} jogadores: só quem jogou 50% ou mais (${Math.ceil(tj / 2)} de ${tj} partidas)</span><button data-cpk-m0>Mostrar todos</button></div>` : ""}
      <div class="cpk-scr"><table class="cpk-lb ${C.length > 5 ? "wide" : ""}" style="--c:${C.length}"><thead><tr><th class="r">#</th><th class="l">Jogador</th>${C.map(x => `<th aria-sort="${so === x.k ? (asc ? "ascending" : "descending") : "none"}"><button data-cpk-sort="${esc(x.k)}" title="Ordenar por ${esc(x.n.toLowerCase())}">${ABR[x.n] ? `<span class="fu">${esc(x.n)}</span><span class="ab">${ABR[x.n]}</span>` : `<span>${esc(x.n)}</span>`}${so === x.k ? ico(asc ? "cima" : "baixo") : ""}</button></th>`).join("")}<th class="z"><span class="cpk-sr">Informações</span></th></tr></thead><tbody>${t.map((x, i) => `<tr class="${!alt && x.ps < 4 && x.j ? "t" + x.ps : ""}"><td class="r"><span>${alt ? i + 1 : x.ps}</span></td><th class="l" scope="row"><button data-cpk-sub="info:${x.id}">${av(c, x.id)}<span>${esc(tn(c, x.id))}${seta(mv[x.id])}</span></button></th>${C.map(y => `<td class="${so === y.k ? "on" : ""}">${y.k === "p" ? `<b>${y.f(x)}</b>${penNum(c, x)}` : y.k === "pen" ? penNum(c, x) || "–" : y.k === "t:nt" && y.v(x) != null ? chipN(y.v(x), "t:" + x.id) : y.f(x) === "" ? "–" : y.f(x)}</td>`).join("")}<td class="z"><button data-cpk-sub="info:${x.id}" aria-label="Informações de ${esc(tn(c, x.id))}" title="Informações">${ico("info")}</button></td></tr>`).join("")}</tbody></table></div>
      ${alt ? `<div class="cpk-ordf"><span>Ordenado por ${esc(C.find(x => x.k === so).n.toLowerCase())}, ${asc ? "do menor para o maior" : "do maior para o menor"}</span><button data-cpk-sort="p" data-cpk-rst>Voltar para pontos</button></div>` : ""}</section>
      <p class="muted cpk-leg">${[...(P ? [`1º lugar = ${nf(posOf(c)[0])} pts`] : []), ...R.filter(r => r.v).map(r => `${esc(r.n)} = ${nf(r.v)} ${Math.abs(r.v) === 1 ? "pt" : "pts"}`)].join(", ")}. Desempate: ${P ? "primeiros lugares, depois " : R.some(isWin) ? "vitórias, depois " : ""}${B ? BAL[B.t][1] + ", depois " : ""}${R[0] ? esc(R[0].n.toLowerCase()) : "nome"}. Toque no título de uma coluna para ordenar; toque de novo para inverter.${falta}</p>`;
  }
  function sheetHTML(c) {
    const O = ordQ(c).reverse(), ab = c.cfg.rules.map(r => [r, ({ k: "K", d: "M", w: "B", a: "A" })[statDe(c, r)]]), res = (e) => ab.map(([r, l]) => e.v && e.v[r.id] != null ? (l ? `${nf(e.v[r.id])}${l}` : `${nf(e.v[r.id])} ${esc(r.n.toLowerCase())}`) : "").filter(Boolean).join(" · ");
    return `<section class="cpk-card cpk-tabc">${barra(c, "")}<div class="cpk-scr"><table class="cpk-lb wide dias" style="--c:${O.length + 1}"><thead><tr><th class="r">#</th><th class="l">Jogador</th>${O.map(i => { const q = c.quedas[i], d = qDia(c, q); return `<th><button data-cpk-sub="rodada:${q.id}" title="Ver o resumo"><span>${esc(qName(c, i))}${d ? `<small>${diaSem(d)}</small>` : ""}</span></button></th>` }).join("")}${hasPen(c) ? "<th>Punição</th>" : ""}<th>Total</th></tr></thead><tbody>${tableP(c).map((x, n) => `<tr class="${x.ps < 4 && x.j ? "t" + x.ps : ""}"><td class="r"><span>${x.ps}</span></td><th class="l" scope="row"><button data-cpk-sub="info:${x.id}">${av(c, x.id)}<span>${esc(tn(c, x.id))}</span></button></th>${O.map(i => { const e = ent(c, c.quedas[i], x.id); return `<td>${e && e.na ? `<span class="muted">N/A</span>` : has(e) ? `<b>${nf(pts(c, e))}</b><small class="q">${res(e)}</small>` : `<span class="muted">–</span>`}</td>` }).join("")}${hasPen(c) ? `<td class="cpk-neg">${penNum(c, x)}</td>` : ""}<td class="on"><b>${nf(x.p)}</b></td></tr>`).join("")}</tbody></table></div></section>${ab.some(x => x[1]) ? `<p class="muted cpk-leg">${ab.filter(x => x[1]).map(([r, l]) => `${l} = ${esc(r.n.toLowerCase())}`).join(" · ")}. O número grande é a pontuação da ${esc(uni(c))}. Toque na data para ver o resumo; a mais recente vem primeiro.</p>` : ""}`;
  }
  /* rodada = data */
  function rodadaHTML(c, q) {
    const d = qDia(c, q), J = c.teams.filter(t => has(ent(c, q, t.id))), n = Math.max(0, ...J.map(t => ent(c, q, t.id).n || 0));
    return `<div class="cpk-rdh"><div><b>${d ? `Rodada de ${diaSem(d)}, ${dm(d)}` : `Rodada ${esc(qName(c, c.quedas.indexOf(q)).toLowerCase())}`}</b><small>${J.length ? `${n ? `${n} ${n === 1 ? "partida" : "partidas"} · ` : ""}${J.length} jogadores` : "Nada lançado ainda"}</small></div><label><span>Data</span><input type="date" data-cpk-qd="${q.id}" value="${d}"></label></div>`;
  }
  function semDataHTML(c) {
    const L = c.cfg.dia ? c.quedas.map((q, i) => [q, i]).filter(([q]) => !qDia(c, q) && qDone(q)) : []; if (!L.length) return ""; const K = killR(c);
    return `<section class="cpk-card cpk-sd"><h5>${L.length === 1 ? "Uma rodada está sem data" : `${L.length} rodadas estão sem data`}</h5><p class="muted cpk-leg">Coloque o dia de cada uma. Assim os prints entram sozinhos na rodada certa. Os pontos não mudam.</p>${L.map(([q, i]) => { const J = c.teams.map(t => ent(c, q, t.id)).filter(has), n = Math.max(0, ...J.map(e => e.n || 0)), k = K ? J.reduce((a, e) => a + (e.v && e.v[K.id] || 0), 0) : 0; return `<label><span><b>${i + 1}ª lançada${apel(c, q) ? ` (${esc(apel(c, q))})` : ""}</b><small>${[n && `${n} ${n === 1 ? "partida" : "partidas"}`, `${J.length} jogadores`, k && `${nf(k)} kills no total`].filter(Boolean).join(" · ")}</small></span><input type="date" data-cpk-qd="${q.id}" aria-label="Data da ${i + 1}ª rodada lançada"></label>` }).join("")}</section>`;
  }
  const curQ = c => { let q = c.quedas.find(x => x.id === S.q); if (!q) { q = c.cfg.dia ? c.quedas[ordQ(c).pop()] : c.quedas.find(x => !qDone(x)) || c.quedas[c.quedas.length - 1]; S.q = q ? q.id : "" } return q };
  const addHTML = () => `<form class="cpk-add" data-cpk-add><b>➕ Entrou gente nova?</b><input name="n" maxlength="40" placeholder="Nome" required autocomplete="off"><input name="k" maxlength="120" placeholder="Nick no jogo (opcional)" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="btn sm">Adicionar</button></form>`;
  /* entra no meio do campeonato: na pontuação começa do zero; nos pontos corridos ganha jogos contra todos, em rodadas novas no fim */
  function addTeam(c, n, al) {
    if (c.teams.length >= (c.fmt === "liga" ? 24 : 64)) { toast("Chegou no limite de participantes."); return false }
    if (c.teams.some(t => nk(t.n) === nk(n))) { toast("Já tem alguém com esse nome."); return false }
    const t = { id: uid(), n };
    if (c.fmt === "liga") { let rd = Math.max(-1, ...c.matches.map(m => m.r)); const go = f => c.teams.forEach((o, i) => { const h = (i % 2 === 0) !== f; c.matches.push({ id: uid(), st: "liga", r: ++rd, a: h ? t.id : o.id, b: h ? o.id : t.id, sa: null, sb: null }) }); go(false); if (c.cfg.ida) go(true) }
    c.teams.push(t); if (al.length) setNicks(c, t, al); touch(c); return true;
  }
  const trava = c => `<section class="cpk-card cpk-lock">${ico("cadeado")}<div><h5>Campeonato encerrado</h5><p class="muted">${esc(chT(c))}: ${esc(chN(c) || "–")}. Para lançar partidas, punir ou mudar a pontuação, reabra o campeonato.</p></div><button class="btn sm" data-cpk="fim">Reabrir</button></section>`;
  function launchHTML(c) {
    if (fechado(c)) return trava(c);
    const q = curQ(c), i = c.quedas.indexOf(q), P = posOf(c).length, F = isFF(c), pq = q && q.ps || [];
    const chips = `<div class="cpk-rds">${(c.cfg.dia ? ordQ(c).reverse() : c.quedas.map((_, k) => k)).map(k => { const x = c.quedas[k]; return `<button data-cpk-q="${x.id}" aria-pressed="${x === q}" class="${qDone(x) ? "ok" : ""}">${esc(qName(c, k))}</button>` }).join("")}<button class="add" data-cpk="qadd">${ico("mais")} ${esc(qNew(c))}</button></div>`;
    if (!q) return chips; const cnt = {}; if (P && !F) Object.values(q.r).forEach(e => { if (e.pos && !e.na) cnt[e.pos] = (cnt[e.pos] || 0) + 1 });
    const G = !!c.cfg.dia, cols = `minmax(66px,1fr) ${P ? "minmax(44px,60px) " : ""}${G ? "minmax(46px,66px) " : ""}${c.cfg.rules.map(() => "minmax(46px,76px)").join(" ")} minmax(40px,52px) minmax(42px,56px)`;
    const nome = c.cfg.dia ? rodadaHTML(c, q) : `<label class="cpk-qn"><span class="muted">Nome ou data (opcional)</span><input data-cpk-qn maxlength="18" value="${esc(q.n || "")}" placeholder="${esc(`${i + 1}${fem(c) ? "ª" : "º"} ${c.cfg.unit}`)}"></label>`, grid = `<div class="cpk-tw"><div class="cpk-lg" style="grid-template-columns:${cols}"><span class="h l">Participante</span>${P ? `<span class="h">Coloc.</span>` : ""}${G ? `<span class="h">Partidas</span>` : ""}${c.cfg.rules.map(r => `<span class="h">${esc(r.n)}</span>`).join("")}<span class="h">N/A</span><span class="h">Pontos</span>
      ${c.teams.map(t => { const e = q.r[t.id] || {}, na = !!e.na, d = na ? "disabled" : ""; return `<span class="l cpk-t ${na ? "off" : ""}">${esc(t.n)}</span>${P ? `<input class="cpk-n ${cnt[e.pos] > 1 ? "dup" : ""}" data-cpk-en="${t.id}:pos" inputmode="numeric" value="${e.pos ?? ""}" ${d} aria-label="Colocação de ${esc(t.n)}">` : ""}${G ? `<input class="cpk-n" data-cpk-en="${t.id}:n" inputmode="numeric" value="${e.n ?? ""}" ${d} aria-label="Partidas de ${esc(t.n)}">` : ""}${c.cfg.rules.map(r => `<input class="cpk-n" data-cpk-en="${t.id}:${r.id}" inputmode="decimal" value="${e.v && e.v[r.id] != null ? nf(e.v[r.id]) : ""}" ${d} aria-label="${esc(r.n)} de ${esc(t.n)}">`).join("")}<button class="cpk-na" data-cpk-na="${t.id}" aria-pressed="${na}" title="Não jogou">N/A</button><b data-cpk-pp="${t.id}">${(z => z && z.na ? "–" : has(z) ? nf(pts(c, z)) : "")(ent(c, q, t.id))}</b>` }).join("")}</div></div>
      ${Object.values(cnt).some(x => x > 1) ? `<p class="cpk-warn">⚠️ Tem mais de um participante na mesma colocação. Confira.</p>` : ""}
      <p class="muted cpk-leg">Digite só as quantidades, os pontos saem sozinhos. Marque N/A para quem não jogou.${balOf(c) ? ` O ${BAL[balOf(c).t][1]} só conta quando você preenche ${esc(c.cfg.rules.find(r => r.id === balOf(c).b).n.toLowerCase())}: se foi zero, digite 0.` : ""}${G ? ` Partidas não vale ponto: serve para a média de ${esc(avgN(c).toLowerCase())}. Dia sem partidas preenchidas não entra nela.` : ""}${pq.some(p => !p.in) ? " Aqui vai só o que não veio de print: a coluna Pontos já soma as partidas lançadas acima." : ""}</p>
      <div class="cpk-acts"><button class="btn ghost sm" data-cpk="qna">Quem ficou vazio = N/A</button></div>`, del = c.quedas.length > 1 ? `<button class="btn ghost sm cpk-del" data-cpk="qdel">${ico("lixo")} Apagar ${c.cfg.dia ? "rodada " : ""}${esc(qName(c, i))}</button>` : "";
    if (!F) return `${chips}${nome}${grid}${del}${acc("prints", "📸 Lançar com print", printsHTML(c), pend(c).length > 0 || !!(S.busy && S.busy.cid === c.id))}`;
    const m = pq.filter(p => !S.revs.some(r => r.edit === p.id));
    return `${semDataHTML(c)}${ffUpHTML(c)}<h4 class="cpk-h2">Rodadas</h4>${chips}${nome}
      ${m.length ? `<div class="cpk-ms">${m.map((p, k) => { const V = Object.entries(p.r), top = V.filter(x => x[1][SI.mvp] && ganhou(p, x[1][0]))[0]; return `<div class="cpk-pm"><div><b>${k + 1}ª partida · ${p.s[0]}×${p.s[1]}</b><small class="muted">${[p.at && hora(p.at), `${V.length} jogadores`, top && `MVP: ${esc(tn(c, top[0]))}`, p.in && "só detalhes (já estava na tabela)"].filter(Boolean).join(" · ")}</small></div><button class="btn ghost sm" data-cpk-ped="${p.id}">✏️ Corrigir</button><button class="iconbtn" data-cpk-pmd="${p.id}" aria-label="Apagar partida" title="Apagar partida">🗑️</button></div>` }).join("")}</div>` : `<p class="muted cpk-leg">Nenhuma partida detalhada nesta ${esc(uni(c))}.</p>`}
      <div class="cpk-acts"><button class="btn ghost sm" data-cpk="pman">${ico("lapis")} Lançar partida à mão</button>${del}</div>
      ${acc("total", `Total da ${esc(uni(c))} à mão (só o resumo)`, grid)}${(c.prints || []).length ? acc("arm", `Prints guardados (${c.prints.length})`, armHTML(c)) : ""}`;
  }
  /* seção que abre e fecha. As de Ajustes viram quadrados e abrem uma por vez */
  const AJ = ["gente", "regras", "equipe", "pub", "hist", "camp"];
  function acc(k, t, body, force) { const o = force || !!S.open[k]; return `<section class="cpk-acc"><button data-cpk-acc="${k}" aria-expanded="${o}">${t}<i>${o ? "▴" : "▾"}</i></button>${o ? `<div>${body}</div>` : ""}</section>` }
  function ffUpHTML(c) {
    const busy = S.busy && S.busy.cid === c.id, so = (telasDe[c.id] || []), np = (c.prints || []).filter(p => p.st === "novo" && !S.revs.some(r => r.pids && r.pids.includes(p.id)));
    return `${pend(c).map(r => r.mode === "ff" ? revFF(c, r) : revHTML(c, r)).join("")}<div class="cpk-form"><p class="muted cpk-leg"><b>3 prints por partida:</b> o placar geral, “Minha Equipe” e “Equipe oponente”. Pode mandar várias partidas juntas e em qualquer ordem: o site separa sozinho.</p>
      <label class="btn cpk-up ${busy ? "off" : ""}">${busy ? `<span class="hub-spin"></span> <span data-cpk-busy>${esc(S.busy.t)}</span>` : "📤 Enviar prints"}<input type="file" accept="image/*" multiple data-cpk-file ${busy ? "disabled" : ""} hidden></label>
      <label class="ck"><input type="checkbox" data-cpk-auto ${c.cfg.auto !== false ? "checked" : ""}> Lançar sozinho quando tudo bater (se houver dúvida, você confere)</label>
      ${!busy && np.length ? `<p class="cpk-warn">⚠️ ${so.length ? `Partida incompleta: ${so.map(t => ({ placar: "chegou o placar geral", minha: "chegou “Minha Equipe”", oponente: "chegou “Equipe oponente”" }[((t.a || t.b) || {}).tipo] || "há um print que não é da tela de resultado")).join(", ")}. Mande o que falta.` : `${np.length} ${np.length === 1 ? "print ainda não foi lido" : "prints ainda não foram lidos"}.`}</p><div class="cpk-acts"><button class="btn ghost sm" data-cpk="ler">Ler prints pendentes</button><button class="btn ghost sm cpk-del" data-cpk="limpa">Apagar pendentes</button></div>${S.diag ? `<small class="muted">Detalhe técnico: ${esc(S.diag)}</small>` : ""}` : ""}
      <small class="muted">Os prints passam pela IA do Google para serem lidos. Até 30 por vez (10 partidas).</small></div>`;
  }
  function rulesTab(c) {
    if (fechado(c)) return trava(c);
    return `<div class="cpk-form">${c.fmt === "pontos" ? `<p class="muted cpk-leg">Mudou um valor aqui? A tabela inteira é recalculada na hora.</p>${rulesHTML(c.cfg)}<label class="cpk-f cpk-short"><span>Mínimo de partidas nos rankings de média</span><input class="cpk-n" type="number" min="1" max="99" data-cpk-min value="${c.cfg.min ?? ""}" placeholder="Automático (${minimo(c)})"><small class="muted">Vale para os líderes, os prêmios e a roda de desempenho. Vazio = um terço de quem mais jogou. Não muda a tabela.</small></label><div class="cpk-f"><span>Prints deste campeonato</span><div class="cpk-chips"><button data-cpk-ffm="1" aria-pressed="${isFF(c)}">🔥 Free Fire 4x4 (3 por partida)</button><button data-cpk-ffm="0" aria-pressed="${!isFF(c)}">Outro jogo</button></div></div>` : ptsHTML(c.cfg.pts, c.cfg.empate, c.cfg.sg)}</div>`;
  }
  /* conta do site ligada ao participante (t.u): é o que faz o campeonato aparecer em "Meus jogos" da pessoa */
  const contaNm = id => user && id === user.id ? "Você" : pName(pOf(id)) || "Conta ligada", contas = () => { const A = typeof frAccepted === "function" && fr.rows ? frAccepted().map(other) : []; return [user && user.id, ...A].filter(Boolean) };
  function contaHTML(c, t) { if (!user) return ""; const L = contas(); if (t.u && !L.includes(t.u)) L.push(t.u); return `<label><span>Conta no site</span><select data-cpk-ct="${t.id}"><option value="">Sem conta ligada</option>${L.map(id => `<option value="${id}" ${t.u === id ? "selected" : ""}>${id === user.id ? `Eu (${esc(pName(pOf(id)) || "minha conta")})` : esc(pName(pOf(id)) || "Conta ligada")}</option>`).join("")}</select></label><small class="muted">A pessoa passa a ver este campeonato em Meus jogos e recebe um aviso.</small>` }
  /* participantes sem conta que têm o mesmo nome (ou nick) de um amigo */
  function contaIguais(c) { if (!user) return []; const U = new Set(c.teams.map(t => t.u).filter(Boolean)), L = contas().filter(id => !U.has(id)).map(id => { const p = pOf(id) || {}; return [id, [p.nickname, p.username].map(nk).filter(x => x.length > 2)] }), o = []; c.teams.forEach(t => { if (t.u) return; const N = [t.n, ...(t.al || [])].map(nk), x = L.filter(([id, K]) => K.some(k => N.includes(k))); if (x.length === 1 && !o.some(y => y[1] === x[0][0])) o.push([t.id, x[0][0]]) }); return o }
  async function ligaConta(c, P) {   // P: [[participante, conta ou ""]]
    const outro = P.some(([, u]) => u && u !== user.id); if (outro && !S.meta[c.id]) { try { await subir(c) } catch (e) { render(); return toast(/limite/.test(e.message || "") ? "Chegou no limite de campeonatos compartilhados." : "Não consegui ligar agora. Confira a internet e tente de novo.") } }
    P.forEach(([id, u]) => { if (u) c.teams.forEach(t => { if (t.u === u) delete t.u }); const t = c.teams.find(x => x.id === id); if (!t) return; if (u) t.u = u; else delete t.u }); touch(c); render(); const n = P.filter(x => x[1]).length; toast(!n ? "Conta desligada." : n > 1 ? `${n} contas ligadas.` : "Conta ligada.")
  }
  function peopleHTML(c) {
    const pts = c.fmt !== "mata" && !fechado(c), out = c.ko && c.ko.out || [], pen = c.pen || [];
    const lin = t => {
      const o = out.includes(t.id), pn = penOf(c, t.id), na = advDe(c, t.id).length, on = S.pe === t.id, L = (t.al || []).join(", ");
      return `<div class="cpk-pp ${o ? "off" : ""}"><button class="cpk-ppb" data-cpk-pe="${t.id}" aria-expanded="${on}">${av(c, t.id)}<span><b>${esc(t.n)}</b><small>${o ? "Fora da disputa" : L ? esc(L) : "Sem nick próprio"}</small>${t.u ? `<small class="cpk-cta">${ico("elo")} ${esc(contaNm(t.u))}</small>` : ""}</span><em>${[pn ? `−${nf(pn)} pts` : "", na ? `${na} ${na === 1 ? "advertência" : "advertências"}` : ""].filter(Boolean).join("<br>")}</em>${ico("seta")}</button>
        ${on ? `<div class="cpk-ppe"><label><span>Nome na tabela</span><input data-cpk-tn="${t.id}" maxlength="40" value="${esc(t.n)}"></label><label><span>Nick no jogo</span><input data-cpk-nick="${t.id}" maxlength="300" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(L)}" placeholder="igual ao nome"></label><small class="muted">É pelo nick que o print acha a pessoa. Mais de um? Separe por vírgula.</small>${contaHTML(c, t)}
          <div class="cpk-ppa">${temFt(c) ? `<button class="btn ghost sm" data-cpk-ft="${t.id}">${ico("lapis")} ${fotoDe(c, t.id) ? "Mudar foto" : "Adicionar foto"}</button>` : ""}${pts ? `<button class="btn ghost sm" data-cpk-pun="${t.id}">${ico("alerta")} Punir ou advertir</button>` : ""}${pen.some(p => p.t === t.id) ? `<button class="btn ghost sm" data-cpk-pn="${t.id}">${ico("livro")} Ver histórico</button>` : ""}</div>
          ${o ? `<button class="btn ghost sm" data-cpk-back="${t.id}">Voltar à disputa</button>` : fechado(c) ? "" : `<button class="cpk-ln cpk-rmv" data-cpk-tdel="${t.id}">Remover do campeonato</button>`}</div>` : ""}</div>`;
    };
    return `<div class="cpk-form"><p class="muted cpk-leg">Toque em um jogador para mudar nome, nick e foto${isAc(c) ? "" : ", ou para punir"}. Ligando a conta do site, o campeonato aparece em Meus jogos da pessoa.</p>${(I => I.length ? `<div class="cpk-alert cpk-ctl"><span>${I.length === 1 ? `${esc(tn(c, I[0][0]))} tem o mesmo nome de uma conta do site.` : `${I.length} participantes têm o mesmo nome de contas do site.`}</span><button class="btn sm" data-cpk="contas">${I.length === 1 ? "Ligar" : `Ligar as ${I.length}`}</button></div>` : "")(contaIguais(c))}<div class="cpk-ppl">${c.teams.map(lin).join("")}</div>
      ${temFt(c) || c.fmt === "liga" ? addHTML() + (c.fmt === "liga" ? `<small class="muted">Quem entra agora ganha jogos contra todos, em rodadas novas no fim da tabela.</small>` : "") : `<small class="muted">Com grupos ou chave já sorteados, não dá para encaixar gente nova.</small>`}
      ${(c.saiu || []).length ? `<div class="cpk-f"><span>Saíram da tabela</span>${c.saiu.map(t => `<div class="cpk-rule"><b>${esc(t.n)}<small class="muted">Os números continuam nas partidas</small></b><button class="btn ghost sm" data-cpk-traz="${t.id}">Trazer de volta</button></div>`).join("")}</div>` : ""}
      ${pts ? `<label class="cpk-f cpk-short"><span>Avisar o moderador quando alguém chegar a</span><select data-cpk-adl>${[0, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === advLim(c) ? "selected" : ""}>${n ? `${n} advertências` : "Não avisar"}</option>`).join("")}</select><small class="muted">O site só avisa. Quem decide punir é você.</small></label>` : ""}
      ${pen.length ? `<button class="btn ghost sm" data-cpk-pver>${ico("alerta")} Ver ${pen.length === 1 ? `a ${penNm(pen[0]).toLowerCase()}` : pen.some(p => p.adv) ? "punições e advertências" : `as ${pen.length} punições`}</button>` : ""}</div>`;
  }
  /* tira alguém: antes do mata-mata os jogos dele somem; no mata-mata quem ia enfrentar passa por W.O. */
  async function removeTeam(c, id) {
    const n = tn(c, id), left = isAc(c) ? 1 : c.fmt === "pontos" ? 2 : 3;
    if (c.ko) {
      if (!c.ko.rounds.flat().some(m => m.a === id || m.b === id)) { toast(`${n} já não está mais na disputa.`); return }
      if (!(await PERG(`Tirar ${n}? Quem ia jogar contra passa por W.O. Os jogos já feitos continuam valendo.`))) return;
      c.ko.out = (c.ko.out || []).concat(id); koSync(c.ko);
    } else {
      const g = c.groups && Object.values(c.groups).find(x => x.includes(id));
      if (c.teams.length <= left - (c.fmt === "liga" ? 1 : 0) || (g && g.length <= 2)) { toast("Não dá para tirar mais ninguém: ficaria gente de menos."); return }
      if (temFt(c)) {
        if (!(await PERG(`Tirar ${n} da tabela? Os números dele continuam guardados nas partidas, então a nota dos outros não muda. Você pode trazer de volta depois.`))) return;
        c.saiu = (c.saiu || []).concat(c.teams.find(t => t.id === id)); c.teams = c.teams.filter(t => t.id !== id); touch(c); render(); toast(`${n} saiu da tabela.`); return;
      }
      if (!(await PERG(`Tirar ${n} do campeonato? Os jogos dele somem.`))) return;
      c.teams = c.teams.filter(t => t.id !== id); c.pen = (c.pen || []).filter(p => p.t !== id); if (c.quedas) c.quedas.forEach(q => { delete q.r[id]; (q.ps || []).forEach(p => { delete p.r[id] }) }); c.matches = (c.matches || []).filter(m => m.a !== id && m.b !== id);
      if (g) { g.splice(g.indexOf(id), 1); groupsToKo(c) }
      S.revs.forEach(r => (r.rows || r.m.rows).forEach(x => { ["t", "a", "b"].forEach(k => { if (x[k] === id) x[k] = "" }) }));
    }
    touch(c); render(); toast(`${n} saiu do campeonato.`);
  }

  /* ---------- foto da tabela ---------- */
  function photoData(c) {
    if (isAc(c)) return MOD(c).foto(c);
    const pn = hasPen(c), neg = x => x.pn ? "−" + nf(x.pn) : "";
    if (c.fmt === "pontos" && S.tv === "dias") return [{ head: ["#", "Participante", ...ordQ(c).map(i => qName(c, i)), ...(pn ? ["Punição"] : []), "Total"], rows: tableP(c).map(x => [x.ps, tn(c, x.id), ...ordQ(c).map(i => { const e = ent(c, c.quedas[i], x.id); return e && e.na ? "N/A" : has(e) ? nf(pts(c, e)) : "–" }), ...(pn ? [neg(x)] : []), nf(x.p)]), big: -1, ids: tableP(c).map(x => x.id) }];
    if (c.fmt === "pontos") { const o = esc0("foto", c), C = colsDe(c).filter(x => o.c.includes(x.k)), b = C.findIndex(x => x.k === o.o), m5 = esc0("tab", c).m && totJ(c), RR = ordena(c, tableP(c).filter(x => !m5 || x.j && jogos(c, x) * 2 >= m5), o.o); return [{ head: ["#", "Participante", ...C.map(x => x.n)], ids: RR.map(x => x.id), rows: RR.map((x, i) => [o.o === "p" ? x.ps : i + 1, tn(c, x.id), ...C.map(y => y.f(x))]), big: b < 0 ? -2 : b + 2 }] }
    const T = (t, ms, ids) => ({ title: t, head: ["#", "Participante", "P", "J", "V", ...(c.cfg.empate ? ["E"] : []), "D", isKd(c) ? "KD" : "SG", ...(pn ? ["Pun."] : [])], rows: table(c, ms, ids).map((x, i) => [x.ps || i + 1, tn(c, x.id), nf(x.p), x.j, x.v, ...(c.cfg.empate ? [x.e] : []), x.d, sgT(c, x), ...(pn ? [neg(x)] : [])]), big: 2 });
    if (c.fmt === "liga") return [T("", c.matches, c.teams.map(t => t.id))];
    const out = c.fmt === "grupos" ? gLetters(c).map(l => T("Grupo " + l, c.matches.filter(m => m.st === "g" + l), groupIds(c, l))) : [];
    if (c.ko) { const R = c.ko.rounds, line = (m, f) => { const one = f && (m.a == null) !== (m.b == null), w = koWin(m, f), nm = x => x == null ? "a definir" : tn(c, x); return one ? null : ["", nm(m.a), m.wo ? (w === m.a ? "W.O." : "") : m.sa == null ? "" : m.sa + (m.pa != null && m.sa === m.sb ? ` (${m.pa})` : ""), "×", m.wo ? (w === m.b ? "W.O." : "") : m.sb == null ? "" : m.sb + (m.pb != null && m.sa === m.sb ? ` (${m.pb})` : ""), nm(m.b)] };
      R.forEach((r, i) => { const L = r.filter(m => !(i === 0 && m.a == null && m.b == null)).map(m => line(m, i === 0)).filter(Boolean); if (L.length) out.push({ title: rName(R.length, i), rows: L, ko: true }) }); if (c.ko.third) out.push({ title: "3º lugar", rows: [line(c.ko.third, false)], ko: true }) }
    return out;
  }
  async function photo(c) {
    if (c.fmt === "pontos" && S.tv !== "dias") c = recorte(c);
    try { await document.fonts.ready } catch (e) { }
    const logo = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "ia-enzola.webp" });
    const cs = getComputedStyle(document.documentElement), H = cs.getPropertyValue("--f-head") || "system-ui", B = cs.getPropertyValue("--f-body") || "system-ui", D = photoData(c), cv = document.createElement("canvas"), x = cv.getContext("2d");
    const I = await fotosDe(c, D.flatMap(d => d.ids || [])); const pad = 44, rh = 58, f = (w, z, fam) => `${w} ${z}px ${fam}`, wd = (t, ft) => { x.font = ft; return x.measureText(String(t)).width };
    const fit = (t, max, ft) => { t = String(t); if (wd(t, ft) <= max) return t; while (t.length > 1 && wd(t + "…", ft) > max) t = t.slice(0, -1); return t + "…" };
    D.forEach(d => { const n = Math.max(...d.rows.map(r => r.length), (d.head || []).length); d.w = Array.from({ length: n }, (_, k) => Math.min(k === 1 || (d.ko && k === 5) ? 420 : 260, Math.max(d.head ? wd(d.head[k], f(700, 20, B)) : 0, ...d.rows.map(r => wd(r[k] ?? "", f(800, 26, B)))) + 34)); if (d.ids) d.w[1] += 54; d.tot = d.w.reduce((a, b) => a + b, 0) });
    const ch = champion(c), W = Math.round(Math.max(1080, ...D.map(d => d.tot + pad * 2))); let hh = 190 + (ch ? 92 : 0); D.forEach(d => hh += (d.title ? 56 : 0) + (d.head ? 50 : 0) + d.rows.length * rh + 30); hh += 70;
    const k = Math.min(2, 8000 / Math.max(W, hh), Math.sqrt(16e6 / (W * hh))); cv.width = Math.round(W * k); cv.height = Math.round(hh * k); x.scale(k, k); x.textBaseline = "middle";
    const g = x.createLinearGradient(0, 0, W, hh); g.addColorStop(0, "#1b1f4b"); g.addColorStop(.5, "#0f1230"); g.addColorStop(1, "#0a0c20"); x.fillStyle = g; x.fillRect(0, 0, W, hh);
    x.fillStyle = "#eab308"; x.fillRect(0, 0, W, 8); if (logo) { x.save(); x.beginPath(); x.arc(pad + 48, 92, 48, 0, 7); x.clip(); x.drawImage(logo, pad, 44, 96, 96); x.restore() }
    const tx = pad + (logo ? 120 : 0); x.textAlign = "left"; x.fillStyle = "#fff"; let ft = f(800, 44, H), tt = fit(c.name, W - tx - pad, ft); x.font = ft; x.fillText(tt, tx, 74);
    ft = f(500, 24, B); x.fillStyle = "#a9b1d6"; tt = fit(`${modal(c)} · ${c._p ? PER.find(p => p[0] === c._p)[1] : `${c.teams.length} participantes`}${c.fmt === "pontos" && S.tv !== "dias" && esc0("tab", c).m ? " · quem jogou 50% ou mais" : ""} · atualizado em ${new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}`, W - tx - pad, ft); x.font = ft; x.fillText(tt, tx, 122);
    let y = 178; const box = (X, Y, w, h, c1) => { x.fillStyle = c1; x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, 14) : x.rect(X, Y, w, h); x.fill() };
    if (ch) { box(pad, y, W - pad * 2, 70, "rgba(234,179,8,.22)"); x.textAlign = "center"; ft = f(800, 32, H); x.fillStyle = "#fde047"; tt = fit(`🏆 ${chT(c)}: ${chN(c)}`, W - pad * 2 - 40, ft); x.font = ft; x.fillText(tt, W / 2, y + 37); y += 92 }
    D.forEach(d => {
      if (d.title) { x.textAlign = "left"; x.font = f(800, 28, H); x.fillStyle = "#facc15"; x.fillText(d.title, pad, y + 26); y += 56 }
      const ex = Math.max(0, W - pad * 2 - d.tot), w = d.w.slice(); if (d.ko) { w[0] = 0; const mid = w[2] + w[3] + w[4]; w[1] = w[5] = (W - pad * 2 - mid) / 2 } else { const oth = w.length - 2; w[1] += ex * .4; for (let q = 2; q < w.length; q++) w[q] += ex * .6 / oth }
      const draw = (r, hd, ix) => { let X = pad; r.forEach((v, q) => { if (w[q] < 20) { X += w[q]; return } const left = q === 1 && !d.ko, right = d.ko && q === 1, isBig = !hd && (q === d.big || (d.big === -1 && q === r.length - 1)), Ft = hd ? f(700, 20, B) : f(q < 2 || isBig || d.ko ? 800 : 600, isBig ? 28 : 26, B);
        x.fillStyle = hd ? "#8f98c4" : isBig ? "#facc15" : v === "N/A" ? "#7e86ad" : String(v).startsWith("−") ? "#fca5a5" : "#fff"; x.textAlign = left || (d.ko && q === 5) ? "left" : right ? "right" : "center"; const fc = !hd && q === 1 && d.ids ? 54 : 0, t = fit(v ?? "", w[q] - 16 - fc, Ft); if (fc) bola(x, c, I, d.ids[ix], X + 31, y + rh / 2 - 3, 21, "", B); x.font = Ft; x.fillStyle = hd ? "#8f98c4" : isBig ? "#facc15" : v === "N/A" ? "#7e86ad" : String(v).startsWith("−") ? "#fca5a5" : "#fff"; x.textAlign = left || (d.ko && q === 5) ? "left" : right ? "right" : "center";
        if (!hd && q === 0 && !d.ko && !d.nr && v >= 1 && v <= 3) { x.save(); x.fillStyle = ["#eab308", "#cbd5e1", "#d97706"][v - 1]; x.beginPath(); x.arc(X + w[0] / 2, y + rh / 2 - 3, 19, 0, 7); x.fill(); x.restore(); x.fillStyle = "#111" }
        x.fillText(t, x.textAlign === "left" ? X + 10 + fc : x.textAlign === "right" ? X + w[q] - 10 : X + w[q] / 2, y + (hd ? 25 : rh / 2 - 2)); X += w[q] }) };
      if (d.head) { draw(d.head, true); y += 50 } d.rows.forEach((r, ix) => { box(pad, y, W - pad * 2, rh - 6, ix % 2 ? "rgba(255,255,255,.045)" : "rgba(255,255,255,.085)"); draw(r, false, ix); y += rh }); y += 30;
    });
    x.textAlign = "center"; x.font = f(600, 22, B); x.fillStyle = "#8f98c4"; x.fillText("jogos-enzola.vercel.app", W / 2, hh - 38);
    const b = await new Promise(ok => cv.toBlob(ok, "image/png")); if (!b) throw new Error("foto"); return b;
  }
  function teamHTML(c) {
    const m = S.meta[c.id], own = isOwner(c), mods = m ? m.mods : [], fs = own && typeof frAccepted === "function" ? frAccepted().map(other).filter(id => !mods.includes(id)) : [];
    return `<div class="cpk-form"><p class="muted cpk-leg">O moderador vê este campeonato na lista dele e pode lançar resultados, mudar a pontuação e mandar prints. Só o dono apaga o campeonato e escolhe os moderadores.</p>
      <div class="cpk-f"><span>Dono</span><b>👑 ${pj(c, m ? m.owner : user && user.id)}</b></div>
      <div class="cpk-f"><span>Moderadores</span>${mods.length ? mods.map(id => `<div class="cpk-rule"><b>🛡️ ${pj(c, id)}</b>${own ? `<button class="btn ghost sm" data-cpk-mdel="${id}">Tirar</button>` : ""}</div>`).join("") : `<small class="muted">Ninguém ainda.</small>`}</div>
      ${own ? `<div class="cpk-f"><span>Adicionar um amigo</span>${fs.length ? `<div class="cpk-chips">${fs.slice(0, 60).map(id => `<button data-cpk-madd="${id}">➕ ${esc(pName(pOf(id)))}</button>`).join("")}</div>` : `<small class="muted">${mods.length ? "Todos os seus amigos já estão aqui." : "Adicione amigos no site (aba Grupos) para poder escolher."}</small>`}</div>` : `<button class="btn ghost sm cpk-del" data-cpk="leave">Sair da moderação</button>`}
      ${m && m.by ? `<small class="muted">Última alteração: ${pj(c, m.by)}</small>` : ""}</div>`;
  }

  /* ---------- armazém de prints ---------- */
  const ERR = { sem_chave: "O leitor de prints ainda não foi ligado no servidor.", cota: "A IA gratuita chegou no limite por agora. Tente daqui a pouco ou lance à mão.", calma: "Muitos prints de uma vez. Espere um minuto.", limite_dia: "Você chegou no limite de prints lidos por hoje.", grande: "Print grande demais.", ilegivel: "Não consegui entender este print. Tente um mais nítido ou lance à mão.", login: "Entre na sua conta para ler prints.", lento: "A IA do Google demorou demais para responder. Os prints ficaram guardados: toque em Ler prints pendentes daqui a pouco.", antigo: "O leitor novo de prints ainda não foi publicado no Supabase (função enzola-prints). Os prints ficaram guardados." };
  const sha = async b => { try { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", await b.arrayBuffer()))].slice(0, 12).map(x => x.toString(16).padStart(2, "0")).join("") } catch (e) { return "" } };
  const toJpg = f => new Promise((ok, no) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const k = Math.min(1, 1920 / Math.max(im.width, im.height)), cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); cv.toBlob(b => b ? ok(b) : no(new Error("img")), "image/jpeg", .85) }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error("img")) }; im.src = u });
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = no; r.readAsDataURL(b) });
  const nk = s => { const a = String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); return a.replace(/[^\p{L}\p{N}]/gu, "") || a.replace(/\s+/g, "") };
  const nicks = v => String(v || "").split(",").map(x => x.trim().slice(0, 40)).filter((x, i, a) => x && a.findIndex(y => nk(y) === nk(x)) === i).slice(0, 12);
  /* define os nicks de um participante; cada nick é de uma pessoa só */
  function setNicks(c, t, list) { const K = list.map(nk); c.teams.forEach(o => { if (o !== t && o.al) { const n = o.al.filter(a => !K.includes(nk(a))); if (n.length !== o.al.length) { toast(`O nick saiu de ${o.n} e foi para ${t.n}.`); o.al = n } } }); t.al = list }
  const lev = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(p[j] + 1, n[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = n } return p[b.length] };
  /* de quem é este nome do print? apelido já aprendido > sugestão da IA > nome parecido */
  function whoIs(c, names, sug) {
    const N = names.map(nk).filter(Boolean);
    let t = c.teams.find(t => (t.al || []).some(x => N.includes(nk(x)))) || c.teams.find(t => N.includes(nk(t.n))); if (t) return t.id;
    t = sug && c.teams.find(t => t.n.slice(0, 40) === sug); if (t) return t.id;
    t = c.fmt === "pontos" && timeDaTurma(c, turmaDe(names)); if (t) return t.id; const Q = names.map(nl).filter(Boolean); t = c.teams.find(t => [t.n, ...(t.al || [])].some(x => Q.includes(nl(x)))); if (t) return t.id;
    const close = c.teams.filter(t => [t.n, ...(t.al || [])].some(z => { const k = nk(z); return k.length > 3 && N.some(n => n.length > 3 && (n.includes(k) || k.includes(n) || lev(n, k) <= Math.floor(Math.max(n.length, k.length) / 5))) })); return close.length === 1 ? close[0].id : "";
  }
  const sepOf = c => S.sep == null ? !!c.cfg.dia : S.sep;
  const pend = c => S.revs.filter(r => r.cid === c.id);
  function armHTML(c) {
    const P = c.prints || [], pt = c.fmt === "pontos", busy = S.busy && S.busy.cid === c.id, F = isFF(c);
    return `<div class="cpk-pg2">${P.slice().reverse().map(p => { const i = pt ? c.quedas.findIndex(q => q.id === p.q) : -1; return `<div class="cpk-pr"><a href="${esc(/^https:\/\//.test(p.url) ? p.url : "#")}" target="_blank" rel="noopener"><img src="${esc(p.url)}" alt="Print do resultado" loading="lazy"></a><small>${p.st === "ok" ? "✅ Lançado" : p.st === "solto" ? "Partida apagada" : "⏳ Falta conferir"}${i >= 0 ? " · " + esc(qName(c, i)) : ""}<br>${pj(c, p.by)}</small><div>${F ? (p.st === "solto" ? `<button class="btn ghost sm" data-cpk-solto="${p.id}">Usar de novo</button>` : "<span></span>") : `<button class="btn ghost sm" data-cpk-pread="${p.id}" ${busy ? "disabled" : ""}>${p.st === "ok" ? "Ler de novo" : "Ler"}</button>`}${p.by === (user && user.id) || isOwner(c) ? `<button class="iconbtn" data-cpk-pdel="${p.id}" aria-label="Apagar print" title="Apagar">🗑️</button>` : ""}</div></div>` }).join("")}</div>`;
  }
  function printsHTML(c) {
    const P = c.prints || [], pt = c.fmt === "pontos", busy = S.busy && S.busy.cid === c.id;
    if (pt && S.tgt !== "new" && !c.quedas.some(q => q.id === S.tgt)) S.tgt = (c.quedas.find(q => !qDone(q)) || {}).id || (c.cfg.dia ? c.quedas[c.quedas.length - 1].id : "new");
    return `${pend(c).map(r => revHTML(c, r)).join("")}<div class="cpk-form"><p class="muted cpk-leg">Mande o print da tela de resultado. A IA lê os nomes e os números, você confere e os pontos entram na tabela.</p>
      ${pt ? `<label class="cpk-f cpk-short"><span>Lançar em</span><select data-cpk-tgt>${c.quedas.map((q, i) => `<option value="${q.id}" ${S.tgt === q.id ? "selected" : ""}>${esc(qName(c, i))}${qDone(q) ? " (já tem dados)" : ""}</option>`).join("")}<option value="new" ${S.tgt === "new" ? "selected" : ""}>➕ ${esc(qNew(c))}</option></select></label>
      <label class="ck"><input type="checkbox" data-cpk-sep ${sepOf(c) ? "checked" : ""}> Cada print é de uma partida diferente${c.cfg.dia ? " (soma tudo na mesma rodada)" : ` (cada um vira ${fem(c) ? "uma" : "um"} ${esc(c.cfg.unit.toLowerCase())})`}</label>` : ""}
      <label class="btn cpk-up ${busy ? "off" : ""}">${busy ? `<span class="hub-spin"></span> ${esc(S.busy.t)}` : "📤 Enviar prints"}<input type="file" accept="image/*" multiple data-cpk-file ${busy ? "disabled" : ""} hidden></label>
      <small class="muted">Os prints passam pela IA do Google para serem lidos. Até 12 por vez.</small></div>
      ${P.length ? `<h4 class="cpk-h">Armazém · ${P.length} print${P.length > 1 ? "s" : ""}</h4>${armHTML(c)}` : `<p class="muted cpk-empty">Nenhum print guardado ainda.</p>`}`;
  }
  function revHTML(c, r) {
    const opt = (v, k) => `<option value="">– ignorar –</option>${c.teams.map(t => `<option value="${t.id}" ${v === t.id ? "selected" : ""}>${esc(t.n)}</option>`).join("")}${k ? `<option value="new" ${v === "new" ? "selected" : ""}>➕ Novo participante</option>` : ""}`;
    const head = `<div class="cpk-rev"><h4 class="cpk-h">🔎 Confira antes de lançar</h4>${r.obs ? `<p class="cpk-warn">⚠️ ${esc(r.obs)}</p>` : ""}`, foot = `<div class="cpk-acts"><button class="btn" data-cpk-rok="${r.id}">✅ Lançar</button><button class="btn ghost" data-cpk-rno="${r.id}">Descartar leitura</button></div></div>`;
    if (!r.rows.length) return head + `<p class="muted">Não achei resultado neste print.</p><button class="btn ghost" data-cpk-rno="${r.id}">Fechar</button></div>`;
    if (r.mode === "jogos") return head + `<div class="cpk-ms">${r.rows.map((x, i) => `<div class="cpk-rj"><select data-cpk-re="${r.id}:${i}:a" aria-label="Participante">${opt(x.a)}</select><input class="cpk-n" data-cpk-re="${r.id}:${i}:sa" inputmode="numeric" value="${x.sa ?? ""}"><i>×</i><input class="cpk-n" data-cpk-re="${r.id}:${i}:sb" inputmode="numeric" value="${x.sb ?? ""}"><select data-cpk-re="${r.id}:${i}:b" aria-label="Participante">${opt(x.b)}</select><small class="muted">no print: ${esc(x.na)} × ${esc(x.nb)}</small></div>`).join("")}</div>` + foot;
    const P = posOf(c).length, qi = c.quedas.findIndex(q => q.id === r.q), old = qi >= 0 && qDone(c.quedas[qi]);
    return head + `<p class="muted cpk-leg">Vai para: <b>${qi >= 0 ? esc(qName(c, qi)) : esc(qNew(c))}</b>${r.np > 1 && c.cfg.dia ? ` · ${r.np} partidas somadas` : ""}</p><div class="cpk-tw"><div class="cpk-lg" style="grid-template-columns:minmax(112px,1fr) ${P ? "52px " : ""}${c.cfg.dia ? "58px " : ""}${c.cfg.rules.map(() => "minmax(50px,76px)").join(" ")} 54px"><span class="h l">Nome no print → participante</span>${P ? `<span class="h">Coloc.</span>` : ""}${c.cfg.dia ? `<span class="h">Partidas</span>` : ""}${c.cfg.rules.map(x => `<span class="h">${esc(x.n)}</span>`).join("")}<span class="h">Pontos</span>
      ${r.rows.map((x, i) => `<span class="l cpk-who"><small>${esc(x.nm || "?")}</small><select class="${x.t ? "" : "dup"}" data-cpk-re="${r.id}:${i}:t" aria-label="Quem é">${opt(x.t, true)}</select></span>${P ? `<input class="cpk-n" data-cpk-re="${r.id}:${i}:pos" inputmode="numeric" value="${x.pos ?? ""}">` : ""}${c.cfg.dia ? `<input class="cpk-n" data-cpk-re="${r.id}:${i}:n" inputmode="numeric" value="${x.n ?? ""}">` : ""}${c.cfg.rules.map(y => `<input class="cpk-n" data-cpk-re="${r.id}:${i}:v:${y.id}" inputmode="decimal" value="${x.v[y.id] != null ? nf(x.v[y.id]) : ""}">`).join("")}<b>${x.t ? nf(pts(c, x)) : "–"}</b>`).join("")}</div></div>
      ${old ? `<label class="ck"><input type="checkbox" data-cpk-rsum="${r.id}" ${r.sum ? "checked" : ""}> Somar com o que já está lançado (senão, substitui)</label>` : ""}` + foot;
  }
  /* o print ainda tem partida na tabela? (apagou a partida ou a rodada: o print fica solto e pode ser lançado de novo) */
  function temPartida(c, p) {
    if (p.m) return c.quedas.some(q => (q.ps || []).some(x => x.id === p.m)); const q = c.quedas.find(x => x.id === p.q); if (!q) return false;
    return (c.prints || []).filter(x => x.st === "ok" && x.q === q.id && !x.m).length <= 3 * (q.ps || []).length;
  }
  const soltaPrints = (c, f) => (c.prints || []).forEach(p => { if (p.st === "ok" && f(p)) p.st = "solto" });
  const ajPrints = c => (c.prints || []).forEach(p => { if (p.m && p.st !== "novo") p.st = c.quedas.some(q => (q.ps || []).some(x => x.id === p.m)) ? "ok" : "solto" });
  async function addPrints(files) {
    const c = cur(); if (!c || S.busy) return; if (!user || !sb) { toast(ERR.login); return }
    files = files.filter(f => /^image\//.test(f.type)); if (!files.length) return; const F = isFF(c), max = F ? 30 : 12;
    if (files.length > max) { toast(`São até ${max} prints por vez${F ? " (10 partidas)" : ""}. Mande o resto depois.`); return }
    if (F && files.length % 3 && !(telasDe[c.id] || []).length) { toast(`São 3 prints por partida: você escolheu ${files.length}. Confira se faltou ou sobrou algum.`); return }
    const cid = c.id, ids = []; let warn = "", rep = 0;
    for (let i = 0; i < files.length; i++) {
      S.busy = { cid, t: `Enviando ${i + 1} de ${files.length}…` }; soft();
      try {
        const h = await sha(files[i]), ja = h && ((S.list.find(x => x.id === cid) || {}).prints || []).find(x => x.h === h); if (ja) { if (F && ja.st === "ok" && !temPartida(cur() || c, ja)) ja.st = "solto"; if (ja.st === "ok") rep++; else { if (!ids.includes(ja.id)) ids.push(ja.id); S.blob[ja.id] = S.blob[ja.id] || files[i]; if (ja.st !== "novo") { ja.st = "novo"; touch(S.list.find(x => x.id === cid)) } } continue }
        const b = await toJpg(files[i]), p = { id: uid(), url: await hmUpload(b), by: user.id, at: Date.now(), st: "novo", q: null, ...(h ? { h } : {}) }; S.blob[p.id] = b;
        const k = S.list.find(x => x.id === cid); if (!k) break; k.prints = (k.prints || []).concat(p); touch(k); ids.push(p.id);
      } catch (e) { warn = /limite/i.test(e.message || "") ? "Seu espaço de fotos está cheio. Apague prints ou posts antigos." : "Não consegui enviar um dos prints." }
    }
    S.busy = null; if (warn || rep) toast(warn || `${rep} ${rep === 1 ? "print repetido foi ignorado" : "prints repetidos foram ignorados"}.`); soft(); if (ids.length) (F ? readFF : readPrints)(cid, ids);
  }
  async function readPrints(cid, ids) {
    const get = () => S.list.find(x => x.id === cid); let c = get(); if (!c || S.busy) return;
    const pt = c.fmt === "pontos", sep = pt && sepOf(c), dia = pt && c.cfg.dia, chunks = [];
    if (sep) ids.forEach(i => chunks.push([i])); else for (let i = 0; i < ids.length; i += 4) chunks.push(ids.slice(i, i + 4));
    const free = pt ? [S.tgt, ...c.quedas.filter(q => q.id !== S.tgt && !qDone(q)).map(q => q.id)] : [], out = []; let bad = "";
    for (let n = 0; n < chunks.length; n++) {
      S.busy = { cid, t: `Lendo ${n + 1} de ${chunks.length}…` }; soft(); c = get(); if (!c) break;
      try {
        const images = []; for (const id of chunks[n]) { let b = S.blob[id]; if (!b) { const p = (c.prints || []).find(x => x.id === id); b = S.blob[id] = await (await fetch(p.url)).blob() } images.push({ mime: b.type || "image/jpeg", data: await b64(b) }) }
        const { data, error } = await sb.functions.invoke("enzola-prints", { body: { mode: pt ? "pontos" : "jogos", game: `${c.game || (ESP.find(x => x[0] === c.e) || [])[1] || ""} · ${c.name}`, teams: c.teams.map(t => ({ n: t.n, al: t.al })), rules: pt ? c.cfg.rules.map(r => ({ id: r.id, n: r.n })) : [], images } });
        if (error) { let k = "falha"; try { k = (await error.context.json()).error || k } catch (e) { } throw { code: k } }
        const rows = pt ? (data.linhas || []).map(l => {
          const v = { ...l.v }; c.cfg.rules.forEach(r => { if (isWin(r) && v[r.id] == null && l.pos) v[r.id] = l.pos === 1 ? 1 : 0 });
          return { nm: l.nome || (l.jog || []).join(", "), jog: l.jog || [], t: whoIs(c, [l.nome, ...(l.jog || [])], l.t), pos: l.pos, n: dia ? 1 : null, v };
        }) : (data.jogos || []).map(j => ({ ...j, a: whoIs(c, [j.na], j.a), b: whoIs(c, [j.nb], j.b) }));
        out.push({ pids: chunks[n], rows, obs: data.obs || "" });
      } catch (e) { bad = ERR[e && e.code] || "Não consegui ler o print agora. Ele ficou guardado: toque em Ler para tentar de novo."; if (["cota", "sem_chave", "limite_dia", "calma"].includes(e && e.code)) break }
    }
    S.busy = null; c = get(); if (!c) return;
    const mk = (o, q) => S.revs.push({ id: uid(), cid, mode: pt ? "pontos" : "jogos", q, np: 1, sum: !!dia, ...o });
    if (out.length && pt && (dia || !sep)) mk({ ...joinRows(out, dia && sep), np: dia && sep ? out.length : 1 }, S.tgt || "new"); else out.forEach((o, i) => mk(o, pt ? free[i] || "new" : null));
    if (bad) toast(bad); soft();
  }
  /* junta várias leituras: partidas diferentes somam; telas da mesma partida só completam o que faltava */
  function joinRows(out, soma) {
    const by = new Map(), c = cur(), B = c && c.fmt === "pontos" && balOf(c);
    out.forEach(o => o.rows.forEach(x => {
      const k = x.t || "?" + nk(x.nm), h = by.get(k); if (!h) { by.set(k, { ...x, v: { ...x.v } }); return }
      Object.keys(x.v).forEach(i => { if (x.v[i] != null) h.v[i] = h.v[i] == null ? x.v[i] : soma ? h.v[i] + x.v[i] : h.v[i] });
      if (x.n) h.n = soma ? (h.n || 0) + x.n : Math.max(h.n || 0, x.n); if (x.pos != null) h.pos = h.pos == null ? x.pos : Math.min(h.pos, x.pos); if (!h.nm.includes(x.nm)) h.nm += ", " + x.nm; h.jog = [...new Set(h.jog.concat(x.jog))];
    }));
    return { pids: out.flatMap(o => o.pids), rows: [...by.values()], obs: [...new Set(out.map(o => o.obs).filter(Boolean).concat(soma && B && out.some(o => o.rows.some(x => x.v[B.b] == null)) && out.some(o => o.rows.some(x => x.v[B.b] != null)) ? `Em algum print não apareceu ${c.cfg.rules.find(r => r.id === B.b).n.toLowerCase()}: confira, senão o ${BAL[B.t][1]} sai errado.` : []))].join(" ") };
  }
  function learn(c, id, n) { const t = c.teams.find(x => x.id === id), k = nk(n); if (!t || !k || n.length > 40 || nl(t.n) === nl(n) || (t.al || []).some(a => nl(a) === nl(n))) return; setNicks(c, t, (t.al || []).concat(n.replace(/,/g, " ")).slice(-12)) }
  function applyRev(r) {
    if (r.mode === "ff") return aplicaFF(r); const c = cur(); if (!c || r.cid !== c.id) return; const had = champion(c), B = c.fmt === "pontos" && balOf(c); let n = 0, skip = 0, half = false;
    if (r.mode === "pontos") {
      if (!r.rows.some(x => x.t)) { toast("Escolha quem é cada nome do print."); return }
      let q = c.quedas.find(x => x.id === r.q); if (!q) { q = { id: uid(), r: {} }; c.quedas.push(q) } r.q = q.id; const add = {};
      r.rows.forEach(x => {
        let t = x.t; if (!t) return; if (t === "new") { const nm = (x.nm || "Novo").slice(0, 40), ex = c.teams.find(y => nk(y.n) === nk(nm)); t = ex ? ex.id : uid(); if (!ex) c.teams.push({ id: t, n: nm }) } else learn(c, t, x.jog.length === 1 ? x.jog[0] : x.nm);
        const e = add[t] = add[t] || { v: {} }; if (x.n) e.n = Math.max(e.n || 0, x.n); if (x.pos) e.pos = e.pos ? Math.min(e.pos, x.pos) : x.pos; c.cfg.rules.forEach(y => { const v = x.v[y.id]; if (v != null) e.v[y.id] = (e.v[y.id] || 0) + v });
      });
      Object.keys(add).forEach(t => { const e = add[t], o = q.r[t]; if (r.sum && has(o)) { const o0 = B && (o.v || {})[B.b], e0 = B && e.v[B.b]; Object.keys(o.v || {}).forEach(k => { if (o.v[k] != null) e.v[k] = (e.v[k] || 0) + o.v[k] }); if (o.pos && !e.pos) e.pos = o.pos; if (o.n) e.n = (e.n || 0) + o.n; if (B && (o0 == null) !== (e0 == null)) half = true } q.r[t] = e; n++ }); S.q = q.id;
    } else {
      r.rows.forEach(x => {
        if (!x.a || !x.b || x.a === x.b || x.sa == null || x.sb == null) { skip++; return }
        const all = (c.matches || []).concat(c.ko ? c.ko.rounds.flat() : [], c.ko && c.ko.third ? [c.ko.third] : []).filter(m => m.a != null && m.b != null && [m.a, m.b].includes(x.a) && [m.a, m.b].includes(x.b) && (m.sa == null || m.sb == null)), m = all.find(m => m.a === x.a) || all[0];
        if (!m || (V2(c) && !c.cfg.empate && c.matches.includes(m) && x.sa === x.sb)) { skip++; return } const f = m.a !== x.a; m.sa = num(f ? x.sb : x.sa); m.sb = num(f ? x.sa : x.sb); if (m.sa === m.sb && x.pa != null && x.pb != null && "pa" in m) { m.pa = num(f ? x.pb : x.pa); m.pb = num(f ? x.pa : x.pb) }
        learn(c, x.a, x.na); learn(c, x.b, x.nb); if (c.ko) koSync(c.ko); n++;
      });
      if (!n) { toast(r.rows.some(x => !x.a || !x.b) ? "Escolha quem é cada lado do placar antes de lançar." : "Não achei jogo sem placar entre esses participantes, ou o placar está empatado num campeonato sem empate."); return } if (c.fmt === "grupos") groupsToKo(c);
    }
    (c.prints || []).forEach(p => { if (r.pids.includes(p.id)) { p.st = "ok"; p.q = r.q || null } });
    S.revs = S.revs.filter(x => x !== r); if (r.mode === "pontos" && !pend(c).length) S.tab = "lancar"; touch(c); render();
    const ch = champion(c); if (ch && ch !== had) { confetti(); toast(`🏆 ${chT(c)}: ${chN(c)}!`) } else toast(`✅ ${n} ${n === 1 ? "resultado lançado" : "resultados lançados"}${skip ? ` · ${skip} ignorado${skip > 1 ? "s" : ""}` : ""}${half ? ` · Confira ${c.cfg.rules.find(r => r.id === B.b).n.toLowerCase()}: só uma parte tinha esse número` : ""}`);
  }
  /* lançamento à mão */
  function setEntry(el) {
    const c = cur(), q = c && curQ(c); if (!q) return; const [t, k] = el.dataset.cpkEn.split(":"), e = q.r[t] = q.r[t] || { v: {} }, dupes = () => { const m = {}; if (posOf(c).length && !isFF(c)) Object.values(q.r).forEach(x => { if (x.pos && !x.na) m[x.pos] = (m[x.pos] || 0) + 1 }); return Object.values(m).some(x => x > 1) }, d0 = dupes();
    e.v = e.v || {}; delete e.na; const v = k === "n" ? num(el.value) : k === "pos" ? (n => n ? Math.max(1, Math.min(200, Math.round(n))) : null)(dec(el.value)) : dec(el.value);
    if (k === "pos" || k === "n") { if (v == null) delete e[k]; else e[k] = v } else if (v == null) delete e.v[k]; else e.v[k] = v;
    if (!has(e)) delete q.r[t]; touch(c); el.value = v == null ? "" : nf(v);
    const b = root.querySelector(`[data-cpk-pp="${t}"]`); if (b) { const z = ent(c, q, t); b.textContent = has(z) ? nf(pts(c, z)) : "" } if (d0 !== dupes()) S.later = true;
  }
  const inp = (mid, side, v, dis) => `<input class="cpk-sc" inputmode="numeric" pattern="[0-9]*" maxlength="3" data-cpk-sc="${mid}:${side}" value="${v == null ? "" : v}" ${dis ? "disabled" : ""} aria-label="Placar">`;
  function matchRow(c, m) {
    const w = m.sa != null && m.sb != null ? (m.sa > m.sb ? "a" : m.sb > m.sa ? "b" : "e") : "";
    return `<div class="cpk-m ${w ? "done" : ""}"><span class="cpk-t a ${w === "a" ? "win" : ""}">${esc(tn(c, m.a))}</span>${inp(m.id, "a", m.sa)}<i>×</i>${inp(m.id, "b", m.sb)}<span class="cpk-t b ${w === "b" ? "win" : ""}">${esc(tn(c, m.b))}</span></div>`;
  }
  function tableHTML(c, ms, ids, hl) {
    const t = table(c, ms, ids);
    return `<div class="cpk-tw"><table class="cpk-tb"><thead><tr><th>#</th><th class="l">Participante</th><th>P</th><th>J</th><th>V</th>${c.cfg.empate ? "<th>E</th>" : ""}<th>D</th>${isKd(c) ? "<th>Kills</th><th>Mortes</th><th>KD</th>" : "<th>GP</th><th>GC</th><th>SG</th>"}${hasPen(c) ? "<th>Pun.</th>" : ""}</tr></thead><tbody>${t.map((r, i) => `<tr class="${r.j && (r.ps || i + 1) <= (hl || 0) ? "q" : ""}"><td>${r.ps || i + 1}</td><td class="l">${esc(tn(c, r.id))}</td><td><b>${nf(r.p)}</b></td><td>${r.j}</td><td>${r.v}</td>${c.cfg.empate ? `<td>${r.e}</td>` : ""}<td>${r.d}</td><td>${r.gp}</td><td>${r.gc}</td><td>${sgT(c, r)}</td>${hasPen(c) ? `<td>${penNum(c, r)}</td>` : ""}</tr>`).join("")}</tbody></table></div>`;
  }
  function gamesHTML(c) {
    const ms = c.matches, nr = Math.max(0, ...ms.map(m => m.r)) + 1; if (S.rd >= nr) S.rd = 0;
    const rm = ms.filter(m => m.r === S.rd);
    const byG = c.fmt === "grupos" ? gLetters(c).map(l => [l, rm.filter(m => m.st === "g" + l)]).filter(x => x[1].length) : [["", rm]];
    const folga = c.fmt === "liga" ? c.teams.filter(t => !rm.some(m => m.a === t.id || m.b === t.id)) : [];
    return `<div class="cpk-rds">${Array.from({ length: nr }, (_, i) => { const all = ms.filter(m => m.r === i), ok = all.every(m => m.sa != null && m.sb != null); return `<button data-cpk-rd="${i}" aria-pressed="${S.rd === i}" class="${ok ? "ok" : ""}">${i + 1}ª</button>` }).join("")}</div>
      <h4 class="cpk-h">${S.rd + 1}ª rodada${c.cfg.ida && S.rd >= nr / 2 ? " · volta" : ""}</h4>
      ${byG.map(([l, g]) => `${l ? `<p class="cpk-gl">Grupo ${l}</p>` : ""}<div class="cpk-ms">${g.map(m => matchRow(c, m)).join("")}</div>`).join("")}
      ${folga.length ? `<p class="muted cpk-folga">😴 Folga: ${folga.map(t => esc(t.n)).join(", ")}</p>` : ""}
      <div class="cpk-nav">${S.rd > 0 ? `<button class="btn ghost sm" data-cpk-rd="${S.rd - 1}">← Rodada anterior</button>` : "<span></span>"}${S.rd < nr - 1 ? `<button class="btn ghost sm" data-cpk-rd="${S.rd + 1}">Próxima rodada →</button>` : ""}</div>`;
  }
  function koMatch(c, m, first, label) {
    const bye = first && (m.a == null) !== (m.b == null), empty = m.a == null && m.b == null;
    if (bye) return `<div class="cpk-k bye"><span class="cpk-t win">${esc(tn(c, m.a ?? m.b))}</span><small>passa direto (folga)</small></div>`;
    if (empty && first) return "";
    const ready = m.a != null && m.b != null && !m.wo, w = koWin(m, false), tie = ready && m.sa != null && m.sb != null && m.sa === m.sb;
    return `<div class="cpk-k ${w ? "done" : ""}">${label ? `<small class="cpk-kl">${label}</small>` : ""}
      <div class="cpk-kr ${w && w === m.a ? "win" : ""}"><span class="cpk-t">${m.a != null ? esc(tn(c, m.a)) : "<em>a definir</em>"}</span>${tie ? inp(m.id, "pa", m.pa) : ""}${inp(m.id, "a", m.sa, !ready)}</div>
      <div class="cpk-kr ${w && w === m.b ? "win" : ""}"><span class="cpk-t">${m.b != null ? esc(tn(c, m.b)) : "<em>a definir</em>"}</span>${tie ? inp(m.id, "pb", m.pb) : ""}${inp(m.id, "b", m.sb, !ready)}</div>
      ${m.wo ? `<small class="cpk-pen">W.O.: ${esc(tn(c, m.wo === m.a ? m.b : m.a))} saiu do campeonato.</small>` : ""}${tie ? `<small class="cpk-pen">Empatou! Coloque os pênaltis (desempate) na caixinha da esquerda.</small>` : ""}</div>`;
  }
  function bracketHTML(c) {
    if (!c.ko) return `<p class="muted cpk-empty">O mata-mata é montado sozinho quando a fase de grupos terminar. ${(() => { const [d, t] = progress(c); return `Faltam ${t - d} jogos.` })()}</p>`;
    const R = c.ko.rounds;
    return `<div class="cpk-br">${R.map((r, i) => `<div class="cpk-col"><h4 class="cpk-h">${rName(R.length, i)}</h4>${r.map(m => koMatch(c, m, i === 0)).join("")}${i === R.length - 1 && c.ko.third ? `<h4 class="cpk-h">3º lugar</h4>${koMatch(c, c.ko.third, false)}` : ""}</div>`).join("")}</div>`;
  }
  function podium(c) {
    const ch = champion(c); if (!ch) return "";
    let second = null, third = null;
    if (c.fmt === "pontos") { const t = tableP(c); second = (t.find(x => x.ps === 2 && x.j) || {}).id; third = (t.find(x => x.ps === 3 && x.j) || {}).id }
    else if (c.fmt === "liga") { const t = table(c, c.matches, c.teams.map(x => x.id)); const P = n => V2(c) ? t.find(x => x.ps === n) : t[n - 1]; second = P(2) && P(2).id; third = P(3) && P(3).id }
    else { const f = c.ko.rounds[c.ko.rounds.length - 1][0]; second = koLose(f, c.ko.rounds.length === 1); if (c.ko.third) third = koWin(c.ko.third, false) }
    return `<div class="cpk-champ"><div class="cpk-fx" id="cpk-fx"></div><span class="cpk-cup">🏆</span><small>${chT(c)}</small><b>${esc(chN(c))}</b>
      <div class="cpk-pod">${second ? `<span>🥈 ${esc(tn(c, second))}</span>` : ""}${third ? `<span>🥉 ${esc(tn(c, third))}</span>` : ""}</div>${c.fmt === "pontos" && !(S.sub && S.sub.k === "retro") ? `<button class="btn sm cpk-rtb" data-cpk-go="retro:0">Ver a retrospectiva</button>` : ""}</div>`;
  }

  function abas(c) {
    if (isAc(c)) return [["equipe", "Tabela", "tabela"], ["partidas", "Partidas", "livro"], ...(S.ro ? [] : [["lancar", "Lançar", "lapis"], ["ajustes", "Ajustes", "ajustes"]])];
    if (S.ro) return [["tabela", "Tabela", "tabela"], ...(c.fmt === "pontos" && c.teams.length > 1 ? [["times", "Sorteio", "sorteio"]] : []), ["avisos", "Comunicados", "megafone"]];
    const tabs = c.fmt === "pontos" ? [["tabela", "Tabela", "tabela"], ["lancar", "Lançar", "lapis"]] : c.fmt === "liga" ? [["tabela", "Tabela", "tabela"], ["jogos", "Jogos", "data"]] : c.fmt === "mata" ? [["chave", "Chaveamento", "chave"]] : [["grupos", "Grupos", "tabela"], ["jogos", "Jogos", "data"], ["chave", "Mata-mata", "chave"]]; if (c.fmt === "pontos" && c.teams.length > 1) tabs.push(["times", "Sorteio", "sorteio"]); tabs.push(["avisos", "Comunicados", "megafone"], ["ajustes", "Ajustes", "ajustes"]); return tabs;
  }
  function campHTML(c) {
    const alias = isAc(c) ? { gente: ["ajustes", "gente"], regras: ["ajustes", "regras"], equipe: 0 }[S.tab] : { prints: [c.fmt === "pontos" ? "lancar" : c.fmt === "mata" ? "chave" : "jogos", "prints"], gente: ["ajustes", "gente"], regras: ["ajustes", "regras"], equipe: ["ajustes", "equipe"] }[S.tab]; if (alias) { S.tab = alias[0]; S.open[alias[1]] = 1 }
    if (isAc(c) && !MOD(c)) { acLib(c.fmt).then(() => render(), () => { S.view = "home"; render(); toast("Não consegui abrir. Confira a internet.") }); return `<p class="muted cpk-empty">Abrindo…</p>` }
    if (S.tab === "planilha") { S.tab = "tabela"; S.tv = "dias" }
    const tabs = abas(c);
    if (!tabs.some(t => t[0] === S.tab)) S.tab = tabs[0][0];
    pubVer(c); if (S.tab === "avisos") { if (S.avC !== c.id) { S.avC = c.id; S.lido0 = lido(c); try { localStorage.setItem(LK(c), Date.now()) } catch (e) { } } } else S.avC = ""; const nn = S.tab === "avisos" || isAc(c) ? 0 : novos(c), off = run[c.id] && run[c.id].off, [d, t] = progress(c), pr = () => acc("prints", "📸 Lançar com print", printsHTML(c), pend(c).length > 0 || !!(S.busy && S.busy.cid === c.id)), fotos = `<div class="cpk-tools">${c.fmt === "pontos" && c.teams.length > 1 ? `<button class="btn sm" data-cpk-sub="vs">${ico("versus")} Comparar</button>` : ""}<button class="btn ghost sm" ${c.fmt === "pontos" && S.tv !== "dias" ? `data-cpk-sub="foto"` : `data-cpk="foto"`}>${ico("baixar")} Baixar foto</button><button class="btn ghost sm" data-cpk="share">${ico("enviar")} Compartilhar</button><button class="btn ghost sm" data-cpk="xlsx">${ico("tabela")} Planilha</button></div>`;
    let body = "";
    if (S.tab === "ajustes") {
      const Q = [["gente", "Jogadores", "pessoa", () => peopleHTML(c)], c.fmt !== "mata" && ["regras", isAc(c) ? "Pesos da nota" : "Pontuação", "estrela", () => isAc(c) ? MOD(c).pesosHTML(c) : rulesTab(c)], ["equipe", "Moderadores", "escudo", () => teamHTML(c)], temFt(c) && ["pub", "Link público", "elo", () => pubHTML(c)], ["hist", "Histórico", "relogio", () => histHTML(c)], ["camp", "Campeonato", "trofeu", () => `<div class="cpk-acts">${c.fmt === "pontos" && c.quedas.some(qDone) ? `<button class="btn ${c.fim ? "ghost" : ""} sm" data-cpk="fim">${c.fim ? "↩ Reabrir campeonato" : "🏁 Encerrar e coroar o campeão"}</button>` : ""}<button class="btn ghost sm" data-cpk="ren">✏️ Renomear</button><button class="btn ghost sm" data-cpk="copy">📋 Copiar texto</button><button class="btn ghost sm" data-cpk="xlsx">${ico("tabela")} Baixar planilha</button>${isOwner(c) ? `<button class="btn ghost sm cpk-del" data-cpk="del">🗑️ Apagar</button>` : ""}</div>`]].filter(Boolean), on = Q.find(q => S.open[q[0]]);
      body = `<div class="cpk-qd n${Q.length}">${Q.map(([k, n, i]) => `<button data-cpk-acc="${k}" aria-expanded="${!!on && on[0] === k}">${ico(i)}<span>${n}</span></button>`).join("")}</div>${on ? `<section class="cpk-card cpk-qs"><h5>${{ gente: "Jogadores", hist: "Histórico de alterações", camp: "Encerrar, renomear e exportar" }[on[0]] || on[1]}</h5>${on[3]()}</section>` : `<p class="muted cpk-empty">Escolha o que você quer ajustar.</p>`}`;
    }
    else if (isAc(c)) body = MOD(c).html(c, S.tab);
    else if (S.tab === "avisos") body = avHTML(c);
    else if (S.tab === "times") body = timesHTML(c);
    else if (S.tab === "lancar") body = launchHTML(c);
    else if (S.tab === "tabela" && c.fmt === "pontos") { const s = S.sub; body = s && s.k === "info" ? infoHTML(c, s.a) : s && s.k === "vs" ? vsHTML(c, s.a, s.b) : s && s.k === "foto" ? fotoHTML(c) : s && s.k === "dif" ? difHTML(c) : s && s.k === "rodada" ? resumoHTML(c, s.a) : s && s.k === "jogo" ? jogoHTML(c, s.a) : s && s.k === "card" ? cardHTML(c, s.a) : s && s.k === "jornal" ? jorHTML(c) : s && s.k === "retro" ? retHTML(c) : S.tv === "dest" ? destHTML(c) : `${S.tv === "dias" ? sheetHTML(c) : tabPHTML(c)}${fotos}` }
    else if (S.tab === "tabela") body = tableHTML(c, c.matches, c.teams.map(x => x.id), 1) + `<p class="muted cpk-leg">P pontos · J jogos · V vitórias${c.cfg.empate ? " · E empates" : ""} · D derrotas · ${isKd(c) ? "KD = kills ÷ mortes, contando o placar de cada jogo. Desempate: vitórias, KD e kills" : "GP gols/pontos feitos · GC sofridos · SG saldo. Desempate: vitórias, saldo e gols feitos"}${V2(c) ? ". Entre dois ainda empatados, vale o confronto direto; se continuar igual, dividem a posição" : ""}.</p>` + fotos;
    else if (S.tab === "jogos") body = gamesHTML(c) + pr();
    else if (S.tab === "grupos") body = `<div class="cpk-gs">${gLetters(c).map(l => `<div><p class="cpk-gl">Grupo ${l}</p>${tableHTML(c, c.matches.filter(m => m.st === "g" + l), groupIds(c, l), 2)}</div>`).join("")}</div><p class="muted cpk-leg">Os 2 primeiros de cada grupo (em verde) vão para o mata-mata.${V2(c) ? ` Desempate: vitórias, ${isKd(c) ? "KD, kills" : "saldo, gols feitos"}, confronto direto e sorteio.` : ""}</p>` + fotos;
    else body = bracketHTML(c) + (c.ko ? pr() : "") + fotos;
    return `<div class="cpk-camp"><div class="cpk-top">${S.ro ? "" : `<button class="btn ghost sm" data-cpk="home" aria-label="Voltar para a lista de campeonatos">${ico("volta")}</button>`}<span class="cpk-ie">${c.e}</span><div><h3>${esc(c.name)}</h3><small>${esc(modal(c))}, ${c.teams.length} participantes, ${isAc(c) ? `${d} ${d === 1 ? "partida" : "partidas"}` : c.fmt === "pontos" ? `${d} ${d === 1 ? "rodada" : "rodadas"}` : `${d} de ${t} jogos`}</small></div></div>
      ${podium(c)}
      ${off ? `<p class="cpk-warn cpk-off">${esc(off)} <button class="btn ghost sm" data-cpk="reenvia">Tentar de novo</button></p>` : ""}
      <nav class="cpk-menu n${tabs.length}" aria-label="Partes do campeonato">${tabs.map(([k, n, i]) => `<button data-cpk-tab="${k}" ${(S.sub && S.sub.k === "jornal" ? "avisos" : S.tab) === k ? `aria-current="page"` : ""}>${ico(i)}<span>${n}</span>${k === "avisos" && nn ? `<em aria-label="${nn} ${nn === 1 ? "novo" : "novos"}">${nn > 9 ? "9+" : nn}</em>` : ""}</button>`).join("")}</nav>
      <div class="cpk-body">${body}</div></div>`;
  }
  function render() {
    if (!root) return; S.later = false; const c = cur(), sx = [...root.querySelectorAll(".cpk-tw,.cpk-rds,.cpk-dsn")].map(e => e.scrollLeft);
    if (S.view === "camp" && !c) S.view = "home";
    if (S.ro || typeof pk === "undefined") { /* página pública: sem a barra das ferramentas */ } else { if (S.view === "new") { guardaForm(); pkNav("Campeonatos", () => { S.view = "home"; render(); root.scrollIntoView({ block: "start" }) }, "Novo campeonato") } else if (pk.navC) pkNav(); pk.navC = S.view === "new"; }
    root.innerHTML = `<div class="cpk">${S.view === "new" ? formHTML() : S.view === "camp" ? campHTML(c) : S.view === "eu" ? euHTML() : homeHTML()}</div>`;
    [...root.querySelectorAll(".cpk-tw,.cpk-rds,.cpk-dsn")].forEach((e, i) => { if (sx[i]) e.scrollLeft = sx[i] });
    guarda(); if (S.sub && S.sub.k === "card") cardPinta(); else if (S.sub && ["jornal", "retro"].includes(S.sub.k)) telaPinta(); if (window.jeArm) window.jeArm();
  }
  function confetti() { const box = $("#cpk-fx"); if (!box) return; for (let i = 0; i < 50; i++) { const s = document.createElement("i"); s.style.left = Math.random() * 100 + "%"; s.style.background = `hsl(${Math.random() * 360},90%,60%)`; s.style.animationDelay = Math.random() * .4 + "s"; box.appendChild(s); setTimeout(() => s.remove(), 2200) } }

  /* ---------- placar ---------- */
  function findMatch(c, id) {
    let m = (c.matches || []).find(x => x.id === id); if (m) return m;
    if (c.ko) { for (const r of c.ko.rounds) { m = r.find(x => x.id === id); if (m) return m } if (c.ko.third && c.ko.third.id === id) return c.ko.third }
    return null;
  }
  function setScore(el) {
    const c = cur(); if (!c) return; const [id, side] = el.dataset.cpkSc.split(":"), m = findMatch(c, id); if (!m) return;
    const v = num(el.value), k = { a: "sa", b: "sb", pa: "pa", pb: "pb" }[side]; if (m[k] === v) return;
    const had = champion(c);
    if (V2(c) && !c.cfg.empate && v != null && c.matches.includes(m) && (k === "sa" ? m.sb : m.sa) === v) { el.value = m[k] == null ? "" : m[k]; toast("Este campeonato não tem empate. Lance o placar com um vencedor."); return }
    m[k] = v; if (k === "sa" || k === "sb") { if (m.sa == null || m.sb == null || m.sa !== m.sb) { m.pa = m.pb = null } }
    if (c.fmt === "liga" || c.fmt === "grupos") {
      if (!c.cfg.empate && m.sa != null && m.sb != null && m.sa === m.sb && c.matches.includes(m)) toast("Este campeonato não tem empate. Confira o placar.");
    }
    if (c.ko) koSync(c.ko);
    if (c.fmt === "grupos") groupsToKo(c);
    touch(c); const key = el.dataset.cpkSc, go = !!el.dataset.go;
    /* redesenha depois do foco ir para a próxima caixinha, e devolve o foco para ela */
    setTimeout(() => {
      const ae = document.activeElement, keep = ae && ae.dataset && ae.dataset.cpkSc;
      render();
      const ch = champion(c);
      if (ch && ch !== had) { confetti(); toast(`🏆 ${chT(c)}: ${chN(c)}!`); return }
      const all = [...root.querySelectorAll("[data-cpk-sc]")];
      if (keep) { const x = all.find(i => i.dataset.cpkSc === keep); if (x) { x.focus(); try { x.select() } catch (e) { } } }
      else if (go) { const i = all.findIndex(x => x.dataset.cpkSc === key), nx = all.slice(i + 1).find(x => !x.disabled && x.value === ""); if (nx) nx.focus() }
    }, 0);
  }
  function shareText(c) {
    const ch = champion(c); let t = `${c.e} ${c.name}\n`;
    if (ch) t += `🏆 ${chT(c)}: ${chN(c)}\n`;
    if (c.fmt === "pontos") t += "\n📊 Classificação:\n" + tableP(c).map(r => `${r.ps}. ${tn(c, r.id)} — ${nf(r.p)} pts (${c.cfg.rules.map(x => `${nf(r.r[x.id] || 0)} ${x.n.toLowerCase()}`).join(", ")}${balOf(c) ? `, ${BAL[balOf(c).t][1]} ${balF(balOf(c).t, r.bal)}` : ""})`).join("\n") + "\n";
    if (isAc(c)) t += MOD(c) ? MOD(c).texto(c) : "";
    if (c.fmt === "liga") t += "\n📊 Classificação:\n" + table(c, c.matches, c.teams.map(x => x.id)).map((r, i) => `${r.ps || i + 1}. ${tn(c, r.id)} — ${r.p} pts (${r.v}V ${r.e}E ${r.d}D, ${isKd(c) ? "KD" : "saldo"} ${sgT(c, r)})`).join("\n");
    if (c.fmt === "grupos") gLetters(c).forEach(l => { t += `\nGrupo ${l}:\n` + table(c, c.matches.filter(m => m.st === "g" + l), groupIds(c, l)).map((r, i) => `${r.ps || i + 1}. ${tn(c, r.id)} — ${r.p} pts`).join("\n") + "\n" });
    if (c.ko) c.ko.rounds.forEach((r, i) => { const ls = r.filter(m => m.a != null && m.b != null).map(m => `${tn(c, m.a)} ${m.sa ?? "–"} × ${m.sb ?? "–"} ${tn(c, m.b)}${m.pa != null && m.sa === m.sb ? ` (pên. ${m.pa}×${m.pb})` : ""}`); if (ls.length) t += `\n⚔️ ${rName(c.ko.rounds.length, i)}:\n${ls.join("\n")}\n` });
    if (hasPen(c)) t += "\n⚠️ Punições:\n" + c.pen.filter(p => p.p && penVale(c, p)).map(p => `${tn(c, p.t)}: −${nf(p.p)} pts${p.m || p.why ? ` (${p.m || p.why})` : ""}`).join("\n") + "\n";
    if (S.ro) t += `\n${location.href}\n`; else if (pubs[c.id] === true) t += `\nTabela completa: ${linkPub(c)}\n`; return t + "\n(feito no Criador de Campeonato do Jogos Enzola)";
  }

  function mount(el, sub) {
    S.ro = 0; root = el; load(); pk.navC = false; try { S.form = JSON.parse(localStorage.getItem(RF()) || "null") } catch (e) { S.form = null } if (S.form && (!S.form.pts || typeof S.form.names !== "string")) S.form = null; devolve(); S.view = S.view === "camp" && cur() ? "camp" : S.view === "eu" ? "eu" : "home"; sub = String(sub || ""); const cid0 = sub.split("/")[0]; S.want = cid0 === "meus" ? "" : cid0; if (cid0 === "meus") { S.view = "eu"; euFaz(E => E.busca()) } if (cid0 && S.list.some(c => c.id === cid0)) { openCamp(cid0); S.want = "" }
    render(); cloud().then(pull); const sp = String(sub || "").split("/")[1]; S.wantT = sp === "avisos" ? "avisos" : ""; if (S.wantT && cur() && cur().id === cid0) { S.tab = S.wantT; S.wantT = ""; render() } clearInterval(poll); poll = setInterval(() => { if (root && !document.hidden) pull() }, 12000);
  }
  function stop() { fechaDlg(); root = null; clearInterval(poll) }
  /* de onde a pessoa veio: o Voltar da ferramenta e o do celular usam a mesma pilha */
  const estou = () => ({ sub: S.sub, tv: S.tv, tab: S.tab, ds: S.ds, it: S.it, y: scrollY });
  function volta1() { const z = S.pil.pop(); if (z) { S.sub = z.sub; S.tv = z.tv; S.tab = z.tab; S.ds = z.ds; S.it = z.it } else S.sub = null; S.pick = ""; render(); if (z && !S.sub) scrollTo(0, z.y); else root.scrollIntoView({ block: "start" }) }
  const dentro = () => { if (!root || !document.body.contains(root)) return false; if (S.view === "new") return true; if (S.view !== "camp") return false; return !S.ro || !!S.sub || S.tab !== "tabela" || !!S.tv };
  function volta() { const c = cur(); if (S.view === "new") S.view = "home"; else if (MOD(c) && MOD(c).volta()) { } else if (S.av) S.av = null; else if (S.sub) return volta1(); else if (S.pick) S.pick = ""; else if (c && S.tab !== abas(c)[0][0]) { S.tab = ""; S.pil = [] } else if (S.tv) S.tv = ""; else if (!S.ro) S.view = S.eu0 ? "eu" : "home"; render(); root.scrollIntoView({ block: "start" }) }
  function novoAv(c, k, t) { const F = c.quedas ? feitas(c) : []; S.av = k === "pun" ? { k, t: t || "", p: null, q: F.length ? c.quedas[F[F.length - 1]].id : "", w: "", pub: 1 } : { k, t0: TAV[k][2], x: TAV[k][3] }; S.tab = "avisos"; S.sub = null; S.pil = []; S.pick = ""; render(); root.scrollIntoView({ block: "start" }) }
  async function avAcao(c, s0) {
    const i = s0.indexOf(":"), k = s0.slice(0, i), id = s0.slice(i + 1), p = (c.pen || []).find(x => x.id === id), v = (c.av || []).find(x => x.id === id), edita = o => { S.av = o; render(); root.scrollIntoView({ block: "start" }) };
    if ((k === "edp" || k === "pub") && p) return edita({ id, k: "pun", t: p.t, p: p.p || null, q: p.q || "", w: p.m || p.why || "", adv: p.adv ? 1 : 0, pub: k === "pub" ? 1 : p.pub ? 1 : 0 }); if (k === "ed" && v) return edita({ id, k: v.k, t0: v.t, x: v.x, q: v.q || "", d: v.d, h: v.h, fix: v.fix });
    if (k === "off" && p) { if (p.off) delete p.off; else { if (!(await PERG(`Anular a ${penNm(p).toLowerCase()} de ${tn(c, p.t)}? ${p.adv ? "O" : `Os ${nf(p.p)} pontos voltam, e o`} comunicado continua, marcado como anulado.`))) return; p.off = Date.now() } toast(p.off ? `${penNm(p)} anulada.` : `A ${penNm(p).toLowerCase()} voltou a valer.`) }
    else if (k === "fix" && v) { if (v.fix) delete v.fix; else v.fix = 1 } else if (k === "del") { if (!(await PERG(p ? p.adv ? "Apagar esta advertência? O comunicado some." : "Apagar esta punição? Os pontos voltam e o comunicado some." : "Apagar este comunicado?"))) return; if (p) c.pen = c.pen.filter(x => x !== p); else c.av = (c.av || []).filter(x => x !== v) }
    else if (k === "esc") { const I = id.split(","); c.cfg.nx = (c.cfg.nx || []).filter(x => !I.includes(x)).concat(I).slice(-200); toast("Notícia escondida.") } else if (k === "mos") delete c.cfg.nx; else if (k === "tip") { liga(c, id, false); return }
    touch(c); render();
  }
  function liga(c, k, on) { const L = (c.cfg.na || []).filter(x => x !== k); if (!on) L.push(k); if (L.length) c.cfg.na = L; else delete c.cfg.na; touch(c); render(); toast(`${TNA[k][0]}: ${on ? "ligada" : "desligada"}.`) }
  /* mudar a pontuação: no formulário de criação ou no campeonato aberto */
  function editRules(fn, draw = true) { const n = S.view === "new", c = cur(), o = n ? S.form : c && c.cfg; if (!o) return; fn(o); if (!n) touch(c); if (draw) render() }
  document.addEventListener("click", async e => {
    if (!root || !document.body.contains(root)) return; let b;
    root.querySelectorAll(".cpk-mn[open]").forEach(d => { if (!d.contains(e.target) || e.target.closest("[data-cpk-avx]")) d.open = false });
    if (e.target.closest("[data-cpk-dx]")) return void fechaDlg();
    if ((b = e.target.closest("[data-cpk-tq]"))) { const c = cur(), o = sort0(c), id = b.dataset.cpkTq; o.on = o.on.includes(id) ? o.on.filter(x => x !== id) : o.on.concat(id); sort0(c, o); render(); const n = root.querySelector(`[data-cpk-tq="${id}"]`); if (n) n.focus({ preventScroll: true }); return }
    if ((b = e.target.closest("[data-cpk-pe]"))) { const id = b.dataset.cpkPe; S.pe = S.pe === id ? "" : id; render(); const n = root.querySelector(`[data-cpk-pe="${id}"]`); if (n) { n.focus({ preventScroll: true }); const y = n.getBoundingClientRect().top; if (y < 60 || y > innerHeight * .7) n.parentElement.scrollIntoView({ block: "center" }) } return }
    if ((b = e.target.closest("[data-cpk-tqm]"))) { const c = cur(), o = sort0(c), k = b.dataset.cpkTqm; o.m = k; sort0(c, o); render(); const n = root.querySelector(`[data-cpk-tqm="${k}"]`); if (n) n.focus({ preventScroll: true }); return }
    if ((b = e.target.closest("[data-cpk-ft]"))) return ftDlg(b.dataset.cpkFt);
    if ((b = e.target.closest("[data-cpk-ftx]"))) { const id = b.dataset.cpkFtx; fechaDlg(); if (ftMuda(id, "")) toast("Foto removida."); return }
    if ((b = e.target.closest("[data-cpk-ftp]"))) { const id = b.dataset.cpkFtp; fechaDlg(); if (ftMuda(id, null)) toast("Foto original de volta."); return }
    if ((b = e.target.closest("[data-cpk-fok]"))) return void ftSalva(b);
    if ((b = e.target.closest("[data-cpk-nt]"))) return notaDlg(cur(), b.dataset.cpkNt);
    if (e.target.closest(".cpk-dlg [data-cpk-pav],.cpk-dlg [data-cpk-sub],.cpk-dlg [data-cpk-pun]")) fechaDlg();
    if ((b = e.target.closest("[data-eu]")) && window.PKEU) return window.PKEU.click(b);
    if ((b = e.target.closest("[data-wr],[data-br]")) && MOD(cur())) return MOD(cur()).click(b, cur());
    if ((b = e.target.closest("[data-cpk-pn]"))) { const c = cur(), id = b.dataset.cpkPn; return dlg(`${(c.pen || []).some(p => p.t === id && p.adv && (p.pub || !S.ro)) ? "Punições e advertências" : "Punições"} de ${tn(c, id)}`, `${penHist(c, id)}<div class="cpk-acts"><button class="btn ghost sm" data-cpk-pav>Ver todos os comunicados</button></div>`) }
    if (e.target.closest("[data-cpk-pav]")) { S.tab = "avisos"; S.sub = null; S.pil = []; S.avf = ""; render(); return root.scrollIntoView({ block: "start" }) }
    if ((b = e.target.closest("[data-cpk-go]"))) { const g = b.dataset.cpkGo, [k, a] = g.split(":"), de = estou(); S.tab = "tabela"; S.sub = null; if (k === "semana" || k === "premios") { S.tv = "dest"; S.ds = k === "semana" ? "semana" : "pre"; S.sw = a || ""; S.pil = [] } else { if (k === "info") S.it = ""; S.pil = [de]; S.sub = { k, a } } S.pick = ""; render(); return root.scrollIntoView({ block: "start" }) }
    if (e.target.closest("[data-cpk-m0]")) { const c = cur(), o = esc0("tab", c); delete o.m; esc0("tab", c, o); return render() }
    if ((b = e.target.closest("[data-cpk-jogo]"))) { S.sub = { k: "jogo", a: b.dataset.cpkJogo }; return render() }
    if ((b = e.target.closest("[data-cpk-rt]"))) { S.sub = { k: "retro", a: b.dataset.cpkRt }; return render() }
    if ((b = e.target.closest("[data-cpk-ds]"))) { S.ds = b.dataset.cpkDs; return render() }
    if ((b = e.target.closest("[data-cpk-sw]"))) { S.sw = b.dataset.cpkSw; return render() }
    if ((b = e.target.closest("[data-cpk-cdo]"))) { const [k, v] = b.dataset.cpkCdo.split(":"); S.cd[k] = k === "cor" ? +v : v; return render() }
    if ((b = e.target.closest("[data-cpk-avf]"))) { S.avf = b.dataset.cpkAvf; S.avn = 0; return render() }
    if (e.target.closest("[data-cpk-avm]")) { S.avn++; return render() }
    if ((b = e.target.closest("[data-cpk-avn]"))) { if (b.dataset.cpkAvn === "x") { S.av = null; return render() } novoAv(cur(), "geral"); const i = root.querySelector("[data-cpk-avk]"); if (i) i.focus(); return }
    if ((b = e.target.closest("[data-cpk-mot]"))) { const i = root.querySelector("[data-cpk-avform] [name=w]"); i.value = b.dataset.cpkMot; S.av.w = i.value; i.focus(); i.dispatchEvent(new Event("input", { bubbles: true })); return }
    if ((b = e.target.closest("[data-cpk-avx]"))) return avAcao(cur(), b.dataset.cpkAvx);
    if ((b = e.target.closest("[data-cpk-des]"))) return desfaz(cur(), b.dataset.cpkDes);
    if ((b = e.target.closest("[data-cpk-acc]"))) { const k = b.dataset.cpkAcc, on = !S.open[k]; if (on && AJ.includes(k)) AJ.forEach(x => { S.open[x] = false }); S.open[k] = on; render(); const n = root.querySelector(`[data-cpk-acc="${k}"]`); if (n && on) { n.focus({ preventScroll: true }); const y = n.getBoundingClientRect().top; if (y < 60 || y > innerHeight * .7) (AJ.includes(k) ? n : n.parentElement).scrollIntoView({ block: "start" }) } return }
    if ((b = e.target.closest("[data-cpk-sort]"))) { const k = b.dataset.cpkSort; if (b.dataset.cpkRst != null) S.asc = false; else S.asc = S.sort === k ? !S.asc : false; S.sort = k; return render() }
    if ((b = e.target.closest("[data-cpk-it]"))) { S.it = b.dataset.cpkIt; return render() }
    if ((b = e.target.closest("[data-cpk-evo]"))) { S.evo = b.dataset.cpkEvo; return render() }
    if ((b = e.target.closest("[data-cpk-tv]"))) { S.tv = b.dataset.cpkTv; return render() }
    if ((b = e.target.closest("[data-cpk-sub]"))) { const [k, a, z] = b.dataset.cpkSub.split(":"); if (!k) return void volta1(); S.pil = S.pil.concat(estou()).slice(-20); if (k === "info" && !(S.sub && S.sub.k === "info")) S.it = ""; S.sub = k ? { k, a, ...(z ? { b: z } : {}) } : null; S.pick = ""; render(); if (k) root.scrollIntoView({ block: "start" }); return }
    if ((b = e.target.closest("[data-cpk-pick]"))) { S.pick = S.pick === b.dataset.cpkPick ? "" : b.dataset.cpkPick; return render() }
    if ((b = e.target.closest("[data-cpk-col]"))) { const c = cur(), [w, ...z] = b.dataset.cpkCol.split("|"), k = z.join("|"), o = esc0(w, c); if (k === "*") return esc0(w, c, null), render(); if (k === "=") { o.c = colsTab(c).map(x => x.k); esc0(w, c, o); return render() } o.c = o.c.includes(k) ? o.c.filter(x => x !== k) : o.c.concat(k); if (!o.c.length) { toast("Deixe pelo menos uma estatística."); return } if (o.o && o.o !== "p" && !o.c.includes(o.o)) o.o = "p"; esc0(w, c, o); return render() }
    if ((b = e.target.closest("[data-cpk-roda]"))) { const c = cur(), o = esc0("vs", c); o.r = o.r === 0 ? 1 : 0; esc0("vs", c, o); return render() }
    if ((b = e.target.closest("[data-cpk-ffm]"))) { const c = cur(); c.cfg.ff = +b.dataset.cpkFfm; semear(c); touch(c); return render() }
    if ((b = e.target.closest("[data-cpk-in]"))) { const [id, v] = b.dataset.cpkIn.split(":"), r = S.revs.find(x => x.id === id); if (r) r.in = v === "1"; return render() }
    if ((b = e.target.closest("[data-cpk-mvp]"))) { const [id, i] = b.dataset.cpkMvp.split(":"), r = S.revs.find(x => x.id === id); if (r) { const x = r.m.rows[+i], v = !x.mvp; r.m.rows.forEach(y => { if (y.lado === x.lado) y.mvp = 0 }); x.mvp = v ? 1 : 0 } return render() }
    if ((b = e.target.closest("[data-cpk-fix]"))) { const c = cur(), k = b.dataset.cpkFix; corrige(c, diferencas(c).filter(x => x.f && `${x.q}|${x.t}|${x.f}` === k)); return render() }
    if ((b = e.target.closest("[data-cpk-ped]"))) { const c = cur(), q = c.quedas.find(x => (x.ps || []).some(p => p.id === b.dataset.cpkPed)), p = q && q.ps.find(x => x.id === b.dataset.cpkPed); if (!p) return; const rows = Object.entries(p.r).map(([t, L]) => ({ nm: "", lado: L[0], t, x: [...L.slice(1, 9), L[SI.cap] == null ? null : L[1] ? Math.round(L[SI.cap] / L[1] * 1e4) / 100 : 0], pc: [], mvp: L[SI.mvp] })).sort((a, b) => a.lado - b.lado); [0, 1].forEach(l => { for (let n = rows.filter(x => x.lado === l).length; n < 4; n++) rows.push(vazia(l)) }); S.revs = S.revs.filter(r => !r.man && !r.edit); S.revs.unshift({ id: uid(), cid: c.id, mode: "ff", edit: p.id, q: q.id, in: !!p.in, pids: [], dup: -1, m: { mid: p.mid, at: p.at, s: p.s.slice(), rows, bad: {}, msgs: [] } }); S.tab = "lancar"; S.sub = null; S.pil = []; S.q = q.id; render(); root.scrollIntoView({ block: "start" }); return }
    if ((b = e.target.closest("[data-cpk-pmd]"))) { const c = cur(), id = b.dataset.cpkPmd, q = c.quedas.find(x => (x.ps || []).some(p => p.id === id)); if (!q || !(await PERG(q.ps.find(p => p.id === id).in ? "Apagar os detalhes desta partida? Os pontos da tabela não mudam." : "Apagar esta partida? As kills, mortes e pontos dela saem da tabela."))) return; q.ps = q.ps.filter(p => p.id !== id); soltaPrints(c, p => p.m === id); touch(c); return render() }
    if ((b = e.target.closest("[data-cpk-st]"))) return passo(+b.dataset.cpkSt);
    if ((b = e.target.closest("[data-cpk-dup]"))) { const c = S.list.find(x => x.id === b.dataset.cpkDup); if (c) duplica(c); return }
    if ((b = e.target.closest("[data-cpk-arq]"))) { const id = b.dataset.cpkArq, c = S.list.find(x => x.id === id); if (!c) return; const v = !arquivado(c), poe = x => { S.arq[id] = [Date.now(), x ? 1 : 0]; save(); render() }; poe(v); PKU.undo(v ? "Campeonato arquivado." : "Campeonato de volta à lista.", () => poe(!v)); return }
    if ((b = e.target.closest("[data-cpk-open]"))) { S.eu0 = 0; openCamp(b.dataset.cpkOpen); return render() }
    if ((b = e.target.closest("[data-cpk-pre]"))) { setCfg(S.form, b.dataset.cpkPre); return render() }
    if ((b = e.target.closest("[data-cpk-dia]"))) { const d = b.dataset.cpkDia === "1"; return editRules(o => { if (o.dia === d) return; o.dia = d; if (d && /^(queda|rodada|partida)$/i.test(o.unit)) o.unit = "Dia"; else if (!d && /^dia$/i.test(o.unit)) o.unit = "Partida" }) }
    if ((b = e.target.closest("[data-cpk-bal]"))) { const k = b.dataset.cpkBal; return editRules(o => { if (k !== (o.bal ? o.bal.t : "")) setBal(o, k, S.view === "new" ? null : cur()) }) }
    if ((b = e.target.closest("[data-cpk-sg]"))) { const k = b.dataset.cpkSg; return editRules(o => { if (k) o.sg = k; else delete o.sg }) }
    if (e.target.closest("[data-cpk-radd]")) return editRules(o => o.rules.push({ id: uid(), n: "Critério", v: 1 }));
    if ((b = e.target.closest("[data-cpk-rdel]"))) { const id = b.dataset.cpkRdel; if (S.view !== "new" && cur().quedas.some(q => Object.values(q.r).some(x => x.v && x.v[id])) && !(await PERG("Este critério já tem números lançados. Tirar mesmo assim?"))) return; return editRules(o => { o.rules = o.rules.filter(r => r.id !== id); if (o.bal && [o.bal.a, o.bal.b].includes(id)) delete o.bal }) }
    if ((b = e.target.closest("[data-cpk-padd]"))) { const k = +b.dataset.cpkPadd; return editRules(o => { if (k > 0) { if (o.pos.length < 60) o.pos.push(0) } else o.pos.pop() }) }
    if ((b = e.target.closest("[data-cpk-q]"))) { S.q = b.dataset.cpkQ; S.tab = "lancar"; S.sub = null; S.pil = []; return render() }
    if ((b = e.target.closest("[data-cpk-na]"))) { const c = cur(), q = curQ(c), t = b.dataset.cpkNa; if (q.r[t] && q.r[t].na) delete q.r[t]; else q.r[t] = { na: 1 }; touch(c); return render() }
    if ((b = e.target.closest("[data-cpk-tdel]"))) return removeTeam(cur(), b.dataset.cpkTdel);
    if ((b = e.target.closest("[data-cpk-back]"))) { const c = cur(); c.ko.out = (c.ko.out || []).filter(x => x !== b.dataset.cpkBack); koSync(c.ko); touch(c); return render() }
    if ((b = e.target.closest("[data-cpk-adv]")) && S.av) { avLe(b.closest("form")); S.av.adv = +b.dataset.cpkAdv; render(); const i = root.querySelector(`[data-cpk-adv="${S.av.adv}"]`); if (i) i.focus({ preventScroll: true }); return }
    if ((b = e.target.closest("[data-cpk-pun]"))) { novoAv(cur(), "pun", b.dataset.cpkPun); const i = root.querySelector("[data-cpk-avform] [name=p]"); if (i) i.focus(); return }
    if (e.target.closest("[data-cpk-pver]")) { S.tab = "avisos"; S.avf = "pun"; S.sub = null; render(); return root.scrollIntoView({ block: "start" }) }
    if ((b = e.target.closest("[data-cpk-traz]"))) { const c = cur(); traz(c, b.dataset.cpkTraz); touch(c); render(); toast("De volta à tabela."); return }
    if ((b = e.target.closest("[data-cpk-madd]"))) { const c = cur(); b.disabled = true; return void setMods(c, (S.meta[c.id] ? S.meta[c.id].mods : []).concat(b.dataset.cpkMadd)) }
    if ((b = e.target.closest("[data-cpk-mdel]"))) { const c = cur(); return void setMods(c, S.meta[c.id].mods.filter(x => x !== b.dataset.cpkMdel)) }
    if ((b = e.target.closest("[data-cpk-pread]"))) { const c = cur(), p = c.prints.find(x => x.id === b.dataset.cpkPread); if (!p) return; if (p.st === "ok" && p.q) S.tgt = p.q; return void readPrints(c.id, [p.id]) }
    if ((b = e.target.closest("[data-cpk-solto]"))) { const c = cur(), p = c.prints.find(x => x.id === b.dataset.cpkSolto); if (!p) return; const m = p.m; c.prints.forEach(x => { if (x.st === "solto" && (x === p || (m && x.m === m))) x.st = "novo" }); touch(c); render(); toast("Prints prontos. Toque em Ler prints pendentes."); return }
    if ((b = e.target.closest("[data-cpk-pdel]"))) { const c = cur(), p = c.prints.find(x => x.id === b.dataset.cpkPdel); if (!p || !(await PERG("Apagar este print? Os pontos já lançados continuam."))) return; c.prints = c.prints.filter(x => x !== p); hmRemoveFile(p.url); touch(c); return render() }
    if ((b = e.target.closest("[data-cpk-rok]"))) { const r = S.revs.find(x => x.id === b.dataset.cpkRok); if (r) applyRev(r); return }
    if ((b = e.target.closest("[data-cpk-rno]"))) { const r = S.revs.find(x => x.id === b.dataset.cpkRno), c = cur(); S.revs = S.revs.filter(x => x !== r); if (r && r.mode === "ff" && r.pids.length && c) { c.prints = (c.prints || []).filter(p => { if (!r.pids.includes(p.id) || p.st === "ok") return true; if (p.by === (user && user.id)) hmRemoveFile(p.url); return false }); touch(c) } return render() }
    if ((b = e.target.closest("[data-cpk-tab]"))) { if (MOD(cur())) { const w = MOD(cur()).W; w.who = w.pid = w.tela = "" } S.tab = b.dataset.cpkTab; S.sub = null; S.pil = []; S.pick = ""; S.av = null; return render() }
    if ((b = e.target.closest("[data-cpk-rd]"))) { S.rd = +b.dataset.cpkRd; return render() }
    if ((b = e.target.closest("[data-cpk-e]"))) { S.form.e = b.dataset.cpkE; S.form.em = 1; return render() }
    if ((b = e.target.closest("[data-cpk-tp]"))) { const f = S.form, rk = b.dataset.cpkTp === "rank"; if (rk !== isAc(f)) { if (rk) { f.fa = f.fmt; f.fmt = "br" } else f.fmt = f.fa || "liga"; render() } return }
    if ((b = e.target.closest("[data-cpk-fm]"))) { const f = S.form, id = b.dataset.cpkFm, M = f.mods || []; f.mods = M.includes(id) ? M.filter(x => x !== id) : M.concat(id); return render() }
    if ((b = e.target.closest("[data-cpk-fmt]"))) { const f = S.form; f.fmt = b.dataset.cpkFmt; if (!f.em) f.e = f.fmt === "pontos" ? "🎯" : "⚽"; else if (f.e === "🎯" && f.fmt !== "pontos") f.e = "🏆"; return render() }
    if ((b = e.target.closest("[data-cpk-fr]"))) { poe(S.form, [{ n: b.dataset.cpkFr, al: "" }]); return render() }
    if ((b = e.target.closest("[data-cpk]"))) {
      const a = b.dataset.cpk, c = cur();
      if (a === "new") { if (!(await podeNovo())) return; newForm(); render(); root.scrollIntoView({ block: "start" }) }
      else if (a === "cont") { S.view = "new"; render() } else if (a === "desc") { const f = S.form; S.form = null; clearTimeout(rasc.t); try { localStorage.removeItem(RF()) } catch (x) { } render(); PKU.undo("Rascunho descartado.", () => { S.form = f; guardaForm(); render() }) }
      else if (a === "verarq") { S.verArq = !S.verArq; render() }
      else if (a === "home") { S.view = S.eu0 ? "eu" : "home"; render() }
      else if (a === "create") criar();
      else if (a === "copy" && c) { const t = shareText(c); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("📋 Texto copiado!"), () => toast("Não consegui copiar.")) }
      else if (a === "share" && c) { const t = shareText(c); if (navigator.share) navigator.share({ title: c.name, text: t }).catch(() => { }); else window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener") }
      else if (a === "ren" && c) { const n = await pkAsk("Novo nome do campeonato", c.name); if (n && n.trim()) { c.name = n.trim().slice(0, 60); touch(c); render() } }
      else if (a === "del" && c) { if (!(await PERG(`Apagar "${c.name}"? Não dá para desfazer.`))) return; const go = () => { if (!S.meta[c.id]) S.del[c.id] = Date.now(); S.list = S.list.filter(x => x.id !== c.id); delete S.meta[c.id]; S.view = "home"; save(); render() }; if (!S.meta[c.id]) go(); else sb.from("camps").delete().eq("id", c.id).then(({ error }) => error ? toast("Não consegui apagar agora.") : go()) }
      else if (a === "fim" && c) { if (!c.fim && !(await PERG(`Encerrar "${c.name}"? ${(z => z.length > 1 ? `Há empate em tudo: o título fica dividido entre ${chN({ ...c, fim: true })}.` : `O campeão será ${tn(c, z[0])}.`)(champs({ ...c, fim: true }))} Você pode reabrir depois.`))) return; c.fim = !c.fim; if (c.fim) c.fimAt = Date.now(); else delete c.fimAt; touch(c); render(); const ch = champion(c); if (ch) { confetti(); toast(`🏆 ${chT(c)}: ${chN(c)}!`) } }
      else if (a === "xlsx" && c) euFaz(E => E.planilha(c)); else if (a === "eu" || a === "lista") { S.view = a === "eu" ? "eu" : "home"; render(); if (a === "eu") euFaz(E => E.busca()) } else if (a === "contas" && c) ligaConta(c, contaIguais(c));
      else if ((a === "tqall" || a === "tqnone") && c) { const o = sort0(c); o.on = a === "tqall" ? c.teams.map(t => t.id) : []; sort0(c, o); render() }
      else if ((a === "tqgo" || a === "tqre") && c) { const o = sort0(c), an = a === "tqre" ? o.H[0] : null, H = an ? o.H.slice(1) : o.H, ch = h => [h.A, h.B].map(x => x.slice().sort().join()).sort().join("|"); let h = null; for (let i = 0; i < 12; i++) { h = sorteia(c, o, H); if (!h || !an || ch(h) !== ch(an)) break } if (!h) return; o.H = [h, ...H].slice(0, 30); sort0(c, o); render(); tqAnima() }
      else if (a === "tqclr" && c) { const o = sort0(c); o.H = []; sort0(c, o); render() }
      else if (a === "tqcp" && c) { const o = sort0(c), h = o.H[0]; if (!h) return; const N = L => L.map(x => tn(c, x)).join("\n"), t = `${o.H.length > 1 ? `${o.H.length}ª partida\n\n` : ""}Time A\n${N(h.A)}\n\nTime B\n${N(h.B)}${h.F && h.F.length ? `\n\nDe fora: ${h.F.map(x => tn(c, x)).join(", ")}` : ""}`; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Times copiados. É só colar no grupo."), () => toast("Não consegui copiar.")) }
      else if (a === "reenvia" && c) { if (run[c.id]) run[c.id].off = 0; push(c.id); render() }
      else if (a === "cdbaixa" && c && S.sub) { b.disabled = true; cardArq(c).then(([f, n]) => { pkDownload(f, n); toast("Card baixado!") }, e => { console.error(e); toast("Não consegui criar o card.") }).then(() => { b.disabled = false }) }
      else if (a === "cdstory" && c && S.sub) { b.disabled = true; cardStory(c).catch(e => { console.error(e); toast("Não consegui montar o story.") }).then(() => { b.disabled = false }) }
      else if (a === "cdenvia" && c && S.sub) { cardArq(c).then(async ([f, n]) => { const F = new File([f], n, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [F] })) await navigator.share({ files: [F], title: c.name }); else { pkDownload(f, n); toast("Este aparelho não compartilha imagem direto: o card foi baixado.") } }).catch(e => { if (e && e.name !== "AbortError") toast("Não consegui compartilhar. Use Baixar card.") }) }
      else if (["jbaixa", "jenvia", "rbaixa", "rtudo", "renvia", "rstory"].includes(a) && c && S.sub) {
        b.disabled = true; const i = +S.sub.a || 0; (async () => {
          if (a === "rstory") { const cv = await retPinta(document.createElement("canvas"), c, retDados(c)[i]), z = await cvBlob(cv, "image/jpeg", .9); stNovo([z]); return }
          const A = a[0] === "j" ? await jorArq(c) : await retArq(c, a === "rbaixa" ? i : null); if (/envia/.test(a)) return envia(c, A); await baixaT(A); toast(a === "jbaixa" ? "Jornal baixado!" : A.length > 1 ? `${A.length} imagens baixadas!` : "Imagem baixada!");
        })().catch(e => { if (e && e.name === "AbortError") return; console.error(e); toast("Não consegui criar a imagem. Tente de novo.") }).then(() => { b.disabled = false });
      }
      else if (a === "turma") { const f = S.form, k = f.ff || isBR(f); poe(f, TURMA.filter(p => p[1]).map(p => ({ n: p[0], al: k ? p.slice(1).join(", ") : "" }))); render() }
      else if (a === "rdfoto" && c && S.sub) { const i = c.quedas.findIndex(q => q.id === S.sub.a); if (i < 0) return; b.disabled = true; rodadaFoto(c, i).then(f => { pkDownload(f, `${pkSafeName(`${c.name} ${qName(c, i)}`)}.png`); toast("Foto do resumo baixada!") }, e => { console.error(e); toast("Não consegui criar a foto.") }).then(() => { b.disabled = false }) }
      else if ((a === "fdia" || a === "fduas") && c) {
        const i = fotoDiaQ(c); if (i == null) return; b.disabled = true;
        (async () => { if (a === "fduas") { pkDownload(await photo(c), `${pkSafeName(c.name)}.png`); await new Promise(ok => setTimeout(ok, 900)) } pkDownload(await rodadaFoto(c, i), `${pkSafeName(`${c.name} ${qName(c, i)}`)}.png`) })()
          .then(() => toast(a === "fduas" ? "🖼️ As duas fotos foram baixadas!" : "🖼️ Foto do dia baixada!"), e => { console.error(e); toast("Não consegui criar a foto.") }).then(() => { b.disabled = false });
      }
      else if (a === "pubon" && c) pubMuda(c, true); else if (a === "puboff" && c) { if ((await PERG("Desligar o link? Quem tem o endereço para de ver a tabela."))) pubMuda(c, false) }
      else if (a === "pubcop" && c) (navigator.clipboard ? navigator.clipboard.writeText(linkPub(c)) : Promise.reject()).then(() => toast("Link copiado!"), () => toast("Toque no endereço para copiar."))
      else if (a === "vsfoto" && c && S.sub) { const A = S.sub.a, Z = S.sub.b; b.disabled = true; vsFoto(c, A, Z).then(f => { pkDownload(f, `${pkSafeName(`${tn(c, A)} x ${tn(c, Z)}`)}.png`); toast("Foto do comparativo baixada!") }, e => { console.error(e); toast("Não consegui criar a foto.") }).then(() => { b.disabled = false }) }
      else if (a === "fixall" && c) { const D = diferencas(c).filter(x => x.f); if ((await PERG(`Corrigir ${D.length} ${D.length === 1 ? "número" : "números"} da tabela com o que está nos prints?`))) { corrige(c, D); render() } }
      else if (a === "pman" && c) { S.revs = S.revs.filter(r => !r.man && !r.edit); S.revs.unshift({ id: uid(), cid: c.id, mode: "ff", man: 1, q: curQ(c) ? curQ(c).id : "new", in: false, pids: [], dup: -1, m: { mid: "", at: null, s: [null, null], rows: [0, 0, 0, 0, 1, 1, 1, 1].map(vazia), bad: {}, msgs: [] } }); render(); root.scrollIntoView({ block: "start" }) }
      else if (a === "ler" && c) readFF(c.id, (c.prints || []).filter(p => p.st === "novo" && !S.revs.some(r => r.pids && r.pids.includes(p.id))).map(p => p.id));
      else if (a === "limpa" && c) { if (!(await PERG("Apagar os prints que ainda não foram lançados?"))) return; const usa = p => p.st !== "novo" || S.revs.some(r => r.pids && r.pids.includes(p.id)); (c.prints || []).filter(p => !usa(p) && p.by === (user && user.id)).forEach(p => hmRemoveFile(p.url)); c.prints = (c.prints || []).filter(usa); telasDe[c.id] = []; touch(c); render() }
      else if (a === "foto" && c) { b.disabled = true; photo(c).then(f => { pkDownload(f, `${pkSafeName(c.name)}.png`); toast("🖼️ Foto da tabela baixada!") }, () => toast("Não consegui criar a foto.")).then(() => { b.disabled = false }) }
      else if (a === "qadd" && c) { if (c.quedas.length >= 366) return; const hj = c.cfg.dia ? diaDe(Date.now()) : "", ja = hj && c.quedas.find(x => qDia(c, x) === hj); if (ja) { S.q = ja.id; render(); toast("A rodada de hoje já existe. Para outro dia, mude a data dela ou escolha outra rodada."); return } const q = { id: uid(), r: {}, ...(hj ? { d: hj } : {}) }; c.quedas.push(q); S.q = q.id; touch(c); render() }
      else if (a === "qna" && c) { const q = curQ(c); c.teams.forEach(t => { if (!has(ent(c, q, t.id))) q.r[t.id] = { na: 1 } }); touch(c); render() }
      else if (a === "qdel" && c) { const q = curQ(c); if (qDone(q) && !(await PERG("Apagar esta rodada e os pontos dela?"))) return; c.quedas = c.quedas.filter(x => x !== q); soltaPrints(c, p => p.q === q.id); S.q = ""; touch(c); render() }
      else if (a === "leave" && c) { if (!(await PERG(`Sair da moderação de "${c.name}"?`))) return; sb.rpc("camp_leave", { p_id: c.id }).then(({ error }) => { if (error) { toast("Não consegui sair agora."); return } drop(c.id); S.view = "home"; render() }) }
    }
  });
  document.addEventListener("change", e => {
    if (!root || !document.body.contains(root)) return; const t = e.target;
    if (e.target.matches("[data-cpk-tqx]")) { const c = cur(), o = sort0(c); o.mix = e.target.checked ? 1 : 0; sort0(c, o); return }
    if (t.matches("[data-cpk-sc]")) return setScore(t);
    const D = t.dataset, c = cur();
    if (MOD(c) && MOD(c).change(t, c)) return;
    if (D.cpkFtf) { const f = t.files[0]; t.value = ""; return ftAbre(D.cpkFtf, f) }
    if (D.cpkEn) return setEntry(t);
    if (t.closest("[data-cpk-avform]") && S.av) { avLe(t.form); if ("cpkAvk" in D) { const a = S.av, k0 = a.k, k = t.value; if (k === "pun") { novoAv(c, "pun"); return } if (k0 === "pun" || !a.t0 || a.t0 === (TAV[k0] || [])[2]) a.t0 = TAV[k][2]; if (k0 === "pun" || !a.x || a.x === (TAV[k0] || [])[3]) a.x = TAV[k][3]; a.k = k; t.blur(); render() } else avVe(); return }
    if (D.cpkNw && c) return liga(c, D.cpkNw, t.checked);
    if ("cpkPer" in D) { S.per = t.value; t.blur(); return render() }
    if ("cpkJd" in D) { S.sub = { k: "jornal", a: t.value }; t.blur(); return render() }
    if ("cpkCdp" in D) { S.cd.per = t.value; t.blur(); return render() }
    if ("cpkCdj" in D) { S.sub = { k: "card", a: t.value }; t.blur(); return render() }
    if ("cpkFd" in D) { S.fd = t.value; return }
    if ("cpkRs" in D) { S.sub = { k: "rodada", a: t.value }; t.blur(); return render() }
    if ("cpkMin" in D && c) { const v = Math.round(+t.value); if (t.value === "" || !(v > 0)) delete c.cfg.min; else c.cfg.min = Math.min(99, v); touch(c); t.value = c.cfg.min ?? ""; S.later = true; return }
    if ("cpkInf" in D) { S.sub = { k: "info", a: t.value }; t.blur(); return render() }
    if (D.cpkVs) { const o = { ...S.sub }, k = D.cpkVs, z = k === "a" ? "b" : "a"; if (o[z] === t.value) o[z] = o[k]; o[k] = t.value; S.sub = o; t.blur(); return render() }
    if ("cpkFo" in D && c) { const o = esc0("foto", c); o.o = t.value; esc0("foto", c, o); return }
    if ("cpkAuto" in D && c) { if (t.checked) delete c.cfg.auto; else c.cfg.auto = false; touch(c); return }
    if (D.cpkFf) {
      const [id, i, f] = D.cpkFf.split(":"), r = S.revs.find(x => x.id === id); if (!r) return;
      if (i === "q") { const iso = r.m.at && diaDe(r.m.at); r.q = t.value; S.revs.forEach(x => { if (x.mode === "ff" && x.cid === r.cid && !x.man && !x.edit && (x === r || (!x.q && t.value !== "new" && iso && x.m.at && diaDe(x.m.at) === iso))) { x.q = r.q; x.in = jaSomada(c, c.quedas.find(q => q.id === r.q), x.m.rows) } }) }
      else if (i === "s") r.m.s[+f] = num(t.value);
      else if (f === "t") r.m.rows[+i].t = t.value;
      else { const v = dec(t.value); r.m.rows[+i].x[+f] = v == null ? null : +f === 8 ? Math.min(100, Math.max(0, v)) : Math.max(0, Math.round(v)); if (r.m.bad) delete r.m.bad[i + ":" + f]; t.value = r.m.rows[+i].x[+f] == null ? "" : nf(r.m.rows[+i].x[+f]) }
      S.later = true; if (t.tagName === "SELECT") { t.blur(); render() } return;
    }
    if (D.cpkPt) { const i = +D.cpkPt, v = dec(t.value) ?? 0; t.value = nf(v); if (S.view === "new") S.form.pts[i] = v; else if (c) { c.cfg.pts[i] = v; touch(c) } return }
    if (D.cpkBs) return editRules(o => { if (o.bal) o.bal[D.cpkBs] = t.value });
    if (D.cpkRn) return editRules(o => { const r = o.rules.find(x => x.id === D.cpkRn); if (r) r.n = t.value = t.value.trim().slice(0, 24) || r.n }, false);
    if (D.cpkRv) return editRules(o => { const r = o.rules.find(x => x.id === D.cpkRv); if (r) { r.v = dec(t.value) ?? 0; t.value = nf(r.v) } }, false);
    if (D.cpkPos) return editRules(o => { const v = dec(t.value) ?? 0; o.pos[+D.cpkPos] = v; t.value = nf(v) }, false);
    if ("cpkUnit" in D) return editRules(o => { o.unit = t.value = t.value.trim().slice(0, 14) || o.unit }, false);
    if (D.cpkQd && c) { const q = c.quedas.find(x => x.id === D.cpkQd), v = t.value; if (!q || !/^20\d\d-\d\d-\d\d$/.test(v)) { if (q && !v) t.value = qDia(c, q); return } if (c.quedas.some(x => x !== q && qDia(c, x) === v)) { toast(`Já existe a rodada de ${dm(v)}.`); t.value = qDia(c, q); return } const a = apel(c, q); q.d = v; if (a) q.n = a; else delete q.n; touch(c); t.blur(); render(); toast(`Rodada de ${diaSem(v)}, ${dm(v)}.`); return }
    if ("cpkQn" in D && c) { const q = curQ(c), v = t.value.trim().slice(0, 18); if (v) q.n = v; else delete q.n; touch(c); S.later = true; return }
    if (D.cpkCt && c) { ligaConta(c, [[D.cpkCt, t.value]]); return }
    if (D.cpkNick && c) { const x = c.teams.find(y => y.id === D.cpkNick); if (!x) return; setNicks(c, x, nicks(t.value)); t.value = x.al.join(", "); S.later = true; pend(c).forEach(r => { if (r.mode === "pontos") r.rows.forEach(w => { if (!w.t) w.t = whoIs(c, [w.nm, ...w.jog], null) }); if (r.mode === "ff" && !r.man && !r.edit) r.m.rows.forEach(w => { if (!w.t || w.t === "new") { const z = whoIs(c, w.nms || [w.nm], null); if (z) w.t = z } }) }); touch(c); return }
    if ("cpkAdl" in D && c) { const v = +t.value; if (v === 3) delete c.cfg.adl; else c.cfg.adl = v; touch(c); return }
    if ("cpkM50" in D && c) { const o = esc0("tab", c); if (t.checked) o.m = 1; else delete o.m; esc0("tab", c, o); return render() }
    if ("cpkCdf" in D) { S.cd.ori = t.checked ? 0 : 1; try { localStorage.setItem("pk-camp-card-foto", S.cd.ori ? "original" : "cor") } catch (e) { } return void (S.sub && S.sub.k === "retro" ? telaPinta() : cardPinta()) }
    if (D.cpkTn && c) { const x = c.teams.find(y => y.id === D.cpkTn), v = t.value.trim().slice(0, 40); if (x && v) { x.n = v; touch(c); const h = root.querySelector(`[data-cpk-pe="${x.id}"] b`); if (h) h.textContent = v } else if (x) t.value = x.n; return }
    if ("cpkTgt" in D) { S.tgt = t.value; return }
    if ("cpkSep" in D) { S.sep = t.checked; return }
    if ("cpkFile" in D) { const f = [...t.files]; t.value = ""; t.blur(); return void addPrints(f) }
    if (D.cpkRsum) { const r = S.revs.find(x => x.id === D.cpkRsum); if (r) r.sum = t.checked; return }
    if (D.cpkRe) { const [id, i, k, rid] = D.cpkRe.split(":"), r = S.revs.find(x => x.id === id), x = r && r.rows[+i]; if (!x) return; if (k === "v") x.v[rid] = dec(t.value); else if (["pos", "n", "sa", "sb"].includes(k)) x[k] = num(t.value) || (k === "pos" ? null : num(t.value)); else x[k] = t.value; S.later = true; if (t.tagName === "SELECT") { t.blur(); render() } return }
    if (t.id === "cpk-nq") { S.form.nq = Math.max(1, Math.min(60, Math.round(+t.value) || 1)); t.value = S.form.nq; return }
    if (!S.form) return; if (S.view === "new") guardaForm();
    if (t.id === "cpk-ida") S.form.ida = t.checked; else if (t.id === "cpk-emp") { S.form.empate = t.checked; render() } else if (t.id === "cpk-3") S.form.terceiro = t.checked; else if (t.id === "cpk-shuf") S.form.shuffle = t.checked; else if (t.id === "cpk-pub") S.form.pub = t.checked; else if (t.id === "cpk-ng") S.form.ng = +t.value;
  });
  document.addEventListener("input", e => {
    if (!root || !document.body.contains(root)) return; const t = e.target;
    if (t.closest("[data-cpk-avform]") && S.av) { avLe(t.form); avVe(); return }
    if (t.matches("[data-cpk-sc]")) { const v = t.value.replace(/\D/g, "").slice(0, 3); if (v !== t.value) t.value = v; return }
    if (!S.form) return; if (S.view === "new") guardaForm();
    if (t.id === "cpk-name") S.form.name = t.value; else if (t.id === "cpk-game") S.form.game = t.value;
    else if (t.id === "cpk-names") { S.form.names = t.value; const cn = $("#cpk-n"); if (cn) cn.textContent = nomesDe(S.form).length; const r = repetidos(S.form), z = $("#cpk-rep"); if (z) { z.hidden = !r.length; z.textContent = r.length ? `Nome repetido: ${r.join(", ")}` : "" } }
  });
  document.addEventListener("submit", e => {
    const ad = e.target.closest && e.target.closest("[data-cpk-add]");
    if (ad && root) { e.preventDefault(); const c = cur(), n = ad.elements.n.value.trim().slice(0, 40); if (!c || !n) return; if (addTeam(c, n, nicks(ad.elements.k.value))) { if (document.activeElement) document.activeElement.blur(); render(); toast(`${n} entrou no campeonato!`) } return }
    const sg = e.target.closest && e.target.closest("[data-cpk-slug]"); if (sg && root) { e.preventDefault(); const c = cur(); if (c) slugForm(c, sg); return }
    const f = e.target.closest && e.target.closest("[data-cpk-avform]"); if (!f || !root) return; e.preventDefault(); avLe(f); avSalva(cur());
  });
  document.addEventListener("focusout", () => { if (S.later) setTimeout(() => { if (S.later) soft() }, 0) });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && fechaDlg()) return;
    if (e.key === "Enter" && root && e.target.matches && e.target.matches("[data-cpk-en],input[data-cpk-ff]")) { const a = [...root.querySelectorAll("[data-cpk-en]:not(:disabled),input[data-cpk-ff]")], n = a[a.indexOf(e.target) + 1]; if (n) { n.focus(); n.select() } else e.target.blur(); return } if (e.key === "Enter" && e.target.matches && e.target.matches("[data-cpk-sc]")) { e.target.dataset.go = 1; e.target.blur() } });
  PK.camp = { ia(a) { const ant = S.form; newForm(); Object.assign(S.form, { name: String(a.t || "").slice(0, 60), names: a.nomes.join("\n"), fmt: { liga: "liga", mata: "mata", grupos: "grupos" }[a.fmt] || "liga", st: 1 }); S.view = "new"; guardaForm(); render(); if (temForm(ant)) PKU.undo("Confira cada passo. O rascunho anterior foi trocado.", () => { S.form = ant; guardaForm(); render() }); else toast("Confira cada passo e crie o campeonato.") },
    /* tabela do campeonato mexido por último, em texto, para a IA responder (só quando a pessoa pede) */
    resumoIA() { if (!root) load(); const c = S.list.filter(x => !arquivado(x)).sort((x, y) => (y.upd || 0) - (x.upd || 0))[0]; return c ? "CAMPEONATO:\n" + shareText(c).slice(0, 4000) : "" }, mount, stop, publico, dentro, volta, fechaDlg };
})();
