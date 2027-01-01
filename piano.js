/* Jogos Enzola — Piano do Enzola (Minigames), no estilo "Piano Tiles", com todas as músicas do site.
   As partituras (piano-notas.js) foram tiradas das batidas de cada mp3: cada tecla cai no tempo certo da música.
   Nível da nota: 0 entra em todas as dificuldades, 1 no Normal e no Difícil, 2 só no Difícil.
   O relógio do jogo é o da música (segundos dentro do mp3). Progresso: aparelho + conta (game_saves, jogo "piano"). */
(function () {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2, FH = '"Baloo 2","Chakra Petch","Figtree",system-ui,sans-serif';
  const DIF = { f: { n: "Fácil", lv: 0, v: 5, d: "Só as batidas principais. 5 vidas." }, n: { n: "Normal", lv: 1, v: 3, d: "Mais teclas. 3 vidas." }, d: { n: "Difícil", lv: 2, v: 1, d: "Todas as notas. Errou, acabou!" } }, VEL = [1, 1.15, 1.3, 1.45];
  const EXTRA = [["story-calma", "Tarde Calma"], ["story-casorio", "O Casório"], ["story-danca", "Pista de Dança"], ["story-festa", "Festa do Enzola"], ["story-fogo", "Casa em Chamas"], ["story-heroi", "Enzola Herói"], ["story-misterio", "Mistério"], ["story-natal", "Natal do Enzola"], ["story-ninar", "Canção de Ninar"], ["story-praia", "Férias na Praia"]];
  const CAPA = { "a-pipa-do-vovo": "crianca", "batendo-palmas": "festeiro", "coracao-corinthiano": "esportista", "cosa-nostra": "cavalheiro", "e-hora-de-brincar": "palhaco", "hino-das-torcidas": "brasil", mandioca: "caipira", "marcha-do-barrigudinho": "rei", "marchinhas-carnaval-94": "folia", "muito-bem": "formado", "o-bom-menino": "coelho", "ritmo-de-festa": "aniversario", shalom: "mago", "show-de-alegria": "fone", "silvio-santos-vem-ai": "presidente", sorria: "flores", "pou-beach-volley": "boia", "pou-color-match": "colecionador", "pou-connect": "gamer", "pou-find-pou": "ninja", "pou-food-drop": "chef", "pou-food-swap": "capivara", "pou-free-fall": "ave", "pou-hill-drive": "cauboi", "pou-match-tap": "i-dado", "pou-pou-popper": "caramelo", "pou-pou-words": "i-abacaxi", "pou-sky-jump": "astronauta", "pou-water-hop": "pirata", entrada: "classico", fundo: "dourado", "story-calma": "i-goiaba", "story-casorio": "paixao", "story-danca": "funkeiro", "story-festa": "reveillon", "story-fogo": "i-fogo", "story-heroi": "heroi", "story-misterio": "bruxo", "story-natal": "noel", "story-ninar": "i-lua", "story-praia": "i-picole" };
  const NT = window.PIANO_N || {}, PL = typeof PLAYLIST !== "undefined" ? PLAYLIST : [];
  const SEC = [["Silvio Santos", PL.filter(p => !p[2])], ["Pou", PL.filter(p => p[2] === "pou")], ["Enzola Story", EXTRA], ["Jogos Enzola", [["entrada", "Abertura do site"], ["fundo", "Show do Enzolão"]]]].map(([n, L]) => [n, L.filter(l => NT[l[0]]).map(l => ({ id: l[0], n: l[1], sec: n }))]), MUS = SEC.flatMap(s => s[1]);
  const url = id => id === "fundo" ? "premios/audio/fundo.mp3" : `musica/${id}.mp3`, capa = id => `loja/a-${CAPA[id] || "classico"}.webp`;
  const notas = id => { let t = 0; return NT[id].split(" ").map(k => { const v = parseInt(k, 36); t += Math.floor(v / 3) / 100; return { t, lv: v % 3 } }) };
  const SVG = { volta: '<path d="M15 5l-7 7 7 7"/>', pausa: '<path d="M8.500 6v12M15.500 6v12"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', som: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 010 6M18 6.500a8 8 0 010 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>', sorte: '<path d="M4 7h3.500c5 0 4.500 10 9.500 10H20M4 17h3.500c1.700 0 2.700-1.100 3.400-2.500M13.100 9.500C13.900 8.100 15 7 17 7h3M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>' };
  const ico = n => `<svg class="st-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[n]}</svg>`, bt = (a, i, l, c = "") => `<button class="st-bt ${c}" data-pi="${a}" aria-label="${l}">${ico(i)}</button>`;
  const som = () => lsGet("ark-som") !== false, bSom = c => bt("som", som() ? "som" : "mudo", som() ? "Desligar o som" : "Ligar o som", c);
  const est = (n, c = "") => `<span class="st-es ${c}" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map(i => `<img src="story/${i <= n ? "estrela" : "estrela0"}.webp" alt="" style="--i:${i}">`).join("")}</span>`;
  let raiz = null, G = null, cv = null, x = null, W = 400, H = 800, PX = 1, para = null, dif = "f", au = null, soltaMic = 0;

  /* ---------- progresso: { música: { f: [pontos, estrelas, coroas], n: [...], d: [...] } } ---------- */
  const K = () => "ez-piano:" + (user ? user.id : "x"), le = () => { const s = lsGet(K()); return s && typeof s === "object" ? s : {} }, rec = (id, d) => (le()[id] || {})[d] || [0, 0, 0];
  const junta = (a, b) => { const o = {}; for (const { id } of MUS) for (const d in DIF) { const p = (a[id] || {})[d] || [], q = (b[id] || {})[d] || [], r = [0, 1, 2].map(i => Math.max(+p[i] || 0, +q[i] || 0)); if (r.some(Boolean)) (o[id] = o[id] || {})[d] = r } return o };
  const sobe = () => { if (user && sb) sb.from("game_saves").upsert({ user_id: user.id, game: "piano", data: le(), updated_at: new Date().toISOString() }).then(() => { }, () => { }) };
  async function nuvem() { if (!user || !sb) return; const k = K(); try { const { data, error } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "piano").maybeSingle(); if (error || k !== K()) return; const aq = junta(le(), {}), la = junta((data && data.data) || {}, {}), j = junta(aq, la), J = JSON.stringify(j); if (J !== JSON.stringify(aq)) { lsSet(k, j); if (raiz && $(".pi-menu")) menu(1) } if (J !== JSON.stringify(la)) sobe() } catch (e) { } }

  /* ---------- lista de músicas ---------- */
  function menu(so) {
    solta(); if (!so) nuvem(); const s = le(), tot = MUS.reduce((a, m) => a + rec(m.id, dif)[1], 0), y = so && raiz ? raiz.scrollTop : 0;
    raiz.innerHTML = `<div class="st pi-menu"><header class="pi-topo"><div class="st-topo"><button class="st-bt" data-ar="back" aria-label="Voltar aos minigames">${ico("volta")}</button><div></div>${bSom()}</div><div class="pi-tit"><h2>Piano do Enzola</h2><p>${MUS.length} músicas do site para tocar</p></div></header>
      <div class="pi-dif" role="group" aria-label="Dificuldade">${Object.entries(DIF).map(([k, d]) => `<button data-pi="dif:${k}" aria-pressed="${k === dif}">${d.n}</button>`).join("")}</div><p class="pi-dd">${DIF[dif].d}</p>
      <div class="pi-linha"><div class="st-prog"><img src="story/estrela.webp" alt=""><i><b style="transform:scaleX(${tot / (MUS.length * 3)})"></b></i><span>${tot}/${MUS.length * 3}</span></div><button class="pi-sorte" data-pi="sorte">${ico("sorte")} Sortear</button></div>
      ${SEC.map(([n, L]) => `<section class="pi-sec"><h3>${n}</h3><div class="pi-lista">${L.map(m => { const r = rec(m.id, dif); return `<button class="pi-mus" data-pi="toca:${m.id}"><span class="pi-disco"><img src="${capa(m.id)}" alt="" loading="lazy" decoding="async"></span><span class="pi-tx"><b>${esc(m.n)}</b><span>${est(r[1])}${r[2] ? `<span class="pi-cor" role="img" aria-label="${r[2]} de 3 coroas">${`<img src="piano/coroa.webp" alt="">`.repeat(r[2])}</span>` : ""}</span></span><em>${r[0] ? `<small>Recorde</small>${r[0]}` : ico("play")}</em></button>` }).join("")}</div></section>`).join("")}</div>`;
    if (so) raiz.scrollTop = y
  }

  /* ---------- partida ---------- */
  function monta(m, volta = 0) {
    const D = DIF[dif], L = notas(m.id).filter(n => n.lv <= D.lv), N = [], gaps = L.slice(1).map((n, i) => n.t - L[i].t).sort((a, b) => a - b), g = gaps[gaps.length >> 2] || .4; let u = -1, pu = -1;
    L.forEach((n, i) => {
      let l; do l = Math.random() * 4 | 0; while (l === u || (l === pu && Math.random() < .5)); pu = u; u = l; const prox = L[i + 1] ? L[i + 1].t - n.t : 9, o = { t: n.t, l, d: 0, st: 0, v: 0 };
      if (i && prox < 9 && prox > Math.max(.62, g * 1.6)) o.d = Math.min(1.8, prox - g * .55); N.push(o);
      if (dif === "d" && i > 24 && n.lv === 0 && !o.d && prox > .22 && Math.random() < .13) N.push({ ...o, l: (l + 2) % 4 })
    });
    const t0 = N[0].t; return { m, volta, N, n0: N.length, t0, fim: N[N.length - 1].t + N[N.length - 1].d, clk: t0, st: "espera", vidas: D.v, mxv: D.v, gap: g, pts: 0, seq: 0, mx: 0, ok: 0, estr: 0, P: [], GR: [], lf: [0, 0, 0, 0], tr: 0, ver: 0, t: 0, popE: 0, dedos: {}, par: 0, ultA: -1, slow: 1 }
  }
  function musica(m) { if (au && au.dataset.id === m.id) return; solaAu(); au = new Audio(); au.preload = "auto"; au.setAttribute("playsinline", ""); au.dataset.id = m.id; au.onerror = () => { if (au) au.ruim = 1 }; mediaSrc(au, url(m.id)) }
  function solaAu() { if (!au) return; const a = au; au = null; a.onerror = null; try { a.pause(); a.removeAttribute("src"); a.load() } catch (e) { } }
  const posA = t => { try { au.currentTime = Math.max(0, t) } catch (e) { } };
  const tocaA = () => { if (!au) return; au.muted = !som(); try { au.preservesPitch = false; au.playbackRate = VEL[G.volta] } catch (e) { } const p = au.play(); if (p && p.catch) p.catch(() => { if (au) au.ruim = 1 }) };
  function abre(m, volta = 0, antes) {
    if (para) para(); musica(m); au.ruim = 0; au.pause(); G = monta(m, volta); if (antes) { G.pts = antes.pts; G.mx = antes.mx; G.okA = (antes.okA || 0) + antes.ok; G.vidas = antes.vidas; G.coroas = volta - 1 } posA(G.t0);
    raiz.innerHTML = `<div class="st-palco pi-palco"><canvas id="pi-cv" role="img" aria-label="Piano do Enzola: ${esc(m.n)}"></canvas>${bt("pausa", "pausa", "Pausar", "a")}${bSom("b")}<div class="st-ov" id="pi-ov" hidden></div></div>`; document.body.classList.add("st-jogando");
    cv = $("#pi-cv"); x = cv.getContext("2d"); fit();
    cv.addEventListener("pointerdown", e => { e.preventDefault(); const r = cv.getBoundingClientRect(); aperta((e.clientX - r.left) / r.width * cv.width / PX - OX, (e.clientY - r.top) / r.height * H, e.pointerId) });
    const up = e => largou(e.pointerId); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerout", up); cv.addEventListener("contextmenu", e => e.preventDefault()); cv.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
    para = mgLoop(cv, step, draw, 120)
  }
  function solta() { if (para) para(); para = null; G = null; cv = x = null; solaAu(); document.body.classList.remove("st-jogando") }
  let OX = 0, LW = 400, LINHA = 600, TH = 150, V = 400;
  function fit() { if (!cv) return; const b = cv.parentElement, w = b.clientWidth, h = b.clientHeight; if (!w || !h) return; H = 800; W = H * w / h; LW = Math.min(W, 480); OX = (W - LW) / 2; const d = Math.min(2, devicePixelRatio || 1); PX = h * d / H; cv.width = Math.round(w * d); cv.height = Math.round(h * d); LINHA = H * .74; TH = 158; if (G) V = clamp(TH / G.gap * 1.06, 270, 620) }
  const yDe = n => LINHA - (n.t - G.clk) * V, ov = h => { const o = $("#pi-ov"); if (!o) return; o.hidden = !h; o.innerHTML = h || ""; const b = o.querySelector(".st-go"); if (b) b.focus({ preventScroll: true }) };
  const grito = (s, px, py, c = "#fff", z = 30) => { G.GR = G.GR.filter(p => p.y !== py); G.GR.push({ s, x: px, y: py, c, z, t: 0 }); if (G.GR.length > 5) G.GR.shift() };
  const faisca = (px, py, n, c) => { for (let i = 0; i < n; i++) G.P.push({ x: px + (Math.random() - .5) * 60, y: py + (Math.random() - .5) * 60, vx: (Math.random() - .5) * 340, vy: -Math.random() * 320, t: .6, c: c[i % c.length], r: 3 + Math.random() * 5 }) };
  function aperta(px, py, id) {
    if (!G || G.st === "pausa" || G.st === "fim") return; const l = Math.floor(px / (LW / 4)); if (l < 0 || l > 3) return; G.lf[l] = 1;
    if (G.st === "espera") { const n = G.N[0]; if (l !== n.l || Math.abs(py - LINHA) > TH) return; G.st = "joga"; tocaA(); acerta(n, id); return }
    /* a tecla mais baixa da coluna: vale tocar nela em qualquer altura ou na linha quando ela estiver chegando */
    let n = null; for (const q of G.N) { if (q.st || q.l !== l) continue; n = q; break } if (n) { const y = yDe(n), cima = y - TH / 2 - n.d * V; if (py > cima - TH * .55 && py < y + TH * 1.1 || (py > LINHA - TH && y > LINHA - TH * 1.7)) return acerta(n, id) }
    if (G.t - (G.ua || 0) < .2 || dif === "f") { G.seq = dif === "f" ? G.seq : 0; return } perde("TECLA ERRADA!", l, py)
  }
  function acerta(n, id) {
    const e = Math.abs(n.t - G.clk), y = yDe(n), cx = (n.l + .5) * LW / 4, p = e < .12 ? 3 : e < .28 ? 2 : 1; n.st = 1; n.ty = 0; G.ua = G.t; G.ok++; G.seq++; G.mx = Math.max(G.mx, G.seq); G.pts += p; if (n.d) { n.seg = id; G.dedos[id] = n } AK.vib(8);
    faisca(cx, Math.min(y, H - 60), p === 3 ? 12 : 5, ["#ffd43b", "#fff", "#c9b8ff"]); if (G.ok > 1) grito(p === 3 ? "PERFEITO" : p === 2 ? "BOA" : "OK", LW / 2, H * .3, p === 3 ? "#ffd43b" : "#fff", p === 3 ? 30 : 26);
    if (G.seq % 50 === 0) { G.pts += 20; AK.snd("poder"); grito(`${G.seq} SEGUIDAS! +20`, LW / 2, H * .4, "#7ee787", 34) }
  }
  function largou(id) { if (!G) return; const n = G.dedos[id]; if (!n) return; delete G.dedos[id]; n.seg = null }
  function perde(s, l, py) { if (G.ver > .45) return; G.vidas--; G.seq = 0; G.ver = .9; G.tr = 10; G.er = { l, y: py, t: .5 }; AK.snd("bate"); AK.vib([30, 30, 30]); grito(s, LW / 2, H * .36, "#ff8f9c", 34); if (G.vidas <= 0) acaba(false) }
  function step(dt) {
    if (!G) return; const g = G; g.t += dt; g.tr = Math.max(0, g.tr - dt * 30); g.ver = Math.max(0, g.ver - dt); g.popE = Math.max(0, g.popE - dt); if (g.er && (g.er.t -= dt) <= 0) g.er = null; for (let i = 0; i < 4; i++) g.lf[i] = Math.max(0, g.lf[i] - dt * 5);
    for (const p of g.P) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt } g.P = g.P.filter(p => p.t > 0); for (const p of g.GR) p.t += dt; g.GR = g.GR.filter(p => p.t < .6);
    if (g.st !== "joga") return;
    /* segue o relógio da música; se ela travar para carregar, as teclas esperam junto */
    const r = VEL[g.volta], ct = au && !au.ruim ? au.currentTime : null; if (ct != null) { if (ct !== g.ultA) { g.ultA = ct; g.par = 0 } else g.par += dt; if (g.par > .35 && !au.ended) { g.carrega = 1; return } g.carrega = 0; g.clk += dt * r; const e = ct + Math.min(g.par, .3) * r - g.clk; if (Math.abs(e) > .3) g.clk += e; else g.clk += e * Math.min(1, dt * 3) } else { g.carrega = 0; g.clk += dt * r }
    for (const n of g.N) { if (n.st === 1) { n.ty += dt; if (n.seg != null) { const f = clamp((g.clk - n.t) / n.d, 0, 1); if (f > n.v) { n.v = f } if (f >= 1) { const id = n.seg; n.seg = null; delete g.dedos[id]; g.pts += 3; faisca((n.l + .5) * LW / 4, LINHA - 20, 14, ["#7ee787", "#fff", "#ffd43b"]); grito("+3", (n.l + .5) * LW / 4, LINHA - 60, "#7ee787", 30) } } } else if (!n.st && yDe(n) - TH / 2 > H - 30) { n.st = 2; n.ty = 0; perde("PASSOU!", n.l, H - 60); if (!G || G.st !== "joga") return } }
    const k = (g.clk - g.t0) / (g.fim - g.t0), e = k >= .985 ? 3 : k >= .66 ? 2 : k >= .33 ? 1 : 0; if (e > g.estr) { g.estr = e; if (e < 3 && g.vidas < g.mxv) { g.vidas++; grito("+1 VIDA", LW / 2, H * .5, "#ff9fb5", 28) } if (!g.volta) { g.popE = 2; AK.snd("missao"); if (e < 3) grito(e === 1 ? "1 ESTRELA!" : "2 ESTRELAS!", LW / 2, H * .44, "#ffd43b", 38) } } if (g.clk > g.fim + .9) acaba(true)
  }
  function acaba(fez) {
    const g = G; g.st = "fim"; g.fez = fez; if (fez) AK.snd("vitoria"); if (au) { if (fez) setTimeout(() => { if (G === g && au) au.pause() }, 900); else au.pause() }
    const e = g.volta ? 3 : fez ? 3 : g.estr, co = fez ? g.volta : Math.max(0, g.volta - 1), s = le(), m = s[g.m.id] = s[g.m.id] || {}, a = m[dif] || [0, 0, 0], novo = g.pts > a[0]; m[dif] = [Math.max(a[0], g.pts), Math.max(a[1], e), Math.max(a[2], co)]; lsSet(K(), s); sobe();
    const notasOk = g.ok; try { if (typeof hubScore === "function" && g.pts) hubScore("piano", Math.min(9999, g.pts)) } catch (er) { } if (user && notasOk >= 16 && typeof mgEarn === "function") mgEarn("piano", Math.min(40, Math.round(notasOk / 8))); else if (window.sePlay) try { sePlay("piano") } catch (er) { }
    setTimeout(() => { if (G !== g) return; const mais = fez && g.volta < 3, i = MUS.findIndex(q => q.id === g.m.id), px = MUS[(i + 1) % MUS.length];
      ov(`<div class="st-av st-fim"><small>${esc(DIF[dif].n)}${g.volta ? `, ${String(VEL[g.volta]).replace(".", ",")}x mais rápido` : ""}</small><h3>${esc(g.m.n)}</h3>${est(e, "g")}<p class="pi-res"><b>${g.pts}</b> pontos${novo ? `<span>Novo recorde!</span>` : ""}</p><p>${fez ? g.volta ? `Você ganhou ${g.volta === 1 ? "uma coroa" : g.volta + " coroas"}!` : `${g.ok} de ${g.n0} teclas. Jogue mais rápido para ganhar uma coroa.` : `Você chegou a ${Math.round(clamp((g.clk - g.t0) / (g.fim - g.t0), 0, 1) * 100)}% da música. Maior sequência: ${g.mx}.`}</p><button class="st-go" data-pi="${mais ? "mais" : fez ? "toca:" + px.id : "denovo"}">${mais ? "Jogar mais rápido" : fez ? "Próxima música" : "Tentar de novo"}</button><div class="st-2">${fez ? `<button data-pi="denovo">De novo</button>` : ""}<button data-pi="menu">Músicas</button></div></div>`) }, fez ? 1100 : 700)
  }
  function pausa() { if (!G || G.st !== "joga") return; G.st = "pausa"; for (const k in G.dedos) { G.dedos[k].seg = null; delete G.dedos[k] } if (au) au.pause(); ov(`<div class="st-av st-fim"><h3>Pausado</h3><p>${esc(G.m.n)}</p><button class="st-go" data-pi="segue">${ico("play")} Continuar</button><div class="st-2"><button data-pi="denovo">Recomeçar</button><button data-pi="menu">Músicas</button></div></div>`) }
  /* volta um pouquinho antes para dar tempo de achar as teclas */
  function segue() { if (!G || G.st !== "pausa") return; ov(""); const t = Math.max(G.t0, G.clk - 1.6); G.clk = t; G.ultA = -1; G.par = 0; posA(t); G.st = "joga"; tocaA() }

  /* ---------- desenho ---------- */
  const FUN = [["#ffe0f0", "#c9a7ff"], ["#d5f3ff", "#8fb0ff"], ["#fff3c9", "#ffac8f"], ["#c9ffe6", "#5cc8d8"]], tx = (s, px, py, z, c, b = 7, al = "center") => { x.font = `800 ${z}px ${FH}`; x.textAlign = al; x.textBaseline = "middle"; if (b) { x.lineJoin = "round"; x.lineWidth = b; x.strokeStyle = "rgba(20,11,60,.85)"; x.strokeText(s, px, py) } x.fillStyle = c; x.fillText(s, px, py) }, img = (n, px, py, w, a = 1) => { const i = mgImg(n); if (!(i.complete && i.naturalWidth)) return; const h = w * i.naturalHeight / i.naturalWidth; x.globalAlpha = a; x.drawImage(i, px - w / 2, py - h / 2, w, h); x.globalAlpha = 1 };
  const rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r) };
  function tecla(n, y, c) {
    const a = n.l * c + 4, w = c - 8, h = TH - 6 + n.d * V, top = y - TH / 2 - n.d * V + 3; if (top > H || top + h < -10) return;
    if (n.st === 1) { const k = clamp(1 - n.ty * 3.2, 0, 1); if (n.d && (n.seg != null || n.ty < .25)) { x.fillStyle = "rgba(122,76,224,.35)"; rr(a, top, w, h, 16); x.fill(); const f = h - TH * .5, hh = TH * .5 + f * n.v; x.fillStyle = "#8f5cff"; rr(a, top + h - hh, w, hh, 16); x.fill(); x.fillStyle = "#ffd43b"; rr(a + 8, top + h - hh + 6, w - 16, 7, 4); x.fill() } else if (k > 0) { x.globalAlpha = k * .8; x.fillStyle = "#a57bff"; const s = (1 - k) * 12; rr(a - s, top - s, w + s * 2, h + s * 2, 18); x.fill(); x.globalAlpha = 1 } return }
    const gr = x.createLinearGradient(0, top, 0, top + h); if (n.st === 2) { gr.addColorStop(0, "#ff6a7c"); gr.addColorStop(1, "#c21f3e") } else { gr.addColorStop(0, "#43328f"); gr.addColorStop(.25, "#21174f"); gr.addColorStop(1, "#0f0930") } x.fillStyle = "rgba(20,11,60,.28)"; rr(a, top + 5, w, h, 16); x.fill(); x.fillStyle = gr; rr(a, top, w, h, 16); x.fill(); x.fillStyle = "rgba(255,255,255,.2)"; rr(a + 10, top + 8, w - 20, 7, 4); x.fill();
    if (n.d) { const m = a + w / 2; x.strokeStyle = "#ffd43b"; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(m, top + 34); x.lineTo(m, y - 8); x.stroke(); x.fillStyle = "#ffd43b"; x.beginPath(); x.arc(m, y + 8, 17, 0, TAU); x.fill(); x.fillStyle = "#21174f"; x.beginPath(); x.arc(m, y + 8, 8, 0, TAU); x.fill() }
  }
  function draw() {
    if (!G || !x) return; const g = G, c = LW / 4, fa = FUN[Math.min(3, g.volta ? 2 + (g.volta > 1) : Math.min(2, g.estr))]; x.setTransform(PX, 0, 0, PX, 0, 0);
    if (OX > 1) { const i = mgImg("piano/fundo.webp"); x.fillStyle = "#1b0d45"; x.fillRect(0, 0, W, H); if (i.complete && i.naturalWidth) { const s = Math.max(W / i.naturalWidth, H / i.naturalHeight); x.drawImage(i, (W - i.naturalWidth * s) / 2, H - i.naturalHeight * s, i.naturalWidth * s, i.naturalHeight * s) } }
    x.save(); x.translate(OX + (g.tr ? (Math.random() - .5) * g.tr : 0), 0); x.beginPath(); x.rect(OX > 1 ? 0 : -20, 0, OX > 1 ? LW : LW + 40, H); x.clip(); const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, fa[0]); bg.addColorStop(1, fa[1]); x.fillStyle = bg; x.fillRect(-20, 0, LW + 40, H);
    for (let i = 0; i < 4; i++) { if (i % 2) { x.fillStyle = "rgba(255,255,255,.16)"; x.fillRect(i * c, 0, c, H) } if (g.lf[i]) { x.fillStyle = `rgba(255,255,255,${g.lf[i] * .4})`; x.fillRect(i * c, 0, c, H) } if (i) { x.fillStyle = "rgba(84,52,170,.22)"; x.fillRect(i * c - 1, 0, 2, H) } }
    if (g.er) { x.globalAlpha = g.er.t * 1.4; x.fillStyle = "#ff4d63"; rr(g.er.l * c + 4, g.er.y - TH / 2, c - 8, TH, 16); x.fill(); x.globalAlpha = 1 } x.fillStyle = "rgba(255,255,255,.55)"; x.fillRect(0, LINHA + TH / 2 + 4, LW, 4);
    for (let i = g.N.length; i--;) { const n = g.N[i], y = yDe(n); if (y < -TH - n.d * V && !n.st) continue; if (n.st !== 0 && n.ty > .5 && n.seg == null && y - n.d * V > H) continue; tecla(n, y, c) }
    if (g.st === "espera") { const n = g.N[0], m = (n.l + .5) * c, k = 1 + Math.sin(g.t * 5) * .03; x.save(); x.translate(m, LINHA); x.scale(k, k); x.fillStyle = "#ffc22e"; rr(-c / 2 + 4, -TH / 2 + 3, c - 8, TH - 6, 16); x.fill(); x.fillStyle = "rgba(255,255,255,.45)"; rr(-c / 2 + 14, -TH / 2 + 11, c - 28, 7, 4); x.fill(); tx("TOCAR", 0, -6, Math.min(24, c * .23), "#3a1a00", 0); x.restore(); img("story/mao.webp", m + 14, LINHA + 62 + Math.sin(g.t * 5) * 6, 50) }
    for (const p of g.P) { x.globalAlpha = clamp(p.t * 2, 0, 1); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.fill() } x.globalAlpha = 1;
    /* Enzola aparece para comemorar a estrela */
    if (g.popE > 0) { const k = Math.min(1, (2 - g.popE) * 4, g.popE * 3), s = AK.skin(); x.save(); x.translate(LW + 96 - 156 * k, H * .6); x.rotate(-.12 + Math.sin(g.t * 9) * .05); if (s.img.complete && s.img.naturalWidth) { const w = 170, h = w * s.img.naturalHeight / s.img.naturalWidth; x.drawImage(s.img, -w / 2, -h / 2, w, h) } x.restore() }
    for (const p of g.GR) { const k = Math.min(1, p.t * 9); x.globalAlpha = clamp((.6 - p.t) * 4, 0, 1); x.save(); x.translate(p.x, p.y - p.t * 40); x.scale(.6 + k * .4, .6 + k * .4); tx(p.s, 0, 0, p.z, p.c, 8); x.restore() } x.globalAlpha = 1;
    if (g.ver) { x.fillStyle = `rgba(255,60,90,${g.ver * .22})`; x.fillRect(0, 0, LW, H) }
    /* painel de cima */
    const sg = x.createLinearGradient(0, 0, 0, 130); sg.addColorStop(0, "rgba(27,13,69,.75)"); sg.addColorStop(1, "rgba(27,13,69,0)"); x.fillStyle = sg; x.fillRect(-20, 0, LW + 40, 130);
    const bw = LW - 148, k = clamp((g.clk - g.t0) / (g.fim - g.t0), 0, 1); x.fillStyle = "rgba(10,5,34,.6)"; rr(74, 26, bw, 14, 7); x.fill(); if (k > .01) { x.fillStyle = "#ffc22e"; rr(76, 28, (bw - 4) * k, 10, 5); x.fill() } [.33, .66, 1].forEach((q, i) => img(g.volta ? "piano/coroa.webp" : g.estr > i ? "story/estrela.webp" : "story/estrela0.webp", 74 + bw * q - (i === 2 ? 8 : 0), 33, 30, g.volta && g.volta <= i ? .35 : 1));
    tx(String(g.pts), LW / 2, 78, 42, "#fff", 8); for (let i = 0; i < g.mxv; i++) img("story/coracao.webp", LW / 2 + (i - (g.mxv - 1) / 2) * 26, 114, 22, i < g.vidas ? 1 : .22); if (g.seq > 9) tx(g.seq + "x", LW - 14, 92, 24, "#ffd43b", 6, "right");
    if (g.st === "espera") { tx(g.m.n.length > 24 ? g.m.n.slice(0, 23) + "…" : g.m.n, LW / 2, 158, 24, "#fff", 7) } if (g.carrega) tx("Carregando a música…", LW / 2, H * .5, 24, "#fff", 7); x.restore()
  }

  /* ---------- cliques, teclado e tela ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-pi]"); if (!b || !raiz || !raiz.isConnected) return; const [a, v] = b.dataset.pi.split(":");
    if (a === "dif") { dif = v; lsSet("ez-piano-dif", v); menu(1); const n = raiz.querySelector(`[data-pi="dif:${v}"]`); if (n) n.focus({ preventScroll: true }) } else if (a === "toca") abre(MUS.find(m => m.id === v)); else if (a === "sorte") abre(MUS[Math.random() * MUS.length | 0]); else if (a === "menu") menu(); else if (a === "denovo") abre(G.m); else if (a === "mais") abre(G.m, G.volta + 1, G); else if (a === "pausa") { if (G && G.st === "espera") menu(); else pausa() } else if (a === "segue") segue();
    else if (a === "som") { lsSet("ark-som", !som()); if (au) au.muted = !som(); b.innerHTML = ico(som() ? "som" : "mudo"); b.setAttribute("aria-label", som() ? "Desligar o som" : "Ligar o som") }
  });
  const TEC = { d: 0, f: 1, j: 2, k: 3, 1: 0, 2: 1, 3: 2, 4: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
  document.addEventListener("keydown", e => { if (!G || !cv || e.repeat) return; if (e.key === "Escape") { e.preventDefault(); return G.st === "joga" ? pausa() : G.st === "pausa" ? segue() : 0 } const ov_ = $("#pi-ov"); if (ov_ && !ov_.hidden) return; if (G.st === "espera" && (e.key === " " || e.key === "Enter")) { e.preventDefault(); return aperta((G.N[0].l + .5) * LW / 4, LINHA, "k-") } const l = TEC[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (l == null) return; e.preventDefault(); aperta((l + .5) * LW / 4, LINHA, "k" + l) });
  document.addEventListener("keyup", e => { const l = TEC[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (l != null) largou("k" + l) });
  addEventListener("resize", () => { if (cv) fit() }); document.addEventListener("visibilitychange", () => { if (document.hidden) pausa() });
  AR_EXT.piano = {
    mount(el) { raiz = el; const d = lsGet("ez-piano-dif"); if (DIF[d]) dif = d; if (typeof musicMic === "function") { musicMic("piano", true); soltaMic = 1 } menu() },
    stop() { solta(); raiz = null; if (soltaMic && typeof musicMic === "function") { soltaMic = 0; musicMic("piano", false) } },
    get dbg() { return { G, MUS, abre, aperta, largou, step, acaba, yDe, LW, H, LINHA, TH, V, au } }
  };
})();
