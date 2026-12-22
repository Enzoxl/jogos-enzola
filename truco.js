/* Jogos Enzola — Truco do Enzola (Minigames): truco paulista 1×1, contra o computador ou online com um amigo.
   Baralho de 40 cartas (sem 8, 9 e 10). A VIRA define a MANILHA (a carta seguinte); entre manilhas vale o naipe:
   ♣ zap > ♥ copas > ♠ espadilha > ♦ pica-fumo. Força normal: 3 > 2 > A > K > J > Q > 7 > 6 > 5 > 4.
   Mão em melhor de 3 rodadas (empates: quem ganhar a próxima leva; empate depois de alguém ganhar a 1ª = quem ganhou
   a 1ª). TRUCO vale 3, depois 6, 9 e 12; quem é desafiado pode aceitar, correr ou aumentar. Jogo até 12 pontos.
   Mão de onze: quem tem 11 vê as cartas e decide se joga (vale 3) ou corre (o outro ganha 1). 11 a 11 = mão de ferro. */
(function () {
  const RK = ["4", "5", "6", "7", "Q", "J", "K", "A", "2", "3"], SU = ["♦", "♠", "♥", "♣"], SUN = { "♦": "ouros", "♠": "espadas", "♥": "copas", "♣": "paus" };
  const NEXTV = { 1: 3, 3: 6, 6: 9, 9: 12 }, CALL = { 3: "Truco!", 6: "Seis!", 9: "Nove!", 12: "Doze!" };
  const pow = (c, man) => c.r === man ? 100 + SU.indexOf(c.s) : RK.indexOf(c.r);
  function deck() { const d = []; for (const r of RK) for (const s of SU) d.push({ r, s }); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[d[i], d[j]] = [d[j], d[i]] } return d }
  /* ---------- regras (estado puro; o anfitrião/CPU roda e publica) ---------- */
  function newGame() { const st = { score: [0, 0], mao: Math.random() < .5 ? 0 : 1, over: null, log: [], hn: 0 }; newHand(st); return st }
  function newHand(st) {
    const d = deck(); st.hn++; st.mao = 1 - st.mao;
    const vira = d.pop(), man = RK[(RK.indexOf(vira.r) + 1) % RK.length];
    Object.assign(st, { hands: [d.splice(0, 3), d.splice(0, 3)], vira, man, table: [], rw: [], leader: st.mao, turn: st.mao, value: 1, pending: null, lastRaiser: null, phase: "play", noTruco: false, handWin: null, lastPlay: null });
    const [a, b] = st.score;
    if (a === 11 && b === 11) { st.noTruco = true; st.log.push("Mão de ferro: 11 a 11, sem truco!") }
    else if (a === 11 || b === 11) { st.phase = "onze"; st.onze = a === 11 ? 0 : 1; st.noTruco = true }
  }
  function finishHand(st, w, why) {
    if (w != null) { st.score[w] = Math.min(12, st.score[w] + st.value); st.log.push(why || `${w === 0 ? "A" : "B"} levou ${st.value} ponto${st.value > 1 ? "s" : ""}`) }
    st.handWin = { w, value: w == null ? 0 : st.value, why };
    if (st.score[0] >= 12 || st.score[1] >= 12) { st.over = st.score[0] >= 12 ? 0 : 1; st.phase = "over" } else st.phase = "handEnd";
  }
  function handWinner(rw) {
    const [r1, r2, r3] = rw, n0 = rw.filter(x => x === 0).length, n1 = rw.filter(x => x === 1).length;
    if (n0 >= 2) return 0; if (n1 >= 2) return 1;
    if (rw.length >= 2) {
      if (r1 === -1 && r2 !== -1) return r2;
      if (r1 !== -1 && r2 === -1) return r1;
    }
    if (rw.length === 3) { if (r3 === -1) return r1 !== -1 ? r1 : "tie"; return r3 }
    return null;
  }
  function act(st, p, a) {   // devolve mensagem de erro ou null
    if (st.over != null) return "Fim de jogo";
    if (a.k === "next") { if (st.phase === "handEnd") newHand(st); return null }
    if (st.phase === "onze") {
      if (a.k !== "onze" || p !== st.onze) return "Aguarde";
      if (a.play) { st.value = 3; st.phase = "play"; st.log.push("Mão de onze: aceitou jogar valendo 3") } else { st.value = 1; finishHand(st, 1 - p, "Correu na mão de onze: o outro leva 1") }
      return null;
    }
    if (st.phase !== "play") return "Aguarde";
    if (st.pending) {
      if (p === st.pending.by || a.k !== "resp") return "Responda ao truco";
      const pv = st.value;
      if (a.a === "run") { st.value = pv; finishHand(st, st.pending.by, `Correu do ${CALL[st.pending.val].replace("!", "")}: o outro leva ${pv}`); st.pending = null; return null }
      st.value = st.pending.val; st.lastRaiser = st.pending.by; const by = st.pending.by; st.pending = null;
      if (a.a === "raise" && NEXTV[st.value]) { st.pending = { by: p, val: NEXTV[st.value] }; st.log.push(`${CALL[st.pending.val]}`) } else st.log.push(`Aceitou: vale ${st.value}`);
      return null;
    }
    if (p !== st.turn) return "Não é sua vez";
    if (a.k === "truco") {
      if (st.noTruco || !NEXTV[st.value] || st.lastRaiser === p) return "Não dá para pedir agora";
      st.pending = { by: p, val: NEXTV[st.value] }; st.log.push(CALL[st.pending.val]); return null;
    }
    if (a.k === "play") {
      const h = st.hands[p], c = h[a.i]; if (!c) return "Carta inválida";
      h.splice(a.i, 1); const r = st.rw.length; st.table[r] = st.table[r] || [null, null]; st.table[r][p] = { ...c, down: !!a.down && r > 0 }; st.lastPlay = { p, r };
      if (st.table[r][1 - p]) {   // rodada completa
        const A = st.table[r][0], B = st.table[r][1], pa = A.down ? -1 : pow(A, st.man), pb = B.down ? -1 : pow(B, st.man);
        const w = pa === pb ? -1 : pa > pb ? 0 : 1; st.rw.push(w);
        const hw = handWinner(st.rw);
        if (hw === "tie") { st.value = st.value; finishHand(st, null, "Empatou tudo: ninguém marca") }
        else if (hw != null) finishHand(st, hw);
        else { st.leader = w === -1 ? st.leader : w; st.turn = st.leader }
      } else st.turn = 1 - p;
      return null;
    }
    return "Ação inválida";
  }
  /* ---------- computador ---------- */
  function cpuThink(st, me) {
    if (st.phase === "onze" && st.onze === me) { const h = st.hands[me], good = h.filter(c => c.r === st.man).length + h.filter(c => RK.indexOf(c.r) >= 7).length; return { k: "onze", play: good >= 2 || h.some(c => c.r === st.man && SU.indexOf(c.s) >= 2) } }
    if (st.phase === "handEnd") return null;
    const h = st.hands[me], ps = h.map(c => pow(c, st.man)).sort((a, b) => b - a), strong = ps.filter(v => v >= 100).length, high = ps.filter(v => v >= 7).length;
    if (st.pending && st.pending.by !== me) {
      const won = st.rw.filter(x => x === me).length, lost = st.rw.filter(x => x === 1 - me).length;
      const score = strong * 2 + high + won * 2 - lost * 2 + (ps[0] >= 102 ? 1 : 0);
      if (score >= 5 && NEXTV[st.pending.val] && st.pending.val < 12 && Math.random() < .55) return { k: "resp", a: "raise" };
      if (score >= 3 || (score >= 2 && Math.random() < .5)) return { k: "resp", a: "accept" };
      return { k: "resp", a: "run" };
    }
    if (st.turn !== me || st.pending) return null;
    if (!st.noTruco && NEXTV[st.value] && st.lastRaiser !== me && !st.asked) { const won = st.rw.filter(x => x === me).length; if ((strong >= 2 || (strong >= 1 && won >= 1) || Math.random() < .06) && Math.random() < .7) { st.asked = true; return { k: "truco" } } }
    st.asked = false;
    const r = st.rw.length, opp = st.table[r] && st.table[r][1 - me], idx = h.map((c, i) => ({ i, v: pow(c, st.man) })).sort((a, b) => a.v - b.v);
    if (opp) { const ov = opp.down ? -1 : pow(opp, st.man); const win = idx.find(x => x.v > ov); return { k: "play", i: (win || idx[0]).i } }
    if (r === 0) return { k: "play", i: idx[Math.min(1, idx.length - 1)].i };
    return { k: "play", i: idx[idx.length - 1].i };
  }
  /* ---------- tela ---------- */
  let T = { mode: null, st: null, me: 0, R: null, err: "", busy: false };
  const cardHTML = (c, o = {}) => c ? `<span class="tc ${c.s === "♥" || c.s === "♦" ? "red" : ""}${T.st && c.r === T.st.man ? " man" : ""}${o.cls ? " " + o.cls : ""}" ${o.attr || ""}><b>${c.r}</b><i>${c.s}</i><small>${c.r}${c.s}</small>${T.st && c.r === T.st.man ? `<em>⭐</em>` : ""}</span>` : "";
  const back = cls => `<span class="tc back ${cls || ""}"><img src="jogos/enzola.webp" alt=""></span>`;
  const nm = p => T.mode === "cpu" ? (p === 0 ? "Você" : "Computador") : ((T.R && T.R.players.find(x => x.id === (T.st.ids || [])[p])) || {}).n || (p === T.me ? "Você" : "Amigo");
  function paint() {
    const root = $("#tr-root"); if (!root) return; const st = T.st;
    if (!st) { root.innerHTML = `<div class="ar-game tr-menu">${mgHud("🃏 Truco do Enzola")}<div class="panel dg-box"><h3>Truco paulista 1×1</h3><p class="muted">Manilha pela vira, truco até 12, mão de onze e mão de ferro. Quem fizer 12 pontos primeiro ganha.</p><div class="acts"><button class="btn" data-tr="cpu">🤖 Jogar contra o computador</button></div></div>${mgLobbyHTML({ game: "truco", title: "🌐 Online com um amigo", text: "Crie a sala, mande o código e joguem cada um no seu celular.", err: T.err })}</div>`; return }
    if (st.wait) { root.innerHTML = `<div class="ar-game tr">${mgRoomBar(T.R, "Truco", 'data-tr="leave"')}<div class="panel dg-box"><h3>Sala ${esc(T.R.code)}</h3>${mgPlayersHTML(T.R)}<p class="muted">Esperando o amigo entrar… a partida começa sozinha.</p></div></div>`; return }
    const me = T.me, op = 1 - me, my = st.hands[me] || [], r = st.rw.length;
    const myTurn = st.phase === "play" && !st.pending && st.turn === me, mustAnswer = st.pending && st.pending.by !== me && st.phase === "play";
    const canTruco = myTurn && !st.noTruco && NEXTV[st.value] && st.lastRaiser !== me;
    const rounds = [0, 1, 2].map(i => { const w = st.rw[i]; return `<i class="tr-rd ${w == null ? "" : w === -1 ? "tie" : w === me ? "won" : "lost"}" title="Rodada ${i + 1}">${w == null ? i + 1 : w === -1 ? "=" : w === me ? "✓" : "✗"}</i>` }).join("");
    const cur = st.table[r] || st.table[r - 1] || [null, null], prevR = !st.table[r] && r > 0, show = st.table[r] ? st.table[r] : (st.table[st.table.length - 1] || [null, null]);
    // rodada nova ainda vazia: mostra as cartas da rodada anterior (apagadas) para dar tempo de ver quem ganhou
    const tbl = p => { const c = show[p]; return c ? (c.down ? back("down" + (prevR ? " prev" : "")) : cardHTML(c, { cls: prevR ? "prev" : "played" })) : `<span class="tc slot"></span>` };
    const status = st.phase === "over" ? (st.over === me ? "🏆 Você venceu o jogo!" : "😵 Você perdeu o jogo") : st.phase === "handEnd" ? (st.handWin.w == null ? "Empate na mão" : st.handWin.w === me ? `Você levou ${st.handWin.value} ponto${st.handWin.value > 1 ? "s" : ""}` : `${nm(op)} levou ${st.handWin.value} ponto${st.handWin.value > 1 ? "s" : ""}`) : st.phase === "onze" ? (st.onze === me ? "Mão de onze: jogar valendo 3 ou correr?" : `${nm(op)} está decidindo a mão de onze…`) : mustAnswer ? `${nm(op)} pediu ${CALL[st.pending.val]}` : st.pending ? `Você pediu ${CALL[st.pending.val]} Aguardando…` : myTurn ? "Sua vez" : `Vez de ${nm(op)}`;
    root.innerHTML = `<div class="ar-game tr">${T.mode === "online" ? mgRoomBar(T.R, "Truco", 'data-tr="leave"') : mgHud("🃏 Truco do Enzola", [], `<button class="iconbtn" data-tr="menu" aria-label="Menu">☰</button>`)}
      <div class="tr-score"><div><small>${esc(nm(me))}</small><b>${st.score[me]}</b></div><div class="tr-val">vale <b>${st.value}</b>${st.noTruco ? `<small>${st.score[0] === 11 && st.score[1] === 11 ? "mão de ferro" : "mão de onze"}</small>` : ""}</div><div><small>${esc(nm(op))}</small><b>${st.score[op]}</b></div></div>
      <div class="tr-table">
        <div class="tr-opp">${(st.hands[op] || []).map(() => back()).join("")}</div>
        <div class="tr-mid"><div class="tr-vira"><small>Vira</small>${cardHTML(st.vira, { cls: "vira" })}<small>Manilha: <b>${st.man}</b></small></div>
          <div class="tr-play"><div class="tr-slot o">${tbl(op)}</div><div class="tr-slot m">${tbl(me)}</div></div><div class="tr-rds">${rounds}</div></div>
        <div class="tr-status${myTurn || mustAnswer || (st.phase === "onze" && st.onze === me) ? " on" : ""}">${status}</div>
        <div class="tr-me">${my.map((c, i) => cardHTML(c, { attr: `data-tr-play="${i}" role="button" tabindex="0" aria-label="Jogar ${c.r} de ${SUN[c.s]}"`, cls: myTurn ? "can" : "" })).join("")}</div>
      </div>
      <div class="tr-acts">${mustAnswer ? `<button class="btn" data-tr-a="accept">Aceitar</button>${NEXTV[st.pending.val] ? `<button class="btn ghost" data-tr-a="raise">${CALL[NEXTV[st.pending.val]]}</button>` : ""}<button class="btn ghost danger" data-tr-a="run">Correr</button>` : ""}
        ${canTruco ? `<button class="btn tr-truco" data-tr="truco">${CALL[NEXTV[st.value]]}</button>` : ""}
        ${myTurn && r > 0 ? `<label class="tr-down"><input type="checkbox" id="tr-down"> jogar coberta</label>` : ""}
        ${st.phase === "onze" && st.onze === me ? `<button class="btn" data-tr-o="1">Jogar (vale 3)</button><button class="btn ghost" data-tr-o="0">Correr (outro leva 1)</button>` : ""}
        ${st.phase === "handEnd" && (T.mode === "cpu" || (T.R && T.R.host)) ? `<button class="btn" data-tr="next">Próxima mão</button>` : st.phase === "handEnd" ? `<span class="muted">Esperando a próxima mão…</span>` : ""}
        ${st.phase === "over" ? (T.mode === "cpu" || (T.R && T.R.host) ? `<button class="btn" data-tr="again">Jogar de novo</button>` : `<span class="muted">Esperando o anfitrião…</span>`) : ""}</div>
      <p class="muted ar-tip tr-log">${esc(st.log.slice(-2).join(" · "))}</p></div>`;
  }
  function doAct(a) {
    if (T.mode === "cpu") { const e = act(T.st, 0, a); if (e) return toast(e); after(); return }
    if (T.R.host) { const e = act(T.st, T.me, a); if (e) return toast(e); T.R.pub(T.st); after() } else T.R.send("act", a);
  }
  function after() {
    const st = T.st; paint();
    if (st.phase === "over" && !st.seen) { st.seen = true; if (window.sePlay) sePlay("truco"); }
    if (st.phase === "over" && st.over === T.me && !st.paid) { st.paid = true; mgEarn("truco", T.mode === "cpu" ? 12 : 18, "truco:" + Date.now()) }
    if (T.mode === "cpu" && !T.busy) { const a = cpuThink(st, 1); if (a) { T.busy = true; setTimeout(() => { T.busy = false; if (T.st !== st) return; act(st, 1, a); after() }, a.k === "play" ? 750 : 900) } }
  }
  function online(code) {
    if (T.R) T.R.leave(); T.err = "";
    const R = T.R = mgRoom("truco", code || MG_CODE(), {
      max: 2,
      onPlayers: pl => {
        if (R.host && pl.length >= 2 && (!T.st || T.st.wait)) { const st = newGame(); st.ids = [user.id, pl.find(p => p.id !== user.id).id]; T.st = st; T.me = 0; R.pub(st) }
        if (!T.st) T.st = { wait: true }; paint();
      },
      onState: st => { T.st = st; T.me = st.ids ? st.ids.indexOf(user.id) : 0; if (T.me < 0) T.me = 0; paint(); if (st.phase === "over" && window.sePlay) sePlay("truco", "truco:" + R.code + ":" + st.hn); if (st.phase === "over" && st.over === T.me && !T.paid) { T.paid = true; mgEarn("truco", 18, "truco:" + R.code + ":" + st.hn) } },
      onAct: (a, from) => { if (!R.host || !T.st || !T.st.ids) return; const p = T.st.ids.indexOf(from); if (p < 0) return; const e = act(T.st, p, a); if (!e) { R.pub(T.st); paint() } },
      onError: () => { T.R = null; T.st = null; T.err = "Não consegui entrar na sala. Confira o código ou tente de novo."; paint() },
      onFull: () => { R.leave(); T.R = null; T.st = null; T.err = "Essa sala já tem 2 jogadores."; paint() },
    });
    T.mode = "online"; T.st = { wait: true }; paint();
  }
  function mount(el) {
    el.innerHTML = `<div id="tr-root"></div>`;
    if (window.mgPending && window.mgPending.game === "truco") { const c = window.mgPending.code; window.mgPending = null; online(c); return }
    paint();
  }
  document.addEventListener("click", e => {
    if (!$("#tr-root")) return; let b;
    if ((b = e.target.closest("[data-tr-play]"))) { const st = T.st; if (!st || st.phase !== "play" || st.pending || st.turn !== T.me) return; const down = $("#tr-down") && $("#tr-down").checked; doAct({ k: "play", i: +b.dataset.trPlay, down }); return }
    if ((b = e.target.closest("[data-tr-a]"))) { doAct({ k: "resp", a: b.dataset.trA }); return }
    if ((b = e.target.closest("[data-tr-o]"))) { doAct({ k: "onze", play: b.dataset.trO === "1" }); return }
    if ((b = e.target.closest("[data-mg-create='truco']"))) { online(); return }
    if ((b = e.target.closest("[data-tr]"))) {
      const a = b.dataset.tr;
      if (a === "cpu") { T = { mode: "cpu", st: newGame(), me: 0, R: null, err: "", busy: false }; after() }
      else if (a === "truco") doAct({ k: "truco" });
      else if (a === "next") { if (T.mode === "cpu") { act(T.st, 0, { k: "next" }); after() } else if (T.R.host) { act(T.st, 0, { k: "next" }); T.R.pub(T.st); paint() } }
      else if (a === "again") { if (T.mode === "cpu") { T.st = newGame(); after() } else if (T.R.host) { const ids = T.st.ids; T.st = newGame(); T.st.ids = ids; T.R.pub(T.st); paint() } }
      else if (a === "menu" || a === "leave") { if (T.R) T.R.leave(); T = { mode: null, st: null, me: 0, R: null, err: "", busy: false }; paint() }
    }
  });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-tr-play]")) { e.preventDefault(); e.target.click() } });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='truco']"); if (!f) return; e.preventDefault(); const c = f.querySelector("input").value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) { T.err = "O código tem 5 letras/números."; paint(); return } online(c) });
  AR_EXT.truco = { mount, stop() { } };
  window.trRules = { newGame, act, handWinner, pow };
})();
