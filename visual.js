/* Jogos Enzola — Visual do site: fundo animado, efeito de toque, ponteiro do mouse, mascote passeando, comemoração, abertura e som dos botões.
   Tudo é comprado na loja e fica em profiles.settings (fun, toq, pon, mas, com, abe, som); só a própria pessoa vê.
   Os desenhos são feitos aqui, sem baixar imagem. Nada roda com a aba escondida, dentro dos jogos, com "menos movimento" ligado
   ou com o botão "Efeitos do site" desligado nas Configurações. */
window.VS = (function () {
  const PRE = { fun: "a-", toq: "q-", pon: "c-", mas: "z-", com: "j-", abe: "o-", som: "s-" }, RM = matchMedia("(prefers-reduced-motion: reduce)"), claro = () => document.documentElement.dataset.theme === "light";
  const ligado = () => lsGet("pref-visual") !== false, quieto = () => RM.matches || document.documentElement.classList.contains("calm"), R = Math.random, TAU = Math.PI * 2;

  /* o que vale agora: o item aberto na loja, o que está no provador ou o que está em uso */
  function vale(k) {
    if ($("#lgs-ovl") && !vt.q.trim()) { const x = vt.item && vtX(vt.item); if (x) { if (x.kind === k) return vtCod(x) } else if (vt.aba === "provador" && k in pv.S) return pv.S[k] ? pv.S[k].slice(2) : "" }
    const c = typeof profile !== "undefined" && profile && W.ok ? vtCfg(k) : ""; return c && skinHas(PRE[k] + c) ? c : "";
  }
  const usa = k => ligado() ? vale(k) : "";

  /* ---------- formas ---------- */
  const F = {
    estrela(x, r) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q) } x.closePath(); x.fill() },
    coracao(x, r) { x.beginPath(); x.moveTo(0, r * .9); x.bezierCurveTo(-r * 1.5, -r * .2, -r * .7, -r * 1.2, 0, -r * .35); x.bezierCurveTo(r * .7, -r * 1.2, r * 1.5, -r * .2, 0, r * .9); x.fill() },
    gota(x, r) { x.beginPath(); x.moveTo(0, -r * 1.25); x.bezierCurveTo(r * .3, -r * .5, r * .9, 0, r * .9, r * .4); x.arc(0, r * .4, r * .9, 0, Math.PI); x.bezierCurveTo(-r * .9, 0, -r * .3, -r * .5, 0, -r * 1.25); x.fill() },
    melancia(x, r) { const m = (q, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, -r * .35, q, 0, Math.PI); x.closePath(); x.fill() }; m(r * 1.15, "#1F8A45"); m(r * 1.0, "#E9F8D2"); m(r * .9, "#F2415A"); x.fillStyle = "#3A0E16"; for (const [u, v] of [[-.45, 0], [0, .12], [.45, 0], [-.2, -.17], [.22, -.17]]) { x.beginPath(); x.ellipse(u * r, v * r, r * .06, r * .11, 0, 0, TAU); x.fill() } },
    moeda(x, r, t = 0) { const w = Math.abs(Math.cos(t * 6)) * .85 + .15; x.fillStyle = "#C98A08"; x.beginPath(); x.ellipse(0, 0, r * w, r, 0, 0, TAU); x.fill(); x.fillStyle = "#FFCE3A"; x.beginPath(); x.ellipse(0, 0, r * w * .8, r * .8, 0, 0, TAU); x.fill(); x.fillStyle = "#FFF0B0"; x.fillRect(-r * w * .12, -r * .45, r * w * .24, r * .9) },
    papel(x, r) { x.fillRect(-r * .5, -r * .9, r, r * 1.8) },
    faisca(x, r) { x.fillRect(-r * 1.5, -r * .16, r * 3, r * .32) },
    folha(x, r) { x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(0, -r * .95, r, 0); x.quadraticCurveTo(0, r * .95, -r, 0); x.fill(); x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = Math.max(.6, r * .09); x.beginPath(); x.moveTo(-r * .8, 0); x.lineTo(r * .8, 0); x.stroke() },
    peixe(x, r) { x.beginPath(); x.ellipse(0, 0, r, r * .52, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-r * .8, 0); x.lineTo(-r * 1.55, -r * .5); x.lineTo(-r * 1.55, r * .5); x.closePath(); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(r * .55, -r * .1, r * .14, 0, TAU); x.fill(); x.fillStyle = "#111"; x.beginPath(); x.arc(r * .58, -r * .1, r * .07, 0, TAU); x.fill() },
  };

  /* ---------- fundos: cada um cria as peças, move e pinta. d = profundidade (0 longe, 1 perto) ---------- */
  const volta = (p, w, h, m = 30) => { if (p.y > h + m) { p.y = -m; p.x = R() * w } if (p.y < -m) { p.y = h + m; p.x = R() * w } if (p.x > w + m) p.x = -m; if (p.x < -m) p.x = w + m };
  const FUN = {
    chuva: { q: 90, p: (w, h) => ({ x: R() * w, y: R() * h, d: R() }), a(p, dt, w, h) { p.y += (520 + p.d * 520) * dt; p.x -= (70 + p.d * 60) * dt; volta(p, w, h) }, d(x, p, c) { x.strokeStyle = c ? `rgba(44,84,160,${.16 + p.d * .2})` : `rgba(176,206,255,${.12 + p.d * .26})`; x.lineWidth = .8 + p.d * 1.2; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x + 2 + p.d * 2, p.y - 12 - p.d * 18); x.stroke() } },
    neve: { q: 70, p: (w, h) => ({ x: R() * w, y: R() * h, d: R(), f: R() * TAU }), a(p, dt, w, h, t) { p.y += (16 + p.d * 38) * dt; p.x += Math.sin(t * .8 + p.f) * 14 * dt; volta(p, w, h) }, d(x, p, c) { x.fillStyle = c ? `rgba(96,128,196,${.2 + p.d * .28})` : `rgba(255,255,255,${.22 + p.d * .5})`; x.beginPath(); x.arc(p.x, p.y, 1 + p.d * 2.6, 0, TAU); x.fill() } },
    vagalumes: { q: 26, p: (w, h) => ({ x: R() * w, y: h * .2 + R() * h * .8, d: R(), f: R() * TAU, v: R() * TAU }), a(p, dt, w, h, t) { p.v += (R() - .5) * 2.4 * dt; p.x += Math.cos(p.v) * 20 * dt; p.y += Math.sin(p.v) * 15 * dt; volta(p, w, h) }, d(x, p, c, t) { const a = Math.max(0, Math.sin(t * 1.5 + p.f)) * (.5 + p.d * .5), r = 9 + p.d * 11, g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, c ? `rgba(196,140,0,${a})` : `rgba(246,255,150,${a})`); g.addColorStop(.25, c ? `rgba(222,170,20,${a * .5})` : `rgba(214,246,90,${a * .5})`); g.addColorStop(1, "rgba(200,240,80,0)"); x.fillStyle = g; x.fillRect(p.x - r, p.y - r, r * 2, r * 2) } },
    mar: { q: 30, c(x, w, h, t, c) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c ? "rgba(70,170,220,.22)" : "rgba(40,150,210,.26)"); g.addColorStop(1, c ? "rgba(20,90,150,.14)" : "rgba(3,30,70,.3)"); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const u = w * (i + .5) / 5 + Math.sin(t * .25 + i) * 50; x.fillStyle = `rgba(190,240,255,${.035 + .02 * Math.sin(t * .5 + i * 2)})`; x.beginPath(); x.moveTo(u - 20, 0); x.lineTo(u + 34, 0); x.lineTo(u + 190, h); x.lineTo(u - 30, h); x.fill() } },
      p: (w, h, i) => i < 9 ? { k: 1, x: R() * w, y: h * .15 + R() * h * .75, d: R(), s: R() < .5 ? -1 : 1, f: R() * TAU, c: ["#FF9F43", "#FFD93D", "#4CC9F0", "#FF6B8F", "#7BE495"][i % 5] } : { x: R() * w, y: R() * h, d: R(), f: R() * TAU }, a(p, dt, w, h, t) { if (p.k) { p.x += p.s * (16 + p.d * 26) * dt; p.y += Math.sin(t + p.f) * 5 * dt } else { p.y -= (18 + p.d * 34) * dt; p.x += Math.sin(t * 1.6 + p.f) * 10 * dt } volta(p, w, h, 40) },
      d(x, p, c) { if (p.k) { x.save(); x.translate(p.x, p.y); x.scale(p.s, 1); x.globalAlpha = .34 + p.d * .3; x.fillStyle = p.c; F.peixe(x, 9 + p.d * 9); x.restore() } else { x.strokeStyle = c ? "rgba(30,110,170,.35)" : "rgba(200,240,255,.34)"; x.lineWidth = 1.2; x.beginPath(); x.arc(p.x, p.y, 2 + p.d * 5, 0, TAU); x.stroke() } } },
    cadentes: { q: 84, p: (w, h, i) => i < 3 ? { k: 1, x: 0, y: 0, z: -1 - i * 3 - R() * 3 } : { x: R() * w, y: R() * h, d: R(), f: R() * TAU }, a(p, dt, w, h) { if (!p.k) return; p.z += dt; if (p.z > 0 && p.z - dt <= 0) { p.x = w * (.25 + R() * .85); p.y = R() * h * .45 } if (p.z > 1.1) p.z = -2.5 - R() * 6 }, d(x, p, c, t) { if (p.k) { if (p.z < 0) return; const u = p.x - p.z * 430, v = p.y + p.z * 210, a = Math.sin(Math.min(1, p.z / 1.1) * Math.PI) * .9, g = x.createLinearGradient(u, v, u + 120, v - 58); g.addColorStop(0, c ? `rgba(60,90,200,${a})` : `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(160,190,255,0)"); x.strokeStyle = g; x.lineWidth = 2.2; x.lineCap = "round"; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 120, v - 58); x.stroke() } else { x.fillStyle = c ? `rgba(70,96,180,${.2 + .22 * Math.sin(t * 1.4 + p.f)})` : `rgba(255,255,255,${.34 + .3 * Math.sin(t * 1.4 + p.f)})`; x.beginPath(); x.arc(p.x, p.y, .6 + p.d * 1.2, 0, TAU); x.fill() } } },
    folhas: { q: 24, p: (w, h, i) => ({ x: R() * w, y: R() * h, d: R(), f: R() * TAU, g: R() * TAU, c: ["#7ED957", "#FF9F1C", "#E4572E", "#F4C430", "#2FBF5A"][i % 5] }), a(p, dt, w, h, t) { p.y += (22 + p.d * 34) * dt; p.x += Math.sin(t * .9 + p.f) * 34 * dt; p.g += (.5 + p.d) * dt; volta(p, w, h) }, d(x, p, c, t) { x.save(); x.translate(p.x, p.y); x.rotate(p.g); x.scale(1, .45 + .55 * Math.abs(Math.sin(t * 1.3 + p.f))); x.globalAlpha = .36 + p.d * .34; x.fillStyle = p.c; F.folha(x, 7 + p.d * 7); x.restore() } },
    bolhas: { q: 26, p: (w, h) => ({ x: R() * w, y: R() * h, d: R(), f: R() * TAU }), a(p, dt, w, h, t) { p.y -= (14 + p.d * 26) * dt; p.x += Math.sin(t * .8 + p.f) * 13 * dt; volta(p, w, h, 50) }, d(x, p, c) { const r = 8 + p.d * 24, g = x.createRadialGradient(p.x - r * .35, p.y - r * .35, r * .1, p.x, p.y, r); g.addColorStop(0, c ? "rgba(120,150,255,.2)" : "rgba(255,255,255,.2)"); g.addColorStop(.7, c ? "rgba(120,150,255,.05)" : "rgba(160,200,255,.05)"); g.addColorStop(1, c ? "rgba(150,90,220,.3)" : "rgba(214,180,255,.32)"); x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, r, 0, TAU); x.fill(); x.fillStyle = `rgba(255,255,255,${c ? .8 : .5})`; x.beginPath(); x.ellipse(p.x - r * .42, p.y - r * .45, r * .16, r * .09, -.7, 0, TAU); x.fill() } },
    cidade: { q: 1, p: (w, h) => { const L = [[], []]; for (const k of [0, 1]) for (let u = -10; u < w; ) { const a = (k ? 46 : 62) + R() * (k ? 46 : 54), b = h * (k ? .1 : .17) + R() * h * (k ? .17 : .2), j = []; for (let y = 12; y < b - 10; y += 17) for (let z = 9; z < a - 12; z += 15) if (R() < .42) j.push([z, y, R() * TAU, R() < .12]); L[k].push([u, a, b, j]); u += a + (k ? 5 : 0) } return { L, e: Array.from({ length: 46 }, () => [R(), R() * .55, R() * TAU]) } }, a() { },
      d(x, p, c, t, w, h) { for (const [u, v, f] of p.e) { x.fillStyle = c ? "rgba(80,100,180,.22)" : `rgba(255,255,255,${.3 + .24 * Math.sin(t + f)})`; x.beginPath(); x.arc(u * w, v * h, 1.1, 0, TAU); x.fill() } x.fillStyle = c ? "rgba(246,196,80,.4)" : "rgba(255,244,210,.5)"; x.beginPath(); x.arc(w * .82, h * .17, Math.min(34, w * .06), 0, TAU); x.fill(); p.L.forEach((Q, k) => { for (const [u, a, b, j] of Q) { x.fillStyle = c ? k ? "rgba(112,126,180,.3)" : "rgba(140,152,200,.22)" : k ? "rgba(8,11,32,.66)" : "rgba(28,36,84,.5)"; x.fillRect(u, h - b, a, b); for (const [z, y, f, q] of j) { const l = q ? Math.sin(t * .9 + f) > 0 ? 1 : .15 : 1; x.fillStyle = `rgba(255,${c ? 170 : 214},${c ? 60 : 120},${(k ? .5 : .3) * l})`; x.fillRect(u + z, h - b + y, 6, 8) } } }) } },
  };
  /* uma tela com um fundo: serve para o site, para o provador e para os cartões */
  function cena(cv, k, vivo, fps = 30) {
    const M = FUN[k], x = cv.getContext("2d"); let P = [], w = 0, h = 0, t = R() * 20, ult = 0, id = 0, fim = false;
    const mede = () => { const q = Math.min(1.5, devicePixelRatio || 1), a = cv.clientWidth, b = cv.clientHeight; if (!a || !b || a === w && b === h) return !!w; w = a; h = b; cv.width = a * q; cv.height = b * q; x.setTransform(q, 0, 0, q, 0, 0); const n = M.q === 1 ? 1 : Math.max(8, Math.round(M.q * Math.min(1.25, Math.max(.22, w * h / 9e5)))); P = Array.from({ length: n }, (_, i) => M.p(w, h, i)); return true };
    const pinta = () => { x.clearRect(0, 0, w, h); const c = claro(); if (M.c) M.c(x, w, h, t, c); for (const p of P) M.d(x, p, c, t, w, h) };
    const roda = a => { if (fim) return; if (!cv.isConnected) { fim = true; return } id = requestAnimationFrame(roda); if (a - ult < 1000 / fps) return; const dt = Math.min(.06, (a - ult) / 1000); ult = a; if (!mede() || document.hidden || cv.dataset.pausa) return; t += dt; for (const p of P) M.a(p, dt, w, h, t); pinta() };
    if (mede()) { for (const p of P) if (p.k && k === "cadentes") { p.z = .45; p.x = w * 1.1; p.y = h * .1 } pinta() } if (vivo && !quieto()) id = requestAnimationFrame(roda); return { para() { fim = true; cancelAnimationFrame(id) } };
  }

  /* ---------- o fundo do site ---------- */
  let fu = null;
  function fundo() {
    const k = usa("fun"); if (fu && fu.k === k) { fu.cv.dataset.pausa = parado() ? "1" : ""; return } if (fu) { fu.c.para(); fu.cv.remove(); fu = null } if (!k || !FUN[k]) return;
    const cv = document.createElement("canvas"); cv.id = "vs-fundo"; cv.setAttribute("aria-hidden", "true"); document.body.prepend(cv); fu = { k, cv, c: cena(cv, k, true) };
  }
  const parado = () => !!(document.body.dataset.arGame || document.documentElement.classList.contains("lg-open"));

  /* ---------- rajadas: toque e comemoração numa tela por cima de tudo, que só existe enquanto há algo voando ---------- */
  let to = null;
  function topo() { if (to) return to; const cv = document.createElement("canvas"); cv.id = "vs-topo"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv); const q = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; cv.width = w * q; cv.height = h * q; const x = cv.getContext("2d"); x.scale(q, q); to = { cv, x, w, h, P: [], u: performance.now(), luz: 0 }; requestAnimationFrame(anda); return to }
  function anda(a) {
    if (!to) return; const dt = Math.min(.05, (a - to.u) / 1000), { x, w, h } = to; to.u = a; x.clearRect(0, 0, w, h); if (to.luz > 0) { x.fillStyle = `rgba(226,234,255,${to.luz})`; x.fillRect(0, 0, w, h); to.luz -= dt * 2.6 }
    to.P = to.P.filter(p => { p.t += dt; if (p.t < 0) return true; if (p.t > p.v || p.y > h + 60) return false; if (p.fim && p.t + dt > p.v) p.fim(p); p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = Math.min(1, (p.v - p.t) / p.v * 2.2); x.fillStyle = p.c; if (p.raio) raio(x, p); else F[p.f](x, p.s * (p.cresce ? .6 + p.t / p.v : 1), p.t); x.restore(); return true });
    if (to.P.length || to.luz > 0) requestAnimationFrame(anda); else { to.cv.remove(); to = null }
  }
  const poe = (n, f) => { const T = topo(); for (let i = 0; i < n; i++) T.P.push({ t: 0, v: .7, g: 500, vr: (R() - .5) * 9, r: 0, s: 7, vx: 0, vy: 0, c: "#fff", f: "estrela", ...f(i, T) }) };
  const roda = (n, v, i) => { const a = i * TAU / n + R() * .5, q = v * (.55 + R() * .6); return { vx: Math.cos(a) * q, vy: Math.sin(a) * q } }, cor = L => L[R() * L.length | 0];
  const TOQ = {
    estrelas: (x, y) => poe(8, i => ({ x, y, ...roda(8, 170, i), g: 120, c: cor(["#FFE066", "#FFF6C2", "#FFC531"]), s: 4 + R() * 5 })),
    gotas: (x, y) => poe(9, i => ({ x, y, vx: (R() - .5) * 220, vy: -120 - R() * 170, g: 720, vr: 0, f: "gota", c: cor(["#63C7FF", "#9ADFFF", "#3BA6EE"]), s: 3 + R() * 4 })),
    coracoes: (x, y) => poe(6, () => ({ x, y, vx: (R() - .5) * 110, vy: -90 - R() * 120, g: -30, vr: (R() - .5) * 2, v: .95, f: "coracao", c: cor(["#FF5D8F", "#FF9DBE", "#FF2E63"]), s: 5 + R() * 6 })),
    melancia: (x, y) => poe(6, i => ({ x, y, vx: (R() - .5) * 260, vy: -150 - R() * 160, g: 760, f: "melancia", s: 7 + R() * 5, v: .9 })),
    moedas: (x, y) => poe(6, () => ({ x, y, vx: (R() - .5) * 220, vy: -190 - R() * 150, g: 820, vr: 0, f: "moeda", s: 7 + R() * 3, v: .9 })),
    faiscas: (x, y) => poe(14, i => { const q = roda(14, 300, i); return { x, y, ...q, g: 300, vr: 0, r: Math.atan2(q.vy, q.vx), f: "faisca", c: cor(["#FFF2A8", "#FFB02E", "#FF7A2B"]), s: 4 + R() * 3, v: .45 } }),
  };
  const CF = ["#FF5D8F", "#FFD43B", "#4CC9F0", "#5DD39E", "#B388FF", "#FF9F43"], estoura = (x, y, c) => poe(38, i => ({ x, y, ...roda(38, 250, i), g: 170, c: R() < .2 ? "#fff" : c, s: 3 + R() * 3, v: 1 + R() * .4 }));
  const COM = {
    confete: () => poe(110, (i, T) => { const l = i % 2; return { x: l ? T.w + 10 : -10, y: T.h * .72, vx: (l ? -1 : 1) * (160 + R() * 620), vy: -420 - R() * 560, g: 820, vr: (R() - .5) * 14, f: "papel", c: cor(CF), s: 5 + R() * 5, v: 2.4, t: -R() * .35 } }),
    fogos: () => poe(6, (i, T) => { const c = CF[i % CF.length], y = T.h * (.16 + R() * .24), v = .75; return { x: T.w * (.14 + .72 * (i / 5)) + (R() - .5) * 40, y: T.h + 8, vy: -(T.h + 8 - y) / v, g: 0, vr: 0, r: Math.PI / 2, f: "faisca", c: "#FFF2C4", s: 5, v, t: -i * .26, fim: p => estoura(p.x, p.y, c) } }),
    melancia: () => poe(44, (i, T) => ({ x: R() * T.w, y: -40, vx: (R() - .5) * 60, vy: 120 + R() * 160, g: 520, f: "melancia", s: 12 + R() * 13, v: 2.6, t: -R() * 1.1 })),
    trovao: () => { const T = topo(); T.luz = .6; poe(2, i => { const a = T.w * (i ? .72 : .28) + (R() - .5) * 60; return { x: a, y: 0, g: 0, vr: 0, v: .5, t: -i * .32, raio: zigue(T.h * .8), c: "#E6EEFF" } }); setTimeout(() => { if (to) to.luz = .45 }, 320); poe(60, (i, T) => ({ x: R() * (T.w + 200), y: -30, vx: -90, vy: 760 + R() * 260, g: 0, vr: 0, r: Math.PI / 2 + .12, f: "faisca", c: "rgba(176,206,255,.8)", s: 6, v: 1.6, t: -R() * 1.1 })) },
  };
  const zigue = h => { const L = [[0, 0]]; let x = 0; for (let y = 0; y < h; y += h / 9) { x += (R() - .5) * 70; L.push([x, y + h / 9]) } return L };
  function raio(x, p) { x.strokeStyle = "rgba(150,180,255,.55)"; x.lineJoin = "round"; for (const l of [11, 4]) { x.lineWidth = l; if (l === 4) x.strokeStyle = "#fff"; x.beginPath(); p.raio.forEach(q => x.lineTo(q[0], q[1])); x.stroke() } }
  let fe = 0; function festa(k, ja) { k = k || usa("com"); if (!k || !COM[k] || quieto() || (!ja && Date.now() - fe < 8000)) return; fe = Date.now(); COM[k]() }

  /* ---------- ponteiros ---------- */
  const PON = {
    pata: [6, 6, `<g stroke="#fff" stroke-width="1.6"><ellipse cx="17" cy="21" rx="8" ry="6.8" fill="#6B5A63"/><ellipse cx="6.5" cy="11" rx="3.4" ry="4.4" fill="#6B5A63" transform="rotate(-28 6.5 11)"/><ellipse cx="14" cy="7" rx="3.5" ry="4.6" fill="#6B5A63"/><ellipse cx="22.5" cy="8.5" rx="3.4" ry="4.5" fill="#6B5A63" transform="rotate(18 22.5 8.5)"/></g>`],
    melancia: [3, 3, `<path d="M2 2L29 12A26 26 0 0 1 12 29Z" fill="#1F8A45" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 4L25 12A22 22 0 0 1 12 25Z" fill="#E9F8D2"/><path d="M4.5 4.5L22.5 11.5A19 19 0 0 1 11.5 22.5Z" fill="#F2415A"/><g fill="#3A0E16"><circle cx="11" cy="11" r="1.1"/><circle cx="16" cy="12.5" r="1.1"/><circle cx="12.5" cy="16.5" r="1.1"/></g>`],
    varinha: [4, 4, `<path d="M9 9L28 28" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M9 9L28 28" stroke="#5B2A9E" stroke-width="4" stroke-linecap="round"/><path d="M7 0l2 4.8 5.2.4-4 3.4 1.3 5L7 10.9 2.5 13.6l1.3-5-4-3.4L5 4.8Z" fill="#FFD43B" stroke="#fff" stroke-width="1"/>`],
    espada: [2, 2, `<path d="M2 2L8 3.5 22 17.5 17.5 22 3.5 8Z" fill="#DCE6F5" stroke="#23305A" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 4L19 19" stroke="#8FA3C9" stroke-width="1.3"/><path d="M14.5 24.5L24.5 14.5" stroke="#23305A" stroke-width="5" stroke-linecap="round"/><path d="M14.5 24.5L24.5 14.5" stroke="#FFC531" stroke-width="3" stroke-linecap="round"/><path d="M21 21L28 28" stroke="#23305A" stroke-width="5" stroke-linecap="round"/><path d="M21 21L28 28" stroke="#A8482B" stroke-width="3" stroke-linecap="round"/>`],
    controle: [3, 3, `<path d="M2 2l9 3-6 6Z" fill="#fff" stroke="#23305A" stroke-width="1.3" stroke-linejoin="round"/><rect x="7" y="11" width="24" height="15" rx="7.5" fill="#4C6FFF" stroke="#fff" stroke-width="1.6"/><path d="M13 15.5v6M10 18.5h6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="23" cy="20.5" r="1.8" fill="#FFD43B"/><circle cx="26.5" cy="16.8" r="1.8" fill="#FF5D8F"/>`],
  };
  const ponSrc = (k, z = 32) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${z}" height="${z}" viewBox="0 0 32 32" fill="none">${PON[k][2]}</svg>`);
  function ponteiro() { const k = usa("pon"), h = document.documentElement; if (k === (h.dataset.pon || "")) return; if (!k || !PON[k]) { delete h.dataset.pon; h.style.removeProperty("--pon"); return } h.dataset.pon = k; h.style.setProperty("--pon", `url("${ponSrc(k)}") ${PON[k][0]} ${PON[k][1]}, auto`) }

  /* ---------- som dos botões ---------- */
  const SOM = { bolha: c => nota(c, "sine", 420, 980, .09, .16), arcade: c => { nota(c, "square", 660, 660, .05, .05); nota(c, "square", 990, 990, .07, .05, .05) }, tambor: c => nota(c, "sine", 190, 62, .17, .3), madeira: c => { nota(c, "triangle", 880, 720, .045, .2); nota(c, "sine", 1700, 1400, .025, .06) } };
  function nota(c, tipo, a, b, d, v, ini = 0) { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + ini; o.type = tipo; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .02) }
  function som(k) { const c = typeof audioCtx === "function" ? audioCtx() : null; if (!c || !SOM[k]) return; try { if (c.state !== "running") c.resume(); SOM[k](c) } catch (e) { } }

  /* ---------- mascote passeando ---------- */
  let ma = null; const FALA = ["Bora jogar?", "Cadê a melancia?", "Tô de olho!", "Oi!", "Que preguiça…", "Hoje tem Termo?", "Abre um baú!", "Hipopótamo também anda."];
  const masImg = () => { const s = skinOf(typeof skinPerfil === "function" ? skinPerfil() : "classico"); return s.kind === "hip" ? s.img : "hipopotamo.webp" };
  function mascote() {
    const on = !!usa("mas"); if (!on) { if (ma) { clearTimeout(ma.t); ma.el.remove(); ma = null } return } if (ma) { const i = ma.el.querySelector("img"), s = masImg(); if (i.getAttribute("src") !== s) i.src = s; return }
    const el = document.createElement("div"); el.id = "vs-mas"; el.setAttribute("aria-hidden", "true"); el.innerHTML = `<div class="vm-s"><img src="${masImg()}" alt="" draggable="false"></div><em hidden></em>`; document.body.append(el); ma = { el, x: 60, t: 0 }; el.style.transform = "translateX(60px)"; ma.t = setTimeout(passeia, 1200);
  }
  function passeia() {
    if (!ma) return; const el = ma.el, lim = Math.max(80, innerWidth - 150); if (document.hidden || quieto() || R() < .3) { ma.t = setTimeout(passeia, 2500 + R() * 4000); return }
    const x = 50 + R() * (lim - 50), d = Math.abs(x - ma.x) / 42; el.classList.toggle("esq", x < ma.x); el.classList.add("anda"); el.style.transition = `transform ${d.toFixed(2)}s linear`; el.style.transform = `translateX(${x.toFixed(0)}px)`; ma.x = x; ma.t = setTimeout(() => { if (!ma) return; el.classList.remove("anda"); ma.t = setTimeout(passeia, 1800 + R() * 5000) }, d * 1000);
  }
  function falaMas() { const e = ma.el.querySelector("em"); e.textContent = cor(FALA); e.hidden = false; ma.el.classList.remove("pula"); void ma.el.offsetWidth; ma.el.classList.add("pula"); clearTimeout(ma.f); ma.f = setTimeout(() => { if (ma) { e.hidden = true; ma.el.classList.remove("pula") } }, 2200) }

  /* ---------- abertura: fica no aparelho, porque a tela aparece antes de a conta carregar ---------- */
  function abertura() { if (typeof profile === "undefined" || !profile || !W.ok) return; const c = ligado() ? vtCfg("abe") : "", k = c && skinHas(PRE.abe + c) ? c : ""; try { k ? localStorage.setItem("abe", k) : localStorage.removeItem("abe") } catch (e) { } }

  function sync() { fundo(); ponteiro(); mascote(); abertura() }

  /* ---------- na loja ---------- */
  const mock = `<i class="d1"></i><i class="d2"></i><i class="d3"></i><i class="d4"></i>`;
  function arte(x, vivo) {
    const c = x.id.slice(2), k = x.kind; if (k === "fun") return `<span class="vs-a"><canvas data-vs-fun="${c}"${vivo ? " data-vivo" : ""}></canvas></span>`; if (k === "toq" || k === "com") return `<span class="vs-a"><canvas data-vs-raj="${k}:${c}"></canvas></span>`;
    if (k === "pon") return `<span class="vs-a pon"><img src="${ponSrc(c, 96)}" alt=""></span>`; if (k === "mas") return `<span class="vs-a mas"><span class="vm-s"><img src="${masImg()}" alt=""></span></span>`;
    if (k === "abe") return `<span class="vs-a abe abe-${c}"><i></i></span>`; return `<span class="vs-a som s-${c}">${"<i></i>".repeat(9)}</span>`;
  }
  /* a prévia grande, na página do item */
  const DICA = { fun: "O fundo se mexe atrás de tudo no site.", toq: "Toque em qualquer lugar para testar.", mas: "Ele anda no rodapé. Toque nele para ouvir o que tem a dizer.", com: "Aparece quando você ganha moedas.", abe: "É a tela que aparece enquanto o site abre.", som: "Toque em qualquer botão para ouvir." };
  const demo = x => `<div class="vs-demo k-${x.kind}">${x.kind === "fun" ? arte(x, 1) + mock : arte(x, 1)}${x.kind === "com" || x.kind === "som" ? `<button class="btn sm" data-vs-ve="${x.kind}:${x.id.slice(2)}">${ic("play")}${x.kind === "com" ? "Ver a comemoração" : "Ouvir"}</button>` : ""}</div><small>${x.kind === "pon" ? matchMedia("(pointer: fine)").matches ? "Mexa o mouse: o ponteiro já mudou." : "Só aparece no computador, com mouse." : DICA[x.kind]}</small>`;
  /* o site em miniatura, no provador */
  const provaSite = () => { const f = vale("fun"); return `<div class="vs-demo k-fun pv-s">${f ? `<span class="vs-a"><canvas data-vs-fun="${f}" data-vivo></canvas></span>` : ""}${mock}${vale("mas") ? `<span class="mini-m vm-s"><img src="${masImg()}" alt=""></span>` : ""}</div>` };
  function pinta(raiz) {
    for (const cv of raiz.querySelectorAll("canvas[data-vs-fun]:not([data-ok])")) { cv.dataset.ok = 1; cena(cv, cv.dataset.vsFun, "vivo" in cv.dataset, 24) }
    for (const cv of raiz.querySelectorAll("canvas[data-vs-raj]:not([data-ok])")) {   // retrato parado da rajada
      cv.dataset.ok = 1; const [k, c] = cv.dataset.vsRaj.split(":"), w = cv.clientWidth || 160, h = cv.clientHeight || 130, q = 2, x = cv.getContext("2d"); cv.width = w * q; cv.height = h * q; x.scale(q, q);
      const f = { melancia: "melancia", moedas: "moeda", gotas: "gota", coracoes: "coracao", faiscas: "faisca", confete: "papel", fogos: "estrela" }[c] || "estrela", L = { estrelas: ["#FFE066", "#FFF6C2"], gotas: ["#63C7FF", "#9ADFFF"], coracoes: ["#FF5D8F", "#FF9DBE"], faiscas: ["#FFF2A8", "#FF7A2B"] }[c] || CF;
      if (c === "trovao") { x.translate(w * .5, 0); x.scale(.9, 1); raio(x, { raio: [[0, 0], [-14, 26], [10, 40], [-10, 72], [14, 84], [-4, h]] }); continue }
      const n = k === "toq" ? 9 : 26; for (let i = 0; i < n; i++) { const a = i * 2.4, d = (k === "toq" ? 15 : 9) * Math.sqrt(i + .6) * (k === "toq" ? 1 : 1.5); x.save(); x.translate(w / 2 + Math.cos(a) * d * 1.25, h / 2 + Math.sin(a) * d); x.rotate(f === "faisca" ? a : f === "gota" || f === "coracao" ? 0 : i * 1.3); x.fillStyle = L[i % L.length]; F[f](x, (k === "toq" ? 8 : 6) + (i * 7 % 5), i); x.restore() }
    }
  }

  document.addEventListener("pointerdown", e => { if (!e.isTrusted && !window.__vsTeste || quieto() || document.body.dataset.arGame) return; const k = usa("toq"); if (k && TOQ[k]) TOQ[k](e.clientX, e.clientY) }, { passive: true, capture: true });
  document.addEventListener("click", e => {
    const t = e.target.closest ? e.target : null; if (!t) return; if (ma && t.closest("#vs-mas")) return falaMas(); const v = t.closest("[data-vs-ve]"); if (v) { const [k, c] = v.dataset.vsVe.split(":"); k === "com" ? festa(c, 1) : som(c); return }
    if (document.body.dataset.arGame || !t.closest("button,a,summary,[role=button],select")) return; const s = usa("som"); if (s) som(s)
  });
  document.addEventListener("change", e => { if (e.target.matches && e.target.matches("[data-visual]")) { lsSet("pref-visual", e.target.checked); sync(); toast(e.target.checked ? "Efeitos do site ligados." : "Efeitos do site desligados neste aparelho.") } });
  new MutationObserver(() => { if (fu) fundo() }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); new MutationObserver(() => { if (fu) fundo() }).observe(document.body, { attributes: true, attributeFilter: ["data-ar-game"] });
  return { sync, festa, som, arte, demo, provaSite, pinta, vale, PRE, FUN, TOQ, COM, PON, SOM };
})();
