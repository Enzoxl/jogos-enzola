/* Pacote Enzola — Matérias pra Estudo: aulas em texto, escritas e revisadas, por nível e matéria.
   O conteúdo de cada nível fica em estudo/<nivel>.js (só é baixado quando a pessoa abre o nível).
   Rotas: #pacote/estudo · /<nivel> · /<nivel>/<materia> · /<nivel>/<materia>/<aula>
   Marcação das aulas: parágrafos separados por linha em branco; "## " título; "- " lista; "> " dica do Enzola;
   "! " exemplo resolvido; "**negrito**". */
(function () {
  const LEVELS = [
    { id: "f1", n: "Fundamental 1", s: "1º ao 5º ano", e: "🎒", c1: "#f59e0b", c2: "#ea580c" },
    { id: "f2", n: "Fundamental 2", s: "6º ao 9º ano", e: "📘", c1: "#3b82f6", c2: "#4f46e5" },
    { id: "em", n: "Ensino Médio / ENEM", s: "1º ao 3º ano e vestibular", e: "🎓", c1: "#a855f7", c2: "#7c3aed" },
  ];
  window.EST = window.EST || {};
  const loading = {};
  const need = lv => EST[lv] ? Promise.resolve(EST[lv]) : loading[lv] || (loading[lv] = new Promise((res, rej) => {
    const s = document.createElement("script"); s.src = `estudo/${lv}.js?v=${window.APP_V || "1"}`;
    s.onload = () => EST[lv] ? res(EST[lv]) : rej(new Error("vazio")); s.onerror = () => { delete loading[lv]; rej(new Error("load")) }; document.head.appendChild(s);
  }));
  const pKey = () => "est:" + (user ? user.id : "x");
  const prog = () => lsGet(pKey()) || { done: {}, quiz: {} };
  const save = p => { lsSet(pKey(), p); if (profile) { profile.settings = { ...(profile.settings || {}), est: p }; clearTimeout(save.t); save.t = setTimeout(() => { try { saveProfile({ settings: profile.settings }) } catch (e) { } }, 1200) } };
  // junta o que está no aparelho com o que está na conta (vale em qualquer aparelho)
  function progSync() { const a = prog(), b = (profile && profile.settings && profile.settings.est) || {}; const m = { done: { ...(b.done || {}), ...(a.done || {}) }, quiz: { ...(b.quiz || {}), ...(a.quiz || {}) } }; lsSet(pKey(), m); return m }
  let root = null, st = { path: [], quiz: null };

  const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*([^*\s][^*]*?)\*/g, "<i>$1</i>").replace(/\^(\d+)/g, "<sup>$1</sup>");
  function md(src) {
    return src.trim().split(/\n\s*\n/).map(b => {
      b = b.trim();
      if (b.startsWith("## ")) { const nl = b.indexOf("\n"); return nl < 0 ? `<h3>${inl(b.slice(3))}</h3>` : `<h3>${inl(b.slice(3, nl))}</h3>` + md(b.slice(nl + 1)) }
      if (b.startsWith("> ")) return `<div class="es-tip"><img src="hipopotamo.webp" alt="" width="40" height="40"><p>${inl(b.replace(/^> ?/gm, ""))}</p></div>`;
      if (b.startsWith("! ")) return `<div class="es-ex"><span>✏️ Exemplo</span><p>${b.replace(/^! ?/gm, "").split("\n").map(inl).join("<br>")}</p></div>`;
      // mistura de texto e listas ("- item", "  - subitem") no mesmo bloco
      let out = "", txt = [], li = [];
      const flushT = () => { if (txt.length) { out += `<p>${txt.map(inl).join("<br>")}</p>`; txt = [] } };
      const flushL = () => { if (li.length) { out += `<ul>${li.map(([sub, t]) => `<li${sub ? ' class="sub"' : ""}>${inl(t)}</li>`).join("")}</ul>`; li = [] } };
      const L = b.split("\n");
      for (let i = 0; i < L.length; i++) {
        const l = L[i];
        // um exemplo (!) ou dica (>) no meio do bloco vai até o fim do bloco
        if (/^[!>] /.test(l) && i > 0) { flushT(); flushL(); out += md(L.slice(i).join("\n")); return out }
        const m = l.match(/^(\s*)- (.*)$/); if (m) { flushT(); li.push([m[1].length > 0, m[2]]) } else { flushL(); txt.push(l.trim()) }
      }
      flushT(); flushL(); return out;
    }).join("");
  }
  const go = p => { location.hash = "pacote/estudo" + (p ? "/" + p : "") };
  const crumbs = (items) => `<nav class="es-crumbs">${items.map(([h, t], i) => i < items.length - 1 ? `<a href="#pacote/estudo${h ? "/" + h : ""}">${esc(t)}</a><span>›</span>` : `<b>${esc(t)}</b>`).join("")}</nav>`;

  function viewLevels() {
    const p = prog();
    root.innerHTML = `<div class="es">
      <header class="es-hero"><img src="hipopotamo.webp" alt="" width="84" height="84"><div><h2>Matérias pra Estudo</h2><p class="muted">Escolha o seu nível. Cada aula tem explicação, exemplos, resumo e um quiz que dá Enzola Coins 🪙.</p></div></header>
      <div class="es-levels">${LEVELS.map(l => { const n = Object.keys(p.done).filter(k => k.startsWith(l.id + "/")).length; return `<a class="es-lv" href="#pacote/estudo/${l.id}" style="--c1:${l.c1};--c2:${l.c2}"><span class="es-lv-e">${l.e}</span><b>${l.n}</b><small>${l.s}</small>${n ? `<i>${n} aula${n > 1 ? "s" : ""} lida${n > 1 ? "s" : ""}</i>` : ""}</a>` }).join("")}</div>
      ${typeof hmAdm !== "undefined" && hmAdm ? `<div id="es-adm"></div>` : ""}
      <div class="es-search"><span class="inp">${ic("search")}<input type="search" id="es-q" placeholder="Procurar uma aula (ex.: frações, Revolução Francesa)" autocomplete="off"></span><div id="es-res"></div></div>
    </div>`;
  }
  async function admReqs() {
    const box = $("#es-adm"); if (!box || !sb) return;
    const { data } = await sb.from("lesson_requests").select("id,level,subject,topic,created_at").order("created_at", { ascending: false }).limit(50);
    if (!data || !data.length || !$("#es-adm")) return;
    box.innerHTML = `<details class="panel es-reqs"><summary>📬 Pedidos de aula (${data.length})</summary>${data.map(r => `<div class="es-req"><span><b>${esc(r.topic)}</b><small>${esc(r.level)} · ${esc(r.subject)} · ${rel(r.created_at)}</small></span><button class="iconbtn sm" data-es-rdel="${r.id}" aria-label="Apagar pedido">${ic("x")}</button></div>`).join("")}</details>`;
  }
  async function withLevel(lv, fn) {
    if (!LEVELS.find(l => l.id === lv)) return go("");
    root.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Abrindo as aulas…</div>`;
    let D; try { D = await need(lv) } catch (e) { soon(lv); return }
    if (!root || !root.isConnected) return; fn(D);
  }
  function soon(lv) {
    const L = LEVELS.find(l => l.id === lv);
    root.innerHTML = `<div class="es">${crumbs([["", "Matérias"], [lv, L.n]])}<div class="panel es-soon"><img src="hipopotamo.webp" alt="" width="90" height="90"><b>As aulas do ${esc(L.n)} estão chegando!</b><p class="muted">O Enzola ainda está escrevendo. Enquanto isso, você pode pedir um tema que quer ver primeiro.</p>${askForm(lv)}</div></div>`;
  }
  function viewSubjects(lv, D) {
    const L = LEVELS.find(l => l.id === lv), p = prog();
    root.innerHTML = `<div class="es">${crumbs([["", "Matérias"], [lv, L.n]])}
      <h2 class="es-h">${L.e} ${esc(L.n)}</h2>
      ${(() => { const { tot, ok } = lvStats(lv, D), has = typeof skinHas === "function" && skinHas("formado"); return `<div class="es-cert${has ? " got" : ""}"><img src="loja/a-formado.webp" alt="" width="54" height="54"><div><b>${has ? "Você já é Enzola Formado 🎓" : "Conclua o nível e ganhe a skin Enzola Formado"}</b><small>${ok} de ${tot} aulas concluídas (lida + quiz respondido)</small><i class="es-bar"><b style="width:${tot ? Math.round(ok / tot * 100) : 0}%"></b></i></div></div>` })()}
      <div class="es-subs">${Object.entries(D.subjects).map(([k, s]) => { const tot = s.aulas.length, n = s.aulas.filter(a => p.done[`${lv}/${k}/${a.id}`]).length; return `<a class="es-sub" href="#pacote/estudo/${lv}/${k}" style="--c1:${s.c1};--c2:${s.c2}"><span class="es-sub-e">${s.e}</span><b>${esc(s.n)}</b><small>${tot} aulas</small><i class="es-bar"><b style="width:${Math.round(n / tot * 100)}%"></b></i><small class="es-n">${n}/${tot} lidas</small></a>` }).join("")}</div>
      <div class="panel es-ask"><b>Não achou o tema?</b>${askForm(lv)}</div></div>`;
  }
  function viewLessons(lv, sk, D) {
    const L = LEVELS.find(l => l.id === lv), S = D.subjects[sk]; if (!S) return go(lv);
    const p = prog();
    root.innerHTML = `<div class="es">${crumbs([["", "Matérias"], [lv, L.n], [`${lv}/${sk}`, S.n]])}
      <h2 class="es-h">${S.e} ${esc(S.n)}</h2>
      ${sk === "ing" ? `<a class="es-link" href="#minigames/lingo">🦛 Quer praticar? Abra o <b>Enzolingo</b> e treine com lições de 2 minutos.</a>` : ""}
      <ol class="es-list">${S.aulas.map((a, i) => { const k = `${lv}/${sk}/${a.id}`, d = p.done[k], q = p.quiz[k]; return `<li><a href="#pacote/estudo/${k}" class="es-li${d ? " done" : ""}"><span class="es-num">${d ? "✓" : i + 1}</span><span class="es-lt"><b>${esc(a.t)}</b><small>${esc(a.d)}</small></span>${q != null ? `<span class="es-sc">${q}/${a.quiz.length}</span>` : ""}</a></li>` }).join("")}</ol></div>`;
  }
  function viewLesson(lv, sk, id, D) {
    const L = LEVELS.find(l => l.id === lv), S = D.subjects[sk]; if (!S) return go(lv);
    const i = S.aulas.findIndex(a => a.id === id), A = S.aulas[i]; if (!A) return go(`${lv}/${sk}`);
    const k = `${lv}/${sk}/${id}`, prev = S.aulas[i - 1], next = S.aulas[i + 1];
    st.quiz = { k, A, ans: [], done: false, ord: A.quiz.map(q => q.o.map((_, j) => j).sort(() => Math.random() - .5)) };
    root.innerHTML = `<div class="es es-read">${crumbs([["", "Matérias"], [lv, L.n], [`${lv}/${sk}`, S.n], [k, A.t]])}
      <article class="es-art" style="--c1:${S.c1};--c2:${S.c2}">
        <header class="es-ah"><span class="es-sub-e">${S.e}</span><div><small>${esc(S.n)} · Aula ${i + 1} de ${S.aulas.length}</small><h2>${esc(A.t)}</h2></div></header>
        <div class="es-intro"><img src="hipopotamo.webp" alt="" width="56" height="56"><p>${inl(A.intro)}</p></div>
        <div class="es-body">${md(A.body)}</div>
        <div class="es-sum"><b>📌 Resumo</b><ul>${A.resumo.map(r => `<li>${inl(r)}</li>`).join("")}</ul></div>
        <section class="es-quiz" id="es-quiz">${quizHTML()}</section>
        <p class="es-warn muted">Achou algum erro? Use o botão de pedir aula e conte para a gente.</p>
      </article>
      <nav class="es-nav">${prev ? `<a class="btn ghost sm" href="#pacote/estudo/${lv}/${sk}/${prev.id}">← ${esc(prev.t)}</a>` : "<span></span>"}${next ? `<a class="btn sm" href="#pacote/estudo/${lv}/${sk}/${next.id}">${esc(next.t)} →</a>` : `<a class="btn sm" href="#pacote/estudo/${lv}/${sk}">Ver todas as aulas</a>`}</nav></div>`;
    const p = prog(); if (!p.done[k]) { p.done[k] = Date.now(); save(p); if (typeof lgStreakTick === "function") lgStreakTick() }
    window.scrollTo({ top: 0 });
  }
  /* nível concluído = todas as aulas lidas e todos os quizzes respondidos → skin Enzola Formado */
  function lvStats(lv, D) { const p = prog(); let tot = 0, ok = 0; for (const [sk, S] of Object.entries(D.subjects)) for (const a of S.aulas) { tot++; const k = `${lv}/${sk}/${a.id}`; if (p.done[k] && p.quiz[k] != null) ok++ } return { tot, ok } }
  function gradCheck(lv) {
    const D = EST[lv]; if (!D) return; const { tot, ok } = lvStats(lv, D); if (!tot || ok < tot) return;
    try {
      lg = lg || lgLoad(); if (skinHas("formado")) return;
      lg.skins = { ...(lg.skins || {}), formado: true }; lg.cert = lg.cert || {}; lg.cert.formado = lv; lgSave(true);
      if (typeof W !== "undefined" && !W.missing && W.ok) { clearTimeout(save.t); Promise.resolve(saveProfile({ settings: profile.settings })).then(() => walletCall("wallet_claim_skin", { p_id: "formado" }, { quiet: true })).then(walletRefresh).catch(() => { }) }
      gradShow(lv);
    } catch (e) { }
  }
  function gradShow(lv) {
    const L = LEVELS.find(l => l.id === lv), d = document.createElement("div"); d.className = "es-grad"; d.setAttribute("role", "dialog");
    d.innerHTML = `<div class="es-grad-box"><img src="loja/h-formado.webp" alt="Enzola Formado" width="200" height="269"><h2>🎓 Você se formou!</h2><p>Concluiu todas as aulas do <b>${esc(L.n)}</b> e ganhou a skin <b>Enzola Formado</b>. Equipe em Editar perfil › Pacotes.</p><button class="btn" data-es-gradx>Bora!</button></div>`;
    document.body.appendChild(d); d.querySelector("button").focus();
  }
  function quizHTML() {
    const Q = st.quiz; if (!Q) return ""; const A = Q.A;
    const right = Q.ans.filter((x, i) => x === A.quiz[i].a).length, all = Q.ans.length === A.quiz.length && Q.ans.every(x => x != null);
    return `<h3>🧠 Quiz rápido</h3><p class="muted">Responda para fixar. Acertando tudo você ganha Enzola Coins.</p>
      ${A.quiz.map((q, i) => { const r = Q.ans[i]; return `<div class="es-q"><b>${i + 1}. ${inl(q.q)}</b><div class="es-ops">${Q.ord[i].map(j => [q.o[j], j]).map(([o, j]) => `<button type="button" class="es-op${r != null ? (j === q.a ? " ok" : j === r ? " bad" : "") : ""}" data-es-a="${i}:${j}"${r != null ? " disabled" : ""}>${inl(o)}</button>`).join("")}</div>${r != null ? `<p class="es-x ${r === q.a ? "ok" : "bad"}">${r === q.a ? "✅ Isso aí!" : "❌ Quase."} ${inl(q.x || "")}</p>` : ""}</div>` }).join("")}
      ${all ? `<div class="es-res"><b>Você acertou ${right} de ${A.quiz.length}.</b> ${right === A.quiz.length ? "Mandou muito! 🎉" : "Releia a parte que errou e tente de novo amanhã."}<button class="btn ghost sm" data-es-retry>Refazer</button></div>` : ""}`;
  }
  function answer(i, j) {
    const Q = st.quiz; if (!Q || Q.ans[i] != null) return; Q.ans[i] = j;
    const A = Q.A, all = A.quiz.every((_, n) => Q.ans[n] != null);
    if (all && !Q.done) {
      Q.done = true; const right = Q.ans.filter((x, n) => x === A.quiz[n].a).length, p = prog(), before = p.quiz[Q.k];
      p.quiz[Q.k] = Math.max(before || 0, right); save(p);
      // moedas: só na primeira vez que acerta tudo naquela aula
      if (right === A.quiz.length && before !== A.quiz.length && typeof lgAward === "function") { const n = 5 + 2 * A.quiz.length; lgAward(n, "estudo"); toast(`+${n} Enzola Coins 🪙 por gabaritar o quiz!`) }
      gradCheck(Q.k.split("/")[0]);
    }
    const el = $("#es-quiz"); if (el) el.innerHTML = quizHTML();
  }
  function askForm(lv) {
    return `<form class="es-form" data-es-ask="${lv}"><input type="text" name="topic" maxlength="120" placeholder="Qual tema você quer estudar?" required><button class="btn sm" type="submit">Pedir aula</button></form>`;
  }
  async function ask(f) {
    const topic = f.topic.value.trim(), lv = f.dataset.esAsk; if (topic.length < 2) return;
    const sk = st.path[1] || "geral";
    const { error } = sb ? await sb.from("lesson_requests").insert({ level: lv, subject: sk, topic }) : { error: true };
    if (error) { toast("Não deu para enviar agora."); return }
    f.reset(); toast("Pedido enviado! O Enzola vai escrever essa aula. 🦛");
  }
  /* busca entre as aulas de todos os níveis já disponíveis */
  async function search(q) {
    const box = $("#es-res"); if (!box) return; q = norm(q);
    if (q.length < 2) { box.innerHTML = ""; return }
    const out = [];
    for (const l of LEVELS) { let D; try { D = await need(l.id) } catch (e) { continue }
      for (const [sk, S] of Object.entries(D.subjects)) for (const a of S.aulas) if (norm(a.t + " " + a.d + " " + (a.tags || "")).includes(q)) out.push([l, sk, S, a]) }
    if (norm(($("#es-q") || {}).value || "") !== q) return;
    box.innerHTML = out.length ? out.slice(0, 12).map(([l, sk, S, a]) => `<a class="es-li" href="#pacote/estudo/${l.id}/${sk}/${a.id}"><span class="es-num">${S.e}</span><span class="es-lt"><b>${esc(a.t)}</b><small>${esc(l.n)} · ${esc(S.n)}</small></span></a>`).join("") : `<p class="muted">Nenhuma aula com esse tema ainda.</p>${askForm("f2")}`;
  }

  function route() {
    const [lv, sk, id] = st.path;
    if (!lv) { viewLevels(); admReqs(); return }
    withLevel(lv, D => !sk ? viewSubjects(lv, D) : !id ? viewLessons(lv, sk, D) : viewLesson(lv, sk, id, D));
  }
  function mount(el, sub) { root = el; progSync(); st.path = String(sub || "").split("/").filter(Boolean); route() }

  document.addEventListener("click", e => {
    if (!root || !root.isConnected) return; let b;
    if ((b = e.target.closest("[data-es-a]"))) { const [i, j] = b.dataset.esA.split(":").map(Number); answer(i, j); return }
    if ((b = e.target.closest("[data-es-rdel]"))) { sb.from("lesson_requests").delete().eq("id", b.dataset.esRdel).then(() => { const r = b.closest(".es-req"); if (r) r.remove() }); return }
    if (e.target.closest("[data-es-gradx]")) { const g = e.target.closest(".es-grad"); if (g) g.remove(); return }
    if (e.target.closest("[data-es-retry]")) { if (st.quiz) { st.quiz.ans = []; st.quiz.done = false; st.quiz.ord = st.quiz.A.quiz.map(q => q.o.map((_, j) => j).sort(() => Math.random() - .5)); const el = $("#es-quiz"); if (el) el.innerHTML = quizHTML() } return }
  });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-es-ask]"); if (!f) return; e.preventDefault(); ask(f) });
  let qt = null;
  document.addEventListener("input", e => { if (e.target.id === "es-q") { clearTimeout(qt); const v = e.target.value; qt = setTimeout(() => search(v), 200) } });
  PK.estudo = { mount, stop() { root = null } };
})();
