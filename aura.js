/* Medidor de aura — a foto do dia (1080 x 1080), baixada só na hora de publicar.
   Cada nível tem o seu hipopótamo e o seu cenário. Em volta dele, as camadas de aura seguem o contorno do corpo: quanto maior
   o nível, mais camadas. O arco é o próprio medidor. Nada vem de fora do site, então a foto sai igual em qualquer aparelho. */
(function () {
  const W = 1080, CX = 540, CY = 428, R = 322, A0 = Math.PI * .75, AT = Math.PI * 1.5, NUM = '"Chakra Petch", sans-serif', TX = 'Figtree, sans-serif';
  /* f: fundo [base, mancha 1, mancha 2, mancha 3] · a: cores da aura, de dentro para fora · m: cor do medidor */
  const C = [
    { f: ["#141A2E", "#33405F", "#232B49", "#4A4468"], a: ["#8FA3C9", "#5C6C93"], m: "#B9C8E6", alt: 470 },
    { f: ["#2A3358", "#7C86B8", "#4C5788", "#A08FB5"], a: ["#DDE3F7", "#A9B4DC", "#7F8BBC"], m: "#E6EBFB", alt: 480 },
    { f: ["#0B4A5E", "#2FA9A0", "#0F6E86", "#F3C98B"], a: ["#E8FFF4", "#8FE6CF", "#3FBFB4"], m: "#D8FFF0", alt: 500 },
    { f: ["#7A1E4C", "#FF9A4D", "#E0457B", "#FFD06B"], a: ["#FFF3C4", "#FFC75F", "#FF8A5B", "#F2557A"], m: "#FFF0B8", alt: 500 },
    { f: ["#4A0716", "#F0441F", "#A10F2B", "#FFA02E"], a: ["#FFF1B0", "#FFC933", "#FF8A1F", "#F1431F", "#B8152E"], m: "#FFE07A", alt: 510 },
    { f: ["#1B0B3A", "#5A2BA8", "#35167A", "#C98A1B"], a: ["#FFFBE0", "#FFE57A", "#FFC531", "#E0942A", "#9B5BE0", "#5E2FB8"], m: "#FFD95A", alt: 520 }
  ];
  const TINTA = { verde: "#35C26B", azul: "#3D7BFF", roxo: "#9A5BF0", laranja: "#FF8A2B", dourado: "#F2C033", vermelho: "#EE3E45", rosa: "#FF74B1", branco: "#FFFFFF" };
  const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s });
  const tela = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")] };
  const sorte = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
  const rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(",")},${a})`;
  const bola = (x, cx, cy, r, c, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(.5, rgba(c, a * .45)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2) };
  const nuvem = (x, cx, cy, s, c, a) => { x.save(); x.globalAlpha = a; x.fillStyle = c; x.translate(cx, cy); x.scale(s, s); x.beginPath(); for (const [u, v, r] of [[-96, 8, 40], [-48, -22, 56], [22, -40, 70], [88, -6, 48], [126, 20, 30]]) { x.moveTo(u + r, v); x.arc(u, v, r, 0, 7) } x.rect(-100, 0, 228, 50); x.fill("nonzero"); x.restore() };
  const brilho = (x, cx, cy, r, c, a) => { x.save(); x.globalAlpha = a; x.fillStyle = c; x.translate(cx, cy); x.beginPath(); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; x.lineTo(Math.cos(t) * r, Math.sin(t) * r); x.quadraticCurveTo(0, 0, Math.cos(t + Math.PI / 2) * r, Math.sin(t + Math.PI / 2) * r) } x.fill(); x.restore() };

  function fundo(x, n, rd) {
    const [b, c1, c2, c3] = C[n].f; x.fillStyle = b; x.fillRect(0, 0, W, W);
    bola(x, 130, 210, 640, c1, .8); bola(x, 980, 330, 620, c2, .9); bola(x, CX, CY + 20, 520, c3, .6); bola(x, 860, 1010, 520, c1, .35);
    if (n === 0) { x.lineCap = "round"; for (let i = 0; i < 120; i++) { const u = rd() * 1180 - 20, v = rd() * 1000, l = 16 + rd() * 34; x.strokeStyle = `rgba(200,216,245,${.08 + rd() * .2})`; x.lineWidth = 2 + rd() * 1.6; x.beginPath(); x.moveTo(u, v); x.lineTo(u - l * .28, v + l); x.stroke() } }
    if (n === 1) { nuvem(x, 120, 300, 1.25, "#FFFFFF", .14); nuvem(x, 970, 210, 1.05, "#FFFFFF", .16); nuvem(x, 930, 560, 1.3, "#FFFFFF", .1) }
    if (n === 2) { nuvem(x, 110, 250, .8, "#FFFFFF", .28); nuvem(x, 985, 330, .7, "#FFFFFF", .24); for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(0, W); for (let u = 0; u <= W; u += 12) x.lineTo(u, 640 + k * 62 + Math.sin(u / (74 + k * 9) + k * 1.9) * (9 + k * 2)); x.lineTo(W, W); x.fillStyle = `rgba(6,64,92,${.2 + k * .07})`; x.fill() } }
    if (n >= 3 && n !== 4) { x.save(); x.translate(CX, CY); const q = n === 5 ? 24 : 18; for (let i = 0; i < q; i++) { const t = i * 2 * Math.PI / q, d = Math.PI / q * (n === 5 ? .42 : .5), g = x.createRadialGradient(0, 0, 120, 0, 0, 820); g.addColorStop(0, rgba(n === 5 ? "#FFD95A" : "#FFF0B8", n === 5 ? .34 : .26)); g.addColorStop(1, rgba("#FFD95A", 0)); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 860, t - d, t + d); x.fill() } x.restore() }
    if (n === 4) for (let i = 0; i < 70; i++) { const u = rd() * W, v = 60 + rd() * 900; bola(x, u, v, 5 + rd() * 15, rd() > .5 ? "#FFD35A" : "#FF7A2B", .5 + rd() * .5) }
    if (n === 3 || n === 5) for (let i = 0; i < (n === 5 ? 30 : 20); i++) { const u = rd() * W, v = 120 + rd() * 760; if (Math.hypot(u - CX, v - CY) < 365) continue; brilho(x, u, v, 7 + rd() * 20, n === 5 ? "#FFE48A" : "#FFF6D6", .35 + rd() * .6) }
    const [gc, g] = tela(160, 160), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = rd() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 13 } g.putImageData(d, 0, 0); x.fillStyle = x.createPattern(gc, "repeat"); x.fillRect(0, 0, W, W);
  }
  /* camadas que seguem o contorno: a silhueta pintada de uma cor, repetida em roda */
  function camadas(x, im, px, py, w, h, cores) {
    const passo = cores.length > 4 ? 17 : 20;
    for (let k = cores.length - 1; k >= 0; k--) {
      const [c, g] = tela(w, h); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = "source-in"; g.fillStyle = cores[k]; g.fillRect(0, 0, w, h);
      const r = 9 + k * passo, [o, y] = tela(w + 260, h + 260), q = 96; for (let i = 0; i < q; i++) y.drawImage(c, 130 + Math.cos(i * 2 * Math.PI / q) * r, 130 + Math.sin(i * 2 * Math.PI / q) * r);
      if (r > 30) for (let i = 0; i < 20; i++) y.drawImage(c, 130 + Math.cos(i * Math.PI / 10) * r * .55, 130 + Math.sin(i * Math.PI / 10) * r * .55);
      x.save(); x.globalAlpha = k ? .34 + .3 * (1 - k / cores.length) : .95; x.shadowColor = cores[k]; x.shadowBlur = 34; x.drawImage(o, px - 130, py - 130); x.restore();
    }
  }
  const quebra = (x, t, mx) => { const L = []; let l = ""; for (const p of t.split(" ")) { const q = l ? l + " " + p : p; if (x.measureText(q).width > mx && l) { L.push(l); l = p } else l = q } L.push(l); return L };
  const cabe = (x, t, px, peso, f, mx) => { do x.font = `${peso} ${px}px ${f}`; while (x.measureText(t).width > mx && (px -= 2) > 20) };

  /* o: { v, n, cor, nivel (0 a 5), nome, msg, quem, dia, img } → Blob */
  window.auraFoto = async function (o) {
    const esp = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
    if (document.fonts && document.fonts.load) await esp(Promise.all([`700 200px ${NUM}`, `600 34px ${TX}`, `500 34px ${TX}`].map(f => document.fonts.load(f, "0123456789% aç"))).catch(() => { }), 4000);
    const im = await img(o.img), sb = o.nivel === 0 ? await img("story/sombrinha.webp").catch(() => null) : null, c = C[o.nivel], [cv, x] = tela(W, W), rd = sorte(o.v * 131 + o.n);
    fundo(x, o.nivel, rd);
    /* medidor */
    x.lineCap = "round"; x.lineWidth = 20; x.strokeStyle = "rgba(255,255,255,.2)"; x.beginPath(); x.arc(CX, CY, R, A0, A0 + AT); x.stroke();
    const fim = A0 + AT * o.v / 100; x.save(); x.strokeStyle = c.m; x.shadowColor = c.a[1]; x.shadowBlur = 26; x.beginPath(); x.arc(CX, CY, R, A0, Math.max(A0 + .001, fim)); x.stroke(); x.restore();
    /* hipopótamo */
    const h = c.alt, w = Math.round(h * im.naturalWidth / im.naturalHeight), larg = Math.min(w, 560), al = Math.round(h * larg / w), px = Math.round(CX - larg / 2), py = Math.round(CY + 232 - al);
    if (sb) { x.save(); x.translate(CX + 62, py + 118); x.rotate(.16); const q = 430; x.drawImage(sb, -q / 2, -q * .6, q, q * sb.naturalHeight / sb.naturalWidth); x.restore() }   // atrás dele: o cabo não cobre o rosto
    camadas(x, im, px, py, larg, al, c.a); x.drawImage(im, px, py, larg, al);
    if (o.nivel === 1) { nuvem(x, 372, 628, 1.02, "#E9EDFB", .95); nuvem(x, 690, 634, 1.1, "#F6F8FF", .96); nuvem(x, 530, 652, .92, "#FFFFFF", 1) }
    /* a ponta do medidor fica por cima de tudo */
    x.save(); x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 12; x.fillStyle = "#fff"; x.beginPath(); x.arc(CX + Math.cos(fim) * R, CY + Math.sin(fim) * R, 19, 0, 7); x.fill(); x.restore();
    /* base escura para o texto */
    const g = x.createLinearGradient(0, 600, 0, W); g.addColorStop(0, rgba(c.f[0], 0)); g.addColorStop(.38, rgba(c.f[0], .72)); g.addColorStop(1, rgba(c.f[0], .94)); x.fillStyle = g; x.fillRect(0, 600, W, 480);
    x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
    x.textAlign = "left"; cabe(x, o.quem, 36, 600, TX, 350); x.fillText(o.quem, 56, 84);
    x.textAlign = "right"; x.font = `500 32px ${TX}`; x.globalAlpha = .85; x.fillText(o.dia, W - 56, 84); x.globalAlpha = 1;
    x.textAlign = "center"; x.font = `700 176px ${NUM}`; x.save(); x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 24; x.fillText(o.v + "%", CX, 838); x.restore();
    x.fillStyle = c.m; cabe(x, o.nome, 62, 700, NUM, 900); x.fillText(o.nome, CX, 916); x.fillStyle = "#fff";
    x.font = `500 34px ${TX}`; let L = quebra(x, o.msg, 880); for (let m = 840; L.length > 1 && m > 420; m -= 20) { const z = quebra(x, o.msg, m); if (z.length > L.length) break; L = z } L.slice(0, 3).forEach((l, i) => x.fillText(l, CX, 976 + i * 44));
    x.font = `700 72px ${NUM}`; x.fillText(o.n, 150, 812); x.save(); x.fillStyle = TINTA[o.cor] || "#fff"; x.strokeStyle = "#fff"; x.lineWidth = 5; x.beginPath(); x.arc(W - 150, 786, 28, 0, 7); x.fill(); x.stroke(); x.restore();
    x.font = `500 28px ${TX}`; x.globalAlpha = .85; x.fillText("número da sorte", 150, 856); x.fillText("cor: " + o.cor, W - 150, 856); x.globalAlpha = 1;
    return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error("foto")), "image/jpeg", .9));
  };
})();
