/* Pacote Enzola — Enzola Slides: apresentações com cara de PowerPoint.
   Modelos, layouts (capa, tópicos, imagem, duas colunas, citação, números, final), temas, notas do apresentador,
   modo apresentação em tela cheia, baixar em PDF e em PowerPoint (.pptx).
   As apresentações ficam no aparelho e são sincronizadas com o Enzola Drive (pasta interna .enzola/slides.json). */
(function () {
  const S = { decks: [], cur: null, i: 0, saveT: 0, syncT: 0, synced: false, pres: null };
  const LK = () => "pk-slides:" + (user ? user.id : "anon");
  const CLOUD = () => `${user.id}/.enzola/slides.json`;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const live = () => S.decks.filter(d => !d.del).sort((a, b) => b.at - a.at);
  const THEMES = {
    enzola: { n: "Enzola", bg: "linear-gradient(135deg,#1e1b4b,#0b1026 60%,#312e81)", fg: "#ffffff", mut: "#c7d2fe", acc: "#a78bfa", acc2: "#22d3ee", font: "'Chakra Petch',system-ui,sans-serif", pbg: "1E1B4B", pfg: "FFFFFF", pacc: "A78BFA" },
    claro: { n: "Claro", bg: "#ffffff", fg: "#0f172a", mut: "#475569", acc: "#2563eb", acc2: "#0ea5e9", font: "'Figtree',system-ui,sans-serif", pbg: "FFFFFF", pfg: "0F172A", pacc: "2563EB" },
    oceano: { n: "Oceano", bg: "linear-gradient(160deg,#0c4a6e,#082f49 55%,#0e7490)", fg: "#f0f9ff", mut: "#bae6fd", acc: "#38bdf8", acc2: "#5eead4", font: "'Figtree',system-ui,sans-serif", pbg: "0C4A6E", pfg: "F0F9FF", pacc: "38BDF8" },
    sol: { n: "Pôr do sol", bg: "linear-gradient(135deg,#7c2d12,#be123c 55%,#6d28d9)", fg: "#fff7ed", mut: "#fed7aa", acc: "#fbbf24", acc2: "#fb7185", font: "'Figtree',system-ui,sans-serif", pbg: "9F1239", pfg: "FFF7ED", pacc: "FBBF24" },
    floresta: { n: "Floresta", bg: "linear-gradient(160deg,#14532d,#052e16 60%,#166534)", fg: "#f0fdf4", mut: "#bbf7d0", acc: "#4ade80", acc2: "#facc15", font: "'Figtree',system-ui,sans-serif", pbg: "14532D", pfg: "F0FDF4", pacc: "4ADE80" },
    escola: { n: "Caderno", bg: "repeating-linear-gradient(#fffdf5 0 3.2cqw,#dbe4f3 3.2cqw calc(3.2cqw + 1px))", fg: "#1e293b", mut: "#475569", acc: "#dc2626", acc2: "#2563eb", font: "'Figtree',system-ui,sans-serif", pbg: "FFFDF5", pfg: "1E293B", pacc: "DC2626" },
    preto: { n: "Minimal", bg: "#0a0a0a", fg: "#fafafa", mut: "#a3a3a3", acc: "#fafafa", acc2: "#737373", font: "'Figtree',system-ui,sans-serif", pbg: "0A0A0A", pfg: "FAFAFA", pacc: "FAFAFA" },
  };
  const LAYOUTS = { capa: "Capa", topicos: "Título e tópicos", imagem: "Imagem", duas: "Duas colunas", citacao: "Citação", numeros: "Números", final: "Encerramento" };
  const sl = (l, t = "", s = "", b = "", b2 = "", extra = {}) => ({ id: uid(), l, t, s, b, b2, img: "", n: "", ...extra });
  const TPL = {
    branco: ["Apresentação sem título", "enzola", () => [sl("capa", "Título da apresentação", "Seu nome · data")]],
    escola: ["Trabalho escolar", "escola", () => [sl("capa", "Título do trabalho", "Nome do aluno · Turma · Professor(a)"), sl("topicos", "Introdução", "", "O que é o tema\nPor que ele é importante\nO que vamos apresentar"), sl("duas", "Pontos principais", "", "Primeiro ponto\nExplicação curta", "Segundo ponto\nExplicação curta"), sl("imagem", "Uma imagem que explica", "Legenda da imagem"), sl("topicos", "Conclusão", "", "O que aprendemos\nOpinião do grupo"), sl("topicos", "Referências", "", "Livro, site ou vídeo usado\nOutra fonte"), sl("final", "Obrigado!", "Perguntas?")]],
    projeto: ["Apresentação de projeto", "enzola", () => [sl("capa", "Nome do projeto", "Equipe · data"), sl("topicos", "O problema", "", "Qual é o problema\nQuem ele afeta\nPor que resolver agora"), sl("topicos", "A solução", "", "O que vamos fazer\nComo funciona\nO que tem de diferente"), sl("numeros", "Em números", "", "3x\nmais rápido", "500\npessoas atendidas", { b3: "R$ 0\npara começar" }), sl("duas", "Plano", "", "Agora\nPrimeiros passos", "Depois\nPróximas etapas"), sl("citacao", "“Uma frase que resume a ideia.”", "Nome de quem disse"), sl("final", "Vamos nessa?", "contato@exemplo.com")]],
    seminario: ["Seminário", "oceano", () => [sl("capa", "Tema do seminário", "Apresentado por …"), sl("topicos", "Roteiro", "", "Contexto\nConceitos\nExemplos\nDebate"), sl("topicos", "Contexto", "", "Quando e onde\nQuem estava envolvido"), sl("duas", "Comparação", "", "Lado A\nCaracterísticas", "Lado B\nCaracterísticas"), sl("imagem", "Exemplo", "Explique a imagem"), sl("topicos", "Para debater", "", "Pergunta 1\nPergunta 2"), sl("final", "Obrigado!", "Dúvidas?")]],
    pitch: ["Pitch de 1 minuto", "sol", () => [sl("capa", "Sua ideia em uma frase", "Seu nome"), sl("topicos", "Problema", "", "Uma dor real que muita gente tem"), sl("topicos", "Solução", "", "Como a sua ideia resolve"), sl("numeros", "Por que vai dar certo", "", "10 mil\nclientes possíveis", "2 meses\npara lançar", { b3: "1º\nna região" }), sl("final", "Me ajuda a tirar do papel?", "contato")]],
  };
  const T = d => THEMES[d.theme] || THEMES.enzola;
  const lines = s => String(s || "").split("\n").map(x => x.trim()).filter(Boolean);
  const nl = s => esc(s || "").replace(/\n/g, "<br>");

  /* ---------- um slide ---------- */
  function slideHTML(d, s, ed) {
    const th = T(d), ce = f => ed ? ` contenteditable="true" spellcheck="true" data-sf="${f}"` : "";
    const ph = { t: "Clique para escrever o título", s: "Subtítulo", b: "Um tópico por linha", b2: "Texto da coluna", b3: "Número\nlegenda" };
    const box = (tag, f, cls) => `<${tag} class="${cls}"${ce(f)} data-ph="${esc(ph[f] || "")}">${f.startsWith("b") && !ed && s.l === "topicos" ? "" : nl(s[f])}</${tag}>`;
    let inner = "";
    if (s.l === "capa") inner = `<div class="ss-cover"><i class="ss-bar"></i>${box("h1", "t", "ss-h1")}${box("p", "s", "ss-sub")}</div>`;
    else if (s.l === "topicos") inner = `${box("h2", "t", "ss-h2")}${ed ? box("div", "b", "ss-body ss-blist") : `<ul class="ss-ul">${lines(s.b).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`}`;
    else if (s.l === "imagem") inner = `${box("h2", "t", "ss-h2")}<div class="ss-imgbox">${s.img ? `<img src="${esc(s.img)}" alt="">` : ed ? `<button class="ss-addimg" data-ss="img">🖼️ Escolher imagem</button>` : ""}</div>${box("p", "s", "ss-cap")}`;
    else if (s.l === "duas") inner = `${box("h2", "t", "ss-h2")}<div class="ss-cols"><div class="ss-col">${box("div", "b", "ss-body")}</div><div class="ss-col">${box("div", "b2", "ss-body")}</div></div>`;
    else if (s.l === "citacao") inner = `<div class="ss-quote"><span class="ss-qm">“</span>${box("blockquote", "t", "ss-q")}${box("p", "s", "ss-who")}</div>`;
    else if (s.l === "numeros") inner = `${box("h2", "t", "ss-h2")}<div class="ss-nums">${["b", "b2", "b3"].map(f => `<div class="ss-num">${ed ? box("div", f, "ss-body") : (() => { const [a, ...r] = lines(s[f]); return `<b>${esc(a || "")}</b><span>${esc(r.join(" "))}</span>` })()}</div>`).join("")}</div>`;
    else inner = `<div class="ss-end">${box("h1", "t", "ss-h1")}${box("p", "s", "ss-sub")}</div>`;
    return `<div class="ss ss-l-${s.l}" style="--bg:${th.bg};--fg:${th.fg};--mut:${th.mut};--acc:${th.acc};--acc2:${th.acc2};--ff:${th.font}">${inner}</div>`;
  }

  /* ---------- salvar ---------- */
  function loadLocal() { try { const j = JSON.parse(localStorage.getItem(LK()) || "null"); if (j && j.decks) S.decks = j.decks } catch (e) { } }
  function saveLocal() { try { localStorage.setItem(LK(), JSON.stringify({ decks: S.decks })) } catch (e) { toast("O aparelho está sem espaço. Use imagens menores nos slides.") } }
  async function pull() {
    if (!user || !sb) { S.synced = true; return }
    try {
      const r = await sb.storage.from("drive").download(CLOUD()); if (r.error || !r.data) { S.synced = true; return }
      const cloud = JSON.parse(await r.data.text()), map = new Map(S.decks.map(d => [d.id, d]));
      for (const d of (cloud.decks || [])) { const m = map.get(d.id); if (!m || (d.at || 0) > (m.at || 0)) map.set(d.id, d) }
      S.decks = [...map.values()]; saveLocal();
    } catch (e) { }
    S.synced = true;
  }
  function push() {
    if (!user || !sb) return; if (ehConv()) { const st = $("#ss-sync"); if (st) st.textContent = "💾 Salvo neste aparelho"; return } clearTimeout(S.syncT);
    S.syncT = setTimeout(async () => {
      const st = $("#ss-sync"); if (st) st.textContent = "☁️ Salvando…";
      const blob = new Blob([JSON.stringify({ decks: S.decks.filter(d => !d.del || Date.now() - d.at < 30 * 864e5) })], { type: "application/json" });
      let r = { error: true }; try { r = await sb.storage.from("drive").upload(CLOUD(), blob, { upsert: true, contentType: "application/json", cacheControl: "0" }) } catch (e) { }
      const s2 = $("#ss-sync"); if (s2) s2.textContent = r.error ? "⚠️ Salvo só neste aparelho" : "☁️ Salvo na nuvem";
    }, 2500);
  }
  function touch(re) { const d = S.cur; if (!d) return; d.at = Date.now(); clearTimeout(S.saveT); S.saveT = setTimeout(() => { saveLocal(); push() }, 600); const st = $("#ss-sync"); if (st) st.textContent = "✏️ Editando…"; if (re) thumbs() }

  /* ---------- telas ---------- */
  function home(el) {
    const L = live(), when = a => new Date(a).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    el.innerHTML = `<div class="ss-home"><h3 class="pk-h3">Começar uma apresentação</h3>
      <div class="ss-tpls">${Object.entries(TPL).map(([k, [n, th, mk]]) => { const d = { theme: th }; return `<button class="ss-tpl" data-ss-new="${k}"><span class="ss-mini">${slideHTML(d, mk()[0], false)}</span><small>${k === "branco" ? "Em branco" : esc(n)}</small></button>` }).join("")}</div>
      <h3 class="pk-h3">Suas apresentações ${S.synced ? "" : `<small class="muted">· sincronizando…</small>`}</h3>
      ${L.length ? `<div class="ss-list">${L.map(d => `<div class="ss-row" data-ss-open="${d.id}" role="button" tabindex="0"><span class="ss-mini sm">${slideHTML(d, d.slides[0] || sl("capa"), false)}</span><span><b>${esc(d.title || "Apresentação sem título")}</b><small class="muted">${d.slides.length} slide${d.slides.length === 1 ? "" : "s"} · ${when(d.at)}</small></span><button class="iconbtn" data-ss-del="${d.id}" aria-label="Apagar">🗑️</button></div>`).join("")}</div>`
        : `<div class="ss-empty"><span>📊</span><b>Nenhuma apresentação ainda</b><small class="muted">Escolha um modelo acima para começar.</small></div>`}</div>`;
  }
  function editor(el) {
    const d = S.cur; if (!d) return home(el); S.i = Math.min(S.i, d.slides.length - 1);
    const s = d.slides[S.i];
    el.innerHTML = `<div class="ss-wrap">
      <div class="ss-top"><button class="btn ghost sm" data-ss="back">← Apresentações</button><input id="ss-title" class="ss-title" value="${esc(d.title)}" placeholder="Apresentação sem título" maxlength="100" aria-label="Nome da apresentação"><span id="ss-sync" class="muted ss-sync">☁️ Salvo</span>
        <button class="btn sm" data-ss="present">▶ Apresentar</button><details class="ss-dl"><summary class="btn ghost sm">⬇️ Baixar</summary><div class="ss-menu"><button data-ss="pptx">📊 PowerPoint (.pptx)</button><button data-ss="pdf">📄 PDF</button><button data-ss="drive">☁️ Salvar .pptx no Drive</button></div></details></div>
      <div class="ss-tools">
        <button class="btn ghost sm" data-ss="add">＋ Slide</button><button class="btn ghost sm" data-ss="dup" title="Duplicar">⧉ Duplicar</button>
        <button class="btn ghost sm" data-ss="up" title="Mover para cima" aria-label="Mover para cima">↑</button><button class="btn ghost sm" data-ss="down" title="Mover para baixo" aria-label="Mover para baixo">↓</button>
        <label class="ss-sel">Layout <select data-ss-layout>${Object.entries(LAYOUTS).map(([k, n]) => `<option value="${k}"${s.l === k ? " selected" : ""}>${n}</option>`).join("")}</select></label>
        <label class="ss-sel">Tema <select data-ss-theme>${Object.entries(THEMES).map(([k, t]) => `<option value="${k}"${d.theme === k ? " selected" : ""}>${t.n}</option>`).join("")}</select></label>
        ${s.l === "imagem" ? `<button class="btn ghost sm" data-ss="img">🖼️ ${s.img ? "Trocar" : "Pôr"} imagem</button>${s.img ? `<button class="btn ghost sm" data-ss="noimg">Tirar imagem</button>` : ""}` : ""}
        <button class="btn ghost sm danger-text" data-ss="del" ${d.slides.length < 2 ? "disabled" : ""}>🗑️ Apagar slide</button></div>
      <div class="ss-main"><div class="ss-rail" id="ss-rail"></div>
        <div class="ss-stage"><div class="ss-canvas" id="ss-canvas">${slideHTML(d, s, true)}</div>
          <label class="ss-notes">🗒️ Notas do apresentador (só você vê)<textarea id="ss-notes" maxlength="2000" rows="3" placeholder="O que falar neste slide…">${esc(s.n || "")}</textarea></label>
          <p class="muted ss-hint">Slide ${S.i + 1} de ${d.slides.length} · Toque no texto para editar. Nos tópicos, use uma linha por item.</p></div></div></div>`;
    thumbs();
  }
  function thumbs() {
    const r = $("#ss-rail"), d = S.cur; if (!r || !d) return;
    r.innerHTML = d.slides.map((s, i) => `<button class="ss-th${i === S.i ? " on" : ""}" data-ss-go="${i}" aria-label="Slide ${i + 1}"><em>${i + 1}</em><span class="ss-mini">${slideHTML(d, s, false)}</span></button>`).join("") + `<button class="ss-th ss-thadd" data-ss="add" aria-label="Novo slide">＋</button>`;
  }
  function pickLayout() {
    const d = S.cur;
    modalShell(`<h2>Novo slide</h2><div class="ss-lays">${Object.entries(LAYOUTS).map(([k, n]) => `<button class="ss-lay" data-ss-addl="${k}"><span class="ss-mini">${slideHTML(d, demo(k), false)}</span><small>${n}</small></button>`).join("")}</div>`, true);
  }
  const demo = l => ({ capa: sl("capa", "Título", "Subtítulo"), topicos: sl("topicos", "Título", "", "Tópico um\nTópico dois\nTópico três"), imagem: sl("imagem", "Título", "Legenda"), duas: sl("duas", "Título", "", "Coluna A\ntexto", "Coluna B\ntexto"), citacao: sl("citacao", "“Uma frase marcante.”", "Autor"), numeros: sl("numeros", "Em números", "", "10\nitem", "20\nitem", { b3: "30\nitem" }), final: sl("final", "Obrigado!", "Perguntas?") })[l];

  /* ---------- imagem (fica dentro da apresentação, reduzida) ---------- */
  async function chooseImg() {
    const [f] = await pkPick("image/*"); if (!f) return;
    try {
      const url = URL.createObjectURL(f), im = new Image(); await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = url });
      const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      S.cur.slides[S.i].img = c.toDataURL("image/jpeg", .8); touch(); editor($("#pk-root"));
    } catch (e) { toast("Não deu para abrir essa imagem.") }
  }

  /* ---------- apresentar ---------- */
  function present(from = 0) {
    const d = S.cur; if (!d) return; S.pres = { i: from };
    const o = document.createElement("div"); o.id = "ss-pres"; o.className = "ss-pres"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Apresentação"); document.body.appendChild(o);
    document.documentElement.classList.add("lg-open");
    try { o.requestFullscreen && o.requestFullscreen().catch(() => { }) } catch (e) { }
    presDraw();
  }
  function presDraw() {
    const o = $("#ss-pres"), d = S.cur; if (!o || !d) return; const i = S.pres.i, s = d.slides[i];
    o.innerHTML = `<div class="ss-pstage">${slideHTML(d, s, false)}</div><div class="ss-pbar"><button data-ssp="prev" aria-label="Anterior">◀</button><span>${i + 1} / ${d.slides.length}</span><button data-ssp="next" aria-label="Próximo">▶</button><button data-ssp="x" aria-label="Sair">✕ Sair</button></div>${s.n ? `<details class="ss-pnotes"><summary>🗒️ Notas</summary><p>${nl(s.n)}</p></details>` : ""}`;
  }
  function presGo(k) { const d = S.cur; if (!S.pres || !d) return; S.pres.i = Math.max(0, Math.min(d.slides.length - 1, S.pres.i + k)); presDraw() }
  function presEnd() { const o = $("#ss-pres"); if (o) o.remove(); S.pres = null; document.documentElement.classList.remove("lg-open"); try { document.fullscreenElement && document.exitFullscreen() } catch (e) { } }

  /* ---------- baixar ---------- */
  function pdf() {
    const d = S.cur, css = [...document.styleSheets].map(ss => { try { return [...ss.cssRules].filter(r => r.cssText.includes(".ss")).map(r => r.cssText).join("\n") } catch (e) { return "" } }).join("\n");
    const f = document.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(d.title || "Apresentação")}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=Figtree:wght@400;600;700&display=swap"><style>${css}@page{size:1280px 720px;margin:0}html,body{margin:0;padding:0}.pg{width:1280px;height:720px;page-break-after:always;break-after:page;overflow:hidden}.pg .ss{width:1280px;border-radius:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>${d.slides.map(s => `<div class="pg">${slideHTML(d, s, false)}</div>`).join("")}</body></html>`); f.contentDocument.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print() } catch (e) { toast("Não deu para abrir a impressão.") } setTimeout(() => f.remove(), 60000) }, 700);
    toast("Na janela de impressão, escolha “Salvar como PDF”.");
  }
  async function pptx(toDrive) {
    const d = S.cur, th = T(d); toast("Montando o PowerPoint…");
    let P; try { P = await pkLib("https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js", "PptxGenJS") } catch (e) { return toast("Não deu para carregar o gerador de PowerPoint. Tente de novo com internet.") }
    const p = new P(); p.layout = "LAYOUT_WIDE"; p.title = d.title || "Apresentação"; p.author = (typeof nick === "function" && nick()) || "Jogos Enzola";
    const font = th.font.includes("Chakra") ? "Arial" : "Calibri", W = 13.333, H = 7.5, c = th.pfg, a = th.pacc;
    const txt = (sd, t, o) => { if (t) sd.addText(t, { fontFace: font, color: c, ...o }) };
    for (const s of d.slides) {
      const sd = p.addSlide(); sd.background = { color: th.pbg }; if (s.n) sd.addNotes(s.n);
      if (s.l === "capa" || s.l === "final") { sd.addShape(p.ShapeType.rect, { x: 0.8, y: 2.6, w: 1.2, h: 0.12, fill: { color: a }, line: { color: a } }); txt(sd, s.t, { x: 0.8, y: 2.8, w: W - 1.6, h: 1.6, fontSize: 44, bold: true, align: s.l === "final" ? "center" : "left" }); txt(sd, s.s, { x: 0.8, y: 4.4, w: W - 1.6, h: 0.8, fontSize: 22, color: c, transparency: 25, align: s.l === "final" ? "center" : "left" }) }
      else if (s.l === "citacao") { txt(sd, s.t, { x: 1.2, y: 1.8, w: W - 2.4, h: 2.8, fontSize: 34, italic: true, align: "center" }); txt(sd, s.s ? "— " + s.s : "", { x: 1.2, y: 4.8, w: W - 2.4, h: 0.7, fontSize: 20, color: a, align: "center" }) }
      else {
        txt(sd, s.t, { x: 0.7, y: 0.45, w: W - 1.4, h: 1, fontSize: 32, bold: true }); sd.addShape(p.ShapeType.rect, { x: 0.7, y: 1.45, w: 1, h: 0.08, fill: { color: a }, line: { color: a } });
        if (s.l === "topicos") sd.addText(lines(s.b).map(x => ({ text: x, options: { bullet: true, breakLine: true } })), { x: 0.9, y: 1.8, w: W - 1.8, h: H - 2.4, fontSize: 24, color: c, fontFace: font, valign: "top", paraSpaceAfter: 10 });
        else if (s.l === "duas") { txt(sd, s.b, { x: 0.7, y: 1.8, w: (W - 2) / 2, h: H - 2.4, fontSize: 22, valign: "top" }); txt(sd, s.b2, { x: W / 2 + 0.3, y: 1.8, w: (W - 2) / 2, h: H - 2.4, fontSize: 22, valign: "top" }) }
        else if (s.l === "numeros") ["b", "b2", "b3"].forEach((f, k) => { const [n, ...r] = lines(s[f]); const x = 0.7 + k * ((W - 1.4) / 3); txt(sd, n || "", { x, y: 2.4, w: (W - 1.4) / 3 - 0.2, h: 1.4, fontSize: 54, bold: true, color: a, align: "center" }); txt(sd, r.join(" "), { x, y: 3.9, w: (W - 1.4) / 3 - 0.2, h: 0.9, fontSize: 20, align: "center" }) });
        else if (s.l === "imagem") { if (s.img) sd.addImage({ data: s.img, x: 1.5, y: 1.75, w: W - 3, h: H - 3, sizing: { type: "contain", w: W - 3, h: H - 3 } }); txt(sd, s.s, { x: 0.7, y: H - 1.1, w: W - 1.4, h: 0.6, fontSize: 18, align: "center" }) }
      }
    }
    const name = pkSafeName(d.title || "Apresentação") + ".pptx";
    try {
      const blob = await p.write({ outputType: "blob" });
      if (toDrive) pkSaveDrive(blob, name, "Documentos"); else pkDownload(blob, name);
    } catch (e) { toast("Não deu para gerar o PowerPoint.") }
  }

  /* ---------- eventos ---------- */
  async function mount(el) {
    if (!user) { el.innerHTML = `<p class="muted pk-err">Entre na sua conta para usar o Enzola Slides.</p>`; return }
    loadLocal(); S.cur = null; home(el);
    if (!S.synced) { await pull(); if ($("#pk-root") === el && !S.cur) home(el) }
  }
  document.addEventListener("click", async e => {
    let b; const el = $("#pk-root");
    if ($("#ss-pres")) { if ((b = e.target.closest("[data-ssp]"))) { const a = b.dataset.ssp; return a === "x" ? presEnd() : presGo(a === "next" ? 1 : -1) } if (!e.target.closest(".ss-pnotes")) { const pr = e.target.closest("#ss-pres"); if (!pr) return; const r = pr.getBoundingClientRect(); presGo(e.clientX < r.width / 3 ? -1 : 1) } return }
    if ((b = e.target.closest("[data-ss-addl]"))) { const d = S.cur; if (!d) return; const n = demo(b.dataset.ssAddl); n.id = uid(); d.slides.splice(S.i + 1, 0, n); S.i++; closeModal(); touch(); return editor(el) }
    if (!$(".ss-home") && !$(".ss-wrap")) return;
    if ((b = e.target.closest("[data-ss-new]"))) { const [t, th, mk] = TPL[b.dataset.ssNew]; const d = { id: uid(), title: b.dataset.ssNew === "branco" ? "" : t, theme: th, slides: mk(), at: Date.now() }; S.decks.push(d); S.cur = d; S.i = 0; saveLocal(); push(); return editor(el) }
    if ((b = e.target.closest("[data-ss-del]"))) { e.stopPropagation(); const d = S.decks.find(x => x.id === b.dataset.ssDel); if (!d || !(await pkConfirm("Apagar apresentação?", `“${d.title || "Apresentação sem título"}” será apagada.`, "Apagar"))) return; d.del = true; d.at = Date.now(); saveLocal(); push(); return home(el) }
    if ((b = e.target.closest("[data-ss-open]"))) { S.cur = S.decks.find(x => x.id === b.dataset.ssOpen); S.i = 0; return editor(el) }
    if ((b = e.target.closest("[data-ss-go]"))) { S.i = +b.dataset.ssGo; return editor(el) }
    if ((b = e.target.closest("[data-ss]"))) {
      const a = b.dataset.ss, d = S.cur; if (b.closest(".ss-menu")) b.closest("details").open = false;
      if (a === "back") { saveLocal(); push(); S.cur = null; return home(el) }
      if (!d) return;
      if (a === "add") return pickLayout();
      if (a === "dup") { const c = JSON.parse(JSON.stringify(d.slides[S.i])); c.id = uid(); d.slides.splice(S.i + 1, 0, c); S.i++ }
      else if (a === "del") { if (d.slides.length < 2) return; d.slides.splice(S.i, 1); S.i = Math.max(0, S.i - 1) }
      else if (a === "up" && S.i > 0) { [d.slides[S.i - 1], d.slides[S.i]] = [d.slides[S.i], d.slides[S.i - 1]]; S.i-- }
      else if (a === "down" && S.i < d.slides.length - 1) { [d.slides[S.i + 1], d.slides[S.i]] = [d.slides[S.i], d.slides[S.i + 1]]; S.i++ }
      else if (a === "img") return chooseImg();
      else if (a === "noimg") d.slides[S.i].img = "";
      else if (a === "present") return present(S.i);
      else if (a === "pdf") return pdf();
      else if (a === "pptx") return pptx(false);
      else if (a === "drive") return pptx(true);
      else return;
      touch(); return editor(el);
    }
  });
  document.addEventListener("input", e => {
    const t = e.target; if (!S.cur) return;
    if (t.matches && t.matches("[data-sf]") && t.closest("#ss-canvas")) { S.cur.slides[S.i][t.dataset.sf] = t.innerText.replace(/\n{3,}/g, "\n\n").replace(/\n$/, ""); touch(); clearTimeout(S.thT); S.thT = setTimeout(thumbs, 500) }
    else if (t.id === "ss-notes") { S.cur.slides[S.i].n = t.value; touch() }
    else if (t.id === "ss-title") { S.cur.title = t.value.trim(); touch() }
  });
  document.addEventListener("change", e => {
    const t = e.target; if (!S.cur || !t.matches) return;
    if (t.matches("[data-ss-layout]")) { S.cur.slides[S.i].l = t.value; touch(); editor($("#pk-root")) }
    else if (t.matches("[data-ss-theme]")) { S.cur.theme = t.value; touch(); editor($("#pk-root")) }
  });
  document.addEventListener("paste", e => { const t = e.target; if (t.closest && t.closest("#ss-canvas [data-sf]")) { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")) } });
  document.addEventListener("keydown", e => {
    if ($("#ss-pres")) { if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); presGo(1) } else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); presGo(-1) } else if (e.key === "Escape") presEnd(); return }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-ss-open]")) { e.preventDefault(); e.target.click() }
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest && e.target.closest("#ss-canvas [data-sf]")) { e.preventDefault(); e.stopPropagation(); if (!document.execCommand("insertLineBreak")) document.execCommand("insertHTML", false, "<br><br>"); e.target.closest("[data-sf]").dispatchEvent(new Event("input", { bubbles: true })) } }, true);
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && $("#ss-pres") && S.pres && S.pres.fs) presEnd(); if (document.fullscreenElement && S.pres) S.pres.fs = true });
  PK.slides = { mount, stop() { if (S.cur) { saveLocal(); push() } presEnd(); S.cur = null } };
})();
