/* Jogos Enzola — Dança das Cadeiras (Minigames). A turma roda em volta das cadeiras; parou a música, toque numa cadeira livre.
   Tocar antes da hora faz tropeçar. Cada festa tem 7 rodadas; quem vence vai para a próxima, mais rápida e com truques. */
(function () {
  const W = 400, H = 620, CX = 200, CY = 372, TAU = Math.PI * 2, FESTAS = [["Aniversário", "story/festa.webp", "festa", 1], ["Balada", "story/balada.webp", "danca", 1], ["Piquenique", "story/campo.webp", "casorio", 1], ["Praia", "story/praia.webp", "praia", 1], ["Meia-noite", "story/quarto.webp", "misterio", .9]];
  const FALSO = ["Ainda não!", "Era pegadinha!", "Segura!"];
  let G = null, raiz = null, para = null, rnd = Math.random, esc = 1;
  const best = () => hubBest("cadeiras") || 0, festa = () => FESTAS[G.f % FESTAS.length], dif = () => Math.min(1, G.f * .22 + G.r * .045);
  const anel = (a, k = 1) => [CX + Math.cos(a) * 158 * k, CY + Math.sin(a) * 108 * k];
  function novo() { AK.start("cadeiras"); rnd = AK.rnd(); G = { st: "ready", f: 0, r: 0, pts: 0, t: 0, notas: [], pops: [], po: [], trem: 0, res: null, escuro: 0 }; monta() }
  function monta() { const L = TJ.mistura(TJ.TODOS, rnd).slice(0, 7); G.N = [{ eu: 1, id: "eu" }, ...L.map(id => ({ id }))]; G.N = TJ.mistura(G.N, rnd); G.N.forEach((q, i) => { q.a = i / 8 * TAU; q.fase = rnd() * 9; q.tonto = 0 }); G.r = 0; rodada() }
  function rodada() {
    G.N = G.N.filter(q => !q.fora); const n = G.N.length, c = n - 1; G.r++; G.C = Array.from({ length: c }, (_, i) => { const a = i / c * TAU - Math.PI / 2; return c === 1 ? { x: CX, y: CY + 12 } : { x: CX + Math.cos(a) * (c < 4 ? 46 : 86), y: CY + 12 + Math.sin(a) * (c < 4 ? 30 : 56) } });
    G.N.forEach((q, i) => { q.a = i / n * TAU + G.t; q.st = "anda"; q.cad = null; q.alvo = null; q.tonto = 0; q.pula = 0 }); G.dir = rnd() < .5 ? -1 : 1; G.vel = .75 + dif() * .8; G.fase = "intro"; G.ft = 1.5; G.dura = 3 + rnd() * (5.5 - dif() * 1.5); G.falsos = []; if (G.f > 0 || G.r > 2) { const q = rnd() < .5 + dif() * .4 ? 1 : 0; for (let i = 0; i < q + (rnd() < dif() * .5 ? 1 : 0); i++) G.falsos.push(1.2 + rnd() * (G.dura - 1.6)) } G.gira = G.f >= 2 && rnd() < .55; G.apaga = G.f % 5 === 4 || G.f >= 1 && rnd() < .22; G.escuro = 0; G.abafa = 0; ui()
  }
  const pop = (s, z = 40, c = "#ffe27a", t = 1.1, y = 190) => G.pops.push({ s, z, c, t, y }), poeira = (x, y, n, c) => { for (let i = 0; i < n; i++)G.po.push({ x, y, vx: (Math.random() - .5) * 190, vy: -Math.random() * 190, t: .6, c }) };
  const livre = () => G.C.filter(c => !c.d);
  function parou() {
    G.fase = "corre"; G.ft = 0; G.tp = G.t; TJ.cala(1); TJ.abafa(false); AK.vib(25); if (G.apaga) G.escuro = 1; pop("PAROU!", 58, "#fff", .8);
    for (const q of G.N) if (!q.eu) q.reag = Math.max(.2, .86 - dif() * .5 + (rnd() - .35) * .4);
  }
  function escolhe(q) { let m = null, d = 1e9; for (const c of livre()) { const z = Math.hypot(c.x - q.x, (c.y - q.y) * 1.3) * (q.eu ? 1 : .8 + rnd() * .5); if (z < d) { d = z; m = c } } q.alvo = m; if (m) q.st = "corre" }
  function toca(x, y) {
    if (!G) return; if (G.st === "ready") { G.st = "play"; TJ.abre(); TJ.prepara(["whoosh", "bate", "pop", "surpresa", "palmas", "ah", "tum", "j-vitoria", "j-falhou", "freio"]); ui(); return } if (G.st !== "play") return; const e = G.N.find(q => q.eu); if (!e || e.fora) return;
    if (G.fase === "danca") { if (e.tonto > 0) return; e.tonto = 1; e.queimou = 1; TJ.fx("freio", .7, 1.2); AK.vib([20, 20]); pop("Tropeçou! A música não parou", 21, "#ffb3b3", 1.1, 232); poeira(e.x, e.y, 9, "#fff"); return }
    if (G.fase !== "corre" || e.st === "senta" || e.tonto > 0) return; let m = null, d = 62; for (const c of livre()) { const z = Math.hypot(c.x - x, c.y - 18 - y); if (z < d) { d = z; m = c } } if (!m) { escolhe(e); m = e.alvo } if (!m) return; e.alvo = m; e.st = "corre"; if (!e.toq) e.toq = G.t - G.tp;
  }
  function senta(q) { const c = q.alvo; c.d = q; q.cad = c; q.st = "senta"; q.x = c.x; q.y = c.y; q.pula = 1; TJ.fx("tum", .5, q.eu ? 1.1 : .9 + Math.random() * .4); poeira(c.x, c.y, 6, "#ffe9a8"); if (q.eu) { AK.vib(15); pop("Sentou!", 34, "#8ff0b0", .8, 230) } if (!livre().length) acaba() }
  function acaba() {
    G.fase = "mostra"; G.ft = 2; G.escuro = 0; const f = G.N.find(q => q.st !== "senta"); f.st = "fora"; f.fora = 1; f.ve = 0; if (f.eu) { TJ.fx("j-falhou", .7); AK.vib([30, 40, 60]); pop("Ficou em pé!", 46, "#ff9db0", 1.8); return perdeu() }
    const e = G.N.find(q => q.eu), b = Math.max(0, Math.round(10 - (G.t - G.tp) * 5)), p = G.r * 10 + b; G.pts += p; AK.add("rod"); AK.max("rodp", G.feitas = (G.feitas || 0) + 1); if (e.toq != null && e.toq < .6) AK.add("rapido"); if (!e.queimou) AK.max("limpa", G.limpa = (G.limpa || 0) + 1); else G.limpa = 0; e.queimou = 0; e.toq = null; pop(`+${p}`, 40, "#ffe27a", 1.2, 250); pop(`${TJ.nome(f.id)} saiu`, 23, "#fff", 1.7, 150); TJ.fx("ah", .5); ui();
  }
  function venceu() { G.pts += 50; AK.add("festa"); AK.max("festas", G.f + 1); TJ.fx("palmas", .9); TJ.fx("j-vitoria", .7); pop("Campeão da festa! +50", 32, "#ffe27a", 2.2, 200); G.fase = "festa"; G.ft = 2.8; if (typeof confetti === "function" && !mgReduce()) confetti(); ui() }
  function perdeu() { G.st = "over"; G.res = AK.end("cadeiras", G.pts, { src: "cadeiras", coins: Math.min(30, Math.floor(G.pts / 14)) }); const g = G; setTimeout(() => { if (G === g) ui() }, 1500) }
  function passo(dt) {
    if (!G || G.st === "pause" || G.st === "ready") return; G.t += dt; for (const p of G.pops) p.t -= dt; G.pops = G.pops.filter(p => p.t > 0); for (const p of G.po) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt } G.po = G.po.filter(p => p.t > 0); for (const q of G.N) { if (q.pula > 0) q.pula = Math.max(0, q.pula - dt * 3); if (q.st === "fora") q.ve += dt }
    for (const n of G.notas) { n.t += dt; n.y -= 46 * dt } G.notas = G.notas.filter(n => n.t < 1.8); if (G.st === "over") return; G.ft -= dt;
    if (G.fase === "intro") { if (G.ft <= 0) { G.fase = "danca"; G.ft = G.dura; G.ini = G.t; TJ.musica(festa()[2], festa()[3] * (1 + dif() * .22)) } }
    if (G.fase === "intro" || G.fase === "danca") {
      const on = G.fase === "danca"; if (on && Math.random() < dt * 3) G.notas.push({ x: 40 + Math.random() * 320, y: 300, t: 0, k: Math.random() < .5, c: ["#ff7ab8", "#7ae0ff", "#ffe27a", "#9df29a"][Math.random() * 4 | 0] });
      const el = G.t - (G.ini || 0); if (on && G.falsos.length && el > G.falsos[0]) { G.falsos.shift(); G.abafa = .55; TJ.abafa(true); pop(FALSO[Math.random() * 3 | 0], 24, "#bfe3ff", .8, 232) } if (G.abafa > 0) { G.abafa -= dt; if (G.abafa <= 0) TJ.abafa(false) }
      for (const q of G.N) { const v = on ? G.vel * G.dir * (G.abafa > 0 ? .25 : 1) : .0; if (q.tonto > 0) q.tonto -= dt; q.a += v * dt; const [x, y] = anel(q.a); q.x = x; q.y = y } if (G.gira && on) for (const c of G.C) { const dx = c.x - CX, dy = (c.y - CY - 12) * 1.53, s = .35 * dt * -G.dir, co = Math.cos(s), si = Math.sin(s); c.x = CX + dx * co - dy * si; c.y = CY + 12 + (dx * si + dy * co) / 1.53 }
      if (on && G.ft <= 0) parou()
    } else if (G.fase === "corre") {
      for (const q of G.N) { if (q.tonto > 0) q.tonto -= dt; if (!q.eu && q.st === "anda" && G.t - G.tp > q.reag) escolhe(q); if (q.st !== "corre") continue; if (q.alvo.d) { q.alvo = null; q.st = "anda"; if (q.eu) { pop("Ocupada! Toque em outra", 20, "#ffb3b3", .7, 232) } else q.reag = G.t - G.tp + .16 + rnd() * .22; continue } const dx = q.alvo.x - q.x, dy = q.alvo.y - q.y, d = Math.hypot(dx, dy), v = (q.eu ? 340 : 265 + dif() * 55) * dt; q.dx = dx; if (d <= v) { senta(q); if (G.fase !== "corre") break } else { q.x += dx / d * v; q.y += dy / d * v } }
    } else if (G.fase === "mostra" && G.ft <= 0) { const V = G.N.filter(q => !q.fora); if (V.length === 1) venceu(); else rodada() }
    else if (G.fase === "festa" && G.ft <= 0) { G.f++; monta(); pop(festa()[0], 40, "#fff", 1.6, 150) }
  }
  function nota(c, n) { c.save(); c.translate(n.x + Math.sin(n.t * 4) * 8, n.y); c.globalAlpha = Math.min(1, 1.8 - n.t); c.fillStyle = n.c; c.beginPath(); c.ellipse(-5, 10, 6.5, 5, -.3, 0, 7); c.fill(); c.fillRect(-.5, -14, 2.8, 25); if (n.k) { c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(4, -6, 12, -5); c.quadraticCurveTo(12, 1, 9, 5); c.quadraticCurveTo(9, -2, 0, -4); c.fill() } c.restore() }
  function desenha() {
    const cv = raiz && raiz.querySelector("canvas"); if (!cv || !G) return; const c = cv.getContext("2d"); c.setTransform(esc, 0, 0, esc, 0, 0); TJ.fundo(c, festa()[1], W, H, 1);
    c.fillStyle = "rgba(20,9,54,.28)"; c.beginPath(); c.ellipse(CX, CY + 8, 196, 142, 0, 0, 7); c.fill(); const g = c.createRadialGradient(CX, CY, 20, CX, CY, 190); g.addColorStop(0, "#ff86b4"); g.addColorStop(.62, "#d9356f"); g.addColorStop(1, "#8e1b55"); c.fillStyle = g; c.beginPath(); c.ellipse(CX, CY, 190, 136, 0, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = "#ffd76a"; c.beginPath(); c.ellipse(CX, CY, 183, 130, 0, 0, 7); c.stroke(); c.lineWidth = 2; c.strokeStyle = "rgba(255,255,255,.35)"; c.setLineDash([9, 11]); c.beginPath(); c.ellipse(CX, CY, 158, 108, 0, 0, 7); c.stroke(); c.setLineDash([]);
    const cad = mgImg("story/cadeira.webp"), vaz = G.fase === "corre", L = [...G.C.map(z => ({ y: z.y - 2, cad: z })), ...G.N.map(q => ({ y: q.cad ? q.cad.y + 1 : q.y, q }))].sort((a, b) => a.y - b.y);
    for (const o of L) if (o.cad) { const z = o.cad; c.fillStyle = "rgba(60,8,40,.4)"; c.beginPath(); c.ellipse(z.x, z.y + 3, 24, 7, 0, 0, 7); c.fill(); if (vaz && !z.d) { c.fillStyle = `rgba(255,226,122,${.35 + Math.sin(G.t * 12) * .2})`; c.beginPath(); c.ellipse(z.x, z.y + 2, 32, 12, 0, 0, 7); c.fill() } if (cad.naturalWidth) { c.save(); c.translate(z.x, z.y); if (z.x > CX) c.scale(-1, 1); c.drawImage(mgSprite(cad, 50 * esc), -24, -62, 50, 67); c.restore() } }
      else { const q = o.q, an = q.st === "anda" && G.fase === "danca" || q.st === "corre", bo = an ? Math.abs(Math.sin(G.t * (q.st === "corre" ? 20 : 9) + q.fase || 0)) * (q.st === "corre" ? 6 : 9) : 0; if (q.st === "fora") { const k = Math.min(1, q.ve / 1.6); TJ.pessoa(c, q, q.x + (q.x < CX ? -1 : 1) * k * 50, q.y + k * 20, 78, esc, { r: (q.x < CX ? -1 : 1) * k * 1.3, a: q.eu ? 1 : 1 - k * .9 }); continue }
        const s = q.cad, y = s ? q.y - 20 : q.y - bo, x = q.x; if (!s) { c.fillStyle = "rgba(60,8,40,.4)"; c.beginPath(); c.ellipse(x, q.y + 2, 25 - bo * .6, 7, 0, 0, 7); c.fill() } TJ.pessoa(c, q, x, y, q.eu ? 80 : 76, esc, { r: q.tonto > 0 ? Math.sin(G.t * 26) * .24 : an ? Math.sin(G.t * 9 + (q.fase || 0)) * .09 : 0, sy: 1 - q.pula * .2, sx: 1 + q.pula * .16 });
        if (q.tonto > 0) for (let i = 0; i < 3; i++) { const a = G.t * 7 + i * 2.1; c.fillStyle = "#ffe27a"; c.beginPath(); c.arc(x + Math.cos(a) * 24, y - 84 + Math.sin(a) * 7, 4, 0, 7); c.fill() }
      }
    for (const n of G.notas) nota(c, n); for (const p of G.po) { c.globalAlpha = Math.max(0, p.t * 1.6); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, 3, 0, 7); c.fill() } c.globalAlpha = 1;
    const e = G.N.find(q => q.eu);
    if (G.escuro && e) { const d = c.createRadialGradient(CX, CY, 30, CX, CY, 210); d.addColorStop(0, "rgba(8,4,30,.5)"); d.addColorStop(1, "rgba(8,4,30,.93)"); c.fillStyle = d; c.fillRect(0, 0, W, H) }
    if (e && e.st !== "fora") { const y = (e.cad ? e.y - 20 : e.y) - 96 + Math.sin(G.t * 6) * 3; c.fillStyle = "#ffe27a"; c.strokeStyle = "rgba(20,11,60,.85)"; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath(); c.moveTo(e.x - 11, y - 9); c.lineTo(e.x + 11, y - 9); c.lineTo(e.x, y + 6); c.closePath(); c.stroke(); c.fill(); if (G.r < 3 && !G.f || G.st === "ready") TJ.texto(c, "Você", e.x, y - 20, 15) }
    if (G.fase === "intro" && G.st === "play") { TJ.texto(c, G.C.length === 1 ? "Final!" : `Rodada ${G.r}`, CX, 168, 44, "#fff"); TJ.texto(c, `${G.N.length} na roda, ${G.C.length} ${G.C.length === 1 ? "cadeira" : "cadeiras"}`, CX, 206, 20, "#ffe27a") }
    for (const p of G.pops) { c.globalAlpha = Math.min(1, p.t * 3); TJ.texto(c, p.s, CX, p.y - (1 - Math.min(1, p.t)) * 14, p.z, p.c) } c.globalAlpha = 1
  }
  function ui() { if (!raiz) return; const s = raiz.querySelector("#cd-s"), b = raiz.querySelector("#cd-b"), o = raiz.querySelector(".ar-ov"); if (s) s.textContent = G.pts; if (b) b.textContent = Math.max(best(), G.pts); if (!o) return; o.hidden = false; if (G.st === "ready") { o.className = "ar-ov mg-ov rdy"; o.innerHTML = `<div class="rn-start"><b>${AK.dia ? "Desafio do dia" : "Toque para começar"}</b><small>Espere a música parar e toque numa cadeira livre. Tocar antes da hora faz tropeçar.</small></div>` } else if (G.st === "pause") { o.className = "ar-ov mg-ov"; o.innerHTML = `<div class="ak-over"><h3>Pausado</h3><div class="cg-menu-a"><button class="btn" data-cd="go">Continuar</button></div></div>` } else if (G.st === "over" && G.res) { o.className = "ar-ov mg-ov"; o.innerHTML = AK.over(G.res, { t: "Ficou sem cadeira!", sub: `Festa ${G.f + 1}, rodada ${G.r}`, again: 'data-cd="again"' }) } else o.hidden = true }
  function pausa(on) { if (!G) return; if (on && G.st === "play") { G.st = "pause"; TJ.cala(1) } else if (!on && G.st === "pause") { G.st = "play"; if (G.fase === "danca") { G.ft = Math.max(G.ft, 1); TJ.musica(festa()[2], festa()[3]) } } else return; ui() }
  const fit = () => { const cv = raiz && raiz.querySelector("canvas"); if (cv) esc = TJ.cabe(cv, W, H) };
  function mount(el) {
    raiz = el; novo(); el.innerHTML = TJ.moldura("cadeiras", "Dança das Cadeiras", `<div class="ar-stage tj-st"><canvas role="img" aria-label="Dança das Cadeiras"></canvas><div class="ar-ov mg-ov"></div></div>${AK.strip("cadeiras")}`, `<button class="iconbtn" data-cd="pause" aria-label="Pausar">${ic("pause")}</button>`, [["Pontos", "cd-s", 0], ["Recorde", "cd-b", best()]]);
    fit(); ui(); AK.carrega(); if (para) para(); const cv = el.querySelector("canvas"); para = mgLoop(cv, passo, desenha); el.querySelector(".tj-st").addEventListener("pointerdown", e => { if (e.target.closest("button")) return; e.preventDefault(); const r = cv.getBoundingClientRect(); toca((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H) })
  }
  addEventListener("resize", fit); document.addEventListener("keydown", e => { if (!raiz || !G || e.repeat || $("#modal").innerHTML || /INPUT|TEXTAREA|BUTTON/.test((e.target || {}).tagName || "")) return; if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (G.st === "over" && raiz.querySelector(".ak-over")) { novo(); G.st = "play"; ui() } else if (G.st === "pause") pausa(false); else { const q = G.N.find(z => z.eu); toca(q ? q.x : 0, -999) } } else if (/^p$/i.test(e.key)) pausa(G.st === "play") });
  document.addEventListener("visibilitychange", () => { if (document.hidden && raiz) pausa(true) }); addEventListener("ak-pausa", () => { if (raiz) pausa(true) });
  document.addEventListener("click", e => { const b = e.target.closest("[data-cd]"); if (!b || !raiz) return; b.blur(); const a = b.dataset.cd; if (a === "again") { novo(); G.st = "play"; ui() } else pausa(a === "pause" && G.st === "play") });
  AR_EXT.cadeiras = { mount, stop() { if (para) para(); para = null; TJ.fecha(); G = null; raiz = null }, get dbg() { return { G, toca, passo } } };
})();
