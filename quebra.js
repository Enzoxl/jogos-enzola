/* Jogos Enzola — Quebra-cabeça de Hipopótamos (Minigames).
   Três jeitos de montar: Encaixar (peças de verdade, arrastando da bandeja), Trocar (duas peças trocam de lugar) e Deslizar (um espaço vazio).
   30 fases com estrelas (peças giradas, foto sem cor, sem guia, tempo) e o modo Livre, com qualquer foto do álbum em 4 tamanhos.
   Moedas no Livre: só na primeira vez de cada foto em cada tamanho (lg.puz.done, o mesmo registro de sempre). Missões, medalhas e quadros: arcade-base.js. */
(function () {
  const TAM = { facil: ["Fácil", 12, 1], medio: ["Médio", 24, 3], dificil: ["Difícil", 40, 6], extremo: ["Extremo", 60, 10] };   // nome, peças, moedas na primeira vez
  const MODO = { encaixe: ["Encaixar", "Arraste as peças da bandeja para o lugar certo."], troca: ["Trocar", "Toque em duas peças para trocar as duas de lugar."], desliza: ["Deslizar", "Empurre as peças para o espaço vazio."] };
  const DES = { facil: [3, 3], medio: [4, 3], dificil: [4, 4], extremo: [5, 4] }, DIA = 60, MUNDOS = [["Lagoa", "#22c3d6", 6], ["Savana", "#e0a02a", 6], ["Rio", "#3f8cf0", 6], ["Noite", "#8b6cf0", 6], ["Lenda", "#ef5a6f", 6]], NF = 30;
  const num = n => Number(n || 0).toLocaleString("pt-BR"), tempo = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`, foto = id => ALBUM.find(p => p.id === id) || ALBUM[0];
  const cfg = () => ({ aba: "fases", modo: "encaixe", tam: "facil", giro: false, ...(lsGet("pz-cfg") || {}) }), poe = o => lsSet("pz-cfg", { ...cfg(), ...o });
  const stats = () => { lg = lg || lgLoad(); const s = lg.puz = lg.puz || { done: {}, plays: 0, day: "", earned: 0 }; if (s.day !== spDay(0)) { s.day = spDay(0); s.earned = 0 } return s };
  let P = null, root = null, rnd = Math.random, tk = 0, esp = [];
  const depois = (fn, ms) => { const p = P; esp.push(setTimeout(() => { if (P === p) fn() }, ms)) }, para = () => { clearInterval(tk); esp.forEach(clearTimeout); esp = [] };
  const mistura = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };

  /* ---------- fases ---------- */
  function faseDe(f) {
    const w = Math.floor((f - 1) / 6), k = (f - 1) % 6, F = { f, modo: ["encaixe", "troca", "encaixe", "desliza", "encaixe", "encaixe"][k], giro: k === 4 || (k === 5 && w >= 2), pb: k === 2, semguia: k === 5 || w >= 3, n: 0 };
    F.n = F.modo === "troca" ? Math.round(12 + f * 1.3) : Math.round(8 + f * 1.15); if (F.modo === "desliza") F.gr = [[3, 3], [3, 3], [4, 3], [4, 4], [5, 4]][w];
    const por = F.modo === "troca" ? 4 : F.modo === "desliza" ? 15 : F.giro ? 9.5 : 7.5, n = F.gr ? F.gr[0] * F.gr[1] : F.n; F.a2 = Math.round(n * por + 12); F.a3 = Math.round(F.a2 * .6);
    if (f > 6) F.lim = Math.round(F.a2 * 1.8); if (k === 5) F.erros = 8 - Math.min(4, w);
    F.foto = ALBUM[(f * 11 + 4) % ALBUM.length].id; return F;
  }
  const tag = f => { const F = faseDe(f); return F.erros ? "Chefe" : F.pb ? "Sem cor" : F.giro ? "Giradas" : F.modo === "encaixe" ? "Encaixar" : MODO[F.modo][0] };
  const regras = F => [`${MODO[F.modo][0]}: ${F.gr ? F.gr.join("×") : F.N + " peças"}`, F.giro && "toque duas vezes na peça para girar", F.pb && "a cor só aparece no lugar certo", F.erros && `até ${F.erros} erros`].filter(Boolean);

  /* ---------- começo ---------- */
  function novo(o) {
    para(); AK.start("puzzle"); rnd = AK.rnd();
    if (AK.dia) o = { modo: "encaixe", tam: "medio", foto: ALBUM[Math.floor(rnd() * ALBUM.length)].id };
    const p = foto(o.foto), ar = p.ar || 1.5; let c, r;
    if (o.gr || o.modo === "desliza") [c, r] = (o.gr || DES[o.tam]).slice(); else { const n = o.n || TAM[o.tam][1]; c = Math.max(3, Math.round(Math.sqrt(n * ar))); r = Math.max(2, Math.round(n / c)) }
    if ((o.gr || o.modo === "desliza") && ar < 1) [c, r] = [r, c];
    P = { ...o, p, ar, c, r, N: c * r, st: "jogo", t0: 0, sec: 0, mov: 0, err: 0, dicas: 3, seq: 0, bon: 0, ult: 0, sel: null, olho: false, ok: 0, res: null };
    P.guia = o.modo === "encaixe" && !o.semguia ? (P.N <= 14 ? .34 : P.N <= 30 ? .2 : o.f ? .14 : 0) : 0;
    if (P.modo === "encaixe") corta(); else embaralha(); tela(); tk = setInterval(tique, 250);
  }
  const anda = () => { if (!P.t0) { P.t0 = 1; P.rel = Date.now() } };
  function tique() {
    if (!P || P.st !== "jogo" || !P.t0) return; const ag = Date.now(); P.sec += (ag - P.rel) / 1000; P.rel = ag; placar();
    if (P.lim && P.sec >= P.lim) perdeu("O tempo acabou");
  }
  function placar() { const t = $("#pz-t"), e = $("#pz-e"); if (t) { t.textContent = tempo(P.lim ? Math.max(0, P.lim - P.sec) : P.sec); t.parentElement.classList.toggle("fim", !!P.lim && P.lim - P.sec < 15) } if (e) e.textContent = P.modo === "encaixe" ? (P.erros ? `${P.err}/${P.erros}` : P.err) : P.mov; const n = $("#pz-n"); if (n) n.textContent = `${P.ok}/${P.modo === "desliza" ? P.N - 1 : P.N}` }

  /* ---------- Encaixar ---------- */
  function corta() {
    const { c, r } = P; P.h = Array.from({ length: r + 1 }, (_, y) => Array.from({ length: c }, () => y === 0 || y === r ? 0 : rnd() < .5 ? 1 : -1)); P.v = Array.from({ length: r }, () => Array.from({ length: c + 1 }, (_, x) => x === 0 || x === c ? 0 : rnd() < .5 ? 1 : -1));
    P.j = Array.from({ length: (r + 1) * (c + 1) * 2 }, () => .42 + rnd() * .16);
    P.pc = Array.from({ length: P.N }, (_, i) => ({ i, x: i % c, y: Math.floor(i / c), rot: P.giro ? Math.floor(rnd() * 4) : 0, slot: -1, ok: false })); P.fila = mistura(P.pc.map(q => q.i));
  }
  /* um lado da peça, de (0,0) até (L,0), com o encaixe para fora (s=1) ou para dentro (s=-1) */
  function lado(cx, ax, ay, bx, by, s, m, k) {
    if (!s) { cx.lineTo(bx, by); return } const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, nx = uy, ny = -ux, pt = (t, d) => [ax + ux * L * t + nx * d * k * s, ay + uy * L * t + ny * d * k * s];
    const q = (a, b, c) => cx.bezierCurveTo(...pt(...a), ...pt(...b), ...pt(...c)), g = k / L;
    q([m * .5, 0], [m - g * .2, .1], [m - g * .28, .22]); q([m - g * .3, .34], [m - g * .62, .4], [m - g * .6, .68]); q([m - g * .56, 1.02], [m + g * .56, 1.02], [m + g * .6, .68]); q([m + g * .62, .4], [m + g * .3, .34], [m + g * .28, .22]); q([m + g * .2, .1], [m + (1 - m) * .5, 0], [1, 0]);
  }
  function peca(q, im) {
    const { cw, ch, k } = P, d = Math.min(2, devicePixelRatio || 1), cv = document.createElement("canvas"), W = cw + 2 * k, H = ch + 2 * k; cv.width = Math.ceil(W * d); cv.height = Math.ceil(H * d);
    const cx = cv.getContext("2d"), J = (y, x, o) => P.j[(y * (P.c + 1) + x) * 2 + o]; cx.scale(d, d); cx.beginPath(); cx.moveTo(k, k);
    lado(cx, k, k, k + cw, k, P.h[q.y][q.x], J(q.y, q.x, 0), k); lado(cx, k + cw, k, k + cw, k + ch, P.v[q.y][q.x + 1], J(q.y, q.x + 1, 1), k);
    lado(cx, k + cw, k + ch, k, k + ch, -P.h[q.y + 1][q.x], 1 - J(q.y + 1, q.x, 0), k); lado(cx, k, k + ch, k, k, -P.v[q.y][q.x], 1 - J(q.y, q.x, 1), k); cx.closePath();
    cx.save(); cx.clip(); cx.imageSmoothingQuality = "high"; cx.drawImage(im, k - q.x * cw, k - q.y * ch, P.bw, P.bh); cx.restore();
    cx.lineJoin = "round"; cx.save(); cx.clip(); cx.strokeStyle = "rgba(255,255,255,.55)"; cx.lineWidth = 2.4; cx.stroke(); cx.restore(); cx.strokeStyle = "rgba(10,20,34,.55)"; cx.lineWidth = .9; cx.stroke(); return cv;
  }
  function medidas() {   // o tabuleiro e a bandeja cabem juntos na tela
    const s = root.querySelector(".pz-mesa"), W = s.clientWidth, mob = innerWidth < 760, alt = Math.max(300, innerHeight - (mob ? 200 : 178)), ban = P.modo === "encaixe" ? Math.min(mob ? 176 : 190, alt * .34) : 0;
    let bw = Math.min(W, 860), bh = bw / P.ar; const mh = alt - ban; if (bh > mh) { bh = mh; bw = bh * P.ar } P.bw = Math.floor(bw / P.c) * P.c; P.bh = Math.floor(bh / P.r) * P.r; P.cw = P.bw / P.c; P.ch = P.bh / P.r; P.k = Math.min(P.cw, P.ch) * .26;
    if (ban) { const mai = Math.max(P.cw, P.ch) + 2 * P.k, lin = 2; P.sl = Math.max(56, Math.min(mob ? 80 : 90, mai * .95)); P.sl = Math.min(P.sl, (ban - 8) / lin); P.nc = Math.max(3, Math.min(Math.floor(W / P.sl), 9)); P.ns = P.nc * lin; P.esc = Math.min(1, (P.sl - 6) / mai); P.mw = W; P.ban = P.sl * lin + 8 }
  }
  function monta() {
    const im = P.im, m = root.querySelector(".pz-mesa"); if (!m || !im || !im.naturalWidth) return; medidas();
    m.querySelectorAll(".pz-p").forEach(x => x.remove()); const b = m.querySelector(".pz-tab"); b.style.width = P.bw + "px"; b.style.height = P.bh + "px"; m.style.setProperty("--ban", (P.ban || 0) + "px");
    b.querySelector(".pz-guia").style.opacity = P.guia; const gr = b.querySelector(".pz-gr"); gr.style.setProperty("--c", P.cw + "px"); gr.style.setProperty("--r", P.ch + "px");
    if (P.modo !== "encaixe") return pecasGrade();
    P.bx = (P.mw - P.bw) / 2; const f = document.createDocumentFragment();
    for (const q of P.pc) { const cv = peca(q, im); cv.className = "pz-p"; cv.style.width = P.cw + 2 * P.k + "px"; cv.style.height = P.ch + 2 * P.k + "px"; cv.dataset.p = q.i; cv.setAttribute("role", "button"); q.el = cv; f.appendChild(cv) }
    m.appendChild(f); P.vagas = Array(P.ns).fill(-1); for (const q of P.pc) q.slot = -1; P.pc.filter(q => q.ok).forEach(q => poeEl(q)); enche(true);
  }
  const casa = q => [P.bx + q.x * P.cw - P.k, q.y * P.ch - P.k];
  function vaga(q) { const s = q.slot, w = P.cw + 2 * P.k, h = P.ch + 2 * P.k, x0 = (P.mw - P.nc * P.sl) / 2; return [x0 + (s % P.nc) * P.sl + (P.sl - w) / 2, P.bh + 14 + Math.floor(s / P.nc) * P.sl + (P.sl - h) / 2] }
  function poeEl(q, dx, dy, solto) {
    const el = q.el; if (!el) return; let x, y, e = 1, esconde = false; if (solto) [x, y] = [dx, dy]; else if (q.ok) [x, y] = casa(q); else if (q.slot >= 0) { [x, y] = vaga(q); e = P.esc } else { esconde = true; x = P.mw / 2 - P.cw / 2; y = P.bh + 14; e = .4 }
    el.style.transform = `translate(${x}px,${y}px) scale(${e}) rotate(${q.giros !== undefined ? q.giros * 90 : (q.giros = q.rot) * 90}deg)`; el.classList.toggle("ok", q.ok); el.classList.toggle("fora", esconde); el.classList.toggle("pb", !!P.pb && !q.ok); el.classList.toggle("sel", P.sel === q.i); el.classList.toggle("solto", !!solto);
    el.setAttribute("aria-label", q.ok ? "Peça encaixada" : `Peça ${q.i + 1}${P.sel === q.i ? ", escolhida" : ""}`);
  }
  function enche(ja) {
    for (let s = 0; s < P.ns; s++) if (P.vagas[s] < 0 && P.fila.length) { const q = P.pc[P.fila.shift()]; if (q.ok) { s--; continue } P.vagas[s] = q.i; q.slot = s }
    P.pc.forEach(q => { if (q.slot < 0 || ja) poeEl(q) }); if (ja) return; requestAnimationFrame(() => P && P.pc && P.pc.forEach(q => { if (!q.ok && q !== arr.q) poeEl(q) }));
  }
  function outras() { if (!P.fila.length) return toast("Todas as peças já estão na bandeja."); const L = P.vagas.filter(i => i >= 0); L.forEach(i => { P.pc[i].slot = -1 }); P.vagas.fill(-1); P.sel = null; P.fila.push(...L); enche(); AK.snd("vira") }
  function encaixa(q, dica) {
    q.ok = true; q.rot = 0; q.giros = Math.round((q.giros || 0) / 4) * 4; P.vagas[q.slot] = -1; q.slot = -1; P.ok++; P.sel = null; anda(); poeEl(q); q.el.classList.add("pum"); setTimeout(() => q.el && q.el.classList.remove("pum"), 320);
    if (!dica) { const ag = P.sec; P.seq++; const rap = ag - P.ult < 7 ? Math.min(60, P.seq * 6) : 0; P.bon += rap; P.ult = ag; AK.max("seq", P.seq); AK.snd("junta", Math.min(10, P.seq)); AK.vib(10); if (rap >= 24) solta(q, `Combo x${P.seq}`) } else AK.snd("ouro");
    enche(); placar(); if (P.ok === P.N) acabou();
  }
  function solta(q, t) { const w = root.querySelector(".pz-pop"); if (!w) return; const d = document.createElement("span"), [x, y] = casa(q); d.textContent = t; d.style.left = x + P.cw / 2 + P.k + "px"; d.style.top = y + "px"; w.appendChild(d); setTimeout(() => d.remove(), 900) }
  function errou(q, m) { P.err++; P.seq = 0; anda(); AK.snd("quebra"); AK.vib([12, 30, 12]); q.el.classList.add("nao"); setTimeout(() => q.el && q.el.classList.remove("nao"), 320); if (m) solta(q, m); placar(); if (P.erros && P.err >= P.erros) perdeu("Erros demais") }
  function tenta(q, cx, cy) {   // centro da peça, em coordenadas da mesa
    const [x, y] = casa(q), tx = x + P.cw / 2 + P.k, ty = y + P.ch / 2 + P.k, dentro = cx > P.bx - 8 && cx < P.bx + P.bw + 8 && cy > -8 && cy < P.bh + 8;
    if (Math.abs(cx - tx) < P.cw * .5 && Math.abs(cy - ty) < P.ch * .5) { if (((q.rot % 4) + 4) % 4) { poeEl(q); toast("Lugar certo, mas a peça está girada. Toque nela duas vezes para girar."); return } return encaixa(q) }
    poeEl(q); if (dentro) errou(q);
  }
  const arr = { q: null };
  function pega(e) {
    const m = e.target.closest && e.target.closest(".pz-mesa"); if (!m || !P || P.st !== "jogo" || P.modo !== "encaixe") return; const R = m.getBoundingClientRect(), t = e.target.closest(".pz-p");
    if (!t || t.classList.contains("ok")) { if (P.sel != null) { const x = e.clientX - R.left, y = e.clientY - R.top; if (y < P.bh) tenta(P.pc[P.sel], x, y) } return }
    e.preventDefault(); const q = P.pc[+t.dataset.p]; Object.assign(arr, { q, id: e.pointerId, x0: e.clientX, y0: e.clientY, foi: false, R, alto: e.pointerType === "touch" ? Math.min(46, P.ch * .5 + 14) : 0 }); try { t.setPointerCapture(e.pointerId) } catch (er) { }
  }
  function leva(e) { const q = arr.q; if (!q || e.pointerId !== arr.id || !P || !P.pc) return; if (!arr.foi && Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 7) return; if (!arr.foi) { arr.foi = true; P.sel = null; arr.R = root.querySelector(".pz-mesa").getBoundingClientRect(); AK.snd("vira") } arr.x = e.clientX - arr.R.left; arr.y = e.clientY - arr.R.top - arr.alto; poeEl(q, arr.x - P.cw / 2 - P.k, arr.y - P.ch / 2 - P.k, true) }
  function larga(e) {
    const q = arr.q; if (!q || e.pointerId !== arr.id) return; arr.q = null; if (!P || !P.pc || P.pc[q.i] !== q || q.ok) return; if (e.type === "pointercancel" || P.st !== "jogo") return poeEl(q); if (arr.foi) return tenta(q, arr.x, arr.y);
    if (P.sel === q.i) { if (P.giro) { q.rot = (q.rot + 1) % 4; q.giros++; AK.snd("vira"); poeEl(q) } else { P.sel = null; poeEl(q) } } else { const a = P.sel; P.sel = q.i; if (a != null) poeEl(P.pc[a]); poeEl(q); AK.snd("vira") }
  }

  /* ---------- Trocar e Deslizar ---------- */
  function embaralha() {
    const N = P.N; let a = Array.from({ length: N }, (_, i) => i);
    if (P.modo === "troca") { do a = mistura(a); while (a.filter((t, i) => t === i).length > N / 7) }
    else { let v = N - 1, ant = -1; for (let k = 0; k < N * 34 || a.filter((t, i) => t === i).length > N / 4; k++) { const L = viz(v).filter(x => x !== ant), x = L[Math.floor(rnd() * L.length)]; a[v] = a[x]; a[x] = N - 1; ant = v; v = x; if (k > 6000) break } }
    P.a = a; conta();
  }
  const viz = i => { const x = i % P.c, y = Math.floor(i / P.c), o = []; if (x) o.push(i - 1); if (x < P.c - 1) o.push(i + 1); if (y) o.push(i - P.c); if (y < P.r - 1) o.push(i + P.c); return o };
  const conta = () => { P.ok = P.a.filter((t, i) => t === i && !(P.modo === "desliza" && t === P.N - 1)).length };
  function pecasGrade() {
    const b = root.querySelector(".pz-tab"); b.querySelectorAll(".pz-g").forEach(x => x.remove()); P.g = [];
    for (let t = 0; t < P.N; t++) { const d = document.createElement("button"); d.className = "pz-g"; d.dataset.t = t; d.style.cssText = `width:${P.cw}px;height:${P.ch}px;background-image:url(${P.p.img});background-size:${P.bw}px ${P.bh}px;background-position:-${(t % P.c) * P.cw}px -${Math.floor(t / P.c) * P.ch}px`; if (P.modo === "desliza" && t === P.N - 1) d.classList.add("vazia"); P.g[t] = d; b.appendChild(d) } poeGrade();
  }
  function poeGrade() { P.a.forEach((t, i) => { const d = P.g[t], ok = t === i && P.modo === "troca"; d.style.transform = `translate(${(i % P.c) * P.cw}px,${Math.floor(i / P.c) * P.ch}px)`; d.classList.toggle("ok", ok); d.classList.toggle("sel", P.sel === i); d.classList.toggle("pb", !!P.pb && t !== i); d.setAttribute("aria-label", `Peça ${i + 1}${ok ? ", no lugar certo" : ""}`) }) }
  function toca(t) {
    if (P.st !== "jogo") return; const i = P.a.indexOf(t), N = P.N;
    if (P.modo === "troca") {
      if (t === i) return; anda(); if (P.sel == null) { P.sel = i; AK.snd("vira"); return poeGrade() } if (P.sel === i) { P.sel = null; return poeGrade() }
      const j = P.sel, ant = P.ok; [P.a[i], P.a[j]] = [P.a[j], P.a[i]]; P.sel = null; P.mov++; conta(); if (P.ok > ant) { P.seq++; P.bon += Math.min(40, P.seq * 4); AK.max("seq", P.seq); AK.snd("junta", Math.min(10, P.seq)); AK.vib(8) } else { P.seq = 0; AK.snd("vira") }
    } else {
      const v = P.a.indexOf(N - 1), ml = Math.floor(v / P.c) === Math.floor(i / P.c), mc = v % P.c === i % P.c; if (v === i || !(ml || mc)) return; anda(); const s = ml ? Math.sign(i - v) : P.c * Math.sign(i - v); for (let k = v; k !== i; k += s)P.a[k] = P.a[k + s]; P.a[i] = N - 1; P.mov++; conta(); AK.snd("vira");
    }
    poeGrade(); placar(); if (P.a.every((x, k) => x === k)) acabou();
  }
  function dica() {
    if (!P || P.st !== "jogo" || !P.dicas) return; if (P.modo === "encaixe") { const L = P.vagas.filter(i => i >= 0); if (!L.length) return; P.dicas--; encaixa(P.pc[P.sel != null ? P.sel : L[0]], true) }
    else if (P.modo === "troca") { const i = P.a.findIndex((t, k) => t !== k), j = P.a.indexOf(i); if (i < 0) return; P.dicas--; anda();[P.a[i], P.a[j]] = [P.a[j], P.a[i]]; P.sel = null; conta(); AK.snd("ouro"); poeGrade(); if (P.a.every((x, k) => x === k)) acabou() } else return; placar(); botoes();
  }

  /* ---------- fim ---------- */
  function pontos() {
    const m = P.modo === "troca" ? .7 : P.modo === "desliza" ? 3 : 1, base = P.N * 30 * m * (P.giro ? 1.3 : 1), por = P.modo === "troca" ? 4 : P.modo === "desliza" ? 14 : 8; return Math.max(50, Math.round(base * (1 + .5 * Math.max(0, 1 - P.sec / (P.N * por))) + P.bon - P.err * 10 - (3 - P.dicas) * 100));
  }
  function acabou() {
    P.st = "fim"; clearInterval(tk); const pts = pontos(), sd = P.dicas === 3; AK.add("mont"); if (P.modo === "troca") AK.add("troca"); if (P.modo === "desliza") AK.add("des"); if (!P.f && ["medio", "dificil", "extremo"].includes(P.tam) && sd) AK.add("semdica"); if (P.tam === "extremo") AK.add("extremo"); if (P.giro && (P.tam === "dificil" || P.tam === "extremo") && P.modo === "encaixe") AK.add("giro");
    const m = root.querySelector(".pz-mesa"); m.classList.add("pronta"); AK.snd("vitoria"); let h;
    if (P.f) {
      const e = 1 + (P.sec <= P.a2 ? 1 : 0) + (P.sec <= P.a3 && sd ? 1 : 0), nv = AK.ganhou("puzzle", P.f, e); P.res = AK.end("puzzle", pts, { rank: false, src: "puzzle", coins: Math.min(10, nv * (1 + Math.ceil(P.f / 10))) });
      h = AK.overFase(P.res, { e, t: `Fase ${P.f} completa!`, sub: `${P.p.name} em ${tempo(P.sec)}.${e < 3 ? ` 3 estrelas: até ${tempo(P.a3)} e sem dica.` : ""}`, prox: P.f < NF ? `data-pz="fase:${P.f + 1}"` : "", again: `data-pz="fase:${P.f}"`, mapa: `data-pz="menu"` });
    } else {
      let coins = 0; if (!P.res && !AK.dia) { const s = stats(), d = s.done[P.p.id] = s.done[P.p.id] || {}; s.plays++; if (!d[P.tam]) { coins = Math.min(TAM[P.tam][2], Math.max(0, DIA - (s.earned || 0))); s.earned += coins; d[P.tam] = Math.max(1, Math.round(P.sec)) } else d[P.tam] = Math.min(d[P.tam], Math.max(1, Math.round(P.sec))); lgSave(true) }
      P.res = AK.end("puzzle", pts, { src: "puzzle", coins }); h = AK.over(P.res, { t: "Montado!", sub: `${tempo(P.sec)}, ${P.modo === "encaixe" ? `${P.err} ${P.err === 1 ? "erro" : "erros"}` : `${P.mov} jogadas`}`, again: P.res.dia ? `data-pz="denovo"` : `data-pz="outra"` });
      if (!P.res.dia) h = h.replace("Jogar de novo", "Outra foto").replace("</button></div></div>", `</button><button class="btn ghost" data-pz="menu">Menu</button></div></div>`);
    }
    if (typeof confetti === "function" && !mgReduce()) confetti(); depois(() => quadro(h), 1300);
  }
  function perdeu(m) { if (P.st !== "jogo") return; P.st = "fim"; clearInterval(tk); AK.snd("bate"); P.res = AK.end("puzzle", 0, { rank: false }); quadro(AK.overFase(P.res, { e: 0, t: `${m}!`, sub: `Faltaram ${P.N - P.ok - (P.modo === "desliza" ? 1 : 0)} peças.`, again: `data-pz="fase:${P.f}"`, mapa: `data-pz="menu"` })) }
  function quadro(h) { const o = $("#pz-ov"); if (o) { o.innerHTML = h; o.hidden = false } }

  /* ---------- telas ---------- */
  function menu() {
    para(); AK.sair(); P = null; const c = cfg(), s = stats(), ch = (g, k, v, on) => `<button class="chip" aria-pressed="${on}" data-pz="${g}:${k}">${v}</button>`, D = DES[c.tam], feitas = Object.keys(s.done).length;
    root.innerHTML = `<div class="ar-game pz2">${mgHud("Quebra-cabeça", [["Recorde", "pz-rec", num(hubBest("puzzle"))]])}<div class="ak-abas" role="group" aria-label="Modo de jogo">${ch("aba", "fases", "Fases", c.aba === "fases")}${ch("aba", "livre", "Livre", c.aba === "livre")}</div>
      ${c.aba === "fases" ? AK.mapa("puzzle", MUNDOS, "data-pz", tag) : `<div class="mm-menu"><div class="mm-op"><span>Jeito de montar</span><div>${Object.entries(MODO).map(([k, v]) => ch("modo", k, v[0], c.modo === k)).join("")}</div><small>${MODO[c.modo][1]}</small></div>
        <div class="mm-op"><span>Tamanho</span><div>${Object.entries(TAM).map(([k, v]) => ch("tam", k, v[0], c.tam === k)).join("")}</div><small>${c.modo === "desliza" ? D.join("×") : `Cerca de ${TAM[c.tam][1]} peças`} · ${TAM[c.tam][2]} ${TAM[c.tam][2] > 1 ? "moedas" : "moeda"} na primeira vez de cada foto</small></div>
        ${c.modo === "encaixe" ? `<div class="mm-op"><div>${ch("giro", "x", c.giro ? "Peças giradas: sim (+30%)" : "Peças giradas: não", c.giro)}</div></div>` : ""}<button class="btn mm-vai" data-pz="outra">Foto surpresa</button><p class="pz-alb">Ou escolha uma foto <small>${feitas} de ${ALBUM.length} montadas</small></p>
        <div class="pz-fotos">${ALBUM.map(p => { const n = Object.keys(s.done[p.id] || {}).length; return `<button data-pz="foto:${p.id}" aria-label="${esc(p.name)}, montada em ${n} de 4 tamanhos"><img src="${esc(p.img)}" alt="" loading="lazy" decoding="async"><span>${esc(p.name)}</span>${n ? `<i>${n}/4</i>` : ""}</button>` }).join("")}</div></div>`}${AK.strip("puzzle")}</div>`;
  }
  function botoes() { const b = $("#pz-b"); if (b) b.innerHTML = `<button class="g48-p" data-pz="olho" aria-pressed="${P.olho}">${ic("image")}Ver foto</button>${P.modo === "encaixe" ? `<button class="g48-p" data-pz="outras">${ic("refresh")}Outras</button>` : ""}${P.modo === "desliza" ? "" : `<button class="g48-p" data-pz="dica" ${P.dicas ? "" : "disabled"}>${ic("star")}Dica<b>${P.dicas}</b></button>`}` }
  function tela() {
    root.innerHTML = `<div class="ar-game pz2 jogo"><div class="ar-hud"><button class="btn ghost sm" data-pz="menu">✕ Sair</button><b class="cg-ttl">${P.f ? "Fase " + P.f : AK.dia ? "Desafio do dia" : esc(P.p.name)}</b><div class="ar-sc"><span>Tempo</span><b id="pz-t">0:00</b></div><div class="ar-sc"><span>Peças</span><b id="pz-n">0</b></div><div class="ar-sc"><span>${P.modo === "encaixe" ? "Erros" : "Jogadas"}</span><b id="pz-e">0</b></div></div>
      ${P.f ? `<p class="pz-reg">${regras(P).join(" · ")}</p>` : ""}<div class="ar-stage pz-mesa ${P.modo}${AK.completo("puzzle") ? " luxo" : ""}"><div class="pz-tab"><img class="pz-guia" src="${esc(P.p.img)}" alt=""><i class="pz-gr"></i><img class="pz-foto" src="${esc(P.p.img)}" alt="Foto completa"></div><div class="pz-pop" aria-hidden="true"></div><div class="ar-ov mg-ov" id="pz-ov" hidden></div></div>
      <div class="g48-pw pz-bt" id="pz-b"></div>${AK.strip("puzzle")}</div>`;
    botoes(); placar(); AK.carrega(); const im = P.im = new Image(), p = P; im.onload = () => { if (P === p) monta() }; im.onerror = () => { if (P === p) toast("Não consegui carregar a foto. Confira a internet.") }; im.src = P.p.img;
  }
  function mount(e) { root = e; if (AK.dia) novo({}); else menu(); AK.carrega() }
  document.addEventListener("pointerdown", e => { if (!P || !root || !root.isConnected) return; const g = e.target.closest && e.target.closest(".pz-g"); if (g) { e.preventDefault(); toca(+g.dataset.t) } else pega(e) });
  document.addEventListener("pointermove", leva); document.addEventListener("pointerup", larga); document.addEventListener("pointercancel", larga);
  document.addEventListener("keydown", e => {
    if (!P || P.st !== "jogo" || !root || !root.isConnected || $("#modal").innerHTML) return; const g = e.target.closest && e.target.closest(".pz-g"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return toca(+g.dataset.t) }
    if (P.modo !== "desliza") return; const v = P.a.indexOf(P.N - 1), x = v % P.c, y = Math.floor(v / P.c), d = { ArrowLeft: x < P.c - 1 && v + 1, ArrowRight: x && v - 1, ArrowUp: y < P.r - 1 && v + P.c, ArrowDown: y && v - P.c }[e.key]; if (d !== undefined) { e.preventDefault(); if (d !== false && !(d === 0 && !x && !y)) toca(P.a[d]) }
  });
  let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (P && P.st === "jogo" && root && root.isConnected && root.querySelector(".pz-mesa")) { arr.q = null; if (P.pc) { P.fila = [...P.vagas.filter(i => i >= 0), ...P.fila] } monta() } }, 200) });
  document.addEventListener("visibilitychange", () => { if (P && P.t0) P.rel = Date.now() });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-pz]"); if (!b || !root || !root.isConnected) return; const [a, v] = b.dataset.pz.split(":"), c = cfg(), livre = f => novo({ modo: c.modo, tam: c.tam, giro: c.giro && c.modo === "encaixe", foto: f });
    if (a === "aba" || a === "modo" || a === "tam") { poe({ [a]: v }); const y = root.scrollTop; menu(); root.scrollTop = y } else if (a === "giro") { poe({ giro: !c.giro }); menu() }
    else if (a === "fase") { root.scrollTop = 0; novo(faseDe(+v)) } else if (a === "foto") { root.scrollTop = 0; livre(v) } else if (a === "outra") { root.scrollTop = 0; const s = stats(), L = ALBUM.filter(p => !(s.done[p.id] || {})[c.tam]), K = L.length ? L : ALBUM; livre(K[Math.floor(Math.random() * K.length)].id) }
    else if (a === "denovo") novo(P.f ? faseDe(P.f) : { modo: P.modo, tam: P.tam, giro: P.giro, foto: P.p.id }); else if (a === "menu") menu(); else if (a === "dica") dica(); else if (a === "outras") { if (P && P.st === "jogo") outras() }
    else if (a === "olho" && P) { P.olho = !P.olho; root.querySelector(".pz-tab").classList.toggle("ver", P.olho); botoes() }
  });
  AR_EXT.puzzle = { mount, stop() { para(); AK.sair(); P = null; root = null; arr.q = null }, get dbg() { return P }, faseDe, toca, encaixa };
})();
