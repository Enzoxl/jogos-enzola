/* Pacote Enzola — Estúdio de foto e vídeo, tudo no aparelho.
   Foto: filtros prontos, ajustes (brilho, contraste, saturação, temperatura, desfoque, vinheta…), cortar com proporções, girar/espelhar,
   textos e figurinhas arrastáveis, desenho livre; salva em JPG/PNG ou no Drive.
   Vídeo: cortar o começo e o fim, velocidade, filtro, sem som, texto por cima e capturar um quadro; gera o vídeo novo gravando o
   resultado em tempo real (MediaRecorder): MP4 quando o navegador deixa, senão WEBM. */
(function () {
  const ed = { mode: "foto" };
  /* =================== FOTO =================== */
  const ADJ = [["bri", "☀️ Brilho", -100, 100], ["con", "◐ Contraste", -100, 100], ["sat", "🎨 Saturação", -100, 100], ["warm", "🌡️ Temperatura", -100, 100], ["tint", "💗 Tom", -100, 100], ["fade", "🌫️ Desbotar", 0, 100], ["vig", "⭕ Vinheta", 0, 100], ["blur", "💧 Desfoque", 0, 20], ["sharp", "🔪 Nitidez", 0, 100], ["gray", "⚫ Preto e branco", 0, 100], ["sepia", "📜 Sépia", 0, 100]];
  const PRE = { "Original": {}, "Vívido": { sat: 35, con: 12 }, "P&B": { gray: 100, con: 15 }, "Sépia": { sepia: 85, con: 5 }, "Quente": { warm: 35, sat: 10 }, "Frio": { warm: -35, con: 5 }, "Vintage": { sepia: 35, fade: 25, vig: 45, con: -8 }, "Dramático": { con: 40, sat: -15, vig: 55, bri: -5 }, "Desbotado": { fade: 40, sat: -25, bri: 8 }, "Noite": { bri: -18, warm: -30, con: 18, vig: 40 }, "Pôr do sol": { warm: 45, tint: 15, sat: 15, vig: 25 }, "Rosa": { tint: 35, bri: 6, fade: 12 } };
  const STK = ["😀", "😂", "😍", "😎", "🥳", "😱", "🔥", "⭐", "❤️", "💯", "👍", "👑", "🦛", "🎮", "⚽", "🌈", "🎉", "💀", "✨", "🍕", "🐶", "🐱", "🌸", "💬"];
  const FONTS = [["Inter, Arial, sans-serif", "Normal"], ["Impact, 'Arial Black', sans-serif", "Meme"], ["Georgia, serif", "Elegante"], ["'Comic Sans MS', 'Comic Neue', cursive", "Divertida"], ["'Courier New', monospace", "Máquina"]];
  const ph = { img: null, name: "foto", rot: 0, fx: false, fy: false, crop: null, adj: {}, layers: [], sel: -1, tool: "filtros", draw: null, brush: { c: "#ff3b3b", s: 12 }, cropAsp: 0, hist: [], ref: [], imgs: {}, base: "", tol: 28, nid: 0 };
  const MAXS = 2400;
  function orientedSize() { const w = ph.img.naturalWidth || ph.img.width, h = ph.img.naturalHeight || ph.img.height, k = Math.min(1, MAXS / Math.max(w, h)); const W = Math.round(w * k), H = Math.round(h * k); return ph.rot % 180 ? [H, W, k] : [W, H, k] }
  function oriented() {   // imagem girada/espelhada no tamanho de trabalho
    const [W, H, k] = orientedSize(), c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    x.translate(W / 2, H / 2); x.rotate(ph.rot * Math.PI / 180); x.scale(ph.fx ? -1 : 1, ph.fy ? -1 : 1);
    const w = (ph.img.naturalWidth || ph.img.width) * k, h = (ph.img.naturalHeight || ph.img.height) * k; x.drawImage(ph.img, -w / 2, -h / 2, w, h); return c;
  }
  function outSize() { const [W, H] = orientedSize(), c = ph.crop || { x: 0, y: 0, w: 1, h: 1 }; return [Math.max(1, Math.round(c.w * W)), Math.max(1, Math.round(c.h * H))] }
  function applyAdj(x, W, H, a) {
    const has = k => a[k]; if (!["bri", "con", "sat", "warm", "tint", "fade", "gray", "sepia"].some(has) && !a.sharp) return;
    const d = x.getImageData(0, 0, W, H), p = d.data, bri = (a.bri || 0) * 1.28, cf = (259 * ((a.con || 0) * 1.28 + 255)) / (255 * (259 - (a.con || 0) * 1.28)), sat = 1 + (a.sat || 0) / 100, wr = (a.warm || 0) * .35, ti = (a.tint || 0) * .3, fd = (a.fade || 0) / 100, g = (a.gray || 0) / 100, sp = (a.sepia || 0) / 100;
    for (let i = 0; i < p.length; i += 4) {
      let r = p[i], gg = p[i + 1], b = p[i + 2];
      r += bri; gg += bri; b += bri;
      r = cf * (r - 128) + 128; gg = cf * (gg - 128) + 128; b = cf * (b - 128) + 128;
      const l = .299 * r + .587 * gg + .114 * b; r = l + (r - l) * sat; gg = l + (gg - l) * sat; b = l + (b - l) * sat;
      r += wr; b -= wr; r += ti; b += ti * .4; gg -= ti * .5;
      if (g) { const m = .299 * r + .587 * gg + .114 * b; r += (m - r) * g; gg += (m - gg) * g; b += (m - b) * g }
      if (sp) { const sr = r * .393 + gg * .769 + b * .189, sg = r * .349 + gg * .686 + b * .168, sb = r * .272 + gg * .534 + b * .131; r += (sr - r) * sp; gg += (sg - gg) * sp; b += (sb - b) * sp }
      if (fd) { r = r * (1 - fd * .35) + 60 * fd; gg = gg * (1 - fd * .35) + 60 * fd; b = b * (1 - fd * .35) + 70 * fd }
      p[i] = r; p[i + 1] = gg; p[i + 2] = b;
    }
    if (a.sharp) {   // nitidez simples (unsharp com o vizinho)
      const s = a.sharp / 100, o = new Uint8ClampedArray(p), w4 = W * 4;
      for (let y = 1; y < H - 1; y++) for (let xx = 1; xx < W - 1; xx++) { const i = y * w4 + xx * 4; for (let c = 0; c < 3; c++) { const v = o[i + c] * 5 - o[i + c - 4] - o[i + c + 4] - o[i + c - w4] - o[i + c + w4]; p[i + c] = o[i + c] + (v - o[i + c]) * s } }
    }
    x.putImageData(d, 0, 0);
  }
  /* desfoque sem depender do navegador: no iPhone o canvas não tem filtro */
  const TEMF = "filter" in CanvasRenderingContext2D.prototype;
  function borra(x, W, H, r) {   // três passadas de caixa ≈ desfoque gaussiano, numa cópia reduzida
    const k = Math.max(1, r / 4), w = Math.max(2, Math.round(W / k)), h = Math.max(2, Math.round(H / k)), c = document.createElement("canvas"); c.width = w; c.height = h; const y = c.getContext("2d", { willReadFrequently: true }); y.imageSmoothingQuality = "high"; y.drawImage(x.canvas, 0, 0, W, H, 0, 0, w, h);
    const d = y.getImageData(0, 0, w, h), R = Math.max(1, Math.round(r / k)); let a = d.data, b = new Uint8ClampedArray(a.length);
    const passa = (s, t, n, m, dn, dm) => { const L = R * 2 + 1; for (let j = 0; j < m; j++) for (let q = 0; q < 4; q++) { const o = j * dm + q; let S = 0; for (let i = -R; i <= R; i++) S += s[o + Math.min(n - 1, Math.max(0, i)) * dn]; for (let i = 0; i < n; i++) { t[o + i * dn] = S / L; S += s[o + Math.min(n - 1, i + R + 1) * dn] - s[o + Math.max(0, i - R) * dn] } } };
    for (let i = 0; i < 3; i++) { passa(a, b, w, h, 4, w * 4); passa(b, a, h, w, w * 4, 4) } y.putImageData(d, 0, 0); x.imageSmoothingQuality = "high"; x.clearRect(0, 0, W, H); x.drawImage(c, 0, 0, w, h, 0, 0, W, H);
  }
  /* desenha a foto final num canvas de tamanho W x H (escala s em relação ao tamanho de trabalho) */
  function compose(target, s, showSel) {
    const [OW, OH] = outSize(), W = Math.round(OW * s), H = Math.round(OH * s); target.width = W; target.height = H;
    const x = target.getContext("2d"), src = ph._or || (ph._or = oriented()), c = ph.crop || { x: 0, y: 0, w: 1, h: 1 };
    const rb = (ph.adj.blur || 0) * s * Math.max(OW, OH) / 1000; x.save(); if (rb && TEMF) x.filter = `blur(${rb}px)`;
    x.drawImage(src, c.x * src.width, c.y * src.height, c.w * src.width, c.h * src.height, 0, 0, W, H); x.restore(); if (rb && !TEMF) borra(x, W, H, rb);
    applyAdj(x, W, H, ph.adj);
    if (ph.adj.vig) { const gr = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .25, W / 2, H / 2, Math.hypot(W, H) / 2); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${ph.adj.vig / 100 * .85})`); x.fillStyle = gr; x.fillRect(0, 0, W, H) }
    if (ph.draw) x.drawImage(ph.draw, 0, 0, W, H);
    ph.layers.forEach((L, i) => {
      const px = L.x * W, py = L.y * H, sz = L.size * W;
      x.save(); x.translate(px, py); x.rotate((L.rot || 0) * Math.PI / 180); x.textAlign = "center"; x.textBaseline = "middle";
      if (L.type === "img") { const im = ph.imgs[L.ref]; if (im) { const w = L.size * W, h = w * im.height / im.width; x.globalAlpha = L.op == null ? 1 : L.op; if (L.flip) x.scale(-1, 1); x.drawImage(im, -w / 2, -h / 2, w, h); x.globalAlpha = 1 } }
      else if (L.type === "emoji") { x.font = `${sz}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.fillText(L.ch, 0, 0) }
      else {
        x.font = `${L.bold ? "900" : "600"} ${sz}px ${L.font}`; const lines = String(L.text || " ").split("\n");
        lines.forEach((ln, k) => { const yy = (k - (lines.length - 1) / 2) * sz * 1.15; if (L.bg) { const w = x.measureText(ln).width; x.fillStyle = L.bg; x.fillRect(-w / 2 - sz * .2, yy - sz * .62, w + sz * .4, sz * 1.24) } if (L.stroke) { x.lineWidth = sz * .12; x.strokeStyle = L.stroke; x.lineJoin = "round"; x.strokeText(ln, 0, yy) } x.fillStyle = L.color; x.fillText(ln, 0, yy) });
      }
      if (showSel && i === ph.sel) { const b = bbox(x, L, W, H); x.setLineDash([6, 5]); x.lineWidth = 2; x.strokeStyle = "#fff"; x.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h); x.strokeStyle = "#000"; x.lineDashOffset = 6; x.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h) }
      x.restore();
    });
  }
  function bbox(x, L, W) {
    const sz = L.size * W; if (L.type === "emoji") return { w: sz * 1.2, h: sz * 1.2 };
    if (L.type === "img") { const im = ph.imgs[L.ref]; return { w: sz, h: im ? sz * im.height / im.width : sz } }
    x.save(); x.font = `${L.bold ? "900" : "600"} ${sz}px ${L.font}`; const lines = String(L.text || " ").split("\n"), w = Math.max(...lines.map(l => x.measureText(l).width)); x.restore();
    return { w: w + sz * .5, h: lines.length * sz * 1.15 + sz * .3 };
  }
  let rq = 0;
  function preview() {
    cancelAnimationFrame(rq); rq = requestAnimationFrame(() => {
      const cv = $("#ph-cv"); if (!cv || !ph.img) return;
      const [OW, OH] = outSize(), box = cv.parentElement.getBoundingClientRect(), maxW = Math.max(200, box.width), maxH = Math.max(240, Math.min(innerHeight * .62, 760));
      const s = Math.min(1, maxW * (devicePixelRatio > 1 ? 1.5 : 1) / OW, maxH * (devicePixelRatio > 1 ? 1.5 : 1) / OH);
      ph.ps = s; compose(cv, s, ph.tool === "texto" || ph.tool === "figurinhas" || ph.tool === "fotos");
      cv.style.width = Math.min(maxW, maxH * OW / OH) + "px";
      if (ph.tool === "cortar") cropUi();
    });
  }
  /* desfazer e refazer: guarda tudo, inclusive o desenho. O desenho guardado nunca é alterado (desenhar cria uma cópia) */
  const estado = () => ({ j: JSON.stringify({ base: ph.base, rot: ph.rot, fx: ph.fx, fy: ph.fy, crop: ph.crop, adj: ph.adj, layers: ph.layers }), d: ph.draw });
  function snap(k) { const u = ph.hist[ph.hist.length - 1]; if (k && u && u.k === k && Date.now() - u.at < 1200) { u.at = Date.now(); return } ph.hist.push({ ...estado(), k, at: Date.now() }); ph.ref = []; while (ph.hist.length > 40 || new Set(ph.hist.map(h => h.d).filter(Boolean)).size > 10) ph.hist.shift(); botoes() }
  function botoes() { const u = document.querySelector('[data-ph="undo"]'), r = document.querySelector('[data-ph="redo"]'); if (u) u.disabled = !ph.hist.length; if (r) r.disabled = !ph.ref.length }
  function repoe(e) { const o = JSON.parse(e.j); if (o.base !== ph.base && ph.imgs[o.base]) ph.img = ph.imgs[o.base]; Object.assign(ph, o, { draw: e.d, _or: null, sel: -1 }); panel(); botoes() }
  function undo() { closeCrop(false); const e = ph.hist.pop(); if (!e) return; ph.ref.push(estado()); repoe(e) }
  function redo() { closeCrop(false); const e = ph.ref.pop(); if (!e) return; ph.hist.push({ ...estado(), at: 0 }); repoe(e) }
  async function loadPhoto(file) {
    const url = URL.createObjectURL(file), im = new Image(); im.src = url;
    try { await im.decode() } catch (e) { toast("Não consegui abrir essa imagem (HEIC do iPhone? Tire print ou salve como JPG)."); return }
    ph.imgs = { b0: im }; Object.assign(ph, { base: "b0", img: im, name: (file.name || "foto").replace(/\.[^.]+$/, ""), rot: 0, fx: false, fy: false, crop: null, adj: {}, layers: [], sel: -1, draw: null, _or: null, hist: [], ref: [], tool: "filtros" });
    photoUi();
  }
  function photoUi() {
    const r = $("#ed-body"); if (!r) return;
    if (!ph.img) { r.innerHTML = `<div class="cv-drop big" data-ph="open"><span>🖼️</span><b>Escolha uma foto</b><small>JPG, PNG ou WEBP · ou arraste para cá</small></div>`; drop(r.firstElementChild, f => /^image\//.test(f.type) && loadPhoto(f)); return }
    r.innerHTML = `<div class="ph"><div class="ph-stage"><div class="ph-cvw" id="ph-cvw"><canvas id="ph-cv"></canvas><div id="ph-crop" class="ph-crop" hidden><i data-h="tl"></i><i data-h="tr"></i><i data-h="bl"></i><i data-h="br"></i></div></div><div class="ph-bar"><button class="iconbtn" data-ph="undo" disabled aria-label="Desfazer" title="Desfazer">↶</button><button class="iconbtn" data-ph="redo" disabled aria-label="Refazer" title="Refazer">↷</button><button class="btn ghost sm" data-ph-antes aria-label="Segure para ver a foto original">Segure para ver o original</button></div></div>
      <div class="ph-side"><div class="ph-tools">${[["filtros", "✨", "Filtros"], ["ajustes", "🎚️", "Ajustes"], ["cortar", "✂️", "Cortar"], ["texto", "🔤", "Texto"], ["figurinhas", "😀", "Figurinhas"], ["fotos", "🖼️", "Foto por cima"], ["fundo", "🪄", "Tirar fundo"], ["desenhar", "🖌️", "Desenhar"]].map(([k, i, n]) => `<button class="${ph.tool === k ? "on" : ""}" data-ph-tool="${k}"><span>${i}</span><small>${n}</small></button>`).join("")}</div>
      <div class="ph-panel" id="ph-panel"></div>
      <div class="ph-acts"><button class="btn ghost sm" data-ph="open">Outra foto</button><button class="btn ghost sm" data-ph="reset">Voltar ao original</button></div>
      <div class="ph-save"><select id="ph-fmt" aria-label="Formato"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select><button class="btn" data-ph="save">Baixar</button><button class="btn ghost" data-ph="posta">Postar ou enviar</button><button class="btn ghost" data-ph="drive">Drive</button></div></div></div>`;
    panel(); preview(); bindCanvas(); botoes();
  }
  function panel() {
    const p = $("#ph-panel"); if (!p) return; const t = ph.tool;
    document.querySelectorAll("[data-ph-tool]").forEach(b => b.classList.toggle("on", b.dataset.phTool === t));
    const cr = $("#ph-crop"); if (cr) cr.hidden = t !== "cortar";
    if (t === "filtros") { const th = thumbs(); p.innerHTML = `<div class="ph-pre">${Object.keys(PRE).map(n => `<button data-ph-pre="${esc(n)}" class="${JSON.stringify(PRE[n]) === JSON.stringify(ph.adj) ? "on" : ""}"><img src="${th[n]}" alt=""><small>${esc(n)}</small></button>`).join("")}</div>` }
    else if (t === "ajustes") p.innerHTML = `<div class="ph-adj">${ADJ.map(([k, n, a, b]) => `<label><span>${n}<b id="ph-v-${k}">${ph.adj[k] || 0}</b></span><input type="range" min="${a}" max="${b}" value="${ph.adj[k] || 0}" data-ph-adj="${k}"></label>`).join("")}</div>`;
    else if (t === "cortar") p.innerHTML = `<p class="muted">Arraste o quadro e os cantos.</p><div class="pk-seg">${[[0, "Livre"], [1, "1:1"], [4 / 5, "4:5"], [3 / 4, "3:4"], [16 / 9, "16:9"], [9 / 16, "9:16 (story)"]].map(([v, n]) => `<button class="${ph.cropAsp === v ? "on" : ""}" data-ph-asp="${v}">${n}</button>`).join("")}</div>
      <div class="ph-row"><button class="btn ghost sm" data-ph="rotl">⟲ Girar</button><button class="btn ghost sm" data-ph="rotr">⟳ Girar</button><button class="btn ghost sm" data-ph="fx">⇋ Espelhar</button><button class="btn ghost sm" data-ph="fy">⇵ Virar</button></div>
      <div class="ph-row"><button class="btn sm" data-ph="cropok">✔ Aplicar corte</button><button class="btn ghost sm" data-ph="cropreset">Sem corte</button></div>`;
    else if (t === "texto") {
      const L = ph.layers[ph.sel]; const isT = L && L.type === "text";
      p.innerHTML = `<button class="btn sm" data-ph="addtext">➕ Adicionar texto</button>${isT ? `<label class="ph-ta"><textarea id="ph-txt" rows="2">${esc(L.text)}</textarea></label>
        <div class="ph-row">${FONTS.map(([f, n]) => `<button class="pk-chip${L.font === f ? " on" : ""}" data-ph-font="${esc(f)}" style="font-family:${esc(f)}">${n}</button>`).join("")}</div>
        <label class="ph-sl">Tamanho <input type="range" min="2" max="30" value="${Math.round(L.size * 100)}" data-ph-ls="size"></label><label class="ph-sl">Girar <input type="range" min="-45" max="45" value="${L.rot || 0}" data-ph-ls="rot"></label>
        <div class="ph-row"><label class="ph-col">Cor <input type="color" value="${L.color}" data-ph-lc="color"></label><label class="ph-col">Contorno <input type="color" value="${L.stroke || "#000000"}" data-ph-lc="stroke"></label><label class="ph-col">Fundo <input type="color" value="${L.bg || "#000000"}" data-ph-lc="bg"></label></div>
        <div class="ph-row"><button class="pk-chip${L.bold ? " on" : ""}" data-ph="bold">Negrito</button><button class="pk-chip${L.stroke ? " on" : ""}" data-ph="nostroke">Contorno</button><button class="pk-chip${L.bg ? " on" : ""}" data-ph="nobg">Fundo</button><button class="pk-chip" data-ph="dellayer">🗑️ Apagar</button></div>` : `<p class="muted">Toque num texto da foto para editar, ou adicione um novo. Arraste para mover; com dois dedos, aumente e gire.</p>`}`;
    }
    else if (t === "figurinhas") { const L = ph.layers[ph.sel]; p.innerHTML = `<div class="ph-stk">${STK.map(s => `<button data-ph-stk="${s}">${s}</button>`).join("")}</div>${L && L.type === "emoji" ? `<label class="ph-sl">Tamanho <input type="range" min="4" max="60" value="${Math.round(L.size * 100)}" data-ph-ls="size"></label><label class="ph-sl">Girar <input type="range" min="-180" max="180" value="${L.rot || 0}" data-ph-ls="rot"></label><button class="pk-chip" data-ph="dellayer">🗑️ Apagar figurinha</button>` : `<p class="muted">Toque numa figurinha para colocar. Arraste para mover.</p>`}` }
    else if (t === "fotos") {
      const L = ph.layers[ph.sel], isI = L && L.type === "img";
      p.innerHTML = `<button class="btn sm" data-ph="addimg">➕ Adicionar foto por cima</button>${isI ? `<label class="ph-sl">Tamanho <input type="range" min="5" max="150" value="${Math.round(L.size * 100)}" data-ph-ls="size"></label><label class="ph-sl">Girar <input type="range" min="-180" max="180" value="${L.rot || 0}" data-ph-ls="rot"></label><label class="ph-sl">Transparência <input type="range" min="10" max="100" value="${Math.round((L.op == null ? 1 : L.op) * 100)}" data-ph-ls="op"></label>
        <div class="ph-row"><button class="pk-chip" data-ph="lflip">⇋ Espelhar</button><button class="pk-chip" data-ph="lup">⬆ Para frente</button><button class="pk-chip" data-ph="ldown">⬇ Para trás</button><button class="pk-chip" data-ph="lcut">🪄 Tirar fundo desta foto</button><button class="pk-chip" data-ph="dellayer">🗑️ Apagar</button></div>` : `<p class="muted">Coloque outra foto em cima da principal (montagem, adesivo, logo). Depois arraste para mover e toque nela para editar.</p>`}`;
    }
    else if (t === "fundo") {
      const L = ph.layers[ph.sel], isI = L && L.type === "img";
      p.innerHTML = `<p class="muted">Tira o fundo ${isI ? "da <b>foto por cima selecionada</b>" : "da <b>foto principal</b>"} e deixa transparente. Salve em PNG para manter sem fundo.</p>
        <button class="btn" data-ph="cutai">✨ Tirar fundo automático (IA)</button><small class="muted">Na primeira vez baixa o modelo de IA (~40 MB). Funciona melhor com pessoas, bichos e objetos.</small>
        <div class="ph-cut2"><b>Fundo liso (uma cor só)?</b><label class="ph-sl">Tolerância <input type="range" min="5" max="80" value="${ph.tol}" data-ph-tol></label><button class="btn ghost sm" data-ph="cutcolor">🪄 Tirar fundo pela cor</button></div>
        <div id="ph-cutp" class="vd-prog"></div>`;
    }
    else if (t === "desenhar") p.innerHTML = `<p class="muted">Desenhe com o dedo ou o mouse na foto.</p><div class="ph-row">${["#ff3b3b", "#ffffff", "#000000", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"].map(c => `<button class="qc-sw${ph.brush.c === c ? " on" : ""}" style="--c:${c}" data-ph-bc="${c}"></button>`).join("")}<label class="ph-col"><input type="color" value="${ph.brush.c}" data-ph-bcc></label></div><label class="ph-sl">Pincel <input type="range" min="2" max="60" value="${ph.brush.s}" data-ph-bs></label><div class="ph-row"><button class="pk-chip${ph.brush.er ? " on" : ""}" data-ph="eraser">🧽 Borracha</button><button class="pk-chip" data-ph="clrdraw">🗑️ Limpar desenho</button></div>`;
    preview();
  }
  function thumbs() {   // miniaturas dos filtros
    const out = {}, c = document.createElement("canvas"), keep = { adj: ph.adj, layers: ph.layers, draw: ph.draw }, [OW] = outSize(), s = 90 / OW;
    ph.layers = []; ph.draw = null;
    for (const n of Object.keys(PRE)) { ph.adj = { ...PRE[n] }; compose(c, s, false); out[n] = c.toDataURL("image/jpeg", .7) }
    Object.assign(ph, keep); return out;
  }
  /* ---- arrastar camadas / desenhar ---- */
  function bindCanvas() {
    const cv = $("#ph-cv"); if (!cv) return; let drag = null, last = null, pin = null; const dedos = new Map();
    const par = () => { const [a, b] = [...dedos.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } };
    cv.addEventListener("pointerdown", e => {
      const p = pos(e); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (dedos.size === 2 && ph.layers[ph.sel] && ph.tool !== "desenhar") { const L = ph.layers[ph.sel]; drag = null; snap("pin"); pin = { ...par(), s: L.size, r: L.rot || 0, lx: L.x, ly: L.y }; cv.setPointerCapture(e.pointerId); e.preventDefault(); return }
      if (dedos.size > 1) return;
      if (ph.tool === "desenhar") { snap(); const [OW, OH] = outSize(), k = Math.min(1, 1600 / Math.max(OW, OH)), v = ph.draw; ph.draw = document.createElement("canvas"); ph.draw.width = v ? v.width : Math.round(OW * k); ph.draw.height = v ? v.height : Math.round(OH * k); if (v) ph.draw.getContext("2d").drawImage(v, 0, 0); last = p; cv.setPointerCapture(e.pointerId); line(p, p); return }
      if (ph.tool !== "texto" && ph.tool !== "figurinhas" && ph.tool !== "fotos" && ph.tool !== "fundo") return;
      const x = cv.getContext("2d"), W = cv.width, H = cv.height; let hit = -1;
      for (let i = ph.layers.length - 1; i >= 0; i--) { const L = ph.layers[i], b = bbox(x, L, W, H); if (Math.abs(p.x * W - L.x * W) < b.w / 2 && Math.abs(p.y * H - L.y * H) < b.h / 2) { hit = i; break } }
      if (hit < 0) { if (ph.sel !== -1) { ph.sel = -1; panel() } return }
      snap(); ph.sel = hit; const L = ph.layers[hit]; if (ph.tool !== "fundo") ph.tool = L.type === "emoji" ? "figurinhas" : L.type === "img" ? "fotos" : "texto"; panel(); drag = { dx: p.x - L.x, dy: p.y - L.y }; cv.setPointerCapture(e.pointerId); e.preventDefault();
    });
    cv.addEventListener("pointermove", e => {
      const p = pos(e); if (dedos.has(e.pointerId)) dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pin && dedos.size === 2) { const L = ph.layers[ph.sel], q = par(), r = cv.getBoundingClientRect(); if (!L) return; L.size = Math.max(.02, Math.min(2, pin.s * q.d / pin.d)); let g = pin.r + q.a - pin.a; g = ((g + 180) % 360 + 360) % 360 - 180; L.rot = Math.abs(g) < 4 ? 0 : Math.round(g); L.x = Math.max(0, Math.min(1, pin.lx + (q.x - pin.x) / r.width)); L.y = Math.max(0, Math.min(1, pin.ly + (q.y - pin.y) / r.height)); return preview() }
      if (last && ph.tool === "desenhar") { line(last, p); last = p; return }
      if (drag && ph.sel >= 0) { const L = ph.layers[ph.sel]; L.x = Math.max(0, Math.min(1, p.x - drag.dx)); L.y = Math.max(0, Math.min(1, p.y - drag.dy)); preview() }
    });
    const up = e => { dedos.delete(e.pointerId); if (pin && dedos.size < 2) { pin = null; panel() } drag = null; last = null }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  }
  function line(a, b) {
    const d = ph.draw, x = d.getContext("2d"); x.globalCompositeOperation = ph.brush.er ? "destination-out" : "source-over";
    x.strokeStyle = ph.brush.c; x.lineWidth = ph.brush.s * d.width / 1000; x.lineCap = x.lineJoin = "round";
    x.beginPath(); x.moveTo(a.x * d.width, a.y * d.height); x.lineTo(b.x * d.width + .01, b.y * d.height); x.stroke(); preview();
  }
  /* ---- foto por cima e tirar fundo ---- */
  async function toImg(src) {
    const url = src instanceof Blob ? URL.createObjectURL(src) : src, im = new Image(); im.src = url;
    try { await im.decode() } catch (e) { toast("Não consegui abrir essa imagem."); return null }
    const k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)); if (k >= 1) return im;
    const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    return c;
  }
  const srcOf = im => { const c = document.createElement("canvas"); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; c.getContext("2d").drawImage(im, 0, 0); return c };
  /* tira o fundo pela cor: enche a partir das bordas tudo que for parecido com a cor da borda */
  function cutColor(im, tol) {
    const c = srcOf(im), W = c.width, H = c.height, x = c.getContext("2d"), d = x.getImageData(0, 0, W, H), p = d.data, seen = new Uint8Array(W * H), st = [];
    const t2 = (tol * 4.4) ** 2, near = (i, r, g, b) => { const dr = p[i] - r, dg = p[i + 1] - g, db = p[i + 2] - b; return dr * dr + dg * dg + db * db <= t2 };
    const seed = (px, py) => { const k = py * W + px; if (!seen[k]) { seen[k] = 1; const i = k * 4; st.push([k, p[i], p[i + 1], p[i + 2]]) } };
    for (let i = 0; i < W; i++) { seed(i, 0); seed(i, H - 1) } for (let j = 0; j < H; j++) { seed(0, j); seed(W - 1, j) }
    while (st.length) {
      const [k, r, g, b] = st.pop(), i = k * 4; if (!near(i, r, g, b)) continue; p[i + 3] = 0;
      const xx = k % W, yy = (k / W) | 0;
      for (const [nx, ny] of [[xx + 1, yy], [xx - 1, yy], [xx, yy + 1], [xx, yy - 1]]) { if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const nk = ny * W + nx; if (!seen[nk]) { seen[nk] = 1; st.push([nk, r, g, b]) } }
    }
    for (let k = 0; k < W * H; k++) { if (p[k * 4 + 3] === 0) continue; const xx = k % W, yy = (k / W) | 0; let n = 0; if (xx > 0 && p[(k - 1) * 4 + 3] === 0) n++; if (xx < W - 1 && p[(k + 1) * 4 + 3] === 0) n++; if (yy > 0 && p[(k - W) * 4 + 3] === 0) n++; if (yy < H - 1 && p[(k + W) * 4 + 3] === 0) n++; if (n) p[k * 4 + 3] = n >= 3 ? 60 : n === 2 ? 130 : 190 }   // borda suave
    x.putImageData(d, 0, 0); return c;
  }
  async function cutAI(im, prog) {
    const mod = await import("https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm");
    const blob = await new Promise(r => srcOf(im).toBlob(r, "image/png"));
    const out = await mod.removeBackground(blob, { model: "isnet_quint8", output: { format: "image/png" }, progress: (k, cur, tot) => { if (tot) prog(Math.round(cur / tot * 100), /fetch/.test(k) ? "Baixando a IA" : "Recortando") } });
    return toImg(out);
  }
  async function cutBg(ai) {
    const L = ph.layers[ph.sel], onLayer = L && L.type === "img", im = onLayer ? ph.imgs[L.ref] : ph.img, pg = $("#ph-cutp");
    const prog = (v, t) => { const e = $("#ph-cutp"); if (e) e.innerHTML = `<div class="dv-ub"><i style="width:${v}%"></i></div><small>${t}… ${v}%</small>` };
    if (ph.busy) return; ph.busy = true; if (pg) pg.innerHTML = `<small>Trabalhando…</small>`;
    try {
      const res = ai ? await cutAI(im, prog) : cutColor(im, ph.tol); if (!res) throw new Error("x");
      snap(); const id = "c" + (++ph.nid); ph.imgs[id] = res;
      if (onLayer) L.ref = id; else { ph.base = id; ph.img = res; ph._or = null; ph.draw = null }
      const f = $("#ph-fmt"); if (f) f.value = "image/png";
      const e = $("#ph-cutp"); if (e) e.innerHTML = `<small>✅ Fundo removido. Não gostou? Toque em “Desfazer”.</small>`; preview();
    } catch (er) { console.error(er); const e = $("#ph-cutp"); if (e) e.innerHTML = `<small>${ai ? "Não consegui usar a IA agora (internet ou aparelho sem suporte). Se o fundo for liso, use “Tirar fundo pela cor”." : "Não deu para recortar essa imagem."}</small>` }
    finally { ph.busy = false }
  }
  /* ---- cortar ---- */
  function cropUi() {
    const box = $("#ph-crop"), cv = $("#ph-cv"); if (!box || !cv || ph.tool !== "cortar") return;
    // durante o corte mostramos a foto inteira (sem corte) e o quadro por cima
    if (!ph._cropOpen) { ph._cropOpen = true; ph._cropPrev = ph.crop; ph.crop = null; ph.cr = ph._cropPrev ? { ...ph._cropPrev } : { x: .08, y: .08, w: .84, h: .84 }; preview(); return }
    const r = cv.getBoundingClientRect(), pr = cv.parentElement.getBoundingClientRect();
    box.style.left = (r.left - pr.left + ph.cr.x * r.width) + "px"; box.style.top = (r.top - pr.top + ph.cr.y * r.height) + "px"; box.style.width = ph.cr.w * r.width + "px"; box.style.height = ph.cr.h * r.height + "px";
  }
  function cropAsp(a) {
    ph.cropAsp = a; if (!a || !ph.cr) return; const [W, H] = orientedSize(), cv = ph.cr;
    let w = cv.w, h = w * W / H / a; if (h > 1) { h = 1; w = h * H * a / W } if (w > 1) { w = 1; h = w * W / H / a }
    ph.cr = { x: Math.max(0, Math.min(1 - w, cv.x + (cv.w - w) / 2)), y: Math.max(0, Math.min(1 - h, cv.y + (cv.h - h) / 2)), w, h }; cropUi();
  }
  function bindCrop() {
    let st = null;
    document.addEventListener("pointerdown", e => {
      const b = e.target.closest && e.target.closest("#ph-crop"); if (!b || ph.tool !== "cortar") return;
      const cv = $("#ph-cv").getBoundingClientRect(); st = { h: e.target.dataset.h || "move", x: e.clientX, y: e.clientY, c: { ...ph.cr }, W: cv.width, H: cv.height }; b.setPointerCapture(e.pointerId); e.preventDefault();
    });
    document.addEventListener("pointermove", e => {
      if (!st) return; const dx = (e.clientX - st.x) / st.W, dy = (e.clientY - st.y) / st.H, c = { ...st.c }, m = .05;
      if (st.h === "move") { c.x = Math.max(0, Math.min(1 - c.w, c.x + dx)); c.y = Math.max(0, Math.min(1 - c.h, c.y + dy)) }
      else {
        let x0 = c.x, y0 = c.y, x1 = c.x + c.w, y1 = c.y + c.h;
        if (st.h.includes("l")) x0 = Math.max(0, Math.min(x1 - m, x0 + dx)); else x1 = Math.min(1, Math.max(x0 + m, x1 + dx));
        if (st.h.includes("t")) y0 = Math.max(0, Math.min(y1 - m, y0 + dy)); else y1 = Math.min(1, Math.max(y0 + m, y1 + dy));
        c.x = x0; c.y = y0; c.w = x1 - x0; c.h = y1 - y0;
        if (ph.cropAsp) { const [W, H] = orientedSize(), h = c.w * W / H / ph.cropAsp; if (c.y + h <= 1) { if (st.h.includes("t")) c.y = y1 - h; c.h = h } }
      }
      ph.cr = c; cropUi();
    });
    document.addEventListener("pointerup", () => { st = null });
  }
  function closeCrop(apply) { if (!ph._cropOpen) return; ph._cropOpen = false; if (apply) { snap(); ph.crop = { ...ph.cr }; if (ph.draw) ph.draw = null } else ph.crop = ph._cropPrev }
  async function exportPhoto(como) {
    closeCrop(false); const c = document.createElement("canvas"), fmt = ($("#ph-fmt") || {}).value || "image/jpeg"; ph.sel = -1; compose(c, 1, false);
    if (fmt === "image/jpeg") { const x = c.getContext("2d"); x.globalCompositeOperation = "destination-over"; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height) }
    let b = await new Promise(r => c.toBlob(r, fmt, .92)); const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[b.type] || "png", name = `${pkSafeName(ph.name)}-editada.${ext}`;
    if (como === "drive") pkSaveDrive(b, name, "Fotos editadas"); else if (como === "posta") PKU.saida(b, name, "Foto pronta"); else pkDownload(b, name); preview();
  }
  /* =================== COLAGEM =================== */
  const GR = { 2: [["Lado a lado", [[0, 0, .5, 1], [.5, 0, .5, 1]]], ["Uma em cima da outra", [[0, 0, 1, .5], [0, .5, 1, .5]]], ["Grande e pequena", [[0, 0, .66, 1], [.66, 0, .34, 1]]]], 3: [["Grande em cima", [[0, 0, 1, .6], [0, .6, .5, .4], [.5, .6, .5, .4]]], ["Grande ao lado", [[0, 0, .6, 1], [.6, 0, .4, .5], [.6, .5, .4, .5]]], ["Faixas", [[0, 0, 1, 1 / 3], [0, 1 / 3, 1, 1 / 3], [0, 2 / 3, 1, 1 / 3]]]], 4: [["Quadrados", [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]]], ["Grande em cima", [[0, 0, 1, .64], [0, .64, 1 / 3, .36], [1 / 3, .64, 1 / 3, .36], [2 / 3, .64, 1 / 3, .36]]], ["Mosaico", [[0, 0, .6, .4], [.6, 0, .4, .6], [0, .4, .4, .6], [.4, .6, .6, .4]]]], 5: [["Duas e três", [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, 1 / 3, .5], [1 / 3, .5, 1 / 3, .5], [2 / 3, .5, 1 / 3, .5]]], ["Centro", [[0, 0, .3, .5], [0, .5, .3, .5], [.3, 0, .4, 1], [.7, 0, .3, .5], [.7, .5, .3, .5]]]], 6: [["Três por linha", [0, 1, 2, 3, 4, 5].map(i => [i % 3 / 3, i < 3 ? 0 : .5, 1 / 3, .5])], ["Duas por linha", [0, 1, 2, 3, 4, 5].map(i => [i % 2 / 2, Math.floor(i / 2) / 3, .5, 1 / 3])]] };
  const co = { f: [], g: 0, asp: 1, gap: 12, r: 14, bg: "#ffffff", sel: -1 };
  async function coAdd(fs) { for (const f of fs) { if (co.f.length >= 6) { toast("São até 6 fotos por colagem."); break } const im = await toImg(f); if (im) co.f.push({ im, x: 0, y: 0, z: 1 }) } co.g = 0; colaUi() }
  function coDraw(c, W) {
    const H = Math.round(W / co.asp), x = c.getContext("2d"), k = W / 1000, g = co.gap * k; c.width = W; c.height = H; x.fillStyle = co.bg; x.fillRect(0, 0, W, H); const L = GR[co.f.length][co.g][1];
    L.forEach(([a, b, w, h], i) => { const f = co.f[i], X = g / 2 + a * (W - g) + g / 2, Y = g / 2 + b * (H - g) + g / 2, w2 = w * (W - g) - g, h2 = h * (H - g) - g, iw = f.im.naturalWidth || f.im.width, ih = f.im.naturalHeight || f.im.height, q = Math.max(w2 / iw, h2 / ih) * f.z, dw = iw * q, dh = ih * q, mx = (dw - w2) / 2, my = (dh - h2) / 2; f.x = Math.max(-1, Math.min(1, f.x)); f.y = Math.max(-1, Math.min(1, f.y)); f.box = [X / W, Y / H, w2 / W, h2 / H, mx / W, my / H];
      x.save(); x.beginPath(); x.roundRect ? x.roundRect(X, Y, w2, h2, Math.min(co.r * k, w2 / 2, h2 / 2)) : x.rect(X, Y, w2, h2); x.clip(); x.imageSmoothingQuality = "high"; x.drawImage(f.im, X - mx + f.x * mx, Y - my + f.y * my, dw, dh); x.restore(); if (co.sel === i && c.id) { x.strokeStyle = "#3b82f6"; x.lineWidth = 5 * k; x.strokeRect(X, Y, w2, h2) } });
  }
  function colaUi() {
    const r = $("#ed-body"); if (!r) return; const n = co.f.length;
    if (n < 2) { r.innerHTML = `<div class="cv-drop big" data-co="add" role="button" tabindex="0"><span>🖼️</span><b>${n ? "Escolha mais uma foto" : "Escolha de 2 a 6 fotos"}</b></div>`; return } if (co.g >= GR[n].length) co.g = 0;
    r.innerHTML = `<div class="ph"><div class="ph-stage"><div class="ph-cvw"><canvas id="co-cv"></canvas></div><p class="muted cv-dica">Arraste uma foto para ajustar o enquadramento.</p></div><div class="ph-side">
      <div class="co-gr">${GR[n].map(([nm, L], i) => `<button class="${co.g === i ? "on" : ""}" data-co-g="${i}" aria-label="${nm}" title="${nm}">${L.map(b => `<i style="left:${b[0] * 100}%;top:${b[1] * 100}%;width:${b[2] * 100}%;height:${b[3] * 100}%"></i>`).join("")}</button>`).join("")}</div>
      <div class="pk-seg">${[[1, "1:1"], [4 / 5, "4:5"], [9 / 16, "Story"], [16 / 9, "16:9"]].map(([v, t]) => `<button class="${co.asp === v ? "on" : ""}" data-co-a="${v}">${t}</button>`).join("")}</div>
      <label class="ph-sl">Espaço <input type="range" min="0" max="50" value="${co.gap}" data-co-r="gap"></label><label class="ph-sl">Cantos <input type="range" min="0" max="80" value="${co.r}" data-co-r="r"></label><label class="ph-col">Fundo <input type="color" value="${co.bg}" data-co-r="bg"></label>
      ${co.sel >= 0 && co.f[co.sel] ? `<div class="co-s"><label class="ph-sl">Aproximar a foto <input type="range" min="100" max="300" value="${co.f[co.sel].z * 100}" data-co-r="z"></label><div class="ph-row"><button class="pk-chip" data-co="troca">Trocar foto</button><button class="pk-chip" data-co="tira">Tirar foto</button></div></div>` : ""}
      <div class="ph-acts">${n < 6 ? `<button class="btn ghost sm" data-co="add">Mais fotos</button>` : ""}<button class="btn ghost sm" data-co="edita">Continuar editando</button><button class="btn ghost sm" data-co="zera">Começar de novo</button></div><div class="ph-save"><button class="btn" data-co="fim">Postar, enviar ou baixar</button></div></div></div>`; coPinta(); coLiga();
  }
  const coPinta = () => { const c = $("#co-cv"); if (c) coDraw(c, 1000) };
  function coLiga() {
    const c = $("#co-cv"); let d = null; const P = e => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } };
    c.onpointerdown = e => { const p = P(e), i = co.f.findIndex(f => f.box && p.x >= f.box[0] && p.x <= f.box[0] + f.box[2] && p.y >= f.box[1] && p.y <= f.box[1] + f.box[3]); if (i < 0) return; const era = co.sel; co.sel = i; d = { p, x: co.f[i].x, y: co.f[i].y, era }; c.setPointerCapture(e.pointerId); e.preventDefault(); coPinta() };
    c.onpointermove = e => { if (!d) return; const p = P(e), f = co.f[co.sel]; if (f.box[4] > 0) f.x = d.x + (p.x - d.p.x) / f.box[4]; if (f.box[5] > 0) f.y = d.y + (p.y - d.p.y) / f.box[5]; coPinta() }; c.onpointerup = c.onpointercancel = () => { if (d && d.era !== co.sel) colaUi(); d = null };
  }
  const coBlob = () => { const c = document.createElement("canvas"); coDraw(c, 2000); return new Promise(r => c.toBlob(r, "image/jpeg", .93)) };
  /* =================== VÍDEO =================== */
  const VF = { "Original": "", "Vívido": "saturate(1.4) contrast(1.1)", "P&B": "grayscale(1) contrast(1.15)", "Sépia": "sepia(.85)", "Quente": "sepia(.25) saturate(1.3) hue-rotate(-10deg)", "Frio": "saturate(1.1) hue-rotate(15deg) brightness(1.03)", "Vintage": "sepia(.4) contrast(.9) brightness(1.05)", "Dramático": "contrast(1.4) saturate(.85) brightness(.95)", "Noite": "brightness(.8) contrast(1.2) hue-rotate(20deg)" };
  const vd = { file: null, url: "", dur: 0, a: 0, b: 0, speed: 1, mute: false, f: "Original", text: "", tpos: "bottom", rec: null, L: [], i: 0, mus: null, mv: 60, sv: 100 };
  /* vários vídeos em sequência: cada um com o próprio começo e fim */
  function loadVideo(file, mais) {
    if (mais) { guardaClipe(); vd.L.push({ file, url: URL.createObjectURL(file), a: 0, b: 0, dur: 0 }); return abreClipe(vd.L.length - 1) }
    vd.L.forEach(c => URL.revokeObjectURL(c.url)); Object.assign(vd, { L: [{ file, url: URL.createObjectURL(file), a: 0, b: 0, dur: 0 }], speed: 1, mute: false, f: "Original", text: "", mus: null, out: null }); abreClipe(0);
  }
  const guardaClipe = () => { const c = vd.L[vd.i]; if (c) Object.assign(c, { a: vd.a, b: vd.b, dur: vd.dur }) };
  function abreClipe(i) { vd.i = i; const c = vd.L[i]; Object.assign(vd, { file: c.file, url: c.url, a: c.a, b: c.b, dur: c.dur }); videoUi() }
  const medeDur = c => c.dur ? Promise.resolve() : new Promise(r => { const v = document.createElement("video"); v.preload = "metadata"; v.src = c.url; v.onloadedmetadata = () => { c.dur = v.duration || 0; if (!c.b) c.b = c.dur; r() }; v.onerror = r });
  const ts = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return `${m}:${r < 10 ? "0" : ""}${r.toFixed(1)}` };
  function videoUi() {
    const r = $("#ed-body"); if (!r) return;
    if (!vd.file) { r.innerHTML = `<div class="cv-drop big" data-vd="open"><span>🎞️</span><b>Escolha um vídeo</b><small>MP4, WEBM ou MOV · ou arraste para cá</small></div>`; drop(r.firstElementChild, f => /^video\//.test(f.type) && loadVideo(f)); return }
    r.innerHTML = `<div class="ph"><div class="ph-stage"><div class="vd-wrap"><video id="vd-v" src="${vd.url}" playsinline preload="metadata"></video><div class="vd-txt ${vd.tpos}" id="vd-txt"></div></div>
        ${vd.L.length > 1 ? `<div class="vd-cl">${vd.L.map((c, i) => `<button class="${i === vd.i ? "on" : ""}" data-vd-c="${i}">Vídeo ${i + 1}</button>`).join("")}</div>` : ""}<div class="vd-ctl"><button class="btn sm" data-vd="play" id="vd-play" aria-label="Tocar ou pausar">▶</button><span id="vd-t" class="muted">0:00</span></div>
        <div class="vd-trim"><div class="vd-bar" id="vd-bar"><i id="vd-sel"></i><b id="vd-head"></b></div><label>Início <input type="range" id="vd-a" min="0" max="1000" value="0"></label><label>Fim <input type="range" id="vd-b" min="0" max="1000" value="1000"></label><p class="muted" id="vd-len"></p></div></div>
      <div class="ph-side"><h4 class="pk-h4">Filtro</h4><div class="pk-seg wrap">${Object.keys(VF).map(n => `<button class="${vd.f === n ? "on" : ""}" data-vd-f="${esc(n)}">${esc(n)}</button>`).join("")}</div>
        <h4 class="pk-h4">Velocidade</h4><div class="pk-seg">${[.5, .75, 1, 1.5, 2].map(s => `<button class="${vd.speed === s ? "on" : ""}" data-vd-s="${s}">${String(s).replace(".", ",")}x</button>`).join("")}</div>
        <h4 class="pk-h4">Texto por cima</h4><label class="inp"><input id="vd-text" value="${esc(vd.text)}" placeholder="Escreva uma legenda (opcional)" maxlength="80"></label><div class="pk-seg">${[["top", "Em cima"], ["middle", "Meio"], ["bottom", "Embaixo"]].map(([k, n]) => `<button class="${vd.tpos === k ? "on" : ""}" data-vd-tp="${k}">${n}</button>`).join("")}</div>
        <h4 class="pk-h4">Som</h4><label class="ck vd-mute"><input type="checkbox" id="vd-mute"${vd.mute ? " checked" : ""}> Tirar o som do vídeo</label>${vd.mute ? "" : `<label class="ph-sl">Volume do vídeo <input type="range" min="0" max="150" value="${vd.sv}" data-vd-r="sv"></label>`}<div class="ph-row"><button class="btn ghost sm" data-vd="mus">${vd.mus ? "Trocar música" : "Pôr uma música"}</button>${vd.mus ? `<button class="btn ghost sm" data-vd="semmus">Tirar</button><small class="muted">${esc(vd.mus.n)}</small>` : ""}</div>${vd.mus ? `<label class="ph-sl">Volume da música <input type="range" min="5" max="150" value="${vd.mv}" data-vd-r="mv"></label><label class="ph-sl">Começar a música em <input type="range" min="0" max="${Math.max(1, Math.floor(vd.mus.buf.duration - 1))}" value="${vd.mus.ini}" data-vd-r="mi"><output id="vd-mi">${ts(vd.mus.ini)}</output></label>` : ""}
        <div class="ph-acts"><button class="btn ghost sm" data-vd="junta">Juntar outro vídeo</button>${vd.L.length > 1 ? `<button class="btn ghost sm" data-vd="tira">Tirar este</button>${vd.i ? `<button class="btn ghost sm" data-vd="antes">Pôr antes</button>` : ""}` : ""}<button class="btn ghost sm" data-vd="toPhoto">Editar este quadro como foto</button><button class="btn ghost sm" data-vd="open">Começar com outro</button></div>
        <div class="ph-save"><button class="btn" data-vd="export" id="vd-exp">Gerar vídeo</button></div><div id="vd-prog" class="vd-prog"></div>
        <p class="muted vd-note">Leva o mesmo tempo do vídeo final. Deixe esta tela aberta até terminar.</p></div></div>`;
    const v = $("#vd-v");
    v.addEventListener("loadedmetadata", () => { vd.dur = v.duration || 0; if (!vd.b) vd.b = vd.dur; trimUi(); look() });
    v.addEventListener("timeupdate", () => { if (v.currentTime >= vd.b - .03 && !v.paused && !vd.rec) { v.pause(); v.currentTime = vd.a } $("#vd-t") && ($("#vd-t").textContent = `${ts(v.currentTime)} / ${ts(vd.dur)}`); const h = $("#vd-head"); if (h && vd.dur) h.style.left = (v.currentTime / vd.dur * 100) + "%" });
    v.addEventListener("play", () => { const b = $("#vd-play"); if (b) b.textContent = "⏸" }); v.addEventListener("pause", () => { const b = $("#vd-play"); if (b) b.textContent = "▶" });
    look();
  }
  function trimUi() {
    const a = $("#vd-a"), b = $("#vd-b"); if (!a || !vd.dur) return; a.value = Math.round(vd.a / vd.dur * 1000); b.value = Math.round(vd.b / vd.dur * 1000);
    const s = $("#vd-sel"); s.style.left = (vd.a / vd.dur * 100) + "%"; s.style.width = ((vd.b - vd.a) / vd.dur * 100) + "%";
    $("#vd-len").textContent = `Trecho: ${ts(vd.a)} até ${ts(vd.b)} · ${((vd.b - vd.a) / vd.speed).toFixed(1).replace(".", ",")} s ${vd.L.length > 1 ? "neste vídeo" : "no vídeo final"}`;
  }
  function look() { const v = $("#vd-v"), t = $("#vd-txt"); if (!v) return; v.style.filter = VF[vd.f]; v.playbackRate = vd.speed; v.muted = vd.mute; if (t) { t.textContent = vd.text; t.className = "vd-txt " + vd.tpos; t.hidden = !vd.text } }
  /* filtros de cor pela placa de vídeo, para quando o canvas não tem filtro (iPhone): todos eles são contas de matriz */
  const mz = (a, b) => { const o = []; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) o.push(a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j]); o.push(a[i * 4] * b[3] + a[i * 4 + 1] * b[7] + a[i * 4 + 2] * b[11] + a[i * 4 + 3]) } return o };
  function matriz(css) {
    let M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; for (const [, n, v] of css.matchAll(/([a-z-]+)\(([^)]*)\)/g)) {
      const k = parseFloat(v); let m; if (n === "brightness") m = [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0]; else if (n === "contrast") { const o = (1 - k) / 2; m = [k, 0, 0, o, 0, k, 0, o, 0, 0, k, o] }
      else if (n === "saturate" || n === "grayscale") { const q = n === "saturate" ? k : 1 - k, a = .213 * (1 - q), b = .715 * (1 - q), c = .072 * (1 - q); m = [a + q, b, c, 0, a, b + q, c, 0, a, b, c + q, 0] }
      else if (n === "sepia") { const q = 1 - k; m = [.393 + .607 * q, .769 - .769 * q, .189 - .189 * q, 0, .349 - .349 * q, .686 + .314 * q, .168 - .168 * q, 0, .272 - .272 * q, .534 - .534 * q, .131 + .869 * q, 0] }
      else if (n === "hue-rotate") { const a = k * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); m = [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, 0, .213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, 0, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072, 0] }
      if (m) M = mz(m, M) } return M;
  }
  let gl0 = null;
  function corGL(v, W, H) {
    try {
      if (!gl0) { const c = document.createElement("canvas"), g = c.getContext("webgl", { preserveDrawingBuffer: true }); if (!g) return null; const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o }, p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, "attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}")); g.attachShader(p, sh(g.FRAGMENT_SHADER, "precision mediump float;varying vec2 u;uniform sampler2D t;uniform vec4 r,s,b;void main(){vec4 c=vec4(texture2D(t,u).rgb,1.);gl_FragColor=vec4(dot(r,c),dot(s,c),dot(b,c),1.);}")); g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); const l = g.getAttribLocation(p, "a"); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0); g.bindTexture(g.TEXTURE_2D, g.createTexture()); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(q => g.texParameteri(g.TEXTURE_2D, ...q)); gl0 = { c, g, u: ["r", "s", "b"].map(n => g.getUniformLocation(p, n)) } }
      const { c, g, u } = gl0; if (c.width !== W || c.height !== H) { c.width = W; c.height = H } g.viewport(0, 0, W, H); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v); const M = matriz(VF[vd.f]); u.forEach((l, i) => g.uniform4f(l, ...M.slice(i * 4, i * 4 + 4))); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return c;
    } catch (e) { return null }
  }
  function drawFrame(x, v, W, H) {
    const e = Math.min(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * e, h = v.videoHeight * e; if (w < W - 1 || h < H - 1) { x.fillStyle = "#000"; x.fillRect(0, 0, W, H) } let fonte = v; if (VF[vd.f] && !TEMF) fonte = corGL(v, Math.round(w), Math.round(h)) || v;
    x.save(); if (TEMF) x.filter = VF[vd.f] || "none"; x.drawImage(fonte, (W - w) / 2, (H - h) / 2, w, h); x.restore();
    if (vd.text) { let s = Math.round(W * .055); x.font = `800 ${s}px Inter, Arial, sans-serif`; const lg = x.measureText(vd.text).width; if (lg > W * .92) { s = Math.floor(s * W * .92 / lg); x.font = `800 ${s}px Inter, Arial, sans-serif` } x.textAlign = "center"; x.textBaseline = "middle"; const y = vd.tpos === "top" ? H * .1 : vd.tpos === "middle" ? H / 2 : H * .88; x.lineWidth = s * .16; x.strokeStyle = "rgba(0,0,0,.85)"; x.lineJoin = "round"; x.strokeText(vd.text, W / 2, y); x.fillStyle = "#fff"; x.fillText(vd.text, W / 2, y) }
  }
  function grab() { const v = $("#vd-v"); if (!v || !v.videoWidth) return null; const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; drawFrame(c.getContext("2d"), v, c.width, c.height); return c }
  async function exportVideo() {
    if (vd.rec) { vd.rec.stop(); return }
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { toast("Este navegador não consegue gerar vídeo. Tente no Chrome."); return }
    const types = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"], mime = types.find(t => MediaRecorder.isTypeSupported(t)) || "";
    guardaClipe(); vd.para = false; const btn = $("#vd-exp"), pg = $("#vd-prog"), pv = $("#vd-v"); if (pv) pv.pause(); vd.rec = { stop() { vd.para = true } }; if (btn) btn.textContent = "Parar"; const diz = (p, t) => { const e = $("#vd-prog"); if (e) e.innerHTML = `<div class="dv-ub"><i style="width:${Math.min(100, p * 100)}%"></i></div><small>${t}</small>` }; diz(0, "Preparando…");
    const fim = () => { vd.rec = null; const b = $("#vd-exp"); if (b) b.textContent = "Gerar vídeo" }; let ac = null, rec = null;
    try {
      await Promise.all(vd.L.map(medeDur)); const L = vd.L.filter(c => c.b - c.a > .05), tot = L.reduce((a, c) => a + (c.b - c.a), 0); if (!L.length) throw new Error("vazio");
      const v = document.createElement("video"); v.playsInline = true; v.crossOrigin = "anonymous"; v.muted = !!vd.mute; const abre = c => new Promise((ok, no) => { v.onloadeddata = () => { v.onseeked = () => { v.onseeked = null; ok() }; v.currentTime = Math.max(.001, c.a) }; v.onerror = no; v.src = c.url; v.load() });
      await abre(L[0]); const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), W = Math.round(v.videoWidth * k / 2) * 2, H = Math.round(v.videoHeight * k / 2) * 2, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); drawFrame(x, v, W, H);
      const stream = c.captureStream(30); let mus = null;
      if (!vd.mute || vd.mus) { ac = new (window.AudioContext || window.webkitAudioContext)(); try { await ac.resume() } catch (e) { } const dst = ac.createMediaStreamDestination(); if (!vd.mute) { const g = ac.createGain(); g.gain.value = vd.sv / 100; ac.createMediaElementSource(v).connect(g).connect(dst) } if (vd.mus) { const g = ac.createGain(), d = tot / vd.speed; g.gain.setValueAtTime(vd.mv / 100, ac.currentTime); g.gain.setValueAtTime(vd.mv / 100, ac.currentTime + Math.max(0, d - 1.2)); g.gain.linearRampToValueAtTime(0.0001, ac.currentTime + d + .4); mus = ac.createBufferSource(); mus.buffer = vd.mus.buf; mus.loop = true; mus.connect(g).connect(dst) } dst.stream.getAudioTracks().forEach(t => stream.addTrack(t)) }
      const chunks = []; rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5e6 } : undefined); rec.ondataavailable = e => e.data.size && chunks.push(e.data); const parou = new Promise(r => { rec.onstop = r }); let feito = 0, i = 0;
      for (const cl of L) {
        if (i) { rec.pause && rec.state === "recording" && rec.pause(); await abre(cl); drawFrame(x, v, W, H); rec.resume && rec.state === "paused" && rec.resume() } v.playbackRate = vd.speed; if (!i) { rec.start(250); if (mus) mus.start(0, vd.mus.ini) } i++; await v.play();
        await new Promise(r => { const q = () => { if (vd.para || !$("#vd-prog")) { v.pause(); vd.para = true; return r() } drawFrame(x, v, W, H); const p = Math.min(1, (feito + v.currentTime - cl.a) / tot); diz(p, `Gerando… ${Math.round(p * 100)}%`); if (v.currentTime >= cl.b - .02 || v.ended) { v.pause(); return r() } requestAnimationFrame(q) }; q() }); feito += cl.b - cl.a; if (vd.para) break;
      }
      const cancelou = vd.para; rec.stop(); await parou; if (mus) try { mus.stop() } catch (e) { } if (ac) ac.close().catch(() => { }); fim(); if (cancelou) { const e = $("#vd-prog"); if (e) e.innerHTML = `<small>Parado. Nada foi salvo.</small>`; return }
      const type = (mime || "video/webm").split(";")[0], blob = new Blob(chunks, { type }), name = `${pkSafeName((L[0].file.name || "video").replace(/\.[^.]+$/, ""))}-editado.${type === "video/mp4" ? "mp4" : "webm"}`; vd.out = [blob, name];
      const p2 = $("#vd-prog"); if (p2) p2.innerHTML = `<div class="cv-done"><b>✅ Vídeo pronto</b> <small class="muted">${pkSize(blob.size)}</small><div class="cg-menu-a"><button class="btn" data-vd-p="dl">Baixar</button><button class="btn ghost" data-vd-p="feed">Postar no feed</button><button class="btn ghost" data-vd-p="story">Postar nos stories</button><button class="btn ghost" data-vd-p="drive">Drive</button></div></div>`;
    } catch (e) { console.error(e); try { rec && rec.state !== "inactive" && rec.stop() } catch (x) { } if (ac) ac.close().catch(() => { }); fim(); const p = $("#vd-prog"); if (p) p.innerHTML = `<small>Não deu para gerar o vídeo neste navegador. Tente no Chrome.</small>` }
  }
  /* =================== tela =================== */
  function drop(el, fn) { if (!el) return; el.addEventListener("dragover", e => { e.preventDefault(); el.classList.add("on") }); el.addEventListener("dragleave", () => el.classList.remove("on")); el.addEventListener("drop", e => { e.preventDefault(); el.classList.remove("on"); const f = e.dataTransfer.files[0]; if (f) fn(f) }) }
  function render() {
    const el = $("#ed-root"); if (!el) return;
    el.innerHTML = `<div class="pk-seg big">${[["foto", "Foto"], ["cola", "Colagem"], ["video", "Vídeo"]].map(([k, n]) => `<button class="${ed.mode === k ? "on" : ""}" data-ed-mode="${k}">${n}</button>`).join("")}</div><div id="ed-body"></div>`;
    ed.mode === "foto" ? photoUi() : ed.mode === "cola" ? colaUi() : videoUi();
  }
  function mount(el, sub) { if (sub === "video") ed.mode = "video"; el.innerHTML = `<div id="ed-root" class="ed"></div>`; render() }
  bindCrop();
  document.addEventListener("click", async e => {
    if (!$("#ed-root")) return; let b;
    if ((b = e.target.closest("[data-ed-mode]"))) { if (vd.rec) { toast("Espere o vídeo terminar de gravar."); return } closeCrop(false); ed.mode = b.dataset.edMode; render(); return }
    if ((b = e.target.closest("[data-ph-tool]"))) { const t = b.dataset.phTool; if (ph.tool === "cortar" && t !== "cortar") closeCrop(false); ph.tool = t; if (t !== "texto" && t !== "figurinhas" && t !== "fotos" && t !== "fundo") ph.sel = -1; panel(); return }
    if ((b = e.target.closest("[data-ph-pre]"))) { snap("fil"); ph.adj = { ...PRE[b.dataset.phPre] }; panel(); return }
    if ((b = e.target.closest("[data-ph-asp]"))) { cropAsp(+b.dataset.phAsp); document.querySelectorAll("[data-ph-asp]").forEach(x => x.classList.toggle("on", x === b)); return }
    if ((b = e.target.closest("[data-ph-stk]"))) { snap(); ph.layers.push({ type: "emoji", ch: b.dataset.phStk, x: .5, y: .5, size: .18, rot: 0 }); ph.sel = ph.layers.length - 1; panel(); return }
    if ((b = e.target.closest("[data-ph-font]"))) { const L = ph.layers[ph.sel]; if (L) { snap(); L.font = b.dataset.phFont; panel() } return }
    if ((b = e.target.closest("[data-ph-bc]"))) { ph.brush.c = b.dataset.phBc; ph.brush.er = false; panel(); return }
    if ((b = e.target.closest("[data-ph]"))) {
      const a = b.dataset.ph, L = ph.layers[ph.sel];
      if (a === "open") { const [f] = await pkPick("image/*"); if (f) loadPhoto(f) }
      else if (a === "undo") undo(); else if (a === "redo") redo();
      else if (a === "addimg") { const [f] = await pkPick("image/*"); if (!f) return; const im = await toImg(f); if (!im) return; snap(); const id = "i" + (++ph.nid); ph.imgs[id] = im; ph.layers.push({ type: "img", ref: id, x: .5, y: .5, size: .45, rot: 0, op: 1 }); ph.sel = ph.layers.length - 1; ph.tool = "fotos"; panel() }
      else if (a === "lflip" && L) { snap(); L.flip = !L.flip; preview() }
      else if ((a === "lup" || a === "ldown") && L) { const i = ph.sel, j = a === "lup" ? i + 1 : i - 1; if (j < 0 || j >= ph.layers.length) return; snap(); [ph.layers[i], ph.layers[j]] = [ph.layers[j], ph.layers[i]]; ph.sel = j; preview() }
      else if (a === "lcut" && L) { ph.tool = "fundo"; panel() }
      else if (a === "cutai" || a === "cutcolor") cutBg(a === "cutai");
      else if (a === "reset") { snap(); closeCrop(false); Object.assign(ph, { base: "b0", img: ph.imgs.b0, rot: 0, fx: false, fy: false, crop: null, adj: {}, layers: [], sel: -1, draw: null, _or: null }); panel() }
      else if (a === "rotl" || a === "rotr" || a === "fx" || a === "fy") { snap(); closeCrop(false); if (a === "rotl") ph.rot = (ph.rot + 270) % 360; else if (a === "rotr") ph.rot = (ph.rot + 90) % 360; else ph[a] = !ph[a]; ph._or = null; ph.crop = null; ph.draw = null; panel() }
      else if (a === "cropok") { closeCrop(true); ph.tool = "filtros"; panel() }
      else if (a === "cropreset") { ph.cr = { x: 0, y: 0, w: 1, h: 1 }; ph._cropPrev = null; cropUi() }
      else if (a === "addtext") { snap(); ph.layers.push({ type: "text", text: "Seu texto", x: .5, y: .5, size: .08, rot: 0, color: "#ffffff", stroke: "#000000", bg: "", font: FONTS[1][0], bold: true }); ph.sel = ph.layers.length - 1; panel(); setTimeout(() => { const t = $("#ph-txt"); if (t) { t.focus(); t.select() } }, 30) }
      else if (a === "bold" && L) { snap(); L.bold = !L.bold; panel() }
      else if (a === "nostroke" && L) { snap(); L.stroke = L.stroke ? "" : "#000000"; panel() }
      else if (a === "nobg" && L) { snap(); L.bg = L.bg ? "" : "rgba(0,0,0,.55)"; panel() }
      else if (a === "dellayer" && L) { snap(); ph.layers.splice(ph.sel, 1); ph.sel = -1; panel() }
      else if (a === "eraser") { ph.brush.er = !ph.brush.er; panel() }
      else if (a === "clrdraw") { snap(); ph.draw = null; preview() }
      else if (a === "save" || a === "drive" || a === "posta") exportPhoto(a);
      return;
    }
    if ((b = e.target.closest("[data-vd-f]"))) { vd.f = b.dataset.vdF; document.querySelectorAll("[data-vd-f]").forEach(x => x.classList.toggle("on", x === b)); look(); return }
    if ((b = e.target.closest("[data-vd-s]"))) { vd.speed = +b.dataset.vdS; document.querySelectorAll("[data-vd-s]").forEach(x => x.classList.toggle("on", x === b)); look(); trimUi(); return }
    if ((b = e.target.closest("[data-vd-tp]"))) { vd.tpos = b.dataset.vdTp; document.querySelectorAll("[data-vd-tp]").forEach(x => x.classList.toggle("on", x === b)); look(); return }
    if ((b = e.target.closest("[data-vd-p]")) && vd.out) {
      const [bl, n] = vd.out, a = b.dataset.vdP; if (a === "dl") return pkDownload(bl, n); if (a === "drive") return pkSaveDrive(bl, n, "Vídeos editados"); if (!user) return toast("Entre na sua conta para postar."); const f = new File([bl], n, { type: bl.type });
      if (a === "story") return stNovo([f]); hm.composeOpen = true; location.hash = "#inicio"; setTimeout(() => { hmArquivos([f]); const c = $("#hm-comp"); if (c) c.scrollIntoView({ block: "center" }) }, 700); return;
    }
    if ((b = e.target.closest("[data-vd-c]"))) { if (vd.rec) return; guardaClipe(); abreClipe(+b.dataset.vdC); return }
    if ((b = e.target.closest("[data-co-g]"))) { co.g = +b.dataset.coG; co.f.forEach(f => { f.x = f.y = 0 }); return colaUi() }
    if ((b = e.target.closest("[data-co-a]"))) { co.asp = +b.dataset.coA; return colaUi() }
    if ((b = e.target.closest("[data-co]"))) {
      const a = b.dataset.co; if (a === "add") return coAdd(await pkPick("image/*", true));
      if (a === "troca") { const [f] = await pkPick("image/*"), im = f && await toImg(f); if (im) { co.f[co.sel] = { im, x: 0, y: 0, z: 1 }; colaUi() } } else if (a === "tira") { const x = co.f.splice(co.sel, 1)[0], i = co.sel; co.sel = -1; co.g = 0; colaUi(); PKU.undo("Foto tirada.", () => { co.f.splice(i, 0, x); co.g = 0; if (ed.mode === "cola") colaUi() }) }
      else if (a === "zera") { const v = co.f; co.f = []; co.sel = -1; colaUi(); PKU.undo("Colagem apagada.", () => { co.f = v; if (ed.mode === "cola") colaUi() }) }
      else if (a === "edita") { const f = new File([await coBlob()], "colagem.jpg", { type: "image/jpeg" }); ed.mode = "foto"; render(); scrollTo(0, 0); loadPhoto(f) } else if (a === "fim") PKU.saida(await coBlob(), "colagem.jpg", "Colagem pronta"); return;
    }
    if ((b = e.target.closest("[data-vd]"))) {
      const a = b.dataset.vd, v = $("#vd-v");
      if (a === "export") return exportVideo();
      if (a === "open") { if (vd.rec) return; const [f] = await pkPick("video/*"); if (f) loadVideo(f) }
      else if (a === "play" && v) { if (v.paused) { if (v.currentTime < vd.a || v.currentTime >= vd.b - .05) v.currentTime = vd.a; v.play() } else v.pause() }
      else if (vd.rec) return toast("Espere o vídeo terminar.");
      else if (a === "junta") { const [f] = await pkPick("video/*"); if (f) loadVideo(f, true) }
      else if (a === "tira") { const c = vd.L.splice(vd.i, 1)[0]; URL.revokeObjectURL(c.url); abreClipe(Math.max(0, vd.i - 1)) } else if (a === "antes") { guardaClipe(); const i = vd.i;[vd.L[i - 1], vd.L[i]] = [vd.L[i], vd.L[i - 1]]; abreClipe(i - 1) }
      else if (a === "mus") { const [f] = await pkPick("audio/*,.mp3,.m4a,.wav,.ogg"); if (!f) return; const ac = new (window.AudioContext || window.webkitAudioContext)(); try { vd.mus = { n: f.name.slice(0, 40), buf: await ac.decodeAudioData(await pkRead(f)), ini: 0 }; guardaClipe(); videoUi(); toast("A música entra no vídeo final.") } catch (x) { toast("Não consegui abrir esse áudio.") } ac.close().catch(() => { }) }
      else if (a === "semmus") { vd.mus = null; guardaClipe(); videoUi() }
      else if (a === "toPhoto") { const c = grab(); if (!c) return; c.toBlob(bl => { const f = new File([bl], "quadro.png", { type: "image/png" }); ed.mode = "foto"; render(); scrollTo(0, 0); loadPhoto(f) }, "image/png") }
          }
  });
  document.addEventListener("input", e => {
    if (!$("#ed-root")) return; const t = e.target;
    if (t.dataset.coR) { const k = t.dataset.coR; if (k === "z") { if (co.f[co.sel]) co.f[co.sel].z = +t.value / 100 } else co[k] = k === "bg" ? t.value : +t.value; coPinta(); return }
    if (t.dataset.vdR) { const k = t.dataset.vdR; if (k === "mi") { vd.mus.ini = +t.value; $("#vd-mi").textContent = ts(+t.value) } else vd[k] = +t.value; return }
    if (t.dataset.phAdj) { snap("adj" + t.dataset.phAdj); ph.adj = { ...ph.adj, [t.dataset.phAdj]: +t.value }; const o = $("#ph-v-" + t.dataset.phAdj); if (o) o.textContent = t.value; preview() }
    else if (t.id === "ph-txt") { const L = ph.layers[ph.sel]; if (L) { snap("txt" + ph.sel); L.text = t.value; preview() } }
    else if (t.dataset.phLs) { const L = ph.layers[ph.sel], k = t.dataset.phLs; if (L) { snap(k + ph.sel); L[k] = k === "size" || k === "op" ? +t.value / 100 : +t.value; preview() } }
    else if (t.hasAttribute("data-ph-tol")) ph.tol = +t.value;
    else if (t.dataset.phLc) { const L = ph.layers[ph.sel]; if (L) { snap("cor" + ph.sel); L[t.dataset.phLc] = t.value; preview() } }
    else if (t.hasAttribute("data-ph-bcc")) { ph.brush.c = t.value; ph.brush.er = false }
    else if (t.hasAttribute("data-ph-bs")) ph.brush.s = +t.value;
    else if (t.id === "vd-a" || t.id === "vd-b") { const v = $("#vd-v"), val = +t.value / 1000 * vd.dur; if (t.id === "vd-a") vd.a = Math.min(val, vd.b - .3); else vd.b = Math.max(val, vd.a + .3); trimUi(); if (v) { v.pause(); v.currentTime = t.id === "vd-a" ? vd.a : vd.b } }
    else if (t.id === "vd-text") { vd.text = t.value; look() }
  });
  document.addEventListener("change", e => { if (e.target.id === "vd-mute") { vd.mute = e.target.checked; guardaClipe(); videoUi() } });
  /* segurar para comparar com a original */
  const antes = on => { const c = $("#ph-cv"); if (!c || !ph.img) return; if (!on) { if (ph._cmp) { ph._cmp = false; preview() } return } ph._cmp = true; const g = { adj: ph.adj, layers: ph.layers, draw: ph.draw, img: ph.img, _or: ph._or }; Object.assign(ph, { adj: {}, layers: [], draw: null, img: ph.imgs.b0, _or: null }); compose(c, ph.ps || 1, false); Object.assign(ph, g) };
  document.addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest("[data-ph-antes]")) { e.preventDefault(); antes(true) } }); ["pointerup", "pointercancel"].forEach(n => document.addEventListener(n, () => antes(false)));
  document.addEventListener("keydown", e => { if (e.target.matches && e.target.matches("[data-ph-antes]") && (e.key === " " || e.key === "Enter")) { e.preventDefault(); antes(true) } }); document.addEventListener("keyup", () => antes(false));
  addEventListener("resize", () => { if ($("#ph-cv")) preview() });
  PK.editor = { mount, stop() { if (vd.rec) try { vd.rec.stop() } catch (e) { } } };
})();
