/* Jogos Enzola — Corrida de Hipopótamos (Minigames).
   Correr: você controla o seu hipopótamo (pular, turbo com energia, largada no tempo certo) contra 4 rivais.
     Copas: 4 copas com 6 provas cada, com estrelas. Maratona: uma corrida atrás da outra com 3 vidas; vale recorde, medalha e desafio do dia.
   Apostar: continua como sempre. O banco sorteia os corredores e o vencedor; a corrida na tela só mostra o resultado. Não conta para grupo, missão nem medalha.
   Física com passo fixo. Missões, medalhas e quadros: arcade-base.js. */
const rcCarteira = () => typeof W !== "undefined" ? W : null;   // dentro do jogo, W é a largura da tela
(function () {
  const POOL = ["festeiro", "chef", "fone", "pirata", "cauboi", "mago", "cavalheiro", "heroi", "cruzeirense", "rei", "dourado"], nome = id => (LG_SKINS.find(s => s.id === id) || LG_SKINS[0]).name, imgDe = id => id === "classico" ? "jogos/enzola.webp" : (LG_SKINS.find(s => s.id === id) || LG_SKINS[0]).img;
  const COPAS = [{ n: "Copa Savana", c: "#e0a02a", k: "savana" }, { n: "Copa Neve", c: "#6fb2f2", k: "neve" }, { n: "Copa Vulcão", c: "#ef5a3c", k: "vulcao" }, { n: "Copa Lua", c: "#9b7cf5", k: "lua" }], NF = 24;
  const M = 27, V0 = 8.4, VT = 12.2, GAST = 27, REC = 9, num = n => Number(n || 0).toLocaleString("pt-BR"), ord = n => n + "º";   // M: pontos da tela por metro
  let G = null, B = null, root = null, R = Math.random, stopLoop = null, esp = [], W = 560, H = 380, TOP = 100, LH = 52;
  const curto = n => n.replace(/^Enzola (?=.)|^Hipopótamo de |^DJ de fone$/g, m => m[0] === "D" ? "DJ" : "").replace(/^./, x => x.toUpperCase());
  const cfg = () => ({ aba: "copas", ...(lsGet("rc-cfg") || {}) }), depois = (fn, ms) => { const g = G || B; esp.push(setTimeout(() => { if ((G || B) === g) fn() }, ms)) }, para = () => { esp.forEach(clearTimeout); esp = []; if (stopLoop) stopLoop(); stopLoop = null };
  const en = (a, b) => a + R() * (b - a), um = L => L[Math.floor(R() * L.length)];

  /* ---------- pistas ---------- */
  function prova(f) { const w = Math.floor((f - 1) / 6), k = (f - 1) % 6, lv = (f - 1) / (NF - 1); return { f, mundo: COPAS[w].k, m: 130 + k * 10 + w * 15 + (k === 5 ? 40 : 0), forca: 9.7 + lv * 1.25 + (k === 5 ? .15 : 0), dens: .45 + lv * .5, chefe: k === 5 } }
  const tag = f => { const p = prova(f); return p.chefe ? "Final" : p.m + " m" };
  const TIPOS = { savana: ["tronco", "pedra", "poca", "tronco"], neve: ["boneco", "gelo", "pedra", "buraco"], vulcao: ["buraco", "pedra", "buraco", "brasa"], lua: ["buraco", "pedra", "meteoro", "gelo"] };
  const OB = { tronco: { w: 26, h: 26 }, pedra: { w: 34, h: 24 }, boneco: { w: 28, h: 36 }, meteoro: { w: 34, h: 32 }, brasa: { w: 40, h: 22 }, poca: { w: 78, chao: 1 }, gelo: { w: 86, chao: 1 }, buraco: { w: 74, fura: 1 } };
  function pista(X) {
    const L = [], fim = X.m * M; let x = 15 * M, ant = ""; while (x < fim - 9 * M) {
      const a = R(); if (a < X.dens * .78) { let t = um(TIPOS[X.mundo]); if (t === ant && OB[t].fura) t = "pedra"; ant = t; L.push({ t, x, ...OB[t] }); if (R() < .5) L.push({ t: "mel", x: x + OB[t].w / 2, y: 76, w: 0 }) } else if (a < X.dens * .78 + .14) L.push({ t: "seta", x, w: 60, chao: 1 }); else { const n = 2 + Math.floor(R() * 2); for (let i = 0; i < n; i++) L.push({ t: "mel", x: x + i * 34, y: 24, w: 0 }) } x += en(6.2, 10.5) * M;
    } return L;
  }
  function corredores(X, eu) {
    const ids = POOL.filter(p => p !== eu).map(v => [R(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]).slice(0, 4), L = ids.map((id, i) => ({ id, nome: nome(id), forca: X.forca - [0, .32, .62, 1][i] + en(-.08, .08), cai: Math.max(.02, .3 - X.forca * .025) }));
    L.sort(() => R() - .5); L.splice(2, 0, { id: eu, nome: "Você", eu: true }); return L.map((c, i) => ({ ...c, i, x: 0, v: 0, y: 0, vy: 0, en: 100, st: 0, turbo: false, t: 0, fase: en(0, 6), ritmo: 1, rt: 0, pulou: -1, ob: 0, fim: 0, sq: 0, seta: 0 }));
  }
  function larga(o) {
    para(); B = null; if (!o.segue) { AK.start("race"); R = AK.rnd() } const maratona = !o.f, n = o.n || 1; let X = o.f ? prova(o.f) : { mundo: COPAS[(n - 1) % 4].k, m: 110 + Math.min(40, n * 4), forca: 9.5 + Math.min(1.9, (n - 1) * .14), dens: Math.min(.95, .45 + n * .05) };
    const eu = AK.skin(), T = pista(X); G = { ...(o.segue || { pts: 0, vidas: 3, vit: 0 }), X, f: o.f || 0, n, maratona, T, C: corredores(X, eu.id), sk: eu, t: 0, st: "luz", luz: 0, bat: 0, mel: 0, parts: [], pops: [], cam: 0, pega: new Set(), pos: 5, shake: 0, segura: false, ok: false };
    G.eu = G.C[2]; G.g = X.mundo === "lua" ? 950 : 1750; G.pv = X.mundo === "lua" ? 430 : 560; tela();
  }

  /* ---------- física ---------- */
  function pula(c) { if (c.y > 0 || c.st > 0 || c.fim) return false; c.vy = G.pv; c.y = .1; c.sq = -.16; if (c.eu) { AK.snd("pulo"); pó(c, 5) } return true }
  function pó(c, n) { const k = { savana: "#e6cc8f", neve: "#fff", vulcao: "#ffb25a", lua: "#d8d4f0" }[G.X.mundo]; for (let i = 0; i < n; i++) G.parts.push({ x: c.x - 14 + Math.random() * 16, y: 3, l: c.i, vx: -50 - Math.random() * 80, vy: 30 + Math.random() * 80, t: .45, k }) }
  const pop = (s, c, k, g) => G.pops.push({ s, x: c ? c.x : 0, l: c ? c.i : -1, t: g ? 1.4 : .9, k: k || "#fff", g });
  function passo(dt) {
    if (!G || G.st === "pausa") return; G.t += dt; for (const p of G.parts) { p.t -= dt; p.x += p.vx * dt; p.y = Math.max(0, p.y + p.vy * dt); p.vy -= 420 * dt } G.parts = G.parts.filter(p => p.t > 0); for (const p of G.pops) p.t -= dt; G.pops = G.pops.filter(p => p.t > 0); if (G.shake > 0) G.shake -= dt;
    if (G.st === "luz") { const a = Math.floor(G.luz); G.luz += dt * 1.25; if (Math.floor(G.luz) !== a) { if (G.luz >= 4) { G.st = "corre"; G.tc = 0; AK.snd("poder"); ui() } else if (G.luz >= 1) AK.snd("ponto") } return }
    if (G.st !== "corre" && G.st !== "fim") return; G.tc += dt; const fim = G.X.m * M;
    for (const c of G.C) {
      c.t += dt; c.sq += (0 - c.sq) * Math.min(1, dt * 12); if (c.seta > 0) c.seta -= dt; let alvo; const pisa = c.y <= 0 && !c.fim ? G.T.find(o => o.chao && c.x + 6 > o.x && c.x - 6 < o.x + o.w) : null;
      if (c.fim) alvo = Math.max(0, 5 - (G.tc - c.fim) * 5); else if (c.st > 0) { c.st -= dt; alvo = 2.4 } else if (c.eu) {
        c.turbo = G.segura && c.en > 0 && !(c.seca > 0); if (c.seca > 0) c.seca -= dt; if (c.turbo) { c.en -= GAST * dt; if (c.en <= 0) { c.en = 0; c.seca = 1; pop("Sem fôlego", c, "#ffb4a8") } } else c.en = Math.min(100, c.en + REC * dt); alvo = c.turbo ? VT : V0;
      } else { if ((c.rt -= dt) <= 0) { c.rt = en(.8, 2.4); c.ritmo = en(.86, 1.15) } const dif = (G.eu.x - c.x) / M; alvo = (c.forca + .35) * c.ritmo * (1 + Math.max(-.03, Math.min(.03, dif * .003))); c.turbo = c.ritmo > 1.08 }
      if (c.seta > 0) alvo = Math.max(alvo, 14.4); if (pisa) { if (pisa.t === "seta") { if (c.seta <= 0) { if (c.eu) { AK.snd("ouro"); pop("Turbo!", c, "#ffe27a") } } c.seta = .5 } else if (pisa.t === "poca") alvo *= .5; else if (pisa.t === "gelo") { alvo = Math.min(alvo, V0 * .8); c.escorrega = G.t } }
      c.v += (alvo - c.v) * Math.min(1, dt * (c.v > alvo ? (pisa ? 9 : 3.2) : 4.2)); c.x += c.v * M * dt; if (c.y > 0) { c.vy -= G.g * dt; c.y += c.vy * dt; if (c.y <= 0) { c.y = 0; c.vy = 0; c.sq = .2; if (c.eu) pó(c, 5) } }
      if (!c.fim) for (const o of G.T) {
        if (o.t === "mel") { if (c.eu && !G.pega.has(o) && Math.abs(o.x - c.x) < 24 && Math.abs(o.y - c.y - 24) < 34) { G.pega.add(o); G.mel++; c.en = Math.min(100, c.en + 16); AK.add("mel"); AK.snd("fruta", G.mel % 10); if (!G.pops.some(p => p.f)) { pop("+ fôlego", c, "#a7f3c0"); G.pops[G.pops.length - 1].f = 1 } } continue }
        if (o.chao || c.x < o.x - 90) continue; if (o.x > c.x + 160) break; const k = o.x;
        if (!c.eu && c.y <= 0 && c.st <= 0 && c.pulou !== k && o.x - c.x < c.v * M * (G.pv / G.g) * .62 && o.x > c.x) { c.pulou = k; if (Math.random() > c.cai) pula(c) }
        const dentro = o.fura ? c.x > o.x + 12 && c.x < o.x + o.w - 10 : c.x + 13 > o.x + 4 && c.x - 13 < o.x + o.w - 4; if (dentro && c.st <= 0 && c.bateu !== o && c.y < (o.fura ? 1 : o.h - 5)) { c.bateu = o; c.v *= .25; c.st = .55; c.turbo = false; if (o.fura) { c.y = .1; c.vy = G.pv * .8; c.x += 16 } if (c.eu) { G.bat++; G.shake = .3; AK.snd("bate"); AK.vib([20, 30, 20]); pop(o.fura ? "Caiu!" : "Bateu!", c, "#ff9b8f") } pó(c, 8) }
        if (c.eu && c.ob < o.x && c.x > o.x + o.w) { c.ob = o.x; if (c.bateu !== o) { AK.add("pul") } }
      }
      if (c.turbo && c.y <= 0 && Math.random() < dt * 24) pó(c, 1); if (c.eu && AK.completo("race") && Math.random() < dt * 30) G.parts.push({ x: c.x - 20, y: 10 + Math.random() * 40, l: c.i, vx: -60, vy: 20, t: .5, k: "#ffd84a" });
      if (!c.fim && c.x >= fim) { c.fim = G.tc - (c.x - fim) / M / Math.max(1, c.v); if (c.eu) cruzou() }
    }
    const p = 1 + G.C.filter(c => c !== G.eu && (c.fim ? !G.eu.fim || c.fim < G.eu.fim : c.x > G.eu.x)).length; if (p !== G.pos) { if (p < G.pos && G.tc > 1.5 && !G.eu.fim) AK.snd("vira"); G.pos = p }
    if ((G.uT = (G.uT || 0) - dt) <= 0) { G.uT = .1; placar() }
  }
  function sai() {   // toque antes de pular vale como largada
    const g = G; if (!g) return; if (g.st === "luz") { if (g.luz > 3 && g.luz < 4) { g.queimou = true; pop("Cedo demais!", g.eu, "#ff9b8f") } return } if (g.st !== "corre" || g.largou || g.queimou || g.tc > .6) return; g.largou = true;
    if (g.tc < .3) { g.ok = true; g.eu.v = 13; g.eu.seta = .7; AK.add("larg"); pop("Largada perfeita!", g.eu, "#ffe27a", true); AK.snd("ouro") }
  }
  function bot(k, on) { if (!G) return; if (on) sai(); if (k === "turbo") G.segura = on; else if (on && G.st === "corre") pula(G.eu); const b = root.querySelector(`[data-rcb=${k}]`); if (b) b.classList.toggle("on", on) }
  function cruzou() {
    const g = G, p = g.C.filter(c => c !== g.eu && c.fim && c.fim < g.eu.fim).length + 1; g.pos = g.lug = p; g.st = "fim"; g.segura = false; AK.add("cor"); if (p === 1) { AK.snd("vitoria"); if (!g.bat) AK.add("limpa"); if (typeof confetti === "function" && !mgReduce()) confetti() } else AK.snd("mundo"); depois(resultado, 1900);
  }
  function resultado() {
    const g = G, p = g.lug, eu = g.eu, outro = g.C.filter(c => c !== eu).map(c => c.fim || g.tc + (g.X.m * M - c.x) / M / Math.max(5, c.forca)).sort((a, b) => a - b), folga = outro[0] - eu.fim, det = p === 1 ? `Vantagem de ${Math.max(.1, folga).toFixed(1).replace(".", ",")} s` : `Faltou ${(eu.fim - outro[0]).toFixed(1).replace(".", ",")} s para o 1º`;
    if (p === 1 && folga >= 2) AK.add("folga"); const ordem = g.C.map(c => [c, c.fim || 99 - c.x / 1e4]).sort((a, b) => a[1] - b[1]).map(([c], i) => `<li class="${c.eu ? "eu" : ""}"><b>${ord(i + 1)}</b><img src="${c.id === "classico" ? "hipopotamo.webp" : `loja/a-${c.id}.webp`}" alt=""><span>${esc(curto(c.nome))}</span></li>`).join(""), podio = `<ol class="rc-ord">${ordem}</ol>`;
    if (g.f) {
      const e = Math.max(0, 4 - p), nv = e ? AK.ganhou("race", g.f, e) : 0, r = AK.end("race", 0, { rank: false, src: "corrida", coins: Math.min(20, nv * (1 + Math.ceil(g.f / 8))) }); quadro(AK.overFase(r, { e, t: p === 1 ? "Você venceu!" : p <= 3 ? `${ord(p)} lugar!` : `Chegou em ${ord(p)}`, sub: `${det}.${e ? "" : " Suba ao pódio para liberar a próxima prova."}`, prox: e && g.f < NF ? `data-rc2="fase:${g.f + 1}"` : "", again: `data-rc2="fase:${g.f}"`, mapa: `data-rc2="menu"` }).replace('<ul class="ak-l">', podio + '<ul class="ak-l">'));
    } else {
      const v = (p === 1 ? 100 + g.n * 10 : p === 2 ? 50 : p === 3 ? 25 : 0) + g.mel * 2 + (g.ok ? 20 : 0); g.pts = Math.min(9999, g.pts + v); if (p === 1) { g.vit++; AK.max("vit", g.vit) } else g.vidas--;
      if (g.vidas > 0) quadro(`<div class="ak-over${p === 1 ? " festa" : ""}"><h3>${p === 1 ? "Você venceu!" : `${ord(p)} lugar: perdeu uma vida`}</h3><p class="ak-nx">${det}. <b>+${v} pontos</b></p>${podio}<div class="cg-menu-a"><button class="btn" data-rc2="segue">Próxima corrida</button></div></div>`);
      else { const r = AK.end("race", g.pts, { src: "corrida", coins: Math.min(20, Math.floor(g.pts / 80)) }); quadro(AK.over(r, { t: "Fim da Maratona", sub: `${g.vit} ${g.vit === 1 ? "vitória" : "vitórias"} em ${g.n} ${g.n === 1 ? "corrida" : "corridas"}`, again: `data-rc2="maratona"` })) }
    }
  }
  function quadro(h) { const o = $("#rc-ov"); if (o) { o.className = "ar-ov mg-ov"; o.innerHTML = h; o.hidden = false } }
  function pausa(on) { if (!G) return; if (on && (G.st === "corre" || G.st === "luz")) { G.vst = G.st; G.st = "pausa"; G.segura = false; quadro(`<div class="ak-over"><h3>Pausado</h3><div class="cg-menu-a"><button class="btn" data-rc2="volta">Continuar</button></div></div>`) } else if (!on && G.st === "pausa") { G.st = G.vst; ui() } }
  function ui() { const o = $("#rc-ov"); if (o && G && (G.st === "corre" || G.st === "luz")) o.hidden = true }
  function placar() { const a = $("#rc-pos"), b = $("#rc-ds"), p = $("#rc-pt"); if (a) a.textContent = ord(G.pos); if (b) b.textContent = `${Math.max(0, Math.ceil(G.X.m - G.eu.x / M))} m`; if (p) p.textContent = num(G.pts) }

  /* ---------- desenho ---------- */
  const CENA = {
    savana: { a: "#7fd0f7", b: "#ffe9b0", m1: "#d6b062", m2: "#b98f3f", p: ["#c98f4a", "#bd8341"], l: "#f0d79b" }, neve: { a: "#8cc4f0", b: "#f2f9ff", m1: "#c3d9ef", m2: "#9dbbdb", p: ["#e8f1fa", "#d9e7f5"], l: "#a9c4df" },
    vulcao: { a: "#2c1230", b: "#d9502c", m1: "#5b2436", m2: "#3f1828", p: ["#5a4350", "#4e3945"], l: "#ff9a4a" }, lua: { a: "#070820", b: "#3a2478", m1: "#6a609c", m2: "#544b86", p: ["#a49dc9", "#978fbf"], l: "#e0dcf5" },
  };
  const chaoY = i => TOP + (i + 1) * LH - 9;
  function fundo(c, X, cam) {
    const K = CENA[X.mundo], g = c.createLinearGradient(0, 0, 0, TOP); g.addColorStop(0, K.a); g.addColorStop(1, K.b); c.fillStyle = g; c.fillRect(0, 0, W, H); const bola = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }, laco = (p, v, n, fn) => { const T = Math.ceil((W + 200) / p) * p; for (let i = 0; i * p < T; i++) { const j = i, x = ((j * p - cam * v) % T + T) % T - 100; fn(x, j) } };
    if (X.mundo === "lua") { for (let i = 0; i < 50; i++) bola((i * 137) % W, (i * 53) % TOP, 1 + i % 3 * .3, "rgba(255,255,255,.8)"); bola(W * .78, TOP * .34, 26, "#3f86d8"); c.fillStyle = "#6fcf8a"; c.beginPath(); c.ellipse(W * .78 - 7, TOP * .3, 10, 7, .4, 0, 7); c.ellipse(W * .78 + 9, TOP * .44, 8, 5, -.3, 0, 7); c.fill() } else if (X.mundo !== "vulcao") bola(W * .82, TOP * .3, 17, "#fff4bd");
    c.fillStyle = K.m1; c.beginPath(); c.moveTo(0, TOP); for (let x = 0; x <= W + 10; x += 14) c.lineTo(x, TOP - 14 - 24 * (.5 + .5 * Math.sin((x + cam * .08) / 74))); c.lineTo(W, TOP); c.fill();
    if (X.mundo === "vulcao") laco(380, .1, 0, x => { c.fillStyle = "#43182a"; c.beginPath(); c.moveTo(x - 90, TOP); c.lineTo(x - 16, TOP - 74); c.lineTo(x + 16, TOP - 74); c.lineTo(x + 90, TOP); c.fill(); c.fillStyle = "#ff7a2e"; c.beginPath(); c.moveTo(x - 16, TOP - 74); c.lineTo(x + 16, TOP - 74); c.lineTo(x + 7, TOP - 44); c.lineTo(x, TOP - 58); c.lineTo(x - 8, TOP - 36); c.fill() });
    laco(118, .3, 0, (x, i) => { const y = TOP; if (X.mundo === "savana") { c.strokeStyle = "#6b4423"; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y - 34); c.stroke(); c.fillStyle = i % 2 ? "#6f8f2f" : "#7f9f3a"; c.beginPath(); c.ellipse(x + 3, y - 38, 27, 10, 0, 0, 7); c.fill() } else if (X.mundo === "neve") for (const [d, w] of [[0, 17], [-13, 12], [-25, 8]]) { c.fillStyle = "#2f7a62"; c.beginPath(); c.moveTo(x - w, y + d); c.lineTo(x, y + d - 20); c.lineTo(x + w, y + d); c.fill() } else if (X.mundo === "vulcao") { c.fillStyle = "#2f1420"; c.beginPath(); c.moveTo(x - 22, y); c.lineTo(x - 6, y - 26); c.lineTo(x + 8, y - 12); c.lineTo(x + 22, y); c.fill() } else { c.fillStyle = K.m2; c.beginPath(); c.ellipse(x, y, 28, 9 + i % 3 * 3, 0, Math.PI, 0); c.fill() } });
    // arquibancada: torcida andando junto com a pista
    laco(15, .62, 0, (x, i) => { const y = TOP - 7 + (i % 2) * 5 - Math.abs(Math.sin((G ? G.t : 0) * 5 + i)) * 2; bola(x, y, 5.4, ["#ef6a6a", "#f5d451", "#6aa6ef", "#fff", "#7fd48a", "#c98af0"][i * 7 % 6]) }); c.fillStyle = "#26304f"; c.fillRect(0, TOP - 4, W, 6);
    const N = 5; for (let i = 0; i < N; i++) { c.fillStyle = K.p[i % 2]; c.fillRect(0, TOP + 2 + i * LH, W, LH + 1); c.fillStyle = K.l; c.globalAlpha = .7; c.fillRect(0, TOP + 2 + i * LH, W, 2); c.globalAlpha = .16; for (let x = -(cam % 120); x < W; x += 120) c.fillRect(x, TOP + 12 + i * LH + (i % 3) * 9, 34, 3); c.globalAlpha = 1 } c.fillStyle = K.m2; c.fillRect(0, TOP + 2 + N * LH, W, H);
  }
  function hipo(c, sk, x, y, w, d, o = {}) { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); const s = o.sq || 0; c.scale(1 + s * .5, 1 - s); if (!AK.por(c, sk, 0, 0, w, d)) { c.fillStyle = "#94a3b8"; c.beginPath(); c.arc(0, -w / 2, w / 2, 0, 7); c.fill() } c.restore() }
  function obst(c, o, x, y, t) {
    const w = o.w; if (o.t === "tronco") { c.fillStyle = "#7c4a21"; c.beginPath(); c.arc(x + 13, y - 12, 13, 0, 7); c.fill(); c.strokeStyle = "#d9a066"; c.lineWidth = 2; for (const r of [4, 8.5]) { c.beginPath(); c.arc(x + 13, y - 12, r, 0, 6); c.stroke() } }
    else if (o.t === "pedra") { c.fillStyle = "#67748a"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 3, y - 24, x + w * .5, y - 24); c.quadraticCurveTo(x + w, y - 22, x + w, y); c.fill(); c.fillStyle = "rgba(255,255,255,.25)"; c.beginPath(); c.ellipse(x + 13, y - 17, 7, 3, -.4, 0, 7); c.fill() }
    else if (o.t === "boneco") { c.fillStyle = "#fff"; c.strokeStyle = "#9db7d2"; c.lineWidth = 1.5; for (const [a, r] of [[-11, 13], [-29, 9]]) { c.beginPath(); c.arc(x + 14, y + a, r, 0, 7); c.fill(); c.stroke() } c.fillStyle = "#f28a2e"; c.beginPath(); c.moveTo(x + 13, y - 30); c.lineTo(x + 2, y - 27); c.lineTo(x + 13, y - 26); c.fill(); c.fillStyle = "#222"; c.fillRect(x + 10, y - 34, 2.5, 2.5) }
    else if (o.t === "meteoro") { c.fillStyle = "#6b5f8f"; c.beginPath(); c.arc(x + 17, y - 14, 16, 0, 7); c.fill(); c.fillStyle = "#4c426c"; for (const [a, b, r] of [[12, -19, 4], [22, -10, 5], [13, -7, 3]]) { c.beginPath(); c.arc(x + a, y + b, r, 0, 7); c.fill() } }
    else if (o.t === "brasa") { for (const [k, s] of [["#ff5a1f", 1], ["#ffc23d", .6]]) { c.fillStyle = k; c.beginPath(); c.moveTo(x + 20 - 20 * s, y); for (let i = 0; i < 4; i++) { const a = x + 20 + (-15 + i * 10) * s; c.lineTo(a, y - (17 + Math.sin(t * 9 + i * 2) * 6) * s); c.lineTo(a + 5 * s, y - 7 * s) } c.lineTo(x + 20 + 20 * s, y); c.fill() } }
    else if (o.t === "poca") { c.fillStyle = "#7a5326"; c.beginPath(); c.ellipse(x + w / 2, y + 1, w / 2, 7, 0, 0, 7); c.fill(); c.fillStyle = "#94683a"; c.beginPath(); c.ellipse(x + w / 2 - 8, y - 1, w / 4, 3, 0, 0, 7); c.fill() }
    else if (o.t === "gelo") { c.fillStyle = "#8fd8f7"; c.beginPath(); c.ellipse(x + w / 2, y + 1, w / 2, 7, 0, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 24, y - 1); c.lineTo(x + 40, y + 3); c.stroke() }
    else if (o.t === "buraco") { const L = G.X.mundo === "vulcao"; c.fillStyle = L ? "#ff6a1f" : "#1a1626"; c.beginPath(); c.ellipse(x + w / 2, y + 1, w / 2 - 2, 8, 0, 0, 7); c.fill(); c.fillStyle = L ? "#ffd23f" : "#000"; c.beginPath(); c.ellipse(x + w / 2, y + 3, w / 2 - 12, 4, 0, 0, 7); c.fill() }
    else if (o.t === "seta") { c.fillStyle = "#1d6ff0"; c.fillRect(x, y - 6, w, 12); c.fillStyle = "#ffe27a"; for (let i = 0; i < 3; i++) { const a = x + 8 + i * 17 + (t * 30 % 17) * .4; c.beginPath(); c.moveTo(a, y - 5); c.lineTo(a + 8, y); c.lineTo(a, y + 5); c.lineTo(a + 4, y); c.fill() } }
  }
  function melancia(c, x, y) { for (const [r, k] of [[11, "#1f8a4c"], [9.2, "#c9f7d3"], [7.8, "#ff4f6d"]]) { c.fillStyle = k; c.beginPath(); c.arc(x, y - 3, r, 0, Math.PI); c.fill() } }
  function desenha() {
    const cv = $("#rc-cv"); if (!cv || !G) return; const c = cv.getContext("2d"), d = cv.width / W, g = G; c.setTransform(d, 0, 0, d, 0, 0); const foco = Math.min(g.eu.x, g.X.m * M + 40) - W * .3; g.cam += (foco - g.cam) * (g.t < .1 ? 1 : .16); if (g.shake > 0 && !mgReduce()) c.translate((Math.random() - .5) * 14 * g.shake, (Math.random() - .5) * 10 * g.shake);
    const cam = g.cam, sx = x => x - cam; fundo(c, g.X, cam + 1000); const fim = sx(g.X.m * M), q = 8; for (const [x, a] of [[sx(18), .8], [fim + 10, 1]]) if (x > -30 && x < W + 30) { if (a < 1) { c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(x, TOP + 2, 4, LH * 5) } else { for (let r = 0; r * q < LH * 5; r++) for (let k = 0; k < 3; k++) { c.fillStyle = (r + k) % 2 ? "#15181f" : "#fff"; c.fillRect(x + k * q, TOP + 2 + r * q, q, Math.min(q, LH * 5 - r * q)) } } }
    const yE = TOP + 2 + 2 * LH; c.fillStyle = "rgba(255,226,122,.2)"; c.fillRect(0, yE, W, LH); c.fillStyle = "#ffd84a"; c.fillRect(0, yE, 4, LH);
    for (const r of g.C) {
      const y = chaoY(r.i); for (const o of g.T) { const x = sx(o.x); if (x < -100 || x > W + 60) continue; if (o.t === "mel") { if (r.eu && !g.pega.has(o)) melancia(c, x, y - o.y + Math.sin(g.t * 5 + o.x) * 2) } else obst(c, o, x, y, g.t) }
      const x = sx(r.x); if (x < -60) { continue } if (x > W + 60) continue; const w = LH * .92, no = r.y <= 0, an = r.v > .4 && no && g.st !== "luz", fz = r.x * .055 + r.fase; c.fillStyle = `rgba(0,0,0,${Math.max(.1, .3 - r.y / 400)})`; c.beginPath(); c.ellipse(x, y + 2, w * .42 - Math.min(9, r.y / 9), 5, 0, 0, 7); c.fill(); if (r.seta > 0 || r.turbo) { c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = x - w * .55 - (g.t * 200 + i * 23) % 26; c.beginPath(); c.moveTo(a, y - 12 - i * 11); c.lineTo(a - 16, y - 12 - i * 11); c.stroke() } }
      const sk = r.eu ? g.sk : { id: r.id, img: mgImg(imgDe(r.id)) }, pesc = r.escorrega && g.t - r.escorrega < .1 ? Math.sin(g.t * 20) * .12 : 0; hipo(c, sk, x, y - r.y - (an ? Math.abs(Math.sin(fz)) * 5 : 0), w, 1.2 * d, { rot: r.st > 0 ? Math.sin(r.st * 24) * .22 : r.y > 0 ? -.12 : an ? Math.sin(fz) * .06 + (r.turbo ? .1 : .04) + pesc : 0, sq: r.sq }); if (r.st > 0) { c.fillStyle = "#ffe27a"; for (let i = 0; i < 3; i++) { const a = g.t * 7 + i * 2.1; c.beginPath(); c.arc(x + Math.cos(a) * 15, y - w * 1.15 + Math.sin(a) * 4, 2.6, 0, 7); c.fill() } }
      for (const p of g.parts) if (p.l === r.i) { c.globalAlpha = Math.min(1, p.t * 2.4); c.fillStyle = p.k; c.beginPath(); c.arc(sx(p.x), y - p.y, 3, 0, 7); c.fill() } c.globalAlpha = 1;
    }
    const e = g.eu, ex = sx(e.x), ey = chaoY(e.i) - e.y - LH * 1.32; if (g.st !== "fim") { c.fillStyle = "#ffd84a"; c.beginPath(); c.moveTo(ex - 6, ey - 6); c.lineTo(ex + 6, ey - 6); c.lineTo(ex, ey + 2); c.fill() }
    // mapa da prova
    const x0 = 16, x1 = W - 16; c.fillStyle = "rgba(8,12,34,.55)"; c.beginPath(); c.roundRect ? c.roundRect(x0 - 8, 8, x1 - x0 + 16, 16, 8) : c.rect(x0 - 8, 8, x1 - x0 + 16, 16); c.fill(); for (const r of [...g.C.filter(r => !r.eu), g.eu]) { c.fillStyle = r.eu ? "#ffd84a" : "rgba(255,255,255,.8)"; c.beginPath(); c.arc(x0 + (x1 - x0) * Math.min(1, r.x / (g.X.m * M)), 16, r.eu ? 6 : 4, 0, 7); c.fill() }
    // energia
    const bw = Math.min(170, W * .34), by = H - 20; c.fillStyle = "rgba(8,12,34,.7)"; c.beginPath(); c.roundRect ? c.roundRect(10, by - 2, bw + 4, 15, 8) : c.rect(10, by - 2, bw + 4, 15); c.fill(); c.fillStyle = e.seca > 0 ? "#ef4444" : e.en > 30 ? "#4ade80" : "#fbbf24"; c.beginPath(); c.roundRect ? c.roundRect(12, by, Math.max(9, bw * e.en / 100), 11, 6) : c.rect(12, by, bw * e.en / 100, 11); c.fill(); c.fillStyle = "#fff"; c.font = `700 11px "Chakra Petch",system-ui`; c.textAlign = "left"; c.strokeStyle = "rgba(8,12,34,.8)"; c.lineWidth = 3; c.strokeText("Fôlego", 20, by + 9.5); c.fillText("Fôlego", 20, by + 9.5);
    if (g.maratona) { c.textAlign = "right"; c.font = `800 13px "Chakra Petch",system-ui`; for (let i = 0; i < 3; i++) { const hx = W - 20 - i * 20, on = i < g.vidas; c.fillStyle = on ? "#ff5c74" : "rgba(255,255,255,.25)"; c.beginPath(); c.moveTo(hx, by + 11); c.bezierCurveTo(hx - 14, by + 1, hx - 6, by - 6, hx, by + 1); c.bezierCurveTo(hx + 6, by - 6, hx + 14, by + 1, hx, by + 11); c.fill() } }
    c.textAlign = "center"; c.lineJoin = "round"; for (const p of g.pops) { c.font = `800 ${p.g ? 25 : 16}px "Chakra Petch",system-ui`; c.globalAlpha = Math.min(1, p.t * 2.4); const x = p.g ? W / 2 : Math.max(60, Math.min(W - 60, sx(p.x))), y = p.g ? TOP - 20 : chaoY(p.l) - LH * 1.5 - (.9 - p.t) * 22; c.strokeStyle = "rgba(8,12,34,.8)"; c.lineWidth = 5; c.strokeText(p.s, x, y); c.fillStyle = p.k; c.fillText(p.s, x, y) } c.globalAlpha = 1;
    if (g.st === "luz" || (g.st === "corre" && g.tc < .6)) { const v = g.st === "corre", n = Math.min(3, Math.floor(g.luz)); c.fillStyle = "rgba(8,12,34,.8)"; c.beginPath(); c.roundRect ? c.roundRect(W / 2 - 70, 34, 140, 48, 16) : c.rect(W / 2 - 70, 34, 140, 48); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = v ? "#4ade80" : i < n ? "#ef4444" : "rgba(255,255,255,.2)"; c.beginPath(); c.arc(W / 2 - 42 + i * 42, 58, 14, 0, 7); c.fill() } }
  }
  function fit() { const cv = $("#rc-cv"); if (!cv) return; const w = cv.parentElement.clientWidth || 360, mob = innerWidth < 760, h = Math.max(270, Math.min(innerHeight - (mob ? 330 : 400), mob ? w * 1.1 : w * .5)); W = mob ? 470 : 860; H = Math.round(W * h / w); LH = Math.max(44, Math.min(74, (H - 120) / 5)); TOP = H - LH * 5 - 26; const d = Math.min(2, devicePixelRatio || 1); cv.style.width = "100%"; cv.style.height = h + "px"; cv.width = Math.round(w * d); cv.height = Math.round(h * d) }
  function tela() {
    const g = G; root.innerHTML = `<div class="ar-game rc2 jogo"><div class="ar-hud"><button class="btn ghost sm" data-rc2="menu">✕ Sair</button><b class="cg-ttl">${g.f ? `${COPAS[Math.floor((g.f - 1) / 6)].n} · prova ${(g.f - 1) % 6 + 1}` : `${AK.dia ? "Desafio do dia" : "Maratona"} · corrida ${g.n}`}</b><div class="ar-sc"><span>Lugar</span><b id="rc-pos">1º</b></div><div class="ar-sc"><span>Faltam</span><b id="rc-ds">0 m</b></div>${g.maratona ? `<div class="ar-sc"><span>Pontos</span><b id="rc-pt">0</b></div>` : ""}<button class="iconbtn" data-rc2="pausa" aria-label="Pausar">⏸</button></div>
      <div class="ar-stage rc-pal${AK.completo("race") ? " luxo" : ""}"><canvas id="rc-cv" role="img" aria-label="Corrida de hipopótamos"></canvas><div class="ar-ov mg-ov" id="rc-ov" hidden></div></div>
      <div class="rc-bots"><button class="rc-bt" data-rcb="pulo">Pular<small>espaço</small></button><button class="rc-bt tb" data-rcb="turbo">Turbo<small>segure · seta →</small></button></div>
      <p class="pz-reg">Toque num botão assim que as luzes ficarem verdes para uma largada perfeita. Melancia enche o fôlego.</p>${AK.strip("race")}</div>`; fit(); placar(); AK.carrega(); g.C.forEach(x => mgImg(imgDe(x.id))); stopLoop = mgLoop($("#rc-cv"), passo, desenha, 120);
    root.querySelectorAll("[data-rcb]").forEach(b => { const k = b.dataset.rcb; b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId) } catch (er) { } bot(k, true) }); for (const v of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(v, () => bot(k, false)); b.addEventListener("contextmenu", e => e.preventDefault()) });
    $("#rc-cv").addEventListener("pointerdown", e => { e.preventDefault(); bot("pulo", true); setTimeout(() => bot("pulo", false), 120) });
  }

  /* ---------- Apostar (regras e prêmio iguais aos de sempre) ---------- */
  const AP = { n: 5, chips: [5, 10, 25, 50, 100], min: 5, max: 100, mult: 2 }, BP = ["classico", ...POOL];
  const saldo = () => { lg = lg || lgLoad(); return lg.goiabas || 0 }, stats = () => { lg = lg || lgLoad(); return lg.race = lg.race || { plays: 0, wins: 0, streak: 0, best: 0, net: 0 } }, serv = () => { const w = rcCarteira(); return !!w && !w.missing && !!user };
  function simula(rs, dt, keep) {
    const N = rs.length, pos = Array(N).fill(0), fin = Array(N).fill(null), sp = rs.map(() => ({ m: 1, left: 0, tir: .8 + Math.random() * .4 })), frames = []; let t = 0;
    while (fin.some(x => x === null) && t < 40) { for (let i = 0; i < N; i++) { if (fin[i] !== null) continue; const s = sp[i]; if (s.left <= 0) { s.m = .3 + Math.random() * 1.4; s.left = 1.5 + Math.random() * 2.5 } s.left -= dt; const v = (9.2 + rs[i].form * .3) * s.m * (pos[i] > 70 ? s.tir : 1), np = pos[i] + v * dt; if (np >= 100) fin[i] = t + dt * (100 - pos[i]) / (np - pos[i]); pos[i] = Math.min(100, np) } t += dt; if (keep) frames.push(pos.slice()) }
    return { order: rs.map((_, i) => i).sort((a, b) => (fin[a] ?? 99) - (fin[b] ?? 99)), frames };
  }
  const chances = rs => { const w = Array(rs.length).fill(0), K = 500; for (let k = 0; k < K; k++) w[simula(rs, .1).order[0]]++; return w.map(x => x / K) };
  function simulaPara(rs, win) { let s; for (let k = 0; k < 120; k++) { s = simula(rs, 1 / 60, true); if (s.order[0] === win) return s } const a = s.order[0]; s.frames = s.frames.map(f => { const g = f.slice(); [g[a], g[win]] = [g[win], g[a]]; return g }); s.order = s.order.map(i => i === a ? win : i === win ? a : i); return s }
  async function sorteia() {
    const b = B; b.rs = null; b.pick = null; b.falhou = false;
    if (serv()) { aposta(); const d = await walletCall("race_deal"); if (B !== b) return; if (!d || !Array.isArray(d.runners)) { b.falhou = true; return aposta() } b.round = d.id; b.rs = d.runners.map((r, i) => ({ id: BP.includes(r.id) ? r.id : "classico", nome: nome(r.id), form: r.form | 0, chance: +r.chance || 0, num: i + 1 })) }
    else { const L = BP.slice().sort(() => Math.random() - .5).slice(0, AP.n); let fs; do { fs = L.map(() => 1 + Math.floor(Math.random() * 5)) } while (new Set(fs).size < 3); b.rs = L.map((id, i) => ({ id, nome: nome(id), form: fs[i], num: i + 1 })); const ch = chances(b.rs); b.rs.forEach((r, i) => { r.chance = ch[i] }) }
    aposta();
  }
  function aposta() {
    const x = $("#rc-ap"); if (!x || !B) return; const b = B, s = stats(), bal = saldo(); if (bal >= AP.min) b.bet = Math.max(AP.min, Math.min(b.bet, AP.max, bal));
    if (!b.rs) { x.innerHTML = b.falhou ? `<p class="ar-tip">Não foi possível sortear os corredores agora.</p><div class="cg-menu-a"><button class="btn" data-rc2="sorteia">Tentar de novo</button></div>` : `<p class="ar-tip">Sorteando os corredores…</p>`; return }
    const ok = b.pick !== null && b.bet >= AP.min && b.bet <= bal, est = n => "★".repeat(n) + `<i>${"★".repeat(5 - n)}</i>`;
    x.innerHTML = `<p class="ar-tip">Seu saldo: <b>${gbI()} ${num(bal)}</b>. Acertou o vencedor, recebe o dobro. Errou, perde a aposta. Aposte só o que não vai fazer falta.</p>
      <div class="rc-list">${b.rs.map((r, i) => `<button class="rc-r${b.pick === i ? " on" : ""}" data-rc2="pick:${i}" aria-pressed="${b.pick === i}"><span class="rc-n">${r.num}</span><img src="${r.id === "classico" ? "hipopotamo.webp" : `loja/a-${r.id}.webp`}" alt=""><span class="rc-i"><b>${esc(r.nome)}</b><small class="rc-f" aria-label="Forma ${r.form} de 5">${est(r.form)}</small></span><span class="rc-p"><b>${Math.round(r.chance * 100)}%</b><small>chance</small></span></button>`).join("")}</div>
      <div class="rc-chips" role="group" aria-label="Valor da aposta">${AP.chips.map(c => `<button class="chip" data-rc2="bet:${c}" aria-pressed="${b.bet === c}"${c > bal ? " disabled" : ""}>${c}</button>`).join("")}</div>
      <div class="cg-menu-a"><button class="btn" data-rc2="vai"${ok ? "" : " disabled"}>Apostar ${b.bet} e largar</button><button class="btn ghost" data-rc2="sorteia">Outros corredores</button></div>
      <p class="ar-tip">${bal < AP.min ? `Você precisa de pelo menos ${AP.min} Enzola Coins. ` : ""}Corridas: ${s.plays} · Vitórias: ${s.wins} · Saldo das apostas: ${s.net > 0 ? "+" : ""}${s.net}</p>`;
  }
  async function vai() {
    const b = B, bal = saldo(); if (!b || !b.rs || b.ocup || b.pick === null || b.bet < AP.min || b.bet > bal) return; b.ocup = true; let F = null;
    if (serv()) { if (!b.round) { b.ocup = false; return } const { data, error } = await sb.rpc("race_bet", { p_round: b.round, p_pick: b.pick, p_bet: b.bet }); if (error) { b.ocup = false; toast(walletMsg(error)); if (B === b) sorteia(); return } F = { win: data.winner | 0, pay: data.pay | 0, wallet: data.wallet }; lg.goiabas = Math.max(0, bal - b.bet); if (B !== b) { if (F.wallet) walletApply(F.wallet); return } }
    else { lg.goiabas = bal - b.bet; lgSave(true) }
    if (window.sePlay) sePlay("race"); const sim = F ? simulaPara(b.rs, F.win) : simula(b.rs, 1 / 60, true), win = F ? F.win === b.pick : sim.order[0] === b.pick, pay = F ? F.pay : win ? b.bet * AP.mult : 0; b.ocup = false; b.round = null; b.pg = () => { b.pg = null; if (F) { if (F.wallet) walletApply(F.wallet) } else if (pay) lg.goiabas = (lg.goiabas || 0) + pay; const s = stats(); s.plays++; if (win) { s.wins++; s.streak++; s.best = Math.max(s.best || 0, s.streak) } else s.streak = 0; s.net += pay - b.bet; lgSave(true) };
    assiste(sim, win, pay);
  }
  function assiste(sim, win, pay) {
    const b = B, X = { mundo: um(COPAS).k }; root.innerHTML = `<div class="ar-game rc2 jogo"><div class="ar-hud"><button class="btn ghost sm" data-rc2="pular">Pular a corrida</button><b class="cg-ttl">Corrida com aposta</b><div class="ar-sc"><span>Aposta</span><b>${b.bet}</b></div><div class="ar-sc"><span>Seu corredor</span><b>nº ${b.rs[b.pick].num}</b></div></div><div class="ar-stage rc-pal"><canvas id="rc-cv" role="img" aria-label="Corrida de hipopótamos"></canvas><div class="ar-ov mg-ov" id="rc-ov" hidden></div></div><p class="cg-msg" id="rc-msg" aria-live="polite">Preparar…</p></div>`; fit();
    let t = -1.8, dead = 0; b.fr = 0; b.pula = () => { t = 99 }; b.rs.forEach(r => mgImg(imgDe(r.id)));
    stopLoop = mgLoop($("#rc-cv"), dt => { t += dt; if (t > 0) b.fr = Math.min(sim.frames.length - 1, Math.floor(t * 60)); if (b.fr >= sim.frames.length - 1 && !dead) { dead = 1; if (b.pg) b.pg(); AK.snd(win ? "vitoria" : "mundo"); const v = b.rs[sim.order[0]]; if (win && typeof confetti === "function" && !mgReduce()) confetti(); $("#rc-msg").textContent = `Venceu ${v.nome}.`; depois(() => quadro(`<div class="ak-over${win ? " festa" : ""}"><h3>${win ? "Seu hipopótamo ganhou!" : "Não foi dessa vez"}</h3><p class="ak-nx">Venceu <b>${esc(v.nome)}</b> (nº ${v.num}).</p><ol class="rc-ord">${sim.order.map((i, k) => `<li class="${i === b.pick ? "eu" : ""}"><b>${ord(k + 1)}</b><img src="${b.rs[i].id === "classico" ? "hipopotamo.webp" : `loja/a-${b.rs[i].id}.webp`}" alt=""><span>${esc(curto(b.rs[i].nome))}</span></li>`).join("")}</ol><p class="ak-co">${win ? `+${pay}` : `−${b.bet}`} Enzola Coins</p><div class="cg-menu-a"><button class="btn" data-rc2="apostas">Voltar às apostas</button></div></div>`), 900) } }, () => {
      const cv = $("#rc-cv"); if (!cv) return; const c = cv.getContext("2d"), d = cv.width / W, P = sim.frames[b.fr] || sim.frames[0], A = b.fr ? sim.frames[b.fr - 1] : P, m = P[b.pick], pw = 1500, cam = Math.max(-40, Math.min(pw - W * .72, m / 100 * pw - W * .4)); c.setTransform(d, 0, 0, d, 0, 0); fundo(c, X, cam + 1000); const fx = pw - cam + 14; for (let r = 0; r * 8 < LH * 5; r++) for (let k = 0; k < 3; k++) { c.fillStyle = (r + k) % 2 ? "#15181f" : "#fff"; c.fillRect(fx + k * 8, TOP + 2 + r * 8, 8, 8) } c.fillStyle = "rgba(255,226,122,.22)"; c.fillRect(0, TOP + 2 + b.pick * LH, W, LH);
      b.rs.forEach((r, i) => { const x = Math.max(24, Math.min(W - 18, P[i] / 100 * pw - cam)), y = chaoY(i), v = P[i] - A[i], w = LH * .92; c.fillStyle = "rgba(0,0,0,.28)"; c.beginPath(); c.ellipse(x, y + 2, w * .42, 5, 0, 0, 7); c.fill(); hipo(c, { id: r.id, img: mgImg(imgDe(r.id)) }, x, y - (v > 0 ? Math.abs(Math.sin(P[i] * .9 + i)) * 5 : 0), w, 1.2 * d, { rot: v > 0 ? Math.sin(P[i] * .9 + i) * .06 + .04 : 0 }); c.fillStyle = i === b.pick ? "#ffd84a" : "rgba(255,255,255,.9)"; c.beginPath(); c.arc(13, y - LH / 2 + 8, 10, 0, 7); c.fill(); c.fillStyle = "#1a2040"; c.font = `800 13px "Chakra Petch",system-ui`; c.textAlign = "center"; c.fillText(r.num, 13, y - LH / 2 + 12.5) });
      if (t < 0) { const n = Math.min(3, Math.floor((t + 1.8) / .6) + 1); c.fillStyle = "rgba(8,12,34,.8)"; c.beginPath(); c.roundRect ? c.roundRect(W / 2 - 70, 28, 140, 48, 16) : c.rect(W / 2 - 70, 28, 140, 48); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = i < n ? "#ef4444" : "rgba(255,255,255,.2)"; c.beginPath(); c.arc(W / 2 - 42 + i * 42, 52, 14, 0, 7); c.fill() } } else if (!dead) { const l = P.indexOf(Math.max(...P)), g = $("#rc-msg"), s = `Na frente: nº ${b.rs[l].num}, ${b.rs[l].nome}`; if (g && g.textContent !== s) g.textContent = s }
    }, 60);
  }

  /* ---------- menu ---------- */
  function menu() {
    if (B && B.pg) B.pg(); para(); AK.sair(); G = null; const c = cfg(), ch = (k, v) => `<button class="chip" aria-pressed="${c.aba === k}" data-rc2="aba:${k}">${v}</button>`, sk = AK.skin("hipopotamo.webp"); B = c.aba === "aposta" ? { rs: null, pick: null, bet: B ? B.bet : 10, falhou: false } : null;
    root.innerHTML = `<div class="ar-game rc2">${mgHud("Corrida", [["Recorde", "rc-rec", num(hubBest("race"))]])}<div class="ak-abas" role="group" aria-label="Modo de jogo">${ch("copas", "Copas")}${ch("maratona", "Maratona")}${ch("aposta", "Apostar")}</div>
      ${c.aba === "copas" ? AK.mapa("race", COPAS.map(x => [x.n, x.c, 6]), "data-rc2", tag) : c.aba === "maratona" ? `<div class="mm-menu"><img class="rc-heroi" src="${sk.id === "classico" ? "hipopotamo.webp" : imgDe(sk.id)}" alt="Seu hipopótamo"><p class="ar-tip">Uma corrida atrás da outra, cada vez mais difícil. Você tem 3 vidas: quem não chega em 1º perde uma. Vale recorde, medalha e ranking.</p><button class="btn mm-vai" data-rc2="maratona">Correr</button></div>` : `<div id="rc-ap" class="rc-ap"></div>`}${c.aba === "aposta" ? "" : AK.strip("race")}</div>`; if (B) sorteia();
  }
  function mount(e) { root = e; if (cfg().aba === "aposta") lsSet("rc-cfg", { ...cfg(), aba: "copas" }); if (AK.dia) larga({}); else menu(); AK.carrega() }
  document.addEventListener("keydown", e => { if (!G || !$("#rc-cv") || $("#modal").innerHTML || (e.target.closest && e.target.closest("input,textarea"))) return; const k = [" ", "ArrowUp", "w", "W"].includes(e.key) ? "pulo" : ["ArrowRight", "d", "D", "Shift"].includes(e.key) ? "turbo" : ""; if (k) { if (e.key === " " && !$("#rc-ov").hidden) return; e.preventDefault(); if (!e.repeat) bot(k, true) } else if (e.key === "p" || e.key === "P") pausa(G.st !== "pausa") });
  document.addEventListener("keyup", e => { if (!G || !$("#rc-cv")) return; if (["ArrowRight", "d", "D", "Shift"].includes(e.key)) bot("turbo", false); else if ([" ", "ArrowUp", "w", "W"].includes(e.key)) bot("pulo", false) });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pausa(true) }); addEventListener("ak-pausa", () => pausa(true)); addEventListener("resize", () => { if ($("#rc-cv")) fit() });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-rc2]"); if (!b || !root || !root.isConnected) return; b.blur(); const [a, v] = b.dataset.rc2.split(":");
    if (a === "aba") { lsSet("rc-cfg", { ...cfg(), aba: v }); menu() } else if (a === "fase") { root.scrollTop = 0; larga({ f: +v }) } else if (a === "maratona") { root.scrollTop = 0; larga({}) } else if (a === "segue" && G) larga({ n: G.n + 1, segue: { pts: G.pts, vidas: G.vidas, vit: G.vit } });
    else if (a === "menu" || a === "apostas") menu(); else if (a === "pausa") pausa(G && G.st !== "pausa"); else if (a === "volta") pausa(false); else if (a === "pular") { if (B && B.pula) B.pula() }
    else if (a === "pick" && B) { B.pick = +v; aposta() } else if (a === "bet" && B) { B.bet = +v; aposta() } else if (a === "sorteia" && B) sorteia(); else if (a === "vai") vai();
  });
  AR_EXT.race = { passo, mount, stop() { if (B && B.pg) B.pg(); para(); AK.sair(); G = B = null; root = null }, get dbg() { return G }, get apo() { return B }, bot, prova };
})();
