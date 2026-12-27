/* Jogos Enzola — Torre de Hipopótamos (Minigames), estilo "Stack".
   O bloco vai e volta; toque (ou Espaço) para soltar. O que passar da borda cai; acertar em cheio ("Perfeito!")
   não corta e, em sequência, aumenta o bloco de volta. O Enzola fica em cima da torre e pula a cada andar.
   O céu muda conforme a altura: grama, nuvens, pôr do sol e espaço. */
(function () {
  const VW = 400, VH = 640, BH = 34;
  let T = null, stopLoop = null;
  const hp = () => AK.skin("jogos/enzola.webp");
  const COLS = ["#f472b6", "#fb923c", "#facc15", "#4ade80", "#22d3ee", "#60a5fa", "#a78bfa", "#f43f5e"];
  function reset() {
    T = { st: "ready", blocks: [{ x: VW / 2 - 90, w: 180, y: 0, c: "#64748b" }], cur: null, dir: 1, speed: 190, cam: 0, camT: 0, falls: [], parts: [], pops: [], score: 0, combo: 0, t: 0, hop: 0, shake: 0, newBest: false };
    nextBlock();
  }
  function nextBlock() {
    const top = T.blocks[T.blocks.length - 1], n = T.blocks.length;
    T.dir = n % 2 ? 1 : -1;
    T.speed = Math.min(430, 190 + n * 7);
    T.cur = { x: T.dir > 0 ? -top.w : VW, w: top.w, y: n * BH, c: COLS[n % COLS.length] };
  }
  function drop() {
    if (T.st === "ready") { T.st = "play"; ui(); return }
    if (T.st !== "play") return;
    const top = T.blocks[T.blocks.length - 1], c = T.cur;
    const l = Math.max(top.x, c.x), r = Math.min(top.x + top.w, c.x + c.w), ov = r - l;
    if (ov <= 0) { T.falls.push({ ...c, vy: 0, vr: (Math.random() - .5) * 3, r: 0 }); T.cur = null; return over() }
    const perfect = Math.abs(c.x - top.x) < 6;
    if (perfect) {
      T.combo++; c.x = top.x;
      if (T.combo >= 3 && c.w < 180) { c.w = Math.min(180, c.w + 10); c.x = Math.max(0, top.x - 5) }
      T.pops.push({ x: VW / 2, y: c.y + BH, t: 1, s: T.combo > 1 ? `Perfeito! x${T.combo}` : "Perfeito!" });
      for (let i = 0; i < 18; i++) T.parts.push({ x: c.x + Math.random() * c.w, y: c.y + BH / 2, vx: (Math.random() - .5) * 220, vy: Math.random() * 220, t: .7, c: "#fff" });
      if (navigator.vibrate) try { navigator.vibrate(10) } catch (e) { }
    } else {
      T.combo = 0;
      const cutL = c.x < top.x, cw = c.w - ov;
      T.falls.push({ x: cutL ? c.x : r, w: cw, y: c.y, c: c.c, vy: 0, vr: (cutL ? -1 : 1) * (1 + Math.random()), r: 0 });
      c.x = l; c.w = ov;
    }
    T.blocks.push(c); T.score = T.blocks.length - 1; T.hop = 1;
    nextBlock(); ui();
  }
  function over() {
    T.st = "over"; T.shake = .4; if (navigator.vibrate) try { navigator.vibrate([20, 30, 20]) } catch (e) { }
    T.newBest = hubScore("torre", T.score); mgEarn("torre", Math.min(40, Math.floor(T.score * 1.2)), "t" + Date.now());
    setTimeout(() => { const o = $("#tw-ov"); if (!o || T.st !== "over") return; o.classList.remove("rdy"); o.innerHTML = `<div class="ar-card2"><h3>${T.newBest ? "🏆 Novo recorde!" : "A torre parou!"}</h3><p style="font:800 34px var(--f-head);margin:4px 0">${T.score} andares</p><p class="muted">Recorde: ${Math.max(hubBest("torre") || 0, T.score)}</p><div class="cg-menu-a"><button class="btn" data-tw="again">Jogar de novo</button><button class="btn ghost" data-hub-rk="torre">Ranking</button></div></div>`; o.hidden = false }, 900);
  }
  function step(dt) {
    if (!T) return; T.t += dt;
    if (T.st === "play" && T.cur) { T.cur.x += T.dir * T.speed * dt; if (T.cur.x + T.cur.w > VW + 40 && T.dir > 0) T.dir = -1; else if (T.cur.x < -40 && T.dir < 0) T.dir = 1 }
    for (const f of T.falls) { f.vy += 1400 * dt; f.y -= f.vy * dt; f.r += f.vr * dt } T.falls = T.falls.filter(f => f.y > T.cam - 600);
    for (const p of T.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 600 * dt } T.parts = T.parts.filter(p => p.t > 0);
    for (const p of T.pops) { p.t -= dt; p.y += 30 * dt } T.pops = T.pops.filter(p => p.t > 0);
    T.camT = Math.max(0, T.blocks.length * BH - VH * .45); T.cam += (T.camT - T.cam) * Math.min(1, dt * 6);
    if (T.hop > 0) T.hop = Math.max(0, T.hop - dt * 2.6); if (T.shake > 0) T.shake -= dt;
  }
  function draw() {
    const cv = $("#tw-cv"); if (!cv || !T) return; const cx = cv.getContext("2d"), s = cv.width / VW; cx.setTransform(s, 0, 0, s, 0, 0);
    const h = T.blocks.length, k = Math.min(1, h / 60);
    const sky = [[0, "#bae6fd", "#f0f9ff"], [.35, "#7dd3fc", "#fef3c7"], [.6, "#fb923c", "#fde68a"], [.8, "#4c1d95", "#be185d"], [1, "#020617", "#1e1b4b"]];
    let i = 0; while (i < sky.length - 2 && sky[i + 1][0] <= k) i++; const A = sky[i], B = sky[i + 1], u = (k - A[0]) / (B[0] - A[0]);
    const mix = (a, b) => { const p = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, j) => Math.round(v + (y[j] - v) * u)).join(",")})` };
    const g = cx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, mix(A[1], B[1])); g.addColorStop(1, mix(A[2], B[2])); cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
    if (k > .7) { cx.fillStyle = "rgba(255,255,255,.85)"; for (let j = 0; j < 50; j++) cx.fillRect((j * 97) % VW, (j * 61 + T.cam * .2) % VH, 1.5, 1.5) }
    for (let j = 0; j < 4; j++) { const cy = ((j * 230 + T.cam * .5) % (VH + 200)) - 100, cxp = (j * 151 + T.t * 10) % (VW + 160) - 80; cx.fillStyle = `rgba(255,255,255,${.7 - k * .5})`; cx.beginPath(); cx.arc(cxp, cy, 26, 0, 7); cx.arc(cxp + 28, cy + 6, 20, 0, 7); cx.arc(cxp - 26, cy + 8, 18, 0, 7); cx.fill() }
    const sh = T.shake > 0 ? (Math.random() - .5) * 8 * T.shake : 0;
    cx.save(); cx.translate(sh, 0);
    const Y = y => VH - 70 - (y - T.cam);   // y do mundo (para cima) -> tela
    if (T.cam < 900) {   // cidade e árvores ao pé da torre
      const p = T.cam * .35, gy = VH - 70 + p; cx.fillStyle = "rgba(255,244,190,.35)"; cx.beginPath(); cx.arc(318, gy - 380, 62, 0, 7); cx.fill(); cx.fillStyle = "#fff3b0"; cx.beginPath(); cx.arc(318, gy - 380, 38, 0, 7); cx.fill();
      cx.fillStyle = "rgba(37,99,160,.22)"; for (let j = 0; j < 9; j++) { const hh2 = 70 + (j * 53) % 90; cx.fillRect(j * 47 - 8, gy - hh2, 40, hh2 + 200); if (j % 3 === 0) cx.fillRect(j * 47 + 10, gy - hh2 - 16, 4, 16) } cx.fillStyle = "rgba(255,255,255,.4)"; for (let j = 0; j < 9; j++) { const hh2 = 70 + (j * 53) % 90; for (let q = 0; q < hh2 / 20 - 1; q++) if ((j + q) % 3) cx.fillRect(j * 47 + (q % 2 ? 0 : 14), gy - hh2 + 10 + q * 20, 8, 9) }
      const gy2 = Y(0); cx.fillStyle = "#4bb36b"; cx.beginPath(); cx.ellipse(60, gy2 + 26, 150, 62, 0, 0, 7); cx.ellipse(350, gy2 + 30, 160, 70, 0, 0, 7); cx.fill();
      for (const [ax, z] of [[34, 1], [372, 1.15], [326, .75]]) { cx.fillStyle = "#7a4a25"; cx.fillRect(ax - 4 * z, gy2 - 34 * z, 8 * z, 36 * z); cx.fillStyle = "#1f8a4a"; cx.beginPath(); cx.arc(ax, gy2 - 54 * z, 24 * z, 0, 7); cx.arc(ax - 17 * z, gy2 - 40 * z, 17 * z, 0, 7); cx.arc(ax + 17 * z, gy2 - 40 * z, 17 * z, 0, 7); cx.fill(); cx.fillStyle = "rgba(255,255,255,.18)"; cx.beginPath(); cx.arc(ax - 7 * z, gy2 - 61 * z, 10 * z, 0, 7); cx.fill() }
    }
    cx.fillStyle = "#16a34a"; cx.fillRect(0, Y(0), VW, 400); cx.fillStyle = "#4ade80"; cx.fillRect(0, Y(0), VW, 7); cx.fillStyle = "rgba(0,0,0,.1)"; for (let j = 0; j < 14; j++) cx.fillRect((j * 71) % VW, Y(0) + 20 + (j * 17) % 46, 16, 4);
    const block = (b, a = 1) => { const y = Y(b.y + BH); cx.globalAlpha = a; cx.fillStyle = b.c; const rr = Math.min(6, b.w / 3); cx.beginPath(); cx.roundRect ? cx.roundRect(b.x, y + .5, b.w, BH - 1, rr) : cx.rect(b.x, y, b.w, BH); cx.fill(); cx.fillStyle = "rgba(255,255,255,.38)"; cx.fillRect(b.x + rr, y + 3, Math.max(0, b.w - rr * 2), 4); cx.fillStyle = "rgba(0,0,0,.2)"; cx.fillRect(b.x + 2, y + BH - 6, Math.max(0, b.w - 4), 5);
      const n = Math.floor((b.w - 10) / 22), m0 = b.x + (b.w - n * 22) / 2; for (let q = 0; q < n; q++) { cx.fillStyle = (q + Math.round(b.y / BH)) % 3 ? "rgba(255,247,200,.92)" : "rgba(20,30,70,.38)"; cx.fillRect(m0 + q * 22 + 5, y + 11, 12, 13); cx.fillStyle = "rgba(0,0,0,.16)"; cx.fillRect(m0 + q * 22 + 5, y + 22, 12, 2) } cx.globalAlpha = 1 };
    for (const b of T.blocks) if (Y(b.y) > -40 && Y(b.y + BH) < VH + 40) block(b);
    if (T.cur && T.st !== "over") { block(T.cur); if (T.st === "play") { cx.strokeStyle = "rgba(255,255,255,.35)"; cx.setLineDash([5, 6]); const top = T.blocks[T.blocks.length - 1]; cx.strokeRect(top.x, Y(T.cur.y + BH), top.w, BH); cx.setLineDash([]) } }
    for (const f of T.falls) { cx.save(); cx.translate(f.x + f.w / 2, Y(f.y + BH / 2)); cx.rotate(f.r); cx.fillStyle = f.c; cx.fillRect(-f.w / 2, -BH / 2, f.w, BH); cx.restore() }
    // Enzola no topo: pula a cada andar
    const top = T.blocks[T.blocks.length - 1], sk = hp(), img = sk.img, hop = Math.sin(T.hop * Math.PI) * 26, w = 72;
    if (img.complete && img.naturalWidth) { cx.save(); cx.translate(top.x + top.w / 2, Y(top.y + BH) - hop); const sq = T.hop > .8 ? (T.hop - .8) * 1.2 : 0; cx.scale(1 + sq, 1 - sq); if (T.st === "over") cx.rotate(.6); cx.fillStyle = "rgba(0,0,0,.22)"; cx.beginPath(); cx.ellipse(0, hop, 26 - hop * .3, 4, 0, 0, 7); cx.fill(); AK.por(cx, sk, 0, 0, w, s); cx.restore() }
    for (const p of T.parts) { cx.globalAlpha = Math.max(0, p.t * 1.6); cx.fillStyle = p.c; cx.fillRect(p.x, Y(p.y), 3, 3) } cx.globalAlpha = 1;
    cx.textAlign = "center"; cx.font = "800 22px system-ui,sans-serif"; cx.lineWidth = 5; cx.strokeStyle = "rgba(0,0,0,.45)";
    for (const p of T.pops) { cx.globalAlpha = Math.min(1, p.t * 1.5); cx.fillStyle = "#fde047"; cx.strokeText(p.s, p.x, Y(p.y) - 40); cx.fillText(p.s, p.x, Y(p.y) - 40) } cx.globalAlpha = 1;
    cx.restore();
    cx.fillStyle = "rgba(255,255,255,.95)"; cx.font = "800 54px system-ui,sans-serif"; cx.textAlign = "center"; cx.lineWidth = 6; cx.strokeStyle = "rgba(0,0,0,.25)"; if (T.st !== "ready") { cx.strokeText(T.score, VW / 2, 74); cx.fillText(T.score, VW / 2, 74) }
  }
  function ui() {
    const s = $("#tw-s"), b = $("#tw-b"); if (s) s.textContent = T.score; if (b) b.textContent = Math.max(hubBest("torre") || 0, T.score);
    const o = $("#tw-ov"); if (!o) return;
    if (T.st === "ready") { o.classList.add("rdy"); o.innerHTML = `<div class="rn-start"><b>Toque para começar</b><small>Toque quando o bloco estiver em cima da torre. Em cheio = “Perfeito!”</small></div>`; o.hidden = false } else if (T.st === "play") o.hidden = true;
  }
  function fit() { const cv = $("#tw-cv"); if (!cv) return; const r = cv.parentElement.getBoundingClientRect(); const avail = innerHeight - Math.max(0, r.top) - (innerWidth < 861 ? 96 : 28), wpx = Math.max(220, Math.min(r.width, avail * VW / VH)); cv.style.width = wpx + "px"; cv.style.height = wpx * VH / VW + "px"; const d = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(wpx * d); cv.height = Math.round(wpx * VH / VW * d) }
  function mount(el) {
    reset();
    el.innerHTML = `<div class="ar-game tw">${mgHud("Torre de Hipopótamos", [["Andares", "tw-s", 0], ["Recorde", "tw-b", hubBest("torre") || 0]])}
      <div class="ar-stage tw-stage"><canvas id="tw-cv" aria-label="Torre de Hipopótamos" role="img"></canvas><div class="ar-ov mg-ov" id="tw-ov"></div></div></div>`;
    fit(); ui();
    if (stopLoop) stopLoop(); stopLoop = mgLoop($("#tw-cv"), step, draw);
    const tap = e => { e.preventDefault(); drop() };
    $("#tw-cv").addEventListener("pointerdown", tap); $("#tw-ov").addEventListener("pointerdown", e => { if (T.st === "ready") tap(e) });
  }
  addEventListener("resize", () => { if ($("#tw-cv")) fit() });
  document.addEventListener("keydown", e => { if (!$("#tw-cv") || !T || e.repeat || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return; if (e.key === " " || e.key === "Enter" || e.key === "ArrowDown") { e.preventDefault(); if (T.st === "over") { reset(); ui() } else drop() } });
  document.addEventListener("click", e => { const b = e.target.closest("[data-tw]"); if (b && $("#tw-cv")) { reset(); ui() } });
  AR_EXT.torre = { mount, stop() { if (stopLoop) stopLoop(); stopLoop = null } };
})();
