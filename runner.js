/* Jogos Enzola — Enzola Runner (Minigames): corrida infinita.
   Toque/Espaço para pular (segure para pular mais alto; dá para pular de novo no ar), deslize para baixo/↓ para abaixar.
   Melancias enchem a barra da Fúria: cheia, o Enzola atropela tudo por alguns segundos. O cenário muda a cada 1.000 m.
   Física com passo fixo (120 Hz). Missões, medalhas, desafio do dia e quadro final vêm do arcade-base.js. */
(function () {
  const H = 360, GY = 300, GR = 2600, JV = -880, CUT = .45, SPD0 = 360, SPDMAX = 900, FURIA = 14, TF = 5, EX = 114;
  /* cenários: morro longe, morro perto, enfeite, terra, faixa de cima */
  const CENA = [
    { n: "Savana", h1: "rgba(214,158,72,.45)", h2: "#d9b65a", t: "#a16207", g: "#c9a227", d: "acacia" },
    { n: "Cidade", h1: "rgba(99,110,160,.5)", h2: "#7c88b8", t: "#4b5563", g: "#94a3b8", d: "predio" },
    { n: "Praia", h1: "rgba(56,170,215,.75)", h2: "#38bdf8", t: "#e2c079", g: "#f7e2a8", d: "coqueiro" },
    { n: "Neve", h1: "rgba(170,195,230,.7)", h2: "#dbe9f7", t: "#8fa8c4", g: "#ffffff", d: "pinheiro" },
  ];
  let R = null, stopLoop = null, W = 640, VH = H, rnd = Math.random, rival = [];
  const mask = () => mgImg("loja/ff-mascara.png"), best = () => hubBest("runner") || 0, cenaDe = x => CENA[Math.floor(Math.max(0, x) / 10000) % 4];
  function reset(run) {
    AK.start("runner"); rnd = AK.rnd();
    R = { st: run ? "run" : "ready", t: 0, x: 0, spd: SPD0, y: GY, vy: 0, ground: true, jumps: 0, hold: false, duck: false, sq: 0, obs: [], mel: [], parts: [], pops: [], next: 1.1, nextM: 2.4, score: 0, melons: 0, bonus: 0, shake: 0, dead: 0, prevY: GY, flash: 0, bar: 0, fur: 0, inv: 0, stop: 0, seco: 0, km: 0, res: null, band: null, caiu: false, uiT: 0 };
    const alvo = []; const meu = AK.gs("runner").b; if (meu > 1500) alvo.push({ x: meu, s: "Seu recorde", c: "#facc15" }); R.alvo = alvo; R.riv = rival.filter(p => p.score > 300).slice().sort((a, b) => a.score - b.score);
  }
  const hit = () => R.duck ? { x: 92, y: R.y - 30, w: 44, h: 28 } : { x: 92, y: R.y - 50, w: 42, h: 46 };
  function spawn() {
    const lv = Math.min(1, R.x / 30000), a = rnd(), b = rnd(), c = rnd(), d = rnd(), x = W + 40, m = R.x / 10; let o;
    if (m > 250 && a < .16 + lv * .1) o = { k: "fly", x, y: GY - 52 - b * 6, w: 40, h: 30, ph: c * 6, v: 1.18 };
    else if (m > 700 && a < .3 + lv * .08) o = { k: "bird", x: x + 60, y: GY - 190, w: 42, h: 26, ph: c * 6, v: 1.22 };
    else if (m > 400 && a < .46 + lv * .06) o = { k: "hole", x, y: GY, w: 86 + b * 34 + lv * 40, h: 0, v: 1 };
    else if (m > 550 && a < .6) o = { k: "log", x: x + 30, y: GY, w: 36, h: 36, v: 1.3, r: 0 };
    else if (a < .8) o = { k: "rock", x, y: GY, w: 34 + b * 14, h: 24 + c * 8, v: 1 };
    else o = { k: "crate", x, y: GY, w: 34, h: 34 * (1 + (b < .25 + lv * .3 ? 1 : 0)), v: 1 };
    R.obs.push(o);
    if (m > 600 && d < .14 + lv * .1 && (o.k === "rock" || o.k === "crate")) R.obs.push({ k: "rock", x: o.x + o.w + 150 + c * 60, y: GY, w: 30, h: 22, v: 1 });
    R.next = Math.max(.66, 1.35 - lv * .55) + rnd() * .7 + (o.v > 1.2 ? .25 : 0) + (o.k === "hole" ? .1 : 0);
    for (const q of R.mel) if (!q.got && q.y > GY - 60 && q.x > o.x - 60 && q.x < o.x + o.w + 60) q.y = GY - 118;   // melancia nunca fica dentro do obstáculo
  }
  function spawnMelons() {
    const n = 3 + Math.floor(rnd() * 3), arc = rnd() < .6, gold = rnd() < .14, x0 = W + 40, perto = R.obs.find(o => o.x + o.w > W - 40 && !["fly", "bird"].includes(o.k)), ar = arc || !!perto, xc = perto ? perto.x + perto.w / 2 - (n - 1) * 19 : x0;
    for (let i = 0; i < n; i++) R.mel.push({ x: xc + i * 38, y: ar ? GY - 74 - Math.sin(i / (n - 1) * Math.PI) * 66 : GY - 40, g: gold && i === Math.floor(n / 2) });
    R.nextM = 1.6 + rnd() * 2;
  }
  function jump() {
    if (R.st === "ready") { R.st = "run"; ui() }
    if (R.st !== "run" || R.caiu) return;
    if (R.ground) { R.vy = JV; R.ground = false; R.jumps = 1; R.hold = true; R.sq = -.18; dust(6); AK.snd("pulo") }
    else if (R.jumps < 2) { R.vy = JV * .82; R.jumps = 2; R.hold = true; R.flash = .25; AK.snd("pulo2"); for (let i = 0; i < 8; i++) R.parts.push({ x: 110, y: R.y - 20, vx: -80 - Math.random() * 120, vy: (Math.random() - .5) * 200, t: .5, c: "#fff" }) }
  }
  function dust(n) { const c = cenaDe(R.x).g; for (let i = 0; i < n; i++) R.parts.push({ x: 100 + Math.random() * 20, y: GY - 2, vx: -R.spd * .3 - Math.random() * 80, vy: -Math.random() * 90, t: .45, c }) }
  const pop = (s, x, y, g, big) => R.pops.push({ s, x, y, t: big ? 1.3 : .8, g, big });
  function furia() { R.fur = TF; R.bar = 0; AK.add("furia"); AK.snd("poder"); AK.vib([20, 30, 40]); R.shake = .2; pop("Fúria!", W / 2, 110, true, true) }
  function step(dt) {
    if (!R || R.st === "pause") return; if (R.stop > 0) { R.stop -= dt; return }
    R.t += dt;
    for (const p of R.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt } R.parts = R.parts.filter(p => p.t > 0);
    for (const p of R.pops) { p.t -= dt; p.y -= 40 * dt } R.pops = R.pops.filter(p => p.t > 0);
    for (const k of ["shake", "flash", "inv"]) if (R[k] > 0) R[k] -= dt;
    R.sq += (0 - R.sq) * Math.min(1, dt * 12); R.prevY = R.y;
    if (R.st === "dead") { R.dead += dt; R.vy += GR * dt; R.y = R.caiu ? R.y + R.vy * dt : Math.min(GY, R.y + R.vy * dt); return }
    if (R.st !== "run") return;
    if (R.fur > 0) { R.fur -= dt; if (R.fur <= 0) R.inv = 1.1; if (Math.random() < dt * 60) R.parts.push({ x: 92, y: R.y - 8 - Math.random() * 50, vx: -R.spd * .5, vy: -60 - Math.random() * 80, t: .4, c: ["#ff6a1f", "#ffd23f", "#ff3b3b"][Math.floor(Math.random() * 3)] }) }
    else if (AK.completo("runner") && Math.random() < dt * 30) R.parts.push({ x: 94, y: R.y - 10 - Math.random() * 44, vx: -R.spd * .5, vy: -30, t: .5, c: "#ffe27a" });
    R.spd = Math.min(SPDMAX, SPD0 + R.t * 9); const dx = R.spd * (R.fur > 0 ? 1.25 : 1) * dt; R.x += dx; R.seco += dx / 10;
    const h0 = hit(), sobre = R.fur <= 0 && R.inv <= 0 && R.obs.find(o => o.k === "hole" && EX > o.x + 8 && EX < o.x + o.w - 8);
    if (!R.ground) {
      if (!R.hold && R.vy < JV * CUT) R.vy = JV * CUT; R.vy += GR * dt * (R.duck ? 2.2 : 1); R.y += R.vy * dt;
      if (R.y >= GY) { if (sobre) return cai(); R.y = GY; R.vy = 0; R.ground = true; R.jumps = 0; R.sq = .22; dust(5) }
    } else { if (sobre) return cai(); if (Math.random() < dt * 14) dust(1) }
    for (const o of R.obs) {
      o.x -= dx * o.v; if (o.k === "log") o.r -= dx * o.v / 18; if (o.k === "bird" && o.x < W * .62 + 120) o.y += (GY - 54 - o.y) * Math.min(1, dt * 3.4);
      if (!o.ok && o.x + o.w < 90) { o.ok = true; if (o.k === "hole" && R.fur <= 0) AK.add("buraco"); if (o.sob) AK.add("abaixo") }
    }
    for (const m of R.mel) m.x -= dx; R.obs = R.obs.filter(o => o.x + o.w > -60 && !o.fim); R.mel = R.mel.filter(m => m.x > -40 && !m.got);
    R.next -= dt; if (R.next <= 0) spawn(); R.nextM -= dt; if (R.nextM <= 0) spawnMelons();
    const h = hit();
    for (const o of R.obs) {
      if (o.k === "hole") continue; const ar = o.k === "fly" || o.k === "bird", ox = o.x + 6, ow = o.w - 12, oh = o.h - 6, oy = ar ? o.y - o.h / 2 + 4 : o.y - oh;
      const nx = h.x < ox + ow && h.x + h.w > ox; if (nx && ar && R.duck && R.ground) o.sob = true;
      if (nx && h.y < oy + oh && h.y + h.h > oy) {
        if (R.fur > 0) { o.fim = true; R.bonus += 20; AK.add("atrop"); pop("+20", o.x + 10, oy - 6, true); R.shake = .16; R.stop = .03; AK.snd("quebra"); AK.vib(15); for (let i = 0; i < 12; i++) R.parts.push({ x: o.x + 16, y: oy + oh / 2, vx: 60 + Math.random() * 260, vy: -Math.random() * 320, t: .6, c: ["#b45309", "#94a3b8", "#fde68a"][i % 3] }) }
        else if (R.inv <= 0) return die();
      }
    }
    for (const m of R.mel) if (!m.got && Math.abs(m.x - (h.x + h.w / 2)) < 30 && Math.abs(m.y - (h.y + h.h / 2)) < 36) {
      const n = m.g ? 5 : 1; m.got = true; R.melons += n; R.seco = 0; AK.add("mel", n); R.seq = R.t - (R.ultM || 0) < .6 ? (R.seq || 0) + 1 : 0; R.ultM = R.t; pop("+" + n * 10, m.x, m.y - 10, m.g); AK.snd(m.g ? "ouro" : "fruta", R.seq); AK.vib(6);
      if (R.fur <= 0) { R.bar = Math.min(FURIA, R.bar + n); if (R.bar >= FURIA) furia() }
    }
    const mt = Math.floor(R.x / 10); R.score = mt + R.melons * 10 + R.bonus; AK.max("m", mt); AK.max("seco", Math.floor(R.seco));
    if (Math.floor(mt / 1000) > R.km) { R.km = Math.floor(mt / 1000); pop(cenaDe(R.x).n, W / 2, 96, false, true); AK.snd("mundo") }
    while (R.riv.length && R.riv[0].score < R.score) { const p = R.riv.shift(); if (R.t > 2) pop(`Você passou ${p.n}!`, W / 2, 140, true, true) }
    if ((R.uiT -= dt) <= 0) { R.uiT = .12; placarUI() }
  }
  function cai() { R.caiu = true; R.vy = 120; R.ground = false; die(true) }
  function die(buraco) {
    R.st = "dead"; R.shake = .4; R.stop = .08; if (!buraco) R.vy = -500; R.dead = 0; AK.snd("bate"); AK.vib([30, 40, 30]);
    R.res = AK.end("runner", R.score, { src: "runner", coins: Math.min(40, Math.floor(R.score / 60)), x: Math.floor(R.x) }); placarUI(); const r = R; setTimeout(() => { if (R === r) ui() }, 700);
  }
  function placarUI() { const s = $("#rn-s"), b = $("#rn-b"), m = $("#rn-m"); if (s) s.textContent = R.score; if (m) m.textContent = Math.floor(R.x / 10) + " m"; if (b) b.textContent = Math.max(best(), R.score) }
  function ui() {
    placarUI(); const o = $("#rn-ov"); if (!o) return;
    if (R.st === "ready") { o.className = "ar-ov mg-ov rdy"; o.innerHTML = `<div class="rn-start"><b>${AK.dia ? "Desafio do dia" : "Toque para correr"}</b><small>Toque pula, segure pula mais alto, toque de novo no ar para o pulo duplo. Deslize para baixo para abaixar.</small></div>`; o.hidden = false }
    else if (R.st === "pause") { o.className = "ar-ov mg-ov"; o.innerHTML = `<div class="ak-over"><h3>Pausado</h3><div class="cg-menu-a"><button class="btn" data-rn="go">Continuar</button></div></div>`; o.hidden = false }
    else if (R.st === "dead" && R.res) { o.className = "ar-ov mg-ov"; o.innerHTML = AK.over(R.res, { t: R.caiu ? "Caiu no buraco!" : "Bateu!", sub: `${Math.floor(R.x / 10).toLocaleString("pt-BR")} m, ${R.melons} melancias`, again: `data-rn="again"` }); o.hidden = false }
    else o.hidden = true;
  }
  /* ---------- desenho ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  function sky() {   // dia -> pôr do sol -> noite -> amanhecer (a cada 5 km)
    const k = (R.x / 50000) % 1, P = [[0, "#7dd3fc", "#e0f2fe"], [.35, "#60a5fa", "#fde68a"], [.5, "#f97316", "#fcd34d"], [.62, "#312e81", "#7c3aed"], [.85, "#0b1029", "#1e1b4b"], [1, "#7dd3fc", "#e0f2fe"]];
    let i = 0; while (i < P.length - 2 && P[i + 1][0] <= k) i++; const a = P[i], b = P[i + 1], u = (k - a[0]) / (b[0] - a[0]), p = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16));
    const mix = (c1, c2) => { const x = p(c1), y = p(c2); return `rgb(${x.map((v, j) => Math.round(lerp(v, y[j], u))).join(",")})` }; return { top: mix(a[1], b[1]), bot: mix(a[2], b[2]), night: k > .58 && k < .92 };
  }
  function enfeite(cx, d, x, i, noite) {
    cx.save(); cx.translate(x, GY); if (noite) cx.filter = "none"; const s = .85 + (i * 37 % 10) / 22; cx.scale(s, s);
    if (d === "acacia") { cx.strokeStyle = "#6b4423"; cx.lineWidth = 7; cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(6, -40, -6, -78); cx.moveTo(2, -44); cx.lineTo(24, -76); cx.stroke(); cx.fillStyle = "#6f8f2f"; for (const [a, b, r] of [[-14, -84, 34], [22, -82, 28], [2, -94, 26]]) { cx.beginPath(); cx.ellipse(a, b, r, 12, 0, 0, 7); cx.fill() } }
    else if (d === "predio") { const h = 90 + (i * 53 % 80), w = 62; cx.fillStyle = ["#46517f", "#3a4470", "#56618f"][i % 3]; cx.fillRect(-w / 2, -h, w, h); for (let y = -h + 10; y < -12; y += 18) for (let q = -22; q < 24; q += 15) { cx.fillStyle = (i * 7 + q * 3 + y * 5) % 4 ? (noite ? "#ffd86b" : "#c7d6f5") : "rgba(0,0,0,.2)"; cx.fillRect(q, y, 8, 10) } }
    else if (d === "coqueiro") { cx.strokeStyle = "#9a6b3a"; cx.lineWidth = 8; cx.lineCap = "round"; cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(4, -50, 20, -92); cx.stroke(); cx.strokeStyle = "#2f9e4f"; cx.lineWidth = 7; for (const [a, b] of [[-36, -84], [-22, -116], [20, -128], [58, -114], [66, -80]]) { cx.beginPath(); cx.moveTo(20, -92); cx.quadraticCurveTo((20 + a) / 2, Math.min(-92, b) - 16, a, b); cx.stroke() } cx.fillStyle = "#7a4a22"; cx.beginPath(); cx.arc(16, -88, 5, 0, 7); cx.arc(26, -86, 5, 0, 7); cx.fill() }
    else { cx.fillStyle = "#5b4636"; cx.fillRect(-5, -16, 10, 16); for (const [y, w] of [[-14, 32], [-40, 25], [-64, 17]]) { cx.fillStyle = "#2f6f5b"; cx.beginPath(); cx.moveTo(-w, y); cx.lineTo(0, y - 40); cx.lineTo(w, y); cx.fill(); cx.fillStyle = "#f3f9ff"; cx.beginPath(); cx.moveTo(-w * .42, y - 23); cx.lineTo(0, y - 40); cx.lineTo(w * .42, y - 23); cx.quadraticCurveTo(0, y - 15, -w * .42, y - 23); cx.fill() } }
    cx.restore();
  }
  function cena(cx, c, noite) {
    const hills = (sp, base, amp, col, per) => { cx.fillStyle = col; cx.beginPath(); cx.moveTo(-10, H); const off = (R.x * sp) % per; for (let x = -10 - off; x <= W + per; x += 20) cx.lineTo(x, base - amp * (.5 + .5 * Math.sin((x + R.x * sp) / per * Math.PI * 2))); cx.lineTo(W + 10, H); cx.fill() };
    if (c.d === "coqueiro") { cx.fillStyle = c.h1; cx.fillRect(-10, GY - 62, W + 20, 62); cx.strokeStyle = "rgba(255,255,255,.55)"; cx.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = ((i * 113 - R.x * .12) % (W + 80) + W + 80) % (W + 80) - 40; cx.beginPath(); cx.moveTo(x, GY - 50 + (i % 4) * 11); cx.lineTo(x + 26, GY - 50 + (i % 4) * 11); cx.stroke() } hills(.2, GY - 4, 14, "#f0d592", 300) }
    else { hills(.08, GY - 40, 60, c.h1, 420); hills(.2, GY - 14, 40, c.h2, 300) }
    const per = 235, base = R.x * .34, i0 = Math.floor((base - 120) / per); for (let i = i0; i * per < base + W + 120; i++) enfeite(cx, c.d, i * per - base + (i * 61 % 70), Math.abs(i), noite);
    if (noite) { const q = cx.createLinearGradient(0, GY - 190, 0, GY); q.addColorStop(0, "rgba(10,14,50,0)"); q.addColorStop(.55, "rgba(10,14,50,.45)"); q.addColorStop(1, "rgba(10,14,50,.55)"); cx.fillStyle = q; cx.fillRect(-10, GY - 190, W + 20, 190) }
    cx.fillStyle = c.t; cx.fillRect(-10, GY, W + 20, H - GY + 4); cx.fillStyle = c.g; cx.fillRect(-10, GY, W + 20, 9); cx.fillStyle = "rgba(0,0,0,.12)"; for (let x = -(R.x % 40); x < W; x += 40) cx.fillRect(x, GY + 18, 20, 4); if (noite) { cx.fillStyle = "rgba(10,14,50,.35)"; cx.fillRect(-10, GY, W + 20, H - GY + 4) }
  }
  function placa(cx, x, a, b, cor) { cx.fillStyle = "#6b4423"; cx.fillRect(x - 3, GY - 52, 6, 52); cx.fillStyle = cor; cx.strokeStyle = "rgba(0,0,0,.35)"; cx.lineWidth = 2; cx.beginPath(); cx.roundRect ? cx.roundRect(x - 42, GY - 80, 84, 34, 7) : cx.rect(x - 42, GY - 80, 84, 34); cx.fill(); cx.stroke(); cx.fillStyle = "#1c2333"; cx.textAlign = "center"; cx.font = `800 ${b ? 13 : 16}px "Chakra Petch",system-ui`; cx.fillText(a, x, GY - (b ? 66 : 58)); if (b) { cx.font = "700 11px system-ui"; cx.fillText(b, x, GY - 52) } }
  function draw(al) {
    const cv = $("#rn-cv"); if (!cv || !R) return; const cx = cv.getContext("2d"), k0 = cv.width / W, up = VH - H; cx.setTransform(k0, 0, 0, k0, 0, up * k0);
    if (R.shake > 0 && !mgReduce()) cx.translate((Math.random() - .5) * 26 * R.shake, (Math.random() - .5) * 14 * R.shake);
    const s = sky(), g = cx.createLinearGradient(0, -up, 0, GY); g.addColorStop(0, s.top); g.addColorStop(1, s.bot); cx.fillStyle = g; cx.fillRect(-14, -up - 10, W + 28, VH + 20);
    const sy = 70 - up * .45;
    if (s.night) { cx.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 46; i++) { const x = ((i * 137 - R.x * .01) % W + W) % W; cx.fillRect(x, -up + (i * 53) % (200 + up), 1.7, 1.7) } cx.fillStyle = "#fef9c3"; cx.beginPath(); cx.arc(W - 90, sy, 22, 0, 7); cx.fill() } else { cx.fillStyle = "rgba(255,240,180,.9)"; cx.beginPath(); cx.arc(W - 90, sy + (R.x / 50000 % 1) * 160, 26, 0, 7); cx.fill() }
    cx.fillStyle = s.night ? "rgba(160,170,220,.18)" : "rgba(255,255,255,.72)"; for (let i = 0; i < 5; i++) { const x = ((i * 233 - R.x * .05) % (W + 200) + W + 200) % (W + 200) - 100, y = -up + 40 + (i * 71) % (110 + up * .7), z = .7 + (i % 3) * .25; cx.beginPath(); cx.arc(x, y, 17 * z, 0, 7); cx.arc(x + 21 * z, y + 5, 13 * z, 0, 7); cx.arc(x - 20 * z, y + 6, 12 * z, 0, 7); cx.fill() }
    const pos = R.x % 10000, i0 = Math.floor(R.x / 10000); cena(cx, CENA[i0 % 4], s.night); if (pos > 9000) { cx.globalAlpha = (pos - 9000) / 1000; cena(cx, CENA[(i0 + 1) % 4], s.night); cx.globalAlpha = 1 }
    if (cenaDe(R.x + 500).n === "Neve") { cx.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 34; i++) { const x = ((i * 97 - R.x * .5 - R.t * 20) % W + W) % W, y = -up + ((i * 61 + R.t * (50 + i % 5 * 12)) % (GY + up)); cx.beginPath(); cx.arc(x, y, 1.6 + i % 3 * .7, 0, 7); cx.fill() } }
    for (let q = Math.max(1, Math.floor(R.x / 5000)); q * 5000 - R.x < W; q++) { const x = q * 5000 - R.x + EX; if (x > -60) placa(cx, x, (q * 500).toLocaleString("pt-BR") + " m", "", "#fff7dc") }
    for (const a of R.alvo) { const x = a.x - R.x + EX; if (x > -60 && x < W + 60) placa(cx, x, a.s, Math.floor(a.x / 10).toLocaleString("pt-BR") + " m", a.c) }
    for (const o of R.obs) if (o.k === "hole") { const q = cx.createLinearGradient(0, GY, 0, H); q.addColorStop(0, "#1a1210"); q.addColorStop(1, "#000"); cx.fillStyle = q; cx.beginPath(); cx.moveTo(o.x, GY - 1); cx.lineTo(o.x + o.w, GY - 1); cx.lineTo(o.x + o.w - 8, H + 4); cx.lineTo(o.x + 8, H + 4); cx.fill(); cx.fillStyle = "rgba(255,255,255,.35)"; cx.fillRect(o.x - 5, GY, 5, 9); cx.fillRect(o.x + o.w, GY, 5, 9) }
    for (const m of R.mel) {
      if (m.got) continue; const bob = Math.sin(R.t * 5 + m.x * .05) * 3; cx.save(); cx.translate(m.x, m.y + bob); cx.rotate(-.2); if (m.g) { cx.fillStyle = "rgba(255,216,74,.35)"; cx.beginPath(); cx.arc(0, 3, 19 + Math.sin(R.t * 8) * 2, 0, 7); cx.fill() }
      for (const [r, c] of [[14, m.g ? "#c98a0c" : "#1f8a4c"], [11.8, m.g ? "#fff2b8" : "#c9f7d3"], [10, m.g ? "#ffd23f" : "#ff4f6d"]]) { cx.fillStyle = c; cx.beginPath(); cx.arc(0, -3, r, 0, Math.PI); cx.closePath(); cx.fill() } cx.fillStyle = m.g ? "#a35a00" : "#2a1020"; for (const [a, b] of [[-5, 0], [0, 2.6], [5, 0]]) { cx.beginPath(); cx.ellipse(a, b, 1.1, 1.8, 0, 0, 7); cx.fill() } cx.restore();
    }
    for (const o of R.obs) obst(cx, o);
    enzola(cx, lerp(R.prevY, R.y, al));
    for (const p of R.parts) { cx.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 3.2, 0, 7); cx.fill() } cx.globalAlpha = 1;
    cx.textAlign = "center"; cx.lineJoin = "round"; cx.strokeStyle = "rgba(0,0,0,.55)";
    for (const p of R.pops) { cx.font = `800 ${p.big ? 30 : 18}px "Chakra Petch",system-ui,sans-serif`; cx.lineWidth = p.big ? 6 : 4; cx.globalAlpha = Math.min(1, p.t * 2); cx.fillStyle = p.g ? "#fde047" : "#fff"; const w = Math.min(W - 20, cx.measureText(p.s).width); cx.strokeText(p.s, p.x, p.y, W - 20); cx.fillText(p.s, p.x, p.y, W - 20) } cx.globalAlpha = 1;
    if (R.spd * (R.fur > 0 ? 1.3 : 1) > 640 && R.st === "run") { cx.strokeStyle = "rgba(255,255,255,.25)"; cx.lineWidth = 2; for (let i = 0; i < 6; i++) { const yy = 60 + i * 37, xx = ((i * 211 - R.x * 1.6) % W + W) % W; cx.beginPath(); cx.moveTo(xx, yy); cx.lineTo(xx + 50, yy); cx.stroke() } }
    // barra da Fúria
    if (R.st === "run" || R.st === "pause") { const bw = Math.min(190, W * .36), v = R.fur > 0 ? R.fur / TF : R.bar / FURIA, y = -up + 16; cx.fillStyle = "rgba(8,14,40,.6)"; cx.beginPath(); cx.roundRect ? cx.roundRect(16, y, bw, 20, 10) : cx.rect(16, y, bw, 20); cx.fill(); if (v > 0) { const q = cx.createLinearGradient(16, 0, 16 + bw, 0); q.addColorStop(0, "#ffd23f"); q.addColorStop(1, "#ff4a1f"); cx.fillStyle = q; cx.beginPath(); cx.roundRect ? cx.roundRect(18, y + 2, Math.max(16, (bw - 4) * v), 16, 8) : cx.rect(18, y + 2, (bw - 4) * v, 16); cx.fill() } cx.fillStyle = "#fff"; cx.font = `800 12px "Chakra Petch",system-ui`; cx.textAlign = "center"; cx.lineWidth = 3; cx.strokeText("FÚRIA", 16 + bw / 2, y + 14.5); cx.fillText("FÚRIA", 16 + bw / 2, y + 14.5) }
    if (R.fur > 0 && !mgReduce()) { const q = cx.createRadialGradient(W / 2, H / 2 - up / 2, VH * .4, W / 2, H / 2 - up / 2, Math.max(W, VH) * .7); q.addColorStop(0, "rgba(255,80,20,0)"); q.addColorStop(1, "rgba(255,80,20,.4)"); cx.fillStyle = q; cx.fillRect(-14, -up - 10, W + 28, VH + 20) }
  }
  function obst(cx, o) {
    if (o.k === "rock") { cx.fillStyle = "#64748b"; cx.beginPath(); cx.moveTo(o.x, o.y); cx.quadraticCurveTo(o.x + 4, o.y - o.h, o.x + o.w * .5, o.y - o.h); cx.quadraticCurveTo(o.x + o.w - 2, o.y - o.h * .9, o.x + o.w, o.y); cx.fill(); cx.strokeStyle = "#334155"; cx.lineWidth = 2; cx.stroke(); cx.fillStyle = "rgba(255,255,255,.22)"; cx.beginPath(); cx.ellipse(o.x + o.w * .4, o.y - o.h * .7, o.w * .18, o.h * .14, -.4, 0, 7); cx.fill() }
    else if (o.k === "crate") for (let k = 0; k < o.h / 34; k++) { const y = o.y - (k + 1) * 34; cx.fillStyle = "#b45309"; cx.fillRect(o.x, y, 34, 34); cx.strokeStyle = "#78350f"; cx.lineWidth = 3; cx.strokeRect(o.x + 1.5, y + 1.5, 31, 31); cx.beginPath(); cx.moveTo(o.x + 3, y + 3); cx.lineTo(o.x + 31, y + 31); cx.moveTo(o.x + 31, y + 3); cx.lineTo(o.x + 3, y + 31); cx.stroke() }
    else if (o.k === "log") { cx.save(); cx.translate(o.x + 18, GY - 18); cx.rotate(o.r); cx.fillStyle = "#7c4a21"; cx.strokeStyle = "#4a2a10"; cx.lineWidth = 3; cx.beginPath(); cx.arc(0, 0, 17, 0, 7); cx.fill(); cx.stroke(); cx.strokeStyle = "#d9a066"; cx.lineWidth = 2; for (const r of [4, 8.5, 12.5]) { cx.beginPath(); cx.arc(0, 0, r, .3, 5.8); cx.stroke() } cx.restore() }
    else if (o.k === "fly" || o.k === "bird") {
      const y = o.y + (o.k === "fly" ? Math.sin(R.t * 6 + o.ph) * 6 : 0); cx.save(); cx.translate(o.x + o.w / 2, y); cx.fillStyle = "rgba(0,0,0,.15)"; cx.beginPath(); cx.ellipse(0, GY - y, 16, 4, 0, 0, 7); cx.fill();
      if (o.k === "bird") { const a = Math.sin(R.t * 14 + o.ph); cx.strokeStyle = "#3b1a1a"; cx.lineWidth = 2; cx.fillStyle = "#c2413b"; cx.beginPath(); cx.moveTo(18, -4); cx.lineTo(28, -9); cx.lineTo(26, 3); cx.fill(); cx.beginPath(); cx.ellipse(0, 0, 20, 11, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = "#e0564e"; cx.beginPath(); cx.moveTo(-6, -2); cx.quadraticCurveTo(6, -30 * a, 20, -22 * a); cx.quadraticCurveTo(14, 2, 8, 2); cx.fill(); cx.stroke(); cx.fillStyle = "#f5b301"; cx.beginPath(); cx.moveTo(-18, -4); cx.lineTo(-32, 1); cx.lineTo(-18, 5); cx.fill(); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(-11, -4, 4, 0, 7); cx.fill(); cx.fillStyle = "#111"; cx.beginPath(); cx.arc(-12.4, -3.6, 1.9, 0, 7); cx.fill() }
      else { const mi = mask(); for (const q of [-1, 1]) { cx.save(); cx.rotate(q * (Math.sin(R.t * 20) * .5 - .2)); cx.fillStyle = "#e2e8f0"; cx.beginPath(); cx.ellipse(q * 22, -6, 14, 6, q * .4, 0, 7); cx.fill(); cx.restore() } if (mi.complete && mi.naturalWidth) cx.drawImage(mgSprite(mi, 44 * cx.canvas.width / W), -22, -18, 44, 36); else { cx.fillStyle = "#f87171"; cx.beginPath(); cx.arc(0, 0, 16, 0, 7); cx.fill() } } cx.restore();
    }
  }
  function enzola(cx, y) {
    const sk = AK.skin(), im = sk.img, run = R.st === "run" && R.ground, bob = run ? Math.abs(Math.sin(R.t * 16)) * 5 : 0, air = Math.max(0, GY - y);
    if (!R.caiu) { cx.fillStyle = `rgba(0,0,0,${Math.max(.08, .28 - air / 600)})`; cx.beginPath(); cx.ellipse(EX, GY + 3, 30 - Math.min(14, air / 12), 6, 0, 0, 7); cx.fill() }
    cx.save(); if (R.caiu) { cx.beginPath(); cx.rect(-20, -900, W + 40, 900 + H); cx.clip() } cx.translate(EX, y - bob); const big = R.fur > 0 ? 1.16 : 1; cx.scale(big, big);
    cx.rotate(R.st === "dead" ? (R.caiu ? .3 : -Math.min(1.45, R.dead * 5)) : R.ground ? (run ? Math.sin(R.t * 16) * .05 : 0) : Math.max(-.35, Math.min(.4, R.vy / 1600)));
    const sq = R.duck ? .32 : R.sq; cx.scale(1 + sq * .55, 1 - sq); if (R.inv > 0) cx.globalAlpha = .55 + .4 * Math.sin(R.t * 32);
    const ok = im.complete && im.naturalWidth, w = 76, h = ok ? w * im.naturalHeight / im.naturalWidth : 88; if (R.flash > 0 || R.fur > 0) { cx.shadowColor = R.fur > 0 ? "#ff5a1f" : "#fff"; cx.shadowBlur = R.fur > 0 ? 26 : 18 }
    if (ok) AK.por(cx, sk, 0, 0, w, 1.16 * cx.canvas.width / W); else { cx.fillStyle = "#94a3b8"; cx.fillRect(-25, -50, 50, 50) } cx.restore();
  }
  function fit() {
    const cv = $("#rn-cv"); if (!cv) return; const w = cv.parentElement.clientWidth || 360, mob = innerWidth < 700;
    // largura lógica mínima de 520 (dá tempo de ver o perigo chegando); o que sobra de altura vira céu
    W = mob ? 520 : Math.max(640, Math.min(820, w * .8)); const h = mob ? Math.min(innerHeight * .46, w * 1.05) : Math.min(innerHeight - 330, w * .56); VH = Math.max(H, W * Math.max(200, h) / w);
    const px = VH * w / W, d = Math.min(2.5, devicePixelRatio || 1); cv.style.height = px + "px"; cv.style.width = "100%"; cv.width = Math.round(w * d); cv.height = Math.round(px * d);
  }
  function mount(el) {
    reset();
    el.innerHTML = `<div class="ar-game rn">${mgHud("Enzola Runner", [["Pontos", "rn-s", 0], ["Distância", "rn-m", "0 m"], ["Recorde", "rn-b", best()]], `<button class="iconbtn" data-rn="pause" aria-label="Pausar">⏸</button>`)}
      <div class="ar-stage rn-stage"><canvas id="rn-cv" aria-label="Enzola Runner" role="img"></canvas><div class="ar-ov mg-ov" id="rn-ov"></div></div>
      <div class="rn-pad"><button class="btn ghost" data-rn-duck aria-label="Abaixar">⬇ Abaixar</button><button class="btn" data-rn-jump aria-label="Pular">⬆ Pular</button></div>${AK.strip("runner")}</div>`;
    fit(); ui(); AK.carrega(); AK.placar("runner").then(L => { rival = L.filter(x => !x.eu); if (R && R.st === "ready") R.riv = rival.filter(p => p.score > 300).sort((a, b) => a.score - b.score) });
    if (stopLoop) stopLoop(); stopLoop = mgLoop($("#rn-cv"), step, draw);
    $("#rn-ov").addEventListener("pointerdown", e => { if (R.st === "ready") { e.preventDefault(); jump() } });
    const cv = $("#rn-cv"); let sy = 0, sx = 0; cv.addEventListener("pointerdown", e => { e.preventDefault(); sy = e.clientY; sx = e.clientX; jump() });
    cv.addEventListener("pointermove", e => { if (e.buttons && e.clientY - sy > 34 && Math.abs(e.clientX - sx) < 60) { R.duck = true; R.hold = false } });
    const up = () => { R && (R.hold = false, R.duck = false) }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    const j = el.querySelector("[data-rn-jump]"), d = el.querySelector("[data-rn-duck]");
    j.addEventListener("pointerdown", e => { e.preventDefault(); jump() }); d.addEventListener("pointerdown", e => { e.preventDefault(); if (R.st === "run") { R.duck = true; R.hold = false } });
    for (const b of [j, d]) for (const v of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(v, up);
  }
  function deNovo() { reset(true); ui() }
  function pause(on) { if (!R) return; if (on === undefined) on = R.st === "run"; if (on && R.st === "run") { R.st = "pause"; R.hold = R.duck = false; ui() } else if (!on && R.st === "pause") { R.st = "run"; R.inv = Math.max(R.inv, .6); ui() } }
  addEventListener("resize", () => { if ($("#rn-cv")) fit() });
  document.addEventListener("keydown", e => {
    if (!$("#rn-cv") || !R || $("#modal").innerHTML || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return;
    if ([" ", "ArrowUp", "w", "W"].includes(e.key)) { e.preventDefault(); if (!e.repeat) { if (R.st === "dead") { if (R.dead > .8) deNovo() } else if (R.st === "pause") pause(false); else jump() } }
    else if (["ArrowDown", "s", "S"].includes(e.key)) { e.preventDefault(); if (R.st === "run") { R.duck = true; R.hold = false } } else if (e.key === "p" || e.key === "P") pause();
  });
  document.addEventListener("keyup", e => { if (!R) return; if ([" ", "ArrowUp", "w", "W"].includes(e.key)) R.hold = false; if (["ArrowDown", "s", "S"].includes(e.key)) R.duck = false });
  document.addEventListener("visibilitychange", () => { if (document.hidden && $("#rn-cv")) pause(true) }); addEventListener("ak-pausa", () => { if ($("#rn-cv")) pause(true) });
  document.addEventListener("click", e => { const b = e.target.closest("[data-rn]"); if (!b || !$("#rn-cv")) return; b.blur(); const a = b.dataset.rn; if (a === "again") deNovo(); else pause(a === "go" ? false : undefined) });
  AR_EXT.runner = { mount, stop() { if (stopLoop) stopLoop(); stopLoop = null; AK.sair(); R = null }, get dbg() { return R } };
})();
