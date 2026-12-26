/* Ferramentas — peças usadas por várias delas (só é baixado quando uma ferramenta abre):
   sincronizar com a nuvem sem perder nada, desfazer, enviar para amigo ou grupo, postar, gerar PDF de verdade e Word (.docx),
   e as abas que cortavam na lateral. */
(function () {
  const J = "https://cdn.jsdelivr.net/npm/";
  const libPdf = () => pkLib(J + "pdf-lib@1.17.1/dist/pdf-lib.min.js", "PDFLib"), libZip = () => pkLib(J + "jszip@3.10.1/dist/jszip.min.js", "JSZip");
  const espera = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- aviso com "Desfazer" ---------- */
  let undoT = 0;
  function undo(msg, fn) {
    document.querySelectorAll(".pk-undo").forEach(x => x.remove()); clearTimeout(undoT); if (!msg) return;
    const d = document.createElement("div"); d.className = "pk-undo"; d.setAttribute("role", "status"); d.innerHTML = `<span>${esc(msg)}</span><button type="button">Desfazer</button>`;
    d.querySelector("button").onclick = () => { d.remove(); fn() }; document.body.appendChild(d); undoT = setTimeout(() => d.remove(), 7000);
  }

  /* ---------- abas: a aberta fica à vista e a borda some aos poucos quando há mais para o lado ---------- */
  const TABS = ".pl-tabs,.eb-tabs,.pk-seg.big,.pc-cats,.dc-tb,.pk-rol";
  function abas() {
    document.querySelectorAll("#pacote :is(" + TABS + ")").forEach(n => {
      const m = () => { const s = n.scrollWidth - n.clientWidth; n.classList.toggle("tem-dir", s > 4 && n.scrollLeft < s - 4); n.classList.toggle("tem-esq", s > 4 && n.scrollLeft > 4) };
      if (!n._ab) { n._ab = 1; n.addEventListener("scroll", m, { passive: true }); const on = n.querySelector(":scope>.on,:scope>[aria-selected=true]"); if (on && n.scrollWidth > n.clientWidth) n.scrollLeft = Math.max(0, on.offsetLeft - n.offsetLeft - (n.clientWidth - on.offsetWidth) / 2) }
      m();
    });
  }
  let abQ = 0; const abre = () => { if (!abQ) abQ = requestAnimationFrame(() => { abQ = 0; abas() }) };
  const alvo = document.getElementById("pacote"); if (alvo) new MutationObserver(abre).observe(alvo, { childList: true, subtree: true }); addEventListener("resize", abre); abre();

  /* ---------- nuvem segura (Docs e Slides) ----------
     Nunca grava por cima sem antes ler o que está na nuvem e juntar item por item (vale o mais novo).
     Se a leitura falhar por falta de internet, não grava: tenta de novo sozinho. */
  function nuvem({ arq, campo, itens, troca, local, aviso, mudou }) {
    const st = { ok: false, t: 0, sujo: false, rodando: false };
    const B = () => sb.storage.from("drive"), caminho = () => `${user.id}/.enzola/${arq}`, dono = () => user && user.id;
    async function ler() {
      const r = await B().download(caminho()).then(x => x, e => ({ error: e }));
      if (r.error || !r.data) { const m = JSON.stringify([r.error && r.error.message, r.error && r.error.statusCode, r.error && r.error.status, r.error && r.error.originalError && r.error.originalError.status]); if (/not.?found|404|"?400/i.test(m)) return []; throw new Error("rede") }
      const j = JSON.parse(await r.data.text()); return j[campo] || [];
    }
    function junta(cloud) {
      const map = new Map(itens().map(d => [d.id, d])); let novo = false;
      for (const d of cloud) { const m = map.get(d.id); if (!m || (d.at || 0) > (m.at || 0)) { map.set(d.id, m ? Object.assign(m, d) : d); novo = true } }
      if (novo) { troca([...map.values()]); local() } return novo;
    }
    const fora = () => !user || !sb;
    async function puxa() { if (fora()) return false; const u = dono(); try { const c = await ler(); if (u !== dono()) return false; st.ok = true; const n = junta(c); if (n && mudou) mudou(); return true } catch (e) { return false } }
    async function grava() {
      if (fora() || st.rodando) return; const u = dono(); st.rodando = true; aviso("☁️ Salvando…");
      try {
        const c = await ler(); if (u !== dono()) return; junta(c); st.sujo = false;
        const lim = Date.now() - 30 * 864e5, blob = new Blob([JSON.stringify({ [campo]: itens().filter(d => !d.del || d.at > lim) })], { type: "application/json" });
        const r = await B().upload(caminho(), blob, { upsert: true, contentType: "application/json", cacheControl: "0" }); if (r.error) throw r.error;
        st.ok = true; aviso(st.sujo ? "✏️ Editando…" : "☁️ Salvo na nuvem");
      } catch (e) { st.sujo = true; aviso("⚠️ Salvo só neste aparelho"); clearTimeout(st.t); st.t = setTimeout(grava, 20000) }
      finally { st.rodando = false }
    }
    function empurra(ms = 2500) { if (fora()) return; if (typeof ehConv === "function" && ehConv()) { aviso("💾 Salvo neste aparelho"); return } st.sujo = true; clearTimeout(st.t); st.t = setTimeout(grava, ms) }
    addEventListener("online", () => { if (st.sujo) empurra(500) });
    return { puxa, empurra, st };
  }

  /* ---------- enviar para amigo ou grupo (o arquivo sobe para o Drive e vai um link que vale 7 dias) ---------- */
  const enviarTexto = (titulo, t) => enviar(titulo, null, t);
  async function enviar(titulo, prepara, texto) {
    if (!user || !sb) return toast("Entre na sua conta para enviar.");
    if (typeof ehConv === "function" && ehConv()) return toast("Crie uma conta para enviar arquivos.");
    const F = (typeof frAccepted === "function" ? frAccepted() : []).map(f => pOf(other(f))), G = (typeof fr !== "undefined" && fr.groups) || [];
    if (!F.length && !G.length) return toast("Você ainda não tem amigos nem grupos para enviar.");
    modalShell(`<h2>Enviar ${esc(titulo)}</h2>${prepara ? `<p class="muted">Quem receber abre pelo link, que vale por 7 dias.</p>` : ""}<div class="pk-env">${G.map(g => `<button data-env="g:${g.id}"><span class="av sm">${g.photo ? `<img src="${esc(g.photo)}" alt="">` : "👥"}</span><b>${esc(g.name)}</b><small>Grupo</small></button>`).join("")}${F.map(p => `<button data-env="p:${p.user_id}"><span class="av sm">${avatar(p.avatar)}</span><b>${esc(pName(p))}</b><small>Amigo</small></button>`).join("")}</div>`);
    let link = ""; const box = document.querySelector("#modal .pk-env");
    box.onclick = async e => {
      const b = e.target.closest("[data-env]"); if (!b || b.disabled) return; const s = b.querySelector("small"), [t, id] = b.dataset.env.split(":"); b.disabled = true; s.textContent = "Enviando…";
      try {
        if (!link && prepara) link = await prepara();
        const body = (link ? `${texto}\n${link}` : texto).slice(0, 1000), r = await (t === "p" ? sb.from("messages").insert({ recipient: id, body }) : sb.from("group_messages").insert({ group_id: id, body })); if (r.error) throw r.error; s.textContent = "Enviado ✓";
      } catch (er) { b.disabled = false; s.textContent = "Não foi. Toque para tentar de novo" }
    };
  }
  /* sobe um arquivo e devolve o link de 7 dias */
  async function linkDe(blob, nome) { const p = await pkDriveUp(blob, nome, "Enviados"), r = await sb.storage.from("drive").createSignedUrl(p, 7 * 86400); if (r.error) throw r.error; return r.data.signedUrl }
  const enviarArq = (titulo, blob, nome) => enviar(titulo, async () => linkDe(typeof blob === "function" ? await blob() : blob, nome), `📎 ${nome}`);

  /* ---------- o que fazer com uma imagem pronta ---------- */
  function saida(blob, nome, titulo) {
    const u = URL.createObjectURL(blob);
    modalShell(`<h2>${esc(titulo || "Imagem pronta")}</h2><img class="pk-outimg" src="${u}" alt="Prévia da imagem"><div class="pk-outs"><button class="btn" data-out="feed">Postar no feed</button><button class="btn ghost" data-out="story">Postar nos stories</button><button class="btn ghost" data-out="send">Enviar</button><button class="btn ghost" data-out="save">Baixar</button></div>`);
    document.querySelector("#modal .pk-outs").onclick = e => {
      const b = e.target.closest("[data-out]"); if (!b) return; const a = b.dataset.out;
      if (a === "save") return shareOrDownload(blob, nome, titulo || nome); if (a === "send") return enviarArq("imagem", blob, nome);
      closeModal(); if (!user) return toast("Entre na sua conta para postar."); if (a === "feed") hmComFoto(blob); else stNovo([blob]);
    };
  }

  /* ---------- lê o que está desenhado numa parte da página: textos, imagens, fundos e bordas ---------- */
  const cor = c => { c = String(c); const m = c.replace(/^color\(\w+/, "").match(/[\d.]+(e-?\d+)?/g); if (!m || c === "transparent") return null; const k = /^color\(/.test(c) ? 255 : 1, [r, g, b, a = 1] = m.map(Number); return a ? { r: r * k, g: g * k, b: b * k, a } : null };
  const med = document.createElement("canvas").getContext("2d"), asc = {};
  const base = f => asc[f] || (med.font = f, asc[f] = (m => ({ a: m.fontBoundingBoxAscent || 0, d: m.fontBoundingBoxDescent || 0 }))(med.measureText("Hg")));
  function desenho(root) {
    const R = root.getBoundingClientRect(), out = [], px = v => parseFloat(v) || 0;
    const no = (n, dec) => {
      if (n.nodeType === 3) {
        const tx = n.nodeValue; if (!tx.trim()) return; const cs = getComputedStyle(n.parentElement); if (cs.visibility === "hidden") return;
        const f = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, just = cs.textAlign === "justify", rg = document.createRange(), re = /\S+/g; let m, cur = null; const up = cs.textTransform === "uppercase";
        const poe = (s, r) => { const x = r.left - R.left, y = r.top - R.top; if (cur && !just && Math.abs(cur.y - y) < 1.5 && x >= cur.x) { cur.s += " " + s; cur.w = x + r.width - cur.x } else { cur = { k: "t", s, x, y, w: r.width, h: r.height, f, fs: px(cs.fontSize), fam: cs.fontFamily, b: +cs.fontWeight >= 600, i: /italic|oblique/.test(cs.fontStyle), c: cor(cs.color), u: dec.u, st: dec.s, a: dec.a }; out.push(cur) } };
        while ((m = re.exec(tx))) {
          rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const L = [...rg.getClientRects()].filter(r => r.width); if (!L.length) continue; const S = up ? m[0].toUpperCase() : m[0];
          if (L.length === 1 || L.every(r => Math.abs(r.top - L[0].top) < 2)) poe(S, rg.getBoundingClientRect());
          else { let ini = m.index, top = null; for (let k = m.index; k <= m.index + m[0].length; k++) { let t = null; if (k < m.index + m[0].length) { rg.setStart(n, k); rg.setEnd(n, k + 1); const q = rg.getClientRects()[0]; t = q ? q.top : top } if (top !== null && (t === null || Math.abs(t - top) > 2)) { rg.setStart(n, ini); rg.setEnd(n, k); cur = null; poe(tx.slice(ini, k), rg.getBoundingClientRect()); cur = null; ini = k } top = t } }
        }
        return;
      }
      if (n.nodeType !== 1) return; const cs = getComputedStyle(n); if (cs.display === "none" || cs.visibility === "hidden") return;
      const td = cs.textDecorationLine || "", d = { u: dec.u || /underline/.test(td), s: dec.s || /line-through/.test(td), a: n.tagName === "A" && /^https?:/.test(n.href) ? n.href : dec.a };
      const bg = cor(cs.backgroundColor), gr = cs.backgroundImage !== "none" && /gradient/.test(cs.backgroundImage) ? cs.backgroundImage : "";
      const raio = r => /%/.test(cs.borderTopLeftRadius) ? r.width * parseFloat(cs.borderTopLeftRadius) / 100 : px(cs.borderTopLeftRadius);
      if (n !== root || bg || gr) for (const r of n.getClientRects()) {
        const x = r.left - R.left, y = r.top - R.top; if (bg) out.push({ k: "r", x, y, w: r.width, h: r.height, c: bg, rr: raio(r) }); else if (gr) out.push({ k: "g", x, y, w: r.width, h: r.height, g: gr, rr: raio(r) });
        const bw = ["Top", "Right", "Bottom", "Left"].map(s => cs["border" + s + "Style"] === "none" ? 0 : px(cs["border" + s + "Width"])), bc = s => cor(cs["border" + s + "Color"]);
        if (bw[0]) out.push({ k: "r", x, y, w: r.width, h: bw[0], c: bc("Top"), rr: 0 }); if (bw[2]) out.push({ k: "r", x, y: y + r.height - bw[2], w: r.width, h: bw[2], c: bc("Bottom"), rr: 0 }); if (bw[3]) out.push({ k: "r", x, y, w: bw[3], h: r.height, c: bc("Left"), rr: 0 }); if (bw[1]) out.push({ k: "r", x: x + r.width - bw[1], y, w: bw[1], h: r.height, c: bc("Right"), rr: 0 });
      }
      if (n.tagName === "IMG") { const r = n.getBoundingClientRect(); if (r.width && n.naturalWidth) out.push({ k: "i", x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height, el: n, fit: cs.objectFit }); return }
      if (n.tagName === "LI" && cs.listStyleType !== "none") {
        const r = n.getBoundingClientRect(), fs = px(cs.fontSize), f = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, ord = n.parentElement.tagName === "OL", s = ord ? ([...n.parentElement.children].indexOf(n) + (n.parentElement.start || 1)) + "." : "•"; med.font = f; const w = med.measureText(s).width, b = base(f), lh = px(cs.lineHeight) || (b.a + b.d);
        out.push({ k: "t", s, x: r.left - R.left - w - fs * .45, y: r.top - R.top + (lh - b.a - b.d) / 2, w, h: b.a + b.d, f, fs, fam: cs.fontFamily, b: false, i: false, c: cor(cs.color) });
      }
      n.childNodes.forEach(c => no(c, d));
    };
    no(root, {}); return { itens: out, w: R.width, h: Math.max(R.height, root.scrollHeight) };
  }
  /* desenha num canvas (slides) */
  function gradiente(x, g, X, Y, W, H) {   // linear e radial simples
    const p = g.slice(g.indexOf("(") + 1, g.lastIndexOf(")")).split(/,(?![^(]*\))/).map(s => s.trim()); let ang = 180, st = p;
    if (/deg$/.test(p[0])) { ang = parseFloat(p[0]); st = p.slice(1) } let G;
    if (/^radial/.test(g)) { if (!/^(rgb|#|color)/.test(st[0])) { const m = st[0].match(/at ([\d.]+)% ([\d.]+)%/); st = st.slice(1); const cx = X + W * (m ? m[1] / 100 : .5), cy = Y + H * (m ? m[2] / 100 : .5); G = x.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) / 2) } else G = x.createRadialGradient(X + W / 2, Y + H / 2, 0, X + W / 2, Y + H / 2, Math.hypot(W, H) / 2) }
    else { const a = (ang - 90) * Math.PI / 180, L = Math.abs(W * Math.cos(a)) + Math.abs(H * Math.sin(a)), cx = X + W / 2, cy = Y + H / 2; G = x.createLinearGradient(cx - Math.cos(a) * L / 2, cy - Math.sin(a) * L / 2, cx + Math.cos(a) * L / 2, cy + Math.sin(a) * L / 2) }
    st.forEach((s, i) => { const m = s.match(/^(.*?\)|\S+)\s*([\d.]+)?%?/); /* "transparent" vira a cor vizinha com alfa 0, senão escurece no meio */ if (m && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(m[1])) { const v = /[\d.]+[, ]+[\d.]+[, ]+[\d.]+/.exec(cor(((st[i - 1] || st[i + 1] || "").match(/^(.*?\)|\S+)/) || [""])[0]) || ""); if (v) m[1] = `rgba(${v[0].split(/[, ]+/).join(",")},0)` } try { G.addColorStop(Math.min(1, m && m[2] != null ? m[2] / 100 : i / Math.max(1, st.length - 1)), m[1]) } catch (e) { } }); return G;
  }
  function canvas(root, W, fundo) {
    const D = desenho(root), k = W / D.w, c = document.createElement("canvas"); c.width = W; c.height = Math.round(root.getBoundingClientRect().height * k); const x = c.getContext("2d"); x.scale(k, k); if (fundo) fundo(x, D.w, c.height / k);
    const css = o => `rgba(${o.r},${o.g},${o.b},${o.a})`, cx = (o) => { x.beginPath(); if (o.rr && x.roundRect) x.roundRect(o.x, o.y, o.w, o.h, Math.min(o.rr, o.w / 2, o.h / 2)); else x.rect(o.x, o.y, o.w, o.h) };
    for (const o of D.itens) {
      if (o.k === "r" && o.c) { x.fillStyle = css(o.c); cx(o); x.fill() } else if (o.k === "g") { if (/repeating/.test(o.g)) continue; x.fillStyle = gradiente(x, o.g, o.x, o.y, o.w, o.h); cx(o); x.fill() }
      else if (o.k === "i") { const iw = o.el.naturalWidth, ih = o.el.naturalHeight, q = o.fit === "contain" ? Math.min(o.w / iw, o.h / ih) : o.fit === "cover" ? Math.max(o.w / iw, o.h / ih) : 0, w = q ? iw * q : o.w, h = q ? ih * q : o.h; x.save(); cx(o); x.clip(); x.drawImage(o.el, o.x + (o.w - w) / 2, o.y + (o.h - h) / 2, w, h); x.restore() }
      else if (o.k === "t") { x.font = o.f; x.fillStyle = css(o.c || { r: 0, g: 0, b: 0, a: 1 }); x.textBaseline = "alphabetic"; const b = base(o.f), y = o.y + (o.h - b.a - b.d) / 2 + b.a; x.fillText(o.s, o.x, y); if (o.u) x.fillRect(o.x, y + o.fs * .1, o.w, Math.max(1, o.fs * .06)); if (o.st) x.fillRect(o.x, y - o.fs * .3, o.w, Math.max(1, o.fs * .06)) }
    }
    return c;
  }

  /* ---------- HTML → PDF de verdade (texto selecionável, sem abrir a impressão) ---------- */
  const DOC_CSS = "font:12pt/1.5 Arial,Helvetica,sans-serif;color:#111;word-wrap:break-word";
  const limpa = `.pk-pdf *{box-sizing:border-box}.pk-pdf h1{font-size:24pt;margin:.4em 0;font-weight:700}.pk-pdf h2{font-size:17pt;margin:.6em 0 .3em}.pk-pdf h3{font-size:13.5pt;margin:.6em 0 .3em}.pk-pdf p{margin:0 0 .4em}.pk-pdf ul,.pk-pdf ol{margin:.3em 0 .6em;padding-left:28px}.pk-pdf li{margin:.1em 0}.pk-pdf table{border-collapse:collapse;width:100%;margin:8px 0}.pk-pdf td,.pk-pdf th{border:1px solid #9CA3AF;padding:6px 8px;vertical-align:top;text-align:left}.pk-pdf img{max-width:100%;height:auto}.pk-pdf blockquote{border-left:4px solid #cbd5e1;margin:8px 0;padding:4px 14px;color:#475569}.pk-pdf pre{background:#f1f5f9;padding:10px;white-space:pre-wrap;font:11pt/1.5 Courier New,monospace}.pk-pdf a{color:#2563eb}.pk-pdf hr{border:0;border-top:1px solid #cbd5e1;margin:14px 0}`;
  async function pdf(html, o = {}) {
    const P = await libPdf(), { PDFDocument, StandardFonts: SF, rgb } = P, M = o.margem || 56, W = 595.28, H = 841.89, K = .75, cw = (W - M * 2) / K;
    const h = document.createElement("div"); h.className = "pk-pdf"; h.setAttribute("data-emo", ""); h.setAttribute("aria-hidden", "true"); h.style.cssText = `position:fixed;left:-20000px;top:0;width:${cw}px;background:none;${DOC_CSS};${o.css || ""}`; const st = document.createElement("style"); st.textContent = limpa;
    document.head.appendChild(st); document.body.appendChild(h); h.innerHTML = html;
    try {
      await Promise.all([...h.querySelectorAll("img")].map(i => i.decode ? i.decode().catch(() => { }) : 0)); await espera(30);
      const D = desenho(h), doc = await PDFDocument.create(), F = {}, usa = (H - M * 2) / K;
      const fonte = async t => { const g = /courier|mono/i.test(t.fam) ? "Courier" : /^["']?(times|georgia|serif)/i.test(t.fam) ? "Times" : "Helvetica", v = (t.b ? "Bold" : "") + (t.i ? (g === "Times" ? "Italic" : "Oblique") : ""), n = g === "Times" ? SF["TimesRoman" + v] || SF.TimesRoman : SF[g + v] || SF[g]; return F[n] = F[n] || await doc.embedFont(n) };
      /* onde cada página começa: nenhuma linha nem imagem fica cortada ao meio */
      const ini = [0], ord = D.itens.filter(i => i.k !== "r" && i.k !== "g").sort((a, b) => a.y - b.y); for (const t of ord) { const i0 = ini[ini.length - 1]; if (t.y + Math.min(t.h, usa) > i0 + usa && t.y > i0) ini.push(t.y - 1) }
      const pgs = ini.map(() => doc.addPage([W, H])), pg = y => { let i = ini.length - 1; while (i > 0 && y < ini[i] - .5) i--; return i }, C = c => rgb(c.r / 255, c.g / 255, c.b / 255), emo = {};
      const glifo = async (s, t) => { const k = s + t.fs; if (emo[k]) return emo[k]; const c = document.createElement("canvas"), n = 96; med.font = `${n}px ${t.fam},"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; const w = med.measureText(s).width || n; c.width = Math.ceil(w); c.height = Math.ceil(n * 1.3); const x = c.getContext("2d"); x.font = med.font; x.textBaseline = "alphabetic"; x.fillStyle = `rgb(${t.c.r},${t.c.g},${t.c.b})`; x.fillText(s, 0, n); return emo[k] = { im: await doc.embedPng(c.toDataURL("image/png")), w: w / n, h: 1.3 } };
      const parte = s => typeof Intl !== "undefined" && Intl.Segmenter ? [...new Intl.Segmenter("pt", { granularity: "grapheme" }).segment(s)].map(x => x.segment) : [...s];
      for (const t of D.itens) {
        if (t.k === "r" && t.c) { for (let i = pg(t.y); i < ini.length; i++) { const fim = i + 1 < ini.length ? ini[i + 1] : Infinity, a = Math.max(t.y, ini[i]), b = Math.min(t.y + t.h, fim); if (b > a) pgs[i].drawRectangle({ x: M + t.x * K, y: H - M - (b - ini[i]) * K, width: t.w * K, height: (b - a) * K, color: C(t.c), opacity: t.c.a }); if (t.y + t.h <= fim) break } continue }
        if (t.k === "i") { const i = pg(t.y), c = document.createElement("canvas"), q = Math.min(1, 1600 / t.el.naturalWidth); c.width = Math.max(1, t.el.naturalWidth * q); c.height = Math.max(1, t.el.naturalHeight * q); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); let im; try { x.drawImage(t.el, 0, 0, c.width, c.height); im = await doc.embedJpg(c.toDataURL("image/jpeg", .88)) } catch (e) { continue } const z = Math.min(1, usa / t.h); pgs[i].drawImage(im, { x: M + t.x * K, y: H - M - (t.y - ini[i] + t.h * z) * K, width: t.w * z * K, height: t.h * z * K }); continue }
        if (t.k !== "t" || !t.c) continue; const i = pg(t.y), p = pgs[i], f = await fonte(t), b = base(t.f), sz = t.fs * K, y = H - M - (t.y - ini[i] + (t.h - b.a - b.d) / 2 + b.a) * K; let x = M + t.x * K, buf = "";
        const partes = []; for (const g of parte(t.s)) { let ok = true; try { f.encodeText(g) } catch (e) { ok = false } if (ok) buf += g; else { if (buf) partes.push([buf]); buf = ""; partes.push([g, 1]) } } if (buf) partes.push([buf]);
        const larg = []; let tot = 0; for (const q of partes) { const w = q[1] ? (await glifo(q[0], t)).w * sz : f.widthOfTextAtSize(q[0], sz); larg.push(w); tot += w } const esc_ = tot ? t.w * K / tot : 1;
        for (let n = 0; n < partes.length; n++) { const q = partes[n], w = larg[n] * esc_; if (q[1]) { const g = await glifo(q[0], t); p.drawImage(g.im, { x, y: y - sz * .3, width: w, height: g.h * sz }) } else { p.pushOperators(P.pushGraphicsState(), P.PDFOperator.of(P.PDFOperatorNames.SetTextHorizontalScaling || "Tz", [P.PDFNumber.of(esc_ * 100)])); p.drawText(q[0], { x, y, size: sz, font: f, color: C(t.c) }); p.pushOperators(P.popGraphicsState()) } x += w }
        const lx = M + t.x * K, lw = t.w * K; if (t.u) p.drawRectangle({ x: lx, y: y - sz * .13, width: lw, height: Math.max(.5, sz * .05), color: C(t.c) }); if (t.st) p.drawRectangle({ x: lx, y: y + sz * .28, width: lw, height: Math.max(.5, sz * .05), color: C(t.c) });
        if (t.a) { const an = doc.context.register(doc.context.obj({ Type: "Annot", Subtype: "Link", Rect: [lx, y - 3, lx + lw, y + sz], Border: [0, 0, 0], A: { Type: "Action", S: "URI", URI: P.PDFString.of(t.a) } })); p.node.addAnnot(an) }
      }
      if (o.titulo) doc.setTitle(o.titulo); return new Blob([await doc.save()], { type: "application/pdf" });
    } finally { h.remove(); st.remove() }
  }
  /* várias imagens (canvas) → PDF, uma por página */
  async function pdfDeCanvas(lista, titulo) { const { PDFDocument } = await libPdf(), d = await PDFDocument.create(); for await (const c of lista) { const im = await d.embedJpg(c.toDataURL("image/jpeg", .92)), p = d.addPage([960, 960 * c.height / c.width]); p.drawImage(im, { x: 0, y: 0, width: p.getWidth(), height: p.getHeight() }) } if (titulo) d.setTitle(titulo); return new Blob([await d.save()], { type: "application/pdf" }) }

  /* ---------- HTML → Word (.docx) ---------- */
  async function docx(html, titulo) {
    const Z = await libZip(), z = new Z(), X = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
    const root = document.createElement("div"); root.innerHTML = html; const rel = [], mid = [], nums = []; let nImg = 0;
    const hex = c => { const m = cor(c.startsWith("#") ? (c.length === 4 ? c.replace(/#(.)(.)(.)/, "#$1$1$2$2$3$3") : c).replace(/#(..)(..)(..)/, (_, a, b, d) => `rgb(${parseInt(a, 16)},${parseInt(b, 16)},${parseInt(d, 16)})`) : /^rgb/.test(c) ? c : (() => { med.fillStyle = "#000"; med.fillStyle = c; const v = med.fillStyle; return v.startsWith("#") ? `rgb(${parseInt(v.slice(1, 3), 16)},${parseInt(v.slice(3, 5), 16)},${parseInt(v.slice(5, 7), 16)})` : v })()); return m ? [m.r, m.g, m.b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase() : "" };
    const TAM = { 1: 8, 2: 10, 3: 12, 4: 14, 5: 18, 6: 24, 7: 36 }, NOME = { "x-small": 8, small: 10, medium: 12, large: 14, "x-large": 18, "xx-large": 24, "xxx-large": 36 };
    const rpr = s => `<w:rPr>${s.font ? `<w:rFonts w:ascii="${X(s.font)}" w:hAnsi="${X(s.font)}" w:cs="${X(s.font)}"/>` : ""}${s.b ? "<w:b/>" : ""}${s.i ? "<w:i/>" : ""}${s.s ? "<w:strike/>" : ""}${s.c ? `<w:color w:val="${s.c}"/>` : ""}${s.z ? `<w:sz w:val="${Math.round(s.z * 2)}"/>` : ""}${s.u ? '<w:u w:val="single"/>' : ""}${s.h ? `<w:shd w:val="clear" w:color="auto" w:fill="${s.h}"/>` : ""}</w:rPr>`;
    const run = (t, s) => t ? `<w:r>${rpr(s)}<w:t xml:space="preserve">${X(t)}</w:t></w:r>` : "";
    async function img(el, s) {
      const im = new Image(); im.src = el.src; try { await im.decode() } catch (e) { return "" } const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); let b; try { x.drawImage(im, 0, 0); b = c.toDataURL("image/jpeg", .88).split(",")[1] } catch (e) { return "" }
      const n = ++nImg, id = "rIdImg" + n; z.file(`word/media/imagem${n}.jpg`, b, { base64: true }); rel.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/imagem${n}.jpg"/>`);
      const k = Math.min(1, 600 / im.naturalWidth), w = Math.round(im.naturalWidth * k * 9525), h = Math.round(im.naturalHeight * k * 9525);
      return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${w}" cy="${h}"/><wp:docPr id="${n}" name="Imagem ${n}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="Imagem ${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
    }
    const est = (n, s) => {
      s = { ...s }; const t = n.tagName, y = n.style; if (/^(B|STRONG|TH)$/.test(t)) s.b = 1; if (/^(I|EM)$/.test(t)) s.i = 1; if (t === "U") s.u = 1; if (/^(S|STRIKE|DEL)$/.test(t)) s.s = 1; if (t === "A" && n.href) { s.u = 1; s.c = "2563EB" } if (t === "PRE" || t === "CODE") s.font = "Courier New";
      if (t === "FONT") { if (n.color) s.c = hex(n.color); if (n.size) s.z = TAM[n.size] || s.z; if (n.face) s.font = n.face.split(",")[0].replace(/["']/g, "") }
      if (y) { if (y.fontWeight) s.b = y.fontWeight === "bold" || +y.fontWeight >= 600 ? 1 : 0; if (y.fontStyle) s.i = y.fontStyle === "italic" ? 1 : 0; const d = y.textDecoration || y.textDecorationLine; if (/underline/.test(d)) s.u = 1; if (/line-through/.test(d)) s.s = 1; if (y.color) s.c = hex(y.color); const bg = y.backgroundColor; if (bg && bg !== "transparent" && bg !== "initial") s.h = hex(bg); if (y.fontFamily) s.font = y.fontFamily.split(",")[0].replace(/["']/g, ""); if (y.fontSize) s.z = NOME[y.fontSize] || (/pt$/.test(y.fontSize) ? parseFloat(y.fontSize) : /px$/.test(y.fontSize) ? parseFloat(y.fontSize) * .75 : s.z) } return s;
    };
    const BL = /^(P|DIV|H[1-6]|UL|OL|LI|TABLE|BLOCKQUOTE|PRE|HR|SECTION|ARTICLE|HEADER|FOOTER|FIGURE)$/;
    async function linha(n, s, pre) {
      if (n.nodeType === 3) { const t = n.nodeValue; return pre ? t.split("\n").map(x => run(x, s)).join("<w:r><w:br/></w:r>") : run(t.replace(/[\t\n\r ]+/g, " "), s) }
      if (n.nodeType !== 1) return ""; if (n.tagName === "BR") return "<w:r><w:br/></w:r>"; if (n.tagName === "IMG") return img(n, s);
      const e = est(n, s); let o = ""; for (const c of n.childNodes) o += await linha(c, e, pre); if (n.tagName === "A" && /^https?:/.test(n.href) && o) { const id = "rIdL" + (rel.length + 1); rel.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${X(n.href)}" TargetMode="External"/>`); return `<w:hyperlink r:id="${id}">${o}</w:hyperlink>` } return o;
    }
    const AL = { center: "center", right: "right", justify: "both", end: "right" };
    const par = (inner, p) => `<w:p><w:pPr>${p.st ? `<w:pStyle w:val="${p.st}"/>` : ""}${p.num ? `<w:numPr><w:ilvl w:val="${Math.min(4, p.lv)}"/><w:numId w:val="${p.num}"/></w:numPr>` : ""}${p.hr ? '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="CBD5E1"/></w:pBdr>' : ""}${p.cit ? '<w:ind w:left="500"/>' : ""}${AL[p.al] ? `<w:jc w:val="${AL[p.al]}"/>` : ""}</w:pPr>${inner}</w:p>`;
    async function bloco(pai, s, p) {
      let out = "", buf = ""; const solta = () => { if (buf) { out += par(buf, p); buf = "" } };
      for (const n of pai.childNodes) {
        if (n.nodeType === 3 && !n.nodeValue.trim() && !buf) continue; const t = n.tagName;
        if (n.nodeType !== 1 || !BL.test(t)) { if (n.nodeType === 1 && n.querySelector && n.querySelector("p,h1,h2,h3,ul,ol,table")) { solta(); out += await bloco(n, est(n, s), p) } else buf += await linha(n, s, t === "PRE" || p.pre); continue }
        solta(); const e = est(n, s), q = { ...p, al: (n.style && n.style.textAlign) || n.align || p.al };
        if (t === "HR") out += par("", { hr: 1 });
        else if (t === "UL" || t === "OL") { const id = nums.push(t === "OL" ? 1 : 0); let prim = true; const lv = p.lv == null || !p.num ? 0 : p.lv + 1; for (const li of n.children) { if (/^(UL|OL)$/.test(li.tagName)) { out += await bloco({ childNodes: [li] }, e, { ...q, num: id, lv }); continue } const x = est(li, e); let dentro = "", sub = ""; for (const c of li.childNodes) if (c.nodeType === 1 && /^(UL|OL)$/.test(c.tagName)) sub += await bloco({ childNodes: [c] }, x, { ...q, num: id, lv }); else if (c.nodeType === 1 && /^(P|DIV)$/.test(c.tagName)) dentro += (dentro ? "<w:r><w:br/></w:r>" : "") + await linha(c, x); else dentro += await linha(c, x); out += par(dentro, { ...q, num: id, lv }) + sub } }
        else if (t === "TABLE") { const R = [...n.rows], nc = Math.max(1, ...R.map(r => [...r.cells].reduce((a, c) => a + c.colSpan, 0))), cw = Math.floor(9300 / nc); out += `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(b => `<w:${b} w:val="single" w:sz="4" w:space="0" w:color="9CA3AF"/>`).join("")}</w:tblBorders></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${cw}"/>`.repeat(nc)}</w:tblGrid>`; for (const r of R) { out += "<w:tr>"; for (const c of r.cells) out += `<w:tc><w:tcPr><w:tcW w:w="${cw * c.colSpan}" w:type="dxa"/>${c.colSpan > 1 ? `<w:gridSpan w:val="${c.colSpan}"/>` : ""}</w:tcPr>${await bloco(c, est(c, e), {}) || par("", {})}</w:tc>`; out += "</w:tr>" } out += `</w:tbl>${par("", {})}` }
        else if (/^H[1-6]$/.test(t)) out += par(await linha(n, s), { ...q, st: "Titulo" + Math.min(3, +t[1]) });
        else if (t === "BLOCKQUOTE") out += await bloco(n, e, { ...q, cit: 1 }); else if (t === "PRE") out += par(await linha(n, s, true), q);
        else if (n.querySelector("p,div,h1,h2,h3,ul,ol,table,hr,blockquote,pre")) out += await bloco(n, e, q); else out += par(await linha(n, s), q);
      }
      solta(); return out;
    }
    const corpo = await bloco(root, {}, {}), NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"', CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    z.file("[Content_Types].xml", CAB + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>');
    z.file("_rels/.rels", CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>');
    z.file("docProps/core.xml", CAB + `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${X(titulo || "")}</dc:title></cp:coreProperties>`);
    z.file("word/_rels/document.xml.rels", CAB + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdN" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>${rel.join("")}</Relationships>`);
    z.file("word/styles.xml", CAB + `<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="24"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${[[1, 48], [2, 34], [3, 27]].map(([n, s]) => `<w:style w:type="paragraph" w:styleId="Titulo${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="100"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${s}"/></w:rPr></w:style>`).join("")}</w:styles>`);
    const lvl = o => [0, 1, 2, 3, 4].map(l => `<w:lvl w:ilvl="${l}"><w:start w:val="1"/><w:numFmt w:val="${o ? "decimal" : "bullet"}"/><w:lvlText w:val="${o ? `%${l + 1}.` : "•"}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 * (l + 1)}" w:hanging="360"/></w:pPr></w:lvl>`).join("");
    z.file("word/numbering.xml", CAB + `<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${lvl(0)}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${lvl(1)}</w:abstractNum>${nums.map((o, i) => `<w:num w:numId="${i + 1}"><w:abstractNumId w:val="${o}"/>${o ? '<w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride>' : ""}</w:num>`).join("")}</w:numbering>`);
    z.file("word/document.xml", CAB + `<w:document ${NS}><w:body>${corpo || par("", {})}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1134" w:bottom="1417" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`);
    return z.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  /* ---------- QR code num canvas (cor e logo opcionais; com logo, usa mais correção de erro) ---------- */
  async function qr(t, o = {}) {
    const G = await pkLib(J + "qrcode-generator@1.4.4/qrcode.js", "qrcode"), q = G(0, o.logo ? "H" : "M"); q.addData(unescape(encodeURIComponent(t))); q.make();
    const n = q.getModuleCount(), sc = Math.max(4, Math.floor((o.px || 640) / (n + 8))), c = document.createElement("canvas"); c.width = c.height = (n + 8) * sc; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = o.cor || "#0b1026"; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + 4) * sc, (r + 4) * sc, sc, sc);
    if (o.logo) { const L = c.width * .2, m = (c.width - L) / 2, im = o.logo; x.fillStyle = "#fff"; x.beginPath(); x.roundRect ? x.roundRect(m - sc, m - sc, L + sc * 2, L + sc * 2, sc * 1.5) : x.rect(m - sc, m - sc, L + sc * 2, L + sc * 2); x.fill(); const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.min(L / iw, L / ih); x.drawImage(im, m + (L - iw * k) / 2, m + (L - ih * k) / 2, iw * k, ih * k) }
    return c;
  }
  const foto = u => new Promise((ok, no) => { const i = new Image(); if (!/^data:|^blob:/.test(u)) i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = u });
  window.PKU = { enviarTexto, qr, foto, undo, nuvem, enviar, enviarArq, linkDe, saida, desenho, canvas, pdf, pdfDeCanvas, docx, libPdf, libZip, abas, cor };
  PK.util = { mount() { }, stop() { } };
})();
