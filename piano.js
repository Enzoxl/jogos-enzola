/* Jogos Enzola — Piano do Enzola (Minigames), no estilo "Piano Tiles", com todas as músicas do site.
   As partituras (piano-notas.js) vêm de cada música: nas trilhas do Enzola Story quem toca a melodia é o jogador (a base vem sem ela);
   nas gravações, as teclas caem nos ataques do som e o piano toca junto, no acorde certo. A coluna acompanha a melodia: grave à esquerda, agudo à direita.
   Nível da nota: 0 entra em todas as dificuldades, 1 no Normal e no Difícil, 2 só no Difícil.
   O relógio do jogo é o da música (segundos dentro do mp3). Progresso: aparelho + conta (game_saves, jogo "piano").
   Modos: versão curta (até 1min40), música completa (recorde separado, chave com "c" no fim), sem fim e desafio do dia.
   Rankings de amigos: geral "piano", um por música e dificuldade ("pi-<código>-<dificuldade>") e "pi-semfim". */
(function () {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2, FH = '"Baloo 2","Chakra Petch","Figtree",system-ui,sans-serif';
  const DIF = { f: { n: "Fácil", lv: 0, v: 5, d: "Só as batidas principais. 5 vidas." }, n: { n: "Normal", lv: 1, v: 3, d: "Mais teclas. 3 vidas." }, d: { n: "Difícil", lv: 2, v: 1, d: "Todas as notas. Errou, acabou!" } }, VEL = [1, 1.15, 1.3, 1.45];
  const EXTRA = [["story-calma", "Tarde Calma"], ["story-casorio", "O Casório"], ["story-danca", "Pista de Dança"], ["story-festa", "Festa do Enzola"], ["story-fogo", "Casa em Chamas"], ["story-heroi", "Enzola Herói"], ["story-misterio", "Mistério"], ["story-natal", "Natal do Enzola"], ["story-ninar", "Canção de Ninar"], ["story-praia", "Férias na Praia"]];
  const CAPA = { "a-pipa-do-vovo": "crianca", "batendo-palmas": "festeiro", "coracao-corinthiano": "esportista", "cosa-nostra": "cavalheiro", "e-hora-de-brincar": "palhaco", "hino-das-torcidas": "brasil", mandioca: "caipira", "marcha-do-barrigudinho": "rei", "marchinhas-carnaval-94": "folia", "muito-bem": "formado", "o-bom-menino": "coelho", "ritmo-de-festa": "aniversario", shalom: "mago", "show-de-alegria": "fone", "silvio-santos-vem-ai": "presidente", sorria: "flores", "pou-beach-volley": "boia", "pou-color-match": "colecionador", "pou-connect": "gamer", "pou-find-pou": "ninja", "pou-food-drop": "chef", "pou-food-swap": "capivara", "pou-free-fall": "ave", "pou-hill-drive": "cauboi", "pou-match-tap": "i-dado", "pou-pou-popper": "caramelo", "pou-pou-words": "i-abacaxi", "pou-sky-jump": "astronauta", "pou-water-hop": "pirata", entrada: "classico", fundo: "dourado", "story-calma": "i-goiaba", "story-casorio": "paixao", "story-danca": "funkeiro", "story-festa": "reveillon", "story-fogo": "i-fogo", "story-heroi": "heroi", "story-misterio": "bruxo", "story-natal": "noel", "story-ninar": "i-lua", "story-praia": "i-picole" };
  const NT = window.PIANO_N || {}, NM = window.PIANO_M || {}, PL = typeof PLAYLIST !== "undefined" ? PLAYLIST : [];
  const SEC = [["Silvio Santos", PL.filter(p => !p[2])], ["Pou", PL.filter(p => p[2] === "pou")], ["Enzola Story", EXTRA], ["Jogos Enzola", [["entrada", "Abertura do site"], ["fundo", "Show do Enzolão"]]]].map(([n, L]) => [n, L.filter(l => NT[l[0]]).map(l => ({ id: l[0], n: l[1], sec: n }))]), MUS = SEC.flatMap(s => s[1]);
  const propria = id => id.startsWith("story-"), url = id => id === "fundo" ? "premios/audio/fundo.mp3" : propria(id) ? `piano/base-${id.slice(6)}.mp3` : `musica/${id}.mp3`, capa = id => `loja/a-${CAPA[id] || "classico"}.webp`;
  const notas = (id, tudo) => { let t = 0; return (NT[id] + (tudo && NM[id] ? " " + NM[id] : "")).split(" ").map(k => { const i = k.indexOf("."), v = parseInt(k.slice(0, i), 36); t += Math.floor(v / 3) / 100; return { t, lv: v % 3, l: +k[i + 1], s: k.slice(i + 2) } }) };
  /* sorteio com semente: a mesma música cai sempre nas mesmas colunas, para todo mundo */
  const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h }, sorte = t => { let a = hash(t); return () => { a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296 } };
  const tempo = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`, DUR = {}, dura = id => DUR[id] || (DUR[id] = notas(id, 1).pop().t);
  const SVG = { volta: '<path d="M15 5l-7 7 7 7"/>', pausa: '<path d="M8.500 6v12M15.500 6v12"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', som: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 010 6M18 6.500a8 8 0 010 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>', sorte: '<path d="M4 7h3.500c5 0 4.500 10 9.500 10H20M4 17h3.500c1.700 0 2.700-1.100 3.400-2.500M13.100 9.500C13.900 8.100 15 7 17 7h3M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>', fim: '<path d="M7 8.500c-2.200 0-3.800 1.600-3.800 3.500S4.800 15.500 7 15.500c4 0 6-7 10-7 2.200 0 3.800 1.600 3.800 3.500s-1.600 3.500-3.800 3.500c-4 0-6-7-10-7z"/>', fone: '<path d="M4 15v-3a8 8 0 0116 0v3"/><path d="M4 14.500h3V20H5.500A1.500 1.500 0 014 18.500zM20 14.500h-3V20h1.500a1.500 1.500 0 001.500-1.500z" fill="currentColor"/>', lupa: '<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>', fav: '<path d="M12 4l2.400 5 5.500.700-4 3.800 1 5.500-4.900-2.700L7.100 19l1-5.500-4-3.800 5.500-.700z"/>' };
  const ico = n => `<svg class="st-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[n]}</svg>`, bt = (a, i, l, c = "") => `<button class="st-bt ${c}" data-pi="${a}" aria-label="${l}">${ico(i)}</button>`;
  const som = () => lsGet("ark-som") !== false, bSom = c => bt("som", som() ? "som" : "mudo", som() ? "Desligar o som" : "Ligar o som", c);
  const est = (n, c = "") => `<span class="st-es ${c}" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map(i => `<img src="story/${i <= n ? "estrela" : "estrela0"}.webp" alt="" style="--i:${i}">`).join("")}</span>`;
  let raiz = null, G = null, cv = null, x = null, W = 400, H = 800, PX = 1, para = null, dif = "f", comp = false, busca = "", au = null, soltaMic = 0;

  /* ---------- progresso: { música: { f: [pontos, estrelas, coroas], n: [...], d: [...] } } ---------- */
  const K = () => "ez-piano:" + (user ? user.id : "x"), le = () => { const s = lsGet(K()); return s && typeof s === "object" ? s : {} }, kd = (id, d = dif) => d + (comp && NM[id] ? "c" : ""), rec = (id, d) => (le()[id] || {})[d] || [0, 0, 0], KS = ["f", "n", "d", "fc", "nc", "dc"];
  const junta = (a, b) => { const o = {}; for (const { id } of MUS) for (const d of KS) { const p = (a[id] || {})[d] || [], q = (b[id] || {})[d] || [], r = [0, 1, 2].map(i => Math.max(+p[i] || 0, +q[i] || 0)); if (r.some(Boolean)) (o[id] = o[id] || {})[d] = r }
    const f = { ...(a._fav || {}) }; for (const k in b._fav || {}) if (Math.abs(b._fav[k]) > Math.abs(f[k] || 0)) f[k] = b._fav[k]; if (Object.keys(f).length) o._fav = Object.fromEntries(Object.entries(f).sort()); return o };   // favoritas: hora em que marcou (positivo) ou tirou (negativo); vale a última
  const ehFav = id => ((le()._fav || {})[id] || 0) > 0, chave = (id, d) => "pi-" + hash(id).toString(36) + "-" + d;
  const sobe = () => { if (user && sb) sb.from("game_saves").upsert({ user_id: user.id, game: "piano", data: le(), updated_at: new Date().toISOString() }).then(() => { }, () => { }) };
  async function nuvem() { if (!user || !sb) return; const k = K(); try { const { data, error } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "piano").maybeSingle(); if (error || k !== K()) return; const aq = junta(le(), {}), la = junta((data && data.data) || {}, {}), j = junta(aq, la), J = JSON.stringify(j); if (J !== JSON.stringify(aq)) { lsSet(k, j); if (raiz && $(".pi-menu")) menu(1) } if (J !== JSON.stringify(la)) sobe() } catch (e) { } }

  /* ---------- lista de músicas ---------- */
  const limpa = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function item(m) {
    const r = rec(m.id, kd(m.id)), f = ehFav(m.id); return `<div class="pi-item" data-n="${esc(limpa(m.n))}"><button class="pi-mus" data-pi="toca:${m.id}"><span class="pi-disco"><img src="${capa(m.id)}" alt="" loading="lazy" decoding="async"></span><span class="pi-tx"><b>${esc(m.n)}</b><span>${est(r[1])}${r[2] ? `<span class="pi-cor" role="img" aria-label="${r[2]} de 3 coroas">${`<img src="piano/coroa.webp" alt="">`.repeat(r[2])}</span>` : ""}${comp && NM[m.id] ? `<small class="pi-min">${tempo(dura(m.id))}</small>` : ""}</span></span><em>${r[0] ? `<small>Recorde</small>${r[0]}` : ico("play")}</em></button><button class="pi-fav" data-pi="fav:${m.id}" aria-pressed="${f}" aria-label="Favoritar ${esc(m.n)}">${ico("fav")}</button></div>`
  }
  const secoes = () => { const F = MUS.filter(m => ehFav(m.id)); return [...(F.length ? [["Favoritas", F]] : []), ...SEC].map(([n, L]) => `<section class="pi-sec"><h3>${n}</h3><div class="pi-lista">${L.map(item).join("")}</div></section>`).join("") + `<p class="pi-nada" hidden>Nenhuma música com esse nome.</p>` };
  function filtra() { const q = limpa(busca.trim()); let t = 0; raiz.querySelectorAll(".pi-sec").forEach((s, i) => { const rep = q && s.querySelector("h3").textContent === "Favoritas"; let n = 0; s.querySelectorAll(".pi-item").forEach(b => { const ok = !rep && (!q || b.dataset.n.includes(q)); b.hidden = !ok; if (ok) n++ }); s.hidden = !n; t += n }); const v = raiz.querySelector(".pi-nada"); if (v) v.hidden = t > 0 }
  function menu(so) {
    solta(); if (!so) { nuvem(); AK.carrega() } const tot = MUS.reduce((a, m) => a + rec(m.id, kd(m.id))[1], 0), y = so && raiz ? raiz.scrollTop : 0, sf = (typeof hubBest === "function" && hubBest("pi-semfim")) || 0;
    raiz.innerHTML = `<div class="st pi-menu"><header class="pi-topo"><div class="st-topo"><button class="st-bt" data-ar="back" aria-label="Voltar aos minigames">${ico("volta")}</button><div></div>${bSom()}</div><div class="pi-tit"><h2>Piano do Enzola</h2><p>${MUS.length} músicas do site para tocar</p></div></header>
      <div class="pi-dif" role="group" aria-label="Dificuldade">${Object.entries(DIF).map(([k, d]) => `<button data-pi="dif:${k}" aria-pressed="${k === dif}">${d.n}</button>`).join("")}</div><p class="pi-dd">${DIF[dif].d}</p>
      <div class="pi-dif pi-ver" role="group" aria-label="Tamanho da música"><button data-pi="comp:0" aria-pressed="${!comp}">Versão curta</button><button data-pi="comp:1" aria-pressed="${comp}">Música completa</button></div>
      <button class="pi-sf" data-pi="semfim"><span class="pi-sf-i">${ico("fim")}</span><span><b>Modo sem fim</b><small>Uma música atrás da outra, cada vez mais rápido</small></span><em>${sf ? `<small>Recorde</small>${sf}` : ico("play")}</em></button>
      <div class="pi-linha"><div class="st-prog"><img src="story/estrela.webp" alt=""><i><b style="transform:scaleX(${tot / (MUS.length * 3)})"></b></i><span>${tot}/${MUS.length * 3}</span></div><button class="pi-sorte" data-pi="sorte">${ico("sorte")} Sortear</button></div>
      ${AK.strip("piano", `<button class="btn ghost sm" data-ak-x data-pi="atraso">Ajustar fone</button>`)}
      <label class="pi-busca">${ico("lupa")}<input type="search" id="pi-q" placeholder="Buscar música" aria-label="Buscar música" value="${esc(busca)}" autocomplete="off"></label>
      <div id="pi-secs">${secoes()}</div></div>`;
    filtra(); if (so) raiz.scrollTop = y
  }

  /* ---------- ajuste para fone Bluetooth: quanto o som demora a chegar no ouvido ---------- */
  let atr = 0, teste = null;
  const leAtr = () => { atr = clamp(+lsGet("ez-piano-atraso") || 0, 0, 500) / 1000 }, poeAtr = ms => { lsSet("ez-piano-atraso", clamp(Math.round(ms / 10) * 10, 0, 500)); leAtr(); const e = $("#pi-ms"); if (e) e.textContent = Math.round(atr * 1000) + " ms" };
  function paraTeste() { if (!teste) return; const t = teste; teste = null; clearTimeout(t.id); try { t.ac.close() } catch (e) { } }
  function telaAtraso() {
    paraTeste(); modalShell(`<h2>Ajustar fone</h2><p class="sub">Fone Bluetooth atrasa o som. Este ajuste faz as teclas esperarem por ele.</p><div class="pi-aj"><button class="btn" data-pi="bip">Começar o teste</button><p class="muted" id="pi-ajt" aria-live="polite">Você vai ouvir 10 bipes. Toque no botão junto com cada um.</p><div class="pi-ms"><button class="iconbtn" data-pi="ms:-20" aria-label="Diminuir o atraso">−</button><b id="pi-ms">${Math.round(atr * 1000)} ms</b><button class="iconbtn" data-pi="ms:20" aria-label="Aumentar o atraso">+</button></div><button class="link" data-pi="ms:0">Zerar</button></div>`, false)
  }
  function bip(b) {
    if (teste) { const t = teste, q = t.ac.currentTime, i = Math.round((q - .1 - t.t0) / t.p); if (i >= 0 && i < 10) { let d = q - (t.t0 + i * t.p); if (d < -.12) d += t.p; t.L.push(d) } b.classList.remove("bate"); void b.offsetWidth; b.classList.add("bate"); return }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return toast("Este navegador não faz o teste. Use os botões de mais e menos."); const ac = new A(), t0 = ac.currentTime + 1, p = .8; if (ac.resume) ac.resume();
    for (let i = 0; i < 10; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = i % 4 ? 880 : 1175; g.gain.setValueAtTime(0, t0 + i * p); g.gain.linearRampToValueAtTime(.3, t0 + i * p + .004); g.gain.exponentialRampToValueAtTime(.001, t0 + i * p + .12); o.connect(g).connect(ac.destination); o.start(t0 + i * p); o.stop(t0 + i * p + .15) }
    b.textContent = "Toque aqui no bip"; b.classList.add("pi-bip"); teste = { ac, t0, p, L: [] };
    teste.id = setTimeout(() => { const L = teste ? teste.L.slice(2).sort((x, y) => x - y) : []; paraTeste(); if (!$("#pi-ajt")) return; b.textContent = "Fazer de novo"; b.classList.remove("pi-bip"); if (L.length < 5) { $("#pi-ajt").textContent = "Poucos toques para medir. Tente de novo, tocando em todos os bipes."; return } const m = L[L.length >> 1]; poeAtr(Math.max(0, m * 1000 - 20)); $("#pi-ajt").textContent = atr < .05 ? "Seu som está em dia, quase sem atraso." : "Pronto! As teclas agora esperam o som do seu fone." }, (1 + 10 * p + .5) * 1000)
  }

  /* ---------- som do piano: cada tecla é uma nota de verdade ---------- */
  const ALF = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_", AM = {}, AMK = Array.from({ length: 16 }, (_, i) => 36 + i * 4); let ac = null, bus = null, soa = [];
  function liga() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 4; bus = ac.createGain(); bus.gain.value = .95; bus.connect(c).connect(ac.destination) } catch (e) { ac = null; return }
      AMK.forEach(k => fetch(`piano/p${k}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(b => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no) })).then(b => { AM[k] = b }).catch(() => { })) }
    if (ac.state !== "running" && ac.resume) ac.resume().catch(() => { })
  }
  /* m: nota (60 = dó central) | em: daqui a quantos segundos | dur: quanto segura */
  function nota(m, em = 0, dur = .5, vol = .8) {
    if (G) { const a = m; if (em < .02) G.tk[a] = 1; else G.ag.push([em, a]) } if (!ac || !som() || ac.state !== "running") return; const k = AMK.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a), b = AM[k]; if (!b) return;
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + Math.max(0, em), v = G ? G.vel : 1, af = G && window.PIANO_A && PIANO_A[G.m.id] || 0; s.buffer = b; s.playbackRate.value = Math.pow(2, (m - k + af / 100) / 12) * v; g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur); g.gain.exponentialRampToValueAtTime(.001, t + dur + .5); s.connect(g).connect(bus); s.start(t); s.stop(t + dur + .55); soa.push(s); if (soa.length > 28) { const q = soa.shift(); try { q.stop() } catch (e) { } }
  }
  const cala = () => { soa.forEach(s => { try { s.stop() } catch (e) { } }); soa = [] };
  /* notas que uma tecla toca: a melodia ou o acorde, com a coluna escolhendo a altura */
  function tons(n, propia, facil) {
    if (propia) return [...n.s].map(c => 36 + ALF.indexOf(c)); const c = n.s[0], b = c.toLowerCase(), so = "0123456789-_".indexOf(c), i = b.charCodeAt(0) - 97, r = so >= 0 ? so : i % 12, me = i >= 12, base = 57 + (r + 3) % 12, T = so >= 0 ? [0, 7, 12, 19] : [0, me ? 3 : 4, 7, 12], forte = so < 0 && c !== b, L = [base + T[n.l]];
    if (facil || forte) L.push(base + T[n.l > 1 ? 0 : 2]); if (forte) L.push(base - 12); return [...new Set(L)]
  }
  /* tocou cedo: o som espera a hora certa, para nunca sair do ritmo */
  function soaTecla(n) { const g = G, cedo = (n.t - g.clk) / g.vel, em = cedo > .06 ? Math.max(0, cedo - atr) : 0, v = g.mu ? .95 : .62; for (const m of n.to) nota(m, em, n.d ? n.d / g.vel : .45, v); for (const q of n.ex) for (const m of q[1]) nota(m, Math.max(0, (q[0] - g.clk) / g.vel - atr), .3, v * .8); g.baixo = 0; volMus() }
  const volMus = () => { if (!au || !G) return; try { au.volume = G.baixo > 0 ? .16 : G.mu ? .8 : .72 } catch (e) { } };   // errou: a música abafa até a próxima tecla certa (no iPhone o volume não muda)

  /* ---------- partida ---------- */
  /* o: { dif, tudo (música completa), volta, sf (número da música no Sem fim), dia } */
  const TRECHO = 45, velSf = n => Math.min(1.9, 1 + (n - 1) * .07);
  function monta(m, o = {}) {
    const dk = o.dif || dif, D = DIF[dk], tudo = !!(o.tudo && NM[m.id]), mu = propria(m.id), sf = o.sf || 0, rnd = sorte(m.id + dk), N = []; const TD = notas(m.id, tudo); let L = TD.filter(n => n.lv <= D.lv), ult = 0;
    if (sf) { L = L.filter(n => n.t >= (sf > 1 ? 1.5 : 0)); const a = L[0].t; L = L.filter(n => n.t < a + TRECHO) }
    const gaps = L.slice(1).map((n, i) => n.t - L[i].t).sort((a, b) => a - b), g = gaps[gaps.length >> 2] || .4;
    for (let i = 0; i < L.length; i++) {
      const n = L[i]; const l = n.l; let prox = L[i + 1] ? L[i + 1].t - n.t : 9; const q = { t: n.t, l, d: 0, st: 0, v: 0, to: tons(n, mu, dk === "f"), ex: [] }, larga = rnd();
      /* tecla comprida: nas pausas da música e, de vez em quando, no lugar de duas teclas */
      if (i && prox < 9 && prox > Math.max(.62, g * 1.6)) q.d = Math.min(1.8, prox - g * .55); else if (N.length - ult > 9 && larga < .3 && L[i + 2]) { const p2 = L[i + 2].t - n.t; if (p2 > .7 && p2 < 2) { q.d = Math.min(1.5, p2 - Math.max(.28, g * .55)); i++; prox = p2 } }
      if (q.d) ult = N.length; N.push(q);
      if (dk === "d" && i > 24 && n.lv === 0 && !q.d && prox > .22 && rnd() < .13) N.push({ ...q, l: (l + 2) % 4, to: q.to.map(p => p + (l > 1 ? -12 : 12)), ex: [] })
    }
    /* melodia das teclas que não aparecem nesta dificuldade: o piano completa sozinho depois da tecla anterior */
    if (mu) { const vis = new Set(N.map(n => n.t)); let k = 0; for (const n of TD) { while (k + 1 < N.length && N[k + 1].t <= n.t) k++; if (n.t > N[k].t && !vis.has(n.t) && n.t - N[k].t < 2.2) N[k].ex.push([n.t, tons(n, true)]) } }
    const t0 = N[0].t, volta = o.volta || 0; return { m, o, dk, tudo, sf, dia: !!o.dia, kd: dk + (tudo ? "c" : ""), volta, vel: sf ? velSf(sf) : VEL[volta], N, n0: N.length, t0, fim: N[N.length - 1].t + N[N.length - 1].d, clk: t0, st: "espera", vidas: D.v, mxv: D.v, gap: g, pts: 0, seq: 0, mx: 0, ok: 0, estr: 0, P: [], GR: [], lf: [0, 0, 0, 0], tr: 0, ver: 0, t: 0, popE: 0, dedos: {}, par: 0, ultA: -1, mu, tk: {}, ag: [], baixo: 0 }
  }
  /* se o endereço principal falhar, mediaSrc troca para o arquivo do site: a música só é dada como perdida quando os dois falham */
  function musica(m) {
    if (au && au.dataset.id === m.id) return; if (au && G && G.sf) solaAu(1); else solaAu(); const a = au = reusa || new Audio(); reusa = null; a.preload = "auto"; a.setAttribute("playsinline", ""); a.dataset.id = m.id; a.ruim = 0; a.troca = 0;
    a.onplaying = () => { a.ruim = 0 }; a.onerror = () => { if (a !== au) return; if (!window.MEDIA_HOST || a.troca) { a.ruim = 1; return } a.troca = 1; a.onloadedmetadata = () => { a.onloadedmetadata = null; if (a !== au || !G) return; a.ruim = 0; posA(G.st === "espera" ? G.t0 : G.clk); if (G.st === "joga") tocaA() } }; mediaSrc(a, url(m.id))
  }
  let reusa = null;   // no Sem fim o mesmo tocador troca de música: no iPhone só ele já tem permissão para tocar
  function solaAu(guarda) { if (!au) return; const a = au; au = null; a.onerror = a.onplaying = a.onloadedmetadata = null; try { a.pause(); if (guarda) { reusa = a; return } a.removeAttribute("src"); a.load() } catch (e) { } }
  const posA = t => { try { au.currentTime = Math.max(0, t) } catch (e) { } };
  const tocaA = () => { if (!au) return; au.muted = !som(); volMus(); try { au.preservesPitch = false; au.playbackRate = G.vel } catch (e) { } const a = au, p = a.play(); if (p && p.catch) p.catch(e => { if (a === au && e && e.name === "NotAllowedError") a.ruim = 1 }) };
  function abre(m, o = {}, antes) {
    if (para) para(); const na = G; G = null; if (!o.sf || o.sf === 1) { AK.start("piano"); musica(m) } else { G = na; musica(m) } au.pause(); au.ruim = au.error ? 1 : 0; G = monta(m, o); if (antes) { G.pts = antes.pts; G.mx = antes.mx; G.okA = (antes.okA || 0) + antes.ok; G.vidas = o.sf ? Math.min(G.mxv, antes.vidas + 1) : antes.vidas; if (o.sf) G.seq = antes.seq } posA(G.t0);
    raiz.innerHTML = `<div class="st-palco pi-palco"><canvas id="pi-cv" role="img" aria-label="Piano do Enzola: ${esc(m.n)}"></canvas>${bt("pausa", "pausa", "Pausar", "a")}${bSom("b")}<div class="st-ov" id="pi-ov" hidden></div></div>`; document.body.classList.add("st-jogando");
    cv = $("#pi-cv"); x = cv.getContext("2d"); fit();
    cv.addEventListener("pointerdown", e => { e.preventDefault(); const r = cv.getBoundingClientRect(); aperta((e.clientX - r.left) / r.width * cv.width / PX - OX, (e.clientY - r.top) / r.height * H, e.pointerId) });
    const up = e => largou(e.pointerId); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerout", up); cv.addEventListener("contextmenu", e => e.preventDefault()); cv.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
    para = mgLoop(cv, step, draw, 120); if (o.sf > 1) { G.st = "troca"; G.tc = 2; G.clk = Math.max(0, G.t0 - 1.4); posA(G.clk) }
  }
  /* desafio do dia: a mesma música, no Normal, para todo mundo */
  const musDia = () => { const L = MUS.filter(m => notas(m.id).filter(n => n.lv < 2).length > 150); return L[AK.rnd()() * L.length | 0] };
  function abreDia() { AK.start("piano"); abre(musDia(), { dif: "n", dia: 1 }) }
  let filaSf = []; const proxSf = () => { if (!filaSf.length) { filaSf = MUS.slice(); for (let i = filaSf.length; i--;) { const j = Math.random() * (i + 1) | 0;[filaSf[i], filaSf[j]] = [filaSf[j], filaSf[i]] } } return filaSf.pop() };
  /* recomeça do mesmo jeito: música, sem fim ou desafio do dia */
  const deNovo = g => g.dia ? abreDia() : g.sf ? abre(proxSf(), { sf: 1, dif: g.dk }) : abre(g.m, { dif: g.dk, tudo: g.tudo });
  const comum = () => { if (AK.dia) AK.sair() };
  function solta() { if (para) para(); para = null; G = null; cv = x = null; cala(); solaAu(); document.body.classList.remove("st-jogando") }
  let OX = 0, LW = 400, LINHA = 600, TH = 150, V = 400;
  function fit() { if (!cv) return; const b = cv.parentElement, w = b.clientWidth, h = b.clientHeight; if (!w || !h) return; H = 800; W = H * w / h; LW = Math.min(W, 480); OX = (W - LW) / 2; const d = Math.min(2, devicePixelRatio || 1); PX = h * d / H; cv.width = Math.round(w * d); cv.height = Math.round(h * d); LINHA = H * .74; TH = 158; if (G) V = clamp(TH / G.gap * 1.06, 270, 620) }
  const yDe = n => LINHA - (n.t - G.clk) * V, ov = h => { const o = $("#pi-ov"); if (!o) return; o.hidden = !h; o.innerHTML = h || ""; const b = o.querySelector(".st-go"); if (b) b.focus({ preventScroll: true }) };
  const grito = (s, px, py, c = "#fff", z = 30) => { G.GR = G.GR.filter(p => p.y !== py); G.GR.push({ s, x: px, y: py, c, z, t: 0 }); if (G.GR.length > 5) G.GR.shift() };
  const faisca = (px, py, n, c) => { for (let i = 0; i < n; i++) G.P.push({ x: px + (Math.random() - .5) * 60, y: py + (Math.random() - .5) * 60, vx: (Math.random() - .5) * 340, vy: -Math.random() * 320, t: .6, c: c[i % c.length], r: 3 + Math.random() * 5 }) };
  function aperta(px, py, id) {
    if (!G || G.st === "pausa" || G.st === "fim" || G.st === "troca") return; const l = Math.floor(px / (LW / 4)); if (l < 0 || l > 3) return; G.lf[l] = 1;
    if (G.st === "espera") { const n = G.N[0]; if (l !== n.l || Math.abs(py - LINHA) > TH) return; G.st = "joga"; liga(); tocaA(); acerta(n, id); return }
    /* a tecla mais baixa da coluna: vale tocar nela em qualquer altura ou na linha quando ela estiver chegando */
    let n = null; for (const q of G.N) { if (q.st || q.l !== l) continue; n = q; break } if (n) { const y = yDe(n), cima = y - TH / 2 - n.d * V; if (py > cima - TH * .55 && py < y + TH * 1.1 || (py > LINHA - TH && y > LINHA - TH * 1.7)) { if ((n.t - G.clk) / G.vel > .7) { G.ua = G.t; return grito("ESPERE CHEGAR", LW / 2, H * .36, "#fff", 26) } return acerta(n, id) } }
    if (G.t - (G.ua || 0) < .2 || G.dk === "f") return; perde("TECLA ERRADA!", l, py)
  }
  function acerta(n, id) {
    const e = Math.abs(n.t - G.clk), y = yDe(n), cx = (n.l + .5) * LW / 4, p = e < .12 ? 3 : e < .28 ? 2 : 1; n.st = 1; n.ty = 0; G.ua = G.t; G.ok++; G.seq++; G.mx = Math.max(G.mx, G.seq); G.pts += p; AK.add("tec"); AK.max("seq", G.seq); if (p === 3) AK.add("perf"); if (n.d) { n.seg = id; G.dedos[id] = n } AK.vib(8); soaTecla(n);
    faisca(cx, Math.min(y, H - 60), p === 3 ? 12 : 5, ["#ffd43b", "#fff", "#c9b8ff"]); if (G.ok > 1) grito(p === 3 ? "PERFEITO" : p === 2 ? "BOA" : "OK", LW / 2, H * .3, p === 3 ? "#ffd43b" : "#fff", p === 3 ? 30 : 26);
    if (G.seq % 50 === 0) { G.pts += 20; AK.snd("poder"); grito(`${G.seq} SEGUIDAS! +20`, LW / 2, H * .4, "#7ee787", 34) }
  }
  function largou(id) { if (!G) return; const n = G.dedos[id]; if (!n) return; delete G.dedos[id]; n.seg = null }
  function perde(s, l, py) { if (G.ver > .45) return; G.vidas--; G.seq = 0; G.baixo = .8; volMus(); G.ver = .9; G.tr = 10; G.er = { l, y: py, t: .5 }; AK.snd("bate"); AK.vib([30, 30, 30]); grito(s, LW / 2, H * .36, "#ff8f9c", 34); if (G.vidas <= 0) acaba(false) }
  function step(dt) {
    if (!G) return; const g = G; g.t += dt; g.tr = Math.max(0, g.tr - dt * 30); g.ver = Math.max(0, g.ver - dt); g.popE = Math.max(0, g.popE - dt); if (g.er && (g.er.t -= dt) <= 0) g.er = null; for (let i = 0; i < 4; i++) g.lf[i] = Math.max(0, g.lf[i] - dt * 5);
    for (const p of g.P) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt } g.P = g.P.filter(p => p.t > 0); for (const p of g.GR) p.t += dt; g.GR = g.GR.filter(p => p.t < .6);
    for (const k in g.tk) if ((g.tk[k] -= dt * 2.6) <= 0) delete g.tk[k]; if (g.ag.length) g.ag = g.ag.filter(q => (q[0] -= dt) > 0 || (g.tk[q[1]] = 1, false)); if (g.baixo > 0 && (g.baixo -= dt) <= 0) volMus();
    if (g.st === "troca" && (g.tc -= dt) <= 0) { g.st = "joga"; tocaA() }
    if (g.st !== "joga") return;
    /* segue o relógio da música; se ela travar para carregar, as teclas esperam junto */
    const r = g.vel, ct = au && !au.ruim ? au.currentTime : null; if (ct != null) { if (ct !== g.ultA) { g.ultA = ct; g.par = 0 } else g.par += dt; if (g.par > .35 && !au.ended) { g.carrega = (g.carrega || 0) + dt; if (g.carrega > 9) au.ruim = 1; return } g.carrega = 0; const e = ct + Math.min(g.par, .3) * r - atr * r - g.clk; if (Math.abs(e) > .3 + atr * r) g.clk += e; else g.clk += Math.max(dt * r * .25, dt * r + e * Math.min(1, dt * 3)) } else { g.carrega = 0; g.clk += dt * r }
    for (const n of g.N) { if (n.st === 1) { n.ty += dt; if (n.seg != null) { const f = clamp((g.clk - n.t) / n.d, 0, 1); if (f > n.v) { n.v = f } if (f >= 1) { const id = n.seg; n.seg = null; delete g.dedos[id]; g.pts += 3; AK.add("seg"); faisca((n.l + .5) * LW / 4, LINHA - 20, 14, ["#7ee787", "#fff", "#ffd43b"]); grito("+3", (n.l + .5) * LW / 4, LINHA - 60, "#7ee787", 30) } } } else if (!n.st && yDe(n) - TH / 2 > H - 70) { n.st = 2; n.ty = 0; perde("PASSOU!", n.l, H - 60); if (!G || G.st !== "joga") return } }
    const k = (g.clk - g.t0) / (g.fim - g.t0), e = k >= .985 ? 3 : k >= .66 ? 2 : k >= .33 ? 1 : 0; if (e > g.estr) { g.estr = e; if (e < 3 && !g.sf && g.vidas < g.mxv) { g.vidas++; grito("+1 VIDA", LW / 2, H * .5, "#ff9fb5", 28) } if (!g.volta && !g.sf) { g.popE = 2; AK.snd("missao"); if (e < 3) grito(e === 1 ? "1 ESTRELA!" : "2 ESTRELAS!", LW / 2, H * .44, "#ffd43b", 38) } } if (g.clk > g.fim + .9) g.sf ? emenda() : acaba(true)
  }
  /* Sem fim: acabou o trecho, entra a próxima música com mais uma vida e mais velocidade */
  function emenda() { const g = G; AK.max("sf", g.sf); AK.snd("missao"); abre(proxSf(), { sf: g.sf + 1, dif: g.dk }, g) }
  function acaba(fez) {
    const g = G, tec = (g.okA || 0) + g.ok; g.st = "fim"; g.fez = fez; if (fez) AK.snd("vitoria"); if (au) { if (fez) setTimeout(() => { if (G === g && au) au.pause() }, 900); else au.pause() }
    const e = g.volta ? 3 : fez ? 3 : g.estr, co = fez ? g.volta : Math.max(0, g.volta - 1); let novo = false, rk, meu = g.pts;
    if (g.sf) { rk = "pi-semfim"; novo = g.pts > ((typeof hubBest === "function" && hubBest(rk)) || 0) } else { const s = le(), m = s[g.m.id] = s[g.m.id] || {}, a = m[g.kd] || [0, 0, 0]; novo = g.pts > a[0]; m[g.kd] = [Math.max(a[0], g.pts), Math.max(a[1], e), Math.max(a[2], co)]; lsSet(K(), s); sobe(); rk = chave(g.m.id, g.kd); meu = m[g.kd][0] }
    if (fez) { AK.add("fez"); if (g.dk !== "f") AK.add("norm"); if (g.dk === "d") AK.add("dif"); if (g.tudo && g.dk !== "f") AK.add("int"); AK.max("co", g.volta) }
    const r = AK.end("piano", Math.min(9999, g.pts), { rank: !g.sf && g.pts > 0, src: "piano", coins: g.ok >= 16 || tec >= 16 ? Math.min(40, Math.round((g.sf ? tec : g.ok) / 8)) : 0 }); if (meu && typeof hubScore === "function") hubScore(rk, Math.min(9999, meu)); g.rk = [rk, g.sf ? "Modo sem fim" : g.m.n, g.sf ? "Você e seus amigos" : DIF[g.dk].n + (g.tudo ? ", música completa" : "") + ". Você e seus amigos", Math.min(9999, meu)];
    setTimeout(() => { if (G !== g) return; const mais = fez && g.volta < 3 && !g.dia, i = MUS.findIndex(q => q.id === g.m.id), px = MUS[(i + 1) % MUS.length], sub = g.dia ? "Desafio do dia" : g.sf ? "Modo sem fim, " + DIF[g.dk].n : DIF[g.dk].n + (g.tudo ? ", completa" : "") + (g.volta ? `, ${String(VEL[g.volta]).replace(".", ",")}x mais rápido` : "");
      const txt = g.dia ? `Seu melhor de hoje: ${Math.max(r.dOld || 0, r.pts)}.${r.dOk ? " +15 moedas!" : ""}` : g.sf ? `Você tocou ${g.sf} ${g.sf === 1 ? "música" : "músicas"}. Maior sequência: ${g.mx}.` : fez ? g.volta ? `Você ganhou ${g.volta === 1 ? "uma coroa" : g.volta + " coroas"}!` : `${g.ok} de ${g.n0} teclas. Jogue mais rápido para ganhar uma coroa.` : `Você chegou a ${Math.round(clamp((g.clk - g.t0) / (g.fim - g.t0), 0, 1) * 100)}% da música. Maior sequência: ${g.mx}.`;
      ov(`<div class="st-av st-fim"><small>${esc(sub)}</small><h3>${esc(g.sf ? "Que fôlego!" : g.m.n)}</h3>${g.sf ? "" : est(e, "g")}<p class="pi-res"><b>${g.pts}</b> pontos${novo ? `<span>Novo recorde!</span>` : ""}${r.nova ? `<span>Medalha de ${AK.MED[r.m]}!</span>` : ""}</p><p>${txt}</p><button class="st-go" data-pi="${mais ? "mais" : fez && !g.dia ? "toca:" + px.id : "denovo"}">${mais ? "Jogar mais rápido" : fez && !g.dia ? "Próxima música" : g.sf ? "Jogar de novo" : "Tentar de novo"}</button><div class="st-2">${fez && !g.dia ? `<button data-pi="denovo">De novo</button>` : ""}<button ${g.dia ? `data-ak="rkdia"` : `data-pi="rank"`}>Ranking</button><button data-pi="menu">Músicas</button></div></div>`) }, fez ? 1100 : 700)
  }
  function pausa() { if (!G || (G.st !== "joga" && G.st !== "troca")) return; G.st = "pausa"; for (const k in G.dedos) { G.dedos[k].seg = null; delete G.dedos[k] } if (au) au.pause(); cala(); ov(`<div class="st-av st-fim"><h3>Pausado</h3><p>${esc(G.m.n)}${G.sf ? `. Música ${G.sf} do Sem fim` : ""}</p><button class="st-go" data-pi="segue">${ico("play")} Continuar</button><div class="st-2"><button data-pi="denovo">Recomeçar</button><button data-pi="menu">Músicas</button></div></div>`) }
  /* volta um pouquinho antes para dar tempo de achar as teclas */
  function segue() { if (!G || G.st !== "pausa") return; ov(""); liga(); const t = Math.max(G.sf > 1 ? 0 : G.t0, G.clk - 1.6); G.clk = t; G.ultA = -1; G.par = 0; posA(t + atr * G.vel); G.st = "joga"; tocaA() }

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
    if (!G || !x) return; const g = G, c = LW / 4, fa = FUN[g.sf ? (g.sf - 1) % 4 : Math.min(3, g.volta ? 2 + (g.volta > 1) : Math.min(2, g.estr))]; x.setTransform(PX, 0, 0, PX, 0, 0);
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
    /* o teclado: acende a nota que o piano está tocando */
    { const P = [0, 2, 4, 5, 7, 9, 11], kw = LW / 14, ky = H - 66, aceso = p => { let m = 0; for (const k in g.tk) if (((+k - 60) % 24 + 24) % 24 === p) m = Math.max(m, g.tk[k]); return m }; x.fillStyle = "#1b0d45"; x.fillRect(0, ky - 7, LW, 73); x.fillStyle = "#ffc22e"; x.fillRect(0, ky - 7, LW, 3);
      for (let i = 0; i < 14; i++) { const a = aceso(P[i % 7] + 12 * (i / 7 | 0)); x.fillStyle = "#fff"; rr(i * kw + 1, ky, kw - 2, 62, 5); x.fill(); if (a) { x.globalAlpha = a; x.fillStyle = "#ffc22e"; rr(i * kw + 1, ky, kw - 2, 62, 5); x.fill(); x.globalAlpha = 1 } }
      for (let i = 0; i < 14; i++) { if (i % 7 === 2 || i % 7 === 6) continue; const a = aceso(P[i % 7] + 1 + 12 * (i / 7 | 0)); x.fillStyle = "#1a1040"; rr((i + 1) * kw - kw * .3, ky, kw * .6, 38, 4); x.fill(); if (a) { x.globalAlpha = a; x.fillStyle = "#ff5c8a"; rr((i + 1) * kw - kw * .3, ky, kw * .6, 38, 4); x.fill(); x.globalAlpha = 1 } } }
    /* painel de cima */
    const sg = x.createLinearGradient(0, 0, 0, 130); sg.addColorStop(0, "rgba(27,13,69,.75)"); sg.addColorStop(1, "rgba(27,13,69,0)"); x.fillStyle = sg; x.fillRect(-20, 0, LW + 40, 130);
    const bw = LW - 148, k = clamp((g.clk - g.t0) / (g.fim - g.t0), 0, 1); x.fillStyle = "rgba(10,5,34,.6)"; rr(74, 26, bw, 14, 7); x.fill(); if (k > .01) { x.fillStyle = "#ffc22e"; rr(76, 28, (bw - 4) * k, 10, 5); x.fill() } if (!g.sf) [.33, .66, 1].forEach((q, i) => img(g.volta ? "piano/coroa.webp" : g.estr > i ? "story/estrela.webp" : "story/estrela0.webp", 74 + bw * q - (i === 2 ? 8 : 0), 33, 30, g.volta && g.volta <= i ? .35 : 1));
    tx(String(g.pts), LW / 2, 78, 42, "#fff", 8); for (let i = 0; i < g.mxv; i++) img("story/coracao.webp", LW / 2 + (i - (g.mxv - 1) / 2) * 26, 114, 22, i < g.vidas ? 1 : .22); if (g.seq > 9) tx(g.seq + "x", LW - 14, 92, 24, "#ffd43b", 6, "right");
    if (g.sf) { const s = `Música ${g.sf} (${String(g.vel.toFixed(2)).replace(".", ",")}x)`; tx(s, LW / 2, 146, 18, "#ffd43b", 6) } if (g.st === "troca") { tx("Próxima música", LW / 2, H * .36, 22, "#ffd43b", 7); tx(g.m.n.length > 24 ? g.m.n.slice(0, 23) + "…" : g.m.n, LW / 2, H * .36 + 36, 28, "#fff", 8); tx(String(Math.ceil(g.tc)), LW / 2, H * .5, 70, "#fff", 12) }
    if (g.st === "espera") { tx(g.mu ? "A melodia é por sua conta!" : "Toque junto com a música", LW / 2, 188, 18, "#ffe9a0", 6); tx(g.m.n.length > 24 ? g.m.n.slice(0, 23) + "…" : g.m.n, LW / 2, g.sf ? 180 : 158, 24, "#fff", 7) } if (g.carrega) tx("Carregando a música…", LW / 2, H * .5, 24, "#fff", 7); x.restore()
  }

  /* ---------- cliques, teclado e tela ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-pi]"); if (!b || !raiz || !raiz.isConnected) return; const [a, v] = b.dataset.pi.split(":"), foca = q => { const n = raiz.querySelector(q); if (n) n.focus({ preventScroll: true }) }, toca = (m, o) => { comum(); abre(m, { tudo: comp, ...o }) };
    if (a === "dif") { dif = v; lsSet("ez-piano-dif", v); menu(1); foca(`[data-pi="dif:${v}"]`) } else if (a === "comp") { comp = v === "1"; lsSet("ez-piano-comp", comp); menu(1); foca(`[data-pi="comp:${v}"]`) } else if (a === "toca") toca(MUS.find(m => m.id === v)); else if (a === "sorte") toca(MUS[Math.random() * MUS.length | 0]); else if (a === "semfim") { filaSf = []; comum(); abre(proxSf(), { sf: 1 }) }
    else if (a === "fav") { const s = le(), f = ehFav(v); s._fav = { ...(s._fav || {}), [v]: f ? -Date.now() : Date.now() }; lsSet(K(), s); sobe(); const y = raiz.scrollTop, h0 = raiz.scrollHeight; $("#pi-secs").innerHTML = secoes(); filtra(); raiz.scrollTop = y + raiz.scrollHeight - h0; foca(`#pi-secs .pi-sec:not([hidden]) [data-pi="fav:${v}"]`) } else if (a === "atraso") telaAtraso(); else if (a === "bip") bip(b); else if (a === "ms") { paraTeste(); poeAtr(+v ? atr * 1000 + +v : 0) } else if (a === "rank") G && G.rk && AK.rank(...G.rk);
    else if (a === "menu") { comum(); menu() } else if (a === "denovo") deNovo(G); else if (a === "mais") abre(G.m, { ...G.o, volta: G.volta + 1 }, G); else if (a === "pausa") { if (G && G.st === "espera") { comum(); menu() } else pausa() } else if (a === "segue") segue();
    else if (a === "som") { lsSet("ark-som", !som()); if (au) au.muted = !som(); b.innerHTML = ico(som() ? "som" : "mudo"); b.setAttribute("aria-label", som() ? "Desligar o som" : "Ligar o som") }
  });
  document.addEventListener("input", e => { if (e.target.id === "pi-q" && raiz) { busca = e.target.value; filtra() } });
  const TEC = { d: 0, f: 1, j: 2, k: 3, 1: 0, 2: 1, 3: 2, 4: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
  document.addEventListener("keydown", e => { if (!G || !cv || e.repeat || ($("#modal") && $("#modal").innerHTML)) return; if (e.key === "Escape") { e.preventDefault(); return G.st === "joga" ? pausa() : G.st === "pausa" ? segue() : 0 } const ov_ = $("#pi-ov"); if (ov_ && !ov_.hidden) return; if (G.st === "espera" && (e.key === " " || e.key === "Enter")) { e.preventDefault(); return aperta((G.N[0].l + .5) * LW / 4, LINHA, "k-") } const l = TEC[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (l == null) return; e.preventDefault(); aperta((l + .5) * LW / 4, LINHA, "k" + l) });
  document.addEventListener("keyup", e => { const l = TEC[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (l != null) largou("k" + l) });
  addEventListener("resize", () => { if (cv) fit() }); document.addEventListener("visibilitychange", () => { if (document.hidden) { pausa(); paraTeste() } }); addEventListener("ak-pausa", () => { if (G && cv) pausa() });
  AR_EXT.piano = {
    mount(el) { raiz = el; const d = lsGet("ez-piano-dif"); if (DIF[d]) dif = d; comp = lsGet("ez-piano-comp") === true; busca = ""; leAtr(); liga(); if (typeof musicMic === "function") { musicMic("piano", true); soltaMic = 1 } AK.dia ? abreDia() : menu() },
    stop() { solta(); paraTeste(); reusa = null; AK.sair(); raiz = null; if (soltaMic && typeof musicMic === "function") { soltaMic = 0; musicMic("piano", false) } },
    get dbg() { return { ac, AM, tons, G, MUS, monta, emenda, notas, chave, atr, abre, aperta, largou, step, acaba, yDe, LW, H, LINHA, TH, V, au } }
  };
})();
