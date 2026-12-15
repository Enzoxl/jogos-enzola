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
  const TOOLS = [
    { id: "img2pdf", e: "🖼️➜📕", n: "Imagens para PDF", d: "Junte fotos (JPG, PNG, WEBP) num PDF.", acc: "image/*", multi: 1 },
    { id: "merge", e: "📕➕📕", n: "Juntar PDFs", d: "Vários PDFs viram um só, na ordem que você quiser.", acc: ".pdf,application/pdf", multi: 1 },
    { id: "split", e: "✂️", n: "Dividir PDF", d: "Tire só as páginas que quiser ou separe todas.", acc: ".pdf,application/pdf" },
    { id: "organize", e: "🔃", n: "Organizar e girar páginas", d: "Gire, apague e mude a ordem das páginas.", acc: ".pdf,application/pdf" },
    { id: "compress", e: "🗜️", n: "Comprimir PDF", d: "Deixe o PDF mais leve para mandar no WhatsApp.", acc: ".pdf,application/pdf" },
    { id: "pdf2img", e: "📕➜🖼️", n: "PDF para imagens", d: "Cada página vira uma foto JPG ou PNG.", acc: ".pdf,application/pdf" },
    { id: "pdf2txt", e: "📕➜📄", n: "PDF para texto", d: "Copie o texto de um PDF.", acc: ".pdf,application/pdf" },
    { id: "word2pdf", e: "📘➜📕", n: "Word para PDF", d: "Converta .docx em PDF (ou em texto).", acc: ".docx" },
    { id: "txt2pdf", e: "📝➜📕", n: "Texto para PDF", d: "Digite ou cole um texto e gere um PDF.", acc: "" },
    { id: "vid2mp3", e: "🎬➜🎵", n: "Extrair áudio de vídeo (MP3)", d: "Tire a música ou a fala de um vídeo seu e salve em MP3. Dá para cortar o trecho.", acc: "video/*,audio/*,.mp4,.mov,.webm,.m4a" },
    { id: "imgconv", e: "🔄", n: "Converter e diminuir imagens", d: "JPG ⇄ PNG ⇄ WEBP, mudar tamanho e qualidade.", acc: "image/*", multi: 1 },
  ];
  const cv = { tool: null, files: [], out: null, busy: false, pages: [], opt: {} };
  const T = () => TOOLS.find(t => t.id === cv.tool);
  const baseName = f => (f && f.name ? f.name.replace(/\.[^.]+$/, "") : "arquivo");
  /* ---- utilidades ---- */
  async function imgToJpegBytes(file, maxW = 3000, q = .9, type = "image/jpeg") {
    const url = URL.createObjectURL(file); try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, maxW / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      const x = c.getContext("2d"); if (type === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height) } x.drawImage(im, 0, 0, c.width, c.height);
      const b = await new Promise(r => c.toBlob(r, type, q)); return { bytes: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height, blob: b };
    } finally { URL.revokeObjectURL(url) }
  }
  async function pdfjsDoc(file) { const pj = await lib("pdfjs"); return pj.getDocument({ data: new Uint8Array(await pkRead(file)) }).promise }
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
  const RUN = {
    async img2pdf() {
      const { PDFDocument } = await lib("pdflib"), doc = await PDFDocument.create(), size = cv.opt.size || "a4", m = +(cv.opt.margin || 20);
      for (let i = 0; i < cv.files.length; i++) {
        prog(`Imagem ${i + 1} de ${cv.files.length}…`); const f = cv.files[i];
        let img; if (/jpe?g/i.test(f.type)) img = await doc.embedJpg(new Uint8Array(await pkRead(f))); else if (/png/i.test(f.type)) img = await doc.embedPng(new Uint8Array(await pkRead(f))); else img = await doc.embedJpg((await imgToJpegBytes(f)).bytes);
        if (size === "fit") { const pg = doc.addPage([img.width + m * 2, img.height + m * 2]); pg.drawImage(img, { x: m, y: m, width: img.width, height: img.height }) }
        else { const land = img.width > img.height, W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89, k = Math.min((W - m * 2) / img.width, (H - m * 2) / img.height), w = img.width * k, h = img.height * k, pg = doc.addPage([W, H]); pg.drawImage(img, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h }) }
      }
      return [[(cv.files.length === 1 ? baseName(cv.files[0]) : "imagens") + ".pdf", pdfBlob(await doc.save())]];
    },
    async merge() {
      const { PDFDocument } = await lib("pdflib"), out = await PDFDocument.create();
      for (let i = 0; i < cv.files.length; i++) { prog(`PDF ${i + 1} de ${cv.files.length}…`); const src = await PDFDocument.load(await pkRead(cv.files[i]), { ignoreEncryption: true }); (await out.copyPages(src, src.getPageIndices())).forEach(p => out.addPage(p)) }
      return [["pdf-juntado.pdf", pdfBlob(await out.save())]];
    },
    async split() {
      const { PDFDocument } = await lib("pdflib"), src = await PDFDocument.load(await pkRead(cv.files[0]), { ignoreEncryption: true }), n = src.getPageCount(), nm = baseName(cv.files[0]);
      if (cv.opt.mode === "all") {
        const list = []; for (let i = 0; i < n; i++) { prog(`Página ${i + 1} de ${n}…`); const d = await PDFDocument.create(); d.addPage((await d.copyPages(src, [i]))[0]); list.push([`${nm}-pagina-${i + 1}.pdf`, pdfBlob(await d.save())]) }
        return list.length > 1 ? [[nm + "-paginas.zip", await zipBlobs(list)], ...list] : list;
      }
      const pg = parseRange(cv.opt.range || "", n); if (!pg.length) throw new Error(`Diga quais páginas (o PDF tem ${n}). Ex.: 1-3, 5`);
      const d = await PDFDocument.create(); (await d.copyPages(src, pg.map(x => x - 1))).forEach(p => d.addPage(p));
      return [[`${nm}-paginas-${pg.length > 3 ? pg[0] + "-" + pg[pg.length - 1] : pg.join("-")}.pdf`, pdfBlob(await d.save())]];
    },
    async organize() {
      const { PDFDocument, degrees } = await lib("pdflib"), src = await PDFDocument.load(await pkRead(cv.files[0]), { ignoreEncryption: true }), keep = cv.pages.filter(p => !p.del);
      if (!keep.length) throw new Error("Você apagou todas as páginas.");
      const d = await PDFDocument.create(), cp = await d.copyPages(src, keep.map(p => p.n - 1));
      cp.forEach((p, i) => { const r = (p.getRotation().angle + keep[i].rot) % 360; p.setRotation(degrees(r)); d.addPage(p) });
      return [[baseName(cv.files[0]) + "-organizado.pdf", pdfBlob(await d.save())]];
    },
    async compress() {
      const { PDFDocument } = await lib("pdflib"), doc = await pdfjsDoc(cv.files[0]), out = await PDFDocument.create(), lv = { alta: [1.6, .72], media: [1.25, .6], forte: [1, .45] }[cv.opt.level || "media"];
      for (let i = 1; i <= doc.numPages; i++) { prog(`Página ${i} de ${doc.numPages}…`); const r = await renderPage(doc, i, lv[0], "image/jpeg", lv[1]); const img = await out.embedJpg(new Uint8Array(await r.blob.arrayBuffer())); const pg = out.addPage([r.w, r.h]); pg.drawImage(img, { x: 0, y: 0, width: r.w, height: r.h }); r.canvas.width = 0 }
      const b = pdfBlob(await out.save()), before = cv.files[0].size;
      cv.note = b.size < before ? `De ${pkSize(before)} para ${pkSize(b.size)} (−${Math.round((1 - b.size / before) * 100)}%).` : `Este PDF já estava leve (${pkSize(before)}). Tente o nível “Forte”.`;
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
      cv.note = "Toque em “Gerar PDF” e, na janela que abrir, escolha “Salvar como PDF”.";
      return [[baseName(cv.files[0]) + ".txt", new Blob([txt], { type: "text/plain;charset=utf-8" })], [baseName(cv.files[0]) + ".html", new Blob([`<!doctype html><meta charset="utf-8"><body style="font-family:Arial;max-width:800px;margin:auto">${r.value}</body>`], { type: "text/html" })]];
    },
    async txt2pdf() {
      const { PDFDocument, StandardFonts, rgb } = await lib("pdflib"), txt = ($("#cv-txt") || {}).value || ""; if (!txt.trim()) throw new Error("Escreva ou cole algum texto.");
      const doc = await PDFDocument.create(), font = await doc.embedFont(StandardFonts.Helvetica), size = +(cv.opt.fs || 12), W = 595.28, H = 841.89, M = 56, lh = size * 1.45;
      const safe = s => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, "-").replace(/…/g, "...").split("").map(ch => { try { font.encodeText(ch); return ch } catch (e) { return "?" } }).join("");
      let pg = doc.addPage([W, H]), y = H - M;
      for (const para of txt.split(/\r?\n/)) {
        const words = safe(para).split(" "); let line = "";
        const flush = l => { if (y < M) { pg = doc.addPage([W, H]); y = H - M } pg.drawText(l, { x: M, y, size, font, color: rgb(.07, .07, .1) }); y -= lh };
        if (!para.trim()) { y -= lh; continue }
        for (const w of words) { const t = line ? line + " " + w : w; if (font.widthOfTextAtSize(t, size) > W - M * 2 && line) { flush(line); line = w } else line = t }
        if (line) flush(line);
      }
      return [[pkSafeName(cv.opt.name || "texto") + ".pdf", pdfBlob(await doc.save())]];
    },
    /* extrai o áudio de um vídeo (ou áudio) que a pessoa já tem no aparelho e gera MP3 — tudo no próprio aparelho */
    async vid2mp3() {
      const f = cv.files[0]; if (!f) throw new Error("Escolha um vídeo.");
      if (f.size > 300 * 1024 * 1024) throw new Error("Arquivo grande demais (máximo 300 MB).");
      prog("Lendo o vídeo…"); const AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
      let buf; try { buf = await ac.decodeAudioData(await pkRead(f)) } catch (e) { ac.close && ac.close(); throw new Error("Não achei áudio nesse arquivo (ou o formato não é suportado pelo navegador). Tente um MP4.") }
      ac.close && ac.close();
      const sr = buf.sampleRate, a0 = Math.max(0, +(cv.opt.ini || 0)), a1 = Math.min(buf.duration, +(cv.opt.fim || 0) || buf.duration);
      if (a1 - a0 < .5) throw new Error("O trecho escolhido ficou curto demais. Confira o começo e o fim.");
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
    async imgconv() {
      const fmt = cv.opt.fmt || "image/jpeg", q = +(cv.opt.q || 82) / 100, mw = +(cv.opt.max || 0) || 100000, ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[fmt], list = []; let before = 0, after = 0;
      for (let i = 0; i < cv.files.length; i++) { prog(`Imagem ${i + 1} de ${cv.files.length}…`); const r = await imgToJpegBytes(cv.files[i], mw, q, fmt); before += cv.files[i].size; after += r.blob.size; list.push([`${baseName(cv.files[i])}.${ext}`, r.blob]) }
      cv.note = `Total: ${pkSize(before)} → ${pkSize(after)}.`;
      return list.length > 1 ? [["imagens-convertidas.zip", await zipBlobs(list)], ...list] : list;
    },
  };
  /* ---- tela ---- */
  function home(el) {
    cv.tool = null; cv.files = []; cv.out = null;
    el.innerHTML = `<div class="cvt"><p class="muted cvt-note">🔒 Tudo é feito no seu aparelho: seus arquivos não são enviados para nenhum site.</p><div class="cvt-grid">${TOOLS.map(t => `<button class="cvt-card" data-cv-tool="${t.id}"><span>${t.e}</span><b>${esc(t.n)}</b><small>${esc(t.d)}</small></button>`).join("")}</div></div>`;
  }
  function opts() {
    const t = cv.tool, o = cv.opt, sel = (k, arr) => `<select data-cv-opt="${k}">${arr.map(([v, n]) => `<option value="${v}"${(o[k] || arr[0][0]) === v ? " selected" : ""}>${n}</option>`).join("")}</select>`;
    if (t === "img2pdf") return `<label>Página ${sel("size", [["a4", "A4"], ["fit", "Do tamanho da imagem"]])}</label><label>Margem ${sel("margin", [["20", "Pequena"], ["0", "Sem margem"], ["40", "Normal"]])}</label>`;
    if (t === "split") return `<label>Modo ${sel("mode", [["range", "Escolher páginas"], ["all", "Separar todas"]])}</label>${(o.mode || "range") === "range" ? `<label>Páginas <input data-cv-opt="range" value="${esc(o.range || "")}" placeholder="ex.: 1-3, 5"></label>` : ""}`;
    if (t === "compress") return `<label>Nível ${sel("level", [["media", "Médio (recomendado)"], ["alta", "Leve (mais qualidade)"], ["forte", "Forte (menor arquivo)"]])}</label><p class="muted">As páginas viram imagem: o texto deixa de ser selecionável.</p>`;
    if (t === "pdf2img") return `<label>Formato ${sel("fmt", [["jpg", "JPG"], ["png", "PNG"]])}</label>`;
    if (t === "imgconv") return `<label>Formato ${sel("fmt", [["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WEBP"]])}</label><label>Qualidade <input type="range" min="40" max="100" data-cv-opt="q" value="${o.q || 82}"> <output>${o.q || 82}%</output></label><label>Largura máxima ${sel("max", [["0", "Original"], ["2048", "2048 px"], ["1280", "1280 px"], ["800", "800 px"]])}</label>`;
    if (t === "vid2mp3") return `<label>Começar em (segundos) <input data-cv-opt="ini" inputmode="decimal" value="${esc(o.ini || "")}" placeholder="0"></label><label>Terminar em (segundos) <input data-cv-opt="fim" inputmode="decimal" value="${esc(o.fim || "")}" placeholder="até o fim"></label><label>Qualidade ${sel("kbps", [["192", "Alta (192 kbps)"], ["128", "Normal (128 kbps)"], ["320", "Máxima (320 kbps)"], ["96", "Leve (96 kbps)"]])}</label><label>Canais ${sel("ch", [["2", "Estéreo"], ["1", "Mono (menor)"]])}</label><label>Volume <input type="range" min="50" max="200" step="10" data-cv-opt="vol" value="${o.vol || 100}"> <output>${o.vol || 100}%</output></label><p class="muted">Use só vídeos seus ou que você tem direito de usar. Funciona com vídeos salvos no celular (MP4, MOV, WEBM).</p>`;
    if (t === "txt2pdf") return `<label>Nome <input data-cv-opt="name" value="${esc(o.name || "texto")}"></label><label>Letra ${sel("fs", [["12", "12"], ["11", "11"], ["14", "14"], ["16", "16"]])}</label>`;
    return "";
  }
  function tool(el) {
    const t = T();
    el.innerHTML = `<div class="cvt"><div class="cvt-head"><button class="btn ghost sm" data-cv="back">← Ferramentas</button><h3>${t.e} ${esc(t.n)}</h3></div>
      ${t.id === "txt2pdf" ? `<textarea id="cv-txt" class="cv-txt" rows="12" placeholder="Digite ou cole o texto aqui…"></textarea>` : `<div class="cv-drop" id="cv-drop" data-cv="pick"><span>📂</span><b>${t.multi ? "Escolha os arquivos" : "Escolha o arquivo"}</b><small>ou arraste para cá · ${esc(t.acc.replace(/image\/\*/, "imagens").replace(/,application\/pdf/, "") || "")}</small></div>`}
      <div id="cv-files" class="cv-files"></div><div class="cv-opts" id="cv-opts">${opts()}</div><div id="cv-pages"></div>
      <div class="cv-run"><button class="btn" data-cv="run" id="cv-go">${t.id === "word2pdf" ? "Converter" : "Converter"}</button><span id="cv-prog" class="muted"></span></div><div id="cv-out"></div></div>`;
    files();
    const dz = $("#cv-drop"); if (dz) { dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("on") }); dz.addEventListener("dragleave", () => dz.classList.remove("on")); dz.addEventListener("drop", e => { e.preventDefault(); dz.classList.remove("on"); add([...e.dataTransfer.files]) }) }
  }
  function files() {
    const b = $("#cv-files"); if (!b) return;
    b.innerHTML = cv.files.map((f, i) => `<div class="cv-f"><span>${/pdf/i.test(f.type) || /\.pdf$/i.test(f.name) ? "📕" : /image/.test(f.type) ? "🖼️" : /video/.test(f.type) ? "🎬" : /audio/.test(f.type) ? "🎵" : "📘"}</span><b>${esc(f.name)}</b><small>${pkSize(f.size)}</small>${T().multi && cv.files.length > 1 ? `<button class="iconbtn" data-cv-up="${i}" aria-label="Subir">↑</button><button class="iconbtn" data-cv-dn="${i}" aria-label="Descer">↓</button>` : ""}<button class="iconbtn" data-cv-rm="${i}" aria-label="Tirar">✕</button></div>`).join("");
    const g = $("#cv-go"); if (g) g.disabled = cv.tool !== "txt2pdf" && !cv.files.length;
  }
  async function add(list) {
    const t = T(); list = list.filter(f => !t.acc || t.acc.split(",").some(a => a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1)) : a.startsWith(".") ? f.name.toLowerCase().endsWith(a) : f.type === a));
    if (!list.length) { toast("Esse tipo de arquivo não serve aqui."); return }
    cv.files = t.multi ? [...cv.files, ...list] : [list[0]]; cv.out = null; const o = $("#cv-out"); if (o) o.innerHTML = ""; files();
    if (cv.tool === "organize") thumbs();
  }
  async function thumbs() {
    const box = $("#cv-pages"); if (!box || !cv.files[0]) return; box.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Lendo as páginas…</div>`;
    try {
      const doc = await pdfjsDoc(cv.files[0]); cv.pages = [];
      for (let i = 1; i <= doc.numPages; i++) { const r = await renderPage(doc, i, .35, "image/jpeg", .7); cv.pages.push({ n: i, rot: 0, del: false, url: URL.createObjectURL(r.blob) }) }
      paintPages();
    } catch (e) { box.innerHTML = `<p class="muted">Não consegui ler esse PDF (pode estar protegido por senha).</p>` }
  }
  function paintPages() {
    const box = $("#cv-pages"); if (!box) return;
    box.innerHTML = `<div class="cv-pgtools"><button class="btn ghost sm" data-cv="rotall">⟳ Girar todas</button><small class="muted">${cv.pages.filter(p => !p.del).length} de ${cv.pages.length} páginas</small></div><div class="cv-pgs">${cv.pages.map((p, i) => `<div class="cv-pg${p.del ? " del" : ""}"><div class="cv-pi"><img src="${p.url}" alt="" style="transform:rotate(${p.rot}deg)"></div><small>Pág. ${p.n}</small><div class="cv-pb"><button data-cv-pg="l:${i}" title="Mover para a esquerda">◀</button><button data-cv-pg="r:${i}" title="Girar">⟳</button><button data-cv-pg="d:${i}" title="${p.del ? "Trazer de volta" : "Apagar"}">${p.del ? "↩" : "🗑"}</button><button data-cv-pg="m:${i}" title="Mover para a direita">▶</button></div></div>`).join("")}</div>`;
  }
  async function run() {
    if (cv.busy) return; const t = T(); if (cv.tool !== "txt2pdf" && !cv.files.length) { toast("Escolha o arquivo primeiro."); return }
    cv.busy = true; cv.note = ""; cv.text = ""; if (cv.audio) { URL.revokeObjectURL(cv.audio); cv.audio = "" } const g = $("#cv-go"); if (g) g.disabled = true; prog("Preparando…");
    try {
      cv.out = await RUN[t.id](); prog("");
      const o = $("#cv-out"); if (!o) return;
      const main = cv.out[0], extra = cv.out.slice(1);
      o.innerHTML = `<div class="cv-done"><b>✅ Pronto!</b>${cv.note ? `<p class="muted">${esc(cv.note)}</p>` : ""}
        ${t.id === "word2pdf" ? `<div class="cg-menu-a"><button class="btn" data-cv="print">📕 Gerar PDF</button><button class="btn ghost" data-cv-dl="0">📄 Baixar texto</button><button class="btn ghost" data-cv-drive="1">☁️ HTML no Drive</button></div>`
          : `<div class="cv-res"><span>${/zip$/.test(main[0]) ? "🗜️" : /pdf$/.test(main[0]) ? "📕" : /txt$/.test(main[0]) ? "📄" : /(mp3|wav)$/.test(main[0]) ? "🎵" : "🖼️"}</span><b>${esc(main[0])}</b><small>${pkSize(main[1].size)}</small></div>${cv.audio ? `<audio class="cv-aud" src="${cv.audio}" controls></audio>` : ""}<div class="cg-menu-a"><button class="btn" data-cv-dl="0">⬇️ Baixar</button><button class="btn ghost" data-cv-drive="0">☁️ Salvar no Drive</button></div>`}
        ${cv.text ? `<textarea class="cv-txt" rows="8" readonly>${esc(cv.text.slice(0, 100000))}</textarea><button class="btn ghost sm" data-cv="copy">📋 Copiar texto</button>` : ""}
        ${extra.length && t.id !== "word2pdf" ? `<details class="cv-more"><summary>Baixar um por um (${extra.length})</summary>${extra.map((x, i) => `<button class="pk-chip" data-cv-dl="${i + 1}">⬇️ ${esc(x[0])}</button>`).join("")}</details>` : ""}</div>`;
      o.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (e) { console.error(e); prog(""); toast(e.message && !/^[A-Z][a-z]+Error/.test(e.message) && e.message.length < 140 ? e.message : "Não deu para converter esse arquivo.") }
    finally { cv.busy = false; const g2 = $("#cv-go"); if (g2) g2.disabled = false }
  }
  function printHtml(html) {
    const f = document.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(`<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;font-size:12pt;line-height:1.5;color:#111}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 6px}img{max-width:100%}@page{margin:2cm}</style></head><body>${html}</body></html>`); f.contentDocument.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print() } catch (e) { } setTimeout(() => f.remove(), 60000) }, 500);
  }
  function mount(el, sub) { home(el); if (sub && TOOLS.some(t => t.id === sub)) { cv.tool = sub; cv.opt = {}; tool(el) } }
  document.addEventListener("click", async e => {
    if (!$(".cvt")) return; let b; const el = $("#pk-root");
    if ((b = e.target.closest("[data-cv-tool]"))) { cv.tool = b.dataset.cvTool; cv.opt = {}; cv.files = []; cv.out = null; cv.pages = []; tool(el); return }
    if ((b = e.target.closest("[data-cv-rm]"))) { cv.files.splice(+b.dataset.cvRm, 1); files(); if (cv.tool === "organize") { const p = $("#cv-pages"); if (p) p.innerHTML = "" } return }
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
      else if (a === "pick") add(await pkPick(T().acc, T().multi));
      else if (a === "run") run();
      else if (a === "rotall") { cv.pages.forEach(p => p.rot = (p.rot + 90) % 360); paintPages() }
      else if (a === "print") printHtml(cv.html || "");
      else if (a === "copy") { (navigator.clipboard ? navigator.clipboard.writeText(cv.text) : Promise.reject()).then(() => toast("📋 Texto copiado."), () => toast("Selecione o texto e copie.")) }
    }
  });
  const setOpt = e => { const t = e.target.closest && e.target.closest("[data-cv-opt]"); if (!t || !$(".cvt")) return; cv.opt[t.dataset.cvOpt] = t.value; if (t.type === "range" && t.nextElementSibling) t.nextElementSibling.textContent = t.value + "%"; if (t.tagName === "SELECT") { const o = $("#cv-opts"); if (o) o.innerHTML = opts() } };
  document.addEventListener("input", setOpt); document.addEventListener("change", setOpt);
  PK.conv = { mount, stop() { cv.pages.forEach(p => p.url && URL.revokeObjectURL(p.url)) } };
})();
