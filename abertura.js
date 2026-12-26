/* Jogos Enzola — tela de abertura: o hipopótamo, a turma girando em volta, balões, fogos e o áudio de entrada.
   Aparece inteira na primeira visita do dia (ou com convite). Links que levam a algo específico e recarregar a página vão direto ao site.
   Para mudar um nome, edite aqui; são os mesmos das cartas (cards.js) e da loja (loja.js). */
const CAST = [["c1", "Cão do zap"], ["c2", "Galo de casaco"], ["c3", "Leão"], ["c4", "Canguru Roger"], ["c5", "Gamer de fone"], ["c6", "Pica-pau"], ["c8", "Apresentador"], ["c9", "Cavalo chique"],
  ["c10", "Zé goiaba"], ["c11", "Cachorro sábio"], ["c12", "paiN Alpha"], ["c13", "Vaca esperta"], ["c14", "Lata roxa"], ["c15", "Veadinho"], ["c16", "CJ"], ["c17", "Gatinho"]];
const splash = { el: null, gain: null, started: false, forca: false };
const splashOpen = () => !!document.getElementById("welcome");
const splashHoje = () => new Date().toLocaleDateString("sv-SE");
/* mostra? convite sempre; link para algo específico (#u/fulano, #post/…, #pacote/camp/…) nunca; no resto, uma vez por dia */
function splashDeve() { if (/^#[^/]+\/./.test(location.hash)) return false; return !!lsGet("invite") || lsGet("abertura-dia") !== splashHoje() }
/* data especial: gorro de 1 a 25/12; festa de Ano Novo de 31/12 a 2/1 */
function splashData(d = new Date()) { const m = d.getMonth() + 1, x = d.getDate(); return m === 12 && x <= 25 ? "natal" : (m === 12 && x === 31) || (m === 1 && x <= 2) ? "ano" : "" }

/* ---------- som: respeita a música desligada nas configurações e a escolha feita aqui ---------- */
const splashSom = () => splash.forca || (musicOn() && lsGet("abertura-som") !== false);
function splashSound() {
  if (!splashOpen() || !splashSom() || (splash.el && !splash.el.paused)) return;
  if (!splash.el) { const a = mediaSrc(new Audio(), "musica/entrada.mp3"); a.loop = true; a.preload = "auto"; a.setAttribute("playsinline", ""); splash.el = a; splash.gain = wire(a, .55) }
  const pr = splash.el.play(); resumeCtx();
  if (pr) pr.then(() => { if (!splashOpen() || !splashSom()) { splash.el.pause(); return } splash.started = true; fade(splash.gain, splash.el, .55, 500); splashSomUI() }).catch(() => { });
}
function splashSomUI() {
  const b = document.getElementById("w-sound"); if (!b) return; const toca = !!(splash.el && !splash.el.paused), quer = splashSom();
  b.setAttribute("aria-pressed", String(toca)); b.innerHTML = `${ic(toca ? "music" : quer ? "music" : "mute")}<span>${toca ? "Som ligado" : quer ? "Toque para ouvir" : "Som desligado"}</span>`; b.classList.toggle("off", !toca && !quer);
}
function splashSomTroca() {
  if (splash.el && !splash.el.paused) { splash.forca = false; splash.started = false; lsSet("abertura-som", false); splash.el.pause() } else { splash.forca = true; lsSet("abertura-som", true); splashSound() }
  splashSomUI();
}

/* ---------- a turma em órbita ----------
   Cada um anda sobre uma elipse, com a mesma distância entre todos. Atrás do hipopótamo fica menor; na frente, maior. */
function splashOrbita(w, stage, convite) {
  const cast = [...stage.querySelectorAll(".cb")], N = cast.length, nome = stage.querySelector(".w-nome"), calmo = reduceMotion(), t0 = performance.now(); let G, raf = 0, viva = true, giro = 0, ult = t0, foco = null, fT = 0, mx = 0, my = 0, px = 0, py = 0, pronto = calmo;
  const mede = () => {
    const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return; const estreito = W < 620, s = Math.round(estreito ? Math.min(54, W * .128, H * .14) : Math.min(78, H * .19));
    const rx = Math.min(W / 2 - s * .56 - 2, estreito ? 999 : H * 1.02), ry = H / 2 - s * (estreito ? .54 : .62), T = [], P = 240; let L = 0, ax = rx, ay = 0;
    for (let i = 0; i <= P; i++) { const a = i / P * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; L += Math.hypot(x - ax, y - ay); ax = x; ay = y; T.push(L) }
    const tam = Math.min(s, L / N * .84); G = { W, H, s: tam, rx, ry, T, L, P, prof: estreito || convite ? 0 : .2 }; cast.forEach(c => { c.style.width = c.style.height = tam + "px"; c.style.margin = `${-tam / 2}px 0 0 ${-tam / 2}px` });
  };
  const ang = f => { const d = (f - Math.floor(f)) * G.L; let a = 0, b = G.P; while (b - a > 1) { const m = (a + b) >> 1; G.T[m] <= d ? a = m : b = m } const k = (d - G.T[a]) / Math.max(.001, G.T[b] - G.T[a]); return (a + k) / G.P * Math.PI * 2 };
  const volta = x => { const c = 1.4; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2 };
  const quadro = t => {
    if (!viva) return; if (!G) mede(); if (G) {
      const dt = Math.min(60, t - ult); ult = t; if (!calmo && !foco) giro += dt / 95000; px += (mx - px) * .07; py += (my - py) * .07;
      if (!calmo) { w.style.setProperty("--mx", px.toFixed(3)); w.style.setProperty("--my", py.toFixed(3)) }
      cast.forEach((c, i) => {
        const e = pronto ? 1 : Math.max(0, Math.min(1, (t - t0 - 500 - i * 55) / 620)), k = e >= 1 ? 1 : e <= 0 ? 0 : volta(e), a = ang(i / N + giro + (1 - k) * -.12), sen = Math.sin(a), x = Math.cos(a) * G.rx * k + px * 14 * (1 + sen), y = sen * G.ry * k + py * 8 * (1 + sen), z = Math.max(.01, k) * (1 + G.prof * sen);
        c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${z.toFixed(3)})`; c.style.opacity = Math.min(1, e * 3); c.style.zIndex = convite || sen < 0 ? 1 : 3;
        if (c === foco) { const m = nome.offsetWidth / 2 + 4; nome.style.transform = `translate3d(${Math.max(m, Math.min(G.W - m, G.W / 2 + x)).toFixed(1)}px,${(G.H / 2 + y + G.s * z / 2 + 5).toFixed(1)}px,0) translateX(-50%)` }
      });
    }
    raf = calmo && !foco ? 0 : requestAnimationFrame(quadro);
  };
  const pede = () => { if (!raf && viva) raf = requestAnimationFrame(quadro) }, refaz = () => { mede(); pede() };
  const mouse = e => { if (e.pointerType !== "mouse") return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1 };
  addEventListener("resize", refaz); w.addEventListener("pointermove", mouse, { passive: true }); pede();
  return {
    pula() { if (pronto) return; pronto = true; w.classList.add("pronto") },
    toca(c) { clearTimeout(fT); if (foco) foco.classList.remove("pulo"); void c.offsetWidth; foco = c; nome.textContent = CAST[+c.dataset.i][1]; nome.classList.add("on"); c.classList.add("pulo"); pede(); fT = setTimeout(() => { c.classList.remove("pulo"); nome.classList.remove("on"); foco = null }, 1700) },
    para() { viva = false; cancelAnimationFrame(raf); clearTimeout(fT); removeEventListener("resize", refaz) },
  };
}

const W_GORRO = `<svg class="w-chapeu gorro" viewBox="0 0 130 96" aria-hidden="true"><path d="M14 76C16 36 44 6 78 8c22 2 36 18 42 42-14-14-22-14-28-10 6 10 10 22 10 36z" fill="#DC2F3C"/><path d="M78 8c22 2 36 18 42 42-14-14-22-14-28-10C88 26 84 14 78 8z" fill="#B81F2C"/><rect x="5" y="68" width="106" height="24" rx="12" fill="#fff"/><circle cx="119" cy="54" r="11" fill="#fff"/></svg>`;

function showSplash() {
  if (splashOpen()) return;
  const inv = lsGet("invite"), data = splashData(), calmo = reduceMotion(), CORES = ["#FF5D73", "#FFC845", "#5BD1FF", "#8B7BFF", "#5EE3A1", "#FF8A3D"];
  const w = document.createElement("div"); w.id = "welcome"; w.className = "welcome" + (inv ? " conv" : "") + (calmo ? " calmo" : ""); w.tabIndex = -1; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "w-title");
  // balões só pelas laterais: o texto e os botões ficam livres
  const bal = Array.from({ length: 8 }, (_, i) => { const s = 30 + Math.random() * 24; return `<i class="bal" style="--c:${CORES[i % CORES.length]};${i % 2 ? "right" : "left"}:${innerWidth < 620 ? `${-(12 + Math.random() * 12).toFixed(0)}px` : `${(Math.random() * 9).toFixed(1)}%`};width:${s.toFixed(0)}px;height:${(s * 1.22).toFixed(0)}px;animation-duration:${(12 + Math.random() * 9).toFixed(1)}s,${(2.6 + Math.random() * 2).toFixed(1)}s;animation-delay:${(-Math.random() * 18).toFixed(1)}s,0s"></i>` }).join("");
  w.innerHTML = `<div class="w-rays" aria-hidden="true"></div><div class="w-bals" aria-hidden="true">${bal}</div><canvas class="w-fx" aria-hidden="true"></canvas>
    <header class="w-top"><span class="logo" role="img" aria-label="Movimento Enzola"></span><button class="w-sound" id="w-sound" type="button"></button></header>
    <div class="w-card"><div class="w-stage" aria-hidden="true">${CAST.map(([f], i) => `<button class="cb" type="button" tabindex="-1" data-i="${i}"><img src="convite/${f}.jpg" alt="" draggable="false"></button>`).join("")}
      ${inv ? `<div class="w-ticket"><div class="w-tk-art"><img src="ia-enzola.webp" alt="" width="150" height="150"><span>VIP</span></div>
        <div class="w-tk-body"><small>CONVITE ESPECIAL</small><b>@${esc(inv)}</b><span>te chamou para jogar no</span><strong>Jogos Enzola</strong></div>
        <div class="w-tk-stub" aria-hidden="true"><span>ENTRADA LIBERADA</span></div></div>`
      : `<button class="w-hip" type="button" tabindex="-1"><span><img src="hipopotamo.webp" alt="" draggable="false">${data === "natal" ? W_GORRO : ""}</span></button>`}<span class="w-nome"></span></div>
      <div class="w-txt"><h1 id="w-title"></h1><p id="w-sub"></p><div class="w-acts" id="w-acts"></div></div></div>`;
  document.body.append(w); document.documentElement.classList.add("splash-on");
  const stage = w.querySelector(".w-stage"), orb = splashOrbita(w, stage, !!inv), fogos = fireworks(w.querySelector(".w-fx"), data === "ano"), hip = w.querySelector(".w-hip");
  /* quem está chegando: visitante novo escolhe criar conta ou entrar; quem já está logado só continua */
  let quem = ""; const temSessao = (() => { try { return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)) } catch (e) { return false } })();
  const pinta = () => {
    const sabe = typeof sessionKnown !== "undefined" && sessionKnown, on = sabe ? !!user : temSessao, nm = on && user && profile && !(typeof ehConv === "function" && ehConv()) ? nick() : "", k = on + nm; if (k === quem) return; quem = k;
    const tinha = w.querySelector("#w-acts").contains(document.activeElement);
    w.querySelector("#w-title").textContent = on ? (nm ? `Bem-vindo de volta, ${nm}!` : "Bem-vindo de volta!") : inv ? "Você foi convidado!" : data === "ano" ? "Feliz Ano Novo!" : "Jogos Enzola";
    w.querySelector("#w-sub").innerHTML = on ? (data === "ano" ? "Feliz Ano Novo da turma do Enzola." : "A turma já está te esperando.") : inv ? `Crie sua conta e você e <b>@${esc(inv)}</b> já viram amigos.` : "Minigames, amigos, chamadas e ferramentas num lugar só.";
    w.querySelector("#w-acts").innerHTML = on ? `<button class="btn w-go" id="w-go" data-w="">Continuar</button>` : `<button class="btn w-go" id="w-go" data-w="signup">${inv ? "Aceitar convite" : "Criar conta"}</button><button class="btn w-ja" data-w="login">Já tenho conta</button>`;
    if (tinha) w.querySelector("#w-go").focus();
  };
  pinta(); const pT = setInterval(pinta, 250); splashSomUI(); splashSound();   // muitos navegadores bloqueiam o som; aí começa no primeiro toque na tela
  const sai = modo => {
    if (w.classList.contains("out")) return; clearInterval(pT); lsSet("abertura-dia", splashHoje()); if (modo && !user && typeof setAuthMode === "function") setAuthMode(modo);
    w.id = "welcome-out"; w.classList.add("out"); document.removeEventListener("keydown", tecla, true);   // sem o id, o site já conta a abertura como fechada
    const mudo = !splash.forca && lsGet("abertura-som") === false; if (splash.el) { const a = splash.el; fade(splash.gain, a, 0, 300); setTimeout(() => a.pause(), 320) }
    const fim = calmo ? 250 : 800; setTimeout(() => { orb.para(); fogos.para(); w.remove(); document.documentElement.classList.remove("splash-on"); musicUI(); if (typeof lbAdMaybe === "function") setTimeout(lbAdMaybe, 250) }, fim);
    if (mudo) bgm.userPaused = true; else setTimeout(() => musicPlay(), 0);   // quem silenciou a abertura entra em silêncio; o toque no botão libera a playlist
  };
  const tecla = ev => {
    if (ev.key === "Escape") { ev.preventDefault(); sai("login") } else if (ev.key === "Enter" && !w.querySelector("button:focus")) { ev.preventDefault(); w.querySelector("#w-go").click() }
    else if (ev.key === "Tab") { const L = [...w.querySelectorAll("button:not([tabindex])")], i = L.indexOf(document.activeElement); ev.preventDefault(); L[(i + (ev.shiftKey ? -1 : 1) + L.length) % L.length].focus() }
  };
  document.addEventListener("keydown", tecla, true); w.addEventListener("pointerdown", orb.pula);
  w.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || w.classList.contains("out")) return;
    if (b.dataset.w !== undefined) sai(b.dataset.w); else if (b.id === "w-sound") splashSomTroca(); else if (b.classList.contains("cb")) orb.toca(b);
    else if (b === hip) { hip.classList.remove("festa"); void hip.offsetWidth; hip.classList.add("festa"); const r = hip.getBoundingClientRect(); fogos.confete(r.left + r.width / 2, r.top + r.height * .3) }
  });
  w.focus({ preventScroll: true });
}
/* fogos leves num canvas e o confete do hipopótamo (desligados em "Reduzir animações") */
function fireworks(cv, festa) {
  if (!cv || reduceMotion()) return { para() { }, confete() { } };
  const g = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1); let W = 0, H = 0, parts = [], raf = 0, last = 0, next = 1500, alive = true;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0) }; size(); addEventListener("resize", size);
  const COLS = festa ? ["#FFD166", "#FFE9A8", "#FFFFFF", "#FBBF24"] : ["#FFD166", "#FF6B8B", "#7BDFF2", "#B8A1FF", "#9BF6C1", "#FFFFFF"], cor = () => COLS[Math.floor(Math.random() * COLS.length)];
  const burst = () => { const x = W * (.1 + Math.random() * .8), y = H * (.08 + Math.random() * .3), c = cor(), n = (festa ? 44 : 26) + Math.floor(Math.random() * 14); for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + Math.random() * .2, v = (festa ? 1.8 : 1.2) + Math.random() * 1.8; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c }) } };
  const tick = t => {
    if (!alive) return; const dt = Math.min(50, t - (last || t)), f = dt / 16; last = t; next -= dt; if (next <= 0 && !document.hidden) { burst(); next = (festa ? 380 : 1500) + Math.random() * (festa ? 500 : 1700) }
    g.clearRect(0, 0, W, H); parts = parts.filter(p => p.life > 0);
    for (const p of parts) {
      p.x += p.vx * f; p.y += p.vy * f; p.vy += (p.r ? .16 : .03) * f; p.vx *= .985; p.life -= (p.r ? .008 : .012) * f; g.globalAlpha = Math.max(0, Math.min(1, p.life * (p.r ? 3 : .85))); g.fillStyle = p.c;
      if (p.r) { p.a += p.va * f; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9); g.restore() } else { g.beginPath(); g.arc(p.x, p.y, 1.9, 0, 7); g.fill() }
    }
    g.globalAlpha = 1; raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return {
    para() { alive = false; cancelAnimationFrame(raf); removeEventListener("resize", size) },
    confete(x, y) { const C = ["#FBBF24", "#FFE08A", "#6C93FF", "#FF5D73", "#5EE3A1", "#FFFFFF"]; if (parts.length > 500) return; for (let i = 0; i < 70; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 3 + Math.random() * 7; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: C[i % C.length], r: 3 + Math.random() * 3, a: Math.random() * 6, va: (Math.random() - .5) * .4 }) } },
  };
}
