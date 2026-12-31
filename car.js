/* Jogos Enzola — Enzola Car (Minigames): subida de ladeiras com o carro personalizado na Garagem do Bichinho.
   Seis pistas (piso, gravidade e relevo próprios), dois modos (distância e contra o tempo, com ou sem fantasma) e manobras que valem pontos.
   Física própria com passo fixo de 240 Hz. Recorde principal ("car"): distância na Savana; as outras pistas usam "car-<pista>".
   Fantasmas: o seu fica no aparelho e na conta; o dos amigos vem da tabela car_fantasmas (arcade-4.sql). */
(function () {
  const S = .72, G0 = 720, DT_HZ = 240, META = 500;
  let H = 400, R = null, stopLoop = null, W = 640, keys = { gas: 0, brake: 0, nit: 0 }, imgs = null, kb = null, lastUi = 0, modo = "dist", fant = "eu", fants = {}, amigos = [], tela = "ini";
  /* id, nome, metros somados para abrir, gravidade, aderência, relevo, dica, cores [céu, céu, grama, terra], extras */
  const PISTAS = [
    { id: "savana", n: "Savana", ab: 0, g: 1, gr: 1, am: 1, rp: 1, d: "Ladeiras largas. Boa para começar.", c: ["#7fd0ff", "#e8f7ff", "#5cb85c", "#8b5a2b"], s: 0, ex: ["vaca", "ponte"] },
    { id: "neve", n: "Neve", ab: 150, g: 1, gr: .56, am: 1.2, rp: 1.05, d: "Escorrega. Acelere aos poucos.", c: ["#8fb7ff", "#f0f6ff", "#f2f8ff", "#9bb0c8"], s: 3100, ex: ["caixa", "gelo"] },
    { id: "deserto", n: "Deserto", ab: 400, g: 1, gr: .86, am: 1.2, rp: 1.1, d: "Dunas altas e areia que segura o carro.", c: ["#ff9a6b", "#ffe0a8", "#e8b55f", "#a9713a"], s: 7300, ex: ["lama", "caixa"] },
    { id: "cidade", n: "Cidade", ab: 700, g: 1, gr: 1.1, am: .62, rp: 1.75, d: "Asfalto, rampas grandes e caixas no caminho.", c: ["#2a2f63", "#e58a7a", "#5b6785", "#343c55"], s: 11900, ex: ["caixa", "rampa", "ponte"] },
    { id: "vulcao", n: "Vulcão", ab: 1100, g: 1.05, gr: .95, am: 1.3, rp: 1.05, d: "Subidas íngremes e pontes sobre a lava.", c: ["#2a0d28", "#c4452c", "#6b4a45", "#2c1c1c"], s: 17700, ex: ["ponte", "lama", "ponte"] },
    { id: "lua", n: "Lua", ab: 1500, g: .42, gr: .9, am: 1.1, rp: 1.25, d: "Pouca gravidade: pulos enormes e mortais.", c: ["#070818", "#2c2358", "#b9b4d4", "#67628a"], s: 23900, ex: ["rampa", "caixa"] },
  ];
  let P0 = PISTAS[0]; const PI = id => PISTAS.find(p => p.id === id) || PISTAS[0], chave = p => p.id === "savana" ? "car" : "car-" + p.id, melhor = p => hubBest(chave(p)) || 0, soma = () => PISTAS.reduce((a, p) => a + melhor(p), 0), aberta = p => soma() >= p.ab || (AK.gs("car").c["p_" + p.id] || 0) > 0;
  const tempoDe = p => { const v = AK.gs("car").c["t_" + p.id]; return v ? (1e6 - v) / 100 : 0 }, fmtT = s => { const m = Math.floor(s / 60); return `${m}:${(s - m * 60).toFixed(2).padStart(5, "0")}` };
  const best = () => melhor(P0), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = n => Math.round(n).toLocaleString("pt-BR");

  /* ---------- terreno ---------- */
  const hash = n => { const s = Math.sin((n + P0.s) * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
  const sstep = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function ramps(x) {   // rampas de salto: sobem devagar e caem rápido; o morro em volta fica mais plano. devolve [altura, peso]
    if (x < 1500) return [0, 0];
    const gd = P0.rp, k = Math.floor((x - 1700) / 1500); let y = 0, w = 0;
    for (let i = Math.max(0, k - 1); i <= k + 1; i++) {
      const h = (30 + Math.min(i, 10) * 3 + hash(i + 9) * 12) * gd, len = 300 + h * 2, x0 = 1700 + i * 1500 + hash(i + 3) * 500;
      if (x >= x0 && x < x0 + len) y += h * Math.pow((x - x0) / len, 1.75);
      else if (x >= x0 + len && x < x0 + len + 46) y += h * (1 - sstep((x - x0 - len) / 46));
      w = Math.max(w, sstep((x - (x0 - 160)) / 160) * (1 - sstep((x - (x0 + len + 46)) / 160)));
    }
    return [y, w];
  }
  function base(x) {
    if (x < -400) x = -400; const m = P0.am, a0 = P0.s * .37;
    const A = (Math.min(1, Math.max(0, (x - 450) / 9000)) * 74 + Math.min(1, Math.max(0, (x - 9000) / 40000)) * 34 + (x > 450 ? Math.min(1, (x - 450) / 500) * 12 : 0)) * m;
    const f = .6 * Math.sin(x / 230 + a0) + .28 * Math.sin(x / 101 + 1 + a0) + .12 * Math.sin(x / 53 + 2 + a0), f0 = a0 ? .6 * Math.sin(a0) + .28 * Math.sin(1 + a0) + .12 * Math.sin(2 + a0) : 0, r = ramps(x);
    return -(A * (f - f0 * Math.max(0, 1 - x / 1200)) * (1 - .8 * r[1])) - r[0];
  }
  /* trechos especiais: um a cada 1.900 pontos, sempre no mesmo lugar da pista */
  const TR = 1900, trecho = i => { if (i < 1) return null; const t = P0.ex[Math.floor(hash(i * 3.3) * P0.ex.length)], x0 = i * TR + hash(i * 5.1) * 500; return { t, x0, x1: x0 + (t === "ponte" ? 420 + hash(i) * 160 : t === "lama" ? 300 + hash(i) * 160 : 260), i } }, emTr = x => { const i = Math.floor(x / TR), a = trecho(i); return a && x >= a.x0 && x <= a.x1 ? a : null };
  function H_(x) {
    const t = emTr(x); if (!t || t.t !== "ponte") return base(x); const u = (x - t.x0) / (t.x1 - t.x0), a = base(t.x0), b = base(t.x1); let y = a + (b - a) * u + Math.sin(u * Math.PI) * 16; if (R && R.x > t.x0 && R.x < t.x1) { const c = (R.x - t.x0) / (t.x1 - t.x0), z = u < c ? u / c : (1 - u) / (1 - c); y += z * 20 * Math.sin(c * Math.PI) } return y;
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
  function newState(c, p = P0) {
    P0 = p; const P = params(c), y0 = base(60) - P.rw - P.wheels[0].ly - 6; P.grip *= p.gr;
    return { P, st: "ready", x: 60, y: y0, vx: 0, vy: 0, a: 0, w: 0, fuel: P.tank, nit: 45, maxX: 60, coins: 0, wa: [0, 0], air: 0, still: 0, t: 0, items: [], seg: 0, tr: 0, parts: [], why: "", pops: [], cam: { x: 0, y: 0 }, sh: 0, ground: 0, giro: 0, chao: 0, xar: 0, emp: 0, pman: 0, mort: 0, arMax: 0, gh: [] };
  }

  /* ---------- um passo de física (molas nas rodas + tração) ---------- */
  function contact(S, pt, rr, drive, inp, acc) {
    const ca = Math.cos(S.a), sa = Math.sin(S.a), rx = pt.lx * ca - pt.ly * sa, ry = pt.lx * sa + pt.ly * ca, px = S.x + rx, py = S.y + ry;
    const ty = H_(px), m = slope(px), inv = 1 / Math.sqrt(1 + m * m), pen = (py + rr - ty) * inv;
    if (pen <= 0) return { pen, px, py };
    const P = S.P, nx = m * inv, ny = -inv, tx = inv, tyv = m * inv, tr = emTr(px), lama = tr && tr.t === "lama", gel = tr && tr.t === "gelo";
    const vpx = S.vx - S.w * ry, vpy = S.vy + S.w * rx, vn = vpx * nx + vpy * ny, vt = vpx * tx + vpy * tyv;
    let Fn = (drive ? P.k : P.k * 2.2) * Math.min(pen, 20) - (drive ? P.cd : P.cd * 1.6) * vn; if (Fn < 0) Fn = 0;
    let Ft = 0;
    if (drive) {
      let d = 0; const nit = inp.nit && S.nit > 0;
      if (inp.gas && S.fuel > 0) d = P.power * (nit ? 1 + P.boost : 1) * (1 - Math.pow(Math.max(0, Math.min(1, vt / (P.vmax * (nit ? 1.3 : 1)))), 2));
      else if (inp.brake) d = vt > 30 ? -P.power * 1.1 : (vt > -190 ? -P.power * .55 : 0);
      else d = -1.4 * vt;
      if (lama) d -= vt * 1.3; const cap = P.grip * Fn * (gel ? .35 : 1); Ft = Math.max(-cap, Math.min(cap, d));
    } else Ft = Math.max(-P.grip * Fn, Math.min(P.grip * Fn, -2.2 * vt));
    const Fx = Fn * nx + Ft * tx, Fy = Fn * ny + Ft * tyv;
    acc.ax += Fx; acc.ay += Fy; acc.tq += rx * Fy - ry * Fx;
    return { pen, px, py, vt, Fn, lama };
  }
  const ponto = (S, n, t) => { S.pman += n; S.nit = Math.min(S.P.nitroMax, S.nit + n * .3); S.pops.push({ x: S.x, y: S.y - 70, t: 0, s: `${t} +${n}`, g: 1 }) };
  function step(S, inp, dt) {
    if (S.st !== "run") return;
    const P = S.P; S.t += dt;
    const acc = { ax: 0, ay: G0 * P0.g, tq: 0 }; let n = 0, tras = false;
    P.wheels.forEach((wp, i) => { const r = contact(S, wp, P.rw, true, inp, acc); if (r.pen > 0) { n++; if (i === 0) tras = true; S.wa[i] += (r.vt / P.rw) * dt; if (r.lama && Math.abs(r.vt) > 60 && Math.random() < dt * 40 && S.parts.length < 120) S.parts.push({ x: r.px, y: r.py + P.rw, vx: -S.vx * .3, vy: -60 - Math.random() * 90, l: .5, m: .5, z: 5, c: P0.c[3] }) } else S.wa[i] += (inp.gas && S.fuel > 0 ? 18 : 0) * dt });
    P.bump.forEach(b => contact(S, b, 3, false, inp, acc));
    S.ground = n;
    const nitOn = inp.nit && S.nit > 0 && S.fuel > 0;
    if (n === 0) {
      if (!S.air) S.xar = S.x; S.air += dt; S.giro += S.w * dt; S.chao = 0; S.arMax = Math.max(S.arMax, S.air); acc.tq += (inp.gas ? -1 : inp.brake ? 1 : 0) * 14000;
      if (nitOn) { acc.ax += Math.cos(S.a) * P.power * .45; acc.ay += Math.sin(S.a) * P.power * .45 }
      S.w *= 1 - .35 * dt;
    } else {
      S.w *= 1 - .9 * dt; S.chao += dt;
      if (S.air && S.chao > .16) { const v = Math.floor((Math.abs(S.giro) + 1.1) / 6.283), d = Math.floor((S.x - S.xar) / 40); if (v) { S.mort += v; ponto(S, 100 * v * v, v === 1 ? "Mortal!" : v + " mortais!") } if (S.air > .5 && d >= 8) { ponto(S, d * 3, `Salto de ${d} m!`); S.sal = (S.sal || 0) + 1 }; S.air = 0; S.giro = 0 }
      if (n === 1 && tras && S.vx > 60) { S.emp += dt; if (S.emp > .9 && !S.empOk) S.empOk = true } else if (n === 2) { if (S.empOk) ponto(S, Math.round(S.emp * 30), "Empinada!"); S.emp = 0; S.empOk = false }
    }
    if (nitOn) S.nit = Math.max(0, S.nit - P.nitroUse * dt);
    S.fuel = Math.max(0, S.fuel - dt * (inp.gas ? 2.3 : .9) * (S.livre ? 0 : 1));
    S.vx += acc.ax * dt; S.vy += acc.ay * dt; S.w += (acc.tq / P.I) * dt;
    if (S.w > 9) S.w = 9; else if (S.w < -9) S.w = -9;
    S.x += S.vx * dt; S.y += S.vy * dt; S.a += S.w * dt;
    if (S.x < 8) { S.x = 8; if (S.vx < 0) S.vx = 0 }
    if (S.x > S.maxX) S.maxX = S.x;
    if (S.gh.length / 3 < S.t * 10) S.gh.push(Math.round(S.x), Math.round(S.y), Math.round(S.a * 50));
    // cabeça ou teto no chão = capotou
    const ca = Math.cos(S.a), sa = Math.sin(S.a);
    const hit = (p, rr) => { const px = S.x + p.lx * ca - p.ly * sa, py = S.y + p.lx * sa + p.ly * ca; return py + rr > H_(px) };
    if (hit(P.head, 7) || P.roof.some(p => hit(p, 2))) { S.st = "dead"; S.why = "Capotou! O Enzola bateu a cabeça."; S.sh = .5; return }
    if (S.meta && S.x >= S.meta) { S.st = "dead"; S.ok = true; S.why = "Chegou!"; return }
    if (S.fuel <= 0 && Math.abs(S.vx) < 10 && n > 0) { S.still += dt; if (S.still > 1.4) { S.st = "dead"; S.why = "Acabou o combustível."; return } } else S.still = 0;
    for (const it of S.items) {
      if (it.got) continue;
      const dx = it.x - S.x, dy = it.y - S.y, ob = it.k === "vaca" || it.k === "caixa", al = ob ? 62 : 34; if (dx * dx + dy * dy < al * al) {
        it.got = 1; S.ev && S.ev(it.k, it);
        if (it.k === "coin") { S.coins += it.g ? 5 : 1; S.pops.push({ x: it.x, y: it.y, t: 0, s: it.g ? "+5" : "+1" }) }
        else if (it.k === "fuel") { S.fuel = Math.min(P.tank, S.fuel + P.tank * .5); S.pops.push({ x: it.x, y: it.y, t: 0, s: "Combustível" }) }
        else if (it.k === "nit") { S.nit = Math.min(P.nitroMax, S.nit + P.nitroPick); S.pops.push({ x: it.x, y: it.y, t: 0, s: "Turbo" }) }
        else { const v = S.vx; S.vx *= it.k === "vaca" ? .62 : .82; it.voa = { x: it.x, y: it.y, vx: v * 1.1 + 60, vy: -260 - Math.random() * 80, a: 0, t: 0 }; S.sh = Math.max(S.sh, .2); if (it.k === "vaca") S.pops.push({ x: it.x, y: it.y - 40, t: 0, s: "Muuu!" }); else { S.coins += 2; S.pops.push({ x: it.x, y: it.y - 30, t: 0, s: "+2" }); for (let i = 0; i < 9 && S.parts.length < 120; i++) S.parts.push({ x: it.x, y: it.y, vx: v * .5 + (Math.random() - .3) * 200, vy: -Math.random() * 240, l: .7, m: .7, z: 6, c: i % 2 ? "#c98d55" : "#8a5a26" }) } }
      }
    }
    while (S.seg * 420 < S.x + 1400) {
      const i = S.seg++, x0 = i * 420 + 600, r = hash(i * 1.7 + 5);
      if (i % (6 + Math.min(10, Math.floor(i / 25))) === 2) S.items.push({ k: "fuel", x: x0 + 100, y: base(x0 + 100) - 38 });
      else if (i % 7 === 4) S.items.push({ k: "nit", x: x0 + 100, y: base(x0 + 100) - 38 });
      if (r < .62) { const cn = 3 + Math.floor(hash(i + .3) * 4), arc = hash(i + .7) < .5, gold = hash(i + .9) < .15; for (let j = 0; j < cn; j++) { const x = x0 + 170 + j * 34; S.items.push({ k: "coin", x, y: base(x) - (arc ? 34 + Math.sin(j / Math.max(1, cn - 1) * Math.PI) * 40 : 32), g: gold && j === (cn >> 1) }) } }
    }
    while (S.tr * TR < S.x + 1600) { const t = trecho(S.tr++); if (t && (t.t === "vaca" || t.t === "caixa")) { const q = t.t === "vaca" ? 1 : 2; for (let j = 0; j < q; j++) { const x = t.x0 + 90 + j * 46; S.items.push({ k: t.t, x, y: base(x) - (t.t === "vaca" ? 26 : 20) }) } } }
    if (S.items.length > 160) S.items = S.items.filter(it => (!it.got || it.voa) && it.x > S.x - 600);
  }

  /* ---------- imagens ---------- */
  function loadImgs(c) {
    const im = QC.images(c), mk = svg => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); return i };
    const o = { body: mk(im.body), wheel: mk(im.wheel), ok: false };
    let n = 0; const done = () => { if (++n === 2) o.ok = true }; o.body.onload = o.wheel.onload = done; o.body.onerror = o.wheel.onerror = done;
    return o;
  }

  /* ---------- fantasmas ---------- */
  const FK = id => "car-fant:" + (user ? user.id : "x") + ":" + id;
  const meuFant = id => { const v = lsGet(FK(id)); return v && Array.isArray(v.d) ? v : null };
  async function carregaFant(p) {
    amigos = []; if (!user || !sb) return; try { const ids = typeof frAccepted === "function" ? frAccepted().map(other) : []; const { data, error } = await sb.from("car_fantasmas").select("user_id,tempo").eq("pista", p.id).in("user_id", [user.id, ...ids]).order("tempo"); if (error || P0 !== p) return; const meu = (data || []).find(x => x.user_id === user.id), l = meuFant(p.id); if (meu && (!l || meu.tempo < l.t * 100 - .5)) { const r = await sb.from("car_fantasmas").select("d").eq("pista", p.id).eq("user_id", user.id).maybeSingle(); if (r.data && Array.isArray(r.data.d)) lsSet(FK(p.id), { t: meu.tempo / 100, d: r.data.d }) } amigos = (data || []).filter(x => x.user_id !== user.id).slice(0, 8); if (tela === "ini" && P0 === p && $("#ec-esc")) inicio() } catch (e) { }
  }
  async function pegaFant() {
    if (modo !== "tempo" || fant === "nao") return null; if (fant === "eu") { const m = meuFant(P0.id); return m && { ...m, n: "Você" } } const k = P0.id + ":" + fant; if (!fants[k]) try { const { data } = await sb.from("car_fantasmas").select("tempo,d").eq("pista", P0.id).eq("user_id", fant).maybeSingle(); const p = pOf(fant) || {}; if (data && Array.isArray(data.d)) fants[k] = { t: data.tempo / 100, d: data.d, n: p.nickname || p.username || "Amigo" } } catch (e) { } return fants[k] || null;
  }

  /* ---------- som do motor ---------- */
  let ac = null, mot = null; const som = () => lsGet("ark-som") !== false;
  function motor(on) { if (!on || !som() || document.hidden) { if (mot) { try { mot.g.gain.setTargetAtTime(0, ac.currentTime, .05); mot.o.stop(ac.currentTime + .3); mot.o2.stop(ac.currentTime + .3) } catch (e) { } mot = null } return } if (mot) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; f.frequency.value = 420; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(ac.destination); o.start(); o2.start(); mot = { o, o2, f, g } } catch (e) { mot = null } }
  function ronca() { if (!mot || !R) return; const v = Math.min(1.4, Math.abs(R.vx) / 560), g = keys.gas && R.fuel > 0, t = ac.currentTime, h = 46 + v * 92 + (g ? 16 : 0) + (R.ground ? 0 : 22); mot.o.frequency.setTargetAtTime(h, t, .06); mot.o2.frequency.setTargetAtTime(h * .5, t, .06); mot.f.frequency.setTargetAtTime(300 + v * 500 + (g ? 260 : 0), t, .08); mot.g.gain.setTargetAtTime(R.st === "run" && tela === "jogo" ? (g ? .034 : .018) : 0, t, .08) }

  /* ---------- desenho ---------- */
  const SPR = {};
  function sprite(k) {   // combustível, turbo, caixa e estrela: desenhados uma vez
    if (SPR[k]) return SPR[k]; const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d"); x.scale(1.5, 1.5); const rr = (a, b, l, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect ? x.roundRect(a, b, l, h, r) : x.rect(a, b, l, h); x.fill() };
    if (k === "fuel") { rr(12, 14, 34, 42, 6, "#c81e2e"); rr(15, 17, 28, 36, 4, "#ef4352"); rr(18, 6, 14, 10, 3, "#8f1020"); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(20, 24); x.lineTo(38, 46); x.moveTo(38, 24); x.lineTo(20, 46); x.stroke(); x.strokeStyle = "#8f1020"; x.lineWidth = 5; x.beginPath(); x.moveTo(46, 22); x.lineTo(54, 14); x.stroke() }
    if (k === "nit") { rr(20, 12, 24, 44, 10, "#1b4fb8"); rr(23, 15, 18, 38, 8, "#3f8cff"); rr(26, 4, 12, 10, 3, "#c3cad8"); x.fillStyle = "#ffe14d"; x.beginPath(); x.moveTo(35, 20); x.lineTo(25, 36); x.lineTo(32, 36); x.lineTo(28, 49); x.lineTo(40, 31); x.lineTo(33, 31); x.closePath(); x.fill() }
    if (k === "caixa") { rr(6, 6, 52, 52, 4, "#7a4a1c"); rr(9, 9, 46, 46, 3, "#d19a5b"); x.strokeStyle = "#8a5a26"; x.lineWidth = 6; x.strokeRect(12, 12, 40, 40); x.beginPath(); x.moveTo(14, 14); x.lineTo(50, 50); x.stroke() }
    return SPR[k] = c;
  }
  let gSky = null, gSkyK = "", gDark = null, gCtx = null, perf = { n: 0, t: 0, low: false };
  const cinza = (h, k) => { const n = [1, 3, 5].map(i => clamp(Math.round(parseInt(h.slice(i, i + 2), 16) * k), 0, 255)); return `rgb(${n})` };
  function longe(cx, camX) {   // paisagem de cada pista
    const id = P0.id, y0 = H * .64, bola = (x, y, r, c) => { cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill() }, passa = (n, v, l, f) => { const T = W + l * 2; for (let i = 0; i < n; i++) f(((i * T / n - camX * v) % T + T) % T - l, i) };
    if (id === "lua" || id === "cidade" || id === "vulcao") { cx.fillStyle = "#fff"; for (let i = 0; i < 50; i++) { cx.globalAlpha = .25 + (i * 37 % 60) / 90; cx.fillRect((i * 137) % W, (i * 71) % (H * .5), 2, 2) } cx.globalAlpha = 1 }
    if (id === "lua") { bola(W * .78, H * .2, 44, "#3f8fe0"); cx.fillStyle = "#5fbf6a"; cx.beginPath(); cx.ellipse(W * .78 - 12, H * .2 - 10, 18, 11, .5, 0, 7); cx.ellipse(W * .78 + 15, H * .2 + 14, 13, 8, -.4, 0, 7); cx.fill() } else if (id === "cidade") { bola(W * .8, H * .2, 34, "#ffe9b8") } else { bola(W * .8, H * .19, 46, "rgba(255,246,168,.25)"); bola(W * .8, H * .19, 27, id === "vulcao" ? "#ffb37a" : "#fff3b0") }
    if (id === "vulcao") passa(2, .06, 340, x => { cx.fillStyle = "#3d1a28"; cx.beginPath(); cx.moveTo(x - 260, y0 + 60); cx.lineTo(x - 30, y0 - 190); cx.lineTo(x + 30, y0 - 190); cx.lineTo(x + 260, y0 + 60); cx.fill(); cx.fillStyle = "#ff7a2f"; cx.beginPath(); cx.moveTo(x - 28, y0 - 188); cx.lineTo(x + 28, y0 - 188); cx.lineTo(x + 44, y0 - 90); cx.lineTo(x + 12, y0 - 40); cx.lineTo(x, y0 - 110); cx.lineTo(x - 22, y0 - 80); cx.fill() });
    if (id === "cidade") for (let L = 0; L < 2; L++) passa(12, L ? .28 : .12, 60, (x, i) => { const h = 70 + (i * 53 + L * 31) % 110, l = 52 + (i * 17) % 26; cx.fillStyle = L ? "#1d2146" : "#3a3a70"; cx.fillRect(x - l / 2, y0 + 30 - h - (L ? 0 : 30), l, h + 90); cx.fillStyle = L ? "#ffd98a" : "rgba(255,217,138,.45)"; for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 22); b++) if ((i * 7 + a * 3 + b * 5) % 4) cx.fillRect(x - l / 2 + 8 + a * (l - 20) / 2.4, y0 + 40 - h - (L ? 0 : 30) + b * 20, 7, 10) });
    else for (let L = 0; L < 2; L++) { cx.fillStyle = cinza(P0.c[id === "neve" ? 3 : 2], L ? .82 : 1.12); cx.globalAlpha = id === "savana" ? .38 + L * .12 : .55 + L * .15; cx.beginPath(); cx.moveTo(0, H); const off = camX * (L ? .35 : .15), am = id === "neve" ? 70 : id === "deserto" ? 46 : 38; for (let x = 0; x <= W + 16; x += 16) { const wx = x + off, s = id === "neve" ? Math.abs(((wx / 150 + L * .5) % 2 + 2) % 2 - 1) * 2 - 1 : Math.sin(wx / 160 + L * 2); cx.lineTo(x, y0 - L * 18 - (s * am + Math.sin(wx / 71) * (id === "neve" ? 5 : 14))) } cx.lineTo(W, H); cx.fill(); cx.globalAlpha = 1 }
    if (id === "savana" || id === "neve" || id === "deserto") { cx.fillStyle = "rgba(255,255,255,.75)"; passa(5, .22, 110, (x, i) => { const y = 34 + (i * 53) % 100; cx.beginPath(); cx.ellipse(x, y, 40, 13, 0, 0, 7); cx.ellipse(x + 22, y - 8, 26, 12, 0, 0, 7); cx.fill() }) }
  }
  function perto(cx, camX, camY) {   // enfeites presos à pista
    const id = P0.id; for (let q = Math.floor(camX / 330) - 1; q * 330 < camX + W + 120; q++) {
      const z = hash(q * 1.31), wx = q * 330 + z * 200; if (wx < 200 || emTr(wx) || z < .25) continue; const x = wx - camX, y = H_(wx) - camY + 2, k = .8 + hash(q + .5) * .6; cx.save(); cx.translate(x, y); cx.scale(k, k);
      if (id === "savana") { cx.fillStyle = "#7a5230"; cx.fillRect(-4, -46, 8, 48); cx.fillStyle = "#4d9a3c"; cx.beginPath(); cx.ellipse(0, -60, 40, 15, 0, 0, 7); cx.fill(); cx.fillStyle = "#6bb550"; cx.beginPath(); cx.ellipse(-6, -66, 28, 9, 0, 0, 7); cx.fill() }
      else if (id === "neve") { cx.fillStyle = "#4a3426"; cx.fillRect(-3, -14, 6, 16); for (let j = 0; j < 3; j++) { cx.fillStyle = "#3a7a63"; cx.beginPath(); cx.moveTo(-24 + j * 6, -10 - j * 19); cx.lineTo(0, -44 - j * 19); cx.lineTo(24 - j * 6, -10 - j * 19); cx.fill(); cx.fillStyle = "#fff"; cx.beginPath(); cx.moveTo(-9, -30 - j * 19); cx.lineTo(0, -44 - j * 19); cx.lineTo(9, -30 - j * 19); cx.fill() } }
      else if (id === "deserto") { cx.strokeStyle = "#3f7f49"; cx.lineCap = "round"; cx.lineWidth = 13; cx.beginPath(); cx.moveTo(0, 2); cx.lineTo(0, -54); cx.moveTo(0, -20); cx.lineTo(-19, -20); cx.lineTo(-19, -40); cx.moveTo(0, -28); cx.lineTo(18, -28); cx.lineTo(18, -48); cx.stroke() }
      else if (id === "cidade") { cx.fillStyle = "#8f9ab5"; cx.fillRect(-3, -84, 6, 86); cx.fillRect(-3, -86, 30, 5); cx.fillStyle = "#ffe9a8"; cx.fillRect(16, -82, 14, 6); cx.fillStyle = "rgba(255,233,168,.14)"; cx.beginPath(); cx.moveTo(16, -76); cx.lineTo(-14, 0); cx.lineTo(58, 0); cx.lineTo(30, -76); cx.fill() }
      else if (id === "vulcao") { cx.fillStyle = "#1f1214"; cx.beginPath(); cx.moveTo(-26, 4); cx.lineTo(-14, -34); cx.lineTo(4, -52); cx.lineTo(16, -26); cx.lineTo(28, 4); cx.fill(); cx.fillStyle = "#ff7a2f"; cx.fillRect(-3, -28, 4, 24) }
      else { cx.fillStyle = "#8d88ae"; cx.beginPath(); cx.ellipse(0, 0, 26, 17, 0, Math.PI, 0); cx.fill(); cx.fillStyle = "rgba(40,34,80,.3)"; cx.beginPath(); cx.arc(8, -7, 4, 0, 7); cx.arc(-8, -5, 3, 0, 7); cx.fill() } cx.restore();
    }
  }
  function carro(cx, x, y, a, wa, P, fan) {
    cx.save(); cx.translate(x, y); cx.rotate(a); if (fan) cx.globalAlpha = .42; const c = R.car;
    if (c.neon && !fan) { const ng = cx.createLinearGradient(0, 17 * S, 0, 36 * S); ng.addColorStop(0, c.neon); ng.addColorStop(1, "rgba(0,0,0,0)"); cx.globalAlpha = .75; cx.fillStyle = ng; cx.fillRect(-92 * S, 14 * S, 184 * S, 20 * S); cx.globalAlpha = 1 }
    if (imgs && imgs.ok) cx.drawImage(mgSprite(imgs.body, 200 * S * R.pxk), -100 * S, -60 * S, 200 * S, 100 * S);
    P.wheels.forEach((w, i) => { cx.fillStyle = "#0b0f14"; cx.beginPath(); cx.arc(w.lx, w.ly, P.rw + 3, Math.PI, 0); cx.fill(); cx.save(); cx.translate(w.lx, w.ly); cx.rotate(wa[i]); if (imgs && imgs.ok) cx.drawImage(imgs.wheel, -P.rw, -P.rw, P.rw * 2, P.rw * 2); cx.restore() }); cx.restore();
  }
  const placa = (cx, x, y, t, cor, tx = "#fff", h = 40) => { cx.font = '700 13px "Figtree",system-ui,sans-serif'; const l = cx.measureText(t).width + 16; cx.fillStyle = "#fff"; cx.fillRect(x - 1, y - h, 3, h); cx.fillStyle = cor; cx.beginPath(); cx.roundRect ? cx.roundRect(x - l / 2, y - h - 18, l, 20, 5) : cx.rect(x - l / 2, y - h - 18, l, 20); cx.fill(); cx.fillStyle = tx; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(t, x, y - h - 7.5) };
  function draw(cv) {
    if (!R) return; const cx = cv.getContext("2d"), S_ = R, pal = P0.c; R.pxk = cv.width / W;
    if (gCtx !== cx) { gCtx = cx; gSky = null; gDark = cx.createLinearGradient(0, 0, 0, H); gDark.addColorStop(0, "rgba(0,0,0,0)"); gDark.addColorStop(1, "rgba(0,0,0,.5)") }
    cx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    const alt = H > 470 ? .5 : .6, tx = S_.x - W * .33 + S_.vx * .12, ty = S_.y - H * alt;
    if (!S_.camInit) { S_.cam.x = tx; S_.cam.y = ty; S_.camInit = 1 }
    S_.cam.x += (tx - S_.cam.x) * .12; S_.cam.y += (ty - S_.cam.y) * (S_.air > .4 ? .12 : .06);
    const camX = S_.cam.x, camY = S_.cam.y + (S_.sh > 0 && !mgReduce() ? (Math.random() - .5) * S_.sh * 16 : 0);
    const sk = P0.id + H; if (!gSky || sk !== gSkyK) { gSkyK = sk; gSky = cx.createLinearGradient(0, 0, 0, H); gSky.addColorStop(0, pal[0]); gSky.addColorStop(1, pal[1]) } cx.fillStyle = gSky; cx.fillRect(0, 0, W, H);
    longe(cx, camX); perto(cx, camX, camY);
    const pts = []; for (let x = -10; x <= W + 10; x += 6) { const wx = x + camX, t = emTr(wx); pts.push([x, (t && t.t === "ponte" ? Math.max(base(t.x0), base(t.x1)) + 90 * Math.min(1, Math.min(wx - t.x0, t.x1 - wx) / 14) : H_(wx)) - camY, t]) }
    const lava = P0.id === "vulcao"; for (let i = Math.floor(camX / TR) - 1; i <= Math.floor((camX + W) / TR) + 1; i++) { const t = trecho(i); if (t && t.t === "ponte") { const y = Math.max(base(t.x0), base(t.x1)) + 52 - camY; cx.fillStyle = lava ? "#ff6a2a" : P0.id === "cidade" ? "#27355f" : "#3f9fd8"; cx.fillRect(t.x0 - camX, y, t.x1 - t.x0, 60); cx.fillStyle = lava ? "#ffd43b" : "rgba(255,255,255,.4)"; for (let q = 0; q < 5; q++) cx.fillRect(t.x0 - camX + 20 + q * 90 + Math.sin(S_.t * 2 + q) * 8, y + 6 + q % 2 * 9, 34, 3) } }
    cx.beginPath(); cx.moveTo(-10, H + 10); pts.forEach(p => cx.lineTo(p[0], p[1])); cx.lineTo(W + 10, H + 10); cx.closePath(); cx.fillStyle = pal[3]; cx.fill(); cx.fillStyle = gDark; cx.fill();
    cx.lineJoin = "round"; cx.lineWidth = 12; let cor = null; const corT = t => !t ? pal[2] : t.t === "lama" ? (P0.id === "deserto" ? "#c98f45" : "#4a2f1a") : t.t === "gelo" ? "#a9dcff" : t.t === "ponte" ? "x" : pal[2]; cx.beginPath(); pts.forEach((p, i) => { const k = corT(p[2]); if (k !== cor) { if (i && cor !== "x") { cx.lineTo(p[0], p[1]); cx.strokeStyle = cor; cx.stroke() } cx.beginPath(); cx.moveTo(p[0], p[1]); cor = k } else cx.lineTo(p[0], p[1]) }); if (cor !== "x") { cx.strokeStyle = cor; cx.stroke() }
    if (P0.id === "cidade") { cx.strokeStyle = "#ffd43b"; cx.lineWidth = 2.5; cx.setLineDash([22, 22]); cx.lineDashOffset = camX % 44; cx.beginPath(); pts.forEach((p, i) => p[2] && p[2].t === "ponte" ? cx.moveTo(p[0], p[1]) : i ? cx.lineTo(p[0], p[1] + 1) : cx.moveTo(p[0], p[1])); cx.stroke(); cx.setLineDash([]) }
    /* pedras na terra e tufos de grama, sempre nos mesmos lugares da pista */
    cx.fillStyle = "rgba(255,255,255,.1)"; cx.beginPath(); for (let q = Math.floor(camX / 46); q * 46 < camX + W + 20; q++) { if (emTr(q * 46)) continue; const x = q * 46 - camX, z = Math.abs(q * 7919) % 97, y = H_(q * 46) - camY + 24 + z * .9, r = 3 + z % 6; cx.moveTo(x + r * 1.5, y); cx.ellipse(x, y, r * 1.5, r, 0, 0, 7) } cx.fill();
    if (P0.id === "savana") { cx.strokeStyle = pal[2]; cx.lineWidth = 2.5; cx.lineCap = "round"; cx.beginPath(); for (let q = Math.floor(camX / 70); q * 70 < camX + W + 20; q++) { const wx = q * 70 + Math.abs(q * 31) % 40; if (emTr(wx)) continue; const x = wx - camX, y = H_(wx) - camY - 3; cx.moveTo(x, y); cx.lineTo(x - 5, y - 9); cx.moveTo(x, y); cx.lineTo(x + 1, y - 12); cx.moveTo(x, y); cx.lineTo(x + 6, y - 8) } cx.stroke(); cx.lineCap = "butt" }
    /* tábuas da ponte */
    for (let i = Math.floor(camX / TR) - 1; i <= Math.floor((camX + W) / TR) + 1; i++) { const t = trecho(i); if (!t || t.t !== "ponte") continue; const n = Math.round((t.x1 - t.x0) / 24); cx.strokeStyle = "#5c3a1a"; cx.lineWidth = 3; cx.beginPath(); for (let q = 0; q <= n; q++) { const x = t.x0 + (t.x1 - t.x0) * q / n; cx[q ? "lineTo" : "moveTo"](x - camX, H_(Math.min(t.x1 - .1, Math.max(t.x0 + .1, x))) - camY - 30) } cx.stroke(); for (let q = 0; q < n; q++) { const x = t.x0 + (t.x1 - t.x0) * (q + .5) / n, y = H_(x) - camY; cx.save(); cx.translate(x - camX, y + 3); cx.rotate(Math.atan(slope(x))); cx.fillStyle = q % 2 ? "#a9713a" : "#c08a4f"; cx.fillRect(-11, -3, 22, 8); cx.restore(); if (q % 4 === 0) { cx.fillStyle = "#5c3a1a"; cx.fillRect(x - camX - 2, y - 30, 4, 32) } } }
    const pas = S_.meta ? 100 : 100; for (let m = Math.ceil(camX / (40 * pas)) * pas; m * 40 < camX + W; m += pas) if (m > 0 && !(S_.meta && m >= META)) placa(cx, m * 40 - camX, H_(m * 40) - camY, m + " m", "#f97316");
    if (S_.meta) { const x = S_.meta - camX; if (x > -60 && x < W + 60) { const y = H_(S_.meta) - camY; cx.fillStyle = "#fff"; cx.fillRect(x - 3, y - 150, 6, 150); for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) { cx.fillStyle = (a + b) % 2 ? "#15161f" : "#fff"; cx.fillRect(x + 3 + a * 14, y - 150 + b * 14, 14, 14) } } }
    else for (const m of S_.marcas || []) { const x = (m.m + 1.5) * 40 - camX; if (x > -80 && x < W + 80) placa(cx, x, H_((m.m + 1.5) * 40) - camY, m.n, m.eu ? "#ffd43b" : "#2f6fe0", m.eu ? "#2b1e00" : "#fff", 84) }
    for (const it of S_.items) {
      if (it.voa) { const x = it.voa.x - camX, y = it.voa.y - camY; if (it.k !== "vaca" || it.voa.t > 2) continue; vaca(cx, x, y, it.voa.a, 0); continue }
      if (it.got) continue; const x = it.x - camX; if (x < -60 || x > W + 60) continue; const y = it.y - camY + (it.k === "vaca" || it.k === "caixa" ? 0 : Math.sin(S_.t * 4 + it.x) * 3);
      if (it.k === "coin") { cx.fillStyle = it.g ? "#fb923c" : "#facc15"; cx.beginPath(); cx.arc(x, y, it.g ? 11 : 8, 0, 7); cx.fill(); cx.strokeStyle = "#a16207"; cx.lineWidth = 2; cx.stroke(); cx.fillStyle = "rgba(255,255,255,.55)"; cx.fillRect(x - 2, y - 5, 3, 8) }
      else if (it.k === "vaca") vaca(cx, x, y, 0, S_.t); else { const z = it.k === "caixa" ? 21 : 17; cx.save(); cx.translate(x, y); if (it.k === "caixa") cx.rotate(Math.atan(slope(it.x))); cx.drawImage(sprite(it.k), -z, -z, z * 2, z * 2); cx.restore() }
    }
    for (const p of S_.parts) { cx.globalAlpha = Math.max(0, p.l / p.m); cx.fillStyle = p.c; cx.beginPath(); if (p.s) { for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 7, a = i * .628 - 1.57; cx[i ? "lineTo" : "moveTo"](p.x - camX + Math.cos(a) * r, p.y - camY + Math.sin(a) * r) } } else cx.arc(p.x - camX, p.y - camY, p.z * (.6 + .6 * (1 - p.l / p.m)), 0, 7); cx.fill() } cx.globalAlpha = 1;
    const f = S_.fan; if (f && S_.t > 0) { const q = Math.min(f.d.length / 3 - 2, S_.t * 10), i = Math.floor(q), u = q - i, a = i * 3, L = (k, d) => f.d[a + k] + (f.d[a + 3 + k] - f.d[a + k]) * u, x = L(0), y = L(1); if (Math.abs(x - S_.x) < W * 1.2) { carro(cx, x - camX, y - camY, L(2) / 50, [x / S_.P.rw, x / S_.P.rw], S_.P, true); cx.font = '700 13px "Figtree",system-ui,sans-serif'; cx.textAlign = "center"; cx.fillStyle = "#fff"; cx.strokeStyle = "rgba(0,0,0,.6)"; cx.lineWidth = 3; cx.strokeText(f.n, x - camX, y - camY - 54); cx.fillText(f.n, x - camX, y - camY - 54) } }
    carro(cx, S_.x - camX, S_.y - camY, S_.a, S_.wa, S_.P);
    cx.textAlign = "center"; cx.strokeStyle = "rgba(0,0,0,.6)"; cx.lineWidth = 4;
    for (const p of S_.pops) { cx.globalAlpha = Math.max(0, 1 - p.t); cx.font = p.g ? '800 24px "Chakra Petch",system-ui,sans-serif' : '700 15px "Figtree",system-ui,sans-serif'; cx.fillStyle = p.g ? "#ffe27a" : "#fff"; const x = clamp(p.x - camX, p.g ? 125 : 70, W - 70), y = p.y - camY - p.t * 30; cx.strokeText(p.s, x, y); cx.fillText(p.s, x, y) } cx.globalAlpha = 1; mapinha(cx);
    if (P0.id === "neve" && !mgReduce()) { cx.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 30; i++) { cx.beginPath(); cx.arc(((i * 97 - camX * .4 + S_.t * 20) % W + W) % W, (i * 53 + S_.t * (40 + i % 7 * 8)) % H, 1.4 + i % 3 * .7, 0, 7); cx.fill() } }
  }
  function vaca(cx, x, y, a, t) { const im = mgImg("loja/p-c13.webp"); cx.save(); cx.translate(x, y + (t ? Math.abs(Math.sin(t * 3)) * -3 : 0)); cx.rotate(a); if (im.complete && im.naturalWidth) { const h = 62, l = h * im.naturalWidth / im.naturalHeight; cx.drawImage(mgSprite(im, l * R.pxk), -l / 2, -h / 2 - 4, l, h) } cx.restore() }
  function mapinha(cx) {   // onde você está, com as marcas do recorde e dos amigos
    const S_ = R, tot = S_.meta ? META : Math.max(200, Math.ceil(Math.max(best(), S_.maxX / 40, ...(S_.marcas || []).map(m => m.m)) * 1.12 / 100) * 100), l = Math.min(W * .46, 260), x0 = W - l - 14, y = 24, k = m => x0 + clamp(m / tot, 0, 1) * l; cx.fillStyle = "rgba(10,14,34,.55)"; cx.beginPath(); cx.roundRect ? cx.roundRect(x0 - 10, 8, l + 20, 32, 12) : cx.rect(x0 - 10, 8, l + 20, 32); cx.fill(); cx.fillStyle = "rgba(255,255,255,.3)"; cx.fillRect(x0, y - 1.5, l, 3); cx.fillStyle = "#5dd39e"; cx.fillRect(x0, y - 1.5, k(S_.maxX / 40) - x0, 3);
    for (const m of S_.meta ? [] : S_.marcas || []) { cx.fillStyle = m.eu ? "#ffd43b" : "#7fb0ff"; cx.fillRect(k(m.m) - 1.5, y - 9, 3, 18) } if (S_.fan && S_.t > 0) { cx.fillStyle = "rgba(255,255,255,.7)"; const i = Math.min(S_.fan.d.length - 3, Math.floor(S_.t * 10) * 3); cx.beginPath(); cx.arc(k(S_.fan.d[i] / 40), y, 5, 0, 7); cx.fill() } cx.fillStyle = "#ff6b4a"; cx.strokeStyle = "#fff"; cx.lineWidth = 2; cx.beginPath(); cx.arc(k(S_.x / 40), y, 6, 0, 7); cx.fill(); cx.stroke();
  }
  function tick(dt) {
    const S_ = R; if (!S_ || tela === "pausa") return;
    const c = S_.car, ca = Math.cos(S_.a), sa = Math.sin(S_.a);
    if (S_.sh > 0) S_.sh = Math.max(0, S_.sh - dt);
    { const A = S_.pops; let j = 0; for (let i = 0; i < A.length; i++) { const p = A[i]; p.t += dt * (p.g ? .8 : 1.4); if (p.t < 1) A[j++] = p } A.length = j }
    { const A = S_.parts; let j = 0; for (let i = 0; i < A.length; i++) { const p = A[i]; p.x += p.vx * dt; p.y += p.vy * dt; if (p.z === 5 || p.z === 6 && p.m === .7 && p.c[0] === "#") p.vy += 500 * dt; p.l -= dt; if (p.l > 0) A[j++] = p } A.length = j }
    for (const it of S_.items) if (it.voa) { const v = it.voa; v.t += dt; v.x += v.vx * dt; v.y += v.vy * dt; v.vy += G0 * P0.g * dt; v.a += dt * 7 }
    if (S_.st !== "run") return;
    const pm = S_.pman; step(S_, { gas: keys.gas, brake: keys.brake, nit: keys.nit }, dt); if (S_.pman > pm) { AK.snd("ouro"); AK.max("mortal", S_.mort); AK.max("man", S_.pman); if ((S_.sal || 0) > (S_.salA || 0)) { S_.salA = S_.sal; AK.add("salto") } }
    const m = QC.models[c.model] || QC.models.hatch, rx = (m.sx - 100) * S * ca - (50 - 60) * S * sa, ry = (m.sx - 100) * S * sa + (50 - 60) * S * ca;
    const nitOn = keys.nit && S_.nit > 0 && S_.fuel > 0, emit = (keys.gas && S_.fuel > 0) || nitOn;
    if (emit && S_.parts.length < 120 && Math.random() < dt * (nitOn ? 90 : 45)) {
      const t = c.trail, px = S_.x + rx - 4, py = S_.y + ry, back = -Math.cos(S_.a) * 60;
      if (nitOn) S_.parts.push({ x: px, y: py, vx: back * 2 - 30, vy: (Math.random() - .5) * 40, l: .35, m: .35, z: 7, c: Math.random() < .5 ? "#60a5fa" : "#f97316" });
      else if (t === "smoke") S_.parts.push({ x: px, y: py, vx: back * .6, vy: -20, l: .7, m: .7, z: 6, c: "rgba(200,200,200,.7)" });
      else if (t === "fire") S_.parts.push({ x: px, y: py, vx: back, vy: (Math.random() - .5) * 30, l: .4, m: .4, z: 6, c: Math.random() < .5 ? "#f97316" : "#facc15" });
      else if (t === "bubbles") S_.parts.push({ x: px, y: py, vx: back * .4, vy: -40, l: .9, m: .9, z: 5.1, c: "rgba(186,230,253,.8)" });
      else if (t === "rainbow") S_.parts.push({ x: px, y: py, vx: back * .3, vy: 0, l: .8, m: .8, z: 6, c: "hsl(" + Math.floor(S_.t * 400 % 360) + ",90%,60%)" });
      else if (t === "stars") S_.parts.push({ x: px, y: py, vx: back * .5, vy: (Math.random() - .5) * 50, l: .8, m: .8, z: 14, s: 1, c: "#ffd43b" });
    }
    if (S_.st === "dead") end();
  }

  /* ---------- tela ---------- */
  const dist = () => Math.max(0, Math.floor(R.maxX / 40 - 1.5));
  function ui() {
    if (!R) return; const d = dist(), s = $("#ec-s"), b = $("#ec-b"), f = $("#ec-f"), n = $("#ec-n"), k = $("#ec-c"), t = tempoDe(P0), tm = R.meta || tela === "ini" && modo === "tempo", tt = document.querySelector("[data-ec-tit]");
    if (tt) tt.textContent = tm ? "Tempo" : "Distância"; if (s) s.textContent = tm ? fmtT(R.t) : d + " m"; if (b) b.textContent = tm ? (t ? fmtT(t) : "–") : Math.max(best(), d) + " m"; if (k) k.textContent = R.coins; const mn = $("#ec-m"); if (mn) { mn.textContent = R.pman; mn.parentElement.hidden = !R.pman }
    if (f) { const p = Math.max(0, R.fuel / R.P.tank * 100); f.style.transform = `scaleX(${p / 100})`; f.parentElement.parentElement.classList.toggle("low", p < 22) }
    if (n) n.style.transform = `scaleX(${(Math.max(0, R.nit)) / 100})`;
    const bn = document.querySelector("[data-ec-nit]"); if (bn) bn.classList.toggle("empty", R.nit <= 0);
  }
  /* mede o tempo real entre quadros; se ficar lento por ~2 s, diminui a resolução do canvas */
  function perfTick() { const now = performance.now(); if (perf.last) { const d = now - perf.last; if (d < 200) { perf.t += d; perf.n++ } } perf.last = now; if (perf.n >= 120) { if (!perf.low && perf.t / perf.n > 24) { perf.low = true; fit() } perf.n = 0; perf.t = 0 } }
  function frame(dt) { tick(dt); if (R && tela === "jogo" && (R.t - lastUi > .08 || R.st !== "run")) { lastUi = R.t; ui(); ronca() } }
  function ov(html, cls) { const o = $("#ec-ov"); if (!o) return; o.className = "ar-ov mg-ov " + (cls || ""); o.innerHTML = html; o.hidden = !html }
  function inicio() {
    tela = "ini"; motor(false); const run = p => `<button class="ec-pi${p === P0 ? " on" : ""}${aberta(p) ? "" : " fe"}" data-ec="pista:${p.id}" ${aberta(p) ? "" : "disabled"} aria-pressed="${p === P0}" style="--a:${p.c[0]};--b:${p.c[1]};--c:${p.c[2]};--d:${p.c[3]}"><i></i><b>${p.n}</b><small>${aberta(p) ? (melhor(p) ? melhor(p) + " m" : "Nova") : `Some ${num(p.ab)} m`}</small></button>`, t = tempoDe(P0), M = meuFant(P0.id);
    ov(`<div class="ec-esc" id="ec-esc"><div class="ec-topo"><div class="ec-prev">${QC.svg(R.car, { cls: "qc-svg" })}</div><div><h3>${P0.n}</h3><p>${P0.d}</p></div></div>${AK.dia ? "" : `<div class="ec-pis">${PISTAS.map(run).join("")}</div><div class="ec-modos" role="radiogroup" aria-label="Modo"><button role="radio" aria-checked="${modo === "dist"}" data-ec="modo:dist"><b>Distância</b><small>${best() ? "Recorde: " + best() + " m" : "Vá longe"}</small></button><button role="radio" aria-checked="${modo === "tempo"}" data-ec="modo:tempo"><b>Contra o tempo</b><small>${t ? "Recorde: " + fmtT(t) : META + " m"}</small></button></div>
      ${modo === "tempo" ? `<div class="ec-fans"><span>Fantasma</span>${[["nao", "Nenhum"], ...(M ? [["eu", `Você, ${fmtT(M.t)}`]] : []), ...amigos.map(a => { const p = pOf(a.user_id) || {}; return [a.user_id, `${p.nickname || p.username || "Amigo"}, ${fmtT(a.tempo / 100)}`] })].map(([k, n]) => `<button data-ec="fan:${k}" aria-pressed="${fant === k || fant === "eu" && !M && k === "nao"}">${esc(n)}</button>`).join("")}</div>` : ""}`}
      <div class="cg-menu-a"><button class="btn" data-ec="go">Largar</button><button class="btn ghost" data-ec="garage">Garagem</button></div></div>`, "rdy");
  }
  function end() {
    if (!R || R.done) return; R.done = true; motor(false); const r0 = R, d = dist(), sav = P0.id === "savana", c = R.car, C = AK.gs("car").c, bonus = Math.floor(d / 20) + Math.floor(R.pman / 50), gain = R.coins + bonus; c.coins += gain; let rec = false, txt = "";
    AK.add("m", d); AK.add("moeda", R.coins); AK.max("ar", Math.floor(R.arMax)); C["p_" + P0.id] = Math.max(C["p_" + P0.id] || 0, 1); AK.max("pistas", PISTAS.filter(p => C["p_" + p.id]).length);
    if (R.meta) { if (R.ok) { AK.add("tempo"); const t = Math.round(R.t * 100) / 100, a = tempoDe(P0); rec = !a || t < a; if (rec) { C["t_" + P0.id] = 1e6 - Math.round(t * 100); const g = R.gh.slice(0, 3600); lsSet(FK(P0.id), { t, d: g }); if (user && sb) { sb.rpc("score_submit", { p_game: "cart-" + P0.id, p_score: Math.min(9999, Math.round(t * 100)), p_low: true }).then(() => { }, () => { }); sb.rpc("car_fantasma", { p_pista: P0.id, p_tempo: Math.round(t * 100), p_d: g }).then(() => { }, () => { }) } } txt = `<b>${fmtT(t)}</b>${a ? `, ${rec ? "recorde anterior" : "seu recorde é"} ${fmtT(a)}` : ""}.`; if (R.fan) { const v = t < R.fan.t; if (v) AK.add("fant"); txt += v ? ` Você passou o fantasma${R.fan.n === "Você" ? "" : " de " + esc(R.fan.n)}!` : ` O fantasma chegou ${(t - R.fan.t).toFixed(2).replace(".", ",")} s antes.` } } else txt = `${R.why} Faltaram ${Math.max(1, META - d)} m.` }
    else { AK.max("mm", d); rec = d > 0 && !sav && hubScore(chave(P0), d); txt = `${R.why}${sav ? "" : ` ${P0.n}: recorde de ${Math.max(best(), d)} m.`}` }
    const res = AK.end("car", AK.dia || !R.meta && sav ? d : 0, { rank: !AK.dia && !R.meta && sav, src: "car", coins: Math.min(20, Math.floor(d / 40) + Math.floor(R.pman / 100) + (R.ok ? 5 : 0)) }); if (rec || res.rec) AK.snd("vitoria"); else AK.snd(R.ok ? "ouro" : "bate");
    try { if (pt) { ptGain(Math.min(12, Math.round(d / 120))); pt.fun = Math.min(100, pt.fun + 6); pt.en = Math.max(0, pt.en - 5); ptSave() } } catch (e) { } ui(); const novas = PISTAS.filter(p => aberta(p) && !r0.abr.includes(p.id));
    setTimeout(() => { if (R !== r0 || !$("#ec-ov")) return; tela = "fim"; ov(`<div class="ec-fim"><h3>${R.ok ? rec ? "Novo recorde!" : "Chegada!" : rec || res.rec ? "Novo recorde!" : R.why.startsWith("Capotou") ? "Capotou!" : "Fim da corrida"}</h3><p>${txt}</p>${novas.length ? `<p class="ec-nova">Pista nova: ${novas.map(p => p.n).join(" e ")}!</p>` : ""}
      <div class="ec-res"><div><span>Distância</span><b>${num(d)} m</b></div><div><span>Manobras</span><b>${num(R.pman)}</b></div><div><span>Garagem</span><b>+${gain}</b></div></div>${res.vals.length ? `<ul class="ak-l">${res.vals.map(([m, v, ok]) => `<li class="n${m[1]}${ok ? " ok" : ""}"><div><span>${esc(m[2])}</span><em>${ok ? "Feita" : `${num(v)}/${num(m[4])}`}</em></div><i><b style="transform:scaleX(${Math.min(1, v / m[4])})"></b></i></li>`).join("")}</ul>` : ""}<p class="ak-co" data-ak-coins>&nbsp;</p>
      <div class="cg-menu-a"><button class="btn" data-ec="again">Jogar de novo</button><button class="btn ghost" data-ec="pistas">Pistas</button><button class="btn ghost" data-ec="garage">Garagem</button><button class="btn ghost" data-ec="rank">Ranking</button></div></div>`) }, 650);
  }
  function reset() {
    if (!pt && typeof ptLoad === "function") { try { pt = ptLoad() } catch (e) { } }
    const c = QC.car(); R = newState(c, P0); R.car = c; R.abr = PISTAS.filter(aberta).map(p => p.id); imgs = loadImgs(c); keys = { gas: 0, brake: 0, nit: 0 }; lastUi = 0; R.ev = k => { AK.snd(k === "coin" ? "ponto" : k === "vaca" ? "bate" : k === "caixa" ? "quebra" : "poder"); if (k === "vaca") AK.vib(30) };
  }
  async function go() {
    if (!R || R.st !== "ready" || R.indo) return; R.indo = true; const r = R; AK.start("car"); if (modo === "tempo" && !AK.dia) { R.meta = META * 40 + 60; R.livre = true; R.fan = await pegaFant(); if (R !== r) return } else { const b = best(); R.marcas = b > 20 ? [{ m: b, n: "Seu recorde", eu: 1 }] : []; AK.placar(chave(P0), b).then(L => { if (R === r) R.marcas = L.filter(x => x.score > 20).slice(0, 6).map(x => ({ m: x.score, n: x.eu ? "Seu recorde" : String(x.n).slice(0, 14), eu: x.eu })) }, () => { }) } R.st = "run"; tela = "jogo"; ov(""); motor(true);
  }
  function pausa(on) { if (!R) return; if (on && tela === "jogo" && R.st === "run") { tela = "pausa"; keys = { gas: 0, brake: 0, nit: 0 }; motor(false); ov(`<div class="ak-over"><h3>Pausado</h3><div class="cg-menu-a"><button class="btn" data-ec="pausa">Continuar</button><button class="btn ghost" data-ec="again">Recomeçar</button><button class="btn ghost" data-ec="pistas">Pistas</button></div></div>`) } else if (!on && tela === "pausa") { tela = "jogo"; ov(""); motor(true) } }
  function fit() {
    const cv = $("#ec-cv"); if (!cv) return; const box = cv.parentElement.getBoundingClientRect(), wpx = Math.max(280, box.width), mob = innerWidth < 861;
    let hpx = mob ? clamp(innerHeight - 210, 300, wpx * 1.45) : clamp(innerHeight - 230, 320, wpx * .56); H = 400; W = Math.round(H * wpx / hpx); if (W < 520) { H = Math.round(H * 520 / W); W = 520 } cv.style.height = hpx + "px"; cv.style.width = "100%";
    const dpr = perf.low ? 1 : Math.min(1.75, devicePixelRatio || 1); cv.width = Math.round(wpx * dpr); cv.height = Math.round(hpx * dpr); gCtx = null;
  }
  function setKey(k, v) { if (tela === "pausa") return; keys[k] = v ? 1 : 0 }
  function bindPad(el, k) {
    const dn = e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId) } catch (x) { } setKey(k, 1); el.classList.add("down") }, up = () => { keys[k] = 0; el.classList.remove("down") };
    el.addEventListener("pointerdown", dn); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("lostpointercapture", up); el.addEventListener("contextmenu", e => e.preventDefault());
  }
  function mount(el) {
    if (AK.dia) { modo = "dist"; P0 = PISTAS[0]; AK.start("car"); P0 = PISTAS[Math.floor(AK.rnd()() * PISTAS.length)] } else { const u = PI(lsGet("ec-pista")); P0 = aberta(u) ? u : PISTAS[0] } mgImg("loja/p-c13.webp");
    el.innerHTML = `<div class="ar-game ec">${mgHud("Enzola Car", [["Distância", "ec-s", "0 m"], ["Recorde", "ec-b", best() + " m"]], `<button class="iconbtn" data-ec="pausa" aria-label="Pausar" title="Pausar">⏸</button>`).replace("<span>Distância</span>", "<span data-ec-tit>Distância</span>")}
      <div class="ar-stage ec-stage"><canvas id="ec-cv" aria-label="Enzola Car" role="img"></canvas>
        <div class="ec-bars"><div class="ec-bar fuel"><span>Tanque</span><div><i id="ec-f"></i></div></div><div class="ec-bar nit"><span>Turbo</span><div><i id="ec-n"></i></div></div><div class="ec-lin"><div class="ec-coin"><img src="loja/coin.webp" alt="Moedas da pista"><b id="ec-c">0</b></div><div class="ec-coin" hidden><span>Manobras</span><b id="ec-m">0</b></div></div></div>
        <div class="ec-pad"><button class="ec-b brake" data-ec-brake>Freio</button><button class="ec-b nit" data-ec-nit>Turbo</button><button class="ec-b gas" data-ec-gas>Acelerar</button></div>
        <div class="ar-ov mg-ov" id="ec-ov"></div></div>${AK.strip("car")}</div>`;
    reset(); fit(); ui(); inicio(); AK.carrega(); carregaFant(P0);
    bindPad($("[data-ec-gas]"), "gas"); bindPad($("[data-ec-brake]"), "brake"); bindPad($("[data-ec-nit]"), "nit");
    if (stopLoop) stopLoop(); stopLoop = mgLoop($("#ec-cv"), frame, () => { perfTick(); draw($("#ec-cv")) }, DT_HZ);
    if (kb) solta(); const isG = k => k === "ArrowRight" || k === "d" || k === "D", isB = k => k === "ArrowLeft" || k === "a" || k === "A", isN = k => k === " " || k === "ArrowUp" || k === "n" || k === "N";
    kb = { d: e => { if (e.target && /input|textarea/i.test(e.target.tagName) || $("#modal").innerHTML) return; const k = e.key; if ((k === "p" || k === "P" || k === "Escape") && !e.repeat) return pausa(tela === "jogo"); if ((k === "r" || k === "R") && !e.repeat && !e.ctrlKey && !e.metaKey && tela !== "ini") return de_novo(); if (tela !== "jogo") return; if (isG(k)) { setKey("gas", 1); e.preventDefault() } else if (isB(k)) { setKey("brake", 1); e.preventDefault() } else if (isN(k)) { setKey("nit", 1); e.preventDefault() } },
      u: e => { const k = e.key; if (isG(k)) keys.gas = 0; else if (isB(k)) keys.brake = 0; else if (isN(k)) keys.nit = 0 }, r: () => { fit() }, p: () => pausa(true), v: () => { if (document.hidden) pausa(true) } };
    addEventListener("keydown", kb.d); addEventListener("keyup", kb.u); addEventListener("resize", kb.r); addEventListener("ak-pausa", kb.p); document.addEventListener("visibilitychange", kb.v);
  }
  function solta() { if (!kb) return; removeEventListener("keydown", kb.d); removeEventListener("keyup", kb.u); removeEventListener("resize", kb.r); removeEventListener("ak-pausa", kb.p); document.removeEventListener("visibilitychange", kb.v); kb = null }
  const de_novo = () => { reset(); fit(); ui(); go() };
  function stop() { if (stopLoop) stopLoop(); stopLoop = null; solta(); motor(false); R = null; keys = { gas: 0, brake: 0, nit: 0 }; AK.sair() }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ec]"); if (!b || !$("#ec-cv")) return; const [a, v] = b.dataset.ec.split(":");
    if (a === "go") go(); else if (a === "again") de_novo(); else if (a === "pausa") pausa(tela === "jogo"); else if (a === "pistas") { reset(); ui(); inicio() }
    else if (a === "pista") { P0 = PI(v); lsSet("ec-pista", v); fant = "eu"; reset(); fit(); ui(); inicio(); carregaFant(P0) } else if (a === "modo") { modo = v; ui(); inicio() } else if (a === "fan") { fant = v; inicio() }
    else if (a === "rank") hubRanking("car");
    else if (a === "garage") { hubStopExt(); mgTab = "pet"; arSel = null; ptRoom = "garage"; renderLingo() }
  });

  AR_EXT.car = { mount, stop, _sim: { newState, step, H: H_, slope, params, PISTAS }, get dbg() { return { R, keys, end, go, PISTAS, set: (p, m) => { P0 = PI(p); modo = m || "dist"; reset(); fit() } } } };
})();
