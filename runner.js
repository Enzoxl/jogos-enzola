/* Jogos Enzola — Enzola Runner (Minigames): corrida infinita.
   Toque/Espaço para pular (segure para pular mais alto; dá para pular de novo no ar), deslize para baixo/↓ para
   abaixar. Desvie das pedras, caixotes e máscaras voadoras, pegue melancias. O dia vira pôr do sol e noite.
   Física com passo fixo (120 Hz) e desenho suavizado: fica igual em telas de 60 e 120 Hz. */
(function () {
  const H = 360, GY = 300, GR = 2600, JV = -880, CUT = .45, SPD0 = 360, SPDMAX = 900;
  let R = null, stopLoop = null, W = 640;
  const hipo = () => mgImg("jogos/enzola.webp"), mask = () => mgImg("loja/ff-mascara.png");
  const best = () => hubBest("runner") || 0;
  function reset() {
    R = { st: "ready", t: 0, x: 0, spd: SPD0, y: GY, vy: 0, ground: true, jumps: 0, hold: false, duck: false, sq: 0, obs: [], mel: [], parts: [], pops: [], next: 1.1, nextM: 2.4, score: 0, melons: 0, shake: 0, dead: 0, prevY: GY, newBest: false, flash: 0 };
  }
  const hit = () => R.duck ? { x: 92, y: R.y - 30, w: 44, h: 28 } : { x: 92, y: R.y - 50, w: 42, h: 46 };
  function spawn() {
    const lv = Math.min(1, R.x / 30000), r = Math.random();
    let o;
    if (R.x > 2500 && r < .18 + lv * .17) o = { k: "fly", x: W + 40, y: GY - 74 - Math.random() * 16, w: 40, h: 30, ph: Math.random() * 6 };
    else if (r < .55) o = { k: "rock", x: W + 30, y: GY, w: 34 + Math.random() * 14, h: 24 + Math.random() * 8 };
    else o = { k: "crate", x: W + 30, y: GY, w: 34, h: 34 * (1 + (Math.random() < .25 + lv * .3 ? 1 : 0)) };
    R.obs.push(o);
    // às vezes vem um segundo obstáculo colado (exige pulo duplo ou timing)
    if (R.x > 6000 && Math.random() < .14 + lv * .1 && o.k !== "fly") R.obs.push({ k: "rock", x: o.x + o.w + 150 + Math.random() * 60, y: GY, w: 30, h: 22 });
    const gap = Math.max(.62, 1.35 - lv * .55) + Math.random() * .7;
    R.next = gap;
  }
  function spawnMelons() {
    const n = 3 + Math.floor(Math.random() * 3), arc = Math.random() < .6, x0 = W + 40, gold = Math.random() < .12;
    for (let i = 0; i < n; i++) R.mel.push({ x: x0 + i * 38, y: arc ? GY - 70 - Math.sin(i / (n - 1) * Math.PI) * 70 : GY - 40, g: gold && i === Math.floor(n / 2) });
    R.nextM = 1.8 + Math.random() * 2.2;
  }
  function jump() {
    if (R.st === "ready") { R.st = "run"; ui() }
    if (R.st !== "run") return;
    if (R.ground) { R.vy = JV; R.ground = false; R.jumps = 1; R.hold = true; R.sq = -.18; dust(6) }
    else if (R.jumps < 2) { R.vy = JV * .82; R.jumps = 2; R.hold = true; R.flash = .25; for (let i = 0; i < 8; i++) R.parts.push({ x: 110, y: R.y - 20, vx: -80 - Math.random() * 120, vy: (Math.random() - .5) * 200, t: .5, c: "#fff" }) }
  }
  function dust(n) { for (let i = 0; i < n; i++) R.parts.push({ x: 100 + Math.random() * 20, y: GY - 2, vx: -R.spd * .3 - Math.random() * 80, vy: -Math.random() * 90, t: .45, c: "rgba(140,110,70,.7)" }) }
  function step(dt) {
    if (!R) return;
    R.t += dt;
    for (const p of R.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt } R.parts = R.parts.filter(p => p.t > 0);
    for (const p of R.pops) { p.t -= dt; p.y -= 40 * dt } R.pops = R.pops.filter(p => p.t > 0);
    if (R.shake > 0) R.shake -= dt; if (R.flash > 0) R.flash -= dt;
    R.sq += (0 - R.sq) * Math.min(1, dt * 12);
    if (R.st === "dead") { R.dead += dt; R.prevY = R.y; R.vy += GR * dt; R.y = Math.min(GY, R.y + R.vy * dt); return }
    if (R.st !== "run") { R.prevY = R.y; return }
    R.spd = Math.min(SPDMAX, SPD0 + R.t * 9); const dx = R.spd * dt; R.x += dx;
    // pulo com altura variável: soltou cedo, corta a subida
    R.prevY = R.y;
    if (!R.ground) { if (!R.hold && R.vy < JV * CUT) R.vy = JV * CUT; R.vy += GR * dt * (R.duck ? 2.2 : 1); R.y += R.vy * dt; if (R.y >= GY) { R.y = GY; R.vy = 0; R.ground = true; R.jumps = 0; R.sq = .22; dust(5) } }
    else if (Math.random() < dt * 14) dust(1);
    for (const o of R.obs) o.x -= dx * (o.k === "fly" ? 1.18 : 1);
    for (const m of R.mel) m.x -= dx;
    R.obs = R.obs.filter(o => o.x + o.w > -60); R.mel = R.mel.filter(m => m.x > -40 && !m.got);
    R.next -= dt; if (R.next <= 0) spawn();
    R.nextM -= dt; if (R.nextM <= 0) spawnMelons();
    const h = hit();
    for (const o of R.obs) {
      const ox = o.x + 6, ow = o.w - 12, oh = o.h - 6, oy = o.k === "fly" ? o.y - o.h / 2 + 4 : o.y - oh;
      if (h.x < ox + ow && h.x + h.w > ox && h.y < oy + oh && h.y + h.h > oy) return die();
    }
    for (const m of R.mel) if (!m.got && Math.abs(m.x - (h.x + h.w / 2)) < 30 && Math.abs(m.y - (h.y + h.h / 2)) < 34) { m.got = true; const v = m.g ? 50 : 10; R.melons += m.g ? 5 : 1; R.pops.push({ x: m.x, y: m.y - 10, t: .8, s: "+" + v, g: m.g }); if (navigator.vibrate) try { navigator.vibrate(6) } catch (e) { } }
    R.score = Math.floor(R.x / 10) + R.melons * 10;
    if (Math.floor(R.t * 10) % 3 === 0) ui();
  }
  function die() {
    R.st = "dead"; R.shake = .4; R.vy = -500; R.dead = 0; if (navigator.vibrate) try { navigator.vibrate([30, 40, 30]) } catch (e) { }
    R.newBest = hubScore("runner", R.score);
    mgEarn("runner", Math.min(40, Math.floor(R.score / 60)), "r" + Date.now());
    ui(); setTimeout(over, 700);
  }
  function over() {
    const o = $("#rn-ov"); if (!o || !R || R.st !== "dead") return;
    o.classList.remove("rdy"); o.innerHTML = `<div class="ar-card2"><h3>${R.newBest ? "🏆 Novo recorde!" : "💥 Bateu!"}</h3><p style="font:800 34px var(--f-head);margin:4px 0">${R.score}</p><p class="muted">${Math.floor(R.x / 10)} m · ${R.melons} 🍉 · recorde ${Math.max(best(), R.score)}</p><div class="cg-menu-a"><button class="btn" data-rn="again">Correr de novo</button><button class="btn ghost" data-hub-rk="runner">Ranking</button></div></div>`;
    o.hidden = false;
  }
  function ui() { const s = $("#rn-s"), b = $("#rn-b"); if (s) s.textContent = R.score; if (b) b.textContent = Math.max(best(), R.score); const o = $("#rn-ov"); if (o && R.st === "ready") { o.classList.add("rdy"); o.innerHTML = `<div class="rn-start"><b>Toque para correr</b><small>Toque/Espaço pula (segure = mais alto, de novo no ar = pulo duplo) · deslize para baixo/↓ abaixa</small></div>`; o.hidden = false } else if (o && R.st === "run") o.hidden = true }
  /* ---------- desenho ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  function sky(t) {   // ciclo: dia -> pôr do sol -> noite -> amanhecer (a cada ~5 km)
    const k = (R.x / 50000) % 1, P = [[0, "#7dd3fc", "#e0f2fe"], [.35, "#60a5fa", "#fde68a"], [.5, "#f97316", "#fcd34d"], [.62, "#312e81", "#7c3aed"], [.85, "#0b1029", "#1e1b4b"], [1, "#7dd3fc", "#e0f2fe"]];
    let i = 0; while (i < P.length - 2 && P[i + 1][0] <= k) i++;
    const a = P[i], b = P[i + 1], u = (k - a[0]) / (b[0] - a[0]);
    const mix = (c1, c2) => { const p = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16)); const x = p(c1), y = p(c2); return `rgb(${x.map((v, j) => Math.round(lerp(v, y[j], u))).join(",")})` };
    return { top: mix(a[1], b[1]), bot: mix(a[2], b[2]), night: k > .58 && k < .92 };
  }
  function draw(al) {
    const cv = $("#rn-cv"); if (!cv || !R) return; const cx = cv.getContext("2d");
    const dpr = cv.width / W; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sh = R.shake > 0 ? (Math.random() - .5) * 10 * R.shake : 0; cx.translate(sh, 0);
    const s = sky();
    const g = cx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, s.top); g.addColorStop(1, s.bot); cx.fillStyle = g; cx.fillRect(-10, 0, W + 20, H);
    if (s.night) { cx.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 40; i++) { const x = ((i * 137 - R.x * .01) % W + W) % W, y = (i * 53) % 180; cx.fillRect(x, y, 1.6, 1.6) } cx.fillStyle = "#fef9c3"; cx.beginPath(); cx.arc(W - 90, 70, 22, 0, 7); cx.fill() }
    else { cx.fillStyle = "rgba(255,240,180,.9)"; cx.beginPath(); cx.arc(W - 90, 70 + (R.x / 50000 % 1) * 120, 26, 0, 7); cx.fill() }
    // camadas de morros (parallax)
    const hills = (sp, base, amp, col, per) => { cx.fillStyle = col; cx.beginPath(); cx.moveTo(-10, H); const off = (R.x * sp) % per; for (let x = -10 - off; x <= W + per; x += 20) cx.lineTo(x, base - amp * (.5 + .5 * Math.sin((x + R.x * sp) / per * Math.PI * 2))); cx.lineTo(W + 10, H); cx.fill() };
    hills(.08, GY - 40, 60, s.night ? "#1e1b4b" : "rgba(99,102,241,.35)", 420);
    hills(.2, GY - 14, 40, s.night ? "#14532d" : "#86efac", 300);
    for (let i = 0; i < 5; i++) { const x = ((i * 190 - R.x * .3) % (W + 200) + W + 200) % (W + 200) - 100; cx.fillStyle = s.night ? "#052e16" : "#15803d"; cx.beginPath(); cx.arc(x, GY - 6, 26, Math.PI, 0); cx.fill() }
    // chão
    cx.fillStyle = s.night ? "#3f2a14" : "#a16207"; cx.fillRect(-10, GY, W + 20, H - GY);
    cx.fillStyle = s.night ? "#166534" : "#22c55e"; cx.fillRect(-10, GY, W + 20, 9);
    cx.fillStyle = "rgba(0,0,0,.12)"; for (let x = -(R.x % 40); x < W; x += 40) cx.fillRect(x, GY + 18, 20, 4);
    // melancias
    for (const m of R.mel) { if (m.got) continue; const bob = Math.sin(R.t * 5 + m.x * .05) * 3; cx.save(); cx.translate(m.x, m.y + bob); cx.fillStyle = m.g ? "#facc15" : "#16a34a"; cx.beginPath(); cx.arc(0, 0, 13, 0, Math.PI); cx.fill(); cx.fillStyle = m.g ? "#fde68a" : "#f43f5e"; cx.beginPath(); cx.arc(0, -1, 10.5, 0, Math.PI); cx.fill(); cx.fillStyle = "#1f2937"; for (const sx of [-5, 0, 5]) { cx.beginPath(); cx.arc(sx, 3, 1.4, 0, 7); cx.fill() } if (m.g) { cx.strokeStyle = "rgba(255,255,255,.7)"; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, 17 + Math.sin(R.t * 8) * 2, 0, 7); cx.stroke() } cx.restore() }
    // obstáculos
    for (const o of R.obs) {
      if (o.k === "rock") { cx.fillStyle = "#64748b"; cx.beginPath(); cx.moveTo(o.x, o.y); cx.quadraticCurveTo(o.x + 4, o.y - o.h, o.x + o.w * .5, o.y - o.h); cx.quadraticCurveTo(o.x + o.w - 2, o.y - o.h * .9, o.x + o.w, o.y); cx.fill(); cx.fillStyle = "rgba(255,255,255,.18)"; cx.beginPath(); cx.ellipse(o.x + o.w * .4, o.y - o.h * .7, o.w * .18, o.h * .14, -.4, 0, 7); cx.fill() }
      else if (o.k === "crate") { for (let k = 0; k < o.h / 34; k++) { const y = o.y - (k + 1) * 34; cx.fillStyle = "#b45309"; cx.fillRect(o.x, y, 34, 34); cx.strokeStyle = "#78350f"; cx.lineWidth = 3; cx.strokeRect(o.x + 1.5, y + 1.5, 31, 31); cx.beginPath(); cx.moveTo(o.x + 3, y + 3); cx.lineTo(o.x + 31, y + 31); cx.moveTo(o.x + 31, y + 3); cx.lineTo(o.x + 3, y + 31); cx.stroke() } }
      else { const y = o.y + Math.sin(R.t * 6 + o.ph) * 6, mi = mask(); cx.save(); cx.translate(o.x + o.w / 2, y); cx.fillStyle = "rgba(0,0,0,.15)"; cx.beginPath(); cx.ellipse(0, GY - y, 16, 4, 0, 0, 7); cx.fill(); for (const sx of [-1, 1]) { cx.save(); cx.rotate(sx * (Math.sin(R.t * 20) * .5 - .2)); cx.fillStyle = "#e2e8f0"; cx.beginPath(); cx.ellipse(sx * 22, -6, 14, 6, sx * .4, 0, 7); cx.fill(); cx.restore() } if (mi.complete && mi.naturalWidth) cx.drawImage(mi, -22, -18, 44, 36); else { cx.fillStyle = "#f87171"; cx.beginPath(); cx.arc(0, 0, 16, 0, 7); cx.fill() } cx.restore() }
    }
    // Enzola: sombra, corrida (balanço), inclinação no pulo, achatar na queda/abaixar
    const y = lerp(R.prevY, R.y, al), hp = hipo(), run = R.st === "run" && R.ground, bob = run ? Math.abs(Math.sin(R.t * 16)) * 5 : 0;
    const air = Math.max(0, GY - y); cx.fillStyle = `rgba(0,0,0,${Math.max(.08, .28 - air / 600)})`; cx.beginPath(); cx.ellipse(114, GY + 3, 30 - Math.min(14, air / 12), 6, 0, 0, 7); cx.fill();
    cx.save(); cx.translate(114, y - bob);
    const tilt = R.st === "dead" ? -Math.min(1.45, R.dead * 5) : R.ground ? (run ? Math.sin(R.t * 16) * .05 : 0) : Math.max(-.35, Math.min(.4, R.vy / 1600));
    cx.rotate(tilt);
    const sq = R.duck ? .32 : R.sq; cx.scale(1 + sq * .55, 1 - sq);
    const w = 76, h = w * 570 / 488;
    if (R.flash > 0) { cx.shadowColor = "#fff"; cx.shadowBlur = 18 }
    if (hp.complete && hp.naturalWidth) cx.drawImage(hp, -w / 2, -h, w, h); else { cx.fillStyle = "#94a3b8"; cx.fillRect(-25, -50, 50, 50) }
    cx.restore();
    for (const p of R.parts) { cx.globalAlpha = Math.max(0, p.t * 2); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 3, 0, 7); cx.fill() } cx.globalAlpha = 1;
    cx.textAlign = "center"; cx.font = "800 18px system-ui,sans-serif"; cx.lineWidth = 4; cx.strokeStyle = "rgba(0,0,0,.5)";
    for (const p of R.pops) { cx.globalAlpha = Math.min(1, p.t * 2); cx.fillStyle = p.g ? "#fde047" : "#fff"; cx.strokeText(p.s, p.x, p.y); cx.fillText(p.s, p.x, p.y) } cx.globalAlpha = 1;
    // velocidade (linhas) quando está rápido
    if (R.spd > 640 && R.st === "run") { cx.strokeStyle = "rgba(255,255,255,.25)"; cx.lineWidth = 2; for (let i = 0; i < 6; i++) { const yy = 60 + i * 37, xx = ((i * 211 - R.x * 1.6) % W + W) % W; cx.beginPath(); cx.moveTo(xx, yy); cx.lineTo(xx + 50, yy); cx.stroke() } }
  }
  function fit() {
    const cv = $("#rn-cv"); if (!cv) return; const box = cv.parentElement.getBoundingClientRect();
    // largura lógica mínima de 520 (dá tempo de ver o obstáculo chegando); a escala é sempre igual nos dois eixos
    const mob = innerWidth < 700, wpx = box.width; let hpx = mob ? Math.min(innerHeight * .52, wpx * .72) : Math.min(innerHeight - 230, wpx * .5);
    hpx = Math.max(200, Math.min(hpx, wpx * H / 520));
    W = Math.round(H * wpx / hpx); cv.style.height = hpx + "px"; cv.style.width = "100%";
    const dpr = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(wpx * dpr); cv.height = Math.round(hpx * dpr);
  }
  function mount(el) {
    reset();
    el.innerHTML = `<div class="ar-game rn">${mgHud("Enzola Runner", [["Pontos", "rn-s", 0], ["Recorde", "rn-b", best()]], `<button class="iconbtn" data-rn="pause" aria-label="Pausar">⏸</button>`)}
      <div class="ar-stage rn-stage"><canvas id="rn-cv" aria-label="Enzola Runner" role="img"></canvas><div class="ar-ov mg-ov" id="rn-ov"></div></div>
      <div class="rn-pad"><button class="btn ghost" data-rn-duck aria-label="Abaixar">⬇ Abaixar</button><button class="btn" data-rn-jump aria-label="Pular">⬆ Pular</button></div></div>`;
    fit(); ui();
    if (stopLoop) stopLoop(); stopLoop = mgLoop($("#rn-cv"), step, draw);
    $("#rn-ov").addEventListener("pointerdown", e => { if (R.st === "ready") { e.preventDefault(); jump() } });
    const cv = $("#rn-cv"); let sy = 0, sx = 0;
    cv.addEventListener("pointerdown", e => { e.preventDefault(); sy = e.clientY; sx = e.clientX; jump() });
    cv.addEventListener("pointermove", e => { if (e.buttons && e.clientY - sy > 34 && Math.abs(e.clientX - sx) < 60) { R.duck = true; R.hold = false } });
    const up = () => { R && (R.hold = false, R.duck = false) };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    const j = el.querySelector("[data-rn-jump]"), d = el.querySelector("[data-rn-duck]");
    j.addEventListener("pointerdown", e => { e.preventDefault(); jump() }); j.addEventListener("pointerup", up); j.addEventListener("pointerleave", up);
    d.addEventListener("pointerdown", e => { e.preventDefault(); if (R.st === "run") { R.duck = true; R.hold = false } }); d.addEventListener("pointerup", up); d.addEventListener("pointerleave", up);
  }
  addEventListener("resize", () => { if ($("#rn-cv")) fit() });
  document.addEventListener("keydown", e => {
    if (!$("#rn-cv") || !R || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return;
    if ([" ", "ArrowUp", "w", "W"].includes(e.key)) { e.preventDefault(); if (!e.repeat) { if (R.st === "dead" && R.dead > .8) { reset(); ui() } else jump() } }
    else if (["ArrowDown", "s", "S"].includes(e.key)) { e.preventDefault(); if (R.st === "run") { R.duck = true; R.hold = false } }
    else if (e.key === "p" || e.key === "P") pause();
  });
  document.addEventListener("keyup", e => { if (!R) return; if ([" ", "ArrowUp", "w", "W"].includes(e.key)) R.hold = false; if (["ArrowDown", "s", "S"].includes(e.key)) R.duck = false });
  function pause() { if (!R) return; if (R.st === "run") { R.st = "pause"; const o = $("#rn-ov"); o.classList.remove("rdy"); o.innerHTML = `<div class="ar-card2"><h3>⏸ Pausado</h3><div class="cg-menu-a"><button class="btn" data-rn="go">Continuar</button></div></div>`; o.hidden = false } else if (R.st === "pause") { R.st = "run"; ui() } }
  document.addEventListener("visibilitychange", () => { if (document.hidden && R && R.st === "run" && $("#rn-cv")) pause() });
  document.addEventListener("click", e => { const b = e.target.closest("[data-rn]"); if (!b || !$("#rn-cv")) return; const a = b.dataset.rn; if (a === "again") { reset(); ui() } else if (a === "pause" || a === "go") pause() });
  AR_EXT.runner = { mount, stop() { if (stopLoop) stopLoop(); stopLoop = null; if (R && R.st === "run") R.st = "pause" } };
})();
