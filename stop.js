/* Jogos Enzola — Stop / Adedanha online (Minigames).
   O anfitrião escolhe categorias, rodadas e tempo. A cada rodada sai uma letra; todo mundo preenche e quem terminar
   primeiro aperta STOP! (ou o tempo acaba). Na conferência, cada um pode reprovar respostas dos outros (vale a maioria).
   Pontos: resposta única 10, repetida 5, vazia/errada 0. Começa com a letra certa? O site confere sozinho. */
(function () {
  const CATS = ["Nome", "Cidade/Estado/País", "Animal", "Cor", "Fruta, legume ou verdura", "Objeto", "Marca", "Jogo de videogame", "Comida", "Profissão", "Filme ou série", "Parte do corpo", "Time de futebol", "Personagem", "Música ou cantor", "Coisa que tem no Jogos Enzola"];
  const LETTERS = "ABCDEFGHIJLMNOPRSTUV";
  const S = { R: null, view: "menu", err: "", st: null, mine: {}, cfg: { cats: CATS.slice(0, 8), rounds: 5, time: 90 }, sentRound: 0, tick: 0 };
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
  const okLetter = (a, l) => norm(a).startsWith(l.toLowerCase());
  const pname = id => ((S.R && S.R.players.find(p => p.id === id)) || {}).n || (S.st && S.st.names && S.st.names[id]) || "Jogador";
  /* ---------- anfitrião: regras ---------- */
  function hostStart(next) {
    const st = S.st || {}, used = st.used || [], pool = [...LETTERS].filter(l => !used.includes(l));
    const letter = (pool.length ? pool : [...LETTERS])[Math.floor(Math.random() * (pool.length || LETTERS.length))];
    const round = next ? (st.round || 0) + 1 : 1;
    S.R.pub({ phase: "play", round, rounds: S.cfg.rounds, letter, cats: S.cfg.cats, time: S.cfg.time, endsAt: Date.now() + S.cfg.time * 1000, used: [...(next ? used : []), letter], answers: {}, rejects: {}, scores: next ? st.scores || {} : {}, last: null, names: Object.fromEntries(S.R.players.map(p => [p.id, p.n])), stopBy: null });
  }
  function hostStop(by) {
    const st = S.st; if (!st || st.phase !== "play") return;
    S.R.pub({ ...st, phase: "collect", stopBy: by || null, collectUntil: Date.now() + 2500 });
    setTimeout(hostReview, 2600);
  }
  function hostReview() { const st = S.st; if (!st || st.phase !== "collect") return; S.R.pub(score({ ...st, phase: "review" })) }
  function score(st) {
    const ids = Object.keys(st.answers), pts = {}, nPl = Math.max(1, ids.length);
    for (const id of ids) pts[id] = {};
    st.cats.forEach((c, ci) => {
      const valid = ids.filter(id => { const a = (st.answers[id] || {})[ci]; if (!a || !okLetter(a, st.letter) || norm(a).length < 2) return false; const rej = (st.rejects[id + "|" + ci] || []).length, others = nPl - 1; return !(others > 0 && rej * 2 > others) });   // reprovada pela maioria dos outros
      for (const id of ids) { if (!valid.includes(id)) { pts[id][ci] = 0; continue } const same = valid.filter(o => norm(st.answers[o][ci]) === norm(st.answers[id][ci])).length; pts[id][ci] = same > 1 ? 5 : 10 }
    });
    return { ...st, pts };
  }
  function hostNext() {
    const st = S.st; if (!st) return; const sc = { ...(st.scores || {}) };
    for (const [id, p] of Object.entries(st.pts || {})) sc[id] = (sc[id] || 0) + Object.values(p).reduce((a, b) => a + b, 0);
    if (st.round >= st.rounds) { S.R.pub({ ...st, phase: "end", scores: sc }); const top = Object.entries(sc).sort((a, b) => b[1] - a[1])[0]; if (top && top[0] === user.id) mgEarn("stop", 15, "stop:" + S.R.code + ":" + Date.now()) }
    else { S.st = { ...st, scores: sc }; hostStart(true) }
  }
  /* ---------- todos ---------- */
  function sendAnswers() { const st = S.st; if (!st || S.sentRound === st.round) return; S.sentRound = st.round; S.R.send("ev", { k: "ans", round: st.round, a: S.mine }); if (S.R.host) onEv({ k: "ans", round: st.round, a: S.mine }, user.id) }
  function onEv(p, from) {
    if (!S.R || !S.R.host || !S.st) return;
    if (p.k === "ans" && p.round === S.st.round && (S.st.phase === "play" || S.st.phase === "collect")) { S.st.answers = { ...S.st.answers, [from]: p.a || {} }; if (S.st.phase === "collect" && S.R.players.every(pl => S.st.answers[pl.id])) hostReview() }
  }
  function onAct(a, from) {
    if (!S.R || !S.R.host || !S.st) return;
    if (a.k === "stop" && S.st.phase === "play") hostStop(from);
    else if (a.k === "vote" && S.st.phase === "review") { const r = { ...S.st.rejects }, l = new Set(r[a.key] || []); a.on ? l.add(from) : l.delete(from); r[a.key] = [...l]; S.R.pub(score({ ...S.st, rejects: r })) }
  }
  function join(code) {
    if (S.R) S.R.leave(); S.err = ""; S.st = null; S.mine = {}; S.sentRound = 0;
    const R = S.R = mgRoom("stop", code || MG_CODE(), {
      max: 10,
      onPlayers: () => paint(),
      onState: st => {
        const prev = S.st; S.st = st; if (st.phase === "end" && (!prev || prev.phase !== "end") && window.sePlay) sePlay("stop");
        if (st.phase === "play" && (!prev || prev.round !== st.round || prev.phase !== "play")) { S.mine = {}; S.sentRound = 0; paint(); const f = document.querySelector("#st-f input"); if (f) f.focus() }
        else if (st.phase === "collect") { sendAnswers(); paint() }
        else paint();
      },
      onEv, onAct,
      onError: () => { S.R = null; S.view = "menu"; S.err = "Não consegui entrar na sala. Confira o código ou tente de novo."; paint() },
      onFull: () => { R.leave(); S.R = null; S.view = "menu"; S.err = "A sala está cheia (máx. 10)."; paint() },
    });
    S.view = "room"; paint();
    clearInterval(S.tick); S.tick = setInterval(() => {
      if (!S.R || !$("#st-root")) return clearInterval(S.tick);
      const st = S.st, t = $("#st-time"); if (!st || st.phase !== "play") return;
      const left = Math.max(0, Math.ceil((st.endsAt - Date.now()) / 1000)); if (t) { t.textContent = left + "s"; t.classList.toggle("hot", left <= 10) }
      if (left <= 0 && S.R.host) hostStop(null);
    }, 250);
  }
  /* ---------- tela ---------- */
  function paint() {
    const root = $("#st-root"); if (!root) return;
    if (S.view === "menu" || !S.R) { root.innerHTML = `<div class="ar-game st">${mgHud("✋ Stop (Adedanha)")}${mgLobbyHTML({ game: "stop", title: "Adedanha com a turma", text: "De 2 a 10 pessoas. Sai uma letra, todo mundo preenche as categorias e quem terminar primeiro grita STOP!", err: S.err })}</div>`; return }
    const R = S.R, st = S.st, head = mgRoomBar(R, "Stop", 'data-st="leave"');
    if (!st || st.phase === "lobby") {
      root.innerHTML = `<div class="ar-game st">${head}<div class="panel dg-box"><h3>Sala ${esc(R.code)}</h3>${mgPlayersHTML(R)}
        ${R.host ? `<div class="st-cfg"><b>Categorias</b><div class="st-cats">${CATS.map(c => `<label class="chip"><input type="checkbox" data-st-cat="${esc(c)}"${S.cfg.cats.includes(c) ? " checked" : ""}> ${esc(c)}</label>`).join("")}</div>
          <div class="st-row"><label>Rodadas <select data-st-cfg="rounds">${[3, 5, 7, 10].map(n => `<option${n === S.cfg.rounds ? " selected" : ""}>${n}</option>`).join("")}</select></label><label>Tempo <select data-st-cfg="time">${[60, 90, 120, 180].map(n => `<option value="${n}"${n === S.cfg.time ? " selected" : ""}>${n} s</option>`).join("")}</select></label></div>
          <button class="btn" data-st="start"${R.players.length < 1 || S.cfg.cats.length < 3 ? " disabled" : ""}>Começar</button>${R.players.length < 2 ? `<p class="muted">Dá para começar sozinho, mas é melhor com amigos — convide pelo botão acima.</p>` : ""}</div>` : `<p class="muted">Esperando o anfitrião começar…</p>`}</div></div>`;
      return;
    }
    const top = `<div class="st-top"><span class="st-l">${esc(st.letter)}</span><div><b>Rodada ${st.round} de ${st.rounds}</b><small>${st.phase === "play" ? "Preencha com palavras que começam com " + esc(st.letter) : st.phase === "collect" ? (st.stopBy ? `🛑 ${esc(pname(st.stopBy))} gritou STOP!` : "⏰ Tempo esgotado!") : st.phase === "review" ? "Conferência: reprove o que estiver errado" : "Fim de jogo"}</small></div>${st.phase === "play" ? `<b class="st-time" id="st-time">${Math.max(0, Math.ceil((st.endsAt - Date.now()) / 1000))}s</b>` : ""}</div>`;
    if (st.phase === "play" || st.phase === "collect") {
      const sent = S.sentRound === st.round;
      root.innerHTML = `<div class="ar-game st">${head}${top}<form id="st-f" class="st-f">${st.cats.map((c, i) => `<label class="st-in${S.mine[i] && !okLetter(S.mine[i], st.letter) ? " bad" : ""}"><span>${esc(c)}</span><input data-st-a="${i}" value="${esc(S.mine[i] || "")}" maxlength="40" autocomplete="off" autocapitalize="sentences"${sent ? " disabled" : ""} placeholder="${esc(st.letter)}…"></label>`).join("")}
        ${st.phase === "play" ? `<button class="btn st-stop" type="submit">✋ STOP!</button>` : `<p class="muted">Recolhendo as respostas…</p>`}</form></div>`;
      return;
    }
    if (st.phase === "review") {
      const ids = Object.keys(st.answers);
      root.innerHTML = `<div class="ar-game st">${head}${top}<div class="st-rev">${st.cats.map((c, ci) => `<div class="st-rc"><b>${esc(c)}</b>${ids.map(id => { const a = (st.answers[id] || {})[ci] || "", key = id + "|" + ci, rj = st.rejects[key] || [], mineRej = rj.includes(user.id), p = (st.pts[id] || {})[ci] || 0; return `<div class="st-ans p${p}"><span class="st-who">${esc(pname(id))}</span><span class="st-a">${esc(a || "—")}</span><em>${p}</em>${id !== user.id && a ? `<button class="st-v${mineRej ? " on" : ""}" data-st-vote="${esc(key)}" title="${mineRej ? "Desfazer reprovação" : "Reprovar esta resposta"}">${mineRej ? "❌" : "👎"}${rj.length ? " " + rj.length : ""}</button>` : ""}</div>` }).join("")}</div>`).join("")}</div>
        <div class="st-tot">${ids.map(id => `<span>${esc(pname(id))}: <b>+${Object.values(st.pts[id] || {}).reduce((a, b) => a + b, 0)}</b></span>`).join("")}</div>
        ${R.host ? `<button class="btn" data-st="next">${st.round >= st.rounds ? "Ver resultado final" : "Próxima rodada"}</button>` : `<p class="muted">Esperando o anfitrião…</p>`}</div>`;
      return;
    }
    const rank = Object.entries(st.scores || {}).sort((a, b) => b[1] - a[1]);
    root.innerHTML = `<div class="ar-game st">${head}<div class="panel dg-box st-end"><h3>🏁 Resultado</h3>${rank.map(([id, v], i) => `<div class="hub-rk-r${id === user.id ? " me" : ""}"><b class="hub-rk-n">${["🥇", "🥈", "🥉"][i] || i + 1}</b><span>${esc(pname(id))}</span><b>${v}</b></div>`).join("")}${R.host ? `<button class="btn" data-st="again">Jogar de novo</button>` : ""}</div></div>`;
  }
  function mount(el) {
    el.innerHTML = `<div id="st-root"></div>`;
    if (window.mgPending && window.mgPending.game === "stop") { const c = window.mgPending.code; window.mgPending = null; join(c); return }
    paint();
  }
  document.addEventListener("input", e => { const i = e.target.closest && e.target.closest("[data-st-a]"); if (!i || !S.st) return; S.mine[i.dataset.stA] = i.value; i.parentElement.classList.toggle("bad", !!i.value && !okLetter(i.value, S.st.letter)) });
  document.addEventListener("change", e => {
    if (!$("#st-root")) return; const t = e.target;
    if (t.dataset.stCat) { const c = t.dataset.stCat; S.cfg.cats = t.checked ? [...new Set([...S.cfg.cats, c])].sort((a, b) => CATS.indexOf(a) - CATS.indexOf(b)) : S.cfg.cats.filter(x => x !== c); paint() }
    else if (t.dataset.stCfg) { S.cfg[t.dataset.stCfg] = +t.value }
  });
  document.addEventListener("submit", e => {
    if (e.target.id === "st-f") { e.preventDefault(); const st = S.st; if (!st || st.phase !== "play") return; const filled = st.cats.every((_, i) => S.mine[i] && S.mine[i].trim()); if (!filled) { toast("Preencha todas as categorias para gritar STOP!"); return } if (S.R.host) hostStop(user.id); else S.R.send("act", { k: "stop" }); return }
    const f = e.target.closest && e.target.closest("[data-mg-join='stop']"); if (f) { e.preventDefault(); const c = f.querySelector("input").value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) { S.err = "O código tem 5 letras/números."; paint(); return } join(c) }
  });
  document.addEventListener("click", e => {
    if (!$("#st-root")) return; let b;
    if ((b = e.target.closest("[data-mg-create='stop']"))) { join(); return }
    if ((b = e.target.closest("[data-st-vote]"))) { const key = b.dataset.stVote, on = !b.classList.contains("on"); if (S.R.host) onAct({ k: "vote", key, on }, user.id); else S.R.send("act", { k: "vote", key, on }); return }
    if ((b = e.target.closest("[data-st]"))) { const a = b.dataset.st; if (a === "leave") { S.R && S.R.leave(); S.R = null; S.view = "menu"; S.st = null; paint() } else if ((a === "start" || a === "again") && S.R.host) { S.st = null; hostStart(false) } else if (a === "next" && S.R.host) hostNext() }
  });
  AR_EXT.stop = { mount, stop() { } };
})();
