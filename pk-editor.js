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
  const ph = { img: null, name: "foto", rot: 0, fx: false, fy: false, crop: null, adj: {}, layers: [], sel: -1, tool: "filtros", draw: null, brush: { c: "#ff3b3b", s: 12 }, cropAsp: 0, hist: [], imgs: {}, base: "", tol: 28, nid: 0 };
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
  /* desenha a foto final num canvas de tamanho W x H (escala s em relação ao tamanho de trabalho) */
  function compose(target, s, showSel) {
    const [OW, OH] = outSize(), W = Math.round(OW * s), H = Math.round(OH * s); target.width = W; target.height = H;
    const x = target.getContext("2d"), src = ph._or || (ph._or = oriented()), c = ph.crop || { x: 0, y: 0, w: 1, h: 1 };
    x.save(); if (ph.adj.blur && "filter" in x) x.filter = `blur(${ph.adj.blur * s * Math.max(OW, OH) / 1000}px)`;
    x.drawImage(src, c.x * src.width, c.y * src.height, c.w * src.width, c.h * src.height, 0, 0, W, H); x.restore();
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
  function snap() { ph.hist.push(JSON.stringify({ base: ph.base, rot: ph.rot, fx: ph.fx, fy: ph.fy, crop: ph.crop, adj: ph.adj, layers: ph.layers })); if (ph.hist.length > 30) ph.hist.shift() }
  function undo() { const s = ph.hist.pop(); if (!s) { toast("Nada para desfazer."); return } const o = JSON.parse(s); if (o.base && o.base !== ph.base && ph.imgs[o.base]) { ph.img = ph.imgs[o.base]; ph._or = null } const reor = o.rot !== ph.rot || o.fx !== ph.fx || o.fy !== ph.fy; Object.assign(ph, o); if (reor) { ph._or = null; ph.draw = null } ph.sel = -1; panel(); preview() }
  async function loadPhoto(file) {
    const url = URL.createObjectURL(file), im = new Image(); im.src = url;
    try { await im.decode() } catch (e) { toast("Não consegui abrir essa imagem (HEIC do iPhone? Tire print ou salve como JPG)."); return }
    ph.imgs = { b0: im }; Object.assign(ph, { base: "b0", img: im, name: (file.name || "foto").replace(/\.[^.]+$/, ""), rot: 0, fx: false, fy: false, crop: null, adj: {}, layers: [], sel: -1, draw: null, _or: null, hist: [], tool: "filtros" });
    photoUi();
  }
  function photoUi() {
    const r = $("#ed-body"); if (!r) return;
    if (!ph.img) { r.innerHTML = `<div class="cv-drop big" data-ph="open"><span>🖼️</span><b>Escolha uma foto</b><small>JPG, PNG ou WEBP · ou arraste para cá</small></div>`; drop(r.firstElementChild, f => /^image\//.test(f.type) && loadPhoto(f)); return }
    r.innerHTML = `<div class="ph"><div class="ph-stage"><div class="ph-cvw" id="ph-cvw"><canvas id="ph-cv"></canvas><div id="ph-crop" class="ph-crop" hidden><i data-h="tl"></i><i data-h="tr"></i><i data-h="bl"></i><i data-h="br"></i></div></div></div>
      <div class="ph-side"><div class="ph-tools">${[["filtros", "✨", "Filtros"], ["ajustes", "🎚️", "Ajustes"], ["cortar", "✂️", "Cortar"], ["texto", "🔤", "Texto"], ["figurinhas", "😀", "Figurinhas"], ["fotos", "🖼️", "Foto por cima"], ["fundo", "🪄", "Tirar fundo"], ["desenhar", "🖌️", "Desenhar"]].map(([k, i, n]) => `<button class="${ph.tool === k ? "on" : ""}" data-ph-tool="${k}"><span>${i}</span><small>${n}</small></button>`).join("")}</div>
      <div class="ph-panel" id="ph-panel"></div>
      <div class="ph-acts"><button class="btn ghost sm" data-ph="undo">↶ Desfazer</button><button class="btn ghost sm" data-ph="open">🖼️ Outra foto</button><button class="btn ghost sm" data-ph="reset">⟲ Original</button></div>
      <div class="ph-save"><select id="ph-fmt" aria-label="Formato"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select><button class="btn" data-ph="save">⬇️ Baixar</button><button class="btn ghost" data-ph="drive">☁️ Drive</button></div></div></div>`;
    panel(); preview(); bindCanvas();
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
        <div class="ph-row"><button class="pk-chip${L.bold ? " on" : ""}" data-ph="bold">Negrito</button><button class="pk-chip${L.stroke ? " on" : ""}" data-ph="nostroke">Contorno</button><button class="pk-chip${L.bg ? " on" : ""}" data-ph="nobg">Fundo</button><button class="pk-chip" data-ph="dellayer">🗑️ Apagar</button></div>` : `<p class="muted">Toque num texto da foto para editar, ou adicione um novo. Arraste para mover.</p>`}`;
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
    const cv = $("#ph-cv"); if (!cv) return; let drag = null, last = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } };
    cv.addEventListener("pointerdown", e => {
      const p = pos(e);
      if (ph.tool === "desenhar") { snap(); const [OW, OH] = outSize(); if (!ph.draw) { ph.draw = document.createElement("canvas"); ph.draw.width = OW; ph.draw.height = OH } last = p; cv.setPointerCapture(e.pointerId); line(p, p); return }
      if (ph.tool !== "texto" && ph.tool !== "figurinhas" && ph.tool !== "fotos" && ph.tool !== "fundo") return;
      const x = cv.getContext("2d"), W = cv.width, H = cv.height; let hit = -1;
      for (let i = ph.layers.length - 1; i >= 0; i--) { const L = ph.layers[i], b = bbox(x, L, W, H); if (Math.abs(p.x * W - L.x * W) < b.w / 2 && Math.abs(p.y * H - L.y * H) < b.h / 2) { hit = i; break } }
      if (hit < 0) { if (ph.sel !== -1) { ph.sel = -1; panel() } return }
      snap(); ph.sel = hit; const L = ph.layers[hit]; if (ph.tool !== "fundo") ph.tool = L.type === "emoji" ? "figurinhas" : L.type === "img" ? "fotos" : "texto"; panel(); drag = { dx: p.x - L.x, dy: p.y - L.y }; cv.setPointerCapture(e.pointerId); e.preventDefault();
    });
    cv.addEventListener("pointermove", e => {
      const p = pos(e);
      if (last && ph.tool === "desenhar") { line(last, p); last = p; return }
      if (drag && ph.sel >= 0) { const L = ph.layers[ph.sel]; L.x = Math.max(0, Math.min(1, p.x - drag.dx)); L.y = Math.max(0, Math.min(1, p.y - drag.dy)); preview() }
    });
    const up = () => { drag = null; last = null }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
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
  async function exportPhoto(drive) {
    closeCrop(false); const c = document.createElement("canvas"), fmt = ($("#ph-fmt") || {}).value || "image/jpeg"; ph.sel = -1; compose(c, 1, false);
    const b = await new Promise(r => c.toBlob(r, fmt, .92)), name = `${pkSafeName(ph.name)}-editada.${{ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[fmt]}`;
    if (drive) pkSaveDrive(b, name, "Fotos editadas"); else pkDownload(b, name); preview();
  }
  /* =================== VÍDEO =================== */
  const VF = { "Original": "", "Vívido": "saturate(1.4) contrast(1.1)", "P&B": "grayscale(1) contrast(1.15)", "Sépia": "sepia(.85)", "Quente": "sepia(.25) saturate(1.3) hue-rotate(-10deg)", "Frio": "saturate(1.1) hue-rotate(15deg) brightness(1.03)", "Vintage": "sepia(.4) contrast(.9) brightness(1.05)", "Dramático": "contrast(1.4) saturate(.85) brightness(.95)", "Noite": "brightness(.8) contrast(1.2) hue-rotate(20deg)" };
  const vd = { file: null, url: "", dur: 0, a: 0, b: 0, speed: 1, mute: false, f: "Original", text: "", tpos: "bottom", rec: null };
  function loadVideo(file) {
    if (vd.url) URL.revokeObjectURL(vd.url);
    Object.assign(vd, { file, url: URL.createObjectURL(file), a: 0, b: 0, dur: 0, speed: 1, mute: false, f: "Original", text: "" }); videoUi();
  }
  const ts = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return `${m}:${r < 10 ? "0" : ""}${r.toFixed(1)}` };
  function videoUi() {
    const r = $("#ed-body"); if (!r) return;
    if (!vd.file) { r.innerHTML = `<div class="cv-drop big" data-vd="open"><span>🎞️</span><b>Escolha um vídeo</b><small>MP4, WEBM ou MOV · ou arraste para cá</small></div>`; drop(r.firstElementChild, f => /^video\//.test(f.type) && loadVideo(f)); return }
    r.innerHTML = `<div class="ph"><div class="ph-stage"><div class="vd-wrap"><video id="vd-v" src="${vd.url}" playsinline preload="metadata"></video><div class="vd-txt ${vd.tpos}" id="vd-txt"></div></div>
        <div class="vd-ctl"><button class="btn sm" data-vd="play" id="vd-play">▶</button><span id="vd-t" class="muted">0:00</span></div>
        <div class="vd-trim"><div class="vd-bar" id="vd-bar"><i id="vd-sel"></i><b id="vd-head"></b></div><label>Início <input type="range" id="vd-a" min="0" max="1000" value="0"></label><label>Fim <input type="range" id="vd-b" min="0" max="1000" value="1000"></label><p class="muted" id="vd-len"></p></div></div>
      <div class="ph-side"><h4 class="pk-h4">Filtro</h4><div class="pk-seg wrap">${Object.keys(VF).map(n => `<button class="${vd.f === n ? "on" : ""}" data-vd-f="${esc(n)}">${esc(n)}</button>`).join("")}</div>
        <h4 class="pk-h4">Velocidade</h4><div class="pk-seg">${[.5, .75, 1, 1.5, 2].map(s => `<button class="${vd.speed === s ? "on" : ""}" data-vd-s="${s}">${String(s).replace(".", ",")}x</button>`).join("")}</div>
        <h4 class="pk-h4">Texto por cima</h4><label class="inp"><input id="vd-text" value="${esc(vd.text)}" placeholder="Escreva uma legenda (opcional)" maxlength="80"></label><div class="pk-seg">${[["top", "Em cima"], ["middle", "Meio"], ["bottom", "Embaixo"]].map(([k, n]) => `<button class="${vd.tpos === k ? "on" : ""}" data-vd-tp="${k}">${n}</button>`).join("")}</div>
        <label class="ck vd-mute"><input type="checkbox" id="vd-mute"${vd.mute ? " checked" : ""}> 🔇 Tirar o som</label>
        <div class="ph-acts"><button class="btn ghost sm" data-vd="frame">📸 Salvar este quadro</button><button class="btn ghost sm" data-vd="toPhoto">🖼️ Editar quadro como foto</button><button class="btn ghost sm" data-vd="open">🎞️ Outro vídeo</button></div>
        <div class="ph-save"><button class="btn" data-vd="export" id="vd-exp">🎬 Gerar vídeo</button></div><div id="vd-prog" class="vd-prog"></div>
        <p class="muted vd-note">O vídeo novo é gravado tocando o trecho escolhido (leva o tempo do trecho). Deixe esta tela aberta.</p></div></div>`;
    const v = $("#vd-v");
    v.addEventListener("loadedmetadata", () => { vd.dur = v.duration || 0; if (!vd.b) vd.b = vd.dur; trimUi(); look() });
    v.addEventListener("timeupdate", () => { if (v.currentTime >= vd.b - .03 && !v.paused && !vd.rec) { v.pause(); v.currentTime = vd.a } $("#vd-t") && ($("#vd-t").textContent = `${ts(v.currentTime)} / ${ts(vd.dur)}`); const h = $("#vd-head"); if (h && vd.dur) h.style.left = (v.currentTime / vd.dur * 100) + "%" });
    v.addEventListener("play", () => { const b = $("#vd-play"); if (b) b.textContent = "⏸" }); v.addEventListener("pause", () => { const b = $("#vd-play"); if (b) b.textContent = "▶" });
    look();
  }
  function trimUi() {
    const a = $("#vd-a"), b = $("#vd-b"); if (!a || !vd.dur) return; a.value = Math.round(vd.a / vd.dur * 1000); b.value = Math.round(vd.b / vd.dur * 1000);
    const s = $("#vd-sel"); s.style.left = (vd.a / vd.dur * 100) + "%"; s.style.width = ((vd.b - vd.a) / vd.dur * 100) + "%";
    $("#vd-len").textContent = `Trecho: ${ts(vd.a)} até ${ts(vd.b)} · ${((vd.b - vd.a) / vd.speed).toFixed(1).replace(".", ",")} s no vídeo final`;
  }
  function look() { const v = $("#vd-v"), t = $("#vd-txt"); if (!v) return; v.style.filter = VF[vd.f]; v.playbackRate = vd.speed; v.muted = vd.mute; if (t) { t.textContent = vd.text; t.className = "vd-txt " + vd.tpos; t.hidden = !vd.text } }
  function drawFrame(x, v, W, H) {
    x.save(); if ("filter" in x) x.filter = VF[vd.f] || "none"; x.drawImage(v, 0, 0, W, H); x.restore();
    if (vd.text) { const s = Math.round(W * .055); x.font = `800 ${s}px Inter, Arial, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; const y = vd.tpos === "top" ? H * .1 : vd.tpos === "middle" ? H / 2 : H * .88; x.lineWidth = s * .16; x.strokeStyle = "rgba(0,0,0,.85)"; x.lineJoin = "round"; x.strokeText(vd.text, W / 2, y); x.fillStyle = "#fff"; x.fillText(vd.text, W / 2, y) }
  }
  function grab() { const v = $("#vd-v"); if (!v || !v.videoWidth) return null; const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; drawFrame(c.getContext("2d"), v, c.width, c.height); return c }
  async function exportVideo() {
    if (vd.rec) { vd.rec.stop(); return }
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { toast("Este navegador não consegue gerar vídeo. Tente no Chrome."); return }
    const types = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"], mime = types.find(t => MediaRecorder.isTypeSupported(t)) || "";
    const v = document.createElement("video"); v.src = vd.url; v.playsInline = true; v.muted = false; v.crossOrigin = "anonymous"; await new Promise(r => { v.onloadedmetadata = r });
    const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), W = Math.round(v.videoWidth * k / 2) * 2, H = Math.round(v.videoHeight * k / 2) * 2, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    const stream = c.captureStream(30); let ac = null;
    if (!vd.mute) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); const src = ac.createMediaElementSource(v), dst = ac.createMediaStreamDestination(); src.connect(dst); dst.stream.getAudioTracks().forEach(t => stream.addTrack(t)) } catch (e) { ac = null } } else v.muted = true;
    const chunks = [], rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5e6 } : undefined); vd.rec = rec;
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const btn = $("#vd-exp"), pg = $("#vd-prog"); if (btn) btn.textContent = "⏹ Parar";
    let raf = 0; const loop = () => { drawFrame(x, v, W, H); const p = (v.currentTime - vd.a) / Math.max(.1, vd.b - vd.a); if (pg) pg.innerHTML = `<div class="dv-ub"><i style="width:${Math.min(100, p * 100)}%"></i></div><small>Gravando… ${Math.round(Math.min(1, p) * 100)}%</small>`; if (v.currentTime >= vd.b - .02 || v.ended) { v.pause(); rec.state !== "inactive" && rec.stop(); return } raf = requestAnimationFrame(loop) };
    rec.onstop = () => {
      cancelAnimationFrame(raf); vd.rec = null; v.pause(); if (ac) ac.close().catch(() => { });
      const type = (mime || "video/webm").split(";")[0], blob = new Blob(chunks, { type }), name = `${pkSafeName((vd.file.name || "video").replace(/\.[^.]+$/, ""))}-editado.${type === "video/mp4" ? "mp4" : "webm"}`;
      const b2 = $("#vd-exp"), p2 = $("#vd-prog"); if (b2) b2.textContent = "🎬 Gerar vídeo";
      if (p2) { p2.innerHTML = `<div class="cv-done"><b>✅ Vídeo pronto</b> <small class="muted">${pkSize(blob.size)}</small><div class="cg-menu-a"><button class="btn" data-vd-dl>⬇️ Baixar</button><button class="btn ghost" data-vd-drive>☁️ Drive</button></div></div>`; vd.out = [blob, name] }
    };
    v.currentTime = vd.a; await new Promise(r => { v.onseeked = r }); v.playbackRate = vd.speed;
    rec.start(250); try { await v.play() } catch (e) { rec.stop(); toast("Não deu para tocar o vídeo para gravar."); return } loop();
  }
  /* =================== tela =================== */
  function drop(el, fn) { if (!el) return; el.addEventListener("dragover", e => { e.preventDefault(); el.classList.add("on") }); el.addEventListener("dragleave", () => el.classList.remove("on")); el.addEventListener("drop", e => { e.preventDefault(); el.classList.remove("on"); const f = e.dataTransfer.files[0]; if (f) fn(f) }) }
  function render() {
    const el = $("#ed-root"); if (!el) return;
    el.innerHTML = `<div class="pk-seg big">${[["foto", "🖼️ Foto"], ["video", "🎞️ Vídeo"]].map(([k, n]) => `<button class="${ed.mode === k ? "on" : ""}" data-ed-mode="${k}">${n}</button>`).join("")}</div><div id="ed-body"></div>`;
    ed.mode === "foto" ? photoUi() : videoUi();
  }
  function mount(el, sub) { if (sub === "video") ed.mode = "video"; el.innerHTML = `<div id="ed-root" class="ed"></div>`; render() }
  bindCrop();
  document.addEventListener("click", async e => {
    if (!$("#ed-root")) return; let b;
    if ((b = e.target.closest("[data-ed-mode]"))) { if (vd.rec) { toast("Espere o vídeo terminar de gravar."); return } closeCrop(false); ed.mode = b.dataset.edMode; render(); return }
    if ((b = e.target.closest("[data-ph-tool]"))) { const t = b.dataset.phTool; if (ph.tool === "cortar" && t !== "cortar") closeCrop(false); ph.tool = t; if (t !== "texto" && t !== "figurinhas" && t !== "fotos" && t !== "fundo") ph.sel = -1; panel(); return }
    if ((b = e.target.closest("[data-ph-pre]"))) { snap(); ph.adj = { ...PRE[b.dataset.phPre] }; panel(); return }
    if ((b = e.target.closest("[data-ph-asp]"))) { cropAsp(+b.dataset.phAsp); document.querySelectorAll("[data-ph-asp]").forEach(x => x.classList.toggle("on", x === b)); return }
    if ((b = e.target.closest("[data-ph-stk]"))) { snap(); ph.layers.push({ type: "emoji", ch: b.dataset.phStk, x: .5, y: .5, size: .18, rot: 0 }); ph.sel = ph.layers.length - 1; panel(); return }
    if ((b = e.target.closest("[data-ph-font]"))) { const L = ph.layers[ph.sel]; if (L) { snap(); L.font = b.dataset.phFont; panel() } return }
    if ((b = e.target.closest("[data-ph-bc]"))) { ph.brush.c = b.dataset.phBc; ph.brush.er = false; panel(); return }
    if ((b = e.target.closest("[data-ph]"))) {
      const a = b.dataset.ph, L = ph.layers[ph.sel];
      if (a === "open") { const [f] = await pkPick("image/*"); if (f) loadPhoto(f) }
      else if (a === "undo") undo();
      else if (a === "addimg") { const [f] = await pkPick("image/*"); if (!f) return; const im = await toImg(f); if (!im) return; snap(); const id = "i" + (++ph.nid); ph.imgs[id] = im; ph.layers.push({ type: "img", ref: id, x: .5, y: .5, size: .45, rot: 0, op: 1 }); ph.sel = ph.layers.length - 1; ph.tool = "fotos"; panel() }
      else if (a === "lflip" && L) { snap(); L.flip = !L.flip; preview() }
      else if ((a === "lup" || a === "ldown") && L) { const i = ph.sel, j = a === "lup" ? i + 1 : i - 1; if (j < 0 || j >= ph.layers.length) return; snap(); [ph.layers[i], ph.layers[j]] = [ph.layers[j], ph.layers[i]]; ph.sel = j; preview() }
      else if (a === "lcut" && L) { ph.tool = "fundo"; panel() }
      else if (a === "cutai" || a === "cutcolor") cutBg(a === "cutai");
      else if (a === "reset") { snap(); closeCrop(false); Object.assign(ph, { rot: 0, fx: false, fy: false, crop: null, adj: {}, layers: [], sel: -1, draw: null, _or: null }); panel() }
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
      else if (a === "save") exportPhoto(false);
      else if (a === "drive") exportPhoto(true);
      return;
    }
    if ((b = e.target.closest("[data-vd-f]"))) { vd.f = b.dataset.vdF; document.querySelectorAll("[data-vd-f]").forEach(x => x.classList.toggle("on", x === b)); look(); return }
    if ((b = e.target.closest("[data-vd-s]"))) { vd.speed = +b.dataset.vdS; document.querySelectorAll("[data-vd-s]").forEach(x => x.classList.toggle("on", x === b)); look(); trimUi(); return }
    if ((b = e.target.closest("[data-vd-tp]"))) { vd.tpos = b.dataset.vdTp; document.querySelectorAll("[data-vd-tp]").forEach(x => x.classList.toggle("on", x === b)); look(); return }
    if (e.target.closest("[data-vd-dl]") && vd.out) { pkDownload(...vd.out); return }
    if (e.target.closest("[data-vd-drive]") && vd.out) { pkSaveDrive(vd.out[0], vd.out[1], "Vídeos editados"); return }
    if ((b = e.target.closest("[data-vd]"))) {
      const a = b.dataset.vd, v = $("#vd-v");
      if (a === "open") { if (vd.rec) return; const [f] = await pkPick("video/*"); if (f) loadVideo(f) }
      else if (a === "play" && v) { if (v.paused) { if (v.currentTime < vd.a || v.currentTime >= vd.b - .05) v.currentTime = vd.a; v.play() } else v.pause() }
      else if (a === "frame") { const c = grab(); if (!c) return; c.toBlob(bl => pkDownload(bl, "quadro.png"), "image/png") }
      else if (a === "toPhoto") { const c = grab(); if (!c) return; c.toBlob(bl => { const f = new File([bl], "quadro.png", { type: "image/png" }); ed.mode = "foto"; render(); loadPhoto(f) }, "image/png") }
      else if (a === "export") exportVideo();
    }
  });
  document.addEventListener("input", e => {
    if (!$("#ed-root")) return; const t = e.target;
    if (t.dataset.phAdj) { ph.adj = { ...ph.adj, [t.dataset.phAdj]: +t.value }; const o = $("#ph-v-" + t.dataset.phAdj); if (o) o.textContent = t.value; preview() }
    else if (t.id === "ph-txt") { const L = ph.layers[ph.sel]; if (L) { L.text = t.value; preview() } }
    else if (t.dataset.phLs) { const L = ph.layers[ph.sel], k = t.dataset.phLs; if (L) { L[k] = k === "size" || k === "op" ? +t.value / 100 : +t.value; preview() } }
    else if (t.hasAttribute("data-ph-tol")) ph.tol = +t.value;
    else if (t.dataset.phLc) { const L = ph.layers[ph.sel]; if (L) { L[t.dataset.phLc] = t.value; preview() } }
    else if (t.hasAttribute("data-ph-bcc")) { ph.brush.c = t.value; ph.brush.er = false }
    else if (t.hasAttribute("data-ph-bs")) ph.brush.s = +t.value;
    else if (t.id === "vd-a" || t.id === "vd-b") { const v = $("#vd-v"), val = +t.value / 1000 * vd.dur; if (t.id === "vd-a") vd.a = Math.min(val, vd.b - .3); else vd.b = Math.max(val, vd.a + .3); trimUi(); if (v) { v.pause(); v.currentTime = t.id === "vd-a" ? vd.a : vd.b } }
    else if (t.id === "vd-text") { vd.text = t.value; look() }
  });
  document.addEventListener("change", e => { if (e.target.id === "vd-mute") { vd.mute = e.target.checked; look() } });
  addEventListener("resize", () => { if ($("#ph-cv")) preview() });
  PK.editor = { mount, stop() { if (vd.rec) try { vd.rec.stop() } catch (e) { } } };
})();
