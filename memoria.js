/* Jogos Enzola — Jogo da Memória dos Hipopótamos (Minigames).
   Vire duas cartas: iguais ficam abertas. Três jeitos de jogar: Clássico (5 tamanhos, vale recorde), Contra o relógio e Dois jogadores.
   Baralho de fotos do álbum ou de fantasias da loja. Par dourado vale o dobro; o par do olho mostra o resto por um instante.
   As cartas são criadas uma vez e só mudam de classe, para a virada ficar fluida. Missões, medalhas e quadro final: arcade-base.js. */
(function () {
  const TAM = { facil: { n: "Fácil", p: 6, x: 1, c: 2 }, medio: { n: "Médio", p: 10, x: 1.15, c: 4 }, dificil: { n: "Difícil", p: 15, x: 1.3, c: 7 }, extremo: { n: "Extremo", p: 21, x: 1.5, c: 10 }, insano: { n: "Insano", p: 28, x: 1.7, c: 14 } };
  const MODO = { classico: ["Clássico", "Ache todos os pares. Vale recorde e medalha."], relogio: ["Contra o relógio", "Comece com 40 segundos. Cada par dá mais 4."], dupla: ["Dois jogadores", "No mesmo aparelho. Quem acerta joga de novo."] };
  const BAR = { fotos: "Fotos do álbum", skins: "Fantasias" }, RT = 40, num = n => Number(n || 0).toLocaleString("pt-BR"), tempo = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const cfg = () => ({ modo: "classico", tam: "facil", bar: "fotos", ...(lsGet("mm-cfg") || {}) }), poe = o => lsSet("mm-cfg", { ...cfg(), ...o });
  const recK = d => "mm-best-" + d, rec = d => { try { return JSON.parse(localStorage.getItem(recK(d)) || "null") } catch (e) { return null } };   // mesmos recordes de sempre (jogadas e tempo)
  let M = null, root = null, rnd = Math.random, tk = 0, esp = [];
  const depois = (fn, ms) => { const m = M, t = setTimeout(() => { if (M === m) fn() }, ms); esp.push(t) }, para = () => { clearInterval(tk); esp.forEach(clearTimeout); esp = [] };
  const mistura = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  function baralho(b, n) {
    const sk = LG_SKINS.filter(s => s.kind === "hip").map(s => ({ id: s.id, name: s.name, img: `loja/a-${s.id}.webp` }));
    return mistura(b === "skins" && sk.length >= n ? sk : ALBUM).slice(0, n);
  }
  function novo() {
    para(); AK.start("memory"); rnd = AK.rnd(); const c = AK.dia ? { modo: "classico", tam: "medio", bar: "fotos" } : cfg();
    M = { ...c, st: "jogo", sel: [], mov: 0, pares: 0, pts: 0, seq: 0, t0: 0, sec: 0, resta: RT, fase: 0, trava: false, espia: false, vez: 0, pl: [0, 0], cards: [], res: null };
    monta(); tk = setInterval(tique, 200); tela();
  }
  function monta() {
    const n = M.modo === "relogio" ? [4, 6, 8, 10][Math.min(3, M.fase)] : TAM[M.tam].p, L = baralho(M.bar, n), dup = M.modo === "dupla";
    M.n = n; M.cards = mistura(L.flatMap((p, i) => { const e = !dup && i === 0 ? "ouro" : M.modo === "classico" && n >= 10 && i === 1 ? "olho" : ""; return [0, 1].map(() => ({ id: p.id, img: p.img, name: p.name, e, ok: false })) }));
    L.forEach(p => { const i = new Image(); i.src = p.img }); M.sel = []; M.trava = false; M.falta = n;
  }
  function tique() {
    if (!M || M.st !== "jogo" || !M.t0) return; const ag = Date.now(), dt = (ag - M.ult) / 1000; M.ult = ag;
    if (M.modo === "relogio") { M.resta -= dt; if (M.resta <= 0) { M.resta = 0; placar(); return fim() } if (M.resta < 6 && Math.ceil(M.resta) !== M.bip) { M.bip = Math.ceil(M.resta); AK.snd("vira") } } else M.sec += dt;
    placar();
  }
  const el = i => root && root.querySelector(`[data-mm="flip:${i}"]`);
  function vira(i, on) { const e = el(i); if (!e) return; e.classList.toggle("up", on); e.setAttribute("aria-label", on ? M.cards[i].name : `Carta ${i + 1}, virada para baixo`) }
  function flip(i) {
    const x = M && M.cards[i]; if (!x || M.st !== "jogo" || M.trava || x.ok || M.sel.includes(i)) return;
    if (!M.t0) { M.t0 = 1; M.ult = Date.now() }
    M.sel.push(i); vira(i, true); AK.snd("vira"); if (M.sel.length < 2) return;
    M.mov++; const [a, b] = M.sel, A = M.cards[a], B = M.cards[b], S = M.sel; M.sel = [];
    if (A.id === B.id) {
      A.ok = B.ok = true; M.falta--; M.pares++; M.seq++; const vale = (100 + Math.min(200, 40 * (M.seq - 1))) * (A.e === "ouro" ? 2 : 1); M.pts += vale; AK.snd(A.e === "ouro" ? "ouro" : "fruta", M.seq); AK.vib(12);
      if (M.modo === "dupla") M.pl[M.vez]++; else { AK.add("par"); AK.max("seq", M.seq); if (A.e === "ouro") AK.add("ouro"); if (M.modo === "relogio") { M.resta = Math.min(99, M.resta + 4); AK.max("rel", M.pares) } }
      depois(() => { S.forEach(k => { const e = el(k); if (e) e.classList.add("ok") }); solta(b, M.modo === "relogio" ? "+4 s" : M.modo === "dupla" ? "Par!" : `+${vale}${M.seq > 1 ? ` x${M.seq}` : ""}`) }, 260);
      if (!M.falta) { if (M.modo === "relogio") { M.trava = true; depois(() => { M.fase++; M.resta = Math.min(99, M.resta + 6); AK.snd("mundo"); monta(); mesa(true) }, 900) } else { M.st = "fim"; depois(fim, 900) } }
      else if (A.e === "olho") { M.trava = true; depois(() => mostra(1200), 500) }
    } else {
      M.seq = 0; M.trava = true; if (M.modo !== "dupla") M.pts = Math.max(0, M.pts - 5); depois(() => { S.forEach(k => { const e = el(k); if (e) e.classList.add("nao") }) }, 300);
      depois(() => { S.forEach(k => { const e = el(k); if (e) e.classList.remove("nao"); vira(k, false) }); M.trava = false; if (M.modo === "dupla") { M.vez = 1 - M.vez; placar() } }, M.modo === "relogio" ? 620 : 860);
    }
    placar();
  }
  function mostra(ms) { M.trava = true; const L = M.cards.map((c, i) => c.ok || M.sel.includes(i) ? -1 : i).filter(i => i >= 0); L.forEach(i => vira(i, true)); AK.snd("poder"); depois(() => { L.forEach(i => vira(i, false)); depois(() => { M.trava = false }, 250) }, ms) }
  function espiar() { if (!M || M.st !== "jogo" || M.trava || M.espia || M.modo !== "classico") return; if (!M.t0) { M.t0 = 1; M.ult = Date.now() } M.espia = true; M.pts = Math.max(0, M.pts - 100); mostra(1400); placar() }
  function solta(i, t) { const e = el(i), w = root.querySelector(".mm-pop"); if (!e || !w) return; const d = document.createElement("span"); d.textContent = t; d.style.left = e.offsetLeft + e.offsetWidth / 2 + "px"; d.style.top = e.offsetTop + "px"; w.appendChild(d); setTimeout(() => d.remove(), 900) }
  function fim() {
    M.st = "fim"; clearInterval(tk); const c = TAM[M.tam]; let h;
    if (M.modo === "dupla") {
      const [a, b] = M.pl; if (window.sePlay) sePlay("memory"); AK.snd("vitoria"); if (typeof confetti === "function") confetti();
      h = `<div class="ak-over"><h3>${a === b ? "Empate!" : `Jogador ${a > b ? 1 : 2} venceu!`}</h3><p>Jogador 1: <b>${a}</b> pares<br>Jogador 2: <b>${b}</b> pares</p><div class="cg-menu-a"><button class="btn" data-mm="novo">Jogar de novo</button><button class="btn ghost" data-mm="menu">Mudar o jogo</button></div></div>`;
    } else if (M.modo === "relogio") {
      const k = "mm-rel:" + (user ? user.id : "x"), r0 = lsGet(k) || 0, r = AK.end("memory", M.pares, { rank: false, src: "memory", coins: Math.min(12, Math.floor(M.pares / 3)) }); if (M.pares > r0) lsSet(k, M.pares);
      h = AK.over(r, { t: M.pares > r0 ? "Seu melhor no relógio!" : "O tempo acabou!", un: "pares", sub: `mesa ${M.fase + 1}`, nx: `Seu melhor contra o relógio: ${Math.max(r0, M.pares)} pares`, again: `data-mm="novo"` });
    } else {
      const s = Math.max(1, Math.round(M.sec)), prec = Math.max(0, Math.round((c.p * 2.4 - M.mov) * 25)), vel = Math.max(0, (c.p * 9 - s) * 4), pts = Math.min(10000, Math.round((M.pts + prec + vel) * c.x));
      if (M.tam !== "facil") AK.add("fim_" + M.tam); if (M.tam === "facil" && M.mov <= 14) AK.add("facil14"); if (M.tam === "medio" && M.mov <= 20) AK.add("medio20"); if (M.tam === "dificil" && !M.espia) AK.add("sempiar");
      const b = rec(M.tam); M.novo = !b || M.mov < b.moves || (M.mov === b.moves && s < b.sec); if (M.novo) try { localStorage.setItem(recK(M.tam), JSON.stringify({ moves: M.mov, sec: s })) } catch (e) { }
      const r = AK.end("memory", pts, { src: "memory", coins: c.c }); if ((r.rec || r.nova) && typeof confetti === "function") confetti();
      h = AK.over(r, { t: "Você achou todos!", sub: `${M.mov} jogadas em ${tempo(s)}`, nx: M.novo && b ? `Seu melhor no ${c.n} em jogadas` : "", again: `data-mm="novo"` });
    }
    const o = root.querySelector("#mm-ov"); if (o) { o.innerHTML = h; o.hidden = false } placar();
  }
  /* ---------- telas ---------- */
  const verso = () => { try { return `<img src="${AK.skin("jogos/enzola.webp").img.getAttribute("src")}" alt="" draggable="false">` } catch (e) { return `<img src="jogos/enzola.webp" alt="" draggable="false">` } };
  const SEL = { ouro: `<em class="mm-e ouro" title="Par dourado">2x</em>`, olho: `<em class="mm-e olho" title="Mostra o resto"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></em>` };
  function placar() {
    if (!root || !M) return; const p = (k, v) => { const e = root.querySelector("#mm-" + k); if (e && e.textContent !== String(v)) e.textContent = v };
    if (M.modo === "relogio") { p("t", Math.ceil(M.resta) + " s"); p("p", M.pares); const f = root.querySelector(".mm-bar b"); if (f) { f.style.transform = `scaleX(${Math.min(1, M.resta / RT)})`; f.classList.toggle("fim", M.resta < 8) } }
    else if (M.modo === "dupla") { p("j0", M.pl[0]); p("j1", M.pl[1]); root.querySelectorAll("[data-j]").forEach(e => e.classList.toggle("vez", +e.dataset.j === M.vez && M.st === "jogo")) }
    else { p("t", tempo(M.sec)); p("m", M.mov); p("s", num(M.pts)) }
    const q = root.querySelector("[data-mm=espiar]"); if (q) q.disabled = M.espia || M.st !== "jogo";
  }
  function mesa(troca) {
    const b = root.querySelector(".mm-board"); if (!b) return; const v = verso();
    b.innerHTML = M.cards.map((x, i) => `<button class="mm-c e-${x.e}" style="--i:${i}" data-mm="flip:${i}" aria-label="Carta ${i + 1}, virada para baixo"><span class="mm-in"><span class="mm-bk">${v}</span><span class="mm-fr" style="background-image:url(${esc(x.img)})">${SEL[x.e] || ""}</span></span></button>`).join("");
    b.classList.toggle("luxo", AK.completo("memory")); b.classList.remove("dist"); void b.offsetWidth; b.classList.add("dist"); fit(); placar();
  }
  /* escolhe quantas colunas deixam a carta maior na tela, sem sobrar linha pela metade quando dá */
  function fit() {
    const w = root && root.querySelector(".mm-mesa"), b = root && root.querySelector(".mm-board"); if (!w || !b || !M) return;
    const n = M.cards.length, G = innerWidth < 700 ? 6 : 10, larg = w.clientWidth, alt = Math.max(300, innerHeight - (innerWidth < 700 ? 176 : 150)); let me = null;
    for (let c = 3; c <= 10; c++) { const l = Math.ceil(n / c), cw = Math.min((larg - G * (c - 1)) / c, (alt - G * (l - 1)) / l * .76, 150), nota = cw * (n % c ? .9 : 1); if (!me || nota > me[0]) me = [nota, c, cw] }
    b.style.setProperty("--c", me[1]); b.style.setProperty("--w", Math.floor(me[2]) + "px"); b.style.setProperty("--g", G + "px");
  }
  function tela() {
    if (!M || M.st === "menu") {
      const c = cfg(), op = (k, L) => Object.keys(L).map(v => `<button class="chip" aria-pressed="${c[k] === v}" data-mm="${k}:${v}">${typeof L[v] === "string" ? L[v] : Array.isArray(L[v]) ? L[v][0] : L[v].n}</button>`).join(""), r = rec(c.tam), rl = lsGet("mm-rel:" + (user ? user.id : "x"));
      root.innerHTML = `<div class="ar-game mm"><div class="ar-hud"><button class="btn ghost sm" data-ar="back" aria-label="Voltar aos minigames">← Minigames</button><b class="cg-ttl">Jogo da Memória</b><div class="ar-sc"><span>Recorde</span><b>${num(hubBest("memory"))}</b></div></div>
        <div class="mm-menu"><div class="mm-leque" aria-hidden="true">${["rei", "pirata", "boia"].map(i => `<img src="loja/a-${i}.webp" alt="">`).join("")}</div>
        <div class="mm-op"><span>Modo</span><div role="group" aria-label="Modo">${op("modo", MODO)}</div><small>${MODO[c.modo][1]}</small></div>
        ${c.modo === "relogio" ? "" : `<div class="mm-op"><span>Tamanho</span><div role="group" aria-label="Tamanho">${op("tam", TAM)}</div><small>${TAM[c.tam].p} pares${c.modo === "classico" && r ? `. Seu melhor: ${r.moves} jogadas em ${tempo(r.sec)}` : ""}</small></div>`}
        <div class="mm-op"><span>Baralho</span><div role="group" aria-label="Baralho">${op("bar", BAR)}</div>${c.modo === "relogio" && rl ? `<small>Seu melhor contra o relógio: ${rl} pares</small>` : ""}</div>
        <button class="btn mm-vai" data-mm="novo">Jogar</button></div>${AK.strip("memory")}</div>`; return;
    }
    const sc = (k, id, v) => `<div class="ar-sc"><span>${k}</span><b id="mm-${id}">${v}</b></div>`;
    root.innerHTML = `<div class="ar-game mm"><div class="ar-hud"><button class="btn ghost sm" data-mm="menu">✕ Sair</button>${M.modo === "relogio" ? sc("Tempo", "t", RT + " s") + sc("Pares", "p", 0) : M.modo === "dupla" ? [0, 1].map(j => `<div class="ar-sc mm-j" data-j="${j}"><span>Jogador ${j + 1}</span><b id="mm-j${j}">0</b></div>`).join("") : sc("Tempo", "t", "0:00") + sc("Jogadas", "m", 0) + sc("Pontos", "s", 0)}${M.modo === "classico" ? `<button class="btn ghost sm" data-mm="espiar" title="Mostra as cartas por um instante. Custa 100 pontos.">Espiar</button>` : ""}<button class="iconbtn" data-mm="novo" aria-label="Recomeçar" title="Recomeçar">⟳</button></div>
      <div class="ar-stage mm-mesa">${M.modo === "relogio" ? `<i class="mm-bar"><b></b></i>` : ""}<div class="mm-board"></div><div class="mm-pop" aria-hidden="true"></div><div class="ar-ov mg-ov" id="mm-ov" hidden></div></div>${M.modo === "dupla" ? "" : AK.strip("memory")}</div>`;
    mesa();
  }
  const menu = () => { para(); AK.start("memory"); M = { st: "menu" }; tela() };
  function mount(e) { root = e; if (AK.dia) novo(); else menu(); AK.carrega() }
  addEventListener("resize", () => { if (root && root.isConnected && M && M.st !== "menu") fit() });
  addEventListener("ak-pausa", () => { if (M && M.st === "jogo" && M.t0) { const m = M; M.st = "pausa"; const v = setInterval(() => { if (M !== m || m.st !== "pausa") return clearInterval(v); if (!$("#modal").innerHTML) { m.ult = Date.now(); m.st = "jogo"; clearInterval(v) } }, 250) } });   // janela aberta por cima: o tempo espera
  document.addEventListener("visibilitychange", () => { if (M && M.st === "jogo" && M.t0 && !document.hidden) M.ult = Date.now() });
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-mm]"); if (!b || !root || !root.contains(b)) return; const [a, v] = b.dataset.mm.split(":");
    if (a === "flip") flip(+v); else if (a === "novo") novo(); else if (a === "menu") menu(); else if (a === "espiar") espiar(); else if (["modo", "tam", "bar"].includes(a)) { poe({ [a]: v }); tela(); const n = root.querySelector(`[data-mm="${a}:${v}"]`); if (n) n.focus({ preventScroll: true }) }
  });
  AR_EXT.memory = { mount, stop() { para(); AK.sair(); M = null; root = null }, get dbg() { return M } };
})();
