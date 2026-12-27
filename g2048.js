/* Jogos Enzola — 2048 dos Hipopótamos (Minigames).
   Deslize (ou use as setas/WASD) para juntar hipopótamos iguais: cada junção evolui o Enzola para a próxima skin,
   do Enzola até o Presidente (2048) — e dá para continuar até o Colecionador.
   Chegar em peças grandes dá poderes: marreta (tira uma peça) e troca (inverte duas). O jogo normal fica salvo no aparelho.
   Missões, medalhas, desafio do dia e quadro final vêm do arcade-base.js. */
(function () {
  const LV = [
    [2, "Enzola", "classico"], [4, "Festeiro", "festeiro"], [8, "Chef", "chef"], [16, "DJ", "fone"], [32, "Pirata", "pirata"],
    [64, "Caubói", "cauboi"], [128, "Cavalheiro", "cavalheiro"], [256, "Mago", "mago"], [512, "Super-herói", "heroi"],
    [1024, "Enzola King", "rei"], [2048, "Presidente", "presidente"], [4096, "Ouro", "dourado"], [8192, "Colecionador", "colecionador"]];
  const lvOf = v => LV.find(l => l[0] === v) || LV[LV.length - 1], N = 4, num = n => Number(n || 0).toLocaleString("pt-BR");
  /* poderes ganhos na primeira vez que a peça aparece na partida: [marretas, trocas] */
  const GANHA = { 128: [1, 0], 256: [0, 1], 512: [1, 0], 1024: [1, 1], 2048: [1, 1], 4096: [1, 1] };
  const POD = { m: ["Marreta", `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.6 10.4L4.4 19.6" stroke="#d99a5b" stroke-width="3.4" stroke-linecap="round"/><rect x="9.6" y="3" width="11.4" height="7.4" rx="1.8" transform="rotate(45 15.3 6.7)" fill="#cbd5e1"/></svg>`, "Toque na peça que quer tirar."], t: ["Troca", `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/></svg>`, "Toque em duas peças para trocar de lugar."] };
  let G = null, idn = 1, rnd = Math.random, mira = null, sel = null, tO = 0;
  const KEY = () => "g2048:" + (user ? user.id : "x"), best = () => hubBest("g2048") || 0;
  const pecas = () => G.cells.flat().filter(Boolean), maior = () => Math.max(2, ...pecas().map(c => c.v)), poderes = () => G.pod.m + G.pod.t;
  const empty = () => { const out = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!G.cells[y][x]) out.push([x, y]); return out };
  function add() { const e = empty(); if (!e.length) return; const [x, y] = e[Math.floor(rnd() * e.length)]; G.cells[y][x] = { id: idn++, v: rnd() < .9 ? 2 : 4, nw: 1 } }
  const novo = o => ({ cells: Array.from({ length: N }, () => Array(N).fill(null)), score: 0, over: false, won: false, keep: false, undo: null, moves: 0, pod: { m: 0, t: 0 }, top: 4, par: 0, ud: false, pw: false, fim: false, ghost: [], ...o });
  function fresh() { AK.start("g2048"); rnd = AK.rnd(); G = novo(); mira = sel = null; add(); add(); save() }
  function save() { if (AK.dia) return; try { localStorage.setItem(KEY(), JSON.stringify({ cells: G.cells.map(r => r.map(c => c && { v: c.v })), score: G.score, won: G.won, keep: G.keep, moves: G.moves, pod: G.pod, top: G.top, par: G.par, ud: G.ud, pw: G.pw })) } catch (e) { } }
  const limpa = () => { if (AK.dia) return; try { localStorage.removeItem(KEY()) } catch (e) { } };
  function load() {
    if (!AK.dia) try {
      const o = JSON.parse(localStorage.getItem(KEY()) || "null");
      if (o && o.cells) {
        // jogo salvo antes desta versão não dizia se desfez jogada: não conta para as missões "sem desfazer"
        G = novo({ cells: o.cells.map(r => r.map(c => c && { id: idn++, v: c.v })), score: o.score || 0, won: !!o.won, keep: !!o.keep, moves: o.moves || 0, pod: o.pod || { m: 0, t: 0 }, par: o.par || 0, ud: o.ud !== false, pw: o.pw !== false }); G.top = o.top || maior();
        if (canMove() || poderes()) { AK.start("g2048"); rnd = AK.rnd(); mira = sel = null; conta(); return }   // parado sem jogada: já tinha sido encerrado e pago
      }
    } catch (e) { }
    fresh();
  }
  const conta = () => { AK.max("pc", G.top); AK.max("par", G.par); AK.max("pts", G.score); if (!G.ud) { AK.max("semdes", G.top); if (!G.pw) AK.max("puro", G.top) } };
  const snap = () => ({ cells: G.cells.map(r => r.map(c => c && { ...c, nw: 0, mg: 0 })), score: G.score, pod: { ...G.pod }, top: G.top });
  function canMove() { if (empty().length) return true; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = G.cells[y][x].v; if ((x < N - 1 && G.cells[y][x + 1].v === v) || (y < N - 1 && G.cells[y + 1][x].v === v)) return true } return false }
  const parado = () => !G || G.over || G.fim || (G.won && !G.keep) || !$("#g48-ov").hidden;
  function move(dir) {
    if (parado()) return; if (mira) { mira = sel = null; barra() }
    const before = snap(); let moved = false, gained = 0, n = 0;
    const vec = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[dir];
    for (const c of pecas()) { c.nw = 0; c.mg = 0 }
    const xs = [...Array(N).keys()], ys = [...Array(N).keys()]; if (vec[0] === 1) xs.reverse(); if (vec[1] === 1) ys.reverse();
    const merged = new Set(), novas = []; G.ghost = [];
    for (const y of ys) for (const x of xs) {
      const c = G.cells[y][x]; if (!c) continue;
      let nx = x, ny = y;
      while (true) { const tx = nx + vec[0], ty = ny + vec[1]; if (tx < 0 || ty < 0 || tx >= N || ty >= N) break; const t = G.cells[ty][tx]; if (!t) { nx = tx; ny = ty; continue } if (t.v === c.v && !merged.has(t.id)) { nx = tx; ny = ty } break }
      if (nx === x && ny === y) continue;
      const t = G.cells[ny][nx]; G.cells[y][x] = null; moved = true;
      if (t) { G.ghost.push({ id: c.id, v: c.v, x: nx, y: ny }); t.v *= 2; t.mg = 1; merged.add(t.id); gained += t.v; n++; if (t.v > G.top) { G.top = t.v; novas.push(t.v) } }
      else G.cells[ny][nx] = c;
    }
    if (!moved) { G.bump = dir; paint(); return }
    G.undo = before; G.score += gained; G.moves++; add();
    if (n) { if (!G.refaz) AK.add("jun", n); G.par = Math.max(G.par, n); AK.snd("junta", Math.min(10, Math.log2(gained / n))); if (gained >= 64) AK.vib(8); solta(`+${num(gained)}${n > 2 ? ` · ${n} de uma vez!` : ""}`, n > 2) } else AK.snd("vira");
    G.refaz = 0; for (const v of novas) chegou(v);
    conta(); if (G.top >= 2048 && !G.won) G.won = true; save(); paint(); confere();
  }
  function chegou(v) {
    if (v < 32) return; const p = GANHA[v]; if (p) { G.pod.m += p[0]; G.pod.t += p[1] } AK.snd(p ? "poder" : "mundo");
    AK.aviso(`<img class="g48-av" src="loja/a-${lvOf(v)[2]}.webp" alt=""><div><small>Nova evolução</small><b>${esc(lvOf(v)[1])}${p ? ` · +1 ${p[0] ? "marreta" : ""}${p[0] && p[1] ? " e troca" : p[1] ? "troca" : ""}` : ""}</b></div>`);
    if (v >= 256 && typeof confetti === "function") confetti();
  }
  function confere() {
    if (canMove()) return; if (poderes()) { if (!G.dica) { G.dica = 1; toast("Sem jogadas. Use a marreta ou a troca para continuar.") } return }
    G.over = true; fecha();
  }
  function solta(t, big) { const w = $("#g48-pop"); if (!w) return; const d = document.createElement("span"); d.textContent = t; if (big) d.className = "big"; w.appendChild(d); setTimeout(() => d.remove(), 900) }
  /* fim: conta recorde, medalha e moedas uma vez só, e o jogo salvo sai do aparelho */
  function fecha(cedo) {
    if (G.fim) return; G.fim = G.over = true; limpa(); mira = sel = null; barra();
    const r = AK.end("g2048", G.score, { src: "g2048", coins: Math.min(40, Math.floor(G.score / 250)) }), g = G; clearTimeout(tO);
    tO = setTimeout(() => { if (G === g) abre(AK.over(r, { t: cedo ? "Jogo encerrado" : "Sem mais jogadas", sub: `chegou no ${lvOf(G.top)[1]}`, again: `data-g48="again"` })) }, cedo ? 0 : 650);
  }
  function abre(h) { const o = $("#g48-ov"); if (!o) return; o.innerHTML = h; o.hidden = false }
  const cartao = (t, p, a) => `<div class="ak-over"><h3>${t}</h3><p>${p}</p><div class="cg-menu-a">${a}</div></div>`;
  function usa(k) {   // liga ou desliga a mira de um poder
    if (!G || G.fim || (G.won && !G.keep) || !G.pod[k]) return; mira = mira === k ? null : k; sel = null; barra(); paint();
  }
  function toca(x, y) {
    const c = G.cells[y][x]; if (!mira || !c) return;
    if (mira === "m") { if (pecas().length < 2) return; G.undo = null; G.cells[y][x] = null; const el = $("#g48-b").querySelector(`[data-t="${c.id}"]`); if (el) { el.dataset.t = "x"; el.classList.add("bye"); setTimeout(() => el.remove(), 240) } AK.snd("bate") }
    else { if (!sel) { sel = [x, y]; return paint() } if (sel[0] === x && sel[1] === y) { sel = null; return paint() } G.undo = null; const a = G.cells[sel[1]][sel[0]]; G.cells[sel[1]][sel[0]] = c; G.cells[y][x] = a; AK.snd("gelo") }
    G.pod[mira]--; G.pw = true; mira = sel = null; G.dica = 0; for (const q of pecas()) q.nw = q.mg = 0; AK.vib(15); AK.add("pod"); save(); barra(); paint(); confere();
  }
  function barra() {
    const p = $("#g48-pw"); if (!p) return;
    p.innerHTML = `${["m", "t"].map(k => `<button class="g48-p" data-g48="p${k}" aria-pressed="${mira === k}" ${G.pod[k] && !G.fim ? "" : "disabled"}>${POD[k][1]}<span>${POD[k][0]}</span><b>${G.pod[k]}</b></button>`).join("")}<button class="g48-p" data-g48="undo" ${G.undo && !AK.dia && !G.fim ? "" : "disabled"} title="${AK.dia ? "Não vale no desafio do dia" : "Volta uma jogada"}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12"/></svg><span>Desfazer</span></button>`;
    const d = $("#g48-dica"); if (d) d.textContent = mira ? POD[mira][2] : "Junte dois iguais para evoluir. Chegue no Presidente (2048)!"; $("#g48-b").classList.toggle("mira", !!mira);
  }
  function paint() {
    const b = $("#g48-b"); if (!b) return;
    const all = G.cells.flatMap((r, y) => r.map((c, x) => c && { ...c, x, y })).filter(Boolean), seen = new Set();
    for (const c of [...all, ...G.ghost]) {
      const key = String(c.id); seen.add(key); let el = b.querySelector(`[data-t="${key}"]`); const L = lvOf(c.v), gh = G.ghost.includes(c);
      if (!el) { el = document.createElement("div"); el.className = "g48-t"; el.dataset.t = key; el.innerHTML = "<div></div>"; b.appendChild(el); if (c.nw) el.classList.add("nw") }
      el.style.setProperty("--x", c.x); el.style.setProperty("--y", c.y); el.classList.toggle("gh", gh); el.classList.toggle("sel", !!sel && sel[0] === c.x && sel[1] === c.y);
      if (el.dataset.v !== String(c.v)) { el.dataset.v = c.v; el.firstChild.innerHTML = `<img src="loja/a-${L[2]}.webp" alt="" draggable="false"><b>${c.v}</b><small>${esc(L[1])}</small>` }
      if (c.mg) { el.classList.remove("pop", "nw"); void el.offsetWidth; el.classList.add("pop") }
    }
    for (const el of [...b.querySelectorAll(".g48-t")]) if (!seen.has(el.dataset.t) && el.dataset.t !== "x") el.remove();
    const gs = G.ghost; if (gs.length) setTimeout(() => { for (const g of gs) { const el = b.querySelector(`[data-t="${g.id}"]`); if (el) el.remove() } if (G && G.ghost === gs) G.ghost = [] }, 130);
    b.classList.toggle("luxo", AK.completo("g2048"));
    const s = $("#g48-s"), bs = $("#g48-best"); if (s) s.textContent = num(G.score); if (bs) bs.textContent = num(Math.max(best(), G.score)); barra();
    document.querySelectorAll(".g48-path span").forEach(e => e.classList.toggle("on", +e.dataset.v <= G.top));
    if (G.bump) { b.classList.remove("bump-l", "bump-r", "bump-u", "bump-d"); void b.offsetWidth; b.classList.add("bump-" + G.bump); G.bump = null }
    if (G.won && !G.keep) abre(cartao("Enzola Presidente!", `Você chegou no 2048 com <b>${num(G.score)}</b> pontos. Continue: o Hipopótamo de Ouro é o próximo.`, `<button class="btn" data-g48="keep">Continuar</button><button class="btn ghost" data-g48="encerra">Encerrar</button>`));
  }
  function limpaTela() { const b = $("#g48-b"); clearTimeout(tO); if (b) b.querySelectorAll(".g48-t").forEach(t => t.remove()); $("#g48-ov").hidden = true }
  function mount(el) {
    load();
    el.innerHTML = `<div class="ar-game g48">${mgHud("2048 dos Hipopótamos", [["Pontos", "g48-s", 0], ["Recorde", "g48-best", 0]], `<button class="iconbtn" data-g48="new" aria-label="Novo jogo" title="Novo jogo">⟳</button>`)}
      <div class="ar-stage g48-wrap"><div class="g48-b" id="g48-b" role="application" aria-label="Tabuleiro do 2048. Use as setas para mover." tabindex="0">${Array.from({ length: N * N }, (_, i) => `<i class="g48-c" style="--x:${i % N};--y:${Math.floor(i / N)}"></i>`).join("")}</div><div class="g48-pop" id="g48-pop" aria-hidden="true"></div><div class="ar-ov mg-ov" id="g48-ov" hidden></div></div>
      <div class="g48-pw" id="g48-pw"></div><p class="muted ar-tip" id="g48-dica" aria-live="polite"></p>
      <div class="g48-path" role="group" tabindex="0" aria-label="Evolução">${LV.slice(0, 11).map(l => `<span data-v="${l[0]}" title="${l[0]} · ${esc(l[1])}"><img src="loja/a-${l[2]}.webp" alt="" loading="lazy"><b>${l[0]}</b></span>`).join("<i>›</i>")}</div>${AK.strip("g2048")}</div>`;
    paint(); AK.carrega();
    const b = $("#g48-b"); b.focus({ preventScroll: true });
    let sx = 0, sy = 0, on = false;
    b.addEventListener("pointerdown", e => { on = true; sx = e.clientX; sy = e.clientY; try { b.setPointerCapture(e.pointerId) } catch (er) { } });
    b.addEventListener("pointermove", e => { if (!on) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return; on = false; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u")) });   // responde durante o gesto, sem esperar soltar
    b.addEventListener("pointerup", e => { if (!on) return; on = false; if (!mira) return; const r = b.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); if (x >= 0 && y >= 0 && x < N && y < N) toca(x, y) });
    b.addEventListener("pointercancel", () => on = false);
  }
  document.addEventListener("keydown", e => {
    if (!$("#g48-b") || !G || $("#modal").innerHTML || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return;
    const k = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", a: "l", d: "r", w: "u", s: "d", A: "l", D: "r", W: "u", S: "d" }[e.key];
    if (k) { e.preventDefault(); move(k) } else if (e.key === "Escape" && mira) { e.stopImmediatePropagation(); mira = sel = null; barra(); paint() }
  }, true);
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-g48]"); if (!b || !$("#g48-b") || !G) return; const a = b.dataset.g48;
    if (a === "again" || (a === "new" && (G.fim || G.moves < 6))) { limpaTela(); fresh(); paint() }
    else if (a === "new") { if ($("#g48-ov").hidden) abre(cartao("Encerrar este jogo?", `Seus <b>${num(G.score)}</b> pontos contam para o recorde e para a medalha.`, `<button class="btn" data-g48="encerra">Encerrar</button><button class="btn ghost" data-g48="volta">Continuar jogando</button>`)) }
    else if (a === "volta") $("#g48-ov").hidden = true;
    else if (a === "encerra") { G.keep = true; fecha(true) }
    else if (a === "keep") { G.keep = true; save(); $("#g48-ov").hidden = true }
    else if (a === "pm" || a === "pt") usa(a[1]);
    else if (a === "undo" && G.undo && !G.fim) { const u = G.undo; G.cells = u.cells.map(r => r.map(c => c && { ...c })); G.score = u.score; G.pod = { ...u.pod }; G.top = u.top; G.undo = null; G.ud = true; G.refaz = 1; G.dica = 0; G.ghost = []; mira = sel = null; if (G.top < 2048) G.won = false; $("#g48-b").querySelectorAll(".g48-t").forEach(t => t.remove()); save(); paint() }
    if (!G.fim && !/^p/.test(a)) $("#g48-b").focus({ preventScroll: true });
  });
  AR_EXT.g2048 = { mount, stop() { clearTimeout(tO); AK.sair(); G = null; mira = sel = null }, get dbg() { return G }, move, paint };
})();
