/* Jogos Enzola — Flappy Enzola (aba "Minigames")
   O Enzola voa entre canos por 4 mundos que ficam cada vez mais difíceis: mais rápido, vão menor, canos que sobem e descem.
   Toque/clique/espaço para bater as asas. Recorde e medalhas guardados no aparelho. Sem moedas. */
const FL = { W: 420, H: 640, g: 1650, jump: -470, pw: 70, ground: 62, r: 19 };
const FL_WORLDS = [
  { n: "Pradaria", sky: ["#4cc3ff", "#c9f0ff"], cloud: "rgba(255,255,255,.9)", pipe: ["#2e9d3f", "#6fe06e", "#278a36", "#1c5e27"], ground: ["#e3c27a", "#5fbf3e", "#4aa32f"], hill: "#8fd37a" },
  { n: "Entardecer", sky: ["#ff8a5c", "#ffd9a0"], cloud: "rgba(255,230,210,.85)", pipe: ["#a4472f", "#e07b53", "#8a3925", "#5a2314"], ground: ["#c98f55", "#8c6a2f", "#744f1f"], hill: "#d98a62" },
  { n: "Noite", sky: ["#0b1233", "#33407e"], cloud: "rgba(150,170,255,.25)", pipe: ["#3a3f9e", "#6b72e6", "#2c3180", "#181c55"], ground: ["#2c2f5e", "#2a7f6a", "#1f5f50"], hill: "#202a63", stars: 1 },
  { n: "Espaço", sky: ["#12002b", "#5b1a8f"], cloud: "rgba(255,120,220,.22)", pipe: ["#12b8a3", "#5ff5de", "#0b8a79", "#05564b"], ground: ["#3b1e63", "#c93ccf", "#8f2896"], hill: "#34135c", stars: 2 },
];
const FL_MEDALS = [[60, "💎 Platina"], [40, "🥇 Ouro"], [25, "🥈 Prata"], [10, "🥉 Bronze"]];
let fl = null, flRaf = 0, flImg = null;
const flBest = () => { try { return +localStorage.getItem("fl-best") || 0 } catch { return 0 } };
const flWorld = s => FL_WORLDS[Math.floor(s / 10) % FL_WORLDS.length];
const flSpeed = s => 135 + Math.min(s * 2.6, 130);
const flGap = s => Math.max(118, 166 - s * 1.2);
function flReset(state) {
  fl = { state: state || "ready", y: FL.H / 2 - 20, vy: 0, rot: 0, pipes: [], score: 0, t: 0, last: 0, nextX: FL.W + 40, gx: 0, best: false, hit: 0, wing: 0, fx: [], banner: 0, wn: 0, shake: 0 };
}
function flImage() { if (!flImg) { flImg = new Image(); flImg.src = "jogos/enzola.webp" } return flImg }
function flHTML() {
  return `<div class="ar-game fl"><div class="ar-hud"><button class="btn ghost sm" data-ar="back">← Minigames</button>
    <div class="ar-sc"><span>Pontos</span><b id="fl-sc">0</b></div><div class="ar-sc"><span>Mundo</span><b id="fl-w">1</b></div><div class="ar-sc"><span>Recorde</span><b id="fl-best">${flBest()}</b></div></div>
    <div class="ar-stage fl-stage"><canvas id="fl-cv" width="${FL.W}" height="${FL.H}" aria-label="Flappy Enzola: toque para voar" role="img"></canvas></div>
    <div class="ar-how-row"><button class="btn ghost sm" data-ar-how="flappy">❓ Como jogar</button></div>
    <p class="muted ar-tip">Toque na tela, clique ou aperte espaço/↑. A cada 10 pontos muda o mundo e a dificuldade sobe!</p></div>`;
}
function flMount() { cancelAnimationFrame(flRaf); flRaf = 0; flReset("ready"); flLoop() }
function flFlap() {
  if (!fl) return;
  if (fl.state === "over") { if (Date.now() - fl.hit < 450) return; flReset("play"); fl.vy = FL.jump; fl.last = performance.now(); return }
  if (fl.state === "ready") { fl.state = "play"; fl.last = performance.now() }
  fl.vy = FL.jump; fl.wing = 0.18;
  for (let i = 0; i < 5; i++) fl.fx.push({ x: 82 + Math.random() * 12, y: fl.y + 14, r: 2 + Math.random() * 3, t: .5, vx: -40 - Math.random() * 40, vy: 15 + Math.random() * 35 });
}
const flPy = p => p.top + (p.amp ? Math.sin(fl.t * p.fq + p.ph) * p.amp : 0);
function flStep(dt) {
  for (const q of fl.fx) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt } fl.fx = fl.fx.filter(q => q.t > 0);
  fl.t += dt; if (fl.wing > 0) fl.wing -= dt; if (fl.banner > 0) fl.banner -= dt; if (fl.shake > 0) fl.shake -= dt;
  const sp = flSpeed(fl.score); fl.gx = (fl.gx + sp * dt) % 28;
  if (fl.state === "ready") { fl.y = FL.H / 2 - 20 + Math.sin(fl.t * 4) * 10; fl.rot = 0; return }
  if (fl.state === "over") { fl.vy += FL.g * dt; fl.y = Math.min(FL.H - FL.ground - FL.r, fl.y + fl.vy * dt); fl.rot = Math.min(1.4, fl.rot + 5 * dt); return }
  fl.vy += FL.g * dt; fl.y += fl.vy * dt; fl.rot = Math.max(-.45, Math.min(1.2, fl.vy / 540));
  for (const p of fl.pipes) p.x -= sp * dt;
  fl.nextX -= sp * dt;
  if (fl.nextX <= FL.W) {
    const gap = flGap(fl.score), amp = fl.score >= 15 ? Math.min(46, 12 + (fl.score - 15) * 1.6) : 0;
    const top = 80 + amp + Math.random() * (FL.H - FL.ground - gap - 160 - amp * 2);
    fl.pipes.push({ x: FL.W + 10, top, gap, ok: false, amp: amp && Math.random() < .75 ? amp : 0, fq: 1.4 + Math.random() * 1.2, ph: Math.random() * 6 });
    fl.nextX = FL.W + 10 + Math.max(165, 215 - fl.score * 1.1);
  }
  fl.pipes = fl.pipes.filter(p => p.x > -FL.pw - 10);
  const cx = 96;
  for (const p of fl.pipes) {
    const t = flPy(p);
    if (!p.ok && p.x + FL.pw < cx - FL.r) {
      p.ok = true; fl.score++; const s = $("#fl-sc"); if (s) s.textContent = fl.score;
      const w = Math.floor(fl.score / 10); if (fl.score % 10 === 0) { fl.banner = 2; fl.wn = w; const e = $("#fl-w"); if (e) e.textContent = w + 1 }
    }
    if (cx + FL.r - 5 > p.x && cx - FL.r + 5 < p.x + FL.pw && (fl.y - FL.r + 5 < t || fl.y + FL.r - 5 > t + p.gap)) return flDie();
  }
  if (fl.y + FL.r >= FL.H - FL.ground || fl.y - FL.r < -40) flDie();
}
function flDie() {
  fl.state = "over"; fl.hit = Date.now(); fl.vy = Math.max(fl.vy, 0); fl.shake = .3;
  if (typeof hubScore === "function") hubScore("flappy", fl.score);   // ranking entre amigos
  if (fl.score > flBest()) { fl.best = true; try { localStorage.setItem("fl-best", String(fl.score)) } catch { } const b = $("#fl-best"); if (b) b.textContent = fl.score }
}
function flDraw(cx) {
  const { W, H } = FL, gy = H - FL.ground, wd = flWorld(fl.score);
  cx.save(); if (fl.shake > 0) cx.translate((Math.random() - .5) * 8, (Math.random() - .5) * 8);
  const sky = cx.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, wd.sky[0]); sky.addColorStop(1, wd.sky[1]); cx.fillStyle = sky; cx.fillRect(-10, -10, W + 20, H + 20);
  if (wd.stars) { cx.fillStyle = "#fff"; for (let i = 0; i < 46; i++) { const x = (i * 97 + 13) % W, y = (i * 53 + 7) % (gy - 60), tw = .4 + .6 * Math.abs(Math.sin(fl.t * 1.5 + i)); cx.globalAlpha = tw * (wd.stars === 2 ? 1 : .8); cx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2) } cx.globalAlpha = 1;
    cx.fillStyle = wd.stars === 2 ? "#ffe9a8" : "#f5f1d8"; cx.beginPath(); cx.arc(330, 90, 26, 0, 7); cx.fill(); cx.fillStyle = wd.sky[0]; cx.beginPath(); cx.arc(340, 84, 23, 0, 7); cx.fill() }
  else { cx.fillStyle = "#fff9c4"; cx.beginPath(); cx.arc(64, 96, 28, 0, 7); cx.fill(); cx.fillStyle = "rgba(255,255,200,.3)"; cx.beginPath(); cx.arc(64, 96, 44, 0, 7); cx.fill() }
  // colinas (parallax)
  cx.fillStyle = wd.hill; for (let k = 0; k < 2; k++) { const off = -((fl.t * (14 + k * 10)) % 260); cx.beginPath(); cx.moveTo(-300 + off, gy); for (let x = -300 + off; x < W + 300; x += 260) { cx.quadraticCurveTo(x + 130, gy - 90 + k * 40, x + 260, gy) } cx.lineTo(W + 300, gy); cx.fill(); cx.globalAlpha = .6 }
  cx.globalAlpha = 1;
  cx.fillStyle = wd.cloud;
  for (const [x, y, s] of [[40, 130, 1], [240, 90, 1.3], [330, 220, .8], [130, 280, .7], [380, 330, 1]]) { const ox = ((x - fl.t * 10 * s) % (W + 140) + W + 140) % (W + 140) - 70; cx.beginPath(); cx.arc(ox, y, 17 * s, 0, 7); cx.arc(ox + 20 * s, y + 5, 13 * s, 0, 7); cx.arc(ox - 20 * s, y + 6, 12 * s, 0, 7); cx.fill() }
  for (const p of fl.pipes) {
    const t = flPy(p), c = wd.pipe;
    for (const [y, h, cap] of [[0, t, t - 26], [t + p.gap, gy - t - p.gap, t + p.gap]]) {
      const g = cx.createLinearGradient(p.x, 0, p.x + FL.pw, 0); g.addColorStop(0, c[0]); g.addColorStop(.45, c[1]); g.addColorStop(1, c[2]);
      cx.fillStyle = g; cx.fillRect(p.x + 5, y, FL.pw - 10, h); cx.fillRect(p.x, cap, FL.pw, 26);
      cx.fillStyle = "rgba(255,255,255,.18)"; cx.fillRect(p.x + 12, y, 6, h); cx.fillRect(p.x + 5, cap + 4, 7, 18);
      cx.strokeStyle = c[3]; cx.lineWidth = 2.5; cx.strokeRect(p.x + 5, y, FL.pw - 10, h); cx.strokeRect(p.x, cap, FL.pw, 26);
    }
    if (p.amp) { cx.fillStyle = "rgba(255,255,255,.8)"; cx.font = "700 12px system-ui"; cx.textAlign = "center"; cx.fillText("↕", p.x + FL.pw / 2, t + p.gap / 2 + 4) }
  }
  const gr = wd.ground; cx.fillStyle = gr[0]; cx.fillRect(0, gy, W, FL.ground); cx.fillStyle = gr[1]; cx.fillRect(0, gy, W, 13);
  cx.fillStyle = gr[2]; for (let x = -fl.gx; x < W; x += 28) cx.fillRect(x, gy, 14, 13);
  cx.fillStyle = "rgba(0,0,0,.12)"; for (let x = -fl.gx; x < W; x += 28) cx.fillRect(x + 6, gy + 26, 10, 4);
  // sombra + partículas
  const sh = Math.max(.25, 1 - (gy - fl.y) / 460); cx.fillStyle = "rgba(0,0,0,.2)"; cx.beginPath(); cx.ellipse(96, gy + 9, 24 * sh + 6, 5 * sh + 2, 0, 0, 7); cx.fill();
  for (const q of fl.fx) { cx.globalAlpha = Math.max(0, q.t * 2); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill() } cx.globalAlpha = 1;
  const img = flImage();
  cx.save(); cx.translate(96, fl.y); cx.rotate(fl.rot);
  const sw = FL.r * 2.8, sh2 = sw * 570 / 488, flap = fl.wing > 0 ? 1 : 0;
  { const k = fl.wing > 0 ? Math.sin(Math.min(1, fl.wing / .18) * Math.PI) * .12 : 0; cx.scale(1 - k * .6, 1 + k) }   // estica um pouco a cada batida de asa
  cx.fillStyle = "#fff"; cx.strokeStyle = "#2b2160"; cx.lineWidth = 1.5;
  for (const sx of [-1, 1]) { cx.save(); cx.translate(sx * (sw / 2 - 2), 2); cx.rotate(sx * (flap ? -.95 : -.25)); cx.beginPath(); cx.ellipse(0, -6, 6.5, 13, 0, 0, 7); cx.fill(); cx.stroke(); cx.restore() }
  cx.shadowColor = "rgba(0,0,0,.4)"; cx.shadowBlur = 7; cx.shadowOffsetY = 2;
  if (img.complete && img.naturalWidth) cx.drawImage(img, -sw / 2, -sh2 / 2 - 2, sw, sh2); else { cx.fillStyle = "#9aa7ff"; cx.beginPath(); cx.arc(0, 0, FL.r, 0, 7); cx.fill() }
  cx.restore();
  cx.textAlign = "center"; cx.lineJoin = "round"; cx.strokeStyle = "#123"; cx.fillStyle = "#fff";
  const msg = (t, y, sz) => { cx.font = `800 ${sz}px system-ui,sans-serif`; cx.lineWidth = 7; cx.strokeText(t, W / 2, y); cx.fillText(t, W / 2, y) };
  if (fl.state !== "ready") msg(String(fl.score), 84, 54);
  if (fl.banner > 0 && fl.state === "play") { cx.globalAlpha = Math.min(1, fl.banner); msg(`Mundo ${fl.wn + 1}: ${wd.n}`, 150, 26); cx.globalAlpha = 1 }
  if (fl.state === "ready") { msg("Flappy Enzola", 200, 40); msg("Toque para voar", 262, 22); cx.font = "600 15px system-ui"; cx.fillStyle = "#0b2547"; cx.fillText("4 mundos, canos que se mexem e medalhas", W / 2, 356) }
  if (fl.state === "over") {
    cx.fillStyle = "rgba(0,0,0,.45)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff";
    msg("Fim de jogo", 210, 42); msg(`${fl.score} ponto${fl.score === 1 ? "" : "s"}`, 266, 28);
    const md = FL_MEDALS.find(m => fl.score >= m[0]); if (md) msg(md[1], 312, 26);
    if (fl.best) msg("🏆 Novo recorde!", md ? 354 : 320, 24); else msg(`Recorde: ${flBest()}`, md ? 354 : 320, 20);
    msg("Toque para tentar de novo", 410, 19);
  }
  cx.restore();
}
function flLoop() {
  if (flRaf) return;
  const f = now => {
    const cv = $("#fl-cv"); if (!cv || !fl) { flRaf = 0; return }
    flRaf = requestAnimationFrame(f);
    // passos fixos de 1/120 s: o pulo tem sempre a mesma altura, em qualquer tela
    const dt = Math.min(.1, ((now - (fl.last || now)) / 1000) || 0); fl.last = now; fl.acc = (fl.acc || 0) + dt;
    let n = 0; while (fl.acc >= 1 / 120 && n++ < 12) { flStep(1 / 120); fl.acc -= 1 / 120 } if (n >= 12) fl.acc = 0;
    flDraw(cv.getContext("2d"));
  };
  flRaf = requestAnimationFrame(f);
}
document.addEventListener("pointerdown", e => { const cv = $("#fl-cv"); if (cv && cv.contains(e.target)) { e.preventDefault(); flFlap() } });
document.addEventListener("keydown", e => {
  if (!$("#fl-cv")) return;
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); flFlap() }
});
