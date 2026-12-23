/* Pacote Enzola — Criador de Campeonato.
   Formatos: pontos corridos (só ida ou ida e volta), mata-mata (com folgas e disputa de 3º lugar) e grupos + mata-mata.
   Pontuação personalizada (qualquer jogo): critérios com o valor que a pessoa quiser, lançados por partida ou por dia, com N/A.
   Moderadores: o campeonato vai para a tabela camps e quem é moderador também altera. Prints: a função enzola-prints lê e a pessoa confere.
   Placar direto na tela, tabela de classificação, chaveamento, campeão com festa e texto para compartilhar.
   Salvo no aparelho e na conta (tabela game_saves, jogo "camp"). */
(function () {
  const ESP = [["🎯", "Personalizada"], ["⚽", "Futebol"], ["🏀", "Basquete"], ["🏐", "Vôlei"], ["🎮", "Videogame"], ["♟️", "Xadrez"], ["🏓", "Ping-pong"], ["🃏", "Truco"], ["🏆", "Outro"]];
  const FMT = { liga: ["📋", "Pontos corridos", "Todo mundo joga contra todo mundo. Campeão é quem fizer mais pontos."], mata: ["⚔️", "Mata-mata", "Perdeu, tá fora. Chaveamento até a grande final."], grupos: ["🧩", "Grupos + mata-mata", "Fase de grupos estilo Copa, e os 2 melhores de cada grupo vão para o mata-mata."], pontos: ["🎯", "Pontuação personalizada", "Para qualquer jogo: você cria o que vale ponto (kill, vitória, gol, tempo, colocação…) e quanto vale."] };
  /* modelos de pontuação: dia = cada rodada é um dia inteiro (várias partidas somadas) */
  const PRE = {
    zero: ["✏️ Do meu jeito", { dia: false, unit: "Rodada", pos: [], rules: [["Pontos", 1]] }],
    dia: ["📅 Kills + vitórias por dia", { dia: true, unit: "Dia", pos: [], rules: [["Kills", 1], ["Vitórias", 10]], bal: "kd" }],
    br: ["🎮 Battle royale por partida (colocação + kills)", { dia: false, unit: "Partida", pos: [12, 9, 8, 7, 6, 5, 4, 3, 2, 1], rules: [["Kills", 1]], bal: "kd" }],
    corrida: ["🏁 Corrida", { dia: false, unit: "Corrida", pos: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], rules: [["Volta mais rápida", 1]] }],
    ginc: ["🎪 Gincana", { dia: false, unit: "Prova", pos: [5, 3, 1], rules: [["Ponto extra", 1], ["Penalidade", -1]] }]
  };
  const KEY = () => "pk-camp:" + (user ? user.id : "x");
  const S = { list: [], cur: null, tab: "", rd: 0, view: "home", form: null, ts: 0, meta: {}, q: "", revs: [], busy: null, blob: {}, sep: null, tgt: "", want: "", later: false };
  let root = null, cT = 0;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n };
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a };
  const num = v => v === "" || v == null || isNaN(+v) ? null : Math.max(0, Math.min(999, Math.round(+v)));

  /* número de ponto/quantidade: aceita vírgula e negativo */
  const dec = v => { if (v === "" || v == null) return null; const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? Math.max(-99999, Math.min(99999, Math.round(n * 100) / 100)) : null };
  const nf = n => String(Math.round(n * 100) / 100).replace(".", ",");
  const clone = o => JSON.parse(JSON.stringify(o));
  const setCfg = (o, k) => { const p = PRE[k][1]; o.pre = k; o.dia = p.dia; o.unit = p.unit; o.pos = p.pos.slice(); o.rules = p.rules.map(([n, v]) => ({ id: uid(), n, v })); delete o.bal; if (p.bal) setBal(o, p.bal) };
  /* KD ou saldo na pontuação personalizada: liga dois critérios (a = feitos, b = sofridos). O que faltar é criado valendo 0 ponto. */
  const BAL = { kd: ["💀 KD (kills ÷ mortes)", "KD", /kill|abate|elimin/i, /morte|death/i], saldo: ["⚖️ Saldo (feitos − sofridos)", "Saldo", /^gols?\b(?!.*(sofr|contra|lev))|feit|marcad|pr[óo]|^pontos?$/i, /sofrid|contra|levad/i] };
  const used = (c, id) => !!(c && c.quedas) && c.quedas.some(q => Object.values(q.r).some(x => x.v && x.v[id] != null));
  function setBal(o, t, c) {
    let R = o.rules.slice(); const B = o.bal;
    if (B) R = R.filter(r => !(r.auto && r.v === 0 && [B.a, B.b].includes(r.id) && !used(c, r.id)));   // tira o que foi criado sozinho e ninguém usou
    if (!t) { o.rules = R; delete o.bal; return true }
    const D = BAL[t]; let a = R.find(r => D[2].test(r.n) && !D[3].test(r.n)), b = R.find(r => r !== a && D[3].test(r.n));
    if (R.length + !a + !b > 8) { toast("São no máximo 8 critérios. Tire um para ligar o " + D[1] + "."); return false }
    if (!a) { a = { id: uid(), n: t === "kd" ? "Kills" : "Gols feitos", v: 0, auto: 1 }; R.push(a) }
    if (!b) { b = { id: uid(), n: t === "kd" ? "Mortes" : /ponto/i.test(a.n) ? "Pontos sofridos" : "Gols sofridos", v: 0, auto: 1 }; R.splice(R.indexOf(a) + 1, 0, b) }
    o.rules = R; o.bal = { t, a: a.id, b: b.id }; return true;
  }
  const balOf = c => { const B = c.cfg.bal; return B && BAL[B.t] && B.a !== B.b && c.cfg.rules.some(r => r.id === B.a) && c.cfg.rules.some(r => r.id === B.b) ? B : null };
  const ratio = (t, a, b) => t === "kd" ? (b ? a / b : a) : a - b;
  const balF = (t, v) => v == null ? "–" : t === "kd" ? v.toFixed(2).replace(".", ",") : (v > 0 ? "+" : "") + nf(v);
  const isKd = c => c.cfg.sg === "kd";   // pontos corridos e grupos: KD no lugar do saldo

  /* ---------- salvar ---------- */
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY()) || "null"); if (o && Array.isArray(o.list)) { S.list = o.list; S.ts = o.ts || 0; S.meta = o.meta || {}; S.list.forEach(old) } else { S.list = []; S.meta = {} } } catch (e) { } }
  const local = () => { try { localStorage.setItem(KEY(), JSON.stringify({ list: S.list, ts: S.ts, meta: S.meta })) } catch (e) { } };
  function save() {
    S.ts = Date.now(); local();
    if (!user || !sb) return; clearTimeout(cT);
    cT = setTimeout(() => sb.from("game_saves").upsert({ user_id: user.id, game: "camp", data: { list: S.list.filter(c => !S.meta[c.id]), ts: S.ts }, updated_at: new Date().toISOString() }).then(() => { }, () => { }), 1500);
  }
  async function cloud() {
    if (!user || !sb) return;
    try {
      const { data } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "camp").maybeSingle();
      const L = data && data.data && data.data.list; if (!Array.isArray(L)) return;
      let ch = 0; const by = Object.fromEntries(S.list.map(c => [c.id, c]));
      L.forEach(c => { old(c); if (S.meta[c.id]) return; const m = by[c.id]; if (!m || (c.upd || 0) > (m.upd || 0)) { by[c.id] = c; ch = 1 } });
      if (ch) { S.list = Object.values(by).sort((a, b) => (b.upd || 0) - (a.upd || 0)); local(); soft() }
    } catch (e) { }
  }
  const cur = () => S.list.find(c => c.id === S.cur);
  const tn = (c, id) => { const t = c.teams.find(x => x.id === id); return t ? t.n : "?" };
  const touch = c => { c.upd = Date.now(); save(); if (S.meta[c.id]) pushSoon(c.id) };

  /* ---------- campeonato com moderadores (tabela camps) ---------- */
  const isOwner = c => !S.meta[c.id] || S.meta[c.id].owner === (user && user.id);
  const run = {};   // envio em andamento por campeonato (não é salvo)
  let poll = 0;
  /* texto estável (o banco devolve as chaves em outra ordem) */
  /* a antiga modalidade "Free Fire" virou "Personalizada", e booyah virou vitória */
  function old(c) { if (!c || c.e !== "🔥") return c; c.e = "🎯"; if (c.cfg && c.cfg.rules) c.cfg.rules.forEach(r => { if (/^booyahs?$/i.test(r.n)) r.n = "Vitórias" }); return c }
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
  const put = (id, c) => { const i = S.list.findIndex(x => x.id === id); if (i < 0) S.list.unshift(c); else S.list[i] = c };
  const drop = id => { S.list = S.list.filter(c => c.id !== id); delete S.meta[id]; save() };
  function pushSoon(id, ms = 900) { const R = run[id] = run[id] || {}; clearTimeout(R.t); R.t = setTimeout(() => push(id), ms) }
  async function push(id) {
    const m = S.meta[id], c = S.list.find(x => x.id === id), R = run[id] = run[id] || {}; if (!m || !c || !sb || !user) return;
    if (R.busy) { R.again = 1; return } R.busy = 1; R.again = 0; const sent = clone(c); let next = 0;
    try {
      const { data, error } = await sb.rpc("camp_save", { p_id: id, p_data: sent, p_rev: m.rev }); if (error) throw error;
      const now = S.list.find(x => x.id === id);
      if (data.ok) { m.rev = data.rev; m.base = sent; m.by = user.id; R.off = 0; if (now && !same(now, sent)) next = 1; local() }
      else if (data.gone) { const n = c.name; drop(id); toast(`Você não tem mais acesso a "${n}".`); soft() }
      else if (now) { const j = merge3(m.base, now, data.data); if (j.ko) koSync(j.ko); m.base = data.data; m.rev = data.rev; m.mods = data.mods || m.mods; put(id, j); local(); next = 1; soft() }
    } catch (e) { if (!R.off) toast("Sem conexão: a mudança está salva aqui e vai ser enviada depois."); R.off = 1 }
    R.busy = 0; if (next || R.again) pushSoon(id, 60);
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
        const full = await sb.from("camps").select("id,owner,mods,rev,updated_by,data").in("id", want);
        (full.data || []).forEach(x => {
          const m = S.meta[x.id], c = S.list.find(y => y.id === x.id); if (run[x.id] && run[x.id].busy || (m && m.rev >= x.rev)) return;
          const mine = m && c && !same(c, m.base), v = mine ? merge3(m.base, c, x.data) : clone(x.data); if (v.ko) koSync(v.ko); old(v);
          S.meta[x.id] = { owner: x.owner, mods: x.mods || [], rev: x.rev, by: x.updated_by, base: x.data }; put(x.id, v); if (mine) pushSoon(x.id); ch = 1;
        });
      }
      Object.keys(S.meta).forEach(id => { const c = S.list.find(x => x.id === id); if (c && !same(c, S.meta[id].base)) pushSoon(id) });
      const who = [...new Set(data.flatMap(x => [x.owner, ...(x.mods || [])]))].filter(x => x !== user.id && !(fr.profs || {})[x]); if (who.length) { await loadProfiles(who); ch = 1 }
      if (S.want) { const c = S.list.find(x => x.id === S.want); if (c) { openCamp(c.id); ch = 1 } S.want = "" }
      if (ch) { S.list.sort((a, b) => (b.upd || 0) - (a.upd || 0)); local(); soft() }
    } catch (e) { }
  }
  /* redesenha sem atrapalhar quem está digitando */
  function soft() {
    if (!root || !document.body.contains(root)) return; const ae = document.activeElement;
    if (S.view === "new" || (ae && root.contains(ae) && /^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName) && ae.type !== "checkbox")) { S.later = S.view !== "new"; return }
    S.later = false; render();
  }
  function openCamp(id) { S.cur = id; S.view = "camp"; S.tab = ""; S.rd = 0; S.q = ""; S.tgt = ""; S.pun = ""; const c = cur(); if (!c) return; const nr = (c.matches || []).find(m => m.sa == null || m.sb == null); if (nr) S.rd = nr.r }
  async function setMods(c, mods) {
    if (!user || !sb) { toast("Entre na sua conta para ter moderadores."); return }
    try {
      if (!S.meta[c.id]) {
        const d = clone(c), { data, error } = await sb.rpc("camp_share", { p_id: c.id, p_data: d }); if (error) throw error;
        S.meta[c.id] = { owner: user.id, mods: [], rev: Number(data), by: user.id, base: d }; save();
      }
      const { data, error } = await sb.rpc("camp_mods", { p_id: c.id, p_mods: mods }); if (error) throw error;
      const had = S.meta[c.id].mods.length; S.meta[c.id].mods = data || []; local(); render(); toast(S.meta[c.id].mods.length > had ? "🛡️ Moderador adicionado! Ele já recebeu um aviso." : "Moderador removido.");
    } catch (e) { toast(/limite/.test(e.message || "") ? "Chegou no limite de moderadores ou de campeonatos compartilhados." : "Não consegui mudar os moderadores agora.") }
  }

  /* ---------- pontuação personalizada ---------- */
  const fem = c => !/^(dia|round|jogo|treino|mapa|set)$/i.test(c.cfg.unit || "");
  const qName = (c, i) => { const q = c.quedas[i]; return q && q.n ? q.n : `${i + 1}${fem(c) ? "ª" : "º"} ${c.cfg.unit}` };
  const qNew = c => `${fem(c) ? "Nova" : "Novo"} ${c.cfg.unit.toLowerCase()}`;
  const has = e => !!e && !e.na && (e.pos != null || e.n != null || Object.values(e.v || {}).some(x => x != null));
  const posOf = c => c.cfg.dia ? [] : c.cfg.pos || [];
  const pts = (c, e) => !has(e) ? 0 : (e.pos ? posOf(c)[e.pos - 1] || 0 : 0) + c.cfg.rules.reduce((a, r) => a + (e.v && e.v[r.id] || 0) * r.v, 0);
  const isWin = r => /booyah|vit[óo]ria|\bwin/i.test(r.n);
  /* média geral do modo "dia inteiro": kills ÷ partidas do campeonato todo (sem critério de kill, usa os pontos). Só entram dias com as partidas preenchidas. */
  const killR = c => { const B = balOf(c); return B && B.t === "kd" ? c.cfg.rules.find(r => r.id === B.a) : c.cfg.rules.find(r => BAL.kd[2].test(r.n)) };
  const avgN = c => { const k = killR(c); return k ? `${k.n} por partida` : "Pontos por partida" }, avgV = (c, x) => x.n ? (killR(c) ? x.kn : x.pp) / x.n : null, avgF = v => v == null ? "–" : v.toFixed(2).replace(".", ",");
  function tableP(c) {
    const K = killR(c);
    const B = balOf(c);
    return c.teams.map(t => {
      const o = { id: t.id, p: 0, w: 0, j: 0, na: 0, n: 0, pp: 0, kn: 0, r: {}, ba: 0, bb: 0, bn: 0 };
      c.quedas.forEach(q => { const e = q.r[t.id]; if (e && e.na) { o.na++; return } if (!has(e)) return; o.j++; o.p += pts(c, e); if (B && e.v && e.v[B.b] != null) { o.bn++; o.ba += e.v[B.a] || 0; o.bb += e.v[B.b] } if (c.cfg.dia && e.n) { o.n += e.n; o.pp += pts(c, e); if (K) o.kn += e.v && e.v[K.id] || 0 } if (!c.cfg.dia && e.pos === 1) o.w++; c.cfg.rules.forEach(r => { const v = e.v && e.v[r.id]; if (v) { o.r[r.id] = (o.r[r.id] || 0) + v; if (isWin(r) && c.cfg.dia) o.w += v } }) }); o.bal = o.bn ? ratio(B.t, o.ba, o.bb) : null; o.pn = penOf(c, t.id); o.p -= o.pn; return o;
    }).sort((a, b) => b.p - a.p || b.w - a.w || (B ? (b.bal ?? -1e9) - (a.bal ?? -1e9) : 0) || ((b.r[(c.cfg.rules[0] || {}).id] || 0) - (a.r[(c.cfg.rules[0] || {}).id] || 0)) || tn(c, a.id).localeCompare(tn(c, b.id)));
  }
  const qDone = q => Object.values(q.r).some(e => has(e) || e.na);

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
  const penOf = (c, id) => (c.pen || []).reduce((a, p) => a + (p.t === id ? p.p : 0), 0);
  const hasPen = c => (c.pen || []).length > 0;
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
    return Object.values(T).sort((a, b) => b.p - a.p || b.v - a.v || sgOf(c, b) - sgOf(c, a) || b.gp - a.gp || tn(c, a.id).localeCompare(tn(c, b.id)));
  }
  const groupIds = (c, g) => c.groups[g];
  const gLetters = c => Object.keys(c.groups || {});

  /* ---------- campeão ---------- */
  function champion(c) {
    if (c.fmt === "pontos") { if (!c.fim) return null; const t = tableP(c)[0]; return t && t.j ? t.id : null }
    if (c.fmt === "liga") { const ms = c.matches; if (!ms.length || ms.some(m => m.sa == null || m.sb == null)) return null; return table(c, ms, c.teams.map(t => t.id))[0].id }
    if (!c.ko) return null; const f = c.ko.rounds[c.ko.rounds.length - 1][0]; return koWin(f, c.ko.rounds.length === 1);
  }
  function progress(c) {
    let all = [], done = 0;
    if (c.fmt === "pontos") return [c.quedas.filter(qDone).length, c.quedas.length];
    if (c.matches) all = all.concat(c.matches);
    if (c.ko) { c.ko.rounds.forEach((r, i) => r.forEach(m => { if (!(i === 0 && (m.a == null || m.b == null))) all.push(m) })); if (c.ko.third) all.push(c.ko.third) }
    done = all.filter(m => m.wo || m.sa != null && m.sb != null).length; return [done, all.length];
  }
  /* grupos terminados → monta o mata-mata cruzando 1º de um grupo com 2º do outro */
  function groupsToKo(c) {
    if (c.ko || c.matches.some(m => m.sa == null || m.sb == null)) return;
    const L = gLetters(c), q = [];
    for (let i = 0; i < L.length; i += 2) {
      const A = table(c, c.matches.filter(m => m.st === "g" + L[i]), groupIds(c, L[i])), B = L[i + 1] ? table(c, c.matches.filter(m => m.st === "g" + L[i + 1]), groupIds(c, L[i + 1])) : null;
      if (B) q.push([A[0].id, B[1].id], [B[0].id, A[1].id]); else q.push([A[0].id, A[1].id]);
    }
    const ko = koBuild(new Array(q.length * 2).fill(0).map((_, i) => i), c.cfg.terceiro);
    ko.rounds[0].forEach((m, i) => { m.a = q[i][0]; m.b = q[i][1] });
    /* com mais de 2 jogos na 1ª fase, separa os 1ºs colocados para não se cruzarem cedo */
    if (q.length > 2) { const ord = []; for (let i = 0; i < q.length; i += 2) ord.push(i); for (let i = 1; i < q.length; i += 2) ord.push(i); ko.rounds[0] = ord.map(i => ({ ...ko.rounds[0][i] })) }
    c.ko = ko; koSync(c.ko); toast("🧩 Fase de grupos encerrada! O mata-mata foi montado."); S.tab = "chave";
  }

  /* ---------- criar ---------- */
  function newForm() { S.form = { name: "", e: "⚽", fmt: "liga", names: "", ida: false, empate: true, terceiro: true, shuffle: true, ng: 0, pts: [3, 1, 0], nq: 1, game: "" }; setCfg(S.form, "zero"); S.view = "new" }
  function create() {
    const nick = {}, f = S.form, names = f.names.split(/\n|;/).map(s => { const i = s.indexOf("="), n = (i > 0 ? s.slice(0, i) : s).trim().slice(0, 40); if (i > 0 && n) nick[n] = s.slice(i + 1); return n }).filter(Boolean).filter((x, i, a) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);
    const min = f.fmt === "grupos" ? 6 : f.fmt === "pontos" ? 2 : 3;
    if (f.fmt === "pontos" && !f.rules.length && (f.dia || !f.pos.length)) { toast("Crie pelo menos um critério que valha pontos."); return }
    if (names.length < min) { toast(`Coloque pelo menos ${min} participantes.`); return }
    if (names.length > 64) { toast("No máximo 64 participantes."); return }
    if (f.fmt === "liga" && names.length > 24) { toast("Pontos corridos aceita até 24 participantes."); return }
    const teams = (f.shuffle && f.fmt !== "pontos" ? shuf(names) : names).map(n => ({ id: uid(), n, ...(nick[n] ? { al: nicks(nick[n]) } : {}) }));
    const ids = teams.map(t => t.id);
    const c = { id: uid(), name: (f.name.trim() || (f.fmt === "pontos" && f.game.trim() ? `Campeonato de ${f.game.trim()}` : f.e === "🎯" ? "Campeonato personalizado" : `Campeonato de ${ESP.find(x => x[0] === f.e)[1]}`)).slice(0, 60), e: f.e, fmt: f.fmt, teams, cfg: { ...(f.sg === "kd" && f.fmt !== "mata" ? { sg: "kd" } : {}), ida: f.ida, empate: f.fmt === "mata" ? false : f.empate, pts: f.pts.slice(), terceiro: f.terceiro }, matches: [], ko: null, created: Date.now(), upd: Date.now() };
    if (f.fmt === "pontos") { c.cfg = { dia: f.dia, unit: f.unit, pos: f.pos, rules: f.rules, ...(f.bal ? { bal: f.bal } : {}) }; c.quedas = Array.from({ length: Math.max(1, Math.min(60, f.nq || 1)) }, () => ({ id: uid(), r: {} })); c.prints = []; if (f.game.trim()) c.game = f.game.trim().slice(0, 40) }
    else if (f.fmt === "liga") c.matches = roundRobin(ids, f.ida, "liga");
    else if (f.fmt === "mata") { c.ko = koBuild(ids, f.terceiro); koSync(c.ko) }
    else {
      let ng = f.ng || (names.length <= 7 ? 2 : names.length <= 15 ? 4 : 8); ng = Math.min(ng, Math.floor(names.length / 3)); if (ng % 2 && ng > 1) ng--; ng = Math.max(2, ng);
      const L = "ABCDEFGH".slice(0, ng).split(""); c.groups = Object.fromEntries(L.map(l => [l, []]));
      ids.forEach((id, i) => { const row = Math.floor(i / ng), col = row % 2 ? ng - 1 - i % ng : i % ng; c.groups[L[col]].push(id) });
      L.forEach(l => { c.matches = c.matches.concat(roundRobin(c.groups[l], f.ida, "g" + l)) });
    }
    S.list.unshift(c); S.cur = c.id; S.view = "camp"; S.tab = c.fmt === "mata" ? "chave" : c.fmt === "grupos" ? "grupos" : c.fmt === "pontos" ? "lancar" : "tabela"; S.q = ""; S.rd = 0; S.form = null;
    save(); render(); toast("🏆 Campeonato criado!");
  }

  /* ---------- telas ---------- */
  function homeHTML() {
    return `<div class="cpk-home"><div class="cpk-hero"><span>🏆</span><div><h3>Criador de Campeonato</h3><p class="muted">Do racha ao battle royale, de qualquer jogo: escolha quanto vale cada coisa, chame moderadores e mande o print do resultado. Os placares ficam salvos na sua conta.</p></div></div>
      <button class="btn cpk-new" data-cpk="new">➕ Novo campeonato</button>
      ${S.list.length ? `<div class="cpk-list">${S.list.map(c => { const [d, t] = progress(c), ch = champion(c); return `<button class="cpk-item" data-cpk-open="${c.id}"><span class="cpk-ie">${c.e}</span><div><b>${esc(c.name)}</b><small>${FMT[c.fmt][0]} ${FMT[c.fmt][1]} · ${c.teams.length} participantes</small>${S.meta[c.id] ? `<small class="cpk-tag">🛡️ ${isOwner(c) ? `${S.meta[c.id].mods.length} moderador${S.meta[c.id].mods.length === 1 ? "" : "es"}` : "Você é moderador"}</small>` : ""}${ch ? `<em>🏆 Campeão: ${esc(tn(c, ch))}</em>` : `<i class="cpk-pg"><b style="width:${t ? d / t * 100 : 0}%"></b></i><small>${d} de ${t} ${c.fmt === "pontos" ? "rodadas lançadas" : "jogos"}</small>`}</div></button>` }).join("")}</div>` : `<p class="muted cpk-empty">Nenhum campeonato ainda. Crie o primeiro! ⚽🎮</p>`}</div>`;
  }
  function formHTML() {
    const f = S.form, n = f.names.split(/\n|;/).map(s => s.trim()).filter(Boolean).length;
    const friends = typeof frAccepted === "function" && typeof fr !== "undefined" && fr.rows ? frAccepted().map(other).map(id => pName(pOf(id))).filter(Boolean) : [];
    return `<div class="cpk-form"><button class="btn ghost sm" data-cpk="home">← Meus campeonatos</button>
      <label class="cpk-f"><span>Nome do campeonato</span><input id="cpk-name" maxlength="60" value="${esc(f.name)}" placeholder="Ex.: Copa do Racha 2026"></label>
      <div class="cpk-f"><span>Modalidade</span><div class="cpk-chips">${ESP.map(([e, nm]) => `<button data-cpk-e="${e}" aria-pressed="${f.e === e}">${e} ${nm}</button>`).join("")}</div></div>
      <div class="cpk-f"><span>Formato</span><div class="cpk-fmts">${Object.keys(FMT).map(k => `<button class="cpk-fmt" data-cpk-fmt="${k}" aria-pressed="${f.fmt === k}"><span>${FMT[k][0]}</span><b>${FMT[k][1]}</b><small>${FMT[k][2]}</small></button>`).join("")}</div></div>
      <label class="cpk-f"><span>Participantes (um por linha) · <b id="cpk-n">${n}</b></span><textarea id="cpk-names" rows="7" placeholder="Times ou jogadores&#10;Ex.:&#10;Flamenguinho&#10;Os Hipopótamos&#10;Enzola FC">${esc(f.names)}</textarea><small class="muted">O nick no jogo é diferente? Escreva assim: <b>Diego = xX_Dieguin_Xx</b>. A tabela mostra o nome, e o nick serve para achar a pessoa no print.</small></label>
      ${friends.length ? `<div class="cpk-f"><span>Adicionar amigos</span><div class="cpk-chips">${friends.slice(0, 30).map(nm => `<button data-cpk-fr="${esc(nm)}">+ ${esc(nm)}</button>`).join("")}</div></div>` : ""}
      ${f.fmt === "pontos" ? `${`<label class="cpk-f"><span>Qual jogo ou disputa? (opcional)</span><input id="cpk-game" maxlength="40" value="${esc(f.game)}" placeholder="Fortnite, Valorant, Mario Kart, pesca, leitura…"></label>`}<div class="cpk-f"><span>Comece por um modelo (depois mude o que quiser)</span><div class="cpk-chips">${Object.keys(PRE).map(k => `<button data-cpk-pre="${k}" aria-pressed="${f.pre === k}">${PRE[k][0]}</button>`).join("")}</div></div>${rulesHTML(f)}
      <label class="cpk-f cpk-short"><span>Quantas rodadas já criar (dá para adicionar depois)</span><input type="number" id="cpk-nq" min="1" max="60" value="${f.nq}"></label>` : ""}
      ${f.fmt === "liga" || f.fmt === "grupos" ? ptsHTML(f.pts, f.empate, f.sg) : ""}
      ${f.fmt === "pontos" ? "" : `<div class="cpk-opts">
        ${f.fmt !== "mata" ? `<label class="ck"><input type="checkbox" id="cpk-ida" ${f.ida ? "checked" : ""}> Ida e volta</label><label class="ck"><input type="checkbox" id="cpk-emp" ${f.empate ? "checked" : ""}> Vale empate</label>` : ""}
        ${f.fmt !== "liga" ? `<label class="ck"><input type="checkbox" id="cpk-3" ${f.terceiro ? "checked" : ""}> Disputa de 3º lugar</label>` : ""}
        ${f.fmt === "grupos" ? `<label>Grupos <select id="cpk-ng"><option value="0">Automático</option>${[2, 4, 8].map(g => `<option value="${g}" ${f.ng === g ? "selected" : ""}>${g} grupos</option>`).join("")}</select></label>` : ""}
        <label class="ck"><input type="checkbox" id="cpk-shuf" ${f.shuffle ? "checked" : ""}> Sortear a ordem${f.fmt !== "liga" ? " (senão, a ordem da lista vira cabeça de chave)" : ""}</label>
      </div>`}
      <button class="btn cpk-go" data-cpk="create">🏆 Criar campeonato</button></div>`;
  }
  const ptsHTML = (p, emp, sg) => `<div class="cpk-f"><span>Quanto vale cada resultado</span><div class="cpk-pts">${[["Vitória", 0], ["Empate", 1], ["Derrota", 2]].filter(x => emp || x[1] !== 1).map(([n, i]) => `<label>${n}<input class="cpk-n" inputmode="text" data-cpk-pt="${i}" value="${nf(p[i] || 0)}"></label>`).join("")}</div></div>
    <div class="cpk-f"><span>Na tabela, mostrar</span><div class="cpk-chips"><button data-cpk-sg="" aria-pressed="${sg !== "kd"}">⚖️ Saldo</button><button data-cpk-sg="kd" aria-pressed="${sg === "kd"}">💀 KD</button></div><small class="muted">${sg === "kd" ? "Lance no placar as kills de cada lado (ex.: 15 × 9). As kills de um são as mortes do outro." : "Saldo é o que fez menos o que levou. Para jogo de tiro (x1, 4x4), use KD."}</small></div>`;
  /* editor da pontuação (serve para criar e para mudar depois) */
  function rulesHTML(o) {
    const B = balOf({ cfg: o }) || (o.bal && o.bal.a === o.bal.b ? o.bal : null), sel = v => o.rules.map(r => `<option value="${r.id}" ${r.id === v ? "selected" : ""}>${esc(r.n)}</option>`).join("");
    return `<div class="cpk-rules"><div class="cpk-f"><span>Cada rodada é</span><div class="cpk-chips"><button data-cpk-dia="0" aria-pressed="${!o.dia}">🎮 Uma partida</button><button data-cpk-dia="1" aria-pressed="${!!o.dia}">📅 Um dia inteiro</button></div><small class="muted">${o.dia ? "Você lança o total da pessoa no dia (ex.: 23 kills e 2 vitórias)." : "Você lança cada partida separada, com a colocação de cada um."}</small></div>
      <label class="cpk-f cpk-short"><span>Nome da rodada</span><input data-cpk-unit maxlength="14" value="${esc(o.unit)}" placeholder="Dia, Partida, Prova…"></label>
      <div class="cpk-f"><span>O que vale ponto</span>${o.rules.map(r => `<div class="cpk-rule"><input data-cpk-rn="${r.id}" maxlength="24" value="${esc(r.n)}" aria-label="Nome do critério"><i>vale</i><input class="cpk-n" data-cpk-rv="${r.id}" inputmode="text" value="${nf(r.v)}" aria-label="Pontos"><i>pts cada</i><button class="iconbtn" data-cpk-rdel="${r.id}" aria-label="Tirar critério" title="Tirar">✖</button></div>`).join("")}
        ${o.rules.length < 8 ? `<button class="btn ghost sm" data-cpk-radd>➕ Outro critério</button>` : ""}<small class="muted">Pode ser negativo (penalidade) e quebrado (0,5). Critério que vale 0 só aparece na tabela, não dá ponto.</small></div>
      <div class="cpk-f"><span>KD ou saldo na tabela</span><div class="cpk-chips"><button data-cpk-bal="" aria-pressed="${!B}">Nenhum</button>${Object.keys(BAL).map(k => `<button data-cpk-bal="${k}" aria-pressed="${!!B && B.t === k}">${BAL[k][0]}</button>`).join("")}</div>
        ${B ? `<div class="cpk-bal"><select data-cpk-bs="a" aria-label="Critério feito">${sel(B.a)}</select><i>${B.t === "kd" ? "÷" : "−"}</i><select data-cpk-bs="b" aria-label="Critério sofrido">${sel(B.b)}</select></div>` : ""}<small class="muted">${B ? `Não muda os pontos. ${B.a === B.b ? "Escolha dois critérios diferentes." : "Serve para comparar e para desempatar."}` : "Kills ÷ mortes nos jogos de tiro, gols feitos − sofridos no futebol."}</small></div>
      ${o.dia ? "" : `<div class="cpk-f"><span>Pontos por colocação</span><div class="cpk-posg">${o.pos.map((p, i) => `<label>${i + 1}º<input class="cpk-n" data-cpk-pos="${i}" inputmode="text" value="${nf(p)}"></label>`).join("")}</div><div class="cpk-chips"><button data-cpk-padd="1">➕ Colocação</button>${o.pos.length ? `<button data-cpk-padd="-1">➖ Tirar última</button>` : ""}</div></div>`}</div>`;
  }
  const pj = (c, id) => { const m = S.meta[c.id]; return id === (user && user.id) ? "Você" : esc(pName(pOf(id))) };

  /* ---------- telas da pontuação personalizada ---------- */
  function tabPHTML(c) {
    const t = tableP(c), R = c.cfg.rules, pos = posOf(c).length, B = balOf(c), bn = B && BAL[B.t][1];
    return `<div class="cpk-tw"><table class="cpk-tb"><thead><tr><th>#</th><th class="l">Participante</th><th>Pontos</th>${pos ? "<th>🏆 1º</th>" : ""}${R.map(r => `<th>${esc(r.n)}</th>`).join("")}${B ? `<th>${bn}</th>` : ""}${hasPen(c) ? "<th>Punição</th>" : ""}<th>${c.cfg.dia ? "Dias" : "Jogou"}</th>${c.cfg.dia ? `<th>Partidas</th><th>${esc(avgN(c))}</th>` : "<th>Média</th>"}</tr></thead><tbody>${t.map((x, i) => `<tr class="${i === 0 && x.j ? "q" : ""}"><td>${i + 1}</td><td class="l">${esc(tn(c, x.id))}</td><td><b>${nf(x.p)}</b></td>${pos ? `<td>${x.w}</td>` : ""}${R.map(r => `<td>${nf(x.r[r.id] || 0)}</td>`).join("")}${B ? `<td><b class="cpk-kd">${balF(B.t, x.bal)}</b></td>` : ""}${hasPen(c) ? `<td class="cpk-neg">${x.pn ? "−" + nf(x.pn) : ""}</td>` : ""}<td>${x.j}${x.na ? ` <small class="muted">(${x.na} N/A)</small>` : ""}</td>${c.cfg.dia ? `<td>${x.n || "–"}</td>` : ""}<td>${c.cfg.dia ? avgF(avgV(c, x)) : x.j ? nf((x.p + x.pn) / x.j) : "–"}</td></tr>`).join("")}</tbody></table></div>
      <p class="muted cpk-leg">${[...(pos ? [`1º lugar = ${nf(posOf(c)[0])} pts`] : []), ...R.filter(r => r.v).map(r => `${esc(r.n)} = ${nf(r.v)} pts cada`)].join(" · ")}.${B ? ` ${bn} = ${esc(R.find(r => r.id === B.a).n.toLowerCase())} ${B.t === "kd" ? "÷" : "−"} ${esc(R.find(r => r.id === B.b).n.toLowerCase())} (rodada sem esse último número não entra na conta).` : ""}${c.cfg.dia ? ` ${esc(avgN(c))} = total do campeonato ÷ total de partidas, só dos dias com as partidas preenchidas.` : " N/A não conta na média."} Desempate: ${pos ? "primeiros lugares, depois " : R.some(isWin) ? "vitórias, depois " : ""}${B ? bn + ", depois " : ""}${R[0] ? esc(R[0].n.toLowerCase()) : "nome"}.</p>
      ${c.quedas.some(qDone) ? `<button class="btn ${c.fim ? "ghost" : ""}" data-cpk="fim">${c.fim ? "↩ Reabrir campeonato" : "🏁 Encerrar e coroar o campeão"}</button>` : ""}`;
  }
  function sheetHTML(c) {
    return `<div class="cpk-tw"><table class="cpk-tb"><thead><tr><th class="l">Participante</th>${c.quedas.map((q, i) => `<th><button class="cpk-lnk" data-cpk-q="${q.id}">${esc(qName(c, i))}</button></th>`).join("")}${hasPen(c) ? "<th>Punição</th>" : ""}<th>Total</th></tr></thead><tbody>${tableP(c).map(x => `<tr><td class="l">${esc(tn(c, x.id))}</td>${c.quedas.map(q => { const e = q.r[x.id]; return `<td class="${e && e.na ? "na" : ""}">${e && e.na ? "N/A" : has(e) ? `<b>${nf(pts(c, e))}</b><small>${(c.cfg.dia && e.n ? [`${nf(e.n)} ${e.n === 1 ? "partida" : "partidas"}`] : []).concat(c.cfg.rules.map(r => e.v && e.v[r.id] != null ? `${nf(e.v[r.id])} ${esc(r.n.toLowerCase())}` : "")).filter(Boolean).join(" · ")}</small>` : "–"}</td>` }).join("")}${hasPen(c) ? `<td class="cpk-neg">${x.pn ? "−" + nf(x.pn) : ""}</td>` : ""}<td><b>${nf(x.p)}</b></td></tr>`).join("")}</tbody></table></div><button class="btn ghost sm" data-cpk="csv">⬇️ Baixar para Excel (.csv)</button>`;
  }
  const curQ = c => { let q = c.quedas.find(x => x.id === S.q); if (!q) { q = c.quedas.find(x => !qDone(x)) || c.quedas[c.quedas.length - 1]; S.q = q ? q.id : "" } return q };
  const addHTML = () => `<form class="cpk-add" data-cpk-add><b>➕ Entrou gente nova?</b><input name="n" maxlength="40" placeholder="Nome" required autocomplete="off"><input name="k" maxlength="120" placeholder="Nick no jogo (opcional)" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="btn sm">Adicionar</button></form>`;
  /* entra no meio do campeonato: na pontuação começa do zero; nos pontos corridos ganha jogos contra todos, em rodadas novas no fim */
  function addTeam(c, n, al) {
    if (c.teams.length >= (c.fmt === "liga" ? 24 : 64)) { toast("Chegou no limite de participantes."); return false }
    if (c.teams.some(t => nk(t.n) === nk(n))) { toast("Já tem alguém com esse nome."); return false }
    const t = { id: uid(), n };
    if (c.fmt === "liga") { let rd = Math.max(-1, ...c.matches.map(m => m.r)); const go = f => c.teams.forEach((o, i) => { const h = (i % 2 === 0) !== f; c.matches.push({ id: uid(), st: "liga", r: ++rd, a: h ? t.id : o.id, b: h ? o.id : t.id, sa: null, sb: null }) }); go(false); if (c.cfg.ida) go(true) }
    c.teams.push(t); if (al.length) setNicks(c, t, al); touch(c); return true;
  }
  function launchHTML(c) {
    const q = curQ(c), i = c.quedas.indexOf(q), P = posOf(c).length;
    const chips = `<div class="cpk-rds">${c.quedas.map((x, k) => `<button data-cpk-q="${x.id}" aria-pressed="${x === q}" class="${qDone(x) ? "ok" : ""}">${esc(qName(c, k))}</button>`).join("")}<button data-cpk="qadd">➕ ${esc(qNew(c))}</button></div>`;
    if (!q) return chips; const cnt = {}; Object.values(q.r).forEach(e => { if (e.pos && !e.na) cnt[e.pos] = (cnt[e.pos] || 0) + 1 });
    const G = !!c.cfg.dia, cols = `minmax(66px,1fr) ${P ? "minmax(44px,60px) " : ""}${G ? "minmax(46px,66px) " : ""}${c.cfg.rules.map(() => "minmax(46px,76px)").join(" ")} minmax(40px,52px) minmax(42px,56px)`;
    return `${chips}<label class="cpk-qn"><span class="muted">Nome ou data (opcional)</span><input data-cpk-qn maxlength="18" value="${esc(q.n || "")}" placeholder="${esc(`${i + 1}${fem(c) ? "ª" : "º"} ${c.cfg.unit}`)}"></label>
      <div class="cpk-tw"><div class="cpk-lg" style="grid-template-columns:${cols}"><span class="h l">Participante</span>${P ? `<span class="h">Coloc.</span>` : ""}${G ? `<span class="h">Partidas</span>` : ""}${c.cfg.rules.map(r => `<span class="h">${esc(r.n)}</span>`).join("")}<span class="h">N/A</span><span class="h">Pontos</span>
      ${c.teams.map(t => { const e = q.r[t.id] || {}, na = !!e.na, d = na ? "disabled" : ""; return `<span class="l cpk-t ${na ? "off" : ""}">${esc(t.n)}</span>${P ? `<input class="cpk-n ${cnt[e.pos] > 1 ? "dup" : ""}" data-cpk-en="${t.id}:pos" inputmode="numeric" value="${e.pos ?? ""}" ${d} aria-label="Colocação de ${esc(t.n)}">` : ""}${G ? `<input class="cpk-n" data-cpk-en="${t.id}:n" inputmode="numeric" value="${e.n ?? ""}" ${d} aria-label="Partidas de ${esc(t.n)}">` : ""}${c.cfg.rules.map(r => `<input class="cpk-n" data-cpk-en="${t.id}:${r.id}" inputmode="decimal" value="${e.v && e.v[r.id] != null ? nf(e.v[r.id]) : ""}" ${d} aria-label="${esc(r.n)} de ${esc(t.n)}">`).join("")}<button class="cpk-na" data-cpk-na="${t.id}" aria-pressed="${na}" title="Não jogou">N/A</button><b data-cpk-pp="${t.id}">${na ? "–" : has(e) ? nf(pts(c, e)) : ""}</b>` }).join("")}</div></div>
      ${Object.values(cnt).some(x => x > 1) ? `<p class="cpk-warn">⚠️ Tem mais de um participante na mesma colocação. Confira.</p>` : ""}
      <p class="muted cpk-leg">Digite só as quantidades, os pontos saem sozinhos. Marque N/A para quem não jogou.${balOf(c) ? ` O ${BAL[balOf(c).t][1]} só conta quando você preenche ${esc(c.cfg.rules.find(r => r.id === balOf(c).b).n.toLowerCase())}: se foi zero, digite 0.` : ""}${G ? " Partidas não vale ponto: serve para a média de ${esc(avgN(c).toLowerCase())}. Dia sem partidas preenchidas não entra nela." : ""}</p>
      <div class="cpk-acts"><button class="btn sm" data-cpk-tab="prints">📸 Preencher com print</button><button class="btn ghost sm" data-cpk="qna">Quem ficou vazio = N/A</button>${c.quedas.length > 1 ? `<button class="btn ghost sm cpk-del" data-cpk="qdel">🗑️ Apagar ${esc(qName(c, i))}</button>` : ""}</div>`;
  }
  function rulesTab(c) {
    return `<div class="cpk-form">${c.fmt === "pontos" ? `<p class="muted cpk-leg">Mudou um valor aqui? A tabela inteira é recalculada na hora.</p>${rulesHTML(c.cfg)}` : ptsHTML(c.cfg.pts, c.cfg.empate, c.cfg.sg)}</div>`;
  }
  function peopleHTML(c) {
    const pts = c.fmt !== "mata", out = c.ko && c.ko.out || [], pen = c.pen || [];
    return `<div class="cpk-form"><p class="muted cpk-leg">Se o nick no jogo for diferente do nome, escreva o nick: é por ele que o print acha a pessoa. Mais de um? Separe por vírgula.</p>
      <div class="cpk-ppl">${c.teams.map(t => { const o = out.includes(t.id), pn = penOf(c, t.id); return `<div class="cpk-pp ${o ? "off" : ""}"><label><span>Nome na tabela</span><input data-cpk-tn="${t.id}" maxlength="40" value="${esc(t.n)}"></label><label><span>Nick no jogo</span><input data-cpk-nick="${t.id}" maxlength="300" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc((t.al || []).join(", "))}" placeholder="igual ao nome"></label>
        <div>${pn ? `<small class="cpk-neg">−${nf(pn)} pts de punição</small>` : ""}${pts ? `<button class="btn ghost sm" data-cpk-pun="${t.id}">⚠️ Tirar pontos</button>` : ""}${o ? `<button class="btn ghost sm" data-cpk-back="${t.id}">↩ Voltar</button>` : `<button class="btn ghost sm cpk-del" data-cpk-tdel="${t.id}">✖ Remover</button>`}</div>
        ${S.pun === t.id ? `<form class="cpk-pf" data-cpk-pform="${t.id}"><label><span>Pontos a tirar</span><input class="cpk-n" name="p" inputmode="decimal" required placeholder="5"></label><label><span>Motivo</span><input name="w" maxlength="80" placeholder="Ex.: usou hack, atraso, xingou"></label><button class="btn sm">Aplicar punição</button><button type="button" class="btn ghost sm" data-cpk-pun="">Cancelar</button></form>` : ""}</div>` }).join("")}</div>
      ${c.fmt === "pontos" || c.fmt === "liga" ? addHTML() + (c.fmt === "liga" ? `<small class="muted">Quem entra agora ganha jogos contra todos, em rodadas novas no fim da tabela.</small>` : "") : `<small class="muted">Com grupos ou chave já sorteados, não dá para encaixar gente nova.</small>`}
      ${pen.length ? `<div class="cpk-f"><span>Punições aplicadas</span>${pen.slice().reverse().map(p => `<div class="cpk-rule"><b>${esc(tn(c, p.t))} <em class="cpk-neg">−${nf(p.p)}</em><small class="muted">${esc(p.why || "sem motivo escrito")} · ${pj(c, p.by)} · ${new Date(p.at).toLocaleDateString("pt-BR")}</small></b><button class="btn ghost sm" data-cpk-unpun="${p.id}">Desfazer</button></div>`).join("")}</div>` : ""}</div>`;
  }
  /* tira alguém: antes do mata-mata os jogos dele somem; no mata-mata quem ia enfrentar passa por W.O. */
  function removeTeam(c, id) {
    const n = tn(c, id), left = c.fmt === "pontos" ? 2 : 3;
    if (c.ko) {
      if (!c.ko.rounds.flat().some(m => m.a === id || m.b === id)) { toast(`${n} já não está mais na disputa.`); return }
      if (!confirm(`Tirar ${n}? Quem ia jogar contra passa por W.O. Os jogos já feitos continuam valendo.`)) return;
      c.ko.out = (c.ko.out || []).concat(id); koSync(c.ko);
    } else {
      const g = c.groups && Object.values(c.groups).find(x => x.includes(id));
      if (c.teams.length <= left - (c.fmt === "liga" ? 1 : 0) || (g && g.length <= 2)) { toast("Não dá para tirar mais ninguém: ficaria gente de menos."); return }
      if (!confirm(`Tirar ${n} do campeonato? Os ${c.fmt === "pontos" ? "pontos" : "jogos"} dele somem.`)) return;
      c.teams = c.teams.filter(t => t.id !== id); c.pen = (c.pen || []).filter(p => p.t !== id); if (c.quedas) c.quedas.forEach(q => { delete q.r[id] }); c.matches = (c.matches || []).filter(m => m.a !== id && m.b !== id);
      if (g) { g.splice(g.indexOf(id), 1); groupsToKo(c) }
      S.revs.forEach(r => r.rows.forEach(x => { ["t", "a", "b"].forEach(k => { if (x[k] === id) x[k] = "" }) }));
    }
    touch(c); render(); toast(`${n} saiu do campeonato.`);
  }

  /* ---------- foto da tabela ---------- */
  function photoData(c) {
    const B = c.fmt === "pontos" && balOf(c), pn = hasPen(c), neg = x => x.pn ? "−" + nf(x.pn) : "";
    if (c.fmt === "pontos" && S.tab === "planilha") return [{ head: ["#", "Participante", ...c.quedas.map((q, i) => qName(c, i)), ...(pn ? ["Punição"] : []), "Total"], rows: tableP(c).map((x, i) => [i + 1, tn(c, x.id), ...c.quedas.map(q => { const e = q.r[x.id]; return e && e.na ? "N/A" : has(e) ? nf(pts(c, e)) : "–" }), ...(pn ? [neg(x)] : []), nf(x.p)]), big: -1 }];
    if (c.fmt === "pontos") { const P = posOf(c).length; return [{ head: ["#", "Participante", "Pontos", ...(P ? ["1º lugar"] : []), ...c.cfg.rules.map(r => r.n), ...(B ? [BAL[B.t][1]] : []), ...(pn ? ["Punição"] : []), ...(c.cfg.dia ? ["Partidas", avgN(c), "Dias"] : ["Jogou"])], rows: tableP(c).map((x, i) => [i + 1, tn(c, x.id), nf(x.p), ...(P ? [x.w] : []), ...c.cfg.rules.map(r => nf(x.r[r.id] || 0)), ...(B ? [balF(B.t, x.bal)] : []), ...(pn ? [neg(x)] : []), ...(c.cfg.dia ? [x.n || "–", avgF(avgV(c, x))] : []), x.j]), big: 2 }] }
    const T = (t, ms, ids) => ({ title: t, head: ["#", "Participante", "P", "J", "V", ...(c.cfg.empate ? ["E"] : []), "D", isKd(c) ? "KD" : "SG", ...(pn ? ["Pun."] : [])], rows: table(c, ms, ids).map((x, i) => [i + 1, tn(c, x.id), nf(x.p), x.j, x.v, ...(c.cfg.empate ? [x.e] : []), x.d, sgT(c, x), ...(pn ? [neg(x)] : [])]), big: 2 });
    if (c.fmt === "liga") return [T("", c.matches, c.teams.map(t => t.id))];
    const out = c.fmt === "grupos" ? gLetters(c).map(l => T("Grupo " + l, c.matches.filter(m => m.st === "g" + l), groupIds(c, l))) : [];
    if (c.ko) { const R = c.ko.rounds, line = (m, f) => { const one = f && (m.a == null) !== (m.b == null), w = koWin(m, f), nm = x => x == null ? "a definir" : tn(c, x); return one ? null : ["", nm(m.a), m.wo ? (w === m.a ? "W.O." : "") : m.sa == null ? "" : m.sa + (m.pa != null && m.sa === m.sb ? ` (${m.pa})` : ""), "×", m.wo ? (w === m.b ? "W.O." : "") : m.sb == null ? "" : m.sb + (m.pb != null && m.sa === m.sb ? ` (${m.pb})` : ""), nm(m.b)] };
      R.forEach((r, i) => { const L = r.filter(m => !(i === 0 && m.a == null && m.b == null)).map(m => line(m, i === 0 && c.fmt === "mata")).filter(Boolean); if (L.length) out.push({ title: rName(R.length, i), rows: L, ko: true }) }); if (c.ko.third) out.push({ title: "3º lugar", rows: [line(c.ko.third, false)], ko: true }) }
    return out;
  }
  async function photo(c) {
    try { await document.fonts.ready } catch (e) { }
    const logo = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "ia-enzola.webp" });
    const cs = getComputedStyle(document.documentElement), H = cs.getPropertyValue("--f-head") || "system-ui", B = cs.getPropertyValue("--f-body") || "system-ui", D = photoData(c), cv = document.createElement("canvas"), x = cv.getContext("2d");
    const pad = 44, rh = 58, f = (w, z, fam) => `${w} ${z}px ${fam}`, wd = (t, ft) => { x.font = ft; return x.measureText(String(t)).width };
    const fit = (t, max, ft) => { t = String(t); if (wd(t, ft) <= max) return t; while (t.length > 1 && wd(t + "…", ft) > max) t = t.slice(0, -1); return t + "…" };
    D.forEach(d => { const n = Math.max(...d.rows.map(r => r.length), (d.head || []).length); d.w = Array.from({ length: n }, (_, k) => Math.min(k === 1 || (d.ko && k === 5) ? 420 : 260, Math.max(d.head ? wd(d.head[k], f(700, 20, B)) : 0, ...d.rows.map(r => wd(r[k] ?? "", f(800, 26, B)))) + 34)); d.tot = d.w.reduce((a, b) => a + b, 0) });
    const ch = champion(c), W = Math.round(Math.max(1080, ...D.map(d => d.tot + pad * 2))); let hh = 190 + (ch ? 92 : 0); D.forEach(d => hh += (d.title ? 56 : 0) + (d.head ? 50 : 0) + d.rows.length * rh + 30); hh += 70;
    const k = Math.min(2, 8000 / Math.max(W, hh), Math.sqrt(16e6 / (W * hh))); cv.width = Math.round(W * k); cv.height = Math.round(hh * k); x.scale(k, k); x.textBaseline = "middle";
    const g = x.createLinearGradient(0, 0, W, hh); g.addColorStop(0, "#1b1f4b"); g.addColorStop(.5, "#0f1230"); g.addColorStop(1, "#0a0c20"); x.fillStyle = g; x.fillRect(0, 0, W, hh);
    x.fillStyle = "#eab308"; x.fillRect(0, 0, W, 8); if (logo) { x.save(); x.beginPath(); x.arc(pad + 48, 92, 48, 0, 7); x.clip(); x.drawImage(logo, pad, 44, 96, 96); x.restore() }
    const tx = pad + (logo ? 120 : 0); x.textAlign = "left"; x.fillStyle = "#fff"; let ft = f(800, 44, H), tt = fit(c.name, W - tx - pad, ft); x.font = ft; x.fillText(tt, tx, 74);
    ft = f(500, 24, B); x.fillStyle = "#a9b1d6"; tt = fit(`${c.game || FMT[c.fmt][1]} · ${c.teams.length} participantes · atualizado em ${new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}`, W - tx - pad, ft); x.font = ft; x.fillText(tt, tx, 122);
    let y = 178; const box = (X, Y, w, h, c1) => { x.fillStyle = c1; x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, 14) : x.rect(X, Y, w, h); x.fill() };
    if (ch) { box(pad, y, W - pad * 2, 70, "rgba(234,179,8,.22)"); x.textAlign = "center"; ft = f(800, 32, H); x.fillStyle = "#fde047"; tt = fit(`🏆 Campeão: ${tn(c, ch)}`, W - pad * 2 - 40, ft); x.font = ft; x.fillText(tt, W / 2, y + 37); y += 92 }
    D.forEach(d => {
      if (d.title) { x.textAlign = "left"; x.font = f(800, 28, H); x.fillStyle = "#facc15"; x.fillText(d.title, pad, y + 26); y += 56 }
      const ex = Math.max(0, W - pad * 2 - d.tot), w = d.w.slice(); if (d.ko) { w[0] = 0; const mid = w[2] + w[3] + w[4]; w[1] = w[5] = (W - pad * 2 - mid) / 2 } else { const oth = w.length - 2; w[1] += ex * .4; for (let q = 2; q < w.length; q++) w[q] += ex * .6 / oth }
      const draw = (r, hd, ix) => { let X = pad; r.forEach((v, q) => { if (w[q] < 20) { X += w[q]; return } const left = q === 1 && !d.ko, right = d.ko && q === 1, isBig = !hd && (q === d.big || (d.big === -1 && q === r.length - 1)), Ft = hd ? f(700, 20, B) : f(q < 2 || isBig || d.ko ? 800 : 600, isBig ? 28 : 26, B);
        x.fillStyle = hd ? "#8f98c4" : isBig ? "#facc15" : v === "N/A" ? "#7e86ad" : String(v).startsWith("−") ? "#fca5a5" : "#fff"; x.textAlign = left || (d.ko && q === 5) ? "left" : right ? "right" : "center"; const t = fit(v ?? "", w[q] - 16, Ft); x.font = Ft;
        if (!hd && q === 0 && !d.ko && ix < 3) { x.save(); x.fillStyle = ["#eab308", "#cbd5e1", "#d97706"][ix]; x.beginPath(); x.arc(X + w[0] / 2, y + rh / 2 - 3, 19, 0, 7); x.fill(); x.restore(); x.fillStyle = "#111" }
        x.fillText(t, x.textAlign === "left" ? X + 10 : x.textAlign === "right" ? X + w[q] - 10 : X + w[q] / 2, y + (hd ? 25 : rh / 2 - 2)); X += w[q] }) };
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
  const ERR = { sem_chave: "O leitor de prints ainda não foi ligado no servidor.", cota: "A IA gratuita chegou no limite por agora. Tente daqui a pouco ou lance à mão.", calma: "Muitos prints de uma vez. Espere um minuto.", limite_dia: "Você chegou no limite de prints lidos por hoje.", grande: "Print grande demais.", ilegivel: "Não consegui entender este print. Tente um mais nítido ou lance à mão.", login: "Entre na sua conta para ler prints." };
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
    const close = c.teams.filter(t => [t.n, ...(t.al || [])].some(z => { const k = nk(z); return k.length > 3 && N.some(n => n.length > 3 && (n.includes(k) || k.includes(n) || lev(n, k) <= Math.floor(Math.max(n.length, k.length) / 5))) })); return close.length === 1 ? close[0].id : "";
  }
  const sepOf = c => S.sep == null ? !!c.cfg.dia : S.sep;
  const pend = c => S.revs.filter(r => r.cid === c.id);
  function printsHTML(c) {
    const P = c.prints || [], pt = c.fmt === "pontos", busy = S.busy && S.busy.cid === c.id;
    if (pt && S.tgt !== "new" && !c.quedas.some(q => q.id === S.tgt)) S.tgt = (c.quedas.find(q => !qDone(q)) || {}).id || (c.cfg.dia ? c.quedas[c.quedas.length - 1].id : "new");
    return `${pend(c).map(r => revHTML(c, r)).join("")}<div class="cpk-form"><p class="muted cpk-leg">Mande o print da tela de resultado. A IA lê os nomes e os números, você confere e os pontos entram na tabela.</p>
      ${pt ? `<label class="cpk-f cpk-short"><span>Lançar em</span><select data-cpk-tgt>${c.quedas.map((q, i) => `<option value="${q.id}" ${S.tgt === q.id ? "selected" : ""}>${esc(qName(c, i))}${qDone(q) ? " (já tem dados)" : ""}</option>`).join("")}<option value="new" ${S.tgt === "new" ? "selected" : ""}>➕ ${esc(qNew(c))}</option></select></label>
      <label class="ck"><input type="checkbox" data-cpk-sep ${sepOf(c) ? "checked" : ""}> Cada print é de uma partida diferente${c.cfg.dia ? " (soma tudo no mesmo dia)" : ` (cada um vira ${fem(c) ? "uma" : "um"} ${esc(c.cfg.unit.toLowerCase())})`}</label>` : ""}
      <label class="btn cpk-up ${busy ? "off" : ""}">${busy ? `<span class="hub-spin"></span> ${esc(S.busy.t)}` : "📤 Enviar prints"}<input type="file" accept="image/*" multiple data-cpk-file ${busy ? "disabled" : ""} hidden></label>
      <button class="btn ghost sm" data-cpk-tab="gente">🎮 O nick é diferente do nome? Cadastre aqui</button><small class="muted">Os prints passam pela IA do Google para serem lidos. Até 12 por vez.</small></div>
      ${P.length ? `<h4 class="cpk-h">Armazém · ${P.length} print${P.length > 1 ? "s" : ""}</h4><div class="cpk-pg2">${P.slice().reverse().map(p => { const i = pt ? c.quedas.findIndex(q => q.id === p.q) : -1; return `<div class="cpk-pr"><a href="${esc(/^https:\/\//.test(p.url) ? p.url : "#")}" target="_blank" rel="noopener"><img src="${esc(p.url)}" alt="Print do resultado" loading="lazy"></a><small>${p.st === "ok" ? "✅ Lançado" : "⏳ Falta conferir"}${i >= 0 ? " · " + esc(qName(c, i)) : ""}<br>${pj(c, p.by)}</small><div><button class="btn ghost sm" data-cpk-pread="${p.id}" ${busy ? "disabled" : ""}>${p.st === "ok" ? "Ler de novo" : "Ler"}</button>${p.by === (user && user.id) || isOwner(c) ? `<button class="iconbtn" data-cpk-pdel="${p.id}" aria-label="Apagar print" title="Apagar">🗑️</button>` : ""}</div></div>` }).join("")}</div>` : `<p class="muted cpk-empty">Nenhum print guardado ainda.</p>`}`;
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
  async function addPrints(files) {
    const c = cur(); if (!c || S.busy) return; if (!user || !sb) { toast(ERR.login); return }
    files = files.filter(f => /^image\//.test(f.type)); if (files.length > 12) { toast("Até 12 prints por vez. Peguei os 12 primeiros."); files = files.slice(0, 12) } if (!files.length) return;
    const cid = c.id, ids = []; let warn = "";
    for (let i = 0; i < files.length; i++) {
      S.busy = { cid, t: `Enviando ${i + 1} de ${files.length}…` }; soft();
      try {
        const b = await toJpg(files[i]), p = { id: uid(), url: await hmUpload(b), by: user.id, at: Date.now(), st: "novo", q: null }; S.blob[p.id] = b;
        const k = S.list.find(x => x.id === cid); if (!k) break; k.prints = (k.prints || []).concat(p); touch(k); ids.push(p.id);
      } catch (e) { warn = /limite/i.test(e.message || "") ? "Seu espaço de fotos está cheio. Apague prints ou posts antigos." : "Não consegui enviar um dos prints." }
    }
    S.busy = null; if (warn) toast(warn); soft(); if (ids.length) readPrints(cid, ids);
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
  function learn(c, id, n) { const t = c.teams.find(x => x.id === id), k = nk(n); if (!t || !k || n.length > 40 || nk(t.n) === k || (t.al || []).some(a => nk(a) === k)) return; setNicks(c, t, (t.al || []).concat(n.replace(/,/g, " ")).slice(-12)) }
  function applyRev(r) {
    const c = cur(); if (!c || r.cid !== c.id) return; const had = champion(c), B = c.fmt === "pontos" && balOf(c); let n = 0, skip = 0, half = false;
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
        if (!m) { skip++; return } const f = m.a !== x.a; m.sa = num(f ? x.sb : x.sa); m.sb = num(f ? x.sa : x.sb); if (m.sa === m.sb && x.pa != null && x.pb != null && "pa" in m) { m.pa = num(f ? x.pb : x.pa); m.pb = num(f ? x.pa : x.pb) }
        learn(c, x.a, x.na); learn(c, x.b, x.nb); if (c.ko) koSync(c.ko); n++;
      });
      if (!n) { toast("Não achei jogo sem placar entre esses participantes."); return } if (c.fmt === "grupos") groupsToKo(c);
    }
    (c.prints || []).forEach(p => { if (r.pids.includes(p.id)) { p.st = "ok"; p.q = r.q || null } });
    S.revs = S.revs.filter(x => x !== r); if (r.mode === "pontos" && !pend(c).length) S.tab = "lancar"; touch(c); render();
    const ch = champion(c); if (ch && ch !== had) { confetti(); toast(`🏆 ${tn(c, ch)} é o campeão!`) } else toast(`✅ ${n} ${n === 1 ? "resultado lançado" : "resultados lançados"}${skip ? ` · ${skip} ignorado${skip > 1 ? "s" : ""}` : ""}${half ? ` · Confira ${c.cfg.rules.find(r => r.id === B.b).n.toLowerCase()}: só uma parte tinha esse número` : ""}`);
  }
  /* lançamento à mão */
  function setEntry(el) {
    const c = cur(), q = c && curQ(c); if (!q) return; const [t, k] = el.dataset.cpkEn.split(":"), e = q.r[t] = q.r[t] || { v: {} }, dupes = () => { const m = {}; Object.values(q.r).forEach(x => { if (x.pos && !x.na) m[x.pos] = (m[x.pos] || 0) + 1 }); return Object.values(m).some(x => x > 1) }, d0 = dupes();
    e.v = e.v || {}; delete e.na; const v = k === "n" ? num(el.value) : k === "pos" ? (n => n ? Math.max(1, Math.min(200, Math.round(n))) : null)(dec(el.value)) : dec(el.value);
    if (k === "pos" || k === "n") { if (v == null) delete e[k]; else e[k] = v } else if (v == null) delete e.v[k]; else e.v[k] = v;
    if (!has(e)) delete q.r[t]; touch(c); el.value = v == null ? "" : nf(v);
    const b = root.querySelector(`[data-cpk-pp="${t}"]`); if (b) b.textContent = has(e) ? nf(pts(c, e)) : ""; if (d0 !== dupes()) S.later = true;
  }
  function csv(c) {
    const B = balOf(c), T = tableP(c), q = v => `"${String(v).replace(/^[=+@-]/, "'$&").replace(/"/g, '""')}"`, R = c.cfg.rules, H = ["Participante"]; c.quedas.forEach((x, i) => { if (posOf(c).length) H.push(qName(c, i) + " colocação"); if (c.cfg.dia) H.push(qName(c, i) + " partidas"); R.forEach(r => H.push(`${qName(c, i)} ${r.n}`)); H.push(qName(c, i) + " pontos") }); if (hasPen(c)) H.push("Punição"); if (B) H.push(BAL[B.t][1]); H.push("Total");
    const L = T.map(x => { const o = [q(tn(c, x.id))]; c.quedas.forEach(z => { const e = z.r[x.id], na = e && e.na ? "N/A" : ""; if (posOf(c).length) o.push(na || (e && e.pos) || ""); if (c.cfg.dia) o.push(na || (e && e.n != null ? e.n : "")); R.forEach(r => o.push(na || (e && e.v && e.v[r.id] != null ? nf(e.v[r.id]) : ""))); o.push(na || (has(e) ? nf(pts(c, e)) : "")) }); if (hasPen(c)) o.push(x.pn ? nf(-x.pn) : ""); if (B) o.push(x.bal == null ? "" : balF(B.t, x.bal).replace("+", "")); o.push(nf(x.p)); return o.join(";") });
    pkDownload(new Blob(["\ufeff" + [H.map(q).join(";"), ...L].join("\r\n")], { type: "text/csv;charset=utf-8" }), `${pkSafeName(c.name)}.csv`);
  }
  const inp = (mid, side, v, dis) => `<input class="cpk-sc" inputmode="numeric" pattern="[0-9]*" maxlength="3" data-cpk-sc="${mid}:${side}" value="${v == null ? "" : v}" ${dis ? "disabled" : ""} aria-label="Placar">`;
  function matchRow(c, m) {
    const w = m.sa != null && m.sb != null ? (m.sa > m.sb ? "a" : m.sb > m.sa ? "b" : "e") : "";
    return `<div class="cpk-m ${w ? "done" : ""}"><span class="cpk-t a ${w === "a" ? "win" : ""}">${esc(tn(c, m.a))}</span>${inp(m.id, "a", m.sa)}<i>×</i>${inp(m.id, "b", m.sb)}<span class="cpk-t b ${w === "b" ? "win" : ""}">${esc(tn(c, m.b))}</span></div>`;
  }
  function tableHTML(c, ms, ids, hl) {
    const t = table(c, ms, ids);
    return `<div class="cpk-tw"><table class="cpk-tb"><thead><tr><th>#</th><th class="l">Participante</th><th>P</th><th>J</th><th>V</th>${c.cfg.empate ? "<th>E</th>" : ""}<th>D</th>${isKd(c) ? "<th>Kills</th><th>Mortes</th><th>KD</th>" : "<th>GP</th><th>GC</th><th>SG</th>"}${hasPen(c) ? "<th>Pun.</th>" : ""}</tr></thead><tbody>${t.map((r, i) => `<tr class="${i < (hl || 0) ? "q" : ""}"><td>${i + 1}</td><td class="l">${esc(tn(c, r.id))}</td><td><b>${nf(r.p)}</b></td><td>${r.j}</td><td>${r.v}</td>${c.cfg.empate ? `<td>${r.e}</td>` : ""}<td>${r.d}</td><td>${r.gp}</td><td>${r.gc}</td><td>${sgT(c, r)}</td>${hasPen(c) ? `<td class="cpk-neg">${r.pn ? "−" + nf(r.pn) : ""}</td>` : ""}</tr>`).join("")}</tbody></table></div>`;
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
    return `<div class="cpk-br">${R.map((r, i) => `<div class="cpk-col"><h4 class="cpk-h">${rName(R.length, i)}</h4>${r.map(m => koMatch(c, m, i === 0 && c.fmt === "mata")).join("")}${i === R.length - 1 && c.ko.third ? `<h4 class="cpk-h">3º lugar</h4>${koMatch(c, c.ko.third, false)}` : ""}</div>`).join("")}</div>`;
  }
  function podium(c) {
    const ch = champion(c); if (!ch) return "";
    let second = null, third = null;
    if (c.fmt === "pontos") { const t = tableP(c); second = t[1] && t[1].id; third = t[2] && t[2].id }
    else if (c.fmt === "liga") { const t = table(c, c.matches, c.teams.map(x => x.id)); second = t[1] && t[1].id; third = t[2] && t[2].id }
    else { const f = c.ko.rounds[c.ko.rounds.length - 1][0]; second = koLose(f, c.ko.rounds.length === 1); if (c.ko.third) third = koWin(c.ko.third, false) }
    return `<div class="cpk-champ"><div class="cpk-fx" id="cpk-fx"></div><span class="cpk-cup">🏆</span><small>Campeão</small><b>${esc(tn(c, ch))}</b>
      <div class="cpk-pod">${second ? `<span>🥈 ${esc(tn(c, second))}</span>` : ""}${third ? `<span>🥉 ${esc(tn(c, third))}</span>` : ""}</div></div>`;
  }
  function campHTML(c) {
    const tabs = c.fmt === "pontos" ? [["tabela", "📊 Tabela"], ["lancar", "✏️ Lançar"], ["planilha", "📋 Planilha"]] : c.fmt === "liga" ? [["tabela", "📊 Tabela"], ["jogos", "📅 Jogos"]] : c.fmt === "mata" ? [["chave", "⚔️ Chaveamento"]] : [["grupos", "🧩 Grupos"], ["jogos", "📅 Jogos"], ["chave", "⚔️ Mata-mata"]];
    tabs.push(["prints", "📸 Prints"]); if (c.fmt !== "mata") tabs.push(["regras", "⚙️ Pontuação"]); tabs.push(["gente", "👥 Participantes"]); tabs.push(["equipe", "🛡️ Moderadores"]);
    if (!tabs.some(t => t[0] === S.tab)) S.tab = tabs[0][0];
    const [d, t] = progress(c);
    let body = "";
    if (S.tab === "prints") body = printsHTML(c); else if (S.tab === "regras") body = rulesTab(c); else if (S.tab === "gente") body = peopleHTML(c); else if (S.tab === "equipe") body = teamHTML(c);
    else if (S.tab === "planilha") body = sheetHTML(c); else if (S.tab === "lancar") body = launchHTML(c); else if (S.tab === "tabela" && c.fmt === "pontos") body = tabPHTML(c);
    else if (S.tab === "tabela") body = tableHTML(c, c.matches, c.teams.map(x => x.id), 1) + `<p class="muted cpk-leg">P pontos · J jogos · V vitórias${c.cfg.empate ? " · E empates" : ""} · D derrotas · ${isKd(c) ? "KD = kills ÷ mortes, contando o placar de cada jogo. Desempate: vitórias, KD e kills" : "GP gols/pontos feitos · GC sofridos · SG saldo. Desempate: vitórias, saldo e gols feitos"}.</p>`;
    else if (S.tab === "jogos") body = gamesHTML(c);
    else if (S.tab === "grupos") body = `<div class="cpk-gs">${gLetters(c).map(l => `<div><p class="cpk-gl">Grupo ${l}</p>${tableHTML(c, c.matches.filter(m => m.st === "g" + l), groupIds(c, l), 2)}</div>`).join("")}</div><p class="muted cpk-leg">Os 2 primeiros de cada grupo (em verde) vão para o mata-mata.</p>`;
    else body = bracketHTML(c);
    return `<div class="cpk-camp"><div class="cpk-top"><button class="btn ghost sm" data-cpk="home">←</button><span class="cpk-ie">${c.e}</span><div><h3>${esc(c.name)}</h3><small>${c.game ? `🎮 ${esc(c.game)}` : `${FMT[c.fmt][0]} ${FMT[c.fmt][1]}`} · ${c.teams.length} participantes · ${d}/${t} ${c.fmt === "pontos" ? "rodadas" : "jogos"}</small></div></div>
      ${podium(c)}
      <div class="pk-seg">${tabs.map(([k, n]) => `<button class="${S.tab === k ? "on" : ""}" data-cpk-tab="${k}">${n}</button>`).join("")}</div>
      <div class="cpk-body">${body}</div>
      <div class="cpk-acts"><button class="btn sm" data-cpk="foto">🖼️ Baixar foto da tabela</button><button class="btn ghost sm" data-cpk="share">📤 Compartilhar</button><button class="btn ghost sm" data-cpk="copy">📋 Copiar texto</button><button class="btn ghost sm" data-cpk="ren">✏️ Renomear</button>${isOwner(c) ? `<button class="btn ghost sm cpk-del" data-cpk="del">🗑️ Apagar</button>` : ""}</div></div>`;
  }
  function render() {
    if (!root) return; S.later = false; const c = cur(), sx = [...root.querySelectorAll(".cpk-tw,.cpk-rds")].map(e => e.scrollLeft);
    if (S.view === "camp" && !c) S.view = "home";
    root.innerHTML = `<div class="cpk">${S.view === "new" ? formHTML() : S.view === "camp" ? campHTML(c) : homeHTML()}</div>`;
    [...root.querySelectorAll(".cpk-tw,.cpk-rds")].forEach((e, i) => { if (sx[i]) e.scrollLeft = sx[i] });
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
      if (ch && ch !== had) { confetti(); toast(`🏆 ${tn(c, ch)} é o campeão!`); return }
      const all = [...root.querySelectorAll("[data-cpk-sc]")];
      if (keep) { const x = all.find(i => i.dataset.cpkSc === keep); if (x) { x.focus(); try { x.select() } catch (e) { } } }
      else if (go) { const i = all.findIndex(x => x.dataset.cpkSc === key), nx = all.slice(i + 1).find(x => !x.disabled && x.value === ""); if (nx) nx.focus() }
    }, 0);
  }
  function shareText(c) {
    const ch = champion(c); let t = `${c.e} ${c.name}\n`;
    if (ch) t += `🏆 Campeão: ${tn(c, ch)}\n`;
    if (c.fmt === "pontos") t += "\n📊 Classificação:\n" + tableP(c).map((r, i) => `${i + 1}. ${tn(c, r.id)} — ${nf(r.p)} pts (${c.cfg.rules.map(x => `${nf(r.r[x.id] || 0)} ${x.n.toLowerCase()}`).join(", ")}${balOf(c) ? `, ${BAL[balOf(c).t][1]} ${balF(balOf(c).t, r.bal)}` : ""})`).join("\n") + "\n";
    if (c.fmt === "liga") t += "\n📊 Classificação:\n" + table(c, c.matches, c.teams.map(x => x.id)).map((r, i) => `${i + 1}. ${tn(c, r.id)} — ${r.p} pts (${r.v}V ${r.e}E ${r.d}D, ${isKd(c) ? "KD" : "saldo"} ${sgT(c, r)})`).join("\n");
    if (c.fmt === "grupos") gLetters(c).forEach(l => { t += `\nGrupo ${l}:\n` + table(c, c.matches.filter(m => m.st === "g" + l), groupIds(c, l)).map((r, i) => `${i + 1}. ${tn(c, r.id)} — ${r.p} pts`).join("\n") + "\n" });
    if (c.ko) c.ko.rounds.forEach((r, i) => { const ls = r.filter(m => m.a != null && m.b != null).map(m => `${tn(c, m.a)} ${m.sa ?? "–"} × ${m.sb ?? "–"} ${tn(c, m.b)}${m.pa != null && m.sa === m.sb ? ` (pên. ${m.pa}×${m.pb})` : ""}`); if (ls.length) t += `\n⚔️ ${rName(c.ko.rounds.length, i)}:\n${ls.join("\n")}\n` });
    if (hasPen(c)) t += "\n⚠️ Punições:\n" + c.pen.map(p => `${tn(c, p.t)}: −${nf(p.p)} pts${p.why ? ` (${p.why})` : ""}`).join("\n") + "\n";
    return t + "\n(feito no Criador de Campeonato do Jogos Enzola)";
  }

  function mount(el, sub) {
    root = el; load(); S.view = S.view === "camp" && cur() ? "camp" : "home"; S.want = sub || ""; if (sub && S.list.some(c => c.id === sub)) { openCamp(sub); S.want = "" }
    render(); cloud().then(pull); clearInterval(poll); poll = setInterval(() => { if (root && !document.hidden) pull() }, 12000);
  }
  function stop() { root = null; clearInterval(poll) }
  /* mudar a pontuação: no formulário de criação ou no campeonato aberto */
  function editRules(fn, draw = true) { const n = S.view === "new", c = cur(), o = n ? S.form : c && c.cfg; if (!o) return; fn(o); if (!n) touch(c); if (draw) render() }
  document.addEventListener("click", e => {
    if (!root || !document.body.contains(root)) return; let b;
    if ((b = e.target.closest("[data-cpk-open]"))) { openCamp(b.dataset.cpkOpen); return render() }
    if ((b = e.target.closest("[data-cpk-pre]"))) { setCfg(S.form, b.dataset.cpkPre); return render() }
    if ((b = e.target.closest("[data-cpk-dia]"))) { const d = b.dataset.cpkDia === "1"; return editRules(o => { if (o.dia === d) return; o.dia = d; if (d && /^(queda|rodada|partida)$/i.test(o.unit)) o.unit = "Dia"; else if (!d && /^dia$/i.test(o.unit)) o.unit = "Partida" }) }
    if ((b = e.target.closest("[data-cpk-bal]"))) { const k = b.dataset.cpkBal; return editRules(o => { if (k !== (o.bal ? o.bal.t : "")) setBal(o, k, S.view === "new" ? null : cur()) }) }
    if ((b = e.target.closest("[data-cpk-sg]"))) { const k = b.dataset.cpkSg; return editRules(o => { if (k) o.sg = k; else delete o.sg }) }
    if (e.target.closest("[data-cpk-radd]")) return editRules(o => o.rules.push({ id: uid(), n: "Critério", v: 1 }));
    if ((b = e.target.closest("[data-cpk-rdel]"))) { const id = b.dataset.cpkRdel; if (S.view !== "new" && cur().quedas.some(q => Object.values(q.r).some(x => x.v && x.v[id])) && !confirm("Este critério já tem números lançados. Tirar mesmo assim?")) return; return editRules(o => { o.rules = o.rules.filter(r => r.id !== id); if (o.bal && [o.bal.a, o.bal.b].includes(id)) delete o.bal }) }
    if ((b = e.target.closest("[data-cpk-padd]"))) { const k = +b.dataset.cpkPadd; return editRules(o => { if (k > 0) { if (o.pos.length < 60) o.pos.push(0) } else o.pos.pop() }) }
    if ((b = e.target.closest("[data-cpk-q]"))) { S.q = b.dataset.cpkQ; S.tab = "lancar"; return render() }
    if ((b = e.target.closest("[data-cpk-na]"))) { const c = cur(), q = curQ(c), t = b.dataset.cpkNa; if (q.r[t] && q.r[t].na) delete q.r[t]; else q.r[t] = { na: 1 }; touch(c); return render() }
    if ((b = e.target.closest("[data-cpk-tdel]"))) return removeTeam(cur(), b.dataset.cpkTdel);
    if ((b = e.target.closest("[data-cpk-back]"))) { const c = cur(); c.ko.out = (c.ko.out || []).filter(x => x !== b.dataset.cpkBack); koSync(c.ko); touch(c); return render() }
    if ((b = e.target.closest("[data-cpk-pun]"))) { S.pun = b.dataset.cpkPun; render(); const i = root.querySelector("[data-cpk-pform] [name=p]"); if (i) i.focus(); return }
    if ((b = e.target.closest("[data-cpk-unpun]"))) { const c = cur(); c.pen = c.pen.filter(p => p.id !== b.dataset.cpkUnpun); touch(c); return render() }
    if ((b = e.target.closest("[data-cpk-madd]"))) { const c = cur(); b.disabled = true; return void setMods(c, (S.meta[c.id] ? S.meta[c.id].mods : []).concat(b.dataset.cpkMadd)) }
    if ((b = e.target.closest("[data-cpk-mdel]"))) { const c = cur(); return void setMods(c, S.meta[c.id].mods.filter(x => x !== b.dataset.cpkMdel)) }
    if ((b = e.target.closest("[data-cpk-pread]"))) { const c = cur(), p = c.prints.find(x => x.id === b.dataset.cpkPread); if (!p) return; if (p.st === "ok" && p.q) S.tgt = p.q; return void readPrints(c.id, [p.id]) }
    if ((b = e.target.closest("[data-cpk-pdel]"))) { const c = cur(), p = c.prints.find(x => x.id === b.dataset.cpkPdel); if (!p || !confirm("Apagar este print? Os pontos já lançados continuam.")) return; c.prints = c.prints.filter(x => x !== p); hmRemoveFile(p.url); touch(c); return render() }
    if ((b = e.target.closest("[data-cpk-rok]"))) { const r = S.revs.find(x => x.id === b.dataset.cpkRok); if (r) applyRev(r); return }
    if ((b = e.target.closest("[data-cpk-rno]"))) { S.revs = S.revs.filter(x => x.id !== b.dataset.cpkRno); return render() }
    if ((b = e.target.closest("[data-cpk-tab]"))) { S.tab = b.dataset.cpkTab; return render() }
    if ((b = e.target.closest("[data-cpk-rd]"))) { S.rd = +b.dataset.cpkRd; return render() }
    if ((b = e.target.closest("[data-cpk-e]"))) { S.form.e = b.dataset.cpkE; if (S.form.e === "🎯") S.form.fmt = "pontos"; return render() }
    if ((b = e.target.closest("[data-cpk-fmt]"))) { S.form.fmt = b.dataset.cpkFmt; return render() }
    if ((b = e.target.closest("[data-cpk-fr]"))) { const n = b.dataset.cpkFr, L = S.form.names.split("\n").map(s => s.trim()).filter(Boolean); if (!L.some(x => x.toLowerCase() === n.toLowerCase())) L.push(n); S.form.names = L.join("\n"); b.disabled = true; const ta = $("#cpk-names"); if (ta) ta.value = S.form.names; const cn = $("#cpk-n"); if (cn) cn.textContent = L.length; return }
    if ((b = e.target.closest("[data-cpk]"))) {
      const a = b.dataset.cpk, c = cur();
      if (a === "new") { newForm(); render() }
      else if (a === "home") { S.view = "home"; render() }
      else if (a === "create") create();
      else if (a === "copy" && c) { const t = shareText(c); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("📋 Texto copiado!"), () => toast("Não consegui copiar.")) }
      else if (a === "share" && c) { const t = shareText(c); if (navigator.share) navigator.share({ title: c.name, text: t }).catch(() => { }); else window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener") }
      else if (a === "ren" && c) { const n = prompt("Novo nome do campeonato:", c.name); if (n && n.trim()) { c.name = n.trim().slice(0, 60); touch(c); render() } }
      else if (a === "del" && c) { if (!confirm(`Apagar "${c.name}"? Não dá para desfazer.`)) return; const go = () => { S.list = S.list.filter(x => x.id !== c.id); delete S.meta[c.id]; S.view = "home"; save(); render() }; if (!S.meta[c.id]) go(); else sb.from("camps").delete().eq("id", c.id).then(({ error }) => error ? toast("Não consegui apagar agora.") : go()) }
      else if (a === "fim" && c) { c.fim = !c.fim; touch(c); render(); const ch = champion(c); if (ch) { confetti(); toast(`🏆 ${tn(c, ch)} é o campeão!`) } }
      else if (a === "csv" && c) csv(c);
      else if (a === "foto" && c) { b.disabled = true; photo(c).then(f => { pkDownload(f, `${pkSafeName(c.name)}.png`); toast("🖼️ Foto da tabela baixada!") }, () => toast("Não consegui criar a foto.")).then(() => { b.disabled = false }) }
      else if (a === "qadd" && c) { if (c.quedas.length >= 120) return; const q = { id: uid(), r: {} }; c.quedas.push(q); S.q = q.id; touch(c); render() }
      else if (a === "qna" && c) { const q = curQ(c); c.teams.forEach(t => { if (!has(q.r[t.id])) q.r[t.id] = { na: 1 } }); touch(c); render() }
      else if (a === "qdel" && c) { const q = curQ(c); if (qDone(q) && !confirm("Apagar esta rodada e os pontos dela?")) return; c.quedas = c.quedas.filter(x => x !== q); S.q = ""; touch(c); render() }
      else if (a === "leave" && c) { if (!confirm(`Sair da moderação de "${c.name}"?`)) return; sb.rpc("camp_leave", { p_id: c.id }).then(({ error }) => { if (error) { toast("Não consegui sair agora."); return } drop(c.id); S.view = "home"; render() }) }
    }
  });
  document.addEventListener("change", e => {
    if (!root || !document.body.contains(root)) return; const t = e.target;
    if (t.matches("[data-cpk-sc]")) return setScore(t);
    const D = t.dataset, c = cur();
    if (D.cpkEn) return setEntry(t);
    if (D.cpkPt) { const i = +D.cpkPt, v = dec(t.value) ?? 0; t.value = nf(v); if (S.view === "new") S.form.pts[i] = v; else if (c) { c.cfg.pts[i] = v; touch(c) } return }
    if (D.cpkBs) return editRules(o => { if (o.bal) o.bal[D.cpkBs] = t.value });
    if (D.cpkRn) return editRules(o => { const r = o.rules.find(x => x.id === D.cpkRn); if (r) r.n = t.value = t.value.trim().slice(0, 24) || r.n }, false);
    if (D.cpkRv) return editRules(o => { const r = o.rules.find(x => x.id === D.cpkRv); if (r) { r.v = dec(t.value) ?? 0; t.value = nf(r.v) } }, false);
    if (D.cpkPos) return editRules(o => { const v = dec(t.value) ?? 0; o.pos[+D.cpkPos] = v; t.value = nf(v) }, false);
    if ("cpkUnit" in D) return editRules(o => { o.unit = t.value = t.value.trim().slice(0, 14) || o.unit }, false);
    if ("cpkQn" in D && c) { const q = curQ(c), v = t.value.trim().slice(0, 18); if (v) q.n = v; else delete q.n; touch(c); S.later = true; return }
    if (D.cpkNick && c) { const x = c.teams.find(y => y.id === D.cpkNick); if (!x) return; setNicks(c, x, nicks(t.value)); t.value = x.al.join(", "); S.later = true; pend(c).forEach(r => { if (r.mode === "pontos") r.rows.forEach(w => { if (!w.t) w.t = whoIs(c, [w.nm, ...w.jog], null) }) }); touch(c); return }
    if (D.cpkTn && c) { const x = c.teams.find(y => y.id === D.cpkTn), v = t.value.trim().slice(0, 40); if (x && v) { x.n = v; touch(c) } else if (x) t.value = x.n; return }
    if ("cpkTgt" in D) { S.tgt = t.value; return }
    if ("cpkSep" in D) { S.sep = t.checked; return }
    if ("cpkFile" in D) { const f = [...t.files]; t.value = ""; t.blur(); return void addPrints(f) }
    if (D.cpkRsum) { const r = S.revs.find(x => x.id === D.cpkRsum); if (r) r.sum = t.checked; return }
    if (D.cpkRe) { const [id, i, k, rid] = D.cpkRe.split(":"), r = S.revs.find(x => x.id === id), x = r && r.rows[+i]; if (!x) return; if (k === "v") x.v[rid] = dec(t.value); else if (["pos", "n", "sa", "sb"].includes(k)) x[k] = num(t.value) || (k === "pos" ? null : num(t.value)); else x[k] = t.value; S.later = true; if (t.tagName === "SELECT") { t.blur(); render() } return }
    if (t.id === "cpk-nq") { S.form.nq = Math.max(1, Math.min(60, Math.round(+t.value) || 1)); t.value = S.form.nq; return }
    if (!S.form) return;
    if (t.id === "cpk-ida") S.form.ida = t.checked; else if (t.id === "cpk-emp") { S.form.empate = t.checked; render() } else if (t.id === "cpk-3") S.form.terceiro = t.checked; else if (t.id === "cpk-shuf") S.form.shuffle = t.checked; else if (t.id === "cpk-ng") S.form.ng = +t.value;
  });
  document.addEventListener("input", e => {
    if (!root || !document.body.contains(root)) return; const t = e.target;
    if (t.matches("[data-cpk-sc]")) { const v = t.value.replace(/\D/g, "").slice(0, 3); if (v !== t.value) t.value = v; return }
    if (!S.form) return;
    if (t.id === "cpk-name") S.form.name = t.value; else if (t.id === "cpk-game") S.form.game = t.value;
    else if (t.id === "cpk-names") { S.form.names = t.value; const cn = $("#cpk-n"); if (cn) cn.textContent = t.value.split(/\n|;/).map(s => s.trim()).filter(Boolean).length }
  });
  document.addEventListener("submit", e => {
    const ad = e.target.closest && e.target.closest("[data-cpk-add]");
    if (ad && root) { e.preventDefault(); const c = cur(), n = ad.elements.n.value.trim().slice(0, 40); if (!c || !n) return; if (addTeam(c, n, nicks(ad.elements.k.value))) { if (document.activeElement) document.activeElement.blur(); render(); toast(`${n} entrou no campeonato!`) } return }
    const f = e.target.closest && e.target.closest("[data-cpk-pform]"); if (!f || !root) return; e.preventDefault(); const c = cur(), v = Math.abs(dec(f.elements.p.value) || 0); if (!v) { toast("Escreva quantos pontos tirar."); return }
    c.pen = (c.pen || []).concat({ id: uid(), t: f.dataset.cpkPform, p: v, why: f.elements.w.value.trim().slice(0, 80), by: user ? user.id : null, at: Date.now() }); S.pun = ""; touch(c); if (document.activeElement) document.activeElement.blur(); render(); toast(`⚠️ ${tn(c, f.dataset.cpkPform)} perdeu ${nf(v)} pts.`);
  });
  document.addEventListener("focusout", () => { if (S.later) setTimeout(() => { if (S.later) soft() }, 0) });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && root && e.target.matches && e.target.matches("[data-cpk-en]")) { const a = [...root.querySelectorAll("[data-cpk-en]:not(:disabled)")], n = a[a.indexOf(e.target) + 1]; if (n) { n.focus(); n.select() } else e.target.blur(); return } if (e.key === "Enter" && e.target.matches && e.target.matches("[data-cpk-sc]")) { e.target.dataset.go = 1; e.target.blur() } });
  PK.camp = { mount, stop };
})();
