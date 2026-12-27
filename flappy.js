/* Jogos Enzola — Flappy Enzola (Minigames)
   O Enzola voa entre canos por 7 mundos. Melancias dão moedas, passar raspando no cano vale +1 ponto, e às vezes aparece
   um poder: escudo, ímã ou mini-Enzola. Missões, medalhas, desafio do dia e quadro final vêm do arcade-base.js. */
(function () {
  const FL = { W: 420, H: 640, g: 1650, jump: -470, pw: 70, ground: 62, r: 19 }, X = 96, GY = FL.H - FL.ground;
  const MUNDOS = [
    { n: "Pradaria", sky: ["#4cc3ff", "#c9f0ff"], cloud: "rgba(255,255,255,.9)", pipe: ["#2e9d3f", "#6fe06e", "#278a36", "#1c5e27"], ground: ["#e3c27a", "#5fbf3e", "#4aa32f"], hill: "#8fd37a", fx: "folha" },
    { n: "Entardecer", sky: ["#ff8a5c", "#ffd9a0"], cloud: "rgba(255,230,210,.85)", pipe: ["#a4472f", "#e07b53", "#8a3925", "#5a2314"], ground: ["#c98f55", "#8c6a2f", "#744f1f"], hill: "#d98a62" },
    { n: "Noite", sky: ["#0b1233", "#33407e"], cloud: "rgba(150,170,255,.25)", pipe: ["#3a3f9e", "#6b72e6", "#2c3180", "#181c55"], ground: ["#2c2f5e", "#2a7f6a", "#1f5f50"], hill: "#202a63", stars: 1, fx: "vagalume" },
    { n: "Espaço", sky: ["#12002b", "#5b1a8f"], cloud: "rgba(255,120,220,.22)", pipe: ["#12b8a3", "#5ff5de", "#0b8a79", "#05564b"], ground: ["#3b1e63", "#c93ccf", "#8f2896"], hill: "#34135c", stars: 2 },
    { n: "Fundo do Lago", sky: ["#0a5f86", "#1fb0b4"], cloud: "rgba(190,250,255,.16)", pipe: ["#c2466b", "#ff8fa8", "#a13257", "#641b35"], ground: ["#d9c48c", "#2f9e7a", "#23805f"], hill: "#0d7d8c", fx: "bolha" },
    { n: "Vulcão", sky: ["#2a0a12", "#b13a1c"], cloud: "rgba(60,30,40,.6)", pipe: ["#3a2f38", "#6d5a66", "#2c232a", "#140e12"], ground: ["#2b1c20", "#ff6a1f", "#d9430c"], hill: "#4a1a1c", fx: "brasa" },
    { n: "Noite de Natal", sky: ["#0c1f4a", "#4a6fb0"], cloud: "rgba(230,240,255,.35)", pipe: ["#b3202c", "#ff5a5f", "#8f1520", "#560a12"], ground: ["#dfeaf6", "#ffffff", "#e6eef8"], hill: "#dbe7f5", stars: 1, fx: "neve", luz: 1 },
  ];
  const POD = { escudo: ["Escudo", "#7dd3fc"], ima: ["Ímã", "#f87171"], mini: ["Mini-Enzola", "#c4b5fd"] };
  let G = null, stopLoop = null, rnd = Math.random, cloudT = 0;
  const best = () => hubBest("flappy") || 0, mundo = c => MUNDOS[Math.floor(c / 10) % MUNDOS.length];
  const speed = c => 135 + Math.min(c * 2.6, 130), gapDe = c => Math.max(118, 166 - c * 1.2);
  function reset() {
    AK.start("flappy"); rnd = AK.rnd();
    G = { st: "ready", y: FL.H / 2 - 20, py: FL.H / 2 - 20, vy: 0, rot: 0, pipes: [], mel: [], pw: [], pts: 0, n: 0, m: 0, seco: 0, rasp: 0, puro: 0, t: 0, nx: FL.W + 40, gx: 0, wing: 0, fx: [], amb: [], pop: [], ban: 0, shake: 0, stop: 0, flash: 0, esc: false, ima: 0, mini: 0, inv: 0, prox: 6 + Math.floor(rnd() * 5), res: null, morto: 0 };
  }
  const R = () => FL.r * (G.mini > 0 ? .62 : 1);
  const topo = p => p.top + (p.amp ? Math.sin(G.t * p.fq + p.ph) * p.amp : 0);
  const popT = (s, x, y, c = "#fff", sz = 20) => G.pop.push({ s, x, y, t: 1, c, sz });
  const faisca = (x, y, c, n = 8, v = 120) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (.4 + Math.random()); G.fx.push({ x, y, r: 2 + Math.random() * 2.5, t: .55, vx: Math.cos(a) * q, vy: Math.sin(a) * q, c }) } };
  function bate() {
    if (!G) return;
    if (G.st === "over") { if (G.t - G.morto > .55) { reset(); G.st = "play"; G.vy = FL.jump; ui(); AK.snd("asa") } return }
    if (G.st === "pause") return;
    if (G.st === "ready") { G.st = "play"; ui() }
    G.vy = FL.jump; G.wing = .18; AK.snd("asa");
    for (let i = 0; i < 5; i++) G.fx.push({ x: 82 + Math.random() * 12, y: G.y + 14, r: 2 + Math.random() * 3, t: .5, vx: -40 - Math.random() * 40, vy: 15 + Math.random() * 35, c: "#fff" });
  }
  function novoCano() {
    const c = G.n + G.pipes.filter(p => !p.ok).length, gap = gapDe(c), amp = c >= 15 ? Math.min(46, 12 + (c - 15) * 1.6) : 0;
    const a = rnd(), b = rnd(), d = rnd(), e = rnd(), f = rnd(), g = rnd(), h = rnd();
    const top = 80 + amp + a * (FL.H - FL.ground - gap - 160 - amp * 2), p = { x: FL.W + 10, top, gap, ok: false, amp: amp && b < .75 ? amp : 0, fq: 1.4 + d * 1.2, ph: e * 6, folga: 99 };
    G.pipes.push(p); const larg = Math.max(165, 215 - c * 1.1);
    // melancia dentro do vão (às vezes perto da borda: vale o risco) ou poder entre dois canos
    if (--G.prox <= 0) { G.prox = 11 + Math.floor(g * 6); G.pw.push({ x: p.x + FL.pw + larg / 2 - 35, y: top + gap / 2 + (h - .5) * 60, k: ["escudo", "ima", "mini"][Math.floor(f * 3)] }) }
    if (f < .62) G.mel.push({ p, dx: FL.pw / 2, off: (g - .5) * (gap - 56), g: h < .1 });
    G.nx = FL.W + 10 + larg;
  }
  function pega(m) {
    const n = m.g ? 5 : 1, q = Math.min(10, G.seq = (G.t - (G.ultM || 0) < 2.6 ? (G.seq || 0) + 1 : 0)); G.ultM = G.t; m.got = true; G.m += n; G.seco = 0; AK.add("mel", n);
    popT(m.g ? "+5" : "+1", m.x, m.y - 14, m.g ? "#ffe27a" : "#ff9db0", 18); faisca(m.x, m.y, m.g ? "#ffd84a" : "#ff5c7a", m.g ? 14 : 7); AK.snd(m.g ? "ouro" : "fruta", q); AK.vib(8); const e = $("#fl-m"); if (e) e.textContent = G.m;
  }
  function step(dt) {
    if (!G || G.st === "pause") return;
    if (G.stop > 0) { G.stop -= dt; return }
    for (const q of G.fx) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt } G.fx = G.fx.filter(q => q.t > 0);
    for (const p of G.pop) { p.t -= dt * 1.2; p.y -= 34 * dt } G.pop = G.pop.filter(p => p.t > 0);
    G.t += dt; cloudT += dt; for (const k of ["wing", "ban", "shake", "flash", "inv"]) if (G[k] > 0) G[k] -= dt;
    ambiente(dt); G.py = G.y;
    const sp = G.st === "over" ? 0 : speed(G.n); G.gx = (G.gx + sp * dt) % 28;
    if (G.st === "ready") { G.y = FL.H / 2 - 20 + Math.sin(G.t * 4) * 10; return }
    if (G.st === "over") { G.vy += FL.g * dt; G.y = Math.min(GY - R(), G.y + G.vy * dt); G.rot = Math.min(1.4, G.rot + 5 * dt); return }
    if (G.ima > 0) G.ima -= dt; if (G.mini > 0) G.mini -= dt;
    G.vy += FL.g * dt; G.y += G.vy * dt; G.rot = Math.max(-.45, Math.min(1.2, G.vy / 540));
    for (const p of G.pipes) p.x -= sp * dt; for (const w of G.pw) w.x -= sp * dt;
    G.nx -= sp * dt; if (G.nx <= FL.W) novoCano();
    if (AK.completo("flappy") && Math.random() < dt * 26) G.fx.push({ x: X - 20, y: G.y + (Math.random() - .5) * 20, r: 1.6 + Math.random() * 2, t: .7, vx: -sp * .7, vy: (Math.random() - .5) * 30, c: ["#ffe27a", "#fff", "#7dd3fc"][Math.floor(Math.random() * 3)] });
    const r = R(), h = r - 5;
    for (const m of G.mel) {
      if (m.got) continue; const ty = topo(m.p) + m.p.gap / 2 + m.off, tx = m.p.x + m.dx;
      if (m.y == null) { m.x = tx; m.y = ty } else if (G.ima > 0 && Math.hypot(tx - X, ty - G.y) < 190 && tx > X - 40) m.puxa = true;
      if (m.puxa) { m.x += (X - m.x) * Math.min(1, dt * 9); m.y += (G.y - m.y) * Math.min(1, dt * 9) } else { m.x = tx; m.y = ty }
      if (Math.hypot(m.x - X, m.y - G.y) < r + 15) pega(m);
    }
    for (const w of G.pw) if (!w.got && Math.hypot(w.x - X, w.y - G.y) < r + 18) {
      w.got = true; if (w.k === "escudo") G.esc = true; else if (w.k === "ima") G.ima = 9; else G.mini = 9;
      AK.add("pod"); G.puro = -1e9; popT(POD[w.k][0], X + 40, G.y - 34, POD[w.k][1], 22); faisca(w.x, w.y, POD[w.k][1], 14); AK.snd("poder"); AK.vib([10, 20, 10]);
    }
    G.mel = G.mel.filter(m => !m.got && m.p.x > -90); G.pw = G.pw.filter(w => !w.got && w.x > -30);
    for (const p of G.pipes) {
      const t = topo(p), dentro = X + h > p.x && X - h < p.x + FL.pw;
      if (dentro) {
        const f = Math.min(G.y - h - t, t + p.gap - (G.y + h)); p.folga = Math.min(p.folga, f);
        if (f < 0 && G.inv <= 0) { if (G.esc) { G.esc = false; G.inv = 1.3; G.flash = .25; G.shake = .2; p.furou = true; AK.snd("quebra"); AK.vib(30); faisca(X, G.y, "#7dd3fc", 18, 200); popT("Escudo salvou!", FL.W / 2, 190, "#7dd3fc", 24) } else return morre() }
      }
      if (!p.ok && p.x + FL.pw < X - r) passou(p);
    }
    G.pipes = G.pipes.filter(p => p.x > -FL.pw - 10);
    if (G.y + r >= GY) { if (G.esc) { G.esc = false; G.inv = 1.3; G.vy = FL.jump * 1.25; G.y = GY - r - 1; G.shake = .2; AK.snd("quebra"); popT("Escudo salvou!", FL.W / 2, 190, "#7dd3fc", 24) } else morre() }
    else if (G.y - r < -40) { if (G.inv > 0 || G.esc) { G.y = r - 40; G.vy = 60 } else morre() }
  }
  function passou(p) {
    p.ok = true; G.n++; G.pts++; G.seco++; G.puro++; AK.max("canos", G.n); AK.max("seco", G.seco); AK.max("puro", G.puro);
    if (p.folga >= 0 && p.folga < 11 && !p.furou) { G.pts++; G.rasp++; AK.add("rasp"); AK.max("raspseq", G.rasp); popT("Raspão! +1", X + 34, G.y - 30, "#ffe27a", 22); G.stop = .035; AK.snd("raspao"); AK.vib(12); faisca(X + 6, G.y, "#ffe27a", 9, 160) } else { G.rasp = 0; AK.snd("ponto") }
    const s = $("#fl-sc"); if (s) s.textContent = G.pts;
    if (G.n % 10 === 0) { G.ban = 2.2; G.flash = .3; G.amb = []; AK.snd("mundo"); }
  }
  function morre() {
    G.st = "over"; G.morto = G.t; G.vy = Math.max(G.vy, 0); G.shake = .3; G.stop = .09; G.flash = .18; AK.snd("bate"); AK.vib([40, 40, 30]); faisca(X, G.y, "#fff", 14, 220);
    G.res = AK.end("flappy", G.pts, { src: "flappy", coins: Math.min(30, Math.floor(G.n / 2) + G.m) });
    const g = G; setTimeout(() => { if (G === g && G.st === "over") ui() }, 620);
  }
  /* bichinhos e clima de cada mundo */
  function ambiente(dt) {
    const k = mundo(G.n).fx; if (k && G.amb.length < 22 && Math.random() < dt * 9) {
      const x = Math.random() * (FL.W + 60), b = { x, k, s: .6 + Math.random() * .8, p: Math.random() * 6 };
      G.amb.push(k === "bolha" || k === "brasa" ? { ...b, y: GY, vy: k === "bolha" ? -46 : -70 } : k === "vagalume" ? { ...b, y: GY - 30 - Math.random() * 220, vy: 0, v: 5 } : { ...b, y: -8, vy: k === "neve" ? 48 : 38 });
    }
    for (const a of G.amb) { a.y += a.vy * a.s * dt; a.x -= (G.st === "over" ? 8 : 34) * dt; a.x += Math.sin(G.t * 2 + a.p) * 14 * dt; if (a.v) a.v -= dt } G.amb = G.amb.filter(a => a.y > -12 && a.y < GY + 4 && a.x > -12 && !(a.v <= 0));
  }
  /* ---------- desenho ---------- */
  function melancia(cx, x, y, s, ouro) {
    cx.save(); cx.translate(x, y); cx.scale(s, s); cx.rotate(-.25);
    if (ouro) { cx.fillStyle = "rgba(255,216,74,.3)"; cx.beginPath(); cx.arc(0, 2, 19 + Math.sin(G.t * 8) * 2, 0, 7); cx.fill() }
    for (const [r, c] of [[13, ouro ? "#c98a0c" : "#1f8a4c"], [11, ouro ? "#fff2b8" : "#c9f7d3"], [9.4, ouro ? "#ffd23f" : "#ff4f6d"]]) { cx.fillStyle = c; cx.beginPath(); cx.arc(0, -3, r, 0, Math.PI); cx.closePath(); cx.fill() }
    cx.fillStyle = ouro ? "#a35a00" : "#2a1020"; for (const [a, b] of [[-4.5, 0], [0, 2.4], [4.5, 0]]) { cx.beginPath(); cx.ellipse(a, b, 1, 1.7, 0, 0, 7); cx.fill() } cx.restore();
  }
  function poder(cx, k, x, y, s = 1) {
    cx.save(); cx.translate(x, y); cx.scale(s, s); cx.fillStyle = "rgba(8,14,40,.72)"; cx.strokeStyle = POD[k][1]; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(0, 0, 17, 0, 7); cx.fill(); cx.stroke(); cx.lineCap = "round"; cx.lineJoin = "round";
    if (k === "escudo") { cx.fillStyle = POD[k][1]; cx.beginPath(); cx.moveTo(0, -9); cx.lineTo(8, -6); cx.quadraticCurveTo(8, 5, 0, 10); cx.quadraticCurveTo(-8, 5, -8, -6); cx.closePath(); cx.fill() }
    else if (k === "ima") { cx.lineWidth = 5; cx.lineCap = "butt"; cx.strokeStyle = "#ef4444"; cx.beginPath(); cx.moveTo(-6, -8); cx.lineTo(-6, 1); cx.arc(0, 1, 6, Math.PI, 0, true); cx.lineTo(6, -8); cx.stroke(); cx.fillStyle = "#fff"; cx.fillRect(-8.5, -9, 5, 4); cx.fillRect(3.5, -9, 5, 4) }
    else { cx.strokeStyle = POD[k][1]; cx.lineWidth = 2.6; for (const q of [1, -1]) { cx.beginPath(); cx.moveTo(q * 10, q * 10); cx.lineTo(q * 3, q * 3); cx.moveTo(q * 3, q * 8); cx.lineTo(q * 3, q * 3); cx.lineTo(q * 8, q * 3); cx.stroke() } }
    cx.restore();
  }
  function draw(al) {
    const cv = $("#fl-cv"); if (!cv || !G) return; const cx = cv.getContext("2d"), { W, H } = FL, wd = mundo(G.n), k0 = cv.width / W;
    cx.setTransform(k0, 0, 0, k0, 0, 0); cx.save(); if (G.shake > 0 && !mgReduce()) cx.translate((Math.random() - .5) * 26 * G.shake, (Math.random() - .5) * 26 * G.shake);
    const sky = cx.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, wd.sky[0]); sky.addColorStop(1, wd.sky[1]); cx.fillStyle = sky; cx.fillRect(-10, -10, W + 20, H + 20);
    if (wd.stars) { cx.fillStyle = "#fff"; for (let i = 0; i < 46; i++) { const x = (i * 97 + 13) % W, y = (i * 53 + 7) % (GY - 60), z = i % 5 === 0 ? 3 : 2; cx.globalAlpha = (.4 + .6 * Math.abs(Math.sin(G.t * 1.5 + i))) * (wd.stars === 2 ? 1 : .8); cx.fillRect(x, y, z, z) } cx.globalAlpha = 1;
      cx.fillStyle = wd.stars === 2 ? "#ffe9a8" : "#f5f1d8"; cx.beginPath(); cx.arc(330, 90, 26, 0, 7); cx.fill(); cx.fillStyle = wd.sky[0]; cx.beginPath(); cx.arc(340, 84, 23, 0, 7); cx.fill() }
    else if (wd.fx === "bolha") { cx.fillStyle = "rgba(220,255,255,.07)"; for (let i = 0; i < 4; i++) { const x = 40 + i * 120 + Math.sin(G.t * .5 + i) * 18; cx.beginPath(); cx.moveTo(x, -10); cx.lineTo(x + 46, -10); cx.lineTo(x - 40, GY); cx.lineTo(x - 130, GY); cx.fill() } }
    else if (wd.fx === "brasa") { cx.fillStyle = "#1d0a10"; cx.beginPath(); cx.moveTo(150, GY); cx.lineTo(262, 330); cx.lineTo(318, 330); cx.lineTo(430, GY); cx.fill(); const lv = cx.createLinearGradient(0, 330, 0, 470); lv.addColorStop(0, "#ffb347"); lv.addColorStop(1, "rgba(255,80,20,0)"); cx.fillStyle = lv; cx.beginPath(); cx.moveTo(264, 330); cx.lineTo(316, 330); cx.lineTo(302, 390); cx.lineTo(306, 470); cx.lineTo(282, 420); cx.lineTo(276, 380); cx.fill() }
    else { cx.fillStyle = "#fff9c4"; cx.beginPath(); cx.arc(64, 96, 28, 0, 7); cx.fill(); cx.fillStyle = "rgba(255,255,200,.3)"; cx.beginPath(); cx.arc(64, 96, 44, 0, 7); cx.fill() }
    cx.fillStyle = wd.hill; for (let k = 0; k < 2; k++) { const off = -((cloudT * (14 + k * 10)) % 260); cx.beginPath(); cx.moveTo(-300 + off, GY); for (let x = -300 + off; x < W + 300; x += 260) cx.quadraticCurveTo(x + 130, GY - 90 + k * 40, x + 260, GY); cx.lineTo(W + 300, GY); cx.fill(); cx.globalAlpha = .6 } cx.globalAlpha = 1;
    cx.fillStyle = wd.cloud; for (const [x, y, s] of [[40, 130, 1], [240, 90, 1.3], [330, 220, .8], [130, 280, .7], [380, 330, 1]]) { const ox = ((x - cloudT * 10 * s) % (W + 140) + W + 140) % (W + 140) - 70; cx.beginPath(); cx.arc(ox, y, 17 * s, 0, 7); cx.arc(ox + 20 * s, y + 5, 13 * s, 0, 7); cx.arc(ox - 20 * s, y + 6, 12 * s, 0, 7); cx.fill() }
    for (const p of G.pipes) {
      const t = topo(p), c = wd.pipe;
      for (const [y, h, cap] of [[-10, t + 10, t - 26], [t + p.gap, GY - t - p.gap, t + p.gap]]) {
        const g = cx.createLinearGradient(p.x, 0, p.x + FL.pw, 0); g.addColorStop(0, c[0]); g.addColorStop(.45, c[1]); g.addColorStop(1, c[2]);
        cx.fillStyle = g; cx.fillRect(p.x + 5, y, FL.pw - 10, h); cx.fillRect(p.x, cap, FL.pw, 26); cx.fillStyle = "rgba(255,255,255,.18)"; cx.fillRect(p.x + 12, y, 6, h); cx.fillRect(p.x + 5, cap + 4, 7, 18);
        cx.strokeStyle = c[3]; cx.lineWidth = 2.5; cx.strokeRect(p.x + 5, y, FL.pw - 10, h); cx.strokeRect(p.x, cap, FL.pw, 26);
        if (wd.luz) { for (let i = 0; i < 5; i++) { cx.fillStyle = ["#ffe27a", "#7dff9b", "#7dd3fc"][(i + Math.floor(G.t * 3)) % 3]; cx.beginPath(); cx.arc(p.x + 8 + i * 13.5, cap + 13 + Math.sin(i * 1.5) * 4, 3.2, 0, 7); cx.fill() } cx.fillStyle = "#fff"; if (cap > t) { cx.beginPath(); cx.ellipse(p.x + FL.pw / 2, cap, FL.pw / 2, 5, 0, 0, 7); cx.fill() } }
        if (wd.fx === "brasa") { cx.strokeStyle = "rgba(255,120,40,.75)"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(p.x + 26, cap + 2); cx.lineTo(p.x + 33, cap + 12); cx.lineTo(p.x + 28, cap + 24); cx.stroke() }
      }
    }
    for (const m of G.mel) if (m.y != null) melancia(cx, m.x, m.y + Math.sin(G.t * 5 + m.off) * 3, 1, m.g);
    for (const w of G.pw) poder(cx, w.k, w.x, w.y + Math.sin(G.t * 4) * 5);
    const gr = wd.ground; cx.fillStyle = gr[0]; cx.fillRect(-10, GY, W + 20, FL.ground + 10); cx.fillStyle = gr[1]; cx.fillRect(-10, GY, W + 20, 13); cx.fillStyle = gr[2]; for (let x = -G.gx; x < W; x += 28) cx.fillRect(x, GY, 14, 13); cx.fillStyle = "rgba(0,0,0,.12)"; for (let x = -G.gx; x < W; x += 28) cx.fillRect(x + 6, GY + 26, 10, 4);
    for (const a of G.amb) {
      if (a.k === "neve") { cx.fillStyle = "rgba(255,255,255,.85)"; cx.beginPath(); cx.arc(a.x, a.y, 2.6 * a.s, 0, 7); cx.fill() } else if (a.k === "bolha") { cx.strokeStyle = "rgba(220,255,255,.6)"; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(a.x, a.y, 5 * a.s, 0, 7); cx.stroke() }
      else if (a.k === "brasa") { cx.fillStyle = `rgba(255,${120 + a.p * 15 | 0},50,.8)`; cx.beginPath(); cx.arc(a.x, a.y, 2.2 * a.s, 0, 7); cx.fill() } else if (a.k === "vagalume") { cx.globalAlpha = Math.abs(Math.sin(G.t * 2 + a.p)); cx.fillStyle = "#e8ff8a"; cx.beginPath(); cx.arc(a.x, a.y, 2.4, 0, 7); cx.fill(); cx.globalAlpha = 1 }
      else { cx.fillStyle = "rgba(90,170,70,.8)"; cx.save(); cx.translate(a.x, a.y); cx.rotate(G.t * 2 + a.p); cx.beginPath(); cx.ellipse(0, 0, 5 * a.s, 2.2 * a.s, 0, 0, 7); cx.fill(); cx.restore() }
    }
    const y = G.py + (G.y - G.py) * al, sh = Math.max(.25, 1 - (GY - y) / 460); cx.fillStyle = "rgba(0,0,0,.2)"; cx.beginPath(); cx.ellipse(X, GY + 9, 24 * sh + 6, 5 * sh + 2, 0, 0, 7); cx.fill();
    for (const q of G.fx) { cx.globalAlpha = Math.max(0, Math.min(1, q.t * 2)); cx.fillStyle = q.c; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill() } cx.globalAlpha = 1;
    enzola(cx, y);
    cx.textAlign = "center"; cx.lineJoin = "round"; cx.strokeStyle = "#0b1a33";
    const msg = (s, x, yy, sz, c = "#fff") => { cx.font = `800 ${sz}px "Chakra Petch",system-ui,sans-serif`; cx.lineWidth = sz * .17 + 1; cx.strokeText(s, x, yy); cx.fillStyle = c; cx.fillText(s, x, yy) };
    for (const p of G.pop) { cx.globalAlpha = Math.min(1, p.t * 2); msg(p.s, Math.max(70, Math.min(W - 70, p.x)), p.y, p.sz, p.c) } cx.globalAlpha = 1;
    if (G.st === "play" || G.st === "pause") {
      msg(String(G.pts), W / 2, 76, 52); if (G.ban > 0) { cx.globalAlpha = Math.min(1, G.ban); msg(mundo(G.n).n, W / 2, 142, 28, "#ffe27a"); cx.globalAlpha = 1 }
      let px = 26; for (const [k, v] of [["escudo", G.esc ? 1 : 0], ["ima", G.ima / 9], ["mini", G.mini / 9]]) if (v > 0) { poder(cx, k, px, 30, .95); if (k !== "escudo") { cx.strokeStyle = "#fff"; cx.lineWidth = 3; cx.beginPath(); cx.arc(px, 30, 19, -1.57, -1.57 + 6.28 * v); cx.stroke() } px += 44 } cx.strokeStyle = "#0b1a33";
    }
    if (G.st === "ready") { msg("Flappy Enzola", W / 2, 196, 40); msg(AK.dia ? "Desafio do dia" : "Toque para voar", W / 2, 246, 22, AK.dia ? "#ffe27a" : "#fff") }
    if (G.flash > 0 && !mgReduce()) { cx.globalAlpha = Math.min(.55, G.flash * 1.8); cx.fillStyle = "#fff"; cx.fillRect(-10, -10, W + 20, H + 20); cx.globalAlpha = 1 }
    cx.restore();
  }
  function enzola(cx, y) {
    const s = AK.skin(), img = s.img, z = R() / FL.r, sw = FL.r * 2.8, ok = img.complete && img.naturalWidth, h = ok ? sw * img.naturalHeight / img.naturalWidth : sw * 1.17, pe = sw * 1.17 / 2 - 2;
    cx.save(); cx.translate(X, y); cx.scale(z, z); if (G.inv > 0) cx.globalAlpha = .55 + .4 * Math.sin(G.t * 34);
    if (G.ima > 0) { cx.strokeStyle = "rgba(248,113,113,.5)"; cx.lineWidth = 2; for (let i = 0; i < 2; i++) { cx.beginPath(); cx.arc(0, 0, 34 + ((G.t * 40 + i * 22) % 44), 0, 7); cx.stroke() } }
    cx.save(); cx.rotate(G.st === "ready" ? 0 : G.rot); const k = G.wing > 0 ? Math.sin(Math.min(1, G.wing / .18) * Math.PI) * .12 : 0; cx.scale(1 - k * .6, 1 + k);
    cx.fillStyle = "#fff"; cx.strokeStyle = "#2b2160"; cx.lineWidth = 1.5; for (const q of [-1, 1]) { cx.save(); cx.translate(q * (sw / 2 - 2), 2); cx.rotate(q * (G.wing > 0 ? -.95 : -.25)); cx.beginPath(); cx.ellipse(0, -6, 6.5, 13, 0, 0, 7); cx.fill(); cx.stroke(); cx.restore() }
    if (ok) AK.por(cx, s, 0, pe, sw, cx.canvas.width / FL.W); else { cx.fillStyle = "#9aa7ff"; cx.beginPath(); cx.arc(0, 0, FL.r, 0, 7); cx.fill() } cx.restore();
    if (G.esc) { cx.fillStyle = "rgba(125,211,252,.2)"; cx.strokeStyle = "rgba(190,235,255,.95)"; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(0, 0, 38 + Math.sin(G.t * 6) * 1.5, 0, 7); cx.fill(); cx.stroke() }
    cx.restore(); cx.globalAlpha = 1;
  }
  /* ---------- telas ---------- */
  function ui() {
    for (const [i, v] of [["fl-sc", G.pts], ["fl-m", G.m], ["fl-b", best()]]) { const e = $("#" + i); if (e) e.textContent = v }
    const o = $("#fl-ov"); if (!o) return; const on = G.st === "pause" || (G.st === "over" && G.res); o.className = "ar-ov" + (on ? " on" : "");
    o.innerHTML = G.st === "pause" ? `<div class="ak-over"><h3>Pausado</h3><div class="cg-menu-a"><button class="btn" data-fl="go">Continuar</button></div></div>` : on ? AK.over(G.res, { t: "Bateu!", sub: `${G.n} canos, ${G.m} melancias`, again: `data-fl="again"` }) : "";
  }
  function pausa(on) { if (!G) return; if (on && G.st === "play") { G.st = "pause"; ui() } else if (!on && G.st === "pause") { G.st = "play"; G.vy = FL.jump * .7; ui() } }
  function fit() { const cv = $("#fl-cv"); if (!cv) return; const w = cv.getBoundingClientRect().width || 360, d = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(cv.width * FL.H / FL.W) }
  function mount(el) {
    try { const v = +localStorage.getItem("fl-best") || 0; if (v && user) { localStorage.removeItem("fl-best"); if (v > best()) hubScore("flappy", v) } } catch (e) { }   // recorde antigo, que ficava só no aparelho
    reset();
    el.innerHTML = `<div class="ar-game fl">${mgHud("Flappy", [["Pontos", "fl-sc", 0], ["Melancias", "fl-m", 0], ["Recorde", "fl-b", best()]], `<button class="iconbtn" data-fl="pause" aria-label="Pausar">⏸</button>`)}
      <div class="ar-stage fl-stage"><canvas id="fl-cv" width="${FL.W}" height="${FL.H}" aria-label="Flappy Enzola: toque para voar" role="img"></canvas><div class="ar-ov" id="fl-ov"></div></div>${AK.strip("flappy")}</div>`;
    fit(); ui(); AK.carrega(); if (stopLoop) stopLoop(); stopLoop = mgLoop($("#fl-cv"), step, draw);
    $("#fl-cv").addEventListener("pointerdown", e => { e.preventDefault(); bate() });
    $("#fl-ov").addEventListener("pointerdown", e => { if (G.st === "over" && !e.target.closest("button,.ak-over")) { e.preventDefault(); bate() } });
  }
  document.addEventListener("keydown", e => {
    if (!$("#fl-cv") || !G || $("#modal").innerHTML || /INPUT|TEXTAREA|BUTTON/.test((e.target && e.target.tagName) || "") && e.code !== "ArrowUp" && !e.target.closest(".fl")) return;
    if (["Space", "ArrowUp", "KeyW"].includes(e.code)) { e.preventDefault(); if (e.repeat) return; if (G.st === "pause") pausa(false); else bate() } else if (e.code === "KeyP") pausa(G.st === "play");
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && $("#fl-cv")) pausa(true) }); addEventListener("ak-pausa", () => { if ($("#fl-cv")) pausa(true) }); addEventListener("resize", () => fit());
  document.addEventListener("click", e => { const b = e.target.closest("[data-fl]"); if (!b || !$("#fl-cv")) return; b.blur(); const a = b.dataset.fl; if (a === "again") { reset(); ui() } else if (a === "go") pausa(false); else pausa(G.st === "play") });
  AR_EXT.flappy = { mount, stop() { if (stopLoop) stopLoop(); stopLoop = null; AK.sair(); G = null }, get dbg() { return G } };
})();
