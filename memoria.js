/* Jogos Enzola — Jogo da Memória dos Hipopótamos (aba "Outros jogos")
   Pares de fotos sorteadas do álbum. Vire duas cartas: se forem iguais, ficam abertas. 3 tamanhos. Recorde por tamanho guardado no aparelho. */
const MM = { facil: { pairs: 6, cols: 4, n: "Fácil" }, medio: { pairs: 10, cols: 5, n: "Médio" }, dificil: { pairs: 15, cols: 6, n: "Difícil" }, extremo: { pairs: 21, cols: 7, n: "Extremo" }, insano: { pairs: 28, cols: 8, n: "Insano" } };
let mm = { view: "menu", diff: "facil", cards: [], sel: [], moves: 0, t0: 0, sec: 0, timer: 0, busy: false, done: false, best: false };
const mmBestGet = d => { try { return JSON.parse(localStorage.getItem("mm-best-" + d) || "null") } catch { return null } };
const mmFmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function mmNew() {
  const c = MM[mm.diff], pick = ALBUM.slice().sort(() => Math.random() - .5).slice(0, c.pairs);
  const cards = pick.flatMap(p => [{ id: p.id, img: p.img, name: p.name, open: false, ok: false }, { id: p.id, img: p.img, name: p.name, open: false, ok: false }]).sort(() => Math.random() - .5);
  cards.forEach(x => { const i = new Image(); i.src = x.img });
  clearInterval(mm.timer);
  mm = { ...mm, view: "game", cards, sel: [], moves: 0, t0: 0, sec: 0, busy: false, done: false, best: false };
  mm.timer = setInterval(() => { if (mm.t0 && !mm.done) { mm.sec = Math.floor((Date.now() - mm.t0) / 1000); const t = $("#mm-t"); if (t) t.textContent = mmFmt(mm.sec) } }, 500);
  mmRender();
}
function mmHTML() {
  if (mm.view === "game") {
    const c = MM[mm.diff], pairs = mm.cards.filter(x => x.ok).length / 2, bst = mmBestGet(mm.diff);
    return `<div class="ar-game mm"><div class="ar-hud"><button class="btn ghost sm" data-mm="menu">✕ Sair</button><div class="ar-sc"><span>Tempo</span><b id="mm-t">${mmFmt(mm.sec)}</b></div><div class="ar-sc"><span>Jogadas</span><b id="mm-m">${mm.moves}</b></div><div class="ar-sc"><span>Pares</span><b id="mm-p">${pairs}/${c.pairs}</b></div><button class="btn ghost sm" data-mm="restart">↻ Reiniciar</button></div>
      <div class="mm-board" style="--c:${c.cols};max-width:${Math.round(Math.max(300, (innerHeight - 200) * c.cols / Math.ceil(mm.cards.length / c.cols) * .74))}px;margin-inline:auto;width:100%">${mm.cards.map((x, i) => `<button class="mm-c${x.open || x.ok ? " up" : ""}${x.ok ? " ok" : ""}" data-mm="flip:${i}" aria-label="${x.open || x.ok ? esc(x.name) : "Carta virada para baixo"}"><span class="mm-in"><span class="mm-bk"><img src="jogos/enzola.webp" alt="" draggable="false"></span><span class="mm-fr" style="background-image:url(${esc(x.img)})"></span></span></button>`).join("")}</div>
      <p class="muted ar-tip">${bst ? `Seu recorde no ${c.n}: ${bst.moves} jogadas · ${mmFmt(bst.sec)}` : "Ache todos os pares com o menor número de jogadas."}</p>
      ${mm.done ? `<div class="ar-ov mm-win"><div class="ar-card2"><h3>🎉 Você achou todos!</h3><p>${mm.moves} jogadas em ${mmFmt(mm.sec)}${mm.best ? `<br><b>🏆 Novo recorde!</b>` : ""}</p><div class="acts"><button class="btn" data-mm="restart">Jogar de novo</button><button class="btn ghost" data-mm="menu">Menu</button></div></div></div>` : ""}</div>`;
  }
  return `<div class="cg-menu"><div class="ar-hud"><button class="btn ghost sm" data-ar="back">← Minigames</button><b class="cg-ttl">Jogo da Memória</b></div>
    <p class="muted ar-tip">Vire duas cartas por vez e encontre os pares de hipopótamos do álbum. As fotos mudam a cada partida.</p>
    <div class="cg-diff" role="group" aria-label="Tamanho">${Object.keys(MM).map(d => { const b = mmBestGet(d); return `<button class="chip" aria-pressed="${mm.diff === d}" data-mm="diff:${d}">${MM[d].n}<small> ${MM[d].pairs} pares${b ? " · 🏆" + b.moves : ""}</small></button>` }).join("")}</div>
    <div class="cg-menu-a"><button class="btn" data-mm="start">▶ Jogar</button><button class="btn ghost" data-ar-how="memory">❓ Como jogar</button></div></div>`;
}
function mmRender() { const r = $("#mm-root"); if (r) r.innerHTML = mmHTML() }
function mmMount() { clearInterval(mm.timer); mm.view = "menu"; mmRender() }
function mmFlip(i) {
  const x = mm.cards[i]; if (!x || mm.busy || x.open || x.ok || mm.done) return;
  if (!mm.t0) mm.t0 = Date.now();
  x.open = true; mm.sel.push(i);
  if (mm.sel.length === 2) {
    mm.moves++; const [a, b] = mm.sel.map(k => mm.cards[k]);
    if (a.id === b.id) { a.ok = b.ok = true; a.open = b.open = false; mm.sel = []; if (mm.cards.every(c => c.ok)) mmWin() }
    else { mm.busy = true; setTimeout(() => { a.open = b.open = false; mm.sel = []; mm.busy = false; mmRender() }, 850) }
  }
  mmRender();
}
function mmWin() {
  if (window.sePlay) sePlay("memory"); mm.done = true; mm.sec = Math.max(1, Math.floor((Date.now() - mm.t0) / 1000)); clearInterval(mm.timer);
  const b = mmBestGet(mm.diff);
  if (!b || mm.moves < b.moves || (mm.moves === b.moves && mm.sec < b.sec)) { mm.best = true; try { localStorage.setItem("mm-best-" + mm.diff, JSON.stringify({ moves: mm.moves, sec: mm.sec })) } catch { } }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-mm]"); if (!b || !$("#mm-root") || !$("#mm-root").contains(b)) return;
  const [a, v] = b.dataset.mm.split(":");
  if (a === "diff") { mm.diff = v; mmRender() } else if (a === "start" || a === "restart") mmNew()
  else if (a === "menu") { clearInterval(mm.timer); mm.view = "menu"; mmRender() }
  else if (a === "flip") mmFlip(+v);
});
