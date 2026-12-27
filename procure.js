/* Jogos Enzola — Cadê o Enzola? (Minigames).
   Cenários lotados: ache o Enzola (sem fantasia), o procurado do cartaz ou todos os da lista. Alguns cenários são maiores que a tela (arraste para ver o resto),
   outros são no escuro (a lanterna segue o dedo) e em outros a multidão anda.
   30 fases com estrelas e o Sem fim, que vale recorde, medalha e desafio do dia. Missões, medalhas e quadros: arcade-base.js. */
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];   // outras telas também usam
(function () {
  const CHR = ["c1", "c2", "c3", "c4", "c5", "c6", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15", "c16", "c17"].map(i => `convite/${i}.jpg`).concat(["x-padre", "x-pato", "x-hamster", "x-lagartixa"].map(i => `cards/${i}.webp`));
  const ENZ = { id: "classico", name: "Enzola", src: "jogos/enzola.webp" }, NF = 30, MUNDOS = [["Praia", "#22c3d6", 6], ["Cidade", "#8b6cf0", 6], ["Neve", "#7fb8f0", 6], ["Floresta", "#3fb35f", 6], ["Espaço", "#ef5a9f", 6]], CEN = ["praia", "cidade", "neve", "floresta", "espaco", "festa", "campo", "deserto"];
  const skins = () => LG_SKINS.filter(s => s.kind === "hip" && s.id !== "classico").map(s => ({ id: s.id, name: s.name, src: s.img })), num = n => Number(n || 0).toLocaleString("pt-BR");
  let F = null, root = null, R = Math.random, stopLoop = null, esp = [];
  const cfg = () => ({ aba: "fases", ...(lsGet("fh-cfg") || {}) }), en = (a, b) => a + R() * (b - a), um = L => L[Math.floor(R() * L.length)], mistura = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  const depois = (fn, ms) => { const f = F; esp.push(setTimeout(() => { if (F === f) fn() }, ms)) }, para = () => { esp.forEach(clearTimeout); esp = [] };

  /* ---------- fases ----------
     alvo: enzola (n iguais) · cartaz (um procurado) · lista (3 diferentes); extra: anda, escuro; larg: quantas telas de largura */
  function faseDe(f) {
    const w = Math.floor((f - 1) / 6), k = (f - 1) % 6, lv = (f - 1) / (NF - 1);
    const X = { f, cen: CEN[w], lv, alvo: ["enzola", "cartaz", "enzola", "lista", "cartaz", "enzola"][k], n: [1, 1, 2, 3, 1, 3][k], larg: k === 5 ? 2.2 : k === 3 ? 1.5 + w * .15 : k === 0 && w ? 1.5 : 1, anda: (k === 4 && w % 2 === 0) || (k === 2 && w >= 2), escuro: k === 4 && w % 2 === 1 };
    if (f === 1) X.larg = 1; X.t = Math.round((X.n * 13 + 10) * (X.larg > 1 ? 1.1 + X.larg * .12 : 1) * (X.escuro ? 1.35 : 1) * (1.12 - lv * .3)); return X;
  }
  const tag = f => { const x = faseDe(f); return x.escuro ? "Escuro" : x.anda ? "Andando" : x.larg > 2 ? "Chefe" : x.alvo === "lista" ? "Lista" : x.alvo === "cartaz" ? "Procurado" : x.n > 1 ? x.n + " Enzolas" : x.larg > 1 ? "Cena larga" : "Enzola" };
  function rodada(n) {   // Sem fim: cada rodada sorteia o cenário e o jeito
    const lv = Math.min(1, (n - 1) / 24), a = R(), b = R(); let c; do c = um(CEN); while (F && c === F.ant); if (F) F.ant = c;
    const X = { cen: c, lv, alvo: n < 3 || a < .45 ? "enzola" : a < .82 ? "cartaz" : "lista", n: 1, larg: n > 4 && b < .3 ? 1.6 : 1, anda: n > 5 && b > .75, escuro: n > 7 && b > .55 && b <= .75 };
    X.n = X.alvo === "lista" ? 3 : X.alvo === "enzola" && n > 6 && a < .16 ? 2 : 1; X.ganho = Math.max(4.5, 11 - n * .3) * (1 + (X.n - 1) * .45) * (X.larg > 1 ? 1.3 : 1) * (X.escuro ? 1.35 : 1); return X;
  }

  /* ---------- cenários ---------- */
  function ceu(c, W, H, a, b) { const g = c.createLinearGradient(0, 0, 0, H * .5); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H) }
  function chao(c, W, H, y, a, b) { const g = c.createLinearGradient(0, H * y, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, H * y, W, H * (1 - y)) }
  const bola = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }, cada = (W, p, fn) => { for (let x = R() * p * .6, i = 0; x < W + p; x += p * en(.75, 1.25), i++) fn(x, i) };
  const nuvem = (c, x, y, s) => { c.fillStyle = "rgba(255,255,255,.85)"; for (const [a, b, r] of [[0, 0, 15], [18, 4, 12], [-17, 5, 11], [34, 8, 8]]) { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, 7); c.fill() } };
  function morros(c, W, H, y, amp, per, cor) { c.fillStyle = cor; c.beginPath(); c.moveTo(0, H); const f = R() * 6; for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, H * y - amp * (.5 + .5 * Math.sin(x / per + f)) - amp * .3 * Math.sin(x / per * 2.3 + f)); c.lineTo(W + 12, H); c.fill() }
  const FUNDO = {
    praia(c, W, H) {
      ceu(c, W, H, "#59bff0", "#dff5ff"); bola(c, W * .82, H * .1, H * .055, "#fff0a8"); cada(W, 210, x => nuvem(c, x, H * en(.04, .15), en(.7, 1.2))); c.fillStyle = "#1f93cf"; c.fillRect(0, H * .24, W, H * .2); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2; cada(W, 34, x => { const y = H * en(.26, .4); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y); c.stroke() });
      cada(W, 260, x => { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x, H * .2); c.lineTo(x, H * .29); c.lineTo(x + 26, H * .29); c.fill(); c.fillStyle = "#d9483b"; c.fillRect(x - 10, H * .295, 44, 6) }); chao(c, W, H, .4, "#f8e3b2", "#e6bf7a"); c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect(0, H * .397, W, 4);
      cada(W, 150, (x, i) => { const y = H * en(.5, .92), k = ["#ef4444", "#2f7de0", "#f5b301", "#18a86b"][i % 4]; c.fillStyle = "#8a5a2b"; c.fillRect(x - 2, y - 58, 4, 60); c.fillStyle = k; c.beginPath(); c.arc(x, y - 52, 34, Math.PI, 0); c.fill(); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.moveTo(x, y - 86); c.arc(x, y - 52, 34, -2.1, -1.05); c.fill() });
    },
    cidade(c, W, H) {
      ceu(c, W, H, "#27306b", "#f09aa9"); bola(c, W * .2, H * .1, H * .045, "#fff1c9"); for (const [k, a, b] of [["#4b4f8d", .14, .3], ["#343a72", .08, .22]]) cada(W, 62, x => { const w = en(38, 66), h = H * en(a, b), y = H * .42 - h; c.fillStyle = k; c.fillRect(x, y, w, h + 6); for (let yy = y + 8; yy < H * .4; yy += 13) for (let xx = x + 6; xx < x + w - 8; xx += 12) if (R() < .55) { c.fillStyle = R() < .8 ? "#ffd86b" : "#9fd7ff"; c.fillRect(xx, yy, 6, 7) } });
      chao(c, W, H, .42, "#8d93a8", "#666c84"); c.fillStyle = "#454a60"; c.fillRect(0, H * .6, W, H * .2); c.fillStyle = "#ffd84a"; for (let x = 10; x < W; x += 54) c.fillRect(x, H * .695, 28, 5); cada(W, 190, x => { c.fillStyle = "#2c3049"; c.fillRect(x - 2, H * .3, 5, H * .16); bola(c, x, H * .3, 16, "rgba(255,226,140,.35)"); bola(c, x, H * .3, 7, "#ffe9a6") });
    },
    neve(c, W, H) {
      ceu(c, W, H, "#7db9ea", "#eef7ff"); cada(W, 190, x => { const h = H * en(.16, .28), y = H * .42; c.fillStyle = "#8fa9cc"; c.beginPath(); c.moveTo(x - 90, y); c.lineTo(x, y - h); c.lineTo(x + 90, y); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x - 30, y - h * .67); c.lineTo(x, y - h); c.lineTo(x + 30, y - h * .67); c.lineTo(x + 10, y - h * .56); c.lineTo(x - 6, y - h * .68); c.lineTo(x - 18, y - h * .56); c.fill() }); chao(c, W, H, .4, "#fafdff", "#cfe0f2");
      cada(W, 84, x => { const y = H * en(.42, .5); for (const [d, w] of [[0, 24], [-18, 18], [-34, 12]]) { c.fillStyle = "#2f7a62"; c.beginPath(); c.moveTo(x - w, y + d); c.lineTo(x, y + d - 28); c.lineTo(x + w, y + d); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x - w * .4, y + d - 17); c.lineTo(x, y + d - 28); c.lineTo(x + w * .4, y + d - 17); c.fill() } }); cada(W, 330, x => { const y = H * en(.6, .9); bola(c, x, y, 24, "#fff"); bola(c, x, y - 32, 17, "#fff"); bola(c, x, y - 32, 3, "#f28a2e"); bola(c, x - 6, y - 37, 2, "#222"); bola(c, x + 6, y - 37, 2, "#222") });
    },
    floresta(c, W, H) {
      ceu(c, W, H, "#bfe8c4", "#eafbd8"); morros(c, W, H, .32, 30, 70, "#8ecf86"); morros(c, W, H, .4, 26, 50, "#5fae5d"); chao(c, W, H, .42, "#5da54f", "#2f7437");
      cada(W, 92, x => { const y = H * en(.43, .5), s = en(.8, 1.25); c.fillStyle = "#6d4a28"; c.fillRect(x - 6 * s, y - 60 * s, 12 * s, 64 * s); for (const [a, b, r, k] of [[-20, -70, 26, "#2f8a45"], [18, -72, 28, "#2a7c3e"], [0, -94, 28, "#3da356"]]) bola(c, x + a * s, y + b * s, r * s, k) }); cada(W, 60, (x, i) => { const y = H * en(.55, .98); if (i % 3) { c.strokeStyle = "rgba(20,70,30,.5)"; c.lineWidth = 2; for (const d of [-5, 0, 5]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d, y - 12); c.stroke() } } else { c.fillStyle = "#f4ead7"; c.fillRect(x - 3, y - 9, 6, 10); c.fillStyle = "#d9483b"; c.beginPath(); c.arc(x, y - 8, 10, Math.PI, 0); c.fill() } });
    },
    espaco(c, W, H) {
      ceu(c, W, H, "#070820", "#2f1c66"); cada(W, 9, x => bola(c, x, H * R() * .42, en(.6, 1.8), `rgba(255,255,255,${en(.4, 1)})`)); cada(W, 300, (x, i) => { const y = H * en(.1, .24), r = en(20, 38), g = c.createRadialGradient(x - r / 3, y - r / 3, 2, x, y, r); g.addColorStop(0, ["#ffc28a", "#9adcff", "#e3b0ff"][i % 3]); g.addColorStop(1, ["#a8462a", "#2a5ea8", "#6a3aa8"][i % 3]); bola(c, x, y, r, g); if (i % 2) { c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, r * 1.7, r * .4, -.3, 0, 7); c.stroke() } });
      chao(c, W, H, .42, "#b9b4d8", "#7a74a8"); cada(W, 70, x => { const y = H * en(.48, .97), r = en(14, 36); c.fillStyle = "rgba(60,50,110,.35)"; c.beginPath(); c.ellipse(x, y, r, r * .34, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.ellipse(x, y + 3, r, r * .34, 0, 0, 3.14); c.fill() });
    },
    festa(c, W, H) {
      ceu(c, W, H, "#ff8cc0", "#ffd9a8"); cada(W, 70, (x, i) => { const y = H * en(.05, .26), k = ["#ef4444", "#2f7de0", "#f5b301", "#18a86b", "#9b5cf0"][i % 5]; c.strokeStyle = "rgba(90,30,70,.4)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + 20); c.quadraticCurveTo(x + 8, y + 44, x, y + 66); c.stroke(); c.fillStyle = k; c.beginPath(); c.ellipse(x, y, 16, 20, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(x - 5, y - 7, 4, 6, .5, 0, 7); c.fill() });
      cada(W, 180, (x, i) => { const y = H * .43, L = 7; for (let k = 0; k < L; k++) { c.fillStyle = k % 2 ? "#fff" : i % 2 ? "#e0436b" : "#3f7de8"; c.beginPath(); c.moveTo(x, y - 78); c.lineTo(x - 56 + k * 16, y); c.lineTo(x - 40 + k * 16, y); c.fill() } c.fillStyle = "#f5b301"; c.fillRect(x - 1, y - 96, 3, 20) }); chao(c, W, H, .42, "#a86bd0", "#6f3fa8"); for (let y = 0; y < 6; y++) for (let x = (y % 2) * 45; x < W; x += 90) { c.fillStyle = "rgba(255,255,255,.08)"; c.fillRect(x, H * (.42 + y * .1), 45, H * .1) } cada(W, 12, (x, i) => { c.fillStyle = ["#ffd23f", "#3fd0ff", "#7dff8a", "#fff"][i % 4]; c.fillRect(x, H * R(), 7, 3) });
    },
    campo(c, W, H) {
      ceu(c, W, H, "#6cc4f5", "#dff4ff"); c.fillStyle = "#3b4568"; c.fillRect(0, H * .16, W, H * .26); for (let y = 0; y < 5; y++) for (let x = 5; x < W; x += 13) bola(c, x + (y % 2) * 6, H * (.19 + y * .043), 4.6, um(["#f0c9a0", "#c98a5a", "#ef6a6a", "#6aa6ef", "#fff", "#f5d451"])); c.fillStyle = "#f4f6fb"; c.fillRect(0, H * .39, W, H * .035);
      for (let i = 0, p = 70; i * p < W; i++) { c.fillStyle = i % 2 ? "#3fa64a" : "#49b455"; c.fillRect(i * p, H * .425, p, H) } c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, H * .47); c.lineTo(W, H * .47); c.stroke(); c.beginPath(); c.ellipse(W / 2, H * .74, H * .24, H * .13, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W / 2, H * .47); c.lineTo(W / 2, H); c.stroke();
    },
    deserto(c, W, H) {
      ceu(c, W, H, "#f6a24c", "#ffe7b5"); bola(c, W * .7, H * .15, H * .06, "#fff3c4"); cada(W, 250, x => { const h = H * en(.12, .22), y = H * .42; c.fillStyle = "#d59a4c"; c.beginPath(); c.moveTo(x - h * .9, y); c.lineTo(x, y - h); c.lineTo(x + h * .9, y); c.fill(); c.fillStyle = "rgba(120,60,10,.25)"; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + h * .9, y); c.lineTo(x + h * .15, y); c.fill() }); morros(c, W, H, .42, 16, 80, "#efc06a"); chao(c, W, H, .44, "#f0c674", "#cf9340");
      cada(W, 130, x => { const y = H * en(.48, .95); c.strokeStyle = "#3f8f4f"; c.lineCap = "round"; c.lineWidth = 11; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 48); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x + 15, y - 22); c.lineTo(x + 15, y - 36); c.moveTo(x, y - 26); c.lineTo(x - 14, y - 28); c.lineTo(x - 14, y - 40); c.stroke() });
    },
  };

  /* ---------- multidão ---------- */
  function monta() {
    const cv = $("#fh-cv"), X = F.X; if (!cv) return; const W = F.W = cv.parentElement.clientWidth, mob = innerWidth < 760, H = F.H = Math.round(Math.max(300, Math.min(innerHeight - (mob ? 250 : 270), mob ? W * 1.32 : W * .86))), d = F.d = Math.min(2, devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d; cv.style.width = W + "px"; cv.style.height = H + "px"; F.ww = Math.round(W * X.larg); F.cam = X.larg > 1 ? (F.ww - W) * .5 * R() : 0; F.vc = 0;
    const lv = X.lv, bw = F.bw = Math.max(31, H * (.135 - .062 * lv)), base = H * .47, L = []; F.achados = [];
    const SK = mistura(skins()), alvos = X.alvo === "enzola" ? Array(X.n).fill(ENZ) : X.alvo === "cartaz" ? [SK[0]] : SK.slice(0, 3); F.alvos = alvos.map(a => ({ ...a, ok: false })); const ids = new Set(alvos.map(a => a.id)), outros = SK.filter(s => !ids.has(s.id));
    const at = F.alvos.map((a, i) => { let x, y, t = 0; do { x = en(bw * .7, F.ww - bw * .7); y = en(base + bw * .5, H - 6) } while (++t < 40 && L.some(o => Math.abs(o.x - x) < bw * 2.2 && Math.abs(o.y - y) < bw * 1.6)); const o = { a, x, y, w: bw, alvo: true, src: a.src, id: a.id, k: "h" }; L.push(o); return o });
    const area = F.ww * (H - base), n = Math.round(area / (bw * bw) * (.62 + lv * .5)), pH = X.alvo === "enzola" ? .16 + lv * .5 : .5 + lv * .3;
    for (let i = 0; i < n; i++) {
      const hip = R() < pH, y = base + (H + bw * .35 - base) * (i + .5) / n, w = bw * (hip ? en(.92, 1.08) : en(.8, 1.05)); let s, x, t = 0;
      if (hip) s = X.alvo !== "enzola" && R() < .1 ? ENZ : um(outros); else s = { src: um(CHR) };
      do x = en(0, F.ww); while (++t < 14 && (at.some(o => Math.abs(o.x - x) < bw * (y > o.y ? .95 : .3) && y > o.y - bw * .2 && y - o.y < bw * 1.5) || L.some(o => !o.alvo && Math.abs(o.y - y) < 4 && Math.abs(o.x - x) < bw * .5)));
      if (at.some(o => Math.abs(o.x - x) < bw * .8 && y > o.y && y - o.y < bw * 1.45)) continue; L.push({ x, y, w, k: hip ? "h" : "c", src: s.src, id: s.id, nome: s.name });
    }
    L.sort((a, b) => a.y - b.y); for (const o of L) { o.f = R() * 6; if (X.anda) o.vx = en(12, 26 + lv * 26) * (R() < .5 ? -1 : 1) }
    F.L = L; F.fundo = document.createElement("canvas"); F.fundo.width = F.ww * d; F.fundo.height = H * d; const c = F.fundo.getContext("2d"); c.scale(d, d); FUNDO[X.cen](c, F.ww, H); F.imp = null; F.luz = { x: W / 2, y: H * .6 }; F.escC = null;
  }
  const rostos = new WeakMap();
  function foto(im, px) { let m = rostos.get(im); if (!m) rostos.set(im, m = {}); const k = Math.ceil(px / 12) * 12; if (m[k]) return m[k]; const c = document.createElement("canvas"); c.width = c.height = k; const x = c.getContext("2d"), a = Math.min(im.naturalWidth, im.naturalHeight), r = k * .16; x.beginPath(); x.roundRect ? x.roundRect(0, 0, k, k, r) : x.rect(0, 0, k, k); x.fillStyle = "#fff"; x.fill(); x.beginPath(); const b = k * .05; x.roundRect ? x.roundRect(b, b, k - 2 * b, k - 2 * b, r * .75) : x.rect(b, b, k - 2 * b, k - 2 * b); x.clip(); x.imageSmoothingQuality = "high"; x.drawImage(im, (im.naturalWidth - a) / 2, (im.naturalHeight - a) / 2, a, a, b, b, k - 2 * b, k - 2 * b); return m[k] = c }
  function poe(c, o, d) {
    const im = mgImg(o.src); if (!(im.complete && im.naturalWidth)) return; c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(o.x, o.y - 1, o.w * .42, o.w * .1, 0, 0, 7); c.fill();
    if (o.k === "h") AK.por(c, { id: o.id, img: im }, o.x, o.y, o.w, d); else { c.fillStyle = "#7a5230"; c.fillRect(o.x - o.w * .04, o.y - o.w * .4, o.w * .08, o.w * .4); c.drawImage(foto(im, o.w * d), o.x - o.w / 2, o.y - o.w * 1.22, o.w, o.w) }
  }
  function imprime() { const d = F.d, c = F.imp = document.createElement("canvas"); c.width = F.fundo.width; c.height = F.fundo.height; const x = c.getContext("2d"); x.drawImage(F.fundo, 0, 0); x.scale(d, d); for (const o of F.L) poe(x, o, d) }

  /* ---------- partida ---------- */
  function novo(fase) {   // a ordem das rodadas é sorteada antes, para o desafio do dia ser igual em qualquer tela
    para(); AK.start("find"); R = AK.rnd(); if (AK.dia) fase = 0;
    F = { fase, rod: 1, resta: 40, pts: 0, ach: 0, err: 0, seq: 0, dicas: 1, st: "carrega", t: 0, pops: [], ondas: [], dica: null, X: null, ant: null }; if (!fase) F.lista = Array.from({ length: 60 }, (_, i) => rodada(i + 1)); F.X = fase ? faseDe(fase) : F.lista[0]; if (fase) F.resta = F.X.t; tela();
  }
  function tela() {
    root.innerHTML = `<div class="ar-game fh2 jogo"><div class="ar-hud"><button class="btn ghost sm" data-fh="menu">✕ Sair</button><div class="ar-sc"><span>${F.fase ? "Fase" : "Rodada"}</span><b id="fh-r">${F.fase || F.rod}</b></div><div class="ar-sc"><span>Tempo</span><b id="fh-t">0</b></div>${F.fase ? "" : `<div class="ar-sc"><span>Pontos</span><b id="fh-p">0</b></div>`}<button class="btn ghost sm" data-fh="dica" id="fh-d">Dica</button><button class="iconbtn" data-fh="pausa" aria-label="Pausar">⏸</button></div>
      <div class="fh-alvo" id="fh-al"></div><div class="ar-stage fh-pal${AK.completo("find") ? " luxo" : ""}"><canvas id="fh-cv" role="img" aria-label="Cenário lotado. Toque no personagem procurado."></canvas><button class="fh-mv esq" data-fh="cam:-1" aria-label="Ver mais à esquerda" hidden>${ic("back")}</button><button class="fh-mv dir" data-fh="cam:1" aria-label="Ver mais à direita" hidden>${ic("chev")}</button><div class="ar-ov mg-ov" id="fh-ov" hidden></div></div>${AK.strip("find")}</div>`;
    cena(); AK.carrega(); if (stopLoop) stopLoop(); stopLoop = mgLoop($("#fh-cv"), passo, desenha, 60);
  }
  function cena() {
    monta(); F.st = "carrega"; const need = F.L.map(o => mgImg(o.src)), f = F, t0 = performance.now(); alvoUI(); placar();
    const ve = () => { if (F !== f || f.st !== "carrega") return; if (need.every(i => i.complete) || performance.now() - t0 > 7000) { if (!F.X.anda) imprime(); F.st = "pronta"; F.ini = 0; F.tA = 0; F.errC = 0; F.toque = 0; AK.snd("mundo") } else setTimeout(ve, 60) }; ve();
  }
  function alvoUI() {
    const el = $("#fh-al"); if (!el) return; const X = F.X, um1 = F.alvos.filter(a => !a.ok).length;
    el.innerHTML = `<div class="fh-lis">${F.alvos.map(a => `<img class="${a.ok ? "achado" : ""}" src="${a.id === "classico" ? "hipopotamo.webp" : `loja/a-${a.id}.webp`}" alt="${esc(a.name)}${a.ok ? ", achado" : ""}">`).join("")}</div><p><b>${X.alvo === "enzola" ? (X.n > 1 ? `Ache os ${X.n} Enzolas` : "Ache o Enzola") : X.alvo === "cartaz" ? `Procurado: ${esc(F.alvos[0].name)}` : "Ache os três"}</b><small>${[X.alvo === "enzola" ? "Só vale o que está sem fantasia" : "", X.larg > 1 ? "Arraste para ver o resto" : "", X.escuro ? "A lanterna segue o seu dedo" : "", X.anda ? "Eles estão andando" : "", um1 && X.n > 1 ? `Faltam ${um1}` : ""].filter(Boolean).join(" · ")}</small></p>`;
    root.querySelectorAll(".fh-mv").forEach(b => { b.hidden = !(X.larg > 1) });
  }
  function placar() { const t = $("#fh-t"); if (!t) return; t.textContent = Math.ceil(F.resta); t.parentElement.classList.toggle("fim", F.resta < 8 && F.st === "jogo"); const p = $("#fh-p"), r = $("#fh-r"), d = $("#fh-d"); if (p) p.textContent = num(F.pts); if (r) r.textContent = F.fase || F.rod; if (d) { d.disabled = !F.dicas; d.textContent = F.dicas > 1 ? `Dica (${F.dicas})` : "Dica" } }
  function passo(dt) {
    if (!F || F.st === "pausa" || F.st === "carrega") return; F.t += dt; for (const L of [F.pops, F.ondas]) for (const p of L) p.t -= dt; F.pops = F.pops.filter(p => p.t > 0); F.ondas = F.ondas.filter(p => p.t > 0);
    if (F.st === "pronta") { F.ini += dt; if (F.ini > .7) F.st = "jogo" }
    if (F.vc && !F.puxa) { F.cam += F.vc * dt; F.vc *= Math.pow(.02, dt); if (Math.abs(F.vc) < 8) F.vc = 0 } if (F.vai != null) { F.cam += (F.vai - F.cam) * Math.min(1, dt * 9); if (Math.abs(F.vai - F.cam) < 1) F.vai = null } F.cam = Math.max(0, Math.min(F.ww - F.W, F.cam));
    if (F.X.anda && F.st !== "fim") for (const o of F.L) { o.x += o.vx * dt; if (o.x < o.w * .4) o.vx = Math.abs(o.vx); if (o.x > F.ww - o.w * .4) o.vx = -Math.abs(o.vx) }
    if (F.dica) { F.dica.t -= dt; if (F.dica.t <= 0) F.dica = null }
    if (F.st === "jogo") { F.resta -= dt; F.tA += dt; const s = Math.ceil(F.resta); if (s !== F.us) { F.us = s; placar(); if (s <= 5 && s > 0) AK.snd("vira") } if (F.resta <= 0) { F.resta = 0; placar(); acabou() } }
  }
  const topo = o => o.y - o.w * (o.k === "h" ? 1.17 : 1.22);
  function toca(x, y) {
    if (!F || F.st !== "jogo") return; const wx = x + F.cam; let hit = null; const P = 5, ds = F.L.filter(o => o.alvo && !o.a.ok && Math.abs(o.x - wx) < o.w * .5 + P && y > topo(o) - P && y < o.y + P); if (ds.length) hit = ds[0]; else for (let i = F.L.length - 1; i >= 0; i--) { const o = F.L[i]; if (Math.abs(o.x - wx) < o.w * .46 && y > topo(o) && y < o.y) { hit = o; break } }
    if (hit && hit.alvo && !hit.a.ok) return achou(hit); if (hit && hit.alvo) return;
    F.err++; F.errC++; F.seq = 0; const pen = F.fase ? 2 : 3; F.resta = Math.max(.01, F.resta - pen); F.pops.push({ x: wx, y: y - 14, s: hit && hit.nome ? `${hit.nome}? −${pen} s` : `−${pen} s`, c: "#ff8a8a", t: 1.1 }); F.ondas.push({ x: wx, y, t: .45, r: 18, c: "#ff5c6a", x2: true }); AK.snd("quebra"); AK.vib([12, 30, 12]); placar();
  }
  function achou(o) {
    o.a.ok = true; F.ach++; F.seq++; const rap = F.tA < 3, v = F.fase ? 0 : 60 + Math.round(Math.max(0, 8 - F.tA) * 10) + Math.min(120, F.seq * 8) + F.rod * 4; F.pts += v; AK.add("ach"); AK.max("seq", F.seq); if (rap) AK.add("rap"); if (F.X.alvo !== "enzola") AK.add("proc");
    const c = o.y - o.w * .6; F.ondas.push({ x: o.x, y: c, t: .7, r: o.w, c: "#7dffa8" }, { x: o.x, y: c, t: .5, r: o.w * .7, c: "#fff" }); F.pops.push({ x: o.x, y: topo(o) - 6, s: rap ? "Num piscar de olhos!" : F.fase ? "Achou!" : `+${v}`, c: "#ffe27a", t: 1.1 }); F.tA = 0; AK.snd(rap ? "ouro" : "fruta", F.seq); AK.vib(14); alvoUI(); placar();
    if (F.alvos.every(a => a.ok)) { F.st = "achou"; if (F.X.escuro && F.fase && !F.errC) AK.add("escuro"); depois(proxima, 950) }
  }
  function proxima() {
    if (F.fase) { const X = F.X, e = 1 + (F.resta >= X.t * .4 ? 1 : 0) + (F.err === 0 && !F.usou ? 1 : 0), nv = AK.ganhou("find", F.fase, e); F.st = "fim"; const r = AK.end("find", 0, { rank: false, src: "find", coins: Math.min(20, nv * (1 + Math.ceil(F.fase / 10))) }); AK.snd("vitoria"); if (typeof confetti === "function" && !mgReduce()) confetti();
      return quadro(AK.overFase(r, { e, t: `Fase ${F.fase} completa!`, sub: `Sobraram ${Math.floor(F.resta)} s, com ${F.err} ${F.err === 1 ? "erro" : "erros"}.${e < 3 ? ` 3 estrelas: sobrar ${Math.ceil(X.t * .4)} s, sem erro e sem dica.` : ""}`, prox: F.fase < NF ? `data-fh="fase:${F.fase + 1}"` : "", again: `data-fh="fase:${F.fase}"`, mapa: `data-fh="menu"` })) }
    const g = F.X.ganho; F.resta = Math.min(60, F.resta + g); F.rod++; AK.max("rod", F.rod); if (F.rod % 5 === 0) { F.dicas = Math.min(3, F.dicas + 1); AK.aviso(`<div><small>Rodada ${F.rod}</small><b>+1 dica</b></div>`) } F.X = F.lista[F.rod - 1] || rodada(F.rod); F.dica = null; F.pops = []; F.ondas = []; cena();
  }
  function acabou() {
    F.st = "fim"; AK.snd("bate"); const falta = F.L.filter(o => o.alvo && !o.a.ok); if (F.X.escuro) F.X = { ...F.X, escuro: false }; if (falta[0]) F.vai = Math.max(0, Math.min(F.ww - F.W, falta[0].x - F.W / 2)); F.mostra = falta; let r, h;
    if (F.fase) { r = AK.end("find", 0, { rank: false }); h = AK.overFase(r, { e: 0, t: "O tempo acabou!", sub: falta.length > 1 ? `Faltaram ${falta.length}.` : `Faltou ${esc(falta[0] ? falta[0].a.name : "um")}.`, again: `data-fh="fase:${F.fase}"`, mapa: `data-fh="menu"` }) }
    else { const pts = Math.min(9999, F.pts); r = AK.end("find", pts, { src: "find", coins: Math.min(20, Math.floor(pts / 130)) }); const n = F.rod - 1; h = AK.over(r, { t: "O tempo acabou!", sub: `${n} ${n === 1 ? "rodada" : "rodadas"}, ${F.ach} ${F.ach === 1 ? "achado" : "achados"}`, again: `data-fh="semfim"` }) }
    depois(() => quadro(h), 2100);
  }
  function quadro(h) { const o = $("#fh-ov"); if (o) { o.innerHTML = h; o.hidden = false } }
  function pausa(on) { if (!F) return; if (on === undefined) on = F.st === "jogo"; if (on && F.st === "jogo") { F.st = "pausa"; quadro(`<div class="ak-over"><h3>Pausado</h3><div class="cg-menu-a"><button class="btn" data-fh="volta">Continuar</button></div></div>`); $("#fh-ov").classList.add("tapa") } else if (!on && F.st === "pausa") { F.st = "jogo"; const o = $("#fh-ov"); o.hidden = true; o.classList.remove("tapa") } }

  /* ---------- desenho ---------- */
  function desenha() {
    const cv = $("#fh-cv"); if (!cv || !F || !F.fundo) return; const c = cv.getContext("2d"), d = F.d, W = F.W, H = F.H, k = Math.round(F.cam * d); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    if (F.st === "carrega") { c.drawImage(F.fundo, -k, 0); return } if (F.imp) c.drawImage(F.imp, -k, 0); else { c.drawImage(F.fundo, -k, 0); c.setTransform(d, 0, 0, d, -k, 0); for (const o of F.L) if (o.x > F.cam - o.w && o.x < F.cam + W + o.w) { const b = Math.abs(Math.sin(F.t * 7 + o.f)) * 3; o.y -= b; poe(c, o, d); o.y += b } }
    c.setTransform(d, 0, 0, d, -k, 0); const anel = (x, y, r, cor, a, w = 4) => { c.globalAlpha = Math.max(0, a); c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.globalAlpha = 1 };
    for (const o of F.L) if (o.alvo && o.a.ok) anel(o.x, o.y - o.w * .6, o.w * .78, "#4ade80", .95, 4);
    if (F.X.escuro) { c.setTransform(1, 0, 0, 1, 0, 0); let e = F.escC; const r = Math.max(56, W * .15) * d; if (!e) { e = F.escC = document.createElement("canvas"); e.width = cv.width * 2; e.height = cv.height * 2; const x = e.getContext("2d"), g = x.createRadialGradient(cv.width, cv.height, r * .55, cv.width, cv.height, r * 1.25); g.addColorStop(0, "rgba(4,6,20,0)"); g.addColorStop(1, "rgba(4,6,20,.965)"); x.fillStyle = g; x.fillRect(0, 0, e.width, e.height) } c.drawImage(e, F.luz.x * d - cv.width, F.luz.y * d - cv.height); if (AK.completo("find")) { c.setTransform(d, 0, 0, d, 0, 0); anel(F.luz.x, F.luz.y, r / d * .98, "#f5b301", .8, 3) } c.setTransform(d, 0, 0, d, -k, 0) }
    if (F.dica) { const h = F.dica; anel(h.o.x + h.dx, h.o.y - h.o.w * .6 + h.dy, h.r * (1 + Math.sin(F.t * 6) * .04), "#ffc53d", Math.min(1, h.t), 5) } if (F.mostra) for (const o of F.mostra) anel(o.x, o.y - o.w * .6, o.w * (.85 + Math.sin(F.t * 7) * .08), "#ff5c6a", 1, 5);
    for (const o of F.ondas) { if (o.x2) { const a = o.t / .45; c.globalAlpha = a; c.strokeStyle = o.c; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(o.x - 11, o.y - 11); c.lineTo(o.x + 11, o.y + 11); c.moveTo(o.x + 11, o.y - 11); c.lineTo(o.x - 11, o.y + 11); c.stroke(); c.globalAlpha = 1 } else anel(o.x, o.y, o.r * (1.6 - o.t), o.c, o.t * 1.6, 4) }
    c.textAlign = "center"; c.lineJoin = "round"; for (const p of F.pops) { c.font = `800 17px "Chakra Petch",system-ui`; const w = c.measureText(p.s).width / 2 + 6, x = Math.max(F.cam + w, Math.min(F.cam + W - w, p.x)), y = Math.max(22, p.y - (1.1 - p.t) * 26); c.globalAlpha = Math.min(1, p.t * 2.5); c.strokeStyle = "rgba(8,12,34,.85)"; c.lineWidth = 5; c.strokeText(p.s, x, y); c.fillStyle = p.c; c.fillText(p.s, x, y) } c.globalAlpha = 1;
    if (F.X.larg > 1) { const w = W * .3, x0 = F.cam + W / 2 - w / 2; c.fillStyle = "rgba(8,12,34,.45)"; c.fillRect(x0, H - 10, w, 5); c.fillStyle = "#fff"; c.fillRect(x0 + w * F.cam / F.ww, H - 10, w * W / F.ww, 5) }
    if (F.st === "pronta") { c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = Math.max(0, .5 - F.ini * .7); c.fillStyle = "#060a1c"; c.fillRect(0, 0, W, H); c.globalAlpha = 1 }
  }

  /* ---------- menu ---------- */
  function menu() {
    para(); if (stopLoop) stopLoop(); stopLoop = null; AK.sair(); F = null; const c = cfg(), ch = (k, v) => `<button class="chip" aria-pressed="${c.aba === k}" data-fh="aba:${k}">${v}</button>`;
    root.innerHTML = `<div class="ar-game fh2">${mgHud("Cadê o Enzola?", [["Recorde", "fh-rec", num(hubBest("find"))]])}<div class="ak-abas" role="group" aria-label="Modo de jogo">${ch("fases", "Fases")}${ch("semfim", "Sem fim")}</div>
      ${c.aba === "fases" ? AK.mapa("find", MUNDOS, "data-fh", tag) : `<div class="mm-menu"><img class="fh-capa" src="capas/find.webp" alt=""><p class="ar-tip">Comece com 40 segundos. Cada rodada vencida devolve tempo e sorteia outro cenário. Errar custa 3 segundos. Vale recorde, medalha e ranking.</p><button class="btn mm-vai" data-fh="semfim">Jogar</button></div>`}${AK.strip("find")}</div>`;
  }
  function mount(e) { root = e; if (AK.dia) novo(0); else menu(); AK.carrega() }
  const no = e => { const cv = $("#fh-cv"); if (!cv || !F) return null; const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  document.addEventListener("pointerdown", e => { if (e.target.id !== "fh-cv" || !F) return; const [x, y] = no(e); F.puxa = { x, y, cam: F.cam, foi: false, id: e.pointerId, ux: x, ut: e.timeStamp }; F.vc = 0; F.vai = null; if (F.X.escuro) { F.puxa.luz = Math.hypot(x - F.luz.x, y - F.luz.y) > Math.max(56, F.W * .15); luz(x, y, e) } try { e.target.setPointerCapture(e.pointerId) } catch (er) { } });
  function luz(x, y, e) { F.luz.x = Math.max(0, Math.min(F.W, x)); F.luz.y = Math.max(0, Math.min(F.H, y - (e.pointerType === "touch" ? 24 : 0))) }
  document.addEventListener("pointermove", e => { if (!F || !root) return; if (e.target.id === "fh-cv" && F.X.escuro) { const p = no(e); if (p) luz(p[0], p[1], e) } const q = F.puxa; if (!q || q.id !== e.pointerId) return; const [x, y] = no(e); if (!q.foi && Math.hypot(x - q.x, y - q.y) > 9) q.foi = true; if (q.foi && F.X.larg > 1) { F.cam = Math.max(0, Math.min(F.ww - F.W, q.cam + q.x - x)); const dt = e.timeStamp - q.ut; if (dt > 0) F.vc = F.vc * .5 + (q.ux - x) / dt * 500; q.ux = x; q.ut = e.timeStamp } });
  const solta = e => { if (!F || !F.puxa || F.puxa.id !== e.pointerId) return; const q = F.puxa; F.puxa = null; if (e.type === "pointercancel") return; if (!q.foi) { F.vc = 0; const p = no(e); if (p && !(q.luz && e.pointerType === "touch")) toca(p[0], p[1]) } };
  document.addEventListener("pointerup", solta); document.addEventListener("pointercancel", solta);
  const vaiCam = s => { if (F && F.X.larg > 1) { F.vc = 0; F.vai = Math.max(0, Math.min(F.ww - F.W, (F.vai != null ? F.vai : F.cam) + s * F.W * .6)) } };
  document.addEventListener("keydown", e => { if (!F || !$("#fh-cv") || $("#modal").innerHTML) return; if (e.key === "ArrowLeft") vaiCam(-1); else if (e.key === "ArrowRight") vaiCam(1); else if (e.key === "p" || e.key === "P") pausa(F.st === "jogo"); else return; e.preventDefault() });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pausa(true) }); addEventListener("ak-pausa", () => pausa(true));
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-fh]"); if (!b || !root || !root.isConnected) return; const [a, v] = b.dataset.fh.split(":");
    if (a === "aba") { lsSet("fh-cfg", { ...cfg(), aba: v }); menu() } else if (a === "fase") { root.scrollTop = 0; novo(+v) } else if (a === "semfim") { root.scrollTop = 0; novo(0) } else if (a === "menu") menu(); else if (a === "pausa") pausa(F && F.st !== "pausa"); else if (a === "volta") pausa(false); else if (a === "cam") vaiCam(+v);
    else if (a === "dica" && F && F.st === "jogo" && F.dicas) { const o = F.L.find(x => x.alvo && !x.a.ok); if (!o) return; F.dicas--; F.usou = true; const r = Math.max(F.W * .15, o.w * 1.5), k = Math.random() * 6, q = r * .4; F.dica = { o, r, dx: Math.cos(k) * q, dy: Math.sin(k) * q, t: 6 }; F.vai = F.X.larg > 1 ? Math.max(0, Math.min(F.ww - F.W, o.x - F.W / 2)) : null; AK.snd("poder"); placar() }
  });
  AR_EXT.find = { mount, stop() { para(); if (stopLoop) stopLoop(); stopLoop = null; AK.sair(); F = null; root = null }, get dbg() { return F }, faseDe, toca };
})();
