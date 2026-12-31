/* Jogos Enzola — Enzola Story (Minigames): as historinhas do Enzola que saíram no Instagram, agora jogáveis.
   Cada história = prévia (o vídeo original, sem o áudio) + conversas com as mesmas frases + minijogos na ordem do vídeo.
   Cenários e objetos: pasta story/ (recortados dos vídeos). Vídeos: videos/story-*.mp4 (GitHub Pages, window.MEDIA_HOST). Música e efeitos são feitos na hora, aqui. */
(function () {
  const W = 400, H = 500, clamp = (v, a, b) => v < a ? a : v > b ? b : v, R = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2, pega = a => a[Math.random() * a.length | 0], lerp = (a, b, t) => a + (b - a) * t;
  const im = n => mgImg(n.includes("/") ? n : "story/" + n + ".webp"), ENZ = "jogos/enzola.webp";
  let cv = null, x = null, T = null, para = null, raiz = null, reduz = false;

  /* ---------- música original e efeitos ---------- */
  const som = () => lsGet("ark-som") !== false; let ac = null, mus = null, vol = null;
  function audio() { if (!som()) return null; try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); vol = ac.createGain(); vol.connect(ac.destination) } if (ac.state === "suspended") ac.resume(); return ac } catch (e) { return null } }
  function nota(f, t, d, v, tipo = "triangle", f2) { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d); g.gain.setValueAtTime(.0001, a); g.gain.linearRampToValueAtTime(v, a + .01); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g).connect(vol); o.start(a); o.stop(a + d + .03) }
  function ruido(d, v, f = 900, f2 = 120, tipo = "lowpass") { const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(), a = ac.currentTime; s.buffer = b; q.type = tipo; q.frequency.setValueAtTime(f, a); q.frequency.exponentialRampToValueAtTime(f2, a + d); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.0001, a + d); s.connect(q).connect(g).connect(vol); s.start(a) }
  const FX = { boom: () => { ruido(.9, .32, 1400, 60); nota(90, 0, .6, .2, "sine", 30) }, agua: () => ruido(.35, .16, 2600, 500, "bandpass"), laser: () => nota(1300, 0, .45, .06, "sawtooth", 160), arma: () => nota(180, 0, .9, .035, "square", 700), joga: () => ruido(.16, .1, 600, 2400, "bandpass"), bate: () => { ruido(.12, .2, 1800, 300); nota(210, 0, .16, .12, "square", 70) }, fala: () => { nota(R(150, 175), 0, .07, .05, "square"); nota(R(120, 150), .08, .09, .05, "square") }, ok: () => { nota(660, 0, .1, .06); nota(990, .09, .16, .06) }, nao: () => nota(200, 0, .3, .08, "sawtooth", 90), sopro: () => ruido(.25, .12, 1200, 400, "bandpass"), surpresa: () => { [0, 4, 7, 12, 16, 19].forEach((s, i) => nota(392 * 2 ** (s / 12), i * .06, .5, .06, "square")); ruido(.5, .12, 5000, 900, "highpass") }, clic: () => nota(1500, 0, .04, .08, "square"), freio: () => ruido(.3, .08, 3000, 1500, "bandpass"), hihi: () => [0, .09, .18].forEach((t, i) => nota(880 - i * 90, t, .07, .03, "sine")) };
  const fx = k => { if (!document.hidden && audio()) try { FX[k]() } catch (e) { } };
  /* cada clima: [bpm, acordes (semitons a partir de lá grave), melodia, timbre] */
  const CLIMA = { heroi: [132, [[0, 7, 12, 15], [-4, 3, 8, 12], [3, 10, 15, 19], [-2, 5, 10, 14]], [12, null, 15, 19, null, 17, 15, null, 14, null, 15, 12], "square"], fogo: [116, [[0, 7, 12], [1, 8, 13], [0, 7, 12], [-2, 5, 10]], [12, 12, null, 13, 12, null, 10, null], "sawtooth"], ninar: [76, [[3, 10, 15, 19], [0, 7, 12, 15], [-4, 3, 8, 12], [-2, 5, 10, 14]], [27, null, 24, null, 22, null, 19, null], "sine"], misterio: [88, [[0, 7, 12], [0, 8, 12], [-1, 6, 11], [0, 7, 12]], [null, null, 24, null, null, 23, null, null], "sine"], festa: [138, [[3, 7, 10, 15], [8, 12, 15, 20], [10, 14, 17, 22], [3, 7, 10, 15]], [15, 19, 22, null, 24, 22, 19, null, 20, 24, 27, 22], "square"], calma: [92, [[3, 10, 15, 19], [8, 12, 15, 20], [0, 7, 12, 15], [10, 14, 17]], [19, null, 22, 24, null, 22, null, 19], "triangle"] };
  function toca(k) { if (mus && mus.k === k) return; cala(); if (!CLIMA[k] || !audio()) return; const [bpm, ac_, mel, tb] = CLIMA[k], p = 30 / bpm; let i = 0, prox = ac.currentTime + .06; const forte = tb === "sine" ? .05 : .022; mus = { k, id: setInterval(() => { if (document.hidden || !som()) { prox = Math.max(prox, ac.currentTime + .1); return } while (prox < ac.currentTime + .3) { const t = prox - ac.currentTime, c = ac_[(i >> 3) % ac_.length], hz = s => 110 * 2 ** (s / 12); if (i % 4 === 0) nota(hz(c[0]) / 1, t, p * 3.2, .07, "triangle"); if (tb !== "sine") nota(hz(c[i % c.length] + 12), t, p * .9, .018, "triangle"); else if (i % 2 === 0) nota(hz(c[(i >> 1) % c.length] + 12), t, p * 2.4, .026, "sine"); const m = mel[i % mel.length]; if (m != null && (i >> 5) % 2 === 0) nota(hz(m + 12), t, p * 1.6, forte, tb); if (k !== "ninar" && k !== "misterio" && k !== "calma" && i % 4 === 2) nota(5200, t, .03, .01, "square"); prox += p; i++ } }, 90) } }
  function cala() { if (mus) clearInterval(mus.id); mus = null }

  /* ---------- desenho ---------- */
  function fundo(n, o = {}) { const i = im(n), z = o.z || 1, fxx = o.fx == null ? .5 : o.fx, fy = o.fy == null ? .5 : o.fy; if (!i.naturalWidth) { x.fillStyle = "#101a36"; return x.fillRect(0, 0, W, H) } const k = Math.max(W / i.naturalWidth, H / i.naturalHeight) * z, w = i.naturalWidth * k, h = i.naturalHeight * k; x.drawImage(i, -(w - W) * fxx, -(h - H) * fy, w, h); T.fd = { k, ox: -(w - W) * fxx, oy: -(h - H) * fy } }
  function spr(n, cx, pe, w, o = {}) { const i = im(n); if (!i.naturalWidth) return; const h = w * i.naturalHeight / i.naturalWidth; x.save(); x.translate(cx, pe - (o.meio ? 0 : h / 2)); if (o.rot) x.rotate(o.rot); if (o.flip) x.scale(-1, 1); if (o.a != null) x.globalAlpha = o.a; x.drawImage(mgSprite(i, w * (T ? T.px : 2)), -w / 2, -h / 2, w, h); x.restore(); return h }
  const tx = (s, px, py, tam, cor = "#fff", o = {}) => { x.font = `${o.p || 800} ${tam}px Roboto,"Figtree",system-ui,sans-serif`; x.textAlign = o.al || "center"; x.textBaseline = "middle"; if (o.b !== 0) { x.lineWidth = o.b || tam * .22; x.lineJoin = "round"; x.strokeStyle = o.bc || "rgba(5,8,24,.85)"; x.strokeText(s, px, py) } x.fillStyle = cor; x.fillText(s, px, py) };
  /* balão branco de borda preta, igual ao dos vídeos */
  function balao(s, cx, cy, ax, ay, k = 1) {
    x.save(); x.font = '600 19px Roboto,"Figtree",system-ui,sans-serif'; const L = []; let l = ""; for (const p of s.split(" ")) { const t = l ? l + " " + p : p; if (x.measureText(t).width > 176 && l) { L.push(l); l = p } else l = t } L.push(l);
    const w = Math.max(...L.map(t => x.measureText(t).width)), rx = Math.max(52, w * .64 + 16), ry = Math.max(34, L.length * 12.5 * 1.32 + 14); cx = clamp(cx, rx + 6, W - rx - 6); x.translate(cx, cy); x.scale(k, k); ax -= cx; ay -= cy; const an = Math.atan2(ay, ax * ry / rx), D = Math.min(1, (ry + 34) / Math.max(1, Math.hypot(ax, ay))); const px = ax * D, py = ay * D;
    const c = () => { x.beginPath(); x.ellipse(0, 0, rx, ry, 0, an + .2, an - .2 + TAU); x.lineTo(px, py); x.closePath() }; x.lineJoin = "round"; c(); x.lineWidth = 9; x.strokeStyle = "#000"; x.stroke(); x.fillStyle = "#fff"; x.fill(); x.fillStyle = "#111"; x.textAlign = "center"; x.textBaseline = "middle"; L.forEach((t, i) => x.fillText(t, 0, (i - (L.length - 1) / 2) * 24 + 1)); x.restore()
  }
  const barra = (px, py, w, v, cor, r) => { x.fillStyle = "rgba(5,8,24,.7)"; x.beginPath(); x.roundRect(px - 3, py - 3, w + 6, 16, 8); x.fill(); if (v > .01) { x.fillStyle = cor; x.beginPath(); x.roundRect(px, py, w * clamp(v, 0, 1), 10, 5); x.fill() } if (r) tx(r, px + w / 2, py + 5, 11, "#fff", { b: 3 }) };
  const coracoes = (n, m, px, py) => { for (let i = 0; i < m; i++) tx("❤️", px + i * 24, py, 18, "#fff", { b: 0 }), i >= n && (x.fillStyle = "rgba(8,12,30,.72)", x.beginPath(), x.arc(px + i * 24, py, 11, 0, TAU), x.fill()) };
  const P = []; const part = (n, f) => { for (let i = 0; i < n && P.length < 260; i++) P.push({ t: 0, v: .8, g: 0, r: 3, c: "#fff", vx: 0, vy: 0, ...f(i) }) };
  function parts(dt) { for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.t > p.v) { P.splice(i, 1); continue } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt } }
  function desP() { for (const p of P) { const k = 1 - p.t / p.v; x.globalAlpha = clamp(k * 1.6, 0, 1); x.fillStyle = p.c; if (p.q) { x.save(); x.translate(p.x, p.y); x.rotate(p.t * p.q); x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore() } else { x.beginPath(); x.arc(p.x, p.y, p.r * (p.cr ? 2 - k : k), 0, TAU); x.fill() } } x.globalAlpha = 1 }
  const FOGO = ["#fff3b0", "#ffc531", "#ff7a1a", "#e8321a"], CONF = ["#ff5c8a", "#ffd43b", "#4dd4ff", "#7ee787", "#b98bff", "#ff9f43"];
  const faisca = (px, py, n = 16, cs = FOGO, f = 180) => part(n, () => { const a = R(0, TAU), v = R(f * .3, f); return { x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(2, 6), v: R(.4, .9), c: pega(cs), g: 90 } });
  const confete = n => part(n, () => ({ x: R(0, W), y: R(-60, -5), vx: R(-30, 30), vy: R(70, 190), r: R(3, 6), v: R(2, 3.6), c: pega(CONF), q: R(-7, 7) }));
  function chama(px, py, s, t, f = 0) { x.save(); x.translate(px, py); x.globalCompositeOperation = "lighter"; for (let i = 0; i < 3; i++) { const h = s * (1.5 - i * .38) * (1 + .1 * Math.sin(t * 11 + f + i)), w = s * (.62 - i * .16), b = Math.sin(t * 7 + f + i) * s * .13; x.fillStyle = ["rgba(255,72,12,.62)", "rgba(255,150,20,.72)", "rgba(255,238,150,.85)"][i]; x.beginPath(); x.moveTo(b, -h); x.bezierCurveTo(w * .5 + b, -h * .55, w * 1.15, -h * .3, w * .75, 0); x.quadraticCurveTo(0, s * .22, -w * .75, 0); x.bezierCurveTo(-w * 1.15, -h * .3, -w * .4 + b, -h * .5, b, -h); x.fill() } x.restore() }
  /* colchão no chão da cabana (é onde o Canguru vai dormir) */
  function cama() { x.fillStyle = "rgba(0,0,0,.35)"; x.beginPath(); x.ellipse(292, 484, 122, 14, 0, 0, TAU); x.fill(); x.fillStyle = "#c9b48f"; x.beginPath(); x.roundRect(168, 372, 250, 114, 16); x.fill(); const q = x.createLinearGradient(0, 356, 0, 470); q.addColorStop(0, "#d9c9a6"); q.addColorStop(1, "#f3e8d0"); x.fillStyle = q; x.beginPath(); x.roundRect(168, 356, 250, 114, 16); x.fill(); x.fillStyle = "#b5483c"; for (let i = 0; i < 4; i++) x.fillRect(186 + i * 30, 356, 11, 114); x.fillStyle = "rgba(60,35,15,.25)"; x.beginPath(); x.roundRect(328, 370, 72, 92, 20); x.fill(); x.fillStyle = "#fffaf0"; x.beginPath(); x.roundRect(328, 364, 72, 92, 20); x.fill() }
  const cabana = () => { fundo("cabana", { fx: .72 }); cama() };
  const treme = f => { if (!reduz) T.tr = Math.max(T.tr, f) };

  /* ====================== MINIJOGOS ======================
     Cada um devolve { dica, clima, step(dt), draw(), down?, move?, up?, fim: 0..3 (estrelas) ou falha: "texto" } */
  const p = () => T.p;

  /* ---- O fim do mundo 1: helicóptero na cidade em chamas ---- */
  function voo() {
    const g = { dica: "Arraste para pilotar. Desvie do fogo e resgate os amigos!", clima: "heroi", t: 0, x: 95, y: 230, v: Math.min(5, 3 + (T.tent || 0)), inv: 0, m: [], am: [], pegos: 0, prox: 1.2, DUR: 26 }, AM = [["loja/p-x-pato.webp", 5, "Quack!"], ["canguru", 12, "Socorro!"], ["loja/p-c9.webp", 19, "Aqui!"]];
    g.step = dt => {
      g.t += dt; g.inv -= dt; const q = p(); if (q.on) { g.x += (clamp(q.x, 60, 330) - g.x) * Math.min(1, dt * 6); g.y += (clamp(q.y - 46, 60, 400) - g.y) * Math.min(1, dt * 6) }
      if (g.t < g.DUR - 2 && (g.prox -= dt) < 0) { const f = g.t / g.DUR; g.prox = R(.85, 1.3) - f * .35; const cai = Math.random() < .45; g.m.push(cai ? { x: R(200, 520), y: -40, vx: -R(90, 150), vy: R(130, 200) + f * 50, r: R(15, 22) } : { x: W + 40, y: clamp(g.y + R(-110, 110), 50, 400), vx: -R(170, 240) - f * 70, vy: R(-14, 14), r: R(16, 26) }) }
      for (const a of AM) if (!a.ok && g.t > a[1]) { a.ok = 1; g.am.push({ n: a[0], s: a[2], x: W + 50, y: R(120, 350), t: 0 }) }
      for (let i = g.m.length; i--;) { const m = g.m[i]; m.x += m.vx * dt; m.y += m.vy * dt; if (Math.random() < dt * 26) part(1, () => ({ x: m.x + R(-5, 5), y: m.y + R(-5, 5), vx: -m.vx * .2, vy: -m.vy * .15, r: m.r * .6, v: .5, c: pega(FOGO) })); if (m.x < -60 || m.y > H + 40) { g.m.splice(i, 1); continue } if (g.inv < 0 && Math.abs(m.x - g.x) < 36 + m.r * .4 && Math.abs(m.y - g.y) < 15 + m.r * .4) { g.m.splice(i, 1); g.v--; g.inv = 1.4; fx("boom"); AK.vib(60); treme(10); faisca(m.x, m.y, 24); if (g.v <= 0) g.falha = "O helicóptero caiu!" } }
      for (let i = g.am.length; i--;) { const a = g.am[i]; a.t += dt; a.x -= 74 * dt; a.y += Math.sin(a.t * 2) * 22 * dt; if (Math.hypot(a.x - g.x, a.y - g.y) < 62) { g.am.splice(i, 1); g.pegos++; fx("ok"); AK.vib(20); faisca(a.x, a.y, 18, CONF) } else if (a.x < -50) { g.am.splice(i, 1); fx("nao") } }
      if (g.t > g.DUR) { g.fim = Math.max(1, g.pegos); T.hist.amigos = g.pegos }
    };
    g.draw = () => {
      const i = im("cidade"); if (i.naturalWidth) { const w = H * i.naturalWidth / i.naturalHeight, o = (g.t * 62) % (w * 2); for (let k = 0; k < 3; k++) { const px = k * w - o; if (px > W || px < -w) continue; x.save(); if (k % 2) { x.translate(px + w, 0); x.scale(-1, 1) } else x.translate(px, 0); x.drawImage(i, 0, 0, w + 1, H); x.restore() } if (3 * w - o < W) { x.save(); x.translate(3 * w - o + w, 0); x.scale(-1, 1); x.drawImage(i, 0, 0, w + 1, H); x.restore() } }
      for (const a of g.am) { x.fillStyle = "rgba(255,255,255,.2)"; x.beginPath(); x.arc(a.x, a.y, 42 + Math.sin(a.t * 6) * 3, 0, TAU); x.fill(); spr(a.n, a.x, a.y, a.n === "canguru" ? 34 : 58, { meio: 1 }); if (a.t < 2.4) balao(a.s, a.x - 10, a.y - 84, a.x, a.y - 30, .72) }
      desP(); for (const m of g.m) { const gr = x.createRadialGradient(m.x, m.y, 2, m.x, m.y, m.r * 1.7); gr.addColorStop(0, "#fff6c9"); gr.addColorStop(.35, "#ffb02e"); gr.addColorStop(.7, "rgba(240,70,20,.75)"); gr.addColorStop(1, "rgba(200,30,10,0)"); x.fillStyle = gr; x.beginPath(); x.arc(m.x, m.y, m.r * 1.7, 0, TAU); x.fill() }
      if (g.inv < 0 || Math.floor(g.inv * 12) % 2) spr("heli", g.x, g.y, 150, { meio: 1, flip: 1, rot: clamp((p().on ? p().y - 46 - g.y : 0) / 500, -.16, .16) + Math.sin(g.t * 3) * .02 });
      coracoes(g.v, Math.max(3, g.v), 24, 26); barra(150, 21, 176, g.t / g.DUR, "#ffd43b", "Espaço"); tx(`${g.pegos}/3`, W - 32, 26, 17, "#7ee787")
    };
    g.dbg = () => { g.t = g.DUR; g.pegos = 3 }; return g;
  }
  /* ---- O fim do mundo 2: cadeirada no OVNI ---- */
  function ovni() {
    const g = { dica: "Arraste na direção do OVNI e solte para jogar a cadeira.", clima: "heroi", t: 0, terra: 4, hp: 10, u: { x: 290, y: 90 }, c: [], rec: 0, carga: 0, prox: 3.4, raio: 0, dano: 0, bum: 0, mira: null };
    const E = { x: 176, y: 372 };
    g.step = dt => {
      g.t += dt; g.rec -= dt; g.dano -= dt; g.raio -= dt; if (g.bum) { g.bum += dt; if (Math.random() < dt * 9) faisca(g.u.x + R(-60, 60), g.u.y + R(-40, 50), 10); if (g.bum > 2.2) g.fim = g.terra >= 3 ? 3 : g.terra === 2 ? 2 : 1; return }
      const f = 1 - g.hp / 10, s = .8 + f * .9; g.fa = (g.fa || 0) + dt * s * (g.carga > 0 ? .25 : 1); g.u.x = 255 + Math.sin(g.fa) * 92; g.u.y = 98 + Math.sin(g.fa * 1.7) * 34;
      if (g.carga > 0) { g.carga -= dt; if (g.carga <= 0) { g.raio = .5; g.terra--; fx("laser"); fx("boom"); AK.vib(80); treme(12); faisca(95, 300, 26); g.prox = R(2.3, 3.1) - f; if (g.terra <= 0) g.falha = "O OVNI acabou com a Terra!" } } else if ((g.prox -= dt) < 0) { g.carga = 1.5 - f * .35; fx("arma") }
      for (let i = g.c.length; i--;) { const c = g.c[i]; c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 11; if (Math.abs(c.x - g.u.x) < 68 && Math.abs(c.y - g.u.y) < 27) { const forte = g.carga > 0; g.c.splice(i, 1); g.hp -= forte ? 2 : 1; g.dano = .3; fx("bate"); AK.vib(30); treme(5); faisca(c.x, c.y, 16); g.msg = [forte ? "RAIO CANCELADO!" : pega(["CADEIRADA!", "TOMA!", "POW!"]), g.t]; if (forte) { g.carga = 0; g.prox = R(2.2, 3) } if (g.hp <= 0) { g.bum = .01; g.carga = 0; fx("boom"); treme(16); T.hist.bum = 1 } } else if (c.x < -60 || c.x > W + 60 || c.y < -60 || c.y > H + 60) g.c.splice(i, 1) }
    };
    g.down = () => { g.mira = { x: p().x, y: p().y } };
    g.up = () => { const m = g.mira; g.mira = null; if (!m || g.bum || g.rec > 0) return; let dx = p().x - m.x, dy = p().y - m.y; if (Math.hypot(dx, dy) < 14) { dx = p().x - E.x - 40; dy = p().y - E.y + 40 } const d = Math.hypot(dx, dy) || 1; g.c.push({ x: E.x + 40, y: E.y - 40, vx: dx / d * 460, vy: dy / d * 460, r: 0 }); g.rec = .5; fx("joga") };
    g.draw = () => {
      x.fillStyle = "#03040c"; x.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { x.globalAlpha = .35 + .5 * Math.abs(Math.sin(g.t * .8 + i)); x.fillStyle = "#fff"; x.fillRect((i * 97.3) % W, (i * 61.7) % H, i % 7 ? 1.4 : 2.4, i % 7 ? 1.4 : 2.4) } x.globalAlpha = 1;
      spr("terra", 92, 490, 290); if (g.terra < 4 && !g.bum) for (let i = 0; i < 4 - g.terra; i++) chama(50 + i * 46, 330 + (i % 2) * 46, 24, g.t, i);
      const u = g.u; if (g.carga > 0) { const k = 1 - g.carga / 1.5; x.setLineDash([5, 7]); x.strokeStyle = `rgba(255,90,80,${.25 + k * .5})`; x.lineWidth = 2; x.beginPath(); x.moveTo(u.x, u.y + 22); x.lineTo(95, 300); x.stroke(); x.setLineDash([]); x.fillStyle = `rgba(255,70,60,${.4 + k * .5})`; x.beginPath(); x.arc(u.x, u.y + 24, 6 + k * 16 + Math.sin(g.t * 30) * 2, 0, TAU); x.fill() }
      if (g.raio > 0) { x.lineCap = "round"; [[16, "rgba(255,50,40,.45)"], [7, "#ff6a5a"], [2.5, "#fff"]].forEach(([w, c]) => { x.strokeStyle = c; x.lineWidth = w * (g.raio / .5 + .3); x.beginPath(); x.moveTo(u.x, u.y + 22); x.lineTo(95, 300); x.stroke() }) }
      if (g.bum < .5) spr("ovni", u.x + (g.dano > 0 ? R(-4, 4) : 0), u.y, 160, { meio: 1, rot: Math.sin(g.t * 2) * .05 + (g.dano > 0 ? .1 : 0) }); if (g.bum) spr("explosao", u.x, u.y + 10, 130 + g.bum * 110, { meio: 1, a: clamp(2.3 - g.bum, 0, 1), rot: g.bum * .2 });
      spr(ENZ, E.x, E.y + 74, 124, { rot: g.rec > .2 ? .12 : Math.sin(g.t * 2) * .03 }); if (g.rec <= 0 && !g.bum) spr("cadeira", E.x + 64, E.y - 2, 38, { meio: 1, rot: .2 }); for (const c of g.c) spr("cadeira", c.x, c.y, 42, { meio: 1, rot: c.r });
      if (g.mira && p().on) { const dx = p().x - g.mira.x, dy = p().y - g.mira.y, d = Math.hypot(dx, dy); if (d > 14) for (let i = 1; i < 11; i++) { x.fillStyle = `rgba(255,255,255,${.9 - i * .07})`; x.beginPath(); x.arc(E.x + 40 + dx / d * i * 26, E.y - 40 + dy / d * i * 26, 3.4, 0, TAU); x.fill() } }
      desP(); if (g.msg && g.t - g.msg[1] < .8) tx(g.msg[0], 200, 190 - (g.t - g.msg[1]) * 30, 26, "#ffd43b"); tx("Terra", 32, 26, 14, "#9fd0ff"); for (let i = 0; i < 4; i++) tx("🌎", 66 + i * 22, 26, 16, "#fff", { b: 0 }), i >= g.terra && (x.fillStyle = "rgba(3,4,12,.75)", x.fillRect(55 + i * 22, 14, 22, 24)); barra(232, 21, 144, g.hp / 10, "#6ee76b", "OVNI")
    };
    g.dbg = () => { g.hp = 0; g.bum = 2.3 }; return g;
  }

  /* ---- Casa em chamas 1: apagar a cozinha ---- */
  function cozinha() {
    const g = { dica: "Toque nas chamas para jogar água. Não deixe chegar no filhote!", clima: "fogo", t: 0, calor: 0, max: 0, f: [], b: 3, rb: 0, ag: [], DUR: 28, prox: .2 }, PT = [[170, 250], [235, 215], [300, 190], [350, 260], [205, 330], [270, 300], [330, 350], [235, 410], [300, 430], [370, 420], [165, 440]];
    g.step = dt => {
      g.t += dt; const d = g.t / g.DUR; g.rb += dt; if (g.b < 3 && g.rb > .48) { g.b++; g.rb = 0 }
      if ((g.prox -= dt) < 0 && g.t < g.DUR - 1.5) { g.prox = R(.75, 1.15) - d * .4; const L = PT.filter(q => !g.f.some(f => Math.hypot(f.x - q[0], f.y - q[1]) < 40)); if (L.length) { const q = pega(L); g.f.push({ x: q[0] + R(-8, 8), y: q[1] + R(-6, 6), s: .25, i: R(0, 9) }) } }
      let q = 0; for (const f of g.f) { f.s = Math.min(1.25, f.s + dt * (.17 + d * .1)); q += f.s > .55 ? (f.s - .35) * (f.x < 220 ? 1.5 : 1) : 0 } g.calor = clamp(g.calor + (q > 0 ? q * 5.2 : -9) * dt, 0, 100); g.max = Math.max(g.max, g.calor);
      if (Math.random() < dt * 14) part(1, () => ({ x: R(120, W), y: H, vx: R(-14, 14), vy: -R(60, 160), r: R(1, 3), v: R(1, 2.4), c: pega(FOGO) }));
      for (let i = g.ag.length; i--;) { const a = g.ag[i]; a.t += dt * 3.4; if (a.t >= 1) { g.ag.splice(i, 1); fx("agua"); part(20, () => ({ x: a.x + R(-14, 14), y: a.y + R(-20, 6), vx: R(-120, 120), vy: R(-170, 10), g: 420, r: R(2, 6), v: R(.3, .7), c: pega(["#9be7f0", "#d5f7fb", "#6cc7d6"]) })); let n = 0; for (const f of g.f) if (Math.hypot(f.x - a.x, f.y - 14 - a.y) < 62) { f.s -= .85; n++ } if (n) { part(6, () => ({ x: a.x + R(-20, 20), y: a.y, vy: -R(30, 70), r: R(8, 16), v: 1, c: "rgba(230,235,240,.35)", cr: 1 })); g.f = g.f.filter(f => f.s > .12) } } }
      if (g.calor >= 100) g.falha = "Ficou quente demais!"; if (g.t > g.DUR) g.fim = g.max < 45 ? 3 : g.max < 78 ? 2 : 1
    };
    g.down = () => { if (g.b <= 0) return fx("nao"); g.b--; g.rb = 0; g.ag.push({ x: p().x, y: p().y, t: 0 }); fx("joga") };
    g.draw = () => {
      fundo("cozinha", { fx: .3 }); const d = T.fd; for (const f of [...g.f].sort((a, b) => a.y - b.y)) chama(f.x, f.y, 44 * f.s + 10, g.t, f.i); for (const a of g.ag) { const px = lerp(360, a.x, a.t), py = lerp(480, a.y, a.t) - Math.sin(a.t * Math.PI) * 60; spr("balde", px, py, 76, { meio: 1, rot: -a.t * 2 }) } desP();
      if (g.calor > 60) { x.fillStyle = `rgba(255,50,10,${(g.calor - 60) / 40 * .28 * (.7 + .3 * Math.sin(g.t * 9))})`; x.fillRect(0, 0, W, H) } if (g.t % 7 < 2) balao(g.calor > 60 ? "Tá quente!!" : "Socorro", 118, 176, 95, 262, .9);
      barra(20, 21, 168, g.calor / 100, g.calor > 60 ? "#ff4d2e" : "#ffb02e", "Calor"); barra(212, 21, 168, g.t / g.DUR, "#7ee787", "Saída livre"); for (let i = 0; i < 3; i++) { x.globalAlpha = i < g.b ? 1 : .25; tx("🪣", W - 24 - i * 30, H - 24, 24, "#fff", { b: 0 }) } x.globalAlpha = 1
    };
    g.dbg = () => { g.t = g.DUR }; return g;
  }
  /* ---- Casa em chamas 2: sair andando sem olhar para trás ---- */
  function estilo() {
    const g = { dica: "Segure o dedo na tela para sair com estilo. NÃO SOLTE!", clima: "heroi", t: 0, and: 0, est: 100, bo: [], prox: 2, solto: 0, msg: null, on: 0 }, TENT = ["Olha pra trás!", "Solta a tela!", "Esqueceu o fogão ligado?", "Que barulho foi esse?", "Seu celular caiu!", "Toca aqui ó 👉"];
    g.step = dt => {
      g.t += dt; const on = p().on; if (on) { g.on = 1; g.and += dt / 15; g.solto = 0 } else if (g.on) { g.est = Math.max(0, g.est - dt * 34); if (!g.solto) { fx("nao"); g.msg = ["Olhou pra trás!", g.t] } g.solto += dt }
      if (g.on && (g.prox -= dt) < 0) { g.prox = R(1.1, 2); const px = R(40, 360), py = R(90, 250); g.bo.push({ x: px, y: py, t: 0 }); fx("boom"); treme(on ? 7 : 12); AK.vib(25); faisca(px, py, 20); if (Math.random() < .8) g.te = [pega(TENT), g.t, R(90, 310), R(90, 180)] }
      for (let i = g.bo.length; i--;) if ((g.bo[i].t += dt) > .9) g.bo.splice(i, 1); if (Math.random() < dt * 20) part(1, () => ({ x: R(0, W), y: H + 4, vx: R(-20, 20), vy: -R(60, 190), r: R(1, 3.4), v: R(1, 2.4), c: pega(FOGO) })); if (g.and >= 1) g.fim = g.est > 80 ? 3 : g.est > 45 ? 2 : 1
    };
    g.draw = () => { fundo("casafogo", { fx: .5, z: 1.02 }); for (const b of g.bo) spr("explosao", b.x, b.y, 90 + b.t * 190, { meio: 1, a: clamp(1.1 - b.t * 1.2, 0, 1) }); desP(); const s = lerp(150, 420, g.and * g.and * .5 + g.and * .5), an = p().on ? Math.abs(Math.sin(g.t * 5)) * 5 : 0; spr("ambos", W / 2, H + lerp(-26, 34, g.and) - an, s, { rot: p().on ? Math.sin(g.t * 5) * .02 : 0, flip: g.on && !p().on });
      if (g.te && g.t - g.te[1] < 1.3) { const k = Math.min(1, (g.t - g.te[1]) * 6); x.save(); x.translate(g.te[2], g.te[3]); x.rotate(-.05); x.font = '800 17px Roboto,"Figtree",sans-serif'; const w = x.measureText(g.te[0]).width + 30, cx = clamp(g.te[2], w / 2 + 8, W - w / 2 - 8) - g.te[2]; x.scale(k, k); x.fillStyle = "#ffd43b"; x.beginPath(); x.roundRect(cx - w / 2, -20, w, 40, 20); x.fill(); tx(g.te[0], cx, 1, 17, "#1b1300", { b: 0 }); x.restore() }
      if (g.msg && g.t - g.msg[1] < 1) tx(g.msg[0], 200, 230, 27, "#ff8f7a"); if (!g.on) tx("Segure aqui 👇", 200, 210 + Math.sin(g.t * 5) * 5, 26, "#ffd43b"); barra(20, 21, 168, g.est / 100, "#4dd4ff", "Estilo"); barra(212, 21, 168, g.and, "#7ee787", "Caminho") };
    g.dbg = () => { g.and = 1 }; return g;
  }

  /* ---- Conta uma história 1: deita e fecha os olhos ---- */
  function deita() {
    const g = { dica: "Deita: arraste o Canguru Roger para o chão.", clima: "ninar", t: 0, f: 0, a: 0, va: 0, ol: [0, 0], peg: -1, sono: 0, tr: 0, er: 0 }, OL = [[156, 86], [270, 86]];
    g.step = dt => { g.t += dt; const q = p();
      if (g.f === 0) { if (q.on && g.peg === 0) { const al = clamp(Math.atan2(q.x - 215, 400 - q.y), 0, 1.6); g.a += (al - g.a) * Math.min(1, dt * 7) } else { g.va = -g.a * 5; g.a = Math.max(0, g.a + g.va * dt) } if (g.a > 1.42) { g.a = Math.PI / 2; g.f = 1; g.tr = 1.3; fx("bate"); treme(6); T.dica("Fecha os olhos: puxe as duas pálpebras para baixo. Rápido!") } }
      else { if (g.tr > 0) { g.tr -= dt; return } for (let i = 0; i < 2; i++) { const f = q.on && g.peg === i; if (f) g.ol[i] = clamp(Math.max(g.ol[i], (q.y - OL[i][1] + 26) / 52), 0, 1); else if (g.sono < .02 || g.ol[1 - i] < .9) g.ol[i] = Math.max(0, g.ol[i] - dt * .3) } const ok = g.ol[0] > .72 && g.ol[1] > .72; if (ok) { if (g.sono === 0) fx("ok"); g.sono += dt; g.ol = [1, 1]; if (Math.random() < dt * 3) part(1, () => ({ x: 270, y: 120, vx: R(10, 30), vy: -R(30, 60), r: 0, v: 1, c: "#fff" })) } if (g.sono > 1.8) g.fim = g.t < 11 ? 3 : g.t < 19 ? 2 : 1 } };
    g.down = () => { const q = p(); if (g.f === 0) g.peg = Math.abs(q.x - 215) < 90 && q.y > 110 ? 0 : -1; else g.peg = OL.findIndex(o => Math.hypot(o[0] - q.x, o[1] - q.y) < 54) }; g.up = () => { g.peg = -1 };
    g.draw = () => { cabana(); if (g.f === 0 || g.tr > .5) { spr(ENZ, 62, 482, 130); x.save(); x.translate(215, 455); x.rotate(g.a); spr("canguru", 0, 0, 142); x.restore(); if (g.f === 0 && !p().on) { const k = (g.t * .7) % 1, an = -Math.PI / 2 + k * 1.35; tx("👆", 215 + Math.cos(an) * 215, 455 + Math.sin(an) * 215, 34, "#fff", { b: 0 }) } return }
      x.fillStyle = "rgba(6,10,30,.35)"; x.fillRect(0, 0, W, H); const w = 520, i = im("loja/p-c4.webp"), h = w * 520 / 388; if (i.naturalWidth) x.drawImage(i, -60, -6, w, h); OL.forEach((o, k) => { const [px, py] = o, v = g.ol[k], rw = [30, 25][k]; if (v > 0) { x.save(); x.beginPath(); x.ellipse(px, py, rw, 21, k ? .25 : -.2, 0, TAU); x.clip(); const b = py - 24 + 33 * v, q = x.createLinearGradient(0, py - 22, 0, b); q.addColorStop(0, k ? "#8a4f1e" : "#cf8432"); q.addColorStop(1, k ? "#b06c2b" : "#e9a955"); x.fillStyle = q; x.beginPath(); x.moveTo(px - 40, py - 30); x.lineTo(px + 40, py - 30); x.lineTo(px + 40, b - 6); x.quadraticCurveTo(px, b + 9, px - 40, b - 6); x.fill(); x.strokeStyle = "#2e1606"; x.lineWidth = 3.4; x.beginPath(); x.moveTo(px - 40, b - 6); x.quadraticCurveTo(px, b + 9, px + 40, b - 6); x.stroke(); if (v > .7) { x.lineWidth = 2; for (let j = -2; j < 3; j++) { x.beginPath(); x.moveTo(px + j * 9, b + 1); x.lineTo(px + j * 10.5, b + 9); x.stroke() } } x.restore() } if (!g.sono) { x.strokeStyle = `rgba(255,255,255,${.5 + .4 * Math.sin(g.t * 5)})`; x.lineWidth = 2.5; x.setLineDash([5, 6]); x.beginPath(); x.ellipse(px, py, 46, 38, 0, 0, TAU); x.stroke(); x.setLineDash([]); if (v < .3) tx("⬇", px, py + 50 + Math.sin(g.t * 5) * 4, 20, "#fff") } }); if (g.sono) for (let k = 0; k < 3; k++) { const t = (g.t * .6 + k * .33) % 1; tx("z", 335 + t * 34 + k * 5, 190 - t * 120, 18 + t * 18, `rgba(255,140,220,${1 - t})`, { b: 3 }) } };
    g.dbg = () => { g.f = 1; g.tr = 0; g.sono = 2 }; return g;
  }
  /* ---- Conta uma história 2: silêncio! ---- */
  function silencio() {
    const g = { dica: "Silêncio! Toque nos barulhos antes que acordem o Canguru.", clima: "ninar", t: 0, v: 3, b: [], prox: 1, DUR: 27, sus: 0, ac: 0 }, B = [["📱", "TRIMMM"], ["🐓", "COCORICÓ"], ["🥁", "BUM BUM"], ["🎺", "FUÉÉÉ"], ["🦟", "BZZZZ"], ["⏰", "PIPIPI"], ["📺", "GOOOL!"]], LG = [[70, 110], [200, 95], [330, 115], [60, 220], [345, 225], [205, 200], [130, 290], [300, 300]];
    g.step = dt => { g.t += dt; g.sus -= dt; const d = g.t / g.DUR; if ((g.prox -= dt) < 0 && g.t < g.DUR - 2) { g.prox = R(1, 1.45) - d * .6; const L = LG.filter(q => !g.b.some(b => Math.hypot(b.x - q[0], b.y - q[1]) < 60)); if (L.length) { const q = pega(L), z = Math.random() < .17; g.b.push({ x: q[0], y: q[1], k: z ? ["😴", ""] : pega(B), z, t: 0, d: z ? 1.7 : 2.3 - d * .85, m: 0 }) } }
      for (let i = g.b.length; i--;) { const b = g.b[i]; b.t += dt; if (b.k[0] === "🦟") { b.x = clamp(b.x + Math.sin(g.t * 5) * 90 * dt, 36, 364); b.y += Math.cos(g.t * 7) * 70 * dt } if (b.t > b.d) { g.b.splice(i, 1); if (!b.z) acorda(b.k[1]) } } if (g.t > g.DUR) g.fim = g.v };
    const acorda = s => { g.v--; g.sus = 1.2; g.msg = [s + "!", g.t]; fx("nao"); treme(8); AK.vib(60); if (g.v <= 0) g.falha = "Ele acordou!" };
    g.down = () => { const q = p(), i = g.b.findIndex(b => Math.hypot(b.x - q.x, b.y - q.y) < 46); if (i < 0) return; const b = g.b[i]; g.b.splice(i, 1); if (b.z) acorda("Era só um ronco"); else { fx("clic"); part(8, () => ({ x: b.x, y: b.y, vx: R(-90, 90), vy: R(-90, 90), r: 4, v: .4, c: "#bcd4ff" })); g.msg = ["Shhh…", g.t] } };
    g.draw = () => { cabana(); x.fillStyle = "rgba(8,14,52,.46)"; x.fillRect(0, 0, W, H); spr(ENZ, 66, 486, 128); const s = g.sus > 0; x.save(); x.translate(250, 424 - (s ? Math.abs(Math.sin(g.sus * 14)) * 10 : 0)); x.rotate(Math.PI / 2 + (s ? .05 : 0)); const e = 1 + Math.sin(g.t * 2) * .012; x.scale(e, e); spr("canguru", 0, 0, 118, { meio: 1 }); x.restore(); if (s) tx("😳", 372, 372, 34, "#fff", { b: 0 }); else for (let k = 0; k < 3; k++) { const t = (g.t * .5 + k * .33) % 1; tx("Z", 350 + t * 26, 392 - t * 70, 14 + t * 14, `rgba(255,140,220,${1 - t})`, { b: 3 }) }
      for (const b of g.b) { const k = b.t / b.d, e2 = Math.min(1, b.t * 7), tr = b.z ? 0 : Math.sin(g.t * 40) * k * 4; if (!b.z) { x.fillStyle = "rgba(255,255,255,.16)"; x.beginPath(); x.arc(b.x, b.y, 33, 0, TAU); x.fill(); x.strokeStyle = k > .65 ? "#ff6b57" : "#ffd43b"; x.lineWidth = 5; x.beginPath(); x.arc(b.x, b.y, 33, -Math.PI / 2, -Math.PI / 2 + TAU * k); x.stroke() } tx(b.k[0], b.x + tr, b.y + 2, 36 * e2, "#fff", { b: 0 }) } desP(); if (g.msg && g.t - g.msg[1] < .8) tx(g.msg[0], 200, 350, g.msg[0] === "Shhh…" ? 20 : 25, g.msg[0] === "Shhh…" ? "#bcd4ff" : "#ff8f7a"); coracoes(g.v, 3, 24, 26); barra(110, 21, 266, g.t / g.DUR, "#b9a2ff", "Noite") };
    g.dbg = () => { g.t = g.DUR }; return g;
  }

  /* ---- Cadê todo mundo? 1: estacionar ---- */
  function vaga() {
    const g = { dica: "Segure para acelerar, solte para frear. Pare dentro da vaga!", clima: "calma", t: 0, x: 620, v: 0, foi: 0, par: 0, tent: 3, n: 1 }, A = 178, L = 226;
    g.step = dt => { g.t += dt; if (g.par) { g.par += dt; if (g.par > 1.1) { const e = Math.abs(g.x - A); if (e < 40) g.fim = Math.max(1, (e < 14 ? 3 : e < 27 ? 2 : 1) - (g.n > 2 ? 1 : 0)); else if (--g.tent <= 0) g.falha = "Essa vaga não é sua!"; else { g.x = 620; g.v = 0; g.foi = 0; g.par = 0; g.n++; g.msg = null } } return } const on = p().on; if (on) { g.foi = 1; g.v = Math.min(320, g.v + 230 * dt); g.pr = 0 } else g.v = Math.max(0, g.v - 400 * dt); if (!on && g.v > 90 && !g.fr) { fx("freio"); g.fr = 1 } if (on) g.fr = 0; g.x -= g.v * dt; if (!on && g.v > 120 && Math.random() < dt * 30) part(1, () => ({ x: g.x + 70, y: 474, vx: 40, vy: -14, r: 7, v: .6, c: "rgba(220,225,235,.4)", cr: 1 })); if (!on && g.v <= 0 && g.foi && g.x < 560) g.pr = (g.pr || 0) + dt; if (g.pr > .7 || g.x < A - 150) { g.pr = 0; if (g.x > A + 40 && !g.av) { g.av = 1; g.foi = 1; return } }  if ((g.foi && g.x <= A + 40 && g.v <= 0 && !on && (g.pr || 0) >= .28) || g.x < A - 150) { const e = Math.abs(g.x - A); g.par = .01; g.msg = e < 14 ? "NA MOSCA!" : e < 40 ? "Boa!" : "Passou da vaga!"; fx(e < 40 ? "ok" : "nao"); if (e < 40) faisca(g.x, 400, 20, CONF) } };
    g.draw = () => { fundo("casa", { fx: .42, fy: 1 }); x.setLineDash([12, 9]); x.lineWidth = 4; x.strokeStyle = `rgba(255,225,80,${.7 + .3 * Math.sin(g.t * 4)})`; x.beginPath(); x.roundRect(A - L / 2, 392, L, 100, 10); x.stroke(); x.setLineDash([]); desP(); spr("carro", g.x, 490, 212, { rot: p().on && g.v < 200 ? .02 : !p().on && g.v > 60 ? -.02 : 0 }); if (g.msg) tx(g.msg, 200, 250, 30, "#ffd43b"); else if (!g.foi) tx("Segure para acelerar", 200, 250 + Math.sin(g.t * 5) * 4, 23, "#ffd43b"); if (g.x > 470 && g.foi === 0) tx("◀ 🚙", 366, 430, 22); coracoes(g.tent, 3, 24, 26) };
    g.dbg = () => { g.x = A; g.par = 1.2 }; return g;
  }
  /* ---- Cadê todo mundo? 2: achar o interruptor no escuro ---- */
  function escuro() {
    const g = { dica: "Tá tudo escuro! Arraste a luz e ache o interruptor.", clima: "misterio", t: 0, lx: 200, ly: 250, e: 1, ach: 0 }, I = { x: pega([R(60, 130), R(280, 345)]), y: R(110, 330) }, DE = [["🖼️", "Quadro torto."], ["🧹", "Vassoura!"], ["🧦", "Meia suada. Eca."], ["🎻", "Um violino?"], ["🪴", "Oi, planta."]].map(d => ({ d, x: 0, y: 0 })), OLH = [];
    const longe = (px, py, m) => Math.hypot(px - I.x, py - I.y) > m && DE.every(d => !d.x || Math.hypot(px - d.x, py - d.y) > 74); for (const d of DE) for (let i = 0; i < 60; i++) { const a = R(45, 355), b = R(90, 420); if (longe(a, b, 80)) { d.x = a; d.y = b; break } } for (let i = 0; i < 7; i++) OLH.push({ x: R(30, 370), y: R(70, 460), f: R(0, 9), s: R(.8, 1.4), hi: 0 });
    g.step = dt => { g.t += dt; if (g.ach) { g.ach += dt; if (g.ach > .9) g.fim = g.t < 13 ? 3 : g.t < 26 ? 2 : 1; return } if (p().on) { g.lx += (p().x - g.lx) * Math.min(1, dt * 11); g.ly += (p().y - 26 - g.ly) * Math.min(1, dt * 11) } for (const o of OLH) { o.hi -= dt; if (o.hi < 0 && Math.hypot(o.x - g.lx, o.y - g.ly) < 66) { o.hi = 2.2; fx("hihi"); g.msg = ["hihihi…", g.t, o.x, o.y]; o.nx = 1 } if (o.nx && o.hi < 1.2) { o.nx = 0; o.x = R(30, 370); o.y = R(70, 460) } } };
    const ve = (o, r) => Math.hypot(o.x - g.lx, o.y - g.ly) < r; g.up = g.down = () => { if (g.ach) return; const q = p(), perto = o => Math.hypot(o.x - q.x, o.y - q.y) < 44 || (Math.hypot(o.x - g.lx, o.y - g.ly) < 30); if (ve(I, 74) && perto(I)) { g.ach = .01; fx("clic"); AK.vib(30); return } const d = DE.find(d => ve(d, 60) && perto(d)); if (d) { fx("bate"); g.msg = [d.d[1], g.t, d.x, d.y]; T.hist.tr = 1 } };
    g.draw = () => { x.fillStyle = "#e9e2d8"; x.fillRect(0, 0, W, H); x.fillStyle = "#dcd2c4"; for (let i = 0; i < 9; i++) x.fillRect(i * 48, 0, 3, H); x.fillStyle = "#a9713f"; x.fillRect(0, 455, W, 45); spr("interruptor", I.x, I.y, 40, { meio: 1 }); for (const d of DE) if (d.x) tx(d.d[0], d.x, d.y, 42, "#fff", { b: 0 }); const r = 74 + Math.sin(g.t * 7) * 2, gr = x.createRadialGradient(g.lx, g.ly, 12, g.lx, g.ly, r); gr.addColorStop(0, "rgba(3,4,12,.06)"); gr.addColorStop(.65, "rgba(3,4,12,.42)"); gr.addColorStop(1, "#03040c"); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      for (const o of OLH) if (o.hi < 0 && (g.t * .7 + o.f) % 3.4 > .16) { x.fillStyle = "#fff"; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(o.x + s * 8 * o.s, o.y, 5.4 * o.s, 6.6 * o.s, 0, 0, TAU); x.fill() } x.fillStyle = "#101010"; const a = Math.atan2(g.ly - o.y, g.lx - o.x); for (const s of [-1, 1]) { x.beginPath(); x.arc(o.x + s * 8 * o.s + Math.cos(a) * 2, o.y + Math.sin(a) * 2, 2.8 * o.s, 0, TAU); x.fill() } }
      if (g.t < 3.4 && !p().on) balao("?", 270, 170, 210, 240); if (g.msg && g.t - g.msg[1] < 1.2) tx(g.msg[0], clamp(g.msg[2], 90, 310), clamp(g.msg[3] - 52, 60, 440), 19, "#ffe9a8"); const d = Math.hypot(I.x - g.lx, I.y - g.ly); if (!g.ach && g.t > 6) tx(d < 80 ? "🔥 Muito quente" : d < 150 ? "Tá esquentando" : "🧊 Frio", 200, 26, 16, d < 80 ? "#ff9b6b" : d < 150 ? "#ffd98a" : "#a8d8ff"); if (g.ach) { x.fillStyle = `rgba(255,255,255,${clamp(g.ach * 1.3, 0, 1)})`; x.fillRect(0, 0, W, H) } };
    g.dbg = () => { g.ach = 1 }; g.alvo = I; return g;
  }
  /* ---- Cadê todo mundo? 3: apagar as velas ---- */
  function velas() {
    const g = { dica: "Assopre: passe o dedo pelas velas. Elas teimam em acender!", clima: "festa", t: 0, v: [0, 1, 2].map(i => ({ i, on: 1, t: 0 })), ok: 0, z: 0, lx: 0 }, pos = () => { const f = T.fd; return [519, 540, 560].map(a => [f.ox + a * f.k, f.oy + 579 * f.k]) };
    g.step = dt => { g.t += dt; g.z = Math.min(1, g.z + dt * .8); if (g.ok) { g.ok += dt; g.z = Math.max(0, 1 - g.ok * .7); if (Math.random() < dt * 12) confete(4); if (g.ok > 2.6) g.fim = g.t < 12 ? 3 : g.t < 21 ? 2 : 1; return } for (const v of g.v) if (!v.on && (v.t -= dt) < 0) { v.on = 1; const q = pos()[v.i]; faisca(q[0], q[1], 8) } };
    const sopra = v => { if (g.ok || g.z < .9) return; const q = p(), L = pos(), v0 = Math.hypot(q.x - g.lx, q.y - (g.ly || 0)); g.lx = q.x; g.ly = q.y; if (!v || v0 < 1.5) return; g.v.forEach((w, i) => { if (w.on && Math.hypot(L[i][0] - q.x, L[i][1] - 10 - q.y) < 30) { w.on = 0; w.t = Math.max(.75, 1.3 - g.t * .02) + (g.t > 14 ? 1.2 : 0); fx("sopro"); part(5, () => ({ x: L[i][0], y: L[i][1], vx: R(-10, 10), vy: -R(20, 50), r: 5, v: 1, c: "rgba(230,230,240,.5)", cr: 1 })) } }); if (g.v.every(w => !w.on)) { g.ok = .01; fx("surpresa"); AK.vib([30, 40, 60]); confete(80) } };
    g.down = () => { g.lx = p().x; g.ly = p().y }; g.move = () => sopra(1);
    g.draw = () => { const e = g.z * g.z * (3 - 2 * g.z); fundo("festa", { z: 1 + e * 2.7, fx: .5, fy: lerp(.5, .572, e) }); const L = pos(), k = T.fd.k; if (g.z > .5) for (const v of g.v) { const [a, b] = L[v.i]; x.fillStyle = "#3b4a3c"; x.fillStyle = "rgba(76,82,72,.96)"; x.beginPath(); x.ellipse(a, b - 1 * k, 4.4 * k, 6.5 * k, 0, 0, TAU); x.fill(); x.fillStyle = "#222"; x.fillRect(a - 1, b + 1 * k, 2, 5 * k); if (v.on) chama(a, b + 4 * k, 24, g.t, v.i * 3) } desP(); if (g.ok) tx("Parabéns, Enzola!", 200, 74, 31, "#ffd43b"); else if (g.z >= .9 && g.t < 5) tx("👆", 200 + Math.sin(g.t * 4) * 70, L[1][1] + 34, 34, "#fff", { b: 0 }) };
    g.dbg = () => { g.z = 1; g.v.forEach(v => v.on = 0); g.ok = 2.7 }; return g;
  }

  /* ====================== HISTÓRIAS ======================
     cena: fn de desenho (t = segundos na cena). falas: [quem fala (x, y da boca), texto, x, y do balão] */
  const ez = (px, w, o) => spr(ENZ, px, 480 + Math.sin(T.ct * 2.2) * 3, w, o), CAT = [300, 258];
  const HIST = [
    { id: "fim", n: "O Dia do Fim do Mundo", d: "A cidade pega fogo e tem um OVNI no espaço. Só uma cadeira pode salvar a Terra.", c: "#ff7a3c", passos: [
      { m: "heroi", cena: () => { fundo("cidade", { fx: .3 }); ez(120, 190) }, falas: [[[185, 330], "Meu Deus", 250, 190]] },
      { m: "heroi", cena: t => { fundo("cidade", { fx: .3 }); ez(120, 190); const k = Math.min(1, t / 1.6); spr("heli", lerp(520, 268, 1 - (1 - k) ** 3), lerp(60, 190, k) + Math.sin(t * 3) * 5, 250, { meio: 1 }) }, falas: [[[185, 330], "Vou resolver isso. Do meu jeito.", 200, 90]] },
      { jogo: voo }, { m: "heroi", cena: t => { x.fillStyle = "#03040c"; x.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { x.fillStyle = "#fff"; x.fillRect((i * 97.3) % W, (i * 61.7) % H, 1.6, 1.6) } spr("terra", 92, 490, 290); spr("ovni", lerp(460, 290, Math.min(1, t)), 90 + Math.sin(t * 2) * 8, 160, { meio: 1 }); spr(ENZ, 176, 446, 124) }, falas: [[[220, 340], "Trouxe uma cadeira.", 270, 210]] },
      { jogo: ovni }, { m: "festa", fim: 1, cena: () => { fundo("campo", { fx: .47 }); if (Math.random() < .2) confete(1) }, falas: [[[200, 250], "A Terra está salva. This is Enzola.", 200, 110]] }] },
    { id: "fogo", n: "A Casa em Chamas", d: "Um filhote ficou preso na cozinha. O Enzola chegou de caminhão de bombeiro.", c: "#ff4d2e", passos: [
      { m: "fogo", cena: t => { fundo("casafogo", { fx: .4 }); const k = Math.min(1, t / 1.1); spr("caminhao", lerp(640, 276, 1 - (1 - k) ** 3), 482, 290); if (t > 1.3) spr(ENZ, 82, 482, 128, { flip: 1, a: Math.min(1, (t - 1.3) * 4) }) }, falas: [[[60, 350], "Deixa comigo.", 130, 210]], espera: 1.5 },
      { m: "fogo", cena: () => fundo("cozinha", { fx: .12 }), falas: [[[140, 265], "Socorro", 215, 170]] },
      { m: "fogo", cena: t => { fundo("cozinha", { fx: .12 }); spr(ENZ, lerp(500, 318, Math.min(1, t * 2.4)), 500, 200, { flip: 1 }) }, falas: [[[275, 300], "This is Enzola", 215, 150]], espera: .5 },
      { jogo: cozinha }, { m: "fogo", cena: () => { fundo("casafogo", { fx: .5 }); spr("ambos", 200, 474, 210) }, falas: [[[160, 340], "Não olhe para trás.", 200, 190]] }, { jogo: estilo },
      { m: "heroi", fim: 1, cena: t => { fundo("casafogo", { fx: .5 }); spr("ambos", 200, 530, 420); if (Math.random() < .3) part(1, () => ({ x: R(0, W), y: H, vy: -R(60, 180), r: 2, v: 2, c: pega(FOGO) })) }, falas: [[[120, 260], "This is Enzola", 200, 110]] }] },
    { id: "dormir", n: "Enzola Conta uma História", d: "O camponês não consegue dormir. O Enzola tem um método revolucionário.", c: "#8f7bff", passos: [
      { m: "ninar", cena: () => fundo("quarto", { fx: .66 }), falas: [[[260, 215], "Enzola conta uma história", 235, 90], [[70, 230], "Era uma vez um Enzola", 150, 100], [[70, 230], "Um dia, Enzola encontrou um camponês", 150, 100]] },
      { m: "ninar", cena: () => { cabana(); ez(84, 160); spr("canguru", 296, 484, 160) }, falas: [[[130, 340], "Vai dormir", 150, 190], [[290, 170], "Não estou conseguindo", 190, 80], [[130, 340], "Veja bem, deita, fecha os olhos e vê se dá certo", 150, 160], [[290, 170], "Ok", 200, 80]] },
      { jogo: deita }, { m: "ninar", cena: t => { cabana(); ez(66, 128); x.save(); x.translate(250, 424); x.rotate(Math.PI / 2); spr("canguru", 0, 0, 118, { meio: 1 }); x.restore() }, falas: [[[355, 400], "💤💤😴😴", 290, 290], [[100, 370], "Boa noite", 150, 230]] },
      { jogo: silencio }, { m: "ninar", fim: 1, cena: () => fundo("quarto", { fx: .66 }), falas: [[[70, 230], "E desde então todos dormem de olhos fechados", 150, 95], [[260, 215], "This is Enzola", 240, 100]] }] },
    { id: "festa", n: "Cadê Todo Mundo?", d: "O Enzola chega em casa e está tudo escuro. Muito escuro. Suspeito.", c: "#ff6fae", passos: [
      { m: "calma", cena: () => fundo("casa", { fx: .42, fy: 1 }), falas: [[[420, 440], "Finalmente em casa. Só falta estacionar.", 220, 330]] }, { jogo: vaga },
      { m: "calma", cena: t => { fundo("casa", { fx: .42, fy: 1 }); spr("carro", 178, 490, 212); const k = Math.min(1, t / 2); spr(ENZ, lerp(300, 212, k), lerp(480, 350, k), lerp(120, 62, k)) }, falas: [[[215, 300], "Ué, ninguém veio me receber?", 200, 180]], espera: 1.2 },
      { m: "misterio", cena: () => { x.fillStyle = "#03040c"; x.fillRect(0, 0, W, H); spr(ENZ, 200, 400 + Math.sin(T.ct * 2) * 3, 170, { a: .85 }) }, falas: [[[210, 240], "?", 250, 130]] }, { jogo: escuro },
      { m: "festa", cena: t => { fundo("festa"); if (t < .1 && !T.su) { T.su = 1; fx("surpresa"); confete(90); treme(8) } const k = 1 + Math.max(0, .5 - t) * 1.2; x.save(); x.translate(200, 60); x.scale(k, k); x.rotate(-.04); tx("SURPRESA!", 0, 0, 52, "#ffd43b", { bc: "#7a1f6b" }); x.restore() }, falas: [[[215, 215], "Vocês quase me mataram do coração.", 200, 400]], espera: 1 },
      { jogo: velas }, { m: "festa", fim: 1, cena: () => { fundo("festa"); if (Math.random() < .25) confete(1) }, falas: [[[215, 215], "Melhor turma do mundo. This is Enzola.", 200, 405]] }] },
  ];
  const TOTAL = 22;

  /* ---------- progresso (neste aparelho, por conta) ---------- */
  const K = () => "ez-story:" + (user ? user.id : "x"), le = () => { const s = lsGet(K()); return s && typeof s === "object" ? s : {} }, feitas = () => HIST.filter(h => le()[h.id]).length, aberta = i => i === 0 || !!le()[HIST[i - 1].id];
  const est = (n, m = 3) => `<span class="st-es" role="img" aria-label="${n} de ${m} estrelas">${"★".repeat(n)}<i>${"★".repeat(m - n)}</i></span>`;

  /* ---------- telas ---------- */
  function menu() {
    solta(); toca("calma"); const s = le(), tot = HIST.reduce((a, h) => a + (s[h.id] || 0), 0);
    raiz.innerHTML = `<div class="ar-game st">${mgHud("Enzola Story", [], `<button class="iconbtn" data-st="som" aria-label="${som() ? "Desligar" : "Ligar"} o som">${som() ? "🔊" : "🔇"}</button>`)}
      <div class="st-topo"><img src="${ENZ}" alt=""><div><h2>Enzola Story</h2><p>As historinhas do Instagram, agora na sua mão. Assista, depois jogue.</p><b>★ ${tot}/${HIST.length * 3}</b></div></div>
      <div class="st-lista">${HIST.map((h, i) => { const a = aberta(i); return `<button class="st-cap${a ? "" : " trava"}" style="--c:${h.c}" data-st="ver:${h.id}"${a ? "" : " aria-disabled=\"true\""}><span class="st-img"><img src="videos/story-${h.id}.jpg" alt="" loading="lazy"><em>${a ? "▶" : "🔒"}</em></span><span class="st-tx"><small>História ${i + 1}</small><b>${esc(h.n)}</b><span>${a ? esc(h.d) : `Termine a história ${i} para abrir.`}</span>${a ? est(s[h.id] || 0) : ""}</span></button>` }).join("")}</div>
      <p class="st-mais">🎬 Mais ${TOTAL - HIST.length} histórias estão a caminho.</p></div>`;
  }
  function previa(h) {
    solta(); toca(h.passos[0].m); const s = le()[h.id] || 0;
    raiz.innerHTML = `<div class="ar-game st">${mgHud("Enzola Story", [], "")}<div class="st-prev" style="--c:${h.c}"><button class="btn ghost sm" data-st="menu">← Histórias</button><h2>${esc(h.n)}</h2><div class="st-vid"><video src="${window.MEDIA_HOST || ""}videos/story-${h.id}.mp4" poster="videos/story-${h.id}.jpg" muted playsinline autoplay controls controlslist="nodownload noplaybackrate" disablepictureinpicture></video></div><p>${esc(h.d)}</p>${s ? est(s) : ""}<button class="btn st-go" data-st="joga:${h.id}">${s ? "Jogar de novo" : "Jogar esta história"}</button></div></div>`;
  }
  function solta() { if (para) para(); para = null; T = null; P.length = 0; cv = x = null }
  function joga(h) {
    solta(); raiz.innerHTML = `<div class="ar-game st">${mgHud(esc(h.n), [], `<button class="btn ghost sm" data-st="ver:${h.id}">Sair</button>`)}<div class="ar-stage st-palco"><canvas id="st-cv" role="img" aria-label="${esc(h.n)}"></canvas><div class="ar-ov mg-ov" id="st-ov" hidden></div></div><p class="st-dica" id="st-dica" aria-live="polite"></p></div>`;
    cv = $("#st-cv"); x = cv.getContext("2d"); reduz = typeof reduceMotion === "function" ? reduceMotion() : matchMedia("(prefers-reduced-motion:reduce)").matches;
    T = { h, i: -1, p: { x: 200, y: 250, on: false }, tr: 0, ct: 0, hist: {}, notas: [], fade: 1, px: 2, dica: s => { const d = $("#st-dica"); if (d) d.textContent = s || "" } };
    ["cidade", "heli", "terra", "ovni", "cadeira", "explosao", "campo", "canguru", ENZ, "loja/p-x-pato.webp", "loja/p-c9.webp", "loja/p-c4.webp", "casafogo", "cozinha", "caminhao", "ambos", "balde", "quarto", "cabana", "casa", "carro", "interruptor", "festa"].filter((n, i) => ({ fim: i < 11, fogo: i === 8 || i === 5 || (i > 11 && i < 17), dormir: [7, 8, 11, 17, 18].includes(i), festa: i === 8 || i > 18 })[h.id]).forEach(im);
    fit(); const q = e => { const r = cv.getBoundingClientRect(); T.p.x = clamp((e.clientX - r.left) / r.width * W, 0, W); T.p.y = clamp((e.clientY - r.top) / r.height * H, 0, H) }, ao = k => { const g = T && T.g; if (g && g[k] && !T.susp) g[k]() };
    cv.addEventListener("pointerdown", e => { if (!T) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId) } catch (er) { } audio(); q(e); T.p.on = true; if (T.g) ao("down"); else avanca() }); cv.addEventListener("pointermove", e => { if (!T || (e.pointerType === "touch" && !T.p.on)) return; q(e); if (T.p.on) ao("move") });
    const up = () => { if (!T || !T.p.on) return; T.p.on = false; ao("up") }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("contextmenu", e => e.preventDefault());
    passo(); para = mgLoop(cv, step, draw, 60);
  }
  function passo() { T.i++; const s = T.h.passos[T.i]; if (!s) return acabou(); T.ct = 0; T.f = 0; T.ft = 0; T.g = null; T.fade = 1; T.susp = false; P.length = 0; if (s.jogo) { T.g = s.jogo(); T.p.on = false; toca(T.g.clima); T.dica(T.g.dica); aviso(T.g.dica) } else { toca(s.m); T.dica("Toque na cena para continuar.") } }
  /* antes de cada minijogo, uma plaquinha curta com o que fazer */
  function aviso(s) { T.susp = true; ov(`<div class="st-av"><b>${esc(s)}</b><button class="btn" data-st="vai">Começar</button></div>`) }
  function ov(h) { const o = $("#st-ov"); if (!o) return; o.hidden = !h; o.innerHTML = h || ""; const b = o.querySelector(".btn"); if (b) b.focus({ preventScroll: true }) }
  function avanca() { const s = T.h.passos[T.i]; if (!s || s.jogo || T.ct < (s.espera || 0) + .25) return; if (T.ft < .22) return; if (T.f < s.falas.length - 1) { T.f++; T.ft = 0; fx("fala") } else passo() }
  function step(dt) {
    if (!T) return; T.fade = Math.max(0, T.fade - dt * 2.4); T.tr = Math.max(0, T.tr - dt * 26); parts(dt); const g = T.g;
    if (g) { if (T.susp) return; g.step(dt); if (g.falha && !T.susp) { T.susp = true; fx("nao"); ov(`<div class="st-av"><h3>${esc(g.falha)}</h3><p>O Enzola não desiste.</p><button class="btn" data-st="denovo">Tentar de novo</button></div>`) } else if (g.fim) { T.notas.push(g.fim); T.tent = 0; fx("ok"); passo() } return }
    const s = T.h.passos[T.i], a = T.ct; T.ct += dt; if (s && T.ct >= (s.espera || 0) + .2) { if (a < (s.espera || 0) + .2) fx("fala"); T.ft += dt }
  }
  function draw() {
    if (!T || !x) return; const d = cv.width / W; T.px = d; x.setTransform(d, 0, 0, d, 0, 0); if (T.tr > 0) x.translate(R(-T.tr, T.tr) * .6, R(-T.tr, T.tr) * .6); const g = T.g;
    if (g) g.draw(); else { const s = T.h.passos[T.i]; if (s) { s.cena(T.ct); desP(); if (T.ct >= (s.espera || 0) + .2) { const f = s.falas[T.f], k = Math.min(1, T.ft * 6); balao(f[1], f[2], f[3], f[0][0], f[0][1], k < 1 ? k * 1.06 : 1); if (T.ft > 1.4) { x.globalAlpha = .6 + .4 * Math.sin(T.ft * 5); tx("Toque ▸", W - 48, H - 20, 14); x.globalAlpha = 1 } } } }
    x.setTransform(d, 0, 0, d, 0, 0); if (T.fade > 0) { x.fillStyle = `rgba(0,0,0,${T.fade})`; x.fillRect(0, 0, W, H) }
  }
  function acabou() {
    const h = T.h, n = Math.max(1, Math.round(T.notas.reduce((a, b) => a + b, 0) / Math.max(1, T.notas.length))), s = le(), i = HIST.indexOf(h), nova = !s[h.id], rec = n > (s[h.id] || 0); if (rec) { s[h.id] = n; lsSet(K(), s) }
    T.i = h.passos.length - 1; T.f = h.passos[T.i].falas.length - 1; T.ct = 9; T.ft = 1; T.g = null; T.acabou = 1; T.susp = true; AK.snd("vitoria"); confete(70); const px = HIST[i + 1]; if (window.sePlay) try { sePlay("story") } catch (e) { }
    ov(`<div class="st-av st-fim"><small>Fim da história</small><h3>${esc(h.n)}</h3>${est(n)}<p>${nova && px ? "Nova história liberada!" : n === 3 ? "Perfeito, igualzinho ao vídeo." : "Dá para fazer mais estrelas."}</p>${px ? `<button class="btn" data-st="ver:${px.id}">Próxima história</button>` : ""}<div class="cg-menu-a"><button class="btn ghost sm" data-st="joga:${h.id}">Jogar de novo</button><button class="btn ghost sm" data-st="menu">Histórias</button></div></div>`); T.dica("")
  }
  function fit() { if (!cv) return; const c = cv.closest(".st"), mob = innerWidth < 861, h = clamp(innerHeight - (mob ? 215 : 240), 360, 680), w = Math.min(c.clientWidth, h * W / H); cv.style.width = w + "px"; cv.style.height = w * H / W + "px"; const d = Math.min(2.4, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(w * H / W * d) }
  addEventListener("resize", () => { if ($("#st-cv")) fit() }); document.addEventListener("visibilitychange", () => { if (document.hidden && T) T.p.on = false });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-st]"); if (!b || !raiz || !raiz.isConnected) return; const [a, v] = b.dataset.st.split(":"), h = HIST.find(q => q.id === v); audio();
    if (a === "ver") { if (!aberta(HIST.indexOf(h))) return toast(`Termine a história ${HIST.indexOf(h)} primeiro.`); previa(h) } else if (a === "joga") joga(h); else if (a === "menu") menu(); else if (a === "vai") { ov(""); T.susp = false; T.p.on = false } else if (a === "denovo") { T.i--; ov(""); T.tent = (T.tent || 0) + 1; passo(); } else if (a === "som") { lsSet("ark-som", !som()); if (!som()) cala(); menu() } else return; if (/ver|joga|menu/.test(a) && raiz.firstElementChild) raiz.scrollIntoView({ block: "start" });
  });
  document.addEventListener("keydown", e => { if (!T || !$("#st-cv") || T.g || T.acabou || $("#modal").innerHTML) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); avanca() } });
  AR_EXT.story = { mount(el) { raiz = el; menu() }, stop() { solta(); cala(); raiz = null }, get dbg() { return { T, HIST, joga, previa, passo } } };
})();
