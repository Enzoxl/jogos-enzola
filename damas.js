/* Jogos Enzola — Damas do Enzola (Minigames), regras brasileiras:
   tabuleiro 8×8, peças nas casas escuras, brancas começam; peão anda 1 casa para a frente e captura para a frente
   e para trás; captura obrigatória e pela LEI DA MAIORIA (é obrigatório o lance que captura mais peças);
   as peças capturadas só saem no fim do lance; peão que chega à última fileira vira DAMA (se terminar o lance lá);
   a dama anda e captura à distância ("dama voadora"). Empate: 20 lances seguidos só com damas e sem captura, ou acordo.
   Modos: contra o computador (3 níveis), 2 jogadores no mesmo aparelho e online com um amigo (sala com código).
   Time do Enzola (brancas) contra o time das Máscaras (pretas). */
(function () {
  const DIRS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const inB = (x, y) => x >= 0 && y >= 0 && x < 8 && y < 8;
  const W = "w", B = "b", opp = c => c === W ? B : W;
  function initial() { const b = Array.from({ length: 8 }, () => Array(8).fill(null)); let id = 1; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2 === 1) { if (y < 3) b[y][x] = { c: B, k: 0, id: id++ }; else if (y > 4) b[y][x] = { c: W, k: 0, id: id++ } } return b }
  const fwd = c => c === W ? -1 : 1;
  const clone = b => b.map(r => r.map(p => p && { ...p }));
  /* todas as sequências de captura a partir de (x,y). caps = casas capturadas; as peças continuam no tabuleiro até o fim */
  function caps(b, x, y, p, taken, path, out) {
    let any = false;
    for (const [dx, dy] of DIRS) {
      if (p.k) {
        let cx = x + dx, cy = y + dy;
        while (inB(cx, cy) && !b[cy][cx]) { cx += dx; cy += dy }
        if (!inB(cx, cy) || b[cy][cx].c === p.c || taken.some(t => t[0] === cx && t[1] === cy)) continue;
        let lx = cx + dx, ly = cy + dy;
        while (inB(lx, ly) && !b[ly][lx]) { any = true; caps(b, lx, ly, p, [...taken, [cx, cy]], [...path, [lx, ly]], out); lx += dx; ly += dy }
      } else {
        const cx = x + dx, cy = y + dy, lx = x + 2 * dx, ly = y + 2 * dy;
        if (!inB(lx, ly) || !b[cy][cx] || b[cy][cx].c === p.c || b[ly][lx] || taken.some(t => t[0] === cx && t[1] === cy)) continue;
        any = true; caps(b, lx, ly, p, [...taken, [cx, cy]], [...path, [lx, ly]], out);
      }
    }
    if (!any && taken.length) out.push({ path, caps: taken });
  }
  function moves(b, c) {
    let cap = [], quiet = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const p = b[y][x]; if (!p || p.c !== c) continue;
      // a peça que se move sai da casa durante a captura (não bloqueia a si mesma)
      b[y][x] = null; const out = []; caps(b, x, y, p, [], [[x, y]], out); b[y][x] = p;
      cap.push(...out);
      if (!cap.length) for (const [dx, dy] of DIRS) {
        if (p.k) { let nx = x + dx, ny = y + dy; while (inB(nx, ny) && !b[ny][nx]) { quiet.push({ path: [[x, y], [nx, ny]], caps: [] }); nx += dx; ny += dy } }
        else if (dy === fwd(c) && inB(x + dx, y + dy) && !b[y + dy][x + dx]) quiet.push({ path: [[x, y], [x + dx, y + dy]], caps: [] });
      }
    }
    if (cap.length) { const m = Math.max(...cap.map(m => m.caps.length)); return cap.filter(x => x.caps.length === m) }   // lei da maioria
    return quiet;
  }
  function apply(b, m) {
    const nb = clone(b), [sx, sy] = m.path[0], [ex, ey] = m.path[m.path.length - 1], p = nb[sy][sx];
    nb[sy][sx] = null; for (const [cx, cy] of m.caps) nb[cy][cx] = null; nb[ey][ex] = p;
    if (!p.k && ((p.c === W && ey === 0) || (p.c === B && ey === 7))) p.k = 1;
    return nb;
  }
  const count = b => { let w = 0, bl = 0, wk = 0, bk = 0; for (const r of b) for (const p of r) if (p) { if (p.c === W) { w++; wk += p.k } else { bl++; bk += p.k } } return { w, b: bl, wk, bk } };
  /* ---------- computador: minimax com poda alfa-beta ---------- */
  function evalB(b, c) {
    let s = 0;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const p = b[y][x]; if (!p) continue; let v = p.k ? 320 : 100 + (p.c === W ? 7 - y : y) * 4 + (x > 1 && x < 6 ? 6 : 0) + ((p.c === W && y === 7) || (p.c === B && y === 0) ? 8 : 0); s += p.c === c ? v : -v }
    return s;
  }
  function search(b, c, d, a, be, me) {
    const ms = moves(b, c);
    if (!ms.length) return c === me ? -1e5 - d : 1e5 + d;
    if (d === 0) return evalB(b, me);
    if (c === me) { let v = -Infinity; for (const m of ms) { v = Math.max(v, search(apply(b, m), opp(c), d - 1, a, be, me)); a = Math.max(a, v); if (a >= be) break } return v }
    let v = Infinity; for (const m of ms) { v = Math.min(v, search(apply(b, m), opp(c), d - 1, a, be, me)); be = Math.min(be, v); if (a >= be) break } return v;
  }
  function cpuMove(b, c, lv) {
    const ms = moves(b, c); if (!ms.length) return null;
    if (lv === 0 && Math.random() < .35) return ms[Math.floor(Math.random() * ms.length)];
    const depth = [2, 4, 6][lv] || 4; let best = null, bv = -Infinity;
    for (const m of ms.sort(() => Math.random() - .5)) { const v = search(apply(b, m), opp(c), depth - 1, -Infinity, Infinity, c); if (v > bv) { bv = v; best = m } }
    return best;
  }
  /* ---------- estado ---------- */
  let G = null;
  const ON = { R: null, view: "menu", err: "" };
  function newGame(mode, lv) { G = { mode, lv: lv || 1, b: initial(), turn: W, sel: null, last: null, over: null, quiet: 0, hist: [], me: W, gone: [], reps: {} }; G.reps[chave(G.b, W)] = 1 }
  const chave = (b, t) => t + b.map(l => l.map(p => p ? p.c + (p.k ? "k" : "") : ".").join("")).join("");   // posição igual com a mesma vez: na 3ª vez, empate
  function result(b, turn, quiet, reps) {
    if (!moves(b, turn).length) return { w: opp(turn), why: count(b)[turn] ? "sem lances" : "sem peças" };
    if (quiet >= 40) return { w: null, why: "20 lances só com damas" };
    if (reps && reps[chave(b, turn)] >= 3) return { w: null, why: "A mesma posição apareceu 3 vezes" };
    return null;
  }
  /* desistir: quem desiste perde a partida */
  function desiste(c) { if (!G || G.over) return; G.over = { w: opp(c), why: "Desistência", d: 1 }; paint(); end() }
  function play(m, fromNet) {
    const { b } = G, p = b[m.path[0][1]][m.path[0][0]];
    G.gone = m.caps.map(([x, y]) => ({ ...b[y][x], x, y }));
    G.hist.push({ b: clone(b), turn: G.turn, quiet: G.quiet, last: G.last, reps: { ...G.reps } });
    G.b = apply(b, m); G.last = m; G.sel = null;
    const c = count(G.b); G.quiet = m.caps.length || !p.k || c.w !== c.wk || c.b !== c.bk ? 0 : G.quiet + 1;
    G.turn = opp(G.turn); const k = chave(G.b, G.turn); G.reps = { ...G.reps, [k]: (G.reps[k] || 0) + 1 }; G.over = result(G.b, G.turn, G.quiet, G.reps);
    if (m.caps.length && navigator.vibrate) try { navigator.vibrate(10) } catch (e) { }
    paint();
    if (G.over) end();
    else if (G.mode === "cpu" && G.turn === B) setTimeout(() => { if (!G || G.over || G.turn !== B) return; const cm = cpuMove(G.b, B, G.lv); if (cm) play(cm) }, 520);
    if (G.mode === "online" && !fromNet && ON.R) { if (ON.R.host) pubOnline(); else ON.R.send("act", { m: { path: m.path, caps: m.caps } }) }
  }
  function end() {
    if (window.sePlay) sePlay("damas"); const o = G.over, youWin = G.mode === "local" ? null : o.w === G.me;
    if (youWin && (!o.d || G.mode !== "online" || Object.keys(G.reps).length >= 4)) mgEarn("damas", G.mode === "cpu" ? [6, 12, 20][G.lv] : 15, "damas:" + Date.now());
    setTimeout(() => { const ov = $("#dm-ov"); if (!ov || !G || !G.over) return; ov.innerHTML = `<div class="ar-card2"><h3>${o.w == null ? "🤝 Empate" : G.mode === "local" ? (o.w === W ? "🦛 Time do Enzola venceu!" : "🎭 Time das Máscaras venceu!") : youWin ? "🏆 Você venceu!" : "😵 Você perdeu"}</h3><p class="muted">${esc(o.why)}</p><div class="cg-menu-a">${G.mode === "online" ? (ON.R && ON.R.host ? `<button class="btn" data-dm="rematch">Revanche</button>` : `<p class="muted">Esperando o anfitrião pedir revanche…</p>`) : `<button class="btn" data-dm="again">Jogar de novo</button>`}<button class="btn ghost" data-dm="menu">Menu</button></div></div>`; ov.hidden = false }, 650);
  }
  /* ---------- desenho ---------- */
  const PIECE = { w: ["loja/a-classico.webp", "loja/a-rei.webp"], b: ["loja/ff-mascara.png", "loja/ff-mascara.png"] };
  function paint() {
    const root = $("#dm-root"); if (!root) return;
    if (!G || ON.view === "lobby") return menu();
    const flip = G.mode === "online" && G.me === B;
    const ms = !G.over && (G.mode !== "online" || G.turn === G.me) && !(G.mode === "cpu" && G.turn === B) ? moves(G.b, G.turn) : [];
    const from = new Set(ms.map(m => m.path[0].join(","))), dests = G.sel ? ms.filter(m => m.path[0].join(",") === G.sel) : [];
    const destSet = new Map(dests.map(m => [m.path[m.path.length - 1].join(","), m]));
    const c = count(G.b), L = G.last, lastSq = L ? new Set([L.path[0].join(","), L.path[L.path.length - 1].join(",")]) : new Set();
    const P = (x, y) => flip ? [7 - x, 7 - y] : [x, y];
    if (!$("#dm-board")) {
      root.innerHTML = `<div class="ar-game dm">${G.mode === "online" && ON.R ? mgRoomBar(ON.R, "Damas", 'data-dm="leave"').replace(/<\/div>$/, `<button class="btn ghost sm" data-dm="desiste">Desistir</button></div>`) : mgHud("Damas do Enzola", [], `<button class="iconbtn" data-dm="undo" aria-label="Voltar lance" title="Voltar lance">↶</button>${G.mode === "cpu" ? `<button class="btn ghost sm" data-dm="desiste">Desistir</button>` : ""}<button class="iconbtn" data-dm="menu" aria-label="Menu">☰</button>`)}
        <div class="dm-top"><div class="dm-side b" id="dm-sb"></div><div class="dm-turn" id="dm-turn"></div><div class="dm-side w" id="dm-sw"></div></div>
        <div class="dm-wrap"><div class="dm-board" id="dm-board" role="grid" aria-label="Tabuleiro de damas">${Array.from({ length: 64 }, (_, i) => { const x = i % 8, y = Math.floor(i / 8); return `<i class="dm-sq ${(x + y) % 2 ? "d" : "l"}" style="--x:${x};--y:${y}"></i>` }).join("")}<div id="dm-marks"></div><div id="dm-pcs"></div></div><div class="ar-ov mg-ov" id="dm-ov" hidden></div></div>
        <p class="muted ar-tip">Toque numa peça e depois no destino. Captura é obrigatória e vale a que pega MAIS peças.</p></div>`;
    }
    // marcações (casas jogáveis, destinos, último lance)
    let mk = "";
    for (const k of lastSq) { const [x, y] = P(...k.split(",").map(Number)); mk += `<i class="dm-mk last" style="--x:${x};--y:${y}"></i>` }
    for (const k of from) { const [x, y] = P(...k.split(",").map(Number)); mk += `<button class="dm-mk can${G.sel === k ? " sel" : ""}" data-dm-sel="${k}" style="--x:${x};--y:${y}" aria-label="Peça em ${k}"></button>` }
    for (const [k, m] of destSet) { const [x, y] = P(...k.split(",").map(Number)); mk += `<button class="dm-mk dst${m.caps.length ? " cap" : ""}" data-dm-go="${k}" style="--x:${x};--y:${y}" aria-label="Mover para ${k}">${m.caps.length ? `<b>${m.caps.length}</b>` : ""}</button>` }
    $("#dm-marks").innerHTML = mk;
    // peças com id: deslizam até a casa nova
    const box = $("#dm-pcs"), seen = new Set();
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const p = G.b[y][x]; if (!p) continue; seen.add(String(p.id)); const [vx, vy] = P(x, y);
      let el = box.querySelector(`[data-p="${p.id}"]`);
      if (!el) { el = document.createElement("span"); el.dataset.p = p.id; box.appendChild(el) }
      el.className = `dm-pc ${p.c}${p.k ? " k" : ""}`; el.style.setProperty("--x", vx); el.style.setProperty("--y", vy);
      const src = PIECE[p.c][p.k]; if (el.dataset.src !== src) { el.innerHTML = `<img src="${src}" alt="" draggable="false">${p.k ? `<em>👑</em>` : ""}`; el.dataset.src = src }
    }
    for (const el of [...box.children]) if (!seen.has(el.dataset.p)) { el.classList.add("gone"); setTimeout(() => el.remove(), 380) }
    const who = c => G.mode === "online" && ON.R ? ((ON.R.players.find(p => p.id === (ON.st && ON.st.colors && ON.st.colors[c])) || {}).n || (c === W ? "Brancas" : "Pretas")) : c === W ? (G.mode === "cpu" ? "Você" : "Time do Enzola") : (G.mode === "cpu" ? ["Computador fácil", "Computador médio", "Computador difícil"][G.lv] : "Time das Máscaras");
    $("#dm-sw").innerHTML = `<span class="dm-dot w"></span>${esc(who(W))}<b>${c.w}</b>`; $("#dm-sb").innerHTML = `<span class="dm-dot b"></span>${esc(who(B))}<b>${c.b}</b>`;
    $("#dm-turn").textContent = G.over ? "Fim de jogo" : G.mode === "cpu" ? (G.turn === B ? "Computador pensando…" : "Sua vez") : G.mode === "online" ? (G.turn === G.me ? "Sua vez" : "Vez do amigo") : `Vez: ${G.turn === W ? "🦛 Enzola" : "🎭 Máscaras"}`;
    $("#dm-turn").classList.toggle("me", !G.over && (G.mode !== "online" || G.turn === G.me) && !(G.mode === "cpu" && G.turn === B));
    const ov = $("#dm-ov"); if (ov && !G.over) ov.hidden = true;
  }
  function menu() {
    const root = $("#dm-root"); if (!root) return;
    root.innerHTML = `<div class="ar-game dm-menu">${mgHud("Damas do Enzola")}
      <div class="panel dg-box"><h3>⚪ Damas brasileiras</h3><p class="muted">Time do Enzola (brancas) contra o time das Máscaras (pretas). Captura obrigatória, lei da maioria e dama voadora.</p>
        <div class="dm-modes"><button class="btn" data-dm="cpu:0">🤖 Computador fácil</button><button class="btn" data-dm="cpu:1">🤖 Computador médio</button><button class="btn" data-dm="cpu:2">🤖 Computador difícil</button><button class="btn ghost" data-dm="local">👥 2 jogadores (mesmo aparelho)</button></div></div>
      ${mgLobbyHTML({ game: "damas", title: "🌐 Online com um amigo", text: "Crie uma sala e mande o código (ou convide pelo chat). Quem cria joga de brancas.", err: ON.err })}</div>`;
  }
  /* ---------- online ---------- */
  function pubOnline() { const R = ON.R; if (!R || !R.host) return; ON.st = { ...(ON.st || {}), phase: "play", b: G.b, turn: G.turn, last: G.last, quiet: G.quiet, over: G.over, gone: G.gone, reps: G.reps }; R.pub(ON.st) }
  function joinOnline(code) {
    if (ON.R) ON.R.leave(); ON.err = ""; ON.st = null;
    const R = ON.R = mgRoom("damas", code || MG_CODE(), {
      max: 2,
      onPlayers: (pl, becameHost) => {
        if (R.host && pl.length >= 2 && (!ON.st || ON.st.phase !== "play")) { newGame("online"); G.me = W; ON.st = { colors: { w: user.id, b: pl.find(p => p.id !== user.id).id } }; pubOnline() }
        else if (R.host && becameHost && ON.st && ON.st.phase === "play") { G.me = ON.st.colors.w === user.id ? W : B }
        if (!G || G.mode !== "online") { newGame("online"); G.me = W }
        waitOrPaint();
      },
      onState: st => {
        ON.st = st; if (st.phase !== "play") return waitOrPaint();
        const was = G && G.mode === "online" ? G : null; newGame("online"); Object.assign(G, { b: st.b, turn: st.turn, last: st.last, quiet: st.quiet, over: st.over, gone: st.gone || [], reps: st.reps || {}, me: st.colors.w === user.id ? W : B });
        if (was && !$("#dm-board")) { }
        paint(); if (G.over && (!was || !was.over)) end();
      },
      onAct: (a, from) => {   // anfitrião confere o lance do convidado
        if (!R.host || !G || G.over) return; const col = ON.st.colors.w === from ? W : B; if (a.d) { desiste(col); return pubOnline() } if (col !== G.turn) return;
        const ok = moves(G.b, G.turn).find(m => JSON.stringify(m.path) === JSON.stringify(a.m.path)); if (ok) play(ok, true), pubOnline();
      },
      onError: () => { ON.R = null; ON.err = "Não consegui entrar na sala. Confira o código ou tente de novo."; G = null; menu() },
      onFull: () => { R.leave(); ON.R = null; ON.err = "Essa sala já tem 2 jogadores."; G = null; menu() },
    });
    G = null; waitOrPaint();
  }
  function waitOrPaint() {
    const root = $("#dm-root"); if (!root || !ON.R) return;
    if (ON.st && ON.st.phase === "play" && G) return paint();
    root.innerHTML = `<div class="ar-game dm">${mgRoomBar(ON.R, "Damas", 'data-dm="leave"')}<div class="panel dg-box"><h3>Sala ${esc(ON.R.code)}</h3>${mgPlayersHTML(ON.R)}<p class="muted">Esperando o amigo entrar… A partida começa sozinha quando os dois estiverem na sala.</p></div></div>`;
  }
  function mount(el) {
    el.innerHTML = `<div id="dm-root"></div>`;
    if (window.mgPending && window.mgPending.game === "damas") { const c = window.mgPending.code; window.mgPending = null; joinOnline(c); return }
    if (ON.R) { waitOrPaint(); return }
    if (G && !G.over && G.mode !== "online") paint(); else { G = null; menu() }
  }
  document.addEventListener("click", e => {
    if (!$("#dm-root")) return; let b;
    if ((b = e.target.closest("[data-dm-sel]"))) { G.sel = G.sel === b.dataset.dmSel ? null : b.dataset.dmSel; paint(); return }
    if ((b = e.target.closest("[data-dm-go]"))) { const m = moves(G.b, G.turn).find(m => m.path[0].join(",") === G.sel && m.path[m.path.length - 1].join(",") === b.dataset.dmGo); if (m) play(m); return }
    if ((b = e.target.closest("[data-mg-create='damas']"))) { joinOnline(); return }
    if ((b = e.target.closest("[data-dm]"))) {
      const a = b.dataset.dm;
      if (a.startsWith("cpu:")) { newGame("cpu", +a.slice(4)); $("#dm-root").innerHTML = ""; paint() }
      else if (a === "local") { newGame("local"); $("#dm-root").innerHTML = ""; paint() }
      else if (a === "again") { const m = G.mode, lv = G.lv; newGame(m, lv); $("#dm-root").innerHTML = ""; paint() }
      else if (a === "menu") { if (ON.R) { ON.R.leave(); ON.R = null } G = null; menu() }
      else if (a === "desiste") { if (!G || G.over) return; if (!G.conf) { G.conf = Date.now(); toast("Toque de novo em Desistir para confirmar."); const g = G; setTimeout(() => { g.conf = 0 }, 3500); return } if (G.mode === "online" && !ON.R.host) ON.R.send("act", { d: 1 }); else { desiste(G.me); if (G.mode === "online") pubOnline() } }
      else if (a === "leave") { if (ON.R) ON.R.leave(); ON.R = null; ON.st = null; G = null; menu() }
      else if (a === "undo" && G && G.hist.length && G.mode !== "online") { let h = G.hist.pop(); if (G.mode === "cpu" && h.turn === B && G.hist.length) h = G.hist.pop(); Object.assign(G, { b: h.b, turn: h.turn, quiet: h.quiet, last: h.last, reps: h.reps, over: null, sel: null }); $("#dm-pcs").innerHTML = ""; paint() }
      else if (a === "rematch" && ON.R && ON.R.host) { newGame("online"); G.me = W; const pl = ON.R.players; const other = pl.find(p => p.id !== user.id); ON.st = { colors: { w: other ? other.id : user.id, b: user.id } }; G.me = B; pubOnline() }
    }
  });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='damas']"); if (!f) return; e.preventDefault(); const c = f.querySelector("input").value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) { ON.err = "O código tem 5 letras/números."; menu(); return } joinOnline(c) });
  AR_EXT.damas = { mount, stop() { } };
  window.dmRules = { initial, moves, apply, W, B };   // usado nos testes automáticos
})();
