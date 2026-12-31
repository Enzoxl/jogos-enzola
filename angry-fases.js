/* Jogos Enzola — Enzola Furioso: fases e simulação (sem tela). Física: matter.min.js (Matter.js 0.20, licença MIT).
   Medidas: chão em y = 0, para cima é negativo. As fases usam a altura positiva (0 = chão).
   Peça: [material, x, altura da base, largura, altura]. m madeira · p pedra · v vidro · g gelo · x TNT · f ferro (não se mexe).
   Também: ["e", x, base, tipo] inimigo (n comum · c capacete · a balão · k chefão), ["mola", x, base, inclinação], ["portal", x1, y1, x2, y2]. */
const FUR = (() => {
  const SL = { x: 150, y: -112, max: 112, k: .172 }, DT = 1000 / 120, FIMX = 1240;
  const MAT = { m: { hp: 25, d: .0011, at: .6 }, p: { hp: 88, d: .0024, at: .7 }, v: { hp: 9, d: .0009, at: .4 }, g: { hp: 17, d: .0009, at: .03 }, x: { hp: 6, d: .001, at: .6 }, f: { hp: 1e9, d: 1, at: .7 } };
  const PASS = { c: { n: "Enzola", r: 18, d: .0034, dica: "Toque durante o voo: ele dá um grito que empurra tudo em volta." }, v: { n: "Veloz", r: 16, d: .0034, dica: "Toque durante o voo: ele dispara para a frente." }, t: { n: "Trio", r: 15, d: .0034, dica: "Toque durante o voo: vira três." }, b: { n: "Bomba", r: 20, d: .003, dica: "Toque durante o voo para explodir na hora. Sem toque, ele explode depois de bater." }, g: { n: "Gigante", r: 31, d: .0036, dica: "Pesado. Toque durante o voo: ele despenca com tudo." } };
  const INI = { n: { r: 19, hp: 8 }, c: { r: 20, hp: 26 }, a: { r: 18, hp: 7 }, k: { r: 40, hp: 165 } };
  /* ---------- montagem ---------- casa: dois pilares e um teto; e devolve a altura do andar de cima */
  const c = (x, y, m, w = 92, h = 58) => [[m, x - w / 2 + 9, y, 18, h], [m, x + w / 2 - 9, y, 18, h], [m, x, y + h, w + 16, 16]], e = (x, y, k = "n") => ["e", x, y, k], b = (m, x, y, w, h) => [m, x, y, w, h], F = (...L) => L.flatMap(i => Array.isArray(i[0]) ? i : [i]);
  const MUNDOS = [
    { n: "Pradaria", cor: "#6abf4b", g: 1 }, { n: "Deserto", cor: "#e0a13c", g: 1 }, { n: "Neve", cor: "#6fb7e6", g: 1 }, { n: "Vulcão", cor: "#e2553a", g: 1 }, { n: "Lua", cor: "#9a8cf0", g: .55 }];
  /* [nome, Enzolas, peças] */
  const FASES = [
    // ---- Pradaria: madeira e vidro, um Enzola novo de cada vez
    ["Primeiro voo", "ccc", F(c(640, 0, "m"), e(640, 0))],
    ["Dois andares", "ccc", F(c(640, 0, "m"), e(640, 0), c(640, 74, "v", 76, 46), e(640, 74))],
    ["Vizinhos", "ccccc", F(c(580, 0, "m"), e(580, 0), c(740, 0, "v"), e(740, 0), b("m", 660, 74, 250, 14), e(660, 88))],
    ["Rápido e rasteiro", "vvcv", F(b("m", 560, 0, 20, 90), b("m", 584, 0, 20, 90), c(680, 0, "m"), e(680, 0), c(800, 0, "m"), e(800, 0), e(680, 74))],
    ["A torre torta", "cvvc", F(c(660, 0, "m", 100), e(660, 0), c(660, 74, "m", 84), e(660, 74), c(660, 148, "v", 66, 44), e(660, 148))],
    ["Três de uma vez", "ttc", F(b("m", 560, 0, 70, 60), e(560, 60), b("m", 690, 0, 70, 90), e(690, 90), b("m", 820, 0, 70, 60), e(820, 60))],
    ["Quintal cercado", "tvccv", F(b("v", 540, 0, 16, 100), c(630, 0, "m"), e(630, 0), c(630, 74, "v", 80, 46), e(630, 74), b("v", 720, 0, 16, 100), c(810, 0, "m"), e(810, 0), e(810, 74))],
    ["Chefão da Pradaria", "cvtccg", F(b("m", 600, 0, 24, 110), b("m", 780, 0, 24, 110), b("m", 690, 110, 220, 18), e(690, 0, "k"), e(690, 128), c(890, 0, "m"), e(890, 0))],
    // ---- Deserto: pedra, TNT e a bomba
    ["Paiol", "ccb", F(b("x", 620, 0, 38, 38), c(700, 0, "p"), e(700, 0), c(820, 0, "m"), e(820, 0))],
    ["Muralha", "bbc", F(b("p", 570, 0, 26, 60), b("p", 570, 60, 26, 60), c(680, 0, "m"), e(680, 0), e(680, 74), c(800, 0, "m"), e(800, 0))],
    ["Pirâmide", "bcvt", F(b("p", 600, 0, 60, 40), b("p", 664, 0, 60, 40), b("p", 728, 0, 60, 40), b("p", 792, 0, 60, 40), b("m", 632, 40, 60, 40), b("m", 696, 40, 60, 40), b("m", 760, 40, 60, 40), e(664, 80), e(728, 80), e(560, 0), e(840, 0))],
    ["Oásis no alto", "vvtb", F(["f", 640, 120, 150, 18], c(640, 138, "m", 84, 48), e(640, 138), ["f", 840, 60, 150, 18], c(840, 78, "v", 84, 48), e(840, 78), e(740, 0))],
    ["Dominó", "cvccb", F(...[560, 610, 660, 710, 760].map(x => b("p", x, 0, 16, 112)), e(810, 0), c(900, 0, "m"), e(900, 0), e(900, 74))],
    ["Capacetes", "bgcc", F(c(620, 0, "m"), e(620, 0, "c"), c(760, 0, "p"), e(760, 0), e(760, 74, "c"))],
    ["Vila de barro", "gtbv", F(c(560, 0, "m"), e(560, 0), c(690, 0, "p", 100), e(690, 0), c(690, 74, "m", 86), e(690, 74), c(820, 0, "m"), e(820, 0), b("x", 625, 0, 34, 34), b("x", 755, 0, 34, 34))],
    ["Chefão do Deserto", "bgvtcb", F(["f", 740, 70, 190, 20], e(740, 90, "k"), b("p", 650, 90, 22, 90), b("m", 830, 90, 22, 90), b("m", 740, 180, 220, 16), e(620, 0), b("x", 740, 0, 40, 40), e(860, 0))],
    // ---- Neve: gelo escorregadio, balões e molas
    ["Escorrega", "ccvt", F(c(620, 0, "g"), e(620, 0), c(740, 0, "g"), e(740, 0), b("g", 680, 74, 220, 14), e(680, 88))],
    ["Balões", "tvc", F(e(600, 150, "a"), e(700, 210, "a"), e(800, 150, "a"), c(700, 0, "g"), e(700, 0))],
    ["Trampolim", "cvccb", F(["mola", 560, 0, 0], ["f", 700, 0, 24, 170], c(820, 0, "g"), e(820, 0), c(820, 74, "g", 78, 46), e(820, 74))],
    ["Iglu", "bgc", F(b("g", 610, 0, 44, 40), b("g", 790, 0, 44, 40), b("g", 624, 40, 44, 40), b("g", 776, 40, 44, 40), b("p", 700, 80, 210, 18), e(680, 0, "c"), e(724, 0), e(700, 98))],
    ["Torres de gelo", "gvtcb", F(...[580, 700, 820].flatMap((x, i) => [...c(x, 0, "g", 80, 62), ...c(x, 78, "g", 72, 46), e(x, i % 2 ? 78 : 0), e(x, 140)]))],
    ["Pacote flutuante", "vtcb", F(["p", 640, 170, 70, 26, 1], e(640, 0, "c"), ["p", 800, 170, 70, 26, 1], e(800, 0, "c"), e(720, 230, "a"))],
    ["Avalanche", "gbcv", F(["f", 640, 150, 130, 16], b("p", 610, 166, 40, 40), b("p", 655, 166, 40, 40), b("p", 632, 206, 40, 40), c(760, 0, "m"), e(760, 0), c(760, 74, "g"), e(760, 74), c(890, 0, "m"), e(890, 0, "c"))],
    ["Chefão da Neve", "gvbtcg", F(["mola", 520, 0, 0], b("g", 640, 0, 30, 60), b("g", 640, 60, 30, 60), e(740, 0, "k"), b("g", 840, 0, 30, 60), b("g", 840, 60, 30, 60), b("g", 740, 120, 240, 16), e(740, 136, "c"), e(640, 230, "a"), e(850, 230, "a"))],
    // ---- Vulcão: portais, muita pedra e TNT
    ["Porta mágica", "ccvvb", F(["portal", 480, 200, 760, 300], ["f", 620, 0, 24, 230], c(800, 0, "m"), e(800, 0), e(800, 74))],
    ["Barril de pólvora", "vbcb", F(c(640, 0, "p"), b("x", 640, 0, 36, 36), c(640, 74, "p", 86, 48), e(640, 74, "c"), c(780, 0, "p"), e(780, 0), b("x", 710, 0, 36, 36), c(910, 0, "p"), e(910, 0))],
    ["Fortaleza", "gbbv", F(b("p", 570, 0, 28, 74), b("p", 570, 74, 28, 60), c(680, 0, "p", 110, 62), e(680, 0, "c"), c(680, 78, "p", 90), e(680, 78), c(820, 0, "p", 110, 62), e(820, 0, "c"), e(820, 78))],
    ["Ponte de lava", "tgvcb", F(["f", 560, 0, 60, 120], ["f", 860, 0, 60, 120], b("m", 710, 120, 340, 16), e(640, 136), e(710, 136, "c"), e(780, 136), e(710, 0))],
    ["Dois portais", "vvbt", F(["portal", 470, 120, 700, 330], ["f", 590, 0, 24, 190], c(700, 0, "p"), e(700, 0, "c"), e(700, 74), b("x", 780, 0, 38, 38), c(870, 0, "p"), e(870, 0, "c"))],
    ["Corredor", "vgbc", F(["f", 740, 120, 330, 18], b("p", 600, 0, 22, 100), e(660, 0), b("p", 715, 0, 22, 100), e(770, 0, "c"), b("p", 825, 0, 22, 100), e(880, 0), e(700, 138, "c"), e(800, 138))],
    ["Erupção", "bgtvc", F(b("x", 620, 0, 36, 36), b("x", 660, 0, 36, 36), b("p", 640, 36, 100, 20), c(640, 56, "m"), e(640, 56, "c"), c(780, 0, "p"), e(780, 0, "c"), b("x", 780, 74, 36, 36), c(910, 0, "p"), e(910, 0, "c"), e(910, 74))],
    ["Chefão do Vulcão", "bgbtv", F(["f", 620, 0, 40, 90], b("p", 620, 90, 26, 70), e(750, 0, "k"), b("x", 690, 0, 32, 32), b("p", 860, 0, 26, 80), b("p", 860, 80, 26, 80), b("p", 750, 160, 260, 18), b("x", 750, 178, 36, 36), e(690, 178, "c"), e(810, 178, "c"))],
    // ---- Lua: gravidade baixa, tudo voa mais longe
    ["Pequeno passo", "ccc", F(c(760, 0, "m"), e(760, 0), c(900, 0, "v"), e(900, 0), e(760, 74))],
    ["Órbita", "tvcv", F(e(640, 260, "a"), e(760, 340, "a"), e(880, 260, "a"), c(760, 0, "g"), e(760, 0, "c"))],
    ["Estação espacial", "vbgc", F(["f", 700, 150, 170, 18], c(700, 168, "v", 90, 50), e(700, 168), ["f", 920, 230, 150, 18], c(920, 248, "g", 86, 48), e(920, 248), c(820, 0, "p"), e(820, 0, "c"))],
    ["Cratera", "gbtvb", F(["f", 620, 0, 50, 130], ["f", 940, 0, 50, 130], e(700, 0, "c"), e(780, 0), e(860, 0, "c"), b("g", 780, 130, 380, 16), e(780, 146))],
    ["Buraco de minhoca", "vvtbg", F(["portal", 520, 260, 860, 90], ["f", 700, 0, 26, 330], ["f", 1000, 0, 26, 220], e(800, 0, "c"), e(860, 0), c(930, 0, "g"), e(930, 74))],
    ["Chuva de meteoros", "gbvtb", F(["p", 640, 300, 50, 50, 1], ["p", 760, 340, 50, 50, 1], ["p", 880, 300, 50, 50, 1], c(640, 0, "p"), e(640, 0, "c"), c(760, 0, "p"), e(760, 0, "c"), c(880, 0, "p"), e(880, 0, "c"))],
    ["Base secreta", "bgvtb", F(b("p", 600, 0, 28, 80), b("p", 600, 80, 28, 80), c(710, 0, "p", 110, 62), e(710, 0, "c"), c(710, 78, "p", 96), e(710, 78, "c"), c(860, 0, "p", 110, 62), e(860, 0, "c"), b("x", 860, 78, 36, 36), e(960, 0, "c"), e(780, 280, "a"))],
    ["Rei das Máscaras", "gbvtbgb", F(["f", 780, 90, 260, 20], e(780, 110, "k"), b("p", 670, 110, 24, 100), b("p", 890, 110, 24, 100), b("p", 780, 210, 280, 18), e(720, 228, "c"), e(840, 228, "c"), c(620, 0, "m"), e(620, 0, "c"), c(950, 0, "p"), e(950, 0, "c"), b("x", 780, 0, 40, 40), e(660, 330, "a"), e(900, 330, "a"))],
  ].map(([n, p, L]) => ({ n, p, L }));

  /* ---------- simulação ---------- ev(tipo, dados): avisa a tela (som, faísca, pontos) */
  function nova(n, ev = () => { }) {
    const M = Matter, { Bodies: B, Body, Composite: Co, Sleeping, Events } = M, f = FASES[n], gr = MUNDOS[Math.floor(n / 8)].g, E = M.Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 }); E.gravity.y = gr;
    const V_ = b => Body.getVelocity(b); const w = { n, f, E, gr, st: "mira", fila: f.p.split(""), tot: f.p.length, ps: [], pts: 0, t: 0, esp: 0, corpos: [], molas: [], portais: [], rastro: [], usou: false, golpes: 0 };
    const G = .001 * gr;   // aceleração por ms²
    Co.add(E.world, B.rectangle(600, 100, 4200, 200, { isStatic: true, friction: .9, k: "chao" }));
    const junta = (b, k, hp) => { b.k = k; b.hp = b.hp0 = hp; w.corpos.push(b); Co.add(E.world, b); return b };
    const bloco = (m, x, y, l, a, sobe) => { const q = MAT[m], b = B.rectangle(x, -y - a / 2, l, a, { density: q.d, friction: q.at, frictionStatic: q.at * 1.4, restitution: .04, isStatic: m === "f", slop: .04 }); b.w = l; b.h = a; junta(b, m, q.hp * (m === "x" || m === "f" ? 1 : Math.min(1.7, Math.max(.7, l * a / 1300)))); if (sobe) b.casa = { x: b.position.x, y: b.position.y }; if (m !== "f" && !sobe) Sleeping.set(b, true); return b };
    const inimigo = (x, y, k) => { const q = INI[k], b = B.circle(x, -y - q.r, q.r, { density: k === "k" ? .0022 : .0014, friction: .8, restitution: .1, frictionAir: .008 }); b.r = q.r; b.tipo = k; junta(b, "e", q.hp); if (k === "a") b.casa = { x, y: -y - q.r }; else Sleeping.set(b, true); return b };
    for (const i of f.L) { if (i[0] === "e") inimigo(i[1], i[2], i[3]); else if (i[0] === "mola") { const b = B.rectangle(i[1], -9, 84, 18, { isStatic: true, angle: i[3] }); b.k = "mola"; b.w = 84; b.h = 18; b.am = 0; w.molas.push(b); Co.add(E.world, b) } else if (i[0] === "portal") { const mk = (x, y) => { const b = B.circle(x, -y, 34, { isStatic: true, isSensor: true }); b.k = "portal"; Co.add(E.world, b); return b }, a = mk(i[1], i[2]), z = mk(i[3], i[4]); a.par = z; z.par = a; w.portais.push(a, z) } else bloco(...i) }
    const acorda = () => { for (const b of w.corpos) if (!b.isStatic) Sleeping.set(b, false) };
    const inim = () => w.corpos.filter(b => b.k === "e");
    function mata(b, pts) { if (b.morto) return; b.morto = true; Co.remove(E.world, b); w.corpos.splice(w.corpos.indexOf(b), 1); const p = pts ?? (b.k === "e" ? (b.tipo === "k" ? 25000 : b.tipo === "c" ? 7000 : 5000) : b.k === "x" ? 1000 : 500); w.pts += p; acorda(); ev("some", { b, p }); if (b.k === "x") explode(b.position.x, b.position.y, 128, 58, .062) }
    function fere(b, d, x, y) { if (b.morto || !b.hp || b.k === "f") return; if (d < .8) return; b.hp -= d; b.dor = .35; if (b.casa && d > 1) b.casa = null; if (b.hp <= 0) mata(b); else ev("bate", { b, d, x, y }) }
    function explode(x, y, R, dano, emp) { ev("explode", { x, y, R }); acorda(); for (const b of w.corpos.slice()) { if (b.isStatic || b.morto) continue; const dx = b.position.x - x, dy = b.position.y - y, d = Math.max(8, Math.hypot(dx, dy) - (b.r || Math.min(b.w, b.h) / 2)); if (d > R) continue; const q = 1 - d / R, L = Math.hypot(dx, dy) || 1; b.casa = null; Body.setVelocity(b, { x: V_(b).x + dx / L * q * emp * 210, y: V_(b).y + dy / L * q * emp * 210 - q * 2 }); fere(b, dano * (.35 + q * .65), b.position.x, b.position.y) } }
    Events.on(E, "collisionStart", e => {
      for (const p of e.pairs) {
        let a = p.bodyA, b = p.bodyB; if (a.morto || b.morto) continue; const po = a.k === "portal" ? a : b.k === "portal" ? b : null, mo = a.k === "mola" ? a : b.k === "mola" ? b : null;
        if (po) { const o = po === a ? b : a; if (!o.isStatic && w.t - (o.tp || -9) > .35) { o.tp = w.t; w.pend = w.pend || []; w.pend.push(() => { Body.setPosition(o, { x: po.par.position.x, y: po.par.position.y }); ev("portal", { a: po, b: po.par }) }) } continue }
        if (mo) { const o = mo === a ? b : a; if (!o.isStatic) { const v = Math.max(9, Math.hypot(V_(o).x, V_(o).y) * 1.08); w.pend = w.pend || []; w.pend.push(() => { const an = mo.angle; Body.setVelocity(o, { x: V_(o).x * .92 + Math.sin(an) * v * .5, y: -Math.max(10, v * .82) }); mo.am = 1; ev("mola", { b: mo }) }) } continue }
        const n = p.collision.normal, v = Math.abs((V_(a).x - V_(b).x) * n.x + (V_(a).y - V_(b).y) * n.y); if (v < 2.4) continue; const mu = a.isStatic ? b.mass : b.isStatic ? a.mass : a.mass * b.mass / (a.mass + b.mass), pa = a.k === "p1" || b.k === "p1", d = (v - 2.2) * Math.sqrt(mu) * (pa ? 2.7 : 1.25), c = p.collision.supports[0] || a.position;
        if (a.k === "p1" || b.k === "p1") { const o = a.k === "p1" ? a : b; if (!o.bateu) { o.bateu = w.t; ev("choque", { x: c.x, y: c.y, v }) } } const pz = pa && (a.k === "p1" ? a : b), al = pz === a ? b : a, vv = pz && { x: V_(pz).x, y: V_(pz).y }; for (const o of [a, b]) if (o.hp) fere(o, d, c.x, c.y); const passa = pz && al.morto && { m: .74, v: .93, g: .84, e: .8 }[al.k]; if (passa) { w.pend = w.pend || []; w.pend.push(() => { if (!pz.fora) Body.setVelocity(pz, { x: vv.x * passa, y: vv.y * passa }) }) }
      }
    });
    function passaro(k, x, y, v, r) { const q = PASS[k], b = B.circle(x, y, r || q.r, { density: q.d, friction: .6, restitution: .28, frictionAir: 0, sleepThreshold: 1e9 }); b.k = "p1"; b.tipo = k; b.r = r || q.r; b.nasc = w.t; Co.add(E.world, b); Body.setVelocity(b, v); w.ps.push(b); return b }
    w.lanca = (dx, dy) => { if (w.st !== "mira" || !w.fila.length) return false; const k = w.fila.shift(); w.atual = k; w.usou = false; w.rastro0 = w.rastro; w.rastro = []; w.st = "voa"; w.esp = 0; w.golpes = 0; w.ptsA = w.pts; passaro(k, SL.x + dx, SL.y + dy, { x: -dx * SL.k, y: -dy * SL.k }); ev("lanca", { k }); return true };
    w.poder = () => {
      if (w.st !== "voa" || w.usou || !w.ps.length) return false; const p = w.ps[0]; if (p.bateu && p.tipo !== "b") return false; w.usou = true; const v = V_(p), x = p.position.x, y = p.position.y; ev("poder", { k: p.tipo, x, y });
      if (p.tipo === "c") { explode(x, y, 118, 9, .03); Body.setVelocity(p, v) } else if (p.tipo === "v") { const L = Math.hypot(v.x, v.y) || 1; Body.setVelocity(p, { x: v.x / L * Math.max(24, L * 1.7), y: v.y / L * Math.max(24, L * 1.7) }) }
      else if (p.tipo === "t") { for (const a of [-.2, .2]) { const c = Math.cos(a), s = Math.sin(a); passaro("t", x - s * 30 * Math.sign(v.x || 1), y + (a > 0 ? 24 : -24), { x: v.x * c - v.y * s, y: v.x * s + v.y * c }) } }
      else if (p.tipo === "b") tira(p, true); else Body.setVelocity(p, { x: v.x * .25, y: 24 }); return true;
    };
    function tira(p, bum) { if (p.fora) return; p.fora = true; Co.remove(E.world, p); w.ps.splice(w.ps.indexOf(p), 1); if (bum) explode(p.position.x, p.position.y, 150, 82, .075); else ev("puf", { x: p.position.x, y: p.position.y }) }
    w.passo = () => {
      const s = DT / 1000; if (w.st === "venceu" || w.st === "perdeu") { w.t += s; M.Engine.update(E, DT); return } w.t += s;
      for (const b of w.corpos) if (b.casa) { const a = b.position; Sleeping.set(b, false); b.force.y -= b.mass * G; Body.setVelocity(b, { x: V_(b).x * .94 + (b.casa.x - a.x) * .004, y: V_(b).y * .94 + (b.casa.y + Math.sin(w.t * 1.6 + b.casa.x) * 7 - a.y) * .004 }) }
      M.Engine.update(E, DT); if (w.pend) { const L = w.pend; w.pend = null; L.forEach(q => q()) } for (const m of w.molas) m.am = Math.max(0, m.am - s * 3); for (const b of w.corpos) if (b.dor > 0) b.dor -= s;
      for (const b of w.corpos.slice()) if (b.position.x < -200 || b.position.x > 1500 || b.position.y > 200) mata(b, b.k === "e" ? undefined : 0);
      for (const p of w.ps.slice()) { const v = Math.hypot(V_(p).x, V_(p).y); p.par_ = v < .5 && p.bateu ? (p.par_ || 0) + s : 0; if (p.tipo === "b" && p.bateu && w.t - p.bateu > .9) tira(p, true); else if (p.par_ > .8 || p.position.x > FIMX + 160 || p.position.x < -160 || w.t - p.nasc > 9 || p.bateu && w.t - p.bateu > 5) tira(p) }
      if (w.st === "voa") { const p = w.ps[0]; if (p && !p.bateu && Math.floor(w.t * 24) !== w.rk) { w.rk = Math.floor(w.t * 24); w.rastro.push([p.position.x, p.position.y]) } if (!w.ps.length) { w.st = "assenta"; w.esp = 0 } }
      if (!inim().length) { w.esp += s; if (w.esp > .9 || w.st !== "voa" && w.esp > .5) { w.sobra = w.fila.length; w.pts += w.sobra * 10000; w.est = w.sobra >= Math.max(1, Math.ceil(w.tot / 2) - (w.tot > 4 ? 1 : 0)) ? 3 : w.sobra >= 1 ? 2 : 1; w.st = "venceu"; ev("fim", { ok: true }) } return }
      if (w.st === "assenta") { w.esp += s; const mexe = w.corpos.some(b => !b.isStatic && !b.casa && !b.isSleeping && Math.hypot(V_(b).x, V_(b).y) > .8); if (!mexe && w.esp > .5 || w.esp > 4.5) { const k = inim().find(b => b.tipo === "k"); if (k && k.hp < k.hp0 * .6 && !k.chamou) { k.chamou = true; for (const d of [-90, 90]) inimigo(k.position.x + d, 420, "n"); ev("chama", { b: k }) } if (w.fila.length) { w.st = "mira"; ev("mira", {}) } else { w.st = "perdeu"; ev("fim", { ok: false }) } } }
    };
    w.inim = inim; return w;
  }
  /* caminho previsto (pontilhado) */
  function caminho(dx, dy, gr, n = 26) { const o = [], q = .001 * gr * DT * DT; let x = SL.x + dx, y = SL.y + dy, vx = -dx * SL.k * DT / (1000 / 60), vy = -dy * SL.k * DT / (1000 / 60); for (let i = 0; i < n * 5; i++) { vy += q; x += vx; y += vy; if (y > -4) break; if (i % 5 === 4) o.push([x, y]) } return o }
  return { SL, DT, MAT, PASS, INI, MUNDOS, FASES, nova, caminho };
})();
if (typeof module !== "undefined") module.exports = FUR;
