/* Jogos Enzola — carro 3D da Garagem: modelo 3D de verdade desenhado em canvas (sem bibliotecas).
   A carroceria nasce do desenho lateral do modelo (o mesmo do jogo), ganha largura, chanfro nas bordas, teto, vidros,
   faróis, lanternas, aerofólio e rodas cilíndricas com o aro escolhido. A pintura e os adesivos vão nas laterais.
   Gira sozinho e dá para girar arrastando. Uso: <canvas class="qc3d" data-car='{"..."}'> (montado automaticamente). */
(function () {
  const TAU = Math.PI * 2;
  const hex = h => { h = String(h || "#888").replace("#", ""); if (h.length === 3) h = h.split("").map(x => x + x).join(""); const n = parseInt(h.slice(0, 6), 16); return isNaN(n) ? [136, 136, 136] : [n >> 16 & 255, n >> 8 & 255, n & 255] };
  const rgb = (c, k, a = 1) => `rgba(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0},${a})`;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const svgNS = "http://www.w3.org/2000/svg";
  let probe = null;
  function sample(d, n) {   // pontos ao longo de um caminho SVG
    if (!d) return [];
    if (!probe) { const s = document.createElementNS(svgNS, "svg"); s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; probe = document.createElementNS(svgNS, "path"); s.appendChild(probe); document.body.appendChild(s) }
    probe.setAttribute("d", d); const L = probe.getTotalLength(), out = [];
    for (let i = 0; i < n; i++) { const p = probe.getPointAtLength(L * i / n); out.push([p.x, p.y]) }
    return out;
  }
  const area = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1] } return a / 2 };
  function inset(P, b) {   // contorno empurrado para dentro (para o chanfro)
    const s = area(P) > 0 ? 1 : -1, n = P.length;
    return P.map((p, i) => {
      const a = P[(i - 1 + n) % n], c = P[(i + 1) % n];
      const e1 = [p[0] - a[0], p[1] - a[1]], e2 = [c[0] - p[0], c[1] - p[1]], l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
      const n1 = [-e1[1] / l1 * s, e1[0] / l1 * s], n2 = [-e2[1] / l2 * s, e2[0] / l2 * s]; let nx = n1[0] + n2[0], ny = n1[1] + n2[1]; const ln = Math.hypot(nx, ny) || 1; nx /= ln; ny /= ln;
      const k = Math.min(2, 1 / Math.max(.5, nx * n1[0] + ny * n1[1])); return [p[0] + nx * b * k, p[1] + ny * b * k];
    });
  }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] };
  const W3 = (x, y, z) => [x - 100, 92 - y, z];   // coordenadas do desenho → mundo (y para cima, chão em 0)

  /* ---------- monta o modelo ---------- */
  function build(c) {
    const QM = window.QC && QC.models, m = (QM && (QM[c.model] || QM.hatch));
    if (!m) return null;
    const HW = c.model === "sport" ? 40 : c.model === "monster" ? 44 : c.model === "kombi" ? 37 : 38, B = 3.2;
    let P = sample(m.body, 110); if (area(P) < 0) P.reverse();
    const PI = inset(P, B), faces = [], col = hex(c.body), roof = hex(c.roof || c.body), tint = hex(c.tint || "#7dd3fc"), acc = hex(c.accent || "#facc15");
    const win = sample(m.win, 40), belt = win.length ? Math.max(...win.map(p => p[1])) : 0, winX = win.length ? [Math.min(...win.map(p => p[0])), Math.max(...win.map(p => p[0]))] : [0, 0];
    const bed = m.bed ? sample(m.bed, 8) : null, bedX = bed ? [Math.min(...bed.map(p => p[0])), Math.max(...bed.map(p => p[0]))] : null;
    const lampY = m.top + (c.model === "monster" ? 24 : 32), zo = HW - B;
    const n = P.length;
    // faixa de cima/frente/trás/baixo: liga o contorno da esquerda ao da direita
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], a = W3(p[0], p[1], zo), b = W3(q[0], q[1], zo), cc = W3(q[0], q[1], -zo), d = W3(p[0], p[1], -zo);
      const nr = norm(cross(sub(b, a), sub(d, a))), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      let fc = col, kind = "body";
      if (!m.open && win.length && my < belt - 1 && mx > winX[0] - 8 && mx < winX[1] + 8) { if (Math.abs(nr[1]) > .93 && my <= m.top + 2) fc = roof; else { fc = tint; kind = "glass" } }
      else if (my <= m.top + 2 && nr[1] > .9) fc = roof;
      if (bedX && mx > bedX[0] && mx < bedX[1] && nr[1] > .8) { fc = [31, 41, 55]; kind = "bed" }
      if (nr[1] < -.5) fc = [20, 24, 32];   // assoalho
      faces.push({ v: [a, b, cc, d], n: nr, c: fc, k: kind });
      // chanfro dos dois lados
      for (const s of [1, -1]) {
        const pi = PI[i], qi = PI[(i + 1) % n], A = W3(p[0], p[1], s * zo), Bq = W3(q[0], q[1], s * zo), C = W3(qi[0], qi[1], s * HW), D = W3(pi[0], pi[1], s * HW);
        const nn = norm([nr[0], nr[1], s * 1.1]);
        faces.push({ v: [A, Bq, C, D], n: nn, c: kind === "glass" ? mix(tint, [15, 23, 42], .35) : fc === roof ? roof : col, k: "bev" });
      }
      // faróis e lanternas
      if (my > lampY - 2 && my < lampY + 7 && Math.abs(nr[0]) > .55 && nr[1] > -.3) {
        const front = nr[0] > 0, lc = front ? [254, 243, 199] : [190, 18, 60];
        for (const s of [1, -1]) { const z1 = s * (zo - 2), z2 = s * (zo - 13), o = .6 * Math.sign(nr[0]); faces.push({ v: [[a[0] + o, a[1], z1], [b[0] + o, b[1], z1], [b[0] + o, b[1], z2], [a[0] + o, a[1], z2]], n: nr, c: lc, k: "lamp", glow: front ? "#fef3c7" : "#ef4444" }) }
      }
    }
    // laterais com a pintura do jogo
    for (const s of [1, -1]) faces.push({ v: PI.map(p => W3(p[0], p[1], s * HW)), n: [0, 0, s], c: col, k: "side", s });
    // santantônio (buggy): tubos dos dois lados e barras por cima
    if (m.cage) {
      const cp = m.cage.match(/-?\d+(\.\d+)?/g).map(Number), pts = []; for (let i = 0; i + 1 < cp.length; i += 2) pts.push([cp[i], cp[i + 1]]);
      const t = 2.2, zc = HW - 7, ac = acc;
      const tube = (A, B2) => { const dx = B2[0] - A[0], dy = B2[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * t, ny = dx / l * t; return [A, B2, nx, ny] };
      for (let i = 0; i + 1 < pts.length; i++) for (const sd of [1, -1]) {
        const [A, B2, nx, ny] = tube(pts[i], pts[i + 1]), z = sd * zc;
        faces.push({ v: [W3(A[0] + nx, A[1] + ny, z + t), W3(B2[0] + nx, B2[1] + ny, z + t), W3(B2[0] - nx, B2[1] - ny, z + t), W3(A[0] - nx, A[1] - ny, z + t)], n: [0, 0, 1], c: ac, k: "body" });
        faces.push({ v: [W3(A[0] + nx, A[1] + ny, z - t), W3(B2[0] + nx, B2[1] + ny, z - t), W3(B2[0] - nx, B2[1] - ny, z - t), W3(A[0] - nx, A[1] - ny, z - t)], n: [0, 0, -1], c: ac, k: "body" });
        const on = norm([nx, -ny, 0]); faces.push({ v: [W3(A[0] - nx, A[1] - ny, z - t), W3(B2[0] - nx, B2[1] - ny, z - t), W3(B2[0] - nx, B2[1] - ny, z + t), W3(A[0] - nx, A[1] - ny, z + t)], n: [ -on[0], on[1], 0].map((v, j) => j === 1 ? Math.abs(v) + .2 : v), c: ac, k: "body" });
      }
      for (const P2 of pts.slice(1, -1)) faces.push({ v: [W3(P2[0] - t, P2[1] - t, zc), W3(P2[0] + t, P2[1] - t, zc), W3(P2[0] + t, P2[1] - t, -zc), W3(P2[0] - t, P2[1] - t, -zc)], n: [0, 1, 0], c: ac, k: "body" });
      // bancos
      const sx0 = (m.head ? m.head[0] : 104) - 10, sy = 50;
      faces.push({ v: [W3(sx0, sy - 14, zc - 6), W3(sx0 + 4, sy - 14, zc - 6), W3(sx0 + 4, sy - 14, -zc + 6), W3(sx0, sy - 14, -zc + 6)], n: [0, 1, 0], c: [31, 41, 55], k: "body" });
      faces.push({ v: [W3(sx0 + 4, sy - 14, zc - 6), W3(sx0 + 4, sy, zc - 6), W3(sx0 + 4, sy, -zc + 6), W3(sx0 + 4, sy - 14, -zc + 6)], n: [1, 0, 0], c: [31, 41, 55], k: "body" });
    }
    // aerofólio
    if (c.spoiler) {
      const h = [0, 8, 14, 20][c.spoiler] || 8, sx = m.sx + 2, ty = m.top + (c.model === "sport" ? 22 : c.model === "pickup" ? 26 : c.model === "kombi" ? 18 : c.model === "monster" ? 24 : c.model === "buggy" ? 18 : 20) - h;
      const x0 = sx - 2, x1 = sx + 18, y0 = ty, y1 = ty + 3.5, z = HW - 6, k = (y, x, zz) => W3(x, y, zz);
      faces.push({ v: [k(y0, x0, z), k(y0, x1, z), k(y0, x1, -z), k(y0, x0, -z)], n: [0, 1, 0], c: acc, k: "body" });
      faces.push({ v: [k(y0, x1, z), k(y1, x1, z), k(y1, x1, -z), k(y0, x1, -z)], n: [1, 0, 0], c: acc, k: "body" });
      faces.push({ v: [k(y0, x0, z), k(y1, x0, z), k(y1, x0, -z), k(y0, x0, -z)], n: [-1, 0, 0], c: acc, k: "body" });
      for (const s of [1, -1]) faces.push({ v: [k(y0, x0, s * z), k(y0, x1, s * z), k(y1, x1, s * z), k(y1, x0, s * z)], n: [0, 0, s], c: mix(acc, [0, 0, 0], .2), k: "body" });
      // hastes até a carroceria
      const px = sx + 6, topY = Math.min(...P.filter(p => Math.abs(p[0] - px) < 6).map(p => p[1]).concat([y1 + 8])), zz = HW - 12, w = 1.6;
      for (const s of [1, -1]) { const zc = s * zz; faces.push({ v: [k(y1, px - w, zc), k(y1, px + w, zc), k(topY, px + w, zc), k(topY, px - w, zc)], n: [0, 0, s], c: mix(acc, [0, 0, 0], .35), k: "body" }); faces.push({ v: [k(y1, px + w, zc - w), k(y1, px + w, zc + w), k(topY, px + w, zc + w), k(topY, px + w, zc - w)], n: [1, 0, 0], c: mix(acc, [0, 0, 0], .25), k: "body" }) }
    }
    // rodas: banda de rodagem + face com o aro
    const tire = hex(c.tire || "#1f2937"), seg = 22;
    for (const wx of m.wx) for (const s of [1, -1]) {
      const r = m.r, cy = r, cx = wx - 100, zi = s * (HW - 11), ze = s * (HW + 2.5), ring = [];
      for (let k = 0; k < seg; k++) { const t = k / seg * TAU; ring.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]) }
      for (let k = 0; k < seg; k++) { const p = ring[k], q = ring[(k + 1) % seg], t = (k + .5) / seg * TAU; faces.push({ v: [[p[0], p[1], zi], [q[0], q[1], zi], [q[0], q[1], ze], [p[0], p[1], ze]], n: [Math.cos(t), Math.sin(t), 0], c: tire, k: "tire", ws: s }) }
      faces.push({ v: ring.map(p => [p[0], p[1], ze]), n: [0, 0, s], c: tire, k: "wheel", wc: [cx, cy, ze], r, s });
    }
    return { faces, m, HW };
  }

  /* ---------- imagens (pintura lateral e aro) ---------- */
  function images(c) {
    const out = { side: null, wheel: null };
    try {
      const im = QC.images(c), mk = svg => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); return i };
      out.side = mk(im.body); out.wheel = mk(im.wheel);
    } catch (e) { }
    return out;
  }

  /* ---------- desenhar ---------- */
  function render(st) {
    const cv = st.cv, x = cv.getContext("2d"), Wc = cv.width, Hc = cv.height, M = st.model; if (!M) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, Wc, Hc);
    const yaw = st.yaw, pit = st.pitch, cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
    const sc = Math.min(Wc / 285, Hc / 132), ox = Wc / 2, oy = Hc * .74;
    const T = v => { const X = v[0] * cy_ + v[2] * sy, Z = -v[0] * sy + v[2] * cy_, Y = v[1] - 28; const Y2 = Y * cp - Z * sp, Z2 = Y * sp + Z * cp; return [ox + X * sc, oy - Y2 * sc - 28 * sc * cp, Z2] };
    const TN = v => { const X = v[0] * cy_ + v[2] * sy, Z = -v[0] * sy + v[2] * cy_; return [X, v[1] * cp - Z * sp, v[1] * sp + Z * cp] };
    const L = norm([-.45, .75, .6]);
    // sombra no chão
    const sh = [[-112, 0, -50], [112, 0, -50], [112, 0, 50], [-112, 0, 50]].map(T);
    x.save(); x.filter = "blur(" + Math.round(9 * sc) + "px)"; x.fillStyle = "rgba(0,0,0,.45)"; x.beginPath(); sh.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); x.restore();
    if (st.car.neon) { x.save(); x.filter = "blur(" + Math.round(14 * sc) + "px)"; x.fillStyle = st.car.neon; x.globalAlpha = .55; const g = [[-95, 0, -40], [95, 0, -40], [95, 0, 40], [-95, 0, 40]].map(T); x.beginPath(); g.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); x.restore() }
    const near = TN([0, 0, 1])[2] > 0 ? 1 : -1;   // lado do carro virado para a câmera
    const list = [];
    for (const f of M.faces) {
      const n = TN(f.n); if (n[2] <= 0.0005 && f.k !== "lamp") continue; if (f.k === "lamp" && n[2] <= 0.05) continue;
      const pv = f.v.map(T); let z = 0; for (const p of pv) z += p[2]; z /= pv.length;
      const ws = f.ws || (f.k === "wheel" ? f.s : 0);
      list.push({ f, pv, n, z: z + (ws && ws !== near ? -800 : 0) + (f.k === "lamp" ? 2 : f.k === "wheel" ? 1.5 : f.k === "side" ? -400 : 0) });
    }
    list.sort((a, b) => a.z - b.z);
    for (const it of list) {
      const { f, pv, n } = it, dif = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]), h = norm([L[0], L[1], L[2] + 1]), spec = Math.pow(Math.max(0, n[0] * h[0] + n[1] * h[1] + n[2] * h[2]), 24);
      const k = .42 + .7 * dif;
      x.beginPath(); pv.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath();
      if (f.k === "side") {
        x.fillStyle = rgb(f.c, k); x.fill();
        if (st.img.side && st.img.side.complete && st.img.side.naturalWidth) {
          const p0 = T(W3(0, 0, f.s * M.HW)), p1 = T(W3(200, 0, f.s * M.HW)), p2 = T(W3(0, 100, f.s * M.HW));
          x.save(); x.clip(); x.setTransform((p1[0] - p0[0]) / 200, (p1[1] - p0[1]) / 200, (p2[0] - p0[0]) / 100, (p2[1] - p0[1]) / 100, p0[0], p0[1]);
          x.drawImage(st.img.side, 0, 0, 200, 100);
          x.fillStyle = "rgba(5,8,20,.85)"; for (const wx of M.m.wx) { x.beginPath(); x.arc(wx, 92 - M.m.r, M.m.r + 4.5, Math.PI, TAU); x.lineTo(wx + M.m.r + 4.5, 100); x.lineTo(wx - M.m.r - 4.5, 100); x.closePath(); x.fill() }
          x.restore();
          x.beginPath(); pv.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath();
          x.fillStyle = k < 1 ? `rgba(0,0,0,${Math.min(.55, (1 - k) * .75)})` : `rgba(255,255,255,${Math.min(.18, (k - 1) * .5)})`; x.fill();
        }
        if (spec > .02) { x.fillStyle = `rgba(255,255,255,${spec * .25})`; x.fill() }
        continue;
      }
      if (f.k === "wheel") {
        x.fillStyle = rgb(f.c, k * .9); x.fill();
        if (st.img.wheel && st.img.wheel.complete && st.img.wheel.naturalWidth) {
          const r = f.r, a = st.spin * (f.s), cw = f.wc, P0 = T([cw[0], cw[1], cw[2]]), PX = T([cw[0] + r * Math.cos(a), cw[1] + r * Math.sin(a), cw[2]]), PY = T([cw[0] - r * Math.sin(a), cw[1] + r * Math.cos(a), cw[2]]);
          x.save(); x.clip(); x.setTransform((PX[0] - P0[0]) / r, (PX[1] - P0[1]) / r, -(PY[0] - P0[0]) / r, -(PY[1] - P0[1]) / r, P0[0], P0[1]); x.drawImage(st.img.wheel, -r, -r, r * 2, r * 2); x.restore();
          x.fillStyle = `rgba(0,0,0,${Math.max(0, .45 - dif * .45)})`; x.fill();
        }
        continue;
      }
      if (f.k === "glass") { const g = x.createLinearGradient(pv[0][0], pv[0][1], pv[2][0], pv[2][1]); g.addColorStop(0, rgb(f.c, .55 + .5 * dif, .95)); g.addColorStop(1, rgb(f.c, .3 + .3 * dif, .95)); x.fillStyle = g; x.fill(); x.fillStyle = `rgba(255,255,255,${.08 + spec * .55})`; x.fill(); x.strokeStyle = rgb(f.c, .3 + .4 * dif, .95); x.lineWidth = .9; x.stroke(); continue }
      if (f.k === "lamp") { x.save(); x.shadowColor = f.glow; x.shadowBlur = 10 * sc; x.fillStyle = rgb(f.c, 1); x.fill(); x.restore(); continue }
      if (f.k === "bev") { const c2 = rgb(f.c, Math.min(1.05, k)); x.fillStyle = c2; x.fill(); x.strokeStyle = c2; x.lineWidth = 1.2; x.stroke(); continue }
      x.fillStyle = rgb(f.c, f.k === "tire" ? .35 + .55 * dif : k); x.fill();
      if (f.k === "body" && spec > .02) { x.fillStyle = `rgba(255,255,255,${spec * .5})`; x.fill() }
      x.strokeStyle = rgb(f.c, f.k === "tire" ? .4 + .5 * dif : k, .9); x.lineWidth = .9; x.stroke();   // fecha as frestas entre as faces
    }
  }

  /* ---------- ciclo de vida ---------- */
  const live = new Set();
  function mount(cv) {
    if (cv.dataset.on) return; cv.dataset.on = 1;
    let car = {}; try { car = JSON.parse(cv.dataset.car || "{}") } catch (e) { }
    const st = { cv, car, model: build(car), img: images(car), yaw: -.62, pitch: .3, spin: 0, vy: .32, drag: null, t: performance.now(), dirty: true };
    const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(10, Math.round(r.width * d)); cv.height = Math.max(10, Math.round(r.height * d)) };
    fit(); st.fit = fit; live.add(st);
    for (const k of ["side", "wheel"]) if (st.img[k]) st.img[k].onload = () => st.dirty = true;
    cv.addEventListener("pointerdown", e => { st.drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pit: st.pitch }; try { cv.setPointerCapture(e.pointerId) } catch (x) { } });
    cv.addEventListener("pointermove", e => { if (!st.drag) return; st.yaw = st.drag.yaw + (e.clientX - st.drag.x) * .012; st.pitch = Math.max(.05, Math.min(.75, st.drag.pit + (e.clientY - st.drag.y) * .006)); st.vy = 0 });
    const up = () => { if (st.drag) { st.drag = null; st.vy = .32 } }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.style.touchAction = "pan-y";
    if (!loop.on) { loop.on = true; requestAnimationFrame(loop) }
  }
  function loop(now) {
    for (const st of live) { if (!st.cv.isConnected) { live.delete(st); continue } }
    if (!live.size) { loop.on = false; return }
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const st of live) {
      const dt = Math.min(.05, (now - st.t) / 1000); st.t = now;
      if (!reduce) { st.yaw += st.vy * dt; st.spin += dt * 1.2 }
      const r = st.cv.getBoundingClientRect(); if (Math.abs(r.width * Math.min(2, devicePixelRatio || 1) - st.cv.width) > 2) st.fit();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      render(st);
    }
  }
  loop.on = false;
  const scan = root => { (root.querySelectorAll ? root : document).querySelectorAll("canvas.qc3d:not([data-on])").forEach(mount) };
  new MutationObserver(ms => { for (const m of ms) for (const nd of m.addedNodes) if (nd.nodeType === 1) { if (nd.matches && nd.matches("canvas.qc3d")) mount(nd); else if (nd.querySelector && nd.querySelector("canvas.qc3d")) scan(nd) } }).observe(document.documentElement, { childList: true, subtree: true });
  window.Car3D = { mount, build };
})();
