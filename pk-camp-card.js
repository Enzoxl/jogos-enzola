/* Jogos Enzola — card do jogador (Criador de Campeonato). Desenha no canvas; quem junta os números é o pk-camp.js.
   A foto original tem 400 px. Ampliada para o card ela ficaria borrada, então vira impressão: tons da cor escolhida e uma retícula fina de pontos. */
(() => {
  /* tinta = fundo dos números; cor = faixa do nome; clara = luz da foto e números; sobre = texto em cima da cor */
  const TOM = {
    azul: { tinta: "#0B1129", cor: "#2F57D6", clara: "#E4EBFF", mudo: "#9DACDD", sobre: "#FFFFFF" },
    brasa: { tinta: "#1D0C08", cor: "#C8401F", clara: "#FFE9DF", mudo: "#D3A395", sobre: "#FFFFFF" },
    mata: { tinta: "#06170F", cor: "#0F7049", clara: "#DDF6E9", mudo: "#8FBFA8", sobre: "#FFFFFF" },
    grafite: { tinta: "#0D0F13", cor: "#3A414F", clara: "#F1F3F7", mudo: "#A4ABB8", sobre: "#FFFFFF" },
    ouro: { tinta: "#181104", cor: "#E0AA33", clara: "#FFF4D9", mudo: "#C9B384", sobre: "#181104" }
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const ch = 34;   // o canto cortado da letra Chakra Petch, repetido na foto, na nota e nas barras
  const corte = (x, X, Y, w, h, c, q = "br") => { const t = q.includes("tl") ? c : 0, d = q.includes("br") ? c : 0; x.beginPath(); x.moveTo(X + t, Y); x.lineTo(X + w, Y); x.lineTo(X + w, Y + h - d); x.lineTo(X + w - d, Y + h); x.lineTo(X, Y + h); x.lineTo(X, Y + t); x.closePath() };

  const feito = new Map();
  function impressa(img, w, h, T, k) {
    const K = [img.src, w, h, k].join("|"); if (feito.has(K)) return feito.get(K);
    const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }), L = Math.max(w, h), iw = img.naturalWidth, ih = img.naturalHeight, e = Math.max(w / iw, h / ih), dw = iw * e, dh = ih * e; c.width = w; c.height = h; x.imageSmoothingQuality = "high";
    x.drawImage(img, (w - dw) / 2, (h - dh) * .4, dw, dh); const D = x.getImageData(0, 0, w, h), d = D.data, n = w * h, l = new Float32Array(n), H = new Uint32Array(256);
    for (let i = 0, j = 0; i < n; i++, j += 4) { const v = d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11; l[i] = v; H[v | 0]++ }
    /* níveis automáticos: foto escura ou lavada fica com o mesmo contraste das outras */
    const pc = f => { let s = 0; for (let i = 0; i < 256; i++) { s += H[i]; if (s >= n * f) return i } return 255 }, a = pc(.015), b = Math.max(a + 24, pc(.985)), m = Math.min(.9, Math.max(.06, (pc(.5) - a) / (b - a))), g = Math.min(1.45, Math.max(.55, Math.log(.44) / Math.log(m)));
    const A = rgb(T.tinta), M = rgb(T.cor), C = rgb(T.clara), P = Math.PI / 5.6, R = Math.SQRT1_2;
    for (let y = 0, i = 0, j = 0; y < h; y++) for (let X = 0; X < w; X++, i++, j += 4) {
      let v = Math.pow(Math.min(1, Math.max(0, (l[i] - a) / (b - a))), g); v += .13 * Math.cos((X + y) * R * P) * Math.cos((X - y) * R * P) * (1 - Math.abs(v - .5) * .7); v = Math.min(1, Math.max(0, v));
      const lo = v < .5, t = lo ? v * 2 : v * 2 - 1, p = lo ? A : M, q = lo ? M : C; d[j] = p[0] + (q[0] - p[0]) * t; d[j + 1] = p[1] + (q[1] - p[1]) * t; d[j + 2] = p[2] + (q[2] - p[2]) * t; d[j + 3] = 255;
    }
    x.putImageData(D, 0, 0); if (feito.size > 8) feito.delete(feito.keys().next().value); feito.set(K, c); return c;
  }

  async function desenha(cv, D) {
    const cs = getComputedStyle(document.documentElement), F = cs.getPropertyValue("--f-head").trim() || "system-ui", B = cs.getPropertyValue("--f-body").trim() || "system-ui";
    try { await Promise.all([`700 90px ${F}`, `600 40px ${B}`, `500 30px ${B}`].map(f => document.fonts.load(f))) } catch (e) { }
    const st = D.f === "story", W = 1080, H = st ? 1920 : 1350, P = 60, T = TOM[D.cor] || TOM.azul; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H } const x = cv.getContext("2d"); x.textBaseline = "alphabetic";
    const tx = (t, X, Y, w, z, f, c, al = "left", max) => { t = String(t); let n = z; x.font = `${w} ${n}px ${f}`; if (max) { while (x.measureText(t).width > max && n > z * .55) { n -= 1; x.font = `${w} ${n}px ${f}` } while (x.measureText(t).width > max && t.length > 2) t = t.slice(0, -2) + "…" } x.fillStyle = c; x.textAlign = al; x.fillText(t, X, Y); return { n, w: x.measureText(t).width } };
    /* no story, o topo e o pé ficam livres: é onde o Instagram e o site põem o nome e a resposta */
    const topo = st ? 262 : 118, foto = st ? 740 : 690, faixa = st ? 196 : 180, y0 = topo, y1 = topo + foto, y2 = y1 + faixa;
    x.fillStyle = T.tinta; x.fillRect(0, 0, W, H);

    /* cabeçalho: campeonato e período */
    const hy = topo - 84; let hx = P; if (D.logo) { x.save(); x.beginPath(); x.arc(P + 27, hy + 24, 27, 0, 7); x.clip(); x.drawImage(D.logo, P, hy - 3, 54, 54); x.restore(); hx += 72 }
    const dt = [D.per, D.datas].filter(Boolean).join(", "), pw = dt ? (x.font = `500 28px ${B}`, x.measureText(dt).width) : 0; tx(D.camp, hx, hy + 37, 700, 38, F, T.clara, "left", W - P - hx - pw - 40); if (dt) tx(dt, W - P, hy + 35, 500, 28, B, T.mudo, "right");

    /* a cor forma um L: coluna ao lado da foto (posição e pontos) e faixa do nome embaixo. A foto é quadrada e entra inteira, sem corte */
    x.fillStyle = T.cor; x.fillRect(0, y0, W, foto + faixa);
    if (D.img) x.drawImage(impressa(D.img, foto, foto, T, D.cor), 0, y0);
    else { x.save(); x.beginPath(); x.rect(0, y0, foto, foto); x.clip(); x.fillStyle = T.tinta; x.globalAlpha = .5; for (let a = 0; a < foto + 40; a += 26) for (let b = 0, k = 0; b < foto + 30; b += 13, k++) { const r = 1 + 9 * (b / foto); x.beginPath(); x.arc(a + (k % 2) * 13, y0 + b, r, 0, 7); x.fill() } x.globalAlpha = 1; tx(D.sigla, foto / 2, y0 + foto * .67, 700, foto * .5, F, T.clara, "center"); x.restore() }
    const cx = (foto + W) / 2, cl = W - foto; if (D.pos) { tx(`${D.pos}º`, cx, y0 + foto * .3, 700, 170, F, T.sobre, "center", cl - 50); tx("lugar", cx, y0 + foto * .3 + 56, 600, 38, B, T.sobre, "center") }
    if (D.pontos != null) { const w = cl - 64, h = 262, X = foto + 32, Y = y1 - h - 4; x.fillStyle = T.clara; corte(x, X, Y, w, h, ch, "tl br"); x.fill(); tx(D.pontos, cx, Y + 164, 700, 150, F, T.tinta, "center", w - 44); tx(D.pontos === "1" ? "ponto" : "pontos", cx, Y + h - 38, 600, 34, B, T.tinta, "center") }
    x.font = `700 200px ${F}`; const nw = x.measureText(D.nome), z = Math.max(64, Math.min(st ? 160 : 148, 200 * (W - P * 2) / nw.width)); tx(D.nome, P - 4, y1 + faixa / 2 + z * .34, 700, Math.floor(z), F, T.sobre, "left", W - P * 2);

    /* números: quatro grandes e uma linha de apoio */
    const N = D.num, g = N.slice(0, 4), m = N.slice(4, 8), cw = (W - P * 2) / Math.max(1, g.length); let y = y2 + (st ? 146 : 132);
    g.forEach(([n, v], i) => { const X = P + i * cw; tx(v, X - 2, y, 700, st ? 104 : 98, F, T.clara, "left", cw - 24); tx(n, X, y + 44, 500, 30, B, T.mudo, "left", cw - 20) }); y += st ? 90 : 82;
    if (m.length) { const c = (W - P * 2) / m.length; x.fillStyle = T.cor; x.fillRect(P, y, W - P * 2, 3); y += 58; m.forEach(([n, v], i) => { const X = P + i * c; tx(v, X, y, 700, 44, F, T.clara, "left", c - 20); tx(n, X, y + 34, 500, 23, B, T.mudo, "left", c - 18) }); y += 34 }

    /* story: as últimas partidas, com a nota de cada uma. Cheia = vitória, vazada = derrota */
    if (st && D.forma.length > 1) {
      const L = D.forma.slice(-8), yb = H - 96, y0b = y + 104, gp = 14, b = Math.min(150, (W - P * 2 - gp * (L.length - 1)) / L.length), marca = (X, w, h, Y, ganhou) => { corte(x, X + 1.5, Y + 1.5, w - 3, h - 3, Math.min(14, h / 3), "tl"); if (ganhou) { x.fillStyle = T.clara; x.fill() } else { x.lineWidth = 3; x.strokeStyle = T.mudo; x.stroke() } };
      tx("Últimas partidas", P, y + 62, 600, 30, B, T.clara); let X = W - P - tx("derrota", W - P, y + 62, 500, 25, B, T.mudo, "right").w - 32; marca(X, 22, 22, y + 43, 0); X -= 24; X -= tx("vitória", X, y + 62, 500, 25, B, T.mudo, "right").w + 32; marca(X, 22, 22, y + 43, 1);
      L.forEach((p, i) => { const h = Math.max(24, (yb - y0b - 34) * (p.v - 3) / 7), xx = P + i * (b + gp); marca(xx, b, h, yb - h, p.w); tx(p.v.toFixed(1).replace(".", ","), xx + b / 2, yb - h - 12, 700, 28, F, T.clara, "center") });
    }
  }
  window.PKCard = { desenha };
})();
