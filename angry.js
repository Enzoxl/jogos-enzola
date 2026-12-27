/* Jogos Enzola — Enzola Furioso (estilo Angry Birds) na aba "Outros jogos"
   Estique o estilingue, solte o Enzola e derrube as máscaras (a máscara da skin Free Fire) e as estruturas.
   Física própria simples: círculos e caixas sem rotação, com dano por impacto. Progresso e estrelas guardados no aparelho. */
const AB = { W: 800, H: 450, g: 900, gy: 392, sx: 130, sy: 300, maxPull: 104, power: 5.9 };
let ab = null, abRaf = 0, abImgs = {};
const abImg = k => { if (!abImgs[k]) { const i = new Image(); i.src = k === "bird" ? "jogos/enzola.webp" : "loja/ff-mascara.png"; abImgs[k] = i } return abImgs[k] };
const abSave = () => { try { return JSON.parse(localStorage.getItem("ab-save") || "{}") } catch { return {} } };
const abPut = o => { try { localStorage.setItem("ab-save", JSON.stringify(o)) } catch { } };
/* tipos: wood (madeira), stone (pedra), glass (vidro), en (inimigo), bird */
const AB_MAT = { wood: { hp: 55, m: 1, c: "#c58a4a", c2: "#8a5a26" }, stone: { hp: 130, m: 2.2, c: "#a3a9b5", c2: "#6b7280" }, glass: { hp: 22, m: .6, c: "#bfe9ff", c2: "#6cb6e0" } };
const AB_LV = [
  { birds: 3, items: [["en", 560, 0], ["wood", 520, 0, 20, 50], ["wood", 600, 0, 20, 50], ["wood", 560, 1, 120, 16]] },
  { birds: 3, items: [["wood", 520, 0, 18, 60], ["wood", 620, 0, 18, 60], ["wood", 570, 1, 130, 16], ["en", 570, 1], ["en", 570, 0], ["glass", 570, 2, 16, 40]] },
  { birds: 4, items: [["stone", 500, 0, 22, 60], ["stone", 600, 0, 22, 60], ["glass", 550, 1, 120, 14], ["en", 550, 0], ["wood", 680, 0, 18, 50], ["wood", 740, 0, 18, 50], ["wood", 710, 1, 80, 14], ["en", 710, 1]] },
  { birds: 4, items: [["wood", 480, 0, 18, 70], ["wood", 560, 0, 18, 70], ["wood", 640, 0, 18, 70], ["stone", 520, 1, 100, 16], ["stone", 600, 1, 100, 16], ["en", 520, 0], ["en", 600, 0], ["wood", 560, 2, 18, 50], ["glass", 560, 3, 100, 14], ["en", 560, 3], ["en", 700, 0]] },
  { birds: 5, items: [["stone", 470, 0, 24, 80], ["stone", 570, 0, 24, 80], ["wood", 520, 1, 130, 16], ["en", 520, 0], ["wood", 520, 2, 18, 60], ["glass", 520, 3, 18, 50], ["en", 520, 3], ["stone", 680, 0, 24, 60], ["stone", 750, 0, 24, 60], ["glass", 715, 1, 100, 14], ["en", 715, 0], ["en", 715, 1]] },
];

/* fases 6 a 20 geradas por receita (sempre as mesmas): torres de 1 a 3 andares, mais pedra, mais inimigos e menos Enzolas a cada fase */
(function () {
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  for (let n = AB_LV.length; n < 20; n++) {
    const r = rnd(n * 7919 + 13), items = [], towers = Math.min(3, 1 + Math.floor((n - 2) / 5)), step = 112;
    const stoneP = Math.min(.75, .15 + n * .035), glassP = .22;
    for (let t = 0; t < towers; t++) {
      const x = 480 + t * step + Math.floor(r() * 12), floors = n > 9 ? 1 + Math.floor(r() * 2) : 1 + Math.floor(r() * 2) * (n % 2), w = 80 + Math.floor(r() * 14);
      for (let f = 0; f < floors; f++) {
        const q = r(), mat = q < stoneP ? "stone" : q < stoneP + glassP ? "glass" : "wood", ph = 52 + Math.floor(r() * 16);
        const pw = mat === "stone" ? 24 : 18, beam = mat === "glass" ? "wood" : mat;
        items.push([mat, x - w / 2 + 4, f, pw, ph], [mat, x + w / 2 - 4, f, pw, ph]);
        if (r() < .85 || f === 0) items.push(["en", x, f]);
        items.push([beam, x, f + 1, w + 14, 15]);
      }
      if (r() < .7) items.push(["en", x, 9]);
    }
    if (!items.some(i => i[0] === "en")) items.push(["en", 560, 0]);
    const ne = items.filter(i => i[0] === "en").length;
    AB_LV.push({ birds: Math.max(3, Math.min(6, Math.ceil(ne * .55) + 1 - Math.floor((n - 5) / 7))), items });
  }
})();
const AB_WORLDS = [
  { n: "Pradaria", sky: ["#6ec6ff", "#d6f1ff"], grass: ["#7ac24a", "#5aa02e", "#8b5e34"], hill: "#a4dc86" },
  { n: "Deserto", sky: ["#f7b267", "#ffe8b8"], grass: ["#e8c585", "#c99f58", "#9a6f33"], hill: "#e9b974" },
  { n: "Neve", sky: ["#9fd0ff", "#f2f9ff"], grass: ["#f4fbff", "#cfe6f5", "#8fa9bd"], hill: "#dcecf7" },
  { n: "Vulcão", sky: ["#3b1230", "#c4452c"], grass: ["#4a3a3a", "#2c2222", "#1c1414"], hill: "#5a2a2a" },
];
const abWorld = lv => AB_WORLDS[Math.floor((lv || 0) / 5) % AB_WORLDS.length];
/* constrói o nível: o 3º valor é o "andar" (0 = chão): empilha em cima do que já existe naquela coluna */
function abBuild(n) {
  const L = AB_LV[n], bodies = [], R = 20;
  for (const it of L.items) {
    const [k, x, lv, w, h] = it;
    if (k === "en") { const y = abTopAt(bodies, x, R); bodies.push({ k: "en", c: true, x, y: y - R, vx: 0, vy: 0, r: R, m: 1, hp: 26, dead: false }); continue }
    const M = AB_MAT[k], y = abTopAt(bodies, x, 0, w);
    bodies.push({ k, c: false, x, y: y - h / 2, vx: 0, vy: 0, w, h, m: M.m * w * h / 1200, hp: M.hp });
  }
  return { bodies, birds: L.birds };
}
function abTopAt(bodies, x, r, w) {   // altura do topo do que está embaixo de x
  let top = AB.gy; const hw = (w || r * 2) / 2;
  for (const b of bodies) { const bw = b.c ? b.r : b.w / 2; if (Math.abs(b.x - x) < bw + hw - 2) { const t = b.y - (b.c ? b.r : b.h / 2); if (t < top) top = t } }
  return top;
}
function abNew(lv) {
  const B = abBuild(lv);
  ab = { lv, state: "aim", bodies: B.bodies, birds: B.birds - 1, total: B.birds, bird: null, pull: null, drag: false, score: 0, t: 0, last: 0, parts: [], pops: [], wait: 0, stars: 0, trail: [], tip: true };
  abLoad();
}
function abLoad() { ab.bird = { k: "bird", c: true, x: AB.sx, y: AB.sy, vx: 0, vy: 0, r: 15, m: 2.4, hp: 1e9, fly: false, still: 0 }; ab.state = "aim"; ab.trail = []; ab.pull = null }
function abHTML() {
  const sv = abSave();
  if (!ab || ab.view === "menu") return `<div class="cg-menu"><div class="ar-hud"><button class="btn ghost sm" data-ar="back">← Minigames</button><b class="cg-ttl">Enzola Furioso</b></div>
    <p class="muted ar-tip">Estique o estilingue, solte o Enzola e derrube todas as máscaras! São 20 fases em 4 mundos, cada vez mais difíceis!</p>
    <div class="ab-lvs">${AB_LV.map((l, i) => { const wl = i % 5 === 0 ? `<em class="ab-w">${abWorld(i).n}</em>` : ""; const open = i === 0 || (sv.s && sv.s[i - 1]); const s = (sv.s && sv.s[i]) || 0; return `${wl}<button class="ab-lv" ${open ? "" : "disabled"} data-ab="go:${i}"><b>${open ? i + 1 : "🔒"}</b><span>${"★".repeat(s)}${"☆".repeat(3 - s)}</span></button>` }).join("")}</div>
    <div class="cg-menu-a"><button class="btn ghost" data-ar-how="angry">❓ Como jogar</button></div></div>`;
  return `<div class="ar-game ab"><div class="ar-hud"><button class="btn ghost sm" data-ab="menu">✕ Fases</button><div class="ar-sc"><span>Fase</span><b>${ab.lv + 1}</b></div><div class="ar-sc"><span>Pontos</span><b id="ab-sc">${ab.score}</b></div><div class="ar-sc"><span>Enzolas</span><b id="ab-bd">${ab.birds + (ab.bird ? 1 : 0)}</b></div></div>
    <div class="ar-stage ab-stage"><canvas id="ab-cv" width="${AB.W}" height="${AB.H}" aria-label="Enzola Furioso" role="img"></canvas></div>
    <p class="muted ar-tip">Encoste em qualquer lugar da tela e arraste para trás; solte para lançar. A barrinha mostra a força — vermelho é o máximo.</p></div>`;
}
function abRender() { const r = $("#ab-root"); if (r) r.innerHTML = abHTML(); if ($("#ab-cv")) abLoop() }
function abMount() { cancelAnimationFrame(abRaf); abRaf = 0; ab = { view: "menu" }; abRender() }
function abStart(lv) { abNew(lv); abRender() }

/* ---------- física ---------- */
function abHalf(b) { return b.c ? [b.r, b.r] : [b.w / 2, b.h / 2] }
function abHit(a, b) {   // retorna {nx,ny,pen} apontando de a para b, ou null
  if (a.c && b.c) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), s = a.r + b.r; if (d >= s || d === 0) return null; return { nx: dx / d, ny: dy / d, pen: s - d } }
  if (!a.c && !b.c) {
    const ox = a.w / 2 + b.w / 2 - Math.abs(b.x - a.x), oy = a.h / 2 + b.h / 2 - Math.abs(b.y - a.y); if (ox <= 0 || oy <= 0) return null;
    return ox < oy ? { nx: b.x > a.x ? 1 : -1, ny: 0, pen: ox } : { nx: 0, ny: b.y > a.y ? 1 : -1, pen: oy };
  }
  const circ = a.c ? a : b, box = a.c ? b : a;   // círculo x caixa
  const px = Math.max(box.x - box.w / 2, Math.min(circ.x, box.x + box.w / 2)), py = Math.max(box.y - box.h / 2, Math.min(circ.y, box.y + box.h / 2));
  let dx = circ.x - px, dy = circ.y - py, d = Math.hypot(dx, dy);
  if (d >= circ.r) return null;
  let nx, ny, pen;
  if (d === 0) { const l = circ.x - (box.x - box.w / 2), r = box.x + box.w / 2 - circ.x, t = circ.y - (box.y - box.h / 2), bt = box.y + box.h / 2 - circ.y, m = Math.min(l, r, t, bt); nx = m === l ? -1 : m === r ? 1 : 0; ny = m === t ? -1 : m === bt ? 1 : 0; pen = circ.r + m }
  else { nx = dx / d; ny = dy / d; pen = circ.r - d }
  // normal aponta do círculo para fora da caixa; converte para "de a para b"
  return a.c ? { nx: -nx, ny: -ny, pen } : { nx, ny, pen };
}
function abDamage(b, imp) {
  if (b.k === "bird" || b.dead) return;
  const dmg = imp * 1.1; if (dmg < (b.c ? 4 : 6)) return;
  b.hp -= dmg;
  if (b.hp <= 0) abKill(b);
}
function abKill(b) {
  b.dead = true; const en = b.k === "en", col = en ? "#e8b896" : AB_MAT[b.k].c;
  for (let i = 0; i < (en ? 14 : 9); i++) ab.parts.push({ x: b.x, y: b.y, vx: (Math.random() - .5) * 260, vy: -Math.random() * 240, t: .7 + Math.random() * .4, c: col, s: 2 + Math.random() * 4 });
  const pts = en ? 5000 : 500; ab.score += pts; ab.pops.push({ x: b.x, y: b.y - 10, t: 1, txt: "+" + pts });
  const s = $("#ab-sc"); if (s) s.textContent = ab.score;
}
function abPhys(dt) {
  const list = ab.bodies.filter(b => !b.dead); if (ab.bird && ab.bird.fly) list.push(ab.bird);
  for (const b of list) { b.vy += AB.g * dt; b.x += b.vx * dt; b.y += b.vy * dt }
  for (let it = 0; it < 3; it++) {
    for (const b of list) {   // chão
      const hh = b.c ? b.r : b.h / 2;
      if (b.y + hh > AB.gy) { const v = b.vy; b.y = AB.gy - hh; if (v > 0) { b.vy = b.k === "bird" ? -v * .25 : 0; if (it === 0) abDamage(b, v * b.m * .02 + Math.abs(v) * .03) } b.vx *= b.k === "bird" ? .985 : .96; if (Math.abs(b.vx) < 3) b.vx = 0 }
      const hw = b.c ? b.r : b.w / 2; if (b.x - hw < 0) { b.x = hw; b.vx = Math.abs(b.vx) * .3 } if (b.x + hw > AB.W + 60) { b.x = AB.W + 60 - hw; b.vx = -Math.abs(b.vx) * .3 }
    }
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], h = abHit(a, b); if (!h) continue;
      const ia = 1 / a.m, ib = 1 / b.m, rv = (b.vx - a.vx) * h.nx + (b.vy - a.vy) * h.ny;
      a.x -= h.nx * h.pen * ib / (ia + ib); a.y -= h.ny * h.pen * ib / (ia + ib); b.x += h.nx * h.pen * ia / (ia + ib); b.y += h.ny * h.pen * ia / (ia + ib);
      if (rv < 0) {
        const e = a.k === "bird" || b.k === "bird" ? .25 : .05, jn = -(1 + e) * rv / (ia + ib);
        a.vx -= jn * ia * h.nx; a.vy -= jn * ia * h.ny; b.vx += jn * ib * h.nx; b.vy += jn * ib * h.ny;
        const tx = -h.ny, ty = h.nx, rt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty, jt = Math.max(-Math.abs(jn) * .6, Math.min(Math.abs(jn) * .6, -rt / (ia + ib) * .5));   // atrito
        a.vx -= jt * ia * tx; a.vy -= jt * ia * ty; b.vx += jt * ib * tx; b.vy += jt * ib * ty;
        const imp = Math.abs(jn); if (it === 0 && imp > 20) { abDamage(a, imp * (a.k === "bird" ? 0 : 1) * .12 * (b.k === "bird" ? 3 : 1)); abDamage(b, imp * .12 * (a.k === "bird" ? 3 : 1)) }
      }
    }
  }
  for (const b of list) if (!b.c && Math.abs(b.vx) < 2.5 && Math.abs(b.vy) < 8 && b.vy >= 0 && b.k !== "bird") { if (Math.abs(b.vy) < 8) b.vy *= .5 }
}
function abStep(dt) {
  ab.t += dt;
  for (const p of ab.parts) { p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt } ab.parts = ab.parts.filter(p => p.t > 0);
  for (const p of ab.pops) { p.y -= 30 * dt; p.t -= dt } ab.pops = ab.pops.filter(p => p.t > 0);
  if (ab.state === "won" || ab.state === "lost") return;
  const n = 3; for (let i = 0; i < n; i++) abPhys(dt / n);
  ab.bodies = ab.bodies.filter(b => !b.dead || false);
  const fell = ab.bodies.filter(b => b.y > AB.H + 100); for (const b of fell) b.dead = true; ab.bodies = ab.bodies.filter(b => !b.dead);
  const bd = ab.bird;
  if (ab.state === "fly" && bd) {
    ab.trail.push([bd.x, bd.y]); if (ab.trail.length > 40) ab.trail.shift();
    const sp = Math.hypot(bd.vx, bd.vy); bd.still = sp < 14 && bd.y + bd.r >= AB.gy - 2 ? bd.still + dt : 0; ab.wait += dt;
    if (bd.still > .9 || ab.wait > 9 || bd.x > AB.W + 80) { ab.bird = null; ab.state = "settle"; ab.wait = 0 }
  } else if (ab.state === "settle") {
    ab.wait += dt;
    const moving = ab.bodies.some(b => Math.hypot(b.vx, b.vy) > 12);
    if ((!moving && ab.wait > .8) || ab.wait > 6) {
      if (!ab.bodies.some(b => b.k === "en")) return abEnd(true);
      if (ab.birds <= 0) return abEnd(false);
      ab.birds--; abLoad(); const b = $("#ab-bd"); if (b) b.textContent = ab.birds + 1;
    }
  }
  if (ab.state === "fly" && !ab.bodies.some(b => b.k === "en")) { ab.win = (ab.win || 0) + dt; if (ab.win > 1.6) { ab.bird = null; abEnd(true) } }
}
function abEnd(win) {
  ab.state = win ? "won" : "lost"; if (window.sePlay) sePlay("angry");
  if (win) {
    const left = ab.birds; ab.score += left * 10000; ab.stars = left >= Math.ceil(ab.total / 2) ? 3 : left >= 1 ? 2 : 1;
    const sv = abSave(); sv.s = sv.s || []; sv.hs = sv.hs || []; if ((sv.s[ab.lv] || 0) < ab.stars) sv.s[ab.lv] = ab.stars; if ((sv.hs[ab.lv] || 0) < ab.score) sv.hs[ab.lv] = ab.score; abPut(sv);
    if (typeof hubScore === "function") hubScore("angry", sv.hs.reduce((a, b) => a + (b || 0), 0));   // ranking: soma dos recordes das fases
  }
  abRenderOv();
}
function abRenderOv() {
  const st = $(".ab-stage"); if (!st) return; let o = st.querySelector(".ar-ov"); if (!o) { o = document.createElement("div"); o.className = "ar-ov"; st.appendChild(o) }
  const last = ab.lv >= AB_LV.length - 1, best = (abSave().hs || [])[ab.lv] || 0;
  o.innerHTML = ab.state === "won" ? `<div class="ar-card2"><h3>🎉 Fase ${ab.lv + 1} completa!</h3><p style="font-size:26px">${"★".repeat(ab.stars)}${"☆".repeat(3 - ab.stars)}</p><p>${ab.score} pontos · melhor: ${best}</p><div class="cg-menu-a">${last ? "" : `<button class="btn" data-ab="go:${ab.lv + 1}">Próxima fase ▶</button>`}<button class="btn ghost" data-ab="go:${ab.lv}">Jogar de novo</button><button class="btn ghost" data-ab="menu">Fases</button></div></div>`
    : `<div class="ar-card2"><h3>😵 Sem Enzolas!</h3><p>Ainda sobraram máscaras. Tente de novo!</p><div class="cg-menu-a"><button class="btn" data-ab="go:${ab.lv}">Tentar de novo</button><button class="btn ghost" data-ab="menu">Fases</button></div></div>`;
}
/* ---------- desenho ---------- */
function abDraw(cx) {
  const { W, H, gy, sx, sy } = AB;
  const wd = abWorld(ab.lv);
  const sky = cx.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, wd.sky[0]); sky.addColorStop(1, wd.sky[1]); cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
  if (wd.n === "Vulcão") { cx.fillStyle = "#fff"; for (let i = 0; i < 26; i++) { cx.globalAlpha = .3 + .5 * Math.abs(Math.sin(ab.t + i)); cx.fillRect((i * 83) % W, (i * 47) % 200, 2, 2) } cx.globalAlpha = 1 }
  else { cx.fillStyle = "rgba(255,255,255,.8)"; for (const [x, y, s] of [[120, 70, 1], [420, 50, 1.3], [680, 100, .9]]) { cx.beginPath(); cx.arc(x, y, 20 * s, 0, 7); cx.arc(x + 24 * s, y + 5, 16 * s, 0, 7); cx.arc(x - 24 * s, y + 6, 15 * s, 0, 7); cx.fill() } }
  cx.fillStyle = wd.hill; cx.beginPath(); cx.moveTo(0, gy); for (let x = 0; x <= W; x += 200) cx.quadraticCurveTo(x + 100, gy - 90, x + 200, gy); cx.fill();
  cx.fillStyle = wd.grass[0]; cx.fillRect(0, gy, W, H - gy); cx.fillStyle = wd.grass[1]; cx.fillRect(0, gy, W, 8); cx.fillStyle = wd.grass[2]; cx.fillRect(0, gy + 28, W, H - gy - 28);
  // estilingue (parte de trás)
  cx.strokeStyle = "#5a3a1a"; cx.lineCap = "round"; cx.lineWidth = 9; cx.beginPath(); cx.moveTo(sx, gy); cx.lineTo(sx, sy + 40); cx.stroke();
  cx.lineWidth = 7; cx.beginPath(); cx.moveTo(sx, sy + 40); cx.lineTo(sx - 14, sy - 8); cx.stroke();
  const bd = ab.bird, pos = bd && !bd.fly ? bd : null;
  const pv = ab.pv || { dx: 0, dy: 0 }, ten = ab.drag ? Math.min(1, Math.hypot(pv.dx, pv.dy) / AB.maxPull) : 0, full = ten > .985;
  if (pos) { cx.strokeStyle = full ? "#e11d48" : "#3a2410"; cx.lineWidth = 4 + ten * 3; cx.beginPath(); cx.moveTo(sx - 12, sy - 6); cx.lineTo(pos.x, pos.y); cx.stroke() }
  // trajetória prevista (com a força real do puxão)
  if (ab.state === "aim" && ab.drag && pos) {
    const vx = -pv.dx * AB.power, vy = -pv.dy * AB.power; cx.fillStyle = full ? "rgba(255,214,102,.95)" : "rgba(255,255,255,.9)";
    for (let i = 1; i <= 18; i++) { const t = i * .07; cx.beginPath(); cx.arc(pos.x + vx * t, pos.y + vy * t + .5 * AB.g * t * t, Math.max(1.4, 3.4 - i * .1), 0, 7); cx.fill() }
    // medidor de força
    cx.save(); cx.translate(sx - 46, sy - 62); cx.fillStyle = "rgba(0,0,0,.35)"; cx.fillRect(0, 0, 10, 56); const hh = 56 * ten, gr = cx.createLinearGradient(0, 56, 0, 0); gr.addColorStop(0, "#4ade80"); gr.addColorStop(.6, "#facc15"); gr.addColorStop(1, "#ef4444"); cx.fillStyle = gr; cx.fillRect(0, 56 - hh, 10, hh); cx.strokeStyle = "rgba(255,255,255,.8)"; cx.lineWidth = 1.5; cx.strokeRect(0, 0, 10, 56); cx.restore();
  }
  for (const [x, y] of ab.trail.filter((_, i) => i % 4 === 0)) { cx.fillStyle = "rgba(255,255,255,.55)"; cx.beginPath(); cx.arc(x, y, 3, 0, 7); cx.fill() }
  const sk = AK.skin("jogos/enzola.webp"), bi = sk.img, mi = abImg("mask"), px = cx.canvas.width / W;
  for (const b of ab.bodies) {
    if (b.c) { const s = b.r * 2.3; cx.save(); cx.translate(b.x, b.y); cx.beginPath(); cx.ellipse(0, 0, b.r + 3, b.r + 1, 0, 0, 7); cx.fillStyle = "#6cc04a"; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = "#2f7a1f"; cx.stroke();
      if (mi.complete && mi.naturalWidth) cx.drawImage(mi, -s * .56, -s * .46, s * 1.12, s * .92); else { cx.fillStyle = "#e8b896"; cx.beginPath(); cx.arc(0, 0, b.r - 2, 0, 7); cx.fill() }
      if (b.hp < 14) { cx.strokeStyle = "#400"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-6, -12); cx.lineTo(0, -4); cx.lineTo(7, -10); cx.stroke() } cx.restore(); continue }
    const M = AB_MAT[b.k], dmg = 1 - Math.max(0, b.hp) / M.hp;
    cx.fillStyle = M.c; cx.beginPath(); cx.roundRect ? cx.roundRect(b.x - b.w / 2 + 1, b.y - b.h / 2 + 1, b.w - 2, b.h - 2, 4) : cx.rect(b.x - b.w / 2 + 1, b.y - b.h / 2 + 1, b.w - 2, b.h - 2); cx.fill(); cx.strokeStyle = M.c2; cx.lineWidth = 2; cx.stroke(); cx.fillStyle = "rgba(255,255,255,.28)"; cx.fillRect(b.x - b.w / 2 + 4, b.y - b.h / 2 + 3, b.w - 8, Math.min(4, b.h / 4)); cx.fillStyle = "rgba(0,0,0,.14)"; cx.fillRect(b.x - b.w / 2 + 3, b.y + b.h / 2 - 3 - Math.min(4, b.h / 4), b.w - 6, Math.min(4, b.h / 4));
    if (b.k === "wood") { cx.beginPath(); const long = b.w > b.h; for (let k = 1; k < 3; k++) { if (long) { cx.moveTo(b.x - b.w / 2 + 3, b.y - b.h / 2 + k * b.h / 3); cx.lineTo(b.x + b.w / 2 - 3, b.y - b.h / 2 + k * b.h / 3) } else { cx.moveTo(b.x - b.w / 2 + k * b.w / 3, b.y - b.h / 2 + 3); cx.lineTo(b.x - b.w / 2 + k * b.w / 3, b.y + b.h / 2 - 3) } } cx.globalAlpha = .35; cx.stroke(); cx.globalAlpha = 1 }
    if (dmg > .45) { cx.strokeStyle = "rgba(0,0,0,.5)"; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(b.x - b.w / 3, b.y - b.h / 3); cx.lineTo(b.x, b.y); cx.lineTo(b.x + b.w / 4, b.y + b.h / 3); cx.stroke() }
  }
  if (bd) {
    // sombra no chão (mais forte quanto mais perto) — o Enzola "pertence" ao cenário
    const hgt = Math.max(0, gy - bd.y - bd.r), sa = Math.max(0, .32 - hgt / 900); if (sa > .01) { cx.fillStyle = `rgba(0,0,0,${sa})`; cx.beginPath(); cx.ellipse(bd.x, gy + 2, bd.r * (1.25 - Math.min(.6, hgt / 500)), 4.5, 0, 0, 7); cx.fill() }
    cx.save(); cx.translate(bd.x, bd.y);
    // no voo: aponta para onde vai e estica com a velocidade; parado: respira de leve
    const sp = Math.hypot(bd.vx || 0, bd.vy || 0), st = bd.fly ? Math.min(.22, sp / 3000) : 0, br = bd.fly ? 0 : Math.sin(ab.t * 3.2) * .035;
    cx.rotate(bd.fly ? Math.atan2(bd.vy, bd.vx) * .55 + Math.sin(ab.t * 9) * .05 * Math.min(1, sp / 400) : (ab.drag ? Math.atan2(-(ab.pv || { dy: 0 }).dy, -(ab.pv || { dx: 1 }).dx) * .25 : 0));
    cx.scale(1 + st - br * .5, 1 - st * .7 + br);
    const bw = bd.r * 2.9, bh = bw * 1.17; cx.shadowColor = "rgba(0,0,0,.3)"; cx.shadowBlur = 6; cx.shadowOffsetY = 2;
    if (bi.complete && bi.naturalWidth) AK.por(cx, sk, 0, bh / 2, bw, px); else { cx.fillStyle = "#99f"; cx.beginPath(); cx.arc(0, 0, bd.r, 0, 7); cx.fill() }
    cx.restore() }
  // estilingue (parte da frente) + Enzolas esperando
  cx.strokeStyle = "#7a4e22"; cx.lineWidth = 8; cx.beginPath(); cx.moveTo(sx, sy + 40); cx.lineTo(sx + 14, sy - 6); cx.stroke();
  if (pos) { cx.strokeStyle = "#3a2410"; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(sx + 12, sy - 4); cx.lineTo(pos.x, pos.y); cx.stroke() }
  for (let i = 0; i < ab.birds; i++) { if (!(bi.complete && bi.naturalWidth)) break; const hop = Math.max(0, Math.sin(ab.t * 2.4 + i * 1.7)) ** 8 * 7; cx.fillStyle = "rgba(0,0,0,.22)"; cx.beginPath(); cx.ellipse(33 + i * 30, gy + 1, 12 - hop * .6, 3, 0, 0, 7); cx.fill(); AK.por(cx, sk, 33 + i * 30, gy - 3 - hop, 26, px) }
  for (const p of ab.parts) { cx.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.s, p.s) } cx.globalAlpha = 1;
  cx.textAlign = "center"; cx.font = "800 20px system-ui,sans-serif"; cx.lineJoin = "round"; cx.lineWidth = 5; cx.strokeStyle = "#123"; cx.fillStyle = "#ffd84a";
  for (const p of ab.pops) { cx.globalAlpha = Math.min(1, p.t * 2); cx.strokeText(p.txt, p.x, p.y); cx.fillText(p.txt, p.x, p.y) } cx.globalAlpha = 1;
  if (ab.state === "aim" && ab.tip && ab.lv === 0 && !ab.drag) { cx.fillStyle = "#fff"; cx.font = "800 18px system-ui,sans-serif"; cx.strokeText("Arraste o Enzola para trás e solte!", 330, 120); cx.fillText("Arraste o Enzola para trás e solte!", 330, 120) }
}
function abLoop() {
  if (abRaf) return;
  const f = now => {
    const cv = $("#ab-cv"); if (!cv || !ab || ab.view === "menu") { abRaf = 0; return }
    abRaf = requestAnimationFrame(f);
    // física em passos fixos de 1/120 s: o lançamento e as colisões saem iguais em telas de 60 e 120 Hz
    const dt = Math.min(.1, ((now - (ab.last || now)) / 1000) || 0); ab.last = now; ab.acc = (ab.acc || 0) + dt;
    let n = 0; while (ab.acc >= 1 / 120 && n++ < 12) { abStep(1 / 120); ab.acc -= 1 / 120 } if (n >= 12) ab.acc = 0;
    abDraw(cv.getContext("2d"));
  };
  abRaf = requestAnimationFrame(f);
}
/* ---------- controles ---------- */
const abRot = () => document.body.dataset.arGame === "angry" && matchMedia("(orientation:portrait) and (max-width:820px)").matches;
function abPt(e) { const cv = $("#ab-cv"), r = cv.getBoundingClientRect();
  if (abRot()) { const Wd = r.height, Hd = r.width, u = e.clientY - (r.top + r.height / 2), v = -(e.clientX - (r.left + r.width / 2)); return { x: (u + Wd / 2) * AB.W / Wd, y: (v + Hd / 2) * AB.H / Hd } }
  return { x: (e.clientX - r.left) * AB.W / r.width, y: (e.clientY - r.top) * AB.H / r.height } }
/* mira: encoste em QUALQUER ponto da tela e arraste para trás (como no Angry Birds). Perto do Enzola, ele segue o dedo;
   longe dele, vale o arrasto a partir de onde o dedo encostou. No celular a força máxima chega com ~110 px de dedo. */
function abGain() {
  const cv = $("#ab-cv"); if (!cv) return 1; const r = cv.getBoundingClientRect(), long = abRot() ? r.height : r.width;
  if (!long) return 1;
  const need = AB.maxPull * long / AB.W, target = Math.min(150, Math.max(105, long * .16));   // px de dedo: sem ganho × desejado
  return Math.max(1, need / target);
}
document.addEventListener("pointerdown", e => {
  const cv = $("#ab-cv"); if (!cv || !ab || ab.state !== "aim" || !ab.bird || !cv.contains(e.target) || e.button > 0) return;
  const p = abPt(e), near = Math.hypot(p.x - ab.bird.x, p.y - ab.bird.y) < 60;
  e.preventDefault(); ab.drag = true; ab.tip = false; ab.full = false;
  ab.anchor = near ? { x: AB.sx, y: AB.sy, g: 1 } : { x: p.x, y: p.y, g: abGain() };
  ab.pv = { dx: 0, dy: 0 };
  try { cv.setPointerCapture(e.pointerId) } catch { }
});
document.addEventListener("pointermove", e => {
  if (!ab || !ab.drag || !ab.bird || !ab.anchor) return; const p = abPt(e), A = ab.anchor;
  let dx = (p.x - A.x) * A.g, dy = (p.y - A.y) * A.g; const d = Math.hypot(dx, dy); if (d > AB.maxPull) { dx *= AB.maxPull / d; dy *= AB.maxPull / d }
  ab.pv = { dx, dy };
  const full = Math.hypot(dx, dy) >= AB.maxPull * .985; if (full && !ab.full && navigator.vibrate) try { navigator.vibrate(12) } catch { } ab.full = full;
  ab.bird.x = AB.sx + dx; ab.bird.y = Math.min(AB.gy - ab.bird.r, AB.sy + dy);   // o desenho para no chão; a força não
});
const abRelease = () => {
  if (!ab || !ab.drag || !ab.bird) return; ab.drag = false; const b = ab.bird, pv = ab.pv || { dx: 0, dy: 0 };
  if (Math.hypot(pv.dx, pv.dy) < 14) { b.x = AB.sx; b.y = AB.sy; ab.pv = null; return }
  b.vx = -pv.dx * AB.power; b.vy = -pv.dy * AB.power; b.fly = true; ab.state = "fly"; ab.wait = 0; ab.win = 0; ab.pv = null;
};
document.addEventListener("pointerup", abRelease); document.addEventListener("pointercancel", abRelease);
document.addEventListener("click", e => {
  const b = e.target.closest("[data-ab]"); if (!b || !$("#ab-root") || !$("#ab-root").contains(b)) return;
  const [a, v] = b.dataset.ab.split(":");
  if (a === "go") abStart(+v); else if (a === "menu") { cancelAnimationFrame(abRaf); abRaf = 0; ab = { view: "menu" }; abRender() }
});
