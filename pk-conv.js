/* Pacote Enzola — Conversor de arquivos (estilo iLovePDF), tudo feito no próprio aparelho (os arquivos não saem dele).
   Bibliotecas baixadas sob demanda: pdf-lib (montar PDFs), pdf.js (ler/desenhar PDFs), mammoth (Word .docx) e JSZip (vários arquivos num .zip). */
(function () {
  const LIB = {
    pdflib: ["https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js", "PDFLib"],
    pdfjs: ["https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js", "pdfjsLib"],
    mammoth: ["https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js", "mammoth"],
    zip: ["https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js", "JSZip"],
    lame: ["https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js", "lamejs"],
  };
  const lib = async k => { const v = await pkLib(...LIB[k]); if (k === "pdfjs" && v && !v.GlobalWorkerOptions.workerSrc) v.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"; return v };
  const PDF = ".pdf,application/pdf";
  const TOOLS = [
    { id: "img2pdf", g: "PDF", i: "Fotos", n: "Imagens para PDF", acc: "image/*", multi: 1 },
    { id: "scan", g: "PDF", i: "Câm.", n: "Digitalizar com a câmera", acc: "image/*", multi: 1 },
    { id: "merge", g: "PDF", i: "1+1", n: "Juntar PDFs", acc: PDF, multi: 1 },
    { id: "split", g: "PDF", i: "1/2", n: "Dividir PDF", acc: PDF },
    { id: "organize", g: "PDF", i: "Pág.", n: "Organizar e girar páginas", acc: PDF },
    { id: "compress", g: "PDF", i: "Leve", n: "Comprimir PDF", acc: PDF },
    { id: "sign", g: "PDF", i: "Ass.", n: "Assinar PDF", acc: PDF },
    { id: "nums", g: "PDF", i: "1 2 3", n: "Numerar páginas", acc: PDF },
    { id: "marca", g: "PDF", i: "Marca", n: "Marca d'água", acc: PDF },
    { id: "pdf2img", g: "Imagem", i: "JPG", n: "PDF para imagens", acc: PDF },
    { id: "imgconv", g: "Imagem", i: "PNG", n: "Converter e diminuir imagens", acc: "image/*", multi: 1 },
    { id: "word2pdf", g: "Texto", i: "DOCX", n: "Word para PDF", acc: ".docx" },
    { id: "txt2pdf", g: "Texto", i: "TXT", n: "Texto para PDF", acc: "" },
    { id: "pdf2txt", g: "Texto", i: "Abc", n: "PDF para texto", acc: PDF },
    { id: "partitura", g: "Música", i: "Dó Ré", n: "PDF ou foto para partitura", acc: PDF + ",image/*", multi: 1 },
    { id: "vid2mp3", g: "Áudio", i: "MP3", n: "Extrair e cortar áudio", acc: "video/*,audio/*,.mp4,.mov,.webm,.m4a" },
  ];
  const cv = { sc: [], si: 0, sel: [], tool: null, files: [], out: null, busy: false, pages: [], opt: {} };
  const T = () => TOOLS.find(t => t.id === cv.tool);
  const baseName = f => (f && f.name ? f.name.replace(/\.[^.]+$/, "") : "arquivo");
  /* ---- utilidades ---- */
  const erro = (m, campo) => Object.assign(new Error(m), { claro: true, campo });
  /* foto tirada em pé: o giro vem escondido no arquivo (EXIF). Devolve 1 quando não precisa girar */
  function exif(buf) {
    const d = new DataView(buf); if (d.byteLength < 4 || d.getUint16(0) !== 0xFFD8) return 1; let o = 2;
    while (o + 4 < d.byteLength) { const m = d.getUint16(o), n = d.getUint16(o + 2); if (m === 0xFFE1 && d.getUint32(o + 4) === 0x45786966) { const t = o + 10, le = d.getUint16(t) === 0x4949, i = t + d.getUint32(t + 4, le); try { const c = d.getUint16(i, le); for (let k = 0; k < c; k++) if (d.getUint16(i + 2 + k * 12, le) === 0x112) return d.getUint16(i + 10 + k * 12, le) || 1 } catch (e) { } return 1 } if ((m & 0xFF00) !== 0xFF00 || m === 0xFFDA) break; o += 2 + n }
    return 1;
  }
  /* "1:05", "0:01", "65" ou "65,5" → segundos. Vazio devolve null */
  function tempo(t) { t = String(t == null ? "" : t).trim(); if (!t) return null; if (!/^\d+([.,]\d+)?$|^\d+:[0-5]?\d([.,]\d+)?$|^\d+:[0-5]?\d:[0-5]?\d$/.test(t)) return NaN; return t.replace(",", ".").split(":").reduce((a, b) => a * 60 + +b, 0) }
  const relogio = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = Math.floor((s - m * 60) * 10 + 1e-6) / 10; return `${m}:${r < 10 ? "0" : ""}${String(r).replace(".", ",")}` };
  /* abre um PDF. Com senha, pede a senha e refaz as páginas como imagem (o arquivo sai sem senha) */
  async function abre(f) {
    const { PDFDocument } = await lib("pdflib"); let d; try { d = await PDFDocument.load(await pkRead(f), { ignoreEncryption: true }) } catch (e) { throw erro(`Não consegui ler “${f.name}”. O arquivo pode estar com defeito.`) }
    if (!d.isEncrypted) return d;
    const doc = await pdfjsDoc(f), out = await PDFDocument.create();
    for (let i = 1; i <= doc.numPages; i++) { prog(`Abrindo página ${i} de ${doc.numPages}…`); const r = await renderPage(doc, i, 2, "image/jpeg", .88), im = await out.embedJpg(new Uint8Array(await r.blob.arrayBuffer())), pg = out.addPage([r.w, r.h]); pg.drawImage(im, { x: 0, y: 0, width: r.w, height: r.h }); r.canvas.width = 0 }
    cv.note = "O PDF tinha senha: as páginas viraram imagem e o novo arquivo abre sem senha."; return PDFDocument.load(await out.save());
  }
  async function imgToJpegBytes(file, maxW = 3000, q = .9, type = "image/jpeg") {
    const url = URL.createObjectURL(file); try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, maxW / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      const x = c.getContext("2d"); if (type === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height) } x.drawImage(im, 0, 0, c.width, c.height);
      const b = await new Promise(r => c.toBlob(r, type, q)); return { bytes: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height, blob: b };
    } finally { URL.revokeObjectURL(url) }
  }
  const senhas = new WeakMap();
  async function pdfjsDoc(file) {
    const pj = await lib("pdfjs"); let pw = senhas.get(file);
    for (; ;) { try { const d = await pj.getDocument({ data: new Uint8Array(await pkRead(file)), password: pw }).promise; if (pw) senhas.set(file, pw); return d } catch (e) { if (e && e.name === "PasswordException") { pw = await pkAsk(pw ? "Senha errada. Tente de novo" : `“${file.name}” tem senha`, "", "Abrir", "Senha do PDF"); if (!pw) throw erro("Este PDF tem senha. Digite a senha para continuar."); continue } throw erro("Não consegui ler esse PDF. O arquivo pode estar com defeito.") } }
  }
  async function renderPage(doc, n, scale, type = "image/jpeg", q = .85) {
    const p = await doc.getPage(n), vp = p.getViewport({ scale }), c = document.createElement("canvas"); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); await p.render({ canvasContext: x, viewport: vp }).promise;
    const b = await new Promise(r => c.toBlob(r, type, q)); const base = p.getViewport({ scale: 1 }); return { blob: b, w: base.width, h: base.height, canvas: c };
  }
  function parseRange(s, max) {
    const out = []; for (const part of String(s).split(/[,;\s]+/).filter(Boolean)) { const m = part.match(/^(\d+)(?:-(\d+))?$/); if (!m) continue; let a = +m[1], b = m[2] ? +m[2] : a; if (a > b) [a, b] = [b, a]; for (let i = Math.max(1, a); i <= Math.min(max, b); i++) if (!out.includes(i)) out.push(i) }
    return out;
  }
  async function zipBlobs(list) { const Z = await lib("zip"), z = new Z(); list.forEach(([n, b]) => z.file(n, b)); return z.generateAsync({ type: "blob" }) }
  const pdfBlob = bytes => new Blob([bytes], { type: "application/pdf" });
  function prog(t) { const p = $("#cv-prog"); if (p) p.textContent = t }
  /* ---- cada ferramenta ---- */
  /* áudio do arquivo já decodificado (uma vez só por arquivo) */
  async function audio(f) {
    if (cv.buf && cv.bufDe === f) return cv.buf; prog("Lendo o áudio…"); const AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    try { cv.buf = await ac.decodeAudioData(await pkRead(f)); cv.bufDe = f; prog(""); return cv.buf } catch (e) { throw erro("Não achei áudio nesse arquivo, ou o navegador não abre este formato. Tente um MP4.") } finally { ac.close && ac.close().catch(() => { }) }
  }
  async function onda() {
    const b = $("#cv-pages"), f = cv.files[0]; if (!b || !f) return; b.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Lendo o áudio…</div>`;
    let u; try { u = await audio(f) } catch (e) { b.innerHTML = `<p class="cv-err">${esc(e.message)}</p>`; return } if (cv.files[0] !== f || !$("#cv-pages")) return;
    b.innerHTML = `<div class="cv-onda"><canvas id="cv-wv" width="900" height="120"></canvas><i id="cv-ws"></i></div><div class="cv-cor"><label>Início<input type="range" id="cv-wa" min="0" max="1000" value="0" aria-label="Início do trecho"></label><label>Fim<input type="range" id="cv-wb" min="0" max="1000" value="1000" aria-label="Fim do trecho"></label></div><div class="cv-pgtools"><button class="btn ghost sm" data-cv="ouvir">Ouvir trecho</button><small class="muted" id="cv-wt"></small></div>`;
    const c = $("#cv-wv"), x = c.getContext("2d"), d = u.getChannelData(0), n = 180, q = Math.floor(d.length / n); x.fillStyle = getComputedStyle(b).getPropertyValue("--accent") || "#5b7cfa"; for (let i = 0; i < n; i++) { let m = 0; for (let k = i * q; k < (i + 1) * q; k += 40) m = Math.max(m, Math.abs(d[k])); const h = Math.max(3, m * 112); x.fillRect(i * 5, (120 - h) / 2, 3, h) } corte();
  }
  function corte() {   // barras ↔ campos
    const u = cv.buf, a = $("#cv-wa"), b = $("#cv-wb"), s = $("#cv-ws"); if (!u || !a) return; const D = u.duration, i = Math.min(D, tempo(cv.opt.ini) || 0), f = Math.min(D, tempo(cv.opt.fim) || D);
    a.value = i / D * 1000; b.value = f / D * 1000; s.style.left = i / D * 100 + "%"; s.style.width = Math.max(0, f - i) / D * 100 + "%"; $("#cv-wt").textContent = `${relogio(i)} até ${relogio(f)} · ${relogio(Math.max(0, f - i))} de áudio`;
  }
  let toca = null;
  function para() { if (toca) { try { toca.n.stop() } catch (e) { } toca.ac.close().catch(() => { }); toca = null; const b = document.querySelector('[data-cv="ouvir"]'); if (b) b.textContent = "Ouvir trecho" } }
  function ouvir() { if (toca) return para(); const u = cv.buf; if (!u) return; const i = tempo(cv.opt.ini) || 0, f = Math.min(u.duration, tempo(cv.opt.fim) || u.duration); if (!(f > i)) return; const ac = new (window.AudioContext || window.webkitAudioContext)(), n = ac.createBufferSource(); n.buffer = u; n.connect(ac.destination); n.start(0, i, f - i); toca = { ac, n }; n.onended = para; const b = document.querySelector('[data-cv="ouvir"]'); if (b) b.textContent = "Parar" }

  /* ---- digitalizar: corta pelos quatro cantos, endireita e clareia ---- */
  function homo(q, W, H) {   // de (0..W,0..H) para os cantos q
    const [a, b, c, d] = q, dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y, det = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
    return [(b.x - a.x + g * b.x) / W, (d.x - a.x + h * d.x) / H, a.x, (b.y - a.y + g * b.y) / W, (d.y - a.y + h * d.y) / H, a.y, g / W, h / H];
  }
  function recorta(p, max) {
    const S = p.c, q = p.q.map(z => ({ x: z.x * S.width, y: z.y * S.height })), D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); let W = Math.max(D(q[0], q[1]), D(q[3], q[2])), H = Math.max(D(q[0], q[3]), D(q[1], q[2])); const k = Math.min(1, max / Math.max(W, H)); W = Math.max(20, Math.round(W * k)); H = Math.max(20, Math.round(H * k));
    const m = homo(q, W, H), src = S.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, S.width, S.height).data, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), o = x.createImageData(W, H), t = o.data, sw = S.width, sh = S.height;
    for (let y = 0, i = 0; y < H; y++) for (let z = 0; z < W; z++, i += 4) { const w = m[6] * z + m[7] * y + 1; let u = (m[0] * z + m[1] * y + m[2]) / w, v = (m[3] * z + m[4] * y + m[5]) / w; u = u < 0 ? 0 : u > sw - 1.01 ? sw - 1.01 : u; v = v < 0 ? 0 : v > sh - 1.01 ? sh - 1.01 : v; const X = u | 0, Y = v | 0, fx = u - X, fy = v - Y, n = (Y * sw + X) * 4, r = n + sw * 4; for (let e = 0; e < 3; e++) t[i + e] = (src[n + e] * (1 - fx) + src[n + 4 + e] * fx) * (1 - fy) + (src[r + e] * (1 - fx) + src[r + 4 + e] * fx) * fy; t[i + 3] = 255 }
    if (p.f !== "cor") {   // papel branco: compara cada ponto com a luz média em volta (imagem integral)
      const N = W * H, g = new Uint8Array(N), I = new Float64Array((W + 1) * (H + 1)); for (let i = 0; i < N; i++) g[i] = t[i * 4] * .299 + t[i * 4 + 1] * .587 + t[i * 4 + 2] * .114; for (let y = 0; y < H; y++) { let l = 0; for (let z = 0; z < W; z++) { l += g[y * W + z]; I[(y + 1) * (W + 1) + z + 1] = I[y * (W + 1) + z + 1] + l } }
      const R = Math.max(12, Math.round(Math.max(W, H) / 28)); for (let y = 0; y < H; y++) { const a = Math.max(0, y - R), b = Math.min(H, y + R); for (let z = 0; z < W; z++) { const e = Math.max(0, z - R), f = Math.min(W, z + R), md = (I[b * (W + 1) + f] - I[a * (W + 1) + f] - I[b * (W + 1) + e] + I[a * (W + 1) + e]) / ((b - a) * (f - e)), i = (y * W + z) * 4, k2 = 245 / Math.max(40, md); if (p.f === "pb") { let v = (g[y * W + z] * k2 - 150) * 2.6 + 90; v = v < 0 ? 0 : v > 255 ? 255 : v; t[i] = t[i + 1] = t[i + 2] = v } else for (let n = 0; n < 3; n++) { const v = (t[i + n] * k2 - 128) * 1.25 + 134; t[i + n] = v < 0 ? 0 : v > 255 ? 255 : v } } }
    }
    x.putImageData(o, 0, 0); return c;
  }
  async function scAdd(fs) {
    for (const f of fs) { const u = URL.createObjectURL(f), im = new Image(); im.src = u; try { await im.decode() } catch (e) { toast("Não consegui abrir uma das fotos."); continue } const k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); cv.sc.push({ c, q: [{ x: .06, y: .05 }, { x: .94, y: .05 }, { x: .94, y: .95 }, { x: .06, y: .95 }], f: "doc" }); cv.si = cv.sc.length - 1 } scUI(); files();
  }
  function scUI() {
    const b = $("#cv-pages"); if (!b) return; const p = cv.sc[cv.si]; if (!p) { b.innerHTML = ""; return }
    b.innerHTML = `<p class="muted cv-dica">Arraste os quatro cantos até as bordas da folha.</p><div class="cv-sc" id="cv-sc"><img alt="Foto da página ${cv.si + 1}" src="${p.c.toDataURL("image/jpeg", .7)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polygon id="cv-pol"/></svg>${p.q.map((_, i) => `<b data-cq="${i}" role="slider" tabindex="0" aria-label="Canto ${i + 1}"></b>`).join("")}</div>
      <div class="pk-seg">${[["doc", "Papel branco"], ["pb", "Preto e branco"], ["cor", "Foto normal"]].map(([k, n]) => `<button class="${p.f === k ? "on" : ""}" data-cv-sf="${k}">${n}</button>`).join("")}</div>
      <div class="cv-pgtools"><button class="btn ghost sm" data-cv="scgira">Girar</button><button class="btn ghost sm" data-cv="scver">Ver como fica</button><button class="btn ghost sm" data-cv="scdel">Tirar esta</button></div>
      <div class="cv-scl">${cv.sc.map((_, i) => `<button class="${i === cv.si ? "on" : ""}" data-cv-si="${i}">Página ${i + 1}</button>`).join("")}</div>`; scPos();
  }
  function scPos() { const p = cv.sc[cv.si], g = $("#cv-pol"); if (!p || !g) return; g.setAttribute("points", p.q.map(z => `${z.x * 100},${z.y * 100}`).join(" ")); document.querySelectorAll("[data-cq]").forEach((n, i) => { n.style.left = p.q[i].x * 100 + "%"; n.style.top = p.q[i].y * 100 + "%" }) }

  /* ---- assinatura ---- */
  function assPad() {
    modalShell(`<h2>Sua assinatura</h2><p class="muted">Assine com o dedo ou o mouse.</p><canvas id="cv-pad" class="cv-pad" width="900" height="360"></canvas><div class="cg-menu-a"><button class="btn ghost" data-pad="x">Limpar</button><button class="btn ghost" data-pad="foto">Usar uma foto</button><button class="btn" data-pad="ok">Usar</button></div>`);
    const c = $("#cv-pad"), x = c.getContext("2d"); let l = null, tem = false; x.lineWidth = 7; x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#0b1c5e"; const P = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height] };
    c.onpointerdown = e => { l = P(e); c.setPointerCapture(e.pointerId); e.preventDefault() }; c.onpointermove = e => { if (!l) return; const n = P(e); x.beginPath(); x.moveTo(...l); x.lineTo(...n); x.stroke(); l = n; tem = true }; c.onpointerup = c.onpointercancel = () => { l = null };
    document.querySelectorAll("[data-pad]").forEach(b => b.onclick = async () => {
      const a = b.dataset.pad; if (a === "x") { x.clearRect(0, 0, c.width, c.height); tem = false; return }
      if (a === "foto") { const [f] = await pkPick("image/*"); if (!f) return; const im = new Image(); im.src = await pkRead(f, "url"); try { await im.decode() } catch (e) { return toast("Não consegui abrir essa foto.") } x.clearRect(0, 0, c.width, c.height); const k = Math.min(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; x.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const g = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; p[i + 3] = p[i + 3] ? Math.max(0, Math.min(255, (165 - g) * 3.2)) : 0 } x.putImageData(d, 0, 0); tem = true; return }
      if (!tem) return toast("Assine primeiro."); const p = x.getImageData(0, 0, c.width, c.height).data; let x0 = 1e4, y0 = 1e4, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let z = 0; z < c.width; z++) if (p[(y * c.width + z) * 4 + 3] > 20) { if (z < x0) x0 = z; if (z > x1) x1 = z; if (y < y0) y0 = y; if (y > y1) y1 = y }
      if (x1 <= x0) return toast("Não achei a assinatura. Tente de novo."); const o = document.createElement("canvas"); o.width = x1 - x0 + 12; o.height = y1 - y0 + 12; o.getContext("2d").drawImage(c, 6 - x0, 6 - y0); cv.ass = o; closeModal(); assUI();
    });
  }
  function assUI() {
    const b = $("#cv-pages"); if (!b || !cv.pages.length) return; const S = cv.sg = cv.sg || { p: 0, x: .55, y: .82, w: .3, todas: false }, pg = cv.pages[S.p];
    b.innerHTML = `<div class="cv-pgtools"><button class="btn ${cv.ass ? "ghost " : ""}sm" data-cv="assina">${cv.ass ? "Trocar assinatura" : "Desenhar assinatura"}</button>${cv.ass ? `<label class="cv-tam">Tamanho <input type="range" min="10" max="80" value="${Math.round(S.w * 100)}" data-cv-sw></label><label class="ck"><input type="checkbox" data-cv-st${S.todas ? " checked" : ""}> Em todas as páginas</label>` : ""}</div>
      ${cv.pages.length > 1 ? `<div class="cv-pgtools"><button class="btn ghost sm" data-cv="assv"${S.p ? "" : " disabled"}>◀ Anterior</button><small class="muted">Página ${S.p + 1} de ${cv.pages.length}</small><button class="btn ghost sm" data-cv="assn"${S.p < cv.pages.length - 1 ? "" : " disabled"}>Próxima ▶</button></div>` : ""}
      <div class="cv-ass" id="cv-ass"><img src="${pg.url}" alt="Página ${S.p + 1}">${cv.ass ? `<img id="cv-assi" class="as" src="${cv.ass.toDataURL()}" alt="Sua assinatura" draggable="false">` : ""}</div>${cv.ass ? `<p class="muted cv-dica">Arraste a assinatura para o lugar certo.</p>` : ""}`; assPos();
  }
  const assPos = () => { const i = $("#cv-assi"), S = cv.sg; if (i) { i.style.left = S.x * 100 + "%"; i.style.top = S.y * 100 + "%"; i.style.width = S.w * 100 + "%" } };
  const RUN = {
    async img2pdf() {
      const { PDFDocument } = await lib("pdflib"), doc = await PDFDocument.create(), size = cv.opt.size || "a4", m = +(cv.opt.margin || 20);
      for (let i = 0; i < cv.files.length; i++) {
        prog(`Imagem ${i + 1} de ${cv.files.length}…`); const f = cv.files[i];
        let img; const raw = /jpe?g/i.test(f.type) ? await pkRead(f) : null; if (raw && exif(raw) === 1) img = await doc.embedJpg(new Uint8Array(raw)); else if (/png/i.test(f.type)) img = await doc.embedPng(new Uint8Array(await pkRead(f))); else img = await doc.embedJpg((await imgToJpegBytes(f)).bytes);
        if (size === "fit") { const pg = doc.addPage([img.width + m * 2, img.height + m * 2]); pg.drawImage(img, { x: m, y: m, width: img.width, height: img.height }) }
        else { const land = img.width > img.height, W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89, k = Math.min((W - m * 2) / img.width, (H - m * 2) / img.height), w = img.width * k, h = img.height * k, pg = doc.addPage([W, H]); pg.drawImage(img, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h }) }
      }
      return [[(cv.files.length === 1 ? baseName(cv.files[0]) : "imagens") + ".pdf", pdfBlob(await doc.save())]];
    },
    async merge() {
      const { PDFDocument } = await lib("pdflib"), out = await PDFDocument.create();
      for (let i = 0; i < cv.files.length; i++) { prog(`PDF ${i + 1} de ${cv.files.length}…`); const src = await abre(cv.files[i]); (await out.copyPages(src, src.getPageIndices())).forEach(p => out.addPage(p)) }
      return [["pdf-juntado.pdf", pdfBlob(await out.save())]];
    },
    async split() {
      const { PDFDocument } = await lib("pdflib"), src = await abre(cv.files[0]), n = src.getPageCount(), nm = baseName(cv.files[0]);
      if (cv.opt.mode === "all") {
        const list = []; for (let i = 0; i < n; i++) { prog(`Página ${i + 1} de ${n}…`); const d = await PDFDocument.create(); d.addPage((await d.copyPages(src, [i]))[0]); list.push([`${nm}-pagina-${i + 1}.pdf`, pdfBlob(await d.save())]) }
        return list.length > 1 ? [[nm + "-paginas.zip", await zipBlobs(list)], ...list] : list;
      }
      const pg = parseRange(cv.opt.range || "", n); if (!pg.length) throw erro(`Toque nas páginas ou escreva quais quer (o PDF tem ${n}). Ex.: 1-3, 5`, "range");
      const d = await PDFDocument.create(); (await d.copyPages(src, pg.map(x => x - 1))).forEach(p => d.addPage(p));
      return [[`${nm}-paginas-${pg.length > 3 ? pg[0] + "-" + pg[pg.length - 1] : pg.join("-")}.pdf`, pdfBlob(await d.save())]];
    },
    async organize() {
      const { PDFDocument, degrees } = await lib("pdflib"), src = await abre(cv.files[0]), keep = cv.pages.filter(p => !p.del);
      if (!keep.length) throw erro("Você apagou todas as páginas. Traga pelo menos uma de volta.");
      const d = await PDFDocument.create(), cp = await d.copyPages(src, keep.map(p => p.n - 1));
      cp.forEach((p, i) => { const r = (p.getRotation().angle + keep[i].rot) % 360; p.setRotation(degrees(r)); d.addPage(p) });
      return [[baseName(cv.files[0]) + "-organizado.pdf", pdfBlob(await d.save())]];
    },
    async compress() {
      const { PDFDocument } = await lib("pdflib"), doc = await pdfjsDoc(cv.files[0]), out = await PDFDocument.create(), lv = { alta: [1.6, .72], media: [1.25, .6], forte: [1, .45] }[cv.opt.level || "media"];
      for (let i = 1; i <= doc.numPages; i++) { prog(`Página ${i} de ${doc.numPages}…`); const r = await renderPage(doc, i, lv[0], "image/jpeg", lv[1]); const img = await out.embedJpg(new Uint8Array(await r.blob.arrayBuffer())); const pg = out.addPage([r.w, r.h]); pg.drawImage(img, { x: 0, y: 0, width: r.w, height: r.h }); r.canvas.width = 0 }
      const b = pdfBlob(await out.save()), before = cv.files[0].size, lim = before * .97;
      if (b.size > lim) {   // tenta só arrumar por dentro, sem mexer no texto
        try { const d = await PDFDocument.load(await pkRead(cv.files[0])), l = pdfBlob(await d.save({ useObjectStreams: true })); if (l.size < lim) { cv.note = `De ${pkSize(before)} para ${pkSize(l.size)}, sem perder qualidade.`; return [[baseName(cv.files[0]) + "-comprimido.pdf", l]] } } catch (e) { }
        throw erro(cv.opt.level === "forte" ? `Este PDF já está no menor tamanho possível (${pkSize(before)}).` : `Este PDF já está leve (${pkSize(before)}). Neste nível ele ficaria maior.`);
      }
      cv.note = `De ${pkSize(before)} para ${pkSize(b.size)} (${Math.round((1 - b.size / before) * 100)}% menor).`;
      return [[baseName(cv.files[0]) + "-comprimido.pdf", b]];
    },
    async pdf2img() {
      const doc = await pdfjsDoc(cv.files[0]), png = cv.opt.fmt === "png", list = [], nm = baseName(cv.files[0]);
      for (let i = 1; i <= doc.numPages; i++) { prog(`Página ${i} de ${doc.numPages}…`); const r = await renderPage(doc, i, 2, png ? "image/png" : "image/jpeg", .9); list.push([`${nm}-${i}.${png ? "png" : "jpg"}`, r.blob]); r.canvas.width = 0 }
      return list.length > 1 ? [[nm + "-imagens.zip", await zipBlobs(list)], ...list] : list;
    },
    async pdf2txt() {
      const doc = await pdfjsDoc(cv.files[0]); let txt = "";
      for (let i = 1; i <= doc.numPages; i++) { prog(`Lendo página ${i} de ${doc.numPages}…`); const c = await (await doc.getPage(i)).getTextContent(); let line = "", y = null; for (const it of c.items) { const yy = it.transform ? it.transform[5] : 0; if (y !== null && Math.abs(yy - y) > 2) { txt += line.trimEnd() + "\n"; line = "" } line += it.str + (it.hasEOL ? "\n" : ""); y = yy } txt += line + "\n\n" }
      cv.text = txt.trim(); if (!cv.text) cv.note = "Esse PDF não tem texto (parece ser uma foto ou digitalização).";
      return [[baseName(cv.files[0]) + ".txt", new Blob([cv.text], { type: "text/plain;charset=utf-8" })]];
    },
    async word2pdf() {
      const m = await lib("mammoth"), r = await m.convertToHtml({ arrayBuffer: await pkRead(cv.files[0]) }, { convertImage: m.images.imgElement(i => i.read("base64").then(b => ({ src: `data:${i.contentType};base64,${b}` }))) });
      cv.html = r.value; const txt = (await m.extractRawText({ arrayBuffer: await pkRead(cv.files[0]) })).value;
      if (!txt.trim() && !/<img/.test(r.value)) throw erro("Esse arquivo do Word está vazio."); prog("Montando o PDF…");
      return [[baseName(cv.files[0]) + ".pdf", await PKU.pdf(cv.html, { titulo: baseName(cv.files[0]) })], [baseName(cv.files[0]) + ".txt", new Blob([txt], { type: "text/plain;charset=utf-8" })], [baseName(cv.files[0]) + ".html", new Blob([`<!doctype html><meta charset="utf-8"><body style="font-family:Arial;max-width:800px;margin:auto">${r.value}</body>`], { type: "text/html" })]];
    },
    async txt2pdf() {
      const txt = ($("#cv-txt") || {}).value || ""; if (!txt.trim()) throw erro("Escreva ou cole algum texto.", "txt");
      return [[pkSafeName(cv.opt.name || "texto") + ".pdf", await PKU.pdf(`<div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(txt.replace(/\t/g, "    "))}</div>`, { titulo: cv.opt.name || "texto", css: `font-size:${+(cv.opt.fs || 12)}pt` })]];
    },
    /* carimbos: assinatura, número e marca d'água */
    async sign() {
      if (!cv.ass) throw erro("Desenhe a sua assinatura primeiro."); if (!cv.pages.length) throw erro("Espere as páginas aparecerem.");
      const d = await abre(cv.files[0]), im = await d.embedPng(cv.ass.toDataURL("image/png")), P = cv.sg, pg = d.getPages(), alvo = P.todas ? pg : [pg[P.p]];
      for (const p of alvo) { const { width: W, height: H, x: X, y: Y } = p.getCropBox(), rot = ((p.getRotation().angle % 360) + 360) % 360, vW = rot % 180 ? H : W, vH = rot % 180 ? W : H, w = P.w * vW, h = w * im.height / im.width, vx = P.x * vW, vy = vH - P.y * vH - h, { degrees } = window.PDFLib; const [x, y] = rot === 90 ? [W - vy, vx] : rot === 180 ? [W - vx, H - vy] : rot === 270 ? [vy, H - vx] : [vx, vy]; p.drawImage(im, { x: X + x, y: Y + y, width: w, height: h, rotate: degrees(rot) }) }
      return [[baseName(cv.files[0]) + "-assinado.pdf", pdfBlob(await d.save())]];
    },
    async nums() {
      const { StandardFonts, rgb } = await lib("pdflib"), d = await abre(cv.files[0]), f = await d.embedFont(StandardFonts.Helvetica), pg = d.getPages(), ini = parseInt(cv.opt.ini || "1", 10), pos = cv.opt.pos || "bc", pula = cv.opt.capa === "sim" ? 1 : 0; if (!(ini >= 0)) throw erro("Digite por qual número começar.", "ini");
      pg.forEach((p, i) => { if (i < pula) return; const n = ini + i - pula, t = cv.opt.modo === "de" ? `${n} de ${ini + pg.length - 1 - pula}` : String(n), { width: W, height: H } = p.getSize(), w = f.widthOfTextAtSize(t, 11); p.drawText(t, { x: pos[1] === "c" ? (W - w) / 2 : pos[1] === "r" ? W - w - 34 : 34, y: pos[0] === "b" ? 22 : H - 32, size: 11, font: f, color: rgb(.2, .2, .25) }) });
      return [[baseName(cv.files[0]) + "-numerado.pdf", pdfBlob(await d.save())]];
    },
    async marca() {
      const { degrees } = await lib("pdflib"), t = (cv.opt.txt || "").trim(); if (!t) throw erro("Escreva o texto da marca d'água.", "txt"); const d = await abre(cv.files[0]);
      const c = document.createElement("canvas"), x = c.getContext("2d"), F = "700 160px Arial,Helvetica,sans-serif"; x.font = F; c.width = Math.ceil(x.measureText(t).width) + 20; c.height = 200; x.font = F; x.fillStyle = cv.opt.cor === "v" ? "#dc2626" : cv.opt.cor === "a" ? "#1d4ed8" : "#475569"; x.textBaseline = "middle"; x.fillText(t, 10, 104);
      const im = await d.embedPng(c.toDataURL("image/png")), op = +(cv.opt.op || 20) / 100;
      d.getPages().forEach(p => { const { width: W, height: H } = p.getSize(), a = cv.opt.dir === "h" ? 0 : Math.atan2(H, W), w = Math.min(cv.opt.dir === "h" ? W * .8 : Math.hypot(W, H) * .7, H * .16 * im.width / im.height), h = w * im.height / im.width; p.drawImage(im, { x: W / 2 - Math.cos(a) * w / 2 + Math.sin(a) * h / 2, y: H / 2 - Math.sin(a) * w / 2 - Math.cos(a) * h / 2, width: w, height: h, rotate: degrees(a * 180 / Math.PI), opacity: op }) });
      return [[baseName(cv.files[0]) + "-marca.pdf", pdfBlob(await d.save())]];
    },
    async scan() {
      if (!cv.sc.length) throw erro("Tire pelo menos uma foto."); const { PDFDocument } = await lib("pdflib"), d = await PDFDocument.create();
      for (let i = 0; i < cv.sc.length; i++) { prog(`Página ${i + 1} de ${cv.sc.length}…`); await new Promise(r => setTimeout(r)); const c = recorta(cv.sc[i], 1700), im = await d.embedJpg(c.toDataURL("image/jpeg", .86)), land = c.width > c.height, W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89, k = Math.min(W / c.width, H / c.height), p = d.addPage([W, H]); p.drawImage(im, { x: (W - c.width * k) / 2, y: (H - c.height * k) / 2, width: c.width * k, height: c.height * k }) }
      return [["digitalizado.pdf", pdfBlob(await d.save())]];
    },
    /* extrai o áudio de um vídeo (ou áudio) que a pessoa já tem no aparelho e gera MP3 — tudo no próprio aparelho */
    async vid2mp3() {
      const f = cv.files[0]; if (!f) throw new Error("Escolha um vídeo.");
      if (f.size > 300 * 1024 * 1024) throw new Error("Arquivo grande demais (máximo 300 MB).");
      const buf = await audio(f), sr = buf.sampleRate, t0 = tempo(cv.opt.ini), t1 = tempo(cv.opt.fim);
      if (Number.isNaN(t0)) throw erro("Escreva o começo como 0:15 ou 15.", "ini"); if (Number.isNaN(t1)) throw erro("Escreva o fim como 1:30 ou 90.", "fim");
      const a0 = Math.max(0, t0 || 0), a1 = Math.min(buf.duration, t1 || buf.duration);
      if (a0 >= buf.duration) throw erro(`O áudio tem só ${relogio(buf.duration)}.`, "ini"); if (a1 - a0 < .5) throw erro("O fim precisa ser depois do começo, com pelo menos meio segundo.", "fim");
      const i0 = Math.floor(a0 * sr), i1 = Math.floor(a1 * sr), mono = cv.opt.ch === "1" || buf.numberOfChannels < 2, vol = +(cv.opt.vol || 100) / 100, kbps = +(cv.opt.kbps || 192);
      const ch = c => buf.getChannelData(Math.min(c, buf.numberOfChannels - 1)).subarray(i0, i1);
      const L = ch(0), R = mono ? null : ch(1), n = L.length, fade = Math.min(Math.floor(sr * .03), n >> 2);
      const conv = (src, other) => { const o = new Int16Array(n); for (let i = 0; i < n; i++) { let v = (other ? (src[i] + other[i]) / 2 : src[i]) * vol; if (i < fade) v *= i / fade; else if (i > n - fade) v *= (n - i) / fade; v = Math.max(-1, Math.min(1, v)); o[i] = v < 0 ? v * 32768 : v * 32767 } return o };
      const l16 = mono ? conv(L, buf.numberOfChannels > 1 ? ch(1) : null) : conv(L), r16 = mono ? null : conv(R);
      let parts = [], name = baseName(f) + (a0 || a1 < buf.duration ? "-trecho" : "");
      try {
        prog("Carregando o conversor de MP3…"); const lame = await lib("lame"), enc = new lame.Mp3Encoder(mono ? 1 : 2, sr, kbps), B = 1152 * 20;
        for (let i = 0; i < n; i += B) { const e = mono ? enc.encodeBuffer(l16.subarray(i, i + B)) : enc.encodeBuffer(l16.subarray(i, i + B), r16.subarray(i, i + B)); if (e.length) parts.push(new Uint8Array(e)); if (i % (B * 20) === 0) { prog(`Convertendo para MP3… ${Math.round(i / n * 100)}%`); await new Promise(r => setTimeout(r)) } }
        const end = enc.flush(); if (end.length) parts.push(new Uint8Array(end));
        const out = new Blob(parts, { type: "audio/mpeg" }); cv.note = `${Math.round(a1 - a0)} s de áudio · ${mono ? "mono" : "estéreo"} · ${kbps} kbps · ${pkSize(out.size)}`; cv.audio = URL.createObjectURL(out);
        return [[name + ".mp3", out]];
      } catch (e) {   // sem o conversor de MP3: entrega em WAV
        const ws = mono ? 1 : 2, dv = new DataView(new ArrayBuffer(44 + n * 2 * ws)), w = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
        w(0, "RIFF"); dv.setUint32(4, 36 + n * 2 * ws, true); w(8, "WAVEfmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ws, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2 * ws, true); dv.setUint16(32, 2 * ws, true); dv.setUint16(34, 16, true); w(36, "data"); dv.setUint32(40, n * 2 * ws, true);
        for (let i = 0, o = 44; i < n; i++) { dv.setInt16(o, l16[i], true); o += 2; if (!mono) { dv.setInt16(o, r16[i], true); o += 2 } }
        const out = new Blob([dv.buffer], { type: "audio/wav" }); cv.note = "Não consegui carregar o conversor de MP3, então salvei em WAV (toca em qualquer lugar, mas é maior)."; cv.audio = URL.createObjectURL(out);
        return [[name + ".wav", out]];
      }
    },
    async partitura() {
      await pkNeed("partitura"); const b = +String(cv.opt.bpm || "").replace(/\D/g, ""); if (b && (b < 20 || b > 300)) throw erro("A velocidade vai de 20 a 300.", "bpm");
      const o = cv.pt = await PARTITURA.de(cv.files, prog, b), nm = o.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w .-]/g, "").trim() || "partitura", d = o.r.duvida, c = o.r.comp.length; prog("Montando os arquivos…");
      cv.note = `${o.r.N.length} notas em ${c} ${c === 1 ? "compasso" : "compassos"}. ${d.length ? `A conta dos tempos não fechou em ${d.length === 1 ? "1 compasso" : d.length + " compassos"}: ${d.slice(0, 12).join(", ")}${d.length > 12 ? "…" : ""}. Confira pelo desenho.` : "Os tempos fecharam em todos os compassos. Mesmo assim, compare com o original."}${o.corte ? ` Li só as primeiras ${o.corte} páginas.` : ""}`;
      return [[nm + ".musicxml", new Blob([o.xml()], { type: "application/vnd.recordare.musicxml+xml" })], [nm + ".mid", new Blob([o.midi()], { type: "audio/midi" })]];
    },
    async imgconv() {
      const fmt = cv.opt.fmt || "image/jpeg", q = +(cv.opt.q || 82) / 100, mw = +(cv.opt.max || 0) || 100000, ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[fmt], list = []; let before = 0, after = 0;
      for (let i = 0; i < cv.files.length; i++) { prog(`Imagem ${i + 1} de ${cv.files.length}…`); const r = await imgToJpegBytes(cv.files[i], mw, q, fmt); before += cv.files[i].size; after += r.blob.size; list.push([`${baseName(cv.files[i])}.${ext}`, r.blob]) }
      cv.note = `Total: ${pkSize(before)} → ${pkSize(after)}.`;
      return list.length > 1 ? [["imagens-convertidas.zip", await zipBlobs(list)], ...list] : list;
    },
  };
  /* ---- tela ---- */
  function home(el) {
    para(); cv.tool = null; cv.files = []; cv.out = null; pkNav();
    el.innerHTML = `<div class="cvt">${["PDF", "Imagem", "Texto", "Música", "Áudio"].map(g => `<section class="cvt-g"><h3 class="pk-h3">${g}</h3><div class="cvt-grid">${TOOLS.filter(t => t.g === g).map(t => `<button class="cvt-card" data-cv-tool="${t.id}"><i aria-hidden="true">${t.i}</i><b>${esc(t.n)}</b></button>`).join("")}</div></section>`).join("")}<p class="muted cvt-note">Tudo é feito no seu aparelho. Seus arquivos não são enviados para nenhum site.</p></div>`;
  }
  function opts() {
    const t = cv.tool, o = cv.opt, sel = (k, arr) => `<select data-cv-opt="${k}">${arr.map(([v, n]) => `<option value="${v}"${(o[k] || arr[0][0]) === v ? " selected" : ""}>${n}</option>`).join("")}</select>`;
    if (t === "img2pdf") return `<label>Página ${sel("size", [["a4", "A4"], ["fit", "Do tamanho da imagem"]])}</label><label>Margem ${sel("margin", [["20", "Pequena"], ["0", "Sem margem"], ["40", "Normal"]])}</label>`;
    if (t === "split") return `<label>Modo ${sel("mode", [["range", "Escolher páginas"], ["all", "Separar todas"]])}</label>${(o.mode || "range") === "range" ? `<label>Páginas <input data-cv-opt="range" value="${esc(o.range || "")}" placeholder="ex.: 1-3, 5"></label>` : ""}`;
    if (t === "nums") return `<label>Lugar ${sel("pos", [["bc", "Embaixo, no meio"], ["br", "Embaixo, à direita"], ["bl", "Embaixo, à esquerda"], ["tc", "Em cima, no meio"], ["tr", "Em cima, à direita"]])}</label><label>Formato ${sel("modo", [["n", "1"], ["de", "1 de 10"]])}</label><label>Começar em <input data-cv-opt="ini" inputmode="numeric" value="${esc(o.ini || "1")}"></label><label>Primeira página ${sel("capa", [["nao", "Numerar também"], ["sim", "É a capa, não numerar"]])}</label>`;
    if (t === "marca") return `<label class="lg">Texto <input data-cv-opt="txt" maxlength="60" value="${esc(o.txt || "")}" placeholder="ex.: Rascunho"></label><label>Direção ${sel("dir", [["d", "Inclinada"], ["h", "Reta"]])}</label><label>Cor ${sel("cor", [["c", "Cinza"], ["v", "Vermelha"], ["a", "Azul"]])}</label><label>Força <input type="range" min="5" max="60" data-cv-opt="op" value="${o.op || 20}"> <output>${o.op || 20}%</output></label>`;
    if (t === "partitura") return `<label>Velocidade <input data-cv-opt="bpm" inputmode="numeric" maxlength="3" value="${esc(o.bpm || "")}" placeholder="auto"></label><p class="muted">Lê partitura impressa e nítida e transforma em MusicXML e MIDI. Pode errar notas: confira o resultado antes de estudar. Escrita à mão, cifra e tablatura não funcionam.</p>`;
    if (t === "compress") return `<label>Nível ${sel("level", [["media", "Médio (recomendado)"], ["alta", "Leve (mais qualidade)"], ["forte", "Forte (menor arquivo)"]])}</label><p class="muted">As páginas viram imagem: o texto deixa de ser selecionável.</p>`;
    if (t === "pdf2img") return `<label>Formato ${sel("fmt", [["jpg", "JPG"], ["png", "PNG"]])}</label>`;
    if (t === "imgconv") return `<label>Formato ${sel("fmt", [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WEBP"]])}</label><label>Qualidade <input type="range" min="40" max="100" data-cv-opt="q" value="${o.q || 82}"> <output>${o.q || 82}%</output></label><label>Largura máxima ${sel("max", [["0", "Original"], ["2048", "2048 px"], ["1280", "1280 px"], ["800", "800 px"]])}</label>`;
    if (t === "vid2mp3") return `<label>Início <input data-cv-opt="ini" value="${esc(o.ini || "")}" placeholder="0:00"></label><label>Fim <input data-cv-opt="fim" value="${esc(o.fim || "")}" placeholder="até o fim"></label><label>Qualidade ${sel("kbps", [["192", "Alta (192 kbps)"], ["128", "Normal (128 kbps)"], ["320", "Máxima (320 kbps)"], ["96", "Leve (96 kbps)"]])}</label><label>Canais ${sel("ch", [["2", "Estéreo"], ["1", "Mono (menor)"]])}</label><label>Volume <input type="range" min="50" max="200" step="10" data-cv-opt="vol" value="${o.vol || 100}"> <output>${o.vol || 100}%</output></label><p class="muted">Use só vídeos seus ou que você tem direito de usar.</p>`;
    if (t === "txt2pdf") return `<label>Nome <input data-cv-opt="name" value="${esc(o.name || "texto")}"></label><label>Letra ${sel("fs", [["12", "12"], ["11", "11"], ["14", "14"], ["16", "16"]])}</label>`;
    return "";
  }
  function tool(el) {
    const t = T(); para(); pkNav("Conversor", () => home($("#pk-root")), t.n); cv.sc = []; cv.si = 0; cv.sg = null; cv.buf = null; cv.sel = [];
    el.innerHTML = `<div class="cvt">
      ${t.id === "txt2pdf" ? `<textarea id="cv-txt" class="cv-txt" rows="12" placeholder="Digite ou cole o texto aqui…"></textarea>` : `<div class="cv-drop" id="cv-drop" data-cv="pick" role="button" tabindex="0"><span>${t.id === "scan" ? "📷" : "📂"}</span><b>${t.id === "scan" ? "Tirar foto da folha" : t.multi ? "Escolha os arquivos" : "Escolha o arquivo"}</b><small>${t.id === "scan" ? "uma foto por página" : "ou arraste para cá"}</small></div>${t.id === "scan" ? `<button class="btn ghost sm cv-gal" data-cv="galeria">Escolher da galeria</button>` : ""}`}
      <div id="cv-files" class="cv-files"></div><div id="cv-pages"></div><div class="cv-opts" id="cv-opts">${opts()}</div><p class="cv-err" id="cv-err" role="alert" hidden></p>
      <div class="cv-run"><button class="btn" data-cv="run" id="cv-go">${{ merge: "Juntar", split: "Dividir", organize: "Salvar PDF", compress: "Comprimir", sign: "Salvar assinado", nums: "Numerar", marca: "Aplicar", scan: "Gerar PDF", vid2mp3: "Gerar MP3" }[t.id] || "Converter"}</button><span id="cv-prog" class="muted"></span></div><div id="cv-out"></div></div>`;
    files();
    const dz = $("#cv-drop"); if (dz) { dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("on") }); dz.addEventListener("dragleave", () => dz.classList.remove("on")); dz.addEventListener("drop", e => { e.preventDefault(); dz.classList.remove("on"); add([...e.dataTransfer.files]) }) }
  }
  function diz(m, campo) { const e = $("#cv-err"); document.querySelectorAll(".cv-ruim").forEach(x => x.classList.remove("cv-ruim")); if (!e) return; e.hidden = !m; e.textContent = m || ""; if (!m) return; const c = campo === "txt" && $("#cv-txt") ? $("#cv-txt") : campo && document.querySelector(`[data-cv-opt="${campo}"]`); if (c) { c.classList.add("cv-ruim"); (c.closest("label") || c).after(e); c.focus({ preventScroll: true }) } e.scrollIntoView({ block: "center", behavior: "smooth" }) }
  function files() {
    const b = $("#cv-files"); if (!b) return; if (cv.tool === "scan") { const g = $("#cv-go"); if (g) g.disabled = !cv.sc.length; return }
    b.innerHTML = cv.files.map((f, i) => `<div class="cv-f">${f._mini ? `<img src="${f._mini}" alt="">` : `<span>${/pdf/i.test(f.type) || /\.pdf$/i.test(f.name) ? "📕" : /image/.test(f.type) ? "🖼️" : /video/.test(f.type) ? "🎬" : /audio/.test(f.type) ? "🎵" : "📘"}</span>`}<b>${esc(f.name)}</b><small>${f._pg ? f._pg + " pág. · " : ""}${pkSize(f.size)}</small>${T().multi && cv.files.length > 1 ? `<button class="iconbtn" data-cv-up="${i}" aria-label="Subir">↑</button><button class="iconbtn" data-cv-dn="${i}" aria-label="Descer">↓</button>` : ""}<button class="iconbtn" data-cv-rm="${i}" aria-label="Tirar">✕</button></div>`).join("");
    const g = $("#cv-go"); if (g) g.disabled = cv.tool !== "txt2pdf" && !cv.files.length;
  }
  async function add(list) {
    const t = T(); list = list.filter(f => !t.acc || t.acc.split(",").some(a => a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1)) : a.startsWith(".") ? f.name.toLowerCase().endsWith(a) : f.type === a));
    if (!list.length) { toast("Esse tipo de arquivo não serve aqui."); return }
    cv.files = t.multi ? [...cv.files, ...list] : [list[0]]; cv.out = null; const o = $("#cv-out"); if (o) o.innerHTML = ""; diz(""); if (cv.tool === "vid2mp3") { cv.opt.ini = cv.opt.fim = ""; const q = $("#cv-opts"); if (q) q.innerHTML = opts() } cv.sel = []; cv.sg = null; files();
    if (/^(organize|split|sign)$/.test(cv.tool)) thumbs(); else if (cv.tool === "vid2mp3") onda(); else if (cv.tool === "merge" || cv.tool === "img2pdf") minis();
  }
  /* prévia da primeira página de cada arquivo */
  async function minis() { for (const f of cv.files) { if (f._mini) continue; try { if (/^image/.test(f.type)) { const r = await imgToJpegBytes(f, 120, .7); f._mini = URL.createObjectURL(r.blob) } else { const d = await pdfjsDoc(f), r = await renderPage(d, 1, .22, "image/jpeg", .7); f._pg = d.numPages; f._mini = URL.createObjectURL(r.blob) } if (cv.files.includes(f)) files() } catch (e) { f._mini = f._mini || "" } } }
  const faixa = a => { a = [...a].sort((x, y) => x - y); const o = []; for (let i = 0; i < a.length; i++) { let j = i; while (a[j + 1] === a[j] + 1) j++; o.push(j > i ? `${a[i]}-${a[j]}` : a[i]); i = j } return o.join(", ") };
  function splitUI() { const b = $("#cv-pages"); if (!b) return; if (cv.opt.mode === "all") { b.innerHTML = `<p class="muted">As ${cv.pages.length} páginas viram arquivos separados.</p>`; return } const S = parseRange(cv.opt.range || "", cv.pages.length); b.innerHTML = `<p class="muted cv-dica">Toque nas páginas que você quer tirar.</p><div class="cv-pgs">${cv.pages.map(p => `<button class="cv-pg${S.includes(p.n) ? " on" : ""}" data-cv-sp="${p.n}" aria-pressed="${S.includes(p.n)}"><div class="cv-pi"><img src="${p.url}" alt=""></div><small>Pág. ${p.n}</small></button>`).join("")}</div>` }
  async function thumbs() {
    const box = $("#cv-pages"); if (!box || !cv.files[0]) return; box.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Lendo as páginas…</div>`;
    try {
      const doc = await pdfjsDoc(cv.files[0]); cv.pages = [];
      for (let i = 1; i <= doc.numPages; i++) { const r = await renderPage(doc, i, cv.tool === "sign" ? 1.1 : .35, "image/jpeg", .7); cv.pages.push({ n: i, rot: 0, del: false, url: URL.createObjectURL(r.blob) }) }
      if (cv.tool === "split") splitUI(); else if (cv.tool === "sign") assUI(); else paintPages();
    } catch (e) { cv.pages = []; box.innerHTML = `<p class="cv-err">${esc(e.claro ? e.message : "Não consegui ler esse PDF.")}</p>` }
  }
  function paintPages() {
    const box = $("#cv-pages"); if (!box) return;
    box.innerHTML = `<div class="cv-pgtools"><button class="btn ghost sm" data-cv="rotall">⟳ Girar todas</button><small class="muted">${cv.pages.filter(p => !p.del).length} de ${cv.pages.length} páginas</small></div><div class="cv-pgs">${cv.pages.map((p, i) => `<div class="cv-pg${p.del ? " del" : ""}"><div class="cv-pi"><img src="${p.url}" alt="" style="transform:rotate(${p.rot}deg)"></div><small>Pág. ${p.n}</small><div class="cv-pb"><button data-cv-pg="l:${i}" title="Mover para a esquerda">◀</button><button data-cv-pg="r:${i}" title="Girar">⟳</button><button data-cv-pg="d:${i}" title="${p.del ? "Trazer de volta" : "Apagar"}">${p.del ? "↩" : "🗑"}</button><button data-cv-pg="m:${i}" title="Mover para a direita">▶</button></div></div>`).join("")}</div>`;
  }
  async function run() {
    if (cv.busy) return; const t = T(); para(); diz(""); if (!/^(txt2pdf|scan)$/.test(cv.tool) && !cv.files.length) { toast("Escolha o arquivo primeiro."); return }
    cv.busy = true; cv.note = ""; cv.text = ""; if (cv.audio) { URL.revokeObjectURL(cv.audio); cv.audio = "" } const g = $("#cv-go"); if (g) g.disabled = true; prog("Preparando…");
    try {
      cv.out = await RUN[t.id](); prog("");
      const o = $("#cv-out"); if (!o) return;
      const main = cv.out[0], extra = cv.out.slice(1);
      o.innerHTML = `<div class="cv-done"><b>✅ Pronto!</b>${cv.note ? `<p class="muted">${esc(cv.note)}</p>` : ""}
        ${`<div class="cv-res"><span>${/zip$/.test(main[0]) ? "🗜️" : /pdf$/.test(main[0]) ? "📕" : /(txt|xml)$/.test(main[0]) ? "📄" : /(mp3|wav)$/.test(main[0]) ? "🎵" : "🖼️"}</span><b>${esc(main[0])}</b><small>${pkSize(main[1].size)}</small></div>${cv.audio ? `<audio class="cv-aud" src="${cv.audio}" controls></audio>` : ""}<div class="cg-menu-a"><button class="btn" data-cv-dl="0">⬇️ Baixar</button><button class="btn ghost" data-cv-drive="0">☁️ Salvar no Drive</button><button class="btn ghost" data-cv="enviar">Enviar</button></div>`}
        ${t.id === "partitura" ? `<button class="btn cv-pno" data-cv="piano">Abrir no Piano</button><h3 class="pk-h3">Confira as notas</h3><p class="muted cv-dica">Arraste para o lado para ver a folha toda.</p><div class="cv-pts" id="cv-pts"></div>` : ""}${cv.text ? `<textarea class="cv-txt" rows="8" readonly>${esc(cv.text.slice(0, 100000))}</textarea><button class="btn ghost sm" data-cv="copy">📋 Copiar texto</button>` : ""}
        ${extra.length ? `<details class="cv-more"><summary>${/^(word2pdf|partitura)$/.test(t.id) ? "Outros formatos" : "Baixar um por um"} (${extra.length})</summary>${extra.map((x, i) => `<button class="pk-chip" data-cv-dl="${i + 1}">⬇️ ${esc(x[0])}</button>`).join("")}</details>` : ""}</div>`;
      if (t.id === "partitura") { const b = $("#cv-pts"); for (let i = 0; i < Math.min(8, cv.pt.pgs.length); i++) { const c = PARTITURA.confere(cv.pt, i); c.setAttribute("role", "img"); c.setAttribute("aria-label", `Página ${i + 1} com o nome das notas lidas`); const q = document.createElement("div"); q.tabIndex = 0; q.appendChild(c); b.appendChild(q) } }
      o.scrollIntoView({ behavior: "smooth", block: t.id === "partitura" ? "start" : "nearest" });
    } catch (e) { console.error(e); prog(""); diz(e.claro || /^Não consegui baixar/.test(e.message) ? e.message : "Não deu para converter esse arquivo. Confira se ele abre normalmente no seu aparelho.", e.campo) }
    finally { cv.busy = false; const g2 = $("#cv-go"); if (g2) g2.disabled = false }
  }
  function mount(el, sub) { home(el); if (sub && TOOLS.some(t => t.id === sub)) { cv.tool = sub; cv.opt = {}; tool(el) } }
  document.addEventListener("click", async e => {
    if (!$(".cvt")) return; let b; const el = $("#pk-root");
    if ((b = e.target.closest("[data-cv-tool]"))) { cv.tool = b.dataset.cvTool; cv.opt = {}; cv.files = []; cv.out = null; cv.pages = []; tool(el); return }
    if ((b = e.target.closest("[data-cv-rm]"))) { cv.files.splice(+b.dataset.cvRm, 1); files(); if (!T().multi) { para(); const p = $("#cv-pages"); if (p) p.innerHTML = "" } return }
    if ((b = e.target.closest("[data-cv-sp]"))) { const n = +b.dataset.cvSp, S = parseRange(cv.opt.range || "", cv.pages.length); cv.opt.range = faixa(S.includes(n) ? S.filter(x => x !== n) : [...S, n]); const o = $("#cv-opts"); if (o) o.innerHTML = opts(); diz(""); splitUI(); return }
    if ((b = e.target.closest("[data-cv-sf]"))) { cv.sc[cv.si].f = b.dataset.cvSf; scUI(); return }
    if ((b = e.target.closest("[data-cv-si]"))) { cv.si = +b.dataset.cvSi; scUI(); return }
    if ((b = e.target.closest("[data-cv-up]"))) { const i = +b.dataset.cvUp; if (i > 0) [cv.files[i - 1], cv.files[i]] = [cv.files[i], cv.files[i - 1]]; files(); return }
    if ((b = e.target.closest("[data-cv-dn]"))) { const i = +b.dataset.cvDn; if (i < cv.files.length - 1) [cv.files[i + 1], cv.files[i]] = [cv.files[i], cv.files[i + 1]]; files(); return }
    if ((b = e.target.closest("[data-cv-dl]"))) { const x = cv.out && cv.out[+b.dataset.cvDl]; if (x) pkDownload(x[1], x[0]); return }
    if ((b = e.target.closest("[data-cv-drive]"))) { const x = cv.out && cv.out[+b.dataset.cvDrive]; if (x) pkSaveDrive(x[1], x[0], "Conversões"); return }
    if ((b = e.target.closest("[data-cv-pg]"))) {
      const [a, s] = b.dataset.cvPg.split(":"), i = +s, P = cv.pages;
      if (a === "r") P[i].rot = (P[i].rot + 90) % 360; else if (a === "d") P[i].del = !P[i].del; else if (a === "l" && i > 0) [P[i - 1], P[i]] = [P[i], P[i - 1]]; else if (a === "m" && i < P.length - 1) [P[i + 1], P[i]] = [P[i], P[i + 1]];
      paintPages(); return;
    }
    if ((b = e.target.closest("[data-cv]"))) {
      const a = b.dataset.cv;
      if (a === "back") home(el);
      else if (a === "pick" || a === "galeria") { if (cv.tool === "scan") { if (a === "pick") { const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.setAttribute("capture", "environment"); i.onchange = () => scAdd([...i.files]); i.click() } else scAdd(await pkPick("image/*", true)) } else add(await pkPick(T().acc, T().multi)) }
      else if (a === "ouvir") ouvir(); else if (a === "assina") assPad(); else if (a === "assv" || a === "assn") { cv.sg.p += a === "assn" ? 1 : -1; assUI() }
      else if (a === "scdel") { cv.sc.splice(cv.si, 1); cv.si = Math.max(0, cv.si - 1); scUI(); files() }
      else if (a === "scgira") { const p = cv.sc[cv.si], c = document.createElement("canvas"); c.width = p.c.height; c.height = p.c.width; const x = c.getContext("2d"); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(p.c, 0, 0); p.c = c; const g = p.q.map(z => ({ x: 1 - z.y, y: z.x })); p.q = [g[3], g[0], g[1], g[2]]; scUI() }
      else if (a === "scver") modalShell(`<h2>Página ${cv.si + 1}</h2><img class="pk-outimg" alt="Página digitalizada" src="${recorta(cv.sc[cv.si], 1200).toDataURL("image/jpeg", .85)}">`)
      else if (a === "enviar") { const x = cv.out && cv.out[0]; if (x) PKU.enviarArq("arquivo", x[1], x[0]) }
      else if (a === "run") run(); else if (a === "piano") { window.PN_ENTRA = { n: cv.pt.nome, xml: cv.pt.xml() }; location.hash = "#pacote/piano" }
      else if (a === "rotall") { cv.pages.forEach(p => p.rot = (p.rot + 90) % 360); paintPages() }
      else if (a === "copy") { (navigator.clipboard ? navigator.clipboard.writeText(cv.text) : Promise.reject()).then(() => toast("📋 Texto copiado."), () => toast("Selecione o texto e copie.")) }
    }
  });
  const setOpt = e => { const t = e.target.closest && e.target.closest("[data-cv-opt]"); if (!t || !$(".cvt")) return; cv.opt[t.dataset.cvOpt] = t.value; if (t.classList.contains("cv-ruim")) diz(""); if (cv.tool === "split" && cv.pages.length) splitUI(); if (cv.tool === "vid2mp3") corte(); if (t.type === "range" && t.nextElementSibling) t.nextElementSibling.textContent = t.value + "%"; if (t.tagName === "SELECT") { const o = $("#cv-opts"); if (o) o.innerHTML = opts() } };
  document.addEventListener("input", setOpt); document.addEventListener("change", setOpt);
  document.addEventListener("input", e => {
    const t = e.target; if (!$(".cvt") || !t.matches) return;
    if (t.id === "cv-wa" || t.id === "cv-wb") { const D = cv.buf.duration, v = +t.value / 1000 * D, i = tempo(cv.opt.ini) || 0, f = tempo(cv.opt.fim) || D; para(); if (t.id === "cv-wa") cv.opt.ini = relogio(Math.min(v, f - .5)); else cv.opt.fim = relogio(Math.max(v, i + .5)); for (const k of ["ini", "fim"]) { const c = document.querySelector(`[data-cv-opt="${k}"]`); if (c) c.value = cv.opt[k] || "" } corte() }
    else if (t.hasAttribute("data-cv-sw")) { cv.sg.w = +t.value / 100; assPos() } else if (t.hasAttribute("data-cv-st")) cv.sg.todas = t.checked;
  });
  /* arrastar cantos da folha e a assinatura */
  let puxa = null;
  document.addEventListener("pointerdown", e => { if (!$(".cvt") || !e.target.closest) return; const q = e.target.closest("[data-cq]"), a = e.target.closest("#cv-assi"); if (q) puxa = { q: +q.dataset.cq, r: $("#cv-sc").getBoundingClientRect() }; else if (a) puxa = { a: 1, r: $("#cv-ass").getBoundingClientRect(), x: e.clientX, y: e.clientY, sx: cv.sg.x, sy: cv.sg.y }; else return; e.preventDefault(); e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId) });
  document.addEventListener("pointermove", e => { if (!puxa) return; const r = puxa.r, L = v => Math.max(0, Math.min(1, v)); if (puxa.a) { cv.sg.x = Math.max(-.05, Math.min(.97, puxa.sx + (e.clientX - puxa.x) / r.width)); cv.sg.y = Math.max(-.05, Math.min(.97, puxa.sy + (e.clientY - puxa.y) / r.height)); assPos() } else { const y0 = r.top, z = cv.sc[cv.si].q[puxa.q]; z.x = L((e.clientX - r.left) / r.width); z.y = L((e.clientY - y0) / r.height); scPos() } });
  const solta = () => { puxa = null }; document.addEventListener("pointerup", solta); document.addEventListener("pointercancel", solta);
  document.addEventListener("keydown", e => { const q = e.target.closest && e.target.closest("[data-cq]"); if (q && /^Arrow/.test(e.key)) { e.preventDefault(); const z = cv.sc[cv.si].q[+q.dataset.cq], d = .01; if (e.key === "ArrowLeft") z.x -= d; if (e.key === "ArrowRight") z.x += d; if (e.key === "ArrowUp") z.y -= d; if (e.key === "ArrowDown") z.y += d; z.x = Math.max(0, Math.min(1, z.x)); z.y = Math.max(0, Math.min(1, z.y)); scPos() } else if ((e.key === "Enter" || e.key === " ") && e.target.id === "cv-drop") { e.preventDefault(); e.target.click() } });
  PK.conv = { mount, stop() { para(); cv.pages.forEach(p => p.url && URL.revokeObjectURL(p.url)) } };
})();
