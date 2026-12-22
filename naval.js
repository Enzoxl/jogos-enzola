/* Jogos Enzola — Batalha Naval (Minigames): contra o computador ou online com um amigo.
   Tabuleiro 10×10, frota de 5 navios (5, 4, 3, 3 e 2 casas). Posicione no sorteio ou à mão (toque no navio da lista,
   gire e toque no mar). Acertou, joga de novo; errou, passa a vez. Quem afundar a frota inteira primeiro vence.
   Online: cada um guarda a própria frota; o tiro vai pela sala e o dono do mar responde água/acerto/afundou. */
(function () {
  const N = 10, FLEET = [["Porta-aviões", 5], ["Encouraçado", 4], ["Cruzador", 3], ["Submarino", 3], ["Destróier", 2]];
  const COLS = "ABCDEFGHIJ";
  let V = null;
  const empty = () => Array.from({ length: N }, () => Array(N).fill(0));
  function cellsOf(x, y, len, h) { const out = []; for (let i = 0; i < len; i++) out.push(h ? [x + i, y] : [x, y + i]); return out }
  function fits(ships, x, y, len, h, skip) {
    const cs = cellsOf(x, y, len, h); if (cs.some(([a, b]) => a < 0 || b < 0 || a >= N || b >= N)) return false;
    // navios não encostam nem na diagonal
    return !ships.some((s, i) => i !== skip && s.cells.some(([a, b]) => cs.some(([c, d]) => Math.abs(a - c) <= 1 && Math.abs(b - d) <= 1)));
  }
  function randomFleet() {
    for (let t = 0; t < 200; t++) { const ships = []; let ok = true; for (const [name, len] of FLEET) { let placed = false; for (let k = 0; k < 300 && !placed; k++) { const h = Math.random() < .5, x = Math.floor(Math.random() * N), y = Math.floor(Math.random() * N); if (fits(ships, x, y, len, h)) { ships.push({ name, len, h, cells: cellsOf(x, y, len, h), hits: 0 }); placed = true } } if (!placed) { ok = false; break } } if (ok) return ships }
  }
  const shipAt = (ships, x, y) => ships.find(s => s.cells.some(([a, b]) => a === x && b === y));
  /* ---------- computador: caça (padrão xadrez) e alvo (segue a linha depois de acertar) ---------- */
  function cpuShot(shots) {
    const free = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !shots[y][x];
    const hits = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (shots[y][x] === 2) hits.push([x, y]);
    if (hits.length) {
      // tenta continuar uma linha de acertos
      for (const [x, y] of hits) for (const [dx, dy] of [[1, 0], [0, 1]]) if (hits.some(([a, b]) => a === x + dx && b === y + dy)) {
        let a = x, b = y; while (shots[b] && shots[b][a] === 2) { a += dx; b += dy } if (free(a, b)) return [a, b];
        a = x; b = y; while (shots[b] && shots[b][a] === 2) { a -= dx; b -= dy } if (free(a, b)) return [a, b];
      }
      for (const [x, y] of hits) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (free(x + dx, y + dy)) return [x + dx, y + dy];
    }
    const cand = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!shots[y][x] && (x + y) % 2 === 0) cand.push([x, y]);
    const all = cand.length ? cand : (() => { const a = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!shots[y][x]) a.push([x, y]); return a })();
    return all[Math.floor(Math.random() * all.length)];
  }
  /* tiros: 0 nada · 1 água · 2 acerto · 3 afundado */
  function fire(ships, shots, x, y) {
    const s = shipAt(ships, x, y);
    if (!s) { shots[y][x] = 1; return { hit: false } }
    shots[y][x] = 2; s.hits++;
    if (s.hits >= s.len) { for (const [a, b] of s.cells) shots[b][a] = 3; return { hit: true, sunk: { name: s.name, cells: s.cells }, lost: ships.every(t => t.hits >= t.len) } }
    return { hit: true };
  }
  function newV(mode) { V = { mode, phase: "place", mine: randomFleet(), myShots: empty(), theirShots: empty(), enemy: mode === "cpu" ? randomFleet() : null, turn: "me", sel: null, horiz: true, sunkMine: [], sunkTheirs: [], ready: false, oppReady: false, msg: "", R: V && V.R, over: null } }
  const ON = { R: null, err: "" };
  /* ---------- jogo ---------- */
  function shoot(x, y) {
    if (!V || V.phase !== "battle" || V.turn !== "me" || V.myShots[y][x]) return;
    if (V.mode === "cpu") { const r = fire(V.enemy, V.myShots, x, y); afterMyShot(x, y, r) }
    else { V.turn = "wait"; ON.R.send("ev", { k: "shot", x, y }); paint() }
  }
  function afterMyShot(x, y, r) {
    if (r.sunk) { V.sunkTheirs.push(r.sunk.name); for (const [a, b] of r.sunk.cells) V.myShots[b][a] = 3; V.msg = `💥 Você afundou o ${r.sunk.name}!`; if (navigator.vibrate) try { navigator.vibrate([15, 30, 15]) } catch (e) { } }
    else V.msg = r.hit ? "🎯 Acertou! Jogue de novo." : "💧 Água.";
    if (!r.sunk && r.hit) V.myShots[y][x] = 2; else if (!r.hit) V.myShots[y][x] = 1;
    if (r.lost) return end(true);
    V.turn = r.hit ? "me" : "them"; paint();
    if (V.mode === "cpu" && V.turn === "them") setTimeout(cpuTurn, 700);
  }
  function cpuTurn() {
    if (!V || V.phase !== "battle" || V.turn !== "them") return;
    const [x, y] = cpuShot(V.theirShots), r = fire(V.mine, V.theirShots, x, y);
    V.last = [x, y]; V.msg = r.sunk ? `😱 Afundaram seu ${r.sunk.name}!` : r.hit ? "Acertaram um navio seu!" : `O computador errou (${COLS[x]}${y + 1}).`;
    if (r.sunk) V.sunkMine.push(r.sunk.name);
    if (r.lost) return end(false);
    V.turn = r.hit ? "them" : "me"; paint();
    if (V.turn === "them") setTimeout(cpuTurn, 750);
  }
  function end(won) { if (window.sePlay) sePlay("naval"); V.phase = "end"; V.over = won ? "me" : "them"; paint(); if (won) mgEarn("naval", V.mode === "cpu" ? 12 : 18, "naval:" + Date.now()) }
  /* ---------- online ---------- */
  function online(code) {
    if (ON.R) ON.R.leave(); ON.err = "";
    const R = ON.R = mgRoom("naval", code || MG_CODE(), {
      max: 2,
      onPlayers: pl => { if (!V || V.mode !== "online") newV("online"); V.R = R; if (V.ready) R.send("ev", { k: "ready" }); paint() },
      onEv: (p, from) => {
        if (!V) return;
        if (p.k === "ready") { const was = V.oppReady; V.oppReady = true; if (V.ready && !was) R.send("ev", { k: "ready" }); startIfBoth() }
        else if (p.k === "shot" && V.phase === "battle") { const r = fire(V.mine, V.theirShots, p.x, p.y); V.last = [p.x, p.y]; if (r.sunk) V.sunkMine.push(r.sunk.name); R.send("ev", { k: "res", x: p.x, y: p.y, ...r }); V.msg = r.sunk ? `😱 Afundaram seu ${r.sunk.name}!` : r.hit ? "Acertaram um navio seu!" : "O amigo errou."; if (r.lost) return end(false); V.turn = r.hit ? "them" : "me"; paint() }
        else if (p.k === "res" && V.phase === "battle") afterMyShot(p.x, p.y, p)
        else if (p.k === "again") { newV("online"); V.R = R; paint() }
      },
      onError: () => { ON.R = null; V = null; ON.err = "Não consegui entrar na sala. Confira o código ou tente de novo."; paint() },
      onFull: () => { R.leave(); ON.R = null; V = null; ON.err = "Essa sala já tem 2 jogadores."; paint() },
    });
    newV("online"); V.R = R; paint();
  }
  function startIfBoth() { if (!V || !V.ready || !V.oppReady || V.phase !== "place") return paint(); V.phase = "battle"; V.turn = ON.R.host ? "me" : "them"; V.msg = V.turn === "me" ? "Você começa! Atire no mar do adversário." : "O amigo começa."; paint() }
  /* ---------- tela ---------- */
  function grid(kind) {
    const mine = kind === "mine", sh = mine ? V.theirShots : V.myShots, place = V.phase === "place" && mine;
    let h = `<div class="nv-g ${kind}${!mine && V.phase === "battle" && V.turn === "me" ? " aim" : ""}" role="grid" aria-label="${mine ? "Seu mar" : "Mar do adversário"}"><i class="nv-h"></i>${[...COLS].map(c => `<i class="nv-h">${c}</i>`).join("")}`;
    for (let y = 0; y < N; y++) {
      h += `<i class="nv-h">${y + 1}</i>`;
      for (let x = 0; x < N; x++) {
        const s = sh[y][x], ship = mine && shipAt(V.mine, x, y), si = ship ? V.mine.indexOf(ship) : -1;
        const cls = ["nv-c", ship ? "ship" : "", ship && si === V.sel ? "sel" : "", s === 1 ? "miss" : s === 2 ? "hit" : s === 3 ? "sunk" : "", V.last && mine && V.last[0] === x && V.last[1] === y ? "last" : ""].join(" ");
        h += `<button class="${cls}" ${place ? `data-nv-p="${x},${y}"` : !mine ? `data-nv-s="${x},${y}"` : "tabindex=-1"} aria-label="${COLS[x]}${y + 1}">${s === 1 ? "•" : s >= 2 ? "✹" : ""}</button>`;
      }
    }
    return h + "</div>";
  }
  function paint() {
    const root = $("#nv-root"); if (!root) return;
    if (!V) { root.innerHTML = `<div class="ar-game nv-menu">${mgHud("🚢 Batalha Naval")}<div class="panel dg-box"><h3>Afunde a frota inimiga</h3><p class="muted">5 navios cada um. Acertou, joga de novo!</p><div class="acts"><button class="btn" data-nv="cpu">🤖 Jogar contra o computador</button></div></div>${mgLobbyHTML({ game: "naval", title: "🌐 Online com um amigo", text: "Cada um posiciona a frota no seu aparelho e vocês atiram em turnos.", err: ON.err })}</div>`; return }
    const head = V.mode === "online" && ON.R ? mgRoomBar(ON.R, "Batalha Naval", 'data-nv="leave"') : mgHud("🚢 Batalha Naval", [], `<button class="iconbtn" data-nv="menu" aria-label="Menu">☰</button>`);
    const left = FLEET.length - V.sunkTheirs.length, mineLeft = FLEET.length - V.sunkMine.length;
    if (V.phase === "place") {
      root.innerHTML = `<div class="ar-game nv">${head}<div class="nv-place"><div><h3>Posicione sua frota</h3><p class="muted">Toque num navio da lista (ou no mar) para escolher; depois toque onde quer colocá-lo. “Girar” troca entre deitado e em pé.</p>
        <div class="nv-ships">${V.mine.map((s, i) => `<button class="nv-sh${V.sel === i ? " on" : ""}" data-nv-sel="${i}"><span>${"▮".repeat(s.len)}</span>${esc(s.name)}</button>`).join("")}</div>
        <div class="acts"><button class="btn ghost" data-nv="rot">↻ Girar (${V.horiz ? "deitado" : "em pé"})</button><button class="btn ghost" data-nv="rnd">🎲 Sortear</button><button class="btn" data-nv="ready"${V.ready ? " disabled" : ""}>${V.ready ? "Pronto! Esperando…" : "Estou pronto"}</button></div>
        ${V.mode === "online" ? `<p class="muted">${!ON.R || ON.R.players.length < 2 ? "Esperando o amigo entrar na sala…" : V.oppReady ? "O amigo já está pronto!" : "O amigo ainda está posicionando."}</p>` : ""}</div>${grid("mine")}</div></div>`;
      return;
    }
    const status = V.phase === "end" ? (V.over === "me" ? "🏆 Você afundou a frota inteira!" : "😵 Sua frota afundou") : V.turn === "me" ? "Sua vez: atire no mar do adversário" : V.turn === "wait" ? "Atirando…" : "Vez do adversário…";
    root.innerHTML = `<div class="ar-game nv">${head}<div class="nv-st${V.turn === "me" && V.phase === "battle" ? " on" : ""}"><b>${status}</b><small>${esc(V.msg || "")}</small></div>
      <div class="nv-boards"><div><h4>🎯 Mar do adversário <small>${left} navio${left === 1 ? "" : "s"} restando</small></h4>${grid("theirs")}</div><div><h4>🛟 Seu mar <small>${mineLeft} de ${FLEET.length} navios</small></h4>${grid("mine")}</div></div>
      ${V.phase === "end" ? `<div class="cg-menu-a">${V.mode === "cpu" ? `<button class="btn" data-nv="cpu">Jogar de novo</button>` : `<button class="btn" data-nv="again">Revanche</button>`}<button class="btn ghost" data-nv="menu">Menu</button></div>` : ""}</div>`;
  }
  function mount(el) {
    el.innerHTML = `<div id="nv-root"></div>`;
    if (window.mgPending && window.mgPending.game === "naval") { const c = window.mgPending.code; window.mgPending = null; online(c); return }
    paint();
  }
  document.addEventListener("click", e => {
    if (!$("#nv-root")) return; let b;
    if ((b = e.target.closest("[data-nv-s]"))) { const [x, y] = b.dataset.nvS.split(",").map(Number); shoot(x, y); return }
    if ((b = e.target.closest("[data-nv-sel]"))) { V.sel = +b.dataset.nvSel; V.horiz = V.mine[V.sel].h; paint(); return }
    if ((b = e.target.closest("[data-nv-p]"))) {
      if (V.ready) return; const [x, y] = b.dataset.nvP.split(",").map(Number), at = shipAt(V.mine, x, y);
      if (V.sel == null || (at && V.mine.indexOf(at) !== V.sel)) { if (at) { V.sel = V.mine.indexOf(at); V.horiz = at.h } paint(); return }
      const s = V.mine[V.sel]; if (fits(V.mine, x, y, s.len, V.horiz, V.sel)) { s.cells = cellsOf(x, y, s.len, V.horiz); s.h = V.horiz; V.sel = null } else toast("Não cabe aí (navios não podem encostar)."); paint(); return
    }
    if ((b = e.target.closest("[data-mg-create='naval']"))) { online(); return }
    if ((b = e.target.closest("[data-nv]"))) {
      const a = b.dataset.nv;
      if (a === "cpu") { newV("cpu"); paint() }
      else if (a === "rot") { V.horiz = !V.horiz; if (V.sel != null) { const s = V.mine[V.sel], [x, y] = s.cells[0]; if (fits(V.mine, x, y, s.len, V.horiz, V.sel)) { s.cells = cellsOf(x, y, s.len, V.horiz); s.h = V.horiz } } paint() }
      else if (a === "rnd") { if (!V.ready) { V.mine = randomFleet(); V.sel = null; paint() } }
      else if (a === "ready") { V.ready = true; if (V.mode === "cpu") { V.phase = "battle"; V.turn = "me"; V.msg = "Você começa! Atire no mar do computador." } else { ON.R.send("ev", { k: "ready" }); startIfBoth() } paint() }
      else if (a === "again" && ON.R) { ON.R.send("ev", { k: "again" }); newV("online"); V.R = ON.R; paint() }
      else if (a === "menu" || a === "leave") { if (ON.R) ON.R.leave(); ON.R = null; V = null; paint() }
    }
  });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='naval']"); if (!f) return; e.preventDefault(); const c = f.querySelector("input").value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) { ON.err = "O código tem 5 letras/números."; paint(); return } online(c) });
  AR_EXT.naval = { mount, stop() { } };
})();
