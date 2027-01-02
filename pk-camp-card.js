/* Jogos Enzola — card do jogador, jornal do dia e retrospectiva (Criador de Campeonato). Desenha no canvas; quem junta os números é o pk-camp.js.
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

  /* a mesma foto, no mesmo enquadramento, com as cores dela */
  function normal(x, img, X, Y, w, h) { const e = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / e, sh = h / e; x.save(); x.imageSmoothingQuality = "high"; x.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * .4, sw, sh, X, Y, w, h); x.restore() }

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
    if (D.img && D.ori) normal(x, D.img, 0, y0, foto, foto); else if (D.img) x.drawImage(impressa(D.img, foto, foto, T, D.cor), 0, y0);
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
      L.forEach((p, i) => { const h = Math.max(24, (yb - y0b - 34) * Math.min(1, (p.v - 4.5) / 4.5)), xx = P + i * (b + gp); marca(xx, b, h, yb - h, p.w); tx(p.v.toFixed(1).replace(".", ","), xx + b / 2, yb - h - 12, 700, 28, F, T.clara, "center") });
    }
  }
  /* ================= jornal do dia e retrospectiva ================= */
  /* texto que se ajusta: escreve encolhendo até caber; quebra em linhas */
  const cabe = (x, t, w, z, f, max, min = .5) => { let n = z; x.font = `${w} ${n}px ${f}`; while (x.measureText(t).width > max && n > z * min) { n -= 1; x.font = `${w} ${n}px ${f}` } t = String(t); if (x.measureText(t).width > max) { while (x.measureText(t + "…").width > max && t.length > 1) t = t.slice(0, -1); t = t.trimEnd() + "…" } return [t, n] };
  const quebra = (x, t, max) => String(t || "").split("\n").flatMap(p => { const L = []; let l = ""; p.split(/\s+/).filter(Boolean).forEach(w => { while (x.measureText(w).width > max && w.length > 1) { let n = w.length; while (n > 1 && x.measureText(w.slice(0, n)).width > max) n--; if (l) { L.push(l); l = "" } L.push(w.slice(0, n)); w = w.slice(n) } const z = l ? l + " " + w : w; if (x.measureText(z).width > max && l) { L.push(l); l = w } else l = z }); if (l) L.push(l); return L });
  const fitaFonte = async () => { const cs = getComputedStyle(document.documentElement), F = cs.getPropertyValue("--f-head").trim() || "system-ui", B = cs.getPropertyValue("--f-body").trim() || "system-ui"; try { await Promise.all([`700 90px ${F}`, `600 40px ${B}`, `500 30px ${B}`].map(f => document.fonts.load(f))) } catch (e) { } return [F, B] };
  let jf = null;
  const fonteJornal = () => jf || (jf = Promise.all([["400", "fontes/newsreader-400.woff2"], ["800", "fontes/newsreader-800.woff2"]].map(([w, u]) => new FontFace("Jornal Enzola", `url(${u})`, { weight: w }).load().then(f => document.fonts.add(f)))).catch(() => { jf = null }));

  /* D: { nome, data, ed, lead: { t, x, img }, not: [{ t, x }], of: [{ t, x }], res: [{ p, h, v }], cl: { t, L: [{ n, nome, p }] } } */
  async function jornal(cv, D) {
    await fonteJornal(); const W = 1080, P = 56, I = W - P * 2, J = `"Jornal Enzola",Georgia,"Times New Roman",serif`, TI = "#17181C", CZ = "#55565B", PAP = "#ECEBE7", G = document.createElement("canvas"); let alt = 0;
    const pinta = (x, medir) => {
      const reg = (Y, h, X = P, w = I) => { x.fillStyle = TI; x.fillRect(X, Y, w, h) }, tx = (t, X, Y, w, z, c = TI, al = "left", max = I) => { const [s, n] = cabe(x, String(t), w, z, J, max); x.font = `${w} ${n}px ${J}`; x.fillStyle = c; x.textAlign = al; x.fillText(s, X, Y) }, par = (t, X, Y, w, z, e, max, c = TI) => { x.font = `${w} ${z}px ${J}`; x.fillStyle = c; x.textAlign = "left"; const L = quebra(x, t, max); L.forEach((l, i) => x.fillText(l, X, Y + z * .82 + i * e)); return Y + L.length * e };
      x.textBaseline = "alphabetic"; if (!medir) { x.fillStyle = PAP; x.fillRect(0, 0, W, alt) }
      let y = 44; tx(D.ed, P, y + 24, 400, 27, CZ, "left", 300); tx(D.data, W - P, y + 24, 400, 27, CZ, "right", 640); y += 44; reg(y, 2);
      { const [s, n] = cabe(x, D.nome, 800, 142, J, I); x.font = `800 ${n}px ${J}`; x.fillStyle = TI; x.textAlign = "center"; x.fillText(s, W / 2, y + n * .98); y += n * 1.28 } reg(y, 7); reg(y + 11, 2); y += 44;
      /* manchete: foto à esquerda e texto à direita; sem foto, ocupa a largura toda */
      if (D.lead) {
        const im = D.lead.img, f = 430, X = im ? P + f + 36 : P, w = W - P - X, y0 = y; let z = im ? 82 : 96, L; for (; z > 44; z -= 2) { x.font = `800 ${z}px ${J}`; L = quebra(x, D.lead.t, w); if (L.length <= (im ? 4 : 3) && L.every(l => x.measureText(l).width <= w)) break }
        if (im && !medir) x.drawImage(impressa(im, f, f, { tinta: TI, cor: "#7A7A7A", clara: PAP }, "jornal"), P, y0);
        y = par(D.lead.t, X, y0 - 4, 800, z, z * 1.02, w); y = par(D.lead.x, X, y + 16, 400, 29, 39, w); y = Math.max(y, im ? y0 + f : 0) + 34; reg(y, 2); y += 30;
      }
      /* duas colunas: notícias de um lado e o comunicado oficial (punições, advertências e avisos) do outro */
      const materia = (m, X, Y, w, k, fim) => { let z = par(m.t, X, Y, 800, k ? 36 : 34, 40, w); if (m.x) z = par(m.x, X, z + 6, 400, 27, 36, w); if (!fim) { x.fillStyle = "#A9A8A3"; x.fillRect(X, z + 20, w, 1.5); z += 44 } return z };
      const N = D.not, O = D.of, cw = (I - 44) / 2;
      const caixa = (X, Y, w) => { const pd = 26; reg(Y, 62, X, w); x.font = `800 33px ${J}`; x.fillStyle = PAP; x.textAlign = "left"; x.fillText("Comunicado oficial", X + pd, Y + 43); let z = Y + 62 + 26; O.forEach((m, i) => { z = materia(m, X + pd, z, w - pd * 2, 0, i === O.length - 1) }); z += 28; x.strokeStyle = TI; x.lineWidth = 3; x.strokeRect(X + 1.5, Y + 1.5, w - 3, z - Y - 3); return z };
      const duas = Y => { if (N.length === 1) return materia(N[0], P, Y, I, 1, 1); const h = N.map(m => materia(m, -5000, 0, cw, 1, 1)), H = h.reduce((a, b) => a + b, 0); let k = 1, s = h[0]; while (k < N.length - 1 && s + h[k] / 2 < H / 2) s += h[k++]; let a = Y, b = Y; N.slice(0, k).forEach((m, i) => { a = materia(m, P, a, cw, 1, i === k - 1) }); N.slice(k).forEach((m, i) => { b = materia(m, P + cw + 44, b, cw, 1, i === N.length - k - 1) }); const e = Math.max(a, b); x.fillStyle = "#A9A8A3"; x.fillRect(P + cw + 21, Y, 1.5, e - Y); return e };
      if (N.length && O.length) {
        /* lado a lado só quando as duas colunas têm altura parecida; senão, uma embaixo da outra, sem buraco no papel */
        const M = document.createElement("canvas").getContext("2d"), x0 = x; x = M; const a = N.reduce((t, m, i) => materia(m, P, t, cw, 1, i === N.length - 1), 0), b = caixa(P, 0, cw); x = x0;
        if (Math.max(a, b) < Math.min(a, b) * 1.6) { N.reduce((t, m, i) => materia(m, P, t, cw, 1, i === N.length - 1), y); caixa(P + cw + 44, y, cw); y += Math.max(a, b) + 34 } else y = caixa(P, duas(y) + 34, I) + 34;
      } else if (O.length) y = caixa(P, y, I) + 34;
      else if (N.length) y = duas(y) + 34;
      /* serviço: placares do dia e classificação */
      if (D.res.length || D.cl) {
        reg(y, 7); y += 36; const dois = D.res.length && D.cl, w = dois ? cw : I, y0 = y; let a = y, b = y;
        if (D.res.length) { a = par("Resultados do dia", P, a, 800, 36, 44, w) + 10; D.res.forEach(r => { x.fillStyle = "#A9A8A3"; x.fillRect(P, a, w, 1.5); tx(r.p, P, a + 45, 800, 38, TI, "left", 100); const f = par(r.v, P + 116, a + 14, 400, 25, 32, w - 116); a = Math.max(f, a + 58) + 12 }) }
        if (D.cl) { const X = dois ? P + cw + 44 : P; b = par(D.cl.t, X, b, 800, 36, 44, w) + 10; D.cl.L.forEach(l => { x.fillStyle = "#A9A8A3"; x.fillRect(X, b, w, 1.5); tx(l.n + "º", X, b + 39, 800, 29, TI, "left", 60); tx(l.nome, X + 66, b + 39, 400, 29, TI, "left", w - 210); tx(l.p, X + w, b + 39, 800, 29, TI, "right", 130); b += 56 }) }
        y = Math.max(a, b) + 20;
      }
      reg(y, 2); return y + 46;
    };
    alt = Math.ceil(pinta(G.getContext("2d"), 1)); const k = Math.min(1.6, 8000 / alt); cv.width = Math.round(W * k); cv.height = Math.round(alt * k); const x = cv.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); pinta(x);
  }

  /* retrospectiva: uma imagem em pé por assunto. s.k = campeao | lista | partida | numeros */
  async function retro(cv, s) {
    const [F, B] = await fitaFonte(), W = 1080, H = 1920, P = 64, T = TOM.ouro, x = cv.getContext("2d"); cv.width = W; cv.height = H; x.textBaseline = "alphabetic"; x.fillStyle = T.tinta; x.fillRect(0, 0, W, H);
    const tx = (t, X, Y, w, z, f, c, al = "left", max = W) => { const [q, n] = cabe(x, String(t), w, z, f, max); x.font = `${w} ${n}px ${f}`; x.fillStyle = c; x.textAlign = al; x.fillText(q, X, Y); return x.measureText(q).width };
    const bola = (p, X, Y, r) => { x.save(); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = "#3A2C0C"; x.fill(); x.clip(); if (p.img) normal(x, p.img, X - r, Y - r, r * 2, r * 2); else { x.font = `700 ${Math.round(r * .8)}px ${F}`; x.textAlign = "center"; x.fillStyle = T.clara; x.fillText(p.sigla, X, Y + r * .28) } x.restore() };
    /* o topo (até 230) e o pé ficam livres para o nome e a resposta do story */
    const ty = 262; let hx = P; if (s.logo) { x.save(); x.beginPath(); x.arc(P + 27, ty - 14, 27, 0, 7); x.clip(); x.drawImage(s.logo, P, ty - 41, 54, 54); x.restore(); hx += 72 } const dw = s.datas ? tx(s.datas, W - P, ty - 3, 500, 28, B, T.mudo, "right") : 0; tx(s.camp, hx, ty, 700, 38, F, T.clara, "left", W - P - hx - dw - 30);
    if (s.k === "campeao") {
      const y0 = 306, h = 880, n = s.J.length, w = W / n; s.J.forEach((p, i) => { if (p.img) { if (s.ori) normal(x, p.img, w * i, y0, w, h); else x.drawImage(impressa(p.img, Math.round(w), h, T, "retro"), w * i, y0) } else { x.fillStyle = "#2C210A"; x.fillRect(w * i, y0, w, h); tx(p.sigla, w * (i + .5), y0 + h * .62, 700, Math.min(420, w * .6), F, T.cor, "center") } });
      const y1 = y0 + h; x.fillStyle = T.cor; x.fillRect(0, y1, W, 290); tx(s.t, P, y1 + 76, 600, 46, B, T.sobre); tx(s.nome, P - 4, y1 + 220, 700, 168, F, T.sobre, "left", W - P * 2);
      const N = s.N.slice(0, 4), cw = (W - P * 2) / N.length; N.forEach(([a, v], i) => { tx(v, P + i * cw - 2, y1 + 432, 700, 104, F, T.clara, "left", cw - 24); tx(a, P + i * cw, y1 + 480, 500, 31, B, T.mudo, "left", cw - 20) }); return;
    }
    const tit = (Y, sub) => { tx(s.t, P - 3, Y, 700, 92, F, T.cor, "left", W - P * 2); if (sub) tx(sub, P, Y + 56, 500, 32, B, T.mudo, "left", W - P * 2) };
    if (s.k === "lista") {
      tit(410, s.sub); const y0 = s.sub ? 520 : 480, h = Math.min(172, (1800 - y0) / s.L.length), r = Math.min(56, h * .37);
      s.L.forEach((l, i) => {
        const Y = y0 + i * h, m = Y + h / 2; x.fillStyle = "#3A2C0C"; if (i) x.fillRect(P, Y, W - P * 2, 2); let X = P; if (l.n) { tx(l.n + "º", P, m + 17, 700, 48, F, i < 3 ? T.cor : T.mudo, "left", 84); X += 96 }
        l.J.forEach((p, j) => { bola(p, X + r + j * r * 1.35, m, r) }); X += r * 2 + (l.J.length - 1) * r * 1.35 + 28; const vw = tx(l.v, W - P, m + 18, 700, 52, F, T.clara, "right", 330), max = W - P - X - vw - 28;
        if (l.r) { tx(l.r, X, m - 18, 500, 29, B, T.mudo, "left", max); tx(l.nome, X, m + 30, 700, 44, F, T.clara, "left", max) } else tx(l.nome, X, m + 16, 700, 46, F, T.clara, "left", max);
      }); return;
    }
    if (s.k === "partida") {
      tit(410, s.sub); tx(s.p, W / 2, 760, 700, 250, F, T.clara, "center", W - P * 2); const cw = (W - P * 2 - 48) / 2;
      s.T.forEach((t, i) => { const X = P + i * (cw + 48); x.fillStyle = i ? "#3A2C0C" : T.cor; corte(x, X, 850, cw, 78, 22, "tl br"); x.fill(); tx(t.t, X + 30, 902, 700, 38, F, i ? T.clara : T.sobre); t.J.forEach((p, j) => { const Y = 1010 + j * 176; bola(p, X + 54, Y, 54); tx(p.nome, X + 128, Y - 6, 700, 42, F, T.clara, "left", cw - 128); tx(p.x, X + 128, Y + 38, 500, 30, B, T.mudo, "left", cw - 128) }) }); return;
    }
    tit(410, s.sub); s.N.forEach(([a, v], i) => { const Y = 500 + i * (1300 / s.N.length), h = 1300 / s.N.length; x.fillStyle = "#3A2C0C"; x.fillRect(P, Y, W - P * 2, 2); const z = Math.min(176, h * .66); tx(v, P - 4, Y + h / 2 + z * .36, 700, z, F, i ? T.clara : T.cor, "left", 640); tx(a, W - P, Y + h / 2 + 14, 600, 42, B, T.mudo, "right", 330) });
  }
  window.PKCard = { desenha, jornal, retro };
})();
