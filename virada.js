/* Jogos Enzola — a virada: a turma toda e o Enzola na beira da lagoa vendo os fogos, que formam o ano novo no céu.
   Aparece uma vez por aparelho, de 00:00 de 1º de janeiro (horário de Brasília) até o fim do dia 4. Quem já está no site à meia-noite vê a contagem de 10 segundos.
   Para rever ou testar a qualquer hora: abrir o site com ?virada=1. O ano troca sozinho: de julho em diante já vale o próximo. */
window.VIRADA = (function () {
  const BR = new Date(Date.now() - 108e5), ANO = BR.getUTCFullYear() + (BR.getUTCMonth() > 5 ? 1 : 0), ZERO = Date.UTC(ANO, 0, 1, 3), FIM = Date.UTC(ANO, 0, 5, 3), K = "virada-" + ANO, TESTE = /[?&]virada=1/.test(location.search);
  /* cada fileira, da esquerda para a direita. No meio da frente fica o Enzola */
  const FRENTE = [["c10", "c1", "tigre"], ["x-pato", "x-lagartixa", "c2"]], MEIO = [["c14", "c4", "c11"], ["lobo", "c3", "c17"]], FUNDO = [["c9", "x-padre", "c13", "c16"], ["c15", "c12", "x-hamster", "c6"]];
  const CORES = ["#FFD166", "#FF5D8F", "#5BD1FF", "#B58CFF", "#6BF2A6", "#FF9A4D", "#FFFFFF"], IM = {};
  const fig = id => id === "enzola" ? "loja/h-reveillon.webp" : `loja/p-${id}.webp`, TODOS = [...FUNDO.flat(), ...MEIO.flat(), ...FRENTE.flat(), "enzola"];
  const carrega = () => Promise.all(TODOS.map(id => IM[id] || (IM[id] = new Promise(r => { const i = new Image(); i.onload = () => { IM[id].i = i; r() }; i.onerror = r; i.src = fig(id) }))));
  let dif = 0; const agora = () => Date.now() + dif;
  /* confere o relógio com o do servidor: celular adiantado não estraga a surpresa */
  async function acerta() { try { const t0 = Date.now(), r = await fetch("sw.js", { method: "HEAD", cache: "no-store" }), d = Date.parse(r.headers.get("date") || ""); if (d) { const x = d + 500 - (t0 + Date.now()) / 2; dif = Math.abs(x) > 1500 ? x : 0 } } catch (e) { } }
  const rnd = (a, b) => a + Math.random() * (b - a), um = L => L[Math.floor(Math.random() * L.length)], lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = t => 1 - (1 - t) ** 3;
  const calmo = () => typeof reduceMotion === "function" && reduceMotion(), aberta = () => !!document.getElementById("virada");

  /* ---------- som feito na hora: assobio, estouro e estalinhos ---------- */
  function Som() {
    let c = null, m = null, ruido = null, quer = typeof musicOn !== "function" || musicOn();
    const liga = () => { if (!quer) return; try { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); m = c.createGain(); m.gain.value = .5; m.connect(c.destination); ruido = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } if (c.state !== "running") c.resume().catch(() => { }) } catch (e) { } };
    const toca = () => c && c.state === "running" && quer && !document.hidden;
    const sopro = (t, dur, tipo, f0, f1, v) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(m); s.start(t, Math.random()); s.stop(t + dur) };
    return {
      liga, get on() { return !!toca() }, get quer() { return quer }, troca() { if (toca()) quer = false; else { quer = true; liga() } if (m) m.gain.value = quer ? .5 : 0 },
      sobe() { if (!toca()) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(rnd(500, 700), t); o.frequency.exponentialRampToValueAtTime(rnd(1500, 2100), t + .8); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.035, t + .15); g.gain.exponentialRampToValueAtTime(.0001, t + .85); o.connect(g); g.connect(m); o.start(t); o.stop(t + .9) },
      estoura(f) { if (!toca()) return; const t = c.currentTime + .05; sopro(t, .9, "lowpass", 900, 60, .55 * f); if (Math.random() < .6) for (let i = 0; i < 9; i++) sopro(t + .25 + Math.random() * .8, .04, "highpass", 3000, 5000, .1 * f) },
      bipe(n) { if (!toca()) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.value = n ? 520 : 1040; g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.0001, t + (n ? .18 : .7)); o.connect(g); g.connect(m); o.start(t); o.stop(t + .8) },
      fecha() { if (c) { const x = c; m.gain.linearRampToValueAtTime(0, x.currentTime + .4); setTimeout(() => x.close().catch(() => { }), 500) } }
    };
  }

  /* ---------- a cena ---------- */
  function Cena(cv, som, parado) {
    const g = cv.getContext("2d"), nova = () => { const c = document.createElement("canvas"); return [c, c.getContext("2d")] }, [ceu, gc] = nova(), [fx, gf] = nova(), [tu, gt] = nova();
    let W = 0, H = 0, D = 1, hz = 0, P = [], F = [], N = [], G = [], raf = 0, ult = 0, vivo = true, T = 0, prox = 700, luz = 0, corLuz = "#FFD166", festa = 0, ano = 0, topoAno = 0, ini = 0, contando = false;
    function mede() {
      W = innerWidth; H = innerHeight; D = Math.min(W * H > 9e5 ? 1.5 : 2, devicePixelRatio || 1); hz = H * .6;
      for (const c of [cv, ceu, fx, tu]) { c.width = Math.round(W * D); c.height = Math.round(H * D) } for (const x of [g, gc, gf, gt]) x.setTransform(D, 0, 0, D, 0, 0);
      /* céu, morros e lagoa: desenhados uma vez */
      let s = gc.createLinearGradient(0, 0, 0, hz); s.addColorStop(0, "#050817"); s.addColorStop(.55, "#0E1740"); s.addColorStop(1, "#2B2A66"); gc.fillStyle = s; gc.fillRect(0, 0, W, hz + 1);
      for (let i = 0; i < W * H / 5200; i++) { gc.globalAlpha = rnd(.15, .8); gc.fillStyle = "#fff"; gc.beginPath(); gc.arc(rnd(0, W), rnd(0, hz * .85), rnd(.4, 1.2), 0, 7); gc.fill() } gc.globalAlpha = 1;
      s = gc.createLinearGradient(0, hz, 0, H); s.addColorStop(0, "#1D2158"); s.addColorStop(.5, "#0B1033"); s.addColorStop(1, "#070A20"); gc.fillStyle = s; gc.fillRect(0, hz, W, H - hz);
      const morro = (cor, a, b, f) => { gc.fillStyle = cor; gc.beginPath(); gc.moveTo(0, hz); for (let x = 0; x <= W; x += 6) gc.lineTo(x, hz - a - b * Math.sin(x / W * f + a) - b * .4 * Math.sin(x / W * f * 2.7)); gc.lineTo(W, hz); gc.fill() }; morro("#1B1D50", H * .035, H * .018, 7); morro("#11143A", H * .016, H * .01, 11);
      for (let i = 0; i < 16; i++) { const x = rnd(0, W), y = hz - rnd(2, H * .012); gc.fillStyle = "#FFD98A"; gc.globalAlpha = .8; gc.fillRect(x, y, 1.6, 1.6); gc.globalAlpha = .18; gc.fillRect(x, hz + 2, 1.6, rnd(8, 22)) } gc.globalAlpha = 1;
      monta(); if (N.length) escreve(true);
    }
    function monta() {   // tamanho e lugar de cada um
      const pe = W / H < .85, chao = H - (pe ? 104 : 84), E = Math.min(H * (pe ? .235 : .33), W * .5), vaga = W * (pe ? .245 : .15), alt = pe ? [Math.min(H * .115, W * .235), Math.min(H * .112, W * .225), Math.min(H * .108, W * .215)] : [H * .2, H * .185, H * .175].map(x => Math.min(x, W * .13)); G = [];
      const linha = (L, h, y, meio, n) => L.forEach((lado, s) => lado.forEach((id, i) => { const esp = (W - meio) / 2 / lado.length, x = s ? W / 2 + meio / 2 + esp * (i + .5) : esp * (i + .5); G.push({ id, x, y, h, w: esp * (pe ? 1.62 : 1.3), n }) }));
      linha(FUNDO, alt[2], chao - alt[0] * (pe ? 1.36 : 1.06), pe ? W * .16 : W * .1, 0); linha(MEIO, alt[1], chao - alt[0] * (pe ? .68 : .52), pe ? W * .24 : vaga * 1.05, 1); G.push({ id: "enzola", x: W / 2, y: chao - 4, h: E, w: 999, n: 2 }); linha(FRENTE, alt[0], chao + 2, vaga, 2);
      G.forEach((p, i) => {
        const im = IM[p.id] && IM[p.id].i; if (!im) return; let h = p.h * (/^(c2|c4|x-padre|c9|lobo)$/.test(p.id) ? 1.12 : /^(c6|x-hamster|c12)$/.test(p.id) ? .86 : 1), w = h * im.naturalWidth / im.naturalHeight; if (w > p.w) { h *= p.w / w; w = p.w }
        p.lw = w; p.lh = h; p.f = i * 1.7; const [a, ga] = nova(), [b, gb] = nova(); a.width = b.width = Math.ceil(w * D); a.height = b.height = Math.ceil(h * D); ga.drawImage(im, 0, 0, a.width, a.height); gb.drawImage(a, 0, 0);
        gb.globalCompositeOperation = "source-atop"; gb.fillStyle = p.id === "enzola" ? "rgba(16,20,66,.42)" : "rgba(16,20,66,.62)"; gb.fillRect(0, 0, b.width, b.height); p.claro = a; p.escuro = b;
      });
    }
    /* pontos que formam o ano: cada algarismo sai de um foguete */
    function escreve(ja) {
      const [c, x] = nova(), t = String(ANO), tam = Math.min(W * .4, H * .25); c.width = Math.ceil(W); c.height = Math.ceil(tam * 1.2); x.font = `800 ${tam}px Figtree, Poppins, system-ui, sans-serif`; x.textBaseline = "middle"; let lg = [...t].map(d => x.measureText(d).width), so = lg.reduce((a, b) => a + b); const k = Math.min(1, W * .88 / so); if (k < 1) { x.font = x.font.replace(/[\d.]+px/, tam * k + "px"); lg = lg.map(v => v * k); so *= k }
      topoAno = H * (W / H < .85 ? .115 : .07); let X = (W - so) / 2; N = []; const passo = Math.max(4.4, tam * k / 27);
      [...t].forEach((d, n) => { x.clearRect(0, 0, c.width, c.height); x.fillStyle = "#fff"; x.fillText(d, X, c.height / 2); const I = x.getImageData(0, 0, c.width, c.height).data, cx = X + lg[n] / 2, cy = topoAno + c.height / 2; for (let j = 0, l = 0; j < c.height; j += passo * .87, l++) for (let i = l % 2 * passo / 2; i < c.width; i += passo) if (I[(Math.round(j) * c.width + Math.round(i)) * 4 + 3] > 140) N.push({ n, cx, cy, x: i, y: topoAno + j, r: passo * .3, f: Math.random() * 7, a: rnd(0, .16), k: (j / c.height) }); X += lg[n] }); if (!ja) ano = T;
    }
    const foguete = (x, y, o = {}) => { if (F.length > 14) return; F.push({ x0: x + rnd(-40, 40), x, y, t: 0, d: rnd(.75, 1), c: um(CORES), tipo: um(["bola", "bola", "anel", "ouro", "duplo", "palma"]), ...o }); som.sobe() };
    function estoura(f) {
      const e = Math.min(W, H * .75) / 390, q = parado ? 60 : 1; if (f.n != null) { N.forEach(p => { if (p.n === f.n) p.t0 = T + p.a }); festa = 1 }
      luz = Math.min(1, luz + .5); corLuz = f.c; som.estoura(f.n != null ? 1 : .7); const poe = (n, v, c, vida, o = {}) => { if (P.length > 1500) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.06, .06), r = o.anel ? 1 : Math.sqrt(rnd(.12, 1)); P.push({ x: f.x, y: f.y, vx: Math.cos(a) * v * r * e, vy: Math.sin(a) * v * r * e, l: vida * rnd(.8, 1.1), v: vida, c, g: o.g || 26, s: o.s || 1.5, b: o.b }) } };
      if (f.n != null) return poe(26, 150, "#FFE7A3", .8, { b: 1 }); const c2 = um(CORES);
      if (f.tipo === "anel") { poe(38, 150, f.c, 1.3, { anel: 1 }); poe(20, 60, c2, 1.1) } else if (f.tipo === "ouro") poe(76, 135, "#FFC95C", 2.4, { g: 48, s: 1.3, b: 1 }); else if (f.tipo === "duplo") { poe(56, 160, f.c, 1.5); poe(30, 80, c2, 1.3, { b: 1 }) } else if (f.tipo === "palma") poe(16, 165, f.c, 1.8, { anel: 1, s: 2.6, g: 60 }); else poe(74, 155, f.c, 1.6);
    }
    const rastro = (x, y, r, c, a) => { gf.globalAlpha = a; gf.fillStyle = c; gf.beginPath(); gf.arc(x, y, r, 0, 7); gf.fill(); if (y < hz) { gf.globalAlpha = a * .22; gf.fillRect(x - r, hz + (hz - y) * .3, r * 2, r * 3.4) } };
    function quadro(t) {
      if (!vivo) return; const dt = Math.min(.05, (t - (ult || t)) / 1000); ult = t; T += dt;
      if (ini) {
        const s = T - ini; if (!N.length && s > 2.6) { escreve(); const L = [0, 1, 2, 3].map(n => N.find(p => p.n === n)); L.forEach((p, n) => p && setTimeout(() => vivo && foguete(p.cx, p.cy, { n, d: .85, x0: p.cx, c: "#FFE7A3" }), n * 260)) }
        prox -= dt * 1000; if (prox <= 0 && !document.hidden) { const x = W * rnd(.08, .92), cheio = N.length; foguete(x, cheio ? H * um([rnd(.05, .1), rnd(.4, .5)]) : H * rnd(.1, .42)); prox = cheio ? rnd(480, 1150) : rnd(260, 560) }
      }
      gf.globalCompositeOperation = "destination-out"; gf.globalAlpha = 1; gf.fillStyle = `rgba(0,0,0,${lim(dt * 7.5, .05, .4)})`; gf.fillRect(0, 0, W, H); gf.globalCompositeOperation = "lighter";
      F = F.filter(f => { f.t += dt / f.d; const k = suave(Math.min(1, f.t)), x = f.x0 + (f.x - f.x0) * k, y = hz + (f.y - hz) * k; if (f.t >= 1) { estoura(f); return false } rastro(x, y, 1.7, "#FFE9B8", .9); return true });
      P = P.filter(p => { p.l -= dt; if (p.l <= 0) return false; const a = Math.exp(-1.9 * dt); p.vx *= a; p.vy = p.vy * a + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const q = p.l / p.v; rastro(p.x, p.y, p.s, p.c, p.b && q < .6 ? (Math.random() < .5 ? q : .1) : Math.min(1, q * 1.5)); return true });
      gf.globalAlpha = 1; luz = Math.max(0, luz - dt * 1.1); pinta(); raf = requestAnimationFrame(quadro);
    }
    function pinta() {
      g.drawImage(ceu, 0, 0, W, H); if (luz > .02) { g.globalAlpha = luz * .16; g.fillStyle = corLuz; g.fillRect(0, 0, W, H); g.globalAlpha = 1 } g.drawImage(fx, 0, 0, W, H);
      /* o ano */
      if (N.length) { g.globalCompositeOperation = "lighter"; for (const p of N) { if (p.t0 == null || T < p.t0) continue; const k = suave(Math.min(1, (T - p.t0) / .75)), x = p.cx + (p.x - p.cx) * k, y = p.cy + (p.y - p.cy) * k, b = parado ? 1 : .82 + .18 * Math.sin(T * 5 + p.f), c = `hsl(${46 - p.k * 14} 100% ${84 - p.k * 22}%)`; g.fillStyle = c; g.globalAlpha = .2 * b; g.beginPath(); g.arc(x, y, p.r * 2.5, 0, 7); g.fill(); g.globalAlpha = b; g.beginPath(); g.arc(x, y, p.r * 1.12, 0, 7); g.fill() } g.globalAlpha = 1; g.globalCompositeOperation = "source-over" }
      /* a turma */
      gt.clearRect(0, 0, W, H); const base = N.length && festa ? .5 : .28, cl = lim(base + luz * .6, 0, 1);
      const gramado = (y, cor) => { gt.fillStyle = cor; gt.beginPath(); gt.moveTo(0, H); for (let x = 0; x <= W + 10; x += 10) gt.lineTo(x, y + Math.sin(x / W * 3.14) * -H * .012 + Math.sin(x * .9) * 1.5); gt.lineTo(W, H); gt.fill() };
      gramado((G[0] || { y: H }).y - (G[0] ? G[0].h * .3 : 0), "#10163F"); let camada = 0, yAnt = 0;
      for (const p of G) {
        if (!p.claro) continue; const e = p.id === "enzola"; if (p.n !== camada) { gramado(yAnt - Math.max(5, p.h * .06), camada ? "#0C1235" : "#0E153B"); camada = p.n } yAnt = p.y; const pulo = parado ? 0 : festa ? Math.abs(Math.sin(T * (e ? 4.2 : 4.8) + p.f)) * p.lh * (e ? .045 : .085) : 0, gira = parado ? 0 : festa ? Math.sin(T * 2.4 + p.f) * .055 : Math.sin(T * 1.1 + p.f) * .025;
        gt.save(); gt.translate(p.x, p.y - pulo); gt.rotate(gira); gt.drawImage(p.escuro, -p.lw / 2, -p.lh, p.lw, p.lh); gt.globalAlpha = cl; gt.drawImage(p.claro, -p.lw / 2, -p.lh, p.lw, p.lh); gt.restore();
      }
      if (luz > .02) { gt.globalCompositeOperation = "source-atop"; gt.globalAlpha = luz * .2; gt.fillStyle = corLuz; gt.fillRect(0, 0, W, H); gt.globalCompositeOperation = "source-over"; gt.globalAlpha = 1 }
      g.drawImage(tu, 0, 0, W, H); const y = (G[G.length - 1] || { y: H }).y - 12; g.fillStyle = "#0A1130"; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + Math.sin(x * .7) * 2.4 + Math.sin(x * .13) * 3); g.lineTo(W, H); g.fill();
    }
    const tam = () => { mede(); if (parado) pinta() }; mede(); addEventListener("resize", tam);
    if (parado) { escreve(); N.forEach(p => { p.t0 = -9 }); festa = 1; luz = .5; for (const [x, y, tipo] of [[.14, .42, "bola"], [.84, .44, "duplo"], [.5, .5, "anel"], [.82, .06, "bola"]]) { estoura({ x: W * x, y: H * y, c: um(CORES), tipo }); for (let i = 0; i < 26; i++) P.forEach(p => { p.vx *= .97; p.vy *= .97; p.x += p.vx * .03; p.y += p.vy * .03; rastro(p.x, p.y, p.s, p.c, .16 + i * .012) }); P = [] } gf.globalAlpha = 1; pinta() } else raf = requestAnimationFrame(quadro);
    return { comeca() { if (!ini) { ini = T || .001; prox = 0 } }, toque(x, y) { if (!parado && ini && y < hz) foguete(x, Math.max(20, y), {}) }, para() { vivo = false; cancelAnimationFrame(raf); removeEventListener("resize", tam) } };
  }

  /* ---------- a tela ---------- */
  function mostra(conta, depois) {
    if (aberta()) return; const parado = calmo(), som = Som(), w = document.createElement("div"); w.id = "virada"; w.className = "virada"; w.tabIndex = -1; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", `Feliz ${ANO}! A turma do Jogos Enzola assistindo aos fogos na lagoa`);
    w.innerHTML = `<canvas aria-hidden="true"></canvas><button class="vr-som" type="button"></button><div class="vr-n" role="timer" aria-live="assertive" hidden></div><div class="vr-t" hidden><h1>Feliz Ano Novo!</h1><p></p></div><button class="btn vr-go" type="button" hidden>Começar ${ANO}</button>`;
    document.body.append(w); document.documentElement.classList.add("splash-on"); const q = s => w.querySelector(s), nm = typeof user !== "undefined" && user && typeof profile !== "undefined" && profile && !(typeof ehConv === "function" && ehConv()) ? nick() : ""; q(".vr-t p").textContent = nm ? `${nm}, obrigado por fazer parte do Jogos Enzola.` : "Do Enzola e de toda a turma.";
    const botao = () => { q(".vr-som").innerHTML = `${ic(som.quer ? "music" : "mute")}<span>${som.on ? "Som ligado" : som.quer ? "Toque para ouvir" : "Som desligado"}</span>` }; som.liga(); botao(); const bT = setInterval(botao, 400);
    let cena = null, fechou = false, tT = [];
    const festa = () => { if (fechou) return; q(".vr-n").hidden = true; if (!TESTE) lsSet(K, 1); if (cena) cena.comeca(); const v = parado ? 0 : 5400; tT.push(setTimeout(() => { q(".vr-t").hidden = false }, v), setTimeout(() => { q(".vr-go").hidden = false; q(".vr-go").focus({ preventScroll: true }) }, parado ? 0 : 6200)) };
    const sai = () => {
      if (fechou) return; fechou = true; if (!TESTE) lsSet(K, 1); tT.forEach(clearTimeout); clearInterval(bT); document.removeEventListener("keydown", tecla, true); som.fecha(); w.classList.add("out");
      setTimeout(() => { if (cena) cena.para(); w.remove(); document.documentElement.classList.remove("splash-on"); if (depois) depois() }, parado ? 50 : 420);
    };
    const tecla = e => { if (e.key === "Escape") { e.preventDefault(); sai() } else if (e.key === "Tab") { const L = [...w.querySelectorAll("button:not([hidden])")], i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus() } };
    document.addEventListener("keydown", tecla, true); w.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) { som.liga(); if (cena) cena.toque(e.clientX, e.clientY); return } if (b.classList.contains("vr-go")) sai(); else { som.troca(); setTimeout(botao, 60) } }); w.focus({ preventScroll: true });
    if (conta) { const n = q(".vr-n"); let a = -1; const passa = () => { if (fechou) return; const f = Math.ceil((conta - agora()) / 1000); if (f <= 0) { som.bipe(0); return festa() } if (f !== a) { a = f; n.hidden = false; n.innerHTML = `<b>${f}</b>`; som.bipe(1) } tT.push(setTimeout(passa, 60)) }; passa() }
    Promise.race([carrega(), new Promise(r => setTimeout(r, 6000))]).then(() => (document.fonts ? Promise.race([document.fonts.load("800 40px Figtree").catch(() => 0), new Promise(r => setTimeout(r, 800))]) : 0)).then(() => { if (fechou) return; cena = Cena(q("canvas"), som, parado); w.classList.add("ok"); if (!conta || agora() >= conta) festa() });
  }
  const noPeriodo = () => agora() >= ZERO && agora() < FIM && !lsGet(K), ocupado = () => !!document.querySelector("#modal .ovl,.welcome,.call-on") || /^#minigames\/./.test(location.hash) || (typeof sl !== "undefined" && !!sl.call) || (typeof AK !== "undefined" && AK.run);
  /* chamada ao entrar no site. Devolve true se tomou a frente da tela de abertura */
  function entra(abertura) { if (TESTE || noPeriodo()) { mostra(0, abertura); return true } return false }
  /* quem já está no site: contagem nos últimos 10 segundos. No meio de um jogo ou chamada, espera a pessoa terminar */
  if (Date.now() > ZERO - 864e5 && Date.now() < FIM) {
    acerta(); setInterval(() => { if (Math.abs(ZERO - agora()) < 36e5) acerta() }, 6e5); setTimeout(carrega, 9000);
    let lugar = null; setInterval(() => { if (aberta() || document.hidden || lsGet(K)) return; const f = ZERO - agora(); if (f > 0 && f <= 10400 && !ocupado()) mostra(ZERO); else if (f <= 0 && agora() < FIM && performance.now() > 8000 && !ocupado()) mostra(0) }, 400);
  }
  return { entra, mostra, aberta, visto: () => aberta() || !!lsGet(K) };
})();
