/* Jogos Enzola — Torre de Hipopótamos (Minigames), estilo "Stack".
   O bloco vem pendurado no guindaste; toque (ou Espaço) para soltar. O que passar da borda cai; em cheio não corta.
   5 em cheio seguidos dão uma rede, que salva um erro. Blocos especiais: ouro, gelo e turbo. O mundo muda a cada 15 andares.
   Missões, medalhas, desafio do dia e quadro final vêm do arcade-base.js. */
(function () {
  const VW = 400, VH = 640, BH = 34, W0 = 180, CHEIO = 6;
  let T = null, stopLoop = null, rnd = Math.random, rival = [];
  const COLS = ["#f472b6", "#fb923c", "#facc15", "#4ade80", "#22d3ee", "#60a5fa", "#a78bfa", "#f43f5e"];
  const ESP = { ouro: ["#f5b301", "Ouro: em cheio, o bloco cresce"], gelo: ["#7dd3fc", "Gelo: os próximos ficam lentos"], turbo: ["#ef4444", "Turbo: vem rápido"] };
  const MUNDO = ["Cidade", "Nuvens", "Pôr do sol", "Estrelas", "Espaço"], best = () => hubBest("torre") || 0;
  function reset(vai) {
    AK.start("torre"); rnd = AK.rnd();
    T = { st: vai ? "play" : "ready", blocks: [{ x: VW / 2 - W0 / 2, w: W0, y: 0, c: "#64748b" }], cur: null, dir: 1, speed: 190, cam: 0, camT: 0, falls: [], parts: [], pops: [], score: 0, seq: 0, t: 0, hop: 0, shake: 0, lento: 0, rede: false, usou: false, mundo: 0, ult: 0, dead: 0, res: null };
    T.riv = rival.filter(p => p.score > 4).slice().sort((a, b) => a.score - b.score); nextBlock();
  }
  function nextBlock(igual) {
    const top = T.blocks[T.blocks.length - 1], n = T.blocks.length, a = rnd(), b = rnd();
    let k = igual ? igual.k : null; if (!igual && n > 5 && n - T.ult > 1 && a < .2) { k = b < .4 ? "ouro" : b < .75 ? "gelo" : "turbo"; T.ult = n; if (!T.viu) T.viu = {}; if (!T.viu[k]) { T.viu[k] = 1; pop(ESP[k][1], VW / 2, 0, 1.8, 15) } }
    T.dir = n % 2 ? 1 : -1; T.speed = Math.min(430, 190 + n * 7) * (k === "turbo" ? 1.45 : 1) * (T.lento > 0 ? .55 : 1);
    T.cur = { x: T.dir > 0 ? -top.w : VW, w: top.w, y: n * BH, c: k ? ESP[k][0] : COLS[n % COLS.length], k };
  }
  const pop = (s, x, y, t = 1, z = 22, c = "#fde047") => T.pops.push({ s, x, y, t, z, c, fixo: y === 0 });
  const brilho = (b, n, c) => { for (let i = 0; i < n; i++) T.parts.push({ x: b.x + Math.random() * b.w, y: b.y + BH / 2, vx: (Math.random() - .5) * 260, vy: Math.random() * 240, t: .8, c }) };
  function drop() {
    if (T.st === "ready") { T.st = "play"; ui(); return }
    if (T.st !== "play" || !T.cur) return;
    const top = T.blocks[T.blocks.length - 1], c = T.cur, l = Math.max(top.x, c.x), r = Math.min(top.x + top.w, c.x + c.w), ov = r - l, cheio = Math.abs(c.x - top.x) < CHEIO;
    if (ov <= 0) {
      T.falls.push({ ...c, vy: 0, vr: (Math.random() - .5) * 3, r: 0 }); T.seq = 0;
      if (T.rede) { T.rede = false; T.usou = true; T.shake = .25; AK.snd("gelo"); AK.vib([20, 30]); pop("A rede salvou!", VW / 2, top.y + BH, 1.3); return nextBlock(c) }
      T.cur = null; return over();
    }
    if (cheio) {
      T.seq++; c.x = top.x; const cresce = c.k === "ouro" ? 40 : c.k === "turbo" ? 24 : T.seq >= 3 ? 10 : 0;
      if (cresce && c.w < W0) { const w = Math.min(W0, c.w + cresce); c.x = Math.max(0, Math.min(VW - w, top.x - (w - c.w) / 2)); c.w = w }
      pop(T.seq > 1 ? `Perfeito! x${T.seq}` : "Perfeito!", VW / 2, c.y + BH); brilho(c, 18, c.k === "ouro" ? "#ffe27a" : "#fff"); AK.snd("fruta", T.seq); AK.vib(10);
      AK.add("cheio"); AK.max("seq", T.seq); if (c.k === "ouro") { AK.add("ouro"); AK.snd("ouro") }
      if (T.seq % 5 === 0 && !T.rede) { T.rede = true; AK.snd("poder"); pop("Rede de segurança!", VW / 2, c.y + BH * 2.4, 1.5, 24, "#86efac") }
    } else {
      T.seq = 0; const esq = c.x < top.x, cw = c.w - ov; AK.snd("quebra");
      T.falls.push({ x: esq ? c.x : r, w: cw, y: c.y, c: c.c, vy: 0, vr: (esq ? -1 : 1) * (1 + Math.random()), r: 0 }); c.x = l; c.w = ov;
    }
    if (T.lento > 0) T.lento--; if (c.k === "gelo") { T.lento = 4; AK.add("gelo"); AK.snd("gelo") }
    c.cheio = cheio; T.blocks.push(c); T.score = T.blocks.length - 1; T.hop = 1;
    AK.add("tot"); AK.max("an", T.score); if (!T.usou) AK.max("semrede", T.score);
    const m = Math.min(4, Math.floor(T.score / 15)); if (m > T.mundo) { T.mundo = m; pop(MUNDO[m], VW / 2, 0, 1.6, 34, "#fff"); AK.snd("mundo") }
    while (T.riv.length && T.riv[0].score < T.score) { const p = T.riv.shift(); if (!p.eu) pop(`Você passou ${p.n}!`, VW / 2, c.y + BH * 3, 1.5) }
    nextBlock(); ui();
  }
  function over() {
    T.st = "over"; T.shake = .4; AK.snd("bate"); AK.vib([20, 30, 20]);
    T.res = AK.end("torre", T.score, { src: "torre", coins: Math.min(40, Math.floor(T.score * 1.2)) }); const t = T; setTimeout(() => { if (T === t) ui() }, 900);
  }
  function step(dt) {
    if (!T || T.st === "pause") return; T.t += dt;
    if (T.st === "play" && T.cur) { T.cur.x += T.dir * T.speed * dt; if (T.cur.x + T.cur.w > VW + 40 && T.dir > 0) T.dir = -1; else if (T.cur.x < -40 && T.dir < 0) T.dir = 1 }
    for (const f of T.falls) { f.vy += 1400 * dt; f.y -= f.vy * dt; f.r += f.vr * dt } T.falls = T.falls.filter(f => f.y > T.cam - 600);
    for (const p of T.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 600 * dt } T.parts = T.parts.filter(p => p.t > 0);
    for (const p of T.pops) { p.t -= dt; if (!p.fixo) p.y += 30 * dt } T.pops = T.pops.filter(p => p.t > 0);
    T.camT = Math.max(0, T.blocks.length * BH - VH * .45); T.cam += (T.camT - T.cam) * Math.min(1, dt * 6);
    if (T.hop > 0) T.hop = Math.max(0, T.hop - dt * 2.6); if (T.shake > 0) T.shake -= dt;
  }
  const rr = (cx, x, y, w, h, r) => { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, Math.min(r, w / 2)) : cx.rect(x, y, w, h) };
  /* coisas que passam no céu, cada uma na sua altura (em andares) */
  function ceu(cx, Y) {
    const deriva = (v, per, f = 0) => ((T.t * v + f) % per + per) % per - 70;
    const em = (a, fn) => { const y = Y(a * BH); if (y > -90 && y < VH + 90) fn(y) };
    em(17, y => { const x = deriva(12, VW + 140, 90); cx.fillStyle = "#f43f5e"; cx.beginPath(); cx.arc(x, y, 30, 0, 7); cx.fill(); cx.fillStyle = "#fde047"; cx.beginPath(); cx.ellipse(x, y, 12, 30, 0, 0, 7); cx.fill(); cx.strokeStyle = "rgba(60,40,30,.6)"; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(x - 15, y + 26); cx.lineTo(x - 7, y + 46); cx.moveTo(x + 15, y + 26); cx.lineTo(x + 7, y + 46); cx.stroke(); cx.fillStyle = "#92541f"; rr(cx, x - 9, y + 45, 18, 12, 3); cx.fill() });
    em(26, y => { const x = VW - deriva(46, VW + 200); cx.fillStyle = "#fff"; cx.beginPath(); cx.ellipse(x, y, 36, 9, 0, 0, 7); cx.fill(); cx.fillStyle = "#3b82f6"; cx.beginPath(); cx.moveTo(x + 22, y - 4); cx.lineTo(x + 38, y - 22); cx.lineTo(x + 36, y); cx.fill(); cx.fillStyle = "#94a3b8"; cx.beginPath(); cx.moveTo(x - 6, y); cx.lineTo(x + 14, y + 18); cx.lineTo(x + 12, y); cx.fill(); cx.fillStyle = "#1e3a8a"; for (let i = 0; i < 5; i++) cx.fillRect(x - 24 + i * 9, y - 3, 4, 4) });
    em(38, y => { for (let i = 0; i < 4; i++) { const x = deriva(30, VW + 140, i * 26), q = y + Math.abs(i - 1.5) * 9, a = Math.sin(T.t * 9 + i) * 5; cx.strokeStyle = "rgba(40,20,60,.7)"; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(x - 9, q - a); cx.quadraticCurveTo(x - 4, q - 5, x, q); cx.quadraticCurveTo(x + 4, q - 5, x + 9, q - a); cx.stroke() } });
    em(54, y => { cx.fillStyle = "#fef3c7"; cx.beginPath(); cx.arc(320, y, 40, 0, 7); cx.fill(); cx.fillStyle = "rgba(170,140,90,.35)"; for (const [a, b, r] of [[-14, -8, 8], [10, 12, 11], [14, -16, 5]]) { cx.beginPath(); cx.arc(320 + a, y + b, r, 0, 7); cx.fill() } });
    em(66, y => { const x = deriva(20, VW + 140); cx.save(); cx.translate(x, y); cx.rotate(.3); cx.fillStyle = "#38bdf8"; cx.fillRect(-36, -8, 24, 16); cx.fillRect(12, -8, 24, 16); cx.fillStyle = "#e2e8f0"; cx.fillRect(-10, -11, 20, 22); cx.restore() });
    em(78, y => { cx.save(); cx.translate(84, y); cx.rotate(-.3); cx.strokeStyle = "#fcd9a0"; cx.lineWidth = 8; cx.beginPath(); cx.ellipse(0, 0, 62, 15, 0, 0, 7); cx.stroke(); cx.fillStyle = "#fb923c"; cx.beginPath(); cx.arc(0, 0, 34, 0, 7); cx.fill(); cx.beginPath(); cx.ellipse(0, 0, 62, 15, 0, 0, Math.PI); cx.stroke(); cx.restore() });
  }
  function draw() {
    const cv = $("#tw-cv"); if (!cv || !T) return; const cx = cv.getContext("2d"), s = cv.width / VW; cx.setTransform(s, 0, 0, s, 0, 0);
    const k = Math.min(1, (T.cam + VH * .2) / BH / 66);
    const sky = [[0, "#bae6fd", "#f0f9ff"], [.27, "#7dd3fc", "#e0f2fe"], [.5, "#fb923c", "#fde68a"], [.73, "#312e81", "#be185d"], [1, "#020617", "#1e1b4b"]];
    let i = 0; while (i < sky.length - 2 && sky[i + 1][0] <= k) i++; const A = sky[i], B = sky[i + 1], u = (k - A[0]) / (B[0] - A[0]);
    const mix = (a, b) => { const p = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, j) => Math.round(v + (y[j] - v) * u)).join(",")})` };
    const g = cx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, mix(A[1], B[1])); g.addColorStop(1, mix(A[2], B[2])); cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
    if (k > .6) { cx.globalAlpha = Math.min(1, (k - .6) * 4); cx.fillStyle = "#fff"; for (let j = 0; j < 60; j++) { const z = 1 + (j % 3) * .6; cx.fillRect((j * 97) % VW, (j * 61 + T.cam * .2) % VH, z, z) } cx.globalAlpha = 1 }
    for (let j = 0; j < 4; j++) { const cy = ((j * 230 + T.cam * .5) % (VH + 200)) - 100, X = (j * 151 + T.t * 10) % (VW + 160) - 80; cx.fillStyle = `rgba(255,255,255,${Math.max(.04, .72 - k * .8)})`; cx.beginPath(); cx.arc(X, cy, 26, 0, 7); cx.arc(X + 28, cy + 6, 20, 0, 7); cx.arc(X - 26, cy + 8, 18, 0, 7); cx.fill() }
    const sh = T.shake > 0 && !mgReduce() ? (Math.random() - .5) * 8 * T.shake : 0; cx.save(); cx.translate(sh, 0);
    const Y = y => VH - 70 - (y - T.cam);   // y do mundo (para cima) -> tela
    if (T.cam < 900) {   // cidade e árvores ao pé da torre
      const p = T.cam * .35, gy = VH - 70 + p; cx.fillStyle = "rgba(255,244,190,.35)"; cx.beginPath(); cx.arc(318, gy - 380, 62, 0, 7); cx.fill(); cx.fillStyle = "#fff3b0"; cx.beginPath(); cx.arc(318, gy - 380, 38, 0, 7); cx.fill();
      cx.fillStyle = "rgba(37,99,160,.22)"; for (let j = 0; j < 9; j++) { const h = 70 + (j * 53) % 90; cx.fillRect(j * 47 - 8, gy - h, 40, h + 200); if (j % 3 === 0) cx.fillRect(j * 47 + 10, gy - h - 16, 4, 16) }
      cx.fillStyle = "rgba(255,255,255,.4)"; for (let j = 0; j < 9; j++) { const h = 70 + (j * 53) % 90; for (let q = 0; q < h / 20 - 1; q++) if ((j + q) % 3) cx.fillRect(j * 47 + (q % 2 ? 0 : 14), gy - h + 10 + q * 20, 8, 9) }
      const g2 = Y(0); cx.fillStyle = "#4bb36b"; cx.beginPath(); cx.ellipse(60, g2 + 26, 150, 62, 0, 0, 7); cx.ellipse(350, g2 + 30, 160, 70, 0, 0, 7); cx.fill();
      for (const [ax, z] of [[34, 1], [372, 1.15], [326, .75]]) { cx.fillStyle = "#7a4a25"; cx.fillRect(ax - 4 * z, g2 - 34 * z, 8 * z, 36 * z); cx.fillStyle = "#1f8a4a"; cx.beginPath(); cx.arc(ax, g2 - 54 * z, 24 * z, 0, 7); cx.arc(ax - 17 * z, g2 - 40 * z, 17 * z, 0, 7); cx.arc(ax + 17 * z, g2 - 40 * z, 17 * z, 0, 7); cx.fill(); cx.fillStyle = "rgba(255,255,255,.18)"; cx.beginPath(); cx.arc(ax - 7 * z, g2 - 61 * z, 10 * z, 0, 7); cx.fill() }
      cx.fillStyle = "#16a34a"; cx.fillRect(0, g2, VW, 400); cx.fillStyle = "#4ade80"; cx.fillRect(0, g2, VW, 7); cx.fillStyle = "rgba(0,0,0,.1)"; for (let j = 0; j < 14; j++) cx.fillRect((j * 71) % VW, g2 + 20 + (j * 17) % 46, 16, 4);
    }
    ceu(cx, Y);
    /* recordes dos amigos e o seu, na altura de cada um */
    cx.font = `700 12px "Chakra Petch",system-ui,sans-serif`; const marca = (n, a, c) => { const y = Y((a + 1) * BH); if (y < 90 || y > VH) return; cx.strokeStyle = c; cx.globalAlpha = .75; cx.lineWidth = 1.5; cx.setLineDash([4, 5]); cx.beginPath(); cx.moveTo(0, y); cx.lineTo(VW, y); cx.stroke(); cx.setLineDash([]); const s2 = `${n} ${a}`, w = cx.measureText(s2).width + 14; cx.fillStyle = "rgba(8,16,44,.8)"; rr(cx, VW - w - 6, y - 20, w, 18, 9); cx.fill(); cx.globalAlpha = 1; cx.fillStyle = c; cx.textAlign = "center"; cx.fillText(s2, VW - w / 2 - 6, y - 7) };
    for (const p of T.riv) if (!p.eu) marca(String(p.n).slice(0, 14), p.score, "#fff"); if (best() > 4 && T.score <= best()) marca("Seu recorde", best(), "#ffe27a");
    const luxo = AK.completo("torre");
    const block = b => {
      const y = Y(b.y + BH); cx.fillStyle = b.c; rr(cx, b.x, y + .5, b.w, BH - 1, 6); cx.fill(); const q0 = Math.min(6, b.w / 3); cx.fillStyle = "rgba(255,255,255,.38)"; cx.fillRect(b.x + q0, y + 3, Math.max(0, b.w - q0 * 2), 4); cx.fillStyle = "rgba(0,0,0,.2)"; cx.fillRect(b.x + 2, y + BH - 6, Math.max(0, b.w - 4), 5);
      const n = Math.floor((b.w - 10) / 22), m0 = b.x + (b.w - n * 22) / 2; for (let q = 0; q < n; q++) { cx.fillStyle = (q + Math.round(b.y / BH)) % 3 ? "rgba(255,247,200,.92)" : "rgba(20,30,70,.38)"; cx.fillRect(m0 + q * 22 + 5, y + 11, 12, 13); cx.fillStyle = "rgba(0,0,0,.16)"; cx.fillRect(m0 + q * 22 + 5, y + 22, 12, 2) }
      if (b.k || luxo && b.cheio) { cx.strokeStyle = b.k === "gelo" ? "#e0f7ff" : b.k === "turbo" ? "#ffd0c2" : "#fff3b0"; cx.lineWidth = 2.5; rr(cx, b.x + 1.2, y + 1.7, Math.max(2, b.w - 2.4), BH - 3.4, 5); cx.stroke() }
    };
    for (const b of T.blocks) if (Y(b.y) > -40 && Y(b.y + BH) < VH + 40) block(b);
    const top = T.blocks[T.blocks.length - 1];
    if (T.cur && T.st !== "over") {   // guindaste
      const c = T.cur, y = Y(c.y + BH), m = c.x + c.w / 2; cx.strokeStyle = k > .6 ? "rgba(255,255,255,.55)" : "rgba(30,41,59,.55)"; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(m, -10); cx.lineTo(m, y - 20); cx.moveTo(m, y - 20); cx.lineTo(c.x + c.w * .2, y + 1); cx.moveTo(m, y - 20); cx.lineTo(c.x + c.w * .8, y + 1); cx.stroke(); cx.fillStyle = "#f59e0b"; cx.beginPath(); cx.arc(m, y - 20, 5, 0, 7); cx.fill();
      block(c); if (T.st === "play") { cx.strokeStyle = k > .4 ? "rgba(255,255,255,.5)" : "rgba(15,40,80,.35)"; cx.lineWidth = 1.5; cx.setLineDash([5, 6]); cx.strokeRect(top.x, y, top.w, BH); cx.setLineDash([]) }
    }
    if (T.rede) { const y = Y(top.y) + 10; cx.strokeStyle = "rgba(134,239,172,.95)"; cx.lineWidth = 2; cx.beginPath(); const a = top.x - 34, b = top.x + top.w + 34; for (let q = 0; q <= 12; q++) { const x = a + (b - a) * q / 12, d = Math.sin(q / 12 * Math.PI) * 14; q ? cx.lineTo(x, y + d) : cx.moveTo(x, y + d) } for (let q = 0; q < 12; q++) { const x = a + (b - a) * q / 12, d = Math.sin(q / 12 * Math.PI) * 14; cx.moveTo(x, y + d); cx.lineTo(x + (b - a) / 24, y + d + 11); cx.lineTo(x + (b - a) / 12, y + Math.sin((q + 1) / 12 * Math.PI) * 14) } cx.stroke() }
    for (const f of T.falls) { cx.save(); cx.translate(f.x + f.w / 2, Y(f.y + BH / 2)); cx.rotate(f.r); cx.fillStyle = f.c; rr(cx, -f.w / 2, -BH / 2, f.w, BH, 5); cx.fill(); cx.restore() }
    // Enzola no topo: pula a cada andar
    const sk = AK.skin("jogos/enzola.webp"), hop = Math.sin(T.hop * Math.PI) * 26, w = 72; cx.save(); cx.translate(top.x + top.w / 2, Y(top.y + BH) - hop); const sq = T.hop > .8 ? (T.hop - .8) * 1.2 : 0; cx.scale(1 + sq, 1 - sq); if (T.st === "over") cx.rotate(.6); cx.fillStyle = "rgba(0,0,0,.22)"; cx.beginPath(); cx.ellipse(0, hop, 26 - hop * .3, 4, 0, 0, 7); cx.fill(); AK.por(cx, sk, 0, 0, w, s); cx.restore();
    for (const p of T.parts) { cx.globalAlpha = Math.max(0, Math.min(1, p.t * 1.6)); cx.fillStyle = p.c; cx.fillRect(p.x, Y(p.y), 3.5, 3.5) } cx.globalAlpha = 1;
    cx.textAlign = "center"; cx.lineJoin = "round"; cx.strokeStyle = "rgba(8,16,44,.75)";
    for (const p of T.pops) { cx.globalAlpha = Math.min(1, p.t * 1.8); cx.font = `800 ${p.z}px "Chakra Petch",system-ui,sans-serif`; cx.lineWidth = p.z * .2; cx.fillStyle = p.c; const y = p.fixo ? (p.z > 20 ? 150 : 178) : Y(p.y) - 46; cx.strokeText(p.s, p.x, y, VW - 20); cx.fillText(p.s, p.x, y, VW - 20) } cx.globalAlpha = 1; cx.restore();
    if (T.st !== "ready") {
      cx.fillStyle = "#fff"; cx.font = `800 54px "Chakra Petch",system-ui,sans-serif`; cx.lineWidth = 7; cx.strokeStyle = "rgba(8,16,44,.4)"; cx.strokeText(T.score, VW / 2, 74); cx.fillText(T.score, VW / 2, 74);
      if (T.st !== "over") { for (let q = 0; q < 5; q++) { cx.fillStyle = T.rede || q < T.seq % 5 ? "#86efac" : "rgba(8,16,44,.35)"; cx.beginPath(); cx.arc(VW / 2 - 28 + q * 14, 94, 4.5, 0, 7); cx.fill() } }
      if (T.lento > 0) { cx.font = `700 13px "Chakra Petch",system-ui,sans-serif`; const s2 = `Lento por ${T.lento}`, z = cx.measureText(s2).width + 20; cx.fillStyle = "rgba(8,60,90,.8)"; rr(cx, 12, 14, z, 24, 12); cx.fill(); cx.fillStyle = "#e0f7ff"; cx.fillText(s2, 12 + z / 2, 30.5) }
    }
  }
  function ui() {
    const s = $("#tw-s"), b = $("#tw-b"); if (s) s.textContent = T.score; if (b) b.textContent = Math.max(best(), T.score);
    const o = $("#tw-ov"); if (!o) return;
    if (T.st === "ready") { o.className = "ar-ov mg-ov rdy"; o.innerHTML = `<div class="rn-start"><b>${AK.dia ? "Desafio do dia" : "Toque para começar"}</b><small>Solte o bloco bem em cima da torre. 5 em cheio seguidos dão uma rede, que salva um erro.</small></div>`; o.hidden = false }
    else if (T.st === "pause") { o.className = "ar-ov mg-ov"; o.innerHTML = `<div class="ak-over"><h3>Pausado</h3><div class="cg-menu-a"><button class="btn" data-tw="go">Continuar</button></div></div>`; o.hidden = false }
    else if (T.st === "over" && T.res) { o.className = "ar-ov mg-ov"; o.innerHTML = AK.over(T.res, { t: "A torre parou!", sub: MUNDO[T.mundo], again: `data-tw="again"` }); o.hidden = false }
    else o.hidden = true;
  }
  function pausa(on) { if (!T) return; if (on && T.st === "play") T.st = "pause"; else if (!on && T.st === "pause") T.st = "play"; else return; ui() }
  function fit() { const cv = $("#tw-cv"); if (!cv) return; const w = cv.closest(".tw").clientWidth || 360, mob = innerWidth < 861, av = innerHeight - (mob ? 236 : 130), px = Math.max(220, Math.min(w, av * VW / VH, 520)); cv.style.width = px + "px"; cv.style.height = px * VH / VW + "px"; const d = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(px * d); cv.height = Math.round(px * VH / VW * d) }
  function mount(el) {
    reset();
    el.innerHTML = `<div class="ar-game tw">${mgHud("Torre de Hipopótamos", [["Andares", "tw-s", 0], ["Recorde", "tw-b", best()]], `<button class="iconbtn" data-tw="pause" aria-label="Pausar">⏸</button>`)}
      <div class="ar-stage tw-stage"><canvas id="tw-cv" aria-label="Torre de Hipopótamos" role="img"></canvas><div class="ar-ov mg-ov" id="tw-ov"></div></div>${AK.strip("torre")}</div>`;
    fit(); ui(); AK.carrega(); AK.placar("torre").then(L => { rival = L.filter(x => !x.eu); if (T && T.st === "ready") T.riv = rival.filter(p => p.score > 4).sort((a, b) => a.score - b.score) });
    if (stopLoop) stopLoop(); stopLoop = mgLoop($("#tw-cv"), step, draw);
    const tap = e => { e.preventDefault(); drop() };
    $("#tw-cv").addEventListener("pointerdown", tap); $("#tw-ov").addEventListener("pointerdown", e => { if (T.st === "ready") tap(e) });
  }
  addEventListener("resize", () => { if ($("#tw-cv")) fit() });
  document.addEventListener("keydown", e => {
    if (!$("#tw-cv") || !T || e.repeat || $("#modal").innerHTML || /INPUT|TEXTAREA|BUTTON/.test((e.target && e.target.tagName) || "")) return;
    if (e.key === " " || e.key === "Enter" || e.key === "ArrowDown") { e.preventDefault(); if (T.st === "over") { if (!$("#tw-ov").hidden) { reset(true); ui() } } else if (T.st === "pause") pausa(false); else drop() }
    else if (e.key === "p" || e.key === "P") pausa(T.st === "play");
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && $("#tw-cv")) pausa(true) }); addEventListener("ak-pausa", () => { if ($("#tw-cv")) pausa(true) });
  document.addEventListener("click", e => { const b = e.target.closest("[data-tw]"); if (!b || !$("#tw-cv")) return; b.blur(); const a = b.dataset.tw; if (a === "again") { reset(true); ui() } else pausa(a === "pause" && T.st === "play") });
  AR_EXT.torre = { mount, stop() { if (stopLoop) stopLoop(); stopLoop = null; AK.sair(); T = null }, get dbg() { return T } };
})();
