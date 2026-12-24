/* Jogos Enzola — 2048 dos Hipopótamos (Minigames).
   Deslize (ou use as setas/WASD) para juntar hipopótamos iguais: cada junção evolui o Enzola para a próxima skin,
   do Filhote até o Enzola Presidente (2048) — e dá para continuar até o Colecionador.
   Peças com animação de deslizar, juntar e nascer; desfazer 1 jogada; recorde no ranking entre amigos. */
(function () {
  const LV = [
    [2, "Enzola", "classico"], [4, "Festeiro", "festeiro"], [8, "Chef", "chef"], [16, "DJ", "fone"], [32, "Pirata", "pirata"],
    [64, "Caubói", "cauboi"], [128, "Cavalheiro", "cavalheiro"], [256, "Mago", "mago"], [512, "Super-herói", "heroi"],
    [1024, "Enzola King", "rei"], [2048, "Presidente", "presidente"], [4096, "Ouro", "dourado"], [8192, "Colecionador", "colecionador"]];
  const lvOf = v => LV.find(l => l[0] === v) || LV[LV.length - 1];
  const N = 4;
  let G = null, idn = 1;
  const KEY = () => "g2048:" + (user ? user.id : "x");
  const empty = () => { const out = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!G.cells[y][x]) out.push([x, y]); return out };
  function add() { const e = empty(); if (!e.length) return; const [x, y] = e[Math.floor(Math.random() * e.length)]; G.cells[y][x] = { id: idn++, v: Math.random() < .9 ? 2 : 4, nw: 1 } }
  function fresh() { G = { cells: Array.from({ length: N }, () => Array(N).fill(null)), score: 0, best: hubBest("g2048") || 0, over: false, won: false, keep: false, undo: null, moves: 0 }; add(); add(); save() }
  function save() { try { localStorage.setItem(KEY(), JSON.stringify({ cells: G.cells.map(r => r.map(c => c && { v: c.v })), score: G.score, won: G.won, keep: G.keep, moves: G.moves })) } catch (e) { } }
  function load() {
    try { const o = JSON.parse(localStorage.getItem(KEY()) || "null"); if (o && o.cells) { G = { cells: o.cells.map(r => r.map(c => c && { id: idn++, v: c.v })), score: o.score || 0, best: hubBest("g2048") || 0, over: false, won: !!o.won, keep: !!o.keep, undo: null, moves: o.moves || 0 }; G.over = !canMove(); return } } catch (e) { }
    fresh();
  }
  const snap = () => ({ cells: G.cells.map(r => r.map(c => c && { ...c, nw: 0, mg: 0 })), score: G.score });
  function canMove() { if (empty().length) return true; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = G.cells[y][x].v; if ((x < N - 1 && G.cells[y][x + 1].v === v) || (y < N - 1 && G.cells[y + 1][x].v === v)) return true } return false }
  function move(dir) {
    if (!G || G.over || (G.won && !G.keep)) return;
    const before = snap(); let moved = false, gained = 0;
    const vec = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[dir];
    for (const r of G.cells) for (const c of r) if (c) { c.nw = 0; c.mg = 0; c.gone = null }
    const xs = [...Array(N).keys()], ys = [...Array(N).keys()]; if (vec[0] === 1) xs.reverse(); if (vec[1] === 1) ys.reverse();
    const merged = new Set(); G.ghost = [];
    for (const y of ys) for (const x of xs) {
      const c = G.cells[y][x]; if (!c) continue;
      let nx = x, ny = y;
      while (true) { const tx = nx + vec[0], ty = ny + vec[1]; if (tx < 0 || ty < 0 || tx >= N || ty >= N) break; const t = G.cells[ty][tx]; if (!t) { nx = tx; ny = ty; continue } if (t.v === c.v && !merged.has(t.id)) { nx = tx; ny = ty } break }
      if (nx === x && ny === y) continue;
      const t = G.cells[ny][nx]; G.cells[y][x] = null; moved = true;
      if (t) { G.ghost.push({ id: c.id, v: c.v, x: nx, y: ny }); t.v *= 2; t.mg = 1; merged.add(t.id); gained += t.v; if (t.v === 2048 && !G.won) G.won = true }
      else G.cells[ny][nx] = c;
    }
    if (!moved) { G.bump = dir; paint(); return }
    G.undo = before; G.score += gained; G.moves++; add();
    if (G.score > G.best) G.best = G.score;
    G.over = !canMove();
    if (gained && navigator.vibrate && gained >= 64) try { navigator.vibrate(8) } catch (e) { }
    save(); paint();
    if (G.over) finish();
  }
  function finish() {
    const rec = hubScore("g2048", G.score);
    const top = Math.max(...G.cells.flat().filter(Boolean).map(c => c.v));
    mgEarn("g2048", Math.min(40, Math.floor(G.score / 250)), "g" + Date.now());
    setTimeout(() => overlay(`<h3>${rec ? "🏆 Novo recorde!" : "Fim de jogo"}</h3><p>Você chegou no <b>${esc(lvOf(top)[1])}</b> (${top}) com <b>${G.score}</b> pontos.</p>`, `<button class="btn" data-g48="new">Jogar de novo</button><button class="btn ghost" data-hub-rk="g2048">Ranking</button>`), 450);
  }
  function overlay(html, acts) { const o = $("#g48-ov"); if (!o) return; o.innerHTML = `<div class="ar-card2">${html}<div class="cg-menu-a">${acts}</div></div>`; o.hidden = false }
  function paint() {
    const b = $("#g48-b"); if (!b) return;
    const all = [...G.cells.flatMap((r, y) => r.map((c, x) => c && { ...c, x, y })).filter(Boolean)];
    const seen = new Set();
    for (const c of [...all, ...(G.ghost || [])]) {
      const key = c.id; seen.add(String(key));
      let el = b.querySelector(`[data-t="${key}"]`);
      const L = lvOf(c.v);
      if (!el) { el = document.createElement("div"); el.className = "g48-t"; el.dataset.t = key; b.appendChild(el); if (c.nw) el.classList.add("nw") }
      el.style.setProperty("--x", c.x); el.style.setProperty("--y", c.y);
      el.dataset.v = c.v; el.classList.toggle("mg", !!c.mg); el.classList.toggle("gh", !!(G.ghost || []).includes(c));
      const html = `<img src="loja/a-${L[2]}.webp" alt="" draggable="false"><b>${c.v}</b><small>${esc(L[1])}</small>`;
      if (el.dataset.h !== String(c.v)) { el.innerHTML = html; el.dataset.h = c.v }
      if (c.mg) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop") }
    }
    for (const el of [...b.querySelectorAll(".g48-t")]) if (!seen.has(el.dataset.t)) el.remove();
    setTimeout(() => { for (const g of G.ghost || []) { const el = b.querySelector(`[data-t="${g.id}"]`); if (el) el.remove() } G.ghost = [] }, 140);
    const s = $("#g48-s"), bs = $("#g48-best"); if (s) s.textContent = G.score; if (bs) bs.textContent = Math.max(G.best, G.score);
    const u = $("#g48-undo"); if (u) u.disabled = !G.undo;
    if (G.bump) { b.classList.remove("bump-" + G.bump); void b.offsetWidth; b.classList.add("bump-" + G.bump); G.bump = null }
    const o = $("#g48-ov"); if (o && !G.over && !(G.won && !G.keep)) o.hidden = true;
    if (G.won && !G.keep && o && o.hidden) overlay(`<h3>🎖️ Enzola Presidente!</h3><p>Você chegou no 2048 com <b>${G.score}</b> pontos. Continue para chegar no Hipopótamo de Ouro!</p>`, `<button class="btn" data-g48="keep">Continuar</button><button class="btn ghost" data-g48="new">Novo jogo</button>`);
  }
  function mount(el) {
    load();
    el.innerHTML = `<div class="ar-game g48">${mgHud("2048 dos Hipopótamos", [["Pontos", "g48-s", G.score], ["Recorde", "g48-best", Math.max(G.best, G.score)]], `<button class="iconbtn" id="g48-undo" data-g48="undo" aria-label="Desfazer jogada" title="Desfazer">↶</button><button class="iconbtn" data-g48="new" aria-label="Novo jogo" title="Novo jogo">⟳</button>`)}
      <div class="g48-wrap"><div class="g48-b" id="g48-b" role="application" aria-label="Tabuleiro do 2048. Use as setas para mover." tabindex="0">${Array.from({ length: N * N }, (_, i) => `<i class="g48-c" style="--x:${i % N};--y:${Math.floor(i / N)}"></i>`).join("")}</div><div class="ar-ov mg-ov" id="g48-ov" hidden></div></div>
      <div class="g48-path" role="group" tabindex="0" aria-label="Evolução">${LV.slice(0, 11).map(l => `<span title="${l[0]} · ${esc(l[1])}"><img src="loja/a-${l[2]}.webp" alt="" loading="lazy"><b>${l[0]}</b></span>`).join("<i>›</i>")}</div>
      <p class="muted ar-tip">Deslize o dedo ou use as setas. Junte dois hipopótamos iguais para evoluir. Chegue no <b>Enzola Presidente</b> (2048)!</p></div>`;
    paint(); if (G.over) finish();
    const b = $("#g48-b"); b.focus({ preventScroll: true });
    let sx = 0, sy = 0, on = false;
    b.addEventListener("pointerdown", e => { on = true; sx = e.clientX; sy = e.clientY; try { b.setPointerCapture(e.pointerId) } catch (er) { } });
    b.addEventListener("pointerup", e => { if (!on) return; on = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u")) });
    b.addEventListener("pointercancel", () => on = false);
  }
  document.addEventListener("keydown", e => {
    if (!$("#g48-b") || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return;
    const k = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", a: "l", d: "r", w: "u", s: "d", A: "l", D: "r", W: "u", S: "d" }[e.key];
    if (k) { e.preventDefault(); move(k) }
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-g48]"); if (!b || !$("#g48-b")) return; const a = b.dataset.g48;
    if (a === "new") { if (!G.over && G.moves > 5 && !confirm("Começar um jogo novo? O atual será perdido.")) return; fresh(); $("#g48-b").querySelectorAll(".g48-t").forEach(t => t.remove()); paint() }
    else if (a === "undo" && G.undo) { G.cells = G.undo.cells.map(r => r.map(c => c && { ...c })); G.score = G.undo.score; G.undo = null; G.over = false; G.ghost = []; $("#g48-b").querySelectorAll(".g48-t").forEach(t => t.remove()); save(); paint() }
    else if (a === "keep") { G.keep = true; save(); $("#g48-ov").hidden = true }
  });
  AR_EXT.g2048 = { mount, stop() { } };
})();
