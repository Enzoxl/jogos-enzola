/* Pacote Enzola — Criador de Campeonato.
   Formatos: pontos corridos (só ida ou ida e volta), mata-mata (com folgas e disputa de 3º lugar) e grupos + mata-mata.
   Placar direto na tela, tabela de classificação, chaveamento, campeão com festa e texto para compartilhar.
   Salvo no aparelho e na conta (tabela game_saves, jogo "camp"). */
(function () {
  const ESP = [["⚽", "Futebol"], ["🏀", "Basquete"], ["🏐", "Vôlei"], ["🎮", "Videogame"], ["♟️", "Xadrez"], ["🏓", "Ping-pong"], ["🃏", "Truco"], ["🏆", "Outro"]];
  const FMT = { liga: ["📋", "Pontos corridos", "Todo mundo joga contra todo mundo. Campeão é quem fizer mais pontos."], mata: ["⚔️", "Mata-mata", "Perdeu, tá fora. Chaveamento até a grande final."], grupos: ["🧩", "Grupos + mata-mata", "Fase de grupos estilo Copa, e os 2 melhores de cada grupo vão para o mata-mata."] };
  const KEY = () => "pk-camp:" + (user ? user.id : "x");
  const S = { list: [], cur: null, tab: "", rd: 0, view: "home", form: null, ts: 0 };
  let root = null, cT = 0;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n };
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a };
  const num = v => v === "" || v == null || isNaN(+v) ? null : Math.max(0, Math.min(999, Math.round(+v)));

  /* ---------- salvar ---------- */
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY()) || "null"); if (o && Array.isArray(o.list)) { S.list = o.list; S.ts = o.ts || 0 } } catch (e) { } }
  function save() {
    S.ts = Date.now(); try { localStorage.setItem(KEY(), JSON.stringify({ list: S.list, ts: S.ts })) } catch (e) { }
    if (!user || !sb) return; clearTimeout(cT);
    cT = setTimeout(() => sb.from("game_saves").upsert({ user_id: user.id, game: "camp", data: { list: S.list, ts: S.ts }, updated_at: new Date().toISOString() }).then(() => { }, () => { }), 1500);
  }
  async function cloud() {
    if (!user || !sb) return;
    try {
      const { data } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "camp").maybeSingle();
      const L = data && data.data && data.data.list; if (!Array.isArray(L)) return;
      let ch = 0; const by = Object.fromEntries(S.list.map(c => [c.id, c]));
      L.forEach(c => { const m = by[c.id]; if (!m || (c.upd || 0) > (m.upd || 0)) { by[c.id] = c; ch = 1 } });
      if (ch) { S.list = Object.values(by).sort((a, b) => (b.upd || 0) - (a.upd || 0)); try { localStorage.setItem(KEY(), JSON.stringify({ list: S.list, ts: Date.now() })) } catch (e) { } if (root && document.body.contains(root)) render() }
    } catch (e) { }
  }
  const cur = () => S.list.find(c => c.id === S.cur);
  const tn = (c, id) => { const t = c.teams.find(x => x.id === id); return t ? t.n : "?" };
  const touch = c => { c.upd = Date.now(); save() };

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
    if (m.a == null || m.b == null || m.sa == null || m.sb == null) return null;
    if (m.sa !== m.sb) return m.sa > m.sb ? m.a : m.b;
    if (m.pa == null || m.pb == null || m.pa === m.pb) return null; return m.pa > m.pb ? m.a : m.b;
  }
  const koLose = (m, first) => { const w = koWin(m, first); return w == null ? null : w === m.a ? m.b : m.a };
  /* recalcula quem chega em cada fase (se um placar antigo mudar, a fase seguinte é refeita) */
  function koSync(k) {
    for (let r = 1; r < k.rounds.length; r++) k.rounds[r].forEach((m, j) => {
      const a = koWin(k.rounds[r - 1][2 * j], r === 1), b = koWin(k.rounds[r - 1][2 * j + 1], r === 1);
      if (m.a !== a || m.b !== b) { m.a = a; m.b = b; m.sa = m.sb = m.pa = m.pb = null }
    });
    if (k.third) { const sf = k.rounds[k.rounds.length - 2]; if (sf && sf.length === 2) { const a = koLose(sf[0], k.rounds.length === 2), b = koLose(sf[1], k.rounds.length === 2); if (k.third.a !== a || k.third.b !== b) { Object.assign(k.third, { a, b, sa: null, sb: null, pa: null, pb: null }) } } }
  }
  const rName = (n, i) => { const left = n - i; return left === 1 ? "Final" : left === 2 ? "Semifinal" : left === 3 ? "Quartas de final" : left === 4 ? "Oitavas de final" : left === 5 ? "16 avos de final" : `${i + 1}ª fase` };

  /* ---------- classificação ---------- */
  function table(c, ms, ids) {
    const T = {}; ids.forEach(id => T[id] = { id, p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 });
    const [pv, pe] = c.cfg.pts;
    ms.forEach(m => {
      if (m.sa == null || m.sb == null || !T[m.a] || !T[m.b]) return; const A = T[m.a], B = T[m.b];
      A.j++; B.j++; A.gp += m.sa; A.gc += m.sb; B.gp += m.sb; B.gc += m.sa;
      if (m.sa > m.sb) { A.v++; B.d++; A.p += pv } else if (m.sb > m.sa) { B.v++; A.d++; B.p += pv } else { A.e++; B.e++; A.p += pe; B.p += pe }
    });
    return Object.values(T).sort((a, b) => b.p - a.p || b.v - a.v || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || tn(c, a.id).localeCompare(tn(c, b.id)));
  }
  const groupIds = (c, g) => c.groups[g];
  const gLetters = c => Object.keys(c.groups || {});

  /* ---------- campeão ---------- */
  function champion(c) {
    if (c.fmt === "liga") { const ms = c.matches; if (!ms.length || ms.some(m => m.sa == null || m.sb == null)) return null; return table(c, ms, c.teams.map(t => t.id))[0].id }
    if (!c.ko) return null; const f = c.ko.rounds[c.ko.rounds.length - 1][0]; return koWin(f, c.ko.rounds.length === 1);
  }
  function progress(c) {
    let all = [], done = 0;
    if (c.matches) all = all.concat(c.matches);
    if (c.ko) { c.ko.rounds.forEach((r, i) => r.forEach(m => { if (!(i === 0 && (m.a == null || m.b == null))) all.push(m) })); if (c.ko.third) all.push(c.ko.third) }
    done = all.filter(m => m.sa != null && m.sb != null).length; return [done, all.length];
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
  function newForm() { S.form = { name: "", e: "⚽", fmt: "liga", names: "", ida: false, empate: true, terceiro: true, shuffle: true, ng: 0 }; S.view = "new" }
  function create() {
    const f = S.form, names = f.names.split(/\n|;/).map(s => s.trim().slice(0, 40)).filter(Boolean).filter((x, i, a) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);
    const min = f.fmt === "grupos" ? 6 : f.fmt === "mata" ? 3 : 3;
    if (names.length < min) { toast(`Coloque pelo menos ${min} participantes.`); return }
    if (names.length > 64) { toast("No máximo 64 participantes."); return }
    if (f.fmt === "liga" && names.length > 24) { toast("Pontos corridos aceita até 24 participantes."); return }
    const teams = (f.shuffle ? shuf(names) : names).map(n => ({ id: uid(), n }));
    const ids = teams.map(t => t.id);
    const c = { id: uid(), name: (f.name.trim() || `Campeonato de ${ESP.find(x => x[0] === f.e)[1]}`).slice(0, 60), e: f.e, fmt: f.fmt, teams, cfg: { ida: f.ida, empate: f.fmt === "mata" ? false : f.empate, pts: [3, 1, 0], terceiro: f.terceiro }, matches: [], ko: null, created: Date.now(), upd: Date.now() };
    if (f.fmt === "liga") c.matches = roundRobin(ids, f.ida, "liga");
    else if (f.fmt === "mata") { c.ko = koBuild(ids, f.terceiro); koSync(c.ko) }
    else {
      let ng = f.ng || (names.length <= 7 ? 2 : names.length <= 15 ? 4 : 8); ng = Math.min(ng, Math.floor(names.length / 3)); if (ng % 2 && ng > 1) ng--; ng = Math.max(2, ng);
      const L = "ABCDEFGH".slice(0, ng).split(""); c.groups = Object.fromEntries(L.map(l => [l, []]));
      ids.forEach((id, i) => { const row = Math.floor(i / ng), col = row % 2 ? ng - 1 - i % ng : i % ng; c.groups[L[col]].push(id) });
      L.forEach(l => { c.matches = c.matches.concat(roundRobin(c.groups[l], f.ida, "g" + l)) });
    }
    S.list.unshift(c); S.cur = c.id; S.view = "camp"; S.tab = c.fmt === "mata" ? "chave" : c.fmt === "grupos" ? "grupos" : "tabela"; S.rd = 0; S.form = null;
    save(); render(); toast("🏆 Campeonato criado!");
  }

  /* ---------- telas ---------- */
  function homeHTML() {
    return `<div class="cpk-home"><div class="cpk-hero"><span>🏆</span><div><h3>Criador de Campeonato</h3><p class="muted">Monte a tabela do racha, do campeonato de videogame ou do torneio da escola. Os placares ficam salvos na sua conta.</p></div></div>
      <button class="btn cpk-new" data-cpk="new">➕ Novo campeonato</button>
      ${S.list.length ? `<div class="cpk-list">${S.list.map(c => { const [d, t] = progress(c), ch = champion(c); return `<button class="cpk-item" data-cpk-open="${c.id}"><span class="cpk-ie">${c.e}</span><div><b>${esc(c.name)}</b><small>${FMT[c.fmt][0]} ${FMT[c.fmt][1]} · ${c.teams.length} participantes</small>${ch ? `<em>🏆 Campeão: ${esc(tn(c, ch))}</em>` : `<i class="cpk-pg"><b style="width:${t ? d / t * 100 : 0}%"></b></i><small>${d} de ${t} jogos</small>`}</div></button>` }).join("")}</div>` : `<p class="muted cpk-empty">Nenhum campeonato ainda. Crie o primeiro! ⚽🎮</p>`}</div>`;
  }
  function formHTML() {
    const f = S.form, n = f.names.split(/\n|;/).map(s => s.trim()).filter(Boolean).length;
    const friends = typeof frAccepted === "function" && typeof fr !== "undefined" && fr.rows ? frAccepted().map(other).map(id => pName(pOf(id))).filter(Boolean) : [];
    return `<div class="cpk-form"><button class="btn ghost sm" data-cpk="home">← Meus campeonatos</button>
      <label class="cpk-f"><span>Nome do campeonato</span><input id="cpk-name" maxlength="60" value="${esc(f.name)}" placeholder="Ex.: Copa do Racha 2026"></label>
      <div class="cpk-f"><span>Modalidade</span><div class="cpk-chips">${ESP.map(([e, nm]) => `<button data-cpk-e="${e}" aria-pressed="${f.e === e}">${e} ${nm}</button>`).join("")}</div></div>
      <div class="cpk-f"><span>Formato</span><div class="cpk-fmts">${Object.keys(FMT).map(k => `<button class="cpk-fmt" data-cpk-fmt="${k}" aria-pressed="${f.fmt === k}"><span>${FMT[k][0]}</span><b>${FMT[k][1]}</b><small>${FMT[k][2]}</small></button>`).join("")}</div></div>
      <label class="cpk-f"><span>Participantes (um por linha) · <b id="cpk-n">${n}</b></span><textarea id="cpk-names" rows="7" placeholder="Times ou jogadores&#10;Ex.:&#10;Flamenguinho&#10;Os Hipopótamos&#10;Enzola FC">${esc(f.names)}</textarea></label>
      ${friends.length ? `<div class="cpk-f"><span>Adicionar amigos</span><div class="cpk-chips">${friends.slice(0, 30).map(nm => `<button data-cpk-fr="${esc(nm)}">+ ${esc(nm)}</button>`).join("")}</div></div>` : ""}
      <div class="cpk-opts">
        ${f.fmt !== "mata" ? `<label class="ck"><input type="checkbox" id="cpk-ida" ${f.ida ? "checked" : ""}> Ida e volta</label><label class="ck"><input type="checkbox" id="cpk-emp" ${f.empate ? "checked" : ""}> Vale empate (vitória 3, empate 1)</label>` : ""}
        ${f.fmt !== "liga" ? `<label class="ck"><input type="checkbox" id="cpk-3" ${f.terceiro ? "checked" : ""}> Disputa de 3º lugar</label>` : ""}
        ${f.fmt === "grupos" ? `<label>Grupos <select id="cpk-ng"><option value="0">Automático</option>${[2, 4, 8].map(g => `<option value="${g}" ${f.ng === g ? "selected" : ""}>${g} grupos</option>`).join("")}</select></label>` : ""}
        <label class="ck"><input type="checkbox" id="cpk-shuf" ${f.shuffle ? "checked" : ""}> Sortear a ordem${f.fmt !== "liga" ? " (senão, a ordem da lista vira cabeça de chave)" : ""}</label>
      </div>
      <button class="btn cpk-go" data-cpk="create">🏆 Criar campeonato</button></div>`;
  }
  const inp = (mid, side, v, dis) => `<input class="cpk-sc" inputmode="numeric" pattern="[0-9]*" maxlength="3" data-cpk-sc="${mid}:${side}" value="${v == null ? "" : v}" ${dis ? "disabled" : ""} aria-label="Placar">`;
  function matchRow(c, m) {
    const w = m.sa != null && m.sb != null ? (m.sa > m.sb ? "a" : m.sb > m.sa ? "b" : "e") : "";
    return `<div class="cpk-m ${w ? "done" : ""}"><span class="cpk-t a ${w === "a" ? "win" : ""}">${esc(tn(c, m.a))}</span>${inp(m.id, "a", m.sa)}<i>×</i>${inp(m.id, "b", m.sb)}<span class="cpk-t b ${w === "b" ? "win" : ""}">${esc(tn(c, m.b))}</span></div>`;
  }
  function tableHTML(c, ms, ids, hl) {
    const t = table(c, ms, ids);
    return `<div class="cpk-tw"><table class="cpk-tb"><thead><tr><th>#</th><th class="l">Participante</th><th>P</th><th>J</th><th>V</th>${c.cfg.empate ? "<th>E</th>" : ""}<th>D</th><th>GP</th><th>GC</th><th>SG</th></tr></thead><tbody>${t.map((r, i) => `<tr class="${i < (hl || 0) ? "q" : ""}"><td>${i + 1}</td><td class="l">${esc(tn(c, r.id))}</td><td><b>${r.p}</b></td><td>${r.j}</td><td>${r.v}</td>${c.cfg.empate ? `<td>${r.e}</td>` : ""}<td>${r.d}</td><td>${r.gp}</td><td>${r.gc}</td><td>${r.gp - r.gc > 0 ? "+" : ""}${r.gp - r.gc}</td></tr>`).join("")}</tbody></table></div>`;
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
    const ready = m.a != null && m.b != null, w = koWin(m, false), tie = ready && m.sa != null && m.sb != null && m.sa === m.sb;
    return `<div class="cpk-k ${w ? "done" : ""}">${label ? `<small class="cpk-kl">${label}</small>` : ""}
      <div class="cpk-kr ${w && w === m.a ? "win" : ""}"><span class="cpk-t">${m.a != null ? esc(tn(c, m.a)) : "<em>a definir</em>"}</span>${tie ? inp(m.id, "pa", m.pa) : ""}${inp(m.id, "a", m.sa, !ready)}</div>
      <div class="cpk-kr ${w && w === m.b ? "win" : ""}"><span class="cpk-t">${m.b != null ? esc(tn(c, m.b)) : "<em>a definir</em>"}</span>${tie ? inp(m.id, "pb", m.pb) : ""}${inp(m.id, "b", m.sb, !ready)}</div>
      ${tie ? `<small class="cpk-pen">Empatou! Coloque os pênaltis (desempate) na caixinha da esquerda.</small>` : ""}</div>`;
  }
  function bracketHTML(c) {
    if (!c.ko) return `<p class="muted cpk-empty">O mata-mata é montado sozinho quando a fase de grupos terminar. ${(() => { const [d, t] = progress(c); return `Faltam ${t - d} jogos.` })()}</p>`;
    const R = c.ko.rounds;
    return `<div class="cpk-br">${R.map((r, i) => `<div class="cpk-col"><h4 class="cpk-h">${rName(R.length, i)}</h4>${r.map(m => koMatch(c, m, i === 0 && c.fmt === "mata")).join("")}${i === R.length - 1 && c.ko.third ? `<h4 class="cpk-h">3º lugar</h4>${koMatch(c, c.ko.third, false)}` : ""}</div>`).join("")}</div>`;
  }
  function podium(c) {
    const ch = champion(c); if (!ch) return "";
    let second = null, third = null;
    if (c.fmt === "liga") { const t = table(c, c.matches, c.teams.map(x => x.id)); second = t[1] && t[1].id; third = t[2] && t[2].id }
    else { const f = c.ko.rounds[c.ko.rounds.length - 1][0]; second = koLose(f, c.ko.rounds.length === 1); if (c.ko.third) third = koWin(c.ko.third, false) }
    return `<div class="cpk-champ"><div class="cpk-fx" id="cpk-fx"></div><span class="cpk-cup">🏆</span><small>Campeão</small><b>${esc(tn(c, ch))}</b>
      <div class="cpk-pod">${second ? `<span>🥈 ${esc(tn(c, second))}</span>` : ""}${third ? `<span>🥉 ${esc(tn(c, third))}</span>` : ""}</div></div>`;
  }
  function campHTML(c) {
    const tabs = c.fmt === "liga" ? [["tabela", "📊 Tabela"], ["jogos", "📅 Jogos"]] : c.fmt === "mata" ? [["chave", "⚔️ Chaveamento"]] : [["grupos", "🧩 Grupos"], ["jogos", "📅 Jogos"], ["chave", "⚔️ Mata-mata"]];
    if (!tabs.some(t => t[0] === S.tab)) S.tab = tabs[0][0];
    const [d, t] = progress(c);
    let body = "";
    if (S.tab === "tabela") body = tableHTML(c, c.matches, c.teams.map(x => x.id), 1) + `<p class="muted cpk-leg">P pontos · J jogos · V vitórias${c.cfg.empate ? " · E empates" : ""} · D derrotas · GP gols/pontos feitos · GC sofridos · SG saldo. Desempate: vitórias, saldo e gols feitos.</p>`;
    else if (S.tab === "jogos") body = gamesHTML(c);
    else if (S.tab === "grupos") body = `<div class="cpk-gs">${gLetters(c).map(l => `<div><p class="cpk-gl">Grupo ${l}</p>${tableHTML(c, c.matches.filter(m => m.st === "g" + l), groupIds(c, l), 2)}</div>`).join("")}</div><p class="muted cpk-leg">Os 2 primeiros de cada grupo (em verde) vão para o mata-mata.</p>`;
    else body = bracketHTML(c);
    return `<div class="cpk-camp"><div class="cpk-top"><button class="btn ghost sm" data-cpk="home">←</button><span class="cpk-ie">${c.e}</span><div><h3>${esc(c.name)}</h3><small>${FMT[c.fmt][0]} ${FMT[c.fmt][1]} · ${c.teams.length} participantes · ${d}/${t} jogos</small></div></div>
      ${podium(c)}
      <div class="pk-seg">${tabs.map(([k, n]) => `<button class="${S.tab === k ? "on" : ""}" data-cpk-tab="${k}">${n}</button>`).join("")}</div>
      <div class="cpk-body">${body}</div>
      <div class="cpk-acts"><button class="btn ghost sm" data-cpk="share">📤 Compartilhar</button><button class="btn ghost sm" data-cpk="copy">📋 Copiar texto</button><button class="btn ghost sm" data-cpk="ren">✏️ Renomear</button><button class="btn ghost sm cpk-del" data-cpk="del">🗑️ Apagar</button></div></div>`;
  }
  function render() {
    if (!root) return; const c = cur();
    if (S.view === "camp" && !c) S.view = "home";
    root.innerHTML = `<div class="cpk">${S.view === "new" ? formHTML() : S.view === "camp" ? campHTML(c) : homeHTML()}</div>`;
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
    if (c.fmt === "liga") t += "\n📊 Classificação:\n" + table(c, c.matches, c.teams.map(x => x.id)).map((r, i) => `${i + 1}. ${tn(c, r.id)} — ${r.p} pts (${r.v}V ${r.e}E ${r.d}D, saldo ${r.gp - r.gc})`).join("\n");
    if (c.fmt === "grupos") gLetters(c).forEach(l => { t += `\nGrupo ${l}:\n` + table(c, c.matches.filter(m => m.st === "g" + l), groupIds(c, l)).map((r, i) => `${i + 1}. ${tn(c, r.id)} — ${r.p} pts`).join("\n") + "\n" });
    if (c.ko) c.ko.rounds.forEach((r, i) => { const ls = r.filter(m => m.a != null && m.b != null).map(m => `${tn(c, m.a)} ${m.sa ?? "–"} × ${m.sb ?? "–"} ${tn(c, m.b)}${m.pa != null && m.sa === m.sb ? ` (pên. ${m.pa}×${m.pb})` : ""}`); if (ls.length) t += `\n⚔️ ${rName(c.ko.rounds.length, i)}:\n${ls.join("\n")}\n` });
    return t + "\n(feito no Criador de Campeonato do Jogos Enzola)";
  }

  function mount(el) { root = el; load(); S.view = S.view === "camp" && cur() ? "camp" : "home"; render(); cloud() }
  function stop() { root = null }
  document.addEventListener("click", e => {
    if (!root || !document.body.contains(root)) return; let b;
    if ((b = e.target.closest("[data-cpk-open]"))) { S.cur = b.dataset.cpkOpen; S.view = "camp"; S.tab = ""; S.rd = 0; const c = cur(); if (c) { const ms = c.matches || []; const nr = ms.find(m => m.sa == null || m.sb == null); if (nr) S.rd = nr.r } return render() }
    if ((b = e.target.closest("[data-cpk-tab]"))) { S.tab = b.dataset.cpkTab; return render() }
    if ((b = e.target.closest("[data-cpk-rd]"))) { S.rd = +b.dataset.cpkRd; return render() }
    if ((b = e.target.closest("[data-cpk-e]"))) { S.form.e = b.dataset.cpkE; return render() }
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
      else if (a === "del" && c) { if (!confirm(`Apagar "${c.name}"? Não dá para desfazer.`)) return; S.list = S.list.filter(x => x.id !== c.id); S.view = "home"; save(); render() }
    }
  });
  document.addEventListener("change", e => {
    if (!root || !document.body.contains(root)) return; const t = e.target;
    if (t.matches("[data-cpk-sc]")) return setScore(t);
    if (!S.form) return;
    if (t.id === "cpk-ida") S.form.ida = t.checked; else if (t.id === "cpk-emp") S.form.empate = t.checked; else if (t.id === "cpk-3") S.form.terceiro = t.checked; else if (t.id === "cpk-shuf") S.form.shuffle = t.checked; else if (t.id === "cpk-ng") S.form.ng = +t.value;
  });
  document.addEventListener("input", e => {
    if (!root || !document.body.contains(root)) return; const t = e.target;
    if (t.matches("[data-cpk-sc]")) { const v = t.value.replace(/\D/g, "").slice(0, 3); if (v !== t.value) t.value = v; return }
    if (!S.form) return;
    if (t.id === "cpk-name") S.form.name = t.value;
    else if (t.id === "cpk-names") { S.form.names = t.value; const cn = $("#cpk-n"); if (cn) cn.textContent = t.value.split(/\n|;/).map(s => s.trim()).filter(Boolean).length }
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches && e.target.matches("[data-cpk-sc]")) { e.target.dataset.go = 1; e.target.blur() } });
  PK.camp = { mount, stop };
})();
