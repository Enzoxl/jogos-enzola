/* Jogos Enzola — Flappy Enzola (aba "Outros jogos")
   O Enzola voa entre canos. Toque/clique/espaço para bater as asas. Recorde guardado no aparelho. Sem moedas. */
const FL = { W: 360, H: 540, g: 1500, jump: -430, gap: 150, pw: 62, speed: 140, ground: 56, r: 17 };
let fl = null, flRaf = 0, flImg = null;
const flBest = () => { try { return +localStorage.getItem("fl-best") || 0 } catch { return 0 } };
function flReset(state) {
  fl = { state: state || "ready", y: FL.H / 2 - 20, vy: 0, rot: 0, pipes: [], score: 0, t: 0, last: 0, nextX: FL.W + 40, gx: 0, best: false, hit: 0, wing: 0 };
}
function flImage() { if (!flImg) { flImg = new Image(); flImg.src = "hipopotamo.webp" } return flImg }
function flHTML() {
  return `<div class="ar-game fl"><div class="ar-hud"><button class="btn ghost sm" data-ar="back">← Jogos</button>
    <div class="ar-sc"><span>Pontos</span><b id="fl-sc">0</b></div><div class="ar-sc"><span>Recorde</span><b id="fl-best">${flBest()}</b></div></div>
    <div class="ar-stage fl-stage"><canvas id="fl-cv" width="${FL.W}" height="${FL.H}" aria-label="Flappy Enzola: toque para voar" role="img"></canvas></div>
    <div class="ar-how-row"><button class="btn ghost sm" data-ar-how="flappy">❓ Como jogar</button></div>
    <p class="muted ar-tip">Toque na tela, clique ou aperte espaço/↑ para o Enzola bater as asas. Passe entre os canos sem bater!</p></div>`;
}
function flMount() { cancelAnimationFrame(flRaf); flRaf = 0; flReset("ready"); flLoop() }
function flFlap() {
  if (!fl) return;
  if (fl.state === "over") { if (Date.now() - fl.hit < 450) return; flReset("play"); fl.vy = FL.jump; fl.last = performance.now(); return }
  if (fl.state === "ready") { fl.state = "play"; fl.last = performance.now() }
  fl.vy = FL.jump; fl.wing = 0.18; (fl.fx = fl.fx || []); for (let i = 0; i < 4; i++) fl.fx.push({ x: 82 + Math.random() * 10, y: fl.y + 12, r: 2 + Math.random() * 3, t: .45, vx: -30 - Math.random() * 30, vy: 20 + Math.random() * 30 });
}
function flStep(dt) {
  if (fl.fx) { for (const q of fl.fx) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt } fl.fx = fl.fx.filter(q => q.t > 0) }
  fl.t += dt; fl.gx = (fl.gx + FL.speed * dt) % 24;
  if (fl.wing > 0) fl.wing -= dt;
  if (fl.state === "ready") { fl.y = FL.H / 2 - 20 + Math.sin(fl.t * 4) * 9; fl.rot = 0; return }
  if (fl.state === "over") { fl.vy += FL.g * dt; fl.y = Math.min(FL.H - FL.ground - FL.r, fl.y + fl.vy * dt); fl.rot = Math.min(1.4, fl.rot + 5 * dt); return }
  fl.vy += FL.g * dt; fl.y += fl.vy * dt; fl.rot = Math.max(-.45, Math.min(1.2, fl.vy / 520));
  for (const p of fl.pipes) p.x -= FL.speed * dt;
  fl.nextX -= FL.speed * dt;
  if (fl.nextX <= FL.W) {
    const top = 70 + Math.random() * (FL.H - FL.ground - FL.gap - 140);
    fl.pipes.push({ x: FL.W + 10, top, ok: false }); fl.nextX = FL.W + 10 + 190;
  }
  fl.pipes = fl.pipes.filter(p => p.x > -FL.pw - 10);
  const cx = 90;
  for (const p of fl.pipes) {
    if (!p.ok && p.x + FL.pw < cx - FL.r) { p.ok = true; fl.score++; const s = $("#fl-sc"); if (s) s.textContent = fl.score }
    if (cx + FL.r - 4 > p.x && cx - FL.r + 4 < p.x + FL.pw && (fl.y - FL.r + 4 < p.top || fl.y + FL.r - 4 > p.top + FL.gap)) return flDie();
  }
  if (fl.y + FL.r >= FL.H - FL.ground || fl.y - FL.r < -40) flDie();
}
function flDie() {
  fl.state = "over"; fl.hit = Date.now(); fl.vy = Math.max(fl.vy, 0);
  if (fl.score > flBest()) { fl.best = true; try { localStorage.setItem("fl-best", String(fl.score)) } catch { } const b = $("#fl-best"); if (b) b.textContent = fl.score }
}
function flDraw(cx) {
  const { W, H } = FL, gy = H - FL.ground;
  const sky = cx.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, "#4cc3ff"); sky.addColorStop(1, "#bdeaff"); cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
  cx.fillStyle = "rgba(255,255,255,.85)";
  for (const [x, y, s] of [[40, 90, 1], [220, 60, 1.3], [300, 170, .8], [120, 220, .7]]) { const ox = ((x - fl.t * 8 * s) % (W + 120) + W + 120) % (W + 120) - 60; cx.beginPath(); cx.arc(ox, y, 16 * s, 0, 7); cx.arc(ox + 18 * s, y + 4, 13 * s, 0, 7); cx.arc(ox - 18 * s, y + 5, 12 * s, 0, 7); cx.fill() }
  for (const p of fl.pipes) {
    for (const [y, h, cap] of [[0, p.top, p.top - 22], [p.top + FL.gap, gy - p.top - FL.gap, p.top + FL.gap]]) {
      const g = cx.createLinearGradient(p.x, 0, p.x + FL.pw, 0); g.addColorStop(0, "#2e9d3f"); g.addColorStop(.5, "#6fe06e"); g.addColorStop(1, "#278a36");
      cx.fillStyle = g; cx.fillRect(p.x + 4, y, FL.pw - 8, h); cx.fillRect(p.x, cap, FL.pw, 22);
      cx.strokeStyle = "#1c5e27"; cx.lineWidth = 2; cx.strokeRect(p.x + 4, y, FL.pw - 8, h); cx.strokeRect(p.x, cap, FL.pw, 22);
    }
  }
  cx.fillStyle = "#e3c27a"; cx.fillRect(0, gy, W, FL.ground); cx.fillStyle = "#5fbf3e"; cx.fillRect(0, gy, W, 12);
  cx.fillStyle = "#4aa32f"; for (let x = -fl.gx; x < W; x += 24) cx.fillRect(x, gy, 12, 12);
  const img = flImage();
  // sombra no chão acompanha a altura
  const sh = Math.max(.25, 1 - (gy - fl.y) / 420); cx.fillStyle = "rgba(0,0,0,.18)"; cx.beginPath(); cx.ellipse(90, gy + 8, 22 * sh + 6, 5 * sh + 2, 0, 0, 7); cx.fill();
  for (const q of (fl.fx || [])) { cx.globalAlpha = Math.max(0, q.t * 2); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill() } cx.globalAlpha = 1;
  cx.save(); cx.translate(90, fl.y); cx.rotate(fl.rot);
  const sw = FL.r * 2.7, sh2 = sw * 562 / 480, flap = fl.wing > 0 ? 1 : 0;
  // asinhas atrás do corpo
  cx.fillStyle = "#fff"; cx.strokeStyle = "#2b2160"; cx.lineWidth = 1.5;
  for (const sx of [-1, 1]) { cx.save(); cx.translate(sx * (sw / 2 - 2), 2); cx.rotate(sx * (flap ? -.9 : -.25)); cx.beginPath(); cx.ellipse(0, -6, 6, 12, 0, 0, 7); cx.fill(); cx.stroke(); cx.restore() }
  cx.shadowColor = "rgba(0,0,0,.35)"; cx.shadowBlur = 6; cx.shadowOffsetY = 2;
  if (img.complete && img.naturalWidth) cx.drawImage(img, -sw / 2, -sh2 / 2 - 2, sw, sh2); else { cx.fillStyle = "#9aa7ff"; cx.beginPath(); cx.arc(0, 0, FL.r, 0, 7); cx.fill() }
  cx.restore();
  cx.textAlign = "center"; cx.lineJoin = "round"; cx.strokeStyle = "#123"; cx.fillStyle = "#fff";
  if (fl.state !== "ready") { cx.font = "800 44px system-ui,sans-serif"; cx.lineWidth = 7; cx.strokeText(fl.score, W / 2, 80); cx.fillText(fl.score, W / 2, 80) }
  const msg = (t, y, sz) => { cx.font = `800 ${sz}px system-ui,sans-serif`; cx.lineWidth = 6; cx.strokeText(t, W / 2, y); cx.fillText(t, W / 2, y) };
  if (fl.state === "ready") { msg("Flappy Enzola", 190, 34); msg("Toque para voar", 250, 20) }
  if (fl.state === "over") {
    cx.fillStyle = "rgba(0,0,0,.35)"; cx.fillRect(0, 0, W, H); cx.fillStyle = "#fff";
    msg("Fim de jogo", 210, 36); msg(`${fl.score} ponto${fl.score === 1 ? "" : "s"}`, 260, 24);
    if (fl.best) msg("🏆 Novo recorde!", 300, 22); else msg(`Recorde: ${flBest()}`, 300, 20);
    msg("Toque para tentar de novo", 350, 18);
  }
}
function flLoop() {
  if (flRaf) return;
  const f = now => {
    const cv = $("#fl-cv"); if (!cv || !fl) { flRaf = 0; return }
    flRaf = requestAnimationFrame(f);
    const dt = Math.min(.033, ((now - (fl.last || now)) / 1000) || 0); fl.last = now;
    flStep(dt); flDraw(cv.getContext("2d"));
  };
  flRaf = requestAnimationFrame(f);
}
document.addEventListener("pointerdown", e => { const cv = $("#fl-cv"); if (cv && cv.contains(e.target)) { e.preventDefault(); flFlap() } });
document.addEventListener("keydown", e => {
  if (!$("#fl-cv")) return;
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); flFlap() }
});
