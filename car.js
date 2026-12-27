/* Jogos Enzola — Enzola Car (Minigames): subida de ladeiras no estilo Hill Climb / Hill Drive.
   Dirija o carro personalizado na Garagem do Bichinho sem deixar o Enzola bater a cabeça no chão (capotar).
   Acelere (→ / D), freie e dê ré (← / A), turbo (Espaço / ↑ / N). No ar, acelerar inclina o nariz para cima e frear para baixo.
   Pegue ⛽ combustível, 🔥 nitro e 🪙 moedas (as moedas compram upgrades na Garagem). Física própria com passo fixo de 240 Hz. */
(function () {
  const H = 400, S = .72, G = 720, DT_HZ = 240;
  let R = null, stopLoop = null, W = 640, keys = { gas: 0, brake: 0, nit: 0 }, imgs = null, kb = null, lastUi = 0;
  const best = () => hubBest("car") || 0;

  /* ---------- terreno ---------- */
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
  const sstep = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function ramps(x) {   // rampas de salto: sobem devagar e caem rápido; o morro em volta fica mais plano. devolve [altura, peso]
    if (x < 1500) return [0, 0];
    const k = Math.floor((x - 1700) / 1500); let y = 0, w = 0;
    for (let i = Math.max(0, k - 1); i <= k + 1; i++) {
      const h = 30 + Math.min(i, 10) * 3 + hash(i + 9) * 12, len = 300 + h * 2, x0 = 1700 + i * 1500 + hash(i + 3) * 500;
      if (x >= x0 && x < x0 + len) y += h * sstep((x - x0) / len);
      else if (x >= x0 + len && x < x0 + len + 46) y += h * (1 - sstep((x - x0 - len) / 46));
      w = Math.max(w, sstep((x - (x0 - 160)) / 160) * (1 - sstep((x - (x0 + len + 46)) / 160)));
    }
    return [y, w];
  }
  function H_(x) {
    if (x < -400) x = -400;
    const A = Math.min(1, Math.max(0, (x - 450) / 9000)) * 74 + Math.min(1, Math.max(0, (x - 9000) / 40000)) * 34 + (x > 450 ? Math.min(1, (x - 450) / 500) * 12 : 0);
    const f = .6 * Math.sin(x / 230) + .28 * Math.sin(x / 101 + 1) + .12 * Math.sin(x / 53 + 2), r = ramps(x);
    return -(A * f * (1 - .8 * r[1])) - r[0];
  }
  const slope = x => (H_(x + 1.5) - H_(x - 1.5)) / 3;

  /* ---------- carro: parâmetros ---------- */
  function params(c) {
    const up = c.up || {}, m = QC.models[c.model] || QC.models.hatch, heavy = c.model === "monster" ? 1.1 : c.model === "sport" ? .94 : 1;
    return {
      power: 640 * (1 + .15 * (up.motor || 0)) * (c.model === "sport" ? 1.08 : c.model === "monster" ? 1.12 : 1),
      grip: 1.7 + .16 * (up.grip || 0) + (c.model === "monster" ? .2 : 0),
      k: 70 * (1 + .28 * (up.susp || 0)) * heavy, cd: 9 * (1 + .22 * (up.susp || 0)),
      vmax: 560 * (c.model === "sport" ? 1.1 : 1), tank: 100 + 25 * (up.tank || 0),
      boost: .85 + .18 * (up.nitro || 0), nitroMax: 100, nitroUse: 38 * (1 - .07 * (up.nitro || 0)), nitroPick: 32 + 8 * (up.nitro || 0),
      rw: m.r * S, wheels: m.wx.map(x => ({ lx: (x - 100) * S, ly: (92 - m.r - 60) * S })),
      bump: [{ lx: (m.sx + 3 - 100) * S, ly: (77 - 60) * S }, { lx: (184 - 100) * S, ly: (77 - 60) * S }],
      roof: [{ lx: (m.rt[0] - 30 - 100) * S, ly: (m.top - 60) * S }, { lx: (m.rt[0] + 30 - 100) * S, ly: (m.top - 60) * S }],
      head: { lx: (m.head[0] - 100) * S, ly: (m.head[1] - 60) * S }, I: 1900 * heavy
    };
  }
  function newState(c) {
    const P = params(c), y0 = H_(60) - P.rw - P.wheels[0].ly - 6;
    return { P, st: "ready", x: 60, y: y0, vx: 0, vy: 0, a: 0, w: 0, fuel: P.tank, nit: 45, maxX: 60, coins: 0, wa: [0, 0], air: 0, still: 0, t: 0, items: [], seg: 0, parts: [], why: "", pops: [], cam: { x: 0, y: 0 }, sh: 0, ground: 0 };
  }

  /* ---------- um passo de física (molas nas rodas + tração) ---------- */
  function contact(S, pt, rr, drive, inp, acc) {
    const ca = Math.cos(S.a), sa = Math.sin(S.a), rx = pt.lx * ca - pt.ly * sa, ry = pt.lx * sa + pt.ly * ca, px = S.x + rx, py = S.y + ry;
    const ty = H_(px), m = slope(px), inv = 1 / Math.sqrt(1 + m * m), pen = (py + rr - ty) * inv;
    if (pen <= 0) return { pen, px, py };
    const P = S.P, nx = m * inv, ny = -inv, tx = inv, tyv = m * inv;
    const vpx = S.vx - S.w * ry, vpy = S.vy + S.w * rx, vn = vpx * nx + vpy * ny, vt = vpx * tx + vpy * tyv;
    let Fn = (drive ? P.k : P.k * 2.2) * Math.min(pen, 20) - (drive ? P.cd : P.cd * 1.6) * vn; if (Fn < 0) Fn = 0;
    let Ft = 0;
    if (drive) {
      let d = 0; const nit = inp.nit && S.nit > 0;
      if (inp.gas && S.fuel > 0) d = P.power * (nit ? 1 + P.boost : 1) * (1 - Math.pow(Math.max(0, Math.min(1, vt / (P.vmax * (nit ? 1.3 : 1)))), 2));
      else if (inp.brake) d = vt > 30 ? -P.power * 1.1 : (vt > -190 ? -P.power * .55 : 0);
      else d = -1.4 * vt;
      const cap = P.grip * Fn; Ft = Math.max(-cap, Math.min(cap, d));
    } else Ft = Math.max(-P.grip * Fn, Math.min(P.grip * Fn, -2.2 * vt));
    const Fx = Fn * nx + Ft * tx, Fy = Fn * ny + Ft * tyv;
    acc.ax += Fx; acc.ay += Fy; acc.tq += rx * Fy - ry * Fx;
    return { pen, px, py, vt, Fn };
  }
  function step(S, inp, dt) {
    if (S.st !== "run") return;
    const P = S.P; S.t += dt;
    const acc = { ax: 0, ay: G, tq: 0 }; let n = 0;
    P.wheels.forEach((wp, i) => { const r = contact(S, wp, P.rw, true, inp, acc); if (r.pen > 0) { n++; S.wa[i] += (r.vt / P.rw) * dt } else S.wa[i] += (inp.gas && S.fuel > 0 ? 18 : 0) * dt });
    P.bump.forEach(b => contact(S, b, 3, false, inp, acc));
    S.ground = n;
    const nitOn = inp.nit && S.nit > 0 && S.fuel > 0;
    if (n === 0) {
      S.air += dt; acc.tq += (inp.gas ? -1 : inp.brake ? 1 : 0) * 7800;
      if (nitOn) { acc.ax += Math.cos(S.a) * P.power * .45; acc.ay += Math.sin(S.a) * P.power * .45 }
      S.w *= 1 - .35 * dt;
    } else { S.air = 0; S.w *= 1 - .9 * dt }
    if (nitOn) S.nit = Math.max(0, S.nit - P.nitroUse * dt);
    S.fuel = Math.max(0, S.fuel - dt * (inp.gas ? 2.3 : .9));
    S.vx += acc.ax * dt; S.vy += acc.ay * dt; S.w += (acc.tq / P.I) * dt;
    if (S.w > 9) S.w = 9; else if (S.w < -9) S.w = -9;
    S.x += S.vx * dt; S.y += S.vy * dt; S.a += S.w * dt;
    if (S.x < 8) { S.x = 8; if (S.vx < 0) S.vx = 0 }
    if (S.x > S.maxX) S.maxX = S.x;
    // cabeça ou teto no chão = capotou
    const ca = Math.cos(S.a), sa = Math.sin(S.a);
    const hit = (p, rr) => { const px = S.x + p.lx * ca - p.ly * sa, py = S.y + p.lx * sa + p.ly * ca; return py + rr > H_(px) };
    if (hit(P.head, 7) || P.roof.some(p => hit(p, 2))) { S.st = "dead"; S.why = "Capotou! O Enzola bateu a cabeça. 🤕"; S.sh = .5; return }
    if (S.fuel <= 0 && Math.abs(S.vx) < 10 && n > 0) { S.still += dt; if (S.still > 1.4) { S.st = "dead"; S.why = "Acabou o combustível! ⛽"; return } } else S.still = 0;
    for (const it of S.items) {
      if (it.got) continue;
      const dx = it.x - S.x, dy = it.y - S.y; if (dx * dx + dy * dy < 34 * 34) {
        it.got = 1;
        if (it.k === "coin") { S.coins += it.g ? 5 : 1; S.pops.push({ x: it.x, y: it.y, t: 0, s: it.g ? "+5" : "+1" }) }
        else if (it.k === "fuel") { S.fuel = Math.min(P.tank, S.fuel + P.tank * .5); S.pops.push({ x: it.x, y: it.y, t: 0, s: "⛽" }) }
        else { S.nit = Math.min(P.nitroMax, S.nit + P.nitroPick); S.pops.push({ x: it.x, y: it.y, t: 0, s: "🔥" }) }
      }
    }
    while (S.seg * 420 < S.x + 1400) {
      const i = S.seg++, x0 = i * 420 + 600, r = hash(i * 1.7 + 5);
      if (i % (6 + Math.min(10, Math.floor(i / 25))) === 2) S.items.push({ k: "fuel", x: x0 + 100, y: H_(x0 + 100) - 38 });
      else if (i % 7 === 4) S.items.push({ k: "nit", x: x0 + 100, y: H_(x0 + 100) - 38 });
      if (r < .62) { const cn = 3 + Math.floor(hash(i + .3) * 4), arc = hash(i + .7) < .5, gold = hash(i + .9) < .15; for (let j = 0; j < cn; j++) { const x = x0 + 170 + j * 34; S.items.push({ k: "coin", x, y: H_(x) - (arc ? 34 + Math.sin(j / Math.max(1, cn - 1) * Math.PI) * 40 : 32), g: gold && j === (cn >> 1) }) } }
    }
    if (S.items.length > 160) S.items = S.items.filter(it => !it.got && it.x > S.x - 600);
  }

  /* ---------- imagens ---------- */
  function loadImgs(c) {
    const im = QC.images(c), mk = svg => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); return i };
    const o = { body: mk(im.body), wheel: mk(im.wheel), ok: false };
    let n = 0; const done = () => { if (++n === 2) o.ok = true }; o.body.onload = o.wheel.onload = done; o.body.onerror = o.wheel.onerror = done;
    return o;
  }

  /* ---------- desenho ---------- */
  const SKY = [["#7fd0ff", "#e8f7ff", "#5cb85c", "#8b5a2b"], ["#ff9a6b", "#ffe0a8", "#6aa84f", "#7a4a25"], ["#10193a", "#34406f", "#2f6f4a", "#4a3220"], ["#8fb7ff", "#f0f6ff", "#e8f2ff", "#9bb0c8"]];
  const lerpC = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")" };
  function palette(m) { const f = m / 450, i = Math.floor(f) % 4, j = (i + 1) % 4, t = sstep((f - Math.floor(f) - .6) / .4); return SKY[i].map((c, k) => lerpC(c, SKY[j][k], t)) }
  /* desempenho: emojis desenhados uma vez em imagens pequenas (fillText de emoji é lento no celular) e gradientes reaproveitados */
  const SPR = {};
  function spr(ch, px) { const k = ch + px; if (SPR[k]) return SPR[k]; const c = document.createElement("canvas"); c.width = c.height = px * 2; const x = c.getContext("2d"); x.font = Math.round(px * 1.5) + "px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, px, px * 1.1); return SPR[k] = c }
  let gSky = null, gSkyK = "", gDark = null, gCtx = null, perf = { n: 0, t: 0, low: false };
  function draw(cv) {
    if (!R) return; const cx = cv.getContext("2d"), S_ = R, pal = palette(S_.maxX / 40);
    if (gCtx !== cx) { gCtx = cx; gSky = null; gDark = cx.createLinearGradient(0, 0, 0, H); gDark.addColorStop(0, "rgba(0,0,0,0)"); gDark.addColorStop(1, "rgba(0,0,0,.5)") }
    cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    const tx = S_.x - W * .33 + S_.vx * .12, ty = S_.y - H * .6;
    if (!S_.camInit) { S_.cam.x = tx; S_.cam.y = ty; S_.camInit = 1 }
    S_.cam.x += (tx - S_.cam.x) * .12; S_.cam.y += (ty - S_.cam.y) * .06;
    const camX = S_.cam.x, camY = S_.cam.y + (S_.sh > 0 ? (Math.random() - .5) * S_.sh * 16 : 0);
    const sk = pal[0] + pal[1]; if (!gSky || sk !== gSkyK) { gSkyK = sk; gSky = cx.createLinearGradient(0, 0, 0, H); gSky.addColorStop(0, pal[0]); gSky.addColorStop(1, pal[1]) } cx.fillStyle = gSky; cx.fillRect(0, 0, W, H);
    cx.fillStyle = "rgba(255,246,168,.22)"; cx.beginPath(); cx.arc(W * .8, 70, 46, 0, 7); cx.fill(); cx.fillStyle = "rgba(255,246,168,.95)"; cx.beginPath(); cx.arc(W * .8, 70, 26, 0, 7); cx.fill();
    for (let L = 0; L < 2; L++) {
      cx.fillStyle = L ? "rgba(0,0,0,.14)" : "rgba(0,0,0,.08)"; cx.beginPath(); cx.moveTo(0, H);
      const off = camX * (L ? .35 : .15); for (let x = 0; x <= W + 20; x += 20) { const wx = x + off; cx.lineTo(x, H * .62 - L * 18 - (Math.sin(wx / 160 + L * 2) * 38 + Math.sin(wx / 71) * 14)) }
      cx.lineTo(W, H); cx.fill();
    }
    cx.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 6; i++) { const x = ((i * 260 - camX * .25) % (W + 260) + (W + 260)) % (W + 260) - 130, y = 40 + (i * 53) % 90; cx.beginPath(); cx.ellipse(x, y, 40, 13, 0, 0, 7); cx.ellipse(x + 22, y - 8, 26, 12, 0, 0, 7); cx.fill() }
    const pts = []; for (let x = -10; x <= W + 10; x += 6) pts.push([x, H_(x + camX) - camY]);
    cx.beginPath(); cx.moveTo(-10, H + 10); pts.forEach(p => cx.lineTo(p[0], p[1])); cx.lineTo(W + 10, H + 10); cx.closePath();
    cx.fillStyle = pal[3]; cx.fill();
    cx.fillStyle = gDark; cx.fill();
    cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.strokeStyle = pal[2]; cx.lineWidth = 12; cx.lineJoin = "round"; cx.stroke(); cx.save(); cx.translate(0, -4); cx.strokeStyle = "rgba(255,255,255,.28)"; cx.lineWidth = 3; cx.stroke(); cx.restore();
    /* pedras na terra e tufos de grama, sempre nos mesmos lugares da pista */
    cx.fillStyle = "rgba(255,255,255,.1)"; cx.beginPath(); for (let q = Math.floor(camX / 46); q * 46 < camX + W + 20; q++) { const x = q * 46 - camX, z = Math.abs(q * 7919) % 97, y = H_(q * 46) - camY + 24 + z * .9, r = 3 + z % 6; cx.moveTo(x + r * 1.5, y); cx.ellipse(x, y, r * 1.5, r, 0, 0, 7) } cx.fill();
    cx.strokeStyle = pal[2]; cx.lineWidth = 2.5; cx.lineCap = "round"; cx.beginPath(); for (let q = Math.floor(camX / 70); q * 70 < camX + W + 20; q++) { const wx = q * 70 + Math.abs(q * 31) % 40, x = wx - camX, y = H_(wx) - camY - 3; cx.moveTo(x, y); cx.lineTo(x - 5, y - 9); cx.moveTo(x, y); cx.lineTo(x + 1, y - 12); cx.moveTo(x, y); cx.lineTo(x + 6, y - 8) } cx.stroke(); cx.lineCap = "butt";
    cx.font = "700 12px system-ui"; cx.textAlign = "center";
    for (let m = Math.ceil(camX / 4000) * 100; m * 40 < camX + W; m += 100) { const x = m * 40 - camX, y = H_(m * 40) - camY; cx.fillStyle = "#fff"; cx.fillRect(x - 1, y - 40, 3, 40); cx.fillStyle = "#f97316"; cx.fillRect(x - 22, y - 56, 44, 18); cx.fillStyle = "#fff"; cx.fillText(m + " m", x, y - 43) }
    cx.font = "22px system-ui"; cx.textBaseline = "middle";
    for (const it of S_.items) {
      if (it.got) continue; const x = it.x - camX; if (x < -30 || x > W + 30) continue; const y = it.y - camY + Math.sin(S_.t * 4 + it.x) * 3;
      if (it.k === "coin") { cx.fillStyle = it.g ? "#fb923c" : "#facc15"; cx.beginPath(); cx.arc(x, y, it.g ? 11 : 8, 0, 7); cx.fill(); cx.strokeStyle = "#a16207"; cx.lineWidth = 2; cx.stroke(); cx.fillStyle = "rgba(255,255,255,.55)"; cx.fillRect(x - 2, y - 5, 3, 8) }
      else cx.drawImage(spr(it.k === "fuel" ? "⛽" : "🔥", 14), x - 14, y - 14);
    }
    for (const p of S_.parts) { cx.globalAlpha = Math.max(0, p.l / p.m); if (p.s) { const im = spr(p.s, 8); cx.drawImage(im, p.x - camX - 8, p.y - camY - 8) } else { cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x - camX, p.y - camY, p.z * (.6 + .6 * (1 - p.l / p.m)), 0, 7); cx.fill() } } cx.globalAlpha = 1;
    const c = R.car, P = S_.P;
    cx.save(); cx.translate(S_.x - camX, S_.y - camY); cx.rotate(S_.a);
    if (c.neon) { const ng = cx.createLinearGradient(0, 17 * S, 0, 36 * S); ng.addColorStop(0, c.neon); ng.addColorStop(1, "rgba(0,0,0,0)"); cx.globalAlpha = .75; cx.fillStyle = ng; cx.fillRect(-92 * S, 14 * S, 184 * S, 20 * S); cx.globalAlpha = 1 }
    if (imgs && imgs.ok) cx.drawImage(mgSprite(imgs.body, 200 * S * cv.width / W), -100 * S, -60 * S, 200 * S, 100 * S);
    P.wheels.forEach((w, i) => {
      cx.fillStyle = "#0b0f14"; cx.beginPath(); cx.arc(w.lx, w.ly, P.rw + 3, Math.PI, 0); cx.fill();
      cx.save(); cx.translate(w.lx, w.ly); cx.rotate(S_.wa[i]); if (imgs && imgs.ok) cx.drawImage(imgs.wheel, -P.rw, -P.rw, P.rw * 2, P.rw * 2); cx.restore();
    });
    cx.restore();
    cx.font = "700 15px system-ui"; cx.fillStyle = "#fff"; cx.strokeStyle = "rgba(0,0,0,.55)"; cx.lineWidth = 3;
    for (const p of S_.pops) { cx.globalAlpha = Math.max(0, 1 - p.t); const x = p.x - camX, y = p.y - camY - p.t * 30; cx.strokeText(p.s, x, y); cx.fillText(p.s, x, y) } cx.globalAlpha = 1;
  }
  function tick(dt) {
    const S_ = R; if (!S_) return;
    const c = S_.car, ca = Math.cos(S_.a), sa = Math.sin(S_.a);
    if (S_.sh > 0) S_.sh = Math.max(0, S_.sh - dt);
    { const A = S_.pops; let j = 0; for (let i = 0; i < A.length; i++) { const p = A[i]; p.t += dt * 1.4; if (p.t < 1) A[j++] = p } A.length = j }
    { const A = S_.parts; let j = 0; for (let i = 0; i < A.length; i++) { const p = A[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; if (p.l > 0) A[j++] = p } A.length = j }
    if (S_.st !== "run") return;
    step(S_, { gas: keys.gas, brake: keys.brake, nit: keys.nit }, dt);
    const m = QC.models[c.model] || QC.models.hatch, rx = (m.sx - 100) * S * ca - (50 - 60) * S * sa, ry = (m.sx - 100) * S * sa + (50 - 60) * S * ca;
    const nitOn = keys.nit && S_.nit > 0 && S_.fuel > 0, emit = (keys.gas && S_.fuel > 0) || nitOn;
    if (emit && S_.parts.length < 120 && Math.random() < dt * (nitOn ? 90 : 45)) {
      const t = c.trail, px = S_.x + rx - 4, py = S_.y + ry, back = -Math.cos(S_.a) * 60;
      if (nitOn) S_.parts.push({ x: px, y: py, vx: back * 2 - 30, vy: (Math.random() - .5) * 40, l: .35, m: .35, z: 7, c: Math.random() < .5 ? "#60a5fa" : "#f97316" });
      else if (t === "smoke") S_.parts.push({ x: px, y: py, vx: back * .6, vy: -20, l: .7, m: .7, z: 6, c: "rgba(200,200,200,.7)" });
      else if (t === "fire") S_.parts.push({ x: px, y: py, vx: back, vy: (Math.random() - .5) * 30, l: .4, m: .4, z: 6, c: Math.random() < .5 ? "#f97316" : "#facc15" });
      else if (t === "bubbles") S_.parts.push({ x: px, y: py, vx: back * .4, vy: -40, l: .9, m: .9, z: 5, c: "rgba(186,230,253,.8)" });
      else if (t === "rainbow") S_.parts.push({ x: px, y: py, vx: back * .3, vy: 0, l: .8, m: .8, z: 6, c: "hsl(" + Math.floor(S_.t * 400 % 360) + ",90%,60%)" });
      else if (t === "stars") S_.parts.push({ x: px, y: py, vx: back * .5, vy: (Math.random() - .5) * 50, l: .8, m: .8, z: 14, s: "⭐" });
    }
    if (S_.st === "dead") end();
  }

  /* ---------- tela ---------- */
  function ui() {
    if (!R) return;
    const d = Math.max(0, Math.floor(R.maxX / 40 - 1.5)), s = $("#ec-s"), b = $("#ec-b"), f = $("#ec-f"), n = $("#ec-n"), k = $("#ec-c");
    if (s) s.textContent = d + " m"; if (b) b.textContent = Math.max(best(), d) + " m"; if (k) k.textContent = R.coins;
    if (f) { const p = Math.max(0, R.fuel / R.P.tank * 100); f.style.transform = `scaleX(${p / 100})`; f.parentElement.parentElement.classList.toggle("low", p < 22) }
    if (n) n.style.transform = `scaleX(${(Math.max(0, R.nit)) / 100})`;
    const bn = document.querySelector("[data-ec-nit]"); if (bn) bn.classList.toggle("empty", R.nit <= 0);
  }
  /* mede o tempo real entre quadros; se ficar lento por ~2 s, diminui a resolução do canvas */
  function perfTick() { const now = performance.now(); if (perf.last) { const d = now - perf.last; if (d < 200) { perf.t += d; perf.n++ } } perf.last = now; if (perf.n >= 120) { if (!perf.low && perf.t / perf.n > 24) { perf.low = true; fit() } perf.n = 0; perf.t = 0 } }
  function frame(dt) { tick(dt); if (R && (R.t - lastUi > .08 || R.st !== "run")) { lastUi = R.t; ui() } }
  function ov(html, cls) { const o = $("#ec-ov"); if (!o) return; o.className = "ar-ov mg-ov " + (cls || ""); o.innerHTML = html; o.hidden = !html }
  function readyUi() {
    ov(`<div class="ec-start"><div class="ec-prev">${QC.svg(R.car, { cls: "qc-svg" })}</div><b>Enzola Car</b><small>Segure ACELERAR e suba as ladeiras. Não deixe o Enzola bater a cabeça!</small><div class="cg-menu-a"><button class="btn" data-ec="go">🏁 Largar</button><button class="btn ghost" data-ec="garage">🔧 Garagem</button></div></div>`, "rdy");
  }
  function end() {
    if (!R || R.done) return; R.done = true; if (window.sePlay) sePlay("car");
    const d = Math.max(0, Math.floor(R.maxX / 40 - 1.5)), rec = d > 0 && hubScore("car", d), bonus = Math.floor(d / 20), gain = R.coins + bonus, c = R.car; c.coins += gain;
    try { ptGain(Math.min(12, Math.round(d / 120))); if (pt) { pt.fun = Math.min(100, pt.fun + 6); pt.en = Math.max(0, pt.en - 5) } ptSave() } catch (e) { }
    ui();
    setTimeout(() => {
      if (!R) return;
      ov(`<div class="ar-card2 ec-end"><h3>${R.why.startsWith("Capotou") ? "🤕 Capotou!" : "⛽ Fim da corrida"}</h3><p class="muted">${esc(R.why)}</p>
        <div class="ec-res"><div><span>Distância</span><b>${d} m</b></div><div><span>Recorde</span><b>${Math.max(best(), d)} m</b></div><div><span>Moedas</span><b>+${gain} 🪙</b></div></div>${rec ? `<p class="ec-rec">🏆 Novo recorde!</p>` : ""}
        <div class="cg-menu-a"><button class="btn" data-ec="again">↻ Jogar de novo</button><button class="btn ghost" data-ec="garage">🔧 Garagem</button><button class="btn ghost" data-ec="rank">🏆 Ranking</button></div></div>`);
    }, 650);
  }
  function reset() {
    if (!pt && typeof ptLoad === "function") { try { pt = ptLoad() } catch (e) { } }
    const c = QC.car(); R = newState(c); R.car = c; imgs = loadImgs(c); keys = { gas: 0, brake: 0, nit: 0 }; lastUi = 0;
  }
  function go() { if (R && R.st === "ready") { R.st = "run"; ov("") } }
  function fit() {
    const cv = $("#ec-cv"); if (!cv) return; const box = cv.parentElement.getBoundingClientRect(), wpx = Math.max(280, box.width), mob = innerWidth < 700;
    let hpx = mob ? Math.min(innerHeight * .5, wpx * .72) : Math.min(innerHeight - 250, wpx * .52); hpx = Math.max(210, hpx);
    W = Math.round(H * wpx / hpx); cv.style.height = hpx + "px"; cv.style.width = "100%";
    const dpr = perf.low ? 1 : Math.min(1.75, devicePixelRatio || 1); cv.width = Math.round(wpx * dpr); cv.height = Math.round(hpx * dpr); gCtx = null;
  }
  function setKey(k, v) { keys[k] = v ? 1 : 0; if (v && R && R.st === "ready") go() }
  function bindPad(el, k) {
    const dn = e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId) } catch (x) { } setKey(k, 1); el.classList.add("down") }, up = () => { keys[k] = 0; el.classList.remove("down") };
    el.addEventListener("pointerdown", dn); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("lostpointercapture", up); el.addEventListener("contextmenu", e => e.preventDefault());
  }
  function mount(el) {
    reset();
    el.innerHTML = `<div class="ar-game ec">${mgHud("Enzola Car", [["Distância", "ec-s", "0 m"], ["Recorde", "ec-b", best() + " m"]], `<button class="iconbtn" data-ec="garage" aria-label="Garagem" title="Garagem">🔧</button>`)}
      <div class="ar-stage ec-stage"><canvas id="ec-cv" aria-label="Enzola Car" role="img"></canvas>
        <div class="ec-bars"><div class="ec-bar fuel" title="Combustível"><span>⛽</span><div><i id="ec-f"></i></div></div><div class="ec-bar nit" title="Nitro"><span>🔥</span><div><i id="ec-n"></i></div></div><div class="ec-coin"><img src="loja/coin.webp" alt="Moedas"><b id="ec-c">0</b></div></div>
        <div class="ar-ov mg-ov" id="ec-ov"></div></div>
      <div class="ec-pad"><button class="ec-b brake" data-ec-brake aria-label="Freio e ré">🛑<small>FREIO</small></button><button class="ec-b nit" data-ec-nit aria-label="Turbo">🔥<small>TURBO</small></button><button class="ec-b gas" data-ec-gas aria-label="Acelerar">⛽<small>ACELERAR</small></button></div>
      <p class="muted ec-help">Teclado: → acelera · ← freia/ré · Espaço turbo. No ar, acelerar levanta o nariz e frear abaixa.</p></div>`;
    fit(); ui(); readyUi();
    bindPad($("[data-ec-gas]"), "gas"); bindPad($("[data-ec-brake]"), "brake"); bindPad($("[data-ec-nit]"), "nit");
    if (stopLoop) stopLoop(); stopLoop = mgLoop($("#ec-cv"), frame, () => { perfTick(); draw($("#ec-cv")) }, DT_HZ);
    const isG = k => k === "ArrowRight" || k === "d" || k === "D", isB = k => k === "ArrowLeft" || k === "a" || k === "A", isN = k => k === " " || k === "ArrowUp" || k === "n" || k === "N";
    kb = { d: e => { if (e.target && /input|textarea/i.test(e.target.tagName)) return; const k = e.key; if (isG(k)) { setKey("gas", 1); e.preventDefault() } else if (isB(k)) { setKey("brake", 1); e.preventDefault() } else if (isN(k)) { setKey("nit", 1); e.preventDefault() } },
      u: e => { const k = e.key; if (isG(k)) keys.gas = 0; else if (isB(k)) keys.brake = 0; else if (isN(k)) keys.nit = 0 } };
    addEventListener("keydown", kb.d); addEventListener("keyup", kb.u); addEventListener("resize", fit);
  }
  function stop() { if (stopLoop) stopLoop(); stopLoop = null; if (kb) { removeEventListener("keydown", kb.d); removeEventListener("keyup", kb.u); kb = null } removeEventListener("resize", fit); R = null; keys = { gas: 0, brake: 0, nit: 0 } }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ec]"); if (!b || !$("#ec-cv")) return; const a = b.dataset.ec;
    if (a === "go") go();
    else if (a === "again") { reset(); fit(); ui(); readyUi(); go() }
    else if (a === "rank") hubRanking("car");
    else if (a === "garage") { hubStopExt(); mgTab = "pet"; arSel = null; ptRoom = "garage"; renderLingo() }
  });

  AR_EXT.car = { mount, stop, _sim: { newState, step, H: H_, slope, params } };
})();
