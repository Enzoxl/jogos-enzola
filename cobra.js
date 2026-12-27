/* Jogos Enzola — Cobra do Hipopótamo (Minigames)
   Três modos: Clássico (vale recorde, medalha e ranking), Sem paredes e Labirinto. Além da melancia aparecem frutas especiais:
   dourada (+3, some rápido), gelo (desacelera), pimenta (acelera e dobra os pontos) e estrela (atravessa pedras e o corpo).
   Missões, medalhas, desafio do dia e quadro final vêm do arcade-base.js. */
(function () {
  const N = 16, CHEIO = 8, NIV = [[3, 2], [8, 5], [15, 10], [25, 16], [40, 24], [60, 35], [90, 50]].map(([pts, coins]) => ({ pts, coins })), MODOS = [["classico", "Clássico"], ["livre", "Sem paredes"], ["labirinto", "Labirinto"]];
  const ESP = { ouro: ["Dourada", "#ffd84a", 7], gelo: ["Gelo", "#8fe3ff", 9], pimenta: ["Pimenta", "#ff6b4a", 9], estrela: ["Estrela", "#d9b3ff", 9] }, DUR = 8;
  const LAB = ["................", "................", "..###......###..", "..#..........#..", "..#..........#..", "................", "......#..#......", "................", "................", "......#..#......", "................", "..#..........#..", "..#..........#..", "..###......###..", "................", "................"];
  const V = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  let sn = null, stopLoop = null, rnd = Math.random, modo = "classico", pele = null;
  const nivel = p => NIV.reduce((l, x, i) => p >= x.pts ? i + 1 : l, 0), best = () => Math.max(hubBest("snake") || 0, (lg && lg.snake && lg.snake.best) || 0);
  const setas = () => lsGet("sn-setas") !== false;
  function novo() {
    AK.start("snake"); rnd = AK.rnd(); if (AK.dia) modo = "classico"; const y = 8, body = [{ x: 7, y }, { x: 6, y }];
    sn = { body, prev: body.map(b => ({ ...b })), dir: { x: 1, y: 0 }, q: [], score: 0, st: "ready", acc: 0, gt: 0, fruit: null, sp: null, prox: 4 + Math.floor(rnd() * 3), parts: [], ang: 0, shake: 0, pops: [], lv: 0, rocks: [], ef: {}, tipos: {}, gelou: false, folga: false, res: null, seq: 0, arde: 0 };
    if (modo === "labirinto") LAB.forEach((l, yy) => [...l].forEach((c, x) => { if (c === "#") sn.rocks.push({ x, y: yy, m: 1 }) }));
    fruta();
  }
  const livre = (x, y) => !sn.body.some(b => b.x === x && b.y === y) && !sn.rocks.some(r => r.x === x && r.y === y) && !(sn.fruit && sn.fruit.x === x && sn.fruit.y === y) && !(sn.sp && sn.sp.x === x && sn.sp.y === y);
  function casa() { const c = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (livre(x, y)) c.push({ x, y }); const r = rnd(); return c.length ? c[Math.floor(r * c.length)] : null }
  function pedras(n) { const h = sn.body[0]; for (let i = 0, t = 0; i < n && t < 200; t++) { const x = Math.floor(rnd() * N), y = Math.floor(rnd() * N); if (!livre(x, y) || Math.abs(x - h.x) + Math.abs(y - h.y) < 6) continue; sn.rocks.push({ x, y }); i++ } }
  function fruta() { sn.fruit = null; const c = casa(); if (c) sn.fruit = { ...c, born: sn.gt } }
  function especial() { const r = rnd(), k = r < .4 ? "ouro" : r < .6 ? "gelo" : r < .8 ? "pimenta" : "estrela", c = casa(); if (c) sn.sp = { ...c, k, born: sn.gt, ate: sn.gt + ESP[k][2] } }
  const passo = () => Math.max(100, 235 - sn.score * 2.6) * (sn.ef.gelo > 0 ? 1.5 : 1) * (sn.ef.pimenta > 0 ? .72 : 1);
  function vira(d) {
    if (!sn || sn.st === "over") return; if (sn.st === "ready") { sn.st = "play"; ui() } else if (sn.st === "pause") pausa(false);
    const l = sn.q.length ? sn.q[sn.q.length - 1] : sn.dir; if ((d.x === -l.x && d.y === -l.y) || (d.x === l.x && d.y === l.y)) return; if (sn.q.length < 2) sn.q.push(d);
  }
  function tick() {
    if (sn.q.length) sn.dir = sn.q.shift(); const h = sn.body[0]; let nx = h.x + sn.dir.x, ny = h.y + sn.dir.y; const fora = nx < 0 || ny < 0 || nx >= N || ny >= N;
    if (modo === "livre") { nx = (nx + N) % N; ny = (ny + N) % N } const nh = { x: nx, y: ny };
    const e1 = sn.fruit && nx === sn.fruit.x && ny === sn.fruit.y, e2 = sn.sp && nx === sn.sp.x && ny === sn.sp.y, eat = e1 || e2, tail = sn.body.length - (eat ? 0 : 1);
    const parede = fora && modo !== "livre", corpo = sn.body.slice(0, tail).some(b => b.x === nx && b.y === ny), pedra = sn.rocks.some(r => r.x === nx && r.y === ny);
    if (parede || ((corpo || pedra) && !(sn.ef.estrela > 0))) {
      if (!sn.folga) { sn.folga = true; sn.prev = sn.body.map(b => ({ ...b })); return }   // um instante de tolerância: dá para virar em cima da hora
      return morre();
    }
    sn.folga = false; if (corpo || pedra) { AK.add("atrav"); AK.snd("raspao") }
    sn.prev = sn.body.map(b => ({ ...b })); sn.body.unshift(nh); if (!eat) sn.body.pop(); else sn.prev.push({ ...sn.prev[sn.prev.length - 1] }); sn.prev.unshift({ ...h }); sn.prev.length = sn.body.length;
    if (!eat) return; const k = e2 ? sn.sp.k : "melancia", base = k === "ouro" ? 3 : 1, add = base * (sn.ef.pimenta > 0 ? 2 : 1); sn.score += add; AK.add("fr"); AK.max("corpo", sn.body.length);
    if (sn.ef.pimenta > 0) AK.add("ardendo");
    const cor = e2 ? ESP[k][1] : "#ff5c7a"; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, v = .5 + Math.random() * 1.8; sn.parts.push({ x: nx + .5, y: ny + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: i % 3 ? cor : "#fff" }) }
    sn.pops.push({ x: nx + .5, y: ny, t: 1, txt: "+" + add, c: e2 ? cor : "#fff" }); sn.seq = sn.gt - (sn.ult || -9) < 3 ? sn.seq + 1 : 0; sn.ult = sn.gt; AK.vib(8);
    if (e2) {
      sn.sp = null; sn.tipos[k] = 1; AK.add(k); AK.max("tipos", ["gelo", "pimenta", "estrela"].filter(t => sn.tipos[t]).length);
      if (k !== "ouro") { sn.ef[k] = DUR; if (k === "gelo") { sn.gelou = true; sn.ef.pimenta = 0 } if (k === "pimenta") sn.ef.gelo = 0; sn.pops.push({ x: N / 2, y: 3.4, t: 1.5, txt: { gelo: "Mais devagar", pimenta: "Pontos em dobro!", estrela: "Atravesse tudo!" }[k], c: cor, big: 1 }) } AK.snd(k === "gelo" ? "gelo" : k === "ouro" ? "ouro" : "poder");
    } else { AK.snd("fruta", sn.seq); fruta(); if (!sn.sp && --sn.prox <= 0) { sn.prox = 4 + Math.floor(rnd() * 3); especial() } }
    const lv = nivel(sn.score); if (lv > sn.lv) { sn.lv = lv; if (modo !== "labirinto") pedras(Math.min(3, lv + 1)); sn.pops.push({ x: N / 2, y: 2, t: 1.7, txt: "Nível " + lv, c: "#ffd84a", big: 1 }); AK.snd("mundo") }
    if (modo === "classico") { AK.max("nv", sn.lv); if (!sn.gelou) AK.max("nvseco", sn.lv) } if (modo === "labirinto") AK.max("lab", sn.score);
    placar(); if (!sn.fruit) morre(true);
  }
  function morre(venceu) {
    sn.st = "over"; sn.venceu = venceu; sn.shake = 1; if (modo === "livre") AK.max("livre", sn.score); if (!venceu) { AK.snd("bate"); AK.vib([30, 40, 30]) }
    const l = sn.lv, st = (() => { lg = lg || lgLoad(); return lg.snake = lg.snake || { best: 0, plays: 0 } })(); st.plays = (st.plays || 0) + 1; if (modo === "classico") st.best = Math.max(st.best || 0, sn.score); lgSave(true);
    sn.res = AK.end("snake", sn.score, { src: "snake", coins: l ? NIV[l - 1].coins : 0, grupo: true, rank: modo === "classico" }); const s = sn; setTimeout(() => { if (sn === s) ui() }, 650);
  }
  function placar() { for (const [i, v] of [["sn-score", sn.score], ["sn-lv", sn.lv], ["sn-best", modo === "classico" ? Math.max(best(), sn.score) : best()]]) { const e = $("#" + i); if (e) e.textContent = v } }
  function ui() {
    placar(); const o = $("#sn-ov"); if (!o) return; const on = sn.st === "ready" || sn.st === "pause" || (sn.st === "over" && sn.res); o.className = "ar-ov" + (on ? " on" : ""); if (!on) { o.innerHTML = ""; return }
    o.innerHTML = sn.st === "pause" ? `<div class="ak-over"><h3>Pausado</h3><div class="cg-menu-a"><button class="btn" data-sn="go">Continuar</button></div></div>`
      : sn.st === "over" ? AK.over(sn.res, { t: sn.venceu ? "Tabuleiro completo!" : "Fim de jogo", sub: `nível ${sn.lv}, corpo de ${sn.body.length}`, again: `data-sn="again"` })
        : `<div class="ak-over"><h3>${AK.dia ? "Desafio do dia" : "Cobra do Hipopótamo"}</h3>${AK.dia ? `<p class="ak-nx">As frutas e pedras são iguais para todo mundo hoje.</p>` : `<div class="sn-md" role="group" aria-label="Modo">${MODOS.map(([k, n]) => `<button class="chip" data-sn="modo:${k}" aria-pressed="${modo === k}">${n}</button>`).join("")}</div><p class="ak-nx">${{ classico: "Vale recorde, medalha e ranking.", livre: "Saiu de um lado, volta do outro.", labirinto: "Muros fixos no caminho desde o começo." }[modo]}</p>`}<button class="btn" data-sn="start">Jogar</button><p class="ak-nx">Deslize ou use as setas.</p></div>`;
  }
  function step(dt) {
    if (!sn) return; for (const p of sn.parts) { p.life -= dt * 1.9; p.x += p.vx * dt * 1.8; p.y += p.vy * dt * 1.8 } sn.parts = sn.parts.filter(p => p.life > 0); for (const p of sn.pops) p.t -= dt * 1.4; sn.pops = sn.pops.filter(p => p.t > 0); if (sn.shake > 0) sn.shake = Math.max(0, sn.shake - dt * 2.4);
    if (sn.st !== "play") return; sn.gt += dt; for (const k in sn.ef) if (sn.ef[k] > 0) sn.ef[k] -= dt; if (sn.sp && sn.gt > sn.sp.ate) sn.sp = null;
    sn.acc += dt * 1000; const p = passo(); if (sn.acc >= p) { sn.acc -= p; tick(); if (sn.st !== "play") sn.acc = 0 }
  }
  function pausa(on) { if (!sn) return; if (on && sn.st === "play") sn.st = "pause"; else if (!on && sn.st === "pause") sn.st = "play"; else return; ui() }
  /* ---------- arte ---------- */
  function sprite() {   // cabeça e pele saem da skin equipada
    const s = AK.skin("hipopotamo.webp"), im = s.img; if (!(im.complete && im.naturalWidth)) return pele && pele.id === s.id ? pele : null; if (pele && pele.id === s.id) return pele;
    const w = im.naturalWidth, h = im.naturalHeight, p = AK.POS[s.id], k = p ? w * p[2] / 480 : w / 480, ox = p ? p[0] * w : 0, chapeu = p ? Math.max(0, p[1] * w) : Math.max(0, h - 562 * k), hh = chapeu + 280 * k, cw = 350 * k, t = document.createElement("canvas"); t.width = 350; t.height = Math.round(hh / k); const x = t.getContext("2d");
    x.drawImage(im, ox + 130 * k, 0, cw, hh, 0, 0, 350, t.height); x.globalCompositeOperation = "destination-in"; const g = x.createLinearGradient(0, 0, 110, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.75, "#000"); x.fillStyle = g; x.fillRect(0, 0, 350, t.height);
    const g2 = x.createLinearGradient(0, t.height - 65, 0, t.height); g2.addColorStop(0, "#000"); g2.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g2; x.fillRect(0, 0, 350, t.height);
    const pt = document.createElement("canvas"); pt.width = pt.height = 220; pt.getContext("2d").drawImage(im, ox + 150 * k, chapeu + 300 * k, 170 * k, 170 * k, 0, 0, 220, 220); // cor do corpo: média da pele da foto, um pouco mais clara para aparecer no gramado
    let cor = [140, 134, 130]; try { const m = document.createElement("canvas"); m.width = m.height = 1; const q = m.getContext("2d"); q.drawImage(pt, 0, 0, 1, 1); const d = q.getImageData(0, 0, 1, 1).data; const f = Math.max(1, 150 / Math.max(d[0], d[1], d[2], 1)); cor = [d[0], d[1], d[2]].map(v => Math.min(235, Math.round(v * f))) } catch (e) { }
    return pele = { id: s.id, cab: t, tex: pt, topo: chapeu / k, cor: `rgb(${cor.join(",")})`, esc: `rgb(${cor.map(v => Math.round(v * .42)).join(",")})` };
  }
  let pat = null, patK = "";
  function couro(c, u) { const p = sprite(); if (!p) return "#7b8396"; const k = p.id + Math.round(u); if (patK !== k) { const t = document.createElement("canvas"); t.width = t.height = Math.max(8, Math.round(u * 2.2)); t.getContext("2d").drawImage(p.tex, 0, 0, t.width, t.height); pat = c.createPattern(t, "repeat"); patK = k } return pat }
  const tom = () => { const p = sprite(); return p ? [p.cor, p.esc] : ["#8d8a86", "#39403a"] };
  function item(c, k, cx, cy, r, t) {
    c.save(); c.translate(cx, cy); if (k !== "melancia") { const g = c.createRadialGradient(0, 0, r * .2, 0, 0, r * 1.7); g.addColorStop(0, ESP[k][1] + "88"); g.addColorStop(1, ESP[k][1] + "00"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.7, 0, 7); c.fill() }
    if (k === "melancia" || k === "ouro") { const o = k === "ouro"; c.rotate(-.25); for (const [q, f] of [[1.05, o ? "#c98a0c" : "#1f8a4c"], [.92, o ? "#fff2b8" : "#b9f5c6"], [.8, o ? "#ffd23f" : "#ff4f6d"]]) { c.fillStyle = f; c.beginPath(); c.arc(0, -r * .2, r * q, 0, Math.PI); c.closePath(); c.fill() } c.fillStyle = o ? "#a35a00" : "#2a1020"; for (const [a, b] of [[-.4, .05], [0, .2], [.4, .05]]) { c.beginPath(); c.ellipse(a * r, b * r, r * .07, r * .11, 0, 0, 7); c.fill() } }
    else if (k === "gelo") { c.rotate(t * .6); c.strokeStyle = "#e8fbff"; c.lineWidth = r * .17; c.lineCap = "round"; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * .9); c.moveTo(-r * .24, -r * .72); c.lineTo(0, -r * .5); c.lineTo(r * .24, -r * .72); c.stroke() } }
    else if (k === "pimenta") { c.rotate(.5); c.fillStyle = "#e52b20"; c.beginPath(); c.moveTo(-r * .4, -r * .55); c.quadraticCurveTo(r * .55, -r * .75, r * .42, 0); c.quadraticCurveTo(r * .3, r * .75, -r * .5, r * .95); c.quadraticCurveTo(-r * .05, r * .4, -r * .4, -r * .55); c.fill(); c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(r * .14, -r * .12, r * .07, r * .3, .15, 0, 7); c.fill(); c.strokeStyle = "#2f9e4f"; c.lineWidth = r * .17; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -r * .6); c.quadraticCurveTo(r * .05, -r * .95, r * .32, -r * .98); c.stroke() }
    else { c.rotate(Math.sin(t * 3) * .25); c.fillStyle = "#ffe27a"; c.strokeStyle = "#a26bff"; c.lineWidth = r * .12; c.lineJoin = "round"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q) } c.closePath(); c.fill(); c.stroke() }
    c.restore();
  }
  const TEMA = { classico: ["#8fcf5d", "#84c553"], livre: ["#5bbfd0", "#50b4c6"], labirinto: ["#d9b878", "#d0ae6c"] };
  function draw() {
    const cv = $("#sn-cv"); if (!cv || !sn) return; const c = cv.getContext("2d"), W = cv.width, u = W / N, now = sn.gt + (sn.st === "ready" ? performance.now() / 1000 : 0), T = TEMA[modo], k = sn.st === "play" ? Math.min(1, sn.acc / passo()) : 1;
    c.setTransform(1, 0, 0, 1, 0, 0); if (sn.shake > 0 && !mgReduce()) c.translate((Math.random() - .5) * u * .5 * sn.shake, (Math.random() - .5) * u * .5 * sn.shake);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = T[(x + y) % 2]; c.fillRect(x * u, y * u, u + 1, u + 1) }
    c.fillStyle = "rgba(255,255,255,.16)"; for (let i = 0; i < 26; i++) { const x = (i * 71 % 160) / 10 * u, y = (i * 47 % 160) / 10 * u; c.fillRect(x, y, u * .07, u * .2); c.fillRect(x + u * .13, y + u * .05, u * .07, u * .15) }
    for (const r of sn.rocks) {
      const x = r.x * u, y = r.y * u; c.globalAlpha = sn.ef.estrela > 0 ? .45 : 1; c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(x + u * .5, y + u * .88, u * .46, u * .13, 0, 0, 7); c.fill();
      if (r.m) { c.fillStyle = "#9a6b3a"; c.fillRect(x + 1, y + u * .02, u - 2, u * .9); c.fillStyle = "#b98550"; c.fillRect(x + 1, y + u * .02, u - 2, u * .3); c.strokeStyle = "#6b4423"; c.lineWidth = Math.max(1.5, u * .05); c.strokeRect(x + 1, y + u * .02, u - 2, u * .9) }
      else { const g = c.createLinearGradient(x, y, x + u, y + u); g.addColorStop(0, "#b7c0d1"); g.addColorStop(1, "#5f6a80"); c.fillStyle = g; c.beginPath(); c.moveTo(x + u * .12, y + u * .87); c.quadraticCurveTo(x, y + u * .4, x + u * .32, y + u * .16); c.quadraticCurveTo(x + u * .7, y, x + u * .92, y + u * .45); c.quadraticCurveTo(x + u, y + u * .8, x + u * .86, y + u * .87); c.closePath(); c.fill(); c.strokeStyle = "#465066"; c.lineWidth = Math.max(1.5, u * .05); c.stroke() } c.globalAlpha = 1;
    }
    for (const [f, tipo] of [[sn.fruit, "melancia"], [sn.sp, sn.sp && sn.sp.k]]) if (f) {
      const t = sn.st === "ready" ? now : sn.gt - f.born, cx = (f.x + .5) * u, cy = (f.y + .5) * u, z = sn.st === "ready" ? 1 : Math.min(1, t * 6 + .05); if (f.ate && f.ate - sn.gt < 2.2 && Math.sin(sn.gt * 16) > .3) continue;
      item(c, tipo, cx, cy, u * .48 * z * (1 + Math.sin(t * 5) * .06), t); if (f.ate) { c.strokeStyle = "rgba(20,30,60,.65)"; c.lineWidth = u * .1; c.beginPath(); c.arc(cx, cy, u * .68, -1.57, -1.57 + 6.283 * Math.max(0, (f.ate - sn.gt) / ESP[f.k][2])); c.stroke() }
    }
    corpo(c, u, k);
    for (const p of sn.parts) { c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.c; c.beginPath(); c.arc(p.x * u, p.y * u, u * .11 * p.life + 1, 0, 7); c.fill() }
    c.lineJoin = "round"; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = "rgba(16,24,50,.8)"; for (const p of sn.pops) { c.globalAlpha = Math.min(1, p.t * 1.6); c.font = `800 ${u * (p.big ? .95 : .72)}px "Chakra Petch",sans-serif`; c.lineWidth = u * .16; const y = (p.y - (1 - p.t) * 1.2) * u; c.strokeText(p.txt, p.x * u, y); c.fillStyle = p.c; c.fillText(p.txt, p.x * u, y) } c.globalAlpha = 1;
    let y = u * .5; for (const e of ["gelo", "pimenta", "estrela"]) if (sn.ef[e] > 0) { c.fillStyle = "rgba(14,22,50,.7)"; const w = u * 4.6; c.beginPath(); c.roundRect ? c.roundRect(u * .4, y, w, u * .74, u * .37) : c.rect(u * .4, y, w, u * .74); c.fill(); c.fillStyle = ESP[e][1]; c.beginPath(); c.roundRect ? c.roundRect(u * 1.35, y + u * .27, (w - u * 1.35) * sn.ef[e] / DUR, u * .2, u * .1) : c.rect(u * 1.35, y + u * .27, (w - u * 1.35) * sn.ef[e] / DUR, u * .2); c.fill(); item(c, e, u * .88, y + u * .37, u * .27, sn.gt); y += u * .9 }
  }
  function corpo(c, u, k) {
    const cruza = (a, b) => Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1, P = sn.body.map((b, i) => { let p = sn.prev[i] || b; if (cruza(p, b)) p = { x: b.x + (p.x === b.x ? 0 : p.x > b.x ? -1 : 1), y: b.y + (p.y === b.y ? 0 : p.y > b.y ? -1 : 1) }; return { x: (p.x + (b.x - p.x) * k + .5) * u, y: (p.y + (b.y - p.y) * k + .5) * u } });
    const L = P.length, z = 1 + Math.min(.18, Math.max(0, L - CHEIO) * .012), longe = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) > u * 1.9;
    c.save(); if (sn.ef.estrela > 0) c.globalAlpha = .72;
    if (L > 1) {
      const path = () => { c.beginPath(); c.moveTo(P[L - 1].x, P[L - 1].y); for (let i = L - 2; i >= 0; i--) longe(P[i], P[i + 1]) ? c.moveTo(P[i].x, P[i].y) : c.lineTo(P[i].x, P[i].y) };
      const dir = i => { const a = P[Math.max(0, i - 1)], b = P[Math.min(L - 1, i + 1)], dx = a.x - b.x, dy = a.y - b.y, m = Math.hypot(dx, dy) || 1; return { x: dx / m, y: dy / m } }, pl = couro(c, u), [cor, esc] = tom();
      const pata = (i, off, rx, ry) => { const d = dir(i), p = P[i]; for (const s of [-1, 1]) { c.save(); c.translate(p.x - d.y * s * u * off, p.y + d.x * s * u * off); c.rotate(Math.atan2(d.y, d.x)); c.fillStyle = cor; c.strokeStyle = esc; c.lineWidth = u * .06; c.beginPath(); c.ellipse(0, 0, u * rx, u * ry, 0, 0, 7); c.fill(); c.stroke(); c.restore() } };
      c.lineCap = c.lineJoin = "round"; if (L >= 4) pata(2, .5 * z, .3, .18); if (L >= 7) pata(L - 2, .48 * z, .3, .18);
      c.strokeStyle = "rgba(0,0,0,.22)"; c.lineWidth = u * .94 * z; c.save(); c.translate(0, u * .09); path(); c.stroke(); c.restore();
      c.strokeStyle = sn.ef.pimenta > 0 ? "#c2261a" : sn.ef.gelo > 0 ? "#2b9cc4" : sn.ef.estrela > 0 ? "#8b5cf6" : AK.completo("snake") ? "#e0a10b" : esc; c.lineWidth = u * .94 * z; path(); c.stroke(); c.strokeStyle = cor; c.lineWidth = u * .82 * z; path(); c.stroke(); { const a0 = c.globalAlpha; c.globalAlpha = a0 * .28; c.strokeStyle = pl; path(); c.stroke(); c.globalAlpha = a0 }
      c.strokeStyle = "rgba(255,255,255,.26)"; c.lineWidth = u * .22 * z; c.save(); c.translate(0, -u * .14); path(); c.stroke(); c.restore();
      if (L >= 6) { const t = P[L - 1], d = dir(L - 1); c.fillStyle = cor; c.strokeStyle = esc; c.lineWidth = u * .04; c.beginPath(); c.ellipse(t.x - d.x * u * .5, t.y - d.y * u * .5, u * .12, u * .09, Math.atan2(d.y, d.x), 0, 7); c.fill(); c.stroke() }
    }
    const h = P[0], d = sn.dir, alvo = Math.atan2(d.y, d.x); let f = alvo - sn.ang; while (f > Math.PI) f -= 6.283; while (f < -Math.PI) f += 6.283; sn.ang += f * .28;
    c.translate(h.x + d.x * u * .12, h.y + d.y * u * .12); c.rotate(sn.ang); if (Math.cos(sn.ang) < -.01) c.scale(1, -1); const s = sprite(), w = u * 2.15 * z;
    if (s) { const e = w / 350; c.drawImage(s.cab, -w * .5, -140 * e - s.topo * e, w, s.cab.height * e) } else { c.fillStyle = "#8a93a6"; c.beginPath(); c.arc(0, 0, u * .6, 0, 7); c.fill() }
    c.restore();
  }
  function fit() { const cv = $("#sn-cv"); if (!cv) return; const w = cv.parentElement.clientWidth || 360, d = Math.min(devicePixelRatio || 1, 2.5); cv.style.width = cv.style.height = w + "px"; cv.width = cv.height = Math.round(w * d) }
  const botSetas = () => `<button class="btn ghost sm" data-ak-x data-sn="setas">${setas() ? "Esconder setas" : "Mostrar setas"}</button>`;
  function mount(el) {
    novo();
    el.innerHTML = `<div class="ar-game sn">${mgHud("Cobra", [["Pontos", "sn-score", 0], ["Nível", "sn-lv", 0], ["Recorde", "sn-best", best()]], `<button class="iconbtn" data-sn="pause" aria-label="Pausar">⏸</button>`)}
      <div class="ar-stage"><canvas id="sn-cv" aria-label="Jogo da cobra do hipopótamo" role="img"></canvas><div class="ar-ov" id="sn-ov"></div></div>
      <div class="sn-pad" aria-label="Controles"${setas() ? "" : " hidden"}>${[["up", "Cima", "M12 5l7 9H5z"], ["left", "Esquerda", "M5 12l9-7v14z"], ["right", "Direita", "M19 12l-9 7V5z"], ["down", "Baixo", "M12 19l-7-9h14z"]].map(([k, n, p]) => `<button class="${k}" data-sn-dir="${k}" aria-label="${n}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${p}" fill="currentColor"/></svg></button>`).join("")}</div>${AK.strip("snake", botSetas())}</div>`;
    fit(); ui(); AK.carrega().then(() => { if (sn && $("#sn-best")) placar() }); if (stopLoop) stopLoop(); stopLoop = mgLoop($("#sn-cv"), step, draw);
    let sx = 0, sy = 0, id = null; const stg = el.querySelector(".ar-stage");
    stg.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; sx = e.clientX; sy = e.clientY; id = e.pointerId });
    stg.addEventListener("pointermove", e => { if (id !== e.pointerId || !sn || sn.st === "over") return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; vira(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? V.right : V.left) : (dy > 0 ? V.down : V.up)); sx = e.clientX; sy = e.clientY });
    for (const n of ["pointerup", "pointercancel"]) stg.addEventListener(n, () => { id = null });
    el.querySelector(".sn-pad").addEventListener("pointerdown", e => { const b = e.target.closest("[data-sn-dir]"); if (b) { e.preventDefault(); vira(V[b.dataset.snDir]) } });
  }
  const jogar = () => { sn.st = "play"; ui() };
  document.addEventListener("keydown", e => {
    if (!$("#sn-cv") || !sn || $("#modal").innerHTML || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "")) return;
    if (e.key === " " || e.key === "p" || e.key === "P") { e.preventDefault(); if (e.repeat) return; if (sn.st === "ready") jogar(); else if (sn.st === "over") { if (sn.res && $("#sn-ov.on")) { novo(); jogar() } } else pausa(sn.st === "play"); return }
    const d = KEYS[e.key]; if (d) { e.preventDefault(); vira(V[d]) }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && $("#sn-cv")) pausa(true) }); addEventListener("ak-pausa", () => { if ($("#sn-cv")) pausa(true) }); addEventListener("resize", fit);
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-sn]"); if (!b || !$("#sn-cv") || !sn) return; b.blur(); const [a, v] = b.dataset.sn.split(":");
    if (a === "start") jogar(); else if (a === "go") pausa(false); else if (a === "pause") pausa(sn.st === "play"); else if (a === "again") { novo(); jogar() } else if (a === "modo") { modo = v; novo(); ui() }
    else if (a === "setas") { lsSet("sn-setas", !setas()); $(".sn-pad").hidden = !setas(); b.textContent = setas() ? "Esconder setas" : "Mostrar setas" }
  });
  AR_EXT.snake = { mount, stop() { if (stopLoop) stopLoop(); stopLoop = null; AK.sair(); sn = null }, get dbg() { return sn } };
})();
